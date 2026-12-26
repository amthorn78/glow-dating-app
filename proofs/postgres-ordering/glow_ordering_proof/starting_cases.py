"""SV2-S's cases in the profile suite (its brief's acceptance checks 1 to 3, 5 to 12 and 14; OD-114;
DM-131 to DM-133), on the same disposable profile database: what sign-up's answers start a member
with, and what Glow may move afterwards. Each names SV2-S's checks as "SV2-S <n>". Check 4 and the
card of check 10 are the discovery suite's, and check 13 is the composed suite's.

What a main answer starts is read from this suite's own table (``profile_support.STARTS``), the
brief's D1 written a second time, and never from the app's setting. The seed's case is in
``profile_cases``, second in the plan: it needs a database in which nobody has answered yet.

No case waits. No detail line holds a member's value.
"""

from __future__ import annotations

import copy
import itertools
import json
from collections.abc import Callable
from dataclasses import asdict
from datetime import timedelta
from functools import partial
from typing import Any
from unittest import mock
from uuid import UUID, uuid4

from glow_ordering_proof.profile_cases import (
    _account,
    _answering,
    _backend_pid,
    _counted_today,
    _counts,
    _events,
    _priority_rows,
    _profile_row,
    _within_one_utc_day,
    case,
)
from glow_ordering_proof.profile_support import (
    ADULT,
    CREATIVE,
    FIELDS,
    FINER,
    FRIENDSHIP,
    NEW_YORK,
    PREFERENCES,
    PRIORITIES,
    PROFILE,
    ROMANCE,
    STAFF,
    STARTING_POINT,
    STARTS,
    WORK,
    ProfileContext,
    ValueLedger,
    a_set,
    db_today,
    expect,
    seed_chart,
    starting_set,
    years_ago,
)

# -- helpers --------------------------------------------------------------------------------


def _newcomer(ctx: ProfileContext) -> Any:
    """A member with a profile and nothing said yet: the step before sign-up's question."""
    member = ctx.member()
    ctx.accept_onboarding(member)
    ctx.data(ctx.profile(member, ""), "own_profile", "a profile without words")
    return member


def _answer(ctx: ProfileContext, member: Any, *answers: str) -> None:
    reply = ctx.field(member, "looking_for", list(answers))
    ctx.data(reply, "own_profile_fields", "an answer")


def _sets(ctx: ProfileContext, member: Any) -> dict[str, list[str]]:
    found = ctx.get(member, PREFERENCES, "own_preferences")["selections"]
    return {entry["dimension"]: entry["accepted_option_ids"] for entry in found}


def _narrow(ctx: ProfileContext, member: Any, **changed: list[str]) -> Any:
    """The member's sets as they read them, with these changed: what a form sends back."""
    return ctx.sets(member, {**_sets(ctx, member), **changed})


def _facts(ctx: ProfileContext, member: Any) -> tuple[bool, bool, str | None]:
    """The read's three facts, beside what the member's own rows say of each."""
    from glow_persistence.models import Preferences

    told = ctx.starting_point(member)
    row = Preferences.objects.get(account_id=member.account_id)
    expect(told["version"] == row.version, "the read's version is the preferences' own")
    facts = (told["show_me_saved"], told["looking_for_follows"], told["priorities_from"])
    held = (row.show_me_saved, row.looking_for_follows, row.starting_answer)
    expect(facts == held, "the read says what is so")
    return facts


def _first_priority(ctx: ProfileContext, member: Any) -> str | None:
    found: str | None = ctx.own_priorities(member)["number_one"]
    return found


def _holds(ctx: ProfileContext, member: Any, answer: str) -> bool:
    """Whether the member's ten are exactly what this main answer starts, in the rows and in the
    read."""
    first, _ = STARTS[answer]
    ten = starting_set(answer)
    rows = sorted(
        (category, own["importance"], own["level"], category == first)
        for category, own in ten.items()
    )
    read = ctx.own_priorities(member)
    return _priority_rows(member.account_id) == rows and (
        (read["number_one"], read["priorities"]) == (first, ten)
    )


def _snapshot(account_id: UUID, *, records: bool = True) -> tuple[Any, ...]:
    """Every column of every row that a save of an answer, a set or a priority could write for one
    account, and the number of events and of audit rows."""
    from glow_persistence.models import (
        AppAccount,
        DiscoveryPriority,
        IdempotencyRecord,
        OutboxEvent,
        Preferences,
        PreferenceSetEntry,
        Profile,
        ProfileFieldChoice,
        StaffAudit,
    )

    own = {"account_id": account_id}
    held = IdempotencyRecord.objects.filter(actor_id=account_id).order_by("pk")
    return (
        AppAccount.objects.filter(pk=account_id).values_list().get(),
        list(Profile.objects.filter(**own).values()),
        list(Preferences.objects.filter(**own).values()),
        list(PreferenceSetEntry.objects.filter(**own).order_by("pk").values()),
        list(DiscoveryPriority.objects.filter(**own).order_by("pk").values()),
        list(ProfileFieldChoice.objects.filter(**own).order_by("pk").values()),
        list(held.values()) if records else None,
        OutboxEvent.objects.count(),
        StaffAudit.objects.count(),
    )


def _profile_id(ctx: ProfileContext, member: Any) -> str:
    return str(ctx.get(member, PROFILE, "own_profile")["profile_id"])


def _preferences_id(account_id: UUID) -> UUID:
    from glow_persistence.models import Preferences

    return UUID(str(Preferences.objects.values_list("id", flat=True).get(account_id=account_id)))


# -- the first answer (D1 to D3) -------------------------------------------------------------


@case(
    "sv2s.the_first_answer_gives_its_ten_and_its_set",
    *("SV2-S 1", "SV2-S 6", "SV2-S 7", "SV2-S 12"),
    *("D1", "D2", "D3", "OD-114"),
)
def sv2s_first_answer(ctx: ProfileContext) -> str:
    from glow_persistence.models import OutboxEvent, Preferences

    catalog = ctx.catalog(ctx.member())
    offered = {entry["id"]: entry for entry in catalog["looking_for_answers"]}
    expect(list(offered) == list(STARTS), "the catalog has the four main answers, in their order")
    bystander = _newcomer(ctx)
    before_profile = ctx.member()
    ctx.refused(
        ctx.call(before_profile, "GET", STARTING_POINT), 404, "not_found", "before a profile"
    )
    for answer, (first, _) in STARTS.items():
        entry = offered[answer]
        expect(
            (entry["number_one"], entry["priorities"]) == (first, starting_set(answer)),
            "the catalog says what each starts",
        )
        expect(entry["finer_ids"] == (list(FINER) if answer == ROMANCE else []), "and its finer")
        member = _newcomer(ctx)
        account = member.account_id
        expect(_facts(ctx, member) == (False, False, None), "nothing is told before an answer")
        expect(set(map(tuple, _sets(ctx, member).values())) == {("all",)}, "every set at all")
        row, was = Preferences.objects.get(account_id=account), _account(account)
        body = {
            "operation": "profile_field",
            "meta": ctx.meta(0),
            "policy_version": catalog["policy_version"],
            "field": "looking_for",
            "value_ids": [answer],
            "own_words": None,
            "shown": True,
        }
        ctx.hold_answers([answer])
        saved = ctx.data(ctx.command(member, FIELDS, body), "own_profile_fields", "the answer")
        expect(saved["looking_for"]["value_ids"] == [answer], "the answer is held")
        expect(_holds(ctx, member, answer), "ten rows, exactly the answer's, and its number one")
        sets = _sets(ctx, member)
        expect(sets.pop("looking_for") == [answer], 'the "looking for" set is their own answer')
        expect(set(map(tuple, sets.values())) == {("all",)}, "and the other three stay at all")
        after, now = Preferences.objects.get(account_id=account), _account(account)
        expect(
            (after.version, now.preferences_version)
            == (row.version + 1, was.preferences_version + 1),
            "one step of the preferences for both",
        )
        expect(now.eligibility_version == was.eligibility_version + 1, "and one of the answer")
        expect(after.policy_version == catalog["policy_version"], "the set has its catalog")
        expect(_events(after.id, "preferences_changed") == 1, "one preferences_changed")
        event = OutboxEvent.objects.get(aggregate_id=after.id, event_type="preferences_changed")
        expect((event.payload_ref, event.aggregate_version) == (after.id, after.version), "a name")
        expect(_counted_today(account) == (None, 0), "no change of the day is used")
        expect(_facts(ctx, member) == (False, True, answer), "the read says both are Glow's")
        # A repeat of the command.
        kept = _snapshot(account)
        again = ctx.data(ctx.command(member, FIELDS, body), "own_profile_fields", "its repeat")
        expect(again == saved, "a repeat answers the same")
        expect(_snapshot(account) == kept, "and changes nothing")
    # The owner's alone.
    ctx.refused(ctx.call(member, "GET", STARTING_POINT, bearer=None), 401, "unauthenticated", "no")
    reply = ctx.call(member, "GET", f"{STARTING_POINT}?account={bystander.account_id}")
    ctx.refused(reply, 400, "invalid_request", "no query names another member")
    ctx.refused(ctx.command(member, STARTING_POINT, {}), 405, "invalid_request", "a read alone")
    expect(_facts(ctx, bystander) == (False, False, None), "nobody else's rows moved")
    expect(_priority_rows(bystander.account_id) == [], "nor were any given")
    return "each of the four main answers gives its ten and its set in one step; a repeat, nothing"


