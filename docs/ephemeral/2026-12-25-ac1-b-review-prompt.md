# AC1-B exact-head review prompt — the client and the account journey

- **Owner:** App Manager 17. Nathan starts this session manually, and relays its report.
- **Revision 1, 25 December 2026.**
- **Durable brief:** [AC1 — The app's foundation](../planning/ac1-app-foundation.md), revision 2, "Decisions for both sessions", "AC1-B — The client and the account journey" and "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in AC1-B's record, "Exact-head review of AC1-B", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.79 (confidence 0.84); level probabilities low 0.00, medium 0.00, high 0.02, extra high 0.15, max 0.83. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.83, Opus 5.6 0.17, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.77). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.016, Fable 5.2 at extra high 0.122, Fable 5.2 at max 0.675, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.002, Fable 5.2 at max with ultracode 0.014, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.003, Opus 5.6 at extra high 0.025, Opus 5.6 at max 0.138, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.001, Opus 5.6 at max with ultracode 0.003, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-25T20:49:30Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no stored credential and no live provider action. The pre-merge read follows it, or settles a correction first (D-07).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. **`amthorn78/glow-docs` is attached, read only** (OD-74): the review compares the screens' words with it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt. Codex is not asked for this head: Nathan has said that its usage is spent (25 December 2026; OD-100).
- **Deletion condition:** prune after AC1-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of AC1-B,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-25-ac1-b-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** The app's first real connection, in development and test only, with made-up people:
1. **A client of Glow's own server,** with no React Native in it: one origin, a time limit, a closed decoder for every answer.
2. **The custody of a sign-in:** a refresh token in the phone's secure storage and nowhere else, one refresh at a time, and a sign-out that closes the app at once and is finished on the server later.
3. **A second development mode, `server`,** with its own root and six screens: entry, account, verify, recovery, new password, and "you are signed in".
4. **A fourteenth CI job,** which runs that journey against the real server on a throwaway database, without a browser and in one, and scans all that it prints.

Nothing is deployed or served to anyone, no mail leaves a machine, and no provider or HDE is called.

**Why it matters.** This code will hold real people's sign-ins. So the main questions are the brief's: can a sign-in be kept where it should not be, shown where it should not be, or lost without the person knowing; can a sign-out be believed that did not happen; and can one mode reach the other?

**What came before.** The Dev Manager approved the brief with BM1 to BM12 (DM-126) and added to it in DM-127. The two session prompts, `docs/ephemeral/2026-12-25-ac1-b-prompt.md` and `2026-12-25-ac1-b-c1-prompt.md`, add decisions of the manager's own, each marked "(this prompt)" in the first: judge those as you judge the code. The manager verified both sessions, found two faults in the first, and had them corrected (C1). Yours is the first independent reading of this code.

