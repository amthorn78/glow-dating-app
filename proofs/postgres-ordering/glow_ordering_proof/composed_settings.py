"""The composed suite's Django settings (SV5 A2; its brief's D2 and D14).

They are the composed server's own settings, whole (``glow_server.settings``, imported from
``services/api`` unchanged), with one addition: the proof package as an installed app, whose
``dbshell`` refuses. ``tests/test_composed_offline.py`` pins that this is the only difference.

So everything the other suites' settings do for themselves is the server's here, and is what the
suite proves:

- **The loader.** Importing these settings runs ``glow_server.loader`` on the process's own
  environment: development and test only, the names it refuses by presence (a connection URL, a
  libpq name, every inherited name), a loopback host, and the secrets, each from its own file in
  ``GLOW_SECRETS_DIR``. There is no ``PROOF_DB_*`` name and no passfile here.
- **The database's identity.** The server's own backend (``glow_server.database``) reads the
  database's comment on every new connection and closes it unless the whole of it is
  ``GLOW_DATABASE_IDENTITY``; the run's identity, generated for the run, takes the place the run's
  marker has in the other suites.
- **The adapters.** The sample mail backend, photo ports, chat provider, token store, push
  transport and compatibility case, each from the server's one table
  (``glow_server.adapters``), and Django's database cache.

Run with ``GLOW_ENV=test`` and ``DJANGO_SETTINGS_MODULE=glow_ordering_proof.composed_settings`` in
a clean process, with the server's own variables.
"""

from __future__ import annotations

import sys
from pathlib import Path

# glow_server and the packages it composes are imported from services/api unchanged. The path
# is kept in a lower-case name: an upper-case one would be a setting the server does not have.
_api_root = Path(__file__).resolve().parents[3] / "services" / "api"
if str(_api_root) not in sys.path:
    sys.path.insert(0, str(_api_root))

from glow_server import settings as _server  # noqa: E402 - after the API's path is added
from glow_server.settings import *  # noqa: E402, F403 - the server's settings, whole

# The one addition: the proof's own dbshell, which refuses (P06.DB's carried item 6; DM-12).
INSTALLED_APPS = [*_server.INSTALLED_APPS, "glow_ordering_proof.apps.ProofConfig"]
