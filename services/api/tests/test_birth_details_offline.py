"""SV2-L2 (its brief's D1 to D3; OD-103; DM-124): the limit on birth details, with no database.

The two writers, ``operations.adult_check`` and ``operations.save_birth_input``, run whole here on
rows in memory: their own statements, in their own order, with a stand-in for each table, the
settings, the clock and the outbox (``ROWS``). So D1's table is held cell by cell, at both writers
where a cell reaches both, and so is what a refused or an unchanged save leaves: nothing.

- **The table:** each state of the details held, by what is given: the same six, others on the date
  held, and another date at each writer.
- **The six:** each alone, compared as stored, and held to what the chart's port is sent.
- **The bound** (D5): every order of the member's own commands and the port's answers.

The same through the routes, with PostgreSQL and two commands at once, is the profile and composed
suites' (``proofs/postgres-ordering``). Each check here runs in a fresh process under
``tests.profiles_offline_settings``, as ``test_change_limits_offline`` does.
"""

from __future__ import annotations

import ast
import unittest
from typing import Any

from tests.test_change_limits_offline import TABLE, _body
from tests.test_profiles_offline import last_json, under_profile_settings

STATES = ("pending", "resolved", "missing", "unavailable", "ambiguous", "unsupported")
REFUSED = ["refused", "rate_limited", "change_limit:birth_date"]

