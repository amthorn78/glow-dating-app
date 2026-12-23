"""SV5 C2 (its brief's D14), with no database: AC1's two proof commands, the journey's own rule,
the concurrency run's parts, and the job's scan of what its first commands print.

- **One origin** (``composed_serve.OneOrigin``): an API path is never answered with a file, and
  nothing outside the directory, no listing and nothing but a regular file is served.
- **The code** (``CodeListener``, ``composed_code``): one line each way, on loopback, and no answer
  to a browser's request.
- **Each command refuses** every settings module but the composed suite's, with a fixed code.
- **The journey** calls no step, no deliverer and no sweep, and seeds nothing.
- **The run** has an operation for each of its kinds, and its planted control changes one lock
  order in the proof and puts it back.
- **The suite's clocks** print nothing that can equal a value it holds.
"""

from __future__ import annotations

import ast
import io
import json
import os
import socket
import subprocess
import sys
import tempfile
import threading
import unittest
from contextlib import AbstractContextManager, nullcontext, redirect_stderr, redirect_stdout
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from unittest import mock

from glow_ordering_proof import composed_code, composed_scan, composed_support
from glow_ordering_proof import composed_serve as serving
from tests.test_composed_offline import JOB, PROOF_ROOT, SETTINGS, Secrets, run
from tests.test_identity_offline import script_lines, workflow_step

CASES = PROOF_ROOT / "glow_ordering_proof" / "composed_cases.py"


def application(environ: dict[str, Any], start_response: Any) -> list[bytes]:
    start_response("404 Not Found", [("Content-Type", "application/json")])
    return [b"the application: ", environ["PATH_INFO"].encode("latin-1")]


class OneOriginTests(unittest.TestCase):
    def setUp(self) -> None:
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.pages = self.root / "pages"
        for name in ("index.html", "app/main.js", "api/v1/consent", "health/live", "a b.txt"):
            (self.pages / name).parent.mkdir(parents=True, exist_ok=True)
            (self.pages / name).write_text(f"file {name}", encoding="utf-8")
        (self.root / "kept.txt").write_text("outside", encoding="utf-8")
        (self.root / "pages-beside").mkdir()
        (self.root / "pages-beside" / "kept.txt").write_text("outside", encoding="utf-8")
        (self.pages / "out.txt").symlink_to(self.root / "kept.txt")
        (self.pages / "out").symlink_to(self.root)
        (self.pages / "round").symlink_to(self.pages / "round")
        (self.pages / "in").symlink_to(self.pages / "app")
        os.mkfifo(self.pages / "pipe")
        reserved = serving.api_segments(["api/v1/consent", "_allauth/app/v1/", "^health/live"])
        self.assertEqual(reserved, {"api", "_allauth", "health"})
        self.origin = serving.OneOrigin(application, self.pages, reserved)

    def ask(self, path: str, method: str = "GET") -> tuple[str, dict[str, str], bytes]:
        said: list[Any] = []
        environ = {"REQUEST_METHOD": method, "PATH_INFO": path.encode("utf-8").decode("latin-1")}
        body = b"".join(
            self.origin(environ, lambda status, headers: said.append((status, headers)))
        )
        ((status, headers),) = said
        return status, dict(headers), body

    def test_a_file_of_the_directory_is_served_as_what_it_is(self) -> None:
        for path, name, kind in (
            ("/", "index.html", "text/html"),
            ("/index.html", "index.html", "text/html"),
            ("/app/main.js", "app/main.js", "text/javascript"),
            ("/in/main.js", "app/main.js", "text/javascript"),
            ("/a b.txt", "a b.txt", "text/plain"),
        ):
            with self.subTest(path=path):
                status, headers, body = self.ask(path)
                self.assertEqual((status, body), ("200 OK", f"file {name}".encode()))
                self.assertEqual(headers["Content-Type"], kind)
                self.assertEqual(headers["X-Content-Type-Options"], "nosniff")
                self.assertEqual(self.ask(path, "HEAD")[2], b"")

    def test_everything_else_is_the_applications(self) -> None:
        for path in (
            # The API's, whatever the directory holds.
            "/api/v1/consent",
            "/api",
            "/health/live",
            "/_allauth/app/v1/config",
            # Outside the directory: by its segments, by a link, and by a name that begins alike.
            "/../kept.txt",
            "/app/../../kept.txt",
            "/app/../index.html",
            "/out.txt",
            "/out/kept.txt",
            "/out/pages-beside/kept.txt",
            # A listing, no regular file, a link to itself, and no such file.
            "/app",
            "/app/",
            "/pipe",
            "/round",
            "/nothing",
            # Spelled otherwise.
            "//index.html",
            "/app//main.js",
            "/app/./main.js",
            "/app\\main.js",
            "/index.html\0",
            "index.html",
            "http://127.0.0.1/index.html",
            "/" + "a" * 5000,
        ):
            with self.subTest(path=path[:40]):
                status, _, body = self.ask(path)
                self.assertEqual(status, "404 Not Found")
                self.assertTrue(body.startswith(b"the application: "))
                self.assertNotIn(b"file ", body)
        for method in ("POST", "PUT", "DELETE", "OPTIONS"):
            with self.subTest(method=method):
                self.assertEqual(self.ask("/index.html", method)[0], "404 Not Found")

    def test_one_request_at_a_time_reaches_the_application(self) -> None:
        inside, most = 0, 0
        count = threading.Lock()

        def slow(environ: dict[str, Any], start_response: Any) -> list[bytes]:
            nonlocal inside, most
            with count:
                inside += 1
                most = max(most, inside)
            threading.Event().wait(0.02)
            with count:
                inside -= 1
            start_response("200 OK", [])
            return [b""]

        self.origin.application = slow
        threads = [threading.Thread(target=self.ask, args=("/api",)) for _ in range(5)]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join()
        self.assertEqual(most, 1)


