# AC2-B, exact-head review of its corrections C4, C5 and C6: prompt

- **Owner:** App Manager 19. Nathan starts this session manually, and relays its report.
- **Revision 1, 29 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, "Review plan"; [AC2-B's record](../testing/evidence/2026-12-27-ac2-b-way-in.md); [DM-141](../continuity/dev-manager/reviews/2026-12-28-dm-141-c4-and-its-forms.md), CB6; [DM-142](../continuity/dev-manager/reviews/2026-12-28-dm-142-which-c4-and-c5.md), CC6; [DM-143](../continuity/dev-manager/reviews/2026-12-29-dm-143-c5-and-a-small-c6.md), CD7.
- **Where the result goes:** AC2-B's record, under "Exact-head review of C4 to C6"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.04 (confidence 0.95); level probabilities low 0.00, medium 0.00, high 0.01, extra high 0.94, max 0.05. Ultracode off, P(on) 0.03. Model probabilities Fable 5.2 0.06, Opus 5.6 0.94, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.92). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.001, Fable 5.2 at extra high 0.055, Fable 5.2 at max 0.003, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.002, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.009, Opus 5.6 at extra high 0.857, Opus 5.6 at max 0.046, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.027, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-29T09:04:51Z. Nathan picks the cell.
- **The reviewer built nothing of AC2-B:** neither its first session, nor C1 to C6, nor C4's build 2 (CB6, CD7).
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74).
- **It runs alone** (OD-29). Then: the merge of pull request 80, on CD7's terms, if it approves with nothing that blocks and nothing to fix. Else the workflow's step 6 says what is fixed, what is carried and what goes to the Dev Manager.
- **Deletion condition:** prune after AC2-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-B's corrections C4, C5 and C6,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-29-ac2-b-last-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**If you built any of AC2-B,** in its first session or in one of the corrections, stop and say so. Whoever only reviewed it before may go on, and says that.

**What it is.** AC2-B built the pages of sign-up on Glow's real server, in development and test only, with made-up people. Two exact-head reviews have read it: the pages, and then the corrections C1 to C3, up to `d56fab4f`. The second asked for changes. Three sessions made them, and no review has read those:
1. **C4** (`964b2614`): each press saves only for the person who began it. What a lost save hides is named before anything goes over it. What was said of a press goes with its page, and a page that says an error stays until the person acts.
2. **C5** (`a12f69ed`): newer birth details from another phone are named before anything goes over them. Nobody goes past what did not save, also where another page opens before it. Such a page is no way back.
3. **C6** (`3cd205ec`): the very same birth details from another phone are no news. Newer ones are named with no correction left too. What somebody who had gone back typed and never pressed is not passed by after a new consent text.

C4 was built twice. Build 2 (`4b331837`, on `claude/nifty-faraday-q762nj`) was not taken, and is there to hold the others against.

**Why it matters.** On these pages a person gives their birth date, time and place, their orientation and their relationship status. So the main questions are five. Can anything of one person be saved for, or shown to, the next one on the same phone? Can a choice still be written over that the person was not shown? Is anybody led past something of theirs that Glow does not hold, without a word? Is anybody stuck, sent in a circle, or stopped for nothing? And does a page say something that is not so?

**Your verdict decides the merge.** By the Dev Manager's terms (BZ7, CA6, CB6, CC6 and CD7) pull request 80 merges without another read of theirs if this review approves, with nothing that blocks and nothing to fix.

**The code head under review is `3cd205ec9e2395ece01f32f9dc90bea6e5dfeb4b`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff d56fab4feb07931cf15fde206d8ec2a56b0f9445 3cd205ec9e2395ece01f32f9dc90bea6e5dfeb4b`, its 23 non-Markdown paths, all in `apps/mobile/src/member/`. Read `press.ts`, `way.ts`, `member.ts`, `held.ts` and `change.ts` whole, and `walks.ts`, `walking.ts` and `orders.ts` whole.
- **What it relies on,** read where it relies on it: the rest of `src/member/`; `src/account/`; in `services/api/glow_profiles/`: `operations.py`, `change_limits.py` and `contract.py`.
- **The rules it is measured by:** the brief, D4, D5, D10 to D12, and AC2-B's checks; DM-141, CB1 to CB6; DM-142, CC1 to CC6; DM-143, CD1 to CD7.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` and `AGENTS.md`, and AC2-B's record from "Exact-head review of the corrections" to its end.
- **Out of scope:** what an earlier review read and none of the three changed, but where one of them rests on it; the server's behaviour, but where a page misreads it; AC2-C's pages; the real photo store (P11); a phone (P09.2); and the concurrency run's waits for locks (M11).

**Settled. Make no finding of these; say so if a reason does not hold:**

