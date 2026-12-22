# DM-106 — SV4 B2-C1's pre-merge read (PR64), with S1's disposition and three governing texts

- **From:** Dev Manager 8, `session_01Q789u36dhmxexzQPwrtcnw` ("Glow Dev Manager 8"), on `claude/dev-manager`, 21 December 2026.
- **To:** App Manager 15, through Nathan (OD-25, OD-89).
- **Consultation:** `docs/ephemeral/2026-12-21-dm-106-sv4-b2-c1-pre-merge-read.md`, read whole at `51d036d8ac513fef1ec6b40161f021fb4a54a5ee` of `claude/practical-maxwell-nw906f`, PR64's head. `main` is at `5b7b021bf4f5b0e3749416ad78bb4cbf3d645a5b`. The message Nathan relayed matches the file.
- **Labels:** AS1 to AS6 are conditions. AS1 to AS5 have words in section 11; AS6 gives facts for a register row. All are Markdown and go into PR64 before it is marked ready. The next label is AT.
- **Environment** (names only): none of the six forbidden names is present. I called no provider, database, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub, Notion or glow-docs.

## 1. Answers

| Item | Verdict | In short |
|---|---|---|
| 1 S1 | **(a), approved with AS1 and AS2** | D24's exception covers one dropped connection by its words, not by its purpose. Merge PR64, and close S1 before anything but the proof runs the sweep. The review's prototype is not the fix: it works only because the proof's connections expire at once. |
| 2 N1 to N3 | **Homes confirmed, inside AS2** | N2 is not a correction. I add one nit, in `logout.py`. |
| 3 B2-C1 as settled | **Approved** | The code does what D24 says. Nothing I would hold. |
| 4 The keep-list line | **Approved with AS5** | I found no link that names `claude/fervent-cannon-68k6t6`, so the line's reason for keeping it does not hold. |
| 5 The two workflow texts | **Approved with AS3 and AS4, and AS6** | AL9 gains two precisions. v9 needs no question to Nathan: his direction of 21 December is already on record in glow-docs. |
| 6 Records and Notion | **Confirmed; two Notion points** | One stale line, which my start note also missed, and SV5's row does not point to its carried items. |
| 7 The merge | **Confirmed** | With two small additions. |

**Nothing needs Nathan** beyond carrying the relay message.

## 2. What I read and ran

- **The change:** the code diff from `main` (`5b7b021`), and everything outside `docs/ephemeral/` since my last read (`7096b40`), whole.
- **The code at `b3629fc`:** `sweeps.py`, `persistence.py`, `delivery.py` and `logout.py`, whole; `PendingTokenDiscard`; the token store's port and fixture; the like's pair lock (`interactions.py`) and `lock_account`.
- **The record's** "B2-C1", "Manager verification of B2-C1" and "Exact-head review of B2-C1", whole; the review prompt, whole; DM-105, whole; DM-103's and DM-100's sections that this rests on; the brief's D24 to D31.
- **Django 5.2.17's and psycopg 3.3.6's source,** as the repository's locks install them: `Atomic`, `BaseDatabaseWrapper` and how the driver answers on a dead connection.
- **A model of S1** (section 3), in memory, with no database.
- **On a copy, in clean environments:** the API's 760 tests, the proof's 431 offline tests, the cleanup's 18, Ruff, format and mypy for both packages, and the migration check, all clean. Four of the record's reversals, and N2's.
- **GitHub** (REST `GET` only): PR64, its runs, jobs, logs, comments and threads.
- **Notion:** section 8. **glow-docs,** read only, at `a3fec47`.
- **Not read or run:** the review's own report (the record summarizes it); the 65 chat cases, the deadlock search or any database; `chat_support.py` and `chat_cases.py` beyond the diff and the simulations.

## 3. Item 1: S1

**Verdict: (a), approved with AS1 and AS2.**

**S1 is right.** Outside a transaction, nothing in Django replaces a connection that has died. `Atomic.__exit__` drops one only when a rollback fails, and `close_old_connections` runs only at a request's start and end. The rewrite is an autocommit statement, so it fails on the dead connection, and so does each later row's first step.

**I checked it with a model.** It runs the repository's sweep code, unedited, on Django's own PostgreSQL backend. Only the driver's connection is replaced, by an in-memory stand-in that answers on a dead connection as psycopg's source does. Four rows are due in each scene.