# Both writers whole, on rows in memory. ``do`` runs one command and gives its outcome; ``world``
# is everything it could have written. ``save_with`` and ``check_with`` are the member's commands,
# with the version each record has now, so that nothing but the rule under test refuses one.
ROWS = (
    TABLE
    + """
import copy, logging
from glow_profiles import operations as ops
from glow_profiles.tx import Result

MINOR = "2012-01-01"

class Row(SimpleNamespace):
    def save(self, update_fields=None):
        world["writes"] += 1
    def refresh_from_db(self):
        pass

class Stored:
    '''One model's rows, with the calls the two writers make.'''
    def __init__(self, name):
        self.name = name
    def select_for_update(self):
        return self
    def filter(self, account_id):
        return self
    def order_by(self, field):
        assert field == "-version"
        return self
    def first(self):
        return world[self.name][-1] if world[self.name] else None
    def get(self, account_id):
        return self.first()
    def create(self, **given):
        given.pop("account_id")
        row = Row(id=len(world[self.name]) + 1, **given)
        world[self.name].append(row)
        world["writes"] += 1
        return row

class Settings:
    broken = False
    corrections = 1

def read_shared(tx, names):
    if Settings.broken:
        raise Refused("policy_unresolved", "setting_version_missing")
    content = {**LIMITS, "birth_date": {"corrections": Settings.corrections}}
    return {name: SimpleNamespace(content=content, policy_version="consent.v1") for name in names}

def transition(self, change):
    age = world["age"][-1]
    age.state, age.birth_date = change.state.value, change.birth_date
    age.version += 1
    world["eligibility"] += 1
    return "applied"

def run(body, probe=None):
    '''As ``tx.run``: a refusal that is raised rolls everything back.'''
    global world
    before = copy.deepcopy(world)
    try:
        return body(SimpleNamespace(probe=None))
    except Refused as refused:
        world = before
        table.rows = world["changes"]
        return Result("refused", refused.code, refused.reason)

def decide(actor, operation, key, digest, now):
    kept = world["keys"].get((operation, key))
    if kept is not None and kept[0] != digest:
        raise Refused("idempotency_conflict", "idempotency_conflict")
    return ops.idempotency.NEW if kept is None else kept

def keep(actor, operation, key, digest, *, result_ref, result_version, now):
    world["keys"][(operation, key)] = [digest, result_ref, result_version]

def bump(account_id):
    world["eligibility"] += 1

def emit(tx, name, **given):
    world["events"].append([name, *(str(value) for value in given.values())])

def recomputed(tx, account_id, now, **given):
    world["recomputes"] += 1

def fresh():
    '''An account as sign-up leaves it, with its onboarding consent accepted.'''
    global world
    world = {"age": [Row(id=1, version=1, state="unknown", birth_date=None)], "birth": [],
             "mapping": [], "changes": [], "keys": {}, "events": [], "eligibility": 0, "writes": 0,
             "recomputes": 0}
    table.rows = world["changes"]

for name, stand_in in (
    ("run", run), ("lock_account", lambda tx, account: None), ("_profile", lambda account: None),
    ("signal", lambda probe, name: None), ("clock", lambda tx: START), ("_bump_eligibility", bump),
    ("AccountAgeState", SimpleNamespace(objects=Stored("age"))),
    ("BirthInput", SimpleNamespace(objects=Stored("birth"))),
    ("EngineIdentity", SimpleNamespace(objects=Stored("mapping"))),
):
    mock.patch.object(ops, name, stand_in).start()
mock.patch.object(ops.settings_store, "read_shared", read_shared).start()
mock.patch.object(ops.idempotency, "decide", decide).start()
mock.patch.object(ops.idempotency, "store", keep).start()
mock.patch.object(ops.events, "emit", emit).start()
mock.patch.object(ops.recompute, "recompute", recomputed).start()
mock.patch.object(ops.requirements, "onboarding_current", lambda account, version: True).start()
mock.patch.object(ops.requirements, "latest_decision",
                  lambda account, purpose: SimpleNamespace(policy_version="consent.v1")).start()
mock.patch.object(ops.OrmAgeAssurance, "transition", transition).start()

WHO = UUID(int=1)
keys = iter(range(1, 10_000_000))
FIRST = {"birth_date": "1990-01-02", "local_time": "04:13:27", "time_precision": "known",
         "place_label": "Synthetic Place", "timezone_name": "Etc/UTC",
         "timezone_provenance": "entered"}
# Another value of each of the six, alone.
OTHER = {"birth_date": "1991-03-04", "local_time": "05:16:28", "time_precision": "approximate",
         "place_label": "Another Place", "timezone_name": "Etc/GMT",
         "timezone_provenance": "looked up"}

logged = []

class Capture(logging.Handler):
    def emit(self, record):
        logged.append(record.getMessage() + repr(record.args))

logging.getLogger().addHandler(Capture())
logging.getLogger().setLevel(logging.DEBUG)

def told(result):
    return [result.outcome, result.code, result.reason] if result.code else [result.outcome]

def birth_intent(details, ahead=0):
    held = world["birth"][-1].version if world["birth"] else 0
    return {"operation": "birth_input", "input": dict(details),
            "meta": {"idempotency_key": f"k{next(keys)}", "expected_version": held + ahead}}

def save_with(**changed):
    return ops.save_birth_input(WHO, birth_intent({**FIRST, **changed}))

def check_with(born, ahead=0):
    return ops.adult_check(WHO, {
        "operation": "adult_check", "birth_date": born,
        "meta": {"idempotency_key": f"k{next(keys)}",
                 "expected_version": world["age"][-1].version + ahead}})

def corrections():
    return cl.corrections_left(WHO, world["age"][-1],
                               {"birth_date": {"corrections": Settings.corrections}})

def answered(state):
    '''HARNESS WRITE: the state of the details held, and the mapping a resolved chart has.'''
    world["birth"][-1].state = state
    if state == "resolved":
        if not world["mapping"]:
            world["mapping"].append(Row(id=1, version=0))
        mapping = world["mapping"][0]
        mapping.version += 1
        mapping.state, mapping.birth_input = "resolved", world["birth"][-1]
        mapping.birth_input_id = world["birth"][-1].id
        mapping.engine_reference = "fixture:reference"

def used(count):
    '''HARNESS WRITE: corrections counted already.'''
    for _ in range(count):
        table.create(account_id=WHO, field="birth_date", changed_at=START)

def counted():
    return sum(row["counts"] for row in world["changes"])

def held_in(state):
    '''An adult's account whose details are ``FIRST``, in one state, with nothing counted.'''
    fresh()
    assert told(check_with(FIRST["birth_date"])) == ["applied"]
    assert told(save_with()) == ["applied"]
    answered(state)

def everything():
    '''All that a command could write, but its key's own record.'''
    return json.dumps({name: rows for name, rows in world.items()
                       if name not in ("keys", "writes", "recomputes")}, default=lambda row: (
        vars(row) if isinstance(row, Row) else str(row)), sort_keys=True)

def do(command):
    '''One command: how it ended, the revisions and corrections it added, and whether it changed
    anything at all beside its key.'''
    was, revisions, corrected = everything(), len(world["birth"]), counted()
    result = command()
    return [told(result), len(world["birth"]) - revisions, counted() - corrected,
            everything() != was]
"""
)


