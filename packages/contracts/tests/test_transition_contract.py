"""Acceptance examples against P02 transition oracle, not HTTP/SQL enforcement."""

import json
import sys
import unittest
from dataclasses import replace
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from transition_contract import Context, read_projection, transition  # noqa: E402

OWNER = Context("alice", "owner", "alice")
SYSTEM = Context(None, "system", None)
STAFF = Context(
    "staff",
    "moderator",
    None,
    scopes=frozenset({"moderator:case"}),
    scoped_object_ids=frozenset({"object-1"}),
    policies=frozenset({"A05"}),
)
PARTICIPANT = Context("alice", "participant", None, participant_ids=("alice", "bob"))
ROOT = Path(__file__).resolve().parents[1]
FLOWS_JSON = json.loads((ROOT / "production/flows-v1.json").read_text(encoding="utf-8"))
# The oracle's trusted test prerequisites, as the contract document lists them.
TRUSTED_PREREQUISITES = {
    "consent_current",
    "media_policy",
    "reciprocal_likes",
    "export_complete",
    "purge_verified",
    "staff_approval",
}
# Every SV2 entry and the prerequisites it requires: its policies, and whether it needs
# eligibility. Four prerequisites in all: consent_current, A05, staff_approval and eligibility.
SV2_PREREQUISITES = {
    ("F02", "accept", "accepted", "accepted"): (("consent_current",), False),
    ("F02", "accept_sensitive", "not_given", "accepted"): (("consent_current",), False),
    ("F02", "accept_sensitive", "withdrawn", "accepted"): (("consent_current",), False),
    ("F02", "accept_sensitive", "accepted", "accepted"): (("consent_current",), False),
    ("F02", "withdraw_sensitive", "accepted", "withdrawn"): ((), False),
    ("F02", "adult_check", "unknown", "self_declared_adult"): (("A05",), False),
    ("F02", "adult_check", "self_declared_adult", "self_declared_adult"): (("A05",), False),
    ("F02", "adult_check_failed", "self_declared_adult", "unknown"): ((), False),
    ("F02", "id_check_passed", "unverified", "verified"): ((), False),
    ("F02", "id_check_passed", "staff_approved", "verified"): ((), False),
    ("F02", "approve_without_id", "unverified", "staff_approved"): (
        ("A05", "staff_approval"),
        False,
    ),
    ("F02", "revoke_approval", "staff_approved", "unverified"): (("A05",), False),
    **{
        ("F03", "date_changed", before, "missing"): ((), False)
        for before in ("pending", "ambiguous", "resolved", "unavailable", "unsupported")
    },
    ("F04", "requirement_removed", "visible", "incomplete"): ((), False),
    ("F04", "requirements_met", "incomplete", "visible"): (("A05",), True),
    ("F04", "restrict", "visible", "restricted"): (("A05",), False),
    ("F04", "restrict", "paused", "restricted"): (("A05",), False),
}


