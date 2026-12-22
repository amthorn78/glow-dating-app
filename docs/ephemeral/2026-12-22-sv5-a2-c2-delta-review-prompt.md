# SV5 A2-C2 and A2-C3 delta review prompt — the corrections after A2's exact-head review

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 2, 22 December 2026.** Revision 1, for A2-C2 alone, was never given: Codex's P1 on `8800ec0` gave a second correction, A2-C3, and this revision covers both.
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), D3, D5, D8's last paragraph, A2's owned paths and acceptance. The form of the correction: the SV5 record, "A2-C2" and "A2-C3", and DM-110.
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Delta review of A2-C2 and A2-C3", with a disposition for each finding, and in the brief's "Sessions".
- **Why a delta review:** the two corrections are 53 non-test lines together, within the 60 of the manager workflow, step 6; Dev Manager 8 confirmed a delta review for A2-C2 on that count (DM-110).
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at high.** Effort score 2.21 (confidence 0.79); level probabilities low 0.00, medium 0.02, high 0.75, extra high 0.23, max 0.00. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.007, Fable 5.2 at extra high 0.002, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.019, Opus 5.6 at high 0.728, Opus 5.6 at extra high 0.223, Opus 5.6 at max 0.000, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.015, Opus 5.6 at extra high with ultracode 0.005, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-22T18:47:26Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Dev Manager 8's pre-merge read follows (D-07).
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after PR66's run and Codex's review of the commit that holds this prompt.
- **Deletion condition:** prune after A2's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **delta review of SV5 A2-C2 and A2-C3** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of two small corrections at one exact head. Nathan Amthor, its owner, started you manually. This prompt is revision 2, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** SV5 A2 built the composed server, `services/api/glow_server/`: one server of the app's slices, for development and test, which only its own loader may start and which connects only to the app's own database. Its exact-head review (of `8e4e8af`) read the whole of it and asked for changes, narrowly, with none blocking. Codex found one of them too. Dev Manager 8 gave the correction's form (DM-110), and A2-C2 made it, in one commit (`fb438b9`). Codex then found that the loader copied inherited values before it refused their names; A2-C3 corrects that (`a9e2595`).

