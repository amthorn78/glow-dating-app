"""SV2-S (its brief's D1 to D5; OD-114; DM-131): sign-up's answers and what they start a member
with, the parts that need no database.

The rules are asked by themselves. ``set_field``, ``set_preferences``, ``set_priorities`` and the
owner's read run whole, in a fresh process under ``tests.profiles_offline_settings``, against tables
in memory that a refusal puts back as they were. So each save is seen with what it wrote, in its
order. The routes, the three columns, the seed on a real database and two commands at once are the
profile, discovery and composed suites' (``proofs/postgres-ordering``).
"""

from __future__ import annotations

import copy
import unittest
from typing import Any

from glow_domain import priorities as pr
from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps
from tests.test_profile_contract import runtime
from tests.test_profiles_offline import last_json, under_profile_settings

ROMANCE, FRIENDSHIP = "romantic-relationship", "friendship"
WORK, CREATIVE = "professional-connection", "creative-collaboration"
FINER = ("long-term", "short-term", "casual", "figuring-it-out")
# D1's table: each main answer's number one, at 100, and the three at 75. Each has the level 100.
TABLE = {
    ROMANCE: ("harmony", {"heat", "comfort", "communication"}),
    FRIENDSHIP: ("comfort", {"harmony", "communication", "expansion"}),
    WORK: ("alignment", {"drive", "consistency", "communication"}),
    CREATIVE: ("creativity", {"expansion", "communication", "drive"}),
}


def ten(answer: str) -> dict[str, list[Any]]:
    """D1's ten for one main answer: the importance, the level and the number-one mark of each."""
    first, raised = TABLE[answer]
    return {
        category: [100, 100, True]
        if category == first
        else [75, 100, False]
        if category in raised
        else [50, None, False]
        for category in pr.CATEGORIES
    }


class SeedTests(unittest.TestCase):
    def test_the_seed_is_od114s_and_passes_the_limits_against_version_1(self) -> None:
        self.assertEqual(
            set(ps.SIGN_UP_SEED), {ps.LOOKING_FOR_LIST, ps.ORIENTATION_LIST, ps.STARTING_POINTS}
        )
        for name in (ps.LOOKING_FOR_LIST, ps.ORIENTATION_LIST):
            with self.subTest(setting=name):
                refused = ps.publication_refusals(
                    name, ps.SIGN_UP_SEED[name], ps.LAUNCH_DEFAULTS[name]
                )
                self.assertEqual(refused, ())
                # Version 1 stays what 0007 wrote.
                self.assertNotEqual(ps.SIGN_UP_SEED[name], ps.LAUNCH_DEFAULTS[name])
        self.assertEqual(
            ps.publication_refusals(ps.STARTING_POINTS, ps.SIGN_UP_SEED[ps.STARTING_POINTS]), ()
        )

    def test_the_lists_hold_the_answers_in_their_order(self) -> None:
        looking = ps.SIGN_UP_SEED[ps.LOOKING_FOR_LIST]
        self.assertIsNone(looking["pick_limit"])
        self.assertEqual(
            [(v["id"], v["label"]) for v in looking["values"][:4]],
            [
                (ROMANCE, "A romantic relationship"),
                (FRIENDSHIP, "Friendship"),
                (WORK, "A professional connection"),
                (CREATIVE, "Creative collaboration"),
            ],
        )
        self.assertEqual([v["id"] for v in looking["values"][4:]], [*FINER, "new-friends"])
        self.assertEqual(
            [v["id"] for v in looking["values"] if v["retired"]], ["new-friends"], "retired"
        )
        # The five of version 1 keep their labels.
        first = {v["id"]: v["label"] for v in ps.LAUNCH_DEFAULTS[ps.LOOKING_FOR_LIST]["values"]}
        second = {v["id"]: v["label"] for v in looking["values"]}
        self.assertEqual({k: second[k] for k in first}, first)
        orientation = ps.SIGN_UP_SEED[ps.ORIENTATION_LIST]
        self.assertEqual(orientation["pick_limit"], 1)
        self.assertEqual(
            [v["id"] for v in orientation["values"]],
            [
                "straight",
                "gay",
                "lesbian",
                "bisexual",
                "pansexual",
                "asexual",
                "demisexual",
                "queer",
                "questioning",
            ],
        )
        for value in orientation["values"]:
            self.assertEqual(value["label"], value["id"].capitalize())
            self.assertIs(value["retired"], False)

    def test_each_main_answer_starts_with_d1s_ten(self) -> None:
        starts = ps.starting_points(ps.SIGN_UP_SEED[ps.STARTING_POINTS])
        self.assertEqual(list(starts), list(TABLE))
        for answer, start in starts.items():
            with self.subTest(answer=answer):
                held = {
                    category: [own.importance, own.level, own.number_one]
                    for category, own in start.priorities.items()
                }
                self.assertEqual(held, ten(answer))
                self.assertEqual(start.finer_ids, FINER if answer == ROMANCE else ())
                self.assertIsNone(pr.set_refusal(start.priorities))

    def test_it_is_the_catalogs_last_pointer_and_not_the_selections(self) -> None:
        self.assertEqual(ps.CATALOG_SETTINGS[-1], ps.STARTING_POINTS)
        self.assertEqual(max(ps.ALL_SETTINGS), ps.STARTING_POINTS)
        self.assertNotIn(ps.STARTING_POINTS, ps.SEEDED_BY_0007)
        seen = last_json(
            under_profile_settings(
                """
import json
from glow_discovery import policy
print(json.dumps(list(policy.SELECTION_SETTINGS)))
"""
            )
        )
        self.assertNotIn(ps.STARTING_POINTS, seen)