class FlowAcceptanceTests(unittest.TestCase):
    def check(self, flow, event, before, after, actor, outcome):
        self.assertEqual(transition(flow, event, before, after, actor), outcome)

    def test_f01_only_maintained_auth_may_verify(self):
        self.check("F01", "verified", "unverified", "active", OWNER, "forbidden")
        self.check(
            "F01",
            "verified",
            "unverified",
            "active",
            Context(None, "auth", None),
            "allowed",
        )
        self.check("F01", "logout", "valid", "revoked", OWNER, "allowed")
        self.check("F01", "recover", "revoked", "valid", OWNER, "forbidden")

    def test_revoked_expired_sessions_cannot_authorize_objects(self):
        for state in ("revoked", "expired"):
            owner = replace(OWNER, session_state=state)
            self.check("F04", "edit", "incomplete", "incomplete", owner, "forbidden")
            self.assertEqual(read_projection("F04", "OwnProfile", owner), "not_found")
            self.check(
                "F15",
                "triage",
                "submitted",
                "triaged",
                replace(STAFF, session_state=state),
                "forbidden",
            )

    def test_f02_consent_version_and_withdrawal(self):
        self.check("F02", "accept", "required", "accepted", OWNER, "policy_unresolved")
        self.check(
            "F02",
            "accept",
            "required",
            "accepted",
            replace(OWNER, policies=frozenset({"consent_current"})),
            "allowed",
        )
        self.check("F02", "withdraw", "accepted", "withdrawn", OWNER, "allowed")

    def test_f03_birth_replacement_invalidates_resolved_state(self):
        self.check("F03", "change", "resolved", "pending", OWNER, "allowed")
        self.check("F03", "resolve", "pending", "resolved", SYSTEM, "policy_unresolved")
        self.check("F03", "resolve", "pending", "resolved", OWNER, "forbidden")

    def test_f04_object_ownership_and_incomplete_profile(self):
        self.check(
            "F04",
            "edit",
            "incomplete",
            "incomplete",
            replace(OWNER, owner_id="bob"),
            "forbidden",
        )
        self.check(
            "F04",
            "complete",
            "incomplete",
            "visible",
            replace(OWNER, policies=frozenset({"A05"}), eligible=False),
            "forbidden",
        )
        self.check(
            "F04",
            "complete",
            "incomplete",
            "visible",
            replace(OWNER, policies=frozenset({"A05"}), eligible=True),
            "allowed",
        )

    def test_f05_quarantine_cannot_be_published_by_uploader(self):
        # SV2 Stage B (its brief's D11; OD-61; DM-53 W5; DM-57 U9): approval and rejection are the
        # automated check's decisions, so F05's approve and reject are the system's, with A05's
        # current policy; staff act only on reports (restrict_media stays the moderator's).
        checked = replace(SYSTEM, policies=frozenset({"A05"}))
        self.check("F05", "approve", "quarantined", "approved", OWNER, "state_conflict")
        self.check("F05", "approve", "quarantined", "approved", checked, "state_conflict")
        self.check("F05", "approve", "review_pending", "approved", OWNER, "forbidden")
        self.check("F05", "approve", "review_pending", "approved", STAFF, "forbidden")
        self.check("F05", "approve", "review_pending", "approved", checked, "allowed")
        self.check("F05", "approve", "review_pending", "approved", SYSTEM, "policy_unresolved")
        self.check("F05", "reject", "review_pending", "rejected", checked, "allowed")
        self.check("F05", "reject", "review_pending", "rejected", STAFF, "forbidden")
        self.check("F05", "reject", "review_pending", "rejected", OWNER, "forbidden")
        self.check("F05", "approve", "removal_pending", "approved", checked, "state_conflict")
        for state in ("quarantined", "review_pending"):
            self.check("F05", "remove", state, "removal_pending", OWNER, "allowed")
        self.check("F05", "purged", "removal_pending", "removed", OWNER, "forbidden")

    def test_sv2r_f05_system_transitions_out_of_approved(self):
        # SV2-R (its brief's R2 and acceptance check 8; OD-68; DM-84 section 5; DM-91 4.3): the
        # recheck's two transitions out of approved, the check's decision on a photo approved
        # while its toggle was off, are the system's with A05; no member or staff makes them, and
        # every other unlisted transition out of approved is still forbidden.
        checked = replace(SYSTEM, policies=frozenset({"A05"}))
        self.check("F05", "approve", "approved", "approved", checked, "allowed")
        self.check("F05", "reject", "approved", "rejected", checked, "allowed")
        for actor in (OWNER, STAFF, PARTICIPANT):
            with self.subTest(actor=actor.role):
                self.check("F05", "approve", "approved", "approved", actor, "forbidden")
                self.check("F05", "reject", "approved", "rejected", actor, "forbidden")
        self.check("F05", "approve", "approved", "approved", SYSTEM, "policy_unresolved")
        self.check("F05", "reject", "approved", "rejected", SYSTEM, "policy_unresolved")
        for event, after in (
            ("approve", "rejected"),
            ("reject", "approved"),
            ("reject", "review_pending"),
            ("approve", "review_pending"),
            ("review", "review_pending"),
            ("uploaded", "quarantined"),
            ("purged", "removed"),
        ):
            with self.subTest(event=event, after=after):
                self.check("F05", event, "approved", after, checked, "state_conflict")
        out_of_approved = {
            (rule["event"], rule["to"], rule["role"], tuple(rule["policies"]))
            for flow in FLOWS_JSON["flows"]
            if flow["id"] == "F05"
            for rule in flow["transitions"]
            if rule["from"] == "approved"
        }
        self.assertEqual(
            out_of_approved,
            {
                ("reorder", "approved", "owner", ()),
                ("remove", "removal_pending", "owner", ()),
                ("restrict_media", "review_pending", "moderator", ("A05",)),
                ("approve", "approved", "system", ("A05",)),
                ("reject", "rejected", "system", ("A05",)),
            },
        )

    def test_f05_private_collection_requires_current_owner_session(self):
        self.assertEqual(read_projection("F05", "MediaCollection", OWNER), "allowed")
        for context in (
            replace(OWNER, actor_id="other-owner"),
            replace(OWNER, session_state="revoked"),
            replace(OWNER, session_state="expired"),
            STAFF,
            SYSTEM,
            Context(None, "provider", None),
            Context(None, "public", None),
        ):
            with self.subTest(context=context):
                self.assertEqual(read_projection("F05", "MediaCollection", context), "not_found")

    def test_f06_resume_is_not_automatic(self):
        self.check("F06", "pause", "visible", "paused", OWNER, "allowed")
        self.check(
            "F06",
            "resume",
            "paused",
            "visible",
            replace(OWNER, policies=frozenset({"A05"})),
            "forbidden",
        )

    def test_f07_empty_is_not_provider_ready_or_contact(self):
        self.check("F07", "no_results", "pending", "empty", SYSTEM, "allowed")
        self.check(
            "F07",
            "eligible_results",
            "pending",
            "ready",
            replace(SYSTEM, policies=frozenset({"A05"})),
            "forbidden",
        )
        self.check("F07", "match", "ready", "active", OWNER, "state_conflict")

    def test_f08_repeated_like_stale_version_and_resurfacing(self):
        allowed = replace(OWNER, eligible=True)
        self.check("F08", "like", "liked", "liked", allowed, "allowed")
        self.check(
            "F08",
            "like",
            "liked",
            "liked",
            replace(allowed, current_version=2),
            "stale_version",
        )
        self.check("F08", "like", "passed", "liked", allowed, "policy_unresolved")

    def test_f09_reciprocal_like_is_server_fact(self):
        self.check(
            "F09",
            "reciprocal",
            "none",
            "active",
            replace(OWNER, eligible=True, policies=frozenset({"reciprocal_likes"})),
            "forbidden",
        )
        self.check(
            "F09",
            "reciprocal",
            "none",
            "active",
            replace(SYSTEM, eligible=True, policies=frozenset({"reciprocal_likes"})),
            "allowed",
        )

    def test_f10_unmatch_membership_and_no_rematch(self):
        self.check("F10", "unmatch", "active", "unmatched", PARTICIPANT, "allowed")
        self.check(
            "F10",
            "unmatch",
            "active",
            "unmatched",
            replace(PARTICIPANT, actor_id="charlie"),
            "forbidden",
        )
        self.check("F10", "rematch", "unmatched", "active", PARTICIPANT, "state_conflict")

    def test_f11_matched_contact_and_current_eligibility_are_both_required(self):
        allowed = replace(
            PARTICIPANT, eligible=True, active_match=True, policies=frozenset({"A08"})
        )
        self.check("F11", "submit", "none", "pending", allowed, "allowed")
        self.check(
            "F11",
            "submit",
            "none",
            "pending",
            replace(allowed, active_match=False),
            "forbidden",
        )
        self.check(
            "F11",
            "submit",
            "none",
            "pending",
            replace(allowed, eligible=False),
            "forbidden",
        )
        self.check(
            "F11",
            "submit",
            "none",
            "pending",
            replace(allowed, policies=frozenset()),
            "policy_unresolved",
        )

    def test_f11_read_cursor_moves_only_for_a_matched_eligible_participant(self):
        # P06.2 C1: the read-cursor command authorizes as a send does (point c).
        allowed = replace(PARTICIPANT, eligible=True, active_match=True)
        self.check("F11", "read", "behind", "current", allowed, "allowed")
        for denied in (
            replace(allowed, active_match=False),
            replace(allowed, eligible=False),
            replace(allowed, actor_id="charlie"),
            replace(allowed, session_state="revoked"),
        ):
            self.check("F11", "read", "behind", "current", denied, "forbidden")
        self.check("F11", "read", "current", "behind", allowed, "state_conflict")
        self.assertEqual(
            read_projection(
                "F11", "MessagePage", replace(PARTICIPANT, actor_id="charlie")
            ),
            "not_found",
        )
        self.assertEqual(read_projection("F11", "ConversationList", PARTICIPANT), "allowed")

    def test_f12_device_owner_and_session_revocation(self):
        self.check(
            "F12",
            "rotate",
            "active",
            "active",
            replace(OWNER, owner_id="bob"),
            "forbidden",
        )
        self.check("F12", "logout", "active", "revoked", SYSTEM, "allowed")

    def test_f13_unblock_does_not_restore_contact(self):
        self.check("F13", "block", "none", "active", OWNER, "allowed")
        self.check("F13", "unblock", "active", "removed", OWNER, "allowed")
        self.check("F13", "unblock", "active", "matched", OWNER, "state_conflict")

    def test_f14_report_remains_available_when_pair_ineligible(self):
        self.check(
            "F14",
            "submit",
            "none",
            "submitted",
            replace(OWNER, eligible=False),
            "allowed",
        )
        self.assertEqual(
            read_projection("F14", "ReportReceipt", replace(OWNER, owner_id="bob")),
            "not_found",
        )

    def test_f15_case_scope_role_separation_and_private_projection(self):
        self.check("F15", "triage", "submitted", "triaged", STAFF, "allowed")
        self.check(
            "F15",
            "triage",
            "submitted",
            "triaged",
            replace(STAFF, object_id="another-case"),
            "forbidden",
        )
        self.check(
            "F15",
            "triage",
            "submitted",
            "triaged",
            replace(STAFF, role="support"),
            "forbidden",
        )
        self.assertEqual(read_projection("F15", "StaffCaseProjection", OWNER), "not_found")
        self.assertEqual(read_projection("F15", "AppealProjection", OWNER), "allowed")

    def test_f16_support_cannot_use_moderation_privilege(self):
        support = Context(
            "staff",
            "support",
            None,
            scopes=frozenset({"support:case"}),
            scoped_object_ids=frozenset({"object-1"}),
            policies=frozenset({"A05"}),
        )
        self.check("F16", "work", "open", "in_progress", support, "allowed")
        self.assertEqual(read_projection("F15", "StaffCaseProjection", support), "not_found")
        self.assertEqual(
            read_projection("F16", "SupportProjection", replace(OWNER, owner_id="bob")),
            "not_found",
        )

    def test_f17_export_cannot_be_claimed_ready_when_partial(self):
        self.check("F17", "complete", "preparing", "ready", SYSTEM, "policy_unresolved")
        self.check("F17", "expire", "ready", "expired", SYSTEM, "allowed")
        self.assertEqual(
            read_projection("F17", "ExportProjection", replace(OWNER, owner_id="bob")),
            "not_found",
        )

    def test_f18_revocation_precedes_policy_dependent_purge(self):
        self.check("F18", "revoke", "requested", "access_revoked", SYSTEM, "allowed")
        self.check("F18", "complete", "purging", "completed", SYSTEM, "policy_unresolved")
        self.check("F18", "retry", "completed", "purging", SYSTEM, "state_conflict")
        self.check(
            "F18",
            "request",
            "none",
            "requested",
            Context(None, "public", None),
            "forbidden",
        )

    def test_f19_mobile_recovery_is_not_authorization(self):
        client = Context(None, "presentation", None)
        self.check("F19", "reload", "stale", "loading", client, "allowed")
        self.check("F08", "like", "none", "liked", client, "forbidden")

    def test_f20_no_entitlement_activation(self):
        for role in (OWNER, SYSTEM, STAFF):
            self.check("F20", "purchase", "disabled", "active", role, "state_conflict")


class CrossArtifactRegressionTests(unittest.TestCase):
    def test_same_installation_may_reregister_only_with_current_session(self):
        self.assertEqual(transition("F12", "register", "revoked", "active", OWNER), "allowed")
        self.assertEqual(
            transition(
                "F12", "register", "revoked", "active", replace(OWNER, session_state="revoked")
            ),
            "forbidden",
        )

    def test_owner_can_correct_unresolved_inputs_without_resolver_permission(self):
        for state in ("unsupported", "pending", "unavailable"):
            self.assertEqual(transition("F03", "correct", state, "pending", OWNER), "allowed")
            self.assertEqual(
                transition("F03", "correct", state, "resolved", OWNER), "state_conflict"
            )
            self.assertEqual(
                transition("F03", "correct", state, "pending", replace(OWNER, owner_id="bob")),
                "forbidden",
            )

    def test_clearing_bio_cannot_remove_visibility(self):
        # SV2-S (D5; OD-114): a profile shows without words, so the owner's edit leaves a visible
        # one visible, and nothing of an edit is a transition to incomplete.
        eligible = replace(OWNER, eligible=True)
        self.assertEqual(transition("F04", "edit", "visible", "visible", eligible), "allowed")
        self.assertEqual(
            transition("F04", "edit", "visible", "incomplete", OWNER), "state_conflict"
        )

    def test_restrict_media_requires_case_and_asset_scope_and_selected_policy(self):
        for flow, before, after in (
            ("F15", "investigating", "investigating"),
            ("F05", "approved", "review_pending"),
        ):
            self.assertEqual(transition(flow, "restrict_media", before, after, STAFF), "allowed")
            self.assertEqual(
                transition(
                    flow, "restrict_media", before, after, replace(STAFF, policies=frozenset())
                ),
                "policy_unresolved",
            )
            self.assertEqual(
                transition(
                    flow,
                    "restrict_media",
                    before,
                    after,
                    replace(STAFF, object_id="another-object"),
                ),
                "forbidden",
            )

    def test_deletion_immediately_revokes_account_and_profile_before_purge(self):
        self.assertEqual(
            transition("F01", "deletion_requested", "active", "deletion_pending", SYSTEM), "allowed"
        )
        self.assertEqual(
            transition("F04", "deletion_requested", "visible", "removed", SYSTEM), "allowed"
        )
        self.assertEqual(
            transition("F01", "purge_completed", "deletion_pending", "deleted", SYSTEM),
            "policy_unresolved",
        )


