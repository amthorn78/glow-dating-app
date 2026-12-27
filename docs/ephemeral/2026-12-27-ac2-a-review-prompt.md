# AC2-A exact-head review prompt

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 27 December 2026.**
- **Durable brief:** [AC2](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, "Review plan"; [AC2-A's record](../testing/evidence/2026-12-27-ac2-a-client.md).
- **Where the result goes:** AC2-A's record, under "Exact-head review of AC2-A"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.77 (confidence 0.82); level probabilities low 0.00, medium 0.00, high 0.03, extra high 0.16, max 0.81. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.77, Opus 5.6 0.23, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.69). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.023, Fable 5.2 at extra high 0.122, Fable 5.2 at max 0.617, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.006, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.007, Opus 5.6 at extra high 0.036, Opus 5.6 at max 0.184, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.002, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-27T10:10:47Z. Nathan picks the cell. The figures of the text were counted before it was sent.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one reads nothing of it.
- **It runs alone** (OD-29). Then: the Dev Manager's read, with the paused member's place and the correction's scope; the correction, with M1 and M2; its delta review; the merge.
- **Deletion condition:** prune after AC2-A's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-A,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-27-ac2-a-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** The app could sign a person in on Glow's real server, and then had nothing more to say to it. AC2-A builds the rest of its client, in development and test only, with made-up people:
1. **Every request from sign-up to a profile that shows:** 15 reads and 13 commands, each command with a key of its own and a named outcome for every answer.
2. **What the app remembers of a member,** in memory alone, and the step that they are at, worked out from what the server holds.
3. **The list of 925 home areas,** generated from the server's file, with a search.
4. **A way in for a photo:** the app's upload by one grant, and its other end in the proof's `composed-serve`, a stand-in for the real store.
5. **A run in CI** that takes two made-up members the whole way on the real server, without a browser, and a scan for what they said.

**It builds no screen.** AC2-B and AC2-C build the pages on it. Nothing is deployed or served to anyone, a photo reaches no real store, and no provider or HDE is called.

**Why it matters.** This store will hold a member's birth date, time and place, their orientation and their relationship status. So the main questions are: can anything of one person reach another; can the app say "saved" when it was not, or do a thing twice; and can a person be sent to the wrong place, or be told that they are shown or hidden when it is not so?

**What came before.** The Dev Manager approved the brief with words (DM-130, DM-131, DM-135). The session's prompt adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. The session had a subagent read its store, and put six faults right. The manager verified it and found one more (M1). **Yours is the first reading by somebody who took no part in it.**

**The code head under review is `a92566862c21889a139e8315631fbed0a56bce11`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 112ca7b96ed9476b74be46b8e89e02b40383b3e1 a92566862c21889a139e8315631fbed0a56bce11`, its 41 non-Markdown paths: in `apps/mobile`, the new `src/member/` and `src/areas/`, `src/api/`, `src/account/`, `journey/`, `scripts/area-list.mjs` with its test, and `package.json`; in the proof, `composed_serve.py` and two test files; and `.github/workflows/foundation.yml`. Read each changed module whole. `src/areas/list.ts` is generated: compare it by script.
- **What it relies on,** read where it relies on it: `services/api/glow_profiles/`, above all `operations.py`, `media.py`, `requirements.py`, `recompute.py`, `change_limits.py`, `contract.py`, `idempotency.py` and `views.py`; `glow_domain/profile_settings.py` for the catalog's version; `glow_discovery/predicates.py` for the consent; the contract's schema; and `src/media/policy.ts` and the pickers.
- **The Markdown, as claims about the code:** `apps/mobile/README.md`, `docs/operations/local-development.md`, the CI policy's paragraph on App journey checks, the proof's README, and AC2-A's record, whole, with the manager's verification.
- **Out of scope:** the server's behaviour, but where the client misreads it; the screens and their words; the real photo store and its credential (P11); a phone (P09.2); `composed-serve`'s other parts; and **the concurrency run's waits for locks** (M11). If `storm.every_writer_at_once_and_no_deadlock` fails for you by a wait that met its time limit, say so in one line, with the count, and make no finding of it. Any other failure of that case is a finding.

**Known already. Do not spend time on finding these; judge what follows from them:**
- **M1:** after a refusal because of a new consent text, the store reads the consents again and not the catalog, so it goes on holding the old text. It will be corrected after your review.
- **M2:** the scan does not look for what a member picks from a list, such as an orientation. The CI policy says so now; the workflow's comment does not yet.
- **A sign-out does not stop an upload that has begun,** and **a live grant works for whoever holds its reference.** Both are stated limits.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **A second person on the same phone** while a request, a queue of changes, an upload or a reading of the first one's is on its way; and after a sign-out, a session that the server ended, and a sign-in without a sign-out before it.
- **A command** sent twice, late, after a restart, or by the app itself after `stale_version`; and one whose answer is lost, changed or held back.
- **An answer** that belongs to another account, thing or version, or that is well formed and wrong.
- **What a log, an address, an error, a crash report or a CI artifact holds** of a birth detail, an orientation, a name, a text or a grant's reference.
- **The photo's way in,** for somebody who guesses, reuses, races or steals a grant, sends too much, too slowly or half, or writes over a photo that was taken.
- **A person who is told that they are hidden, or shown, when it is not so.**

**The focus.** Give a verdict on each:
1. **Whose answers they are** (`member.ts`, `sessions.ts`, `client.ts`). Trace each way that the open session changes. Is the store emptied before anything is stored or sent, on every one? After each wait, is the person compared again before anything is shown, sent or returned? What of the first person's could still be sent, shown or held?
2. **One thing at a time** (`#inTurn`, `#last`, `#adding`). Can the chain stop for good, let a reading cross a command, or run work for the wrong person? What does a request that waits for its whole time limit do to what stands behind it?
3. **A repeat.** When is a change "the same command", and when not? Look for a way to take effect twice, to be called `saved` when something else is held, or to be called `changed` when it was saved. `stands` in `change.ts` decides it: compare each case with what the server answers.
4. **Each command's rule** (`ruleFor`). For each of the 13, compare what it needs, the version that it carries, what it moves and what the person saw, with what the server's own writer checks and moves. Is anything held afterwards that the command has changed, or resent although the person would have wanted to know?
5. **D5's table** (`#saving`, `#refused`, `outcome.ts`). Each row against the brief and against the server's refusals. Can an answer be taken for another, or a reason be named that is not the one?
6. **The step** (`where.ts`). Walk a new person and a member of a year through each thing that can be missing, one and two at a time, by D3's words and D11's. Can anybody be stuck, be sent back through sign-up, or meet a page that says something untrue? Is `shown` right in every case, a new consent text, a pause and a restriction included?
7. **The "show me" sets** (`show-me.ts`, `saveWhomToMeet`). Against the server's own rule (`set_preferences`, `show_me_refusal`): does it name every set that would be refused, and none that would be taken? Can the set for "looking for" ever become the member's own without their choice?
8. **Birth details and consents.** Is either ever sent without the person's own request, or with something that they did not change made different? Is a text ever accepted whose version was not the one shown?
9. **When it asks.** At a start, a sign-in, a return to the front and on the waiting page: no more than the brief says, nothing while the app is away, and nothing without a listener.
10. **Photos** (`#photo`, `upload.ts`, `Transport.put`, `PhotoDoor`, `take_photo`). The bytes checked before the grant; what each failure leaves behind, in the store and at the server; two photos at once; and the door's turn, its limits, and what it does to a photo that was taken already.
11. **The areas.** The generated list against the server's file; the shown names; and the search, with accents, two states, a part of a word, and nothing that fits.
12. **The CI job.** Read every changed step and what it really ran, from the log. Can a value of the run reach a log before the scan? Can the job pass with a member's run that did not run, or with a ledger that misses a kind? Does a failure name its place?
13. **The tests.** Is any earlier test changed beyond what the prompt names, or weaker? `overlap.test.ts` lets through two things that it did not before: is each right? Where does the stand-in `PlayGlow` answer otherwise than the real server? Could one fail by chance with nothing wrong (OD-21): the 60 seconds of a grant, the 30 seconds that a case waits for the worker, 20 sign-ups a minute, the made-up values against the job's own output?
14. **Check 10:** the order in `wake`, the load that throws, and the two comments.
15. **The words.** Is any sentence in the guides, a comment, a test's name or the record false, or stronger than the code? The CI policy is governing text.

**The manager's questions, for you to judge:**
1. **M1's correction** is the catalog, read again with the consents after `forbidden`. Is that enough? A saved change can also find that the onboarding consent has lapsed: `completion` then says so, and the text that the store holds is still the old one.
2. **A paused member** who corrects their birth time opens at the waiting page, by the brief's words, and that page says that the profile then shows by itself. The manager would open their own page instead, with one condition in `where.ts`. The Dev Manager decides it. What would that change break, if anything?
3. **`raw` in `member.test.ts`** takes a connection that was cut for a refusal, since the door may close before it has read the body. Can that hide something that matters?
4. **AC2-B builds seven steps and a waiting page on this.** Is anything missing from what it can call, or easy to use wrongly?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (919 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles`, by the workflow's own lines; and the proof's offline tests (538), Ruff and mypy.
- **The journey without a browser (31 cases), on a throwaway database of your own,** if one can run where you are, twice: `docs/operations/local-development.md` has the commands. The browser's run (9) and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the record's, across the store, the commands, the step, the photo and the scan; then probes of your own for focus 1 to 6 and 10.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see, a private value in a log, an address or storage, or an upload that a grant does not allow;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 18. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI and `registry.npmjs.org`, for locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image; what `scripts/bootstrap-toolchain.sh` downloads; GitHub, read only.
- **Local database runs** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL, from the image the workflow pins or a local binary, on loopback or a Unix socket, with generated values, and removed afterwards. Migrations reach it only through the commands of the guide and the workflow.
- **Never:** dump the environment, or print a credential, password, token, code, key or grant reference, a generated one included; call a provider or HDE; connect to any other database, HDE or Railway; or run `playwright install`, `eas`, a native build or a package install script.
- `amthorn78/glow-docs` is private and this repository is public: quote nothing from it. You need nothing of it.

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
git merge-base --all origin/main HEAD                 # one line: 112ca7b96ed9476b74be46b8e89e02b40383b3e1
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet a92566862c21889a139e8315631fbed0a56bce11 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet a92566862c21889a139e8315631fbed0a56bce11 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-a-client.md | grep -c -E '^#+ Exact-head review of AC2-A'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`: D1 to D13, D16, AC2-A's checks and "Review plan"; sections 2 and 3 of DM-135's report (`docs/continuity/dev-manager/reviews/2026-12-27-dm-135-m10-pre-merge-and-ac2-brief.md`); the session's prompt, `docs/ephemeral/2026-12-27-ac2-a-prompt.md`; the record, whole; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52090088498 (the code head), `main`'s 52064451949 beside it, and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model, and your answers to the manager's four questions;
- the focus, item by item, with your verdict; for the fourth, a table of the 13 commands;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
