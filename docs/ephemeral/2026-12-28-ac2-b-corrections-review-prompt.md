# AC2-B, exact-head review of its corrections C1, C2 and C3: prompt

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 28 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, "Review plan"; [AC2-B's record](../testing/evidence/2026-12-27-ac2-b-way-in.md); [DM-139](../continuity/dev-manager/reviews/2026-12-28-dm-139-ac2-b-review-and-c1.md), BZ7; [DM-140](../continuity/dev-manager/reviews/2026-12-28-dm-140-c1-and-the-open-case.md), CA6.
- **Where the result goes:** AC2-B's record, under "Exact-head review of the corrections"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.04 (confidence 0.95); level probabilities low 0.00, medium 0.00, high 0.01, extra high 0.94, max 0.05. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.05, Opus 5.6 0.95, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.93). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.047, Fable 5.2 at max 0.002, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.009, Opus 5.6 at extra high 0.884, Opus 5.6 at max 0.047, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.009, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-28T17:41:48Z. Nathan picks the cell.
- **The reviewer took no part in AC2-B:** neither in its session, nor in its first review, nor in C1, C2 or C3 (BZ7).
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74).
- **It runs alone** (OD-29). Then: DM-141, with what it finds, the two points that are open below, and the places of AM18-41 and AM18-42 in PF02; a last correction, if there is one; the merge, on the terms of BZ7 and CA6.
- **Deletion condition:** prune after AC2-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-B's corrections C1, C2 and C3,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-28-ac2-b-corrections-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**If you took part in AC2-B,** in its session, its first review or one of the corrections, stop and say so.

**What it is.** AC2-B built the pages of sign-up on Glow's real server, in development and test only, with made-up people. Its first exact-head review asked for changes. Three sessions made them:
1. **C1** (`4d3fc215`): what another phone changes between two saves of one press is not written over; what came of a lost save is read before anything goes by it; every page's own button leads on once Glow answers; the private page goes with its reason; random walks over the pages.
2. **C2** (`c1b8975c`): a newer choice that the app has read, and that the page did not show, is named before anything goes over it. `way.ts` remembers what the person was last shown. "Checking." stands while a press only asks.
3. **C3** (`d56fab4f`): two browser cases no longer fail by chance; one line of the private page; a case for each of six rules.

**Why it matters.** On these pages a person gives their birth date, time and place, their orientation and their relationship status. So the main questions are four. Can a choice still be written over that the person was not shown? Can anybody be stuck, or be stopped again and again for nothing? Can a private answer, or its consent, go out without the person's act? And does a page say something that is not so?

**Your verdict decides the merge.** The Dev Manager read AC2-B in DM-139 and settled C2 in DM-140. By their terms (BZ7, CA6) pull request 80 merges without another full read of theirs if this review approves, with nothing that blocks and nothing to fix.

**The code head under review is `d56fab4feb07931cf15fde206d8ec2a56b0f9445`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 0a00732695001bbef8b1310faa1b0bee216070e8 d56fab4feb07931cf15fde206d8ec2a56b0f9445`, its 20 non-Markdown paths, all in `apps/mobile`. Read `press.ts`, `way.ts`, `member.ts` and `held.ts` whole, and the walks (`walks.ts`, `walking.ts`) whole.
- **What it relies on,** read where it relies on it: the rest of `src/member/`; `journey/harness.ts` and `scan.ts`; in `services/api/glow_profiles/`: `operations.py`, `change_limits.py`, `catalog.py` and `contract.py`.
- **The rules it is measured by:** the brief, D5 with its four rules on a press, D10 to D12, and AC2-B's checks; DM-139, BZ1 to BZ9; DM-140, CA1 to CA8.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` and `AGENTS.md`, and AC2-B's record from "Exact-head review" to its end.
- **Out of scope:** what the first review read and no correction changed, but where a correction rests on it; the server's behaviour, but where a page misreads it; AC2-C's pages; the real photo store (P11); a phone (P09.2); and the concurrency run's waits for locks (M11).