class LimitTests(unittest.TestCase):
    """Acceptance check 9's refusals, each by its limit's name."""

    def refused(self, change: Any) -> tuple[str, ...]:
        content = copy.deepcopy(ps.SIGN_UP_SEED[ps.STARTING_POINTS])
        change(content)
        return ps.publication_refusals(
            ps.STARTING_POINTS, content, ps.SIGN_UP_SEED[ps.STARTING_POINTS]
        )

    def test_each_crossing_is_refused_by_name(self) -> None:
        def answer(n: int, **changes: Any) -> Any:
            return lambda content: content["answers"][n].update(changes)

        def one(category: str, **changes: Any) -> Any:
            return lambda c: c["answers"][0]["priorities"][category].update(changes)

        whole, zero = ps.STARTING_POINTS_WHOLE, ps.STARTING_POINTS_NEVER_ZERO
        for name, change, limit in (
            ("no main answer", lambda c: c["answers"].clear(), ps.STARTING_POINTS_NAME_A_MAIN),
            ("a main one twice", answer(1, id=ROMANCE), ps.STARTING_POINTS_NAME_ONCE),
            (
                "a finer one twice",
                answer(0, finer_ids=["casual"] * 2),
                ps.STARTING_POINTS_NAME_ONCE,
            ),
            ("one under two", answer(1, finer_ids=["casual"]), ps.STARTING_POINTS_NAME_ONCE),
            ("main and finer", answer(1, finer_ids=[ROMANCE]), ps.STARTING_POINTS_NAME_ONCE),
            ("finer of itself", answer(1, finer_ids=[FRIENDSHIP]), ps.STARTING_POINTS_NAME_ONCE),
            ("a 0", one("balance", importance=0), zero),
            ("without a category", lambda c: c["answers"][0]["priorities"].pop("heat"), whole),
            (
                "an unknown category",
                lambda c: c["answers"][0]["priorities"].update(
                    resonance={"importance": 50, "level": None}
                ),
                whole,
            ),
            ("no number one", answer(0, number_one=None), whole),
            ("an unknown number one", answer(0, number_one="resonance"), whole),
            ("a number one below another", answer(0, number_one="heat"), whole),
            ("an importance over 100", one("heat", importance=101), whole),
            ("an importance as text", one("heat", importance="75"), whole),
            ("an importance of true", one("heat", importance=True), whole),
            ("a level of 0", one("heat", level=0), whole),
            ("a fraction of a level", one("heat", level=99.5), whole),
        ):
            with self.subTest(crossing=name):
                self.assertEqual(self.refused(change), (limit,))
                self.assertIn(limit, ps.FIXED_LIMITS)
        # The number one at 0 crosses both.
        self.assertEqual(self.refused(one("harmony", importance=0)), (whole, zero))

    def test_an_answer_keeps_its_place_for_good(self) -> None:
        # B1 (DM-133): each of the four that would let two people with different main answers share
        # an answer, and nothing else.
        launch = ps.SIGN_UP_SEED[ps.STARTING_POINTS]
        keeps = ps.STARTING_POINTS_KEEP_PLACES

        def finer(n: int, *ids: str) -> Any:
            return lambda content: content["answers"][n].update(finer_ids=list(ids))

        def main(content: Any, answer: str, *finer_ids: str) -> None:
            content["answers"].append(
                {**copy.deepcopy(content["answers"][1]), "id": answer, "finer_ids": list(finer_ids)}
            )

        def both(*changes: Any) -> Any:
            return lambda content: [change(content) for change in changes]

        def priorities(content: Any) -> None:
            content["answers"][0].update(content["answers"][2] | {"id": ROMANCE})
            content["answers"][0]["finer_ids"] = list(FINER)

        others = tuple(a for a in FINER if a != "casual")
        for name, change in (
            ("a finer one dropped", finer(0, *others)),
            ("a main one dropped", lambda c: c["answers"].pop(3)),
            ("the main one with the finer ones dropped", lambda c: c["answers"].pop(0)),
            ("a finer one moved", both(finer(0, *others), finer(1, "casual"))),
            ("a finer one made main", both(finer(0, *others), lambda c: main(c, "casual"))),
            ("a main one made finer", both(lambda c: c["answers"].pop(3), finer(2, CREATIVE))),
            (
                "a main one and its finer one changed over",
                lambda c: c["answers"][0].update(id="casual", finer_ids=[*others, ROMANCE]),
            ),
            ("one dropped where one is added", finer(0, *others, "a-later-answer")),
        ):
            with self.subTest(crossing=name):
                self.assertEqual(self.refused(change), (keeps,))
        for name, change in (
            ("the same again", lambda c: None),
            ("a finer one more", finer(3, "a-later-answer")),
            ("a main one more", lambda c: main(c, "a-later-answer")),
            ("both more", lambda c: main(c, "a-later-answer", "one-beside-it")),
            ("the main ones in another order", lambda c: c["answers"].reverse()),
            ("the finer ones in another order", finer(0, *reversed(FINER))),
            ("other priorities", priorities),
        ):
            with self.subTest(taken=name):
                self.assertEqual(self.refused(change), ())
        # What the version before it alone brought is kept too, and the first version has none.
        later = copy.deepcopy(launch)
        main(later, "a-later-answer", "one-beside-it")
        self.assertEqual(ps.publication_refusals(ps.STARTING_POINTS, later, launch), ())
        self.assertEqual(ps.publication_refusals(ps.STARTING_POINTS, launch, later), (keeps,))
        self.assertEqual(ps.publication_refusals(ps.STARTING_POINTS, launch, None), ())
        self.assertEqual(
            ps.FIXED_LIMITS[keeps],
            "an answer that a version names stays in every later one, in its place: as a main one,"
            " or beside the same main one",
        )

    def test_the_schema_is_closed(self) -> None:
        def drop(key: str) -> Any:
            return lambda content: content["answers"][0].pop(key)

        def answer(**changes: Any) -> Any:
            return lambda content: content["answers"][0].update(changes)

        def heat(value: Any) -> Any:
            return lambda content: content["answers"][0]["priorities"].update(heat=value)

        for name, change in (
            ("another key", lambda c: c.update(extra=1)),
            ("no answers", lambda c: c.pop("answers")),
            ("answers as an object", lambda c: c.update(answers={})),
            ("an entry that is no object", lambda c: c["answers"].append(ROMANCE)),
            ("an entry's extra key", answer(label="A romantic relationship")),
            *((f"no {key}", drop(key)) for key in ("id", "finer_ids", "number_one", "priorities")),
            ("an ID with a capital", answer(id="Romance")),
            ("an ID with a new line", answer(id=ROMANCE + "\n")),
            ("the reserved all", answer(id=pf.ALL)),
            ("the reserved not-stated", answer(finer_ids=[pf.NOT_STATED])),
            ("finer ones as text", answer(finer_ids="casual")),
            ("too many finer ones", answer(finer_ids=[f"finer-{n}" for n in range(51)])),
            ("a finer one that is no text", answer(finer_ids=[1])),
            ("a number one that is no text", answer(number_one=1)),
            ("the ten as a list", answer(priorities=[])),
            ("a category as a number", heat(50)),
            ("a category without its level", heat({"importance": 50})),
            ("a category with a band", heat({"importance": 50, "level": None, "band": 1})),
            (
                "too many answers",
                lambda c: c.update(
                    answers=[{**c["answers"][1], "id": f"answer-{n}"} for n in range(51)]
                ),
            ),
        ):
            with self.subTest(content=name):
                self.assertEqual(self.refused(change), (ps.SCHEMA,))
        for content in (None, [], "answers", 1):
            with self.subTest(content=content):
                self.assertEqual(ps.publication_refusals(ps.STARTING_POINTS, content), (ps.SCHEMA,))


