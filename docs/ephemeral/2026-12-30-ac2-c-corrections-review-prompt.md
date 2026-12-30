# AC2-C corrections review prompt: C1 and C2 together

- **Owner:** App Manager 20. Nathan starts this session manually, and relays its report.
- **Revision 1, 30 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, AC2-C's check 9; [DM-145's report](../continuity/dev-manager/reviews/2026-12-30-dm-145-ac2-c-c1-and-c2.md), CF9; [AC2-C's record](../testing/evidence/2026-12-29-ac2-c-own-page.md).
- **Where the result goes:** AC2-C's record, under "Exact-head review of C1 and C2"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.02 (confidence 0.98); level probabilities low 0.00, medium 0.00, high 0.01, extra high 0.97, max 0.02. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.010, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.010, Opus 5.6 at extra high 0.941, Opus 5.6 at max 0.019, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.019, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-30T17:10:51Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one reads the first review's report there.
- **Somebody new** (CF9): a session that built neither AC2-C nor C1 or C2, and that is not the first review's.
- **It runs alone** (OD-29). Then, if it approves with nothing to fix and the other terms of CF9 hold, the merge of pull request 81 with no further read. Else a correction by the workflow's step 6.
- **Deletion condition:** prune after AC2-C's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-C's corrections, C1 and C2,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-30-ac2-c-corrections-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** AC2-C built the member's own page and all that hangs from it: pause and resume, both consents taken back and given, photos, the profile field by field, and whom they want to see. It runs in development and test only, with made-up people. Nothing is deployed or served to anyone, a photo reaches no real store, and no provider or HDE is called.

**What came before.** One exact-head review read `211109f1` and asked for changes. The Dev Manager found one thing more. Six findings blocked:
- **M7:** words typed for one private field went out with the other;
- **F1:** a newer choice of whom they want to see was written over, unsaid;
- **F2:** the only photo that shows went without its sheet;
- **F3:** taking back the private consent took back a newer one;
- **F4:** "You have agreed to this." stood where the consent may have been taken back;
- **CE4:** an answer or own words went out and showed to others, where the page had said that others do not see them.

**C1** corrects these and the smaller ones (M1 to M6, M8, F5 to F16). **C2** corrects what was left after it: a bar that covered the page at large text, a switch that could not be turned off, and five small points. The manager verified both, and the Dev Manager read C1 (DM-145). **Yours is the first reading of both by somebody who took no part in it, and the merge rests on it.**

**Why it matters.** Here a member decides what others see of them, and whether they are seen at all. The main question is the first review's: **what another phone has changed is there by the time that a save goes out, and the page had shown something else.** Is there one such moment left?

**The code head under review is `6402ee27b737c07d723581a7d6d967be7a003961`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 211109f12cff2eab390b6e8e0f157cbb14ce5bfe 6402ee27b737c07d723581a7d6d967be7a003961`, its 30 non-Markdown paths, all in `apps/mobile`: 951 lines more and 240 fewer, of which 213 and 132 are in the 12 files outside tests and their helpers. Read `own.ts`, `press.ts`, `way.ts`, `missing.ts`, `own-screens.tsx` and `parts.tsx` in `src/member/` whole.
- **What it relies on,** read where it relies on it: the rest of `src/member/`, above all `member.ts`, `change.ts`, `held.ts`, `where.ts` and `show-me.ts`; `src/components/ui.tsx`; `journey/`; and in `services/api/glow_profiles/` `operations.py`, `contract.py`, `change_limits.py`, `recompute.py` and `media.py`.
- **What was settled:** the brief's D3, D5, D8, D10 to D13 and D17, and AC2-C's checks; DM-144's report (CE1 to CE12) and DM-145's (CF1 to CF9), in `docs/continuity/dev-manager/reviews/`. A form that they settle is right as it is; say so if you see harm in it.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` and `AGENTS.md`, and in AC2-C's record the sections "C1", "Manager verification of C1", "C2" and "Manager verification of C2".
- **Out of scope:** the server's behaviour, but where a page misreads it; the rest of AC2-C, which the first review read, but where C1 or C2 changes what it does; the real photo store (P11); a phone (P09.2); and **the concurrency run's waits for locks** (M11). If `storm.every_writer_at_once_and_no_deadlock` fails for you by a wait that met its time limit, say so in one line, with the count, and make no finding of it.

**Known already, and carried or settled. Do not spend time on finding these; judge what follows from them:**
- **The gap that D8 states:** another phone takes the other photo away while this removal is on its way.
- **A date that is changed elsewhere** between the last reading and the save's arrival, which no version protects (D10); and the page that stops once too often at step 5 for the very same details (`alike`).
- **A lost command that a later reading alone shows as done** is not over (DM-145, CF3).
- **In sign-up:** a set with two reasons has two rows at step 4; a photo that did not finish and has arrived after all goes without a sheet at step 7; whoever opens the time help twice at step 5 is led through step 6 once more.
- **A photo that another phone is sending at that moment** is called one that did not finish.
- **At 320 points, on its side, and with a long text at 390,** what Glow holds is below the cut of the part that scrolls as the line comes (CF4). And the line with all eight choices of what people look for is bounded at 320 by 568 at 100% too.
- **The walks' `over`** can ring where the page names a set's labels in another order than the measure (a second phone, seed 1020000876).
- **The browser's new rule** finds the bar by its `testID`, and looks at nothing if that name goes.
- **A comment in `foundation.yml`** says a little less than the journey's scan does by now.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Something shown against the member's switch:** an answer, own words or a photo that others see after the page said that they do not.
- **A person who believes that they are hidden and are not,** or that they took a consent back and did not.
- **A newer choice of another phone,** or of somebody who holds one, that is written over and was never shown.
- **A private answer, a set by it, or a consent, that goes out without the person's own act** beside the text that they saw.
- **What one page leaves behind for another,** or one person for the next on the same phone: a form, a tick, a sheet, a line, a lost command.
- **What leaves the memory:** a typed or picked value in an address, a log, an element's name that a test tool prints, or a CI artifact.

**The focus.** Give a verdict on each:
1. **Each correction, one by one.** A table of M1 to M8, F1 to F16, CE4, the day of the next change, the stand-in, and C2's points: closed or not; the case on `211109f1` and on the code head, by the page's own button after the page has read what it shows; and what else its change does. The record's new tests, run on the older code, are a start and not the proof.
2. **What another phone has changed** (`saves` with its look in the save's own turn, `another`, `unshown`, `pointsOf`, and `stands` in `change.ts`; D5). Each save of these pages against each thing that another phone can change, with a reading that ends at any distance before the press, during it and after it. The sweep in `docs/ephemeral/2026-12-30-ac2-c-c1-trial.md` does a part of that: use another way too.
3. **What others see of a field** (`pressField`; D12; CE4, CF6). The answer, own words and the switch, each alone and together; taken back; the switch turned off with nothing to show; an answer that has left the list.
4. **Whom they see** (`pressSet`, `pressAges`, `onlyEveryone`, `goTogether`). Each set and each of the two ages by itself; one that is put back; one that may no longer be narrowed.
5. **The two consents** (`cannotTell`, both withdrawals, both sheets, `sensitive` among the points; D9, D17; CE6, CE7). A newer text, a lost answer, a reading that fails, only the text that cannot be read, the tick.
6. **Photos** (`removes`, `onlyShown`, `unfinished`; D8; CE5).
7. **What is said after a refusal** (`nothingRead`, `stillSo`, `pointless`; D13). For each refusal of the contract and each of the four places: is every line true, and does a sheet close only when its reason has gone?
8. **A lost command** (`savedBy`, `over`; F7, M2). Can one be ended that still matters, so that the person is told "saved" for something that is not, or sends the same twice?
9. **What a page forgets** (`onlyOpen`, `formOf`, `noReason`; D17; M7, F9). Every way by which a page closes. Does any lose something that the person would want back, or lead round in a circle?
10. **Limits and answers that have left the list** (`changesLine`, `chosenField`, `chosenKinds`, `wordsAlone`; D5, D10, D12). Is any line said that is not so?
11. **The bar** (`Page` in `ui.tsx`, `InBar`; D17; CF4, CF5). On a phone as well as in a browser, as far as the code shows: a share of the height inside a view that gives way to a keyboard, a part that scrolls beside one that scrolls, the focus on a line that is partly cut, a screen reader. Does the browser's rule catch what it is for, in every state?
12. **Sign-up.** C1 changes what its steps share with these pages (`pointsOf`, `followed`, `press`, `held.ts`, `typed.ts`). Does anything open again that the reviews of AC2-B closed? The manager's 4,095 pairs of presses at steps 1 to 6 found no difference.
13. **The tests, the walks, the stand-in and the journey.** Can a test pass with the thing it names broken? Does a mended measure hide a fault now (`left`, `tells`, `alike`, `stuck`, `details`, and what counts as `gap` or `reason`)? Does the stand-in still take what the server refuses? Can a value reach a log before the scan, and does the scan's longer list miss a kind?
14. **Each earlier assertion that changed, and each claim.** The assertions in `press.test.ts`, `fields.test.ts`, `own.test.ts`, `said.test.ts`, `missing.test.ts`, `past.test.ts`, `journey/scan.test.ts` and `journey/browser.spec.ts`: is each only the old line or page, with the new one in the specification's words, and is none weaker? And is any sentence of the guide or of the four sections, any comment or test name false, or stronger than the code?

**The manager's questions, for you to judge:**
1. **After the save's last look, a change of another phone can still arrive before the command does.** For each save of these pages: does the server's version catch it, and does the app then name it, or send again over it (`stale_version`)?
2. **AC3 shows other people, and its cards show what these pages set.** Is anything here easy to use wrongly from there?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (1,926 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles` (3), by the workflow's own lines.
- **The journey's two runs (33 and 21 cases) on a throwaway database of your own,** if one can run where you are: `docs/operations/local-development.md` has the commands. The browser's run and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so. If you build the pages of two versions, give each its own cache folder: Metro shares one.
- **The new tests on the older code:** the test files that C1 and C2 add or change, with the helpers they need, on `211109f1`; and the browser's new rule on `25b84d8f`, C1's code head. Say which cases pass there, and why.
- **Random walks** (`src/member/walks.ts`): at least 4,000 with a second phone and 2,000 of each other kind, on seeds that no record names; and every order of five events at step 5 (`node src/member/orders.ts`, about two minutes). Read the whole trail of each fault that they meet, and try its seed on the older code.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the two records', across the parts; then probes of your own for focus 2 to 11. The stand-in, `memberWorld()` in `src/member/testing.ts`, drives the presses without a server.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see, a private value in a log, an address or storage, or a birth detail or private answer that goes out without the person's act;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, and, if it does, about how many lines its correction takes outside tests and Markdown.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 20. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in either repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean in both.
- **`amthorn78/glow-docs` is private and this repository is public.** Your report names its files and sections. It quotes from it only words that the app already shows.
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
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: e74d3769449fdcc54bcdfe4695d06cc82fca7f1e
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 6402ee27b737c07d723581a7d6d967be7a003961 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 6402ee27b737c07d723581a7d6d967be7a003961 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-29-ac2-c-own-page.md | grep -c -E '^#+ Exact-head review of C1 and C2'   # must print 0
```

The three `echo` lines must print. And in your checkout of `glow-docs`, `git cat-file -e bd9e35f:docs/ephemeral/2026-12-30-ac2-c-exact-head-review.md` must succeed, the first review's report; if the commit is missing, fetch its branch `docs/20261230-ac2-c-exact-head-review` first. If any check fails, stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; what was settled, as above; AC2-C's record, whole; the two prompts, `docs/ephemeral/2026-12-30-ac2-c-c1-prompt.md` and `2026-12-30-ac2-c-c2-prompt.md`; the first review's report; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52765793184 (C1's code head), 52792586994 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**, and whether anything has to be fixed before the merge (CF9);
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the threat model, and your answers to the manager's two questions;
- the focus, item by item, with your verdict; for the first, the table; for the fourteenth, each changed assertion with your verdict;
- the checks, walks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
