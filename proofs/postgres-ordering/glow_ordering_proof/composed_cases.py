"""The composed suite's cases (SV5 A2, its brief's D2, D3, D5, D7 and D14; SV5 B and B-C1, its D10;
SV5 C1, C2, C2-C1 and C2-C2, its D11 to D14; SV2-L and its C1, its brief's acceptance checks 2 and
10; SV2-L2, its brief's acceptance check 11; SV2-S, its brief's acceptance checks 12 and 13).

Each case runs against the composed server itself: its own settings through its own loader, its
own database backend, and its own WSGI application, called over HTTP on a loopback socket.

- **In the suite's process** (``composed_support.LoopbackServer``): what the settings are, health,
  every route, the fixed JSON answers, the log's route names, the database's identity on every
  connection, the shared cache, and the journey.
- **As real processes** (``composed_support.ServerProcess``), started with the interpreter of a
  second environment that holds the server's lock alone: each refusal of the entrypoint, readiness
  on its own database and on another, a sign-in limit spent on one process and found spent on
  another, a clean stop, the names it holds, and a lock's timeout answered before its watchdog.
- **The timeouts and the retention** (SV5 B): locks really held against a route of each slice, and
  the rows each sweep removes and keeps, with chat's history read before and after. Since B-C1
  (DM-112), a lock that only a chat writer nested in a slice's transaction waits for, one case for
  each place that judges such a writer's result.
- **The worker** (SV5 C1, C2): its connection, its lanes and its real process; one failed wake, the
  recheck a reorder put off, and the chart step. Since C2-C1 (DM-116), many failed wakes and new
  ones, a session lost inside a step's own transaction, an answer for another revision, and a birth
  text the chart port would read as blank. Since C2-C2 (DM-117), a lost session ends its lane's turn
  and not the pass: slow photo calls leave the later lanes theirs, and a rival's lock still ends it.
- **The change limits** (SV2-L; OD-64): two commands of one member at the same moment, each over
  HTTP to a server of its own, with one change left; the retention's step for the counted changes,
  in the command and in the worker's lane; and, since its correction C1 (DM-120), that step beside a
  publication of its setting, in both orders. Since SV2-L2 (OD-103), the birth details held, given
  again, with the worker's step after them and the chart port's calls counted.

**The journey, and who plays what** (D14; DM-107). Two members sign up, verify by the mailed code,
consent, give their birth details, complete their profiles and photos, discover and like each
other, match, register a device each, send and read a message, receive the push, block and sign
out. Every step of theirs is a request to the server, and the worker's own loop, in a thread of
this process, makes every provider step. The case plays the parties outside the server alone, and
names each where it does:

- **the phone's mailbox:** the code is read from the sample mail backend's memory;
- **the phone's upload and the photo store:** the object is put in the sample store, and the
  store's completion event is handed to ``record_upload``, which no route or worker takes in yet.

A second journey turns the photo check on and shows the recheck. A third (SV2-S; OD-114) signs one
member up for romance and one for friendship, without a word about themselves, and reads back what
each answer started them with. **The other cases** that need a
visible pair keep their shorter way to one (``_to_visible``), with no worker: there the case also
runs the photo steps and writes the chart, and says so.

**The order.** Those cases leave events and birth inputs behind that the worker's lanes take. So the
journey, and the case of AC1's commands, first run the worker until the queue is empty, and each
case of a lane drains it; the two concurrency runs come last, and the control, which leaves its own
events waiting, last of all.

**AC1's two commands** (``serve.``) run as real processes, and **the concurrency run** (``storm.``)
on several servers and threads (``composed_support.Crowd``).

Every case makes what it needs; none depends on another's members. Since AC3-A's C2 each begins
with the members of the earlier ones out of sight (``run_case``), as the discovery and the chat
suites' do: a member's first page of Recommended holds the best 20 of whoever fits, so with more in
sight a like could miss the one that its case means. A case returns a short detail line, or raises
``CaseFailed``.
"""

from __future__ import annotations

import re
import select
import threading
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from uuid import UUID, uuid4

from glow_ordering_proof.composed_support import (
    APP_TABLES,
    HttpAnswer,
    HttpClient,
    HttpDevice,
    LoopbackServer,
    configured,
    holding,
    installed_packages,
    locked_packages,
    names_held,
    refused_start,
    routes_of,
    running,
    server_environ,
    the_worker,
)
from glow_ordering_proof.discovery_support import NEW_YORK, DiscoveryContext
from glow_ordering_proof.identity_support import CaseFailed, Member, Reply, expect
from glow_ordering_proof.profile_support import ROMANCE, ProfileContext

LOGIN = "/_allauth/app/v1/auth/login"
PROOF_ROOT = Path(__file__).resolve().parents[1]
COMPOSED_SETTINGS = "glow_ordering_proof.composed_settings"
ERROR_KEYS = ["code", "contract_version", "request_id", "retryable"]
# The pinned number of cases: the suite refuses to run with any other.
CASE_COUNT = 57


@dataclass
class ComposedContext:
    discovery: DiscoveryContext
    server: LoopbackServer
    # The suite's capture of everything the process logs and writes.
    capture: Any
    # D14's record of every statement the process sends (``row_locks``).
    statements: Any
    # The interpreter of the environment installed from ``requirements-server.lock`` alone.
    server_python: str
    # Another database of this PostgreSQL, which carries another identity and has no table.
    decoy_database: str
    # Whatever the server processes printed, for the suite's scans; never printed here.
    process_output: list[str] = field(default_factory=list)

    @property
    def profiles(self) -> ProfileContext:
        return self.discovery.profiles

    @property
    def client(self) -> HttpClient:
        return HttpClient(self.server.port)

    def written_since(self, mark: int) -> str:
        return "".join(self.capture.written[mark:])


@dataclass(frozen=True)
class Case:
    case_id: str
    checks: tuple[str, ...]
    run: Callable[[ComposedContext], str]


CASES: list[Case] = []


def case(
    case_id: str, *checks: str
) -> Callable[[Callable[[ComposedContext], str]], Callable[[ComposedContext], str]]:
    def register(function: Callable[[ComposedContext], str]) -> Callable[[ComposedContext], str]:
        CASES.append(Case(case_id, checks, function))
        return function

    return register


def _error(answer: HttpAnswer, status: int, code: str, what: str) -> None:
    """The fixed answer: the contract's ``Error``, with no detail."""
    from glow_ordering_proof.schema_check import check

    body = answer.json()
    expect(answer.status_code == status, f"{what}: {status}")
    expect(answer.get("Content-Type") == "application/json", f"{what}: JSON")
    expect(isinstance(body, dict) and sorted(body) == ERROR_KEYS, f"{what}: the fixed body")
    expect(not check("Error", body), f"{what}: the contract's Error")
    expect(body["code"] == code and body["retryable"] is False, f"{what}: {code}")
    expect(b"<" not in answer.content, f"{what}: no page")


def _unavailable(reply: Reply, what: str) -> None:
    """D10's one answer to a timeout: 503, the contract's ``Error``, retryable, and no detail."""
    from glow_ordering_proof.schema_check import check_body

    body = reply.body or {}
    expect(
        (reply.status, body.get("code"), body.get("retryable"))
        == (503, "provider_unavailable", True),
        f"{what}: 503 provider_unavailable, retryable (found {reply.status} {body.get('code')},"
        f" retryable {body.get('retryable')})",
    )
    expect(sorted(body) == ERROR_KEYS and not check_body("Error", body), f"{what}: the fixed body")


def _clear_limits() -> None:
    from django.core.cache import cache

    cache.clear()


def _served_routes() -> list[tuple[str, str]]:
    from django.urls import get_resolver

    return sorted(routes_of(get_resolver().url_patterns))


# =============================================================================================
# The server, as the suite's process runs it (D2, D3)
# =============================================================================================


@case("settings.the_servers_own_through_its_loader", "D2", "D3")
def settings_own(ctx: ComposedContext) -> str:
    from django.conf import settings
    from django.db import connection
    from glow_server import loader
    from glow_server import settings as server_settings

    configuration = loader.process_configuration()
    expect(configuration.environment == "test", "the loader ran in this process, for test")
    expect(
        settings.SETTINGS_MODULE == "glow_ordering_proof.composed_settings",
        "the suite runs under the composed settings",
    )
    expect(settings.ROOT_URLCONF == "glow_server.urls", "the server's own URL file")
    expect(
        list(settings.INSTALLED_APPS)
        == [*server_settings.INSTALLED_APPS, "glow_ordering_proof.apps.ProofConfig"],
        "the server's apps, and the proof's one",
    )
    expect(settings.MIDDLEWARE == server_settings.MIDDLEWARE, "the server's middleware")
    expect(set(settings.DATABASES) == {"default"}, "the only alias is the app's own")
    expect(
        all(not db.get("PASSWORD") for db in settings.DATABASES.values()),
        "no alias holds a password",
    )
    expect(connection.settings_dict["ENGINE"] == "glow_server.database", "the server's backend")
    expect(not connection.settings_dict.get("PASSWORD"), "the settings hold no database password")
    expect(connection.settings_dict["ATOMIC_REQUESTS"] is False, "ATOMIC_REQUESTS is off")
    expect(settings.DEBUG is False, "DEBUG is off")
    target = configuration.database
    expect(
        (connection.settings_dict["HOST"], connection.settings_dict["NAME"])
        == (target.host, target.name),
        "the connection is the loader's target",
    )
    cache = settings.CACHES["default"]
    expect(cache["BACKEND"] == "django.core.cache.backends.db.DatabaseCache", "the database cache")
    expect(ctx.server.bound_to_loopback_only(), "the suite's server listens on loopback only")
    on = dict(configuration.adapters.on)
    expect(
        on == dict.fromkeys(("compatibility", "media", "mail", "chat", "push"), "fixture"),
        "every feature of the table is on, each with its sample",
    )
    return (
        "glow_server.settings whole, with the proof's app alone added; the loader's target; no"
        " password in the settings; ATOMIC_REQUESTS and DEBUG off; five features on"
    )


@case("health.liveness_and_readiness", "D2")
def health(ctx: ComposedContext) -> str:
    from django.db import connection
    from django.db.migrations.recorder import MigrationRecorder

    live, ready = ctx.client.get("/health/live"), ctx.client.get("/health/ready")
    for answer, body in ((live, {"status": "alive"}), (ready, {"status": "ready"})):
        expect(answer.status_code == 200 and answer.json() == body, "200, and its one word")
        expect(answer.get("Content-Type") == "application/json", "JSON")
        expect(answer.get("Cache-Control") == "no-store", "never stored")
    applied = set(MigrationRecorder(connection).applied_migrations())
    expect(("glow_server", "0001_shared_cache") in applied, "the cache table's migration ran")
    expect(len(applied) > 20, "the slices' migrations are applied")
    for method in ("POST", "PUT", "DELETE"):
        refused = ctx.client.generic(method, "/health/ready")
        _error(refused, 405, "invalid_request", f"{method} to readiness")
    return f"alive and ready (200) with {len(applied)} migrations applied; other methods: 405"


@case("routes.every_route_of_the_slices_answers", "D2")
def every_route(ctx: ComposedContext) -> str:
    """A2's acceptance check: every route of the four slices answers under the composed URL file.
    Each is asked over HTTP with no credential; a route that is served answers for itself (200,
    401, 405 or 409), never as an address no slice serves (404), and never with an error."""
    import importlib

    from glow_server import urls as server_urls

    served = _served_routes()
    own: list[tuple[str, str]] = [("health/live", "liveness"), ("health/ready", "readiness")]
    counts: dict[str, int] = {}
    for module in (
        "glow_identity.urls",
        "glow_profiles.urls",
        "glow_discovery.urls",
        "glow_discovery.interaction_urls",
        "glow_chat.urls",
        "glow_notifications.urls",
    ):
        found = routes_of(importlib.import_module(module).urlpatterns)
        package = module.split(".", 1)[0]
        counts[package] = counts.get(package, 0) + len(found)
        own += found
    expect(served == sorted(own), "the served routes are the slices' own and the two health routes")
    expect(len(server_urls.ROUTE_NAMES) == len({name for _, name in served}), "every name is held")
    statuses: dict[int, int] = {}
    for route, _name in served:
        path = "/" + re.sub(r"<[^>]+>", str(uuid4()), route)
        expect(not set("<>()^$") & set(path), "the route's address is a plain one")
        answer = ctx.client.get(path)
        expect(answer.get("Content-Type") == "application/json", "a served route answers JSON")
        expect(
            answer.status_code in (200, 401, 405, 409),
            "a served route answers for itself, with no credential",
        )
        expect(isinstance(answer.json(), dict), "each route returned a JSON object")
        if path.startswith("/api/v1/"):
            posted = ctx.client.post(path, {})
            expect(
                posted.status_code in (400, 401, 403, 405, 409) and isinstance(posted.json(), dict),
                "an unauthenticated empty POST answered for itself",
            )
        statuses[answer.status_code] = statuses.get(answer.status_code, 0) + 1
    for path in ("/admin/", "/api/v1/development/recommendations", "/api/v1/staff/settings"):
        _error(ctx.client.get(path), 404, "not_found", "an address no slice serves")
    shown = ", ".join(f"{count} answer {status}" for status, count in sorted(statuses.items()))
    return (
        f"{len(served)} routes ({counts['glow_identity']} identity, {counts['glow_profiles']}"
        f" profile, {counts['glow_discovery']} discovery, {counts['glow_chat']} chat,"
        f" {counts['glow_notifications']} notification, 2 health), each asked with no credential:"
        f" {shown}; no staff or development route"
    )


@case("answers.fixed_json_and_no_page", "D2")
def fixed_answers(ctx: ComposedContext) -> str:
    """An address no slice serves, a request Django refuses itself, and a body a route cannot
    read: each gets the fixed body, with no detail."""
    from django.conf import settings

    limit = int(settings.DATA_UPLOAD_MAX_MEMORY_SIZE)
    client = ctx.client
    sentinel = f"synthetic-{uuid4().hex}"
    ctx.profiles.values.add(sentinel)
    _error(client.get(f"/{sentinel}/nothing?location={sentinel}"), 404, "not_found", "unmatched")
    _error(client.post("/api/v1/nothing", {"note": sentinel}), 404, "not_found", "unmatched POST")
    _error(client.get("/health/live/"), 404, "not_found", "a trailing slash")
    wrong_host = HttpClient(ctx.server.port, host="evil.example").get("/health/live")
    _error(wrong_host, 400, "invalid_request", "a wrong host")
    too_large = client.generic(
        "POST", LOGIN, data='{"email": "a@example.invalid", "password": "' + "p" * limit + '"}'
    )
    _error(too_large, 400, "invalid_request", "a body too large")
    malformed = client.generic("POST", LOGIN, data='{"email": ' + sentinel)
    _error(malformed, 400, "invalid_request", "a malformed body")
    ids = set()
    for answer in (wrong_host, too_large, malformed):
        expect(sentinel.encode() not in answer.content, "nothing of the request is answered back")
        ids.add(answer.json()["request_id"])
    expect(len(ids) == 3, "each answer has its own request_id")
    return (
        "unmatched: 404 not_found; a wrong host, a body over"
        f" {limit} bytes and a malformed body: 400 invalid_request; each the contract's Error"
    )


@case("telemetry.a_request_is_named_by_its_route", "D2")
def route_names(ctx: ComposedContext) -> str:
    """The log names the URL that matched, from the closed set the server declared at its start,
    so no path parameter is logged."""
    import json

    from glow_api import telemetry
    from glow_server import urls as server_urls

    expect(telemetry._declared_routes == server_urls.ROUTE_NAMES, "the server declared its routes")
    asset, profile = str(uuid4()), str(uuid4())
    for value in (asset, profile):
        ctx.profiles.values.add(value)
    mark = len(ctx.capture.written)
    for path in (
        f"/api/v1/media/{asset}",
        f"/api/v1/profile/{profile}",
        f"/api/v1/matches/{asset}",
        f"/{asset}/unmatched",
    ):
        ctx.client.get(path)
    written = ctx.written_since(mark)
    lines = [json.loads(line) for line in written.splitlines() if '"request_completed"' in line]
    routes = [line["route"] for line in lines]
    expect(
        routes == ["glow_media_by_id", "glow_profile_by_id", "glow_match", "unmatched"],
        "each request is named by the URL that matched it",
    )
    expect(asset not in written and profile not in written, "no path parameter is logged")
    for line in lines:
        expect(
            set(line)
            <= {
                "event",
                "component",
                "route",
                "method",
                "status_class",
                "outcome",
                "duration_ms",
                "level",
                "correlation_id",
            },
            "a log line holds declared fields only",
        )
    return "four requests logged as glow_media_by_id, glow_profile_by_id, glow_match, unmatched"


# =============================================================================================
# The database's identity (D5)
# =============================================================================================


def _own_statement(text: str) -> bool:
    return any(table in text for table in APP_TABLES)


def _checked_first(texts: list[str], what: str) -> None:
    """One new connection's statements: the identity is read once, and before any statement that
    names a table of the app's."""
    from glow_server import identity

    expect(texts.count(identity.QUERY) == 1, f"{what}: the identity is read, once")
    before = texts[: texts.index(identity.QUERY)]
    expect(not any(_own_statement(text) for text in before), f"{what}: before any app statement")
    expect(any(_own_statement(text) for text in texts), f"{what}: the app's statement followed")


@case("database.identity_on_every_new_connection", "D5")
def identity_every_connection(ctx: ComposedContext) -> str:
    """On every new connection, in every thread and for a reopened one, the database's comment is
    read before any statement of the app's, and it is the configured identity."""
    from django.db import connection
    from glow_server import identity, loader

    expected = loader.process_configuration().database.identity
    ctx.profiles.ledger.add(expected)

    def use() -> None:
        connection.ensure_connection()
        with connection.cursor() as cursor:
            cursor.execute("SELECT count(*) FROM glow_persistence_appaccount")
            cursor.fetchone()

    # This thread, on a reopened connection, twice.
    for attempt in ("a reopened connection", "a connection reopened again"):
        connection.close()
        with ctx.statements.window() as seen:
            use()
        _checked_first(
            [item.text for item in seen if item.thread == threading.get_ident()], attempt
        )

    # Another thread, which has never connected.
    failures: list[BaseException] = []

    def elsewhere() -> None:
        try:
            use()
        except BaseException as exc:  # noqa: BLE001 - reported by the case
            failures.append(exc)
        finally:
            connection.close()

    with ctx.statements.window() as seen:
        thread = threading.Thread(target=elsewhere, name="composed-identity")
        thread.start()
        thread.join(timeout=60)
    expect(not failures and not thread.is_alive(), "the other thread connected and read")
    _checked_first([item.text for item in seen if item.thread == thread.ident], "a new thread")

    # The server's own thread: each request opens its connection, and each is checked.
    for number in range(3):
        with ctx.statements.window() as seen:
            expect(ctx.client.get("/health/ready").status_code == 200, "ready")
        _checked_first(
            [item.text for item in seen if item.thread == ctx.server.thread.ident],
            f"the server's thread, request {number + 1}",
        )

    # What it reads is the whole comment, and the comment is the configured identity.
    with connection.cursor() as cursor:
        cursor.execute(identity.QUERY)
        (comment,) = cursor.fetchone()
        cursor.execute("SELECT pg_catalog.current_database()")
        (name,) = cursor.fetchone()
    expect(comment == expected, "the database's comment is the configured identity")
    expect(name == loader.process_configuration().database.name, "and it is the loader's database")
    return (
        "the identity is read once, before any statement of the app's, on a connection reopened"
        " twice, on a new thread's, and on each of three requests' on the server's thread"
    )


@case("database.another_identity_is_refused_and_closed", "D5")
def identity_refused(ctx: ComposedContext) -> str:
    """With any other identity configured, the same database is refused on the next connection:
    the connection is closed, nothing of the app's is sent, and the refusal names no value."""
    import dataclasses
    from unittest import mock

    from django.db import connection
    from glow_server import identity, loader

    held = loader.process_configuration()
    other = "glow-app:" + uuid4().hex
    wrong = dataclasses.replace(held, database=dataclasses.replace(held.database, identity=other))
    connection.close()
    mark = len(ctx.capture.written)
    with ctx.statements.window() as seen, mock.patch.object(loader, "_process", wrong):
        try:
            connection.ensure_connection()
        except identity.ForeignDatabase as refused:
            message = str(refused)
        else:
            raise CaseFailed("a database with another identity was accepted")
        expect(connection.connection is None, "the connection is closed, and none is kept")
        refused_request = ctx.client.get("/health/ready")
    texts = [item.text for item in seen]
    expect(not any(_own_statement(text) for text in texts), "no statement of the app's was sent")
    expect(message == identity.REFUSAL, "the refusal is the fixed one")
    expect(other not in message and held.database.identity not in message, "and names no value")
    expect(
        refused_request.status_code == 503 and refused_request.json() == {"status": "not_ready"},
        "readiness is 503, with no detail, while the identity does not match",
    )
    written = ctx.written_since(mark)
    expect('"error_code":"identity_mismatch"' in written, "the refusal is one declared event")
    expect(other not in written and held.database.identity not in written, "which holds no value")
    connection.ensure_connection()
    expect(ctx.client.get("/health/ready").status_code == 200, "with its own identity: ready")
    return (
        "another identity: ForeignDatabase before any statement of the app's, the connection"
        " closed, readiness 503 with no detail, one identity_mismatch event; none names a value"
    )


@case("database.read_committed_and_no_transaction_around_a_request", "D5", "D7")
def read_committed(ctx: ComposedContext) -> str:
    """Each half is shown where it could fail (SV5 A2-C2). The backend asks for READ COMMITTED
    itself: with the session's own default set to another level, a transaction is still READ
    COMMITTED. And no transaction is around a request: one that ends in an uncaught error after its
    failed sign-in was counted leaves the count, which a rollback would have undone."""
    from unittest import mock

    from allauth.core.internal import ratelimit
    from django.core.cache import cache
    from django.db import connection, transaction

    with connection.cursor() as cursor:
        cursor.execute("SHOW transaction_isolation")
        (level,) = cursor.fetchone()
        cursor.execute("SELECT current_setting('default_transaction_isolation')")
        (default,) = cursor.fetchone()
    expect(level == "read committed", "transactions are READ COMMITTED")
    try:
        with connection.cursor() as cursor:
            cursor.execute("SET default_transaction_isolation = 'repeatable read'")
        with transaction.atomic(), connection.cursor() as cursor:
            cursor.execute("SELECT current_setting('default_transaction_isolation')")
            expect(cursor.fetchone() == ("repeatable read",), "the session's default is another")
            cursor.execute("SHOW transaction_isolation")
            expect(cursor.fetchone() == ("read committed",), "and a transaction does not take it")
    finally:
        connection.close()
    # A request's count is committed when the request ends: this thread's connection reads it at
    # once, though the request ran on the server's thread and its own connection.
    _clear_limits()
    address = f"limit.{uuid4().hex[:8]}@example.invalid"
    before = _cache_rows()
    answer = ctx.client.post(LOGIN, {"email": address, "password": "Synthetic-wrong-password-0"})
    expect(answer.status_code == 400, "a failed sign-in")
    expect(_cache_rows() > before, "its count is in the table when its answer arrives")
    _clear_limits()
    failing = f"limit.{uuid4().hex[:8]}@example.invalid"
    (rate,) = [
        rate
        for rate in ratelimit.get_rates(app="allauth.account", action="login_failed")
        if rate.per == "key"
    ]
    own = ratelimit.get_cache_key(
        None, app="allauth.account", action="login_failed", rate=rate, key=failing
    )
    expect(cache.get(own) is None, "nothing is counted for a new address")
    with mock.patch("allauth.account.adapter.authenticate", side_effect=RuntimeError):
        broken = ctx.client.post(
            LOGIN, {"email": failing, "password": "Synthetic-wrong-password-4"}
        )
    _error(broken, 500, "provider_unavailable", "a sign-in that ends in an uncaught error")
    expect(len(cache.get(own, [])) == 1, "its count is still in the table after the error")
    _clear_limits()
    return (
        f"transaction_isolation: {level} (the server's default is {default}), also where the"
        " session's default is repeatable read; a count commits, also when its request fails"
    )


@case("database.a_set_up_that_fails_in_another_thread_leaves_no_connection", "D5", "D10")
def failed_set_up_elsewhere(ctx: ComposedContext) -> str:
    """A connection's wrapper belongs to the thread that made it. Another thread that connects on
    it is refused as the identity is read, and Django's own close would refuse that thread too: the
    driver's connection is closed all the same, and the owner's next statement runs on a new
    connection, which is checked."""
    from django.db import DatabaseError, connections
    from glow_server import identity

    wrapper = connections["default"]
    wrapper.close()
    made: list[Any] = []
    raised: list[BaseException] = []
    connect = type(wrapper).get_new_connection

    def keep(self: Any, parameters: Any) -> Any:
        made.append(connect(self, parameters))
        return made[-1]

    def elsewhere() -> None:
        try:
            wrapper.ensure_connection()
        except BaseException as exc:  # noqa: BLE001 - what it is is the case's
            raised.append(exc)

    from unittest import mock

    with mock.patch.object(type(wrapper), "get_new_connection", keep):
        thread = threading.Thread(target=elsewhere, name="composed-elsewhere")
        thread.start()
        thread.join(timeout=60)
    expect(len(made) == 1 and len(raised) == 1, "the other thread connected, and was refused")
    expect(isinstance(raised[0], DatabaseError), "by Django's rule on threads")
    expect(made[0].closed, "the driver's connection is closed")
    expect(wrapper.connection is None, "and none is kept")
    with ctx.statements.window() as seen, wrapper.cursor() as cursor:
        cursor.execute("SELECT count(*) FROM glow_persistence_appaccount")
    texts = [item.text for item in seen if item.thread == threading.get_ident()]
    expect(texts.count(identity.QUERY) == 1, "the owner's next connection is new, and checked")
    return "refused in the other thread, its connection closed; the owner's next one is checked"


# =============================================================================================
# The timeouts, and the one answer to a member (SV5 B; D10)
# =============================================================================================

