# SV5 C1 prompt — the worker

- **Owner:** App Manager 16. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 1, 23 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 4: D11, D12 but for the chart step, D13; C1's owned paths and acceptance check.
- **Where the result goes:**
  - the session's code on its own branch, and a section "C1" in `docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md`;
  - the run of record: the Foundation run on its last code commit;
  - the manager adds its verification to the record, and records the outcome in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Fable 5.2 at extra high.** Effort score 3.17 (confidence 0.61); level probabilities low 0.00, medium 0.00, high 0.14, extra high 0.53, max 0.33. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.85, Opus 5.6 0.15, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.80). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.118, Fable 5.2 at extra high 0.446, Fable 5.2 at max 0.278, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.001, Fable 5.2 at extra high with ultracode 0.005, Fable 5.2 at max with ultracode 0.003, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.021, Opus 5.6 at extra high 0.079, Opus 5.6 at max 0.049, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.001, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between max and extra high. Sent 2026-12-23T07:56:23Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs. D11 to D13 were read as DM-107, with DM-112's and DM-113's texts; DM-113, section 6, approved the cut into C1 and C2 in advance; and this prompt authorizes no stored credential and no live provider action. What the prompt adds to the brief is marked "(this prompt)", for the pre-merge read.
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only; this work needs nothing from it (OD-74).
- **It runs alone** (OD-29). Then, in order: the manager's verification; a pull request, its run and Codex's review; C1's exact-head code and security review, with its threat model (what is called, when, how often and in what order, and what a stopped or doubled worker does); any correction under D-07; the Dev Manager's pre-merge read; the merge. C2 follows.
- **The sweep behind it** (PF02-R25), at `78c8f18`. Searched in the whole repository: `deliver_due`, `deliver_next`, `OutboxDelivery`, `NotificationDelivery`, `run_sweeps`, `run_retention`, `notification_sweeps`, `retention_sweeps`, `awaiting_recheck`, `request_purge`, `run_check`, `MAX_ATTEMPTS`, `worker_broker_required`, `worker_unimplemented`, `SERVICE_ROLE`, `GLOW_BROKER_ADAPTER`, "broker", "Celery", "Redis", "session C", and the notification deliverer's old answer, `error`. Tried in a scratch copy: small forms of parts of items 1 to 6 (the role, a hook on each new connection, the paged recheck, both second transactions, the sweep's loop, the telemetry's names and the broker rule), against the API's 971 offline tests and the proof's 475; the table in section 3 has what failed.
- **Deletion condition:** prune after C1's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<START_SHA>` with the full SHA of the manager-branch commit that holds this revision, and run its start gate against the live branch.

---

You are the **implementation session for SV5 C1**, for the Glow dating app, in the public repository `amthorn78/glow-dating-app` (public for now; OD-51). Nathan Amthor, its owner, started you manually; you are not the manager. This prompt is revision 1, from commit `<START_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need.

**What C1 is.** The fourth of SV5's five sessions: the worker. One process, with one loop over the outbox in PostgreSQL and no broker, that gives every event type one owner, makes every provider call the slices left for it, and runs the sweeps on a schedule. It includes what makes a loop safe: the waits between attempts, an end for an event whose own transaction keeps failing, and one worker at a time.

**What it is not.** C2 follows, before AC1, with the chart step, the journey with the worker alone, AC1's two proof commands and the concurrency run. Build none of those four.

There is no deployment, live provider, HDE call or stored credential. The worker starts in development and test only, on the sample adapters.

**The brief is the specification:** D11, D12, D13, C1's owned paths, "Exclusions", C1's acceptance check. Much of it is the Dev Manager's words (DM-107, DM-112, DM-113). Follow them exactly. Where this prompt summarizes the brief, the brief wins. Where it adds to it, it says "(this prompt)".

**What came before.** `main` is at `78c8f18`: SV1 to SV4, and SV5 A1, A2 and B (PR65, PR66, PR67). B left you the safe notification sweep, the retention sweeps, the worker's set of timeouts (`connecting_as(WORKER)`) and `usable_connection`. The manager branch has changed only Markdown since.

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
git merge-base --is-ancestor 78c8f18366f430d2dee822bf55b9e5808ceb1594 HEAD && echo "PR67's merge present"
git diff --quiet 78c8f18366f430d2dee822bf55b9e5808ceb1594 HEAD -- . ':!*.md' && echo "main's code"
git diff --name-only <START_SHA> origin/claude/practical-maxwell-nw906f -- services proofs packages apps .github docs/operations docs/architecture docs/planning/sv5-composed-server-worker.md   # must print nothing
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c '^## C1$'   # must print 0
```

