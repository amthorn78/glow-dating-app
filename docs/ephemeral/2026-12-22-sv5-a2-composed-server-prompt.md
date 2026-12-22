# SV5 A2 prompt — the composed server, started only by its own loader, on its own database

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 2, 22 December 2026.** Revision 1 (`f4bd545`) left out `test_identity_sealed_runtime.py`, which forbids the word `jwt` in every `glow_api` module, where D3 puts the slot `GLOW_JWT_SIGNING_KEY`. The session stopped, correctly, before any change. Revision 2 adds that test, says where the composed server's route names live, and names two outcomes the session's trial found. The same session continues, so the reading below, taken for revision 1, stands.
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 3 (D1 to D8, D14, D15; A2's owned paths and acceptance check).
- **Where the result goes:**
  - the session's code on its own branch, and a section "A2" in `docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md`;
  - the run of record: the Foundation run on its last code commit;
  - the manager adds its verification to the record, and records the outcome in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Fable 5.2 at extra high.** Effort score 3.19 (confidence 0.52); level probabilities low 0.00, medium 0.01, high 0.17, extra high 0.44, max 0.38. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.77, Opus 5.6 0.23, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.69). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.008, Fable 5.2 at high 0.128, Fable 5.2 at extra high 0.332, Fable 5.2 at max 0.287, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.003, Fable 5.2 at extra high with ultracode 0.007, Fable 5.2 at max with ultracode 0.006, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.002, Opus 5.6 at high 0.038, Opus 5.6 at extra high 0.099, Opus 5.6 at max 0.086, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.002, Opus 5.6 at max with ultracode 0.002, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between max and extra high. Sent 2026-12-22T06:33:24Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the brief was read as DM-107 and DM-108, and this prompt authorizes no stored credential and no live provider action. A2 changes the CI policy (governing Markdown), read at the pre-merge read.
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only; this work needs nothing from it (OD-74).
- **Before it was given,** Nathan had written to allauth (OD-91; *"email sent"*, 22 December 2026). **With it,** he pastes a second text, "Kept out of the repository" (a page under SV5's row in Notion's Work Register; DM-108).
- **It runs alone** (OD-29). Then, in order: the manager's verification; a pull request, its run and Codex's review; A2's exact-head code and security review, with its threat model; any correction under D-07; the Dev Manager's pre-merge read; the merge.
- **Deletion condition:** prune after A2's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<START_SHA>` with the full SHA of the manager-branch commit that holds this revision, and run its start gate against the live branch.

---

