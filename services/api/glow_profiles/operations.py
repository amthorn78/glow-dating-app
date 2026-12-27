"""The member's domain operations (the SV2 brief's D3 to D9, D11 and D17).

Each command is one transaction (``tx.run``) that:

1. locks the actor's account row ``FOR NO KEY UPDATE`` first (DM-13 4.1; DM-61), then the
   settings it reads, under their pointers' ``FOR SHARE`` locks, then its own rows ``FOR UPDATE``.
   The two that take a birth date lock their own rows before the settings, which they read only
   once the date is judged (SV2-L's D1);
2. reads the time from ``clock_timestamp()`` after the locks;
3. authorizes, then deduplicates (P06.DB 5.4): the same key with the same intent replays its
   receipt with a current projection, and with another intent is ``idempotency_conflict``;
4. checks the expected version, then the request against the current settings, then writes, bumps
   the account's counters, emits its outbox events and stores its keyed idempotency record (D17).
   A change of gender, orientation, relationship status or the birth details is held to its limit
   between the checks and the first write (``change_limits``; OD-64, OD-103), and so is a new set
   of discovery priorities (``set_priorities``; SV3-P's D7). What an answer to "looking for" gives a
   member to start with is no change of theirs, and is held to none (``set_field``; SV2-S's D2).

``glow_chat``'s reviewed writers (onboarding consent's accept and withdraw; pause and resume) nest
inside as savepoints; any result of theirs but ``applied`` or ``no_change`` rolls the whole
transaction back (D6, D9). Completion and demotion are SV2's own writers of the profile state the
send check reads, in one place: every writer of a completion requirement ends with D9's shared
recompute (``recompute``; DM-54), so a profile becomes ``visible`` as soon as its last requirement
is met, whoever meets it. A removal the member or staff is entitled to make moves a ``visible``
profile to ``incomplete`` in the same transaction and is never refused; an edit that would leave a
required value empty is refused; a ``paused`` profile stays paused, and resume rechecks
completion (D9).

The member's data never leaves these functions but in the owner's own projections; nothing here
logs a value (a coordinate, a date or time, own words or a field's value).
"""

from __future__ import annotations

from collections.abc import Mapping
from datetime import UTC, date, datetime, time, timedelta
from typing import Any
from uuid import UUID

from django.conf import settings as django_settings
from django.db.models import F
from django.db.models.functions import Now

