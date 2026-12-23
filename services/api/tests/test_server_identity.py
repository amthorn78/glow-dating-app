"""SV5 A2 (its brief's D5; DM-107's AT4): the app connects only to its own database.

``identity.verify`` is shown here on stand-in connections, with no driver: it reads the database's
own comment in one statement, and closes the connection and refuses unless the whole comment is
the configured identity. The refusal names no value.

The backend that calls it (``glow_server.database.base``) needs the PostgreSQL driver, which this
environment does not have. Its source is read here; ``proofs/postgres-ordering`` shows it through
Django's real connection path, offline with a stand-in server and on a database.
"""

from __future__ import annotations

import ast
import unittest
from typing import Any

from glow_server import identity
from tests.server_support import API_ROOT, IDENTITY

BACKEND = API_ROOT / "glow_server" / "database" / "base.py"


class Cursor:
    def __init__(self, connection: Connection) -> None:
        self.connection = connection

    def __enter__(self) -> Cursor:
        return self

    def __exit__(self, *exc: object) -> None:
        return None

    def execute(self, sql: str, params: Any = None) -> None:
        self.connection.statements.append(str(sql))
        if self.connection.error is not None:
            raise self.connection.error

    def fetchone(self) -> Any:
        return self.connection.row


class Connection:
    """A stand-in for Django's wrapper: it answers the one query with a row and records."""

    def __init__(self, row: Any, error: BaseException | None = None) -> None:
        self.row = row
        self.error = error
        self.statements: list[str] = []
        self.closed = 0

    def cursor(self) -> Cursor:
        return Cursor(self)

    def close(self) -> None:
        self.closed += 1


class VerifyTests(unittest.TestCase):
    def test_the_whole_comment_must_be_the_identity(self) -> None:
        connection = Connection((IDENTITY,))
        identity.verify(connection, IDENTITY)
        self.assertEqual(connection.statements, [identity.QUERY])
        self.assertEqual(connection.closed, 0)

    def test_any_other_comment_closes_the_connection_and_refuses(self) -> None:
        other = "glow-app:" + "fedcba9876543210" * 2
        for name, row in (
            ("another identity", (other,)),
            ("HDE's kind of comment", ("default administrative connection database",)),
            ("no comment", (None,)),
            ("an empty comment", ("",)),
            ("no row", None),
            ("a prefix of it", (IDENTITY[:-1],)),
            ("it with more after", (IDENTITY + "x",)),
            ("it with a space", (IDENTITY + " ",)),
            ("it in another case", (IDENTITY.upper(),)),
            ("it with a line after", (IDENTITY + "\n",)),
            ("bytes", (IDENTITY.encode("ascii"),)),
            ("a number", (7,)),
        ):
            with self.subTest(comment=name):
                connection = Connection(row)
                with self.assertRaises(identity.ForeignDatabase) as refused:
                    identity.verify(connection, IDENTITY)
                self.assertEqual(connection.closed, 1)
                self.assertEqual(connection.statements, [identity.QUERY])
                # The refusal names no value: not the identity, not what was found.
                text = str(refused.exception)
                self.assertEqual(text, identity.REFUSAL)
                self.assertNotIn(IDENTITY, text)
                self.assertNotIn(other, text)

    def test_an_empty_identity_matches_nothing(self) -> None:
        for row in (("",), (None,), None):
            with self.subTest(row=row):
                connection = Connection(row)
                with self.assertRaises(identity.ForeignDatabase):
                    identity.verify(connection, "")
                self.assertEqual(connection.closed, 1)

    def test_an_error_while_reading_closes_the_connection_too(self) -> None:
        connection = Connection((IDENTITY,), error=RuntimeError("the server went away"))
        with self.assertRaises(RuntimeError):
            identity.verify(connection, IDENTITY)
        self.assertEqual(connection.closed, 1)

    def test_the_query_reads_the_catalog_only(self) -> None:
        query = identity.QUERY
        self.assertTrue(query.startswith("SELECT pg_catalog.shobj_description("))
        self.assertIn("pg_catalog.current_database()", query)
        for word in ("glow_", "auth_", "FOR ", "INSERT", "UPDATE", "DELETE", ";", "%s"):
            self.assertNotIn(word, query)

    def test_the_refusal_is_not_a_database_error(self) -> None:
        # Django handles some database errors itself, and code that retries one must not retry
        # this.
        self.assertEqual(identity.ForeignDatabase.__mro__[1], Exception)
        self.assertEqual(identity.ForeignDatabase.__module__, "glow_server.identity")


