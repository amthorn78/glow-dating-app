"""The settings store's closed schemas, launch defaults and fixed limits (SV2's brief, D2; OD-60;
OD-61). Pure domain rules, independent of Django.

Every OD-60 choice is a setting: one append-only version per publication, its content checked
here against the setting's closed schema and the fixed limits **before anything is written**.
The fixed limits are code, never data: a publication that crosses one is refused, and the
refusal names the limit (``FIXED_LIMITS``), never a value. The launch defaults (``LAUNCH_DEFAULTS``)
are version 1 of each setting, seeded by migration 0007, which holds the same content as a
literal (a test holds the two equal).

Two launch values are not recorded anywhere and are not invented here (the session's report says
so): OD-60 names no starting list for orientation, so its version 1 holds no value (OD-114 gave the
list, which is version 2, below); and OD-60 names no distance choices, so version 1 offers one,
``anywhere``, which filters nothing.

The media policy (D10; SV2 Stage B) is ``media.policy``: its version 1 holds
``development-media-1``'s values and is seeded by migration 0009 (0007's seed never changes after it
is applied), with the reason ``development-media-1`` (DM-57 U10). Its ceilings are code: the types,
bytes and declared pixels of ``development-media-1`` until PV04 proves a real decode path's limits,
and the contract's 20 collection entries; a publication above one is refused, naming it.

The photo check's toggle (SV2-R; OD-68) is ``media.photo_check``: ``{"enabled": false}`` at
launch, under a closed schema, seeded by migration 0012 with the reason ``OD-68``. It covers the
automated check (``PhotoCheckPort``) only: while it is off a photo in review is approved under the
toggle's own subject and reason, and while it is on the check decides (``glow_profiles.media``).

The change limits (SV2-L; OD-64) are ``profile.change_limits``: how often a member may change their
own gender, orientation and relationship status, how many times they may correct their birth
details by themselves (OD-103; the key, ``birth_date.corrections``, keeps the date's name), and what
counts as the change-and-revert pattern P07 reviews. Its closed schema has no key for
"looking for", which has no limit. It is seeded by migration 0016 with the reason ``OD-64``, and is
not one of the catalog's settings, so a publication makes no member's catalog stale
(``glow_profiles.change_limits``).

The discovery priorities (SV3-P; OD-87, OD-102) have ``discovery.priorities``: whether the member's
fit orders recommendations, whether a category at 0 hides the people whose number one it is, the
importance each category starts at in the owner's read, and how many changes a member has in a UTC
day. It is seeded by migration 0018 with the reason ``OD-87``, and is not one of the catalog's
settings; it is one of the selection's (``glow_discovery.policy``), so a publication makes every
batch stale. The ten categories, the band cut and the hiding's two directions are code.

Sign-up's answers (SV2-S; OD-114) have ``profile.starting_points``: for each main answer to "looking
for", the finer answers that belong to it, and the priorities that a member who gives it starts
with. So this setting is what makes an answer a main one, and what ties a finer one to it. No
importance in it is ever 0, so that no start hides anybody by itself. **An answer keeps its place
for good** (DM-133), so two who share a finer one share its main one. Its version 1, and version 2
of the "looking for" and orientation lists, are ``SIGN_UP_SEED``, seeded by migration 0020 with the
reason ``OD-114``. It is the last of the catalog's settings, so a publication makes a member's older
catalog stale; the selection does not read it, so it makes no batch stale. No member's row changes
with a publication: a member keeps what they started with (``glow_profiles.operations.set_field``).
These are "starting points" in the code, never presets, which HDE's canon uses for something else.

How many people Recommended holds (AC3-A; its brief's D2; DM-157) is ``discovery.recommended``:
``{"size": 20}`` at launch, a whole number from 5 to 100. A batch of recommendations draws up to 100
people and asks for each pair, as before; after the fit's order it keeps the first ``size``.
Broader discovery draws for itself, up to 100 of everybody else who fits. It is seeded by
migration 0021 with the reason
``DM-157``, and is not one of the catalog's settings; it is one of the selection's
(``glow_discovery.policy``), so a publication makes every batch stale. Its upper limit is the draw's
own 100, and its lower one keeps a list from being one person long.
"""

from __future__ import annotations

import re
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any

from glow_domain import priorities
from glow_domain import profile_fields as pf

GENDER_LIST = "profile.gender"
ORIENTATION_LIST = "profile.orientation"
LOOKING_FOR_LIST = "profile.looking_for"
RELATIONSHIP_LIST = "profile.relationship_status"
LIST_SETTINGS: dict[str, str] = {
    pf.GENDER: GENDER_LIST,
    pf.ORIENTATION: ORIENTATION_LIST,
    pf.LOOKING_FOR: LOOKING_FOR_LIST,
    pf.RELATIONSHIP_STATUS: RELATIONSHIP_LIST,
}
NARROWING = "profile.narrowing"
AGE_RANGE = "profile.age_range"
LOCATION = "profile.location"
RESURFACING = "discovery.resurfacing"
UNDO = "discovery.undo"
REMATCH = "discovery.rematch"
HISTORY = "chat.history"
STAFF_APPROVAL = "identity.staff_approval"
ONBOARDING_CONSENT = "consent.onboarding"
SENSITIVE_CONSENT = "consent.sensitive_profile"
MEDIA_POLICY = "media.policy"
# SV2-R (OD-68): the photo check's toggle. It sorts between ``consent.onboarding`` and
# ``media.policy``, its place in D19's one pointer order.
PHOTO_CHECK = "media.photo_check"
# SV2-L (OD-64): the change limits. It sorts between ``profile.age_range`` and ``profile.gender``,
# its place in D19's one pointer order.
CHANGE_LIMITS = "profile.change_limits"
# SV3-P (OD-87): the discovery priorities. It sorts between ``consent.sensitive_profile`` and
# ``discovery.rematch``, its place in D19's one pointer order.
PRIORITIES = "discovery.priorities"
# SV2-S (OD-114): what each main answer to "looking for" starts a member with. It sorts after
# ``profile.relationship_status``, the last of all, its place in D19's one pointer order.
STARTING_POINTS = "profile.starting_points"
# AC3-A (DM-157): how many of the people drawn for it Recommended holds. It sorts between
# ``discovery.priorities`` and ``discovery.rematch``, its place in D19's one pointer order.
RECOMMENDED = "discovery.recommended"