class CodeTests(unittest.TestCase):
    def setUp(self) -> None:
        codes = {"a@example.invalid": "ABCD-1234"}
        patched = mock.patch.object(serving, "last_code", codes.get)
        patched.start()
        self.addCleanup(patched.stop)
        self.listener = serving.CodeListener(0)
        self.addCleanup(self.listener.server_close)
        self.addCleanup(self.listener.shutdown)
        threading.Thread(target=self.listener.serve_forever, daemon=True).start()
        self.port = int(self.listener.server_address[1])
        environ = mock.patch.dict(os.environ, {serving.SETTINGS_NAME: SETTINGS})
        environ.start()
        self.addCleanup(environ.stop)

    def command(self, address: str, port: int | None = None) -> tuple[int, str, str]:
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            status = composed_code.code(self.port if port is None else port, address)
        return status, out.getvalue(), err.getvalue()

    def test_the_code_is_the_one_thing_it_prints(self) -> None:
        self.assertEqual(self.command("a@example.invalid"), (0, "ABCD-1234\n", ""))
        status, printed, errors = self.command("b@example.invalid")
        self.assertEqual((status, printed), (1, ""))
        self.assertEqual(json.loads(errors), {"event": "proof_refused", "code": "no_code"})

    def test_each_wrong_call_is_one_fixed_code(self) -> None:
        with socket.socket() as free:
            free.bind(("127.0.0.1", 0))
            closed = int(free.getsockname()[1])
        for address, port, code in (
            ("two words", self.port, "address_invalid"),
            ("a@example.invalid\ncode b", self.port, "address_invalid"),
            ("é@example.invalid" + " ", self.port, "address_invalid"),
            ("x" * 255, self.port, "address_invalid"),
            ("a@example.invalid", closed, "server_unreachable"),
        ):
            with self.subTest(code=code):
                status, printed, _ = self.command(address, port)
                self.assertEqual(status, 78)
                self.assertEqual(json.loads(printed), {"event": "proof_refused", "code": code})

    def test_no_browsers_request_is_answered(self) -> None:
        self.assertEqual(self.listener.server_address[0], "127.0.0.1")
        for sent in (
            b"GET / HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n",
            b"POST / HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\ncode a@example.invalid\n",
            b"code a@example.invalid",
            b"code  a@example.invalid\n",
            b"CODE a@example.invalid\n",
            b"code " + b"a" * 400 + b"\n",
            b"\n",
        ):
            with (
                self.subTest(sent=sent[:20]),
                socket.create_connection(("127.0.0.1", self.port), timeout=5) as caller,
            ):
                caller.sendall(sent)
                caller.shutdown(socket.SHUT_WR)
                try:
                    self.assertEqual(caller.recv(100), b"")
                except ConnectionResetError:
                    pass