from glow_chat.contact import OrmContactPersistence
from glow_domain import priorities
from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps
from glow_domain.chat import ONBOARDING_CONSENT_PURPOSE, ContactResult, TransactionProbe
from glow_domain.chat_projections import DATABASE_UNAVAILABLE
from glow_domain.identity import (
    AccountId,
    AdultOutcome,
    AgeAssuranceState,
    AgeTransition,
    adult_outcome,
)
from glow_identity.age import AgeTransitionRefused, OrmAgeAssurance
from glow_persistence.models import (
    AccountAgeState,
    AppAccount,
    Area,
    BirthInput,
    ConsentDecision,
    DiscoveryPriority,
    EngineIdentity,
    IdempotencyRecord,
    Preferences,
    PreferenceSetEntry,
    Profile,
    ProfileFieldChoice,
)
from glow_profiles import (
    areas,
    change_limits,
    contract,
    events,
    idempotency,
    media,
    recompute,
    requirements,
    settings_store,
)
from glow_profiles import catalog as catalogs
from glow_profiles.tx import (
    FORBIDDEN,
    INVALID_REQUEST,
    NOT_FOUND,
    PROVIDER_UNAVAILABLE,
    RATE_LIMITED,
    STALE_VERSION,
    STATE_CONFLICT,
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

SENSITIVE_PURPOSE = "sensitive_profile"
EDITABLE = ("incomplete", "visible", "paused")
# D6: the operations whose stored records carry orientation, relationship status or their sets;
# the sensitive-fields consent's withdrawal deletes them.
SENSITIVE_OPERATIONS = (
    f"profile_field.{pf.ORIENTATION}",
    f"profile_field.{pf.RELATIONSHIP_STATUS}",
    "preferences",
)


def chat() -> OrmContactPersistence:
    """``glow_chat``'s reviewed writers; the provider's name is the identity fragment's."""
    return OrmContactPersistence(provider=django_settings.GLOW_IDENTITY_CHAT_PROVIDER)


def _chat_checked(result: ContactResult) -> ContactResult:
    """D6, D9: a nested writer's result other than ``applied`` or ``no_change`` is a refusal of
    the whole transaction; a timeout, a lost connection or a deadlock is a retryable one, as in
    the slice's own statements (DM-112)."""
    if result.outcome in ("applied", "no_change"):
        return result
    if result.outcome == "refused":
        code = NOT_FOUND if result.reason.endswith("_missing") else STATE_CONFLICT
        raise Refused(code, f"chat:{result.reason}")
    if result.outcome == "deadlock" or (
        result.outcome == "error" and result.reason in DATABASE_UNAVAILABLE
    ):
        raise Refused(PROVIDER_UNAVAILABLE, f"chat_{result.outcome}:{result.reason}")
    raise Refused(STATE_CONFLICT, f"chat_{result.outcome}:{result.reason}")


def _bump_eligibility(account_id: UUID) -> None:
    AppAccount.objects.filter(pk=account_id).update(
        eligibility_version=F("eligibility_version") + 1, version=F("version") + 1, updated_at=Now()
    )


def _bump_preferences(account_id: UUID) -> None:
    AppAccount.objects.filter(pk=account_id).update(
        preferences_version=F("preferences_version") + 1, version=F("version") + 1, updated_at=Now()
    )


def _sensitive_accepted(account_id: UUID, current_policy_version: str) -> bool:
    """D6 (DM-55): a sensitive save needs the sensitive-fields consent accepted at its current
    version, which the caller read under its policy pointer's lock with the save's other settings
    (F02: "old consent version rejected"). Its purpose alone is read (D6)."""
    latest = requirements.latest_decision(account_id, SENSITIVE_PURPOSE)
    return (
        latest is not None
        and latest.state == "accepted"
        and latest.policy_version == current_policy_version
    )


def _catalog_and_sensitive_consent(
    tx: Tx, *more: str
) -> tuple[catalogs.Catalog, str, dict[str, settings_store.Setting]]:
    """The catalog's settings and the sensitive-fields consent's current version, in one
    ``read_shared`` call: every pointer ``FOR SHARE``, after the account row lock, in name order
    (the settings store's rule; ``consent.sensitive_profile`` sorts before every ``profile.*``).
    Whatever else the writer reads in its transaction is taken in this call too (``more``), such as
    ``consent.onboarding`` for a writer that ends with D9's recompute, whose own read of it is then
    already held (D19)."""
    found = settings_store.read_shared(tx, [*ps.CATALOG_SETTINGS, ps.SENSITIVE_CONSENT, *more])
    catalog = catalogs.build({name: found[name] for name in ps.CATALOG_SETTINGS})
    return catalog, found[ps.SENSITIVE_CONSENT].policy_version, found


def _profile(account_id: UUID) -> Any:
    return Profile.objects.select_for_update().filter(account_id=account_id).first()


def _own_profile(profile: Any) -> dict[str, Any]:
    """``OwnProfile`` with the owner's approved photos, in their order (SV2 Stage B)."""
    return contract.own_profile(profile, media.approved_ids(profile.account_id))


def _key(intent: dict[str, Any]) -> str:
    return str(intent["meta"]["idempotency_key"])


def _expected(intent: dict[str, Any]) -> int:
    return int(intent["meta"]["expected_version"])


def _step_preferences(
    tx: Tx, account_id: UUID, preferences: Any, now: datetime, columns: list[str]
) -> None:
    """One step of the preferences, for whatever of them one save changed: their version, the
    account's ``preferences_version`` and ``preferences_changed``. ``columns`` names what else of
    the row it changed."""
    preferences.version += 1
    preferences.save(update_fields=[*columns, "version", "updated_at"])
    _bump_preferences(account_id)
    events.emit(
        tx,
        events.PREFERENCES_CHANGED,
        aggregate_id=preferences.id,
        aggregate_version=int(preferences.version),
        payload_ref=preferences.id,
        now=now,
    )


# -- reads ------------------------------------------------------------------------------------


def _field_rows(account_id: UUID) -> dict[str, Any]:
    return {row.field: row for row in ProfileFieldChoice.objects.filter(account_id=account_id)}


def _sets(account_id: UUID) -> dict[str, list[str]]:
    found: dict[str, list[str]] = {}
    for field, value_id in (
        PreferenceSetEntry.objects.filter(account_id=account_id)
        .order_by("field", "position")
        .values_list("field", "value_id")
    ):
        found.setdefault(field, []).append(value_id)
    return found


def _answers(account_id: UUID) -> list[str]:
    """What the member is looking for, in the order they gave it, or nothing before they said."""
    row = ProfileFieldChoice.objects.filter(account_id=account_id, field=pf.LOOKING_FOR).first()
    return [] if row is None else list(row.value_ids)


def _fields_projection(account_id: UUID, catalog: catalogs.Catalog) -> dict[str, Any]:
    return contract.own_profile_fields(_field_rows(account_id), catalog.lists, catalog.version)


def _onboarding_projection(account_id: UUID, profile: Any, current_label: str) -> dict[str, Any]:
    latest = requirements.latest_decision(account_id, ONBOARDING_CONSENT_PURPOSE)
    needed: list[str] = []
    age = AccountAgeState.objects.filter(account_id=account_id).first()
    if age is None or age.state != "self_declared_adult":
        needed.append("adult_policy")
    if not requirements.onboarding_current(account_id, current_label):
        needed.append("consent")
    if profile is None or profile.state != "visible":
        needed.append("profile")
    return contract.onboarding_eligibility(latest, needed)


def _limits_projection(
    account_id: UUID, catalog: catalogs.Catalog, limits: dict[str, Any], now: datetime
) -> dict[str, Any]:
    """How many changes that count the writers would allow the member now, by the function they ask
    (SV2-L's D4). A save that is no such change passes with 0 left: a set of values that was forced
    on them to replace, the same values again, and birth details for which nothing was worked out
    (``change_limits.ON_THE_DATE_HELD``)."""
    rows = _field_rows(account_id)
    left = {
        field: change_limits.field_left(
            account_id,
            field,
            list(rows[field].value_ids) if field in rows else None,
            catalog.lists[field],
            limits,
            now,
        )
        for field in ps.LIMITED_FIELDS
    }
    age = AccountAgeState.objects.filter(account_id=account_id).first()
    return contract.own_change_limits(left, change_limits.corrections_left(account_id, age, limits))


def _held_priorities(account_id: UUID) -> dict[str, priorities.Priority]:
    """The member's ten, or nothing where they set none (SV3-P's D1)."""
    rows = DiscoveryPriority.objects.filter(account_id=account_id)
    return {
        category: priorities.Priority(importance, level, number_one)
        for category, importance, level, number_one in rows.values_list(
            "category", "importance", "level", "number_one"
        )
    }


def _changes_today(preferences: Any, now: datetime) -> int:
    """How many changes of the priorities count on the UTC day of ``now`` (SV3-P's D7)."""
    return int(preferences.priority_changes) if preferences.priority_day == utc_date(now) else 0


def _priority_changes_left(
    preferences: Any, setting: dict[str, Any], now: datetime
) -> change_limits.Left:
    """What the writer would allow the member now and, with none left, the start of the next UTC
    day."""
    left = int(setting["changes_a_day"]) - _changes_today(preferences, now)
    if left > 0:
        return change_limits.Left(left)
    tomorrow = utc_date(now) + timedelta(days=1)
    return change_limits.Left(0, datetime.combine(tomorrow, time(), tzinfo=UTC))


def _priorities_projection(
    account_id: UUID, preferences: Any, setting: dict[str, Any], now: datetime
) -> dict[str, Any]:
    return contract.own_priorities(
        preferences.version,
        _held_priorities(account_id),
        setting,
        _priority_changes_left(preferences, setting, now),
    )


def _birth_projection(row: Any, account_id: UUID) -> dict[str, Any]:
    mapping = EngineIdentity.objects.filter(account_id=account_id).first()
    return contract.own_birth_input(row, mapping)


def read(account_id: UUID, what: str, object_id: UUID | None = None) -> Result:
    """The owner's reads (D11, D17), in one transaction holding the account row ``FOR SHARE``,
    so each read waits for a writer in flight and reads its result. Another member's object, or
    none, is ``not_found``."""

    def body(tx: Tx) -> Result:
        read_account_shared(tx, account_id)
        profile = Profile.objects.filter(account_id=account_id).first()
        if what == "profile":
            if profile is None or (object_id is not None and profile.id != object_id):
                raise Refused(NOT_FOUND, "profile_missing")
            return Result("read", data=_own_profile(profile))
        if what == "completion":
            onboarding = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT])
            label = onboarding[ps.ONBOARDING_CONSENT].policy_version
            missing = requirements.missing(account_id, profile, label)
            return Result("read", data=contract.own_completion(profile, missing))
        if what == "fields":
            catalog = catalogs.load(tx)
            if profile is None:
                raise Refused(NOT_FOUND, "profile_missing")
            return Result("read", data=_fields_projection(account_id, catalog))
        if what == "catalog":
            # D19: the eight profile.* pointers and both consents, in one call, in name order.
            consents = settings_store.read_shared(
                tx, [*ps.CATALOG_SETTINGS, ps.ONBOARDING_CONSENT, ps.SENSITIVE_CONSENT]
            )
            catalog = catalogs.build({name: consents[name] for name in ps.CATALOG_SETTINGS})
            return Result(
                "read",
                data=contract.profile_catalog(
                    catalog.version,
                    catalog.lists,
                    catalog.age_range,
                    catalog.location,
                    {
                        "onboarding": (
                            consents[ps.ONBOARDING_CONSENT].policy_version,
                            consents[ps.ONBOARDING_CONSENT].content["text"],
                        ),
                        "sensitive_profile": (
                            consents[ps.SENSITIVE_CONSENT].policy_version,
                            consents[ps.SENSITIVE_CONSENT].content["text"],
                        ),
                    },
                    catalogs.offered(catalog),
                ),
            )
        if what == "change_limits":
            # SV2-L's D4 (D19): the limits' pointer with the catalog's, in one call, in name order.
            # It answers before a profile exists, since the birth date comes first.
            found = settings_store.read_shared(tx, [*ps.CATALOG_SETTINGS, ps.CHANGE_LIMITS])
            catalog = catalogs.build({name: found[name] for name in ps.CATALOG_SETTINGS})
            limits = found[ps.CHANGE_LIMITS].content
            return Result("read", data=_limits_projection(account_id, catalog, limits, clock(tx)))
        if what in ("preferences", "filters"):
            preferences = Preferences.objects.filter(account_id=account_id).first()
            if profile is None or preferences is None:
                raise Refused(NOT_FOUND, "profile_missing")
            if what == "preferences":
                return Result("read", data=contract.own_preferences(preferences, _sets(account_id)))
            return Result("read", data=contract.own_filters(preferences))
        if what == "priorities":
            # SV3-P's D7 (D19): the setting's pointer alone, then the owner's own rows.
            setting = settings_store.read_shared(tx, [ps.PRIORITIES])[ps.PRIORITIES].content
            preferences = Preferences.objects.filter(account_id=account_id).first()
            if profile is None or preferences is None:
                raise Refused(NOT_FOUND, "profile_missing")
            return Result(
                "read", data=_priorities_projection(account_id, preferences, setting, clock(tx))
            )
        if what == "starting_point":
            # SV2-S's D3: it takes no pointer. It says what the member's own rows hold, and no
            # setting changes that.
            preferences = Preferences.objects.filter(account_id=account_id).first()
            if profile is None or preferences is None:
                raise Refused(NOT_FOUND, "profile_missing")
            return Result("read", data=contract.own_starting_point(preferences))
        if what == "area":
            if profile is None:
                raise Refused(NOT_FOUND, "profile_missing")
            area = Area.objects.filter(pk=profile.area_id).first() if profile.area_id else None
            return Result("read", data=contract.own_area(profile, area))
        if what == "consent":
            onboarding = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT])
            label = onboarding[ps.ONBOARDING_CONSENT].policy_version
            return Result("read", data=_onboarding_projection(account_id, profile, label))
        if what == "media":
            # F05: the owner's own collection (D17).
            return Result("read", data=media.collection(account_id))
        if what == "media_asset":
            return Result("read", data=media.read_asset(account_id, object_id))
        if what == "sensitive_consent":
            latest = requirements.latest_decision(account_id, SENSITIVE_PURPOSE)
            return Result("read", data=contract.sensitive_consent(latest))
        if what == "age_state":
            age = AccountAgeState.objects.filter(account_id=account_id).first()
            if age is None:
                raise Refused(NOT_FOUND, "age_state_missing")
            return Result("read", data=contract.own_age_state(age))
        if what == "birth_input":
            rows = BirthInput.objects.filter(account_id=account_id)
            row = (
                rows.filter(pk=object_id).first()
                if object_id is not None
                else rows.order_by("-version").first()
            )
            if row is None:
                raise Refused(NOT_FOUND, "birth_input_missing")
            return Result("read", data=_birth_projection(row, account_id))
        raise Refused(NOT_FOUND, "unknown_read")

    return run(body)