class AnswerRuleTests(unittest.TestCase):
    """D1's three refusals, and what "the same" and "follows" mean (D3 and D4)."""

    finer = {ROMANCE: FINER, FRIENDSHIP: (), WORK: (), CREATIVE: ()}

    def test_an_answer_needs_a_main_one_and_a_finer_one_its_own(self) -> None:
        for values, refusal in (
            ([ROMANCE], None),
            ([ROMANCE, "long-term", "casual"], None),
            # The order is the member's: a finer one may come before its main one.
            (["casual", ROMANCE], None),
            ([FRIENDSHIP, ROMANCE, "casual"], None),
            (list(self.finer), None),
            (["long-term"], pf.NO_MAIN_ANSWER),
            (list(FINER), pf.NO_MAIN_ANSWER),
            ([FRIENDSHIP, "long-term"], pf.FINER_WITHOUT_ITS_MAIN),
            (["long-term", WORK, CREATIVE], pf.FINER_WITHOUT_ITS_MAIN),
            (["new-friends"], pf.NO_STARTING_POINT),
            ([ROMANCE, "a-later-answer"], pf.NO_STARTING_POINT),
            (["a-later-answer", "long-term"], pf.NO_STARTING_POINT),
        ):
            with self.subTest(values=values):
                self.assertEqual(pf.answer_refusal(values, self.finer), refusal)
        self.assertEqual(
            pf.main_answers(["casual", FRIENDSHIP, ROMANCE], self.finer), [FRIENDSHIP, ROMANCE]
        )

    def test_the_same_values_in_any_order_and_never_none(self) -> None:
        self.assertTrue(pf.follows([ROMANCE, "casual"], ["casual", ROMANCE]))
        for show_me, own in (
            ([ROMANCE], [ROMANCE, "casual"]),
            ([ROMANCE, "casual"], [ROMANCE]),
            ([pf.ALL], [ROMANCE]),
            ([ROMANCE, ROMANCE], [ROMANCE]),
            ([], []),
            ([], [ROMANCE]),
        ):
            with self.subTest(show_me=show_me, own=own):
                self.assertFalse(pf.follows(show_me, own))


WORLD = """
import copy, json
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4

from glow_domain import priorities as pr, profile_fields as pf, profile_settings as ps
from glow_profiles import idempotency, operations as ops, settings_store
from glow_profiles.tx import Refused, Result

WHO, OTHER = uuid4(), uuid4()
log, tables, records = [], {}, {}
state = SimpleNamespace(fault=None, sensitive=False)

class Row:
    table = ""
    def __init__(self, **given):
        self.__dict__.update({"id": uuid4(), "version": 1, **given})
    def save(self, update_fields=None):
        log.append(["save", self.table, sorted(update_fields or [])])
        if self not in tables[self.table]: tables[self.table].append(self)
class Rows:
    def __init__(self, table, where=None): self.table, self.where = table, where or {}
    def select_for_update(self): log.append(["lock", self.table]); return self
    def order_by(self, *names): return self
    def filter(self, **where): return Rows(self.table, {**self.where, **where})
    def found(self):
        def fits(row):
            return all(getattr(row, k.removesuffix("__in")) in v if k.endswith("__in")
                       else getattr(row, k) == v for k, v in self.where.items())
        return [row for row in tables[self.table] if fits(row)]
    def __iter__(self): return iter(self.found())
    def first(self): return next(iter(self.found()), None)
    def exists(self): return bool(self.found())
    def values_list(self, *names): return [tuple(getattr(r, n) for n in names) for r in self]
    def delete(self):
        log.append(["delete", self.table]); gone = self.found()
        tables[self.table] = [r for r in tables[self.table] if r not in gone]
    def bulk_create(self, made):
        log.append(["create", self.table, len(made)]); tables[self.table] += made
        if state.fault == self.table: raise RuntimeError("a fault")
def model(name):
    tables[name] = []
    return type(name, (Row,), {"table": name, "objects": Rows(name)})
Profile, Preferences, Choice, Entry, Priority = map(model, (
    "profile", "preferences", "answer", "set", "ten"))
Entry.position = 0

def run(body, probe=None):
    before = {name: [copy.copy(r) for r in rows] for name, rows in tables.items()}
    try: return body(SimpleNamespace(probe=None, cursor=None))
    except Refused as refused: result = Result("refused", refused.code, refused.reason)
    except RuntimeError: result = Result("error", "provider_unavailable", "RuntimeError")
    tables.update(before)
    return result
def decide(actor, operation, key, digest, now):
    held = records.get(key)
    if held is None: return idempotency.NEW
    if held != digest: raise Refused("idempotency_conflict", "idempotency_conflict")
    return "record"
def note(name): return lambda *a, **k: log.append([name])
contents = {**{name: copy.deepcopy(ps.LAUNCH_DEFAULTS[name]) for name in ps.ALL_SETTINGS},
            **copy.deepcopy(ps.SIGN_UP_SEED)}
numbers = {name: 1 for name in ps.ALL_SETTINGS}
def read_shared(tx, names):
    log.append(["pointers", sorted(set(names))])
    return {name: SimpleNamespace(content=contents[name], number=numbers[name],
        policy_version=ps.policy_version(name, numbers[name])) for name in names}
for target, name, value in (
    (ops, "Profile", Profile), (ops, "Preferences", Preferences), (ops, "run", run),
    (ops, "PreferenceSetEntry", Entry), (ops, "DiscoveryPriority", Priority),
    (ops, "ProfileFieldChoice", Choice), (ops, "lock_account", note("lock account")),
    (ops, "read_account_shared", note("share account")),
    (ops, "clock", lambda tx: datetime(2026, 12, 26, 9, 0, tzinfo=UTC)),
    (ops, "_bump_preferences", note("bump preferences")),
    (ops, "_bump_eligibility", note("bump eligibility")),
    (ops, "_sensitive_accepted", lambda *a: state.sensitive),
    (settings_store, "read_shared", read_shared),
    (ops.events, "emit", lambda tx, kind, **k: log.append(["event", kind])),
    (ops.change_limits, "count_change", note("count change")),
    (ops.recompute, "recompute", note("recompute")),
    (idempotency, "decide", decide),
    (idempotency, "store", lambda actor, op, key, digest, **k: records.__setitem__(key, digest)),
):
    mock.patch.object(target, name, value).start()

for who in (WHO, OTHER):
    tables["profile"].append(Profile(account_id=who, state="incomplete"))
    tables["preferences"].append(Preferences(account_id=who, policy_version="an earlier catalog",
        show_me_saved=False, looking_for_follows=False, starting_answer=None, priority_day=None,
        priority_changes=0))
    tables["set"] += [Entry(account_id=who, field=f, value_id=pf.ALL) for f in pf.FIELDS]

keys = iter(range(10000))
def meta(version, key=None):
    return {"idempotency_key": key or f"key-{next(keys)}", "expected_version": version}
def own(who=WHO): return Preferences.objects.filter(account_id=who).first()
def label(): return ps.catalog_version(numbers)
def answer(*values, field="looking_for", who=WHO, key=None, version=None):
    log.clear()
    row = Choice.objects.filter(account_id=who, field=field).first()
    result = ops.set_field(who, {"operation": "profile_field", "field": field,
        "meta": meta((row.version if row else 0) if version is None else version, key),
        "policy_version": label(), "value_ids": list(values), "own_words": None,
        "shown": field == "looking_for"})
    return [result.outcome, result.reason]
def show(**given):
    log.clear()
    sets = {**{f: held_set(f) for f in pf.FIELDS}, **given}
    result = ops.set_preferences(WHO, {"operation": "preferences", "meta": meta(own().version),
        "policy_version": label(), "selections": [
            {"dimension": f, "accepted_option_ids": sets[f]} for f in pf.FIELDS]})
    return [result.outcome, result.reason]
def rank(first, ten=None):
    log.clear()
    ten = ten or (None if first is None else {
        c: {"importance": 60 if c == first else 50, "level": None} for c in pr.CATEGORIES})
    result = ops.set_priorities(WHO, {"operation": "priorities", "meta": meta(own().version),
        "number_one": first, "priorities": ten})
    return [result.outcome, result.reason]
def held_set(field="looking_for", who=WHO): return ops._sets(who)[field]
def held(who=WHO):
    return {c: [p.importance, p.level, p.number_one] for c, p in ops._held_priorities(who).items()}
def first(): return next((c for c, p in held().items() if p[2]), None)
def read(who=WHO):
    result = ops.read(who, "starting_point")
    return result.data or [result.code, result.reason]
def facts():
    return [read()[name] for name in ("show_me_saved", "looking_for_follows", "priorities_from")]
def now(): return [held_set(), first(), *facts(), own().version]
R, F = "romantic-relationship", "friendship"
W, C = "professional-connection", "creative-collaboration"
"""


