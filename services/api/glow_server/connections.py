"""How this process connects to the app's database, and how it gets a connection it can use (the SV5
brief's D10; DM-107's AT8, DM-111's AX1e).

**Two sets of timeouts**, the server's and the worker's, each with a connection's lifetime. The
database backend (``glow_server.database.base``) gives them to the driver itself, in the
connection's own options, so no new connection can miss them and no settings module can leave them
out. They are here because this module needs no driver: the chat suite of the proof runs its cases
under the worker's (``glow_ordering_proof.chat_settings``).

- **The worker's** (``WORKER``; provisional): 5 seconds for a wait on a lock, 15 for a statement
  and 30 for a transaction left idle.
- **The server's** (``server``) always end before its own request timeout, the lock's first,
  whatever ``GLOW_PROVIDER_TIMEOUT_SECONDS`` is (1 to 30): **two, three and four fifths of it, and
  never more than the worker's.** Otherwise the watchdog kills the process while the database still
  waits, and the member gets no answer. Each bounds one wait, one statement or one pause, not the
  request: a request that waits several times can still reach the watchdog.
- **Both stay above the longest wait a reviewed case relies on,** 3 seconds: the ordering suite's
  send, which waits on a lock until its session has expired. The server's do so at its default, 10
  seconds (4, 6 and 8), and from 8 up; below that, the lock's timeout ends such a wait first.
- **Neither applies to the migration command** (``MIGRATION``), whose statements may rightly wait
  and run for longer. This package's own ``migrate`` command asks for that set, and nothing else
  does.

**Which set a connection takes** is its thread's, as Django's connections are: the server's, unless
the thread is inside ``connecting_as``. A process that says nothing has the server's, so forgetting
to say leaves timeouts on, never off.

**The keepalives** are the same for every set. ``tcp_user_timeout`` bounds data the other end never
acknowledges, which no keepalive does, and is each set's own statement timeout. They do nothing on
a local socket.

**A usable connection** (``usable_connection``). Django replaces a dead connection only when a
rollback on it fails, or at a request's start and end, and a sweep or a worker has no request. So
each pass, and each step after a provider call, asks first. The connection itself is asked
(``is_usable``), because one that died during a provider call has raised no error yet.
"""

from __future__ import annotations

import threading
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from typing import Any

TRANSACTION_OPEN = "transaction_open"

# A connection with nothing in flight is asked after 10 idle seconds, then every 5, and given up
# after 3 unanswered.
KEEPALIVES: dict[str, int] = {
    "keepalives": 1,
    "keepalives_idle": 10,
    "keepalives_interval": 5,
    "keepalives_count": 3,
}


@dataclass(frozen=True)
class ConnectionSet:
    """One set: its timeouts in milliseconds (``None``: the database's own, which is none), and how
    long a connection lives, as Django's ``CONN_MAX_AGE`` and ``CONN_HEALTH_CHECKS`` say it."""

    name: str
    lock_ms: int | None
    statement_ms: int | None
    idle_in_transaction_ms: int | None
    max_age: int | None
    health_checks: bool

    def parameters(self) -> dict[str, Any]:
        """The driver's connection parameters: the timeouts in ``options``, and the keepalives."""
        given = {
            "lock_timeout": self.lock_ms,
            "statement_timeout": self.statement_ms,
            "idle_in_transaction_session_timeout": self.idle_in_transaction_ms,
        }
        options = " ".join(f"-c {name}={ms}" for name, ms in given.items() if ms is not None)
        parameters: dict[str, Any] = dict(KEEPALIVES)
        if self.statement_ms is not None:
            parameters["tcp_user_timeout"] = self.statement_ms
        if options:
            parameters["options"] = options
        return parameters


# Provisional (the brief's D10). One long-lived connection: a worker has no request at whose end
# Django would close it, and ``usable_connection`` replaces one that no longer works.
WORKER = ConnectionSet(
    name="worker",
    lock_ms=5_000,
    statement_ms=15_000,
    idle_in_transaction_ms=30_000,
    max_age=None,
    health_checks=True,
)
MIGRATION = ConnectionSet(
    name="migration",
    lock_ms=None,
    statement_ms=None,
    idle_in_transaction_ms=None,
    max_age=0,
    health_checks=False,
)


