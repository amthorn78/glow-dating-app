# Environment inventory

This page is the one living home of the environment inventory (DM-03 E2, 25 September 2026). The variable inventory below moved verbatim from the frozen [Claude handoff](../continuity/claude-code-handoff.md) that day. App Planner 1 verified it from source on 24 September 2026, and it has not been re-verified since; its scope line says what was read. It gives exact code names, purpose, local/CI/deployment requirements, provisioning location and secret classification.

Safe local templates: [`services/api/.env.example`](../../services/api/.env.example) and [`apps/mobile/.env.example`](../../apps/mobile/.env.example). See [local setup](local-development.md) for their different loading behavior. The [configuration catalog](configuration.md) retains the detailed validator contract. Future provider slots are not active environment loaders; do not populate them until separately reviewed integration work introduces that behavior.

## Claude cloud environment `Glow app` (Nathan's settings, 24 September 2026)

This is one of Nathan's two dedicated app environments; the other is `Glow App - No Stream`, which holds no Stream variables. He assigns one to each new session, and every prompt names the one to start in (OD-36; see "Dedicated environment rule" below). A session's environment is fixed when it starts; switching environments requires a new session, and variable changes reach only sessions started afterwards. Any command in any session in this environment can read its variables, so values that are secret are recorded here by name only.

