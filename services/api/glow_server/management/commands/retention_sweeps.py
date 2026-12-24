"""``retention_sweeps``: the five retention sweeps, once (the SV5 brief's D10; SV2-L's D6;
``glow_server.retention``).

It exists only where ``glow_server`` is installed, and refuses unless this process's configuration
came through the loader (``loader_required``). It is background work, so its connections take the
worker's timeouts. It prints counts only. If a step failed, it prints them all the same and ends
with one fixed code (``retention_incomplete``) and a status other than 0. Nothing schedules this
command: it is an operator's. The worker makes the same steps itself, on its own connection.
"""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from django.core.management.base import BaseCommand, CommandError
from django.db import DatabaseError, InterfaceError

from glow_server import loader
from glow_server.connections import WORKER, connecting_as
from glow_server.identity import ForeignDatabase
from glow_server.retention import RetentionReport, run_retention

INCOMPLETE = "retention_incomplete"
UNAVAILABLE = "database_unavailable"


class Command(BaseCommand):  # type: ignore[misc]
    help = "Remove expired request keys, sessions, cache rows, settled events and changes, once."

    def handle(self, *args: Any, **options: Any) -> None:
        try:
            loader.process_configuration()
        except loader.ServerRefused as refused:
            raise CommandError(refused.safe_message()) from None
        try:
            with connecting_as(WORKER):
                report: RetentionReport = run_retention()
        except ForeignDatabase:
            raise CommandError("identity_mismatch") from None
        except (DatabaseError, InterfaceError):
            # Its text can name the server and the role.
            raise CommandError(UNAVAILABLE) from None
        counts = ", ".join(f"{name} {value}" for name, value in asdict(report).items())
        self.stdout.write(f"retention sweeps: {counts}")
        if report.steps_unknown:
            self.stderr.write("failed_step_count_unknown")
            raise CommandError(INCOMPLETE)
