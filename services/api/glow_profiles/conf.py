"""SV2's settings fragment: what a settings module that serves the profile routes adds to SV1's
(``glow_identity.conf``). It holds no key, password or connection; the settings module that uses
it supplies them, as SV1's does. ``ATOMIC_REQUESTS`` stays off: each SV2 operation is the whole of
its transaction. The proof's profile settings use it; P11 wires the runtime.

It names no media ports (the SV5 brief's D4). The settings module that serves photos names their
factory itself, in ``GLOW_PROFILES_MEDIA_PORTS`` (a dotted path to a callable that returns a
``glow_domain.media.MediaPorts``; ``glow_profiles.media.media_ports``): the proof's settings name
the sample ports, ``glow_profiles.media_fixtures.default_ports``. With none named, each media
operation that needs a port refuses with ``provider_unavailable``, and a discovery page shows no
photo. Nor does it name the chart step's resolver (``GLOW_PROFILES_CHART_RESOLVER``;
``glow_profiles.chart.chart_resolver``): with none named, the worker's step refuses and the birth
input stays ``pending``."""

from __future__ import annotations

INSTALLED_APPS = ["glow_profiles.apps.ProfilesConfig"]
