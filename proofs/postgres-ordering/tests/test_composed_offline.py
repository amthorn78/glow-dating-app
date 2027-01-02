"""SV5 A2 (its brief's D2, D3, D5 and D14): the composed suite, with no database.

- **The composed settings are the server's own.** ``glow_ordering_proof.composed_settings`` imports
  ``glow_server.settings`` whole and adds the proof's app, and nothing else differs.
- **They load through the server's loader:** in development and test only, refusing a connection
  URL, a libpq name and a missing secret file, each with the loader's fixed code and no value.
- **The server's own database backend,** on Django's real connection path with a stand-in server
  (``tests.composed_harness``): the loader's target and the role's password reach the driver; the
  database's comment is read before any statement of the app's; any other comment closes the
  connection and refuses; READ COMMITTED; ``dbshell`` refused under both settings modules. A set-up
  that fails leaves no connection, the settings' ``OPTIONS`` can name nothing else, and a server
  that asks for anything but SCRAM is given no password (SV5 A2-C2). A set-up that fails in another
  thread, by ``KeyboardInterrupt``, or with a close that fails too leaves none either, and the first
  exception is the one raised; and each connection carries its thread's timeouts and keepalives,
  the migration command's no timeout (SV5 B).
- **The commands:** ``composed`` and ``composed-readiness`` refuse every other settings module, and
  every other command refuses the composed settings.
- **The job's own secret check** (``composed_scan``).
- **The job,** "Database proof checks (composed)": its credentials, its second environment, each
  command's own environment, and its steps.
"""

from __future__ import annotations

import io
import json
import os
import re
import secrets
import socket
import stat
import subprocess
import sys
import tempfile
import threading
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from typing import Any
from unittest import mock

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

from glow_ordering_proof import composed_scan
from tests.test_identity_offline import (
    API_ROOT,
    credentials_prelude,
    script_lines,
    step_name,
    workflow_job,
    workflow_step,
    workflow_steps,
)

PROOF_ROOT = Path(__file__).resolve().parents[1]
# glow_server is imported from services/api unchanged, as the composed settings import it.
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))
JOB = "database-composed"
SETTINGS = "glow_ordering_proof.composed_settings"
IDENTITY = "glow-app:" + "0123456789abcdef" * 2
SLOTS = ("GLOW_DJANGO_SECRET_KEY", "GLOW_DATABASE_RUNTIME_SECRET", "GLOW_JWT_SIGNING_KEY")
SYNTHETIC = "synthetic-supplied-value-not-a-secret"


def signing_key() -> str:
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    return key.private_bytes(
        serialization.Encoding.PEM,
        serialization.PrivateFormat.PKCS8,
        serialization.NoEncryption(),
    ).decode("ascii")


_SIGNING_KEY = signing_key()


class Secrets:
    """A secrets directory as the job makes one, with values made for the test."""

    def __init__(self) -> None:
        self._temporary = tempfile.TemporaryDirectory()
        self.job = Path(self._temporary.name)
        self.root = self.job / "secrets"
        self.root.mkdir(mode=0o700)
        self.values = {
            "GLOW_DJANGO_SECRET_KEY": secrets.token_hex(32),
            "GLOW_DATABASE_RUNTIME_SECRET": secrets.token_hex(24),
            "GLOW_JWT_SIGNING_KEY": _SIGNING_KEY,
        }
        for slot, value in self.values.items():
            target = self.root / slot
            target.write_text(value if value.endswith("\n") else value + "\n", encoding="ascii")
            target.chmod(0o600)

    def every_value(self) -> list[str]:
        lines = [
            line
            for line in self.values["GLOW_JWT_SIGNING_KEY"].splitlines()
            if line and not line.startswith("-----")
        ]
        return [
            self.values["GLOW_DJANGO_SECRET_KEY"],
            self.values["GLOW_DATABASE_RUNTIME_SECRET"],
            *lines,
        ]

    def environ(self, **changes: str | None) -> dict[str, str]:
        environ: dict[str, str] = {
            "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
            "LANG": "C.UTF-8",
            "GLOW_ENV": "test",
            "GLOW_PERSISTENCE_ADAPTER": "postgresql",
            "GLOW_DATABASE_HOST": "127.0.0.1",
            "GLOW_DATABASE_PORT": "5433",
            "GLOW_DATABASE_NAME": "glow_composed_proof",
            "GLOW_DATABASE_USER": "glow_proof",
            "GLOW_DATABASE_IDENTITY": IDENTITY,
            "GLOW_SECRETS_DIR": str(self.root),
            "GLOW_FEATURE_MAIL": "true",
            "GLOW_FEATURE_MEDIA": "true",
            "GLOW_FEATURE_CHAT": "true",
            "GLOW_FEATURE_PUSH": "true",
            "DJANGO_SETTINGS_MODULE": SETTINGS,
        }
        for name, value in changes.items():
            if value is None:
                environ.pop(name, None)
            else:
                environ[name] = value
        return environ

    def close(self) -> None:
        self._temporary.cleanup()


def run(code: str, environ: dict[str, str], cwd: Path = PROOF_ROOT) -> Any:
    return subprocess.run(
        [sys.executable, "-c", code],
        cwd=cwd,
        env=environ,
        capture_output=True,
        text=True,
        timeout=180,
        check=False,
    )


class ComposedCase(unittest.TestCase):
    def setUp(self) -> None:
        self.secrets = Secrets()
        self.addCleanup(self.secrets.close)

    def assert_no_value(self, text: str) -> None:
        self.assertNotIn(SYNTHETIC, text)
        self.assertNotIn(str(self.secrets.root), text)
        for value in self.secrets.every_value():
            self.assertNotIn(value, text)


# A failure at each step of Django's own set-up of a connection (SV5 A2-C2), under the server's
# real backend and a stand-in for the driver's connection: what Django holds afterwards, whether the
# driver's connection was closed, and whether the next use opens and checks a new one.
FAILED_SET_UP = """
import json
from types import SimpleNamespace
from unittest import mock
import django
django.setup()
from django.db import connection
from django.db.backends.base import base
from django.db.backends.postgresql.base import DatabaseWrapper
from django.db.backends.signals import connection_created
from glow_server import identity

class Planted(Exception):
    pass

def planted(*args, **kwargs):
    raise Planted

made, checked = [], []

def opened(self, params):
    made.append(SimpleNamespace(closed=0, isolation_level=None))
    made[-1].close = lambda held=made[-1]: setattr(held, "closed", held.closed + 1)
    return made[-1]

def ready(**given):
    steps = {"get_new_connection": opened, "_set_autocommit": lambda self, on: None,
             "check_database_version_supported": lambda self: None,
             "_configure_connection": lambda self, held: False, **given}
    return mock.patch.multiple(DatabaseWrapper, **steps)

places = {"autocommit": {"_set_autocommit": planted},
          "the version check": {"check_database_version_supported": planted},
          "the time zone": {"_configure_connection": DatabaseWrapper._configure_connection,
                            "_configure_timezone": planted},
          "a connection_created receiver": {}}
found = {}
with mock.patch.object(identity, "verify", lambda held, expected: checked.append(1)):
    for place, given in places.items():
        base.RAN_DB_VERSION_CHECK.clear()
        made.clear()
        if not given:
            connection_created.connect(planted)
        try:
            with ready(**given):
                connection.ensure_connection()
            outcome = "connected"
        except Planted:
            outcome = "raised"
        finally:
            connection_created.disconnect(planted)
        kept = connection.connection is not None
        checked.clear()
        with ready():
            connection.ensure_connection()
        found[place] = {"outcome": outcome, "kept": kept, "closed": made[0].closed,
                        "opened": len(made), "checked": len(checked)}
        connection.close()
print(json.dumps(found))
"""