| Scene | `main` | B2-C1 | The prototype, connections expiring at once | The prototype, long-lived connections | The row re-keyed (below) |
|---|---|---|---|---|---|
| The delete's answer lost | 1 token in no row; `lost` 0 | 0 | 0 | 0 | 0 |
| Dropped before the registrations are read | 1; `lost` 1 | 1; `lost` 4 | 0 | 0 | 0 |
| Dropped during a store call that fails | 1; `lost` 1 | 1; `lost` 4 | 0 | **1; `lost` 1** | 0 |
| Answer lost, then the new connection dropped | 2; `lost` 1 | 1; `lost` 4 | 0 | 0 | 0 |
| The database down from the read on | 1; `lost` 1 | 1; `lost` 4 | 1; `lost` 4 | 1; `lost` 4 | 0 |
| The process stopped after the first commit | 1 | 1 | 1 | 1 | 0 |

- It gives the review's own figures for S1 (taken 1, failed 3, lost 4), which the review got on a real database.
- It confirms both of your statements about `main`: the loss is there today, and the false count is new.
- It is a model, not proof. SV5 proves whatever it builds on the database.

**What D24's exception covers.**
- **By its words, S1.** A failed read or discard followed by a failed rewrite "can leave a token in no row", whatever made the rewrite fail.
- **Not by its purpose.** DM-105 stated it as the one case left once nothing is discarded on doubt. It did not consider a rewrite that fails while the database is up. S1 is that case, and it can be avoided.
- **So** the sentence stays true, and it does not make the loss acceptable in a sweep that runs for real members. AS1 says both.

**Why (a).**
1. **PR64 only improves custody.** In no scene does B2-C1 lose more tokens than `main`, and F1's loss is gone.
2. **Nothing can run the sweep before SV5.** No served process installs it, and the only token store is the fixture.
3. **The right fix depends on settings only SV5 chooses.** The review's prototype, `close_if_unusable_or_obsolete()`, asks whether the connection works only if an error has already been raised on it. Otherwise it closes the connection only when `CONN_MAX_AGE` has run out. The proof leaves that at 0, so the call closes every connection, dead or alive. With long-lived connections, a connection that dies during the store's call is kept, and the token is lost (the bold cell). Option (b) would have merged a fix that SV5's settings could undo.
4. **The wrong count harms nothing yet.** It changes no row, push or answer, and nothing reads it before SV5. So I place it outside D-07's classes, as the review did.

**The cost of (a)** is that it could be forgotten. AS2 makes it a precondition, and I check it at SV5's brief, which comes to me first.

**A better form for SV5's brief to weigh.** Both of your options try to make the rewrite succeed. The rewrite exists only because the sweep deletes the row first (AO1). The sweep could instead **change the row's key** in one committed statement, and delete the row only once the store has answered or a registration is found to hold the reference.
- **It keeps D24's rules.** A save deletes its handle by key, so a save that holds the old key is refused as today. If the key change moves no row, the sweep stops. It takes no account, session or registration lock.
- **Any failure leaves the reference in its row.** A second discard of one reference changes nothing, by the store's port.
- **What goes:** the rewrite, S1's loss, the false count, N2's stop and the sweep's own custody exception, a process stop included.
- **What stays:** N1's timeouts, and a usable connection for the worker's loop.
- **Its one cost:** in B1C1R-4's state, a holder's revoke is refused until the sweep deletes the row, a moment later than today.

I recommend it, and AS2 says so. The brief decides, on the database.

## 4. Item 2: N1 to N3, and one more nit

- **N1 to SV5:** confirmed. One caution: a timed-out rewrite does not know whether the row is there, so the count and the log line must not say that no row holds it.
- **N2 to SV5, and not a correction.** I confirmed the finding: with the `return` removed, the API's 760 tests and the proof's 431 offline tests all pass. The rule makes a missing test a correction when its behaviour is at a security boundary, and this one touches revocation, so it is close. I place it outside because:
  - the stop matters only when a delete fails and a registration already holds that reference, which needs a store that breaks its port or a command older than 15 minutes;
  - without it, the holder's own revoke is refused until a later sweep: B1C1R-4's state, accepted in DM-103 and DM-105 because it ends by itself. The deliverer still refuses a push to an ended session;
  - DM-105 took the inert re-judgement under the same rule because an ordinary re-registration reaches it;
  - SV5 reworks this function, and in the form I recommend the stop is gone.