| Setting | Value |
|---|---|
| Network access | Custom, with "Also include default list of common package managers" checked. Allowed domains: `www.python.org`, `docs.expo.dev`, `*.stream-io-api.com`, `getstream.io`. **Observed on 27 December 2026** (`get_environment`, App Manager 18): the network is **unrestricted** now. When it changed is not known. **It is limited again before the next session that calls Stream** (DM-136), and until then no session starts here. The level is now called "Limited", with these four domains and "Allow package managers" checked: the setup script's other hosts are in that list |
| Setup script | `scripts/bootstrap-toolchain.sh`, pasted unchanged. Installs Node 24.19.0, npm 11.9.0, CPython 3.14.11 and uv 0.12.17, linked in `$HOME/.local/bin`. Paste again whenever the file changes, not only its pins. See [local setup](local-development.md#claude-code-cloud-sessions). **Current:** Nathan pasted M10's version (SHA-256 `7202aa6…`, merged in PR78 at `112ca7b`) into both app environments on 27 December 2026. In `Glow App - No Stream` App Manager 18 compared it by `get_environment`: the same, but for the last line's end. This environment's own script is not shown to a session of another one, so its paste is by his word, and the first session here says its versions first. **Before it:** Nathan pasted the M02 version (blob `450b3cf`, merged in PR18) on 25 September 2026. App Manager 3 verified it in a new session the same day: the ownership check printed 0 (the [M02 evidence record](../testing/evidence/2026-09-24-m02-claude-setup.md), "Setup script — first real run") [Corrected by M05, finding 35: this pointed at the current handoff, which no longer holds the check] |
| HDE variables | None. `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` and `PORT` belong only to the HDE environment |
| API credentials | TypeSafe, a **Bearer** credential for `api.typesafe.ai`, added by Nathan on 24 September 2026. Anthropic's proxy attaches it to requests for that host, so it is not an environment variable and commands cannot read its value. Any process in any session in this environment can still send authenticated requests to `api.typesafe.ai`, including candidate tests and install scripts. By policy only the manager's advisory reasoning-level scorer uses it; nothing enforces that |

### Stream development application (getstream.io)

| Variable | Value | Classification |
|---|---|---|
| `STREAM_APP_ID` | `1729640` | Nonsecret application identity |
| `STREAM_API_KEY` | `qdstwyevnyea` | Client-safe identifier; not sufficient to authenticate a user |
| `STREAM_API_SECRET` | Held only in the environment settings; never recorded | **Secret.** Server-side signing/administration credential. Never print, copy or log it, and never expose it to mobile code or `EXPO_PUBLIC_*` |

- This is Nathan's **development** Stream application. It is for sandbox testing with synthetic users only. Production needs its own Stream application and secret, stored separately.
- **No application code reads these names.** P06.1's sandbox harness (`proofs/stream-chat/`) reads them on the server side only. The app's runtime does not read them: P06.2's Stream adapter (`services/api/glow_domain/chat_provider_stream.py`) takes an injected client and reads no environment variable, and P11 decides how the runtime builds the client (the [P06.2 brief](../planning/p06-2-chat-integration.md), B2 design point c). [Corrected by M05, finding 35: this said the app's loader adopts them in P06.2; P06.2 left the runtime sealed.]
- The fixture API does not reject `STREAM_*` names, so existing checks are unaffected.
- **When the variables are present** (OD-36, 29 September 2026). `Glow app` holds the three variables; `Glow App - No Stream` holds none. Nathan assigns an environment to each new session, and every prompt names the one to start in: `Glow app` only for a session that calls Stream, `Glow App - No Stream` for any other. A session keeps the environment it started with. Until OD-36 the records described one environment, to which Nathan added the variables for each session that called Stream and then deleted them (OD-28, 25 September 2026). They were present when the I1 review started. The secret's replacement at P06.1's close (OD-28) is no longer tracked (OD-37); Nathan may replace it whenever he chooses, and a new value goes only into `Glow app`.
- **Observed on 28 September 2026** (App Manager 5; names only, values never read). Dev Manager 2's container, started at 16:16 UTC in this environment (`env_01TGqBtbRjaENChMrvToZLg3`), holds the three variables, after the last session that called Stream (I2b, 27 September). Nathan's environment list also shows a second environment, `Glow App - No Stream` (`env_01GAnJ5Rdi5k1wGvGUxJuDbe`, created on 26 September 2026). App Manager 5 runs in it, and its container, started at 19:41 UTC on 28 September, holds none of the three names and no HDE name. Nathan's answer of 29 September (OD-36) explains the observation: he keeps both environments and assigns one per session, so `Glow app` holding the variables is expected. On 29 September App Manager 5's container in `Glow App - No Stream` also showed the pinned toolchain: Node 24.19.0, npm 11.9.0 and CPython 3.12.14 from `$HOME/.local/share/glow-app-toolchain`, linked in `$HOME/.local/bin`, and the Setup-script ownership check printed 0. That environment's network settings, and which blob of `scripts/bootstrap-toolchain.sh` its Setup script holds, are not recorded here.
- Nathan's dashboard lookup of 25 September 2026 recorded the application's region (US East), mode (Development) and plan (Free Chat, $0, not a trial); see the [P06.1 brief](../planning/p06-1-chat-provider-proof.md).
- P06.1-I1 recorded the permission behavior and, with Nathan's permission, changed the application's configuration on 25 September 2026. It disabled guest creation, emptied the client roles' application grants and every role's grants in the default channel types, and added the `glow-match` channel type. The [P06.1 evidence record](../testing/evidence/2026-09-25-p06-1-chat-provider-proof.md) holds the before and after states and the restore command. Pricing and plan limits: the economics discovery of 28 September 2026 (the P06.1 evidence record); later configuration: P06.1-I2b's Video and Feeds lockdown (27 September) and P06.2 B2-C2 and B2-C3's re-application of both targets (23 October; the [P06.2 evidence record](../testing/evidence/2026-10-05-p06-2-chat-integration.md)). [Corrected by M05, finding 35: this said pricing stays unverified until P06.1-I2, which ran and closed on 29 September.]

## Environment-variable inventory

**Scope verified from source:** `configuration_profiles.py`/`configuration.py`, `runtime.py`, `settings.py`, `manage.py`/`wsgi.py`/`devserver.py`, mobile `app.config.ts`/development wrapper/config/context, Playwright, smoke scripts, Dockerfile and Foundation workflow. This inventories project-consumed/guarded names and explicit tooling variables, not every variable exposed by an OS or GitHub runner. No remote secret values were read. “Deployment” below describes blocked future requirements, not a deployable configuration.

