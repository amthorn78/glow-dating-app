"""SV5 A2 (its brief's D1, with DM-107's AT1): the served runtime stays as it is, sealed from the
composed server.

``glow_server`` lives in ``services/api`` and runs only through its own loader, in development and
test. Two facts keep it out of what is deployed, and this is a check of both, not a convention:

- **The image copies only ``glow_api`` and ``glow_domain``,** installs the runtime lock and starts
  ``glow_api.runtime``. The ``Dockerfile``, its ignore file and that lock are unchanged by SV5 A2
  (held by digest: a later change to any of them is a deliberate one, read with this test).
- **``glow_api.runtime`` refuses every settings module but its own,** the composed server's among
  them.

And the served runtime itself: it imports nothing of ``glow_server``, serves its three routes and
no other, answers not ready, keeps the dummy database backend, and refuses each name the composed
server reads.
"""

from __future__ import annotations

import hashlib
import json
import re
import unittest

from glow_api.configuration import ConfigurationError
from glow_api.runtime import RuntimeConfigurationError, runtime_command
from tests.test_profiles_sealed_runtime import API_ROOT, run_python

REPO_ROOT = API_ROOT.parents[1]
# As they stand on main at SV5 A2's start (2d8dbe8), but the Dockerfile, whose base M10 moved to
# Python 3.14: its digest is M10's.
UNCHANGED = {
    "Dockerfile": "c644f3287b48db52c0c62efb4e8c1078c62f5b83f1d2e662105dd4e778919263",
    ".dockerignore": "b98aa764296a24f1e9f654f8612680fc2a384ca85ae18a285b44d41e20610250",
    "services/api/requirements.lock": (
        "12bd03bd4607b836b368f9158c666335a60badf357318e37bd5f7b7194260c28"
    ),
}

RUNTIME = """
import json, sys
import django
django.setup()
import glow_api.settings, glow_api.urls, glow_api.wsgi
from django.conf import settings
from django.test import Client
from django.urls import get_resolver

def walk(patterns, prefix=""):
    for pattern in patterns:
        if hasattr(pattern, "url_patterns"):
            yield from walk(pattern.url_patterns, prefix + str(pattern.pattern))
        else:
            yield prefix + str(pattern.pattern)

client = Client(raise_request_exception=False)
ready = client.get("/health/ready")
missing = client.get("/api/v1/profile")
print(json.dumps({
    "modules": sorted(name for name in sys.modules
                      if name.split(".")[0] in ("glow_server", "psycopg", "allauth")),
    "engine": settings.DATABASES["default"]["ENGINE"],
    "installed": list(settings.INSTALLED_APPS),
    "middleware": list(settings.MIDDLEWARE),
    "routes": sorted(walk(get_resolver().url_patterns)),
    "ready": [ready.status_code, json.loads(ready.content)],
    "missing": [missing.status_code, missing["Content-Type"].split(";")[0]],
    "caches": sorted(settings.CACHES["default"]),
}))
"""


class ImageTests(unittest.TestCase):
    def test_the_image_files_and_its_lock_are_unchanged(self) -> None:
        for name, digest in UNCHANGED.items():
            with self.subTest(file=name):
                content = (REPO_ROOT / name).read_bytes()
                self.assertEqual(hashlib.sha256(content).hexdigest(), digest)

    def test_the_image_copies_only_the_served_runtime_and_the_domain(self) -> None:
        dockerfile = (REPO_ROOT / "Dockerfile").read_text(encoding="utf-8")
        copied = re.findall(r"^COPY (\S+) (\S+)$", dockerfile, flags=re.MULTILINE)
        self.assertEqual(
            copied,
            [
                ("services/api/requirements.lock", "./requirements.lock"),
                ("services/api/glow_api", "./glow_api"),
                ("services/api/glow_domain", "./glow_domain"),
            ],
        )
        self.assertIn('ENTRYPOINT ["python", "-m", "glow_api.runtime"]', dockerfile)
        self.assertIn("--require-hashes --only-binary=:all: -r requirements.lock", dockerfile)
        for text in (dockerfile, (REPO_ROOT / ".dockerignore").read_text(encoding="utf-8")):
            self.assertNotIn("glow_server", text)
            self.assertNotIn("requirements-server", text)

    def test_the_runtime_lock_has_none_of_the_servers_own_packages(self) -> None:
        from tests.test_dependency_pins import resolved

        runtime = set(resolved(API_ROOT / "requirements.lock"))
        self.assertEqual(
            runtime, {"asgiref", "django", "djangorestframework", "gunicorn", "sqlparse"}
        )
        for package in ("psycopg", "psycopg-binary", "django-allauth", "pyjwt", "cryptography"):
            self.assertNotIn(package, runtime)