**The code head under review is `93b344741a17ba33dd64407fdf33a83e76991780`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 290d9a9bf5275238afa0c91a36edfe94bbd8dbb3 93b344741a17ba33dd64407fdf33a83e76991780`, its 52 non-Markdown paths: in `apps/mobile`, `src/api/`, `src/account/`, `src/config/`, the layout, the link filter and the five account files in `src/app/`, `journey/`, `app.config.ts`, `scripts/`, the packages, `.env.example`, `src/theme/type.ts` and three earlier tests; `.github/workflows/foundation.yml`; and one test of the proof. Read each changed module whole.
- **What it relies on,** read where it relies on it: `services/api/glow_identity/` and `GET api/v1/account/access`; the proof's `composed_serve.py`, `composed_code.py` and `composed_scan.py`; `src/onboarding/routes.ts`; and in the installed packages, `expo-secure-store` on both phones with its config plugin, Expo's own `fetch` on both, and `expo-router`'s `Stack.Protected`.
- **The Markdown, as claims about the code:** the five guides that changed, `apps/mobile/README.md` and `AGENTS.md`, and AC1-B's record, whole.
- **Out of scope:** the brand's own words (the copy pass's; Nathan's final approval is in stage 3); the server's behaviour, but where the client misreads it; the real screens after a sign-in (AC2); a phone, which is P09.2's; the Dev Manager's words.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **A stolen or lost phone,** unlocked, and locked; and an app that is installed again.
- **A second person on the same phone,** after a sign-out: finished, waiting for the server, or one whose mark could not be stored.
- **A network** that drops, delays, repeats or alters an answer; and the app stopped or put to sleep at any moment.
- **A hostile origin,** or a redirect to one.
- **A link** that opens the app, with a parameter, at each step.
- **Two refreshes at once,** by any path: two callers, two copies of the client, a sign-out during a refresh, a start during another's end.
- **A sign-out that never arrives.**
- **What a log, a crash report, an address bar, the console or a CI artifact holds** of a token, a password, a code or an address.
- **How an answer tells a taken address from a free one,** on every screen and by its timing in the app.
- **A build that mixes the two modes,** or a release build of either.

**The focus.** Give a verdict on each:
1. **Custody of the refresh token** (`vault.ts`, `sessions.ts`). Is it ever written, sent or left anywhere but where D7 puts it? Is each new one stored before its access token is used? Can what the vault believes that the store holds be wrong, and what follows?
2. **One refresh at a time.** Can one token be sent twice by any path but the one repeat that D8 allows? Is the time limit right against the server's own, and what does it do when a phone sleeps through it?
3. **The sign-out.** Trace it from the press to the last deletion, with a stop at each point. The record names one gap, the time of one write. Is it the only one? Can a session that is waiting to end ever open a private screen, or be ended in place of another?
4. **C1's part** (`#place`, `unmarked`, the line in `wake`, the load that goes on with an entry unread). Is the order it promises kept on every path, two callers at once included? The session applied Part 1's rule in two places that the prompt does not describe: is each right?
5. **The names.** Four fixed names, and an entry that cannot be read, or is in an unknown form: can one be overwritten, left behind or opened wrongly?
6. **The decoder** (`sign-in-answers.ts`, `glow-api.ts`). Compare each form with what the server gives, in every flow that Glow's settings allow. Which real answer would it call a fault, and what does the person then see? Can an answer be taken for another?
7. **The steps** (`account.ts`). Every step with every answer, a double press, a back button and a sign-out in the middle. Can a person be stuck, or be told something that is not so? Does an answer that comes late change the screen of somebody else's step?
8. **What the screens say.** No text of allauth's; nothing that tells a taken address from a free one; no "the password is wrong"; a password and a code never kept in a field after they are sent.
9. **The two modes.** The four guards, a missing or unsafe origin, the second root's imports, the closed addresses, `+native-intent.ts` and the default exports that choose by the mode when a file loads. The `server` bundle holds the samples' code, never made: is that so on a phone?
10. **The package,** `expo-secure-store` 58.0.4: its lock entry, licence and inventory, its native code and permissions on both phones, its plugin's effect, and what its errors and its logs can hold. `phone-store.ts` against its interface.
11. **The CI job.** The workflow can weaken its own checks, so read every step and what it really ran, from the log. Can a value of the run reach a log or an artifact before the scan? Can the job pass with a journey that did not run, a scan of nothing or a server that is not Glow's? Are its pins, masks and permissions the composed job's? Do the gate's two lists and the Mobile job's new limit do what they say?
12. **The tests.** Is any earlier test changed beyond what the prompts name, or weaker? Could each new one fail for the reason it names? Which would still pass on a server that behaves otherwise than the stand-in `PlayServer` does? Could one fail by chance with nothing wrong (OD-21): the limits of a minute, the ten seconds after a mail, the measure of one word?
13. **The words.** Is any sentence in the guides, a comment, a test's name or the record false, or stronger than the code? The CI policy and `apps/mobile/AGENTS.md` are governing text.

**The manager's questions, for you to judge:**
1. **The address after a sign-out.** Account entry still shows the address of the person who left, until the app closes. The brief does not say. The manager would empty it when the person asks for the sign-out, with AC2. Would you do it before this merges?
2. **Check 6 says "a stop at any point".** A stop between the press and the end of the mark's one write leaves the app signed in. Can that be made smaller, and does any screen or guide promise more?
3. **A session that is signed out before it ever had a name** gets none when the store answers again. If the app is closed before the server has ended it, nobody holds its token, and it lives on for up to 30 days. The manager would leave that as a stated limit, like a sign-in whose answer was lost. Is it one?
4. **A signed-in screen asks the server nothing when the app comes back to the front.** So a session that was ended elsewhere shows "You are signed in." until the next request. The page is a stand-in, and AC2 replaces it. Is it enough that AC2's brief says so?

