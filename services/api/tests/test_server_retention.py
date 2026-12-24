"""SV5 B (its brief's D10; DM-107's AT8b): the retention sweeps, with no database.

- **The closed list:** every event type the slices write is either removed once settled or kept by
  name; ``message_submitted`` is the one kept; a type in neither is neither removed nor silent.
- **The statements:** each names its own table alone, takes at most 500 rows, the oldest first, and
  skips a row another transaction holds; the events' takes ``delivered`` rows only.
- **The run:** each step on a usable connection, in a transaction of its own; one that fails is
  counted and the others still run; counts only. The counted changes' step (SV2-L's D6) holds its
  setting in the transaction of its statement (DM-120). A setting that is missing, broken or not one
  a publication would take, and a lock that times out, are each that step's failure alone.
- **The command** refuses outside the loader, prints counts, and says when a step failed.

What they remove, and what history reads afterwards, is the composed suite's
(``proofs/postgres-ordering``).
"""

from __future__ import annotations

import re
import unittest
from typing import Any

from tests.server_support import (
    SecretsDirectory,
    good_environ,
    last_json,
    run_python,
    under_server_settings,
)

LISTS = """
import json
from glow_chat import events as chat
from glow_domain import notifications as n
from glow_profiles import events as profiles
from glow_server import adapters, retention
from django.apps import apps
names = {value for name, value in vars(chat).items()
         if name.isupper() and isinstance(value, str)} - {chat.CHAT_SCHEMA_VERSION}
table = lambda label: apps.get_model(label)._meta.db_table
print(json.dumps({
    "written": {
        chat.CHAT_SCHEMA_VERSION: sorted(names),
        profiles.SCHEMA_VERSION: sorted(profiles.ALL),
        n.NOTIFICATIONS_SCHEMA_VERSION: sorted(n.EVENT_KINDS),
    },
    "message": [chat.CHAT_SCHEMA_VERSION, chat.MESSAGE_SUBMITTED],
    "removed": retention.REMOVED,
    "kept": retention.KEPT,
    "tables": {
        "REQUEST_KEYS": [table("glow_persistence.IdempotencyRecord")],
        "SESSIONS": [table("sessions.Session")],
        "CACHE_ROWS": [adapters.CACHE_TABLE],
        "EVENTS": [table("glow_persistence.NotificationLedgerEntry"),
                   table("glow_persistence.OutboxEvent")],
        "UNLISTED": [table("glow_persistence.OutboxEvent")],
    },
    "statements": {name: getattr(retention, name) for name in
                   ("REQUEST_KEYS", "SESSIONS", "CACHE_ROWS", "EVENTS", "UNLISTED")},
    "bounds": [retention.ROWS_PER_STEP, retention.EVENT_RETENTION.total_seconds()],
    "references": sorted(
        f"{model._meta.db_table}.{field.column}"
        for model in apps.get_models() for field in model._meta.local_fields
        if field.is_relation and field.related_model._meta.label in (
            "glow_persistence.OutboxEvent", "glow_persistence.IdempotencyRecord",
            "sessions.Session")),
}))
"""

# The steps run against a stand-in connection that records what each asked for and what it sent.
RUN = """
import json
from contextlib import contextmanager
from types import SimpleNamespace
from unittest import mock
from django.db import OperationalError
from glow_domain import profile_settings as ps
from glow_server import retention

asked = []

@contextmanager
def atomic(durable):
    asked.append("begin" if durable else "joined")
    try:
        yield
    except BaseException:
        asked.append("rolled back")
        raise
    asked.append("committed")

def setting(tx, names):
    # The lock and the statement go by one cursor, and no other pointer is held.
    assert isinstance(tx.cursor, Cursor) and tx.pointers == []
    (name,) = names
    asked.append(name)
    if name in FAILING:
        raise retention.Refused("policy_unresolved", "setting_unresolved")
    if "LOCK" in FAILING:
        raise OperationalError("canceling statement due to lock timeout")
    return {name: SimpleNamespace(content=CONTENT or ps.LAUNCH_DEFAULTS[name])}

class Cursor:
    rowcount = 3
    def __enter__(self): return self
    def __exit__(self, *exc): return False
    def execute(self, statement, parameters):
        name = next(n for n in ("REQUEST_KEYS", "SESSIONS", "CACHE_ROWS", "EVENTS", "UNLISTED",
                                "CHANGES")
                    if getattr(retention, n) == statement)
        asked.append([name, len(parameters), 500 in parameters])
        if name in FAILING:
            raise OperationalError("synthetic")
    def fetchone(self): return (2, 5)

class Connection:
    in_atomic_block = OPEN
    def get_autocommit(self): return True
    def cursor(self): return Cursor()

with (mock.patch.object(retention, "connection", Connection()),
      mock.patch.object(retention, "transaction", SimpleNamespace(atomic=atomic)),
      mock.patch.object(retention.settings_store, "read_shared", setting),
      mock.patch.object(retention, "usable_connection", lambda: asked.append("usable"))):
    try:
        report = vars(retention.run_retention())
    except RuntimeError as refused:
        report = str(refused)
print(json.dumps([report, asked]))
"""


