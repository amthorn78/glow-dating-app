"""What the composed suite's cases share (SV5 A2; its brief's D14).

**Over HTTP, on a loopback socket.** The other suites call the routes through Django's test client.
This one serves the composed server's own WSGI application (``glow_server.wsgi``) on
``127.0.0.1``, in the suite's own process, and every request of a case goes to it over a real
connection. ``HttpClient`` has the one method the suites' devices and contexts call on Django's
client (``generic``), so the identity, profile and discovery suites' own helpers are used as they
are, over HTTP (``HttpDevice``, ``HttpContext``).

**One process for the journey.** The sample adapters keep mail, photos and provider texts in one
process's memory, so the journey's server runs in the suite's process, on one thread, as the real
server's one worker does.

**Real processes.** ``ServerProcess`` starts the server as it is started, ``python -m
glow_server.runtime``, with the interpreter of a second environment that holds the server's lock
and nothing else, and stops it with ``SIGTERM``. Its output is kept for the suite's scans; nothing
of it is printed.

**Locks really held** (SV5 B; the brief's D10). ``holding`` takes locks in a transaction on a
connection of its own, on another thread, and keeps them until the block ends. ``configured`` has
this process's backend read another request timeout, for the connections opened within it.

**The worker beside the server** (SV5 C2). ``the_worker`` runs the worker's own loop in a thread of
the suite's process for a block.

**What the scans hold** (SV5 C2-C1; DM-116, C9). ``hold_accounts`` and ``watch_answers`` add each
account's identifier and every answer of the chart stand-in, those thrown away too, to the values
that may be in no output.

**Many writers at once** (SV5 C2; D14, DM-106). ``Crowd`` makes every kind of write of the slices on
a few members, from several clients. ``LoopbackServer`` answers one request at a time, so one alone
could never show a deadlock between two requests: each client has a server of its own, on its own
port and thread, and all of them share this process's samples with the one worker.
"""

from __future__ import annotations

import http.client
import json
import os
import random
import secrets
import signal
import socket
import subprocess
import tempfile
import threading
import time
from collections import Counter
from collections.abc import Callable, Iterator, Mapping
from contextlib import contextmanager
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from glow_ordering_proof.identity_support import Context, Device, SecretLedger, expect

REPO_ROOT = Path(__file__).resolve().parents[3]
API_ROOT = REPO_ROOT / "services" / "api"
HOST = "127.0.0.1"
# What a table of the app is called: a statement that names one is the app's own.
APP_TABLES = ("glow_", "auth_", "django_", "account_", "usersessions_", "socialaccount_", "mfa_")
START_SECONDS = 30.0
STOP_SECONDS = 15.0


class HttpAnswer:
    """An HTTP answer, read as the suites read Django's test client's."""

    def __init__(self, status: int, headers: list[tuple[str, str]], content: bytes) -> None:
        self.status_code = status
        self.content = content
        self._headers = headers

    def get(self, name: str, default: str = "") -> str:
        for held, value in self._headers:
            if held.lower() == name.lower():
                return value
        return default

    def __getitem__(self, name: str) -> str:
        return self.get(name)

    def items(self) -> list[tuple[str, str]]:
        return list(self._headers)

    def json(self) -> Any:
        try:
            return json.loads(self.content.decode("utf-8"))
        except ValueError:
            return None


class HttpClient:
    """The one call the suites make on Django's test client, sent over HTTP instead."""

    def __init__(self, port: int, *, host: str | None = None) -> None:
        self.port = port
        # The Host header a client of this server sends; a case may send another.
        self.host = host or f"{HOST}:{port}"

    def generic(
        self,
        method: str,
        path: str,
        data: str | bytes = b"",
        content_type: str = "application/json",
        headers: Mapping[str, str] | None = None,
        **extra: Any,
    ) -> HttpAnswer:
        body = data.encode("utf-8") if isinstance(data, str) else bytes(data)
        sent = {
            "Host": self.host,
            "User-Agent": "glow-composed-proof",
            "Content-Type": content_type,
            "Connection": "close",
            **dict(headers or {}),
        }
        connection = http.client.HTTPConnection(HOST, self.port, timeout=60)
        try:
            connection.request(method, path, body=body if body else None, headers=sent)
            response = connection.getresponse()
            return HttpAnswer(response.status, response.getheaders(), response.read())
        finally:
            connection.close()

    def get(self, path: str, **kw: Any) -> HttpAnswer:
        return self.generic("GET", path, **kw)

    def post(self, path: str, body: Any = None, **kw: Any) -> HttpAnswer:
        return self.generic("POST", path, data="" if body is None else json.dumps(body), **kw)


class HttpDevice(Device):
    """One app installation, as ``identity_support.Device``, whose client is an HTTP client. Every
    device of the suite reaches the server from this machine's loopback address."""

    def __init__(self, ledger: SecretLedger, port: int) -> None:
        self.ledger = ledger
        self.ip = HOST
        self.client = HttpClient(port)
        self.session_token = None
        self.access = None
        self.refresh = None


@dataclass
class HttpContext(Context):
    """The identity suite's context, whose devices call the server over HTTP."""

    port: int = 0

    def device(self) -> Device:
        return HttpDevice(self.ledger, self.port)


def routes_of(patterns: Any, prefix: str = "") -> list[tuple[str, str]]:
    """Every route of a URL list, with its name, includes followed."""
    found: list[tuple[str, str]] = []
    for pattern in patterns:
        if hasattr(pattern, "url_patterns"):
            found += routes_of(pattern.url_patterns, prefix + str(pattern.pattern))
        else:
            found.append((prefix + str(pattern.pattern), str(pattern.name)))
    return found


