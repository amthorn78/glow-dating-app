# Configuration definitions and credential catalog

P03 adds a pure offline definition validator in
`services/api/glow_api/configuration_profiles.py`. The served loader remains
`glow_api.configuration.load_configuration`. Only development/test fixture API
startup is implemented. Staging and production always raise the categorized
`runtime_activation_unavailable` error before an adapter or database can load.
`GLOW_ENV` is explicit; there is no environment fallback.

A consistent future definition is **not an available runtime, verified target,
working credential, supported HDE contract, ready service or deployment**. Every
returned profile has `runtime_available=False`. The validator uses no network,
filesystem, ORM, provider SDK or secret loader. Its `secret_names` argument is a
set of known secure-provisioning slot names, not values. Presence checks do not
establish credential validity, entropy, scope, expiry or secure storage. Such
checks and real adapter conformance belong to later activation work.

## Validator and diagnostic contract

`validate_profile(environ, owned_targets=frozenset(), secret_names=frozenset())`
returns immutable `ProfileValidation`: `profile`, `errors`, and
`disabled_capabilities`. `is_valid` means the offline definition is internally
consistent. Invalid definitions return no usable profile. Categories distinguish
missing required inputs, malformed syntax/bounds, contradictory security or
ownership selections, unsupported values, and intentionally disabled capability.
Optional disabled features do not invalidate a development profile. Future
mandatory compatibility/media/mail/chat/push definitions and secret slots cannot
be waived. Billing enablement remains a disabled error under A06. External
monitoring provider selection is still unavailable; local structured telemetry is
independent of that optional feature.

