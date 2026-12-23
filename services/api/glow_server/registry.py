"""The worker's dispatch table (SV5 D12). No default consumer, even for a familiar name."""

from __future__ import annotations

from collections.abc import Iterable

from django.db.models import Q

from glow_chat import events as chat
from glow_notifications.delivery import TYPES
from glow_profiles import events as profiles

Event = tuple[str, str]
CHAT = chat.CHAT_SCHEMA_VERSION
PROFILE = profiles.SCHEMA_VERSION
# A new writer needs an explicit decision, including for an event with no effect.
CLAIMS: tuple[tuple[str, Event], ...] = (
    *(("chat", (CHAT, kind)) for kind in chat.DELIVERED),
    *(("push", key) for key in sorted(TYPES)),
    ("review", (PROFILE, profiles.MEDIA_UPLOADED)),
    ("check", (PROFILE, profiles.MEDIA_IN_REVIEW)),
    ("purge", (PROFILE, profiles.MEDIA_REMOVAL_REQUESTED)),
    ("policy", (PROFILE, profiles.POLICY_PUBLISHED)),
    ("chart_pending_c2", (PROFILE, profiles.BIRTH_INPUT_SUBMITTED)),
    *(
        ("settle", (CHAT, kind))
        for kind in (
            chat.BLOCK_CHANGED,
            chat.PROFILE_PAUSED,
            chat.PROFILE_RESUMED,
            chat.PROFILE_RESTRICTED,
            chat.CONSENT_ACCEPTED,
            chat.CONSENT_WITHDRAWN,
        )
    ),
    *(
        ("settle", (PROFILE, kind))
        for kind in (
            profiles.PROFILE_EDITED,
            profiles.PROFILE_COMPLETED,
            profiles.PROFILE_DEMOTED,
            profiles.PROFILE_FIELD_CHANGED,
            profiles.PREFERENCES_CHANGED,
            profiles.AREA_CHANGED,
            profiles.SENSITIVE_CONSENT_ACCEPTED,
            profiles.SENSITIVE_CONSENT_WITHDRAWN,
            profiles.AGE_STATE_CHANGED,
            profiles.BIRTH_INPUT_INVALIDATED,
            profiles.IDENTITY_VERIFICATION_CHANGED,
            profiles.MEDIA_UPLOAD_GRANTED,
            profiles.MEDIA_APPROVED,
            profiles.MEDIA_REJECTED,
            profiles.MEDIA_REORDERED,
            profiles.MEDIA_PURGED,
            profiles.MEDIA_RESTRICTED,
        )
    ),
)


def register(claims: Iterable[tuple[str, Event]]) -> dict[Event, str]:
    owners = {}
    for owner, key in claims:
        if key in owners:
            raise ValueError("duplicate_owner")
        owners[key] = owner
    return owners


OWNERS = register(CLAIMS)


def selected(lane: str | None = None) -> Q:
    """An absent lane selects nothing. Never use an empty Q as a fallback."""
    predicate = Q(pk__in=[])
    for (schema, kind), owner in OWNERS.items():
        if lane is None or owner == lane:
            predicate |= Q(schema_version=schema, event_type=kind)
    return predicate