# -- the profile (ProfileIntent): edit and completion (D9) --------------------------------------


def _create_preferences(account_id: UUID, catalog: catalogs.Catalog) -> None:
    if Preferences.objects.filter(account_id=account_id).exists():
        return
    age_range, location = catalog.age_range, catalog.location
    Preferences.objects.create(
        account_id=account_id,
        policy_version=catalog.version,
        minimum_age=age_range["default_minimum"],
        maximum_age=age_range["default_maximum"],
        distance_choice=location["default_distance"],
    )
    # D3: every "show me" set starts at all, the marker's own row. The first answer to "looking for"
    # then moves that field's (``set_field``).
    PreferenceSetEntry.objects.bulk_create(
        [
            PreferenceSetEntry(account_id=account_id, field=field, value_id=pf.ALL)
            for field in pf.FIELDS
        ]
    )
    _bump_preferences(account_id)


def save_profile(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """F04's owner ``edit``: the display name and the summary. It ends with D9's recompute
    (``recompute``): with every requirement met, an ``incomplete`` profile becomes ``visible``
    (P04's reviewed table: "Remains incomplete unless all current requirements permit
    completion"); a lapse that the edit finds moves a ``visible`` profile to ``incomplete`` as
    ``requirement_removed`` (DM-55); a ``paused`` profile stays paused. The edit takes no profile
    out of sight by itself: a summary can be empty, and clearing it changes nothing but the words
    (SV2-S's D5; OD-114)."""
    operation = "profile"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        found = settings_store.read_shared(tx, [*ps.CATALOG_SETTINGS, ps.ONBOARDING_CONSENT])
        catalog = catalogs.build({name: found[name] for name in ps.CATALOG_SETTINGS})
        profile = _profile(account_id)
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            if profile is None:
                raise Refused(NOT_FOUND, "profile_missing")
            return Result("replayed", data=_own_profile(profile))
        if _expected(intent) != (0 if profile is None else int(profile.version)):
            raise Refused(STALE_VERSION, "stale_version")
        if profile is None:
            profile = Profile.objects.create(
                account_id=account_id,
                display_name=intent["display_name"],
                bio=intent["summary"],
                state="incomplete",
            )
            _create_preferences(account_id, catalog)
        else:
            if profile.state not in EDITABLE:
                raise Refused(STATE_CONFLICT, "profile_not_editable")
            profile.display_name = intent["display_name"]
            profile.bio = intent["summary"]
            profile.version += 1
        profile.save()
        _bump_eligibility(account_id)
        events.emit(
            tx,
            events.PROFILE_EDITED,
            aggregate_id=profile.id,
            aggregate_version=int(profile.version),
            payload_ref=profile.id,
            now=now,
        )
        # D9: the shared recompute, on rows read after the account row lock. A completion here is
        # F04's owner ``complete``; a demotion is ``requirement_removed``, a transition of its own.
        profile = recompute.recompute(tx, account_id, now, writer=recompute.PROFILE_EDIT).profile
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=profile.id,
            result_version=int(profile.version),
            now=now,
        )
        return Result("applied", data=_own_profile(profile))

    return run(body, probe)


# -- the four list fields (D3) ----------------------------------------------------------------


def set_field(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """One field's own value, own words and display flag: a new choice, checked against the
    current list (D2, D3). A sensitive field, or orientation's own words, needs the
    sensitive-fields consent accepted at its current version (D6; DM-55). Gender and "looking for"
    are replaced, never cleared. Another set of values in gender, orientation or relationship status
    is a change, and is refused ``rate_limited`` with none left, after every other check and with
    nothing written (SV2-L; OD-64).

    **"Looking for" also starts the member's preferences** (SV2-S's D1 and D2; OD-114). Its answer
    names at least one main answer of the catalog's starting points, and a finer one only beside its
    own (``pf.answer_refusal``). In the same transaction, before the recompute that can show the
    profile, their "show me" set for it and their priorities go with the answer, each until the
    member makes it their own (``_start_preferences``)."""
    field = str(intent["field"])
    operation = f"profile_field.{field}"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        # D19: the recompute's consent.onboarding and the change limits are taken here, with the
        # catalog's pointers.
        catalog, sensitive_version, found = _catalog_and_sensitive_consent(
            tx, ps.ONBOARDING_CONSENT, ps.CHANGE_LIMITS
        )
        profile = _profile(account_id)
        row = (
            ProfileFieldChoice.objects.select_for_update()
            .filter(account_id=account_id, field=field)
            .first()
        )
        starts = field == pf.LOOKING_FOR
        preferences = _preferences(account_id) if starts else None
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            return Result("replayed", data=_fields_projection(account_id, catalog))
        if profile is None or (starts and preferences is None):
            raise Refused(NOT_FOUND, "profile_missing")
        if profile.state not in EDITABLE:
            raise Refused(STATE_CONFLICT, "profile_not_editable")
        if intent["policy_version"] != catalog.version:
            raise Refused(STALE_VERSION, "stale_catalog")
        if _expected(intent) != (0 if row is None else int(row.version)):
            raise Refused(STALE_VERSION, "stale_version")
        values = list(intent["value_ids"])
        own_words, shown = intent["own_words"], intent["shown"]
        refusal = (
            pf.own_value_refusal(field, values, catalog.lists[field])
            or pf.own_words_refusal(field, own_words)
            or pf.shown_refusal(field, shown)
            or (pf.answer_refusal(values, catalog.finer) if starts else None)
        )
        if refusal:
            raise Refused(INVALID_REQUEST, f"field:{refusal}")
        if pf.carries_sensitive(field, values, own_words) and not _sensitive_accepted(
            account_id, sensitive_version
        ):
            raise Refused(FORBIDDEN, "sensitive_consent_required")
        held = None if row is None else list(row.value_ids)
        change_limits.count_change(
            account_id,
            field,
            held,
            values,
            catalog.lists[field],
            found[ps.CHANGE_LIMITS].content,
            now,
        )
        if row is None:
            row = ProfileFieldChoice(account_id=account_id, field=field)
        else:
            row.version += 1
        row.value_ids = values
        row.setting_version = catalog.lists[field].setting_version
        row.own_words = own_words
        row.shown = bool(shown)
        row.save()
        _bump_eligibility(account_id)
        events.emit(
            tx,
            events.PROFILE_FIELD_CHANGED,
            aggregate_id=row.id,
            aggregate_version=int(row.version),
            payload_ref=row.id,
            now=now,
        )
        if starts:
            _start_preferences(tx, account_id, preferences, catalog, held, values, now)
        # D9: the shared recompute; a completion here is F04's owner ``complete``.
        recompute.recompute(tx, account_id, now, writer=recompute.F04_OWNER)
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=row.id,
            result_version=int(row.version),
            now=now,
        )
        return Result("applied", data=_fields_projection(account_id, catalog))

    return run(body, probe)


