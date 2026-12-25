"""SV2-L (its brief's D1 to D7; OD-64): the change limits, the parts that need no database.

- **The rules** (``glow_profiles.change_limits``), against a stand-in for the counted changes'
  table: what is a change, what is left and when the next is possible, the rolling window, the
  birth date's corrections, a return and its mark, and the keyed digest. The other birth details'
  (SV2-L2) are ``test_birth_details_offline``'s.
- **The writers:** each asks for its limit after its own checks and before its first write, with
  the limits' pointer in its one ``read_shared`` call; the withdrawal is never counted.
- **The refusal** is ``rate_limited`` (429), not retryable, with no ``Retry-After`` and a constant
  reason for each field.
- **What tells a first birth date from one after a reset:** only the age port moves the age state's
  version, and only its one transition.

Each Django-dependent check runs in a fresh process under ``tests.profiles_offline_settings`` (the
dummy database backend). The limits through the routes, two commands at once and the database's own
constraints are the profile and composed suites' (``proofs/postgres-ordering``).
"""

from __future__ import annotations

import ast
import unittest
from typing import Any

from tests.test_profile_contract import runtime
from tests.test_profiles_offline import API_ROOT, last_json, modules, under_profile_settings

LIMITED = ("gender", "orientation", "relationship_status")

# A stand-in for ``ProfileChange.objects``: rows in memory, with the few calls the module makes.
# ``choose`` is one save of a field, as ``set_field`` asks for it: what the member holds changes
# only when the save is not refused.
TABLE = """
import json
from datetime import UTC, date, datetime, timedelta
from types import SimpleNamespace
from unittest import mock
from uuid import UUID, uuid4

from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps
from glow_profiles import change_limits as cl
from glow_profiles.tx import Refused

class Found(list):
    def values_list(self, *names):
        return [tuple(row[name] for name in names) for row in self]
    def update(self, **given):
        for row in self:
            row.update({k: v for k, v in given.items() if k not in ("version", "updated_at")})
        return len(self)

class Rows:
    def __init__(self):
        self.rows = []
    def filter(self, **where):
        def fits(row):
            return all(
                row[key[:-4]] in value if key.endswith("__in")
                else (row[key[:-8]] is None) is value if key.endswith("__isnull")
                else row[key] == value
                for key, value in where.items())
        return Found(row for row in self.rows if fits(row))
    def create(self, **given):
        self.rows.append({"counts": True, "returned": False, "marked": False,
                          "left_digest": None, **given})

DAY = timedelta(days=1)
START = datetime(2026, 1, 1, 12, 0, 0, 250000, tzinfo=UTC)
LIMITS = json.loads(json.dumps(ps.LAUNCH_DEFAULTS[ps.CHANGE_LIMITS]))
table = Rows()
mock.patch.object(cl, "ProfileChange", SimpleNamespace(objects=table)).start()

def current(field, *live, retired=(), pick=1):
    values = [pf.ListValue(v, v, False) for v in live] + [pf.ListValue(v, v, True) for v in retired]
    return pf.FieldList(field, tuple(values), pick, True, 1)

LISTS = {field: current(field, "a", "b", "c", "d") for field in pf.FIELDS}
held = {}

def choose(account, field, values, at, *, listed=None, limits=LIMITS):
    key = (account, field)
    try:
        cl.count_change(account, field, held.get(key), values, listed or LISTS[field], limits, at)
    except Refused as refused:
        return [refused.code, refused.reason]
    held[key] = values
    return "saved"

def left(account, field, at, *, listed=None, limits=LIMITS):
    found = cl.field_left(
        account, field, held.get((account, field)), listed or LISTS[field], limits, at)
    return [found.changes, None if found.next_at is None else (found.next_at - START) / DAY]
"""


