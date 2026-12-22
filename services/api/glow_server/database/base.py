"""Django's PostgreSQL backend, as the composed server connects (the SV5 brief's D3 and D5).

- **Only through the loader.** The target and the password come from this process's loaded
  configuration (``loader.process_configuration``): the password is in no Django setting, and a
  process in which the loader has not run cannot connect at all. Settings that name another host,
  port, database or user than the loader admitted are refused, not followed.
- **Only to the app's own database.** After Django's own session settings, which read no data, and
  before anything else, the connection reads its database's comment and is closed unless the whole
  of it is the configured identity (``identity.verify``). It runs in the connection's own set-up, so
  it holds for every connection of every thread, the first and each one opened again, and before
  any ``connection_created`` receiver.
- **READ COMMITTED**, whatever the server's or the database's default: P06.DB's design, which every
  writer's row locks rely on.

``dbshell`` is refused: it starts ``psql`` outside Django, where none of this runs.
"""

from __future__ import annotations

from typing import Any

from django.core.exceptions import ImproperlyConfigured
from django.db.backends.postgresql import base as postgresql
from django.db.backends.postgresql import client as postgresql_client
from django.db.backends.postgresql.psycopg_any import IsolationLevel

from glow_api.telemetry import Event, emit_event
from glow_server import identity, loader, secret_files

SETTINGS_CHANGED = "database_settings_changed"
# The only OPTIONS the settings may hold: another could name another route (``hostaddr``).
OPTIONS = frozenset({"sslmode", "gssencmode", "connect_timeout", "application_name"})


class DatabaseClient(postgresql_client.DatabaseClient):  # type: ignore[misc]
    def runshell(self, parameters: Any) -> None:
        raise identity.ForeignDatabase(identity.SHELL_REFUSAL)


class DatabaseWrapper(postgresql.DatabaseWrapper):  # type: ignore[misc]
    client_class = DatabaseClient

    def get_connection_params(self) -> dict[str, Any]:
        configuration = loader.process_configuration()
        target = configuration.database
        params: dict[str, Any] = super().get_connection_params()
        named = tuple(str(params.get(name)) for name in ("host", "port", "dbname", "user"))
        extra = set(self.settings_dict["OPTIONS"]) - OPTIONS
        if extra or named != (target.host, str(target.port), target.name, target.user):
            # A fixed code: no setting's value and none of the loader's.
            raise ImproperlyConfigured(SETTINGS_CHANGED)
        params["password"] = configuration.secrets.value(secret_files.DATABASE_RUNTIME_SECRET)
        # Never in clear, whatever the other end asks for.
        params["require_auth"] = "scram-sha-256"
        return params

    def connect(self) -> None:
        """Django keeps the connection before its set-up has finished: a failure closes it."""
        try:
            super().connect()
        except BaseException:
            self.close()
            raise

    def get_new_connection(self, conn_params: Any) -> Any:
        connection = super().get_new_connection(conn_params)
        self.isolation_level = IsolationLevel.READ_COMMITTED
        connection.isolation_level = IsolationLevel.READ_COMMITTED
        return connection

    def init_connection_state(self) -> None:
        super().init_connection_state()
        try:
            identity.verify(self, loader.process_configuration().database.identity)
        except identity.ForeignDatabase:
            # The one line a log keeps of it: a declared event, with no value.
            emit_event(Event.SERVER_ERROR, component="server", error_code="identity_mismatch")
            raise