Safe templates: [`services/api/.env.example`](../../services/api/.env.example) and [`apps/mobile/.env.example`](../../apps/mobile/.env.example). Only harmless fixture values are populated. Python does not auto-load dotenv; Expo uses its tooling and development wrapper. Never copy a broad shell/production environment into both processes: mobile-only `GLOW_*` names are unknown to the API and rejected. Secrets, even empty reserved slots, must be absent from the fixture API process. No deployment template with guessed keys is supplied.

### Current process/profile names

All names in this table are **nonsecret**. The “where set” column identifies source defaults, safe local templates, scripts or proposed future service-local configuration; it does not claim remote provisioning.

| Exact name | Purpose / current behavior | Where set | Local / CI / deployment requirement |
|---|---|---|---|
| `GLOW_ENV` | Environment enum, no default | API example or shell; CI API test env; smoke child | Required API local/CI `development` or `test`; staging/production refused |
| `GLOW_SERVICE_ROLE` | API/worker selector | Profile default `api` | Composed worker in development and test only. Served fixture runtime requires API |
| `GLOW_DEBUG` | Strict boolean; true rejects | Profile default false | Optional local/CI; never enable debug |
| `GLOW_SECURE_TRANSPORT` | Transport definition, no proxy implementation | Profile default false locally, true in future definition | Optional local/CI; future secure transport required |
| `GLOW_ALLOWED_HOSTS` | Exact comma-separated host allowlist | Loopback defaults; adds `testserver` in test | Optional local/CI; future service domain list required; cannot change bind address |
| `GLOW_ALLOWED_ORIGINS` | Exact origins definition, no CORS middleware | Profile default empty | Optional local/CI; future origins depend on staff/browser integration |
| `GLOW_PROVIDER_TIMEOUT_SECONDS` | Integer 1–30, watchdog/planning timeout | Profile default 10 | Optional local/CI; future adapter timeout not wired |
| `GLOW_RETRY_ATTEMPTS` | Integer 1–3 total attempts | Profile default 3 | Optional local/CI; no queue activated |
| `GLOW_RETRY_BUDGET_SECONDS` | Integer 1–120, at least timeout × attempts | Profile default 45 | Optional local/CI; offline definition only |
| `GLOW_PERSISTENCE_ADAPTER` | `disabled`; future `postgresql` definition | Profile defaults | Disabled local/CI; P11 runtime not implemented |
| `GLOW_BROKER_ADAPTER` | `disabled`; future `redis` definition | Profile default disabled | Disabled locally and in CI. Worker polls PostgreSQL. Optional Redis requires isolation |
| `GLOW_COMPATIBILITY_PROVIDER` | Fixture selector / future `hde` definition; in the composed server also the worker's chart stand-in | API example; default fixture locally | Optional fixture local/CI; live HDE unavailable |
| `GLOW_FEATURE_COMPATIBILITY` | Enable compatibility fixture | Profile default true locally | Must remain true for served fixture API; future adapter unresolved |
| `GLOW_FEATURE_MEDIA` | Media capability flag | Profile default false | Optional disabled local/CI; enabled future definition only |
| `GLOW_FEATURE_MAIL` | Mail capability flag | Profile default false | Optional disabled local/CI; enabled future definition only |
| `GLOW_FEATURE_CHAT` | Chat capability flag | Profile default false | Optional disabled local/CI; enabling served chat refuses |
| `GLOW_FEATURE_PUSH` | Push capability flag | Profile default false | Optional disabled local/CI; enabled future definition only |
| `GLOW_FEATURE_MONITORING` | External monitoring capability | Profile default false | Optional disabled; external adapter unavailable |
| `GLOW_FEATURE_BILLING` | Billing capability | Profile default false | Enabling rejected in all profiles pending A06 |
| `GLOW_MEDIA_ADAPTER` | Media definition label | Default disabled | Local/CI disabled; future `cloudflare` not installed |
| `GLOW_MAIL_ADAPTER` | Mail definition label | Default disabled | Local/CI disabled; future `smtp` transport unimplemented |
| `GLOW_CHAT_ADAPTER` | Chat definition label | Default disabled | Local/CI disabled; future `stream` not installed |
| `GLOW_PUSH_ADAPTER` | Push definition label | Default disabled | Local/CI disabled; future `expo` unimplemented |
| `GLOW_MONITORING_ADAPTER` | Monitoring definition label | Default disabled | External provider not selected |
| `GLOW_BILLING_ADAPTER` | Billing definition label | Default disabled | `revenuecat` planned only; billing forbidden |
| `GLOW_RAILWAY_PROJECT_ID` | Future canonical project UUID | Offline definitions/tests only | Forbidden local runtime; future owned manifest required |
| `GLOW_RAILWAY_ENVIRONMENT_ID` | Future app environment UUID | Offline definitions/tests only | Forbidden local runtime; app target unprovisioned |
| `GLOW_RAILWAY_SERVICE_ID` | Future app API/worker UUID | Offline definitions/tests only | Forbidden local runtime; protected service IDs rejected |
| `PORT` | Gunicorn artifact loopback TCP port | Default 8000; container smoke sets 8123 | Optional local/artifact CI; 1024–65535 only; no public bind |
| `DJANGO_SETTINGS_MODULE` | Django module selection | Entry points `glow_api.settings`; static checker selects `glow_persistence.static_settings` | Script-managed local/CI; artifact rejects alternate settings |
| `GLOW_APP_ENV` | Mobile build guard | Mobile example; wrapper defaults development | Required by app config, supplied by wrapper local/CI; release refused |
| `EXPO_PUBLIC_GLOW_MODE` | Public development mode, `fixture` or `server` (AC1-B) | Mobile example; wrapper defaults fixture; `server` in App journey checks | Required mobile config/runtime local/CI; client-safe, never secret; both are refused in a release build |
| `EXPO_PUBLIC_GLOW_API_BASE_URL` | Development HTTP origin | Commented mobile example / local Expo env; loopback in App journey checks | Required in `server` mode; unset for bundled fixtures; no live deployment meaning |
| `EAS_BUILD_PROFILE` | Mobile build guard | EAS tooling if present | Unset/development only; preview/production rejected |
| `GLOW_RENDERED_TESTS` | Enable internal web rendering target | Playwright child sets `1` | Browser tests only; absent in ordinary mobile/API runtime |
| `EXPO_PUBLIC_PROJECT_ROOT` | Expo-injected config directory | Expo SDK during rendered tests | Accepted only with rendered flag and exact directory match; not a user credential |