# -- the server in the suite's own process ---------------------------------------------------------


class LoopbackServer:
    """The composed server's own WSGI application on a loopback socket, in this process.

    It is served by the standard library's WSGI server with the served runtime's two safe
    classes, which print no request line, address or traceback. One thread serves every request,
    one at a time, as the real server's one worker with one thread does.
    """

    def __init__(self) -> None:
        from wsgiref.simple_server import make_server

        from glow_api.devserver import SafeRequestHandler, SafeWSGIServer
        from glow_server.wsgi import application

        self._server = make_server(
            HOST, 0, application, server_class=SafeWSGIServer, handler_class=SafeRequestHandler
        )
        self.port = int(self._server.server_port)
        self.thread = threading.Thread(
            target=self._server.serve_forever, name="composed-server", daemon=True
        )

    def start(self) -> LoopbackServer:
        self.thread.start()
        return self

    def stop(self) -> None:
        self._server.shutdown()
        self.thread.join(timeout=STOP_SECONDS)
        self._server.server_close()

    def bound_to_loopback_only(self) -> bool:
        return str(self._server.server_address[0]) == HOST


# -- the worker beside the server (SV5 C2; D14) ----------------------------------------------------


@contextmanager
def the_worker(pause: Callable[[float], object] | None = None) -> Iterator[None]:
    """The worker's own loop, in a thread of this process for the block, beside the server and over
    the same samples. It is stopped as a signal would stop it, by its event, and must end by itself;
    whatever ended it sooner fails the block."""
    from glow_server import worker

    stop = threading.Event()
    ended: list[str] = []

    def loop() -> None:
        try:
            worker.Worker(stop, pause).run()
        except BaseException as exc:  # noqa: BLE001 - recorded by type only
            ended.append(type(exc).__name__)

    thread = threading.Thread(target=loop, name=WORKER_THREAD)
    thread.start()
    try:
        yield
        expect(thread.is_alive(), f"the worker ran to the block's end ({ended})")
    finally:
        stop.set()
        thread.join(timeout=60)
    expect(not ended and not thread.is_alive(), f"the worker stopped cleanly ({ended})")


# -- locks and timeouts (SV5 B) --------------------------------------------------------------------


@contextmanager
def holding(*locks: tuple[str, list[Any]]) -> Iterator[int]:
    """Each statement run in one transaction of another connection, whose locks are held until the
    block ends. That connection has the worker's timeouts, so the server's own cannot end it."""
    from django.db import connection, transaction
    from glow_server.connections import WORKER, connecting_as

    blocker: list[int] = []
    taken, release = threading.Event(), threading.Event()
    failed: list[str] = []

    def hold() -> None:
        try:
            with connecting_as(WORKER), transaction.atomic(), connection.cursor() as cursor:
                for statement, parameters in locks:
                    cursor.execute(statement, parameters)
                blocker.append(connection.connection.info.backend_pid)
                taken.set()
                release.wait(START_SECONDS)
        except Exception as exc:  # noqa: BLE001 - recorded by type only
            failed.append(type(exc).__name__)

    thread = threading.Thread(target=hold, name="composed-holder")
    thread.start()
    try:
        expect(taken.wait(STOP_SECONDS), "the locks are held")
        yield blocker[0]
    finally:
        release.set()
        thread.join(timeout=STOP_SECONDS)
    expect(not failed and not thread.is_alive(), "the locks were held to the end")


@contextmanager
def configured(request_timeout_seconds: int) -> Iterator[None]:
    """This process's configuration with another request timeout: what the loader would keep for
    ``GLOW_PROVIDER_TIMEOUT_SECONDS``. Each connection opened within the block takes its timeouts
    from it, the server's thread's among them; this thread's is opened anew on both sides."""
    import dataclasses
    from unittest import mock

    from django.db import connection
    from glow_server import loader

    held = loader.process_configuration()
    changed = dataclasses.replace(held, timeout_seconds=request_timeout_seconds)
    connection.close()
    try:
        with mock.patch.object(loader, "_process", changed):
            yield
    finally:
        connection.close()


@contextmanager
def clocks_no_held_value_can_equal() -> Iterator[None]:
    """What this process's clocks print into the texts the suite scans, made unable to equal a held
    value, as ``profile_suite.duration`` makes the results JSON's (DM-64 T4). The scan's own rules
    stay as they are, and every occurrence still counts.

    A request's ``duration_ms`` was printed with every decimal, so 40.735 ms was the held latitude
    to three decimals: here the event's clock ticks in whole milliseconds, and the number's
    decimals are zeros or nines. An answer's ``Date`` was the second it was sent, which can be a
    held birth time: here it is the start of its hour. The server started as a process of its own
    keeps its clocks."""
    from unittest import mock
    from wsgiref import handlers

    from glow_api import telemetry

    ticking, dated = telemetry.monotonic, handlers.format_date_time
    with (
        mock.patch.object(telemetry, "monotonic", lambda: round(ticking() * 1000) / 1000),
        mock.patch.object(handlers, "format_date_time", lambda at: dated(at - at % 3600)),
    ):
        yield