def seen(code: str) -> Any:
    return last_json(under_profile_settings(ROWS + code))


class TableTests(unittest.TestCase):
    """D1's table, cell by cell, at both writers where the cell reaches both."""

    def test_each_cell_with_one_correction_left_and_with_none(self) -> None:
        found = seen(
            """
cells = {
    "the same": lambda: save_with(),
    "others": lambda: save_with(local_time="05:16:28"),
    "another date": lambda: save_with(birth_date="1991-03-04"),
    "another date, and others": lambda: save_with(birth_date="1991-03-04", place_label="Else"),
    "another date, at the eligibility step": lambda: check_with("1991-03-04"),
    "the date held, at the eligibility step": lambda: check_with(FIRST["birth_date"]),
}
found = {}
for state in cl.ON_THE_DATE_HELD:
    for name, command in cells.items():
        for left in (1, 0):
            held_in(state)
            used(1 - left)
            assert corrections() == left
            found[f"{state} | {name} | {left}"] = do(command)
print(json.dumps(found))
"""
        )
        nothing = [["no_change"], 0, 0, False]
        free = [["applied"], 1, 0, True]
        correction = [["applied"], 1, 1, True]
        refused = [REFUSED, 0, 0, False]
        # What each cell of the brief's table is, with one correction left and with none.
        counts = (correction, refused)
        same = {state: (nothing, nothing) for state in STATES}
        same |= {state: (free, free) for state in ("missing", "unavailable")}
        others = {state: (free, free) for state in STATES}
        others |= {state: counts for state in ("pending", "resolved")}
        checked = ([["applied"], 0, 1, True], refused)
        self.assertEqual(len(found), len(STATES) * 6 * 2)
        for state in STATES:
            for name, wanted in (
                ("the same", same[state]),
                ("others", others[state]),
                ("another date", counts),
                ("another date, and others", counts),
                ("another date, at the eligibility step", checked),
                ("the date held, at the eligibility step", (nothing, nothing)),
            ):
                for left, ending in zip((1, 0), wanted, strict=True):
                    with self.subTest(state=state, given=name, left=left):
                        self.assertEqual(found[f"{state} | {name} | {left}"], ending)

    def test_the_first_details_are_free_and_a_first_date_corrected_there_is_not(self) -> None:
        found = seen(
            """
fresh()
assert told(check_with(FIRST["birth_date"])) == ["applied"]
found = {"first": do(lambda: save_with())}
fresh()
check_with(FIRST["birth_date"])
used(1)
found["first, none left"] = do(lambda: save_with())
for left in (1, 0):
    fresh()
    check_with(FIRST["birth_date"])
    used(1 - left)
    found[f"another date, {left} left"] = do(lambda: save_with(birth_date="1991-03-04"))
print(json.dumps(found))
"""
        )
        self.assertEqual(found["first"], [["applied"], 1, 0, True])
        self.assertEqual(found["first, none left"], [["applied"], 1, 0, True])
        self.assertEqual(found["another date, 1 left"], [["applied"], 1, 1, True])
        self.assertEqual(found["another date, 0 left"], [REFUSED, 0, 0, False])

    def test_every_state_of_the_details_is_named_and_a_new_one_counts(self) -> None:
        found = seen(
            """
from glow_persistence.models import BirthInput
found = {"named": list(cl.ON_THE_DATE_HELD),
         "in the model": [value for value, _ in BirthInput._meta.get_field("state").choices]}
for name, command in (("the same", lambda: save_with()),
                      ("others", lambda: save_with(place_label="Else"))):
    for left in (1, 0):
        held_in("pending")
        used(1 - left)
        world["birth"][-1].state = "a_later_state"
        found[f"{name} {left}"] = do(command)
print(json.dumps(found))
"""
        )
        self.assertEqual(sorted(found["named"]), sorted(STATES))
        self.assertEqual(sorted(found["in the model"]), sorted(STATES))
        # Neither free nor "no change" by falling through: it counts, whatever is given.
        for name in ("the same", "others"):
            self.assertEqual(found[f"{name} 1"], [["applied"], 1, 1, True])
            self.assertEqual(found[f"{name} 0"], [REFUSED, 0, 0, False])

    def test_the_same_date_is_the_one_the_age_state_holds(self) -> None:
        # BK1: a date corrected at the eligibility step leaves the details ``missing``, with their
        # old date. Given again with that one they would move the date back.
        found = seen(
            """
def moved():
    held_in("resolved")
    assert do(lambda: check_with("1991-03-04"))[:3] == [["applied"], 0, 1]
    assert (world["birth"][-1].state, corrections()) == ("missing", 0)
found = {}
moved()
found["the old six"] = do(lambda: save_with())
found["the date held"] = str(world["age"][-1].birth_date)
found["the new date, another time and place"] = do(
    lambda: save_with(birth_date="1991-03-04", local_time="05:16:28", place_label="Else"))
found["then"] = [
    do(lambda: save_with(birth_date="1991-03-04", local_time="06:00:00", place_label="Else")),
    do(lambda: check_with("1992-05-06"))]
moved()
found["the old six, on the new date"] = do(lambda: save_with(birth_date="1991-03-04"))
print(json.dumps(found))
"""
        )
        refused, free = [REFUSED, 0, 0, False], [["applied"], 1, 0, True]
        self.assertEqual(found["the old six"], refused)
        self.assertEqual(found["the date held"], "1991-03-04")
        # One correction, and not two; and a further change is refused at each writer.
        self.assertEqual(found["the new date, another time and place"], free)
        self.assertEqual(found["then"], [refused, refused])
        self.assertEqual(found["the old six, on the new date"], free)

    def test_a_return_after_a_date_under_18_takes_one_and_its_details_no_more(self) -> None:
        found = seen(
            """
found = {}
for route in ("the eligibility step", "the birth details"):
    for given in ({}, {"local_time": "05:16:28"}):
        held_in("resolved")
        failing = (lambda: check_with(MINOR)) if route == "the eligibility step" else (
            lambda: save_with(birth_date=MINOR))
        under = do(failing)
        back = do(lambda: check_with(FIRST["birth_date"]))
        found[f"{route}, {len(given)} changed"] = [
            under[:3], back[:3], corrections(), do(lambda: save_with(**given)),
            world["birth"][-1].version]
print(json.dumps(found))
"""
        )
        self.assertEqual(len(found), 4)
        for name, (under, back, left, again, version) in found.items():
            with self.subTest(case=name):
                self.assertEqual(under[0][:2], ["refused", "forbidden"])
                self.assertEqual(under[1:], [0, 0])
                self.assertEqual(back, [["applied"], 0, 1])
                self.assertEqual(left, 0)
                # A new version, the same six included, and nothing more is counted.
                self.assertEqual(again, [["applied"], 1, 0, True])
                self.assertEqual(version, 2)


