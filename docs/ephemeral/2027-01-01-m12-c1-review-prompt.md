# M12 C1 review prompt — the correction of the security scans, one exact head

- **Owner:** App Manager 21. Nathan starts this session manually, and relays its report.
- **Revision 1, 1 January 2027.**
- **Durable brief:** [M12 — Automated security scans in CI](../planning/m12-security-scans.md), revision 6, "Correction C1", "Acceptance checks" and its line on the review; [M12's record](../testing/evidence/2026-12-31-m12-security-scans.md); [DM-155's report](../continuity/dev-manager/reviews/2027-01-01-dm-155-m12-review-correction.md), CQ5, for the terms.
- **Where the result goes:** M12's record, under "Exact-head review of C1"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.65 (confidence 0.62); level probabilities low 0.00, medium 0.02, high 0.37, extra high 0.56, max 0.05. Ultracode off, P(on) 0.07. Model probabilities Fable 5.2 0.03, Opus 5.6 0.97, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.96). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.001, Fable 5.2 at high 0.010, Fable 5.2 at extra high 0.016, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.001, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.018, Opus 5.6 at high 0.334, Opus 5.6 at extra high 0.505, Opus 5.6 at max 0.045, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.001, Opus 5.6 at high with ultracode 0.025, Opus 5.6 at extra high with ultracode 0.038, Opus 5.6 at max with ultracode 0.003, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between high and extra high. Sent 2027-01-01T04:39:06Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Somebody new** (CQ5): a session that built nothing of M12, of its first review or of C1, and that is neither a manager nor the Dev Manager.
- **The Dev Manager's read:** none before it runs. It authorizes no stored credential and no live provider action.
- **One paragraph stands in Nathan's message alone,** under this prompt (DM-154). It is private until M12 is merged.
- **It runs alone** (OD-29). Then: a correction by the workflow's step 6, if one is needed; the Dev Manager's read before the merge; the merge of pull request 82; and the first daily run on `main`.
- **Codex** completed its code review of the commit that holds this prompt, `abfad6cd`, before Nathan got it: no findings (1 January 2027, 04:43:38 UTC). On earlier heads it had answered that its usage limits are reached (OD-100).
- **Deletion condition:** prune after M12's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line, and the private paragraph after it (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of M12's correction C1,** the security scans in CI, for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2027-01-01-m12-c1-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** From M12 on every push to Glow's repository is searched for committed secrets, documents too, and every change to its code for faults that a tool can recognize and for packages with a published advisory that it brings. One script decides, `scripts/security_scan.py`, by one list of what is accepted and why, `security/accepted.toml`. A first review of `51163450a14d63a0f47e75fb509b2ead59076b5a` found five ways past it, and that its tests did not hold what it hands to its tools (F1 to F9). The Dev Manager settled the forms of the correction and found two ways more. C1 is that correction, with one small addition. Nothing is deployed or served to anyone.

**The merge rests on you.** After you only the Dev Manager reads the list and the governing words. You read C1 as somebody who took no part in it, in its plan or in the first review.

**Why it matters.** A scan that says "nothing found" when it did not look is worse than none, since people then stop looking. **The main question is still: how does something bad get past it, unseen?** The second: does it let out anything that it should keep in? This repository and its logs are public. **And a third, for a correction:** did it open anything, or make the scans ring for nothing?

**The code head under review is `6ffb1882605be1ed38e3e8a6949929d588e927a7`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope** (DM-155, CQ5):
- **The correction, in full:** `git diff 51163450a14d63a0f47e75fb509b2ead59076b5a 6ffb1882605be1ed38e3e8a6949929d588e927a7 -- . ':!*.md'`, twelve paths, 788 lines more and 183 fewer.
- **Whole, as they stand at the code head:** `scripts/security_scan.py` and its tests, `scripts/security_samples/`, the three settings files in `security/`, and the app's lint rules, `apps/mobile/eslint.config.mjs`, with their test.
- **The workflows whole, as they differ from `main`** (root `AGENTS.md`): `git diff baa30bb23a054dabf5fa55bb25b666f35a30f6c3 6ffb1882605be1ed38e3e8a6949929d588e927a7 -- .github`, three files, with what each step of each changed job really did in the runs below.
- **The list:** each new entry and each with a new digest, 21 of the 69. Its reason is held against **every** line that the digest now holds.
- **The specification:** the brief, `docs/planning/m12-security-scans.md`, revision 6: D1, D2, D3, D5, D7 and D9, "Acceptance checks" and "Correction C1"; the first review's findings, in M12's record under "Exact-head review of M12"; and DM-155's report. A form that the report settles is right as it is; say so if you see harm in it.
- **The Markdown, as claims about the code:** in M12's record "C1", "Manager verification of C1" and "Limits that stay, written down"; and `docs/operations/ci-and-branch-policy.md`, "Security scans".
- **Not read again:** whatever is the same, byte for byte, at `51163450` and at the code head: the locks and the raised packages, the 48 entries that did not change, and the rest of M12. The first review read them. If C1 makes one of them mean something else, that is in scope.
- **Out of scope:** the governing Markdown as rules, which the Dev Manager reads; Glow's own routes; a deployed server (P09.4b); and a built phone app (P09.4c).