def world(code: str) -> dict[str, Any]:
    return last_json(under_profile_settings(WORLD + code))


class FirstAnswerTests(unittest.TestCase):
    def test_the_first_answer_writes_both_in_one_step_before_the_recompute(self) -> None:
        seen = world(
            """
found = {"before": read(), "each": {}}
fresh = copy.deepcopy(tables)
for main in (R, F, W, C):
    tables.update(copy.deepcopy(fresh))
    said = answer(main); found["log"] = list(log)
    found["each"][main] = [said, held(), held_set(), read(), own().policy_version == label()]
key = "once"; tables.update(copy.deepcopy(fresh)); answer(R, "casual", key=key); at = now()
again = answer(R, "casual", key=key, version=0)
wrote = [e[0] for e in log if e[0] not in ("lock", "lock account", "pointers")]
found["again"] = [again, now() == at, wrote]
found["other"] = [held(OTHER), held_set(who=OTHER), read(OTHER)]
print(json.dumps(found))
"""
        )
        before = {
            "kind": "own_starting_point",
            "version": 1,
            "show_me_saved": False,
            "looking_for_follows": False,
            "priorities_from": None,
        }
        self.assertEqual(seen["before"], before)
        for main in TABLE:
            with self.subTest(answer=main):
                after = {
                    **before,
                    "version": 2,
                    "looking_for_follows": True,
                    "priorities_from": main,
                }
                self.assertEqual(
                    seen["each"][main], [["applied", ""], ten(main), [main], after, True]
                )
        # The account first, every pointer in one call, the member's rows; then the answer, its
        # event, the two writes and their one step; and the recompute after all of them.
        self.assertEqual(
            seen["log"],
            [
                ["lock account"],
                [
                    "pointers",
                    sorted(
                        [
                            *ps.CATALOG_SETTINGS,
                            ps.SENSITIVE_CONSENT,
                            ps.ONBOARDING_CONSENT,
                            ps.CHANGE_LIMITS,
                        ]
                    ),
                ],
                ["lock", "profile"],
                ["lock", "answer"],
                ["lock", "preferences"],
                ["count change"],
                ["save", "answer", []],
                ["bump eligibility"],
                ["event", "profile_field_changed"],
                ["delete", "set"],
                ["create", "set", 1],
                ["delete", "ten"],
                ["create", "ten", 10],
                [
                    "save",
                    "preferences",
                    [
                        "looking_for_follows",
                        "policy_version",
                        "starting_answer",
                        "updated_at",
                        "version",
                    ],
                ],
                ["bump preferences"],
                ["event", "preferences_changed"],
                ["recompute"],
            ],
        )
        self.assertEqual(seen["again"], [["replayed", ""], True, []])
        self.assertEqual(seen["other"], [{}, [pf.ALL], before])

    def test_what_a_member_set_before_it_stays_and_so_does_a_clearing(self) -> None:
        seen = world(
            """
found = {}
fresh = copy.deepcopy(tables)
def start(*steps):
    tables.update(copy.deepcopy(fresh))
    for step in steps: step()
    answer(R); return now()
everyone, some = (lambda: show()), (lambda: show(looking_for=[F]))
ranked, cleared = (lambda: rank("drive")), (lambda: rank(None))
def a_day_on(): own().priority_day -= timedelta(days=1)
found["sets saved, everyone"] = start(everyone)
found["sets saved, narrowed"] = start(some)
found["ranked"] = start(ranked)
found["ranked and cleared"] = [start(ranked, cleared), held()]
found["cleared on an earlier day"] = [start(ranked, cleared, a_day_on), held()]
answer(F); found["and the answer after it"] = now()
found["cleared, with nothing to clear"] = start(cleared)
found["both"] = start(some, ranked); found["both, the log"] = [e[0] for e in log]
print(json.dumps(found))
"""
        )
        self.assertEqual(
            seen["sets saved, everyone"], [["all"], "harmony", True, False, ROMANCE, 3]
        )
        self.assertEqual(
            seen["sets saved, narrowed"], [[FRIENDSHIP], "harmony", True, False, ROMANCE, 3]
        )
        self.assertEqual(seen["ranked"], [[ROMANCE], "drive", False, True, None, 3])
        # A clearing is the member's own word (DM-133), whichever day it was given on.
        for name in ("ranked and cleared", "cleared on an earlier day"):
            with self.subTest(before=name):
                self.assertEqual(seen[name], [[[ROMANCE], None, False, True, None, 4], {}])
        self.assertEqual(
            seen["and the answer after it"], [[FRIENDSHIP], None, False, True, None, 5]
        )
        # Clearing where no set was ever given changes nothing, so they have set nothing yet.
        self.assertEqual(
            seen["cleared, with nothing to clear"], [[ROMANCE], "harmony", False, True, ROMANCE, 2]
        )
        # Neither moves, so there is no step: no version, no bump and no event of the preferences.
        self.assertEqual(seen["both"], [[FRIENDSHIP], "drive", True, False, None, 3])
        self.assertNotIn("bump preferences", seen["both, the log"])

    def test_each_refusal_writes_nothing(self) -> None:
        seen = world(
            """
before = copy.deepcopy([[vars(r) for r in rows] for rows in tables.values()])
def wrote(): return [e[0] for e in log if e[0] in ("save", "delete", "create", "event")]
def same(): return [[vars(r) for r in rows] for rows in tables.values()] == before
found = {}
for name, values in (("finer alone", ["casual"]), ("finer beside another", [F, "casual"]),
                     ("retired", ["new-friends"]), ("unknown", ["a-later-answer"])):
    found[name] = [answer(*values)[1], wrote(), same()]
# An answer that only one of the two settings has cannot be saved, whichever it is.
contents[ps.LOOKING_FOR_LIST]["values"].append(
    {"id": "a-later-answer", "label": "Later", "retired": False})
found["in the list alone"] = [answer("a-later-answer")[1], wrote(), same()]
found["beside a main one"] = [answer(R, "a-later-answer")[1], wrote(), same()]
contents[ps.LOOKING_FOR_LIST]["values"] = contents[ps.LOOKING_FOR_LIST]["values"][1:]
found["in the starting points alone"] = [answer(R)[1], wrote(), same()]
tables["preferences"] = [r for r in tables["preferences"] if r.account_id != WHO]
before = copy.deepcopy([[vars(r) for r in rows] for rows in tables.values()])
found["no preferences"] = [answer(F)[1], wrote(), same()]
print(json.dumps(found))
"""
        )
        self.assertEqual(
            seen,
            {
                "finer alone": ["field:no_main_answer", [], True],
                "finer beside another": ["field:finer_without_its_main", [], True],
                "retired": ["field:retired_value", [], True],
                "unknown": ["field:unknown_value", [], True],
                "in the list alone": ["field:no_starting_point", [], True],
                "beside a main one": ["field:no_starting_point", [], True],
                "in the starting points alone": ["field:unknown_value", [], True],
                "no preferences": ["profile_missing", [], True],
            },
        )


