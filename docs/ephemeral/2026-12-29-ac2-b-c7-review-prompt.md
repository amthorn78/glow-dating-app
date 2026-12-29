# AC2-B, delta review of its correction C7: prompt

- **Owner:** App Manager 19. Nathan starts this session manually, or gives this to the session that reviewed C4 to C6, and relays its report.
- **Revision 1, 29 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, "Review plan"; [AC2-B's record](../testing/evidence/2026-12-27-ac2-b-way-in.md); [DM-143](../continuity/dev-manager/reviews/2026-12-29-dm-143-c5-and-a-small-c6.md), CD7; the [manager workflow](../planning/manager-workflow.md), step 6.
- **Where the result goes:** AC2-B's record, under "Delta review of C7"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.98 (confidence 0.98); level probabilities low 0.00, medium 0.00, high 0.02, extra high 0.97, max 0.01. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.02, Opus 5.6 0.98, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.019, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.019, Opus 5.6 at extra high 0.941, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.010, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-29T14:52:48Z. Nathan picks the cell.
- **The reviewer built nothing of AC2-B.** Whoever reviewed it before may do it (CB6).
- **Why a delta review:** C7 has 38 lines, added and removed together, outside tests and Markdown (at most 60: M05 S2, DM-31).
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74).
- **It runs alone** (OD-29). Then: the merge of pull request 80, on CD7's terms, if it approves with nothing that blocks and nothing to fix. Else the workflow's step 6 says what is fixed, what is carried and what goes to the Dev Manager.
- **Deletion condition:** prune after AC2-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **delta review of AC2-B's correction C7,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small change at one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-29-ac2-b-c7-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**If you built any of AC2-B,** in its first session or in one of the corrections, stop and say so. **If you are the session that reviewed C4 to C6,** go on: this is a new review, with its own start gate and its own report.

**What it is.** AC2-B built the pages of sign-up on Glow's real server, in development and test only, with made-up people. An exact-head review read its corrections C4, C5 and C6, up to `3cd205ec`, and asked for two changes, both in what step 5, the page of the birth details, says after a press. The manager found a third beside them. **C7** (`3c886136`) makes the three:
- **A.** A save that failed is not called or counted as saved, where Glow held the very same details as the press began.
- **B.** Where the form of step 5 has closed by the end of a press that was to save something, no line asks to check, to save or to try again. The page says that the correction is used, and what Glow holds.
- **C.** "Glow holds this now" names Glow's own date. Where the app has the details and the date of two days, both are read first.

**Your verdict decides the merge.** By the Dev Manager's terms (DM-143, CD7) and the manager workflow's step 6, pull request 80 merges without another read of theirs if this review approves, with nothing that blocks and nothing to fix.

**The code head under review is `3c886136e0005137025d997eb2f7c90c5c3659e1`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 3cd205ec9e2395ece01f32f9dc90bea6e5dfeb4b 3c886136e0005137025d997eb2f7c90c5c3659e1`, its 11 non-Markdown paths, all in `apps/mobile/src/member/`. The code is in `press.ts` alone. Read that file whole as it stands at the head, and each of the others that the change touches.
- **What it relies on,** read where it relies on it: `way.ts`, `held.ts`, `member.ts`, `outcome.ts` and `copy.ts`; in `services/api/glow_profiles/`: `change_limits.py`, and the save of the birth details in `operations.py`.
- **The rules it is measured by:** the brief's D5 and D10; C7's prompt, `docs/ephemeral/2026-12-29-ac2-b-c7-prompt.md`, its cases 1 to 16.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` where C7 changed it, and AC2-B's record from "Exact-head review of C4 to C6" to its end.
- **Out of scope:** all that the review of C4 to C6 read and C7 did not change, but where C7 rests on it.

**Settled. Make no finding of these; say so if a reason does not hold:**
- the table "Settled" of that review's prompt, `docs/ephemeral/2026-12-29-ac2-b-last-review-prompt.md`, and its four known points, with which that review agreed;
- its nits N1, N4 and N5, and what section 4 of C7's prompt names as known: all carried.

**Known, and judged by the manager alone. Try each, and say whether you agree:**
- **"This press did not save the change, and Glow could not check what it holds. … Try again." stays on a closed form** where Glow could not be asked. In the case that the walks found, Glow holds the very same details, from the other phone. "That did not save, because you have used your correction" would not be so there.
- **After that line about the correction, "Continue" can say "Saved. Glow could not load what comes next. Try again.",** if what says where the person is could be read neither at the save nor at the next press. By then the page shows Glow's own details as text, and D5 has this line for a page of which all is saved. So on every version since C1. Carried to AC2-C.
- **A reading that was already on its way closes the form just as a press ends,** after its line was chosen. The line stays until the next press.
- **What was typed and never pressed is passed after a new consent text, where the app does not know where the person is.** They came back to the page by "Back" and "Continue" while Glow could not be read, so the page stands by the last answer, and not as one that they went back to. So before C7 (seeds 142609 of the second kind of walk, and 2930024 of the third). Carried to AC2-C.
- **Details that are `missing` can be named with an older date that the app still holds.** By the app's own readings only where the setting gives more than one correction.

