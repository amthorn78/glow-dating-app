"""SV3-P (its brief's D7; OD-87, OD-102; DM-122): the priorities' command and read, the parts that
need no database.

``set_priorities`` and the owner's read run whole, in a fresh process under
``tests.profiles_offline_settings``, against stand-ins for the two tables, the idempotency records,
the account's lock and the clock. So each check is asked in its order, the day's limit is counted
as the row holds it, and what a refusal leaves behind is seen. The routes, the constraints and two
saves at once are the profile and composed suites' (``proofs/postgres-ordering``).
"""

from __future__ import annotations

import unittest
from typing import Any

from tests.test_profiles_offline import last_json, under_profile_settings

# One member's rows in memory. ``save`` is one command at ``now``; what it answers is its outcome,
# its reason, and what it wrote: the rows held, the preferences' version, the day's count, the
# account's bumps, the events and the keys recorded.
WORLD = """
import json
from datetime import UTC, datetime, timedelta, timezone
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4

from glow_domain import priorities as pr
from glow_domain import profile_settings as ps
from glow_profiles import idempotency, operations as ops, settings_store
from glow_profiles.tx import Refused, Result

WHO, OTHER = uuid4(), uuid4()
log = []
rows = {WHO: {}, OTHER: {}}
row = SimpleNamespace(id=uuid4(), version=1, priority_day=None, priority_changes=0,
    save=lambda update_fields: log.append(["save", sorted(update_fields)]))
records = {}
state = SimpleNamespace(now=datetime(2026, 12, 24, 9, 0, tzinfo=UTC), profile=True,
    setting=dict(ps.LAUNCH_DEFAULTS[ps.PRIORITIES]))

class Found:
    def __init__(self, account): self.account = account
    def values_list(self, *names):
        return [(c, p["importance"], p["level"], p["number_one"])
                for c, p in rows[self.account].items()]
    def delete(self):
        log.append(["delete"]); rows[self.account] = {}
class Table:
    def filter(self, account_id): return Found(account_id)
    def bulk_create(self, made):
        log.append(["create", len(made)])
        for each in made:
            rows[each.account_id][each.category] = {"importance": each.importance,
                "level": each.level, "number_one": each.number_one}
class Priority(SimpleNamespace):
    objects = Table()
class Own:
    def select_for_update(self): log.append(["lock preferences"]); return self
    def filter(self, account_id): return self
    def first(self): return row if state.profile else None
class Profiles(Own):
    pass

def decide(actor, operation, key, digest, now):
    log.append(["decide"])
    held = records.get(key)
    if held is None: return idempotency.NEW
    if held != digest: raise Refused("idempotency_conflict", "idempotency_conflict")
    return "record"
def run(body, probe=None):
    try: return body(SimpleNamespace(probe=None, cursor=None))
    except Refused as refused: return Result("refused", refused.code, refused.reason)
def note(name):
    return lambda *a, **k: log.append([name])
def read_shared(tx, names):
    log.append(["pointers", list(names)])
    return {name: SimpleNamespace(content=state.setting) for name in names}

for target, name, value in (
    (ops, "DiscoveryPriority", Priority), (ops, "Preferences", SimpleNamespace(objects=Own())),
    (ops, "Profile", SimpleNamespace(objects=Profiles())), (ops, "run", run),
    (ops, "lock_account", note("lock account")),
    (ops, "read_account_shared", note("share account")),
    (ops, "clock", lambda tx: (log.append(["clock"]), state.now)[1]),
    (ops, "_bump_preferences", note("bump")), (settings_store, "read_shared", read_shared),
    (ops.events, "emit", lambda tx, kind, **k: log.append(["event", kind])),
    (idempotency, "decide", decide),
    (idempotency, "store", lambda actor, op, key, digest, **k: (log.append(["record"]),
        records.__setitem__(key, digest))),
):
    mock.patch.object(target, name, value).start()

def ten(**given):
    return {c: {"importance": 50, "level": None, **given.get(c, {})} for c in pr.CATEGORIES}
keys = iter(range(10000))
def save(number_one="harmony", priorities=None, *, version=None, key=None):
    log.clear()
    priorities = ten() if priorities is None and number_one is not None else priorities
    found = ops.set_priorities(WHO, {"operation": "priorities", "number_one": number_one,
        "priorities": priorities, "meta": {"idempotency_key": key or f"key-{next(keys)}",
        "expected_version": row.version if version is None else version}})
    return [found.outcome, found.reason]
def wrote():
    return [each[0] for each in log if each[0] not in ("lock account", "lock preferences",
        "pointers", "clock", "decide")]
def held():
    return {c: [p["importance"], p["level"], p["number_one"]] for c, p in rows[WHO].items()}
def counted():
    return [row.priority_day and row.priority_day.isoformat(), row.priority_changes]
def read(who=WHO):
    return ops.read(who, "priorities").data
LIMIT = ["refused", "change_limit:priorities"]
"""


