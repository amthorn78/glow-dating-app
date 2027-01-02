"""SV2 Stage A, D2: the settings' closed schemas, launch defaults and fixed limits (pure; the
proof's profile suite publishes through the store on PostgreSQL)."""

import ast
import copy
import importlib.util
import re
import unittest
from pathlib import Path
from typing import Any

from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps

API_ROOT = Path(__file__).resolve().parents[1]
SEED_MIGRATION = API_ROOT / "glow_persistence" / "migrations" / "0007_settings_launch_defaults.py"
POLICY_VERSION = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]*$")


def seed_module() -> Any:
    spec = importlib.util.spec_from_file_location("seed_0007", SEED_MIGRATION)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def crossing(name: str, change: Any) -> tuple[str, ...]:
    content = copy.deepcopy(ps.LAUNCH_DEFAULTS[name])
    change(content)
    return ps.publication_refusals(
        name,
        content,
        ps.LAUNCH_DEFAULTS[name],
        onboarding_consent_version=ps.policy_version(ps.ONBOARDING_CONSENT, 1),
    )


class LaunchDefaultTests(unittest.TestCase):
    def test_every_setting_has_a_launch_default_that_its_schema_accepts(self) -> None:
        self.assertEqual(set(ps.LAUNCH_DEFAULTS), set(ps.ALL_SETTINGS))
        for name in ps.ALL_SETTINGS:
            with self.subTest(setting=name):
                self.assertEqual(ps.publication_refusals(name, ps.LAUNCH_DEFAULTS[name]), ())
                # Republishing the current content is allowed (no fixed limit crossed).
                self.assertEqual(
                    ps.publication_refusals(
                        name,
                        ps.LAUNCH_DEFAULTS[name],
                        ps.LAUNCH_DEFAULTS[name],
                        onboarding_consent_version=ps.policy_version(ps.ONBOARDING_CONSENT, 1),
                    ),
                    (),
                )

    def test_the_launch_values_are_od60s_and_od61s(self) -> None:
        ids = {
            field: [v["id"] for v in ps.LAUNCH_DEFAULTS[name]["values"]]
            for field, name in ps.LIST_SETTINGS.items()
        }
        self.assertEqual(ids["gender"], ["woman", "man", "non-binary"])
        self.assertEqual(
            ids["looking_for"],
            ["long-term", "short-term", "casual", "new-friends", "figuring-it-out"],
        )
        self.assertEqual(
            ids["relationship_status"],
            ["single", "separated-or-divorcing", "partnered-open-or-non-monogamous"],
        )
        # OD-60 names no starting orientation list: none is invented.
        self.assertEqual(ids["orientation"], [])
        limits = {f: ps.LAUNCH_DEFAULTS[n]["pick_limit"] for f, n in ps.LIST_SETTINGS.items()}
        self.assertEqual(
            limits, {"gender": 1, "orientation": 1, "looking_for": None, "relationship_status": 1}
        )
        self.assertTrue(all(ps.LAUNCH_DEFAULTS[ps.NARROWING]["narrowable"].values()))
        self.assertEqual(
            ps.LAUNCH_DEFAULTS[ps.AGE_RANGE],
            {"default_minimum": 18, "default_maximum": None, "direction": "both_ways"},
        )
        location = ps.LAUNCH_DEFAULTS[ps.LOCATION]
        self.assertTrue(location["chosen_area"] and location["approximate_location"])
        # OD-60 names no distance choices: one that filters nothing.
        self.assertEqual([c["id"] for c in location["distance_choices"]], ["anywhere"])
        for name in (ps.RESURFACING, ps.UNDO, ps.REMATCH):
            self.assertFalse(ps.LAUNCH_DEFAULTS[name]["enabled"])
        history = ps.LAUNCH_DEFAULTS[ps.HISTORY]
        self.assertTrue(all(history[cause] == "read_only" for cause in ps.HISTORY_CAUSES))
        self.assertEqual(ps.LAUNCH_DEFAULTS[ps.STAFF_APPROVAL]["enabled"], False)
        self.assertEqual(ps.LAUNCH_REASONS[ps.STAFF_APPROVAL], "OD-61")
        # SV2 Stage B (DM-57 U10): the media policy's seed reason is development-media-1.
        self.assertEqual(ps.LAUNCH_REASONS[ps.MEDIA_POLICY], "development-media-1")
        # SV2-R (OD-68): the photo check's toggle is seeded with the reason OD-68, off.
        self.assertEqual(ps.LAUNCH_REASONS[ps.PHOTO_CHECK], "OD-68")
        self.assertEqual(ps.LAUNCH_DEFAULTS[ps.PHOTO_CHECK], {"enabled": False})
        # SV2-L (OD-64): the change limits are seeded with the reason OD-64.
        self.assertEqual(ps.LAUNCH_REASONS[ps.CHANGE_LIMITS], "OD-64")
        # SV3-P (OD-87): the discovery priorities are seeded with the reason OD-87.
        self.assertEqual(ps.LAUNCH_REASONS[ps.PRIORITIES], "OD-87")
        # SV2-S (OD-114): the starting points are seeded with the reason OD-114.
        self.assertEqual(ps.LAUNCH_REASONS[ps.STARTING_POINTS], "OD-114")
        # AC3-A (DM-157): Recommended holds 20, seeded with the reason DM-157.
        self.assertEqual(ps.LAUNCH_REASONS[ps.RECOMMENDED], "DM-157")
        self.assertEqual(ps.LAUNCH_DEFAULTS[ps.RECOMMENDED], {"size": 20})
        self.assertEqual(
            {
                ps.LAUNCH_REASONS[name]
                for name in ps.ALL_SETTINGS
                if name
                not in (
                    ps.STAFF_APPROVAL,
                    ps.MEDIA_POLICY,
                    ps.PHOTO_CHECK,
                    ps.CHANGE_LIMITS,
                    ps.PRIORITIES,
                    ps.STARTING_POINTS,
                    ps.RECOMMENDED,
                )
            },
            {"OD-60"},
        )

    def test_the_development_wording_says_what_d6_asks(self) -> None:
        onboarding = ps.LAUNCH_DEFAULTS[ps.ONBOARDING_CONSENT]["text"]
        sensitive = ps.LAUNCH_DEFAULTS[ps.SENSITIVE_CONSENT]["text"]
        for text in (onboarding, sensitive):
            self.assertTrue(text.startswith("Development text"))
        self.assertIn("can reveal your sexual orientation", onboarding)
        self.assertIn("stays readable", onboarding)
        self.assertIn("learns it about everyone they are shown", sensitive)

    def test_the_seed_migration_holds_the_same_content(self) -> None:
        seed = seed_module()
        # SV2 Stage B: 0007 holds every setting but the media policy, which 0009 seeds.
        self.assertEqual(seed.SEED, {name: ps.LAUNCH_DEFAULTS[name] for name in ps.SEEDED_BY_0007})
        self.assertEqual(
            seed.REASONS, {name: ps.LAUNCH_REASONS[name] for name in ps.SEEDED_BY_0007}
        )
        self.assertEqual(seed.LAUNCH_SUBJECT, ps.LAUNCH_SUBJECT)
        tree = ast.parse(SEED_MIGRATION.read_text(encoding="utf-8"))
        names = {node.attr for node in ast.walk(tree) if isinstance(node, ast.Attribute)}
        # No outbox event is seeded: nothing has been published yet.
        self.assertNotIn("OutboxEvent", SEED_MIGRATION.read_text(encoding="utf-8"))
        self.assertIn("RunPython", names)

    def test_labels_are_the_contracts_policy_versions(self) -> None:
        for name in ps.ALL_SETTINGS:
            self.assertRegex(ps.policy_version(name, 1), POLICY_VERSION)
        version = ps.catalog_version({name: 3 for name in ps.CATALOG_SETTINGS})
        self.assertEqual(version, "catalog.3.3.3.3.3.3.3.3")
        self.assertRegex(version, POLICY_VERSION)
        self.assertLessEqual(len(version), 100)


