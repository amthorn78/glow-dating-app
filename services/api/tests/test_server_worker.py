"""SV5 C1's closed dispatch, retry vocabulary, startup and interruption boundaries."""

from __future__ import annotations

import ast
import select
import signal
import subprocess
import sys
import time
import unittest
from pathlib import Path

from glow_api.telemetry import Event, metric_labels
from glow_server import loader
from tests.server_support import (
    OFFLINE_SETTINGS,
    SecretsDirectory,
    good_environ,
    process_environ,
    under_server_settings,
)

ROOT = Path(__file__).resolve().parents[1]

# A lane's queue in memory, and a clock the test moves, for the wakes' own loop (R7).
QUEUE = """
from contextlib import contextmanager
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4
from glow_server import connections,worker

class Pending(list):
    def exclude(self,pk__in):
        return Pending(r for r in self if r.id not in pk__in)
    def filter(self,pk__in):
        return Pending(r for r in self if r.id in pk__in)
rows,settled,clock=[],set(),SimpleNamespace(now=1000.0)
def wake():
    return SimpleNamespace(id=uuid4(),aggregate_id=uuid4())
def _lost(loop):
    try:
        return loop._wakes("review")
    except worker.SessionLost:
        return False
@contextmanager
def under(loop):
    asked=mock.Mock()
    pending=lambda lane:Pending(r for r in rows if r.id not in settled)
    with (mock.patch.object(connections,"usable_connection"),
          mock.patch.object(worker,"connection",asked),
          mock.patch.object(worker,"time",SimpleNamespace(monotonic=lambda:clock.now)),
          mock.patch.object(worker,"diagnostics") as said,
          mock.patch.object(loop,"_pending",pending),
          mock.patch.object(loop,"_settle",settled.update)):
        yield asked,said
"""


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

    # -- SV5 C1-C1 (DM-114): the exact-head review's R3 to R5, and the guards its focus 9 names ----

    def test_a_wrong_database_at_one_session_ends_the_run(self) -> None:
        # R3: three expired sessions. The first meets an ordinary database error, which is its own
        # failure; the second the wrong database, though the next connection is right again; the
        # third is never tried. Every step between the sweep and the transaction is the real one.
        self.under("""
import io
from contextlib import redirect_stdout
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4
from django.core.management import CommandError,call_command
from django.db import OperationalError
from glow_chat import contact
from glow_identity import revocation
from glow_notifications import sweeps
from glow_server import connections,loader,worker
from glow_server.identity import ForeignDatabase

begun=[]
def atomic():
    begun.append(1)
    raise {1:OperationalError(),2:ForeignDatabase()}.get(len(begun),AssertionError("went on"))
free=SimpleNamespace(in_atomic_block=False,get_autocommit=lambda:True)
rows=mock.MagicMock()
rows.order_by.return_value.values_list.return_value=[uuid4() for _ in range(3)]
later=mock.Mock(return_value=(0,0))
def wakes(loop,lane):
    loop.stop.set()  # a run that goes on ends here
    return False
with (mock.patch.object(sweeps.AccountSession.objects,"filter",return_value=rows),
      mock.patch.object(contact,"transaction",SimpleNamespace(atomic=atomic)),
      mock.patch.object(revocation,"connection",free),
      mock.patch.object(sweeps,"connection",free),
      mock.patch.object(sweeps,"usable_connection"),
      mock.patch.object(sweeps,"_inert_registrations",later),
      mock.patch.object(sweeps,"_retention",later),
      mock.patch.object(sweeps,"_pending_discards",later),
      mock.patch.object(connections,"confirm_worker"),
      mock.patch.object(connections,"usable_connection"),
      mock.patch.object(worker.OutboxDelivery,"deliver_ready",return_value=None),
      mock.patch.object(worker.NotificationDelivery,"deliver_next",return_value=None),
      mock.patch.object(worker.Worker,"_wakes",wakes)):
    try:
        worker.Worker(worker.StopFlag()).run()
    except ForeignDatabase:
        assert len(begun)==2 and not later.called
    else:
        raise AssertionError("the worker went on")
    begun.clear()
    try:
        call_command("notification_sweeps",stdout=io.StringIO())
    except CommandError as error:
        assert str(error)=="identity_mismatch" and error.returncode!=0
        assert len(begun)==2 and not later.called
    else:
        raise AssertionError("the sweeps' command went on")
    begun.clear()
    said=io.StringIO()
    try:
        with redirect_stdout(said),mock.patch.object(loader,"require_role"):
            call_command("run_worker")
    except SystemExit as ended:
        assert ended.code==78 and '"identity_mismatch"' in said.getvalue()
        assert len(begun)==2 and not later.called
    else:
        raise AssertionError("the worker's command went on")
""")

    def test_an_idle_worker_stops_wherever_the_signal_lands(self) -> None:
        # R4: the real command in a process of its own, idle, and real signals: from outside; at
        # each line of the pause; and at each line of the handler's own ``set``, as a second
        # signal can come. A lock that either takes is held at one of those, and the process hangs.
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        for where in ("outside", "pause", "handler"):
            with self.subTest(where=where):
                process = subprocess.Popen(
                    [sys.executable, "-c", IDLE_WORKER, where],
                    cwd=ROOT,
                    env={
                        **process_environ(good_environ(directory, GLOW_SERVICE_ROLE="worker")),
                        "DJANGO_SETTINGS_MODULE": OFFLINE_SETTINGS,
                    },
                    stdout=subprocess.PIPE,
                    stderr=subprocess.DEVNULL,
                    text=True,
                )
                try:
                    assert process.stdout is not None
                    # The start has a limit of its own, so a process that never says it is idle
                    # fails the test and does not hang it.
                    started, _, _ = select.select([process.stdout], [], [], 60)
                    self.assertTrue(started, "the worker did not start")
                    self.assertEqual(process.stdout.readline(), "idle\n")
                    began = time.monotonic()
                    if where == "outside":
                        process.send_signal(signal.SIGTERM)
                    try:
                        status = process.wait(timeout=10)
                    except subprocess.TimeoutExpired:
                        self.fail("the worker hung on its stop signal")
                    self.assertEqual(status, 0)
                    self.assertLess(time.monotonic() - began, 5)
                    self.assertEqual(process.stdout.readline() != "0\n", where != "outside")
                finally:
                    process.kill()
                    process.wait()
                    process.stdout.close()

    def test_no_push_follows_a_lost_connection_or_a_spent_margin(self) -> None:
        # R5: the connection is asked before each push, and before the time left is checked.
        self.under("""
from unittest import mock
from uuid import uuid4
from django.db import OperationalError
from glow_notifications import delivery as d
from glow_server.connections import WorkerBusy
from glow_server.identity import ForeignDatabase

def attempt(asked,clock=lambda:0.0):
    transport=mock.Mock()
    transport.send.return_value="accepted"
    pushes=tuple(d._Push(uuid4(),uuid4(),"device") for _ in range(3))
    lease=d._Lease(uuid4(),"notify_match",1,kind="match",pushes=pushes,deadline=30.0)
    seen=[]
    def receipt(tx,lease,recorded,failed):
        seen.append((recorded==[p.ledger_id for p in pushes][:len(recorded)],len(recorded),failed))
        return "done"
    with (mock.patch.object(d.providers,"push_transport",return_value=transport),
          mock.patch.object(d.providers,"token_store"),
          mock.patch.object(d,"usable_connection",side_effect=asked),
          mock.patch.object(d,"monotonic",clock),
          mock.patch.object(d,"run_transaction",lambda body,probe:("ok","",body(None))),
          mock.patch.object(d.NotificationDelivery,"_receipt",staticmethod(receipt))):
        try:
            d.NotificationDelivery()._call_and_receipt(lease,None)
        except (WorkerBusy,ForeignDatabase) as ended:
            return type(ended).__name__,transport.send.call_count,seen
    return "receipt",transport.send.call_count,seen

# Another worker has the lock, or the database is another: the pass ends after the first push.
assert attempt([None,WorkerBusy(),None,None])==("WorkerBusy",1,[])
assert attempt([None,ForeignDatabase(),None,None])==("ForeignDatabase",1,[])
# No connection at one device: no call for it. A reconnect that succeeds goes on with the rest.
assert attempt([None,OperationalError(),None,None])==("receipt",2,[(False,2,1)])
assert attempt([None,OperationalError(),OperationalError(),None])==("receipt",1,[(True,1,2)])
# The second answer comes at 29.5 of the lease's 30 seconds: no push after it.
now=[0.0]
def slow():
    answers.append(1)
    if len(answers)==2:
        now[0]=29.5
answers=[]
assert attempt(slow,lambda:now[0])==("receipt",1,[(True,1,2)])
""")

    def test_no_discard_follows_a_lost_connection(self) -> None:
        # R5: a sign-out's three retired references. The store fails the first, and the connection
        # is asked before the next.
        self.under("""
from unittest import mock
from django.db import OperationalError
from glow_notifications import sweeps
from glow_server.connections import WorkerBusy
from glow_server.identity import ForeignDatabase

def attempt(asked,answers):
    store=mock.Mock()
    store.discard.side_effect=answers
    with (mock.patch.object(sweeps,"usable_connection",side_effect=asked),
          mock.patch.object(sweeps.PendingTokenDiscard.objects,"filter") as rows):
        try:
            sweeps._discard_retired(store,("a","b","c"))
            ended=""
        except (WorkerBusy,ForeignDatabase) as error:
            ended=type(error).__name__
    called=[call.args[0].value for call in store.discard.call_args_list]
    return ended,called,[call.kwargs["token_secret_ref"] for call in rows.call_args_list]

assert attempt([None,WorkerBusy()],[RuntimeError()])==("WorkerBusy",["a"],[])
assert attempt([None,ForeignDatabase()],[RuntimeError()])==("ForeignDatabase",["a"],[])
# No connection for the second: its token waits in its row, and the third has its turn.
assert attempt([None,OperationalError(),None,None],[RuntimeError(),None])==("",["a","c"],["c"])
""")

    def test_a_busy_lock_inside_a_slices_transaction_ends_the_pass(self) -> None:
        # Focus 9: Django reopens a connection inside a slice's own transaction helper, and
        # another worker has the lock. No helper turns that into a row's outcome.
        self.under("""
from contextlib import contextmanager
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4
from django.db import transaction
from glow_chat import contact,delivery as chat
from glow_notifications import delivery as push
from glow_profiles import tx
from glow_server import connections,worker

contended=mock.MagicMock()
contended.cursor.return_value.__enter__.return_value.fetchone.return_value=(False,)
begun=[]
@contextmanager
def atomic(**_):
    begun.append(1)
    connections.lock_if_worker(contended)  # what the backend runs on each new connection
    yield
free=SimpleNamespace(in_atomic_block=False,get_autocommit=lambda:True)
stop=worker.StopFlag()
pauses=[]
def pause(seconds):
    pauses.append(seconds)
    stop.set()
later=mock.Mock(return_value=False)
for lane in ("chat","push"):
    stop.asked=False
    begun.clear()
    pauses.clear()
    loop=worker.Worker(stop,pause)
    sends=mock.Mock()
    loop.chat.provider=loop.push._transport=sends
    with (mock.patch.object(transaction,"atomic",atomic),
          mock.patch.object(chat,"connection",free),
          mock.patch.object(push,"caller_transaction_open",return_value=False),
          mock.patch.object(chat.OutboxDelivery,"_due_ids",
                            return_value=[uuid4()] if lane=="chat" else []),
          mock.patch.object(push.NotificationDelivery,"_due_ids",return_value=[uuid4()]),
          mock.patch.object(chat,"usable_connection"),
          mock.patch.object(push,"usable_connection"),
          mock.patch.object(connections,"confirm_worker"),
          mock.patch.object(connections,"usable_connection"),
          mock.patch.object(worker,"diagnostics") as said,
          mock.patch.object(loop,"_sweep",later),
          mock.patch.object(loop,"_wakes",later),
          mock.patch.object(loop,"_photos",later)):
        loop.run()
    assert begun==[1] and pauses==[1],lane
    assert not (sends.mock_calls or later.called or said.mock_calls),lane
# The two helpers the other lanes' steps and the sweep's expiry run in.
with (mock.patch.object(transaction,"atomic",atomic),
      mock.patch.object(tx,"caller_transaction_open",return_value=False),
      mock.patch.object(connections._thread,"exclusive",True,create=True)):
    for run in (lambda:tx.run(None),lambda:contact.OrmContactPersistence._run(None,None,None)):
        try:
            run()
        except connections.WorkerBusy:
            pass
        else:
            raise AssertionError("a busy lock became a result")
""")

    def test_the_threads_ownership_is_put_back_after_the_loop(self) -> None:
        # Focus 9: C2's loop shares its process with a server. A thread the loop has left, however
        # it ended, opens a connection as any other: it neither takes the lock nor meets it.
        self.under("""
from unittest import mock
from glow_server import connections,worker
from glow_server.identity import ForeignDatabase

stop=worker.StopFlag()
def takes_the_lock():
    opened=mock.MagicMock()
    connections.lock_if_worker(opened)
    return opened.cursor.called
def last_pass():
    assert takes_the_lock()
    stop.set()
    return False
def wrong_database():
    assert takes_the_lock()
    raise ForeignDatabase()
for one_pass,ended in ((last_pass,False),(wrong_database,True)):
    stop.asked=False
    loop=worker.Worker(stop)
    assert not takes_the_lock()
    with mock.patch.object(loop,"pass_once",one_pass):
        try:
            loop.run()
        except ForeignDatabase:
            assert ended
        else:
            assert not ended
    assert not takes_the_lock()
""")

    def test_a_photo_step_that_answers_foreign_database_ends_the_run(self) -> None:
        # Focus 9: SV2's transactions answer an error by its type's name, this one among them.
        self.under("""
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4
from glow_profiles import tx
from glow_server import connections,worker
from glow_server.identity import ForeignDatabase

def step(asset):
    with (mock.patch.object(tx,"caller_transaction_open",return_value=False),
          mock.patch.object(tx.transaction,"atomic",side_effect=ForeignDatabase())):
        return tx.run(None)
step=mock.Mock(side_effect=step)
loop=worker.Worker(worker.StopFlag())
def go_on(*_):
    loop.stop.set()
    return False
later=mock.Mock(side_effect=go_on)
class Pending(list):
    exclude=lambda self,pk__in:self
    filter=lambda self,pk__in:[]
wakes=Pending(SimpleNamespace(id=uuid4(),aggregate_id=uuid4()) for _ in range(2))
with (mock.patch.dict(worker.PHOTO_STEPS,{"review":step}),
      mock.patch.object(connections,"confirm_worker"),
      mock.patch.object(connections,"usable_connection"),
      mock.patch.object(loop.chat,"deliver_ready",return_value=None),
      mock.patch.object(loop.push,"deliver_next",return_value=None),
      mock.patch.object(loop,"_sweep",return_value=False),
      mock.patch.object(loop,"_pending",return_value=wakes) as pending,
      mock.patch.object(loop,"_settle") as settle,
      mock.patch.object(loop,"_photos",later),
      mock.patch.object(loop,"_no_effect",later),
      mock.patch.object(loop,"_retain",later)):
    try:
        loop.run()
    except ForeignDatabase:
        pass
    else:
        raise AssertionError("the run went on")
assert step.call_count==1 and pending.mock_calls==[mock.call("review")]
assert not settle.called and not later.called
""")

    # -- SV5 C2 (DM-114), C2-C1 (DM-116) and C2-C2 (DM-117): R7, one failed wake, and a lost session
    # its lane's turn; R11, one owner for a failed recovery's warning -----------------------------

    def test_a_failed_wake_is_one_events_and_a_lost_session_its_lanes_turn(self) -> None:
        # Eight wakes, all but the last two failing. Each page takes those that have not failed
        # first; a failed one comes back once its minute is over, the earliest failure first; a page
        # with nothing done asks for no other pass; and the connection is asked after each failure:
        # one that no longer answers ends the lane's turn, and the lane says so.
        self.under(
            QUEUE
            + """
from glow_server.identity import ForeignDatabase

rows.extend(wake() for _ in range(8))
def step(broken):
    def run(asset):
        tried.append([r.aggregate_id for r in rows].index(asset))
        if tried[-1] in broken:
            raise RuntimeError("a value of the member's")
        return SimpleNamespace(reason="",outcome="applied")
    return run
loop=worker.Worker(worker.StopFlag())
with under(loop) as (asked,said):
    def visit(broken,answers=True,later=0):
        global tried
        tried=[]
        clock.now+=later
        said.reset_mock()
        asked.reset_mock()
        asked.is_usable.return_value=answers
        with mock.patch.dict(worker.PHOTO_STEPS,{"review":step(broken)}):
            more=loop._lane("review",lambda:loop._wakes("review"))
        failures=[n for n in tried if n in broken]
        warned=[mock.call.warning("step_failed",lane="review")]*len(failures)
        if not answers:
            warned.append(mock.call.warning("lane_failed",lane="review"))
        assert said.mock_calls==warned
        assert asked.is_usable.call_count==len(failures)
        return more,tried
    six=set(range(6))
    assert visit(six)==(False,[0,1,2,3,4])
    assert visit(six)==(False,[5,6,7]) and len(settled)==2
    assert visit(six,later=59.9)==(False,[])
    assert visit(six,later=0.1)==(False,[0,1,2,3,4])
    # The lost session: the next wake is not tried, and this one waits its minute like another.
    assert visit(six,answers=False)==(False,[5])
    assert visit(set(),later=59.9)==(False,[])
    # One failure in a full page: four done is work done, and the fifth is not lost.
    assert visit({1},later=0.1)==(True,[0,1,2,3,4])
    assert visit({1})==(False,[5]) and visit(set(),later=60)==(False,[1])
    assert len(settled)==8 and visit(six)==(False,[]) and loop.failed=={"review":{}}
    settled.clear()
    for ending in (ForeignDatabase,connections.WorkerBusy):
        tried=[]
        def ends(asset):
            tried.append(asset)
            raise ending
        with mock.patch.dict(worker.PHOTO_STEPS,{"review":ends}):
            try:
                loop._lane("review",lambda:loop._wakes("review"))
            except ending:
                assert len(tried)==1 and not settled
            else:
                raise AssertionError("the lane went on")
"""
        )

    def test_neither_the_failed_wakes_nor_the_new_ones_hold_the_other(self) -> None:
        # DM-116, BC1, with a second for each step and each pause. Behind more failing wakes than a
        # minute can try, a healthy one settles; while five new ones fail at each pass, the older
        # one settles after its minute. Alike where each failing one also loses its session, which
        # ends the lane's turn at the first.
        self.under(
            QUEUE
            + """
def step(asset):
    clock.now+=1
    tries.append(asset)
    if asset in failing:
        raise worker.SessionLost if loses else RuntimeError
    return SimpleNamespace(reason="",outcome="applied")
def passes(target,arrivals,limit):
    began=clock.now
    while target.id not in settled:
        assert clock.now-began<limit,(loses,arrivals,"held")
        for _ in range(arrivals):
            rows.append(wake())
            failing.add(rows[-1].aggregate_id)
        try:
            loop._lane("review",lambda:loop._wakes("review"))
        except worker.SessionLost:
            pass
        clock.now+=1
for loses in (False,True):
    for arrivals in (0,5):
        rows.clear()
        settled.clear()
        tries=[]
        loop=worker.Worker(worker.StopFlag())
        with under(loop),mock.patch.dict(worker.PHOTO_STEPS,{"review":step}):
            rows.extend(wake() for _ in range(1 if arrivals else 81))
            failing={r.aggregate_id for r in rows[:80]}
            target=rows[-1]
            if arrivals:
                # It fails once, and then no more.
                loop._lane("review",lambda:_lost(loop))
                assert tries==[target.aggregate_id]
                failing.clear()
            passes(target,arrivals,90 if arrivals else 400)
            again=[n for n,asset in enumerate(tries) if asset==target.aggregate_id]
            assert len(again)==(2 if arrivals else 1)
"""
        )

    def test_a_recovered_wake_has_its_turn_behind_ninety_that_still_fail(self) -> None:
        # DM-117, BD2 (F1), with a second for each step and each pause. All ninety-one have failed,
        # in the queue's order, and then the last one would no longer. The earliest failure is tried
        # first, whatever the queue's order, and one tried again is put back behind the others.
        # Where each failing one also loses its session, a turn tries only the first of its page.
        self.under(
            QUEUE
            + """
def step(asset):
    clock.now+=1
    tries.append(asset)
    if asset in failing:
        raise worker.SessionLost if loses else RuntimeError
    return SimpleNamespace(reason="",outcome="applied")
for loses in (False,True):
    rows[:]=[wake() for _ in range(91)]
    settled.clear()
    tries=[]
    failing={r.aggregate_id for r in rows}
    target=rows[-1]
    loop=worker.Worker(worker.StopFlag())
    def turn():
        loop._lane("review",lambda:loop._wakes("review"))
        clock.now+=1
    with under(loop),mock.patch.dict(worker.PHOTO_STEPS,{"review":step}):
        began=clock.now
        while target.aggregate_id not in tries:
            assert clock.now-began<600,(loses,"never tried")
            turn()
        assert not settled and set(tries)==failing
        failing.remove(target.aggregate_id)
        began=clock.now
        while not settled:
            assert clock.now-began<600,(loses,"held")
            turn()
        assert settled=={target.id} and tries.count(target.aggregate_id)==2
"""
        )

    def test_three_photos_that_always_lose_their_session_hold_no_later_lane(self) -> None:
        # DM-117, BD1 (F2), on whole passes. Each call takes 31 seconds, and the step then answers
        # ``error`` on another session. Each pass reaches its last lane that runs every time, two
        # calls and a pause after the one before at most, and the photos' own sweep has its turn.
        self.under(
            QUEUE
            + """
rows.extend(wake() for _ in range(3))
ids=[str(r.aggregate_id) for r in rows]
swept,called,ended=[],[],[]
def step(asset):
    clock.now+=31
    called.append((asset,len(swept)))
    asked.connection=object()
    return SimpleNamespace(reason="OperationalError",outcome="error")
def awaiting(lane,after,before,limit):
    if lane!="review":
        return []
    swept.append(clock.now)
    # The page after the last photo it asked about, and round again, as the store's own.
    return ids[ids.index(str(after))+1:] or ids if after else ids
def last():
    ended.append(clock.now)
    return False
off=SimpleNamespace(content={"enabled":False})
loop=worker.Worker(worker.StopFlag())
loop.chat=loop.push=None
later=mock.Mock(return_value=False)
with (under(loop) as (asked,said),mock.patch.dict(worker.PHOTO_STEPS,{"review":step}),
      mock.patch.object(loop,"_pending",
                        lambda lane:Pending(rows if lane=="review" else [])),
      mock.patch.object(connections,"confirm_worker"),
      mock.patch.object(worker.media,"media_ports",return_value=object()),
      mock.patch.object(worker.media,"awaiting_step",awaiting),
      mock.patch.object(worker.chart,"awaiting_chart",return_value=[]),
      mock.patch.object(worker.settings_store,"read_unlocked",return_value=off),
      mock.patch.object(loop,"_no_effect",later),
      mock.patch.object(loop,"_retain",later),
      mock.patch.object(loop,"_unknown",last)):
    asked.is_usable.return_value=True
    for passes in range(1,121):
        assert loop.pass_once() is False
        assert later.call_count>=passes and len(ended)==passes
        clock.now+=1
    assert max(b-a for a,b in zip(ended,ended[1:]))<=2*31+1
    # A lost session was said for every call, and nothing was settled.
    warned=[call.args[0] for call in said.warning.call_args_list]
    assert warned.count("lane_failed")==len(called) and not settled
    # The sweep comes back each minute or so, and asks about each photo in its turn.
    assert len(swept)>=30 and max(b-a for a,b in zip(swept,swept[1:]))<=2*63
    assert len(called)-warned.count("step_failed")==len(swept)
"""
        )

    def test_a_wake_that_always_raises_is_tried_once_a_minute(self) -> None:
        # C2 of the exact-head review: it was tried at every pass. And a failed wake settled after
        # all, whose answer was lost, takes no place for good.
        self.under(
            QUEUE
            + """
tried=[]
def step(asset):
    tried.append((asset,clock.now))
    raise RuntimeError
loop=worker.Worker(worker.StopFlag())
rows.extend(wake() for _ in range(5))
with under(loop),mock.patch.dict(worker.PHOTO_STEPS,{"review":step}):
    for _ in range(180):
        assert loop._lane("review",lambda:loop._wakes("review")) is False
        clock.now+=1
    assert len(tried)==15
    for row in rows:
        times=[at for asset,at in tried if asset==row.aggregate_id]
        assert [b-a for a,b in zip(times,times[1:])]==[60,60]
    settled.update(r.id for r in rows)
    loop._wakes("review")
    assert loop.failed=={"review":{}} and len(tried)==15
"""
        )

    def test_a_steps_lost_session_ends_its_lanes_turn_though_it_answered_error(self) -> None:
        # DM-116, BC2; DM-117. Django opens a new session as it leaves a transaction that lost its
        # own, so only a comparison shows the loss: for a wake, whose event stays pending for a
        # minute, and for the state sweep's page, which is past the row by then. A session that is
        # still the same one but no longer answers is lost too (N2).
        self.under(
            QUEUE
            + """
loop=worker.Worker(worker.StopFlag())
rows.append(wake())
opened=0
def step(asset):
    global opened
    if opened is not None:
        opened+=1
        asked.connection=object()  # what Atomic leaves: another session, which answers
    return SimpleNamespace(reason="OperationalError",outcome="error")
ids=[str(uuid4()) for _ in range(2)]
with (under(loop) as (asked,said),mock.patch.dict(worker.PHOTO_STEPS,{"review":step}),
      mock.patch.object(worker.media,"awaiting_step",return_value=ids)):
    asked.is_usable.return_value=True
    warned=[mock.call.warning("step_failed",lane="review")]
    ended=[mock.call.warning("lane_failed",lane="review")]
    def lost():
        for work,said_of in ((loop._wakes,warned),(loop._photos,[])):
            said.reset_mock()
            assert loop._lane("review",lambda:work("review")) is False
            assert not settled and said.mock_calls==said_of+ended
    lost()
    assert opened==2 and list(loop.failed["review"].values())==[clock.now+60]
    assert str(loop.after["review"])==ids[0]
    assert loop._wakes("review") is False and opened==2
    # The same session object, which no longer answers.
    opened,clock.now=None,clock.now+60
    asked.is_usable.return_value=False
    lost()
    assert list(loop.failed["review"].values())==[clock.now+60]
    asked.is_usable.return_value=True
    # An error on a session that is still the same is the step's own: it has run, and is settled.
    opened,clock.now=None,clock.now+60
    said.reset_mock()
    assert loop._wakes("review") is False and settled=={rows[0].id}
    assert said.mock_calls==warned
"""
        )

    def test_a_failed_recovery_is_said_by_the_deliverer_alone(self) -> None:
        # R11: the loop does not say it again, nor pass on the placeholder count of attempts.
        self.under("""
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4
from glow_notifications import delivery
from glow_server import worker

loop=worker.Worker(worker.StopFlag())
with (mock.patch.object(delivery,"run_transaction",return_value=("error","OperationalError",None)),
      mock.patch.object(delivery,"usable_connection"),
      mock.patch.object(delivery.NotificationDelivery,"_due_ids",return_value=[uuid4()]),
      mock.patch.object(delivery.diagnostics,"warning") as said):
    assert worker.diagnostics is delivery.diagnostics
    assert loop._deliver("push",loop.push.deliver_next) is False
assert [call.args[0] for call in said.mock_calls]==["lease_failed","record_failed"]
""")

    def test_a_foreign_database_in_a_pushs_transaction_is_raised(self) -> None:
        # Focus 9: at its begin, in its body and at its end, and never an outcome.
        self.under("""
from contextlib import contextmanager
from unittest import mock
from django.db import OperationalError
from glow_notifications import delivery
from glow_server.identity import ForeignDatabase

def attempt(where,error):
    @contextmanager
    def atomic(durable):
        if where=="begin":
            raise error
        yield
        if where=="end":
            raise error
    def body(tx):
        if where=="body":
            raise error
        return "value"
    connection=mock.MagicMock()
    connection.cursor.return_value.fetchone.return_value=(1,None)
    with (mock.patch.object(delivery,"caller_transaction_open",return_value=False),
          mock.patch.object(delivery.transaction,"atomic",atomic),
          mock.patch.object(delivery,"connection",connection)):
        return delivery.run_transaction(body,None)
assert attempt("nowhere",None)==("ok","","value")
for where in ("begin","body","end"):
    assert attempt(where,OperationalError())==("error","OperationalError",None)
    try:
        attempt(where,ForeignDatabase())
    except ForeignDatabase:
        pass
    else:
        raise AssertionError(where)
""")

    def test_the_retention_command_names_a_foreign_database(self) -> None:
        # Focus 9: by its own code, apart from an outage's, and with a status other than 0.
        self.under("""
import io
from unittest import mock
from django.core.management import CommandError,call_command
from django.db import OperationalError
from glow_server.identity import ForeignDatabase
from glow_server.management.commands import retention_sweeps

for error,code in ((ForeignDatabase(),"identity_mismatch"),
                   (OperationalError(),"database_unavailable")):
    said=io.StringIO()
    with mock.patch.object(retention_sweeps,"run_retention",side_effect=error):
        try:
            call_command("retention_sweeps",stdout=said)
        except CommandError as refused:
            assert str(refused)==code and refused.returncode!=0 and not said.getvalue()
        else:
            raise AssertionError(code)
""")

    def test_a_failed_retention_step_is_said_and_the_later_ones_run(self) -> None:
        # Focus 9: the worker drops the report, so the warning is all that tells of the failure.
        self.under("""
from types import SimpleNamespace
from unittest import mock
from django.db import OperationalError
from glow_server import retention,worker

names=("keys","sessions","cache","events","registry")
for failing in range(5):
    ran=[]
    def step(index):
        def run():
            ran.append(index)
            if index==failing:
                raise OperationalError()
            return {}
        return run
    free=SimpleNamespace(in_atomic_block=False,get_autocommit=lambda:True)
    with (mock.patch.object(retention,"STEPS",tuple(step(i) for i in range(5))),
          mock.patch.object(retention,"connection",free),
          mock.patch.object(retention,"usable_connection"),
          mock.patch.object(retention.diagnostics,"warning") as said):
        assert worker.Worker(worker.StopFlag())._retain() is False
    assert ran==[0,1,2,3,4]
    assert said.mock_calls==[mock.call("step_failed",lane=names[failing])]
""")


