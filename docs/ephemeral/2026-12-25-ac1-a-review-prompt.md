# AC1-A exact-head review prompt — the app's look

- **Owner:** App Manager 17. Nathan starts this session manually, and relays its report.
- **Revision 1, 25 December 2026.**
- **Durable brief:** [AC1 — The app's foundation](../planning/ac1-app-foundation.md), revision 2, "AC1-A — The look" and "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in AC1-A's record, "Exact-head review of AC1-A", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.93 (confidence 0.73); level probabilities low 0.00, medium 0.01, high 0.18, extra high 0.69, max 0.12. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.15, Opus 5.6 0.85, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.80). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.001, Fable 5.2 at high 0.027, Fable 5.2 at extra high 0.102, Fable 5.2 at max 0.018, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.008, Opus 5.6 at high 0.151, Opus 5.6 at extra high 0.581, Opus 5.6 at max 0.101, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.002, Opus 5.6 at extra high with ultracode 0.006, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-25T16:28:02Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The pre-merge read follows it, or settles a correction first (D-07).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. **`amthorn78/glow-docs` is attached, read only** (OD-74): the review compares the app with it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt. Codex is not asked for this head: Nathan has said that its usage is spent (25 December 2026; OD-100).
- **Deletion condition:** prune after AC1-A's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of AC1-A,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** The app's look, on the development build and its made-up people:
1. **Tokens and type:** one generated file of the brand's night colours, text styles and measures; four typeface files that load beside the screens.
2. **Every screen restyled,** with shared text, field and button components, and drawn radio and checkbox marks.
3. **The logo and five icons,** drawn by one new package, `react-native-svg`.
4. **A bar of three tabs** under the one stack: three for a member who meets every requirement, two for one who is paused or has asked for it, none for anyone else.

There is no server in it, no deployment, live provider, HDE call or stored credential.

**Why it matters.** The change touches every screen and must change nothing about who can open which. So the main questions are the brief's: is any screen reachable or unreachable that was not; does a private screen stay behind a tab after a sign-out; and what does the new package run or fetch?

**What came before.** The Dev Manager approved the brief with BM1 to BM12 (DM-126 and its addendum). The two session prompts, `docs/ephemeral/2026-12-25-ac1-a-prompt.md` and `2026-12-25-ac1-a-c1-prompt.md`, add decisions of the manager's own, each marked "(this prompt)" in the first: judge those as you judge the code. The manager verified both, found one defect in its own rule on who sees the bar, and had it corrected (C1). Yours is the first independent reading of this code.

