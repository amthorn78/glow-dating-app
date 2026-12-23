"""The composed server's database backend (the SV5 brief's D3, D5 and D10): Django's PostgreSQL
backend, with the loader's target and password, the database's identity, READ COMMITTED, the
timeouts and the keepalives all given in the connection's own path, so that no settings module can
leave them out.

Named as the engine (``"ENGINE": "glow_server.database"``); Django loads ``base``, which is the only
module of ``glow_server`` that needs the PostgreSQL driver.
"""
