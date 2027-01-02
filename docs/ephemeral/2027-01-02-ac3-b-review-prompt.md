# AC3-B review prompt — the app's client for other people, matches and conversations, with an attack

- **Owner:** App Manager 21. Nathan starts this session manually, and relays its report.
- **Revision 1, 2 January 2027.**
- **Durable brief:** [AC3 — Discovery to conversation](../planning/ac3-discovery-to-conversation.md), revision 5, D1, D4 to D13 and D17, AC3-B's seven checks and "Review plan"; [AC3-B's record](../testing/evidence/2027-01-02-ac3-b-the-client.md).
- **Where the result goes:** AC3-B's record, under "Exact-head review of AC3-B"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.97 (confidence 0.98); level probabilities low 0.00, medium 0.00, high 0.00, extra high 0.03, max 0.97. Ultracode off, P(on) 0.04. Model probabilities Fable 5.2 0.99, Opus 5.6 0.01, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.029, Fable 5.2 at max 0.922, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.038, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.000, Opus 5.6 at max 0.009, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2027-01-02T14:04:57Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Somebody new:** a session that built nothing of AC3-B, and that is neither a manager nor the Dev Manager.
- **The Dev Manager's read:** none before it runs. It authorizes no stored credential and no live provider action. What it attacks runs on a throwaway server of its own, with made-up members.
- **It runs alone** (OD-29). Then: the Dev Manager's read (DM-160; D-07); a correction by the workflow's step 6; the merge.
- **Codex** is asked on the pull request, and the manager reads its answer before this prompt goes out.
- **Deletion condition:** prune after AC3-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC3-B,** the app's client for meeting people and talking to them, for the Glow app, a connection system and not only a dating app, in the public repository `amthorn78/glow-dating-app` (OD-51): a code and security review of one exact head, with a written threat model, **that also attacks it.** Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2027-01-02-ac3-b-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** Glow's server can say who somebody may meet, who a match is and what was written. Until now the app could not ask it. AC3-B adds, with no page and no word that a person reads:
1. **the requests** for other people, matches, conversations, the priorities and the notification settings (`src/api/glow-api.ts`), and one more way for them through the sessions (`Sessions.other`);
2. **what the app remembers of other people** (`src/people/`): two lists, and the person whose page is open;
3. **another kind of connection, and the priorities,** in the member's own store (`src/member/`);
4. **the chat's store and that of the notification settings on Glow's own routes,** beside the samples, which they still serve;
5. **two made-up people who meet, talk and end it,** against the real server in CI, without a browser (`journey/`).

It runs in development and test only, on made-up people. Nothing is deployed or served to anyone, and no provider and no HDE is called.

**Why it matters.** This client holds what others have shown to one person, and it sends what cannot be taken back. **The two main questions are: can anything of one person's reach the next one who signs in on the same phone,** a request, an answer, a draft, a command that waits? **And can something go out twice, or that nobody pressed,** or be called sent when it was not, or not sent when it was?

**Yours is the first reading of this code by somebody who took no part in it, and the merge rests on it.** After you only the Dev Manager reads the brief and the record. Two more sessions build their pages on it. The manager has verified the session's work (the record, "Manager verification of AC3-B").

