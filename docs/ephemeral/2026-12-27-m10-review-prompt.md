# M10 exact-head review prompt — the app on Python 3.14

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 27 December 2026.**
- **Durable brief:** [M10 — The app moves to Python 3.14](../planning/m10-python-3-14.md), revision 2, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the M10 record, "Exact-head review of M10", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.79 (confidence 0.68); level probabilities low 0.00, medium 0.01, high 0.28, extra high 0.62, max 0.09. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.08, Opus 5.6 0.91, Sonnet 5.6 0.01, Haiku 5.5 0.00 (confidence 0.88). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.001, Fable 5.2 at high 0.022, Fable 5.2 at extra high 0.049, Fable 5.2 at max 0.007, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.009, Opus 5.6 at high 0.250, Opus 5.6 at extra high 0.553, Opus 5.6 at max 0.080, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.005, Opus 5.6 at extra high with ultracode 0.011, Opus 5.6 at max with ultracode 0.002, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.003, Sonnet 5.6 at extra high 0.006, Sonnet 5.6 at max 0.001, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-27T03:15:17Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Its pre-merge read follows (D-07).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), but for the manager's own work on AC2's brief, which is Markdown (D-06). It comes after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after M10's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **exact-head review of M10,** the Glow app's move from Python 3.12 to 3.14, in the repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-27-m10-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What it is.** The server, its checks, its container image and the setup script of its work environments run on Python 3.14.11 in place of 3.12.14 (OD-118). **It claims that no package moves to another version, and that nothing which a member, an operator or a client meets changes.** One session built it, in three code commits: the move, the formatter alone, and one assertion more. The manager verified it. Yours is its first independent reading.

**Why it matters.** Everything after it is built and tested on this version, and Glow launches with it. The suites pass on it. So the main question is the one that they cannot answer: **what did 3.13 or 3.14 change that a passing test does not show?** The second is the setup script, which runs as root in each new environment before anything else.

It runs in development and test only, on made-up people. There is no deployment, live provider, HDE call or stored credential.

