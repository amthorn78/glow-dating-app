"""The chat suite's Django settings (SV4 A2; its brief's D10).

Like the discovery suite's settings (``glow_ordering_proof.discovery_settings``), it never imports
the API's settings; it refuses to start when a forbidden connection name or any ``PG*`` name is
present; it connects only to the disposable database the proof's own variables name, with every
libpq option explicit and the password read from a passfile; every new connection must find its
database's comment equal to the run's marker; and it installs the proof package, whose
``dbshell`` refuses. The chat database, ``glow_chat_proof``, is the only suite database in its
own job's PostgreSQL (SV4 A0's split, D2), beside one decoy database carrying another marker.

On top of SV1's fragment (``glow_identity.conf``), SV2's (``glow_profiles.conf``) and SV3's
(``glow_discovery.conf``) it serves the chat URL configuration (``glow_ordering_proof.chat_urls``:
SV1's identity routes, through which the suite signs in, SV2's member routes, through which it
builds the cases' own members, SV3's page and action routes, through which it matches them, and
chat's routes, D8). Its two keys, the JWT signing key and its own ``SECRET_KEY``, are generated
for the run and each read from a file named by its variable (``identity_environment``; the job
names the chat suite's own files). ``ATOMIC_REQUESTS`` is off; chat's views are
``non_atomic_requests`` whatever it says (D8), and a case shows it.

**The provider** (D8): these settings alone name the history read's text reader,
``GLOW_CHAT_TEXT_READER``, the in-memory fixture provider the suite delivers to
(``chat_support.text_reader``). No provider call leaves the process; no HDE call is possible, as
the discovery settings' fixture compatibility adapter is in-process.

**F12** (SV4 B1; its brief's D16 and D19; DM-101's AM1): SV4 B1's settings fragment
(``glow_notifications.conf``) and F12's routes in the chat URL configuration; and, alone in the
repository, the token store's and the push transport's factories, ``GLOW_NOTIFICATIONS_TOKEN_STORE``
and ``GLOW_NOTIFICATIONS_PUSH_TRANSPORT``, the in-memory fixtures (``chat_support.token_store`` and
``chat_support.push_transport``), each of which refuses any environment but development and test.

**The connections** (the SV5 brief's D9 and D10): every connection has the worker's timeouts,
keepalives and lifetime, taken from the composed server's one place for them
(``glow_server.connections``, which needs no driver and no loader), so every case of this suite, the
sweeps' own among them, runs as the worker will. The composed server's backend gives them itself;
here Django's own backend is given them as options.

**The media ports** (the SV5 brief's D4): these settings name the photos' ports, the sample ones in
this process's memory (``GLOW_PROFILES_MEDIA_PORTS``); ``glow_profiles`` has no default to them.

**The process's environment** (the SV5 brief's D4): SV1's fragment gives its fixture mail backend
and its local-memory cache in development and test only, so these settings load only in a process
whose own ``GLOW_ENV`` is one of the two; no setting stands in for it.

Run with ``GLOW_ENV=test`` and
``DJANGO_SETTINGS_MODULE=glow_ordering_proof.chat_settings`` in a clean process.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

from psycopg import IsolationLevel

from glow_ordering_proof import environment, identity_environment, marker

REPO_ROOT = Path(__file__).resolve().parents[3]
API_ROOT = REPO_ROOT / "services" / "api"
# glow_chat, glow_discovery, glow_profiles, glow_identity and glow_persistence are imported from
# services/api unchanged.
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

environment.require_clean_environment(os.environ)
_options = environment.connection_options(os.environ)
marker.install(environment.expected_comment(environment.database_marker(os.environ)))

from glow_discovery import conf as _discovery  # noqa: E402 - after the API's path is added
from glow_identity import conf as _identity  # noqa: E402
from glow_notifications import (  # type: ignore[import-not-found]  # noqa: E402
    conf as _notifications,
)
from glow_profiles import conf as _profiles  # noqa: E402
from glow_server.connections import WORKER as _WORKER  # noqa: E402

globals().update(_identity.settings())

INSTALLED_APPS = [
    *_identity.INSTALLED_APPS,
    *_profiles.INSTALLED_APPS,
    *_discovery.INSTALLED_APPS,
    *_notifications.INSTALLED_APPS,
    "glow_ordering_proof.apps.ProofConfig",
]
ROOT_URLCONF = "glow_ordering_proof.chat_urls"
SECRET_KEY = identity_environment.secret_key(os.environ)
HEADLESS_JWT_PRIVATE_KEY = identity_environment.jwt_private_key(os.environ)
# Django's test client is the only client: no host is served.
ALLOWED_HOSTS = ["testserver"]
DATABASES = {"default": environment.django_database(_options)}
# P06.DB's design: READ COMMITTED with row locks.
DATABASES["default"]["OPTIONS"]["isolation_level"] = IsolationLevel.READ_COMMITTED  # type: ignore[index]
DATABASES["default"]["ATOMIC_REQUESTS"] = False
# The SV5 brief's D10: the worker's connections.
DATABASES["default"]["OPTIONS"].update(_WORKER.parameters())  # type: ignore[attr-defined]
DATABASES["default"]["CONN_MAX_AGE"] = _WORKER.max_age
DATABASES["default"]["CONN_HEALTH_CHECKS"] = _WORKER.health_checks
# SV3's D6: the fixture compatibility adapter, selected here and in the discovery settings only,
# for the pages through which the cases' members like each other.
GLOW_DISCOVERY_COMPATIBILITY_FIXTURE = "explicitly-synthetic-ready"
# SV5's D4: the media ports, the in-memory samples, which nothing falls back to.
GLOW_PROFILES_MEDIA_PORTS = "glow_profiles.media_fixtures.default_ports"
# D8, "The provider": the history read's text reader, the in-memory fixture, named here only.
GLOW_CHAT_TEXT_READER = "glow_ordering_proof.chat_support.text_reader"
# SV4 B1 (D16; DM-101's AM1): the token store and the push transport, the in-memory fixtures,
# named here only.
GLOW_NOTIFICATIONS_TOKEN_STORE = "glow_ordering_proof.chat_support.token_store"
GLOW_NOTIFICATIONS_PUSH_TRANSPORT = "glow_ordering_proof.chat_support.push_transport"
# Every record goes to the root logger at DEBUG, where the suite's capture reads it; no handler is
# configured here, so nothing is printed by it.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "root": {"level": "DEBUG", "handlers": []},
    "loggers": {"django": {"level": "DEBUG", "handlers": [], "propagate": True}},
}
