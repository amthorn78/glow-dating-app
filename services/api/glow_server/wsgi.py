"""The composed server's WSGI application. Importing it loads the settings, and so runs the loader;
then the server says, once, what it serves and what is off (``start``)."""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "glow_server.settings")
application = get_wsgi_application()

from glow_server import loader, start  # noqa: E402 - after Django is set up

loader.require_role(loader.process_configuration().service_role, "api")
start.announce()
