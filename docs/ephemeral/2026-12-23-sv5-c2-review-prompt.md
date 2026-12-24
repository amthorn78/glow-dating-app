# SV5 C2 exact-head review prompt — the chart step and the proof, with a written threat model

- **Owner:** App Manager 16. Nathan starts this session manually, and relays its report.
- **Revision 1, 23 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 8: D11 to D14, C2's owned paths and acceptance check, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Exact-head review of C2", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. The text it was taken on says 16 files of application code; there are 13 (AM16-11).
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.97 (confidence 0.98); level probabilities low 0.00, medium 0.00, high 0.00, extra high 0.02, max 0.98. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.98, Opus 5.6 0.02, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.019, Fable 5.2 at max 0.951, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.010, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.000, Opus 5.6 at extra high 0.000, Opus 5.6 at max 0.019, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-23T18:24:24Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. The Dev Manager's pre-merge read follows this review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`; or Nathan's Codex environment (OD-43, OD-99), on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after C2's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of SV5 C2,** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** SV5 made one server of the app's slices (`services/api/glow_server/`) and one background worker. C2 is its last session, in four parts:
1. **The CI workflow:** a retry of one install that could never work after a time limit (DM-115, BB3); and, in the composed job, output scanned before it is shown, and the signing key masked.
2. **Three points of the worker** (DM-114): one failed wake-up no longer holds the later ones (R7); a member who reorders photos can no longer put off a photo's check (R6); a send answered with another message's receipt, or none, is an unknown outcome (M2).
3. **The chart step** (D12): the worker asks a chart provider about a member's birth details, and writes the result that makes a profile visible. The provider is a stand-in for development and test. Nothing calls the Human Design engine.
4. **The proof** (D14): the journey from sign-up to a delivered push, with the worker doing every provider step; two commands that let a web page run against the composed server (AC1, the next app work, needs them); and a search for deadlocks, with a planted control.

It runs in development and test only, on sample adapters. There is no deployment, live provider, HDE call or stored credential.

**What came before.** The Dev Manager approved the design and its later points (DM-107, DM-114, DM-115; the reports are in `docs/continuity/dev-manager/reviews/`). C2's prompt, `docs/ephemeral/2026-12-23-sv5-c2-prompt.md`, adds decisions of the manager's own, each marked "(this prompt)": judge those as you judge the code. The manager verified the code head and merged it into its branch. The run of record is 51400696916 (thirteen jobs). Yours is the first independent reading of this code, unless Codex answered.

