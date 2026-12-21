# SV4 B2-C1 correction prompt — the sweep's failed delete (F1), four cases, and the words

- **Owner:** App Manager 14. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 1, 21 December 2026.**
- **Durable brief:** [SV4 — the chat and notifications slice](../planning/sv4-chat-notifications.md), revision 15: its section "Stage B", D24 as DM-105's AQ1 states it, and "Sessions".
- **What it answers:** B2's post-merge exact-head review (the SV4 record, `docs/testing/evidence/2026-11-19-sv4-chat-notifications.md`, "Exact-head review of B2 (post-merge; 21 December 2026)": F1 to F4) and DM-105 (`docs/continuity/dev-manager/reviews/2026-12-21-dm-105-sv4-b2-post-merge-read.md`, Dev Manager 7, AQ1 to AQ9).
- **Where the result goes:** your report, which Nathan relays. You also write a section "B2-C1" in the SV4 record, after "Exact-head review of B2 (post-merge; 21 December 2026)" and its subsection. The manager adds "Manager verification of B2-C1" and the brief's "Sessions" entry.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v8.2: Opus 5.5 at high.** Effort score 2.06 (confidence 0.88); rung probabilities low 0.00, medium 0.06, high 0.83, extra high 0.10, max 0.01, ultracode 0.00. Model probabilities Fable 5.1 0.01, Opus 5.5 0.93, Sonnet 5.5 0.06, Haiku 5.5 0.00 (confidence 0.91). Twenty-four cells, computed from the two answers: Fable 5.1 at low 0.000, Fable 5.1 at medium 0.001, Fable 5.1 at high 0.008, Fable 5.1 at extra high 0.001, Fable 5.1 at max 0.000, Fable 5.1 at ultracode 0.000, Opus 5.5 at low 0.000, Opus 5.5 at medium 0.056, Opus 5.5 at high 0.772, Opus 5.5 at extra high 0.093, Opus 5.5 at max 0.009, Opus 5.5 at ultracode 0.000, Sonnet 5.5 at low 0.000, Sonnet 5.5 at medium 0.004, Sonnet 5.5 at high 0.050, Sonnet 5.5 at extra high 0.006, Sonnet 5.5 at max 0.001, Sonnet 5.5 at ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at ultracode 0.000. Sent 2026-12-21T21:13:14Z. Nathan picks the cell.
- **The Dev Manager's read:** DM-105 set this correction's design and words. This prompt authorizes no credential use and no live provider action, so it needs no read before it runs. The pre-merge read follows B2-C1's review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only; this session needs nothing from it (OD-74).
- **Deletion condition:** prune after B2-C1's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision.

---

