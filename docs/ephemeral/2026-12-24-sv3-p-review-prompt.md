# SV3-P exact-head review prompt — the discovery priorities, with a written threat model

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 24 December 2026.**
- **Durable brief:** [SV3-P — Discovery priorities](../planning/sv3-p-discovery-priorities.md), revision 3, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV3-P record, "Exact-head review of SV3-P", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. Its most probable cell without Fable is Opus 5.6 at max (OD-99).
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.98 (confidence 0.99); level probabilities low 0.00, medium 0.00, high 0.00, extra high 0.01, max 0.99. Ultracode off, P(on) 0.03. Model probabilities Fable 5.2 0.99, Opus 5.6 0.01, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.010, Fable 5.2 at max 0.951, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.029, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.000, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-24T23:35:02Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. DM-123 follows this review; it is the pre-merge read, or settles a correction first (D-07).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after SV3-P's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of SV3-P,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** A member can say, for each of ten categories, how much it matters and how much of it they would like, and which one is their number one. On the server:
1. **The order:** recommendations put the people who fit best first, by the ten bands of each pair; and within one fit, in an order keyed for that viewer, day and set of priorities.
2. **The zero rule:** two people are hidden from each other when one has set to 0 the category that is the other's number one. **It changes who may see whom.**
3. **The command and the owner's read,** with a limit of ten changes in a UTC day, and a clearing that the limit never refuses. The contract gains both.
4. **A console setting,** which can switch the order or the zero rule off, each alone.

It runs in development and test only, on made-up bands. Nothing is served to a real member before P11. There is no deployment, live provider, HDE call or stored credential.

**What came before.** The Dev Manager approved the brief with BI1 to BI8 (DM-122). The session's prompt, `docs/ephemeral/2026-12-24-sv3-p-prompt.md`, adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. The manager verified the code head and merged it into its branch. The run of record is 51684346034 (thirteen jobs). Yours is the first independent reading of this code, unless Codex answered.

