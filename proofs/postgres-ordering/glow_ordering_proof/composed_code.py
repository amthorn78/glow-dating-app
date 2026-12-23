"""The last code mailed to one address, asked of a running ``composed-serve`` (SV5 C2; its brief's
D14): ``python -m glow_ordering_proof composed-code --port <its code port> --address <address>``.

The code is the one thing it prints on standard output, with exit status 0. Where there is none it
prints nothing there, says ``no_code`` on standard error and exits 1. It asks 127.0.0.1 only, opens
no database and no secret, and like ``composed-serve`` it runs under the composed settings alone.
"""

from __future__ import annotations

import json
import re
import socket
import sys

from glow_ordering_proof import composed_serve as serving

CODE = re.compile(rb"([A-Z0-9][A-Z0-9-]{3,31})\n")


def ask(port: int, address: str) -> str | None:
    """The code, or ``None``; ``OSError`` where nothing answers as ``composed-serve`` does."""
    with socket.create_connection((serving.HOST, port), timeout=serving.SECONDS) as connection:
        connection.sendall(b"code " + address.encode("ascii") + b"\n")
        connection.shutdown(socket.SHUT_WR)
        with connection.makefile("rb") as answer:
            line = answer.readline(serving.LINE_LIMIT)
    if line == serving.NONE:
        return None
    found = CODE.fullmatch(line)
    if found is None:
        raise OSError("not the code port")
    return found.group(1).decode("ascii")


def code(port: int, address: str) -> int:
    if not serving.settings_admitted():
        return serving.refuse(serving.SETTINGS_UNSUPPORTED)
    asked = b"code " + address.encode("ascii", "replace") + b"\n"
    if not address.isascii() or serving.ASK.fullmatch(asked) is None:
        return serving.refuse(serving.ADDRESS_INVALID)
    try:
        found = ask(port, address)
    except OSError:
        return serving.refuse(serving.SERVER_UNREACHABLE)
    if found is None:
        print(json.dumps({"event": "proof_refused", "code": serving.NO_CODE}), file=sys.stderr)
        return 1
    print(found, flush=True)
    return 0
