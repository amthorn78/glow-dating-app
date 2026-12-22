# SV5 B exact-head review prompt — the safe sweeps, the timeouts and the retention, with a written threat model

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 1, 22 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 3: D9, D10, B's owned paths and acceptance check, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Exact-head review of B", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.88 (confidence 0.90); level probabilities low 0.00, medium 0.00, high 0.00, extra high 0.12, max 0.88. Ultracode off, P(on) 0.04. Model probabilities Fable 5.2 0.97, Opus 5.6 0.03, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.96). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.112, Fable 5.2 at max 0.819, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.005, Fable 5.2 at max with ultracode 0.034, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.003, Opus 5.6 at max 0.025, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-22T21:55:12Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The Dev Manager's pre-merge read follows this review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run and Codex's review of the commit that holds this prompt.
- **Deletion condition:** prune after B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **exact-head review of SV5 B,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** SV5 A2 made one server of the app's slices (`services/api/glow_server/`). B makes the background clean-up safe before session C builds the worker that runs it:
- **D9, the notification sweep's fourth step** (`glow_notifications/sweeps.py`): a push token's reference stays in its row until a registration holds it or the store has discarded it, whatever fails. The old form deleted the row first and wrote it again after a failure, so one dropped connection could lose a token's reference.
- **D10:** a usable connection for each pass; timeouts, keepalives and a lifetime for the server's connections and the worker's, and none for `migrate`; one answer, 503 and retryable, when a timeout or a lost connection ends a request; and four retention sweeps, which delete rows for good.
- **The entrypoint** passes on only named variables, and refuses what needs no secret before it opens a secret file.

Nothing but the proof runs a sweep, and nothing schedules one. The served runtime (`glow_api`) and the container image stay sealed. There is no deployment, provider, HDE call, stored credential or worker.

**What came before.** Dev Manager 8 approved the design (DM-107, DM-108, DM-111; the reports are in `docs/continuity/dev-manager/reviews/`). B's session stopped once and asked: two chat cases outside its prompt's table asserted the old answer to a database error. Nathan told it to update those two answers, and nothing else in them. The manager verified the code head and merged it into its branch. The run of record is 51175783977 (thirteen jobs).