@contextmanager
def logging_to_the_capture(records: list[str]) -> Iterator[None]:
    """The server's settings point its log handlers at the process's stderr as it was when they
    were made. Within the block they write to ``sys.stderr`` as it is now, the suite's capture, so
    every line the server logs is scanned with everything else the process wrote."""
    import logging
    import sys

    class RawEvent(logging.Handler):
        def emit(self, record: logging.LogRecord) -> None:
            # Scan the event before formatting, including fields the sink might drop.
            records.append(repr((record.msg, record.args, getattr(record, "glow_event", None))))

    raw = RawEvent()
    events = logging.getLogger("glow.telemetry")
    events.addHandler(raw)
    moved: list[tuple[logging.StreamHandler[Any], Any]] = []
    loggers = [logging.getLogger(), *map(logging.getLogger, list(logging.root.manager.loggerDict))]
    for logger in loggers:
        for handler in getattr(logger, "handlers", []):
            if isinstance(handler, logging.StreamHandler) and not any(
                handler is held for held, _ in moved
            ):
                moved.append((handler, handler.setStream(sys.stderr)))
    try:
        yield
    finally:
        events.removeHandler(raw)
        for handler, stream in moved:
            if stream is not None:
                handler.setStream(stream)


# -- what the scans hold beside the members' own values (SV5 C2-C1; C9) ----------------------------


def hold_accounts(values: Any) -> None:
    """Every account's identifier the database has, as Python prints one, with its dashes and
    without. Asked after each case, so that an account a later one removed is held too."""
    from glow_persistence.models import AppAccount

    for account_id in AppAccount.objects.values_list("id", flat=True):
        values.add(str(account_id))
        values.add(account_id.hex)


def answer_values(answer: Any) -> list[str]:
    """What an answer of the chart port says of its account: the engine's reference, the mapping's
    version and the two engine versions, each the account's own. The fixture set's version and the
    adapter's are one fixed word each, the same for everyone."""
    provenance, mapping = answer.provenance, answer.mapping
    found = [provenance.simulated_engine_version, provenance.simulated_engine_contract_version]
    if mapping is not None:
        found += [mapping.engine_reference.value, mapping.mapping_version]
    return found


def watch_answers(resolver: Any, values: Any) -> None:
    """Every answer the resolver gives joins the values as it is given, whatever the step does with
    it: one refused under the locks, or replaced by a case, is in no row. Once per run."""
    answered = resolver.resolve

    def resolve(*asked: Any) -> Any:
        answer = answered(*asked)
        for value in answer_values(answer):
            values.add(value)
        return answer

    resolver.resolve = resolve


# -- the server as a real process ------------------------------------------------------------------


def free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        probe.bind((HOST, 0))
        return int(probe.getsockname()[1])


def server_environ(**changes: str | None) -> dict[str, str]:
    """The environment a server process is given: a copy of this process's own, which the loader
    admitted, without the settings module the suite itself runs under (the entrypoint fixes its
    own). A change of ``None`` takes its name out. This process's own environment is never
    written."""
    given = {name: value for name, value in os.environ.items() if name != "DJANGO_SETTINGS_MODULE"}
    given.update({name: value for name, value in changes.items() if value is not None})
    return {name: value for name, value in given.items() if changes.get(name, "") is not None}


@dataclass
class Refusal:
    status: int
    line: Any
    lines: int
    output: str


def refused_start(python: str, environ: Mapping[str, str], *arguments: str) -> Refusal:
    """The entrypoint, run to its refusal: its exit status and its one line."""
    result = subprocess.run(
        [python, "-m", "glow_server.runtime", *arguments],
        cwd=API_ROOT,
        env=dict(environ),
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    printed = [line for line in (result.stdout + result.stderr).splitlines() if line.strip()]
    try:
        line = json.loads(printed[0]) if printed else None
    except ValueError:
        line = None
    return Refusal(result.returncode, line, len(printed), result.stdout + result.stderr)


@dataclass
class ServerProcess:
    """``python -m glow_server.runtime`` as a process of its own, on a loopback port."""

    python: str
    environ: dict[str, str]
    port: int = field(default_factory=free_port)
    output: str = ""
    returncode: int | None = None
    _process: subprocess.Popen[bytes] | None = None
    _log: Any = None

    def start(self) -> ServerProcess:
        self._log = tempfile.TemporaryFile()  # noqa: SIM115 - closed in ``stop``
        self._process = subprocess.Popen(
            [self.python, "-m", "glow_server.runtime"],
            cwd=API_ROOT,
            env={**self.environ, "PORT": str(self.port)},
            stdout=self._log,
            stderr=subprocess.STDOUT,
        )
        client = HttpClient(self.port)
        deadline = time.monotonic() + START_SECONDS
        while time.monotonic() < deadline:
            if self._process.poll() is not None:
                break
            try:
                if client.get("/health/live").status_code == 200:
                    return self
            except OSError:
                time.sleep(0.1)
        self.stop()
        raise AssertionError("the server process did not answer on its port")

    @property
    def client(self) -> HttpClient:
        return HttpClient(self.port)

    def processes(self) -> list[int]:
        """The process the entrypoint became, and each it made."""
        assert self._process is not None
        pid = self._process.pid
        children = Path(f"/proc/{pid}/task/{pid}/children").read_text(encoding="ascii").split()
        return [pid, *map(int, children)]

    def stop(self) -> int | None:
        """``SIGTERM`` to the process the entrypoint became, and its exit status."""
        process = self._process
        if process is None:
            return self.returncode
        if process.poll() is None:
            process.send_signal(signal.SIGTERM)
            try:
                process.wait(timeout=STOP_SECONDS)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=STOP_SECONDS)
                self.returncode = -9
        if self.returncode is None:
            self.returncode = process.returncode
        if self._log is not None:
            self._log.seek(0)
            self.output = self._log.read().decode("utf-8", "replace")
            self._log.close()
            self._log = None
        self._process = None
        return self.returncode

    def events(self) -> list[dict[str, Any]]:
        """The declared events among the process's output lines, once it has stopped."""
        found = []
        for line in self.output.splitlines():
            if line.startswith("{"):
                try:
                    value = json.loads(line)
                except ValueError:
                    continue
                if isinstance(value, dict) and "event" in value:
                    found.append(value)
        return found


