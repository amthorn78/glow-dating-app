"""The conversation reads as chat's routes serve them (the SV4 brief's D8 and D9), sealed until
integration.

``RouteConversationReads`` is ``glow_chat.reads.OrmConversationReads`` with three additions, and
``reads.py`` is unchanged: the history read is the adapter's own, and the read rule, the causes,
the shared locks, the clock and the refusal of a caller's transaction are its, called as they
are.

**The list's locks** (D8; the P11 plan's C1 finding 4). The adapter's list locks every account
and every active match of the member, so its 200 cap bounds the output, not the locked set. Here
the list first bounds its candidates, with no lock: the member's active matches, ranked as the
list is ordered (below), the top ``LIST_BOUND`` (200). Then it locks only those, ``FOR SHARE``,
in the canonical order, one statement per table: every account they name with the member's own,
by ID; then their matches, by ID; then the member's session; then ``chat.history``'s pointer
(SV2's D19 order), as the adapter's list does. Each candidate is then judged under D5's read rule
by the adapter's own helpers. A candidate whose rank moved between the bound and the locks is
judged on its locked rows; a hidden one leaves its place empty, so the list can hold fewer than
200 conversations when more than 200 matches are active.

**The order, and the bound with it** (AC3's D2; DM-157, CS5): newest first, by the latest activity
the member may see or, where nobody has written, by the match's own time, and then by the match's
ID. The candidates' statement and the sort say the same. Until AC3-A every match without a message
stood last, so whoever had 200 conversations did not see a new match.

**Who each match is** (AC3's D2). The list is also the member's list of matches
(``GET api/v1/chat/matches``): each entry is a ``ListedMatch``, the served conversation with three
things more. The match's **version** and its **time** come with its locked row, in the statement
that locks the matches. The other member's **name** comes for all of them in one statement
(``NAMES``), under the shared account locks that the list holds, which every writer of a profile
takes first. Nothing else is added for a match, and nothing else of the person is read. An entry
without a name, a version or a time cannot be made: none has a default, and a conversation whose
other member has no usable name is left out of the list, as a hidden one is. The older list
(``GET api/v1/chat/conversations``) reads through the same code, and takes the same order.

**The read-only mark** (D9). Each conversation the list serves, and the read cursor's answer,
carries whether D5 serves it read-only: whether any cause is present, read by the adapter's own
``_causes`` in the same transaction, under the same shared account locks that every writer of a
profile, a consent decision or an account state takes first, so it reads what the rule read. The
rule has already served the conversation, so every cause present reads ``read_only``.

**An open conversation alone** (AC3's D2; ``authorize_open``). A matched person's page is given
only while the conversation is open. So ``glow_discovery``'s read of it calls this module, inside
chat's own transaction (``reads._run``): D5's rule by the adapter's ``_authorize``, under its
shared locks, and then no cause at all. A conversation that the rule serves read-only is refused
there, with an internal reason of its own that the served layer answers as it answers every
other (``not_found``), so no answer tells one cause from another, or read-only from hidden.
``glow_chat`` imports nothing of ``glow_discovery``; the call goes the other way.

There is no switch here (DM-13 2.1): a probe only observes the hold points, as the adapter's do.
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime
from typing import Any
from uuid import UUID

from glow_chat.contact import _Refused
from glow_chat.reads import (
    _ACCEPTED,
    _JOIN,
    _JOIN_ARGS,
    READABLE_OTHER_STATES,
    OrmConversationReads,
    _blocked,
    _causes,
    _clock,
    _history,
    _lock_shared,
    _signal,
    readable,
)
from glow_domain import chat
from glow_domain import profile_fields as pf
from glow_domain.chat import TransactionProbe
from glow_domain.chat_reads import LIST_LIMIT, ConversationEntry, ReadCursorCommand
from glow_persistence.models import AccountSession, ChatBinding, Match

# D8: the candidates the list locks, at most; the list's own ceiling.
LIST_BOUND = LIST_LIMIT
# AC3's D2: the internal reason of a conversation that D5 serves read-only, where only an open
# one will do (a matched person's page). It names no cause, and is served ``not_found``.
CONVERSATION_READ_ONLY = "conversation_read_only"

_ACCOUNTS = "glow_persistence_appaccount"
_MATCHES = "glow_persistence_match"
_SESSIONS = "glow_persistence_accountsession"

# The latest activity of one match the member may see, as the adapter's list orders it
# (``OrmConversationReads._entry``'s marker): an accepted message's acceptance, or one of the
# member's own pending or failed submissions; never the other member's unsent ones.
_LATEST = (
    "(SELECT max(CASE WHEN s.state = 'accepted' THEN e.delivered_at ELSE e.available_at END) "
    + _JOIN
    + " WHERE s.binding_id = b.id AND (("
    + _ACCEPTED
    + ") OR (s.actor_id = %s AND s.state IN ('pending', 'failed'))))"
)
# D8: the bounded candidates, with no lock: one statement. AC3's D2: ranked as the list is
# ordered, by the latest activity or, where nobody has written, by the match's own time, then by
# the match's ID, so that the bound takes a new match too for whoever has 200 conversations.
CANDIDATES = (
    "SELECT m.id, m.account_low_id, m.account_high_id, coalesce("
    + _LATEST
    + ", m.created_at) AS active_at FROM glow_persistence_match m"
    " LEFT JOIN glow_persistence_chatbinding b ON b.match_id = m.id"
    " WHERE m.state = 'active' AND (m.account_low_id = %s OR m.account_high_id = %s)"
    " ORDER BY active_at DESC, m.id DESC LIMIT %s"
)
# AC3's D2: the other members' names, all in one statement, with no lock of its own: the list
# holds each of these accounts' rows ``FOR SHARE``, and every writer of a profile takes its
# account's row first. It reads the name and nothing else of a profile.
NAMES = "SELECT account_id, display_name FROM glow_persistence_profile WHERE account_id = ANY(%s)"
# ``Profile.display_name``'s and the contract's bound.
NAME_LIMIT = 80


@dataclass(frozen=True)
class ServedEntry(ConversationEntry):
    """A conversation the routes serve: the adapter's entry, and whether D5 serves it read-only.
    The mark has no default (A2R-10): an entry is marked only by the read that judged it."""

    read_only: bool


@dataclass(frozen=True)
class ListedMatch(ServedEntry):
    """A match of the member's own list (AC3's D2): the served conversation, with the match's
    version and time, as its locked row holds them, and the other member's name.

    **None of the three has a default, and each is checked:** an entry without a name, a version
    or a time cannot be made, so the list can never show a match without one."""

    version: int
    matched_at: datetime
    display_name: str

    def __post_init__(self) -> None:
        if type(self.version) is not int or self.version < 1:
            raise ValueError("a listed match has its version")
        if not isinstance(self.matched_at, datetime) or self.matched_at.tzinfo is None:
            raise ValueError("a listed match has its time")
        if not pf.text_ok(self.display_name, NAME_LIMIT):
            raise ValueError("a listed match has its name")


def _state_of(cursor: Any, account_id: UUID) -> str:
    """An account's state, with no lock of its own: for a row that the caller's transaction
    already holds ``FOR SHARE``, so no writer has changed it since."""
    cursor.execute(f"SELECT state FROM {_ACCOUNTS} WHERE id = %s", [account_id])
    return str(cursor.fetchone()[0])


def authorize_open(
    cursor: Any, probe: TransactionProbe | None, session_id: UUID, match_id: UUID
) -> tuple[UUID, UUID]:
    """AC3's D2: D5's read rule for one conversation, by the adapter's own ``_authorize`` under
    its shared locks (the match, both accounts, the session, the blocks, every cause), **and then
    no cause at all.** Any cause refuses, one that ``chat.history`` marks ``read_only`` too. The
    reader's account and the other member's, for the caller, which reads nothing of either before
    this returns."""
    members = OrmConversationReads._authorize(cursor, probe, session_id, match_id)
    if _causes(members.actor_id, members.other_id, _state_of(cursor, members.other_id)):
        raise _Refused(CONVERSATION_READ_ONLY)
    return members.actor_id, members.other_id


def _lock_many(
    cursor: Any, table: str, ids: Sequence[UUID], columns: tuple[str, ...]
) -> dict[UUID, tuple[Any, ...]]:
    """Rows by primary key, ``FOR SHARE``, in one statement, in key order: PostgreSQL locks the
    rows as the sorted result reaches its lock step, so they are taken in that order. A row that
    is absent is absent from the answer; the caller judges it."""
    if not ids:
        return {}
    cursor.execute(
        f"SELECT id, {', '.join(columns)} FROM {table} WHERE id = ANY(%s) ORDER BY id FOR SHARE",
        [list(ids)],
    )
    return {row[0]: tuple(row[1:]) for row in cursor.fetchall()}


class RouteConversationReads(OrmConversationReads):
    """The adapter's reads, with D8's bounded list and D9's read-only mark."""

    @staticmethod
    def candidates(cursor: Any, me: UUID) -> list[tuple[UUID, UUID, UUID]]:
        """D8: the member's active matches, ranked as the list orders them, the top
        ``LIST_BOUND``, read with no lock."""
        # The latest activity's parameters come first, as its select-list item does.
        cursor.execute(CANDIDATES, [*_JOIN_ARGS, me, me, me, LIST_BOUND])
        return [(row[0], row[1], row[2]) for row in cursor.fetchall()]

    @staticmethod
    def names(cursor: Any, accounts: Sequence[UUID]) -> dict[UUID, Any]:
        """AC3's D2: each of these accounts' profile's name, in one statement whatever their
        number (``NAMES``); none, and no statement, where there is nobody to name."""
        if not accounts:
            return {}
        cursor.execute(NAMES, [list(accounts)])
        return {row[0]: row[1] for row in cursor.fetchall()}

    @staticmethod
    def _read_only(actor_id: UUID, other_id: UUID, other_state: str) -> bool:
        """D9: whether a conversation the rule serves has a cause, which it serves read-only."""
        return bool(_causes(actor_id, other_id, other_state))

    def _list(
        self, cursor: Any, probe: TransactionProbe | None, session_id: UUID
    ) -> tuple[ConversationEntry, ...]:
        """The adapter's list, bounded before it locks (D8), each entry marked (D9) and, since
        AC3-A, each a ``ListedMatch``: with its match's version and time, and the other member's
        name."""
        session_account = (
            AccountSession.objects.filter(pk=session_id)
            .values_list("account_id", flat=True)
            .first()
        )
        if session_account is None:
            raise _Refused(chat.SESSION_MISSING)
        me: UUID = session_account
        matches = self.candidates(cursor, me)
        accounts = _lock_many(
            cursor,
            _ACCOUNTS,
            sorted({me} | {a for _, low, high in matches for a in (low, high)}),
            ("state", "session_epoch"),
        )
        _signal(probe, "after_first_lock")
        locked_matches = _lock_many(
            cursor,
            _MATCHES,
            sorted(match_id for match_id, _, _ in matches),
            # AC3's D2: the version and the time come with the locked row.
            ("state", "account_low_id", "account_high_id", "version", "created_at"),
        )
        locked_account, session_state, session_epoch, expires_at = _lock_shared(
            _SESSIONS, session_id, ("account_id", "state", "epoch", "expires_at"), cursor
        )
        # D5: the setting's pointer, after the row locks (SV2's D19 order).
        history = _history(cursor)
        _signal(probe, "after_locks")
        now = _clock(cursor)
        # The session's checks, as the adapter's list makes them.
        if locked_account != me:
            raise _Refused(chat.SESSION_CHANGED)
        if me not in accounts:
            raise _Refused(chat.ACCOUNT_MISSING)
        my_state, my_epoch = accounts[me]
        if my_state != "active":
            raise _Refused(chat.ACCOUNT_NOT_ACTIVE)
        if session_state != "valid":
            raise _Refused(chat.SESSION_NOT_VALID)
        if expires_at <= now:
            raise _Refused(chat.SESSION_EXPIRED)
        if session_epoch != my_epoch:
            raise _Refused(chat.SESSION_EPOCH_STALE)
        served: list[tuple[ConversationEntry, bool, UUID, int, datetime]] = []
        for match_id, low_id, high_id in matches:
            locked = locked_matches.get(match_id)
            other_id = high_id if me == low_id else low_id
            if locked is None or other_id not in accounts:
                continue
            state, locked_low, locked_high, version, matched_at = locked
            if state != "active" or (locked_low, locked_high) != (low_id, high_id):
                continue
            other_state = str(accounts[other_id][0])
            if other_state not in READABLE_OTHER_STATES or _blocked(me, other_id):
                continue
            try:
                causes = _causes(me, other_id, other_state)
            except _Refused:
                continue
            if not readable(causes, history):
                continue
            binding_id = (
                ChatBinding.objects.filter(match_id=match_id).values_list("id", flat=True).first()
            )
            entry = self._entry(cursor, match_id, me, binding_id)
            served.append((entry, bool(causes), other_id, version, matched_at))
        # AC3's D2: who each of them is, in one statement, under the account locks held above.
        named = self.names(cursor, sorted({other_id for _, _, other_id, _, _ in served}))
        entries: list[ListedMatch] = []
        for entry, read_only, other_id, version, matched_at in served:
            name = named.get(other_id)
            if not pf.text_ok(name, NAME_LIMIT):
                # No usable name: the entry cannot be made, and leaves its place empty.
                continue
            entries.append(
                ListedMatch(
                    entry.match_id,
                    entry.unread,
                    entry.latest,
                    read_only,
                    int(version),
                    matched_at,
                    str(name),
                )
            )
        # AC3's D2, as ``CANDIDATES`` ranks them: the latest activity or, where nobody has
        # written, the match's own time; the match ID decides a tie. Newest first.
        entries.sort(key=activity, reverse=True)
        return tuple(entries[:LIST_LIMIT])

    def _move(
        self, cursor: Any, probe: TransactionProbe | None, command: ReadCursorCommand
    ) -> tuple[bool, ConversationEntry]:
        """The adapter's read-cursor command, its answer marked (D9) in the same transaction."""
        moved, entry = super()._move(cursor, probe, command)
        actor_id: UUID = (
            AccountSession.objects.filter(pk=command.session_id)
            .values_list("account_id", flat=True)
            .get()
        )
        low_id, high_id = (
            Match.objects.filter(pk=command.match_id)
            .values_list("account_low_id", "account_high_id")
            .get()
        )
        other_id: UUID = high_id if actor_id == low_id else low_id
        # The other account's row, which the rule locked ``FOR SHARE`` in this transaction, so
        # no writer has changed it since.
        read_only = self._read_only(actor_id, other_id, _state_of(cursor, other_id))
        return moved, ServedEntry(entry.match_id, entry.unread, entry.latest, read_only)