class RefusalTests(unittest.TestCase):
    def test_each_command_refuses_every_other_settings_module(self) -> None:
        from glow_ordering_proof.__main__ import main

        for argv in (
            ["composed-serve", "--pages", str(PROOF_ROOT)],
            ["composed-code", "--port", "9", "--address", "a@example.invalid"],
        ):
            for module in (
                None,
                "",
                "glow_server.settings",
                "glow_ordering_proof.settings",
                "glow_ordering_proof.chat_settings",
                SETTINGS + ".other",
            ):
                with self.subTest(command=argv[0], module=module):
                    environ = {} if module is None else {serving.SETTINGS_NAME: module}
                    printed = io.StringIO()
                    with mock.patch.dict(os.environ, environ, clear=True):
                        with redirect_stdout(printed):
                            self.assertEqual(main(argv), 78)
                    self.assertEqual(
                        json.loads(printed.getvalue()),
                        {"event": "proof_refused", "code": "settings_unsupported"},
                    )

    def test_a_configuration_the_loader_refuses_names_no_value(self) -> None:
        secrets = Secrets()
        self.addCleanup(secrets.close)
        for changes in ({"GLOW_ENV": "production"}, {"GLOW_SECRETS_DIR": "/nonexistent"}):
            with self.subTest(changes=changes):
                result = subprocess.run(
                    [
                        *(sys.executable, "-m", "glow_ordering_proof", "composed-serve"),
                        *("--pages", str(secrets.job)),
                    ],
                    cwd=PROOF_ROOT,
                    env=secrets.environ(**changes),
                    capture_output=True,
                    text=True,
                    timeout=60,
                    check=False,
                )
                self.assertEqual(result.returncode, 78)
                self.assertEqual(json.loads(result.stdout)["code"], "configuration_refused")
                self.assertNotIn("Traceback", result.stderr)
                for value in (str(secrets.job), "/nonexistent", *secrets.every_value()):
                    self.assertNotIn(value, result.stdout + result.stderr)

    def test_the_real_server_has_neither(self) -> None:
        # They are the proof's: nothing of ``glow_server`` serves a page or gives a code.
        for path in (composed_support.API_ROOT / "glow_server").rglob("*.py"):
            text = path.read_text(encoding="utf-8")
            for word in ("import glow_ordering_proof", "from glow_ordering_proof", "outbox("):
                self.assertFalse(word in text, f"{path.name}: {word}")


class JourneyTests(unittest.TestCase):
    def test_the_journey_does_none_of_the_workers_work(self) -> None:
        tree = ast.parse(CASES.read_text(encoding="utf-8"))
        functions = {node.name: node for node in tree.body if isinstance(node, ast.FunctionDef)}
        for name in ("journey", "journey_photo_check", "_arrive", "_uploaded"):
            called = {
                ast.unparse(node.func).split(".")[-1]
                for node in ast.walk(functions[name])
                if isinstance(node, ast.Call)
            }
            with self.subTest(function=name):
                self.assertFalse(
                    called
                    & {
                        # A step, a deliverer, a sweep or a pass of the loop.
                        *("review", "run_check", "recheck", "request_purge", "resolve_chart"),
                        *("deliver", "deliver_due", "deliver_next", "deliver_ready", "notify"),
                        *("run_sweeps", "run_retention", "pass_once", "_drain", "Worker"),
                        # A seed, or a write of the case's own.
                        *("seed_chart", "seed_verified", "_to_visible", "_pair", "_wake"),
                        *("create", "bulk_create", "update", "save", "delete", "update_or_create"),
                    }
                )
        self.assertIn("the_worker", ast.unparse(functions["journey"]))
        self.assertIn("_wrote(seen, own) == []", ast.unparse(functions["journey"]))


