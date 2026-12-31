# AC2-C last review prompt: C3 to C6 together

- **Owner:** App Manager 20. Nathan starts this session manually, and relays its report.
- **Revision 1, 31 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, AC2-C's check 9; the merge's terms, CG11 in [the review log](../continuity/dev-manager/README.md)'s "Deferred conditions", with the words of DM-147 to DM-150; [AC2-C's record](../testing/evidence/2026-12-29-ac2-c-own-page.md).
- **Where the result goes:** AC2-C's record, under "Exact-head review of C3 to C6"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.01 (confidence 0.97); level probabilities low 0.00, medium 0.00, high 0.01, extra high 0.96, max 0.03. Ultracode off, P(on) 0.04. Model probabilities Fable 5.2 0.07, Opus 5.6 0.93, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.91). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.001, Fable 5.2 at extra high 0.065, Fable 5.2 at max 0.002, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.003, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.009, Opus 5.6 at extra high 0.857, Opus 5.6 at max 0.027, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.036, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-31T11:36:29Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Somebody new** (CL5): a session that built neither AC2-C nor any of C1 to C6, and that is neither of the two reviews before it.
- **The Dev Manager's read:** none is asked for (CL5; the workflow, step 6). It authorizes no stored credential and no live provider action.
- **It runs alone** (OD-29). Then, if it approves with nothing to fix and the other terms of CG11 hold, the merge of pull request 81 with no further read. Else a correction by the workflow's step 6.
- **Deletion condition:** prune after AC2-C's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-C's last corrections, C3 to C6,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-31-ac2-c-last-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** AC2-C built the member's own page and all that hangs from it: pause and resume, both consents taken back and given, photos, the profile field by field, and whom they want to see. It runs in development and test only, with made-up people. Nothing is deployed or served to anyone, a photo reaches no real store, and no provider or HDE is called.

**What came before.** One review read AC2-C whole, and a second one its corrections C1 and C2, at `6402ee27`. The second asked for changes. Four corrections answer it, each verified by the manager and settled with the Dev Manager:

| | What it corrects | Code head |
|---|---|---|
| **C3** | **R1, which blocked:** at step 3 and at the two private questions an answer could go out and show to others, where the page said that it does not. R2: "still paused" with no reading. R3: a newer onboarding consent taken back unsaid. R4: "Check again" that did nothing. P1: the wrong picture sent again. N1: a newer choice of whom they see, written over by everyone. W1: a profile called paused that is not | `59a11dc0` |
| **C4** | CJ2: the first line of the private questions said "do not show" while the switches were not read. CJ3: a second refused withdrawal of the private consent said that Glow cannot tell, where a reading tells | `b72c4f86` |
| **C5** | CK2: the sheet of the private consent said that nothing was removed, or that the answers are kept, where they had been removed | `b5b85ec1` |
| **C6** | DM-150's rows 1 to 4: once the private page has lost its reason under a press, the next page said the wrong thing of the last answer, or nothing | `e0f392b7` |

**Yours is the first reading of all four by somebody who took no part in them, and the merge rests on it.** Nobody reads this code again before that.

**Why it matters.** Here a member decides what others see of them, and whether they are seen at all. The main question stays: **what another phone has changed is there by the time that a save goes out, and the page had shown something else.** Beside it stands a second one: **is every line that a page says of an answer, a switch, a consent or the profile true by what Glow holds, and does it stand where the person sees it?**

