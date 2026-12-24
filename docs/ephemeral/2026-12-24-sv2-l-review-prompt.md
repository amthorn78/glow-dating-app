# SV2-L exact-head review prompt — the change limits, with a written threat model

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 24 December 2026.**
- **Durable brief:** [SV2-L — the change limits of OD-64](../planning/sv2-l-change-limits.md), revision 2, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV2-L record, "Exact-head review of SV2-L", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. Its most probable cell without Fable is Opus 5.6 at max (OD-99).
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.93 (confidence 0.95); level probabilities low 0.00, medium 0.00, high 0.01, extra high 0.04, max 0.95. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.86, Opus 5.6 0.14, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.81). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.009, Fable 5.2 at extra high 0.034, Fable 5.2 at max 0.809, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.008, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.001, Opus 5.6 at extra high 0.006, Opus 5.6 at max 0.132, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-24T15:22:02Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The Dev Manager's pre-merge read follows this review (D-07).
- **Environment** (OD-36; DM-119, BF10): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after SV2-L's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of SV2-L,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** Two people see each other only if each fits the other's "show me" choices. So a member who keeps changing their own details, and watches who is still shown, can work out other people's choices, and with their gender perhaps their orientation. SV2-L bounds that on the server:
1. **The limits:** two changes in any 30 days to each of gender, orientation and relationship status, and one self-service correction of the birth date; a console setting with fixed limits in code.
2. **The pattern:** a keyed digest of each set of values left, so that repeated switching back can be marked for a later review. No value is stored.
3. **Support's lift,** and a staff read of the marked rows. Neither has a route yet.
4. **The member's read:** `OwnChangeLimits`, what is left and when. The contract gains it.
5. **The sweep's sixth step,** which clears old digests and removes old rows.
6. **A repair outside the feature:** the proof's concurrency run failed once by chance, from a fault already on `main`, and the session mended its helper.

It runs in development and test only. Nothing is served to a real member before P11. There is no deployment, live provider, HDE call or stored credential.

**What came before.** The Dev Manager approved the brief with BF1 to BF10 (DM-119). The session's prompt, `docs/ephemeral/2026-12-24-sv2-l-prompt.md`, adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. The manager verified the code head and merged it into its branch. The run of record is 51610677794 (thirteen jobs). Yours is the first independent reading of this code, unless Codex answered.

