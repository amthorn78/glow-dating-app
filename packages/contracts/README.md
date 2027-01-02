# Application contracts

Two contracts remain distinct:

| Contract | Current scope |
|---|---|
| `development/gapp-dev-v1.schema.json` and `development/openapi.json` | Three implemented, isolated development GET responses, plus an additive in-memory discovery page DTO. No new HTTP route. Compatibility stays pending/fixture; readiness stays 503. |
| `production/gapp-api-v1.schema.json`, `production/openapi.json` and `production/flows-v1.json` | P02 app-owned logical production contract/state baseline, with executable schema and transition-oracle checks. No production routes, auth wiring, persistence or providers are implemented by this package. |

[Production contracts](../../docs/architecture/production-contracts.md) defines every F01–F20 owner, projection, actor, state/error/version and pending-policy boundary. The JSON Schema files own payloads; flow registry owns transition tuples and projection scopes. `transition_contract.py` is test-only design validation, not runtime API authorization. HDE wire fields and credential APIs are not invented. F01 references maintained allauth; final HDE ready output remains unavailable pending A01/A07.

## Generate and check

Use repository Node 24.19.0/npm 11.9.0. From the repository root:

```bash
npm ci --ignore-scripts --prefix apps/mobile
npm ci --ignore-scripts --prefix packages/contracts
npm run generate --prefix packages/contracts
npm run check --prefix packages/contracts
PYTHONPATH=services/api services/api/.venv/bin/python -m unittest discover -s packages/contracts/tests -v
```

Generation uses exact-pinned `json-schema-to-typescript` for types and Ajv 2020-12 standalone for validators. Committed artifacts live in `apps/mobile/src/contracts/generated/`. `--check` regenerates in memory and compares bytes; generated code is not hand edited. Standalone validators need the pinned Ajv/ajv-formats runtime helpers, but do not compile schema or evaluate new code on the phone. Python uses the existing locked jsonschema dependency and a narrow standard-library UTC calendar checker because optional RFC3339 checking is not installed. All date/time spelling is restricted by the schema. Dependencies and license metadata are inventoried; this is not a legal clearance.

`corpus/shared-v1.json` runs unchanged through Python and the actual generated JavaScript validators. It includes every named DTO, rejection of extra/private fields, Unicode scalar length, combining marks, explicit whitespace, unpaired surrogates, regex end-anchor/newline cases, dates, duplicate candidate IDs/dimension keys and state-dependent projection leakage. Duplicate keys are enforced after shape validation in a small shared semantic rule; standard JSON Schema alone does not enforce key-level array uniqueness. TypeScript types alone never validate network JSON. The current development parser now uses these generated validators, replacing its former hand-written length/trim checks.

[Contract evidence](../../docs/testing/contract-baseline.md) records commands/results and limits. Database-dependent authentication, constraints, concurrency, outbox durability, provider enforcement and native/device acceptance remain unproved here.

## P05.1 raw-fact conformance

`fixtures/reciprocal-eligibility-v1.json` is a separate canonical development
truth table, consumed unchanged by API `tests/test_eligibility_facts.py` and mobile
`src/eligibility/facts.test.ts`. It specifies raw participant/policy/block/clock
inputs and independent expected predicates/directions/pair states; it is not a
client DTO or production authorization request. It also drives the bounded
provider batch's zero-call exclusions and ready positive controls. The existing
JSON Schema/generated candidate contract is unchanged. See
[source/policy mapping](../../docs/architecture/reciprocal-eligibility-fixtures.md)
and [actual P05.1 evidence](../../docs/testing/p05-1-checkpoint.md).

## P05.2 discovery composition

`DevelopmentDiscoveryPage` adds a closed development DTO without changing the
existing layout GET or production contract. The Python discovery composition and
explicitly fictional mobile in-memory adapter share this shape. The page contains
fixture viewer/session/request/queue correlation, mode, state, at most two
`DevelopmentDiscoveryProfile` projections and an optional continuation. This new
profile type preserves the existing fields and adds one to four unique simulated
approved-media delivery references; the original `DevelopmentProfile` is unchanged.
Only `fixture-approved-…` labels are accepted, with no real photo URL or claim of
provider delivery. All compatibility
remains `pending`/`fixture`, including synthetic provider success. There are no
numeric scores, bands, private birth facts, preferences, block details, mapping
references or provider payloads in the projection.

`ready` has one or two cards; `partial` permits zero to two cards and denotes
incomplete synthetic provider work. `empty`, `exhausted`, `reload_required` and
`error` have no cards or continuation. Normal queue outcomes require a queue
identity; errors before queue creation may use null. Identity and cursor fields
use bounded opaque strings. Shape validation does not establish the current
actor, source versions, queue freshness or authority: the adapters and mobile
adoption checks enforce those boundaries. Cursors are non-durable in-memory
handles, not production signing, encryption or access secrets.

`fixtures/discovery-v1.json` contains one shared fictional viewer and fourteen
independent candidate records: six eligible pairs plus exclusions and missing
facts. It provides full participant, approved-media, policy, directional-block and
mapping inputs, explicit synthetic provider states, limits and independent
expected decisions/order. Runtime adapters consume the raw inputs rather than
the expected results. Both modes use the same eligible population and retain
independent progress; recommended order uses synthetic priority followed by
profile ID, and broader order uses profile ID. Priority has no Human Design
meaning. See [discovery architecture](../../docs/architecture/discovery-fixtures.md)
and [P05.2 evidence](../../docs/testing/p05-2-checkpoint.md).