class SV2StageATransitionTests(unittest.TestCase):
    """SV2 Stage A (its brief's D11; DM-53's W5): each new entry with an allowed and a forbidden
    example. Staff act as moderator; the identity verification company's verdict is the
    provider's; the demotion that follows another write is the system's."""

    def check(self, flow, event, before, after, actor, outcome):
        self.assertEqual(transition(flow, event, before, after, actor), outcome)

    def test_f02_sensitive_consent_has_events_of_its_own(self):
        current = replace(OWNER, policies=frozenset({"consent_current"}))
        for before in ("not_given", "withdrawn"):
            self.check("F02", "accept_sensitive", before, "accepted", current, "allowed")
            self.check(
                "F02",
                "accept_sensitive",
                before,
                "accepted",
                replace(current, owner_id="bob"),
                "forbidden",
            )
        self.check("F02", "accept_sensitive", "not_given", "accepted", OWNER, "policy_unresolved")
        self.check("F02", "withdraw_sensitive", "accepted", "withdrawn", OWNER, "allowed")
        self.check("F02", "withdraw_sensitive", "accepted", "withdrawn", SYSTEM, "forbidden")
        # An optional consent never starts as required, and no rule repeats the onboarding one.
        self.check("F02", "accept_sensitive", "required", "accepted", current, "state_conflict")
        self.check("F02", "accept", "not_given", "accepted", current, "state_conflict")
        self.check("F02", "withdraw_sensitive", "not_given", "withdrawn", OWNER, "state_conflict")

    def test_f02_adult_check(self):
        a05 = replace(OWNER, policies=frozenset({"A05"}))
        for before in ("unknown", "self_declared_adult"):
            self.check("F02", "adult_check", before, "self_declared_adult", a05, "allowed")
            self.check(
                "F02",
                "adult_check",
                before,
                "self_declared_adult",
                replace(a05, owner_id="bob"),
                "forbidden",
            )
        self.check(
            "F02", "adult_check", "unknown", "self_declared_adult", OWNER, "policy_unresolved"
        )
        self.check("F02", "adult_check_failed", "self_declared_adult", "unknown", OWNER, "allowed")
        self.check(
            "F02", "adult_check_failed", "self_declared_adult", "unknown", SYSTEM, "forbidden"
        )
        self.check("F02", "adult_check_failed", "unknown", "unknown", OWNER, "state_conflict")

    def test_f02_identity_verification_and_staff_approval(self):
        provider = Context(None, "provider", None)
        for before in ("unverified", "staff_approved"):
            self.check("F02", "id_check_passed", before, "verified", provider, "allowed")
            self.check("F02", "id_check_passed", before, "verified", OWNER, "forbidden")
        allowed = replace(STAFF, policies=frozenset({"A05", "staff_approval"}))
        self.check("F02", "approve_without_id", "unverified", "staff_approved", allowed, "allowed")
        # The setting off: the trusted prerequisite staff_approval is missing.
        self.check(
            "F02", "approve_without_id", "unverified", "staff_approved", STAFF, "policy_unresolved"
        )
        self.check("F02", "approve_without_id", "unverified", "staff_approved", OWNER, "forbidden")
        self.check(
            "F02",
            "approve_without_id",
            "unverified",
            "staff_approved",
            replace(allowed, object_id="another-account"),
            "forbidden",
        )
        self.check(
            "F02", "approve_without_id", "verified", "staff_approved", allowed, "state_conflict"
        )
        self.check("F02", "revoke_approval", "staff_approved", "unverified", STAFF, "allowed")
        self.check("F02", "revoke_approval", "staff_approved", "unverified", OWNER, "forbidden")
        # Neither event can be read as F01's email verification, nor F01's as theirs.
        self.check("F01", "id_check_passed", "unverified", "verified", provider, "state_conflict")
        self.check(
            "F02", "verified", "unverified", "active", Context(None, "auth", None), "state_conflict"
        )

    def test_f03_a_new_eligibility_date_makes_the_birth_input_missing(self):
        for before in ("pending", "ambiguous", "resolved", "unavailable", "unsupported"):
            self.check("F03", "date_changed", before, "missing", OWNER, "allowed")
            self.check(
                "F03",
                "date_changed",
                before,
                "missing",
                replace(OWNER, owner_id="bob"),
                "forbidden",
            )
        self.check("F03", "date_changed", "missing", "missing", OWNER, "state_conflict")
        # missing has one way out, the owner's submit, so no engine path resolves it.
        self.check("F03", "submit", "missing", "pending", OWNER, "allowed")
        self.check("F03", "resolve", "missing", "resolved", SYSTEM, "state_conflict")

    def test_f04_requirement_removed_is_the_systems_demotion(self):
        self.check("F04", "requirement_removed", "visible", "incomplete", SYSTEM, "allowed")
        self.check("F04", "requirement_removed", "visible", "incomplete", OWNER, "forbidden")
        self.check("F04", "requirement_removed", "paused", "incomplete", SYSTEM, "state_conflict")
        # SV2-S (D5): it is the only one. The owner's own edit takes no profile out of sight.
        self.check("F04", "edit", "visible", "incomplete", OWNER, "state_conflict")

    def test_f04_requirements_met_is_the_systems_completion(self):
        # SV2 Stage A, correction C1 (DM-54, Y4): the completion that follows a write in another
        # flow (D9's recompute), as requirement_removed is the demotion that follows one.
        met = replace(SYSTEM, eligible=True, policies=frozenset({"A05"}))
        self.check("F04", "requirements_met", "incomplete", "visible", met, "allowed")
        self.check(
            "F04",
            "requirements_met",
            "incomplete",
            "visible",
            replace(met, role="owner"),
            "forbidden",
        )
        self.check(
            "F04",
            "requirements_met",
            "incomplete",
            "visible",
            replace(OWNER, eligible=True),
            "forbidden",
        )
        self.check("F04", "requirements_met", "incomplete", "visible", SYSTEM, "policy_unresolved")
        self.check(
            "F04",
            "requirements_met",
            "incomplete",
            "visible",
            replace(met, eligible=False),
            "forbidden",
        )
        self.check("F04", "requirements_met", "paused", "visible", met, "state_conflict")
        # A completion in an F04 owner command keeps the owner's complete.
        self.check(
            "F04",
            "complete",
            "incomplete",
            "visible",
            replace(OWNER, eligible=True, policies=frozenset({"A05"})),
            "allowed",
        )

    def test_f04_restrict_is_the_moderators(self):
        # SV2 Stage A, correction C1 (DM-54, Y4): SV2's staff operation, through glow_chat's
        # writer, from visible and from paused.
        for before in ("visible", "paused"):
            self.check("F04", "restrict", before, "restricted", STAFF, "allowed")
            self.check("F04", "restrict", before, "restricted", OWNER, "forbidden")
            self.check(
                "F04",
                "restrict",
                before,
                "restricted",
                replace(STAFF, object_id="another-profile"),
                "forbidden",
            )
            self.check(
                "F04",
                "restrict",
                before,
                "restricted",
                replace(STAFF, policies=frozenset()),
                "policy_unresolved",
            )
        for before in ("incomplete", "restricted", "removed"):
            self.check("F04", "restrict", before, "restricted", STAFF, "state_conflict")

    def test_f02_reacceptance_at_a_newer_version(self):
        # SV2 Stage A, correction C2 (DM-55, finding 14, under W5): both consent writers accept a
        # newer version from accepted. The current version is the trusted prerequisite
        # consent_current; an old version lacks it.
        current = replace(OWNER, policies=frozenset({"consent_current"}))
        for event in ("accept", "accept_sensitive"):
            with self.subTest(event=event):
                self.check("F02", event, "accepted", "accepted", current, "allowed")
                # An old version: refused before anything is decided.
                self.check("F02", event, "accepted", "accepted", OWNER, "policy_unresolved")
                self.check(
                    "F02",
                    event,
                    "accepted",
                    "accepted",
                    replace(current, owner_id="bob"),
                    "forbidden",
                )
                self.check("F02", event, "accepted", "accepted", SYSTEM, "forbidden")

    def test_sv2_registry_prerequisites_are_pinned(self):
        # SV2 Stage A, correction C2 (finding 15): each prerequisite SV2's entries require, pinned
        # entry by entry, and the oracle's trusted test prerequisites pinned to the contract
        # document's list, which SV2 extended with staff_approval.
        flows = {flow["id"]: flow for flow in FLOWS_JSON["flows"]}
        found = {
            (flow, rule["event"], rule["from"], rule["to"]): (
                tuple(rule["policies"]),
                rule["eligible"],
            )
            for flow in ("F02", "F03", "F04")
            for rule in flows[flow]["transitions"]
            if (flow, rule["event"], rule["from"], rule["to"]) in SV2_PREREQUISITES
        }
        self.assertEqual(found, SV2_PREREQUISITES)
        used = {
            policy
            for flow in FLOWS_JSON["flows"]
            for rule in flow["transitions"]
            for policy in rule["policies"]
        }
        trusted = {policy for policy in used if not policy[:1] == "A"}
        self.assertEqual(trusted, TRUSTED_PREREQUISITES)
        document = (ROOT.parents[1] / "docs/architecture/production-contracts.md").read_text(
            encoding="utf-8"
        )
        sentence = next(
            line for line in document.splitlines() if "explicit trusted test prerequisites" in line
        )
        listed = sentence.split(" in the oracle are explicit trusted test prerequisites")[0]
        named = {name for name in listed.split("`")[1::2] if "." not in name}
        self.assertEqual(named, TRUSTED_PREREQUISITES)

    def test_sv2_projections_are_the_owners_only(self):
        for flow, definition in (
            ("F02", "OwnSensitiveConsent"),
            ("F02", "OwnAgeState"),
            ("F04", "OwnProfileFields"),
            ("F04", "OwnFilters"),
            ("F04", "OwnArea"),
            ("F04", "NearestArea"),
            ("F04", "ProfileCatalog"),
            ("F04", "OwnCompletion"),
        ):
            with self.subTest(definition=definition):
                self.assertEqual(read_projection(flow, definition, OWNER), "allowed")
                for context in (
                    replace(OWNER, actor_id="other-owner"),
                    replace(OWNER, session_state="revoked"),
                    STAFF,
                    SYSTEM,
                    Context(None, "provider", None),
                    Context(None, "public", None),
                ):
                    self.assertEqual(read_projection(flow, definition, context), "not_found")

    def test_sv3_card_page_is_the_viewers_own(self):
        # SV3 Stage A (its brief's D13 (a); DM-60 Q12): F07's new response, CandidateCardPage, is
        # projected to the viewer, its owner, only, as CandidatePage is. The allowed example is the
        # viewer with a valid session; the forbidden ones are another member, a revoked session,
        # staff, the system, a provider and the public.
        self.assertEqual(read_projection("F07", "CandidateCardPage", OWNER), "allowed")
        for context in (
            replace(OWNER, actor_id="other-viewer"),
            replace(OWNER, session_state="revoked"),
            STAFF,
            SYSTEM,
            Context(None, "provider", None),
            Context(None, "public", None),
        ):
            with self.subTest(context=context):
                self.assertEqual(
                    read_projection("F07", "CandidateCardPage", context), "not_found"
                )
        # No existing entry changes: F07's request, its first response, its transitions and the
        # existing page's projection stay as they were.
        flow = {flow["id"]: flow for flow in FLOWS_JSON["flows"]}["F07"]
        self.assertEqual(flow["request_contracts"], ["PageRequest"])
        # AC3-A (its brief's D2): the page in one piece, PersonCardPage, joined after it.
        self.assertEqual(
            flow["response_contracts"], ["CandidatePage", "CandidateCardPage", "PersonCardPage"]
        )
        self.assertEqual(flow["projection_roles"]["CandidatePage"], ["owner"])
        found = [(r["event"], r["from"], r["to"], r["role"]) for r in flow["transitions"]]
        self.assertEqual(
            found,
            [
                ("request", "none", "pending", "owner"),
                ("eligible_results", "pending", "ready", "system"),
                ("no_results", "pending", "empty", "system"),
                ("outage", "pending", "unavailable", "system"),
                ("invalidate", "ready", "stale", "system"),
                ("refresh", "stale", "pending", "owner"),
            ],
        )

    def test_sv3_undo_is_the_actors_own_and_additive(self):
        # SV3 Stage B (its brief's D12 and D13; DM-60): F08 gains D12's undo, the owner's
        # withdrawal of their own pass (`undo` from `passed` to `withdrawn`, with A05 and no
        # eligibility), and the like and the pass that may follow it (from `withdrawn`, each with
        # current eligibility), as three new entries after the existing five. Each has an allowed
        # example and forbidden ones: another member, a revoked session, staff, the system, a
        # missing A05, a stale version and denied or unknown eligibility.
        undo = replace(OWNER, policies=frozenset({"A05"}))
        self.check("F08", "undo", "passed", "withdrawn", undo, "allowed")
        for context, outcome in (
            (replace(undo, actor_id="other-member"), "forbidden"),
            (replace(undo, session_state="revoked"), "forbidden"),
            (STAFF, "forbidden"),
            (replace(SYSTEM, policies=frozenset({"A05"})), "forbidden"),
            (OWNER, "policy_unresolved"),
            (replace(undo, current_version=2), "stale_version"),
        ):
            with self.subTest(event="undo", context=context):
                self.check("F08", "undo", "passed", "withdrawn", context, outcome)
        # Only a pass is withdrawn, once, and the row is kept (never back to `none`).
        for before, after in (
            ("liked", "withdrawn"),
            ("withdrawn", "withdrawn"),
            ("none", "withdrawn"),
            ("passed", "none"),
            ("passed", "passed"),
        ):
            with self.subTest(event="undo", before=before, after=after):
                self.check("F08", "undo", before, after, undo, "state_conflict")
        for event, after in (("like", "liked"), ("pass", "passed")):
            allowed = replace(OWNER, eligible=True)
            with self.subTest(event=event):
                self.check("F08", event, "withdrawn", after, allowed, "allowed")
                for context, outcome in (
                    (replace(allowed, actor_id="other-member"), "forbidden"),
                    (replace(allowed, session_state="revoked"), "forbidden"),
                    (replace(STAFF, eligible=True), "forbidden"),
                    (replace(SYSTEM, eligible=True), "forbidden"),
                    (replace(allowed, current_version=2), "stale_version"),
                    (replace(OWNER, eligible=None), "forbidden"),
                    (replace(OWNER, eligible=False), "forbidden"),
                ):
                    with self.subTest(context=context):
                        self.check("F08", event, "withdrawn", after, context, outcome)
        # A pass over a like stays refused (D9: F08 has no such entry), and unmatch stays final
        # (D12: rematch is not built), on F09 and on F10.
        eligible_owner = replace(OWNER, eligible=True)
        self.check("F08", "pass", "liked", "passed", eligible_owner, "state_conflict")
        for flow_id, context in (
            ("F09", replace(SYSTEM, eligible=True, policies=frozenset({"reciprocal_likes"}))),
            ("F09", replace(PARTICIPANT, eligible=True)),
            ("F10", PARTICIPANT),
        ):
            with self.subTest(event="rematch", flow=flow_id, context=context):
                self.check(flow_id, "rematch", "unmatched", "active", context, "state_conflict")
        # The new outcome is the actor's own: projected to the owner only.
        self.assertEqual(read_projection("F08", "InteractionUndoOutcome", OWNER), "allowed")
        for context in (
            replace(OWNER, actor_id="other-member"),
            replace(OWNER, session_state="revoked"),
            PARTICIPANT,
            STAFF,
            SYSTEM,
            Context(None, "provider", None),
            Context(None, "public", None),
        ):
            with self.subTest(projection="InteractionUndoOutcome", context=context):
                self.assertEqual(
                    read_projection("F08", "InteractionUndoOutcome", context), "not_found"
                )
        # Additive: F08's first five transitions, its first request and response contracts and
        # InteractionOutcome's projection are as before, the three new entries follow them, and
        # F07, F09, F10 and F13 are unchanged. Rewritten by SV3 Stage B's correction B-C1 (DM-74):
        # F08's and F13's response lists and projection roles gain the own-versions read's
        # OwnInteractionVersions, projected to the owner; no transition of either changes, and
        # F07 and F09 stay exactly as they were. Extended by SV4 A1 (its brief's D4; DM-75,
        # DM-96): F10's three unmatch rows stay as they were, in their order, and one row follows
        # them, the block's effect on an active match (block, active to unmatched), with the role
        # and flags of F10's unmatch rows; no row is removed, since the mobile fixture adapter
        # looks up F10's rows while it runs. Extended by SV4 A2 (its brief's D9): F09's response
        # list and projection roles gain the match list's MatchList, projected to the participant;
        # no transition of F09 changes. Extended by AC3-A (its brief's D2): F07 gains
        # PersonCardPage, projected to the owner, and F09 gains OwnMatches and MatchedPerson,
        # projected to the participant; no transition of either changes.
        flows = {flow["id"]: flow for flow in FLOWS_JSON["flows"]}

        def entries(flow_id):
            return [
                (
                    r["event"],
                    r["from"],
                    r["to"],
                    r["role"],
                    r["eligible"],
                    tuple(r["policies"]),
                    r["active_match"],
                )
                for r in flows[flow_id]["transitions"]
            ]

        f08 = flows["F08"]
        self.assertEqual(f08["request_contracts"], ["InteractionIntent", "InteractionUndoIntent"])
        self.assertEqual(
            f08["response_contracts"],
            ["InteractionOutcome", "InteractionUndoOutcome", "OwnInteractionVersions"],
        )
        self.assertEqual(
            f08["projection_roles"],
            {
                "InteractionOutcome": ["owner"],
                "InteractionUndoOutcome": ["owner"],
                "OwnInteractionVersions": ["owner"],
            },
        )
        self.assertEqual(
            entries("F08"),
            [
                ("like", "none", "liked", "owner", True, (), False),
                ("pass", "none", "passed", "owner", True, (), False),
                ("like", "liked", "liked", "owner", True, (), False),
                ("pass", "passed", "passed", "owner", True, (), False),
                ("like", "passed", "liked", "owner", True, ("A05",), False),
                ("undo", "passed", "withdrawn", "owner", False, ("A05",), False),
                ("like", "withdrawn", "liked", "owner", True, (), False),
                ("pass", "withdrawn", "passed", "owner", True, (), False),
            ],
        )
        unchanged = {
            "F07": (
                ["PageRequest"],
                ["CandidatePage", "CandidateCardPage", "PersonCardPage"],
                {
                    "CandidatePage": ["owner"],
                    "CandidateCardPage": ["owner"],
                    "PersonCardPage": ["owner"],
                },
                [
                    ("request", "none", "pending", "owner", False, (), False),
                    ("eligible_results", "pending", "ready", "system", True, ("A05",), False),
                    ("no_results", "pending", "empty", "system", False, (), False),
                    ("outage", "pending", "unavailable", "system", False, (), False),
                    ("invalidate", "ready", "stale", "system", False, (), False),
                    ("refresh", "stale", "pending", "owner", False, (), False),
                ],
            ),
            "F09": (
                ["InteractionIntent", "OwnedObjectRequest"],
                # SV4 A2 (its brief's D9): the match list, projected to the participant. AC3-A:
                # the one list with names, and a matched person's page.
                ["MatchProjection", "MatchList", "OwnMatches", "MatchedPerson"],
                {
                    "MatchProjection": ["participant"],
                    "MatchList": ["participant"],
                    "OwnMatches": ["participant"],
                    "MatchedPerson": ["participant"],
                },
                [
                    ("reciprocal", "none", "active", "system", True, ("reciprocal_likes",), False),
                    ("restrict", "active", "restricted", "system", False, (), False),
                ],
            ),
            "F10": (
                ["UnmatchIntent"],
                ["MatchProjection"],
                {"MatchProjection": ["participant"]},
                [
                    ("unmatch", "active", "unmatched", "participant", False, (), False),
                    ("unmatch", "restricted", "unmatched", "participant", False, (), False),
                    ("unmatch", "unmatched", "unmatched", "participant", False, (), False),
                    ("block", "active", "unmatched", "participant", False, (), False),
                ],
            ),
            "F13": (
                ["BlockIntent"],
                ["BlockOutcome", "OwnInteractionVersions"],
                {"BlockOutcome": ["owner"], "OwnInteractionVersions": ["owner"]},
                [
                    ("block", "none", "active", "owner", False, (), False),
                    ("block", "active", "active", "owner", False, (), False),
                    ("unblock", "active", "removed", "owner", False, (), False),
                    ("block", "removed", "active", "owner", False, (), False),
                ],
            ),
        }
        for flow_id, (requests, responses, roles, transitions) in unchanged.items():
            with self.subTest(flow=flow_id):
                flow = flows[flow_id]
                self.assertEqual(
                    (
                        flow["request_contracts"],
                        flow["response_contracts"],
                        flow["projection_roles"],
                        entries(flow_id),
                    ),
                    (requests, responses, roles, transitions),
                )

    def test_sv3_own_versions_are_the_actors_own_and_additive(self):
        # SV3 Stage B's correction B-C1 (its brief's D13, "The actor's own versions"; DM-74): the
        # own-versions read's OwnInteractionVersions joins F08's and F13's responses, projected to
        # the actor, its owner, only. The allowed example is the owner with a valid session; the
        # forbidden ones are the other member (who never sees the actor's like, pass or block), a
        # participant of the pair's match, a revoked session, staff, the system, a provider and
        # the public. It adds a response only: no request contract and no transition.
        for flow_id in ("F08", "F13"):
            with self.subTest(flow=flow_id):
                self.assertEqual(
                    read_projection(flow_id, "OwnInteractionVersions", OWNER), "allowed"
                )
                for context in (
                    replace(OWNER, actor_id="other-member"),
                    replace(OWNER, session_state="revoked"),
                    PARTICIPANT,
                    STAFF,
                    SYSTEM,
                    Context(None, "provider", None),
                    Context(None, "public", None),
                ):
                    with self.subTest(context=context):
                        self.assertEqual(
                            read_projection(flow_id, "OwnInteractionVersions", context),
                            "not_found",
                        )
        flows = {flow["id"]: flow for flow in FLOWS_JSON["flows"]}
        self.assertEqual(
            [
                flow_id
                for flow_id, flow in flows.items()
                if "OwnInteractionVersions" in flow["response_contracts"]
            ],
            ["F08", "F13"],
        )
        for flow in flows.values():
            with self.subTest(flow=flow["id"]):
                self.assertNotIn("OwnInteractionVersions", flow["request_contracts"])
                for rule in flow["transitions"]:
                    self.assertNotIn("own_versions", rule["event"])


