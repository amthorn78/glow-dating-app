"""SV5 A2 (its brief's D3; DM-107's AT2): the composed server's loader.

- It admits development and test only, and refuses ``staging`` and ``production`` before anything
  else is read.
- Its own names live in ``glow_server`` and nowhere else: the served runtime refuses each.
- A connection URL, a libpq name, every inherited name and every secret slot set as a variable are
  refused by presence, before any value is read.
- The database's host is a loopback address or a local socket's directory.
- Each secret is read once from its own file, which must be private; a missing, empty, linked or
  shared file refuses the start.
- Every refusal is one fixed code that may name a variable or a slot, and never holds a value or a
  path. No configuration object prints a value.
"""

from __future__ import annotations

import os
import pickle
import subprocess
import sys
import unittest
from collections.abc import Callable, Iterator, Mapping
from dataclasses import asdict
from typing import Any
from unittest import mock

from glow_api.configuration import ConfigurationError, load_configuration
from glow_api.configuration_profiles import (
    FEATURE_ADAPTERS,
    FORBIDDEN_CONNECTION_NAMES,
    PROFILE_NAMES,
    SECRET_SLOT_NAMES,
)
from glow_server import adapters, loader, secret_files
from tests.server_support import (
    API_ROOT,
    IDENTITY,
    SecretsDirectory,
    ec_pem,
    good_environ,
    process_environ,
    rsa_pem,
)

SYNTHETIC = "synthetic-supplied-value-not-a-secret"


class Counting:
    """A secret source that counts what it is asked for."""

    def __init__(self, values: Mapping[str, str]) -> None:
        self.values = values
        self.asked: list[str] = []

    def secret(self, slot: str) -> str:
        self.asked.append(slot)
        return self.values[slot]


class OnlyTheEnvironment(Mapping[str, str]):
    """An environment in which reading anything but ``GLOW_ENV`` fails the test."""

    def __init__(self, environment: str, names: tuple[str, ...]) -> None:
        self.environment = environment
        self.names = names

    def __iter__(self) -> Iterator[str]:
        raise AssertionError("the names were listed")

    def __len__(self) -> int:
        raise AssertionError("the names were counted")

    def __getitem__(self, name: str) -> str:
        if name == "GLOW_ENV":
            return self.environment
        raise AssertionError(f"{name} was read")


class Recording(Mapping[str, str]):
    """An environment that records each name whose value is read. ``Mapping`` makes every route
    but the list of names from ``__getitem__``, ``in`` included, as ``os.environ`` does."""

    def __init__(self, values: Mapping[str, str]) -> None:
        self._values = dict(values)
        self.read: set[str] = set()

    def __iter__(self) -> Iterator[str]:
        return iter(self._values)

    def __len__(self) -> int:
        return len(self._values)

    def __getitem__(self, name: str) -> str:
        value = self._values[name]
        self.read.add(name)
        return value

    def copy(self) -> dict[str, str]:
        return dict(self)