# The settings migration 0007 seeds (SV2 Stage A), in its order; Stage B's media policy is
# seeded by migration 0009 (D2; DM-57 U10), SV2-R's photo check toggle by migration 0012,
# SV2-L's change limits by migration 0016, SV3-P's discovery priorities by migration 0018,
# SV2-S's starting points by migration 0020, with version 2 of two of the lists, and AC3-A's size
# of Recommended by migration 0021.
SEEDED_BY_0007: tuple[str, ...] = (
    GENDER_LIST,
    ORIENTATION_LIST,
    LOOKING_FOR_LIST,
    RELATIONSHIP_LIST,
    NARROWING,
    AGE_RANGE,
    LOCATION,
    RESURFACING,
    UNDO,
    REMATCH,
    HISTORY,
    STAFF_APPROVAL,
    ONBOARDING_CONSENT,
    SENSITIVE_CONSENT,
)
ALL_SETTINGS: tuple[str, ...] = (
    *SEEDED_BY_0007,
    MEDIA_POLICY,
    PHOTO_CHECK,
    CHANGE_LIMITS,
    PRIORITIES,
    STARTING_POINTS,
    RECOMMENDED,
)
# The settings a member's catalog read and their profile commands depend on, in the version label's
# order. Each is locked in name order (D19), in which the last of these is the last too.
CATALOG_SETTINGS: tuple[str, ...] = (
    GENDER_LIST,
    ORIENTATION_LIST,
    LOOKING_FOR_LIST,
    RELATIONSHIP_LIST,
    NARROWING,
    AGE_RANGE,
    LOCATION,
    STARTING_POINTS,
)

LAUNCH_SUBJECT = "system:launch-default"
# The seed's reason: OD-60, or for D18's setting the register row of Nathan's answers of
# 10 November 2026 (OD-61).
# The media policy's seed reason is ``development-media-1``, whose values it holds (DM-57 U10).
MEDIA_SEED_REASON = "development-media-1"
# SV2-R: the photo check's toggle is seeded with the register row of Nathan's direction, OD-68.
PHOTO_CHECK_SEED_REASON = "OD-68"
# SV2-L: the change limits are seeded with the register row of Nathan's direction, OD-64.
CHANGE_LIMITS_SEED_REASON = "OD-64"
# SV3-P: the discovery priorities are seeded with the register row of Nathan's direction, OD-87.
PRIORITIES_SEED_REASON = "OD-87"
# SV2-S: sign-up's answers are seeded with the register row of Nathan's direction, OD-114.
SIGN_UP_SEED_REASON = "OD-114"
# AC3-A: the size of Recommended is seeded with the Dev Manager's report that set it, DM-157 (a
# launch value on OD-60's pattern, its answer 2).
RECOMMENDED_SEED_REASON = "DM-157"
LAUNCH_REASONS: dict[str, str] = {
    name: (
        "OD-61"
        if name == STAFF_APPROVAL
        else MEDIA_SEED_REASON
        if name == MEDIA_POLICY
        else PHOTO_CHECK_SEED_REASON
        if name == PHOTO_CHECK
        else CHANGE_LIMITS_SEED_REASON
        if name == CHANGE_LIMITS
        else PRIORITIES_SEED_REASON
        if name == PRIORITIES
        else SIGN_UP_SEED_REASON
        if name == STARTING_POINTS
        else RECOMMENDED_SEED_REASON
        if name == RECOMMENDED
        else "OD-60"
    )
    for name in ALL_SETTINGS
}

AGE_FLOOR = 18
AGE_CEILING = 150
LIST_TOTAL_MAX = 200
LABEL_MAX = 80
CONSENT_TEXT_MAX = 4000
DISTANCE_CHOICES_MAX = 20
MILES_MAX = 5000
WAITING_DAYS_MAX = 3650
STAFF_SUBJECT = re.compile(r"(?:staff|system):[A-Za-z0-9._@-]{1,200}")
REASON = re.compile(r"[A-Za-z0-9][A-Za-z0-9 ._:/-]{0,99}")
POLICY_VERSION = re.compile(r"[A-Za-z0-9][A-Za-z0-9._:-]{0,99}")

HISTORY_CAUSES: tuple[str, ...] = (
    "own_pause",
    "other_pause",
    "restriction",
    "suspension",
    "withdrawn_consent",
)
HISTORY_VALUES = ("hidden", "read_only")

# -- the fixed limits (D2): code, not data --------------------------------------------------