TIMEOUTS = ("lock_timeout", "statement_timeout", "idle_in_transaction_session_timeout")


def _timeouts() -> tuple[int, ...]:
    """This thread's connection's three timeouts, in milliseconds, as the database has them."""
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT setting::int, source FROM pg_catalog.pg_settings WHERE name = ANY(%s)"
            " ORDER BY array_position(%s, name)",
            [list(TIMEOUTS), list(TIMEOUTS)],
        )
        rows = cursor.fetchall()
    expect(len(rows) == 3, "the three timeouts are read")
    return tuple(int(row[0]) for row in rows)


@case("timeouts.the_servers_follow_its_request_timeout", "D10", "AT8")
def servers_timeouts(ctx: ComposedContext) -> str:
    """Each new connection carries the server's three timeouts, by the rule, whatever the request
    timeout is, and the keepalives; the worker's where a thread asks for them; and the server's
    again afterwards."""
    from django.db import connection
    from glow_server.connections import WORKER, connecting_as

    found = {}
    for seconds in (1, 10, 30):
        with configured(seconds):
            found[seconds] = _timeouts()
            expect(
                0 < found[seconds][0] < found[seconds][1] < found[seconds][2] < seconds * 1000,
                f"at {seconds} s: the lock's first, and each before the request's",
            )
            given = connection.connection.info.get_parameters()
            for name, value in (
                ("keepalives_idle", "10"),
                ("keepalives_interval", "5"),
                ("keepalives_count", "3"),
                ("tcp_user_timeout", str(found[seconds][1])),
            ):
                expect(given.get(name) == value, f"at {seconds} s: {name}")
    expect(
        found == {1: (400, 600, 800), 10: (4000, 6000, 8000), 30: (5000, 15000, 24000)},
        f"two, three and four fifths, and never more than the worker's ({found})",
    )
    expect(_timeouts() == found[10], "this process's own request timeout is 10 s")
    with connecting_as(WORKER):
        expect(_timeouts() == (5000, 15000, 30000), "a thread that asks has the worker's")
    expect(_timeouts() == found[10], "and the server's again afterwards")
    shown = "; ".join(f"{s} s: {'/'.join(map(str, ms))} ms" for s, ms in found.items())
    return f"lock/statement/idle for a request timeout of {shown}; the worker's 5/15/30 s"


@case("timeouts.the_migration_command_has_none", "D10", "AT8")
def migration_timeouts(ctx: ComposedContext) -> str:
    """``migrate`` under the server's settings waits as long as it must. With a request timeout of
    1 second, a read of the migrations' table that finds it locked ends in 0.4 seconds;
    the command waits out a lock held for longer than all three timeouts together, and applies
    nothing, since all is applied."""
    import io
    import time

    from django.core.management import call_command
    from django.db import OperationalError, connection
    from django.db.backends.signals import connection_created

    held = threading.Event()
    seen: list[tuple[int, ...]] = []

    def note(sender: Any, connection: Any, **kwargs: Any) -> None:
        if threading.current_thread() is threading.main_thread():
            seen.append(_timeouts())

    def lock_for_two_seconds() -> None:
        with holding(("LOCK TABLE django_migrations IN ACCESS EXCLUSIVE MODE", [])):
            held.set()
            time.sleep(2)

    with configured(1):
        thread = threading.Thread(target=lock_for_two_seconds, name="composed-migrations")
        thread.start()
        try:
            expect(held.wait(30), "the migrations' table is locked")
            began = time.monotonic()
            try:
                with connection.cursor() as cursor:
                    cursor.execute("SELECT count(*) FROM django_migrations")
            except OperationalError:
                ended = time.monotonic() - began
            else:
                raise CaseFailed("a read under the server's timeouts waited for the lock")
            connection_created.connect(note)
            printed = io.StringIO()
            began = time.monotonic()
            try:
                call_command("migrate", verbosity=1, no_color=True, stdout=printed)
            finally:
                connection_created.disconnect(note)
            waited = time.monotonic() - began
        finally:
            thread.join(timeout=30)
        after = _timeouts()
    expect(ended < 1, f"the read ended at the lock's timeout ({ended:.2f} s)")
    expect(waited > 1, f"the command waited for the lock ({waited:.2f} s)")
    expect(seen == [(0, 0, 0)], f"its one connection had no timeout ({seen})")
    expect("No migrations to apply." in printed.getvalue(), "it ran, with nothing to apply")
    expect(after == (400, 600, 800), "and the server's timeouts are back after it")
    return (
        f"a read ended after {ended:.2f} s; migrate, with none of the three, waited {waited:.1f} s"
    )


def _pair(ctx: ComposedContext) -> tuple[Member, Member]:
    """Two members with visible profiles, each on the other's page, through the server."""
    first, second = _to_visible(ctx, ["-"]), _to_visible(ctx, ["-"])
    ctx.discovery.hold_area(NEW_YORK)
    for member in (first, second):
        ctx.discovery.areas[str(member.account_id)] = NEW_YORK
    return first, second


def _chat(ctx: ComposedContext) -> Any:
    """The chat suite's helpers over this suite's members, whose requests go over HTTP, with the
    server's own sample provider for the case to deliver to."""
    from glow_chat.delivery import OutboxDelivery
    from glow_server import samples

    from glow_ordering_proof.chat_support import ChatContext

    return ChatContext(ctx.discovery, delivery=OutboxDelivery(samples.chat_provider()))


def _hold_references(ctx: ComposedContext) -> None:
    """The server's own token store's references join the member values: none may be logged."""
    from glow_server import samples

    for value in samples.token_store()._given:
        ctx.profiles.values.add(str(value))


@case("worker.renewal_checks_identity_then_locks_once", "D5", "D11")
def renewal(ctx: ComposedContext) -> str:
    """A fresh backend after a real drop and after a silent atomic reopen."""
    from django.db import connection, transaction
    from glow_server import connections, identity

    from glow_ordering_proof.chat_support import drop_connection

    with connections.single_worker():
        for way in ("first", "drop", "atomic"):
            if way == "drop":
                drop_connection()
            if way == "atomic":
                connection.close()
            with ctx.statements.window() as seen:
                if way == "atomic":
                    with transaction.atomic(), connection.cursor() as cursor:
                        cursor.execute("SELECT 1")
                connections.confirm_worker()
                connections.confirm_worker()
            texts = [item.text for item in seen if item.thread == threading.get_ident()]
            calls = [i for i, s in enumerate(texts) if "pg_try_advisory_lock" in s]
            expect(calls == [texts.index(identity.QUERY) + 1], f"{way}: one lock after identity")
            if way == "atomic":
                with connection.cursor() as cursor:
                    cursor.execute("SELECT pg_advisory_unlock(%s,%s)", connections.WORKER_LOCK)
                    expect(cursor.fetchone()[0], "one unlock returned true")
                try:
                    connections.confirm_worker()
                except connections.WorkerBusy:
                    expect(connection.connection is None, "a session without its lock was closed")
                else:
                    raise CaseFailed("a single unlock did not end ownership")
    return "one nonblocking lock per connection, even on Django's implicit reopen"


def _identity_event(ctx: ComposedContext) -> Any:
    """One new identity and its wake-up. No channel needs another process's sample state."""
    from django.utils import timezone
    from glow_chat.contact import new_provider_ref
    from glow_persistence.models import ChatIdentity, OutboxEvent

    _clear_limits()
    member = ctx.profiles.member()
    row = ChatIdentity.objects.create(
        account_id=member.account_id,
        provider="fixture",
        user_ref=new_provider_ref(),
        state="pending",
    )
    ctx.profiles.values.add(row.user_ref)
    return OutboxEvent.objects.create(
        aggregate_id=row.id,
        aggregate_version=1,
        schema_version="glow-chat-1",
        event_type="identity_created",
        payload_ref=row.id,
        dedup_key=f"test-data-{uuid4().hex}",
        state="pending",
        available_at=timezone.now(),
    )


@case("worker.a_lost_connection_during_a_call", "D11", "D13")
def in_flight(ctx: ComposedContext) -> str:
    from unittest import mock

    from django.db import connection
    from glow_server import connections, samples, worker

    from glow_ordering_proof.chat_support import drop_connection
    from glow_ordering_proof.discovery_cases import _Worker

    event = _identity_event(ctx)
    acquired, finish = threading.Event(), threading.Event()

    def takeover() -> bool:
        with connections.single_worker():
            connections.confirm_worker()
            acquired.set()
            finish.wait(15)
            return True

    provider = samples.chat_provider()
    original = provider.provision_user
    rival = _Worker(takeover)

    def drop(user: str) -> Any:
        drop_connection()
        rival.start()
        acquired.wait(10)
        return original(user)

    ended = False
    try:
        with connections.single_worker(), mock.patch.object(provider, "provision_user", drop):
            try:
                worker.Worker(threading.Event()).pass_once()
            except connections.WorkerBusy:
                ended = True
                expect(connection.connection is None, "the refused replacement is closed")
    finally:
        finish.set()
    expect(ended and acquired.is_set() and rival.done(10) and rival.result, "the pass ended")
    event.refresh_from_db()
    expect((event.state, event.attempts) == ("leased", 1), "the in-flight lease survives")
    from django.utils import timezone

    event.lease_expires_at = timezone.now()
    event.save(update_fields=["lease_expires_at"])
    with connections.single_worker():
        worker.Worker(threading.Event()).pass_once()
    event.refresh_from_db()
    expect((event.state, event.attempts) == ("delivered", 2), "takeover after expiry")
    return "the call outlived its backend, and its lease guarded the retry"


@case("worker.wrong_starts", "D3", "D5", "D11")
def worker_refusals(ctx: ComposedContext) -> str:
    import json
    import subprocess

    from glow_ordering_proof.composed_support import API_ROOT

    runtime = ["-m", "glow_server.worker_runtime"]
    direct = ["-m", "django", "run_worker"]
    worker = {"GLOW_SERVICE_ROLE": "worker"}
    settings = {"DJANGO_SETTINGS_MODULE": "glow_server.settings"}
    mismatch = (
        "import django; django.setup(); from django.conf import settings; "
        "settings.GLOW_IDENTITY_CHAT_PROVIDER='different'; "
        "from django.core.management import call_command; call_command('run_worker')"
    )
    for command, changes, code in (
        (runtime, {}, "worker_role_required"),
        (direct, settings, "worker_role_required"),
        (["-m", "glow_server.runtime"], worker, "api_role_required"),
        ([*runtime, "extra"], worker, "arguments_unsupported"),
        (runtime, {**worker, "DJANGO_SETTINGS_MODULE": "other"}, "settings_override_unsupported"),
        (runtime, {**worker, "GLOW_ENV": "production"}, "runtime_activation_unavailable"),
        (runtime, {**worker, "GLOW_DATABASE_NAME": ctx.decoy_database}, "identity_mismatch"),
        (["-c", mismatch], {**settings, **worker}, "chat_provider_mismatch"),
    ):
        result = subprocess.run(
            [ctx.server_python, *command],
            cwd=API_ROOT,
            env=server_environ(**changes),
            timeout=20,
            capture_output=True,
            text=True,
            check=False,
        )
        ctx.process_output.extend((result.stdout, result.stderr))
        expect(result.returncode == 78 and len(result.stdout.splitlines()) == 1, "one refusal")
        expect(json.loads(result.stdout)["code"] == code, "the entrypoint's fixed code")
    result = subprocess.run(
        [ctx.server_python, "-c", "import glow_server.wsgi"],
        cwd=API_ROOT,
        env=server_environ(**worker),
        timeout=20,
        capture_output=True,
        text=True,
        check=False,
    )
    ctx.process_output.extend((result.stdout, result.stderr))
    expect(result.returncode != 0 and "api_role_required" in result.stderr, "direct WSGI refused")
    return "wrong roles, direct starts, provider mismatch, arguments, settings and foreign database"


def _until(condition: Callable[[], bool], what: str) -> None:
    import time

    end = time.monotonic() + 20
    while not condition():
        if time.monotonic() > end:
            raise CaseFailed(what)
        time.sleep(0.02)


@case("worker.process_stop_kill_and_takeover", "D3", "D11", "D13")
def worker_process(ctx: ComposedContext) -> str:
    """Run before the suite writes channels. Hold the receipt's row until TERM or KILL."""
    import signal
    import subprocess
    import time

    from django.utils import timezone
    from glow_server import connections, runtime

    from glow_ordering_proof.composed_support import API_ROOT

    given = server_environ(GLOW_SERVICE_ROLE="worker", SOME_PLATFORM_VALUE="synthetic")
    expected = set(given).intersection(runtime.PASSED_ON) | {"DJANGO_SETTINGS_MODULE"}

    def launch() -> subprocess.Popen[str]:
        return subprocess.Popen(
            [ctx.server_python, "-m", "glow_server.worker_runtime"],
            env=given,
            cwd=API_ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
        )

    def collect(process: subprocess.Popen[str]) -> None:
        try:
            printed, _ = process.communicate(timeout=12)
        except subprocess.TimeoutExpired:
            process.kill()
            printed, _ = process.communicate(timeout=10)
            raise CaseFailed("worker did not exit") from None
        finally:
            if process.stdout is not None:
                process.stdout.close()
        ctx.process_output.append(printed)

    for how in ("term", "kill"):
        event = _identity_event(ctx)

        def state(want: str, row: Any = event) -> bool:
            row.refresh_from_db()
            return bool(row.state == want)

        process: subprocess.Popen[str] | None = None
        try:
            with holding(
                (
                    "SELECT id FROM glow_persistence_chatidentity WHERE id=%s FOR UPDATE",
                    [event.payload_ref],
                )
            ):
                with connections.single_worker():
                    connections.confirm_worker()
                    process = launch()

                    def started(pid: int = process.pid) -> bool:
                        return names_held(pid) == expected

                    try:
                        _until(
                            started,
                            "the worker's own names",
                        )
                        time.sleep(1.5)
                        expect(
                            process.poll() is None and state("pending"), "the second worker waited"
                        )
                    except BaseException:
                        process.kill()
                        raise
                if process.poll() is None:
                    _until(lambda: state("leased"), "worker did not lease")
                    if how == "term":
                        process.send_signal(signal.SIGTERM)
                        time.sleep(0.2)
                        expect(process.poll() is None, "the step continued after TERM")
                    else:
                        process.kill()
        finally:
            if process is not None:
                collect(process)
        if how == "term":
            expect(process.returncode == 0 and state("delivered"), "step completed before exit")
        else:
            expect(process.returncode == -signal.SIGKILL and state("leased"), "kill left the lease")
            expect(event.attempts == 1 and event.lease_expires_at > timezone.now(), "still live")
            event.lease_expires_at = timezone.now()
            event.save(update_fields=["lease_expires_at"])
            successor = launch()
            try:
                _until(lambda: state("delivered"), "successor did not deliver")
            finally:
                successor.terminate()
                collect(successor)
            expect(successor.returncode == 0 and event.attempts == 2, "one new attempt")
    return "second waits, SIGTERM finishes receipt, a kill leaves a lease until expiry"


@case("timeouts.a_lock_held_against_each_slice_answers_retryable", "D10", "AT8")
def locked_routes(ctx: ComposedContext) -> str:
    """A lock another connection really holds, against a command of each slice: a sign-out, a
    profile's field, a like, a message and a device's registration; and against a read of chat's
    and of F12's. Each answers 503 ``provider_unavailable``, retryable, before the request timeout;
    nothing is stored; and the same request, under the same key, then succeeds. The request timeout
    is 3 seconds here, so each lock's wait ends after 1.2."""
    import time

    from glow_persistence.models import (
        AccountSession,
        DeviceRegistration,
        DirectionalInteraction,
        IdempotencyRecord,
        MessageSubmission,
        OutboxEvent,
        PendingTokenDiscard,
        ProfileFieldChoice,
    )
    from glow_server import samples

    from glow_ordering_proof import interaction_cases
    from glow_ordering_proof.chat_support import DEVICE, HISTORY, MESSAGES, NOTIFICATIONS
    from glow_ordering_proof.profile_support import FIELDS

    _clear_limits()
    discovery, profiles, chat = ctx.discovery, ctx.profiles, _chat(ctx)
    first, second = _pair(ctx)
    match = interaction_cases._matched(discovery, first, second)
    chat.deliver()  # THE CASE PLAYS THE WORKER: the match's channel, at the sample provider.
    third = _to_visible(ctx, ["-"])
    discovery.areas[str(third.account_id)] = NEW_YORK
    leaver = profiles.member()
    account = "SELECT id FROM glow_persistence_appaccount WHERE id = %s FOR NO KEY UPDATE"
    session = "SELECT id FROM glow_persistence_accountsession WHERE account_id = %s FOR UPDATE"

    def stored() -> tuple[Any, ...]:
        """Everything the requests below could store, and the tokens the store holds."""
        return (
            *(
                model.objects.count()
                for model in (
                    DeviceRegistration,
                    DirectionalInteraction,
                    IdempotencyRecord,
                    MessageSubmission,
                    OutboxEvent,
                    PendingTokenDiscard,
                )
            ),
            sorted(ProfileFieldChoice.objects.values_list("id", "version")),
            AccountSession.objects.filter(state="valid").count(),
            samples.token_store().held,
        )

    fields = profiles.get(first, FIELDS, "own_profile_fields")
    field_body = {
        "operation": "profile_field",
        "meta": profiles.meta(fields["gender"]["version"]),
        "policy_version": profiles.catalog(first)["policy_version"],
        "field": "gender",
        "value_ids": ["man"],
        "own_words": None,
        "shown": False,
    }
    like = interaction_cases._intent(discovery, first, third, "like", discovery.page(first))
    message = chat.message(first, match.id)
    installation = chat.installation()
    token = chat.push_token()
    profiles.ledger.add(token)
    device = chat.device_body(installation, "register", 0, token=token)
    history = {"match_id": str(match.id), "cursor": None, "limit": 50}
    headers = {"Glow-Installation-Id": installation}
    lock = (account, [first.account_id])
    requests: list[tuple[str, tuple[str, list[Any]], Callable[[], Reply], int]] = [
        (
            "a sign-out",
            (session, [leaver.account_id]),
            lambda: leaver.device.app("DELETE", "auth/session", bearer=leaver.device.access),
            401,  # allauth's answer to a sign-out: no longer signed in
        ),
        # The like first: a changed field makes its page stale.
        (
            "a like",
            lock,
            lambda: profiles.command(first, interaction_cases.INTERACTION, like),
            200,
        ),
        ("a profile's field", lock, lambda: profiles.command(first, FIELDS, field_body), 200),
        ("a message", lock, lambda: profiles.command(first, MESSAGES, message), 200),
        ("a history read", lock, lambda: profiles.command(first, HISTORY, history), 200),
        (
            "a device's registration",
            lock,
            lambda: profiles.call(first, "POST", DEVICE, device, headers=headers),
            200,
        ),
        (
            "a notification settings read",
            lock,
            lambda: profiles.call(first, "GET", NOTIFICATIONS, headers=headers),
            200,
        ),
    ]
    waits = []
    with configured(3):
        for what, held, request, then in requests:
            before = stored()
            with holding(held):
                began = time.monotonic()
                reply = request()
                waits.append(time.monotonic() - began)
            _unavailable(reply, what)
            expect(1.1 < waits[-1] < 3, f"{what}: after the lock's timeout ({waits[-1]:.2f} s)")
            expect(stored() == before, f"{what}: nothing is stored")
            again = request()
            expect(again.status == then, f"{what}: the same request then answers {then}")
    _hold_references(ctx)
    sent = MessageSubmission.objects.filter(binding__match_id=match.id)
    expect(sent.count() == 1, "the message is stored once")
    expect(
        not AccountSession.objects.filter(account_id=leaver.account_id, state="valid").exists(),
        "the member is signed out",
    )
    chat.hold_provider_ids()
    return (
        f"{len(requests)} requests, one or more of each slice, each 503 retryable after"
        f" {min(waits):.1f} to {max(waits):.1f} s of a 3 s request, nothing stored, and then done"
    )


def _pair_state() -> tuple[Any, ...]:
    """Everything an unmatch, a pause or a like that makes a match could store."""
    from glow_persistence.models import (
        AppAccount,
        ChatBinding,
        ChatIdentity,
        DirectionalInteraction,
        IdempotencyRecord,
        Match,
        OutboxEvent,
        Profile,
        RecommendationBatch,
    )

    versioned = (AppAccount, DirectionalInteraction, Match, Profile, RecommendationBatch)
    return (
        *(sorted(model.objects.values_list("id", "state", "version")) for model in versioned),
        *(model.objects.count() for model in (ChatBinding, ChatIdentity)),
        *(model.objects.count() for model in (IdempotencyRecord, OutboxEvent)),
    )


def _only_the_nested_writer_waits(
    held: tuple[str, list[Any]], waits: str, request: Callable[[], Reply], what: str
) -> str:
    """B-C1 (DM-112): ``request`` made while ``held`` is held on another connection. The one
    statement that waits is ``waits``, which the nested chat writer alone sends, so the slice's own
    transaction is past its own locks. The answer comes after the lock's timeout, 503 retryable,
    with nothing stored; the same request then succeeds; and sent once more it is a replay, which
    stores nothing."""
    import time

    from django.db import connection

    replies: list[Reply] = []
    # The statements that waited, by backend and start, and whether each was the expected one.
    waiting: dict[tuple[int, Any], bool] = {}
    seen: set[tuple[int, Any]] = set()
    longest = 0.0
    before = _pair_state()
    with holding(held) as blocker:
        began = time.monotonic()
        thread = threading.Thread(target=lambda: replies.append(request()), name="composed-nested")
        thread.start()
        with connection.cursor() as cursor:
            while thread.is_alive():
                # The statement is compared in the database: its text can hold a member's value.
                cursor.execute(
                    "SELECT pid, query_start, query LIKE %s,"
                    " extract(epoch FROM clock_timestamp() - query_start)"
                    " FROM pg_catalog.pg_stat_activity"
                    " WHERE datname=current_database() AND %s=ANY(pg_blocking_pids(pid))",
                    [waits, blocker],
                )
                rows = {(row[0], row[1]): row[2:] for row in cursor.fetchall()}
                # PostgreSQL reads a backend's statement before it asks what blocks it, so one that
                # begins to wait in between is given with the statement before it. A wait for the
                # holder lasts the lock's timeout, so it is counted when two polls running see it.
                for key in rows.keys() & seen:
                    its_own, seconds = rows[key]
                    waiting[key] = bool(its_own)
                    longest = max(longest, float(seconds))
                seen = set(rows)
                time.sleep(0.01)
        thread.join(timeout=30)
        waited = time.monotonic() - began
    expect(len(replies) == 1, f"{what}: answered")
    _unavailable(replies[0], what)
    expect(
        list(waiting.values()) == [True],
        f"{what}: the nested writer's statement is the only one that waited",
    )
    # From below by this process's clock, and from above by the database's own, which a slow runner
    # does not move: the wait ended at the lock's 1.2 s, well before the request's 3.
    expect(waited > 1.1, f"{what}: after the lock's timeout ({waited:.2f} s)")
    expect(0.5 < longest < 2, f"{what}: which ended the statement's wait ({longest:.2f} s)")
    expect(_pair_state() == before, f"{what}: nothing is stored")
    expect(request().status == 200, f"{what}: the same request then succeeds")
    after = _pair_state()
    expect(after[-2] == before[-2] + 1, f"{what}: with one record of its key")
    expect(request().status == 200 and _pair_state() == after, f"{what}: once")
    return (
        f"503 retryable after {waited:.1f} s of a 3 s request, nothing stored, and then done once"
    )


@case("timeouts.a_match_held_against_an_unmatch_answers_retryable", "D10")
def nested_unmatch(ctx: ComposedContext) -> str:
    """The place that judges an unmatch, a block or an unblock (``interactions._checked``). The
    command itself locks both accounts and reads the match with no lock; only ``glow_chat``'s
    ``unmatch`` locks the match's row."""
    from glow_persistence.models import Match

    from glow_ordering_proof import interaction_cases

    _clear_limits()
    first, second = _pair(ctx)
    match = interaction_cases._matched(ctx.discovery, first, second)
    body = {"operation": "unmatch", "meta": ctx.profiles.meta(1), "match_id": str(match.id)}
    with configured(3):
        done = _only_the_nested_writer_waits(
            ("SELECT id FROM glow_persistence_match WHERE id = %s FOR UPDATE", [match.id]),
            'SELECT %"glow_persistence_match"% FOR UPDATE',
            lambda: ctx.profiles.command(first, interaction_cases.UNMATCH, body),
            "an unmatch",
        )
    row = Match.objects.get(pk=match.id)
    expect((row.state, row.version) == ("unmatched", 2), "the match ended, by one change")
    return done


@case("timeouts.a_profile_held_against_a_pause_answers_retryable", "D10")
def nested_pause(ctx: ComposedContext) -> str:
    """The place that judges a consent, a pause or a resume (``operations._chat_checked``). The
    command itself locks the account's row and the profile's ``FOR UPDATE``, so a lock on that row
    would stop the command, not the writer. The table is held instead, in the mode that lets rows be
    locked and none be written: only ``glow_chat``'s ``pause_profile`` writes the profile."""
    from glow_persistence.models import Profile

    from glow_ordering_proof.profile_support import PROFILE, VISIBILITY

    _clear_limits()
    member = _to_visible(ctx, ["-"])
    version = ctx.profiles.get(member, PROFILE, "own_profile")["version"]
    body = {"operation": "visibility", "meta": ctx.profiles.meta(version), "action": "pause"}
    with configured(3):
        done = _only_the_nested_writer_waits(
            ("LOCK TABLE glow_persistence_profile IN SHARE MODE", []),
            'UPDATE "glow_persistence_profile" SET %',
            lambda: ctx.profiles.command(member, VISIBILITY, body),
            "a pause",
        )
    row = Profile.objects.get(account_id=member.account_id)
    expect((row.state, row.version) == ("paused", version + 1), "paused, by one change")
    return done