class StormTests(unittest.TestCase):
    def test_every_kind_has_its_operation(self) -> None:
        kinds = composed_support.KINDS
        made = {f"do_{kind.replace(' ', '_').replace('-', '_')}" for kind in kinds}
        held = {name for name in vars(composed_support.Crowd) if name.startswith("do_")}
        self.assertEqual(made, held)
        self.assertEqual(len(kinds), 21)
        self.assertLess(set(composed_support.OF_A_PAIR), set(kinds))
        self.assertTrue(all(least >= 2 for least in kinds.values()))

    def test_the_planted_control_turns_one_order_and_puts_it_back(self) -> None:
        secrets = Secrets()
        self.addCleanup(secrets.close)
        result = run(
            """
import django
django.setup()
from unittest import mock
from uuid import UUID
from glow_discovery import interactions
from glow_ordering_proof.composed_support import one_lock_order_turned_round
from glow_profiles import tx

low,high=UUID(int=1),UUID(int=2)
def order():
    taken=[]
    with (mock.patch.object(interactions,"lock_account",lambda t,a:taken.append(a)),
          mock.patch.object(tx,"lock_account",lambda t,a:taken.append(a))):
        interactions._lock_pair(None,high,low)
    return taken
own=interactions._lock_pair
assert order()==[low,high]
with one_lock_order_turned_round():
    # Taken as the block begins, so the recorder is given to it by name.
    assert interactions._lock_pair is not own
assert interactions._lock_pair is own and order()==[low,high]
with mock.patch.object(tx,"lock_account",lambda t,a:seen.append(a)):
    seen=[]
    with one_lock_order_turned_round():
        interactions._lock_pair(None,low,high)
assert seen==[high,low]
""",
            secrets.environ(),
        )
        self.assertEqual(result.returncode, 0, result.stderr)


class ClockTests(unittest.TestCase):
    """What the suite's own clocks print is no held value, by the prints and not by the scan."""

    # The two points and the two birth times the composed suite holds.
    HELD = ("40.735425", "-73.807730", "04:13:27", "05:06:07")

    def setUp(self) -> None:
        from glow_ordering_proof.profile_support import ValueLedger

        self.values = ValueLedger()
        for value in self.HELD:
            self.values.add(value)

    def test_no_requests_duration_can_equal_a_held_coordinate(self) -> None:
        from glow_api import telemetry

        # As the middleware computes it, for requests of 40.7354 ms and 73.8077 ms.
        def printed(clocks: AbstractContextManager[None], milliseconds: float, start: float) -> str:
            now = [start]
            with mock.patch.object(telemetry, "monotonic", lambda: now[0]):
                with clocks:
                    started = telemetry.monotonic()
                    now[0] += milliseconds / 1000
                    return repr({"duration_ms": (telemetry.monotonic() - started) * 1000})

        for milliseconds in (40.7354, 73.8077):
            self.assertEqual(self.values.found_in(printed(nullcontext(), milliseconds, 0.0)), 1)
            for start in range(0, 100_000, 997):
                clocks = composed_support.clocks_no_held_value_can_equal()
                text = printed(clocks, milliseconds, start * 1.000123)
                self.assertEqual(self.values.found_in(text), 0)

    def test_no_answers_date_can_equal_a_held_birth_time(self) -> None:
        from wsgiref import handlers

        for hour, minute, second in ((4, 13, 27), (5, 6, 7)):
            at = datetime(2026, 12, 23, hour, minute, second, tzinfo=UTC).timestamp()
            held = "Date: " + handlers.format_date_time(at)
            self.assertEqual(self.values.found_in("", headers=held), 1)
            with composed_support.clocks_no_held_value_can_equal():
                printed = "Date: " + handlers.format_date_time(at)
            self.assertEqual(printed, f"Date: Wed, 23 Dec 2026 {hour:02d}:00:00 GMT")
            self.assertEqual(self.values.found_in("", headers=printed), 0)

    def test_the_suite_runs_every_case_under_them(self) -> None:
        text = (PROOF_ROOT / "glow_ordering_proof" / "composed_suite.py").read_text("utf-8")
        block = "with clocks_no_held_value_can_equal(), logging_to_the_capture(capture.records):"
        self.assertLess(text.index(block), text.index("LoopbackServer().start()"))


