"""SV5 A2, the composed server: SV1's to SV4's slices served together, in development and test.

One process serves sign-in, profiles and photos, discovery and interactions, chat and notifications
under one settings module (``settings``) and one URL file (``urls``), on the app's own PostgreSQL
database. It is sealed like the slices: the image copies only ``glow_api`` and ``glow_domain``, and
``glow_api.runtime`` refuses every settings module but its own, so nothing here is deployed or
served to a person (the SV5 brief's D1).

- ``loader``: what the server may start with, and nothing else. Development and test only; the
  database's names; the secrets, each from its own file (``secret_files``); the adapters
  (``adapters``). Every refusal is one fixed code, which may name a variable or a slot and never
  holds a value or a path.
- ``runtime``: the entrypoint, ``python -m glow_server.runtime``. The loader runs before any server
  or application import; the command line is fixed; the address is loopback.
- ``database``: the connection's backend. On every new connection, before any statement of the
  app's, it reads the database's own comment and closes the connection unless the whole of it is
  the configured identity (D5).
- ``cache``: Django's database cache for allauth's limits, with a keyed key (D7).
- ``answers``, ``views`` and ``urls``: every route of the four slices, the health routes, and a
  fixed JSON body for every answer no slice gives.
- ``samples``: the factories of the sample adapters the table names, one instance for the process.
"""
