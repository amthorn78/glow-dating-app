"""SV5 B (its brief's D10; DM-107's AT8, DM-111's AX1e): the connections' timeouts, keepalives and
lifetime, and the helper that gives a usable one, with no database.

- **The rule:** the server's three timeouts end before its own request timeout, the lock's first,
  whatever that is; the worker's are the brief's provisional numbers; the migration's are none.
- **Which set a thread takes:** the server's, unless it is inside ``connecting_as``.
- **``usable_connection``** asks the connection itself, whatever Django has noticed of it.
- **``migrate``** under the server's settings is this package's own, which asks for the set with no
  timeout.

The backend that gives the sets to the driver needs one, so it is shown in the proof
(``proofs/postgres-ordering``), offline with a stand-in and on the database.
"""

from __future__ import annotations

import threading
import unittest
from typing import Any
from unittest import mock

from django.db import OperationalError

from glow_server import connections
from tests.server_support import SecretsDirectory, good_environ, last_json, under_server_settings


class RuleTests(unittest.TestCase):
    def test_the_servers_timeouts_end_before_its_request_timeout_the_locks_first(self) -> None:
        # Every value GLOW_PROVIDER_TIMEOUT_SECONDS may have.
        for seconds in range(1, 31):
            given = connections.server(seconds)
            with self.subTest(seconds=seconds):
                assert given.lock_ms and given.statement_ms and given.idle_in_transaction_ms
                self.assertGreater(given.lock_ms, 0)
                self.assertLess(given.lock_ms, given.statement_ms)
                self.assertLess(given.statement_ms, given.idle_in_transaction_ms)
                self.assertLess(given.idle_in_transaction_ms, seconds * 1000)
                # Two fifths of the request's time are left for the answer when a statement ends.
                self.assertLessEqual(given.statement_ms, seconds * 600)

    def test_at_its_default_and_above_the_locks_is_longer_than_any_reviewed_wait(self) -> None:
        # The ordering suite's send that waits 3 seconds on a lock, until its session has expired
        # (``ttl_seconds=3.0``), is the longest wait a reviewed case relies on.
        for seconds in range(8, 31):
            with self.subTest(seconds=seconds):
                self.assertGreater(connections.server(seconds).lock_ms or 0, 3_000)
        self.assertGreater(connections.WORKER.lock_ms or 0, 3_000)

    def test_the_rule_at_one_ten_and_thirty_seconds(self) -> None:
        shown = {
            seconds: (given.lock_ms, given.statement_ms, given.idle_in_transaction_ms)
            for seconds in (1, 10, 30)
            for given in (connections.server(seconds),)
        }
        self.assertEqual(
            shown, {1: (400, 600, 800), 10: (4_000, 6_000, 8_000), 30: (5_000, 15_000, 24_000)}
        )

    def test_the_workers_are_the_briefs_and_no_server_waits_longer(self) -> None:
        worker = connections.WORKER
        self.assertEqual(
            (worker.lock_ms, worker.statement_ms, worker.idle_in_transaction_ms),
            (5_000, 15_000, 30_000),
        )
        for seconds in range(1, 31):
            given = connections.server(seconds)
            assert given.lock_ms and given.statement_ms and given.idle_in_transaction_ms
            self.assertLessEqual(given.lock_ms, 5_000)
            self.assertLessEqual(given.statement_ms, 15_000)
            self.assertLessEqual(given.idle_in_transaction_ms, 30_000)

    def test_the_drivers_parameters(self) -> None:
        keepalives = {
            "keepalives": 1,
            "keepalives_idle": 10,
            "keepalives_interval": 5,
            "keepalives_count": 3,
        }
        self.assertEqual(
            connections.WORKER.parameters(),
            {
                **keepalives,
                "tcp_user_timeout": 15_000,
                "options": "-c lock_timeout=5000 -c statement_timeout=15000"
                " -c idle_in_transaction_session_timeout=30000",
            },
        )
        self.assertEqual(
            connections.server(1).parameters()["options"],
            "-c lock_timeout=400 -c statement_timeout=600"
            " -c idle_in_transaction_session_timeout=800",
        )
        # The migration's: the keepalives, and no timeout of any kind.
        self.assertEqual(connections.MIGRATION.parameters(), keepalives)

    def test_how_long_a_connection_lives(self) -> None:
        self.assertEqual(
            (connections.WORKER.max_age, connections.WORKER.health_checks), (None, True)
        )
        server = connections.server(10)
        self.assertEqual((server.max_age, server.health_checks), (0, True))


