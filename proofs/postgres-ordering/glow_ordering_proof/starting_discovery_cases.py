"""SV2-S's cases in the discovery suite (its brief's acceptance checks 4, 9, 10 and 12; OD-114;
DM-131; DM-133), registered after SV3-P's, on the same disposable discovery database: whom an answer
to "looking for" shows to whom, also after staff try to move one, and a card without words. Each
names SV2-S's checks as "SV2-S <n>".

Their members are as sign-up leaves one (``DiscoveryContext.started``): with the priorities and the
"looking for" set that their first answer gave them. What the save itself writes is the profile
suite's (``starting_cases``). No case waits. No detail line holds a member's value.
"""

from __future__ import annotations

import copy
import itertools
import json
from typing import Any

from glow_ordering_proof.discovery_cases import _stale_shape, case
from glow_ordering_proof.discovery_support import DiscoveryContext
from glow_ordering_proof.identity_support import Member, expect
from glow_ordering_proof.interaction_cases import (
    INTERACTION,
    MATCHES,
    _act,
    _intent,
    _matched,
    _row,
)
from glow_ordering_proof.priority_cases import _broader, _each_sees, _save
from glow_ordering_proof.profile_support import (
    CREATIVE,
    FRIENDSHIP,
    ROMANCE,
    STARTS,
    WORK,
    a_set,
    starting_set,
)

BOTH, NEITHER = (True, True), (False, False)


def _answer(ctx: DiscoveryContext, member: Member, *answers: str) -> None:
    ctx.set_field(member, "looking_for", list(answers))


@case(
    "sv2s.two_people_are_shown_by_what_they_both_look_for",
    *("SV2-S 4", "SV2-S 12", "D2", "D8", "OD-114"),
)
def shown_by_the_answer(ctx: DiscoveryContext) -> str:
    """Every pair of six members, in both collections and by the trusted adapter, against the rule
    as the brief has it: they see each other exactly where they have a main answer in common,
    whatever finer ones each has."""
    answers: tuple[tuple[str, ...], ...] = (
        (ROMANCE,),
        (ROMANCE, "long-term"),
        (ROMANCE, "casual"),
        (FRIENDSHIP,),
        (WORK, FRIENDSHIP),
        (CREATIVE,),
    )
    members = [ctx.started(*given) for given in answers]
    pairs = shown = 0
    for (x, one), (y, other) in itertools.combinations(enumerate(members), 2):
        common = set(answers[x]) & set(answers[y]) & set(STARTS)
        expect(_each_sees(ctx, one, other) == (BOTH if common else NEITHER), "the rule, both ways")
        pairs, shown = pairs + 1, shown + bool(common)
    expect(shown == 4, "three pairs of romance, and one of friendship")
    # Nothing on any page says what the viewer or the person shown holds of it.
    text = json.dumps([ctx.page(member) for member in members])
    for word in ("number_one", "importance", "priorities", "show_me", "starting", "follows"):
        expect(word not in text, "a page names no priority, set or starting point")
    return f"{pairs} pairs of six members: {shown} with a main answer in common see each other"


