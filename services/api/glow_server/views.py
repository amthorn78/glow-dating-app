"""The composed server's two health routes (the SV5 brief's D2).

- **Liveness** says only that this process answers.
- **Readiness** answers 200 only when the database is reachable, is the app's own (``identity``,
  D5) and has every migration applied. Otherwise 503, with no detail: not which of the three
  failed, and nothing of an error. The served runtime's own readiness (``glow_api``) stays 503.

Both take ``GET`` only, need no credential, and are never cached. Any other answer is the fixed
body of ``answers``.
"""

from __future__ import annotations

from typing import Any

from django.http import HttpRequest, HttpResponse, JsonResponse
from django.views import View

from glow_server import answers

READY = "ready"
NOT_READY = "not_ready"


def _no_store(response: HttpResponse) -> HttpResponse:
    response["Cache-Control"] = "no-store"
    return response


def database_is_ready() -> bool:
    """Whether a connection can be had, to the app's own database, with no migration unapplied.
    Whatever goes wrong, the answer is no; nothing is logged or returned of it."""
    from django.db import connection
    from django.db.migrations.executor import MigrationExecutor

    try:
        # A connection opened now is checked for the app's identity as it is made; one that is
        # already open was checked when it was.
        connection.ensure_connection()
        executor = MigrationExecutor(connection)
        return not executor.migration_plan(executor.loader.graph.leaf_nodes())
    except Exception:  # noqa: BLE001 - not ready, whatever the reason; no detail leaves here
        return False


class _HealthView(View):  # type: ignore[misc]
    http_method_names = ["get", "head"]

    def http_method_not_allowed(self, request: HttpRequest, *args: Any, **kwargs: Any) -> Any:
        response = answers.error(405)
        response["Allow"] = "GET, HEAD"
        return response


class LivenessView(_HealthView):
    def get(self, request: HttpRequest) -> HttpResponse:
        return _no_store(JsonResponse({"status": "alive"}))


class ReadinessView(_HealthView):
    def get(self, request: HttpRequest) -> HttpResponse:
        if database_is_ready():
            return _no_store(JsonResponse({"status": READY}))
        return _no_store(JsonResponse({"status": NOT_READY}, status=503))
