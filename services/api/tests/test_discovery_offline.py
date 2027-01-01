"""SV3 Stage A, the parts that need no database (its brief's D2, D3, D6, D7, D13, D17 and D19).

The routes the slice serves, Stage A's page route and Stage B's action routes, and no other (Stage
B's item 6 rewrote this check); the random tie-break,
with no key in any statement or parameter (D6; DM-61 K2); ADULT's age ceiling pinned to the
production schema (DM-62); the cursor's binding (Q4); the selection's settings and policy version
(Q3); the ranking's port states (D6), and since SV3-P the fit's order, the keyed order within one
fit, and the zero rule's one text; the request check and the card's projection (D13);
no log line carrying a value; the account row first in each page's transaction; and every pointer
taken through ``settings_store`` in one call (D19).

Each Django-dependent check runs in a fresh process under ``tests.discovery_offline_settings`` (the
three fragments, Django's dummy backend and keys generated for that process). The cases themselves
run on a disposable PostgreSQL in ``proofs/postgres-ordering``'s discovery suite, through the HTTP
endpoints.
"""

import ast
import os
import subprocess
import sys
import unittest
from pathlib import Path
from typing import Any

from tests.test_profiles_offline import last_json

API_ROOT = Path(__file__).resolve().parents[1]
DISCOVERY = API_ROOT / "glow_discovery"


def under_discovery_settings(code: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-c", "import django\ndjango.setup()\n" + code],
        cwd=API_ROOT,
        env={
            "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
            "LANG": "C.UTF-8",
            "GLOW_ENV": "test",
            "DJANGO_SETTINGS_MODULE": "tests.discovery_offline_settings",
        },
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )


def modules() -> dict[str, ast.Module]:
    return {
        path.name: ast.parse(path.read_text(encoding="utf-8"))
        for path in sorted(DISCOVERY.glob("*.py"))
    }


class DiscoveryRouteTests(unittest.TestCase):
    def test_the_page_route_and_stage_bs_action_routes_are_served_and_no_other(self) -> None:
        # Stage A's page route and Stage B's action routes (D13; F07 to F10, F13), each with its
        # methods, and no other: no route takes a match intent (F09), and no other module of the
        # slice declares a route. Rewritten by Stage B's correction B-C1 (DM-74): the exact set
        # gains the own-versions read, its view and its one method, GET, and still no other.
        seen = last_json(
            under_discovery_settings(
                "import json\nfrom glow_discovery import interaction_urls, urls\n"
                "print(json.dumps({'routes': [[str(p.pattern), p.callback.view_class.__name__,"
                " p.callback.view_class.http_method_names]"
                " for p in urls.urlpatterns + interaction_urls.urlpatterns]}))"
            )
        )
        self.assertEqual(
            seen["routes"],
            [
                ["api/v1/discovery/page", "PageView", ["post"]],
                ["api/v1/discovery/interaction", "InteractionView", ["post"]],
                ["api/v1/discovery/interaction/undo", "UndoView", ["post"]],
                ["api/v1/matches/unmatch", "UnmatchView", ["post"]],
                ["api/v1/matches/<uuid:match_id>", "MatchView", ["get"]],
                # AC3-A (its brief's D2): a matched person's page.
                ["api/v1/matches/<uuid:match_id>/person", "MatchedPersonView", ["get"]],
                # SV4 A2 (its brief's D9): the member's match list.
                ["api/v1/matches", "MatchListView", ["get"]],
                ["api/v1/blocks", "BlockView", ["post"]],
                ["api/v1/interactions/<uuid:profile_id>", "OwnVersionsView", ["get"]],
            ],
        )
        declaring = sorted(
            name
            for name, tree in modules().items()
            if any(
                isinstance(node, ast.Assign)
                and any(isinstance(t, ast.Name) and t.id == "urlpatterns" for t in node.targets)
                for node in tree.body
            )
        )
        self.assertEqual(declaring, ["interaction_urls.py", "urls.py"])


