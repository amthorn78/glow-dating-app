"""AC3-A's cases in the chat suite (its brief's D2, D3 and D4, and acceptance checks 1, 2 and 8,
with a match's bands of check 3; DM-157), registered after the cases of the two older lists and
before every later one, on the same disposable chat database: they read conversations that a
cause makes read-only, so they run before the cases that publish a cause hidden. Each names
AC3-A's checks as "AC3-A <n>", and check 7 is every one's: each fails once without what it is for
(the record lists the reversals).

- **The member's one list of matches** (check 1): a new match and one with messages, each with the
  other person's own name, in the order of the latest message or of the match's own time; a
  read-only one, which is the same entry for every cause; an ended one, a blocked one, a deleted
  person's and another member's, which are never there; and a new match beside 200 conversations,
  which the bound keeps.
- **The list's cost** (check 8): the statements that it sends between its first lock and its
  commit, and how long that takes here, with 1, 20 and 200 matches; the names in one statement
  whatever the number; and no more statements for a further match than ``main`` sent.
- **A matched person's page** (check 2): discovery's own card, by every switch, while the
  conversation is open; one refusal otherwise, whatever the cause or the ending, for a stranger's
  match and for none; and nothing of the person read before chat's rule has decided.
- **A match's bands** (check 3): ten or none for each answer of the port, asked once and after the
  transaction; nothing stored and nothing logged.

What the cases of the two older lists hold, the new list holds wherever those cases run: the
suite's helpers read it beside them (``ChatContext.conversations``, ``match_list``, ``surfaces``).
The populations are written directly in setup (``seed_population``), as the bounded list's is;
nobody of them signs in. No detail line holds a member's value.
"""

from __future__ import annotations

import json
import logging
import secrets
import statistics
import time
from datetime import timedelta
from typing import Any
from unittest import mock
from uuid import UUID, uuid4

from glow_ordering_proof.chat_cases import (
    _block,
    _cause_writers,
    _chat,
    _error_body,
    _ok,
    _pair,
    _refused,
    _unmatch,
    _visibility,
    case,
)
from glow_ordering_proof.chat_support import (
    LIST_BOUND,
    LOCKING,
    ChatContext,
    lock_statements,
    route_reads,
    session_of,
)
from glow_ordering_proof.identity_support import Member, expect

ENTRY_KEYS = {
    "match_id",
    "version",
    "matched_at",
    "display_name",
    "state",
    "unread_count",
    "latest",
}
# What ``main`` sent between the list's first lock and its commit, for a member with 1, 20 and 200
# matches (commit ``e170b3e4``, counted by this case's own counter on a copy of it, with nobody
# having written and with a message in each alike; AC3-A's record has the numbers): 6 statements
# and 8 more for each match. AC3-A adds none for a match (its brief's D2 and D4), and one for all
# the names: a list that sent more would fail here.
MAIN_SENT = {1: 14, 20: 166, 200: 1606}
MAIN_FOR_EACH_MATCH = 8


# -- helpers --------------------------------------------------------------------------------


def _a_name(ctx: ChatContext, member: Member) -> str:
    """A name of the member's own, unlike any other in the run, saved through their route."""
    name = f"Synthetic {secrets.token_hex(4)}"
    ctx.named(member, name)
    return name


def _ids(listed: list[dict[str, Any]]) -> list[str]:
    return [str(entry["match_id"]) for entry in listed]


def _entry(ctx: ChatContext, member: Member, match: Any) -> dict[str, Any]:
    """The member's entry for one match: the older list is read too, and the new one held against
    it (``ChatContext.conversations``)."""
    ctx.conversations(member)
    found = [entry for entry in ctx.own_matches(member) if entry["match_id"] == str(match.id)]
    expect(len(found) == 1, "the match is in the list, once")
    return found[0]


def _people(ctx: ChatContext, count: int) -> list[UUID]:
    """``count`` seeded people, written directly in setup as the bounded list's are; nobody of
    them signs in."""
    from glow_domain import profile_settings as ps

    from glow_ordering_proof.discovery_support import NEW_YORK, seed_population

    return seed_population(count, (NEW_YORK,), ctx.discovery.current_label(ps.ONBOARDING_CONSENT))