**The code head under review is `e0f392b7cb9eac2e2e2d9323c3b57c4603393d41`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 6402ee27b737c07d723581a7d6d967be7a003961 e0f392b7cb9eac2e2e2d9323c3b57c4603393d41`, its 18 non-Markdown paths, all in `apps/mobile`: 654 lines more and 82 fewer, of which 92 and 58 are in the six files outside tests and their helpers, `press.ts`, `own.ts`, `member.ts`, `way.ts`, `screens.tsx` and `copy.ts` in `src/member/`.
- **Each path that it touches, read as it stands, and not as a difference** (CG11): in `member.ts` `#each`, `saveAboutYou`, `savePrivateAnswers`, `#ask` and what marks the running press (`unclear`); in `way.ts` `follow`, `noReason`, `unasked`, `SWITCHES` and `onlyOpen`; in `press.ts` `press`, `pressOn`, `unsettled`, `nothingRead`, `leadOn`, `pressAboutYou`, all of the private page down to `pressPrivate`, `sameAgain`, `askAgain`, and pause, resume and `pressWithdraw`; in `own.ts` `pressWithdrawPrivate`, `pressSet` and `saves`; in `screens.tsx` the private page, and which screens show what was said.
- **What it relies on,** read where it relies on it: the rest of `src/member/`; `src/components/ui.tsx`; `journey/`; and in `services/api/glow_profiles/` `operations.py`, `contract.py` and `recompute.py`.
- **What was settled:** the brief's D3, D5, D8, D11 to D13 and D17; DM-146's to DM-150's reports, in `docs/continuity/dev-manager/reviews/`. A form that they settle is right as it is; say so if you see harm in it.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` and `AGENTS.md`, and in AC2-C's record the eight sections from "C3" to "Manager verification of C6".
- **Out of scope:** the server's behaviour, but where a page misreads it; the rest of AC2-C, C1 and C2, which two reviews read, but where C3 to C6 change what it does; the real photo store (P11); a phone (P09.2); and **the concurrency run's waits for locks** (M11). If `storm.every_writer_at_once_and_no_deadlock` fails for you by a wait that met its time limit, say so in one line, with the count, and make no finding of it.

**Settled or carried. Do not spend time on finding these; judge what follows from them:**
- **A line that is only missing, or less exact than it could be, where a reply was lost and another phone acted between two presses** (CL5). It is carried. **A line that says something false of what Glow holds, or of who sees it, is not:** report it.
- **DM-150's row 5:** "Your last answer was not saved." of an answer that was saved, and that another phone has undone since. Nathan has kept the words.
- **"That did not save." before "Your consent still stands."**, also where that very press had taken effect and the consent was given again since (CL1).
- **On the private page:** which of two answers is saved is not said; the reason that goes and comes back within one press, from the page that comes once, leaves no word; and with nothing at all readable the line can stand on "That did not load.", which shows none.
- **The gap that D8 states:** another phone takes the other photo away while this removal is on its way. **A date that is changed elsewhere** between the last reading and the save's arrival (D10).
- **A lost command that a later reading alone shows as done** is not over (CF3), and so one press more can be needed on a consent's sheet.
- **All else in `docs/planning/carried-to-later-items.md`** under its headings on sign-up's pages, the app's store of a member, the member's own pages and the walks.
- **The walks ring, on `6402ee27` too,** at: `again` 1743000471, 2112000121, 2612001721 and 2663002011 (somebody else signs in), 310002745 (one phone), 2651000330, 2651001217 and 2661000453 (a second phone); and with a second phone `alike` 1810000150, 2610001314 and 2661002332, `left` 1920000342 and 2630001248, `stuck` 1750001261, `over` 1971000767 and 2220000654, `shut` 2410001342, `details` 2645001480 and 2651001100.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Something shown against the member's switch:** an answer or own words that others see after the page said that they do not.
- **A person who believes that they are hidden and are not,** or that they took a consent back and did not, or that an answer is saved and is not.
- **A newer choice of another phone,** or of somebody who holds one, that is written over and was never shown.
- **A private answer, a set by it, or a consent, that goes out without the person's own act** beside the text that they saw.
- **What one page leaves behind for another,** or one person for the next on the same phone: a form, a tick, a sheet, a line, a lost command.