### Reserved secret slots — not current environment loaders

Every name below is **secret** in its intended future role. None is required for local fixture work or CI. **Do not set any of these environment variables now**, including empty strings: the current API rejects their presence. The offline validator takes a `secret_names` set containing names only; it never reads secret values. Future provisioning belongs in an approved secret store or service-local secure environment, separate by environment and role. These slots do not yet define a concrete credential format or provider wire contract.

| Exact name | Purpose | Future provisioning / requirement |
|---|---|---|
| `GLOW_DJANGO_SECRET_KEY` | Framework signing material | API secret store; future staging/production auth |
| `GLOW_DATABASE_RUNTIME_SECRET` | Restricted app runtime credential/reference | API/worker store; P11 schema/role verification required |
| `GLOW_JWT_SIGNING_KEY` | The composed server's token signing key, an RSA private key (SV5 A2) | Read from its file by the composed server in development and test (below); API secret store when sign-in is served |
| `GLOW_DATABASE_MIGRATION_SECRET` | Separate migration credential/reference | P11 migration job only; not consumed by current validator/runtime |
| `GLOW_BROKER_SECRET` | Isolated app broker access | API/worker store when future redis definition used |
| `GLOW_HDE_API_TOKEN` | Supported app-to-HDE credential | Server store after A01/A07; never copy protected HDE service secrets |
| `GLOW_MEDIA_API_TOKEN` | Scoped media service credential | API/worker store after media provider/permissions proof |
| `GLOW_MAIL_CREDENTIAL` | Mail transport credential | Server store after provider/domain selection |
| `GLOW_CHAT_API_SECRET` | Stream server signing/verification slot | API/worker store after P06 permission/account proof; never mobile |
| `GLOW_PUSH_ACCESS_TOKEN` | Expo push access slot | Worker store after push account/security choice and native delivery proof |
| `GLOW_MONITORING_TOKEN` | External monitoring credential | Not required while disabled; provider unresolved |
| `GLOW_BILLING_WEBHOOK_SECRET` | Billing event-verification slot | Forbidden until A06 and provider verification decisions |