If a check fails, stop and report. The prompt is stale if its commit is not on the live branch, if an owned path or the brief changed there since, or if C1's work already exists.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`, any nested `AGENTS.md` on your paths, `services/api/README.md`, `proofs/postgres-ordering/README.md`, `docs/operations/configuration.md`, "The composed server's loader";
- the brief, whole; the reports of DM-107, DM-112 and DM-113 (`docs/continuity/dev-manager/reviews/`), what each says of the worker, D11 to D13 and session C;
- the carried-items file: "Carried to SV5", "Carried to SV5 C" and "Carried from B2's post-merge exact-head review", its SV5 entries;
- `glow_chat/delivery.py` and `events.py`; `glow_notifications/`: `delivery.py`, `sweeps.py`, `logout.py`, `providers.py` and the command; `glow_profiles/media.py`, `media_fixtures.py`, `events.py`, `tx.py` and `settings_store.py`; `glow_persistence/models.py` (`OutboxEvent`, `MediaAsset`, `StaffAudit`); `glow_server/`, whole; `glow_api/telemetry.py` and `configuration_profiles.py`;
- the ordering suite's `delivery_phase.py`; the chat suite's `triggers.`, `deliverer.`, `logout.` and `sweeps.` cases and `chat_support.py`; the composed suite, whole; their offline tests;
- Django 5.2.17's `Atomic`, `ensure_connection` and `close`; PostgreSQL 17's advisory locks.

## 3. What to do

Items 1 to 6 are the work. Item 7 is what the files you open bring with them.

**1. The worker's start and end** (D3, D11).
- **The role.** The loader admits `GLOW_SERVICE_ROLE=worker` and says which role it admitted; `worker_unimplemented` goes. **A process is one role or the other** (this prompt): the server's entrypoint refuses the worker's role, the worker's refuses the server's, each with one fixed code, and neither can be passed by starting the WSGI module or the command directly. The loop itself does not ask for the role, because the suite runs it beside the server.
- **The command** is a management command of `glow_server`. Its process starts as the server's does (`runtime.py`; this prompt): a fixed command line, the loader before any other import, one fixed code and exit status 78 for a refusal, and only the names it needs passed on.
- **The provider's name** (D3): the provider the worker delivers to and `GLOW_IDENTITY_CHAT_PROVIDER` come from the same entry of the adapter table, and the worker refuses to start if the two differ.
- **A feature that is off** (this prompt): its lane does not run, its events stay pending, and the start says so once, as the server's does (`feature_off`). An event is never settled because the adapter it needs is missing.
- **Stopping:** on SIGTERM it finishes the step in hand and exits with status 0. A kill leaves a lease that runs out.
- **The loop runs outside its command too** (this prompt), in a thread with a stop signal and an injectable pause: C2's journey runs it beside the server in one process, because the samples live in one process's memory.

**2. One worker at a time** (D11; AZ3).
- **The lock is taken as part of making a connection** (this prompt, recommended; another form if you show it is as strong). Django reconnects silently: after a drop, the next `transaction.atomic()` opens a new connection that nobody asked for, and it holds no lock. So for the worker's thread, each new connection takes the advisory lock straight after the identity check and before any other statement, and one that cannot is closed and refused, which ends the pass.
- **`pg_try_advisory_lock`, never `pg_advisory_lock`:** the worker's own timeouts end a wait. The second worker tries, pauses, and tries again.
- **Confirmed before each pass** without taking it again: a session's advisory lock counts each taking.
- **Never run the two sweep commands from the worker:** each closes its thread's connection on the way in and out (`connecting_as`), and the lock with it. Call `run_retention` and the sweep's steps.
- **The limit D11 records** (a connection lost in mid-pass, with a call in flight) gets its case.

