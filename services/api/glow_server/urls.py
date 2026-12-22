"""The composed server's one URL file (the SV5 brief's D2): the health routes, SV1's identity
routes, SV2's member routes, SV3's page and action routes, and SV4's chat and F12 routes, each
slice's own list imported unchanged.

No staff route is served (P07), and not the served runtime's development recommendations. An
address none of these names, a request Django itself refuses and an uncaught error each get the
fixed JSON body of ``answers``, through the four handlers below.

``ROUTE_NAMES`` is the closed set of names telemetry may give a request's route: each URL's own
name, with its namespaces, never its path, so no path parameter is ever logged. ``start`` hands it
to ``glow_api.telemetry`` once, when the server starts.
"""

from collections.abc import Iterator
from typing import Any

from django.urls import path

from glow_chat.urls import urlpatterns as chat_routes
from glow_discovery.interaction_urls import urlpatterns as interaction_routes
from glow_discovery.urls import urlpatterns as discovery_routes
from glow_identity.urls import urlpatterns as identity_routes
from glow_notifications.urls import urlpatterns as notification_routes
from glow_profiles.urls import urlpatterns as profile_routes
from glow_server import views

health_routes = [
    path("health/live", views.LivenessView.as_view(), name="liveness"),
    path("health/ready", views.ReadinessView.as_view(), name="readiness"),
]

urlpatterns = [
    *health_routes,
    *identity_routes,
    *profile_routes,
    *discovery_routes,
    *interaction_routes,
    *chat_routes,
    *notification_routes,
]

handler400 = "glow_server.answers.bad_request"
handler403 = "glow_server.answers.permission_denied"
handler404 = "glow_server.answers.not_found"
handler500 = "glow_server.answers.server_error"


def _named(patterns: Any, namespaces: tuple[str, ...] = ()) -> Iterator[str]:
    for pattern in patterns:
        if hasattr(pattern, "url_patterns"):
            inner = (*namespaces, pattern.namespace) if pattern.namespace else namespaces
            yield from _named(pattern.url_patterns, inner)
        elif pattern.name:
            yield ":".join((*namespaces, pattern.name))


ROUTE_NAMES: frozenset[str] = frozenset(_named(urlpatterns))