class PreparedOutputTests(unittest.TestCase):
    """The job's four commands before the suite: nothing they print is shown before its scan."""

    def setUp(self) -> None:
        self.secrets = Secrets()
        self.addCleanup(self.secrets.close)
        job = self.secrets.job
        for name, value in (
            ("superuser-password", "a" * 48),
            ("identity", "glow-app:" + "b" * 32),
            ("decoy-identity", "glow-app:" + "c" * 32),
        ):
            (job / name).write_text(value + "\n", encoding="ascii")
        self.log = job / "composed-prepared.log"

    def fragment(self) -> str:
        step = workflow_step(JOB, "SV5: show the composed database refuses the decoy")
        script = step.split("        run: |\n", 1)[1]
        return script[script.index("          set +o errexit\n") :]

    def ran(self, composed: str) -> tuple[int, str]:
        """The step's own lines, with ``composed`` standing in for the commands."""
        done = subprocess.run(
            ["bash", "--noprofile", "--norc", "-eo", "pipefail", "-c", composed + self.fragment()],
            cwd=PROOF_ROOT,
            env={
                "PATH": f"{Path(sys.executable).parent}:/usr/bin:/bin",
                "HOME": str(self.secrets.job),
                "DIR": str(self.secrets.job),
                "SERVER_PYTHON": "python",
            },
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
        return done.returncode, done.stdout + done.stderr

    def test_a_clean_output_is_shown(self) -> None:
        status, shown = self.ran('composed() { echo "ran ${*:2}"; }\n')
        self.assertEqual(status, 0, shown)
        self.assertEqual(shown.count("ran "), 4)
        self.assertIn("ran python -m django makemigrations --check --dry-run", shown)
        self.assertFalse(self.log.exists())

    def test_a_command_that_fails_ends_the_rest_and_the_step(self) -> None:
        status, shown = self.ran(
            'composed() { echo "ran ${*:2}"; [ "$4" != django ] || [ "$5" != migrate ]; }\n'
        )
        self.assertNotEqual(status, 0)
        self.assertEqual(shown.count("ran "), 2)

    def test_any_of_the_jobs_values_withholds_it_all(self) -> None:
        held = composed_scan.job_values(self.secrets.job)
        self.assertGreater(len(held), 25)
        for value in (*held[:7], held[-1]):
            with self.subTest(length=len(value)):
                status, shown = self.ran(f"composed() {{ echo 'ran {value}'; }}\n")
                self.assertNotEqual(status, 0)
                self.assertNotIn(value, shown)
                self.assertNotIn("ran ", shown)
                self.assertIn("the output of the four commands is withheld", shown)
                self.assertFalse(self.log.exists())

    def test_the_signing_keys_lines_are_masked_as_soon_as_it_is_written(self) -> None:
        lines = script_lines(workflow_step(JOB, "Generate the disposable database's credentials"))
        mask = """sed -n '/^-----/!s/^/::add-mask::/p' "$dir/secrets/GLOW_JWT_SIGNING_KEY\""""
        self.assertEqual(lines.count(mask), 1)
        self.assertEqual(lines[lines.index(mask) - 2], "PYTHON")
        done = subprocess.run(
            ["bash", "-c", f"dir='{self.secrets.job}'; {mask}"],
            capture_output=True,
            text=True,
            check=True,
        )
        pem = (self.secrets.root / "GLOW_JWT_SIGNING_KEY").read_text(encoding="ascii")
        body = [line for line in pem.splitlines() if not line.startswith("-----")]
        self.assertGreater(len(body), 20)
        self.assertEqual(done.stdout.splitlines(), [f"::add-mask::{line}" for line in body])


if __name__ == "__main__":
    unittest.main()