You are the **implementation session for SV5 A2**, for the Glow dating app, in the public repository `amthorn78/glow-dating-app` (public for now; OD-51). Nathan Amthor, its owner, started you manually; you are not the manager. This prompt is revision 2, from commit `<START_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need.

**What A2 is.** The second of SV5's four sessions. The app's server slices (sign-in, profiles, discovery, chat and notifications) are each proven alone, under a test settings module of the proof's own. A2 makes **one server** of them, in a new package, `services/api/glow_server/`:
- **D3 and D5:** its own loader, which alone may start it, and which connects only to the app's own database;
- **D2:** one settings module and one URL file, with JSON for every answer and an honest readiness;
- **D4's last part:** one table that chooses every adapter;
- **D6 and D7:** its own dependency lock, and a sign-in limit that several processes share;
- **D8's end:** the password-reset route answers every address alike;
- **D14:** a sixth proof suite and CI job, with a journey over real HTTP, up to a match.

There is no deployment, live provider, HDE call, stored credential, worker or sweep. The served runtime (`glow_api`) and the container image stay as they are.

**The brief, revision 3, is the specification:** D1 to D8, D14, D15, A2's owned paths, "Exclusions", A2's acceptance check. Much of it is the Dev Manager's words (DM-107's AT1 to AT14, DM-108's AU1 to AU3). Follow them exactly. Where this prompt summarizes the brief, the brief wins. Where it adds to it, it says so.

**A second text comes with this prompt,** headed "Kept out of the repository". It holds what this public repository may not say before your fix is pushed (item 6). If it was not pasted with this prompt, stop and ask Nathan for it. Put none of it in a commit, a branch name or a file until the commit that holds the fix.

**What came before.** `main` is at `2d8dbe8`: SV1 to SV4, and SV5 A1 (PR65), by which every sample adapter refuses to be made unless the process's own `GLOW_ENV` is `development` or `test`. The manager branch has changed only Markdown since.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:**
   ```bash
   for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
   ```
   If any is present, stop and report.
2. **No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set:** `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'` prints names only. If any is present, stop and report.
3. **AWS and GitHub token names may be present** (OD-76). Record which, by name only. Never read, print or use their values, or pass one to a repository command.
4. **The toolchain:** CPython 3.12.14 as `python3.12`; Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`; `uv` for the lock; Docker if present. Record the versions.
5. **A clean process environment** for every repository command: `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables (`docs/operations/local-development.md`). An install adds the proxy and CA variables by reference.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch -C <your session branch> <START_SHA>     # your branch starts at this prompt's commit
git rev-parse HEAD                                   # must print <START_SHA>
git merge-base --is-ancestor <START_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git merge-base --is-ancestor 2d8dbe8167b927e331e29ab92f53f9340cb96c84 HEAD && echo "PR65's merge present"
git diff --quiet 2d8dbe8167b927e331e29ab92f53f9340cb96c84 HEAD -- . ':!*.md' && echo "main's code"
git diff --name-only <START_SHA> origin/claude/practical-maxwell-nw906f -- services proofs packages apps .github docs/operations docs/architecture docs/planning/sv5-composed-server-worker.md   # must print nothing
git ls-tree --name-only origin/claude/practical-maxwell-nw906f services/api/ | grep -c glow_server   # must print 0
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c '^## A2'   # must print 0
```

If a check fails, stop and report. The prompt is stale if its commit is not on the live branch, if an owned path or the brief changed there since, or if A2's work already exists.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`, any nested `AGENTS.md` on your paths, `services/api/README.md`, `proofs/postgres-ordering/README.md`, `docs/operations/configuration.md` and `ci-and-branch-policy.md`, and ADR 0004;
- the brief, whole;
- DM-107's report, sections 3, 4 and 6 to 9, and DM-108's (`docs/continuity/dev-manager/reviews/`), sections 3, 4, 6 and 7;
- the SV5 record's "A1", with its review's dispositions; the carried-items file's "Carried to SV5 A2" and the sections item 9 names;
- `services/api/glow_api/`, whole; the slices' four fragments (`conf.py`) and the six URL files of the slices; `glow_identity/`, whole; `glow_domain/sample_environment.py` and `tests/sample_adapters.py` with `test_sample_adapters.py`; every setting a slice reads (`GLOW_*` in `services/api/glow_*`);
- the proof: `environment.py`, `identity_environment.py`, `marker.py`, `apps.py`, `management/`, `__main__.py`, the chat suite's six modules (the pattern to follow) and its offline tests, and `test_sample_environment_offline.py`;
- `.github/workflows/foundation.yml`, its chat job and its gate; allauth 65.21.1's rate limits and its reset route; Django 5.2.17's database cache and `createcachetable`.

## 3. What to do

**1. The loader** (D3, with AT2a to AT2e). It decides everything the server may start with:
- `development` and `test` only. `staging` and `production` are refused with `runtime_activation_unavailable`, before anything else is read.
- The database's names, in `glow_server` only, never in `PROFILE_NAMES`; the host is a loopback address or a local socket. A connection URL, a libpq name and every inherited name are still refused by presence.
- **Secrets** from one file per slot in `GLOW_SECRETS_DIR`, behind a small port: `GLOW_DJANGO_SECRET_KEY`, `GLOW_DATABASE_RUNTIME_SECRET` and the new `GLOW_JWT_SIGNING_KEY`. Each is read once. The proof's `identity_environment.py` shows the checks a key needs (its length, its form); refuse the proof's committed placeholder and the served runtime's too.
- **Every refusal** is one fixed code that may name a variable or a slot, and never holds a value or a path. No configuration object prints a value.
- **The table of adapters,** by feature (`FEATURE_ADAPTERS`), from which every factory setting of the slices, the mail backend, the cache, the media ports and `GLOW_IDENTITY_CHAT_PROVIDER` are filled. Each factory gives one instance for the process.
  - A feature that is off names no adapter, and what needs it refuses, as today.
  - **Mail is the exception** (this prompt adds it): no one can sign up without it, so the server refuses to start with mail off.
- **The entrypoint** of `glow_server`, on `glow_api.runtime`'s pattern: the loader before any server or application import; a fixed command line; loopback only; exit 78 with one fixed code on a refusal. `GLOW_SERVICE_ROLE=worker` is read and refused as unimplemented until session C. State the processes, the threads and the request timeout you chose, and why.

