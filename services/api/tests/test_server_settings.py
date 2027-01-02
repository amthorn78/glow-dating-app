"""SV5 A2 (its brief's D2, D3 and D7; DM-107's AT13; DM-108's AU3): the composed server's settings
module and URL file, with no database.

Each check runs in a fresh process under ``tests.server_offline_settings``: the server's own
settings, through its own loader, with Django's dummy backend in the engine's place.

- **The settings** take every slice's fragment, the telemetry middleware and logging, and every
  adapter from the loader's table; ``ATOMIC_REQUESTS`` and ``DEBUG`` are off; no setting names the
  environment.
- **The URL file** serves the health routes and each slice's own routes, and nothing else: no
  staff route, and not the served runtime's development recommendations.
- **JSON for every answer:** an address no slice serves, a request Django refuses itself and an
  uncaught error each get a fixed body with no detail; no answer is an HTML page.
- **Telemetry:** a request is named by the URL that matched it, from a closed set, so no path
  parameter is logged; a feature that is off says so once, at the start.
"""

from __future__ import annotations

import hashlib
import unittest
from typing import Any

from glow_server import adapters, loader
from tests.server_support import (
    SecretsDirectory,
    good_environ,
    last_json,
    run_python,
    under_server_settings,
)

SETTINGS = """
import hashlib, json
from django.conf import settings
from django.db import connections
print(json.dumps({
    "atomic": [settings.DATABASES["default"].get("ATOMIC_REQUESTS"),
               connections.settings["default"]["ATOMIC_REQUESTS"]],
    "debug": settings.DEBUG,
    "engine": settings.SERVER_ENGINE,
    "aliases": sorted(settings.DATABASES),
    "lifetime": [settings.DATABASES["default"]["CONN_MAX_AGE"],
                 settings.DATABASES["default"]["CONN_HEALTH_CHECKS"]],
    "frame": settings.is_overridden("X_FRAME_OPTIONS"),
    "password": connections.settings["default"]["PASSWORD"],
    "target": [settings.DATABASES["default"][name] for name in ("HOST", "PORT", "NAME", "USER")],
    "options": settings.DATABASES["default"]["OPTIONS"],
    "installed": list(settings.INSTALLED_APPS),
    "middleware": list(settings.MIDDLEWARE),
    "urlconf": settings.ROOT_URLCONF,
    "wsgi": settings.WSGI_APPLICATION,
    "hosts": list(settings.ALLOWED_HOSTS),
    "mail": settings.EMAIL_BACKEND,
    "caches": settings.CACHES,
    "named": {name: getattr(settings, name, None) for name in NAMES},
    "environment": sorted(n for n in dir(settings) if n.isupper() and "ENV" in n),
    "secret_key": hashlib.sha256(settings.SECRET_KEY.encode()).hexdigest(),
    "signing_key": hashlib.sha256(settings.HEADLESS_JWT_PRIVATE_KEY.encode()).hexdigest(),
    "session": settings.SESSION_ENGINE,
    "logging": sorted(settings.LOGGING["formatters"]),
}))
"""

FACTORY_SETTINGS = (
    "GLOW_CHAT_TEXT_READER",
    "GLOW_NOTIFICATIONS_TOKEN_STORE",
    "GLOW_NOTIFICATIONS_PUSH_TRANSPORT",
    "GLOW_PROFILES_MEDIA_PORTS",
    "GLOW_DISCOVERY_COMPATIBILITY_FIXTURE",
    "GLOW_IDENTITY_CHAT_PROVIDER",
)

ROUTES = """
import importlib, json
from django.urls import get_resolver

def walk(patterns, prefix=""):
    for pattern in patterns:
        if hasattr(pattern, "url_patterns"):
            yield from walk(pattern.url_patterns, prefix + str(pattern.pattern))
        else:
            yield prefix + str(pattern.pattern), pattern.name

def own(module):
    return sorted(walk(importlib.import_module(module).urlpatterns))

from glow_server import urls
print(json.dumps({
    "served": sorted(walk(get_resolver().url_patterns)),
    "slices": {module: own(module) for module in MODULES},
    "health": sorted(walk(urls.health_routes)),
    "names": sorted(urls.ROUTE_NAMES),
    "every_name": sorted(urls._named(urls.urlpatterns)),
    "handlers": [urls.handler400, urls.handler403, urls.handler404, urls.handler500],
}))
"""