| What | Where it was settled, and why |
|---|---|
| **F5, F6, F8 and F12:** an unexpected error leaves the press's handler; a tick or Enter counts for what is held; the page that says once that the profile is ready can fail to come; the scan does not look for what is picked from a list | DM-139, BZ2; F12 in the CI policy, by DM-136 (BW8) |
| **"Continue" is open where a page could not be read. "Back" and "Continue" go one page on while it is not known where the person is** | DM-140, CA5 |
| **With gender's switch off and nothing typed, "Everyone" goes over an older choice of genders unnamed** (nit 7) | DM-141, CB5. The page says by itself that it now saves Everyone |
| **After a lost save, somebody skips the private page, or takes the newer answer and then their own again:** the first choice stops once too often | DM-142, CC5. D5 ends a lost command in two cases, and this is neither |
| **"Try again" beside a page counts as acting. No error holds the page that waits** | DM-142, CC5 |
| **C5's five decisions,** which its record lists as 1 to 5, **and "Change the date", which leads back to step 5** | DM-143, CD1 |
| **The form of step 5 has closed, or a gender has no change left:** what was typed there leads nobody back | DM-143, CD3. Nothing can be changed there |
| **Three rows more:** an answer of step 2 that is no longer offered is passed after a consent; so is a lost removal of a photo; a changed birth date whose line went by itself is not named twice | DM-143, CD4 |
| **Somebody stands where Glow has them, has typed something and pressed nothing, and another phone does that step:** the page goes on by itself | DM-143, CD7 |
| **What C5's and C6's walks count as no fault** (`NO_FAULTS`) | DM-141, CB4 and CB6. Its line on the private page has one thing more since C6, which stands below |
| **A date changed elsewhere between the last reading and the save's arrival** still goes back; **a choice that comes and goes between two readings** is seen by nobody | DM-136 to DM-138; D5 |
| **The wider rule for a tick; step 3 that says "Saving." while it only reads; the words after `provider_unavailable`, or no answer, where the private page has gone; the way on after the time help or "Change the date"; whoever had gone back when a new consent text came, with nothing typed there; "Read the new text" at step 4; `useMember` in `src/account/context.tsx`** | AC2-C's, in the carried items (DM-141, CB4 and CB5; DM-142, CC5; DM-143, CD4) |

**Known, and judged by the manager alone. Try each, and say whether you agree:**
- **The very same time and place, but on another date.** Another phone changes the birth date and gives them again, under the open sheet. The sheet stays, and the save then stops and says the new date. DM-143's own form (CD5, B) would close the sheet without a word of it. C6 kept C5's behaviour, by D10's rule on the date.
- **One press more.** Somebody new types at step 5, opens the sheet or the time help, meets a new consent text and agrees. If another phone then does step 5, the page stays until one press. That follows from D5's sentence on what did not save.
- **The very same details from another phone gave no chart either,** and the app has not read that. "Save birth details" closes the sheet, and step 5 stands there with its own title for details that gave no chart. No line says more. So it was at `d56fab4f`.
- **The private page has lost its reason under somebody who had gone back to it.** They stand at step 4 by themselves. What they type there and never press is passed after a new consent text. It is carried to AC2-C.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **A second person on the same phone:** a press that still reads, waits for its turn, or asks for the number of corrections when the first one signs out; `shown`, `held`, `done`, what is in doubt, and what is typed.
- **A choice of the person's own, made on another phone, that is lost without a word:** between two saves, before the press, under an open sheet, after a lost answer that is followed by a change back.
- **Something typed that Glow does not hold,** and that the way passes by without a word.
- **A private answer, or the consent for it, that goes out, or goes out again, without the person's act;** above all a consent that was taken back elsewhere.
- **A birth detail that goes out without being confirmed,** or other than the sheet showed it, or that uses the one correction without the person's act.
- **A person who is stopped for ever, led in a circle, or stopped for nothing.**
- **A person who is told something false** about what is saved, what Glow holds, what a save costs, or what a press did.

**The focus.** Give a verdict on each:
1. **A press belongs to one person** (`press`, `PageMember`, `Saves`, `begin`, `over`). Is there still a way by which a page saves by the store itself, or by which a press that waited goes on with the next person's way? Look at each `await` in `press.ts`.
2. **A lost command, and when it is over** (`settled`, `doubts`, `unsaid`). Put each kind of change through: it took effect, its answer was lost, another phone changed it, or changed it back; and then the same choice again, and another one.
3. **What was said, and its page** (`follow`, `STAYS_WITH`, `said.news`). Which line can still stand on another page, or go without having been seen? What does it do to `shown`?
4. **The list of pages where something is not saved** (`Way.held`, `hold`, `leave`, `left`, `keeps`, `leadOn`, `followed`). When does a page join, and when does it leave? Is there an order of events after which one is on it for ever, or is missing? Is anybody led in a circle between two of them? Is it a way back anywhere?
5. **Who went back** (`onward`, `leadOn`). It is told by the page and not by the mark. Where can the two differ, and who is led one page at a time without having gone back?
6. **Step 5** (`confirm`, `newerBirth`, `saveBirth`, `keepEditing`, `asAsked`, `asking`). Put `asAsked`, `sameBirth` and `beside('birth')` beside each other: where do they differ? Then the date, the number of corrections, none left, no chart, and the sheet that closes by itself. Is each sentence about the cost true?
7. **The private page** (`savePrivateAnswers`, `wanted`, `askedPrivately`), after `stale_version` and in the save's own turn. Does anything go out that nobody asks for?
8. **The words.** Each new or changed line in each case that shows it: is it true?
9. **The tests, the walks and the orders.** Does the measure of `walks.ts` and `orders.ts` rest on the code that it measures? What can neither see? Is an earlier assertion weaker? Leave out at least fifteen of the three corrections' rules, on copies, and say which nobody notices.
10. **The guides and the record.** Is any sentence, comment or test name false, or stronger than the code?

