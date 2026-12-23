"""``migrate`` under the composed server's settings: Django's own, with no timeout (the SV5 brief's
D10).

A migration may rightly wait for a lock, or run, for longer than any request or sweep. The server's
timeouts are given to every connection by the database backend, so the command asks for the set that
has none (``glow_server.connections.MIGRATION``) for its own run. This package's command takes the
place of Django's (an installed app's command comes before Django's own), so no migration under
these settings can miss it. Everything else is Django's, unchanged.
"""

from __future__ import annotations

from typing import Any

from django.core.management.commands import migrate as django_migrate

from glow_server import connections


class Command(django_migrate.Command):  # type: ignore[misc]
    def handle(self, *args: Any, **options: Any) -> None:
        with connections.connecting_as(connections.MIGRATION):
            super().handle(*args, **options)
