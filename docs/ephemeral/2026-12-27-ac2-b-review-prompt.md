# AC2-B exact-head review prompt

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 27 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, "Review plan"; [AC2-B's record](../testing/evidence/2026-12-27-ac2-b-way-in.md).
- **Where the result goes:** AC2-B's record, under "Exact-head review of AC2-B"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.73 (confidence 0.78); level probabilities low 0.00, medium 0.00, high 0.03, extra high 0.20, max 0.77. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.61, Opus 5.6 0.39, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.48). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.018, Fable 5.2 at extra high 0.121, Fable 5.2 at max 0.465, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.005, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.012, Opus 5.6 at extra high 0.077, Opus 5.6 at max 0.297, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.001, Opus 5.6 at max with ultracode 0.003, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-27T21:16:02Z. Nathan picks the cell. The figures of the text were counted before it was sent.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one reads the brand's files there.
- **It runs alone** (OD-29). Then: one correction, with M1 and what the review finds; its delta or full review; the Dev Manager's read; the merge.
- **Deletion condition:** prune after AC2-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-B,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-27-ac2-b-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** The app had a client for sign-up on Glow's real server, and no page that used it. AC2-B builds the pages, in development and test only, with made-up people:
1. **The two pages before an account,** the seven steps of sign-up, the page that waits while Glow checks, the one that says once that the profile is ready, and plain ones for what comes after.
2. **Which page is open** (`src/member/way.ts`): by the server's answer alone, with a short memory of what this person typed and passed over in this run.
3. **What each button does** (`src/member/press.ts`): what goes out, in which order, and what is said after each answer.
4. **Dates, times and ages as typed text** (`typed.ts`), and every line of the pages (`copy.ts`).
5. **A mending of the store, first** (DM-138): a change waits only for what it is made from, so that a date under 18 and a consent that is taken back always go out.
6. **The journey in a browser,** in CI, from the welcome to a ready profile on the real server.

Nothing is deployed or served to anyone, a photo reaches no real store, and no provider or HDE is called.

**Why it matters.** On these pages a person gives their birth date, time and place, their orientation and their relationship status. So the main questions are four. Can a birth detail go out that the person did not confirm, or that differs without their doing? Can anybody be stuck on a step? Can a private answer go out before its consent, or does a page make it look required? And does a word promise more than the server does?

**What came before.** The Dev Manager approved the brief with words (DM-130 to DM-138). The session's prompt adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. The store beneath the pages, `src/member/` without the new files, has had three reviews; what AC2-B changes in it has had none. A subagent of the session read the pages at `458d8d22`, and eleven points were taken; nobody but the session and the manager has read what came after. The manager verified it and found one more (M1). **Yours is the first reading by somebody who took no part in it.**

**The code head under review is `0a00732695001bbef8b1310faa1b0bee216070e8`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 80d711882cbb2d956eaf1b222817db077eb4e98a 0a00732695001bbef8b1310faa1b0bee216070e8`, its 25 non-Markdown paths, all in `apps/mobile`: `src/member/`, `src/account/`, `src/components/ui.tsx` and `vectors.tsx`, and `journey/browser.spec.ts`. Read each new module whole, and each changed one whole but for `ui.tsx`'s sample parts.
- **What it relies on,** read where it relies on it: the rest of `src/member/`, above all `held.ts`, `where.ts` and `show-me.ts`; `src/areas/names.ts`; `src/media/` `policy.ts`, `picker-core.ts`, `picker.ts` and `picker.web.ts`; `src/account/routes.ts`, `root.tsx` and `sessions.ts`; `journey/harness.ts` and `scan.ts`; in `services/api/glow_profiles/` `operations.py`, `requirements.py`, `recompute.py`, `change_limits.py`, `catalog.py`, `contract.py` and `media.py`; and the contract's schema.
- **The words and the drawings:** the brand's files in the attached private repository `amthorn78/glow-docs`, at `fa14795`: `docs/brand/interface.md` 0.4, sections 1 to 4.7, 6 and 8; `docs/ephemeral/brand/GLOW-BRAND-copy-drafts-v1.3.md`, sections 5, 7 and 9; `GLOW-BRAND-copy-pass-v1.0.md`, sections 3.1 to 3.4. Nathan approved the drawings and their words: a finding against them is a place where the app differs, or where a word is untrue. The pictures are not committed; the prototype notes there say how they are drawn, if you want them, with a made-up file in place of the engine's lines.
- **The Markdown, as claims about the code:** `apps/mobile/README.md` and `AGENTS.md`, `docs/operations/local-development.md`, and AC2-B's record, whole, with the manager's verification.
- **Out of scope:** the server's behaviour, but where a page misreads it; AC2-C's pages, which are not built; the real photo store (P11); a phone (P09.2); `fixture` mode, but for what the shared parts change in it; and **the concurrency run's waits for locks** (M11). If `storm.every_writer_at_once_and_no_deadlock` fails for you by a wait that met its time limit, say so in one line, with the count, and make no finding of it.

**Known already. Do not spend time on finding these; judge what follows from them:**
- **M1:** where a save took effect and the reading after it fails, the page says "Saved. Glow could not load what comes next. Try again." On six pages "Continue" then asks for nothing, says nothing and takes that line away. The other button, "Try again", works. It will be corrected after your review.
- **Three rules that no test holds** (the manager's verification names them): what was lost and is held at a birth date; step 5's form closed with a time typed before; and an area that has left the list.
- **A date that is changed elsewhere between the store's last reading and the save's arrival** still goes back: no version protects it, and only the server could close that. It is a stated limit of the store.
- **On a phone nobody can choose a photo yet,** so sign-up stops there, and the page says so.
- **The member's own page is a plain one,** and a photo is not shown back from the server.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **A birth detail that goes out unconfirmed or changed:** by the Enter key, a double press, a page that opens again, a sheet that stands while something else is read, a repeat after no answer, or text that is read as another date or time than the person meant.
- **A private answer, or the consent for it, that goes out without the person's own act** beside the text that they saw.
- **A second person on the same phone:** what the first one typed, chose, ticked, passed over or was told, on a page, in the memory behind it, in a press that is still running and in the picker's late answer.
- **A person under 18:** each way to go on after such a date, on these pages, with Android's back button, after a restart, with something unread, and with a second date.
- **What leaves the memory:** a typed value in an address, a log, an error, a crash report, an element's name or number that a test tool prints, the phone's own keyboard or fill-in service, and a CI artifact.
- **A person who is told something false** about who sees them, what is saved, what a change costs, or what Glow does with an answer.

**The focus.** Give a verdict on each:
1. **Which page is open** (`pageOf`, `serversPage`, `before`, `after`, `follow`). Walk a new person, one who comes back after each step, one whose step opens again later, and a member of a year. Can anybody be stuck, be moved off a page with something untold, go round in a circle, or stand on a page that the server has closed? Can `at` hold somebody back for good?
2. **One press** (`press`, `goOn`, `savedOn`, `STAYS_WITH`). What is said, on which page, and when is something that was not saved left unsaid? What does a press do whose person has gone, or that throws? For each button name what a second press does after each of the store's outcomes.
3. **The birth details** (`pressBirth`, `saveBirth`, `chosenBirth`, `whatItTakes`, `aboutTheDate`; D10; checks 3 and 6). Is what goes out exactly what the sheet showed, in every order of events? Is each sentence about corrections right for each state of the details, with none, one and more left, and with the number unread? Compare with `change_limits.py`.
4. **The birth date** (`giveDate`, `enterAgain`; D9; check 5): at step 1 and at "Change the date"; a date under 18, a future one, one with no correction left, one whose answer is lost, and one changed elsewhere.
5. **What was typed, as it is read** (`typed.ts`). Every form, the ones that two readers would read differently, odd spaces and digits, the end of a year, a leap day, the server's day against the phone's. Is what goes out always what the line said?
6. **The private questions and both consents** (D12; check 9). The box, a changed text, "Skip this page", "Continue" with nothing chosen, an answer left open again, a tick beside an answer that is held. Can the free first choice be used without the person's doing? Does a page make an answer look required?
7. **Step 4** (D11, D12). Everyone, a narrower choice, a switch that goes off while the page is open, a retired gender, another set in the way, ages. Is anything ever saved as everyone, or as something narrower, that the person did not see?
8. **The store's changes** (`member.ts`, `change.ts`). `without`, for each of the thirteen kinds against the server's own checks: is anything now sent that should have waited? `#each`: what it compares, and what of a change made elsewhere it can still write over. `note` and `follow`: can a memory of one person reach the next?
9. **The words** (`copy.ts` in both folders, and those in the pages). `WORDS` against the brand's files, by script. Each line of `OWN`: is it true in every case that shows it, plain, and in the same voice? Each outcome of `outcome.ts` on each page that can meet it. No page names a provider, a score or one of the ten categories.
10. **The area and the photo** (D6, D8). The search, the list that is cut at 100, an area that is no longer offered; one photo at a time, `instead`, a new name for each choice, a photo that arrives after the person has gone, and each state of a photo.
11. **While Glow checks, and after** (D3, D11, D13). Who sees the profile, by `where.shown` alone; a paused member; "once"; Glow that cannot be reached; when the page's questions begin and end.
12. **Before an account, and the frame.** When the two pages come and when they do not; an unfinished sign-out and a sign-in that could not be kept, each said where it holds; "Sign out" on every page and while something runs; Android's back button on each page; an app that starts in the background.
13. **The parts, for everybody** (`parts.tsx`, `ui.tsx`; the standard's section 8, A-1 to A-10). The focus, the sheet, what a screen reader hears and in which order, a state that only a colour or a mark shows, 320 points at 200%. Does `ui.tsx` change anything in `fixture` mode?
14. **The tests and the journey.** Is any earlier test changed beyond what the prompt names, or weaker? Can one pass with the thing it names broken? Where does the stand-in answer otherwise than the server? In the browser's run: can a value reach a log before the scan, can the ledger miss a kind, can a case pass without having done what it says, and can one fail by chance with nothing wrong (OD-21)?
15. **The guides and the record.** Is any sentence, comment or test name false, or stronger than the code? `apps/mobile/AGENTS.md` is governing text.

**The manager's questions, for you to judge:**
1. **M1's correction.** The manager would have the same button ask again, by `askNow`, whenever `where` is null, and then go on or say why not. Is that enough? Which other press does nothing and says nothing?
2. **Details that gave no chart because Glow could not work it out (`unavailable`) can be sent again unchanged,** as the server takes them. D10 says of all details with no chart that the same ones change nothing. Does the page say the right thing for each of the four states?
3. **The page that says once that the profile is ready** also comes where the first upload was asked for in an earlier run. Is the rule in `follow` and `neverReady` right in every other case?
4. **AC2-C builds the member's own page on this.** Is anything missing from what it can use, or easy to use wrongly?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (1,153 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles`, by the workflow's own lines.
- **The journey's two runs (33 and 15 cases) on a throwaway database of your own,** if one can run where you are: `docs/operations/local-development.md` has the commands. The browser's run and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the record's, across the parts; then probes of your own for focus 1 to 8. The stand-in, `memberWorld()` in `src/member/testing.ts`, drives the presses without a server. The manager drove the exported pages in Chromium with it too.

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
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean in both.
- **`amthorn78/glow-docs` is private and this repository is public.** Your report names its files and sections. It quotes from it only words that the app already shows.
- **Network:** PyPI and `registry.npmjs.org`, for locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image; what `scripts/bootstrap-toolchain.sh` downloads; `fonts.googleapis.com` and `fonts.gstatic.com`, only to draw the brand's pictures; GitHub, read only.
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
git diff --quiet 0a00732695001bbef8b1310faa1b0bee216070e8 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 0a00732695001bbef8b1310faa1b0bee216070e8 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-b-way-in.md | grep -c -E '^#+ Exact-head review of AC2-B'   # must print 0
```

The three `echo` lines must print. And in your checkout of `glow-docs`, `git cat-file -e fa14795:docs/brand/interface.md` must succeed; fetch its `main` first if the commit is missing. If any check fails, stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`: D1 to D16, AC2-B's checks and "Review plan"; DM-138's report (`docs/continuity/dev-manager/reviews/2026-12-27-dm-138-date-and-limits.md`); the session's prompt, `docs/ephemeral/2026-12-27-ac2-b-prompt.md`; the record, whole; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52164070161 (the code head), `main`'s 52140991506 beside it, and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the threat model, and your answers to the manager's four questions;
- the focus, item by item, with your verdict; for the first, a table of the pages: when each opens, how it is left, and what holds a person there;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