**Settled or known. Do not spend time on finding these; judge what follows from them:**
- **The choice of the tools** (D1, DM-153), what holds a merge back (D2), who reads an entry (D4), and that documents are searched (OD-125).
- **The script, its settings, the list and the workflow can be changed by the very change that they judge.** Such a change is full scope, and is read in review. The CI policy says so ("Trust limit and manager control").
- **The limits in the record,** "Limits that stay, written down", and `docs/planning/carried-to-later-items.md`, "Carried to the next change to the security scans". Question 1 below asks you about one of them.
- **The log of Secret search says how many, and nothing else,** also when it could not run. **A finding in the code is printed** with its rule, file and rows, and never with its text (D7). Its digest stands beside them, since an entry needs it (the record, "The addition").
- **A push to `main` itself** is compared with the push before it. **An entry whose day has passed** fails the daily run alone.
- **The daily run** can first be seen after the merge. Read its file and its command.
- **`S101` is off as a whole,** by one entry.

**The focus.** Give a verdict on each:
1. **The nine findings and the two ways more, one by one:** F1 to F9 and CQ7. Is each closed, or written down where it was carried? **Try each again in a form that the record does not name.**
2. **Secrets: what gets past.** On copies, with values drawn at random: each kind of the brief's D9 in code, in the three forms of a document and in a path that Gitleaks skips by itself; then how people write them: a name in bold or in a table, "is" and "to", quotes and backticks, a list, a URL, an `.env` line, JSON, YAML. Our three rules run without Gitleaks's own settings: does anything that rang before C1 ring no longer?
3. **Secrets: rings for nothing.** What ordinary text, code or lock would a Glow session write that our three rules take for a secret? Glow's documents are full of commit SHAs, digests and made-up addresses. Say what you tried, and how somebody finds the place.
4. **What gets out.** `static` in CI and outside it, with a made-up password in each place that a rule can mark, in the server's code, in a workflow and in an entry that ends; `secrets` for each outcome; an error of each tool; and the temporary files that are left.
5. **What an entry covers now.** The digest over whole statements: can a listed call, query, path or import change and keep its entry? By a continued line, a nested call, a name inside an f-string, a second statement on one row, a class body, `lambda`, `match`, a type comment, a decorator, an odd line ending, Python that only 3.14 reads. Are the digests the same on 3.12, 3.13 and 3.14? And the other way: does an ordinary change elsewhere in the file end an entry for nothing?
6. **The 21 entries.** Open each place. Is the reason true of **every** line that the digest holds, the count right, the day within its limit, and the value, for the two in the history, made up?
7. **The workflows.** Each changed line of the three files. What does the step on advisories compare on a push to a branch, on the first push of a new one, on a push to `main`, on a pull request, and when `main` cannot be read? Can the gate pass with either new job failed, skipped, cancelled or missing? Is each mend of `advisories.yml` and `branch-cleanup.yml` only what it says? zizmor's stricter setting: does it bring anything that Glow would have to list again and again?
8. **The app's rules.** Every code file that Git knows, held against the rules that ESLint computes for it. Can a file still escape by its name, its folder or its ending? Is the one form that is left out left out only for tests and the two Playwright settings?
9. **The tests.** Break the scanner in at least twenty ways of your own, among them each argument that it hands to a tool and each check that can only fail: is each caught, and by a test that names it? Can a new test pass with the thing that it names broken? `services/api/tests/test_answer_time.py` is described in Nathan's message alone.
10. **Each claim.** Is any sentence of the record's sections on C1, of the CI policy's section, any comment, docstring or test name false, or stronger than the code or the runs?