class SixTests(unittest.TestCase):
    """The six details: each alone, compared as they are stored, and what the port is sent."""

    def test_each_of_the_six_alone_takes_the_correction_and_the_next_is_refused(self) -> None:
        found = seen(
            """
found = {}
for state in ("pending", "resolved"):
    for name, value in OTHER.items():
        held_in(state)
        first = do(lambda: save_with(**{name: value}))
        after = {}
        for further, other in OTHER.items():
            given = {**FIRST, name: value}
            given[further] = FIRST[further] if further == name else other
            after[further] = do(lambda: ops.save_birth_input(WHO, birth_intent(given)))
        found[f"{state} {name}"] = [first, corrections(), after]
held_in("resolved")
found["all six"] = [do(lambda: save_with(**OTHER)), corrections()]
print(json.dumps(found))
"""
        )
        self.assertEqual(found.pop("all six"), [[["applied"], 1, 1, True], 0])
        self.assertEqual(len(found), 12)
        for name, (first, left, after) in found.items():
            with self.subTest(changed=name):
                self.assertEqual((first, left), ([["applied"], 1, 1, True], 0))
                self.assertEqual(len(after), 6)
                for further, ending in after.items():
                    self.assertEqual(ending, [REFUSED, 0, 0, False], further)

    def test_a_lift_gives_one_back_for_any_of_the_six(self) -> None:
        found = seen(
            """
limits = {"birth_date": {"corrections": 1}}
found = {}
for taken, value in OTHER.items():
    for further, other in OTHER.items():
        if taken == further:
            continue
        held_in("resolved")
        save_with(**{taken: value})
        none = corrections()
        lifted = cl.lift(WHO, "birth_date", limits, START)
        after = {**FIRST, taken: value, further: other}
        found[f"{taken}, then {further}"] = [
            none, lifted, corrections(), do(lambda: ops.save_birth_input(WHO, birth_intent(after))),
            corrections()]
print(json.dumps(found))
"""
        )
        self.assertEqual(len(found), 30)
        for name, ending in found.items():
            with self.subTest(corrected=name):
                self.assertEqual(ending, [0, True, 1, [["applied"], 1, 1, True], 0])

    def test_the_texts_are_compared_as_stored_and_a_time_zone_from_none(self) -> None:
        found = seen(
            """
found = {}
for name in ("place_label", "timezone_name", "timezone_provenance"):
    for how, change in (("case", str.swapcase), ("a space after", lambda text: text + " "),
                        ("a space before", lambda text: " " + text)):
        held_in("resolved")
        found[f"{name}, {how}"] = do(lambda: save_with(**{name: change(FIRST[name])}))
held_in("resolved")
found["no time zone"] = do(lambda: save_with(timezone_name=None, timezone_provenance=None))
print(json.dumps(found))
"""
        )
        self.assertEqual(len(found), 10)
        for name, ending in found.items():
            with self.subTest(given=name):
                self.assertEqual(ending, [["applied"], 1, 1, True])

    def test_the_six_are_what_the_charts_port_is_sent(self) -> None:
        # Check 2: a detail added for HDE cannot escape the limit. The port's input is taken apart
        # by its own fields, but for the identifiers and the consent.
        found = seen(
            """
import dataclasses
from glow_domain import provider_contracts as pc
from glow_persistence.models import BirthInput
from glow_profiles import chart

def row(**changed):
    given = {**FIRST, **changed}
    given["birth_date"] = date.fromisoformat(given["birth_date"])
    given["local_time"] = datetime.strptime(given["local_time"], "%H:%M:%S").time()
    return BirthInput(account_id=WHO, version=3, consent_version="consent.v1", **given)

def sent(revision):
    asked = chart._port_input(revision)
    return {field.name: getattr(asked, field.name) for field in dataclasses.fields(pc.BirthInput)}

def plain(value):
    return value.value if isinstance(value, pc.TimePrecision) else value

base = sent(row())
found = {"compared": list(cl.birth_details(row())), "sent": sorted(base),
         "equal": all(plain(base[name]) == value
                      for name, value in cl.birth_details(row()).items()),
         "moves": {}}
for name, value in OTHER.items():
    other = sent(row(**{name: value}))
    was, now = cl.birth_details(row()), cl.birth_details(row(**{name: value}))
    found["moves"][name] = [sorted(key for key in base if base[key] != other[key]),
                            sorted(key for key in was if was[key] != now[key])]
print(json.dumps(found))
"""
        )
        beside = {"account_id", "input_version", "consent_version", "consent_granted"}
        self.assertEqual(len(found["compared"]), 6)
        self.assertEqual(set(found["sent"]) - beside, set(found["compared"]))
        self.assertLessEqual(beside, set(found["sent"]))
        self.assertIs(found["equal"], True)
        for name, (port, compared) in found["moves"].items():
            with self.subTest(detail=name):
                self.assertEqual((port, compared), ([name], [name]))


