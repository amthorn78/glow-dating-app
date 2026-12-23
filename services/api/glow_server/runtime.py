"""The composed server's entrypoint: ``python -m glow_server.runtime`` (the SV5 brief's D3).

On the served runtime's pattern (``glow_api.runtime``), and beside it: that entrypoint, the image
and its three routes do not change.

- **A fixed command line.** No argument is accepted, no ``GUNICORN_`` or ``LISTEN_`` variable (a
  socket handed over would replace the address), and no settings module but this server's own.
- **Loopback only.** The address is ``127.0.0.1``; ``PORT`` chooses the port.
- **Then the loader.** ``loader.load`` runs on the process environment before any server or
  application module is imported. It reads everything the server may start with, the secret files
  last, so a configuration the server would refuse is refused here, with one fixed code and exit
  status 78, and nothing is started. The checks above need no secret, so they come first: a start
  they refuse opens no secret file.
- **Only the names it needs are passed on** (``PASSED_ON``): those the loader reads, the settings
  module, and the few any process needs. Each is read by its own name. Whatever else the entrypoint
  inherited stays behind, unread, so the server that runs does not hold it.

**One process, one thread, and the request timeout.** One worker process: in development and test
the adapters are samples that keep mail, photos, tokens and messages in one process's memory, and
a second process would not see them. One thread (the ``sync`` worker): each request has the
samples to itself, and Gunicorn's timeout is then a bound on every single request. The timeout is
``GLOW_PROVIDER_TIMEOUT_SECONDS`` (10 seconds unless set, 1 to 30), the served runtime's own
watchdog; the database's timeouts all end before it (``connections.server``). The worker is never
recycled by a request count, which would empty the samples' memory.

After the checks the process becomes Gunicorn, with the settings module fixed. Its master loads the
application, and so the settings, once for the server (``--preload``), which runs the loader again
there; the process that serves is made from it.
"""

from __future__ import annotations

import json
import os
import re
import sys
from collections.abc import Mapping

from glow_api.configuration_profiles import PROFILE_NAMES
from glow_server import loader

SETTINGS = "glow_server.settings"
SETTINGS_NAME = "DJANGO_SETTINGS_MODULE"
# What any process needs: where programs and its user's files are, its language and time zone,
# where temporary files go, and Python's own two switches (DM-111's AX3b).
PROCESS_NAMES: tuple[str, ...] = (
    "PATH",
    "HOME",
    "LANG",
    "LC_ALL",
    "TZ",
    "TMPDIR",
    "PYTHONDONTWRITEBYTECODE",
    "PYTHONUNBUFFERED",
)
# Every name the server is started with, but the settings module's, which is fixed: those the
# loader reads (the profile's, ``GLOW_PERSISTENCE_ADAPTER`` among them, and the server's own), and
# those above. ``PORT`` is not one: its value is in the command line.
PASSED_ON: tuple[str, ...] = (*sorted(PROFILE_NAMES), *loader.SERVER_NAMES, *PROCESS_NAMES)
REFUSED_STATUS = 78
ARGUMENTS_UNSUPPORTED = "arguments_unsupported"
SERVER_OVERRIDE_UNSUPPORTED = "server_override_unsupported"
SETTINGS_OVERRIDE_UNSUPPORTED = "settings_override_unsupported"
PORT_INVALID = "port_invalid"
CODES: tuple[str, ...] = (
    ARGUMENTS_UNSUPPORTED,
    SERVER_OVERRIDE_UNSUPPORTED,
    SETTINGS_OVERRIDE_UNSUPPORTED,
    PORT_INVALID,
)


def runtime_command(environ: Mapping[str, str]) -> list[str]:
    """Validate before any server or application import, and return the fixed arguments. What needs
    no secret is refused before the loader opens a secret file."""
    if any(name.startswith(("GUNICORN_", "LISTEN_")) for name in environ):
        raise loader.ServerRefused(SERVER_OVERRIDE_UNSUPPORTED)
    if environ.get(SETTINGS_NAME, SETTINGS) != SETTINGS:
        raise loader.ServerRefused(SETTINGS_OVERRIDE_UNSUPPORTED, (SETTINGS_NAME,))
    port = environ.get("PORT", "8000")
    if not re.fullmatch(r"[0-9]{4,5}", port) or not 1024 <= int(port) <= 65535:
        raise loader.ServerRefused(PORT_INVALID, ("PORT",))
    configuration = loader.load(environ, required_role="api")
    return [
        sys.executable,
        "-m",
        "gunicorn",
        "--config",
        "python:glow_server.gunicorn_conf",
        "--bind",
        f"127.0.0.1:{int(port)}",
        "--workers",
        "1",
        "--worker-class",
        "sync",
        "--threads",
        "1",
        "--timeout",
        str(configuration.timeout_seconds),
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
    ]


def server_environ(environ: Mapping[str, str]) -> dict[str, str]:
    """The server's whole environment: ``PASSED_ON``, each read by its own name, and the settings
    module. No other name's value is read."""
    passed = {name: environ[name] for name in PASSED_ON if name in environ}
    return {**passed, SETTINGS_NAME: SETTINGS}


def main() -> None:
    try:
        if len(sys.argv) != 1:
            raise loader.ServerRefused(ARGUMENTS_UNSUPPORTED)
        command = runtime_command(os.environ)
    except loader.ServerRefused as refused:
        # One fixed code, and the names it may give. No value, trace, argument or environment.
        print(
            json.dumps(
                {"event": "runtime_refused", "code": refused.code, "names": list(refused.names)}
            ),
            flush=True,
        )
        raise SystemExit(REFUSED_STATUS) from None
    environ = server_environ(os.environ)
    # Replacing this process makes Gunicorn the signal's recipient. There is no shell, migration
    # hook, supervisor loop or startup network probe.
    os.execvpe(command[0], command, environ)


if __name__ == "__main__":
    main()
