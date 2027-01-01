# Glow API development foundation

This Django/DRF scaffold serves synthetic presentation data only. Pure internal
eligibility/provider contracts and static data definitions support the P02 design.
There is no account authentication, persistent storage, production eligibility
route, mutual matching, or real HDE result in the served baseline.

P05.1 adds a development/test-only raw-fact `FixtureEligibilityRepository` behind
the existing trusted ordered-pair service. Its shared Python/mobile corpus is
`packages/contracts/fixtures/reciprocal-eligibility-v1.json` at repository root.
See [reciprocal eligibility](../../docs/architecture/reciprocal-eligibility-fixtures.md)
for policy, source/revision mapping and provider ordering, and
[P05.1 evidence](../../docs/testing/p05-1-checkpoint.md) for actual checks. This is
an internal fixture seam, not served authentication or a production eligibility
endpoint. GET smoke data and the guarded dummy-database runtime remain unchanged.

P05.2 adds an internal, development/test-only bounded discovery composition in
`glow_domain/discovery.py`, backed by the same eligibility/provider seams and
`packages/contracts/fixtures/discovery-v1.json`. It models per-candidate authority,
synthetic ordering, two-card pages, opaque ephemeral continuations and final
publication guards. The mobile journey uses a conformant in-memory substitute.
This module has no HTTP route: the anonymous GET below remains layout/smoke data,
not authenticated discovery. See [discovery semantics](../../docs/architecture/discovery-fixtures.md)
and [P05.2 evidence](../../docs/testing/p05-2-checkpoint.md).

P05.3 adds internal fixture commands in `glow_domain/interactions.py` and an
explicit two-session composition in `interaction_fixtures.py`. Both directions
must submit legitimate, current-batch likes before the system creates one
canonical account-UUID match. `page()` returns the unchanged discovery page plus
a composition-owned UUID batch binding; production profile UUIDs come from the
shared `interactions-v1.json` registry, never a client account assertion.

`FixtureInteractionService.command()` accepts closed production interaction,
unmatch and block intents. It derives the actor from its trusted fixture session,
stages directional/match/block state, SHA-256 payload-bound receipt and minimal
logical events, and replaces one owned state only after callback-free revision
checks. A lost response can recover its immutable receipt after batch consumption;
current projections are separately authorized. Both discovery modes exclude
consumed directions, either block and every existing match pair. Source/mapping
replacement or same-value restoration permanently restricts an active match on
the next authority read; unmatch works without discovery or provider eligibility.
`contact_decision()` always denies send, and `FixtureInteractionWorker` observes
controlled events without delivery. No authenticated HTTP mutation, SQL,
provider channel, chat token or live contact is enabled.

The substitute retains at most 200 receipts plus pending reservations together,
200 discretionary events, and up to 190 separately reserved source-revocation
events for its twenty-identity cap. Capacity refuses without evicting replay
evidence. Reset is explicit and nondurable. Tests exercise two sessions, shared
raw command traces, immutable replay, atomic abort/reentrant ordering, current
eligibility, canonical uniqueness, block/unmatch, source restoration, late
projection callbacks, capacity and stale fake-worker completion. These do not
prove database isolation, crash recovery or external exactly-once delivery.
See [interaction semantics](../../docs/architecture/interactions-fixtures.md),
[P05.3 evidence](../../docs/testing/p05-3-checkpoint.md) and the
[P11 obligations](../../docs/testing/p11-deferred-acceptance.md).