- **N3 to SV5, not to "the next change of each file".** SV5 may not change `models.py` otherwise. The exception's words have been missed twice (AM14-06, AM15-02), so AS2 lists every home, for one change.
- **New, a nit:** `logout.py`'s `Row` docstring still says its reference is "never logged or returned". `revoke` returns it, as the module docstring has said since B2-C1. AS2 carries it.

## 5. Item 3: B2-C1 as settled

**Verdict: approved.**

- **F1's fix is D24's form (a).** After a failed delete nothing is discarded; a registration that holds the reference stops it; only the unique violation on the reference's own constraint is read as "still there".
- **The words:** AQ1 to AQ6 are each in place, by script.
- **AQ8's two cases** each fail under their reversals, by the record. The offline halves of r1, r3, r4 and r12 fail as recorded in my runs.
- **AQ9's count** is 90 (76 added, 14 removed) by my numstat, so the full review was right.
- **AQ7's four areas** were read in full. The deadlock search left two gaps, stated in the record. From the code, the like takes both account rows first, the lower first, and never locks the event the deliverer holds, so I see no cycle there. I did not read SV2's writers for this; the review did. AS2 carries both to SV5, where the server and the worker run together.
- **The session's judgments:** the `b2c1.` prefix and case 5's inference are accepted. In case 5 the first session is signed out, so only the inert step locks that account.
- **The earlier tests:** nothing was weakened.
- **PR64's run on its head,** 50919529152 (`51d036d`), has finished: twelve of twelve jobs passed, with "Application checks passed", the chat suite 65/65, both scans clean, `ROW LOCKS (D14): PASS` and `CHAT VERDICT: PASS`.

## 6. Item 4: the CI policy's keep-list line

**Verdict: approved with AS5.** The five names match `KEEP` and its test's pin.

The line says both frozen branches are "kept while Notion links to [them] by name". That holds for `claude/magical-wozniak-yfmmx2`: 48 links on Implementation Control, 64 on the Dev Manager page, 84 on the register copy, and more in the Work Register. For `claude/fervent-cannon-68k6t6` I found none, in those pages, in the Work Register's text fields, or in the repository's `docs/`. Keeping the branch is harmless. AS5 states its real position, so that a later manager may drop it.

## 7. Item 5: the manager workflow's two texts

**AL9: approved as AS3,** with two precisions that B2-C1 showed are needed:
- **the proof's support modules count as tests.** B2-C1's record had to give two counts, 90 and 384, because the rule did not say;
- **the count ends at the session's own code head,** so lines the manager adds while integrating, such as the keep list's, are not counted as the correction's.

It defines how S2's lines are counted and does not change S2, so it needs nothing from Nathan (DM-100).

**The scoring skill's version: approved as AS4,** close to your words. I changed four things:
- **The history's address.** The skill and v9's record both place the earlier records in the HDE repository at `de27c35^`. Your words name the folder without the commit. AS4a points to v9's record, which says where the rest are.
- **The version in force.** Your words say "v9 since 21 December 2026", which the next version would make false. AS4a sends the reader to the register, which records each change.
- **Two more sentences describe the old ladder:** what "the rungs read", and "Nathan picks the model and the rung". AS4c and AS4e replace them.
- **The register:** AS4a and AS4b cite OD-90, so AS6 comes with them.

**Does v9 need a direction of Nathan's first? He has already given it.** v9's pre-registration in glow-docs (`docs/ephemeral/typesafe-ladder/v9-20261221/PREREGISTRATION-v9-20261221.md`, section 1; `96f082b`) quotes him on 21 December 2026. He asked for the update to the new models. On your exact question, he said: *"also ultracode is now available to augment any model or strength"*. The record also says he settled one of the model versions himself, and that v9 is in force once he installs the skill. The installed request and script match the record's SHA-256 values.
- **AS6: record it as OD-90,** in your words, on OD-87's pattern ("as that record quotes him"), copying his sentences from that file. It updates OD-33's and OD-34's sixth rung and OD-42's v8.2. OD-42's rule, that the installed skill is the authority, stands. Mark those three rows, and OD-10's.
- **B2-C1's review prompt** was right to carry the v9 reading.

**Four other places still name v8.2,** none of them governing Markdown: `docs/README.md` (the one-home table), the next-manager start prompt (twice) and the matrix's status line. Give them the same version-free form in the same commit.

