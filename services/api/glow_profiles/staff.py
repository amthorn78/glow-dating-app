"""The staff operations SV2 builds (the SV2 brief's D1, D2, D9 and D18), and SV2-L's two (its
brief's D6 and D7): domain operations, never routes. P07 builds the staff-scoped admin API and the
WordPress console that calls them; until P07's staff authentication, a staff subject comes only
from its caller in code, and no member route reaches any of these. Each takes a staff subject
(``staff:<id>``, or ``system:<id>`` for the seed). Each but the last takes a reason, unless
``lift_change_limit`` says otherwise, and writes ``StaffAudit`` with the caller's request ID.

- ``publish_setting``: D2's publication (``settings_store.publish``).
- ``approve_without_id``: D18's staff approval without identity verification, only while D2's
  setting allows it, read under its pointer's lock after the account row lock, so a switch-off
  and an approval cannot cross. It stands in for identity verification only, which completion does
  not ask for while ID validation is set aside (SV2-R's R1; OD-68): until it returns, an approval
  meets no requirement. It ends with D9's recompute (DM-54), which shows a profile that already had
  nothing missing (F04 ``requirements_met``).
- ``revoke_approval``: back to ``unverified``, at any time (the setting is not read). It ends with
  D9's recompute too, and until ID validation returns it removes no requirement: a ``visible``
  profile becomes ``incomplete`` only if something else had lapsed (F04 ``requirement_removed``).
- ``restrict_profile``: D9's restriction through ``glow_chat``'s ``restrict_profile``, nested.
- ``restrict_media``: D10's restriction of an approved photo on a report (F05 ``restrict_media``,
  ``moderator``): back to ``review_pending``, delivery withheld, the restriction's ``StaffAudit``
  row kept on the asset as its own revocation record, which the automated check never clears
  (only the staff decision that closes the report does, P07's). It ends with D9's recompute, so
  the restriction of the last approved photo demotes a ``visible`` profile
  (``requirement_removed``).
- ``lift_change_limit``: SV2-L's D7 (OD-64). The changes counted so far in one field stop counting,
  so the member can change it again. For gender, orientation and relationship status no reason is
  asked, and none is taken. For the birth details, whose one count keeps the date's name (SV2-L2;
  OD-103), the staff member gives one. An account whose age state is ``unknown`` is then refused, so
  no lift brings back an account that a date under 18 has reset. One given earlier, while the
  account was an adult's, gives its one return back.
- ``marked_changes``: SV2-L's D6, the marked change-and-revert patterns for P07's review: a read,
  which writes nothing.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from django.db.models import Q

from glow_domain import media as md
from glow_domain import profile_settings as ps
from glow_domain.chat import TransactionProbe
from glow_persistence.models import (
    AccountAgeState,
    MediaAsset,
    Profile,
    ProfileChange,
    StaffAudit,
)
from glow_profiles import change_limits, events, media, recompute, settings_store
from glow_profiles.identity_verification import OrmIdentityVerification
from glow_profiles.operations import _chat_checked, chat
from glow_profiles.tx import (
    FORBIDDEN,
    IDEMPOTENCY_CONFLICT,
    INVALID_REQUEST,
    NOT_FOUND,
    STATE_CONFLICT,
    Refused,
    Result,
    Tx,
    clock,
    lock_account,
    run,
    signal,
)

# SV2-L's D7: the audit row's reason for a lift that asks none (OD-64).
MEMBER_REQUEST = "member_request"
# The most marked changes one read gives. Provisional, as P07's console has no page yet.
MARKED_PAGE = 100


def publish_setting(
    name: str,
    content: Any,
    *,
    staff_subject: str,
    reason: str,
    request_id: UUID,
    probe: TransactionProbe | None = None,
) -> Result:
    return settings_store.publish(
        name,
        content,
        staff_subject=staff_subject,
        reason=reason,
        request_id=request_id,
        probe=probe,
    )


def _audited(
    tx: Tx,
    *,
    staff_subject: str,
    scope: str,
    action: str,
    object_type: str,
    object_id: UUID,
    reason: str,
    request_id: UUID,
    before: int | None,
    after: int | None,
) -> UUID:
    if StaffAudit.objects.filter(request_id=request_id).exists():
        raise Refused(IDEMPOTENCY_CONFLICT, "request_id_used")
    row = StaffAudit.objects.create(
        staff_subject=staff_subject,
        scope=scope,
        action=action,
        object_type=object_type,
        object_id=object_id,
        reason_code=reason,
        request_id=request_id,
        before_version=before,
        after_version=after,
    )
    return UUID(str(row.id))


def _is_staff(staff_subject: str) -> bool:
    return ps.staff_subject_ok(staff_subject) and staff_subject.startswith("staff:")


def _check_staff(staff_subject: str, reason: str | None) -> Result | None:
    if not _is_staff(staff_subject):
        return Result("refused", INVALID_REQUEST, "staff_subject")
    if not ps.reason_ok(reason):
        return Result("refused", INVALID_REQUEST, "reason")
    return None


def approve_without_id(
    account_id: UUID,
    *,
    staff_subject: str,
    reason: str,
    request_id: UUID,
    probe: TransactionProbe | None = None,
) -> Result:
    refused = _check_staff(staff_subject, reason)
    if refused is not None:
        return refused

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        # D19: the recompute's consent.onboarding is taken with identity.staff_approval, in one
        # call, in name order.
        found = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT, ps.STAFF_APPROVAL])
        setting = found[ps.STAFF_APPROVAL]
        signal(tx.probe, "after_locks")
        if setting.content["enabled"] is not True:
            # D18: available only while D2's setting allows it (off at launch); nothing written.
            raise Refused(FORBIDDEN, "staff_approval_off")
        if setting.content["stands_in_for"] != ["identity_verification"]:
            raise Refused(FORBIDDEN, "staff_approval_scope")
        now = clock(tx)
        port = OrmIdentityVerification(now)
        before = port.row(account_id)
        outcome = port.approve_without_id(account_id, staff_subject, reason)
        if outcome.outcome == "refused":
            raise Refused(STATE_CONFLICT, outcome.reason)
        row = port.row(account_id)
        if outcome.outcome == "applied":
            _audited(
                tx,
                staff_subject=staff_subject,
                scope="identity",
                action="approve_without_id",
                object_type="identity_verification",
                object_id=row.id,
                reason=reason,
                request_id=request_id,
                before=None if before is None else int(before.version),
                after=int(row.version),
            )
            events.emit(
                tx,
                events.IDENTITY_VERIFICATION_CHANGED,
                aggregate_id=row.id,
                aggregate_version=int(row.version),
                payload_ref=row.id,
                now=now,
            )
        # D9: the shared recompute (F04 ``requirements_met`` when this meets the last one).
        change = recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
        return Result(outcome.outcome, detail={"state": row.state, "profile": change.after})

    return run(body, probe)


def revoke_approval(
    account_id: UUID,
    *,
    staff_subject: str,
    reason: str,
    request_id: UUID,
    probe: TransactionProbe | None = None,
) -> Result:
    refused = _check_staff(staff_subject, reason)
    if refused is not None:
        return refused

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        # The profile's lock, in the writer's order; the recompute reads it again under it.
        Profile.objects.select_for_update().filter(account_id=account_id).first()
        signal(tx.probe, "after_locks")
        now = clock(tx)
        port = OrmIdentityVerification(now)
        before = port.row(account_id)
        outcome = port.revoke_approval(account_id, staff_subject, reason)
        if outcome.outcome == "refused":
            raise Refused(STATE_CONFLICT, outcome.reason)
        row = port.row(account_id)
        _audited(
            tx,
            staff_subject=staff_subject,
            scope="identity",
            action="revoke_approval",
            object_type="identity_verification",
            object_id=row.id,
            reason=reason,
            request_id=request_id,
            before=None if before is None else int(before.version),
            after=int(row.version),
        )
        events.emit(
            tx,
            events.IDENTITY_VERIFICATION_CHANGED,
            aggregate_id=row.id,
            aggregate_version=int(row.version),
            payload_ref=row.id,
            now=now,
        )
        # D9: the shared recompute (F04 ``requirement_removed`` for a visible profile).
        change = recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
        return Result(
            "applied",
            detail={"state": row.state, "demoted": change.entry == recompute.REQUIREMENT_REMOVED},
        )

    return run(body, probe)


def restrict_profile(
    account_id: UUID,
    *,
    staff_subject: str,
    reason: str,
    request_id: UUID,
    probe: TransactionProbe | None = None,
) -> Result:
    refused = _check_staff(staff_subject, reason)
    if refused is not None:
        return refused

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        signal(tx.probe, "after_locks")
        before = Profile.objects.filter(account_id=account_id).first()
        outcome = _chat_checked(chat().restrict_profile(account_id))
        profile = Profile.objects.filter(account_id=account_id).first()
        if outcome.outcome == "applied":
            _audited(
                tx,
                staff_subject=staff_subject,
                scope="moderation",
                action="restrict_profile",
                object_type="profile",
                object_id=profile.id,
                reason=reason,
                request_id=request_id,
                before=None if before is None else int(before.version),
                after=int(profile.version),
            )
        # glow_chat's writer emits profile_restricted (glow-chat-1) itself.
        return Result(outcome.outcome, detail={"state": profile.state})

    return run(body, probe)


def restrict_media(
    asset_id: UUID,
    *,
    staff_subject: str,
    reason: str,
    request_id: UUID,
    probe: TransactionProbe | None = None,
) -> Result:
    refused = _check_staff(staff_subject, reason)
    if refused is not None:
        return refused
    found = MediaAsset.objects.filter(pk=asset_id).values_list("account_id", flat=True).first()
    if found is None:
        return Result("refused", NOT_FOUND, "asset_missing")
    account_id: UUID = UUID(str(found))

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        # D19: the recompute's consent.onboarding with the media policy, in one call.
        settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT, ps.MEDIA_POLICY])
        asset = media.locked_asset(account_id, asset_id)
        signal(tx.probe, "after_locks")
        now = clock(tx)
        if asset is None:
            raise Refused(NOT_FOUND, "asset_missing")
        if asset.state != md.APPROVED:
            raise Refused(STATE_CONFLICT, "media_not_approved")
        restriction = _audited(
            tx,
            staff_subject=staff_subject,
            scope="moderation",
            action="restrict_media",
            object_type="media_asset",
            object_id=asset.id,
            reason=reason,
            request_id=request_id,
            before=int(asset.version),
            after=int(asset.version) + 1,
        )
        asset = media.transition(tx, asset.id, "restrict_media", now, restriction_ref=restriction)
        # D9: the shared recompute (F04 ``requirement_removed`` for the last approved photo).
        change = recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
        return Result("applied", detail={"state": asset.state, "profile": change.after})

    return run(body, probe)


def lift_change_limit(
    account_id: UUID,
    field: str,
    *,
    staff_subject: str,
    request_id: UUID,
    reason: str | None = None,
    probe: TransactionProbe | None = None,
) -> Result:
    """SV2-L's D7: the changes counted so far in ``field`` stop counting, the corrections of all
    the birth details for ``birth_date``. ``no_change``, with nothing written, when none counts now.
    The audit row names the account and the field, so that an account's earlier lifts can be listed.
    The review's pattern is not touched."""
    of_the_date = field == change_limits.BIRTH_DATE
    if not of_the_date and field not in ps.LIMITED_FIELDS:
        return Result("refused", INVALID_REQUEST, "unknown_limit")
    if not of_the_date and reason is not None:
        # OD-64 asks the member no justification. A lift that gives one is refused whole, so that
        # none is ever kept.
        return Result("refused", INVALID_REQUEST, "reason_not_taken")
    audited_reason = reason if of_the_date else MEMBER_REQUEST
    refused = _check_staff(staff_subject, audited_reason)
    if refused is not None:
        return refused

    def body(tx: Tx) -> Result:
        lock_account(tx, account_id)
        limits = settings_store.read_shared(tx, [ps.CHANGE_LIMITS])[ps.CHANGE_LIMITS].content
        signal(tx.probe, "after_locks")
        now = clock(tx)
        if of_the_date:
            age = AccountAgeState.objects.filter(account_id=account_id).first()
            if age is None or age.state != "self_declared_adult":
                # G-01's question, for P07: who may undo a member's own statement that they are
                # a minor (DM-55; DM-119).
                raise Refused(STATE_CONFLICT, "age_state_unknown")
        if not change_limits.lift(account_id, field, limits, now):
            return Result("no_change")
        _audited(
            tx,
            staff_subject=staff_subject,
            scope="support",
            action="lift_change_limit",
            object_type=f"change_limit.{field}",
            object_id=account_id,
            reason=str(audited_reason),
            request_id=request_id,
            before=None,
            after=None,
        )
        return Result("applied")

    return run(body, probe)


