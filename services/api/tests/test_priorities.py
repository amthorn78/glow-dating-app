"""SV3-P (its brief's D1, D2 and D6; OD-87, OD-102): the discovery priorities' pure rules.

The ten names and their order; the cut at each of its edges; the fit, by hand and beside a plain
second reading of its rule; what makes a set whole; the port's ready result, which has exactly the
ten bands, and every other, which has none; and the sample bands, which are made up and say so. No
database, no setting and no clock.
"""

from __future__ import annotations

import ast
import itertools
import os
import unittest
from collections import Counter
from pathlib import Path
from unittest import mock

from glow_domain import compatibility, priorities
from glow_domain.compatibility import (
    CompatibilityRequest,
    CompatibilityStatus,
    FixtureCase,
    FixtureCompatibilityProvider,
    FixtureCompatibilityResult,
    FixtureProvenance,
    sample_bands,
)
from glow_domain.identity import (
    AccountId,
    ChartMapping,
    ChartMappingState,
    EngineChartReference,
)
from glow_domain.priorities import CATEGORIES, Band, Priority, fit, level_band, set_refusal

DOMAIN = Path(__file__).resolve().parents[1] / "glow_domain"
# The brief's D2, as it is written: a level's band at every edge of the cut.
EDGES = {
    1: "COOL",
    30: "COOL",
    31: "OPEN",
    65: "OPEN",
    66: "WARM",
    90: "WARM",
    91: "GLOW",
    100: "GLOW",
}
FAR = {"COOL": 0, "OPEN": 1, "WARM": 2, "GLOW": 3}
PROVENANCE = FixtureProvenance("set", "adapter", "engine", "contract")


def bands(**given: Band) -> priorities.Bands:
    """The ten, each Cool but the ones given."""
    return tuple((category, given.get(category, Band.COOL)) for category in CATEGORIES)


def whole(**given: Priority) -> dict[str, Priority]:
    """A whole set: each category at 50 with no level, and Harmony the number one, but as given."""
    start = {category: Priority(50) for category in CATEGORIES}
    return {**start, "harmony": Priority(50, None, True), **given}


class CategoryTests(unittest.TestCase):
    def test_the_ten_are_hdes_in_its_order(self) -> None:
        self.assertEqual(
            CATEGORIES,
            (
                "harmony",
                "heat",
                "communication",
                "alignment",
                "comfort",
                "consistency",
                "expansion",
                "creativity",
                "drive",
                "balance",
            ),
        )

    def test_the_rules_read_no_storage_no_setting_and_no_clock(self) -> None:
        tree = ast.parse((DOMAIN / "priorities.py").read_text(encoding="utf-8"))
        imported = {
            node.module if isinstance(node, ast.ImportFrom) else alias.name
            for node in ast.walk(tree)
            if isinstance(node, ast.Import | ast.ImportFrom)
            for alias in node.names
        }
        self.assertEqual(imported, {"__future__", "collections.abc", "dataclasses", "enum"})