class RetentionCase(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = SecretsDirectory()
        self.addCleanup(self.directory.close)

    def under(self, code: str) -> Any:
        return last_json(under_server_settings(code, good_environ(self.directory)))


class ListTests(RetentionCase):
    def setUp(self) -> None:
        super().setUp()
        self.seen = self.under(LISTS)

    def test_every_type_a_slice_writes_is_removed_or_kept_by_name(self) -> None:
        # A new type fails here until someone puts it in one of the two; until then the sweep
        # keeps it (``events_unlisted``).
        removed, kept = self.seen["removed"], self.seen["kept"]
        listed = {
            schema: sorted([*removed.get(schema, []), *kept.get(schema, [])])
            for schema in {*removed, *kept}
        }
        self.assertEqual(listed, self.seen["written"])
        self.assertEqual(sum(map(len, listed.values())), 38)

    def test_message_submitted_is_kept_and_nothing_is_in_both(self) -> None:
        schema, name = self.seen["message"]
        self.assertEqual(self.seen["kept"], {schema: [name]})
        self.assertNotIn(name, self.seen["removed"][schema])

    def test_the_lists_are_written_out_and_not_worked_out(self) -> None:
        # Taken from a slice's own names, a new type would be removed the day it was added. Since
        # SV2-L the counted changes' step takes four names from a slice (DM-120): the settings
        # store, the refusal, its code, and the transaction's type, which the store's lock asks for.
        # Nothing else is taken from any.
        import ast

        from tests.server_support import API_ROOT

        slices = ("glow_chat", "glow_profiles", "glow_notifications")
        tree = ast.parse((API_ROOT / "glow_server" / "retention.py").read_text(encoding="utf-8"))
        taken = {
            (node.module, alias.name, alias.asname)
            for node in ast.walk(tree)
            if isinstance(node, ast.ImportFrom) and (node.module or "").startswith(slices)
            for alias in node.names
        }
        self.assertEqual(
            taken,
            {
                ("glow_profiles", "settings_store", None),
                ("glow_profiles.tx", "Refused", None),
                ("glow_profiles.tx", "Tx", None),
                ("glow_profiles.tx", "POLICY_UNRESOLVED", None),
            },
        )
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                self.assertFalse([a.name for a in node.names if a.name.startswith(slices)])
        for name in ("REMOVED", "KEPT"):
            (value,) = [
                node.value
                for node in tree.body
                if isinstance(node, ast.AnnAssign) and ast.unparse(node.target) == name
            ]
            assert value is not None
            self.assertEqual(
                {k: list(v) for k, v in ast.literal_eval(value).items()}, self.seen[name.lower()]
            )

    def test_each_statement_names_its_own_tables_and_no_other(self) -> None:
        for name, statement in self.seen["statements"].items():
            with self.subTest(statement=name):
                named = set(re.findall(r"\b(?:FROM|JOIN|INTO|UPDATE)\s+([a-z_]+)", statement))
                self.assertEqual(
                    named - {"expired", "settled", "events", "entries"},
                    set(self.seen["tables"][name]),
                )

    def test_each_removal_is_bounded_ordered_and_waits_for_no_row(self) -> None:
        order = {
            "REQUEST_KEYS": "ORDER BY expires_at, id LIMIT %s",
            "SESSIONS": "ORDER BY expire_date, session_key LIMIT %s",
            "CACHE_ROWS": "ORDER BY expires, cache_key LIMIT %s",
            "EVENTS": "ORDER BY e.delivered_at, e.id LIMIT %s",
        }
        for name, expected in order.items():
            statement = self.seen["statements"][name]
            with self.subTest(statement=name):
                self.assertIn(expected + " FOR NO KEY UPDATE", statement)
                self.assertIn("SKIP LOCKED)", statement)
                # Chosen in a WITH query, which runs once: a sub-query's LIMIT can be run again.
                self.assertRegex(statement, r"^WITH (expired|settled) AS \(SELECT ")
        self.assertEqual(self.seen["bounds"], [500, 30 * 86400.0])

    def test_only_delivered_events_are_ever_read(self) -> None:
        for name in ("EVENTS", "UNLISTED"):
            statement = self.seen["statements"][name]
            with self.subTest(statement=name):
                self.assertIn("e.state = 'delivered' AND e.delivered_at <= now() - %s", statement)
                self.assertNotIn("dead_letter", statement)
        self.assertNotIn("DELETE", self.seen["statements"]["UNLISTED"])

    def test_what_refers_to_a_removed_row(self) -> None:
        # The ledger's foreign key is the only one to any of the four tables that are models.
        self.assertEqual(
            self.seen["references"], ["glow_persistence_notificationledgerentry.event_id"]
        )


CHANGES = """
import json
from django.apps import apps
from glow_domain import profile_settings as ps
from glow_server import retention
model = apps.get_model("glow_persistence.ProfileChange")
print(json.dumps({
    "statement": retention.CHANGES,
    "table": model._meta.db_table,
    "columns": sorted(field.column for field in model._meta.local_fields),
    "references": [r.name for r in model._meta.related_objects],
    "days": [retention.MARKED_RETENTION.days, ps.REVIEW_DAYS[1]],
}))
"""

AGES = """
import json
from contextlib import nullcontext
from types import SimpleNamespace
from unittest import mock
from glow_domain import profile_settings as ps
from glow_server import retention

def sent(days, review, more=None):
    limits = {"fields": {f: {"changes": 2, "days": 30} for f in ps.LIMITED_FIELDS},
              "birth_date": {"corrections": 1}, "review": {"returns": 2, "days": review}}
    limits["fields"]["orientation"]["days"] = days
    limits["fields"] |= more or {}
    given = []
    cursor = mock.MagicMock()
    cursor.__enter__.return_value = SimpleNamespace(
        execute=lambda statement, parameters: given.extend(parameters), fetchone=lambda: (0, 0))
    # With a field no publication would add, the check of the content is left out as well.
    refusals = (lambda *asked: ()) if more else ps.publication_refusals
    with (mock.patch.object(retention.settings_store, "read_shared",
                            lambda tx, names: {n: SimpleNamespace(content=limits) for n in names}),
          mock.patch.object(ps, "publication_refusals", refusals),
          mock.patch.object(retention, "transaction",
                            SimpleNamespace(atomic=lambda durable: nullcontext())),
          mock.patch.object(retention, "connection", SimpleNamespace(cursor=lambda: cursor))):
        retention._changes()
    fields, marked, ages, review, bound = given
    return [[[f, m, age.days] for f, m, age in zip(fields, marked, ages)], review.days, bound]

print(json.dumps([sent(30, 90), sent(365, 60),
                  sent(30, 90, {"birth_date": {"changes": 1, "days": 30}})]))
"""


class ChangesTests(RetentionCase):
    """SV2-L's D6: the counted changes' step."""

    def test_the_statement_takes_its_own_table_alone_bounded_and_waits_for_no_row(self) -> None:
        seen = self.under(CHANGES)
        statement = seen["statement"]
        named = set(re.findall(r"\b(?:FROM|JOIN|INTO|UPDATE)\s+([a-z_]+)", statement))
        self.assertEqual(named - {"kept", "past", "removed", "cleared"}, {seen["table"]})
        # The oldest first, 500 for both together, and a held row is skipped.
        self.assertRegex(statement, r"^WITH kept \(field, marked, age\) AS \(SELECT unnest\(%s")
        self.assertEqual(statement.count("LIMIT"), 1)
        self.assertIn("ORDER BY c.changed_at, c.id LIMIT %s FOR NO KEY UPDATE OF c", statement)
        self.assertIn("SKIP LOCKED)", statement)
        # The change's own time, never the row's creation.
        self.assertNotIn("created_at", statement)
        # A cleared row loses its digest and nothing else but its bookkeeping.
        (written,) = re.findall(r"SET (.*?) WHERE", statement)
        self.assertEqual(written, "left_digest = NULL, version = version + 1, updated_at = now()")
        self.assertIn("left_digest", seen["columns"])
        # Nothing refers to a row, so its removal leaves nothing behind.
        self.assertEqual(seen["references"], [])
        # A marked row waits as long as a digest can live, by the console's own limit.
        self.assertEqual(seen["days"], [180, 180])

    def test_how_long_each_row_stays_follows_the_setting(self) -> None:
        launch, longer, stray = self.under(AGES)
        rows, review, bound = launch
        self.assertEqual((review, bound), (90, 500))
        # Older than both its field's 30 days and the review's 90; a marked one, 180.
        self.assertEqual(
            rows,
            [
                [field, marked, 180 if marked else 90]
                for field in ("gender", "orientation", "relationship_status")
                for marked in (False, True)
            ],
        )
        rows, review, _ = longer
        self.assertEqual(review, 60)
        ages = {(field, marked): age for field, marked, age in rows}
        self.assertEqual((ages["gender", False], ages["gender", True]), (60, 180))
        # A window longer than the review's keeps the row, marked or not.
        self.assertEqual((ages["orientation", False], ages["orientation", True]), (365, 365))
        # A birth date's row is never taken: no age is given for it.
        self.assertNotIn("birth_date", {field for field, _ in ages})
        # Nor for one the setting itself names, checked or not: the code names the three (DM-120).
        self.assertEqual(stray, launch)


class RunTests(RetentionCase):
    STEPS = ("REQUEST_KEYS", "SESSIONS", "CACHE_ROWS", "EVENTS", "UNLISTED", "CHANGES")
    SETTING = "profile.change_limits"

    def run_with(self, *failing: str, transaction: bool = False, content: Any = None) -> Any:
        return self.under(
            f"FAILING = {failing!r}\nOPEN = {transaction!r}\nCONTENT = {content!r}\n" + RUN
        )

    def held(self, asked: list[Any]) -> list[Any]:
        """``asked`` without what the last step does around its one statement, once that is seen to
        be a transaction, with the setting's lock its first act."""
        *others, begin, setting, statement, end = asked
        self.assertEqual([begin, setting, end], ["begin", self.SETTING, "committed"])
        return [*others, statement]

    def test_each_step_asks_for_a_usable_connection_and_sends_one_statement(self) -> None:
        report, asked = self.run_with()
        # The last step reads its setting beside its one statement, on the same connection and in
        # one transaction, so that the setting is held until the rows are gone (DM-120).
        asked = self.held(asked)
        self.assertEqual(asked[::2], ["usable"] * 6)
        self.assertEqual([step[0] for step in asked[1::2]], list(self.STEPS))
        # Every removal is given the bound.
        self.assertEqual([step[2] for step in asked[1::2]], [True, True, True, True, False, True])
        self.assertEqual(
            report,
            {
                "request_keys_removed": 3,
                "sessions_removed": 3,
                "cache_rows_removed": 3,
                "events_removed": 2,
                "ledger_rows_removed": 5,
                "events_unlisted": 2,
                "changes_removed": 2,
                "digests_cleared": 5,
                "steps_unknown": 0,
            },
        )

    def test_a_missing_or_broken_setting_is_its_own_steps_failure(self) -> None:
        # SV2-L: the settings store answers it with ``Refused``, which would else end the run, and
        # the worker's turn with it.
        report, asked = self.run_with(self.SETTING)
        self.assertEqual(asked[-4:], ["usable", "begin", self.SETTING, "rolled back"])
        self.assertEqual([step[0] for step in asked[1:-4:2]], list(self.STEPS[:-1]))
        self.assertEqual(report["steps_unknown"], 1)
        self.assertEqual((report["changes_removed"], report["digests_cleared"]), (0, 0))
        self.assertEqual(report["events_removed"], 2)

    def test_a_setting_no_publication_would_take_and_a_locks_timeout_take_no_row(self) -> None:
        # DM-120 (the exact-head review's F5): content only a damaged database holds, and a lock
        # that a publication keeps past the connection's timeout. Each fails the last step alone,
        # before its statement: no birth date's row is taken, and no ``KeyError`` ends the run.
        limits: dict[str, Any] = {
            "fields": {
                field: {"changes": 2, "days": 30}
                for field in ("gender", "orientation", "relationship_status")
            },
            "birth_date": {"corrections": 1},
            "review": {"returns": 2, "days": 90},
        }
        stray = {**limits["fields"], "birth_date": {"changes": 1, "days": 30}}
        for what, failing, content in (
            ("a stray fields.birth_date", (), {**limits, "fields": stray}),
            ("no review.days", (), {**limits, "review": {"returns": 2}}),
            ("a window below its limit", (), {**limits, "review": {"returns": 2, "days": 1}}),
            ("not a setting at all", (), ["gender"]),
            ("a lock's timeout", ("LOCK",), None),
        ):
            with self.subTest(setting=what):
                report, asked = self.run_with(*failing, content=content)
                self.assertEqual(asked[-4:], ["usable", "begin", self.SETTING, "rolled back"])
                self.assertEqual([step[0] for step in asked[1:-4:2]], list(self.STEPS[:-1]))
                self.assertEqual(report["steps_unknown"], 1)
                self.assertEqual((report["changes_removed"], report["digests_cleared"]), (0, 0))
                self.assertEqual(report["events_removed"], 2)
        # The same content, whole, is taken.
        self.assertEqual(self.run_with(content=limits)[0]["steps_unknown"], 0)

    def test_every_steps_name_is_a_declared_lane(self) -> None:
        # Telemetry's lanes are a closed list: an undeclared one raises at the step's first failure
        # and ends the run (tried in DM-119).
        seen = self.under(
            "import json\n"
            "from glow_api import telemetry\n"
            "from glow_server import diagnostics, retention\n"
            "for lane in retention.LANES:\n"
            "    diagnostics.warning('step_failed', lane=lane)\n"
            "print(json.dumps([list(retention.LANES), len(retention.STEPS),\n"
            "                  sorted(set(retention.LANES) - telemetry._enums['lane'])]))\n"
        )
        self.assertEqual(
            seen, [["keys", "sessions", "cache", "events", "registry", "changes"], 6, []]
        )

    def test_a_step_that_fails_is_counted_and_the_others_still_run(self) -> None:
        report, asked = self.run_with("SESSIONS", "EVENTS")
        asked = self.held(asked)
        self.assertEqual([step[0] for step in asked[1::2]], list(self.STEPS))
        self.assertEqual(report["steps_unknown"], 2)
        # What it does not know, it does not claim.
        self.assertEqual((report["sessions_removed"], report["events_removed"]), (0, 0))
        self.assertEqual((report["request_keys_removed"], report["cache_rows_removed"]), (3, 3))

    def test_inside_a_transaction_it_refuses_before_any_statement(self) -> None:
        self.assertEqual(self.run_with(transaction=True), ["transaction_open", []])


class CommandTests(RetentionCase):
    def test_it_refuses_a_process_whose_loader_did_not_run(self) -> None:
        seen = self.under(
            "import json\n"
            "from unittest import mock\n"
            "from django.core.management import CommandError, call_command\n"
            "from glow_server import loader\n"
            "from glow_server.management.commands import retention_sweeps\n"
            "with (mock.patch.object(loader, '_process', None),\n"
            "      mock.patch.object(retention_sweeps, 'run_retention') as run):\n"
            "    try:\n"
            "        call_command('retention_sweeps')\n"
            "        said = 'ran'\n"
            "    except CommandError as refused:\n"
            "        said = str(refused)\n"
            "print(json.dumps([said, run.called]))\n"
        )
        self.assertEqual(seen, ["loader_required ()", False])

    def test_no_other_settings_module_has_it(self) -> None:
        result = run_python(
            "import django\n"
            "django.setup()\n"
            "from django.core.management import get_commands\n"
            "print('retention_sweeps' in get_commands())\n",
            {"GLOW_ENV": "test"},
            settings="glow_api.settings",
        )
        self.assertEqual((result.returncode, result.stdout.strip()), (0, "False"), result.stderr)

    def test_it_prints_counts_and_says_when_a_step_failed(self) -> None:
        seen = self.under(
            "import io, json\n"
            "from unittest import mock\n"
            "from django.core.management import CommandError, call_command\n"
            "from django.db import OperationalError\n"
            "from glow_server.management.commands import retention_sweeps\n"
            "from glow_server.retention import RetentionReport\n"
            "found = []\n"
            "for run in (lambda: RetentionReport(request_keys_removed=7),\n"
            "            lambda: RetentionReport(sessions_removed=2, steps_unknown=1),\n"
            "            mock.Mock(side_effect=OperationalError('at 10.0.0.9 as someone'))):\n"
            "    printed = io.StringIO()\n"
            "    with mock.patch.object(retention_sweeps, 'run_retention', run):\n"
            "        try:\n"
            "            call_command('retention_sweeps', stdout=printed)\n"
            "            ended = None\n"
            "        except CommandError as refused:\n"
            "            ended = str(refused)\n"
            "    found.append([printed.getvalue().strip(), ended])\n"
            "print(json.dumps(found))\n"
        )
        counts = (
            "retention sweeps: request_keys_removed {}, sessions_removed {}, cache_rows_removed 0,"
            " events_removed 0, ledger_rows_removed 0, events_unlisted 0, changes_removed 0,"
            " digests_cleared 0, steps_unknown {}"
        )
        self.assertEqual(
            seen,
            [
                [counts.format(7, 0, 0), None],
                [counts.format(0, 2, 1), "retention_incomplete"],
                # The database's own text can name the server and the role: it is not said.
                ["", "database_unavailable"],
            ],
        )


if __name__ == "__main__":
    unittest.main()