def marked_changes(
    *, staff_subject: str, after: tuple[datetime, UUID] | None = None, limit: int = MARKED_PAGE
) -> Result:
    """SV2-L's D6: the marked changes for P07's review, the oldest first. Each is the account, the
    field and the time, and never a value or a digest. ``after`` is the key the page before gave as
    ``next``, which is ``None`` on the last page. One statement, which locks and writes nothing:
    P07's route decides whether a read is audited."""
    if not _is_staff(staff_subject):
        return Result("refused", INVALID_REQUEST, "staff_subject")
    if not 1 <= limit <= MARKED_PAGE:
        return Result("refused", INVALID_REQUEST, "page_limit")
    rows = ProfileChange.objects.filter(marked=True)
    if after is not None:
        at, key = after
        rows = rows.filter(Q(changed_at__gt=at) | Q(changed_at=at, id__gt=key))
    # One more than the page, to know whether another follows.
    ordered = rows.order_by("changed_at", "id")
    found = list(ordered.values_list("account_id", "field", "changed_at", "id")[: limit + 1])
    page = found[:limit]
    return Result(
        "read",
        detail={
            "marked": [
                {"account_id": account_id, "field": field, "changed_at": at}
                for account_id, field, at, _ in page
            ],
            "next": (page[-1][2], page[-1][3]) if len(found) > limit else None,
        },
    )