@case("timeouts.the_matches_held_against_a_like_that_matches_answers_retryable", "D10")
def nested_match(ctx: ComposedContext) -> str:
    """The place that judges the match a like makes (``interactions.interact``). There is no match's
    row to hold yet, so the table is held, in the mode that lets it be read and not written: the
    like has written its own row and used its page by then, and only ``glow_chat``'s
    ``activate_reciprocal`` writes a match."""
    from glow_persistence.models import OutboxEvent

    from glow_ordering_proof import interaction_cases

    _clear_limits()
    first, second = _pair(ctx)
    interaction_cases._act(ctx.discovery, second, first, "like")
    body = interaction_cases._intent(
        ctx.discovery, first, second, "like", ctx.discovery.page(first)
    )
    with configured(3):
        done = _only_the_nested_writer_waits(
            ("LOCK TABLE glow_persistence_match IN SHARE MODE", []),
            'INSERT INTO "glow_persistence_match" %',
            lambda: ctx.profiles.command(first, interaction_cases.INTERACTION, body),
            "a like that matches",
        )
    match = interaction_cases._match_of(first, second)
    expect(match is not None and match.state == "active", "the match is made")
    told = OutboxEvent.objects.filter(aggregate_id=match.id).values_list("event_type", flat=True)
    expect(sorted(told) == ["match_activated", "notify_match"], "each of its events written once")
    return done


@case("timeouts.a_read_before_a_slice_answers_the_same", "D10", "AT8")
def locked_door(ctx: ComposedContext) -> str:
    """The read of the member's session comes before any slice's own transaction, so nothing of a
    slice catches its timeout: the server's own handler gives the same answer, on SV1's route and on
    each slice's, and on allauth's sign-in. The table is locked whole, which nothing of the app's
    does, since that read takes no row lock to wait on. Since AC3-A the member's one list of
    matches and a matched person's page are among them."""
    from glow_ordering_proof.chat_support import CONVERSATIONS, MATCHES, NOTIFICATIONS, OWN_MATCHES
    from glow_ordering_proof.profile_support import PROFILE

    _clear_limits()
    member = ctx.profiles.member()
    person = f"{MATCHES}/{uuid4()}/person"
    routes = (
        "/api/v1/account/access",
        PROFILE,
        MATCHES,
        CONVERSATIONS,
        OWN_MATCHES,
        person,
        NOTIFICATIONS,
    )
    sessions = "LOCK TABLE glow_persistence_accountsession IN ACCESS EXCLUSIVE MODE"
    users = "LOCK TABLE account_emailaddress IN ACCESS EXCLUSIVE MODE"
    with configured(2):
        with holding((sessions, [])):
            for route in routes:
                _unavailable(ctx.profiles.call(member, "GET", route), f"GET {route}")
        with holding((users, [])):
            answer = ctx.client.post(
                LOGIN, {"email": member.email, "password": "Synthetic-wrong-password-5"}
            )
            _unavailable(Reply(answer.status_code, answer.json()), "a sign-in")
        for route in routes[:-1]:
            reply = ctx.profiles.call(member, "GET", route)
            expect(
                reply.status in (200, 404, 409),
                f"GET {route}: then the slice answers for itself ({reply.status})",
            )
    _clear_limits()
    return f"{len(routes)} routes and allauth's sign-in: 503 retryable while the read is locked out"


@case("timeouts.a_transaction_left_idle_answers_the_same", "D10", "AT8")
def idle_transaction(ctx: ComposedContext) -> str:
    """The third timeout: a send whose process stalls inside its transaction. PostgreSQL ends the
    connection, and the driver raises that as an ``InternalError``, not as the other timeouts. The
    send's own mapping answers the same, nothing is stored, and the same command then goes
    through. The adapter is called here, not the route, since only a probe can stall it."""
    import time

    from glow_chat import contract
    from glow_domain.chat import SendCommand
    from glow_persistence.models import MessageSubmission

    from glow_ordering_proof import interaction_cases
    from glow_ordering_proof.chat_cases import _chat as adapter
    from glow_ordering_proof.chat_support import Hold, session_of

    _clear_limits()
    chat = _chat(ctx)
    first, second = _pair(ctx)
    match = interaction_cases._matched(ctx.discovery, first, second)
    chat.deliver()  # THE CASE PLAYS THE WORKER
    command = SendCommand(session_of(first), match.id, 1, ctx.profiles.key(), chat.text())
    stalled = Hold("after_locks")
    with configured(1):
        stalled.release["after_locks"].wait = lambda _timeout: time.sleep(1.5)  # type: ignore
        ended = adapter().send(command, probe=stalled)
        expect(stalled.reached["after_locks"].is_set(), "the send stalled with its locks held")
        expect(
            (ended.outcome, ended.reason) == ("error", "InternalError"),
            f"ended by the idle timeout ({ended.outcome}: {ended.reason})",
        )
        expect(
            contract.send_error(ended.outcome, ended.reason) == ("provider_unavailable", True),
            "answered as every other timeout",
        )
        stored = MessageSubmission.objects.filter(binding__match_id=match.id)
        expect(not stored.exists(), "nothing is stored")
        again = adapter().send(command)
        expect(
            again.outcome == "authorized" and stored.count() == 1, "the same command goes through"
        )
    chat.hold_provider_ids()
    return "a send stalled past the idle timeout: InternalError, answered retryable; then sent"


# =============================================================================================
# The retention sweeps (SV5 B; D10)
# =============================================================================================


def _counts(printed: str) -> dict[str, int]:
    """The command's one line: ``retention sweeps: name count, name count``."""
    prefix, _, rest = printed.strip().partition(": ")
    expect(prefix == "retention sweeps" and "\n" not in rest, "one line of counts")
    return {name: int(count) for name, count in (item.split(" ") for item in rest.split(", "))}


def _swept() -> dict[str, int]:
    """The management command, as an operator would run it."""
    import io

    from django.core.management import call_command

    printed = io.StringIO()
    call_command("retention_sweeps", stdout=printed)
    return _counts(printed.getvalue())


@case("retention.expired_rows_go_500_a_run_and_live_ones_stay", "D10", "AT8")
def expired_rows(ctx: ComposedContext) -> str:
    """Request keys, sessions and cache rows past their time (test data: 501 of each) go 500 a run,
    the oldest first; a live row of each stays; a row another transaction holds is left, not waited
    for; and a run that stops half way leaves the steps after it as they were."""
    import time
    from datetime import timedelta

    from django.contrib.sessions.models import Session
    from django.core.cache import cache
    from django.db import connection
    from django.utils import timezone
    from glow_persistence.models import IdempotencyRecord
    from glow_server import retention

    from glow_ordering_proof.chat_support import Stopped
    from glow_ordering_proof.profile_support import CONSENT

    _clear_limits()
    member = ctx.profiles.member()
    ctx.profiles.accept_onboarding(member)  # a live request key, and a live session
    while any(_swept()[name] for name in ("request_keys_removed", "sessions_removed")):
        pass  # whatever earlier cases left expired
    live = (IdempotencyRecord.objects.count(), Session.objects.count())
    expect(live[0] >= 1 and live[1] >= 1, "live rows of both")
    now = timezone.now()
    actor = uuid4()

    def past(index: int) -> Any:
        return now - timedelta(hours=1, seconds=index)

    IdempotencyRecord.objects.bulk_create(
        [
            IdempotencyRecord(
                actor_id=actor,
                operation="test-data",
                key=f"test-data-{index}",
                request_digest="0" * 64,
                result_ref=uuid4(),
                result_version=1,
                outcome_code="committed",
                state="completed",
                expires_at=past(index),
            )
            for index in range(501)
        ]
    )
    Session.objects.bulk_create(
        [
            Session(session_key=f"testdata{index:024d}", session_data="", expire_date=past(index))
            for index in range(501)
        ]
    )
    _clear_limits()  # the member's own limits, from signing up and in
    cache.set("a-live-row", 1, timeout=600)
    with connection.cursor() as cursor:
        cursor.executemany(
            "INSERT INTO glow_server_cache (cache_key, value, expires) VALUES (%s, %s, %s)",
            [(f"test-data-{index}", "x", past(index)) for index in range(501)],
        )
    # A run that stops before its third step: the first two are whole, the rest as they were.

    def stop(execute: Any, sql: str, params: Any, many: bool, context: Any) -> Any:
        if sql == retention.CACHE_ROWS:
            raise Stopped
        return execute(sql, params, many, context)

    try:
        with connection.execute_wrapper(stop):
            retention.run_retention()
    except Stopped:
        pass
    else:
        raise CaseFailed("the run did not stop")
    left = IdempotencyRecord.objects.filter(actor_id=actor)
    expect(
        list(left.values_list("key", flat=True)) == ["test-data-0"],
        "the first step took 500, the oldest first",
    )
    expect(Session.objects.count() == live[1] + 1, "and so did the second")
    expect(_cache_rows() == 502, "the third had not begun")
    # The one expired key left is held by another transaction: it is skipped, not waited for.
    row = "SELECT id FROM glow_persistence_idempotencyrecord WHERE actor_id = %s FOR UPDATE"
    with holding((row, [actor])):
        began = time.monotonic()
        swept = _swept()
        waited = time.monotonic() - began
    expect(
        (swept["request_keys_removed"], swept["sessions_removed"], swept["cache_rows_removed"])
        == (0, 1, 500),
        f"the held key left; the last session; 500 cache rows ({swept})",
    )
    expect(waited < 2, f"and nothing was waited for ({waited:.1f} s)")
    swept = _swept()
    expect(
        (swept["request_keys_removed"], swept["sessions_removed"], swept["cache_rows_removed"])
        == (1, 0, 1),
        f"the next run takes the rest ({swept})",
    )
    expect(
        (IdempotencyRecord.objects.count(), Session.objects.count()) == live,
        "every live request key and session is still there",
    )
    expect(cache.get("a-live-row") == 1 and _cache_rows() == 1, "and the live cache row")
    expect(ctx.profiles.call(member, "GET", CONSENT).status == 200, "the member is still signed in")
    _clear_limits()
    return "501 of each: 500 in one run, the last later; a held row skipped; live rows kept"


@case("retention.settled_events_go_and_history_reads_the_same", "D10", "AT8")
def settled_events(ctx: ComposedContext) -> str:
    """Two members' conversation, delivered and notified, and then, as test data, everything settled
    31 days ago. The sweep removes the settled events, 500 a run, with their ledger rows. It never
    removes a ``message_submitted`` event, a dead letter, a type nobody listed or one settled 29
    days ago. What chat's routes serve each member, the pages, the list with its unread count and
    the read cursor, is the same before and after, and a later message still follows."""
    from datetime import timedelta

    from django.db.models import F
    from django.utils import timezone
    from glow_notifications.delivery import (  # type: ignore[import-not-found]
        NotificationDelivery,
    )
    from glow_persistence.models import NotificationLedgerEntry, OutboxEvent

    from glow_ordering_proof import interaction_cases

    _clear_limits()
    profiles, chat = ctx.profiles, _chat(ctx)
    first, second = _pair(ctx)
    installation = chat.installation()
    token = chat.push_token()
    profiles.ledger.add(token)
    chat.notifications(chat.register(second, installation, token=token), "the device")
    chat.notifications(chat.save_settings(second, installation, True, True, 1), "the settings")
    match = interaction_cases._matched(ctx.discovery, first, second)
    chat.deliver()  # THE CASE PLAYS THE WORKER, here and below
    sent = [chat.sent(author, match.id) for author in (first, second, first, first, second)]
    for member in (first, second):
        chat.cursor(member, match.id, sent[2])
    delivered = NotificationDelivery().deliver_due(limit=1000)
    expect(any(one.sent for one in delivered), "the second member was notified")
    _hold_references(ctx)
    # Test data: everything settled, 31 days ago, in the order it was.
    settled = OutboxEvent.objects.filter(state="delivered")
    settled.update(delivered_at=F("delivered_at") - timedelta(days=31))
    now = timezone.now()

    def event(event_type: str, schema: str, state: str, days: int) -> OutboxEvent:
        return OutboxEvent(
            aggregate_id=uuid4(),
            aggregate_version=1,
            event_type=event_type,
            schema_version=schema,
            dedup_key=f"test-data-{uuid4().hex}",
            payload_ref=uuid4(),
            state=state,
            available_at=now - timedelta(days=days),
            delivered_at=now - timedelta(days=days) if state == "delivered" else None,
        )

    kept = [
        event("contact_revoked", "glow-chat-1", "dead_letter", 400),
        event("message_submitted", "glow-chat-1", "dead_letter", 400),
        event("a_type_nobody_listed", "glow-chat-1", "delivered", 400),
        event("profile_edited", "glow-chat-1", "delivered", 400),  # another schema's type
        event("profile_edited", "glow-profiles-1", "delivered", 29),
    ]
    old = [event("profile_edited", "glow-profiles-1", "delivered", 60) for _ in range(501)]
    OutboxEvent.objects.bulk_create([*kept, *old])

    def reads(member: Member) -> dict[str, Any]:
        """Every read of chat's that takes its order or its time from the events, by the routes."""
        pages, cursor = [], None
        while True:
            page = chat.history(member, match.id, cursor, limit=2)
            pages.append(page)
            cursor = page["older_cursor"]
            if cursor is None:
                break
        return {
            "pages": pages,
            "list": chat.conversations(member),
            "cursor": chat.cursor(member, match.id, sent[2]),
        }

    before = {name: reads(member) for name, member in (("first", first), ("second", second))}
    seen = [
        m["submission_id"] for page in before["second"]["pages"][::-1] for m in page["messages"]
    ]
    expect(seen == sent, "the pages hold the five messages, in the order they were accepted")
    expect(
        before["second"]["list"][str(match.id)]["unread_count"] == 1,
        "one message is unread past the cursor",
    )
    messages = OutboxEvent.objects.filter(
        event_type="message_submitted", schema_version="glow-chat-1", state="delivered"
    )
    held = messages.count()
    # What must go, counted here from the brief's words and not from the sweep's list.
    due = (
        settled.filter(delivered_at__lt=now - timedelta(days=30))
        .exclude(event_type="message_submitted")
        .exclude(pk__in=[one.pk for one in kept])
        .count()
    )
    entries = NotificationLedgerEntry.objects.count()
    expect(due > 501 and entries >= 1, "events of several types are due, and ledger rows")
    runs = [_swept()]
    expect(runs[0]["events_removed"] == 500, f"the first run stops at 500 ({runs[0]})")
    expect(
        {name: reads(member) for name, member in (("first", first), ("second", second))} == before,
        "after it, chat's routes serve each member exactly what they did",
    )
    while runs[-1]["events_removed"]:
        runs.append(_swept())
    removed = sum(run["events_removed"] for run in runs)
    expect(removed == due, f"then every other one that is due ({removed} of {due})")
    expect(
        sum(run["ledger_rows_removed"] for run in runs) == entries
        and not NotificationLedgerEntry.objects.exists(),
        "each with its ledger rows",
    )
    expect(all(run["events_unlisted"] == 2 for run in runs), "the two of no listed type are said")
    expect(all(run["steps_unknown"] == 0 for run in runs), "no step failed")
    expect(
        OutboxEvent.objects.filter(pk__in=[one.pk for one in kept]).count() == len(kept),
        "the dead letters, the unlisted types and the one of 29 days are still there",
    )
    expect(messages.count() == held, "and every message_submitted event")
    after = {name: reads(member) for name, member in (("first", first), ("second", second))}
    expect(after == before, "chat's routes serve each member exactly what they did")
    sent.append(chat.sent(first, match.id))
    page = chat.history(second, match.id)
    expect([m["submission_id"] for m in page["messages"]] == sent, "a later message follows them")
    OutboxEvent.objects.filter(pk__in=[one.pk for one in kept]).delete()
    chat.hold_provider_ids()
    return (
        f"{removed} settled events and {entries} ledger rows removed in {len(runs) - 1} runs;"
        f" {held} message_submitted, 2 dead letters, 2 unlisted and one of 29 days kept; pages,"
        " list, unread count and cursor the same for both members"
    )


# =============================================================================================
# The shared cache (D7)
# =============================================================================================


def _cache_rows() -> int:
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute('SELECT count(*) FROM "glow_server_cache"')
        return int(cursor.fetchone()[0])


def _shape(table: str) -> tuple[list[tuple[Any, ...]], list[str]]:
    """A table's columns and its indexes, with the table's own name taken out."""
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT column_name, data_type, character_maximum_length, is_nullable, column_default"
            " FROM information_schema.columns WHERE table_schema = 'public' AND table_name = %s"
            " ORDER BY ordinal_position",
            [table],
        )
        columns = list(cursor.fetchall())
        cursor.execute(
            "SELECT indexdef FROM pg_catalog.pg_indexes WHERE schemaname = 'public'"
            " AND tablename = %s ORDER BY indexname",
            [table],
        )
        indexes = sorted(str(row[0]).replace(table, "<table>") for row in cursor.fetchall())
    return columns, indexes


@case("cache.table_is_what_createcachetable_makes", "D7")
def cache_table(ctx: ComposedContext) -> str:
    """The reviewed migration's table, beside one Django's own ``createcachetable`` makes on this
    database, in a transaction that is rolled back: the same columns and the same indexes."""
    from django.core.management.commands.createcachetable import Command
    from django.db import connection, transaction

    probe = "glow_server_cache_probe"
    own = _shape("glow_server_cache")
    expect(len(own[0]) == 3 and len(own[1]) >= 2, "the cache table exists, with its indexes")
    command = Command()
    with transaction.atomic():
        command.verbosity = 0
        command.create_table("default", probe, dry_run=False)
        made = _shape(probe)
        transaction.set_rollback(True)
    with connection.cursor() as cursor:
        cursor.execute("SELECT to_regclass(%s) IS NULL", [f"public.{probe}"])
        expect(cursor.fetchone()[0], "the probe table is gone")
    expect(own[0] == made[0], "the same columns, types and nullability")
    expect(own[1] == made[1], "the same indexes")
    names = [column[0] for column in own[0]]
    return f"columns {', '.join(names)} and {len(own[1])} indexes, as createcachetable makes them"


@case("cache.keyed_keys_and_more_than_300_live_rows", "D7")
def cache_rows(ctx: ComposedContext) -> str:
    """No address reaches the table, and a live count survives more than 300 other live rows:
    Django's default cap is 300, at which the next write would cull a third of the table."""
    import hashlib

    from django.core.cache import cache
    from django.db import connection

    _clear_limits()
    address = f"limit.{uuid4().hex[:8]}@example.invalid"
    body = {"email": address, "password": "Synthetic-wrong-password-1"}

    def failed() -> str:
        answer = ctx.client.post(LOGIN, body)
        expect(answer.status_code == 400, "a failed sign-in answers 400")
        (error,) = answer.json()["errors"]
        return str(error["code"])

    expect([failed() for _ in range(2)] == ["email_password_mismatch"] * 2, "two failures")
    counted = _cache_rows()
    expect(counted >= 2, "the limiter's counts are rows of the table")
    live = {f"live-row-{index}": index for index in range(400)}
    cache.set_many(live, timeout=600)
    expect(_cache_rows() == counted + 400, "more than 300 live rows, and none was removed")
    expect(cache.get_many(list(live)) == live, "every one of them is still read")
    # The count went on through them: three more failures reach the limit of five, and the sixth
    # attempt is refused as limited.
    expect([failed() for _ in range(3)] == ["email_password_mismatch"] * 3, "three more failures")
    expect(failed() == "too_many_login_attempts", "the sixth is refused by the limit")
    with connection.cursor() as cursor:
        cursor.execute('SELECT cache_key FROM "glow_server_cache"')
        keys = [str(row[0]) for row in cursor.fetchall()]
    digest = hashlib.sha256(address.encode()).hexdigest()
    for key in keys:
        expect(re.fullmatch(r"[0-9a-f]{64}", key) is not None, "a stored key is a keyed digest")
        expect("127.0.0.1" not in key and digest not in key, "and holds no address")
    expect(cache.get("live-row-7") == 7 and cache.make_key("live-row-7") in keys, "keyed, and read")
    _clear_limits()
    expect(_cache_rows() == 0, "the table is emptied")
    return (
        f"{len(keys)} rows, each key a 64-digit keyed digest; 400 live rows beside a live count,"
        " none removed; the sixth failed sign-in is refused by the limit"
    )


# =============================================================================================
# The journey (D14)
# =============================================================================================


def _to_visible(ctx: ComposedContext, steps: list[str]) -> Member:
    """One member, from sign-up to a visible profile. Each step is a request to the server unless
    it says who the case plays."""
    from glow_profiles import media

    from glow_ordering_proof.profile_support import seed_chart

    profiles = ctx.profiles
    # Sign-up and verification are requests; the code is read from the sample mail backend's
    # memory: THE CASE PLAYS THE PHONE'S MAILBOX.
    member = profiles.member()
    born = profiles.adult_date()
    profiles.accept_onboarding(member)
    profiles.data(profiles.adult(member, born), "own_age_state", "the adult check")
    profiles.data(profiles.birth_input(member, born), "birth_input", "the birth details")
    profiles.data(profiles.profile(member), "own_profile", "the profile")
    profiles.data(profiles.field(member, "gender", ["woman"]), "own_profile_fields", "gender")
    profiles.data(
        profiles.field(member, "looking_for", [ROMANCE, "long-term"]),
        "own_profile_fields",
        "looking for",
    )
    profiles.data(profiles.area(member, NEW_YORK), "own_area", "the area")
    expect(profiles.missing(member) == ["photo", "chart"], "a photo and a chart are missing")
    # The upload grant is a request. THE CASE PLAYS THE PHONE'S UPLOAD AND THE PHOTO STORE: it
    # puts the object in the sample store, and hands the store's completion event to
    # record_upload, which no route or worker takes in yet.
    grant = profiles.request_upload(member)
    asset_id = UUID(str(grant["asset_id"]))
    completion = profiles.put_photo(str(asset_id))
    expect(media.record_upload(completion).outcome == "applied", "the completion is adopted")
    # THE CASE PLAYS THE WORKER, which this way has none: the photo's review and check, with its own
    # ports. The photo check stays at its seeded value, off, under which the check approves.
    expect(media.review(asset_id).outcome == "applied", "the review step ran")
    expect(media.run_check(asset_id).outcome == "applied", "the check ran")
    photo = profiles.get(member, f"/api/v1/media/{asset_id}", "media")
    expect(photo["state"] == "approved", "the photo is approved")
    profiles.values.add(photo["approved_delivery_ref"])
    expect(profiles.missing(member) == ["chart"], "the chart is missing")
    # THE CASE PLAYS THE ENGINE AND THE WORKER'S CHART STEP: it writes the chart's rows. Nothing
    # calls HDE.
    seed_chart(member.account_id)
    expect(profiles.missing(member) == [], "nothing is missing")
    done = profiles.data(profiles.profile(member), "own_profile", "the completing edit")
    expect(done["visibility"] == "visible", "the completing edit makes the profile visible")
    if not steps:
        steps.extend(
            [
                "sign-up",
                "verification by the mailed code",
                "consent",
                "the adult check",
                "birth details",
                "profile, fields and area",
                "the upload grant",
                "the completing edit",
            ]
        )
    return member


def _from_the_store(completion: Any) -> None:
    """THE CASE PLAYS THE PHOTO STORE: its completion event, which no route or worker takes in yet
    (the R2 adapter's item), from a thread of its own, so that the case's writes nothing."""
    from django.db import connection
    from glow_profiles import media

    done: list[str] = []

    def told() -> None:
        try:
            done.append(media.record_upload(completion).outcome)
        finally:
            connection.close()

    store = threading.Thread(target=told, name="composed-store")
    store.start()
    store.join(timeout=60)
    expect(done == ["applied"], "the store's completion event is adopted")


def _uploaded(ctx: ComposedContext, member: Member) -> str:
    """A photo as the phone sends one: the grant is a request, THE CASE PLAYS THE PHONE'S UPLOAD
    AND THE PHOTO STORE, and the worker does the rest."""
    grant = ctx.profiles.request_upload(member)
    _from_the_store(ctx.profiles.put_photo(str(grant["asset_id"])))
    return str(grant["asset_id"])


def _photo_state(ctx: ComposedContext, member: Member, asset: str) -> str:
    found = ctx.profiles.get(member, f"/api/v1/media/{asset}", "media")
    if found["approved_delivery_ref"] is not None:
        ctx.profiles.values.add(found["approved_delivery_ref"])
    return str(found["state"])


def _arrive(
    ctx: ComposedContext,
    answers: tuple[str, ...] = (ROMANCE, "long-term"),
    summary: str = "A synthetic member.",
) -> tuple[Member, str]:
    """One member, from sign-up to a visible profile with the worker running, and their photo. Each
    step is a request; between two the case waits for what the worker does. Nothing here seeds a
    row, and no edit completes the profile: it shows when the worker meets the last requirement."""
    from glow_ordering_proof.profile_support import BIRTH, PROFILE

    profiles = ctx.profiles
    # The code is read from the sample mail backend's memory: THE CASE PLAYS THE PHONE'S MAILBOX.
    member = profiles.member()
    born = profiles.adult_date()
    profiles.accept_onboarding(member)
    profiles.data(profiles.adult(member, born), "own_age_state", "the adult check")
    profiles.data(profiles.birth_input(member, born), "birth_input", "the birth details")
    profiles.data(profiles.profile(member, summary), "own_profile", "the profile")
    profiles.data(profiles.field(member, "gender", ["woman"]), "own_profile_fields", "gender")
    profiles.data(
        profiles.field(member, "looking_for", list(answers)),
        "own_profile_fields",
        "looking for",
    )
    profiles.data(profiles.area(member, NEW_YORK), "own_area", "the area")
    asset = _uploaded(ctx, member)
    _until(
        lambda: profiles.get(member, BIRTH, "birth_input")["resolution"] == "resolved",
        "the worker resolved the chart",
    )
    _until(lambda: _photo_state(ctx, member, asset) == "approved", "the worker passed the photo")
    _until(
        lambda: profiles.get(member, PROFILE, "own_profile")["visibility"] == "visible",
        "the profile shows, with nothing missing",
    )
    expect(profiles.missing(member) == [], "nothing is missing")
    _mapping(ctx, member)
    return member, asset


def _undone() -> int:
    from glow_persistence.models import OutboxEvent

    return int(OutboxEvent.objects.filter(state__in=("pending", "leased")).count())