class Wrapper:
    """A stand-in for Django's wrapper: what the module asks of it, in order.

    ``autocommit`` is kept as Django keeps it: off until a first connection is made, on when one is,
    and left as it was when one is closed. ``get_autocommit`` makes a connection first."""

    def __init__(self, *, usable: bool = True, connected: bool = True, reach: bool = True) -> None:
        self.connection: object | None = object() if connected else None
        self.autocommit = connected
        self.in_atomic_block = False
        self.errors_occurred = False
        self.usable = usable
        self.reach = reach
        self.asked: list[str] = []

    def is_usable(self) -> bool:
        self.asked.append("is_usable")
        return self.usable

    def close(self) -> None:
        self.asked.append("close")
        self.connection = None

    def ensure_connection(self) -> None:
        self.asked.append("ensure")
        if self.connection is None:
            if not self.reach:
                raise OperationalError("synthetic: no server")
            self.connection = object()
            self.autocommit = True

    def get_autocommit(self) -> bool:
        self.ensure_connection()
        return self.autocommit


class ConnectionCase(unittest.TestCase):
    def given(self, **state: bool) -> Wrapper:
        wrapper = Wrapper(**state)
        patched = mock.patch("django.db.connection", wrapper)
        patched.start()
        self.addCleanup(patched.stop)
        return wrapper


class UsableTests(ConnectionCase):
    def test_the_connection_itself_is_asked_though_django_noticed_nothing(self) -> None:
        # DM-106: one that died during a provider call has raised no error yet, so Django's own
        # ``close_if_unusable_or_obsolete`` would keep it.
        wrapper = self.given(usable=False)
        self.assertFalse(wrapper.errors_occurred)
        connections.usable_connection()
        self.assertEqual(wrapper.asked, ["is_usable", "close", "ensure"])
        self.assertIsNotNone(wrapper.connection)

    def test_one_that_works_is_kept(self) -> None:
        wrapper = self.given()
        held = wrapper.connection
        connections.usable_connection()
        self.assertEqual(wrapper.asked, ["is_usable", "ensure"])
        self.assertIs(wrapper.connection, held)

    def test_with_none_one_is_made(self) -> None:
        wrapper = self.given(connected=False)
        connections.usable_connection()
        self.assertEqual(wrapper.asked, ["ensure"])

    def test_the_databases_error_is_raised_when_none_can_be_made(self) -> None:
        self.given(usable=False, reach=False)
        with self.assertRaises(OperationalError):
            connections.usable_connection()

    def test_inside_a_transaction_it_refuses_and_touches_nothing(self) -> None:
        wrapper = self.given(usable=False)
        wrapper.in_atomic_block = True
        with self.assertRaisesRegex(RuntimeError, "^transaction_open$"):
            connections.usable_connection()
        self.assertEqual(wrapper.asked, [])


class GuardTests(ConnectionCase):
    """B-C1 (the review's R6): both helpers refuse where autocommit is off, as in a transaction,
    and only while a connection is open: with none, the wrapper's word means nothing."""

    def connect_as_worker(self) -> None:
        with connections.connecting_as(connections.WORKER):
            pass

    def test_with_no_connection_yet_neither_refuses_nor_makes_one_to_ask(self) -> None:
        wrapper = self.given(connected=False)
        self.assertFalse(wrapper.autocommit)
        self.connect_as_worker()
        self.assertEqual(wrapper.asked, ["close", "close"])
        connections.usable_connection()
        self.assertEqual(wrapper.asked, ["close", "close", "ensure"])

    def test_open_with_autocommit_neither_refuses(self) -> None:
        wrapper = self.given()
        connections.usable_connection()
        self.connect_as_worker()
        self.assertEqual(wrapper.asked, ["is_usable", "ensure", "close", "close"])

    def test_open_without_autocommit_both_refuse_and_touch_nothing(self) -> None:
        wrapper = self.given()
        wrapper.autocommit = False
        held = wrapper.connection
        for helper in (connections.usable_connection, self.connect_as_worker):
            with self.subTest(helper=helper.__name__):
                with self.assertRaisesRegex(RuntimeError, "^transaction_open$"):
                    helper()
                self.assertEqual(wrapper.asked, [])
                self.assertIs(wrapper.connection, held)
                self.assertEqual(connections.current(10), connections.server(10))

    def test_closed_after_it_was_turned_off_neither_refuses(self) -> None:
        for helper, asked in (
            (connections.usable_connection, ["close", "ensure"]),
            (self.connect_as_worker, ["close", "close", "close"]),
        ):
            with self.subTest(helper=helper.__name__):
                wrapper = self.given()
                wrapper.autocommit = False
                wrapper.close()
                self.assertFalse(wrapper.autocommit)
                helper()
                self.assertEqual(wrapper.asked, asked)


