"""The sweeps (SV4 B2; its brief's D24 and D25, with DM-101's AM11; the fourth step and the
connections as SV5 B has them, its brief's D9 and D10), one sealed entry point, ``run_sweeps``,
which one management command runs (``notification_sweeps``). Sealed until integration: the served
runtime installs no ``glow_notifications`` and so lists no command of it, and imports none of this.
The worker schedules the same steps. It reaches the token store only through B1's factory hook
(``glow_notifications.providers``) and refuses without it (``provider_unavailable``). Each step is
its own short transactions, bounded per run (``ROWS_PER_STEP``), in D24's order:

1. **Expired sessions** (SV1's limit; F-9): each ``AccountSession`` still ``valid`` past its
   ``expires_at``, found by ``expires_at`` and never through the actor (once allauth purges a
   ``UserSession``, the actor refuses before its expiry check), ordered by ``expires_at`` and id, is
   marked by ``glow_chat``'s ``expire_session`` as it is, through SV1's ``expire_found`` (its D6:
   "marks an expired ``AccountSession`` when it is found"), which writes ``session_expired``, whose
   ``logout`` the deliverer then runs. ``expires_at`` is written only by ``open_session``, so the
   unlocked selection is stable.
2. **Inert registrations** (D23's suspension and deletion, which move only the epoch): each
   ``active`` registration whose session is not current (revoked, expired, past its expiry, at a
   stale epoch, or of an account not ``active``) is revoked as ``logout`` under the device commands'
   locks (``glow_notifications.logout``: the account row, then the registration), judged again on
   the rows as locked, and its token discarded after the commit.
3. **The ledger's retention** (D25): each ledger row whose event was settled (``delivered`` or
   ``dead_letter``) ``LEDGER_RETENTION`` ago is removed, measured from the event's ``updated_at``,
   which its settling save writes last (the application's clock) and nothing changes after. A
   settled event is never delivered again, so a removed row cannot cause a repeat.
4. **The pending discards' retry** (the SV5 brief's D9; DM-106's form (i), in place of D24's delete
   and rewrite). The sweep takes a pending discard only once its ``updated_at`` is older than
   ``DISCARD_AGE``, longer than any command's run, oldest first, in three steps. **First,** in one
   committed statement, the row's key is changed and its ``updated_at`` stamped (the application's
   clock, as the ORM writes it); if that changed no row, a save consumed it first or another
   discard took it, and the sweep goes on to the next. **Next,** it reads the registrations, taking
   no lock; if one holds the reference (a failed re-read's handle), it deletes the row and discards
   nothing, so the holder keeps its token and its later retire succeeds. **Last,** it calls the
   store, and then deletes the row.

   **The reference is in a row at every step.** A command saves its reference only by deleting the
   row by the key it wrote (``persistence._consume_handle``), so after the first step that save is
   refused, and nothing is ever written again. A failure at any step, the process's own end
   included, leaves the row for a later run, and a second discard changes nothing (the store's
   port). **A row that fails waits its turn again:** its new ``updated_at`` puts it behind the
   others, so rows the store keeps refusing never keep the rest from theirs. One whose key change
   failed with no effect keeps its place. The first step's
   statement and the row's delete can each fail with their effect unknown, since a commit can take
   effect with its answer lost; the sweep counts that as unknown, and either way the reference is
   in a row, or already discarded. The sweep writes no non-null ``token_secret_ref``.

**A usable connection** (D10; ``glow_server.connections``). Django replaces a dead connection only
when a rollback on it fails, or at a request's start and end, and a sweep has no request. So each
step, each row of the two steps that call the store, and what follows the store's answer start by
asking the connection itself. An unavailable step leaves the later steps their turn. An identity
mismatch ends the run immediately.

Nothing here logs or returns a token, a reference or an installation; the report holds counts only.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
from functools import partial
from typing import Any
from uuid import UUID, uuid4

from django.db import DatabaseError, InterfaceError, connection
from django.db.models.functions import Now
from django.utils import timezone

from glow_domain import notifications as n
from glow_identity.revocation import RevocationError, expire_found
from glow_notifications import logout, providers
from glow_notifications.delivery import ProviderUnavailable, run_transaction
from glow_persistence.models import (
    AccountSession,
    DeviceRegistration,
    NotificationLedgerEntry,
    PendingTokenDiscard,
)
from glow_profiles.tx import Tx, clock, signal
from glow_server import diagnostics as logger
from glow_server.connections import usable_connection
from glow_server.identity import ForeignDatabase

# The prompt's additions, provisional for SV5: at most this many rows per step per run; and a
# pending discard is taken only once it is older than this, longer than any command's run (the
# served runtime's worker timeout is 10 seconds, the chat lease 30).
ROWS_PER_STEP = 500
DISCARD_AGE = timedelta(minutes=15)
# SV4's D25 (DM-101's AM12): a ledger row is removed this long after its event was settled
# (delivered or dead-lettered). Provisional: A05 owns retention, beside SV2's 24 hours for the
# request keys. A settled event is never delivered again, so a removed row cannot cause a repeat.
LEDGER_RETENTION = timedelta(days=30)

# Step 2's candidates, read with no lock: every active registration whose session is not current.
INERT = (
    "SELECT r.id, r.account_id FROM glow_persistence_deviceregistration r"
    " JOIN glow_persistence_accountsession s ON s.id = r.session_id"
    " JOIN glow_persistence_appaccount a ON a.id = r.account_id"
    " WHERE r.state = %s AND (s.state <> %s OR s.expires_at <= clock_timestamp()"
    " OR s.epoch <> a.session_epoch OR a.state <> %s)"
    " ORDER BY r.id LIMIT %s"
)
SESSION = (
    "SELECT account_id, state, epoch, expires_at FROM glow_persistence_accountsession WHERE id = %s"
)


@dataclass(frozen=True)
class SweepReport:
    """What one run did, as counts only."""

    # Marked also counts a session found already marked. Failed, here and for the registrations,
    # also counts one whose commit may have taken effect with its answer lost.
    sessions_marked: int = 0
    sessions_failed: int = 0
    registrations_revoked: int = 0
    registrations_failed: int = 0
    ledger_removed: int = 0
    # The pending discards, each count only what the sweep knows. Taken: its row's key changed.
    # Gone: no row had the key, so a save or another discard took it. Each one taken is then held
    # (a registration holds the reference: nothing discarded), discarded (the store answered) or
    # waiting (the read of the registrations or the store failed: the row waits for a later run).
    discards_taken: int = 0
    discards_gone: int = 0
    discards_held: int = 0
    discarded: int = 0
    discards_waiting: int = 0
    # A statement of the sweep's own on a row, its key's change or its delete, that failed, so that
    # whether it took effect is not known.
    discards_unknown: int = 0
    # Found, and not reached: no connection could be had. Each row is as it was.
    discards_unreached: int = 0
    steps_unknown: int = 0


def run_sweeps(*, stopping: Callable[[], bool] | None = None) -> SweepReport:
    """Run each bounded step independently. A failed step contributes no claimed removals."""
    tokens = providers.token_store()
    if tokens is None:
        raise ProviderUnavailable()
    if connection.in_atomic_block or not connection.get_autocommit():
        raise RuntimeError("transaction_open")
    counts: dict[str, int] = {}
    unknown = 0
    for step in ("expiry", "devices", "ledger", "discard"):
        if stopping is not None and stopping():
            break
        try:
            usable_connection()
            if step == "expiry":
                counts["sessions_marked"], counts["sessions_failed"] = _expired_sessions()
            elif step == "devices":
                counts["registrations_revoked"], counts["registrations_failed"] = (
                    _inert_registrations(tokens)
                )
            elif step == "ledger":
                counts["ledger_removed"] = _retention()
            else:
                counts.update(_pending_discards(tokens))
        except ForeignDatabase:
            raise
        except Exception:  # No exception detail, and no failure can starve the last step.
            unknown += 1
            logger.warning("step_failed", lane=step)
    return SweepReport(**counts, steps_unknown=unknown)


# -- 1. expired sessions ---------------------------------------------------------------------------


def _expired_sessions() -> tuple[int, int]:
    """Each session still ``valid`` past its ``expires_at``, by ``expires_at`` and id, never through
    the actor, marked by ``expire_session`` (through SV1's ``expire_found``)."""
    found = list(
        AccountSession.objects.filter(state="valid", expires_at__lte=Now())
        .order_by("expires_at", "id")
        .values_list("id", flat=True)[:ROWS_PER_STEP]
    )
    marked = failed = 0
    for session_id in found:
        try:
            expire_found(UUID(str(session_id)))
        except RevocationError as error:
            if str(error) == "error:ForeignDatabase":  # no row's failure: it ends the run
                raise ForeignDatabase() from None
            logger.warning("session_failed", lane="expiry")
            failed += 1
            continue
        marked += 1
    return marked, failed


# -- 2. inert registrations ----------------------------------------------------------------------


def _inert(
    row: logout.Row, account: logout.Account, session: tuple[Any, ...] | None, now: datetime
) -> bool:
    """Whether the registration's session is not current, on the rows as locked."""
    if session is None or account.state != "active":
        return True
    session_account, state, epoch, expires_at = session
    return (
        UUID(str(session_account)) != row.account_id
        or state != "valid"
        or expires_at <= now
        or int(epoch) != account.session_epoch
    )


def _revoke_inert(tx: Tx, registration_id: UUID, account_id: UUID) -> tuple[str, ...]:
    """One inert registration, in its own transaction: its account row first (held in any state),
    then the registration, judged again on the rows as locked, with the time read after them."""
    account = logout.lock_account_held(tx, account_id)
    if account is None:
        return ()
    rows = logout.lock_registrations(tx, [registration_id])
    signal(tx.probe, "after_locks")
    now = clock(tx)
    sessions: dict[UUID, tuple[Any, ...] | None] = {}
    for row in rows:
        tx.cursor.execute(SESSION, [row.session_id])
        found = tx.cursor.fetchone()
        sessions[row.id] = None if found is None else tuple(found)
    return logout.revoke(
        rows,
        lambda row: (
            row.account_id == account_id and _inert(row, account, sessions.get(row.id), now)
        ),
    )


def _discard_retired(tokens: n.TokenStore, references: tuple[str, ...]) -> None:
    """After the commit, as ``persistence.discard_after_commit``: each retired token discarded, and
    then its pending row removed, on a connection asked for after the store's answer. A failure
    leaves the row waiting for step 4."""
    for value in references:
        try:
            usable_connection()  # asked before each further call (DM-114)
            tokens.discard(n.TokenReference(value))
        except ForeignDatabase:
            raise
        except Exception:  # noqa: BLE001 - whatever the store raised; never the reference
            logger.warning("discard_failed", lane="devices")
            continue
        try:
            usable_connection()
            PendingTokenDiscard.objects.filter(token_secret_ref=value).delete()
        except (DatabaseError, InterfaceError):
            logger.warning("discard_unknown", lane="devices")


def _inert_registrations(tokens: n.TokenStore) -> tuple[int, int]:
    with connection.cursor() as cursor:
        cursor.execute(INERT, ["active", "valid", "active", ROWS_PER_STEP])
        found = [(UUID(str(row[0])), UUID(str(row[1]))) for row in cursor.fetchall()]
    revoked = failed = 0
    for registration_id, account_id in found:
        usable_connection()
        outcome, _, retired = run_transaction(
            partial(_revoke_inert, registration_id=registration_id, account_id=account_id), None
        )
        if outcome != "ok" or retired is None:
            logger.warning("registration_failed", lane="devices")
            failed += 1
            continue
        _discard_retired(tokens, retired)
        revoked += len(retired)
    return revoked, failed


# -- 3. the ledger's retention (D25) ---------------------------------------------------------------


def _retention() -> int:
    cutoff = timezone.now() - LEDGER_RETENTION
    settled = {"event__state__in": ("delivered", "dead_letter"), "event__updated_at__lte": cutoff}
    ids = list(
        NotificationLedgerEntry.objects.filter(**settled)
        .order_by("event__updated_at", "id")
        .values_list("id", flat=True)[:ROWS_PER_STEP]
    )
    if not ids:
        return 0
    removed, _ = NotificationLedgerEntry.objects.filter(pk__in=ids, **settled).delete()
    return int(removed)


# -- 4. the pending discards' retry (the SV5 brief's D9) ------------------------------------------


def _pending_discards(tokens: n.TokenStore) -> dict[str, int]:
    cutoff = timezone.now() - DISCARD_AGE
    found = list(
        PendingTokenDiscard.objects.filter(updated_at__lte=cutoff)
        .order_by("updated_at", "id")
        .values_list("id", "token_secret_ref")[:ROWS_PER_STEP]
    )
    counts = dict.fromkeys(
        (
            "discards_taken",
            "discards_gone",
            "discards_held",
            "discarded",
            "discards_waiting",
            "discards_unknown",
            "discards_unreached",
        ),
        0,
    )
    for index, (key, value) in enumerate(found):
        try:
            usable_connection()
        except (DatabaseError, InterfaceError):
            logger.warning("unreached", lane="discard")
            counts["discards_unreached"] = len(found) - index
            break
        # First: the row's key changed and its time stamped, in one statement of its own, which
        # takes no account, session or registration lock and commits as it ends. If it fails, the
        # row holds the reference under one key or the other.
        taken = uuid4()
        try:
            changed = PendingTokenDiscard.objects.filter(pk=key).update(
                id=taken, updated_at=timezone.now()
            )
        except (DatabaseError, InterfaceError):
            logger.warning("discard_unknown", lane="discard")
            counts["discards_unknown"] += 1
            continue
        if changed != 1:
            # A save consumed it first, or another discard took it.
            counts["discards_gone"] += 1
            continue
        counts["discards_taken"] += 1
        # Next: the registrations, read with no lock. A failed read cannot tell, so nothing is
        # discarded.
        try:
            held = DeviceRegistration.objects.filter(token_secret_ref=value).exists()
        except (DatabaseError, InterfaceError):
            logger.warning("discard_waiting", lane="discard")
            counts["discards_waiting"] += 1
            continue
        # Last: the store, unless a registration holds the reference, which keeps its token.
        if held:
            counts["discards_held"] += 1
        else:
            try:
                tokens.discard(n.TokenReference(str(value)))
            except Exception:  # noqa: BLE001 - whatever the store raised is a failed discard
                logger.warning("discard_failed", lane="discard")
                counts["discards_waiting"] += 1
                continue
            counts["discarded"] += 1
        # Then the row, by the key the sweep gave it, on a connection asked for after the store's
        # answer. If this fails, a later run discards again, which changes nothing.
        try:
            usable_connection()
            PendingTokenDiscard.objects.filter(pk=taken).delete()
        except (DatabaseError, InterfaceError):
            logger.warning("discard_unknown", lane="discard")
            counts["discards_unknown"] += 1
    return counts
