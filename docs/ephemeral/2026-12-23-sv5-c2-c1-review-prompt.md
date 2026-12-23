# SV5 C2-C1 exact-head review prompt — the review's corrections, with a written threat model

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 23 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 8: D11, D12, D14, C2's acceptance check (with DM-116's text), "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Exact-head review of C2-C1", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.81 (confidence 0.82); level probabilities low 0.00, medium 0.00, high 0.20, extra high 0.78, max 0.02. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.002, Fable 5.2 at extra high 0.008, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.196, Opus 5.6 at extra high 0.764, Opus 5.6 at max 0.020, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.002, Opus 5.6 at extra high with ultracode 0.008, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-23T23:42:53Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The Dev Manager's pre-merge read, DM-117, follows this review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`; or Nathan's Codex environment (OD-43, OD-99), on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after C2's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of SV5 C2-C1,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** SV5 made one server of the app's slices (`services/api/glow_server/`) and one background worker. C2, its last session, added the worker's chart step, the whole journey, two proof commands and a search for deadlocks. Its exact-head review asked for changes, none blocking (`docs/testing/evidence/2026-12-23-sv5-c2-review.md`; its findings are C1 to C12, B1 to B4 and R1). The Dev Manager settled them in DM-116 (`docs/continuity/dev-manager/reviews/2026-12-23-dm-116-sv5-c2-review.md`, BC1 to BC10). **C2-C1 is that correction:**
1. **A failed wake waits a minute** (C2, C3; BC1), and neither the failed wakes of a lane nor its new ones can keep the other from their turn.
2. **A step's own lost session ends the pass** (B1; BC2), though the step answers `error` and Django has a new session by then.
3. **Birth text the chart port would read as blank is refused at the door** (C1; BC3); and one proof command refuses an address that is not ASCII (C5).
4. **The proof looks where it did not** (C6 to C9, B2, R1): the journey's pushes, the worker's own statements, an answer for another revision, identifiers and thrown-away answers in the scans, an empty suite, and a deadlock run that goes on until it has done enough.

It is 66 non-test lines. DM-116 (BC7) asks for a full review above 60, so this is one, and no delta review. It runs in development and test only, on sample adapters. There is no deployment, live provider, HDE call or stored credential.

**The code head under review is `cd5d22182924f6d2f5fff48bb481f2412af34e8a`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this). The run of record is 51463582082 (thirteen jobs). Yours is the first independent reading of this code, unless Codex answered.

**Your scope:**
- **The correction, in full:** `git diff 220acca0895a38c335c1db3f670a8e899ec0ee80 cd5d22182924f6d2f5fff48bb481f2412af34e8a`, its 12 non-Markdown paths, each changed function read in its whole module:
  - `services/api/glow_server/worker.py`; `glow_profiles/operations.py`; `services/api/tests/`;
  - `proofs/postgres-ordering/glow_ordering_proof/`: `composed_cases.py`, `composed_support.py`, `composed_suite.py`, `composed_scan.py`, `composed_code.py`; and `tests/`.
- **What it relies on,** read where it relies on it: `glow_server/connections.py`, `registry.py` and `retention.py`; `glow_profiles/tx.py`, `chart.py` and `media.py`; `glow_domain/provider_contracts.py`; Django 5.2.17's `transaction.Atomic` and its connection's `close`, `is_usable` and `execute_wrappers`; `profile_support.py` and `identity_scan.py`; the push transport's sample.
- **The rest of the pull request,** `git diff 9c96de1b5cf2042935599dbaba9089f6b20d91dc cd5d22182924f6d2f5fff48bb481f2412af34e8a`: the first review read it. Read again only what this correction changes the meaning of.
- **The Markdown, as claims about the code:** the four guides the correction touches, the proof's README, the brief's C2 acceptance check, and the SV5 record's sections "C2-C1" and "Manager verification of C2-C1".
- **Out of scope:** what DM-116 leaves out (C4, C10, C12 in the code; BC9; BC10); allauth's upgrade; the real chart adapter (P11B, A01).

**The threat model.** Write it in your report: **what a failed, lost or repeated wake can hold up or repeat, and what evidence the merge trusts.** For each threat give the code that stops it and the test or run that proves it.
- **Assets:** each member's turn: a profile that should show, a photo to be checked or deleted, the sweeps behind them; one worker at a time; a provider not asked without end; a member's identifier and an answer about them; the evidence itself.
- **Actors:** a step, a provider or a settlement that fails always, now and then, or by ending the session; a burst of new events; a worker killed or restarted; a second worker; a slow or loaded machine; a suite that looks at nothing; a later developer.