**2. The settings and the URL file** (D2, AT13, AU3).
- Every slice's fragment; the telemetry middleware and logging; `ATOMIC_REQUESTS` off, pinned by a test; `DEBUG` off.
- The four slices' member routes, SV1's identity routes and the health routes. No staff route; not the development recommendations. A test lists every route served and compares it with the slices' own files.
- **JSON for every answer:** an address no slice serves, a request Django refuses itself (a wrong host, a body too large, a malformed one) and an uncaught error each get a fixed body with no detail.
- **Readiness** as the brief says, and liveness beside it.
- **Telemetry:** the route names from the URL names, closed, so that no path parameter is logged. The names themselves live in `glow_server`, which gives `glow_api/telemetry.py` its closed set at the start, once (revision 2): seven sealed-runtime tests forbid a slice's name in any `glow_api` module, and stay as they are. Then a declared event for each feature that is off, once at the start. `glow_api`'s own three names stay as they are.
- **The proof's composed settings** import `glow_server.settings` whole and add only the proof's app. A test pins the difference.

**3. The app's own database** (D5, AT4b). On every new connection, before any statement of the app's, the server reads the database's own comment and closes the connection unless the whole of it equals the configured identity. The refusal names no value. It holds in every thread and for a connection opened again.

**4. The lock** (D6, AT5): `requirements-server.in` and `.lock`, made with `uv` as the README says, with `--generate-hashes`.
- Every package at the version and hashes the API's or the proof's lock already pins, held by a test. No package that is new to the repository.
- The inventory records it, psycopg's licence included.
- `glow_server` is checked by Ruff and mypy with the other packages, in the API's own environment, which has no PostgreSQL driver: import the driver only where the server starts.

**5. The shared limit** (D7, AT6): Django's database cache.
- One table, made by a reviewed migration and held equal, by a test, to what `createcachetable` would make. Suggested: a migration of `glow_server`'s own, so that the four earlier suites' databases do not change; if you put it in `glow_persistence` instead, say why.
- The raised cap, the keyed key function, no transaction around a count, and the case with more than 300 live rows.
- **Across two server processes:** a sign-in limit spent on one is spent on the other, shown by the real processes.
- State, in your record, the two exceptions the brief names.

