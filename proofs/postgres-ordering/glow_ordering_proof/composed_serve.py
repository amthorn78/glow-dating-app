"""A composed server that stays up, for the app's own rendered suite (SV5 C2; its brief's D14;
DM-107's AT12b): ``python -m glow_ordering_proof composed-serve``.

It runs the composed server and the worker's loop **in one process**, over one set of samples, on a
database prepared as the composed suite's is, until ``SIGTERM`` (or an interrupt). It is of the
proof package and never of ``glow_server``: the real server serves no page and gives no code away.

**One origin** (``OneOrigin``). A web page may only call the origin it came from, since the server
gives no cross-origin permission. So one address serves the files of the directory it is given and
passes everything else to the server's own application:

- **An API path is never answered with a file.** The first segments of the server's own routes
  (``api``, ``_allauth`` and ``health`` today, read from its URL file) are the application's,
  whatever the directory holds.
- **A file** is answered to ``GET`` and ``HEAD``: ``/`` is ``index.html``, and any other path is
  the file it names. A path that is no such file goes to the application, which answers 404 in the
  contract's form. That is the answer to a path with an empty, ``.`` or ``..`` segment, a
  backslash or a control character, to a path or a link that leads out of the directory, to
  anything but a regular file, and to a directory: nothing is listed.
- **One request at a time** reaches the application, as in the real server, whose one worker has
  one thread. Each connection has a thread of its own, because a browser opens some and sends
  nothing on them.

- **A photo's way in** (``PhotoDoor``; AC2's brief, D7) is the stand-in for the photo store that the
  phone will send to: a ``PUT`` at ``/photo-upload`` and nowhere else, for one grant, once, before
  its expiry and within the byte limit. The grant is named by its reference, in a header of its own,
  since the reference is a secret. It puts the object in the sample store and hands the store's own
  event to ``record_upload``, as the composed case does by hand. Whatever it does not take ends in
  one answer that says no reason. It lists nothing, reads nothing back and logs nothing.

**The mailed code** (``CodeListener``) goes by a second loopback port, so that no page of the first
origin can read it, and not in HTTP: a connection sends one line, ``code <address>``, and gets one
back. A browser's request is not such a line, so it is closed unanswered.

Both ports are on 127.0.0.1 only. The server's log goes to stderr, one declared event a line, and
nothing here logs an address, a path or a code. On stdout there is one line once both ports answer,
``composed_serving``, with the two ports, or one with a fixed code for a refusal.
"""

from __future__ import annotations

import json
import mimetypes
import os
import re
import signal
import socketserver
import stat
import threading
import time
from collections.abc import Callable, Iterable
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from wsgiref.simple_server import make_server

HOST = "127.0.0.1"
SETTINGS = "glow_ordering_proof.composed_settings"
SETTINGS_NAME = "DJANGO_SETTINGS_MODULE"
INDEX = "index.html"
REFUSED_STATUS = 78
# The fixed codes of the two commands. None holds a value.
SETTINGS_UNSUPPORTED = "settings_unsupported"
CONFIGURATION_REFUSED = "configuration_refused"
PAGES_UNREADABLE = "pages_unreadable"
DATABASE_NOT_READY = "database_not_ready"
PORT_UNAVAILABLE = "port_unavailable"
WORKER_ENDED = "worker_ended"
ADDRESS_INVALID = "address_invalid"
SERVER_UNREACHABLE = "server_unreachable"
NO_CODE = "no_code"

# The code listener's one line each way. An address is at most 254 characters.
ASK = re.compile(rb"code ([\x21-\x7e]{3,254})\n")
LINE_LIMIT = 300
NONE = b"none\n"
SECONDS = 10.0

