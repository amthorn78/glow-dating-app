# Local development for the Claude handoff

Use a real clone of `amthorn78/glow-dating-app`, not a reconstructed snapshot's Git history. Verify `git remote -v`, `git status --short`, `git fetch origin`, current main and open PRs before editing. Preserve unrelated changes. Repository access is the only credential needed for the current fixture baseline.

## Pinned tools and installs

Use Python **3.14.11**, Node **24.19.0** and npm **11.9.0**. The pins live in:

- `services/api/.python-version`;
- the `engines` and `packageManager` fields of `apps/mobile/package.json`, `packages/contracts/package.json` and `proofs/stream-chat/package.json` [Corrected by M05, finding 13: this line named only the first two files; `proofs/stream-chat/package.json` carries the same pins];
- `.github/workflows/foundation.yml` (`python-version`, `node-version`, `npm@…`);
- the `Dockerfile` Python tag.

There is no `.node-version` file. `scripts/bootstrap-toolchain.sh` carries the same pins, and `services/api/tests/test_toolchain_pins.py` fails, naming the diverging file, when any of them disagree. It has read `proofs/stream-chat/package.json` too since SV4 A0 [Corrected with M10's verification: this said that it does not]. No test holds the script's uv to the version that the API's README names. Do not upgrade pins during this migration.

Install the tools with your environment's normal trusted tool manager. On Linux x86_64 you can instead run `bash scripts/bootstrap-toolchain.sh`, which installs all three, and uv, from hash-verified downloads (see [Claude Code cloud sessions](#claude-code-cloud-sessions)).

**npm must be exactly 11.9.0.** Node 24.19.0 bundles npm 11.17.0. `apps/mobile/.npmrc` sets `engine-strict`, so `npm ci` for the mobile app fails with `EBADENGINE` (Required `{"node":"24.19.0","npm":"11.9.0"}`) until the pinned npm is installed; `packages/contracts` only warns. Install it into your Node installation first, as CI does (the bootstrap script already does this from a verified tarball):

```bash
npm install --global npm@11.9.0
```

From repository root, in a clean shell without inherited database/provider configuration, check the versions, then create the API virtual environment with `python3.14`. `python3` may be a different version; the Claude cloud container's `/usr/bin/python3` was 3.13.17 on 26 October 2026 [Corrected by M05, finding 35: this said 3.11; `python3 --version` in the M05 session, in `Glow App - No Stream`, printed 3.13.17].

```bash
python3.14 --version   # Python 3.14.11
node --version         # v24.19.0
npm --version          # 11.9.0
python3.14 -m venv services/api/.venv
services/api/.venv/bin/python -m pip install --require-hashes -r services/api/requirements-dev.lock
services/api/.venv/bin/python -m pip check
npm ci --ignore-scripts --prefix apps/mobile
npm ci --ignore-scripts --prefix packages/contracts
```

Install `apps/mobile` before running `packages/contracts`' checks. The contracts corpus test imports mobile source, so it fails until the mobile dependencies are installed. CI uses the same order (DM-02 B10).

Do not dump your environment to diagnose a configuration refusal. The API rejects even empty reserved secret/connection variables by presence. Use a dedicated process environment instead of copying HDE/Railway configuration. The full inventory, and the Claude cloud environment's settings, are in the [environment inventory](environment-inventory.md#environment-variable-inventory).

## API

```bash
cd services/api
cp .env.example .env
set -a
. ./.env
set +a
.venv/bin/python -m glow_api.devserver --port 8000
```

The standard-library loopback server performs no migration checks. Python/Django does **not** automatically read `.env`; the explicit shell loading above supplies the safe local example. `.env` files are ignored. `GET /health/live` returns 200, `/health/ready` deliberately returns 503, and `/api/v1/development/recommendations` serves synthetic smoke records. There are no real account/token/provider mutation routes. Stop with Ctrl-C. Do not run `migrate`.

## The composed server (SV5 A2)

`python -m glow_server.runtime` serves the slices together (sign-in, profiles, discovery,
chat, notifications) on loopback, in development and test only, with sample adapters. It
needs a PostgreSQL database of its own, so it is for a session whose assignment allows a
local database (P06.DB's D4: a throwaway PostgreSQL from the pinned image, on loopback,
with generated values, removed afterwards); the fixture server above needs none.

1. **An environment of its own lock:** `python3.14 -m venv <dir>` and
   `<dir>/bin/python -m pip install --require-hashes --only-binary=:all: -r services/api/requirements-server.lock`.
2. **A database that names itself.** Create a role and a database it owns, and set the
   database's comment to an identity made for it: `COMMENT ON DATABASE <name> IS
   'glow-app:<32 random hex digits>'`. The server refuses a database whose comment is
   anything else. It signs in by SCRAM-SHA-256 only, so the role needs a password stored as
   SCRAM and the server's `pg_hba.conf` a `scram-sha-256` line for this connection (an `md5`
   line works too with such a password): trust, peer and an MD5 password are refused.
3. **Three secret files,** in a directory only you can read (`chmod 700`), each readable
   only by you (`chmod 600`) and named as its slot: `GLOW_DJANGO_SECRET_KEY` (one line of
   50 characters or more), `GLOW_DATABASE_RUNTIME_SECRET` (the role's password) and
   `GLOW_JWT_SIGNING_KEY` (an unencrypted PEM RSA key of 2048 bits or more). Generate
   them; never copy one from anywhere, and never put one in a variable.
4. **Migrations** reach the database only through the proof's own commands, under the
   composed settings (the [proof README](../../proofs/postgres-ordering/README.md), "The
   composed suite"), never `manage.py migrate`.
5. **Start it** from `services/api/`, in a clean environment with only its own names:

```bash
env -i PATH="$PATH" HOME="$HOME" LANG=C.UTF-8 \
  GLOW_ENV=development GLOW_PERSISTENCE_ADAPTER=postgresql \
  GLOW_DATABASE_HOST=127.0.0.1 GLOW_DATABASE_PORT=5433 \
  GLOW_DATABASE_NAME=<name> GLOW_DATABASE_USER=<role> \
  GLOW_DATABASE_IDENTITY="$(cat <identity file>)" GLOW_SECRETS_DIR=<directory> \
  GLOW_FEATURE_MAIL=true GLOW_FEATURE_MEDIA=true GLOW_FEATURE_CHAT=true GLOW_FEATURE_PUSH=true \
  PORT=8000 <dir>/bin/python -m glow_server.runtime
```

`GET /health/live` answers 200, and `/health/ready` 200 once every migration is applied.
A wrong or missing input ends the start with one line naming a fixed code, and exit status
78; the [configuration guide](configuration.md), "The composed server's loader", lists
them. Mail, photos, chat texts and pushes stay in the one process's memory; nothing
reaches a provider or HDE. A browser cannot use it by itself: it gives no cross-origin
permission, and the mailed code is in the server's memory. The two proof commands below serve
a web page in a browser.

### Serve a web page and the composed server on one origin (AC1)

Two commands of the proof package (SV5 C2), in `proofs/postgres-ordering/`, for development and
test, on loopback only. Neither is part of the server.

1. **Prepare** the database, its identity and the three secret files as in steps 2 to 4 above, new
   for each run: the samples start empty in each process, so a database another process has used
   holds work they know nothing of. Install the proof's own lock (`requirements-dev.lock`), not the
   server's.
2. **Start the server and the worker, in one process,** with the environment of step 5 but
   `DJANGO_SETTINGS_MODULE=glow_ordering_proof.composed_settings` in place of `PORT`:

```bash
python -m glow_ordering_proof composed-serve --pages <directory> --port 8081 --code-port 8082
```

   When it answers, it prints one line on standard output: `composed_serving`, with `port` and
   `code_port` (each is chosen for you when it is 0 or left out). `http://127.0.0.1:8081/` serves
   the files of the directory, `/` as `index.html`, and passes every other path, the server's own
   (`/api/`, `/_allauth/` and `/health/`) above all, to the server. A path with no file answers the
   server's 404: there is no listing, no fallback to `index.html`, and nothing outside the
   directory. **Use it on a machine you trust, with a directory nobody else can write, and with
   synthetic accounts only** (DM-116). If a folder is swapped for a link between the check and the
   read, the link is followed; and any program on the machine can read the page and ask for an
   address's last code. Its log goes to standard error, one declared event a line. SIGTERM stops it
   with status 0.
3. **Read the last code mailed to an address,** with the same environment (only the settings
   module's name is read):

```bash
python -m glow_ordering_proof composed-code --port 8082 --address <address>
```

   It prints the code and nothing else. With none, it prints nothing, says `no_code` on standard
   error and exits 1. The port speaks no HTTP, so no web page can read it.

A wrong start of either prints one fixed code and exits 78: `settings_unsupported` (any settings
module but the composed suite's), `pages_unreadable`, `configuration_refused` (the loader refused:
step 5's command says why), `database_not_ready`, `port_unavailable`, `address_invalid` and
`server_unreachable`. `worker_ended` means the worker stopped by itself, and the command with it.

**A photo's way in** (AC2-A) is on the page's own address, a stand-in for the photo store: `PUT /photo-upload`,
with the bytes, their `Content-Length` and the grant's reference in the header `X-Glow-Upload-Grant`. It takes one
upload for one grant, before the grant's 60 seconds are over and within the byte limit, puts it in the
sample store and tells the server so; the worker beside it does the rest. The answer is 200, or 403
for whatever it does not take, with no reason. The reference is a secret, so it belongs in no address,
and an upload that carries an access token is refused. Whoever holds a grant's reference can use it
once: the stand-in is not told who sends, as the real store is not.

**The app's account journey** (AC1-B) runs on these two commands, from `apps/mobile/`. Export its
pages with the address that the server will answer on, start `composed-serve` with
`--pages ../../apps/mobile/.work/journey-pages`, then run either of its two runs:

```bash
GLOW_RENDERED_TESTS=1 EXPO_OFFLINE=1 EXPO_PUBLIC_GLOW_MODE=server EXPO_PUBLIC_GLOW_API_BASE_URL=http://127.0.0.1:8081 npm run export:journey
```

```bash
GLOW_JOURNEY_ORIGIN=http://127.0.0.1:8081 GLOW_JOURNEY_CODE_PORT=8082 GLOW_JOURNEY_PYTHON=<dir>/bin/python GLOW_JOURNEY_LEDGER=<private file> npm run test:journey
```

`GLOW_JOURNEY_PYTHON` is the interpreter with the proof's lock; the runs start `composed-code` with
it. The ledger holds every token, password, code and address of the run, and what its made-up members
said of themselves and to each other: birth date, time and place, own words, name, text and area, each photo's
reference, each message, and the IDs of profiles, matches and the installation. Keep it in a private directory, and delete it after. The run takes about two and a half minutes. `npm run test:journey:browser`, with the same four names, walks
the pages in Chromium, from the welcome through the seven steps of sign-up to a profile that is ready, and then the member's own page and what hangs from it, where the note on the pinned revision below applies. The server allows one
address 20 sign-ups a minute, so leave a minute between two runs. No step of either needs a secret,
and `README.md` in `apps/mobile` says what each shows.

### Run the outbox worker locally

Use the same isolated server interpreter and disposable, already migrated proof database
described above. From `services/api`, use the same clean environment command, omit
`PORT=8000`, and replace the final invocation with the following ending.

```bash
  GLOW_SERVICE_ROLE=worker <dir>/bin/python -m glow_server.worker_runtime
```

Keep the sample feature switches and the run's private directory. Use no inherited provider
variables, connection URL or broker. The command takes no arguments and has no HTTP port.
A second process waits for ownership. Send SIGTERM to finish the current step and stop; an idle
worker stops within about a second.
A standalone process has its own sample store and provider memory. **Give it a fresh database:**
over one that a server or an earlier worker has used, it settles their work against its own empty
samples. Use the composed proof
for checks that depend on the server's samples. The server and worker in separate processes
cannot share those samples. See the [limits and schedule](configuration.md#the-composed-worker).

## Mobile

In a separate shell:

```bash
cd apps/mobile
cp .env.example .env
npm start
```

The development wrapper defaults to `GLOW_APP_ENV=development` and `EXPO_PUBLIC_GLOW_MODE=fixture`, and also takes `EXPO_PUBLIC_GLOW_MODE=server` with an origin in `EXPO_PUBLIC_GLOW_API_BASE_URL`: the account journey against Glow's own server, development only (AC1-B). Expo loads mobile dotenv using its own tooling; the wrapper/runtime guards still reject release modes. Leave `EXPO_PUBLIC_GLOW_API_BASE_URL` unset for the bundled fixture experience. A simulator smoke connection may use the example loopback origin; physical-device reachability is unproven, and the API still binds only loopback. The public-origin parser accepting private HTTP does not make that server reachable over a LAN.

## Checks

From repository root:

```bash
python3.14 -I -m unittest discover -s scripts -p 'test_change_scope.py' -v
npm run check --prefix packages/contracts
npm run check --prefix apps/mobile
GLOW_SMOKE_PYTHON="$PWD/services/api/.venv/bin/python" node scripts/smoke.mjs
GLOW_SMOKE_PYTHON="$PWD/services/api/.venv/bin/python" node --test scripts/smoke.test.mjs
```

From `services/api/`:

```bash
GLOW_ENV=test .venv/bin/python manage.py check
GLOW_ENV=test .venv/bin/python manage.py test tests --verbosity 2
.venv/bin/ruff check .
.venv/bin/ruff format --check .
.venv/bin/mypy
PYTHONPATH=. .venv/bin/python -m unittest discover -s ../../packages/contracts/tests -v
GLOW_ENV=test .venv/bin/python -m glow_persistence.static_check
```

`glow_persistence.static_check` is not a step of the Foundation workflow; CI runs its `inspect_definitions()` inside `manage.py test`, in `tests/test_model_definitions.py`. The proofs' offline checks, which CI runs as Stream proof checks and Database proof checks, are in `proofs/stream-chat/README.md` and `proofs/postgres-ordering/README.md`. [Added by M05, finding 16] Those that make one of the app's sample adapters need `GLOW_ENV=test` in their own environment, as their READMEs' commands give it: a sample refuses to be made unless `GLOW_ENV` is `development` or `test` (SV5 A1; `services/api/README.md`, "Sample adapters"). The contracts' Python tests above need no `GLOW_ENV`.

From `apps/mobile/` when the assignment needs rendering/export proof:

```bash
EXPO_OFFLINE=1 npm run check:expo
EXPO_OFFLINE=1 npm run export:development
npx playwright install --with-deps chromium   # a workstation or a CLI environment (OD-57); never in a Claude cloud container
npm run test:rendered
```

Docker is optional locally and used by the hosted artifact gate. See [build-and-deploy](build-and-deploy.md) for the existing image build/isolated smoke commands. No image is deployed by CI. Browser rendering and development JavaScript exports do not prove signed native builds or device accessibility. See [CI/review policy](ci-and-branch-policy.md) before spending time on checks for ordinary documentation.

## Claude Code cloud sessions

Glow app sessions run in one of two dedicated cloud environments, which Nathan assigns per session and each prompt names (OD-36): `Glow app`, which holds the Stream development variables, for a session that calls Stream, and `Glow App - No Stream`, which holds none, for any other. The [environment inventory](environment-inventory.md#claude-cloud-environment-glow-app-nathans-settings-24-september-2026) records `Glow app`'s settings (the network allowlist, the Setup script, the Stream development variables and the absence of HDE variables) and what is known of the other's. The owner steps are in the [M02 brief](../planning/claude-setup-optimization.md#owner-action--dedicated-environment-settings). A session's environment is fixed when it starts; switching environments needs a new session.

**Setup script.** The environment's Setup script is the whole of `scripts/bootstrap-toolchain.sh`, pasted unchanged.

- It runs before Claude Code starts, as the session account (root in the observed containers). It installs Node 24.19.0, npm 11.9.0, CPython 3.14.11 and uv 0.12.17 from hash-verified downloads into `$HOME/.local/share/glow-app-toolchain`.
- It links `node`, `npm`, `npx`, `python3.14` and `uv` into `$HOME/.local/bin`, which is first on `PATH`. It never replaces `python3` or `python`. The container's own `uv` there gives way to the pinned one, and its `uvx` then starts the pinned one too. **On a machine of your own it replaces a `uv` that already stands in that folder, and keeps no copy:** `--no-link` leaves your links alone and prints the folders for `PATH`.
- Trust rules, all checked before anything in a tree runs:
  - Installed files belong to the account running the script and are not writable by group or others.
  - Symlinks may not leave their tree. Each one is relative, stays inside the tree at every step and resolves to a regular file there. A tree whose root is a symlink fails the check.
  - The prefix directory and the link directory (`$HOME/.local/bin`) must belong to the running account and must not be writable by group or others. Their parent directories must belong to that account or root and must not be writable by group or others unless sticky, like `/tmp`. The link directory's path may not contain a symlink.
  - A tree that breaks a rule is replaced from the verified archive. An unsafe prefix or link directory stops the script with an error; correct its owner or mode and rerun.
- A rerun with the toolchain present changes nothing and takes under a second. The first run takes about two minutes, mostly building Python.
- When a merged PR changes the file, Nathan pastes it into the environment again.

**First-session verification** (names only; never print values):

```bash
for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
command -v node npm npx python3.14 uv                  # each in $HOME/.local/bin
node --version; npm --version; python3.14 --version    # v24.19.0, 11.9.0, Python 3.14.11
uv --version                                           # uv 0.12.17
```

If a tool is missing or has the wrong version, the Setup script did not produce the toolchain. Tell Nathan, then run `bash scripts/bootstrap-toolchain.sh` in the session.

**Per-branch installs.** Each session starts from a fresh clone. The Setup script provides only the toolchain, so install `apps/mobile/node_modules`, `packages/contracts/node_modules` and `services/api/.venv` with the commands above in every session and branch. They are ignored and never committed.

**Wrong environment.** `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` present means the session is in the HDE-shared environment.

- Tell Nathan. Never read, print or use the values, and never dump the environment (`env`, `printenv`, `set`) to diagnose it.
- The API refuses to start there (`ImproperlyConfigured: contradictory: inherited_connection (…)`) and `node scripts/smoke.mjs` fails. That refusal is correct behavior, not a defect to work around.
- Run app commands only in a clean process environment that starts empty and names each variable it passes, for example from `services/api/`:

  ```bash
  env -i HOME="$HOME" PATH="$PATH" LANG=C.UTF-8 GLOW_ENV=test .venv/bin/python manage.py check
  ```

- Network installs in such a clean environment also need the session's proxy and CA variables, passed through by reference and never printed: add `HTTPS_PROXY="$HTTPS_PROXY" NODE_EXTRA_CA_CERTS="$NODE_EXTRA_CA_CERTS"` for `npm ci`. Without them, npm failed with `SELF_SIGNED_CERT_IN_CHAIN` in the `Glow app` environment on 24 September 2026. curl and pip use the system trust store and worked. These are infrastructure settings, not application or provider credentials.

**Rendered tests.** The container's preinstalled Chromium (`/opt/pw-browsers`) was revision 1243 on 26 October 2026 [Corrected by M05, finding 35: this said revision 1194; the M05 session found `chromium-1243` only], while `@playwright/test` 1.62.1 expects revision 1234, and the Playwright download host is not on the allowlist. Never run `playwright install` in the cloud container. Rendered acceptance comes from hosted CI (Foundation, Mobile checks). A local run against the preinstalled browser, through an uncommitted configuration, is informational only. **Playwright and similar tool support can be implemented via CLI environments** (OD-57): in Nathan's CLI agent's open environment (OD-43), a prompt may authorize installing the pinned Chromium and running `npm run test:rendered` at the pinned revision; CI's run stays the run of record.

**Other limits.** The container has Docker installed, and no daemon runs in it until a session starts one by hand. A session does so only when its prompt allows a throwaway database, as AC1-B's did (25 December 2026). The API artifact checks still rely on hosted CI; a CLI environment can run them (OD-57).