class LaterAnswerTests(unittest.TestCase):
    def test_both_follow_while_they_stand_as_glow_set_them(self) -> None:
        seen = world(
            """
found = [[answer(R), now()]]
for values in ((F,), (F, R), (R, F), (F, R), (F, R, "casual"), (C,), (C,), (R, "casual"),
               ("casual", R)):
    found.append([list(values), answer(*values), now()])
found.append(["the count", own().priority_changes, own().priority_day])
# A set in another order than the answers still goes with them.
answer(F, R); answer(R, F); at = [held_set(), read()["looking_for_follows"]]
answer(W); found.append([at, held_set()])
# The first main answer is the first one given that is a main one, whatever stands before it.
answer("casual", F, R); found.append([first(), read()["priorities_from"]])
print(json.dumps(found))
"""
        )
        romance_and_friend = [ROMANCE, FRIENDSHIP]
        self.assertEqual(
            seen[0], [["applied", ""], [[ROMANCE], "harmony", False, True, ROMANCE, 2]]
        )
        expected = (
            ([FRIENDSHIP], [FRIENDSHIP], "comfort", FRIENDSHIP, 3),
            # A second main one joins the set and leaves the priorities.
            ([FRIENDSHIP, ROMANCE], [FRIENDSHIP, ROMANCE], "comfort", FRIENDSHIP, 4),
            # The two in the other order bring the other one's; the set holds the same already.
            (romance_and_friend, [FRIENDSHIP, ROMANCE], "harmony", ROMANCE, 5),
            ([FRIENDSHIP, ROMANCE], [FRIENDSHIP, ROMANCE], "comfort", FRIENDSHIP, 6),
            # And so does a finer one.
            (
                [FRIENDSHIP, ROMANCE, "casual"],
                [FRIENDSHIP, ROMANCE, "casual"],
                "comfort",
                FRIENDSHIP,
                7,
            ),
            ([CREATIVE], [CREATIVE], "creativity", CREATIVE, 8),
            # The same again changes nothing of the preferences, and nor does another order of the
            # same first main answer.
            ([CREATIVE], [CREATIVE], "creativity", CREATIVE, 8),
            ([ROMANCE, "casual"], [ROMANCE, "casual"], "harmony", ROMANCE, 9),
            (["casual", ROMANCE], [ROMANCE, "casual"], "harmony", ROMANCE, 9),
        )
        for row, (values, show_me, first, start, version) in zip(seen[1:-3], expected, strict=True):
            with self.subTest(values=values):
                self.assertEqual(
                    row,
                    [values, ["applied", ""], [show_me, first, False, True, start, version]],
                )
        self.assertEqual(seen[-3], ["the count", 0, None])
        self.assertEqual(seen[-2], [[[FRIENDSHIP, ROMANCE], True], [WORK]])
        self.assertEqual(seen[-1], ["comfort", FRIENDSHIP])

    def test_what_the_member_made_their_own_never_moves(self) -> None:
        seen = world(
            """
fresh = copy.deepcopy(tables)
def after(*steps):
    tables.update(copy.deepcopy(fresh)); answer(R)
    for step in steps: step()
    answer(F); return now()
found = {
    "another set": after(lambda: show(looking_for=[W])),
    "everyone": after(lambda: show(looking_for=[pf.ALL])),
    "the same set, chosen": after(lambda: show(looking_for=[R])),
    "other priorities": after(lambda: rank("drive")),
    "cleared": after(lambda: rank(None)),
    "the same priorities again": after(lambda: rank("harmony", {c: {"importance": p[0],
        "level": p[1]} for c, p in held().items()})),
    "both": after(lambda: show(looking_for=[pf.ALL]), lambda: rank("drive")),
}
tables.update(copy.deepcopy(fresh)); answer(R); rank("drive"); rank("harmony",
    {c: {"importance": p.importance, "level": p.level}
     for c, p in ps.starting_points(contents[ps.STARTING_POINTS])[R].priorities.items()})
answer(F); found["set back by hand"] = now()
print(json.dumps(found))
"""
        )
        self.assertEqual(
            {name: row[:5] for name, row in seen.items()},
            {
                "another set": [[WORK], "comfort", True, False, FRIENDSHIP],
                "everyone": [["all"], "comfort", True, False, FRIENDSHIP],
                # The set they hold, sent back, is no other set: it stays Glow's.
                "the same set, chosen": [[FRIENDSHIP], "comfort", True, True, FRIENDSHIP],
                "other priorities": [[FRIENDSHIP], "drive", False, True, None],
                "cleared": [[FRIENDSHIP], None, False, True, None],
                # The same set again is no choice of their own.
                "the same priorities again": [[FRIENDSHIP], "comfort", False, True, FRIENDSHIP],
                "both": [["all"], "drive", True, False, None],
                "set back by hand": [[FRIENDSHIP], "harmony", False, True, None],
            },
        )

    def test_a_new_version_of_the_setting_moves_nobody_until_their_first_answer_changes(
        self,
    ) -> None:
        seen = world(
            """
answer(R); at = now()
for entry in contents[ps.STARTING_POINTS]["answers"]:
    entry["priorities"]["balance"]["importance"] = 60
numbers[ps.STARTING_POINTS] = 2
found = {"stale": ops.set_field(WHO, {"operation": "profile_field", "field": "looking_for",
    "meta": meta(1), "policy_version": "catalog.1.1.1.1.1.1.1.1", "value_ids": [F],
    "own_words": None, "shown": True}).reason, "kept": now() == at}
answer(R); found["the same again"] = held()["balance"]
answer(R, F); found["a second one"] = held()["balance"]
answer(F, R); found["another first one"] = held()["balance"]
print(json.dumps(found))
"""
        )
        self.assertEqual(
            seen,
            {
                "stale": "stale_catalog",
                "kept": True,
                "the same again": [50, None, False],
                "a second one": [50, None, False],
                "another first one": [60, None, False],
            },
        )

    def test_the_same_answer_after_a_good_version_moves_nothing(self) -> None:
        # S1 (DM-133): an answer more of each kind, another order and other priorities.
        seen = world(
            """
fresh = copy.deepcopy(tables); found = {}
for name, values in (("one", (R,)), ("a finer one first", ("casual", R)), ("two", (F, R))):
    tables.update(copy.deepcopy(fresh)); answer(*values)
    before, at = copy.deepcopy(contents[ps.STARTING_POINTS]), [now(), held()]
    good = copy.deepcopy(before)
    for entry in good["answers"]: entry["priorities"]["balance"]["importance"] = 60
    good["answers"].reverse(); good["answers"][0]["finer_ids"].append("a-later-finer-one")
    good["answers"].append({**copy.deepcopy(good["answers"][0]), "id": "a-later-answer",
        "finer_ids": []})
    refused = ps.publication_refusals(ps.STARTING_POINTS, good, before)
    contents[ps.STARTING_POINTS] = good; numbers[ps.STARTING_POINTS] += 1
    found[name] = [refused, answer(*values), [now(), held()] == at]
    contents[ps.STARTING_POINTS] = before
contents[ps.STARTING_POINTS] = good
answer(R, F); found["the other order"] = [now(), held()["balance"]]
print(json.dumps(found))
"""
        )
        for name in ("one", "a finer one first", "two"):
            with self.subTest(answers=name):
                self.assertEqual(seen[name], [[], ["applied", ""], True])
        # The same two main ones the other way round still bring the other one's, as they are now.
        self.assertEqual(
            seen["the other order"],
            [[[FRIENDSHIP, ROMANCE], "harmony", False, True, ROMANCE, 3], [60, None, False]],
        )

    def test_a_fault_between_the_writes_leaves_none_of_them(self) -> None:
        seen = world(
            """
found = {}
for at in ("set", "ten"):
    before = [[dict(vars(r)) for r in rows] for rows in tables.values()]
    state.fault = at
    found[at] = [answer(R), ["recompute"] in log,
        [[dict(vars(r)) for r in rows] for rows in tables.values()] == before]
print(json.dumps(found))
"""
        )
        for at in ("set", "ten"):
            with self.subTest(fault=at):
                self.assertEqual(seen[at], [["error", "RuntimeError"], False, True])

    def test_another_field_leaves_the_preferences_alone(self) -> None:
        seen = world(
            """
answer(R); at = now()
found = [answer("woman", field="gender"), now() == at, ["lock", "preferences"] in log,
    [e for e in log if e[0] == "event"]]
print(json.dumps(found))
"""
        )
        self.assertEqual(seen, [["applied", ""], True, False, [["event", "profile_field_changed"]]])


