"""SV5 A2 (its brief's D3; DM-107's AT2b): the composed server's own entrypoint,
``python -m glow_server.runtime``, on the served runtime's pattern.

The loader runs before any server or application import; the command line is fixed; the address is
loopback; one worker process and one thread; a refusal prints one fixed code and exits 78, with no
value; and the server is given the names it needs and no other (SV5 B). The server itself is
started, from its own lock's environment, by the composed suite's job
(``proofs/postgres-ordering``): this environment has no PostgreSQL driver.
"""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from typing import Any
from unittest import mock

from glow_server import loader, runtime
from tests.server_support import API_ROOT, SecretsDirectory, good_environ, process_environ

MARKER = "synthetic-build-boundary-secret"


class RuntimeCase(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = SecretsDirectory()
        self.addCleanup(self.directory.close)

    def environ(self, **changes: str | None) -> dict[str, str]:
        return good_environ(self.directory, **changes)


class CommandTests(RuntimeCase):
    def test_the_command_line_is_fixed_and_binds_loopback_only(self) -> None:
        for environment in ("development", "test"):
            command = runtime.runtime_command(self.environ(GLOW_ENV=environment, PORT="8123"))
            with self.subTest(environment=environment):
                # The whole of it, so that no option can be there twice (SV5 A2-C2).
                self.assertEqual(
                    command,
                    [
                        sys.executable,
                        "-m",
                        "gunicorn",
                        "--config",
                        "python:glow_server.gunicorn_conf",
                        "--bind",
                        "127.0.0.1:8123",
                        "--workers",
                        "1",
                        "--worker-class",
                        "sync",
                        "--threads",
                        "1",
                        "--timeout",
                        "10",
                        "--graceful-timeout",
                        "5",
                        "--keep-alive",
                        "2",
                        "--limit-request-line",
                        "2048",
                        "--limit-request-fields",
                        "32",
                        "--limit-request-field_size",
                        "4096",
                        "--forwarded-allow-ips",
                        "",
                        "--worker-tmp-dir",
                        "/tmp",
                        "--no-control-socket",
                        "--preload",
                        "glow_server.wsgi:application",
                    ],
                )
                self.assertEqual(command[:3], [sys.executable, "-m", "gunicorn"])
                self.assertEqual(command[-1], "glow_server.wsgi:application")
                options = dict(zip(command[3:-1:2], command[4:-1:2], strict=False))
                self.assertEqual(options["--bind"], "127.0.0.1:8123")
                self.assertEqual(options["--config"], "python:glow_server.gunicorn_conf")
                # One process and one thread, and the served runtime's request timeout.
                self.assertEqual(options["--workers"], "1")
                self.assertEqual(options["--worker-class"], "sync")
                self.assertEqual(options["--threads"], "1")
                self.assertEqual(options["--timeout"], "10")
                self.assertEqual(options["--forwarded-allow-ips"], "")
                self.assertIn("--preload", command)
                # The samples live in the worker's memory: it is never recycled by a count.
                self.assertNotIn("--max-requests", command)
                self.assertFalse(
                    any("manage.py" in value or "migrate" in value for value in command)
                )
                self.assertFalse(any("0.0.0.0" in value or "[::]" in value for value in command))
                for value in self.directory.every_value():
                    self.assertFalse(any(value in argument for argument in command))

    def test_the_timeout_is_the_configured_one(self) -> None:
        command = runtime.runtime_command(self.environ(GLOW_PROVIDER_TIMEOUT_SECONDS="7"))
        self.assertEqual(command[command.index("--timeout") + 1], "7")

    def test_an_invalid_port_or_an_override_is_refused_without_a_value(self) -> None:
        for overrides, code in (
            ({"PORT": "0"}, "port_invalid"),
            ({"PORT": "80"}, "port_invalid"),
            ({"PORT": "65536"}, "port_invalid"),
            ({"PORT": " 8000"}, "port_invalid"),
            ({"PORT": "８０００"}, "port_invalid"),
            ({"PORT": MARKER}, "port_invalid"),
            ({"GUNICORN_CMD_ARGS": "--bind=0.0.0.0:8000"}, "server_override_unsupported"),
            ({"DJANGO_SETTINGS_MODULE": "glow_api.settings"}, "settings_override_unsupported"),
            (
                {"DJANGO_SETTINGS_MODULE": "glow_persistence.static_settings"},
                "settings_override_unsupported",
            ),
        ):
            with self.subTest(overrides=tuple(overrides)):
                with self.assertRaises(loader.ServerRefused) as raised:
                    runtime.runtime_command(self.environ(**overrides))
                self.assertEqual(raised.exception.code, code)
                self.assertNotIn(MARKER, str(raised.exception))

    def test_a_socket_handed_over_is_refused_by_its_variables_presence(self) -> None:
        # SV5 A2-C2: Gunicorn would serve on a socket LISTEN_FDS and LISTEN_PID hand it, and not
        # on the address of ``--bind``. Any name of the family is refused, an empty value too.
        for name in ("LISTEN_FDS", "LISTEN_PID", "LISTEN_FDNAMES", "LISTEN_ANYTHING"):
            for value in ("1", "", MARKER):
                with self.subTest(name=name, value=value):
                    with self.assertRaises(loader.ServerRefused) as raised:
                        runtime.runtime_command(self.environ(**{name: value}))
                    self.assertEqual(raised.exception.code, "server_override_unsupported")
                    self.assertNotIn(MARKER, str(raised.exception))

    def test_gunicorn_reads_the_command_as_one_address_and_no_control_socket(self) -> None:
        # Gunicorn's own reading of the arguments (SV5 A2-C2), in a fresh process.
        code = (
            "import json, sys\n"
            "from gunicorn.app.wsgiapp import WSGIApplication\n"
            "sys.argv = json.loads(sys.argv[1])\n"
            "cfg = WSGIApplication().cfg\n"
            "print(json.dumps([cfg.bind, cfg.control_socket_disable, cfg.workers, cfg.threads]))\n"
        )
        command = runtime.runtime_command(self.environ(PORT="8123"))
        result = subprocess.run(
            [sys.executable, "-c", code, json.dumps(command[2:])],
            cwd=API_ROOT,
            env=process_environ(self.environ()),
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout), [["127.0.0.1:8123"], True, 1, 1])

    def test_the_loader_runs_before_any_server_or_application_import(self) -> None:
        # In a fresh process, building the command imports the loader and nothing a server or an
        # application is: no Django, no Gunicorn, no slice, no settings, no WSGI application and
        # no driver.
        code = (
            "import json, os, sys\n"
            "from glow_server import runtime\n"
            "command = runtime.runtime_command(dict(os.environ))\n"
            "print(json.dumps(sorted(name.split('.')[0] + ('.' + name.split('.')[1]"
            " if name.startswith('glow_server.') else '') for name in sys.modules)))\n"
        )
        result = subprocess.run(
            [sys.executable, "-c", code],
            cwd=API_ROOT,
            env=process_environ(self.environ()),
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        loaded = set(json.loads(result.stdout.strip().splitlines()[-1]))
        for forbidden in (
            "django",
            "gunicorn",
            "rest_framework",
            "allauth",
            "psycopg",
            "glow_identity",
            "glow_profiles",
            "glow_discovery",
            "glow_chat",
            "glow_notifications",
            "glow_persistence",
            "glow_server.settings",
            "glow_server.wsgi",
            "glow_server.urls",
            "glow_server.database",
            "glow_server.samples",
        ):
            with self.subTest(module=forbidden):
                self.assertNotIn(forbidden, loaded)
        self.assertLessEqual({"glow_server.loader", "glow_server.runtime"}, loaded)

    def test_the_entrypoint_checks_before_it_becomes_the_server(self) -> None:
        # The source's order: arguments, the command (its checks and the loader), then the
        # environment is made from the names it needs and the process replaced. Nothing else runs
        # between.
        source = (API_ROOT / "glow_server" / "runtime.py").read_text(encoding="utf-8")
        main = source[source.index("def main()") :]
        order = [
            "if len(sys.argv) != 1:",
            "command = runtime_command(os.environ)",
            "raise SystemExit(REFUSED_STATUS) from None",
            "environ = server_environ(os.environ)",
            "os.execvpe(command[0], command, environ)",
        ]
        at = [main.index(line) for line in order]
        self.assertEqual(at, sorted(at))
        self.assertEqual(runtime.SETTINGS, "glow_server.settings")
        self.assertEqual(runtime.REFUSED_STATUS, 78)

    def test_what_needs_no_secret_is_refused_before_a_secret_file_is_opened(self) -> None:
        # ER-9's other half (SV5 B): each of the three refusals, with a secrets directory that
        # would itself be refused if it were looked at.
        for changes, code in (
            ({"GUNICORN_CMD_ARGS": MARKER}, "server_override_unsupported"),
            ({"LISTEN_FDS": "1"}, "server_override_unsupported"),
            ({"DJANGO_SETTINGS_MODULE": "glow_api.settings"}, "settings_override_unsupported"),
            ({"PORT": "80"}, "port_invalid"),
        ):
            with self.subTest(changes=tuple(changes)):
                environ = self.environ(GLOW_SECRETS_DIR="/nonexistent/secrets", **changes)
                with mock.patch.object(loader.secret_files, "FileSecrets") as opened:
                    with self.assertRaises(loader.ServerRefused) as raised:
                        runtime.runtime_command(environ)
                self.assertEqual(raised.exception.code, code)
                opened.assert_not_called()
        # With none of them, the loader does look, and refuses.
        with self.assertRaises(loader.ServerRefused) as raised:
            runtime.runtime_command(self.environ(GLOW_SECRETS_DIR="/nonexistent/secrets"))
        self.assertEqual(raised.exception.code, "secrets_dir_invalid")


class _Watched(dict[str, str]):
    """An environment that says whose values were read."""

    def __init__(self, given: dict[str, str]) -> None:
        super().__init__(given)
        self.read: set[str] = set()

    def __getitem__(self, name: str) -> str:
        self.read.add(name)
        return super().__getitem__(name)

    def get(self, name: str, default: Any = None) -> Any:
        self.read.add(name)
        return super().get(name, default)

    def refuse(self, *args: Any) -> Any:
        raise AssertionError("every value was read at once")

    items = values = copy = pop = refuse


class EnvironmentTests(RuntimeCase):
    """SV5 B (DM-111's AX3b): what the entrypoint passes on to the server."""

    INHERITED = {
        "AWS_SECRET_ACCESS_KEY": MARKER,
        "GITHUB_TOKEN": MARKER,
        "SOME_PLATFORM_VALUE": MARKER,
        "PYTHONPATH": MARKER,
        "PYTHONSTARTUP": MARKER,
        "WEB_CONCURRENCY": "4",
        "FORWARDED_ALLOW_IPS": "*",
        "HTTPS_PROXY": MARKER,
    }

    def test_only_the_names_the_server_needs_are_passed_on(self) -> None:
        needed = {
            "PATH": "/usr/bin",
            "HOME": "/home/x",
            "LANG": "C.UTF-8",
            "LC_ALL": "C",
            "TZ": "UTC",
            "TMPDIR": "/tmp",
            "PYTHONDONTWRITEBYTECODE": "1",
            "PYTHONUNBUFFERED": "1",
        }
        self.assertEqual(sorted(runtime.PROCESS_NAMES), sorted(needed))
        own = self.environ(GLOW_PROVIDER_TIMEOUT_SECONDS="7", GLOW_ALLOWED_HOSTS="localhost")
        environ = _Watched({**own, **needed, **self.INHERITED, "PORT": "8123"})
        self.assertEqual(
            runtime.server_environ(environ),
            {**own, **needed, "DJANGO_SETTINGS_MODULE": "glow_server.settings"},
        )
        # Each by its own name, and no other value read.
        self.assertEqual(environ.read, {*own, *needed})

    def test_the_whole_start_reads_no_other_value(self) -> None:
        environ = _Watched({**self.environ(), **self.INHERITED, "PATH": "/usr/bin"})
        runtime.runtime_command(environ)
        runtime.server_environ(environ)
        self.assertEqual(environ.read & set(self.INHERITED), set())

    def test_every_name_the_loader_reads_is_passed_on_and_no_secret_slot(self) -> None:
        from glow_api.configuration_profiles import PROFILE_NAMES, SECRET_SLOT_NAMES

        passed = set(runtime.PASSED_ON)
        self.assertEqual(len(passed), len(runtime.PASSED_ON))
        self.assertLessEqual({*PROFILE_NAMES, *loader.SERVER_NAMES, loader.PERSISTENCE}, passed)
        self.assertEqual(passed & {*SECRET_SLOT_NAMES, "PORT", "DJANGO_SETTINGS_MODULE"}, set())
        # What was passed on starts the server again, from its own settings, in the same way.
        first = loader.load(self.environ())
        again = loader.load(runtime.server_environ(self.environ()))
        self.assertEqual(first.database, again.database)
        self.assertEqual(first.adapters, again.adapters)


class ProcessTests(RuntimeCase):
    def run_entrypoint(
        self, environ: dict[str, str], *arguments: str
    ) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, "-m", "glow_server.runtime", *arguments],
            cwd=API_ROOT,
            env=process_environ(environ),
            capture_output=True,
            text=True,
            check=False,
            timeout=30,
        )

    def test_the_actual_process_refuses_with_one_fixed_code_and_exit_78(self) -> None:
        cases: tuple[tuple[dict[str, str | None], str, list[str]], ...] = (
            ({"GLOW_ENV": None}, "environment_required", ["GLOW_ENV"]),
            ({"GLOW_ENV": "staging"}, "runtime_activation_unavailable", ["GLOW_ENV"]),
            ({"GLOW_ENV": "production"}, "runtime_activation_unavailable", ["GLOW_ENV"]),
            ({"DATABASE_URL": MARKER}, "inherited_connection", ["DATABASE_URL"]),
            ({"PGSSLMODE": MARKER}, "inherited_connection", ["PG*"]),
            ({"HDE_API_TOKEN": MARKER}, "inherited_connection", ["HDE_API_TOKEN"]),
            (
                {"GLOW_DJANGO_SECRET_KEY": MARKER},
                "inherited_connection",
                ["GLOW_DJANGO_SECRET_KEY"],
            ),
            (
                {"GLOW_DATABASE_HOST": "db.example.internal"},
                "database_host_not_local",
                ["GLOW_DATABASE_HOST"],
            ),
            (
                {"GLOW_DATABASE_IDENTITY": MARKER},
                "database_identity_malformed",
                ["GLOW_DATABASE_IDENTITY"],
            ),
            ({"GLOW_SERVICE_ROLE": "worker"}, "worker_unimplemented", ["GLOW_SERVICE_ROLE"]),
            ({"GLOW_FEATURE_MAIL": "false"}, "mail_required", ["GLOW_FEATURE_MAIL"]),
            ({"GLOW_SECRETS_DIR": None}, "secrets_dir_required", ["GLOW_SECRETS_DIR"]),
            ({"PORT": MARKER}, "port_invalid", ["PORT"]),
            ({"GUNICORN_CMD_ARGS": MARKER}, "server_override_unsupported", []),
            (
                {"DJANGO_SETTINGS_MODULE": "glow_api.settings"},
                "settings_override_unsupported",
                ["DJANGO_SETTINGS_MODULE"],
            ),
        )
        for changes, code, names in cases:
            with self.subTest(names=tuple(changes)):
                result = self.run_entrypoint(self.environ(**changes))
                self.assert_refused(result, code, names)

    def test_an_argument_is_refused(self) -> None:
        result = self.run_entrypoint(self.environ(), "--bind=0.0.0.0:8000")
        self.assert_refused(result, "arguments_unsupported", [])

    def test_a_bad_secret_file_is_refused_before_anything_starts(self) -> None:
        slot = "GLOW_DATABASE_RUNTIME_SECRET"
        (self.directory.root / slot).chmod(0o644)
        self.assert_refused(self.run_entrypoint(self.environ()), "secret_not_private", [slot])
        self.directory.remove(slot)
        self.assert_refused(self.run_entrypoint(self.environ()), "secret_missing", [slot])

    def assert_refused(
        self, result: subprocess.CompletedProcess[str], code: str, names: list[str]
    ) -> None:
        self.assertEqual(result.returncode, 78, result.stdout + result.stderr)
        printed = result.stdout + result.stderr
        # One line, and the whole of it is the fixed code and its names.
        self.assertEqual(result.stderr, "")
        self.assertEqual(
            json.loads(result.stdout), {"event": "runtime_refused", "code": code, "names": names}
        )
        self.assertEqual(len(result.stdout.strip().splitlines()), 1)
        self.assertNotIn("Traceback", printed)
        self.assertNotIn(MARKER, printed)
        self.assertNotIn(self.directory.path, printed)
        for value in self.directory.every_value():
            self.assertNotIn(value, printed)


if __name__ == "__main__":
    unittest.main()