SLICE_URL_FILES = (
    "glow_identity.urls",
    "glow_profiles.urls",
    "glow_discovery.urls",
    "glow_discovery.interaction_urls",
    "glow_chat.urls",
    "glow_notifications.urls",
)

ANSWERS = """
import json
from django.test import Client, override_settings
from tests.server_offline_urls import SENTINEL

client = Client(raise_request_exception=False)

def seen(response):
    text = response.content.decode("utf-8", "replace")
    try:
        body = json.loads(text)
    except ValueError:
        body = None
    return {
        "status": response.status_code,
        "type": response.get("Content-Type", ""),
        "body": body,
        "sentinel": SENTINEL in text or SENTINEL in json.dumps(dict(response.items())),
        "html": "<" in text,
        "allow": response.get("Allow"),
        "challenge": response.get("WWW-Authenticate"),
        "cache": response.get("Cache-Control"),
        "own": response.get("X-Its-Own"),
    }

found = {}
with override_settings(ROOT_URLCONF="tests.server_offline_urls"):
    for name, method, path, extra in CASES:
        found[name] = seen(client.generic(method, path, **extra))
print(json.dumps(found))
"""

TELEMETRY = """
import io, json, logging
from django.test import Client, override_settings
from glow_api import telemetry
from glow_api.telemetry import SafeJsonFormatter
from glow_server import start, urls
from tests.server_offline_urls import SENTINEL

stream = io.StringIO()
handler = logging.StreamHandler(stream)
handler.setFormatter(SafeJsonFormatter())
for name in ("glow.telemetry", "django"):
    logging.getLogger(name).addHandler(handler)

first = start.announce()
second = start.announce()
at_start = [json.loads(line) for line in stream.getvalue().splitlines()]
stream.seek(0); stream.truncate()

again = None
try:
    telemetry.declare_routes(set(urls.ROUTE_NAMES) | {"another_route"})
except ValueError as refused:
    again = str(refused)
telemetry.declare_routes(urls.ROUTE_NAMES)

client = Client(raise_request_exception=False)
for method, path in REQUESTS:
    client.generic(method, path)
lines = stream.getvalue()
print(json.dumps({
    "off": [list(first), list(second)],
    "at_start": at_start,
    "again": again,
    "requests": [json.loads(line) for line in lines.splitlines()
                 if '"request_completed"' in line or '"request_failed"' in line],
    "leaked": [value for value in VALUES if value in lines],
    "sentinel": SENTINEL in lines,
    "declared": sorted(telemetry._declared_routes or ()),
}))
"""

ASSET = "0f6b3f0e-7c1d-4a55-9a2e-3b1c5d7e9f10"
PROFILE = "5d2a8c44-91be-4f0a-8c3d-6e7f8091a2b3"


