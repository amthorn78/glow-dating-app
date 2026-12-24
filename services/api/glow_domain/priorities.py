"""The discovery priorities (SV3-P; its brief's D1 and D2; OD-87, OD-102): the ten categories, the
four bands and their cut, the fit, and what makes a set of priorities whole. Pure rules: no storage,
no setting and no clock.

**A member says, for each category,** how much it matters (``importance``, 0 to 100), how much of it
they would like (``level``, 1 to 100, or none), and which one is their number one. The ten names and
their order are HDE's. No level is a state of its own, and not importance 0: both keep the category
out of the fit, and only 0 hides anyone (``glow_discovery.predicates``' zero rule).

**The cut** turns a level into the band it falls in, as HDE's mix does: 30 in 100 pairs are Cool, 35
Open, 25 Warm and 10 Glow. It holds only while HDE keeps that mix. If HDE changes it, staff switch
the ranking off at once (``discovery.priorities``), and the code follows.

**The fit** is a whole number, and lower is better: over the categories that count, importance times
how many bands apart the pair and the level are. It is worked out for one batch, and never stored,
served or logged.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from enum import IntEnum

# D1: HDE's ten, in its order (HDE's PF05 v2.5.9, section 5.1.6). Code, never the console's.
CATEGORIES: tuple[str, ...] = (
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
)
IMPORTANCE = (0, 100)
LEVEL = (1, 100)


class Band(IntEnum):
    """A category's band for one pair. The numbers are how far apart two bands are."""

    COOL = 0
    OPEN = 1
    WARM = 2
    GLOW = 3


# D2: each band's highest level.
CUT: tuple[tuple[int, Band], ...] = (
    (30, Band.COOL),
    (65, Band.OPEN),
    (90, Band.WARM),
    (100, Band.GLOW),
)
Bands = tuple[tuple[str, Band], ...]


@dataclass(frozen=True)
class Priority:
    """What one category matters to one member, as their row holds it."""

    importance: int
    level: int | None = None
    number_one: bool = False


def level_band(level: int) -> Band:
    """The band a level falls in, by the cut."""
    if type(level) is not int or not LEVEL[0] <= level <= LEVEL[1]:
        raise ValueError("a level is a whole number from 1 to 100")
    return next(band for highest, band in CUT if level <= highest)


def ten_bands(given: Iterable[tuple[str, Band]]) -> Bands:
    """A ready pair's bands: exactly the ten, each once, or a refusal. They are held in HDE's order,
    whatever order they were given in: each carries its name, so an order says nothing."""
    pairs = tuple(given)
    named = dict(pairs)
    if len(pairs) != len(CATEGORIES) or set(named) != set(CATEGORIES):
        raise ValueError("a ready pair has exactly the ten categories, each once")
    if not all(isinstance(band, Band) for band in named.values()):
        raise ValueError("a band is one of the four")
    return tuple((category, named[category]) for category in CATEGORIES)


def fit(held: Mapping[str, Priority], bands: Bands) -> int:
    """D2: how far the pair is from what the member would like. Lower is better, and 0 where nothing
    counts: a member with no row, no level anywhere, or every level at an importance of 0."""
    found = 0
    for category, band in bands:
        priority = held.get(category)
        if priority is not None and priority.level is not None:
            found += priority.importance * abs(band - level_band(priority.level))
    return found


# -- a whole set (D1, D7) -----------------------------------------------------------------------

NOT_THE_TEN = "not_the_ten"
OUT_OF_RANGE = "out_of_range"
NO_NUMBER_ONE = "no_number_one"
NUMBER_ONE_AT_ZERO = "number_one_at_zero"
NUMBER_ONE_BELOW_ANOTHER = "number_one_below_another"


def _within(value: object, bounds: tuple[int, int]) -> bool:
    return type(value) is int and bounds[0] <= value <= bounds[1]


def set_refusal(chosen: Mapping[str, Priority]) -> str | None:
    """Why ``chosen`` is no whole set, or nothing: the ten categories and no other, each number in
    its range, and one number one, never at 0 and at least as high as every other. A code, never a
    category or a number."""
    if set(chosen) != set(CATEGORIES):
        return NOT_THE_TEN
    for priority in chosen.values():
        if not _within(priority.importance, IMPORTANCE):
            return OUT_OF_RANGE
        if priority.level is not None and not _within(priority.level, LEVEL):
            return OUT_OF_RANGE
    first = [priority.importance for priority in chosen.values() if priority.number_one]
    if len(first) != 1:
        return NO_NUMBER_ONE
    if first[0] == 0:
        return NUMBER_ONE_AT_ZERO
    if first[0] < max(priority.importance for priority in chosen.values()):
        return NUMBER_ONE_BELOW_ANOTHER
    return None