def _matched_with(ctx: ChatContext, member: Member, others: list[UUID]) -> list[UUID]:
    """An active match of ``member`` with each of ``others``, made by the adapter's own writer of
    a match (``activate_match``, the proof's way to make one: the match, its chat identities and
    its binding), and delivered, so that each has its channel. Returned in the order given."""
    from glow_persistence.models import Match

    for other in others:
        _ok(_chat().activate_match(member.account_id, other))
    ctx.deliver()
    pairs = {
        frozenset((row[1], row[2])): UUID(str(row[0]))
        for row in Match.objects.filter(state="active").values_list(
            "id", "account_low_id", "account_high_id"
        )
    }
    return [pairs[frozenset((member.account_id, other))] for other in others]


def _dated(matches: list[UUID]) -> None:
    """HARNESS WRITE: **the time that the case means** for each of these matches: a day and more
    ago, and a second older for each place, so the first is the youngest."""
    from glow_persistence.models import Match

    rows = {UUID(str(row.id)): row for row in Match.objects.filter(pk__in=matches)}
    base = min(row.created_at for row in rows.values()) - timedelta(days=1)
    for place, match in enumerate(matches):
        rows[match].created_at = base - timedelta(seconds=place)
    Match.objects.bulk_update(list(rows.values()), ["created_at"])


def _written_in(ctx: ChatContext, member: Member, matches: list[UUID]) -> None:
    """One message of the member's own in each match, in the order given, through the send's
    route, and then delivered: each is an accepted message, with its time."""
    for match_id in matches:
        ctx.sent(member, match_id, deliver=False)
    ctx.deliver()


def _latest_times(matches: list[UUID]) -> dict[UUID, Any]:
    """The time of each match's latest accepted message, read from the disposable database apart
    from the list's own statement: the delivery of its submission's event."""
    from glow_persistence.models import MessageSubmission, OutboxEvent

    by_submission = {
        UUID(str(submission)): UUID(str(match))
        for submission, match in MessageSubmission.objects.filter(
            binding__match_id__in=matches, state="accepted"
        ).values_list("id", "binding__match_id")
    }
    found: dict[UUID, Any] = {}
    for aggregate, delivered in OutboxEvent.objects.filter(
        aggregate_id__in=list(by_submission), state="delivered"
    ).values_list("aggregate_id", "delivered_at"):
        match = by_submission[UUID(str(aggregate))]
        if delivered is not None and (match not in found or delivered > found[match]):
            found[match] = delivered
    return found


def _measured(member: Member, runs: int = 5) -> dict[str, Any]:
    """One read of the list, by the routes' own reader, with every statement's start timed on
    this thread's connection: how many statements it sends from its first lock to its commit, how
    many before, how many of them read a name, and the time from that first lock to the read's
    return, which is just after its commit (the middle one of ``runs`` readings)."""
    from django.db import connection

    reads, session = route_reads(), session_of(member)
    found: list[dict[str, Any]] = []
    for _ in range(runs):
        marks: list[tuple[float, str]] = []

        def record(
            execute: Any, sql: str, params: Any, many: bool, context: Any, marks: Any = marks
        ) -> Any:
            marks.append((time.monotonic(), str(sql)))
            return execute(sql, params, many, context)

        with connection.execute_wrapper(record):
            result = reads.list_conversations(session)
            ended = time.monotonic()
        expect(result.outcome == "listed", "the list is read")
        first = next(i for i, (_, sql) in enumerate(marks) if "FOR SHARE" in sql.upper())
        found.append(
            {
                "entries": len(result.conversations),
                "before": first,
                "statements": len(marks) - first,
                "names": sum(
                    1
                    for _, sql in marks
                    if "display_name" in sql and "glow_persistence_profile" in sql
                ),
                "ms": (ended - marks[first][0]) * 1000,
            }
        )
    counts = {(m["entries"], m["before"], m["statements"], m["names"]) for m in found}
    expect(len(counts) == 1, "each reading of one list sends the same statements")
    return {**found[0], "ms": statistics.median(m["ms"] for m in found)}


def _rows_everywhere() -> dict[str, int]:
    """How many rows each table of the app's own schema holds."""
    from django.apps import apps

    return {
        model._meta.db_table: model.objects.count()
        for model in apps.get_app_config("glow_persistence").get_models()
    }


def _enders(ctx: ChatContext) -> list[tuple[str, Any, bool]]:
    """The three ways that a contact ends for good, each applied by the second member; and whether
    both members can still sign in to look."""

    def unmatch(one: Member, two: Member, match: Any) -> None:
        _unmatch(ctx, two, match)

    def block(one: Member, two: Member, match: Any) -> None:
        _block(ctx, two, one)

    def delete(one: Member, two: Member, match: Any) -> None:
        _ok(_chat().delete(two.account_id))

    return [("unmatch", unmatch, True), ("block", block, True), ("deletion", delete, False)]


