# SV2-L2 exact-head review prompt — the limit on birth details, with a written threat model

- **Owner:** App Manager 17. Nathan starts this session manually, and relays its report.
- **Revision 1, 25 December 2026.**
- **Durable brief:** [SV2-L2 — The limit on birth details](../planning/sv2-l2-birth-details.md), revision 2, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV2-L2 record, "Exact-head review of SV2-L2", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at max.** Effort score 3.67 (confidence 0.74); level probabilities low 0.00, medium 0.00, high 0.07, extra high 0.17, max 0.76. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.35, Opus 5.6 0.65, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.53). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.024, Fable 5.2 at extra high 0.058, Fable 5.2 at max 0.261, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.005, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.045, Opus 5.6 at extra high 0.108, Opus 5.6 at max 0.484, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.002, Opus 5.6 at max with ultracode 0.010, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-25T08:51:49Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. DM-125 follows this review; it is the pre-merge read, or settles a correction first (D-07).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after SV2-L2's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of SV2-L2,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** A member's chart is worked out from their birth details: the date, the time, its precision, the place, the time zone and its source. On the server:
1. **One correction:** a member can correct those details once by themselves, whatever the correction changes, and after that only once support has lifted the limit. A console setting holds the number, from 1 to 3.
2. **No change:** the same six details given again make no new version and ask for no chart.
3. **Free saves:** other details on the date held take no correction while the details held are `missing`, `ambiguous`, `unsupported` or `unavailable`.
4. **The contract's words,** and F03's answers.

It runs in development and test only, on made-up charts. Nothing is served to a real member before P11. There is no deployment, live provider, HDE call or stored credential.

**Why it matters.** Each new chart will be one more call to HDE, and one more way for a member to learn what other people's charts say (OD-103). So the main question is whether one account can get more charts by itself than the brief says.

**What came before.** The Dev Manager approved the brief with BK1 to BK8 (DM-124). The session's prompt, `docs/ephemeral/2026-12-25-sv2-l2-prompt.md`, adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. The manager verified the code head and merged it into its branch. The run of record is 51753456876 (thirteen jobs). Yours is the first independent reading of this code, unless Codex answered.

