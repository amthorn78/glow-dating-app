"""Recommendations and broader discovery (the SV3 brief's D6 and D7; F07), each page one
transaction.

**A page with no cursor** creates the viewer's batch for the collection (``create``), in one
transaction that:

1. locks the viewer's account row ``FOR NO KEY UPDATE`` first (DM-13 4.1; DM-61; an account that is
   not ``active`` is refused), so two of the viewer's pages, and every writer of a fact of the
   viewer's, serialize; the mode does not block the ``FOR KEY SHARE`` that another member's
   entries' foreign-key checks take on this row, so two pages, or a page and a pair writer, never
   wait on each other through a candidate's account (Codex's CX1);
2. takes the settings the selection reads (``policy.SELECTION_SETTINGS``) under their pointers'
   ``FOR SHARE`` locks, all in its first ``read_shared`` call, in name order (D19), then reads the
   time from ``clock_timestamp()`` (the server's UTC date, D4);
3. refuses a viewer who fails a predicate (``forbidden``): no batch, no selection and no
   recommendation is computed for them (D3; UST-41, USF-11);
4. selects up to 100 candidates in **one statement** (``predicates.SELECTION``: every predicate of
   D3 to D5, consumption, and for broader discovery the people who stand in the viewer's current
   recommendations batch left out), drawn by the random tie-break each candidate gets in it (D6;
   DM-61 K2), so it reads one snapshot (D2);
5. for recommendations, asks the compatibility port for each selected pair (none when nothing was
   selected: F07's "no eligible candidates returns empty and no provider call"): the ready pairs
   are put in the order of the viewer's fit, the best first, and within one fit in the viewer's
   own keyed order of the day (SV3-P's D2 and D5; ``_recommend``); an ``unsupported`` pair is left
   out of recommendations only; any ``unavailable`` or ``pending`` result among all that were
   drawn makes the batch ``unavailable`` or ``pending`` (with no items), and broader discovery
   still serves its candidates. No port selected (the runtime's case) is ``unavailable``. **Then
   it keeps the first ``size``** of that order (AC3's D2; ``discovery.recommended``, 20 at
   launch): the batch holds those, and everybody else who was drawn is left for broader
   discovery. For broader discovery, the drawn rows are put in the viewer's own order of the day
   (AC3's D2; ``keys.explore_order``), which has a key of its own and nothing of their priorities;
6. deletes the viewer's earlier batch of that collection, with its entries, and writes the new one
   with its entries and the candidates' versions (D7, Q5's bound): one batch per viewer and
   collection (``batch_one_per_collection``).

**A page with a cursor** (``continue_page``) holds the viewer's account row ``FOR SHARE`` and the
same pointers ``FOR SHARE``, then refuses with the generic stale response (``stale_version``, the
same whatever the cause, D8) a cursor not issued to this viewer for this collection, a missing
(deleted) batch, another viewer's or collection's batch, a batch that is not ``ready`` (Stage B's
consumption makes it ``stale``), an expired batch, and a batch whose viewer versions or policy
version no longer match (Q4). It then rechecks every entry from the cursor's offset in **one
statement** (``predicates.RECHECK``; DM-60 Q1): every predicate and consumption again, both block
directions for every entry (a block bumps only its actor's ``blocks_version``), so a candidate made
ineligible, blocked, matched, liked or passed since the batch was built is dropped. It writes
nothing.

**Photos** (D13; F05): each card's ``media_delivery_refs`` are the candidate's approved photos, in
their order, each through SV2's ``delivery_reference`` (approved variants only, asking the hold port
first), read after the page's transaction, since that read runs its own; one that is no longer
deliverable gives no reference.

**The pair's bands** (AC3's D3; ``_with_photos_and_bands``). Each card says what Glow can say of
the viewer and that person: ``ready`` with the ten bands and the source that the port's result
names, or the result's state alone. A missing chart is ``pending`` with no call, and where no port
is selected every card says ``unavailable``.

- **The first page of recommendations shows the answers that its order asked for:** ``_recommend``
  keeps each with its row, and no pair is asked twice for it.
- **On every other page,** a later one of recommendations and each one of broader discovery, **the
  pairs of that page alone are asked for,** at most 50, **after the page's transaction has ended,**
  where the photos are read. The transaction brings the viewer's chart mapping and each person's
  (the selection's, and since AC3-A the recheck's). So no lock waits for a provider that did not
  wait for one before: only the first page of recommendations asks under the viewer's account
  lock, as it did.
- **A port that raises there** answers as an error inside the transaction does:
  ``provider_unavailable``, with the exception's type as the internal reason and nothing else.
- One that is not ready leaves its card in place, which says so.

**The order reads the viewer's own priorities** (SV3-P) in the selection's statement, under the
viewer's account lock, which ``create`` holds from its first statement to its commit and every
writer of theirs takes first. So the order and the batch's ``preferences_version`` are of one
moment: a save of the viewer's is in both or in neither, and makes the batch stale.

Nothing here logs a value, and nothing here returns a birth date, a coordinate, an area ID, a
distance, a "show me" set, a filter, a priority, a fit, a count or a reason (D8, D17). A page
returns the bands of the pairs it shows, and no other. No band or fit is stored or logged: the
batch keeps places only, and a result lives no longer than its request.
"""