class ChosenSetTests(ConnectionCase):
    def test_a_thread_that_says_nothing_has_the_servers(self) -> None:
        self.assertEqual(connections.current(10), connections.server(10))

    def test_within_the_block_the_thread_connects_anew_as_it_asked(self) -> None:
        wrapper = self.given()
        with connections.connecting_as(connections.WORKER):
            self.assertIs(connections.current(10), connections.WORKER)
            with connections.connecting_as(connections.MIGRATION):
                self.assertIs(connections.current(10), connections.MIGRATION)
            self.assertIs(connections.current(10), connections.WORKER)
            # Another thread, the server's among them, is not changed by it.
            seen: list[Any] = []
            thread = threading.Thread(target=lambda: seen.append(connections.current(10)))
            thread.start()
            thread.join()
            self.assertEqual(seen, [connections.server(10)])
        self.assertEqual(connections.current(10), connections.server(10))
        # The open connection is closed on every way in and out.
        self.assertEqual(wrapper.asked, ["close"] * 4)

    def test_an_error_inside_the_block_puts_the_set_back(self) -> None:
        wrapper = self.given()
        with self.assertRaises(ValueError), connections.connecting_as(connections.WORKER):
            raise ValueError
        self.assertEqual(connections.current(10), connections.server(10))
        self.assertEqual(wrapper.asked, ["close", "close"])

    def test_inside_a_transaction_it_refuses(self) -> None:
        wrapper = self.given()
        wrapper.in_atomic_block = True
        with self.assertRaisesRegex(RuntimeError, "^transaction_open$"):
            with connections.connecting_as(connections.WORKER):
                self.fail("the block ran")
        self.assertEqual(wrapper.asked, [])


class CommandTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = SecretsDirectory()
        self.addCleanup(self.directory.close)

    def under(self, code: str) -> Any:
        return last_json(under_server_settings(code, good_environ(self.directory)))

    def test_migrate_is_djangos_own_run_with_no_timeout(self) -> None:
        # Under the server's settings this package's command takes the place of Django's, and
        # Django's own work runs inside the set that has no timeout, and nowhere else.
        seen = self.under(
            "import json\n"
            "from unittest import mock\n"
            "from django.core.management import call_command, get_commands, load_command_class\n"
            "from django.core.management.commands import migrate as django_migrate\n"
            "from glow_server import connections\n"
            "ran = []\n"
            "def handle(self, *args, **options):\n"
            "    ran.append(connections.current(10).name)\n"
            "own = load_command_class(get_commands()['migrate'], 'migrate')\n"
            "with mock.patch.object(django_migrate.Command, 'handle', handle):\n"
            "    call_command('migrate', verbosity=0)\n"
            "print(json.dumps([get_commands()['migrate'],\n"
            "    [b.__module__ for b in type(own).__bases__], ran,\n"
            "    connections.current(10).name]))\n"
        )
        self.assertEqual(
            seen,
            [
                "glow_server",
                ["django.core.management.commands.migrate"],
                ["migration"],
                "server",
            ],
        )

    def test_nothing_else_asks_for_the_set_with_no_timeout(self) -> None:
        from tests.server_support import API_ROOT

        named = [
            path.relative_to(API_ROOT).as_posix()
            for path in sorted(API_ROOT.glob("glow_*/**/*.py"))
            if "connections.MIGRATION" in path.read_text(encoding="utf-8")
            or "import MIGRATION" in path.read_text(encoding="utf-8")
        ]
        self.assertEqual(named, ["glow_server/management/commands/migrate.py"])

    def test_both_sweep_commands_connect_as_the_worker(self) -> None:
        seen = self.under(
            "import io, json\n"
            "from unittest import mock\n"
            "from django.core.management import call_command\n"
            "from glow_notifications import sweeps\n"
            "from glow_notifications.management.commands import notification_sweeps\n"
            "from glow_server import connections, retention\n"
            "from glow_server.management.commands import retention_sweeps\n"
            "ran = []\n"
            "def run(report):\n"
            "    def ran_as():\n"
            "        ran.append(connections.current(10).name)\n"
            "        return report()\n"
            "    return ran_as\n"
            "with (mock.patch.object(notification_sweeps, 'run_sweeps', run(sweeps.SweepReport)),\n"
            "      mock.patch.object(retention_sweeps, 'run_retention',\n"
            "                        run(retention.RetentionReport))):\n"
            "    call_command('notification_sweeps', stdout=io.StringIO())\n"
            "    call_command('retention_sweeps', stdout=io.StringIO())\n"
            "print(json.dumps([ran, connections.current(10).name]))\n"
        )
        self.assertEqual(seen, [["worker", "worker"], "server"])


if __name__ == "__main__":
    unittest.main()
