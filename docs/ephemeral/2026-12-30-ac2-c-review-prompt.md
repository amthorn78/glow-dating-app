# AC2-C exact-head review prompt

- **Owner:** App Manager 20. Nathan starts this session manually, and relays its report.
- **Revision 2, 30 December 2026:** two points more that are known, M7 and M8, from Codex's review of the commit that held revision 1. The work that the reading describes is the same.
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, "Review plan"; [AC2-C's record](../testing/evidence/2026-12-29-ac2-c-own-page.md).
- **Where the result goes:** AC2-C's record, under "Exact-head review of AC2-C"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.95 (confidence 0.97); level probabilities low 0.00, medium 0.00, high 0.00, extra high 0.04, max 0.96. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.76, Opus 5.6 0.24, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.68). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.030, Fable 5.2 at max 0.715, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.015, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.009, Opus 5.6 at max 0.226, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.005, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-30T01:41:37Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one reads the brand's files there.
- **It runs alone** (OD-29). Then: one correction, with M1 to M4, M7, M8 and what the review finds; its delta or full review; the Dev Manager's read, with M5, M6 and D17; the merge.
- **Deletion condition:** prune after AC2-C's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-C,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-30-ac2-c-review-prompt.md`, revision 2, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** The app had the pages of sign-up, on Glow's real server, and after them one plain page. AC2-C builds the member's own page and all that hangs from it, in development and test only, with made-up people:
1. **The member's own page** (`src/member/missing.ts`): who sees the profile, by Glow's word alone, or what is missing, each thing with its reason and one way to put it right; and pause and resume.
2. **The onboarding consent,** taken back on a sheet that says first what follows, and given again; **photos,** with a sheet before the only one that shows goes.
3. **The profile field by field** (`own.ts`): the answer, own words, and the switch that shows them; what is left before a last change; the consent for the two private fields, given and taken back.
4. **The preferences:** one "show me" set at a time, ages and distance.
5. **What the brand corrected in sign-up:** new lines, two of which are news now and no error, and a wider way back.
6. **The journey in a browser,** five cases more, and random walks that go over the new pages too.

Nothing is deployed or served to anyone, a photo reaches no real store, and no provider or HDE is called.

**Why it matters.** Here a member decides what others see of them, and whether they are seen at all. So the main questions are three (the brief's "Review plan"). **Can a choice be shown to others against the member's switch? Can the app say that a pause or a consent holds when it does not? Is a limit found only by a refusal?** Beside them: can a private answer, or whom they want to see by it, go out without its consent, or a consent go out without the person's own act?

**What came before.** The Dev Manager approved the brief with words (DM-130 to DM-143). Two things in it are the manager's own, and the Dev Manager has not read them: **D17** of the brief, and what the session's prompt marks "(this prompt)". Judge those as you judge the code. The pages of sign-up and the store beneath them have had several reviews; what AC2-C changes in them has had none. The manager verified AC2-C and found six points (M1 to M6), and Codex two more (M7 and M8). **Yours is the first reading by somebody who took no part in it.**

**The code head under review is `211109f12cff2eab390b6e8e0f157cbb14ce5bfe`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff e74d3769449fdcc54bcdfe4695d06cc82fca7f1e 211109f12cff2eab390b6e8e0f157cbb14ce5bfe`, its 37 non-Markdown paths, all in `apps/mobile`: `src/member/`, `src/account/context.tsx` and `screens.tsx`, `src/components/ui.tsx` and `vectors.tsx`, and `journey/browser.spec.ts`. The new modules are `own.ts`, `missing.ts` and `own-screens.tsx`: read them whole, and `press.ts`, `way.ts`, `change.ts`, `screens.tsx` and `parts.tsx` too.
- **What it relies on,** read where it relies on it: the rest of `src/member/`, above all `member.ts`, `held.ts`, `where.ts` and `show-me.ts`; `src/account/` `root.tsx`, `routes.ts` and `sessions.ts`; `journey/harness.ts` and `scan.ts`; in `services/api/glow_profiles/` `operations.py`, `requirements.py`, `recompute.py`, `change_limits.py`, `catalog.py`, `contract.py` and `media.py`; `services/api/glow_chat/reads.py`, `readable`; and the contract's schema.
- **The words and the drawings:** the brand's files in the attached private repository `amthorn78/glow-docs`, at `8dbd2aa`: `docs/brand/interface.md` 0.5, sections 4.2, 4.5, 4.6, 8 and 12 to 12.5; `docs/ephemeral/brand/GLOW-BRAND-copy-drafts-v1.4.md`, sections 5 and 9 to 11. A finding against them is a place where the app differs, or where a word is untrue. The pictures are not committed.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` and `AGENTS.md`, `docs/operations/local-development.md`, the brief's D17, and AC2-C's record, whole, with the manager's verification.
- **Out of scope:** the server's behaviour, but where a page misreads it; AC3's pages, which are not built; the real photo store (P11); a phone (P09.2); `fixture` mode, but for what the shared parts change in it; and **the concurrency run's waits for locks** (M11). If `storm.every_writer_at_once_and_no_deadlock` fails for you by a wait that met its time limit, say so in one line, with the count, and make no finding of it.

**Known already. Do not spend time on finding these; judge what follows from them** (the record's last section has each in full):
- **M1:** a paused member with a new consent text is told, before their only photo goes, that their profile stops showing. It is not showing.
- **M2:** after a lost answer at the words about oneself, own words or the distance, and a change elsewhere, one press more than needed.
- **M3:** on the page of the words, a name that was changed elsewhere is told as "Something here was changed".
- **M4:** two rules that no test in `npm test` holds: each consent looks at its tick once more in its save's own turn.
- **M5 and M6,** for the Dev Manager: where somebody opens whose first upload never arrived; and own words alone at a private field that was never answered.
- **M7:** own words typed at orientation and not saved can go out with relationship status, after the private consent was taken back from the page that came over them. The server refuses it, and the page does not say why. The stand-in takes it, so no test could meet it.
- **M8:** after an answer that Glow cannot do it now, the page says that nothing was removed, also where the reading after it shows that the private consent is taken back.
- **From before AC2-C:** the page that stops once too often at step 5 for the very same details from another phone (`alike`), and a date that is changed elsewhere between the last reading and the save's arrival, which no version protects.
- **On a phone nobody can choose a photo yet,** and the page says so.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Something shown against the member's switch:** an answer, own words or a photo that others see after the member turned it off, took it back or changed it, or that a save turned on again with something else.
- **A person who believes that they are hidden and are not,** or that they took a consent back and did not: after a refusal, a lost answer, a reading that failed, another phone's change, or a page that was left open.
- **A private answer, a set by it, or a consent, that goes out without the person's own act** beside the text that they saw: an old tick, a double press, a page that opens again, a repeat after no answer.
- **A second person on the same phone:** what the first one typed, ticked, opened or was told, in the memory behind the pages (`opened`, `home`, `sheet`, `doing`, `doubt`, `ticks`), and in a press that is still running.
- **Another phone of the same person,** or somebody who holds one: a newer choice that is written over and was never shown.
- **What leaves the memory:** a typed value in an address, a log, an error, an element's name that a test tool prints, or a CI artifact.

**The focus.** Give a verdict on each:
1. **Which page is open** (`pageBy`, `pageOf`, `openPage`, `closes`, `back`, `goHome`, `home`, `opened`; D3, D17). Somebody who finishes in this run, one who starts again, a paused member, one whose account is closed, one who is led to a step from their own page. Can anybody be stuck, lose their way back, or stand on a page that the server has closed?
2. **Who sees the profile** (`whereIs`, `ownPage`, `setVisibility`, `pressWithdraw`, `giveConsent`, `stillSo`, `untold`, `doubt`; D13; checks 4 and 6). For a pause, a resume and the consent taken back and given: what is said after each of the store's outcomes, with the readings after it working or failing, and with another phone that did the same or the opposite. Is each of the three states said only where Glow has said it?
3. **What others see of a field** (`pressField`, `pressKinds`, `chosenField`, `change.ts`; D12). Own words, the switch and the answer, each alone and together; one left as it was; a value that Glow no longer offers; the way back; `stale_version`. Is anything that the person did not touch ever sent otherwise than it is held?
4. **The two private fields and their consent** (`pressGivePrivate`, `pressWithdrawPrivate`, `whatWithdrawingRemoves`, `ticks`; D11, D12, D17; checks 3 and 8). Given by itself, taken back, a new text, a tick that is over, a page that comes first and leads on.
5. **Whom they see** (`pressSet`, `othersInTheWay`, `onlyEveryone`, `pressAges`, `pressDistance`; check 7). One set changed and three as held; `looking_for_follows`; a set in the way by each of its three reasons.
6. **The limits** (`changesLeft`; D10; check 2). The last change, none left, the next one's day by the server's date, the number unread, and what a refusal brings. Compare with `change_limits.py`.
7. **Photos** (`askToRemove`, `removes`, `whatRemovingDoes`, `addPhoto`; check 5). The only one that shows, two that are removed in turn, one that is gone elsewhere, a fifth, one that was not approved, one that did not finish.
8. **What is missing** (`whatIsMissing`). For each combination that the server can give: is every thing named, is its reason true, does its button put it right, and is what Glow works on never asked for?
9. **Sign-up as it changed** (Part 2): the news at step 5 and after the private page has gone, the wider way back (`followed`), a tick and its consent. Does anything that the earlier reviews closed open again?
10. **The store's changes** (`member.ts`, `change.ts`, `outcome.ts`). What is filled in when a command is made, against what the person saw; "saved" for what was held by then; `unavailable`.
11. **The words.** `WORDS` against the brand's files, by script; each new line of `OWN`: true in every case that shows it, plain, and in the same voice? Above all the sheets, which say what follows, and "You can read your conversations" (D17, point 5).
12. **The parts, for everybody** (`parts.tsx`, `ui.tsx`, `own-screens.tsx`; the standard's section 8). The focus, each sheet, what a screen reader hears, a state that only a colour or a mark shows, 320 points at 200%. Does `ui.tsx` change anything in `fixture` mode?
13. **The tests, the walks and the journey.** Can a test pass with the thing it names broken? Where else does the stand-in take what the server refuses, or answer otherwise (M7)? `walks.ts` changed several of its measures, one of them to a narrower one (`denied`, with `replaced`): does any of them hide a fault now? In the browser's run: can a case pass without having done what it says, can it fail by chance (OD-21), and can a value reach a log before the scan?
14. **Each earlier assertion that changed.** On the prompt's list: `closed.test.ts`, `newer.test.ts`, `orders.test.ts`, `copy.test.ts`, `said.test.ts`, `past.test.ts`, `stays.test.ts`, `press.test.ts` (`whoSees`; "stands once") and `journey/browser.spec.ts`. **Not on it:** `asks.test.ts` (three places), `open.test.ts`, `past.test.ts` (one), `failed.test.ts`, `unsettled.test.ts` (three) and `press.test.ts` (one). Is each only the old line or the old page, with the new one in the brief's, the prompt's or the drafts' words, and is none weaker?
15. **The guides and the record.** Is any sentence, comment or test name false, or stronger than the code? `apps/mobile/AGENTS.md` is governing text.

**The manager's questions, for you to judge:**
1. **M5:** D3 as it is written, the member's own page, or the code as it is, step 7? What does each do to such a person?
2. **M6:** should own words alone be taken at a private field that was never answered? What do others then see?
3. **`person.test.ts` changes the person during seven of the new presses.** The others have no row there. The manager tried sixteen presses at each request, and nothing crossed. Is a row missing that matters?
4. **AC3 shows other people, and its cards show what these pages set.** Is anything missing from what it can use, or easy to use wrongly?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (1,758 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles` (3), by the workflow's own lines.
- **The journey's two runs (33 and 21 cases) on a throwaway database of your own,** if one can run where you are: `docs/operations/local-development.md` has the commands. The browser's run and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so.
- **Random walks** (`src/member/walks.ts`), at least 2,000, of all three kinds, with seeds that no record names; and every order of five events at step 5 (`node src/member/orders.ts`, about two minutes). Read the trail of each fault that they meet.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the record's, across the parts; then probes of your own for focus 1 to 9. The stand-in, `memberWorld()` in `src/member/testing.ts`, drives the presses without a server.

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
git diff --quiet 211109f12cff2eab390b6e8e0f157cbb14ce5bfe HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 211109f12cff2eab390b6e8e0f157cbb14ce5bfe origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-29-ac2-c-own-page.md | grep -c -E '^#+ Exact-head review of AC2-C'   # must print 0
```

The three `echo` lines must print. And in your checkout of `glow-docs`, `git cat-file -e 8dbd2aa:docs/brand/interface.md` must succeed; fetch its `main` first if the commit is missing. If any check fails, stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`: D1 to D17, AC2-C's checks and "Review plan"; the session's prompt, `docs/ephemeral/2026-12-29-ac2-c-prompt.md`; the record, whole; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52649561051 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the threat model, and your answers to the manager's four questions;
- the focus, item by item, with your verdict; for the second, a table: each of the four presses by each outcome, with what the page then says and what Glow holds; for the fourteenth, each changed assertion with your verdict;
- the checks, walks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