def _start_preferences(
    tx: Tx,
    account_id: UUID,
    preferences: Any,
    catalog: catalogs.Catalog,
    held: list[str] | None,
    values: list[str],
    now: datetime,
) -> None:
    """What a saved answer to "looking for" does to the member's preferences (SV2-S's D2): each of
    the two by its own rule, and one step for both, or none where neither moved. ``held`` is the
    answer until now, or nothing at their first.

    - **The "show me" set** becomes their own answers at the first, unless they have saved their
      sets themselves. Later it moves while it goes with the answers, which its mark alone says
      (``looking_for_follows``). A set of their own stays, also once an answer makes the two the
      same (DM-132).
    - **The priorities** become their first main answer's starting points: at the first answer,
      unless they have given a set themselves, cleared since or not, as ``priority_day`` says
      (DM-133); and later while they still stand as another main answer's, which
      ``starting_answer`` alone says. A new version of the setting moves nobody's.

    **What a member made their own is never overwritten,** and nothing here is one of the day's
    changes of the priorities. The caller holds the preferences' row."""
    first = pf.main_answers(values, catalog.finer)[0]
    if held is None:
        set_moves = not preferences.show_me_saved
        ten_move = preferences.priority_day is None
    else:
        set_moves = preferences.looking_for_follows
        ten_move = preferences.starting_answer not in (None, first)
    # The same answers in another order leave the set as it is, with no step.
    if set_moves and not pf.same_values(_sets(account_id).get(pf.LOOKING_FOR, []), values):
        _write_sets(account_id, {pf.LOOKING_FOR: values})
        preferences.policy_version = catalog.version
        preferences.looking_for_follows = True
    else:
        set_moves = False
    if ten_move:
        _write_priorities(account_id, preferences, catalog.starts[first].priorities, first)
    if set_moves or ten_move:
        columns = ["policy_version", "looking_for_follows", "starting_answer"]
        _step_preferences(tx, account_id, preferences, now, columns)


# -- "show me" sets (D3) and the filters (D4, D5) ---------------------------------------------


def _preferences(account_id: UUID) -> Any:
    return Preferences.objects.select_for_update().filter(account_id=account_id).first()


def _write_sets(account_id: UUID, sets: dict[str, list[str]]) -> None:
    """The one text that writes a member's "show me" sets: each field's whole set in place of the
    one held."""
    PreferenceSetEntry.objects.filter(account_id=account_id, field__in=list(sets)).delete()
    PreferenceSetEntry.objects.bulk_create(
        [
            PreferenceSetEntry(
                account_id=account_id, field=field, value_id=value, position=position
            )
            for field, values in sets.items()
            for position, value in enumerate(values)
        ]
    )


def set_preferences(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """The four "show me" sets, each the ``all`` marker or a narrowed list of live values;
    narrowing orientation or relationship status needs the sensitive-fields consent accepted at
    its current version (D6; DM-55). ``PreferencesIntent`` carries all four sets, so a set
    narrowed under an older version blocks every save until the member accepts the current one or
    puts it back to all (DM-55, section 5: the rule, not a defect).

    **A "looking for" set that holds exactly the member's own answers, in any order, is always
    taken** (SV2-S's D4), whoever chose it: a save about another field sends it back. That field may
    then not be narrowable, or an answer retired. From here on the sets are saved
    (``show_me_saved``), everyone included.

    **Whose the "looking for" set is** (``looking_for_follows``; SV2-S's D3; DM-132): one that
    differs from the set held goes with the answers if it is exactly them, and is the member's own
    if not. The set held, sent back in any order, stays whose it was."""
    operation = "preferences"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        catalog, sensitive_version, _ = _catalog_and_sensitive_consent(tx)
        preferences = Preferences.objects.select_for_update().filter(account_id=account_id).first()
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            if preferences is None:
                raise Refused(NOT_FOUND, "profile_missing")
            return Result("replayed", data=contract.own_preferences(preferences, _sets(account_id)))
        if preferences is None:
            raise Refused(NOT_FOUND, "profile_missing")
        if intent["policy_version"] != catalog.version:
            raise Refused(STALE_VERSION, "stale_catalog")
        if _expected(intent) != int(preferences.version):
            raise Refused(STALE_VERSION, "stale_version")
        selections = {e["dimension"]: list(e["accepted_option_ids"]) for e in intent["selections"]}
        if set(selections) != set(pf.FIELDS):
            # F04: an unknown or missing dimension is refused.
            raise Refused(INVALID_REQUEST, "dimensions")
        looking_for = selections[pf.LOOKING_FOR]
        are_their_answers = pf.follows(looking_for, _answers(account_id))
        for field in pf.FIELDS:
            if field == pf.LOOKING_FOR and are_their_answers:
                continue
            refusal = pf.show_me_refusal(field, selections[field], catalog.lists[field])
            if refusal:
                raise Refused(INVALID_REQUEST, f"set:{refusal}")
        if any(pf.narrowed(selections[f]) for f in pf.SENSITIVE_FIELDS) and not _sensitive_accepted(
            account_id, sensitive_version
        ):
            raise Refused(FORBIDDEN, "sensitive_consent_required")
        # Compared with the set held before the new one takes its place.
        if not pf.same_values(looking_for, _sets(account_id).get(pf.LOOKING_FOR, [])):
            preferences.looking_for_follows = are_their_answers
        _write_sets(account_id, {field: selections[field] for field in pf.FIELDS})
        preferences.policy_version = catalog.version
        preferences.show_me_saved = True
        columns = ["policy_version", "show_me_saved", "looking_for_follows"]
        _step_preferences(tx, account_id, preferences, now, columns)
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=preferences.id,
            result_version=int(preferences.version),
            now=now,
        )
        return Result("applied", data=contract.own_preferences(preferences, _sets(account_id)))

    return run(body, probe)