# -- the member's one list of matches (check 1) -------------------------------------------------


@case("ac3a.matches.names_states_and_order", "AC3-A 1", "AC3-A 7", "D2")
def names_states_and_order(ctx: ChatContext) -> str:
    """The list names each match: its ID, its version and its time, which are its row's, the other
    person's own name, as it is now, and whether it is open, with the unread count and the latest
    message's marker that the older list gives. A new match has no marker. **The order is the
    latest message's, or the match's own time where nobody has written:** a newer match stands
    before an older one, a message puts its match first, and a match made after it stands before
    that. The older list has the same order. No text of a message is in it."""
    member = ctx.visible()
    first, second, third = ctx.visible(), ctx.visible(), ctx.visible()
    names = {str(m.account_id): _a_name(ctx, m) for m in (first, second, third)}
    one = ctx.matched(member, first)
    two = ctx.matched(member, second)

    def read(order: list[Any], what: str) -> dict[str, dict[str, Any]]:
        older = ctx.conversations(member)
        listed = ctx.own_matches(member)
        expect(_ids(listed) == [str(match.id) for match in order], what)
        expect(list(older) == _ids(listed), f"{what}: and the older list has the same order")
        for entry in listed:
            expect(set(entry) == ENTRY_KEYS, "an entry has its seven fields, and no other")
        return {entry["match_id"]: entry for entry in listed}

    found = read([two, one], "two new matches: the newer first, by the match's own time")
    for match, other in ((one, first), (two, second)):
        entry = found[str(match.id)]
        expect(entry["display_name"] == names[str(other.account_id)], "the other person's name")
        expect(
            (entry["state"], entry["unread_count"], entry["latest"], entry["version"])
            == ("open", 0, None, 1),
            "a new match: open, nothing unread, no marker, at its first version",
        )
    theirs = ctx.sent(first, one.id)
    found = read([one, two], "a message puts the older match first")
    entry = found[str(one.id)]
    expect(entry["unread_count"] == 1, "with one unread, the other person's")
    expect(
        entry["latest"] is not None and entry["latest"]["submission_id"] == theirs,
        "and the marker of that message",
    )
    expect(found[str(two.id)]["latest"] is None, "the other match is still new")
    three = ctx.matched(member, third)
    read([three, one, two], "a match made after that message stands before it")
    own = ctx.sent(member, two.id)
    found = read([two, three, one], "and the member's own message moves its match to the front")
    expect(
        found[str(two.id)]["unread_count"] == 0
        and found[str(two.id)]["latest"]["submission_id"] == own,
        "with nothing unread there: it is their own",
    )
    renamed = _a_name(ctx, first)
    found = read([two, three, one], "a new name changes no order")
    expect(found[str(one.id)]["display_name"] == renamed, "and the list gives the name as it is")
    served = json.dumps(ctx.own_matches_alone(member))
    expect(not any(text in served for text in ctx.texts.values()), "no text of a message is in it")
    theirs_list = ctx.own_matches(first)
    expect(_ids(theirs_list) == [str(one.id)], "the other member's list holds their one match")
    expect(theirs_list[0]["unread_count"] == 0, "with nothing unread of their own message")
    return (
        "3 matches of one member: names, states, counts and markers as the rows have them; 5"
        " orders, each by the latest message or the match's own time, in both lists"
    )


@case("ac3a.matches.read_only_is_the_same_for_every_cause", "AC3-A 1", "AC3-A 7", "OD-60 H")
def read_only_the_same(ctx: ChatContext) -> str:
    """For each cause that makes a conversation read-only: the entry is the one that was there
    while it was open, with its name, its unread count and the time of its latest message, and
    with ``read_only`` for ``open``. **Nothing else changes, so no cause can be told from another:**
    with what belongs to the match taken out, every cause leaves the same entry."""
    shapes, done = set(), []
    for name, apply in _cause_writers(ctx):
        reader, other, match = _pair(ctx)
        label = _a_name(ctx, other)
        ctx.sent(other, match.id)
        ctx.sent(reader, match.id)
        before = _entry(ctx, reader, match)
        expect(
            (before["state"], before["unread_count"], before["display_name"]) == ("open", 1, label),
            f"{name}: open before, with the person's name and one unread",
        )
        apply(reader, other)
        after = _entry(ctx, reader, match)
        expect(
            after == {**before, "state": "read_only"},
            f"{name}: the same entry, read-only: its name, its count and its marker kept",
        )
        shape = {**after, "match_id": "", "matched_at": "", "display_name": "", "latest": {}}
        shapes.add(json.dumps(shape, sort_keys=True))
        done.append(name)
    expect(len(shapes) == 1, "one entry for every cause: none tells its cause")
    return f"{len(done)} causes: each leaves the entry that was there, read-only, and the same one"