**The manager's questions, for you to judge:**
1. **What an entry for some imports and for a decorator does not hold** (the record, "Limits that stay"): `import httpx as h`, `from httpx import get`, a decorator that moves to another function. No entry has such a form today, so the manager carried it, with a comment at the top of the list. Is that right, or a hole to close now?
2. **The third rule,** a secret's name before any unbroken run of 32 letters and digits: will it ring so often for nothing that people stop reading what they reword?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`:
- the script's four commands, with an empty tool cache, `secrets` and `static` on Python 3.12, 3.13 and 3.14, `daily` and `advisories --base baa30bb23a054dabf5fa55bb25b666f35a30f6c3` on 3.12, which is what the jobs use;
- `python -I -m unittest discover -s scripts -p 'test_*.py'` (66) on 3.14, and the scanner's own (34) on 3.12;
- in `apps/mobile`, on Node 24.19.0, `npm run check` (2,413 unit tests);
- **reversals, on copies, thrown away afterwards:** at least twelve of the record's for C1, and your own for focus 9. **Hold each way past the scans against the code head as it is:** it has to pass there unseen to be a finding.
- The suites of the API, the proofs and the contracts, the database suites, the rendered tests and the journey need not run again: nothing of theirs changed but one test, and CI's run stands.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour;** here also a search that says it has read what it has not, or that fails where the brief says it passes;
- **a defect at a security boundary,** such as a secret or a planted fault of a kind that the brief names and that gets past unseen, a value that a log shows, or a pin that does not hold;
- **a false claim that a decision or the merge would rest on:** a docstring, record, policy or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. A kind of fault or secret that the brief does not name, and the reach of a free tool, are limits: they are recorded and carried. For each finding, say whether it falls in one of these classes, and, if it does, about how many lines its correction takes outside tests and Markdown.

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
4. **Say which Python, Node and npm you have.** The pinned ones are 3.14.11, 24.19.0 and 11.9.0. If one is missing, build them with `scripts/bootstrap-toolchain.sh --prefix <a folder of your own> --no-link`. For the scans you also need a Python 3.12. If you have none, say so, and run them on what you have.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: baa30bb23a054dabf5fa55bb25b666f35a30f6c3
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 6ffb1882605be1ed38e3e8a6949929d588e927a7 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 6ffb1882605be1ed38e3e8a6949929d588e927a7 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-31-m12-security-scans.md | grep -c -E '^#+ Exact-head review of C1'   # must print 0
git diff --name-only 51163450a14d63a0f47e75fb509b2ead59076b5a 6ffb1882605be1ed38e3e8a6949929d588e927a7 -- . ':!*.md'   # must print the twelve paths below, and no other
```

```text
.github/workflows/advisories.yml
.github/workflows/branch-cleanup.yml
.github/workflows/foundation.yml
apps/mobile/eslint.config.mjs
apps/mobile/scripts/security.test.mjs
scripts/security_scan.py
scripts/test_security_scan.py
security/accepted.toml
security/gitleaks-own.toml
security/gitleaks.toml
services/api/requirements.in
services/api/tests/test_answer_time.py
```

The three `echo` lines must print. **A path that is not in the list stops you** (CQ5). **The private paragraph must stand under this prompt in your message;** without it, ask Nathan before focus 9. If any check fails, stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief; M12's record; in `docs/operations/ci-and-branch-policy.md` "Security scans", "The push filter" and "Trust limit and manager control"; DM-155's report; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 53085940626 (event `push`, the code head, sixteen jobs: the run of record), 53082039154 (event `push`, C1 before its addition), 53085285551 (event `pull_request`, C1 merged, before its addition), 53087088204 (event `push`, Markdown alone), and the pull request's run on `<PROMPT_SHA>`. The gate's log also echoes its script, so its words alone show nothing. Then pull request 82, and Codex's answers there. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**, and whether anything has to be fixed before the merge;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- F1 to F9 and CQ7's two, one line each: closed, carried, or still open;
- the focus, item by item, with your verdict; for the second to the fifth, a table of each way that you tried and what came of it; for the sixth, each of the 21 entries with your verdict;
- your answers to the manager's two questions;
- what worked of what you tried to get past the scans, **and what your model refused;**
- the checks, breaks, reversals and local runs, each with its exact result;
- the runs, the pull request and Codex's answers as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
