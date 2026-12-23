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
"""

from __future__ import annotations

import http.client
import json
import os
import signal
import socket
import subprocess
import tempfile
import threading
import time
from collections.abc import Iterator, Mapping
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