@case("ac3a.matches.an_ended_one_and_another_members_are_never_there", "AC3-A 1", "AC3-A 7", "D2")
def ended_never_there(ctx: ChatContext) -> str:
    """After an unmatch, a block and the other person's deletion the match is in the list of
    neither member, while another match of the same member stays with its name. A member sees
    their own matches alone: somebody with none is given an empty list."""
    checked = 0
    for name, end, both in _enders(ctx):
        one, two, match = _pair(ctx)
        keeper = ctx.visible()
        kept = ctx.matched(one, keeper)
        label = _a_name(ctx, keeper)
        ctx.sent(two, match.id)
        expect(_ids(ctx.own_matches(one)) == [str(match.id), str(kept.id)], f"{name}: two before")
        end(one, two, match)
        ctx.conversations(one)
        listed = ctx.own_matches(one)
        expect(_ids(listed) == [str(kept.id)], f"{name}: the ended one is gone, the other stays")
        expect(listed[0]["display_name"] == label, f"{name}: with its name")
        if both:
            expect(ctx.own_matches(two) == [], f"{name}: and it is not in the ender's list")
            checked += 1
        expect(_ids(ctx.own_matches(keeper)) == [str(kept.id)], f"{name}: nor in a third one's")
        checked += 1
    expect(ctx.own_matches(ctx.visible()) == [], "a member with no match: an empty list")
    return f"unmatch, block and deletion: the match is in no list ({checked} members checked)"


@case("ac3a.matches.a_new_one_beside_two_hundred_conversations", "AC3-A 1", "AC3-A 7", "D2")
def new_beside_two_hundred(ctx: ChatContext) -> str:
    """A member with 200 conversations, each with a message, and then one new match. The list
    holds 200, never more, and **the new match is first among them,** by its own time: the
    conversation whose latest message is the oldest gives way. Before AC3-A every match without a
    message stood last, so this member would not have seen the new one. A message in the
    conversation that gave way brings it back, and the next oldest goes."""
    member = ctx.visible()
    people = _people(ctx, LIST_BOUND + 1)
    written = _matched_with(ctx, member, people[:LIST_BOUND])
    _dated(written)
    _written_in(ctx, member, written)
    times = _latest_times(written)
    expect(len(times) == LIST_BOUND, "each of the 200 has an accepted message")
    by_message = sorted(written, key=lambda match: (times[match], str(match)), reverse=True)

    def read(order: list[UUID], what: str) -> list[dict[str, Any]]:
        listed = ctx.own_matches(member)
        expect(len(listed) == LIST_BOUND, f"{what}: the list holds 200, never more")
        expect(_ids(listed) == [str(match) for match in order], what)
        expect(
            _ids(ctx.conversations_alone(member)) == _ids(listed),
            f"{what}: and the older list has the same 200 in the same order",
        )
        return listed

    listed = read(by_message, "200 conversations, by their latest message")
    expect(all(entry["latest"] is not None for entry in listed), "each with its marker")
    # The new match, made now by the same writer: it is younger than every message.
    later = _matched_with(ctx, member, people[LIST_BOUND:])[0]
    listed = read([later, *by_message[:-1]], "a new match is first, and the oldest gives way")
    expect(listed[0]["latest"] is None, "the new match has no marker")
    gone = by_message[-1]
    ctx.sent(member, gone)
    back = read(
        [gone, later, *by_message[:-2]], "a message brings that one back, and the next goes"
    )
    expect(back[0]["latest"] is not None, "with its marker")
    return (
        "200 conversations and one new match: the list holds 200, the new one first by its own"
        " time; a message brings back the one that gave way"
    )


# -- the list's cost (check 8) ------------------------------------------------------------------