def set_filters(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """The age range (never below 18, D4) and the distance choice (one of the setting's, D5)."""
    operation = "filters"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        catalog = catalogs.load(tx)
        preferences = Preferences.objects.select_for_update().filter(account_id=account_id).first()
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            if preferences is None:
                raise Refused(NOT_FOUND, "profile_missing")
            return Result("replayed", data=contract.own_filters(preferences))
        if preferences is None:
            raise Refused(NOT_FOUND, "profile_missing")
        if intent["policy_version"] != catalog.version:
            raise Refused(STALE_VERSION, "stale_catalog")
        if _expected(intent) != int(preferences.version):
            raise Refused(STALE_VERSION, "stale_version")
        minimum, maximum = int(intent["minimum_age"]), intent["maximum_age"]
        if minimum < ps.AGE_FLOOR:
            raise Refused(INVALID_REQUEST, "age_floor")
        if maximum is not None and int(maximum) < minimum:
            raise Refused(INVALID_REQUEST, "maximum_below_minimum")
        if intent["distance_choice"] not in catalogs.distance_ids(catalog.location):
            raise Refused(INVALID_REQUEST, "distance_choice")
        preferences.minimum_age = minimum
        preferences.maximum_age = maximum
        preferences.distance_choice = intent["distance_choice"]
        preferences.policy_version = catalog.version
        preferences.version += 1
        preferences.save(
            update_fields=[
                "minimum_age",
                "maximum_age",
                "distance_choice",
                "policy_version",
                "version",
                "updated_at",
            ]
        )
        _bump_preferences(account_id)
        events.emit(
            tx,
            events.PREFERENCES_CHANGED,
            aggregate_id=preferences.id,
            aggregate_version=int(preferences.version),
            payload_ref=preferences.id,
            now=now,
        )
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=preferences.id,
            result_version=int(preferences.version),
            now=now,
        )
        return Result("applied", data=contract.own_filters(preferences))

    return run(body, probe)


# -- the discovery priorities (SV3-P; OD-87, OD-102) ---------------------------------------------

# D7's refusal: one constant code, as each change limit's is.
PRIORITIES_LIMIT = "change_limit:priorities"


def _write_priorities(
    account_id: UUID,
    preferences: Any,
    chosen: Mapping[str, priorities.Priority],
    starting_answer: str | None,
) -> None:
    """The one text that writes a member's ten rows: all ten in place of the ones held, or none
    (SV3-P's D1). ``starting_answer`` is the main answer whose starting points they are, or none
    where they are the member's own (SV2-S's D3). The caller stores that column."""
    DiscoveryPriority.objects.filter(account_id=account_id).delete()
    DiscoveryPriority.objects.bulk_create(
        [
            DiscoveryPriority(
                account_id=account_id,
                category=category,
                importance=own.importance,
                level=own.level,
                number_one=own.number_one,
            )
            for category, own in chosen.items()
        ]
    )
    preferences.starting_answer = starting_answer


def set_priorities(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """What each of the ten categories matters to the member, and their number one, as one whole
    set; or null for both, which clears it, so that the member holds none again.

    **The checks, in this order** (D7): a repeat of the key; the version, which is the preferences'
    own, shared with the "show me" sets and the filters; the set's own rules
    (``priorities.set_refusal``); the same set again, which ends it with nothing written but the
    key's record; and the day's limit last, so that a refusal for the limit never hides another.

    **The limit** counts, on the preferences row and by the database's UTC day, each save that gives
    a set, first or changed. Clearing is no such save: it uses no change, is never refused for the
    limit, and leaves the count as it is, so clearing and setting again gives no change back.

    **A set given here is the member's own, and so is having none** (SV2-S's D3): no later answer to
    "looking for" moves it. The same set again leaves it as it was, Glow's where it was Glow's."""
    operation = "priorities"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        setting = settings_store.read_shared(tx, [ps.PRIORITIES])[ps.PRIORITIES].content
        preferences = Preferences.objects.select_for_update().filter(account_id=account_id).first()
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if preferences is None:
            raise Refused(NOT_FOUND, "profile_missing")
        if record is not idempotency.NEW:
            return Result(
                "replayed", data=_priorities_projection(account_id, preferences, setting, now)
            )
        if _expected(intent) != int(preferences.version):
            raise Refused(STALE_VERSION, "stale_version")
        chosen = {
            category: priorities.Priority(
                given["importance"], given["level"], category == intent["number_one"]
            )
            for category, given in (intent["priorities"] or {}).items()
        }
        clears = intent["number_one"] is None and intent["priorities"] is None
        refusal = None if clears else priorities.set_refusal(chosen)
        if refusal:
            raise Refused(INVALID_REQUEST, f"priorities:{refusal}")
        unchanged = chosen == _held_priorities(account_id)
        if not unchanged:
            if not clears:
                if _priority_changes_left(preferences, setting, now).changes == 0:
                    raise Refused(RATE_LIMITED, PRIORITIES_LIMIT)
                preferences.priority_changes = _changes_today(preferences, now) + 1
                preferences.priority_day = utc_date(now)
            _write_priorities(account_id, preferences, chosen, None)
            columns = ["priority_day", "priority_changes", "starting_answer"]
            _step_preferences(tx, account_id, preferences, now, columns)
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=preferences.id,
            result_version=int(preferences.version),
            now=now,
        )
        return Result(
            "no_change" if unchanged else "applied",
            data=_priorities_projection(account_id, preferences, setting, now),
        )

    return run(body, probe)


# -- the area (D5) ----------------------------------------------------------------------------


def set_area(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """The member's home area, chosen by its ID; only the area is kept."""
    operation = "area"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        # D19: the recompute's consent.onboarding is taken with profile.location, in one call.
        found = settings_store.read_shared(tx, [ps.LOCATION, ps.ONBOARDING_CONSENT])
        location = found[ps.LOCATION].content
        profile = _profile(account_id)
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            if profile is None:
                raise Refused(NOT_FOUND, "profile_missing")
            current = Area.objects.filter(pk=profile.area_id).first() if profile.area_id else None
            return Result("replayed", data=contract.own_area(profile, current))
        if profile is None:
            raise Refused(NOT_FOUND, "profile_missing")
        if profile.state not in EDITABLE:
            raise Refused(STATE_CONFLICT, "profile_not_editable")
        if _expected(intent) != int(profile.version):
            raise Refused(STALE_VERSION, "stale_version")
        if not (location["chosen_area"] or location["approximate_location"]):
            raise Refused(FORBIDDEN, "no_way_of_locating")
        area = Area.objects.filter(area_id=intent["area_id"]).first()
        if area is None:
            raise Refused(INVALID_REQUEST, "unknown_area")
        profile.area = area
        profile.version += 1
        profile.save(update_fields=["area", "version", "updated_at"])
        _bump_eligibility(account_id)
        events.emit(
            tx,
            events.AREA_CHANGED,
            aggregate_id=profile.id,
            aggregate_version=int(profile.version),
            payload_ref=profile.id,
            now=now,
        )
        # D9: the shared recompute; a completion here is F04's owner ``complete``.
        profile = recompute.recompute(tx, account_id, now, writer=recompute.F04_OWNER).profile
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=profile.id,
            result_version=int(profile.version),
            now=now,
        )
        return Result("applied", data=contract.own_area(profile, area))

    return run(body, probe)


def nearest_area(account_id: UUID, query: dict[str, Any]) -> Result:
    """D5: the phone-location query. It returns the nearest area and changes nothing: no row,
    no event and no idempotency record. The coordinates stay in this call's memory."""

    def body(tx: Tx) -> Result:
        read_account_shared(tx, account_id)
        location = settings_store.read_shared(tx, [ps.LOCATION])[ps.LOCATION].content
        if not location["approximate_location"]:
            raise Refused(FORBIDDEN, "approximate_location_not_offered")
        found = areas.nearest(float(query["latitude"]), float(query["longitude"]), areas.points())
        return Result("read", data=contract.nearest_area(found.area_id, found.name))

    return run(body)


# -- onboarding consent (D6; F02, through glow_chat) --------------------------------------------


