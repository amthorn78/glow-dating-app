# AC2-B, delta review of its corrections C8 and C9: prompt

- **Owner:** App Manager 19. Nathan starts this session manually, or gives this to the session that reviewed C7, and relays its report.
- **Revision 1, 29 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, "Review plan"; [AC2-B's record](../testing/evidence/2026-12-27-ac2-b-way-in.md); [DM-143](../continuity/dev-manager/reviews/2026-12-29-dm-143-c5-and-a-small-c6.md), CD7; the [manager workflow](../planning/manager-workflow.md), step 6.
- **Where the result goes:** AC2-B's record, under "Delta review of C8 and C9"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.99 (confidence 0.98); level probabilities low 0.00, medium 0.00, high 0.02, extra high 0.97, max 0.01. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.010, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.019, Opus 5.6 at extra high 0.941, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.019, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-29T18:53:11Z. Nathan picks the cell.
- **The reviewer built nothing of AC2-B.** Whoever reviewed it before may do it (CB6).
- **Why a delta review:** C8 and C9 together have 19 lines, added and removed, outside tests and Markdown (at most 60: M05 S2, DM-31).
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74).
- **It runs alone** (OD-29). Then: the merge of pull request 80, on CD7's terms, if it approves with nothing that blocks and nothing to fix. Else the workflow's step 6 says what is fixed, what is carried and what goes to the Dev Manager.
- **Deletion condition:** prune after AC2-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **delta review of AC2-B's corrections C8 and C9,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small change at one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-29-ac2-b-c9-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**If you built any of AC2-B,** in its first session or in one of the corrections, stop and say so. **If you are a session that reviewed it before,** go on: this is a new review, with its own start gate and its own report.

