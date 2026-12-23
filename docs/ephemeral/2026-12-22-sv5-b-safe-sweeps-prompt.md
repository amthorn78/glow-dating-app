# SV5 B prompt — the safe sweeps, the connections' timeouts and the retention

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 1, 22 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), D9 and D10; B's owned paths and acceptance check.
- **Where the result goes:**
  - the session's code on its own branch, and a section "B" in `docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md`;
  - the run of record: the Foundation run on its last code commit;
  - the manager adds its verification to the record, and records the outcome in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3.38 (confidence 0.58); level probabilities low 0.00, medium 0.00, high 0.06, extra high 0.50, max 0.44. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.29, Opus 5.6 0.71, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.61). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.017, Fable 5.2 at extra high 0.142, Fable 5.2 at max 0.125, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.003, Fable 5.2 at max with ultracode 0.003, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.042, Opus 5.6 at extra high 0.348, Opus 5.6 at max 0.306, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.001, Opus 5.6 at extra high with ultracode 0.007, Opus 5.6 at max with ultracode 0.006, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between max and extra high. Sent 2026-12-22T19:56:27Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: D9 and D10 were read as DM-107, DM-108 and DM-111, and this prompt authorizes no stored credential and no live provider action. What the prompt adds to the brief is marked "(this prompt)", for the pre-merge read.
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only; this work needs nothing from it (OD-74).
- **It runs alone** (OD-29). Then, in order: the manager's verification; a pull request, its run and Codex's review; B's exact-head code and security review, with its threat model (the token's custody under every failure, and what a retention sweep may never remove); any correction under D-07; the Dev Manager's pre-merge read; the merge.
- **Deletion condition:** prune after B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<START_SHA>` with the full SHA of the manager-branch commit that holds this revision, and run its start gate against the live branch.

---

You are the **implementation session for SV5 B**, for the Glow dating app, in the public repository `amthorn78/glow-dating-app` (public for now; OD-51). Nathan Amthor, its owner, started you manually; you are not the manager. This prompt is revision 1, from commit `<START_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need.

**What B is.** The third of SV5's four sessions. It makes the background clean-up safe to run against a database whose connections can drop, before session C builds the worker that runs it:
- **D9:** the notification sweep keeps every push-token reference in a row, at every step and after every failure;
- **D10:** a usable connection for each pass; timeouts, keepalives and a connection's lifetime, for the server and for the worker; one answer to a member when a timeout ends a request; and the retention sweeps that keep four tables from only growing.

There is no deployment, live provider, HDE call, stored credential or worker. **Nothing but the proof runs the sweeps until B merges** (DM-106, AS2), and nothing schedules them until C.

**The brief is the specification:** D9, D10, B's owned paths, "Exclusions", B's acceptance check. Much of it is the Dev Manager's words (DM-107, DM-108, DM-111). Follow them exactly. Where this prompt summarizes the brief, the brief wins. Where it adds to it, it says "(this prompt)".

