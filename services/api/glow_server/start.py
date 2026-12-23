"""What the composed server does once, when it starts (the SV5 brief's D2; A1's review, R5).

- **The route names.** ``glow_api.telemetry`` is given the closed set of this server's URL names
  (``urls.ROUTE_NAMES``), so each request's log line names the URL that matched it and never a
  path.
- **What is off.** A feature the server was started without says so by one declared event,
  ``feature_off``: the log drops the text of any other line, and a missing adapter otherwise shows
  only as a refused request, or, for photos, as a discovery page that shows none.

Both need the loader to have run in this process; without it there is nothing to announce, and
``announce`` refuses.
"""

from __future__ import annotations

import threading

from glow_api.telemetry import Event, declare_routes, emit_event
from glow_server import loader

_lock = threading.Lock()
_announced = False


def announce() -> tuple[str, ...]:
    """Declare the route names and say what is off, once for the process; the features that are
    off, in the table's order."""
    global _announced
    configuration = loader.process_configuration()
    from glow_server.urls import ROUTE_NAMES

    off = configuration.adapters.off
    with _lock:
        if _announced:
            return off
        declare_routes(ROUTE_NAMES)
        for feature in off:
            emit_event(
                Event.FEATURE_OFF,
                component="worker" if configuration.service_role == "worker" else "server",
                feature=feature,
            )
        _announced = True
    return off