Errors contain only fixed codes and known variable names. Supplied values never
appear in errors. Unknown `GLOW_*` and unapproved `EXPO_PUBLIC_*` names are rejected
without echoing their names. A name refused only because it begins with a refused
family's prefix (`PG`, `POSTGRES_`, `REDIS`, `STREAM_`) is reported as its family
(`PG*`, `POSTGRES_*`, `REDIS*`, `STREAM_*`), never as supplied, since whoever sets a
name chooses it (SV5 A2; SV4 A1's review, AR-10); a name the denylist lists itself
is still named. Profiles suppress hosts/origins/target details in
`repr`; secret values are never stored. The runtime loader accepts only the
compatibility fixture capability and API role, even when an offline development
profile describes additional fixture substitutes.

Configuration hosts contain 1–20 unique exact lowercase hostnames/IPs without
wildcards, ports, schemes or suffix matching. Runtime fixture hosts can only be
localhost, IPv4/IPv6 loopback, the Android emulator host alias, and testserver.
Explicit lists are never widened. Defaults retain the original loopback aliases,
with testserver added only to the default test list. Future profiles reject those
fixture aliases. Origins contain at most 20 unique exact HTTPS origins; local
HTTP is allowed only for those loopback/emulator hosts. Paths (including a
trailing slash), credentials, query/fragment, whitespace and invalid ports reject.
An empty origin list grants no browser origins. Origins are preparation data;
no CORS middleware or staff/browser route is enabled in this baseline.

Timeout/retry fields bound planning values and reject a total budget smaller than
`timeout × attempts`. That check is a minimum budget consistency check, not a
hard cancellation or backoff execution proof. The worker execution interface owns
its actual monotonic deadline, delay and cancellation behavior. Configuring these
fields does not load a provider or schedule a task. The fixture WSGI entrypoint
uses the configured timeout as its Gunicorn watchdog; it is not an HTTP-client
request timeout implementation.

## Same-project target ownership

The latest owner direction selects Railway project `ample-illumination`,
`ce01529f-679f-4f52-a979-23113299a59b`, for the app and HDE. Configuration remains
separate by application service and environment. New app environment/service IDs
remain unassigned until verified provisioning. UUIDs in tests are synthetic.

A future `TargetIdentity` includes exact project/environment/service IDs, API or
worker role and staging or production mode. It must match an independently
verified application ownership manifest supplied as `owned_targets`. The validator
does not query Railway and cannot establish provenance of that argument. P11 or
an actual provisioning/preflight operator must acquire and check current platform
metadata; copying untrusted request values into the allowlist defeats that duty.
Known HDE, legacy backend, Postgres and Redis service IDs reject even if incorrectly
included in the allowlist. An unlisted ID still requires positive ownership.
The shared project ID is required; it does not grant access to shared settings,
secret values, databases, volumes or HDE networking. See
[resource ownership](resource-ownership.md) for current metadata and boundaries.
Local served fixture configuration rejects future target identity variables.

[Completed database audit](../planning/database-audit-2026-09-23.md) and [catalog/model map](../planning/database-catalog-2026-09-23.md) record the separate read-only inspection on 23 September. HDE and legacy backend used logical database `railway` and privileged `postgres`; preserve HDE objects, including the view in `public`. No existing physical table was approved for reuse by the 32 provisional app models. A clean app-owned schema with restricted roles was the audited direction; [ADR 0004](../adr/0004-app-database-placement.md) has since given the app its own logical database on the same service. No DDL, role/grant change, deletion or wiring was performed. Reverify ownership/capacity and implement isolation at P11; A02 is not closed by this dated audit.

The current validator checks **API/worker service identity**, not logical database,
schema/table ownership or role grants. It deliberately refuses the protected
Postgres service ID. Do not list that protected container as app-owned to make a
profile pass. Future database acceptance, in the app's own logical database on
HDE's service (ADR 0004), requires the actual target manifest and a
database/role-aware validator before activation. In particular,
`public` is not wholly app-owned; `public.hde_body_graphs_current` is an identified
engine-owned example. No wholesale schema/table reset is authorized. The 32 P02
models remain provisional until compared with the actual ownership/reuse map.


## Non-secret variable matrix

`D/T` means development/test; `S/P definition` means offline staging/production
planning only. Owner `App Builder 1` (a historical session name, OD-01; today an implementation session under the manual relay) [Added by M05, finding 35] means implementation/configuration preparation,
not an invented production on-call appointment. Account/resource owner remains
Nathan; operating assignments and provider access are resolved under A04/A05.
No current template contains a deployment credential or real application target.

| Names | Purpose and type | Required modes / default | Scope | Owner | Secret | Activation dependency |
|---|---|---|---|---|---|---|
| `GLOW_ENV` | Exact environment enum | All; no default | Process/profile | App Builder 1 | No | S/P runtime always unavailable in P03 |
| `GLOW_SERVICE_ROLE` | `api` or `worker` | Default API, composed worker in development and test | Service/profile | App Builder 1 | No | P11 deployment and durable provider integration |
| `GLOW_DEBUG` | Exact `true`/`false`; true rejected | Default false | Service/profile | App Builder 1 | No | No debug activation path |
| `GLOW_SECURE_TRANSPORT` | Exact boolean | Future true required; D/T false | Profile | App Builder 1 | No | Future transport/proxy verification |
| `GLOW_ALLOWED_HOSTS` | Comma-separated exact host allowlist | D/T loopback default; S/P required | Service/environment | App Builder 1 | No | Future verified domain/network; does not change bind address |
| `GLOW_ALLOWED_ORIGINS` | Comma-separated exact origin allowlist | Optional; empty | Profile | App Builder 1 | No | Future browser/staff integration and CORS implementation |
| `GLOW_PROVIDER_TIMEOUT_SECONDS` | Integer 1–30 | Default 10 | Service/profile | App Builder 1 | No | Adapter transport integration; WSGI watchdog implemented |
| `GLOW_RETRY_ATTEMPTS` | Integer 1–3 total attempts | Default 3 | Profile | App Builder 1 | No | Provider/idempotency contract before runtime wiring |
| `GLOW_RETRY_BUDGET_SECONDS` | Integer 1–120; at least timeout × attempts | Default 45 | Profile | App Builder 1 | No | Worker deadline/backoff and provider evidence |
| `GLOW_PERSISTENCE_ADAPTER` | `disabled` or planned `postgresql` | D/T disabled; S/P postgresql | Profile | App Builder 1 | No | P11; no connection variable allowed now |
| `GLOW_BROKER_ADAPTER` | `disabled` or planned `redis` | Disabled in development and test, optional later | Profile | App Builder 1 | No | PostgreSQL outbox, any later broker must be isolated |
| `GLOW_RAILWAY_PROJECT_ID`, `GLOW_RAILWAY_ENVIRONMENT_ID`, `GLOW_RAILWAY_SERVICE_ID` | Exact canonical UUID identity | S/P required; forbidden D/T runtime | Service/environment/profile | App Builder 1 | No | Actual app provisioning and verified ownership manifest |
| `PORT` | Integer 1024–65535, entrypoint validated | Fixture entrypoint default 8000 | Process | App Builder 1 | No | Loopback-only serving; no public route |
| `DJANGO_SETTINGS_MODULE` | Exact supported settings module | Entry points choose `glow_api.settings` | Process | App Builder 1 | No | Alternate settings refused by deployment entrypoint |
| `GLOW_APP_ENV` | Mobile development-only build selection | Mobile development | Mobile build only | App Builder 1 | No | Future native release work; not an API variable |
| `GLOW_RENDERED_TESTS` | `1` enables the internal web rendering harness | Playwright child process only | Mobile development test only | App Builder 1 | No | Existing fixture/development/release guards still apply; not an API variable |
| `EAS_BUILD_PROFILE` | Mobile build profile | Unset or development only | Mobile build only | App Builder 1 | No | Verified EAS account, signing and release authorization |
| `EXPO_PUBLIC_GLOW_MODE` | Public development mode: `fixture`, the samples inside the app and the default, or `server`, the account journey against Glow's own server (AC1-B) | Mobile, development only | Public client bundle | App Builder 1 | Public | No production preview activation |
| `EXPO_PUBLIC_GLOW_API_BASE_URL` | Public validated development origin: HTTPS, or HTTP on a private network, with no credentials or path | Mobile; needed in `server` mode, optional in `fixture` mode | Public client bundle | App Builder 1 | Public | Explicit local development reachability only |
| `EXPO_PUBLIC_PROJECT_ROOT` | Expo-injected app-config directory, exact match only | Rendered harness only | Public development bundle | Expo SDK injection | Public | Requires `GLOW_RENDERED_TESTS=1`; arbitrary values rejected |

The mobile `app.config.ts` rejects every other `EXPO_PUBLIC_*` variable. Normal
mobile builds and the API permit only the two `EXPO_PUBLIC_GLOW_*` names above;
the exact SDK project-root exception belongs only to the browser test process.
The API allowlist is unchanged. Provider keys,
privileged credentials and misleadingly renamed secrets cannot be added as public
variables. Known permitted fields are public by definition and must never contain
secrets. The mobile origin parser separately rejects URL credentials/query/path.
Server-only variables are not mobile configuration.

## Feature and adapter matrix

Each feature flag is exactly `true` or `false`. An enabled feature requires a
non-disabled adapter; a disabled feature requires `disabled`. Only development/test
offline definitions may select fixtures. Staging/production reject every fixture
adapter, independent of enablement. Planned choices are definition labels, not
installed SDKs, supported live schemas, purchased accounts or active transports.

| Names | Type / purpose | Required modes | Scope / owner | Secret | Activation dependency |
|---|---|---|---|---|---|
| `GLOW_FEATURE_COMPATIBILITY`, `GLOW_COMPATIBILITY_PROVIDER` | Boolean + disabled/fixture/hde | D/T fixture default; S/P enabled definition | App service; App Builder 1 | No | A01/A07 supported HDE contract, authorized separate credential, P11 |
| `GLOW_FEATURE_MEDIA`, `GLOW_MEDIA_ADAPTER` | Boolean + disabled/fixture/cloudflare | D/T disabled; S/P enabled definition | App API/worker; App Builder 1 | No | Cloudflare account/private delivery/lifecycle proof |
| `GLOW_FEATURE_MAIL`, `GLOW_MAIL_ADAPTER` | Boolean + disabled/fixture/smtp | D/T disabled; S/P enabled definition | App API/worker; App Builder 1 | No | Mail account/domain and maintained transport; smtp is protocol preparation, no provider chosen |
| `GLOW_FEATURE_CHAT`, `GLOW_CHAT_ADAPTER` | Boolean + disabled/fixture/stream | D/T disabled; S/P enabled definition | App API/worker; App Builder 1 | No | A04/A08 permission/cost proof, P06/P11 |
| `GLOW_FEATURE_PUSH`, `GLOW_PUSH_ADAPTER` | Boolean + disabled/fixture/expo | D/T disabled; S/P enabled definition | App worker; App Builder 1 | No | Native identities/token lifecycle, account and receipts proof |
| `GLOW_FEATURE_MONITORING`, `GLOW_MONITORING_ADAPTER` | Boolean + disabled/fixture; external adapter unavailable | Disabled default; optional | App service; App Builder 1 | No | Monitoring account/tool decision; local telemetry already separate |
| `GLOW_FEATURE_BILLING`, `GLOW_BILLING_ADAPTER` | Boolean + disabled/fixture/revenuecat; enabling always rejects | Disabled | App API/worker; App Builder 1 | No | A06 owner product decision; provider/store contract and P11 events |

## Secret slot matrix

These are **new future slot names**, not populated environment variables. The
offline validator accepts only their presence through `secret_names`. Supplying
any slot as an environment variable in P03 is rejected by presence, even with an
empty value. This avoids reading inherited credentials while validating future
requirements. Values/references will be provisioned only through secure per-service,
per-environment facilities when the owning adapter and stage exist. No shared
Railway variable or protected HDE secret may be copied.

| Name | Purpose / type | Required modes | Scope | Owner | Secret | Activation dependency |
|---|---|---|---|---|---|---|
| `GLOW_DJANGO_SECRET_KEY` | Maintained framework signing material; opaque secret | S/P slot presence | API/environment | Nathan account; App Builder preparation | Yes | Real auth/security settings and managed rotation |
| `GLOW_DATABASE_RUNTIME_SECRET` | Least-privilege app runtime credential reference | S/P slot presence | API/worker environment | Nathan account; app DB operator unresolved | Yes | P11 verified app target/runtime role |
| `GLOW_JWT_SIGNING_KEY` | The composed server's token signing key (SV5 A2): an unencrypted PEM RSA private key of at least 2048 bits, with which sign-in's access and refresh tokens are signed | Read by the composed server in development and test, from its file; S/P slot when sign-in is served | API/environment | Nathan account; App Builder preparation | Yes | SV5's later sessions and P11: a served sign-in and managed rotation |
| `GLOW_DATABASE_MIGRATION_SECRET` | Separate app migration credential reference | Not consumed by P03 validator/runtime | P11 migration job only | Nathan account; app DB operator unresolved | Yes | P11 reviewed ledger/target and migration privileges |
| `GLOW_BROKER_SECRET` | App-only broker credential reference | Future redis definition | App API/worker/environment | Nathan account; App Builder preparation | Yes | Isolated broker, no shared Redis reuse |
| `GLOW_HDE_API_TOKEN` | App-issued supported HDE access credential | Future compatibility definition | App API/worker/environment | Nathan account; HDE issuer | Yes | A01 explicit supported contract and operation rights |
| `GLOW_MEDIA_API_TOKEN` | Scoped media service credential | Future media definition | App API/worker/environment | Nathan account; App Builder preparation | Yes | Cloudflare scope/access and lifecycle proof |
| `GLOW_MAIL_CREDENTIAL` | Opaque mail transport credential | Future mail definition | App API/worker/environment | Nathan account; App Builder preparation | Yes | Mail account/domain/transport decision |
| `GLOW_CHAT_API_SECRET` | Server-side chat signing/verification credential | Future chat definition | App API/worker/environment | Nathan account; App Builder preparation | Yes | A08 provider permission proof; never mobile |
| `GLOW_PUSH_ACCESS_TOKEN` | Server-side Expo push credential slot | Future push definition | App worker/environment | Nathan account; App Builder preparation | Yes | Expo account/security/native delivery proof |
| `GLOW_MONITORING_TOKEN` | Reserved external monitoring credential | Not required while disabled | App service/environment | Nathan account; App Builder preparation | Yes | Monitoring provider decision; no exporter implemented |
| `GLOW_BILLING_WEBHOOK_SECRET` | Reserved provider event-verification secret | Billing remains forbidden | App API/environment | Nathan account; App Builder preparation | Yes | A06 decision + provider verification/replay and P11 |

`FORBIDDEN_CONNECTION_NAMES` is the executable inherited-variable denylist. It
covers database URLs/PostgreSQL connection fields, Redis/broker/Celery values and
legacy/current HDE URL/key/token names. Any presence rejects before value access.
It is defense in depth, not a universal detector of credentials disguised as
arbitrary platform names. Secure deployment must supply an explicit minimal
service environment and verified ownership instead of inheriting shared settings.

## The composed server's loader (SV5 A2)

`services/api/glow_server/` composes the slices (sign-in, profiles, discovery,
chat, notifications) into one server, beside the served runtime, whose routes,
entrypoint and image do not change: the image still copies `glow_api` and `glow_domain`, installs
`requirements.lock` and starts `glow_api.runtime`. The composed server starts only
through its own loader (`glow_server.loader`), in **development and test only**:
`staging` and `production` are refused (`runtime_activation_unavailable`) before
the loader reads anything else. Its entrypoint is `python -m glow_server.runtime`, on
loopback only. The [SV5 brief](../planning/sv5-composed-server-worker.md), D2 to
D7, decides all of this.

**The names it reads.** The profile's own names above (`GLOW_ENV`, the feature and
adapter names, `GLOW_ALLOWED_HOSTS`, the timeouts), `GLOW_PERSISTENCE_ADAPTER`
(which must be `postgresql`), `GLOW_SERVICE_ROLE` (`api` by default or
`worker` for the outbox process), and six names of its own, which
live in `glow_server` and in no list the served runtime reads, so that runtime
refuses each (`unknown_glow_variable`):

