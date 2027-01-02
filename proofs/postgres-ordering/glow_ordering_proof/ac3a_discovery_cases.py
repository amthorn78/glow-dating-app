"""AC3-A's cases in the discovery suite (its brief's D2 and D3, and acceptance checks 3 to 5, with
the seed of Recommended's size and its reversal; DM-157), registered after SV2-S's, on the same
disposable discovery database. Each names AC3-A's checks as "AC3-A <n>", and check 7 is every
one's: each fails once without what it is for (the record lists the reversals).

- **The seed** of ``discovery.recommended`` (migration 0021), and its reversal beside a
  publication, which looks twice. It comes first, while version 1 is the only one.
- **The bands** (check 3): ten or none for each answer of the port, on a first page, a later one
  and in broader discovery; asked for once, for the people of the page alone, and after the
  page's transaction but for the first page of recommendations; a port that raises, and the
  sample outside development and test; none stored, by the tables' columns and rows, and none
  logged, by what the routes write there.
- **Recommended is short** (check 4): with 60 eligible people it holds the best 20 by the
  viewer's fit and broader discovery the other 40; the setting's limits; and a publication, which
  makes open lists stale.
- **Broader discovery keeps its order for the day** (check 5): through ten likes and passes the
  others keep their places; and that order shares no key with the one of recommendations.
- **Broader discovery leaves Recommended's people out only while that list is good** (check 4; its
  correction C1; DM-159): after each way in which the list ends they stand there again.

The populations of 45 and 60 are written directly in setup (``seed_population``), as the plans'
is; nobody of them signs in. No case waits. No detail line holds a member's value.
"""

from __future__ import annotations

import hashlib
import hmac
import importlib
import json
import logging
import os
from datetime import date
from types import SimpleNamespace
from typing import Any
from unittest import mock
from uuid import UUID, uuid4

from glow_ordering_proof.discovery_cases import _batches, _stale_shape, case
from glow_ordering_proof.discovery_support import (
    NEW_YORK,
    STAFF,
    DiscoveryContext,
    derived_from_secret_key,
    expected_pair,
    record_statements,
    seed_population,
)
from glow_ordering_proof.identity_support import CaseFailed, Member, expect
from glow_ordering_proof.interaction_cases import INTERACTION
from glow_ordering_proof.priority_cases import (
    _fit_by_hand,
    _held,
    _on_another_day,
    _save,
    _within_one_utc_day,
)
from glow_ordering_proof.profile_support import (
    CATEGORIES,
    CREATIVE,
    FRIENDSHIP,
    PROFILE,
    ROMANCE,
    WORK,
    Set,
    a_set,
    db_today,
)

SEED = "glow_persistence.migrations.0021_recommended_seed"
# The sample port's four answers, and what a card says of each.
# The port's answers, the ready one last: once a member holds recommendations, broader discovery
# leaves those people out, so a case that reads both lists for each answer reads that one last.
ANSWERS = {
    "pending-chart": "pending",
    "engine-unavailable": "unavailable",
    "unsupported-contract": "unsupported",
    "explicitly-synthetic-ready": "ready",
}


# -- helpers --------------------------------------------------------------------------------


def _for_everything(ctx: DiscoveryContext) -> Member:
    """A visible member who looks for each of the four main answers, set through their own route.
    A seeded population looks for one or two of them each (``seed_population``), and two people
    meet only over a main answer that both gave (SV2-S's D8): so to this member every seeded
    person is eligible, and a case can say how many that is."""
    viewer = ctx.visible()
    everything = [ROMANCE, FRIENDSHIP, WORK, CREATIVE]
    ctx.profiles.data(
        ctx.profiles.field(viewer, "looking_for", everything), "own_profile_fields", "looking for"
    )
    ctx.expect_visible(viewer)
    return viewer


def _profiles(accounts: list[UUID]) -> dict[UUID, str]:
    """Each account's profile ID, read from the disposable database (nobody of a seeded
    population signs in)."""
    from glow_persistence.models import Profile

    found = {
        UUID(str(account)): str(profile)
        for account, profile in Profile.objects.filter(account_id__in=accounts).values_list(
            "account_id", "id"
        )
    }
    expect(len(found) == len(accounts), "every seeded member has a profile")
    return found


def _references(accounts: list[UUID]) -> dict[UUID, str]:
    from glow_persistence.models import EngineIdentity

    return {
        UUID(str(account)): str(reference)
        for account, reference in EngineIdentity.objects.filter(
            account_id__in=accounts
        ).values_list("account_id", "engine_reference")
    }


def _fit_order(
    ctx: DiscoveryContext,
    viewer: Member,
    accounts: list[UUID],
    number_one: str | None,
    chosen: Set | None,
) -> tuple[list[UUID], list[int]]:
    """The order recommendations must have over ``accounts``: the best fit first, by this suite's
    own reading of the rule (``priority_cases``), then the keyed order of the day. The digests of
    the places join the run's secrets."""
    from glow_discovery import keys
    from glow_domain.compatibility import sample_bands

    references = _references([viewer.account_id, *accounts])
    held, today = _held(number_one, chosen), db_today()
    ranked = []
    for account in accounts:
        ten = sample_bands(references[viewer.account_id], references[account])
        bands = {name: int(band) for name, band in ten}
        place = keys.order(viewer.account_id, today, True, held, account)
        ctx.profiles.ledger.add(place)
        ranked.append((_fit_by_hand(chosen, bands), place, account))
    ranked.sort()
    return [account for _, _, account in ranked], [fit for fit, _, _ in ranked]