**The code head under review is `a9e2595d4c2b6f55394d7b24e473bad3a9ec3e2b`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff 18de781bed149e36aa6990371b698338f0c72ce6 a9e2595d4c2b6f55394d7b24e473bad3a9ec3e2b`, the nineteen paths below (the rest of that diff is the manager's records), **each read as it stands at the head, not the diff alone**:
- `services/api/glow_server/`: `loader.py`, `runtime.py`, `secret_files.py`, `database/base.py`;
- `services/api/glow_identity/adapter.py`;
- the API's four changed test files and the proof's three;
- `proofs/postgres-ordering/glow_ordering_proof/`: `environment.py`, `composed_cases.py`, `identity_cases.py`;
- the four guides, as claims about the code, and the SV5 record from "A2-C2" to its end.

**What it relies on,** read where it relies on it: Django 5.2.17's PostgreSQL backend and `BaseDatabaseWrapper`; psycopg 3.3.6 and libpq's `require_auth`; Gunicorn 26.2.0's arbiter, its `systemd` module and its control socket; allauth 65.21.1's rate limits and reset flow; the rest of `glow_server`.

**Out of scope:** what the corrections do not touch. The first review's other findings are carried, with their homes, in that review's section of the record.

**The focus.** Give a verdict on each:
1. **The host.** Does `SOCKET_DIRECTORY`, matched whole, leave any value that the driver would take for more than one place, or for a place that is not this machine? Do the server's and the proof's checks agree?
2. **How the password is given.** With `require_auth` in the driver's parameters, can any server, or any setting, obtain the password, or an MD5 of it, or a connection without SCRAM? Does anything after that line change or drop it? Is a proper SCRAM server always admitted?
3. **A failed set-up.** After an exception at any point of `connect`, is the connection closed and none kept, in a thread, on a reopened connection, and where closing itself fails? Is the original exception the one raised? Does an unreachable server, or the identity's own refusal, still behave as before?
4. **`OPTIONS`.** Is the closed list read before anything is dialled? Can another setting of `DATABASES` name another route (`HOST`, `PORT`, `TEST`, `CONN_*`, a second alias)?
5. **The secret files.** Does `O_NONBLOCK` change how a regular file is read? Is every other thing in a slot's place still refused, without waiting?
6. **The command line.** Are both of Gunicorn's doors shut? Is there another: a variable, a file in the working directory or the home, a signal? Is `--no-control-socket` read as meant?
7. **The reset and the count.** Does a reset clear exactly the address's own count, for every address of the account, and leave the network address's? Is the setting's text always parsed as allauth parses it, with a space, another order, no such rate, or the limit set to nothing? What happens to the reset if this method raises?
8. **What the loader reads** (A2-C3). Is any value read, before a refusal or in an admitted start, but those of the server's own names? Does `validate_profile` still judge every name and value it judged before, an `EXPO_PUBLIC_` or an unknown `GLOW_` name included? Does the new test see every route? After an admitted start, `runtime.py`'s `main` hands Gunicorn `dict(os.environ)`, as the served runtime does: say whether that is more than what any child process inherits.
9. **The tests and the words.** Does each new test fail for the reason it names, and pass for no other? Is any earlier assertion weaker? Is the listener's test sound on a slow runner, and does it leave no thread or socket behind? Is any sentence in the guides, the docstrings or the record false?

**A short threat model** in your report: for each of the eight changes, who could use the fault, what stops them now, and the test that proves it.

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py test tests` (918 tests, 2 skipped in a shallow clone), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test` (470), `ruff` and `mypy`.
- **Reversals, on copies:** at least six of A2-C2's and A2-C3's own, then probes of your own for focus 1 to 4, 7 and 8.
- **The composed and identity suites** on a throwaway PostgreSQL under P06.DB's D4, if Docker allows. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is a defect in application behaviour, a defect at a security boundary, or a false claim that a decision or the merge would rest on. A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, under its own heading, "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 15. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including Claude Code's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): Docker, loopback only, generated passwords, the run's marker or identity on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name present, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:** `for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done`. If any is present, stop and report.
2. **No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set:** `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'`. If any is present, stop and report.
3. **AWS and GitHub token names may be present** (OD-76). Record which. Never read, print or use their values.
4. **The toolchain:** `python3.12` (3.12.14), Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`; Docker if present. Record the versions.
5. **A clean process environment** for every repository command: `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 2d8dbe8167b927e331e29ab92f53f9340cb96c84
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet a9e2595d4c2b6f55394d7b24e473bad3a9ec3e2b HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet a9e2595d4c2b6f55394d7b24e473bad3a9ec3e2b origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git diff --quiet 8e4e8af6b42c01b9ddbdf2383d53100aa8652611 18de781bed149e36aa6990371b698338f0c72ce6 -- . ':!*.md' && echo "the correction starts from the reviewed code"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Delta review of A2-C2'   # must print 0
```

If any check fails, stop and report. Then **count the corrections' non-test lines** yourself, with `git diff --numstat 18de781bed149e36aa6990371b698338f0c72ce6 a9e2595d4c2b6f55394d7b24e473bad3a9ec3e2b`, in every file but Markdown and tests (the proof's modules count as tests). More than 60: stop and report, because a delta review is then not enough.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; `docs/operations/configuration.md`, "The composed server's loader"; the brief's D3, D5 and D8; DM-110's report; the SV5 record's "Exact-head review of A2", and from "A2-C2" to its end; every path in your scope, whole.

**The runs,** read from GitHub: 51123512703 (A2-C2), 51136849532 (A2-C3) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then Codex's review of `<PROMPT_SHA>`, and any thread on pull request 66.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the short threat model, and the line count;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's reviews as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
