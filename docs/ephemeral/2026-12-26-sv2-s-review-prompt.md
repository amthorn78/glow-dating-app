# SV2-S exact-head review prompt — sign-up's answers, with a written threat model

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 2, 26 December 2026.** Revision 1 (`89d1137`) was never given: DM-132 changed the code first. This one has the head after correction C1, its run, and one question more (DM-132, BS9).
- **Durable brief:** [SV2-S — Sign-up's answers, and what they start a member with](../planning/sv2-s-sign-up-answers.md), revision 3, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV2-S record, "Exact-head review of SV2-S", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.8 (confidence 0.83); level probabilities low 0.00, medium 0.00, high 0.02, extra high 0.16, max 0.82. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.60, Opus 5.6 0.40, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.47). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.012, Fable 5.2 at extra high 0.095, Fable 5.2 at max 0.487, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.005, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.008, Opus 5.6 at extra high 0.063, Opus 5.6 at max 0.325, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.001, Opus 5.6 at max with ultracode 0.003, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: model near tie between Fable 5.2 and Opus 5.6. Sent 2026-12-26T18:05:48Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The Dev Manager's pre-merge read follows it, or settles a correction first (D-07).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after SV2-S's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of SV2-S,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 2, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** Sign-up asks a person what they are looking for. On the server:
1. **The answers:** "looking for" has four main answers and four finer ones, which stand only beside their own main one. Orientation has nine answers. A new console setting, `profile.starting_points`, says which answers are main, and what each starts a member with.
2. **One save sets both:** the first answer gives the member ten priorities to start with, and makes their "show me" set for this field equal to their own answers. A later answer moves each of the two until the member makes it their own. For the set, a mark on the preferences row says which (`looking_for_follows`); for the priorities, the column `starting_answer`.
3. **A read for its owner alone** says what still goes with their answers.
4. **A profile shows without words** about its owner.
5. **Two migrations:** three columns, and a seed with version 2 of two lists, whose reversal looks twice.
6. **The contract's change** (the brief's D7).

It runs in development and test only, on made-up people. Nothing is served to a real member before P11. There is no deployment, live provider, HDE call or stored credential.

**Why it matters.** The answer decides, by itself, who sees whom and in which order, for every new member. So the main questions are two. Can what a member chose themselves be overwritten or lost? And can anybody be shown, for a moment or for good, to people they did not choose?

**What came before.** The Dev Manager approved the brief with BR1 to BR8 (DM-131). The first session's prompt, `docs/ephemeral/2026-12-26-sv2-s-prompt.md`, adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. That session's head was `24a3f9b`. The server then told by comparing whether a set goes with the answers, so a set that the member chose could be moved once an answer had come to match it. DM-132 settled that the server remembers whose set it is, and a second session built it as correction C1 (`docs/ephemeral/2026-12-26-sv2-s-c1-prompt.md`). The manager verified both and merged them into its branch. The run of record is 51984389526 (fourteen jobs). Codex completed two reviews of the code before C1 with no finding (`5d8b29a`, `89d1137`). Yours is the first full reading.