**The code head under review is `c8f23467164d7c147590d69a5f404701d3778cc3`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 3904697def7937a8338f935416c9af0b37d99361 c8f23467164d7c147590d69a5f404701d3778cc3`, its 34 non-Markdown paths, each changed function read in its whole module:
  - `services/api/glow_server/`: `connections.py`, `retention.py`, `answers.py`, `runtime.py`, `settings.py`, `database/`, and the commands `migrate` and `retention_sweeps`;
  - `services/api/glow_notifications/`: `sweeps.py`, `contract.py`, `persistence.py` and the command `notification_sweeps`;
  - `glow_domain/chat_projections.py`, `glow_profiles/views.py`, `glow_persistence/models.py` (docstrings);
  - `proofs/postgres-ordering/glow_ordering_proof/`: `chat_cases.py`, `chat_support.py`, `chat_settings.py`, `composed_cases.py`, `composed_support.py`; and both packages' `tests/`.
- **What it relies on,** read where it relies on it: `glow_notifications/persistence.py`'s commands, `logout.py` and `delivery.py`; `glow_chat/contract.py`, `reads.py`, `route_reads.py` and its writers; `glow_profiles/tx.py` and `idempotency.py`; `glow_identity/adapter.py` and `revocation.py`; every reader of `OutboxEvent`, `IdempotencyRecord` and the notification ledger; `glow_server/loader.py`, `identity.py` and `cache.py`; Django 5.2.17's connection handling, sessions, database cache and error handlers; psycopg 3.3.6's and libpq's parameters; PostgreSQL's timeouts, `SKIP LOCKED` and data-changing `WITH` queries.
- **The Markdown, as claims about the code:** `configuration.md`, `data-model.md`, `production-contracts.md`, the two READMEs, D24 in the SV4 brief as it now reads, and the SV5 record's section "B".
- **Out of scope:** the worker, its schedule and its advisory lock (session C); allauth's upgrade (before AC1); the brief and the Dev Manager's words.

**The threat model.** Write it in your report: **the token's custody under every failure, and what a retention sweep may never remove.** For each threat give the code that stops it and the test or run that proves it.
- **Assets:** a member's push token and its reference; messages and their order; a command that must happen once; the dead letters reconciliation reads; the server's one process; the secrets and the inherited environment.
- **Actors:** a database that drops, stalls or restarts at any moment; a process that stops anywhere; a second run of the same sweep, or a command, at the same time; a store that refuses or hangs; a member's app that repeats what it is told to repeat; a later developer who adds an event type, a table or a caller of the connection helper.

**The focus.** Give a verdict on each:
1. **The reference's custody.** Go through every step of the fourth step, and every failure at it, with each concurrent actor: a register, a rotation, a revoke, a transfer, `logout`, a second sweep, and a command that runs longer than the sweep's age bound. Is the reference ever in no row and still in the store? Is a token ever discarded while a registration holds its reference? Is one autocommitted `update` truly committed before the read? Does any count say more than the sweep knows?
2. **A row's turn, and a run's end.** Can rows the store refuses, or a drop, keep the others from their turn for good, in this step or in any other? Is what an uncaught error leaves in each step stated truly?
3. **The connection helper and the thread's set.** Is `usable_connection` right after every kind of loss, in and outside autocommit, with a persistent connection? Can `connecting_as` leave a thread with another set's timeouts, or a caller with a closed connection it relied on? What will C's threads meet?
4. **The timeouts.** Does each reach the driver on every connection the server, a sweep or another command makes? Is the rule (two, three and four fifths, capped by the worker's) sound against the watchdog, and are its limits stated: several waits in one request, `connect_timeout`, a deadlock's own second? Which commands beside `migrate` could a timeout break (`createcachetable`, a sweep over a large table)? Can anything else run a migration under a timeout?
5. **The retryable answer.** Is every database error that is a timeout or a drop answered so, and nothing else? **The two rules differ:** the slices take every `InternalError`, by its type's name; the server's handler takes one only with SQLSTATE 25P03. Which `InternalError`s can a slice meet, and is a retry right for them? For **each** route that can now say "repeat this", and for an outcome that is unknown because the commit's answer was lost, does a repeat with the same key and body do the thing once?
6. **Sign-in.** With the account's row locked, a right password is answered 401 with no token. What does a member see, does it count against the address's limit, and does it belong to D10's rule? Look for any other route that hides a timeout behind a final answer.
7. **The retention.** For each table, find every reader of a removed row, by name and by foreign key: can a removal change an answer, let a command happen twice, or hide a fault? Is the closed list right for each of its 37 removed types? Is each comparison on the right clock? Is the bound kept whatever plan PostgreSQL picks, and are an event and its ledger rows removed together under concurrency? What does the missing index cost as `message_submitted` grows?
8. **The entrypoint.** Is any name the server, Gunicorn or Python needs now missing? Is any other value read before or after the change? Is each refusal's order right? Is a failed set-up closed in every thread, with the first exception kept?
9. **Nothing weakened, and the words.** Compare each earlier test and case with `main`'s, the ten rewritten chat cases above all: is each failure or race they showed still shown? Could each new case fail for the reason it names? Is the served runtime unchanged but for `chat_projections.py`, and does an import of `glow_server` from `glow_notifications` reach the image? Is any sentence in the guides, the docstrings, D24 or the record false?

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (961 tests, 2 skipped in a shallow clone), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (475), `ruff` and `mypy`.
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across the sweep, the timeouts, the answers, the retention and the entrypoint; then probes of your own for focus 1, 5 and 7.
- **The chat and composed suites** (71 and 26) on a throwaway PostgreSQL under P06.DB's D4, if Docker allows, and your own probes of a drop at a step no case covers. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a command that a member is told to repeat and that then happens twice, or a sweep that stops for good;
- **a defect at a security boundary,** such as a token's reference that can be lost or discarded while a registration holds it, a row removed that must stay, or a secret or a reference that can be printed;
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
git merge-base --all origin/main HEAD                 # one line: 3904697def7937a8338f935416c9af0b37d99361
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet c8f23467164d7c147590d69a5f404701d3778cc3 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet c8f23467164d7c147590d69a5f404701d3778cc3 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Exact-head review of B'   # must print 0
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
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`; `docs/operations/configuration.md`;
- the brief's D9, D10, D11, "Owned paths", "Exclusions", "Acceptance checks" and "Review plan"; D18, D24 and D25 of the SV4 brief;
- DM-107's report, what it says of D9 and D10; DM-111's, sections 3, 6 and 7;
- the SV5 record's section "B", to its end;
- every module in your scope, whole.

**The runs,** read from GitHub: 51175783977 (B's code), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any thread, and Codex's review of `<PROMPT_SHA>`.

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
