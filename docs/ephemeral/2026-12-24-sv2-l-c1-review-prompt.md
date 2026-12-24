# SV2-L C1 exact-head review prompt — the review's correction, with a written threat model

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 24 December 2026.**
- **Durable brief:** [SV2-L — the change limits of OD-64](../planning/sv2-l-change-limits.md), revision 3, "Review plan"; [DM-120's report](../continuity/dev-manager/reviews/2026-12-24-dm-120-sv2-l-review.md), BG7.
- **Where the result goes:** the report Nathan relays. The manager records it in the SV2-L record, "Exact-head review of C1", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.79 (confidence 0.73); level probabilities low 0.00, medium 0.01, high 0.25, extra high 0.69, max 0.05. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.02, Opus 5.6 0.98, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.005, Fable 5.2 at extra high 0.014, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.010, Opus 5.6 at high 0.240, Opus 5.6 at extra high 0.663, Opus 5.6 at max 0.048, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.005, Opus 5.6 at extra high with ultracode 0.014, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-24T18:38:42Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The Dev Manager's pre-merge read, DM-121, follows this review (D-07).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after SV2-L's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of SV2-L C1,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** SV2-L limits, on the server, how often a member can change their gender, orientation, relationship status and birth date (OD-64), so that no one can map other people's choices by changing their own. Its exact-head review asked for changes, two of them blocking (`docs/testing/evidence/2026-12-24-sv2-l-review.md`; its findings are F1 to F7, eleven nits, and B1 to B7 on `main`). The Dev Manager settled them in DM-120 (`docs/continuity/dev-manager/reviews/2026-12-24-dm-120-sv2-l-review.md`, BG1 to BG8). **C1 is that correction:**
1. **An account that entered a date under 18** (F1; BG1): while its age state holds no date and a correction counts, none is left, whatever number the console sets. With none counted it returns by itself once.
2. **The reset under a broken setting** (B2; BG5): a date under 18 resets the account though the onboarding consent's setting is missing or broken.
3. **The sweep's step** (F2, F5; BG2): it holds its setting from the read until its rows are gone, checks the content first, and takes the three fields from the code.
4. **Migration 0016** refuses to be reversed once a later version exists (F6; BG3), and the table refuses a mark on a change that is no return.
5. **The proof** holds each digest before a withdrawal erases it (F4), the lift's test starts from marked rows (F7), and a leap-day helper is right (B7; BG6). The guides and docstrings say what is so.

It is 153 lines added or removed in eight application files, docstrings included, so DM-120 asks for a full review, and no delta review. It runs in development and test only. Nothing is served to a real member before P11. There is no deployment, live provider, HDE call or stored credential.

**The code head under review is `253704ac6704dfbc6d42810c100ce308a7cf02c2`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this). The run of record is 51643159591 (thirteen jobs). Yours is the first independent reading of this code, unless Codex answered.

**Your scope:**
- **The correction, in full:** `git diff 9d45bca35fac20ccd9702c277e4794aa4e5e25fa 253704ac6704dfbc6d42810c100ce308a7cf02c2`, its 18 non-Markdown paths, each changed function read in its whole module:
  - `services/api/`: `glow_profiles/` `change_limits.py`, `operations.py` and `recompute.py`; `glow_server/retention.py`; `glow_domain/profile_settings.py`; `glow_persistence/models.py` and migrations 0015 and 0016; and `tests/`;
  - `proofs/postgres-ordering/`: `glow_ordering_proof/` `profile_cases.py`, `profile_support.py` and `composed_cases.py`; and `tests/`.
- **What it relies on,** read where it relies on it: `glow_profiles/` `settings_store.py`, `tx.py`, `requirements.py`, `staff.py` (the lift) and `events.py`; `glow_identity/age.py`; `glow_chat/reads.py` (`_Pointers`); `glow_server/connections.py` and `worker.py`'s retention lane; the proof's scans.
- **The rest of the pull request,** `git diff 23c7429873942eb14198b57681911e30126f69d2 253704ac6704dfbc6d42810c100ce308a7cf02c2`: the first review read it at `eb75c57`. Read again what this correction changes the meaning of, and anything the first review says it read more narrowly than asked.
- **The Markdown, as claims about the code:** the three guides, the proof's README, the brief's D1, D2, D4, D6 and acceptance checks 3, 5, 7, 8 and 10, and the SV2-L record's sections "C1" and "Manager verification of C1".
- **Out of scope:** the screens and the notice (AC2); the staff routes and who may bring back an account that entered a date under 18 (P07, G-01); a date typed into a lift's reason; B1, B3, B4, B5 and B6; the range of `corrections`, 1 to 3; the Dev Manager's words.