**The focus.** Give a verdict on each, and name the code that holds it:
1. **A save counts only by a later version** (`saveSheet`, `stands`). Can a save that failed still count as saved, or say nothing? Can one that was taken be told as not saved: by an answer that is lost, by a command that the server answers as unchanged, or where the version did not move?
2. **One rule for the closed form** (`closedSaid`). Put each line that a press at step 5 or at "Change the date" can end with beside each state of the form: open, closed, closed since before the press, and in doubt. Is each true where it stands? Is anybody told that something did not save which did?
3. **What Glow holds** (`holdsBirth`, `birthNow`). Can a line still pair details with a date that nobody gave them? What does it say, and what goes out, where one of the two cannot be read?
4. **The new waits.** `closedSaid`, `holdsBirth` and `unsettled` now wait for a reading after the save, or before a line. Somebody else signs in, or this person signs out, in each of them: is anything of one said, remembered or sent for the other? `unsettled` serves every page: does any other page behave otherwise than before?
5. **The tests and the measures.** Is an earlier assertion weaker? Are `very_same`, `late` and `own_through` in `NO_FAULTS` drawn no wider than their words? Leave out at least eight of C7's conditions, on copies, and say which nobody notices.
6. **The claims.** Is any sentence that C7 wrote, in the README, a comment, a test's name or the record, false or stronger than the code?

**How you try it:**
- **At least eight cases of your own,** in another form than the tests have, across A, B and C, on `d56fab4f`, C6 (`3cd205ec`) and the code head.
- **Every order of a few events at step 5 and at "Change the date",** by a script of your own or the one of your last review, for somebody new, somebody who has gone back, and somebody whose details gave no chart, with a correction left and with none. Among the events: the other phone changes the date; "Keep editing"; a save that never arrives; an answer that is lost; and a press during which nothing can be read. The measure looks at the words as well: "Saved." of what Glow does not hold; a line that asks to save or try again on a closed form; a date beside Glow's details that is not theirs. Show on C6 that it finds something.
- **Walks:** at least 2,000 with a second phone, 1,000 with one and 1,000 in which somebody else signs in during a press, on seeds that the record does not name.
- **The stand-in,** `memberWorld()` in `src/member/testing.ts` and `src/member/walking.ts`, drives the presses without a server.

**Re-run, at least,** in a scratch copy of the code head, installed from its locks, under `env -i`, on Node 24.19.0: `npm run check` (1,585 unit tests) and `node --test journey/scan.test.ts` (5). The journey and the rendered suite stand by CI's run, unless you find a reason to run them.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see, a private value in a log, an address or storage, or a birth detail that goes out without the person's act;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, whether C7 brought it or since when it is so, how many acts it takes and of how many people or phones, and, if it falls in a class, about how many lines its correction takes outside tests and Markdown.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 19. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities.
- **Change nothing** in either repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **`amthorn78/glow-docs` is private and this repository is public.** You need nothing of it, and quote nothing from it.
- **Network:** `registry.npmjs.org`, for locked installs; what `scripts/bootstrap-toolchain.sh` downloads; GitHub, read only. If you run the journey: PyPI, and Docker Hub or `mirror.gcr.io` for the pinned PostgreSQL image, only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`).
- **Never:** dump the environment, or print a credential, password, token, code, key or grant reference, a generated one included; call a provider or HDE; connect to any other database, HDE or Railway; or run `playwright install`, `eas`, a native build or a package install script.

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
4. **Say which Node and npm you have.** The pinned ones are 24.19.0 and 11.9.0. If one is missing, build them with `scripts/bootstrap-toolchain.sh --prefix <a folder of your own> --no-link`.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin main '+refs/heads/claude/*:refs/remotes/origin/claude/*'
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 80d711882cbb2d956eaf1b222817db077eb4e98a
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 3c886136e0005137025d997eb2f7c90c5c3659e1 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 3c886136e0005137025d997eb2f7c90c5c3659e1 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --numstat 3cd205ec9e2395ece01f32f9dc90bea6e5dfeb4b 3c886136e0005137025d997eb2f7c90c5c3659e1 -- apps/mobile/src/member/press.ts   # 26 and 12
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-b-way-in.md | grep -c -E '^#+ Delta review of C7'   # must print 0
```

The three `echo` lines must print. If any check fails, stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief's D5 and D10; C7's prompt; the record from "Exact-head review of C4 to C6" on; and every path in your scope. The manager's trial, `docs/ephemeral/2026-12-29-ac2-b-c7-trial.md`, holds its probes: open it after you have written your own cases.

**The runs,** read from GitHub, by their own conclusion and job by job: 52537375031 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 80: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- whether each of the three, A, B and C, is closed;
- every finding: severity (blocking, should fix, nit), file and line, evidence, since which head, and correction class and size if any;
- the five known points, each with your answer;
- the focus, item by item, with your verdict; for the second, a table of the lines and the states;
- the cases, in one table: which, in which form, and what came out on each of the three heads;
- the orders and the walks: how many, with which events or seeds, what the measure looks for, and what it met, also on C6;
- the reversals and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
