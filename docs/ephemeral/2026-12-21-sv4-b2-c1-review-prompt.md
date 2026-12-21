# SV4 B2-C1 exact-head review prompt — the sweep's failed delete, B2's narrowed areas and the keep list, with a written threat model

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 1, 21 December 2026.**
- **Durable brief:** [SV4 — the chat and notifications slice](../planning/sv4-chat-notifications.md), revision 15, its section "Stage B": D24 and "Review plan (Stage B)".
- **Why a full review:** B2-C1 changed 90 non-test lines, over the 60 that DM-105's AQ9 allows a delta review. AQ7 adds the areas B2's post-merge review read narrowly.
- **Where the result goes:** the report Nathan relays. The manager records it in the SV4 record, "Exact-head review of B2-C1", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.82 (confidence 0.75); level probabilities low 0.00, medium 0.01, high 0.22, extra high 0.71, max 0.06. Ultracode off, P(on) 0.03. Model probabilities Fable 5.2 0.08, Opus 5.6 0.92, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.89). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.001, Fable 5.2 at high 0.017, Fable 5.2 at extra high 0.055, Fable 5.2 at max 0.005, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.001, Fable 5.2 at extra high with ultracode 0.002, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.009, Opus 5.6 at high 0.196, Opus 5.6 at extra high 0.634, Opus 5.6 at max 0.054, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.006, Opus 5.6 at extra high with ultracode 0.020, Opus 5.6 at max with ultracode 0.002, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-21T22:09:17Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Dev Manager 8's pre-merge read (DM-106) follows this review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run and Codex's review of the commit that holds this prompt (the manager workflow, step 6).
- **Deletion condition:** prune after B2-C1's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **exact-head review of SV4 B2-C1** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.**
- **SV4 B2** (the notification triggers, the deliverer, `logout`, the sweeps and G-04's read: sealed, in process under the proof) merged into `main` with PR62 before its review, by accident, and was kept (DM-104).
- **B2's post-merge review** asked for changes: F1 (custody: a delete whose commit answer is lost leaves a token in no row) and F2 to F4 (missing tests). Usage limits narrowed part of its reading.
- **DM-105** (`docs/continuity/dev-manager/reviews/2026-12-21-dm-105-sv4-b2-post-merge-read.md`) set the fix's form (a), D24's words (AQ1), the two cases (AQ8), and this review's size and extra reading (AQ9, AQ7).
- **B2-C1's session** built it: code `4a8d20a`, run of record 50906459232 (twelve jobs passed, the chat suite 65/65), records `c9b8600`, twelve reversals. The manager verified and merged it.
- **The manager then added two code lines,** one in `scripts/branch_cleanup.py` and one in `scripts/test_branch_cleanup.py`: the branch cleanup's keep list names the new manager branch (DM-104's AP4 and AP5).