**3. The registry and the lanes** (D11, D12).
- **One owner for each of the 38 types,** as D12's table gives them; `birth_input_submitted` names the chart step as still to come and stays pending. An offline test fails for a type with no owner or with two, for a type a slice writes and the registry does not have, and for one the registry has and no slice writes.
- **An unknown type is left as it is** and said, never settled (this prompt).
- **The 23 with no effect** are marked `delivered`, a bounded number a pass. First confirm by search that nothing reads them, and give the search. Then correct the comments that call them events "for SV3's invalidation".
- **The photo steps:** the event only wakes the step, and is settled once the step has run, whatever it answered. The `no_media_ports` answer is not a step that ran.
- **The photos a sweep finds by state** (D12's list). **None may keep the others from their turn** (this prompt): a photo that stays as it is after its step (undecided, held, the store unavailable, an owner who is not active, whom `review`, `run_check` and `recheck` refuse) would come first in a bounded page on every run. Page by a key and go on from where the last run stopped, and leave out what a step would only refuse.
- **`awaiting_recheck()` with no argument answers as it does today:** the profile suite calls it, and that suite is not yours.
- **`policy_published`** wakes the recheck only for the photo check's toggle; every other setting's is settled with no effect.
- **Its pace:** a pause of one second when nothing is due; a stated limit for each lane in a pass; each sweep's period. Hold every number in one place, each with its reason, all provisional.
- **Each lane fails alone,** with a fixed code logged. A database that cannot be reached ends the pass, not the process. **A foreign database** (N5; this prompt) is no row's failure and no lane's: it ends the run with its own code, in the worker and in the sweep's command, and the command's status is not 0.

**4. Retries, order and a stuck event** (D13).
- **Chat's wait is the worker's, not the deliverer's** (this prompt): `deliver_due` and `deliver_next` keep taking a retried event at once, because the ordering, chat and composed suites drain them that way. The worker works the wait out from the event's own row, its attempts and its last change: 30, 60, 120 and 240 seconds.
- **Judge each event as it comes to the head,** not once a pass (this prompt): an event with an earlier time can commit later and go first, and the retried one behind it is still waiting.
- **An event whose own transaction errors,** in both deliverers, at the lease, at the plan and at the receipt: a second transaction records it, with the attempt counted once. A failed lease rolled its count back, so the second transaction counts it; a failed receipt did not. After `MAX_ATTEMPTS` it is dead-lettered and marked as any other. If the second transaction fails too, nothing is counted, and the lane waits.
  - **The mark cannot rest on the plan that failed** (this prompt): in chat the mark comes from `_plan`. And if the mark's own statement is what fails, the event still ends: say how, and what the log says then.
- **A lapsed lease** (D13): each call stays under a deadline below the lease, for the fixtures. A synchronous call cannot be cut off, so check before each push that enough of the lease is left, and count a push not made as failed (this prompt, recommended). State what remains for P11B.
- **The two lease guards** get cases: a stale receipt's `lost_lease`, and a lapsed lease taken again. The triggers' writers get an offline test, and the lower-account-first order a second pin.

**5. The notification sweep's four steps fail alone** (D11; R2; DM-112). As `run_retention`'s do: a step that failed is counted, the others run, and the command ends with a fixed code and a status other than 0. **Nothing schedules the sweep until this holds,** so build it before item 3's schedule. The store's calls have no deadline (N9): bound them, or state the limit and its home.

**6. The log, the broker rule and the guides.**
- **Telemetry** (`glow_api/telemetry.py`): the worker's events, codes and bounds, with each warning the worker relies on turned into one. `emit_event` raises on a value it does not know, and `delay_ms` stops at 30,000 where chat's wait reaches 240,000. **An idle pass logs nothing** (this prompt). No identifier, reference, text or token in any event.
- **Words you cannot use there:** seal tests read every module of `glow_api` for `notification`, `glow_chat`, `glow_discovery`, `glow_persistence`, `jwt` and others. A lane's logged name keeps clear of them (`push`, not `notifications`). Those tests do not change.
- **The broker** (D11): `worker_broker_required` goes, with its test's half. `GLOW_BROKER_ADAPTER` and its secret stay as they are: a broker can be added later.
- **The guides:** `configuration.md` (the role, the command, the lanes, the numbers, the sweeps; the broker rows), `environment-inventory.md` and `environments.md` (the worker with no broker), `observability-and-workers.md` (the worker that now exists, its events, a dead letter's reading), `local-development.md` (how to start it), `data-model.md` and `production-contracts.md` where they say what consumes an event, and the two READMEs.

**7. Carried entries, only in a file you change for items 1 to 6.** Take each one below whose file you open; leave the rest and say so:
- "Carried to SV5 C": N11 (`events_unlisted` only printed; what a failed retention step prints; `retention.py`'s "at most `ROWS_PER_STEP` rows"); the test that a `RevocationError` ended by a final error stays final (`test_server_answers.py`); the three nested-writer cases of the composed suite, which look for a waiting statement in the whole server's sessions and bound the time from above; the two docstrings (`glow_server/cache.py`, and `send_error` in `glow_chat/contract.py`);
- ER-15's docstrings and ER-10, ER-13, ER-14 and ER-16, for the files you open; `logout.py`'s `Row`;
- "Carried to the next change to each file (from SV4)": the entries for a file you open.

**Owned paths** (you change only these):
- `services/api/glow_server/`: the worker, its registry, command and entrypoint; `adapters.py`, `answers.py`, `connections.py`, `database/`, `gunicorn_conf.py`, `loader.py`, `retention.py`, `runtime.py`, `samples.py`, `settings.py`, `start.py`, `wsgi.py`, `cache.py` (docstring) and the commands;
- `services/api/glow_chat/delivery.py`; `events.py` and `contract.py`, docstrings and comments only;
- `services/api/glow_notifications/delivery.py`, `sweeps.py`, the sweep's command; `logout.py` and `providers.py`, docstrings only;
- `services/api/glow_profiles/media.py`: the paged recheck, and the reads of the photos a sweep finds, and nothing of the steps themselves; `events.py`, docstrings and comments only;
- `services/api/glow_api/telemetry.py`; `services/api/glow_api/configuration_profiles.py`, the broker rule only;
- `services/api/tests/` and `proofs/postgres-ordering/tests/`: your new tests, and the earlier tests listed below;
- `proofs/postgres-ordering/glow_ordering_proof/`: `chat_cases.py`, `chat_support.py`, the composed suite's modules, and `row_locks.py` or `account_lock_scan.py` only if a new statement needs an entry;
- the seven guides of item 6, `services/api/README.md` and `proofs/postgres-ordering/README.md`;
- the record, section "C1" only.

**Not yours:** the brief, the SV4 brief, the handoff, the review log, the carried-items file, the P11 plan; `glow_api/` but for those two files; `glow_chat/contact.py`, `reads.py` and `route_reads.py`; SV2's and SV3's writers; `glow_domain/`; `glow_identity/`; the ordering, identity, profile and discovery suites' cases; contracts' schemas; a migration (C1 needs none: if you find it does, stop); the workflow; the locks; the `Dockerfile`; `apps/mobile`; `proofs/stream-chat`; and every other path.

**Earlier tests expected to change** (the manager's trial and search). Every assertion they make stays, unless this list says otherwise:

| Test | Why |
|---|---|
| API `test_configuration_profiles.py`: `test_worker_definition_requires_broker_and_remains_inactive` | A worker's definition is valid with no broker, and with one. The served runtime still refuses the role |
| API `test_server_loader.py`: `test_the_worker_role_is_read_and_refused_as_unimplemented` | The role is admitted, and said |
| API `test_server_loader.py`: `test_no_file_is_opened_for_a_configuration_that_is_refused_anyway` and `test_every_code_of_the_servers_own_is_listed_once` | Each names the worker's old refusal: the row goes, and the code is replaced by the new ones |
| API `test_server_runtime.py`: `test_the_actual_process_refuses_with_one_fixed_code_and_exit_78`, the role's row | The server's entrypoint refuses the worker's role with its new code |
| API `test_server_identity.py`: `test_the_identity_is_checked_straight_after_djangos_own_session_settings` and `test_it_is_djangos_postgresql_backend_with_four_methods_of_its_own` | Only if the lock is taken in the backend: one statement or method more. The identity check stays straight after Django's own |
| API `test_notifications_delivery_offline.py`: `test_a_usable_connection_is_asked_for_at_each_place`, `test_every_step_is_bounded_and_the_bounds_are_the_prompts`, `test_the_reports_counts_are_what_the_sweep_can_know` | They pin `run_sweeps` step by step from the source, and the report's counts. The connection before each step, the bounds and the order stay asserted |
| Proof `test_discovery_offline.py`: `test_the_tree_has_only_no_key_account_locks_at_the_seven_sites`, `test_the_tree_is_unchanged` | They pin the number of `select_for_update` calls (47 in `services/api`, 52 in all). Each rises by exactly the calls you add. The seven account sites do not change |
| Proof `test_chat_offline.py`: the pinned case names and count (71) | Your new cases |
| Proof `test_composed_offline.py`: the pinned cases and count (29) | Your new cases |
| Proof `composed_cases.py`: `process.each_refusal_is_one_fixed_code`, the role's row | As `test_server_runtime.py`'s |

**These stand, and catch an easy slip.** Two failed in the manager's trial for that slip alone: `test_no_configuration_object_prints_a_value` (keep the role out of the configuration's `repr`) and `test_the_runtime_imports_none_of_the_notification_modules` (item 6's words). And `chat_support.py`'s `notify` takes an `error` outcome as a fixture fault, so a case that forces one drains the outbox itself.

**Your own sweep:** before you change anything, search the API's tests, the proof's source and tests, the workflow and the guides for each name, statement, count, answer and sentence C1 changes, and record what you find. **One assertion this list missed need not stop you:** you may update an earlier assertion it does not name only when that assertion states, for the behaviour the brief changes, exactly the old value the brief replaces; the new value is in the brief's words; and nothing else in that test changes but the words that state the old value. List each one first in your report. Anything else, and any assertion about custody, authorization or privacy, still stops you.

**The database cases you owe at least** (C1's acceptance check):
- **the lanes:** every chat and notification type delivered by the worker; an uploaded photo approved, and a removed one's purge asked for, by events alone; the toggle switched on, and the recheck; the 23 settled; `birth_input_submitted` left pending; an unknown type left;
- **the state sweeps:** an undecided check, a hold and an unavailable store, each event settled and the photo found again; more photos that stay than a page holds, and a later one still reached;
- **chat's wait:** four failures and a success inside 7.5 minutes lose no message and keep the order (the time is test data); a worker started afresh neither forgets the wait nor starts it again; the fifth failure dead-letters;
- **an event whose own transaction errors,** at the lease, the plan and the receipt, in both deliverers, on the real database: counted once each time, a dead letter after five, marked, and the next event then delivered; a second transaction that fails too counts nothing;
- **one worker:** a second does no work, and takes over when the first ends; a connection **really dropped** (`pg_terminate_backend`) between passes, and in mid-pass: the new connection holds the lock before any other statement, and if another worker has it the pass ends;
- **the sweep:** a step whose own statement fails, on a connection really dropped at the ledger's select, keeps none of the others from running, the pending discards above all; the command's status;
- **the two lease guards,** and a push not made for want of lease;
- **the real worker process:** each wrong start, the role in both directions and the provider's name among them; another database; the names it holds; one at a time; SIGTERM with a step in hand; a kill, and the lease that runs out.

**Two traps in the suites** (this prompt). The composed suite's earlier cases leave events in the one outbox, and your lanes will take them. And a real worker process has samples of its own, which never saw what the suite's process delivered, so a message or a channel it takes can end as a dead letter that is no fault: order those cases, or drain the outbox first, and say which.

## 4. Stop rules, pushes and limits

**Stop and report, with no further change, if:**
- the work needs a path outside the list, a migration, a contract's change, a new package or the workflow;
- a test would be weakened or deleted, or an earlier assertion would change in a way neither the table nor the rule after it allows;
- a message could be lost, or delivered out of its order, by an outage shorter than 7 minutes;
- an event could be settled that nothing handled, or a type could have no owner;
- a value of a secret, a token, a reference, a text or an identifier could reach a log, an error or a test's output;
- a push token's reference could be in no row at any step;
- the served runtime, its three routes or the image's files, but for the two `glow_api` files, would change;
- you would have to decide how the app names a member to HDE, or anything else of HDE's (OD-80);
- a job no longer fits its `timeout-minutes`.
- **If the work is larger than one session can finish and check well,** stop at a clean point and say so. Item 5, then items 1 and 2, then item 4, each with its cases, come before item 3's photo lanes and state sweeps.

**Pushes.** Push only your own session branch, with `git push -u origin <branch>`. Never push `main`, the manager branch or `claude/dev-manager`, and never delete a branch.
- After you push a code commit, push nothing more until its Foundation run has finished: a newer push cancels it, and the run of record is lost. Push your records commit after that.
- The workflow runs on pushes to `claude/**` and `ccr-**`. If your branch is named otherwise, no run starts; say so.
- If the run stays `queued` with no jobs for 30 minutes, do not re-run, dispatch or push to start it, and ask no one to (OD-58). Record it, push your records commit, and report.
- If the run fails, read its log. If your own change caused it, you may fix that and push a new code commit, and your report names both runs. Otherwise stop and report. Never re-run it.

**GitHub** is read only beyond your pushes: no pull request, comment, review, dispatch or setting. Read it with the GitHub tools if your session has them, otherwise `gh api` REST, and say which. Change nothing in Notion.

**A defect you find outside your paths** that is already on `main` goes in your final message only, under its own heading, "For the manager, before anything is written in public", and not in a commit, a branch name or a file. The repository is public.

**Network:** PyPI and npm, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, for the PostgreSQL image the workflow pins; GitHub.

**Local database runs** are allowed only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`, its four conditions): a throwaway PostgreSQL from the pinned image, on loopback, with a generated password and the run's marker or identity, removed afterwards. They are iteration, not evidence. Migrations reach it only through the proof's own commands.

**Never:** dump the environment, or print, log or commit a credential, password, marker, token or key; call a provider or HDE; connect to any database but such a throwaway one; run `playwright install`, `eas`, a native build or `manage.py migrate`.

## 5. Checks, then the report

- **The trusted classifier,** from `main` (`78c8f18366f430d2dee822bf55b9e5808ceb1594`), extracted outside your checkout, in a full clone, run with `python3 -I`: `change_scope.py --base 78c8f18366f430d2dee822bf55b9e5808ceb1594 --head <your code head> --merge-base` prints `"full": true`.
- **The diff:** `git diff --name-only <START_SHA> <your head>` lists only owned paths.
- **The API's checks** in `services/api`, from `requirements-dev.lock`, with `GLOW_ENV=test`: `python manage.py check`, `python manage.py test tests` (971 at this code), `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof's offline tests** with `GLOW_ENV=test` (475 at this code), Ruff and mypy in `proofs/postgres-ordering`. **The contracts' Python tests** (55).
- **Reversals,** each with its failing output, then restored (`git status` clean). At least:
  - the lock left out of a renewed connection; `pg_advisory_lock` in its place; the lock taken again at each pass;
  - chat's wait from the worker's memory; the wait judged once a pass; `available_at` moved;
  - each deliverer's second transaction left out, at each of the three points; an attempt counted twice; the mark left out;
  - the lease's check before a push left out; each lease guard left out;
  - a type taken out of the registry, and one given two owners; an unknown type settled; an event settled with its adapter missing;
  - a state sweep's paging left out; the recheck woken for every policy;
  - the sweep's steps in one block again; its command's status 0 after a failure; a foreign database counted as a row's failure;
  - the role's check left out, in each direction, and the provider name's; SIGTERM in the middle of a step.
- **The run of record,** on your last code commit: all thirteen jobs pass, and the gate prints "Application checks passed". Record each database suite's count: ordering 56, 108 and 66, identity 55, profile 77 and discovery 70 unchanged; chat and composed, their new counts.

**The record,** section "C1": this prompt's revision and commit; the environment check and start gate; what you built, by item; the registry, whole; every number with its reason; for each failure at each step of each lane, what becomes of the event; your sweep, and each earlier test changed, with why; the carried entries taken and left; the reversals; every command and result; any local database run; the run of record with each job's duration; what the review must know; what C2 needs to know; limits and deviations.

**Your final message,** which Nathan relays, starts with the outcome in one sentence and then gives: your branch, the prompt's commit, the code and records heads; the run of record's link and result; what you built, by item; each earlier test changed, any under the one-assertion rule first; every stop, limit, deviation and open question; and what you did not do.