def world(code: str) -> dict[str, Any]:
    return last_json(under_profile_settings(WORLD + code))


class CommandTests(unittest.TestCase):
    def test_a_set_is_written_whole_with_its_version_event_and_record(self) -> None:
        seen = world(
            """
first = save("heat", ten(heat={"importance": 80, "level": 91}, drive={"importance": 0}))
found = {"first": first, "log": list(log), "held": held(), "row": [row.version, *counted()]}
print(json.dumps(found))
"""
        )
        self.assertEqual(seen["first"], ["applied", ""])
        # The account, the setting's pointer, then the preferences row; the time after them.
        self.assertEqual(
            seen["log"],
            [
                ["lock account"],
                ["pointers", ["discovery.priorities"]],
                ["lock preferences"],
                ["clock"],
                ["decide"],
                ["delete"],
                ["create", 10],
                [
                    "save",
                    [
                        "priority_changes",
                        "priority_day",
                        # SV2-S (its D3): a set that the member gives is no answer's start.
                        "starting_answer",
                        "updated_at",
                        "version",
                    ],
                ],
                ["bump"],
                ["event", "preferences_changed"],
                ["record"],
            ],
        )
        self.assertEqual(len(seen["held"]), 10)
        self.assertEqual(seen["held"]["heat"], [80, 91, True])
        self.assertEqual(seen["held"]["drive"], [0, None, False])
        self.assertEqual(sum(own[2] for own in seen["held"].values()), 1)
        self.assertEqual(seen["row"], [2, "2026-12-24", 1])

    def test_the_same_set_again_writes_nothing_but_the_keys_record(self) -> None:
        seen = world(
            """
found = {}
save("heat"); found["again"] = [save("heat"), wrote(), row.version, *counted()]
found["another number one"] = [save("drive"), row.version, *counted()]
save(None); at = [row.version, *counted()]
found["cleared again"] = [save(None), wrote(), [row.version, *counted()] == at]
print(json.dumps(found))
"""
        )
        self.assertEqual(seen["again"], [["no_change", ""], ["record"], 2, "2026-12-24", 1])
        self.assertEqual(seen["another number one"], [["applied", ""], 3, "2026-12-24", 2])
        self.assertEqual(seen["cleared again"], [["no_change", ""], ["record"], True])

    def test_each_refusal_writes_nothing_and_comes_in_its_order(self) -> None:
        # The order (D7): the key, the version, the set's own rules, the same set, the limit last.
        seen = world(
            """
state.setting["changes_a_day"] = 3
broken = ten(heat={"importance": 60})
save("heat", ten(), key="used")
found = {"broken": {}}
for name, first, given in (
    ("below", "harmony", broken), ("zero", "harmony", ten(harmony={"importance": 0})),
    ("all zero", "heat", {c: {"importance": 0, "level": None} for c in pr.CATEGORIES}),
):
    found["broken"][name] = [save(first, given), wrote()]
save("drive"); save("balance")
before = [held(), row.version, counted()]
found["limit"] = [save("comfort"), wrote()]
found["same set, none left"] = [save("balance"), wrote()]
found["broken, none left"] = [save("harmony", broken), wrote()]
found["stale and broken, none left"] = [save("harmony", broken, version=1), wrote()]
found["replay, none left"] = [save("heat", ten(), version=1, key="used"), wrote()]
found["reused, stale and broken"] = [save("harmony", broken, version=1, key="used"), wrote()]
found["kept"] = [held(), row.version, counted()] == before
state.profile = False
found["no profile"] = [save("comfort"), wrote()]
print(json.dumps(found))
"""
        )
        self.assertEqual(
            seen["broken"],
            {
                "below": [["refused", "priorities:number_one_below_another"], []],
                "zero": [["refused", "priorities:number_one_at_zero"], []],
                "all zero": [["refused", "priorities:number_one_at_zero"], []],
            },
        )
        self.assertEqual(seen["limit"], [["refused", "change_limit:priorities"], []])
        self.assertEqual(seen["same set, none left"], [["no_change", ""], ["record"]])
        self.assertEqual(
            seen["broken, none left"], [["refused", "priorities:number_one_below_another"], []]
        )
        self.assertEqual(seen["stale and broken, none left"], [["refused", "stale_version"], []])
        self.assertEqual(seen["replay, none left"], [["replayed", ""], []])
        self.assertEqual(
            seen["reused, stale and broken"], [["refused", "idempotency_conflict"], []]
        )
        self.assertTrue(seen["kept"])
        self.assertEqual(seen["no profile"], [["refused", "profile_missing"], []])

    def test_only_null_for_both_clears_and_every_other_half_set_is_refused(self) -> None:
        # D7: the writer asks for both nulls itself, whatever the parser let through.
        seen = world(
            """
def send(number_one, priorities):
    log.clear()
    found = ops.set_priorities(WHO, {"operation": "priorities", "number_one": number_one,
        "priorities": priorities, "meta": {"idempotency_key": f"key-{next(keys)}",
        "expected_version": row.version}})
    return [[found.outcome, found.reason], wrote()]
save("heat")
before = [held(), row.version, counted()]
found = {"refused": {name: send(*given) for name, given in {
    "an empty object": (None, {}), "an empty object and a number one": ("heat", {}),
    "a number one alone": ("heat", None), "ten with no number one": (None, ten())}.items()}}
found["kept"] = [held(), row.version, counted()] == before and len(held()) == 10
found["null for both"] = [send(None, None), held()]
print(json.dumps(found))
"""
        )
        no_ten = [["refused", "priorities:not_the_ten"], []]
        self.assertEqual(
            seen["refused"],
            {
                "an empty object": no_ten,
                "an empty object and a number one": no_ten,
                "a number one alone": no_ten,
                "ten with no number one": [["refused", "priorities:no_number_one"], []],
            },
        )
        self.assertTrue(seen["kept"])
        self.assertEqual(
            seen["null for both"],
            [[["applied", ""], ["delete", "create", "save", "bump", "event", "record"]], {}],
        )