P06.2 Stage A adds the chat contact port (`glow_domain/chat.py`), the chat provider
port with an in-memory fixture adapter (`glow_domain/chat_provider*.py`), the token rules
(`glow_domain/chat_tokens.py`; removed by SV4 A1, which keeps only the revocation's
cut-off, `revocation_cutoff_sent`: the SV4 brief's D7; OD-45, no provider token is
issued) and the `glow_chat` package: an ORM persistence adapter that carries P06.DB's
send-versus-revocation design onto `glow_persistence`'s models,
and the outbox delivery to the provider port. Migration `0003` adds `ChatIdentity` and
`ChatReadCursor`; it is applied only to the disposable proof database. Stage B1 (offline,
against the fixture provider) adds user provisioning to the port, delivered before the
channel that names the user (CX4), a database-assigned order column on the outbox
(`glow_persistence/fields.py`), the reconciliation mark on bindings and identities after a
dead letter (F3, CX6), the token grant's transaction in the adapter (F1: shared locks on
the account and the session, the issue time from the database clock; removed by SV4 A1:
D7; OD-45) with the cut-off sent at the next whole second (kept, for the epoch
revocation), the send's profile and consent checks in match activation (CX5), and the F2,
F4 and F5 nits; it amends the unapplied `0003` for the schema (the
[migration plan](../../docs/operations/migration-plan.md)). `glow_chat` needs
a database: it runs under `proofs/postgres-ordering`'s settings, which test it on
PostgreSQL in CI, and since SV5 in the composed server and its worker, in development and
test; this runtime imports none of it and keeps the dummy backend
(`tests/test_chat_sealed_runtime.py`). No route, served feature, dependency or provider
call is added; B2 adds the Stream adapter on this port.
See the [data model](../../docs/architecture/data-model.md), "Chat contact and the outbox".

P06.2 Stage B2 adds the Stream adapter on that port, `glow_domain/chat_provider_stream.py`
(`StreamChatProvider`), and the client token's signer (`sign_chat_token`; removed by SV4
A1: D7; OD-45, no provider token is issued), with Stream's server SDK `getstream` 6.1.0
and `pyjwt` 2.15.0 pinned in the **development scope only** (`requirements-dev.in`;
`tests/test_dependency_pins.py` holds them to the same version and hashes as the
harness's lock; `pyjwt` stays pinned there for SV1, which uses it: H-02). The adapter
takes an injected `getstream` client and holds nothing else: it never constructs a
client, reads no environment variable and imports only the port and the SDK, so it loads
without Django; the sealed-runtime test shows the runtime imports neither it nor the SDK.
It runs only in the API's offline tests (`tests/test_chat_provider_stream.py`: one port
contract against the fixture and against the adapter on a hand-written recorded
transport) and in `proofs/stream-chat`'s `conformance` command, which proves it live
against the development application through the harness's guard. No runtime path
constructs a client or signs a token; P11 wires the runtime, decides how it builds the
client, and moves the pin to the runtime scope.