def _wrote(seen: list[Any], thread: int | None) -> list[str]:
    """The writes one thread sent: the first word of each, never a statement."""
    words = [item.text.split(None, 1)[0].upper() for item in seen if item.thread == thread]
    return [word for word in words if word in ("INSERT", "UPDATE", "DELETE")]


def _their_order(ctx: ComposedContext, viewer: Member, among: list[Member]) -> None:
    """SV3-P's acceptance check 11: the member's priorities, set over the route, and the people
    ``among`` in the order of their fit on the member's next page, best first. The bands are the
    sample adapter's, made up, so the category is one in which these people differ; with the level
    at its other end, the order of the fits turns round."""
    from glow_ordering_proof.priority_cases import _expected, _order
    from glow_ordering_proof.profile_support import CATEGORIES, a_set, db_today

    discovery = ctx.discovery

    def fits(category: str, level: int) -> list[int]:
        chosen = a_set(**{category: (80, level)})
        return _expected(discovery, viewer, among, category, chosen)[1]

    differing = next((c for c in CATEGORIES if len(set(fits(c, 100))) > 1), None)
    expect(differing is not None, "the made-up bands differ in some category")
    assert differing is not None
    for level in (100, 1):
        chosen = a_set(**{differing: (80, level)})
        saved = ctx.profiles.data(
            ctx.profiles.prioritize(viewer, differing, chosen), "own_priorities", "the priorities"
        )
        expect(saved["number_one"] == differing, "the member's number one")
        for _ in range(2):
            day = db_today()
            shown = _order(discovery, viewer, among)
            if db_today() == day:
                break
        order, _ = _expected(discovery, viewer, among, differing, chosen, day=day)
        expect(shown == order, "the next page has them in the order of the member's fit")


@case("journey.two_members_to_a_match", "D14", "SV3-P 11")
def journey(ctx: ComposedContext) -> str:
    """The whole journey, with the worker alone (D14): two members sign up, verify, consent, give
    their birth details, complete their profiles and photos, discover and like each other, match,
    register a device each, send and read a message, receive the push, block, and sign out. Every
    step of theirs is a request to the composed server over HTTP. The worker's own loop runs in a
    thread of this process and makes every provider step, the chart's included. The case calls no
    step, no deliverer and no sweep, and writes no row: it waits for a state it can read. It plays
    the mailbox, the phone's upload and the store's event, and reads the phone's notifications from
    the sample transport. **Since SV3-P** the first member also says what matters to them, over the
    route, and their next page has the second member and two more, who arrived the same way before
    the journey began, in the order of their fit; and then of the opposite one."""
    from unittest.mock import patch

    from glow_domain.notifications import TokenReference
    from glow_identity import mail
    from glow_persistence.models import ChatBinding, DeviceRegistration, Match, OutboxEvent
    from glow_profiles import media_fixtures
    from glow_server import samples

    from glow_ordering_proof import interaction_cases

    discovery, profiles, chat = ctx.discovery, ctx.profiles, _chat(ctx)
    profiles.watch_store()
    store, transport = samples.token_store(), samples.push_transport()
    # Each token's reference as it is given out: the sign-outs discard them before the end.
    given: dict[str, str] = {}
    put = store.put

    def keeping(token: Any) -> Any:
        reference = put(token)
        given[reference.value] = token.reveal()
        return reference

    expect(
        samples.media_ports().storage is media_fixtures.default_storage(),
        "the server's photo ports are over this process's one store",
    )
    with the_worker():
        # SV3-P: two more people for the first member's page to put in order. They arrive as the
        # journey's own two do.
        others = [_arrive(ctx)[0] for _ in range(2)]
        _until(lambda: _undone() == 0, "what earlier cases left is done")
    mailed, matches, pushed = len(mail.outbox()), Match.objects.count(), len(transport.recorded)
    mark = len(ctx.capture.written)
    with (
        patch.object(store, "put", side_effect=keeping),
        ctx.statements.window() as seen,
        the_worker(),
    ):
        (first, _), (second, _) = _arrive(ctx), _arrive(ctx)
        discovery.hold_area(NEW_YORK)
        for member in (first, second, *others):
            discovery.areas[str(member.account_id)] = NEW_YORK
        for viewer, shown in ((first, second), (second, first)):
            expect(
                discovery.profile_id(shown) in discovery.sees(viewer),
                "each member is on the other's page",
            )
        _their_order(ctx, first, [second, *others])
        # Likes, through the route; the second like makes the match.
        match = interaction_cases._matched(discovery, first, second)
        expect(match.state == "active", "the match is active")
        expect(Match.objects.count() == matches + 1, "one match was made")
        for member in (first, second):
            reply = interaction_cases._read_match(discovery, member, match.id)
            found = profiles.data(reply, "match", "the match, as its participant reads it")
            expect(str(found["match_id"]) == str(match.id), "both read the same match")
        stranger = profiles.member()
        profiles.refused(
            interaction_cases._read_match(discovery, stranger, match.id),
            404,
            "not_found",
            "another member reads no match",
        )
        # The match's own events are done before a phone is registered, so it is told of no match.
        _until(lambda: _undone() == 0, "the worker made the channel")
        # A device each.
        phones: dict[str, str] = {}
        installations: dict[str, str] = {}
        for name, member in (("first", first), ("second", second)):
            # A token no other case holds: the pool's are each case's from its first.
            installation = chat.installation()
            token = f"synthetic-journey-token-{uuid4().hex}"
            profiles.ledger.add(token)
            chat.notifications(chat.register(member, installation, token=token), "the device")
            saved = chat.save_settings(member, installation, True, True, 1)
            chat.notifications(saved, "the settings")
            phones[name], installations[name] = token, installation
        _hold_references(ctx)

        def notified(name: str) -> list[Any]:
            """What a member's phone was sent: the sample transport's record, by its token."""
            return [
                push
                for push in transport.recorded[pushed:]
                if store.resolve(TokenReference(push.reference)) == phones[name]
            ]

        submissions: dict[str, str] = {}
        # A message each way: sent, read by the other, and told once, to the other's phone only.
        for author, reader, told, silent in (
            (first, second, "second", "first"),
            (second, first, "first", "second"),
        ):
            before = {name: len(notified(name)) for name in phones}
            submission = submissions[told] = chat.sent(author, match.id, deliver=False)

            def arrived(who: Member = reader, what: str = submission) -> bool:
                page = chat.history(who, match.id)
                return what in [message["submission_id"] for message in page["messages"]]

            _until(arrived, "the other member reads the message")

            def rang(who: str = told, heard: int = before[told]) -> bool:
                return len(notified(who)) > heard

            _until(rang, "and is notified")
            read = chat.cursor(reader, match.id, submission)
            expect(read["unread_count"] == 0, "and has read it")
            expect(
                {name: len(notified(name)) for name in phones}
                == {told: before[told] + 1, silent: before[silent]},
                "one push, to the other member's phone alone",
            )
        reference = ChatBinding.objects.get(match_id=match.id).channel_ref
        channels = samples.chat_provider().channels
        expect(len(channels[reference].members) == 2, "the provider holds the conversation")
        # The block ends the match, and the worker takes both out of the channel.
        _, blocked = interaction_cases._block(discovery, first, second, "block")
        expect(blocked.status == 200, "the block")
        for member in (first, second):
            profiles.refused(
                chat.history_reply(member, match.id), 404, "not_found", "the history is hidden"
            )
        _until(lambda: not channels[reference].members, "both were removed from the channel")
        # The sign-outs. Each ends its session at once; the worker ends its device's registration.
        for name, member in (("first", first), ("second", second)):
            access = member.device.access
            expect(
                member.device.app("DELETE", "auth/session", bearer=access).status == 401,
                "allauth's answer to a sign-out",
            )
            expect(member.device.account_access(access).status == 401, "the session is over")

            def ended(who: Member = member, token: str = phones[name]) -> bool:
                rows = DeviceRegistration.objects.filter(account_id=who.account_id)
                gone = token not in store._held.values()
                return gone and [(r.state, r.ended_by) for r in rows] == [("revoked", "logout")]

            _until(ended, "its device is signed out too, and its token discarded")
        _until(lambda: _undone() == 0, "the queue drains whole")
    # The journey's pushes, all of them, read once the queue is empty (C6): each member's phone was
    # told of the one message sent to them, under a key of its own, and nothing else was asked for.
    pushes = transport.recorded[pushed:]
    expect([push.outcome for push in pushes] == ["accepted"] * 2, "two pushes, each accepted")
    told_of = {
        name: str(OutboxEvent.objects.get(event_type="notify_message", aggregate_id=sent).id)
        for name, sent in submissions.items()
    }
    expect(
        {(push.idempotency_key, given.get(push.reference)) for push in pushes}
        == {(f"{told_of[name]}:{installations[name]}", phones[name]) for name in phones},
        "each under its own message's key, to the right member's phone",
    )
    own = threading.get_ident()
    expect(_wrote(seen, own) == [], "the case's own thread wrote no row")
    warned = ctx.written_since(mark)
    expect('"worker_warning"' not in warned, "and the worker had nothing to warn of")
    _hold_references(ctx)
    chat.hold_provider_ids()
    profiles.hold_media()
    expect(len(mail.outbox()) - mailed == 3, "one verification code was mailed for each sign-up")
    return (
        "two members from sign-up to sign-out, all over HTTP: charts, photos, one's priorities and"
        " the next page in their order, the channel, two messages, two pushes, the removal and the"
        " logouts by the worker's loop alone; the queue"
        " empty at the end; the case played the mailbox, the upload and the store's event"
    )


@case("sv2s.two_sign_ups_each_with_their_own_start", "SV2-S 12", "SV2-S 13", "D14")
def sign_ups_for_two_answers(ctx: ComposedContext) -> str:
    """SV2-S's acceptance check 13, with the worker alone: one member signs up for romance and one
    for friendship, each step a request over HTTP and neither with a word about themselves. Each
    shows as soon as the worker is done, reads their own starting point back, and is on neither
    page of the other's until one of them looks for what the other does too."""
    from glow_ordering_proof.profile_support import (
        FRIENDSHIP,
        PREFERENCES,
        PROFILE,
        STARTS,
        starting_set,
    )

    discovery, profiles = ctx.discovery, ctx.profiles
    profiles.watch_store()
    mark = len(ctx.capture.written)
    with the_worker():
        romance, friend = (_arrive(ctx, (answer,), "")[0] for answer in (ROMANCE, FRIENDSHIP))
        discovery.hold_area(NEW_YORK)

        def start(member: Member, answer: str, *others: str) -> None:
            told = profiles.starting_point(member)
            expect(
                (told["show_me_saved"], told["looking_for_follows"], told["priorities_from"])
                == (False, True, answer),
                "each reads back that both are as Glow set them, and by which answer",
            )
            own = profiles.own_priorities(member)
            expect(
                (own["number_one"], own["priorities"]) == (STARTS[answer][0], starting_set(answer)),
                "with that answer's ten",
            )
            expect(own["changes"]["changes_left"] == 10, "and no change of the day used")
            sets = {
                entry["dimension"]: entry["accepted_option_ids"]
                for entry in profiles.get(member, PREFERENCES, "own_preferences")["selections"]
            }
            expect(sets.pop("looking_for") == [answer, *others], "they see who looks for the same")
            expect(list(sets.values()) == [["all"]] * 3, "and everyone in the other three")

        for member, answer in ((romance, ROMANCE), (friend, FRIENDSHIP)):
            discovery.areas[str(member.account_id)] = NEW_YORK
            shown = profiles.get(member, PROFILE, "own_profile")
            expect((shown["visibility"], shown["summary"]) == ("visible", ""), "without words")
            start(member, answer)

        def see_each_other() -> tuple[bool, bool]:
            return (
                discovery.profile_id(friend) in discovery.sees(romance),
                discovery.profile_id(romance) in discovery.sees(friend),
            )

        expect(see_each_other() == (False, False), "neither is on the other's page")
        reply = profiles.field(friend, "looking_for", [FRIENDSHIP, ROMANCE])
        profiles.data(reply, "own_profile_fields", "one answer more")
        start(friend, FRIENDSHIP, ROMANCE)
        expect(see_each_other() == (True, True), "with the answer added they are, both ways")
        _until(lambda: _undone() == 0, "the queue drains whole")
    warned = ctx.written_since(mark)
    expect('"worker_warning"' not in warned, "and the worker had nothing to warn of")
    profiles.hold_media()
    return "one for romance and one for friendship, each with their own start, and no words"


# AC3-A: its case registers here, after the two journeys above and before every later case
# (acceptance checks 1 to 3, over HTTP). It waits for the worker to finish what is queued, as
# the journey does, so it runs before the concurrency run, which leaves a queue behind. Every name
# that it takes from this module is defined above.
from glow_ordering_proof import ac3a_composed_cases  # noqa: E402, F401


@case("journey.the_photo_check_turned_on", "D12", "D14")
def journey_photo_check(ctx: ComposedContext) -> str:
    """D14's second case. Two members are shown while the photo check is off. Staff turn it on, and
    the worker is given a check that answers: it asks again about both photos, keeps one under its
    own decision and rejects the other, whose owner's profile stops showing. A new photo of theirs
    then goes through the check, and the profile shows again. The recheck's period is a second here,
    not a minute, since earlier cases left photos of their own to page through."""
    from unittest.mock import patch

    from glow_domain import media as md
    from glow_persistence.models import MediaAsset, StaffAudit
    from glow_profiles import media
    from glow_server import samples, worker

    from glow_ordering_proof.profile_support import PROFILE

    profiles, ports = ctx.profiles, samples.media_ports()
    unwanted: set[str] = set()
    asked: list[str] = []

    def decide(asset: UUID, variant: Any) -> Any:
        asked.append(str(asset))
        return md.CheckDecision(*(("reject", "nudity") if str(asset) in unwanted else ("approve",)))

    def decided_by(asset: str) -> str:
        row = MediaAsset.objects.get(pk=asset)
        return str(StaffAudit.objects.get(pk=row.review_ref).staff_subject)

    with (
        patch.object(worker, "PHOTO_SECONDS", 1),
        patch.object(ports.check, "decide", side_effect=decide),
        the_worker(),
    ):
        (kept, good), (lost, bad) = _arrive(ctx), _arrive(ctx)
        unwanted.add(bad)
        expect(not asked, "with the check off, no photo is asked about")
        expect(decided_by(good) == md.PHOTO_CHECK_OFF_SUBJECT, "each was passed by the toggle")
        profiles.photo_check(True)  # staff's own operation, which no route serves
        _until(lambda: _photo_state(ctx, lost, bad) == "rejected", "the check rejected one")
        _until(lambda: decided_by(good) == md.CHECK_SUBJECT, "and passed the other itself")
        expect(_photo_state(ctx, kept, good) == "approved", "which stayed shown")

        def shows(member: Member) -> str:
            return str(profiles.get(member, PROFILE, "own_profile")["visibility"])

        expect((shows(kept), shows(lost)) == ("visible", "incomplete"), "a last photo demotes")
        expect(profiles.missing(lost) == ["photo"], "and says what is missing")
        fresh = _uploaded(ctx, lost)
        _until(lambda: _photo_state(ctx, lost, fresh) == "approved", "a new one passes the check")
        expect(fresh in asked and decided_by(fresh) == md.CHECK_SUBJECT, "which was asked")
        _until(lambda: shows(lost) == "visible", "and the profile shows again")
        _until(lambda: not media.awaiting_recheck(), "no unchecked photo is left")
        profiles.photo_check(False)
        _until(lambda: _undone() == 0, "the queue drains whole")
    profiles.hold_media()
    return "two photos asked about again: one kept, one rejected and its owner hidden, then back"


# =============================================================================================
# The server as real processes (D3, D5, D7)
# =============================================================================================


@case("process.environment_holds_the_servers_lock_alone", "D6")
def process_environment(ctx: ComposedContext) -> str:
    """The interpreter the processes below start with is of an environment that holds the packages
    of ``requirements-server.lock`` and no other, but the installer itself."""
    installed = set(installed_packages(ctx.server_python))
    locked = set(locked_packages())
    expect(locked <= installed, "every package of the server's lock is installed")
    extra = installed - locked - {"pip", "setuptools", "wheel"}
    expect(not extra, "nothing but the lock's packages and the installer is installed")
    for absent in ("ruff", "mypy", "getstream", "jsonschema"):
        expect(absent not in installed, "no development package is installed")
    return f"{len(locked)} packages of requirements-server.lock, and no other"


@case("process.each_refusal_is_one_fixed_code", "D3")
def process_refusals(ctx: ComposedContext) -> str:
    """The entrypoint itself, started wrongly: one line with a fixed code, exit 78, no value."""
    import os
    import secrets
    import tempfile
    from pathlib import Path

    marker = f"synthetic-{uuid4().hex}"
    secrets_dir = os.environ["GLOW_SECRETS_DIR"]
    with tempfile.TemporaryDirectory() as scratch:
        # New dummy inputs, never a copy of the run's files. Both starts refuse before
        # the loader reaches the signing material or any connection.
        shared = Path(scratch) / "shared"
        missing = Path(scratch) / "missing"
        for directory in (shared, missing):
            directory.mkdir(mode=0o700)
            for slot in ("GLOW_DJANGO_SECRET_KEY", "GLOW_DATABASE_RUNTIME_SECRET"):
                value = secrets.token_hex(32)
                ctx.profiles.ledger.add(value)
                path = directory / slot
                path.write_text(value, encoding="ascii")
                path.chmod(0o600)
        (shared / "GLOW_DATABASE_RUNTIME_SECRET").chmod(0o644)
        cases: list[tuple[str, dict[str, str | None], tuple[str, ...], str, list[str]]] = [
            (
                "staging",
                {"GLOW_ENV": "staging"},
                (),
                "runtime_activation_unavailable",
                ["GLOW_ENV"],
            ),
            (
                "production",
                {"GLOW_ENV": "production"},
                (),
                "runtime_activation_unavailable",
                ["GLOW_ENV"],
            ),
            ("no environment", {"GLOW_ENV": None}, (), "environment_required", ["GLOW_ENV"]),
            (
                "a connection URL",
                {"DATABASE_URL": marker},
                (),
                "inherited_connection",
                ["DATABASE_URL"],
            ),
            ("a libpq name", {"PGPASSWORD": marker}, (), "inherited_connection", ["PGPASSWORD"]),
            ("a libpq family name", {"PGSSLMODE": marker}, (), "inherited_connection", ["PG*"]),
            ("an HDE name", {"HD_API_KEY": marker}, (), "inherited_connection", ["HD_API_KEY"]),
            (
                "a secret as a variable",
                {"GLOW_DJANGO_SECRET_KEY": marker},
                (),
                "inherited_connection",
                ["GLOW_DJANGO_SECRET_KEY"],
            ),
            (
                "a host that is not this machine",
                {"GLOW_DATABASE_HOST": "db.example.internal"},
                (),
                "database_host_not_local",
                ["GLOW_DATABASE_HOST"],
            ),
            (
                "a malformed identity",
                {"GLOW_DATABASE_IDENTITY": marker[:12]},
                (),
                "database_identity_malformed",
                ["GLOW_DATABASE_IDENTITY"],
            ),
            (
                "no database",
                {"GLOW_PERSISTENCE_ADAPTER": None},
                (),
                "persistence_required",
                ["GLOW_PERSISTENCE_ADAPTER"],
            ),
            (
                "the worker's role",
                {"GLOW_SERVICE_ROLE": "worker"},
                (),
                "api_role_required",
                ["GLOW_SERVICE_ROLE"],
            ),
            (
                "mail off",
                {"GLOW_FEATURE_MAIL": "false"},
                (),
                "mail_required",
                ["GLOW_FEATURE_MAIL"],
            ),
            (
                "no secrets directory",
                {"GLOW_SECRETS_DIR": None},
                (),
                "secrets_dir_required",
                ["GLOW_SECRETS_DIR"],
            ),
            (
                "a secret file others can read",
                {"GLOW_SECRETS_DIR": str(shared)},
                (),
                "secret_not_private",
                ["GLOW_DATABASE_RUNTIME_SECRET"],
            ),
            (
                "a missing secret file",
                {"GLOW_SECRETS_DIR": str(missing)},
                (),
                "secret_missing",
                ["GLOW_JWT_SIGNING_KEY"],
            ),
            (
                "another settings module",
                {"DJANGO_SETTINGS_MODULE": "glow_api.settings"},
                (),
                "settings_override_unsupported",
                ["DJANGO_SETTINGS_MODULE"],
            ),
            (
                "a server option",
                {"GUNICORN_CMD_ARGS": "--bind=0.0.0.0:8000"},
                (),
                "server_override_unsupported",
                [],
            ),
            ("a port below 1024", {"PORT": "80"}, (), "port_invalid", ["PORT"]),
            ("an argument", {}, ("--bind=0.0.0.0:8000",), "arguments_unsupported", []),
        ]
        for what, changes, arguments, code, names in cases:
            refusal = refused_start(ctx.server_python, server_environ(**changes), *arguments)
            ctx.process_output.append(refusal.output)
            expect(refusal.status == 78, f"{what}: exit 78")
            expect(
                refusal.line == {"event": "runtime_refused", "code": code, "names": names},
                f"{what}: the one fixed code, {code}",
            )
            expect(refusal.lines == 1, f"{what}: one line and nothing else")
            expect(marker not in refusal.output, f"{what}: no value is printed")
            expect(scratch not in refusal.output, f"{what}: no path is printed")
            expect(secrets_dir not in refusal.output, f"{what}: nor the secrets directory")
    return f"{len(cases)} wrong starts, each refused with its one fixed code, exit 78, no value"


@case("process.readiness_on_its_own_database_and_on_another", "D2", "D5")
def process_readiness(ctx: ComposedContext) -> str:
    """The real server: ready on its own migrated database; on another database of the same
    PostgreSQL, which the role can open, alive but never ready, and it reads nothing there."""
    with running(ctx.server_python, server_environ(), ctx.process_output) as own:
        from pathlib import Path

        listeners = [
            fields[1].split(":")[0]
            for line in Path("/proc/net/tcp").read_text().splitlines()[1:]
            if (fields := line.split())[3] == "0A" and int(fields[1].split(":")[1], 16) == own.port
        ]
        expect(listeners == ["0100007F"], "real listener is on IPv4 loopback only")
        live, ready = own.client.get("/health/live"), own.client.get("/health/ready")
        expect(live.status_code == 200 and live.json() == {"status": "alive"}, "alive")
        expect(ready.status_code == 200 and ready.json() == {"status": "ready"}, "ready")
        _error(own.client.get("/nothing"), 404, "not_found", "the real server's unmatched")
        _error(
            HttpClient(own.port, host="evil.example").get("/health/live"),
            400,
            "invalid_request",
            "the real server's wrong host",
        )
    expect(own.returncode == 0, "it stopped cleanly")
    elsewhere = server_environ(GLOW_DATABASE_NAME=ctx.decoy_database)
    with running(ctx.server_python, elsewhere, ctx.process_output) as other:
        live = other.client.get("/health/live")
        answers = [other.client.get("/health/ready") for _ in range(2)]
        expect(live.status_code == 200, "on another database it is alive")
        for answer in answers:
            expect(
                answer.status_code == 503 and answer.json() == {"status": "not_ready"},
                "and never ready: 503, with no detail",
            )
        refused = other.client.post(
            LOGIN, {"email": "nobody@example.invalid", "password": "Synthetic-wrong-password-2"}
        )
        _error(refused, 500, "provider_unavailable", "a request that needs the database")
    mismatches = [
        event for event in other.events() if event.get("error_code") == "identity_mismatch"
    ]
    expect(len(mismatches) >= 3, "each refused connection is one identity_mismatch event")
    expect(other.returncode == 0, "and it stopped cleanly too")
    # This process cannot look into another database; the job counts that one's relations as
    # the superuser, after the suite: none.
    return (
        "its own database: alive and ready; another database of the same PostgreSQL: alive, 503"
        f" not_ready, a request that needs it 500, {len(mismatches)} identity_mismatch events"
    )


@case("process.a_sign_in_limit_is_shared_by_two_processes", "D7")
def process_shared_limit(ctx: ComposedContext) -> str:
    """Two server processes, each with its own memory: five failed sign-ins on the first, and the
    next attempt on the second is refused by the limit. A local-memory cache would give each
    process its own count. Each process is asked under its own port, and then one of them under
    another allowed name (SV5 A2-C1): the count is the address's, whatever ``Host`` is sent.

    Every request here comes from one network address, whose own limit is 10 failures a minute, so
    the case sends nine. The address with nothing spent is asked last: it is refused for its
    password and not by a limit, so the refusals before it were the first address's own count."""
    _clear_limits()
    address = f"shared.{uuid4().hex[:8]}@example.invalid"
    other = f"shared.{uuid4().hex[:8]}@example.invalid"

    def failed(process: Any, email: str, host: str | None = None) -> str:
        # With no host given, the client sends the process's own address and port.
        client = HttpClient(process.port, host=host)
        answer = client.post(LOGIN, {"email": email, "password": "Synthetic-wrong-password-3"})
        expect(answer.status_code == 400, "a failed sign-in answers 400")
        (error,) = answer.json()["errors"]
        return str(error["code"])

    environ = server_environ()
    with (
        running(ctx.server_python, environ, ctx.process_output) as first,
        running(ctx.server_python, environ, ctx.process_output) as second,
    ):
        expect(first.port != second.port, "two processes, on two ports")
        spent = [failed(first, address) for _ in range(5)]
        expect(spent == ["email_password_mismatch"] * 5, "five failures on the first process")
        expect(
            failed(second, address) == "too_many_login_attempts",
            "the second process refuses the next attempt by the limit",
        )
        expect(
            failed(first, address) == "too_many_login_attempts",
            "and the first process refuses it too",
        )
        expect(
            failed(second, address, "localhost") == "too_many_login_attempts",
            "and so it is under another allowed name",
        )
        expect(
            failed(second, other) == "email_password_mismatch",
            "another address, asked last, is not limited there",
        )
        rows = _cache_rows()
    expect(rows > 0, "the counts are rows of the one table")
    expect((first.returncode, second.returncode) == (0, 0), "both stopped cleanly")
    _clear_limits()
    return (
        "five failed sign-ins on one process; the sixth, on another process under its own port, is"
        " refused by the limit, and so is the next under another allowed name; another address,"
        f" asked last, is not ({rows} rows in the shared table)"
    )


