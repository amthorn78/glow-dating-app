# AC2-C C7 review prompt: how long a line stands

- **Owner:** App Manager 20. Nathan starts this session manually, and relays its report.
- **Revision 1, 31 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, D5 and AC2-C's check 9; the merge's terms, CG11 in [the review log](../continuity/dev-manager/README.md)'s "Deferred conditions", with the words of DM-147 to DM-151; [AC2-C's record](../testing/evidence/2026-12-29-ac2-c-own-page.md).
- **Where the result goes:** AC2-C's record, under "Delta review of C7"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.07 (confidence 0.86); level probabilities low 0.00, medium 0.00, high 0.05, extra high 0.83, max 0.12. Ultracode off, P(on) 0.03. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.008, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.048, Opus 5.6 at extra high 0.797, Opus 5.6 at max 0.115, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.025, Opus 5.6 at max with ultracode 0.004, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-31T16:54:24Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Somebody new** (DM-151, CM6): a session that built neither AC2-C nor any of C1 to C7.
- **The Dev Manager's read:** none is asked for (CM6; the workflow, step 6). It authorizes no stored credential and no live provider action.
- **It runs alone** (OD-29). Then, if it approves with nothing to fix and the other terms of CG11 hold, the merge of pull request 81 with no further read. Else a correction by the workflow's step 6.
- **Deletion condition:** prune after AC2-C's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **delta review of AC2-C C7** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction, on one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-31-ac2-c-c7-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** AC2-C built the member's own page and all that hangs from it: pause and resume, both consents taken back and given, photos, the profile field by field, and whom they want to see. It runs in development and test only, with made-up people. Nothing is deployed or served to anyone, a photo reaches no real store, and no provider or HDE is called.

**What came before.** Three reviews have read AC2-C and its corrections C1 to C6. The last one, at `e0f392b7`, found that nothing blocks, and asked for one small correction: a line that a button leaves on a page can stand there after the app has read that it is no longer so. It met two such lines (F1, F2). The manager and the Dev Manager looked for all of them, and settled one rule (DM-151). C7 is that rule, with four small points beside it:

| | What it does | Commit |
|---|---|---|
| **Part 1** | With each line the app keeps what Glow held then of what its page goes by. Once it has read something else of that, the line is over: "Something here was changed while this page was open." stands above the button in its place, and the next press names again what the line had named. What the press itself came to, or what is wrong with something typed there, stays, also as the beginning of a line that goes on to say what Glow holds. A line that calls something done goes, with nothing in its place | `d8deacf2`, and one test more in `088b4c3d` |
| **Part 2** | A new text of the private consent is asked for without "Glow can only show your profile with your consent.", which is the other consent's | `f839608b` |
| **Part 3** | Step 4 says that it now saves everyone, also beside another line at the genders | `c75b7b24` |
| **Part 4** | Taking a consent back opens its own box, so that a tick made before gives nothing afterwards | `62234519` |
| **Part 5** | Words of the guide, three comments, and one test for `replaced` | `f983c0ae` |

**The merge of AC2-C rests on your reading.** Nobody reads this code again before that. The change is small, and it touches every line that a button leaves.

**The code head under review is `088b4c3d92403eec16ee0df7d03e6e2341d14770`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this). **The older code** is `e0f392b7cb9eac2e2e2d9323c3b57c4603393d41`.

**Your scope:**
- **The change, in full:** `git diff e0f392b7cb9eac2e2e2d9323c3b57c4603393d41 088b4c3d92403eec16ee0df7d03e6e2341d14770`: 12 non-Markdown paths, all in `apps/mobile/src/member/`, 394 lines more and 20 fewer, of which 40 and 19 are in the seven files outside tests: `way.ts`, `press.ts`, `own.ts`, `copy.ts`, `member.ts`, `screens.tsx` and `parts.tsx`; and four passages of `apps/mobile/README.md`.
- **Each path that it touches, read as it stands, and not as a difference:** in `way.ts` `follow`, `goesBy`, `glowHolds`, `GOES_BY`, `POINTS`, `SWITCHES`, `STAYS_WITH`, `pointsOf`, `beside` and `unsaid`; in `copy.ts` `STAY` and `staysOf`; in `press.ts` `press`, `named`, `replaced`, `saysGendersOff`, `gendersOff`, `pressPrivate` and `pressWithdraw`; in `own.ts` `pressGivePrivate` and `pressWithdrawPrivate`; and what decides whether a line is so, such as `inTheWay` in `show-me.ts`.
- **Each place that leaves a line** (`wrong`, `news`, `named` and `stillSo`, in `press.ts` and `own.ts`), **and each that shows one** (`parts.tsx`, `screens.tsx`, `own-screens.tsx`).
- **What was settled:** the brief's D5, D11, D12, D13 and D17; the Dev Manager's report, `docs/continuity/dev-manager/reviews/2026-12-31-dm-151-ac2-c-last-review-and-c7.md`; and C7's prompt, `docs/ephemeral/2026-12-31-ac2-c-c7-prompt.md`, whose Part 1 has the table of lines and the lists of what stays. A form that they settle is right as it is; say so if you see harm in it.
- **The Markdown, as claims about the code:** what C7 changed in `apps/mobile/README.md`, and in AC2-C's record "C7" and "Manager verification of C7".
- **Out of scope:** the server; the rest of AC2-C and C1 to C6, which three reviews read, but where C7 changes what they do; the real photo store (P11); a phone (P09.2).