P06.2 Stage C1 adds the conversation reads: the port and its domain types
(`glow_domain/chat_reads.py`), their projections into the production contracts
(`glow_domain/chat_projections.py`; since AC3-A the list's and a conversation's projections
are `glow_chat/contract.py`'s alone, which take each one's state from the read that judged
it) and the ORM reads (`glow_chat/reads.py`). Since SV4 A1
(its brief's D5; OD-60, H) they serve a conversation read-only for each cause
`chat.history` marks `read_only` (every cause at launch) and hide it for an unmatch, a
block, a deletion and each cause marked `hidden`, with one refusal for every hidden cause.

AC3-A (the [AC3 brief](../../docs/planning/ac3-discovery-to-conversation.md), D2 to D4;
DM-157) adds the server's part of the way from discovery to a conversation, sealed as the
routes beside it are, with no new command and no table:

- **`GET api/v1/chat/matches`** (`glow_chat`): the member's one list of matches, each with
  the other person's name and the conversation's state, count and latest marker. It is
  chat's own list, with all names in one statement; a new match is ranked by its own time.
- **`GET api/v1/matches/<match_id>/person`** (`glow_discovery/person.py`,
  `person_views.py`): the other member's card, once chat's read rule has found the
  conversation open; otherwise the history read's one refusal, whatever the cause. It looks
  twice: once the bands and the photos are there, the whole look runs again, and what is
  shown is that one's. Where a chart, the settings or the photos changed meanwhile, the
  answer is `state_conflict`, to be tried again (DM-159).
- **The ten bands of a pair on every card,** from the compatibility port (`PersonCard`,
  `PairCompatibility`). The sample port's are made up, and the card says `fixture`. No band
  is stored or logged, and no fit is served.
- **A short Recommended:** the setting `discovery.recommended` (migration 0021; 20 at
  launch, 5 to 100) says how many of the people drawn it keeps; broader discovery draws for
  itself, up to 100 of everybody else who fits, in one keyed order for the day (`glow_discovery/keys.py`).
- **What waited:** `glow_chat.contract.read_error` takes `conversation` with no default,
  `route_reads.is_read_only` refuses an entry that no read judged, and a 401 of chat's
  reads carries `WWW-Authenticate: Bearer`.

See [production contracts](../../docs/architecture/production-contracts.md), "AC3-A on the
server", and the [configuration guide](../../docs/operations/configuration.md),
"Recommended's size".

## Sample adapters

The slices run on **sample adapters**, in-memory stand-ins for what the served app will
get from outside: the mail provider, the photo store and its checks, the identity check,
chat, push, the token store, compatibility and the chart. None can run outside development and test
(SV5 A1; its [brief](../../docs/planning/sv5-composed-server-worker.md)'s D4):

- **One guard.** Each calls `glow_domain.sample_environment.sample_environment()` when it
  is made. It reads `GLOW_ENV` from the process environment itself, at each call, and
  refuses anything but exactly `development` or `test`, a missing name included. No
  argument and no Django setting can stand in for it.
- **No default to a sample.** `glow_profiles.media` takes its ports from the factory a
  settings module names in the Django setting `GLOW_PROFILES_MEDIA_PORTS`, a dotted path
  to a callable that returns a `glow_domain.media.MediaPorts`. With none named, each photo
  operation that needs a port refuses with `provider_unavailable`, not retryable, and a
  discovery page shows no photo. The proof's settings name the sample ports,
  `glow_profiles.media_fixtures.default_ports`; the served runtime names none.
- **The identity fragment.** `glow_identity.conf.settings()` gives its fixture mail
  backend and local-memory cache in development and test only. A caller that passes its
  own `email_backend` and `caches` needs neither. Only the composed server's settings
  pass them, both from its table of adapters.
- **One table** (SV5 A2). `glow_server.adapters` names every sample: those an entry of
  its `FEATURE_ADAPTERS` gives the composed server, and the others, which no entry gives.
  Asked for `staging` or `production`, the table gives no sample and none of Django's
  in-process backends.

A new sample calls the guard when it is made and joins the table's list
(`glow_server.adapters`), with a maker in `tests/sample_adapters.py`.
`tests/test_sample_adapters.py` fails for a sample it recognises and does not find there;
`CompletenessTests` says how it recognises one and what it cannot see, and it reads the
slices, `glow_domain`, `glow_persistence` and `glow_server`.

## The composed server

`glow_server/` (SV5 A2; the [brief](../../docs/planning/sv5-composed-server-worker.md)'s D2
to D7) makes one server of the slices: sign-in, profiles, discovery, chat and
notifications, with two health routes. It stands beside the served runtime,
whose routes, entrypoint and image do not change: the image still copies `glow_api` and
`glow_domain`, installs `requirements.lock` and starts `glow_api.runtime`. The two share the
profile's names and `PORT`; that runtime refuses every name only the composed server reads.
A2 added to two of `glow_api`'s modules: one refused slot and the refusals' labels
(`configuration_profiles.py`), and the declared route names (`telemetry.py`).

- **It starts only through its loader** (`glow_server.loader`), in development and test:
  the database's names, a loopback host, the secrets from one private file per slot, and
  one fixed code for each refusal. The
  [configuration guide](../../docs/operations/configuration.md), "The composed server's
  loader", lists every name, slot and code.
- **Its entrypoint** is `python -m glow_server.runtime`: loopback only, one worker process
  and one thread, a fixed command line, exit 78 with one fixed code on a refusal. The server
  is started with the names it needs and no other that was inherited.
- **Its database** must carry the app's identity as its comment, which the server's own
  backend (`glow_server.database`) reads on every new connection before any statement of
  the app's. The role signs in by SCRAM-SHA-256 only: trust, peer and MD5 are refused.
- **Its connections** carry timeouts and keepalives (`glow_server.connections`; SV5 B): the
  server's all end before its request timeout, so a member gets an answer, retryable, where
  the watchdog would have killed the process; the worker's are longer; `migrate` has none.
  `usable_connection` asks a connection whether it still works, and is what each pass of a
  sweep, and each step after a provider call, begins with.
- **Its sweeps** (SV5 B): `retention_sweeps` removes expired request keys, sessions and cache
  rows, settled events and, since SV2-L, counted changes past their use
  (`glow_server.retention`), and `notification_sweeps` runs
  the notification steps. The worker schedules their functions on its own connection. The
  configuration guide says what each removes and what is never removed.
- **Its outbox worker** runs as `GLOW_SERVICE_ROLE=worker python -m glow_server.worker_runtime`
  in the [clean server environment](../../docs/operations/local-development.md#run-the-outbox-worker-locally).
  The server defaults to `api`. Each process requires its own role. The worker uses the same
  adapter table and a fresh advisory lock per connection. There is no broker. See the
  [schedule](../../docs/operations/configuration.md#the-composed-worker). The composed proof
  runs `Worker(stop, pause).run()` in process when access to shared samples is needed.
- **Its chart step** (`glow_profiles/chart.py`; SV5 C2) is the worker's, and the one place that
  writes a resolved chart: it asks the port's stand-in (`glow_domain/chart_fixtures.py`), which
  resolves any birth input with a time and says nothing about HDE.
- **Its limits are shared** through Django's database cache, in one table
  (`glow_server` migration 0001).
- **Its lock** is `requirements-server.lock`: the runtime lock's packages with allauth
  headless, PyJWT and the PostgreSQL driver, each at the version and hashes this
  repository already pinned. psycopg and its binary package are LGPL-3.0-only by their own
  metadata, used unmodified (`dependency-inventory.json`). This environment, installed
  from `requirements-dev.lock`, holds no PostgreSQL driver: `glow_server` is checked by
  Ruff and mypy and tested here without one, and only `glow_server/database/base.py`
  imports the driver.
- **Its proof** is the composed suite and its job, "Database proof checks (composed)"
  (`proofs/postgres-ordering/README.md`, "The composed suite"): the journey over HTTP on a
  loopback socket with the worker beside it, a search for deadlocks, locks really held against each slice's routes, chat's history before and
  after the retention sweep, and the real server as processes from an environment that holds
  its lock alone.

To start it, see [local development](../../docs/operations/local-development.md), "The
composed server".

## Reproduce locally

Use CPython **3.14.11**, the exact version in `.python-version`. From this directory:

```bash
python3.14 --version   # Python 3.14.11
python3.14 -m venv .venv
.venv/bin/python -m pip install --require-hashes -r requirements-dev.lock
GLOW_ENV=test .venv/bin/python manage.py check
GLOW_ENV=test .venv/bin/python manage.py test tests --verbosity 2
GLOW_ENV=test .venv/bin/python smoke.py
.venv/bin/ruff check .
.venv/bin/ruff format --check .
.venv/bin/mypy
GLOW_ENV=test .venv/bin/python -m glow_persistence.static_check
```

The hash-locked files contain all resolved runtime/development dependencies.
`requirements.in` and `requirements-dev.in` hold exact direct pins. M10 compiled the
lock files anew with uv 0.12.17 for Python 3.14 on Linux, and no package changed its
version or its hashes; regenerate deliberately:

```bash
uv pip compile requirements.in --python-version 3.14 --generate-hashes --output-file requirements.lock --no-header
uv pip compile requirements-dev.in --python-version 3.14 --generate-hashes --output-file requirements-dev.lock --no-header --constraint ../../proofs/stream-chat/requirements.lock
uv pip compile requirements-server.in --python-version 3.14 --generate-hashes --output-file requirements-server.lock --no-header --constraint requirements.lock --constraint requirements-dev.lock --constraint ../../proofs/postgres-ordering/requirements.lock
```

The server lock (SV5 A2) takes every pin from the three locks it is constrained by, and
`tests/test_dependency_pins.py` holds each of its 12 packages to them: it brings no
package or version new to the repository.

The development lock is compiled in place, so uv keeps its other pins as preferences,
and with the constraint the 30 packages it shares with the harness's lock keep the
harness's versions and hashes, which `tests/test_dependency_pins.py` holds.

Do not automatically upgrade dependencies during startup. Other operating systems
need their own install verification; this checkpoint proves Linux only.

## Run the nonpersistent smoke flow

```bash
GLOW_ENV=development .venv/bin/python -m glow_api.devserver --port 8000
```

This standard-library WSGI development server binds only to `127.0.0.1`. It does
not run Django migration checks. It is not a production server or deployment
configuration. Use a simulator's host-loopback route where supported. Physical
device network access and signed native builds remain separate work.

| Request | Result |
|---|---|
| `GET /health/live` | HTTP 200, `{"status":"alive"}` |
| `GET /health/ready` | HTTP 503, `status: not_ready`, `mode: fixture` |
| `GET /api/v1/development/recommendations` | Deterministic `gapp-dev-v1` synthetic people; compatibility is always pending, with fixture provenance |

The development endpoint is intentionally unauthenticated and contains only
invented demo records. It is not the production recommendations contract. All
three endpoints reject mutation methods and send `Cache-Control: no-store`.
No login/token/session route exists. DRF defaults deny authentication-dependent
access; only these explicit smoke views allow public reads.

`smoke.py` starts a temporary WSGI server on an OS-assigned loopback port, checks
the three HTTP responses, and shuts it down. It bypasses external proxy routing
only for these local requests. It never calls HDE or a provider.

## Configuration and boundaries

The [P03 configuration catalog](../../docs/operations/configuration.md) owns the
complete typed variable matrix and future offline profile requirements. The
core development/runtime selectors are summarized below.

| Name | Meaning |
|---|---|
| `GLOW_ENV` | Required; this baseline only permits exactly `development` or `test`. Every sample adapter reads it too ("Sample adapters") |
| `GLOW_COMPATIBILITY_PROVIDER` | Optional in development/test; defaults to the sole supported value `fixture` |
| `DJANGO_SETTINGS_MODULE` | Development entrypoints select `glow_api.settings`; the artifact entrypoint rejects any other module |
| `PORT` | Artifact entrypoint only: loopback port, default 8000, valid range 1024–65535 |

Missing or invalid environment fails startup. Staging/production always fail;
fixture providers are specifically rejected there. No partial production mode
or production-secret fallback is implemented. Configuration errors do not echo
supplied values. The development settings contain a public fixture-only Django
key, unused by any authentication/session feature.

Presence of `DATABASE_URL`, `GLOW_DATABASE_URL`, `HDE_API_URL`, or `HDE_API_TOKEN`
also fails startup. Do not copy inherited service configuration into this
process. The served API uses Django's dummy database backend; PostgreSQL drivers,
auth/session routes, Celery and network HDE adapters are not installed or wired.
The separate `glow_persistence.static_settings` registry loads maintained Django
auth/contenttypes model definitions and app-owned models only for static checks.
`static_check` compares migration state without a connection and rejects cursor,
connection and schema-editor access. It never applies migrations. Do not run
`migrate` or connect any database before the governed P11 stage.

`/health/live` proves only that this process can respond. `/health/ready` never
declares fixture behavior ready for real users. Real readiness, runtime/migration
roles, allauth, provider permissions, signed builds, deployed image identity,
and production connections remain unimplemented. P03 adds the image-building
and validation path below; a build is not a deployed service.

See `../../docs/testing/api-foundation.md` for observed test evidence, version
sources and limitations.

## P03 artifact preparation

The repository-root Dockerfile and `python -m glow_api.runtime` prepare a
hash-locked Gunicorn artifact. This process is still development/test-only and
loopback-only; production/staging refuse startup and readiness remains 503.
It performs no migrations or startup database checks. See
[`build-and-deploy.md`](../../docs/operations/build-and-deploy.md) for the exact
build, container-isolation checks, port/shutdown controls, planned same-project
Railway configuration and remaining activation work. The small standard-library
development server above remains available for the established mobile smoke.