class WhatCountsTests(unittest.TestCase):
    """D1 and D3, for one member's saves of a field."""

    def test_two_changes_pass_and_the_third_waits_for_the_first_to_be_30_days_old(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
found = {}
for field in ps.LIMITED_FIELDS:
    who, steps = uuid4(), []
    for days, value in ((0, "a"), (1, "b"), (2, "c"), (3, "d"), (31 - 1e-9, "d"), (31, "d"),
                        (31.5, "a"), (32, "a")):
        at = START + days * DAY
        before = left(who, field, at)
        steps.append([choose(who, field, [value], at), before])
    found[field] = {"steps": steps, "rows": len(table.filter(account_id=who, field=field))}
print(json.dumps(found))
"""
            )
        )
        for field in LIMITED:
            with self.subTest(field=field):
                refused = ["rate_limited", f"change_limit:{field}"]
                self.assertEqual(
                    seen[field]["steps"],
                    [
                        ["saved", [2, None]],  # the first choice is not a change
                        ["saved", [2, None]],
                        ["saved", [1, None]],
                        [refused, [0, 31.0]],
                        [refused, [0, 31.0]],  # a moment before the first is 30 days old
                        ["saved", [1, None]],
                        [refused, [0, 32.0]],
                        ["saved", [1, None]],
                    ],
                )
                self.assertEqual(seen[field]["rows"], 4)

    def test_what_is_not_a_change_counts_nothing_with_none_left_too(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
who = uuid4()
many = current("orientation", "a", "b", "c", "d", pick=None)
for days, values in ((0, ["a", "b"]), (1, ["b", "c"]), (2, ["a", "b"])):
    assert choose(who, "orientation", values, START + days * DAY, listed=many) == "saved"
rows = len(table.rows)
equal = [choose(who, "orientation", values, START + 3 * DAY, listed=many)
         for values in (["a", "b"], ["b", "a"])]
other = [choose(who, "looking_for", [value], START + 3 * DAY) for value in "abcdabcd"]
print(json.dumps({"equal": equal, "looking_for": other, "added": len(table.rows) - rows,
                  "left": left(who, "orientation", START + 3 * DAY, listed=many)[0]}))
"""
            )
        )
        # The same set in either order is the same set: a save of own words or the display flag
        # alone sends exactly that.
        self.assertEqual(seen["equal"], ["saved", "saved"])
        self.assertEqual(seen["looking_for"], ["saved"] * 8)
        self.assertEqual((seen["added"], seen["left"]), (0, 0))

    def test_not_stated_is_a_value(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
found = {}
for field in ("orientation", "relationship_status"):
    who = uuid4()
    found[field] = [
        [choose(who, field, [value], START + days * DAY), left(who, field, START + days * DAY)[0]]
        for days, value in ((0, "not-stated"), (1, "a"), (2, "not-stated"), (3, "a"))]
print(json.dumps(found))
"""
            )
        )
        for field, steps in seen.items():
            with self.subTest(field=field):
                refused = ["rate_limited", f"change_limit:{field}"]
                # An explicit "not stated" is the first choice, and the next value then counts.
                self.assertEqual(steps, [["saved", 2], ["saved", 1], ["saved", 0], [refused, 0]])

    def test_a_change_the_console_forces_is_free(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
found = {}
for name, listed, wide in (
    ("retired", current("gender", "a", "b", "d", retired=("c",)), LISTS["gender"]),
    ("pick limit", current("gender", "a", "b", "c", "d"),
     current("gender", "a", "b", "c", "d", pick=2)),
):
    who, rows = uuid4(), len(table.rows)
    last = ["c"] if name == "retired" else ["b", "c"]
    for days, values in ((0, ["a"]), (1, ["b"]), (2, last)):
        assert choose(who, "gender", values, START + days * DAY, listed=wide) == "saved"
    used = len(table.rows) - rows
    before = left(who, "gender", START + 3 * DAY, listed=listed)
    free = choose(who, "gender", ["d"], START + 3 * DAY, listed=listed)
    found[name] = {
        "used": used, "before": before, "free": free, "added": len(table.rows) - rows - used,
        "after": left(who, "gender", START + 3 * DAY, listed=listed)[0],
        "again": choose(who, "gender", ["a"], START + 4 * DAY, listed=listed)}
# With a change left, the read says what is left: a forced one does not add to it.
who = uuid4()
choose(who, "gender", ["c"], START)
retired = current("gender", "a", "b", "d", retired=("c",))
found["unused"] = left(who, "gender", START, listed=retired)
found["not stated"] = cl.forced("orientation", ["not-stated"], current("orientation"))
print(json.dumps(found))
"""
            )
        )
        for name in ("retired", "pick limit"):
            with self.subTest(forced=name):
                self.assertEqual(
                    seen[name],
                    {
                        "used": 2,
                        "before": [1, None],
                        "free": "saved",
                        "added": 0,
                        "after": 0,
                        "again": ["rate_limited", "change_limit:gender"],
                    },
                )
        self.assertEqual(seen["unused"], [2, None])
        # An empty list does not make "not stated" a value the console refuses.
        self.assertIs(seen["not stated"], False)

    def test_a_published_setting_applies_to_the_changes_already_counted(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
who = uuid4()
for days, value in ((0, "a"), (1, "b"), (6, "c")):
    choose(who, "gender", [value], START + days * DAY)

def published(changes, days):
    return {**LIMITS, "fields": {**LIMITS["fields"], "gender": {"changes": changes, "days": days}}}

at = START + 7 * DAY
print(json.dumps({
    "launch": left(who, "gender", at),
    "one": left(who, "gender", at, limits=published(1, 30)),
    "three": left(who, "gender", at, limits=published(3, 30)),
    "longer": left(who, "gender", at, limits=published(2, 60)),
    "other field": left(who, "orientation", at, limits=published(1, 30)),
}))
"""
            )
        )
        self.assertEqual(seen["launch"], [0, 31.0])
        # Lowered to one: the first change's leaving is not enough, since the second then fills it.
        self.assertEqual(seen["one"], [0, 36.0])
        self.assertEqual(seen["three"], [1, None])
        self.assertEqual(seen["longer"], [0, 61.0])
        self.assertEqual(seen["other field"], [2, None])

    def test_each_member_and_each_field_has_its_own_limit(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
first, second = uuid4(), uuid4()
for days, value in ((0, "a"), (1, "b"), (2, "c")):
    choose(first, "gender", [value], START + days * DAY)
    choose(second, "gender", ["a"], START + days * DAY)
at = START + 3 * DAY
print(json.dumps([left(first, "gender", at)[0], left(first, "orientation", at)[0],
                  left(second, "gender", at)[0],
                  cl.corrections_left(first, SimpleNamespace(birth_date=None), LIMITS)]))
"""
            )
        )
        self.assertEqual(seen, [0, 2, 2, 1])


