"""SV3-P's cases in the discovery suite (its brief's D2, D3 and D5, and acceptance checks 1 to 5, 7
to 9; OD-87, OD-102; DM-122), registered after the interaction cases, on the same disposable
discovery database. Each names SV3-P's checks as "SV3-P <n>".

- **The zero rule,** each way round: in recommendations and in broader discovery, at each page's
  recheck and at a like; what it leaves alone (a match, a pending like, an importance of 1, a
  category that is only as high as the number one); and its switch.
- **The order:** the member's fit, by this module's own reading of the brief's rule beside the
  app's, over the sample adapter's made-up bands; and within one fit the keyed order, for a viewer,
  a UTC day and a set of priorities.
- **What a save does to a batch,** and a page that waits for one.

**Another day** is given to the page by the case (``_on_another_day``), which changes the date the
page works from and nothing in the database: no case waits. What the command, its limit and its
table do is the profile suite's. No detail line holds a member's value.
"""

from __future__ import annotations

import itertools
import json
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import date, timedelta
from functools import partial
from typing import Any
from unittest import mock
from uuid import UUID

from glow_ordering_proof.discovery_cases import (
    REACH_SECONDS,
    _both,
    _finish,
    _Held,
    _stale_shape,
    _visibility,
    _Worker,
    case,
)
from glow_ordering_proof.discovery_support import DiscoveryContext, expected_pair
from glow_ordering_proof.identity_support import CaseFailed, Member, expect
from glow_ordering_proof.interaction_cases import (
    INTERACTION,
    MATCHES,
    _act,
    _intent,
    _matched,
    _own,
    _row,
    _send,
    _shown,
    _wait_pid,
)
from glow_ordering_proof.profile_support import CATEGORIES, Set, a_set, db_today

# Each collection, and the fixture its cases run with, so that broader has everyone to show.
PORT_CASES = {
    "recommendations": "explicitly-synthetic-ready",
    "discovery": "unsupported-contract",
}
COLLECTIONS = tuple(PORT_CASES)


# -- helpers --------------------------------------------------------------------------------


def _save(
    ctx: DiscoveryContext, member: Member, number_one: str | None, chosen: Set | None = None
) -> dict[str, Any]:
    reply = ctx.profiles.prioritize(member, number_one, chosen)
    return ctx.profiles.data(reply, "own_priorities", "the priorities")


def _broader(ctx: DiscoveryContext, viewer: Member) -> set[str]:
    """Everyone broader discovery shows, with no recommendations batch for it to leave out."""
    with ctx.counting_port("unsupported-contract"):
        expect(_shown(ctx, viewer) == set(), "no recommendations to leave out")
        return _shown(ctx, viewer, "discovery")


def _each_sees(ctx: DiscoveryContext, one: Member, other: Member) -> tuple[bool, bool]:
    """Whether each shows the other, the same in both collections and by the trusted adapter."""
    found = _both(ctx, one, other)
    broader = (
        ctx.profile_id(other) in _broader(ctx, one),
        ctx.profile_id(one) in _broader(ctx, other),
    )
    expect(found == broader, "both collections apply one rule")
    return found


def _within_one_utc_day(
    run: Callable[[DiscoveryContext], str],
) -> Callable[[DiscoveryContext], str]:
    """A case that compares orders of one UTC day. If the database's day turned while it ran, it
    runs once more, with members of its own. It never waits."""

    def within(ctx: DiscoveryContext) -> str:
        began = db_today()
        try:
            found = run(ctx)
        except CaseFailed:
            if db_today() == began:
                raise
        else:
            if db_today() == began:
                return found
        ctx.hide_everyone()
        return run(ctx)

    within.__name__ = run.__name__
    return within


@contextmanager
def _on_another_day(days: int) -> Iterator[date]:
    """The page's own date, moved by the case: ``pages`` reads the database's clock as before, and
    works from this day in place of that clock's. Nothing in the database moves."""
    from glow_discovery import pages

    day = db_today() + timedelta(days=days)
    with mock.patch.object(pages, "utc_date", lambda now: day):
        yield day


