"""``notification_sweeps``: SV4 B2's sweeps, once (its brief's D24; ``glow_notifications.sweeps``).

Sealed until integration, as every command is until P11: it exists only where ``glow_notifications``
is installed, which the disposable-database proof's chat settings and SV5's composed server do; the
served runtime installs no ``glow_notifications``, so its command list holds none of it (a seal test
proves it). It needs the token store's factory, which only those settings name, and refuses without
it (``provider_unavailable``). It is background work, so its connections take the worker's timeouts
(``glow_server.connections``) where the composed server's database backend gives them. It prints
counts only, never a token, a reference or an installation, and a database error is one fixed code
(``database_unavailable``). The worker calls the steps directly.
"""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from django.core.management.base import BaseCommand, CommandError
from django.db import DatabaseError, InterfaceError

from glow_notifications.delivery import ProviderUnavailable
from glow_notifications.sweeps import SweepReport, run_sweeps
from glow_server.connections import WORKER, connecting_as
from glow_server.identity import ForeignDatabase


class Command(BaseCommand):  # type: ignore[misc]
    help = "Run SV4 B2's notification sweeps once (sealed; the proof and the composed server only)."

    def handle(self, *args: Any, **options: Any) -> None:
        try:
            with connecting_as(WORKER):
                report: SweepReport = run_sweeps()
        except ForeignDatabase:
            raise CommandError("identity_mismatch") from None
        except ProviderUnavailable as refused:
            raise CommandError(str(refused)) from None
        except (DatabaseError, InterfaceError):
            # Its text can name the server and the role.
            raise CommandError("database_unavailable") from None
        counts = ", ".join(f"{name} {value}" for name, value in asdict(report).items())
        self.stdout.write(f"notification sweeps: {counts}")
        if report.steps_unknown:
            raise CommandError("sweep_incomplete")