SCHEMA = "schema"
MATCHING_USES_LIST_VALUES = "matching_uses_list_values"
LIST_RESERVED_VALUE = "list_reserved_value"
LIST_VALUE_REMOVED = "list_value_removed"
LIST_LIVE_VALUES = "list_live_values_over_50"
AGE_FLOOR_18 = "age_floor_18"
NO_COORDINATES_OR_DISTANCE = "no_exact_coordinates_or_distance"
REMATCH_NEVER_AFTER_BLOCK_OR_REPORT = "rematch_never_after_block_or_report"
# SV3's D12 (DM-60): rematch is not built, so ``discovery.rematch`` cannot be switched on until the
# item that builds it lifts this limit (keeping ``rematch_never_after_block_or_report``).
REMATCH_NOT_BUILT = "rematch_not_built"
UNMATCH_BLOCK_HIDDEN = "unmatch_and_block_stay_hidden"
DELETION_AS_UNMATCH = "deletion_works_as_unmatch"
SHOW_ME_NEVER_SHOWN = "show_me_never_shown"
NOT_STATED_KEEP_ALL_ONLY = "not_stated_seen_only_by_keep_all"
MORE_READABLE_NEEDS_CONSENT = "more_readable_needs_consent_wording"
STAFF_APPROVAL_IDENTITY_ONLY = "staff_approval_stands_in_for_identity_verification_only"
MEDIA_TYPES_CEILING = "media_types_within_ceiling"
MEDIA_BYTES_CEILING = "media_bytes_within_ceiling"
MEDIA_PIXELS_CEILING = "media_pixels_within_ceiling"
MEDIA_COLLECTION_CEILING = "media_live_photos_within_collection"
LOOKING_FOR_UNLIMITED = "looking_for_has_no_change_limit"
CHANGES_1_TO_5 = "change_limit_changes_1_to_5"
CHANGE_DAYS_30_TO_365 = "change_limit_days_30_to_365"
CORRECTIONS_1_TO_3 = "birth_date_corrections_1_to_3"
RETURNS_2_TO_5 = "change_review_returns_2_to_5"
REVIEW_DAYS_60_TO_180 = "change_review_days_60_to_180"
STARTING_IMPORTANCE_1_TO_100 = "priorities_starting_importance_1_to_100"
CHANGES_A_DAY_3_TO_50 = "priorities_changes_a_day_3_to_50"
STARTING_POINTS_NAME_A_MAIN = "starting_points_name_a_main_answer"
STARTING_POINTS_NAME_ONCE = "starting_points_name_each_answer_once"
STARTING_POINTS_WHOLE = "starting_points_are_whole_sets"
STARTING_POINTS_NEVER_ZERO = "starting_points_importance_never_0"
STARTING_POINTS_KEEP_PLACES = "starting_points_keep_each_answers_place"
RECOMMENDED_5_TO_100 = "recommended_holds_5_to_100"

# The media policy's ceilings (D10; DM-52 B31): development-media-1's types, bytes and declared
# pixels until PV04 proves a real decode path's limits, and the contract's 20 collection entries
# (``MediaCollection.items``' bound). Code, never data.
MEDIA_TYPES = ("image/png",)
MEDIA_BYTES = 1_048_576
MEDIA_PIXELS = 4_194_304
MEDIA_COLLECTION = 20
# Bounds of the media policy's schema (not ceilings): a PNG's dimension, a short-lived grant and
# a client's transfer attempts.
MEDIA_DIMENSION_MAX = 65_535
MEDIA_GRANT_SECONDS_MAX = 3_600
MEDIA_ATTEMPTS_MAX = 10

# The fields with a change limit (SV2-L's D1): the three that say who is shown to whom and whose
# probing OD-64 bounds. "Looking for" has none.
LIMITED_FIELDS: tuple[str, ...] = (pf.GENDER, pf.ORIENTATION, pf.RELATIONSHIP_STATUS)
# The range each number of the change limits stays in (SV2-L's D2; DM-119). Code, never data. The
# loosest limit is 5 changes in 30 days, and 180 days is the longest a setting can keep a digest.
CHANGES = (1, 5)
CHANGE_DAYS = (30, 365)
CORRECTIONS = (1, 3)
REVIEW_RETURNS = (2, 5)
REVIEW_DAYS = (60, 180)

# The range each number of the discovery priorities stays in (SV3-P's D4). Code, never data: a
# member always starts with every category counting, always has a few changes in a day, and never so
# many that a day's pair reads have no bound (50 changes ask for 5,000 at most).
STARTING_IMPORTANCE = (1, 100)
CHANGES_A_DAY = (3, 50)

# The range the size of Recommended stays in (AC3's D2; DM-157). Code, never data: the most is the
# 100 people a batch draws (``glow_discovery.policy.BATCH_LIMIT``), so that no size promises more
# pair reads than a batch makes, and the least keeps the list from being a person or two long.
RECOMMENDED_SIZE = (5, 100)

