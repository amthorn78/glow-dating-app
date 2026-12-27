# AC2-A C1 exact-head review prompt — the correction, by somebody new

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 2, 27 December 2026.** Revision 1 (`c7f4f05`) was given to nobody: two of its sentences were wrong (AM18-35).
- **What it reviews:** AC2-A's correction C1, code head `fd03ea1a`, in pull request 79; [the record](../testing/evidence/2026-12-27-ac2-a-client.md), "C1" and "Manager verification of C1".
- **Where the result goes:** that record, a new section "Exact-head review of C1"; the report Nathan relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.87 (confidence 0.86); level probabilities low 0.00, medium 0.00, high 0.14, extra high 0.83, max 0.03. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.10, Opus 5.6 0.90, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.87). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.014, Fable 5.2 at extra high 0.082, Fable 5.2 at max 0.003, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.125, Opus 5.6 at extra high 0.740, Opus 5.6 at max 0.027, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.007, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-27T13:19:42Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs. The prompt authorizes no stored credential and no live provider action.
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses, and it is a new session: neither the first review's nor C1's (DM-136, BW1). `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it and writes nothing there.
- **It runs alone** (OD-29). Then, in order: the dispositions; a correction, if one is needed; the Dev Manager's read of C1's difference (BW7); the merge.
- **Deletion condition:** prune after AC2-A's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC2-A C1,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-27-ac2-a-c1-review-prompt.md`, revision 2, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**You have to be somebody new.** If this session built any of AC2-A or C1, or has reviewed AC2-A before, stop and say so.

**What it is.** AC2-A gives the app its client from sign-up to a profile that shows: 15 reads and 13 commands, a store in memory for what a member said, the step that they are at, and a way in for a photo. It builds no screen. A first exact-head review asked for changes, with three blocking findings. **C1 is the correction,** and takes 23 of its findings:
- **P1:** a change that one person asked for could reach the account of the next one who signs in on the phone;
- **F1:** a change that is sent again could be called saved while something else was held;
- **F4:** after a change whose answer was lost, the app went on saying that others see the profile, or that they do not, when it was no longer so.

Nothing is deployed or served to anyone, a photo reaches no real store, and no provider or HDE is called.

**Why it matters.** This store will hold a member's birth date, time and place, their orientation and their relationship status. The first review found three blocking faults after the manager had seen one small one, and the Dev Manager then found that F4 reached further than the review had said. So read C1 as new code, and not as a list of points that are closed.

**What came before.** The Dev Manager settled C1's forms (DM-136, BW1 to BW8). The session that built it had a subagent read the store, and put six of its eight points right, five of them in the last code commit. **Nobody but that session, and the manager, has read that commit.** The manager verified C1 with probes for twelve of the thirteen kinds of command, on the stand-in alone; the record says what was tried and what was not.

**The code head under review is `fd03ea1a2a1a98814ce9047d05e841b6e03e8de5`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **C1, in full:** `git diff f01efd0aef6c6c887de2a4b4fd64c11b351d063a fd03ea1a2a1a98814ce9047d05e841b6e03e8de5`, its 24 non-Markdown paths.
- **Whole, as they stand at the head,** since C1 changed what they rest on: every file of `apps/mobile/src/member/`; `src/account/` `sessions.ts`, `account.ts` and `client.ts`; `src/api/` `glow-api.ts`, `transport.ts` and `upload.ts`; `journey/member.test.ts` and `phone.ts`; and the job `app-journey` in `.github/workflows/foundation.yml`.
- **What it relies on,** read where it relies on it: `services/api/glow_profiles/`, above all `operations.py`, `media.py`, `requirements.py`, `recompute.py`, `change_limits.py`, `idempotency.py` and `tx.py`; `glow_server/answers.py`; `glow_discovery/predicates.py` for the consent; and the contract's schema.
- **The Markdown, as claims about the code:** `apps/mobile/README.md`; the CI policy's paragraph on App journey checks; and AC2-A's record, its sections "C1" and "Manager verification of C1", and the sentences above them that C1 corrected.
- **Out of scope:** the areas, the photo's door in `composed-serve` and the rest of AC2-A that C1 did not touch, which the first review read; the server's behaviour, but where the client misreads it; the screens; the real photo store (P11); a phone (P09.2); and **the concurrency run's waits for locks** (M11). If `storm.every_writer_at_once_and_no_deadlock` fails for you by a wait that met its time limit, say so in one line, with the count, and make no finding of it.