class BackendSourceTests(unittest.TestCase):
    """The backend's own code, read: this environment cannot import it."""

    def setUp(self) -> None:
        self.tree = ast.parse(BACKEND.read_text(encoding="utf-8"))
        (self.wrapper,) = [
            node
            for node in self.tree.body
            if isinstance(node, ast.ClassDef) and node.name == "DatabaseWrapper"
        ]
        self.methods = {
            node.name: node for node in self.wrapper.body if isinstance(node, ast.FunctionDef)
        }

    def lines(self, name: str) -> list[str]:
        return [ast.unparse(statement) for statement in self.methods[name].body]

    def test_it_is_djangos_postgresql_backend_with_four_methods_of_its_own(self) -> None:
        self.assertEqual(
            [ast.unparse(base) for base in self.wrapper.bases], ["postgresql.DatabaseWrapper"]
        )
        self.assertEqual(
            sorted(self.methods),
            ["connect", "get_connection_params", "get_new_connection", "init_connection_state"],
        )

    def test_the_identity_is_checked_straight_after_djangos_own_session_settings(self) -> None:
        lines = self.lines("init_connection_state")
        self.assertEqual(lines[0], "super().init_connection_state()")
        self.assertEqual(len(lines), 3)
        self.assertEqual(lines[2], "connections.lock_if_worker(self)")
        self.assertTrue(
            lines[1].startswith(
                "try:\n    identity.verify(self, "
                "loader.process_configuration().database.identity)\n"
                "except identity.ForeignDatabase:\n"
            )
        )
        # A refusal is said once, by a declared event, and still raised.
        self.assertIn('error_code="identity_mismatch"', BACKEND.read_text(encoding="utf-8"))
        self.assertTrue(lines[1].rstrip().endswith("raise"))

    def test_the_target_and_the_password_come_from_the_loader_alone(self) -> None:
        lines = self.lines("get_connection_params")
        self.assertEqual(lines[0], "configuration = loader.process_configuration()")
        self.assertIn(
            "params['password'] = "
            "configuration.secrets.value(secret_files.DATABASE_RUNTIME_SECRET)",
            lines,
        )
        text = "\n".join(lines)
        # Settings that name another target than the loader's are refused, not followed.
        self.assertIn("raise ImproperlyConfigured(SETTINGS_CHANGED)", text)
        self.assertIn("(target.host, str(target.port), target.name, target.user)", text)

    def test_the_password_is_only_ever_given_by_scram(self) -> None:
        # SV5 A2-C2: beside the password, in the backend, where no settings module can leave it
        # out. The proof shows the driver's answer to a request for the password in clear.
        lines = self.lines("get_connection_params")
        password = next(i for i, line in enumerate(lines) if line.startswith("params['password']"))
        self.assertEqual(
            lines[password + 1 :],
            [
                "params['require_auth'] = 'scram-sha-256'",
                # SV5 B (D10): the timeouts and the keepalives, in the same place.
                "params.update(connections.current(configuration.timeout_seconds).parameters())",
                "return params",
            ],
        )
        settings = (API_ROOT / "glow_server" / "settings.py").read_text(encoding="utf-8")
        self.assertNotIn("require_auth", settings)

    def test_the_settings_hold_only_the_options_the_backend_admits(self) -> None:
        # SV5 A2-C2: the check reads the setting itself, whose keys Django takes some of out before
        # the driver's parameters are made. The proof shows each other key refused.
        self.assertIn(
            "extra = set(self.settings_dict['OPTIONS']) - OPTIONS",
            self.lines("get_connection_params"),
        )
        (admitted,) = [
            ast.literal_eval(node.value.args[0])
            for node in self.tree.body
            if isinstance(node, ast.Assign)
            and isinstance(node.value, ast.Call)
            and ast.unparse(node.targets[0]) == "OPTIONS"
        ]
        settings = ast.parse((API_ROOT / "glow_server" / "settings.py").read_text(encoding="utf-8"))
        (named,) = [
            ast.literal_eval(value)
            for node in ast.walk(settings)
            if isinstance(node, ast.Dict)
            for key, value in zip(node.keys, node.values, strict=True)
            if isinstance(key, ast.Constant) and key.value == "OPTIONS"
        ]
        self.assertEqual(admitted, {"sslmode", "gssencmode", "connect_timeout", "application_name"})
        self.assertEqual(set(named), admitted)

    def test_a_connection_whose_set_up_fails_is_closed(self) -> None:
        # SV5 A2-C2: whatever failed, and still raised. SV5 B (DM-111's AX3a): the driver's
        # connection is taken off the wrapper and closed directly, since Django's own close refuses
        # another thread, and a close that fails hides nothing. The proof shows each place.
        (attempt,) = self.lines("connect")[1:]
        self.assertEqual(
            attempt,
            "try:\n"
            "    super().connect()\n"
            "except BaseException:\n"
            "    unfinished, self.connection = (self.connection, None)\n"
            "    if unfinished is not None:\n"
            "        with contextlib.suppress(Exception):\n"
            "            unfinished.close()\n"
            "    raise",
        )

    def test_every_transaction_begins_read_committed(self) -> None:
        lines = self.lines("get_new_connection")
        self.assertEqual(lines[0], "connection = super().get_new_connection(conn_params)")
        self.assertIn("connection.isolation_level = IsolationLevel.READ_COMMITTED", lines)

    def test_dbshell_is_refused(self) -> None:
        source = BACKEND.read_text(encoding="utf-8")
        self.assertIn("client_class = DatabaseClient", source)
        self.assertIn("raise identity.ForeignDatabase(identity.SHELL_REFUSAL)", source)

    def test_only_the_backend_needs_the_driver(self) -> None:
        # ``glow_server`` is checked and tested here, where no PostgreSQL driver is installed: no
        # module of it but the backend imports the driver, or Django's backend that needs it.
        for path in sorted((API_ROOT / "glow_server").rglob("*.py")):
            relative = path.relative_to(API_ROOT).as_posix()
            if relative == "glow_server/database/base.py":
                continue
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                names: list[str] = []
                if isinstance(node, ast.Import):
                    names = [alias.name for alias in node.names]
                elif isinstance(node, ast.ImportFrom) and node.module:
                    names = [node.module]
                for name in names:
                    with self.subTest(module=relative, imported=name):
                        self.assertFalse(name.startswith("psycopg"))
                        self.assertFalse(name.startswith("django.db.backends.postgresql"))
                        self.assertFalse(name.startswith("glow_server.database.base"))


if __name__ == "__main__":
    unittest.main()