FIXED_LIMITS: dict[str, str] = {
    MATCHING_USES_LIST_VALUES: "matching uses list values",
    AGE_FLOOR_18: "the age floor is 18",
    NO_COORDINATES_OR_DISTANCE: "never exact coordinates or an exact distance",
    REMATCH_NEVER_AFTER_BLOCK_OR_REPORT: "rematch never after a block or a report",
    REMATCH_NOT_BUILT: "rematch cannot be switched on until it is built (SV3's D12)",
    UNMATCH_BLOCK_HIDDEN: "unmatch and block stay hidden",
    DELETION_AS_UNMATCH: "a deletion works as an unmatch",
    SHOW_ME_NEVER_SHOWN: '"show me" is never shown',
    NOT_STATED_KEEP_ALL_ONLY: (
        "a member who states none in an optional field appears only to viewers who keep all"
    ),
    MORE_READABLE_NEEDS_CONSENT: (
        "a change to H that makes more readable reaches a member only after they accept the"
        " consent wording that describes it"
    ),
    LIST_LIVE_VALUES: "no list holds more than 50 live values",
    STAFF_APPROVAL_IDENTITY_ONLY: (
        "a staff approval without identity verification stands in for that one requirement only"
    ),
    LIST_RESERVED_VALUE: 'a list value is never the reserved "all" or "not-stated"',
    LIST_VALUE_REMOVED: "a published list value is retired, never removed, so its holders keep it",
    MEDIA_TYPES_CEILING: "the media policy accepts no type beyond PNG (D10)",
    MEDIA_BYTES_CEILING: "the media policy's byte limit is at most 1 MiB (D10)",
    MEDIA_PIXELS_CEILING: "the media policy's declared pixels are at most 4,194,304 (D10)",
    MEDIA_COLLECTION_CEILING: (
        "the media policy's live photos fit the contract's 20 collection entries (D10)"
    ),
    LOOKING_FOR_UNLIMITED: '"looking for" has no change limit (OD-64)',
    CHANGES_1_TO_5: (
        "gender, orientation and relationship status each always have a limit, from 1 to 5 changes"
    ),
    CHANGE_DAYS_30_TO_365: "a change counts for 30 to 365 days",
    CORRECTIONS_1_TO_3: "a member has from 1 to 3 corrections of the birth details of their own",
    RETURNS_2_TO_5: (
        "the pattern takes from 2 to 5 returns, so one change and its return is never marked, and"
        " the signal is never switched off"
    ),
    REVIEW_DAYS_60_TO_180: (
        "returns are looked for within 60 to 180 days, the longest a setting can keep a digest"
    ),
    STARTING_IMPORTANCE_1_TO_100: "a category starts at an importance of 1 to 100, never at 0",
    CHANGES_A_DAY_3_TO_50: "a member always has from 3 to 50 changes of their priorities in a day",
    STARTING_POINTS_NAME_A_MAIN: "the starting points name at least one main answer",
    STARTING_POINTS_NAME_ONCE: "an answer is named once, as a main one or as a finer one",
    STARTING_POINTS_WHOLE: "a main answer's priorities are a whole set: the ten and a number one",
    STARTING_POINTS_NEVER_ZERO: (
        "no main answer starts a category at an importance of 0, so no start hides anybody by"
        " itself"
    ),
    STARTING_POINTS_KEEP_PLACES: (
        "an answer that a version names stays in every later one, in its place: as a main one, or"
        " beside the same main one"
    ),
    RECOMMENDED_5_TO_100: (
        "Recommended always holds from 5 to 100 of the people drawn for it, never more than a"
        " batch draws"
    ),
}

ONBOARDING_TEXT = (
    "Development text, not Glow's final wording (P08 writes it). Glow uses what you tell it to"
    " suggest people to you and you to them. Your gender, together with the genders you choose"
    " to see, can reveal your sexual orientation. If messaging with a match stops because one of"
    " you pauses, a profile is restricted or suspended, or a consent is withdrawn, the"
    " conversation stays readable to both of you, but no new message can be sent; an unmatch or"
    " a block hides it, and a deleted account works as an unmatch. You can withdraw this"
    " consent at any time, and your profile then stops being shown."
)
SENSITIVE_TEXT = (
    "Development text, not Glow's final wording (P08 writes it). With this consent you may add"
    " your sexual orientation, your own words for it and your relationship status, and narrow"
    " whom you see by orientation or relationship status. Glow uses them only to match people"
    " both ways, and shows them only if you choose. Anyone who narrows whom they see by one of"
    " these fields learns it about everyone they are shown, even members who do not show it."
    " You can withdraw this consent at any time: Glow then removes these values, your own words"
    " and your narrowed choices for them, and you appear as not stated, to people who see"
    " everyone."
)


def _values(*pairs: tuple[str, str]) -> list[dict[str, Any]]:
    return [{"id": value_id, "label": label, "retired": False} for value_id, label in pairs]


def _starts(
    main: str, first: str, raised: tuple[str, str, str], finer: tuple[str, ...] = ()
) -> dict[str, Any]:
    """OD-114's form of one main answer's entry: its number one at 100 and three more at 75, each
    at the level 100, and the other six at 50 with no level, so that they do not count."""

    def own(category: str) -> dict[str, int | None]:
        if category == first:
            return {"importance": 100, "level": 100}
        if category in raised:
            return {"importance": 75, "level": 100}
        return {"importance": 50, "level": None}

    return {
        "id": main,
        "finer_ids": list(finer),
        "number_one": first,
        "priorities": {category: own(category) for category in priorities.CATEGORIES},
    }


# SV2-S (OD-114): version 2 of two of the lists, and version 1 of the starting points. Migration
# 0020 holds the same as a literal, and a test holds the two equal.
SIGN_UP_SEED: dict[str, dict[str, Any]] = {
    LOOKING_FOR_LIST: {
        "matching": "list_values",
        "pick_limit": None,
        "values": [
            *_values(
                ("romantic-relationship", "A romantic relationship"),
                ("friendship", "Friendship"),
                ("professional-connection", "A professional connection"),
                ("creative-collaboration", "Creative collaboration"),
                ("long-term", "A long-term relationship"),
                ("short-term", "Something short-term"),
                ("casual", "Something casual"),
                ("figuring-it-out", "Still figuring it out"),
            ),
            {"id": "new-friends", "label": "New friends", "retired": True},
        ],
    },
    ORIENTATION_LIST: {
        "matching": "list_values",
        "pick_limit": 1,
        "values": _values(
            ("straight", "Straight"),
            ("gay", "Gay"),
            ("lesbian", "Lesbian"),
            ("bisexual", "Bisexual"),
            ("pansexual", "Pansexual"),
            ("asexual", "Asexual"),
            ("demisexual", "Demisexual"),
            ("queer", "Queer"),
            ("questioning", "Questioning"),
        ),
    },
    STARTING_POINTS: {
        "answers": [
            _starts(
                "romantic-relationship",
                "harmony",
                ("heat", "comfort", "communication"),
                ("long-term", "short-term", "casual", "figuring-it-out"),
            ),
            _starts("friendship", "comfort", ("harmony", "communication", "expansion")),
            _starts(
                "professional-connection", "alignment", ("drive", "consistency", "communication")
            ),
            _starts(
                "creative-collaboration", "creativity", ("expansion", "communication", "drive")
            ),
        ]
    },
}