class LimitTests(unittest.TestCase):
    def test_ten_changes_pass_in_a_day_and_the_next_waits_for_the_next_utc_day(self) -> None:
        seen = world(
            """
choices = [c for c in pr.CATEGORIES]
found = {"day": [save(choices[n % 10]) for n in range(10)], "count": counted()}
found["eleventh"] = [save("heat"), wrote()]
state.now = datetime(2026, 12, 24, 23, 59, 59, 999999, tzinfo=UTC)
found["last moment"] = save("heat")
state.now = datetime(2026, 12, 25, 0, 0, tzinfo=UTC)
found["next day"] = [save("heat"), counted()]
# The day is the UTC one, wherever the clock's own offset puts it.
state.now = datetime(2026, 12, 25, 20, 0, tzinfo=timezone(-timedelta(hours=8)))
found["utc"] = [save("drive"), counted()]
print(json.dumps(found))
"""
        )
        self.assertEqual(seen["day"], [["applied", ""]] * 10)
        self.assertEqual(seen["count"], ["2026-12-24", 10])
        self.assertEqual(seen["eleventh"], [["refused", "change_limit:priorities"], []])
        self.assertEqual(seen["last moment"], ["refused", "change_limit:priorities"])
        self.assertEqual(seen["next day"], [["applied", ""], ["2026-12-25", 1]])
        self.assertEqual(seen["utc"], [["applied", ""], ["2026-12-26", 1]])

    def test_clearing_uses_no_change_is_never_refused_for_the_limit_and_leaves_no_row(self) -> None:
        seen = world(
            """
state.setting["changes_a_day"] = 3
for first in ("heat", "drive", "comfort"): save(first)
found = {"cleared": [save(None), wrote(), held(), row.version, *counted()]}
found["set again"] = [save("comfort"), held()]
found["read"] = read()
print(json.dumps(found))
"""
        )
        self.assertEqual(
            seen["cleared"],
            [
                ["applied", ""],
                ["delete", "create", "save", "bump", "event", "record"],
                {},
                5,
                "2026-12-24",
                3,
            ],
        )
        # What was cleared gives no change back.
        self.assertEqual(seen["set again"], [["refused", "change_limit:priorities"], {}])
        self.assertIsNone(seen["read"]["number_one"])

    def test_the_read_says_what_the_next_command_meets(self) -> None:
        seen = world(
            """
state.setting.update(changes_a_day=3, starting_importance=20, zero_rule=False)
found = {"start": read(), "steps": []}
for first in ("heat", "drive", "comfort"):
    save(first); found["steps"].append(read()["changes"])
found["none"] = read()
state.setting["changes_a_day"] = 5
found["raised"] = [read()["changes"], save("balance")]
state.setting["changes_a_day"] = 3
found["lowered below the count"] = [read()["changes"], save("harmony")]
state.now += timedelta(days=1)
found["next day"] = [read()["changes"], save("harmony"), read()["changes"]]
log.clear(); found["other"] = read(OTHER); found["pointers"] = [e for e in log if e[0] != "clock"]
state.profile = False
missing = ops.read(WHO, "priorities")
found["no profile"] = [missing.code, missing.reason]
print(json.dumps(found))
"""
        )
        start = seen["start"]
        self.assertEqual((start["number_one"], start["version"]), (None, 1))
        self.assertEqual(
            list(start["priorities"].values()),
            [{"importance": 20, "level": None}] * 10,
        )
        self.assertEqual((start["ranking"], start["zero_rule"]), (True, False))
        self.assertEqual(start["changes"], {"changes_left": 3, "next_change_at": None})
        none = {"changes_left": 0, "next_change_at": "2026-12-25T00:00:00Z"}
        self.assertEqual(
            seen["steps"],
            [
                {"changes_left": 2, "next_change_at": None},
                {"changes_left": 1, "next_change_at": None},
                none,
            ],
        )
        self.assertEqual(seen["none"]["number_one"], "comfort")
        self.assertEqual(
            seen["raised"], [{"changes_left": 2, "next_change_at": None}, ["applied", ""]]
        )
        self.assertEqual(
            seen["lowered below the count"], [none, ["refused", "change_limit:priorities"]]
        )
        self.assertEqual(
            seen["next day"],
            [
                {"changes_left": 3, "next_change_at": None},
                ["applied", ""],
                {"changes_left": 2, "next_change_at": None},
            ],
        )
        # Another member's read holds nothing of this one's.
        self.assertIsNone(seen["other"]["number_one"])
        self.assertEqual(
            seen["pointers"], [["share account"], ["pointers", ["discovery.priorities"]]]
        )
        self.assertEqual(seen["no profile"], ["not_found", "profile_missing"])


if __name__ == "__main__":
    unittest.main()