class CorrectionTests(unittest.TestCase):
    """D1's birth date: the first is free, one correction, then none, with no window."""

    def test_the_first_date_is_free_and_one_correction_follows(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
def enter(account, version, holds, entered, at, limits=LIMITS):
    age = SimpleNamespace(version=version, birth_date=holds)
    left = cl.corrections_left(account, age, limits)
    try:
        cl.count_correction(account, age, entered, limits, at)
    except Refused as refused:
        return [left, [refused.code, refused.reason]]
    return [left, "passed"]

old, new, third = date(1990, 1, 1), date(1991, 2, 2), date(1992, 3, 3)
who, reset = uuid4(), uuid4()
years = START + 4000 * DAY
two = {**LIMITS, "birth_date": {"corrections": 2}}
found = {
    "one date after another": [
        enter(who, 1, None, old, START), enter(who, 2, old, old, START),
        enter(who, 2, old, new, START), enter(who, 3, new, third, START),
        enter(who, 3, new, new, START), enter(who, 3, new, third, years),
        enter(who, 3, new, third, years, two), enter(who, 4, third, old, years, two)],
    # The state is unknown again after a date under 18, and holds none: whatever comes counts.
    "after a reset": [
        enter(reset, 1, None, old, START), enter(reset, 3, None, old, START),
        enter(reset, 5, None, old, START)],
}
rows = table.filter(field="birth_date")
print(json.dumps({"found": found, "kept": sorted({
    (str(row["left_digest"]), row["returned"], row["marked"]) for row in rows}), "rows": len(rows),
    "keys": sorted(set().union(*rows))}))
"""
            )
        )
        refused = ["rate_limited", "change_limit:birth_date"]
        self.assertEqual(
            seen["found"]["one date after another"],
            [
                [1, "passed"],
                [1, "passed"],
                [1, "passed"],
                [0, refused],
                [0, "passed"],  # the date held is no correction, with none left too
                [0, refused],  # and no time brings one back
                [1, "passed"],  # a raised setting does
                [0, refused],
            ],
        )
        self.assertEqual(
            seen["found"]["after a reset"], [[1, "passed"], [1, "passed"], [0, refused]]
        )
        # A row holds nothing of either date.
        self.assertEqual((seen["rows"], seen["kept"]), (3, [["None", False, False]]))
        self.assertEqual(
            seen["keys"],
            ["account_id", "changed_at", "counts", "field", "left_digest", "marked", "returned"],
        )

    def test_after_a_date_under_18_the_setting_brings_no_account_back(self) -> None:
        # D1 (DM-120): with a correction counted and no date held, none is left at any number the
        # setting can hold. With none counted the account returns once, and never again but by a
        # lift given while it is an adult's. Every order of six events, the settings among them.
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
import itertools
old, new = date(1990, 1, 1), date(1991, 2, 2)
settings = {n: {**LIMITS, "birth_date": {"corrections": n}} for n in (1, 2, 3)}
wrong, most, returned_at = [], 0, {1: 0, 2: 0, 3: 0}
for events in itertools.product(("old", "new", "minor", "lift", "1", "3"), repeat=6):
    table.rows.clear()
    account, age = "one", SimpleNamespace(version=1, birth_date=None)
    number, returns = 1, 0
    for event in events:
        if event in ("1", "3"):
            number = int(event)
        elif event == "minor":
            if age.birth_date is not None:
                age = SimpleNamespace(version=age.version + 1, birth_date=None)
        elif event == "lift":
            if age.birth_date is not None:
                cl.lift(account, "birth_date", settings[number], START)
                returns = 0
        else:
            entered = old if event == "old" else new
            counted = sum(row["counts"] for row in table.rows)
            left = cl.corrections_left(account, age, settings[number])
            back = age.version > 1 and age.birth_date is None
            if back and left != (0 if counted else number):
                wrong.append([events, "the read"])
            try:
                cl.count_correction(account, age, entered, settings[number], START)
            except Refused:
                if left:
                    wrong.append([events, "refused with one left"])
                continue
            if back:
                returns += 1
                returned_at[number] += 1
                if counted:
                    wrong.append([events, "back with a correction counted"])
            if age.birth_date != entered:
                age = SimpleNamespace(version=age.version + 1, birth_date=entered)
        most = max(most, returns)
print(json.dumps({"wrong": wrong[:3], "most": most, "returned": returned_at}))
"""
            )
        )
        self.assertEqual(seen["wrong"], [])
        self.assertEqual(seen["most"], 1)
        # Each number was met by an account that did return, so the rule was tried on both.
        self.assertGreater(min(seen["returned"]["1"], seen["returned"]["3"]), 0)

    def test_only_the_age_ports_transition_moves_the_age_states_version(self) -> None:
        # D1 (DM-119): a version above the first means that a date was held, because sign-up writes
        # the first and the port's one transition writes every other. P09.2, which adds age states,
        # looks at this again.
        writes = []
        for path in sorted(API_ROOT.rglob("*.py")):
            relative = path.relative_to(API_ROOT)
            if relative.parts[0] in {".venv", "tests"} or "migrations" in relative.parts:
                continue
            tree = ast.parse(path.read_text(encoding="utf-8"))
            for function in [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]:
                names = {n.id for n in ast.walk(function) if isinstance(n, ast.Name)}
                if "AccountAgeState" not in names:
                    continue
                calls = {
                    n.func.attr
                    for n in ast.walk(function)
                    if isinstance(n, ast.Call)
                    and isinstance(n.func, ast.Attribute)
                    and (
                        "AccountAgeState" in ast.unparse(n.func.value)
                        or ast.unparse(n.func.value) in {"row", "age"}
                    )
                }
                written = calls & {
                    "save",
                    "update",
                    "create",
                    "bulk_create",
                    "bulk_update",
                    "get_or_create",
                    "update_or_create",
                    "delete",
                }
                if written:
                    writes.append((str(relative), function.name, sorted(written)))
        age = "glow_identity/age.py"
        # ``set_field`` and the withdrawal save rows of their own; neither names this model.
        self.assertEqual(
            [entry for entry in writes if entry[0] == age],
            [(age, "record", ["create"]), (age, "transition", ["save"])],
        )
        self.assertEqual({entry[0] for entry in writes}, {age})
        port = ast.parse((API_ROOT / age).read_text(encoding="utf-8"))
        moves = [
            (function.name, ast.unparse(node))
            for function in ast.walk(port)
            if isinstance(function, ast.FunctionDef)
            for node in ast.walk(function)
            if isinstance(node, ast.Assign | ast.AugAssign) and "version" in ast.unparse(node)
            if ast.unparse(node).startswith("row.version")
        ]
        self.assertEqual(moves, [("transition", "row.version += 1")])
        model = next(
            node
            for node in ast.parse(
                (API_ROOT / "glow_persistence" / "models.py").read_text(encoding="utf-8")
            ).body
            if isinstance(node, ast.ClassDef) and node.name == "Record"
        )
        self.assertIn("version = models.PositiveBigIntegerField(default=1,", ast.unparse(model))


