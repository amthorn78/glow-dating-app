# SV5 C1 exact-head review prompt — the worker, with a written threat model

- **Owner:** App Manager 16. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 2, 23 December 2026.** Revision 1 (`ae2c932`) was never given. Revision 2 says that Codex has not read this head, where C1's session ran, and that its final message was not relayed.
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 4: D11, D12 but for the chart step, D13, C1's owned paths and acceptance check, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Exact-head review of C1", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.97 (confidence 0.98); level probabilities low 0.00, medium 0.00, high 0.00, extra high 0.03, max 0.97. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.99, Opus 5.6 0.01, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.029, Fable 5.2 at max 0.951, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.010, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.000, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-23T10:01:53Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The Dev Manager's pre-merge read follows this review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`; or Nathan's Codex environment (OD-43, OD-99), once `DATABASE_URL`, `HD_API_KEY` and `GEO_API_KEY` are taken out of it. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run. Codex refused to review `ae2c932` at 09:58 UTC on 23 December: the account's usage limit for code reviews. So this review runs without that reading (the manager workflow, step 7). Codex still has to complete on the final head before the merge.
- **Deletion condition:** prune after C1's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **exact-head review of SV5 C1,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 2, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** SV5 made one server of the app's slices (`services/api/glow_server/`) and made its background clean-up safe. C1 adds the worker: one process with one loop over the outbox in PostgreSQL and no broker.
- **D11:** one worker at a time, by an advisory lock each new connection takes; lanes that each fail alone; the notification sweep's four steps, which now fail alone too, and the retention sweeps, on a schedule; a clean stop; the worker's own log events.
- **D12:** a registry that gives each of the 38 event types one owner. 23 are settled with no effect. A photo's event only wakes its step; sweeps find what is left by the photo's state. `birth_input_submitted` waits for C2.
- **D13:** chat's wait between attempts, 30, 60, 120 and 240 seconds, worked out from the event's row; and an end, after five attempts, for an event whose own transaction keeps failing, in both deliverers.

It starts in development and test only, on sample adapters. The served runtime (`glow_api`) and the container image stay sealed. There is no deployment, live provider, HDE call or stored credential.

**What came before.** Dev Manager 8 approved the design (DM-107, DM-112, DM-113; the reports are in `docs/continuity/dev-manager/reviews/`). C1's prompt, `docs/ephemeral/2026-12-23-sv5-c1-worker-prompt.md`, adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. The manager verified the code head and merged it into its branch. The run of record is 51298853051 (thirteen jobs). **Yours is the first independent reading of this code:** Codex's automatic review did not run, because of a usage limit.

**The code head under review is `134aadc6aa567e03d08c7ee8e2a669312c711d0f`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 78c8f18366f430d2dee822bf55b9e5808ceb1594 134aadc6aa567e03d08c7ee8e2a669312c711d0f`, its 41 non-Markdown paths, each changed function read in its whole module:
  - `services/api/glow_server/`: the new `worker.py`, `registry.py`, `worker_runtime.py`, `diagnostics.py` and the command `run_worker`; `connections.py`, `database/base.py`, `loader.py`, `retention.py`, `runtime.py`, `start.py`, `wsgi.py`, `samples.py`, `cache.py` and the command `retention_sweeps`;
  - `services/api/glow_chat/`: `delivery.py`, `events.py`, `contract.py`; `glow_notifications/`: `delivery.py`, `sweeps.py`, `logout.py`, `providers.py` and the command `notification_sweeps`; `glow_profiles/`: `media.py`, `events.py`;
  - `glow_api/telemetry.py` and `configuration_profiles.py`;
  - `proofs/postgres-ordering/glow_ordering_proof/`: `chat_cases.py`, `composed_cases.py`, `composed_suite.py`, `composed_support.py`; and both packages' `tests/`.