@case("process.a_clean_stop_on_sigterm", "D3")
def process_clean_stop(ctx: ComposedContext) -> str:
    """``SIGTERM`` to the process the entrypoint became: it stops with status 0 and prints no
    traceback; its lines are declared events."""
    with running(ctx.server_python, server_environ(), ctx.process_output) as server:
        expect(server.client.get("/health/ready").status_code == 200, "ready")
        expect(server.client.get(f"/api/v1/media/{uuid4()}").status_code == 401, "it serves")
    expect(server.returncode == 0, "SIGTERM: exit status 0")
    expect("Traceback" not in server.output, "no traceback")
    lines = [line for line in server.output.splitlines() if line.strip()]
    events = server.events()
    expect(lines and len(events) == len(lines), "every line it printed is a declared event")
    routes = [event["route"] for event in events if event.get("event") == "request_completed"]
    expect("glow_media_by_id" in routes and "readiness" in routes, "named by their routes")
    return f"exit status 0 after SIGTERM; {len(lines)} lines, each a declared event"


@case("process.it_holds_only_the_names_it_needs", "D3", "D10")
def process_names(ctx: ComposedContext) -> str:
    """The real server, started from an environment with inherited names planted in it: the process
    the entrypoint became, and the one that serves, hold the loader's names, the settings module and
    what any process needs, and none of the others. The names are read from the processes
    themselves, and no value is."""
    from glow_server import runtime

    marker = f"synthetic-{uuid4().hex}"
    planted = {
        "AWS_SECRET_ACCESS_KEY": marker,
        "GITHUB_TOKEN": marker,
        "SOME_PLATFORM_VALUE": marker,
        "WEB_CONCURRENCY": "3",
        "FORWARDED_ALLOW_IPS": "*",
        "PYTHONSTARTUP": marker,
        "PYTHONUNBUFFERED": "1",
        "TZ": "UTC",
    }
    given = server_environ(**planted)
    with running(ctx.server_python, given, ctx.process_output) as server:
        expect(server.client.get("/health/ready").status_code == 200, "ready")
        pids = server.processes()
        expect(len(pids) == 2, "the server's one worker, whatever WEB_CONCURRENCY says")
        held = [names_held(pid) for pid in pids]
    needed = {name for name in runtime.PASSED_ON if name in given} | {"DJANGO_SETTINGS_MODULE"}
    for names in held:
        expect(names == needed, "exactly the names the server needs")
        expect(not names & (set(planted) - {"PYTHONUNBUFFERED", "TZ"}), "none that was inherited")
    expect(marker not in server.output, "and no inherited value was printed")
    expect(server.returncode == 0, "it stopped cleanly")
    return f"both processes hold the same {len(needed)} names, and none of the 6 inherited ones"


@case("process.a_locks_timeout_answers_before_the_watchdog", "D3", "D10")
def process_timeout(ctx: ComposedContext) -> str:
    """The real server with the shortest request timeout, 1 second, and a lock held for longer: the
    member gets the answer, and the process that serves is not killed. Without the database's own
    timeouts Gunicorn would end it, with no answer and the samples' memory gone."""
    import time

    from glow_ordering_proof.profile_support import CONSENT

    _clear_limits()
    profiles = ctx.profiles
    member = profiles.member()
    body = {
        "operation": "consent",
        "meta": profiles.meta(profiles.get(member, CONSENT, "onboarding")["version"]),
        "policy_version": profiles.catalog(member)["consents"]["onboarding"]["policy_version"],
        "decision": "accepted",
    }
    own = member.device.client
    account = "SELECT id FROM glow_persistence_appaccount WHERE id = %s FOR NO KEY UPDATE"
    environ = server_environ(GLOW_PROVIDER_TIMEOUT_SECONDS="1")
    with running(ctx.server_python, environ, ctx.process_output) as server:
        before = server.processes()
        member.device.client = server.client
        try:
            with holding((account, [member.account_id])):
                began = time.monotonic()
                reply = profiles.command(member, CONSENT, body)
                waited = time.monotonic() - began
                _unavailable(reply, "the real server, at 1 s")
                time.sleep(1.5)  # past the watchdog, the lock still held
            expect(waited < 1, f"answered within the request timeout ({waited:.2f} s)")
            expect(server.processes() == before, "the same processes serve")
            expect(profiles.command(member, CONSENT, body).status == 200, "and then it is done")
        finally:
            member.device.client = own
    expect(server.returncode == 0, "it stopped cleanly")
    lines = [line for line in server.output.splitlines() if line.strip()]
    expect(len(server.events()) == len(lines), "and printed declared events only")
    return f"answered 503 retryable after {waited:.2f} s of a 1 s request; the worker not killed"


def _wake(schema: str, kind: str, *, aggregate: Any = None, payload: Any = None) -> Any:
    from django.utils import timezone
    from glow_persistence.models import OutboxEvent

    return OutboxEvent.objects.create(
        schema_version=schema,
        event_type=kind,
        aggregate_id=aggregate or uuid4(),
        aggregate_version=1,
        payload_ref=payload or uuid4(),
        dedup_key=f"test-data-{uuid4().hex}",
        available_at=timezone.now(),
    )


@contextmanager
def _minutes_pass() -> Iterator[Callable[[float], None]]:
    """The worker's own clock, which the case moves on by so many seconds. Nothing else's moves:
    the database's time, the threads' and the driver's are what they are."""
    import time
    from types import SimpleNamespace
    from unittest.mock import patch

    from glow_server import worker

    ahead = [0.0]

    def later(seconds: float) -> None:
        ahead[0] += seconds

    moved = SimpleNamespace(monotonic=lambda: time.monotonic() + ahead[0], sleep=time.sleep)
    with patch.object(worker, "time", moved):
        yield later


def _drain(loop: Any) -> None:
    for _ in range(100):
        if not loop.pass_once():
            return
    raise CaseFailed("worker did not reach idle")


@case("lanes.the_registry_and_missing_adapters", "D11", "D12")
def ownership(ctx: ComposedContext) -> str:
    from dataclasses import replace
    from unittest import mock

    from django.conf import settings
    from glow_domain import profile_settings as ps
    from glow_persistence.models import OutboxEvent, SettingVersion
    from glow_server import connections, loader, registry, worker

    with connections.single_worker():
        loop = worker.Worker(threading.Event())
        _drain(loop)
        noop = [_wake(*key).id for key, owner in registry.OWNERS.items() if owner == "settle"]
        unknown = _wake("unlisted", "notify_message")
        disabled = [
            _identity_event(ctx),
            _wake(registry.CHAT, "session_expired"),
            _wake(registry.PROFILE, "media_uploaded"),
        ]
        chart = _wake(registry.PROFILE, "birth_input_submitted")
        toggle, other = (
            _wake(
                registry.PROFILE,
                "policy_published",
                payload=SettingVersion.objects.filter(name=name).first().id,
            )
            for name in (ps.PHOTO_CHECK, ps.MEDIA_POLICY)
        )
        cfg = loader.process_configuration()
        off = replace(cfg, adapters=replace(cfg.adapters, on={}))
        with mock.patch.object(loader, "_process", off):
            _drain(worker.Worker(threading.Event()))
        expect(
            OutboxEvent.objects.filter(
                pk__in=[r.id for r in (*disabled, chart)], state="pending", attempts=0
            ).count()
            == 4,
            "features off leave all four",
        )
        other.refresh_from_db()
        expect(other.state == "delivered", "unrelated policy needs no adapter")
        with (
            mock.patch.object(settings, "GLOW_PROFILES_MEDIA_PORTS", None),
            mock.patch.object(settings, "GLOW_PROFILES_CHART_RESOLVER", None),
        ):
            _drain(loop)
        toggle.refresh_from_db()
        expect(toggle.state == "pending", "a toggle needs the recheck adapter")
        disabled[2].refresh_from_db()
        expect(disabled[2].state == "pending", "no ports did not count as a step")
        chart.refresh_from_db()
        expect(chart.state == "pending", "nor did no resolver")
        _drain(loop)
        expect(
            OutboxEvent.objects.filter(pk__in=noop, state="delivered").count() == 23,
            "all and only the 23 types with no effect",
        )
        unknown.refresh_from_db()
        expect(unknown.state == "pending" and unknown.attempts == 0, "the unknown type stays")
        expect(
            OutboxEvent.objects.filter(
                pk__in=[r.id for r in (*disabled, chart)], state="delivered"
            ).count()
            == 4,
            "enabled steps and deliverers consumed their events",
        )
        mark = len(ctx.capture.written)
        _drain(loop)
        expect(not ctx.written_since(mark), "no output on an idle pass")
        unknown.delete()
    return "23 no-effect types settled, the unknown one left, missing adapters did no work"


@case("lanes.all_delivery_types_and_a_later_commit", "D11", "D12", "D13")
def delivery_lanes(ctx: ComposedContext) -> str:
    from datetime import timedelta

    from django.utils import timezone
    from glow_persistence.models import MessageSubmission, OutboxEvent
    from glow_server import connections, registry, samples, worker

    from glow_ordering_proof import interaction_cases

    _clear_limits()
    chat = _chat(ctx)
    first, second = _pair(ctx)
    for member in (first, second):
        installation, token = chat.installation(), chat.push_token()
        ctx.profiles.ledger.add(token)
        chat.notifications(chat.register(member, installation, token=token), "device")
        chat.notifications(chat.save_settings(member, installation, True, True, 1), "preferences")
    _hold_references(ctx)
    with connections.single_worker():
        loop = worker.Worker(threading.Event())
        _drain(loop)
        start = timezone.now()
        match = interaction_cases._matched(ctx.discovery, first, second)
        _drain(loop)
        submitted = chat.sent(first, match.id, deliver=False)
        pending = OutboxEvent.objects.get(event_type="message_submitted", payload_ref=submitted)
        samples.chat_provider().fail_next("send_message")
        loop.pass_once()
        # Earlier timestamp, committed after the retry. When the lane advances, the retried
        # event behind it must still wait its remaining time, even in this very same pass.
        earlier = _wake(registry.CHAT, "session_epoch_bumped", aggregate=first.account_id)
        OutboxEvent.objects.filter(pk=earlier.id).update(
            available_at=pending.available_at - timedelta(milliseconds=1)
        )
        loop = worker.Worker(threading.Event())
        _drain(loop)
        pending.refresh_from_db()
        earlier.refresh_from_db()
        expect(
            earlier.state == "delivered" and pending.attempts == 1 and pending.state == "pending",
            "each head judged separately after restart",
        )
        OutboxEvent.objects.filter(pk=pending.id).update(
            updated_at=timezone.now() - timedelta(seconds=30)
        )
        _drain(loop)
        expect(MessageSubmission.objects.get(pk=submitted).state == "accepted", "the message sent")
        for kind in ("session_expired", "session_revoked"):
            _wake(registry.CHAT, kind)
        _wake(registry.CHAT, "contact_revoked", aggregate=match.id)
        _wake(registry.CHAT, "access_revoked", aggregate=first.account_id)
        _drain(loop)
        expected = {k for k, v in registry.OWNERS.items() if v in ("chat", "push")}
        actual = set(
            OutboxEvent.objects.filter(created_at__gte=start, state="delivered").values_list(
                "schema_version", "event_type"
            )
        )
        expect(expected <= actual, "each of the ten types delivered by the loop")
        from glow_persistence.models import NotificationLedgerEntry

        expect(
            NotificationLedgerEntry.objects.filter(
                event__created_at__gte=start, state="sent"
            ).count()
            == 2,
            "both pushes recorded",
        )
        chat.hold_provider_ids()
    return "all six chat and four push or logout types, with the wait judged again at each head"


@case("lanes.event_only_photo_steps_and_state_recovery", "D12")
def photo_lanes(ctx: ComposedContext) -> str:
    from datetime import timedelta
    from unittest.mock import patch

    from django.utils import timezone
    from glow_domain import media as md
    from glow_domain import profile_settings as ps
    from glow_persistence.models import MediaAsset, OutboxEvent, SettingVersion
    from glow_profiles import media
    from glow_server import connections, samples, worker

    from glow_ordering_proof.profile_support import MEDIA

    _clear_limits()
    profiles = ctx.profiles
    owner = profiles.member()
    profiles.accept_onboarding(owner)
    from django.conf import settings

    with patch.object(settings, "GLOW_PROFILES_MEDIA_PORTS", None):
        missing = profiles.command(owner, MEDIA, profiles.media_intent(owner, "request_upload"))
        expect(
            missing.status == 503 and (missing.body or {}).get("retryable") is False,
            "an off feature refuses over HTTP without claiming a transient failure",
        )
    ports = samples.media_ports()

    def row(key: str) -> Any:
        return MediaAsset.objects.get(pk=key)

    def remove(key: str) -> None:
        reply = profiles.command(owner, MEDIA, profiles.media_intent(owner, "remove", asset_id=key))
        expect(reply.status == 200, "the photo was removed")

    def age(keys: list[str]) -> None:
        MediaAsset.objects.filter(pk__in=keys).update(
            updated_at=timezone.now() - timedelta(minutes=2)
        )

    def settled(key: str) -> bool:
        return not OutboxEvent.objects.filter(aggregate_id=key, state="pending").exists()

    with connections.single_worker():
        loop = worker.Worker(threading.Event())
        _drain(loop)
        for lane in worker.PHOTO_STEPS:
            loop.due[lane] = float("inf")
        approved = profiles.uploaded_photo(owner)
        _drain(loop)
        expect(row(approved).state == "approved" and settled(approved), "approved by events alone")
        gone = profiles.uploaded_photo(owner)
        remove(gone)
        _drain(loop)
        expect(
            row(gone).purge_requested_at is not None and settled(gone), "event alone asked purge"
        )
        failed = profiles.uploaded_photo(owner)
        remove(failed)
        with patch.object(ports.storage, "delete", side_effect=md.StoreUnavailable()):
            _drain(loop)
        expect(
            row(failed).purge_requested_at is None and settled(failed), "unavailable, event settled"
        )
        age([failed])
        loop.due.pop("purge")
        _drain(loop)
        expect(row(failed).purge_requested_at is not None, "the sweep retried deletion")
        off = row(approved).review_ref
        profiles.photo_check(True)
        with patch.object(ports.check, "decide", wraps=ports.check.decide) as check:
            with patch.object(worker, "PHOTO_PAGE", 100):
                _drain(loop)
            expect(
                any(str(call.args[0]) == approved for call in check.call_args_list),
                "toggle publication woke recheck",
            )
            check.reset_mock()
            policy = SettingVersion.objects.filter(name=ps.MEDIA_POLICY).first()
            _wake("glow-profiles-1", "policy_published", payload=policy.id)
            _drain(loop)
            expect(not check.called, "another policy cannot wake recheck")
        expect(row(approved).review_ref == off, "undecided recheck still due")
        keys = sorted(profiles.uploaded_photo(owner) for _ in range(3))
        _drain(loop)
        expect(
            all(row(key).state == "review_pending" and settled(key) for key in keys),
            "undecided checks left no pending events",
        )
        age([approved, *keys])

        def decide(asset: UUID, variant: Any) -> Any:
            return md.CheckDecision("undecided" if str(asset) == keys[0] else "approve")

        with (
            patch.object(worker, "PHOTO_PAGE", 1),
            patch.object(ports.check, "decide", side_effect=decide),
            patch.object(ports.hold, "held", side_effect=lambda asset: str(asset) == keys[1]),
        ):
            for _ in range(3):
                loop.due.pop("check")
                _drain(loop)
            expect(
                [row(key).state for key in keys]
                == ["review_pending", "review_pending", "approved"],
                "the later photo got its turn past undecided and held photos",
            )
        with (
            patch.object(ports.check, "decide", return_value=md.CheckDecision("approve")),
            patch.object(worker, "PHOTO_PAGE", 100),
        ):
            for lane in ("check", "recheck"):
                loop.due.pop(lane)
            _drain(loop)
        expect(all(row(key).state == "approved" for key in keys), "sweep came back to both")
        expect(
            row(approved).review_ref != off and approved not in media.awaiting_recheck(),
            "an undecided recheck recovered too",
        )
        profiles.photo_check(False)
        _drain(loop)
    return "event-only approval and purge, unavailable store, toggle, hold and keyset paging"


@case("lanes.a_failed_wake_leaves_the_later_ones_their_turn", "D12")
def failed_wakes(ctx: ComposedContext) -> str:
    """R7: a wake whose step raises, or whose settlement does, stays pending and holds no later
    one. Six wakes wait in a photo's lane and in the policy's, five of them failing each time and
    in front, so the sixth is out of the first page's reach. A failed one is tried again a minute
    later, on the worker's own clock, which the case moves (DM-116). A page of failures alone is not
    work done. A lost session ends the lane's turn (DM-117), and a foreign database or a busy lock
    the pass."""
    from functools import partial
    from unittest.mock import patch

    from django.db import connection
    from glow_domain import profile_settings as ps
    from glow_persistence.models import OutboxEvent, SettingVersion
    from glow_server import connections, identity, worker

    from glow_ordering_proof.chat_support import drop_connection

    _clear_limits()
    profiles = ctx.profiles
    owners = [profiles.member() for _ in range(2)]
    for owner in owners:
        profiles.accept_onboarding(owner)

    def photo_wakes() -> list[Any]:
        """Six uploads' own events, in their order."""
        keys = [profiles.uploaded_photo(owners[index % 2]) for index in range(6)]
        rows = OutboxEvent.objects.filter(aggregate_id__in=keys, event_type="media_uploaded")
        return list(rows.order_by("available_at", "sequence"))

    def policy_wakes(broken: bool) -> list[Any]:
        version = SettingVersion.objects.filter(name=ps.MEDIA_POLICY).first().id
        return [
            _wake("glow-profiles-1", "policy_published", payload=None if broken else version)
            if index < 5
            else _wake("glow-profiles-1", "policy_published", payload=version)
            for index in range(6)
        ]

    def states(rows: list[Any]) -> list[str]:
        found = dict(
            OutboxEvent.objects.filter(pk__in=[r.id for r in rows]).values_list("id", "state")
        )
        return [found[row.id] for row in rows]

    def clear(rows: list[Any]) -> None:
        for owner in owners:
            for asset in profiles.media(owner)["items"]:
                removed = profiles.media_intent(owner, "remove", asset_id=asset["asset_id"])
                expect(profiles.command(owner, "/api/v1/media", removed).status == 200, "removed")
        OutboxEvent.objects.filter(pk__in=[row.id for row in rows], state="pending").delete()

    waiting, first_five = ["pending"] * 6, ["pending"] * 5
    with connections.single_worker(), _minutes_pass() as later:
        loop = worker.Worker(threading.Event())
        _drain(loop)
        for lane in worker.PHOTO_STEPS:
            loop.due[lane] = float("inf")
        review = worker.PHOTO_STEPS["review"]

        def two_visits(rows: list[Any], lane: str, what: str) -> None:
            def visit() -> bool:
                return bool(loop._lane(lane, partial(loop._wakes, lane)))

            expect(states(rows) == waiting, f"{what}: six wakes wait")
            expect(visit() is False, f"{what}: five failures are not work done")
            expect(states(rows) == waiting, f"{what}: each failed wake stays pending")
            visit()
            expect(states(rows) == [*first_five, "delivered"], f"{what}: the sixth had its turn")

        # The step raises. The five are tried again, and settle once it no longer does.
        rows = photo_wakes()
        failing = {row.aggregate_id for row in rows[:5]}
        tried: list[Any] = []

        def step(asset: UUID) -> Any:
            tried.append(asset)
            if asset in failing:
                raise ValueError
            return review(asset)

        with patch.dict(worker.PHOTO_STEPS, {"review": step}):
            two_visits(rows, "review", "a photo's step")
            expect(tried == [row.aggregate_id for row in rows], "each tried once, in order")
            expect(loop.pass_once() is False and len(tried) == 6, "none is tried again at once")
            later(worker.WAKE_SECONDS)
            expect(loop.pass_once() is False and tried[6:] == tried[:5], "then the five again")
            failing.clear()
            later(worker.WAKE_SECONDS)
            _drain(loop)
        expect(states(rows) == ["delivered"] * 6, "and each settles once its step runs")
        clear(rows)
        _drain(loop)

        # The settlement's own statement fails, on a connection that goes on working.
        def refuse(held: set[Any]) -> Any:
            def intercept(execute: Any, sql: str, params: Any, many: bool, context: Any) -> Any:
                if sql.startswith('UPDATE "glow_persistence_outboxevent"') and held & set(params):
                    return execute("SELECT 1/0", None, False, context)
                return execute(sql, params, many, context)

            return connection.execute_wrapper(intercept)

        rows = photo_wakes()
        with refuse({row.id for row in rows[:5]}):
            two_visits(rows, "review", "a photo's settlement")
        clear(rows)
        _drain(loop)
        rows = policy_wakes(broken=False)
        with refuse({row.id for row in rows[:5]}):
            two_visits(rows, "policy", "a policy's settlement")
        clear(rows)
        rows = policy_wakes(broken=True)
        two_visits(rows, "policy", "a policy's lookup")
        clear(rows)

        # What ends the lane's turn, and what ends the pass: no later wake is tried in either.
        rows = photo_wakes()

        def lose_the_session(asset: UUID) -> Any:
            drop_connection()
            return OutboxEvent.objects.count()

        for what, broken, ending in (
            ("a lost session", lose_the_session, None),
            ("a foreign database", identity.ForeignDatabase, identity.ForeignDatabase),
            ("a busy lock", connections.WorkerBusy, connections.WorkerBusy),
        ):
            begun: list[UUID] = []

            def ends(asset: UUID, how: Any = broken, seen: list[UUID] = begun) -> Any:
                seen.append(asset)
                if isinstance(how, type):
                    raise how()
                return how(asset)

            ended: Any = None
            with patch.dict(worker.PHOTO_STEPS, {"review": ends}):
                try:
                    loop.pass_once()
                except (
                    worker.SessionLost,
                    identity.ForeignDatabase,
                    connections.WorkerBusy,
                ) as raised:
                    ended = type(raised)
            expect(ended is ending, f"{what}: {'ends the pass' if ending else 'the pass goes on'}")
            expect(len(begun) == 1, f"{what}: no later wake was tried")
        expect(states(rows) == waiting, "and every wake is still pending")
        later(worker.WAKE_SECONDS)
        _drain(loop)
        expect(states(rows) == ["delivered"] * 6, "the next passes take them all")
        clear(rows)
        _drain(loop)
    return (
        "five failing steps, settlements and lookups, a sixth wake served; a lost session ended its"
        " lane's turn, a foreign database and a busy lock the pass"
    )


@case("lanes.neither_failed_nor_new_wakes_hold_the_other", "D12")
def wakes_share_a_lane(ctx: ComposedContext) -> str:
    """DM-116, BC1, on the real queue, with a second of the worker's clock for each step and each
    pause. Behind eighty wakes that always fail, more than a minute can try, a healthy one
    settles; and while five new ones fail at each pass, an older one settles after its minute."""
    from functools import partial
    from unittest.mock import patch

    from glow_persistence.models import OutboxEvent
    from glow_profiles.tx import Result
    from glow_server import connections, registry, worker

    failing: set[UUID] = set()
    tried: list[UUID] = []
    spent = [0]

    def wakes(count: int, *, fail: bool) -> list[Any]:
        rows = [_wake(registry.PROFILE, "media_uploaded") for _ in range(count)]
        if fail:
            failing.update(row.aggregate_id for row in rows)
        return rows

    with connections.single_worker(), _minutes_pass() as later:

        def second() -> None:
            later(1)
            spent[0] += 1

        def step(asset: UUID) -> Any:
            second()
            tried.append(asset)
            if asset in failing:
                raise RuntimeError
            return Result("no_change")

        def settles_within(row: Any, seconds: int, arriving: int, what: str) -> int:
            spent[0] = 0
            while OutboxEvent.objects.get(pk=row.id).state != "delivered":
                expect(spent[0] < seconds, what)
                wakes(arriving, fail=True)
                loop._lane("review", partial(loop._wakes, "review"))
                second()
            return spent[0]

        loop = worker.Worker(threading.Event())
        _drain(loop)
        with patch.dict(worker.PHOTO_STEPS, {"review": step}):
            wakes(80, fail=True)
            (healthy,) = wakes(1, fail=False)
            behind = settles_within(healthy, 300, 0, "a healthy wake behind eighty that fail")
            expect(tried.count(healthy.aggregate_id) == 1, "it was tried once, and settled")
            expect(max(map(tried.count, failing)) > 1, "and failed ones had come back by then")
            OutboxEvent.objects.filter(event_type="media_uploaded", state="pending").delete()
            # A worker of its own, which holds none of the eighty.
            loop = worker.Worker(threading.Event())
            (older,) = wakes(1, fail=True)
            loop._lane("review", partial(loop._wakes, "review"))
            expect(tried[-1] == older.aggregate_id, "the older one failed once")
            failing.discard(older.aggregate_id)
            among = settles_within(older, 90, 5, "an older wake among new ones that fail")
            expect(among >= worker.WAKE_SECONDS - 5, "and not before its minute")
        OutboxEvent.objects.filter(event_type="media_uploaded", state="pending").delete()
        _drain(loop)
    return (
        f"behind eighty failed wakes after {behind} s; among five new ones a pass after {among} s"
    )


