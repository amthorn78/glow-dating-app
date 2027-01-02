# Glow Dating App — A-to-Z Implementation Plan

**Document identity:** GAPP-PF01 · **Revision:** 1.28 · **Date:** 1 January 2027
**Purpose:** governing implementation sequence, acceptance criteria and continuity baseline for the application.
**Current direction:** Nathan's standing directions, including which feature work is paused or resumed, are in the [owner-direction register](../continuity/owner-directions.md). Current status and routing are in the [current handoff](../continuity/current-handoff.md). This plan no longer restates status; it changes only when a rule does (DM-01 P3).
**Execution model:** Nathan's manual relay. A Claude manager session prepares bounded briefs and prompts; Nathan starts each implementation or review session himself and relays its report. A Dev Manager session, which the manager creates and relays to, reviews consequential decisions (D10). App Planner 1 prepared the transition; it and App Builder 1 are historical roles. Use repository Markdown, code and Notion as primary context, without importing prompt libraries or automatic phase-approval machinery (D09).

## Repository authority note — P01.2

Published into private `amthorn78/glow-dating-app`, default branch `main`, on 23 September 2026. The revision 1.1 planning baseline and historical publication-state statements below are preserved. Current execution state belongs to Notion and the repository continuity handoff. See [authority-transfer evidence](../continuity/authority-transfer.md) for the exact commit and verified pointer updates. After that transfer, this repository file is the current governing plan; the original Drive plan remains historical. No product scope, phase acceptance, D08 authority or HDE boundary is changed by this transfer.

## 1. Direction and scope

**Glow is a connection system, and not only a dating app** (Nathan, 26 December 2026; OD-115). People meet in it for a romantic relationship, for friendship, for a professional connection and for creative collaboration, in one app and one interface. Build its new mobile application by assembling maintained frameworks, libraries and services around Glow-owned product logic. “From scratch” means a new application foundation, not writing authentication, chat transport, native build tooling or billing infrastructure ourselves. Existing owned repositories and Railway resources are potential assets; they are not mandatory foundations. Assess them once, retain what has demonstrable value, and avoid carrying forward obsolete coupling merely because it exists.

The current **Glow HD engine and its database are the protected integration target**. The engine owns Human Design calculation, interpretation and its data. The app owns accounts, consent, profiles, eligibility, preferences, recommendations presentation, likes, mutual matches, safety and operations. A new application does not imply replacing the engine or rebuilding its database.

Develop architecture, schemas, contracts, migrations, UI, domain logic, adapters, configuration, operational procedures and independent tests first. **Production database connection and database-dependent integration form the final major implementation stage, P11.** P12 is verification and handoff for subsequent release work, not a further feature-building phase. The app can reach a useful pre-integration milestone while HDE remains unfinished; that milestone must never be described as production-ready.

This plan supersedes the earlier research report's suggestion that all application implementation should wait for a completed HDE contract. Most application work proceeds behind a provisional, isolated integration boundary. Live HDE compatibility and real persistence remain later evidence requirements.

### Product baseline

- iOS and Android applications; no consumer web application.
- One account, one profile and one interface for every kind of connection (OD-115), with no mode to switch and no separate section. What a person looks for sets what they mostly see, and they can look at a match in the other ways too.
- Verified account onboarding; adults-only eligibility; consent, private birth inputs, profiles and photos.
- Recommended people first, then broader discovery. A recommendation is not a mutual match or permission to message.
- Reciprocal preferences and visibility rules; accessible swipe alternatives; likes, passes, mutual matches and unmatch.
- One-to-one text chat after mutual match; notifications with privacy-safe content and user controls.
- Block, report, moderation, appeals, support, profile pause, data export and account deletion.
- WordPress as the public sales landing page, the public policy and support site, and the staff admin and support interfaces (OD-19). Its staff tools use only scoped Django APIs. WordPress is never a second backend and never touches app or HDE tables. Django owns the application API, permissions, business rules and application state.
- PostgreSQL as application domain persistence; Railway for application services; Cloudflare private media where suitable.
- HDE integration through the supported engine boundary. Paid features are conditional on a real product decision and provider approval.

Voice/video, public feeds, consumer web parity, custom chat infrastructure, speculative machine learning, all-pairs compatibility computation, and a large multi-agent orchestration system are outside the initial release scope. Existing-user migration is included only if P01 discovers relevant users/data and the owner authorizes a defined migration. **A later use, after launch:** local networking and meetup events (OD-115). Nothing is built for it now, and a design that would shut it out goes to the Dev Manager first.

## 2. Control surfaces and source authority

