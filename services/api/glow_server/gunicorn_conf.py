"""The composed server's Gunicorn logging: the served runtime's allowlisted formatter, installed
before the application is loaded. Request paths, query strings, headers and exception text never
enter the server's logs."""

from copy import deepcopy

from glow_api.telemetry import LOGGING

accesslog = None
errorlog = "-"
loglevel = "info"
logconfig_dict = deepcopy(LOGGING)
