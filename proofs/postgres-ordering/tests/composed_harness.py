"""Runs one Django command under the composed settings, or the server's own, with Django's real
connection path and a stand-in server (SV5 A2), as ``tests.command_harness`` does for the marker.

Used by ``tests/test_composed_offline.py`` in a subprocess. Only the PostgreSQL backend's
driver-facing methods are replaced, on Django's own class: opening the driver connection,
autocommit, Django's session settings, cursor creation and closing. The composed server's backend
(``glow_server.database``), which subclasses that class, is real: its connection parameters from
the loader, its isolation level, its identity check and its client.

The stand-in answers the identity query with the comment in ``HARNESS_COMMENT`` (JSON: a string, or
``null`` for no comment) and raises ``HarnessStop`` on any other statement, so a command that
passes the check stops at its first statement of its own. What ran is written to
``HARNESS_RECORD`` as JSON before the command's outcome propagates::

    python -m tests.composed_harness migrate
    python -m tests.composed_harness dbshell
"""

from __future__ import annotations

import json
import os
import sys
from types import SimpleNamespace
from typing import Any


class HarnessStop(Exception):
    """The stand-in server received a statement other than the identity query."""


STATEMENTS: list[str] = []
CLOSED: list[int] = []
SHELLS: list[int] = []
OPENED: list[dict[str, Any]] = []
CONNECTIONS: list[SimpleNamespace] = []


def install(comment: str | None) -> None:
    from django.db.backends.postgresql.base import DatabaseWrapper
    from django.db.backends.postgresql.client import DatabaseClient
    from glow_server import identity

    class Cursor:
        def execute(self, sql: object, params: object = None) -> None:
            text = str(sql)
            STATEMENTS.append(text)
            if text != identity.QUERY:
                raise HarnessStop("the stand-in server stops at the first statement of the app's")

        def fetchone(self) -> tuple[Any, ...]:
            return (comment,)

        def close(self) -> None:
            pass

    def get_new_connection(self: Any, conn_params: dict[str, Any]) -> object:
        # What the server's backend asked the driver for: the names, whether a password was given,
        # and the timeouts (SV5 B). No other value is recorded.
        OPENED.append(
            {
                "names": sorted(conn_params),
                "password_given": bool(conn_params.get("password")),
                "options": conn_params.get("options"),
            }
        )
        made = SimpleNamespace(isolation_level=None)
        CONNECTIONS.append(made)
        return made

    def set_autocommit(self: Any, autocommit: bool) -> None:
        pass

    def init_connection_state(self: Any) -> None:
        pass

    def create_cursor(self: Any, name: object = None) -> Cursor:
        return Cursor()

    def close(self: Any) -> None:
        CLOSED.append(1)

    def runshell(self: Any, parameters: object) -> None:
        # Django's own dbshell would start psql here; the harness records it instead.
        SHELLS.append(1)

    DatabaseClient.runshell = runshell
    DatabaseWrapper.get_new_connection = get_new_connection
    DatabaseWrapper._set_autocommit = set_autocommit
    DatabaseWrapper.init_connection_state = init_connection_state
    DatabaseWrapper.create_cursor = create_cursor
    DatabaseWrapper._close = close


def main(argv: list[str]) -> int:
    install(json.loads(os.environ.pop("HARNESS_COMMENT")))
    record_path = os.environ.pop("HARNESS_RECORD")
    try:
        from django.core.management import execute_from_command_line

        execute_from_command_line(["django", *argv])
        return 0
    finally:
        from django.db import connections

        with open(record_path, "w", encoding="utf-8") as record:
            json.dump(
                {
                    "statements": STATEMENTS,
                    "opened": OPENED,
                    "closed": len(CLOSED),
                    "kept": connections["default"].connection is not None,
                    "shell_started": bool(SHELLS),
                    # What the backend set on each driver connection it opened.
                    "isolation": [str(made.isolation_level) for made in CONNECTIONS],
                },
                record,
            )


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
