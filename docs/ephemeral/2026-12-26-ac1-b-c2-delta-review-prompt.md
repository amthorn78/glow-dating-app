# AC1-B C2 delta review prompt — one place that names an open session

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 26 December 2026.**
- **Durable brief:** [AC1 — The app's foundation](../planning/ac1-app-foundation.md), D7, D9 and AC1-B's check 6. The correction's form: [DM-128's report](../continuity/dev-manager/reviews/2026-12-26-dm-128-ac1-b-review-and-merge.md), BO1 to BO6 and BO11.
- **Where the result goes:** the report Nathan relays. The manager records it in AC1-B's record, "Delta review of C2", with a disposition for each finding, and in the brief's "Sessions".
- **Why a delta review:** the correction is 59 non-test lines, within the 60 of the manager workflow, step 6 (DM-128, BO11).
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.01 (confidence 0.94); level probabilities low 0.00, medium 0.00, high 0.03, extra high 0.93, max 0.04. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.009, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.029, Opus 5.6 at extra high 0.911, Opus 5.6 at max 0.039, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.009, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-26T03:27:23Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. None follows either, if BO11's five terms hold.
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is not needed.
- **It runs alone** (OD-29), after PR74's run on the commit that holds this prompt. Codex is not asked for this head: Nathan has said that its usage is spent (25 December 2026; OD-100). It is asked once for the final head (BO11, term 5).
- **Deletion condition:** prune after PR74 merges and its receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **delta review of AC1-B C2** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-26-ac1-b-c2-delta-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** AC1-B is the app's first real connection to Glow's own server: a client, the custody of a sign-in on the phone, six screens and a CI job (pull request 74, a draft). Its exact-head review (`docs/testing/evidence/2026-12-26-ac1-b-review.md`) found no leak and asked for a small correction. **The main point:** the app keeps up to four sessions in secure storage, each marked "open" or "ending". If the app stops with two that say open, the next start opens neither, so somebody who has just signed in is signed out. The order of the writes is meant to prevent that, and did not on some paths. The Dev Manager gave one rule in place of a list of paths (`docs/continuity/dev-manager/reviews/2026-12-26-dm-128-ac1-b-review-and-merge.md`, BO1 to BO6). C2 is that correction. Yours is its first independent reading, and the last before the merge.

Everything runs in development and test, on made-up people. Nothing is served to anyone.

**The code head under review is `3379216e1543f8b185277a6b8466f041b13bc840`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff f89b96481caaab894bf965b0fbd0886e9ddc813b 3379216e1543f8b185277a6b8466f041b13bc840`, its thirteen paths, **each read as it stands at the head, not the diff alone**:
- the app, in `apps/mobile/src/`: `account/` `sessions.ts` and `vault.ts`, whole; `account.ts`, `screens.tsx` and `context.tsx`; and `config/release-guard.ts`, a comment;
- the tests: `account/` `sessions.test.ts`, `account.test.ts` and `overlap.test.ts`; `config/release-guard.test.ts`; `apps/mobile/journey/` `browser.spec.ts` and `client.test.ts`; and `proofs/postgres-ordering/tests/test_journey_offline.py`;
- the words, as claims about the code, at `<PROMPT_SHA>`: the brief's D7, D9 and AC1-B's check 6; and AC1-B's record, `docs/testing/evidence/2026-12-25-ac1-b-account.md`, from "Correction C2" to its end.

**What it relies on,** read where it relies on it: `account/` `client.ts`, `testing.ts` and `phone-store.ts`; the job `app-journey` in `.github/workflows/foundation.yml`; and `workflow_step` and `Secrets` in the proof's tests.

**Out of scope:** what the correction does not touch; the server; a phone (P09.2); the Dev Manager's words.

**The focus.** Give a verdict on each:
1. **The one place.** Is `#place` the only code that gives a session a name? Does each of the four callers (a new sign-in, a refresh of a session without a name, a name that is freed, the return to the front) ask for a load that starts after it, two callers at once included? Can `load` and `#again` lose a request, run for ever, or answer a caller with an older load's result? What does a load that throws leave behind?
2. **`Vault.rest`.** Is nothing left between "the store has nothing to do" and the write that follows? Can it wait for ever while the store works?
3. **The two cases that stay.** The code's comment, the record and the brief say that two entries can both say open in two cases only: an older entry that was asked for in that same load and did not answer, and a store that refuses one write or one deletion and takes the next. Look for a third.
4. **Signed out before it had a name** (Part 2). Is it stored after whoever is open, at every step, and never opened? `session.over`: can a session that has ended write into, or delete, an entry that is somebody else's by then?
5. **The refresh token.** Is each new one still stored before its access token is used, on each path that this correction changes? Is any token now kept, sent or shown where D7 does not put it?
6. **The screens.** The address after a sign-out, by each way that a session ends. `Account.known`: every way in and out of account entry, for a person who has an account and for one who has none.
7. **The tests and the job.** Compare every changed test with `f89b96481caaab894bf965b0fbd0886e9ddc813b`'s: is any assertion gone or weaker? Could each new one fail for the reason it names? Does `test_journey_offline.py` run what the workflow runs, and could the job show a value of the run in a way that it does not see?
8. **The words.** Is any sentence in a comment, a test's name, the brief's three places or the record's sections on C2 false, or stronger than the code?