| Name | What it is | Rule |
|---|---|---|
| `GLOW_DATABASE_HOST` | Where PostgreSQL listens | `127.0.0.1`, `localhost`, `::1`, or the absolute directory of a local socket: one path of letters, digits, `.`, `_` and `-` between slashes, with no slash at its end. A list of hosts and anything else is refused |
| `GLOW_DATABASE_PORT` | Its port | 1 to 65535, ASCII digits |
| `GLOW_DATABASE_NAME`, `GLOW_DATABASE_USER` | The database and the role | A plain PostgreSQL identifier of at most 63 characters |
| `GLOW_DATABASE_IDENTITY` | The identity the database must carry as its comment | `glow-app:` and 16 to 120 lower-case letters, digits, `.`, `_`, `:` or `-`. Not a secret, and never printed |
| `GLOW_SECRETS_DIR` | The directory of the secret files | Absolute, a real directory (no symbolic link), owned by the server's user, with no access for anyone else |

`PORT` (1024 to 65535, default 8000) chooses the loopback port. No argument, no
`GUNICORN_` or `LISTEN_` variable and no other settings module is accepted: a socket
handed over by `LISTEN_FDS` would take the place of the loopback address. Gunicorn's
control socket is off. These four are checked before the loader runs, so a start they refuse opens
no secret file.