**How you try it** (CB6, CC6, CD7):
- **The corrections' own cases, in another form.** Build at least fifteen yourself, across this table. Run each on five heads: `d56fab4f`, C4, build 2, C5 and the code head.

  | Cases | Where they fail |
  |---|---|
  | The five findings of the second review, nits 6 and 9, the genders in another order; CB2's three rows, and CB3 | `d56fab4f` |
  | CC2's newer details; CC3's way that is no way back; CC4's pages with a new consent text, during the press and after it | C4 |
  | C6's cases 1 to 8 and 10 to 18 | C5 |

- **Every order of a few events, on each page that saves:** step 2, step 3, the private page, steps 4, 5 and 6. The events: something is typed; the page's own button; "Back"; on another phone, another choice, or the very same; the app reads; a new consent text; an answer lost, or none; and at step 5 also no chart and "Keep editing". `src/member/orders.ts` does step 5 by five events for three people in half a minute. **Write your own,** with a measure that goes by what Glow holds, what is typed and what the person was shown. For somebody new, and for somebody who has gone back; at step 5 also for somebody whose details gave no chart, with a correction left and with none.
- **Your own walks,** at least 4,000 with a second phone, 2,000 with one, and 2,000 in which somebody else signs in during a press. Use seeds that the record does not name, and, as far as you can, a measure of your own. Somebody who has finished sign-up walks too.
- **The stand-in,** `memberWorld()` in `src/member/testing.ts` and `src/member/walking.ts`, drives the presses without a server.

**Re-run, at least,** in a scratch copy of the code head, installed from its locks, under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (1,509 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles`.
- **The journey's two runs (33 and 16 cases) on a throwaway database of your own,** if one can run where you are. The browser's run and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see, a private value in a log, an address or storage, or a birth detail or private answer that goes out without the person's act;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, since when it is so (on which of the five heads), how many acts it takes and of how many people or phones, and, if it falls in a class, about how many lines its correction takes outside tests and Markdown.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 19. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in either repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **`amthorn78/glow-docs` is private and this repository is public.** You need nothing of it but, for focus 8, `docs/brand/interface.md` at `fa14795`. Your report names its files and sections, and quotes from it only words that the app already shows.
- **Network:** PyPI and `registry.npmjs.org`, for locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image; what `scripts/bootstrap-toolchain.sh` downloads; GitHub, read only.
- **Local database runs** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL, from the image the workflow pins or a local binary, on loopback or a Unix socket, with generated values, and removed afterwards. Migrations reach it only through the commands of the guide and the workflow.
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
4. **Say which Python, Node and npm you have.** The pinned ones are 3.14.11, 24.19.0 and 11.9.0. If one is missing, build them with `scripts/bootstrap-toolchain.sh --prefix <a folder of your own> --no-link`.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin main '+refs/heads/claude/*:refs/remotes/origin/claude/*'
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 80d711882cbb2d956eaf1b222817db077eb4e98a
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 3cd205ec9e2395ece01f32f9dc90bea6e5dfeb4b HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 3cd205ec9e2395ece01f32f9dc90bea6e5dfeb4b origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git cat-file -e 4b331837ceca7ad4172811249d95ba1c2ede05b4 && echo "build 2 is here"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-b-way-in.md | grep -c -E '^#+ Exact-head review of C4 to C6'   # must print 0
```

The four `echo` lines must print. If any check fails, stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief's D4, D5 and D10 to D12, AC2-B's checks and "Review plan"; the reports of DM-141, DM-142 and DM-143; the three sessions' prompts (`docs/ephemeral/2026-12-28-ac2-b-c4-prompt.md`, `…-c5-prompt.md`, `2026-12-29-ac2-b-c6-prompt.md`); the record from "Exact-head review of the corrections" on; and every path in your scope. **The managers' trials** (`…-trial.md`) and the record's verifications hold their probes: open them after you have written your own cases.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52389367316 (C4), 52395370642 (build 2), 52427462067 (C5), 52482421761 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 80: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, since which head, and correction class and size if any;
- the four known points, each with your answer;
- the threat model;
- the focus, item by item, with your verdict;
- the cases, in one table: which, in which form, and what came out on each of the five heads;
- the orders, by page and by person: how many, with which events, what the measure looks for, and what it met, also on an earlier head, so that it is known to find something;
- the walks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