You are an **implementation session started manually by Nathan; you are not the manager.** You build **SV4 B2-C1**, the correction of SV4 B2 (the notification triggers, deliverer, `logout`, sweeps and G-04's read: sealed, in process under the proof). The repository is `amthorn78/glow-dating-app` (public for now; OD-51). This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/fervent-cannon-68k6t6`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need.

## What came before

- **B2 is on `main`.**
  - PR62 merged B2 (code `9dbb0c9`) at `5dde5e3` on 15 December 2026, before its review, by accident.
  - DM-104 kept the merge.
  - PR63 then merged the records and DM-104's AP3 to AP5 at `5b7b021`, which is `main`.
- **B2's post-merge exact-head review** asked for changes. There is no blocking finding.
  - **F1, custody.** In `sweeps._pending_discards`, the delete's handler treats every failure of the delete's transaction as "the row stays". If the commit takes effect and only its answer is lost, the row is gone and the token is still held, so a token is held by no row. A database probe showed it.
  - **F2.** No test fails when the deliverer's current-session rule (`current`, in `delivery.py`) is dropped.
  - **F3.** No test covers a registration transferred to another account between delivery attempts.
  - **F4.** The setting check is exercised for the message kind only.
  - **The code at F2 to F4 is correct.** B2-C1 adds tests there, not fixes.
- **DM-105** settled the design:
  - F1's fix is form (a), with AQ8's two cases;
  - D24 is now the brief's revision 15 (AQ1);
  - AQ2 to AQ4 are the code's and the architecture documents' words, applied as given here;
  - the scope below is confirmed (item 3).

## 1. Environment check (names only; never print values)

1. None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:
   ```bash
   for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
   ```
   If any is present, stop and report.
2. No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set: `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'`, names only. If any is present, stop and report.
3. AWS names (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`) and GitHub token names may be present (OD-76). Record which are present. Never read, print or use their values. No `AWS_*` or token name passes into a repository command.
4. The toolchain: `python3.12` (3.12.14), Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`, and Docker if present. Record the versions.
5. Every repository command runs in a clean process environment, `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables (`docs/operations/local-development.md`).

## 2. Start gate

```bash
git fetch origin claude/fervent-cannon-68k6t6 main
git merge --ff-only <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --is-ancestor 5b7b021bf4f5b0e3749416ad78bb4cbf3d645a5b origin/main && echo "PR63 is on main"
git diff --quiet origin/main HEAD -- . ':!*.md' && echo "no code between main and this prompt"
git diff --name-only <PROMPT_SHA> origin/claude/fervent-cannon-68k6t6 -- services proofs docs/architecture   # must print nothing
git show origin/claude/fervent-cannon-68k6t6:docs/testing/evidence/2026-11-19-sv4-chat-notifications.md | grep -c -E '^#+ B2-C1'   # must print 0
```

Run these on your own session branch. If any check fails, stop and report. The prompt is stale if a path you own changed on the live branch after this prompt's commit, or if B2-C1 is already recorded.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`, any nested `AGENTS.md` on your paths, `services/api/README.md` and `proofs/postgres-ordering/README.md`;
- the brief's section "Stage B" (D16 to D31), with D24 as revision 15 states it;
- DM-105's report, whole (sections 3, 4, 5 and 11 above all), and DM-103's report on the custody rules;
- the SV4 record's sections "B2" (its "Limits and deviations"), "Exact-head review of B2 (post-merge; 21 December 2026)" and its subsection on the narrowed reading;
- `services/api/glow_notifications/sweeps.py`, `delivery.py`, `logout.py` and `providers.py`, whole;
- the chat suite: `chat_cases.py`'s B2 cases (the `sweeps.*`, `deliverer.*`, `logout.*` and `triggers.*` ones), `chat_support.py`'s failure simulations (`commit_answer_lost`, `registrations_read_fails` and the others), and `tests/test_chat_offline.py`.

## 3. What to do

**Owned paths (you change only these):**
- `services/api/glow_notifications/sweeps.py`;
- `services/api/glow_notifications/logout.py` and `services/api/glow_notifications/providers.py`, docstrings only;
- `services/api/tests/test_notifications_delivery_offline.py` and any other `services/api/tests/test_notifications_*_offline.py` whose pins a change here moves;
- `proofs/postgres-ordering/glow_ordering_proof/chat_cases.py`, `chat_support.py` and `proofs/postgres-ordering/tests/test_chat_offline.py`;
- `proofs/postgres-ordering/README.md`, its chat rows and count;
- `docs/architecture/data-model.md` and `docs/architecture/production-contracts.md`;
- the SV4 record, your section "B2-C1" only.

**Not yours:** the brief, the handoff, the review log, the carried-items file, the CI policy, the workflows, every other code path, migrations (none is needed: the reference is already unique), and any other section of the record. If the work needs a change outside these paths, stop and report (the stop rule, below).

**1. F1's fix: form (a)** (DM-105, item 1). In `_pending_discards`, a delete that fails must never discard and must never leave a token in no row:
- after a failed delete, read the registrations with no lock (`DeviceRegistration.objects.filter(token_secret_ref=value).exists()`), and stop if one holds the reference;
- otherwise, and also if that read fails, write the row again (`PendingTokenDiscard.objects.create(token_secret_ref=value)`, as `_again` does).
  - A refusal of that write **as the reference's uniqueness** means the delete removed nothing, and the row stays under its old key for the next run.
  - A written row holds the reference under a new key for the next run.
  - Any other failure of the write is the custody exception (`lost`).
- **Recognise only the unique violation.** Use PostgreSQL's unique-violation error for `token_secret_ref`, reached through Django's `IntegrityError` and confirmed as that constraint. A broader `except`, or any `IntegrityError` taken as a duplicate, is wrong (DM-105, item 1).
- Counts:
  - keep `discards_failed` for a failed delete;
  - count the two outcomes so the report shows them (for example `rewritten` for a written row, and a count of your naming for "still there");
  - say in your record which names you chose.
- Nothing logs or returns a token, a reference or an installation. Counts and fixed lines only, as now.

**2. AQ8, F1's two database cases,** each failing under its reversal:
- **(i) The delete's commit takes effect and its answer is lost.** Use `commit_answer_lost`, arranged so that the lost commit is the delete's.
  - Afterwards a pending row holds the reference under a new key; the token is still held and nothing is discarded.
  - The next run discards it and removes the row.
  - It fails under the old handler.
- **(ii) The delete fails before its commit.** Add a new simulation on the pending discard's `DELETE`, on `registrations_read_fails`' pattern.
  - The rewrite is refused as a duplicate, the row stays under its old key, and nothing is discarded or counted `lost`.
  - The next run discards it.
  - It fails under a handler that ignores the duplicate.

**3. F2 and F4, one database case** (DM-105, item 3). It must fail under each reversal:
- with `current` dropped, a registration whose session ended gets a push;
- with the message's setting read for a match, the match kind's setting is ignored.

**4. F3, one database case:** a registration transferred to another account between delivery attempts gets no push at the second attempt. It fails when the redelivery stops filtering by the recipient's current devices.

**5. The inert registration's re-judgement, one database case** (DM-105, item 3): a registration the sweep selects as inert becomes current before the sweep takes its locks (registered again from a current session), and the sweep leaves it `active`. It fails when the re-judgement under the locks is removed.

**6. The words, applied as given.** Each old passage occurs once; replace it once.
- **AQ2,** `docs/architecture/data-model.md`. Old:

    then it discards through the store, writing the row again under a new key if that fails (a failed read of the registrations is answered the same way, and a failed delete leaves its row). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses (B1's `_register` holds the only two such writes). A process stop between the sweep's delete and the store's answer, or a failed read or discard and a failed rewrite, can leave a token in no row.

  New:

    then it discards through the store, writing the row again under a new key if that fails (a failed read of the registrations is answered the same way). A delete that fails may still have removed the row, so the sweep discards nothing on it: unless a registration is found to hold the reference, it writes the row again, and a refusal of that write as a duplicate (the reference is unique) means the row is still there for the next run (DM-105). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses (B1's `_register` holds the only two such writes). A process stop after the sweep's delete and before the store's answer or the row's rewrite, or a failed read, discard or delete followed by a failed rewrite, can leave a token in no row.

- **AQ3,** `docs/architecture/production-contracts.md`. Old:

    then it calls the store, and if the discard fails it writes the row again under a new key, so no command still holding the old key can save that reference (a failed read of the registrations is answered the same way, and a failed delete leaves its row). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses. A process stop between the sweep's delete and the store's answer, or a failed read or discard and a failed rewrite, can leave a token in no row, beside the exception above.

  New:

    then it calls the store, and if the discard fails it writes the row again under a new key, so no command still holding the old key can save that reference (a failed read of the registrations is answered the same way). A delete that fails may still have removed the row (its commit can take effect with its answer lost), so the sweep discards nothing on it: unless a registration is found to hold the reference, it writes the row again, and a refusal of that write as a duplicate (the reference is unique) means the delete removed nothing and the row stays for the next run (DM-105). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses. A process stop after the sweep's delete and before the store's answer or the row's rewrite, or a failed read, discard or delete followed by a failed rewrite, can leave a token in no row, beside the exception above.

- **AQ4,** `services/api/glow_notifications/sweeps.py`, the module docstring. Old:

       still holding the old key can save that reference. A read of the registrations that fails is
       answered as a failed discard (nothing discarded; the row written again under a new key), and a
       delete that fails leaves its row for the next run. A process stop between the delete and the
       store's answer, or a failed read or discard and a failed rewrite, can leave a token in no row:
       the sweep's custody exception, beside D18's. The sweep writes no non-null ``token_secret_ref``.

  New:

       still holding the old key can save that reference. A read of the registrations that fails is
       answered as a failed discard (nothing discarded; the row written again under a new key). A delete
       that fails may still have removed the row (its commit can take effect with its answer lost), so
       nothing is discarded on it: the sweep reads the registrations, taking no lock, and stops if one
       holds the reference; otherwise, or if that read fails, it writes the row again. The reference is
       unique among the pending discards, so a refusal of that write as a duplicate means the delete
       removed nothing and the row stays for the next run; a written row holds the reference under a new
       key for the next run (DM-105). A process stop after the delete and before the store's answer or
       the row's rewrite, or a failed read, discard or delete followed by a failed rewrite, can leave a
       token in no row: the sweep's custody exception, beside D18's. The sweep writes no non-null
       ``token_secret_ref``.

- **"Before the block is read," made exact** in `data-model.md` (line 363) and `production-contracts.md` (line 245). The deliverer reads the block rows under its locks before `send_refusal` runs. Model the words on D26's sentence: "`send_refusal` checks the match's state before the block rows". `send_refusal`'s own docstring (`glow_domain/notifications.py`) is exact and stays.
- **`logout.py`'s docstring,** the review's nit, in its words: "`logout.py`'s docstring says nothing there returns a reference, but `revoke` does, inside the package." Make the docstring true: `revoke` returns the retired references to its caller inside the package, for their discard after the commit, and nothing outside the package receives one.
- **`providers.py`'s stale line** (the review's "line 44"; `push_transport`'s docstring): it says B1 has no caller and B2's deliverer takes it here. Make it current.

**7. The earlier tests.**
- Raise the chat plan's count in `test_chat_offline.py` (`CASE_COUNT`, now 60) by the number of cases you add, and change nothing else in that file except entries for the new cases.
- If an offline structure test pins the old handler (for example `test_the_pending_discards_three_steps`), change only what the new handler requires, and record each change with its reason.
- Every other existing test stays unchanged.

**8. Reversals.** For each new case and each change, apply its reversal on a copy, say which test or case fails, and restore it.

**Stop rule.** Stop and report, changing nothing further, if any of these happens:
- a fix needs a path outside your owned paths, a migration or a change of design beyond this prompt and DM-105;
- the unique violation cannot be told apart from another integrity error without a broader rule;
- an existing case fails for a reason you cannot trace to your change.

## 4. Checks

- **The API** (in its virtual environment from `services/api/requirements-dev.lock`, `pip install --require-hashes`, under `env -i`): `GLOW_ENV=test python manage.py check && GLOW_ENV=test python manage.py test tests`; `ruff check .`, `ruff format --check .` and `mypy`; `GLOW_ENV=test python manage.py makemigrations --check --dry-run`.
- **The ordering proof:** its offline tests, `ruff` and `mypy`.
- **The chat suite on a throwaway PostgreSQL,** under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`), if Docker allows. This is iteration, not evidence:
  - the image the workflow pins;
  - loopback only;
  - generated passwords and the run's marker;
  - no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name present;
  - removed afterwards.
  - Never run `manage.py migrate` yourself; the proof's own commands migrate.
- **CI is the run of record:** the Foundation run on your branch's code commit. All twelve jobs must pass, with "Database proof checks (chat)" running every case, both scans clean, and the gate printing "Application checks passed".
- **Count the non-test lines** as DM-105's AQ9 says, and report the number. It decides the review's kind:
  - use `git diff --numstat <PROMPT_SHA> <code head>`;
  - count every file but tests and Markdown;
  - include docstrings and comments.

## 5. Push and record

- Push **only your own session branch**. Commit the code first and push it, then **push nothing more until that commit's Foundation run has finished** (a newer push cancels it).
- Then write your section "B2-C1" in the SV4 record:
  - identity: branch, prompt commit, code head, run of record;
  - what changed, item by item;
  - a checks table with exact results;
  - the new cases and their reversals;
  - the counts' names;
  - the non-test line count;
  - deviations and limits.
- Commit and push it as your records head.
- Never push to `main`, the manager branch or any other branch.
- Never comment on, resolve or re-run anything on GitHub.
- **Never:**
  - dump the environment, or print a credential, password, marker, token, session key or reference;
  - call a provider or HDE;
  - connect to any database but a throwaway one you started under D4;
  - run `playwright install`, `eas` or `migrate`.

## 6. Report

Your final message is the report Nathan relays to App Manager 14:
- your branch, the prompt's commit, the code head and the records head;
- the environment check and the start gate's results;
- each item 1 to 8, with what you did;
- the files changed;
- every check with its exact result;
- the run of record's ID and every job's conclusion;
- the reversals and what caught each;
- the non-test line count (AQ9);
- deviations, limits and open questions;
- what you did not do, and why.