class SV4StageATwoContractTests(unittest.TestCase):
    """SV4 A2 (its brief's D9): ``ConversationSummary.state`` gains ``read_only``, one state for
    every cause the read rule serves read-only, with its count and marker kept; and the new
    ``MatchList`` joins F09's responses, projected to the participant only. Neither adds a
    request contract or a transition."""

    def test_read_only_is_one_state_with_its_count_and_marker(self):
        schema = json.loads((ROOT / "production/gapp-api-v1.schema.json").read_text())
        summary = schema["$defs"]["ConversationSummary"]
        self.assertEqual(summary["properties"]["state"]["enum"], ["open", "closed", "read_only"])
        # Only ``closed`` drops the count and the marker.
        self.assertEqual(
            [rule["if"]["properties"]["state"] for rule in summary["allOf"]],
            [{"const": "closed"}],
        )

    def test_the_match_list_is_the_participants_and_additive(self):
        self.assertEqual(read_projection("F09", "MatchList", PARTICIPANT), "allowed")
        for context in (
            replace(PARTICIPANT, actor_id="carol"),
            replace(PARTICIPANT, session_state="revoked"),
            OWNER,
            STAFF,
            SYSTEM,
            Context(None, "provider", None),
            Context(None, "public", None),
        ):
            with self.subTest(context=context):
                self.assertEqual(read_projection("F09", "MatchList", context), "not_found")
        flows = {flow["id"]: flow for flow in FLOWS_JSON["flows"]}
        self.assertEqual(
            [flow_id for flow_id, flow in flows.items() if "MatchList" in flow["response_contracts"]],
            ["F09"],
        )
        for flow in flows.values():
            with self.subTest(flow=flow["id"]):
                self.assertNotIn("MatchList", flow["request_contracts"])
        schema = json.loads((ROOT / "production/gapp-api-v1.schema.json").read_text())
        listed = schema["$defs"]["MatchList"]
        self.assertEqual(listed["required"], ["kind", "matches"])
        self.assertEqual(listed["properties"]["kind"], {"const": "match_list"})
        self.assertEqual(listed["properties"]["matches"]["maxItems"], 200)
        self.assertEqual(
            listed["properties"]["matches"]["items"], {"$ref": "#/$defs/MatchProjection"}
        )
        self.assertFalse(listed["additionalProperties"])
        self.assertIn(
            {"$ref": "#/$defs/MatchList"},
            schema["$defs"]["AppResponse"]["properties"]["data"]["oneOf"],
        )