## 8. Item 6: records and Notion

**Records since DM-105: confirmed.** OD-88's and OD-89's rows, AM14-04 to AM14-06, AM15-01, AM15-02, the review log's rows for Dev Manager 7, Dev Manager 8 and DM-106, the handoff and PR63's receipt each match what I read. My start note is merged unchanged.

**Notion, read only.** A match is stated only for the parts named.
- **Matching at `51d036d`:**
  - Implementation Control: the status heading and its first entries, and the bullets "Phase", "Next items", "Dev Manager", "Manager", "Main", "Branches", "Mistakes log" and "Standing directions";
  - the Dev Manager page: "How it works", and the rows for Dev Managers 7 and 8 and DM-103 to DM-106;
  - the register copy: 89 rows in the repository's order, eight differing only in how a file is named;
  - SV4's row; and the uses table's row for B2-C1's review, against its prompt.
- **My start note's eight stale lines and three links** are all corrected.

**For the next sync:**

| Where | What it says | What is so |
|---|---|---|
| Implementation Control, "Where the rules live" | PF01 1.21 is "for Dev Manager 7's read in DM-104, not yet merged" | It merged with PR62 at `5dde5e3` and was approved in DM-105 |
| SV5's Work Register row | Nothing on its carried items | The workflow's step 5 asks the row to point to them; with AS2 it matters |
| Implementation Control, "Merges", once PR64 merges | The keep list without App Manager 14's frozen branch | Add it. The summary's stamp moves then too, for AS3 to AS5 |

## 9. Item 7: the merge

**Verdict: confirmed as you list it,** with the order made exact and two additions:
1. AS1 to AS6 applied by script, in one Markdown commit. No non-Markdown path changes, so B2-C1's review still covers the code, and my own words need no new read.
2. **Added:** PR64's description names the manager workflow's change too. It lists only the CI policy's today.
3. The PR run on that head, the checklist, then ready, Codex's last pass, and the merge.
4. **Added:** the manager branch takes up `main` before the receipt is written (step 7; DM-57).
5. The receipt, the prune and the cleanup's summary. I expect it to delete only `claude/funny-pasteur-4i3ald`.
6. "Carried to SV4" emptied (D30). Its entry "waiting on B2's exact-head review and Dev Manager 7's pre-merge read" is closed by DM-105.
7. The revert branch has no further use. It stays listed as unmerged: no session can delete it, and no one asks Nathan to.

Then SV5's brief, for my first read. I will look for AS2 in it.

## 10. Our own errors

- **The rewrite was the Dev Manager's design.** AO1 (DM-103) made the sweep delete first and write the row again on a failure. F1 and S1 both follow from deleting first. Neither DM-103 nor DM-105 weighed changing the row's key instead.
- **My start note missed** the "not yet merged" line above.
- **One of my Notion searches was too wide.** It covered the whole workspace and returned snippets from pages outside this project. I used none of them, and I have told Nathan what it showed. I will read only named pages and databases.

## 11. The words

Each old passage occurs exactly once in its file at `51d036d`, checked by script. The script applied every pair to copies, and found each new passage once and each old passage gone.

