# SV5 A2 exact-head review prompt — the composed server and two sign-in corrections, with a written threat model

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 2, 22 December 2026,** never given before. Codex answered the request on revision 1's commit (`06a52c5`) that its usage limit is reached, so revision 2 says that the review may run without Codex's reading (the manager workflow, step 7).
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 3: D1 to D8, D14, D15, A2's owned paths and acceptance check, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Exact-head review of A2", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.99 (confidence 0.99); level probabilities low 0.00, medium 0.00, high 0.00, extra high 0.01, max 0.99. Ultracode off, P(on) 0.03. Model probabilities Fable 5.2 0.99, Opus 5.6 0.01, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.010, Fable 5.2 at max 0.951, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.029, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.000, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-22T10:10:36Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Dev Manager 8's pre-merge read follows this review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt. Codex is asked again on that commit; if it starts no review, this review runs without it.
- **Deletion condition:** prune after A2's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **exact-head review of SV5 A2, with its correction A2-C1,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 2, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** The app's server slices (sign-in, profiles, discovery, chat, notifications) were each proven alone. A2 makes **one server** of them, `services/api/glow_server/`:
- its own loader, which alone may start it, for `development` and `test` only, with its secrets from files;
- a database backend that connects only to a database whose comment is the app's identity;
- one table that chooses every adapter; one settings module and one URL file, with JSON for every answer;
- a shared cache for allauth's limits, and a dependency lock of its own;
- a sixth proof suite and CI job, with a journey over HTTP up to a match.