**The code head under review is `220acca0895a38c335c1db3f670a8e899ec0ee80`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff 9c96de1b5cf2042935599dbaba9089f6b20d91dc 220acca0895a38c335c1db3f670a8e899ec0ee80`, its 32 non-Markdown paths, each changed function read in its whole module:
  - `services/api/`: the new `glow_profiles/chart.py` and `glow_domain/chart_fixtures.py`; `glow_server/` `worker.py`, `registry.py`, `adapters.py`, `samples.py`, `settings.py`; `glow_chat/delivery.py`; `glow_profiles/` `media.py`, `conf.py`, `events.py`, `requirements.py`; `glow_api/telemetry.py`; and `tests/`;
  - `proofs/postgres-ordering/glow_ordering_proof/`: the new `composed_serve.py` and `composed_code.py`; `composed_cases.py`, `composed_support.py`, `composed_suite.py`, `composed_scan.py`, `chat_cases.py`, `__main__.py`; and `tests/`;
  - `.github/workflows/foundation.yml`.
- **What it relies on,** read where it relies on it: `glow_profiles/` `tx.py`, `settings_store.py`, `recompute.py` and the birth input's writer; `glow_domain/provider_contracts.py` and `provider_fixtures.py`; every writer that locks an account, a birth input, a mapping or a profile; `glow_server/connections.py`; the chat provider's sample; `identity_scan.py` and the value scan in `profile_support.py`.
- **The Markdown, as claims about the code:** the guides the change touches, and the SV5 record's sections "C2" and "Manager verification of C2".
- **Out of scope:** SV5 A1 to C1 as merged, but where C2 meets them; allauth's upgrade (before AC1); the real chart adapter (P11B, A01); the Dev Manager's words.

**The threat model.** Write it in your report: **what the chart step writes, for whom and when, and what AC1's two commands open.** For each threat give the code that stops it and the test or run that proves it.
- **Assets:** a member's birth date, time and place; the chart's reference; who is shown to others, and when; a mailed sign-in code; the job's keys and passwords; the evidence itself: a suite that passes without having looked proves nothing.
- **Actors:** the member, on two devices or changing their mind in the middle of the call; staff who suspend in the middle of the call; a provider that answers late, wrongly, twice, about someone else, or with an exception nobody declared; a worker that dies between two of the step's statements; a web page, or another process, on the machine that runs the two commands; a later developer.

**The focus.** Give a verdict on each:
1. **What the chart step writes.** Can an answer reach another member, another revision, a suspended account, or a member whose consent is gone? Go through each fact it checks before the call and again under the locks, and the window between. Is its lock order the slices' own at every statement, the recompute's included? What is left when it stops after the call, or between the mapping and the commit?
2. **Whether every input ends.** For each answer and failure: what happens to the input and its event, and who asks again? Can an input that should resolve be left for good, by a consent given again, a suspension lifted, a policy's new version, or an event settled too early? Can a page of the sweep hold the others back?
3. **The pace, and the manager's finding,** below.
4. **Birth details.** Can a birth detail, a place, the reference or an account's identifier reach a log line, an exception's text, an event, a reason or a results file? Does the stand-in keep or tell anything of them?
5. **One failed wake** (R7). Do a foreign database, a busy lock and a lost session still end the pass at every place in it? What if a settlement committed and its answer was lost? Can the place the lane remembers skip an event for good, or make the loop run without its pause?
6. **The receipt and the reorder** (M2, R6). After five unknown answers the message is a dead letter, although the provider may hold it: what do its sender and its recipient see, and is that stated? Does any other caller rely on the recheck's old age test?
7. **AC1's two commands.** Can a request read a file outside the directory, get an API answer from a file, or a file where the API should answer? Can a page of the first address, or of another site open in the same browser, get a code from the second port, by any form of request a browser can send? Can either command run under other settings, or be reached from `glow_server` or the image?
8. **The journey and the deadlock search.** Does the journey prove that the worker alone made every provider step? Which writers of `services/api` does the search leave out? Would it find another lock order than the planted one: plant one or two of your own. Is it steady: could its least numbers, its 20-second waits or its 45 seconds fail a slow runner with nothing wrong?
9. **The failed run, and the suite's own corrections** (OD-21). Run 51393746500 failed because one of the suite's scans was not clean. The record gives the cause as a finding by reproduction: a request that took 40.7354 ms prints a held latitude. Judge that explanation, and what was changed: the suite's clocks, a withheld run's fixed words, the log records it had not scanned since A2, and how the nested-writer cases count a waiting statement. Does any of them make a scan or a case weaker than `main`'s?
10. **The workflow.** Read its whole diff and the steps' logs. Does the retry end only what the first attempt left? Can the retry pass with a browser that does not work? Can the step that scans before it shows lose a failure, or show a value? Is the key's mask complete, and is anything of it in the log? Is each sentence of the CI policy's two changed paragraphs true?
11. **Nothing weakened, and the words.** Compare each earlier test and case with `main`'s. Could each new one fail for the reason it names? Is any sentence in the guides, the docstrings or the record false?

**The manager's finding, for you to judge.** Confirm or refute it, and say whether it is in a correction class and what the smallest right fix is:
- **A chart wake that always raises asks the provider again at every pass, with no wait.** `_page` goes on behind the last failed wake and, with nothing behind, begins again at the first; so up to five such events are each tried about once a second, for as long as they raise. By calling the lane: one event, 60 calls in 60 passes; five events, 300; twelve, 240. The record says "about every second pass", and `configuration.md`'s 300 an hour holds for the sweep only. What raises is an exception the adapter does not declare. The stand-in declares all of its own, so nothing meets it today. The chart's state sweep would find such an input a minute later in any case. DM-114 wants a failed wake to stay `pending`, and does not say how often it is tried. The photos' steps have had the same pace since C1.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (1002 tests, 2 skipped where there is no Git history), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (495), `ruff` and `mypy`.
- **Reversals, on copies, thrown away afterwards:** at least ten of the record's, across the chart step, the wakes, the receipt, the two commands and the scans; then probes of your own for focus 1, 2, 5 and 7.
- **The chat and composed suites** (80 and 46) on a throwaway PostgreSQL under P06.DB's D4, if Docker or a PostgreSQL binary allows, with your own changes in the middle of the chart's call and your own planted lock orders. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a profile shown without its requirements, or an input or an event left for good that should end;
- **a defect at a security boundary,** such as birth details used after the consent is gone, an answer written for someone else, a code a page can read, or a value that can be printed;
- **a false claim that a decision or the merge would rest on,** a suite that passes without having looked among them.

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 16. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including your own tool's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name in the process's environment, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.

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
3. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name. Record the versions of Python (`python3.12`; 3.12.14 is the pinned one) and Docker.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 9c96de1b5cf2042935599dbaba9089f6b20d91dc
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 220acca0895a38c335c1db3f670a8e899ec0ee80 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 220acca0895a38c335c1db3f670a8e899ec0ee80 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Exact-head review of C2'   # must print 0
```

If any check fails, stop and report: the prompt is stale if its commit is not on the live branch, a non-Markdown path changed there after the code head, or this review is already recorded.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`; `docs/operations/configuration.md`, `observability-and-workers.md`, `local-development.md` and the CI policy;
- the brief's D3, D4 and D11 to D14, "Owned paths", "Exclusions", "Acceptance checks" and "Review plan"; C2's prompt;
- DM-107's report, what it says of the chart step, D14 and AC1; DM-114's, on R6, R7 and M2; DM-115's, sections 5 and 6;
- the SV5 record's section "C2", to its end;
- every module in your scope, whole.

**The runs,** read from GitHub: 51400696916 (C2's code), 51393746500 (the failed one), 51379612220 (the retry shown), and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one, and that yours is then the only independent reading of this code.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any; the manager's among them;
- the threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