def decide_onboarding_consent(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """F02's accept and withdraw through ``glow_chat``'s ``accept_consent`` and
    ``withdraw_consent``, nested. SV2's version check comes first, under the account row lock and
    the consent policy's pointer lock: any version but the current one is refused (F02: "old
    consent version rejected"). It ends with D9's recompute: an acceptance can complete the
    profile, and a withdrawal demotes a ``visible`` one."""
    operation = "consent"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        current = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT])[ps.ONBOARDING_CONSENT]
        profile = _profile(account_id)
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            return Result(
                "replayed",
                data=_onboarding_projection(account_id, profile, current.policy_version),
            )
        latest = requirements.latest_decision(account_id, ONBOARDING_CONSENT_PURPOSE)
        if _expected(intent) != (0 if latest is None else int(latest.version)) + 1:
            raise Refused(STALE_VERSION, "stale_version")
        if intent["decision"] == "accepted":
            if intent["policy_version"] != current.policy_version:
                raise Refused(STALE_VERSION, "consent_version_not_current")
            outcome = _chat_checked(
                chat().accept_consent(account_id, policy_version=intent["policy_version"])
            )
        else:
            if latest is None:
                raise Refused(STATE_CONFLICT, "no_consent")
            outcome = _chat_checked(chat().withdraw_consent(account_id))
        # D9: the shared recompute. An acceptance that meets the last requirement completes the
        # profile (F04 ``requirements_met``); a withdrawal demotes a visible one
        # (``requirement_removed``).
        profile = recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW).profile
        latest = requirements.latest_decision(account_id, ONBOARDING_CONSENT_PURPOSE)
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=latest.id,
            result_version=int(latest.version),
            now=now,
        )
        return Result(
            "applied" if outcome.outcome == "applied" else "no_change",
            data=_onboarding_projection(account_id, profile, current.policy_version),
        )

    return run(body, probe)


# -- the sensitive-fields consent (D6; G-10): SV2's own writer --------------------------------


def decide_sensitive_consent(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """The sensitive-fields consent (purpose ``sensitive_profile``), SV2's own writer (DM-52):
    the account row lock first, the version check under the consent policy's pointer lock, then
    the decision. Withdrawal, in the same transaction, sets the member's own orientation and
    relationship status rows to "not stated" in place, with no own words and the display flag off
    (DM-55), resets both "show me" sets to all, and deletes the idempotency records of the
    commands that carried any of them, and the digests of the values left in the two fields. It is
    always allowed: no change limit counts or refuses it (SV2-L's D5)."""
    operation = "sensitive_consent"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        current = settings_store.read_shared(tx, [ps.SENSITIVE_CONSENT])[ps.SENSITIVE_CONSENT]
        preferences = Preferences.objects.select_for_update().filter(account_id=account_id).first()
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        latest = requirements.latest_decision(account_id, SENSITIVE_PURPOSE)
        if record is not idempotency.NEW:
            return Result("replayed", data=contract.sensitive_consent(latest))
        if _expected(intent) != (0 if latest is None else int(latest.version)) + 1:
            raise Refused(STALE_VERSION, "stale_version")
        accepting = intent["decision"] == "accepted"
        if accepting and intent["policy_version"] != current.policy_version:
            raise Refused(STALE_VERSION, "consent_version_not_current")
        if not accepting and latest is None:
            raise Refused(STATE_CONFLICT, "no_consent")
        unchanged = latest is not None and (
            (
                accepting
                and latest.state == "accepted"
                and latest.policy_version == intent["policy_version"]
            )
            or (not accepting and latest.state == "withdrawn")
        )
        if not unchanged:
            latest = ConsentDecision.objects.create(
                account_id=account_id,
                purpose=SENSITIVE_PURPOSE,
                policy_version=intent["policy_version"] if accepting else latest.policy_version,
                state="accepted" if accepting else "withdrawn",
                decided_at=now,
                version=1 if latest is None else int(latest.version) + 1,
            )
            _bump_eligibility(account_id)
            events.emit(
                tx,
                events.SENSITIVE_CONSENT_ACCEPTED
                if accepting
                else events.SENSITIVE_CONSENT_WITHDRAWN,
                aggregate_id=account_id,
                aggregate_version=int(latest.version),
                payload_ref=latest.id,
                now=now,
            )
            if not accepting:
                _withdraw_sensitive_data(tx, account_id, preferences, now)
        assert latest is not None
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=latest.id,
            result_version=int(latest.version),
            now=now,
        )
        return Result(
            "no_change" if unchanged else "applied", data=contract.sensitive_consent(latest)
        )

    return run(body, probe)


def _withdraw_sensitive_data(tx: Tx, account_id: UUID, preferences: Any, now: datetime) -> None:
    """D6's withdrawal scope, in the withdrawal's transaction (DM-55, Z13). Each of the member's
    orientation and relationship status rows is set to "not stated" in place: no own words, its
    display flag off and its setting version unchanged, its version bumped, with
    ``profile_field_changed``, so that every earlier event still names an existing record. A row
    that already holds "not stated" with no own words and its flag off is left as it is, with no
    event. Both "show me" sets go back to all, and the records of the commands that carried any
    of them are deleted (D17). What the change limits remember of the values left goes too."""
    rows = (
        ProfileFieldChoice.objects.select_for_update()
        .filter(account_id=account_id, field__in=pf.SENSITIVE_FIELDS)
        .order_by("field")
    )
    for row in rows:
        if list(row.value_ids) == [pf.NOT_STATED] and row.own_words is None and not row.shown:
            continue
        row.value_ids = [pf.NOT_STATED]
        row.own_words = None
        row.shown = False
        row.version += 1
        row.save(update_fields=["value_ids", "own_words", "shown", "version", "updated_at"])
        events.emit(
            tx,
            events.PROFILE_FIELD_CHANGED,
            aggregate_id=row.id,
            aggregate_version=int(row.version),
            payload_ref=row.id,
            now=now,
        )
    if preferences is not None:
        PreferenceSetEntry.objects.filter(
            account_id=account_id, field__in=pf.SENSITIVE_FIELDS
        ).delete()
        PreferenceSetEntry.objects.bulk_create(
            [
                PreferenceSetEntry(account_id=account_id, field=field, value_id=pf.ALL)
                for field in sorted(pf.SENSITIVE_FIELDS)
            ]
        )
        preferences.version += 1
        preferences.save(update_fields=["version", "updated_at"])
        _bump_preferences(account_id)
        events.emit(
            tx,
            events.PREFERENCES_CHANGED,
            aggregate_id=preferences.id,
            aggregate_version=int(preferences.version),
            payload_ref=preferences.id,
            now=now,
        )
    IdempotencyRecord.objects.filter(
        actor_id=account_id, operation__in=SENSITIVE_OPERATIONS
    ).delete()
    change_limits.forget_values_left(account_id)


# -- the adult check and the one date (D7) ----------------------------------------------------


def _invalidate_birth_input(
    tx: Tx, account_id: UUID, entered: Any, now: datetime, *, whatever_its_date: bool = False
) -> bool:
    """D7's choice: a new eligibility date, while a current birth input holds another, makes it
    stop being current (F03 ``date_changed``: its state becomes ``missing``) and returns any
    mapping to ``pending``; re-entry is asked for by the read's ``resolution: missing``. A birth
    input whose date fails the adult rule (DM-54) makes the current one stop being current
    whatever its date (``whatever_its_date``)."""
    current = (
        BirthInput.objects.select_for_update()
        .filter(account_id=account_id)
        .order_by("-version")
        .first()
    )
    if current is None or current.state == "missing":
        return False
    if not whatever_its_date and current.birth_date == entered:
        return False
    current.state = "missing"
    current.save(update_fields=["state", "updated_at"])
    _mapping_to_pending(account_id, current)
    events.emit(
        tx,
        events.BIRTH_INPUT_INVALIDATED,
        aggregate_id=current.id,
        aggregate_version=int(current.version),
        payload_ref=current.id,
        now=now,
    )
    return True


def _mapping_to_pending(account_id: UUID, revision: Any) -> None:
    """F03 (D8; DM-53): a mapping returns to ``pending``, its engine reference and versions
    cleared, its ``adapter_version`` kept, pointing at ``revision``. SV2 creates no mapping."""
    mapping = EngineIdentity.objects.select_for_update().filter(account_id=account_id).first()
    if mapping is None:
        return
    mapping.state = "pending"
    mapping.engine_reference = None
    mapping.engine_version = None
    mapping.contract_version = None
    mapping.birth_input = revision
    mapping.version += 1
    mapping.save()