@case("ac3a.matches.the_lists_cost_with_1_20_and_200", "AC3-A 8", "AC3-A 7", "D4")
def the_lists_cost(ctx: ChatContext) -> str:
    """What one read of the list costs while it holds the rows (the brief's D4): the statements
    that it sends between its first lock and its commit, and the time that takes on this
    database, for members with 1, 20 and 200 matches, first with nobody having written and then
    with a message in each. **The names are one statement, whatever the number.** And a further
    match costs what it cost on ``main``, 8 statements: AC3-A adds none for a match, so at each
    size the list sends what ``main`` sent and one statement more, for the names."""
    sizes = (1, 20, LIST_BOUND)
    members = {size: ctx.visible() for size in sizes}
    people = _people(ctx, LIST_BOUND)
    matches = {size: _matched_with(ctx, members[size], people[:size]) for size in sizes}
    found: dict[str, dict[int, dict[str, Any]]] = {"new": {}, "written": {}}
    for size in sizes:
        found["new"][size] = _measured(members[size])
    for size in sizes:
        _written_in(ctx, members[size], matches[size])
        found["written"][size] = _measured(members[size])
    lines = []
    for kind, by_size in found.items():
        for size in sizes:
            measured = by_size[size]
            expect(measured["entries"] == size, f"{kind}, {size}: every match is listed")
            expect(measured["names"] == 1, f"{kind}, {size}: the names are one statement")
            expect(
                measured["before"] == by_size[sizes[0]]["before"],
                f"{kind}, {size}: as many statements before the first lock, whatever the number"
                f" ({measured['before']})",
            )
        small, middle, large = (by_size[size]["statements"] for size in sizes)
        expect(
            middle - small == MAIN_FOR_EACH_MATCH * (sizes[1] - sizes[0])
            and large - middle == MAIN_FOR_EACH_MATCH * (sizes[2] - sizes[1]),
            f"{kind}: each further match costs {MAIN_FOR_EACH_MATCH} statements, as on main",
        )
        expect(
            [small, middle, large] == [MAIN_SENT[size] + 1 for size in sizes],
            f"{kind}: what main sent and one statement more, at each size"
            f" ({small}, {middle}, {large})",
        )
        lines.append(
            f"{kind}: "
            + "; ".join(
                f"{size}: {by_size[size]['statements']} statements, {by_size[size]['ms']:.0f} ms"
                for size in sizes
            )
        )
    return (
        "between the first lock and the commit, for 1, 20 and 200 matches. "
        + ". ".join(lines)
        + f". Each further match: {MAIN_FOR_EACH_MATCH} statements, as on main; all the names:"
        " one statement more"
    )


# -- a matched person's page (check 2) ----------------------------------------------------------