@case("sv2s.what_was_set_before_the_first_answer_stays", "SV2-S 1", "SV2-S 7", "D2", "D3")
@_within_one_utc_day
def sv2s_set_before(ctx: ProfileContext) -> str:
    from glow_persistence.models import Preferences

    seen = 0

    def start(*steps: Callable[[Any], Any]) -> Any:
        nonlocal seen
        member = _newcomer(ctx)
        for step in steps:
            expect(step(member).status == 200, "a step before the answer")
        _answer(ctx, member, ROMANCE)
        seen += 1
        return member

    def everyone(member: Any) -> Any:
        return ctx.sets(member, {})

    def rank(member: Any) -> Any:
        return ctx.prioritize(member, "drive")

    member = start(everyone)
    expect(_facts(ctx, member) == (True, False, ROMANCE), "everyone, saved, is a choice")
    expect(_sets(ctx, member)["looking_for"] == ["all"], "and stays")
    expect(_holds(ctx, member, ROMANCE), "the priorities have a rule of their own")
    member = start(lambda m: ctx.sets(m, {"looking_for": [FRIENDSHIP]}))
    expect(_facts(ctx, member) == (True, False, ROMANCE), "so is another set")
    expect(_sets(ctx, member)["looking_for"] == [FRIENDSHIP], "which stays too")
    member = start(rank)
    expect(_facts(ctx, member) == (False, True, None), "priorities of their own stay their own")
    expect(_first_priority(ctx, member) == "drive", "as they set them")
    expect(_sets(ctx, member)["looking_for"] == [ROMANCE], "and the set is given")

    # A clearing is the member's own word (DM-133), given today or on an earlier day.
    def clear(member: Any) -> Any:
        return ctx.prioritize(member, None)

    def a_day_on(member: Any) -> Any:
        # HARNESS WRITE: the set and its clearing were yesterday's.
        held = Preferences.objects.filter(account_id=member.account_id, priority_day=db_today())
        expect(held.update(priority_day=db_today() - timedelta(days=1)) == 1, "a day was held")
        return ctx.call(member, "GET", PRIORITIES)

    for steps in ((rank, clear), (rank, clear, a_day_on)):
        member = start(*steps)
        expect(_facts(ctx, member) == (False, True, None), "a clearing before the answer stays")
        expect(_priority_rows(member.account_id) == [], "and none are given")
        expect(_first_priority(ctx, member) is None, "as the read says")
        expect(_sets(ctx, member)["looking_for"] == [ROMANCE], "and the set is given")
        _answer(ctx, member, FRIENDSHIP)
        expect(_priority_rows(member.account_id) == [], "nor are any at the answer after it")
    # Clearing where no set was ever given is no choice yet.
    member = start(clear)
    expect(_facts(ctx, member) == (False, True, ROMANCE), "nothing was set before the answer")
    expect(_holds(ctx, member, ROMANCE), "so the ten are given")
    member = start(everyone, rank)
    preferences = _preferences_id(member.account_id)
    expect(_facts(ctx, member) == (True, False, None), "both their own")
    expect(_events(preferences, "preferences_changed") == 2, "the answer moves neither: no step")
    return f"{seen} members who set something first: each part stays as they set it, by itself"


@case("sv2s.each_refused_answer_writes_nothing", "SV2-S 2", "D1")
def sv2s_refused(ctx: ProfileContext) -> str:
    from glow_domain import profile_settings as ps
    from glow_profiles import settings_store

    lists = settings_store.read_unlocked(ps.LOOKING_FOR_LIST).content
    refusals = 0

    def refused(member: Any, *answers: str, reason: str) -> None:
        nonlocal refusals
        from glow_profiles import operations

        version = ctx.get(member, FIELDS, "own_profile_fields")["looking_for"]["version"]
        before = _snapshot(member.account_id)
        reply = ctx.field(member, "looking_for", list(answers), expected=version)
        ctx.refused(reply, 400, "invalid_request", "a refused answer")
        expect(set(reply.body or {}) == {"contract_version", "request_id", "code", "retryable"}, "")
        # The reason is the server's own, and no part of the answer.
        intent = {
            "operation": "profile_field",
            "meta": ctx.meta(version),
            "policy_version": ctx.catalog(member)["policy_version"],
            "field": "looking_for",
            "value_ids": list(answers),
            "own_words": None,
            "shown": True,
        }
        found = operations.set_field(member.account_id, intent)
        expect((found.outcome, found.reason) == ("refused", reason), "each for its own reason")
        expect(_snapshot(member.account_id) == before, "nothing is written")
        refusals += 1

    fresh, answered = _newcomer(ctx), _newcomer(ctx)
    _answer(ctx, answered, FRIENDSHIP)
    for member in (fresh, answered):
        refused(member, "long-term", reason="field:no_main_answer")
        refused(member, *FINER, reason="field:no_main_answer")
        refused(member, WORK, "casual", reason="field:finer_without_its_main")
        refused(member, "new-friends", reason="field:retired_value")
        refused(member, ROMANCE, "new-friends", reason="field:retired_value")
    later = f"fixture-later-{uuid4().hex[:8]}"
    content = copy.deepcopy(lists)
    content["values"].append({"id": later, "label": "Fixture later", "retired": False})
    try:
        expect(ctx.publish(ps.LOOKING_FOR_LIST, content).outcome == "applied", "a value is added")
        offered = [entry["id"] for entry in ctx.catalog(fresh)["looking_for_answers"]]
        expect(later not in offered, "the catalog does not give it as a main one")
        for member in (fresh, answered):
            refused(member, later, reason="field:no_starting_point")
            refused(member, ROMANCE, later, reason="field:no_starting_point")
    finally:
        content["values"][-1]["retired"] = True
        restored = ctx.publish(ps.LOOKING_FOR_LIST, content)
    expect(restored.outcome == "applied", "and retired again")
    return f"{refusals} refused answers, each with its own reason and nothing written"