class PatternTests(unittest.TestCase):
    """D6: a return is a change to a value left within the review's days, and the pattern is two of
    them in one field."""

    RUN = """
def marks(steps, *, limits=None, field="orientation"):
    five = {f: {"changes": 5, "days": 30} for f in LIMITS["fields"]}
    limits = limits or {**LIMITS, "fields": five}
    who, before = uuid4(), len(table.rows)
    for days, value in steps:
        assert choose(who, field, [value], START + days * DAY, limits=limits) == "saved", days
    return [[row["returned"], row["marked"]] for row in table.rows[before:]]
"""

    def test_two_returns_within_the_reviews_days_mark_one_row(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + self.RUN
                + """
print(json.dumps({
    "back and forth": marks([(0, "a"), (1, "b"), (2, "a"), (3, "b")]),
    "round three values": marks([(0, "a"), (1, "b"), (2, "c"), (3, "a"), (4, "b")]),
    "one change and its return": marks([(0, "a"), (1, "b"), (2, "a")]),
    "one change": marks([(0, "a"), (1, "b")]),
    "never back": marks([(0, "a"), (1, "b"), (2, "c"), (3, "d")]),
    "it goes on": marks([(0, "a"), (1, "b"), (2, "a"), (3, "b"), (4, "a"), (5, "c")]),
    "by way of not stated": marks([(0, "a"), (1, "not-stated"), (2, "a"), (3, "not-stated")]),
}))
"""
            )
        )
        change, back, mark = [False, False], [True, False], [True, True]
        self.assertEqual(seen["back and forth"], [change, back, mark])
        self.assertEqual(seen["round three values"], [change, change, back, mark])
        self.assertEqual(seen["one change and its return"], [change, back])
        self.assertEqual(seen["one change"], [change])
        self.assertEqual(seen["never back"], [change] * 3)
        # Every return at or past the pattern is marked, not only the one that first completes it.
        self.assertEqual(seen["it goes on"], [change, back, mark, mark, change])
        self.assertEqual(seen["by way of not stated"], [change, back, mark])

    def test_a_value_left_longer_ago_is_no_return_though_nothing_was_swept(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + self.RUN
                + """
print(json.dumps({
    # "a" was left on day 1, so day 91 is 90 days on: no longer within them.
    "at 90 days": marks([(0, "a"), (1, "b"), (91, "a")]),
    "just before": marks([(0, "a"), (1, "b"), (91 - 1e-6, "a")]),
    # The first return is older than 90 days at the second, so the two are no pattern.
    "returns far apart": marks([(0, "a"), (1, "b"), (2, "a"), (60, "c"), (92.5, "a")]),
    "returns near enough": marks([(0, "a"), (1, "b"), (2, "a"), (60, "c"), (91.5, "a")]),
}))
"""
            )
        )
        change, back, mark = [False, False], [True, False], [True, True]
        self.assertEqual(seen["at 90 days"], [change, change])
        self.assertEqual(seen["just before"], [change, back])
        self.assertEqual(seen["returns far apart"], [change, back, change, back])
        self.assertEqual(seen["returns near enough"], [change, back, change, mark])

    def test_a_lift_hides_no_return_and_a_withdrawal_hides_only_the_values(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
def run(between, field="orientation"):
    who, before = uuid4(), len(table.rows)
    choose(who, field, ["a"], START)
    choose(who, field, ["b"], START + DAY)
    choose(who, field, ["a"], START + 2 * DAY)
    kept = between(who)
    after = choose(who, field, ["b"], START + 40 * DAY)
    rows = table.rows[before:]
    return [after, [[row["returned"], row["marked"]] for row in rows], kept]

def lift(who):
    table.filter(account_id=who, field="orientation").update(counts=False)

def withdraw(who):
    cl.forget_values_left(who)
    mine = table.filter(account_id=who)
    return [[row["left_digest"] is None, row["counts"], row["returned"]] for row in mine]

print(json.dumps({"neither": run(lambda who: None), "lift": run(lift), "withdrawal": run(withdraw),
                  "gender": run(withdraw, "gender")}))
"""
            )
        )
        change, back, mark = [False, False], [True, False], [True, True]
        self.assertEqual(seen["neither"], ["saved", [change, back, mark], None])
        self.assertEqual(seen["lift"], ["saved", [change, back, mark], None])
        # D5: the digests go; the times, what counts and what was a return stay. So the return
        # after the withdrawal is not seen, and its change still counts.
        self.assertEqual(
            seen["withdrawal"],
            ["saved", [change, back, change], [[True, True, False], [True, True, True]]],
        )
        # Only the consent's own two fields: gender's digests are not its to erase.
        self.assertEqual(
            seen["gender"],
            ["saved", [change, back, mark], [[False, True, False], [False, True, True]]],
        )


# ``staff.lift_change_limit``'s transaction, on the same stand-in: what it locked, read and audited.
LIFT = (
    TABLE
    + """
from glow_profiles import staff
from glow_profiles.tx import Result

audits, order = [], []
ages = {}

def run(body, probe=None):
    try:
        return body(SimpleNamespace(probe=None))
    except Refused as refused:
        return Result("refused", refused.code, refused.reason)

def read_shared(tx, names):
    order.append(list(names))
    return {name: SimpleNamespace(content=LIMITS) for name in names}

class Audits:
    def filter(self, **where):
        return SimpleNamespace(exists=lambda: any(
            row["request_id"] == where["request_id"] for row in audits))
    def create(self, **given):
        audits.append(given)
        return SimpleNamespace(id=uuid4())

class Ages:
    def filter(self, account_id):
        state = ages.get(account_id)
        return SimpleNamespace(first=lambda: state and SimpleNamespace(state=state))

clock = [START]
for name, stand_in in (
    ("run", run), ("lock_account", lambda tx, account: order.append("account")),
    ("signal", lambda probe, name: None), ("clock", lambda tx: clock[0]),
    ("StaffAudit", SimpleNamespace(objects=Audits())),
    ("AccountAgeState", SimpleNamespace(objects=Ages())),
):
    mock.patch.object(staff, name, stand_in).start()
mock.patch.object(staff.settings_store, "read_shared", read_shared).start()

def lift(account, field, *, subject="staff:support-1", request=None, **given):
    found = staff.lift_change_limit(
        account, field, staff_subject=subject, request_id=request or uuid4(), **given)
    return [found.outcome, found.code, found.reason]
"""
)


class LiftTests(unittest.TestCase):
    """D7: support lifts a limit at a member's request."""

    def test_a_lift_frees_the_field_it_names_and_no_other(self) -> None:
        seen = last_json(
            under_profile_settings(
                LIFT
                + """
who, other = uuid4(), uuid4()
for days, value in ((0, "a"), (1, "b"), (2, "a"), (33, "b"), (34, "a")):
    for account, field in ((who, "gender"), (who, "orientation"), (other, "gender")):
        choose(account, field, [value], START + days * DAY)
clock[0] = START + 35 * DAY
kept = [dict(row) for row in table.rows]
request = uuid4()
found = {"marked": [row["marked"] for row in table.filter(account_id=who, field="gender")]}
found |= {"first": lift(who, "gender", request=request), "order": list(order)}
found["left"] = [left(account, field, clock[0])[0]
                 for account, field in ((who, "gender"), (who, "orientation"), (other, "gender"))]
found["again"] = lift(who, "gender", request=request)
# Only whether a row counts changed: its time, its digest, its return and its mark did not.
found["changed"] = sorted({key for old, new in zip(kept, table.rows) for key in new
                           if old[key] != new[key]})
found["saved"] = choose(who, "gender", ["c"], clock[0])
# The same request again, now that a new change counts: its one audit row is written already.
found["reused"] = lift(who, "gender", request=request)
found["audits"] = [{k: str(v) if isinstance(v, UUID) else v for k, v in row.items()}
                   for row in audits]
found["who"], found["request"] = str(who), str(request)
print(json.dumps(found))
"""
            )
        )
        # It starts from marked rows, so that a lift which cleared a mark would show (F7).
        self.assertEqual(seen["marked"], [False, False, True, True])
        self.assertEqual(seen["first"], ["applied", "", ""])
        self.assertEqual(seen["order"], ["account", ["profile.change_limits"]])
        self.assertEqual(seen["left"], [2, 0, 0])
        self.assertEqual(seen["again"], ["no_change", "", ""])
        self.assertEqual(seen["changed"], ["counts"])
        self.assertEqual(seen["saved"], "saved")
        self.assertEqual(seen["reused"], ["refused", "idempotency_conflict", "request_id_used"])
        self.assertEqual(
            seen["audits"],
            [
                {
                    "staff_subject": "staff:support-1",
                    "scope": "support",
                    "action": "lift_change_limit",
                    "object_type": "change_limit.gender",
                    "object_id": seen["who"],
                    "reason_code": "member_request",
                    "request_id": seen["request"],
                    "before_version": None,
                    "after_version": None,
                }
            ],
        )

    def test_with_none_that_counts_now_nothing_is_written(self) -> None:
        seen = last_json(
            under_profile_settings(
                LIFT
                + """
who, dated = uuid4(), uuid4()
ages[who] = ages[dated] = "self_declared_adult"
found = {"never": [lift(who, "gender"), lift(who, "birth_date", reason="Asked for")]}
choose(who, "gender", ["a"], START)
choose(who, "gender", ["b"], START + DAY)
before = [dict(row) for row in table.rows]
clock[0] = START + 31 * DAY
found["past the window"] = lift(who, "gender")
found["written"] = [len(audits), before != table.rows]
clock[0] = START + 31 * DAY - timedelta(seconds=1)
found["just within it"] = lift(who, "gender")
print(json.dumps(found))
"""
            )
        )
        self.assertEqual(seen["never"], [["no_change", "", ""]] * 2)
        self.assertEqual(seen["past the window"], ["no_change", "", ""])
        self.assertEqual(seen["written"], [0, False])
        self.assertEqual(seen["just within it"], ["applied", "", ""])

    def test_a_birth_dates_lift_needs_a_reason_and_a_date_held(self) -> None:
        seen = last_json(
            under_profile_settings(
                LIFT
                + """
who, minor, nobody = uuid4(), uuid4(), uuid4()
ages[who], ages[minor] = "self_declared_adult", "unknown"
dated, undated = SimpleNamespace(birth_date=date(1990, 1, 1)), SimpleNamespace(birth_date=None)
for account in (who, minor):
    table.create(account_id=account, field="birth_date", changed_at=START)
found = {
    "no reason": lift(who, "birth_date"),
    "a blank one": lift(who, "birth_date", reason=" "),
    "unknown": lift(minor, "birth_date", reason="Asked for"),
    "no row": lift(nobody, "birth_date", reason="Asked for"),
    "left": [cl.corrections_left(account, held, LIMITS)
             for account, held in ((who, dated), (minor, undated))],
    "a reason": lift(who, "birth_date", reason="Typed the wrong year"),
}
found["then"] = [cl.corrections_left(account, held, LIMITS)
                 for account, held in ((who, dated), (minor, undated))]
found["audits"] = [[row["object_type"], row["reason_code"]] for row in audits]
print(json.dumps(found))
"""
            )
        )
        for case in ("no reason", "a blank one"):
            self.assertEqual(seen[case], ["refused", "invalid_request", "reason"])
        for case in ("unknown", "no row"):
            self.assertEqual(seen[case], ["refused", "state_conflict", "age_state_unknown"])
        self.assertEqual(seen["left"], [0, 0])
        self.assertEqual(seen["a reason"], ["applied", "", ""])
        # Only the adult's account got its correction back.
        self.assertEqual(seen["then"], [1, 0])
        self.assertEqual(seen["audits"], [["change_limit.birth_date", "Typed the wrong year"]])

    def test_what_a_lift_refuses_before_it_reads_anything(self) -> None:
        seen = last_json(
            under_profile_settings(
                LIFT
                + """
who = uuid4()
found = {
    "looking for": lift(who, "looking_for"),
    "no such field": lift(who, "area"),
    "a reason for a field": lift(who, "orientation", reason="A reason"),
    "a member": lift(who, "gender", subject="member:1"),
    "the system": lift(who, "gender", subject="system:launch-default"),
    "a member, the date": lift(who, "birth_date", subject="member:1", reason="A reason"),
}
page = lambda **given: staff.marked_changes(**given)
found["page"] = [[answer.outcome, answer.code, answer.reason] for answer in (
    page(staff_subject="member:1"), page(staff_subject="system:x"),
    page(staff_subject="staff:trust-1", limit=0), page(staff_subject="staff:trust-1", limit=101))]
print(json.dumps({"found": found, "touched": order + audits}))
"""
            )
        )
        found = seen["found"]
        for case in ("looking for", "no such field"):
            self.assertEqual(found[case], ["refused", "invalid_request", "unknown_limit"])
        # OD-64 asks the member no justification, so none is taken from staff either.
        self.assertEqual(
            found["a reason for a field"], ["refused", "invalid_request", "reason_not_taken"]
        )
        for case in ("a member", "the system", "a member, the date"):
            self.assertEqual(found[case], ["refused", "invalid_request", "staff_subject"])
        self.assertEqual(
            found["page"],
            [["refused", "invalid_request", "staff_subject"]] * 2
            + [["refused", "invalid_request", "page_limit"]] * 2,
        )
        self.assertEqual(seen["touched"], [])

    def test_the_staff_read_names_no_digest_and_writes_nothing(self) -> None:
        # D6: the account, the field and the time. The page itself is the profile suite's.
        read = next(
            node
            for node in modules()["staff.py"].body
            if isinstance(node, ast.FunctionDef) and node.name == "marked_changes"
        )
        (names,) = [
            node.args
            for node in ast.walk(read)
            if isinstance(node, ast.Call)
            and isinstance(node.func, ast.Attribute)
            and node.func.attr == "values_list"
        ]
        self.assertEqual(
            [ast.literal_eval(name) for name in names], ["account_id", "field", "changed_at", "id"]
        )
        source = ast.unparse(modules()["staff.py"])
        for word in ("left_digest", ".digest("):
            self.assertNotIn(word, source)
        called = {
            node.func.attr
            for node in ast.walk(read)
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute)
        }
        self.assertEqual(called, {"filter", "order_by", "values_list"})