@case("ac3a.person.the_card_of_discovery_and_every_switch", "AC3-A 2", "AC3-A 7", "OD-60")
def the_card_and_every_switch(ctx: ChatContext) -> str:
    """While the conversation is open the page gives the other person's card, in one piece: what
    their own rows say, and **what discovery shows of them to somebody else,** field for field,
    with the bands of this pair. Each switch that the person turns off takes its field from the
    page as it takes it from discovery; a withdrawn consent to the sensitive fields takes those;
    and a photo that is held, removed or not approved has no reference. Each member is given the
    other, and nobody themselves."""
    from glow_profiles import media

    from glow_ordering_proof.discovery_support import (
        expected_card,
        expected_pair,
        expected_refs,
    )
    from glow_ordering_proof.profile_support import (
        ORIENTATION_VALUES,
        RELATIONSHIP_VALUE,
        RecordingHold,
        test_ports,
    )

    discovery = ctx.discovery
    ctx.profiles.ensure_test_lists()
    reader, other, onlooker = ctx.visible(), ctx.visible(), ctx.visible()
    match = ctx.matched(reader, other)
    for member in (reader, other, onlooker):
        discovery.accept_sensitive(member)
    fields: dict[str, tuple[list[str], dict[str, Any]]] = {
        "gender": (["non-binary"], {"own_words": "Synthetic own words"}),
        "orientation": ([ORIENTATION_VALUES[0]], {"own_words": "Synthetic orient words"}),
        "relationship_status": ([RELATIONSHIP_VALUE], {}),
    }
    for name, (values, more) in fields.items():
        discovery.set_field(other, name, values, shown=True, **more)
    _a_name(ctx, other)
    compared = 0

    def same(what: str) -> dict[str, Any]:
        nonlocal compared
        with discovery.counting_port():
            card = ctx.person(reader, match.id)
            shown = discovery.page(onlooker, "discovery")["items"]
        seen = [c for c in shown if c["profile_id"] == discovery.profile_id(other)]
        expect(len(seen) == 1, f"{what}: discovery shows the person to somebody else")
        whole = expected_card(other.account_id, expected_pair(reader.account_id, other.account_id))
        expect(card == whole, f"{what}: the whole card, as the person's own rows say")
        for name in ("profile_id", "display_name", "age", "summary", "media_delivery_refs"):
            expect(card[name] == seen[0][name], f"{what}: {name}, as discovery shows it")
        expect(card["details"] == seen[0]["details"], f"{what}: the details, as discovery's")
        compared += 1
        return card

    card = same("every switch on")
    details = card["details"]
    expect(
        details["gender"]["own_words"] is not None
        and details["orientation"]["own_words"] is not None
        and details["relationship_status"] is not None
        and details["area_name"]
        and details["looking_for"],
        "with every field that the person shows, their own words too",
    )
    expect(card["compatibility"]["status"] == "ready", "and the pair's bands")
    for name, (values, more) in fields.items():
        discovery.set_field(other, name, values, shown=False, **more)
        expect(same(f"{name} off")["details"][name] is None, f"{name}: off, it is not on the page")
        discovery.set_field(other, name, values, shown=True, **more)
        expect(same(f"{name} on")["details"][name] is not None, f"{name}: on again, it is")
    ctx.profiles.data(
        ctx.profiles.sensitive(other, "withdrawn"), "sensitive_consent", "the withdrawal"
    )
    expect(
        same("the sensitive consent withdrawn")["details"]["orientation"] is None,
        "a withdrawn consent to the sensitive fields takes them from the page",
    )
    # Photos: one held by the moderation port, one removed, one never approved.
    held = ctx.profiles.approved_photo(other)
    removed = ctx.profiles.approved_photo(other)
    removal = ctx.profiles.media_intent(other, "remove", asset_id=removed)
    ctx.profiles.data(ctx.profiles.command(other, "/api/v1/media", removal), "media", "removed")
    ctx.profiles.uploaded_photo(other)
    hold = RecordingHold({UUID(held)})
    with mock.patch.object(media, "media_ports", lambda: test_ports(hold=hold)):
        with discovery.counting_port():
            card = ctx.person(reader, match.id)
        expected = expected_refs(other.account_id)
    expect(card["media_delivery_refs"] == expected, "approved, deliverable photos only")
    expect(len(expected) == 1, "the held, removed and unapproved photos have no reference")
    expect(UUID(held) in hold.asked, "the hold port was asked")
    with discovery.counting_port():
        theirs = ctx.person(other, match.id)
    expect(
        theirs
        == expected_card(reader.account_id, expected_pair(other.account_id, reader.account_id)),
        "the other member is given the reader's card, with the pair read their way round",
    )
    expect(theirs["profile_id"] != card["profile_id"], "and nobody is given themselves")
    return (
        f"the page is discovery's own card in {compared} states of the person's switches; a"
        f" held, a removed and an unapproved photo are not on it; each member is given the other"
    )


@case("ac3a.person.one_refusal_whatever_the_cause", "AC3-A 2", "AC3-A 7", "OD-60 H")
def one_refusal(ctx: ChatContext) -> str:
    """The page is given only while the conversation is open. For each cause that makes it
    read-only, after an unmatch, a block and a deletion, for a stranger's match and for one that
    does not exist, **it answers one refusal:** the same body in every case, which is the history
    read's in code, status and ``retryable``. A cause that ends gives the page back."""
    discovery = ctx.discovery
    bodies: dict[str, str] = {}

    def given(member: Member, other: Member, match: Any, what: str) -> None:
        with discovery.counting_port():
            card = ctx.person(member, match.id)
        expect(card["profile_id"] == discovery.profile_id(other), f"{what}: the page is given")

    def refused(member: Member, match_id: Any, what: str) -> None:
        with discovery.counting_port() as calls:
            reply = ctx.person_reply(member, match_id)
        _refused(ctx, reply, 404, "not_found", f"{what}: the page is refused")
        expect(calls[0] == 0, f"{what}: and no pair is asked for")
        bodies[what] = _error_body(reply)

    for name, apply in _cause_writers(ctx):
        reader, other, match = _pair(ctx)
        given(reader, other, match, f"{name}, before")
        apply(reader, other)
        refused(reader, match.id, name)
    for name, end, both in _enders(ctx):
        one, two, match = _pair(ctx)
        given(one, two, match, f"{name}, before")
        end(one, two, match)
        refused(one, match.id, name)
        if both:
            refused(two, match.id, f"{name}, the ender")
    reader, other, match = _pair(ctx)
    stranger = ctx.visible()
    refused(stranger, match.id, "a stranger's match")
    refused(reader, uuid4(), "a match that does not exist")
    _visibility(ctx, other, "pause")
    refused(reader, match.id, "a pause")
    _visibility(ctx, other, "resume")
    given(reader, other, match, "the pause ended")
    expect(len(set(bodies.values())) == 1, "one refusal, whatever the cause or the ending")
    history = ctx.history_reply(stranger, match.id)
    _refused(ctx, history, 404, "not_found", "the history read of a stranger's match")
    again = ctx.person_reply(stranger, match.id)
    expect(
        (again.status, (again.body or {}).get("code"), (again.body or {}).get("retryable"))
        == (history.status, (history.body or {}).get("code"), (history.body or {}).get("retryable"))
        and _error_body(again) == _error_body(history),
        "and it is the history read's refusal",
    )
    return f"{len(bodies)} refusals, for every cause and every ending: one answer, the history's"