def _reference(member: Member) -> str:
    from glow_persistence.models import EngineIdentity

    return str(EngineIdentity.objects.get(account_id=member.account_id).engine_reference)


# The brief's D2, read here a second time, apart from the app's own rule.
def _cut(level: int) -> int:
    return 0 if level <= 30 else 1 if level <= 65 else 2 if level <= 90 else 3


def _fit_by_hand(chosen: Set | None, bands: dict[str, int]) -> int:
    return sum(
        int(own["importance"] or 0) * abs(bands[category] - _cut(int(own["level"])))
        for category, own in (chosen or {}).items()
        if own["level"] is not None
    )


def _held(number_one: str | None, chosen: Set | None) -> dict[str, Any]:
    from glow_domain.priorities import Priority

    return {
        category: Priority(own["importance"] or 0, own["level"], category == number_one)
        for category, own in (chosen or {}).items()
    }


def _expected(
    ctx: DiscoveryContext,
    viewer: Member,
    members: list[Member],
    number_one: str | None,
    chosen: Set | None,
    *,
    day: date | None = None,
    ranking: bool = True,
) -> tuple[list[str], list[int]]:
    """The order a page must have, best fit first and then the keyed order, and those fits. The
    digests of the places join the run's secrets, which no output may hold."""
    from glow_discovery import keys
    from glow_domain.compatibility import sample_bands

    own, on = _reference(viewer), day or db_today()
    held = _held(number_one, chosen)
    ranked = []
    for member in members:
        bands = {name: int(band) for name, band in sample_bands(own, _reference(member))}
        place = keys.order(viewer.account_id, on, ranking, held, member.account_id)
        ctx.profiles.ledger.add(place)
        fit = _fit_by_hand(chosen, bands) if ranking else 0
        ranked.append((fit, place, ctx.profile_id(member)))
    ranked.sort()
    return [profile for _, _, profile in ranked], [fit for fit, _, _ in ranked]


def _differing(ctx: DiscoveryContext, viewer: Member, members: list[Member], level: int) -> str:
    """A category in which these people's made-up bands differ in how far they are from ``level``,
    as the journey's ``_their_order`` finds one. So a set that weighs it gives more than one fit,
    whatever bands the run's own references make."""
    for category in CATEGORIES:
        chosen = a_set(**{category: (100, level)})
        if len(set(_expected(ctx, viewer, members, category, chosen)[1])) > 1:
            return category
    raise CaseFailed("the made-up bands differ in some category")


def _order(ctx: DiscoveryContext, viewer: Member, among: list[Member]) -> list[str]:
    """The order of a fresh recommendations batch, over its pages, of the members named."""
    wanted = {ctx.profile_id(member) for member in among}
    return [found for found in ctx.all_ids(ctx.pages_of(viewer, limit=5)) if found in wanted]


# -- the zero rule (D3; OD-102) -----------------------------------------------------------------


