"""The retention sweeps: four tables that would otherwise only grow (the SV5 brief's D10; DM-107's
AT8b). ``run_retention`` runs each once; one management command runs it (``retention_sweeps``), and
the worker runs it on a schedule.

Each step is one statement and one transaction of its own, on a connection asked for first, and
removes at most ``ROWS_PER_STEP`` primary rows plus their ledger rows, the oldest first:

1. **Request keys** (``IdempotencyRecord``) past ``expires_at``. An expired key is already treated
   as a new one, and removed, when it is used again (``glow_profiles.idempotency.decide``). Nothing
   refers to the row.
2. **Django's sessions** past ``expire_date``, which Django already refuses to load. allauth's
   ``UserSession`` names one by its key, with no foreign key; allauth removes its own row when it
   next finds the session gone. ``AccountSession`` names the ``UserSession``, and its own expiry is
   the notification sweep's.
3. **The shared cache's rows** past ``expires``, which Django already reads as absent. Nothing
   refers to one. **One exception, stated:** Django writes a key in two statements, a read and then
   an update, so a count begun at the moment its key's expired row is removed is not kept, and that
   attempt is not counted. Django's own removal of an expired row does the same.
4. **Settled events,** ``delivered`` ``EVENT_RETENTION`` ago, each with its notification ledger
   rows, which are the only rows that refer to one by a foreign key.

**What is never removed.**

- **``message_submitted``** (``KEPT``): chat's history, list, unread count and read cursor take each
  message's order and time from its event, so removing one would drop the message.
- **An event in any other state,** ``dead_letter`` above all, which reconciliation reads.
- **A type this module does not name.** ``REMOVED`` and ``KEPT`` together are a closed list, written
  out here and not worked out from the slices' own names. A type in neither is kept, and counted
  (``events_unlisted``): keeping a row too long can be put right, and removing one that something
  reads cannot. A test fails until a new type is put in one of the two.

**What a run that stops half way leaves:** each step commits whole or not at all, so a run that ends
between two leaves the later ones as they were, and the next run goes on.

A row another transaction holds is skipped, never waited for, and left for the next run. The report
holds counts only, and nothing here logs or returns a key, a session or an identifier.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import timedelta
from typing import Any

from django.db import DatabaseError, InterfaceError, connection
from django.utils import timezone

from glow_server import diagnostics
from glow_server.connections import TRANSACTION_OPEN, usable_connection

ROWS_PER_STEP = 500
# Provisional: A05 owns retention. The notification ledger's own is the same 30 days.
EVENT_RETENTION = timedelta(days=30)

# Every type the slices write, by schema: once delivered and past ``EVENT_RETENTION``, removed ...
REMOVED: dict[str, tuple[str, ...]] = {
    "glow-chat-1": (
        "identity_created",
        "match_activated",
        "contact_revoked",
        "access_revoked",
        "session_epoch_bumped",
        "block_changed",
        "session_revoked",
        "session_expired",
        "profile_paused",
        "profile_resumed",
        "profile_restricted",
        "consent_accepted",
        "consent_withdrawn",
    ),
    "glow-profiles-1": (
        "policy_published",
        "profile_edited",
        "profile_completed",
        "profile_demoted",
        "profile_field_changed",
        "preferences_changed",
        "area_changed",
        "sensitive_consent_accepted",
        "sensitive_consent_withdrawn",
        "age_state_changed",
        "birth_input_submitted",
        "birth_input_invalidated",
        "identity_verification_changed",
        "media_upload_granted",
        "media_uploaded",
        "media_in_review",
        "media_approved",
        "media_rejected",
        "media_reordered",
        "media_removal_requested",
        "media_purged",
        "media_restricted",
    ),
    "glow-notifications-1": ("notify_match", "notify_message"),
}
# ... or never.
KEPT: dict[str, tuple[str, ...]] = {"glow-chat-1": ("message_submitted",)}

# Each statement skips a row another transaction holds, and judges the others as they now are. The
# rows are chosen in a ``WITH`` query, which PostgreSQL runs once: a sub-query with a ``LIMIT`` and
# a lock can be run again by some plans, and would then take more than the bound.
REQUEST_KEYS = (
    "WITH expired AS (SELECT id FROM glow_persistence_idempotencyrecord WHERE expires_at <= now()"
    " ORDER BY expires_at, id LIMIT %s FOR NO KEY UPDATE SKIP LOCKED)"
    " DELETE FROM glow_persistence_idempotencyrecord WHERE id IN (SELECT id FROM expired)"
)
# Django's own comparisons, by the application's clock, as Django writes both times.
SESSIONS = (
    "WITH expired AS (SELECT session_key FROM django_session WHERE expire_date < %s"
    " ORDER BY expire_date, session_key LIMIT %s FOR NO KEY UPDATE SKIP LOCKED)"
    " DELETE FROM django_session WHERE session_key IN (SELECT session_key FROM expired)"
)
CACHE_ROWS = (
    "WITH expired AS (SELECT cache_key FROM glow_server_cache WHERE expires < %s"
    " ORDER BY expires, cache_key LIMIT %s FOR NO KEY UPDATE SKIP LOCKED)"
    " DELETE FROM glow_server_cache WHERE cache_key IN (SELECT cache_key FROM expired)"
)
# One statement, so an event and its ledger rows go together. A listed type is ``schema/type``.
EVENTS = (
    "WITH settled AS (SELECT e.id FROM glow_persistence_outboxevent e"
    " WHERE e.state = 'delivered' AND e.delivered_at <= now() - %s"
    " AND e.schema_version || '/' || e.event_type = ANY(%s)"
    " ORDER BY e.delivered_at, e.id LIMIT %s FOR NO KEY UPDATE OF e SKIP LOCKED),"
    " entries AS (DELETE FROM glow_persistence_notificationledgerentry"
    " WHERE event_id IN (SELECT id FROM settled) RETURNING id),"
    " events AS (DELETE FROM glow_persistence_outboxevent"
    " WHERE id IN (SELECT id FROM settled) RETURNING id)"
    " SELECT (SELECT count(*) FROM events), (SELECT count(*) FROM entries)"
)
UNLISTED = (
    "SELECT count(*) FROM glow_persistence_outboxevent e"
    " WHERE e.state = 'delivered' AND e.delivered_at <= now() - %s"
    " AND e.schema_version || '/' || e.event_type <> ALL(%s)"
)


@dataclass(frozen=True)
class RetentionReport:
    """What one run did, as counts only."""

    request_keys_removed: int = 0
    sessions_removed: int = 0
    cache_rows_removed: int = 0
    events_removed: int = 0
    ledger_rows_removed: int = 0
    # Delivered past ``EVENT_RETENTION``, of a type neither removed nor kept by name: kept.
    events_unlisted: int = 0
    # A step whose statement failed: what it removed, if anything, is not known. The next run
    # goes on from whatever it left.
    steps_unknown: int = 0


def _listed(*lists: dict[str, tuple[str, ...]]) -> list[str]:
    """Each listed type as the statements name it, ``schema/type``."""
    return [
        f"{schema}/{name}" for types in lists for schema, names in types.items() for name in names
    ]


def _removed(statement: str, parameters: list[Any]) -> int:
    with connection.cursor() as cursor:
        cursor.execute(statement, parameters)
        return int(cursor.rowcount)


def _request_keys() -> dict[str, int]:
    return {"request_keys_removed": _removed(REQUEST_KEYS, [ROWS_PER_STEP])}


def _sessions() -> dict[str, int]:
    return {"sessions_removed": _removed(SESSIONS, [timezone.now(), ROWS_PER_STEP])}


def _cache_rows() -> dict[str, int]:
    return {"cache_rows_removed": _removed(CACHE_ROWS, [timezone.now(), ROWS_PER_STEP])}


def _events() -> dict[str, int]:
    with connection.cursor() as cursor:
        cursor.execute(EVENTS, [EVENT_RETENTION, _listed(REMOVED), ROWS_PER_STEP])
        events, entries = cursor.fetchone()
    return {"events_removed": int(events), "ledger_rows_removed": int(entries)}


def _unlisted() -> dict[str, int]:
    with connection.cursor() as cursor:
        cursor.execute(UNLISTED, [EVENT_RETENTION, _listed(REMOVED, KEPT)])
        return {"events_unlisted": int(cursor.fetchone()[0])}


STEPS: tuple[Callable[[], dict[str, int]], ...] = (
    _request_keys,
    _sessions,
    _cache_rows,
    _events,
    _unlisted,
)


def run_retention(*, stopping: Callable[[], bool] | None = None) -> RetentionReport:
    """Every step, in order, each on a usable connection. One that fails is counted and the others
    still run. Refused inside a caller's transaction (``transaction_open``)."""
    if connection.in_atomic_block or not connection.get_autocommit():
        raise RuntimeError(TRANSACTION_OPEN)
    counts: dict[str, int] = {}
    unknown = 0
    names = ("keys", "sessions", "cache", "events", "registry")
    for name, step in zip(names, STEPS, strict=True):
        if stopping is not None and stopping():
            break
        try:
            usable_connection()
            counts.update(step())
        except (DatabaseError, InterfaceError):
            diagnostics.warning("step_failed", lane=name)
            unknown += 1
    if counts.get("events_unlisted"):
        diagnostics.warning("unlisted", lane="registry")
    return RetentionReport(**counts, steps_unknown=unknown)