@case("lanes.a_steps_lost_session_ends_its_lanes_turn", "D11", "D12")
def session_lost_in_a_step(ctx: ComposedContext) -> str:
    """DM-116, BC2, and DM-117, BD1: PostgreSQL really ends the session inside a step's own
    transaction, so the step answers ``error`` and Django has a new session by then. The wake is
    pending, and the later lanes run in the same pass; in the next one the wake still waits; after
    its minute it settles, its step done once. **The lock:** where another worker takes it as a
    photo's step loses its session, the pass ends, and no later lane runs."""
    from unittest.mock import patch

    from django.db import connection
    from glow_persistence.models import BirthInput, MediaAsset, OutboxEvent
    from glow_server import connections, registry, samples, worker

    from glow_ordering_proof.chat_support import connection_dropped_at, drop_connection
    from glow_ordering_proof.discovery_cases import _Worker

    _clear_limits()
    profiles = ctx.profiles
    unread = next(key for key, owner in registry.OWNERS.items() if owner == "settle")

    def state_of(row: Any) -> str:
        return str(OutboxEvent.objects.get(pk=row.id).state)

    def birth() -> tuple[Any, Callable[[], str]]:
        _, revision = _born(ctx)
        return revision.id, lambda: str(BirthInput.objects.get(pk=revision.id).state)

    def photo() -> tuple[Any, Callable[[], str]]:
        owner = profiles.member()
        profiles.accept_onboarding(owner)
        asset = profiles.uploaded_photo(owner)
        return asset, lambda: str(MediaAsset.objects.get(pk=asset).state)

    with connections.single_worker(), _minutes_pass() as later:
        loop = worker.Worker(threading.Event())
        _drain(loop)
        for lane in (*worker.PHOTO_STEPS, "chart"):
            loop.due[lane] = float("inf")
        for what, made, kind, marker, before, after in (
            ("the chart's reading", birth, "birth_input_submitted", "SHARE", "pending", "resolved"),
            (
                *("the chart's accepting", birth, "birth_input_submitted"),
                *("NO KEY UPDATE", "pending", "resolved"),
            ),
            ("a photo's", photo, "media_uploaded", "NO KEY UPDATE", "quarantined", "approved"),
        ):
            aggregate, state = made()
            wake = OutboxEvent.objects.get(event_type=kind, aggregate_id=aggregate)
            behind = _wake(*unread)
            with connection_dropped_at(f" FOR {marker}") as dropped:
                try:
                    loop.pass_once()
                except worker.SessionLost:
                    raise CaseFailed(f"{what} transaction: a lost session ended the pass") from None
            expect(dropped == [1], f"{what} transaction lost its session")
            expect(state_of(wake) == "pending", f"{what} transaction: the wake is pending")
            expect(state() == before, f"{what} transaction: nothing was committed")
            expect(state_of(behind) == "delivered", f"{what} transaction: a later lane ran")
            loop.pass_once()
            expect(state_of(wake) == "pending", f"{what} transaction: the wake waits its minute")
            later(worker.WAKE_SECONDS)
            _drain(loop)
            expect(
                (state_of(wake), state()) == ("delivered", after),
                f"{what} transaction: then its step runs, and it settles",
            )

        # Another worker takes the lock as a photo's step loses its session, in the provider's call.
        asset, state = photo()
        wake = OutboxEvent.objects.get(event_type="media_uploaded", aggregate_id=asset)
        behind = _wake(*unread)
        acquired, finish = threading.Event(), threading.Event()

        def takeover() -> bool:
            with connections.single_worker():
                connections.confirm_worker()
                acquired.set()
                finish.wait(15)
                return True

        rival, processing = _Worker(takeover), samples.media_ports().processing
        process = processing.process

        def taken(*given: Any) -> Any:
            drop_connection()
            rival.start()
            acquired.wait(10)
            return process(*given)

        ended = False
        try:
            with patch.object(processing, "process", side_effect=taken) as called:
                try:
                    loop.pass_once()
                except connections.WorkerBusy:
                    ended = True
                    expect(connection.connection is None, "the refused replacement is closed")
            # Read by a thread of its own: this one's connections would ask for the lock.
            reader = _Worker(lambda: (state_of(wake), state_of(behind), state())).start()
            expect(reader.done(10), "the rows are read while the rival has the lock")
        finally:
            finish.set()
        expect(called.call_count == 1 and acquired.is_set(), "the rival took the lock in the call")
        expect(rival.done(10) and rival.result is True, "and had it until the pass was over")
        expect(ended, "another worker's lock ended the pass")
        expect(
            reader.result == ("pending", "pending", "quarantined"),
            "the wake is pending, no later lane ran, and nothing was committed",
        )
        later(worker.WAKE_SECONDS)
        _drain(loop)
        expect(
            (state_of(wake), state_of(behind), state()) == ("delivered", "delivered", "approved"),
            "with the lock again, each has its turn",
        )
    profiles.hold_media()
    return (
        "a session ended in the chart's two transactions and in a photo's; the later lanes ran, and"
        " each wake was tried again; with the lock taken by another worker, none did"
    )


@case("lanes.slow_photo_calls_leave_the_later_lanes_their_turn", "D11", "D12")
def slow_photo_calls(ctx: ComposedContext) -> str:
    """DM-117, BD1 (F2): three photos whose provider takes longer than a session may stay idle in a
    transaction, so PostgreSQL ends the worker's own session in each real ``media.review``. The
    limit is a second for this case alone, and a call takes two. In one pass a photo's wake and
    then a photo of its state sweep lose their sessions, and a later lane's event is settled."""
    import dataclasses
    import time
    from datetime import timedelta
    from unittest.mock import patch

    from django.utils import timezone
    from glow_persistence.models import MediaAsset, OutboxEvent
    from glow_profiles import media
    from glow_server import connections, registry, samples, worker

    _clear_limits()
    profiles = ctx.profiles
    ordinary = connections.WORKER
    with connections.single_worker():
        _drain(worker.Worker(threading.Event()))
    owner = profiles.member()
    profiles.accept_onboarding(owner)
    keys = {str(profiles.uploaded_photo(owner)) for _ in range(3)}
    # Old enough for the state sweep, as test data.
    MediaAsset.objects.filter(pk__in=keys).update(updated_at=timezone.now() - timedelta(minutes=2))
    unread = next(key for key, lane in registry.OWNERS.items() if lane == "settle")
    behind = _wake(*unread)

    def wakes() -> list[str]:
        rows = OutboxEvent.objects.filter(aggregate_id__in=keys, event_type="media_uploaded")
        return list(rows.values_list("state", flat=True))

    def photos() -> set[str]:
        return set(MediaAsset.objects.filter(pk__in=keys).values_list("state", flat=True))

    processing, awaiting = samples.media_ports().processing, media.awaiting_step
    process = processing.process
    swept: list[set[str]] = []

    def slowly(*given: Any) -> Any:
        time.sleep(2)
        return process(*given)

    def asked(lane: str, **given: Any) -> list[str]:
        page: list[str] = awaiting(lane, **given)
        if lane == "review":
            swept.append(set(page))
        return page

    short = dataclasses.replace(ordinary, idle_in_transaction_ms=1_000)
    with patch.object(connections, "WORKER", short), connections.single_worker():
        loop = worker.Worker(threading.Event())
        expect(_timeouts()[2] == 1_000, "the worker's session has the case's limit")
        with (
            patch.object(processing, "process", side_effect=slowly) as called,
            patch.object(media, "awaiting_step", asked),
            patch.object(
                worker.diagnostics, "warning", side_effect=worker.diagnostics.warning
            ) as said,
        ):
            try:
                loop.pass_once()
            except worker.SessionLost:
                raise CaseFailed("a slow photo's lost session ended the pass") from None
        expect(called.call_count == 2, "one call by a wake, and one by the photos' own sweep")
        expect(swept == [keys], "the photos' own sweep was asked, once, and found the three")
        expect(
            [(call.args[0], call.kwargs["lane"]) for call in said.call_args_list]
            == [("step_failed", "review"), *[("lane_failed", "review")] * 2],
            "each call lost its session, which ended that turn alone",
        )
        expect(photos() == {"quarantined"}, "nothing of the slow steps was committed")
        expect(wakes() == ["pending"] * 3, "each photo's wake is still pending")
        behind.refresh_from_db()
        expect(behind.state == "delivered", "a later lane's event was settled in the same pass")
    expect(connections.WORKER is ordinary, "the limit is put back")
    with connections.single_worker():
        expect(_timeouts()[2] == ordinary.idle_in_transaction_ms, "for the next session too")
        _drain(worker.Worker(threading.Event()))
    expect(
        photos() == {"approved"} and wakes() == ["delivered"] * 3,
        "once the calls are quick again, all three pass",
    )
    profiles.hold_media()
    return "two real reviews lost their sessions in one pass, and the settlement had its turn in it"