Two defects of SV1's identity slice are corrected with it. No served process reaches either:
- **the password-reset route** told a stranger which addresses have an account (`glow_identity/reset.py`; the brief's D8);
- **the limit on one address's failed sign-ins** was counted apart for each way of writing `Host` (`glow_identity/adapter.py`; A2-C1, DM-109).

The served runtime (`glow_api`) and the container image stay sealed. There is no deployment, provider, HDE call, stored credential, worker or sweep.

**What came before.** Dev Manager 8 approved the brief (DM-107, DM-108) and A2-C1's home and form (DM-109); the reports are in `docs/continuity/dev-manager/reviews/`. A2's session stopped once, before any change: an earlier test forbids the word `jwt` in `glow_api`. The prompt's revision 2 narrowed that test by one name. A2's code is `a88cab8`, A2-C1's `8e4e8af`; the run of record of both together is 51026586641 (thirteen jobs). The manager verified each and merged them into its branch.

**The code head under review is `8e4e8af6b42c01b9ddbdf2383d53100aa8652611`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 2d8dbe8167b927e331e29ab92f53f9340cb96c84 8e4e8af6b42c01b9ddbdf2383d53100aa8652611`, its 67 non-Markdown paths, each changed function read in its whole module:
  - `services/api/glow_server/`, whole;
  - `services/api/glow_identity/`: `reset.py`, `adapter.py`, `urls.py`, `conf.py`; `services/api/glow_api/`: `telemetry.py`, `configuration_profiles.py`;
  - `requirements-server.in` and `.lock`, `dependency-inventory.json`, `pyproject.toml`;
  - `services/api/tests/` and `proofs/postgres-ordering/tests/`, the new and changed tests;
  - `proofs/postgres-ordering/glow_ordering_proof/`: the composed suite's five modules, `__main__.py`, `identity_cases.py`, `identity_support.py`, `row_locks.py`;
  - `.github/workflows/foundation.yml`, its whole diff.
- **What it relies on,** read where it relies on it: `glow_api/configuration.py`, `runtime.py` and `settings.py`; the slices' `conf.py`, URL files and factories; `glow_domain/sample_environment.py`; the proof's chat job and suite, the pattern; allauth 65.21.1's reset route, sign-in, reauthentication and rate limits; Django 5.2.17's PostgreSQL backend, database cache, `createcachetable` and error handling; Gunicorn's command line and environment, at the pinned release.
- **The Markdown, as claims about the code:** `configuration.md`, `environment-inventory.md`, `local-development.md`, `build-and-deploy.md`, the CI policy's database-proof paragraphs, the data model, the two READMEs, and the SV5 record from "A2" to its end.
- **Out of scope:** the sweeps and timeouts (session B); the worker, the event registry, the stay-up command, the browser's origin and the code reader (C); allauth's upgrade (before AC1); the brief and the Dev Manager's words.

**The threat model.** Write it in your report: **who can start the server, with which secrets and adapters, against which database**; and what a caller of its routes can learn or do. For each threat give the code that stops it and the test or run that proves it.
- **Assets:** the three secrets; HDE's database, which shares the PostgreSQL service the app will use (OD-79); members' accounts, sessions and personal data; the counts that slow a guesser; the served runtime's seal; which addresses have an account.
- **Actors:** an operator who misnames a variable, a host, a database or an environment; someone who can write to the process environment, the secrets' directory, a parent of it, or the cache's table; a stranger probing sign-in, reset, reauthentication, health and unknown addresses; a holder of a stolen token; a later developer who adds a setting, a route or an adapter.
- **Entry points:** `python -m glow_server.runtime`; Gunicorn or `python -m django` started directly on `glow_server.settings` or `glow_server.wsgi`; every database connection; every route and every header, `Host` first; the log; the CI job.

**The focus.** Give a verdict on each:
1. **The loader.** Can the server start, or its settings load, by any path that skips a check? Is each refusal made before what it protects is read? Does any code, name, exception chain or `repr` carry a value or a path? What do Python's own variables (`PYTHONPATH` and the like), Django's and Gunicorn's do before or beside the loader?
2. **The secret files.** Are the checks on the open file sound against a link, a swap, another owner, a FIFO or a directory whose parent others can write? Is each form check right, and neither too loose nor one that a good key fails?
3. **The app's own database.** Does the comment check run before any statement of the app's on every connection: a second alias, a thread, a reopened or a pooled one, a management command, `migrate`, a raw driver call? What if the comment changes while connected? Is the identity compared whole? Is what it costs each request stated truly, and does readiness hold?
4. **The adapters' table.** Can any sample, or an in-process cache or mail backend, reach staging or production? Does each feature that is off refuse, or serve something false? Is "one process, one thread" enforced by the entrypoint, and is anything wrong if it is not?
5. **The answers and the log.** Is every answer of status 400 or more a fixed JSON body with no detail, a slice's and allauth's own unchanged? Is an uncaught error's `provider_unavailable` right? Does a path, address, header, exception text or secret reach the log? Is the narrowed route vocabulary closed?
6. **The shared limits.** Is the table what Django makes? Is the keyed key sound? Is `cache.py` right about the cap, the lock and the two exceptions? Pickle: who can write the table?
7. **The reset route.** For an unknown, a suspended and a member's address, is anything a stranger can observe different, over both methods, whatever is sent, in whatever order: status, body, headers, the attempt count, a repeated request, mail? Name any difference in time you can measure or read, and say whether it was there before. Does a member with the right code still get what allauth gives?
8. **One address's failed sign-ins.** Is there any other way to start a new count for the same address, or to reach the same member by an address with another key (case, Unicode, spaces, an unverified second address, the username)? Does the count hold at sign-in and `auth/reauthenticate`, roll back only after a right password, and clear only after a reset? Then **every other limit** Glow relies on: does `Host`, a forwarded header or anything else a caller writes change its key?
9. **The workflow, the lock and the proof.** The workflow's whole diff: the new job's secrets, masks, decoy, refusals, scans and removal; the gate's two lists; whether any value could be printed. Does the lock hold only versions and hashes the other two pin? Could each composed case fail for the reason it names? Is each part the case plays named?
10. **Nothing weakened, and the words.** Compare each earlier test with `main`'s, the narrowed sealed-runtime test above all. Is the served runtime unchanged but for the one refused name, the refusals' labels and the telemetry's additions? Is any sentence in the guides, the docstrings or the record false?

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (910 tests, 2 skipped in a shallow clone), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (465), `ruff` and `mypy`.
- **The server's own lock,** alone, in a third environment: the real entrypoint's refusals.
- **Reversals, on copies, restored afterwards:** at least eight of the record's, across the loader, the identity, the cache, both identity corrections and the job; then probes of your own for focus 1, 3, 7 and 8.
- **The composed and identity suites** on a throwaway PostgreSQL under P06.DB's D4, if Docker allows. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a route that answers wrongly or a server that cannot start when it should;
- **a defect at a security boundary,** such as a start or a connection the loader did not admit, a secret that can be printed, an answer that tells a stranger something, or a limit a caller can reset;
- **a false claim that a decision or the merge would rest on.**

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 15. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including Claude Code's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): Docker, loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name present, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:** `for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done`. If any is present, stop and report.
2. **No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set:** `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'`. If any is present, stop and report.
3. **AWS and GitHub token names may be present** (OD-76). Record which. Never read, print or use their values.
4. **The toolchain:** `python3.12` (3.12.14), Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`; Docker if present. Record the versions.
5. **A clean process environment** for every repository command: `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 2d8dbe8167b927e331e29ab92f53f9340cb96c84
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 8e4e8af6b42c01b9ddbdf2383d53100aa8652611 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 8e4e8af6b42c01b9ddbdf2383d53100aa8652611 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Exact-head review of A2'   # must print 0
```

If any check fails, stop and report: the prompt is stale if its commit is not on the live branch, a non-Markdown path changed there after the code head, or this review is already recorded.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`; `docs/operations/configuration.md`; ADR 0004;
- the brief's D1 to D8, D14, D15, "Owned paths", "Exclusions", "Acceptance checks" and "Review plan";
- DM-107's report, sections 3, 4 and 6 to 9; DM-108's, sections 3, 4, 6 and 7; DM-109's;
- the SV5 record, from "A2" to its end;
- every module in your scope, whole.

**The runs,** read from GitHub: 51012892192 (A2's code), 51026586641 (both), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any thread, and whether Codex reviewed `<PROMPT_SHA>`. **Codex had reached its usage limit on 22 December, so it may have read none of this code.** If so, say it, and do not lean on it: yours is then the only independent reading before the merge.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's reviews as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