**The code head under review is `b3629fc37f5418bb9d065c92316c6bd915d71c64`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 5b7b021bf4f5b0e3749416ad78bb4cbf3d645a5b b3629fc37f5418bb9d065c92316c6bd915d71c64`, its nine non-Markdown paths, each changed function read in its whole module:
  - `services/api/glow_notifications/sweeps.py`, `logout.py` and `providers.py`, and `services/api/tests/test_notifications_delivery_offline.py`;
  - `proofs/postgres-ordering/glow_ordering_proof/chat_cases.py` and `chat_support.py`, and `proofs/postgres-ordering/tests/test_chat_offline.py`;
  - `scripts/branch_cleanup.py` and `scripts/test_branch_cleanup.py`.
- **B2's narrowed areas, in full** (AQ7; the record, "The review's narrowed reading and its nit"). That code is on `main` and unchanged but for B2-C1's. Read it whole, not only where B2-C1 touches it:
  1. **Who is told:** the lock cycles and phantoms between the deliverer and chat's send, block and unmatch, SV2's and SV3's account writers, B1's commands, `logout` and the sweeps. The earlier analysis rested on a reader's trace, with no deadlock search run.
  2. **`logout` (revocation):** `logout.py` whole, with a sign-out racing a register, a rotation and a transfer.
  3. **The sweeps and custody:** `sweeps.py` and `persistence.py`, both whole.
  4. **The seal:** the served runtime cannot import, list or reach B2's modules, commands or fixtures.
- **What they rely on,** read where they rely on it: `glow_notifications/delivery.py`, `glow_chat/contact.py`, `reads.py` and `delivery.py`, `glow_identity/revocation.py`, `glow_profiles/tx.py`, `glow_discovery/interactions.py`, `glow_domain/notifications.py` and `notification_fixtures.py`, `glow_persistence/models.py`, and the chat suite's `chat_suite.py`, `chat_scan.py` and `row_locks.py`.
- **The Markdown, as claims about the code:** the changed lines of `data-model.md`, `production-contracts.md`, the proof README and the CI policy's keep-list line; the record's section "B2-C1" with "Manager verification of B2-C1".
- **Out of scope:** a finding of B2's first review already disposed of or carried (the record, "Exact-head review of B2"; the carried-items file, "Carried from B2's post-merge exact-head review"), unless you find it worse than recorded; the real transport, token store and worker (P09.2, P11B, SV5); the mobile app.

**The threat model.** Write it in your report. For each threat give the code that stops it and the test or run that proves it.
- **Assets:** the token's custody (a reference is held only by an active registration's row, a pending discard's row or the push request; none is discarded while a registration holds it; none is left in no row beyond D24's stated exception); who is told; revocation at a session's end; the installation identifier; the seal; the branches the cleanup must not delete.
- **Actors:** the database failing at each statement of the sweep, at the commit, and staying down; a connection that is really dropped; a process stop between any two statements; two sweeps at once; a sweep racing a register, a rotation, a revoke or a transfer; a token store that fails or breaks its port; two deliverers; a member whose sessions end during a delivery.
- **Entry points:** `run_sweeps` and `notification_sweeps`; `logout.revoke`; the deliverer; B1's commands; the suite's failure simulations; the cleanup workflow.

**The focus.** Give a verdict on each:
1. **F1's fix against D24 and DM-105's item 1.** After a failed delete, does every path end with the token held by a row or a registration, apart from the stated exception? Is a token ever discarded on doubt? Consider two sweeps, and a save that consumes the old row between the failed delete and the rewrite.
2. **A connection that is really dropped.** The suite's `commit_answer_lost` raises after a commit on a healthy connection. In real life the connection is gone. The manager's reading of Django 5.2.17's `Atomic.__exit__` is that it closes the connection when its rollback fails, so the holder read and the rewrite reconnect. The manager has not run this. **Probe it on the throwaway database** (for example by terminating the backend at the commit, and at the delete), and say what the sweep reports and where the token is.
3. **The counts under an outage.** If the database stays down, the delete, the read and the rewrite all fail. The row is then still there, yet the sweep counts `lost` and logs "a reference held by no row". Say whether that is only the conservative count DM-105 accepts, or a false statement that matters.
4. **`_duplicate`.** Is it exactly PostgreSQL's unique violation of the pending discards' reference, and nothing broader? Is the constraint's name right on a database built by the reviewed migrations? Is a refused rewrite harmless to the rest of the run, with no transaction left broken?
5. **The five cases and the new offline test.** Can each fail for the reason it names? Is case 5's inference sound (the sweep selected the registration because it waited on that account's lock)? Three reversals are caught offline only (r3, r5, r12): is a database case missing at a security boundary, above all for a holder found after a failed delete?
6. **The narrowed areas,** 1 to 4 above, each in full. For area 1, run a deadlock search on the throwaway database if you can, and say what it covered.
7. **The words.** AQ2 to AQ4 as given; "before the block is read" made exact; `logout.py`'s and `providers.py`'s docstrings true. `PendingTokenDiscard`'s docstring (`glow_persistence/models.py`) still states the old custody exception and was not in B2-C1's paths: say whether anything rests on it.
8. **The earlier tests.** Only the count, the five plan entries, one comment and one assertion changed. Say whether anything was weakened.
9. **The keep list.** Only one name is added to the list and to its pin, and it is this branch's name exactly. Say whether anything else in the cleanup's behaviour changes.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check && GLOW_ENV=test python manage.py test tests`; `ruff check .`, `ruff format --check .` and `mypy`; `GLOW_ENV=test python manage.py makemigrations --check --dry-run`.
- **The ordering proof:** its offline tests, `ruff` and `mypy`.
- **The cleanup's tests:** `python3.12 -m unittest test_branch_cleanup`, from `scripts/`.
- **Reversals, on copies, restored afterwards:** the record's r1 to r5, r9 and r12, and any other you doubt.
- **The chat suite** on a throwaway PostgreSQL under P06.DB's D4, if Docker allows, with your probes. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a sweep that marks, revokes or removes the wrong rows, a push sent twice, a deadlock, or a cleanup that deletes a kept branch;
- **a defect at a security boundary,** such as a token in no row beyond D24's exception, a reference discarded while a registration holds it, a token or reference where it may not be, a session's end that leaves a registration able to receive a push, a push to anyone but the recipient's own current registrations, or a crossed seal;
- **a false claim that a decision or the merge would rest on.**

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 15. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including Claude Code's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): Docker, loopback only, generated passwords, the run's marker on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name present, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token, reference or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script; run the branch cleanup against the real remote.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:** `for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done`. If any is present, stop and report.
2. **No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set:** `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'`. If any is present, stop and report.
3. **AWS and GitHub token names may be present** (OD-76). Record which. Never read, print or use their values.
4. **The toolchain:** `python3.12` (3.12.14), Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`; Docker if present. Record the versions.
5. **A clean process environment** for every repository command: `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables.

## 2. Start gate

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 5b7b021bf4f5b0e3749416ad78bb4cbf3d645a5b
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet b3629fc37f5418bb9d065c92316c6bd915d71c64 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet b3629fc37f5418bb9d065c92316c6bd915d71c64 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-11-19-sv4-chat-notifications.md | grep -c -E '^#+ Exact-head review of B2-C1'   # must print 0
```

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first. If any check fails, stop and report: the prompt is stale if its commit is not on the live branch, a non-Markdown path changed there after the code head, or this review is already recorded.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`;
- the brief's section "Stage B" (D16 to D31), D18 and D24 above all;
- DM-105's and DM-103's reports, whole;
- the record from section "B2" to its end;
- every module in your scope, whole.

**The runs,** read from GitHub: 50906459232, and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then Codex's review of `<PROMPT_SHA>`, and any thread on the open pull request from `claude/practical-maxwell-nw906f`.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model;
- the focus, item by item, with your verdict, focus item 2's probe among them;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's reviews as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
