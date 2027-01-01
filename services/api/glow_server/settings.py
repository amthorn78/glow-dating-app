"""The composed server's one settings module (the SV5 brief's D2, D3, D5 and D7).

**Only through the loader.** Importing this module runs ``loader.start`` on the process's own
environment. A refusal ends the import with the loader's fixed code and nothing else; an admitted
configuration is kept for the process, where the database backend reads its target and password.
Development and test only.

**What it composes,** each from its own fragment, unchanged: SV1's (``glow_identity.conf``), SV2's
(``glow_profiles.conf``), SV3's (``glow_discovery.conf``) and SV4's (``glow_notifications.conf``),
with the served runtime's telemetry middleware and logging (``glow_api.telemetry``).

**It names no adapter itself.** The mail backend, the cache, the photo ports, the chat text reader
and provider name, the token store, the push transport, the compatibility case and the chart
resolver all come from the loader's table (``adapters``). A feature that is off leaves its setting
unset.

**The database** is the app's own (``database``): its target and its password come from the loader,
and the password is in no setting. ``ATOMIC_REQUESTS`` is off: each operation of a slice is the
whole of its transaction, and allauth's limits are counted on the request's own connection, where
a rollback would undo the count (D7). ``DEBUG`` is off. How long a connection lives is named here
(``CONN_MAX_AGE``, ``CONN_HEALTH_CHECKS``), from the server's set (``connections``); its timeouts
and keepalives are not, because the backend gives them itself (D10).

**Secrets here.** Django reads ``SECRET_KEY``, and allauth the signing key, from settings, so those
two are settings; nothing prints them (``diffsettings`` is refused by this package's own command).
``SECRET_KEY`` also keys the stored request digests, discovery's cursors, the order of
recommendations and, since AC3-A, broader discovery's order of the day (``glow_discovery/keys.py``),
allauth's encrypted session reference in each token, the cache's keys and Django's check on every
signed-in session: changing it gives other orders, invalidates each of the others and signs every
member out.

No setting says which environment this is: each sample adapter reads the process's own
``GLOW_ENV`` (D4).
"""

from __future__ import annotations

import os
from typing import Any

from django.core.exceptions import ImproperlyConfigured

from glow_api.telemetry import LOGGING as LOGGING
from glow_api.telemetry import Event, configure_logging, emit_event
from glow_discovery import conf as _discovery
from glow_identity import conf as _identity
from glow_notifications import conf as _notifications
from glow_profiles import conf as _profiles
from glow_server import connections, loader, secret_files

configure_logging()
try:
    _configuration = loader.start(os.environ)
except loader.ServerRefused as _refused:
    emit_event(Event.CONFIGURATION_REJECTED, outcome="rejected", error_code="configuration_invalid")
    # The fixed code and the names it may give; never a value.
    raise ImproperlyConfigured(_refused.safe_message()) from None

_adapters: dict[str, Any] = dict(_configuration.adapters.settings)
# SV1's fragment, with the mail backend and the cache the table gives; never the fragment's samples.
globals().update(
    _identity.settings(email_backend=_adapters.pop("EMAIL_BACKEND"), caches=_adapters.pop("CACHES"))
)
# Every other setting the table fills: the slices' factories and the chat provider's name.
globals().update(_adapters)

INSTALLED_APPS = [
    *_identity.INSTALLED_APPS,
    *_profiles.INSTALLED_APPS,
    *_discovery.INSTALLED_APPS,
    *_notifications.INSTALLED_APPS,
    "glow_server.apps.ServerConfig",
]
MIDDLEWARE = [
    "glow_api.telemetry.CorrelationMiddleware",
    "glow_server.answers.JsonAnswersMiddleware",
    *_identity.MIDDLEWARE,
]
ROOT_URLCONF = "glow_server.urls"
WSGI_APPLICATION = "glow_server.wsgi.application"
DEBUG = False
ALLOWED_HOSTS = list(_configuration.allowed_hosts)

SECRET_KEY = _configuration.secrets.value(secret_files.DJANGO_SECRET_KEY)
HEADLESS_JWT_PRIVATE_KEY = _configuration.secrets.value(secret_files.JWT_SIGNING_KEY)

_database = _configuration.database
_connections = connections.server(_configuration.timeout_seconds)
DATABASES = {
    "default": {
        # Django's PostgreSQL backend, with the app's identity checked on every new connection.
        "ENGINE": "glow_server.database",
        "HOST": _database.host,
        "PORT": str(_database.port),
        "NAME": _database.name,
        "USER": _database.user,
        # No PASSWORD: the backend takes it from the loader's configuration.
        "ATOMIC_REQUESTS": False,
        "CONN_MAX_AGE": _connections.max_age,
        "CONN_HEALTH_CHECKS": _connections.health_checks,
        "OPTIONS": {
            # A loopback address or a local socket (the loader refuses any other host).
            "sslmode": "disable",
            "gssencmode": "disable",
            "connect_timeout": 10,
            "application_name": "glow-server",
        },
    }
}