class SetsGlowWroteTests(unittest.TestCase):
    """D4: a "looking for" set that holds the member's own answers never blocks a save."""

    def test_it_is_taken_back_in_any_order_whatever_the_field_allows(self) -> None:
        seen = world(
            """
answer(R, F); found = {}
def off(field): contents[ps.NARROWING]["narrowable"][field] = False
def retire(value):
    next(v for v in contents[ps.LOOKING_FOR_LIST]["values"] if v["id"] == value)["retired"] = True
off("looking_for")
found["narrowing off"] = [show(gender=["man"]), held_set(), held_set("gender")]
found["another order"] = [show(looking_for=[F, R]), held_set()]
found["one of the two"] = show(looking_for=[R])
found["one more"] = show(looking_for=[F, R, W])
contents[ps.NARROWING]["narrowable"]["looking_for"] = True
retire(F)
found["an answer retired"] = show(looking_for=[R, F])
found["the retired one alone"] = show(looking_for=[F])
found["empty"] = show(looking_for=[])
# No other field has the exception.
answer("woman", field="gender"); off("gender"); show(gender=["all"])
found["gender, their own value"] = show(gender=["woman"])
# And none passes the sensitive-fields consent.
tables["answer"].append(Choice(account_id=WHO, field="orientation", value_ids=["gay"]))
found["orientation, no consent"] = show(orientation=["gay"])
state.sensitive = True
found["orientation, with it"] = show(orientation=["gay"])
tables["answer"] = [r for r in tables["answer"] if r.field != "looking_for"]
found["no answer, empty"] = show(looking_for=[])
print(json.dumps(found))
"""
        )
        applied = ["applied", ""]
        both = [ROMANCE, FRIENDSHIP]
        self.assertEqual(
            seen,
            {
                "narrowing off": [applied, both, ["man"]],
                "another order": [applied, both[::-1]],
                "one of the two": ["refused", "set:not_narrowable"],
                "one more": ["refused", "set:not_narrowable"],
                "an answer retired": applied,
                "the retired one alone": ["refused", "set:retired_value"],
                "empty": ["refused", "set:empty"],
                "gender, their own value": ["refused", "set:not_narrowable"],
                "orientation, no consent": ["refused", "sensitive_consent_required"],
                "orientation, with it": applied,
                "no answer, empty": ["refused", "set:empty"],
            },
        )

    def test_a_set_of_their_own_that_matches_by_itself_is_taken_back_too(self) -> None:
        # D4 goes by what the set holds, whoever chose it, and never by the mark.
        seen = world(
            """
answer(R); show(looking_for=[R, F]); answer(R, F)
found = {"the two are the same": [held_set(), facts()]}
contents[ps.NARROWING]["narrowable"]["looking_for"] = False
found["a save about gender"] = [show(gender=["man"]), held_set(), held_set("gender"), facts()]
print(json.dumps(found))
"""
        )
        both, theirs = [ROMANCE, FRIENDSHIP], [True, False, ROMANCE]
        self.assertEqual(
            seen,
            {
                "the two are the same": [both, theirs],
                "a save about gender": [["applied", ""], both, ["man"], theirs],
            },
        )

    def test_a_save_of_the_sets_marks_them_and_the_filters_do_not(self) -> None:
        seen = world(
            """
answer(R); found = {"after the answer": facts()}
show(looking_for=["nobody-chose-this"]); found["refused"] = facts()
ops.set_filters(WHO, {"operation": "filters", "meta": meta(own().version),
    "policy_version": label(), "minimum_age": 30, "maximum_age": 40, "distance_choice": "anywhere"})
found["filters"] = [facts(), own().minimum_age]
rank("drive"); found["priorities"] = facts()
found["everyone for everything"] = [show(**{f: ["all"] for f in pf.FIELDS}), facts()]
print(json.dumps(found))
"""
        )
        self.assertEqual(
            seen,
            {
                "after the answer": [False, True, ROMANCE],
                "refused": [False, True, ROMANCE],
                "filters": [[False, True, ROMANCE], 30],
                "priorities": [False, True, None],
                "everyone for everything": [["applied", ""], [True, False, None]],
            },
        )