def _age_transition(tx: Tx, account_id: UUID, entered: Any, now: datetime) -> str:
    """Every passing date change reruns the check (D7): the date becomes the age state's. A
    date under 18 never reaches here (``_reset_failing_date``), nor a future one (DM-55)."""
    if adult_outcome(entered, utc_date(now)) is not AdultOutcome.PASS:
        raise Refused(STATE_CONFLICT, "age:not_a_passing_date")
    change = AgeTransition(
        AccountId(str(account_id)), AgeAssuranceState.SELF_DECLARED_ADULT, entered, now
    )
    try:
        return OrmAgeAssurance().transition(change)
    except AgeTransitionRefused as refused:
        raise Refused(STATE_CONFLICT, f"age:{refused}") from None


def adult_check(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """D7's adult check at the eligibility step, from the self-entered date. Its outcome comes
    first, after the idempotency check and before the stale version check (DM-55). With the
    state ``unknown``, a future date (``invalid_request``) and a date under 18 (``forbidden``) are
    refused and change nothing. With ``self_declared_adult``, a future date is refused
    ``invalid_request`` and changes nothing; a date under 18 is refused ``forbidden``,
    nothing of it is stored and no idempotency record is kept, while the reset commits
    (``_reset_failing_date``); a passing new date keeps the state with that date. A new date
    also makes a current birth input that holds another stop being current. It ends with D9's
    recompute: a pass can complete the profile, and a birth input that stopped being current
    demotes a ``visible`` one. A passing date that replaces one, or that follows a reset, takes the
    correction of the birth details, which both writers share, and with none left is refused
    ``rate_limited`` with nothing written (SV2-L; OD-64, OD-103). The limit comes last, so it never
    keeps a date under 18 from its reset."""
    operation = "adult_check"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        age = AccountAgeState.objects.select_for_update().filter(account_id=account_id).first()
        # The profile's lock, in the writer's order; the recompute reads it again under it.
        _profile(account_id)
        signal(tx.probe, "after_locks")
        now = clock(tx)
        if age is None:
            raise Refused(NOT_FOUND, "age_state_missing")
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            return Result("replayed", data=contract.own_age_state(age))
        entered = date.fromisoformat(intent["birth_date"])
        outcome = adult_outcome(entered, utc_date(now))
        # D7 (DM-55): the date's outcome comes first, after the idempotency check and before the
        # stale version check. A future date is invalid input and changes nothing, on either
        # state. A date under 18 is refused: with ``unknown`` it changes nothing; from a
        # self-declared adult nothing of it is stored and no idempotency record is kept, while
        # the reset commits (returned, not raised).
        if outcome is AdultOutcome.FUTURE:
            raise Refused(INVALID_REQUEST, ADULT_CHECK_FUTURE)
        if outcome is AdultOutcome.UNDER_AGE:
            if age.state == "self_declared_adult":
                _reset_failing_date(tx, account_id, now)
                return Result("refused", FORBIDDEN, ADULT_CHECK_UNDER_AGE)
            raise Refused(FORBIDDEN, ADULT_CHECK_UNDER_AGE)
        if _expected(intent) != int(age.version):
            raise Refused(STALE_VERSION, "stale_version")
        if age.state == "self_declared_adult" and age.birth_date == entered:
            age.refresh_from_db()
            # D9: the shared recompute ends this writer too, so a requirement that lapsed without
            # a write (a new consent version) demotes here.
            recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
            idempotency.store(
                account_id,
                operation,
                _key(intent),
                digest,
                result_ref=age.id,
                result_version=int(age.version),
                now=now,
            )
            return Result("no_change", data=contract.own_age_state(age))
        # A passing date: from here on the outcome is ``PASS`` on both states. D19: the recompute's
        # consent.onboarding and the change limits are taken in one call. Without the first, the
        # recompute would lock it after a pointer that sorts behind it. They are read only now, so
        # that nothing of the limits', a broken setting included, keeps a date under 18 from its
        # reset (SV2-L's D1).
        found = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT, ps.CHANGE_LIMITS])
        limits = found[ps.CHANGE_LIMITS].content
        change_limits.count_correction(account_id, age, entered, limits, now)
        _age_transition(tx, account_id, entered, now)
        age.refresh_from_db()
        events.emit(
            tx,
            events.AGE_STATE_CHANGED,
            aggregate_id=age.id,
            aggregate_version=int(age.version),
            payload_ref=age.id,
            now=now,
        )
        _invalidate_birth_input(tx, account_id, entered, now)
        # D9: the shared recompute (F04 ``requirements_met`` or ``requirement_removed``).
        recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=age.id,
            result_version=int(age.version),
            now=now,
        )
        return Result("applied", data=contract.own_age_state(age))

    return run(body, probe)


# -- the private birth input (D8; F03) --------------------------------------------------------