**The code head under review is `b34a53e21d505010e3855e605246abbe62730727`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 412af1c2ba3d852b6b5368632529bf10058ce987 b34a53e21d505010e3855e605246abbe62730727`, its 19 non-Markdown paths, each changed function read in its whole module:
  - `services/api/`: `glow_profiles/` `change_limits.py`, `operations.py`, `staff.py`, `contract.py`; `glow_domain/profile_settings.py`; `glow_persistence/models.py`; `glow_server/retention.py`; and `tests/` `test_birth_details_offline.py` (new) and `test_change_limits_offline.py`;
  - `packages/contracts/`: `production/` and `tests/`; and what the generator wrote in `apps/mobile/src/contracts/generated/`;
  - `proofs/postgres-ordering/`: `glow_ordering_proof/` `profile_cases.py`, `composed_cases.py`, `composed_support.py`; and `tests/`.
- **What it relies on,** read where it relies on it: `glow_profiles/` `chart.py`, `requirements.py`, `recompute.py`, `idempotency.py`, `settings_store.py`, `tx.py`, `views.py`; `glow_identity/age.py`; and the worker's chart lane in `glow_server/worker.py`.
- **The Markdown, as claims about the code:** the guides the change touches, and the SV2-L2 record, whole.
- **Out of scope:** the birth form and its words (AC2); support's console (P07); what HDE's answers mean, and a bound on tries that bring no chart (P11B); the order of recommendations (P11B); who may bring back an account after a date under 18 (G-01, P07); the Dev Manager's words.

**The threat model.** Write it in your report. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Each way for one account to get another chart by itself,** at the launch value and at 3: the two writers in turn, a date under 18 and back, a replay, a key used again after it expires, two commands at once, a save while the worker is asking or accepting, a state with no chart, the old date given again while the details are `missing`, a lift, a publication of the setting, a consent withdrawn and given again, and a text that differs by a space, a case or a Unicode form. Look for others.
- **Each way to be refused wrongly:** a member who loses their correction, or is shut out, with nothing changed by them.
- **What the counted row, an event, an answer, a refusal or a log line tells someone** about the details.
- **Actors:** the member, on two devices or with a client of their own; staff who lift or publish; someone who reads the database, the logs or a results file; a later developer who adds a state, a detail or a writer.

**The focus.** Give a verdict on each:
1. **The table** (D1). Is every cell of the brief's table what `birth_save` and `count_correction` do together, for each of the six states, no details yet, and a state the code does not know? The session chose that an unknown state counts, whatever is given: is that right?
2. **The date** (BK1). Can the date ever move without a correction, at either writer, in any order? Is "the same date" always the age state's?
3. **The comparison.** Are the six compared exactly as they are stored? Can the wire's form of a time, a null or a text make two equal sets differ, or two different sets equal, after a round trip through PostgreSQL? Does the test on `_port_input` really fail for a detail added later?
4. **The unchanged save.** Does it leave everything as it was but the key's record: versions, events, the mapping, the state, a pending chart? It still ends with the shared recompute: can that surprise a member, or hide or show a profile wrongly?
5. **The order and the locks** (D3). Is every other check still made first, a date under 18 above all? Is the row it compares the one locked? Is it safe beside the worker's accepting step, the eligibility step, a lift, a publication and the retention sweep?
6. **The count.** One save, one correction, whatever it changes; one count for both writers; nothing counted for a refusal, a replay or a rollback. Does support's lift give back exactly one for all six, and is it still refused while no date is held?
7. **The read and the contract.** Is `corrections_left` what a save that takes a correction meets, at every step and at 3? Are the contract's words true in each state? Is the change one that an existing `gapp-api-v1` client can live with?
8. **Nothing leaves.** Can one of the six reach a log line, an exception's text, an event, a refusal, the counted row or a results file, by a database error above all?
9. **The tests.** Compare each earlier test and case the change touches with `main`'s; the record lists them. Could each new one fail for the reason it names? Could one fail by chance with nothing wrong (OD-21)? Are the offline tests' stand-ins true to what they stand for, where the bound rests on them? Does the concurrency run still do what it is there for, with the lift before each save?
10. **The words.** Is any sentence in the guides, the docstrings or the record false, or stronger than the code? Read `retention.py`'s new paragraph on which steps can wait against its five steps.

**The manager's questions, for you to judge:**
1. **The consent version.** After a new onboarding consent version, the same details make no new version, so the row keeps the consent version it was given under, and the chart's port is sent that one. Before this change, a second save renewed it. The manager would leave this as it is and carry it to the integration, since the acceptance has its own record and no code compares the two. Is that right, or should such a save be something else?
2. **The concurrency run made fewer writes:** 549, where the three runs before it made 791, 850 and 859. That machine also took 27 to 34 percent longer over the 52 other cases that all four runs share, by the manager's count. Every kind's floor was met. Read the pull request's run too, and say whether the lift costs the run anything that matters.

**Re-run, at least,** in a scratch copy of the code head, each package in an environment installed from its own lock (`pip install --require-hashes`; `npm ci --ignore-scripts`), under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1100 tests, 2 skipped where there is no Git history), `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof:** its offline tests with `GLOW_ENV=test` (515), `ruff` and `mypy`. **The contract:** its Python tests (60), `npm run check --prefix packages/contracts`, and a second `npm run generate` that changes nothing.
- **Reversals, on copies, thrown away afterwards:** at least eight of the record's, across the table, the date, the comparison, the unchanged save, the order and the lift; then probes of your own for focus 2, 3, 4 and 5.
- **The profile and composed suites** (108 and 55) on a throwaway PostgreSQL under P06.DB's D4, if Docker or a PostgreSQL binary allows, with your own changes between the locks of focus 5. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a correction counted or refused wrongly, a chart asked for that should not be, or a member shut out;
- **a defect at a security boundary,** such as a way to more charts that the brief does not name, a date that moves uncounted, or one of the six leaving where the brief puts it;
- **a false claim that a decision or the merge would rest on (D-07):** a docstring, record, README or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 17. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI and `registry.npmjs.org`, for locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name in the process's environment, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.
- `amthorn78/glow-docs` is private and this repository is public: quote nothing from it.

## 1. Environment check (names only; never print values)

1. You are in `Glow App - No Stream` or in Nathan's Codex environment. In the shell you were given, before any wrapper:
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
   - AWS and GitHub token names may be present (OD-76): record which, never a value.
2. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name. Record the versions of Python (`python3.12`; 3.12.14 is the pinned one), Node, npm and Docker.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 412af1c2ba3d852b6b5368632529bf10058ce987
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet b34a53e21d505010e3855e605246abbe62730727 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet b34a53e21d505010e3855e605246abbe62730727 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-25-sv2-l2-birth-details.md | grep -c -E '^#+ Exact-head review of SV2-L2'   # must print 0
```

The three `echo` lines must print. If any check fails, stop and report: the prompt is stale if its commit is not on the live branch, a non-Markdown path changed there after the code head, or this review is already recorded.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`; `packages/contracts/README.md`; `docs/architecture/production-contracts.md` and `data-model.md`; `docs/operations/configuration.md`;
- the brief, whole (`docs/planning/sv2-l2-birth-details.md`, revision 2); the session's prompt; DM-124's report, whole (`docs/continuity/dev-manager/reviews/2026-12-25-dm-124-sv2-l2-brief.md`); the register's OD-61, OD-64 and OD-103 to OD-105; SV2-L's brief, D1 to D7;
- the SV2-L2 record, whole, "Manager verification of SV2-L2" included;
- every module in your scope, whole.

**The runs,** read from GitHub: 51753456876 (the code head), 51754595355 (the records), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this code.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model, and your answers to the manager's two questions;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