@case("zero_rule.hides_both_ways_in_both_collections", "SV3-P 3", "SV3-P 9", "D3", "OD-102")
def zero_rule_hides(ctx: DiscoveryContext) -> str:
    """Ana sets Heat to 0 and Ben's number one is Heat: neither sees the other, in either
    collection, whichever of the two looks. Each step below changes one thing."""
    from glow_domain import profile_settings as ps

    ana, ben, bystander = ctx.visible(), ctx.visible(), ctx.visible()
    seen, hidden = (True, True), (False, False)
    steps = 0

    def step(found: tuple[bool, bool], what: str) -> None:
        nonlocal steps
        expect(_each_sees(ctx, ana, ben) == found, what)
        expect(_each_sees(ctx, ana, bystander) == seen, "a member who set nothing is untouched")
        steps += 1

    step(seen, "nothing set: each sees the other")
    zero = a_set(heat=(0, None))
    _save(ctx, ana, "harmony", zero)
    step(seen, "a 0 alone hides nobody")
    _save(ctx, ben, "heat")
    step(hidden, "a 0 on the other's number one hides both ways")
    _save(ctx, ana, "harmony", a_set(heat=(1, None)))
    step(seen, "an importance of 1 hides nobody")
    _save(ctx, ana, "harmony", zero)
    step(hidden, "and 0 hides again")
    # Heat still as high as any, and no longer the number one.
    _save(ctx, ben, "drive", a_set(heat=(90, 95), drive=(90, None)))
    step(seen, "a category only as high as the number one hides nobody")
    _save(ctx, ben, "heat", a_set(heat=(90, 95), drive=(90, None)))
    step(hidden, "the member's own choice of the two decides")
    launch = ctx.current(ps.PRIORITIES)
    try:
        ctx.publish(ps.PRIORITIES, {**launch, "zero_rule": False})
        step(seen, "with the rule off, a 0 hides nobody")
        ctx.publish(ps.PRIORITIES, {**launch, "ranking": False})
        step(hidden, "with the ranking off, the rule stays")
    finally:
        ctx.publish(ps.PRIORITIES, launch)
    _save(ctx, ben, None)
    step(seen, "a number one cleared hides nobody")
    _save(ctx, ben, "heat")
    step(hidden, "chosen again, it hides")
    _save(ctx, ana, None)
    step(seen, "and the 0 cleared shows them")
    return f"{steps} steps, each the same for both members, in both collections and the adapter"


@case("zero_rule.is_the_only_change_to_who_may_see_whom", "SV3-P 9", "D3", "OD-102")
def zero_rule_only(ctx: DiscoveryContext) -> str:
    """Every ordered pair of seven members with priorities of every kind, against the rule as it is
    written in the brief: with the rule on, hidden exactly where either has set to 0 the other's
    number one; with it off, or with neither at 0, as if they had set nothing."""
    from glow_domain import profile_settings as ps

    held: list[tuple[str | None, Set | None]] = [
        (None, None),
        ("heat", a_set(heat=(100, 95))),
        ("heat", a_set(harmony=(0, 40), drive=(0, None))),
        ("harmony", a_set(heat=(0, 95))),
        ("drive", a_set(harmony=(0, None))),
        ("balance", a_set(balance=(100, 10), heat=(1, None), drive=(1, 1))),
        ("drive", {name: {"importance": int(name == "drive"), "level": None} for name in a_set()}),
    ]
    members = [ctx.visible() for _ in held]
    ids = [ctx.profile_id(member) for member in members]
    # One of them also leaves one other out by a "show me" set, which the rule must not change.
    ctx.set_field(members[1], "gender", ["man"])
    ctx.set_sets(members[5], {"gender": ["woman"]})
    others = {(5, 1), (1, 5)}

    def zeroed(x: int, y: int) -> bool:
        first, own = held[y][0], held[x][1]
        return first is not None and own is not None and own[first]["importance"] == 0

    def matrix() -> set[tuple[int, int]]:
        return {
            (x, y)
            for x, viewer in enumerate(members)
            for y, profile in enumerate(ids)
            if profile in _shown(ctx, viewer)
        }

    everyone = {(x, y) for x, y in itertools.permutations(range(len(held)), 2)}
    before = matrix()
    expect(before == everyone - others, "nothing set: everyone but the pair the set leaves out")
    for member, (number_one, chosen) in zip(members, held, strict=True):
        if number_one is not None:
            _save(ctx, member, number_one, chosen)
    ruled = {(x, y) for x, y in everyone if zeroed(x, y) or zeroed(y, x)}
    expect(0 < len(ruled) < len(everyone), "the rule meets some pairs and not others")
    expect(matrix() == before - ruled, "on: exactly the pairs of the rule are hidden")
    launch = ctx.current(ps.PRIORITIES)
    try:
        ctx.publish(ps.PRIORITIES, {**launch, "zero_rule": False})
        expect(matrix() == before, "off: every pair is as it was")
    finally:
        ctx.publish(ps.PRIORITIES, launch)
    return f"{len(everyone)} ordered pairs: {len(ruled)} hidden by the rule, the rest as they were"