class FixedLimitTests(unittest.TestCase):
    """D2: a publication that crosses a fixed limit is refused, naming the limit."""

    def test_each_fixed_limit_refuses_its_crossing(self) -> None:
        def add(value_id: str, retired: bool = False) -> Any:
            return lambda c: c["values"].append(
                {"id": value_id, "label": "Fixture", "retired": retired}
            )

        def setter(**changes: Any) -> Any:
            return lambda c: c.update(changes)

        cases = (
            (ps.GENDER_LIST, ps.LIST_RESERVED_VALUE, add("all")),
            (ps.GENDER_LIST, ps.LIST_RESERVED_VALUE, add("not-stated")),
            (ps.GENDER_LIST, ps.LIST_VALUE_REMOVED, lambda c: c["values"].pop(0)),
            (ps.GENDER_LIST, ps.MATCHING_USES_LIST_VALUES, setter(matching="own_words")),
            (
                ps.LOOKING_FOR_LIST,
                ps.LIST_LIVE_VALUES,
                lambda c: c["values"].extend(
                    {"id": f"many-{i}", "label": "Many", "retired": False} for i in range(46)
                ),
            ),
            (ps.AGE_RANGE, ps.AGE_FLOOR_18, setter(default_minimum=17)),
            (ps.AGE_RANGE, ps.AGE_FLOOR_18, setter(default_maximum=17)),
            (ps.LOCATION, ps.NO_COORDINATES_OR_DISTANCE, setter(store_coordinates=True)),
            (ps.LOCATION, ps.NO_COORDINATES_OR_DISTANCE, setter(show_distance=True)),
            (ps.REMATCH, ps.REMATCH_NEVER_AFTER_BLOCK_OR_REPORT, setter(after_block=True)),
            (ps.REMATCH, ps.REMATCH_NEVER_AFTER_BLOCK_OR_REPORT, setter(after_report=True)),
            (ps.HISTORY, ps.UNMATCH_BLOCK_HIDDEN, setter(unmatch="read_only")),
            (ps.HISTORY, ps.UNMATCH_BLOCK_HIDDEN, setter(block="read_only")),
            (ps.HISTORY, ps.DELETION_AS_UNMATCH, setter(deletion="read_only")),
            (ps.NARROWING, ps.SHOW_ME_NEVER_SHOWN, setter(show_me_shown=True)),
            (ps.NARROWING, ps.NOT_STATED_KEEP_ALL_ONLY, setter(not_stated_seen_by="everyone")),
            (
                ps.STAFF_APPROVAL,
                ps.STAFF_APPROVAL_IDENTITY_ONLY,
                setter(stands_in_for=["identity_verification", "adult_check"]),
            ),
        )
        for name, limit, change in cases:
            with self.subTest(setting=name, limit=limit):
                self.assertIn(limit, crossing(name, change))
                self.assertIn(limit, ps.FIXED_LIMITS)

    def test_fifty_live_values_are_allowed_and_retired_ones_do_not_count(self) -> None:
        content = copy.deepcopy(ps.LAUNCH_DEFAULTS[ps.LOOKING_FOR_LIST])
        content["values"] += [{"id": f"m-{i}", "label": "M", "retired": False} for i in range(45)]
        self.assertEqual(
            ps.publication_refusals(
                ps.LOOKING_FOR_LIST, content, ps.LAUNCH_DEFAULTS[ps.LOOKING_FOR_LIST]
            ),
            (),
        )
        content["values"].append({"id": "m-retired", "label": "M", "retired": True})
        self.assertEqual(ps.publication_refusals(ps.LOOKING_FOR_LIST, content), ())
        content["values"].append({"id": "m-51", "label": "M", "retired": False})
        self.assertIn(ps.LIST_LIVE_VALUES, ps.publication_refusals(ps.LOOKING_FOR_LIST, content))

    def test_h_made_more_readable_needs_new_consent_wording(self) -> None:
        hidden = copy.deepcopy(ps.LAUNCH_DEFAULTS[ps.HISTORY])
        hidden["own_pause"] = "hidden"
        v1 = ps.policy_version(ps.ONBOARDING_CONSENT, 1)
        v2 = ps.policy_version(ps.ONBOARDING_CONSENT, 2)
        # Less readable: no consent needed.
        self.assertEqual(
            ps.publication_refusals(
                ps.HISTORY, hidden, ps.LAUNCH_DEFAULTS[ps.HISTORY], onboarding_consent_version=v1
            ),
            (),
        )
        readable = copy.deepcopy(hidden)
        readable["own_pause"] = "read_only"
        # More readable, naming the same wording as before: refused.
        self.assertIn(
            ps.MORE_READABLE_NEEDS_CONSENT,
            ps.publication_refusals(ps.HISTORY, readable, hidden, onboarding_consent_version=v1),
        )
        # Naming a version that is not the current one: refused.
        readable["consent_policy_version"] = v2
        self.assertIn(
            ps.MORE_READABLE_NEEDS_CONSENT,
            ps.publication_refusals(ps.HISTORY, readable, hidden, onboarding_consent_version=v1),
        )
        # Naming the current, new wording: allowed.
        self.assertEqual(
            ps.publication_refusals(ps.HISTORY, readable, hidden, onboarding_consent_version=v2),
            (),
        )

    def test_h_cannot_cross_its_limit_in_two_publications(self) -> None:
        # C2 (DM-55, Z6): a publication that makes nothing more readable keeps the version the
        # current setting names, so the label cannot move first and a cause become readable after.
        hidden = copy.deepcopy(ps.LAUNCH_DEFAULTS[ps.HISTORY])
        hidden["own_pause"] = "hidden"
        v1 = ps.policy_version(ps.ONBOARDING_CONSENT, 1)
        v2 = ps.policy_version(ps.ONBOARDING_CONSENT, 2)
        # The first step: the label alone moves to the current version. Refused.
        relabelled = copy.deepcopy(hidden)
        relabelled["consent_policy_version"] = v2
        self.assertEqual(
            ps.publication_refusals(ps.HISTORY, relabelled, hidden, onboarding_consent_version=v2),
            (ps.MORE_READABLE_NEEDS_CONSENT,),
        )
        # The second step, had the first applied, names the version already accepted: refused.
        readable = copy.deepcopy(relabelled)
        readable["own_pause"] = "read_only"
        self.assertIn(
            ps.MORE_READABLE_NEEDS_CONSENT,
            ps.publication_refusals(
                ps.HISTORY, readable, relabelled, onboarding_consent_version=v2
            ),
        )
        # Less readable with the label kept, or no change at all: allowed.
        self.assertEqual(
            ps.publication_refusals(
                ps.HISTORY, hidden, ps.LAUNCH_DEFAULTS[ps.HISTORY], onboarding_consent_version=v2
            ),
            (),
        )
        self.assertEqual(
            ps.publication_refusals(ps.HISTORY, hidden, hidden, onboarding_consent_version=v1), ()
        )

    def test_the_photo_checks_toggle_has_a_closed_schema(self) -> None:
        # SV2-R (its brief's R2 and acceptance check 7; OD-68): one boolean, ``enabled``, and
        # nothing else; either value publishes, and anything else is refused before any write.
        self.assertIn(ps.PHOTO_CHECK, ps.ALL_SETTINGS)
        for enabled in (False, True):
            with self.subTest(enabled=enabled):
                self.assertEqual(ps.publication_refusals(ps.PHOTO_CHECK, {"enabled": enabled}), ())
                self.assertEqual(
                    ps.publication_refusals(
                        ps.PHOTO_CHECK, {"enabled": enabled}, {"enabled": not enabled}
                    ),
                    (),
                )
        for broken in (
            {},
            {"enabled": 1},
            {"enabled": 0},
            {"enabled": "true"},
            {"enabled": None},
            {"enabled": True, "check": "fixture"},
            {"on": True},
            [True],
            True,
            None,
        ):
            with self.subTest(content=broken):
                self.assertEqual(ps.publication_refusals(ps.PHOTO_CHECK, broken), (ps.SCHEMA,))

    def test_the_photo_checks_pointer_sorts_where_d19_needs_it(self) -> None:
        # SV2-R (D19): run_check and the recheck take consent.onboarding, the toggle and the
        # media policy in one read_shared call, so the toggle sorts between the two.
        self.assertLess(ps.ONBOARDING_CONSENT, ps.PHOTO_CHECK)
        self.assertLess(ps.PHOTO_CHECK, ps.MEDIA_POLICY)
        self.assertEqual(
            sorted([ps.MEDIA_POLICY, ps.PHOTO_CHECK, ps.ONBOARDING_CONSENT]),
            [ps.ONBOARDING_CONSENT, ps.PHOTO_CHECK, ps.MEDIA_POLICY],
        )

    def test_the_change_limits_launch_values_are_od64s(self) -> None:
        # SV2-L (its brief's D2): two changes in 30 days to each of the three fields, one correction
        # of the birth date, and two returns within 90 days for the review.
        two_in_thirty = {"changes": 2, "days": 30}
        self.assertEqual(
            ps.LAUNCH_DEFAULTS[ps.CHANGE_LIMITS],
            {
                "fields": {
                    "gender": two_in_thirty,
                    "orientation": two_in_thirty,
                    "relationship_status": two_in_thirty,
                },
                "birth_date": {"corrections": 1},
                "review": {"returns": 2, "days": 90},
            },
        )

    def test_each_change_limit_stays_in_its_range_by_name(self) -> None:
        # SV2-L (its brief's D2 and acceptance check 5; DM-119): each number at both ends of its
        # range publishes; a whole one beyond either end, by one step or by any, is refused by the
        # limit's own name alone.
        def field(name: str, key: str) -> Any:
            return lambda content, number: content["fields"][name].update({key: number})

        def part(name: str, key: str) -> Any:
            return lambda content, number: content[name].update({key: number})

        ranges: list[tuple[str, int, int, Any]] = [
            *(
                (limit, low, high, field(name, key))
                for name in ("gender", "orientation", "relationship_status")
                for key, limit, low, high in (
                    ("changes", "change_limit_changes_1_to_5", 1, 5),
                    ("days", "change_limit_days_30_to_365", 30, 365),
                )
            ),
            ("birth_date_corrections_1_to_3", 1, 3, part("birth_date", "corrections")),
            ("change_review_returns_2_to_5", 2, 5, part("review", "returns")),
            ("change_review_days_60_to_180", 60, 180, part("review", "days")),
        ]
        for limit, low, high, put in ranges:
            self.assertIn(limit, ps.FIXED_LIMITS)
            for number, refused in (
                (low, ()),
                (high, ()),
                (low - 1, (limit,)),
                (high + 1, (limit,)),
                (-1, (limit,)),
                (10**12, (limit,)),
            ):
                with self.subTest(limit=limit, number=number):
                    self.assertEqual(
                        crossing(ps.CHANGE_LIMITS, lambda c, n=number, p=put: p(c, n)), refused
                    )

    def test_looking_for_can_have_no_change_limit(self) -> None:
        # SV2-L (its brief's D2): the schema has no key for it, and says so by the limit's name.
        limit = {"changes": 5, "days": 30}
        self.assertEqual(
            crossing(ps.CHANGE_LIMITS, lambda c: c["fields"].update(looking_for=limit)),
            ("looking_for_has_no_change_limit",),
        )
        self.assertIn("looking_for_has_no_change_limit", ps.FIXED_LIMITS)

    def test_the_change_limits_have_a_closed_schema(self) -> None:
        # SV2-L: the three fields always have a limit, so none can be left out or be null; and a
        # number is a whole one.
        def without(*path: str) -> Any:
            def change(content: Any) -> None:
                for key in path[:-1]:
                    content = content[key]
                del content[path[-1]]

            return change

        broken: list[Any] = [
            without("fields"),
            without("birth_date"),
            without("review"),
            *(without("fields", name) for name in ps.LIMITED_FIELDS),
            without("fields", "gender", "days"),
            without("review", "returns"),
            lambda c: c["fields"].update(gender=None),
            lambda c: c["fields"].update(birth_date={"changes": 2, "days": 30}),
            lambda c: c["fields"]["gender"].update(hours=1),
            lambda c: c["birth_date"].update(days=30),
            lambda c: c["review"].update(enabled=False),
            *(
                lambda c, n=number: c["fields"]["orientation"].update(changes=n)
                for number in (None, True, "2", 2.0)
            ),
            lambda c: c["birth_date"].update(corrections=None),
            lambda c: c["review"].update(days=None),
        ]
        for index, change in enumerate(broken):
            with self.subTest(change=index):
                self.assertEqual(crossing(ps.CHANGE_LIMITS, change), (ps.SCHEMA,))
        for content in (None, True, [], {"fields": []}):
            with self.subTest(content=content):
                self.assertEqual(ps.publication_refusals(ps.CHANGE_LIMITS, content), (ps.SCHEMA,))

    def test_the_change_limits_pointer_sorts_where_d19_needs_it(self) -> None:
        # SV2-L (its brief's D3; D19): after the age range and before the gender list, so it is
        # taken with the catalog's in one call, and after both consents.
        names = [
            *ps.CATALOG_SETTINGS,
            ps.ONBOARDING_CONSENT,
            ps.SENSITIVE_CONSENT,
            ps.CHANGE_LIMITS,
        ]
        place = sorted(names).index(ps.CHANGE_LIMITS)
        self.assertEqual(
            sorted(names)[place - 1 : place + 2], [ps.AGE_RANGE, ps.CHANGE_LIMITS, ps.GENDER_LIST]
        )
        self.assertLess(ps.ONBOARDING_CONSENT, ps.CHANGE_LIMITS)
        self.assertLess(ps.SENSITIVE_CONSENT, ps.CHANGE_LIMITS)

    def test_the_priorities_launch_values_are_od87s_and_od102s(self) -> None:
        # SV3-P (its brief's D4): the order and the zero rule are on, each category starts at 50,
        # and a member has ten changes in a UTC day.
        self.assertEqual(
            ps.LAUNCH_DEFAULTS[ps.PRIORITIES],
            {"ranking": True, "zero_rule": True, "starting_importance": 50, "changes_a_day": 10},
        )

    def test_each_number_of_the_priorities_stays_in_its_range_by_name(self) -> None:
        # SV3-P (its brief's D4): each number at both ends of its range publishes; a whole one
        # beyond either end is refused by the limit's own name alone.
        for key, limit, low, high in (
            ("starting_importance", "priorities_starting_importance_1_to_100", 1, 100),
            ("changes_a_day", "priorities_changes_a_day_3_to_50", 3, 50),
        ):
            self.assertIn(limit, ps.FIXED_LIMITS)
            for number, refused in (
                (low, ()),
                (high, ()),
                (low - 1, (limit,)),
                (high + 1, (limit,)),
                (-1, (limit,)),
                (10**12, (limit,)),
            ):
                with self.subTest(limit=limit, number=number):
                    self.assertEqual(
                        crossing(ps.PRIORITIES, lambda c, k=key, n=number: c.update({k: n})),
                        refused,
                    )
        # Both at once name both limits.
        self.assertEqual(
            crossing(ps.PRIORITIES, lambda c: c.update(starting_importance=0, changes_a_day=51)),
            ("priorities_starting_importance_1_to_100", "priorities_changes_a_day_3_to_50"),
        )

    def test_the_priorities_have_a_closed_schema(self) -> None:
        # SV3-P: two switches, each on or off, and two whole numbers. The categories, the cut and
        # the zero rule's two directions are code, so no key of theirs is taken.
        for change in (
            *(
                lambda c, k=key: c.pop(k)
                for key in ("ranking", "zero_rule", "starting_importance", "changes_a_day")
            ),
            *(
                lambda c, k=key, v=value: c.update({k: v})
                for key in ("ranking", "zero_rule")
                for value in (None, 1, 0, "on")
            ),
            *(
                lambda c, k=key, v=value: c.update({k: v})
                for key in ("starting_importance", "changes_a_day")
                for value in (None, True, "10", 10.0)
            ),
            lambda c: c.update(direction="viewer_only"),
            lambda c: c.update(categories=["harmony"]),
            lambda c: c.update(cut=[30, 65, 90, 100]),
        ):
            with self.subTest():
                self.assertEqual(crossing(ps.PRIORITIES, change), (ps.SCHEMA,))
        for content in (None, True, [], {"ranking": True}):
            with self.subTest(content=content):
                self.assertEqual(ps.publication_refusals(ps.PRIORITIES, content), (ps.SCHEMA,))

    def test_the_priorities_pointer_sorts_after_the_consent_and_before_resurfacing(self) -> None:
        # SV3-P (its brief's D4; D19): the selection takes it in its one call, in name order. It is
        # not one of the catalog's, so a publication makes no member's catalog stale.
        self.assertLess(ps.ONBOARDING_CONSENT, ps.PRIORITIES)
        self.assertLess(ps.PRIORITIES, ps.RESURFACING)
        self.assertNotIn(ps.PRIORITIES, ps.CATALOG_SETTINGS)
        self.assertNotIn(ps.PRIORITIES, ps.SEEDED_BY_0007)

    def test_recommended_holds_from_5_to_100_by_the_limits_own_name(self) -> None:
        # AC3-A (its brief's D2; DM-157): the size at both ends of its range publishes; a whole
        # number beyond either end is refused by the limit's own name alone, which names no value.
        limit = "recommended_holds_5_to_100"
        self.assertEqual(ps.RECOMMENDED_5_TO_100, limit)
        self.assertIn(limit, ps.FIXED_LIMITS)
        self.assertEqual(ps.RECOMMENDED_SIZE, (5, 100))
        for size, refused in (
            (5, ()),
            (20, ()),
            (100, ()),
            (4, (limit,)),
            (101, (limit,)),
            (0, (limit,)),
            (-20, (limit,)),
            (10**12, (limit,)),
        ):
            with self.subTest(size=size):
                self.assertEqual(
                    crossing(ps.RECOMMENDED, lambda c, n=size: c.update(size=n)), refused
                )

    def test_recommended_has_a_closed_schema_and_a_boolean_is_no_size(self) -> None:
        # One whole number and nothing else. ``True`` is an ``int`` to Python, and would read as a
        # size of 1: it is refused as no number at all, and so is ``False``.
        for change in (
            lambda c: c.pop("size"),
            *(
                lambda c, v=value: c.update(size=v)
                for value in (True, False, None, "20", 20.0, 20.5, [20], {"size": 20})
            ),
            lambda c: c.update(minimum=5),
            lambda c: c.update(draw=100),
            lambda c: c.update(enabled=True),
        ):
            with self.subTest():
                self.assertEqual(crossing(ps.RECOMMENDED, change), (ps.SCHEMA,))
        for content in (None, True, 20, [], {}, {"sizes": 20}):
            with self.subTest(content=content):
                self.assertEqual(ps.publication_refusals(ps.RECOMMENDED, content), (ps.SCHEMA,))

    def test_recommendeds_pointer_sorts_where_d19_needs_it(self) -> None:
        # AC3-A (D19): the selection takes it in its one call, in name order, between the
        # priorities and resurfacing. It is not one of the catalog's, so a publication makes no
        # member's catalog stale; 0021 seeds it, and 0007 does not.
        self.assertLess(ps.PRIORITIES, ps.RECOMMENDED)
        self.assertLess(ps.RECOMMENDED, ps.REMATCH)
        self.assertLess(ps.RECOMMENDED, ps.RESURFACING)
        self.assertNotIn(ps.RECOMMENDED, ps.CATALOG_SETTINGS)
        self.assertNotIn(ps.RECOMMENDED, ps.SEEDED_BY_0007)
        self.assertEqual(ps.ALL_SETTINGS[-1], ps.RECOMMENDED)

    def test_closed_schemas_refuse_unknown_keys_and_types(self) -> None:
        for name in ps.ALL_SETTINGS:
            with self.subTest(setting=name):
                extra = copy.deepcopy(ps.LAUNCH_DEFAULTS[name])
                extra["fixture_unknown_key"] = True
                self.assertEqual(ps.publication_refusals(name, extra), (ps.SCHEMA,))
                self.assertEqual(ps.publication_refusals(name, []), (ps.SCHEMA,))
        self.assertEqual(ps.publication_refusals("profile.unknown", {}), (ps.SCHEMA,))
        bad_label = copy.deepcopy(ps.LAUNCH_DEFAULTS[ps.GENDER_LIST])
        bad_label["values"][0]["label"] = "   "
        self.assertEqual(ps.publication_refusals(ps.GENDER_LIST, bad_label), (ps.SCHEMA,))
        enabled = {"enabled": True, "waiting_days": None}
        self.assertEqual(ps.publication_refusals(ps.RESURFACING, enabled), (ps.SCHEMA,))

    def test_staff_subjects_and_reasons(self) -> None:
        self.assertTrue(ps.staff_subject_ok("staff:console-1"))
        self.assertTrue(ps.staff_subject_ok(ps.LAUNCH_SUBJECT))
        for bad in ("", "member:x", "staff:", "staff:a b", 7, "staff:" + "x" * 201):
            self.assertFalse(ps.staff_subject_ok(bad))
        self.assertTrue(ps.reason_ok("OD-60"))
        self.assertFalse(ps.reason_ok(""))
        self.assertFalse(ps.reason_ok("x" * 101))

    def test_field_lists_come_from_the_settings(self) -> None:
        field = ps.field_list(
            pf.GENDER, ps.LAUNCH_DEFAULTS[ps.GENDER_LIST], ps.LAUNCH_DEFAULTS[ps.NARROWING], 4
        )
        self.assertEqual(field.live_ids, {"woman", "man", "non-binary"})
        self.assertEqual((field.pick_limit, field.narrowable, field.setting_version), (1, True, 4))


if __name__ == "__main__":
    unittest.main()
