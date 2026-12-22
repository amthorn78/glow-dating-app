"""The composed server's settings for its offline checks (SV5 A2): ``glow_server.settings``, whole
and through its own loader, with Django's dummy database backend in the engine's place.

The API's own environment has no PostgreSQL driver, and Django loads a database backend as soon as
it loads a model. So the offline tests take every setting the server's module makes, and replace
the engine alone: the loader, the table's adapters, the middleware, the URL file and the handlers
are the server's own. Anything that reaches the database fails, as under the other offline
settings. The engine itself, and the identity check in it, are shown with a driver in
``proofs/postgres-ordering``.
"""

from glow_server import settings as _server
from glow_server.settings import *  # noqa: F403 - the server's settings, whole

SERVER_ENGINE = _server.DATABASES["default"]["ENGINE"]
DATABASES = {"default": {**_server.DATABASES["default"], "ENGINE": "django.db.backends.dummy"}}