@case("zero_rule.at_the_recheck_and_at_the_like", "SV3-P 3", "SV3-P 7", "D3", "OD-102")
def zero_rule_recheck_and_like(ctx: DiscoveryContext) -> str:
    """A change after a batch is built. The other member's: the batch's next page leaves them out,
    and a like is refused as for any pair no longer eligible. The viewer's own: the page is stale.
    A match already made stays, and so does a pending like, which is shown to no one."""
    viewer = ctx.visible()
    members = {ctx.profile_id(m): m for m in (ctx.visible() for _ in range(6))}
    _save(ctx, viewer, "harmony", a_set(heat=(0, None)))
    for collection in COLLECTIONS:
        with ctx.counting_port(PORT_CASES[collection]):
            # Broader leaves the current recommendations out, and here there are none.
            ctx.page(viewer)
            first = ctx.page(viewer, collection, None, 1)
            order = ctx.ids(first)
            rest = [profile for profile in members if profile not in order]
            # One makes Heat their number one; another sets the viewer's number one to 0.
            _save(ctx, members[rest[0]], "heat")
            _save(ctx, members[rest[1]], "drive", a_set(harmony=(0, None)))
            pages = [first]
            while pages[-1]["next_cursor"] is not None:
                pages.append(ctx.page(viewer, collection, pages[-1]["next_cursor"], 1))
            expect(
                set(ctx.all_ids(pages)) == set(members) - set(rest[:2]),
                f"{collection}: the next pages leave out each of the two, and no one else",
            )
            _save(ctx, members[rest[0]], None)
            _save(ctx, members[rest[1]], None)
            cursor = ctx.page(viewer, collection, None, 1)["next_cursor"]
            _save(ctx, viewer, "harmony", a_set(heat=(0, 50 + COLLECTIONS.index(collection))))
            ctx.stale(viewer, collection, cursor, f"{collection}: after the viewer's own change")

    # The like: refused, with nothing written, as after a pause.
    paused, by_first, by_zero, *_ = members.values()
    answers = []
    for target, change in (
        (paused, lambda: _visibility(ctx, paused, "pause")),
        (by_first, lambda: _save(ctx, by_first, "heat")),
        (by_zero, lambda: _save(ctx, by_zero, "drive", a_set(harmony=(0, None)))),
    ):
        page = ctx.page(viewer)
        expect(ctx.profile_id(target) in ctx.ids(page), "the target is in the batch")
        change()
        body = _intent(ctx, viewer, target, "like", page)
        reply = ctx.profiles.command(viewer, INTERACTION, body)
        ctx.profiles.refused(reply, 409, "stale_version", "a like of a pair no longer eligible")
        expect(_row(viewer, target) is None, "it writes nothing")
        answers.append(json.dumps(_stale_shape(reply), sort_keys=True))
    expect(len(set(answers)) == 1, "one answer, whatever the cause")

    # A match made before stays; a pending like stays too, and is shown to no one.
    one, two = ctx.visible(), ctx.visible()
    match = _matched(ctx, one, two)
    _save(ctx, one, "harmony", a_set(heat=(0, None)))
    _save(ctx, two, "heat")
    for member in (one, two):
        listed = ctx.profiles.get(member, MATCHES, "match_list")["matches"]
        expect([entry["match_id"] for entry in listed] == [str(match.id)], "the match is listed")
        sent = _send(member, match.id)
        expect(sent.outcome == "authorized", f"and each can still write ({sent.reason})")
    liker, liked = ctx.visible(), ctx.visible()
    _act(ctx, liker, liked, "like")
    _save(ctx, liked, "drive", a_set(harmony=(0, None)))
    _save(ctx, liker, "harmony")
    own = _own(ctx, liker, ctx.profile_id(liked))
    expect(own["interaction_state"] == "liked", "the like stays as its maker left it")
    expect(ctx.profile_id(liker) not in _shown(ctx, liked), "and its maker is not shown")
    _save(ctx, liked, None)
    expect(_act(ctx, liked, liker, "like")["match_id"] is not None, "once shown again, they match")
    return (
        "left out at the next page, stale after the viewer's own, no like; a match and a like stay"
    )