class SV2LContractTests(unittest.TestCase):
    """SV2-L (its brief's D4; OD-64; DM-119's BF4): the change limits' own read,
    ``OwnChangeLimits``, joins F02's and F04's responses, projected to the owner only, and F03's
    since SV2-L2, whose one count is of all the birth details (OD-103). The two answers that hold a
    field's value and the birth date stay closed, so neither gains a count. No request contract and
    no transition is added."""

    def test_the_change_limits_are_the_owners_own_and_additive(self):
        for flow_id in ("F02", "F03", "F04"):
            self.assertEqual(
                read_projection(flow_id, "OwnChangeLimits", OWNER), "allowed", flow_id
            )
            for context in (
                replace(OWNER, actor_id="other-member"),
                replace(OWNER, session_state="revoked"),
                PARTICIPANT,
                STAFF,
                SYSTEM,
                Context(None, "provider", None),
                Context(None, "public", None),
            ):
                with self.subTest(flow=flow_id, context=context):
                    self.assertEqual(
                        read_projection(flow_id, "OwnChangeLimits", context), "not_found"
                    )
        flows = {flow["id"]: flow for flow in FLOWS_JSON["flows"]}
        # Appended: each flow's earlier responses are as they were, in their order.
        self.assertEqual(
            {
                flow_id: flow["response_contracts"]
                for flow_id, flow in flows.items()
                if "OwnChangeLimits" in flow["response_contracts"]
            },
            {
                "F02": [
                    "OnboardingEligibility",
                    "OwnSensitiveConsent",
                    "OwnAgeState",
                    "OwnChangeLimits",
                ],
                # SV2-L2: appended after it.
                "F03": ["OwnBirthInput", "OwnChangeLimits"],
                "F04": [
                    "OwnProfile",
                    "OwnPreferences",
                    "OwnProfileFields",
                    "OwnFilters",
                    "OwnArea",
                    "NearestArea",
                    "ProfileCatalog",
                    "OwnCompletion",
                    "OwnChangeLimits",
                    # SV3-P, then SV2-S: appended after it.
                    "OwnPriorities",
                    "OwnStartingPoint",
                ],
            },
        )
        for flow in flows.values():
            with self.subTest(flow=flow["id"]):
                self.assertNotIn("OwnChangeLimits", flow["request_contracts"])
                for rule in flow["transitions"]:
                    self.assertNotIn("limit", rule["event"])

    def test_a_time_is_given_exactly_when_none_is_left(self):
        definitions = json.loads((ROOT / "production/gapp-api-v1.schema.json").read_text())["$defs"]
        field, limits = definitions["OwnChangeLimit"], definitions["OwnChangeLimits"]
        self.assertEqual(
            field["allOf"],
            [
                {
                    "if": {
                        "properties": {"changes_left": {"const": 0}},
                        "required": ["changes_left"],
                    },
                    "then": {"properties": {"next_change_at": {"$ref": "#/$defs/Instant"}}},
                    "else": {"properties": {"next_change_at": {"type": "null"}}},
                }
            ],
        )
        self.assertEqual(sorted(field["properties"]), ["changes_left", "next_change_at"])
        # The three limited fields and the birth details' corrections, and nothing else: no
        # "looking for", no value, and no change made.
        self.assertEqual(
            limits["required"],
            ["kind", "gender", "orientation", "relationship_status", "birth_date"],
        )
        self.assertEqual(sorted(limits["properties"]), sorted(limits["required"]))
        self.assertEqual(
            limits["properties"]["birth_date"]["required"], ["corrections_left"]
        )
        for definition in (field, limits, limits["properties"]["birth_date"]):
            self.assertFalse(definition["additionalProperties"])
        # The ceilings are the transport's: above the largest limit the console can publish.
        self.assertEqual(field["properties"]["changes_left"]["maximum"], 100)
        self.assertEqual(
            limits["properties"]["birth_date"]["properties"]["corrections_left"]["maximum"], 100
        )
        # The two closed answers a count was not added to (DM-119, BF4).
        self.assertEqual(
            sorted(definitions["OwnFieldValue"]["properties"]),
            ["choose_again", "own_words", "shown", "value_ids", "version"],
        )
        self.assertEqual(
            sorted(definitions["OwnAgeState"]["properties"]),
            ["birth_date", "kind", "state", "version"],
        )


