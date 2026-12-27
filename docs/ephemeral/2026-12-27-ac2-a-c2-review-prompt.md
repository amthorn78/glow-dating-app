# AC2-A C2 delta review prompt — the small correction, by somebody new

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 27 December 2026.**
- **What it reviews:** AC2-A's correction C2, code head `68735600`, in pull request 79; [the record](../testing/evidence/2026-12-27-ac2-a-client.md), "C2" and "Manager verification of C2".
- **Where the result goes:** that record, a new section "Delta review of C2"; the report Nathan relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.93 (confidence 0.93); level probabilities low 0.00, medium 0.00, high 0.07, extra high 0.92, max 0.01. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.001, Fable 5.2 at extra high 0.009, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.069, Opus 5.6 at extra high 0.902, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.009, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-27T15:58:54Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs, and none after it if it approves with nothing that blocks and nothing to fix (DM-137, BX6). The prompt authorizes no stored credential and no live provider action.
- **Why a delta review:** C2 has 56 lines outside tests and Markdown, 36 added and 20 taken out, of the 60 that the [manager workflow](../planning/manager-workflow.md) allows (step 6).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses, and it is a new session: none that built or reviewed a part of AC2-A. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it and writes nothing there.
- **It runs alone** (OD-29). Then, in order: the dispositions; the merge of pull request 79; AC2-B's prompt.
- **Deletion condition:** prune after pull request 79 merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **delta review of AC2-A C2,** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-27-ac2-a-c2-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**You have to be somebody new.** If this session built any of AC2-A, C1 or C2, or has reviewed any of them before, stop and say so.

**What it is.** AC2-A gives the app its client from sign-up to a profile that shows: a store in memory for what a member said, the commands that save it, and the step that they are at. It builds no screen. Two exact-head reviews have read it, the second one after its large correction C1. That one found nothing that blocks, and one thing to fix, R1. **C2 corrects R1 and a few small points:**
1. **R1, the birth date.** No version protects it, and a save of the birth time or place carries the date along. So a date that had been corrected elsewhere, or by a save whose answer was lost, could go back to the old one, and take the member's one correction. Now the store reads the age state right before such a save, and sends nothing if the date is another one than the page showed.
2. **BX4, the number of corrections left.** After a lost answer the app went on saying that one is left when none was.
3. **R2.** Completion and the onboarding consent could be of two moments, and only one direction was read again.
4. **A.** A sign-out exactly after the server's yes at a start left "signed in" on the screen, with no session.
5. **B, R5, R6, R7:** comments, the README, two missing tests, and the stand-in's count of corrections.

Nothing is deployed or served to anyone, and no provider or HDE is called.

**Why it matters.** This is the last review before pull request 79 merges. The Dev Manager settled C2's form and gave the terms (DM-137, BX3 to BX6): **if you approve with nothing that blocks and nothing to fix, the pull request merges with no further read of theirs.** So name everything that you would fix, however small, with its severity. Nobody but the session that built it, and the manager, has read this code.

**The code head under review is `68735600693edffbd252cc186106afad804373f4`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **C2, in full:** `git diff cd2aafd9dca247254d0d529c111d21330294c56e 68735600693edffbd252cc186106afad804373f4`: 12 non-Markdown paths, and `apps/mobile/README.md`.
- **Each file that it touches, whole, as it stands at the head,** and not the difference alone: in `apps/mobile/src/member/` `member.ts`, `change.ts`, `held.ts`, `outcome.ts` and `testing.ts`, with the tests `date`, `moments` and `unsure`; in `src/account/` `account.ts`, `sessions.ts`, `account.test.ts` and `overlap.test.ts`.
- **What it relies on,** read where it relies on it: in `services/api/glow_profiles/` `change_limits.py` (`ON_THE_DATE_HELD`, `birth_save`, `corrections_left`), and `operations.py` where it saves the date, the details and the consent; `requirements.py`; `idempotency.py`; and `src/member/where.ts`.
- **The Markdown, as claims about the code:** the README's changed rows and points, and AC2-A's record, its sections "C2" and "Manager verification of C2".
- **Out of scope:** what C2 did not touch, which two reviews have read; the server's behaviour, but where the client misreads it; the screens; the photo store (P11); a phone (P09.2); and the concurrency run's waits for locks (M11).

**Known already. Do not spend time on finding these; judge what follows from them:**
- **A date that is changed elsewhere between that reading and the save's arrival** still goes back. Only the server could close it.
- **Such a save is one request longer,** and with no answer its outcome can come up to 35 seconds later.
- **Where the change limits were never read and cannot be,** a save of the date or the details ends as `unread`, and nothing is sent.
- **A second press of the same save while the first still runs** gets the first one's outcome, also if the page has shown the new date meanwhile.
- **The stand-in differs from the server in two things:** a date under 18 with a correction counted; and the same date again at the age check moves no version there.
- **Point B stays in the code** (DM-137, BX7): the comments name it, and `SEED=41 ONLY=218` shows it.
- **Four reversals of the manager's that no test catches;** the record's "Manager verification of C2" lists them. Is one of them more than a missing test?