# -- the order (D2, D5) -----------------------------------------------------------------------


@case("priorities.a_page_follows_the_fit", "SV3-P 1", "SV3-P 2", "SV3-P 8", "D2", "D5", "D6")
@_within_one_utc_day
def page_follows_the_fit(ctx: DiscoveryContext) -> str:
    from glow_domain import profile_settings as ps
    from glow_persistence.models import RecommendationBatch, RecommendationEntry

    viewer = ctx.visible()
    members = [ctx.visible() for _ in range(14)]
    # Every edge of the cut, in some category; a level at an importance of 0; and none at all.
    edges = (30, 31, 65, 66, 90, 91, 100, 1)
    one = _differing(ctx, viewer, members, 31)
    chosen: list[tuple[str | None, Set | None]] = [
        ("heat", a_set(heat=(100, 91), harmony=(60, 1), drive=(30, 50), comfort=(0, 100))),
        (
            "balance",
            a_set(
                **{c: (100, e) for c, e in zip(CATEGORIES, edges, strict=False)},
                drive=(7, 90),
                balance=(100, 66),
            ),
        ),
        (one, a_set(**{one: (100, 31)})),
    ]
    alone: list[tuple[str | None, Set | None]] = [
        ("heat", a_set(heat=(100, None))),
        ("heat", a_set(drive=(0, 100), balance=(0, 1))),
        (None, None),
    ]
    spread = []
    for number_one, own in chosen:
        _save(ctx, viewer, number_one, own)
        order, fits = _expected(ctx, viewer, members, number_one, own)
        expect(len(set(fits)) > 1, "the made-up bands give more than one fit")
        expect(_order(ctx, viewer, members) == order, "the best fit first, over every page")
        spread.append(len(set(fits)))
    # Nothing counts: the keyed order alone, for no level, for a level at 0, and for nothing set.
    for number_one, own in alone:
        _save(ctx, viewer, number_one, own)
        order, fits = _expected(ctx, viewer, members, number_one, own)
        expect(set(fits) == {0}, "every pair fits alike")
        expect(_order(ctx, viewer, members) == order, "the keyed order alone")
    launch = ctx.current(ps.PRIORITIES)
    number_one, own = chosen[0]
    _save(ctx, viewer, number_one, own)
    try:
        ctx.publish(ps.PRIORITIES, {**launch, "ranking": False})
        order, _ = _expected(ctx, viewer, members, number_one, own, ranking=False)
        with ctx.counting_port() as calls:
            expect(_order(ctx, viewer, members) == order, "ranking off: the keyed order alone")
            # AC3-A (its brief's D3): once each for the order, which the first page's cards use
            # too, and once more for each card of the later pages (``_order`` reads pages of 5).
            expect(
                calls[0] == len(members) + (len(members) - 5),
                "with every pair still asked for, and each later page's own asked for again",
            )
        with ctx.counting_port("unsupported-contract"):
            expect(_order(ctx, viewer, members) == [], "and the same pairs left out")
    finally:
        ctx.publish(ps.PRIORITIES, launch)
    # Nothing of the order is kept but the places, and nothing of it is served.
    columns = {
        model: {column.name for column in model._meta.get_fields()}
        for model in (RecommendationBatch, RecommendationEntry)
    }
    for names in columns.values():
        for name in names:
            expect(
                not any(word in name for word in ("fit", "band", "priorit", "digest")),
                "the batch keeps places only",
            )
    # AC3-A (its brief's D3): a card names its pair's ten bands, and each is the sample's own for
    # that pair, whatever the viewer has set. No fit, level or priority is served with them.
    cards = {card["profile_id"]: card for page in ctx.pages for card in page["items"]}
    for member in members:
        found = cards[ctx.profile_id(member)]["compatibility"]
        expect(
            found == expected_pair(viewer.account_id, member.account_id),
            "each card names its pair's ten bands, and their source",
        )
    served = json.dumps(ctx.pages)
    for word in ("importance", "number_one", '"fit"', "level", "ranking", "zero_rule", "score"):
        expect(word not in served, "no page names the order, a fit or a priority")
    return (
        f"three sets in {spread} fits, and three with one fit alone, each page in its order, each"
        f" card with its pair's ten bands"
    )