LAUNCH_DEFAULTS: dict[str, dict[str, Any]] = {
    GENDER_LIST: {
        "matching": "list_values",
        "pick_limit": 1,
        "values": _values(("woman", "Woman"), ("man", "Man"), ("non-binary", "Non-binary")),
    },
    # OD-60 names no starting orientation list: none is invented here. Version 2 is OD-114's.
    ORIENTATION_LIST: {"matching": "list_values", "pick_limit": 1, "values": []},
    LOOKING_FOR_LIST: {
        "matching": "list_values",
        "pick_limit": None,
        "values": _values(
            ("long-term", "A long-term relationship"),
            ("short-term", "Something short-term"),
            ("casual", "Something casual"),
            ("new-friends", "New friends"),
            ("figuring-it-out", "Still figuring it out"),
        ),
    },
    RELATIONSHIP_LIST: {
        "matching": "list_values",
        "pick_limit": 1,
        "values": _values(
            ("single", "Single"),
            ("separated-or-divorcing", "Separated or divorcing"),
            (
                "partnered-open-or-non-monogamous",
                "Partnered, in an open or non-monogamous relationship",
            ),
        ),
    },
    NARROWING: {
        "narrowable": {field: True for field in pf.FIELDS},
        "show_me_shown": False,
        "not_stated_seen_by": "keep_all",
    },
    AGE_RANGE: {"default_minimum": AGE_FLOOR, "default_maximum": None, "direction": "both_ways"},
    # OD-60 names no distance choices: one that filters nothing (see the module's docstring).
    LOCATION: {
        "chosen_area": True,
        "approximate_location": True,
        "distance_choices": [{"id": "anywhere", "label": "Anywhere", "miles": None}],
        "default_distance": "anywhere",
        "store_coordinates": False,
        "show_distance": False,
    },
    RESURFACING: {"enabled": False, "waiting_days": None},
    UNDO: {"enabled": False, "waiting_days": None},
    REMATCH: {"enabled": False, "waiting_days": None, "after_block": False, "after_report": False},
    HISTORY: {
        **{cause: "read_only" for cause in HISTORY_CAUSES},
        "unmatch": "hidden",
        "block": "hidden",
        "deletion": "as_unmatch",
        "consent_policy_version": f"{ONBOARDING_CONSENT}.v1",
    },
    STAFF_APPROVAL: {"enabled": False, "stands_in_for": ["identity_verification"]},
    ONBOARDING_CONSENT: {"development": True, "text": ONBOARDING_TEXT},
    SENSITIVE_CONSENT: {"development": True, "text": SENSITIVE_TEXT},
    # D10: development-media-1 (``private-media-fixtures.md``): PNG only, 1 MiB, 2,048 x 2,048,
    # 4,194,304 declared pixels, four live photos, a 60-second grant, three transfer attempts. The
    # launch values are A05's ("media limits"), for the third A05 message.
    MEDIA_POLICY: {
        "types": ["image/png"],
        "max_bytes": 1_048_576,
        "max_width": 2_048,
        "max_height": 2_048,
        "max_pixels": 4_194_304,
        "live_photos": 4,
        "grant_seconds": 60,
        "transfer_attempts": 3,
    },
    # SV2-R (OD-68; DM-84 section 5): the automated photo check is off at launch.
    PHOTO_CHECK: {"enabled": False},
    # SV2-L (OD-64): two changes in any 30 days to each of the three fields, one correction of the
    # birth details (OD-103), and two returns within 90 days as the pattern for review.
    CHANGE_LIMITS: {
        "fields": {field: {"changes": 2, "days": 30} for field in LIMITED_FIELDS},
        "birth_date": {"corrections": 1},
        "review": {"returns": 2, "days": 90},
    },
    # SV3-P (OD-87, OD-102): the fit orders recommendations, a category at 0 hides both ways the
    # people whose number one it is, each category starts at 50, and a day holds ten changes.
    PRIORITIES: {
        "ranking": True,
        "zero_rule": True,
        "starting_importance": 50,
        "changes_a_day": 10,
    },
    # SV2-S (OD-114): this setting's version 1 is what its item brought.
    STARTING_POINTS: SIGN_UP_SEED[STARTING_POINTS],
    # AC3-A (DM-157): Recommended holds the 20 best of the people drawn for it.
    RECOMMENDED: {"size": 20},
}

MEDIA_KEYS: tuple[str, ...] = (
    "types",
    "max_bytes",
    "max_width",
    "max_height",
    "max_pixels",
    "live_photos",
    "grant_seconds",
    "transfer_attempts",
)


def policy_version(name: str, number: int) -> str:
    """The client-facing label of a setting's version, as its pointer holds it."""
    return f"{name}.v{number}"


def catalog_version(numbers: Mapping[str, int]) -> str:
    """The member's catalog version: the version numbers of ``CATALOG_SETTINGS``, in order."""
    return "catalog." + ".".join(str(numbers[name]) for name in CATALOG_SETTINGS)


def staff_subject_ok(value: object) -> bool:
    return isinstance(value, str) and STAFF_SUBJECT.fullmatch(value) is not None


def reason_ok(value: object) -> bool:
    return isinstance(value, str) and REASON.fullmatch(value) is not None


# -- the closed schemas --------------------------------------------------------------------


def _keys(value: object, keys: tuple[str, ...]) -> bool:
    return isinstance(value, dict) and set(value) == set(keys)


def _int(value: object, low: int, high: int) -> bool:
    return isinstance(value, int) and not isinstance(value, bool) and low <= value <= high


def _bool(value: object) -> bool:
    return isinstance(value, bool)