@case("ac3a.person.nothing_of_the_person_before_the_rule", "AC3-A 2", "AC3-A 7", "D19")
def nothing_before_the_rule(ctx: ChatContext) -> str:
    """Chat's read rule decides first, under its own locks: in a page that is given, the accounts,
    the match and the session are locked, and ``chat.history``'s pointer and then the selection's
    in name order, before the one statement that reads the person; the photos are read after it.
    **In a page that is refused, nothing of the person is read at all:** no statement for the
    person, no pointer of the selection and no photo, for a cause, an ending and a stranger."""
    from glow_discovery import policy
    from glow_domain import profile_settings as ps

    discovery = ctx.discovery
    reader, other, match = _pair(ctx)

    def sent_by(member: Member, match_id: Any, status: int) -> Any:
        with discovery.counting_port(), lock_statements() as sent:
            reply = ctx.person_reply(member, match_id)
        expect(reply.status == status, f"the page answers {status}")
        return sent

    def at(sent: Any, word: str) -> list[int]:
        return [i for i, sql in enumerate(sent.order) if word in sql]

    def pointers(sent: Any) -> list[tuple[int, str]]:
        """Each lock of a setting's pointer, with its place among the statements: the locking
        statement whose one parameter is a setting's name."""
        places = [i for i, sql in enumerate(sent.order) if LOCKING.search(sql)]
        return [
            (place, str(params[0]))
            for place, (_, params) in zip(places, sent.statements, strict=True)
            if isinstance(params, (list, tuple))
            and len(params) == 1
            and str(params[0]) in ps.ALL_SETTINGS
        ]

    sent = sent_by(reader, match.id, 200)
    person = at(sent, "%(person)s")
    expect(len(person) == 1, "one statement reads the person")
    locks = [i for i, sql in enumerate(sent.order) if "FOR SHARE" in sql.upper()]
    for table in (
        "glow_persistence_appaccount",
        "glow_persistence_match",
        "glow_persistence_accountsession",
    ):
        held = [i for i in locks if table in sent.order[i]]
        expect(bool(held) and min(held) < person[0], f"{table}: locked before the person is read")
    held_pointers = pointers(sent)
    expect(
        [name for _, name in held_pointers] == [ps.HISTORY, *sorted(policy.SELECTION_SETTINGS)],
        "the pointers: chat.history first, then the selection's, in name order",
    )
    expect(
        max(place for place, _ in held_pointers) < person[0],
        "and every pointer is held before the person is read",
    )
    photos = at(sent, "glow_persistence_mediaasset")
    expect(any(i > person[0] for i in photos), "the photos' references are read after it")
    checked = 0

    def nothing(member: Member, match_id: Any, what: str) -> None:
        nonlocal checked
        sent = sent_by(member, match_id, 404)
        expect(at(sent, "%(person)s") == [], f"{what}: no statement reads the person")
        expect(at(sent, "glow_persistence_mediaasset") == [], f"{what}: nor a photo")
        expect(at(sent, "glow_persistence_profilefieldchoice") == [], f"{what}: nor a field")
        expect(
            not {name for _, name in pointers(sent)} - {ps.HISTORY},
            f"{what}: and no pointer of the selection",
        )
        checked += 1

    nothing(ctx.visible(), match.id, "a stranger's match")
    nothing(reader, uuid4(), "a match that does not exist")
    _visibility(ctx, other, "pause")
    nothing(reader, match.id, "a read-only conversation")
    _visibility(ctx, other, "resume")
    _unmatch(ctx, other, match)
    nothing(reader, match.id, "an ended match")
    return (
        f"given: the rule's locks and {1 + len(policy.SELECTION_SETTINGS)} pointers in order,"
        f" then the person, then the photos; refused {checked} ways: nothing of the person read"
    )