class WhoseSetTests(unittest.TestCase):
    """D3 and DM-132 (BS1, BS2): whether the "looking for" set goes with the member's answers is a
    mark of its own. Each step gives the set, the mark in the row and what the read says of it."""

    # What each step leaves, by a name for the step.
    STEPS = """
def left():
    said = read()["looking_for_follows"]
    assert said is own().looking_for_follows, "the read says what the row does"
    return [held_set(), said]
fresh = copy.deepcopy(tables)
def story(*steps):
    tables.update(copy.deepcopy(fresh))
    found = []
    for step in steps:
        done = step()
        assert done == ["applied", ""], done
        found.append(left())
    return found
def says(*values): return lambda: answer(*values)
def sees(*values): return lambda: show(looking_for=list(values))
def gender(value): return lambda: show(gender=[value])
"""

    def steps(self, code: str) -> dict[str, Any]:
        return world(self.STEPS + code)

    def test_glows_write_says_yes_at_the_first_answer_and_at_a_later_one(self) -> None:
        seen = self.steps(
            """
before = left()
print(json.dumps({"before": before, "after": story(says(R), says(F, "casual", R), says(R, "casual",
    F), says(W))}))
"""
        )
        self.assertEqual(seen["before"], [[pf.ALL], False])
        three = [FRIENDSHIP, "casual", ROMANCE]
        self.assertEqual(
            seen["after"], [[[ROMANCE], True], [three, True], [three, True], [[WORK], True]]
        )

    def test_a_saved_set_goes_with_the_answers_when_it_is_exactly_them(self) -> None:
        # The way back: a set of their own first, then their answers as the set, in either order.
        seen = self.steps(
            """
print(json.dumps({
    "one": story(says(R), sees(F), sees(R), says(W)),
    "the same order": story(says(R, F), sees(W), sees(R, F), says(C)),
    "another order": story(says(R, F), sees(pf.ALL), sees(F, R), says(C)),
}))
"""
        )
        both = [ROMANCE, FRIENDSHIP]
        self.assertEqual(
            seen,
            {
                "one": [
                    [[ROMANCE], True],
                    [[FRIENDSHIP], False],
                    [[ROMANCE], True],
                    [[WORK], True],
                ],
                "the same order": [[both, True], [[WORK], False], [both, True], [[CREATIVE], True]],
                "another order": [
                    [both, True],
                    [[pf.ALL], False],
                    [both[::-1], True],
                    [[CREATIVE], True],
                ],
            },
        )

    def test_any_other_saved_set_is_the_members_own(self) -> None:
        seen = self.steps(
            """
found = {}
for name, chosen in (("everyone", [pf.ALL]), ("narrower", [R]), ("wider", [R, F, W]),
                     ("beside it", [C]), ("overlapping", [F, W])):
    found[name] = story(says(R, F), sees(*chosen), says(W, F))[1:]
print(json.dumps(found))
"""
        )
        for name, chosen in (
            ("everyone", [pf.ALL]),
            ("narrower", [ROMANCE]),
            ("wider", [ROMANCE, FRIENDSHIP, WORK]),
            ("beside it", [CREATIVE]),
            # The later answer holds just this, in another order: the two are the same by then.
            ("overlapping", [FRIENDSHIP, WORK]),
        ):
            with self.subTest(chosen=name):
                self.assertEqual(seen[name], [[chosen, False], [chosen, False]])

    def test_the_set_sent_back_stays_whose_it_was(self) -> None:
        # A save about gender alone, with the set in the order held and in the other one.
        seen = self.steps(
            """
def back(*values): return lambda: show(gender=["man"], looking_for=list(values))
print(json.dumps({
    "with the answers": story(says(R, F), gender("man"), back(F, R), says(W)),
    "their own": story(says(R), sees(F, W), gender("man"), back(W, F), says(C)),
    "their own, the same by now": story(says(R), sees(R, F), says(R, F), gender("man"),
        back(F, R), back(F, R), says(W)),
    "everyone, before any answer": story(gender("man"), says(R)),
}))
"""
        )
        both, others = [ROMANCE, FRIENDSHIP], [FRIENDSHIP, WORK]
        self.assertEqual(
            seen,
            {
                "with the answers": [
                    [both, True],
                    [both, True],
                    [both[::-1], True],
                    [[WORK], True],
                ],
                "their own": [
                    [[ROMANCE], True],
                    [others, False],
                    [others, False],
                    [others[::-1], False],
                    [others[::-1], False],
                ],
                "their own, the same by now": [
                    [[ROMANCE], True],
                    [both, False],
                    [both, False],
                    [both, False],
                    [both[::-1], False],
                    [both[::-1], False],
                    [both[::-1], False],
                ],
                "everyone, before any answer": [[[pf.ALL], False], [[pf.ALL], False]],
            },
        )

    def test_dm132s_three_stories_end_with_what_the_member_chose(self) -> None:
        seen = self.steps(
            """
first = (says(R), sees(R, F), says(R, F), says(F))
print(json.dumps({"friendship too": story(*first),
    "and friendship dropped again": story(*first[:3], says(R)),
    "friendship alone": story(says(R), says(R, F), sees(F), says(F), says(F, R))}))
"""
        )
        both = [ROMANCE, FRIENDSHIP]
        theirs = [[[ROMANCE], True], [both, False], [both, False], [both, False]]
        self.assertEqual(seen["friendship too"], theirs)
        self.assertEqual(seen["and friendship dropped again"], theirs)
        alone = [[FRIENDSHIP], False]
        self.assertEqual(
            seen["friendship alone"], [[[ROMANCE], True], [both, True], alone, alone, alone]
        )

    def test_a_set_saved_before_the_first_answer_and_the_same_as_it_stays(self) -> None:
        seen = self.steps(
            """
found = story(sees(R), says(R), says(R, F), says(F))
print(json.dumps([found, facts()]))
"""
        )
        self.assertEqual(seen, [[[[ROMANCE], False]] * 4, [True, False, FRIENDSHIP]])

    def test_withdrawing_the_sensitive_fields_consent_leaves_the_mark(self) -> None:
        seen = self.steps(
            """
rows = SimpleNamespace(objects=mock.MagicMock())
mock.patch.object(ops, "IdempotencyRecord", rows).start()
mock.patch.object(ops.change_limits, "forget_values_left", note("forget")).start()
def withdraws():
    ops._withdraw_sensitive_data(None, WHO, own(), None)
    return ["applied", ""]
def kin(): return show(orientation=["gay"])
state.sensitive = True
print(json.dumps({"with the answers": [story(says(R), kin, withdraws), held_set("orientation")],
    "their own": story(says(R), sees(R, F), says(R, F), withdraws, says(F))}))
"""
        )
        both = [ROMANCE, FRIENDSHIP]
        self.assertEqual(seen["with the answers"], [[[[ROMANCE], True]] * 3, [pf.ALL]])
        self.assertEqual(seen["their own"], [[[ROMANCE], True], *[[both, False]] * 4])

    def test_both_saves_name_the_mark_among_the_columns_they_write(self) -> None:
        # A column that a save does not name is lost, which these tables in memory cannot show.
        seen = world(
            """
def columns(): return [e[2] for e in log if e[:2] == ["save", "preferences"]]
answer(R); found = {"an answer": columns()}
show(looking_for=[F]); found["the sets"] = columns()
print(json.dumps(found))
"""
        )
        step = ["updated_at", "version"]
        self.assertEqual(
            seen,
            {
                "an answer": [["looking_for_follows", "policy_version", "starting_answer", *step]],
                "the sets": [["looking_for_follows", "policy_version", "show_me_saved", *step]],
            },
        )