class SV3PContractTests(unittest.TestCase):
    """SV3-P (its brief's D7; OD-87, OD-102; DM-122): the discovery priorities' command and the
    owner's read, ``PrioritiesIntent`` and ``OwnPriorities``, each joining its union and F04 at the
    end. Nothing existing changes, and no transition is added."""

    CATEGORIES = [
        "harmony",
        "heat",
        "communication",
        "alignment",
        "comfort",
        "consistency",
        "expansion",
        "creativity",
        "drive",
        "balance",
    ]

    def setUp(self):
        path = ROOT / "production/gapp-api-v1.schema.json"
        self.definitions = json.loads(path.read_text(encoding="utf-8"))["$defs"]

    def test_the_priorities_are_the_owners_own_and_join_f04_at_its_end(self):
        self.assertEqual(read_projection("F04", "OwnPriorities", OWNER), "allowed")
        for context in (
            replace(OWNER, actor_id="other-member"),
            replace(OWNER, session_state="revoked"),
            PARTICIPANT,
            STAFF,
            SYSTEM,
            Context(None, "provider", None),
            Context(None, "public", None),
        ):
            with self.subTest(context=context):
                self.assertEqual(read_projection("F04", "OwnPriorities", context), "not_found")
        for flow in FLOWS_JSON["flows"]:
            with self.subTest(flow=flow["id"]):
                own = flow["id"] == "F04"
                self.assertEqual("OwnPriorities" in flow["response_contracts"], own)
                self.assertEqual("PrioritiesIntent" in flow["request_contracts"], own)
                for rule in flow["transitions"]:
                    self.assertNotIn("priorit", rule["event"])
        flow = next(flow for flow in FLOWS_JSON["flows"] if flow["id"] == "F04")
        # Appended: F04's earlier requests are as they were, in their order.
        self.assertEqual(
            flow["request_contracts"],
            [
                "ProfileIntent",
                "PreferencesIntent",
                "OwnedObjectRequest",
                "ProfileFieldIntent",
                "FiltersIntent",
                "AreaIntent",
                "AreaQuery",
                "PrioritiesIntent",
            ],
        )
        # SV2-S's read joined after it.
        self.assertEqual(
            flow["response_contracts"][-2:], ["OwnPriorities", "OwnStartingPoint"]
        )
        self.assertEqual(flow["projection_roles"]["OwnPriorities"], ["owner"])
        intents = self.definitions["AppIntent"]["oneOf"]
        answers = self.definitions["AppResponse"]["properties"]["data"]["oneOf"]
        self.assertEqual(intents[-1], {"$ref": "#/$defs/PrioritiesIntent"})
        # AC3-A's three answers joined after SV2-S's one.
        self.assertEqual(answers[-5], {"$ref": "#/$defs/OwnPriorities"})

    def test_the_command_names_both_or_neither_and_all_ten_by_name(self):
        intent, ten = self.definitions["PrioritiesIntent"], self.definitions["CategoryPriorities"]
        self.assertEqual(self.definitions["DiscoveryCategory"]["enum"], self.CATEGORIES)
        self.assertEqual(ten["required"], self.CATEGORIES)
        self.assertEqual(list(ten["properties"]), self.CATEGORIES)
        self.assertEqual(
            {json.dumps(each) for each in ten["properties"].values()},
            {json.dumps({"$ref": "#/$defs/CategoryPriority"})},
        )
        self.assertEqual(intent["required"], ["operation", "meta", "number_one", "priorities"])
        self.assertEqual(
            intent["allOf"],
            [
                {
                    "if": {
                        "properties": {"number_one": {"type": "null"}},
                        "required": ["number_one"],
                    },
                    "then": {"properties": {"priorities": {"type": "null"}}},
                    "else": {"properties": {"priorities": {"$ref": "#/$defs/CategoryPriorities"}}},
                }
            ],
        )

    def test_the_answer_holds_the_owners_set_and_what_the_server_does_and_no_more(self):
        answer, one = self.definitions["OwnPriorities"], self.definitions["CategoryPriority"]
        self.assertEqual(
            answer["required"],
            ["kind", "version", "number_one", "priorities", "changes", "ranking", "zero_rule"],
        )
        self.assertEqual(sorted(answer["properties"]), sorted(answer["required"]))
        # What is left, and when, is the existing DTO, by reference.
        self.assertEqual(answer["properties"]["changes"], {"$ref": "#/$defs/OwnChangeLimit"})
        self.assertEqual(sorted(one["properties"]), ["importance", "level"])
        self.assertEqual(sorted(one["required"]), ["importance", "level"])
        names = ("PrioritiesIntent", "OwnPriorities", "CategoryPriorities", "CategoryPriority")
        for name in names:
            with self.subTest(definition=name):
                self.assertFalse(self.definitions[name]["additionalProperties"])
                self.assertNotIn("band", self.definitions[name]["properties"])
                self.assertNotIn("fit", self.definitions[name]["properties"])


