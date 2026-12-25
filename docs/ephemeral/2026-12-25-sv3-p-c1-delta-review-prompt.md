# SV3-P C1 delta review prompt — the order's key holds the ranking switch

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 25 December 2026.**
- **Durable brief:** [SV3-P — Discovery priorities](../planning/sv3-p-discovery-priorities.md), revision 4: D5, D7 and checks 2, 4 and 6. The correction's form: [DM-123's report](../continuity/dev-manager/reviews/2026-12-25-dm-123-sv3-p-review.md), BJ1, BJ2, BJ7 and BJ8.
- **Where the result goes:** the report Nathan relays. The manager records it in the SV3-P record, "Delta review of C1", with a disposition for each finding, and in the brief's "Sessions".
- **Why a delta review:** the correction is 37 non-test lines, within the 60 of the manager workflow, step 6 (DM-123, BJ8).
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.03 (confidence 0.94); level probabilities low 0.00, medium 0.00, high 0.02, extra high 0.93, max 0.05. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.02, Opus 5.6 0.98, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.018, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.019, Opus 5.6 at extra high 0.893, Opus 5.6 at max 0.048, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.018, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-25T05:33:41Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. None follows either, if DM-123's four conditions hold (BJ8).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after PR71's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after SV3-P's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **delta review of SV3-P C1** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** SV3-P (`bc9abfa`, in pull request 71, a draft) puts recommendations in the order of what a member says matters to them. Within one fit, people stand in an order keyed for the viewer, the UTC day and the viewer's own ten priorities. Its exact-head review (`docs/testing/evidence/2026-12-25-sv3-p-review.md`) asked for changes. **Finding 1:** staff can switch the ranking off, and the page then had the same keyed order with no fits in it, so that page and the ranked one side by side showed where each fit ends. The Dev Manager settled the forms in DM-123, `docs/continuity/dev-manager/reviews/2026-12-25-dm-123-sv3-p-review.md` (BJ1 to BJ8). C1 is that correction, in one commit. Finding 2, the viewer's own chart, waits for the integration with HDE by Nathan's direction (OD-104).

Everything runs in development and test, on made-up bands. Nothing is served to a real member before P11.