**The threat model.** Write it in your report: **how an account that entered a date under 18 can come back, what a sweep can remove that it should not, and what evidence the merge trusts.** For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Assets:** the rule that such an account stays without the adult pass; a member's count of changes and the digest behind the review's signal; the published setting; the scans' word that no digest leaves the table.
- **Actors:** a member who is under 18, on two devices or with a client of their own; staff who lift or publish at the wrong moment; an operator who reverses a migration; a worker killed, slow or late; a later developer; a damaged database.

**The focus.** Give a verdict on each:
1. **The date under 18.** For every order of dates, lifts, publications, replays and refused commands, at both writers and at the read: does the account come back once at most between two lifts, never with a correction counted, and only by a way the brief's D1 names? Does the read always say what the next command meets? Can the rule shut out someone who never entered such a date?
2. **The reset.** Can any missing, broken or locked setting, or any other failure, still keep a date under 18 from its reset, at either writer? With every setting whole, is the reset's end exactly what it was, for each state of the profile, its event and its versions included? Can the new keyword ever reach a writer that did not just take the pass away?
3. **The step and a publication.** Is every statement of the step inside the one transaction, with the setting held from the read? Can it wait on, or deadlock with, a writer, a lift, another publication, another worker or an account's deletion? What does a waiting publication do to the members' commands behind it, for how long? Is everything it takes right at every value the console can set?
4. **A damaged setting.** Does each content that no publication could write fail that step alone, with no row touched and nothing printed? Can one get past `publication_refusals` and still take a wrong row?
5. **The migrations.** Is 0015 as changed what the model declares, on a fresh database and by the proof's own checks? Is 0016's refusal before every change? The record states a limit: the reversal looks and then deletes with no lock held. Is that limit acceptable, and stated right?
6. **The scans.** Is every digest a case can make held before anything erases it: a withdrawal, a sweep, a rollback? Does the record's table say truly what each suite's scan reads and looks for? Can a held digest meet an innocent text and fail a run by chance?
7. **Each finding of the first review.** For F1 to F7 and the eleven nits: is it closed, in the review's own terms? Try its own probes for F1, F2, F5 and F6 again.
8. **Nothing weakened, and the words.** Compare each earlier test and case with `9d45bca`'s. Could each new one fail for the reason it names, and is the new composed case steady on a slow machine and a fast one? Is any sentence in the guides, the docstrings, the README, the brief or the record false?

**One point of the manager's, for you to judge.** `corrections_left` also answers 0 when the account has no age state at all and a correction counts. The manager took that half of the condition out, and no test failed. No account should reach it, since sign-up writes the row. Say whether it needs a test, or a stated limit, or nothing.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1052 tests, 2 skipped where there is no Git history), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof:** its offline tests with `GLOW_ENV=test` (510), `ruff` and `mypy`. **The contract's** Python tests (57).
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across the date, the reset, the step, the migrations and the scans; then probes of your own for focus 1 to 5.
- **The profile and composed suites** (91 and 54) on a throwaway PostgreSQL under P06.DB's D4, if Docker or a PostgreSQL binary allows, with your own changes between the step's read and its statement. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a row taken wrongly, a correction refused wrongly, or a reset that ends otherwise than before;
- **a defect at a security boundary,** such as an account brought back after a date under 18 in a way the brief does not name, a date under 18 that does not reset the account, or a value, a date or a digest that can leave the table;
- **a false claim that a decision or the merge would rest on,** a suite that passes without having looked among them.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 16. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name in the process's environment, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.

## 1. Environment check (names only; never print values)

1. **Where you run, names only.** You are in `Glow App - No Stream` or in Nathan's Codex environment. In the shell you were given, before any wrapper:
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
2. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name. Record the versions of Python (`python3.12`; 3.12.14 is the pinned one) and Docker. Node is not needed.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 23c7429873942eb14198b57681911e30126f69d2
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 253704ac6704dfbc6d42810c100ce308a7cf02c2 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 253704ac6704dfbc6d42810c100ce308a7cf02c2 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-24-sv2-l-change-limits.md | grep -c -E '^#+ Exact-head review of C1'   # must print 0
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
- root `AGENTS.md` and `CLAUDE.md`; `proofs/postgres-ordering/README.md`; `docs/architecture/production-contracts.md` and `data-model.md`; `docs/operations/configuration.md`;
- the brief, whole; the correction's prompt, `docs/ephemeral/2026-12-24-sv2-l-c1-prompt.md`; DM-120's report, whole; the first review, whole; the register's OD-64;
- the SV2-L record from "Manager verification of SV2-L" to its end;
- every module in your scope, whole.

**The runs,** read from GitHub: 51643159591 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this code.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model, and your answer to the manager's point;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
