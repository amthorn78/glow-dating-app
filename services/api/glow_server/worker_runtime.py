"""Fixed development and test worker entrypoint. Check before importing Django or a slice."""

from __future__ import annotations

import json
import os
import sys
from collections.abc import Mapping

from glow_server import loader, runtime


def worker_command(environ: Mapping[str, str]) -> list[str]:
    if environ.get(runtime.SETTINGS_NAME, runtime.SETTINGS) != runtime.SETTINGS:
        raise loader.ServerRefused(runtime.SETTINGS_OVERRIDE_UNSUPPORTED, (runtime.SETTINGS_NAME,))
    loader.load(environ, required_role="worker")
    return [sys.executable, "-m", "django", "run_worker"]


def refuse(refused: loader.ServerRefused) -> None:
    print(
        json.dumps(
            {"event": "runtime_refused", "code": refused.code, "names": list(refused.names)}
        ),
        flush=True,
    )
    raise SystemExit(runtime.REFUSED_STATUS) from None


def main() -> None:
    try:
        if len(sys.argv) != 1:
            raise loader.ServerRefused(runtime.ARGUMENTS_UNSUPPORTED)
        command = worker_command(os.environ)
    except loader.ServerRefused as refused:
        refuse(refused)
        return
    os.execvpe(command[0], command, runtime.server_environ(os.environ))


if __name__ == "__main__":
    main()