**AS1** — `docs/planning/sv4-chat-notifications.md` (D24: what one dropped connection does; the brief's revision 16):

> ```
> B2's custody sentences state that exception, as D18 states its own. This all rests on one rule, which B2 and every later change keep:
> ```
> ```
> B2's custody sentences state that exception, as D18 states its own. **One dropped connection is enough for such a failed rewrite** (DM-106; B2-C1's review, S1): outside a transaction Django does not replace a dead connection, so the rewrite and every later row of that run fail while the database is up. That is accepted only while the sweep is sealed and nothing schedules it; SV5 closes it before anything but the proof runs the sweep (the carried-items file, "Carried from B2's post-merge exact-head review"). This all rests on one rule, which B2 and every later change keep:
> ```

**AS2** — `docs/planning/carried-to-later-items.md` ("Carried from B2's post-merge exact-head review": SV5's precondition, in place of the last two entries):

> ```
> - **For the next change to `glow_persistence/models.py`** (B2-C1's record): `PendingTokenDiscard`'s docstring states the sweep's old custody exception; it leaves out the failed delete and a stop before the row's rewrite (D24, revision 15). `glow_notifications/persistence.py`'s "Custody" paragraph (lines 58 to 63 at `b3629fc`) states the same old exception (B2-C1's review, N3).
> - **From B2-C1's exact-head review, for SV5** (S1, N1 and N2; the SV4 record; S1's disposition waits on DM-106): a usable connection before each of the sweep's rewrites, an honest count or wording when the database is down, lock or statement timeouts, a database case for a real drop and one for the holder's stop after a failed delete, and the same connection rule for the worker's own loop.
> ```
> ```
> - **A precondition of SV5: nothing but the proof runs the sweep until this is done** (DM-106; B2-C1's exact-head review, S1 and N1 to N3; D24, revision 16). SV5's brief folds it in:
>   - **A dropped connection costs no token.** The brief weighs two forms:
>     - (i) **the row keeps the reference until the store has answered** (the Dev Manager's recommendation). In place of the delete, the sweep changes the row's key in one committed statement, so a save that still holds the old key is refused as it is today; if no row was changed, the sweep stops. It then reads the registrations. If one holds the reference, it deletes the row and discards nothing; otherwise it calls the store and then deletes the row. Any failure leaves the row for the next run, and a second discard changes nothing (the store's port). No row is written again, so the failed rewrite and the sweep's own custody exception both go;
>     - (ii) **D24's form, with a usable connection before each rewrite.** The check asks the connection itself (`is_usable()`), or runs with `CONN_HEALTH_CHECKS` on. `close_if_unusable_or_obsolete()` alone, the review's prototype, misses a connection that died with no error raised on it yet, as during the store's call, unless `CONN_MAX_AGE` has run out. That is 0 under the proof, so the prototype's probes could not show it.
>   - **An honest count:** `lost` and its log line are true only of a reference that no row holds. After an outage or a timed-out statement the sweep does not know, and says so; a row it did not reach is not counted `lost`.
>   - **Timeouts** (N1): a lock or statement timeout, so that a half-open connection's abandoned transaction cannot stall a run.
>   - **Cases on the database:** a connection really dropped before the read of the registrations, and during a store call that fails, each under the worker's own connection settings; and, if form (ii) stays, the holder's stop after a failed delete (N2).
>   - **The worker's loop:** Django replaces a dead connection only when a rollback fails or at a request's start and end, and a worker has no request. So each pass of every consumer and sweep starts with a usable connection.
>   - **The words, in the same change:** every home of the sweep's custody exception: D24, `data-model.md`, `production-contracts.md`, `glow_notifications/sweeps.py`, `glow_notifications/persistence.py` ("Custody"; N3) and `glow_persistence/models.py` (`PendingTokenDiscard`). The last two still state it as it was before revision 15.
> - **For SV5's composed run** (DM-106): the review's deadlock search ran SV3's like only to its stale-batch refusal, and SV2's field, staff and media writers not at all. The composed server and worker run each of them against the notification deliverer.
> - **For the next change to `glow_notifications/logout.py`** (DM-106): `Row`'s docstring says its reference is "never logged or returned", but `revoke` returns it to its caller inside the package, as the module docstring has said since B2-C1.
> ```

**AS3** — `docs/planning/manager-workflow.md` (step 6: AL9, how a correction's lines are counted):

> ```
> is re-reviewed by a delta review, not by a new full exact-head review. The delta review reads every path the correction touches
> ```
> ```
> is re-reviewed by a delta review, not by a new full exact-head review. Its non-test lines are the lines it adds and removes, as `git diff --numstat` counts them from the commit its prompt names to its session's code head, in every file but Markdown and tests; the proof's suite, case and support modules are tests, and docstrings and comments count. A brief or a Dev Manager read that confirms a delta review before the code exists makes it conditional on that count. The delta review reads every path the correction touches
> ```

**AS4a** — `docs/planning/manager-workflow.md` (step 3: the reading; the old passage is the consultation's first *Old* in item 5, not repeated here):

> ```
> with the skill's request and prints the cell (a model, an effort level, and "with ultracode" when it is on), the score, every level probability, the ultracode probability, every model probability, the cells computed from them, the confidences and the flags. The installed skill carries the request in force and its rule and is their authority (OD-42), so this workflow does not say which version is in force: each reading names its own. The register records each change (v8.2, OD-42; v9 from 21 December 2026, OD-90), and v9's record, in `amthorn78/glow-docs` at `docs/ephemeral/typesafe-ladder/v9-20261221/`, says where the earlier ones are.
> ```

**AS4b** — `docs/planning/manager-workflow.md` (step 3: the directions it rests on):

> ```
> (OD-10, OD-30, OD-33, OD-34). Run the Claude skill
> ```
> ```
> (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). Run the Claude skill
> ```

**AS4c** — `docs/planning/manager-workflow.md` (step 3: the description):

> ```
> The rungs read the cost of a miss, whether a later gate follows, whether the object is new or already reviewed once, its size in round units, and whether many independent readers are needed; a description that omits these facts reads lower than the work deserves.
> ```
> ```
> The skill lists the facts its questions read. A description leaves none of them out and adds none that is untrue, because the reading moves with them.
> ```

**AS4d** — `docs/planning/manager-workflow.md` (step 3: the matrix and the uses table):

> ```
> The six-rung ladder and the evidence behind its rung texts are in the [reasoning-strength matrix](reasoning-level-matrix.md), whose request and readings are v6's, kept as history (DM-31 P-11); v8.2's are in the skill and the HD engine repository's record above. The Notion page *TypeSafe effort scorer — Glow app usage log* carries the uses table, every reading of both versions.
> ```
> ```
> The six-rung ladder used before v9, and the evidence behind its rung texts, are in the [reasoning-strength matrix](reasoning-level-matrix.md), whose request and readings are v6's, kept as history (DM-31 P-11); the later requests are in the records above. The Notion page *TypeSafe effort scorer — Glow app usage log* carries the uses table, with every reading's version; readings of different versions are not one series.
> ```

**AS4e** — `docs/planning/manager-workflow.md` (step 3: what Nathan picks):

> ```
> Nathan picks the model and the rung; his pick is not asked for or recorded (OD-53, D1).
> ```
> ```
> Nathan picks the cell; his pick is not asked for or recorded (OD-53, D1).
> ```

**AS5** — `docs/operations/ci-and-branch-policy.md` (the branch cleanup's keep list):

> ```
> the manager branch `claude/practical-maxwell-nw906f`, App Manager 14's frozen branch `claude/fervent-cannon-68k6t6` and App Manager 13's, `claude/magical-wozniak-yfmmx2` (each kept while Notion links to it by name), and `claude/dev-manager`, held in the script
> ```
> ```
> the manager branch `claude/practical-maxwell-nw906f`, App Manager 13's frozen branch `claude/magical-wozniak-yfmmx2` (kept while Notion links to it by name), App Manager 14's frozen branch `claude/fervent-cannon-68k6t6` (no link by its name was found, DM-106, so the script's next change may drop it) and `claude/dev-manager`, held in the script
> ```

## 12. Checks

- **Git:** `git ls-remote origin` lists seven branches, as the handoff says. One merge base, `5b7b021`. No non-Markdown path differs between `b3629fc` and `51d036d`; nine differ from `main`.
- **The trusted classifier** (`main`'s, SHA-256 beginning `b564c62f4a076f51`, outside the checkout, `python3 -I`, full SHAs): `"full": true`, `behavior-or-empty`, for `5b7b021` to `51d036d`; `ordinary-docs-only` for `b3629fc` to `51d036d`.
- **On a copy of `51d036d`,** each package in an environment installed from its own hash-locked file, under `env -i`:
  - API: `Ran 760 tests … OK (skipped=2)`; `check` clean; Ruff, format (195 files) and mypy (114 files) clean; "No changes detected";
  - proof: `Ran 431 tests … OK`; Ruff, format (78 files) and mypy (78 files) clean;
  - cleanup: `Ran 18 tests … OK`;
  - reversals, offline: r1, r3, r4 and r12 each fail the test the record names; N2's edit fails none of the 760 or the 431.
- **The model of S1:** nine scenes, on `main`'s sweep and `b3629fc`'s, and on scratch copies of the prototype, a direct `is_usable()` check and the re-keyed row, with `CONN_MAX_AGE` 0 and none, and once with health checks on. The three scenes not in section 3's table lose nothing in any form.
- **GitHub,** `GET` only: PR64 (a draft at `51d036d`), run 50919529152's jobs and its gate, scope, API and chat logs. Codex completed on `fa25be1` with no findings; no review thread.
- **Notion and glow-docs:** as above, read only. glow-docs was not in this session, so I attached it with read access (OD-74).

Status: complete
