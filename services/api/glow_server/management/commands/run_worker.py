"""One foreground outbox consumer. SIGTERM requests a stop at the next step boundary."""

from __future__ import annotations

import signal
import threading
from typing import Any

from django.core.management.base import BaseCommand

from glow_server import loader, start, worker, worker_runtime
from glow_server.identity import ForeignDatabase


class Command(BaseCommand):  # type: ignore[misc]
    requires_system_checks: list[str] = []

    def handle(self, *args: Any, **options: Any) -> None:
        stop = threading.Event()
        old = signal.signal(signal.SIGTERM, lambda *_: stop.set())
        try:
            loader.require_role(loader.process_configuration().service_role, "worker")
            loop = worker.Worker(stop)
            start.announce()
            loop.run()
        except loader.ServerRefused as refused:
            worker_runtime.refuse(refused)
        except ForeignDatabase:
            worker_runtime.refuse(loader.ServerRefused("identity_mismatch"))
        finally:
            signal.signal(signal.SIGTERM, old)
