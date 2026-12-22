"""The app connects only to its own database (the SV5 brief's D5; ADR 0004, decision 2).

A host, a port and a name are a route, not a database. PostgreSQL lets every role connect to every
database of a service unless that is revoked there, so a wrong name in the configuration would
open another database of the same service, HDE's among them. So the app's database names itself:
whoever creates it sets its comment to the app's identity for that environment, and ``verify``
reads that comment on every new connection, before any statement of the app's. Unless the whole
comment is the configured identity, the connection is closed and ``ForeignDatabase`` is raised.

This module needs no driver: it works on any connection that gives a cursor, so it is tested
without one. ``database.base`` calls it from the connection's own set-up.

The refusal names no value: not the identity, not the comment found, not the database.
"""

from __future__ import annotations

from typing import Any

# The comment of the connection's own database. It reads the catalog only, takes no lock a member's
# row needs, and writes nothing.
QUERY = (
    "SELECT pg_catalog.shobj_description(d.oid, 'pg_database')"
    " FROM pg_catalog.pg_database AS d"
    " WHERE d.datname = pg_catalog.current_database()"
)
REFUSAL = "refusing this database: its comment is not the app's identity; the connection is closed"
SHELL_REFUSAL = "refusing dbshell: it starts psql outside Django, where the identity is not checked"


class ForeignDatabase(Exception):
    """The connected database does not carry the app's identity.

    Deliberately not a ``django.db.DatabaseError``: Django handles some of those itself
    (``makemigrations`` turns an ``OperationalError`` into a warning and carries on), and code that
    retries a database error must not retry this one.
    """


def verify(connection: Any, expected: str) -> None:
    """Pass, or close ``connection`` and raise. ``connection`` is Django's wrapper of a connection
    that exists and has run only its own session settings."""
    try:
        with connection.cursor() as cursor:
            cursor.execute(QUERY)
            row = cursor.fetchone()
    except BaseException:
        connection.close()
        raise
    comment = row[0] if row else None
    # The whole comment, as one string: no prefix, no pattern, and never an empty identity.
    if not expected or not isinstance(comment, str) or comment != expected:
        connection.close()
        raise ForeignDatabase(REFUSAL)
