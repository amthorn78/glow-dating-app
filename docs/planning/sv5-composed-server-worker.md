# SV5 — The composed server and the worker, proven on disposable PostgreSQL

- **Work ID:** SV5 (PF01 §8, "Server slices" and "The prototype first", stage 1; the M09 record, section 4.3, item 3).
- **Status: brief, revision 2, 22 December 2026, by App Manager 15.** Dev Manager 8 read revision 1 (DM-107) and approved it with AT1 to AT14, applied here in its words. Each form marked "recommended" below is the decided one; each "alternative" is what was weighed against it. Revision 2 also divides session A in two (D1) and adds what the manager's trial of D4 found.
- **Owner:** Nathan Amthor, by the order he resumed (OD-49) and PF01 1.20's stage 1 (OD-78, OD-80). **Manager:** App Manager 15. **Sessions:** four (D1), each started by Nathan in `Glow App - No Stream`: no Stream call, no provider, no credential.
- **Starting point:** `main` at `e727da9` (PR64). Each prompt names its exact commit. Every line cited below was read there.
- **Evidence home:** `docs/testing/evidence/<date>-sv5-composed-server-worker.md`, written by the sessions.

## Why

- **M09's item 3:** *"One settings module and URL file that serve every slice together under the real configuration loader, with a PostgreSQL driver in the API's own locks; a worker that consumes every event type; a refusal in every sample adapter outside development and test (C-04); a full journey from sign-up to a sent message, through HTTP, on the throwaway database in CI. The container image and the three served routes stay as they are until P11"*. Size L. Its external gate: none.
- **Today nothing composes the slices.** SV1 to SV4 are each proven under a test settings module of the proof's own (`identity_settings.py`, `profile_settings.py`, `discovery_settings.py`, `chat_settings.py`), which never imports the API's settings. `glow_api.settings` has the dummy database, and its loader refuses every connection name.
- **No worker exists.** Two deliverers and one sweep command run only inside the proof. Thirty-eight event types are written: 14 of `glow-chat-1`, 22 of `glow-profiles-1` and 2 of `glow-notifications-1`. Ten have a consumer.
- **The app's real client waits on it:** after SV5 come SV2-L and SV3-P, which join the composed server, and then AC1 to AC3, which are built against it (PF01 §8).
- **What binds it:** OD-77 (no cost), OD-80 (no HDE design decision), OD-45 (every message goes through Glow's server), OD-68 and OD-75 (the photo check's toggle), D08 (HDE's boundary).

## Outcome

1. **One composed server** (session A2): one settings module and one URL file, under a real loader that reads its configuration and its secrets and chooses its adapters.
2. **No sample adapter can run outside development and test** (session A1; C-04), by one environment source that no settings module sets.
3. **The notification sweep costs no token on a dropped connection** (session B; DM-106's precondition), and stored keys and settled events are cleaned up.
4. **One worker** (session C) that gives every event type exactly one consumer and runs the sweeps on a schedule.
5. **The journey,** sign-up to a sent, delivered and notified message, over HTTP on a disposable database in CI, with the worker running.

## Design

### D1 — Scope, sessions and seal

- **Three pieces of work, each verified, reviewed and merged on its own** (recommended), **the first in two sessions** (revision 2; DM-107, section 4, allowed D4 to go first alone):
  - **A1, the sample adapters' refusal, and SV1's loose ends:** D4 and D8. It needs nothing of `glow_server`, and it touches every earlier suite;
  - **A2, the composed server:** D2, D3 and D5 to D7, with D14's suite and its journey up to a match. **"Session A" below means A2, except in D4 and D8;**
  - **B, the safe sweeps:** D9 and D10;
  - **C, the worker:** D11 to D13, and D14's whole journey.
- **Why three:** A changes who may start and with what secrets. B changes token custody. C changes when every provider call is made. Each is its own security boundary and its own threat model. **The alternative** is two (A; B with C), with one large review of custody and concurrency together.
- **Sealed.** The composed server lives in a new package, `services/api/glow_server/`. The image copies only `glow_api` and `glow_domain` (`Dockerfile`), and `glow_api.runtime` refuses any settings module but `glow_api.settings` (`runtime.py`, `runtime_command`). Neither changes, nor do the three served routes. An offline test pins both facts.
- **Not in SV5:** any deployment, live provider, HDE call or real secret; a staff route (P07); the served runtime's change (stage 2); chat's reconciliation with a real provider (P11's entry); the media ports' calls moved out of their transactions (P11's item 4, with the R2 adapter); abandoned uploads (below, D10).

### D2 — A: one settings module and one URL file

- `glow_server/settings.py` takes SV1's fragment and SV2's to SV4's (`glow_identity.conf`, `glow_profiles.conf`, `glow_discovery.conf`, `glow_notifications.conf`), the telemetry middleware and logging, the loader's database, secrets and adapters, and `ATOMIC_REQUESTS` off.
- `glow_server/urls.py` serves SV1's identity routes, SV2's member routes, SV3's page and action routes, SV4's chat and F12 routes, and the health routes. No staff route, and not the development recommendations. An address no slice serves, a request Django itself refuses and an uncaught error each get a fixed JSON body with no detail (DM-107): no URL file here names an error handler, and Django's own pages are HTML, which AC1's client cannot read.
- **The proof wraps it, thinly:** its composed settings import `glow_server.settings` whole and add only the proof's app, whose `dbshell` refuses. A test pins the difference. The four slices' own suites keep their cases; their settings and support files change only where D4 takes a default to a sample away.
- **Readiness** answers 200 only when the database is reachable, is the app's own (D5) and has every migration applied; otherwise 503, with no detail. The served runtime's readiness stays 503.
- **Telemetry's route names** are a closed map of three paths (`glow_api/telemetry.py`). The composed server's come from the URL names, so a path parameter is never logged.

### D3 — A: the loader

- **`glow_server` gets its own loader** beside `load_configuration`, which does not change and still refuses every connection name. It reuses `validate_profile`'s parsing and its fixed, value-free errors.
- **It starts in `development` and `test` only.** `staging` and `production` are refused with `runtime_activation_unavailable`, as today; stage 2 opens them.
- **It accepts,** and the served runtime still refuses, `GLOW_PERSISTENCE_ADAPTER=postgresql`, `GLOW_SERVICE_ROLE=worker`, and new, non-secret names for the database's host, port, name, user and identity (D5). In development and test the host is a loopback address or a local socket, as the proof's `connection_options` requires, and any other is refused; the TLS mode's name comes with stage 2, which opens other hosts. A connection URL, a libpq name and every inherited name (`FORBIDDEN_CONNECTION_NAMES`, `FORBIDDEN_INHERITED_NAMES` and their prefixes) are still refused by presence.
- **The new names live in `glow_server`** (DM-107), not in `PROFILE_NAMES`: the served runtime reads that list too, and would then accept them. The loader reads them and `GLOW_PERSISTENCE_ADAPTER` first, and gives `validate_profile` a copy without them, because that function refuses `postgresql` in development and test (`storage_mode_conflict`) and every `GLOW_` name it does not know. `configuration_profiles.py` gains one name only, `GLOW_JWT_SIGNING_KEY`, in `SECRET_SLOT_NAMES`. A test shows the served runtime refusing each new name.
- **Its own start** (DM-107): an entrypoint of `glow_server`, on `glow_api.runtime`'s pattern. The loader runs before any server or application import; the command line is fixed; the address is loopback; a refusal prints one fixed code. Session A states the server's processes, threads and request timeout.
- **Secrets come from files** (recommended): one file per slot in the directory a new name, `GLOW_SECRETS_DIR`, points to, each readable only by its user. Each is read once, at the start; one that is missing, empty, a symbolic link, or readable by another user refuses the start, with a fixed code that names the slot and never the value. A slot set as an environment variable is still refused by presence. That is the proof's own pattern, and it keeps every value out of the process environment. The source is a small port, so stage 2 can add another if Railway needs it. **The alternative:** read the slots from the environment now.
- **The slots:** `GLOW_DJANGO_SECRET_KEY`, `GLOW_DATABASE_RUNTIME_SECRET` and a new one, `GLOW_JWT_SIGNING_KEY`. M09's R-20 asked for two new slots; the identity settings' key is Django's `SECRET_KEY`, so it is the existing slot. It also keys the stored request digests, discovery's cursors, allauth's encrypted token `sid` and Django's check on every signed-in session, so changing it invalidates each and signs every member out; the configuration guide says so.
- **Adapters are chosen here, by feature** (`FEATURE_ADAPTERS`): in development and test each feature names its fixture; a planned live adapter is refused as unimplemented; a feature with none is off, and what needs it refuses with `provider_unavailable`. The factories the slices read today (`GLOW_CHAT_TEXT_READER`, `GLOW_NOTIFICATIONS_TOKEN_STORE`, `GLOW_NOTIFICATIONS_PUSH_TRANSPORT`, `GLOW_DISCOVERY_COMPATIBILITY_FIXTURE`) are filled from this one table, and so are the media ports, the mail backend, the worker's chat provider and its chart stand-in (D12). Each factory gives one instance for the whole process, as the proof's do, because a token stored by one request must be there for the next. `GLOW_IDENTITY_CHAT_PROVIDER`, the provider name the writers store, comes from the same entry as the provider the worker delivers to, and the worker refuses to start if the two differ: a mismatch would dead-letter and mark every identity and channel (the P11 plan, "The provider name at startup").

### D4 — A: every sample adapter refuses outside development and test (C-04)

- **One source:** `glow_domain` gains a function that reads `GLOW_ENV` from the process environment itself, never from a setting, and raises unless it is `development` or `test`. A missing name refuses.
- **Every sample adapter calls it when it is made:** the mail backend, the five media fixtures, the identity check, the compatibility provider, the chat provider, the token store and the push transport. The compatibility provider, the chat provider, the token store and the push transport check a value that their caller or a settings module passes in (`glow_discovery/policy.py`, lines 137 to 145; `glow_domain/provider_fixtures.py`, line 40); the mail backend, the media fixtures and the identity check have no check.
- **No default to a sample.** `glow_profiles.media` falls back to `media_fixtures.default_ports()` (line 95), and `glow_identity.conf` names the fixture mail backend and a local-memory cache. The media ports come from the loader like the others, with no fallback; the fragment's mail and cache defaults call the same guard. The profile, discovery and chat suites use that fallback today (`profile_support.py`, `profile_cases.py`, and `discovery_cases.py`, line 1959, which replaces `media.default_ports`), so their settings name the sample ports themselves (DM-107).
- **The earlier suites** run in processes with no `GLOW_ENV`, so each proof job's step gains `GLOW_ENV=test`, inside its own `env -i` command, which drops the job's environment: a workflow change. A1's prompt lists every process and test this touches (PF02-R25).
- **What the manager's trial found** (22 December 2026; a rough guard in a scratch copy, every offline suite run):
  - **The Stream proof makes `FixtureChatProvider` too** (`conformance.py`, line 204), in its offline tests, in `checks/run_plan.py` and in a live conformance run. So its job's two steps, and its README's commands, gain `GLOW_ENV=test` as well.
  - **`media_fixtures` makes its store when it is imported** (`_STORAGE`), and `glow_profiles.media` imports it, so a guard on the store alone would stop the member routes from loading at all. The store is made on first use, and `glow_profiles.media` no longer imports the fixtures.
  - **`GLOW_DISCOVERY_ENVIRONMENT` goes:** it is the value D4 replaces, set by the same settings file that names the sample.
- **The media ports' setting** (revision 2): `GLOW_PROFILES_MEDIA_PORTS`, a dotted path to a factory, read as `GLOW_CHAT_TEXT_READER` is. With none, each media operation refuses with `provider_unavailable`, and a page shows no photo.
- **A test takes every adapter the loader's table can give,** and shows each refuses. A1, which comes before the table, names the adapters in a list of its own; A2's table replaces the list. It goes by the table, not by the word `Fixture` (DM-107): `NoDetector` and `NoHold` do not carry it, and `NoHold`, which answers that nothing is held, would let the purge of a held photo go ahead.

### D5 — A: the app connects only to its own database

- **Why.** Stage 2 puts the app's database on HDE's PostgreSQL service (ADR 0004). A wrong name in the configuration would then open HDE's database: PostgreSQL lets every role connect to every database of a service unless that is revoked there, so only the role's lack of grants on HDE's tables would protect it.
- **The check is on the protected thing itself** (PF02-R15): on every new connection, before any statement of its own (Django's session settings come first and read no data), the server reads the database's own comment and closes the connection unless it equals the configured identity. The proof's marker does this today (`marker.py`, `verify_new_connection`); the composed server takes the same rule into `glow_server`, and the run's marker is its identity in CI.
- ADR 0004 gains one entry, in DM-107's words: P11 sets the app database's comment when it creates it, and a move or a restore sets it again.

### D6 — A: dependencies

- **A third lock,** `requirements-server.in` and `.lock`: the runtime lock's packages with django-allauth, PyJWT and psycopg, each at the version and hashes the API's development lock or the proof already pins (psycopg 3.3.6 with its binary extra). No new package enters the repository. psycopg and its binary package are the first in the app's own server under the LGPL (LGPL-3.0-only by their own metadata, used unmodified), and the inventory records that (DM-107).
- **Why not the runtime lock:** the image installs it, and the image does not change until P11. **Why not the development lock:** the composed server's process would never be shown to run without the development tools.
- The Stream SDK stays in the development scope until its client is wired.

### D7 — A: the shared cache (C-13)

- allauth's sign-in limits live in one process's memory today (`glow_identity/conf.py`), so each server process has its own count, and a restart clears it.
- **Recommended: Django's database cache,** one app-owned table made by a reviewed migration, held equal to what Django's own `createcachetable` would make. It needs no new service, which suits OD-77 and D11's answer on Redis.
- **Two requests at one limit's last slot** (DM-107, from the source of allauth 65.21.1 and Django 5.2.17): only one passes. allauth takes a lock for each limit with `cache.add`, which the table's primary key gives to one request, and refuses a request that cannot have it within a second. Two exceptions, for the session to state: a lock row left by a process that stopped while holding it can be taken by two requests at once after its 10 seconds, so that limit can be passed by one; and Django swallows a database error while the count is written, so that attempt is not counted.
- **The cap on rows** (DM-107). Django's cache drops live rows once the table holds more than `MAX_ENTRIES`, 300 unless a setting says otherwise: the expired ones first, then a third of the rest in the order of their keys. Each email address tried adds a row, so a caller with a few network addresses could fill the table and clear another member's count. (The local-memory cache has the same cap today.) The settings name a cap far above what the limits can fill, and a case puts more than 300 live rows in the table and shows a live count kept.
- **What the rows hold** (DM-107). allauth's keys carry the caller's network address in clear, and an unkeyed digest of the email address typed. A `KEY_FUNCTION` in `glow_server` stores a digest keyed with `SECRET_KEY` instead, so neither reaches the table or a backup. The data model gains the table.
- **Who may write them** (DM-107). Django stores each value as a Python pickle, so whoever can write this table can run code in the server. Session A's threat model says so, and no role but the app's own may write it.
- **No transaction around a limit** (DM-107). The count is written on the request's own connection, so a rollback would undo it. `ATOMIC_REQUESTS` stays off, and a test pins it.
- **The alternative:** Redis, when a broker exists.

### D8 — A: SV1's loose ends (H-10)

Three identity cases, each stating what is true today: the reset code's own limits (three attempts, 180 seconds); which refusal a suspended member's sign-in gets: with a wrong password, the same as an unknown address's; with the right one, whatever allauth answers, stated, since only the password's holder sees it (revision 2); and the 10-second window in which a taken address can be told from a free one, as a recorded limit with its size shown. `mail_forbidden_found`'s docstring and its exactness test go with them (DM-50). A case that finds a defect is left out and reported, for the Dev Manager; the rest of the session goes on.

### D9 — B: the notification sweep keeps every reference in a row (DM-106, AS2)

- **Form (i), the re-keyed row** (recommended, as the Dev Manager does). For each pending discard whose `updated_at` is older than the bound, oldest first:
  1. in one committed statement, the row's primary key is changed and its `updated_at` set to now; if no row changed, a save or another discard took it, and the sweep goes on to the next;
  2. the registrations are read; if one holds the reference, the row is deleted and nothing is discarded;
  3. otherwise the store discards the reference, and then the row is deleted.
- **Why it holds.** A command saves its reference only by deleting the row by the key it wrote (`persistence.py`, `_consume_handle`), so after step 1 it is refused, as after today's delete. The reference is never in no row, so there is no rewrite to fail. A failure at any step leaves the row for a later run, and a second discard changes nothing (`TokenStore`'s port).
- **What goes:** `_again`, `_after_failed_delete`, `_duplicate`, the counts `rewritten`, `lost`, `discards_failed` and `discards_left` as they stand, and the sweep's own custody exception in its six homes (AS2 lists them). B2-C1's two failed-delete cases are rewritten, not dropped (DM-107): the same two failures, now of step 1 (its answer lost after the commit, and an error before it), each leaving the reference in its row, then the save or the run that follows. The prompt names every earlier test of the old steps. The new counts say only what the sweep knows; an unknown outcome is counted as unknown.
- **Its cost, stated:** in B1C1R-4's state, the holder's own revoke is refused until the row's deletion, a moment later than today.
- **A row that fails waits its turn again** (DM-107; AS2 left this out). Today a failed discard is written again with a new time, so it goes behind the other rows and waits the bound. With the key changed in place and `created_at` read, a row the store keeps refusing would come first on every run, and 500 of them would keep every other row from its turn. So step 1 stamps `updated_at`, and the sweep goes by it. A run that stops between steps 1 and 3 leaves its row to a run after the bound. Cases show both.

### D10 — B: connections, timeouts and the other sweeps

- **The connection rule** (AS2): Django replaces a dead connection only when a rollback fails or at a request's start and end. One helper gives each pass, and each step after a provider call, a usable connection by asking the connection itself (`is_usable()`). The worker (C) calls it for every consumer.
- **Timeouts** (N1): a lock timeout, a statement timeout and an idle-in-transaction timeout for the server and the worker, set on each connection, with TCP keepalives. **Provisional, for the worker:** 5 seconds, 15 seconds and 30 seconds. **The server's are shorter** (DM-107): its lock and statement timeouts end before its own request timeout (the served runtime's is 10 seconds unless configured, `glow_api/runtime.py`), which otherwise kills the process and leaves the member with no answer. Both sets are given in the connection's own options, so no new connection can miss them, and neither applies to the migration command. They must stay above the longest wait a reviewed case relies on, and session B's sweep of the suites says so.
- **How long a connection lives** (DM-107): the settings name `CONN_MAX_AGE` and `CONN_HEALTH_CHECKS` for the server and for the worker, and this session's cases run under the worker's values.
- **What a member is told when a timeout ends a request** (DM-107). The slices differ today: SV2's and SV3's own transactions answer `provider_unavailable` (503), retryable; chat's and F12's answer `state_conflict` (409), not retryable (`chat_projections.error_for`; `glow_notifications/contract.py`, `refusal`). Once a wait on a lock can end in an error, a message that was never stored would be shown to its sender as refused for good. Every command is safe to repeat under its own key, so a timeout or a lost connection (Django's `OperationalError` or `InterfaceError`) gets one answer on every Glow route: `provider_unavailable`, retryable. A deadlock's, an integrity error's and `transaction_open`'s answers stay as they are. The prompt names the earlier tests that change, among them `test_chat_routes_offline.py`, line 260, and `test_chat_reads.py`, line 382.
- **Cases on the database,** under the worker's own connection settings: a connection really dropped before the read of the registrations; one dropped during a store call that fails; a half-open connection ended by the timeout.
- **Expired request keys:** `IdempotencyRecord` rows past `expires_at` are removed, 500 per run. Today one goes only when its key is used again (`idempotency.py`, `decide`).
- **Two more tables only grow** (DM-107): `django_session`, a row for every sign-in, which only Django's own `clearsessions` removes and nothing here runs; and D7's cache, whose expired rows Django removes only when it reads one or the cap is passed. The expired rows of both are removed too, 500 per run.
- **Settled events:** `delivered` outbox rows are removed 30 days after they settled (provisional; A05), with **two exceptions that are not optional:**
  - **`message_submitted` is never removed.** Chat's history, list and unread count take each message's order and time from that event's `delivered_at`, `available_at` and `sequence` (`glow_chat/reads.py`, lines 146, 325 and 453 to 555; `route_reads.py`, line 68). Removing one would drop the message from history. The data model ("The order follows acceptance") and the P11 plan ("The reads' limits from P06.2 Stage C1") already require them to be kept;
  - **`dead_letter` is never removed:** reconciliation reads it (the P11 plan).
  - A notification event goes with its ledger rows, on the same 30 days: the ledger's foreign key cascades.
- **Abandoned uploads stay with the R2 adapter's item** (recommended; M09's C-11 is routed there, and H-11 named SV5). F05's registry has no system transition for an expired grant, so this would change `main`'s contract, and what a late upload means is the store's to settle. Until then a member can remove an unused upload themselves (`("remove", UPLOAD_PENDING)`).

### D11 — C: the worker, without a broker

- **One process, one loop over the outbox in PostgreSQL** (recommended): a management command of `glow_server`, started with the worker's role. The queue, the leases, the attempts and the receipts already exist and are proven there.
- **This departs from PF01 §4's Jobs row,** "Celery/Redis with transactional outbox and bounded retries", and from the validator, which requires Redis for a worker in staging and production (`worker_broker_required`). PF01 1.22 changes the row, in DM-107's words. Session C removes the validator's rule with its test, and corrects the guides that plan for a broker (`configuration.md`, `environment-inventory.md` and `environments.md`). Celery would add only a scheduler and a wake-up, with a second service to run, secure and pay for. **The alternative:** Celery and Redis now, proven on a disposable Redis in CI.
- **Whose decision:** PF01 §10's table reserves *"Material change to product scope or selected architecture"* to Nathan. **Decided** (DM-107): this is not one, so it was the Dev Manager's, who approved it. What the row asks for stays: the outbox, bounded retries, deduplication and dead letters. It changes nothing a member sees, no cost, no provider and no place where data is held; it takes a service away; and it can be undone. The Dev Manager told Nathan so in plain words, and an objection before session C's prompt costs nothing, since A and B do not depend on it.
- **One worker at a time.** Chat's deliverer assumes a single deliverer (`delivery.py`, its docstring), and order depends on it. The worker holds a PostgreSQL advisory lock on its connection and confirms it before each pass. A second worker waits. **D10's helper can replace that connection, and the new one does not hold the lock** (DM-107): so whatever renews the worker's connection takes the lock again before anything else, and ends the pass if another worker has it. **The limit:** a connection lost in mid-pass frees the lock while a call is in flight; the event's own lease then keeps a second worker off that event, and the case is recorded.
- **Its pace** (DM-107). When nothing is due the worker pauses, and that pause is part of chat's delay, since the other member sees a message only once it is delivered. Provisional: one second. Each lane takes at most a stated number of events or rows in a pass, through the `limit` that `deliver_due` already has, so a full or slow lane does not hold the others. If a second proves too long, PostgreSQL's own `LISTEN` and `NOTIFY` come next, still without a broker.
- **Its log** (DM-107). `SafeJsonFormatter` drops the text of every line that is not a declared event, so the slices' fixed warnings show only as `framework_diagnostic`; and `emit_event` raises on a value it does not know, such as a delay above 30 seconds, while D13's waits reach 240. Session C adds the worker's events, codes and bounds to `glow_api/telemetry.py`, and turns each warning the worker relies on into one.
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
| `birth_input_submitted` | the chart step (below) |
| The other 17 of `glow-profiles-1` and 6 of `glow-chat-1` | **settled with no effect** |

- **The chart step** (DM-107). A profile is visible only with a resolved chart (`requirements.py`, `missing`), and no code in `services/api` writes one: the suites put it straight into the database (M09's C-03). Without this step no profile in the composed server is ever visible, the journey stops at the completion read, and AC2 cannot be accepted. PF01 §8 closes stage 1 with HDE "on a named stand-in", and OD-80 wants everything on the app's side of HDE's ports built now. The step:
  - is woken by the event, and by a sweep for birth inputs still `pending` after a bound;
  - reads the account's current birth input, then asks the chart port (`provider_contracts.ChartResolver`, its shape unchanged) outside any transaction;
  - then, in one transaction in SV2's lock order, the account row first, checks that the input is still the current one and the onboarding consent still current, writes the mapping and the input's state, and ends with SV2's recompute, as the P11 plan asks of the real adapter ("From SV2 Stage A");
  - has one adapter now, a stand-in for development and test, given by the loader's `compatibility` feature and guarded by D4. With none, the input stays `pending`.

  It decides nothing about HDE: how a member is named to HDE, the authentication, the network path and the caching wait for the integration process (OD-80). If session C grows too large, the step becomes a small session of its own before AC2; until it exists, the journey's case writes the chart itself, named as a stand-in.
- **Settled with no effect** (recommended): the worker marks them `delivered`, so the queue drains and D10 can remove them. Their comments call them events "for SV3's invalidation", but SV3 reads the eligibility versions, not the events; session C confirms that by search and corrects the comments. **The alternative,** to stop writing them, changes reviewed writers.
- **The event only wakes a photo's step; the photo's state decides** (DM-107). Once the step has run, its event is settled whatever the step answered: the check `undecided`, a hold, or the store unavailable. A sweep then finds what is left by state, older than a bound, and runs the same step again: `quarantined`; `review_pending` with no staff restriction; `removal_pending` with no purge asked for; and, while the photo check is on, `approved` photos still waiting for their recheck (`awaiting_recheck`, paged). Without the last, a photo whose recheck answered `undecided` would stay shown unchecked once `policy_published` was settled. Nothing records when a photo was last asked about, so the sweep's own period, which session C states, is what limits the calls to a real check.
- `execute_with_retry` (P03) stays unused: its attempts live in one process's memory, and the outbox's are durable.

### D13 — C: retries, order and a stuck event

- **Chat has no wait between attempts.** A retry keeps `available_at`, so the event stays at the head and order holds (`delivery.py`, `_settle`). In the proof a pass is run by hand; a loop would spend all five attempts in seconds and dead-letter a message during any short outage.
  - **Recommended: the lane waits, not the event.** After a `retry`, the worker leaves the whole chat lane for 30 seconds, doubled each time, so five attempts span about 7.5 minutes. The wait is worked out from the first event's own row, its attempts and its last change, not from the worker's memory, so a restart neither forgets it nor starts it again (DM-107). `available_at` does not move, so the history's times and the order rule in the P11 plan both hold.
  - **Its cost:** one stuck event holds every conversation for that time. Only `RETRYABLE` codes wait: the provider's outages, and any error the adapter does not name, which `error_code` reads as one; a refusal dead-letters at once. An outage longer than about 7.5 minutes dead-letters the first event, and one more for each further 7.5 minutes; only P11's reconciliation brings them back. **The alternative:** a lane per channel, which changes the deliverer.
- **An event whose own transaction errors has no bound, in both deliverers** (the carried entry, widened by DM-107). An error in the lease or the plan rolls its attempt back, so `MAX_ATTEMPTS` never counts it and every pass stops there. An error in the receipt keeps the attempt, and the provider's call is made again each time the lease runs out, with no end. In chat one such event would hold every conversation for good, and D10's timeouts make such errors likelier. So each deliverer records the error in a second transaction, with the attempt counted once. A notification then takes its backoff and moves behind later events; a chat event stays first and its lane waits; and after `MAX_ATTEMPTS` either is dead-lettered and marked as any other. If the second transaction fails too, the database is down: nothing is counted, and the lane waits. This changes `glow_chat/delivery.py`.
- **A lapsed lease** can send a push after a later attempt settled the event. SV5 keeps each call under a deadline below the lease, for the fixtures; P11B's transport must do so before its first real push (carried).
- **The deliverer's untested guards** get their cases: a stale receipt's `lost_lease`, and a lapsed lease taken again. The triggers' writers get an offline test, and the account order a second pin.

### D14 — The proof: a sixth suite and job

- **Database proof checks (composed),** on its own database, on the pattern of the other five: its own PostgreSQL, keys and marker, the decoy refused, migrations from zero, a second run refused, and its own secret and value scans.
- **It runs the composed settings and the real loader,** over HTTP on a loopback socket, not Django's test client.
- **The journey** (whole in C): two members sign up, verify by the mailed code, consent, give their birth details, complete their profiles and photos, discover and like each other, match, register a device, send and read a message, receive the push, block, and sign out. Between requests the worker does every provider step; the case never calls a deliverer itself. It does play the parties outside the server, and names each (DM-107): the phone's upload to the store, and the store's own events, which no route or worker takes in yet (`record_upload`, `acknowledge_deletion`; the R2 adapter's item). Session A's journey has no worker, so there the case also runs the photo steps and writes the chart, and says so. The photo check stays at its seeded value, off, under which `run_check` approves; a second case turns it on, gives the worker a check that answers, and shows the recheck.
- **One process for the journey:** the sample adapters keep mail, photos, provider texts and pushes in one process's memory, so the server's threads and the worker's run together in the suite's process. A second set of cases starts the real server and worker **as processes** and shows their refusals, their readiness, one worker at a time, and a clean stop.
- **AC1 needs the same thing to run against** (PF01 §8: its rendered suite runs against the composed server in CI), so the suite's in-process server is also a proof command that stays up. AC1's suite is a web page in a browser, in another process, so it lacks three things (DM-107), all built in the proof package and never in `glow_server`, and all on loopback only: **one origin** for the page and the API, since the page is served on port 8081 and the server gives no cross-origin permission (`GLOW_ALLOWED_ORIGINS` is checked and never used); **a way to read the code** the sample mail backend holds; and, before AC2, **a way to play the phone's upload and the store's event**. Session C builds the first two.
- **The concurrency run** (DM-106): B2-C1's deadlock search, with SV3's like run to a match and SV2's field, staff and media writers added, on the composed server and the worker, with its planted control.
- **CI:** a thirteenth job, named in both of the gate's lists, `needs` and the script's `jobs`: left out of the second, its failure would not stop a merge (DM-107). The CI policy's lists change with session A (governing Markdown), as they did for SV4's A2.

### D15 — The rest

- **B2's three carried entries** (DM-107): its numbers stay as they are, provisional until P11's load test; the sweep keeps reaching `expire_session` through `expire_found`, since a port would add nothing here; and `deliver_due` no longer drains the whole outbox (D11, "Its pace").
- Every new test and case with its reversal; every earlier test a session changes named in its prompt first (PF02-R25).
- `docs/operations/configuration.md` gains the new names and slots, the real model count, and what `SECRET_KEY` keys. `observability-and-workers.md` and the data model say what the worker does.
- The seal test's reach (B1's review): a lazy import made at request time from outside `glow_api` is not caught. The image's contents (D1) are the seal; the test stays a second layer.

## Owned paths (provisional; each prompt completes them)

- **A1:** `services/api/glow_domain/` (the guard, and the fixtures that call it); `glow_identity/conf.py` and `mail.py`; `glow_profiles/media.py`, `media_fixtures.py` and `conf.py`; `glow_discovery/policy.py` and `apps.py`; the profile, discovery and chat suites' settings, support and case files where they use the sample media default; `identity_cases.py` and `identity_support.py` (D8); the tests of each; `.github/workflows/foundation.yml` (`GLOW_ENV=test`); the proofs' READMEs and the local-development guide (their commands).
- **A2:** `services/api/glow_server/` (new); `glow_api/telemetry.py` and `configuration_profiles.py` (one secret slot's name); `glow_identity/conf.py` (the cache default's place); the cache table's migration; `requirements-server.*`, `pyproject.toml` and `dependency-inventory.json`; the proof's composed suite; `.github/workflows/foundation.yml` (the thirteenth job); the CI policy; the operations guides; the data model.
- **B:** `glow_notifications/sweeps.py` and `persistence.py` (its custody paragraph); `glow_persistence/models.py` (docstrings); `glow_server/` (the connection helper, the timeouts, the new sweeps); `glow_domain/chat_projections.py` and `glow_notifications/contract.py` (one answer to a timeout, D10); the chat suite's sweep cases; the data model and the production contracts; the composed suite.
- **C:** `glow_server/` (the worker and its registry); `glow_notifications/delivery.py` and `glow_chat/delivery.py` (D13), and `logout.py` (its `Row` docstring); `glow_chat/events.py` and `glow_profiles/events.py` (comments); `glow_profiles/` (the chart step and the paged recheck) and the chart's stand-in in `glow_domain/`; `glow_api/telemetry.py` (the worker's events) and `configuration_profiles.py` (the broker rule); the composed suite; the operations guides.

## Manager-owned

This brief, the handoff, the registers and logs, the carried-items file, PF01, the P11 plan, the prompts and Notion.

## Exclusions

No deployment, provider call, HDE call or credential beyond what CI generates for one run. No change to what the image copies, installs or starts, the served routes, `glow_chat/contact.py`, `reads.py` or `route_reads.py`, SV2's and SV3's writers, the mobile app, or a contract schema. A need for one stops the session.

## Dependencies and inputs

SV1 to SV4, merged. SV5 folds in, from the carried-items file: "Carried to SV5"; "Carried from B2's post-merge exact-head review", its SV5 entries and AS2; and "Routed by M09"'s SV5 entry. **An entry carried to "the next change" of a file lands on the session that changes it** (DM-107), and each prompt lists its own. By the owned paths above, at least: on sessions A1 and A2, the Chromium install's durations ("Carried to the next change to the Foundation workflow (DM-97)") and, for each file it changes, the open entries of "Carried to the next change to each file (from SV4)", such as the proof settings' docstrings, AR-10 and AR-11, and of "Carried to the next change to SV2's profile guards and suite", such as N2 (`identity_verification.py`); on session B, `chat_projections.py`, line 17 (A2R-13), and `ChatIdentity`'s docstring in `models.py`; on session C, `logout.py`'s `Row`. Nothing outside the repository is needed.

## Acceptance checks

- **A1:** each sample adapter refuses with `GLOW_ENV` missing, `staging` or `production`, whatever a settings module says; no operation falls back to a sample; the four earlier suites pass with their cases unchanged but for those the prompt names; D8's three cases state what is so; the image's contents outside the files the prompt names are unchanged.
- **A2:** the composed server starts only through its loader; each missing, malformed or forbidden input is refused with a fixed code and no value; `staging` and `production` are refused; a database with another comment is refused before any statement of the app's; every route of the four slices answers under the composed URL file; the sign-in limit holds across two server processes; the `Dockerfile`, the image's lock and entrypoint and the three served routes are unchanged, the two packages the image copies (`glow_api` and `glow_domain`) change only in the files the prompt names, and the image job passes.
- **B:** each drop, at each step, leaves the reference in a row or discarded, shown on the database under long-lived connections; no count claims what the sweep does not know; `message_submitted` and `dead_letter` rows survive the retention sweep, and history reads the same before and after it; a lock timeout on each Glow route answers `provider_unavailable`, retryable, and stores nothing.
- **C:** each of the 38 types has one owner; the queue drains; an outage shorter than 7 minutes loses no message; a stuck notification ends as a dead letter and holds nothing; a second worker does no work; the journey passes with the worker alone making every provider step, the chart's included, and the case playing only the parties D14 names; an event whose own transaction errors ends as a dead letter in both deliverers; the concurrency run finds no deadlock, and its planted control finds some.
- **Each session:** the trusted classifier prints `"full": true`; the diff stays in its owned paths; every job passes on its final code head.

## Classification expectation

Full scope, each session. Sessions A1 and A2 change the workflow, so the manager also reads the whole workflow diff and the job steps (the CI policy, "Trust limit and manager control").

## Report format

The branch, the prompt's commit, the code and records heads; the environment check and start gate; each design item with what was built; every earlier test changed and why; every check with its exact result; the reversals; the run of record; deviations, limits and open questions; what was not done.

## Review plan

- **The Dev Manager's first read** (D-07): this brief, as DM-107, before the first prompt: done, 22 December 2026.
- **Each session:** the manager's verification; a full exact-head code and security review with a written threat model (A1: every way a sample could still run outside development and test; A2: who can start the server, with which secrets and adapters, against which database; B: the token's custody under every failure; C: what is called, when, how often and in what order, and what a stopped or doubled worker does); Codex; a correction pass only for a defect D-07 names; then the Dev Manager's pre-merge read, and its own pull request.

## Sessions

- **Revision 1** (22 December 2026): this brief, for the Dev Manager's first read as DM-107.
- **Revision 2** (22 December 2026): DM-107's AT1 to AT14 applied as given; session A divided into A1 and A2; the manager's trial of D4 added; D8's suspended sign-in made exact. A1's prompt follows.
- **A1's stop** (22 December 2026): its session stopped before any change, because four samples in `glow_domain`, the compatibility provider among them, check only their own argument and were outside the prompt's paths. D4 and A1's owned paths here already covered them. The prompt's revision 2 names the four files, and the session continues.
- **A1 built and verified** (22 December 2026): code `a376f06`, run of record 50958242542 (twelve jobs), records `cb1f6da`. D8's cases found no defect. Its exact-head review prompt: `docs/ephemeral/2026-12-22-sv5-a1-review-prompt.md`.
- **A1 reviewed** (22 December 2026): approve with nits; no correction. R1, a leak on the password-reset route older than A1, goes to the Dev Manager with the pre-merge read (DM-108).