**Re-run, at least,** in a scratch copy of the code head, installed from its lock (`npm ci --ignore-scripts`), under `env -i`:
- `npm run check` (837 unit tests); `EXPO_OFFLINE=1 npm run check:expo`; both exports in `server` mode with `npm run test:journey:bundles`, by the workflow's own lines; the proof's offline tests (515); `npm run test:rendered` (116 cases). Your browser may be another revision than the pinned one: it is informational, and CI's run is the run of record.
- **The two journeys, on a throwaway database of your own,** if one can run where you are: `docs/operations/local-development.md` has the commands. If none can, CI's run stands, and you say so.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the record's, across the refresh, the store, the sign-out, the decoder, the modes, the scan and the gate, C1's among them; then probes of your own for focus 2, 3, 4, 6 and 7.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a person who is stuck, signed out or told something false;
- **a defect at a security boundary,** such as a token kept, sent or shown where it should not be, a sign-out that is believed and did not happen, a screen of one mode open in the other, or a value of a run in a public log;
- **a false claim that a decision or the merge would rest on (D-07):** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything about sign-in that a stranger could use, whoever's code it is in. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 17. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Local databases** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL, from the image the workflow pins or a local binary, on loopback or a Unix socket, with generated values, removed afterwards. Migrations reach it only through the proof's own commands.
- **Network:** `registry.npmjs.org` and PyPI, for locked installs and advisories; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image; Expo's, React Native's and allauth's documentation; GitHub, read only. Name a page you cannot reach as unread.
- **Never:** dump the environment, or print a credential, password, token, code or key, a generated one included; call a provider or HDE; connect to any other database; run `playwright install`, `eas`, a native build, a package install script or `manage.py migrate`.
- `amthorn78/glow-docs` is private and this repository is public: open only `docs/ephemeral/brand/GLOW-BRAND-copy-pass-v1.0.md`, sections 2, 3.1 and 3.2, and `docs/brand/` there, and quote nothing from it.

## 1. Environment check (names only; never print values)

1. You are in `Glow App - No Stream` or in Nathan's Codex environment. In the shell you were given, before any wrapper:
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
   - AWS and GitHub token names may be present (OD-76): record which, never a value.
2. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name. Record the versions of Node (24.19.0), npm (11.9.0) and Python (`python3.12`).

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first, here and in your clone of `glow-docs`.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 290d9a9bf5275238afa0c91a36edfe94bbd8dbb3
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 93b344741a17ba33dd64407fdf33a83e76991780 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 93b344741a17ba33dd64407fdf33a83e76991780 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-25-ac1-b-account.md | grep -c -E '^#+ Exact-head review of AC1-B'   # must print 0
```

The three `echo` lines must print. If any check fails, stop and report: the prompt is stale if its commit is not on the live branch, a non-Markdown path changed there after the code head, or this review is already recorded.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`; `apps/mobile/AGENTS.md` and `README.md`;
- the brief: "Decisions for both sessions", "AC1-B — The client and the account journey", "Owned paths", the table of carried entries and "Review plan"; both session prompts; DM-126's report, sections 1 and 2 (`docs/continuity/dev-manager/reviews/2026-12-25-dm-126-ac1-brief.md`), and BN3 of DM-127's (`2026-12-25-dm-127-ac1-a-pre-merge-read.md`);
- AC1-B's record, whole, with the manager's two verifications and "Correction C1";
- `docs/architecture/production-contracts.md`, "allauth's routes"; SV1's brief, D1 to D6, and its record's findings F-1 to F-7;
- in `docs/operations/`: the CI policy, and in `local-development.md` the two proof commands and the app's journey;
- every module in your scope, whole.

**The runs,** read from GitHub: 51842480708 (the code head), 51834175717 and 51833113310 (AC1-B's own, the second one failed), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, the gate's line, and App journey checks step by step. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model, and your answers to the manager's four questions;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and the pull request as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
