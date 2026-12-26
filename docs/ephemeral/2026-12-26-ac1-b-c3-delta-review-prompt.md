# AC1-B C3 delta review prompt — a test's race, and what a failed case may show

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 26 December 2026.**
- **Durable brief:** [AC1 — The app's foundation](../planning/ac1-app-foundation.md), "AC1-B C3" under "Sessions".
- **Where the result goes:** the report Nathan relays. The manager records it in AC1-B's record, "Delta review of C3", with a disposition for each finding.
- **Why a delta review:** the change is full scope and needs an independent review of its code head. It is 8 lines outside tests, within the 60 of the manager workflow, step 6. The Dev Manager's read is not such a review ([charter](../planning/dev-manager.md), "Verdicts"). The last repair of a failure by chance had a review of its own too (P06.1's).
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at high.** Effort score 2.04 (confidence 0.87); level probabilities low 0.00, medium 0.06, high 0.84, extra high 0.10, max 0.00. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.00, Opus 5.6 0.98, Sonnet 5.6 0.02, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.000, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.058, Opus 5.6 at high 0.815, Opus 5.6 at extra high 0.097, Opus 5.6 at max 0.000, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.001, Opus 5.6 at high with ultracode 0.008, Opus 5.6 at extra high with ultracode 0.001, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.001, Sonnet 5.6 at high 0.017, Sonnet 5.6 at extra high 0.002, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-26T09:33:42Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. DM-129, the read before the merge, follows it.
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is not needed.
- **It runs alone** (OD-29). Codex is not asked for this head (OD-100); it is asked once for the final head.
- **Deletion condition:** prune after PR75 merges and its receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **delta review of AC1-B C3** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-26-ac1-b-c3-delta-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** AC1-B is the app's account journey against Glow's own server. After it merged, `main`'s run 51921275057 failed in App journey checks: one browser case of eight, by chance, with its output withheld. The manager found a race in Playwright 1.62.1: a one-time route that is added just after the last one is used up is lost, so a request that the case means to fail succeeds. C3 keeps one route standing for the whole of each case, adds a case that fails without it, and lets a failed run name the file and line of each failed case, while the rest stays withheld. It is in pull request 75, a draft. Yours is its first independent reading.

Everything runs in development and test, on made-up people. Nothing is served to anyone.

**The code head under review is `8b50f6820eee72d5ce0584d5117e50828f0129f3`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff cdfd64d9e440cd291e361cb92686debca1ca36fb 8b50f6820eee72d5ce0584d5117e50828f0129f3 -- . ':!*.md'`, its three paths, each changed part read as it stands at the head:
- `.github/workflows/foundation.yml`, the job `app-journey`, whole;
- `apps/mobile/journey/browser.spec.ts`: the fixture `kept`, the new case, and every use of `route` and `unroute`;
- `proofs/postgres-ordering/tests/test_journey_offline.py`, whole;
- the words, as claims, at `<PROMPT_SHA>`: AC1-B's record, `docs/testing/evidence/2026-12-25-ac1-b-account.md`, from "The merge of PR74, and `main`'s run that failed" to its end; and the CI policy's paragraph "App journey checks".

**What it relies on,** read where it relies on it: `apps/mobile/journey/` `scan.ts`, `harness.ts` and `client.test.ts`; `playwright.journey.config.ts`; Playwright's `lib/coreBundle.js` as the lock installs it; and `workflow_step` and `Secrets` in the proof's tests.

**Out of scope:** the app's own code, which does not change; the server; the Dev Manager's words.

**The focus.** Give a verdict on each:
1. **The diagnosis.** Does Playwright's source do what the record says? Does the evidence support "the test and not the app", and are its limits stated? Could anything else have failed that case at that place?
2. **The fix.** Does the standing route close the race for every one-time route of the suite, and for `unroute`? Does it hide anything that a case checked before, now that each request passes through Playwright's interception?
3. **The new case.** Can it pass without the standing route? Does it disturb the cases after it, the server's limits or the ledger?
4. **What the job may show.** Can the new line show a token, a password, a code, an address or any other part of the output, for any output that either run could give? It is printed before the scans' result is acted on. Try outputs of your own.
5. **The job's result.** Is there any output, status or missing file for which a failed run now passes, or a passed one fails? Is any scan, minimum, limit or order loosened?
6. **The tests and the words.** Compare the changed test with `cdfd64d9e440cd291e361cb92686debca1ca36fb`'s: is any assertion gone or weaker? Could each new one fail for the reason it names? Is any sentence in the comments, the test's names, the record or the policy's paragraph false, or stronger than what was shown?

**A short threat model** in your report: what a failed run could show that it should not, what stops it, what that does not stop, and the test that proves it.

**Re-run, at least,** in a scratch copy of the code head, under `env -i`:
- **The proof:** `tests.test_journey_offline` with `GLOW_ENV=test`, in a virtual environment installed from its locks with `pip install --require-hashes`; and `ruff` and `mypy` on it.
- **The race,** with and without a standing route, by the measure in C3's prompt, section 2, or one of your own.
- **Reversals, on copies:** at least three of the record's, then probes of your own for focus 4 and 5.
- **The browser's journey** on a throwaway database of your own, if one can run where you are: `docs/operations/local-development.md` has the commands. It is informational; CI's run is the run of record.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is a defect in application behaviour, a defect at a security boundary, or a false claim that a decision or the merge would rest on: a docstring, record, README or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried. A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. For each finding, say whether it falls in one of these classes.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything about sign-in that a stranger could use. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 18. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** npm and PyPI, for installs from the locks; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins; GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL, from that image or a local binary, on loopback or a Unix socket, with generated values, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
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
4. Record the versions of Node (24.19.0), npm (11.9.0) and Python (`python3.12`; 3.12.14 is the pinned one).

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: cdfd64d9e440cd291e361cb92686debca1ca36fb
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 8b50f6820eee72d5ce0584d5117e50828f0129f3 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 8b50f6820eee72d5ce0584d5117e50828f0129f3 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-25-ac1-b-account.md | grep -c -E '^#+ Delta review of C3'   # must print 0
```

The three `echo` lines must print. If any check fails, stop and report. Then **count the correction's non-test lines** yourself, added and removed together, with `git diff --numstat cdfd64d9e440cd291e361cb92686debca1ca36fb 8b50f6820eee72d5ce0584d5117e50828f0129f3`, in every file but Markdown and tests (the journey's files and the proof's tests count as tests). More than 60: stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, and `apps/mobile/AGENTS.md`; C3's prompt, `docs/ephemeral/2026-12-26-ac1-b-c3-prompt.md`; and every path in your scope, as the scope says.

**The runs,** read from GitHub, each by its own conclusion and job by job: 51921275057 (`main`, failed), 51925008767 (C3's code), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`), if it has finished. The gate's log also echoes its script, so its words alone show nothing.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's, the count's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the short threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