# A failed set-up that Django's own close would have kept or hidden (SV5 B): the connection of a
# wrapper another thread made, an exception that is no ``Exception``, and a close that fails too.
ANY_FAILED_SET_UP = """
import json, threading
from types import SimpleNamespace
from unittest import mock
import django
django.setup()
from django.db import connections
from django.db.backends.postgresql.base import DatabaseWrapper
from glow_server import identity

class Planted(Exception):
    pass

made, checked = [], []
wrapper = connections["default"]

def opened(self, params):
    held = SimpleNamespace(closed=0, isolation_level=None)
    def close():
        held.closed += 1
        if closing:
            raise RuntimeError("the close failed too")
    held.close = close
    made.append(held)
    return held

def ready(**given):
    steps = {"get_new_connection": opened, "_set_autocommit": lambda self, on: None,
             "check_database_version_supported": lambda self: None,
             "_configure_connection": lambda self, held: False, **given}
    return mock.patch.multiple(DatabaseWrapper, **steps)

def raising(kind):
    def planted(*args, **kwargs):
        raise kind
    return planted

def attempt(elsewhere):
    raised = []
    def connect():
        try:
            wrapper.ensure_connection()
        except BaseException as exc:
            raised.append(type(exc).__name__)
    if elsewhere:
        thread = threading.Thread(target=connect)
        thread.start()
        thread.join()
    else:
        connect()
    return raised

found = {}
for name, elsewhere, kind, closing in (
    ("this thread", False, Planted, False),
    ("another thread", True, Planted, False),
    ("another thread, by Django's own rule", True, None, False),
    ("KeyboardInterrupt", False, KeyboardInterrupt, False),
    ("a close that fails too", False, Planted, True),
    ("another thread and a close that fails too", True, Planted, True),
    ("KeyboardInterrupt and a close that fails too", False, KeyboardInterrupt, True),
):
    made.clear()
    planted = {} if kind is None else {"_configure_connection": raising(kind)}
    with ready(**planted):
        # With nothing planted, the identity's own read is what Django refuses to the thread.
        raised = attempt(elsewhere)
    kept, closed = wrapper.connection is not None, made[0].closed
    closing = False
    checked.clear()
    with ready(), mock.patch.object(identity, "verify", lambda *a: checked.append(1)):
        wrapper.ensure_connection()
    found[name] = {"raised": raised[0] if len(raised) == 1 else raised, "kept": kept,
                   "closed": closed, "opened": len(made), "checked": len(checked)}
    wrapper.close()
print(json.dumps(found))
"""

# What the driver is given for a connection of each set (SV5 B).
PARAMETERS = """
import dataclasses, json
from unittest import mock
import django
django.setup()
from django.db import connection
from glow_server import connections, loader

NAMES = ("options", "tcp_user_timeout", "keepalives", "keepalives_idle", "keepalives_interval",
         "keepalives_count", "require_auth")

def given():
    held = connection.get_connection_params()
    return {name: held.get(name) for name in NAMES}

found = {}
for seconds in (1, 10, 30):
    changed = dataclasses.replace(loader.process_configuration(), timeout_seconds=seconds)
    with mock.patch.object(loader, "_process", changed):
        found[str(seconds)] = given()
for chosen in (connections.WORKER, connections.MIGRATION):
    with connections.connecting_as(chosen):
        found[chosen.name] = given()
found["afterwards"] = given()
print(json.dumps(found))
"""

# Each way a settings module's OPTIONS could name another route or another role (SV5 A2-C2).
OTHER_OPTIONS = """
import json
import django
django.setup()
from django.core.exceptions import ImproperlyConfigured
from django.db import connection

held = dict(connection.settings_dict["OPTIONS"])

def asked(**extra):
    connection.settings_dict["OPTIONS"] = {**held, **extra}
    try:
        connection.get_connection_params()
    except ImproperlyConfigured as refused:
        return str(refused)
    return "admitted"

others = ("hostaddr", "service", "host", "port", "dbname", "user", "password", "passfile",
          "options", "require_auth", "sslrootcert", "target_session_attrs", "conninfo",
          "assume_role", "pool", "isolation_level", "server_side_binding")
print(json.dumps({"as they are": asked(),
                  "others": {name: asked(**{name: "SYNTHETIC"}) for name in others}}))
""".replace("SYNTHETIC", SYNTHETIC)


DIFFERENCE = """
import json
import django
django.setup()
from glow_ordering_proof import composed_settings as composed
from glow_server import settings as server

def names(module):
    return {name for name in vars(module) if name.isupper()}

differing = sorted(name for name in names(composed) | names(server)
                   if getattr(composed, name, None) != getattr(server, name, None))
print(json.dumps({
    "differing": differing,
    "only_composed": sorted(names(composed) - names(server)),
    "only_server": sorted(names(server) - names(composed)),
    "added": [app for app in composed.INSTALLED_APPS if app not in server.INSTALLED_APPS],
    "same_order": composed.INSTALLED_APPS[:-1] == server.INSTALLED_APPS,
    "urlconf": composed.ROOT_URLCONF,
    "engine": composed.DATABASES["default"]["ENGINE"],
    "atomic": composed.DATABASES["default"]["ATOMIC_REQUESTS"],
    "password": composed.DATABASES["default"].get("PASSWORD"),
    "debug": composed.DEBUG,
    "count": len(names(server)),
}))
"""


class SettingsTests(ComposedCase):
    def test_the_composed_settings_are_the_servers_with_the_proofs_app_added(self) -> None:
        result = run(DIFFERENCE, self.secrets.environ())
        self.assertEqual(result.returncode, 0, result.stderr)
        seen = json.loads(result.stdout.strip().splitlines()[-1])
        # The one difference, by name and by value.
        self.assertEqual(seen["differing"], ["INSTALLED_APPS"])
        self.assertEqual(seen["added"], ["glow_ordering_proof.apps.ProofConfig"])
        self.assertTrue(seen["same_order"])
        self.assertEqual((seen["only_composed"], seen["only_server"]), ([], []))
        self.assertGreater(seen["count"], 40)
        self.assertEqual(seen["urlconf"], "glow_server.urls")
        self.assertEqual(seen["engine"], "glow_server.database")
        self.assertEqual((seen["atomic"], seen["debug"]), (False, False))
        # No password in the settings: Django's own empty default, once it has set up.
        self.assertFalse(seen["password"])

    def test_the_module_imports_the_servers_settings_whole_and_assigns_one_name(self) -> None:
        import ast

        source = (PROOF_ROOT / "glow_ordering_proof" / "composed_settings.py").read_text(
            encoding="utf-8"
        )
        tree = ast.parse(source)
        self.assertIn("from glow_server.settings import *", source)
        assigned = [
            ast.unparse(target)
            for node in tree.body
            if isinstance(node, ast.Assign)
            for target in node.targets
        ]
        self.assertEqual(assigned, ["_api_root", "INSTALLED_APPS"])
        # No PROOF_DB_* name, no passfile, no key file of the proof's own, and no environment.
        for word in ("PROOF_", "passfile", "environ", "identity_environment", "marker"):
            self.assertNotIn(word, source.split('"""', 2)[2])

    def test_the_settings_load_only_through_the_loader(self) -> None:
        code = "import django\ndjango.setup()\nprint('loaded')\n"
        self.assertEqual(run(code, self.secrets.environ()).stdout.splitlines()[-1], "loaded")
        self.assertEqual(
            run(code, self.secrets.environ(GLOW_ENV="development")).stdout.splitlines()[-1],
            "loaded",
        )
        for changes, refusal in (
            ({"GLOW_ENV": "staging"}, "runtime_activation_unavailable (GLOW_ENV)"),
            ({"GLOW_ENV": "production"}, "runtime_activation_unavailable (GLOW_ENV)"),
            ({"GLOW_ENV": None}, "environment_required (GLOW_ENV)"),
            ({"DATABASE_URL": SYNTHETIC}, "inherited_connection (DATABASE_URL)"),
            ({"PGPASSWORD": SYNTHETIC}, "inherited_connection (PGPASSWORD)"),
            ({"PGSSLMODE": SYNTHETIC}, "inherited_connection (PG*)"),
            ({"HD_API_KEY": SYNTHETIC}, "inherited_connection (HD_API_KEY)"),
            ({"GLOW_DATABASE_HOST": "db.example.internal"}, "database_host_not_local"),
            ({"GLOW_SECRETS_DIR": None}, "secrets_dir_required (GLOW_SECRETS_DIR)"),
            ({"GLOW_FEATURE_MAIL": "false"}, "mail_required (GLOW_FEATURE_MAIL)"),
        ):
            with self.subTest(changes=tuple(changes)):
                result = run(code, self.secrets.environ(**changes))
                self.assertNotEqual(result.returncode, 0)
                self.assertNotIn("loaded", result.stdout)
                self.assertIn(
                    f"ImproperlyConfigured: {refusal}", result.stderr.strip().splitlines()[-1]
                )
                self.assert_no_value(result.stdout + result.stderr)

    def test_a_secret_file_others_can_read_refuses_the_settings(self) -> None:
        (self.secrets.root / "GLOW_DATABASE_RUNTIME_SECRET").chmod(0o640)
        result = run("import django\ndjango.setup()\n", self.secrets.environ())
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(
            "ImproperlyConfigured: secret_not_private (GLOW_DATABASE_RUNTIME_SECRET)",
            result.stderr.strip().splitlines()[-1],
        )
        self.assert_no_value(result.stdout + result.stderr)