# -- a match's bands (check 3) ------------------------------------------------------------------


@case("ac3a.person.bands_for_each_answer_of_the_port", "AC3-A 3", "AC3-A 7", "D3")
def a_matchs_bands(ctx: ChatContext) -> str:
    """For a match, as for a card of discovery: a ready pair gives its ten bands by name, the
    sample's own for these two, with its source; any other answer of the port gives its state
    alone, and the page is still given. The pair is asked for once, this one and no other, **after
    the page's transaction.** No port is ``unavailable``, with nothing asked; a missing chart is
    ``pending``, with nothing asked; a port that raises is ``provider_unavailable``, to be tried
    again. Nothing is stored, since a page writes no row at all, and nothing of a band is logged."""
    from glow_persistence.models import EngineIdentity

    from glow_ordering_proof.ac3a_discovery_cases import ANSWERS
    from glow_ordering_proof.discovery_support import expected_pair

    discovery = ctx.discovery
    reader, other, match = _pair(ctx)
    pair = expected_pair(reader.account_id, other.account_id)
    records: list[tuple[str, str]] = []

    class Capture(logging.Handler):
        def emit(self, record: logging.LogRecord) -> None:
            records.append(
                (record.name, record.getMessage() + " " + json.dumps(vars(record), default=str))
            )

    handler = Capture(level=logging.DEBUG)
    root, own = logging.getLogger(), logging.getLogger("glow_discovery")
    level = own.level
    before = _rows_everywhere()
    root.addHandler(handler)
    own.setLevel(logging.DEBUG)
    try:
        for answer, said in ANSWERS.items():
            with discovery.watching_port(answer) as seen:
                card = ctx.person(reader, match.id)
            wanted = pair if said == "ready" else {"status": said}
            expect(card["compatibility"] == wanted, f"{said}: ten bands, or the state alone")
            expect(
                seen
                == [
                    {
                        "inside": False,
                        "viewer": str(reader.account_id),
                        "candidate": str(other.account_id),
                    }
                ],
                f"{said}: asked once, for this pair, after the page's transaction",
            )
        with discovery.watching_port() as seen:
            theirs = ctx.person(other, match.id)
        expect(
            theirs["compatibility"] == expected_pair(other.account_id, reader.account_id),
            "the other member's page: the pair read their way round",
        )
        with discovery.watching_port(None) as seen:
            card = ctx.person(reader, match.id)
        expect(card["compatibility"] == {"status": "unavailable"}, "no port: unavailable")
        expect(seen == [], "and nothing is asked of a port that is not there")
        served = len(records)
        with discovery.watching_port(error=RuntimeError("synthetic")) as seen:
            reply = ctx.person_reply(reader, match.id)
        _refused(ctx, reply, 503, "provider_unavailable", "a port that raises")
        expect((reply.body or {}).get("retryable") is True, "to be tried again")
        expect(len(seen) == 1 and not seen[0]["inside"], "asked once, after the transaction")
    finally:
        own.setLevel(level)
        root.removeHandler(handler)
    expect(_rows_everywhere() == before, "no page wrote a row: nothing of a band is stored")
    slices = [name for name, _ in records if name.startswith("glow_discovery")]
    expect(
        not [name for name, _ in records[:served] if name.startswith("glow_discovery")],
        "a page that is given writes no record of the slice's own",
    )
    expect(
        slices == ["glow_discovery.person_views"],
        "the control is heard: the refusal's one record",
    )
    said = next(line for name, line in records if name == "glow_discovery.person_views")
    expect("RuntimeError" in said and "synthetic" not in said, "by the exception's type alone")
    words = {json.dumps(pair["bands"]), json.dumps(pair["bands"], separators=(",", ":"))}
    words.add(repr(pair["bands"]))
    expect(
        not any(text in line for _, line in records for text in words),
        "and no record of any logger holds the pair's bands",
    )
    # HARNESS WRITE: the other person's chart mapping goes, as a chart that was never made.
    EngineIdentity.objects.filter(account_id=other.account_id).delete()
    with discovery.watching_port() as seen:
        card = ctx.person(reader, match.id)
    expect(card["compatibility"] == {"status": "pending"}, "no chart: pending")
    expect(seen == [], "with no call for the pair")
    return (
        f"a match's bands on {len(ANSWERS)} answers of the port, each asked once after the"
        f" transaction; no port, no chart and a raising port; no row written and no band logged"
    )