@case("sv2s.adding_the_others_answer_shows_both_ways", "SV2-S 4", "D2", "D8")
def adding_an_answer(ctx: DiscoveryContext) -> str:
    romance, friend = ctx.started(ROMANCE, "long-term"), ctx.started(FRIENDSHIP)
    start = ctx.profiles.own_priorities(friend)["priorities"]
    expect(_each_sees(ctx, romance, friend) == NEITHER, "two different answers")
    # A like of a pair that is not shown is refused, with nothing written.
    page = ctx.page(romance)
    body = _intent(ctx, romance, friend, "like", page)
    reply = ctx.profiles.command(romance, INTERACTION, body)
    ctx.profiles.refused(reply, 409, "stale_version", "a like of a pair that is not eligible")
    expect(_row(romance, friend) is None, "nothing is written")
    # The other kind in the "show me" set alone brings nobody: the rule works both ways.
    ctx.set_sets(friend, {"looking_for": [FRIENDSHIP, ROMANCE]})
    expect(_each_sees(ctx, romance, friend) == NEITHER, "a set alone shows neither to the other")
    ctx.set_sets(friend, {"looking_for": [FRIENDSHIP]})
    # The other's answer, added after their own.
    _answer(ctx, friend, FRIENDSHIP, ROMANCE)
    expect(_each_sees(ctx, romance, friend) == BOTH, "with the answer added they do, both ways")
    expect(ctx.profiles.own_priorities(friend)["priorities"] == start, "their priorities stay")
    expect(_act(ctx, romance, friend, "like")["match_id"] is None, "and a like passes")
    # Taken away again: hidden both ways, and the like cannot be answered.
    _answer(ctx, friend, FRIENDSHIP)
    expect(_each_sees(ctx, romance, friend)[1] is False, "the answer taken away hides them")
    body = _intent(ctx, friend, romance, "like", ctx.page(friend))
    reply = ctx.profiles.command(friend, INTERACTION, body)
    ctx.profiles.refused(reply, 409, "stale_version", "no like back while they are hidden")
    _answer(ctx, friend, FRIENDSHIP, ROMANCE)
    expect(_act(ctx, friend, romance, "like")["match_id"] is not None, "added again, they match")
    # A match made stays, whatever either looks for afterwards (SV3-P's D3).
    _answer(ctx, friend, WORK)
    matches = ctx.profiles.get(friend, MATCHES, "match_list")["matches"]
    expect(len(matches) == 1, "the match stays")
    return "hidden, then shown both ways by one answer more, and hidden again; a match stays"


@case("sv2s.the_zero_rule_meets_whoever_left_their_start", "SV2-S 4", "D8", "OD-102")
def zero_rule_and_a_start(ctx: DiscoveryContext) -> str:
    """D8: from their first answer a member has a number one, so somebody who sets it to 0 hides
    them, both ways, until either changes theirs. No answer's start has a 0 of its own."""
    members = [ctx.started(answer, *(a for a in STARTS if a != answer)) for answer in STARTS]
    for one, other in itertools.combinations(members, 2):
        expect(_each_sees(ctx, one, other) == BOTH, "no start hides anybody by itself")
    romance, viewer = members[0], members[1]
    first = STARTS[ROMANCE][0]
    _save(ctx, viewer, "comfort", {**starting_set(FRIENDSHIP), **_zero(first)})
    expect(_each_sees(ctx, viewer, romance) == NEITHER, "a 0 on the start's number one hides both")
    expect(_each_sees(ctx, viewer, members[2]) == BOTH, "and nobody with another one")
    _answer(ctx, romance, CREATIVE, *(a for a in STARTS if a != CREATIVE))
    expect(_each_sees(ctx, viewer, romance) == BOTH, "another first answer brings another one")
    return "four starts hide nobody; a 0 on the first of one hides it until that answer changes"


def _zero(category: str) -> dict[str, dict[str, int | None]]:
    return {category: a_set(**{category: (0, None)})[category]}


@case("sv2s.a_changed_answer_makes_the_open_batches_stale_once", "SV2-S 4", "SV2-S 9", "D2")
def stale_once(ctx: DiscoveryContext) -> str:
    from glow_domain import profile_settings as ps
    from glow_persistence.models import AppAccount

    viewer = ctx.started(ROMANCE)
    for _ in range(3):
        ctx.started(ROMANCE, FRIENDSHIP)

    def held() -> str:
        page = ctx.page(viewer, limit=1)
        expect(page["next_cursor"] is not None, "more to come")
        return str(page["next_cursor"])

    def version() -> int:
        return int(AppAccount.objects.get(pk=viewer.account_id).preferences_version)

    cursor, before = held(), version()
    # A publication of the starting points moves no batch: the selection does not read them.
    ctx.publish(ps.STARTING_POINTS, ctx.current(ps.STARTING_POINTS))
    again = ctx.page(viewer, cursor=cursor, limit=1)
    expect(len(again["items"]) == 1, "a publication leaves an open batch as it was")
    _answer(ctx, viewer, FRIENDSHIP)
    reply = ctx.stale(viewer, "recommendations", cursor, "a changed answer")
    expect("reason" not in json.dumps(_stale_shape(reply)), "the generic answer")
    expect(version() == before + 1, "one step for the set and the priorities")
    page: dict[str, Any] = ctx.page(viewer)
    expect(len(page["items"]) == 3, "a fresh page is by the new answer")
    expect(len(_broader(ctx, viewer)) == 3, "in both collections")
    return "one step and one stale batch for both; a publication of the setting moves none"