from __future__ import annotations

import json
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any
from uuid import UUID, uuid4

from glow_discovery import contract, keys, policy, predicates
from glow_discovery.eligibility import parameters
from glow_domain.chat import TransactionProbe, TransactionTrace
from glow_domain.compatibility import CompatibilityRequest, CompatibilityStatus
from glow_domain.identity import AccountId, ChartMapping, ChartMappingState, EngineChartReference
from glow_domain.priorities import Priority, fit
from glow_persistence.models import AppAccount, RecommendationBatch, RecommendationEntry
from glow_profiles import media, settings_store
from glow_profiles.tx import (
    FORBIDDEN,
    PROVIDER_UNAVAILABLE,
    STALE_VERSION,
    Refused,
    Result,
    Tx,
    clock,
    lock_account,
    read_account_shared,
    run,
    signal,
    utc_date,
)

STALE = "stale"


@dataclass(frozen=True)
class Viewer:
    eligible: bool
    versions: tuple[int, int, int]
    chart: tuple[Any, ...]


def _selection(tx: Tx) -> policy.Selection:
    # D19: every pointer the selection reads, in this transaction's first read_shared call. The
    # clock, read after the locks, gives D4's date and D12's resurfacing cutoff.
    found = settings_store.read_shared(tx, policy.SELECTION_SETTINGS)
    now = clock(tx)
    return policy.selection(found, utc_date(now), now)


def _viewer(tx: Tx, account_id: UUID, selection: policy.Selection) -> Viewer:
    tx.cursor.execute(predicates.VIEWER, parameters(selection, account_id))
    row = tx.cursor.fetchone()
    if row is None:
        return Viewer(False, (0, 0, 0), (None, None, None, None))
    return Viewer(row[0] is True, (int(row[1]), int(row[2]), int(row[3])), tuple(row[4:8]))


def _rows(
    tx: Tx, statement: str, values: dict[str, Any], names: tuple[str, ...]
) -> list[dict[str, Any]]:
    tx.cursor.execute(statement, values)
    found: list[dict[str, Any]] = []
    for row in tx.cursor.fetchall():
        found.append(dict(zip(names, row, strict=False)))
    return found


def _mapping(account_id: UUID, chart: tuple[Any, ...]) -> ChartMapping | None:
    state, reference, version, birth_version = chart
    if state is None or version is None or birth_version is None:
        return None
    resolved = state == ChartMappingState.RESOLVED.value and reference is not None
    return ChartMapping(
        AccountId(str(account_id)),
        ChartMappingState.RESOLVED if resolved else ChartMappingState.PENDING,
        EngineChartReference(str(reference)) if resolved else None,
        str(birth_version),
        str(version),
    )


def _charts(rows: list[dict[str, Any]]) -> None:
    """Each row's four chart columns (``predicates.CHART_NAMES``) as its one ``chart``."""
    for row in rows:
        row["chart"] = tuple(row.pop(name) for name in predicates.CHART_NAMES)


def _ask(port: Any, viewer: ChartMapping | None, row: Mapping[str, Any], version: str) -> Any:
    """The port's answer for the viewer and one person, or ``None`` where either has no chart
    mapping: that pair is pending, and the port is not asked (D6). The only call of the port."""
    candidate = _mapping(row["account_id"], row["chart"])
    if viewer is None or candidate is None:
        return None
    return port.evaluate_pair(CompatibilityRequest(viewer, candidate, version))


