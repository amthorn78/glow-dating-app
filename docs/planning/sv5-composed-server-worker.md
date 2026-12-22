# SV5 — The composed server and the worker, proven on disposable PostgreSQL

- **Work ID:** SV5 (PF01 §8, "Server slices" and "The prototype first", stage 1; the M09 record, section 4.3, item 3).
- **Status: brief, revision 1, 22 December 2026, by App Manager 15,** for Dev Manager 8's first read (D-07) as DM-107. No prompt is written before its answer.
- **Owner:** Nathan Amthor, by the order he resumed (OD-49) and PF01 1.20's stage 1 (OD-78, OD-80). **Manager:** App Manager 15. **Sessions:** three (D1), each started by Nathan in `Glow App - No Stream`: no Stream call, no provider, no credential.
- **Starting point:** `main` at `e727da9` (PR64). Each prompt names its exact commit. Every line cited below was read there.
- **Evidence home:** `docs/testing/evidence/<date>-sv5-composed-server-worker.md`, written by the sessions.

## Why

- **M09's item 3:** *"One settings module and URL file that serve every slice together under the real configuration loader, with a PostgreSQL driver in the API's own locks; a worker that consumes every event type; a refusal in every sample adapter outside development and test (C-04); a full journey from sign-up to a sent message, through HTTP, on the throwaway database in CI. The container image and the three served routes stay as they are until P11"*. Size L. Its external gate: none.
- **Today nothing composes the slices.** SV1 to SV4 are each proven under a test settings module of the proof's own (`identity_settings.py`, `profile_settings.py`, `discovery_settings.py`, `chat_settings.py`), which never imports the API's settings. `glow_api.settings` has the dummy database, and its loader refuses every connection name.
- **No worker exists.** Two deliverers and one sweep command run only inside the proof. Thirty-eight event types are written: 14 of `glow-chat-1`, 22 of `glow-profiles-1` and 2 of `glow-notifications-1`. Ten have a consumer.
- **The app's real client waits on it:** after SV5 come SV2-L and SV3-P, which join the composed server, and then AC1 to AC3, which are built against it (PF01 §8).
- **What binds it:** OD-77 (no cost), OD-80 (no HDE design decision), OD-45 (every message goes through Glow's server), OD-68 and OD-75 (the photo check's toggle), D08 (HDE's boundary).

## Outcome

1. **One composed server** (session A): one settings module and one URL file, under a real loader that reads its configuration and its secrets and chooses its adapters.
2. **No sample adapter can run outside development and test** (A; C-04), by one environment source that no settings module sets.
3. **The notification sweep costs no token on a dropped connection** (session B; DM-106's precondition), and stored keys and settled events are cleaned up.
4. **One worker** (session C) that gives every event type exactly one consumer and runs the sweeps on a schedule.
5. **The journey,** sign-up to a sent, delivered and notified message, over HTTP on a disposable database in CI, with the worker running.

## Design

### D1 — Scope, sessions and seal

- **Three sessions, each verified, reviewed and merged on its own** (recommended):
  - **A, the composed server:** D2 to D8, and D14's journey up to a match;
  - **B, the safe sweeps:** D9 and D10;
  - **C, the worker:** D11 to D13, and D14's whole journey.
- **Why three:** A changes who may start and with what secrets. B changes token custody. C changes when every provider call is made. Each is its own security boundary and its own threat model. **The alternative** is two (A; B with C), with one large review of custody and concurrency together.
- **Sealed.** The composed server lives in a new package, `services/api/glow_server/`. The image copies only `glow_api` and `glow_domain` (`Dockerfile`), and `glow_api.runtime` refuses any settings module but `glow_api.settings` (`runtime.py`, `runtime_command`). Neither changes, nor do the three served routes. An offline test pins both facts.
- **Not in SV5:** any deployment, live provider, HDE call or real secret; a staff route (P07); the served runtime's change (stage 2); chat's reconciliation with a real provider (P11's entry); the media ports' calls moved out of their transactions (P11's item 4, with the R2 adapter); abandoned uploads (below, D10).

### D2 — A: one settings module and one URL file

- `glow_server/settings.py` takes SV1's fragment and SV2's to SV4's (`glow_identity.conf`, `glow_profiles.conf`, `glow_discovery.conf`, `glow_notifications.conf`), the telemetry middleware and logging, the loader's database, secrets and adapters, and `ATOMIC_REQUESTS` off.
- `glow_server/urls.py` serves SV1's identity routes, SV2's member routes, SV3's page and action routes, SV4's chat and F12 routes, and the health routes. No staff route, and not the development recommendations.
- **The proof wraps it, thinly:** its composed settings import `glow_server.settings` whole and add only the proof's app, whose `dbshell` refuses. A test pins the difference. The four slices' own suites and settings stay as they are.
- **Readiness** answers 200 only when the database is reachable, is the app's own (D5) and has every migration applied; otherwise 503, with no detail. The served runtime's readiness stays 503.
- **Telemetry's route names** are a closed map of three paths (`glow_api/telemetry.py`). The composed server's come from the URL names, so a path parameter is never logged.

### D3 — A: the loader

- **`glow_server` gets its own loader** beside `load_configuration`, which does not change and still refuses every connection name. It reuses `validate_profile`'s parsing and its fixed, value-free errors.
- **It starts in `development` and `test` only.** `staging` and `production` are refused with `runtime_activation_unavailable`, as today; stage 2 opens them.
- **It accepts,** and the served runtime still refuses, `GLOW_PERSISTENCE_ADAPTER=postgresql` with new, non-secret names for the database's host, port, name, user, TLS mode and identity (D5), and the worker's role. A connection URL, a libpq name and every inherited name (`FORBIDDEN_CONNECTION_NAMES`, `FORBIDDEN_INHERITED_NAMES` and their prefixes) are still refused by presence.
- **Secrets come from files** (recommended): one file per slot in the directory a new name, `GLOW_SECRETS_DIR`, points to, each readable only by its user. A slot set as an environment variable is still refused by presence. That is the proof's own pattern, and it keeps every value out of the process environment. The source is a small port, so stage 2 can add another if Railway needs it. **The alternative:** read the slots from the environment now.
- **The slots:** `GLOW_DJANGO_SECRET_KEY`, `GLOW_DATABASE_RUNTIME_SECRET` and a new one, `GLOW_JWT_SIGNING_KEY`. M09's R-20 asked for two new slots; the identity settings' key is Django's `SECRET_KEY`, so it is the existing slot. It also keys the stored request digests, discovery's cursors and allauth's encrypted token `sid`, so changing it invalidates each; the configuration guide says so.
- **Adapters are chosen here, by feature** (`FEATURE_ADAPTERS`): in development and test each feature names its fixture; a planned live adapter is refused as unimplemented; a feature with none is off, and what needs it refuses with `provider_unavailable`. The factories the slices read today (`GLOW_CHAT_TEXT_READER`, `GLOW_NOTIFICATIONS_TOKEN_STORE`, `GLOW_NOTIFICATIONS_PUSH_TRANSPORT`, `GLOW_DISCOVERY_COMPATIBILITY_FIXTURE`) are filled from this one table.
- **Asked:** files or environment variables; the feature table.

### D4 — A: every sample adapter refuses outside development and test (C-04)

- **One source:** `glow_domain` gains a function that reads `GLOW_ENV` from the process environment itself, never from a setting, and raises unless it is `development` or `test`. A missing name refuses.
- **Every sample adapter calls it when it is made:** the mail backend, the five media fixtures, the identity check, the compatibility provider, the chat provider, the token store and the push transport. The compatibility provider, the chat provider, the token store and the push transport check a value that their caller or a settings module passes in (`glow_discovery/policy.py`, lines 137 to 145; `glow_domain/provider_fixtures.py`, line 40); the mail backend, the media fixtures and the identity check have no check.
- **No default to a sample.** `glow_profiles.media` falls back to `media_fixtures.default_ports()` (line 95), and `glow_identity.conf` names the fixture mail backend and a local-memory cache. The media ports come from the loader like the others, with no fallback; the fragment's mail and cache defaults call the same guard.
- **The earlier suites** run in processes with no `GLOW_ENV`, so each proof job's step gains `GLOW_ENV=test`: a workflow change. Session A's prompt lists every process and test this touches (PF02-R25).
- **A test finds every `Fixture` class** of `services/api` reachable from a composed route or the worker, and shows each refuses.

### D5 — A: the app connects only to its own database

- **Why.** Stage 2 puts the app's database on HDE's PostgreSQL service (ADR 0004). A wrong name in the configuration would then reach HDE's database, protected only by the role's lack of grants.
- **The check is on the protected thing itself** (PF02-R15): on every new connection, before any other statement, the server reads the database's own comment and closes the connection unless it equals the configured identity. The proof's marker does this today (`marker.py`, `verify_new_connection`); the composed server takes the same rule into `glow_server`, and the run's marker is its identity in CI.
- ADR 0004 gains one line: P11 sets the app database's comment when it creates it.
- **Asked:** the check in the server, beside the roles.

### D6 — A: dependencies

- **A third lock,** `requirements-server.in` and `.lock`: the runtime lock's packages with django-allauth, PyJWT and psycopg, each at the version and hashes the API's development lock or the proof already pins (psycopg 3.3.6 with its binary extra). No new package enters the repository.
- **Why not the runtime lock:** the image installs it, and the image does not change until P11. **Why not the development lock:** the composed server's process would never be shown to run without the development tools.
- The Stream SDK stays in the development scope until its client is wired.
- **Asked:** a third lock, or the development lock.

### D7 — A: the shared cache (C-13)

- allauth's sign-in limits live in one process's memory today (`glow_identity/conf.py`), so each server process has its own count, and a restart clears it.
- **Recommended: Django's database cache,** one app-owned table made by a reviewed migration, held equal to what Django's own `createcachetable` would make. It needs no new service, which suits OD-77 and D11's answer on Redis.
- **Its limit,** for the session to read in allauth's source and state: whether two requests at once can both pass one limit's last slot.
- **The alternative:** Redis, when a broker exists.

### D8 — A: SV1's loose ends (H-10)

Three identity cases, each stating what is true today: the reset code's own limits (three attempts, 180 seconds); which refusal a suspended member's sign-in gets, and that it tells nothing an unknown address does not; and the 10-second window in which a taken address can be told from a free one, as a recorded limit with its size shown. `mail_forbidden_found`'s docstring and its exactness test go with them (DM-50). A case that finds a defect stops for the Dev Manager.

### D9 — B: the notification sweep keeps every reference in a row (DM-106, AS2)

- **Form (i), the re-keyed row** (recommended, as the Dev Manager does). For each pending discard older than the bound:
  1. in one committed statement, the row's primary key is changed; if no row changed, a save or another discard took it, and the sweep stops;
  2. the registrations are read; if one holds the reference, the row is deleted and nothing is discarded;
  3. otherwise the store discards the reference, and then the row is deleted.
- **Why it holds.** A command saves its reference only by deleting the row by the key it wrote (`persistence.py`, `_consume_handle`), so after step 1 it is refused, as after today's delete. The reference is never in no row, so there is no rewrite to fail. A failure at any step leaves the row for the next run, and a second discard changes nothing (`TokenStore`'s port).
- **What goes:** `_again`, `_after_failed_delete`, `_duplicate`, the counts `rewritten`, `lost`, `discards_failed` and `discards_left` as they stand, B2-C1's two failed-delete cases, and the sweep's own custody exception in its six homes (AS2 lists them). The new counts say only what the sweep knows; an unknown outcome is counted as unknown.
- **Its cost, stated:** in B1C1R-4's state, the holder's own revoke is refused until the row's deletion, a moment later than today.
- **One question for the session:** a run that stops between steps 1 and 3 leaves a row whose `created_at` is old, so the next run takes it again. That is right, and a case shows it.
- **Asked:** form (i).

### D10 — B: connections, timeouts and the other sweeps

- **The connection rule** (AS2): Django replaces a dead connection only when a rollback fails or at a request's start and end. One helper gives each pass, and each step after a provider call, a usable connection by asking the connection itself (`is_usable()`). The worker (C) calls it for every consumer.
- **Timeouts** (N1): a lock timeout, a statement timeout and an idle-in-transaction timeout for the server and the worker, set on each connection, with TCP keepalives. **Provisional:** 5 seconds, 15 seconds and 30 seconds. They must stay above the longest wait a reviewed case relies on, and session B's sweep of the suites says so.
- **Cases on the database,** under the worker's own connection settings: a connection really dropped before the read of the registrations; one dropped during a store call that fails; a half-open connection ended by the timeout.
- **Expired request keys:** `IdempotencyRecord` rows past `expires_at` are removed, 500 per run. Today one goes only when its key is used again (`idempotency.py`, `decide`).
- **Settled events:** `delivered` outbox rows are removed 30 days after they settled (provisional; A05), with **two exceptions that are not optional:**
  - **`message_submitted` is never removed.** Chat's history, list and unread count take each message's order and time from that event's `delivered_at`, `available_at` and `sequence` (`glow_chat/reads.py`, lines 146, 325 and 453 to 555; `route_reads.py`, line 68). Removing one would drop the message from history;
  - **`dead_letter` is never removed:** reconciliation reads it (the P11 plan).
  - A notification event goes with its ledger rows, on the same 30 days: the ledger's foreign key cascades.
- **Abandoned uploads stay with the R2 adapter's item** (recommended; M09's C-11 is routed there, and H-11 named SV5). F05's registry has no system transition for an expired grant, so this would change `main`'s contract, and what a late upload means is the store's to settle. Until then a member can remove an unused upload themselves (`("remove", UPLOAD_PENDING)`).
- **Asked:** the exceptions; the numbers; the uploads' home.

### D11 — C: the worker, without a broker

- **One process, one loop over the outbox in PostgreSQL** (recommended): a management command of `glow_server`, started with the worker's role. The queue, the leases, the attempts and the receipts already exist and are proven there.
- **This departs from PF01 §4's Jobs row,** "Celery/Redis with transactional outbox and bounded retries", and from the validator, which requires Redis for a worker (`worker_broker_required`). Celery would add only a scheduler and a wake-up, with a second service to run, secure and pay for. **The alternative:** Celery and Redis now, proven on a disposable Redis in CI.
- **Whose decision:** PF01 §10's table reserves *"Material change to product scope or selected architecture"* to Nathan. **Asked:** whether this is one. If it is, it goes to him in OD-32's form before session C, and A and B do not wait for it.
- **One worker at a time.** Chat's deliverer assumes a single deliverer (`delivery.py`, its docstring), and order depends on it. The worker holds a PostgreSQL advisory lock on its connection and confirms it before each pass. A second worker waits. **The limit:** a connection lost in mid-pass frees the lock while a call is in flight; the event's own lease then keeps a second worker off that event, and the case is recorded.
- **Each lane fails alone.** An unexpected error in one lane is logged as a fixed code, and the others run.
- **Stopping:** on SIGTERM the worker finishes the step in hand and exits; a kill leaves a lease that runs out.

### D12 — C: every event type has one owner

A registry names one owner for each of the 38 types, and an offline test fails when a slice writes a type the registry does not have, or two owners claim one.

| Types | Owner |
|---|---|
| `glow-chat-1`: the six of `events.DELIVERED` | chat's deliverer |
| `glow-chat-1`: `session_revoked`, `session_expired`; `glow-notifications-1`: both | the notification deliverer (AM11) |
| `glow-profiles-1`: `media_uploaded` | F05's `review` |
| `media_in_review` | F05's `run_check` |
| `media_removal_requested` | `request_purge` |
| `policy_published`, for the photo check's toggle | the recheck (`awaiting_recheck`, paged, then `recheck`) |
| The other 18 of `glow-profiles-1` and 6 of `glow-chat-1` | **settled with no effect** |

- **Settled with no effect** (recommended): the worker marks them `delivered`, so the queue drains and D10 can remove them. Their comments call them events "for SV3's invalidation", but SV3 reads the eligibility versions, not the events; session C confirms that by search and corrects the comments. **The alternative,** to stop writing them, changes reviewed writers.
- **A media step can end without finishing:** the check answers `undecided`, a hold stops a purge, or the store is unavailable. So a sweep also finds photos by state (`quarantined`, `review_pending` with no staff restriction, `removal_pending` with no purge asked for) older than a bound, and runs the same step again.
- `execute_with_retry` (P03) stays unused: its attempts live in one process's memory, and the outbox's are durable.

### D13 — C: retries, order and a stuck event

- **Chat has no wait between attempts.** A retry keeps `available_at`, so the event stays at the head and order holds (`delivery.py`, `_settle`). In the proof a pass is run by hand; a loop would spend all five attempts in seconds and dead-letter a message during any short outage.
  - **Recommended: the lane waits, not the event.** After a `retry`, the worker leaves the whole chat lane for 30 seconds, doubled each time, so five attempts span about 7.5 minutes. `available_at` does not move, so the history's times and the order rule in the P11 plan both hold, and `glow_chat` does not change.
  - **Its cost:** one stuck event holds every conversation for that time. Only `RETRYABLE` codes wait, and those are the provider's outages; a refusal dead-letters at once. **The alternative:** a lane per channel, which changes the deliverer.
- **A notification whose lease errors stops each pass at the head,** and `MAX_ATTEMPTS` never counts it (`_deliver`; the carried entry). The error is recorded in a second transaction as an attempt with its backoff, so it moves behind later events and ends as a dead letter.
- **A lapsed lease** can send a push after a later attempt settled the event. SV5 keeps each call under a deadline below the lease, for the fixtures; P11B's transport must do so before its first real push (carried).
- **The deliverer's untested guards** get their cases: a stale receipt's `lost_lease`, and a lapsed lease taken again. The triggers' writers get an offline test, and the account order a second pin.

### D14 — The proof: a sixth suite and job

- **Database proof checks (composed),** on its own database, on the pattern of the other five: its own PostgreSQL, keys and marker, the decoy refused, migrations from zero, a second run refused, and its own secret and value scans.
- **It runs the composed settings and the real loader,** over HTTP on a loopback socket, not Django's test client.
- **The journey** (whole in C): two members sign up, verify by the mailed code, consent, give their birth details, complete their profiles and photos, discover and like each other, match, register a device, send and read a message, receive the push, block, and sign out. Between requests the worker does every provider step; the case never calls a deliverer itself.
- **One process for the journey:** the sample adapters keep mail, photos, provider texts and pushes in one process's memory, so the server's threads and the worker's run together in the suite's process. A second set of cases starts the real server and worker **as processes** and shows their refusals, their readiness, one worker at a time, and a clean stop.
- **AC1 needs the same thing to run against** (PF01 §8: its rendered suite runs against the composed server in CI), so the suite's in-process server is also a proof command that stays up.
- **The concurrency run** (DM-106): B2-C1's deadlock search, with SV3's like run to a match and SV2's field, staff and media writers added, on the composed server and the worker, with its planted control.
- **CI:** a thirteenth job. The CI policy's lists change with session A (governing Markdown), as they did for SV4's A2.

### D15 — The rest

- Every new test and case with its reversal; every earlier test a session changes named in its prompt first (PF02-R25).
- `docs/operations/configuration.md` gains the new names and slots, the real model count, and what `SECRET_KEY` keys. `observability-and-workers.md` and the data model say what the worker does.
- The seal test's reach (B1's review): a lazy import made at request time from outside `glow_api` is not caught. The image's contents (D1) are the seal; the test stays a second layer.

## Owned paths (provisional; each prompt completes them)

- **A:** `services/api/glow_server/` (new); `services/api/glow_domain/` (the guard, and the fixtures that call it); `glow_identity/conf.py` and `mail.py`; `glow_profiles/media.py` and `media_fixtures.py`; `glow_discovery/policy.py`; `glow_api/telemetry.py` and `configuration_profiles.py` (names only); the cache table's migration; `requirements-server.*`, `pyproject.toml` and `dependency-inventory.json`; the proof's composed suite, `identity_cases.py` and `identity_support.py`; `.github/workflows/foundation.yml`; the CI policy; ADR 0004; the operations guides.
- **B:** `glow_notifications/sweeps.py` and `persistence.py` (its custody paragraph); `glow_persistence/models.py` (a docstring); `glow_server/` (the connection helper, the timeouts, the two new sweeps); the chat suite's sweep cases; the data model and the production contracts; the composed suite.
- **C:** `glow_server/` (the worker and its registry); `glow_notifications/delivery.py` (D13) and `logout.py` (its `Row` docstring); `glow_chat/events.py` and `glow_profiles/events.py` (comments); the composed suite; the operations guides.

## Manager-owned

This brief, the handoff, the registers and logs, the carried-items file, PF01, the P11 plan, the prompts and Notion.

## Exclusions

No deployment, provider call, HDE call or credential beyond what CI generates for one run. No change to the image, the served routes, `glow_chat/contact.py`, `reads.py` or `route_reads.py`, SV2's and SV3's writers, the mobile app, or a contract schema. A need for one stops the session.

## Dependencies and inputs

SV1 to SV4, merged. SV5 folds in, from the carried-items file: "Carried to SV5"; "Carried from B2's post-merge exact-head review", its SV5 entries and AS2; and "Routed by M09"'s SV5 entry. Nothing outside the repository is needed.

## Acceptance checks

- **A:** the composed server starts only through its loader; each missing, malformed or forbidden input is refused with a fixed code and no value; `staging` and `production` are refused; each sample adapter refuses with `GLOW_ENV` missing, `staging` or `production`; a database with another comment is refused before any other statement; every route of the four slices answers under the composed URL file; the sign-in limit holds across two server processes; the image and the served routes are byte-identical.
- **B:** each drop, at each step, leaves the reference in a row or discarded, shown on the database under long-lived connections; no count claims what the sweep does not know; `message_submitted` and `dead_letter` rows survive the retention sweep, and history reads the same before and after it.
- **C:** each of the 38 types has one owner; the queue drains; an outage shorter than 7 minutes loses no message; a stuck notification ends as a dead letter and holds nothing; a second worker does no work; the journey passes with the worker alone making every provider step; the concurrency run finds no deadlock, and its planted control finds some.
- **Each session:** the trusted classifier prints `"full": true`; the diff stays in its owned paths; every job passes on its final code head.

## Classification expectation

Full scope, each session. Session A changes the workflow, so the manager also reads the whole workflow diff and the job steps (the CI policy, "Trust limit and manager control").

## Report format

The branch, the prompt's commit, the code and records heads; the environment check and start gate; each design item with what was built; every earlier test changed and why; every check with its exact result; the reversals; the run of record; deviations, limits and open questions; what was not done.

## Review plan

- **The Dev Manager's first read** (D-07): this brief, as DM-107, before session A's prompt.
- **Each session:** the manager's verification; a full exact-head code and security review with a written threat model (A: who can start the server, with which secrets and adapters, against which database; B: the token's custody under every failure; C: what is called, when, how often and in what order, and what a stopped or doubled worker does); Codex; a correction pass only for a defect D-07 names; then the Dev Manager's pre-merge read, and its own pull request.

## Sessions

- **Revision 1** (22 December 2026): this brief, for the Dev Manager's first read as DM-107.