**The code head under review is `f091ff7a6aca996e72bca3b7363460db1cde36db`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 70eb1bb1acd5343f0cc18b9d1aa27c61360acc06 f091ff7a6aca996e72bca3b7363460db1cde36db`, its 42 non-Markdown paths, each changed function read in its whole module:
  - `services/api/`: `glow_domain/` `profile_settings.py`, `profile_fields.py`; `glow_profiles/` `operations.py`, `catalog.py`, `contract.py`, `requirements.py`, `recompute.py`, `views.py`, `urls.py`; `glow_persistence/models.py` and `migrations/` `0019_starting_points.py`, `0020_sign_up_seed.py`; and `tests/`, with `test_sign_up_offline.py` (new);
  - `packages/contracts/`: `production/`, `corpus/` and `tests/`; what the generator wrote in `apps/mobile/src/contracts/generated/`; and `apps/mobile/src/profiles/policy.test.ts`;
  - `proofs/postgres-ordering/`: `glow_ordering_proof/`, with `starting_cases.py` and `starting_discovery_cases.py` (new), and `tests/`.
- **What it relies on,** read where it relies on it: `glow_domain/priorities.py`; `glow_profiles/` `idempotency.py`, `settings_store.py`, `tx.py`, `change_limits.py`; `glow_discovery/` `predicates.py`, `pages.py`, `policy.py`; and migration 0018, whose reversal 0020's follows; and `glow_chat/contact.py`, the consent's writers.
- **The Markdown, as claims about the code:** the guides the change touches, and the SV2-S record, whole.
- **Out of scope:** the screens and their words (AC2, AC3); the console (P07); export, deletion and the consents' final wording (P08); the order of recommendations and what HDE answers (P11B); the numbers and answers that Nathan approved (OD-114); the Dev Manager's words.

**The threat model.** Write it in your report. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **The mark that says whose the set is:** each order of saves after which it says yes for a set of the member's own, or no for one that Glow wrote or that they made exactly their answers. Look for orders that the tests do not have.
- **An answer changed back and forth,** with priorities or a set of the member's own saved, cleared or put back in between: each order in which something of theirs is lost, kept by mistake, or called Glow's when it is theirs.
- **Two commands at once,** from two devices: two answers; an answer with a set of priorities, a "show me" save, a save of the filters, a withdrawal of the consent, and a pause.
- **A publication in the middle:** of the starting points, of the list, of narrowing, and of one without the other; and an answer that one of the two settings no longer has.
- **A profile that shows a moment too early,** or stays hidden, at the first answer, at a changed one, and once words are no requirement.
- **What an order, a page or a refusal tells** about another person's answers and priorities, against the brief's D8.
- **Actors:** a member, with a client of their own; another member who watches; staff who publish or retire an answer; someone who reads the database, the logs or a results file; a later developer who adds an answer, a field or a writer.

**The focus.** Give a verdict on each:
1. **The answers** (D1). Does `answer_refusal` take exactly what the brief says, in any order, with values given twice, retired or unknown? Do the setting's fixed limits hold for anything that a console could publish? Is every state between two publications safe?
2. **What follows, and what never does** (D2). Is each of the two rules what the brief says, at the first answer and at every later one? Is `starting_answer` always true: set when, and only when, the ten rows are Glow's? **Does `looking_for_follows` say yes when, and only when, DM-132's table (BS2) says so?** Is a set of the member's own never moved, whatever they answer afterwards?
3. **One step, one transaction** (D2). Do both saves name every column that they change? Is it one step of the version and one event for both, or none? Does nothing count as one of the day's changes? Does the recompute always come last?
4. **The mark and the read** (D3). Is each of the read's three facts true in each state, and is it for its owner alone?
5. **A set that Glow wrote never blocks a save** (D4). Does it go by the values alone, whoever chose the set? Can the rule be used to store a set, or to pass the consent for the two private fields, where the old checks would refuse it?
6. **A profile without words** (D5). Is nothing left that still asks for them or hides somebody for them? Is each other requirement as it was, and is a demotion's event right in each case?
7. **The migrations** (D6). Does 0020 refuse where it should, and do its two looks hold against a save, a "show me" set and a publication that commit while it waits? What does its reversal leave behind in 0019's three columns and in the ten rows of a member?
8. **The contract** (D7). Is the change exactly D7's and no more? Is each description true? Does the corpus fail for the reason that each case names?
9. **The tests.** Compare each earlier test and case the change touches with `main`'s; the record lists them. `ready_member` now clears the priorities that the answer gave: does any earlier case prove less for it? Could a new one fail by chance with nothing wrong (OD-21)? What can the scans not see, beyond what the record says?
10. **The words.** Is any sentence in the guides, the docstrings or the record false, or stronger than the code?

**The manager's questions, for you to judge:**
1. **`starting_answer` and `looking_for_follows` have no constraint in the table,** and nothing there ties them to the ten rows or to the set. The writers hold them under the account's lock, as they hold "all ten or none". Is that enough, or does a defect in one writer go unseen?
2. **The query plans.** The lookup of an answer now runs for almost every pair. The record compares the plans on a local PostgreSQL 16, and says that nobody compared the run of record's with an earlier run's. Compare them, and say whether anything grew that matters.
3. **A case that no test has:** a set of the member's own that matches their answers by itself, sent back in a save about gender while the field may not be narrowed. The brief's D4 takes it, whoever chose it. The manager ran it on the code and it is taken, but the tests pass with that rule tied to the mark. The manager carries the missing test and asks for no correction. Is that right?

**Re-run, at least,** in a scratch copy of the code head, each package in an environment installed from its own lock (`pip install --require-hashes`; `npm ci --ignore-scripts`, in `apps/mobile` too, which the contract's checks need), under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test tests` (1131 tests, 2 skipped where there is no Git history), `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof:** its offline tests with `GLOW_ENV=test` (528), `ruff` and `mypy`. **The contract:** its Python tests (66), `npm run check --prefix packages/contracts` (1177), and a second `npm run generate` that changes nothing. **The app:** `npm run check` (853).
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across focus 1 to 7, three of C1's among them; then probes of your own for focus 2, 3, 5 and 7.
- **The profile, discovery and composed suites** (121, 81 and 56) on a throwaway PostgreSQL under P06.DB's D4, if Docker or a PostgreSQL binary allows. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a member's own choice overwritten, an answer refused or taken wrongly, or a profile hidden or shown wrongly;
- **a defect at a security boundary,** such as somebody shown to people outside their sets, the consent for the private fields passed over, or another person's answers, set or priorities leaving where the brief puts them;
- **a false claim that a decision or the merge would rest on (D-07):** a docstring, record, README or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 18. You are neither the manager nor an implementer.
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
git merge-base --all origin/main HEAD                 # one line: 046d58173c132ae5826bb89564f41b2785f6eacc
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet f091ff7a6aca996e72bca3b7363460db1cde36db HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet f091ff7a6aca996e72bca3b7363460db1cde36db origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-26-sv2-s-sign-up-answers.md | grep -c -E '^#+ Exact-head review of SV2-S'   # must print 0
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
- the brief, whole (`docs/planning/sv2-s-sign-up-answers.md`, revision 3); both sessions' prompts; DM-131's and DM-132's reports, whole (`docs/continuity/dev-manager/reviews/2026-12-26-dm-131-sv2-s-brief.md` and `2026-12-26-dm-132-sv2-s-a-chosen-set.md`); the register's OD-60, OD-87, OD-102, OD-114 and OD-115; SV3-P's brief, D1 to D8;
- the SV2-S record, whole, both of the manager's verifications included;
- every module in your scope, whole.

**The runs,** read from GitHub: 51984389526 (the code head), 51975035211 (the head before C1) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model, and your answers to the manager's three questions;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