# -- a later answer (D2) ---------------------------------------------------------------------


@case(
    "sv2s.a_changed_answer_moves_each_by_its_own_rule",
    *("SV2-S 3", "SV2-S 6", "SV2-S 7", "D2", "D3"),
)
def sv2s_later(ctx: ProfileContext) -> str:
    member = _newcomer(ctx)
    account = member.account_id
    _answer(ctx, member, ROMANCE)
    preferences = _preferences_id(account)
    for answers, start, moves in (
        ((FRIENDSHIP,), FRIENDSHIP, True),
        # A second main one, and a finer one, join the set and leave the priorities.
        ((FRIENDSHIP, ROMANCE), FRIENDSHIP, True),
        ((FRIENDSHIP, ROMANCE, "casual"), FRIENDSHIP, True),
        # The two main ones in the other order bring the other one's; the set holds both already.
        ((ROMANCE, FRIENDSHIP, "casual"), ROMANCE, True),
        # The same answer again, and the same with its finer one first, change nothing of them.
        ((ROMANCE, FRIENDSHIP, "casual"), ROMANCE, False),
        (("casual", ROMANCE, FRIENDSHIP), ROMANCE, False),
        # The first main one is the first given that is a main one, whatever stands before it.
        (("casual", FRIENDSHIP, ROMANCE), FRIENDSHIP, True),
        ((CREATIVE,), CREATIVE, True),
        ((ROMANCE, "long-term"), ROMANCE, True),
    ):
        was, events = _account(account), _events(preferences, "preferences_changed")
        version = ctx.starting_point(member)["version"]
        _answer(ctx, member, *answers)
        expect(sorted(_sets(ctx, member)["looking_for"]) == sorted(answers), "the set follows")
        expect(_holds(ctx, member, start), "the priorities are the first main answer's")
        expect(_facts(ctx, member) == (False, True, start), "and the read says so")
        now = _account(account)
        step = (
            ctx.starting_point(member)["version"] - version,
            now.preferences_version - was.preferences_version,
            _events(preferences, "preferences_changed") - events,
        )
        expect(step == ((1, 1, 1) if moves else (0, 0, 0)), "one step for both, or none")
        expect(now.eligibility_version == was.eligibility_version + 1, "the answer's own step")
    expect(_counted_today(account) == (None, 0), "none of it is a change of the day")

    def after(change: Callable[[Any], Any]) -> tuple[Any, tuple[bool, bool, str | None]]:
        one = _newcomer(ctx)
        _answer(ctx, one, ROMANCE)
        expect(change(one).status == 200, "what the member does between two answers")
        _answer(ctx, one, WORK)
        return one, _facts(ctx, one)

    # A set of their own: only the priorities still move.
    for own in ([FRIENDSHIP], ["all"], [ROMANCE, FRIENDSHIP]):
        one, facts = after(partial(_narrow, ctx, looking_for=own))
        expect(facts == (True, False, WORK), "their set stays, and the priorities follow")
        expect(_sets(ctx, one)["looking_for"] == own, "as they chose it")
        expect(_holds(ctx, one, WORK), "with the new answer's ten")
    # The set they hold, sent back, is no other set: it stays Glow's.
    one, facts = after(lambda m: _narrow(ctx, m, looking_for=[ROMANCE]))
    expect(facts == (True, True, WORK), "the same set, chosen, goes with the answer")
    # Priorities of their own, or cleared: only the set still moves.
    for first in ("drive", None):
        one, facts = after(partial(ctx.prioritize, number_one=first))
        expect(facts == (False, True, None), "their priorities stay, and the set follows")
        expect(_first_priority(ctx, one) == first, "as they left them")
        expect(_sets(ctx, one)["looking_for"] == [WORK], "with the new answer")
        # Glow gives none back, however often the answer changes.
        _answer(ctx, one, ROMANCE)
        expect(_first_priority(ctx, one) == first, "nor at the answer after it")
    # The same ten, saved by the member, is no change: they stay Glow's.
    one, facts = after(lambda m: ctx.prioritize(m, "harmony", starting_set(ROMANCE)))
    expect(facts == (False, True, WORK), "the same set again leaves whose they are")
    return "each goes with the answer by its own rule, until it is their own, in one step or none"


@case("sv2s.none_of_it_is_a_change_of_the_day", "SV2-S 6", "D2")
@_within_one_utc_day
def sv2s_not_counted(ctx: ProfileContext) -> str:
    from glow_persistence.models import Preferences

    member = _newcomer(ctx)
    account = member.account_id
    _answer(ctx, member, ROMANCE)
    # HARNESS WRITE: ten changes counted today, with the priorities still as Glow set them.
    Preferences.objects.filter(account_id=account).update(
        priority_day=db_today(), priority_changes=10
    )
    expect(ctx.own_priorities(member)["changes"]["changes_left"] == 0, "none is left")
    ctx.refused(ctx.prioritize(member, "drive"), 429, "rate_limited", "a set of their own")
    for answer in (FRIENDSHIP, WORK, CREATIVE, ROMANCE):
        _answer(ctx, member, answer)
        expect(_holds(ctx, member, answer), "a changed answer still brings its ten")
        expect(_counted_today(account) == (db_today(), 10), "and uses none")
    # "Looking for" has no limit of its own either: the change limits do not name it.
    expect("looking_for" not in ctx.limits(member), "nor has it a limit")
    return "with none of the ten left, four changed answers each bring their priorities"


# -- no moment in between (D2) ---------------------------------------------------------------


def _all_but_the_answer(ctx: ProfileContext) -> Any:
    """A member whose last requirement is what they are looking for."""
    member = ctx.member()
    born = ctx.adult_date()
    ctx.accept_onboarding(member)
    ctx.data(ctx.adult(member, born), "own_age_state", "the adult check")
    ctx.data(ctx.birth_input(member, born), "birth_input", "the birth input")
    ctx.data(ctx.profile(member, ""), "own_profile", "the profile")
    ctx.data(ctx.field(member, "gender", ["woman"]), "own_profile_fields", "gender")
    ctx.data(ctx.area(member, NEW_YORK), "own_area", "the area")
    ctx.approved_photo(member)
    seed_chart(member.account_id)
    expect(ctx.missing(member) == ["profile_fields"], "only the answer is missing")
    return member


@case("sv2s.a_profile_shows_with_both_in_place_or_not_at_all", "SV2-S 5", "D2")
def sv2s_no_moment(ctx: ProfileContext) -> str:
    from glow_domain.chat import TransactionProbe
    from glow_profiles import operations, recompute

    from glow_ordering_proof.concurrency import Hold, Worker

    member = _all_but_the_answer(ctx)
    account = member.account_id

    def seen() -> tuple[str, list[str], int]:
        """What another connection reads of the profile, its set and its priorities."""
        from glow_persistence.models import PreferenceSetEntry

        sets = PreferenceSetEntry.objects.filter(account_id=account, field="looking_for")
        state = str(_profile_row(account).state)
        return state, list(sets.values_list("value_id", flat=True)), len(_priority_rows(account))

    nothing, both = ("incomplete", ["all"], 0), ("visible", [ROMANCE], 10)
    # A fault at each place between the writes leaves none of them.
    before = _snapshot(account)
    real_sets, real_ten = operations._write_sets, operations._write_priorities
    faults: tuple[tuple[Any, str, Any], ...] = (
        (operations, "_write_sets", real_sets),
        (operations, "_write_priorities", real_ten),
        (operations, "_step_preferences", operations._step_preferences),
        (recompute, "recompute", recompute.recompute),
    )
    for module, name, real in faults:
        for late in (False, True):

            def broken(*given: Any, _real: Any = real, _late: bool = late, **named: Any) -> Any:
                if _late:
                    _real(*given, **named)
                raise RuntimeError("a planted fault")

            with mock.patch.object(module, name, broken):
                result = operations.set_field(account, _answering(ctx, member, ROMANCE))
            expect(
                (result.outcome, result.reason) == ("error", "RuntimeError"), "the fault ends it"
            )
            expect(_snapshot(account) == before and seen() == nothing, "with nothing left of it")
    # While the save is not committed another connection sees none of the three; after it, all.
    hold, saver, reader = Hold(), Worker("sv2s-saver"), Worker("sv2s-reader")
    intent = _answering(ctx, member, ROMANCE)
    try:
        probe = TransactionProbe(before_commit=hold.point)
        saving = saver.submit(lambda: operations.set_field(account, intent, probe=probe))
        expect(hold.wait_held(), "the save is held before its commit")
        expect(reader.run(seen) == nothing, "nothing of it shows yet")
        hold.release.set()
        expect(saving.result(timeout=30).outcome == "applied", "it commits")
        expect(reader.run(seen) == both, "and all three show at once")
    finally:
        hold.release.set()
        saver.close()
        reader.close()
    ctx.remember(account, intent)
    expect(ctx.missing(member) == [], "nothing is missing")
    return f"{2 * len(faults)} planted faults each leave nothing; the three show in one commit"


