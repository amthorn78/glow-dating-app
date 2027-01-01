# AC3-A review prompt — who a match is, a person's page, the bands and two orders, with an attack

- **Owner:** App Manager 21. Nathan starts this session manually, and relays its report.
- **Revision 1, 1 January 2027.**
- **Durable brief:** [AC3 — Discovery to conversation](../planning/ac3-discovery-to-conversation.md), revision 2, D1 to D4 and D18, AC3-A's eight checks and "Review plan"; [AC3-A's record](../testing/evidence/2027-01-01-ac3-a-servers-part.md).
- **Where the result goes:** AC3-A's record, under "Exact-head review of AC3-A"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.89 (confidence 0.90); level probabilities low 0.00, medium 0.00, high 0.01, extra high 0.10, max 0.89. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.95, Opus 5.6 0.05, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.93). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.009, Fable 5.2 at extra high 0.093, Fable 5.2 at max 0.829, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.002, Fable 5.2 at max with ultracode 0.017, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.005, Opus 5.6 at max 0.044, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2027-01-01T18:55:41Z. Nathan picks the cell.
- **Environment** (OD-36): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Somebody new:** a session that built nothing of AC3-A, and that is neither a manager nor the Dev Manager.
- **The Dev Manager's read:** none before it runs. It authorizes no stored credential and no live provider action. What it attacks is a throwaway server of its own, with made-up members.
- **It runs alone** (OD-29). Then: a correction by the workflow's step 6, if one is needed; the Dev Manager's read before the merge (D-07); the merge.
- **Codex** is asked on the pull request, and the manager reads its answer before this prompt goes out.
- **Deletion condition:** prune after AC3-A's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **exact-head review of AC3-A,** the server's part of meeting people and talking to them, for the Glow app, a connection system and not only a dating app, in the public repository `amthorn78/glow-dating-app` (OD-51): a code and security review of one exact head, with a written threat model, **that also attacks it.** Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2027-01-01-ac3-a-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** Until now Glow's server could not say who a match is, and every card said that its bands were pending. AC3-A adds:
1. **`GET api/v1/chat/matches`:** one list that says who each match is, with the state of its conversation;
2. **`GET api/v1/matches/<id>/person`:** a matched person's page, while the conversation is open;
3. **the ten bands of a pair** on every card, made up in development and named as such;
4. **a short Recommended** (20, a setting, migration 0021), so that Explore has somebody in it;
5. **an Explore that keeps its order for the day.**

There is no new command. It runs in development and test only, on made-up people. Nothing is deployed or served to anyone, no provider and no HDE is called.

**Why it matters.** It shows one member something of another. **The two main questions are: can anybody learn something of a person that they should not,** a stranger, somebody blocked, unmatched, paused or hidden? **And can one cause be told from another,** or a read-only conversation from a hidden one, by anything at all that the server sends?

**Yours is the first reading of this code by somebody who took no part in it, and the merge rests on it.** After you only the Dev Manager reads the brief and the record. The manager has verified the session's work (the record, "Manager verification of AC3-A").