def server(request_timeout_seconds: int) -> ConnectionSet:
    """The server's set for its request timeout: two, three and four fifths of it, and never more
    than the worker's. One connection for each request, as before; the health check is named so
    that a longer age, if one is ever chosen, comes with it."""
    fifth = request_timeout_seconds * 1000 // 5
    assert WORKER.lock_ms and WORKER.statement_ms and WORKER.idle_in_transaction_ms
    return ConnectionSet(
        name="server",
        lock_ms=min(2 * fifth, WORKER.lock_ms),
        statement_ms=min(3 * fifth, WORKER.statement_ms),
        idle_in_transaction_ms=min(4 * fifth, WORKER.idle_in_transaction_ms),
        max_age=0,
        health_checks=True,
    )


_thread = threading.local()


def current(request_timeout_seconds: int) -> ConnectionSet:
    """The set this thread's next connection takes."""
    asked: ConnectionSet | None = getattr(_thread, "asked", None)
    return server(request_timeout_seconds) if asked is None else asked


def _transaction_open(connection: Any) -> bool:
    """In a transaction, or on an open connection whose autocommit is off. Read from the wrapper,
    since ``get_autocommit()`` would open a connection to answer."""
    manual = connection.connection is not None and not connection.autocommit
    return bool(connection.in_atomic_block or manual)


@contextmanager
def connecting_as(asked: ConnectionSet) -> Iterator[None]:
    """Within the block, this thread's connections take ``asked``. The thread's open connection is
    closed on the way in and on the way out, so none keeps another set's timeouts."""
    from django.db import connection

    if _transaction_open(connection):
        raise RuntimeError(TRANSACTION_OPEN)
    before: ConnectionSet | None = getattr(_thread, "asked", None)
    connection.close()
    _thread.asked = asked
    try:
        yield
    finally:
        _thread.asked = before
        connection.close()


def usable_connection() -> None:
    """Leave this thread with a connection that works, or raise the database's error.

    One that does not answer is closed and a new one is made, with everything a new connection
    gets (the identity check among them). Refused inside a transaction, or where autocommit is off
    (``transaction_open``): a new connection there could lose what was done."""
    from django.db import connection

    if _transaction_open(connection):
        raise RuntimeError(TRANSACTION_OPEN)
    if connection.connection is not None and not connection.is_usable():
        connection.close()
    connection.ensure_connection()


# Session-scoped, in the two-integer namespace. Positive values also compare directly
# with the two OID fields of pg_locks. No other application lock uses this pair.
# Reserve a second for each synchronous sample call. Real transports need hard timeouts.
CALL_SECONDS = 1
WORKER_LOCK = (0x474C4F57, 1)


class WorkerBusy(BaseException):
    """End this pass, even inside a slice that turns ordinary exceptions into outcomes."""


@contextmanager
def single_worker() -> Iterator[None]:
    """Only the loop owns a lock. One-shot commands use the same timeouts without it."""
    with connecting_as(WORKER):
        previous = getattr(_thread, "exclusive", False)
        _thread.exclusive = True
        try:
            yield
        finally:
            _thread.exclusive = previous


def lock_if_worker(wrapper: Any) -> None:
    """After identity verification, exactly once per new physical connection.

    DatabaseWrapper.connect closes even a partially initialized connection on any failure.
    """
    if getattr(_thread, "exclusive", False):
        with wrapper.cursor() as cursor:
            cursor.execute("SELECT pg_catalog.pg_try_advisory_lock(%s, %s)", WORKER_LOCK)
            if not cursor.fetchone()[0]:
                raise WorkerBusy()


def confirm_worker() -> None:
    """Observe ownership without incrementing the lock count. Never work on an unlocked session."""
    from django.db import connection

    usable_connection()
    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT EXISTS (SELECT FROM pg_catalog.pg_locks"
            " WHERE locktype='advisory' AND pid=pg_catalog.pg_backend_pid()"
            " AND classid=%s AND objid=%s AND objsubid=2 AND mode='ExclusiveLock' AND granted)",
            WORKER_LOCK,
        )
        held = cursor.fetchone()[0]
    if not held:
        connection.close()
        raise WorkerBusy()
