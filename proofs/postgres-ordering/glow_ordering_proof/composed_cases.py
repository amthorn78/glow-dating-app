"""The composed suite's cases (SV5 A2; its brief's D2, D3, D5, D7 and D14).

Each case runs against the composed server itself: its own settings through its own loader, its
own database backend, and its own WSGI application, called over HTTP on a loopback socket.

- **In the suite's process** (``composed_support.LoopbackServer``): what the settings are, health,
  every route, the fixed JSON answers, the log's route names, the database's identity on every
  connection, the shared cache, and the journey.
- **As real processes** (``composed_support.ServerProcess``), started with the interpreter of a
  second environment that holds the server's lock alone: each refusal of the entrypoint, readiness
  on its own database and on another, a sign-in limit spent on one process and found spent on
  another, and a clean stop.

**The journey, and who plays what** (D14; DM-107). Two members sign up, verify by the mailed code,
consent, give their birth details, complete their profiles and photos, discover and like each
other, and match: every step of theirs is a request to the server. The case plays the parties
outside the server, and names each where it does:

- **the phone's mailbox:** the code is read from the sample mail backend's memory;
- **the phone's upload and the photo store:** the object is put in the sample store, and the
  store's completion event is handed to ``record_upload``, which no route or worker takes in yet;
- **the worker, which session C builds:** the case runs the photo steps itself (``review``,
  ``run_check``, with the photo check at its seeded value, off, under which the check approves);
- **the Human Design Engine and the worker's chart step:** the case writes the chart's rows
  itself. Nothing calls HDE.

Every case makes what it needs; none depends on another's members. A case returns a short detail
line, or raises ``CaseFailed``.
"""

from __future__ import annotations

import re
import threading
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any
from uuid import UUID, uuid4

from glow_ordering_proof.composed_support import (
    APP_TABLES,
    HttpAnswer,
    HttpClient,
    LoopbackServer,
    installed_packages,
    locked_packages,
    refused_start,
    running,
    server_environ,
)
from glow_ordering_proof.discovery_support import NEW_YORK, DiscoveryContext
from glow_ordering_proof.identity_support import CaseFailed, Member, expect
from glow_ordering_proof.profile_support import ProfileContext

LOGIN = "/_allauth/app/v1/auth/login"
ERROR_KEYS = ["code", "contract_version", "request_id", "retryable"]
# The pinned number of cases: the suite refuses to run with any other.
CASE_COUNT = 16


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


def _clear_limits() -> None:
    from django.core.cache import cache

    cache.clear()


def _routes_of(patterns: Any, prefix: str = "") -> list[tuple[str, str]]:
    """Every route of a URL list, with its name, includes followed."""
    found: list[tuple[str, str]] = []
    for pattern in patterns:
        if hasattr(pattern, "url_patterns"):
            found += _routes_of(pattern.url_patterns, prefix + str(pattern.pattern))
        else:
            found.append((prefix + str(pattern.pattern), str(pattern.name)))
    return found


def _served_routes() -> list[tuple[str, str]]:
    from django.urls import get_resolver

    return sorted(_routes_of(get_resolver().url_patterns))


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
        found = _routes_of(importlib.import_module(module).urlpatterns)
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
        profiles.field(member, "looking_for", ["long-term"]), "own_profile_fields", "looking for"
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
    # THE CASE PLAYS THE WORKER (session C): the photo's review and check, with the server's own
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


@case("journey.two_members_to_a_match", "D14")
def journey(ctx: ComposedContext) -> str:
    """Two members, from sign-up to a match, with every step of theirs a request to the composed
    server over HTTP; the module's docstring says which parties the case plays."""
    from glow_identity import mail
    from glow_persistence.models import Match
    from glow_profiles import media_fixtures
    from glow_server import samples

    from glow_ordering_proof import interaction_cases

    _clear_limits()
    discovery, profiles = ctx.discovery, ctx.profiles
    profiles.watch_store()
    expect(
        samples.media_ports().storage is media_fixtures.default_storage(),
        "the server's photo ports are over this process's one store",
    )
    sent = len(mail.outbox())
    matches = Match.objects.count()
    steps: list[str] = []
    first, second = _to_visible(ctx, steps), _to_visible(ctx, steps)
    discovery.hold_area(NEW_YORK)
    for member in (first, second):
        discovery.areas[str(member.account_id)] = NEW_YORK
    # Discovery: each is on the other's page.
    for viewer, shown in ((first, second), (second, first)):
        expect(
            discovery.profile_id(shown) in discovery.sees(viewer),
            "each member is on the other's page",
        )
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
    profiles.hold_media()
    codes = len(mail.outbox()) - sent
    expect(codes == 3, "one verification code was mailed for each sign-up")
    return (
        "two members, each by "
        + ", ".join(steps)
        + ", then discovery, a like each and the match, all over HTTP; the case played the"
        " mailbox, the upload and the store's event, the worker's photo steps and the chart"
    )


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
    import shutil
    import tempfile
    from pathlib import Path

    marker = f"synthetic-{uuid4().hex}"
    secrets_dir = os.environ["GLOW_SECRETS_DIR"]
    with tempfile.TemporaryDirectory() as scratch:
        # Copies of the run's secret files, to show what a wrong file does; removed afterwards.
        shared = Path(scratch) / "shared"
        shutil.copytree(secrets_dir, shared)
        shared.chmod(0o700)
        (shared / "GLOW_DATABASE_RUNTIME_SECRET").chmod(0o644)
        missing = Path(scratch) / "missing"
        shutil.copytree(secrets_dir, missing)
        missing.chmod(0o700)
        (missing / "GLOW_JWT_SIGNING_KEY").unlink()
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
                "worker_unimplemented",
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


def run_case(ctx: ComposedContext, entry: Case) -> tuple[bool, str]:
    ctx.profiles.identity.case_id = entry.case_id
    try:
        return True, entry.run(ctx)
    except CaseFailed as failed:
        return False, f"FAILED: {failed}"
    except Exception as exc:  # noqa: BLE001 - a case's error is its failure, by type only
        return False, f"ERROR: {type(exc).__name__}"


def plan() -> tuple[str, ...]:
    return tuple(entry.case_id for entry in CASES)