def _list_refusals(content: Any, current: Any) -> list[str]:
    if not _keys(content, ("matching", "pick_limit", "values")):
        return [SCHEMA]
    refusals: list[str] = []
    if content["matching"] != "list_values":
        refusals.append(MATCHING_USES_LIST_VALUES)
    limit = content["pick_limit"]
    if limit is not None and not _int(limit, 1, pf.SET_MAX):
        return [SCHEMA]
    values = content["values"]
    if not isinstance(values, list) or len(values) > LIST_TOTAL_MAX:
        return [SCHEMA]
    ids: list[str] = []
    for value in values:
        if not _keys(value, ("id", "label", "retired")):
            return [SCHEMA]
        if not isinstance(value["id"], str) or not pf.text_ok(value["label"], LABEL_MAX):
            return [SCHEMA]
        if not _bool(value["retired"]):
            return [SCHEMA]
        if value["id"] in pf.RESERVED_IDS:
            refusals.append(LIST_RESERVED_VALUE)
        elif pf.VALUE_ID.fullmatch(value["id"]) is None:
            return [SCHEMA]
        ids.append(value["id"])
    if len(set(ids)) != len(ids):
        return [SCHEMA]
    if sum(1 for value in values if not value["retired"]) > pf.SET_MAX:
        refusals.append(LIST_LIVE_VALUES)
    if isinstance(current, dict):
        published = {value["id"] for value in current.get("values", [])}
        if not published <= set(ids):
            refusals.append(LIST_VALUE_REMOVED)
    return refusals


def _narrowing_refusals(content: Any) -> list[str]:
    if not _keys(content, ("narrowable", "show_me_shown", "not_stated_seen_by")):
        return [SCHEMA]
    narrowable = content["narrowable"]
    if not _keys(narrowable, pf.FIELDS) or not all(_bool(v) for v in narrowable.values()):
        return [SCHEMA]
    refusals: list[str] = []
    if content["show_me_shown"] is not False:
        if not _bool(content["show_me_shown"]):
            return [SCHEMA]
        refusals.append(SHOW_ME_NEVER_SHOWN)
    if content["not_stated_seen_by"] != "keep_all":
        if not isinstance(content["not_stated_seen_by"], str):
            return [SCHEMA]
        refusals.append(NOT_STATED_KEEP_ALL_ONLY)
    return refusals


def _age_range_refusals(content: Any) -> list[str]:
    if not _keys(content, ("default_minimum", "default_maximum", "direction")):
        return [SCHEMA]
    minimum, maximum = content["default_minimum"], content["default_maximum"]
    if not _int(minimum, 0, AGE_CEILING):
        return [SCHEMA]
    if maximum is not None and not _int(maximum, 0, AGE_CEILING):
        return [SCHEMA]
    if content["direction"] not in ("both_ways", "viewer_only"):
        return [SCHEMA]
    refusals: list[str] = []
    if minimum < AGE_FLOOR or (maximum is not None and maximum < AGE_FLOOR):
        refusals.append(AGE_FLOOR_18)
    if maximum is not None and maximum < minimum:
        refusals.append(SCHEMA)
    return refusals


def _location_refusals(content: Any) -> list[str]:
    keys = (
        "chosen_area",
        "approximate_location",
        "distance_choices",
        "default_distance",
        "store_coordinates",
        "show_distance",
    )
    if not _keys(content, keys):
        return [SCHEMA]
    if not all(
        _bool(content[key]) for key in keys if key not in ("distance_choices", "default_distance")
    ):
        return [SCHEMA]
    if not (content["chosen_area"] or content["approximate_location"]):
        return [SCHEMA]
    choices = content["distance_choices"]
    if not isinstance(choices, list) or not 1 <= len(choices) <= DISTANCE_CHOICES_MAX:
        return [SCHEMA]
    ids: list[str] = []
    for choice in choices:
        if not _keys(choice, ("id", "label", "miles")):
            return [SCHEMA]
        if not isinstance(choice["id"], str) or pf.VALUE_ID.fullmatch(choice["id"]) is None:
            return [SCHEMA]
        if not pf.text_ok(choice["label"], LABEL_MAX):
            return [SCHEMA]
        if choice["miles"] is not None and not _int(choice["miles"], 1, MILES_MAX):
            return [SCHEMA]
        ids.append(choice["id"])
    if len(set(ids)) != len(ids) or content["default_distance"] not in ids:
        return [SCHEMA]
    if content["store_coordinates"] or content["show_distance"]:
        return [NO_COORDINATES_OR_DISTANCE]
    return []


def _discovery_refusals(content: Any, rematch: bool) -> list[str]:
    keys = ("enabled", "waiting_days") + (("after_block", "after_report") if rematch else ())
    if not _keys(content, keys) or not _bool(content["enabled"]):
        return [SCHEMA]
    days = content["waiting_days"]
    if days is not None and not _int(days, 1, WAITING_DAYS_MAX):
        return [SCHEMA]
    if content["enabled"] and days is None:
        return [SCHEMA]
    if rematch:
        if not (_bool(content["after_block"]) and _bool(content["after_report"])):
            return [SCHEMA]
        refusals = []
        if content["after_block"] or content["after_report"]:
            refusals.append(REMATCH_NEVER_AFTER_BLOCK_OR_REPORT)
        if content["enabled"]:
            refusals.append(REMATCH_NOT_BUILT)
        return refusals
    return []


def _history_refusals(content: Any, current: Any, onboarding_version: str | None) -> list[str]:
    keys = (*HISTORY_CAUSES, "unmatch", "block", "deletion", "consent_policy_version")
    if not _keys(content, keys):
        return [SCHEMA]
    if not all(content[cause] in HISTORY_VALUES for cause in HISTORY_CAUSES):
        return [SCHEMA]
    version = content["consent_policy_version"]
    if not isinstance(version, str) or POLICY_VERSION.fullmatch(version) is None:
        return [SCHEMA]
    refusals: list[str] = []
    if content["unmatch"] != "hidden" or content["block"] != "hidden":
        refusals.append(UNMATCH_BLOCK_HIDDEN)
    if content["deletion"] != "as_unmatch":
        refusals.append(DELETION_AS_UNMATCH)
    if isinstance(current, dict):
        more_readable = any(
            current.get(cause) == "hidden" and content[cause] == "read_only"
            for cause in HISTORY_CAUSES
        )
        if more_readable and (
            onboarding_version is None
            or version != onboarding_version
            or version == current.get("consent_policy_version")
        ):
            refusals.append(MORE_READABLE_NEEDS_CONSENT)
        if not more_readable and version != current.get("consent_policy_version"):
            # D2 (DM-55, Z6): a publication that makes nothing more readable keeps the version the
            # current setting names, so the limit cannot be crossed in two publications (the label
            # moved first, then a cause made readable under a version members already accepted).
            refusals.append(MORE_READABLE_NEEDS_CONSENT)
    return refusals