class LoaderCase(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = SecretsDirectory()
        self.addCleanup(self.directory.close)

    def environ(self, **changes: str | None) -> dict[str, str]:
        return good_environ(self.directory, **changes)

    def refused(self, environ: Mapping[str, str], source: Any = None) -> loader.ServerRefused:
        with self.assertRaises(loader.ServerRefused) as raised:
            loader.load(environ, source)
        refusal = raised.exception
        self.assert_names_no_value(refusal, environ)
        return refusal

    def assert_names_no_value(
        self, refusal: loader.ServerRefused, environ: Mapping[str, str]
    ) -> None:
        """The refusal is a code and names: nothing that was supplied, no path, no secret."""
        text = f"{refusal} {refusal.safe_message()} {refusal.args!r}"
        self.assertRegex(refusal.code, r"^[a-z_]+$")
        for name in refusal.names:
            self.assertRegex(name, r"^[A-Z][A-Z0-9_]*\*?$")
        self.assertNotIn(self.directory.path, text)
        self.assertNotIn(SYNTHETIC, text)
        for value in self.directory.every_value():
            self.assertNotIn(value, text)
        if isinstance(environ, dict):
            for name, value in environ.items():
                if len(value) >= 12 and name != "GLOW_PERSISTENCE_ADAPTER":
                    self.assertNotIn(value, text, name)


class AdmittedTests(LoaderCase):
    def test_development_and_test_load(self) -> None:
        for environment in ("development", "test"):
            with self.subTest(environment=environment):
                configuration = loader.load(self.environ(GLOW_ENV=environment))
                self.assertEqual(configuration.environment, environment)
                target = configuration.database
                self.assertEqual(
                    (target.host, target.port, target.name, target.user, target.identity),
                    ("127.0.0.1", 5433, "glow_app_test", "glow_app", IDENTITY),
                )
                for slot in secret_files.SLOTS:
                    self.assertEqual(
                        configuration.secrets.value(slot).strip(),
                        self.directory.values[slot].strip(),
                    )
                self.assertEqual(configuration.timeout_seconds, 10)
                self.assertIn("127.0.0.1", configuration.allowed_hosts)

    def test_a_local_socket_and_each_loopback_address_are_admitted(self) -> None:
        for host in ("127.0.0.1", "localhost", "::1", "/var/run/postgresql"):
            with self.subTest(host=host):
                configuration = loader.load(self.environ(GLOW_DATABASE_HOST=host))
                self.assertEqual(configuration.database.host, host)
                self.assertEqual(configuration.database.unix_socket, host.startswith("/"))

    def test_each_secret_is_read_once(self) -> None:
        source = Counting(
            {
                slot: self.directory.values[slot]
                if slot == secret_files.JWT_SIGNING_KEY
                else self.directory.values[slot] + "\n"
                for slot in secret_files.SLOTS
            }
        )
        loader.load(self.environ(), source)
        self.assertEqual(sorted(source.asked), sorted(secret_files.SLOTS))
        self.assertEqual(len(source.asked), len(secret_files.SLOTS))

    def test_no_configuration_object_prints_a_value(self) -> None:
        configuration = loader.load(self.environ())
        shown = " ".join(
            (
                repr(configuration),
                str(configuration),
                repr(configuration.database),
                repr(configuration.secrets),
                str(configuration.secrets),
                f"{configuration.secrets}",
                format(configuration.secrets),
            )
        )
        self.assertEqual(repr(configuration), "ServerConfiguration(environment='test')")
        for value in (
            *self.directory.every_value(),
            IDENTITY,
            "glow_app_test",
            "5433",
            self.directory.path,
        ):
            self.assertNotIn(value, shown)
        # Nor can the secrets be dumped by the usual ways of dumping an object.
        self.assertFalse(hasattr(configuration.secrets, "__dict__"))
        with self.assertRaises(TypeError):
            pickle.dumps(configuration.secrets)
        with self.assertRaises(TypeError):
            asdict(configuration)

    def test_the_slots_are_the_runtimes_and_the_names_are_not(self) -> None:
        # The three slots are names the served runtime refuses as slots; the server's own names are
        # in no list that runtime reads.
        self.assertEqual(
            set(secret_files.SLOTS),
            {"GLOW_DJANGO_SECRET_KEY", "GLOW_DATABASE_RUNTIME_SECRET", "GLOW_JWT_SIGNING_KEY"},
        )
        self.assertLessEqual(set(secret_files.SLOTS), SECRET_SLOT_NAMES)
        self.assertEqual(
            set(loader.SERVER_NAMES),
            {
                "GLOW_DATABASE_HOST",
                "GLOW_DATABASE_PORT",
                "GLOW_DATABASE_NAME",
                "GLOW_DATABASE_USER",
                "GLOW_DATABASE_IDENTITY",
                "GLOW_SECRETS_DIR",
            },
        )
        for name in loader.SERVER_NAMES:
            with self.subTest(name=name):
                self.assertNotIn(name, PROFILE_NAMES)
                self.assertNotIn(name, SECRET_SLOT_NAMES)
                self.assertNotIn(name, FORBIDDEN_CONNECTION_NAMES)


class EnvironmentTests(LoaderCase):
    def test_staging_and_production_are_refused_before_anything_else_is_read(self) -> None:
        for environment in ("staging", "production"):
            with self.subTest(environment=environment):
                # No other name is read or listed, and no secret is asked for.
                source = Counting({})
                with self.assertRaises(loader.ServerRefused) as raised:
                    loader.load(OnlyTheEnvironment(environment, loader.SERVER_NAMES), source)
                self.assertEqual(
                    (raised.exception.code, raised.exception.names),
                    ("runtime_activation_unavailable", ("GLOW_ENV",)),
                )
                self.assertEqual(source.asked, [])
                # And with everything else in order, still.
                refusal = self.refused(self.environ(GLOW_ENV=environment))
                self.assertEqual(refusal.code, "runtime_activation_unavailable")

    def test_a_missing_or_unknown_environment_is_refused(self) -> None:
        self.assertEqual(self.refused(self.environ(GLOW_ENV=None)).code, "environment_required")
        for value in ("", "Test", "TEST", "test ", "local", SYNTHETIC):
            with self.subTest(value=value):
                refusal = self.refused(self.environ(GLOW_ENV=value))
                self.assertEqual(
                    (refusal.code, refusal.names), ("environment_unsupported", ("GLOW_ENV",))
                )


class PresenceTests(LoaderCase):
    def test_a_connection_name_is_refused_by_presence(self) -> None:
        for name in (
            "DATABASE_URL",
            "GLOW_DATABASE_URL",
            "PGPASSWORD",
            "PGHOST",
            "HD_API_KEY",
            "GEO_API_KEY",
            "REDIS_URL",
            "STREAM_API_SECRET",
            "DATABASE_PUBLIC_URL",
        ):
            with self.subTest(name=name):
                refusal = self.refused(self.environ(**{name: SYNTHETIC}))
                self.assertEqual((refusal.code, refusal.names), ("inherited_connection", (name,)))
                # An empty value too: presence alone.
                self.assertEqual(
                    self.refused(self.environ(**{name: ""})).code, "inherited_connection"
                )

    def test_a_name_refused_by_its_prefix_is_named_as_its_family(self) -> None:
        for name, family in (
            ("PGSSLMODE", "PG*"),
            ("PGOPTIONS", "PG*"),
            ("POSTGRES_DB", "POSTGRES_*"),
            ("REDISHOST", "REDIS*"),
            ("STREAM_APP_ID", "STREAM_*"),
            (f"PG{SYNTHETIC.upper().replace('-', '_')}", "PG*"),
        ):
            with self.subTest(name=name):
                refusal = self.refused(self.environ(**{name: SYNTHETIC}))
                self.assertEqual((refusal.code, refusal.names), ("inherited_connection", (family,)))
                self.assertNotIn(name, str(refusal))

    def test_a_secret_taken_from_the_environment_is_refused(self) -> None:
        # Each slot set as a variable is refused by presence, the server's own three included: a
        # secret comes from its file or not at all.
        for slot in sorted(SECRET_SLOT_NAMES):
            with self.subTest(slot=slot):
                source = Counting({})
                refusal = self.refused(self.environ(**{slot: SYNTHETIC}), source)
                self.assertEqual((refusal.code, refusal.names), ("inherited_connection", (slot,)))
                self.assertEqual(source.asked, [])

    def test_no_value_is_read_but_those_of_the_servers_own_names(self) -> None:
        # The control: the mapping records a read by any route.
        routes: tuple[tuple[str, Callable[[Mapping[str, str]], object]], ...] = (
            ("[]", lambda environ: environ["DATABASE_URL"]),
            ("get", lambda environ: environ.get("DATABASE_URL")),
            ("in", lambda environ: "DATABASE_URL" in environ),
            ("items", lambda environ: list(environ.items())),
            ("values", lambda environ: list(environ.values())),
            ("copy", lambda environ: environ.copy()),  # type: ignore[attr-defined]
            ("dict", lambda environ: dict(environ)),
            ("**", lambda environ: {**environ}),
        )
        for route, read in routes:
            with self.subTest(route=route):
                recording = Recording({"DATABASE_URL": SYNTHETIC})
                self.assertEqual((list(recording), recording.read), (["DATABASE_URL"], set()))
                read(recording)
                self.assertEqual(recording.read, {"DATABASE_URL"})
        own = {*PROFILE_NAMES, *loader.SERVER_NAMES, loader.PERSISTENCE}
        # A name of each kind that is refused by presence, and how the refusal names it.
        for kind, name, label in (
            ("a connection URL", "DATABASE_URL", "DATABASE_URL"),
            ("a listed connection name", "HD_API_KEY", "HD_API_KEY"),
            ("a listed inherited name", "DATABASE_PUBLIC_URL", "DATABASE_PUBLIC_URL"),
            ("a name refused by its prefix", "PGSSLMODE", "PG*"),
            ("a secret slot", "GLOW_JWT_SIGNING_KEY", "GLOW_JWT_SIGNING_KEY"),
        ):
            with self.subTest(kind=kind):
                recording = Recording(self.environ(**{name: SYNTHETIC}))
                refusal = self.refused(recording)
                self.assertEqual((refusal.code, refusal.names), ("inherited_connection", (label,)))
                self.assertNotIn(name, recording.read)
                self.assertLessEqual(recording.read, own)
        # An admitted start, with inherited names beside it that nothing refuses.
        with self.subTest(kind="an admitted start"):
            admitted = self.environ()
            inherited = dict.fromkeys(
                ("AWS_SECRET_ACCESS_KEY", "GITHUB_TOKEN", "EXPO_PUBLIC_GLOW_MODE"), SYNTHETIC
            )
            recording = Recording({**admitted, **inherited})
            self.assertEqual(loader.load(recording).environment, "test")
            self.assertEqual(recording.read, set(admitted))
            self.assertLessEqual(recording.read, own)

    def test_an_unknown_glow_name_is_refused(self) -> None:
        for name in ("GLOW_DATABASE_PASSWORD", "GLOW_DATABASE_SSLMODE", "GLOW_SECRET_KEY"):
            with self.subTest(name=name):
                refusal = self.refused(self.environ(**{name: SYNTHETIC}))
                self.assertEqual((refusal.code, refusal.names), ("unknown_glow_variable", ()))


class ServedRuntimeTests(LoaderCase):
    """The names the composed server reads are refused by the served runtime, which does not
    change (DM-107's AT2b)."""

    def test_the_served_runtime_refuses_each_new_name(self) -> None:
        for name in loader.SERVER_NAMES:
            with self.subTest(name=name):
                with self.assertRaises(ConfigurationError) as raised:
                    load_configuration({"GLOW_ENV": "test", name: self.environ()[name]})
                self.assertEqual(raised.exception.code, "unknown_glow_variable")
                self.assertNotIn(self.environ()[name], str(raised.exception))

    def test_the_served_runtime_refuses_what_the_server_accepts(self) -> None:
        for change, code in (
            ({"GLOW_PERSISTENCE_ADAPTER": "postgresql"}, "storage_mode_conflict"),
            ({"GLOW_SERVICE_ROLE": "worker"}, "capability_unimplemented"),
            ({"GLOW_FEATURE_MAIL": "true"}, "capability_unimplemented"),
            ({"GLOW_JWT_SIGNING_KEY": SYNTHETIC}, "inherited_connection"),
        ):
            with self.subTest(change=tuple(change)):
                with self.assertRaises(ConfigurationError) as raised:
                    load_configuration({"GLOW_ENV": "test", **change})
                self.assertEqual(raised.exception.code, code)
                self.assertNotIn(SYNTHETIC, str(raised.exception))
        # The whole of an environment the server admits.
        with self.assertRaises(ConfigurationError):
            load_configuration(self.environ())


class DatabaseNameTests(LoaderCase):
    def test_the_database_must_be_postgresql(self) -> None:
        for value in (None, "", "disabled", "sqlite", SYNTHETIC):
            with self.subTest(value=value):
                refusal = self.refused(self.environ(GLOW_PERSISTENCE_ADAPTER=value))
                self.assertEqual(
                    (refusal.code, refusal.names),
                    ("persistence_required", ("GLOW_PERSISTENCE_ADAPTER",)),
                )

    def test_each_database_name_is_required(self) -> None:
        for name in loader.DATABASE_NAMES:
            for value in (None, ""):
                with self.subTest(name=name, value=value):
                    refusal = self.refused(self.environ(**{name: value}))
                    self.assertEqual(
                        (refusal.code, refusal.names), ("database_setting_required", (name,))
                    )

    def test_a_host_that_is_not_this_machine_is_refused(self) -> None:
        for host in (
            "db.example.internal",
            "10.0.0.5",
            "192.168.1.10",
            "0.0.0.0",
            "127.0.0.2",
            "[::1]",
            "localhost.",
            "LOCALHOST",
            "postgres.railway.internal",
            "relative/socket",
            "127.0.0.1,db.example.internal",
            "127.0.0.1 ",
            # SV5 A2-C2: a list that begins as a socket's directory, and what is no directory.
            "/var/run/postgresql,db.example.internal",
            "/var/run/postgresql,/tmp",
            "/,127.0.0.2",
            "/",
            "/var/run/postgresql/",
            "//var/run",
            "/var/run/postgresql\n",
            "/var/run/post gresql",
            "/var/run\x00/postgresql",
        ):
            with self.subTest(host=host):
                refusal = self.refused(self.environ(GLOW_DATABASE_HOST=host))
                self.assertEqual(
                    (refusal.code, refusal.names),
                    ("database_host_not_local", ("GLOW_DATABASE_HOST",)),
                )

    def test_a_malformed_port_name_user_or_identity_is_refused(self) -> None:
        cases: tuple[tuple[str, str, str], ...] = (
            ("GLOW_DATABASE_PORT", "0", "database_port_invalid"),
            ("GLOW_DATABASE_PORT", "65536", "database_port_invalid"),
            ("GLOW_DATABASE_PORT", " 5433", "database_port_invalid"),
            ("GLOW_DATABASE_PORT", "5433;", "database_port_invalid"),
            ("GLOW_DATABASE_PORT", "５４３３", "database_port_invalid"),
            ("GLOW_DATABASE_NAME", "glow app", "database_identifier_invalid"),
            ("GLOW_DATABASE_NAME", "glow-app", "database_identifier_invalid"),
            ("GLOW_DATABASE_NAME", "railway;drop", "database_identifier_invalid"),
            ("GLOW_DATABASE_NAME", "a" * 64, "database_identifier_invalid"),
            ("GLOW_DATABASE_USER", "glow app", "database_identifier_invalid"),
            ("GLOW_DATABASE_USER", "1role", "database_identifier_invalid"),
            ("GLOW_DATABASE_IDENTITY", "glow-app:", "database_identity_malformed"),
            ("GLOW_DATABASE_IDENTITY", "glow-app:short", "database_identity_malformed"),
            ("GLOW_DATABASE_IDENTITY", "0123456789abcdef" * 2, "database_identity_malformed"),
            ("GLOW_DATABASE_IDENTITY", IDENTITY + " ", "database_identity_malformed"),
            ("GLOW_DATABASE_IDENTITY", IDENTITY.upper(), "database_identity_malformed"),
            ("GLOW_DATABASE_IDENTITY", IDENTITY + "\n", "database_identity_malformed"),
            ("GLOW_DATABASE_IDENTITY", "glow-app:" + "a" * 121, "database_identity_malformed"),
        )
        for name, value, code in cases:
            with self.subTest(name=name, value=value):
                refusal = self.refused(self.environ(**{name: value}))
                self.assertEqual((refusal.code, refusal.names), (code, (name,)))


class RoleAndFeatureTests(LoaderCase):
    def test_the_worker_role_is_admitted_and_reported(self) -> None:
        configuration = loader.load(self.environ(GLOW_SERVICE_ROLE="worker"))
        self.assertEqual(configuration.service_role, "worker")
        self.assertNotIn("worker", repr(configuration))
        self.assertEqual(
            self.refused(self.environ(GLOW_SERVICE_ROLE="cron")).code, "service_role_unsupported"
        )
        self.assertEqual(loader.load(self.environ(GLOW_SERVICE_ROLE="api")).environment, "test")

    def test_the_server_refuses_to_start_with_mail_off(self) -> None:
        for change in (
            {"GLOW_FEATURE_MAIL": None},
            {"GLOW_FEATURE_MAIL": "false"},
            {"GLOW_FEATURE_MAIL": "false", "GLOW_MAIL_ADAPTER": "disabled"},
        ):
            with self.subTest(change=change):
                refusal = self.refused(self.environ(**change))
                self.assertEqual(
                    (refusal.code, refusal.names), ("mail_required", ("GLOW_FEATURE_MAIL",))
                )

    def test_a_feature_that_is_off_names_no_adapter(self) -> None:
        configuration = loader.load(
            self.environ(
                GLOW_FEATURE_MEDIA=None,
                GLOW_FEATURE_CHAT=None,
                GLOW_FEATURE_PUSH=None,
                GLOW_FEATURE_COMPATIBILITY="false",
                GLOW_COMPATIBILITY_PROVIDER="disabled",
            )
        )
        chosen = configuration.adapters
        self.assertEqual(chosen.on, {"mail": "fixture"})
        self.assertEqual(chosen.off, ("compatibility", "media", "chat", "push"))
        # Only the mail backend, the cache and the chat provider's name are filled.
        self.assertEqual(
            set(chosen.settings), {"EMAIL_BACKEND", "CACHES", "GLOW_IDENTITY_CHAT_PROVIDER"}
        )

    def test_a_planned_live_adapter_is_refused_as_unimplemented(self) -> None:
        for feature, (planned, _) in FEATURE_ADAPTERS.items():
            if planned == "disabled" or feature == "billing":
                continue
            with self.subTest(feature=feature):
                refusal = self.refused(
                    self.environ(
                        **{adapters.switch(feature): "true", adapters.variable(feature): planned}
                    )
                )
                self.assertEqual(
                    (refusal.code, refusal.names),
                    ("live_adapter_unimplemented", (adapters.variable(feature),)),
                )

    def test_a_feature_with_no_adapter_here_cannot_be_turned_on(self) -> None:
        refusal = self.refused(
            self.environ(GLOW_FEATURE_MONITORING="true", GLOW_MONITORING_ADAPTER="fixture")
        )
        self.assertEqual(refusal.code, "adapter_unimplemented")
        self.assertEqual(
            self.refused(self.environ(GLOW_FEATURE_BILLING="true")).code, "billing_decision_pending"
        )

    def test_a_malformed_profile_value_is_refused_with_its_name(self) -> None:
        for change, code in (
            ({"GLOW_FEATURE_CHAT": "yes"}, "boolean_required"),
            ({"GLOW_DEBUG": "true"}, "unsafe_security_default"),
            ({"GLOW_ALLOWED_HOSTS": "api.example.com"}, "fixture_host_scope"),
            ({"GLOW_PROVIDER_TIMEOUT_SECONDS": "31"}, "integer_out_of_bounds"),
            ({"GLOW_BROKER_ADAPTER": "redis"}, "storage_mode_conflict"),
            ({"GLOW_RAILWAY_PROJECT_ID": SYNTHETIC}, "local_target_forbidden"),
        ):
            with self.subTest(change=tuple(change)):
                self.assertEqual(self.refused(self.environ(**change)).code, code)


class SecretFileTests(LoaderCase):
    def refusal_for(self, slot: str) -> tuple[str, tuple[str, ...]]:
        refusal = self.refused(self.environ())
        self.assertEqual(refusal.names, (slot,))
        return refusal.code, refusal.names

    def test_the_directory_must_be_named_absolute_real_and_private(self) -> None:
        relative = os.path.relpath(self.directory.path)
        outer = self.directory.root.parent
        link = outer / "link"
        link.symlink_to(self.directory.root)
        plain = outer / "a-file"
        plain.write_text("x", encoding="ascii")
        for value, code in (
            (None, "secrets_dir_required"),
            ("", "secrets_dir_required"),
            (relative, "secrets_dir_invalid"),
            (str(outer / "absent"), "secrets_dir_invalid"),
            (str(link), "secrets_dir_invalid"),
            (str(plain), "secrets_dir_invalid"),
        ):
            with self.subTest(value=value):
                refusal = self.refused(self.environ(GLOW_SECRETS_DIR=value))
                self.assertEqual((refusal.code, refusal.names), (code, ("GLOW_SECRETS_DIR",)))
        for mode in (0o750, 0o705, 0o701, 0o770, 0o777):
            with self.subTest(mode=oct(mode)):
                self.directory.root.chmod(mode)
                self.assertEqual(self.refused(self.environ()).code, "secrets_dir_invalid")
        self.directory.root.chmod(0o700)
        loader.load(self.environ())

    def test_a_missing_or_empty_file_refuses_the_start(self) -> None:
        for slot in secret_files.SLOTS:
            with self.subTest(slot=slot, case="missing"):
                kept = (self.directory.root / slot).read_bytes()
                self.directory.remove(slot)
                self.assertEqual(self.refusal_for(slot)[0], "secret_missing")
                self.directory.write(slot, b"")
                self.assertEqual(self.refusal_for(slot)[0], "secret_empty")
                self.directory.write(slot, kept)
        for slot in (secret_files.DJANGO_SECRET_KEY, secret_files.DATABASE_RUNTIME_SECRET):
            with self.subTest(slot=slot, case="only a line end"):
                kept = (self.directory.root / slot).read_bytes()
                self.directory.write(slot, "\n")
                self.assertEqual(self.refusal_for(slot)[0], "secret_empty")
                self.directory.write(slot, kept)

    def test_a_file_readable_by_others_refuses_the_start(self) -> None:
        for slot in secret_files.SLOTS:
            for mode in (0o640, 0o604, 0o644, 0o660, 0o606, 0o610, 0o601):
                with self.subTest(slot=slot, mode=oct(mode)):
                    (self.directory.root / slot).chmod(mode)
                    self.assertEqual(self.refusal_for(slot)[0], "secret_not_private")
                    (self.directory.root / slot).chmod(0o600)
        loader.load(self.environ())

    def test_a_symbolic_link_or_anything_but_a_regular_file_refuses_the_start(self) -> None:
        for slot in secret_files.SLOTS:
            with self.subTest(slot=slot):
                kept = (self.directory.root / slot).read_bytes()
                elsewhere = self.directory.write(f"real-{slot}", kept)
                self.directory.remove(slot)
                (self.directory.root / slot).symlink_to(elsewhere)
                self.assertEqual(self.refusal_for(slot)[0], "secret_not_private")
                (self.directory.root / slot).unlink()
                (self.directory.root / slot).mkdir(mode=0o700)
                self.assertEqual(self.refusal_for(slot)[0], "secret_not_private")
                (self.directory.root / slot).rmdir()
                elsewhere.unlink()
                self.directory.write(slot, kept)

    def test_a_fifo_in_a_files_place_is_refused_and_never_waited_on(self) -> None:
        # SV5 A2-C2. In a process with a time limit of its own: opening a FIFO that nothing
        # writes to waits for ever, and would hang this one.
        slot = secret_files.DATABASE_RUNTIME_SECRET
        self.directory.remove(slot)
        os.mkfifo(self.directory.root / slot, 0o600)
        code = (
            "import os\n"
            "from glow_server import loader\n"
            "try:\n"
            "    loader.load(os.environ)\n"
            "except loader.ServerRefused as refused:\n"
            "    print(refused.safe_message())\n"
        )
        try:
            result = subprocess.run(
                [sys.executable, "-c", code],
                cwd=API_ROOT,
                env=process_environ(self.environ()),
                capture_output=True,
                text=True,
                timeout=20,
                check=False,
            )
        except subprocess.TimeoutExpired:
            self.fail("the start waited on a FIFO")
        self.assertEqual(result.stdout.strip(), f"secret_not_private ({slot})", result.stderr)

    def test_a_directory_and_a_file_of_another_user_are_each_refused(self) -> None:
        # SV5 A2-C2: each owner's check on its own. The process's user is replaced for the one
        # check, so what is refused is the owner and nothing else about the directory or file.
        other = mock.patch.object(os, "geteuid", return_value=os.geteuid() + 1)
        with other, self.assertRaises(secret_files.SecretRefused) as refused:
            secret_files.FileSecrets(self.directory.path)
        self.assertEqual(
            (refused.exception.code, refused.exception.name),
            ("secrets_dir_invalid", "GLOW_SECRETS_DIR"),
        )
        source = secret_files.FileSecrets(self.directory.path)
        self.addCleanup(source.close)
        for slot in secret_files.SLOTS:
            with self.subTest(slot=slot):
                with other, self.assertRaises(secret_files.SecretRefused) as refused:
                    source.secret(slot)
                self.assertEqual(
                    (refused.exception.code, refused.exception.name), ("secret_not_private", slot)
                )
                self.assertEqual(source.secret(slot).strip(), self.directory.values[slot].strip())

    def test_a_file_that_does_not_hold_its_slots_value_refuses_the_start(self) -> None:
        key, password, signing = secret_files.SLOTS
        bad: tuple[tuple[str, str | bytes], ...] = (
            (key, "x" * 49),
            (key, "a" * 64),
            (key, "ab cd " * 20),
            (key, "django-insecure-" + "0123456789abcdef" * 4),
            *((key, placeholder * 2) for placeholder in secret_files.COMMITTED_PLACEHOLDERS),
            (key, "0123456789abcdef" * 4 + "\n" + "0123456789abcdef" * 4),
            (key, ("0123456789abcdef" * 4).encode() + b"\xff"),
            (key, "k" * (secret_files.MAX_FILE_BYTES + 1)),
            (password, "short"),
            (password, "a" * 32),
            (password, "0123456789 abcdef"),
            (signing, "not a key " * 10),
            (signing, rsa_pem(1024)),
            (signing, ec_pem()),
            (signing, rsa_pem(2048, b"synthetic-passphrase")),
        )
        for slot, text in bad:
            with self.subTest(slot=slot, length=len(text)):
                kept = (self.directory.root / slot).read_bytes()
                self.directory.write(slot, text)
                self.assertEqual(self.refusal_for(slot)[0], "secret_malformed")
                self.directory.write(slot, kept)
        loader.load(self.environ())

    def test_the_placeholders_are_the_ones_the_repository_commits(self) -> None:
        from tests.server_support import API_ROOT

        served = (API_ROOT / "glow_api" / "settings.py").read_text(encoding="utf-8")
        proof = (
            API_ROOT.parents[1]
            / "proofs"
            / "postgres-ordering"
            / "glow_ordering_proof"
            / "settings.py"
        ).read_text(encoding="utf-8")
        ordering, runtime = secret_files.COMMITTED_PLACEHOLDERS
        self.assertIn(f'SECRET_KEY = "{ordering}"', proof)
        self.assertIn(f'SECRET_KEY = "{runtime}"', served)

    def test_no_file_is_opened_for_a_configuration_that_is_refused_anyway(self) -> None:
        source = Counting({})
        for change in (
            {"GLOW_DATABASE_HOST": "db.example.internal"},
            {"GLOW_FEATURE_MAIL": "false"},
            {"DATABASE_URL": SYNTHETIC},
        ):
            with self.subTest(change=tuple(change)):
                self.refused(self.environ(**change), source)
        self.assertEqual(source.asked, [])


class ClosedCodeTests(LoaderCase):
    def test_every_code_of_the_servers_own_is_listed_once(self) -> None:
        self.assertEqual(len(loader.CODES), len(set(loader.CODES)))
        for code in loader.CODES:
            self.assertRegex(code, r"^[a-z_]+$")
        for name in (
            "runtime_activation_unavailable",
            "api_role_required",
            "worker_role_required",
            "chat_provider_mismatch",
            "persistence_required",
            "database_host_not_local",
            "secret_missing",
            "secret_not_private",
            "secret_empty",
            "secret_malformed",
            "mail_required",
            "sample_adapter_refused",
            "adapter_unimplemented",
            "loader_required",
        ):
            self.assertIn(name, loader.CODES)

    def test_a_process_in_which_the_loader_has_not_run_has_no_configuration(self) -> None:
        from tests.server_support import run_python

        result = run_python(
            "from glow_server import loader\n"
            "try:\n"
            "    loader.process_configuration()\n"
            "except loader.ServerRefused as refused:\n"
            "    print(refused.code)\n",
            self.environ(),
            settings=None,
        )
        self.assertEqual(result.stdout.strip(), "loader_required", result.stderr)


if __name__ == "__main__":
    unittest.main()