class SaveTests(unittest.TestCase):
    """What an unchanged save and a refused one leave, and what comes before the limit."""

    def test_an_unchanged_save_ends_as_the_eligibility_step_does_on_the_date_held(self) -> None:
        found = seen(
            """
found = {}
for state in ("pending", "resolved", "ambiguous", "unsupported"):
    held_in(state)
    was = [world["recomputes"], world["writes"], len(world["keys"]), everything()]
    intent = birth_intent(FIRST)
    result = ops.save_birth_input(WHO, intent)
    current = world["birth"][-1]
    kept = world["keys"][("birth_input", intent["meta"]["idempotency_key"])]
    replay = ops.save_birth_input(WHO, intent)
    found[state] = {
        "ended": told(result), "recomputes": world["recomputes"] - was[0],
        "writes": world["writes"] - was[1], "keys": len(world["keys"]) - was[2],
        "the same": everything() == was[3], "kept": kept[1:] == [current.id, current.version],
        "answer": [result.data["version"], result.data["resolution"],
                   result.data["input"] == FIRST, result.data["mapping_version"]],
        "replay": [told(replay), replay.data == result.data],
        "events": result.events}
print(json.dumps(found))
"""
        )
        for state, ended in found.items():
            with self.subTest(state=state):
                self.assertEqual(
                    ended,
                    {
                        "ended": ["no_change"],
                        "recomputes": 1,
                        "writes": 0,
                        "keys": 1,
                        "the same": True,
                        "kept": True,
                        "answer": [1, state, True, 1 if state == "resolved" else None],
                        "replay": [["replayed"], True],
                        "events": [],
                    },
                )

    def test_a_refused_or_unchanged_save_leaves_nothing_of_what_was_typed(self) -> None:
        found = seen(
            """
found = {}
held_in("resolved")
used(1)
typed = {"birth_date": "1987-06-05", "local_time": "07:08:09", "time_precision": "approximate",
         "place_label": "Typed Place", "timezone_name": "Typed/Zone",
         "timezone_provenance": "typed source"}
result = ops.save_birth_input(WHO, birth_intent(typed))
text = everything() + repr(world["keys"]) + repr(result) + repr(logged)
found["refused"] = [told(result), result.data, [value for value in typed.values() if value in text]]
result = ops.save_birth_input(WHO, birth_intent(FIRST))
rest = json.dumps([world["changes"], world["events"], world["keys"] and
                   [value for value in world["keys"].values()], logged], default=str)
found["unchanged"] = [told(result), [value for value in FIRST.values() if value in rest]]
held_in("resolved")
save_with(**OTHER)
(row,) = world["changes"]
found["row"] = sorted(row)
rest = str([row, world["events"], logged])
found["elsewhere"] = [value for value in (*FIRST.values(), *OTHER.values()) if value in rest]
print(json.dumps(found))
"""
        )
        self.assertEqual(found["refused"], [REFUSED, None, []])
        self.assertEqual(found["unchanged"], [["no_change"], []])
        # One row for the six, which says neither what they were nor which of them moved.
        self.assertEqual(
            found["row"],
            ["account_id", "changed_at", "counts", "field", "left_digest", "marked", "returned"],
        )
        # Nor does an event or a log line of the save that took it.
        self.assertEqual(found["elsewhere"], [])

    def test_the_date_and_every_other_check_come_before_the_comparison_and_the_limit(self) -> None:
        found = seen(
            """
found = {}
def after(corrected, broken, command):
    held_in("resolved")
    used(corrected)
    Settings.broken = broken
    try:
        ended = do(command)
        return [ended[0], world["age"][-1].state, world["birth"][-1].state]
    finally:
        Settings.broken = False
for corrected in (0, 1):
    for broken in (False, True):
        found[f"{corrected} {broken}"] = [
            after(corrected, broken, lambda: save_with(birth_date=MINOR)),
            after(corrected, broken, lambda: check_with(MINOR))]
found["broken, a passing save"] = after(0, True, lambda: save_with())
# Each check of the writer's own, on the same six and on others, with none left.
def stale(details):
    return lambda: ops.save_birth_input(WHO, birth_intent(details, ahead=1))
found["own checks"] = [
    after(1, False, stale(FIRST)), after(1, False, stale({**FIRST, "place_label": "Else"})),
    after(1, False, lambda: save_with(place_label="\\x1c")),
    after(1, False, lambda: save_with(birth_date="2026-01-02"))]
print(json.dumps(found))
"""
        )
        for corrected in (0, 1):
            for broken in (False, True):
                with self.subTest(corrections=corrected, broken=broken):
                    entered, checked = found[f"{corrected} {broken}"]
                    for (code, *left), reason in (
                        (entered, "birth_date_fails_adult_rule"),
                        (checked, "adult_check:under_age"),
                    ):
                        self.assertEqual(code, ["refused", "forbidden", reason])
                        self.assertEqual(left, ["unknown", "missing"])
        unresolved = ["refused", "policy_unresolved", "setting_version_missing"]
        held = ["self_declared_adult", "resolved"]
        self.assertEqual(found["broken, a passing save"], [unresolved, *held])
        self.assertEqual(
            found["own checks"],
            [
                [["refused", "stale_version", "stale_version"], *held],
                [["refused", "stale_version", "stale_version"], *held],
                [["refused", "invalid_request", "birth_text_blank"], *held],
                [["refused", "invalid_request", "birth_date_in_future"], *held],
            ],
        )

    def test_the_comparison_stands_between_the_texts_check_and_the_one_limit(self) -> None:
        # D3: the row it reads is the one locked at the start, and the limits are read once.
        statements = [ast.unparse(statement) for statement in _body("save_birth_input").body]

        def at(*starts: str) -> int:
            (found,) = [i for i, text in enumerate(statements) if text.startswith(starts)]
            return found

        order = [
            at("if any((text is not None and"),
            at("save = change_limits.birth_save(age, current, entered)"),
            at("if save == change_limits.UNCHANGED"),
            at("change_limits.count_correction("),
            at("revision = BirthInput.objects.create("),
        ]
        self.assertEqual(order, sorted(order))
        self.assertIn("select_for_update()", statements[at("current = ")])
        whole = "\n".join(statements)
        self.assertEqual(whole.count("read_shared("), 1)
        self.assertEqual(whole.count("change_limits.count_"), 1)
        # The eligibility step says nothing of the details: it asks as it did (D1).
        self.assertIn(
            "change_limits.count_correction(account_id, age, entered, limits, now)",
            [ast.unparse(statement) for statement in _body("adult_check").body],
        )