| Surface | Established location | What it owns |
|---|---|---|
| Operational control | [Glow Dating App — Implementation Control](https://app.notion.com/p/3e44590a05eb8118bf02f0dc0c3ea57c) | Current state, active work, blockers, next action and exact authoritative links. It also carries a summary of the operational guidance, with links into the repository at the commit it names, and a matching copy of the owner-direction register (OD-26, as amended by OD-53). Where Notion differs from the repository, the repository wins and Notion is corrected (OD-27) |
| Work register | [Glow Dating App — Work Register](https://app.notion.com/p/71b769915b5b4e00830663770bc95f7e) | Task/decision/dependency/risk status and evidence pointers; never a second technical specification |
| Persistent planning | `docs/planning/` | Durable plans, briefs, source snapshots, decisions and database audit evidence |
| Separate application canon | `docs/pf-canon/` | Current GAPP-PF00 and GAPP-PF01, in Markdown |
| Working material | `docs/ephemeral/` | Prunable single-use Markdown prompts and temporary handoffs after promotion of unique evidence |
| Application repository | `amthorn78/glow-dating-app`, default branch `main`; public for now, to be made private again (OD-51) | All durable implementation documentation and code; no operational Drive dependency |
| Proof harnesses | `proofs/` | Provider and database proof harnesses (P06.1, P06.DB); outside the app runtime, checked in CI |
| HDE canon and brand design system, as read-only reference | `amthorn78/glow-docs`, attached to every session (Nathan, 18 November 2026) | HDE's own PF canon under `docs/hde/pfcanon/`, and the brand's design system and interface standard under `docs/brand/`. HDE and the brand govern their own text. No app session writes there. Reading it authorizes no call to HDE and no change to it (D08), and its prompt libraries are not this application's workflow (D09). One narrow exception from 1.28: for Sentinels alone, entry 2.29 of HDE's Build Notes holds here too (OD-130) |

**Three documentation layers remain distinct.** Repository implementation documents describe the actual code, contracts, configuration, testing and operation. The **GAPP-PF** canon owns application-level governing rules and durable architectural constraints. Ephemeral files are noncanonical. These are logical layers: the application canon may live in a clearly separated `docs/pf-canon/` directory inside the application repository. It never joins or renumbers the HDE PF canon.

### Historical authority transfer in P01 — completed

The following steps describe the completed transfer, not a requirement to access Drive again. D09 and `docs/README.md` now govern ongoing documentation.

1. Establish or select the application repository after the bounded reuse assessment. Record its exact owner, name, visibility, default branch and baseline commit in Notion.
2. Commit GAPP-PF00 and this plan under `docs/pf-canon/`. Preserve the initial plan revision and source links. Add a small `AGENTS.md` that routes sessions to the index and current handoff; it does not duplicate the canon.
3. Record the authority-transfer commit and date in the index, Notion and the Drive index. Thereafter the repository owns the current plan. Mark the Drive plan as a historical planning snapshot and link to the repository authority; do not maintain two editable copies.
4. Create focused implementation documents only when their owning work is undertaken. Notion holds a link and completion state, not a pasted copy. A generated file becomes canonical only through an explicit promotion with an owner and replacement/retirement of any superseded home.

Repository locations (the WordPress plugin remains planned; other component/documentation homes exist):

| Location | Content |
|---|---|
| `apps/mobile/` | Expo/React Native app, platform configuration and client tests |
| `services/api/` | Django/DRF application, domain services, provider adapters, persistence mappings and workers |
| `wordpress/glow-admin/` | Narrow WordPress operator plugin and its tests; no second dating backend |
| `packages/contracts/` | Versioned OpenAPI/JSON schemas and generated client types; authoritative wire definitions |
| `docs/pf-canon/` | GAPP-PF00 index, GAPP-PF01 plan, then focused product/safety and HDE-boundary rules when required |
| `docs/architecture/`, `docs/adr/` | System/data diagrams, state machines, threat model and durable implementation decisions |
| `docs/operations/`, `docs/testing/` | Setup, environments, runbooks, acceptance matrix and evidence index |
| `docs/continuity/` | Current handoff and concise append-only implementation log |
| `docs/planning/`, `docs/ephemeral/` | Persistent plans versus prunable prompts; all Markdown; see documentation guide |
| `.work/` | Ignored local scratch, generated intermediates and experimental material; secrets never committed |

Use stable document titles and IDs in durable references; record source revision/commit in evidence metadata. HDE reference material remains external. This project adopts its discipline of intent → change → proof, single authority, clear boundaries and honest claim states. It does not import the HDE Epic/CRD approval or multi-session machinery.

## 3. Existing estate: preserve, assess, replace or retire

### Verified planning inventory

Read-only connector inspection on 23 September 2026 found:

| Asset | Observed identity and evidence | Planning disposition |
|---|---|---|
| HDE source | [amthorn78/glow-hdengine-v2](https://github.com/amthorn78/glow-hdengine-v2); observed/deployed commit `a63bf801665fbc19839fc013fcdb05386a1b0d09` | Preserve; external protected integration target |
| HDE Railway project | `ample-illumination`, project `ce01529f-679f-4f52-a979-23113299a59b`; production environment `a06b149a-2876-40bf-84a0-7880feaf8b67` | Preserve shared project and its existing operations |
| HDE service | `glow-hdengine-v2`, service `62e7b993-6d30-48b4-9059-c1884b16e90b`; source HDE repository `main`; latest observed deployment `7522ba86-37a8-41f2-84c5-e14caf697bb9` reported SUCCESS | Deployment metadata is not an engine-completion, contract or health certification |
| PostgreSQL beside HDE | Service `c4d54416-d1ab-4818-898b-9b9be03bc69a`; persistent volume `aad776ab-27cc-4994-87f0-589af0de7aa1`; configured PostgreSQL 17 image | Protect. Exact HDE/legacy database and role mapping remains to be verified; do not infer ownership solely from colocation |
| Legacy application service | `glow-backend-v4`, service `bfedf816-d6d4-4155-b495-cd6416e91e49`, source [amthorn78/glow-backend-v4](https://github.com/amthorn78/glow-backend-v4) `main` | Reuse-assessment candidate; do not redeploy or delete during planning |
| Redis in shared project | Service `87b4810c-3e23-4d27-b7fc-0bca7131ed37` | Ownership and current consumers unresolved; do not flush, repurpose or retire |
| Other owned Glow repositories | Sixteen `glow` repositories surfaced in owner search, including several backend/frontend/template generations | Inventory relevant candidates, not sixteen mandatory audits; bound examination to likely reusable assets |
| Other Railway projects | `tranquil-courtesy` contains `cmv-website` and Postgres; `valiant-clarity` contains `englishbiztraining`; `acs-wagtail-baseline-validation` also exists | Outside this application's change scope |
| Older Drive web folder | Web Front End / PF Canon contains an old build-log document that returned empty content | Preserve as legacy context; new mobile application has its own named control surfaces |

Variable **names**, not secret values, were inspected for the three relevant service configurations. HDE and the legacy backend both have a `DATABASE_URL` variable. This does not establish whether they point to the same logical database or use separate roles. No production database connection, SQL query, secret rotation, code mutation, service deployment or infrastructure retirement was performed to prepare this plan.

### P01 bounded reuse assessment

Start with `glow-backend-v4`, the newest relevant frontend, and their immediate schema/tests/configuration sources. For each candidate record source commit, license/ownership, actual deployment consumers, data dependencies, tested behavior, adaptation cost and disposition: **retain**, **configure**, **modify**, **replace**, or **retire later**. Read existing repository instructions before making any change. Inspect supplied schema/migration files now; the separately scoped AP1-DBA-001 read-only catalog audit is the sole recorded early-inspection exception. App persistence connection and database-dependent acceptance remain P11.

Use one bounded assessment work item, normally no more than one focused implementation checkpoint before choosing the baseline. Do not reopen a broad marketplace search. New application foundation remains the default. Salvage small, understood assets with provenance and tests. Retaining a substantial backend instead of the selected Django baseline requires a short ADR showing lower total implementation and maintenance cost, not merely existing code volume. It is a material architecture choice to present to the owner if it changes the selected direction.

The prior research sampled legacy SQL-parameter logging, development-secret/session fallbacks, broad CORS and older HD/scoring coupling. Those are inspection findings, not a full security audit or proof of live exposure. Do not copy those patterns into the new app.

**Retirement is separate work.** “Not reused” does not authorize deleting repositories, volumes, services, Redis keys or user data. Record an archive/retirement candidate with consumers, backup/export, rollback, DNS and data-retention consequences. Carry it to a later explicit disposition. Shared HDE resources are excluded from routine cleanup.

## 4. Selected architecture and reuse policy

| Area | Baseline | What is reused / configured / built |
|---|---|---|
| Mobile | Stable Expo + React Native + TypeScript, Expo Router | Reuse official scaffold and native modules; configure builds/deep links; build Glow screens and interaction states |
| API | Django supported LTS + DRF modular monolith | Reuse framework validation/auth ecosystem/migrations; build small domain modules and API policies |
| Authentication | django-allauth headless with supported native token strategy | Configure verification/recovery/provider linking and revocation; do not create custom password or token cryptography |
| Persistence | PostgreSQL application data behind repository/unit-of-work interfaces | Design SQL constraints and migration files early; connect and prove real behavior in P11 |
| Jobs | A transactional outbox in the app's own PostgreSQL, drained by one worker process with leases, bounded retries and dead letters; no broker (1.22) | Reuse PostgreSQL's row locks and advisory lock as the queue; build the worker's loop, durable domain events, deduplication and dead-letter/reconciliation procedures. A broker can be added behind the worker's registry if measured load needs one |
| HDE | App-owned port and one HDE adapter | Build mapping, timeout/error handling and provenance; reuse engine intelligence and protected engine data |
| Media | Cloudflare Images/private R2 as appropriate | Reuse upload/storage/delivery; build authorization, quarantine, moderation and lifecycle state |
| Chat | Stream Chat, behind Glow's server only (OD-45, 24 October 2026); its cost stays Nathan's launch decision (A04) | Reuse Stream's server-side delivery and retained history. Glow's API serves history and new messages; the app holds no provider credential, SDK or connection. Build app-controlled mutual-match and block enforcement, and the required drift check of the provider's configuration (OD-45) |
| Billing | RevenueCat/store SDKs if monetization is selected | Reuse purchase/receipt lifecycle; build entitlement rules, reconciliation and support surfaces |
| Operations | WordPress plugin calling scoped application admin APIs | Reuse WordPress staff UI/CMS, which also hosts the public sales landing page; app API owns dating authorization, moderation state and audit history. WordPress is never a second backend and never reads or writes app or HDE tables (OD-19) |
| Quality/operations | CI, standard test runners, error/metric tooling | Configure reproducible checks, redaction, alerts and release evidence; no custom orchestration platform |

Pin exact framework, runtime, native SDK and package versions together in P01 after checking current official support and compatibility. The research snapshot recommended a stable Expo release and Django LTS; repository `main`, preview SDKs and unconstrained “latest” are not release pins. The implementation lockfiles, container image digests, native build settings and SBOM become the reproducible authority. Paid services remain choices subject to their specific access/budget gates, not purchases made by this document.

### Module and trust boundaries

The mobile client is untrusted. The API authenticates requests, validates inputs and enforces authorization and state transitions. Domain services depend on narrow ports for persistence, identity, media, messaging, notifications and HDE. Use these seams where substitution is needed; do not build a generic enterprise framework or duplicate Django's ORM.

Suggested domain modules: identity/consent, profiles/media, preferences/eligibility, discovery/compatibility, interactions/matches, communication, safety/moderation, privacy/deletion, support and entitlements. All state changes that must agree atomically share one application transaction. Provider work is emitted through an outbox after commit; workers use idempotency and reconciliation. There is no distributed two-phase transaction with chat or HDE.

PostgreSQL is the system of record for dating-domain state. Managed chat may own message bodies under an explicit data-processing/retention contract; the application owns match/channel entitlement and moderation-case references. Cloudflare owns media bytes; PostgreSQL owns media status and ownership. WordPress has its own CMS/staff storage and is not a second dating database.

On 23 September 2026, during AP1-P03-001 execution, Nathan directed: “the app should be in the same project as the HD Engine”. The application therefore belongs in existing Railway project `ample-illumination` (`ce01529f-679f-4f52-a979-23113299a59b`). This supersedes the earlier separate-project default and P01 disposition. Use separate app-owned services and service/environment-scoped configuration and secrets. Project placement does not grant permission to alter HDE or shared settings. Services in the same environment share private networking; service ownership is not network isolation. Exact app environments, domains and resource IDs must be verified when provisioned. P03 may finish preparation without idle services. See [same-project decision](../adr/0002-same-project-application-services.md) and [resource ownership](../operations/resource-ownership.md).

**The app's database** (Nathan, 25 September 2026; OD-18). The app gets its own logical database on HDE's PostgreSQL service, as [ADR 0004](../adr/0004-app-database-placement.md) records. This supersedes the earlier preference for the same logical database as HDE (OD-03).

- The app has its own owner, migration and runtime roles. No role has a grant across the two databases, and the app never touches HDE's tables; HDE data arrives only through HDE's supported interface (§5).
- The service's capacity and operational limits are verified before P11C.
- The app's database stays movable to its own service without redesign.

No legacy user information needs migration. HDE schema, data, behavior, credentials, grants and actual dependencies remain protected, and shared capacity and deployment effects must be assessed. Neither the shared service nor `public` is an app-only cleanup boundary.

The [completed 23 September database audit](../planning/database-audit-2026-09-23.md) and [catalog/model map](../planning/database-catalog-2026-09-23.md) resolve the dated logical-database/ownership inspection: HDE and legacy backend use database `railway` with privileged `postgres`; protect `hde` and `public.hde_body_graphs_current`. None of the 32 provisional app models maps to an approved reusable physical legacy relation. The audit recommends a clean app-owned schema and restricted roles; no role/DDL/runtime change has occurred. These dated observations require reverification before P11 mutation. A02 remains open for implemented isolation, capacity, effects and acceptance. The audit’s early read-only exception does not authorize new database connections during this migration.

## 5. HDE integration contract: fixed responsibilities, provisional wire details

### Established facts versus assumptions

The inspected HDE HTTP adapter and supplied CLI/API reference describe `POST /api/reader?v=1` with `a_id` and `b_id` UUID inputs and a closed, numeric-free public Reader response. Eligible public results include a harmony band. The development sampler is not a production recommendation API. This is a source snapshot of an unfinished system, not a commitment that the final application-facing integration contract is complete.

The app must not obtain ranking data by reading undocumented HDE tables, scraping CLI diagnostics, opening development routes, or reimplementing compatibility math. It must not add numeric scores to the public Reader v1 shape. If only permitted bands are available, ranking operates at that granularity with documented application-owned secondary criteria; it must not invent fine-grained scores. A richer internal interface requires an authorized engine contract, with HDE changes handled in the engine's own system.

**HDE's canon as a source** (Nathan, 18 November 2026; revision 1.19). HDE's PF canon is attached to every session, read-only, in `amthorn78/glow-docs` under `docs/hde/pfcanon/` (§2). The M09 review read part of its CLI, API and vendor reference (PF05, v2.5.7) on 18 November 2026.

- That reference specifies the pair read `POST /api/reader` in two versions. Version 1 returns the Harmony band. Version 2 returns a band for each of ten categories. Neither carries a number. A narrative route sits beside them.
- It says that a successful read against HDE's database over live HTTP is not yet proven and waits for an epic "with the App user model".
- It says that the operator route it names for resolving a member's chart was not found in HDE's repository.

Research item A01-R reads the whole canon against the app's contract request and lists what HDE must still deliver for the app. The canon is evidence for the adapter's design. It is not the delivered contract (A01), and the paragraph above still binds: the app reads no undocumented table, route or diagnostic.

### App-owned ports to establish in P02

Names in this table are proposed internal interfaces, **not claimed HDE endpoints or schemas**.

| Port / contract | App-side responsibility | Unresolved engine-side agreement |
|---|---|---|
| BirthInput / ChartResolver | Preserve entered date, local time, place, uncertainty and consent; surface ambiguity; map account to opaque engine chart reference | Accepted input fields, place/timezone resolution, missing/uncertain time behavior, chart creation/update identity and idempotency |
| CompatibilityProvider | Request a bounded eligible candidate set/pair; accept typed ready/pending/unavailable/unsupported responses | Supported single/batch operations, output granularity, directionality, engine versions, authentication and throughput |
| CompatibilityProjection | Expose only approved user-facing explanation/band and freshness state | Allowed fields, wording, eligibility meaning, persistence/cache rights and invalidation signals |
| EngineLifecycle | Remove/invalidate app references and orchestrate deletion/recalculation requests | Engine ownership, deletion/retention obligations, completion evidence and shared-chart handling |

Keep app identity and engine chart identity distinct. Store an explicit mapping with state/version provenance; do not assume the same UUID represents both. Birth details remain private. No guessed birth time, silent UTC conversion or public exact location. Changing birth inputs invalidates affected results only after the corresponding engine identity/version is resolved. Compatibility caching keys must include the relevant input/engine/contract versions; normalize pair direction only if the engine guarantees symmetry.

Fixtures cover pending charts, ambiguous birth data, unsupported output, no eligible results, engine timeout, partial batch response, retry, version mismatch and deletion. Synthetic compatibility labels are marked as fixtures in development/test contexts and cannot be exposed as real HD results to users. Production boot rejects fake HDE providers.

Before live integration, obtain the completed/explicitly supported HDE release contract, exact environment and credentials, data-owner mapping, permitted reads/writes, idempotency model, rate limits, retry policy, error semantics, output/cache rights and deletion obligations. Record the contract version and HDE commit/deployment. An engine deployment status alone does not discharge this dependency.

If HDE is still unfinished at P11, complete application-persistence/provider checks that do not require it, mark live compatibility acceptance blocked, and retain a runnable fixture-backed development build. Do not silently substitute old vendor scoring or announce release readiness.

## 6. Data architecture now; database connection last

### Data groups and invariants to design in P02

| Data group | Essential design and invariant |
|---|---|
| Account, credential/session metadata, consent | Unique normalized identity, safe linking, revocation and versioned consent; credentials delegated to the auth library |
| Profile, preferences, visibility | Separate private/public projections; reciprocal eligibility, completion and pause states; age and location disclosure boundaries |
| BirthInput and EngineIdentity | Private input record and explicit opaque HDE mapping; provenance/uncertainty retained; no duplicate engine calculations |
| MediaAsset | Owner, storage reference, state, order and moderation decision; only approved variants eligible for public delivery |
| Like, pass, Match and block | Directional actions; canonical unordered match pair; uniqueness and transactional state transitions; block overrides discovery and messaging |
| RecommendationBatch/entry and CompatibilitySnapshot | Bounded candidates, eligibility version, freshness, engine/contract provenance; no unbounded all-pairs cache |
| ChatBinding/device notifications | Unique match-to-channel mapping; send entitlement, device tokens and preferences; message-body ownership explicit |
| Report, Case, Appeal, StaffAudit | Least-privilege evidence access, reasoned actions and restricted audit trail; support access separated from moderation powers |
| Deletion/export jobs and retention tombstones | Durable progress, retryable provider steps, deadlines, verification and restore-time deletion replay |
| Entitlement/webhook inbox/outbox | Verified provider events, idempotency keys, replay protection and reconciliation; payment state never trusted from client flags |

Define identifiers, nullability, timezone semantics, unique/check/foreign-key constraints, indexes, retention categories and migration order before UI/API contracts stabilize. Model and migration files may be authored and reviewed without applying them. SQL execution, Django migration behavior, locking, ORM performance and database-backed authentication remain unproven until the real database test stage.

### Four operating states

| State | Available storage/integration | Honest claim |
|---|---|---|
| Planning — P00 | Documents and metadata reads only | Plan and control surfaces exist |
| Isolated development — P01–P10 | In-memory/fixture repositories, deterministic adapters and explicitly temporary local storage | UI/domain/contract behavior demonstrated under the named substitutes |
| Final integration — P11A/B | Disposable PostgreSQL first, then staging app database and sandbox/approved providers; HDE contract environment when ready | Real persistence, authentication, migrations, concurrency and provider behavior tested within named environments |
| Production connection — P11C | Verified final app database and approved HDE production service, with protected engine database ownership preserved | Controlled production integration smoke evidence; not a public release |

Database-dependent Django/allauth behavior cannot responsibly be certified with an in-memory domain repository. That is why P11 begins with disposable PostgreSQL before staging and production. Fakes must implement the same narrow repository contract and be run against the same conformance cases as the real adapter later; they are not an alternate production backend. Do not build a shadow SQL engine or spend weeks simulating PostgreSQL.

WordPress itself needs a database to boot. If native plugin validation is required before P11, a disposable local CMS database is permitted as temporary development storage; it does not connect the application or HDE production database. Record that limited use. **Early disposable-PostgreSQL proof** (Nathan, 25 September 2026; OD-17). This plan amendment is approved:

- Before P06.2, a disposable PostgreSQL instance in CI proves send-versus-block ordering and sign-in against real database behavior. This is work item P06.DB, which starts after P06.1's CI and review are clear.
- It has no connection to a shared or production database. It uses CI-generated credentials, and the runtime guards stay in place.
- The evidence records what the proof tested and its result. The database is disposed of with the job.
- Applying migrations is setup there, not DB01 acceptance. The proof partially evidences DB06 and DB09, and P11A and P11B still rerun them on the real target.

Other requests to bring real database integration forward require a concrete technical reason and an explicit plan amendment; development convenience alone is insufficient. The server slices (§8) are that amendment for the production server.

### Migration and connection safety

- Design forward/expand-contract migrations and separate data backfills; keep compatible application rollback possible. Do not describe database rollback as simply reverting a Git commit.
- At P11, inspect the actual app objects and migration ledger before applying anything. A blank shared database is not presumed. Nathan requires no legacy-user migration; clean app data does not authorize deleting legacy or HDE dependencies.
- Application migrations may affect only verified app-owned objects. On the shared PostgreSQL service they run only in the app's own logical database, with its own roles (ADR 0004); reject ambiguous scope. Never alter HDE objects, data or grants, or restore or reset the shared service or volume, under an app-only migration action.
- Use separate runtime and migration privileges, environment-specific credentials, TLS/private networking as supported, bounded connection pools, transaction/statement timeouts and secret references. Keep credentials out of repo, Notion, Drive, logs and chat.
- Establish and test backup/restore, recovery objectives and deletion-tombstone replay. Backup configuration or a “successful backup” status is not a restore proof. Do not assume PITR or high availability is enabled because a platform offers it.
- Before production connection, stage evidence, credentials, approved budget, target identity, migration set, backup/recovery proof, owner-resolved production authorization and a bounded smoke/rollback procedure must all exist.

## 7. Product behavior and security requirements

**Product presentation.** Nathan, 25 September 2026: *"There should never be any indication that there is anything happening outside Glow."* Users never see a sign that anything happens outside Glow. No provider's name, branding, identifiers, error text, notifications or data reaches them, and everything they see comes from Glow's API in Glow's own wording.

- **Scope:** the in-app experience and every communication Glow sends: push, email, in-app errors, deep links and the links users share.
- **Consumers:** the rule binds server and operator consumers too. Provider data a user could write is never forwarded into exports, staff views, push or analytics.
- **Exceptions** (Nathan, 25 September 2026; OD-16): legally required disclosures, licence notices and essential system screens. The list is narrow, explicit and exhaustive.
  - Each exception names its basis and keeps its screen clear and usable. ADR 0003 has the detail.
  - *"An optional product screen should not be classified as an exception merely because it is convenient to do so."*

The first application of the rule is the chat display rule in [ADR 0003](../adr/0003-chat-display-rule.md).

**Identity and onboarding.** Start with verified email and supported recovery. Add social login only with safe linking and platform-policy review. Use platform secure storage for native secrets, short-lived access credentials and server-side revocation of refresh/session state. Logout, password change, lost-device recovery, account suspension and deletion revoke the appropriate sessions. Test enumeration resistance, token replay, expired links, wrong-account linking and deep-link interception. Fixture sign-in is development-only and is never production authentication evidence.

**Discovery and matching.** Apply age/consent/completeness/visibility/moderation/block/reciprocal-preference eligibility before HDE ranking. Recommendations and broader discovery share these rules. Use bounded, stable queues, cursor pagination and explicit refresh/invalidation; do not score the entire population against itself. A like is idempotent. Simultaneous reciprocal likes produce one match and one logical match-created event. Recheck current state for every privileged action. Define resurfacing, unmatch/rematch and deleted/paused-account behavior explicitly.

**Media.** Issue short-lived upload grants; enforce ownership, size/count/type limits and safe decoding. Strip metadata, quarantine originals, moderate before publication and expose only approved variants through authorized delivery. Handle abandoned uploads, reordering, retries, removal and downstream purge. Neither an uploaded filename nor a successful vendor upload proves that an image is safe or publicly eligible.

**Chat and notifications.** A mutual match is required to obtain a channel entitlement and send. Use server-controlled channel membership and app-authorized sending; prove provider permissions prevent clients bypassing that route. Stream's documented before-message-send hook can allow messages through when the hook fails, so that hook alone is insufficient as Glow's match/block gate. Prove fail-closed behavior using the chosen provider configuration; otherwise change the provider/design before launch. Serialize or otherwise define the linearization of send versus block/unmatch: no newly authorized send after the block/unmatch commit. Test in-flight messages, existing channels, retries, reconnect and cross-device behavior; under OD-45 the app holds no provider token, so stale-token cases apply only to a server-held or leaked token. Decide the policy for existing conversation history separately from future contact. Push copy must not expose birth details, sensitive compatibility data or message bodies by default. On 25 September 2026 Nathan accepted the display rule for P06.1's finding S15: the app never displays chat-provider user or member data ([ADR 0003](../adr/0003-chat-display-rule.md); confirmed live by the I1 review on 25 September 2026). The [P06.1 brief](../planning/p06-1-chat-provider-proof.md) records the finding and its consequences for P06.1's later sessions and P06.2.

**Safety, privacy and operations.** Block/report are available from profile and chat, including after unmatch. Moderation actions, evidence retention, appeal and urgent escalation have named operational owners. WordPress staff authentication is distinct from dating-user authentication; privileged API calls enforce scope and audit the staff actor. Draft real public community/child-safety/support policies, then have the owner confirm the actual operating responsibilities. Configure least privilege and redaction; no raw birth data, chat bodies, tokens or SQL parameters in routine logs.

**Export and deletion.** Deletion immediately removes visibility and access, then durably purges or restricts data across app persistence, HDE responsibilities, chat, media, push, analytics and support systems according to the documented retention policy. Explain unavoidable retained safety/legal records precisely. Test retries, partial failures and backup restore without resurrecting a deleted account. Provide in-app and public request routes where required; deletion is not merely hiding the profile.

**Billing.** Until the owner chooses paid launch, keep entitlements behind a port and leave purchase UI disabled. He chose one on 17 November 2026 (OD-69): a paid plan with a free trial at signup, sold through the stores' billing and through a Stripe link beside it, with free accounts only as a staff grant. Until the billing item's brief, which follows the card-check decision (A05-V2) and revises this paragraph and §4's Billing row, entitlements stay behind the port and purchase UI stays disabled. If paid: verify store/RevenueCat webhook signatures and replay handling; handle restore, refund, revocation, grace and cross-device state. Do not treat a WordPress payment or client receipt assertion as an entitlement. Obtain actual product and budget decisions when needed.

**Mobile/store readiness.** Before P06.3's and P07's briefs, prepare and then maintain a dated requirements matrix for Apple and Google, for the launch countries (A05), or the candidate list under comparison until Nathan chooses them, covering distinctive dating-product value, UGC moderation/report/block/contact, adults-only eligibility, child-safety duties, privacy disclosures, account deletion, sign-in, subscriptions, permissions and review access. Recheck official policies and build requirements when producing release artifacts. A request to publish to the stores, invite external testers or enable public traffic lists each matrix row that would then bind in the launch countries, with its state; a row not met is a named launch dependency for Nathan to decide. Validate supported iOS/Android SDKs, native-library compatibility, privacy manifests/Data Safety disclosures, deep links, denied permissions, accessibility, large text, keyboard behavior, offline recovery and real-device performance. A successful Expo preview or JavaScript test is not a signed native-build or store-approval proof.

## 8. Work sequence and dependency model

The following phases are checkpoints, not separate required sessions or automatic owner approvals. One session may complete several in sequence. Tasks may be split when an independently reviewable outcome becomes clearer; preserve the parent ID and dependency links. Aim for one coherent reviewable change per task, typically a short work block up to one or two focused working days, without making AI-time promises.

| Phase | Main outcome | Depends on | Work allowed before HDE/final DB readiness |
|---|---|---|---|
| P00 | Governing plan and tracking recorded | Brief/research | Entire phase |
| P01 | Reuse disposition, repository and reproducible development base | P00 | Entire phase; no production DB access |
| P02 | Contracts, domain/data design and HDE seam | P01 | Entire phase with declared HDE assumptions |
| P03 | Config, CI, operational and secret-management preparation | P01/P02 | Preparation and isolated checks; spending/access gates apply only to affected actions |
| P04 | Native shell, onboarding, profiles and media flows | P02; P03 build/config basics | Fixture/sandbox-backed behavior |
| P05 | Eligibility, recommendation/discovery and mutual-match logic | P02/P04 contracts | Domain behavior and client flows; PG concurrency proof later |
| P06 | Messaging and notification integration seams | P02/P05 match contract | Provider capability proof and fixture/sandbox flows |
| P07 | Safety, WordPress operations and support | P02; P04–P06 relevant contracts | Almost all workflow/UI/policy preparation |
| P08 | Privacy lifecycle and conditional entitlements | P02/P04/P06/P07 contracts | Orchestration logic and provider fixtures |
| P09 | Security, native quality, observability and release preparation | Feature slices available | Independent quality checks and access-enabled native builds |
| P10 | Pre-integration readiness evidence | P01–P09 | Entire phase; explicitly records deferred real-integration evidence |
| P11 | Disposable/staging persistence, live integration, final production connection | P10 plus actual external gates | Substages proceed independently where prerequisites permit |
| P12 | Verified release-candidate handoff | P11 mandatory acceptance | Verification and readiness record; public release remains separate |

**P06.DB** (OD-17) is the early disposable-PostgreSQL proof in §6. It runs after P06.1 closes and before P06.2.

**Server slices** (Nathan, 26 October 2026; OD-49; revised in 1.19). Before P10, the production HTTP API, maintained authentication (django-allauth headless with the mail adapter) and the ORM persistence adapters of each domain are built as slices. Each is proven on a disposable PostgreSQL in CI under P06.DB's rules (no shared or production database, CI-generated credentials, the runtime guards kept). The served runtime stays sealed until P11 wires it. A slice's database proof partially evidences its P11 cases, and P11A and P11B still rerun them on the real target.

- **SV1,** identity (sign-in and the mail adapter). **SV2,** profiles and media. **SV3,** eligibility, discovery and interactions.
- **SV4,** chat and notifications, in two stages.
  - **Stage A:** chat's HTTP surface (send, history, list and read cursor); the reads' rule under OD-60; a member's list of their matches; the block's redesign, so that a block retires earlier likes in both directions and does not reveal its direction; and the dormant client-token code removed or sealed (P06.2-T, folded in).
  - **Stage B:** the server side of notifications (stored settings, device registration and the triggers) and the sweep for expired sessions.
- **SV5,** the composed server and the worker. One settings module and URL file serve every slice together under the real configuration loader. A worker consumes every event type. Every sample adapter refuses to start outside development and test. The complete journey from sign-up to a sent message runs through HTTP on the disposable database in CI. The container image and the served routes do not change until P11.
- **SV2-L,** the change limits of OD-64.
- **SV3-P,** Magic-10 discovery preferences (1.21; OD-87; 1.23, OD-102). For each of the ten Magic-10 categories a member sets an importance, 0 to 100, and a desired level, a within-category percentile 1 to 100. The app ranks each ready pair by its fit: the desired level maps to a band (1–30 Cool, 31–65 Open, 66–90 Warm, 91–100 Glow), and the fit is the sum over the categories of importance × |the pair's band − the target band|, with Cool 0, Open 1, Warm 2 and Glow 3; lower ranks first. Each member who sets them also picks a number one category. Importance 0 keeps a category out of the fit, and hides from each other the member who set it and the people whose number one it is (OD-102). A category with no desired level does not count; when none counts, the tie-break alone orders the pairs. Ties break by a seeded random order per viewer. The preferences are stored and versioned, and a change refreshes the member's discovery. Nothing else in them leaves people out. The slice changes discovery's rank key and its eligibility rule (SV3's `glow_discovery`), and its fixtures, which carry ten bands per pair. It ranks on bands only, never a number (§5), reads nothing from HDE beyond the Reader v2 pair read A01 already covers, and sends no preference to HDE. Targets inside one band rank alike; finer ranking is score-level ranking inside HDE (that record's variant B), which only HDE's own process can take up. The band cut holds while HDE's governed target mix (30/35/25/10) is unchanged. Its preference screen, twenty controls and the number one, is built in AC3. The decisions and evidence are in glow-docs, `docs/ephemeral/CRD-candidate-20-PO-decisions-20261213-v1.0.md` and the feasibility evaluation beside it (merged at `836055b`).
- **The limit on birth details** (1.24; OD-103, OD-105), before AC2. A member can correct their birth details once by themselves, the date, the time and the place together, and after that only through support. SV2-L counts the date alone.
- **SV2-S,** sign-up's server part (1.25; OD-114), before AC2. "Looking for" gets its four main answers, and orientation its list. Each main answer has a preset, ready-made priorities over the ten categories, kept as a setting. The save of a member's first answer also sets its preset, and starts them with people who look for the same thing. What a member has chosen themselves is never overwritten. A profile shows without a few words about its owner. SV3-P's tables, order and zero rule stay as they are.
- **The server parts of P07 and P08** (reports, cases, appeals, support, staff sign-in and the staff API, export, deletion and entitlements) are built the same way in their own phases: sealed, on a disposable PostgreSQL in CI.

**The app's real client** (1.19). The mobile app built in P04 to P06 runs on sample back-ends. Three items replace them with a client of the composed server, before P07's screens are built.

- **AC1,** the foundation: the design system's tokens, type and navigation; the HTTP client; sign-in tokens in the platform's secure storage; and the account journey.
- **AC2,** onboarding to a visible profile, by the sign-up of OD-114 (1.25).
- **AC3,** discovery to conversation, with the connection view, in which a person can look at a match in the other ways too (1.25; OD-115), SV3-P's preference screen, which opens on the member's preset, and the ranking and provenance ADR that P05 owed, which records SV3-P's ranking.

Each is accepted when the rendered suite runs its journey against the composed server in CI with no sample back-end in the path. From AC1 on, no item adds a screen that runs only on a sample back-end, and each later phase builds its screens on the real client. The app's development-only guards stay until a native release build is authorized (P09).

**Provider adapters** (1.19). Each real adapter is built in the phase that owns its feature, once Nathan has approved its account line (A04): mail, Cloudflare R2 with the photo processor, push, the stores' billing and Stripe, Stream's runtime client with the drift check OD-45 requires, and the HDE adapter once A01's contract is delivered. Until an adapter's account exists, its feature runs on the sealed stand-in and the item's record says so. P11B proves the adapters together on real targets; it does not first build them. From 1.20 no account line is approved now (OD-77): the adapters for free or already-available services are built in stage 2 ("The prototype first", below), and the others in stage 3.

**Design system** (Nathan, 18 November 2026). The brand's design system and interface standard are in `amthorn78/glow-docs` under `docs/brand/` (§2). The app adopts them in this order: tokens, type, navigation and icons with AC1; the connection view with AC3; production copy with each screen's item; the app icon, the splash screen and the store listing with P09. Their approval is tentative until Nathan makes it final. A screen the standard does not yet cover is added to it in `glow-docs`, by the brand's own process, before that screen's item is briefed.

**The prototype first** (1.20; Nathan, 19 November 2026; OD-77 to OD-80). Nathan's priority is the MVP prototype: the app, its server and worker, its database and HDE, working together (OD-78). Business set-up waits until the prototype works: the legal entity, the store accounts, Stripe and the other paid accounts (OD-77, OD-78). No cost is incurred now: Railway and WordPress hosting are already available, and the plan assumes Stream's Maker plan (OD-77). No design decision about HDE is made now; a later integration process, which Nathan starts, handles HDE (OD-80). So the remaining work runs in three stages, and the rest of this plan reads in that order.

- **Stage 1, the pre-integration build** (now). Everything on the app's side, built and proven against fixtures and disposable databases in CI, with no live connection and no HDE call. In order:
  - SV4 Stage A, then SV4 Stage B; SV5;
  - SV2-L (the birth time OD-61 requires is already enforced at sign-up by SV2's D8; the port's own type, which A01-R found still allows an unknown time, waits for integration under OD-80);
  - SV3-P, Magic-10 discovery preferences (1.21; OD-87): its server slice here, after the composed server and before the real client, so that AC3 builds its screen and the ranking ADR records the final rank key;
  - the limit on birth details (1.24; OD-103, OD-105), before AC2 at the latest, so that AC2's birth form is built on the server's final rule;
  - sign-up's server part, SV2-S (1.25; OD-114), before AC2, so that AC2's sign-up is built on the server's final rule;
  - the app's move to Python 3.14, M10 (1.26; OD-118), right after SV2-S and before AC2-A's session, so that everything after it is built and tested on the version that Glow launches with;
  - AC1 to AC3;
  - M11, why commands wait for an account's row on a slow machine (OD-21; DM-134), after M10 and before the next item that adds a command to the server;
  - M12, automated security scans in CI (1.27; OD-121), right after AC2 and before AC3's session, so that everything after it is scanned as it is built (P09, "Security testing");
  - M13, security alerts unified with the engine's (1.28; OD-128, OD-129), right after AC3 and before M11, so that it interrupts nothing and stands for every item after it (P09, "Security testing");
  - P07.2 (block, report, cases and appeals) and P07.3 (staff sign-in, the staff API and the WordPress plugin, against a disposable WordPress in CI), each with its policy values as stored settings whose launch values P07.1 sets later;
  - P08.1 (retention, export and the legal hold) and P08.2 (account deletion, with HDE's part left as the port's unresolved obligation);
  - P09.1 (security and abuse controls);
  - P09.4a, exploit testing of the composed server (1.27; OD-121), right after P09.1.

  Each is a sealed slice or uses the app's real client (above). Stage 1 is reached when the complete member journey and the safety and deletion cases run on the composed server, through HTTP, with the app's real client, on a disposable PostgreSQL in CI, with HDE and each provider on a named stand-in.
- **Stage 2, integration** (a later process that Nathan starts; its design is set then, OD-80). The app's own logical database on the existing PostgreSQL service HDE uses (OD-18, OD-79; ADR 0004); the composed server deployed on Railway; the free provider tiers (Stream's Maker plan; the free tiers M07 priced); and HDE through its supported contract once HDE's own process delivers it (A01). A01-R's record is an input to that process, not a decision. The analysis of the existing Railway components, and their retirement one at a time on Nathan's decision, belongs here (OD-79; §3, "Retirement is separate work"); it may run earlier, beside a code item, once Nathan authorizes its read access. Components that HDE's canon names are retired only in HDE's process (D08). This stage draws on P11A and P11B; P11's rules for live connections hold, and each live action needs Nathan's authorization in its prompt, read by the Dev Manager first. Once the server is deployed there, P09.4b repeats the exploit tests on it (1.27; OD-121).
- **Stage 3, business set-up and release** (after the prototype works). The owner's track: the legal entity and its D-U-N-S number (OD-55), the store accounts and Expo's build service, Stripe and its review, the paid provider lines and legal advice, each priced by M07's costed list and approved by Nathan (A04); A05's remaining answers; the brand's final approval. Then P07.1 (the policies and the operator's duties), P07.4 (the live selfie at launch; 1.25, OD-113), P08.3 (the paid plan), P09.2 (native builds), P09.3 (observability, runbooks and store evidence), P09.4c (independent testing at no cost, on P09.2's signed builds; 1.27, OD-121, OD-122), P10, P11C and P12.

One work item runs at a time (OD-29; `AGENTS.md`); a Markdown-only item may run beside a code item (D-06). The current handoff routes the next item. The [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), section 4, sizes each item as first proposed; each item's brief governs it.

Logical parallel work is possible: P03 operations preparation can overlap P04 UI; P05 domain rules and P06 provider capability work can progress independently once contracts agree; public policy/support drafting can overlap P07; P09 checks run incrementally throughout. This is scheduling flexibility for one session, not authorization or a requirement to spawn agents. Keep one active work item in the register unless a concrete asynchronous operation is being tracked.

### P00 — Establish the governing record

- **Objective:** make the project resumable before code changes.
- **Inputs:** owner's brief and scratch-build direction, reuse clarification, prior research, relevant HDE references and live metadata.
- **Operations:** verify parents; establish the Drive project/folders, separate canon index, Notion control page and work register. Preserve original source copies.
- **Development:** none; record architecture decisions, proposed paths and genuine unknowns.
- **Documentation:** this plan; GAPP-PF00; source links; task, decision, dependency and risk entries; current handoff.
- **Dependencies/HDE:** no engine completion needed. Record protected identities and unverified DB ownership mapping.
- **Validation:** read back saved records; check links, phase coverage, task IDs, dependencies and truthful status. Confirm no implementation/deployment occurred.
- **Completion:** governing plan and register are accessible and cross-linked. No claim that later gates are approved.
- **Handoff:** P01.1 is the next ready task; no implementation commit exists.

### P01 — Assess reuse and establish the application repository

- **Objective:** a clean, reproducible development base with an explicit old-estate disposition.
- **Inputs:** P00 records, read access to likely legacy repositories/configuration, source ownership and repository instructions.
- **Operations:** identify deployment consumers and data dependencies from metadata/source; choose reuse or fresh locations; preserve unrelated work; create/select a private app repository when access permits. Configure branch protection/required checks appropriate to the account without inventing mandatory human review. Do not change HDE auto-deploy settings.
- **Development:** scaffold pinned Expo/TypeScript and Django/DRF skeletons, package locks, lint/type tooling, container/dev commands, deterministic fixture runner and one vertical nonpersistent smoke flow. Initialize scoped configuration and ignored working areas.
- **Documentation:** reuse ADR/disposition inventory, README/setup, GAPP-PF00/GAPP-PF01 authority transfer, dependency/license inventory and first continuity checkpoint.
- **Dependencies/HDE:** engine repository is read-only; no schema or math copied as application logic. GitHub credentials/permissions may block publication but not local preparation.
- **Validation:** clean checkout install/build/checks; no committed secrets; lock reproducibility; baseline licensing; fake providers explicitly development-scoped. Record exact commands/exit codes and limits.
- **Completion:** selected repository baseline and reproducible local development documented; each examined legacy asset has a disposition; no infrastructure discarded.
- **Handoff:** repository URL/branch/commit, setup instructions, current worktree state and next contract task.

### P02 — Define architecture, contracts and data model

- **Objective:** stable app-owned responsibilities and a replaceable HDE/persistence boundary.
- **Inputs:** P01 baseline, product scope, inspected HDE source contract, provisional assumptions.
- **Operations:** map environment/data owners, threat boundaries and required provider accounts; identify user decisions by last responsible phase.
- **Development:** define domain state machines, public/private projections, OpenAPI/JSON schemas, typed clients, repository/unit-of-work ports, provider interfaces and fixture adapters. Write model/migration definitions and constraints without applying them. Establish contract-version and error conventions.
- **Documentation:** architecture/data model, API schema, ADRs, HDE assumption register, initial privacy/retention and safety rules. Add focused GAPP-PF rules only for concepts needing durable governance; route implementations to their owning documents.
- **Dependencies/HDE:** final engine fields remain behind adapter mapping; no app DTO masquerades as the engine's final wire schema.
- **Validation:** schema validation, generated-client consistency, domain invariant tests, malformed/unauthorized input cases and fixture-provider conformance. Review migration design statically.
- **Completion:** every launch flow maps to a domain owner, contract, data owner and acceptance case; provisional seams are explicit; DB/HDE-dependent proofs remain marked deferred.
- **Handoff:** versioned contract baseline, migration plan and fixture catalog for UI/domain implementation.

### P03 — Prepare operations, environments and configuration

- **Objective:** reliable execution and deployment preparation without final database dependency.
- **Inputs:** P01 tooling, P02 architecture, Railway reuse disposition and available account access.
- **Operations:** define local/test/staging/production separation, domains, service identities, secret ownership and spending limits. Prepare Railway API/worker/Redis topology and deploy configuration; provision only approved isolated resources when needed. Prepare Cloudflare, mail, chat, notification and monitoring accounts/config without exposing credentials. No production database attachment.
- **Development:** CI jobs, build artifacts, health/liveness/readiness distinctions, typed configuration validation, structured logs/correlation IDs, retry/backoff primitives, metrics and feature controls. Prepare secure webhook verification and provider adapter shells.
- **Documentation:** environment/config variable catalog with names and purpose only, service ownership map, secret rotation/incident runbooks, CI and backup/restore plan.
- **Dependencies/HDE:** an HDE endpoint/config slot remains unset or fake in development; no shared secret copying. Billing/account-owner access can block provisioning while config work proceeds.
- **Validation:** missing/invalid production configuration fails closed; no fake adapter in production; redaction checks; CI repeatability; worker retry behavior using substitutes.
- **Completion:** build/deploy and operational configuration are reviewable; gated external actions are precisely recorded, not marked completed.
- **Handoff:** reproducible artifacts, configuration matrix and resource/access checklist for feature work and later P11 activation.

### P04 — Build onboarding, profiles and media

- **Objective:** a coherent native user journey from account entry to a discoverable profile.
- **Inputs:** design primitives, P02 contracts and fixtures, P03 environment/config basics.
- **Operations:** establish product copy and consent versions, email/deep-link sandbox settings, media limits and review policy. Track Apple/Google identity and signing access when native builds require it.
- **Development:** accessible navigation; account/verification/recovery screens; adult eligibility; resumable onboarding; private birth-input uncertainty handling; profile/preferences editing; pause visibility; upload/retry/reorder/delete flows. Use real auth/media SDK configuration where possible, with clearly separated fixture modes for database-dependent behavior.
- **Documentation:** onboarding/profile/media state machines, public-field projection, UX acceptance cases and provider integration notes.
- **Dependencies/HDE:** birth-input validation collects honest source facts; chart resolution remains an adapter result, not client-side HD calculation.
- **Validation:** incomplete/underage/suspended profiles cannot enter discovery in domain cases; invalid media and interrupted uploads; denied permissions; large text/screen reader; loss/recovery of app state. Auth-backed persistence and real media-policy enforcement remain P11 cases.
- **Completion:** end-to-end fixture journey works on the available development runtime; unsupported native/device checks are named, not inferred from browser rendering.
- **Handoff:** stable identity/profile/media contracts and test data for discovery and safety.

### P05 — Implement recommendations, discovery and mutual matching

- **Objective:** consistent eligible-person selection and correct interaction state.
- **Inputs:** P02 eligibility/interaction contracts, P04 profile/preference state, HDE fixture provider.
- **Operations:** resolve launch market, ranking presentation and resurfacing defaults when needed; define candidate/performance budgets as test targets, not measured capacity.
- **Development:** reciprocal filtering, recommended queue, broader discovery, pagination, accessible like/pass actions, optimistic UI with authoritative reconciliation, idempotency keys, canonical match pairs and unmatch/block invalidation. Prepare transaction/outbox mapping for later real persistence.
- **Documentation:** eligibility truth table, ranking/provenance ADR, interaction state machine and concurrency acceptance cases.
- **Dependencies/HDE:** eligibility precedes compatibility. No numeric ranking invented beyond the permitted engine output; pending/error/empty states are normal outcomes.
- **Validation:** directional preferences, stale queues, repeated requests, paused/deleted/blocked candidates, empty markets and deterministic fixture ordering. Simulated races exercise logic, but PG atomicity awaits P11.
- **Completion:** recommendation-to-discovery behavior and interaction semantics satisfy contract tests; one logical match/event invariants are specified for real transactions.
- **Handoff:** channel entitlement input, queue invalidation rules and real-concurrency test specification for P06/P11.

### P06 — Implement chat and notifications

- **Objective:** useful communication with enforceable dating safety boundaries.
- **Inputs:** match/block contracts, chat-provider access and explicit capability proof requirements.
- **Operations:** evaluate provider permission model, data terms, quota and actual cost; obtain spending approval before paid activation. Configure sandbox channels, push identities and delivery ownership to prevent duplicate notification paths.
- **Development:** chat adapter and UI, server-mediated send authorization, controlled membership, unread/pagination/reconnect states, idempotent message submission, notification preferences (OD-45: no client token lifecycle) and retry/deduplication. Keep app entitlements authoritative.
- **Documentation:** provider permission proof, send-versus-block ordering, history policy, notification data flow and failure runbook.
- **Dependencies/HDE:** no HD data in chat authorization; only approved compatibility presentation may appear in the UI. Provider inability to enforce safety is a design blocker, not a future polish item.
- **Validation:** client bypass attempts, wrong-channel membership, block/unmatch during send (OD-45: no client SDK or token), provider outage, duplicate deliveries and privacy-safe push. Record which results require live persistence and must be rerun in P11.
- **Completion:** the selected design's provider-level safety path is proven by the P06.1 matrix and the P06.2 suites named in their evidence records, with the limits those records state; transport/UI and synthetic workflows work. Any unproven capability remains explicitly blocked.
- **Handoff:** messaging/notification integration settings, evidence and deferred real-state cases.
- **P06.3 acceptance:** notification content comes only from Glow's server path and carries no birth details, compatibility data or message body by default; preferences and device registration follow their contracts at fixture scope; real push transport is deferred to P09/P11 with its credentials.

### P07 — Build safety, WordPress operations and support

- **Objective:** users and operators can respond to abuse and support needs coherently.
- **Inputs:** account/profile/media/match/chat contracts and draft safety/retention rules.
- **Operations:** owner identifies actual moderation, child-safety and support responsibilities; draft severity/escalation/appeal policies and public support/community pages. Configure a disposable WordPress environment if available.
- **Development:** reporting and blocking from relevant surfaces, case queue, evidence references, reasoned account/photo actions, appeals, staff-scoped admin API and WordPress plugin views. Add audit and support case workflows without privileged database access from WordPress.
- **Documentation:** moderation/support runbooks, staff permission matrix, audit semantics, public policy drafts and temporary CMS-storage exception if used.
- **Dependencies/HDE:** engine outputs are not abuse determinations; operators cannot alter HDE tables or calculation rules through app moderation tools.
- **Validation:** role separation, object-level authorization, malicious evidence content, escalation paths, report-after-unmatch, block across discovery/chat and safe failure of operator APIs.
- **Completion:** each workflow passes its fixture and contract tests and the staff views pass their scoped-API tests against a disposable WordPress; operating ownership and final public policy approval remain named launch dependencies where unresolved.
- **Handoff:** safety state and operator controls ready for privacy lifecycle and real-provider integration.
- **Sequence and scope (1.19):** P07.1 comes first. It drafts the public policies and the operator's duties, puts to Nathan what checks a photo and what detects known child sexual abuse material before the first real member, plans capacity for one operator (R05), and refreshes the state column of the requirements matrix with its date (§7). P07.2 builds block, report, cases and appeals on the server and in the app. P07.3 builds staff sign-in, the staff API and the WordPress site with its public pages. The server parts are sealed slices and the screens use the app's real client (§8).
- **Sequence (1.20):** P07.2 and P07.3 are built in stage 1, before P07.1, with their policy values as stored settings; P07.1 comes in stage 3 and sets their launch values (§8, "The prototype first"). Their briefs build the structural duties the requirements matrix already records for reports, blocks, appeals, child safety and staff access (§7), so that P07.1 sets values and policy text only.

### P08 — Implement privacy lifecycle and conditional monetization

- **Objective:** account data and paid entitlement states have complete, recoverable lifecycles.
- **Inputs:** data inventory, P07 retention/safety responsibilities and provider lifecycle contracts.
- **Operations:** owner resolves retention/business decisions, launch countries and whether paid launch is required. Prepare public deletion/export/support routes and processor inventory. Legal/contract decisions use appropriate current guidance and accountable owner review.
- **Development:** export, immediate visibility/session revocation, durable deletion workflow, provider purge/retry/reconciliation and restore tombstone handling. If paid launch is chosen, implement store/RevenueCat entitlement adapter, purchase/restore/manage screens and verified webhook inbox. Otherwise retain a documented disabled seam and defer paid features.
- **Documentation:** data lifecycle map, retention schedule, deletion/export acceptance, entitlements ADR and truthful disclosure drafts.
- **Dependencies/HDE:** final engine deletion/retention contract is required for full purge acceptance; do not promise removal of data whose ownership is unresolved.
- **Validation:** partial/duplicate/out-of-order provider events, repeated deletion, export authorization, suspended/deleted accounts, refund/grace/restore if applicable. Database durability and downstream live purges are rerun in P11.
- **Completion:** lifecycle logic and UI pass substitute/sandbox cases; optional billing scope and unproven provider steps are explicit.
- **Handoff:** final integration lifecycle matrix and exact outstanding owner/provider obligations.
- **Sequence and scope (1.19):** P08.1 builds retention, export and the legal hold. P08.2 builds the deletion workflow across Glow's data and every provider. P08.3 builds the paid plan Nathan chose (A06; §7, "Billing"), in stages, once the stores' and Stripe's accounts exist. The server parts are sealed slices and the screens use the app's real client (§8).
- **Sequence (1.20):** P08.1 and P08.2 are built in stage 1; HDE's part of a deletion stays the port's unresolved obligation until integration. P08.3 waits for stage 3 (§8, "The prototype first").

### P09 — Harden security, quality and release preparation

- **Objective:** remove independent defects and assemble native/operational evidence before persistence integration.
- **Inputs:** implemented feature slices, threat model, build artifacts and current platform documentation.
- **Operations:** configure monitoring/alerts, incident escalation, backup/restore procedure, dependency update policy and cost monitoring; prepare store listings, public URLs, reviewer instructions and account ownership. Recheck current Apple/Google requirements.
- **Development:** resolve actual security/accessibility/performance issues; add bounded abuse/rate-limit controls, safe errors, timeout/retry limits, observability and configuration hardening. Produce native development/release-track builds when signing access permits.
- **Documentation:** test/evidence index, security findings/disposition, native-device matrix, store compliance matrix and operational runbooks. Three documents that earlier phases owed are produced here (1.19): the threat model (P02), the SBOM (§4) and the chat failure runbook (P06).
- **Dependencies/HDE:** no benchmark extrapolated from mocks to real engine throughput. No endpoint/secret embedded in client builds.
- **Validation:** lint/types/unit/contract checks; object authorization and malicious-input cases; native crash/permission/offline/accessibility tests; package/license/secret scans. Load tests before P11 measure only the substituted setup and are labeled accordingly.
- **Completion:** each check named in P09's briefs passes, or is deferred by a recorded entry that names the check, the reason, its owner and the item that reruns it. Signed native builds exist for both platforms, or the missing account or signing access is a named launch dependency (A04). No unresolved critical security defect is hidden behind a phase label. From 1.27, no critical or high finding of the security testing below is open, and each other one is recorded with its owner. Whoever finds it grades it, by what it lets somebody do to a member. The manager can raise a grade. One comes down only with its reason recorded, after the Dev Manager's read.
- **Handoff:** exact artifact commits/build IDs, remaining DB/provider/native-access gaps and remediation list for P10.
- **Sequence (1.20; 1.27):** P09.1 and P09.4a are built in stage 1, and P09.4b in stage 2; P09.2, P09.3 and P09.4c wait for stage 3 (§8, "The prototype first").

**Security testing** (1.27; Nathan, 30 December 2026: *"We need to add some real exploit testing to our process before launch."*; OD-121). Reviews read the code, and tests show that it does what it should. This tries to break it. It has four parts:

- **M12 — Automated scans in CI.** Static analysis of the server and the app; the published advisories of every locked package, Python's as well as npm's; and a search for secrets in the repository and its history. A new finding fails the run. One that is known stands in a list with its reason and a date to look again. An advisory can come without any change of ours, so that search also runs by itself on `main`, and M12's brief says what of it holds a merge back, and who reads an entry before it goes on the list. M12's brief chooses the tools, at no cost, and pins them; it does not choose one that stops being free once the repository is private.
- **P09.4a — Exploit testing of the composed server,** on a throwaway database with made-up members. A session that built none of it attacks the server through HTTP, from P09.1's threat model and a written list. The list holds, for every route: another member's data, whole and field by field; somebody blocked, paused, deleted or signed out; a member who uses a staff route; stolen, old and repeated tokens; guessing at sign-in and recovery; two requests at the same moment; the limits; malformed and oversized input; photos; and what an error or a log gives away. A scanner that knows the contract's routes runs beside it, and takes the place of none of it.
- **P09.4b — The same on the deployed test environment,** in stage 2, with what only a deployment has: its settings, headers and encryption, what is open to the internet, and the staff console's WordPress. Nobody tries load there, a flood of requests or whatever uses a service up: that is P09.4a's, on the throwaway server. While somebody attacks, Glow's own connection to HDE is off or on a stand-in.
- **P09.4c — Independent testing at no cost,** in stage 3, before launch: both phone apps, the server and the staff console. A professional penetration test costs more than there is for now (OD-122), so what it would give is taken up part by part:
  - **Two attackers from different makers.** Two sessions, on AI models of two vendors, attack the same target. Neither built it. Neither sees what the other found, nor what was found before, until both have reported. Nathan has applied to Anthropic's program for verified security work (30 December 2026), and to no other for now (OD-123). The first attacker is on Anthropic's model for that work if Nathan is let in, and on its ordinary one if not. The second is on another vendor's ordinary model. The report says what each refused, and what both refused counts as not tried. The company can apply again once it exists, since the level that names penetration testing is for organizations alone.
  - **How much they find is measured.** Faults are put into a throwaway copy on purpose, of the kinds that would hurt members most, and each attacker is tried on it first. The report says which ones each found. A kind that both miss is tested in another way. That copy is never deployed, and never pushed to the public repository.
  - **The phone apps** are held against OWASP's public testing guide for mobile apps (MASTG), with a free scanner beside it.
  - **A person from outside, without charge, if one can be found.** Some university clinics and student groups test small businesses for nothing. They work by the semester, and most by region, so the application goes out early in stage 3. Nathan sends it.
  - **A way for anybody to report a flaw,** from the first day: a published address and a short policy, with no reward promised.

  What it finds is mended and tried again. **It does not take the place of an experienced person from outside,** and what Nathan decides on at release says so in plain words. The first money for security goes to a small professional test of the server alone (A04).

Three things run all along, and cost nothing (OD-123; the third from 1.28):

- **Each review attacks too.** From M12 on, the exact-head review of an item that adds or changes a route, or that handles something private, also tries to break it, on a throwaway server with made-up members, and does not only read it. Its report says what it tried, and what its model refused. P09.4a then begins from what those reviews tried.
- **The accounts that can reach Glow.** Whoever gets into one needs no flaw in the code. Before stage 2 deploys anything, each account that can change Glow's code, its server, its data, its domain or its mail has a sign-in in two steps, and stands in a list in Notion, without any secret, with the day it was looked at. It is not in the public repository, where it would tell an attacker where to begin.
- **Known flaws reach Nathan in one place, the engine's and the app's** (1.28; Nathan, 1 January 2027: *"I don't want silos in my apps."*; OD-129). M13 brings him the app's as he gets the engine's, by the way that he chose the same day (OD-131): M12's check stays, the app's sessions go on mending a flaw or listing it, and each one in what is served or shipped that nobody has decided becomes one private issue where the engine's stand, with its owner, its date and a reminder. The job that writes them stands there too, in `glow-docs`, and needs no key. **One pair of rules holds for the engine and the app:** a serious flaw has seven days at the latest, and from the day the app's alerts work no public log names a flaw that nobody has decided. The two kinds of alert can be told apart from the first one on, and the engine changes only by HDE's own process (D08). Beside it a Sentinel, SENTINEL-1, is to look at both once a day (OD-130; the manager workflow, "Sentinels"). It counts only once the registry says Active, and it takes the place of no check, and of nobody's look.

Its rules:

- **The target is Glow's own, and named in writing first.** Every account and person in it is made up.
- **HDE is never a target** (D08), and is not reached through Glow either. Nothing is allowed that writes to the PostgreSQL service or the Railway project that HDE shares, beyond the app's own part. Nothing is allowed that loads or interrupts them, by way of the app's own part included.
- **No provider is a target:** Railway, Stream, Cloudflare, the stores, Stripe. What each allows its customers to test is read first.
- **A test of a deployed target** has a prompt that names the target, the tools and what they may not do. The Dev Manager reads it before Nathan runs it.
- **What a stranger could use stays out of the public repository** until it is mended. Every attack that worked becomes a test that fails without its fix.

### P10 — Prove pre-integration readiness

- **Objective:** reach a substantially built, reviewable application before final data connections.
- **Inputs:** P01–P09 work and evidence, contract versions, migration files, provider designs and gate register.
- **Operations:** reconcile Notion against commits and actual resources; verify budgets/access/owner decisions needed for P11; prepare target manifests and rollback boundaries without applying migrations.
- **Development:** repair integration-independent defects; finalize adapter wiring, conformance suites, migration ordering and production fake-provider rejection. Avoid starting new scope.
- **Documentation:** pre-integration acceptance record with passed/failed/deferred cases, exact target assumptions, migration manifest and next executable P11 steps.
- **Dependencies/HDE:** pin the currently supported HDE contract when available; otherwise record precisely which cases wait and proceed with independent P11A work later.
- **Validation:** run the complete user journey plus the safety and deletion cases on the composed server (SV5), through HTTP, with the app's real client, on a disposable PostgreSQL in CI, naming each provider stand-in still in use; review all production-only assumptions; ensure every deferred claim has a real integration test and owner.
- **Completion:** the journey and the cases above pass; every open blocker is a named entry with its owner and the gate it waits on; and the final-integration packet lists each P11 case with its test and its owner. This is expressly not production readiness.
- **Handoff:** candidate commit, test evidence, unresolved gates, proposed target identifiers and P11A entry state.
- **Sequence (1.20):** P10 comes in stage 3. Its journey is first reached at stage 1, on stand-ins (§8, "The prototype first"); P10 runs it again once integration and the business set-up are done.

### P11 — Final database and live integration stage

- **Objective:** establish real persistence and supported HDE/provider behavior, then connect the final production targets safely.
- **Inputs:** P10 packet; exact app target/role; HDE contract/release/environment and authorized credentials; provider accounts; approved spending; migration/restore plan and production-action authority.
- **Dependencies/HDE:** P10 readiness is required before this stage; the supported engine contract and permitted test/production access are required before live HDE checks. Independent disposable/app-persistence work may proceed while that external dependency remains unresolved.
- **Operations:** verify all identities against current state, including HDE/legacy/app database ownership. Configure isolated app database roles, connections, backups and monitoring. Preserve the existing HDE database. Record actual settings without secret values.
- **Development — P11A:** use disposable PostgreSQL, apply migrations from zero and supported upgrade state, exercise ORM/auth/repository conformance, real constraints/locking, outbox durability and query plans. Prove the move-out path: dump the app's database and restore it into a separate disposable instance, with a configuration change as the only application change (ADR 0004). Repair defects here before staging.
- **Development — P11B:** connect staging app persistence and approved provider sandboxes; run real user journeys, HDE adapter conformance, media lifecycle, chat safety, notifications, moderation, deletion, billing if in scope, queue recovery and restore drills. Never use real users as test fixtures. If no HDE test environment exists, obtain a narrowly authorized read/test-data protocol for the protected engine before any live call.
- **Development — P11C:** only after stage evidence and real gates pass, verify production target identity, apply reviewed app migrations with the restricted app migration role, connect the app service using its runtime role, connect the supported HDE service and perform bounded private smoke checks. In the app's own logical database on the shared service (ADR 0004), app migrations affect only app-owned objects; they must not alter HDE objects, grants, data or behavior. Shared effects require their concrete review before action. A production connection is not permission to open public traffic.
- **Documentation:** exact database/role/service identities, applied migration ledger, contract versions, HDE deployment, provider evidence, backup/restore proof, measured performance, incident/rollback record and final limitations.
- **Validation:** true concurrent reciprocal likes; transactional outbox crash recovery; auth revocation; block-versus-send race; deletion across providers; connection exhaustion/timeout; queue retry/dedup; HDE version/failure responses; restore including deletion replay; real index/query latency under stated load.
- **Completion:** all mandatory real-integration cases pass in their specified environments. If HDE or production authorization is missing, stop only that substage, retain verified earlier work, and mark the release candidate blocked. Never collapse staging success into production proof.
- **Handoff:** exact connected candidate state, migration and recovery evidence, open issues and P12 readiness checklist.
- **Sequence (1.20):** stage 2 of §8 ("The prototype first") draws on P11A and P11B before stage 3: the app's database on the existing service (OD-79), the deployed server, the free provider tiers, and HDE once its contract is delivered. Its design is set when Nathan starts it (OD-80). P11C waits for stage 3.

### P12 — Verify and hand off for subsequent release

- **Objective:** an evidence-backed release candidate and an executable next release procedure.
- **Inputs:** P11 results, native builds, public-policy readiness and final operational responsibilities.
- **Operations:** check support/moderation coverage, alerts, account ownership, renewal/cost exposure, store access and incident response; prepare staged rollout/rollback and review submission packet. Record unresolved external approvals explicitly.
- **Development:** only fixes needed to meet acceptance; each meaningful fix reruns affected checks and updates exact build/commit evidence. No silent new features.
- **Documentation:** release-candidate manifest, acceptance result, known limitations, final handoff, production operation/runbook links and separate legacy-retirement candidates.
- **Dependencies/HDE:** supported engine release and tested contract remain attached to the candidate; future incompatible changes require adapter/contract review.
- **Validation:** reconcile complete user journey, safety/privacy/security, P09.4c's report and its second try (1.27), real integration, native device matrix, store-policy evidence and rollback readiness. Verify that no fixture adapter or test account privileges can reach real users.
- **Completion:** either “ready for subsequent release work” with all required evidence, or a precise list of blockers. P09.4c not done, or a critical or high finding of it that is open, is a blocker (1.27; OD-121). That no professional has tested Glow yet is not one (OD-122): it is named to Nathan with the release. Store review, external distribution and public rollout remain separate actions under actual authorization.
- **Handoff:** next action, responsible owner, exact candidate/artifacts, permitted release scope and rollback boundaries. No automatic legacy deletion follows release.

## 9. Work register and completion discipline

The Notion register uses stable IDs (`P01.1`, `D01`, `A01`, `R01`), kind, phase, state, action class, dependencies, next action and evidence/plan links. It owns live state. This plan owns phase acceptance and sequencing. Seed tasks are reviewable work packages; expand them only when a real implementation boundary requires it.

**States:** Planned → Ready → In progress → Verified → Done. Use Blocked for a concrete unmet dependency, Deferred for an explicit scope/time decision, and Recorded for a governing decision/known assumption. A task is Ready only when its inputs and authority exist. Verified means evidence has been checked; Done adds the documentation/handoff update. A generated artifact or passing unrelated test is not completion evidence.

Each significant completed item records: intended outcome; source and target commit/resource identities; changed files/systems; decision/assumption IDs; actual commands/test environment/results; limitations; rollback implications; next step. Do not include secret values or personal production records. Keep durable evidence small: commit/CI/build links and reproducible commands, with larger necessary artifacts attached once at their owning home.

At session start read Notion's current state, GAPP-PF00, the current plan/contract and repository handoff. Verify the current branch/head/worktree and relevant resource identity before writing. At session end or before a costly/external action, checkpoint the actual state. If interrupted, inspect the artifact/resource before retrying; never duplicate an uncertain external write merely because the tool timed out.

Use scoped branches and coherent commits. Ordinary local edits, tests, documentation and authorized private app PR work can proceed without phase-by-phase approval. Preserve unrelated user changes. Merge only under the established repository policy and task authority; a merge that triggers deployment inherits that deployment's authority requirements. No force-push, destructive reset, legacy retirement or HDE mutation follows from routine cleanup.

## 10. Decisions, assumptions and true gates

### Current owner authorization and session roles — D08

On 23 September 2026, Nathan authorized a new implementation session, **App Builder 1**, with full permission to create or modify application-owned objects and repositories across **GitHub, Railway, Google Drive and Notion**, except where those changes affect the Glow HD Engine. **App Planner 1** is the coordinator and build manager; App Builder 1 reports its progress to App Planner 1.

This authorizes application repository creation, code/configuration/documentation changes, branches/PRs/merges, application-only service configuration and deployment, Railway provisioning, Drive files/folders and Notion pages/databases needed for the agreed build. Do not request permission again merely because an authorized action writes to one of those surfaces, creates ordinary application infrastructure or advances a phase. Routine Railway resource provisioning within this application build is covered; record configuration and visible cost implications as operational facts. Actual missing credentials or platform permission controls remain capability boundaries. Purchases or contractual commitments outside these surfaces, public store release and unrelated projects are not granted by this authorization.

The exception is based on **effect**, not folder or repository name. Do not modify HDE source, canon, engine-owned database objects/schema/data/roles/volumes, HDE services, deployment wiring, secrets, DNS or networking. Do not change shared resources, project-level settings, environment variables, Redis, automation, repository workflows or access controls if that could affect HDE. Where ownership or downstream effects are uncertain, keep that mutation pending and use an isolated application scope when possible. Read-only source/configuration inspection is permitted. AP1-DBA-001 has a separate narrow early read-only catalog-connection exception recorded above; it permits no DDL, deletion, role/grant change or runtime wiring. Otherwise live database connection and database-dependent acceptance remain P11. Engine-mutating API calls are outside this grant.

The existing HDE repository, Railway identities and colocated PostgreSQL/Redis in section 3 are the starting protected-resource list, not an exhaustive guarantee of isolation. App Builder 1 must verify current consumers and references before changing a legacy or shared surface. App Planner 1 may coordinate a proposed HDE change but cannot expand the owner's authorization or approve it on the owner's behalf.

The owner has authorized implementation in the new session; the earlier planning-only instruction has been satisfied and no longer blocks App Builder 1. Database-last sequencing and all evidence requirements remain. Application-owned production database creation, migration and connection are authorized at P11 once its prerequisites pass and the action cannot affect HDE. Any HDE-affecting integration step remains excluded until specifically authorized. Deletion/retirement of legacy assets or data is still a distinct disposition, not an implied consequence of choosing a new foundation.

App Builder 1 owns implementation, tests, repository documentation and accurate task updates. App Planner 1 owns coordination, progress assessment, cross-work dependencies and build-direction reconciliation. Reports are evidence-bearing checkpoints, not automatic approval requests. Continue independent authorized work after reporting unless a real decision or protected-resource boundary blocks it. Use the shared Notion report record and an addressed progress message for handoff; never claim another ChatGPT session received or read a report without verified delivery/acknowledgment. No background session transport or monitoring is implied by these role names.

### Claude Code transition — D09

On 24 September 2026 Nathan directed migration from ChatGPT web to Claude Code and paused new feature implementation. All documentation needed to plan, implement, review and hand off work must be repository Markdown. Notion remains coordination/status; Drive is historical provenance only. Persistent plans live in `docs/planning/`, disposable prompts in `docs/ephemeral/`, and the existing PF canon stays here. The receiving Claude session is the manager and commissions bounded one-off implementation sessions. Its first work is code/instruction/docs/CI/environment audit followed by a bounded setup and workflow optimization, not P06 feature work. No external prompt library is imported as governing workflow. Follow the [manager workflow](../planning/manager-workflow.md), [initiation](../planning/claude-code-initiation.md) and [migration record](../planning/claude-code-migration.md). D08’s protected boundary, ordinary app authorization and P11 sequencing remain unchanged. The earlier named-session grant is applied to this explicitly directed replacement environment, not an expansion to HDE. The same day Nathan fixed the operating process as a **manual relay**. The manager gives Nathan prompts for implementers. Nathan starts every implementation or review session himself, relays its findings back, and reinitiates managers manually. The manager never starts implementation or review work itself through subagents or remote-session tools, except the Dev Manager under D10. Implementation and review sessions may use any tools, subagents or scheduled wake-ups they need.

### Initial decisions

| ID | Decision | State / governing basis |
|---|---|---|
| D01 | Fresh application foundation with maintained component reuse; existing assets assessed, not automatically inherited | Owner chose the scratch-build direction and clarified optional reuse |
| D02 | Preserve current HDE and its database; no app-side engine reimplementation | Owner's explicit integration priority |
| D03 | Production DB connection/database-dependent integration in P11; data design early | Owner's implementation brief |
| D04 | Notion coordination; repository Markdown owns all operational documentation; historical Drive planning superseded by D09. Notion also carries a summary of the operational guidance, with links into the repository at a named commit, and a matching copy of the owner-direction register (OD-26, as amended by OD-53); where they differ, the repository wins (OD-27) | Owner brief and 24 September transition direction |
| D05 | Separate GAPP-PF canon; no automatic approval at each phase. The single capable session is superseded by D09's manual relay and D10's Dev Manager | Owner's implementation brief |
| D06 | Expo/RN + modular Django/DRF baseline, managed capabilities behind adapters | Selected planning design from research; exact pins and bounded reuse ADR in P01 |
| D07 | Stream preferred only if permissions and economics pass; paid services/billing conditional | Architecture safeguard, not purchase approval |
| D08 | App Builder 1 has full create/modify authority for the application across GitHub/Railway/Drive/Notion, excluding all HDE-affecting changes; App Planner 1 coordinates and receives progress | Owner's explicit session authorization, 23 September 2026; the controlling app-only permission, which governs the manual relay's sessions (`AGENTS.md`; OD-01; the named sessions are historical) |
| D09 | Repository Markdown operational authority; Claude manager with bounded implementation sessions run as Nathan's manual relay; feature pause and setup optimization first. From 1.28, one narrow exception to the rule that no external prompt library governs here: for Sentinels alone, HDE's Build Notes, entry 2.29, and the skill `glow-sentinel-setup` (the manager workflow, "Sentinels") | Owner direction, 24 September 2026; the exception, 1 January 2027 (OD-130) |
| D10 | Dev Manager: a persistent second-layer management and review session that the manager creates and consults by manual relay. It reviews, challenges and approves consequential architectural, implementation, workflow and process decisions and keeps documentation chains traceable; no scoring. The primary manager keeps coordination; Nathan decides disagreements. See the [Dev Manager charter](../planning/dev-manager.md) | Owner direction, 25 September 2026; the outgoing Dev Manager creates its successor at Nathan's direction (OD-35; the charter) |
| D11 | Glow is a connection system, and not only a dating app: romance, friendship, professional connections and creative collaboration in one app, with one profile and one interface. Local networking and meetup events are a later use | Owner direction, 26 December 2026 (OD-115) |

### Provisional assumptions and dependencies

| ID | Unresolved item | Needed by | Action / fallback |
|---|---|---|---|
| A01 | Final HDE chart, compatibility, version/cache and deletion contract | P11B | Build fixtures/adapter now; live HDE acceptance stays blocked until supported contract exists. Owner: Nathan, who holds the Product Owner, HDE owner and integration owner roles (OD-23). The app's contract-requirements document goes into HDE's own process, where Nathan sets the delivery date (not yet set). The app records the delivered contract as a receipt; HDE governs its text. Since 18 November 2026 HDE's canon is attached to every session, read-only, in `amthorn78/glow-docs` (§2, §5). Research item A01-R reads it against the contract request and lists what HDE must still deliver. By a first, partial read that is at least a supported way for a new member's birth details to become a chart in HDE, which the chart at sign-up needs (OD-61), and a deployed pair read the app may call. That work is HDE's, in HDE's own process, and stage 2 takes up the app's side once HDE's process delivers it (§8). From 1.20 (OD-80), no design decision about HDE is made now: A01-R's record (19 November 2026) is an input to the later integration process that Nathan starts, and until then the app builds against its ports (§8, "The prototype first") |
| A02 | HDE/legacy/app logical DB and role ownership, existing production users/data | Before any P11 target mutation or retirement | Inspect source/config metadata early; verify protected target at P11; no automatic import, overwrite or deletion. Placement decided: the app's own logical database on HDE's service (OD-18, ADR 0004). Still open: the capacity and operational-limits inspection before P11C, the roles' implementation and the legacy disposition. From 1.20 (OD-79): the app uses the existing service, whose light load answers the capacity question for the prototype, to be measured again at integration, with its region: the app's resource inventory records the database in `europe-west4` (`docs/operations/resource-ownership.md`), so stage 2 measures the latency, and the privacy policy says where members' data is held (P07.1); the legacy disposition is the Railway analysis of §8's stage 2 |
| A03 | Reusable old app code and preferred repo/resource placement | P01 | Bounded evidence-based assessment; fresh private app base is default |
| A04 | Provider accounts, budget, signing credentials, domain ownership and admin access | P03/P06/P09/P11 as used | Prepare code/config first; request only the exact missing access or spend when action is ready. Stream: the Maker Account application was submitted by 25 September 2026 and is pending; Stream estimates about two weeks, which is not an approval date (OD-22). The $0 budget stands (OD-12). Before P09 and P11B the manager keeps a costed list of each account and service completion needs (Apple and Google developer accounts, Railway app services, the Stream production plan, Cloudflare, mail and push), with its published price rechecked; Nathan approves each line when its phase needs it, and no account is created and nothing is spent before he approves it (OD-50). Nathan reports the Stream Maker application's status when it changes (OD-22). The costed list is item M07. Since OD-55 and OD-69 to OD-71 it also carries the US legal entity and its D-U-N-S number, Stripe, the stores' billing, a domain and WordPress hosting, monitoring, the photo check and hash matching for known child sexual abuse material (OD-75, D-03 (a)), GitHub Actions minutes once the repository is private (OD-51), legal advice, and from 1.27 a small professional penetration test of the server (OD-121), which M07 did not price and which waits until there is money for it (OD-122). It is written first among the remaining items (§8), because the entity, the store accounts and Stripe's review have lead times that others set. From 1.20 (OD-77): M07 is done and no line is approved; nothing is spent now; Railway and WordPress hosting are already available; the plan assumes Stream's Maker plan; the legal entity and the accounts that need it wait for stage 3 (§8); GitHub Actions' cost stays deferred while the repository is public |
| A05 | Launch geography/language, preference policy, moderation/support ownership and retention | P05/P07/P08 before final policy/launch | Use explicitly recorded provisional fixtures; owner resolves product/operating commitments. One person, Nathan, holds every human role (OD-23), so P07 plans moderation, escalation, child-safety duties, support and appeals for a single operator. The A05 questions go to Nathan in OD-32's form (OD-50), in three messages. He has answered the first, on launch geography and language, age assurance and the legal entity (OD-55), and the second, on the preference taxonomy, resurfacing and rematch, and the history policy (OD-60). The third, on retention and the moderation and support operators, goes to him before P07's brief. On 26 December 2026 he also set the photo limits (OD-113) and orientation's list (OD-114) |
| A06 | Paid launch and entitlement product scope | P08 | Answered by OD-69 (17 November 2026): a paid plan and no free plan; a free trial at signup with a card, charged when the trial ends unless the member cancels; free accounts only as a staff grant; the stores' billing, with a link to a purchase outside it through Stripe. The trial is two weeks, and the Stripe link is in the iPhone app and on the web only (OD-70). A founding-member offer follows the launch: a lifetime subscription for up to 1,000 members, sold through Stripe, with legal advice on its form before it is sold (OD-70, OD-71). Until the billing item's brief, purchase UI stays disabled (§7, "Billing"), and the plan's name, price and billing period are set only by Nathan |
| A07 | HDE throughput and supported recommendation granularity | P11B before release acceptance | Bounded candidate strategy; measure actual contract; band ordering if that is all permitted. Owner and date as A01 (OD-23). **The app's launch answer is band ordering** (1.21; OD-87): SV3-P ranks on Reader v2's ten category bands, one pair read per candidate, up to 100 per batch; no finer ordering is asked of HDE for launch (the HDE contract request, C15) |
| A08 | Chat provider can enforce app-owned match/block send authorization | P06 capability proof; rerun P11 | Prove SDK/permission behavior; change design/provider if bypass cannot be closed |

### Autonomy and real gates

| Action | Authority in implementation | When owner intervention is genuinely required |
|---|---|---|
| Read relevant sources/metadata, plan, create requested Drive/Notion records | Autonomous under this request | Only unresolved access or target ambiguity |
| Local app code, tests, docs, fixtures, reversible architecture details and bounded research | Autonomous after planning checkpoint | Material change to product scope or selected architecture, not each phase |
| App repository creation, branches/PRs/merges and documentation transfer | Authorized for App Builder 1 by D08; preserve the HDE boundary and required checks | Actual missing access or unresolved HDE impact; no repeated application-write approval |
| Configuration templates and isolated no-spend tests | Autonomous | Actual credentials or account-owner action if unavailable |
| Application-only Railway resource creation/configuration/deployment | Authorized by D08, including routine provisioning needed for the build | Actual access barriers or possible HDE effects; do not invent a separate provisioning-approval gate. Since OD-50, each Railway app service is a line of the costed list (A04) and is created only after Nathan approves that line |
| New third-party paid subscriptions or contractual commitments outside the authorized surfaces | Prepare concrete configuration and cost first | Specific authorization if not already granted; independent app work continues |
| HDE API access within an existing supported contract | Prepare adapter autonomously | Missing credentials or permission for live/test data; never infer write rights from read access |
| Modify HDE code, PF canon, DB schema/data, shared secrets or protected service configuration | Outside ordinary app scope | Explicit HDE-specific authority and its governing process |
| Apply application-owned production migrations/connect final app targets | Authorized by D08 at P11 after its prerequisites pass; preserve engine-owned data and resources | Unclear ownership, possible HDE effects or actual missing access; not a repeat request for app-only authority |
| Publish to stores, invite external testers, enable public traffic, send messages to people | Prepare reviewable artifacts first | Actual release/recipient authorization and necessary account-owner action |
| Delete/archive legacy repositories or retire services/data/volumes | Record a separate disposition | Explicit destructive/retirement decision after consumers and recovery are known |

A request for credentials is not a request to paste secrets into conversation. Use the platform's secure credential mechanism. A blocked external action does not block unrelated local work. Nothing in this table creates a standing requirement for the owner to approve every phase, commit or routine test.

## 11. Validation, risks and release truth

| Evidence level | Can establish | Cannot establish |
|---|---|---|
| Static review / schema validation | Contract shape, documented ownership, source/config consistency | Runtime correctness or production reachability |
| Domain/unit/fixture tests | Deterministic state logic and client behavior under declared substitutes | PG transactions, real auth persistence or provider enforcement |
| Provider sandbox / native development build | Observed SDK/platform behavior in the stated sandbox/build | Production credentials/roles, store acceptance or real-market capacity |
| Disposable/staging PostgreSQL integration | Actual migration, ORM, auth, constraints, concurrency and restore behavior in that target | Production target identity/configuration without separate verification |
| Bounded production integration | Named service/credential/contract smoke behavior at a recorded time | General availability, unlimited scale or public launch approval |

Required final acceptance covers the complete account-to-profile-to-recommendations-to-mutual-match-to-chat journey; cross-surface block/report/unmatch; media authorization; staff permissions; privacy/export/deletion; recovery and revocation; optional purchase lifecycle; real HDE provenance/failures; actual persistence/concurrency; backup restore; observability; and signed native/device quality. Record load profiles, population sizes, p95 latency/error/queue budgets and measured results in P09/P11. Do not invent user-capacity or service-level guarantees before measurement and business targets exist.

| Risk | Early mitigation | Escalation condition |
|---|---|---|
| R01 — Late persistence defects due to DB-last | Narrow ports, real schema/migration design, shared conformance suite, P11A disposable PG before production. From 1.19, the composed server and worker (SV5) and the app's real client (AC1 to AC3) come before P10, so that integration is first exercised in CI and not at P11 | Structural issue cannot be isolated; amend plan and record evidence rather than conceal delay |
| R02 — HDE contract changes or remains unfinished | Versioned adapter, honest fixture states, bounded application-owned presentation. From 1.19, HDE's canon is read against the contract request (A01-R), and HDE's work for the app is carried on the owner's track with its date (§8). From 1.20, no design decision about HDE is made now (OD-80): the app builds its side against its ports, and integration starts when Nathan starts it | Final supported contract unavailable or requires app product change |
| R03 — Shared legacy/HDE infrastructure is accidentally changed | Exact identity map, protected service/volume list, no shared credentials or blanket cleanup. From 1.20, the Railway analysis (OD-79) inventories before anything is retired, and each retirement is Nathan's decision on one component; components HDE's canon names are HDE's process (D08) | Ownership/consumer mapping ambiguous before a mutation |
| R04 — Managed chat safety bypass or unacceptable cost | Early permission proof and quote; app-owned entitlement; vendor-independent port | Direct client path can bypass block/match checks or price exceeds approved budget |
| R05 — Store/safety/operations gap | Build the store, legal and safety matrix (§7) before P06.3 and P07; native builds and named operators. With one human operator (OD-23), P07 plans capacity explicitly: what is automated, what response times one person can meet, and what must be in place before launch | Missing accountable safety operation or unresolved release-policy requirement |
| R06 — Duplicate docs and misleading progress | Single authority transfer, linked evidence, Notion live status, explicit claim levels | Plan, repository and deployed behavior disagree; stop affected work and reconcile |

No calendar delivery promise is made from the earlier research's team-based estimates. The first implementation checkpoints provide actual task throughput, access constraints and defect rates. Reforecast from completed evidence, preserve scope priorities, and distinguish hands-on effort from external waiting time.

## 12. Historical initial publication checkpoint — superseded

Current continuation is `docs/continuity/current-handoff.md`; D09 pauses feature work. The following initial P00/P01 checkpoint is preserved as history, not a current assignment.

**Completed by this planning task:** brief/source review; bounded existing-estate metadata inspection; current HDE/service and colocated Postgres identification; new Drive planning/research/canon/working structure; separate application Notion control/register; governing plan and canon index; seeded work/decision/dependency/risk records and continuity state.

**Not completed:** app repository selection/creation, reuse audit of executable behavior, development, actual infrastructure configuration, database connections, HDE live acceptance, production tests or release. Metadata shows the engine deployment reported SUCCESS, not that the engine is finished.

**Next ready action: P01.1 — bounded reuse and ownership assessment, assigned to App Builder 1.** Inspect the most relevant owned app code/configuration and record retain/configure/modify/replace/retire-later dispositions. Preserve `glow-hdengine-v2`, its current database and shared resources. Then establish the application repo, move implementation authority through the recorded handoff, and continue into contracts and fixture-backed development. App Builder 1 proceeds under D08 without a new blanket plan-approval request and reports evidence and progress to App Planner 1. The original planning-only checkpoint is complete; this document update prepares the authorized new implementation session and does not claim that it has already run.

### Source and evidence ledger

- [Owner implementation brief](../planning/sources/2026-09-23-original-brief.md): primary sequencing, documentation, autonomy and planning-only instructions. Owner's 23 September clarification adds optional reuse of GitHub/Railway structures and priority preservation of HDE/database.
- [Glow mobile dating implementation research](../planning/sources/2026-09-23-original-research.md): dated comparison, product requirements and linked official/source-code evidence. Its whole-build HDE-completion dependency is superseded by this plan; historical cost/version observations are rechecked when used.
- Supplied **Reference — Glow Development Philosophy** and **Reference — Technical Writing Best Practices**: documentation/engineering discipline, not imported HDE process authority.
- Supplied **Canon — HDE CLI/API/Vendor Reference**, architecture/infrastructure sources, and [HDE HTTP reader source at inspected commit](https://github.com/amthorn78/glow-hdengine-v2/blob/a63bf801665fbc19839fc013fcdb05386a1b0d09/adapter/http_reader.py): bounded engine integration evidence. This plan is not an audit of every attached HDE PF document.
- GitHub owner repository search and Railway projects/services/config/deployment reads on 23 September 2026: identities in section 3. Config-variable values and live SQL were not read.
- [Expo project setup](https://docs.expo.dev/get-started/create-a-project/), [django-allauth headless](https://docs.allauth.org/en/latest/headless/index.html), [Stream before-message-send behavior](https://getstream.io/chat/docs/node/before-message-send-webhook/): official component references checked during planning. Revalidate the exact selected release behavior in implementation.
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [Google Play policy center](https://play.google.com/about/developer-content-policy/), [Railway documentation](https://docs.railway.com/), [Cloudflare Images](https://developers.cloudflare.com/images/), [RevenueCat documentation](https://www.revenuecat.com/docs/): authoritative recheck destinations; current policy/build/plan applicability is established in the owning implementation phase, not assumed from this static plan.

**Revision history:** 1.0 — initial governing plan; records the database-last requirement, unfinished HDE boundary, optional legacy reuse, protected engine/database, separate canon and lightweight operational model. Subsequent changes record reason, affected tasks, source/contract impact and authority in the current canonical home.

1.1 — records owner authorization D08, App Planner 1/App Builder 1 roles, effect-based HDE protection and progress-reporting responsibility; removes redundant application-only write/provisioning/production-connection permission gates while retaining phase prerequisites and the protected-engine exception.


1.2 — P01.2 publishes the plan into the established private application repository. The initial 1.1 baseline is preserved; the repository authority note distinguishes historical planning statements from current execution state.

1.3 — records Nathan’s same-Railway-project correction and newer same-logical-database/clean-app-data direction from Implementation Control; replaces separate-project/database defaults with app schema/role ownership pending A02 audit. Records the separately scoped AP1-DBA-001 read-only exception. D08 protected-resource effects and P11 runtime/migration sequencing remain unchanged.

1.4 — records D09, repository-only Markdown authority and Claude manager transition; incorporates completed dated database audit without authorizing integration.

1.5 — records Nathan's manual-relay operating process in D09 (24 September 2026, M02). No product scope, phase acceptance, D08 authority or HDE boundary changes.

1.6 — records in the current-direction line that the documentation migration (M01) and the Claude Code setup (M02) are complete. The feature pause continues until Nathan resumes it, and the next step is a proposal on whether to resume P06.1 (25 September 2026). No product scope, phase acceptance, D08 authority or HDE boundary changes.

1.7 — records Nathan's direction of 25 September 2026 resuming P06.1 ("resume P06.1"); other feature work stays paused. No product scope, phase acceptance, D08 authority or HDE boundary changes.

1.8 — records two directions of Nathan's on 25 September 2026: his S15 decision and principle (section 7), and the Dev Manager (D10), with the matching exception in D09. No product scope, phase acceptance, D08 authority or HDE boundary changes.

1.9 — after the Dev Manager's DM-01, DM-02 and DM-03 reviews (25 September 2026):

- Section 7 opens with Nathan's presentation principle as a product-wide rule, with its scope, its reach to server and operator consumers, and proposed carve-outs awaiting his confirmation. Until he confirms, no session hides a legally required disclosure or treats a mandated system screen as a defect (DM-03 G3). The chat display rule moves to ADR 0003.
- The header no longer restates status. It points to the new owner-direction register and to the current handoff.
- The execution model names App Planner 1 and App Builder 1 as historical roles (DM-03 E4).

No product scope, phase acceptance, D08 authority or HDE boundary changes.

1.10 — records Nathan's answers of 25 September 2026 to the Dev Manager's questions, and his Notion direction:

- Section 7's presentation exceptions are confirmed: narrow, explicit and exhaustive (OD-16).
- Section 6 adds the approved early disposable-PostgreSQL proof, P06.DB, before P06.2 (OD-17). Section 8 places it after P06.1.
- Section 4, §6, P11A, P11C and A02 describe the app's own logical database on HDE's PostgreSQL service, which supersedes the same-logical-database preference (OD-18, ADR 0004).
- Section 1 and section 4 give WordPress the public sales landing page and the staff interfaces, through scoped Django APIs only (OD-19).
- A01, A04, A05, A07 and R05 record that Nathan holds every human role, the HDE contract route and the Stream Maker application (OD-22, OD-23).
- Section 2 and D04 record that Notion carries a matching copy of the operational guidance, and that the repository wins on any difference (OD-26, OD-27).

The product scope changes only by the landing page. No phase acceptance, D08 authority or HDE boundary changes.

1.11 — after the Dev Manager's DM-07 read (29 September 2026):

- Section 7 no longer calls the chat display rule conditional on the S15 review: the I1 review confirmed S15 live on 25 September 2026 (DM-07 finding 1.2).
- Section 4's Operations row says WordPress never reads or writes app or HDE tables (OD-19; DM-07 finding 1.2).

No product scope, phase acceptance, D08 authority or HDE boundary changes.

1.12 — records Nathan's D8 decision of 24 October 2026 (OD-45), after the Dev Manager's DM-22 read:

- Section 4's Chat row: Stream Chat behind Glow's server only; Glow's API serves history and new messages; the app holds no provider credential, SDK or connection; the provider's configuration has a required drift check (DM-22 11.1).
- Under OD-45, P06's "token lifecycle", and its validation's "direct SDK send restrictions" and "stale tokens", no longer apply to the app. The server's dormant token code stays until a later cleanup (DM-22 11.2).

No phase acceptance, D08 authority or HDE boundary changes.

1.13 — after the M05 whole-project review (OD-48) and the Dev Manager's DM-31 read (26 October 2026):

- D05, D08 and D10 are brought up to date: the single session is superseded by D09 and D10, D08's named sessions are historical (OD-01), and the outgoing Dev Manager creates its successor (OD-35) (M05 finding 4; DM-31 3.2).
- §2 names `proofs/`. §7's chat testing line and P06's development and validation lines say that under OD-45 the app holds no provider token (M05 finding 4).
- **Phase acceptance changes** (M05 finding 5; DM-31 3.1 and 3.2): P06's completion names the evidence that proves its safety path, with the limits those records state; P06.3 gains acceptance of its own; P07's completion names its tests against a disposable WordPress.

Affected tasks: P06, P06.3 and P07. No D08 authority, source or contract, or HDE boundary changes. The texts for the server slices, the requirements matrix, the costed list and A05's questions (M05's P-1, P-2, P-3 and P-6) wait on Nathan's decisions, each in a later revision.

1.14 — records Nathan's decisions N5 and N1 of 26 October 2026 (OD-49), with the texts the Dev Manager found fit to put to him (DM-31 3.2):

- §8 gains the server slices SV1 to SV4, built before P10 on disposable PostgreSQL in CI, and §6 names them as its plan amendment (M05's P-1; finding 1; N1).
- §7's requirements matrix is prepared before P06.3's and P07's briefs, for the launch countries or the candidate list under comparison, and R05's mitigation says so (M05's P-2; finding 2; N3, folded into N5's order).

Affected tasks: the new slices SV1 to SV4, P06.3, P07, P09.3 and P10, whose inputs now include the slices. No D08 authority, source or contract, or HDE boundary changes. The texts for the costed list and A05's questions (M05's P-3 and P-6) wait on Nathan's N2 and N4.

1.15 — records Nathan's decisions N4 and N2 of 26 October 2026 (OD-50), with the texts the Dev Manager found fit to put to him (DM-31 3.2):

- A04: before P09 and P11B the manager keeps a costed list of completion's accounts and services, and Nathan approves each line when its phase needs it; no account is created and nothing is spent before then. Nathan reports the Stream Maker application's status when it changes; the dated clause is in the register, OD-22 (M05's P-3, with DM-31's change; finding 3; N2).
- A05: the open A05 questions go to Nathan in OD-32's form before P07's brief (M05's P-6; finding 6; N4). The matrix (§7) compares the candidate list he chose, recorded in OD-50.

Affected tasks: P07, P08, P09 and P11B. No phase acceptance, D08 authority, source or contract, or HDE boundary changes.

1.16 — records Nathan's decision S5 of 26 October 2026 (OD-53; M05's proposal S5, with DM-31's view):

- §2 and D04: Notion carries a summary of the operational guidance, with links into the repository at the commit it names, and a matching copy of the owner-direction register, in place of a full copy of the guidance (OD-26 as amended by OD-53). The repository still wins on any difference (OD-27).

Affected tasks: none. No phase acceptance, D08 authority, source or contract, or HDE boundary changes.

1.17 — after P09.3a's requirements matrix and the Dev Manager's DM-37 read (1 November 2026):

- §7, "Mobile/store readiness", gains a release gate, in DM-37 2.7's words: a request to publish to the stores, invite external testers or enable public traffic lists each matrix row that would then bind in the launch countries, with its state, and a row not met is a named launch dependency for Nathan to decide.

Affected tasks: P09, P12 and any release request. No phase acceptance, D08 authority, source or contract, or HDE boundary changes.

1.18 — records Nathan's decision on a paid launch (OD-69, 17 November 2026), in the Dev Manager's words (DM-85):

- A06's row names his answer: a paid plan and no free plan, a free trial at signup with a card, free accounts only as a staff grant, and the stores' billing with a Stripe link beside it.
- §7's "Billing" paragraph says that entitlements stay behind the port and purchase UI stays disabled until the billing item's brief, which follows the card-check decision (A05-V2) and revises that paragraph and §4's Billing row.

Affected tasks: P08 (P08.3). No phase acceptance, D08 authority, source or contract, or HDE boundary changes.

1.19 — after the M09 independent project status review (OD-72), under two directions Nathan gave in that review's session on 18 November 2026: *"When complete, I authorize you to update the implementation plan in Notion and pfcanon to ensure the most efficient, thorough, and effective path to completion."* and *"you can add to the plan that all HDE docs and initial UI/UX design system is available in glow-docs, which will be attached to all sessions going forward"*. The review session wrote this revision on its own branch, as its own commit. It takes effect when the manager integrates that branch, after the Dev Manager's read. Its basis is the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md).

- §2: the application repository's row says it is public for now (OD-51). A new row names `amthorn78/glow-docs` as the read-only home of HDE's canon and of the brand's design system, attached to every session.
- §5: a new paragraph records what a first, partial read of HDE's canon found, and that research item A01-R reads the whole.
- §8, "Server slices", is rewritten. SV4 has two stages and carries what the records had sent to it, with P06.2-T folded in. SV5, the composed server and the worker, and SV2-L, the limits of OD-64, are new. P07's and P08's server parts are built as sealed slices.
- §8 gains five paragraphs: the app's real client (AC1 to AC3), the provider adapters, the design system, the owner's track, and the order of the remaining work.
- P07 and P08 each gain a "Sequence and scope" line. P09's Documentation takes the threat model, the SBOM and the chat failure runbook that P02, §4 and P06 owed, and AC3 takes the ranking and provenance ADR that P05 owed.
- **Phase acceptance changes:** P09's Completion and P10's Validation and Completion are reworded so that a session can check them (M05 finding 5, the part revision 1.13 left). P10's journey now runs on the composed server with the app's real client, not on fixtures alone.
- §10: A01, A04, A05 and A06 are brought up to Nathan's later directions (OD-55, OD-60, OD-61, OD-69 to OD-71) and name A01-R and M07. The autonomy table's Railway row names the approval of each line that OD-50 requires.
- §11: R01 and R02 name the new mitigations.

Not changed, and left to Nathan or to a named item: §7's "Media" paragraph, which needs no change, since it already requires moderation before publication and Nathan's answer to D-03 (OD-75, 19 November 2026) puts the automated photo check on at launch, with hash matching for known child sexual abuse material; and §7's "Billing" paragraph with §4's Billing row, which the billing item's brief revises (DM-85). No owner direction, process rule or PF02 rule is changed.

Affected tasks: M07, SV4, P06.2-T, P07, P08, P09, P10 and P11; new items A01-R, SV5, SV2-L and AC1 to AC3. Phase acceptance changes for P09 and P10, as stated above. No D08 authority, source or contract, or HDE boundary changes.

1.20 — the plan reordered around the MVP prototype, after Nathan's directions of 19 November 2026: *"I don't want to incur any costs right now. We have railway, and wordpress hosting available. We will proceed assuming we will have a stream maker account. githhub actions on public repos are deferred. legal entity creation is deferred. Technical buildout is priority. MVP prototype is prioeirt"* (OD-77); *"I mean actual working app components, database, server, code, HDE complete and integrated. until then the entity and such does not matter."* (OD-78); *"it will use the existing database. it doesn't have much in it. Also the existing railway components will need to be analyzed and retired."* (OD-79); and *"at this time, you may not make any design decisions about the HDE. A later integration process will handle that. We want to do as much pre-integration work as possible."* (OD-80). Written by App Manager 12, for the Dev Manager's read before the pull request that carries it merges (DM-95).

- §8: "The owner's track" and "Order of the remaining work" (1.19) give way to "The prototype first", in three stages: the pre-integration build (stage 1, now), integration (stage 2, a later process Nathan starts, its design set then) and business set-up and release (stage 3). Stage 1 brings forward P07.2, P07.3, P08.1, P08.2 and P09.1, which need neither HDE nor an account. The sign-up refusal of an unknown birth time that A01-R asked for is already SV2's D8 (OD-61); the port's own type waits for integration (OD-80). "Provider adapters" says the free services' adapters come with stage 2 and the others with stage 3.
- P07, P08, P09, P10 and P11 each gain a "Sequence" line placing their items in those stages.
- §10: A01 records that no design decision about HDE is made now (OD-80); A02, that the app uses the existing service (OD-79); A04, that no line is approved and nothing is spent (OD-77).
- §11: R02 and R03 name the new mitigations.

**No phase's acceptance changes.** The order changes: P07.1, P08.3, P09.2, P09.3, P10, P11C and P12 now follow the prototype, and P07.2, P07.3, P08.1, P08.2 and P09.1 come before integration. Affected tasks: SV2-L, P07, P08, P09, P10, P11, A01, A02 and A04; the owner's track. No D08 authority, source or contract, or HDE boundary changes; no HDE design is decided.

1.21 — Magic-10 discovery preferences become a work item, SV3-P, after Nathan's directions of 13 December 2026, given in an HDE-side session and relayed in its handoff: *"band-level first, percentile scale, go with your recommendations"*; and, in App Manager 14's session, on where it falls: *"just integrate it into the plan in a logical order"* (OD-87). Written by App Manager 14, for the Dev Manager's read before the pull request that carries it merges.

- §8, "Server slices": SV3-P is described. "The app's real client": AC3 builds SV3-P's preference screen, and its ranking ADR records SV3-P's ranking. "The prototype first": SV3-P joins stage 1 after SV2-L and before AC1 to AC3. The reason for that place: the slice extends SV3's discovery and needs no item after it, AC3's screens and ranking ADR should be built on the final rank key, and a slice after SV5 joins the composed server as SV2-L does.
- §10: A07 records the app's launch answer, band ordering on the ten bands.

**No phase's acceptance changes.** No D08 authority, source or contract, or HDE boundary changes; no HDE design is decided (OD-80). HDE's canon still places preference ranking in its sampler and ranker (HDE's PF01 and PF14 §0.3 and §11); with band-level ranking owned by the app, that wording is HDE's to route in its own process, which the app does not do. Affected tasks: SV3-P (new), AC3 and A07.

1.22 — the worker without a broker, in the Dev Manager's words (DM-107, on SV5's brief; 22 December 2026).

- §4: the Jobs row names the outbox in the app's own PostgreSQL and one worker process, in place of Celery and Redis. What the row asked for stays: a transactional outbox, bounded retries, deduplication and dead letters. The slices built them in PostgreSQL, so Celery would have added only a scheduler and a wake-up, and Redis a second service to run, secure and pay for.
- P03's "Railway API/worker/Redis topology" stays as the record of what was prepared. No Redis is provisioned for the app.

**No phase's acceptance changes.** The Dev Manager read this as a reversible architecture detail under §10, not a material change to the selected architecture, and told Nathan. No product scope, cost, D08 authority, source or contract, or HDE boundary changes. Affected tasks: SV5 and P11.

1.23 — the zero rule in SV3-P, after Nathan's direction of 24 December 2026: *"Yes a weight of zero in the highest prioritized category hides people"*, both ways (OD-102). Written by App Manager 16, for the Dev Manager's read (DM-122) before the pull request that carries it merges.

- §8, "Server slices", SV3-P: a member picks a number one category. An importance of 0 keeps a category out of the fit, as before, and now also hides from each other the member who set it and the people whose number one it is. The sentence that made leaving people out a separate control goes. The slice changes the eligibility rule as well as the rank key.

**No phase's acceptance changes.** No D08 authority, source or contract, or HDE boundary changes: HDE's canon leaves the meaning of 0 in member discovery to the app. Affected tasks: SV3-P and AC3.

1.24 — the limit on birth details gets its place, after two directions Nathan gave on 25 December 2026: OD-103, and then, in Dev Manager 10's session, *"go with your recommendation, build it before the birth-details screen"* (OD-105). In the Dev Manager's words (DM-123).

- §8, "Server slices": the limit is described. "The prototype first", stage 1: it comes before AC2, so that AC2's birth form is built on the server's final rule. What depends on HDE stays with the integration (OD-104).

**No phase's acceptance changes.** No D08 authority, source or contract, or HDE boundary changes; no HDE design is decided (OD-80). Affected tasks: the limit on birth details (new) and AC2.

1.25 — what Glow is, and its sign-up, after Nathan's directions of 26 December 2026 in Dev Manager 10's session: *"I am very adamant on the intention of Glow being not just a dating app, but a connection system."* (OD-115); and *"approve all"*, to the Dev Manager's draft of the presets and its four recommendations on sign-up (OD-114). In the Dev Manager's words.

- §1: Glow is a connection system, with four kinds of connection in one app and one interface. Local networking and meetup events are named as a later use.
- §8: SV2-S, sign-up's server part, is new and comes before AC2. AC2 and AC3 name what the two directions add to them. P07.4, the live selfie at launch (OD-113), joins stage 3.
- §10: D11 records what Glow is. A05 names the photo limits and orientation's list as answered.

**The product's scope changes, by Nathan's direction. No phase's acceptance changes.** No D08 authority, source or contract, or HDE boundary changes. The presets are the app's own: HDE's canon uses the same word for a scoring profile inside the engine, and nothing here touches that. Affected tasks: SV2-S and P07.4 (new), AC2, AC3, P07.1, P08 and P09.

1.26 — the app moves to Python 3.14, after Nathan's direction of 26 December 2026 in Dev Manager 10's session: *"Move after SV2-S"* (OD-118). In the Dev Manager's words.

- §8, "The prototype first", stage 1: M10 is new, and comes between SV2-S and AC2-A's session. It changes the interpreter of the app's server, its checks and its work environments, and moves no package to another version.

**No phase's acceptance changes.** No product scope, cost, D08 authority, source or contract, or HDE boundary changes: HDE moves by its own process, and the two programs need not run the same version. Affected tasks: M10 (new) and AC2.

1.27 — security testing gets its place, after Nathan's direction of 30 December 2026 in App Manager 20's session: *"We need to add some real exploit testing to our process before launch. This needs to be in the plan."* (OD-121). Its last part was to be a professional penetration test. He answered to its price, the same day: *"I'm certainly not going to be able to afford $18,000 to $25,000, so we need to figure out some sort of alternative to that for now."* (OD-122). He then applied to one vendor's program for verified security work, and asked for *"as secure as inhumanly possible"*, by best effort (OD-123). Written by App Manager 20, and approved in DM-144 with words that are in it.

- §8, "The prototype first": M12, automated security scans in CI, comes right after AC2; P09.4a, exploit testing of the composed server, right after P09.1; P09.4b in stage 2; and P09.4c, independent testing before launch, in stage 3. M11 gets its place too, in the Dev Manager's words (DM-134, BU3).
- P09: "Security testing" describes the four parts and their rules, and two things that run all along: each review attacks too, and the accounts that can reach Glow. P12: P09.4c is part of what has to be there, and a professional's test is not. §10: A04's list gains that one, for later.

**The acceptance of P09 and P12 changes, by Nathan's direction:** neither is complete with a critical or high finding open. No cost comes before launch. No product scope, D08 authority, source or contract, or HDE boundary changes: HDE is never a target. Affected tasks: M12 and P09.4 (new), M11, P09, P12 and A04.

1.28 — known flaws of the engine and of the app reach Nathan in one place, after his directions of 1 January 2027: *"I also think we should expand all of this to the glow-dating-app repo."* (OD-128); *"I want to make sure that security alerts are set up in the same way. And that they are unified. I don't want silos in my apps."* (OD-129); and that Sentinels cover the whole of Glow (OD-130). Written by App Manager 21, and approved in DM-158 with words that are in it. Nathan then chose the way of M13, and the two rules (OD-131).

- §8, "The prototype first", stage 1: M13, security alerts unified with the engine's, is new, and comes right after AC3 and before M11.
- P09, "Security testing": a third thing runs all along. It says what M13 does, what Nathan has decided for it, and what SENTINEL-1 is for.
- §2 and D09: one narrow exception to the rule that no outside workflow governs here, for Sentinels alone.

**No phase's acceptance changes,** and no cost comes with it. No product scope, D08 authority, source or contract, or HDE boundary changes: the engine, its alerts and the GitHub App that writes them change only by HDE's own process. Affected tasks: M13 (new), M11 and P09.1.