**The manager's question.** Somebody signs in while secure storage refuses, so that the sign-in has no name, and then signs out. Before C2 the app said at once that the sign-out could not be stored, and asked the server to end the session. Now both wait for the load, so for a store that is slow and does not refuse, both come later; a store that never answers holds them for ever. A session that has a name waited for the store in the same way before C2, for its mark. The manager would record it as a limit. Is it one, or a correction?

**DM-128 lets pull request 74 merge with no further read if five terms hold** (BO11). Say whether the first three do, at `<PROMPT_SHA>`: the first, with your own count of the lines; the second, by your verdict and your own runs; and the third, what is added after `0148570a381350b3d73b32c2a70ba9a2bcf9a4ff` beside C2.

**A short threat model** in your report: for the order of the writes, and for a sign-out without a name, what goes wrong without this correction, what stops it now, what it does not stop, and the test that proves it.

**Re-run, at least,** in a scratch copy of the code head, under `env -i`:
- **The app,** installed from its lock (`npm ci --ignore-scripts`): `npm run check` (853 unit tests).
- **The test of overlapping steps with seeds of your own, 10,000 runs or more** (`SEED=<n> N=2500 node --test src/account/overlap.test.ts`, several at once). This is one of the merge's terms. Do not use seeds 1 to 22, 31 to 38 or 101 to 106, which others have run. Then change the test, or write one, for what it does not do: it refuses no write and no deletion, and it runs one app at a time.
- **The proof:** `tests.test_journey_offline` with `GLOW_ENV=test`, in a virtual environment installed from its locks with `pip install --require-hashes`; and `ruff` and `mypy` on it.
- **Reversals, on copies:** at least six of the record's, then probes of your own for focus 1 to 4 and 6.
- **The two journeys** on a throwaway database of your own, if one can run where you are: `docs/operations/local-development.md` has the commands. They are informational; CI's run is the run of record.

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
git merge-base --all origin/main HEAD                 # one line: 290d9a9bf5275238afa0c91a36edfe94bbd8dbb3
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 3379216e1543f8b185277a6b8466f041b13bc840 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 3379216e1543f8b185277a6b8466f041b13bc840 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --quiet 93b344741a17ba33dd64407fdf33a83e76991780 f89b96481caaab894bf965b0fbd0886e9ddc813b -- . ':!*.md' && echo "the correction starts from the reviewed code"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-25-ac1-b-account.md | grep -c -E '^#+ Delta review of C2'   # must print 0
```

The four `echo` lines must print. If any check fails, stop and report. Then **count the correction's non-test lines** yourself, added and removed together, with `git diff --numstat f89b96481caaab894bf965b0fbd0886e9ddc813b 3379216e1543f8b185277a6b8466f041b13bc840`, in every file but Markdown and tests (the journey's files and the proof's tests count as tests). More than 60: stop and report, because a delta review is then not enough.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, and `apps/mobile/AGENTS.md`; the brief's "Decisions for both sessions" and "AC1-B"; DM-128's report; the exact-head review; C2's prompt, `docs/ephemeral/2026-12-26-ac1-b-c2-prompt.md`; AC1-B's record from "Correction C1" to its end; every path in your scope, as the scope says.

**The runs,** read from GitHub: 51888529878 (C2's code) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then each review thread on pull request 74. Codex was not asked for this head (OD-100).

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- BO11's first three terms, each held or not, with your line count, your seeds and your number of runs;
- your answer to the manager's question;
- the short threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