def names_held(pid: int) -> set[str]:
    """The names, and only the names, of the environment a process was started with."""
    held = Path(f"/proc/{pid}/environ").read_bytes()
    return {entry.partition(b"=")[0].decode("ascii") for entry in held.split(b"\0") if entry}


@contextmanager
def running(python: str, environ: dict[str, str], sink: list[str]) -> Iterator[ServerProcess]:
    """A server process for the block; whatever it printed joins ``sink`` afterwards, so the
    suite's scans read it with the rest."""
    process = ServerProcess(python, environ)
    try:
        yield process.start()
    finally:
        process.stop()
        sink.append(process.output)


def installed_packages(python: str) -> list[str]:
    """The distributions an interpreter's environment holds, by normalized name."""
    result = subprocess.run(
        [
            python,
            "-c",
            "import importlib.metadata as m, json\n"
            "print(json.dumps(sorted({d.metadata['Name'].lower().replace('_', '-')"
            " for d in m.distributions()})))",
        ],
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
        env={"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "LANG": "C.UTF-8"},
    )
    expect(result.returncode == 0, "the server's environment answers")
    found: list[str] = json.loads(result.stdout.strip().splitlines()[-1])
    return found


def locked_packages() -> list[str]:
    """The packages ``requirements-server.lock`` pins, by normalized name."""
    import re

    text = (API_ROOT / "requirements-server.lock").read_text(encoding="utf-8")
    return sorted(
        name.lower().replace("_", "-")
        for name in re.findall(r"^([A-Za-z0-9_.-]+)==", text, re.MULTILINE)
    )


# -- many writers at once (SV5 C2; D14's concurrency run) ------------------------------------------

# Each kind of operation, and the least number that must be carried through for the run to count:
# about a third of what a four-core machine did in the run's time, so that a slower one still
# passes, and enough that each kind met the others many times. Staff's two are few because each
# takes a photo, or a whole member, out of the run for good.
KINDS: dict[str, int] = {
    "send": 40,
    "a like that matches": 5,
    "unmatch": 3,
    "block": 10,
    "unblock": 8,
    "register": 10,
    "rotate": 8,
    "revoke": 6,
    "settings": 8,
    "pause": 5,
    "resume": 5,
    "sign-out": 5,
    "field": 10,
    "preference": 10,
    # SV3-P (its brief's acceptance check 11).
    "priorities": 10,
    "area": 10,
    "birth input": 5,
    "photo grant": 5,
    "photo reorder": 3,
    "photo removal": 3,
    "staff restrict a photo": 2,
    "staff restrict a profile": 2,
}
# The kinds that lock both accounts of a pair: every second choice is one of these.
OF_A_PAIR = ("send", "a like that matches", "unmatch", "block", "unblock")
# The kinds that end a match, or take a pair, a photo or a member out of the run. A pair matches
# once, so in a long run these would leave a send, or a reorder, nothing to be made on.
USES_UP = (
    "unmatch",
    "block",
    "photo removal",
    "staff restrict a photo",
    "staff restrict a profile",
)
DEADLOCK = "40P01"
# A wait for a lock that reached its time limit: a broken rule of the run, by its own name (R1).
LOCK_TIMEOUT = "55P03"
# The worker's thread (``the_worker``): whose statements the watch tells from the clients'.
WORKER_THREAD = "composed-worker"
# The worker's own planted error in the control: PostgreSQL's code for a division by zero.
PLANTED = "SELECT 1/0"
PLANTED_CODE = "22012"


class NothingToDo(Exception):
    """An operation found nothing of its kind to do yet, such as an unmatch with no match."""


@dataclass
class Person:
    member: Any
    photos: list[str]
    # The installations registered under the member's first session.
    devices: list[str] = field(default_factory=list)
    # Further signed-in devices, for the sign-outs: one session each.
    spare: list[str] = field(default_factory=list)
    restricted: bool = False


@dataclass
class Tally:
    """What the run did, as counts and codes only."""

    done: Counter[str] = field(default_factory=Counter)
    refused: Counter[str] = field(default_factory=Counter)
    # An answer of 500 or more, by operation, status and code.
    failed: Counter[str] = field(default_factory=Counter)
    # Every statement the database ended, by its code, whose it was and its own first words.
    ended: Counter[str] = field(default_factory=Counter)
    # The statements the watch saw, of the worker's own connection and of the others.
    watched: Counter[str] = field(default_factory=Counter)
    # While the clients run, a statement that locks a row is followed by a short wait.
    slowed: bool = False
    errors: Counter[str] = field(default_factory=Counter)
    seconds: float = 0.0
    deadlocks: int = 0
    # The events the worker had not finished well after the run.
    left: int = 0

    def short(self) -> dict[str, int]:
        """Each kind that has not reached its least number yet, and what it has."""
        return {kind: self.done[kind] for kind, least in KINDS.items() if self.done[kind] < least}


def deadlocks_counted() -> int:
    """PostgreSQL's own count for this database, read afresh. A backend reports what it counted
    when it ends its work or its connection, so the run's connections are closed first."""
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute("SELECT pg_catalog.pg_stat_clear_snapshot()")
        cursor.execute(
            "SELECT deadlocks FROM pg_catalog.pg_stat_database WHERE datname = current_database()"
        )
        return int(cursor.fetchone()[0])


@contextmanager
def every_statement_watched(tally: Tally, rng: random.Random) -> Iterator[None]:
    """Every connection that opens within the block, on any thread but this one: a statement the
    database ends is counted by its code and by whose it was. **The block begins before the worker
    does** (C7): its one connection lives for the whole run, and one that was open already would
    never be watched. While ``tally.slowed``, a statement that locks a row is followed by a wait
    (``locks_held_a_little_longer``). It changes no statement and no order."""
    from django.db.backends.signals import connection_created

    own, counting = threading.get_ident(), threading.Lock()

    def watch(execute: Any, sql: str, params: Any, many: bool, context: Any) -> Any:
        worker = threading.current_thread().name == WORKER_THREAD
        whose = "the worker" if worker else "a request"
        with counting:
            tally.watched[whose] += 1
        try:
            found = execute(sql, params, many, context)
        except Exception as exc:
            code = getattr(exc.__cause__, "sqlstate", None) or type(exc).__name__
            with counting:
                tally.ended[f"{code}: {whose}: {' '.join(sql.split())[:120]}"] += 1
            raise
        if tally.slowed and any(f" FOR {mode}" in sql for mode in ("UPDATE", "NO KEY", "SHARE")):
            time.sleep(rng.random() * 0.005)
        return found

    def connected(sender: Any, connection: Any, **kwargs: Any) -> None:
        if threading.get_ident() != own and watch not in connection.execute_wrappers:
            connection.execute_wrappers.append(watch)

    connection_created.connect(connected)
    try:
        yield
    finally:
        connection_created.disconnect(connected)


@contextmanager
def locks_held_a_little_longer(tally: Tally) -> Iterator[None]:
    """Each watched connection waits up to 5 ms after a statement that locks a row, inside its
    transaction, so that two transactions overlap far more often than this machine's speed would
    have them. The threads also take turns ten times as often as Python's own setting has them, or
    most of the run would be waiting for a turn."""
    import sys

    turns = sys.getswitchinterval()
    tally.slowed = True
    sys.setswitchinterval(turns / 10)
    try:
        yield
    finally:
        sys.setswitchinterval(turns)
        tally.slowed = False


@contextmanager
def one_error_of_the_workers() -> Iterator[list[int]]:
    """The control of the watch itself, in the proof only (C7): the worker's first retention sweep
    sends one statement that PostgreSQL ends, on the worker's own connection. The lane fails alone,
    and says so. Yields the count of errors planted."""
    from unittest import mock

    from django.db import connection
    from glow_server import worker

    planted: list[int] = []
    sweep = worker.run_retention

    def broken(**given: Any) -> Any:
        if not planted:
            planted.append(1)
            with connection.cursor() as cursor:
                cursor.execute(PLANTED)
        return sweep(**given)

    with mock.patch.object(worker, "run_retention", broken):
        yield planted


class Crowd:
    """Members who match, and every operation of ``KINDS`` on them, over HTTP but for staff's three,
    which have no route: its two kinds, and the lift before each save of the birth details. Any
    thread may do any of them for any member, so commands of one account, of a pair and of both
    sides of a pair meet. A refusal is an answer like another here: a version another command moved,
    a match that has ended. What the run looks for is in ``Tally``."""

    def __init__(self, discovery: Any, chat: Any, people: list[Person], tally: Tally) -> None:
        self.discovery, self.chat, self.people = discovery, chat, people
        self.profiles = discovery.profiles
        self.tally = tally
        self._lock = threading.Lock()
        # Each pair's match, once it has one; a pair whose match ended has ``None``.
        self.matches: dict[frozenset[int], str | None] = {}
        # Whose each push token is, by account.
        self.owners: dict[str, str] = {}
        self.born = self.profiles.adult_date()
        self.policy = str(self.profiles.catalog(people[0].member)["policy_version"])
        # Staff restrict members until this many are left.
        self.least_people = max(6, len(people) - 5)
        self.blocks: set[tuple[int, int]] = set()

    def as_member(self, index: int, client: HttpClient, access: str | None = None) -> Any:
        """The member as this thread's own client calls for them."""
        from glow_ordering_proof.identity_support import Member

        whose = self.people[index].member
        device = HttpDevice(self.profiles.ledger, client.port)
        device.client, device.access = client, access or whose.device.access
        return Member(whose.email, whose.password, whose.user_id, whose.account_id, device)

    def able(self, rng: random.Random, count: int = 1) -> list[int]:
        free = [index for index, person in enumerate(self.people) if not person.restricted]
        if len(free) < count:
            raise NothingToDo
        return rng.sample(free, count)

    def matched(self, rng: random.Random) -> tuple[frozenset[int], str]:
        """One of the three newest live matches, so that the writers of a pair meet on it."""
        with self._lock:
            live = [(pair, match) for pair, match in self.matches.items() if match is not None]
        if not live:
            raise NothingToDo
        return rng.choice(live[-3:])

    @staticmethod
    def version(model: str, **where: Any) -> int:
        """A row's version, read by this thread itself: the requests of the run are its writes, not
        the reads a client would make before each. 0 where there is no row."""
        from glow_persistence import models

        rows = getattr(models, model).objects.filter(**where).order_by("-version")
        return int(rows.values_list("version", flat=True).first() or 0)

    # -- the operations: each returns when it was carried through, and raises otherwise ------------

    def act(self, kind: str, rng: random.Random, client: HttpClient) -> None:
        getattr(self, "do_" + kind.replace(" ", "_").replace("-", "_"))(rng, client)

    @staticmethod
    def ok(reply: Any) -> dict[str, Any]:
        expect(reply.status == 200, "carried through")
        data = (reply.body or {}).get("data")
        return data if isinstance(data, dict) else {}

    def do_send(self, rng: random.Random, client: HttpClient) -> None:
        pair, match = self.matched(rng)
        author = self.as_member(rng.choice(sorted(pair)), client)
        body = self.chat.message(author, match, expected=self.version("Match", pk=match))
        self.ok(self.chat.send(author, body))

    def do_a_like_that_matches(self, rng: random.Random, client: HttpClient) -> None:
        from glow_ordering_proof import interaction_cases

        for _ in range(20):
            first, second = self.able(rng, 2)
            if frozenset((first, second)) not in self.matches:
                break
        else:
            raise NothingToDo
        for one, other in ((first, second), (second, first)):
            actor, target = self.as_member(one, client), self.as_member(other, client)
            page = self.ok(self.discovery.page_reply(actor))
            standing = self.version(
                "DirectionalInteraction", actor_id=actor.account_id, target_id=target.account_id
            )
            body = interaction_cases._intent(
                self.discovery, actor, target, "like", page, expected=standing
            )
            made = self.ok(self.profiles.command(actor, interaction_cases.INTERACTION, body))
            if made.get("match_id") is not None:
                with self._lock:
                    self.matches.setdefault(frozenset((first, second)), str(made["match_id"]))
                return
        raise NothingToDo

    def over(self, pair: frozenset[int]) -> None:
        with self._lock:
            self.matches[pair] = None

    def do_unmatch(self, rng: random.Random, client: HttpClient) -> None:
        from types import SimpleNamespace

        from glow_ordering_proof import interaction_cases

        pair, match = self.matched(rng)
        actor = self.as_member(rng.choice(sorted(pair)), client)
        _, reply = interaction_cases._unmatch(
            self.discovery,
            actor,
            SimpleNamespace(id=match),
            expected=self.version("Match", pk=match),
        )
        self.ok(reply)
        self.over(pair)

    def _blocking(self, actor: Any, target: Any, action: str) -> None:
        from glow_ordering_proof import interaction_cases

        standing = self.version("Block", actor_id=actor.account_id, target_id=target.account_id)
        _, reply = interaction_cases._block(
            self.discovery, actor, target, action, expected=standing
        )
        self.ok(reply)

    def do_block(self, rng: random.Random, client: HttpClient) -> None:
        # Two times in ten one of a live match, whose other writers it then meets.
        pair = self.able(rng, 2)
        if rng.random() < 0.2:
            pair = sorted(self.matched(rng)[0])
            rng.shuffle(pair)
        first, second = pair
        if (first, second) in self.blocks:
            raise NothingToDo
        actor, target = self.as_member(first, client), self.as_member(second, client)
        self._blocking(actor, target, "block")
        # Only a pair that has matched is over, since a pair matches once. Another can still match
        # once it is unblocked: marked over too, it left a fast machine's run no pair to match, and
        # so nothing to send or push (SV2-L; OD-21). The database says which it is, as a match can
        # be made just before the block and noted here just after it.
        low, high = sorted((actor.account_id, target.account_id))
        if self.version("Match", account_low_id=low, account_high_id=high):
            self.over(frozenset(pair))
        self.blocks.add((first, second))

    def do_unblock(self, rng: random.Random, client: HttpClient) -> None:
        with self._lock:
            standing = sorted(self.blocks)
        if not standing:
            raise NothingToDo
        first, second = rng.choice(standing)
        actor, target = self.as_member(first, client), self.as_member(second, client)
        self._blocking(actor, target, "unblock")
        self.blocks.discard((first, second))

    def new_token(self, person: Person) -> str:
        token = f"synthetic-storm-token-{secrets.token_hex(24)}"
        self.profiles.ledger.add(token)
        self.owners[token] = str(person.member.account_id)
        return token

    def do_register(self, rng: random.Random, client: HttpClient) -> None:
        (index,) = self.able(rng)
        if len(self.people[index].devices) >= 6:
            raise NothingToDo
        self.register(index, client)

    def register(self, index: int, client: HttpClient) -> str:
        person, installation = self.people[index], self.chat.installation()
        member, token = self.as_member(index, client), self.new_token(person)
        self.ok(self.chat.register(member, installation, token=token))
        person.devices.append(installation)
        return str(installation)

    def everyone_listens(self, client: HttpClient) -> None:
        """Before the run: a phone for each member, with both kinds of notification on."""
        for index in range(len(self.people)):
            installation = self.register(index, client)
            member = self.as_member(index, client)
            self.ok(self.chat.save_settings(member, installation, True, True, 1))

    def registered(self, rng: random.Random) -> tuple[int, str, int]:
        """A member with a registered installation, and its version as the database has it."""
        from glow_persistence.models import DeviceRegistration

        holding = [index for index in self.able(rng) if self.people[index].devices]
        if not holding:
            raise NothingToDo
        installation = rng.choice(list(self.people[holding[0]].devices))
        rows = DeviceRegistration.objects.filter(installation_id=installation, state="active")
        version = rows.values_list("version", flat=True).first()
        if version is None:
            raise NothingToDo
        return holding[0], installation, int(version)

    def do_rotate(self, rng: random.Random, client: HttpClient) -> None:
        index, installation, version = self.registered(rng)
        token = self.new_token(self.people[index])
        member = self.as_member(index, client)
        self.ok(self.chat.register(member, installation, version, token=token))

    def do_revoke(self, rng: random.Random, client: HttpClient) -> None:
        index, installation, version = self.registered(rng)
        self.ok(self.chat.revoke(self.as_member(index, client), installation, version))
        self.people[index].devices.remove(installation)

    def do_settings(self, rng: random.Random, client: HttpClient) -> None:
        index, installation, version = self.registered(rng)
        member = self.as_member(index, client)
        self.ok(self.chat.save_settings(member, installation, rng.random() < 0.8, True, version))

    def _visibility(self, rng: random.Random, client: HttpClient, action: str) -> None:
        from glow_ordering_proof.profile_support import VISIBILITY

        wanted = "visible" if action == "pause" else "paused"
        for index in self.able(rng, 4):
            member = self.as_member(index, client)
            standing = self.version("Profile", account_id=member.account_id, state=wanted)
            if standing:
                meta = self.profiles.meta(standing)
                body = {"operation": "visibility", "meta": meta, "action": action}
                self.ok(self.profiles.command(member, VISIBILITY, body))
                return
        raise NothingToDo

    def do_pause(self, rng: random.Random, client: HttpClient) -> None:
        self._visibility(rng, client, "pause")

    def do_resume(self, rng: random.Random, client: HttpClient) -> None:
        self._visibility(rng, client, "resume")

    def do_sign_out(self, rng: random.Random, client: HttpClient) -> None:
        """Another of the member's devices, registered first, so that its end is F12's too."""
        with self._lock:
            able = [i for i, person in enumerate(self.people) if person.spare]
            if not able:
                raise NothingToDo
            index = rng.choice(able)
            access = self.people[index].spare.pop()
        member, person = self.as_member(index, client, access), self.people[index]
        self.chat.register(member, self.chat.installation(), token=self.new_token(person))
        gone = member.device.app("DELETE", "auth/session", bearer=access)
        expect(gone.status == 401, "signed out")

    def do_field(self, rng: random.Random, client: HttpClient) -> None:
        member, shown = self.as_member(self.able(rng)[0], client), rng.random() < 0.5
        standing = self.version("ProfileFieldChoice", account_id=member.account_id, field="gender")
        reply = self.profiles.field(
            member, "gender", ["woman"], shown=shown, expected=standing, policy_version=self.policy
        )
        self.ok(reply)

    def do_preference(self, rng: random.Random, client: HttpClient) -> None:
        member = self.as_member(self.able(rng)[0], client)
        wanted = rng.choice((["all"], ["woman"], ["woman", "man"]))
        self.ok(self.profiles.sets(member, {"gender": wanted}))

    def do_priorities(self, rng: random.Random, client: HttpClient) -> None:
        """A new set, or one time in three a clearing, which a day's limit never holds, so that the
        run always finds one to carry through. Each set has a category at 0, so that every like and
        page meets the zero rule, and none that is anyone's number one, so that it hides no pair the
        run's likes need."""
        from glow_ordering_proof.profile_support import a_set

        member = self.as_member(self.able(rng)[0], client)
        standing = self.version("Preferences", account_id=member.account_id)
        first = None if rng.random() < 1 / 3 else rng.choice(("heat", "harmony", "drive"))
        chosen = None if first is None else a_set(balance=(0, None), heat=(50, rng.choice((1, 95))))
        self.ok(self.profiles.prioritize(member, first, chosen, expected=standing))

    def do_area(self, rng: random.Random, client: HttpClient) -> None:
        from glow_ordering_proof.profile_support import LOS_ANGELES, NEW_YORK

        member = self.as_member(self.able(rng)[0], client)
        self.ok(self.profiles.area(member, rng.choice((LOS_ANGELES, NEW_YORK))))

    def do_birth_input(self, rng: random.Random, client: HttpClient) -> None:
        """Support's lift of the limit, then other details on the same date: with the one correction
        that a member has by themselves (OD-103) the kind would soon be refused every time. A lift
        that finds nothing counted is ``no_change``."""
        from glow_profiles import staff

        member = self.as_member(self.able(rng)[0], client)
        lifted = staff.lift_change_limit(member.account_id, "birth_date", **self._staff())
        if lifted.outcome == "error":
            self.tally.failed[f"called: {lifted.reason}"] += 1
        expect(lifted.outcome in ("applied", "no_change"), "the limit is lifted")
        standing = self.version("BirthInput", account_id=member.account_id)
        self.ok(self.profiles.birth_input(member, self.born, expected=standing))

    def do_photo_grant(self, rng: random.Random, client: HttpClient) -> None:
        """The grant, then the phone's upload and the store's event, which the case plays."""
        from glow_profiles import media

        (index,) = self.able(rng)
        person = self.people[index]
        if len(person.photos) >= 4:
            raise NothingToDo
        member = self.as_member(index, client)
        body = self.profiles.media_intent(
            member, "request_upload", expected=self._photos_at(member)
        )
        asset = str(self.ok(self.profiles.command(member, "/api/v1/media", body))["asset_id"])
        self.note_step(media.record_upload(self.profiles.put_photo(asset)))
        person.photos.append(asset)

    def note_step(self, result: Any) -> None:
        if result.outcome == "error":
            self.tally.failed[f"called: {result.reason}"] += 1
        expect(result.outcome == "applied", "carried through")

    @staticmethod
    def _shown(member: Any) -> list[str]:
        from glow_profiles import media

        return list(media.approved_ids(member.account_id))

    @staticmethod
    def _photos_at(member: Any) -> int:
        from glow_profiles import media

        return int(media.collection_version(member.account_id))

    def do_photo_reorder(self, rng: random.Random, client: HttpClient) -> None:
        member = self.as_member(self.able(rng)[0], client)
        shown = self._shown(member)
        if len(shown) < 2:
            raise NothingToDo
        rng.shuffle(shown)
        body = self.profiles.media_intent(
            member, "reorder", ordered=shown, expected=self._photos_at(member)
        )
        self.ok(self.profiles.command(member, "/api/v1/media", body))

    def do_photo_removal(self, rng: random.Random, client: HttpClient) -> None:
        (index,) = self.able(rng)
        member, person = self.as_member(index, client), self.people[index]
        shown = self._shown(member)
        if len(shown) < 2:
            raise NothingToDo
        asset = rng.choice(shown)
        standing = self.version("MediaAsset", pk=asset)
        body = self.profiles.media_intent(member, "remove", asset_id=asset, expected=standing)
        self.ok(self.profiles.command(member, "/api/v1/media", body))
        if asset in person.photos:
            person.photos.remove(asset)

    def _staff(self) -> dict[str, Any]:
        from uuid import uuid4

        from glow_ordering_proof.profile_support import STAFF

        return {"staff_subject": STAFF, "reason": "SV5-proof", "request_id": uuid4()}

    def do_staff_restrict_a_photo(self, rng: random.Random, client: HttpClient) -> None:
        from uuid import UUID

        from glow_profiles import staff

        (index,) = self.able(rng)
        shown = self._shown(self.as_member(index, client))
        if len(shown) < 2:
            raise NothingToDo
        self.note_step(staff.restrict_media(UUID(rng.choice(shown)), **self._staff()))

    def do_staff_restrict_a_profile(self, rng: random.Random, client: HttpClient) -> None:
        from glow_profiles import staff

        with self._lock:
            free = [i for i, person in enumerate(self.people) if not person.restricted]
            if len(free) <= self.least_people:
                raise NothingToDo
            index = rng.choice(free)
            self.people[index].restricted = True
        account_id = self.people[index].member.account_id
        self.note_step(staff.restrict_profile(account_id, **self._staff()))

    # -- the run -----------------------------------------------------------------------------------

    def run(
        self,
        *,
        seed: int,
        servers: list[LoopbackServer],
        seconds: float,
        limit: float,
        until_deadlock: bool,
        enough: Callable[[], bool],
    ) -> Tally:
        """Every client in a thread of its own, on a server of its own, for ``seconds``, and then
        on until each kind has its least number and ``enough`` says that the pushes have theirs, to
        ``limit`` at most (R1; DM-116, BC6; DM-117, F3): each time one of the kinds furthest from
        its least number. Once ``seconds`` are over, a kind of ``USES_UP`` that has its own is left
        out, and every other one goes on beside the short ones, so that what these need is still
        there and they still meet the others. With ``until_deadlock`` the first deadlock ends it
        sooner."""
        from django.db import connection

        tally, began = self.tally, time.monotonic()
        over = threading.Event()

        def kinds(rng: random.Random) -> tuple[str, ...]:
            among = OF_A_PAIR if rng.random() < 0.5 else tuple(KINDS)
            if time.monotonic() - began < seconds:
                return among
            short = tally.short()
            return tuple(kind for kind in among if kind in short or kind not in USES_UP)

        def goes_on() -> bool:
            spent = time.monotonic() - began
            return not over.is_set() and (
                spent < seconds or (spent < limit and (bool(tally.short()) or not enough()))
            )

        def client(number: int, server: LoopbackServer) -> None:
            rng, own = random.Random(f"{seed}:{number}"), _Watched(server.port, tally)
            try:
                while goes_on():
                    ranked = sorted(kinds(rng), key=lambda kind: tally.done[kind] / KINDS[kind])
                    kind = own.kind = rng.choice(ranked[: max(3, len(ranked) // 3)])
                    try:
                        self.act(kind, rng, own)
                        tally.done[kind] += 1
                    except NothingToDo:
                        time.sleep(0.002)
                    except AssertionError:
                        tally.refused[own.last or f"{kind}: by the client"] += 1
                    except Exception as exc:  # noqa: BLE001 - counted by type only
                        tally.errors[f"{kind}: {type(exc).__name__}"] += 1
                    if until_deadlock and any(e.startswith(DEADLOCK) for e in tally.ended):
                        over.set()
            finally:
                connection.close()

        threads = [
            threading.Thread(target=client, args=item, name=f"composed-client-{item[0]}")
            for item in enumerate(servers)
        ]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join(timeout=limit + 60)
        expect(not any(thread.is_alive() for thread in threads), "every client ended")
        tally.seconds = time.monotonic() - began
        return tally


class _Watched(HttpClient):
    """A client that counts each answer of 500 or more under what it was doing."""

    def __init__(self, port: int, tally: Tally) -> None:
        super().__init__(port)
        self.tally, self.kind, self.last = tally, "", ""

    def generic(self, *args: Any, **kwargs: Any) -> HttpAnswer:
        answer = super().generic(*args, **kwargs)
        self.last = ""
        if answer.status_code != 200:
            body = answer.json()
            code = body.get("code") if isinstance(body, dict) else None
            self.last = f"{self.kind}: {answer.status_code} {code}"
            if answer.status_code >= 500:
                self.tally.failed[self.last] += 1
        return answer


@contextmanager
def one_lock_order_turned_round() -> Iterator[None]:
    """The run's planted control, in the proof only: discovery's and the interactions' commands on a
    pair lock the higher account first (``glow_discovery.interactions._lock_pair`` with its order
    turned round), while chat's send, the reads and the push's check still take the lower first."""
    from unittest import mock

    from glow_discovery import interactions
    from glow_profiles.tx import Refused, lock_account

    def turned(tx: Any, actor_id: Any, other_id: Any) -> None:
        accounts = {actor_id} if other_id is None else {actor_id, other_id}
        for account_id in sorted(accounts, reverse=True):
            try:
                lock_account(tx, account_id)
            except Refused as refused:
                if account_id == actor_id or refused.reason != "account_not_active":
                    raise

    with mock.patch.object(interactions, "_lock_pair", turned):
        yield