class FitTests(unittest.TestCase):
    def test_a_level_falls_in_its_band_at_every_edge_of_the_cut(self) -> None:
        for level, band in EDGES.items():
            with self.subTest(level=level):
                self.assertEqual(level_band(level).name, band)
        self.assertEqual({band.name: int(band) for band in Band}, FAR)
        for level in (0, -1, 101, True, 30.0, None, "30"):
            with self.subTest(level=level), self.assertRaises(ValueError):
                level_band(level)  # type: ignore[arg-type]

    def test_the_fit_is_importance_times_the_bands_apart_in_each_category(self) -> None:
        # Acceptance check 1: for each category, at each edge of the cut, against each band.
        for category, (level, own), theirs in itertools.product(CATEGORIES, EDGES.items(), Band):
            with self.subTest(category=category, level=level, theirs=theirs.name):
                held = whole(**{category: Priority(7, level)})
                apart = abs(FAR[own] - FAR[theirs.name])
                self.assertEqual(fit(held, bands(**{category: theirs})), 7 * apart)

    def test_the_fit_adds_up_and_a_better_pair_comes_first(self) -> None:
        held = whole(heat=Priority(100, 95, True), harmony=Priority(40, 10), drive=Priority(20, 50))
        # Heat: Glow wanted. Harmony: Cool wanted. Drive: Open wanted.
        best = bands(heat=Band.GLOW, harmony=Band.COOL, drive=Band.OPEN)
        near = bands(heat=Band.WARM, harmony=Band.OPEN, drive=Band.GLOW)
        far = bands(heat=Band.COOL, harmony=Band.GLOW, drive=Band.COOL)
        self.assertEqual([fit(held, pair) for pair in (best, near, far)], [0, 180, 440])

    def test_importance_0_and_no_level_each_add_nothing(self) -> None:
        for category, theirs in itertools.product(CATEGORIES, Band):
            with self.subTest(category=category, theirs=theirs.name):
                pair = bands(**{category: theirs})
                self.assertEqual(fit(whole(**{category: Priority(0, 100)}), pair), 0)
                self.assertEqual(fit(whole(**{category: Priority(100, None)}), pair), 0)
        # A member who set nothing has no row at all, and every pair fits them alike.
        self.assertEqual({fit({}, bands(heat=theirs)) for theirs in Band}, {0})


class WholeSetTests(unittest.TestCase):
    def test_a_whole_set_names_one_number_one_at_least_as_high_as_every_other(self) -> None:
        self.assertIsNone(set_refusal(whole()))
        # A tie is the member's to settle, and the ends of each range are inside it.
        self.assertIsNone(set_refusal(whole(heat=Priority(50, 100), drive=Priority(0, 1))))
        nothing_else = {category: Priority(0) for category in CATEGORIES}
        self.assertIsNone(set_refusal({**nothing_else, "balance": Priority(1, None, True)}))

    def test_each_broken_set_is_refused_by_a_code_that_names_no_value(self) -> None:
        unnamed = {category: Priority(50) for category in CATEGORIES}
        missing = whole()
        del missing["balance"]
        for code, chosen in (
            ("not_the_ten", {}),
            ("not_the_ten", missing),
            ("not_the_ten", {**whole(), "chemistry": Priority(50)}),
            ("out_of_range", whole(heat=Priority(-1))),
            ("out_of_range", whole(heat=Priority(101))),
            ("out_of_range", whole(heat=Priority(50, 0))),
            ("out_of_range", whole(heat=Priority(50, 101))),
            ("out_of_range", whole(heat=Priority(True))),
            ("no_number_one", unnamed),
            ("no_number_one", whole(heat=Priority(50, None, True))),
            ("number_one_at_zero", whole(harmony=Priority(0, None, True))),
            (
                "number_one_at_zero",
                {category: Priority(0, None, category == "heat") for category in CATEGORIES},
            ),
            ("number_one_below_another", whole(heat=Priority(51))),
        ):
            with self.subTest(code=code):
                self.assertEqual(set_refusal(chosen), code)