class KeyTests(unittest.TestCase):
    def test_the_tie_break_is_drawn_in_the_selection_with_no_key(self) -> None:
        # D6 (DM-61 K2): a random value PostgreSQL draws for each candidate inside the selection;
        # no key, pad or value derived from SECRET_KEY is a statement parameter, and the keyed
        # tie-break (``keys.tie_break``, ``keys.sql_pads``, the pads' parameters) is gone.
        seen = last_json(
            under_discovery_settings(
                """
import json
from datetime import date
from uuid import uuid4
from glow_discovery import eligibility, keys, policy, predicates
selection = policy.Selection(
    version="discovery.1.1.1.1.1", onboarding_consent="consent.onboarding.v1",
    narrowable={}, both_ways=True, distance_miles={"anywhere": None}, today=date(2026, 11, 12),
)
values = eligibility.parameters(selection, uuid4())
print(json.dumps({
    "tie_break": predicates.TIE_BREAK,
    "in_selection": predicates.TIE_BREAK + " AS tie_break" in predicates.SELECTION,
    "ordered": "ORDER BY tie_break" in predicates.SELECTION,
    "names": sorted(values),
    "bytes": [k for k, v in values.items() if isinstance(v, (bytes, bytearray, memoryview))],
    "keys": sorted(n for n in vars(keys) if not n.startswith("__")),
    "pads": any(w in s for s in (predicates.SELECTION, predicates.RECHECK, predicates.PAIR,
                                  predicates.VIEWER) for w in ("ipad", "opad", "sha256", "hmac")),
}))
"""
            )
        )
        self.assertEqual(seen["tie_break"], "gen_random_uuid()")
        self.assertTrue(seen["in_selection"])
        self.assertTrue(seen["ordered"])
        # Stage B (D12, through D7's consumption): resurfacing's cutoff, an instant or NULL, and
        # SV3-P's switch of the zero rule, on or off, are the two names added; still no key and no
        # pad among them.
        self.assertEqual(
            seen["names"],
            [
                "adult_states",
                "both_ways",
                "choices",
                "consent",
                "resurfaced_before",
                "today",
                "viewer",
                "zero_rule",
            ],
        )
        self.assertEqual(seen["bytes"], [])
        for gone in ("tie_break", "sql_pads", "TIE_BREAK_SALT", "BLOCK", "hashlib", "settings"):
            with self.subTest(gone=gone):
                self.assertNotIn(gone, seen["keys"])
        self.assertFalse(seen["pads"])

    def test_a_cursor_is_bound_to_its_viewer_collection_batch_and_offset(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import json, re
from uuid import uuid4
from glow_discovery import keys
viewer, other, batch = uuid4(), uuid4(), uuid4()
cursor = keys.cursor(viewer, "recommendations", batch, 7)
head, offset, mac = cursor.split(".")
flipped = mac[:-1] + ("0" if mac[-1] != "0" else "1")
print(json.dumps({
    "length": len(cursor),
    "pattern": re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._:-]*", cursor) is not None,
    "own": keys.read_cursor(cursor, viewer, "recommendations") == (batch, 7),
    "other_viewer": keys.read_cursor(cursor, other, "recommendations"),
    "other_collection": keys.read_cursor(cursor, viewer, "discovery"),
    "offset": keys.read_cursor(f"{head}.08.{mac}", viewer, "recommendations"),
    "mac": keys.read_cursor(f"{head}.{offset}.{flipped}", viewer, "recommendations"),
    "batch": keys.read_cursor(f"{uuid4().hex}.{offset}.{mac}", viewer, "recommendations"),
    "garbage": keys.read_cursor("not-a-cursor", viewer, "recommendations"),
}))
"""
            )
        )
        self.assertLessEqual(seen["length"], 100)
        self.assertTrue(seen["pattern"])
        self.assertTrue(seen["own"])
        for refused in ("other_viewer", "other_collection", "offset", "mac", "batch", "garbage"):
            with self.subTest(refused=refused):
                self.assertIsNone(seen[refused])


class PolicyTests(unittest.TestCase):
    def test_the_selection_settings_are_named_in_order_and_versioned_together(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import json
from glow_discovery import policy
numbers = {name: 1 for name in policy.SELECTION_SETTINGS}
base = policy.policy_version(numbers)
changed = {name: policy.policy_version({**numbers, name: 2}) != base
           for name in policy.SELECTION_SETTINGS}
print(json.dumps({
    "settings": list(policy.SELECTION_SETTINGS),
    "changed": changed,
    "adult": list(policy.ACCEPTED_AGE_STATES),
    "bounds": [policy.BATCH_LIMIT, policy.PAGE_MAX, policy.BATCH_LIFETIME.total_seconds()],
    "port": policy.compatibility_port() is None,
}))
"""
            )
        )
        self.assertEqual(
            seen["settings"],
            [
                "consent.onboarding",
                "discovery.priorities",
                # AC3-A (its brief's D2): how many of the drawn people Recommended holds.
                "discovery.recommended",
                "discovery.resurfacing",
                "profile.age_range",
                "profile.location",
                "profile.narrowing",
            ],
        )
        self.assertEqual(seen["settings"], sorted(seen["settings"]))
        self.assertTrue(all(seen["changed"].values()))
        self.assertEqual(seen["adult"], ["self_declared_adult"])
        self.assertEqual(seen["bounds"], [100, 50, 1800.0])
        # The offline settings, like the runtime, select no compatibility provider.
        self.assertTrue(seen["port"])

    def test_each_switch_of_the_priorities_is_read_as_it_is_set_and_not_as_the_other(self) -> None:
        # SV3-P's D4: from the setting's content to what a page works by. ``ranking`` stays in
        # Python (``RankingTests`` has it from there), and ``zero_rule`` is a statement's parameter.
        seen = last_json(
            under_discovery_settings(
                """
import json
from datetime import date
from types import SimpleNamespace
from uuid import uuid4
from glow_discovery import eligibility, policy
from glow_domain import profile_settings as ps
found = []
for ranking in (True, False):
    for zero_rule in (True, False):
        settings = {name: SimpleNamespace(number=1, policy_version=f"{name}.v1",
                                          content=dict(ps.LAUNCH_DEFAULTS[name]))
                    for name in policy.SELECTION_SETTINGS}
        settings[ps.PRIORITIES].content.update(ranking=ranking, zero_rule=zero_rule)
        selection = policy.selection(settings, date(2026, 12, 25))
        given = eligibility.parameters(selection, uuid4())["zero_rule"]
        found.append([[ranking, zero_rule], [selection.ranking, given]])
print(json.dumps(found))
"""
            )
        )
        self.assertEqual(len(seen), 4)
        for as_set, as_read in seen:
            with self.subTest(ranking=as_set[0], zero_rule=as_set[1]):
                self.assertEqual(as_read, as_set)

    def test_the_size_of_recommended_is_read_as_it_is_set_and_is_in_the_version(self) -> None:
        # AC3-A (its brief's D2): from the setting's content to what a batch keeps. The size stays
        # in Python: the statement still draws the batch's 100, and no parameter carries it. Its
        # version number is the third of the policy version's seven, so a publication makes every
        # batch built before it stale.
        seen = last_json(
            under_discovery_settings(
                """
import json
from datetime import date
from types import SimpleNamespace
from uuid import uuid4
from glow_discovery import eligibility, policy
from glow_domain import profile_settings as ps
def settings(size, number=1):
    found = {name: SimpleNamespace(number=1, policy_version=f"{name}.v1",
                                   content=dict(ps.LAUNCH_DEFAULTS[name]))
             for name in policy.SELECTION_SETTINGS}
    found[ps.RECOMMENDED] = SimpleNamespace(number=number, policy_version="x",
                                            content={"size": size})
    return found
read = {size: policy.selection(settings(size), date(2027, 1, 1)).recommended
        for size in (5, 20, 100)}
one = policy.selection(settings(20), date(2027, 1, 1))
two = policy.selection(settings(20, number=2), date(2027, 1, 1))
print(json.dumps({
    "read": read,
    "versions": [one.version, two.version],
    "launch": policy.Selection.__dataclass_fields__["recommended"].default,
    "parameters": sorted(eligibility.parameters(one, uuid4())),
    "draw": policy.BATCH_LIMIT,
    "range": list(ps.RECOMMENDED_SIZE),
}))
"""
            )
        )
        self.assertEqual(seen["read"], {"5": 5, "20": 20, "100": 100})
        self.assertEqual(seen["versions"], ["discovery.1.1.1.1.1.1.1", "discovery.1.1.2.1.1.1.1"])
        self.assertEqual(seen["launch"], 20)
        self.assertNotIn("recommended", seen["parameters"])
        self.assertNotIn("size", seen["parameters"])
        # The most it can be is what a batch draws.
        self.assertEqual(seen["draw"], 100)
        self.assertEqual(seen["range"], [5, 100])

    def test_a_fixture_provider_is_refused_outside_development_and_test(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import json, os
from django.core.exceptions import ImproperlyConfigured
from django.test import override_settings
from glow_discovery import policy
found = {}
with override_settings(GLOW_DISCOVERY_COMPATIBILITY_FIXTURE="explicitly-synthetic-ready"):
    policy.require_fixture_environment()
    found["test"] = type(policy.compatibility_port()).__name__
# The SV5 brief's D4: the process's own GLOW_ENV decides, read at each call. The setting that once
# decided, still named here, admits nothing.
for environment in ("production", "staging", None):
    os.environ.pop("GLOW_ENV", None)
    if environment is not None:
        os.environ["GLOW_ENV"] = environment
    with override_settings(GLOW_DISCOVERY_COMPATIBILITY_FIXTURE="explicitly-synthetic-ready",
                           GLOW_DISCOVERY_ENVIRONMENT="test"):
        try:
            policy.require_fixture_environment()
            found[str(environment)] = "allowed"
        except ImproperlyConfigured:
            found[str(environment)] = "refused"
        try:
            policy.compatibility_port()
            found[f"port:{environment}"] = "built"
        except ValueError:
            found[f"port:{environment}"] = "refused"
print(json.dumps(found))
"""
            )
        )
        self.assertEqual(seen["test"], "FixtureCompatibilityProvider")
        for environment in ("production", "staging", "None"):
            with self.subTest(environment=environment):
                self.assertEqual(seen[environment], "refused")
                self.assertEqual(seen[f"port:{environment}"], "refused")


RANKING = """
import json
from datetime import date
from types import SimpleNamespace
from unittest import mock
from uuid import UUID, uuid4
from glow_discovery import keys, pages, policy
from glow_domain.compatibility import (
    CompatibilityStatus, FixtureCase, FixtureCompatibilityResult)
from glow_domain.priorities import CATEGORIES, Band, Priority

def row(number):
    return {"account_id": UUID(int=number), "chart": ("resolved", f"fixture:{number}", 1, 1),
            "tie_break": uuid4()}

VIEWER, DAY = UUID(int=99), date(2026, 12, 24)
viewer = pages.Viewer(True, (1, 1, 1), ("resolved", "fixture:viewer", 1, 1))
def selection(ranking=True, today=DAY, recommended=100):
    return SimpleNamespace(version="discovery.1.1.1.1.1.1.1", ranking=ranking, today=today,
                           recommended=recommended)
calls = []

class Port:
    def __init__(self, case):
        self.inner = policy.FixtureCompatibilityProvider(
            "test", FixtureCase(case), policy.PROVENANCE
        )
    def evaluate_pair(self, request):
        calls.append(1)
        return self.inner.evaluate_pair(request)

class Said:
    # A port that says, for each pair, the band given for Heat (every other Cool), or unsupported.
    def __init__(self, given):
        self.given = given
    def evaluate_pair(self, request):
        calls.append(1)
        heat = self.given[request.candidate.engine_reference.value]
        if heat is None:
            return FixtureCompatibilityResult(CompatibilityStatus.UNSUPPORTED,
                                              FixtureCase.UNSUPPORTED, policy.PROVENANCE)
        ten = tuple((c, heat if c == "heat" else Band.COOL) for c in CATEGORIES)
        return FixtureCompatibilityResult(CompatibilityStatus.READY,
                                          FixtureCase.READY_SYNTHETIC, policy.PROVENANCE, ten)

def recommend(port, rows, own=None, viewer_id=VIEWER, **chosen):
    with mock.patch.object(policy, "compatibility_port", lambda: port):
        state, entries = pages._recommend(
            viewer_id, viewer, own or {}, rows, selection(**chosen))
    return [state, [e["account_id"].int for e in entries]]

found = {"empty": recommend(Port("explicitly-synthetic-ready"), [])}
found["empty_calls"] = len(calls)
found["none"] = recommend(None, [row(1)])
for case in ("pending-chart", "engine-unavailable", "unsupported-contract"):
    found[case] = recommend(Port(case), [row(1), row(2)])

everyone = [row(n) for n in range(1, 13)]
def wants(level, importance=80, first="heat"):
    return {c: Priority(importance if c == "heat" else 10, level if c == "heat" else None,
                        c == first) for c in CATEGORIES}
def keyed(own, numbers=range(1, 13), who=VIEWER, day=DAY, ranking=True):
    return sorted(numbers, key=lambda n: keys.order(who, day, ranking, own, UUID(int=n)))
# Three candidates in each band of Heat: 1, 5 and 9 Cool; 2, 6 and 10 Open; and so on.
bands = {f"fixture:{n}": Band((n - 1) % 4) for n in range(1, 13)}
in_band = lambda band: [n for n in range(1, 13) if (n - 1) % 4 == band]
for name, level, wanted in (("glow", 95, (3, 2, 1, 0)), ("cool", 5, (0, 1, 2, 3)),):
    own = wants(level)
    found[name] = recommend(Said(bands), everyone, own) == [
        "ready", [n for band in wanted for n in keyed(own, in_band(band))]]
own = wants(50)
near = in_band(0) + in_band(2)
found["open"] = recommend(Said(bands), everyone, own) == [
    "ready", keyed(own, in_band(1)) + keyed(own, near) + keyed(own, in_band(3))]
# D5's order alone: nothing set, no level anywhere, an importance of 0, and ranking off.
for name, own, chosen in (("nothing set", {}, {}), ("no level", wants(None), {}),
                          ("importance 0", wants(95, 0, "drive"), {}),
                          ("ranking off", wants(95), {"ranking": False})):
    before = len(calls)
    found[name] = [recommend(Said(bands), everyone, own, **chosen)
                   == ["ready", keyed(own, **chosen)], len(calls) - before]
# Ranking off changes neither the pair reads nor which pairs are left out.
some = {**bands, "fixture:4": None, "fixture:7": None}
found["off, unsupported left out"] = [recommend(Said(some), everyone, wants(95), ranking=ranking)
    [1].count(n) for ranking in (True, False) for n in (4, 7, 1)]
# One order for one set, however the rows were drawn; another for each other thing in the key.
own = wants(None)
first = recommend(Said(bands), everyone, own)[1]
found["same again"] = recommend(Said(bands), everyone[::-1], own)[1] == first
found["others"] = {name: recommend(Said(bands), everyone, *given, **chosen)[1] != first
    for name, given, chosen in (
        ("another day", (own,), {"today": date(2026, 12, 25)}),
        ("another viewer", (own, UUID(int=98)), {}),
        ("another set, same fits", (wants(None, 81),), {}),
        ("another number one, same fits", (wants(None, 10, "drive"),), {}),
        ("ranking off, same fits", (own,), {"ranking": False}),
        ("nothing set", ({},), {}))}
# AC3-A (its brief's D2): Recommended keeps the first of the whole order, and judges everybody
# who was drawn.
class Mixed(Said):
    # As Said, but pending or unavailable for the references named.
    def __init__(self, given, **states):
        super().__init__(given)
        self.states = states
    def evaluate_pair(self, request):
        reference = request.candidate.engine_reference.value
        for state, case in (("pending", FixtureCase.PENDING),
                            ("unavailable", FixtureCase.UNAVAILABLE)):
            if reference == self.states.get(state):
                calls.append(1)
                return FixtureCompatibilityResult(CompatibilityStatus(state), case,
                                                  policy.PROVENANCE)
        return super().evaluate_pair(request)

own = wants(95)
whole = recommend(Said(bands), everyone, own)[1]
before = len(calls)
cut = {"whole": len(whole)}
cut["the first five of the whole order"] = recommend(
    Said(bands), everyone, own, recommended=5) == ["ready", whole[:5]]
cut["every pair is asked for"] = len(calls) - before
cut["however they were drawn"] = recommend(
    Said(bands), everyone[::-1], own, recommended=5)[1] == whole[:5]
cut["each size"] = [len(recommend(Said(bands), everyone, own, recommended=size)[1])
                    for size in (5, 11, 12, 20, 100)]
# Someone whose fit puts them last: Cool where Glow is wanted. Pending or unavailable there still
# makes the whole list so, though the first five would not hold them.
last = f"fixture:{whole[-1]}"
before = len(calls)
cut["pending outside the five"] = recommend(
    Mixed(bands, pending=last), everyone, own, recommended=5)
cut["unavailable outside the five"] = recommend(
    Mixed(bands, unavailable=last), everyone, own, recommended=5)
cut["asked for both"] = len(calls) - before
# Somebody drawn without a chart is pending, with no call, wherever they would have stood.
chartless = [*everyone, {"account_id": UUID(int=13), "chart": (None, None, None, None),
                         "tie_break": uuid4()}]
before = len(calls)
cut["no chart among the drawn"] = [recommend(Said(bands), chartless, own, recommended=5),
                                   len(calls) - before]
# An unsupported pair is left out before the cut, so the five are the first five who are ready.
ready = [n for n in recommend(Said(some), everyone, own)[1]]
cut["unsupported left out first"] = [
    recommend(Said(some), everyone, own, recommended=5) == ["ready", ready[:5]],
    4 in ready or 7 in ready]
found["cut"] = cut
print(json.dumps(found))
"""


class RankingTests(unittest.TestCase):
    def test_the_ports_states_and_the_bands_order_recommendations(self) -> None:
        seen = last_json(under_discovery_settings(RANKING))
        # F07: no eligible candidate is an empty batch, with no provider call.
        self.assertEqual(seen["empty"], ["empty", []])
        self.assertEqual(seen["empty_calls"], 0)
        # D6: no port is unavailable; the port's states are the batch's.
        self.assertEqual(seen["none"], ["unavailable", []])
        self.assertEqual(seen["pending-chart"], ["pending", []])
        self.assertEqual(seen["engine-unavailable"], ["unavailable", []])
        self.assertEqual(seen["unsupported-contract"], ["empty", []])
        # SV3-P (its brief's D2 and D5): the best fit first, and within one fit the keyed order.
        for wanted in ("glow", "cool", "open"):
            with self.subTest(wanted=wanted):
                self.assertTrue(seen[wanted])
        # Acceptance check 2: each of these has the keyed order alone, after asking for every pair.
        for alone in ("nothing set", "no level", "importance 0", "ranking off"):
            with self.subTest(alone=alone):
                self.assertEqual(seen[alone], [True, 12])
        self.assertEqual(seen["off, unsupported left out"], [0, 0, 1, 0, 0, 1])
        # Acceptance check 4: one order for one viewer, day and set, however the rows were drawn.
        self.assertTrue(seen["same again"])
        self.assertEqual(len(seen["others"]), 6)
        for name, differs in seen["others"].items():
            with self.subTest(other=name):
                self.assertTrue(differs)

    def test_recommended_keeps_the_first_of_the_whole_order_and_judges_everyone_drawn(self) -> None:
        # AC3-A check 4's rule, without a database: the cut comes after the sort. Every drawn
        # pair is asked for, as before, and one that is pending or unavailable makes the list so
        # even where the first five would not hold it.
        cut = last_json(under_discovery_settings(RANKING))["cut"]
        self.assertEqual(cut["whole"], 12)
        self.assertTrue(cut["the first five of the whole order"])
        self.assertEqual(cut["every pair is asked for"], 12)
        self.assertTrue(cut["however they were drawn"])
        self.assertEqual(cut["each size"], [5, 11, 12, 12, 12])
        self.assertEqual(cut["pending outside the five"], ["pending", []])
        self.assertEqual(cut["unavailable outside the five"], ["unavailable", []])
        self.assertEqual(cut["asked for both"], 24)
        self.assertEqual(cut["no chart among the drawn"], [["pending", []], 12])
        self.assertEqual(cut["unsupported left out first"], [True, False])


class ExploreOrderTests(unittest.TestCase):
    """AC3-A (its brief's D2; DM-157, CS3): broader discovery's order for the day
    (``keys.explore_order``), with a key of its own and nothing of the viewer's priorities."""

    def test_the_place_is_a_mac_over_the_list_the_viewer_the_day_and_the_person(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import hashlib, hmac, inspect, json
from datetime import date
from uuid import uuid4
from django.conf import settings
from django.test import override_settings
from glow_discovery import keys
from glow_domain.priorities import CATEGORIES, Priority
viewer, candidate, day = uuid4(), uuid4(), date(2027, 1, 1)
def by_hand(salt, parts):
    # A second reading of the rule: HMAC-SHA256 under sha256(salt + SECRET_KEY).
    text = json.dumps(parts, separators=(",", ":"))
    key = hashlib.sha256((salt + settings.SECRET_KEY).encode()).digest()
    return hmac.new(key, text.encode(), hashlib.sha256).hexdigest()
place = keys.explore_order(viewer, day, candidate)
mine = ["discovery", str(viewer), "2027-01-01", str(candidate)]
own = {c: Priority(n, None, n == 9) for n, c in enumerate(CATEGORIES)}
found = {
    "by hand": place == by_hand("glow_discovery.discovery_order", mine),
    "the salt": keys.EXPLORE_SALT,
    "a salt of its own": len({keys.EXPLORE_SALT, keys.ORDER_SALT, keys.CURSOR_SALT}) == 3,
    "no salt begins another": not any(
        a != b and a.startswith(b)
        for a in (keys.EXPLORE_SALT, keys.ORDER_SALT, keys.CURSOR_SALT)
        for b in (keys.EXPLORE_SALT, keys.ORDER_SALT, keys.CURSOR_SALT)),
    "not recommended's salt": place != by_hand(keys.ORDER_SALT, mine),
    "the list is in it": place != by_hand(keys.EXPLORE_SALT, mine[1:]),
    "the day is in it": place != by_hand(keys.EXPLORE_SALT, [mine[0], mine[1], mine[3]]),
    "not recommended's order": [place != keys.order(viewer, day, ranking, held, candidate)
                                for ranking in (True, False) for held in ({}, own)],
    "another day": keys.explore_order(viewer, date(2027, 1, 2), candidate) != place,
    "another viewer": keys.explore_order(uuid4(), day, candidate) != place,
    "another person": keys.explore_order(viewer, day, uuid4()) != place,
    "the same again": keys.explore_order(viewer, day, candidate) == place,
    "what it takes": list(inspect.signature(keys.explore_order).parameters),
}
with override_settings(SECRET_KEY="another-key-of-the-tests-own-" + "x" * 40):
    found["the key"] = keys.explore_order(viewer, day, candidate) != place
print(json.dumps(found))
"""
            )
        )
        self.assertEqual(seen.pop("the salt"), "glow_discovery.discovery_order")
        # Nothing of the viewer's priorities, and no switch of theirs.
        self.assertEqual(seen.pop("what it takes"), ["viewer", "day", "candidate"])
        self.assertEqual(seen.pop("not recommended's order"), [True] * 4)
        for what, holds in seen.items():
            with self.subTest(what=what):
                self.assertTrue(holds)

    def test_broader_discovery_is_put_in_that_order_after_the_draw_and_in_python(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import json
from datetime import date
from types import SimpleNamespace
from uuid import UUID, uuid4
from glow_discovery import eligibility, keys, pages, policy, predicates
viewer, day = uuid4(), date(2027, 1, 1)
rows = [{"account_id": UUID(int=n), "tie_break": uuid4()} for n in range(1, 41)]
def explore(given, who=viewer, today=day):
    return [row["account_id"].int
            for row in pages._explore(who, given, SimpleNamespace(today=today))]
first = explore(rows)
expected = sorted(range(1, 41), key=lambda n: keys.explore_order(viewer, day, UUID(int=n)))
# Ten of them liked or passed: the other thirty stand as they stood.
left = [row for row in rows if row["account_id"].int not in first[:10]]
selection = policy.Selection(
    version="discovery.1.1.1.1.1.1.1", onboarding_consent="consent.onboarding.v1",
    narrowable={}, both_ways=True, distance_miles={"anywhere": None}, today=day)
print(json.dumps({
    "keyed": first == expected,
    "everyone": sorted(first) == list(range(1, 41)),
    "however drawn": explore(rows[::-1]) == first,
    "the others keep their order": explore(left) == first[10:],
    "another day": explore(rows, today=date(2027, 1, 2)) != first,
    "another viewer": explore(rows, who=uuid4()) != first,
    "not the draw": first != list(range(1, 41)),
    "in a statement": [name for name in ("SELECTION", "RECHECK", "PAIR", "VIEWER", "UNCONSUMED")
                       if "explore" in getattr(predicates, name).lower()],
    "a parameter": [name for name, value in eligibility.parameters(selection, viewer).items()
                    if isinstance(value, (bytes, bytearray, memoryview)) or "order" in name],
}))
"""
            )
        )
        self.assertEqual(seen.pop("in a statement"), [])
        self.assertEqual(seen.pop("a parameter"), [])
        for what, holds in seen.items():
            with self.subTest(what=what):
                self.assertTrue(holds)
        # ``create`` gives broader discovery that order, and recommendations the fit's.
        source = ast.unparse(modules()["pages.py"])
        for line in (
            "state, entries = ('ready' if rows else 'empty',"
            " _explore(account_id, rows, selection))",
            "keys.explore_order(viewer_id, selection.today, row['account_id'])",
            # The cut is the last thing the fit's order does, and nothing cuts the draw.
            "entries = [row for _, _, row in ranked][:selection.recommended]",
            "values.update(exclude_batch=exclude, limit=policy.BATCH_LIMIT)",
        ):
            with self.subTest(line=line):
                self.assertTrue(line in source)


class OrderKeyTests(unittest.TestCase):
    """SV3-P's D5: the key of recommendations' order within one fit (``keys.order``)."""

    def test_the_place_is_a_mac_over_exactly_what_the_brief_names(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import hashlib, hmac, json
from datetime import date
from uuid import UUID, uuid4
from django.conf import settings
from django.test import override_settings
from glow_discovery import keys
from glow_domain.priorities import CATEGORIES, Priority
viewer, candidate, day = uuid4(), uuid4(), date(2026, 12, 24)
own = {c: Priority(n, None if n % 2 else n + 1, n == 9) for n, c in enumerate(CATEGORIES)}
def by_hand(held, ranking=True):
    # A second reading of the rule: HMAC-SHA256 under sha256(salt + SECRET_KEY).
    text = json.dumps([str(viewer), "2026-12-24", ranking, held, str(candidate)],
                      separators=(",", ":"))
    key = hashlib.sha256(("glow_discovery.order" + settings.SECRET_KEY).encode()).digest()
    return hmac.new(key, text.encode(), hashlib.sha256).hexdigest()
place = keys.order(viewer, day, True, own, candidate)
off = keys.order(viewer, day, False, own, candidate)
ten = [[p.importance, p.level, p.number_one] for p in own.values()]
found = {"set": place == by_hand(ten), "ranking off": off == by_hand(ten, False) != place,
         "nothing": keys.order(viewer, day, True, {}, candidate) == by_hand("nothing-set"),
         "backwards": keys.order(viewer, day, True, dict(reversed(own.items())), candidate)
             == place,
         "salts": keys.ORDER_SALT != keys.CURSOR_SALT}
with override_settings(SECRET_KEY="another-key-of-the-tests-own-" + "x" * 40):
    found["key"] = keys.order(viewer, day, True, own, candidate) != place
# Each part of what is held changes the place: any category's importance, level or mark.
places = {place}
for category, held in own.items():
    for changed in (Priority(held.importance + 20, held.level, held.number_one),
                    Priority(held.importance, 77, held.number_one),
                    Priority(held.importance, held.level, not held.number_one)):
        places.add(keys.order(viewer, day, True, {**own, category: changed}, candidate))
found["parts"] = len(places)
# Neighbours swapping what they hold, and a level that reads as the next one's importance.
found["swapped"] = keys.order(viewer, day, True, {**own, "harmony": own["heat"],
                              "heat": own["harmony"]}, candidate) != place
print(json.dumps(found))
"""
            )
        )
        self.assertEqual(seen.pop("parts"), 31)
        for what, holds in seen.items():
            with self.subTest(what=what):
                self.assertTrue(holds)


class ZeroRuleTests(unittest.TestCase):
    """SV3-P's D3 (OD-102): one text, asked one way by each of the two functions."""

    def test_the_rule_is_one_function_asked_once_in_each_direction(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import json
from glow_discovery import predicates as p
print(json.dumps({
    "viewer": [p.viewer_accepts().count(p.spares("v", "c")),
               p.viewer_accepts().count(p.spares("c", "v"))],
    "candidate": [p.candidate_accepts().count(p.spares("c", "v")),
                  p.candidate_accepts().count(p.spares("v", "c"))],
    "statements": {name: [getattr(p, name).count(p.spares("v", "c")),
                          getattr(p, name).count(p.spares("c", "v"))]
                   for name in ("SELECTION", "RECHECK", "PAIR", "VIEWER", "UNCONSUMED")},
    "text": " ".join(p.spares("x", "y").split()),
}))
"""
            )
        )
        self.assertEqual(seen["viewer"], [1, 0])
        self.assertEqual(seen["candidate"], [1, 0])
        self.assertEqual(
            seen["statements"],
            {
                "SELECTION": [1, 1],
                "RECHECK": [1, 1],
                "PAIR": [1, 1],
                "VIEWER": [0, 0],
                "UNCONSUMED": [0, 0],
            },
        )
        self.assertEqual(
            seen["text"],
            "(NOT %(zero_rule)s OR NOT EXISTS ( SELECT 1 FROM glow_persistence_discoverypriority n"
            " JOIN glow_persistence_discoverypriority z ON z.category = n.category"
            " WHERE n.account_id = y.account_id AND n.number_one"
            " AND z.account_id = x.account_id AND z.importance = 0))",
        )

    def test_nothing_outside_the_predicates_reads_the_priorities_of_another(self) -> None:
        # The table's name, and its model's, in every module of the API but its own definition: the
        # predicates' one text and the viewer's own ten, and the owner's operations.
        found = {}
        for path in sorted(API_ROOT.rglob("*.py")):
            relative = path.relative_to(API_ROOT)
            if relative.parts[0] in {".venv", "tests"} or relative.parts[0] == "glow_persistence":
                continue
            text = path.read_text(encoding="utf-8")
            count = text.count("glow_persistence_discoverypriority") + text.count(
                "DiscoveryPriority"
            )
            if count:
                found[str(relative)] = count
        self.assertEqual(
            found, {"glow_discovery/predicates.py": 3, "glow_profiles/operations.py": 5}
        )

    def test_the_viewers_own_ten_come_with_the_selection_and_go_no_further(self) -> None:
        seen = last_json(
            under_discovery_settings(
                """
import json
from glow_discovery import pages, predicates as p
from glow_domain.priorities import Priority
raw = {"heat": [80, 91, True], "drive": [0, None, False]}
own = {"heat": Priority(80, 91, True), "drive": Priority(0, None, False)}
print(json.dumps({
    "read": [pages._own_priorities(raw) == own, pages._own_priorities(json.dumps(raw)) == own,
             pages._own_priorities(None) == {}],
    "of the viewer": "WHERE p.account_id = %(viewer)s" in p.OWN_PRIORITIES,
    "where": [name for name in ("VIEWER", "SELECTION", "RECHECK", "PAIR", "UNCONSUMED")
              if p.OWN_PRIORITIES in getattr(p, name)],
}))
"""
            )
        )
        self.assertEqual(seen["read"], [True, True, True])
        self.assertTrue(seen["of the viewer"])
        self.assertEqual(seen["where"], ["SELECTION"])
        source = ast.unparse(modules()["pages.py"])
        self.assertIn("own = _own_priorities(row.pop('own_priorities'))", source)


CONTRACT = """
import json, sys
sys.path.insert(0, "../../packages/contracts")
from datetime import UTC, datetime
from uuid import uuid4
from glow_discovery import contract
from glow_profiles.contract import Invalid, app_response
from runtime import valid

def parses(body):
    try:
        contract.parse_page_request(body)
        return True
    except Invalid:
        return False

found = {"valid": parses(b'{"collection": "recommendations", "cursor": null, "limit": 50}'),
         "integral": parses(b'{"collection": "discovery", "cursor": null, "limit": 5.0}')}
for name, body in {
    "extra": b'{"collection": "discovery", "cursor": null, "limit": 5, "x": 1}',
    "missing": b'{"collection": "discovery", "limit": 5}',
    "zero": b'{"collection": "discovery", "cursor": null, "limit": 0}',
    "over": b'{"collection": "discovery", "cursor": null, "limit": 51}',
    "fraction": b'{"collection": "discovery", "cursor": null, "limit": 1.5}',
    "text": b'{"collection": "discovery", "cursor": null, "limit": "5"}',
    "collection": b'{"collection": "everyone", "cursor": null, "limit": 5}',
    "long": b'{"collection": "discovery", "cursor": "' + b"a" * 101 + b'", "limit": 5}',
    "newline": b'{"collection": "discovery", "cursor": "abc\\\\n", "limit": 5}',
    "nan": b'{"collection": "discovery", "cursor": null, "limit": NaN}',
    "array": b'[]',
    "bytes": b'\\xff',
}.items():
    found[name] = parses(body)
fields = {
    "gender": {"value_ids": ["woman"], "own_words": "Synthetic words", "shown": False},
    "orientation": {"value_ids": ["not-stated"], "own_words": None, "shown": True},
    "looking_for": {"value_ids": ["long-term", "casual"], "own_words": None, "shown": True},
    "relationship_status": {"value_ids": ["single"], "own_words": None, "shown": True},
}
details = contract.details(fields, "New York-Newark-Jersey City, NY-NJ Metro Area")
found["details"] = details
found["details_text"] = contract.details(json.dumps(fields), None)
found["no_looking_for"] = contract.details({"gender": fields["gender"]}, "x")
profile = str(uuid4())
row = {"profile_id": profile, "display_name": "Synthetic Member", "age": 30,
       "bio": "A synthetic member.", "details": details}
card = contract.card(row, ["delivery-0123456789abcdef0123456789abcdef"], {"status": "pending"})
page = contract.page(
    collection="recommendations", batch_id=str(uuid4()), version=1, state="ready",
    items=[card], next_cursor=None,
    expires_at=datetime(2026, 11, 11, 20, 0, 1, 900, tzinfo=UTC),
)
envelope = app_response(page, str(uuid4()))
found["valid_page"] = valid("production", "AppResponse", envelope)
found["page_keys"] = sorted(page)
found["card_keys"] = sorted(card)
found["card_is_a_person_card"] = valid("production", "PersonCard", card)
found["page_kind"] = page["kind"]
found["expires_at"] = page["expires_at"]
empty = contract.page(collection="discovery", batch_id=str(uuid4()), version=1, state="empty",
                      items=[], next_cursor=None, expires_at=datetime(2026, 11, 11, tzinfo=UTC))
found["valid_empty"] = valid("production", "AppResponse", app_response(empty, str(uuid4())))
print(json.dumps(found))
"""


class ContractTests(unittest.TestCase):
    def test_the_request_is_a_closed_page_request(self) -> None:
        seen = last_json(under_discovery_settings(CONTRACT))
        self.assertTrue(seen["valid"])
        self.assertTrue(seen["integral"])
        for name in (
            "extra",
            "missing",
            "zero",
            "over",
            "fraction",
            "text",
            "collection",
            "long",
            "newline",
            "nan",
            "array",
            "bytes",
        ):
            with self.subTest(body=name):
                self.assertFalse(seen[name])

    def test_the_card_shows_only_what_display_allows(self) -> None:
        seen = last_json(under_discovery_settings(CONTRACT))
        details = seen["details"]
        # Gender's flag is off: not shown, own words included. Orientation is not stated: nothing
        # to show. "Looking for" always; relationship status while its flag is on.
        self.assertIsNone(details["gender"])
        self.assertIsNone(details["orientation"])
        self.assertEqual(details["looking_for"], ["long-term", "casual"])
        self.assertEqual(details["relationship_status"], {"value_ids": ["single"]})
        self.assertEqual(details["area_name"], "New York-Newark-Jersey City, NY-NJ Metro Area")
        self.assertEqual(seen["details_text"]["area_name"], None)
        # A card without "looking for" is left out (fails closed).
        self.assertIsNone(seen["no_looking_for"])

    def test_the_page_is_the_contracts_card_page(self) -> None:
        seen = last_json(under_discovery_settings(CONTRACT))
        self.assertTrue(seen["valid_page"])
        self.assertTrue(seen["valid_empty"])
        self.assertEqual(
            seen["page_keys"],
            [
                "batch_id",
                "collection",
                "expires_at",
                "items",
                "kind",
                "next_cursor",
                "state",
                "version",
            ],
        )
        # AC3-A (its brief's D2): the card in one piece, as ``PersonCard`` has it, and the page
        # under its own kind.
        self.assertEqual(seen["page_kind"], "person_card_page")
        self.assertTrue(seen["card_is_a_person_card"])
        self.assertEqual(
            seen["card_keys"],
            [
                "age",
                "compatibility",
                "details",
                "display_name",
                "media_delivery_refs",
                "profile_id",
                "summary",
            ],
        )
        # Whole seconds, a fraction dropped (never rounded up).
        self.assertEqual(seen["expires_at"], "2026-11-11T20:00:01Z")


BANDS = """
import json, sys
sys.path.insert(0, "../../packages/contracts")
from types import SimpleNamespace
from unittest import mock
from uuid import UUID, uuid4
from glow_discovery import contract, pages, policy
from glow_domain.compatibility import (
    CompatibilityStatus, FixtureCase, FixtureCompatibilityResult, sample_bands)
from glow_domain.identity import AccountId, ChartMapping, ChartMappingState, EngineChartReference
from glow_domain.priorities import CATEGORIES, Band
from glow_profiles.tx import Result
from runtime import valid

def result(case, bands=None):
    status = {"explicitly-synthetic-ready": "ready", "pending-chart": "pending",
              "engine-unavailable": "unavailable", "unsupported-contract": "unsupported"}[case]
    return FixtureCompatibilityResult(CompatibilityStatus(status), FixtureCase(case),
                                      policy.PROVENANCE, bands)

ten = sample_bands("fixture:a", "fixture:b")
found = {}
ready = contract.compatibility(result("explicitly-synthetic-ready", ten))
found["ready"] = ready
found["ready valid"] = valid("production", "PairCompatibility", ready)
found["names"] = list(ready["bands"]) == list(CATEGORIES)
found["words"] = ready["bands"] == {c: b.name.lower() for c, b in ten}
found["each word"] = sorted(contract.BAND_WORDS.values())
found["others"] = {case: contract.compatibility(result(case))
                   for case in ("pending-chart", "engine-unavailable", "unsupported-contract")}
found["others valid"] = all(valid("production", "PairCompatibility", given)
                            for given in found["others"].values())

# The source is the result's own: another result's is passed on as it says, and the contract then
# refuses it. So nothing in the route can call an answer the stand-in's.
def duck(status, bands=None, source="fixture"):
    return SimpleNamespace(status=CompatibilityStatus(status), bands=bands,
                           provenance=SimpleNamespace(source=source))
other = contract.compatibility(duck("ready", ten, source="another-source"))
found["the source is the result's"] = other["source"]
found["the contract refuses another"] = valid("production", "PairCompatibility", other)
def refusal(call):
    try:
        call()
    except Exception as error:
        return type(error).__name__
    return "no refusal"
found["nine"] = refusal(lambda: contract.compatibility(duck("ready", ten[:9])))
found["eleven"] = refusal(lambda: contract.compatibility(
    duck("ready", ten + (("trust", Band.GLOW),))))
found["none"] = refusal(lambda: contract.compatibility(duck("ready", None)))
found["a number for a band"] = refusal(lambda: contract.compatibility(
    duck("ready", tuple((c, 3) for c in CATEGORIES))))
found["another name"] = refusal(lambda: contract.compatibility(
    duck("ready", tuple(("passion" if c == "heat" else c, b) for c, b in ten))))
# A result that is not ready says its state alone, whatever else it carries.
found["pending with bands"] = contract.compatibility(duck("pending", ten))
found["ready said alone"] = refusal(lambda: contract.pair_state(CompatibilityStatus.READY))

# The step after the page's transaction.
def mapping(number):
    return ChartMapping(AccountId(str(UUID(int=number))), ChartMappingState.RESOLVED,
                        EngineChartReference(f"fixture:{number}"), "1", "1")
viewer = mapping(99)
def row(number, **more):
    return {"account_id": UUID(int=number), "chart": ("resolved", f"fixture:{number}", 1, 1),
            "media_ids": [], "profile_id": str(UUID(int=1000 + number)),
            "display_name": "Synthetic Member", "age": 30, "bio": "",
            "details": {"looking_for": ["long-term"], "gender": None, "orientation": None,
                        "relationship_status": None, "area_name": None}, **more}
asked, read = [], []
class Port:
    def __init__(self, case="explicitly-synthetic-ready", error=None):
        self.inner = policy.FixtureCompatibilityProvider("test", FixtureCase(case),
                                                         policy.PROVENANCE)
        self.error = error
    def evaluate_pair(self, request):
        asked.append([request.viewer.account_id.value, request.candidate.account_id.value,
                      request.eligibility_policy_version])
        if self.error is not None:
            raise self.error
        return self.inner.evaluate_pair(request)
def under(port):
    def give():
        read.append(1)
        return port
    return mock.patch.object(policy, "compatibility_port", give)
def bands(rows, port, who=viewer):
    del asked[:], read[:]
    with under(port):
        given = pages.bands(rows, who, "discovery.1.1.1.1.1.1.1")
    return [given, len(asked), len(read)]
VERSION = "discovery.1.1.1.1.1.1.1"
# The first page of recommendations: each row brings its answer, and nothing is asked or read.
kept = [row(n, pair=Port().inner.evaluate_pair(pages.CompatibilityRequest(
    viewer, mapping(n), VERSION))) for n in (1, 2, 3)]
step = {}
given, calls, reads = bands(kept, Port())
step["kept"] = [[g["status"] for g in given], calls, reads]
step["kept are the answers"] = given == [contract.compatibility(r["pair"]) for r in kept]
# Every other page: these rows alone, each once.
rows = [row(n) for n in (4, 5, 6, 7)]
given, calls, reads = bands(rows, Port())
step["asked"] = [[g["status"] for g in given], calls, reads]
step["asked for"] = asked == [[str(UUID(int=99)), str(UUID(int=n)), VERSION] for n in (4, 5, 6, 7)]
step["both ways the same"] = given[0]["bands"] == {c: b.name.lower() for c, b in
                                                    sample_bands("fixture:99", "fixture:4")}
step["valid"] = all(valid("production", "PairCompatibility", g) for g in given)
# Each answer of the port, in its card's place.
for case in ("pending-chart", "engine-unavailable", "unsupported-contract"):
    given, calls, reads = bands(rows[:2], Port(case))
    step[case] = [given, calls]
# No port selected: every card says unavailable, and nothing is asked.
step["no port"] = bands(rows[:2], None)
# A missing chart, the person's or the viewer's own: pending, with no call for that pair.
chartless = [rows[0], row(8, chart=(None, None, None, None)), rows[1]]
given, calls, reads = bands(chartless, Port())
step["a person without a chart"] = [[g["status"] for g in given], calls]
given, calls, reads = bands(rows[:2], Port(), who=None)
step["a viewer without a chart"] = [[g["status"] for g in given], calls]
# A chart that is held and not resolved is the port's to answer: pending, by its call.
given, calls, reads = bands([row(9, chart=("pending", None, 1, 1))], Port())
step["an unresolved chart"] = [[g["status"] for g in given], calls]
# A mixed page: the kept are not asked for again, the others once.
given, calls, reads = bands([kept[0], rows[0], kept[1]], Port())
step["mixed"] = [[g["status"] for g in given], calls, reads]
found["step"] = step

# The whole step, with a port that raises: provider_unavailable, by the exception's type alone.
SECRET = "a-synthetic-message-that-must-not-leave"
page = {"collection": "discovery", "batch_id": str(uuid4()), "version": 1, "state": "ready",
        "next_cursor": None, "expires_at": __import__("datetime").datetime(
            2027, 1, 1, 20, tzinfo=__import__("datetime").UTC)}
def served(rows, port, who=viewer):
    del asked[:], read[:]
    with under(port):
        return pages._with_photos_and_bands(Result("read", data={
            "page": dict(page), "rows": rows, "viewer": who, "policy": VERSION}))
raised = served(rows[:2], Port(error=RuntimeError(SECRET)))
found["raised"] = [raised.outcome, raised.code, raised.reason, raised.data, raised.ok,
                   SECRET in repr(raised)]
found["raised after one call"] = len(asked)
nine = served([row(1, pair=duck("ready", ten[:9]))], Port())
found["nine from the port"] = [nine.outcome, nine.code, nine.reason, nine.data]
good = served(rows[:2], Port())
found["served"] = [good.outcome, good.data["kind"], len(good.data["items"]),
                   valid("production", "PersonCardPage", good.data),
                   [set(item) for item in good.data["items"]] == [
                       {"profile_id", "display_name", "age", "summary", "media_delivery_refs",
                        "details", "compatibility"}] * 2]
# A refusal of the transaction passes through untouched, and nothing is asked.
refused = Result("refused", "stale_version", "stale:batch")
found["a refusal passes"] = [served.__name__ and pages._with_photos_and_bands(refused) is refused]
print(json.dumps(found))
"""


class BandTests(unittest.TestCase):
    """AC3-A (its brief's D3; DM-157, CS1): the pair's ten bands on a card, made up and named as
    such; ten or none; the source read from the port's result; and the step that adds them after
    the page's transaction."""

    seen: dict[str, Any] = {}

    @classmethod
    def setUpClass(cls) -> None:
        cls.seen = last_json(under_discovery_settings(BANDS))

    def test_a_ready_pair_gives_its_ten_bands_by_name_and_its_source(self) -> None:
        seen = self.seen
        self.assertEqual(sorted(seen["ready"]), ["bands", "source", "status"])
        self.assertEqual((seen["ready"]["status"], seen["ready"]["source"]), ("ready", "fixture"))
        self.assertTrue(seen["ready valid"])
        self.assertTrue(seen["names"])
        self.assertTrue(seen["words"])
        self.assertEqual(seen["each word"], ["cool", "glow", "open", "warm"])
        # Any other answer gives its state alone.
        self.assertEqual(
            seen["others"],
            {
                "pending-chart": {"status": "pending"},
                "engine-unavailable": {"status": "unavailable"},
                "unsupported-contract": {"status": "unsupported"},
            },
        )
        self.assertTrue(seen["others valid"])
        self.assertEqual(seen["pending with bands"], {"status": "pending"})
        self.assertEqual(seen["ready said alone"], "ValueError")

    def test_the_source_is_read_from_the_result_and_never_written_here(self) -> None:
        self.assertEqual(self.seen["the source is the result's"], "another-source")
        self.assertFalse(self.seen["the contract refuses another"])
        # No string in the module is the source's word: it comes with the result or not at all.
        for name, tree in modules().items():
            if name == "policy.py":
                # The port's own provenance is made there, with the fixture adapter.
                continue
            words = [
                node.value
                for node in ast.walk(tree)
                if isinstance(node, ast.Constant) and isinstance(node.value, str)
            ]
            with self.subTest(module=name):
                self.assertNotIn("fixture", words)
        self.assertIn(
            "'source': str(result.provenance.source)", ast.unparse(modules()["contract.py"])
        )

    def test_ten_or_none(self) -> None:
        for given in ("nine", "eleven", "none", "another name"):
            with self.subTest(given=given):
                self.assertEqual(self.seen[given], "ValueError")
        self.assertIn(self.seen["a number for a band"], ("ValueError", "KeyError"))
        # From the port itself, after the transaction: refused as any error of the port's.
        self.assertEqual(
            self.seen["nine from the port"], ["error", "provider_unavailable", "ValueError", None]
        )

    def test_the_first_page_of_recommendations_asks_for_no_pair_again(self) -> None:
        step = self.seen["step"]
        # Three answers kept by the order: none asked for, and the port is not even read.
        self.assertEqual(step["kept"], [["ready", "ready", "ready"], 0, 0])
        self.assertTrue(step["kept are the answers"])
        self.assertEqual(step["mixed"], [["ready", "ready", "ready"], 1, 1])

    def test_every_other_page_asks_for_its_own_pairs_alone_each_once(self) -> None:
        step = self.seen["step"]
        self.assertEqual(step["asked"], [["ready"] * 4, 4, 1])
        self.assertTrue(step["asked for"])
        self.assertTrue(step["both ways the same"])
        self.assertTrue(step["valid"])
        for case, state in (
            ("pending-chart", "pending"),
            ("engine-unavailable", "unavailable"),
            ("unsupported-contract", "unsupported"),
        ):
            with self.subTest(case=case):
                # One that is not ready leaves its card in place, which says so.
                self.assertEqual(step[case], [[{"status": state}] * 2, 2])
        self.assertEqual(step["no port"], [[{"status": "unavailable"}] * 2, 0, 1])
        self.assertEqual(step["a person without a chart"], [["ready", "pending", "ready"], 2])
        self.assertEqual(step["a viewer without a chart"], [["pending", "pending"], 0])
        self.assertEqual(step["an unresolved chart"], [["pending"], 1])
        served = self.seen["served"]
        self.assertEqual(served, ["read", "person_card_page", 2, True, True])
        self.assertEqual(self.seen["a refusal passes"], [True])

    def test_a_port_that_raises_is_provider_unavailable_by_its_type_alone(self) -> None:
        outcome, code, reason, data, ok, leaked = self.seen["raised"]
        self.assertEqual(
            (outcome, code, reason, data, ok),
            ("error", "provider_unavailable", "RuntimeError", None, False),
        )
        # The exception's message goes nowhere.
        self.assertFalse(leaked)
        self.assertEqual(self.seen["raised after one call"], 1)

    def test_the_port_is_asked_in_one_place_and_under_a_lock_only_where_it_was(self) -> None:
        tree = modules()["pages.py"]
        functions = {
            node.name: node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)
        }

        def calls(node: ast.AST) -> set[str]:
            return {ast.unparse(n.func) for n in ast.walk(node) if isinstance(n, ast.Call)}

        asking = sorted(
            name for name, node in functions.items() if "port.evaluate_pair" in calls(node)
        )
        self.assertEqual(asking, ["_ask"])
        users = sorted(name for name, node in functions.items() if "_ask" in calls(node))
        self.assertEqual(users, ["_recommend", "bands"])
        bodies = {}
        for name in ("create", "continue_page"):
            outer = functions[name]
            body = next(item for item in outer.body if isinstance(item, ast.FunctionDef))
            bodies[name] = calls(body)
            # What each returns is the step after its transaction, over that transaction.
            self.assertEqual(
                ast.unparse(outer.body[-1]), "return _with_photos_and_bands(run(body, probe))"
            )
        # Under the viewer's lock the port is asked only by the order of recommendations, as it
        # was before AC3-A; a page with a cursor asks nothing there.
        for name, found in bodies.items():
            with self.subTest(transaction=name):
                for word in ("bands", "_ask", "photos", "policy.compatibility_port"):
                    self.assertNotIn(word, found)
        self.assertIn("_recommend", bodies["create"])
        self.assertNotIn("_recommend", bodies["continue_page"])
        # Nothing of a pair is written: a batch and its entries take the columns they took.
        written = {
            ast.unparse(node.func): sorted(k.arg or "" for k in node.keywords)
            for node in ast.walk(tree)
            if isinstance(node, ast.Call)
            and ast.unparse(node.func)
            in ("RecommendationEntry", "RecommendationBatch.objects.create")
        }
        self.assertEqual(
            written,
            {
                "RecommendationBatch.objects.create": [
                    "account_id",
                    "blocks_version",
                    "collection",
                    "eligibility_version",
                    "expires_at",
                    "id",
                    "limit",
                    "policy_version",
                    "preferences_version",
                    "state",
                ],
                "RecommendationEntry": [
                    "batch",
                    "candidate_blocks_version",
                    "candidate_eligibility_version",
                    "candidate_id",
                    "candidate_preferences_version",
                    "position",
                ],
            },
        )
        # The recheck brings the charts, as the selection does.
        seen = last_json(
            under_discovery_settings(
                "import json\nfrom glow_discovery import predicates as p\n"
                "chart = p.CHART_COLUMNS.format(name='chart')\n"
                "print(json.dumps({name: chart in getattr(p, name)"
                " for name in ('SELECTION', 'RECHECK', 'VIEWER', 'PAIR')}))"
            )
        )
        self.assertEqual(seen, {"SELECTION": True, "RECHECK": True, "VIEWER": True, "PAIR": False})


class AgeCeilingTests(unittest.TestCase):
    """ADULT's age ceiling (the SV3 brief's D3; DM-62 Y1 and Y3; Codex's CX3)."""

    def test_the_ceiling_is_candidate_profile_ages_maximum_in_the_production_schema(self) -> None:
        # A later change to either side is seen here: the card's age is bounded by ADULT's
        # ceiling, and the contract's maximum must be that same number.
        import json

        from glow_domain import profile_settings as ps

        schema = json.loads(
            (
                API_ROOT.parents[1] / "packages/contracts/production/gapp-api-v1.schema.json"
            ).read_text(encoding="utf-8")
        )
        age = schema["$defs"]["CandidateProfile"]["properties"]["age"]
        self.assertEqual(age["type"], "integer")
        self.assertEqual(age["maximum"], ps.AGE_CEILING)
        self.assertEqual(ps.AGE_CEILING, 150)

    def test_adult_bounds_the_age_its_date_gives_for_every_reader(self) -> None:
        # The ceiling is inside ADULT, in ``MEMBER``'s one ``adult`` column, which the selection,
        # every page's recheck, the viewer's read and the trusted adapter's pair read all share;
        # it is imported, not written again.
        seen = last_json(
            under_discovery_settings(
                """
import json
from glow_discovery import predicates
from glow_domain import profile_settings as ps
member = predicates.MEMBER
start = member.index("(s.state = ANY(%(adult_states)s)")
adult = member[start:member.index(" AS adult,", start)]
age = predicates.AGE.format(birth="s.birth_date")
print(json.dumps({
    "ceiling": f"AND {age} <= {ps.AGE_CEILING})" in adult,
    "readers": [s.count("SELECT a.id AS account_id") for s in (
        predicates.SELECTION, predicates.RECHECK, predicates.PAIR, predicates.VIEWER)],
    "member_states": "adult IS TRUE" in predicates.member_states("x"),
    "pair_reads_adult": "v.adult" in predicates.PAIR and "c.adult" in predicates.PAIR,
    "imported": "profile_settings as ps" in open(predicates.__file__).read(),
}))
"""
            )
        )
        self.assertTrue(seen["ceiling"])
        self.assertEqual(seen["readers"], [2, 2, 2, 1])
        self.assertTrue(seen["member_states"])
        self.assertTrue(seen["pair_reads_adult"])
        self.assertTrue(seen["imported"])


class StructureTests(unittest.TestCase):
    def test_no_log_line_carries_a_value(self) -> None:
        for name, tree in modules().items():
            for node in ast.walk(tree):
                if (
                    isinstance(node, ast.Call)
                    and isinstance(node.func, ast.Attribute)
                    and isinstance(node.func.value, ast.Name)
                    and node.func.value.id == "logger"
                ):
                    with self.subTest(module=name, line=node.lineno):
                        self.assertIsInstance(node.args[0], ast.Constant)
                        for argument in node.args[1:]:
                            # Only a refusal's reason code, or a contract code's name.
                            self.assertIn(
                                ast.unparse(argument), ("result.reason", "INVALID_REQUEST")
                            )
        self.assertNotIn("print(", (DISCOVERY / "pages.py").read_text(encoding="utf-8"))

    def test_each_page_transaction_takes_the_account_row_first(self) -> None:
        tree = modules()["pages.py"]
        firsts: dict[str, str] = {}
        for node in ast.walk(tree):
            if isinstance(node, ast.FunctionDef) and node.name in ("create", "continue_page"):
                body = next(item for item in node.body if isinstance(item, ast.FunctionDef))
                first = next(item for item in body.body if isinstance(item, ast.Expr))
                assert isinstance(first.value, ast.Call)
                firsts[node.name] = ast.unparse(first.value.func)
        self.assertEqual(firsts, {"create": "lock_account", "continue_page": "read_account_shared"})

    def test_every_pointer_is_taken_through_the_settings_store_once(self) -> None:
        # D19: glow_discovery locks no pointer itself (no code string names the pointer's table or
        # takes a row lock), and takes every setting it reads in one read_shared call, which each
        # page's transaction makes once, first after the account row.
        for name, tree in modules().items():
            docstrings = {
                id(node.body[0].value)
                for node in ast.walk(tree)
                if isinstance(node, ast.Module | ast.FunctionDef | ast.ClassDef)
                and node.body
                and isinstance(node.body[0], ast.Expr)
                and isinstance(node.body[0].value, ast.Constant)
            }
            strings = [
                node.value.lower()
                for node in ast.walk(tree)
                if isinstance(node, ast.Constant)
                and isinstance(node.value, str)
                and id(node) not in docstrings
            ]
            for word in ("policyrevision", "for share", "for update"):
                with self.subTest(module=name, word=word):
                    self.assertFalse(any(word in text for text in strings))
        calls = [
            node
            for node in ast.walk(modules()["pages.py"])
            if isinstance(node, ast.Call) and ast.unparse(node.func).endswith("read_shared")
        ]
        self.assertEqual(len(calls), 1)
        self.assertEqual(ast.unparse(calls[0].args[1]), "policy.SELECTION_SETTINGS")

    def test_the_statements_select_no_private_value(self) -> None:
        seen = last_json(
            under_discovery_settings(
                "import json\nfrom glow_discovery import predicates\n"
                "print(json.dumps({'card': predicates.CARD, 'names': list(predicates.CARD_NAMES)}))"
            )
        )
        for word in ("birth_date", "latitude", "longitude", "lat,", "lon,", "area_id", "miles"):
            with self.subTest(word=word):
                self.assertFalse(word in seen["card"])
        self.assertNotIn("area_id", seen["names"])
        self.assertNotIn("birth_date", seen["names"])

    def test_mypy_checks_the_discovery_slice(self) -> None:
        self.assertIn('"glow_discovery"', (API_ROOT / "pyproject.toml").read_text())


if __name__ == "__main__":
    unittest.main()