@case("priorities.one_order_a_day_for_one_set", "SV3-P 4", "D5", "DM-122")
@_within_one_utc_day
def one_order_a_day(ctx: DiscoveryContext) -> str:
    """D5: for one viewer over the same people, one set of priorities has one order in a UTC day.
    Another day, another viewer, another set that gives the same fits, and the ranking switched off
    each have another. No statement carries a digest of any of them."""
    from glow_domain import profile_settings as ps

    from glow_ordering_proof.discovery_support import derived_from_secret_key, record_statements

    viewer, other = ctx.visible(), ctx.visible()
    members = [ctx.visible() for _ in range(12)]
    # No level in either, so every pair fits alike: only the set itself differs.
    sets: list[tuple[str, Set]] = [
        ("heat", a_set(heat=(60, None))),
        ("heat", a_set(heat=(61, None))),
    ]
    orders: dict[str, list[str]] = {}
    with record_statements() as sent:
        for name, (number_one, own) in zip(("a set", "another set"), sets, strict=True):
            _save(ctx, viewer, number_one, own)
            orders[name] = _order(ctx, viewer, members)
            expect(_order(ctx, viewer, members) == orders[name], f"{name}: two batches, one order")
            expect(
                orders[name] == _expected(ctx, viewer, members, number_one, own)[0],
                f"{name}: the keyed one",
            )
        with _on_another_day(1) as tomorrow:
            orders["the next day"] = _order(ctx, viewer, members)
            expect(_order(ctx, viewer, members) == orders["the next day"], "one order that day too")
        _save(ctx, other, *sets[1])
        orders["another viewer"] = _order(ctx, other, members)
        # The first set again: its order is the one it had.
        _save(ctx, viewer, *sets[0])
        expect(_order(ctx, viewer, members) == orders["a set"], "one set's order comes back")
        # The same set and the same fits, with the ranking off: another order, until it is on again.
        launch = ctx.current(ps.PRIORITIES)
        try:
            ctx.publish(ps.PRIORITIES, {**launch, "ranking": False})
            orders["ranking off"] = _order(ctx, viewer, members)
        finally:
            ctx.publish(ps.PRIORITIES, launch)
        expect(_order(ctx, viewer, members) == orders["a set"], "and again once it is on")
    expect(
        orders["the next day"] == _expected(ctx, viewer, members, *sets[1], day=tomorrow)[0],
        "the next day's is that day's",
    )
    expect(
        orders["ranking off"] == _expected(ctx, viewer, members, *sets[0], ranking=False)[0],
        "ranking off: the keyed one of its own",
    )
    expect(
        len({tuple(order) for order in orders.values()}) == len(orders), "each of the five differs"
    )
    from glow_discovery import keys

    digests = [
        keys.order(who.account_id, day, ranking, _held(*own), member.account_id)
        for who, day, ranking, own in (
            (viewer, db_today(), True, sets[0]),
            (viewer, db_today(), True, sets[1]),
            (viewer, tomorrow, True, sets[1]),
            (other, db_today(), True, sets[1]),
            (viewer, db_today(), False, sets[0]),
        )
        for member in members
    ]
    for digest in digests:
        ctx.profiles.ledger.add(digest)
    expect(
        sent.holds([*digests, *derived_from_secret_key()]) == 0,
        "no statement or parameter carries a digest or a derived key",
    )
    return f"five orders of 12 people, none alike; none of {len(digests)} digests in a statement"