**Settled or carried. Do not spend time on finding these; judge what follows from them:**
- **A line that is only missing, or less exact than it could be** (CL5), such as the short line where the one before it was still so. **A line that says something false of what Glow holds, or of who sees it, is not carried:** report it.
- **A line that Glow makes untrue by changing its own lists while the page is open,** such as "Nothing is chosen yet. Choose one, or Everyone." beside Everyone; and one whose matter went to something else and back between two readings, which D5 calls no news.
- **"Glow cannot be reached right now. …" on the waiting page,** which stands on after the app has reached Glow again by itself.
- **What C7's session found and did not build,** the three points at the end of its section in the record.
- **"Your last answer was not saved." of an answer that was saved, and that another phone has undone since** (DM-150's row 5; Nathan has kept the words); "That did not save." before "Your consent still stands." (CL1); "Glow removed your two private answers." where there was one, or none; "Try again" that goes past what is typed; and the second of two pictures that goes up in place of the first.
- **All else in `docs/planning/carried-to-later-items.md`** under its headings on sign-up's pages, the app's store of a member, the member's own pages and the walks.
- **The walks ring, on `e0f392b7` too,** at: `again` 1743000471, 2112000121, 2612001721, 2663002011, 2724000709, 2745001236, 2745002432 and 4180000746 (somebody else signs in), 310002745 (one phone), and 2651000330, 2651001217, 2661000453, 2741000933, 2831000486, 2832000709, 2832001667, 3170000586, 3170001749 and 4100000041 (a second phone); and with a second phone `alike` 1810000150, 2610001314, 2661002332, 2702001960, 2711002124, 2721001092, 2721002272, 2722000736, 2748000537, 2752000301, 2754000269, 3162002974 and 3170000440, `over` 1971000767, 2220000654 and 2837002141, `left` 1920000342 and 2630001248, `shut` 2410001342, 2721001599 and 2741000415, `stuck` 1750001261, `details` 2645001480 and 2651001100, `who` 2712000974, and `other` 2722002467 and 4150001072.

**The focus.** Give a verdict on each:
1. **F1, F2, each of the fifteen rows of the table in C7's prompt, and the three cases of CM2** (steps 3, 5 and 6), each on every page that its row names. A table: what stood there **first on `e0f392b7`, where it has to be untrue,** and then on the code head, by the page's own button after the page has read what it shows. For F1 and "Glow holds this now: …" go on to the next press: does it name what Glow holds by then, before anything goes out? C7's new tests, run on the older code, are a start and not the proof.
2. **The rule itself. Read `follow` and what it compares by as if nobody had.** For each page: is there something that one of its lines depends on, by the function that decides it, and that `goesBy` does not hold, so that the line stays untrue? Is there something in it that no line there speaks of? What of a line that is said for another page than the one pressed on; of what is read for the first time; of a reading that ends as the press does; of the lines with `still` and `until`; and of somebody else who signs in?
3. **Each place that leaves a line, and each that shows one.** List them by a script or a search, and say for each line in which way it ends. Is there one in neither list of C7's prompt nor in decision 3 of C7's section in the record? Can `staysOf` keep a sentence that is untrue by then, "Saved already: …" and the day of the next change among them, or cut one that is still needed?
4. **What it takes away.** Is anybody led past what did not save with no word of it? Does a person lose a line that they still need, or meet one that has gone before they could read it? Is a field still marked as wrong that is right by now, or is one no longer marked that is still wrong?
5. **Who sees an answer** (security). At step 3, at the private questions and on each field's page, with the switch turned at any distance around a press and a line that stands: is what the page says of who sees it true at every moment? With `unsaid`, can an answer, or a set, still go out over something that no line had named, or whose line had gone?
6. **Both consents** (security; Parts 2 and 4). In orders of three presses and more, with a tick, a new text, the consent taken back here and elsewhere, a lost answer and readings that fail: can a consent be given by a tick that the person made for something else? Does each page ask for its own consent in its own words? Is the box open after a withdrawal that Glow refused, and does the page then say what is so?
7. **Step 4** (Part 3): in every order of the genders cleared, the choice withdrawn and offered again, and the ages wrong, does the page say that it saves everyone before it does, and once?
8. **One look in a browser,** at a phone's size, on the exported pages with the stand-in that the rendered suite and the unit tests use: the short line at step 3 after a missing name, on a field's page and on the private consent's page. Does it stand above the button, is no field marked, does the focus stay where it was, and is it heard once (`accessibilityLiveRegion`)? Another browser than the pinned one does; say which.
9. **The tests and the claims.** Can one of the new tests pass with the thing that it names broken? Is a sentence of the guide or of the two sections of the record, a comment or a test's name false, or stronger than the code?

**The manager's questions, for you to judge:**
1. **C7's session added one thing to the rule by itself** (decision 1 in its section): step 4 and the pages of whom they see by gender, orientation and status go by what the person is looking for, too. The manager lets it stand, since a set by what people look for that is just their own answers stands in no save's way (SV2-S, D4). Does it hold, and does it cost more than a line that is less exact?
2. **What does the rule still not reach?** Is there a line of this kind left on any page: one that a button leaves, that speaks of an answer, a switch, a consent, a photo or the profile, and that is untrue by what the app has read?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`), under `env -i`, on Node 24.19.0:
- `npm run check` (2,409 unit tests) and `EXPO_OFFLINE=1 npm run check:expo`, both in `apps/mobile`. The rendered suite (116) is informational if your browser is not the pinned one. The journey's two runs (33 and 21) ran in CI, and you need not run them.
- **The new tests on the older code:** `over.test.ts`, `agreed.test.ts`, `everyone.test.ts` and what `replaced.test.ts` gained. The record says that 271 of the 317 fail there; two more fail only because the function that they call is new. Say which pass, and why.
- **A sweep of your own over the lines that stand:** random orders of three to nine events on each page that saves, those of sign-up and the page that comes once among them; the page's button, with its answer lost, refused or never arrived, and with the reading after it failing; another phone's change of anything of a member's, also twice, and back; and the app back at the front. **After every event** hold each statement of the line that stands against what the app has read by then. **Hold the other side too:** what stays, that nothing goes with nothing in its place but a line that calls something done, and that nobody is led past what did not save with no word of it. Draw the orders with the generator of `walks.ts`, or show that yours does not run in a circle, and say how many different orders there were. **It has to ring on `e0f392b7` first,** and the other side on a reversal.
- **Random walks** (`src/member/walks.ts`): at least 2,000 with a second phone and 1,000 of each other kind, on seeds that no record names. Read the whole trail of each fault that they meet, and try its seed on `e0f392b7`.
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, each of Parts 1 to 4 among them.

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
- **Network:** `registry.npmjs.org`, for the locked install; what `scripts/bootstrap-toolchain.sh` downloads; GitHub, read only. No database is needed.
- **Never:** dump the environment, or print a credential, password, token, code, key or grant reference, a generated one included; call a provider or HDE; connect to a database, HDE or Railway; or run `playwright install`, `eas`, a native build or a package install script.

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
git diff --quiet 088b4c3d92403eec16ee0df7d03e6e2341d14770 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 088b4c3d92403eec16ee0df7d03e6e2341d14770 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-29-ac2-c-own-page.md | grep -c -E '^#+ Delta review of C7'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; what was settled, as above; in AC2-C's record "Exact-head review of C3 to C6", "C7" and "Manager verification of C7"; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52996921135 (the code head, event `push`), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 81: its review threads, each with the manager's answer, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**, and whether anything has to be fixed before the merge (CG11);
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the focus, item by item, with your verdict; for the first, the table; for the third, the list;
- your answers to the manager's two questions;
- the checks, sweeps, walks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