**Settled. Make no finding of these; say so if a reason does not hold:**

| What | Where it was settled, and why |
|---|---|
| **F5:** an unexpected error leaves the press's handler | DM-139, BZ2. On purpose: the browser's run fails on any error in a page, and a caught one would be hidden from it |
| **F6:** a tick or Enter counts for what is held, and not for what was on the screen | DM-139, BZ2. The two never differed in 200 tries in Chromium; they differ only for a press inside the very task of the change |
| **F8:** the page that says once that the profile is ready can fail to come | DM-139, BZ2. The person lands on their own page, which says who sees them; a count of versions would tie the app to the steps of a photo's check |
| **F12:** the scan does not look for what a member picks from a list | The CI policy, by DM-136 (BW8): those are words of the catalog, and no value of one person's own |
| **"Continue" is open where a page could not be read** | DM-140, CA5; D5. The press reads what is missing, shows it, and sends nothing |
| **"Back" and "Continue" go one page on while it is not known where the person is** | DM-140, CA5. That is what they do everywhere else |
| **The birth date and the birth details are not in C2's form** | DM-139 and DM-140. With the one correction nothing is written over there; more corrections are a carried item |
| **A date changed elsewhere between the last reading and the save's arrival** still goes back | A stated limit of the store (DM-136 to DM-138): no version protects it, and only the server could close it |
| **A choice that comes and goes between two readings** is seen by nobody; one in the instant before a save's arrival is refused by its version | C2's record, "Limits" |
| **C2's run of record failed in one browser case** | The cause is shown in the record, and C3 mended it (OD-21) |

**Known, and open. They go to the Dev Manager after your review. Say of each whether it should be mended before the merge or carried to AC2-C, and with what words:**
- **The same genders in another order.** Another phone chooses the same two in another order between the press and the store's look. The press stops once, says "What Glow holds changed …" and names nothing. The next press leads on. `#each`'s comparison from the press on goes by the order; `way.ts` does not.
- **The private page goes, and its save ended by `provider_unavailable`.** The next page then says "Glow cannot do that right now. Your answers are kept. Wait a few minutes, then try again.", though the page with those answers has gone. After `changed` C3 gives another line there.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **A choice of the person's own, made on another phone, that is lost without a word:** between two saves, before the press, after a lost answer, after a page was left and opened again.
- **A private answer, or the consent for it, that goes out, or goes out again, without the person's act;** above all a consent that was taken back elsewhere.
- **A private value that stands where it should not:** in words on another page, in an element's name, in a log or an error, or in a failed run's output.
- **A second person on the same phone:** `shown`, `done`, what is in doubt, what waits, and a press that is still running.
- **A person who is stopped for ever,** or again and again with nothing named.
- **A person who is told something false** about what is saved, what Glow holds, or what a press did.