def _explore_places(ctx: DiscoveryContext, viewer: UUID, accounts: list[UUID], day: date) -> Any:
    """Each account's place in broader discovery on ``day``, by the app's own function. The
    digests join the run's secrets, which no output and no statement may hold."""
    from glow_discovery import keys

    places = {account: keys.explore_order(viewer, day, account) for account in accounts}
    for place in places.values():
        ctx.profiles.ledger.add(place)
    return places


def _by_hand(viewer: UUID, day: date, account: UUID) -> str:
    """AC3's D2, read here a second time, apart from the app's own function: HMAC-SHA256 under
    ``sha256(salt + SECRET_KEY)``, over the list's name, the viewer, the day and the person."""
    from django.conf import settings

    text = json.dumps(
        ["discovery", str(viewer), day.isoformat(), str(account)], separators=(",", ":")
    )
    salted = "glow_discovery.discovery_order" + str(settings.SECRET_KEY)
    key = hashlib.sha256(salted.encode("utf-8")).digest()
    return hmac.new(key, text.encode("utf-8"), hashlib.sha256).hexdigest()


def _decide(
    ctx: DiscoveryContext, viewer: Member, profile_id: str, action: str, page: dict[str, Any]
) -> dict[str, Any]:
    """A like or a pass of a person on ``page``, through the route, naming the page's batch."""
    body = {
        "operation": "interaction",
        "meta": {"idempotency_key": ctx.profiles.key(), "expected_version": 0},
        "target_profile_id": profile_id,
        "batch_id": page["batch_id"],
        "batch_version": page["version"],
        "action": action,
    }
    return ctx.profiles.data(
        ctx.profiles.command(viewer, INTERACTION, body), "interaction", f"the {action}"
    )