# The real command, its loop's passes empty and its connection never opened. The stop comes from
# ``outside``, or from the process itself: at each line the ``pause`` runs, or at each line of the
# flag's ``set`` while the ``handler`` runs it. It prints how many signals it sent itself.
IDLE_WORKER = """
import os,signal,sys
from unittest import mock
import django
django.setup()
from django.core.management import call_command
from glow_server import worker

where=sys.argv[1]
sent=set()
def at_each_line(frame,event,_):
    if event=="line" and frame.f_lineno not in sent:
        sent.add(frame.f_lineno)
        os.kill(os.getpid(),signal.SIGTERM)
    return at_each_line
def calls(frame,event,_):
    name=frame.f_code.co_name
    if where=="handler":
        return at_each_line if name=="set" else None
    paused=frame.f_back is not None and frame.f_back.f_code is worker.Worker.run.__code__
    return at_each_line if paused and name not in ("idle","is_set","__exit__") else None
def idle(self):
    print("idle",flush=True)
    if where!="outside":
        sys.settrace(calls)
    if where=="handler":
        signal.getsignal(signal.SIGTERM)(signal.SIGTERM,None)
    return False
with mock.patch.object(worker.Worker,"pass_once",idle):
    call_command("run_worker")
sys.settrace(None)
print(len(sent),flush=True)
"""