**The code head under review is `04745d129de7ca4ac0522775842c223b86a077e7`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff ff444fcd2f7464b85c5971d4af3cc792dbfcfd08 04745d129de7ca4ac0522775842c223b86a077e7`, its 55 non-Markdown paths, all in `apps/mobile`: `src/theme/`, `src/components/`, `src/app/`, the `.tsx` files of `onboarding`, `discovery`, `interactions`, `chat` and `notifications`, `scripts/theme-tokens.mjs`, `assets/`, `app.config.ts`, `package.json` with its lock and inventory, and the tests, `rendered/look.spec.ts` among them. Read each changed component whole.
- **What it relies on,** read where it relies on it: `src/onboarding/` `routes.ts`, `store.ts` and `context.tsx`; `src/profiles/` `store.ts` and `policy.ts`; and in the installed packages, `expo-font`'s loading, `expo-router`'s `dismissTo`, and the parts of `react-native-svg` that the app loads.
- **The Markdown, as claims about the code:** `apps/mobile/README.md`, and AC1-A's record, whole.
- **Out of scope:** the brand's own choices (Nathan's; his final approval is in stage 3); production copy (AC1-B, AC2, AC3); the account journey and the workflow (AC1-B); the Dev Manager's words.

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Someone who picks up a signed-out phone** and goes back, presses where a tab was, or types an address; and the next person to sign in on it.
- **A member whose state changes while they stand on a screen with the bar:** suspended, signed out elsewhere, consent withdrawn, a requirement lost, a pause asked. What stays on the screen, mounted, or one press away?
- **A link** that opens the app at a screen, with and without the bar.
- **The new package and the assets:** what runs at install, at build or in the app; what could be fetched, and by what input; what a changed upstream file would meet.
- **What became public:** anything of the private brand repository beyond what D3 and OD-107 allow, a licence that is missing or incomplete, a name that a member would read.
- **A later developer** who adds a screen, a tab, a colour, a text style or a font.

**The focus.** Give a verdict on each:
1. **Who can open what.** Compare the guards, the addresses and each button with `main`'s. Is `canAccessRoute` still the only guard? Does the bar, its press or the inner safe-area provider change any redirect, deep link, unknown address or back step?
2. **`tabsFor`.** Is it right for every stage and every state of the account, the consent, the profile and the pause? It infers a pause that was asked from a visible profile that is not discoverable with nothing missing: can anything else produce that? The bar reads the profile store's snapshot without subscribing to it: can it show an old answer?
3. **What stays mounted.** With `dismissTo`, a press replaces or goes back. Can it drop something that a member typed, leave two copies, act twice on a double press, or leave a private screen in the history after a sign-out?
4. **The fonts.** Late, missing, one of four missing, arriving after the screen has gone. On a phone, does `textStyle` give React Native what it needs, for text that is there already too? Its own `flatten` stands in for React Native's: do the two agree on every style that the app passes?
5. **The package.** Its lock entries, integrity, licences and inventory; its native code and config; its four advisories; whether the bundles load more of it than the app draws. Did anything change that could make the build load `noxcturnal` (`apps/mobile/AGENTS.md`, DM-36)?
6. **The tokens.** Run the script again, and compare the file, the logo and the icons with their sources. Is each pairing that a screen really uses above its floor: hint text on each surface, a disabled button, a selected choice, the focus ring, text beside the light field? Is each of the brand's rules on where a colour may stand kept?
7. **Someone who cannot see the screen, or uses a keyboard.** Names, roles and states of the tabs, choices and checkboxes, compared with `main`'s; the logo; silent icons and the hidden measure, on a phone as well as in the browser; the order of focus; the announced errors and news, now inside a row with an icon.
8. **Large text and narrow screens.** The bar's change of form by measurement: a font that arrives after the first measure, a turned phone, two tabs, a long word. Every other row that gained an icon beside its words.
9. **The scans.** What do `only-tokens.test.ts` and `vectors.test.ts` miss that a later developer could plausibly write? The reach of a scan is a recorded limit, unless an acceptance check rests on it.
10. **The tests.** Is any earlier test changed or weaker? Could each new one fail for the reason it names? Could one fail by chance with nothing wrong (OD-21)? One did in the session's first run: is its repair right, and has any other case the same fault?
11. **The words.** Is any sentence in `README.md`, a comment or the record false, or stronger than the code?

**The manager's questions, for you to judge:**
1. **The Mobile job's time.** By the workflow's own sum its worst case is now between 24.6 and 25.4 of its 25 minutes, reached only if the first browser install fails after its full ten. AC1-B raises the limit. Is it right to merge AC1-A before that?
2. **Four new npm advisories** come with the package, for its parsers of CSS and markup. The app gives those nothing. Is that so in the bundles too, and is it enough until the release's own review of dependencies?
3. **Back from a tab's first screen leaves the app,** since a tab takes the place of a tab. No text says what it should do, and the manager carried it to AC2. Would you settle it before the merge?

**Re-run, at least,** in a scratch copy of the code head, installed from its lock (`npm ci --ignore-scripts`), under `env -i`:
- `npm run check` (715 unit tests); `EXPO_OFFLINE=1 npm run check:expo`; `EXPO_OFFLINE=1 npm run export:development`; `npm run test:rendered` (116 cases). Your browser may be another revision than the pinned one: it is informational, and CI's run is the run of record.
- **The token script,** on glow-docs at `663db497ace65ed4c257d363535259d9e0f37dff`: the same bytes.
- **Reversals, on copies, thrown away afterwards:** at least eight of the record's, across the bar, the guards, the fonts, the tokens, the silent icons and the layout; then probes of your own for focus 2, 3, 4 and 8.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a screen that opens or closes wrongly, words that are cut or cannot be read, or a control that a keyboard or a screen reader loses;
- **a defect at a security boundary,** such as a private screen left after a sign-out, a request to another address, or a guard that the bar has become;
- **a false claim that a decision or the merge would rest on (D-07):** a docstring, record, README or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 17. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** `registry.npmjs.org`, for locked installs, advisories and the assets' packages, unpacked in a scratch folder with nothing run from them; Expo's and React Native's documentation; GitHub, read only. Name a page you cannot reach as unread.
- **Never:** dump the environment, or print a credential, password, token or key; call a provider or HDE; connect to a database; run `playwright install`, `eas`, a native build or a package install script.
- `amthorn78/glow-docs` is private and this repository is public: read its `docs/brand/` alone, and quote nothing from it.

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
2. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name. Record the versions of Node (24.19.0) and npm (11.9.0).

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first, here and in your clone of `glow-docs`.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: ff444fcd2f7464b85c5971d4af3cc792dbfcfd08
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 04745d129de7ca4ac0522775842c223b86a077e7 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 04745d129de7ca4ac0522775842c223b86a077e7 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-25-ac1-a-look.md | grep -c -E '^#+ Exact-head review of AC1-A'   # must print 0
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
- the brief: "Decisions for both sessions", "AC1-A — The look", "Owned paths" and "Review plan"; both session prompts; DM-126's report, sections 1 and 2, and its addendum, whole (`docs/continuity/dev-manager/reviews/2026-12-25-dm-126-ac1-brief.md` and `2026-12-25-dm-126-logo.md`); OD-51, OD-74 and OD-107 in the register;
- AC1-A's record, whole, with the manager's two verifications and "Correction C1";
- in `glow-docs`, at `663db49`: `docs/brand/` `colour.md`, `typography.md`, `interface.md`, `visual-language.md`, `logo.md` and `tokens/glow-tokens.json`;
- every module in your scope, whole.

**The runs,** read from GitHub: 51812906456 (the code head), 51805351873 and 51803644039 (AC1-A's own, the second one failed), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model, and your answers to the manager's three questions;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and the pull request as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