@case("sv2s.a_card_without_words_is_a_whole_answer", "SV2-S 10", "SV2-S 12", "D5")
def card_without_words(ctx: DiscoveryContext) -> str:
    """``ctx.page`` checks each body against the contract's own schema."""
    viewer, silent = ctx.started(ROMANCE), ctx.started(ROMANCE)
    ctx.profiles.data(ctx.profiles.profile(silent, ""), "own_profile", "the words cleared")

    def card(collection: str) -> dict[str, Any]:
        with ctx.counting_port("unsupported-contract" if collection == "discovery" else READY):
            if collection == "discovery":
                ctx.page(viewer)
            (found,) = ctx.page(viewer, collection)["items"]
        result: dict[str, Any] = found
        return result

    for collection in ("recommendations", "discovery"):
        found = card(collection)
        expect(found["profile_id"] == ctx.profile_id(silent), "the profile without words is shown")
        expect(found["summary"] == "", "with an empty summary in its place")
        expect(found["details"]["looking_for"] == [ROMANCE], "and its answer")
    match = _matched(ctx, viewer, silent)
    listed = ctx.profiles.get(viewer, MATCHES, "match_list")["matches"]
    expect([entry["match_id"] for entry in listed] == [str(match.id)], "it is liked and matched")
    return "its card is whole in both collections, with an empty summary; it is liked and matched"


READY = "explicitly-synthetic-ready"


@case("sv2s.a_refused_move_leaves_two_main_answers_apart", "SV2-S 4", "SV2-S 9", "D1", "D8")
def refused_move(ctx: DiscoveryContext) -> str:
    """DM-133's BT1, to its end. Staff try to give a finer answer of romance's to friendship, and
    then to make it a main one. Whoever gave it before would share it with whoever gives it later,
    each meaning something else by it, and the two would see each other."""
    from glow_domain import profile_settings as ps

    before, friend = ctx.started(ROMANCE, "casual"), ctx.started(FRIENDSHIP)
    expect(_each_sees(ctx, before, friend) == NEITHER, "two different main answers")

    def moved(content: Any) -> None:
        content["answers"][1]["finer_ids"].append("casual")

    def made_main(content: Any) -> None:
        content["answers"].append({**copy.deepcopy(content["answers"][1]), "id": "casual"})

    pairs = 0
    # What somebody would answer under each version, and why the one in force refuses it.
    for change, answers in ((moved, (FRIENDSHIP, "casual")), (made_main, ("casual",))):
        content = ctx.current(ps.STARTING_POINTS)
        content["answers"][0]["finer_ids"].remove("casual")
        change(content)
        label = ctx.current_label(ps.STARTING_POINTS)
        result = ctx.profiles.publish(ps.STARTING_POINTS, content)
        limit = "refused:starting_points_keep_each_answers_place"
        expect((result.outcome, result.reason) == ("refused", limit), "refused by its limit's name")
        expect(ctx.current_label(ps.STARTING_POINTS) == label, "the version before stays in force")
        # Somebody who signs up now, and the friend from before, cannot come to share the answer.
        late = ctx.started(FRIENDSHIP)
        for member in (friend, late):
            reply = ctx.profiles.field(member, "looking_for", list(answers))
            ctx.profiles.refused(reply, 400, "invalid_request", "a finer one without its own")
            expect(_each_sees(ctx, before, member) == NEITHER, "neither sees the other")
            for one, other in ((before, member), (member, before)):
                body = _intent(ctx, one, other, "like", ctx.page(one))
                reply = ctx.profiles.command(one, INTERACTION, body)
                ctx.profiles.refused(reply, 409, "stale_version", "a like of a pair not shown")
                expect(_row(one, other) is None, "nothing is written")
            pairs += 1
        expect(_each_sees(ctx, friend, late) == BOTH, "two who look for the same thing do")
    return f"two moves refused; {pairs} pairs with different main answers stay apart, both ways"


# AC3-A's cases register after these. Imported last, so that every name they take from here is
# defined.
from glow_ordering_proof import ac3a_discovery_cases  # noqa: E402, F401