class BackendTests(ComposedCase):
    """The server's own backend through Django's real connection path, with a stand-in server."""

    def harness(
        self, comment: str | None, *argv: str, settings: str = SETTINGS, **changes: str | None
    ) -> tuple[Any, dict[str, Any]]:
        record = self.secrets.job / "record.json"
        environ = self.secrets.environ(
            HARNESS_COMMENT=json.dumps(comment), HARNESS_RECORD=str(record), **changes
        )
        environ["DJANGO_SETTINGS_MODULE"] = settings
        environ["PYTHONPATH"] = f"{PROOF_ROOT}:{API_ROOT}"
        result = subprocess.run(
            [sys.executable, "-m", "tests.composed_harness", *argv],
            cwd=PROOF_ROOT,
            env=environ,
            capture_output=True,
            text=True,
            timeout=180,
            check=False,
        )
        seen = json.loads(record.read_text(encoding="utf-8")) if record.exists() else {}
        return result, seen

    def test_the_identity_is_read_before_any_statement_of_the_apps(self) -> None:
        from glow_server import identity

        result, seen = self.harness(IDENTITY, "migrate")
        # The check passed, and the command stopped at its own first statement.
        self.assertIn("HarnessStop", result.stderr)
        self.assertEqual(seen["statements"][0], identity.QUERY)
        self.assertGreater(len(seen["statements"]), 1)
        self.assertEqual(seen["statements"].count(identity.QUERY), 1)

    def test_the_loaders_target_and_password_reach_the_driver_and_no_setting_holds_them(
        self,
    ) -> None:
        _, seen = self.harness(IDENTITY, "migrate")
        (opened,) = seen["opened"]
        self.assertTrue(opened["password_given"])
        for name in ("host", "port", "dbname", "user", "password", "sslmode", "connect_timeout"):
            self.assertIn(name, opened["names"])
        # READ COMMITTED, set on the driver's connection by the backend itself.
        from psycopg import IsolationLevel

        (level,) = seen["isolation"]
        self.assertIs(IsolationLevel(int(level)), IsolationLevel.READ_COMMITTED)

    def test_any_other_comment_closes_the_connection_and_refuses(self) -> None:
        from glow_server import identity

        other = "glow-app:" + "fedcba9876543210" * 2
        for name, comment in (
            ("another identity", other),
            ("a marker of the other suites", "glow-ordering-proof:" + "0123456789abcdef" * 2),
            ("no comment", None),
            ("an empty comment", ""),
            ("a prefix of it", IDENTITY[:-1]),
            ("it with more after", IDENTITY + "x"),
        ):
            with self.subTest(comment=name):
                result, seen = self.harness(comment, "migrate")
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(
                    f"glow_server.identity.ForeignDatabase: {identity.REFUSAL}",
                    result.stderr.strip().splitlines()[-1],
                )
                # Nothing of the app's was sent: the identity query alone.
                self.assertEqual(seen["statements"], [identity.QUERY])
                self.assertGreaterEqual(seen["closed"], 1)
                self.assertFalse(seen["kept"])
                self.assertIn('"error_code":"identity_mismatch"', result.stderr)
                printed = result.stdout + result.stderr
                self.assertNotIn(IDENTITY, printed)
                self.assertNotIn(other, printed)
                self.assert_no_value(printed)

    def test_dbshell_is_refused_under_both_settings_and_psql_never_starts(self) -> None:
        for settings, refusal in (
            (SETTINGS, "glow_ordering_proof.marker.RefusedDatabase: refusing dbshell"),
            ("glow_server.settings", "glow_server.identity.ForeignDatabase: refusing dbshell"),
        ):
            with self.subTest(settings=settings):
                result, seen = self.harness(IDENTITY, "dbshell", settings=settings)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(refusal, result.stderr)
                self.assertFalse(seen["shell_started"])
                self.assertEqual(seen["statements"], [])
                self.assertEqual(seen["opened"], [])

    def test_settings_that_name_another_target_than_the_loaders_are_refused(self) -> None:
        # The backend follows the loader, not a settings dict someone edited afterwards.
        code = (
            "import django\n"
            "django.setup()\n"
            "from django.db import connection\n"
            "connection.settings_dict['NAME'] = 'another_database'\n"
            "connection.ensure_connection()\n"
        )
        result = run(code, self.secrets.environ())
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("ImproperlyConfigured: database_settings_changed", result.stderr)

    def test_a_failure_in_djangos_own_set_up_leaves_no_connection(self) -> None:
        # SV5 A2-C2: Django holds the connection before its set-up has finished, so one whose
        # identity was never read, or whose set-up is unfinished, would serve the next statement.
        result = run(FAILED_SET_UP, self.secrets.environ())
        self.assertEqual(result.returncode, 0, result.stderr)
        found = json.loads(result.stdout.strip().splitlines()[-1])
        self.assertEqual(
            list(found),
            [
                "autocommit",
                "the version check",
                "the time zone",
                "a connection_created receiver",
            ],
        )
        for place, seen in found.items():
            with self.subTest(place=place):
                self.assertEqual(seen["outcome"], "raised")
                self.assertFalse(seen["kept"])
                self.assertEqual(seen["closed"], 1)
                # The next use opens another, which is checked.
                self.assertEqual((seen["opened"], seen["checked"]), (2, 1))

    def test_any_failed_set_up_leaves_no_connection_and_raises_the_first_exception(self) -> None:
        # SV5 B (DM-111's AX3a; N1, N2 and N4): in a thread that did not make the wrapper, where
        # Django's own close refuses; by an exception that is no ``Exception``; and with a close
        # that fails too, which hides nothing.
        result = run(ANY_FAILED_SET_UP, self.secrets.environ())
        self.assertEqual(result.returncode, 0, result.stderr)
        found = json.loads(result.stdout.strip().splitlines()[-1])
        self.assertEqual(
            {name: seen["raised"] for name, seen in found.items()},
            {
                "this thread": "Planted",
                "another thread": "Planted",
                "another thread, by Django's own rule": "DatabaseError",
                "KeyboardInterrupt": "KeyboardInterrupt",
                "a close that fails too": "Planted",
                "another thread and a close that fails too": "Planted",
                "KeyboardInterrupt and a close that fails too": "KeyboardInterrupt",
            },
        )
        for name, seen in found.items():
            with self.subTest(failure=name):
                self.assertEqual((seen["kept"], seen["closed"]), (False, 1))
                # The next use, on the wrapper's own thread, opens another, which is checked.
                self.assertEqual((seen["opened"], seen["checked"]), (2, 1))

    def test_each_connection_carries_its_threads_timeouts_and_keepalives(self) -> None:
        # SV5 B (D10; DM-111's AX1e): in the driver's own parameters, beside ``require_auth``.
        result = run(PARAMETERS, self.secrets.environ())
        self.assertEqual(result.returncode, 0, result.stderr)
        found = json.loads(result.stdout.strip().splitlines()[-1])
        timeouts = "-c lock_timeout={} -c statement_timeout={}"
        timeouts += " -c idle_in_transaction_session_timeout={}"
        for name, (options, unacknowledged) in {
            "1": (timeouts.format(400, 600, 800), 600),
            "10": (timeouts.format(4000, 6000, 8000), 6000),
            "30": (timeouts.format(5000, 15000, 24000), 15000),
            "worker": (timeouts.format(5000, 15000, 30000), 15000),
            "migration": (None, None),
            "afterwards": (timeouts.format(4000, 6000, 8000), 6000),
        }.items():
            with self.subTest(connection=name):
                self.assertEqual(
                    found[name],
                    {
                        "options": options,
                        "tcp_user_timeout": unacknowledged,
                        "keepalives": 1,
                        "keepalives_idle": 10,
                        "keepalives_interval": 5,
                        "keepalives_count": 3,
                        "require_auth": "scram-sha-256",
                    },
                )

    def test_migrate_alone_is_given_no_timeout(self) -> None:
        # Through Django's own command line, under both settings modules that may run it.
        for settings in (SETTINGS, "glow_server.settings"):
            for command, options in (
                (("migrate",), None),
                (("migrate", "--plan"), None),
                (
                    ("showmigrations",),
                    "-c lock_timeout=4000 -c statement_timeout=6000"
                    " -c idle_in_transaction_session_timeout=8000",
                ),
            ):
                with self.subTest(settings=settings, command=command):
                    _, seen = self.harness(IDENTITY, *command, settings=settings)
                    self.assertGreaterEqual(len(seen["opened"]), 1)
                    self.assertEqual({one["options"] for one in seen["opened"]}, {options})

    def test_options_the_settings_do_not_hold_are_refused(self) -> None:
        result = run(OTHER_OPTIONS, self.secrets.environ())
        self.assertEqual(result.returncode, 0, result.stderr)
        found = json.loads(result.stdout.strip().splitlines()[-1])
        self.assertEqual(found["as they are"], "admitted")
        self.assertEqual(len(found["others"]), 17)
        for name, answer in found["others"].items():
            with self.subTest(option=name):
                self.assertEqual(answer, "database_settings_changed")

    def answered_with(self, ask: bytes) -> tuple[Any, bytes, bytes]:
        """The real driver under the composed settings, against a listener of this test's own on
        loopback, which answers its start-up message with ``ask``: how the process ended, the
        start-up message, and whatever the driver sent next (nothing, if it hung up)."""
        received: list[bytes] = []
        with socket.create_server(("127.0.0.1", 0)) as listener:
            listener.settimeout(60)

            def answer() -> None:
                accepted, _ = listener.accept()
                with accepted:
                    accepted.settimeout(10)
                    received.append(accepted.recv(4096))
                    accepted.sendall(ask)
                    try:
                        received.append(accepted.recv(4096))
                    except TimeoutError:
                        received.append(b"<still connected>")

            thread = threading.Thread(target=answer)
            thread.start()
            result = run(
                "import django\n"
                "django.setup()\n"
                "from django.db import connection\n"
                "connection.ensure_connection()\n",
                self.secrets.environ(GLOW_DATABASE_PORT=str(listener.getsockname()[1])),
            )
            thread.join(timeout=90)
        self.assertFalse(thread.is_alive())
        started, then = received
        return result, started, then

    def test_a_server_that_asks_for_anything_but_scram_is_given_no_password(self) -> None:
        # SV5 A2-C2: PostgreSQL's authentication requests ("R", a length, a code): the password in
        # clear (3), as MD5 with a salt (5), and none at all, as trust and peer give it (0).
        password = self.secrets.values["GLOW_DATABASE_RUNTIME_SECRET"].encode("ascii")
        for name, body in (
            ("in clear", (3).to_bytes(4, "big")),
            ("MD5", (5).to_bytes(4, "big") + b"salt"),
            ("trust or peer", (0).to_bytes(4, "big")),
        ):
            with self.subTest(asks=name):
                ask = b"R" + (4 + len(body)).to_bytes(4, "big") + body
                result, started, then = self.answered_with(ask)
                # The start-up message (protocol 3.0) came, so the driver did ask; then no "p"
                # message, nor any other: it hung up.
                self.assertEqual(started[4:8], (196608).to_bytes(4, "big"))
                self.assertEqual(then, b"")
                self.assertNotIn(password, started)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(
                    'authentication method requirement "scram-sha-256" failed', result.stderr
                )
                self.assert_no_value(result.stdout + result.stderr)