class ReadTests(unittest.TestCase):
    def test_the_read_takes_no_pointer_and_answers_for_its_owner_alone(self) -> None:
        seen = world(
            """
answer(R); log.clear()
found = {"read": read(), "log": list(log), "other": read(OTHER)}
tables["preferences"] = []
found["no preferences"] = read(); tables["profile"] = []
found["no profile"] = read()
print(json.dumps(found))
"""
        )
        validator = runtime()
        self.assertTrue(validator.valid("production", "OwnStartingPoint", seen["read"]))
        self.assertTrue(validator.valid("production", "OwnStartingPoint", seen["other"]))
        self.assertEqual(seen["read"]["priorities_from"], ROMANCE)
        self.assertIsNone(seen["other"]["priorities_from"])
        self.assertEqual(seen["log"], [["share account"]])
        for name in ("no preferences", "no profile"):
            self.assertEqual(seen[name], ["not_found", "profile_missing"])


class CatalogTests(unittest.TestCase):
    def test_the_catalog_gives_the_live_answers_in_the_lists_order(self) -> None:
        seen = world(
            """
from glow_profiles import catalog as catalogs, contract
consents = {p: (f"consent.{p}.v1", "x") for p in ("onboarding", "sensitive_profile")}
def answers():
    catalog = catalogs.build(read_shared(None, ps.CATALOG_SETTINGS))
    return contract.profile_catalog(catalog.version, catalog.lists, catalog.age_range,
        catalog.location, consents, catalogs.offered(catalog))
values = contents[ps.LOOKING_FOR_LIST]["values"]
found = {"whole": answers()}
def named(): return [[a["id"], a["finer_ids"]] for a in answers()["looking_for_answers"]]
values[0], values[1] = values[1], values[0]; values[4], values[5] = values[5], values[4]
found["the list's order"] = named()
values[3]["retired"] = True; values[6]["retired"] = True
found["one of each retired"] = named()
contents[ps.STARTING_POINTS]["answers"].append({**contents[ps.STARTING_POINTS]["answers"][1],
    "id": "a-later-answer"})
found["not in the list yet"] = named()
found["label"] = answers()["policy_version"]
print(json.dumps(found))
"""
        )
        self.assertTrue(runtime().valid("production", "ProfileCatalog", seen["whole"]))
        whole = seen["whole"]["looking_for_answers"]
        self.assertEqual([entry["id"] for entry in whole], list(TABLE))
        for entry in whole:
            with self.subTest(answer=entry["id"]):
                expected = ten(entry["id"])
                self.assertEqual(entry["number_one"], TABLE[entry["id"]][0])
                self.assertEqual(
                    {c: [p["importance"], p["level"]] for c, p in entry["priorities"].items()},
                    {category: own[:2] for category, own in expected.items()},
                )
                self.assertEqual(entry["finer_ids"], list(FINER) if entry["id"] == ROMANCE else [])
        moved = ["short-term", "long-term", "casual", "figuring-it-out"]
        self.assertEqual(
            seen["the list's order"],
            [[FRIENDSHIP, []], [ROMANCE, moved], [WORK, []], [CREATIVE, []]],
        )
        live = [
            [FRIENDSHIP, []],
            [ROMANCE, ["short-term", "long-term", "figuring-it-out"]],
            [WORK, []],
        ]
        self.assertEqual(seen["one of each retired"], live)
        self.assertEqual(seen["not in the list yet"], live)
        self.assertEqual(seen["label"], "catalog." + ".".join("1" * 8))


class WordsTests(unittest.TestCase):
    """D5: a profile shows without words about its owner."""

    def test_the_requirements_are_the_same_with_words_and_without(self) -> None:
        seen = last_json(
            under_profile_settings(
                """
import json
from types import SimpleNamespace
from unittest import mock
from uuid import uuid4
from glow_profiles import requirements as r

def missing(name="Synthetic", words="Some words.", values=("woman",)):
    profile = SimpleNamespace(display_name=name, bio=words, area_id=uuid4())
    found = SimpleNamespace(first=lambda: SimpleNamespace(state="self_declared_adult"),
                            exists=lambda: True)
    table = SimpleNamespace(objects=SimpleNamespace(filter=lambda **k: found))
    with mock.patch.multiple(r, AccountAgeState=table, MediaAsset=table,
            onboarding_current=lambda *a: True, chart_resolved=lambda *a: True,
            _field_values=lambda account, field: list(values)):
        return r.missing(uuid4(), profile, "label")
print(json.dumps({"with": missing(), "without": missing(words=""),
    "no name": missing(name=""), "no answer": missing(values=())}))
"""
            )
        )
        self.assertEqual(seen["with"], [])
        self.assertEqual(seen["without"], [])
        self.assertEqual(seen["no name"], ["profile_fields"])
        self.assertEqual(seen["no answer"], ["profile_fields"])


if __name__ == "__main__":
    unittest.main()