**What came before.** `main` is at `3904697`: SV1 to SV4, SV5 A1 (the sample adapters' guard) and SV5 A2 (the composed server, `services/api/glow_server/`; PR66). The manager branch has changed only Markdown since.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:**
   ```bash
   for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
   ```
   If any is present, stop and report.
2. **No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set:** `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'` prints names only. If any is present, stop and report.
3. **AWS and GitHub token names may be present** (OD-76). Record which, by name only. Never read, print or use their values, or pass one to a repository command.
4. **The toolchain:** CPython 3.12.14 as `python3.12`; Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`; Docker if present. Record the versions.
5. **A clean process environment** for every repository command: `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables (`docs/operations/local-development.md`). An install adds the proxy and CA variables by reference.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch -C <your session branch> <START_SHA>     # your branch starts at this prompt's commit
git rev-parse HEAD                                   # must print <START_SHA>
git merge-base --is-ancestor <START_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git merge-base --is-ancestor 3904697def7937a8338f935416c9af0b37d99361 HEAD && echo "PR66's merge present"
git diff --quiet 3904697def7937a8338f935416c9af0b37d99361 HEAD -- . ':!*.md' && echo "main's code"
git diff --name-only <START_SHA> origin/claude/practical-maxwell-nw906f -- services proofs packages apps .github docs/operations docs/architecture docs/planning/sv5-composed-server-worker.md   # must print nothing
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c '^## B$'   # must print 0
```

If a check fails, stop and report. The prompt is stale if its commit is not on the live branch, if an owned path or the brief changed there since, or if B's work already exists.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`, any nested `AGENTS.md` on your paths, `services/api/README.md`, `proofs/postgres-ordering/README.md`, `docs/operations/configuration.md`, "The composed server's loader";
- the brief, whole; DM-107's report, its AS2-related parts and what it says of D9 and D10; DM-111's report, sections 3, 6 and 7;
- the carried-items file: "Carried to SV5", "Carried to SV5 B", and "Carried from B2's post-merge exact-head review", its SV5 precondition;
- `glow_notifications/`, whole; `glow_persistence/models.py` (`PendingTokenDiscard`, `ChatIdentity`, `OutboxEvent`, `IdempotencyRecord`) and `idempotency.py`; `glow_chat/reads.py` and `route_reads.py` where they read `message_submitted` (not yours to change); `glow_profiles/tx.py`; `glow_chat/contract.py`; `glow_domain/chat_projections.py`; `glow_server/`, whole;
- the chat suite's sweep cases and `chat_support.py`'s simulated failures; the composed suite; their offline tests;
- Django 5.2.17's connection handling (`close_if_unusable_or_obsolete`, `is_usable`, `ensure_connection`), its database sessions and cache backends; psycopg 3.3.6's and libpq's `options` and keepalive parameters.

## 3. What to do

Items 1 to 4 are the work. Item 5 is what the files you open bring with them.

**1. The connections** (D10's first three points; AX1e; AX3a).
- **The timeouts and keepalives,** in the connection's own options, added by the backend (`glow_server/database/base.py`) beside `require_auth`, never by the settings' `OPTIONS`.
  - Two sets: the server's and the worker's (5, 15 and 30 seconds, provisional). Hold both in one place that needs no driver, so that the chat suite's cases can run under the worker's (this prompt).
  - **The server's always end before its own request timeout,** the lock's first, whatever `GLOW_PROVIDER_TIMEOUT_SECONDS` is (1 to 30). State the rule you chose, and show it at 1, 10 and 30.
  - **Neither set applies to the migration command.** Say how, and show it.
  - They stay above the longest wait a reviewed case relies on: your sweep of the suites names that wait.
- **A connection's lifetime:** `CONN_MAX_AGE` and `CONN_HEALTH_CHECKS`, named for the server and for the worker. The identity check still runs on every new connection.
- **The helper:** one function that gives a usable connection by asking the connection itself (`is_usable()`), for each pass of a sweep and for each step after a provider call. The worker (C) will call it for every consumer.
- **A failed set-up** (N1, N2): `connect` takes the driver's connection off the wrapper, closes it inside `contextlib.suppress(Exception)`, and raises the first exception again. Show it for a second thread on another thread's wrapper, for a close that fails too, and for `KeyboardInterrupt` (N4's `BaseException`).

**2. The notification sweep** (D9, form (i)). As the brief writes it, step by step. In particular:
- the key changed and `updated_at` stamped in **one committed statement**; no row changed means the sweep goes on; then the registrations read; then the store; then the row deleted;
- the sweep goes by `updated_at`, oldest first, so that a row the store keeps refusing waits its turn again;
- `_again`, `_after_failed_delete`, `_duplicate`, the counts `rewritten`, `lost`, `discards_failed` and `discards_left`, and the custody exception **in all six homes** (D24 in the SV4 brief is not yours: give the manager its new words) go;
- the new counts say only what the sweep knows; an unknown outcome is counted as unknown;
- every pass, and every step after the store's answer, starts with a usable connection.

**3. What a member is told when a timeout ends a request** (D10).
- `OperationalError` and `InterfaceError` get one answer on every Glow route: 503 `provider_unavailable`, retryable. A deadlock's, an integrity error's and `transaction_open`'s stay as they are.
- **Everywhere it can surface** (this prompt): in chat's and F12's own mapping (`chat_projections.error_for`, `glow_notifications/contract.py`'s `refusal`), and where it is raised outside a slice's transaction, such as the read of the session or a read before the locks. There it is an uncaught error today, which the composed server answers with 500, not retryable: `glow_server/answers.py` gives that kind of error the same 503.
- **An adapter that is not configured** gets one answer, not retryable, for photos as for chat and F12 (`no_media_ports`); or say why they differ.
- Nothing is stored by a request that ended this way, and the same command under the same key then succeeds. Show it on the database for one route of each slice, with a lock really held.

**4. The other sweeps** (D10), in `glow_server/`, each its own short transactions, 500 rows per run, with counts only, and one management command (this prompt: refused, like every command, outside the loader):
- expired `IdempotencyRecord` rows; expired `django_session` rows; expired rows of `glow_server_cache`;
- `delivered` outbox events 30 days after they settled, with their ledger rows. **`message_submitted` and `dead_letter` are never removed.** Make the exceptions a closed list that a new event type cannot fall outside of by accident: say what a type the code does not know gets, and why.
- **History reads the same before and after,** shown through the chat routes: the page, the list, the unread count and the read cursor.
- Say for each table what else refers to a removed row, and what a run that stops half way leaves.

**5. Carried entries, only in a file you change for items 1 to 4** (DM-111). Take each one below whose file you open; leave the rest and say so:
- `glow_server/runtime.py`: **the environment `main` passes on** (the carried-items file gives the names; each read by its own name, no other value read), and with it ER-9's other half: the three refusals that need no secret come before the secret files are read. These two you take in any case, since C starts a process of its own from here;
- `glow_server/settings.py`: `X_FRAME_OPTIONS` has no middleware to send it (ER-11): add the middleware or remove the setting, and say which and why;
- `glow_domain/chat_projections.py`, line 17 (A2R-13); `ChatIdentity`'s docstring in `models.py`;
- a docstring of ER-15's list in a file you change; `test_server_settings.py`'s comparison of a set with its own length, and the unpinned list of database aliases (ER-16);
- the composed suite's named gaps (ER-14), only where your own cases touch them.

**6. The guides:** `configuration.md` (the timeouts, the lifetime, the sweeps' command and bounds), `data-model.md` (retention, the sweep's custody, `updated_at`), `production-contracts.md` (the custody and the retryable answer), the two READMEs.

**Owned paths** (you change only these):
- `services/api/glow_notifications/sweeps.py`, `persistence.py` (its custody paragraph), `contract.py`, and the sweep's management command;
- `services/api/glow_persistence/models.py`, docstrings only;
- `services/api/glow_server/`: the connection helper, the timeouts, the new sweeps and their command, `database/`, `settings.py`, `runtime.py`, `answers.py`, and `loader.py` only if the timeouts need it;
- `services/api/glow_domain/chat_projections.py`; `services/api/glow_profiles/views.py`, for the one answer of a missing adapter only (this prompt);
- `services/api/tests/` and `proofs/postgres-ordering/tests/`: your new tests, and the earlier tests listed below;
- `proofs/postgres-ordering/glow_ordering_proof/`: `chat_cases.py`, `chat_support.py`, `chat_settings.py`, the composed suite's modules, and `row_locks.py` or `account_lock_scan.py` only if a new statement needs an entry;
- `docs/operations/configuration.md`, `docs/architecture/data-model.md`, `docs/architecture/production-contracts.md`, `services/api/README.md`, `proofs/postgres-ordering/README.md`;
- the record, section "B" only.

**Not yours:** the brief, the SV4 brief, the handoff, the review log, the carried-items file; `glow_api/`; `glow_chat/contact.py`, `reads.py` and `route_reads.py`; SV2's and SV3's writers; the deliverers; contracts' schemas; a migration (D9 and D10 need none: if you find they do, stop); the workflow; the locks; `apps/mobile`; `proofs/stream-chat`; and every other path.

**Earlier tests expected to change** (the manager's sweep, by a trial of the small changes and a search for the sweep's old steps). Every assertion they make stays, unless this list says otherwise:

| Test | Why |
|---|---|
| API `test_notifications_delivery_offline.py`: `test_the_pending_discards_three_steps`, `test_a_failed_deletes_rewrite_reads_only_the_references_duplicate`, `test_every_step_is_bounded_and_the_bounds_are_the_prompts` | They pin the old steps from the source. The first two are replaced by tests of D9's steps |
| API `test_chat_reads.py`, line 382; `test_chat_routes_offline.py`, line 260 | `OperationalError` answers `provider_unavailable`, retryable |
| API `test_sample_adapters.py`, line 718 | `no_media_ports` is not retryable |
| API `test_server_identity.py`, `BackendSourceTests`: `test_a_connection_whose_set_up_fails_is_closed`, `test_the_password_is_only_ever_given_by_scram` | They pin `connect` and the driver's parameters from the source |
| API `test_server_settings.py` | The connection's lifetime, and ER-16's two points if you take them |
| API `test_server_runtime.py` | The environment passed on, and the order of the refusals |
| Proof `test_chat_offline.py`: the pinned case names and count (65) | The cases below |
| Proof `chat_cases.py`: `b2c1.a_delete_whose_commit_answer_was_lost_writes_the_row_again`, `b2c1.a_delete_that_failed_before_its_commit_leaves_its_row`, `sweeps.a_failed_discard_is_written_again_under_a_new_key`, `sweeps.a_failed_read_writes_the_row_again`, `sweeps.a_handle_removed_before_its_save_refuses_the_save`, `sweeps.a_held_reference_is_removed_and_not_discarded`, `sweeps.a_save_before_the_sweeps_delete_wins`, `sweeps.stop_at_their_bound` | Rewritten for D9, **not dropped**: each failure or race they show stays shown |
| Proof `chat_support.py` | Its simulated failures name the old statements |
| Proof `test_composed_offline.py` and the composed suite's count (16) | Your new cases |

**Your own sweep:** before you change anything, search the API's tests, the proof's source and tests, the workflow and the guides for each name, statement, count and sentence B changes, and record what you find. Handle a further test the same way if its assertions all stay. If one must weaken, stop.

**The database cases you owe at least** (B's acceptance check and D9, D10):
- a connection **really dropped** (`pg_terminate_backend`, not a simulated error) before the read of the registrations; during a store call that fails; and after the store's answer, before the row's delete; a half-open connection ended by the timeout. Each under the worker's own connection settings, each leaving the reference in a row or discarded, and the next run finishing it;
- step 1's two failures: its answer lost after the commit, and an error before it;
- a row the store keeps refusing does not keep 500 others from their turn; a run that stops between steps 1 and 3;
- a save that holds the old key, before and after step 1;
- the retention sweeps, with the two exceptions, and history the same;
- the timeouts: a lock held against one route of each slice; the worker's three; none on the migration command.

## 4. Stop rules, pushes and limits

**Stop and report, with no further change, if:**
- the work needs a path outside the list, a migration, a contract's change, a new package or the workflow;
- a test would be weakened or deleted, or an earlier assertion would change in a way the table does not name;
- a reference could be in no row at any step; or a value of a secret, a token or a reference could reach a log, an error or a test's output;
- a row of `message_submitted` or `dead_letter` could be removed;
- the served runtime, its three routes or the image would change;
- a timeout would end a wait that a reviewed case relies on;
- a job no longer fits its `timeout-minutes`.
- **If the work is larger than one session can finish and check well,** stop at a clean point and say so. Items 1 and 2, with their cases, come before 3, and 3 before 4.

**Pushes.** Push only your own session branch, with `git push -u origin <branch>`. Never push `main`, the manager branch or `claude/dev-manager`, and never delete a branch.
- After you push a code commit, push nothing more until its Foundation run has finished: a newer push cancels it, and the run of record is lost. Push your records commit after that.
- The workflow runs on pushes to `claude/**` and `ccr-**`. If your branch is named otherwise, no run starts; say so.
- If the run stays `queued` with no jobs for 30 minutes, do not re-run, dispatch or push to start it, and ask no one to (OD-58). Record it, push your records commit, and report.
- If the run fails, read its log. If your own change caused it, you may fix that and push a new code commit, and your report names both runs. Otherwise stop and report. Never re-run it.

**GitHub** is read only beyond your pushes: no pull request, comment, review, dispatch or setting. Change nothing in Notion.

**A defect you find outside your paths** that is already on `main` goes in your final message only, under its own heading, "For the manager, before anything is written in public", and not in a commit, a branch name or a file. The repository is public.

**Network:** PyPI and npm, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image the workflow pins; GitHub.

**Local database runs** are allowed only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`, its four conditions): a throwaway PostgreSQL from the pinned image, on loopback, with a generated password and the run's marker or identity, removed afterwards. They are iteration, not evidence. Migrations reach it only through the proof's own commands.

**Never:** dump the environment, or print, log or commit a credential, password, marker, token or key; call a provider or HDE; connect to any database but such a throwaway one; run `playwright install`, `eas`, a native build or `manage.py migrate`.

## 5. Checks, then the report

- **The trusted classifier,** from `main` (`3904697def7937a8338f935416c9af0b37d99361`), extracted outside your checkout, in a full clone, run with `python3 -I`: `change_scope.py --base 3904697def7937a8338f935416c9af0b37d99361 --head <your code head> --merge-base` prints `"full": true`.
- **The diff:** `git diff --name-only <START_SHA> <your head>` lists only owned paths.
- **The API's checks** in `services/api`, from `requirements-dev.lock`, with `GLOW_ENV=test`: `python manage.py check`, `python manage.py test tests` (918 at this code, 2 skipped in CI's shallow clone), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof's offline tests** with `GLOW_ENV=test` (470 at this code), Ruff and mypy in `proofs/postgres-ordering`. **The contracts' Python tests** (55).
- **Reversals,** each with its failing output, then restored (`git status` clean). At least:
  - D9: step 1 without its own commit; the key not changed; `updated_at` not stamped; the row deleted before the store's answer; the usable connection left out, at each place;
  - the timeouts: each set left out; the server's above its request timeout; one that reaches the migration command;
  - the answers: a timeout answered as final, in chat, in F12 and outside a transaction;
  - the retention: each exception left out; a type the code does not know; the bound left out;
  - `connect`: Django's own close back in its place; the environment: `dict(os.environ)` back.
- **The run of record,** on your last code commit: all thirteen jobs pass, and the gate prints "Application checks passed". Record each database suite's count: ordering 56, 108 and 66, identity 55, profile 77 and discovery 70 unchanged; chat and composed, their new counts.

**The record,** section "B": this prompt's revision and commit; the environment check and start gate; what you built, by item; the two sets of timeouts, with the rule and the longest wait found; the sweep's steps with, for each failure at each step, where the reference is; every table a sweep removes from, with what is never removed and why; your sweep, and each earlier test changed, with why; the carried entries taken and left; the reversals; every command and result; any local database run; the run of record with each job's duration; what the review must know; limits and deviations.

**Your final message,** which Nathan relays, starts with the outcome in one sentence and then gives: your branch, the prompt's commit, the code and records heads; the run of record's link and result; what you built, by item; each earlier test changed; the new words the SV4 brief's D24 needs; every stop, limit, deviation and open question; and what you did not do.