**The names the server is given.** The entrypoint starts the server with the names the loader
reads, `DJANGO_SETTINGS_MODULE`, and the few any process needs: `PATH`, `HOME`, `LANG`, `LC_ALL`,
`TZ`, `TMPDIR`, `PYTHONDONTWRITEBYTECODE` and `PYTHONUNBUFFERED`. Each is read by its own name.
Whatever else the entrypoint inherited is neither read nor passed on, so the server that runs does
not hold it.

**No connection URL.** A connection URL, a libpq name (`PG…`), every inherited name
of the denylists above and every secret slot set as a variable is refused by
presence, before its value is read.

**The secrets** come from one file each in `GLOW_SECRETS_DIR`, named as its slot,
behind a small port (`glow_server.secret_files`), and each is read once for a load. An
entrypoint and the Django process it becomes each load:
`GLOW_DJANGO_SECRET_KEY` (one line of at least 50 characters, never one of the two
placeholders this repository commits), `GLOW_DATABASE_RUNTIME_SECRET` (the role's
password, one line of at least 16 characters) and `GLOW_JWT_SIGNING_KEY` (above).
A file must be a regular file (no symbolic link), owned by the server's user,
readable by no one else, not empty and at most 16,384 bytes. Its text is ASCII
only; a one-line secret has no space inside it, and at least five different
characters. The database's password never enters Django's settings: the server's own
database backend hands it to the driver.
`SECRET_KEY` and the signing key must be settings, because Django and allauth read
them there; no configuration object prints one, and `diffsettings` is refused under
the server's settings.

**How it signs in to the database.** By SCRAM-SHA-256 only (`require_auth`): a
database that would let the role in by trust or peer, or that asks for the password in
clear or as MD5, is refused, and the password is not sent. The settings' `OPTIONS` may
hold `sslmode`, `gssencmode`, `connect_timeout` and `application_name` only; any other
key is refused (`database_settings_changed`).