def _staff_approval_refusals(content: Any) -> list[str]:
    if not _keys(content, ("enabled", "stands_in_for")) or not _bool(content["enabled"]):
        return [SCHEMA]
    if not isinstance(content["stands_in_for"], list):
        return [SCHEMA]
    if content["stands_in_for"] != ["identity_verification"]:
        return [STAFF_APPROVAL_IDENTITY_ONLY]
    return []


def _media_refusals(content: Any) -> list[str]:
    """D10: the media policy's closed schema, then its ceilings in code."""
    if not _keys(content, MEDIA_KEYS):
        return [SCHEMA]
    types = content["types"]
    if (
        not isinstance(types, list)
        or not types
        or not all(isinstance(value, str) for value in types)
        or len(set(types)) != len(types)
    ):
        return [SCHEMA]
    if not all(_int(content[key], 1, 2**31 - 1) for key in ("max_bytes", "max_pixels")):
        return [SCHEMA]
    if not all(_int(content[key], 1, MEDIA_DIMENSION_MAX) for key in ("max_width", "max_height")):
        return [SCHEMA]
    if not _int(content["live_photos"], 1, 2**15 - 1):
        return [SCHEMA]
    if not _int(content["grant_seconds"], 1, MEDIA_GRANT_SECONDS_MAX):
        return [SCHEMA]
    if not _int(content["transfer_attempts"], 1, MEDIA_ATTEMPTS_MAX):
        return [SCHEMA]
    refusals: list[str] = []
    if not set(types) <= set(MEDIA_TYPES):
        refusals.append(MEDIA_TYPES_CEILING)
    if content["max_bytes"] > MEDIA_BYTES:
        refusals.append(MEDIA_BYTES_CEILING)
    if content["max_pixels"] > MEDIA_PIXELS:
        refusals.append(MEDIA_PIXELS_CEILING)
    if content["live_photos"] > MEDIA_COLLECTION:
        refusals.append(MEDIA_COLLECTION_CEILING)
    return refusals


def _photo_check_refusals(content: Any) -> list[str]:
    """SV2-R (OD-68): the toggle's closed schema, one boolean and nothing else."""
    if not _keys(content, ("enabled",)) or not _bool(content["enabled"]):
        return [SCHEMA]
    return []


def _change_limit_refusals(content: Any) -> list[str]:
    """SV2-L's D2: the change limits' closed schema, in which each number is a whole one, then each
    number's range in code. One outside its range, however far, is refused by its limit's name."""
    if not _keys(content, ("fields", "birth_date", "review")):
        return [SCHEMA]
    fields = content["fields"]
    if isinstance(fields, dict) and pf.LOOKING_FOR in fields:
        return [LOOKING_FOR_UNLIMITED]
    if not _keys(fields, LIMITED_FIELDS):
        return [SCHEMA]
    if not all(_keys(limit, ("changes", "days")) for limit in fields.values()):
        return [SCHEMA]
    if not _keys(content["birth_date"], ("corrections",)):
        return [SCHEMA]
    if not _keys(content["review"], ("returns", "days")):
        return [SCHEMA]
    ranged = [
        *((limit["changes"], CHANGES, CHANGES_1_TO_5) for limit in fields.values()),
        *((limit["days"], CHANGE_DAYS, CHANGE_DAYS_30_TO_365) for limit in fields.values()),
        (content["birth_date"]["corrections"], CORRECTIONS, CORRECTIONS_1_TO_3),
        (content["review"]["returns"], REVIEW_RETURNS, RETURNS_2_TO_5),
        (content["review"]["days"], REVIEW_DAYS, REVIEW_DAYS_60_TO_180),
    ]
    if any(type(number) is not int for number, _range, _limit in ranged):
        return [SCHEMA]
    return [limit for number, (low, high), limit in ranged if not low <= number <= high]


def _priorities_refusals(content: Any) -> list[str]:
    """SV3-P's D4: the discovery priorities' closed schema, two switches and two whole numbers, then
    each number's range in code."""
    keys = ("ranking", "zero_rule", "starting_importance", "changes_a_day")
    if not _keys(content, keys) or not (_bool(content["ranking"]) and _bool(content["zero_rule"])):
        return [SCHEMA]
    ranged = (
        (content["starting_importance"], STARTING_IMPORTANCE, STARTING_IMPORTANCE_1_TO_100),
        (content["changes_a_day"], CHANGES_A_DAY, CHANGES_A_DAY_3_TO_50),
    )
    if any(type(number) is not int for number, _range, _limit in ranged):
        return [SCHEMA]
    return [limit for number, (low, high), limit in ranged if not low <= number <= high]


def _recommended_refusals(content: Any) -> list[str]:
    """AC3's D2: the closed schema of Recommended's size, one whole number and nothing else (a
    boolean is no number), then its range in code."""
    if not _keys(content, ("size",)) or type(content["size"]) is not int:
        return [SCHEMA]
    low, high = RECOMMENDED_SIZE
    return [] if low <= content["size"] <= high else [RECOMMENDED_5_TO_100]