**The focus.** Give a verdict on each:
1. **The page.** For every mix of wakes that raise, that lose their session, that fail now and then and that succeed, with and without new arrivals: does each wake that can succeed get its turn, and does each lane keep its pause? Is an entry ever lost, kept for good or tried early? What of the policy lane, whose queue is narrowed when an adapter is missing?
2. **The lost session.** At each statement of each step, of the settlement and of the page's own queries: what ends the pass, what is settled, what is said? Can a session be taken for lost when it was not, or renewed on purpose and taken for lost? Is anything done after another worker has the lock?
3. **The birth text.** Does the door refuse exactly what the port cannot take, in every writer of those texts, and nothing it could? Is its place among the other refusals right, a replayed command's included?
4. **Each finding of the first review.** For C1, C2, C3, C5 to C9, C11, B1 and B2: is it closed, in the review's own terms? Try each of its surviving faults again: one key for both pushes, the revision not compared, a clean line that held nothing, a statement error of the worker's.
5. **The deadlock run.** After its 45 seconds, a full kind that uses up matches, members or photos is left out. Does the run still search for what D14 and DM-106 ask, on a fast machine and on a slow one? Is it steady now: could it fail with nothing wrong, or pass having done too little? Does the watch see every connection of the worker's, and change nothing it should not?
6. **The scans.** Do they now hold what they say, at the moment they are read? Can a held identifier, reference or version meet an innocent text and fail a run by chance, as in run 51393746500?
7. **Nothing weakened.** Compare each earlier test and case with `220acca`'s: the failed wakes' case and its clock, the two of `storm.`, `ScanTests`, and the queue stand-ins. Could each new one fail for the reason it names?
8. **The words.** DM-116's eleven pairs against its text. Is any sentence in the guides, the docstrings, the README, the brief's acceptance check or the record false?

**Three points of the manager's, for you to judge.** For each, say whether it is in a correction class, and what the smallest right fix is:
1. **An order with no test.** `_wakes` takes a failed entry out as its wake is tried, so that it goes back behind every earlier failure. Updated in its place instead, it passes every test, and a wake that has recovered behind ninety that still fail does not settle in 3,000 seconds (108 as built). C2's acceptance check says that neither kind can keep the other from their turn.
2. **The lanes behind.** From 60 wakes of one lane that each lose their session at every try, the lanes after it never run (the record, "Limits"). The manager recommends a stated limit, in the P11 plan, before a worker is deployed. The other form: a lane that ended a pass sits out the next one.
3. **Two forms that are not DM-116's.** The session's prompt told it to stop if the work needed another form. It went on, and said so: the wakes' page after a lost session, and the kinds left out after 45 seconds. Is each needed, and is each right?

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1005 tests, 2 skipped where there is no Git history), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (505), `ruff` and `mypy`.
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across the page, the session, the birth text, the watch, the run's length and the scans; then probes of your own for focus 1, 2, 4 and 5.
- **The composed suite** (50) on a throwaway PostgreSQL under P06.DB's D4, if Docker or a PostgreSQL binary allows, with sessions dropped by you at places no case covers. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a wake or an input left for good that should end, or a lane that stops for good;
- **a defect at a security boundary,** such as an answer written for someone else, work done after another worker has the lock, or a value that can be printed;
- **a false claim that a decision or the merge would rest on,** a suite that passes without having looked among them.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 16. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name in the process's environment, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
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
3. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name. Record the versions of Python (`python3.12`; 3.12.14 is the pinned one) and Docker.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 9c96de1b5cf2042935599dbaba9089f6b20d91dc
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet cd5d22182924f6d2f5fff48bb481f2412af34e8a HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet cd5d22182924f6d2f5fff48bb481f2412af34e8a origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Exact-head review of C2-C1'   # must print 0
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
- root `AGENTS.md` and `CLAUDE.md`; `proofs/postgres-ordering/README.md`; `docs/operations/configuration.md` and `observability-and-workers.md`;
- the brief's D11, D12, D14, C2's acceptance check and "Review plan"; C2-C1's prompt, `docs/ephemeral/2026-12-23-sv5-c2-c1-prompt.md`;
- the first review's report and DM-116's, whole; of DM-114's, what it says of R7;
- the SV5 record's sections "Exact-head review of C2" and "C2-C1", to its end;
- every module in your scope, whole.

**The runs,** read from GitHub: 51463582082 (C2-C1's code), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then pull request 69: each review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. Two threads are of the first head, and this correction answers both. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this code.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any; the manager's three points among them;
- each finding of the first review, closed or not;
- the threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