class ServerCase(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = SecretsDirectory()
        self.addCleanup(self.directory.close)

    def environ(self, **changes: str | None) -> dict[str, str]:
        return good_environ(self.directory, **changes)

    def under(self, code: str, **changes: str | None) -> Any:
        return last_json(under_server_settings(code, self.environ(**changes)))


class SettingsTests(ServerCase):
    def test_the_settings_compose_every_fragment_under_the_loader(self) -> None:
        from glow_discovery import conf as discovery
        from glow_identity import conf as identity
        from glow_notifications import conf as notifications
        from glow_profiles import conf as profiles

        seen = self.under(f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS)
        self.assertEqual(
            seen["installed"],
            [
                *identity.INSTALLED_APPS,
                *profiles.INSTALLED_APPS,
                *discovery.INSTALLED_APPS,
                *notifications.INSTALLED_APPS,
                "glow_server.apps.ServerConfig",
            ],
        )
        # Telemetry first, then the fixed JSON answers, then SV1's middleware as it is.
        self.assertEqual(
            seen["middleware"],
            [
                "glow_api.telemetry.CorrelationMiddleware",
                "glow_server.answers.JsonAnswersMiddleware",
                *identity.MIDDLEWARE,
            ],
        )
        self.assertEqual(seen["urlconf"], "glow_server.urls")
        self.assertEqual(seen["wsgi"], "glow_server.wsgi.application")
        self.assertEqual(seen["logging"], ["safe"])
        self.assertEqual(seen["session"], "django.contrib.sessions.backends.db")
        self.assertIn("127.0.0.1", seen["hosts"])
        # No setting says which environment this is (D4).
        self.assertEqual(seen["environment"], [])

    def test_atomic_requests_and_debug_are_off(self) -> None:
        seen = self.under(f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS)
        # D7: a rollback would undo a limit's count, so no transaction is opened around a request.
        self.assertEqual(seen["atomic"], [False, False])
        self.assertIs(seen["debug"], False)

    def test_the_database_is_the_servers_own_engine_and_holds_no_password(self) -> None:
        seen = self.under(f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS)
        self.assertEqual(seen["engine"], "glow_server.database")
        self.assertEqual(seen["password"], "")
        self.assertEqual(seen["target"], ["127.0.0.1", "5433", "glow_app_test", "glow_app"])
        self.assertEqual(
            seen["options"],
            {
                "sslmode": "disable",
                "gssencmode": "disable",
                "connect_timeout": 10,
                "application_name": "glow-server",
            },
        )

    def test_there_is_one_database_and_how_long_its_connections_live_is_named(self) -> None:
        # ER-16: another alias would be a second way to a database. SV5 B (D10): one connection for
        # each request, and the health check named beside it.
        seen = self.under(f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS)
        self.assertEqual(seen["aliases"], ["default"])
        self.assertEqual(seen["lifetime"], [0, True])

    def test_no_setting_says_what_nothing_here_sends(self) -> None:
        # ER-11: no middleware of this server sends ``X-Frame-Options``, and every answer is JSON,
        # so the setting is gone rather than promising a header.
        seen = self.under(f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS)
        self.assertFalse(seen["frame"])
        self.assertFalse([name for name in seen["middleware"] if "XFrameOptions" in name])

    def test_the_secrets_are_the_files_and_nothing_prints_them(self) -> None:
        seen = self.under(f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS)
        values = self.directory.values
        self.assertEqual(
            seen["secret_key"],
            hashlib.sha256(values["GLOW_DJANGO_SECRET_KEY"].encode()).hexdigest(),
        )
        self.assertEqual(
            seen["signing_key"],
            hashlib.sha256(values["GLOW_JWT_SIGNING_KEY"].encode()).hexdigest(),
        )
        # A settings dump is refused under these settings, before anything is printed.
        result = run_python(
            "import django\n"
            "django.setup()\n"
            "from django.core.management import call_command\n"
            "call_command('diffsettings', '--all')\n",
            self.environ(),
        )
        self.assertNotEqual(result.returncode, 0)
        printed = result.stdout + result.stderr
        self.assertIn("CommandError: refusing diffsettings", printed)
        self.assertNotIn("SECRET_KEY =", printed)
        for value in self.directory.every_value():
            self.assertNotIn(value, printed)

    def test_every_adapter_comes_from_the_loaders_table(self) -> None:
        seen = self.under(f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS)
        chosen = loader.load(self.environ()).adapters.settings
        self.assertEqual(seen["mail"], chosen["EMAIL_BACKEND"])
        self.assertEqual(seen["caches"], chosen["CACHES"])
        self.assertEqual(seen["named"], {name: chosen[name] for name in FACTORY_SETTINGS})
        self.assertEqual(seen["mail"], "glow_identity.mail.FixtureEmailBackend")
        # D7: Django's database cache, with the raised cap and the keyed key.
        cache = seen["caches"]["default"]
        self.assertEqual(cache["BACKEND"], "django.core.cache.backends.db.DatabaseCache")
        self.assertEqual(cache["LOCATION"], "glow_server_cache")
        self.assertEqual(cache["KEY_FUNCTION"], "glow_server.cache.keyed_key")
        self.assertEqual(cache["OPTIONS"], {"MAX_ENTRIES": 1_000_000})
        self.assertEqual(list(seen["caches"]), ["default"])

    def test_a_feature_that_is_off_leaves_its_setting_unset(self) -> None:
        seen = self.under(
            f"NAMES = {FACTORY_SETTINGS!r}\n" + SETTINGS,
            GLOW_FEATURE_MEDIA=None,
            GLOW_FEATURE_CHAT=None,
            GLOW_FEATURE_PUSH=None,
            GLOW_FEATURE_COMPATIBILITY="false",
            GLOW_COMPATIBILITY_PROVIDER="disabled",
        )
        self.assertEqual(
            seen["named"],
            {
                "GLOW_CHAT_TEXT_READER": None,
                "GLOW_NOTIFICATIONS_TOKEN_STORE": None,
                "GLOW_NOTIFICATIONS_PUSH_TRANSPORT": None,
                "GLOW_PROFILES_MEDIA_PORTS": None,
                "GLOW_DISCOVERY_COMPATIBILITY_FIXTURE": None,
                # The writers still store a name: the environment's own provider's.
                "GLOW_IDENTITY_CHAT_PROVIDER": "fixture",
            },
        )

    def test_the_chat_providers_name_is_the_tables_and_not_the_fragments(self) -> None:
        # The table's entry is changed for one process; the setting follows it, and the provider
        # the same entry gives carries the name the table gives the writers.
        result = run_python(
            "import dataclasses, json\n"
            "from glow_server import adapters\n"
            "(entry,) = adapters.FEATURE_ADAPTERS['chat']\n"
            "changed = dataclasses.replace(\n"
            "    entry, always={adapters.CHAT_PROVIDER_SETTING: 'synthetic-provider'})\n"
            "adapters.FEATURE_ADAPTERS = {**adapters.FEATURE_ADAPTERS, 'chat': (changed,)}\n"
            "import django\n"
            "django.setup()\n"
            "from django.conf import settings\n"
            "from glow_identity import conf\n"
            "from glow_server import samples\n"
            "print(json.dumps([settings.GLOW_IDENTITY_CHAT_PROVIDER,\n"
            "                  conf.settings()['GLOW_IDENTITY_CHAT_PROVIDER'],\n"
            "                  samples.chat_provider().name,\n"
            "                  entry.always[adapters.CHAT_PROVIDER_SETTING]]))\n",
            self.environ(),
        )
        self.assertEqual(last_json(result), ["synthetic-provider", "fixture", "fixture", "fixture"])

    def test_a_refused_configuration_ends_the_import_with_its_code_alone(self) -> None:
        marker = "synthetic-supplied-value"
        for changes, code in (
            ({"GLOW_ENV": "production"}, "runtime_activation_unavailable (GLOW_ENV)"),
            ({"DATABASE_URL": marker}, "inherited_connection (DATABASE_URL)"),
            ({"GLOW_DATABASE_HOST": marker}, "database_host_not_local (GLOW_DATABASE_HOST)"),
            ({"GLOW_FEATURE_MAIL": "false"}, "mail_required (GLOW_FEATURE_MAIL)"),
        ):
            with self.subTest(changes=tuple(changes)):
                result = run_python("import glow_server.settings\n", self.environ(**changes))
                self.assertNotEqual(result.returncode, 0)
                printed = result.stdout + result.stderr
                self.assertIn(f"ImproperlyConfigured: {code}", printed.strip().splitlines()[-1])
                self.assertIn('"event":"configuration_rejected"', printed)
                self.assertNotIn(marker, printed)
                self.assertNotIn(self.directory.path, printed)
                for value in self.directory.every_value():
                    self.assertNotIn(value, printed)

    def test_the_application_refuses_settings_that_did_not_run_the_loader(self) -> None:
        # The WSGI application announces what the loader admitted; under any other settings
        # module there is nothing to announce, and it refuses to load.
        result = run_python(
            "import glow_server.wsgi\n", {"GLOW_ENV": "test"}, settings="glow_api.settings"
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("ServerRefused: loader_required", result.stderr)


class RouteTests(ServerCase):
    def routes(self) -> Any:
        return self.under(f"MODULES = {SLICE_URL_FILES!r}\n" + ROUTES)

    def test_every_route_served_is_a_slices_own_or_a_health_route(self) -> None:
        seen = self.routes()
        served = [tuple(route) for route in seen["served"]]
        expected = sorted(
            [
                *(tuple(route) for route in seen["health"]),
                *(tuple(route) for module in SLICE_URL_FILES for route in seen["slices"][module]),
            ]
        )
        # Route for route, in every slice's own file: nothing added, left out or renamed.
        self.assertEqual(served, expected)
        self.assertEqual(
            [tuple(route) for route in seen["health"]],
            [("health/live", "liveness"), ("health/ready", "readiness")],
        )
        counts = {module: len(seen["slices"][module]) for module in SLICE_URL_FILES}
        self.assertEqual(
            counts,
            {
                # allauth's 17 and Glow's two: the account's access, and the reset route's own.
                "glow_identity.urls": 19,
                # Since SV2-L: what a member has left of each change limit. Since SV3-P: their
                # discovery priorities. Since SV2-S: what is still as Glow set it.
                "glow_profiles.urls": 20,
                "glow_discovery.urls": 1,
                # Since AC3-A: a matched person's page.
                "glow_discovery.interaction_urls": 8,
                # Since AC3-A: the member's one list of matches.
                "glow_chat.urls": 5,
                "glow_notifications.urls": 3,
            },
        )
        self.assertEqual(len(served), 2 + sum(counts.values()))

    def test_no_staff_route_and_not_the_development_recommendations(self) -> None:
        paths = [route[0] for route in self.routes()["served"]]
        for path in paths:
            with self.subTest(path=path):
                for word in ("staff", "admin", "development", "recommendations", "browser", "spec"):
                    self.assertNotIn(word, path)
        self.assertNotIn("api/v1/development/recommendations", paths)

    def test_every_route_has_a_name_and_the_names_are_closed(self) -> None:
        from glow_api import telemetry

        seen = self.routes()
        for path, name in seen["served"]:
            with self.subTest(path=path):
                self.assertTrue(name)
        names = seen["names"]
        # ER-16: every route's own name, before the set is made of them: no two share one, so a
        # log line names one route.
        self.assertEqual(seen["every_name"], names)
        for name in names:
            with self.subTest(name=name):
                self.assertIsNotNone(telemetry.ROUTE_NAME.fullmatch(name))
        for name in (
            "liveness",
            "readiness",
            "glow_media_by_id",
            "glow_profile_by_id",
            "glow_discovery_page",
            "glow_chat_messages",
            "glow_notifications_device",
            "glow_reset_password",
            "headless:app:account:login",
            "headless:app:account:reset_password",
            "headless:app:tokens:refresh",
        ):
            self.assertIn(name, names)
        # The names are in glow_server alone: no module of the served runtime holds one.
        from tests.server_support import API_ROOT

        own = [name for name in names if name.startswith("glow_")]
        self.assertGreater(len(own), 30)
        for path in sorted((API_ROOT / "glow_api").glob("*.py")):
            source = path.read_text(encoding="utf-8")
            for name in own:
                self.assertNotIn(f'"{name}"', source)

    def test_the_four_handlers_are_the_servers_fixed_answers(self) -> None:
        self.assertEqual(
            self.routes()["handlers"],
            [
                "glow_server.answers.bad_request",
                "glow_server.answers.permission_denied",
                "glow_server.answers.not_found",
                "glow_server.answers.server_error",
            ],
        )


def _case(name: str, method: str, path: str, **extra: Any) -> tuple[str, str, str, dict[str, Any]]:
    return name, method, path, extra


class AnswerTests(ServerCase):
    """An address no slice serves, a request Django refuses itself and an uncaught error."""

    CASES = (
        _case("unmatched", "GET", "/nothing/here"),
        _case("unmatched post", "POST", "/api/v1/nothing"),
        _case("a trailing slash", "GET", "/health/live/"),
        _case("a staff address", "GET", "/admin/"),
        _case("the development route", "GET", "/api/v1/development/recommendations"),
        _case("a wrong host", "GET", "/health/live", HTTP_HOST="evil.example"),
        _case(
            "a body too large",
            "POST",
            "/test/body",
            data="x" * 16_385,
            content_type="application/json",
        ),
        _case("a malformed request", "GET", "/test/malformed"),
        _case("a suspicious request", "GET", "/test/suspicious"),
        _case("a refused request", "GET", "/test/refuses"),
        _case("an uncaught error", "GET", "/test/raises"),
        _case("a page", "GET", "/test/page"),
        _case("an empty refusal", "GET", "/test/empty"),
        _case("another method", "POST", "/test/method"),
        _case("a health route, another method", "POST", "/health/ready"),
        _case("its own json error", "GET", "/test/own"),
        _case("a slice's refusal", "GET", "/api/v1/profile"),
        _case("a body within the limit", "POST", "/test/body", data="x" * 16_384),
        _case("liveness", "GET", "/health/live"),
    )
    EXPECTED = {
        "unmatched": (404, "not_found"),
        "unmatched post": (404, "not_found"),
        "a trailing slash": (404, "not_found"),
        "a staff address": (404, "not_found"),
        "the development route": (404, "not_found"),
        "a wrong host": (400, "invalid_request"),
        "a body too large": (400, "invalid_request"),
        "a malformed request": (400, "invalid_request"),
        "a suspicious request": (400, "invalid_request"),
        "a refused request": (403, "forbidden"),
        "an uncaught error": (500, "provider_unavailable"),
        "a page": (502, "provider_unavailable"),
        "an empty refusal": (400, "invalid_request"),
        "another method": (405, "invalid_request"),
        "a health route, another method": (405, "invalid_request"),
    }

    def answers(self) -> Any:
        return self.under(f"CASES = {self.CASES!r}\n" + ANSWERS)

    def test_each_gets_a_fixed_json_body_with_no_detail(self) -> None:
        seen = self.answers()
        for name, (status, code) in self.EXPECTED.items():
            with self.subTest(case=name):
                answer = seen[name]
                self.assertEqual(answer["status"], status)
                self.assertEqual(answer["type"], "application/json")
                body = answer["body"]
                self.assertEqual(
                    sorted(body), ["code", "contract_version", "request_id", "retryable"]
                )
                self.assertEqual(body["contract_version"], "gapp-api-v1")
                self.assertEqual(body["code"], code)
                self.assertIs(body["retryable"], False)
                self.assertRegex(body["request_id"], r"^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$")
                # Nothing of the request, the exception or the page that was replaced.
                self.assertFalse(answer["sentinel"])
                self.assertFalse(answer["html"])
                self.assertEqual(answer["cache"], "no-store")
        # A new request_id for each answer.
        ids = [seen[name]["body"]["request_id"] for name in self.EXPECTED]
        self.assertEqual(len(ids), len(set(ids)))

    def test_the_fixed_body_is_the_contracts_error(self) -> None:
        from tests.test_identity_offline import contract_runtime

        runtime = contract_runtime()
        seen = self.answers()
        for name in self.EXPECTED:
            with self.subTest(case=name):
                self.assertTrue(runtime.valid("production", "Error", seen[name]["body"]))

    def test_no_answer_is_an_html_page(self) -> None:
        for name, answer in self.answers().items():
            with self.subTest(case=name):
                self.assertEqual(answer["type"].split(";")[0], "application/json")
                self.assertFalse(answer["html"])
                self.assertFalse(answer["sentinel"])

    def test_a_replaced_answer_keeps_what_the_caller_may_do_next(self) -> None:
        seen = self.answers()
        self.assertEqual(seen["another method"]["allow"], "GET")
        self.assertEqual(seen["a health route, another method"]["allow"], "GET, HEAD")

    def test_an_answer_that_is_json_already_is_never_touched(self) -> None:
        seen = self.answers()
        self.assertEqual(seen["its own json error"]["status"], 409)
        self.assertEqual(seen["its own json error"]["body"], {"its": "own"})
        self.assertEqual(seen["its own json error"]["own"], "kept")
        # A slice's own refusal: its body, and its challenge.
        refusal = seen["a slice's refusal"]
        self.assertEqual((refusal["status"], refusal["body"]["code"]), (401, "unauthenticated"))
        self.assertEqual(refusal["challenge"], "Bearer")
        self.assertEqual(seen["a body within the limit"]["body"], {"read": 16_384})
        self.assertEqual(seen["liveness"]["body"], {"status": "alive"})

    def test_readiness_is_not_ready_without_a_database_and_says_no_more(self) -> None:
        seen = self.under(
            "import json\n"
            "from django.test import Client\n"
            "client = Client(raise_request_exception=False)\n"
            "ready, alive = client.get('/health/ready'), client.get('/health/live')\n"
            "print(json.dumps([[ready.status_code, json.loads(ready.content),\n"
            "                   ready['Cache-Control']],\n"
            "                  [alive.status_code, json.loads(alive.content),\n"
            "                   alive['Cache-Control']]]))\n"
        )
        self.assertEqual(seen[0], [503, {"status": "not_ready"}, "no-store"])
        self.assertEqual(seen[1], [200, {"status": "alive"}, "no-store"])

    def test_every_status_has_a_contract_code(self) -> None:
        from glow_server import answers

        for status in (400, 401, 403, 404, 405, 409, 413, 415, 418, 429, 431, 500, 502, 503, 504):
            with self.subTest(status=status):
                self.assertIn(
                    answers.code_of(status),
                    {
                        "invalid_request",
                        "unauthenticated",
                        "forbidden",
                        "not_found",
                        "state_conflict",
                        "rate_limited",
                        "provider_unavailable",
                    },
                )
        self.assertEqual(answers.code_of(404), "not_found")
        self.assertEqual(answers.code_of(503), "provider_unavailable")


class TelemetryTests(ServerCase):
    REQUESTS = (
        ("GET", f"/api/v1/media/{ASSET}"),
        ("GET", f"/api/v1/profile/{PROFILE}"),
        ("GET", f"/api/v1/matches/{ASSET}"),
        ("GET", f"/api/v1/interactions/{PROFILE}"),
        ("GET", f"/api/v1/birth-input/{ASSET}"),
        ("POST", "/_allauth/app/v1/auth/password/reset"),
        ("GET", "/health/live"),
        ("GET", f"/{ASSET}/nothing?location={PROFILE}"),
        ("GET", "/api/v1/development/recommendations"),
    )

    def telemetry(self, **changes: str | None) -> Any:
        return self.under(
            f"REQUESTS = {self.REQUESTS!r}\nVALUES = {[ASSET, PROFILE]!r}\n" + TELEMETRY, **changes
        )

    def test_a_request_is_named_by_its_url_and_no_path_parameter_is_logged(self) -> None:
        seen = self.telemetry()
        routes = [record["route"] for record in seen["requests"]]
        self.assertEqual(
            routes,
            [
                "glow_media_by_id",
                "glow_profile_by_id",
                "glow_match",
                "glow_own_interaction_versions",
                "glow_birth_input_by_id",
                "glow_reset_password",
                "liveness",
                "unmatched",
                # The served runtime's own path is not this server's: it is named by no URL here.
                "unmatched",
            ],
        )
        self.assertEqual(seen["leaked"], [])
        self.assertFalse(seen["sentinel"])
        for record in seen["requests"]:
            self.assertLessEqual(
                set(record),
                {
                    "event",
                    "component",
                    "route",
                    "method",
                    "status_class",
                    "outcome",
                    "duration_ms",
                    "level",
                    "correlation_id",
                    "error_code",
                },
            )

    def test_the_route_names_are_declared_once_and_cannot_be_widened(self) -> None:
        seen = self.telemetry()
        self.assertEqual(seen["again"], "Route names are already declared.")
        self.assertIn("glow_media_by_id", seen["declared"])
        self.assertNotIn("another_route", seen["declared"])

    def test_a_feature_that_is_off_says_so_once_at_the_start(self) -> None:
        seen = self.telemetry(
            GLOW_FEATURE_MEDIA=None,
            GLOW_FEATURE_PUSH=None,
            GLOW_FEATURE_COMPATIBILITY="false",
            GLOW_COMPATIBILITY_PROVIDER="disabled",
        )
        off = ["compatibility", "media", "push"]
        self.assertEqual(seen["off"], [off, off])
        # One declared event for each, though the start was announced twice.
        self.assertEqual(
            seen["at_start"],
            [
                {"event": "feature_off", "component": "server", "feature": name, "level": "info"}
                for name in off
            ],
        )

    def test_a_server_with_every_feature_on_says_nothing(self) -> None:
        seen = self.telemetry()
        self.assertEqual(seen["off"], [[], []])
        self.assertEqual(seen["at_start"], [])

    def test_the_features_telemetry_names_are_the_configurations(self) -> None:
        from glow_api import telemetry
        from glow_api.configuration_profiles import FEATURE_ADAPTERS

        self.assertEqual(telemetry._enums["feature"], set(FEATURE_ADAPTERS))
        self.assertLessEqual(set(adapters.FEATURE_ADAPTERS), telemetry._enums["feature"])


if __name__ == "__main__":
    unittest.main()