# The photo's way in. Its first segment is none of the server's own, or it would be the server's.
UPLOAD_PATH = "/photo-upload"
GRANT_HEADER = "HTTP_X_GLOW_UPLOAD_GRANT"
REFERENCE = re.compile(r"[A-Za-z0-9][A-Za-z0-9._:-]{0,99}")
LENGTH = re.compile(r"[1-9][0-9]{0,9}")
# The most a photo may ever have: the ceiling of the media policy's own limit, which a grant then
# has under it. And the time for one to arrive, which is a grant's.
UPLOAD_BYTES = 1_048_576
UPLOAD_SECONDS = 60.0

# Fixed, so that no file of the machine decides a page's types.
TYPES = mimetypes.MimeTypes(filenames=(), strict=True)
TYPES.types_map[True].update(
    {".js": "text/javascript", ".mjs": "text/javascript", ".map": "application/json"}
)

StartResponse = Callable[..., Any]
Application = Callable[[dict[str, Any], StartResponse], Iterable[bytes]]
# A grant's reference and a photo's bytes, and whether the store took them.
TakePhoto = Callable[[str, bytes], bool]


def refuse(code: str) -> int:
    print(json.dumps({"event": "proof_refused", "code": code}), flush=True)
    return REFUSED_STATUS


def settings_admitted() -> bool:
    return os.environ.get(SETTINGS_NAME) == SETTINGS


def api_segments(routes: Iterable[str]) -> frozenset[str]:
    """The first segment of each of the server's own routes."""
    return frozenset(route.lstrip("^/").split("/", 1)[0] for route in routes)


def take_photo(reference: str, data: bytes) -> bool:
    """What the photo store does with an upload that a grant allows. The caller holds the turn, so
    of two for one grant the second finds it used. Nothing is put in the store before the grant is
    found good, so a refused upload never writes over a photo that was taken."""
    from django.db import connection
    from glow_domain import media as md
    from glow_domain import profile_settings as ps
    from glow_persistence.models import MediaUploadGrant
    from glow_profiles import media, settings_store
    from glow_profiles.media_fixtures import default_storage

    try:
        grant = MediaUploadGrant.objects.filter(grant_ref=reference).select_related("asset").first()
        now = datetime.now(UTC)
        if grant is None or grant.used_at is not None or now > grant.expires_at:
            return False
        limit = settings_store.version_content(ps.MEDIA_POLICY, grant.policy_version)["max_bytes"]
        if grant.asset.state != md.UPLOAD_PENDING or not 1 <= len(data) <= int(limit):
            return False
        storage = default_storage()
        taken = media.record_upload(storage.put(grant.object_key, data, uploaded_at=now))
        if taken.outcome != "applied":
            # The domain did not adopt it, so the store keeps nothing of it.
            storage.objects.pop(grant.object_key, None)
        return bool(taken.outcome == "applied")
    finally:
        # This thread is the request's own, and ends with it.
        connection.close()


class PhotoDoor:
    """The photo's way in. Every refusal is the same answer, whatever it was for."""

    def __init__(self, take: TakePhoto, turn: threading.Lock) -> None:
        self.take = take
        self._turn = turn

    @staticmethod
    def arrived(environ: dict[str, Any]) -> bytes | None:
        """The body, or ``None``. Its length is the request's own word, judged before a byte is
        read, and no more than that is read. One that stops, or comes too slowly, ends by itself."""
        stated = str(environ.get("CONTENT_LENGTH", ""))
        if LENGTH.fullmatch(stated) is None or int(stated) > UPLOAD_BYTES:
            return None
        parts: list[bytes] = []
        left, until = int(stated), time.monotonic() + UPLOAD_SECONDS
        try:
            while left and time.monotonic() < until:
                part = environ["wsgi.input"].read1(left)
                if not part:
                    return None
                parts.append(part)
                left -= len(part)
        except TimeoutError, ConnectionError:
            return None
        return None if left else b"".join(parts)

    def admits(self, environ: dict[str, Any]) -> bool:
        """A ``PUT`` with a reference where it belongs, and with nothing that a store is not sent: a
        reference in the address, or the member's own access token."""
        return (
            environ.get("REQUEST_METHOD") == "PUT"
            and not environ.get("QUERY_STRING")
            and "HTTP_AUTHORIZATION" not in environ
            and "HTTP_TRANSFER_ENCODING" not in environ
            and REFERENCE.fullmatch(str(environ.get(GRANT_HEADER, ""))) is not None
        )

    def __call__(self, environ: dict[str, Any], start_response: StartResponse) -> Iterable[bytes]:
        data = self.arrived(environ) if self.admits(environ) else None
        taken = False
        if data is not None:
            with self._turn:
                taken = self.take(str(environ[GRANT_HEADER]), data)
        start_response(
            "200 OK" if taken else "403 Forbidden",
            [("Content-Length", "0"), ("Cache-Control", "no-store")],
        )
        return [b""]