class CommandTests(ComposedCase):
    def command(self, *argv: str, settings: str | None = SETTINGS) -> tuple[int, str]:
        from glow_ordering_proof.__main__ import main

        environ = {} if settings is None else {"DJANGO_SETTINGS_MODULE": settings}
        printed = io.StringIO()
        with mock.patch.dict(os.environ, environ, clear=True), redirect_stdout(printed):
            status = main(list(argv))
        return status, printed.getvalue()

    def test_the_composed_commands_refuse_every_other_settings_module(self) -> None:
        for settings in (
            None,
            "glow_ordering_proof.settings",
            "glow_ordering_proof.chat_settings",
            "glow_server.settings",
        ):
            for argv in (
                ("composed", "--server-python", "python", "--decoy-database", "glow_proof"),
                ("composed-readiness", "--server-python", "python", "--expect", "ready"),
            ):
                with self.subTest(settings=settings, command=argv[0]):
                    status, printed = self.command(*argv, settings=settings)
                    self.assertEqual(status, 1)
                    self.assertEqual(
                        printed.strip(), f"refusing: set DJANGO_SETTINGS_MODULE={SETTINGS}"
                    )

    def test_every_other_command_refuses_the_composed_settings(self) -> None:
        for argv in (("facts",), ("run",), ("identity",), ("profile",), ("discovery",), ("chat",)):
            with self.subTest(command=argv[0]):
                status, printed = self.command(*argv)
                self.assertEqual(status, 1)
                self.assertIn("refusing", printed)
                self.assertNotIn("VERDICT", printed)

    def test_the_composed_command_needs_its_second_environment_and_its_decoy(self) -> None:
        for argv in (("composed",), ("composed", "--server-python", "python")):
            with self.subTest(argv=argv), self.assertRaises(SystemExit):
                with redirect_stdout(io.StringIO()), mock.patch("sys.stderr", io.StringIO()):
                    self.command(*argv)

    def test_the_plan_is_the_pinned_cases_and_names_each_decision(self) -> None:
        from glow_ordering_proof import composed_cases

        plan = composed_cases.plan()
        self.assertEqual(len(plan), composed_cases.CASE_COUNT)
        # Re-pinned by AC3-A: its one case, named below, after the suite's two journeys.
        self.assertEqual(len(plan), 57)
        self.assertEqual(len(set(plan)), len(plan))
        covered = {check for entry in composed_cases.CASES for check in entry.checks}
        self.assertEqual(
            covered,
            {"D2", "D3", "D5", "D6", "D7", "D14", "D10", "AT8", "D11", "D12", "D13"}
            # SV2-L's own checks, by its brief's numbers.
            | {"SV2-L 2", "SV2-L 10"}
            # SV3-P's own check, its brief's 11: the journey and the concurrency run.
            | {"SV3-P 11"}
            # SV2-L2's own check, its brief's 11: the worker's step, with the port's calls counted.
            | {"SV2-L2 11"}
            # SV2-S's own, its brief's 12 and 13: two sign-ups, each with their own start.
            | {"SV2-S 12", "SV2-S 13"}
            # AC3-A's own, its brief's 1 to 3 and 7: the two new reads, walked through a journey.
            | {"AC3-A 1", "AC3-A 2", "AC3-A 3", "AC3-A 7"},
        )
        # AC3-A's case waits for the worker to finish what is queued, as the journey does, so it
        # stands right after the two journeys and before the concurrency run, which leaves a queue.
        own = "ac3a.journey.the_one_list_and_the_other_persons_page"
        self.assertEqual([case_id for case_id in plan if case_id.startswith("ac3a.")], [own])
        self.assertEqual(plan[plan.index(own) - 1], "sv2s.two_sign_ups_each_with_their_own_start")
        self.assertLess(plan.index(own), plan.index("storm.every_writer_at_once_and_no_deadlock"))
        for case_id in (
            "routes.every_route_of_the_slices_answers",
            "database.identity_on_every_new_connection",
            "database.another_identity_is_refused_and_closed",
            # SV5 B (D10): the timeouts, the retention, and what the served process holds.
            "database.a_set_up_that_fails_in_another_thread_leaves_no_connection",
            "timeouts.the_servers_follow_its_request_timeout",
            "timeouts.the_migration_command_has_none",
            "timeouts.a_lock_held_against_each_slice_answers_retryable",
            # SV5 B-C1 (DM-112): a lock only a nested chat writer waits for, one for each place.
            "timeouts.a_match_held_against_an_unmatch_answers_retryable",
            "timeouts.a_profile_held_against_a_pause_answers_retryable",
            "timeouts.the_matches_held_against_a_like_that_matches_answers_retryable",
            "timeouts.a_read_before_a_slice_answers_the_same",
            "timeouts.a_transaction_left_idle_answers_the_same",
            "retention.expired_rows_go_500_a_run_and_live_ones_stay",
            "retention.settled_events_go_and_history_reads_the_same",
            "worker.renewal_checks_identity_then_locks_once",
            "worker.a_lost_connection_during_a_call",
            "worker.wrong_starts",
            "worker.process_stop_kill_and_takeover",
            "lanes.the_registry_and_missing_adapters",
            "lanes.all_delivery_types_and_a_later_commit",
            "lanes.event_only_photo_steps_and_state_recovery",
            # SV5 C2 (DM-114): one failed wake (R7), and the recheck a reorder put off (R6).
            "lanes.a_failed_wake_leaves_the_later_ones_their_turn",
            "lanes.a_reordered_photo_is_still_asked_about",
            # SV5 C2-C1 (DM-116): how long a failed wake waits, a session lost inside a step's own
            # transaction, an answer for another revision, and a text the port reads as blank.
            "lanes.neither_failed_nor_new_wakes_hold_the_other",
            "lanes.a_steps_lost_session_ends_its_lanes_turn",
            "chart.another_revisions_answer_is_not_accepted",
            "chart.a_birth_text_the_port_reads_as_blank_is_refused",
            # SV5 C2-C2 (DM-117): a photo's call that outlasts the session's idle limit.
            "lanes.slow_photo_calls_leave_the_later_lanes_their_turn",
            # SV5 C2 (D12): the chart step.
            "chart.the_worker_resolves_and_the_profile_shows",
            "chart.each_answer_and_the_sweep",
            "chart.checked_again_under_the_locks",
            # SV5 C2 (D14): the second journey, AC1's two commands and the concurrency run.
            "journey.the_photo_check_turned_on",
            "serve.one_origin_and_the_mailed_code",
            "serve.each_refusal_is_one_fixed_code",
            "storm.every_writer_at_once_and_no_deadlock",
            "storm.one_lock_order_turned_round_is_found",
            "process.it_holds_only_the_names_it_needs",
            "process.a_locks_timeout_answers_before_the_watchdog",
            "cache.table_is_what_createcachetable_makes",
            "cache.keyed_keys_and_more_than_300_live_rows",
            "journey.two_members_to_a_match",
            "process.each_refusal_is_one_fixed_code",
            "process.readiness_on_its_own_database_and_on_another",
            "process.a_sign_in_limit_is_shared_by_two_processes",
            "process.a_clean_stop_on_sigterm",
            # SV2-L (OD-64): the limit over HTTP, and the retention's step.
            "limits.two_commands_at_once_take_one_change",
            "retention.counted_changes_go_by_the_setting_in_force",
            # And its correction C1's (DM-120): the step beside a publication, in both orders.
            "retention.the_step_and_a_publication_wait_for_each_other",
            # SV2-L2 (OD-103): the same birth details ask the chart's port for nothing.
            "limits.the_same_birth_details_ask_for_no_chart",
        ):
            self.assertIn(case_id, plan)
        # The journey says, in the source, which parties the case plays.
        source = (PROOF_ROOT / "glow_ordering_proof" / "composed_cases.py").read_text(
            encoding="utf-8"
        )
        for played in (
            "THE CASE PLAYS THE PHONE'S MAILBOX",
            "THE CASE PLAYS THE PHONE'S UPLOAD AND THE PHOTO STORE",
            "THE CASE PLAYS THE WORKER",
            "THE CASE PLAYS THE ENGINE AND THE WORKER'S CHART STEP",
        ):
            self.assertIn(played, source)

    def test_every_case_begins_alone(self) -> None:
        # AC3-A's C2: the members of earlier cases are out of sight before the case runs, whatever
        # becomes of it, so no like of its own can miss the person it means among them.
        from glow_ordering_proof import composed_cases
        from glow_ordering_proof.identity_support import CaseFailed

        def ends(error: Exception | None) -> tuple[list[str], tuple[bool, str]]:
            steps: list[str] = []
            ctx = mock.Mock()
            ctx.discovery.hide_everyone.side_effect = lambda: steps.append("hidden")

            def body(given: Any) -> str:
                self.assertIs(given, ctx)
                steps.append("case")
                if error is not None:
                    raise error
                return "done"

            with mock.patch.object(
                composed_cases, "_clear_limits", lambda: steps.append("limits cleared")
            ):
                found = composed_cases.run_case(ctx, composed_cases.Case("a.case", ("D2",), body))
            return steps, found

        for error, found in (
            (None, (True, "done")),
            (CaseFailed("a reason"), (False, "FAILED: a reason")),
            (ValueError("a value"), (False, "ERROR: ValueError")),
        ):
            with self.subTest(error=type(error).__name__):
                self.assertEqual(ends(error), (["limits cleared", "hidden", "case"], found))

    def test_the_suite_calls_the_server_over_http_and_never_djangos_test_client(self) -> None:
        for name in (
            "composed_cases.py",
            "composed_suite.py",
            "composed_support.py",
            # AC3-A's own case module.
            "ac3a_composed_cases.py",
        ):
            source = (PROOF_ROOT / "glow_ordering_proof" / name).read_text(encoding="utf-8")
            with self.subTest(module=name):
                self.assertNotIn("django.test", source)
                self.assertNotIn("RequestFactory", source)
        support = (PROOF_ROOT / "glow_ordering_proof" / "composed_support.py").read_text(
            encoding="utf-8"
        )
        self.assertIn("http.client.HTTPConnection(HOST, self.port", support)
        self.assertIn('HOST = "127.0.0.1"', support)
        self.assertIn("from glow_server.wsgi import application", support)
        self.assertIn('[self.python, "-m", "glow_server.runtime"]', support)
        self.assertIn("process.send_signal(signal.SIGTERM)", support)