class ServedRuntimeTests(unittest.TestCase):
    def runtime(self) -> dict[str, object]:
        result = run_python(RUNTIME)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        seen: dict[str, object] = json.loads(result.stdout.strip().splitlines()[-1])
        return seen

    def test_the_served_runtime_imports_nothing_of_the_composed_server(self) -> None:
        seen = self.runtime()
        self.assertEqual(seen["modules"], [])
        self.assertEqual(seen["installed"], ["rest_framework"])
        self.assertEqual(seen["engine"], "django.db.backends.dummy")
        self.assertNotIn("glow_server.answers.JsonAnswersMiddleware", seen["middleware"])  # type: ignore[operator]

    def test_the_three_served_routes_and_their_answers_are_unchanged(self) -> None:
        seen = self.runtime()
        self.assertEqual(
            seen["routes"], ["api/v1/development/recommendations", "health/live", "health/ready"]
        )
        # The served runtime's readiness stays 503, with its own body.
        self.assertEqual(
            seen["ready"],
            [
                503,
                {
                    "status": "not_ready",
                    "mode": "fixture",
                    "reason": "live_integrations_not_configured",
                },
            ],
        )
        # An address it does not serve is Django's own page there, as before: the fixed JSON
        # answers are the composed server's.
        self.assertEqual(seen["missing"], [404, "text/html"])

    def test_no_served_module_names_the_composed_server(self) -> None:
        for path in sorted((API_ROOT / "glow_api").glob("*.py")):
            with self.subTest(module=path.name):
                source = path.read_text(encoding="utf-8")
                self.assertNotIn("glow_server", source)
                for name in ("GLOW_SECRETS_DIR", "GLOW_DATABASE_HOST", "GLOW_DATABASE_IDENTITY"):
                    self.assertNotIn(name, source)

    def test_the_served_entrypoint_refuses_the_composed_servers_settings(self) -> None:
        for module in (
            "glow_server.settings",
            "tests.server_offline_settings",
            "glow_ordering_proof.composed_settings",
        ):
            with self.subTest(module=module):
                with self.assertRaises(RuntimeConfigurationError):
                    runtime_command({"GLOW_ENV": "test", "DJANGO_SETTINGS_MODULE": module})
        command = runtime_command({"GLOW_ENV": "test"})
        self.assertEqual(command[-1], "glow_api.wsgi:application")

    def test_the_served_entrypoint_refuses_each_name_the_composed_server_reads(self) -> None:
        from glow_server import loader

        for name in (*loader.SERVER_NAMES, "GLOW_JWT_SIGNING_KEY"):
            with self.subTest(name=name):
                with self.assertRaises(ConfigurationError):
                    runtime_command({"GLOW_ENV": "test", name: "synthetic"})
        with self.assertRaises(ConfigurationError):
            runtime_command({"GLOW_ENV": "test", "GLOW_PERSISTENCE_ADAPTER": "postgresql"})

    def test_the_composed_server_cannot_load_under_the_served_settings(self) -> None:
        # Its URL file reaches the slices' models, which the served runtime does not install.
        result = run_python("import django; django.setup(); import glow_server.urls")
        self.assertNotEqual(result.returncode, 0)
        self.assertRegex(result.stderr, r"INSTALLED_APPS|not installed")


if __name__ == "__main__":
    unittest.main()