The shared schema corpus runs valid and invalid page states, identity constraints,
private/unknown fields, pending-only compatibility, cursor restrictions and
duplicate IDs through Python and generated JavaScript validators. The JavaScript
cases also exercise the actual page parser. Existing development and production
cases remain unchanged.

## P05.3 interaction command boundary

Production `InteractionIntent`, `UnmatchIntent`, `BlockIntent` and their existing
projections retain strict lowercase UUID identities and numeric safe-integer
versions. `fixtures/interactions-v1.json` supplies an explicit, fictional
composition-owned registry mapping P05.2 account/profile handles to distinct app
account/profile UUIDs. The adapter binds a current authorized queue to its own
UUID batch and version; a client cannot provide a profile-to-account mapping.
The shared raw command traces include private unilateral actions, both reciprocal
orders, same-intent replay, changed action/target conflicts, unresolved pass
reversal, participant unmatch and block/unblock without restoration. Expected
values are test oracles and are never loaded as permission.

The additive unpublished production catalog types `CommandReceipt` and
`InteractionCommandResult` are internal command shapes, separate from the existing
`AppResponse` union and empty production HTTP paths. Older existing response
validators continue to reject the new discriminator. A deployed consumer must
negotiate a future supported contract before using it; neither route activation
nor a silent deployed contract extension occurs here.

A receipt contains only original `outcome_code`, `object_ref` and
`committed_version`. The result separately carries `replayed` and a freshly
permitted `current_projection`, or null. Projection type must match the command
family. Receipt values cannot be reconstructed from a mutable current row or
changed to that row's newer state/version. Deduplication uses trusted
**actor/operation/key**; target and every other intent-defining field belong to
the canonical digest. Request correlation is independent. A changed target
conflicts on the original key. Recovery of a committed intent may precede old
batch/expected-version checks after present actor/object access checks, while a
new key never bypasses current authorization.

`DevelopmentInteractionEvent` is a closed logical outbox shape with event UUID,
kind, aggregate UUID/version and `gapp-interactions-fixture-v1`. The event UUID is
its delivery dedup identity. It contains no directional action, account, profile,
birth, token or provider body. No actual external dispatch is implemented.
The shared Python/generated-JavaScript corpus checks all new shapes, absent
projection, private-field rejection, strict UUID/version boundaries and the
preserved `AppResponse` negotiation boundary.

The provisional `IdempotencyRecord` and its existing unapplied migration agree on
minimal nullable receipt columns, mandatory complete receipt on `completed`,
absent receipt on `pending`, safe positive committed versions and the unchanged
actor/operation/key unique constraint. The outcome code now distinguishes the
interaction-family outcomes. These are static design guarantees only; no DDL or
database test was executed. P11 must prove durable immutable receipt/outbox
publication, canonical-pair uniqueness, all-writer versioning and actual races.

## P06.2 C1 conversation reads

Under OD-45 the app holds no provider credential and Glow's API serves conversation
history and new messages. F11 gains the closed DTOs `ConversationList`,
`ConversationSummary`, `LatestMessageMarker`, `MessagePage`, `ConversationMessage`,
`MessagePageRequest` and `ReadCursorIntent`; the three responses join `AppResponse` and
`ReadCursorIntent` joins `AppIntent`, as `MediaCollection` did, with no route or deployed
negotiation. `ChannelEntitlement` loses `channel_ref`, the provider's channel ID. The
shared corpus adds each new DTO's valid forms and state rules, and rejects every provider
field (a provider user, channel or message ID, a user or member object, custom data, a
provider timestamp, an event type such as `member.updated` or `ai_indicator.update`, and
an error text) in each new DTO, nested messages and conversations, `ChannelEntitlement`,
`MessageSubmission`, `Error` and an `AppResponse`, through Python and the generated
validators. The server's projections are `services/api/glow_domain/chat_projections.py`.
See [production contracts](../../docs/architecture/production-contracts.md), "F11 under
OD-45".

## SV2 Stage A: the profile's contract

SV2's Stage A ([brief](../../docs/planning/sv2-profiles-media.md), revision 5, D11; DM-52 to
DM-55) adds closed DTOs to the unpublished design catalog, each in its flow's request or
response contracts and projected to the `owner` only. Every existing DTO is unchanged; the new
intents join `AppIntent` and the new responses join `AppResponse`, as P04.3's `MediaCollection` and
C1's responses did, so older validators reject the new discriminators, and a deployed transport
negotiates support before returning them. No route is activated: the production catalog's paths
map stays empty, and the sealed server routes are `services/api/glow_profiles`'s.