**Known already. Do not spend time on finding these; judge what follows from them:**
- **The waiting page can stop asking after a short loss of connection:** after two token refreshes with no answer, AC1's rule sends no third one by itself, and D3 says every 30 seconds. See the manager's question 1.
- **`long` can be on for a waiting page that has just opened,** if the page before it closes only afterwards.
- **A birth date that was corrected on another phone** goes back with the next birth detail that is saved on one that still holds the old date.
- **An outcome after no answer can take up to 70 seconds.**
- **F15, P5 and P8's second part were not taken,** by DM-136. **A sign-out does not stop an upload that has begun,** and a live grant works for whoever holds its reference.
- **The pull request's run 52104418060 failed** on `f01efd0a`, before C1: a case of the journey met F6 on the real server. The record has the diagnosis.

**The threat model.** Write it in your report, short, for the code as it now stands. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does. The first review gave the first and the last "fails", and the second, the third and the fourth "partial" or "limited":
- **A second person on the same phone** while a request, a queue of changes, an upload or a reading of the first one's is on its way; and after a sign-out, a session that the server ended, and a sign-in without a sign-out before it.
- **A command** sent twice, late, after a restart, or by the app itself; and one whose answer is lost, changed or held back.
- **An answer** that belongs to another account, thing, version or moment, or that is well formed and wrong.
- **What a log, an address, an error, storage or a CI artifact holds** of a member's.
- **A photo** that is removed, replaced, sent twice or called what it is not.
- **A person who is told that they are hidden, or shown, when it is not so.**

