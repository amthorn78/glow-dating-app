# SV5 C2-C2 delta review prompt — a lost session ends its lane's turn, and the order of the failed wakes

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 24 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 8: D11, C2's acceptance check. The correction's form: [DM-117's report](../continuity/dev-manager/reviews/2026-12-24-dm-117-sv5-c2-c1-review.md), BD1 to BD8.
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Delta review of C2-C2", with a disposition for each finding, and in the brief's "Sessions".
- **Why a delta review:** the correction is 10 non-test lines, within the 60 of the manager workflow, step 6 (DM-117, BD6).
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.98 (confidence 0.97); level probabilities low 0.00, medium 0.00, high 0.03, extra high 0.96, max 0.01. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.02, Opus 5.6 0.98, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.001, Fable 5.2 at extra high 0.019, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.029, Opus 5.6 at extra high 0.931, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.009, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-24T08:53:27Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. None follows either, if DM-117's four conditions hold (BD7).
- **Environment** (OD-36): `Glow App - No Stream`; or Nathan's Codex environment (OD-43, OD-99), on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after PR69's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after C2's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **delta review of SV5 C2-C2** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** SV5 C2 and its correction C2-C1 (`cd5d221`, in pull request 69, a draft) completed the background worker: one process that delivers messages, pushes, photo steps and charts from the outbox in PostgreSQL and runs the sweeps, on sample adapters, in development and test only. They made a step that loses its database session end the worker's whole pass. C2-C1's exact-head review (`docs/testing/evidence/2026-12-24-sv5-c2-c1-review.md`) asked for changes, none blocking. **F1:** a wake that has recovered can wait for good behind older ones that keep losing their sessions. **F2:** three slow photos can leave every later lane out for good. **F3:** the deadlock run can fall short of its pushes by chance. The Dev Manager settled them in DM-117, `docs/continuity/dev-manager/reviews/2026-12-24-dm-117-sv5-c2-c1-review.md` (BD1 to BD8). C2-C2 is that correction, in one commit.

**The code head under review is `75b6c65cc4a515942f8485b52486b822e4a91dfd`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff 6769b72f8747f6a6790ba6745b6d2e6251964fa8 75b6c65cc4a515942f8485b52486b822e4a91dfd`, its nine paths, **each read as it stands at the head, not the diff alone**:
- `services/api/glow_server/worker.py`, the only application code: `_lane` is `main`'s again (BD1, F2); `_page` tries the due wakes in the order they failed (BD2, F1); a docstring and a comment;
- the tests: `services/api/tests/test_server_worker.py`; in `proofs/postgres-ordering/`, `glow_ordering_proof/composed_cases.py` and `composed_support.py`, `tests/test_composed_commands.py` and `test_composed_offline.py`. In the two long proof modules, read whole each function the correction changes, and what it calls;
- the words, as claims about the code: `configuration.md` ("One failed wake-up holds no other"), `observability-and-workers.md` and the proof's README; and, at `<PROMPT_SHA>`, C2's acceptance check in the brief, "SV5 C2 carryforward" in the P11 plan (`docs/testing/p11-deferred-acceptance.md`), and the SV5 record from "Exact-head review of C2-C1" to its end.

**What it relies on,** read where it relies on it: `glow_server/connections.py`, `identity.py` and `database/base.py`; `glow_profiles/tx.py`, `chart.py` and `media.py` around their port calls; `glow_chat/delivery.py` and `glow_notifications/delivery.py` where they meet a lost connection; Django 5.2.17's `transaction.Atomic`, `ensure_connection`, `close` and `is_usable`.

**Out of scope:** what the correction does not touch. N4 and N6 of the last review are recorded limits. The photo ports' deadline is the P11 plan's.

**Assertions of earlier tests changed, because the rule did** (BD3). The Dev Manager's list: two of the API's worker tests, `lanes.a_failed_wake_leaves_the_later_ones_their_turn`, `lanes.a_steps_lost_session_…`, and the pinned names and count.

**The focus.** Give a verdict on each:
1. **The lost session.** At each place a session can end (a step's read outside a transaction, its transaction, its commit, a provider's call, the settlement, the page's own query, a sweep's), for a photo lane, the chart's, the policy's and the state sweeps: what is settled, what is said, and what runs next? Is every wake or input that was not finished still pending?
2. **The lock.** Can any later lane now run without the lock, or on a connection that has not checked the database? Take a rival that has the lock, one that took it and gave it back between two lanes, a database that answers under another name, and one that does not answer. Is anything done after the worker knows that another has it?
3. **The order.** For wakes that raise, that lose their session, that fail now and then and that succeed, with and without new arrivals: does each wake that can succeed get its turn, and does every lane and every state sweep have its own? Try random mixes through the worker's own `pass_once`.
4. **What it costs.** Pair 4 says that chat can now wait behind up to 45 provider steps, with figures from a model. Is the bound right? Is anything else held up that was not before: a stop, the sweeps, a member's own write on an account whose photo is waiting?
5. **The deadlock run.** It goes on for its pushes too, and its control ends at 45 seconds. Can it still fail with nothing wrong, or pass having done too little? The control found its deadlock after 12.1 seconds in the run of record, and within 7 in the runs before: is 45 enough on a slow machine?
6. **The new cases.** `lanes.slow_photo_calls_leave_the_later_lanes_their_turn` gives the worker's session one second idle in a transaction for the whole pass: can a slow or busy runner fail it, or pass it, for another reason than the one it names? Does the rival in `lanes.a_steps_lost_session_ends_its_lanes_turn` show what it says?
7. **Nothing weakened.** Compare every changed test and case with `6769b72f8747f6a6790ba6745b6d2e6251964fa8`'s. Is any assertion outside BD3's list gone or weaker? Could each new one fail for the reason it names?
8. **The words.** DM-117's five pairs against its section 6. Is any sentence in the guides, the docstrings, the README, the brief's acceptance check, the P11 plan's entry or the record false?

**DM-117 lets pull request 69 merge with no further read if four conditions hold** (its BD7). Say whether two of them do, at `<PROMPT_SHA>`: the non-test code is BD1, BD2, N5's comment and `SessionLost`'s docstring, and nothing else; and what is added since `0dd0bdf220e1ef23bd6a269c10631d8f6e827f6a` is C2-C2 itself, the Dev Manager's words and report, the README's words on the deadlock run and the suite's count, and the records.

**A short threat model** in your report: for BD1 and BD2, what goes wrong without it, what stops it now, what BD1 newly allows, and the test or case that proves it.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1007 tests, 2 skipped where there is no Git history), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (505), `ruff` and `mypy`.
- **Reversals, on copies:** at least six of the record's own, then probes of your own for focus 1 to 5.
- **The composed suite** (51) on a throwaway PostgreSQL under P06.DB's D4, if one can run, with sessions dropped by you at places no case covers, and a rival worker among them. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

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
git merge-base --all origin/main HEAD                 # one line: 9c96de1b5cf2042935599dbaba9089f6b20d91dc
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 75b6c65cc4a515942f8485b52486b822e4a91dfd HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 75b6c65cc4a515942f8485b52486b822e4a91dfd origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --quiet cd5d22182924f6d2f5fff48bb481f2412af34e8a 6769b72f8747f6a6790ba6745b6d2e6251964fa8 -- . ':!*.md' && echo "the correction starts from the reviewed code"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Delta review of C2-C2'   # must print 0
```

If any check fails, stop and report. Then **count the correction's non-test lines** yourself, with `git diff --numstat 6769b72f8747f6a6790ba6745b6d2e6251964fa8 75b6c65cc4a515942f8485b52486b822e4a91dfd`, in every file but Markdown and tests (the proof's modules count as tests). More than 60: stop and report, because a delta review is then not enough.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief's D11 and C2's acceptance check; DM-117's report; C2-C1's review; C2-C2's prompt, `docs/ephemeral/2026-12-24-sv5-c2-c2-prompt.md`; the SV5 record from "Exact-head review of C2-C1" to its end; every path in your scope, as the scope says.

**The runs,** read from GitHub: 51546805965 (C2-C2's code) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then, on pull request 69, each review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. Two threads are of C2's first head, and C2-C1 answers both. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this correction.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the two conditions of DM-117's, each held or not;
- the short threat model, and the line count;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
