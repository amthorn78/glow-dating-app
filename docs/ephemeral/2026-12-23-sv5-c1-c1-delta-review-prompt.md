# SV5 C1-C1 delta review prompt — five fixes to the worker

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 23 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 6: D10, D11, D13, C1's acceptance check and "Owned paths". The correction's form: [DM-114's report](../continuity/dev-manager/reviews/2026-12-23-dm-114-sv5-c1-review.md), section 1 (BA1 to BA4).
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Delta review of C1-C1", with a disposition for each finding, and in the brief's "Sessions".
- **Why a delta review:** the correction is 57 non-test lines, within the 60 of the manager workflow, step 6 (DM-114, BA4).
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at high.** Effort score 2.05 (confidence 0.90); level probabilities low 0.00, medium 0.03, high 0.88, extra high 0.09, max 0.00. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.00, Opus 5.6 1.00, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 1.00). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.000, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.030, Opus 5.6 at high 0.871, Opus 5.6 at extra high 0.089, Opus 5.6 at max 0.000, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.009, Opus 5.6 at extra high with ultracode 0.001, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-23T13:54:02Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Its pre-merge read, DM-115, follows (D-07).
- **Environment** (OD-36): `Glow App - No Stream`; or Nathan's Codex environment (OD-43, OD-99), on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after PR68's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after C1's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **delta review of SV5 C1-C1** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** SV5 C1 (`134aadc`, in pull request 68, a draft) built the worker: one process that delivers messages, pushes and photo steps from the outbox in PostgreSQL and runs the sweeps, on sample adapters, in development and test only. Its exact-head review asked for changes, with one finding blocking. The Dev Manager gave each fix's form in DM-114, `docs/continuity/dev-manager/reviews/2026-12-23-dm-114-sv5-c1-review.md`, section 1 (BA1 to BA4). C1-C1 made five of the six, R1 to R5, in one commit. **R6 is not in it:** with it the code came to 70 lines, so it goes to session C2, as BA4 says.