**6. The reset route** (D8's end, AU1a). In `glow_identity`, for every suite and the composed server. The second text says what the form must cover and lists the case's addresses, codes and passwords. The case fails without your fix, for each of the two methods. An offline test pins the source of each allauth method you replace.

**7. A1's review, taken here** (AU2; the carried-items file, "Carried to SV5 A2"): the table asked for `staging` and `production` gives no sample and none of Django's in-process backends; the table's test takes the place of `tests/sample_adapters.py`'s list, keeps every sample that list names, covers `glow_server`, and says what it cannot see.

**8. The proof** (D14): the composed suite, on the chat suite's pattern, and its job, "Database proof checks (composed)".
- **Its own** PostgreSQL, role, database, identity, keys, decoy, `dbshell` refusal, migrations from zero, refused second run, secret and value scans, and removal, each as the other jobs have them. `GLOW_ENV=test` is inside each command's own `env -i`.
- **The journey,** in one process, over HTTP on a loopback socket: two members sign up, verify by the mailed code, consent, give their birth details, complete their profiles and photos, discover and like each other, and match. The case plays the phone and the photo store, runs the photo steps and writes the chart, and names each.
- **The real processes:** a second environment is installed from `requirements-server.lock` alone, and the real entrypoint is started from it: each refusal, readiness before and after the migrations and with the wrong database, the shared limit, and a clean stop on SIGTERM.
- **The gate** names the job in both of its lists. The CI policy's paragraphs gain the job, in the others' form, and nothing else there changes.
- The proof command that stays up, the browser's origin and the way to read a code are session C's.

**9. Carried entries that follow a file you change** (AT14a), from the carried-items file: take each one whose file you change for your own work, if it is a wording correction or a small test change; otherwise leave it, and say so. An entry may ask for a change to a test's assertion; that change is allowed, and you record it. At least:
- **"Carried to SV5 A2":** R1, R2, R3 and R5 are items 6, 7 and 2; R4's two margins in `identity_cases.py`; R7's docstrings in the files you change;
- **"Carried to the next change to the Foundation workflow (DM-97)":** the Chromium install's first attempt, in every run of record since A1's (30 s), your own included;
- **"Carried to the next change to each file (from SV4)":** AR-10 (`configuration_profiles.py`) and AR-11 (`test_settings_refusals.py`), if you change them; X4, X5, X9, X14, X15 and N3 stay a named limit, for your job's steps too;
- **"Carried to the next change to the proof's row-lock record",** if you change `row_locks.py`.

**10. The guides** (D15): `configuration.md` with the new names, the slots, what changing `SECRET_KEY` does and the Django settings the table fills, `GLOW_PROFILES_MEDIA_PORTS` among them; the data model with the cache's table; the READMEs; how to run the composed server and suite.

**Owned paths** (you change only these):
- `services/api/glow_server/` (new);
- `services/api/glow_api/telemetry.py`, and `configuration_profiles.py` for the one slot's name and AR-10;
- `services/api/glow_identity/conf.py`, `urls.py` and a new module for the reset route;
- `services/api/requirements-server.in` and `.lock`, `pyproject.toml` and `dependency-inventory.json`;
- `services/api/tests/` and `proofs/postgres-ordering/tests/`: your new tests, and the earlier tests listed below;
- `proofs/postgres-ordering/glow_ordering_proof/`: the composed suite's new modules, `__main__.py`, `identity_cases.py`, `identity_support.py`, and `row_locks.py` only if its list of suites changes; `proofs/postgres-ordering/pyproject.toml` if a new module needs it;
- `.github/workflows/foundation.yml`: the new job, and the gate's two lists;
- `docs/operations/ci-and-branch-policy.md` (the database proof jobs' paragraphs, only), `configuration.md`, `environment-inventory.md`, `local-development.md` and `build-and-deploy.md`; `docs/architecture/data-model.md`; `services/api/README.md` and `proofs/postgres-ordering/README.md`;
- the record, section "A2" only.

**Not yours:** the brief, the handoff, the review log, the carried-items file, ADR 0004, the `Dockerfile`, `.dockerignore`, the runtime and development locks, every other file of `glow_api/` and `glow_domain/`, the slices' other files, contracts, `apps/mobile`, `proofs/stream-chat`, and every other path.

**Earlier tests expected to change** (the manager's sweep at `main`'s code). Every assertion they make stays, unless this list says otherwise:

| Test | Why |
|---|---|
| API `test_sample_adapters.py` and `sample_adapters.py` | Item 7: the table takes the list's place. Every sample named there is still shown to refuse |
| API `test_configuration_profiles.py`, `test_inherited_name_refusals.py` | They read `SECRET_SLOT_NAMES`, which gains one name. With AR-10, a name refused only by its prefix is reported as its family, never as supplied (revision 2); an exact name is still named |
| API `test_telemetry.py` | The route names' source |
| API `test_identity_sealed_runtime.py`, `test_no_runtime_module_names_the_identity_slice` (revision 2) | It forbids `jwt` in `glow_api`. It takes the one quoted name `"GLOW_JWT_SIGNING_KEY"` out of `configuration_profiles.py`'s text before it looks, and asserts that this name is there exactly once, inside `SECRET_SLOT_NAMES`, and in no other `glow_api` module. The four forbidden words and every module stay |
| API `test_dependency_pins.py`; proof `test_django_pin.py` | The third lock joins what they compare |
| API `test_identity_offline.py`; proof `test_identity_offline.py`, `identity_cases.py` | The reset route's own view; the plan's count. The 18 paths stay 18: the walk now meets the reset path twice, so the test asserts that it is the only path met twice, and that it resolves to Glow's view (revision 2) |
| API `test_model_definitions.py` | Only if the cache's table is in `glow_persistence`: its count (44) and its leaf (0014) |
| Proof `test_discovery_offline.py`: the gate's test and the jobs' loop | The thirteenth job's entry in each list |
| Proof `test_sample_environment_offline.py` | The new job's commands and settings |
| Proof tests that pin which command runs under which settings (`test_identity_offline.py`, `test_profile_offline.py`, `test_discovery_offline.py`, `test_chat_offline.py`) and `test_row_locks_offline.py` | The sixth suite's entry |

**Your own sweep:** before you change anything, grep the API's tests, the proof's source and tests, the workflow and the scripts for each list, name and count A2 extends, and record what you find. Handle a further test the same way if its assertions all stay.

## 4. Stop rules, pushes and limits

**Stop and report, with no further change, if:**
- the work needs a path outside the list;
- a test would be weakened or deleted, or an earlier assertion would change in a way that neither the table nor item 9's entries name;
- the server could start, or connect, without its loader; or a value of a secret could reach a log, an error, a settings dump or a test's output;
- the served runtime, its three routes, the image's lock or its entrypoint would change;
- a package new to the repository, or another version of one, is needed;
- a contract, a slice's writer or a reviewed migration would change;
- the reset route's fix would need a fork of allauth, a change to its pin or a change to another route;
- a job no longer fits its `timeout-minutes`.
- **If the work is larger than one session can finish and check well,** stop at a clean point and say so. Items 1 to 6 with their offline tests come before item 8.

**Pushes.** Push only your own session branch, with `git push -u origin <branch>`. Never push `main`, the manager branch or `claude/dev-manager`, and never delete a branch.
- After you push a code commit, push nothing more until its Foundation run has finished: a newer push cancels it, and the run of record is lost. Push your records commit after that.
- The workflow runs on pushes to `claude/**` and `ccr-**`. If your branch is named otherwise, no run starts; say so.
- If the run stays `queued` with no jobs for 30 minutes, do not re-run, dispatch or push to start it, and ask no one to (OD-58). Record it, push your records commit, and report.
- If the run fails, read its log. If your own change caused it, you may fix that and push a new code commit, and your report names both runs. Otherwise stop and report. Never re-run it.

**GitHub** is read only beyond your pushes: no pull request, comment, review, dispatch or setting. Change nothing in Notion.

**Network:** PyPI and npm, for hash-locked installs and to resolve the new lock; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image the workflow pins; GitHub.

**Local database runs** are allowed only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`, its four conditions): a throwaway PostgreSQL from the pinned image, on loopback, with a generated password and the run's marker or identity, removed afterwards. They are iteration, not evidence. Migrations reach it only through the proof's own commands.

**Never:** dump the environment, or print, log or commit a credential, password, marker, token or key; call a provider or HDE; connect to any database but such a throwaway one; run `playwright install`, `eas`, a native build or `manage.py migrate`.

## 5. Checks, then the report

- **The trusted classifier,** from `main` (`2d8dbe8167b927e331e29ab92f53f9340cb96c84`), extracted outside your checkout, in a full clone, run with `python3 -I`: `change_scope.py --base 2d8dbe8167b927e331e29ab92f53f9340cb96c84 --head <your code head> --merge-base` prints `"full": true`.
- **The diff:** `git diff --name-only <START_SHA> <your head>` lists only owned paths.
- **The API's checks** in `services/api`, from `requirements-dev.lock`, with `GLOW_ENV=test`: `python manage.py check`, `python manage.py test tests`, `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`. Record the counts and skips before and after (777 tests at this code, 2 skipped in CI's shallow clone).
- **The proof's offline tests** with `GLOW_ENV=test` (436 at this code), Ruff and mypy in `proofs/postgres-ordering`. **The contracts' Python tests.**
- **Reversals,** each with its failing output, then restored (`git status` clean). At least:
  - the loader: `staging` admitted; a new name accepted by the served runtime; a secret taken from the environment; a secret file readable by others; a host that is not loopback; mail off;
  - the database's identity: not checked; checked after a first statement; checked on the first connection only;
  - the table: a sample given for `production`; an adapter left out of the test; the chat provider's name taken from elsewhere;
  - the settings: `ATOMIC_REQUESTS` on; a slice's route left out; a staff route added; an HTML error page; a path parameter in a log line;
  - the cache: the local-memory one; the default cap; the plain key;
  - the reset route: each method without its fix;
  - the job: its decoy's refusal, its secret scan and its place in each of the gate's lists.
- **The run of record,** on your last code commit: all thirteen jobs pass, and the gate prints "Application checks passed". Record each database suite's case count: ordering 56, 108 and 66, profile 77, discovery 70 and chat 65 unchanged; identity up from 52 by the reset route's case; the composed suite's own.

**The record,** section "A2": this prompt's revision and commit; the environment check and start gate; what you built, by item; every name the loader reads and every code it refuses with; the table of adapters; your sweep, and each earlier test changed, with why; the reset route's case, with what was withheld and why; the carried entries taken and left; the reversals; every command and result; any local database run; the run of record with each job's duration; what the review must know; limits and deviations.

**Your final message,** which Nathan relays, starts with the outcome in one sentence and then gives: your branch, the prompt's commit, the code and records heads; the run of record's link and result; what you built, by item; each earlier test changed; every stop, limit, deviation and open question; and what you did not do.