**The code head under review is `bc9abfa8f6e6972cd052faba3b72b01d15e92721`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 0e3c077cc0fd79c388d0885e96110a18db084b56 bc9abfa8f6e6972cd052faba3b72b01d15e92721`, its 50 non-Markdown paths, each changed function read in its whole module:
  - `services/api/`: the new `glow_domain/priorities.py`; `glow_domain/` `compatibility.py`, `profile_settings.py`; `glow_discovery/`, its seven files; `glow_profiles/` `operations.py`, `contract.py`, `views.py`, `urls.py`, `tx.py`; `glow_persistence/models.py` and migrations 0017 and 0018; and `tests/`;
  - `packages/contracts/`: `production/`, the corpus and `tests/`; and what the generator wrote in `apps/mobile/src/contracts/generated/`;
  - `proofs/postgres-ordering/glow_ordering_proof/`: the new `priority_cases.py`; `discovery_cases.py`, `discovery_support.py`, `discovery_suite.py`, `discovery_settings.py`, `interaction_cases.py`, `profile_cases.py`, `profile_support.py`, `composed_cases.py`, `composed_support.py`; and `tests/`.
- **What it relies on,** read where it relies on it: `glow_profiles/` `settings_store.py`, `idempotency.py`, `change_limits.py`; `glow_domain/` `trusted_eligibility.py`, `eligibility.py`; `glow_chat/`, for what a match depends on; `glow_server/adapters.py`, for what selects the sample adapter.
- **The Markdown, as claims about the code:** the guides the change touches, and the SV3-P record, whole.
- **Out of scope:** the screen, its notice and its words (AC3); whether sign-up asks for a number one (Nathan's, at AC2); the consents' wording and whether Heat is data about sex life (P08); HDE's real bands and its contract (A01, P11B); the Dev Manager's words.

**The threat model.** Write it in your report. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **What one member can learn of another:** their number one, their zeros, and a pair's bands; from the order, from who is there and who is not, from a refusal, a cursor, a count or a time. Say how many changes, pages or days each way takes at the launch values, and at the loosest the console allows. The brief's D8 names some; look for others.
- **What the new table and the two columns tell someone who reads them.**
- **Each way round the limit on changes,** and each way round the zero rule.
- **Actors:** the viewer, on two devices or with a client of their own; a member with several accounts; the person who is hidden; staff who publish or read; someone who reads the database, the logs or a results file; a later developer who adds a statement or a surface.

**The focus.** Give a verdict on each:
1. **The zero rule's reach** (D3). Does every place that shows one member to another, or lets one act on another, apply it, each way round: the selection, the recheck, the like, the pass, an undo, broader discovery, and any read of an interaction or a match? Is there one text of it? Can a NULL, a missing row, a half-written set or the switch let someone through, or hide someone who should be seen?
2. **What it leaves alone.** Is every pair that the rule does not name seen exactly as before? Does a match, a pending like and a conversation stay as the brief says?
3. **The fit** (D2) at every edge of the cut, for no level, for an importance of 0, and for nothing set.
4. **The order's key** (D5). Does the message hold exactly what D5 names, with no two inputs alike? Is the order the same for one set on one day, and another otherwise? **Two views under one key tell what lies between them:** look for every way to get two different pages of the same set on the same day, the `ranking` switch among them (the manager's first question), a corrected birth date, and a change of who is eligible.
5. **One moment.** Are the ten, the versions the batch records and the zero rule's reading of the viewer's rows of one snapshot, under the account's lock? Can a page be built from a set the member no longer holds, or the reverse? Is the order of locks still safe against every other writer, publication and worker step, now that a like, a pass and a page take one more pointer?
6. **The command** (D7). Is each check in the order the prompt gives, and can a refusal hide another? Does a refusal write nothing, an expired request key included? Is the count right at midnight, after a publication that lowers the limit, with two saves at once, and after a clearing? Does a repeat of the key answer as SV2's commands do?
7. **The read and the contract.** Does the read always say what the next command meets, and what the server really does with each switch off? Is every change to the contract an addition that an existing `gapp-api-v1` client can live with?
8. **The table, the setting and the migrations** (D1, D4). Is each constraint right? Is what no row can show held by the writer in every path? Does 0018's reversal hold in both orders with a publication?
9. **Nothing leaves.** Can a priority, a band, a fit or a digest reach a log line, an exception's text, an event, an answer, a statement or a results file, by a database error above all? The scans cannot tell a bare number from ordinary text, and the record says so: is what it offers in their place enough? Can a made-up band be taken for a real one?
10. **The tests.** Compare each earlier test and case the change touches with `main`'s; the record lists them. Look first at `COMMAND_OPERATIONS`, `pages.random_stable_order` and the rewritten ranking test. Could each new one fail for the reason it names? Could one fail by chance with nothing wrong (the manager's second question; OD-21)?
11. **The words.** Is any sentence in the guides, the docstrings or the record false, or stronger than the code?

**The manager's questions, for you to judge:**
1. **Should the order's key also hold the `ranking` switch?** If staff switch the ranking off during a day, a member who holds one set sees the same people in the same keyed order without the fits, and comparing the two pages shows where each fit begins and ends. The session found this and left it, since D5 says what the key holds. The manager would add the switch to the message. Say whether that is right, whether it is enough, and what else belongs there.
2. **Two cases expect a set over made-up bands to give more than one fit.** For the third set of `priorities.a_page_follows_the_fit`, 14 people could all fit alike about once in 4,000 runs. Is that worth mending, and is there another such case?

**Re-run, at least,** in a scratch copy of the code head, each package in an environment installed from its own lock (`pip install --require-hashes`; `npm ci --ignore-scripts`), under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1084 tests, 2 skipped where there is no Git history), `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof:** its offline tests with `GLOW_ENV=test` (514), `ruff` and `mypy`. **The contract:** its Python tests (60), `npm run check --prefix packages/contracts`, and a second `npm run generate` that changes nothing.
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across the zero rule, the fit, the order, the command, the read and the migrations; then probes of your own for focus 1, 4, 5 and 6.
- **The profile, discovery and composed suites** (98, 76 and 54) on a throwaway PostgreSQL under P06.DB's D4, if Docker or a PostgreSQL binary allows, with your own changes between the locks of focus 5. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person shown or hidden wrongly, a wrong order, or a change counted or refused wrongly;
- **a defect at a security boundary,** such as a way to learn a band, a number one or a zero that the brief does not name, or a priority, a fit or a digest that can leave where the brief puts it;
- **a false claim that a decision or the merge would rest on,** a suite that passes without having looked among them.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 16. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI and `registry.npmjs.org`, for locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name in the process's environment, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.
- `amthorn78/glow-docs` is private and this repository is public: quote nothing from it that the brief does not already quote.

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
git merge-base --all origin/main HEAD                 # one line: 0e3c077cc0fd79c388d0885e96110a18db084b56
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet bc9abfa8f6e6972cd052faba3b72b01d15e92721 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet bc9abfa8f6e6972cd052faba3b72b01d15e92721 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-24-sv3-p-discovery-priorities.md | grep -c -E '^#+ Exact-head review of SV3-P'   # must print 0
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
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`; `packages/contracts/README.md`; `docs/architecture/production-contracts.md`, `data-model.md` and `discovery-fixtures.md`, "The server"; `docs/operations/configuration.md`;
- the brief, whole; the session's prompt; DM-122's report, whole; the register's OD-60, OD-64, OD-87 and OD-102; SV3's brief, D3 to D9;
- the SV3-P record, whole, "Manager verification of SV3-P" included;
- every module in your scope, whole.

**The runs,** read from GitHub: 51684346034 (the code head), 51683785599 (cancelled by the push after it), 51685692974 (the records), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this code.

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