**The focus.** Give a verdict on each:
1. **What the page stands on, and what was shown** (`pointsOf`, `shownBy`, `beside`, `unshown`). Put each point beside the function by which its page stands: `chosenName`, `chosenGender`, `answersFor`, `privateAnswer`, `chosenAges`, `chosenGenders`, `chosenArea`. Where do the two differ? Each difference is a choice written over, or a stop for nothing.
2. **When something counts as shown.** A page that is not open; a page whose words are said on another one, or nowhere; a page left by "Back"; something held that the person never scrolled to. Is DM-140's measure built, no more and no less?
3. **Several saves in one press** (`#each`). What is compared, with what, before each save and in its own turn; after a save that worked, one that was refused, and a reading that failed. Is there an order of events in which one of them is skipped?
4. **After an answer that was lost** (`#unsure`, `doubts`, `sure`, `unsettled`, and the new command in `#saving`). For each kind of change: what does the next press do if it had taken effect, if it had not, and if another phone acted since? Can a change be used twice of those that are limited? Is a consent ever made anew?
5. **Every page's own button leads on** (`leadOn`, `onward`, `pressOn`, `sentBy`, `done`). For each page, with where the person is unread, with nothing readable, and once Glow answers again. Is anybody stuck, sent past a page, or sent back in a circle?
6. **The private page** (`pressPrivate`, `gone`, `wanted`, `askedPrivately`). Its reason goes before the press, while it reads, between its saves, and at the last one. What was saved, what is said, on which page? Is an answer that nobody asks for any more ever sent? Can the free first change be used without the person's act (D12)?
7. **Step 4 and the sets put back.** Everyone, the switch, a retired gender, a set in the way, ages that are emptied. Does the page ever go on while something else is held than was asked for?
8. **The words.** Each new or changed line in each case that shows it: is it true? "Your answers are kept", "Saved already", "Glow holds this now", "Saving." and "Checking." above all.
9. **The tests and the walks.** Does the walks' own measure rest on the code that it measures? What can it not see? Is an earlier assertion weaker? Which rule has no test: leave out at least fifteen of the corrections' rules, on copies, and say which nobody notices.
10. **The browser's spec.** The fixture's five seconds and its count; the half second before "Sign out". Is anything looser than before, for a page that is loaded once? Can a value escape the scans because its answer's text never came? Which case can still fail by chance with nothing wrong (OD-21)?
11. **"Skip this page"** and `ui.tsx`: the layout at 390 by 844 and at 320 by 568 with text at 200%, and nothing changed in `fixture` mode.
12. **The guides and the record.** Is any sentence, comment or test name false, or stronger than the code?

**Try again, yourself** (BZ7, CA6). The record's tables give each case. Fail on the earlier code, pass on this one:

| Cases | The earlier code |
|---|---|
| F1 to F4, M1 and the six things of BZ3 | `0a007326` |
| CA1's pages, CA2's six details, CA4's three points | `4d3fc215`; details 2 and 3 fail with the detail left out |
| C3, Part 2 | `c1b8975c` |
| C3, Part 3 | With the rule left out, on a copy |

Run the corrections' own test files on each earlier head first. **Then build at least twelve of the cases yourself,** across the four rows, in another form than the tests have. The stand-in, `memberWorld()` in `src/member/testing.ts`, drives the presses without a server.

**Re-run, at least,** in a scratch copy of the code head, installed from its locks, under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (1,278 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles`.
- **The walks,** on seeds that the record does not name: at least 4,000 with a second phone and 2,000 with one. If you can, some with a measure of your own.
- **The journey's two runs (33 and 16 cases) on a throwaway database of your own,** if one can run where you are; and the two cases that C3 mended, 20 times each. The browser's run and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see, a private value in a log, an address or storage, or a birth detail or private answer that goes out without the person's act;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, and, if it does, about how many lines its correction takes outside tests and Markdown.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 18. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in either repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **`amthorn78/glow-docs` is private and this repository is public.** You need nothing of it but, for focus 8 and 11, `docs/brand/interface.md` at `fa14795`. Your report names its files and sections, and quotes from it only words that the app already shows.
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
git merge-base --all origin/main HEAD                 # one line: 80d711882cbb2d956eaf1b222817db077eb4e98a
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet d56fab4feb07931cf15fde206d8ec2a56b0f9445 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet d56fab4feb07931cf15fde206d8ec2a56b0f9445 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-b-way-in.md | grep -c -E '^#+ Exact-head review of the corrections'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief's D5 and D10 to D12, AC2-B's checks and "Review plan"; DM-139's and DM-140's reports; the three sessions' prompts (`docs/ephemeral/2026-12-28-ac2-b-c1-prompt.md`, `…-c2-prompt.md`, `…-c3-prompt.md`); the record from "Exact-head review" on; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52286679911 (C1), 52325281766 (C2, which failed), 52344612707 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 80: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the two open points, each with your answer;
- the threat model;
- the focus, item by item, with your verdict; for the first, a table of the points: what the page stands on, what is compared, and any difference;
- the cases tried again, in one table: which, in which form, what came out before and now;
- the walks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