- **F02:** `SensitiveConsentIntent` → `OwnSensitiveConsent` (the sensitive-fields consent, its own
  intent, since `ConsentIntent` has no purpose field); `AdultCheckIntent` → `OwnAgeState` (the
  adult check's self-entered date at the eligibility step, D7).
- **F04:** `ProfileFieldIntent` → `OwnProfileFields` (one of the four two-way list fields, with
  `OwnFieldValue`, the bounded `OwnWords` and the display flag); `FiltersIntent` → `OwnFilters`
  (the age range, never below 18, and the distance choice); `AreaIntent` → `OwnArea` (the home area
  by its `AreaId`); `AreaQuery` → `NearestArea` (the phone's approximate location as a query that
  changes nothing: bounded coordinates in the body, never echoed, and no distance in the answer);
  `ProfileCatalog` (the lists as `CatalogField` and `CatalogValue`, which may be narrowed, the
  defaults, the ways of locating, the distance choices by label, and the consent policies'
  current versions as `ConsentPolicy`); and `OwnCompletion` (the owner's missing requirements, a
  closed list of its own: `identity_verification` is the verification company's check, not
  `OnboardingEligibility`'s `verify_identity`, which is email verification).
- **"Show me" sets** keep `PreferencesIntent` and `OwnPreferences`: a set that keeps all is
  exactly `["all"]` in `accepted_option_ids`, which includes values the console adds later and
  `not-stated`; a narrowed set lists live values only and never holds `all` or `not-stated`.
  Orientation and relationship status may hold `["not-stated"]` as a member's own value.
- **The birth time** is required by the server (Nathan, 10 November 2026): `BirthInput` still
  allows `time_precision` `unknown`, and the server refuses it as policy.
- **The registry** (`flows-v1.json`; DM-53's W5) gains F02's `accept_sensitive`,
  `withdraw_sensitive`, `adult_check`, `adult_check_failed`, `id_check_passed` (`provider`),
  `approve_without_id` and `revoke_approval` (`moderator`, staff acting as moderators), F03's
  `date_changed` to `missing` from each resolution, and F04's `requirement_removed` (`system`), each
  with an allowed and a forbidden example in `tests/test_transition_contract.py`. `staff_approval`
  is a new trusted test prerequisite. F05 is Stage B's.
- **Correction C1** (DM-54, Y4) adds two F04 entries, each with its allowed and forbidden
  examples: `requirements_met` from `incomplete` to `visible` (`system`; `eligible`; `A05`), the
  completion that follows a write in another flow (D9's recompute), as `requirement_removed` is the
  demotion that follows one, while a completion in an F04 owner command keeps `complete`
  (`owner`); and `restrict` from `visible` and from `paused` to `restricted` (`moderator`; `A05`),
  SV2's staff operation through `glow_chat`'s writer. No existing entry changes, and no DTO.
- **Correction C2** (DM-55, finding 14, under W5) adds two F02 entries, each `owner` with the
  policy `consent_current`: `accept` from `accepted` to `accepted` and `accept_sensitive` from
  `accepted` to `accepted`, the re-acceptance at a newer version that both consent writers make.
  Each has an allowed example (the current version, newer than the one accepted) and a refused one
  (an old version: no `consent_current`, `policy_unresolved`; another owner, `forbidden`).
  `test_sv2_registry_prerequisites_are_pinned` pins every SV2 entry's prerequisites (four in all:
  `consent_current`, `A05`, `staff_approval` and eligibility) and the oracle's trusted test
  prerequisites to the contract document's list. No existing entry changes, and no DTO.
- **The shared corpus** gains 123 cases: each new DTO's valid forms, a private extra field, its
  bounds and conditional rules, coordinates or a distance where none may appear, and each new
  discriminator in `AppIntent` and `AppResponse`, through Python and the generated validators.
  Regeneration rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`; `gapp-dev-v1.ts`
  is unchanged. Ajv numbers its compiled schemas in order, so a review checks the outputs by
  regenerating them, not by reading their diff.
- **SV2 Stage B** (the brief, revision 7, D10 and D11; DM-57 U9): F05's `approve` and `reject` from
  `review_pending` become the automated check's (`system`, still with `A05`; OD-61). They are the
  only existing entries that change, and `test_f05_quarantine_cannot_be_published_by_uploader`
  changes with them: the uploader and staff are now `forbidden` for an approval and a rejection
  alike, and the system with `A05` `allowed` for both; the system without `A05` is
  `policy_unresolved` for an approval (the test has no rejection without `A05`; SV2 Stage B's
  correction C2, N7); and an approval from `quarantined` (by the uploader or by the system with
  `A05`) or from `removal_pending` (by the system with `A05`) is a `state_conflict`. `restrict_media` stays `moderator`. No entry
  is added, since every transition Stage B's writers make is in F05 already (an upload with no
  variant takes `review`, then `reject`), and no DTO: F05's member routes use `MediaIntent`,
  `MediaLifecycle`, `MediaUploadGrant` and `MediaCollection` unchanged, and `MediaUploadGrant`
  carries no credential (DM-57 U3). Regeneration changes no generated output, and the corpus is
  unchanged.

## SV3 Stage A: the discovery page's contract

SV3's Stage A ([brief](../../docs/planning/sv3-eligibility-discovery-interactions.md), revision 2,
D13 (a); DM-60 Q12) adds three closed DTOs to the unpublished design catalog for F07's page, as
SV2's did. Every existing DTO is unchanged, `CandidatePage` and `CandidateProfile` included, and no
existing registry entry changes. The new response joins `AppResponse`, so older validators reject its
discriminator and a deployed transport negotiates support before returning it. No route is activated:
the production catalog's paths map stays empty, and the sealed server route is
`services/api/glow_discovery`'s.

- **`CandidateCardPage`** (`kind: candidate_card_page`): `CandidatePage`'s fields and state rules
  (non-ready pages hold no items or cursor; a ready page holds at least one), with the collection
  named by its own `collection` field and `CandidateCard` items, at most 50.
- **`CandidateCard`:** the existing `CandidateProfile`, unchanged, with `CandidateDetails`. Its
  `profile_id` is the profile's own, repeated at the card's top level, so that the contract's
  unique-key rule over a page's `items` (`runtime.py`'s `unique_keys` and the app's
  `validation.ts`, both unchanged) applies to cards as it does to `CandidatePage`'s profiles.
- **`CandidateDetails`:** what a card shows beyond `CandidateProfile` (OD-60): the candidate's
  "looking for" values, always; gender, orientation and relationship status only while the
  candidate's display flag for that field is on, with their own words for gender and orientation
  (display only; relationship status has none); and the name of the area they chose (the second
  A05 message's location (a), "reveals only the area the member chose"). It never carries a "show
  me" set, a filter, an area ID, an internal point, a distance, a birth date, a count or a reason.
- **The registry** (`flows-v1.json`): F07 gains `CandidateCardPage` as a response contract,
  projected to its `owner` (the viewer) only, with an allowed and a forbidden example in
  `tests/test_transition_contract.py` (`test_sv3_card_page_is_the_viewers_own`), which also pins
  F07's request, its first response, its six transitions and `CandidatePage`'s projection as they
  were. No transition is added: a page with no cursor makes F07's `request` and then
  `eligible_results`, `no_results` or `outage` in one transaction.
- **The shared corpus** gains 54 cases: each new DTO's valid forms, each non-ready state with and
  without items, the bounds (51 items, a 101-character cursor, a cursor ending in a newline), a
  ready compatibility status, an age under 18, duplicate card IDs, every private field (a "show me"
  set, a filter, an area ID, a coordinate, a distance, a birth date, a count, a reason, a viewer
  ID), the old page's discriminator, and the new discriminator in `AppResponse`, through Python and
  the generated validators.
- **Regeneration** rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`;
  `gapp-dev-v1.ts` is unchanged, and a second `npm run generate` changes nothing. A card's
  `value_ids` rule for gender and orientation (at least one value unless own words are given) is an
  `if`/`then`, which the generated types do not show.

## SV3 Stage B: the interactions' contract

SV3's Stage B ([brief](../../docs/planning/sv3-eligibility-discovery-interactions.md), revision 15,
D9 to D13; DM-60) adds four closed DTOs to the unpublished design catalog for D12's undo, which had
none: `InteractionIntent`'s actions are `like` and `pass`, and neither `CommandReceipt`'s outcome
codes nor `InteractionOutcome`'s states hold a withdrawn pass. Like, pass, unmatch and block use the
existing `InteractionIntent`, `InteractionOutcome`, `MatchProjection`, `UnmatchIntent`,
`BlockIntent`, `BlockOutcome`, `CommandReceipt` and `InteractionCommandResult` unchanged. The only
touch to existing definitions is two union additions, each appended at the end:
**`InteractionUndoIntent` joins `AppIntent`'s `oneOf`**, as SV2's intents did, and
**`InteractionUndoOutcome` joins `AppResponse.data`'s `oneOf`**, as Stage A's `CandidateCardPage`
did, so older validators reject the new discriminators and a deployed transport negotiates support
before returning them. Every other existing DTO is unchanged, its properties and enums included.
No route is activated: the production catalog's paths map stays empty (`openapi.json` gains the
four as `components.schemas` references only), and the sealed server routes are
`services/api/glow_discovery`'s (`contract.py`'s `UNDO_INTENT`, `undo_outcome`, `receipt` and
`command_result`).