**The focus.** Give a verdict on each, and say what shows it:
1. **The date before the save** (`#send`, `#saving`). Try each case of the record's table again, and each of DM-137's four details: the date is compared with the one held at the press; a reading that fails leaves `unknown` where the same save went out before; the details, the limits and completion are read with another date; and the date that the page showed, given again, counts as left alone. **Then make cases of your own:** two and three presses in a row, of the same and of different details; a date at the age check, or among the details, on its way at the press; a second phone that moves the date twice, or away and back; a pass that went elsewhere; the worker between two answers; an answer lost at each point, and the readings after it too. Is there any order in which an old date goes back, a correction is taken for nothing, a save is called saved that is not held, or one is called not saved that is?
2. **What a repeat is now** (`alone`, `unsure`, `rule.old`). Which command is sent again with the same bytes, which is made anew, and which is dropped? Can `unsure` be lost, or stay on a command that it is not true of?
3. **The number of corrections** (`needs` in `change.ts`). Is it the server's after every outcome of the two kinds? Can the new need stop somebody who could save before, a new person at their first step among them?
4. **The consent's finding** (`held.ts`), in both directions and each order, with a new text, and with the other findings in the same reading. Can it fire against what the command itself answered, or leave less than was held?
5. **The start and the sign-out** (`#check`). Is each of its two conditions right and needed? Is there a way in which a good answer is now dropped, and the person stays on "opening"?
6. **A second person.** Each new wait in `#saving` is a place where somebody else can sign in. Does anything of the first reach the second, by a request, an answer, an outcome or a `#show`?
7. **The six things that the session decided by itself** (the record). For each: is it right, and is it held by DM-137's words, or is it "something else that a person would notice"? One of the second kind goes to the Dev Manager before the merge, so say so plainly.
8. **The tests and the words.** Is any earlier assertion weaker? The session names three that moved, by the prompt. Is `ON_THE_DATE_HELD` in `testing.ts` the server's table, and does the stand-in use it as the server does? Could a case fail by chance with nothing wrong (OD-21), or pass with the fault there? Is any sentence in a comment, a test's name, the README or the record false, or stronger than the code?

**Re-run, at least,** in a scratch copy of the code head, installed from its lock (`npm ci --ignore-scripts`), under `env -i`, on Node 24.19.0:
- `npm run check` in `apps/mobile` (1,067 unit tests), and `node --test journey/scan.test.ts` (5).
- **The record's cases of parts 1 and 2 on the code before,** too: `src/member/` of `cd2aafd9` with the head's tests and stand-in. Each has to fail there (BX6).
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across parts 1 to 4, and then your own.
- **On the real server, if a throwaway database can run where you are.** Nobody has shown C2's cases there. Try at least these three with the app's own client against `composed-serve`: the date changed on a second phone, and then a new time; the date's answer lost, and then a new time; and the number of corrections after each. `docs/operations/local-development.md` has the commands of the account journey, and `apps/mobile/journey/phone.ts` a phone. Then the journey without a browser, once (33 cases). If no database can run, say so: CI's run stands for the journey, and the three stay untried.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity: blocking, should fix, or nit. A correction takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, sent to the wrong place or told something false, or a change that is lost, doubled or called saved when it was not;
- **a defect at a security boundary,** such as something of one member's that another can see;
- **a false claim that a decision or the merge would rest on.** Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, and whether C2 brought it or it was there before.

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
git diff --quiet 68735600693edffbd252cc186106afad804373f4 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 68735600693edffbd252cc186106afad804373f4 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-ac2-a-client.md | grep -c -E '^#+ Delta review of C2'   # must print 0
git diff --numstat cd2aafd9dca247254d0d529c111d21330294c56e 68735600693edffbd252cc186106afad804373f4 -- . ':!*.md' ':!*.test.ts' ':!apps/mobile/src/member/testing.ts' | awk '{a+=$1; d+=$2} END {print a, d}'   # must print 36 20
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`, `apps/mobile/AGENTS.md`; DM-137's report, `docs/continuity/dev-manager/reviews/2026-12-27-dm-137-c1-c2-and-merge.md`, sections 2 to 4 and 7; the brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`: D3, D5 and D10; C2's prompt, `docs/ephemeral/2026-12-27-ac2-a-c2-prompt.md`, section 3; the record, `docs/testing/evidence/2026-12-27-ac2-a-client.md`, from "Exact-head review of C1" to its end; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52130949385 (the code head), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then pull request 79: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report, as text in the chat, the part for the manager alone included,** also if a later notice makes you write again. If it is too long for one message, send numbered parts, and stop after each until Nathan says "next". It is not saved in any repository.
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested,** and in one sentence whether DM-137's terms for the merge are met: nothing that blocks, nothing to fix, and no decision that DM-137 does not hold;
- R1's four details, BX4, R2, A, B, R5, R6 and R7 in one table: closed or not, and what shows it;
- each case of parts 1 and 2: what it gave on the code before, and what it gives now, as you saw it;
- every finding of your own: severity, file and line, evidence, correction class if any, and whether C2 brought it;
- the focus, item by item, with your verdict; for the seventh, a table of the six;
- the checks, reversals, probes and local runs, each with its exact result, and which of them ran on the real server;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