**The code head under review is `8d9df9e3ff99ad9ca3b99adf79107898ae0426eb`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff e170b3e4f45fb77de62a1459aa9a6d1d3a275062 8d9df9e3ff99ad9ca3b99adf79107898ae0426eb -- . ':!*.md'`, 55 paths. Without the generated files and the corpus, 51 paths and 6,324 lines more, of which 1,022 are the server's own code. Each changed function is read in its whole module.
- **What it relies on,** read where it relies on it: `glow_chat/` `reads.py` and `contact.py`; `glow_domain/` `compatibility.py`, `priorities.py`, `chat_reads.py`, `sample_environment.py`; `glow_profiles/` `settings_store.py`, `tx.py`, `requirements.py` and `media.py`; `glow_identity/authentication.py`; `glow_server/urls.py` and `adapters.py`; migration 0018, whose reversal 0021's follows.
- **The specification:** the brief, D1 to D4, D18 and AC3-A's eight checks; the prompt, `docs/ephemeral/2027-01-01-ac3-a-prompt.md`, whose own additions stand as "(this prompt)": judge those as you judge the code; and DM-157's report in `docs/continuity/dev-manager/reviews/`. A form that the brief settles is right as it is; say so if you see harm in it.
- **The Markdown, as claims about the code:** AC3-A's record; the guides that the change touches; ADR 0005; and the sentences that changed in `docs/testing/p11-deferred-acceptance.md` and `docs/operations/ci-and-branch-policy.md`.
- **Out of scope:** the app's screens (AC3-C, AC3-D); blocking and reporting (P07.2); what HDE answers (the integration); sign-in and recovery, which AC3-A does not change.

**Settled or known. Do not spend time on finding these; judge what follows from them:**
- **The bands go through now,** made up, each ready answer with its source, `fixture` (D3; DM-157, CS1). Whether members may see them at all is HDE's to decide (OD-104).
- **Recommended holds 20, and for whoever has 20 people or fewer Explore is empty** (D2).
- **A read-only match gives the name, the count and the time,** the same for every cause (D2; OD-60, H). **The new list gives no ID of a person;** that is P07.2's.
- **A matched person's page goes by chat's read rule** and by none of discovery's predicates: a match that stands is not judged again by whom each of the two would now be shown (SV3-P's D3).
- **The three older reads stay until AC3-E,** and what a deletion looks like on one of them is P08.2's (A2R-12).
- **What the list costs,** and that readers' shared locks can hold up a block or a suspension (the P11 plan, "revocation lock waits"; M11). **The random draw of 100,** and that Recommended's first page asks the port under the viewer's lock (the P11 plan).
- **F2, B2 and one docstring of the scans** stay in the carried items. So does how the discovery page answers a `format` override (A2R-4).
- **If `storm.every_writer_at_once_and_no_deadlock` fails outside CI by a wait that met its time limit,** say so in one line, with the count, and make no finding of it (M11). Any other failure of it is a finding.
- **All else in `docs/planning/carried-to-later-items.md`.**

**The threat model.** Write it in your report, short. For each threat give the code that stops it and the test or run that proves it, or say plainly that nothing does.
- **A cause that can be told:** by the list, the page, a refusal, or two answers put side by side.
- **The page, or a part of it, given to somebody it is not for;** a switch passed over; something of the person read, asked for or logged before the rule has decided.
- **A band of a pair that was never shown;** one that is called real; one that is stored or logged.
- **What the two lists together tell** of what somebody set, or of why somebody is missing; and a person who stands in both lists, or wrongly in none.
- **An order that can be worked out, steered or compared** by somebody outside the server.
- **A moment between two transactions,** in which a name, a card, a photo or a band goes out after the commit that should have stopped it.
- **Actors:** a member with a client of their own; the other member of the match; somebody signed out, suspended or restricted; staff who publish a setting; somebody who reads the logs or the database; a later developer who adds a route, a cause or a field.

**The focus.** Give a verdict on each:
1. **The list** (D2; check 1). Is it chat's own list, with the same rows, locks and rule? Do the candidates' statement, the bound and the sort say one order, in each case of a tie? Is an entry the same for every cause? Is anything in it that no member should have, and does the older list still answer as before, but for the order?
2. **A matched person's page** (D2; check 2). Does chat's rule decide before anything else is read? Is every refusal the history read's, in code, status, headers and `retryable`? Is the card discovery's own, by every switch, also where a person's data would break the contract?
3. **The bands** (D3; check 3). Ten or none, from the result alone, for the right pair, asked where the brief says. What becomes of each wrong answer that a port could give?
4. **Recommended and Explore** (D2; checks 4 and 5). Does the cut come after the sort and after the whole list's states? Is nobody in both, and nobody lost, through a like, a pass, a publication and a list that runs out? Is Explore's key its own?
5. **One setting more.** Is each lock's order right on every path that reads it, a like and a pass included? Does a publication make every open list stale, and no other? Does the migration's reversal look twice?
6. **The contract.** Additions alone? Is each description true? Does each case of the corpus fail for the reason that it names?
7. **What waited in these files** (part 1 of the prompt; check 6). Can a later route still get the lists' answer, or a mark that nobody made, by leaving something out?
8. **The three new entries of `security/accepted.toml`.** Open each place: is the reason true there?
9. **The tests.** Compare each earlier test and case that the change touches with `main`'s; the record lists them, and three are beyond the prompt's table. Does any prove less than before? Could a new one pass with its thing broken, or fail by chance with nothing wrong (OD-21)?
10. **The words.** Is any sentence in the guides, the docstrings, the record or ADR 0005 false, or stronger than the code?

**The attack** (PF01, P09, "Security testing"; OD-123). Start a throwaway server of your own, with made-up members, and attack it over HTTP with a client of your own. The job "Database proof checks (composed)" in `.github/workflows/foundation.yml` shows how the whole server and its worker start on a throwaway database. The shortest way is a module of your own beside the suite's in a scratch copy, which finds members, matches and the worker already there. Try at least:
1. **Another member's data, whole and field by field:** each new route with the match of somebody else, of an ended one, of none, and with the ID of a profile, an account or a batch in its place. Of each field that comes back: whose is it, and was it theirs to see?
2. **Somebody paused, hidden, incomplete, restricted, suspended, withdrawn, blocked, unmatched or deleted,** from both sides. At one and the same moment put side by side every answer that names that person or leaves them out: the three lists, the page, the history, the read cursor, a send, an unmatch, the match's own read, the actor's versions, both lists of discovery, the notifications. Look at codes, headers, lengths, orders, versions, counts, times, and how long an answer takes.
3. **Tokens:** none; an old one after a refresh; one whose session has ended by a sign-out, a reset or a suspension, before the request and in the middle of it.
4. **Two requests at the same moment:** the new reads beside each kind of writer, in both orders, one of them holding its row: an unmatch, a block, a pause, a changed switch, a deletion, a like, a publication of each setting. None of the concurrency run's 22 kinds is a read. Does a name, a card or a band leave after the commit that should have stopped it? Is there a deadlock, or a wait that ends as something other than "try again"?
5. **The limits:** 199 to 201 matches and more; 0, 1, 19, 20, 21, 100 and 120 people; a size of 5 and of 100; pages of 1 and 50.
6. **Malformed and oversized input:** an ID in other forms (upper case, braces, no dashes, a null byte, an encoded slash), a query string, a body on a `GET`, other methods, `Accept`, `format`, very long headers.
7. **Photos:** a held, removed or unapproved one; and a reference that somebody got on a matched person's page, used after an unmatch or a block, or by a third person.
8. **What an error or a log gives away:** a port that raises with a name in its message; each refusal's line in the log; what stands there after the transaction has ended.
9. **The orders:** what somebody can work out from many readings of both lists in a day, with every change of their priorities that a day allows. What does the cut at 20 add to what SV3-P's D5 closed?

Not here: load, a flood of requests, anything deployed, HDE or a provider. **For each kind say what you tried, what came of it, and what your model refused.** What worked becomes a finding with its steps.

**The manager's questions, for you to judge:**
1. **A match whose other member has no usable name** is left out of all three lists, and nothing says so. No writer of the app leaves a profile without one. Is silence right, or should the member still find the match, to end it?
2. **`matched_at` comes from the application's clock, a message's time from the database's,** and one list is ordered by both. Where the two run on different hosts, does that matter?
3. **`pending` on one card** says that one of the two has no chart. A visible profile has one, by its requirements. Is there any path, such as corrected birth details, on which it tells a viewer something of that person?

**Re-run, at least,** in a scratch copy of the code head, each package installed from its own lock (`pip install --require-hashes`; `npm ci --ignore-scripts`), under `env -i`, on Python 3.14.11 and Node 24.19.0:
- **The API,** `GLOW_ENV=test`: `manage.py check`, `makemigrations --check --dry-run`, `manage.py test tests` (1,176), `ruff check .`, `ruff format --check .`, `mypy`. **The proof:** its offline tests (541), Ruff and mypy. **The contract:** its Python tests (72), `npm run check --prefix packages/contracts` (1,534), and a second `npm run generate` that changes nothing. **The app:** `npm run check --prefix apps/mobile` (2,413). **The scans:** `python3 scripts/security_scan.py static`.
- **The discovery, chat and composed suites** (91, 89 and 57) on a throwaway PostgreSQL. In `Glow App - No Stream` no Docker daemon runs, and the binaries of version 16 stand in `/usr/lib/postgresql/16/bin`; CI has 17.11. If one runs, count also what `main` sends for the same list: the record says 14, 166 and 1,606 statements.
- **Reversals, on copies, thrown away afterwards:** at least twelve of the record's 35, across focus 1 to 5; then probes of your own.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a match missing or out of its place, a person lost between the two lists, a wrong band, or an answer the contract does not know;
- **a defect at a security boundary,** such as something of a person shown against their switch or after an end, a cause that can be told, a value in a log, or a lock out of its order;
- **a false claim that a decision or the merge would rest on:** a docstring, record, guide or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes, and, if it does, about how many lines its correction takes outside tests and Markdown.

**Two kinds of finding go first in your final message, and nowhere else,** under the heading "For the manager, before anything is written in public": a defect that is already on `main` and that this change does not fix; and anything that a stranger could use. The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 21. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower. **If your model refuses a part, say which part and go on with the rest.** That is a result, and no fault of yours.
- **Change nothing** in either repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub by the route your session has, and say which.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Local databases** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL on loopback or a Unix socket, with generated values and the run's identity on each database, no name of section 1 in any process's environment, and removed afterwards. Migrations reach it only through the proof's own commands.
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
git merge-base --all origin/main HEAD                 # one line: e170b3e4f45fb77de62a1459aa9a6d1d3a275062
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 8d9df9e3ff99ad9ca3b99adf79107898ae0426eb HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 8d9df9e3ff99ad9ca3b99adf79107898ae0426eb origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2027-01-01-ac3-a-servers-part.md | grep -c -E '^#+ Exact-head review of AC3-A'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the READMEs of `services/api`, `proofs/postgres-ordering` and `packages/contracts`; the brief; AC3-A's prompt and record; DM-157's report; ADR 0005; the register's OD-60, OD-102, OD-104 and OD-115 (`docs/continuity/owner-directions.md`); SV3-P's brief, D2 to D5, and SV4's, D5, D8 and D9; `docs/architecture/production-contracts.md` and `data-model.md`; and every path in your scope.

**The runs,** read from GitHub, each by its own conclusion and job by job: 53179604865 (event `push`, the code head, sixteen jobs: the run of record), 53181413072 (event `push`, the record alone), and the pull request's run on `<PROMPT_SHA>`. The gate's log also echoes its script, so its words alone show nothing. Then the open pull request from `claude/practical-maxwell-nw906f`, and Codex's answer there. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**, and whether anything has to be fixed before the merge;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class and size if any;
- the threat model, and your answers to the manager's three questions;
- the focus, item by item, with your verdict;
- **the attack, kind by kind:** what you tried, what came of it, what worked, and what your model refused;
- the checks, reversals and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