- **`InteractionUndoIntent`** (`operation: interaction_undo`): `CommandMeta` and the target's
  `target_profile_id`, nothing else; `expected_version` addresses the actor's directional row. It
  accepts exactly what the server's `UNDO_INTENT` accepts: no batch, action, actor, account or other
  member's field.
- **`InteractionUndoOutcome`** (`kind: interaction_undo`): the target's profile ID, the row's
  version (1 to 9007199254740991) and `state: withdrawn`: the actor's own pass, withdrawn, with the
  row kept and its version advanced (D12).
- **`InteractionUndoReceipt`:** `outcome_code: withdrawn`, `object_ref` and `committed_version`,
  `CommandReceipt`'s shape, immutable and minimal as it is; `CommandReceipt`'s outcome codes stay as
  they were.
- **`InteractionUndoCommandResult`** (`kind: interaction_undo_command_result`): internal, as
  `InteractionCommandResult` is, and not in `AppResponse`: the original `InteractionUndoReceipt`,
  `replayed`, and a `current_projection` that is `InteractionUndoOutcome`, `InteractionOutcome` (the
  actor's later like or pass of the same target) or null.
- **No other member's data:** the undo's DTOs carry no other member's value, count, reason or a
  block's direction, and no match. Each is closed, and the corpus rejects each such field.
- **The registry** (`flows-v1.json`): F08 gains `InteractionUndoIntent` as a request contract and
  `InteractionUndoOutcome` as a response contract, projected to its `owner` only, and three new
  transitions after its existing five: `undo` from `passed` to `withdrawn` (`owner`; `A05`; no
  eligibility), and `like` and `pass` from `withdrawn` (`owner`; current eligibility), the actions
  that may follow an undo. `tests/test_transition_contract.py`'s
  `test_sv3_undo_is_the_actors_own_and_additive` gives each an allowed example and forbidden ones
  (another member, a revoked session, staff and the system: `forbidden`; `A05` missing:
  `policy_unresolved`; a stale version: `stale_version`; eligibility unknown or denied:
  `forbidden`; an undo from `liked`, `withdrawn` or `none`: `state_conflict`), keeps a pass over a
  like and a rematch (F09 and F10) as `state_conflict`, projects the new outcome to the owner only,
  and pins F08's first five transitions, its first request and response contracts and
  `InteractionOutcome`'s projection as they were, with F07, F09, F10 and F13 unchanged. `A05` is an
  existing policy, so `test_sv2_registry_prerequisites_are_pinned` passes unchanged. No existing
  entry changes; F08's two single-item contract lists gain a comma before their second item.
- **The shared corpus** gains 73 cases (14 valid, 59 invalid): each new DTO's valid forms; for the
  intent, extra fields (`batch_id`, `batch_version`, `action`, an account or other profile ID), a
  wrong operation, a missing `meta` or target, an uppercase, development or newline-ended ID and
  `expected_version`'s bounds; for the outcome, the states `passed` and `liked`, a `match_id`, an
  actor or account ID, another member's state, a count, a reason, a block's direction and versions
  0 and 9007199254740992; the receipt with `liked` or `passed`; the result with each allowed
  projection and null, refusing a `MatchProjection` or `BlockOutcome` projection and a
  `CommandReceipt`'s `liked` receipt; the existing `InteractionOutcome` with `withdrawn`,
  `CommandReceipt` with `withdrawn`, `InteractionCommandResult` holding the undo's receipt or
  outcome, and `InteractionIntent` with the action `undo`, each still invalid; and both union
  additions, with the receipt and the internal result still refused by `AppResponse`, through
  Python and the generated validators.
- **Regeneration** rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`;
  `gapp-dev-v1.ts` is unchanged, and a second `npm run generate` changes nothing.

## SV3 Stage B, correction B-C1: the actor's own versions

Correction B-C1 ([brief](../../docs/planning/sv3-eligibility-discovery-interactions.md), revision
16, D13's "The actor's own versions" and its section "Stage B, correction B-C1"; DM-74, on Codex's
finding on PR47) adds one closed DTO to the unpublished design catalog, for the one owner-only read
of the actor's own versions: F08's like, pass and undo and F13's block and unblock compare
`CommandMeta.expected_version` with the actor's own row (zero for its absence), and a client that
has lost its own command answers, or a second device, had no read that returned that version. The
only touch to an existing definition is one union addition, appended at the end:
**`OwnInteractionVersions` joins `AppResponse.data`'s `oneOf`**, as `InteractionUndoOutcome` did.
Every other existing DTO is unchanged, its properties and enums included; no request DTO is added
(the read takes the profile ID in its path), and no `ApiError` code. No route is activated: the
production catalog's paths map stays empty (`openapi.json` gains the DTO as a `components.schemas`
reference only), and the sealed server route is `services/api/glow_discovery`'s
`GET api/v1/interactions/<profile_id>` (`contract.py`'s `own_versions`).

- **`OwnInteractionVersions`** (`kind: own_interaction_versions`): the profile ID as asked
  (`target_profile_id`), the actor's own directional row's `interaction_state` (`none`, `liked`,
  `passed` or `withdrawn`) and `interaction_version`, and the actor's own block's `block_state`
  (`none`, `active` or `removed`) and `block_version`. Each version is 0 to 9007199254740991, and
  two `if`/`then`/`else` rules tie it to its state: `none` is exactly 0, any other state 1 or more.
  The generated types do not show those rules.
- **No other member's data:** it carries no other member's like, pass or block, no match, no
  actor or account ID, no profile state, count, reason or direction. It is closed, and the corpus
  rejects each such field.
- **The registry** (`flows-v1.json`): F08's and F13's response contracts each gain
  `OwnInteractionVersions`, projected to its `owner` only, after their existing ones; no request
  contract and no transition changes. `tests/test_transition_contract.py`'s
  `test_sv3_own_versions_are_the_actors_own_and_additive` gives the allowed example (the owner with
  a valid session) and the forbidden ones (the other member, a participant, a revoked session,
  staff, the system, a provider and the public: `not_found`), and checks that only F08 and F13
  carry it, as a response only. `test_sv3_undo_is_the_actors_own_and_additive` pins F08's and
  F13's lists with the new DTO and every transition of F07 to F10 and F13 as it was.
- **The shared corpus** gains 66 cases (9 valid, 57 invalid): the DTO's valid forms (no rows, each
  state, the maximum versions); `none` with a version above 0 and a row's state with version 0;
  each state field with another field's or an unknown state; each version negative, overflowing,
  fractional, a string, a boolean or null; each field missing; another `kind`; an uppercase,
  development or newline-ended ID; twelve fields for the other member's rows, a match, an actor or
  account, the profile's state, a count, a reason or a direction; the union addition, valid and
  invalid; and the existing `InteractionOutcome` and `BlockOutcome` with state `none` or version 0,
  each still invalid; through Python and the generated validators.
- **Regeneration** rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`;
  `gapp-dev-v1.ts` is unchanged, and a second `npm run generate` changes nothing.

## SV2-R: the photo check's toggle, two F05 transitions

SV2-R ([brief](../../docs/planning/sv2-r-od-68-requirements-change.md), revision 6, R2; OD-68;
DM-84 section 5; DM-91 4.3) puts the automated photo check behind a toggle, `media.photo_check`,
off at launch, in SV2's settings store. A photo approved while it was off goes through the check
once it is on (`glow_profiles.media.recheck`), and the check's decision on that photo needs a
`system` transition out of `approved`, which F05 had none of (`restrict_media` is the moderator's).

- **The registry** (`flows-v1.json`): F05 gains two entries after its existing thirteen, each
  `system` with the policy `A05`, not eligible and with no active match: `approve` from
  `approved` to `approved` (the check keeps the photo shown, and its decision becomes the photo's
  review reference, as `reorder` is the owner's `approved` to `approved`), and `reject` from
  `approved` to `rejected` (the photo leaves view). No existing entry changes, and no DTO; every
  other unlisted transition stays forbidden. `glow_domain.media.TRANSITIONS` holds the same two,
  and `services/api/tests/test_profile_media.py` holds the two tables equal.
- **The examples:** `tests/test_transition_contract.py`'s
  `test_sv2r_f05_system_transitions_out_of_approved` allows both for the system with `A05`;
  refuses the owner, a moderator and a participant (`forbidden`) and the system without `A05`
  (`policy_unresolved`); keeps `approve` to `rejected`, `reject` to `approved` or to
  `review_pending`, `approve` to `review_pending`, `review`, `uploaded` and `purged` from
  `approved` a `state_conflict`; and pins F05's five transitions out of `approved`.
- **The identity requirement** is set aside in the server's completion rule (R1), and the
  completion read's closed list keeps `identity_verification`, so the schema is unchanged.
- **Regeneration** reads only the schemas, so it changes no generated output; the corpus is
  unchanged.

## SV2-L: what is left of the change limits

SV2-L ([brief](../../docs/planning/sv2-l-change-limits.md), revision 2, D4; OD-64; DM-119, BF4) adds
two closed DTOs to the unpublished design catalog, for the one owner-only read of how many changes a
member has left. `OwnFieldValue` and `OwnAgeState` are closed payloads, so neither gains a count. The
only touch to an existing definition is one union addition, appended at the end:
**`OwnChangeLimits` joins `AppResponse.data`'s `oneOf`**, as `OwnInteractionVersions` did, so older
validators reject the new discriminator. Every other existing DTO is unchanged, no request DTO is
added, and `rate_limited`, the refusal's code, was in `Error` already. No route is activated: the
production catalog's paths map stays empty, and the sealed server route is
`services/api/glow_profiles`' `GET api/v1/profile/change-limits` (`contract.py`'s
`own_change_limits`).

- **`OwnChangeLimits`** (`kind: own_change_limits`): `gender`, `orientation` and
  `relationship_status`, each an `OwnChangeLimit`, and `birth_date`, whose one field is
  `corrections_left`: the corrections of all the birth details, under the date's name (SV2-L2, below).
  "Looking for" has no limit and is not in it.
- **`OwnChangeLimit`:** `changes_left` and `next_change_at`, an `Instant` or null. One
  `if`/`then`/`else` ties the two: a time is given exactly when `changes_left` is 0. The generated
  types do not show that rule. The birth details have no time, since none brings a correction back.
- **The numbers' maximum, 100, is a transport ceiling,** above the 5 changes and 3 corrections that
  the console can publish at most (`glow_domain/profile_settings.py`). So changing one of those
  limits in code needs no new contract.
- **Nothing that was changed:** no value, no date, no digest, no time of a past change, and no word on
  the review's marks. Each DTO is closed, and the corpus rejects each such field.
- **The registry** (`flows-v1.json`): F02's and F04's response contracts each gain `OwnChangeLimits`,
  projected to its `owner` only, after their existing ones, and F03's does since SV2-L2; no request
  contract and no transition changes. `tests/test_transition_contract.py`'s `SV2LContractTests` gives the allowed example and the
  forbidden ones (another member, a participant, a revoked session, staff, the system, a provider and
  the public: `not_found`), and pins the three lists, the rule above and the two closed answers.
- **The shared corpus** gains 67 cases (10 valid, 57 invalid): each DTO's valid forms, from nothing
  used to every limit reached; none left with no time, and one left with a time; each field missing,
  one too many ("looking for"), or null; each number negative, over the ceiling, fractional, a string,
  a boolean or null; each malformed time; every private field; the union addition, valid and invalid;
  and `OwnFieldValue` and `OwnAgeState` with a count, each still invalid; through Python and the
  generated validators.
- **Regeneration** rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`;
  `gapp-dev-v1.ts` is unchanged, and a second `npm run generate` changes nothing.

## SV3-P: the discovery priorities

SV3-P ([brief](../../docs/planning/sv3-p-discovery-priorities.md), revision 3, D7; OD-87; OD-102;
DM-122) adds two closed payloads to the unpublished design catalog, a command and the owner's read of
what matters to a member in discovery. The only touches to existing definitions are two union
additions, each appended at the end: **`PrioritiesIntent` joins `AppIntent`** and **`OwnPriorities`
joins `AppResponse.data`'s `oneOf`**, so older validators reject both. Every other existing DTO is
unchanged; `OwnPreferences` and `OwnFilters`, whose version the priorities share, gain nothing. No
route is activated: the production catalog's paths map stays empty, and the sealed server route is
`services/api/glow_profiles`' `api/v1/profile/priorities` (`contract.py`'s `_priorities_intent` and
`own_priorities`).

- **`PrioritiesIntent`** (`operation: priorities`): `meta`, `number_one` and `priorities`. The last two
  are both given or both null, which clears the set; one `if`/`then`/`else` ties them, and the
  generated types do not show that rule. **What the schema cannot show, the server refuses** as
  `invalid_request`: a number one at 0, or below another category. The corpus holds one such set as
  valid, so no one takes the validator's word for it.
- **`OwnPriorities`** (`kind: own_priorities`): the preferences' `version`, `number_one` or null, the
  ten, `changes`, which is SV2-L's `OwnChangeLimit` by reference, and `ranking` and `zero_rule`, whether
  the order and the hiding are on. The ten are always there, at the setting's starting importance for a
  member who has set nothing.
- **Three definitions both use:** `CategoryPriorities`, the ten keyed by name, each required, so they
  have no order to get wrong; `CategoryPriority`, an `importance` of 0 to 100 and a `level` of 1 to 100
  or null; and `DiscoveryCategory`, the ten names in HDE's order. The names are the contract's, never
  the words a member reads.
- **Nothing of anyone else, and nothing of the order:** no band, no fit, no reason. Each DTO is closed,
  and the corpus rejects each such field.
- **The registry** (`flows-v1.json`): F04 gains `PrioritiesIntent` and `OwnPriorities`, projected to its
  `owner` only, each after its existing ones; no transition changes. `tests/test_transition_contract.py`'s
  `SV3PContractTests` gives the allowed example and the forbidden ones, and pins the lists, the rule
  above and the closed definitions.
- **The shared corpus** gains 115 cases (27 valid, 88 invalid): each DTO's valid forms, a clearing among
  them; each field and each of the ten missing, one too many, an array in place of the ten; each number
  past either end of its range, fractional, a string, a boolean or null; one of the two without the
  other; a time with changes left, and none left with no time; every private field; both unions; and
  `OwnFilters` and `OwnPreferences` with a priority, each still invalid; through Python and the
  generated validators.
- **Regeneration** rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`; `gapp-dev-v1.ts` is
  unchanged, and a second `npm run generate` changes nothing.

## SV2-L2: one correction for all the birth details

SV2-L2 ([brief](../../docs/planning/sv2-l2-birth-details.md), revision 3, D1 and D2; OD-103; DM-124,
BK4) widens the one correction that `OwnChangeLimits` counts, from the birth date to any of the birth
details: the date, the time, its precision, the place, the time zone and its source. One save is one
correction, whatever it changes.

- **The payload is closed, so nothing in it moves:** the key stays `birth_date` and its field
  `corrections_left`. The description of `OwnChangeLimits` alone changes. It says what the count covers,
  and when details on the date that `OwnAgeState` holds take none and so can be saved with 0 left:
  before the first are held, and while the resolution in `OwnBirthInput` is `missing`, `ambiguous`,
  `unsupported` or `unavailable`.
- **The registry:** F03's response contracts gain `OwnChangeLimits` after `OwnBirthInput`, projected to
  its `owner` only, and `SV2LContractTests` pins it. No request contract and no transition changes.
- **Regeneration** rewrites that description in `gapp-api-v1.ts` and `validators.js`. The corpus is
  unchanged, and a second `npm run generate` changes nothing.

## SV2-S: sign-up's answers, and what they start a member with

SV2-S ([brief](../../docs/planning/sv2-s-sign-up-answers.md), D3, D5 and D7; OD-114; DM-131 to
DM-133) adds one closed payload to the unpublished design catalog. **It also changes three existing
types,** which no earlier slice did. Nothing served reads them: the production catalog's paths map stays
empty, the sealed server route is `services/api/glow_profiles`' `GET api/v1/profile/starting-point`
(`contract.py`'s `own_starting_point`), and the app's first reader of the catalog is a later item (AC2).

**What changed in an existing type:**

- **`ProfileCatalog` gains `looking_for_answers`,** required: the main answers to "looking for", in that
  list's order. Each has its `id`, its `finer_ids`, its `number_one` and its `priorities`, which are
  SV3-P's `DiscoveryCategory` and `CategoryPriorities` by reference. An answer or a finer one that is
  retired is left out. That each main answer has a number one at least as high as every other, and no 0,
  is the server's to hold; the schema does not show it.
- **`CandidateProfile.summary` may be empty,** in the form that `OwnProfile.summary` has. A screen then
  leaves the place out. `CandidatePage`, `CandidateCard` and `CandidateCardPage` follow by reference.
- **`OwnProfile` may be `visible` without words:** its `allOf`, which asked for them, is gone. Words that
  are only blank are refused in both types, as before.
- **The registry** (`flows-v1.json`): F04 loses the owner's `edit` from `visible` to `incomplete`, which
  only cleared words made. Every way from `visible` to `incomplete` is now the system's
  `requirement_removed`.

**What was added:**

- **`OwnStartingPoint`** (`kind: own_starting_point`), at the end of `AppResponse.data`'s `oneOf`, so
  older validators reject it: the preferences' `version`; `show_me_saved`, whether the member ever saved
  their "show me" sets; `looking_for_follows`, whether the "looking for" set goes with their own
  answers; and `priorities_from`, the main answer whose starting priorities they still have, or null. No
  set, no priority and nothing of anyone else is in it, and the corpus rejects each such field.
- **The registry:** F04's response contracts gain it after `OwnPriorities`, projected to its `owner` only.
  `tests/test_transition_contract.py`'s `SV2SContractTests` gives the allowed example and the forbidden
  ones, and pins the lists, the closed definitions and the rule on words.

**Unchanged:** every command, `OwnPreferences` and `OwnPriorities`, whose version the new read shares, and
the development contract, whose samples keep their own rule on words.

- **The shared corpus** gains 69 cases (9 valid, 60 invalid): the read's valid forms, each field missing,
  null or of another type, and each private field; the catalog with no answer, and with each part of an
  answer missing, null, unknown or too many; a summary empty, longest, too long, blank, null and missing
  on a card, and empty, blank and null in the owner's own read; and the unions. **Six cases changed:** `invalid-empty-visible-bio` is now
  `valid-empty-visible-bio`, and the five that hold a catalog gain `looking_for_answers`, so that the three
  invalid ones among them still fail for the reason in their name.
- **Regeneration** rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`; `gapp-dev-v1.ts` is
  unchanged, and a second `npm run generate` changes nothing.

## AC3-A: a person in one piece, the pair's bands, one list of matches and a matched person's page

AC3-A ([brief](../../docs/planning/ac3-discovery-to-conversation.md), revision 2, D2 and D3; DM-157)
adds seven closed definitions to the unpublished design catalog. **Additions alone: no type that
stood gains a field or a value.** The only touch to an existing definition is the end of one list:
**`PersonCardPage`, `MatchedPerson` and `OwnMatches` join `AppResponse.data`'s `oneOf`,** so older
validators reject each. With them go the two descriptions that SV2-S's review left for the contract's
next change (N2: `ProfileCatalog` and `OwnStartingPoint`). No request contract is added, since each
new read takes only its actor and its path, and no `ApiError` code. No route is activated: the
production catalog's paths map stays empty, and the sealed server routes are
`services/api/glow_discovery`'s `POST api/v1/discovery/page` and
`GET api/v1/matches/<match_id>/person`, and `services/api/glow_chat`'s `GET api/v1/chat/matches`.

- **`CategoryBands`:** the ten categories by name, each required, as `CategoryPriorities` has them,
  so they have no order to get wrong. Each is `cool`, `open`, `warm` or `glow`. Ten or none: nine,
  eleven, and a band under another name are refused.
- **`PairCompatibility`:** one of two closed shapes. `status: ready` with `source: fixture` and
  `bands`; or `status` alone, `pending`, `unavailable` or `unsupported`. The two exclude each other
  by their status, so the schema has them as an `anyOf`, which the proof's own schema check reads
  too (it decides a `oneOf` by `kind` alone). **A ready answer names its
  source, and the only source is `fixture`:** the bands are made up by the app's own stand-in, in
  development and test alone (AC3's D3; DM-157, CS1). **The ready state is provisional until the
  integration** (OD-104): HDE decides whether members see bands at all, what a ready answer then
  holds, and what marks it as out of date. `CompatibilityProjection`, which has no ready state, is
  unchanged, and so are `CandidateProfile`, `CandidateCard` and `CandidateCardPage`, which carry it.
- **`PersonCard`:** today's card in one piece. `profile_id`, `display_name`, `age`, `summary` and
  `media_delivery_refs` each have the rule that `CandidateProfile` gives them, `details` is
  `CandidateDetails` by reference, and `compatibility` is `PairCompatibility`. So the person's own
  switches decide what shows of gender, orientation and relationship status, as before.
- **`PersonCardPage`** (`kind: person_card_page`): `CandidateCardPage`'s fields and state rules, with
  `PersonCard` items. The contract's unique-key rule over a page's `items` applies unchanged, since
  a card's `profile_id` stands at its top.
- **`MatchedPerson`** (`kind: matched_person`): the match's ID as asked, and the `person`. It is served
  only while the conversation is open; every other state of the match or of that person answers one
  refusal. Where the person's photos, a chart of the two or the settings change while the page is made,
  the answer is `state_conflict`, to be tried again (AC3-A's correction C1).
- **`OwnMatch`:** `match_id`, `version`, `matched_at`, `display_name`, `state` (`open` or
  `read_only`), `unread_count` and `latest`. **It has no `closed`,** and no rule takes the count or
  the marker from a read-only one. It names the other person by their name alone: no profile or
  account ID, no reason, no text of a message.
- **`OwnMatches`** (`kind: own_matches`): at most 200 `OwnMatch`.
- **The registry** (`flows-v1.json`): F07's response contracts gain `PersonCardPage`, projected to
  its `owner`; F09's gain `OwnMatches` and `MatchedPerson`, and F11's `OwnMatches`, each projected to
  the `participant`. No request contract and no transition changes.
  `tests/test_transition_contract.py`'s `AC3AContractTests` gives the allowed example and the
  forbidden ones for each, pins the new definitions, and holds everything that stood before to a
  digest taken from `main`, with every flow's request contracts and transitions. Four earlier tests
  change with the lists: F07's and F09's, and the place of `OwnPriorities` and `OwnStartingPoint`,
  which no longer end the union.
- **The shared corpus** gains 363 cases (48 valid, 315 invalid): the bands with each of the ten
  missing, eleven, a band under another name, and a number, a score, a boolean or another word in a
  band's place; a ready pair without its source, with another source, without bands and with nine;
  each other state with bands or a source; `stale`, which is the older projection's; a card with
  each field missing, in the older two pieces, with each private field, and with each bound crossed;
  the page in each state with and without items, 50 and 51 cards, the older kind, the older cards,
  and the same person twice; a matched person with a state, a cause or a reason; a match with no
  name, an empty or blank one, `closed`, each cause as a state, each field missing and each private
  field, and since AC3-A's correction C1 a read-only one with each of six fields that would tell a
  cause; a list of 200 and of 201, and with a `MatchProjection` or a `ConversationSummary` for an
  entry; the three unions, with the four parts refused as answers by themselves; and eleven cases in
  which a type that stood still refuses what is new, through Python and the generated validators.
- **Regeneration** rewrites `gapp-api-v1.ts`, `validators.js` and `validators.d.ts`; `gapp-dev-v1.ts`
  is unchanged, and a second `npm run generate` changes nothing. `PairCompatibility` is a union of
  its two shapes in the generated types.