**How long the database may take** (SV5 B; the brief's D10; provisional). Every connection carries
three timeouts and TCP keepalives. The server's own database backend gives them to the
driver, in the connection's options, so no connection is without them and no setting can
name them (`glow_server.connections`):

| | A wait on a lock | A statement | A transaction left idle |
|---|---|---|---|
| The server, by the request timeout `T` (`GLOW_PROVIDER_TIMEOUT_SECONDS`) | two fifths of `T` | three fifths | four fifths |
| … at 1 s | 0.4 s | 0.6 s | 0.8 s |
| … at 10 s, the default | 4 s | 6 s | 8 s |
| … at 30 s, held to the worker's | 5 s | 15 s | 24 s |
| The worker, and the two sweep commands | 5 s | 15 s | 30 s |
| `migrate` | none | none | none |

- **The server's always end before its request timeout, the lock's first,** so the member gets an
  answer: otherwise the watchdog kills the process while the database still waits. Each bounds one
  wait or one statement, not the request, so a request that waits several times can still reach
  the watchdog.
- **At the default they are above the longest wait a reviewed case relies on,** 3 seconds (the
  ordering suite's send that waits on a lock until its session has expired), and so is the
  worker's. The server's are from 8 seconds up. PostgreSQL looks for a deadlock after 1 second,
  so from 3 seconds up a deadlock is still answered as one.
- **Keepalives:** a silent connection is asked after 10 seconds, then every 5, and given up after 3
  without an answer; data the other end never acknowledges is given up after the statement's
  timeout (`tcp_user_timeout`). They do nothing on a local socket.
- **`migrate`** is the server's own command under these settings: Django's, with no timeout.

**How long a connection lives.** `CONN_MAX_AGE` is 0 and `CONN_HEALTH_CHECKS` is on for the
server: one connection for each request. The worker's set names no age, since a worker has no request at
whose end Django would close it (under the composed server's own settings a command keeps theirs); before each pass, before each push and each discard of a
retired token, and after each provider call, it asks the connection itself and replaces one that
does not answer (`usable_connection`). A connection whose
set-up fails is closed, in any thread, and the first error is the one raised.

**Every refusal is one fixed code** that may name a variable or a slot, and never
holds a value or a path. The entrypoint prints one line,
`{"event": "runtime_refused", "code": …, "names": […]}`, and exits with status
78. The loader's own codes: `runtime_activation_unavailable`,
`environment_required`, `environment_unsupported`, `persistence_required`,
`database_setting_required`, `database_host_not_local`, `database_port_invalid`,
`database_identifier_invalid`, `database_identity_malformed`,
`api_role_required`, `worker_role_required`, `chat_provider_mismatch`, `secrets_dir_required`, `secrets_dir_invalid`,
`secret_missing`, `secret_not_private`, `secret_empty`, `secret_malformed`,
`mail_required`, `sample_adapter_refused`, `adapter_unimplemented`,
`feature_unknown` and `loader_required`; the entrypoint's: `arguments_unsupported`,
`server_override_unsupported`, `settings_override_unsupported` and `port_invalid`;
and the profile validator's own codes above, such as `inherited_connection`.

**The one table of adapters** (`glow_server.adapters.FEATURE_ADAPTERS`) fills every
Django setting through which a slice reaches something outside the server. The
server's settings name none of them themselves:

| Feature | Django settings its adapter fills | In development and test |
|---|---|---|
| `compatibility` | `GLOW_DISCOVERY_COMPATIBILITY_FIXTURE`; and `GLOW_PROFILES_CHART_RESOLVER`, the worker's chart step's | The fixture's synthetic "ready" case; and a chart stand-in that resolves any birth input with a time |
| `media` | `GLOW_PROFILES_MEDIA_PORTS` | The sample photo ports, over one in-memory store |
| `mail` | `EMAIL_BACKEND` | The fixture mail backend, which records each message |
| `chat` | `GLOW_CHAT_TEXT_READER`; and `GLOW_IDENTITY_CHAT_PROVIDER`, the provider's name the writers store, whether chat is on or off | The fixture chat provider (`fixture`) |
| `push` | `GLOW_NOTIFICATIONS_TOKEN_STORE`, `GLOW_NOTIFICATIONS_PUSH_TRANSPORT` | The fixture token store and transport |
| (always) | `CACHES` | Django's database cache, table `glow_server_cache` |

A feature that is on takes the adapter its variable names. A sample is given in
development and test only: the table itself gives no sample, and none of Django's
in-process backends (`locmem`, `dummy`, `console`, `filebased`), for `staging` or
`production`; a planned live adapter is refused as unimplemented. A feature that
is off names no adapter: its settings stay unset, what needs it answers
`provider_unavailable` (with compatibility off, a discovery page answers with the
state `unavailable` and no items), and the server says so once at its start by a
declared `feature_off` event. **Mail cannot be off:** no one can sign up without it, so
the server refuses to start (`mail_required`). Each photo, chat, push and chart
sample is one instance for the whole process; the mail backend and the compatibility
fixture are made at each use.

**What changing `SECRET_KEY` does.** Django signs each session's stored data with
it, so every session stops verifying: every pending sign-up, verification and
reset ends, and every signed-in member signs in again. Every discovery cursor
issued before stops being accepted, and recommendations get another order among the people who fit a
member alike, on their next fresh page (SV3-P; `glow_discovery/keys.py`): the order of the day
changes once more that day, and nothing stored does. Broader discovery's order of the day changes
with it (AC3-A; the same file's `explore_order`), on the next fresh page. The count of every limit that the shared cache
holds, which are allauth's (sign-in, sign-up and the rest), starts again, because the cache stores
each key as a digest keyed with it (below). The change limits' counts are rows of
their own and stay (`ProfileChange`; SV2-L). Passwords
are not affected. The digests of the values members left, in the same table,
match nothing made under the new key, so a return to a value left before the change
goes unseen by the review; no change limit moves, since a limit counts times and not
digests. No fallback key is configured, so there is no overlap between
an old key and a new one. The signing key is separate: changing
`GLOW_JWT_SIGNING_KEY` makes every access and refresh token issued before it
unverifiable.

**The database's identity** ([ADR 0004](../adr/0004-app-database-placement.md),
decision 2). On every new connection, before any statement of the app's, the
server reads the comment of the connection's own database, and closes the
connection and refuses unless the whole of it is `GLOW_DATABASE_IDENTITY`. Whoever
creates a database for the app sets that comment (`COMMENT ON DATABASE … IS
'glow-app:…'`). The refusal names no value. `dbshell` is refused, since it would
start `psql` outside that check. Transactions are READ COMMITTED.

**The shared cache** (D7). allauth counts its limits, sign-in's and sign-up's among them, in Django's cache;
the composed server's is Django's database cache, in one table made by a reviewed
migration (`glow_server` 0001), so that every server process counts in the same
place. Each stored key is an HMAC-SHA256 of allauth's key under `SECRET_KEY`, so
no network address and no digest of an email address reaches the table. The cap
is 1,000,000 rows, where Django's default of 300 would let a caller with a few
addresses clear another member's count. `ATOMIC_REQUESTS` is off, since a rollback
would undo a count. Two exceptions (DM-107): a lock row left by a process that
stopped while holding it can be taken by two requests at once after its 10
seconds, so that limit can be passed by one; and Django swallows a database error
while a count is written, so that attempt is not counted. Django stores each
value as a Python pickle, so whoever can write this table can run code in the
server: no role but the app's own may write it.

**One process, one thread.** The entrypoint starts Gunicorn with one `sync` worker
and one thread, since the samples keep their state in one process's memory; the
request timeout is `GLOW_PROVIDER_TIMEOUT_SECONDS` (10 seconds unless set). The
worker is never recycled by a request count. A request that exceeds Gunicorn's watchdog
can still kill this process. Its replacement loses the in-memory samples. Run the journey
with the server and worker loop in one process and start fresh after such a loss.

**Answers and the log.** Every answer Django gives is JSON: an address no slice serves, a
request Django refuses itself (a wrong host, a body over 16,384 bytes, a malformed
one) and an uncaught error each get the contract's `Error` with no detail. A timeout, a deadlock or a
lost connection to the database that reaches the server's handler is 503 `provider_unavailable`,
retryable; a slice's own transaction answers one itself, retryable too. allauth's routes have no
request key, so a repeat there may not complete: the
[contracts guide](../architecture/production-contracts.md) says what the app does. Any other
uncaught error is 500, not retryable. No middleware sends `X-Frame-Options`: no answer is a page.
A request Gunicorn refuses itself (a request line over 2,048 bytes, a header over
4,096 or more than 32 of them, a bad method) gets Gunicorn's own short HTML page.
`/health/live` answers 200; `/health/ready` answers 200 only when the database is
reachable, is the app's own and has every migration applied, and otherwise 503
with no detail. Each log line is one declared event; a request is named by the URL
that matched it, from a closed set, so no path parameter is logged.

### The composed worker

Use `GLOW_SERVICE_ROLE=worker` and `python -m glow_server.worker_runtime` in development or
test. This validates the configuration, fixes the settings and runs the `run_worker`
management command. The command also compares the adapter's name with
`GLOW_IDENTITY_CHAT_PROVIDER`. The chat table entry supplies both the provider factory and the
name. A wrong startup exits 78. No broker is required. The optional future Redis profile retains its own secret slot.

**Four doors check the role:** the two entrypoints (`glow_server.runtime` requires `api`,
`glow_server.worker_runtime` requires `worker`), the WSGI module (`glow_server.wsgi`, `api`) and
the worker's command (`run_worker`, `worker`). Django's own application factory
(`django.core.wsgi.get_wsgi_application`) is not one: called directly, it builds an HTTP
application under the worker's role too. Start the server and the worker only by their entrypoints.

Each new worker connection verifies the database and immediately tries a session advisory
lock. A contender closes its connection and waits one second. Each pass checks ownership
in `pg_locks` without acquiring again. The lock has the lifetime of that connection, including
when a provider call is in flight. A new worker then respects the live event lease. A stale
receipt cannot overwrite a later attempt. A worker that lost its connection learns of it before
its next push or its next discard of a retired token, and makes neither if another worker has the
lock. A photo's step makes its calls inside its own transaction, so it finishes them first.

SIGTERM finishes the step in hand; an idle worker stops within about a second. Another SIGTERM
after the loop has ended, while the process is on its way out, ends it by that signal and not with
status 0; its work is done by then. A kill can
leave a lease. In chat the event then waits as after a recorded failure, 30, 60, 120 or 240
seconds counted from the lost attempt's start, and never less than the lease. After the fifth
attempt it ends when the lease does.

All limits are provisional. The scheduler is in `glow_server/worker.py`.

| Work | Limit | Reason |
|---|---|---|
| Idle or busy elsewhere | Wait 1 second | Bound idle polling while keeping chat latency low |
| Chat and push including logout | 10 events per lane per pass | Give each lane a turn during bursts |
| Each photo wake-up lane including policy | 5 events per pass. One that failed waits 60 seconds, and then has at least one of the five places | Limit synchronous sample work, and let neither failed nor new events hold the other |
| The chart wake-up lane | 5 events per pass, as a photo's, with no bound for an hour | One provider call each |
| Birth inputs still `pending` | 5 IDs every 60 seconds, at least 60 seconds old | Leave a new input to its event, and ask again a minute after an outage. At most 300 an hour from this sweep, for a provider whose limits are not known; the wake-ups' calls come on top |
| Events with no effect | 100 per pass | Amortize a single conditional update |
| Each photo state but the recheck | 5 IDs every 60 seconds, at least 60 seconds old | Give new events time to run and bound repeated calls on unchanged state |
| The photo recheck | 5 IDs every 60 seconds, whatever their age | A member who reorders photos cannot put one off |
| Notification sweep | Every 60 seconds, 500 candidates per step | Catch expired sessions and retry disposal without an unbounded scan of rows to change |
| Retention | Every 3,600 seconds, 500 primary rows per removal plus dependent ledger rows | Reclaim space away from the fast poll |
| Delivery lease | 30 seconds, reserve 1 second before each synchronous sample call | Leave time to obtain a receipt and skip a push with too little time left |
| Delivery retry | 5 attempts with 30, 60, 120 and 240 second waits; chat's are the same after a lapsed lease | Span 450 seconds before exhausting a transient failure |

**One failed wake-up holds no other** (SV5 C2; DM-116). An event whose step or settlement raises is
left out of its lane's page for a minute, and the later ones have their turn. Then it has a place in
the page again, whatever else waits. The list is in the worker's memory: a restart tries each of
them once more at once. A page of failures alone is not work done, so the worker still pauses. A
step's lost session ends its lane's turn, whether the step raised or answered `error`. The later
lanes go on, on a new connection that has checked the database and taken the lock (DM-117). A
foreign database, a lock another worker has or a connection that cannot be renewed ends the pass.
Failed wake-ups come back in the order they failed. The warning does not say whether anything was
committed: a settlement can commit and its answer be lost. The event's row says it.

**An event ends after five attempts only when its end can be recorded.** One whose own transaction
fails is counted in a second one. If that fails too, nothing is counted, the lane waits, and
the log says `record_failed` at each pass. The lane goes on when the fault ends. A fault that stays
on one event has no end of its own and holds its lane, in chat every conversation: an operator
ends it.

**The samples' promises hold for one process, from its start to its end.** The token store holds
each token until its discard, and the push transport sends no push twice, only in that process's
memory. Another process, or the same one started again, has empty samples: it can settle
durable work against them, acknowledge the discard of a token it never had, and accept a push a
second time. Give a worker that runs by itself a fresh database
([local development](local-development.md)).

Scheduled steps are due on first use and measured from completion. A publication of the
photo check toggle can wake a recheck page immediately, including recent approvals.
The worker pages independently by photo ID through quarantine, unrestricted review,
removal awaiting purge and, while checking is on, approvals made while it was off.
Only purge accepts inactive owners. A hold, undecided check or unavailable store leaves
the photo eligible for a later pass. Missing ports leave the event pending. Other policy
publications need no recheck.

**How long an unchecked photo stays shown** once the photo check is switched on: the recheck asks
about five photos a minute, the first five at once, so the last of N is first asked about after
60 × (N/5 rounded up, less 1) seconds, plus the time the work takes: 199 minutes for 1,000. There is
no end while the check answers undecided or a hold
stands. A member who changes the order of their photos does not put it off: the recheck does not ask
how old the photo's row is (SV5 C2).

**The chart step** (`glow_profiles/chart.py`; SV5 C2) asks the `compatibility` feature's resolver
about a new birth input, outside any transaction, and then, with the account, the revision and the
onboarding consent checked again under the locks, writes the mapping and the input's state. A
resolved chart is what makes a complete profile visible. `ambiguous` and `unsupported` are final
until the member changes the input. Any other answer, and an outage, leave the input `pending`: it is
asked about again under the same key, and nothing marks it `unavailable`. With the feature off the
event stays pending too. The stand-in is for development and test and says nothing about HDE.

The owner table in `glow_server/registry.py` gives each event type one lane. A disabled feature is announced once and its lane stays off.

**One-shot sweeps.** The command wrappers open and close connections. The worker calls
the steps directly to keep its lock. Failure of one step leaves the others their turn. A step
that failed whole is counted in `steps_unknown`, and makes a one-shot command exit unsuccessfully.
A row that failed inside a step that went on has its own count (`sessions_failed`,
`registrations_failed`, `discards_waiting`, `discards_unknown` and `discards_unreached`), waits
for a later run, and does not change the exit status.
An unavailable database can end a pass. A foreign identity ends the run immediately
with `identity_mismatch`. A one-shot command reports `database_unavailable` when it
cannot establish a connection.

- **`python -m django notification_sweeps`:** the expired sessions, the inert registrations, the
  notification ledger's retention and the pending token discards
  ([data model](../architecture/data-model.md)). A failed step increments `steps_unknown`
  and the command ends with `sweep_incomplete`.
- **`python -m django retention_sweeps`:** five tables that would otherwise only grow, at most 500
  primary rows of each plus their ledger rows per run, the oldest first, each in a transaction of its own. A primary row
  another transaction holds is left for the next run; the events step waits for a ledger row another one holds, up to
  the connection's lock timeout, and then fails alone. It refuses unless the loader ran
  (`loader_required`), and ends with `retention_incomplete`, its counts printed, if a step failed. The
  step for the counted changes reads its setting first (`profile.change_limits`, below) and holds it
  until its rows are gone, in one transaction (DM-120). So a publication that arrives waits for one
  statement, and the step waits for a publication already begun, up to its connection's lock timeout
  (5 seconds), then goes by the new numbers. A setting that is missing or broken, or whose content a
  publication would refuse, and a wait past that timeout, each fail that step alone, with no row taken.

| Table | Removed | Never removed |
|---|---|---|
| Request keys (`IdempotencyRecord`) | Past `expires_at` (24 hours after the command) | |
| Django's sessions (`django_session`) | Past `expire_date` | |
| The shared cache (`glow_server_cache`) | Past `expires` | |
| Outbox events, with their notification ledger rows | `delivered` 30 days ago (provisional; A05) | `message_submitted`, which chat's history, list, unread count and read cursor are read from; any event that is not `delivered`, `dead_letter` above all; and a type the sweep's own list does not name (`events_unlisted` counts those) |
| Counted changes (`ProfileChange`; SV2-L) | The digest of the value left, once the review's days are over (90 at launch; `digests_cleared`). The row, once it is also older than its field's days (30 at launch; `changes_removed`); a marked one waits 180 days for P07's review, or its field's days if those are more (provisional; A05) | A correction of the birth details (the field `birth_date`), whose limit has no window |

How to start it, and its proof: [local development](local-development.md) and the
[proof README](../../proofs/postgres-ordering/README.md), "The composed suite".

## The change limits' setting (SV2-L)

How often a member can change their own gender, orientation and relationship status (OD-64), and
correct their birth details by themselves (OD-103), is a setting, not a variable of this guide:
`profile.change_limits`, in the settings store with the other product choices
([data model](../architecture/data-model.md), `PolicyRevision` and `SettingVersion`). Migration 0016
seeds its version 1, and refuses to be reversed once a later version exists. A staff publication writes
the next one, which applies at once, to the changes already counted too, and makes no member's catalog
stale. **One exception (DM-120):** no publication brings back an account that a date under 18 has reset
and that has a correction counted, of any of the birth details (SV2-L2). None is left to it, whatever
`birth_date.corrections` says. **Before the console can lift this limit, or `birth_date.corrections` is raised above 1,** a known fault is closed
first: an old command can move a corrected date back and take another correction (the
[carried-items file](../planning/carried-to-later-items.md), "Carried to P07"). The code
holds the limits below, which no publication can cross: one that tries is refused by the limit's name,
with nothing written.

| Value | At launch | Fixed limits | The refusal's name |
|---|---|---|---|
| `fields.<field>.changes`, for gender, orientation and relationship status each | 2 | 1 to 5 | `change_limit_changes_1_to_5` |
| `fields.<field>.days`, the rolling window | 30 | 30 to 365 | `change_limit_days_30_to_365` |
| `birth_date.corrections`, of all the birth details together, with no window: the date, the time, its precision, the place, the time zone and its source. One save is one correction. The key keeps the date's name (SV2-L2) | 1 | 1 to 3 | `birth_date_corrections_1_to_3` |
| `review.returns`, the returns that make the pattern P07 reviews | 2 | 2 to 5 | `change_review_returns_2_to_5` |
| `review.days`, for the pattern, and after which the sweep clears a digest of a value left | 90 | 60 to 180 | `change_review_days_60_to_180` |
| A key for "looking for" | none | none can be added | `looking_for_has_no_change_limit` |

A member who needs more than the setting allows has support's lift, which moves no setting. The birth
details' is refused while the account holds no date.

## The discovery priorities' setting (SV3-P)

What a member's discovery priorities do (OD-87, OD-102) is a setting too: `discovery.priorities`,
in the same store. Migration 0018 seeds its version 1, and refuses to be reversed once a later
version exists: it looks before it changes anything, and again after it has waited for the pointer.
A publication applies to the next read, save and page. It is one of the settings a batch depends on,
so it also makes every member's batches stale, and each asks for a fresh page. It makes no catalog
stale.

| Value | At launch | Fixed limits | The refusal's name |
|---|---|---|---|
| `ranking`: recommendations are put in the order of the member's fit | on | on or off | `schema` |
| `zero_rule`: a category at 0 hides, both ways, the people whose number one it is | on | on or off | `schema` |
| `starting_importance`: what each category reads at for a member who has set nothing | 50 | 1 to 100 | `priorities_starting_importance_1_to_100` |
| `changes_a_day`: how many times a member can change their priorities in a UTC day | 10 | 3 to 50 | `priorities_changes_a_day_3_to_50` |

- **`ranking` off** leaves only a keyed order of the day, another one than with it on, so the two
  pages side by side do not show where a fit ends. Nothing stored changes, the zero rule stays, and
  each pair is still asked for. **Switch it off at once if HDE changes its band mix:** the cut that
  turns a level into a band holds only for the mix it has now.
- **`zero_rule` off** makes 0 leave the category out of the order and hide nobody. It is the only thing
  that ends what the rule lets one member work out about another (the
  [SV3-P brief](../planning/sv3-p-discovery-priorities.md), D8). No number here does.
- **`changes_a_day`** is for haste and cost. A lower number applies to the changes already counted that
  day. Clearing the priorities uses no change and is never refused for it.
- The ten categories, the cut and the rule's two directions are code, and no key is taken for them. The
  member's own read says which of the two switches is off.

## Sign-up's starting points (SV2-S)

What an answer to "looking for" starts a member with (OD-114) is a setting too:
`profile.starting_points`, in the same store. It has one entry for each main answer: its ID, the
finer answers that belong to it, a number one, and all ten categories, each with an importance and a
level or none. **So it is what makes an answer a main one.** Migration 0020 seeds its version 1,
beside version 2 of the "looking for" and orientation lists. It refuses to run where either list has
moved on, and to be reversed once any of the three has a later version, or an answer or a "show me"
set depends on it.

| At launch | Number one, 100 | 75 each | Finer answers |
|---|---|---|---|
| `romantic-relationship` | harmony | heat, comfort, communication | `long-term`, `short-term`, `casual`, `figuring-it-out` |
| `friendship` | comfort | harmony, communication, expansion | none |
| `professional-connection` | alignment | drive, consistency, communication | none |
| `creative-collaboration` | creativity | expansion, communication, drive | none |

Each of these has the level 100. The other six have an importance of 50 and no level, so they do not
count in the order.

| Fixed limit | The refusal's name |
|---|---|
| At least one main answer | `starting_points_name_a_main_answer` |
| Each answer once, as a main one or as a finer one | `starting_points_name_each_answer_once` |
| Each entry a whole set, as a member's own is: the ten, each number in its range, and a number one at least as high as every other | `starting_points_are_whole_sets` |
| No importance of 0, so that no start hides anybody by itself | `starting_points_importance_never_0` |
| Every answer that the version before it names, in the same place: as a main one, or beside the same main one | `starting_points_keep_each_answers_place` |
| Any other key, type or malformed ID | `schema` |

- **A publication moves no member.** Each keeps what they started with until their first main answer
  changes. It makes an older catalog stale, as a list's does, since the setting is the last of the
  catalog's; it makes no batch stale.
- **It and the list need not be published in step.** An answer that only one of the two names cannot be
  saved, and nothing else breaks. Put a new main answer in this setting first and in the list second.
- **An answer keeps its place for good** (DM-133). A new version may add answers, and change their order
  and their priorities. It may not drop one, move a finer one to another main one, or make a finer
  one main or a main one finer. Whoever answered before it would otherwise share an answer with people
  who mean something else by it, and the two would be shown to each other. An answer added by mistake, or
  in the wrong place, is left off the list, or retired there, and a new ID takes the right place.
- **All of this holds only while members may narrow "looking for"** (`profile.narrowing`). Switched off for
  that field, everybody's set counts as everyone: people are shown to each other whatever each of them
  looks for, and can like and match. That is what the switch is for, and no fixed limit refuses it.
- **A new meaning takes a new ID,** here and in each of the four lists. A label can be reworded, but
  everybody who gave that answer keeps it, under the new words too. No fixed limit can tell a better
  wording from another meaning.
- **Retiring an answer is the list's to do.** Whoever holds it keeps it and stays matchable by it. **Keep
  at least one live main answer in the list:** with none, nobody can save "looking for", and no fixed
  limit refuses that yet. **And give that list no pick limit of 1:** no finer and no second answer
  could then be saved, and no fixed limit refuses that either.

## Recommended's size (AC3-A)

How many people Recommended holds (the [AC3 brief](../planning/ac3-discovery-to-conversation.md),
D2; DM-157) is a setting too: `discovery.recommended`, in the same store. Migration 0021 seeds its
version 1, with the reason `DM-157`, and refuses to be reversed once a later version exists: it
looks before it changes anything, and again after it has waited for the pointer. A publication
applies to the next page. It is one of the settings a batch depends on, so it also makes every
member's batches stale, of both collections, and each asks for a fresh page. It makes no catalog
stale. A like and a pass read it with the selection's other settings, under both accounts' rows.

| Value | At launch | Fixed limits | The refusal's name |
|---|---|---|---|
| `size`: how many of the people drawn a batch of recommendations keeps, the best by the member's fit | 20 | 5 to 100, a whole number and never `true` or `false` | `recommended_holds_5_to_100` |

- **The cut comes after the sort.** A batch draws 100 eligible people at most, asks the
  compatibility port for each pair and keeps the first `size` in the order of the fit. So a smaller
  size asks for no fewer pairs.
- **Broader discovery draws for itself:** up to 100 of everybody else who fits, whether they were
  drawn for Recommended or not. For whoever has `size` people or
  fewer it is empty while that batch is good: everybody who fits them is recommended.
- **A size of 100** is the draw itself: Recommended then holds everybody drawn, as before AC3-A.
- The draw's 100, the page's 50 and the order's key are code, and no setting is taken for them.
  Nothing else is in the setting: another key is refused by the schema.

## Reproduce and later activation

From `services/api/` with the repository's pinned environment installed:

```bash
python -m unittest tests.test_configuration tests.test_configuration_profiles -v
```

Tests exercise valid offline future definitions, unconditional runtime refusal,
mandatory versus optional capabilities, source-value non-access, typed diagnostics,
protected/missing/incorrect target manifests, secret presence, hosts/origins and
retry bounds. Synthetic fixtures establish neither real resource ownership nor
credential validity. No copyable staging/production environment or fake credentials
are shipped. Before activation, wire maintained real adapters, verify all service
and data ownership, provision scoped secrets securely, prove security/health,
and complete the named P11 deferred cases. Never remove the runtime refusal merely
because offline validation succeeds.