# -- a set that Glow wrote (D4) --------------------------------------------------------------


@case("sv2s.a_set_that_glow_wrote_never_blocks_a_save", "SV2-S 7", "SV2-S 8", "D4")
def sv2s_never_blocks(ctx: ProfileContext) -> str:
    from glow_domain import profile_settings as ps
    from glow_profiles import settings_store

    narrowing = settings_store.read_unlocked(ps.NARROWING).content
    listed = settings_store.read_unlocked(ps.LOOKING_FOR_LIST).content
    one, two, retired = _newcomer(ctx), _newcomer(ctx), _newcomer(ctx)
    _answer(ctx, one, ROMANCE)
    _answer(ctx, two, FRIENDSHIP, ROMANCE)
    _answer(ctx, retired, WORK)
    off = copy.deepcopy(narrowing)
    off["narrowable"]["looking_for"] = False
    try:
        expect(ctx.publish(ps.NARROWING, off).outcome == "applied", "narrowing is switched off")
        for member, sent in ((one, [ROMANCE]), (two, [ROMANCE, FRIENDSHIP])):
            reply = ctx.sets(member, {"gender": ["man"], "looking_for": sent})
            ctx.data(reply, "own_preferences", "a save about gender, with their answers in it")
            sets = _sets(ctx, member)
            expect((sets["gender"], sets["looking_for"]) == (["man"], sent), "both are held")
            expect(_facts(ctx, member)[:2] == (True, True), "saved now, and still following")
        # Any other narrowed set of that field is refused as before, and with nothing written.
        for sent in ([ROMANCE], [FRIENDSHIP, ROMANCE, WORK], [WORK, ROMANCE]):
            before = _snapshot(two.account_id)
            reply = ctx.sets(two, {"looking_for": sent})
            ctx.refused(reply, 400, "invalid_request", "a set that is not their answers")
            expect(_snapshot(two.account_id) == before, "nothing is written")
        # No other field has the exception, whatever the member's own value.
        gender = copy.deepcopy(off)
        gender["narrowable"]["gender"] = False
        expect(ctx.publish(ps.NARROWING, gender).outcome == "applied", "gender's too")
        ctx.data(ctx.field(one, "gender", ["woman"]), "own_profile_fields", "their own gender")
        reply = ctx.sets(one, {"gender": ["woman"], "looking_for": [ROMANCE]})
        ctx.refused(reply, 400, "invalid_request", "a gender set that is their own gender")
        # Nor does it pass over the sensitive-fields consent.
        reply = ctx.sets(one, {"relationship_status": ["single"], "looking_for": [ROMANCE]})
        ctx.refused(reply, 403, "forbidden", "a sensitive set beside it, with no consent")
    finally:
        expect(ctx.publish(ps.NARROWING, narrowing).outcome == "applied", "as it was")
    # The answer retired: what they hold stays, and is taken back; nobody can choose it.
    content = copy.deepcopy(listed)
    next(value for value in content["values"] if value["id"] == WORK)["retired"] = True
    try:
        expect(ctx.publish(ps.LOOKING_FOR_LIST, content).outcome == "applied", "it is retired")
        catalog = ctx.catalog(retired)
        expect(WORK not in [a["id"] for a in catalog["looking_for_answers"]], "and offered no more")
        reply = _narrow(ctx, retired, gender=["woman"])
        ctx.data(reply, "own_preferences", "a save about gender, with the retired answer in it")
        expect(_sets(ctx, retired)["looking_for"] == [WORK], "it is held as it was")
        reply = ctx.sets(one, {"looking_for": [WORK]})
        ctx.refused(reply, 400, "invalid_request", "somebody else's set cannot name it")
    finally:
        expect(ctx.publish(ps.LOOKING_FOR_LIST, listed).outcome == "applied", "offered again")
    return (
        "taken back in any order, with narrowing off and with the answer retired; nothing else is"
    )


# -- the setting (D1) ------------------------------------------------------------------------