**The code head under review is `c808ca0d0f6a6c20e5e128dae251f06641e852e3`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff e7f47545ef4b604261f1b3384f36073b9f8c30f8 c808ca0d0f6a6c20e5e128dae251f06641e852e3`, its 47 non-Markdown paths:
- **the move,** 20 files (`1a4d606`): `.github/workflows/foundation.yml`; `Dockerfile`; `scripts/` `bootstrap-toolchain.sh` and `container_smoke.py`; in `services/api/` `.python-version`, `pyproject.toml`, two locks, `dependency-inventory.json`, two docstrings (`glow_server/settings.py`, `glow_discovery/keys.py`) and three tests; in the two proofs `pyproject.toml`, two locks and two tests;
- **the formatter alone,** 28 files and 37 lines (`0767f4c`), each from `except (A, B):` to `except A, B:`;
- **one assertion more** (`c808ca0`), in `test_dependency_pins.py`;
- **the words, as claims, at `<PROMPT_SHA>`:** the 12 guides that change, and the record, `docs/testing/evidence/2026-12-27-m10-python-3-14.md`, whole, with the manager's verification.

**What it relies on,** read where it relies on it: `services/api/glow_server/` (the server's start, the worker, its threads and signals, its connections, its logs), `runtime.py` there and in `glow_api/`, `services/api/tests/test_toolchain_pins.py`, `scripts/change_scope.py`, and Python's own "What's New" for 3.13 and 3.14.

**Out of scope:** the choice of the version and that no package moves, which are Nathan's and the Dev Manager's; `allauth`'s upgrade; `glow_api/runtime.py`'s own carried entry; HDE; and **the concurrency run's waits for locks,** which are an item of their own (M11). If `storm.every_writer_at_once_and_no_deadlock` fails for you by a wait that met its time limit, say so in one line, with the count, and make no finding of it. Any other failure of that case is a finding.

**The focus.** Give a verdict on each:
1. **What a passing test may not show.** Read what 3.13 and 3.14 changed against the code. Among them: how threads and processes start, stop and take turns in the worker and under Gunicorn; signals and shutdown; the garbage collector; the certificate checks that are stricter since 3.13, and each place where the app will call outside; annotations that are evaluated late; what an uncaught error, a traceback or a warning prints now, against what a log or a job's output may show; and every module of the standard library whose defaults moved. Say for each what you read, and what only integration can show.
2. **The sources.** Where does each download and each digest come from: Python's archive, the image and its amd64 member, `actions/setup-python`'s build, and uv's wheel? Check each at its source yourself. Does any step still take something that is not pinned?
3. **The locks.** Compile all seven yourself with the pinned uv, for 3.12 at `main` and for 3.14 at the head. Is `typing-extensions` the only package that goes, and from two locks only? Does anything that is installed from those two still need it?
4. **The formatter's commit.** Run it again, and compare the parsed code of each file. Does anything still run one of those 28 files with a Python older than 3.14: a job's first steps, a script, a guide's command, a session's own tool?
5. **The setup script.** Does uv follow every trust rule that the script states for the rest: the hash before anything is unpacked or run, the tree's owner, permissions and links, an interrupted run, a second run, an unsafe folder? What does the link that takes the place of the container's own `uv` change for anything else there? Run it from nothing, a second time, and with a wrong hash.
6. **The tests.** Compare each changed test with `main`'s: is any assertion gone or weaker? Is any suite's count lower, or anything newly skipped? Would a version left behind anywhere be seen, by a test or by CI?
7. **The words.** In `CLAUDE.md`, the CI policy, the manager workflow and the next-manager start prompt, did anything change but the version and the command's name? Is any sentence of the guides, the comments, the docstrings or the record false, or stronger than what was shown? What still says 3.12, and is it right to?

**The manager's questions, for you to judge:**
1. **No test holds uv's version in the setup script to the one that the API's README names.** The script's own check would stop a wrong wheel. The manager carries the test to the next change of `test_toolchain_pins.py`. Is that right?
2. **The proofs' `requires-python`** is read by nothing: neither is installed as a package. Is that worth more than a line in the record?
3. **The ordering job** took 636 seconds in one run and 431 in the next, and the session compared both versions side by side. Does the evidence support "the runner, and not the interpreter"?

**A short threat model** in your report: what a changed download, a changed interpreter default or an older interpreter could do, to the setup, to CI and to the server; what stops each; and what nothing stops.

**Re-run, at least,** in a scratch copy of the code head, under `env -i`, on Python 3.14.11, each package in an environment installed from its own lock (`pip install --require-hashes`; `npm ci --ignore-scripts` in `proofs/stream-chat`, whose tests need Node and its packages):
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test tests` (1134 tests), `ruff check .`, `ruff format --check .` and `mypy`.
- **Both proofs:** their offline tests with `GLOW_ENV=test` (530 and 648), `ruff` and `mypy`. **The contract's** Python tests (66). **`scripts/`:** its tests (32), on 3.14 and on an older `python3`.
- **The image,** through `scripts/container_smoke.py`, if Docker runs.
- **At least two database suites,** whole, on a throwaway PostgreSQL, the composed one among them, if one can run where you are. It is informational; CI's runs are the runs of record.
- **Reversals, on copies:** at least four of the record's, then probes of your own for focus 1, 5 and 6.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is a defect in application behaviour, a defect at a security boundary, or a false claim that a decision or the merge would rest on: a docstring, record, README or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried. A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, and nowhere else, under the heading "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 18. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean. Run the setup script only with a folder of your own, and its links only in a home folder of your own: never into the environment that you run in.
- **Network:** python.org and its documentation, nodejs.org, PyPI and `registry.npmjs.org`, for pinned downloads and locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, for the two images that the repository pins; GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL, from the image the workflow pins or a local binary, on loopback or a Unix socket, with generated values, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.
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
3. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name.
4. **The pinned Python is 3.14.11, and your environment may still have 3.12.14.** Build 3.14.11 with the change's own setup script, `scripts/bootstrap-toolchain.sh`, once you have read it: `--prefix <a folder of your own> --no-link`. Record the versions of Python, uv, Node and npm, and of Docker and PostgreSQL where you run them.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: e7f47545ef4b604261f1b3384f36073b9f8c30f8
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet c808ca0d0f6a6c20e5e128dae251f06641e852e3 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet c808ca0d0f6a6c20e5e128dae251f06641e852e3 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-27-m10-python-3-14.md | grep -c -E '^#+ Exact-head review of M10'   # must print 0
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

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief, whole; the Dev Manager's note, `docs/continuity/dev-manager/reviews/2026-12-26-owner-direction-python-3.14.md`, sections 2 to 4; the session's prompt, `docs/ephemeral/2026-12-27-m10-prompt.md`; the record, whole; and every path in your scope but the formatter's, which you compare by script and read where focus 1 or 4 leads you.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52045502430 (commit 2), 52046688590 (the code head), `main`'s 52042229691 beside them, and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then the open pull request from `claude/practical-maxwell-nw906f`: any review thread, and Codex's answer to the manager's request for `<PROMPT_SHA>`. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the short threat model, and your answers to the manager's three questions;
- the focus, item by item, with your verdict; for the first, a table of what you read of 3.13 and 3.14 and what you found in the code;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs, the pull request and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