@case("priorities.a_save_makes_both_batches_stale", "SV3-P 5", "D5", "D7")
def a_save_makes_batches_stale(ctx: DiscoveryContext) -> str:
    """A changed set, a clearing and a publication of the setting each make the member's batches
    of both collections stale; the same set again leaves them. And a page that waits for a save
    orders by it, and records its version."""
    from glow_discovery import pages
    from glow_domain import profile_settings as ps
    from glow_persistence.models import RecommendationBatch
    from glow_profiles import operations

    from glow_ordering_proof.observe import observe_lock_wait

    viewer = ctx.visible()
    members = [ctx.visible() for _ in range(6)]
    # The bands differ in the first. No difference in the second can make up for one in it, since
    # 90 and 40 times whole numbers up to 3 are never equal: so there is more than one fit.
    first = _differing(ctx, viewer, members, 95)
    second = next(category for category in CATEGORIES if category != first)
    chosen = a_set(**{first: (90, 95), second: (40, 20)})
    _save(ctx, viewer, first, chosen)

    def cursors() -> dict[str, str]:
        """A cursor of each collection, both over everyone: broader's batch comes first, while the
        member has no current recommendations for it to leave out."""
        return {
            collection: str(ctx.page(viewer, collection, None, 1)["next_cursor"])
            for collection in reversed(COLLECTIONS)
        }

    held = cursors()
    _save(ctx, viewer, first, chosen)
    for collection, cursor in held.items():
        page = ctx.page(viewer, collection, cursor, 1)
        expect(page["state"] == "ready", f"{collection}: the same set again leaves it fresh")
    shapes = []

    def stale(what: str) -> None:
        for collection, cursor in held.items():
            reply = ctx.stale(viewer, collection, cursor, f"{collection}: {what}")
            shapes.append(json.dumps(_stale_shape(reply), sort_keys=True))

    _save(ctx, viewer, first, a_set(**{first: (90, 95)}))
    stale("a changed set")
    held = cursors()
    _save(ctx, viewer, None)
    stale("a clearing")
    held = cursors()
    ctx.publish(ps.PRIORITIES, ctx.current(ps.PRIORITIES))
    stale("a publication of the setting")
    expect(len(set(shapes)) == 1, "each the same generic answer")

    # A save held at its commit, and a page that starts then: the page waits, and is of one moment.
    body = ctx.profiles.priorities_body(viewer, first, chosen)
    ctx.profiles.remember(viewer.account_id, body)
    saving, paging = _Held("before_commit"), _Held()
    save = _Worker(partial(operations.set_priorities, viewer.account_id, body, probe=saving))
    creating = _Worker(
        partial(pages.create, viewer.account_id, "recommendations", 50, probe=paging)
    )
    waited = None
    began = db_today()
    try:
        save.start()
        holding = saving.reached["before_commit"].wait(REACH_SECONDS)
        creating.start()
        pid = _wait_pid(paging)
        assert saving.pid is not None
        waited = observe_lock_wait(
            pid, holder_pid=saving.pid, finished=creating.ended, timeout=REACH_SECONDS
        )
    finally:
        _finish([saving, paging], [save, creating])
    expect(
        holding and save.ok() and creating.ok(),
        f"both succeed ({save.outcome()}, {creating.outcome()})",
    )
    expect(waited is not None and waited.observed, "the page waited for the save")
    data = creating.result.data
    batch = RecommendationBatch.objects.get(pk=UUID(str(data["batch_id"])))
    version = ctx.profiles.own_priorities(viewer)["version"]
    from glow_persistence.models import AppAccount

    account = AppAccount.objects.get(pk=viewer.account_id)
    expect(
        batch.preferences_version == account.preferences_version and version > 1,
        "the batch records the version the save left",
    )
    if db_today() == began:
        order, fits = _expected(ctx, viewer, members, first, chosen)
        expect(len(set(fits)) > 1, "more than one fit")
        shown = [str(card["profile_id"]) for card in data["items"]]
        expect(shown == order, "and is ordered by the set the save left")
    return f"three changes, each making both batches stale alike; {waited.summary()}"


# SV2-S's cases register after these. Imported last, so that every name they take from here is
# defined.
from glow_ordering_proof import starting_discovery_cases  # noqa: E402, F401