def _own_priorities(raw: Any) -> dict[str, Priority]:
    """The viewer's ten as the selection brings them (``predicates.OWN_PRIORITIES``), or nothing
    where they set none."""
    held = json.loads(raw) if isinstance(raw, str) else raw
    return {str(category): Priority(*row) for category, row in (held or {}).items()}


def _recommend(
    viewer_id: UUID,
    viewer: Viewer,
    own: Mapping[str, Priority],
    rows: list[dict[str, Any]],
    selection: policy.Selection,
) -> tuple[str, list[dict[str, Any]]]:
    """D6: the batch's state and its entries, in the order of the viewer's fit, the best first, and
    within one fit in the keyed order of this viewer, day and set of priorities (SV3-P's D2 and D5).
    With the setting's ``ranking`` off every ready pair has one fit, so the keyed order is the whole
    of it; each pair is still asked for, since the port also says which to leave out. The key holds
    whether ``ranking`` is on, so that order is another one than the ranked page's (DM-123).

    **The cut comes last** (AC3's D2): every drawn pair is asked for and judged, and one that is
    pending or unavailable makes the whole list so, before the order keeps its first
    ``selection.recommended``. Cut before the sort, the list would hold 20 drawn by chance.

    **Each entry keeps its pair's answer** (``pair``; AC3's D3), for the card of the page that
    this request serves, so that no pair is asked twice for it. It goes no further than that page:
    nothing of it is stored."""
    if not rows:
        return "empty", []
    port = policy.compatibility_port()
    if port is None:
        return "unavailable", []
    viewer_map = _mapping(viewer_id, viewer.chart)
    statuses: set[CompatibilityStatus] = set()
    ranked: list[tuple[int, str, dict[str, Any]]] = []
    for row in rows:
        result = _ask(port, viewer_map, row, selection.version)
        if result is None:
            statuses.add(CompatibilityStatus.PENDING)
            continue
        statuses.add(result.status)
        if result.bands is not None:
            apart = fit(own, result.bands) if selection.ranking else 0
            place = keys.order(
                viewer_id, selection.today, selection.ranking, own, row["account_id"]
            )
            ranked.append((apart, place, {**row, "pair": result}))
    if CompatibilityStatus.UNAVAILABLE in statuses:
        return "unavailable", []
    if CompatibilityStatus.PENDING in statuses:
        return "pending", []
    ranked.sort(key=lambda item: (item[0], item[1]))
    entries = [row for _, _, row in ranked][: selection.recommended]
    return ("ready" if entries else "empty"), entries


def _explore(
    viewer_id: UUID, rows: list[dict[str, Any]], selection: policy.Selection
) -> list[dict[str, Any]]:
    """AC3's D2: the drawn rows in broader discovery's order for the day, the viewer's own
    (``keys.explore_order``). The draw says who is in the batch, and this says in what order, so
    the people a member has not decided on keep their places through each like and pass of a day.
    Nothing of their priorities is in it."""
    return sorted(
        rows, key=lambda row: keys.explore_order(viewer_id, selection.today, row["account_id"])
    )


def _current_recommendations(
    account_id: UUID, versions: tuple[int, int, int], selection: policy.Selection, now: Any
) -> UUID | None:
    """The viewer's current recommendations batch (D6): ready, unexpired and built under the
    viewer's current versions and policy version; broader discovery leaves its candidates out.
    Since AC3-A those are the people who stand in Recommended, its first ``size``: the batch keeps
    no entry for somebody who was drawn for it and not kept."""
    batch = RecommendationBatch.objects.filter(
        account_id=account_id, collection=policy.RECOMMENDATIONS
    ).first()
    if batch is None or not _fresh(
        batch, account_id, policy.RECOMMENDATIONS, versions, selection, now
    ):
        return None
    return UUID(str(batch.id))


def _fresh(
    batch: Any,
    account_id: UUID,
    collection: str,
    versions: tuple[int, int, int],
    selection: policy.Selection,
    now: Any,
) -> bool:
    return bool(
        batch.account_id == account_id
        and batch.collection == collection
        and batch.state == "ready"
        and batch.expires_at > now
        and (
            int(batch.eligibility_version),
            int(batch.preferences_version),
            int(batch.blocks_version),
        )
        == versions
        and batch.policy_version == selection.version
    )