def _starting_priorities(entry: Mapping[str, Any]) -> dict[str, priorities.Priority]:
    """One main answer's ten, as a member's own would be held."""
    return {
        category: priorities.Priority(
            given["importance"], given["level"], category == entry["number_one"]
        )
        for category, given in entry["priorities"].items()
    }


def _places(content: Mapping[str, Any]) -> set[tuple[str, str]]:
    """Each answer that the starting points name, with its main one; a main one's is itself."""
    return {(i, e["id"]) for e in content["answers"] for i in (e["id"], *e["finer_ids"])}


def _starting_point_refusals(content: Any, current: Any) -> list[str]:
    """SV2-S's D1: the starting points' closed schema, then what each entry and all of them together
    must be. A whole set is ``priorities.set_refusal``'s to say. Whether the "looking for" list has
    these answers is not checked: an answer that only one of the two settings names cannot be saved
    (``profile_fields.answer_refusal``), so neither has to be published in step with the other.
    Last, and only for a content with nothing else against it: every answer of ``current`` keeps its
    place (DM-133). Nothing ever leaves, so no earlier version has to be read."""
    if not _keys(content, ("answers",)):
        return [SCHEMA]
    answers = content["answers"]
    if not isinstance(answers, list) or len(answers) > pf.SET_MAX:
        return [SCHEMA]
    named: list[str] = []
    for entry in answers:
        if not _keys(entry, ("id", "finer_ids", "number_one", "priorities")):
            return [SCHEMA]
        if not isinstance(entry["finer_ids"], list) or len(entry["finer_ids"]) > pf.SET_MAX:
            return [SCHEMA]
        ids = [entry["id"], *entry["finer_ids"]]
        if not all(isinstance(i, str) and pf.VALUE_ID.fullmatch(i) is not None for i in ids):
            return [SCHEMA]
        if any(i in pf.RESERVED_IDS for i in ids):
            return [SCHEMA]
        if not isinstance(entry["number_one"], str | None):
            return [SCHEMA]
        ten = entry["priorities"]
        if not isinstance(ten, dict) or not all(
            _keys(given, ("importance", "level")) for given in ten.values()
        ):
            return [SCHEMA]
        named += ids
    refusals: list[str] = []
    if not answers:
        refusals.append(STARTING_POINTS_NAME_A_MAIN)
    if len(set(named)) != len(named):
        refusals.append(STARTING_POINTS_NAME_ONCE)
    for entry in answers:
        chosen = _starting_priorities(entry)
        if priorities.set_refusal(chosen) is not None:
            refusals.append(STARTING_POINTS_WHOLE)
        if any(priority.importance == 0 for priority in chosen.values()):
            refusals.append(STARTING_POINTS_NEVER_ZERO)
    if not refusals and current is not None and not _places(current) <= _places(content):
        refusals.append(STARTING_POINTS_KEEP_PLACES)
    return refusals


def _consent_refusals(content: Any) -> list[str]:
    if not _keys(content, ("development", "text")) or not _bool(content["development"]):
        return [SCHEMA]
    if not pf.text_ok(content["text"], CONSENT_TEXT_MAX):
        return [SCHEMA]
    return []


def publication_refusals(
    name: str,
    content: Any,
    current: Any = None,
    *,
    onboarding_consent_version: str | None = None,
) -> tuple[str, ...]:
    """Why ``content`` cannot be published as the next version of ``name``, given the current
    version's content (``None`` for the launch default), or nothing. ``chat.history`` also needs
    the onboarding consent's current version label (the H rule)."""
    if name in LIST_SETTINGS.values():
        found = _list_refusals(content, current)
    elif name == NARROWING:
        found = _narrowing_refusals(content)
    elif name == AGE_RANGE:
        found = _age_range_refusals(content)
    elif name == LOCATION:
        found = _location_refusals(content)
    elif name in (RESURFACING, UNDO):
        found = _discovery_refusals(content, rematch=False)
    elif name == REMATCH:
        found = _discovery_refusals(content, rematch=True)
    elif name == HISTORY:
        found = _history_refusals(content, current, onboarding_consent_version)
    elif name == STAFF_APPROVAL:
        found = _staff_approval_refusals(content)
    elif name in (ONBOARDING_CONSENT, SENSITIVE_CONSENT):
        found = _consent_refusals(content)
    elif name == MEDIA_POLICY:
        found = _media_refusals(content)
    elif name == PHOTO_CHECK:
        found = _photo_check_refusals(content)
    elif name == CHANGE_LIMITS:
        found = _change_limit_refusals(content)
    elif name == PRIORITIES:
        found = _priorities_refusals(content)
    elif name == STARTING_POINTS:
        found = _starting_point_refusals(content, current)
    elif name == RECOMMENDED:
        found = _recommended_refusals(content)
    else:
        found = [SCHEMA]
    return tuple(dict.fromkeys(found))


def field_list(
    field: str, content: Mapping[str, Any], narrowing: Mapping[str, Any], setting_version: int
) -> pf.FieldList:
    """One field's list from its setting's content and the narrowing setting's."""
    return pf.FieldList(
        field,
        tuple(
            pf.ListValue(value["id"], value["label"], bool(value["retired"]))
            for value in content["values"]
        ),
        content["pick_limit"],
        bool(narrowing["narrowable"][field]),
        setting_version,
    )


@dataclass(frozen=True)
class StartingPoint:
    """What one main answer to "looking for" starts a member with, and the finer answers that belong
    to it (SV2-S's D1), from ``profile.starting_points``."""

    answer: str
    finer_ids: tuple[str, ...]
    priorities: Mapping[str, priorities.Priority]


def starting_points(content: Mapping[str, Any]) -> dict[str, StartingPoint]:
    """The setting's entries, by their main answer."""
    return {
        entry["id"]: StartingPoint(
            entry["id"], tuple(entry["finer_ids"]), _starting_priorities(entry)
        )
        for entry in content["answers"]
    }