class DigestTests(unittest.TestCase):
    """D6: a keyed digest of a set, by account and field."""

    def test_a_stored_digest_answers_one_question_for_one_member_and_field(self) -> None:
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
import hashlib, itertools
from django.conf import settings
from django.utils.crypto import salted_hmac

who, other = UUID(int=1), UUID(int=2)
stored = cl.digest(who, "orientation", ["a", "b"])
salt = f"glow_profiles.change_limits.{who}.orientation"
text = '["a","b"]'
print(json.dumps({
    "hex": len(stored) == 64 and set(stored) <= set("0123456789abcdef"),
    "order": stored == cl.digest(who, "orientation", ["b", "a"]),
    "as the idempotency digests": stored == salted_hmac(
        salt, text, secret=settings.SECRET_KEY, algorithm="sha256").hexdigest(),
    "another key": stored == salted_hmac(
        salt, text, secret="synthetic-other-key-not-a-secret", algorithm="sha256").hexdigest(),
    "no key": stored in {hashlib.sha256(form.encode()).hexdigest()
                         for form in (text, salt + text, "a", "a,b", "ab")},
    "another member": stored == cl.digest(other, "orientation", ["a", "b"]),
    "another field": stored == cl.digest(who, "relationship_status", ["a", "b"]),
    "another set": stored in {cl.digest(who, "orientation", v) for v in (["a"], ["b"], ["ab"])},
}))
"""
            )
        )
        for same in ("hex", "order", "as the idempotency digests"):
            with self.subTest(same=same):
                self.assertIs(seen[same], True)
        for differs in ("another key", "no key", "another member", "another field", "another set"):
            with self.subTest(differs=differs):
                self.assertIs(seen[differs], False)


class ReadTests(unittest.TestCase):
    """D4 and acceptance check 12: what the read says is what the next command meets."""

    def test_the_read_and_the_writer_agree_at_every_step(self) -> None:
        # 400 saves of one field at random times, by six members, under settings and lists that
        # change between them. Before each, the read says how many are left; the save of another
        # set then passes exactly when that is not 0. Refused, it passes at the time the read gave
        # and not a moment before.
        seen = last_json(
            under_profile_settings(
                TABLE
                + """