### The composed server's own names (SV5 A2)

`python -m glow_server.runtime` reads these, in development and test only, beside the
profile's names above. None is a secret. But for `PORT`, which both read,
the served runtime (`glow_api.runtime`) and the image do not read them, and refuse each. The [configuration guide](configuration.md), "The
composed server's loader", gives each name's rule.

| Exact name | Purpose | Where set |
|---|---|---|
| `GLOW_DATABASE_HOST`, `GLOW_DATABASE_PORT`, `GLOW_DATABASE_NAME`, `GLOW_DATABASE_USER` | The app's own PostgreSQL database and role; the host is loopback or a local socket's directory | The developer's shell for a throwaway local database; the composed suite's job generates its own. No deployment sets them: the composed server is not deployed |
| `GLOW_DATABASE_IDENTITY` | The identity the database must carry as its comment (`glow-app:…`), read on every new connection | As above; generated for each CI run |
| `GLOW_SECRETS_DIR` | The private directory that holds one file for each of three slots: `GLOW_DJANGO_SECRET_KEY`, `GLOW_DATABASE_RUNTIME_SECRET` and `GLOW_JWT_SIGNING_KEY` | As above. The **files** hold secrets; the name does not. A slot set as a variable is refused |
| `PORT` | The loopback port (1024 to 65535, default 8000) | Optional |

`GLOW_PERSISTENCE_ADAPTER` must be `postgresql` for the composed server, and
`GLOW_FEATURE_MAIL` must be `true`. No connection URL and no libpq name is read: each is
refused by presence.

### Recognized forbidden connection names

These names are **denylist entries**, not supported connections. They must be absent locally and in current CI. There is no valid current deployment value. Where found in tests, only synthetic sentinels are used. URLs and credentials are potentially secret; host/port/database/user identifiers are connection metadata that can still be sensitive.