**The focus.** Give a verdict on each:
1. **Whose request it is** (`Sessions.#open`, `#send`; `Member.meet`, `#inTurn`, `#send`, `#saving`, `#each`, `#photo`). Follow the person from each public method to each request and each `#show`. Is there any place left that asks again who is there, sends without naming them, or goes on after a listener was told? What of a caller that leaves the person out (`ask`'s default)?
2. **After an answer that does not tell** (`#ask`, `#untold`; DM-136's BW2). For each of the eight kinds whose `moves` name `completion`: is `unsaid` said before anything else can be shown, does only a reading made after that end it, and is that reading right? Can a reading that began before the change end it? What does the app say if that reading fails, or if the person asks for something else meanwhile?
3. **What a repeat is** (`stands`, `textOf`, `slotOf`, `rule.old`). Look for a change that takes effect twice, one that is called saved and is not held, one that is called changed and was saved, and an older value that goes back.
4. **What an answer shows to be old** (`FINDINGS` in `held.ts`). Against the server's own rules: does each finding hold in both directions, for every state of a photo and a chart? Can one fire for ever, for nothing, or against what the command itself answered? Can the second reading leave less than the first had?
5. **The step** (`where.ts`), walked again for a new person and a member of a year, one and two missing things at a time, with a paused one, and with answers from two moments. Can anybody be stuck, be sent to the wrong page or meet one that says something untrue?
6. **When it asks by itself** (`#unasked`, `#first`, `front`, `#next`). Is anything asked while nobody looks, or never asked again?
7. **Photos** (`#photo`, `#photoState`, `instead`). DM-136's table in BW3, each case. Can a photo that arrived be removed, a place be used up for nothing, or a picture stay or go wrongly? Two photos at once, the same one pressed twice, and one given for another.
8. **A refusal's status and code** (`glow-api.ts`): against every answer that `glow_server` can give, its middleware's and a proxy's among them. Does a true answer become a fault?
9. **The pages that save several things:** F3 with its consent, and F13. Is anything saved that was not asked for, or left out and called saved?
10. **The tests.** Is any earlier assertion weaker? One changed that C1's prompt did not list by itself: in the test on `idempotency_conflict`, the removal whose answer is about another photo. Is its new value right by D3? Where does the stand-in answer otherwise than the server, its new rule for a birth date among them? Could a case fail by chance with nothing wrong (OD-21), or pass with the fault there?
11. **The job** (F12): do its two patterns meet what Node's runner and Playwright really print, in CI's own form, and does the step still show or withhold what it should, in each order of failures? F9's five tries, F10's one exception, F11's two, P6's forms.
12. **What the session decided by itself:** thirteen points in the record. For each: is it right, is it needed, and does it contradict the brief or DM-136?
13. **The words.** Is any sentence in the guides, a comment, a test's name or the record false, or stronger than the code? The manager's verification is a claim like the others.

**The manager's questions, for you to judge:**
1. **The waiting page and AC1's rule.** The manager would leave the code, since a third refresh by itself could end the session, and have D3 say so: the page of AC2-B then shows that Glow cannot be reached and offers to ask again. Is that enough, or can a person be left on that page with nothing that tells them?
2. **A birth detail asked for again** is a new command if the date that the person left alone has changed since (the session's fifth decision). D5 says the same command; D10 says that the app makes no difference of its own. Is D10 the right one to win, in every case that you can make?
3. **A finding is read again once.** Can that double the load, or the time that a person waits, in an ordinary case?
4. **AC2-B builds its pages on this.** What would you tell its session that the README does not?

**Re-run, at least,** in a scratch copy of the code head, installed from its locks (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- `npm run check` (1,031 unit tests); `node --test journey/scan.test.ts` (5); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles`, by the workflow's own lines; and the proof's offline tests (539; they need `GLOW_ENV=test`), Ruff and mypy.
- **The journey without a browser (33 cases), on a throwaway database of your own,** if one can run where you are, three times: `docs/operations/local-development.md` has the commands. If one fails, keep its output and say which case and why: do not only run it again. The browser's run (9) and the rendered suite (116) are informational if your browser is not the pinned one. If no database can run, CI's run stands, and you say so.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the record's, across P1, F1, F2, F4, F5, F6, F7, F8 and P7; then probes of your own for focus 1 to 4 and 7. Two of them on the real server, if you have one: a lost answer, and a second person.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see, a private value in a log, an address or storage, or an upload that a grant does not allow;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, and whether C1 brought it or it was there before.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 18. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. **The same holds for `amthorn78/glow-docs`: write, commit and push nothing there.** It is private and this repository is public, so quote nothing from it. You need nothing of it. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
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
git merge-base --all origin/main HEAD                 # one line: 112ca7b96ed9476b74be46b8e89e02b40383b3e1
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet fd03ea1a2a1a98814ce9047d05e841b6e03e8de5 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet fd03ea1a2a1a98814ce9047d05e841b6e03e8de5 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-a-client.md | grep -c -E '^#+ Exact-head review of C1'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; the brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`: D3 to D5, D8 and D10 to D13, and AC2-A's checks; DM-136's report, `docs/continuity/dev-manager/reviews/2026-12-27-dm-136-ac2-a-review-and-c1.md`, sections 1 and 2; C1's prompt, `docs/ephemeral/2026-12-27-ac2-a-c1-prompt.md`; the record, `docs/testing/evidence/2026-12-27-ac2-a-client.md`, from "Exact-head review of AC2-A" to its end; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52111755615 (the code head), 52104418060 (the failure on `f01efd0a`), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 79: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report, as text in the chat, the part for the manager alone included,** also if a later notice makes you write again. If it is too long for one message, send numbered parts, and stop after each until Nathan says "next". It is not saved in any repository.
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- each of the first review's findings that C1 took, F1 to F14, M1, M2, P1 to P4 and P6 to P8, in one table: closed or not, and what shows it;
- every finding of your own: severity (blocking, should fix, nit), file and line, evidence, correction class if any, and whether C1 brought it;
- the threat model, and your answers to the manager's four questions;
- the focus, item by item, with your verdict; for the second, a table of the eight kinds;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