**The code head under review is `b60c7a0559edecb79e2f5776dfc30abd1b316555`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff 10d49c6c3d8a7677d9bef1b3b4dd3a96ca7349fa b60c7a0559edecb79e2f5776dfc30abd1b316555`, its twelve paths, **each read as it stands at the head, not the diff alone**:
- the application, all of it in `services/api/`: `glow_discovery/keys.py`, `order` and the module's docstring (BJ1, BJ2); `glow_discovery/pages.py`, `_recommend` (BJ1); `glow_profiles/operations.py`, `set_priorities`, one line (BJ7). In `operations.py`, read `set_priorities` whole, and what it calls;
- the tests: `services/api/tests/test_discovery_offline.py` and `test_priorities_offline.py`; in `proofs/postgres-ordering/glow_ordering_proof/`, `priority_cases.py`, `profile_cases.py` and `discovery_cases.py`. In the long modules, read whole each function the correction changes, and what it calls;
- the words, as claims about the code: `configuration.md` (the setting's bullets), `production-contracts.md` (its lines 219 and 220) and `data-model.md` (line 175); and, at `<PROMPT_SHA>`, the brief's D3, D5, D8 and checks 4 and 5, the carried-items file's two sections "Carried to the limit on birth details" and "Carried to P11B" (its first entry), and the SV3-P record from "Exact-head review of SV3-P" to its end.

**What it relies on,** read where it relies on it: `glow_discovery/policy.py` (`selection`), `eligibility.py` (`parameters`) and `predicates.py`; `glow_domain/priorities.py`, `compatibility.py` and `chart_fixtures.py`; `glow_profiles/contract.py`, the priorities' parser.

**Out of scope:** what the correction does not touch. The viewer's chart in the key, and HDE's bands and mix, are the integration's, under the condition in "Carried to P11B". OD-103's limit on birth details is an item of its own.

**The focus.** Give a verdict on each:
1. **The message.** Read `keys.order`'s whole message against D5's words. Is each part there, in one form, and can two different inputs give one message?
2. **Two pages of one order.** Look for anything else, in the app as it stands, that can change a viewer's fits between two pages while the key stays: a setting, a save, a clearing, a release's data, a race with a publication, a batch built before one and read after it. D5 names what is left out; is there a third thing?
3. **The switch, both ways.** On to off and off to on, within one day, for a member who weighs one category, who weighs several, and who has set nothing: what do the pages tell someone who compares them? Work it out on the app's own code and made-up crowds, and say how many crowds.
4. **The writer.** Every shape that can reach `set_priorities`, by the route and past the parser: what clears, what is refused, and what is written? Does a clearing still use no change, and is it still never refused for the limit?
5. **The tests.** Compare every changed test and case with `10d49c6c3d8a7677d9bef1b3b4dd3a96ca7349fa`'s. Is any assertion gone or weaker? Could each new one fail for the reason it names? Does `_differing` make sure of what the two cases then assert, and can either still fail with nothing wrong? Do the two guards for midnight cover what those cases compare?
6. **Nothing else moved.** Who may see whom, the draw of broader discovery, the cursors, the contract and the stored rows are as at `10d49c6c3d8a7677d9bef1b3b4dd3a96ca7349fa`.
7. **The words.** DM-123's words against its sections 4 and 5. Is any sentence in the guides, the docstrings, the brief, the two carried sections or the record false?

**DM-123 lets pull request 71 merge with no further read if four conditions hold** (its BJ8). Say whether two of them do, at `<PROMPT_SHA>`: C1's non-test code is BJ1's message and its caller, BJ7's line in the writer, and comments and docstrings, in 60 lines or fewer, with no earlier assertion weakened; and what is added after `612df8d09e2fc6306549395d4f8fff2c5e145df1` beside C1 is DM-123's words, its reports and their dispositions, the records, and the mistakes log with its places in PF02.

**A short threat model** in your report: for BJ1, what goes wrong without it, what stops it now, what it does not stop, and the test or case that proves it.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1086 tests, 2 skipped where there is no Git history), `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (514), `ruff` and `mypy`.
- **Reversals, on copies:** at least six of the record's own, then probes of your own for focus 1 to 4. The manager found one change that no test sees: the key the same on and off for a member who has set nothing. It reads it as harmless, since all their fits are alike either way. Say whether that is so.
- **The profile and discovery suites** (98 and 76) on a throwaway PostgreSQL under P06.DB's D4, if one can run. They are informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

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
git merge-base --all origin/main HEAD                 # one line: 0e3c077cc0fd79c388d0885e96110a18db084b56
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet b60c7a0559edecb79e2f5776dfc30abd1b316555 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet b60c7a0559edecb79e2f5776dfc30abd1b316555 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --quiet bc9abfa8f6e6972cd052faba3b72b01d15e92721 10d49c6c3d8a7677d9bef1b3b4dd3a96ca7349fa -- . ':!*.md' && echo "the correction starts from the reviewed code"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-24-sv3-p-discovery-priorities.md | grep -c -E '^#+ Delta review of C1'   # must print 0
```

The four `echo` lines must print. If any check fails, stop and report. Then **count the correction's non-test lines** yourself, with `git diff --numstat 10d49c6c3d8a7677d9bef1b3b4dd3a96ca7349fa b60c7a0559edecb79e2f5776dfc30abd1b316555`, in every file but Markdown and tests (the proof's modules count as tests). More than 60: stop and report, because a delta review is then not enough.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief; DM-123's report and its addendum (`docs/continuity/dev-manager/reviews/2026-12-25-dm-123-od-103-timing.md`); the exact-head review; C1's prompt, `docs/ephemeral/2026-12-25-sv3-p-c1-prompt.md`; the SV3-P record from "Exact-head review of SV3-P" to its end; every path in your scope, as the scope says.

**The runs,** read from GitHub: 51729442269 (C1's code) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then, on pull request 71, each review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this correction.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the two conditions of DM-123's, each held or not;
- the short threat model, and the line count;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