- **What it relies on,** read where it relies on it: every writer and reader of `OutboxEvent`; `glow_chat/contact.py` and its transaction helper; `glow_identity/revocation.py`; `glow_profiles/tx.py`, `settings_store.py` and the photo steps `review`, `run_check`, `recheck` and `request_purge`; `glow_notifications/persistence.py`; `glow_server/identity.py`, `adapters.py` and `settings.py`; the sample adapters; Django 5.2.17's `Atomic`, `ensure_connection` and `close`; PostgreSQL 17's advisory locks and `pg_locks`; Python 3.12's signals and `threading.Event`.
- **The Markdown, as claims about the code:** `configuration.md`, `observability-and-workers.md`, `environment-inventory.md`, `environments.md`, `local-development.md`, `data-model.md`, `production-contracts.md`, the two READMEs, and the SV5 record's section "C1".
- **Out of scope:** C2 (the chart step, the journey with the worker alone, AC1's two commands, the concurrency run); allauth's upgrade (before AC1); the Dev Manager's words.

**The threat model.** Write it in your report: **what is called, when, how often and in what order, and what a stopped or doubled worker does.** For each threat give the code that stops it and the test or run that proves it.
- **Assets:** a member's messages and their order; a removal, a sign-out or a token revocation that must reach the provider; a push that must not repeat; a push token's reference; a photo that must not be shown unchecked, and one that must be deleted; the durable record of what was done; the log.
- **Actors:** a database that drops, stalls, restarts or is another database; a worker killed anywhere, started twice or restarted in a loop; a provider or store that refuses, hangs or answers late; a server writing events at the same time; a later developer who adds a type, a lane or a caller of a deliverer.

**The focus.** Give a verdict on each:
1. **One worker.** Is there any way for the loop to run a statement or make a call on a connection that does not hold the lock: after a silent reconnect, inside a slice's own transaction helper, in a sweep's step, in a thread of the server's process? What does a worker that lost its connection in mid-call still do, and what may its successor do meanwhile? Is `WorkerBusy`, a `BaseException`, right at every `except` it crosses?
2. **Order, and no lost message.** Can a message overtake another, or be lost by an outage shorter than 7 minutes? Go through each way an attempt can be spent, a lapsed lease above all (the manager's first finding, below). Is each time comparison on the right clock?
3. **A stuck event.** For each statement of the lease, the plan, the call, the receipt, the second transaction and the mark, in both deliverers: what is counted, what is stored, what is logged, and does the event end? Can one event still hold its lane for good? What is left when the provider accepted a call and every receipt failed?
4. **The registry, and what is settled.** Is each of the 38 owners right, and does nothing read the 23? Can an event be marked `delivered` with its step not run, or its adapter missing? After each answer of each photo step, an `error` and a refusal among them, does a sweep still find the photo?
5. **The photos.** Can a photo that stays keep the others from their turn, in a wake or in a sweep? With the check switched on, how long can an approved photo stay shown unchecked at five a minute, and is that stated? How often is a real check, hold or store asked about one photo?
6. **The sweeps.** Does each step fail alone, with the command's status right? Is a foreign database the end of the run at every place it can be met (the manager's second finding)? What do the narrowed `except` clauses now let out? How long can a step hold chat, or a stop, with 500 rows and a slow store?
7. **Start and stop.** Can either role be passed, by any command, module or setting? Does each refusal print one fixed code and no value? Is SIGTERM right at every moment, before the handler is set too (the manager's third finding)? Is the exit status right for each end?
8. **The log and the served runtime.** Can a reference, a text, an identifier, a token or an exception's words reach an event? Is an idle pass silent in every configuration, a missing adapter's included? Do the changes to `glow_api`'s two files leave the served runtime and the image as they were? Two slices, `glow_chat` and `glow_notifications`, now import `glow_server`: does anything sealed import them?
9. **What no test names.** The manager's reversals, below, found eight guards with no test or case. For each, does the behaviour sit at a security boundary, or does an acceptance check rest on it?
10. **Nothing weakened, and the words.** Compare each earlier test and case with `main`'s: the sweep's three offline tests, the entrypoint's refusals (whose secret files are now made up) and the three nested-writer cases above all. Could each new case fail for the reason it names? Is any sentence in the guides, the docstrings or the record false?

**The manager's three findings, for you to judge.** Confirm or refute each, and say whether it is in a correction class and what the smallest right fix is:
1. **A lapsed lease skips chat's wait.** `OutboxDelivery._ready` applies the wait to a `pending` event only. An event left `leased`, by a worker that died or lost its connection in mid-call with the recording lost too, is taken again when the lease ends: 30 seconds after each of its first four attempts. Five such losses in a row end a message in about 2.5 minutes.
2. **A foreign database inside the expiry step is counted as rows that failed:** `expire_found` turns every error into a `RevocationError`, and the run ends only at the next step's connection.
3. **The stop signal can hang the worker, rarely:** the handler calls `Event.set()` in the main thread, which can be inside `Event.wait()` holding the same lock. 2 of 300 test processes hung at a pause of 10 microseconds, and none of 300 at one second.

**The eight guards with no test:** a busy lock as an ordinary exception; the thread's ownership not put back; a photo step's foreign database passed over; a push transaction's foreign database as an outcome; the retention command's foreign database unnamed; a failed retention step unsaid; the fifth lapsed lease's bound left out; the registry's empty selection made to select all.

**Two things to know about C1's session.**
- It ran in Codex, and found `DATABASE_URL`, `HD_API_KEY` and `GEO_API_KEY` in its outer shell. It went on in a cleared environment, where its prompt told it to stop. It says that it read and passed on no value. Check that nothing in the change, the record or the run's logs looks like one, and never print it if something does.
- Its final message was not relayed, so any defect it saw outside its own paths is not known. Look for one where C1's code meets `main`'s.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (982 tests, 2 skipped where there is no Git history), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (475), `ruff` and `mypy`.
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across the lock, the wait, the second transactions, the leases, the registry, the photo pages and the sweep; then probes of your own for focus 1, 2, 3 and 6.
- **The chat and composed suites** (76 and 36) on a throwaway PostgreSQL under P06.DB's D4, if Docker allows, with your own probes of a drop or a kill at a step no case covers. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a message lost or out of order, an event settled that nothing handled, or a lane that stops for good;
- **a defect at a security boundary,** such as a removal or a sign-out that never reaches the provider with nothing left to say so, a token's reference in no row, two workers working at once, or a value that can be printed;
- **a false claim that a decision or the merge would rest on.**

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 16. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): Docker, loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name present, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:** `for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done`. Run it in the shell you were given, before any wrapper or cleared environment. If any is present, stop and report.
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
git merge-base --all origin/main HEAD                 # one line: 78c8f18366f430d2dee822bf55b9e5808ceb1594
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 134aadc6aa567e03d08c7ee8e2a669312c711d0f HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 134aadc6aa567e03d08c7ee8e2a669312c711d0f origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Exact-head review of C1'   # must print 0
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
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`; `docs/operations/configuration.md` and `observability-and-workers.md`;
- the brief's D3, D4 and D10 to D14, "Owned paths", "Exclusions", "Acceptance checks" and "Review plan"; C1's prompt;
- the reports of DM-107, DM-112 and DM-113, what each says of the worker, D11 to D13 and session C;
- the SV5 record's section "C1", to its end;
- every module in your scope, whole.

**The runs,** read from GitHub: 51298853051 (C1's code), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any thread or comment.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any; the manager's three among them;
- the threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and the pull request as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