| Exact names | Intended meaning / secrecy | Current setting and requirement |
|---|---|---|
| `DATABASE_URL`, `GLOW_DATABASE_URL`, `DATABASE_PRIVATE_URL` | Credential-bearing database URLs; secret | Never set; connection refused by presence |
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` | PostgreSQL connection metadata; not authenticators | Never set in fixture process |
| `PGPASSWORD` | PostgreSQL password; secret | Never set |
| `REDIS_URL`, `REDIS_PRIVATE_URL`, `BROKER_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND`, `GLOW_BROKER_URL` | Broker/result endpoints potentially containing credentials; secret | Never set; no broker/Celery implementation |
| `HDE_API_URL`, `HD_API_BASE_URL`, `GLOW_HDE_API_URL` | Legacy/current HDE endpoint metadata; no secret value assumed | Never set; no live adapter |
| `HDE_API_TOKEN`, `HD_API_KEY`, `GEO_API_KEY`, `GLOW_HDE_API_TOKEN` | HDE/geodata credentials; secret | Never set; last name also reserved above |

[Added by M05, finding 22; updated by DM-98] Besides the exact names above (`FORBIDDEN_CONNECTION_NAMES` in `services/api/glow_api/configuration_profiles.py`), the API has refused since SV4 A1 (its brief's D7) seven more names and every name beginning `PG`, `POSTGRES_`, `REDIS` or `STREAM_` (`FORBIDDEN_INHERITED_NAMES` and `FORBIDDEN_INHERITED_PREFIXES`), by its presence, before any value is read; the disposable-database proof's environment check holds copies of both lists, pinned equal to the API's. So at integration the database's and Stream's credentials reach the API only under names it is changed to read, never under libpq's `PG*` names, Railway's database and Redis names or Stream's `STREAM_*` names (OD-18). Before SV4 A1, on 26 October 2026, `load_configuration` with `GLOW_ENV=test` accepted `DATABASE_PUBLIC_URL`, `PGPASSFILE`, `PGSERVICE`, `POSTGRES_PASSWORD`, `REDIS_PUBLIC_URL`, `REDISPASSWORD` and `STREAM_API_SECRET`, each set to a dummy value. The effect is contained: the dummy database backend and the driver-less image cannot connect. The disposable-database proof refuses every `PG*` name.

[Added by M05, finding 46] **Proof harness names.** The P06.DB proof (`proofs/postgres-ordering/glow_ordering_proof/environment.py`) reads `PROOF_DB_HOST`, `PROOF_DB_PORT`, `PROOF_DB_NAME`, `PROOF_DB_USER`, `PROOF_DB_PASSFILE` and `PROOF_DB_MARKER`, set only by the database proof jobs, each for its own disposable database (one job per suite since SV4 A0) and never a repository secret. The Stream SDK's own `STREAM_*` names that the harness leaves to the SDK are recorded in the P06.2 evidence record (Stage B2) and the P11 plan's pool-settings item.

Every `GUNICORN_*` name is rejected by the artifact entrypoint, unknown `GLOW_*` names by the API, and unapproved `EXPO_PUBLIC_*` names by mobile config/API. `EXPO_PUBLIC_STREAM_SECRET`, `EXPO_PUBLIC_HDE_API_TOKEN` and `EXPO_PUBLIC_UNKNOWN` occur only as negative-test examples; they are never supported configuration. No code reads a Stream API key, app ID, region, channel type, token URL or webhook URL. Since 24 September the `Glow app` cloud environment provides `STREAM_APP_ID`, `STREAM_API_KEY` and `STREAM_API_SECRET` for Nathan's development Stream application; see [environment inventory](environment-inventory.md#stream-development-application-getstreamio). P06.1's sandbox harness in `proofs/stream-chat/` reads them on the server side only; wiring them into the app's runtime belongs to P11, since P06.2 left the runtime sealed [Corrected by M05, finding 35: this said wiring belongs to P06.2, after the proof; P06.2 merged without it (the P06.2 brief, B2 design point c)].

### Tooling variables explicitly used by the repository

All are nonsecret except that the GitHub token is an ephemeral platform credential. None is a provider credential.

| Exact name | Purpose / where set | Local / CI / deployment requirement |
|---|---|---|
| `GLOW_SMOKE_PYTHON` | Smoke harness interpreter path; defaults to `services/api/.venv/bin/python`; removed before API spawn | Optional locally; CI sets `python`; not an API/deployment variable |
| `PYTHONPATH` | Contract test import path | Test shell/CI uses `.` from API directory; not deployment config |
| `EXPO_OFFLINE` | Installed-SDK/offline Expo checks | CI/mobile checks and Playwright set `1`; optional other local work |
| `CI` | Noninteractive Expo test mode; GitHub runner and Playwright child `1` | Local browser harness/CI only |
| `BROWSER` | Suppress browser auto-open; Playwright child `none` | Browser harness only |
| `PYTHONDONTWRITEBYTECODE` | Disable Python bytecode writes; Dockerfile `1` | Artifact only |
| `PYTHONUNBUFFERED` | Unbuffered process logs; Dockerfile `1` | Artifact only |
| `PIP_DISABLE_PIP_VERSION_CHECK` | Suppress pip version check; Dockerfile `1` | Image build/runtime tooling |
| `TZ` | UTC process timezone; Dockerfile `UTC` | Artifact only |
| `COMPARE_BASE`, `COMPARE_HEAD`, `IS_PULL_REQUEST` | Immutable comparison IDs and diff mode; Foundation scope-step environment from GitHub event | CI only; classifier CLI uses equivalent arguments locally |
| `GITHUB_OUTPUT` | Runner-owned step-output file; GitHub runner, used by classifier | CI only; never a secret/value dump target |
| `RESULTS` | Serialized job conclusions for Foundation gate; Workflow `toJSON(needs)` | CI only; no application input |
| `RUNNER_TEMP` | Runner-owned temporary directory; stores the extracted trusted classifier | GitHub CI only; never candidate-controlled storage |
| `GITHUB_REF` | Runner event ref; selects main-push versus feature-push policy source | GitHub CI only; comparisons still use immutable SHAs |

The workflow's platform `github.token` is handled by checkout with `persist-credentials: false`, read-only contents permission and no exposure to application code. No project API secret is configured or needed in these jobs. OS/tool-inherited variables are not an approved deployment secret mechanism.

### Claude cloud environments

- **HDE-shared environment.** App Manager 1 ran in the Claude cloud environment shared with HDE work. It injects `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` and `PORT` (names observed on 24 September 2026; values never read). The fixture API correctly refuses to start there with `inherited_connection`.
- **Dedicated environment rule** (OD-36). Every Glow app session, whether manager, Dev Manager, implementation or review, runs in one of Nathan's two dedicated app environments. He assigns one to each new session, and every prompt names the one to start in:
  - `Glow app`, which provides only the Stream development variables, for a session that calls Stream. It uses `scripts/bootstrap-toolchain.sh` as its Setup script, and its settings are in the [environment inventory](environment-inventory.md#claude-cloud-environment-glow-app-nathans-settings-24-september-2026);
  - `Glow App - No Stream` (`env_01GAnJ5Rdi5k1wGvGUxJuDbe`), which holds no Stream variables, for every other session: managers, the Dev Manager and offline sessions (DM-07 item 6 (c)). What is known of its settings is in the Stream section's observation above. [Added by M05, finding 42] Observed in the M05 review session on 26 October 2026, names and versions only: `$HOME/.local/bin` linked `node` v24.19.0, `npm` 11.9.0 and `python3.12` 3.12.14 from `$HOME/.local/share/glow-app-toolchain`, whose ownership check printed 0, so the bootstrap script's toolchain was installed there before the session started; no `STREAM_*`, `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` name was set. The environment's Setup-script setting itself was not read. Observed on 26 October 2026 in M04's implementation session and in App Manager 8's session, names only, values never read: `GITHUB_TOKEN` and `GH_TOKEN` are set. No app command needs either; M04's session ran every repository command under `env -i`, without them (the [M04 evidence record](../testing/evidence/2026-10-26-m04-branch-hygiene.md), section 1). Observed on 22 November 2026 by App Manager 13 (`get_environment`) and in A1-C1's session: the environment's network is **unrestricted**, with no allowed-hosts list, and it has a setup script (the toolchain) and one network secret, for `api.typesafe.ai` (the scoring skill's host); it holds no environment variable of its own. So the network limits in a prompt ("PyPI only") are the session's rule, not the environment's; nothing in it enforces them.

  Outside the cloud sessions (OD-40, OD-43): Nathan also has a CLI agent running in an open environment, where a task that fails in a cloud session because of the environment may succeed. The manager uses it as it sees fit, and Nathan sets its environment for each task. A prompt that uses it names it as the environment and the variables the task needs, and no others, and every rule here applies there too: the names-only check, no HDE variables, and a clean process environment for app commands. A prompt for it that carries a credential or a live provider action comes to the Dev Manager before Nathan runs it, as any other (the charter); since its network is open, the prompt also names the hosts the task may reach. Playwright and similar tool support can be implemented there (OD-57): the Chromium revision `@playwright/test` pins, which the cloud container cannot download, and a Docker daemon, which it does not have; `playwright install` stays forbidden in a cloud container.

  Neither has HDE variables. Never copy HDE variables into either. A session that finds HDE names present tells Nathan, never reads the values, and runs app commands only in a clean process environment ([local setup](local-development.md#claude-code-cloud-sessions)).
- **Residual risk.** Any command in a session can read every variable of that session's environment. An environment separates projects; it is not a boundary between commands. The two dedicated environments keep app sessions away from HDE's values, and `Glow App - No Stream` keeps the Stream development values out of sessions that do not call Stream. The Stream values are recorded by name only where secret.
- **Bootstrap script inputs.** The script itself references only `HOME` and `PATH` and prints no variable values. The tools it runs read their own standard settings, such as curl's proxy and CA-bundle variables, `TMPDIR`, compiler variables and `npm_config_*`. It reads no application, provider or database configuration.