@case("lanes.a_reordered_photo_is_still_asked_about", "D12")
def reordered_recheck(ctx: ComposedContext) -> str:
    """R6: a member changes the order of two unchecked photos before every page of the recheck's
    sweep, so neither row is ever a minute old, and both are still asked about each time the pages
    come round. The other three states keep their minute."""
    from datetime import timedelta
    from unittest.mock import patch

    from django.utils import timezone
    from glow_domain import media as md
    from glow_persistence.models import MediaAsset, OutboxEvent
    from glow_profiles import media
    from glow_server import connections, samples, worker

    from glow_ordering_proof.profile_support import MEDIA

    _clear_limits()
    profiles = ctx.profiles
    owner = profiles.member()
    profiles.accept_onboarding(owner)
    ports = samples.media_ports()

    def command(action: str, **fields: Any) -> None:
        reply = profiles.command(owner, MEDIA, profiles.media_intent(owner, action, **fields))
        expect(reply.status == 200, f"{action}: done")

    with connections.single_worker():
        loop = worker.Worker(threading.Event())
        profiles.photo_check(False)
        order = [profiles.uploaded_photo(owner) for _ in range(2)]
        _drain(loop)
        expect(set(order) <= set(media.awaiting_recheck()), "two photos approved unchecked")
        asked: list[str] = []

        def undecided(asset: UUID, variant: Any) -> Any:
            asked.append(str(asset))
            return md.CheckDecision("undecided")

        with patch.object(ports.check, "decide", side_effect=undecided):
            profiles.photo_check(True)
            _drain(loop)
            rounds = -(-len(media.awaiting_recheck()) // worker.PHOTO_PAGE)
            for turn in range(2):
                asked.clear()
                for _ in range(rounds):
                    order.reverse()
                    command("reorder", ordered=order)
                    loop.due.pop("recheck")
                    loop.pass_once()
                expect(set(order) <= set(asked), f"round {turn + 1}: both were asked about")
            # The other three: young, and so left to their events; a minute old, and so found.
            now = timezone.now()
            waiting, removed = profiles.uploaded_photo(owner), profiles.uploaded_photo(owner)
            _drain(loop)
            command("remove", asset_id=removed)
            fresh = profiles.uploaded_photo(owner)
            for lane, key in (("review", fresh), ("check", waiting), ("purge", removed)):
                for before, found in ((now, False), (now + timedelta(hours=1), True)):
                    page = media.awaiting_step(lane, after=None, before=before, limit=1000)
                    expect((key in page) is found, f"{lane}: found only once old enough")
        with patch.object(ports.check, "decide", return_value=md.CheckDecision("approve")):
            for _ in range(rounds + 1):
                loop.due.pop("recheck", None)
                loop.pass_once()
        expect(not set(order) & set(media.awaiting_recheck()), "and checked, once it answers")
        profiles.photo_check(False)
        _drain(loop)
        expect(not MediaAsset.objects.filter(pk=fresh, state="quarantined").exists(), "drained")
        expect(not OutboxEvent.objects.filter(aggregate_id=fresh, state="pending").exists(), "all")
    return f"two photos reordered before each of {2 * rounds} pages, and asked about in each round"


# =============================================================================================
# AC1's two commands (SV5 C2; D14)
# =============================================================================================


@contextmanager
def _serving(ctx: ComposedContext, pages: Any) -> Iterator[tuple[Any, dict[str, Any]]]:
    """``composed-serve`` as a process of its own, and its one ready line. Stopped by ``SIGTERM``
    at the block's end, if it still runs; whatever it printed joins the suite's scans."""
    import json
    import signal
    import subprocess
    import sys
    import tempfile

    from glow_ordering_proof.composed_support import START_SECONDS, STOP_SECONDS

    with tempfile.TemporaryFile("w+", encoding="utf-8") as log:
        process = subprocess.Popen(
            [sys.executable, "-m", "glow_ordering_proof", "composed-serve", "--pages", str(pages)],
            cwd=PROOF_ROOT,
            env=server_environ(DJANGO_SETTINGS_MODULE=COMPOSED_SETTINGS),
            stdout=subprocess.PIPE,
            stderr=log,
            text=True,
        )
        assert process.stdout is not None
        try:
            ready, _, _ = select.select([process.stdout], [], [], START_SECONDS)
            expect(bool(ready), "the command answers in time")
            line = process.stdout.readline()
            ctx.process_output.append(line)
            said = json.loads(line) if line.startswith("{") else {}
            expect(said.get("event") == "composed_serving", "it says that it serves, and where")
            yield process, said
        finally:
            if process.poll() is None:
                process.send_signal(signal.SIGTERM)
            try:
                rest, _ = process.communicate(timeout=STOP_SECONDS)
            except subprocess.TimeoutExpired:
                process.kill()
                rest, _ = process.communicate(timeout=STOP_SECONDS)
            log.seek(0)
            ctx.process_output.extend((rest, log.read()))


def _command(ctx: ComposedContext, *arguments: str, **changes: str | None) -> tuple[int, str, str]:
    """One proof command run to its end: its status, its standard output and its standard error."""
    import subprocess
    import sys

    changes.setdefault("DJANGO_SETTINGS_MODULE", COMPOSED_SETTINGS)
    done = subprocess.run(
        [sys.executable, "-m", "glow_ordering_proof", *arguments],
        cwd=PROOF_ROOT,
        env=server_environ(**changes),
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    return done.returncode, done.stdout, done.stderr


@case("serve.one_origin_and_the_mailed_code", "D14")
def serve_one_origin(ctx: ComposedContext) -> str:
    """AC1's two commands as real processes, over a page of the case's own. One address answers the
    page and the API; the second command reads the code, which verifies the sign-up; the worker in
    the first resolves the new member's chart. Both ports are on loopback only, nothing outside the
    directory is served, the code is in no output but the second command's, and it stops cleanly."""
    import json
    import tempfile
    from pathlib import Path

    from glow_ordering_proof.composed_support import HttpDevice
    from glow_ordering_proof.profile_support import BIRTH, CONSENT

    profiles = ctx.profiles
    with the_worker():
        # Its own samples start empty, so nothing of this process's may wait for it.
        _until(lambda: _undone() == 0, "what earlier cases left is done")
    outside = f"synthetic-{uuid4().hex}"
    profiles.values.add(outside)
    with tempfile.TemporaryDirectory() as scratch:
        kept, pages = Path(scratch) / "kept.txt", Path(scratch) / "pages"
        kept.write_text(outside, encoding="ascii")
        # Files where API paths are, which must never be answered.
        for name, text in (
            ("index.html", "<!doctype html><title>the page</title>"),
            ("app/main.js", "export {};"),
            ("health/live", "a file"),
            ("api/v1/consent", "a file"),
            ("_allauth/app/v1/config", "a file"),
        ):
            (pages / name).parent.mkdir(parents=True, exist_ok=True)
            (pages / name).write_text(text, encoding="ascii")
        (pages / "out.txt").symlink_to(kept)
        (pages / "out").symlink_to(Path(scratch))
        (pages / "in.html").symlink_to(pages / "index.html")
        with _serving(ctx, pages) as (process, said):
            port, code_port = int(said["port"]), int(said["code_port"])
            expect(port != code_port, "two ports")
            client = HttpClient(port)
            for path, kind in (
                ("/", "text/html"),
                ("/index.html?a=b", "text/html"),
                ("/in.html", "text/html"),
                ("/app/main.js", "text/javascript"),
            ):
                page = client.get(path)
                expect(page.status_code == 200, f"{path}: served")
                expect(page.get("Content-Type") == kind, f"{path}: as what it is")
            expect(client.get("/health/live").json() == {"status": "alive"}, "the API, not a file")
            expect(client.get("/health/ready").json() == {"status": "ready"}, "and it is ready")
            expect(client.get(CONSENT).status_code == 401, "the slices' routes")
            expect("data" in (client.get("/_allauth/app/v1/config").json() or {}), "and allauth's")
            for path in (
                "/../kept.txt",
                "/%2e%2e/kept.txt",
                "/app/../../kept.txt",
                "/app/..%2f..%2fkept.txt",
                "/out.txt",
                "/out/kept.txt",
                "/app",
                "/app/",
                "/app/./main.js",
                "/app//main.js",
                "/nothing.js",
            ):
                refused = client.get(path)
                _error(refused, 404, "not_found", path)
                expect(outside.encode() not in refused.content, f"{path}: nothing from outside")
            listeners = {
                (int(fields[1].split(":")[1], 16), fields[1].split(":")[0])
                for table in (Path("/proc/net/tcp"), Path("/proc/net/tcp6"))
                if table.exists()  # a kernel may have no IPv6
                for line in table.read_text().splitlines()[1:]
                if (fields := line.split())[3] == "0A"
            }
            expect(
                {pair for pair in listeners if pair[0] in (port, code_port)}
                == {(port, "0100007F"), (code_port, "0100007F")},
                "each listens on IPv4 loopback only",
            )
            # A member of the page's, by the page's origin and the second command.
            device = HttpDevice(profiles.ledger, port)
            identity = profiles.identity
            email, password = identity.email(), identity.password()
            asked = ("composed-code", "--port", str(code_port), "--address")
            status, printed, errors = _command(ctx, *asked, email)
            expect((status, printed) == (1, ""), "no code before a sign-up")
            expect(json.loads(errors)["code"] == "no_code", "and it says so")
            expect(identity.sign_up(device, email, password).status == 401, "the sign-up")
            status, printed, errors = _command(ctx, *asked, email.upper())
            code = printed.strip()
            profiles.ledger.add(code)
            expect((status, printed, errors) == (0, code + "\n", ""), "the code, and nothing else")
            expect(identity.verify(device, code).status == 200, "which verifies the sign-up")
            user_id, account_id = identity.ids(email)
            member = Member(email, password, user_id, account_id, device)
            born = profiles.adult_date()
            profiles.accept_onboarding(member)
            profiles.data(profiles.adult(member, born), "own_age_state", "the adult check")
            profiles.data(profiles.birth_input(member, born), "birth_input", "the birth details")
            _until(
                lambda: profiles.get(member, BIRTH, "birth_input")["resolution"] == "resolved",
                "the worker beside the server resolved the chart",
            )
            _mapping(ctx, member)
            # The code's port speaks no HTTP: a page's request there is closed unanswered.
            import http.client

            for method, body in (("GET", None), ("POST", f"code {email}\n")):
                connection = http.client.HTTPConnection("127.0.0.1", code_port, timeout=10)
                try:
                    connection.request(method, "/", body=body)
                    connection.getresponse()
                except http.client.HTTPException, ConnectionError:
                    pass
                else:
                    raise CaseFailed("the code's port answered a page's request")
                finally:
                    connection.close()
            expect(process.poll() is None, "it still serves")
        expect(process.returncode == 0, "SIGTERM: exit status 0")
    log = [line for line in ctx.process_output[-1].splitlines() if line.strip()]
    expect(ctx.process_output[-2] == "", "it printed its one line on standard output")
    expect(
        all('"event"' in line and line.startswith("{") for line in log), "events only in the log"
    )
    for value, what in ((code, "the code"), (email, "the address"), (outside, "the file")):
        expect(not any(value in line for line in log), f"{what} is in no log line")
    with the_worker():
        _until(lambda: _undone() == 0, "what it left is done")
    return "a page, the API and a sign-up on one origin; the code by the second port; a clean stop"


@case("serve.each_refusal_is_one_fixed_code", "D14")
def serve_refusals(ctx: ComposedContext) -> str:
    """Each command refuses every settings module but the composed suite's, and each wrong start,
    with one fixed code on one line, and exit status 78."""
    import json
    import tempfile

    with tempfile.TemporaryDirectory() as pages:
        serve = ("composed-serve", "--pages", pages)
        code = ("composed-code", "--port", str(ctx.server.port), "--address", "a@example.invalid")
        cases: list[tuple[tuple[str, ...], dict[str, str | None], str]] = [
            (command, {"DJANGO_SETTINGS_MODULE": module}, "settings_unsupported")
            for command in (serve, code)
            for module in ("glow_server.settings", "glow_ordering_proof.chat_settings", None)
        ]
        cases += [
            (("composed-serve", "--pages", f"{pages}/none"), {}, "pages_unreadable"),
            (serve, {"GLOW_ENV": "staging"}, "configuration_refused"),
            (serve, {"GLOW_DATABASE_NAME": ctx.decoy_database}, "database_not_ready"),
            ((*serve, "--port", str(ctx.server.port)), {}, "port_unavailable"),
            ((*code[:-1], "two words"), {}, "address_invalid"),
            (("composed-code", "--port", "9", *code[3:]), {}, "server_unreachable"),
            # The server's own port answers, but not as the code's.
            (code, {}, "server_unreachable"),
        ]
        for command, changes, wanted in cases:
            status, printed, errors = _command(ctx, *command, **changes)
            ctx.process_output.extend((printed, errors))
            expect(status == 78, f"{command[0]}, {wanted}: exit 78")
            expect(
                json.loads(printed) == {"event": "proof_refused", "code": wanted},
                f"{command[0]}: the one fixed code, {wanted}",
            )
            expect(pages not in printed + errors, "no path is printed")
            expect("Traceback" not in errors, "nor a traceback")
    return f"{len(cases)} wrong starts of the two commands, each refused with its one fixed code"


# =============================================================================================
# The chart step (SV5 C2; D12)
# =============================================================================================


def _born(ctx: ComposedContext) -> tuple[Member, Any]:
    """A member with a birth input to resolve, through the routes, and that revision."""
    from glow_persistence.models import BirthInput

    profiles = ctx.profiles
    member, born = profiles.member(), profiles.adult_date()
    profiles.accept_onboarding(member)
    profiles.data(profiles.adult(member, born), "own_age_state", "the adult check")
    profiles.data(profiles.birth_input(member, born), "birth_input", "the birth details")
    return member, BirthInput.objects.get(account_id=member.account_id)


def _mapping(ctx: ComposedContext, member: Member) -> Any:
    """The account's mapping. What it holds joins the member values: none of it may be output."""
    from glow_persistence.models import EngineIdentity

    row = EngineIdentity.objects.filter(account_id=member.account_id).first()
    if row is not None and row.engine_reference is not None:
        for value in (row.engine_reference, row.engine_version, row.contract_version):
            ctx.profiles.values.add(value)
    return row


def _birth_events(revision: Any) -> list[str]:
    from glow_persistence.models import OutboxEvent

    return list(
        OutboxEvent.objects.filter(
            event_type="birth_input_submitted", aggregate_id=revision.id
        ).values_list("state", flat=True)
    )


@case("chart.the_worker_resolves_and_the_profile_shows", "D12")
def chart_resolves(ctx: ComposedContext) -> str:
    """The birth details, sent as the app sends them, with no time zone; the event; the worker's
    step; and the profile visible, with nobody's edit after it. A correction then demotes it until
    the worker has resolved the new revision, on the same mapping row."""
    from glow_persistence.models import BirthInput, OutboxEvent
    from glow_profiles import media
    from glow_server import connections, worker

    from glow_ordering_proof.profile_support import PROFILE

    _clear_limits()
    profiles = ctx.profiles
    member = profiles.member()
    born = profiles.adult_date()
    profiles.accept_onboarding(member)
    profiles.data(profiles.adult(member, born), "own_age_state", "the adult check")
    profiles.data(profiles.profile(member), "own_profile", "the profile")
    for name, values in (("gender", ["woman"]), ("looking_for", [ROMANCE, "long-term"])):
        profiles.data(profiles.field(member, name, values), "own_profile_fields", name)
    profiles.data(profiles.area(member, NEW_YORK), "own_area", "the area")
    asset = profiles.uploaded_photo(member)

    def shown() -> tuple[str, str]:
        found = BirthInput.objects.filter(account_id=member.account_id).order_by("-version")
        state = found.values_list("state", flat=True).first()
        return profiles.get(member, PROFILE, "own_profile")["visibility"], str(state)

    with connections.single_worker():
        loop = worker.Worker(threading.Event())
        _drain(loop)
        expect(asset in media.approved_ids(UUID(str(member.account_id))), "the photo is approved")
        profiles.data(profiles.birth_input(member, born), "birth_input", "the birth details")
        first = BirthInput.objects.get(account_id=member.account_id)
        expect(first.timezone_name is None, "no time zone, as the app sends it")
        expect(shown() == ("incomplete", "pending"), "the chart is missing")
        _drain(loop)
        expect(shown() == ("visible", "resolved"), "the step met the last requirement")
        expect(_birth_events(first) == ["delivered"], "and its event is settled")
        row = _mapping(ctx, member)
        expect((row.birth_input_id, row.version) == (first.id, 1), "one mapping, of the revision")
        completed = OutboxEvent.objects.filter(
            event_type="profile_completed",
            aggregate_id=profiles.get(member, PROFILE, "own_profile")["profile_id"],
        )
        expect(completed.count() == 1, "told once, by the recompute")
        reply = profiles.birth_input(member, born, local_time="05:06:07", precision="approximate")
        profiles.data(reply, "birth_input", "a corrected time, only approximate")
        expect(shown() == ("incomplete", "pending"), "a new revision demotes")
        second = BirthInput.objects.get(account_id=member.account_id, version=2)
        expect(_mapping(ctx, member).state == "pending", "and clears the mapping")
        _drain(loop)
        expect(shown() == ("visible", "resolved"), "resolved again")
        again = _mapping(ctx, member)
        expect((again.id, again.birth_input_id) == (row.id, second.id), "the same row, moved on")
        expect(again.version == 3, "by the correction and by the step")
        before = (again.version, completed.count())
        _wake("glow-profiles-1", "birth_input_submitted", aggregate=first.id)
        _wake("glow-profiles-1", "birth_input_submitted", aggregate=second.id)
        _drain(loop)
        expect((_mapping(ctx, member).version, completed.count()) == before, "a repeat: nothing")
    return "resolved by its event with no time zone, visible by the recompute; a correction too"


@case("chart.each_answer_and_the_sweep", "D12")
def chart_answers(ctx: ComposedContext) -> str:
    """What each answer leaves: the two final ones their state, and every other one, an answer of
    another input and a failure a ``pending`` input with its event settled, for the sweep. The
    sweep asks again under the same key, goes on past a page that stays pending, and leaves out
    what the step would only refuse."""
    from dataclasses import replace
    from datetime import timedelta
    from unittest.mock import patch

    from django.utils import timezone
    from glow_domain.identity import AccountId
    from glow_domain.provider_contracts import (
        ChartResolution,
        ChartResolutionState,
        ExpectedProviderFailure,
        FailureCode,
    )
    from glow_persistence.models import BirthInput
    from glow_server import connections, samples, worker

    resolver = samples.chart_resolver()
    real = resolver.resolve
    states = ChartResolutionState
    others = [
        states.PENDING,
        states.UNAVAILABLE,
        states.STALE,
        states.CONSENT_REQUIRED,
        FailureCode.OUTAGE,
        "another input's",
    ]

    def answering(told: dict[str, Any], asked: list[tuple[str, str]]) -> Any:
        def resolve(given: Any, version: str, key: str) -> Any:
            asked.append((given.account_id.value, key))
            answer = told.get(given.account_id.value)
            if answer is None:
                return real(given, version, key)
            if isinstance(answer, FailureCode):
                raise ExpectedProviderFailure(answer)
            whole = real(given, version, f"{key}:test")
            if isinstance(answer, str):
                return replace(
                    whole,
                    account_id=AccountId("another"),
                    mapping=None,
                    state=states("unsupported"),
                )
            return ChartResolution(whole.account_id, version, answer, whole.provenance)

        return patch.object(resolver, "resolve", side_effect=resolve)

    def state(revision: Any) -> str:
        return str(BirthInput.objects.get(pk=revision.id).state)

    def age(*revisions: Any) -> None:
        old = timezone.now() - timedelta(minutes=2)
        BirthInput.objects.filter(pk__in=[row.id for row in revisions]).update(updated_at=old)

    _clear_limits()
    with connections.single_worker():
        loop = worker.Worker(threading.Event())
        _drain(loop)
        loop.due["chart"] = float("inf")
        for final in (states.AMBIGUOUS, states.UNSUPPORTED):
            member, revision = _born(ctx)
            with answering({str(member.account_id): final}, []):
                _drain(loop)
            expect(state(revision) == final.value, f"{final.value}: written")
            expect(_birth_events(revision) == ["delivered"], f"{final.value}: its event settled")
            expect(_mapping(ctx, member) is None, f"{final.value}: no mapping")
        # Six that stay pending: more than a page, which must go on past the first five.
        waiting = []
        for index in range(len(others)):
            if index == 3:
                _clear_limits()
            waiting.append(_born(ctx))
        told = {str(m.account_id): how for (m, _), how in zip(waiting, others, strict=True)}
        rows = [revision for _, revision in waiting]
        asked: list[tuple[str, str]] = []
        with answering(told, asked):
            _drain(loop)
            expect(len(asked) == 6, "each asked about once, by its event")
            for (member, revision), how in zip(waiting, others, strict=True):
                expect(state(revision) == "pending", f"{how}: the input stays pending")
                expect(_birth_events(revision) == ["delivered"], f"{how}: its event is settled")
                expect(_mapping(ctx, member) is None, f"{how}: no mapping")
            first = set(asked)
            expect({key for _, key in first} == {str(r.id) for r in rows}, "by its own key")
            asked.clear()
            loop.due.pop("chart")
            _drain(loop)
            expect(not asked, "younger than the bound: left to its event")
            age(*rows)
            for _ in range(2):
                loop.due.pop("chart")
                _drain(loop)
            expect(set(asked) == first, "two visits reach all six, under the same keys")
            # What the step would only refuse is not asked for: the owner of one is suspended, one
            # is replaced by a later revision and one's consent is withdrawn.
            from glow_chat.contact import OrmContactPersistence

            (gone, _), (moved, old), (withdrawn, _) = waiting[:3]
            chat = OrmContactPersistence(provider="fixture")
            expect(chat.suspend(gone.account_id).outcome == "applied", "one owner is suspended")
            reply = ctx.profiles.birth_input(moved, ctx.profiles.adult_date())
            ctx.profiles.data(reply, "birth_input", "one is corrected")
            _drain(loop)
            expect(ctx.profiles.withdraw_onboarding(withdrawn).status == 200, "one withdraws")
            later = BirthInput.objects.get(account_id=moved.account_id, version=2)
            age(*rows, later)
            asked.clear()
            for _ in range(3):
                loop.due.pop("chart")
                _drain(loop)
            left = {str(r.id) for r in rows[3:]} | {str(later.id)}
            expect({key for _, key in asked} == left, "the sweep leaves the other three out")
            expect(state(old) == "pending", "the replaced revision stays as it was")
        loop.due.pop("chart")
        _drain(loop)
        expect([state(r) for r in rows[3:]] == ["resolved"] * 3, "resolved once it answers")
        expect(state(later) == "resolved", "and the later revision")
        for member, _ in waiting:
            _mapping(ctx, member)
        expect(not BirthInput.objects.filter(state="unavailable").exists(), "never unavailable")
    return "two final answers, six that leave the input to the sweep; three kinds left out"


@case("chart.checked_again_under_the_locks", "D12")
def chart_checked_again(ctx: ComposedContext) -> str:
    """The provider is asked outside any transaction, so a member's own write and staff's go
    through during the call; and what they changed is seen under the locks. Nothing is written for
    an account no longer active, a revision replaced or settled meanwhile, or a consent withdrawn.
    A connection that died during the call is replaced, and the answer still accepted."""
    from unittest.mock import patch

    from django.db import connection
    from glow_chat.contact import OrmContactPersistence
    from glow_persistence.models import BirthInput, EngineIdentity
    from glow_profiles import chart
    from glow_server import connections, samples, worker

    from glow_ordering_proof.chat_support import drop_connection

    resolver = samples.chart_resolver()
    real = resolver.resolve
    profiles = ctx.profiles
    chat = OrmContactPersistence(provider="fixture")

    def suspended(member: Member, revision: Any) -> None:
        expect(chat.suspend(member.account_id).outcome == "applied", "suspended in the call")

    def replaced(member: Member, revision: Any) -> None:
        reply = profiles.birth_input(member, profiles.adult_date())
        profiles.data(reply, "birth_input", "corrected in the call")

    def settled(member: Member, revision: Any) -> None:
        # Another worker's answer, accepted first: a stand-in with a memory of its own.
        from glow_domain.chart_fixtures import FixtureSyntheticChartResolver

        other = FixtureSyntheticChartResolver("test")
        expect(chart.resolve_chart(revision.id, resolver=other).outcome == "applied", "first")

    def withdrawn(member: Member, revision: Any) -> None:
        expect(profiles.withdraw_onboarding(member).status == 200, "withdrawn in the call")

    def dropped(member: Member, revision: Any) -> None:
        drop_connection()

    _clear_limits()
    refused = {
        suspended: "account_not_active",
        replaced: "not_the_current_revision",
        settled: "not_pending",
        withdrawn: "onboarding_consent_required",
    }
    with connections.single_worker():
        _drain(worker.Worker(threading.Event()))
        for during in (*refused, dropped):
            member, revision = _born(ctx)
            inside: list[bool] = []

            def resolve(
                given: Any,
                version: str,
                key: str,
                now: Any = during,
                who: Any = member,
                what: Any = revision,
                seen: list[bool] = inside,
            ) -> Any:
                seen.append(connection.in_atomic_block)
                now(who, what)
                return real(given, version, key)

            with patch.object(resolver, "resolve", side_effect=resolve):
                done = chart.resolve_chart(revision.id)
            what = during.__name__
            expect(inside == [False], f"{what}: asked once, outside any transaction")
            row = _mapping(ctx, member)
            state = BirthInput.objects.get(pk=revision.id).state
            if during is dropped:
                expect((done.outcome, state) == ("applied", "resolved"), f"{what}: accepted")
                continue
            expect((done.outcome, done.reason) == ("refused", refused[during]), f"{what}: refused")
            if during is settled:
                expect((state, row.version) == ("resolved", 1), f"{what}: the first one's stays")
            else:
                expect((state, row) == ("pending", None), f"{what}: nothing is written")
        # And before the call: nothing is asked, or read out of the database, for any of them.
        with patch.object(resolver, "resolve", side_effect=real) as asked:
            for during, reason in refused.items():
                member, revision = _born(ctx)
                during(member, revision)
                expect(chart.resolve_chart(revision.id).reason == reason, f"{reason}: first")
            expect(not asked.called, "the port is not called")
        _drain(worker.Worker(threading.Event()))
        for reference in EngineIdentity.objects.exclude(engine_reference=None):
            profiles.values.add(reference.engine_reference)
    return "four changes during the call and before it: each refused, nothing written; a drop, not"


@case("chart.another_revisions_answer_is_not_accepted", "D12")
def chart_another_revision(ctx: ComposedContext) -> str:
    """DM-116, C8: an answer for the right member, resolved and well formed, that names another
    revision than the one asked about, a later one and then an earlier one. Nothing is written: no
    mapping, no profile shown, the input ``pending``; and the sweep asks again. What the answer said
    is held for the suite's scans all the same (C9)."""
    from dataclasses import replace
    from datetime import timedelta
    from unittest.mock import patch

    from django.utils import timezone
    from glow_domain.provider_contracts import ChartResolution, ChartResolutionState
    from glow_persistence.models import BirthInput
    from glow_server import connections, samples, worker

    from glow_ordering_proof.composed_support import answer_values, hold_accounts
    from glow_ordering_proof.profile_support import PROFILE

    _clear_limits()
    profiles, resolver = ctx.profiles, samples.chart_resolver()
    real = resolver.resolve
    member, revision = _born(ctx)
    born = profiles.adult_date()
    profiles.data(profiles.profile(member), "own_profile", "the profile")
    for name, given in (("gender", ["woman"]), ("looking_for", [ROMANCE, "long-term"])):
        profiles.data(profiles.field(member, name, given), "own_profile_fields", name)
    profiles.data(profiles.area(member, NEW_YORK), "own_area", "the area")
    profiles.uploaded_photo(member)

    def shown() -> str:
        return str(profiles.get(member, PROFILE, "own_profile")["visibility"])

    with connections.single_worker():
        loop = worker.Worker(threading.Event())
        loop.due["chart"] = float("inf")
        for step, what in ((1, "a later revision's"), (-1, "an earlier revision's")):
            asked: list[str] = []
            answers: list[Any] = []

            def resolve(
                given: Any,
                version: str,
                key: str,
                keys: list[str] = asked,
                told: list[Any] = answers,
                other: int = step,
            ) -> Any:
                keys.append(key)
                whole = real(given, version, key)
                named = str(int(version) + other)
                mapping = replace(whole.mapping, birth_input_version=named)
                resolved = ChartResolutionState.RESOLVED
                told.append(
                    ChartResolution(whole.account_id, named, resolved, whole.provenance, mapping)
                )
                return told[-1]

            with patch.object(resolver, "resolve", side_effect=resolve):
                for visit in ("its event", "the sweep"):
                    if visit == "the sweep":
                        old = timezone.now() - timedelta(minutes=2)
                        BirthInput.objects.filter(pk=revision.id).update(updated_at=old)
                        loop.due.pop("chart")
                    _drain(loop)
                    found = f"{what}, {visit}"
                    revision.refresh_from_db()
                    expect(revision.state == "pending", f"{found}: the input stays pending")
                    expect(shown() == "incomplete", f"{found}: the profile does not show")
                    expect(profiles.missing(member) == ["chart"], f"{found}: for its chart alone")
                    row = _mapping(ctx, member)
                    expect(
                        row is None or (row.state, row.birth_input_id) == ("pending", revision.id),
                        f"{found}: no chart is mapped",
                    )
            expect(asked == [str(revision.id)] * 2, f"{what}: asked twice, under one key")
            expect(_birth_events(revision) == ["delivered"], f"{what}: its event is settled")
            for value in answer_values(answers[0]):
                expect(profiles.values.found_in(f"<{value}>") >= 1, f"{what}: what it said is held")
            # The right answer, and then a correction, so that there is an earlier revision.
            loop.due.pop("chart")
            BirthInput.objects.filter(pk=revision.id).update(
                updated_at=timezone.now() - timedelta(minutes=2)
            )
            _drain(loop)
            expect(shown() == "visible", f"{what}: the revision's own answer is accepted")
            if step == 1:
                profiles.data(profiles.birth_input(member, born), "birth_input", "a correction")
                revision = BirthInput.objects.get(account_id=member.account_id, version=2)
    hold_accounts(profiles.values)
    expect(profiles.values.found_in(f"<{member.account_id}>") == 1, "and so is the account's name")
    profiles.hold_media()
    return "an answer for a later and for an earlier revision, by the event and the sweep: no write"


@case("chart.a_birth_text_the_port_reads_as_blank_is_refused", "D12")
def birth_text_blank(ctx: ComposedContext) -> str:
    """DM-116, C1: U+001C to U+001F are text to the contract and blank to the chart port, so an
    input of them alone was stored and never asked about. Each, alone and between spaces, as the
    place, the time zone's name and its provenance: refused, and nothing is stored."""
    from glow_persistence.models import (
        BirthInput,
        EngineIdentity,
        IdempotencyRecord,
        OutboxEvent,
    )

    from glow_ordering_proof.profile_support import BIRTH

    _clear_limits()
    profiles = ctx.profiles
    member, born = profiles.member(), profiles.adult_date()
    profiles.accept_onboarding(member)
    profiles.data(profiles.adult(member, born), "own_age_state", "the adult check")

    def rows() -> list[int]:
        counts = [
            model.objects.filter(account_id=member.account_id).count()
            for model in (BirthInput, EngineIdentity)
        ]
        kept = IdempotencyRecord.objects.filter(actor_id=member.account_id).count()
        return [*counts, kept, OutboxEvent.objects.count()]

    before, refused = rows(), 0
    zone = {"timezone_name": "UTC", "timezone_provenance": "synthetic"}
    for code in range(0x1C, 0x20):
        for blank in (chr(code), f" {chr(code)} "):
            for name in ("place_label", "timezone_name", "timezone_provenance"):
                body = profiles.birth_body(member, born, expected=0)
                body["input"].update({**zone, name: blank})
                reply = profiles.command(member, BIRTH, body)
                what = f"U+{code:04X} as the {name}"
                profiles.refused(reply, 400, "invalid_request", what)
                expect(rows() == before, f"{what}: nothing is stored")
                refused += 1
    expect(profiles.call(member, "GET", BIRTH).status == 404, "there is no birth input to read")
    body = profiles.birth_body(member, born, expected=0)
    body["input"].update(zone, place_label="Synthetic\x1cPlace")
    stored = profiles.data(profiles.command(member, BIRTH, body), "birth_input", "a text with one")
    expect(stored["version"] == 1, "one inside a text is no blank, and it is the first revision")
    with the_worker():
        _until(lambda: _birth_events_of(member) == ["delivered"], "and the port takes it")
    revision = BirthInput.objects.get(account_id=member.account_id)
    expect(revision.state == "resolved", "which resolves")
    _mapping(ctx, member)
    return (
        f"{refused} inputs of the four characters refused, nothing stored; text with one accepted"
    )


def _birth_events_of(member: Member) -> list[str]:
    from glow_persistence.models import BirthInput

    return _birth_events(BirthInput.objects.get(account_id=member.account_id))


# =============================================================================================
# The change limits (SV2-L, its brief's D3, D4 and D6; OD-64): its acceptance checks 2 and 10, as
# "SV2-L <n>"; and SV2-L2's (OD-103), its 11, as "SV2-L2 <n>"
# =============================================================================================


def _through(ctx: ComposedContext, member: Member, server: LoopbackServer) -> Member:
    """The member, calling another server with the sign-in they have."""
    device = HttpDevice(ctx.profiles.ledger, server.port)
    device.access = member.device.access
    return Member(member.email, member.password, member.user_id, member.account_id, device)


def _so_many_wait(count: int) -> bool:
    """Whether so many connections of this database wait for a lock now."""
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT count(*) FROM pg_catalog.pg_stat_activity"
            " WHERE datname = current_database() AND wait_event_type = 'Lock'"
        )
        return int(cursor.fetchone()[0]) == count


@case("limits.two_commands_at_once_take_one_change", "SV2-L 2")
def limits_at_once(ctx: ComposedContext) -> str:
    """Two commands of one member at the same moment, with one change left. Each goes over HTTP to a
    server of its own, and so on a connection of its own, and another connection holds the account's
    row until both wait for it. First two choices of a gender, then a date at the eligibility step
    beside another in the birth input. One passes; the other is answered 429 ``rate_limited``, never
    retryable, and stores nothing."""
    from functools import partial

    from glow_persistence.models import BirthInput, IdempotencyRecord, ProfileChange

    from glow_ordering_proof.profile_support import ADULT, BIRTH, FIELDS

    _clear_limits()
    profiles = ctx.profiles
    row = "SELECT id FROM glow_persistence_appaccount WHERE id = %s FOR NO KEY UPDATE"

    def counted(member: Member, limited: str) -> int:
        changes = ProfileChange.objects.filter(account_id=member.account_id, field=limited)
        return int(changes.count())

    def one_of_two(member: Member, commands: list[tuple[str, dict[str, Any]]], what: str) -> None:
        """The first is sent, then the second once the first waits, and both are let go once both
        do, so the first is the one that passes."""
        replies: dict[int, Reply] = {}

        def send(index: int) -> None:
            path, body = commands[index]
            replies[index] = profiles.command(_through(ctx, member, servers[index]), path, body)

        threads = [
            threading.Thread(target=send, args=(index,), name=f"composed-limits-{index}")
            for index in range(2)
        ]
        # The longest request the loader allows, so that no slow runner's wait ends by itself.
        with configured(30), holding((row, [member.account_id])):
            for waiting, thread in enumerate(threads, start=1):
                thread.start()
                _until(partial(_so_many_wait, waiting), f"{what}: each waits for the account's row")
        for thread in threads:
            thread.join(timeout=30)
        expect(sorted(replies) == [0, 1], f"{what}: both are answered")
        expect(replies[0].status == 200, f"{what}: the first passes")
        profiles.refused(replies[1], 429, "rate_limited", f"{what}: the second")
        answer = replies[1].body or {}
        expect(
            sorted(answer) == ERROR_KEYS and answer["retryable"] is False,
            f"{what}: the fixed body, never retryable",
        )
        keys = [body["meta"]["idempotency_key"] for _, body in commands]
        records = IdempotencyRecord.objects.filter(actor_id=member.account_id, key__in=keys)
        expect(list(records.values_list("key", flat=True)) == keys[:1], f"{what}: one is recorded")
        # Sent again: the first is a replay, and the second is refused as before, by JSON that says
        # nothing of when: the app reads that from the limits' own read.
        path, body = commands[0]
        expect(profiles.command(member, path, body).status == 200, f"{what}: the first, replayed")
        path, body = commands[1]
        again = profiles.command(member, path, body)
        profiles.refused(again, 429, "rate_limited", f"{what}: the second, again")
        sent = profiles.headers[-1].lower()
        expect(
            "content-type: application/json" in sent and "retry-after" not in sent,
            f"{what}: JSON, with no Retry-After",
        )

    servers = [LoopbackServer().start() for _ in range(2)]
    try:
        member = profiles.member()
        profiles.accept_onboarding(member)
        profiles.data(profiles.profile(member), "own_profile", "the profile")
        for chosen in ("woman", "man"):
            profiles.data(
                profiles.field(member, "gender", [chosen]), "own_profile_fields", "a gender"
            )
        expect(profiles.limits(member)["gender"]["changes_left"] == 1, "one change is left")
        version = profiles.get(member, FIELDS, "own_profile_fields")["gender"]["version"]
        policy = profiles.catalog(member)["policy_version"]
        # The second expects the version the first leaves, so that the limit alone can refuse it.
        choices = [
            (
                FIELDS,
                {
                    "operation": "profile_field",
                    "meta": profiles.meta(version + index),
                    "policy_version": policy,
                    "field": "gender",
                    "value_ids": [chosen],
                    "own_words": None,
                    "shown": False,
                },
            )
            for index, chosen in enumerate(("non-binary", "woman"))
        ]
        one_of_two(member, choices, "two choices")
        expect(counted(member, "gender") == 2, "the last change was taken once")
        own = profiles.get(member, FIELDS, "own_profile_fields")["gender"]
        expect(own["value_ids"] == ["non-binary"], "the first command's value is held")
        left = profiles.limits(member)["gender"]
        expect(
            left["changes_left"] == 0 and left["next_change_at"] is not None,
            "the member's read says none is left, and when one is",
        )
        # The date: each writer expects the version of its own record, which the other's leaves.
        born, _ = _born(ctx)
        eligibility, chart = (profiles.adult_date(years) for years in (31, 32))
        profiles.values.add(eligibility)
        checked = {
            "operation": "adult_check",
            "meta": profiles.meta(profiles.get(born, ADULT, "own_age_state")["version"]),
            "birth_date": eligibility,
        }
        entered = profiles.birth_body(born, chart)
        expect(
            profiles.limits(born)["birth_date"] == {"corrections_left": 1}, "one correction is left"
        )
        one_of_two(born, [(ADULT, checked), (BIRTH, entered)], "two dates")
        expect(counted(born, "birth_date") == 1, "the correction was taken once")
        expect(
            profiles.get(born, ADULT, "own_age_state")["birth_date"] == eligibility,
            "the first command's date is held",
        )
        expect(
            BirthInput.objects.filter(account_id=born.account_id).count() == 1,
            "no revision holds the other",
        )
        expect(
            profiles.limits(born)["birth_date"] == {"corrections_left": 0},
            "the member's read says none is left",
        )
    finally:
        for server in servers:
            server.stop()
    return "of two choices, and of two dates, one passes; the other is 429 with nothing stored"


@case("limits.the_same_birth_details_ask_for_no_chart", "SV2-L2 11")
def limits_the_same_details(ctx: ComposedContext) -> str:
    """The birth details, sent over HTTP in six saves, with the worker's own step run four times
    among them and the calls of the chart's port counted: one for each version. The same details
    again, while the chart is asked for and once it is held, ask nothing, by the event or by the
    sweep, and the mapping stays. A correction asks once more. A save that the limit refuses asks
    nothing."""
    from datetime import timedelta
    from unittest.mock import patch

    from django.utils import timezone
    from glow_persistence.models import BirthInput
    from glow_server import connections, samples, worker

    from glow_ordering_proof.profile_support import BIRTH

    _clear_limits()
    profiles = ctx.profiles
    resolver = samples.chart_resolver()
    real, asked = resolver.resolve, []

    def counting(given: Any, version: str, key: str) -> Any:
        asked.append((given.account_id.value, version, key))
        return real(given, version, key)

    def sent(member: Member, **changed: str) -> Reply:
        """The details held, as their owner reads them, with what is changed."""
        held = profiles.get(member, BIRTH, "birth_input")
        for value in changed.values():
            profiles.values.add(value)
        body = {
            "operation": "birth_input",
            "meta": profiles.meta(held["version"]),
            "input": {**held["input"], **changed},
        }
        return profiles.command(member, BIRTH, body)

    with connections.single_worker(), patch.object(resolver, "resolve", side_effect=counting):
        loop = worker.Worker(threading.Event())
        _drain(loop)
        member, first = _born(ctx)

        def calls() -> list[tuple[str, str]]:
            """The worker's turn, its sweep of older inputs included, and this member's calls."""
            BirthInput.objects.filter(account_id=member.account_id).update(
                updated_at=timezone.now() - timedelta(minutes=2)
            )
            loop.due.pop("chart", None)
            _drain(loop)
            whose = str(member.account_id)
            return [(version, key) for account, version, key in asked if account == whose]

        def standing() -> tuple[Any, ...]:
            row = _mapping(ctx, member)
            revisions = BirthInput.objects.filter(account_id=member.account_id).order_by("version")
            return (
                [(str(one.pk), one.state, _birth_events(one)) for one in revisions],
                None if row is None else (row.state, row.version, row.birth_input_id),
            )

        before = standing()
        again = profiles.data(sent(member), "birth_input", "the same, while a chart is asked for")
        expect(
            (again["version"], again["resolution"]) == (1, "pending") and standing() == before,
            "no version and no event",
        )
        once = [("1", str(first.pk))]
        expect(calls() == once, "the port is asked once, for the one version")
        held = standing()
        expect(held[0] == [(str(first.pk), "resolved", ["delivered"])], "and its chart is held")
        again = profiles.data(sent(member), "birth_input", "the same, once a chart is held")
        expect(
            (again["version"], again["resolution"]) == (1, "resolved") and standing() == held,
            "no version, no event, and the mapping as it was",
        )
        expect(calls() == once and standing() == held, "the worker asks nothing for it")
        corrected = profiles.data(
            sent(member, local_time="05:06:07"), "birth_input", "the correction"
        )
        twice = [*once, ("2", corrected["input_id"])]
        expect(calls() == twice, "the port is asked once more, for the second version")
        held = standing()
        profiles.refused(
            sent(member, place_label=f"Synthetic Town {uuid4().hex[:8]}"),
            429,
            "rate_limited",
            "a second correction",
        )
        profiles.data(sent(member), "birth_input", "and the same again, with none left")
        expect(calls() == twice and standing() == held, "neither asks for a chart")
    return "the port is asked once for each version, and for no unchanged or refused save"


def _expired_request_key() -> UUID:
    """HARNESS WRITE: a request key past its time, for a sweep's first step to remove."""
    from datetime import timedelta

    from django.utils import timezone
    from glow_persistence.models import IdempotencyRecord

    made = IdempotencyRecord.objects.create(
        actor_id=uuid4(),
        operation="test-data",
        key=f"test-data-{uuid4().hex}",
        request_digest="0" * 64,
        result_ref=uuid4(),
        result_version=1,
        outcome_code="committed",
        state="completed",
        expires_at=timezone.now() - timedelta(hours=1),
    )
    return UUID(str(made.pk))


@case("retention.counted_changes_go_by_the_setting_in_force", "SV2-L 10")
def counted_changes(ctx: ComposedContext) -> str:
    """The sweep's step for the counted changes, in the command as an operator runs it and in the
    worker's lane. Once the review's days are over a row loses its digest, and once its field's
    window is over too it goes; a marked one waits 180 days. Everything else stays as it was: a
    younger row, a birth date's, and what each member's read says. The setting in force decides; a
    broken one fails the step alone. 500 rows a run, the oldest first; a held row is skipped.

    The rows are test data, each as a writer leaves one, at the age the case needs."""
    import copy
    import io
    from datetime import timedelta

    from django.core.management import CommandError, call_command
    from django.utils import timezone
    from glow_domain import profile_settings as ps
    from glow_persistence.models import IdempotencyRecord, ProfileChange, SettingVersion
    from glow_profiles import settings_store
    from glow_server import connections, worker

    _clear_limits()
    profiles = ctx.profiles
    member, _ = _born(ctx)
    changes = ProfileChange.objects.filter(account_id=member.account_id)
    now = timezone.now()

    def aged(limited: str, days: int, **more: Any) -> UUID:
        digest = None if limited == "birth_date" else uuid4().hex + uuid4().hex
        if digest is not None:
            profiles.values.add(digest)
        made = ProfileChange.objects.create(
            account_id=member.account_id,
            field=limited,
            changed_at=now - timedelta(days=days),
            left_digest=digest,
            **more,
        )
        return UUID(str(made.id))

    def table() -> dict[UUID, dict[str, Any]]:
        return {row["id"]: row for row in changes.values()}

    def taken(swept: dict[str, int]) -> tuple[int, int]:
        return swept["changes_removed"], swept["digests_cleared"]

    def due() -> tuple[list[UUID], list[UUID], list[UUID]]:
        """New rows, at the launch setting (30 days, and 90 for the review): what goes, what loses
        its digest, and what stays as it is."""
        marked = {"returned": True, "marked": True}
        return (
            [
                aged("gender", 91),
                aged("orientation", 91, returned=True),
                aged("relationship_status", 91, counts=False),
                aged("gender", 181, **marked),
            ],
            [aged("gender", 91, **marked), aged("orientation", 179, **marked)],
            [
                aged("gender", 89),
                aged("orientation", 31),
                aged("relationship_status", 89, **marked),
                aged("birth_date", 400),
                aged("birth_date", 400, counts=False),
            ],
        )

    def kept_its_word(
        before: dict[UUID, dict[str, Any]], rows: tuple[list[UUID], list[UUID], list[UUID]]
    ) -> bool:
        """Whether, since ``before``, the first rows went, the second lost their digest alone, and
        every other is as it was."""
        gone, cleared, _ = rows
        wanted = {key: row for key, row in before.items() if key not in gone}
        after = table()
        for key in cleared:
            row = after.get(key, {})
            if row.get("version") != 2 or row.get("updated_at") == before[key]["updated_at"]:
                return False
            wanted[key] = {
                **before[key],
                "left_digest": None,
                "version": 2,
                "updated_at": row["updated_at"],
            }
        return after == wanted

    # 1. The command, at the launch setting.
    rows = due()
    before, said = table(), profiles.limits(member)
    expect(said["birth_date"] == {"corrections_left": 0}, "a correction of 400 days ago counts")
    swept = _swept()
    expect(
        taken(swept) == (4, 2) and swept["steps_unknown"] == 0, f"four go, two lose it ({swept})"
    )
    expect(kept_its_word(before, rows), "those, and nothing else of the table")
    expect(profiles.limits(member) == said, "what the member's read says is what it said")
    expect(taken(_swept()) == (0, 0), "a second run finds nothing")

    # 2. The worker's lane, at its first pass and again once its hour is over. A broken setting
    # there: the step fails alone, and the loop goes on.
    launch = settings_store.read_unlocked(ps.CHANGE_LIMITS)
    version = SettingVersion.objects.filter(name=ps.CHANGE_LIMITS, number=launch.number)

    with connections.single_worker(), _minutes_pass() as later:
        rows = due()
        before = table()
        loop = worker.Worker(threading.Event())
        _drain(loop)
        expect(kept_its_word(before, rows), "the worker's first pass sweeps them too")
        rows = due()
        before = table()
        _drain(loop)
        expect(table() == before, "and not again within its hour")
        later(worker.RETENTION_SECONDS + 1)
        key = _expired_request_key()
        version.update(name="test-data.moved")  # HARNESS WRITE: the setting's version is missing
        try:
            _drain(loop)
        finally:
            SettingVersion.objects.filter(name="test-data.moved").update(name=ps.CHANGE_LIMITS)
        expect(table() == before, "with its setting broken the step takes nothing")
        expect(
            not IdempotencyRecord.objects.filter(pk=key).exists(),
            "and the lane's other steps ran",
        )
        later(worker.RETENTION_SECONDS + 1)
        _drain(loop)
        expect(kept_its_word(before, rows), "the same worker's next turn takes them")

    # 3. The command with the setting broken: the counts are printed, and it ends with its code.
    rows, key = due(), _expired_request_key()
    before = table()
    printed, ended = io.StringIO(), ""
    version.update(name="test-data.moved")  # HARNESS WRITE, as above
    try:
        call_command("retention_sweeps", stdout=printed)
    except CommandError as error:
        ended = str(error)
    finally:
        SettingVersion.objects.filter(name="test-data.moved").update(name=ps.CHANGE_LIMITS)
    swept = _counts(printed.getvalue())
    expect(
        ended == "retention_incomplete" and swept["steps_unknown"] == 1 and taken(swept) == (0, 0),
        f"one step failed, and the command says so ({swept})",
    )
    expect(
        table() == before and not IdempotencyRecord.objects.filter(pk=key).exists(),
        "it took nothing, and the others did",
    )
    expect(taken(_swept()) == (4, 2) and kept_its_word(before, rows), "the next run goes on")

    # 4. A longer window, published: a row stays while it can still count, without its digest.
    content = copy.deepcopy(launch.content)
    content["fields"]["gender"]["days"], content["fields"]["orientation"]["days"] = 120, 365
    try:
        expect(profiles.publish(ps.CHANGE_LIMITS, content).outcome == "applied", "a longer window")
        marked = {"returned": True, "marked": True}
        rows = (
            [aged("gender", 121), aged("relationship_status", 91), aged("gender", 181, **marked)],
            [aged("gender", 119), aged("orientation", 364), aged("orientation", 364, **marked)],
            [],
        )
        before = table()
        expect(taken(_swept()) == (3, 3), "each row by its own field's window")
        expect(kept_its_word(before, rows), "and nothing else")
    finally:
        restored = profiles.publish(ps.CHANGE_LIMITS, launch.content)
    expect(restored.outcome == "applied", "the launch setting again")
    expect(taken(_swept()) == (3, 0), "by which those three are past every use")

    # 5. 500 rows a run, the oldest first; one that another transaction holds is left.
    oldest = aged("gender", 500)
    ProfileChange.objects.bulk_create(
        [
            ProfileChange(
                account_id=member.account_id,
                field="gender",
                changed_at=now - timedelta(days=200, seconds=index),
            )
            for index in range(501)
        ]
    )
    held = "SELECT id FROM glow_persistence_profilechange WHERE id = %s FOR NO KEY UPDATE"
    old = changes.filter(field="gender", changed_at__lt=now - timedelta(days=199))
    others = {row["id"]: row for row in changes.exclude(pk__in=old.values("pk")).values()}
    with holding((held, [oldest])):
        swept = _swept()
    expect(taken(swept) == (500, 0), f"500 in one run ({swept})")
    expect(
        sorted(old.values_list("changed_at", flat=True))
        == [now - timedelta(days=500), now - timedelta(days=200)],
        "the held row is left, and the youngest of the others",
    )
    expect(taken(_swept()) == (2, 0), "the next run takes both")
    expect(table() == others, "and what is left is as it was")
    return "each row by its field's window and the review's days, in the command and in the lane"


@case("retention.the_step_and_a_publication_wait_for_each_other", "SV2-L 10")
def step_and_publication(ctx: ComposedContext) -> str:
    """The step for the counted changes beside a publication that lengthens every window (DM-120),
    on real connections, each wait seen in the database. First the step holds the setting, just
    before its statement: the publication that arrives then waits for it, and the rows go by the
    numbers in force. Then the publication is begun: the step waits, and goes by the new numbers.
    Last, one that outlasts the worker's lock timeout: the step fails alone and takes no row.

    The rows are test data, as in the case before it."""
    import copy
    from datetime import timedelta

    from django.db import connection
    from django.utils import timezone
    from glow_domain import profile_settings as ps
    from glow_domain.chat import TransactionProbe
    from glow_persistence.models import IdempotencyRecord, ProfileChange
    from glow_profiles import settings_store
    from glow_server import retention
    from glow_server.connections import WORKER, connecting_as

    from glow_ordering_proof.concurrency import Hold, PidSlot, Worker
    from glow_ordering_proof.observe import observe_lock_wait
    from glow_ordering_proof.profile_support import STAFF

    _clear_limits()
    profiles = ctx.profiles
    member, _ = _born(ctx)
    changes = ProfileChange.objects.filter(account_id=member.account_id)
    launch = settings_store.read_unlocked(ps.CHANGE_LIMITS)
    longer = copy.deepcopy(launch.content)
    longer["review"]["days"] = 120
    for limit in longer["fields"].values():
        limit["days"] = 120

    def due() -> dict[Any, dict[str, Any]]:
        """Two changes 100 days old, in the table: by the launch setting one goes and the marked
        one loses its digest, and by the longer one both stay whole."""
        for limited, marked in (("gender", False), ("orientation", True)):
            digest = uuid4().hex + uuid4().hex
            profiles.values.add(digest)
            ProfileChange.objects.create(
                account_id=member.account_id,
                field=limited,
                changed_at=timezone.now() - timedelta(days=100),
                left_digest=digest,
                returned=marked,
                marked=marked,
            )
        return table()

    def table() -> dict[Any, dict[str, Any]]:
        return {row["id"]: row for row in changes.values()}

    def number() -> int:
        return int(settings_store.read_unlocked(ps.CHANGE_LIMITS).number)

    def publish(content: Any, probe: Any = None) -> Any:
        """On the worker's timeouts too, so that its own never end a publication the case holds."""
        with connecting_as(WORKER):
            return settings_store.publish(
                ps.CHANGE_LIMITS,
                content,
                staff_subject=STAFF,
                reason="SV2-L-proof",
                request_id=uuid4(),
                probe=probe,
            )

    def sweep(slot: PidSlot | None = None, hold: Hold | None = None) -> Any:
        """One run on the worker's timeouts. ``slot`` is told its connection's process. ``hold``
        stops it as it sends the step's one statement, whatever it took before that."""

        def watched(execute: Any, sql: Any, parameters: Any, many: Any, context: Any) -> Any:
            if slot is not None and slot.pid is None:
                slot.set(int(context["connection"].connection.info.backend_pid))
            if hold is not None and sql == retention.CHANGES:
                hold.point()
            return execute(sql, parameters, many, context)

        with connecting_as(WORKER), connection.execute_wrapper(watched):
            return retention.run_retention()

    def took(swept: Any) -> tuple[int, int, int]:
        return swept.changes_removed, swept.digests_cleared, swept.steps_unknown

    waits = []
    stepper, publisher = Worker("sv2l-step"), Worker("sv2l-publication")
    hold = Hold()
    try:
        # 1. The step first.
        due()
        slot, arriver = PidSlot(), PidSlot()
        stepping = stepper.submit(lambda: sweep(slot, hold))
        expect(hold.wait_held(), "the step is about to send its statement")
        begun = TransactionProbe(on_begin=arriver.set)
        publishing = publisher.submit(lambda: publish(longer, begun))
        wait = observe_lock_wait(arriver.wait(), holder_pid=slot.wait(), finished=publishing.done)
        expect(wait.observed, "the publication waits for the step")
        waits.append(wait)
        expect(number() == launch.number, "the setting the step read is still in force")
        hold.release.set()
        swept = stepping.result(timeout=30)
        expect(
            took(swept) == (1, 1, 0),
            "one goes and one loses its digest, by the setting in force",
        )
        expect(publishing.result(timeout=30).outcome == "applied", "and then it is published")
        expect(number() == launch.number + 1, "the longer windows are in force")
        # 2. The publication first. The launch setting again, then the longer one, held.
        expect(publish(launch.content).outcome == "applied", "the launch setting again")
        before = due()
        hold, holder, slot = Hold(), PidSlot(), PidSlot()
        probe = TransactionProbe(on_begin=holder.set, before_commit=hold.point)
        publishing = publisher.submit(lambda: publish(longer, probe))
        expect(hold.wait_held(), "a publication is written and not committed")
        stepping = stepper.submit(lambda: sweep(slot))
        wait = observe_lock_wait(slot.wait(), holder_pid=holder.wait(), finished=stepping.done)
        expect(wait.observed, "the step waits for the publication")
        waits.append(wait)
        hold.release.set()
        expect(publishing.result(timeout=30).outcome == "applied", "it is published")
        swept = stepping.result(timeout=30)
        expect(
            took(swept) == (0, 0, 0),
            "the step goes by the new numbers, and takes nothing",
        )
        expect(table() == before, "both rows are whole")
        # 3. A publication that outlasts the lock timeout, from the longer setting to the launch
        # one, by which both rows are past their use.
        key = _expired_request_key()
        hold, holder, slot = Hold(), PidSlot(), PidSlot()
        probe = TransactionProbe(on_begin=holder.set, before_commit=hold.point)
        publishing = publisher.submit(lambda: publish(launch.content, probe))
        expect(hold.wait_held(), "another is begun")
        stepping = stepper.submit(lambda: sweep(slot))
        wait = observe_lock_wait(slot.wait(), holder_pid=holder.wait(), finished=stepping.done)
        expect(wait.observed, "the step waits for it")
        waits.append(wait)
        swept = stepping.result(timeout=30)
        expect(not publishing.done(), "and gives up while it is still held")
        expect(
            took(swept) == (0, 0, 1),
            "that step alone fails",
        )
        expect(table() == before, "with no row touched")
        expect(
            not IdempotencyRecord.objects.filter(pk=key).exists(), "and the other steps did theirs"
        )
        hold.release.set()
        expect(publishing.result(timeout=30).outcome == "applied", "the launch setting, last")
        swept = stepper.run(sweep)
        expect(
            took(swept) == (1, 1, 0),
            "the next run goes on",
        )
    finally:
        hold.release.set()
        stepper.close()
        publisher.close()
        if settings_store.read_unlocked(ps.CHANGE_LIMITS).content != launch.content:
            publish(launch.content)
    expect(
        settings_store.read_unlocked(ps.CHANGE_LIMITS).content == launch.content,
        "the launch setting is in force again",
    )
    return "each waits for the other, and no row goes by a setting out of force; " + "; ".join(
        seen.summary() for seen in waits
    )


# =============================================================================================
# Many writers at once (SV5 C2; D14, DM-106)
# =============================================================================================

STORM_SEED = 20261223
STORM_CLIENTS = 8
STORM_MEMBERS = 14
STORM_SECONDS = 45.0
# How long the run may go on for a kind that is still short of its least number (R1; DM-116, BC6),
# or for its pushes (DM-117, F3). The control ends at ``STORM_SECONDS`` at most (N1).
STORM_LIMIT = 180.0
# The least number of accepted pushes.
STORM_PUSHES = 8


def _storm(ctx: ComposedContext, seed: int, *, turned: bool) -> tuple[Any, Any]:
    """One run on members of its own, each with two approved photos, and what it did. ``turned``:
    with the planted control's lock order, and only until its first deadlock, 45 seconds at most;
    there the worker also sends one statement that fails. The statements are watched from before the
    worker's connection opens (C7), and the time is measured from the clients' start."""
    import random
    from concurrent.futures import ThreadPoolExecutor
    from contextlib import nullcontext
    from unittest.mock import patch

    from django.db import connection
    from glow_server import samples, worker

    from glow_ordering_proof.composed_support import (
        Crowd,
        Person,
        Tally,
        deadlocks_counted,
        every_statement_watched,
        locks_held_a_little_longer,
        one_error_of_the_workers,
        one_lock_order_turned_round,
    )

    profiles, chat = ctx.profiles, _chat(ctx)
    transport = samples.push_transport()
    pushed = len(transport.recorded)

    def enough() -> bool:
        return len(_accepted(transport.recorded[pushed:])) >= STORM_PUSHES

    def quickly(seconds: float) -> None:
        threading.Event().wait(0.02)

    def alone(make: Callable[[], Any]) -> Any:
        try:
            return make()
        finally:
            connection.close()

    def arrive() -> Any:
        # Two photos each, so that a reorder and a removal find what they need from the first (R1).
        member, first = _arrive(ctx)
        second = _uploaded(ctx, member)
        _until(lambda: _photo_state(ctx, member, second) == "approved", "a second photo passed")
        return Person(member, [first, second])

    # The members of earlier cases are out of the way: test data, never an application writer.
    ctx.discovery.hide_everyone()
    tally, before = Tally(), deadlocks_counted()
    servers = [LoopbackServer().start() for _ in range(STORM_CLIENTS)]
    try:
        with (
            patch.object(worker, "SWEEP_SECONDS", 1),
            patch.object(worker, "PHOTO_SECONDS", 1),
            patch.object(worker, "CHART_SECONDS", 1),
            patch.object(worker, "RETENTION_SECONDS", 2),
            every_statement_watched(tally, random.Random(seed)),
            one_error_of_the_workers() if turned else nullcontext(),
            the_worker(quickly),
        ):
            with ThreadPoolExecutor(STORM_MEMBERS // 2) as pool:
                people = []
                for _ in range(2):
                    # One network address may sign up only so often.
                    _clear_limits()
                    arrivals = [pool.submit(alone, arrive) for _ in range(STORM_MEMBERS // 2)]
                    people += [arrival.result() for arrival in arrivals]
            _clear_limits()
            for person in people[: STORM_MEMBERS // 2] * 3:
                person.spare.append(str(profiles.identity.sign_in(person.member).access))
            crowd = Crowd(ctx.discovery, chat, people, tally)
            crowd.everyone_listens(ctx.client)
            with (
                locks_held_a_little_longer(tally),
                one_lock_order_turned_round() if turned else nullcontext(),
            ):
                crowd.run(
                    seed=seed,
                    servers=servers,
                    seconds=STORM_SECONDS,
                    limit=STORM_SECONDS if turned else STORM_LIMIT,
                    until_deadlock=turned,
                    enough=enough,
                )
                if not turned:
                    # A deadlock puts an event off for half a minute, so the case says that first.
                    try:
                        _until(lambda: _undone() == 0, "drained")
                    except CaseFailed:
                        tally.left = _undone()
    finally:
        for server in servers:
            server.stop()
    # The worker's connection and the servers' have closed, and with them their counts are in.
    _until(lambda: deadlocks_counted() >= before + _of(tally, "40P01"), "the counts are in")
    tally.deadlocks = deadlocks_counted() - before
    _hold_references(ctx)
    chat.hold_provider_ids()
    profiles.hold_media()
    return crowd, tally


def _accepted(pushes: Any) -> list[str]:
    """The key of each push the transport accepted."""
    return [push.idempotency_key for push in pushes if push.outcome == "accepted"]


def _told(what: str, tally: Any, limit: float) -> None:
    """The run's record, for the log: counts and codes, never a value."""
    from glow_ordering_proof.composed_support import KINDS

    for line in (
        f"{what}, {STORM_CLIENTS} clients, each on a server and a thread of its own,"
        f" {tally.seconds:.1f} s of {STORM_SECONDS:.0f}, and to {limit:.0f} at most",
        "carried through: " + ", ".join(f"{kind} {tally.done[kind]}" for kind in KINDS),
        f"refused: {sum(tally.refused.values())}, {dict(sorted(tally.refused.items()))}",
        f"statements watched: {dict(sorted(tally.watched.items()))}; ended by the database:"
        f" {dict(tally.ended)}",
        f"answers of 500 or more: {dict(tally.failed)}; other errors: {dict(tally.errors)}",
        f"deadlocks, by PostgreSQL's own count: {tally.deadlocks}",
    ):
        print(f"[composed] storm: {line}", flush=True)


def _of(tally: Any, code: str) -> int:
    return sum(count for ended, count in tally.ended.items() if ended.startswith(code))


def _rules_held(tally: Any) -> None:
    """What no run may do, however fast or slow it was."""
    from glow_ordering_proof.composed_support import LOCK_TIMEOUT

    expect(tally.deadlocks == 0 and _of(tally, "40P01") == 0, "no deadlock, by either count")
    waited = _of(tally, LOCK_TIMEOUT)
    expect(not waited, f"no wait for a lock reached its time limit ({LOCK_TIMEOUT}: {waited})")
    expect(not tally.ended, "no statement was ended by a timeout or an error")
    expect(not tally.failed and not tally.errors, "every answer was the server's own, below 500")
    expect(tally.left == 0, f"the worker finished what the run left it ({tally.left} events left)")


def _enough(tally: Any, pushes: int) -> None:
    """Asked last, once every rule has held: a run that did too little shows nothing, and is told
    apart from one that broke a rule (R1)."""
    ended = f"no rule was broken, but the run ended short after {tally.seconds:.0f} s"
    expect(not tally.short(), f"enough of each kind was carried through; {ended}: {tally.short()}")
    expect(
        pushes >= STORM_PUSHES, f"and enough were sent to mean something; {ended}: {pushes} pushes"
    )


@case("storm.every_writer_at_once_and_no_deadlock", "D14", "SV3-P 11")
def storm(ctx: ComposedContext) -> str:
    """DM-106's search, on the composed server and the worker. For 45 seconds, and on to 180 at most
    until each kind has its least number and the pushes theirs, eight clients, each with a server of
    its own, make every kind of write of ``KINDS`` on the same few members, while the worker
    delivers, steps and sweeps. No deadlock, by PostgreSQL's own count and by the end of every
    statement watched, the worker's own among them; no answer of 500 or more; no push accepted
    twice, nor sent to anyone but its recipient."""
    from glow_persistence.models import DeviceRegistration, NotificationLedgerEntry, OutboxEvent
    from glow_server import samples

    from glow_ordering_proof.composed_support import KINDS

    transport, store = samples.push_transport(), samples.token_store()
    pushed = len(transport.recorded)
    given: dict[str, str] = {}
    put = store.put

    def keeping(token: Any) -> Any:
        reference = put(token)
        given[reference.value] = token.reveal()
        return reference

    from unittest.mock import patch

    with patch.object(store, "put", side_effect=keeping):
        crowd, tally = _storm(ctx, STORM_SEED, turned=False)
    _told(f"seed {STORM_SEED}, {len(crowd.people)} members", tally, STORM_LIMIT)
    expect(tally.watched["the worker"] > 0, "the worker's own statements were watched")
    _rules_held(tally)
    pushes = transport.recorded[pushed:]
    accepted = _accepted(pushes)
    expect(len(accepted) == len(set(accepted)), "no push was accepted twice")
    expect(len(accepted) == len(pushes), "nor made twice: no call of the run failed")
    events = {
        str(row["id"]): str(row["payload_ref"])
        for row in OutboxEvent.objects.filter(schema_version="glow-notifications-1").values(
            "id", "payload_ref"
        )
    }
    for push in pushes:
        event, _, _ = push.idempotency_key.partition(":")
        expect(
            crowd.owners.get(given.get(push.reference, "")) == events[event],
            "each push went to a device of the event's one recipient",
        )
    sent = NotificationLedgerEntry.objects.filter(state="sent", event_id__in=events)
    recorded = {f"{row.event_id}:{row.installation_id}" for row in sent}
    expect(set(accepted) <= recorded, "and each is recorded in the ledger as sent")
    held = DeviceRegistration.objects.filter(state="active").exclude(token_secret_ref=None)
    expect(held.exists(), "devices are registered at the end")
    _enough(tally, len(accepted))
    total = sum(tally.done.values())
    return (
        f"{total} writes of {len(KINDS)} kinds carried through in {tally.seconds:.0f} s by"
        f" {STORM_CLIENTS} clients, {sum(tally.refused.values())} refused, {len(accepted)} pushes;"
        f" {tally.watched['the worker']} statements of the worker's own watched; no deadlock, no"
        " statement ended, no push twice or to anyone else"
    )


@case("storm.one_lock_order_turned_round_is_found", "D14")
def storm_control(ctx: ComposedContext) -> str:
    """The planted control: the same run with one lock order turned round, in the proof only, for 45
    seconds at most. It must find at least one deadlock, by both counts, or the run above shows
    nothing. And the one statement of the worker's own that is made to fail must be counted, as the
    worker's (C7)."""
    from glow_ordering_proof.composed_support import PLANTED, PLANTED_CODE

    _, tally = _storm(ctx, STORM_SEED + 1, turned=True)
    _told(f"control, seed {STORM_SEED + 1}, one lock order turned round", tally, STORM_SECONDS)
    own = f"{PLANTED_CODE}: the worker: {PLANTED}"
    expect(tally.ended[own] == 1, "the worker's planted error was counted")
    expect(tally.deadlocks >= 1 and _of(tally, "40P01") >= 1, "the planted order was found")
    return f"found after {tally.seconds:.1f} s and {sum(tally.done.values())} writes"


def run_case(ctx: ComposedContext, entry: Case) -> tuple[bool, str]:
    """One case, begun alone: with the limits of the earlier ones' sign-ups and sign-ins cleared,
    and with every member that they left out of sight (AC3-A's C2), so that whoever this case makes
    is on the first page of whoever they fit."""
    ctx.profiles.identity.case_id = entry.case_id
    _clear_limits()
    ctx.discovery.hide_everyone()
    try:
        return True, entry.run(ctx)
    except CaseFailed as failed:
        return False, f"FAILED: {failed}"
    except Exception as exc:  # noqa: BLE001 - a case's error is its failure, by type only
        return False, f"ERROR: {type(exc).__name__}"


def plan() -> tuple[str, ...]:
    return tuple(entry.case_id for entry in CASES)