def _cards(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The rows that can be shown as cards (D13), with their details; the photos come later."""
    found: list[dict[str, Any]] = []
    for row in rows:
        shown = contract.details(row["fields"], row["area_name"])
        if shown is not None:
            found.append({**row, "details": shown})
    return found


def create(
    account_id: UUID, collection: str, limit: int, *, probe: TransactionProbe | None = None
) -> Result:
    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        selection = _selection(tx)
        now = clock(tx)
        viewer = _viewer(tx, account_id, selection)
        if not viewer.eligible:
            raise Refused(FORBIDDEN, "viewer_not_eligible")
        batch_id = uuid4()
        exclude = (
            _current_recommendations(account_id, viewer.versions, selection, now)
            if collection == policy.DISCOVERY
            else None
        )
        values = parameters(selection, account_id)
        values.update(exclude_batch=exclude, limit=policy.BATCH_LIMIT)
        signal(tx.probe, "before_selection")
        rows = _rows(
            tx,
            predicates.SELECTION,
            values,
            (*predicates.CARD_NAMES, *predicates.CHART_NAMES, "tie_break", "own_priorities"),
        )
        own: dict[str, Priority] = {}
        for row in rows:
            # The same on every row; it goes no further than the order.
            own = _own_priorities(row.pop("own_priorities"))
        _charts(rows)
        if collection == policy.RECOMMENDATIONS:
            state, entries = _recommend(account_id, viewer, own, rows, selection)
        else:
            state, entries = ("ready" if rows else "empty"), _explore(account_id, rows, selection)
        # D7 (Q5's bound): one batch per viewer and collection; the earlier one goes, with its
        # entries, in this transaction.
        RecommendationBatch.objects.filter(account_id=account_id, collection=collection).delete()
        batch = RecommendationBatch.objects.create(
            id=batch_id,
            account_id=account_id,
            collection=collection,
            eligibility_version=viewer.versions[0],
            preferences_version=viewer.versions[1],
            blocks_version=viewer.versions[2],
            policy_version=selection.version,
            limit=policy.BATCH_LIMIT,
            state=state,
            expires_at=now + policy.BATCH_LIFETIME,
        )
        RecommendationEntry.objects.bulk_create(
            [
                RecommendationEntry(
                    batch=batch,
                    candidate_id=row["account_id"],
                    position=position,
                    candidate_eligibility_version=int(row["eligibility_version"]),
                    candidate_preferences_version=int(row["preferences_version"]),
                    candidate_blocks_version=int(row["blocks_version"]),
                )
                for position, row in enumerate(entries)
            ]
        )
        shown = _cards(entries[:limit]) if state == "ready" else []
        following = (
            keys.cursor(account_id, collection, batch_id, limit)
            if state == "ready" and len(entries) > limit
            else None
        )
        return Result(
            "applied",
            data={
                "page": dict(
                    collection=collection,
                    batch_id=str(batch_id),
                    version=int(batch.version),
                    state=state if shown or state != "ready" else "empty",
                    next_cursor=following if shown else None,
                    expires_at=batch.expires_at,
                ),
                "rows": shown,
                "viewer": _mapping(account_id, viewer.chart),
                "policy": selection.version,
            },
        )

    return _with_photos_and_bands(run(body, probe))


def continue_page(
    account_id: UUID,
    collection: str,
    cursor: str,
    limit: int,
    *,
    probe: TransactionProbe | None = None,
) -> Result:
    def body(tx: Tx) -> Result:
        read_account_shared(tx, account_id)
        selection = _selection(tx)
        now = clock(tx)
        named = keys.read_cursor(cursor, account_id, collection)
        if named is None:
            raise Refused(STALE_VERSION, f"{STALE}:cursor")
        batch_id, offset = named
        batch = RecommendationBatch.objects.filter(pk=batch_id).first()
        account = (
            AppAccount.objects.filter(pk=account_id)
            .values_list("eligibility_version", "preferences_version", "blocks_version")
            .first()
        )
        if batch is None or account is None:
            raise Refused(STALE_VERSION, f"{STALE}:batch")
        versions = (int(account[0]), int(account[1]), int(account[2]))
        if not _fresh(batch, account_id, collection, versions, selection, now):
            raise Refused(STALE_VERSION, f"{STALE}:batch")
        viewer = _viewer(tx, account_id, selection)
        if not viewer.eligible:
            raise Refused(FORBIDDEN, "viewer_not_eligible")
        values = parameters(selection, account_id)
        values.update(batch_id=batch_id, offset=offset, limit=limit + 1)
        signal(tx.probe, "before_recheck")
        rows = _rows(
            tx,
            predicates.RECHECK,
            values,
            ("position", *predicates.CARD_NAMES, *predicates.CHART_NAMES),
        )
        _charts(rows)
        shown = _cards(rows[:limit])
        following = (
            keys.cursor(account_id, collection, batch_id, int(rows[limit]["position"]))
            if len(rows) > limit and shown
            else None
        )
        return Result(
            "read",
            data={
                "page": dict(
                    collection=collection,
                    batch_id=str(batch_id),
                    version=int(batch.version),
                    state="ready" if shown else "empty",
                    next_cursor=following,
                    expires_at=batch.expires_at,
                ),
                "rows": shown,
                "viewer": _mapping(account_id, viewer.chart),
                "policy": selection.version,
            },
        )

    return _with_photos_and_bands(run(body, probe))


def photos(row: Mapping[str, Any]) -> list[str]:
    """A person's approved photos' delivery references (D13; F05), in their order, each through
    SV2's ``delivery_reference``, which runs its own transaction; one that is no longer deliverable
    gives none."""
    refs: list[str] = []
    for asset_id in row["media_ids"] or ():
        delivered = media.delivery_reference(UUID(str(asset_id)))
        reference = delivered.detail.get("delivery_ref") if delivered.ok else None
        if isinstance(reference, str):
            refs.append(reference)
    return refs


def bands(
    rows: list[dict[str, Any]], viewer: ChartMapping | None, version: str
) -> list[dict[str, Any]]:
    """Each row's ``PairCompatibility`` (AC3's D3), in the rows' order, for these rows alone and
    never inside a transaction of the caller's. A row that brings its pair's answer (``pair``: the
    first page of recommendations, whose order asked for it) is not asked for again. For the others
    the port is read once and asked once a pair: where none is selected every pair is
    ``unavailable``, and where a chart is missing that pair is ``pending``, with no call."""
    found: list[dict[str, Any]] = []
    port: Any = None
    read = False
    for row in rows:
        if "pair" in row:
            found.append(contract.compatibility(row["pair"]))
            continue
        if not read:
            port, read = policy.compatibility_port(), True
        if port is None:
            found.append(contract.pair_state(CompatibilityStatus.UNAVAILABLE))
            continue
        result = _ask(port, viewer, row, version)
        found.append(
            contract.pair_state(CompatibilityStatus.PENDING)
            if result is None
            else contract.compatibility(result)
        )
    return found


def failed(error: Exception, trace: TransactionTrace | None) -> Result:
    """A port that raised after the page's transaction, as ``tx.run`` answers one inside it:
    ``provider_unavailable``, by the exception's type alone. Its message may hold anything, so it
    is not kept."""
    return Result("error", PROVIDER_UNAVAILABLE, type(error).__name__, trace=trace)


def _with_photos_and_bands(result: Result) -> Result:
    """The page's cards, each with its photos' delivery references and its pair's bands, after the
    page's transaction (D13, F05; AC3's D3): so neither the photos' own transactions nor the port
    run under a lock of the page's."""
    if not result.ok or result.data is None:
        return result
    rows = result.data["rows"]
    try:
        pairs = bands(rows, result.data["viewer"], result.data["policy"])
    except Exception as error:  # noqa: BLE001 - answered by its type, as tx.run answers one
        return failed(error, result.trace)
    items = [contract.card(row, photos(row), pair) for row, pair in zip(rows, pairs, strict=True)]
    page = contract.page(items=items, **result.data["page"])
    return Result(result.outcome, data=page, trace=result.trace, events=result.events)


def page(account_id: UUID, request: dict[str, Any]) -> Result:
    """F07: a ``PageRequest`` for the actor's own collection."""
    collection, cursor, limit = request["collection"], request["cursor"], int(request["limit"])
    if cursor is None:
        return create(account_id, collection, limit)
    return continue_page(account_id, collection, cursor, limit)
