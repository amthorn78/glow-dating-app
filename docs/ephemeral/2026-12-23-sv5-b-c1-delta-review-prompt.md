# SV5 B-C1 delta review prompt — a nested writer's timeout and a deadlock, answered as retryable

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 1, 23 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), D10, "Owned paths", "Exclusions" and B's acceptance check. The correction's form: [DM-112's report](../continuity/dev-manager/reviews/2026-12-23-dm-112-sv5-b-review.md), sections 3, 4 and 6.
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Delta review of B-C1", with a disposition for each finding, and in the brief's "Sessions".
- **Why a delta review:** the correction is 55 non-test lines, within the 60 of the manager workflow, step 6 (DM-112, section 6).
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.9 (confidence 0.88); level probabilities low 0.00, medium 0.00, high 0.12, extra high 0.85, max 0.03. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.02, Opus 5.6 0.98, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.002, Fable 5.2 at extra high 0.017, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.116, Opus 5.6 at extra high 0.825, Opus 5.6 at max 0.029, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.008, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-23T06:14:23Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Its pre-merge read follows (D-07).
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after PR67's run and Codex's review of the commit that holds this prompt.
- **Deletion condition:** prune after B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **delta review of SV5 B-C1** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** SV5 B gave the composed server's database connections timeouts, and one answer when a timeout ends a request: 503 `provider_unavailable`, retryable. Its exact-head review (of `c8f2346`) asked for changes, narrowly, with none blocking. It found that a `glow_chat` writer nested in another slice's transaction still answered a timeout as final; Dev Manager 8 added the deadlock beside it and gave the correction's form (DM-112). B-C1 made it in one commit. Codex, on the commit before, found the same nested writer and the same guard.

**The code head under review is `e33a6135932875bd2ecbf8681c5a9081a4af0365`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff 27e9b91f90ec409983dc87697d56c2586747cb45 e33a6135932875bd2ecbf8681c5a9081a4af0365`, its fifteen paths, **each read as it stands at the head, not the diff alone**:
- `services/api/glow_profiles/operations.py` (`_chat_checked`), `services/api/glow_discovery/interactions.py` (`_checked` and `interact`), `services/api/glow_server/answers.py`, `services/api/glow_server/connections.py`, and the words of `services/api/glow_notifications/sweeps.py`;
- the API's six test files, one of them new, and the proof's one;
- `proofs/postgres-ordering/glow_ordering_proof/`: `composed_cases.py` (the three new cases and their helpers) and the one changed case of `chat_cases.py`; the proof's README, one count.

**And the manager's words that go with it,** as claims about the code: `production-contracts.md`, "A timeout or a lost connection" and "allauth's routes"; `configuration.md`, "Answers and the log"; the carried-items file, "What the app does when one of allauth's routes fails"; the SV5 record from "B-C1" to its end.

**What it relies on,** read where it relies on it: `glow_profiles/tx.py` and `idempotency.py`; `glow_chat/contact.py`; both slices' views; `glow_identity/revocation.py`; every caller of `connecting_as` and `usable_connection`; Django 5.2.17's `BaseDatabaseWrapper`; PostgreSQL's table and row lock modes.

**Out of scope:** what the correction does not touch. The first review's other findings are carried, each with its home, in that review's section of the record; the sweep's steps failing alone is session C's.

**The focus.** Give a verdict on each:
1. **The three places.** For each result a nested writer can give, is the answer right, and is nothing stored when it is retryable: no row, event, request key or consumed page? Is any result now called retryable that a repeat cannot help? Is `staff.py`'s use of `_chat_checked` right too?
2. **A repeat.** For each of the seven commands (consent, pause, resume, unmatch, block, unblock, a like that makes a match), can the same command under the same key ever take effect twice, a commit whose answer was lost included?
3. **The handler.** Is a deadlocked sign-out's or password change's repeat right, as the answer now says? Does a `RevocationError` that ended in a final error stay final? **The manager found that no test says so** for one such as `error:IntegrityError…`; say whether that matters now.
4. **The guard.** Is `_transaction_open` right in every state of Django's wrapper, inside `connecting_as`'s block and on its way out, and for each caller, the commands and the chat suite's settings among them? Can it now refuse a caller that was right?
5. **The three database cases.** Could each fail for the reason it names, and pass for no other? **One departs from its written form:** the prompt and DM-112 hold the profile's row against a pause, but the pause locks that row itself, so the case holds the table in SHARE mode, on Nathan's word. Is that sound, and does it show the nested writer alone waiting? Are the cases steady on a slow or busy runner (the poll of `pg_stat_activity`, "the one statement that waits", the bounds on the time)? Can any of them print a member's value?
6. **The tests and the words.** Is any earlier assertion weaker? Do the two pins hold what SV5 B's rewrite lost? Is any sentence in the docstrings, the guides or the record false, the rule for a sign-out and a refresh above all?

**A short threat model** in your report: for each change, what goes wrong without it, what stops it now, and the test that proves it.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (971 tests, 2 skipped in a shallow clone), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (475), `ruff` and `mypy`.
- **Reversals, on copies:** at least six of the record's own, then probes of your own for focus 1 to 5.
- **The composed suite** (29) on a throwaway PostgreSQL under P06.DB's D4, if Docker allows; and, if you can, a real deadlock inside a nested writer, which no case makes. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is a defect in application behaviour, a defect at a security boundary, or a false claim that a decision or the merge would rest on. A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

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
git diff --quiet e33a6135932875bd2ecbf8681c5a9081a4af0365 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet e33a6135932875bd2ecbf8681c5a9081a4af0365 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --quiet c8f23467164d7c147590d69a5f404701d3778cc3 27e9b91f90ec409983dc87697d56c2586747cb45 -- . ':!*.md' && echo "the correction starts from the reviewed code"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Delta review of B-C1'   # must print 0
```

If any check fails, stop and report. Then **count the correction's non-test lines** yourself, with `git diff --numstat 27e9b91f90ec409983dc87697d56c2586747cb45 e33a6135932875bd2ecbf8681c5a9081a4af0365`, in every file but Markdown and tests (the proof's modules count as tests). More than 60: stop and report, because a delta review is then not enough.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief's D10, "Owned paths", "Exclusions" and B's acceptance check; DM-112's report, sections 3, 4 and 6; the SV5 record's "Exact-head review of B", and from "B-C1" to its end; every path in your scope, whole.

**The runs,** read from GitHub: 51261388130 (B-C1's code) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then Codex's review of `<PROMPT_SHA>`, and any thread on pull request 67.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the short threat model, and the line count;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's reviews as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