import random
rng = random.Random(20261224)
moment = timedelta(microseconds=1)
members = [uuid4() for _ in range(6)]
at, tally, wrong = START, {"passed": 0, "refused": 0, "forced": 0, "one left": 0}, []
for step in range(400):
    at += timedelta(seconds=rng.randrange(1, 4 * 86400))
    who = rng.choice(members)
    limits = {**LIMITS, "fields": {**LIMITS["fields"], "gender": {
        "changes": rng.choice((1, 2, 2, 2, 5)), "days": rng.choice((30, 30, 45, 365))}}}
    now = held.get((who, "gender"))
    gone = now if now and rng.random() < 0.15 else []
    listed = current("gender", *(v for v in "abcd" if v not in gone), retired=tuple(gone))
    other = [rng.choice([v for v in "abcd" if [v] != now and v not in gone])]
    said = cl.field_left(who, "gender", now, listed, limits, at)
    if (said.changes == 0) is (said.next_at is None):
        wrong.append([step, "a time exactly when none is left"])
    rows = len(table.rows)
    ended = choose(who, "gender", other, at, listed=listed, limits=limits)
    if (ended == "saved") is (said.changes == 0):
        wrong.append([step, "the save met something else"])
    added = len(table.rows) - rows
    if added != (0 if ended != "saved" or now is None or gone else 1):
        wrong.append([step, "the rows"])
    if ended == "saved":
        tally["passed"] += 1
        tally["forced"] += bool(gone)
        tally["one left"] += said.changes == 1 and not gone
        continue
    tally["refused"] += 1
    early = cl.field_left(who, "gender", now, listed, limits, said.next_at - moment)
    then = cl.field_left(who, "gender", now, listed, limits, said.next_at)
    if early.changes != 0 or then.changes < 1:
        wrong.append([step, "the time given"])