class ReadyResultTests(unittest.TestCase):
    """D2 and D6: a ready pair has exactly the ten bands, and no other result has any."""

    def ready(self, given: object) -> FixtureCompatibilityResult:
        return FixtureCompatibilityResult(
            CompatibilityStatus.READY,
            FixtureCase.READY_SYNTHETIC,
            PROVENANCE,
            given,  # type: ignore[arg-type]
        )

    def test_a_ready_result_has_exactly_the_ten(self) -> None:
        ten = bands(heat=Band.GLOW)
        self.assertEqual(self.ready(ten).bands, ten)
        for given in (
            None,
            (),
            ten[:9],
            (*ten[:9], ten[0]),
            (*ten, ten[0]),
            (*ten[:9], ("chemistry", Band.OPEN)),
            (*ten[:9], ("balance", 1)),
            (*ten[:9], ("balance", "open")),
        ):
            with self.subTest(given=given), self.assertRaises(ValueError):
                self.ready(given)

    def test_a_ready_result_is_in_hdes_order_whatever_order_it_was_given_in(self) -> None:
        ten = tuple((category, Band(n % 4)) for n, category in enumerate(CATEGORIES))
        for given in (tuple(reversed(ten)), (*ten[5:], *ten[:5]), list(ten)):
            self.assertEqual(self.ready(given).bands, ten)

    def test_no_other_result_carries_a_band(self) -> None:
        for status, case in (
            (CompatibilityStatus.PENDING, FixtureCase.PENDING),
            (CompatibilityStatus.UNAVAILABLE, FixtureCase.UNAVAILABLE),
            (CompatibilityStatus.UNSUPPORTED, FixtureCase.UNSUPPORTED),
        ):
            with self.subTest(status=status):
                self.assertIsNone(FixtureCompatibilityResult(status, case, PROVENANCE).bands)
                for given in (bands(), ()):
                    with self.assertRaises(ValueError):
                        FixtureCompatibilityResult(status, case, PROVENANCE, given)


class SampleBandTests(unittest.TestCase):
    """D6: made up, the same both ways, in about HDE's mix, and marked as made up."""

    def request(self, first: str, second: str) -> CompatibilityRequest:
        def mapping(name: str) -> ChartMapping:
            return ChartMapping(
                AccountId(f"account-{name}"),
                ChartMappingState.RESOLVED,
                EngineChartReference(name),
                "1",
                "1",
            )

        return CompatibilityRequest(mapping(first), mapping(second), "policy")

    def test_the_sample_adapter_answers_ten_bands_alike_both_ways(self) -> None:
        with mock.patch.dict(os.environ, {"GLOW_ENV": "test"}):
            provider = FixtureCompatibilityProvider("test", FixtureCase.READY_SYNTHETIC, PROVENANCE)
            one = provider.evaluate_pair(self.request("fixture:one", "fixture:two"))
            other = provider.evaluate_pair(self.request("fixture:two", "fixture:one"))
            third = provider.evaluate_pair(self.request("fixture:one", "fixture:three"))
            for case in (FixtureCase.PENDING, FixtureCase.UNAVAILABLE, FixtureCase.UNSUPPORTED):
                none = FixtureCompatibilityProvider("test", case, PROVENANCE).evaluate_pair(
                    self.request("fixture:one", "fixture:two")
                )
                self.assertIsNone(none.bands)
        self.assertEqual(one.bands, other.bands)
        self.assertNotEqual(one.bands, third.bands)
        assert one.bands is not None
        self.assertEqual([category for category, _ in one.bands], list(CATEGORIES))

    def test_the_sample_bands_are_about_hdes_mix(self) -> None:
        counted = Counter(
            (category, band)
            for number in range(2000)
            for category, band in sample_bands(f"fixture:a{number}", f"fixture:b{number}")
        )
        for category in CATEGORIES:
            for band, share in zip(Band, (0.30, 0.35, 0.25, 0.10), strict=True):
                with self.subTest(category=category, band=band.name):
                    self.assertAlmostEqual(counted[category, band] / 2000, share, delta=0.05)

    def test_a_result_with_bands_says_that_it_is_made_up_and_prints_none(self) -> None:
        result = FixtureCompatibilityResult(
            CompatibilityStatus.READY, FixtureCase.READY_SYNTHETIC, PROVENANCE, bands()
        )
        self.assertTrue(result.synthetic)
        self.assertEqual(result.provenance.source, "fixture")
        for text in (repr(result), str(result)):
            self.assertIn("source='fixture'", text)
            for word in ("bands", "COOL", "harmony", "heat"):
                self.assertNotIn(word, text)
        for described in (sample_bands.__doc__, compatibility.__doc__):
            self.assertIn("made up", (described or "").lower())


if __name__ == "__main__":
    unittest.main()