**The code head under review is `8b30bac32c178823a9a00f3ffdf0722c0f78ad43`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f 8b30bac32c178823a9a00f3ffdf0722c0f78ad43 -- . ':!*.md'`, 58 paths, all in `apps/mobile/`. It adds 4,754 lines: 1,643 of the app's own code, 466 of stand-ins and the journey's helpers, and 2,645 of tests. Each changed function is read in its whole module.
- **What it relies on,** read where it relies on it. In the app: `src/account/sessions.ts` and `account.ts`, `src/api/transport.ts`, and the rest of `src/member/`, `src/chat/` and `src/notifications/`. On the server: `glow_chat/` `contact.py`, `route_reads.py`, `contract.py` and `views.py`; `glow_discovery/` `pages.py`, `interactions.py` and `person.py`; `glow_notifications/`; and the priorities and the starting point in `glow_profiles/operations.py`.
- **The specification:** the brief, D1, D4 to D13, D17 and AC3-B's seven checks; the prompt, `docs/ephemeral/2027-01-02-ac3-b-prompt.md`, whose own additions stand as "(this prompt)": judge those as you judge the code; and AC2's brief, D4 and D5 (`docs/planning/ac2-onboarding-to-a-visible-profile.md`), whose rules on whose a request is, and on what goes out again, hold here too. A form that the brief settles is right as it is; say so if you see harm in it.
- **The Markdown, as claims about the code:** AC3-B's record; and in the app's `README.md` "Other people, matches and conversations (AC3-B)", "The two runs against the real server" and the tables that name its files.
- **Out of scope:** the pages and their words (AC3-C to AC3-E); the server's code, but for what the client rests on; a real phone; sign-in and recovery, which AC3-B does not change.

**The manager's five points** (the record, "What the manager found", with the steps). Of each: is it so, live where the server can show it? How grave is it? What is the smallest right mend, and how many lines outside tests? Then look for more of its kind.
1. **A message goes out twice, and is called not sent.** It arrived, its answer was lost, and the other one paused before the same press went again. The server refuses the repeat, the words come back into the field after the resume, and the next press sends them a second time.
2. **Words are lost without a word.** A list says "read-only" or "ended" while a message is on its way, and then the message is refused.
3. **After a short trip to the background an open list no longer runs out.** The mend that the manager tried is one call more in `People.front()`.
4. **Who paused on another phone and resumed there sees no list on this one,** until they ask for it (`people.closed`).
5. **A reading of the next person's own list goes out as if they had asked** (`listMadeNow`).

**Settled or known. Do not spend time on finding these; judge what follows from them:**
- **No page uses these stores on Glow's own routes yet.** The chat's and the settings' screens stand on the samples until AC3-E, on the same two stores. So two of D11's rules reach those screens now; the rendered suite in CI holds them.
- **A phone has no permission and no push token to give** (P09.2). A run against the server is given a named stand-in for both.
- **What the readings cost the server,** and that each list locks the account of everybody in it (D4; M11; the P11 plan).
- **The other points of the P11 plan on this client** ("The mobile chat client, when P11 connects it to Glow's API"): where the read position starts, a read position sent across an end, a list read that was begun after an end, and an older page refused as `stale_version`.
- **The sessions' own carried entries** (DM-137): AC3-B changes no rule of theirs.
- **Five of the session's reversals and four of the manager's breaks fail no test;** the record names each. Speak of one only if what stands behind it does not hold.
- **Expo's reference lists `uuid` and describes no method;** `uuid.v4()` was read in the installed source, and no phone has run it.
- **The bands are made up, Recommended holds 20, and for whoever has 20 people or fewer Explore is empty** (D2, D3).
- **All else in `docs/planning/carried-to-later-items.md`.**

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **Something of one person's reaches the next one on the same phone:** a request that goes out for whoever is there, an answer that comes after a sign-out, a draft, a press or a command with no answer, a list, a timer, a listener, what the dot remembers, a kept setting.
- **Something goes out twice, or that nobody pressed;** or again with another key, or for something else than was pressed.
- **Something is told that is not so:** sent, saved, liked, ended, shown, or the opposite of each.
- **Something of another person stays:** after a sign-out, after an end, after a page is left; in secure storage, an address, an error, a log, or a state that somebody still listens to.
- **A cause is given away** by what the client says of an end, a read-only conversation, a page that is not given, or somebody who is missing.
- **An answer does not fit:** about somebody else, of another list, late, twice, out of order, cut off, or with a status that does not agree with its code.
- **The app itself ends a session,** by a third refresh that nobody pressed.
- **A sample, or the stand-in for the permission, is reached** in `server` mode or on a phone.
- **Actors:** the next person on the phone; the other member; somebody who has the phone in their hand, its storage or its log; a server that is slow, or wrong; a later developer who adds a route, a store or a page.

**The focus.** Give a verdict on each:
1. **A line that goes by what Glow offers** (CN3; check 1). Does a page now go by each thing that Glow offers of what it goes by already, and by nothing that changes by itself?
2. **The requests, and their way through the sessions** (D2's answers, D4, D12; checks 2 and 7). Is each answer held to what was asked for, in every field that names something? Does `other` send for nobody else, at each wait? Does the installation's header go out with its three routes alone?
3. **The two lists and one person** (D4, D6, D7, D13; checks 2 and 3). Is nobody in both lists, and nobody lost? Is an old list told from a good one: by its age, by a save here or on another phone, by a press? What does each of the three meanings of `stale_version` lead to? What becomes of a like that matched, and of the person's page?
4. **The sheet and the priorities** (D8, D9; checks 3 and 4). Each case of D8's boxes; the set first and the answer last; both read again right before each command; a change on another phone at each moment; what the outcome says when one of the two arrived.
5. **Matches and conversations** (D10, D11; checks 2 and 3). The two rules that changed and the three that were due; what is kept for each conversation, and when it goes; the dot; an unmatch; the read position. The docstrings of `src/chat/store.ts` name the earlier decisions it stands on (CX8 to CX12, DM-22 to DM-29): is one of them weaker now?
6. **The notification settings and the installation's ID** (D12; check 7). Drawn once, by the phone's own random source, and shown nowhere? What becomes of a registration when somebody else signs in?
7. **What goes out by itself** (D4; check 5). How often, one at a time, who asks, nothing while the app is away or before the session is good; and after each kind of trip to the background and of sign-in.
8. **What AC3-C and AC3-D will need.** Is there a value for each thing that D6 to D13 has a page say, so that no page has to work anything out? Name each sentence for which there is none.
9. **The run of two people** (D17; check 6). Could one of its nine cases pass with its thing broken?
10. **The tests.** Compare each earlier test that the change touches with `main`'s; the record lists them, and three are beyond the prompt's table. Does any prove less than before? Do the stand-ins for the server (`src/people/testing.ts`, `src/notifications/testing.ts`, `src/member/testing.ts`) answer as the server's code does, its order of checks included? Could a new test pass with its thing broken, or fail by chance with nothing wrong (OD-21)?
11. **The words.** Is any sentence in the README, the docstrings or the record false, or stronger than the code?

**The attack** (PF01, P09, "Security testing"; OD-123). Start a throwaway server of your own, with made-up members, and attack the client on it. `docs/operations/local-development.md` ("Serve a web page and the composed server on one origin") has the commands, and the job "App journey checks" in `.github/workflows/foundation.yml` shows them in CI. `apps/mobile/journey/phone.ts` makes a phone that Node can run, and its `upset` loses, holds back and changes requests and answers. Use two phones and a third one, and a module of your own beside the run's in a scratch copy. Try at least:
1. **Each command, lost after it arrived,** and then each thing that can happen before the same press goes again: the other one pauses, resumes or unmatches, or is suspended or deleted where the proof has a way; a save of the person's own, here and on a second phone; a new start of the app; a list that is read by itself. What does the app say, and what does the server hold?
2. **The next person:** a sign-out, an end by the server and a sign-in as somebody else, at each wait of each store; by a listener in the middle of a snapshot; and with two answers let go at one moment.
3. **Two presses at one moment:** the same twice, a like and a pass, a message and an unmatch, a save of the sheet and one of the member's own page; on one phone and on two.
4. **Answers that do not fit:** about another person, match, list or conversation; more than was asked for; a status that does not agree with its code; a body cut off; an empty one; one that comes after the next one.
5. **The sessions' stop:** no answer to a refresh, with each store reading by itself for an hour of the app's clock. Does a third refresh go out that nobody pressed?
6. **Time:** a clock that goes an hour forward and an hour back; a phone that sleeps with a list, a conversation or a message on its way; the trip to the background at each moment.
7. **The limits:** 0, 1, 20, 21, 50, 51 and 120 people; 199 to 201 matches; the longest message, an empty one, one of spaces, control characters and emoji; a conversation of several pages.
8. **What is left:** after all that, what do secure storage, each store, each error and each address hold of anybody? Show a store, an error and the client as a later developer's log would, on made-up people.
9. **A phone's build:** with `server` mode and no option given, is a sample, a stand-in or a development switch reached?

Not here: load, a flood of requests, anything deployed, HDE or a provider. **For each kind say what you tried, what came of it, and what your model refused.** What worked becomes a finding with its steps.

**The manager's questions, for you to judge:**
1. **After a refused repeat of a message that had no answer** (point 1), which way is right? (a) The app says that it cannot tell, reads the history, and leaves the words beside the field and not in it. (b) As (a); and where the history shows a message of their own with the same words that was not there before the first press, it counts as sent. (c) The server looks whether it knows the message before it looks at the two profiles. Which tells the person the truth in each case, and what would (c) tell a sender of the other one?
2. **`src/account/routes.test.ts`** took every file of the chat's and the settings' folders for a sample, and now names ten that are none. By the letter of its prompt the session had to stop there. The manager finds the change right. Does the test prove less than before? Could a sample be reached in `server` mode, now or by a later file, with the test quiet?
3. **Who ends `people.closed`** (point 4): the store, or AC3-C's page?

**Re-run, at least,** in a scratch copy of the code head, packages installed from their own lock (`npm ci --ignore-scripts`; `pip install --require-hashes`), under `env -i`, on Node 24.19.0 and Python 3.14.11:
- **The app:** `npm run check --prefix apps/mobile` (2,647 unit tests), `EXPO_OFFLINE=1 npm run check:expo` and `EXPO_OFFLINE=1 npm run export:development`. **The scans:** `python3 scripts/security_scan.py static`.
- **The run without a browser** (`npm run test:journey`, 42 cases), on a throwaway PostgreSQL. In `Glow App - No Stream` no Docker daemon runs, and the binaries of version 16 stand in `/usr/lib/postgresql/16/bin`; CI has 17.11. The rendered suite and the journey in a browser run in CI alone.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the record's, across focus 1 to 7; then probes of your own.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as words that are lost, a list that stays old, a press that comes to nothing without a word, or something told that is not so;
- **a defect at a security boundary,** such as something of one person's that reaches the next one, a command that goes out twice or that nobody pressed, something of another person that is written down or stays, or a session that the app itself ends;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, and, if it does, about how many lines its correction takes outside tests and Markdown.

**Three kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; anything that a stranger could use; and anything on what a run's output, a log or an artifact can hold of a person, a made-up one included. The repository is public. What the manager's five points say is public already.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 21. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower. **If your model refuses a part, say which part and go on with the rest.** That is a result, and no fault of yours.
- **Change nothing** in either repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub by the route your session has, and say which.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Local databases** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL on loopback or a Unix socket, with generated values and the run's identity on each database, no name of section 1 in any process's environment, and removed afterwards, the run's ledger with it. Migrations reach it only through the proof's own commands.
- **Network:** PyPI and `registry.npmjs.org`, for locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image; GitHub, read only; and what the security scan and `scripts/bootstrap-toolchain.sh` download.
- **Never:** dump the environment, or print a credential, password, marker, token or key, a generated one included; call a provider or HDE; connect to any other database, HDE or Railway; or run `playwright install`, `eas`, a native build, `manage.py migrate` or a package install script.
- `amthorn78/glow-docs` is private and this repository is public: quote nothing from it.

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
3. **The same empty environment** for every repository command, plus only the command's own variables; an install or a download adds the proxy and CA variables by name.
4. **Say which Python, Node and npm you have.** The pinned ones are 3.14.11, 24.19.0 and 11.9.0. If one is missing, build them with `scripts/bootstrap-toolchain.sh --prefix <a folder of your own> --no-link`.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 8b30bac32c178823a9a00f3ffdf0722c0f78ad43 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 8b30bac32c178823a9a00f3ffdf0722c0f78ad43 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2027-01-02-ac3-b-the-client.md | grep -c -E '^#+ Exact-head review of AC3-B'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; `apps/mobile/AGENTS.md` and, in its `README.md`, "The account journey (`server` mode)" whole and the P06.2 C2 walkthrough; the brief; AC3-B's prompt and record; AC2's brief, D4 and D5; in AC2-A's record (`docs/testing/evidence/2026-12-27-ac2-a-client.md`) "Exact-head review of AC2-A" and "Exact-head review of C1", which say how something of one person's could reach the next one before; DM-157's report, sections 5 to 7, DM-159's, CU11, and DM-152's, CN3 (`docs/continuity/dev-manager/reviews/`); F04 and F07 to F12 in `docs/architecture/production-contracts.md`; in the P11 plan (`docs/testing/p11-deferred-acceptance.md`) "The mobile chat client, when P11 connects it to Glow's API"; the register's OD-60 and OD-115 (`docs/continuity/owner-directions.md`); and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 53303919902 (event `push`, the code head, sixteen jobs: the run of record), 53305428370 (event `push`, documents alone), and the pull request's run on `<PROMPT_SHA>`. The gate's log also echoes its script, so its words alone show nothing. Then the open pull request from `claude/practical-maxwell-nw906f`, and Codex's answer there. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**, and whether anything has to be fixed before the merge;
- your judgement of each of the manager's five points, and your answers to the manager's three questions;
- every finding of your own: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the threat model;
- the focus, item by item, with your verdict;
- **the attack, kind by kind:** what you tried, what came of it, what worked, and what your model refused;
- the checks, reversals and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