**The focus.** Give a verdict on each:
1. **Each correction, one by one.** A table: closed or not; what came out **first on the older code, where it has to fail,** and then on the code head, by the page's own button after the page has read what it shows; and what else its change does. On `6402ee27`: R1 on both pages, R2, R3, R4, P1's four states, N1 and W1. On `59a11dc0`: CJ2's two ways and CJ3. On `b72c4f86`: CK2's three rows, and a refusal whose reading fails. On `b5b85ec1`: DM-150's rows 1 to 4, and that row 4's line is seen; row 1 also on `b72c4f86`, where the line was right; and the two cases more that C6's section of the record names. The records' new tests, run on the older code, are a start and not the proof.
2. **What others see of an answer** (`#each`, `shownOn`, `switched`, `SWITCHES`; D12; R1). At step 3 and at the private questions: each switch turned on or off at any distance before the press, during it, between two of its saves and after a lost answer; the answer alone, own words alone, and both. Does anything go out and show that the page had called hidden? Does a page that hands over nothing send nothing?
3. **What the pages say of the switches** (`privateText`, `privateRow`, the line at step 3; CJ2). In each combination, while they are not read, after half of a press was saved, and at large text.
4. **What stands after a refusal** (`nothingRead`, `stillSo`, `unclear`, both withdrawals, pause and resume, W1; D3, D13). For each refusal of the contract, a lost answer and a reading that fails, alone and after an earlier loss: is every line true, does a sheet close only when its reason has gone, and does a press go by its own answer alone?
5. **The sheet of the private consent** (`pressWithdrawPrivate`; CJ3, CK2). In orders of three presses and more, with another phone, the app back at the front and the sheet opened anew. Does it claim anything of the two answers that was not read?
6. **What takes the private page's place** (`replaced`, `pressPrivate`, `pressOn`, `askAgain`, `leadsOn`; D11; DM-150). By all three ways into the page, and by somebody who has gone back to it: the line, its absence, its words, and the page that it stands on. **Read this function as if nobody had:** it is the fourth form of that rule.
7. **A lost command** (`over`, `savedBy`, `SAVES`, `leadsOn`). Can one be ended that still matters, so that the person is told "saved" for something that is not, or sends the same twice?
8. **Photos and whom they see** (`sameAgain`; `pressSet`, `onlyEveryone`; P1, N1). Is the picture that goes always the one of that photo? Is a newer choice named at each distance?
9. **The tests and the walks.** Can a test pass with the thing it names broken? Does the mended measure hide a fault now (`calledHidden`, `switched`, `counts`, `took_`, `sayIt`)?
10. **Each earlier assertion that changed, and each claim.** The eleven of C5 in `fields.test.ts`, `refused.test.ts` and `stands.test.ts`, and the count of states in `journey/browser.spec.ts`: is each only the old line, with the new one in the specification's words, and is none weaker? And is any sentence of the guide or of the eight sections, any comment or test name false, or stronger than the code?

**The manager's questions, for you to judge:**
1. **`leadsOn` ends the lost commands of the private page once it leads on with no line,** also that of a consent that was ticked alone. Can that lose something, or ask for a consent that Glow holds?
2. **Four corrections in a row each found the next one.** Is there a page or a line left of the same kind that none of them has looked at: one that says something of an answer, a switch, a consent or the profile that the press did not read?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (2,092 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles` (3), by the workflow's own lines.
- **The journey's two runs (33 and 21 cases) on a throwaway database of your own,** if one can run where you are: `docs/operations/local-development.md` has the commands. The browser's run and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so. If you build the pages of two versions, give each its own cache folder: Metro shares one.
- **The new tests on the older code:** `switches.test.ts`, `stands.test.ts`, `replaced.test.ts` and what `asks.test.ts`, `forgets.test.ts` and `meanwhile.test.ts` gained, with the helpers that they need, each on the code head before its correction. Say which cases pass there, and why.
- **A sweep of your own over every page that saves,** those of sign-up and the page that comes once among them, also after a lost answer; and random orders of two to eight events on both consents' sheets and on the private page. Draw them with the generator of `walks.ts`, or show that yours does not run in a circle, and say how many different orders there were. **Hold each sweep first against the older code, where it has to find the fault.**
- **Random walks** (`src/member/walks.ts`): at least 3,000 with a second phone and 1,500 of each other kind, on seeds that no record names. Read the whole trail of each fault that they meet, and try its seed on the older code.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the four records', across the corrections; then probes of your own for focus 2 to 8. The stand-in, `memberWorld()` in `src/member/testing.ts`, drives the presses without a server.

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
- **`amthorn78/glow-docs` is private and this repository is public.** Your report quotes from it only words that the app already shows.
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
git diff --quiet e0f392b7cb9eac2e2e2d9323c3b57c4603393d41 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet e0f392b7cb9eac2e2e2d9323c3b57c4603393d41 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-29-ac2-c-own-page.md | grep -c -E '^#+ Exact-head review of C3 to C6'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; what was settled, as above; AC2-C's record from "Exact-head review of C1 and C2" to its end; the four prompts, `docs/ephemeral/2026-12-30-ac2-c-c3-prompt.md`, `2026-12-30-ac2-c-c4-prompt.md`, `2026-12-30-ac2-c-c5-prompt.md` and `2026-12-31-ac2-c-c6-prompt.md`; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52836297067 (C3's code head), 52852610935 (C4's), 52869171098 (C5's), 52952415223 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 81: its review threads, each with the manager's answer, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**, and whether anything has to be fixed before the merge (CG11);
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the threat model, and your answers to the manager's two questions;
- the focus, item by item, with your verdict; for the first, the table; for the tenth, each changed assertion with your verdict;
- the checks, sweeps, walks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