def save_birth_input(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """F03's owner ``submit``, ``correct`` and ``change``: a new private revision, ``pending``,
    unless it gives the details held once more.
    It needs the adult pass and the current onboarding consent (P04's ``/birth``). A birth time is
    required (Nathan: "birth time is required at signup"). A new revision returns any mapping to
    ``pending``; another date changes the age state's date and reruns the adult check (D7). The
    date's outcome comes right after the adult-check gate (DM-55): a future date is refused as
    invalid input and changes nothing; a date under 18 is refused and nothing of the input is
    stored, while the failing rerun commits (DM-54; ``_reset_failing_date``). It ends with D9's
    recompute,
    which demotes a ``visible`` profile, since a new revision's chart is not resolved. SV2 creates
    no ``EngineIdentity`` and resolves nothing.

    **The limit** (SV2-L2's D1; OD-103; ``change_limits.birth_save``). Another passing date takes a
    correction, as at the eligibility step, and so does a change of the time, its precision, the
    place, the time zone or its source while a chart is asked for or held: one, whatever the save
    changes. With none left the whole input is refused ``rate_limited`` with nothing written. The
    same details again, but for ``missing`` and ``unavailable`` ones, are ``no_change``: no
    revision, no chart asked for and no correction, as when the eligibility step is given the date
    held."""
    operation = "birth_input"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        age = AccountAgeState.objects.select_for_update().filter(account_id=account_id).first()
        current = (
            BirthInput.objects.select_for_update()
            .filter(account_id=account_id)
            .order_by("-version")
            .first()
        )
        # The profile's lock, in the writer's order; the recompute reads it again under it.
        _profile(account_id)
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if record is not idempotency.NEW:
            if current is None:
                raise Refused(NOT_FOUND, "birth_input_missing")
            return Result("replayed", data=_birth_projection(current, account_id))
        if age is None or age.state != "self_declared_adult":
            raise Refused(FORBIDDEN, "adult_check_required")
        given = intent["input"]
        born = date.fromisoformat(given["birth_date"])
        outcome = adult_outcome(born, utc_date(now))
        # D7, D8 (DM-55): the date's outcome comes right after the adult-check gate, before the
        # onboarding consent, the stale version and the birth time. A future date is invalid
        # input and changes nothing; a date under 18 is refused and nothing of the input is
        # stored, while the reset commits (returned, not raised; no idempotency record).
        if outcome is AdultOutcome.FUTURE:
            raise Refused(INVALID_REQUEST, BIRTH_DATE_IN_FUTURE)
        if outcome is AdultOutcome.UNDER_AGE:
            _reset_failing_date(tx, account_id, now)
            return Result("refused", FORBIDDEN, BIRTH_DATE_FAILS_ADULT_RULE)
        # D19: consent.onboarding, which the recompute reads again, and the change limits, in one
        # call. It follows the date's outcome, as at the eligibility step (SV2-L's D1).
        found = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT, ps.CHANGE_LIMITS])
        consent = found[ps.ONBOARDING_CONSENT]
        if not requirements.onboarding_current(account_id, consent.policy_version):
            raise Refused(FORBIDDEN, "onboarding_consent_required")
        if _expected(intent) != (0 if current is None else int(current.version)):
            raise Refused(STALE_VERSION, "stale_version")
        if given["time_precision"] == "unknown":
            # D8: a server rule; the contract's BirthInput still allows unknown, and nothing
            # guesses a time.
            raise Refused(INVALID_REQUEST, "birth_time_required")
        texts = (given["place_label"], given["timezone_name"], given["timezone_provenance"])
        if any(text is not None and not text.strip() for text in texts):
            # The chart port's blank is Python's, which has U+001C to U+001F beside the wire's.
            raise Refused(INVALID_REQUEST, "birth_text_blank")
        # SV2-L2's D1: the six details as the row holds them, compared and stored as they are here.
        entered = {
            "birth_date": born,
            "local_time": time.fromisoformat(given["local_time"]),
            "time_precision": given["time_precision"],
            "place_label": given["place_label"],
            "timezone_name": given["timezone_name"],
            "timezone_provenance": given["timezone_provenance"],
        }
        save = change_limits.birth_save(age, current, entered)
        if save == change_limits.UNCHANGED:
            # The details held, once more: it ends as ``adult_check`` does on the date held.
            recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
            idempotency.store(
                account_id,
                operation,
                _key(intent),
                digest,
                result_ref=current.id,
                result_version=int(current.version),
                now=now,
            )
            return Result("no_change", data=_birth_projection(current, account_id))
        limits = found[ps.CHANGE_LIMITS].content
        change_limits.count_correction(account_id, age, born, limits, now, save=save)
        accepted = requirements.latest_decision(account_id, ONBOARDING_CONSENT_PURPOSE)
        revision = BirthInput.objects.create(
            account_id=account_id,
            version=1 if current is None else int(current.version) + 1,
            birth_date=entered["birth_date"],
            local_time=entered["local_time"],
            time_precision=entered["time_precision"],
            place_label=entered["place_label"],
            timezone_name=entered["timezone_name"],
            timezone_provenance=entered["timezone_provenance"],
            consent_version=accepted.policy_version,
            state="pending",
        )
        _mapping_to_pending(account_id, revision)
        if age.birth_date != born:
            # D7: one date. The birth input's date becomes the age state's, and the check reruns;
            # a future or failing date never reaches here, so the rerun passes.
            _age_transition(tx, account_id, born, now)
            age.refresh_from_db()
            events.emit(
                tx,
                events.AGE_STATE_CHANGED,
                aggregate_id=age.id,
                aggregate_version=int(age.version),
                payload_ref=age.id,
                now=now,
            )
        _bump_eligibility(account_id)
        events.emit(
            tx,
            events.BIRTH_INPUT_SUBMITTED,
            aggregate_id=revision.id,
            aggregate_version=int(revision.version),
            payload_ref=revision.id,
            now=now,
        )
        # D9: the shared recompute. A new revision is ``pending``, so the chart is missing and a
        # visible profile is demoted (F04 ``requirement_removed``).
        recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=revision.id,
            result_version=int(revision.version),
            now=now,
        )
        return Result("applied", data=_birth_projection(revision, account_id))

    return run(body, probe)


# The refusals of a date (D7, D8; DM-54, DM-55), each a closed code. A date under 18 at either
# writer is ``forbidden``, as the adult check's for an ``unknown`` account; a future date is
# ``invalid_request`` and changes nothing.
ADULT_CHECK_UNDER_AGE = "adult_check:under_age"
ADULT_CHECK_FUTURE = "adult_check:future"
BIRTH_DATE_FAILS_ADULT_RULE = "birth_date_fails_adult_rule"
BIRTH_DATE_IN_FUTURE = "birth_date_in_future"


def _reset_failing_date(tx: Tx, account_id: UUID, now: datetime) -> None:
    """D7 and D8 (DM-54, Y6 to Y8; DM-55, Z2): a date under 18 from a self-declared adult, at the
    eligibility step or in a birth input. Nothing of the date is stored (no revision, no date,
    time or place, no mapping change toward it, no idempotency record), while the transaction
    commits the failing rerun:

    - the age state becomes ``unknown`` with no date (F02 ``adult_check_failed``), through the age
      port, which bumps ``eligibility_version``; the date is never handed to the port;
    - the current birth input stops being current, whatever its date (F03 ``date_changed``:
      ``missing``), its mapping back to ``pending``;
    - D9's recompute moves a ``visible`` profile to ``incomplete`` (F04 ``requirement_removed``);
      a ``paused`` one stays paused. It reads no setting (``adult_check_reset``), so a broken one
      keeps no date under 18 from its reset (SV2-L's D1; DM-120).

    The caller returns its refusal, not raising it, so ``tx.run`` commits these effects. With no
    idempotency record, a retry of the command or another is refused (the account is no longer an
    adult's) and changes nothing more. Earlier revisions keep their contents, readable only by
    their owner and never current again (G-01's decision, in P07; DM-55, Z18)."""
    change = AgeTransition(AccountId(str(account_id)), AgeAssuranceState.UNKNOWN, None, now)
    try:
        OrmAgeAssurance().transition(change)
    except AgeTransitionRefused as refused:
        raise Refused(STATE_CONFLICT, f"age:{refused}") from None
    age = AccountAgeState.objects.get(account_id=account_id)
    events.emit(
        tx,
        events.AGE_STATE_CHANGED,
        aggregate_id=age.id,
        aggregate_version=int(age.version),
        payload_ref=age.id,
        now=now,
    )
    _invalidate_birth_input(tx, account_id, None, now, whatever_its_date=True)
    recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW, adult_check_reset=True)


# -- visibility (D9; F06, through glow_chat) --------------------------------------------------


def set_visibility(
    account_id: UUID, intent: dict[str, Any], *, probe: TransactionProbe | None = None
) -> Result:
    """F06's pause and resume through ``glow_chat``'s ``pause_profile`` and ``resume_profile``,
    nested. Resume rechecks completion first, on rows read after the account row lock, and an
    incomplete profile is refused before ``resume_profile`` is called."""
    operation = "visibility"
    digest = idempotency.digest(operation, intent)

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        consent = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT])[ps.ONBOARDING_CONSENT]
        profile = _profile(account_id)
        signal(tx.probe, "after_locks")
        now = clock(tx)
        record = idempotency.decide(account_id, operation, _key(intent), digest, now)
        if profile is None:
            raise Refused(NOT_FOUND, "profile_missing")
        if record is not idempotency.NEW:
            return Result("replayed", data=_own_profile(profile))
        if _expected(intent) != int(profile.version):
            raise Refused(STALE_VERSION, "stale_version")
        if intent["action"] == "pause":
            outcome = _chat_checked(chat().pause_profile(account_id))
        else:
            if profile.state != "paused":
                raise Refused(STATE_CONFLICT, "profile_not_paused")
            missing = requirements.missing(account_id, profile, consent.policy_version)
            if missing:
                # F06: "resume rechecks current visibility eligibility".
                raise Refused(FORBIDDEN, "completion_required")
            outcome = _chat_checked(chat().resume_profile(account_id))
        profile.refresh_from_db()
        idempotency.store(
            account_id,
            operation,
            _key(intent),
            digest,
            result_ref=profile.id,
            result_version=int(profile.version),
            now=now,
        )
        return Result(
            "applied" if outcome.outcome == "applied" else "no_change",
            data=_own_profile(profile),
        )

    return run(body, probe)