class OneOrigin:
    """The page's files, the photo's way in and the server's application, behind one address."""

    def __init__(
        self,
        application: Application,
        pages: Path,
        reserved: frozenset[str],
        take: TakePhoto = take_photo,
    ) -> None:
        if api_segments([UPLOAD_PATH]) & reserved:
            raise ValueError("the photo's way in is a path of the server's own")
        self.application = application
        self.root = pages.resolve(strict=True)
        self.reserved = reserved
        # The application is reached by one request at a time, and an upload writes to the same
        # database, so it takes the same turn. It takes it only once its bytes are there.
        self._turn = threading.Lock()
        self.photos = PhotoDoor(take, self._turn)

    def named(self, path: str) -> Path | None:
        """The file of the directory that a request's path names, or ``None``."""
        if not path.startswith("/"):
            return None
        segments = path.split("/")[1:]
        if segments[:1] and segments[0] in self.reserved:
            return None
        if segments == [""]:
            segments = [INDEX]
        if any(
            part in ("", ".", "..") or "\\" in part or not part.isprintable() for part in segments
        ):
            return None
        try:
            found = self.root.joinpath(*segments).resolve(strict=True)
        except OSError, RuntimeError, ValueError:
            return None
        return found if found.is_relative_to(self.root) else None

    @staticmethod
    def contents(found: Path) -> bytes | None:
        """A regular file's bytes, read from what was opened, and never through a last link."""
        try:
            descriptor = os.open(found, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        except OSError:
            return None
        try:
            if not stat.S_ISREG(os.fstat(descriptor).st_mode):
                return None
            with os.fdopen(descriptor, "rb", closefd=False) as handle:
                return handle.read()
        finally:
            os.close(descriptor)

    def __call__(self, environ: dict[str, Any], start_response: StartResponse) -> Iterable[bytes]:
        method = environ.get("REQUEST_METHOD")
        if environ.get("PATH_INFO") == UPLOAD_PATH:
            return self.photos(environ, start_response)
        if method in ("GET", "HEAD"):
            try:
                # WSGI gives the path's bytes as Latin-1.
                path = str(environ.get("PATH_INFO", "")).encode("latin-1").decode("utf-8")
            except UnicodeError:
                path = ""
            found = self.named(path)
            body = None if found is None else self.contents(found)
            if found is not None and body is not None:
                kind = TYPES.guess_type(found.name)[0] or "application/octet-stream"
                start_response(
                    "200 OK",
                    [
                        ("Content-Type", kind),
                        ("Content-Length", str(len(body))),
                        ("Cache-Control", "no-store"),
                        ("X-Content-Type-Options", "nosniff"),
                    ],
                )
                return [b"" if method == "HEAD" else body]
        with self._turn:
            answer = self.application(environ, start_response)
            try:
                return [b"".join(answer)]
            finally:
                close = getattr(answer, "close", None)
                if close is not None:
                    close()


def last_code(address: str) -> str | None:
    """The last code the sample mail backend holds for an address, as its reader would find it."""
    from glow_identity import mail

    from glow_ordering_proof.identity_support import CODE_PATTERN

    for message in reversed(mail.outbox()):
        if address.casefold() in (to.casefold() for to in message.to):
            found = CODE_PATTERN.search(message.body)
            if found is not None:
                return found.group(1)
    return None


class _AskedForACode(socketserver.StreamRequestHandler):
    timeout = SECONDS

    def handle(self) -> None:
        asked = ASK.fullmatch(self.rfile.readline(LINE_LIMIT))
        if asked is not None:
            code = last_code(asked.group(1).decode("ascii"))
            self.wfile.write(NONE if code is None else code.encode("ascii") + b"\n")


class CodeListener(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

    def __init__(self, port: int) -> None:
        super().__init__((HOST, port), _AskedForACode)

    def handle_error(self, request: Any, client_address: Any) -> None:
        """Said by nothing: a caller that goes away is no event, and its error could name it."""


def _server(application: Application, port: int) -> Any:
    from glow_api.devserver import SafeRequestHandler, SafeWSGIServer

    class Server(socketserver.ThreadingMixIn, SafeWSGIServer):  # type: ignore[misc]
        daemon_threads = True

    class Handler(SafeRequestHandler):  # type: ignore[misc]
        # A connection that sends nothing ends by itself, and is no error.
        timeout = SECONDS

        def handle(self) -> None:
            try:
                super().handle()
            except TimeoutError, ConnectionError:
                pass

    return make_server(HOST, port, application, server_class=Server, handler_class=Handler)


def _worker_loop(stop: threading.Event, ended: list[str]) -> None:
    from glow_server import worker

    try:
        worker.Worker(stop).run()
    except BaseException as exc:  # noqa: BLE001 - kept by type only
        ended.append(type(exc).__name__)


def serve(pages: Path, port: int, code_port: int, setup: Callable[[], None]) -> int:
    """The command. Returns its exit status: 0 after a stop that was asked for."""
    if not settings_admitted():
        return refuse(SETTINGS_UNSUPPORTED)
    if not pages.is_dir() or not os.access(pages, os.R_OK | os.X_OK):
        return refuse(PAGES_UNREADABLE)
    # Taken by ``sigwait`` below, in this thread alone. Every thread made from here on inherits it.
    stopping = {signal.SIGTERM, signal.SIGINT}
    signal.pthread_sigmask(signal.SIG_BLOCK, stopping)
    try:
        setup()
        from glow_server.wsgi import application
    except Exception:  # noqa: BLE001 - its text can name a path or the configuration
        return refuse(CONFIGURATION_REFUSED)
    from django.db import connection
    from django.urls import get_resolver
    from glow_server.views import database_is_ready

    from glow_ordering_proof.composed_support import routes_of

    if not database_is_ready():
        return refuse(DATABASE_NOT_READY)
    connection.close()
    reserved = api_segments(route for route, _ in routes_of(get_resolver().url_patterns))
    servers: list[Any] = []
    try:
        servers.append(_server(OneOrigin(application, pages, reserved), port))
        servers.append(CodeListener(code_port))
    except OSError, OverflowError:
        for server in servers:
            server.server_close()
        return refuse(PORT_UNAVAILABLE)
    threads = [
        threading.Thread(target=server.serve_forever, name=f"composed-serve-{index}", daemon=True)
        for index, server in enumerate(servers)
    ]
    stop, ended = threading.Event(), list[str]()
    worker = threading.Thread(target=_worker_loop, args=(stop, ended), name="composed-worker")
    for thread in (*threads, worker):
        thread.start()
    print(
        json.dumps(
            {
                "event": "composed_serving",
                "host": HOST,
                "port": int(servers[0].server_address[1]),
                "code_port": int(servers[1].server_address[1]),
            }
        ),
        flush=True,
    )
    while worker.is_alive() and signal.sigtimedwait(stopping, 1) is None:
        pass
    stop.set()
    for server in servers:
        server.shutdown()
        server.server_close()
    worker.join(timeout=60)
    if ended or worker.is_alive():
        return refuse(WORKER_ENDED)
    return 0