class SV2SContractTests(unittest.TestCase):
    """SV2-S (its brief's D3, D5 and D7; OD-114; DM-131): the owner's read of what is still as Glow
    set it, ``OwnStartingPoint``; the catalog's main answers; and a profile without words. Unlike
    the items before it, it changes existing types: ``ProfileCatalog``, ``CandidateProfile`` and
    ``OwnProfile``. F04 loses the one transition that only cleared words made."""

    def setUp(self):
        path = ROOT / "production/gapp-api-v1.schema.json"
        self.definitions = json.loads(path.read_text(encoding="utf-8"))["$defs"]
        self.f04 = next(flow for flow in FLOWS_JSON["flows"] if flow["id"] == "F04")

    def test_the_starting_point_is_the_owners_own_and_joins_f04_at_its_end(self):
        self.assertEqual(read_projection("F04", "OwnStartingPoint", OWNER), "allowed")
        for context in (
            replace(OWNER, actor_id="other-member"),
            replace(OWNER, session_state="revoked"),
            PARTICIPANT,
            STAFF,
            SYSTEM,
            Context(None, "provider", None),
            Context(None, "public", None),
        ):
            with self.subTest(context=context):
                self.assertEqual(read_projection("F04", "OwnStartingPoint", context), "not_found")
        for flow in FLOWS_JSON["flows"]:
            with self.subTest(flow=flow["id"]):
                self.assertEqual(
                    "OwnStartingPoint" in flow["response_contracts"], flow["id"] == "F04"
                )
                self.assertNotIn("OwnStartingPoint", flow["request_contracts"])
        self.assertEqual(self.f04["response_contracts"][-1], "OwnStartingPoint")
        self.assertEqual(self.f04["projection_roles"]["OwnStartingPoint"], ["owner"])
        answers = self.definitions["AppResponse"]["properties"]["data"]["oneOf"]
        # AC3-A's three answers joined after it.
        self.assertEqual(answers[-4], {"$ref": "#/$defs/OwnStartingPoint"})

    def test_it_says_three_facts_and_a_version_and_no_more(self):
        read = self.definitions["OwnStartingPoint"]
        self.assertEqual(
            read["required"],
            ["kind", "version", "show_me_saved", "looking_for_follows", "priorities_from"],
        )
        self.assertEqual(list(read["properties"]), read["required"])
        self.assertFalse(read["additionalProperties"])
        self.assertNotIn("allOf", read)

    def test_the_catalog_gives_each_main_answer_what_it_starts_by_reference(self):
        catalog = self.definitions["ProfileCatalog"]
        self.assertEqual(catalog["required"][-1], "looking_for_answers")
        self.assertEqual(sorted(catalog["properties"]), sorted(catalog["required"]))
        entry = catalog["properties"]["looking_for_answers"]["items"]
        self.assertEqual(entry["required"], ["id", "finer_ids", "number_one", "priorities"])
        self.assertEqual(list(entry["properties"]), entry["required"])
        self.assertFalse(entry["additionalProperties"])
        self.assertEqual(entry["properties"]["priorities"], {"$ref": "#/$defs/CategoryPriorities"})
        self.assertEqual(entry["properties"]["number_one"], {"$ref": "#/$defs/DiscoveryCategory"})

    def test_a_profile_without_words_is_one_rule_in_both_places(self):
        own, card = self.definitions["OwnProfile"], self.definitions["CandidateProfile"]
        self.assertEqual(card["properties"]["summary"], own["properties"]["summary"])
        empty, words = own["properties"]["summary"]["anyOf"]
        self.assertEqual(empty, {"const": ""})
        self.assertEqual((words["minLength"], words["maxLength"]), (1, 500))
        # Nothing ties the words to the state any more.
        self.assertNotIn("allOf", own)

    def test_the_owners_edit_never_leaves_visible(self):
        edits = [(r["from"], r["to"]) for r in self.f04["transitions"] if r["event"] == "edit"]
        self.assertEqual(
            edits, [("incomplete", "incomplete"), ("paused", "paused"), ("visible", "visible")]
        )
        out = {
            (r["event"], r["role"])
            for r in self.f04["transitions"]
            if (r["from"], r["to"]) == ("visible", "incomplete")
        }
        self.assertEqual(out, {("requirement_removed", "system")})

    def test_no_command_and_no_other_read_gains_a_word_of_it(self):
        named = [
            name
            for name, definition in self.definitions.items()
            if any(
                word in json.dumps(definition.get("properties", {}))
                for word in ("show_me_saved", "looking_for_follows", "priorities_from")
            )
        ]
        self.assertEqual(named, ["OwnStartingPoint"])
        intents = self.definitions["AppIntent"]["oneOf"]
        self.assertEqual(intents[-1], {"$ref": "#/$defs/PrioritiesIntent"})