@case("sv2s.a_publication_is_whole_and_moves_no_member", "SV2-S 9", "D1", "D2")
def sv2s_publication(ctx: ProfileContext) -> str:
    from glow_domain import profile_settings as ps
    from glow_persistence.models import SettingVersion
    from glow_profiles import settings_store

    found = settings_store.read_unlocked(ps.STARTING_POINTS).content
    member, two = _newcomer(ctx), _newcomer(ctx)
    _answer(ctx, member, "casual", ROMANCE)
    _answer(ctx, two, FRIENDSHIP, ROMANCE)
    older = ctx.catalog(member)["policy_version"]

    def crossing(change: Callable[[Any], Any], start: Any = found) -> Any:
        content = copy.deepcopy(start)
        change(content["answers"])
        return content

    def also(answers: Any, *new: str) -> None:
        """A main answer more, and a finer one beside it, with the ten of friendship."""
        answers.append({**copy.deepcopy(answers[1]), "id": new[0], "finer_ids": list(new[1:])})

    # A finer one taken from its main answer, and what each of the four does with it, or with a main
    # one (DM-133). Each would let two people with different main answers share an answer.
    def moved(answers: Any) -> None:
        answers[0]["finer_ids"].remove("casual")
        answers[1]["finer_ids"].append("casual")

    def made_main(answers: Any) -> None:
        answers[0]["finer_ids"].remove("casual")
        also(answers, "casual")

    def made_finer(answers: Any) -> None:
        answers[2]["finer_ids"].append(answers.pop(3)["id"])

    before = SettingVersion.objects.count(), _snapshot(member.account_id)
    crossings = (
        (lambda a: a[0]["priorities"]["balance"].update(importance=0), "importance_never_0"),
        (lambda a: a[1]["priorities"].pop("heat"), "are_whole_sets"),
        (lambda a: a[2].update(number_one=None), "are_whole_sets"),
        (lambda a: a[3].update(finer_ids=["casual"]), "name_each_answer_once"),
        (lambda a: a[3].update(id=ROMANCE), "name_each_answer_once"),
        (lambda a: a.clear(), "name_a_main_answer"),
        (lambda a: a[0]["finer_ids"].remove("casual"), "keep_each_answers_place"),
        (lambda a: a.pop(3), "keep_each_answers_place"),
        (moved, "keep_each_answers_place"),
        (made_main, "keep_each_answers_place"),
        (made_finer, "keep_each_answers_place"),
    )
    for change, limit in crossings:
        result = ctx.publish(ps.STARTING_POINTS, crossing(change))
        expect(
            (result.outcome, result.reason) == ("refused", f"refused:starting_points_{limit}"),
            "refused by its limit's name",
        )
    expect((SettingVersion.objects.count(), _snapshot(member.account_id)) == before, "no trace")
    # An answer more of each kind, for good: no later version can leave it out. The list never names
    # one, so no member is offered it.
    main, finer = (f"fixture-{kind}-{uuid4().hex[:8]}" for kind in ("main", "finer"))
    more = crossing(lambda a: also(a, main, finer))

    def reworked(answers: Any) -> None:
        answers[0]["priorities"]["balance"].update(importance=60)
        answers[0]["finer_ids"].reverse()
        answers.reverse()

    other = crossing(reworked, more)
    kept = _snapshot(member.account_id)[:-2]

    def preferences(one: Any) -> tuple[Any, ...]:
        """The preferences, the sets and the priorities, every column of each row."""
        return _snapshot(one.account_id)[2:5]

    try:
        expect(ctx.publish(ps.STARTING_POINTS, other).outcome == "applied", "a good one applies")
        expect(_snapshot(member.account_id)[:-2] == kept, "it changes no member's rows")
        expect(_facts(ctx, member) == (False, True, ROMANCE), "nor whose they are")
        # What only the version before it brought is kept as well.
        written = SettingVersion.objects.count(), _snapshot(member.account_id)
        for later in (
            found,
            crossing(lambda a: a[4]["finer_ids"].clear(), more),
            crossing(lambda a: a[1]["finer_ids"].append(a[4]["finer_ids"].pop()), more),
            crossing(
                lambda a: a[1]["finer_ids"].extend([a[4]["id"], *a.pop(4)["finer_ids"]]), more
            ),
            crossing(lambda a: also(a, a[4]["finer_ids"].pop()), more),
        ):
            result = ctx.publish(ps.STARTING_POINTS, later)
            limit = "refused:starting_points_keep_each_answers_place"
            expect((result.outcome, result.reason) == ("refused", limit), "an added one stays put")
        after = SettingVersion.objects.count(), _snapshot(member.account_id)
        expect(after == written, "and nothing is written")
        # The same answer saved again moves nothing of the preferences, their version included.
        for one, given in ((member, ("casual", ROMANCE)), (two, (FRIENDSHIP, ROMANCE))):
            was = preferences(one)
            _answer(ctx, one, *given)
            expect(preferences(one) == was, "the same answer again moves nothing")
        # The same two main ones in the other order still bring the other one's, as they are now.
        _answer(ctx, two, ROMANCE, FRIENDSHIP)
        expect(_facts(ctx, two) == (False, True, ROMANCE), "the other order moves the priorities")
        ten = ctx.own_priorities(two)["priorities"]
        expect(ten["balance"] == {"importance": 60, "level": None}, "to the new ten")
        newer = ctx.catalog(member)["policy_version"]
        expect(newer != older, "the catalog's version moves")
        reply = ctx.field(member, "looking_for", [FRIENDSHIP], policy_version=older)
        ctx.refused(reply, 409, "stale_version", "an answer from the older catalog")
        # The same first answer keeps what they started with; another one brings the new ten.
        _answer(ctx, member, ROMANCE, "casual", "long-term")
        expect(_holds(ctx, member, ROMANCE), "a finer one beside it brings nothing new")
        fresh = _newcomer(ctx)
        _answer(ctx, fresh, ROMANCE)
        ten = ctx.own_priorities(fresh)["priorities"]
        expect(ten["balance"] == {"importance": 60, "level": None}, "a new member has the new ten")
        expect(ten != ctx.own_priorities(member)["priorities"], "and the earlier one does not")
    finally:
        # The order and the priorities that the case found, with the answers it added.
        expect(ctx.publish(ps.STARTING_POINTS, more).outcome == "applied", "as it was, and more")
    return f"{len(crossings)} publications refused by name; a good one moves nobody and stays"


# -- a profile without words (D5) ------------------------------------------------------------


@case("sv2s.a_profile_without_words_shows", "SV2-S 10", "D5")
def sv2s_without_words(ctx: ProfileContext) -> str:
    def state(member: Any) -> str:
        """The owner's own read, which the contract's check has passed."""
        own = ctx.get(member, PROFILE, "own_profile")
        by_id = ctx.get(member, f"{PROFILE}/{own['profile_id']}", "own_profile")
        expect(by_id == own, "both of the owner's reads say the same")
        return f"{own['visibility']}:{len(own['summary'])}"

    member = _all_but_the_answer(ctx)
    _answer(ctx, member, ROMANCE)
    expect(state(member) == "visible:0", "it shows with no words, and its owner's read is valid")
    words = "A synthetic member."
    ctx.data(ctx.profile(member, words), "own_profile", "some words")
    profile = _profile_row(member.account_id)
    edits, demotions = (_events(profile.pk, name) for name in ("profile_edited", "profile_demoted"))
    ctx.data(ctx.profile(member, ""), "own_profile", "the words cleared")
    after = _profile_row(member.account_id)
    expect(state(member) == "visible:0", "clearing them leaves it visible")
    expect(after.version == profile.version + 1, "with one step of the profile")
    expect(
        (_events(profile.pk, "profile_edited"), _events(profile.pk, "profile_demoted"))
        == (edits + 1, demotions),
        "and nothing else happened",
    )
    for blank in ("  ", "\u00a0\ufeff"):
        before = _snapshot(member.account_id)
        ctx.refused(ctx.profile(member, blank), 400, "invalid_request", "words that are only blank")
        expect(_snapshot(member.account_id) == before, "write nothing")
    # Each other requirement still takes it back.
    born = ctx.get(member, ADULT, "own_age_state")["birth_date"]

    def chart_again() -> None:
        seed_chart(member.account_id)
        ctx.data(ctx.profile(member, ""), "own_profile", "an edit")

    taken: tuple[tuple[str, Callable[[], Any], Callable[[], Any]], ...] = (
        ("photo", lambda: ctx.remove_photos(member), lambda: ctx.approved_photo(member)),
        (
            "consent",
            lambda: ctx.data(ctx.withdraw_onboarding(member), "onboarding", "withdrawn"),
            lambda: ctx.accept_onboarding(member),
        ),
        (
            "chart",
            lambda: ctx.data(
                ctx.birth_input(member, born, local_time="11:22:33"), "birth_input", "another time"
            ),
            chart_again,
        ),
        (
            "adult_check",
            lambda: ctx.refused(ctx.adult(member, years_ago(16)), 403, "forbidden", "too young"),
            lambda: None,
        ),
    )
    for requirement, take, give in taken:
        take()
        expect(state(member) == "incomplete:0", "without one of the others it does not show")
        expect(requirement in ctx.missing(member), "and that one is what is missing")
        give()
        if requirement != "adult_check":
            expect(state(member) == "visible:0", "with it again it does, without words")
    return f"shown without words, cleared and stays; {len(taken)} other requirements take it back"


# -- two commands at one moment (D2, D3) -----------------------------------------------------


