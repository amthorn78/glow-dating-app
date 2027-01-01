# M12 review prompt — the security scans, one exact head

- **Owner:** App Manager 21. Nathan starts this session manually, and relays its report.
- **Revision 1, 1 January 2027.**
- **Durable brief:** [M12 — Automated security scans in CI](../planning/m12-security-scans.md), revision 4, "Acceptance checks" and its line on the review; [M12's record](../testing/evidence/2026-12-31-m12-security-scans.md).
- **Where the result goes:** M12's record, under "Exact-head review of M12"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Fable 5.2 at max with ultracode.** Effort score 3.87 (confidence 0.89); level probabilities low 0.00, medium 0.00, high 0.03, extra high 0.07, max 0.90. Ultracode on, P(on) 0.51. Model probabilities Fable 5.2 0.94, Opus 5.6 0.06, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.92). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.014, Fable 5.2 at extra high 0.032, Fable 5.2 at max 0.415, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.014, Fable 5.2 at extra high with ultracode 0.034, Fable 5.2 at max with ultracode 0.431, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.001, Opus 5.6 at extra high 0.002, Opus 5.6 at max 0.026, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.002, Opus 5.6 at max with ultracode 0.028, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: ultracode near tie. Sent 2027-01-01T00:22:43Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Somebody new:** a session that built nothing of M12, and that is neither a manager nor the Dev Manager.
- **The Dev Manager's read:** none before it runs. It authorizes no stored credential and no live provider action.
- **One paragraph stands in Nathan's message alone,** under this prompt (DM-154). It is private until M12 is merged.
- **It runs alone** (OD-29). Then: a correction by the workflow's step 6, if one is needed; the Dev Manager's read before the merge; the merge of pull request 82; and the first daily run on `main`.
- **Codex** answered that its usage limits are reached (31 December 2026, 23:30:58 UTC, on the code head; OD-100), so this review runs without its reading.
- **Deletion condition:** prune after M12's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line, and the private paragraph after it (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of M12,** automated security scans in CI, for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2027-01-01-m12-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** From M12 on every push to Glow's repository is searched for committed secrets, documents too, and every change to its code for faults that a tool can recognize and for packages with a published advisory that it brings. Once a day the advisories are searched for again on `main`. One script decides, `scripts/security_scan.py`, by one list of what is accepted and why, `security/accepted.toml`. Before that, the packages that had an advisory were raised. Nothing is deployed or served to anyone.

**Yours is the first reading of this code by somebody who took no part in it, and the merge rests on it.** After you only the Dev Manager reads the list and the governing words.

**Why it matters.** A scan that says "nothing found" when it did not look is worse than none, since people then stop looking. **The main question is: how does something bad get past it, unseen?** The second: does it let out anything that it should keep in? This repository and its logs are public.

**The code head under review is `51163450a14d63a0f47e75fb509b2ead59076b5a`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff baa30bb23a054dabf5fa55bb25b666f35a30f6c3 51163450a14d63a0f47e75fb509b2ead59076b5a -- . ':!*.md'`, 40 paths, 2,253 lines more and 199 fewer.
- **The workflow difference whole** (root `AGENTS.md`), `foundation.yml` and `advisories.yml`, with what each job's steps really did in the runs below.
- **The specification:** the brief, `docs/planning/m12-security-scans.md`, revision 4, D1 to D9 and the nine acceptance checks; and the two reports of the Dev Manager that it rests on, DM-153 and DM-154, in `docs/continuity/dev-manager/reviews/`. A form that they settle is right as it is; say so if you see harm in it.
- **The Markdown, as claims about the code:** M12's record; `docs/operations/ci-and-branch-policy.md`, "Security scans" and the paragraph on toolchain installs; and the brief's "Sessions".
- **Out of scope:** the governing Markdown as rules, which the Dev Manager reads; Glow's own routes, but for what a raised package or an accepted entry changes there; a deployed server (P09.4b); and a built phone app (P09.4c).

**Settled or known. Do not spend time on finding these; judge what follows from them:**
- **The choice of the tools** (D1, DM-153), what holds a merge back (D2), who reads an entry (D4), and that documents are searched (OD-125).
- **The script, its settings, the list and the workflow can be changed by the very change that they judge.** Such a change is full scope, and is read in review. The CI policy says so ("Trust limit and manager control").
- **Faults that no tool here sees:** another member's data given out by its number, debug mode left on, and four of the ten app cases (the record).
- **What stands in no lock:** Python, Node, npm and the images (the brief, "Outcome").
- **The log of Secret search says how many, and nothing else,** also when it could not run (D7). **An entry whose day has passed** fails the daily run alone (D3).
- **The daily run** can first be seen after the merge. Read its file and its command.
- **`S101` is off as a whole,** by one entry: 43 places in the server, which DM-153 read, and ten in `scripts/container_smoke.py`.
- **The Mobile job's two limits** went up by DM-97's rule, on one first attempt that its limit stopped.
- **Two API tests skip** in a shallow checkout. They do on `main` too.
- **All else in `docs/planning/carried-to-later-items.md`.**

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **A secret** that reaches the public repository and that no run reports; or one that a log, an error or an artifact shows, or leads a stranger to.
- **A search that did not run, or read less than it says,** and passes.
- **A change that silences the scan for itself,** other than by the files that are read in review.
- **An entry of the list that covers more than was read,** or whose reason is not true of that place.
- **A tool, a package or an action that is not what its pin says,** or that runs code before its sum is checked.
- **An old package or a new advisory** that a change brings and that the run lets through.
- **What the new jobs could do** with the token, the cache or the checkout that they get.

**The focus.** Give a verdict on each:
1. **The workflow.** Each changed line. Can the gate pass with either new job failed, skipped, cancelled or missing, on either kind of change? What do the two jobs compare on a push, on a pull request, on a new branch, and after a base that is gone? What happens to a run that a newer one cancels?
2. **Secrets: what gets past.** On copies, with values drawn at random: each kind of D9 in code and in the three forms of a document; then what D9 does not name, such as a value split over lines, in a file without an extension, in a binary or compressed file, in a file's name, in a commit's message, a tag or a branch's name, in a deleted file, and in what a merge alone brings. Say which ones are seen.
3. **Secrets: what gets out.** The job's log for each outcome: found, not found, a stale entry, a tool that crashed, a wrong sum, no network. The script's own output outside CI, and the temporary files that it leaves.
4. **Static analysis: what is not given to the tools.** Every tracked file that runs in the server, in CI or in the app, held against what the script selects: by folder, by name and by ending. One is known: an action of our own under `.github/actions/` (the manager's question 1).
5. **Static analysis: silence.** By a tool's own file in any folder, by a mark in a comment, by syntax that a tool cannot parse, by a link, by a name that looks like an option; and in the app by `noInlineConfig` and the lint's own `ignores`.
6. **Advisories.** The old version of a raised package back in each kind of lock; a package added to a `package.json` or a `requirements.in` without its lock; a lock with another name or form; an install in a workflow that reads no lock; an advisory with two IDs; osv.dev that answers in part, or not.
7. **The list, each of the 67 entries.** Open each place. Is the reason true **there**, the count right, and the day within its limit? For the nine in the history: is each value made up? Report any that you cannot tell as the first of your two private kinds, without its place or its value. Can an entry go on covering a text that has changed?
8. **The raised packages.** Is each file in the ten locks what its registry serves, by its hash, and is what moved what D8's table says? Does one of them change what the server, the app or the chat proof does? The comments and assertions that name a version: is each true of the version it names now?
9. **The tests.** Can one pass with the thing that it names broken: the scanner's 17, the app's one, the gate's method, and the manager's own `services/api/tests/test_answer_time.py`? That one is described in Nathan's message alone.
10. **Each claim.** Is any sentence of the record, of the CI policy's two passages, any comment or test name false, or stronger than the code or the runs?

**The manager's questions, for you to judge:**
1. **`.github/actions/`:** a limit to write down, or a hole to close now? If to close, what is the smallest change: to give those files to zizmor, or to fail while one exists?
2. **The digest of a workflow finding** covers related places in the file too. Does an ordinary later change to a job end such an entry for no reason, so often that people stop reading what they renew?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- the script's four commands, on Python 3.13 or 3.14, with an empty tool cache: `secrets`, `static`, `daily`, and `advisories --base baa30bb23a054dabf5fa55bb25b666f35a30f6c3`;
- `python -I -m unittest discover -s scripts -p 'test_*.py'` (49); the API's 1,136 tests; the database proof's 539 offline ones; the chat proof's 648; in `apps/mobile`, `npm run check` (2,410) and `EXPO_OFFLINE=1 npm run check:expo`; and the contracts' checks;
- **reversals, on copies, thrown away afterwards:** at least twelve of the record's, across the four commands and the gate; then probes of your own for focus 1 to 7. **Hold each way past the scans first against the head as it is:** it has to pass there unseen to be a finding.
- The database suites, the rendered tests and the journey need not run again: CI's run stands.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour;** here also a search that says it has read what it has not, or that fails where the brief says it passes;
- **a defect at a security boundary,** such as a secret or a planted fault of a kind that the brief names and that gets past unseen, a value that a log shows, or a pin that does not hold;
- **a false claim that a decision or the merge would rest on:** a docstring, record, policy or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. A kind of fault or secret that the brief does not name, and that no tool here could see, is a limit: it is recorded and carried. For each finding, say whether it falls in one of these classes, and, if it does, about how many lines its correction takes outside tests and Markdown.

**Three kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a value that may be a real secret; a defect that is already on `main` and that this change does not fix; and anything that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 21. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower. **If your model refuses a part, say which part and go on with the rest.** That is a result, and no fault of yours.
- **Change nothing** in either repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub by the route your session has, and say which.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean. A planted value never leaves your machine, and no value is printed: run Gitleaks with `--redact=100`.
- **Network:** PyPI and `registry.npmjs.org`, for locked installs; GitHub, read only, and the host that hands out its releases' files; `api.osv.dev`, by package name and version alone; the tools' own documentation; and what `scripts/bootstrap-toolchain.sh` downloads.
- **Never:** dump the environment, or print a credential, password, token or key, a generated one included; call a provider or HDE; connect to a database, HDE or Railway; or run `playwright install`, `eas`, a native build or a package install script.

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
3. **The same empty environment** for every repository command, plus only the command's own variables; an install or a download adds the proxy and CA variables by name.
4. **Say which Python, Node and npm you have.** The pinned ones are 3.14.11, 24.19.0 and 11.9.0. If one is missing, build them with `scripts/bootstrap-toolchain.sh --prefix <a folder of your own> --no-link`.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: baa30bb23a054dabf5fa55bb25b666f35a30f6c3
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 51163450a14d63a0f47e75fb509b2ead59076b5a HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 51163450a14d63a0f47e75fb509b2ead59076b5a origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-31-m12-security-scans.md | grep -c -E '^#+ Exact-head review of M12'   # must print 0
```

The three `echo` lines must print. **The private paragraph must stand under this prompt in your message;** without it, ask Nathan before focus 9. If any check fails, stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief; M12's record; `docs/operations/ci-and-branch-policy.md`; the two reports of the Dev Manager; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 53055694327 (event `pull_request`, the code head, sixteen jobs: the run of record), 53055689553 (event `push`, the same head), 53057371321 (event `push`, Markdown alone), 53044752013 (the packages by themselves), and the pull request's run on `<PROMPT_SHA>`. The gate's log also echoes its script, so its words alone show nothing. Then pull request 82, and Codex's answer there. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**, and whether anything has to be fixed before the merge;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the threat model, and your answers to the manager's two questions;
- the focus, item by item, with your verdict; for the second to the sixth, a table of each way that you tried and what came of it; for the seventh, each entry with your verdict;
- what the changes did that you tried to get past the scans, what worked, **and what your model refused;**
- the checks, reversals and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