**What it is.** AC2-B built the pages of sign-up on Glow's real server, in development and test only, with made-up people. A delta review of its correction C7 asked for one change, in what step 5, the page of the birth details, says after a press. The manager confirmed it. Two corrections followed:
- **C8** (`8d854836`). Where the form of step 5 is closed by the end of a press, "That did not save, …" was said of saves that Glow had taken (the review's F1). Now it is said only where Glow itself refused that press for the limit. One line that still asked to try again went too (F2). And details that are `missing` are always read again, with the date, before they are named (the fifth known point).
- **C9** (`f8be78e2`). C8's prompt had chosen another line for the closed form, "You have used your correction, so these stay as they are. …", and it can stand on a form that has opened again. Now the page says "Glow holds this now: …" and nothing before it.

**Two lines in a row that the manager chose for this place were false in a state that nobody had tried.** So look above all at the third.

**Your verdict decides the merge.** By the Dev Manager's terms (DM-143, CD7) and the manager workflow's step 6, pull request 80 merges without another read of theirs if this review approves, with nothing that blocks and nothing to fix.

**The code head under review is `f8be78e23e04ac599dd5bcea66be60c4d66f17f1`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 3c886136e0005137025d997eb2f7c90c5c3659e1 f8be78e23e04ac599dd5bcea66be60c4d66f17f1`, its 8 non-Markdown paths, all in `apps/mobile/src/member/`. The code is in `press.ts` alone. Read that file whole as it stands at the head, and each of the others that the change touches.
- **What it relies on,** read where it relies on it: `way.ts`, `held.ts`, `member.ts`, `outcome.ts`, `copy.ts`, and step 5 and "Change the date" in `screens.tsx`; in `services/api/glow_profiles/`: `change_limits.py`, and the save of the birth details in `operations.py`.
- **The rules it is measured by:** the brief's D5 and D10; the cases of C8's and C9's prompts, `docs/ephemeral/2026-12-29-ac2-b-c8-prompt.md` and `docs/ephemeral/2026-12-29-ac2-b-c9-prompt.md`.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` where C8 and C9 changed it, and AC2-B's record from "Delta review of C7" to its end.
- **Out of scope:** all that the earlier reviews read and that C8 and C9 did not change, but where they rest on it.

**Settled. Make no finding of these; say so if a reason does not hold:**
- the table "Settled" of `docs/ephemeral/2026-12-29-ac2-b-last-review-prompt.md`, and its four known points;
- the first four known points of `docs/ephemeral/2026-12-29-ac2-b-c7-review-prompt.md`, with which the review of C7 agreed; its F4 to F6, as the record says what became of them; and what section 4 of C9's prompt names as known. All of it is carried.

**Known, and judged by the manager alone. Try each, and say whether you agree:**
- **Case 6 of C9: a line that can still stand where it is not so.** Where the date cannot be read during the whole press, nothing can be named, and the page says only "You have used your correction, so these stay as they are. …", over a page that could not load. If the app then reads the date, and Glow could not work out the chart, the form is open under that line. It takes five things together: the other phone has changed both the date and the details; the app has read the details and not the date; the date cannot be read in the whole press; the chart does not come out; and the app reads all that before the person acts. The text under the date says what is so, and the next press goes on. 65,740 orders and 5,800 walks did not meet it. **Carried to AC2-C,** which has new words in any case: a line that says only that Glow could not check what it holds would be true in both states, and `copy.ts` has none.
- **The line says nothing of the save, nor why.** What the person typed is not what Glow holds, and they read it from "Glow holds this now: …" and from the text under the date. Where that text is not there, on "Change the date" with the way on unread, the next press is refused and says why.
- **A line of a press is not said anew by what the app reads later,** on any page (D5: a page that says an error stays until the person acts). So "Check them, then try again." can stand on a form that has closed since, and "Glow holds this now" is what it held then.
- **The very same details on a closed form are named, and cost one press** (cases 5 and 6 of C8), though D10 says that they are no news. The next press leads on. The walks count some of them as `alike` (seed 9170011).

**The focus.** Give a verdict on each, and name the code that holds it:
1. **The line** (`closedSaid`). Put each line that a press at step 5 or at "Change the date" can end with beside each state of the form: at the end of the press, **and after each thing that the app can read later, until the person acts.** Is each true where it stands? Does the page as a whole tell the person what became of what they typed?
2. **"That did not save"** stands only after Glow's own refusal for the limit, which the code knows by the line's own text (`OWN.limit`). Can it be missing after such a refusal, or stand after another answer?
3. **The rule no longer steps aside** where the form was closed as the press began (`pressBirth`). Which lines does it replace now that it did not before? Is any of them one that the person needed?
4. **The reading of `missing` details** (`holdsBirth`). One more reading before a line. Somebody else signs in, or this person signs out, in it: is anything of one said, remembered or sent for the other? What goes out where it fails?
5. **The tests and the measures.** Is an earlier assertion weaker? Are `denied`, `dated` and `stays` drawn as their words say, and does anything that `own_through` allowed go unseen now? Leave out at least six conditions of C8 and C9, on copies, and say which nobody notices.
6. **The claims.** Is any sentence that C8 or C9 wrote, in the README, a comment, a test's name or the record, false or stronger than the code? So too the manager's two verifications.

**How you try it:**
- **At least eight cases of your own,** in another form than the tests have, on C7 (`3c886136`), C8 (`8d854836`) and the code head.
- **At every request of a press:** the other phone acts, or the chart comes out or fails; an answer is lost, never comes or is a refusal; and then the app reads something later, with the line still standing. For somebody new, somebody who has gone back, and somebody whose details gave no chart; with a correction left and with none. By a script of your own, or by the manager's: `docs/ephemeral/2026-12-29-ac2-b-c9-trial.md`, section 2, opened after you have written your own cases. **Hold the script first against C7 or C8,** whose faults are known: the manager's first form of it found nothing there, and was wrong.
- **Walks:** at least 1,000 with a second phone, 500 with one and 500 in which somebody else signs in during a press, on seeds that the record does not name.
- **The stand-in,** `memberWorld()` in `src/member/testing.ts` and `src/member/walking.ts`, drives the presses without a server.

**Re-run, at least,** in a scratch copy of the code head, installed from its locks, under `env -i`, on Node 24.19.0: `npm run check` (1,616 unit tests) and `node --test journey/scan.test.ts` (5). The journey and the rendered suite stand by CI's run, unless you find a reason to run them.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see, a private value in a log, an address or storage, or a birth detail that goes out without the person's act;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, whether C8 or C9 brought it or since when it is so, how many acts it takes and of how many people or phones, and, if it falls in a class, about how many lines its correction takes outside tests and Markdown.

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
git diff --quiet f8be78e23e04ac599dd5bcea66be60c4d66f17f1 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet f8be78e23e04ac599dd5bcea66be60c4d66f17f1 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --numstat 3c886136e0005137025d997eb2f7c90c5c3659e1 f8be78e23e04ac599dd5bcea66be60c4d66f17f1 -- apps/mobile/src/member/press.ts   # 12 and 7
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-b-way-in.md | grep -c -E '^#+ Delta review of C8'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief's D5 and D10; C8's and C9's prompts; the record from "Delta review of C7" on; and every path in your scope.

**The runs,** read from GitHub, by their own conclusion and job by job: 52585348633 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 80: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- whether F1, F2 and the fifth known point of C7's review are closed, and C9's own fault;
- every finding: severity (blocking, should fix, nit), file and line, evidence, since which head, and correction class and size if any;
- the four known points, each with your answer;
- the focus, item by item, with your verdict; for the first, a table of the lines and the states, the later ones too;
- the cases, in one table: which, in which form, and what came out on each of the three heads;
- the script and the walks: how many, with which events or seeds, what the measure looks for, and what it met, also on C7 or C8;
- the reversals and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