def activity(entry: ListedMatch) -> tuple[datetime, UUID]:
    """What the list is ordered by (AC3's D2): the latest message's time or, where there is
    none, the match's own; then the match's ID."""
    return (entry.latest.at if entry.latest is not None else entry.matched_at, entry.match_id)


class NotJudged(TypeError):
    """An entry the read rule has not judged was asked for its mark (A2R-10). A programming
    error, never a member's refusal: its message names no value."""

    def __init__(self) -> None:
        super().__init__("entry_not_judged")


def is_read_only(entry: ConversationEntry) -> bool:
    """Whether a served entry is read-only. An entry of the adapter's own, which no read here
    judged, has no mark, and is refused (A2R-10): answering "no" for it would serve a read-only
    conversation ``open``."""
    if not isinstance(entry, ServedEntry) or not isinstance(entry.read_only, bool):
        raise NotJudged()
    return entry.read_only


def marked(entries: Sequence[ConversationEntry]) -> list[tuple[ConversationEntry, bool]]:
    return [(entry, is_read_only(entry)) for entry in entries]


def listed(entries: Sequence[ConversationEntry]) -> list[ListedMatch]:
    """The list's entries as the matches they are (AC3's D2). One that the list did not make, with
    its name, its version and its time, is refused as an unjudged one is: nothing stands in for
    what it lacks."""
    found: list[ListedMatch] = []
    for entry in entries:
        if not isinstance(entry, ListedMatch):
            raise NotJudged()
        is_read_only(entry)
        found.append(entry)
    return found