@case("sv2s.two_commands_at_once_go_one_after_the_other", "SV2-S 14", "D2", "D3")
def sv2s_two_at_once(ctx: ProfileContext) -> str:
    """An answer beside a set of priorities, and beside a "show me" save, in both orders. The first
    is held before its commit, with the member's account row, and the second waits for that row."""
    from glow_domain.chat import TransactionProbe
    from glow_profiles import operations

    from glow_ordering_proof.concurrency import Hold, PidSlot, Worker
    from glow_ordering_proof.observe import observe_lock_wait

    waits: list[str] = []

    def at_once(member: Any, first: Any, second: Any) -> tuple[Any, Any, Any]:
        """Both intents were made from what the member holds now. ``left`` is every row after the
        first alone, as another connection reads it when the first has committed."""
        account = member.account_id
        hold, slot = Hold(), PidSlot()
        holder, arriver = Worker("sv2s-first"), Worker("sv2s-second")
        left: list[Any] = []
        try:
            probe = TransactionProbe(on_begin=slot.set, before_commit=hold.point)
            one = holder.submit(lambda: first[0](account, first[1], probe=probe))
            expect(hold.wait_held(), "the first holds the account row")
            pid = arriver.run(_backend_pid)
            seen = TransactionProbe(
                after_locks=lambda: left.append(_snapshot(account)),
            )
            other = arriver.submit(lambda: second[0](account, second[1], probe=seen))
            wait = observe_lock_wait(pid, holder_pid=slot.wait(), finished=other.done)
            hold.release.set()
            results = one.result(timeout=30), other.result(timeout=30)
        finally:
            hold.release.set()
            holder.close()
            arriver.close()
        expect(wait.observed, "the second waited on the first's account row lock")
        expect(results[0].outcome == "applied", "the first applies")
        waits.append(wait.summary())
        for (_, intent), result in zip((first, second), results, strict=True):
            if result.outcome == "applied":
                ctx.remember(account, intent)
        expect(len(left) == 1, "the second read its rows once it had the lock")
        return results[1], left[0], _snapshot(account)

    def started() -> Any:
        member = _newcomer(ctx)
        _answer(ctx, member, ROMANCE)
        return member

    def answering(member: Any) -> Any:
        return operations.set_field, _answering(ctx, member, FRIENDSHIP)

    def ranking(member: Any) -> Any:
        return operations.set_priorities, ctx.priorities_body(member, "drive")

    def showing(member: Any) -> Any:
        read = ctx.get(member, PREFERENCES, "own_preferences")
        selections = [
            {**entry, "accepted_option_ids": ["man"]} if entry["dimension"] == "gender" else entry
            for entry in read["selections"]
        ]
        return operations.set_preferences, {
            "operation": "preferences",
            "meta": ctx.meta(read["version"]),
            "policy_version": ctx.catalog(member)["policy_version"],
            "selections": selections,
        }

    # The answer first: the other command finds the preferences moved on.
    for other in (ranking, showing):
        member = started()
        second, left, after = at_once(member, answering(member), other(member))
        expect(
            (second.outcome, second.code, second.reason)
            == ("refused", "stale_version", "stale_version"),
            "the second is stale",
        )
        expect(after == left, "with nothing written")
        expect(_facts(ctx, member) == (False, True, FRIENDSHIP), "the answer's two, whole")
        expect(_holds(ctx, member, FRIENDSHIP), "and not a mix of two sets")
    # The other command first: the answer finds what the member made their own, and leaves it.
    member = started()
    second, _, _ = at_once(member, ranking(member), answering(member))
    expect(second.outcome == "applied", "an answer names no version of the preferences")
    expect(_facts(ctx, member) == (False, True, None), "the priorities are the member's own")
    expect(ctx.own_priorities(member)["priorities"] == a_set(), "whole, as they gave them")
    expect(_sets(ctx, member)["looking_for"] == [FRIENDSHIP], "and the set follows")
    member = started()
    second, _, _ = at_once(member, showing(member), answering(member))
    expect(second.outcome == "applied", "and so after the sets")
    expect(_facts(ctx, member) == (True, True, FRIENDSHIP), "saved, and still their answers")
    expect(_sets(ctx, member)["gender"] == ["man"], "with the save's own part kept")
    expect(_holds(ctx, member, FRIENDSHIP), "and the priorities follow")
    return f"four orders of two commands, each one after the other; {waits[0]}"


# -- what leaves the server (check 12) -------------------------------------------------------


# What no event and no log line of the case's exchange holds, beside the ledger's longer forms: the
# bare IDs of the answers given in it, and the names of the three columns (D3).
BARE_NAMES = (
    *(CREATIVE, FRIENDSHIP, ROMANCE, "casual"),
    *("show_me_saved", "looking_for_follows", "starting_answer"),
)


def told_in(values: ValueLedger, rows: list[dict[str, str]], lines: list[str]) -> list[str]:
    """Where a value that the ledger holds, or one of ``BARE_NAMES``, stands among these events'
    texts and these log lines: each event by its place in the list, and never what stands there."""
    texts = {f"event {place}": "\n".join(row.values()) for place, row in enumerate(rows)}
    texts["the log"] = "\n".join(lines)
    return [
        where
        for where, text in texts.items()
        if values.found_in(text) or any(name in text for name in BARE_NAMES)
    ]


def _events_after(last: int) -> list[dict[str, str]]:
    """Each text column that the model has, of every outbox row after this one, whosever it is."""
    from django.db.models import CharField, TextField
    from glow_persistence.models import OutboxEvent

    fields = OutboxEvent._meta.concrete_fields
    names = [field.name for field in fields if isinstance(field, CharField | TextField)]
    return list(OutboxEvent.objects.filter(sequence__gt=last).order_by("sequence").values(*names))


def _event_columns_of_text() -> set[str]:
    """The outbox's columns that could hold text, as PostgreSQL has them: a second reading."""
    from django.db import connection
    from glow_persistence.models import OutboxEvent

    plain = ["uuid", "smallint", "integer", "bigint", "timestamp with time zone"]
    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT column_name FROM information_schema.columns WHERE table_name = %s"
            " AND table_schema = current_schema() AND data_type <> ALL(%s)",
            [OutboxEvent._meta.db_table, plain],
        )
        return {str(name) for (name,) in cursor.fetchall()}


