"""SV5 C1's closed dispatch, retry vocabulary, startup and interruption boundaries."""

from __future__ import annotations

import ast
import unittest
from pathlib import Path

from glow_api.telemetry import Event, metric_labels
from glow_server import loader
from tests.server_support import SecretsDirectory, good_environ, under_server_settings

ROOT = Path(__file__).resolve().parents[1]


def syntax(module: str) -> ast.Module:
    return ast.parse((ROOT / module).read_text(encoding="utf-8"))


def event_names(modules: list[str]) -> list[str]:
    return sorted(
        {
            node.attr
            for name in modules
            for node in ast.walk(syntax(name))
            if isinstance(node, ast.Attribute)
            and ast.unparse(node.value) == "events"
            and node.attr.isupper()
            and node.attr != "CHAT_SCHEMA_VERSION"
        }
    )


class WorkerTests(unittest.TestCase):
    def under(self, program: str) -> None:
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        result = under_server_settings(program, good_environ(directory))
        # The subprocess never returns private rows, exception arguments or environment values.
        self.assertEqual(result.returncode, 0)

    def test_owners_equal_writers_once(self) -> None:
        profiles = [str(p.relative_to(ROOT)) for p in (ROOT / "glow_profiles").glob("*.py")]
        self.under(f"""
from glow_server.registry import CLAIMS,OWNERS,register
from glow_profiles import events as p
from glow_chat import events as c
from glow_domain import notifications as n
chat = {{getattr(c,attr) for attr in {event_names(["glow_chat/contact.py"])!r}}}
profiles = {{getattr(p,attr) for attr in {event_names(profiles)!r}}}
assert profiles == set(p.ALL)
declared = {{s for name,s in vars(c).items() if name.isupper() and isinstance(s,str)}}
assert chat == declared - {{c.CHAT_SCHEMA_VERSION}}
written = {{(c.CHAT_SCHEMA_VERSION,s) for s in chat}} | {{(p.SCHEMA_VERSION,s) for s in profiles}}
written |= {{(n.NOTIFICATIONS_SCHEMA_VERSION,s) for s in (n.NOTIFY_MATCH,n.NOTIFY_MESSAGE)}}
assert set(OWNERS) == written and len(CLAIMS)==len(OWNERS)==38
assert sum(v=="settle" for v in OWNERS.values())==23
try:
    register([*CLAIMS,("other",CLAIMS[0][1])])
except ValueError:
    pass
else:
    raise AssertionError("two owners")
""")

    def test_trigger_writers_and_recipients(self) -> None:
        for module, trigger, target, aggregate in (
            ("glow_discovery/interactions.py", "NOTIFY_MATCH", "target_id", "activated.match_id"),
            (
                "glow_chat/delivery.py",
                "NOTIFY_MESSAGE",
                "pair[1] if row.actor_id == pair[0] else pair[0]",
                "row.id",
            ),
        ):
            writes = [
                node
                for node in ast.walk(syntax(module))
                if isinstance(node, ast.Call)
                and ast.unparse(node.func) == "OutboxEvent.objects.create"
            ]
            self.assertEqual(len(writes), 1)
            fields = {k.arg: ast.unparse(k.value) for k in writes[0].keywords}
            self.assertEqual(fields["event_type"], "notifications." + trigger)
            self.assertEqual(fields["schema_version"], "notifications.NOTIFICATIONS_SCHEMA_VERSION")
            self.assertEqual(fields["payload_ref"], target)
            self.assertEqual(fields["aggregate_id"], aggregate)
            self.assertEqual(fields["state"], "'pending'")

    def test_account_locks_follow_the_pairs_lower_id_first(self) -> None:
        tree = syntax("glow_notifications/delivery.py")
        body = ast.unparse(
            next(n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == "_check")
        )
        self.assertIn(
            "account_low_id, account_high_id FROM glow_persistence_match", ast.unparse(tree)
        )
        self.assertIn("low_id, high_id = (UUID(str(pair[0])), UUID(str(pair[1])))", body)
        self.assertIn(
            "_one(tx, ACCOUNT_SHARED, [account_id]) for account_id in (low_id, high_id)", body
        )

    def test_wait_and_warning_vocabulary(self) -> None:
        for seconds in (30, 60, 120, 240):
            labels = metric_labels(Event.WORKER_RETRY, lane="chat", delay_ms=seconds * 1000)
            self.assertNotIn("delay_ms", labels)
        for change in (
            dict(delay_ms=240001),
            dict(lane="other"),
            dict(error_code="unknown"),
            dict(identifier="other"),
        ):
            with self.assertRaises(ValueError):
                metric_labels(Event.WORKER_WARNING, **change)

    def test_foreign_database_ends_the_sweep_even_inside_a_row(self) -> None:
        self.under("""
from unittest import mock
from django.core.management import CommandError,call_command
from glow_notifications import sweeps
from glow_server.identity import ForeignDatabase
from types import SimpleNamespace

def rows():
    return [(None,None)]
query=mock.MagicMock()
query.order_by.return_value.values_list.return_value=rows()
with (mock.patch.object(sweeps,"connection",SimpleNamespace(in_atomic_block=False,
                                                         get_autocommit=lambda:True)),
      mock.patch.object(
          sweeps.PendingTokenDiscard.objects,"filter",return_value=query),
      mock.patch.object(sweeps,"_expired_sessions",return_value=(0,0)),
      mock.patch.object(sweeps,"_inert_registrations",return_value=(0,0)),
      mock.patch.object(sweeps,"_retention",return_value=0),
      mock.patch.object(sweeps.providers,"token_store",return_value=object()),
      mock.patch.object(sweeps,"usable_connection",side_effect=[None]*4+[ForeignDatabase()])):
    try:
        call_command("notification_sweeps")
    except CommandError as error:
        assert str(error)=="identity_mismatch" and error.returncode!=0
    else:
        raise AssertionError("accepted foreign database")
""")

    def test_run_stops_in_a_thread_and_a_lane_failure_leaves_others_their_turn(self) -> None:
        self.under("""
import threading
from unittest.mock import patch
from glow_server import connections,worker
stop=threading.Event()
pauses=[]
def pause(seconds):
    pauses.append(seconds)
    stop.set()
loop=worker.Worker(stop,pause)
ran=[]
def broken():
    ran.append("first")
    raise ValueError()
def next_lane():
    ran.append("second")
    return False
with (patch.object(connections,"confirm_worker"),
      patch.object(connections,"usable_connection"),
      patch.object(loop,"_no_effect",broken),
      patch.object(loop,"_unknown",next_lane),
      patch.object(loop,"_retain",return_value=False)):
    thread=threading.Thread(target=loop.run,daemon=True)
    thread.start()
    thread.join(timeout=5)
assert not thread.is_alive() and pauses==[1] and ran==["first","second"]
""")

    def test_missing_secret_has_no_exception_context(self) -> None:
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        directory.remove("GLOW_DJANGO_SECRET_KEY")
        with self.assertRaises(loader.ServerRefused) as caught:
            loader.load(good_environ(directory))
        self.assertIsNone(caught.exception.__context__)

    def test_only_new_connections_try_the_lock(self) -> None:
        from unittest.mock import MagicMock, patch

        from glow_server import connections

        wrapped = MagicMock()
        with patch.object(connections._thread, "exclusive", True, create=True):
            connections.lock_if_worker(wrapped)
        cursor = wrapped.cursor.return_value.__enter__.return_value
        cursor.execute.assert_called_once_with(
            "SELECT pg_catalog.pg_try_advisory_lock(%s, %s)", connections.WORKER_LOCK
        )
        confirm = next(
            node
            for node in syntax("glow_server/connections.py").body
            if isinstance(node, ast.FunctionDef) and node.name == "confirm_worker"
        )
        self.assertIn("pg_catalog.pg_locks", ast.unparse(confirm))
        self.assertNotIn("advisory_lock(", ast.unparse(confirm))
        self.assertNotIn("lock_if_worker(", ast.unparse(confirm))

    def test_entrypoints_require_their_own_role(self) -> None:
        from glow_server import runtime, worker_runtime

        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        for build, wrong, code in (
            (runtime.runtime_command, "worker", "api_role_required"),
            (worker_runtime.worker_command, "api", "worker_role_required"),
        ):
            with self.subTest(code=code):
                with self.assertRaises(loader.ServerRefused) as caught:
                    build(good_environ(directory, GLOW_SERVICE_ROLE=wrong))
                self.assertEqual(caught.exception.code, code)

    def test_worker_refuses_a_mismatched_provider(self) -> None:
        self.under("""
import threading
from unittest.mock import patch
from django.conf import settings
from glow_server import worker,loader
with patch.object(settings, "GLOW_IDENTITY_CHAT_PROVIDER", "wrong"):
    try:
        worker.Worker(threading.Event())
    except loader.ServerRefused as refused:
        assert refused.code=="chat_provider_mismatch"
    else:
        raise AssertionError("inconsistent table")
""")