class ScanTests(ComposedCase):
    CLEAN = (
        "[composed] PASS a.case (D2) 0.0 s: ok\n"
        "composed secret scan: clean (67 secrets held; 0 found in 41 log records, 282 writes,"
        " the server processes' output and the results JSON)\n"
        "composed value scan: clean (24 member values held; 0 found in the same output)\n"
    )

    def setUp(self) -> None:
        super().setUp()
        job = self.secrets.job
        self.values = {
            "superuser-password": secrets.token_hex(24),
            "identity": "glow-app:" + secrets.token_hex(16),
            "decoy-identity": "glow-app:" + secrets.token_hex(16),
        }
        for name, value in self.values.items():
            (job / name).write_text(value + "\n", encoding="ascii")
        self.log = job / "composed.log"
        self.results = job / "composed-results.json"
        self.results.write_text(json.dumps({"cases": [{"detail": "ok"}]}), encoding="utf-8")

    def scan(self, log: str) -> tuple[int, str]:
        self.log.write_text(log, encoding="utf-8")
        printed = io.StringIO()
        with redirect_stdout(printed):
            status = composed_scan.main([str(self.secrets.job), str(self.log), str(self.results)])
        return status, printed.getvalue()

    def test_a_clean_log_passes_and_keeps_the_results(self) -> None:
        status, printed = self.scan(self.CLEAN)
        self.assertEqual(status, composed_scan.PASSED, printed)
        self.assertTrue(self.results.exists())

    def test_each_value_of_the_job_is_found_in_the_log_and_the_results_are_removed(self) -> None:
        planted = {
            **self.values,
            "the identity's own part": self.values["identity"].removeprefix("glow-app:"),
            "the decoy identity's own part": self.values["decoy-identity"].removeprefix(
                "glow-app:"
            ),
            "the SECRET_KEY": self.secrets.values["GLOW_DJANGO_SECRET_KEY"],
            "the role's password": self.secrets.values["GLOW_DATABASE_RUNTIME_SECRET"],
            "a line of the signing key": self.secrets.every_value()[5],
        }
        for name, value in planted.items():
            with self.subTest(value=name):
                self.results.write_text("{}", encoding="utf-8")
                status, printed = self.scan(self.CLEAN + f"a line holding {value} here\n")
                self.assertEqual(status, composed_scan.REFUSED)
                self.assertFalse(self.results.exists())
                self.assertNotIn(value, printed)
                # A whole identity is found twice: as itself, and by its run's part.
                found = 2 if name in ("identity", "decoy-identity") else 1
                self.assertIn(f"found in the composed suite's output: {found}", printed)

    def test_a_value_in_the_results_json_is_found(self) -> None:
        value = self.secrets.values["GLOW_DATABASE_RUNTIME_SECRET"]
        self.results.write_text(json.dumps({"cases": [{"detail": value}]}), encoding="utf-8")
        status, printed = self.scan(self.CLEAN)
        self.assertEqual(status, composed_scan.REFUSED)
        self.assertFalse(self.results.exists())
        self.assertNotIn(value, printed)

    def test_the_suites_own_scan_lines_must_each_say_clean_once(self) -> None:
        lines = self.CLEAN.splitlines(keepends=True)
        for name, log in (
            ("no secret line", lines[0] + lines[2]),
            ("no value line", lines[0] + lines[1]),
            ("a found secret", self.CLEAN.replace("; 0 found in 41 log", "; 1 found in 41 log")),
            ("FOUND", self.CLEAN.replace("secret scan: clean", "secret scan: FOUND")),
            ("two secret lines", self.CLEAN + lines[1]),
            ("the word elsewhere", lines[0] + "x composed secret scan: clean\n" + lines[2]),
        ):
            with self.subTest(log=name):
                self.results.write_text("{}", encoding="utf-8")
                status, _ = self.scan(log)
                self.assertEqual(status, composed_scan.REFUSED)
                self.assertFalse(self.results.exists())

    def test_a_suite_that_held_or_read_nothing_is_refused(self) -> None:
        # DM-116, B2: a clean line about nothing shows nothing.
        for held in ("67 secrets", "41 log records", "282 writes", "24 member values"):
            with self.subTest(nothing=held):
                self.assertEqual(self.CLEAN.count(held), 1)
                self.results.write_text("{}", encoding="utf-8")
                none = re.sub(r"^\d+", "0", held)
                status, printed = self.scan(self.CLEAN.replace(held, none))
                self.assertEqual(status, composed_scan.REFUSED)
                self.assertIn("reported clean: False", printed)
                self.assertFalse(self.results.exists())

    def test_a_run_with_no_results_file_is_refused(self) -> None:
        self.results.unlink()
        status, printed = self.scan(self.CLEAN)
        self.assertEqual(status, composed_scan.REFUSED)
        self.assertIn("the composed results JSON is absent", printed)

    def test_a_suite_whose_cases_failed_still_shows_its_log(self) -> None:
        # The job then fails by the suite's own status.
        log = self.CLEAN.replace("PASS a.case (D2) 0.0 s: ok", "FAIL a.case (D2) 0.0 s: FAILED: x")
        self.assertIn("FAIL a.case", log)
        self.assertEqual(self.scan(log)[0], composed_scan.PASSED)
        self.assertTrue(self.results.exists())

    def test_a_line_that_is_not_recognized_is_not_called_clean(self) -> None:
        for prefix, other in (("secret", "value"), ("value", "secret")):
            with self.subTest(scan=prefix):
                self.results.write_text("{}", encoding="utf-8")
                status, printed = self.scan(self.CLEAN + f"composed {prefix} scan: something\n")
                self.assertEqual(status, composed_scan.REFUSED)
                self.assertIn(f"  composed {prefix} scan: not clean\n", printed)
                self.assertIn(f"  composed {other} scan: clean\n", printed)
                self.assertNotIn("something", printed)

    def test_a_withheld_log_says_which_scan_and_where_in_fixed_words(self) -> None:
        from glow_ordering_proof import composed_suite, profile_suite
        from glow_ordering_proof.profile_support import KINDS

        self.assertEqual(composed_scan.KINDS, tuple(KINDS.values()))
        capture = mock.Mock(records=[], written=[])
        self.assertEqual(
            composed_scan.TEXTS,
            (*profile_suite.output_texts(capture, "", ""), composed_suite.PROCESSES),
        )
        lines = self.CLEAN.splitlines(keepends=True)
        where = f"{KINDS['decimal']} in the log records"
        found = lines[2].replace("clean", "FOUND").replace("; 0 found", "; 1 found")
        planted = "planted-value-of-a-member"
        log = "".join(
            (
                *lines[:2],
                found,
                f"{composed_suite.VALUES_FOUND}: {where}\n",
                f"{composed_suite.VALUES_FOUND}: {where} {planted}\n",
                f"{composed_suite.VALUES_FOUND}: {planted}\n",
            )
        )
        status, printed = self.scan(log)
        self.assertEqual(status, composed_scan.REFUSED)
        self.assertIn("  composed secret scan: clean\n", printed)
        self.assertIn("  composed value scan: not clean\n", printed)
        self.assertEqual(printed.count(f"  composed value scan: {where}\n"), 1)
        self.assertNotIn(planted, printed)
        self.assertIn("  composed value scan: 0 result lines, not one\n", self.scan(lines[1])[1])
        self.assertNotIn("  composed", self.scan(self.CLEAN)[1])

    def test_a_missing_or_malformed_file_refuses_and_removes_the_results(self) -> None:
        for name in ("identity", "secrets/GLOW_JWT_SIGNING_KEY", "superuser-password"):
            with self.subTest(missing=name):
                target = self.secrets.job / name
                kept = target.read_bytes()
                target.unlink()
                self.results.write_text("{}", encoding="utf-8")
                status, printed = self.scan(self.CLEAN)
                self.assertEqual(status, composed_scan.REFUSED)
                self.assertIn("could not run", printed)
                self.assertFalse(self.results.exists())
                target.write_bytes(kept)
        (self.secrets.job / "identity").write_text("no-prefix-here\n", encoding="ascii")
        self.assertEqual(self.scan(self.CLEAN)[0], composed_scan.REFUSED)

    def test_the_scan_reads_exactly_the_files_the_job_writes(self) -> None:
        step = workflow_step(JOB, "Generate the disposable database's credentials")
        written = set(re.findall(r'"\$dir/([A-Za-z0-9._/-]+)"', step)) - {"create-role.sql"}
        written.discard("secrets")
        self.assertEqual(written, {*composed_scan.VALUE_FILES, *composed_scan.KEY_FILES})
        self.assertEqual(
            {name.removeprefix("secrets/") for name in written if name.startswith("secrets/")},
            set(SLOTS),
        )
        # The suite's own result lines are the ones the scan reads.
        from glow_ordering_proof import composed_suite

        for (prefix, _), own in zip(
            composed_scan.SUITE_RESULT_LINES,
            (composed_suite.SCAN_CLEAN, composed_suite.VALUES_CLEAN),
            strict=True,
        ):
            self.assertTrue(own.startswith(prefix))
        self.assertTrue(composed_scan.suite_reported_clean(self.CLEAN))


