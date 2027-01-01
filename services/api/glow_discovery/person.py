"""A matched person's page (AC3's D2 and D3; DM-157), sealed until integration: the same card as
discovery shows, of the other member of one of the reader's own matches. This module is the read;
``person_views`` serves it at ``GET api/v1/matches/<match_id>/person``.

``read`` takes the reader's session and a match's ID, and answers ``MatchedPerson``. The session,
which chat's read rule is handed, names the reader: nothing else does.

**The page looks twice** (``read``; DM-159): the first look, the bands, the photos, the second
look, the answer. Each look is the whole of what the next three paragraphs say.

**Chat's read rule decides, before anything that the card shows is read.** The rule itself reads
the person's account, the state of their profile and their consent. Each look is one
of chat's own transactions (``glow_chat.reads._run``), so it refuses a caller's transaction as
every conversation read does, and its view is ``non_atomic_requests``. Inside it,
``glow_chat.route_reads.authorize_open`` runs D5's rule as the history read runs it: the match,
both accounts and the session locked ``FOR SHARE`` in the send's order, ``chat.history``'s
pointer after them, then the match's state, the session, the blocks and every cause. **Any cause
refuses, a read-only one too:** the page is given only while the conversation is open. Only then
are the selection's settings taken, under their pointers' ``FOR SHARE`` locks in name order
(``chat.history`` is already held, and sorts before each of them: SV2's D19), and only after
them the person's row.

**Every refusal is the history read's,** in code, status and ``retryable``
(``glow_chat.contract.read_error`` with ``conversation=True``): a stranger's match, an ended
one, a hidden or a read-only one, one that does not exist and a session found ended in the locks
all answer ``not_found``, with one body. So does a person whose card the contract would refuse:
with no accepted adult age, no age of 18 to 150, no "looking for", or no usable name. The reason
that is logged is internal, and names no value.

**The card is discovery's own** (``predicates.PERSON``, ``contract.details``,
``contract.card``): the card's columns and no other, each field by the rule it has on a page, so
every switch that the person has turned off holds here as it does there. It asks none of D3 to
D5's predicates: a match that stands is not judged again by what each of the two would now be
shown (SV3-P's D3). The statement brings ADULT and both charts beside the card's columns.

**The bands and then the photos come between the looks** (``pages.bands``, ``pages.photos``), as on
a page: a photo that is held, restricted or removed gives no reference, and the pair's bands are
asked for under no lock. **Nothing is asked for after the second look, and what is shown is its.**

**Two answers are not the history read's.** A port that raises is ``provider_unavailable``, by the
exception's type alone, with no second look. And where a chart of the two, the settings or the
person's photos are others in the second look, it is ``state_conflict`` (``CARD_CHANGED``).

Nothing here logs or returns a birth date, a coordinate, an area ID, a distance, a "show me" set,
a filter, a priority, a fit, a count or a reason. Nothing of a band is stored or logged.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, cast
from uuid import UUID

from glow_chat import contract as chat_contract
from glow_chat.contact import _Refused
from glow_chat.reads import _failed, _Pointers, _run
from glow_chat.route_reads import authorize_open
from glow_discovery import contract, pages, predicates
from glow_discovery.eligibility import parameters
from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps
from glow_domain.chat import TransactionProbe, TransactionTrace
from glow_profiles.tx import STATE_CONFLICT, Tx
from glow_profiles.tx import Refused as SettingRefused

# The internal reason of a person whose card cannot be made. Served as every other refusal here.
PERSON_UNAVAILABLE = "person_unavailable"
# What was asked for no longer fits the second look. It says neither what changed nor whose.
CARD_CHANGED = "card_changed"
# ``Profile.display_name``'s and ``Profile.bio``'s bounds, which are the contract's.
NAME_LIMIT = 80
SUMMARY_LIMIT = 500


@dataclass(frozen=True)
class Answer:
    """What the read found: the served ``MatchedPerson``, or a refusal as the contract's code,
    whether it is retryable, and an internal reason, which is a code and never a value."""

    data: dict[str, Any] | None = None
    code: str = ""
    retryable: bool = False
    reason: str = ""
    trace: TransactionTrace | None = None


def _shown(row: dict[str, Any]) -> dict[str, Any]:
    """The person's row as a card's, or the one refusal where the contract would refuse the card:
    ADULT as every reader has it, an age the card may carry, a usable name, words that are empty
    or not blank, and "looking for" (``contract.details``, by the person's own switches)."""
    age = row["age"]
    details = contract.details(row["fields"], row["area_name"])
    whole = (
        row["adult"] is True
        and type(age) is int
        and ps.AGE_FLOOR <= age <= ps.AGE_CEILING
        and pf.text_ok(row["display_name"], NAME_LIMIT)
        and (row["bio"] == "" or pf.text_ok(row["bio"], SUMMARY_LIMIT))
        and details is not None
    )
    if not whole:
        raise _Refused(PERSON_UNAVAILABLE)
    return {**row, "details": details}


def _select(
    cursor: Any, probe: TransactionProbe | None, session_id: UUID, match_id: UUID
) -> dict[str, Any]:
    """Inside chat's transaction: the rule first, then the settings, then the person."""
    reader_id, person_id = authorize_open(cursor, probe, session_id, match_id)
    # D19: ``chat.history``'s pointer is held by the rule above, and each of the selection's sorts
    # after it; the store checks the order against what this transaction is known to hold.
    tx = cast(Tx, _Pointers(cursor, [ps.HISTORY]))
    try:
        selection = pages._selection(tx)
    except SettingRefused as refused:
        raise _Refused(refused.reason) from None
    values = parameters(selection, reader_id)
    values["person"] = person_id
    cursor.execute(predicates.PERSON, values)
    found = cursor.fetchone()
    if found is None:
        raise _Refused(PERSON_UNAVAILABLE)
    row = dict(zip(predicates.PERSON_NAMES, found, strict=True))
    own = tuple(row.pop(name) for name in predicates.OWN_CHART_NAMES)
    row["chart"] = tuple(row.pop(name) for name in predicates.CHART_NAMES)
    return {
        "row": _shown(row),
        "viewer": pages._mapping(reader_id, own),
        "policy": selection.version,
    }


def read(session_id: UUID, match_id: UUID, *, probe: TransactionProbe | None = None) -> Answer:
    """``MatchedPerson`` for the session's member and one of their matches, while its
    conversation is open; otherwise the history read's refusal, whatever the cause."""
    selected, outcome, reason, trace = _run(
        lambda cursor, held: _select(cursor, held, session_id, match_id), probe
    )
    if selected is None:
        code, retryable = chat_contract.read_error(_failed(outcome), reason, conversation=True)
        return Answer(code=code, retryable=retryable, reason=reason, trace=trace)
    row = selected["row"]
    try:
        pair = pages.bands([row], selected["viewer"], selected["policy"])[0]
    except Exception as failure:  # noqa: BLE001 - answered by its type, as a page answers one
        failed = pages.failed(failure, trace)
        return Answer(code=failed.code, retryable=True, reason=failed.reason, trace=trace)
    photos = pages.photos(row)
    # DM-159: the whole look once more, as the last step. ``probe`` observes this one too.
    again, outcome, reason, trace = _run(
        lambda cursor, held: _select(cursor, held, session_id, match_id), probe
    )
    if again is None:
        code, retryable = chat_contract.read_error(_failed(outcome), reason, conversation=True)
        return Answer(code=code, retryable=retryable, reason=reason, trace=trace)
    if any(again[name] != selected[name] for name in ("viewer", "policy")) or any(
        again["row"][name] != row[name] for name in ("chart", "media_ids")
    ):
        return Answer(code=STATE_CONFLICT, retryable=True, reason=CARD_CHANGED, trace=trace)
    card = contract.card(again["row"], photos, pair)
    return Answer(data=contract.matched_person(str(match_id), card), trace=trace)