**The code head under review is `10457d0fc55099a9404fca0deae2e99172d95e1d`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff 604c7a99056d86339ab4599a30cc7a9cb98feeee 10457d0fc55099a9404fca0deae2e99172d95e1d`, its fourteen paths, **each read as it stands at the head, not the diff alone**:
- under `services/api/`: `glow_chat/delivery.py`; `glow_notifications/delivery.py` and `sweeps.py`; `glow_server/worker.py` and `management/commands/run_worker.py`;
- the tests: `services/api/tests/test_server_worker.py` (ten new); in `proofs/postgres-ordering/`, `glow_ordering_proof/chat_cases.py` (three new cases, and their helper) and `tests/test_chat_offline.py` (the pins);
- the words, as claims about the code: `configuration.md`, `observability-and-workers.md`, `local-development.md`, `data-model.md`, `production-contracts.md`, the proof's README; and, at `<PROMPT_SHA>`, the SV5 record's dated note under C1's tables and its section "C1-C1".

**What it relies on,** read where it relies on it: `glow_server/connections.py`, `identity.py`, `database/base.py` and `retention.py`; `glow_chat/contact.py`; `glow_identity/revocation.py`; `glow_notifications/logout.py`; `glow_profiles/tx.py`; every writer and reader of `OutboxEvent`; Django 5.2.17's `auto_now`, `update()`, `ensure_connection` and `is_usable`; Python 3.12's signals and `time.sleep`.

**Out of scope:** what the correction does not touch. R6, R7 and M2 are C2's; R8, M1 and M3 are in the P11 plan; R9 and R10 are words; R11 waits for the next change to each file.

**The focus.** Give a verdict on each:
1. **R1, the lapsed lease's wait.** Is the time right for every state and every attempt, the fifth among them: the later of the lease's end and the attempt's start plus its wait, on one clock? Can a message still be ended early, overtake another, or now wait for good? Does the second transaction (`_recover`) meet the same rule? Is a manual drain (no wait given) as it was?
2. **R2, one clock.** Does any path still write the process's time where the wait is read from? What did `save()` do that `update()` does not, and does anything need it?
3. **R3, the wrong database.** Is the exact text the only one the wrong database can leave the expiry step in? Can it be lost, or be met elsewhere in the sweep and still be counted as a row that failed? Can an ordinary error now end the run?
4. **R4, the stop.** Can the signal still be lost, or still hang the process, at any moment: before the handler is set, between the check of the flag and the pause, during a call, in a second signal, on the way out? Is the flag right for C2's loop in a thread, which keeps a `threading.Event`?
5. **R5, the question before each call.** Is there any push or discard left that can follow a lost lock? Is a reconnect in the middle of an event sound: the lease still this worker's, the facts still good enough? Is the question right for the callers that are not the worker (the two one-shot commands, the chat suite)? **With the database unreachable,** each of at most ten devices now tries a new connection for up to 10 seconds: does that lengthen a pass, or delay a stop, enough to matter in this item?
6. **The tests.** Each fix and each of seven guards has a test. Could each fail for the reason it names, and pass for no other? Most use doubles for the connection and the transaction: does a double hide what the test claims? Is the process test for R4, which sends real signals from a trace function and has limits of 5 and 10 seconds, steady on a slow or busy runner? Is any earlier assertion weaker?
7. **The words.** Is any sentence in the guides, the docstrings, the dated note or the section "C1-C1" false? Do they agree with the code now that R6 is out: the photo row's "at least 60 seconds old", the paragraph on how long an unchecked photo stays shown, and what C2 still has to correct?

**A short threat model** in your report: for each fix, what goes wrong without it, what stops it now, and the test that proves it.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (992 tests, 2 skipped where there is no Git history), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (475), `ruff` and `mypy`.
- **Reversals, on copies:** at least six of the record's own, then probes of your own for focus 1 to 5.
- **The chat and composed suites** (79 and 36) on a throwaway PostgreSQL under P06.DB's D4, if one can run; and, if you can, a real drop of the connection (`pg_terminate_backend`) between two pushes and between two discards, which no case makes. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is a defect in application behaviour, a defect at a security boundary, or a false claim that a decision or the merge would rest on. A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 16. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL, from that image or a local binary, on loopback or a Unix socket, with generated values, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name in the process's environment, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.

## 1. Environment check (names only; never print values)

1. In the shell you were given, before any wrapper:
   ```bash
   for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
   compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'
   ```
   - **Nothing printed:** go on.
   - **In Nathan's Codex environment, and only the first line's three names printed:** you may go on (DM-114's BA8). Record which names. Never read a value, and open no file and no process that holds one. Start **every** command, Git included, in an environment that begins empty and names each variable it passes, and first repeat both checks inside it:
     ```bash
     env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8 bash --noprofile --norc
     ```
     A name still printed there stops you.
   - **Anything else printed, or a name printed in any other environment:** stop and report.
2. **AWS and GitHub token names may be present** (OD-76). Record which. Never read, print or use their values.
3. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name.
4. Record the versions of Python (`python3.12`; 3.12.14 is the pinned one) and Docker. Node is not needed.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 78c8f18366f430d2dee822bf55b9e5808ceb1594
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 10457d0fc55099a9404fca0deae2e99172d95e1d HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 10457d0fc55099a9404fca0deae2e99172d95e1d origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --quiet 134aadc6aa567e03d08c7ee8e2a669312c711d0f 604c7a99056d86339ab4599a30cc7a9cb98feeee -- . ':!*.md' && echo "the correction starts from the reviewed code"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Delta review of C1-C1'   # must print 0
```

If any check fails, stop and report. Then **count the correction's non-test lines** yourself, with `git diff --numstat 604c7a99056d86339ab4599a30cc7a9cb98feeee 10457d0fc55099a9404fca0deae2e99172d95e1d`, in every file but Markdown and tests (the proof's modules count as tests). More than 60: stop and report, because a delta review is then not enough.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief's D10, D11, D13, C1's acceptance check, "Owned paths" and "Exclusions"; DM-114's report, sections 1 to 3; the first review's report (`docs/testing/evidence/2026-12-23-sv5-c1-review.md`), R1 to R6, R9, R10 and "Claims to correct for the decision"; the SV5 record's dated note under C1's tables, "Exact-head review of C1", and from "C1-C1" to its end; every path in your scope, whole.

**The runs,** read from GitHub: 51343104888 (C1-C1's code) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then, on pull request 68, any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this correction. An earlier run of the pull request, 51336962845 on `604c7a9`, failed at the install of the test browser; the record says why, and it is not in your scope.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the short threat model, and the line count;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
