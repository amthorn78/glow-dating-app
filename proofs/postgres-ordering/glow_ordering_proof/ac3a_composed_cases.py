"""AC3-A's case in the composed suite (its brief's D2 and D3; acceptance checks 1 to 3), registered
after the suite's two journeys and before every later case, on the same disposable composed
database: **the two new reads, walked through a journey of their own** with the worker alone, each
step a request to the composed server over HTTP. It waits for the worker to finish what is queued,
so it runs before the concurrency run, which leaves a queue behind. It names AC3-A's checks as
"AC3-A <n>", and check 7 is its own too: it fails once without what it is for (the record lists
the reversals).

Two members arrive as the journey's do, like each other and match. Each then reads their one list
of matches, which names the other person, and the other person's page: discovery's own card, with
the pair's ten bands from the server's own sample port. A message moves the list's marker and its
count for the one who did not write it. After a block neither has the match in the list, and the
page answers the one refusal. The case writes no row, and no detail line holds a member's value.
"""

from __future__ import annotations

import threading

from glow_ordering_proof.composed_cases import (
    ComposedContext,
    _arrive,
    _chat,
    _undone,
    _until,
    _wrote,
    case,
)
from glow_ordering_proof.composed_support import the_worker
from glow_ordering_proof.discovery_support import NEW_YORK
from glow_ordering_proof.identity_support import Member, expect


@case(
    "ac3a.journey.the_one_list_and_the_other_persons_page",
    "AC3-A 1",
    "AC3-A 2",
    "AC3-A 3",
    "AC3-A 7",
    "D14",
)
def the_two_reads(ctx: ComposedContext) -> str:
    """Over HTTP, with the worker alone: the member's one list of matches and a matched person's
    page, from the match to the block that ends it."""
    from glow_ordering_proof import interaction_cases
    from glow_ordering_proof.discovery_support import expected_card, expected_pair

    discovery, profiles, chat = ctx.discovery, ctx.profiles, _chat(ctx)
    profiles.watch_store()
    mark = len(ctx.capture.written)
    with ctx.statements.window() as seen, the_worker():
        (first, _), (second, _) = _arrive(ctx), _arrive(ctx)
        discovery.hold_area(NEW_YORK)
        for member in (first, second):
            discovery.areas[str(member.account_id)] = NEW_YORK
            expect(chat.own_matches(member) == [], "before the match: an empty list")
        match = interaction_cases._matched(discovery, first, second)
        expect(match.state == "active", "the match is active")
        _until(lambda: _undone() == 0, "the worker made the channel")
        for member, other in ((first, second), (second, first)):
            listed = chat.own_matches(member)
            expect([e["match_id"] for e in listed] == [str(match.id)], "the one match, in the list")
            expect(
                (listed[0]["state"], listed[0]["unread_count"], listed[0]["latest"])
                == ("open", 0, None),
                "a new match: open, nothing unread, no marker",
            )
            card = chat.person(member, match.id)
            pair = expected_pair(member.account_id, other.account_id)
            expect(
                card == expected_card(other.account_id, pair),
                "the other person's card, whole, with the pair's ten bands of the sample port",
            )
            expect(card["profile_id"] == discovery.profile_id(other), "and nobody themselves")
        submission = chat.sent(first, match.id, deliver=False)

        def arrived(who: Member = second, what: str = submission) -> bool:
            page = chat.history(who, match.id)
            return what in [message["submission_id"] for message in page["messages"]]

        _until(arrived, "the other member reads the message")
        for member, unread in ((first, 0), (second, 1)):
            entry = chat.own_matches(member)[0]
            expect(
                entry["latest"] is not None
                and entry["latest"]["submission_id"] == submission
                and entry["unread_count"] == unread,
                "the list has the message's marker, and counts it for the one who did not write",
            )
        chat.conversations(second)
        _, blocked = interaction_cases._block(discovery, first, second, "block")
        expect(blocked.status == 200, "the block")
        for member in (first, second):
            profiles.refused(
                chat.person_reply(member, match.id), 404, "not_found", "the page is refused"
            )
            expect(chat.own_matches(member) == [], "and the match is in neither one's list")
        _until(lambda: _undone() == 0, "the queue drains whole")
    expect(_wrote(seen, threading.get_ident()) == [], "the case's own thread wrote no row")
    warned = ctx.written_since(mark)
    expect('"worker_warning"' not in warned, "and the worker had nothing to warn of")
    chat.hold_provider_ids()
    profiles.hold_media()
    return (
        "two members over HTTP, with the worker alone: each one's list names the other, and"
        " each is given the other's card with the pair's ten bands; a message moves the marker"
        " and the count; after a block the list is empty and the page is refused"
    )