class AC3AContractTests(unittest.TestCase):
    """AC3-A (its brief's D2 and D3; DM-157): the page of people with each person in one piece and
    the pair's bands, ``PersonCardPage``; the member's one list of matches, ``OwnMatches``; and a
    matched person's page, ``MatchedPerson``. Additions alone: no type that stood gains a field
    or a value, no request contract is added and no transition changes."""

    NEW = [
        "CategoryBands",
        "PairCompatibility",
        "PersonCard",
        "PersonCardPage",
        "MatchedPerson",
        "OwnMatch",
        "OwnMatches",
    ]
    ANSWERS = ["PersonCardPage", "MatchedPerson", "OwnMatches"]
    # Everything that stood before AC3-A, as ``standing`` reads it from ``main`` at e170b3e.
    STOOD = "9f117a247d15e53ac6949e4e1072fec10fe6000002df50ebf8ed9e8ba8524cd6"
    # Every flow's request contracts and transitions, from the same commit.
    MOVES = "b67491ba20b630297176de47bdc011c794194b49fa3ed46aaceab09c214971a7"

    def setUp(self):
        path = ROOT / "production/gapp-api-v1.schema.json"
        self.definitions = json.loads(path.read_text(encoding="utf-8"))["$defs"]
        self.flows = {flow["id"]: flow for flow in FLOWS_JSON["flows"]}

    @staticmethod
    def digest(value):
        import hashlib

        text = json.dumps(value, sort_keys=True, separators=(",", ":"))
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    def standing(self):
        """The definitions that stood before AC3-A, without the three things that it may touch:
        the two descriptions of SV2-S's review (N2), and what follows the union's 41 answers."""
        kept = json.loads(json.dumps(self.definitions))
        for name in self.NEW:
            del kept[name]
        for name in ("ProfileCatalog", "OwnStartingPoint"):
            del kept[name]["description"]
        union = kept["AppResponse"]["properties"]["data"]["oneOf"]
        kept["AppResponse"]["properties"]["data"]["oneOf"] = union[:41]
        return kept

    def test_nothing_that_stood_gains_a_field_or_a_value(self):
        self.assertEqual(list(self.definitions)[-7:], self.NEW)
        self.assertEqual(len(self.definitions), 105 + 7)
        self.assertEqual(self.digest(self.standing()), self.STOOD)
        answers = self.definitions["AppResponse"]["properties"]["data"]["oneOf"]
        self.assertEqual(len(answers), 44)
        self.assertEqual(answers[-3:], [{"$ref": f"#/$defs/{name}"} for name in self.ANSWERS])
        # The digest is one of the definitions themselves: a field added to one that stood
        # changes it.
        changed = self.standing()
        changed["ConversationSummary"]["properties"]["display_name"] = {"type": "string"}
        self.assertNotEqual(self.digest(changed), self.STOOD)
        changed = self.standing()
        changed["CompatibilityProjection"]["properties"]["status"]["enum"].append("ready")
        self.assertNotEqual(self.digest(changed), self.STOOD)

    def test_no_command_and_no_transition_is_added(self):
        moves = [
            [flow["id"], flow["request_contracts"], flow["transitions"]]
            for flow in FLOWS_JSON["flows"]
        ]
        self.assertEqual(self.digest(moves), self.MOVES)
        intents = self.definitions["AppIntent"]["oneOf"]
        self.assertEqual(intents[-1], {"$ref": "#/$defs/PrioritiesIntent"})
        for flow in FLOWS_JSON["flows"]:
            with self.subTest(flow=flow["id"]):
                for name in self.NEW:
                    self.assertNotIn(name, flow["request_contracts"])

    def test_each_answer_is_served_to_its_reader_alone_and_in_its_flows_alone(self):
        where = {"PersonCardPage": ["F07"], "OwnMatches": ["F09", "F11"], "MatchedPerson": ["F09"]}
        for name, flows in where.items():
            with self.subTest(answer=name):
                found = [
                    flow_id
                    for flow_id, flow in self.flows.items()
                    if name in flow["response_contracts"]
                ]
                self.assertEqual(found, flows)
        # Each joined its flow's list at the end.
        self.assertEqual(self.flows["F07"]["response_contracts"][-1], "PersonCardPage")
        self.assertEqual(
            self.flows["F09"]["response_contracts"][-2:], ["OwnMatches", "MatchedPerson"]
        )
        self.assertEqual(self.flows["F11"]["response_contracts"][-1], "OwnMatches")
        # The four without a ``kind`` are parts, and no flow's answer.
        for name in ("CategoryBands", "PairCompatibility", "PersonCard", "OwnMatch"):
            for flow in self.flows.values():
                self.assertNotIn(name, flow["response_contracts"])
        # The page is the viewer's own, as the card page before it.
        self.assertEqual(self.flows["F07"]["projection_roles"]["PersonCardPage"], ["owner"])
        self.assertEqual(read_projection("F07", "PersonCardPage", OWNER), "allowed")
        for context in (
            replace(OWNER, actor_id="other-viewer"),
            replace(OWNER, session_state="revoked"),
            PARTICIPANT,
            STAFF,
            SYSTEM,
            Context(None, "provider", None),
            Context(None, "public", None),
        ):
            with self.subTest(answer="PersonCardPage", context=context):
                self.assertEqual(read_projection("F07", "PersonCardPage", context), "not_found")
        # The list and a matched person's page are a participant's, with a valid session.
        for flow_id, name in (
            ("F09", "OwnMatches"),
            ("F11", "OwnMatches"),
            ("F09", "MatchedPerson"),
        ):
            self.assertEqual(self.flows[flow_id]["projection_roles"][name], ["participant"])
            self.assertEqual(read_projection(flow_id, name, PARTICIPANT), "allowed")
            for context in (
                replace(PARTICIPANT, actor_id="carol"),
                replace(PARTICIPANT, session_state="revoked"),
                OWNER,
                STAFF,
                SYSTEM,
                Context(None, "provider", None),
                Context(None, "public", None),
            ):
                with self.subTest(flow=flow_id, answer=name, context=context):
                    self.assertEqual(read_projection(flow_id, name, context), "not_found")

    def test_a_pair_is_ready_with_its_source_and_all_ten_or_says_its_state_alone(self):
        # The two shapes exclude each other by their status, so ``anyOf`` takes what ``oneOf``
        # would; the proof's own schema check reads an ``anyOf`` of any kind, and a ``oneOf``
        # only by ``kind`` (``proofs/postgres-ordering``'s ``schema_check``).
        ready, other = self.definitions["PairCompatibility"]["anyOf"]
        self.assertEqual(list(self.definitions["PairCompatibility"]), ["anyOf", "description"])
        self.assertNotIn("ready", other["properties"]["status"]["enum"])
        self.assertEqual(ready["required"], ["status", "source", "bands"])
        self.assertEqual(list(ready["properties"]), ready["required"])
        self.assertEqual(ready["properties"]["status"], {"const": "ready"})
        # One source, until the integration adds its own (OD-104).
        self.assertEqual(ready["properties"]["source"], {"const": "fixture"})
        self.assertEqual(ready["properties"]["bands"], {"$ref": "#/$defs/CategoryBands"})
        self.assertEqual(other["required"], ["status"])
        self.assertEqual(list(other["properties"]), ["status"])
        self.assertEqual(
            other["properties"]["status"]["enum"], ["pending", "unavailable", "unsupported"]
        )
        self.assertFalse(ready["additionalProperties"])
        self.assertFalse(other["additionalProperties"])
        self.assertIn("provisional", self.definitions["PairCompatibility"]["description"])
        self.assertIn("OD-104", self.definitions["PairCompatibility"]["description"])
        bands = self.definitions["CategoryBands"]
        categories = self.definitions["DiscoveryCategory"]["enum"]
        self.assertEqual(len(categories), 10)
        self.assertEqual(bands["required"], categories)
        self.assertEqual(list(bands["properties"]), categories)
        self.assertFalse(bands["additionalProperties"])
        for category in categories:
            with self.subTest(category=category):
                band = bands["properties"][category]
                self.assertEqual(band["type"], "string")
                self.assertEqual(band["enum"], ["cool", "open", "warm", "glow"])
        # The older projection has no ready state, as before.
        self.assertNotIn(
            "ready", self.definitions["CompatibilityProjection"]["properties"]["status"]["enum"]
        )

    def test_the_card_is_todays_in_one_piece_each_field_by_todays_rule(self):
        card = self.definitions["PersonCard"]
        profile = self.definitions["CandidateProfile"]["properties"]
        older = self.definitions["CandidateCard"]["properties"]
        self.assertEqual(
            card["required"],
            [
                "profile_id",
                "display_name",
                "age",
                "summary",
                "media_delivery_refs",
                "details",
                "compatibility",
            ],
        )
        self.assertEqual(list(card["properties"]), card["required"])
        self.assertFalse(card["additionalProperties"])
        self.assertNotIn("allOf", card)
        for field in ("display_name", "age", "summary", "media_delivery_refs"):
            with self.subTest(field=field):
                self.assertEqual(card["properties"][field], profile[field])
        self.assertEqual(card["properties"]["profile_id"], older["profile_id"])
        self.assertEqual(card["properties"]["details"], older["details"])
        self.assertEqual(
            card["properties"]["compatibility"], {"$ref": "#/$defs/PairCompatibility"}
        )
        # The page is the older page's, but for its name, its cards and its words.
        page = json.loads(json.dumps(self.definitions["PersonCardPage"]))
        before = json.loads(json.dumps(self.definitions["CandidateCardPage"]))
        self.assertEqual(page["properties"].pop("kind"), {"const": "person_card_page"})
        self.assertEqual(before["properties"].pop("kind"), {"const": "candidate_card_page"})
        self.assertEqual(
            page["properties"]["items"].pop("items"), {"$ref": "#/$defs/PersonCard"}
        )
        self.assertEqual(
            before["properties"]["items"].pop("items"), {"$ref": "#/$defs/CandidateCard"}
        )
        del page["description"], before["description"]
        self.assertEqual(page, before)
        person = self.definitions["MatchedPerson"]
        self.assertEqual(person["required"], ["kind", "match_id", "person"])
        self.assertEqual(list(person["properties"]), person["required"])
        self.assertEqual(person["properties"]["kind"], {"const": "matched_person"})
        self.assertEqual(person["properties"]["person"], {"$ref": "#/$defs/PersonCard"})
        self.assertFalse(person["additionalProperties"])

    def test_a_match_has_a_name_and_one_of_two_states_and_nothing_of_a_cause(self):
        match = self.definitions["OwnMatch"]
        summary = self.definitions["ConversationSummary"]["properties"]
        self.assertEqual(
            match["required"],
            [
                "match_id",
                "version",
                "matched_at",
                "display_name",
                "state",
                "unread_count",
                "latest",
            ],
        )
        self.assertEqual(list(match["properties"]), match["required"])
        self.assertFalse(match["additionalProperties"])
        # A read-only one keeps its count and its marker: no rule takes them away, and there is
        # no ``closed``.
        self.assertNotIn("allOf", match)
        self.assertEqual(match["properties"]["state"]["enum"], ["open", "read_only"])
        self.assertEqual(
            match["properties"]["display_name"],
            self.definitions["CandidateProfile"]["properties"]["display_name"],
        )
        for field in ("match_id", "unread_count", "latest"):
            with self.subTest(field=field):
                self.assertEqual(match["properties"][field], summary[field])
        self.assertEqual(match["properties"]["version"], {"$ref": "#/$defs/Version"})
        self.assertEqual(match["properties"]["matched_at"], {"$ref": "#/$defs/Instant"})
        listed = self.definitions["OwnMatches"]
        self.assertEqual(listed["required"], ["kind", "matches"])
        self.assertEqual(list(listed["properties"]), listed["required"])
        self.assertEqual(listed["properties"]["kind"], {"const": "own_matches"})
        self.assertEqual(listed["properties"]["matches"]["maxItems"], 200)
        self.assertEqual(listed["properties"]["matches"]["items"], {"$ref": "#/$defs/OwnMatch"})
        self.assertFalse(listed["additionalProperties"])
        # Nothing in either names the other person but by their name.
        for definition in (match, listed):
            for word in ("profile_id", "account_id", "reason", "cause", "text"):
                self.assertNotIn(word, definition["properties"])