print(json.dumps({"wrong": wrong, "tally": tally}))
"""
            )
        )
        self.assertEqual(seen["wrong"], [])
        # Every branch was met, so the agreement is about something.
        self.assertGreater(min(seen["tally"].values()), 20, seen["tally"])

    def test_the_read_asks_the_writers_function_for_its_own_account_alone(self) -> None:
        operations = modules()["operations.py"]
        functions = {n.name: n for n in operations.body if isinstance(n, ast.FunctionDef)}
        projection = functions["_limits_projection"]
        asked = [
            ast.unparse(node)
            for node in ast.walk(projection)
            if isinstance(node, ast.Call) and "change_limits." in ast.unparse(node.func)
        ]
        (field,) = [text for text in asked if text.startswith("change_limits.field_left(")]
        self.assertTrue(field.startswith("change_limits.field_left(account_id, field, "), field)
        self.assertEqual(
            set(asked) - {field}, {"change_limits.corrections_left(account_id, age, limits)"}
        )
        # With the account's own age state, which says whether a date is held (DM-120).
        self.assertIn(
            "age = AccountAgeState.objects.filter(account_id=account_id).first()",
            [ast.unparse(statement) for statement in projection.body],
        )
        correcting = next(
            node
            for node in modules()["change_limits.py"].body
            if isinstance(node, ast.FunctionDef) and node.name == "count_correction"
        )
        self.assertIn("corrections_left(account_id, age, limits) == 0", ast.unparse(correcting))
        counting = next(
            node
            for node in modules()["change_limits.py"].body
            if isinstance(node, ast.FunctionDef) and node.name == "count_change"
        )
        self.assertIn(
            "field_left(account_id, field, held, current, limits, now)", ast.unparse(counting)
        )
        # The account is the actor's, which the route takes from the sign-in, and the read has no
        # object of another's to name: the view gives no ID.
        read = ast.unparse(functions["read"])
        self.assertIn("_limits_projection(account_id, catalog, limits, clock(tx))", read)
        view = next(
            node
            for node in modules()["views.py"].body
            if isinstance(node, ast.ClassDef) and node.name == "ChangeLimitsView"
        )
        self.assertEqual([ast.unparse(node) for node in view.body[1:]], ["reads = 'change_limits'"])

    def test_the_reads_pointers_are_taken_in_one_call(self) -> None:
        # D3: with the catalog's, in a call of its own; no other read takes the limits' pointer.
        read = next(
            node
            for node in modules()["operations.py"].body
            if isinstance(node, ast.FunctionDef) and node.name == "read"
        )
        calls = [
            ast.unparse(node)
            for node in ast.walk(read)
            if isinstance(node, ast.Call)
            and "CHANGE_LIMITS" in ast.unparse(node)
            and ast.unparse(node.func) == "settings_store.read_shared"
        ]
        self.assertEqual(
            calls, ["settings_store.read_shared(tx, [*ps.CATALOG_SETTINGS, ps.CHANGE_LIMITS])"]
        )


# -- the writers (D3, D5): where each asks, and what it holds -----------------------------------

# Each writer, with its call of the limit.
WRITERS = {
    "set_field": "change_limits.count_change",
    "adult_check": "change_limits.count_correction",
    "save_birth_input": "change_limits.count_correction",
}
# What writes, in the three writers' bodies.
WRITES = (
    ".create(",
    ".save(",
    ".update(",
    ".delete(",
    "events.emit(",
    "idempotency.store(",
    "recompute.recompute(",
    "_age_transition(",
    "_mapping_to_pending(",
    "_invalidate_birth_input(",
    "_bump_eligibility(",
)


def _function(name: str) -> ast.FunctionDef:
    return next(
        node
        for node in modules()["operations.py"].body
        if isinstance(node, ast.FunctionDef) and node.name == name
    )


def _body(name: str) -> ast.FunctionDef:
    return next(
        node
        for node in _function(name).body
        if isinstance(node, ast.FunctionDef) and node.name == "body"
    )


class WriterTests(unittest.TestCase):
    def test_each_writer_asks_after_its_own_checks_and_before_its_first_write(self) -> None:
        for name, call in WRITERS.items():
            with self.subTest(writer=name):
                statements = [ast.unparse(statement) for statement in _body(name).body]
                (asked,) = [i for i, text in enumerate(statements) if text.startswith(call)]
                # Under the account row's lock, the transaction's first statement.
                self.assertEqual(statements[0], "lock_account(tx, account_id)")
                before, after = statements[:asked], statements[asked + 1 :]
                self.assertTrue(any("idempotency.decide(" in text for text in before))
                self.assertTrue(any("stale_version" in text for text in before))
                # No check of its own follows, so the limit refuses only what would be done.
                self.assertFalse([text for text in after if "raise Refused(" in text])
                # Nothing is written before it, but on a way out that ends the command there: a
                # date under 18's reset, and the date already held.
                for text in before:
                    if any(write in text for write in WRITES):
                        self.assertTrue(text.startswith("if "), text)
                        self.assertRegex(text.splitlines()[-1], r"^\s+(return|raise) ")

    def test_a_date_under_18_is_judged_before_the_limit(self) -> None:
        # D1 (DM-55): the limit never keeps a failing date from its reset, and neither does its
        # setting, missing or broken: it is read once the date is judged, and a replay answered.
        for name in ("adult_check", "save_birth_input"):
            with self.subTest(writer=name):
                statements = [ast.unparse(statement) for statement in _body(name).body]
                (replay,) = [i for i, t in enumerate(statements) if "'replayed'" in t]
                (reset,) = [i for i, t in enumerate(statements) if "_reset_failing_date(" in t]
                (read,) = [i for i, t in enumerate(statements) if "ps.CHANGE_LIMITS]" in t][:1]
                (asked,) = [i for i, t in enumerate(statements) if t.startswith(WRITERS[name])]
                self.assertLess(replay, reset)
                self.assertLess(reset, read)
                self.assertLess(read, asked)
                self.assertTrue(statements[read].startswith("found = settings_store.read_shared("))

    def test_the_limits_pointer_is_in_each_writers_one_first_read(self) -> None:
        # D3 (D19): with the recompute's consent.onboarding, so no pointer is locked out of order.
        for name in WRITERS:
            with self.subTest(writer=name):
                reads = [
                    ast.unparse(node)
                    for node in ast.walk(_body(name))
                    if isinstance(node, ast.Call)
                    and ast.unparse(node.func)
                    in {"settings_store.read_shared", "_catalog_and_sensitive_consent"}
                ]
                self.assertEqual(len(reads), 1)
                self.assertIn("ps.ONBOARDING_CONSENT", reads[0])
                self.assertIn("ps.CHANGE_LIMITS", reads[0])
        # No other command reads them, and "show me" sets are none of the limits' business.
        holding = {
            node.name
            for node in modules()["operations.py"].body
            if isinstance(node, ast.FunctionDef) and "ps.CHANGE_LIMITS" in ast.unparse(node)
        }
        self.assertEqual(holding - {"read"}, set(WRITERS))

    def test_the_withdrawal_erases_and_never_asks(self) -> None:
        # D5: always allowed, never counted and never refused.
        withdrawal = ast.unparse(_function("_withdraw_sensitive_data"))
        self.assertIn("change_limits.forget_values_left(account_id)", withdrawal)
        whole = withdrawal + ast.unparse(_function("decide_sensitive_consent"))
        self.assertNotIn("change_limits.count_", whole)
        self.assertNotIn("CHANGE_LIMITS", whole)

    def test_the_module_takes_no_lock_and_nothing_else_writes_the_table(self) -> None:
        source = ast.unparse(modules()["change_limits.py"])
        self.assertNotIn("select_for_update", source)
        self.assertNotIn("FOR UPDATE", source)
        naming = {name for name, tree in modules().items() if "ProfileChange" in ast.unparse(tree)}
        self.assertLessEqual({"change_limits.py"}, naming)
        for name in naming - {"change_limits.py"}:
            with self.subTest(module=name):
                text = ast.unparse(modules()[name])
                for write in ("ProfileChange.objects.create", "ProfileChange("):
                    self.assertNotIn(write, text)

    def test_the_rows_hold_nothing_but_what_d6_names(self) -> None:
        creates = sorted(
            (
                node
                for node in ast.walk(modules()["change_limits.py"])
                if isinstance(node, ast.Call)
                and ast.unparse(node.func) == "ProfileChange.objects.create"
            ),
            key=lambda node: node.lineno,
        )
        self.assertEqual(
            [sorted(str(keyword.arg) for keyword in node.keywords) for node in creates],
            [
                ["account_id", "changed_at", "field", "left_digest", "marked", "returned"],
                ["account_id", "changed_at", "field"],
            ],
        )
        given = {str(k.arg): ast.unparse(k.value) for k in creates[0].keywords}
        self.assertEqual(given["left_digest"], "digest(account_id, field, held)")


class RefusalTests(unittest.TestCase):
    """D3's answer (DM-119)."""

    def test_the_answer_is_429_not_retryable_with_no_retry_after(self) -> None:
        seen = last_json(
            under_profile_settings(
                """
import json, logging
from uuid import uuid4
from rest_framework.test import APIRequestFactory, force_authenticate
from glow_identity.authentication import Actor
from glow_profiles import change_limits as cl, views
from glow_profiles.tx import RATE_LIMITED, Result

records = []

class Capture(logging.Handler):
    def emit(self, record):
        records.append(record.getMessage())

logging.getLogger("glow_profiles.views").addHandler(Capture())
logging.getLogger("glow_profiles.views").setLevel(logging.INFO)

class Signed:
    is_authenticated = True

found = {}
for reason in (cl.GENDER_LIMIT, cl.ORIENTATION_LIMIT, cl.RELATIONSHIP_STATUS_LIMIT,
               cl.BIRTH_DATE_LIMIT):
    class Refusing(views.FieldsView):
        command = staticmethod(lambda account, intent: Result("refused", RATE_LIMITED, reason))
    body = {"operation": "profile_field", "policy_version": "catalog.1", "field": "gender",
            "meta": {"idempotency_key": "limit-key", "expected_version": 1},
            "value_ids": ["fixture-value"], "own_words": None, "shown": False}
    request = APIRequestFactory().post("/x", data=json.dumps(body), content_type="application/json")
    force_authenticate(request, user=Signed(),
                       token=Actor(uuid4(), 1, "active", uuid4(), "valid"))
    response = Refusing.as_view()(request)
    response.render()
    found[reason] = [response.status_code, json.loads(response.content),
                     "Retry-After" in response, response["Cache-Control"]]
print(json.dumps({"found": found, "records": records}))
"""
            )
        )
        self.assertEqual(
            list(seen["found"]), [f"change_limit:{field}" for field in (*LIMITED, "birth_date")]
        )
        for reason, (status, body, retry_after, cache) in seen["found"].items():
            with self.subTest(reason=reason):
                self.assertEqual((status, retry_after, cache), (429, False, "no-store"))
                self.assertTrue(runtime().valid("production", "Error", body))
                self.assertEqual((body["code"], body["retryable"]), ("rate_limited", False))
        # A log line names the limit and nothing of the member or the request.
        self.assertEqual(
            seen["records"], [f"profile route refused: {reason}" for reason in seen["found"]]
        )

    def test_the_one_code_is_the_profile_slices_limit_alone(self) -> None:
        # No other refusal of the profile operations uses it but SV3-P's limit of its own.
        raising: dict[str, Any] = {}
        for name, tree in modules().items():
            codes = {
                node.lineno: ast.unparse(node.args[1])
                for node in ast.walk(tree)
                if isinstance(node, ast.Call)
                and ast.unparse(node.func) == "Refused"
                and ast.unparse(node.args[0]) == "RATE_LIMITED"
            }
            if codes:
                raising[name] = [codes[line] for line in sorted(codes)]
        self.assertEqual(
            raising,
            {
                "change_limits.py": [
                    "GENDER_LIMIT",
                    "ORIENTATION_LIMIT",
                    "RELATIONSHIP_STATUS_LIMIT",
                    "BIRTH_DATE_LIMIT",
                ],
                # SV3-P (its brief's D7): the day's limit on the discovery priorities, the one
                # other refusal of this code.
                "operations.py": ["PRIORITIES_LIMIT"],
            },
        )


if __name__ == "__main__":
    unittest.main()