def _pairs(pages: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    return {card["profile_id"]: card["compatibility"] for page in pages for card in page["items"]}


def _rows_everywhere() -> dict[str, int]:
    """How many rows each table of the app's own schema holds."""
    from django.apps import apps

    return {
        model._meta.db_table: model.objects.count()
        for model in apps.get_app_config("glow_persistence").get_models()
    }


# -- the seed, and its reversal (migration 0021) ------------------------------------------------


@case("ac3a.seed.recommended_and_its_reversal", "AC3-A 4", "AC3-A 7", "D2", "DM-121")
def seed_and_its_reversal(ctx: DiscoveryContext) -> str:
    """``discovery.recommended`` as migration 0021 seeded it: version 1 alone, ``{"size": 20}``,
    under the launch subject and the reason DM-157, with its pointer and its audit row. Its
    reversal takes the whole seed while version 1 is the only one, and is refused once a later
    version exists: before it changes anything, and again when a publication that had not
    committed at the first look commits while the pointer's delete waits for it (DM-121, BH1).
    Each refusal leaves every row as it was."""
    from django.apps import apps
    from django.db import connection, transaction
    from django.db.migrations.exceptions import IrreversibleError
    from glow_domain import profile_settings as ps
    from glow_domain.chat import TransactionProbe
    from glow_persistence.models import SettingVersion, StaffAudit
    from glow_profiles import settings_store
    from glow_profiles.tx import Refused

    from glow_ordering_proof.concurrency import Hold, PidSlot, Worker
    from glow_ordering_proof.observe import observe_lock_wait

    seed = importlib.import_module(SEED)

    def current() -> Any:
        try:
            return settings_store.read_unlocked(ps.RECOMMENDED)
        except Refused as refused:
            return refused.reason

    def held() -> tuple[Any, ...]:
        versions = SettingVersion.objects.filter(name=ps.RECOMMENDED).order_by("number")
        return (
            list(versions.values()),
            current(),
            list(StaffAudit.objects.filter(object_id__in=versions.values("id")).values()),
        )

    def reverse() -> str:
        """As ``migrate`` runs it, in one transaction, which the case rolls back."""
        try:
            with transaction.atomic():
                seed.remove_recommended(apps, SimpleNamespace(connection=connection))
                left = held()[:2]
                transaction.set_rollback(True)
        except IrreversibleError:
            return "refused"
        return "reversed" if left == ([], "setting_unresolved") else "reversed in part"

    def pid() -> int:
        with connection.cursor() as cursor:
            cursor.execute("SELECT pg_backend_pid()")
            return int(cursor.fetchone()[0])

    start = held()
    first = start[0]
    expect([row["number"] for row in first] == [1], "version 1 alone, as 0021 seeded it")
    expect(first[0]["content"] == ps.LAUNCH_DEFAULTS[ps.RECOMMENDED] == {"size": 20}, "holds 20")
    expect(
        (first[0]["staff_subject"], first[0]["reason"]) == (ps.LAUNCH_SUBJECT, "DM-157"),
        "under the launch subject and the reason DM-157",
    )
    expect(start[1].policy_version == f"{ps.RECOMMENDED}.v1", "its pointer names version 1")
    expect(
        [(row["action"], row["reason_code"], row["after_version"]) for row in start[2]]
        == [("seed_launch_default", "DM-157", 1)],
        "with its one audit row",
    )
    expect(reverse() == "reversed", "with no later version, the whole seed goes")
    expect(held() == start, "the case rolls that back")

    hold, slot = Hold(), PidSlot()
    publisher, reverser = Worker("ac3a-publication"), Worker("ac3a-reversal")
    try:
        probe = TransactionProbe(on_begin=slot.set, before_commit=hold.point)
        published = publisher.submit(
            lambda: settings_store.publish(
                ps.RECOMMENDED,
                {"size": 21},
                staff_subject=STAFF,
                reason="AC3-A-proof",
                request_id=uuid4(),
                probe=probe,
            )
        )
        expect(hold.wait_held(), "a publication holds the setting's pointer at its commit")
        reverser_pid = reverser.run(pid)
        reversal = reverser.submit(reverse)
        wait = observe_lock_wait(reverser_pid, holder_pid=slot.wait(), finished=reversal.done)
        hold.release.set()
        expect(published.result(timeout=30).outcome == "applied", "the publication commits")
        outcome = reversal.result(timeout=30)
    finally:
        hold.release.set()
        publisher.close()
        reverser.close()
    expect(wait.observed, "the reversal's delete waited for the publication")
    expect(outcome == "refused", "the second look refuses it")
    after = held()
    expect([row["number"] for row in after[0]] == [1, 2], "both versions are held")
    expect(after[0][0] == first[0], "version 1 is as it was")
    expect(after[1].policy_version == f"{ps.RECOMMENDED}.v2", "the pointer names version 2")
    expect(all(row in after[2] for row in start[2]), "the seed's audit row is still there")
    expect(reverse() == "refused", "the first look refuses it from then on")
    expect(held() == after, "with nothing changed")
    ctx.publish(ps.RECOMMENDED, ps.LAUNCH_DEFAULTS[ps.RECOMMENDED])
    expect(ctx.current(ps.RECOMMENDED) == {"size": 20}, "the launch value is in force again")
    return f"whole at version 1 alone; refused twice once a later one exists; {wait.summary()}"


# -- the bands (check 3) ------------------------------------------------------------------------


@case("ac3a.bands.ten_or_none_for_each_answer_of_the_port", "AC3-A 3", "AC3-A 7", "D3")
def bands_for_each_answer(ctx: DiscoveryContext) -> str:
    """For each answer of the port: on the first page of recommendations, on a later one, and on
    both pages of broader discovery. A ready pair gives its ten bands by name, which are the
    sample's own for that pair, with its source; any other answer gives its state alone, and its
    card stays in its place. Pending or unavailable makes the whole of recommendations so, and
    unsupported leaves its pairs out of it, as before. No port is unavailable on every card. A
    missing chart is pending, with no call for that pair."""
    from glow_persistence.models import EngineIdentity

    viewer = ctx.visible()
    members = [ctx.visible() for _ in range(7)]
    ids = {ctx.profile_id(m): m for m in members}

    def whole(pages: list[dict[str, Any]], said: str) -> None:
        pairs = _pairs(pages)
        expect(set(pairs) == set(ids), "every person has a card, each in its place")
        for profile, pair in pairs.items():
            if said == "ready":
                wanted = expected_pair(viewer.account_id, ids[profile].account_id)
                expect(pair == wanted, "a ready pair: its ten bands by name, and its source")
            else:
                expect(pair == {"status": said}, f"a pair that is {said} says so, and no more")

    def both(said: str) -> None:
        # Broader first: a first page of three, and the later ones by their cursors. The viewer
        # holds no recommendations yet for it to leave out (``ANSWERS``).
        broader = ctx.pages_of(viewer, "discovery", limit=3)
        expect(len(broader) == 3, "broader: a first page and two later ones")
        whole(broader, said)

    seen = []
    with ctx.counting_port(None) as calls:
        both("unavailable")
        first = ctx.page(viewer)
        expect(first["state"] == "unavailable" and first["items"] == [], "no port: unavailable")
        expect(calls[0] == 0, "and nothing is asked of a port that is not there")
    for answer, said in ANSWERS.items():
        with ctx.counting_port(answer):
            both(said)
            first = ctx.page(viewer, limit=3)
            if said == "ready":
                pages = [first]
                while pages[-1]["next_cursor"] is not None:
                    pages.append(ctx.page(viewer, "recommendations", pages[-1]["next_cursor"], 3))
                expect(len(pages) == 3, "recommendations: a first page and two later ones")
                whole(pages, said)
            else:
                state = "empty" if said == "unsupported" else said
                expect(first["state"] == state, f"recommendations are {state}, as before")
                expect(first["items"] == [] and first["next_cursor"] is None, "with no card")
        seen.append(said)
    # HARNESS WRITE: one person's chart mapping goes, as a chart that was never made. Their
    # profile stays visible, since no writer ran: the page meets a person with no mapping. A
    # second viewer reads it, who holds no recommendations: to them the first viewer is one
    # person more.
    chartless, other = members[0], ctx.visible()
    others = len(members)  # the first viewer, and every member but the one without a chart
    EngineIdentity.objects.filter(account_id=chartless.account_id).delete()
    with ctx.counting_port() as calls:
        broader = ctx.pages_of(other, "discovery", limit=50)
        pairs = _pairs(broader)
        expect(len(pairs) == others + 1, "everybody has a card, the one without a chart too")
        expect(pairs[ctx.profile_id(chartless)] == {"status": "pending"}, "no chart: pending")
        expect(calls[0] == others, "with no call for that pair, and one for each other")
        ready = [pair for profile, pair in pairs.items() if profile != ctx.profile_id(chartless)]
        expect(all(pair["status"] == "ready" for pair in ready), "the others are ready")
        before = calls[0]
        first = ctx.page(other)
        expect(first["state"] == "pending" and first["items"] == [], "recommendations: pending")
        expect(calls[0] == before + others, "again with no call for that pair")
    return (
        f"ten bands or none on {len(seen)} answers of the port, on first and later pages of both"
        f" lists; no port is unavailable; a missing chart is pending with no call"
    )


@case("ac3a.bands.asked_for_the_page_alone_and_after_its_transaction", "AC3-A 3", "AC3-A 7", "D3")
def bands_asked_once_and_after(ctx: DiscoveryContext) -> str:
    """Who is asked for, how often, and where. The first page of recommendations shows the answers
    that its order asked for, under the viewer's lock as before AC3-A, and asks for no pair again.
    Every other page, a later one of recommendations and each one of broader discovery, asks for
    the people on it alone, once each, with no transaction open: so no lock waits for a provider
    that did not wait for one before."""
    from glow_persistence.models import AppAccount, Profile

    viewer = ctx.visible()
    members = [ctx.visible() for _ in range(7)]
    accounts = {ctx.profile_id(m): str(m.account_id) for m in members}
    everyone = sorted(accounts.values())

    def own_rows() -> list[dict[str, Any]]:
        return [
            AppAccount.objects.filter(pk=viewer.account_id).values().get(),
            Profile.objects.filter(account_id=viewer.account_id).values().get(),
        ]

    held = own_rows()

    def asked(seen: list[dict[str, Any]], since: int) -> list[dict[str, Any]]:
        return seen[since:]

    def of(page: dict[str, Any]) -> list[str]:
        return sorted(accounts[profile] for profile in ctx.ids(page))

    with ctx.watching_port() as seen:
        # Broader first, while the viewer has no recommendations for it to leave out.
        first = ctx.page(viewer, "discovery", None, 3)
        calls = asked(seen, 0)
        expect(len(first["items"]) == 3 and first["next_cursor"], "broader: a page of three")
        expect(
            sorted(call["candidate"] for call in calls) == of(first),
            "broader's first page asks for its own three, once each, and for nobody else drawn",
        )
        expect(not any(call["inside"] for call in calls), "each after the page's transaction")
        mark = len(seen)
        later = ctx.page(viewer, "discovery", first["next_cursor"], 3)
        calls = asked(seen, mark)
        expect(sorted(call["candidate"] for call in calls) == of(later), "a later page: its own")
        expect(not any(call["inside"] for call in calls), "after its transaction too")
        expect(not set(of(first)) & set(of(later)), "and they are other people")

        mark = len(seen)
        recommended = ctx.page(viewer, limit=3)
        calls = asked(seen, mark)
        expect(len(recommended["items"]) == 3 and recommended["next_cursor"], "a page of three")
        expect(
            sorted(call["candidate"] for call in calls) == everyone,
            "the order of recommendations asks for every pair that was drawn, once each",
        )
        expect(all(call["inside"] for call in calls), "under the viewer's lock, as it did")
        expect(
            all(card["compatibility"]["status"] == "ready" for card in recommended["items"]),
            "and the first page's cards show those answers, with no pair asked for twice",
        )
        mark = len(seen)
        second = ctx.page(viewer, "recommendations", recommended["next_cursor"], 3)
        calls = asked(seen, mark)
        expect(sorted(call["candidate"] for call in calls) == of(second), "a later page: its own")
        expect(not any(call["inside"] for call in calls), "after its transaction")
        expect(
            {call["viewer"] for call in seen} == {str(viewer.account_id)},
            "every pair is the viewer's own with one person",
        )
    expect(own_rows() == held, "four pages changed nothing of the viewer's account or profile")
    return (
        f"the first page of recommendations: {len(everyone)} pairs asked under the lock and none"
        f" again; three other pages: their own three each, with no transaction open"
    )


@case(
    "ac3a.bands.a_port_that_raises_and_the_sample_outside_development", "AC3-A 3", "AC3-A 7", "D3"
)
def bands_port_raises(ctx: DiscoveryContext) -> str:
    """A port that raises, inside the transaction of a first page of recommendations and after
    the transaction of every other page, answers ``provider_unavailable`` (503, retryable) with
    the contract's closed ``Error``, which has no place for a card; the log holds the exception's
    type alone. And outside development and test the sample adapter refuses to be made, so a page
    serves no band there."""
    viewer = ctx.visible()
    members = [ctx.visible() for _ in range(4)]
    message = f"a-synthetic-failure-{uuid4().hex}"
    ctx.profiles.ledger.add(message)
    records: list[tuple[str, str]] = []

    class Capture(logging.Handler):
        def emit(self, record: logging.LogRecord) -> None:
            records.append((record.name, record.getMessage()))

    def refused(reply: Any, what: str) -> None:
        ctx.profiles.refused(reply, 503, "provider_unavailable", what)
        expect((reply.body or {}).get("retryable") is True, f"{what}: retryable")

    with ctx.counting_port():
        ready = ctx.page(viewer, "discovery", None, 2)
        cursor = ready["next_cursor"]
    handler = Capture(level=logging.DEBUG)
    root = logging.getLogger()
    root.addHandler(handler)
    try:
        with ctx.watching_port(error=RuntimeError(message)) as seen:
            before = _batches(viewer.account_id)
            refused(ctx.page_reply(viewer, limit=2), "recommendations, inside its transaction")
            expect(seen[-1]["inside"], "that one was asked under the viewer's lock")
            expect(_batches(viewer.account_id) == before, "and its batch was not written")
            mark = len(seen)
            refused(ctx.page_reply(viewer, "discovery", cursor, 2), "a later page")
            refused(ctx.page_reply(viewer, "discovery", None, 2), "broader's first page")
            expect(len(seen) == mark + 2, "each of those two asked for a pair, once")
            expect(not any(call["inside"] for call in seen[mark:]), "and after its transaction")
        lines = [line for name, line in records if name == "glow_discovery.views"]
        expect(
            lines == ["discovery route refused: RuntimeError"] * 3,
            "each refusal is logged by the exception's type alone",
        )
        expect(not any(message in line for _, line in records), "and its message goes nowhere")
        del records[:]
        # Outside development and test the sample refuses, whatever a settings module names.
        with (
            ctx.counting_port() as calls,
            mock.patch.dict(os.environ, {"GLOW_ENV": "production"}),
        ):
            refused(ctx.page_reply(viewer, limit=2), "recommendations, outside development")
            refused(ctx.page_reply(viewer, "discovery", None, 2), "broader, outside development")
            expect(calls[0] == 0, "no sample was made, so none was asked")
        lines = [line for name, line in records if name == "glow_discovery.views"]
        expect(
            lines == ["discovery route refused: SampleRefused"] * 2,
            "the sample's refusal is logged by its type",
        )
    finally:
        root.removeHandler(handler)
    with ctx.counting_port():
        again = ctx.pages_of(viewer, "discovery", limit=50)
        expect(len(_pairs(again)) == len(members), "and the page serves again afterwards")
    return "a raising port is 503 and retryable on each page, by its type alone; no sample outside"


@case("ac3a.bands.none_is_stored_and_none_is_logged", "AC3-A 3", "AC3-A 7", "D3")
def bands_not_stored(ctx: DiscoveryContext) -> str:
    """None is stored, by the tables' columns and rows: the two tables that a page writes have no
    column for a band, a fit or a source, a page adds rows to those two alone, and the snapshot
    table stays empty. None is logged, by what the routes write there: with the slice's loggers
    heard at every level, serving pages with bands emits no record of the slice's own, and no
    record of any logger holds a served pair. One refused request is the control: its record is
    heard, so the silence is the routes' and not the capture's. A search of the rows for the
    bands' names would show nothing, since they are ordinary words."""
    from glow_persistence.models import (
        CompatibilitySnapshot,
        RecommendationBatch,
        RecommendationEntry,
    )

    viewer = ctx.visible()
    members = [ctx.visible() for _ in range(5)]
    for model in (RecommendationBatch, RecommendationEntry):
        for column in model._meta.get_fields():
            expect(
                not any(
                    word in column.name
                    for word in ("band", "fit", "compatib", "source", "score", "pair", "digest")
                ),
                "the batch and its entries have no column for a band, a fit or a source",
            )
    records: list[tuple[str, str]] = []

    class Capture(logging.Handler):
        def emit(self, record: logging.LogRecord) -> None:
            records.append(
                (record.name, record.getMessage() + " " + json.dumps(vars(record), default=str))
            )

    before = _rows_everywhere()
    handler = Capture(level=logging.DEBUG)
    root, own = logging.getLogger(), logging.getLogger("glow_discovery")
    level = own.level
    root.addHandler(handler)
    own.setLevel(logging.DEBUG)
    try:
        with ctx.counting_port() as calls:
            pages = ctx.pages_of(viewer, "discovery", limit=2)
            pages += ctx.pages_of(viewer, limit=2)
            served_silently = len(records)
            control = ctx.page_reply(viewer, "discovery", None, 0)
            ctx.profiles.refused(control, 400, "invalid_request", "the control: a page of no size")
    finally:
        own.setLevel(level)
        root.removeHandler(handler)
    after = _rows_everywhere()
    pairs = [card["compatibility"] for page in pages for card in page["items"]]
    expect(len(pairs) == 2 * len(members) and calls[0] > 0, "ten cards were served with a pair")
    expect(all(pair["status"] == "ready" for pair in pairs), "each of them ready")
    changed = {table for table in after if after[table] != before[table]}
    expect(
        changed <= {"glow_persistence_recommendationbatch", "glow_persistence_recommendationentry"},
        "serving them added rows to the batch and its entries alone",
    )
    expect(CompatibilitySnapshot.objects.count() == 0, "and no snapshot of a pair is kept")
    heard = [name for name, _ in records if name.startswith("glow_discovery")]
    said = [line for name, line in records if name.startswith("glow_discovery")]
    expect(
        not [name for name, _ in records[:served_silently] if name.startswith("glow_discovery")],
        "the slice's own loggers wrote nothing for a served page",
    )
    expect(
        heard == ["glow_discovery.views"] and "invalid_request" in said[0],
        "and the control is heard: the refusal's one record, by its code",
    )
    served = {json.dumps(pair["bands"]) for pair in pairs}
    served |= {json.dumps(pair["bands"], separators=(",", ":")) for pair in pairs}
    served |= {repr(pair["bands"]) for pair in pairs}
    expect(
        not any(text in line for _, line in records for text in served),
        "and no log record of any logger holds a served pair's bands",
    )
    return (
        f"{len(pairs)} ready cards served; rows added to the batch and its entries alone; no"
        f" snapshot; no log record for them, and the control's {len(heard)} heard"
    )


# -- Recommended is short (check 4) -------------------------------------------------------------


@case("ac3a.recommended.twenty_of_sixty_and_the_rest_in_explore", "AC3-A 4", "AC3-A 7", "D2")
@_within_one_utc_day
def twenty_of_sixty(ctx: DiscoveryContext) -> str:
    """With 60 eligible people: the order of recommendations asks for all 60 and keeps the 20 that
    fit the viewer best, by this suite's own reading of the fit; broader discovery holds the other
    40, and nobody stands in both. And for whoever has 20 people or fewer, broader discovery stays
    empty, since everybody who fits is recommended."""
    from glow_domain import profile_settings as ps
    from glow_persistence.models import DiscoveryPriority, Profile

    seeded = seed_population(90, (NEW_YORK,), ctx.current_label(ps.ONBOARDING_CONSENT))
    viewer = _for_everything(ctx)
    # The viewer weighs one category alone, in which these pairs' made-up bands differ, so that
    # "the best 20" is more than the keyed order: the fits are not all alike. A seeded person who
    # set that category to 0 is hidden from them (the zero rule, SV3-P's D3), so the 60 are taken
    # from the others, by this suite's own reading of that rule.
    number_one, chosen, eligible = None, None, []
    for category in CATEGORIES:
        trial = a_set(**{category: (100, 95)})
        zeroed = {
            UUID(str(account))
            for account in DiscoveryPriority.objects.filter(
                account_id__in=seeded, category=category, importance=0
            ).values_list("account_id", flat=True)
        }
        found = [account for account in seeded if account not in zeroed][:60]
        if len(found) == 60 and len(set(_fit_order(ctx, viewer, found, category, trial)[1])) > 1:
            number_one, chosen, eligible = category, trial, found
            break
    if chosen is None:
        raise CaseFailed("the made-up bands differ in some category, among 60 eligible people")
    # HARNESS WRITE: the seeded people beyond those 60 are paused, as ``hide_everyone`` pauses
    # the people of earlier cases. So exactly 60 are eligible, each by every rule there is.
    Profile.objects.filter(account_id__in=set(seeded) - set(eligible)).update(state="paused")
    profiles = _profiles(eligible)
    _save(ctx, viewer, number_one, chosen)
    order, fits = _fit_order(ctx, viewer, eligible, number_one, chosen)
    expect(len(set(fits)) > 1, "the made-up bands give more than one fit")
    with ctx.watching_port() as seen:
        recommended = ctx.pages_of(viewer, limit=50)
        calls = len(seen)
        expect(len(recommended) == 1 and recommended[0]["next_cursor"] is None, "one page")
        kept = ctx.all_ids(recommended)
        expect(len(kept) == 20, "Recommended holds 20 of the 60")
        expect(calls == 60, f"after asking for all 60, and not for {calls}")
        expect(all(call["inside"] for call in seen), "each under the viewer's lock, as before")
        expect(
            kept == [profiles[account] for account in order[:20]],
            "the 20 that fit best, in the fit's order: the cut comes after the sort",
        )
        broader = ctx.pages_of(viewer, "discovery", limit=50)
        rest = ctx.all_ids(broader)
        expect(len(rest) == 40 and len(set(rest)) == 40, "broader discovery holds the other 40")
        expect(not set(rest) & set(kept), "nobody stands in both lists")
        expect(set(rest) | set(kept) == set(profiles.values()), "and together they are the 60")
        expect(len(seen) == calls + 40, "broader asks for its own 40 cards, and no more")
    # Twenty or fewer: everybody who fits is recommended, and broader discovery says that it is
    # empty. Its page is the one an empty market has. HARNESS WRITE: the 60 are paused too.
    Profile.objects.filter(account_id__in=eligible).update(state="paused")
    few = [ctx.visible() for _ in range(3)]
    with ctx.counting_port():
        expect(len(ctx.all_ids(ctx.pages_of(viewer))) == len(few), "three people: all recommended")
        empty = ctx.page(viewer, "discovery")
        expect(empty["state"] == "empty" and empty["items"] == [], "and broader stays empty")
    return (
        f"60 eligible: 60 pairs asked, the best 20 kept ({len(set(fits[:20]))} fits among them),"
        f" the other 40 in broader; with 3, broader is empty"
    )


@case("ac3a.recommended.the_settings_limits_and_its_publication", "AC3-A 4", "AC3-A 7", "D2")
def limits_and_publication(ctx: DiscoveryContext) -> str:
    """A publication of ``discovery.recommended`` makes every open list stale, of both
    collections: a cursor and a like that name one are refused with the generic stale answer. The
    next lists go by the new size. The fixed limits hold: 4 and 101 are refused by the limit's own
    name, and ``true``, which is no number, by the schema; each refusal writes nothing."""
    from glow_domain import profile_settings as ps
    from glow_profiles import staff

    seeded = seed_population(30, (NEW_YORK,), ctx.current_label(ps.ONBOARDING_CONSENT))
    profiles = _profiles(seeded)
    viewer = _for_everything(ctx)
    launch = ctx.current(ps.RECOMMENDED)
    expect(launch == {"size": 20}, "the launch size is in force")

    def sizes() -> tuple[int, int]:
        with ctx.counting_port():
            kept = ctx.all_ids(ctx.pages_of(viewer, limit=50))
            rest = ctx.all_ids(ctx.pages_of(viewer, "discovery", limit=50))
        expect(not set(kept) & set(rest), "nobody stands in both lists")
        expect(set(kept) | set(rest) == set(profiles.values()), "together they are everybody")
        return len(kept), len(rest)

    def label() -> str:
        return ctx.current_label(ps.RECOMMENDED)

    try:
        expect(sizes() == (20, 10), "20 recommended, and the other 10 in broader")
        with ctx.counting_port():
            open_lists = {
                name: ctx.page(viewer, name, None, 5) for name in ("recommendations", "discovery")
            }
        expect(all(page["next_cursor"] for page in open_lists.values()), "two open lists")
        ctx.publish(ps.RECOMMENDED, {"size": 5})
        shapes = []
        for name, page in open_lists.items():
            shapes.append(
                _stale_shape(ctx.stale(viewer, name, page["next_cursor"], f"{name}: stale"))
            )
            body = {
                "operation": "interaction",
                "meta": {"idempotency_key": ctx.profiles.key(), "expected_version": 0},
                "target_profile_id": page["items"][0]["profile_id"],
                "batch_id": page["batch_id"],
                "batch_version": page["version"],
                "action": "like",
            }
            reply = ctx.profiles.command(viewer, INTERACTION, body)
            ctx.profiles.refused(reply, 409, "stale_version", f"{name}: a like of a stale list")
            shapes.append(_stale_shape(reply))
        expect(len({json.dumps(s, sort_keys=True) for s in shapes}) == 1, "one stale answer")
        expect(sizes() == (5, 25), "the new size: 5 recommended, and 25 in broader")
        ctx.publish(ps.RECOMMENDED, {"size": 100})
        expect(sizes() == (30, 0), "a size above the people there are: all recommended")
        held = label()
        refusals = []
        for content, reason in (
            ({"size": 4}, "refused:recommended_holds_5_to_100"),
            ({"size": 101}, "refused:recommended_holds_5_to_100"),
            ({"size": 0}, "refused:recommended_holds_5_to_100"),
            ({"size": True}, "refused:schema"),
            ({"size": "20"}, "refused:schema"),
            ({"size": 20.5}, "refused:schema"),
            ({}, "refused:schema"),
            ({"size": 20, "draw": 100}, "refused:schema"),
        ):
            result = staff.publish_setting(
                ps.RECOMMENDED,
                content,
                staff_subject=STAFF,
                reason="AC3-A-proof",
                request_id=uuid4(),
            )
            expect(
                (result.outcome, result.code, result.reason)
                == ("refused", "invalid_request", reason),
                "outside its limits: refused by the limit's name; no number: by the schema",
            )
            expect(label() == held, "and a refusal publishes nothing")
            refusals.append(reason)
        for size in ps.RECOMMENDED_SIZE:
            ctx.publish(ps.RECOMMENDED, {"size": size})
    finally:
        ctx.publish(ps.RECOMMENDED, launch)
    expect(sizes() == (20, 10), "the launch size again")
    return (
        f"a publication made two open lists stale alike; sizes 5, 100 and 20 applied;"
        f" {len(refusals)} contents refused with nothing published"
    )


# -- broader discovery keeps its order for the day (check 5) ------------------------------------


@case("ac3a.explore.keeps_its_order_through_ten_likes_and_passes", "AC3-A 5", "AC3-A 7", "D2")
@_within_one_utc_day
def explore_keeps_its_order(ctx: DiscoveryContext) -> str:
    """Through ten likes and passes in broader discovery, each of which uses its list up, the
    other people keep their places: each new list is the one before it without the person who was
    decided on. Before AC3-A each new list drew a new order."""
    from glow_domain import profile_settings as ps

    seeded = seed_population(45, (NEW_YORK,), ctx.current_label(ps.ONBOARDING_CONSENT))
    profiles = _profiles(seeded)
    accounts = {profile: account for account, profile in profiles.items()}
    viewer = _for_everything(ctx)

    def lists() -> tuple[list[str], list[dict[str, Any]]]:
        # As the app reads them (the brief's D6): Recommended wherever it holds none that is
        # good, and then broader discovery, which leaves those people out.
        kept = ctx.all_ids(ctx.pages_of(viewer, limit=50))
        return kept, ctx.pages_of(viewer, "discovery", limit=50)

    with ctx.counting_port():
        recommended, pages = lists()
        order = ctx.all_ids(pages)
        expect((len(recommended), len(order)) == (20, 25), "20 recommended, 25 in broader")
        places = _explore_places(ctx, viewer.account_id, [accounts[p] for p in order], db_today())
        expect(
            order == sorted(order, key=lambda p: places[accounts[p]]),
            "broader discovery is in its own keyed order for the day",
        )
        decided = []
        # The first, the last, one in the middle, and so on: a like and a pass in turn.
        for step in range(10):
            at = (0, len(order) - 1, len(order) // 2)[step % 3]
            chosen = order[at]
            action = "like" if step % 2 == 0 else "pass"
            _decide(ctx, viewer, chosen, action, pages[0])
            again, pages = lists()
            expect(again == recommended, "Recommended holds the same 20, whom nobody decided on")
            left = ctx.all_ids(pages)
            expect(
                left == [profile for profile in order if profile != chosen],
                "the others keep their order: the list before it, without that one person",
            )
            order = left
            decided.append(action)
    expect(len(order) == 15, "ten people fewer")
    return (
        f"{decided.count('like')} likes and {decided.count('pass')} passes in broader discovery:"
        f" 25 people down to {len(order)}, each new list in the order of the one before"
    )


@case(
    "ac3a.explore.holds_recommendeds_people_once_that_list_has_ended", "AC3-A 4", "AC3-A 7", "CU8"
)
def explore_holds_them_again(ctx: DiscoveryContext) -> str:
    """Broader discovery leaves Recommended's people out, **but only while that list is good**
    (AC3's D6; DM-159, CU11). With fewer people than Recommended holds it is empty while it is;
    and after each way in which the list ends they stand there again: it has run out, a like from
    it, a pass from it, and a save of the member's own, a changed name and a set of theirs. Each
    time a new list of Recommended empties broader discovery again."""
    from django.db.models import F
    from glow_persistence.models import RecommendationBatch

    viewer = ctx.visible()
    members = [ctx.visible() for _ in range(5)]
    everybody = {ctx.profile_id(member) for member in members}
    decided: set[str] = set()

    def run_out(page: dict[str, Any]) -> None:
        # HARNESS WRITE: the list's time is over, as half an hour later.
        batch = RecommendationBatch.objects.filter(pk=page["batch_id"])
        expect(batch.update(expires_at=F("created_at")) == 1, "the list has run out")

    def decide(action: str) -> Any:
        def act(page: dict[str, Any]) -> None:
            chosen = page["items"][0]["profile_id"]
            _decide(ctx, viewer, chosen, action, page)
            decided.add(chosen)

        return act

    def rename(page: dict[str, Any]) -> None:
        own = ctx.profiles.get(viewer, PROFILE, "own_profile")
        body = {
            "operation": "profile",
            "meta": ctx.profiles.meta(own["version"]),
            "display_name": "Another Synthetic Name",
            "summary": own["summary"],
        }
        reply = ctx.profiles.command(viewer, PROFILE, body)
        saved = ctx.profiles.data(reply, "own_profile", "the name")
        expect(saved["display_name"] == "Another Synthetic Name", "the name is saved")

    def another_set(page: dict[str, Any]) -> None:
        ctx.set_filters(viewer, minimum=19)

    ways = {
        "it has run out": run_out,
        "a like": decide("like"),
        "a pass": decide("pass"),
        "a changed name": rename,
        "changed filters": another_set,
    }
    with ctx.counting_port():
        expect(ctx.sees(viewer, "discovery") == everybody, "no list yet: everybody is in broader")
        for what, end in ways.items():
            page = ctx.page(viewer)
            left = everybody - decided
            expect(set(ctx.ids(page)) == left, f"before {what}: everybody is recommended")
            expect(ctx.sees(viewer, "discovery") == set(), f"before {what}: and broader is empty")
            end(page)
            left = everybody - decided
            expect(ctx.sees(viewer, "discovery") == left, f"after {what}: they stand there again")
    expect(len(decided) == 2, "but for the two who were decided on")
    return (
        f"{len(ways)} ways in which Recommended ends: each time its people stand in broader again"
    )


@case("ac3a.explore.shares_no_key_with_recommended", "AC3-A 5", "AC3-A 7", "D2", "DM-123")
@_within_one_utc_day
def explore_shares_no_key(ctx: DiscoveryContext) -> str:
    """Broader discovery's order is a keyed value of the list's name, the viewer, the UTC day and
    the person, by this suite's own second reading of the rule: under a salt of its own, so it is
    not the order of recommendations, and with nothing of the viewer's priorities, so a save of
    theirs and the setting's ``ranking`` leave it as it was. Another day has another, and so has
    another viewer. No executed statement or parameter carries a place, or the key it is made
    with."""
    from django.conf import settings
    from glow_discovery import keys
    from glow_domain import profile_settings as ps

    viewer, other = ctx.visible(), ctx.visible()
    members = [ctx.visible() for _ in range(12)]
    ids = {ctx.profile_id(m): m.account_id for m in members}
    today = db_today()

    def broader(who: Member) -> list[str]:
        # With no recommendations of theirs that are good, broader leaves nobody out.
        with ctx.counting_port("unsupported-contract"):
            expect(ctx.all_ids(ctx.pages_of(who)) == [], "no recommendations to leave out")
            found = ctx.all_ids(ctx.pages_of(who, "discovery", limit=5))
        return [profile for profile in found if profile in ids]

    with record_statements() as sent:
        first = broader(viewer)
    expect(set(first) == set(ids), "the twelve, each once")
    places = _explore_places(ctx, viewer.account_id, list(ids.values()), today)
    expect(first == sorted(ids, key=lambda p: places[ids[p]]), "the keyed order of the day")
    expect(
        all(
            places[account] == _by_hand(viewer.account_id, today, account)
            for account in ids.values()
        ),
        "each place is the MAC that the brief names: the list, the viewer, the day, the person",
    )
    # Not the order of recommendations, under either reading of theirs.
    with ctx.counting_port():
        recommended = [p for p in ctx.all_ids(ctx.pages_of(viewer, limit=5)) if p in ids]
    theirs = {p: keys.order(viewer.account_id, today, True, {}, ids[p]) for p in ids}
    for place in theirs.values():
        ctx.profiles.ledger.add(place)
    expect(recommended == sorted(ids, key=lambda p: theirs[p]), "recommendations: their own order")
    expect(recommended != first, "and the two lists' orders are not one order")
    expect(not set(theirs.values()) & set(places.values()), "no place is shared between them")
    # Nothing of the viewer's priorities: a save of theirs makes the batch stale, and the new one
    # has the order that the old one had.
    _save(ctx, viewer, "heat", a_set(heat=(100, 95), drive=(40, 10)))
    expect(broader(viewer) == first, "a save of their priorities leaves broader's order alone")
    launch = ctx.current(ps.PRIORITIES)
    try:
        ctx.publish(ps.PRIORITIES, {**launch, "ranking": False})
        expect(broader(viewer) == first, "and so does the ranking's switch")
    finally:
        ctx.publish(ps.PRIORITIES, launch)
    # Another viewer, and another day, each have another order.
    theirs_too = broader(other)
    expect(set(theirs_too) == set(ids) and theirs_too != first, "another viewer has another order")
    with _on_another_day(1) as tomorrow:
        later = broader(viewer)
    ahead = _explore_places(ctx, viewer.account_id, list(ids.values()), tomorrow)
    expect(later == sorted(ids, key=lambda p: ahead[ids[p]]), "another day: that day's order")
    expect(later != first, "which is not today's")
    ledger = [str(settings.SECRET_KEY), *derived_from_secret_key(), *places.values()]
    expect(sent.client_side and sent.as_sent > 0, "the statements were read as they were sent")
    expect(sent.holds(ledger) == 0, "no statement or parameter carries a place or its key")
    return (
        f"12 people: broader in its own keyed order, not recommendations'; the same after a save"
        f" and with ranking off; another for another viewer and day; none of {len(ledger)} values"
        f" in {sent.statements} statements"
    )