@case("sv2s.nothing_of_a_start_leaves_but_to_its_owner", "SV2-S 12", "D3", "D8")
def sv2s_leaves_nothing(ctx: ProfileContext) -> str:
    """Everything one member's answers, sets and priorities write and say, read back: the log lines
    of the whole exchange at DEBUG, every event it wrote, each header, and all that another member
    is served. The suite's own scans hold the ledger's forms over the whole run."""
    import logging

    from glow_persistence.models import IdempotencyRecord, OutboxEvent, ProfileFieldChoice

    records: list[str] = []

    class Capture(logging.Handler):
        def emit(self, record: logging.LogRecord) -> None:
            records.append(self.format(record))

    member, other = _newcomer(ctx), _newcomer(ctx)
    _answer(ctx, other, WORK)
    served, sent = len(ctx.served), len(ctx.headers)
    theirs: list[dict[str, Any]] = []
    last = OutboxEvent.objects.order_by("-sequence").values_list("sequence", flat=True)[0]
    handler, root = Capture(level=logging.DEBUG), logging.getLogger()
    root.addHandler(handler)
    try:
        _answer(ctx, member, CREATIVE)
        _answer(ctx, member, CREATIVE, FRIENDSHIP)
        _answer(ctx, member, FRIENDSHIP)
        ctx.refused(ctx.field(member, "looking_for", ["casual"]), 400, "invalid_request", "refused")
        stale = _answering(ctx, member, ROMANCE)
        stale["meta"]["expected_version"] = 1
        ctx.refused(ctx.command(member, FIELDS, stale), 409, "stale_version", "a stale answer")
        _facts(ctx, member)
        mark = len(ctx.served)
        for path in (STARTING_POINT, PREFERENCES, PRIORITIES, FIELDS, PROFILE):
            ctx.call(other, "GET", path)
        theirs = ctx.served[mark:]
    finally:
        root.removeHandler(handler)
    expect(records != [], "the exchange was logged")
    # Every event that the exchange wrote, by its number, whosever it is, and how many they are.
    rows = _events_after(last)
    written = [row["event_type"] for row in rows]
    expect(
        written == ["profile_field_changed", "preferences_changed"] * 3,
        "three saved answers write three events of the answer and three of the preferences",
    )
    expect(all(set(row) == _event_columns_of_text() for row in rows), "each with all of its text")
    expect(told_in(ctx.values, [], records) == [], "no log line holds a value or a bare name")
    expect(told_in(ctx.values, rows, []) == [], "and no event does")
    # The controls: the same function, handed a copy with one name or one form planted in it.
    planted = 0
    for name in (
        *("casual", ROMANCE, FRIENDSHIP, CREATIVE),
        *("starting_answer", "show_me_saved", "looking_for_follows"),
    ):
        for place in (0, 1):
            copies = copy.deepcopy(rows)
            copies[place]["dedup_key"] += f":{name}"
            expect(told_in(ctx.values, copies, records) == [f"event {place}"], "seen in a key")
        lines = [*records, f"a line that names {name}"]
        expect(told_in(ctx.values, rows, lines) == ["the log"], "seen in a log line")
        planted += 3
    for place, column in itertools.product((0, 1), rows[0]):
        copies = copy.deepcopy(rows)
        copies[place][column] += json.dumps({"number_one": "comfort"})
        expect(told_in(ctx.values, copies, records) == [f"event {place}"], "seen in each column")
        planted += 1
    expect(ctx.values.found_in("", headers="\n".join(ctx.headers[sent:])) == 0, "nor a header")
    refusals = [body for body in ctx.served[served:] if "code" in body]
    expect(len(refusals) == 2, "two refusals")
    for body in refusals:
        expect(set(body) == {"contract_version", "request_id", "code", "retryable"}, "a code alone")
    told = json.dumps(theirs)
    theirs_alone = (
        *(CREATIVE, FRIENDSHIP, str(member.account_id), _profile_id(ctx, member)),
        '"comfort": {"importance": 100',
    )
    for word in theirs_alone:
        expect(word not in told, "another member's reads hold nothing of theirs")
    expect(WORK in told, "but their own")
    account, preferences = member.account_id, _preferences_id(member.account_id)
    answer = ProfileFieldChoice.objects.get(account_id=account, field="looking_for").id
    named = {"profile_field_changed": answer, "preferences_changed": preferences}
    for event in OutboxEvent.objects.filter(sequence__gt=last):
        ids = {event.aggregate_id, event.payload_ref}
        expect(ids == {named[event.event_type]}, "an event names the member's own row alone")
    for record in IdempotencyRecord.objects.filter(actor_id=account):
        expect(len(record.request_digest) == 64, "a command is remembered by its keyed digest")
    return (
        f"{len(records)} DEBUG records, two refusals, {len(rows)} events and each header: none"
        f" holds a value; {planted} planted copies, each seen"
    )


# -- whose the set is (D2, D3; DM-132) --------------------------------------------------------


@case(
    "sv2s.a_set_of_their_own_stays_theirs",
    *("SV2-S 3", "SV2-S 7", "D2", "D3", "D4"),
)
def sv2s_whose_set(ctx: ProfileContext) -> str:
    """BS2's table and BS1's three stories. After every step: the set, the mark in the row and what
    the read says, which ``_facts`` holds to be the same. Each save goes through its route."""
    from glow_persistence.models import PreferenceSetEntry

    steps = 0

    def left(member: Any, chosen: list[str], *, goes: bool) -> None:
        nonlocal steps
        rows = PreferenceSetEntry.objects.filter(account_id=member.account_id, field="looking_for")
        held = list(rows.order_by("position").values_list("value_id", flat=True))
        expect(held == chosen, "the set is the one the step leaves")
        expect(_facts(ctx, member)[1] is goes, "and it goes with their answers, or is their own")
        steps += 1

    def says(member: Any, *answers: str, leaves: list[str], goes: bool) -> None:
        _answer(ctx, member, *answers)
        left(member, leaves, goes=goes)

    def sees(member: Any, *chosen: str, goes: bool, **others: list[str]) -> None:
        reply = _narrow(ctx, member, looking_for=list(chosen), **others)
        ctx.data(reply, "own_preferences", "a save of the sets")
        left(member, list(chosen), goes=goes)

    def newcomer() -> Any:
        """Somebody who signs up for romance: Glow writes the set."""
        member = _newcomer(ctx)
        left(member, ["all"], goes=False)
        says(member, ROMANCE, leaves=[ROMANCE], goes=True)
        return member

    both = [ROMANCE, FRIENDSHIP]
    # The first story: they choose to see friendship too, add it to their answers and drop romance.
    first = newcomer()
    sees(first, *both, goes=False)
    says(first, *both, leaves=both, goes=False)
    says(first, FRIENDSHIP, leaves=both, goes=False)
    # The second: the same, but it is friendship that they drop again.
    second = newcomer()
    sees(second, *both, goes=False)
    says(second, *both, leaves=both, goes=False)
    says(second, ROMANCE, leaves=both, goes=False)
    # The third: they add friendship and choose to see it alone, drop romance, and later look for
    # it again.
    third = newcomer()
    says(third, *both, leaves=both, goes=True)
    sees(third, FRIENDSHIP, goes=False)
    says(third, FRIENDSHIP, leaves=[FRIENDSHIP], goes=False)
    says(third, FRIENDSHIP, ROMANCE, leaves=[FRIENDSHIP], goes=False)
    # A set saved before the first answer, and the same as it, stays when the answer changes.
    early = _newcomer(ctx)
    sees(early, ROMANCE, goes=False)
    says(early, ROMANCE, leaves=[ROMANCE], goes=False)
    says(early, FRIENDSHIP, leaves=[ROMANCE], goes=False)
    # One of their own that matches by itself, then saves about gender alone, in either order.
    own = newcomer()
    sees(own, *both, goes=False)
    says(own, *both, leaves=both, goes=False)
    sees(own, *both, goes=False, gender=["man"])
    sees(own, *both[::-1], goes=False, gender=["woman"])
    says(own, WORK, leaves=both[::-1], goes=False)
    # The way back: exactly their answers saved as the set, in another order, goes with them again.
    says(own, WORK, CREATIVE, leaves=both[::-1], goes=False)
    sees(own, CREATIVE, WORK, goes=True)
    # Sent back about gender alone it still does, in either order.
    sees(own, CREATIVE, WORK, goes=True, gender=["man"])
    sees(own, WORK, CREATIVE, goes=True, gender=["woman"])
    says(own, ROMANCE, leaves=[ROMANCE], goes=True)
    # Everyone is a choice like any other.
    sees(own, "all", goes=False)
    says(own, FRIENDSHIP, leaves=["all"], goes=False)
    # The sensitive-fields consent, given and taken back, leaves each as it was.
    glows = newcomer()
    for member, held, goes in ((glows, [ROMANCE], True), (first, both, False)):
        ctx.data(ctx.sensitive(member, "accepted"), "sensitive_consent", "the consent given")
        sees(member, *held, goes=goes, relationship_status=["single"])
        ctx.data(ctx.sensitive(member, "withdrawn"), "sensitive_consent", "and taken back")
        expect(_sets(ctx, member)["relationship_status"] == ["all"], "the sensitive set is reset")
        left(member, held, goes=goes)
    return f"{steps} steps of six members: a chosen set stays theirs until they save their answers"