class WorkflowTests(unittest.TestCase):
    """The job "Database proof checks (composed)" (the brief's D14)."""

    def test_the_credentials_are_generated_masked_and_written_privately(self) -> None:
        step = workflow_step(JOB, "Generate the disposable database's credentials")
        events = credentials_prelude(step)
        generated = [name for kind, name in events if kind == "generated"]
        masked = [name for kind, name in events if kind == "masked"]
        # Every single-line value is masked before any line that can print or write.
        self.assertEqual(
            generated,
            ["superuser_password", "role_password", "identity_token", "decoy_token", "secret_key"],
        )
        self.assertEqual(masked, generated)
        lines = script_lines(step)
        self.assertLess(lines.index("set +x"), lines.index("umask 077"))
        self.assertIn('mkdir -m 700 "$dir/secrets"', lines)
        self.assertIn('identity="glow-app:$identity_token"', lines)
        self.assertIn('decoy_identity="glow-app:$decoy_token"', lines)
        self.assertIn(
            'test "$identity_token" != "$decoy_token"'
            ' || { echo "the identities are not distinct; refusing"; exit 1; }',
            lines,
        )
        # One file for each slot, named as the slot; the signing key is never in a variable.
        self.assertIn(
            """printf '%s\\n' "$role_password" > "$dir/secrets/GLOW_DATABASE_RUNTIME_SECRET\"""",
            lines,
        )
        self.assertIn(
            """printf '%s\\n' "$secret_key" > "$dir/secrets/GLOW_DJANGO_SECRET_KEY\"""", lines
        )
        self.assertIn("""python - "$dir/secrets/GLOW_JWT_SIGNING_KEY" <<'PYTHON'""", lines)
        self.assertIn(
            "descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)", lines
        )
        # Both databases belong to the non-superuser role, each with its own identity.
        (role,) = [line for line in lines if line.startswith('printf "CREATE ROLE glow_proof')]
        self.assertIn("NOSUPERUSER NOCREATEDB NOCREATEROLE", role)
        self.assertIn("CREATE DATABASE glow_composed_proof OWNER glow_proof", role)
        self.assertIn("COMMENT ON DATABASE glow_composed_proof IS '%s'", role)
        self.assertIn("CREATE DATABASE glow_proof OWNER glow_proof", role)
        self.assertTrue(
            role.endswith('"$role_password" "$identity" "$decoy_identity" > "$dir/create-role.sql"')
        )
        # Nothing reaches another step through the environment file or an output but the two
        # names that are no secret.
        outputs = [line for line in lines if "GITHUB_OUTPUT" in line or "GITHUB_ENV" in line]
        self.assertEqual(
            outputs,
            [
                'echo "dir=$dir" >> "$GITHUB_OUTPUT"',
                'echo "container=glow-proof-db-composed-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}"'
                ' >> "$GITHUB_OUTPUT"',
            ],
        )

    def test_the_real_server_starts_from_an_environment_of_its_own_lock_alone(self) -> None:
        step = workflow_step(JOB, "SV5: install the composed server's own lock, alone")
        lines = script_lines(step)
        self.assertIn('python -m venv "$RUNNER_TEMP/glow-server-env"', lines)
        self.assertIn(
            '"$RUNNER_TEMP/glow-server-env/bin/python" -m pip install --require-hashes'
            " --only-binary=:all: -r ../../services/api/requirements-server.lock",
            lines,
        )
        self.assertIn('"$RUNNER_TEMP/glow-server-env/bin/python" -m pip check', lines)
        installs = [
            line for line in "\n".join(workflow_steps(JOB)).splitlines() if "pip install" in line
        ]
        self.assertEqual(len(installs), 2)
        self.assertIn("-r requirements-dev.lock", installs[0])
        # Every step that starts the server names that interpreter, from the step's output.
        for prefix in (
            "SV5: show that dbshell is refused under the composed settings",
            "SV5: show the composed database refuses the decoy database's identity",
            "SV5: run the composed suite",
            "SV5: show that a second composed run on the used database",
        ):
            with self.subTest(step=prefix):
                self.assertIn(
                    "          SERVER_PYTHON: ${{ steps.server.outputs.python }}\n",
                    workflow_step(JOB, prefix),
                )

    def test_every_command_has_the_servers_own_variables_in_its_own_clean_environment(self) -> None:
        joined = "\n".join(workflow_steps(JOB)).replace("\\\n", " ")
        commands = [re.sub(r"\s+", " ", line).strip() for line in joined.splitlines()]
        under = [
            line
            for line in commands
            if "DJANGO_SETTINGS_MODULE=" in line and not line.startswith("#")
        ]
        self.assertEqual(len(under), 5)
        for line in under:
            with self.subTest(line=line[:60]):
                self.assertIn('env -i PATH="$PATH" HOME="$HOME" LANG=C.UTF-8 GLOW_ENV=test ', line)
                for given in (
                    "GLOW_PERSISTENCE_ADAPTER=postgresql",
                    "GLOW_DATABASE_HOST=127.0.0.1",
                    "GLOW_DATABASE_PORT=5433",
                    "GLOW_DATABASE_NAME=glow_composed_proof",
                    "GLOW_DATABASE_USER=glow_proof",
                    'GLOW_SECRETS_DIR="$DIR/secrets"',
                    "GLOW_FEATURE_MAIL=true",
                ):
                    self.assertIn(given, line)
                self.assertRegex(line, r'GLOW_DATABASE_IDENTITY="\$\(cat "\$DIR/(\$1|identity)"\)"')
        # No name the loader refuses is given to any command, and no password is in a variable.
        text = "\n".join(line for line in workflow_job(JOB) if not line.strip().startswith("#"))
        for name in ("PROOF_DB_", "PGPASS", "DATABASE_URL", "passfile", "docker inspect"):
            self.assertNotIn(name, text)
        self.assertEqual(
            sorted(set(re.findall(r"DJANGO_SETTINGS_MODULE=([a-z_.]+)", text))),
            ["glow_ordering_proof.composed_settings", "glow_server.settings"],
        )

    def assert_in_order(
        self, lines: list[str], sequence: list[str], together: list[tuple[str, str]]
    ) -> None:
        """Each line of ``sequence`` is a whole line of the script, once, in this order; and the
        second of each pair of ``together`` comes straight after the first."""
        for line in sequence:
            with self.subTest(line=line):
                self.assertEqual(lines.count(line), 1)
        at = [lines.index(line) for line in sequence if line in lines]
        self.assertEqual(at, sorted(at))
        for first, second in together:
            with self.subTest(after=first):
                self.assertEqual(lines.index(second), lines.index(first) + 1)

    def test_the_decoy_step_fails_unless_every_part_of_it_holds(self) -> None:
        # SV5 A2-C2, as the chat suite's test pins its own step: the decoy exists with an identity
        # of its own; the refusal is there; no schema's relations changed; and none is outside
        # PostgreSQL's own schemas. Each failure reaches ``test "$fail" = 0``.
        step = workflow_step(JOB, "SV5: show the composed database refuses the decoy")
        self.assertIn("        shell: bash\n", step)
        refused = (
            "composed decoy-identity python -m django migrate --verbosity 1"
            ' > "$DIR/composed-wrong-identity.log" 2>&1'
        )
        compared = (
            'cmp -s "$DIR/composed-relations-before.txt" "$DIR/composed-relations-after.txt" \\'
        )
        changed = '|| { echo "FAIL: a schema\'s relation count changed"; fail=1; }'
        missing = 'echo "FAIL: the refusal message is missing (diagnostics withheld)"; fail=1'
        outside = 'if [ "$outside_before" != 0 ] || [ "$outside_after" != 0 ]; then'
        found_outside = (
            'echo "FAIL: a relation exists outside information_schema and the pg_ schemas"; fail=1'
        )
        self.assert_in_order(
            script_lines(step),
            [
                "docker exec \"$CONTAINER\" psql -X -q -At -F ' ' -v ON_ERROR_STOP=1 -U postgres"
                ' -d glow_composed_proof -c "$1"',
                'decoy=$(in_composed_db "SELECT count(*) FROM pg_catalog.pg_database WHERE datname'
                " = 'glow_proof' AND starts_with(shobj_description(oid, 'pg_database'),"
                " 'glow-app:')\")",
                'distinct=$(in_composed_db "SELECT shobj_description((SELECT oid FROM'
                " pg_catalog.pg_database WHERE datname = 'glow_proof'), 'pg_database') IS"
                " DISTINCT FROM shobj_description((SELECT oid FROM pg_catalog.pg_database WHERE"
                " datname = 'glow_composed_proof'), 'pg_database')\")",
                'if [ "$decoy" != 1 ] || [ "$distinct" != t ]; then echo "FAIL: the decoy database'
                ' or its own identity is missing"; exit 1; fi',
                'per_schema="SELECT n.nspname, count(c.oid) FROM pg_catalog.pg_namespace AS n LEFT'
                " JOIN pg_catalog.pg_class AS c ON c.relnamespace = n.oid GROUP BY n.nspname ORDER"
                ' BY n.nspname"',
                'outside_pg="SELECT count(c.oid) FROM pg_catalog.pg_class AS c JOIN'
                " pg_catalog.pg_namespace AS n ON c.relnamespace = n.oid WHERE n.nspname <>"
                " 'information_schema' AND NOT starts_with(n.nspname, 'pg_')\"",
                'in_composed_db "$per_schema" > "$DIR/composed-relations-before.txt"',
                'outside_before=$(in_composed_db "$outside_pg")',
                "set +e",
                refused,
                "status=$?",
                "set -e",
                'in_composed_db "$per_schema" > "$DIR/composed-relations-after.txt"',
                'outside_after=$(in_composed_db "$outside_pg")',
                "no_ledger=$(in_composed_db \"SELECT to_regclass('public.django_migrations') IS"
                ' NULL")',
                "refusal=$(grep -m 1 -F 'ForeignDatabase: refusing this database'"
                ' "$DIR/composed-wrong-identity.log" || true)',
                "fail=0",
                'if [ "$status" -eq 0 ]; then echo "FAIL: migrate with another database\'s'
                ' identity exited 0"; fail=1; fi',
                'if [ -n "$refusal" ]; then',
                "else",
                missing,
                compared,
                changed,
                outside,
                found_outside,
                'if [ "$no_ledger" != t ]; then echo "FAIL: django_migrations exists"; fail=1; fi',
                'test "$fail" = 0',
                "composed identity python -m django migrate --verbosity 1",
            ],
            together=[
                (refused, "status=$?"),
                ("else", missing),
                (compared, changed),
                (outside, found_outside),
            ],
        )

    def test_the_suites_output_is_shown_and_saved_only_on_its_scans_own_pass(self) -> None:
        # SV5 A2-C2: the status is the suite's own and the scan's result the scan's own; the
        # output the upload waits for is written once, on a pass and after the scan.
        step = workflow_step(JOB, "SV5: run the composed suite")
        self.assertIn("        shell: bash\n", step)
        self.assertIn("        id: composed\n", step)
        ran = (
            'composed python -m glow_ordering_proof composed --server-python "$SERVER_PYTHON"'
            " --decoy-database glow_proof --results .work/composed-results.json"
            ' > "$DIR/composed.log" 2>&1'
        )
        scanned = (
            'python -m glow_ordering_proof.composed_scan "$DIR" "$DIR/composed.log"'
            " .work/composed-results.json"
        )
        passed, output = 'if [ "$scan" -eq 0 ]; then', 'echo "scan=passed" >> "$GITHUB_OUTPUT"'
        lines = script_lines(step)
        self.assert_in_order(
            lines,
            [
                "set +e",
                ran,
                "status=$?",
                scanned,
                "scan=$?",
                "set -e",
                passed,
                output,
                "else",
                'if [ "$scan" -ne 0 ]; then echo "FAIL: the secret check did not pass"; exit 1; fi',
                'test "$status" -eq 0',
            ],
            together=[(ran, "status=$?"), (scanned, "scan=$?"), (passed, output)],
        )
        # Neither result is set again, and nothing else writes the output.
        job = "\n".join(workflow_steps(JOB))
        results = [line for line in lines if re.match(r"(scan|status)=", line)]
        self.assertEqual(results, ["status=$?", "scan=$?"])
        self.assertEqual(job.count("scan=passed"), 1)
        upload = workflow_step(JOB, "SV5: save the composed suite's results JSON")
        self.assertIn(
            "        if: ${{ always() && steps.composed.outputs.scan == 'passed' }}\n", upload
        )

    def test_the_steps_show_each_refusal_then_run_the_suite_and_scan_it(self) -> None:
        names = [step_name(step) for step in workflow_steps(JOB)]
        self.assertEqual(
            [name.split(":")[0] for name in names if name.startswith("SV5")], ["SV5"] * 6
        )
        refusals = workflow_step(JOB, "SV5: show that dbshell is refused under the composed")
        self.assertIn("'RefusedDatabase: refusing dbshell'", refusals)
        self.assertIn("'ForeignDatabase: refusing dbshell'", refusals)
        self.assertIn(
            'if [ "$status" -eq 0 ]; then echo "FAIL: dbshell exited 0"; exit 1; fi', refusals
        )
        # SV5 A2-C2: the exit status is the command's own, and a missing refusal fails the step.
        self.assert_in_order(
            script_lines(refusals),
            [
                "set +e",
                '"${@:3}" < /dev/null > "$DIR/composed-dbshell.log" 2>&1',
                "status=$?",
                "set -e",
                'refusal=$(grep -m 1 -F "$words" "$DIR/composed-dbshell.log" || true)',
                'if [ "$status" -eq 0 ]; then echo "FAIL: dbshell exited 0"; exit 1; fi',
                'if [ -z "$refusal" ]; then echo "FAIL: the dbshell refusal is missing'
                ' (diagnostics withheld)"; exit 1; fi',
                'echo "refusal: $refusal"',
            ],
            together=[('"${@:3}" < /dev/null > "$DIR/composed-dbshell.log" 2>&1', "status=$?")],
        )
        migrations = workflow_step(JOB, "SV5: show the composed database refuses the decoy")
        lines = script_lines(migrations)
        order = [
            "composed decoy-identity python -m django migrate --verbosity 1"
            ' > "$DIR/composed-wrong-identity.log" 2>&1',
            'test "$fail" = 0',
            "composed identity python -m glow_ordering_proof composed-readiness --server-python"
            ' "$SERVER_PYTHON" --expect not_ready',
            "composed identity python -m django migrate --verbosity 1",
            "composed identity python -m django makemigrations --check --dry-run",
            "composed identity python -m glow_ordering_proof composed-readiness --server-python"
            ' "$SERVER_PYTHON" --expect ready',
        ]
        at = [lines.index(line) for line in order]
        self.assertEqual(at, sorted(at))
        self.assertIn("'ForeignDatabase: refusing this database'", migrations)
        for check in (
            'if [ "$status" -eq 0 ]; then echo "FAIL: migrate with another database\'s identity'
            ' exited 0"; fail=1; fi',
            'if [ "$no_ledger" != t ]; then echo "FAIL: django_migrations exists"; fail=1; fi',
        ):
            self.assertIn(check, lines)
        suite = workflow_step(JOB, "SV5: run the composed suite")
        lines = script_lines(suite)
        ran = lines.index(
            'composed python -m glow_ordering_proof composed --server-python "$SERVER_PYTHON"'
            " --decoy-database glow_proof --results .work/composed-results.json"
            ' > "$DIR/composed.log" 2>&1'
        )
        scanned = lines.index(
            'python -m glow_ordering_proof.composed_scan "$DIR" "$DIR/composed.log"'
            " .work/composed-results.json"
        )
        shown = lines.index("""grep -v '^{"' "$DIR/composed.log" || true""")
        self.assertLess(ran, scanned)
        self.assertLess(scanned, shown)
        self.assertLess(lines.index('if [ "$scan" -eq 0 ]; then'), shown)
        self.assertIn(
            'if [ "$scan" -ne 0 ]; then echo "FAIL: the secret check did not pass"; exit 1; fi',
            lines,
        )
        self.assertIn('test "$status" -eq 0', lines)
        self.assertIn(
            'test "$decoy_relations" = 0 || { echo "FAIL: the decoy database holds a relation";'
            " exit 1; }",
            lines,
        )
        # The scan runs with no variable of the server's: it reads files.
        self.assertEqual(lines[scanned - 1], 'env -i PATH="$PATH" HOME="$HOME" LANG=C.UTF-8 \\')
        rerun = workflow_step(JOB, "SV5: show that a second composed run on the used database")
        self.assertIn("'refusing a used database'", rerun)
        self.assertIn(
            'if [ "$before" != "$after" ]; then echo "FAIL: the refused run changed the database";'
            " exit 1; fi",
            script_lines(rerun),
        )
        removal = workflow_step(JOB, "Remove the disposable database")
        self.assertIn("        if: always()\n", removal)
        self.assertIn('rm -rf "$RUNNER_TEMP/glow-server-env"', script_lines(removal))

    def test_no_file_mode_in_the_test_itself_is_loose(self) -> None:
        made = Secrets()
        try:
            self.assertEqual(stat.S_IMODE(made.root.stat().st_mode), 0o700)
            for slot in SLOTS:
                self.assertEqual(stat.S_IMODE((made.root / slot).stat().st_mode), 0o600)
        finally:
            made.close()


if __name__ == "__main__":
    unittest.main()