class BoundTests(unittest.TestCase):
    """D5 and check 9: what one account can do by itself, in any order."""

    def test_every_order_of_commands_keeps_the_bound_and_agrees_with_the_read(self) -> None:
        # Every state that the member's own commands and the port's answers can reach, once each.
        # The dates and details are two of each: a third would be one more like the second.
        found = seen(
            """
A, B = FIRST["birth_date"], "1991-03-04"
commands = {
    "check A": lambda: check_with(A), "check B": lambda: check_with(B),
    "check a minor's": lambda: check_with(MINOR),
    "save a minor's": lambda: save_with(birth_date=MINOR),
    "A one": lambda: save_with(), "A two": lambda: save_with(place_label="Else"),
    "B one": lambda: save_with(birth_date=B),
    "B two": lambda: save_with(birth_date=B, place_label="Else"),
}
answers = ("resolved", "ambiguous", "unsupported")

def standing(charts):
    age, held = world["age"][-1], world["birth"][-1] if world["birth"] else None
    return (age.version > 1, str(age.birth_date), counted(), charts, held and (
        held.state, str(held.birth_date), held.place_label))

def back_to(kept):
    global world
    world = copy.deepcopy(kept)
    table.rows = world["changes"]

found = {}
for number in (1, 2, 3):
    Settings.corrections = number
    fresh()
    kept = {standing(0): copy.deepcopy(world)}
    waiting, wrong = list(kept), []
    tally = {"counted": 0, "refused": 0, "free with none left": 0}
    while waiting:
        at = waiting.pop()
        charts, reached = at[3], []
        for name, command in commands.items():
            back_to(kept[at])
            said = corrections()
            ended, _, took, changed = do(command)
            if ended[1:] == ["rate_limited", "change_limit:birth_date"]:
                tally["refused"] += 1
                if said or took or changed:
                    wrong.append([at, name, "refused with one left, or with something written"])
            elif took:
                tally["counted"] += 1
                if said < 1 or took > 1:
                    wrong.append([at, name, "counted with none left, or twice"])
            elif ended == ["applied"] and said == 0:
                tally["free with none left"] += 1
            reached.append((standing(charts), world))
        if at[4] and at[4][0] == "pending":
            for state in answers:
                back_to(kept[at])
                answered(state)
                reached.append((standing(charts + (state == "resolved")), world))
        for one, whole in reached:
            if one not in kept:
                assert one[3] < 9, "no bound"
                kept[one] = whole
                waiting.append(one)
    found[number] = {"most charts": max(at[3] for at in kept), "wrong": wrong[:3],
                     "tally": tally, "states": len(kept)}
print(json.dumps(found))
"""
        )
        for number in ("1", "2", "3"):
            with self.subTest(corrections=number):
                ended = found[number]
                self.assertEqual(ended["wrong"], [])
                # Two charts at launch, and four at 3, the most the setting can hold.
                self.assertEqual(ended["most charts"], int(number) + 1)
                # Every branch was met, so the agreement is about something.
                self.assertGreater(min(ended["tally"].values()), 0, ended["tally"])


if __name__ == "__main__":
    unittest.main()
