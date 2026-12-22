"""``diffsettings`` under the composed server's settings: refused.

Django's own command prints every setting as it is, ``SECRET_KEY`` and the signing key among them.
This package's command takes its place (an installed app's command comes before Django's own) and
refuses before anything is printed, so no command under these settings dumps a secret.
"""

from __future__ import annotations

from argparse import ArgumentParser
from typing import Any

from django.core.management.base import BaseCommand, CommandError

REFUSAL = "refusing diffsettings: it prints settings as they are, secrets among them"


class Command(BaseCommand):  # type: ignore[misc]
    help = "Refused under the composed server's settings: it would print secrets."
    requires_system_checks: list[str] = []

    def add_arguments(self, parser: ArgumentParser) -> None:
        # Django's own options, accepted so that any invocation reaches the refusal.
        parser.add_argument("--all", action="store_true")
        parser.add_argument("--default")
        parser.add_argument("--output", default="hash")

    def handle(self, *args: Any, **options: Any) -> None:
        raise CommandError(REFUSAL)