def seed_and_reversal(ctx: ProfileContext) -> str:
    """Check 11: migration 0020 on the real tables, in both directions, each in a transaction that
    the case rolls back; then a member's answer that commits while the reversal waits for it.
    Registered by ``profile_cases`` second in the plan, before anybody has answered."""
    import importlib
    from types import SimpleNamespace

    from django.apps import apps
    from django.db import connection, transaction
    from django.db.migrations.exceptions import IrreversibleError
    from django.utils import timezone
    from glow_domain import profile_settings as ps
    from glow_domain.chat import TransactionProbe
    from glow_persistence.models import (
        PreferenceSetEntry,
        ProfileFieldChoice,
        SettingVersion,
        StaffAudit,
    )
    from glow_profiles import operations, settings_store
    from glow_profiles.tx import Refused

    from glow_ordering_proof.concurrency import Hold, PidSlot, Worker
    from glow_ordering_proof.observe import observe_lock_wait

    seed = importlib.import_module("glow_persistence.migrations.0020_sign_up_seed")
    first = importlib.import_module("glow_persistence.migrations.0007_settings_launch_defaults")
    editor = SimpleNamespace(connection=connection)
    names = [ps.LOOKING_FOR_LIST, ps.ORIENTATION_LIST, ps.STARTING_POINTS]

    def held(*, ids: bool = True) -> list[Any]:
        """Each setting's versions and audit rows, what its pointer names, read as the app reads it,
        and the sum of the pointers' own versions; without the parts that a second run draws anew,
        on request."""
        drawn = ("id", "version_id", "pointer_id", "object_id", "request_id", "published_at")
        found = []
        for rows in (
            SettingVersion.objects.filter(name__in=names).order_by("name", "number"),
            StaffAudit.objects.filter(
                object_id__in=SettingVersion.objects.filter(name__in=names).values("id")
            ).order_by("reason_code", "after_version", "created_at"),
        ):
            for row in rows.values():
                kept = {k: v for k, v in row.items() if k not in ("created_at", "updated_at")}
                found.append(kept if ids else {k: v for k, v in kept.items() if k not in drawn})
        for name in names:
            try:
                named = asdict(settings_store.read_unlocked(name))
            except Refused:
                continue
            found.append(named if ids else {k: v for k, v in named.items() if k not in drawn})
        return [*found, _counts()["pointers"]]

    class Undo(Exception):
        pass

    def within(body: Callable[[], Any]) -> Any:
        """``body`` in one transaction, as ``migrate`` runs it, which the case then rolls back."""
        result: list[Any] = []
        try:
            with transaction.atomic():
                result.append(body())
                raise Undo
        except Undo:
            return result[0]
        except (IrreversibleError, RuntimeError) as refused:
            return str(refused)

    start, plain = held(), held(ids=False)

    def both_ways() -> bool:
        seed.remove_sign_up(apps, editor)
        lists = {name: settings_store.read_unlocked(name) for name in names[:2]}
        expect(
            all(s.number == 1 and s.content == first.SEED[n] for n, s in lists.items()),
            "the reversal gives back version 1 of both lists",
        )
        gone = not SettingVersion.objects.filter(name=ps.STARTING_POINTS).exists()
        expect(gone and len(held()) == 7, "and the new setting goes, with every row of it")
        seed.seed_sign_up(apps, editor)
        return held(ids=False) == plain

    expect(within(both_ways) is True, "and the seed brings the same again, on a database at 0018")
    expect(held() == start, "the case rolls that back")
    again = within(lambda: seed.seed_sign_up(apps, editor))
    expect(again == f"{ps.LOOKING_FOR_LIST} is not at version 1", "it runs once")

    def moved_on(name: str) -> Any:
        seed.remove_sign_up(apps, editor)
        launch = first.SEED[name]
        with mock.patch.object(settings_store, "run", lambda body, probe=None: _inside(body)):
            published = ctx.publish(name, launch)
        expect(published.outcome == "applied", "staff published the list again")
        before = held()
        try:
            with transaction.atomic():
                seed.seed_sign_up(apps, editor)
        except RuntimeError as refused:
            expect(held() == before, "with nothing written")
            return str(refused)
        return "seeded"

    for name in names[:2]:
        said = within(partial(moved_on, name))
        expect(said == f"{name} is not at version 1", "it refuses a list that has moved on")

    # What keeps the reversal, each HARNESS WRITE rolled back with it: the first look sees it.
    member = _newcomer(ctx)
    account = member.account_id

    def later(name: str) -> Any:
        row = SettingVersion.objects.filter(name=name).order_by("-number")[0]
        return SettingVersion.objects.create(
            name=name,
            number=row.number + 1,
            content=row.content,
            published_at=timezone.now(),
            staff_subject=STAFF,
            reason="SV2-S-proof",
        )

    def answered(field: str, version: int, *values: str) -> Any:
        return ProfileFieldChoice.objects.create(
            account_id=account,
            field=field,
            value_ids=list(values),
            setting_version=version,
            shown=field == "looking_for",
        )

    def narrowed(field: str, value: str) -> Any:
        return PreferenceSetEntry.objects.create(account_id=account, field=field, value_id=value)

    def after(change: Callable[[], Any]) -> Any:
        change()
        seed.remove_sign_up(apps, editor)
        return "reversed"

    keeps: tuple[tuple[Callable[[], Any], str], ...] = (
        *((partial(later, name), f"a later version of {name} exists") for name in names),
        (
            lambda: answered("looking_for", 2, ROMANCE),
            f"an answer was saved under version 2 of {names[0]}",
        ),
        (
            lambda: answered("orientation", 2, "not-stated"),
            f"an answer was saved under version 2 of {names[1]}",
        ),
        (
            lambda: narrowed("looking_for", FRIENDSHIP),
            f"a set holds a value that version 1 of {names[0]} lacks",
        ),
        (
            lambda: narrowed("orientation", "queer"),
            f"a set holds a value that version 1 of {names[1]} lacks",
        ),
        # What version 1 could hold keeps nothing.
        (lambda: answered("looking_for", 1, "long-term"), "reversed"),
        (lambda: narrowed("looking_for", "long-term"), "reversed"),
    )
    for change, said in keeps:
        expect(within(partial(after, change)) == said, "refused by name, or not")
        expect(held() == start, "with nothing changed")

    # An answer that commits while the reversal waits for the pointers it holds.
    hold, slot = Hold(), PidSlot()
    saver, reverser = Worker("sv2s-answer"), Worker("sv2s-reversal")
    intent = _answering(ctx, member, ROMANCE)
    try:
        probe = TransactionProbe(on_begin=slot.set, before_commit=hold.point)
        saving = saver.submit(lambda: operations.set_field(account, intent, probe=probe))
        expect(hold.wait_held(), "an answer holds the pointers at its commit")
        pid = reverser.run(_backend_pid)
        reversal = reverser.submit(lambda: within(partial(after, lambda: None)))
        wait = observe_lock_wait(pid, holder_pid=slot.wait(), finished=reversal.done)
        hold.release.set()
        expect(saving.result(timeout=30).outcome == "applied", "the answer commits")
        outcome = reversal.result(timeout=30)
    finally:
        hold.release.set()
        saver.close()
        reverser.close()
    ctx.remember(account, intent)
    expect(wait.observed, "the reversal's first write waited for the answer")
    said = f"an answer was saved under version 2 of {names[0]}"
    expect(outcome == said, "and its second look refuses it")
    expect(held() == start, "with every row of the seed as it was")
    expect(_holds(ctx, member, ROMANCE), "and the member's start whole")
    return (
        f"seeded once, whole both ways; seven things keep it, one while it waits; {wait.summary()}"
    )


def _inside(body: Callable[[Any], Any]) -> Any:
    """``tx.run``'s body in the transaction the case has open (``tx.run`` refuses one)."""
    from django.db import connection
    from glow_profiles.tx import Trace, Tx

    cursor = connection.cursor()
    cursor.execute("SELECT pg_backend_pid(), now()")
    pid, started = cursor.fetchone()
    return body(Tx(cursor, Trace(int(pid), started), None))