**The code head under review is `eb75c572d63cc77833c8360f7dc7238b911aed25`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 23c7429873942eb14198b57681911e30126f69d2 eb75c572d63cc77833c8360f7dc7238b911aed25`, its 43 non-Markdown paths, each changed function read in its whole module:
  - `services/api/`: the new `glow_profiles/change_limits.py`; `glow_profiles/` `operations.py`, `staff.py`, `contract.py`, `views.py`, `urls.py`, `tx.py`; `glow_domain/profile_settings.py`; `glow_persistence/models.py` and migrations 0015 and 0016; `glow_server/retention.py` and its command; `glow_api/telemetry.py`; and `tests/`;
  - `packages/contracts/`: `production/`, the corpus and `tests/`; and what the generator wrote in `apps/mobile/src/contracts/generated/`;
  - `proofs/postgres-ordering/glow_ordering_proof/`: `profile_cases.py`, `profile_support.py`, `profile_suite.py`, `profile_scan.py`, `composed_cases.py`, `composed_support.py`, `composed_suite.py`, `discovery_cases.py`, `discovery_suite.py`; and `tests/`.
- **What it relies on,** read where it relies on it: `glow_profiles/` `settings_store.py`, `idempotency.py`, `recompute.py`, `requirements.py`; `glow_identity/age.py`; `glow_domain/profile_fields.py`; `glow_server/worker.py`'s retention lane and `answers.py`; the discovery slice's two-way rule, for what a change can tell the member who makes it.
- **The Markdown, as claims about the code:** the guides the change touches, and the SV2-L record, whole.
- **Out of scope:** the screens and the notice (AC2); the staff routes and who may bring back an account that entered a date under 18 (P07, G-01); the consents' final wording (P08); the Dev Manager's words.

**The threat model.** Write it in your report. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Who can learn another member's choices, and how fast:** at the launch values, and at the loosest the console allows.
- **What the new table tells someone who reads it,** without `SECRET_KEY` and with it.
- **Each way round a limit:** another account, the withdrawal, a date under 18, two commands at once, a replay, a lift, going round three values, a change the console forces, a new setting, and any you find.
- **Actors:** the member, on two devices or with a client of their own; a member who is under 18; staff who lift, publish or read; someone who reads the database, the logs or a results file; a later developer.

**The focus.** Give a verdict on each:
1. **What counts** (D1). Compare the code with each sentence of D1 and D5. Can any sequence give a member a new value to state that the limit should have refused? Can any refuse one it should allow, or leave a field shut for good?
2. **The date under 18** (D1, D7). Does a date under 18 always reset the state, at both writers, whatever the setting, the limit, the consent or the version? Can the account come back in a way the brief does not name, support's lift included?
3. **The moved read.** `save_birth_input` used to lock `consent.onboarding` first. It now locks the account's own rows, judges the date, and only then locks the two settings. Is the order of locks still safe against every other writer, publication and worker step? Is anything decided on a consent or a limit that has changed since?
4. **Two at once, and time** (D3). Is every read of the counts under the account row's lock, and is the clock read after it? Is the window right at its exact edge, after a publication that lowers or lengthens it, and after a lift? Is a refusal's every effect rolled back, the expired request key included?
5. **The digest and the table** (D6). Can it be reproduced without the key, or matched across members or fields? Can a value, a date or a digest reach a log line, an exception's text, an event, an answer or a results file, by a database error above all? Is each constraint right, and does each row hold only what D6 says?
6. **The pattern.** Is each return and mark right: back and forth, round three values, after a lift, after a withdrawal, past the days, and when the console changes the numbers? Can an honest member be marked by something that is not two returns?
7. **The lift and the staff read** (D7), and the manager's question below.
8. **The read and the contract** (D4). Does it always say what the next command meets? Is every change to the contract an addition that an existing `gapp-api-v1` client can live with? Can it tell one member anything of another, or a member of a mark?
9. **The sweep's step.** Does it take only what D6 allows, at every value the console can set, and in what order at its bound of 500? Does it wait for anyone, or hold a writer up? Does it fail alone, and only for the errors it should?
10. **The concurrency run's repair** (OD-21). Judge the diagnosis: that every block used up its pair, matched or not, and so a fast machine ran out of pairs. Does the repair weaken the search for deadlocks, or hide a failure? Is the run steady now: the run of record had 9 pushes in its first 45 seconds, where it needs 8 in 180? What else could end it short with nothing wrong?
11. **Nothing weakened, and the words.** Compare each earlier test and case the change touches with `main`'s; the record lists them, and one that the prompt's table did not name. Could each new one fail for the reason it names? Is any sentence in the guides, the docstrings or the record false?

**The manager's question, for you to judge.** D7 says that no reason is asked for the three fields' lift. The code refuses a lift that gives one (`reason_not_taken`), so that none is ever stored, instead of dropping it. The manager accepts that form. Say whether you see harm in it.

**Re-run, at least,** in a scratch copy of the code head, each package in an environment installed from its own lock (`pip install --require-hashes`; `npm ci --ignore-scripts`), under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1047 tests, 2 skipped where there is no Git history), `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof:** its offline tests with `GLOW_ENV=test` (507), `ruff` and `mypy`. **The contract:** its Python tests (57), `npm run check --prefix packages/contracts`, and a second `npm run generate` that changes nothing.
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across the writers, the digest, the pattern, the lift, the read and the sweep; then probes of your own for focus 1 to 6.
- **The profile and composed suites** (91 and 53) on a throwaway PostgreSQL under P06.DB's D4, if Docker or a PostgreSQL binary allows, with your own changes between the locks of focus 3. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a change counted or refused wrongly, or a field shut for good;
- **a defect at a security boundary,** such as a way round a limit that the brief does not name, an account brought back after a date under 18, or a value, a date or a digest that can leave the table;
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

## 1. Environment check (names only; never print values)

1. Your environment is `Glow App - No Stream`. In the shell you were given, before any wrapper:
   ```bash
   for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
   compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'
   ```
   Nothing may be printed. If a name is, stop and report it.
2. **AWS and GitHub token names may be present** (OD-76). Record which. Never read, print or use their values.
3. **An environment that begins empty** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name:
   ```bash
   env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8 bash --noprofile --norc
   ```
   Record the versions of Python (`python3.12`; 3.12.14 is the pinned one), Node, npm and Docker.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 23c7429873942eb14198b57681911e30126f69d2
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet eb75c572d63cc77833c8360f7dc7238b911aed25 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet eb75c572d63cc77833c8360f7dc7238b911aed25 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-24-sv2-l-change-limits.md | grep -c -E '^#+ Exact-head review of SV2-L'   # must print 0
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
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`; `packages/contracts/README.md`; `docs/architecture/production-contracts.md` and `data-model.md`; `docs/operations/configuration.md`;
- the brief, whole; the session's prompt; DM-119's report, whole; the register's OD-64 and OD-68;
- the SV2-L record, whole, "Manager verification of SV2-L" included;
- every module in your scope, whole.

**The runs,** read from GitHub: 51610677794 (the code head), 51605568779 (the failed one), 51601912990, and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this code.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model, and your answer to the manager's question;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
