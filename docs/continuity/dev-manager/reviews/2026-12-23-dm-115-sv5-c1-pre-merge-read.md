# DM-115: SV5 C1's pre-merge read (PR68), with its correction C1-C1

- **From:** Dev Manager 9 (`session_01Q789u27KcFbQFuDekpjos8`), 23 December 2026, for App Manager 16. Nathan carries it.
- **Read at:** `75f19f7c2c85138c904bf7eb75f7de8c39b5f084` of `claude/practical-maxwell-nw906f`; the code at `10457d0fc55099a9404fca0deae2e99172d95e1d`, on `134aadc6aa567e03d08c7ee8e2a669312c711d0f`. No non-Markdown path changed from `10457d0` to `75f19f7`.
- **Verdict: PR68 is approved to merge,** with BB1 to BB3 applied as words. Nothing in the code has to change first.

## The answers

| Question | Answer |
|---|---|
| 1. C1-C1 against BA1 to BA4 | **Met.** R6's move to C2 is what BA4 says |
| 2. The four nits, and R11 | Homes approved. N1 gets an earlier deadline and one more place (BB1) |
| 3. C1 whole, and the prompt's nine decisions | **Approved, all nine.** The second has two effects that nothing records (BB2) |
| 4. The governing read | **Approved** at `75f19f7` |
| 5. The Chromium retry | **A third repair, simpler than both** (BB3); in C2, as its first commit |
| 6. C2's size | **One session,** with an order that gives a place to cut (section 6) |
| 7. The merge | Section 7 |

## 1. C1-C1

- **R1 to R5 have the approved forms.** I read the code and the 13 tests whole. My probes from DM-114, run on `10457d0`: five lost workers try at 0, 30, 90, 210 and 450 seconds and end at 480, and the mixed orders keep the same waits; one push and one store call after a lost connection; no push after a spent margin; a wrong database leaves the expiry step.
- **The tests are BA2's.** R3's runs the real path from the sweep to `glow_chat`'s transaction, in the worker and in both commands. R1's, R2's and the fifth lapse's run on PostgreSQL.
- **BA3's words are in the guides,** and they say what the code does. The one place still on the old rule, the 60 seconds for the recheck, is right until C2 takes R6, and the guide says so.
- **My own run** of the offline suites on `75f19f7`: 992 API tests and 475 proof tests, all passing. I ran no database case; run 51343104888 and the delta review stand for those.

## 2. The nits, and R11

**N2, N3, N4 and R11: approved** as the record and the carried-items file have them.

**BB1. N1 waits for the next change to its file, but its deadline comes earlier,** and it has a second place.
- **Why earlier.** On loopback an unreachable database refuses at once. The long wait begins when the database is on another machine, which is stage 2, and the first real push comes later than that.
- **The 110 seconds are not a ceiling.** The 10 seconds are for each address the database's name gives (DM-113).
- **The second place** is `_discard_retired` in `glow_notifications/sweeps.py`: it asks again at each retired reference after a failed question.

In `docs/planning/carried-to-later-items.md`, old:

> ````
> at the latest before the first real push (P11B): **N1,** with the database unreachable the push loop asks for a connection at every device, up to 10 seconds each, after the lease has no time left too; stop at the first failed question.
> ````

New:

> ````
> at the latest before the worker runs on a database that is not on loopback (stage 2), or before the first real push (P11B), whichever comes first (DM-115): **N1,** with the database unreachable the push loop asks for a connection at every device, up to 10 seconds for each address the database's name gives, after the lease has no time left too; stop at the first failed question. `_discard_retired` in `glow_notifications/sweeps.py` does the same at each retired reference, and takes the same change.
> ````

## 3. C1 whole

**C1 meets D11 to D13 and its acceptance check,** as BA6 corrected them. The nine decisions:

| Decision | Answer |
|---|---|
| 1. One role for each process | Approved, with R8 in the P11 plan |
| 2. A feature that is off | Approved for development and test, with BB2 |
| 3. The loop in a thread | Approved. C2 gives it a `threading.Event`; only the command needs the flag |
| 4. An unknown type is left and said | Approved. Settling it would lose work without a word |
| 5. The photo pages go on | Approved. A restart begins at the first page again, which the record says |
| 6. Chat's wait is the worker's | Approved. Nothing but the suites may drain chat by hand, since a drain skips the wait |
| 7. Each event judged at the head | Approved. Order rests on it |
| 8. The mark does not rest on the plan | Approved. After `mark_failed`, a message can stay `pending` beside its dead letter; reconciliation finds it by the event |
| 9. An idle pass logs nothing | Approved |

**BB2. What a feature that is off leaves behind.** Stage 2 can come before the first real push, so push may be off there for a while. Two things follow from `Worker.pass_once` and the push's check, and no text says them. In `docs/testing/p11-deferred-acceptance.md`, "SV5 C1 carryforward", add:

> ````
> - **Before a deployed worker runs with push off, and before push is first turned on** (DM-115). With push off, its events stay pending and none of the notification sweep's four steps runs, the expiry of sessions among them: an expired session is still refused, but it is not marked. When push is turned on, every waiting event is delivered, and the send's check has no age limit, so a member could be told of a match or a message that is months old. Before the first, settle whether expiry runs without push. Before the second, settle what happens to the events that waited.
> ````

## 4. The governing read

**Approved at `75f19f7`:**
- **My eight replacements** are applied exactly, by script. `CLAUDE.md` and the manager workflow hold nothing else new.
- **The CI policy's line, OD-99's note and OD-100's row** say what Nathan said and what DM-114 settled.
- **PF02:** R39's sentence and R58's are right. The counts in section 6's table match the entries they name, and AM16-07 to AM16-10 each have a place.
- **The brief's revisions 5 and 6** carry R6, R7 and M2 to C2 with the conditions of BA1f, BA5 and BA7.

## 5. The Chromium retry

**The diagnosis is right.** I read the job's log. The first attempt was stopped after 10 minutes, at about 77 kB/s. The retry ended on the package lock that the first attempt's `apt-get` still held. The libraries the browser needs were already on the runner, and so was `fonts-liberation`.

**BB3. The repair: only the retry goes without the system packages.** The first attempt stays as it is. The retry ends the leftover `apt-get` and runs `npx playwright install chromium`.
- **Against (ii):** it would change the fonts of every run, to repair the rare one.
- **Against (i):** it goes back to the same slow mirror, and needs longer limits.
- **This one** needs neither the mirror nor the lock, so the limits can stay: 10 and 6 minutes with the pause still fit in 25. A normal run does not change at all.
- **It cannot pass falsely:** a missing library fails the browser's start, and a missing font can only change a measured layout.
- **I have not tried it.** It is shown on a branch, with the first attempt stopped on purpose, and is kept only if the rendered checks then pass with no assertion changed. If they do not, use (i).

In `docs/planning/carried-to-later-items.md`, old:

> ````
> **The change to make,** besides the limits above: before the retry, end the first attempt's leftover `apt-get` and wait for the lock, then `sudo dpkg --configure -a`; shown by a step that is stopped on purpose, on a branch. **When** goes to the Dev Manager with DM-115: with C2, as a commit of its own (the manager's recommendation), or as an item of its own before C2.
> ````

New:

> ````
> **The change to make** (DM-115, BB3): the first attempt stays as it is; the retry ends the first attempt's leftover `apt-get`, then runs `npx playwright install chromium`, without `--with-deps`, so it needs neither the mirror nor the lock, and the limits stay. It is shown by a first attempt stopped on purpose, on a branch, and kept only if the rendered checks then pass with no assertion changed. Otherwise the retry waits for the lock, runs `sudo dpkg --configure -a` and installs with `--with-deps`, and the limits are raised as above. **When:** SV5 C2's first commit, with the CI policy's paragraph "Toolchain installs are retried once".
> ````

**When: (a), C2's first commit.** OD-21 names "a focused repair item" for a failure that is not the item's. DM-41 and DM-59 did not make one: the first put the repair in the current item, the second in the next change to the workflow. An item of its own would only wait in front of C2. Three conditions keep it focused:
- it is a commit of its own, pushed first, and its run finishes before the next push;
- the manager reads the whole workflow diff under the policy at `main`, as root `AGENTS.md` asks;
- if C2 is held up, that commit gets a pull request of its own.

**This does not hold PR68.** The failure can turn a good head red; it cannot turn a bad one green. The code that merges, `10457d0`'s, has passed whole three times since (51343104888, 51349474191 and 51358307316). OD-21 is Nathan's rule, so the relay tells him of this reading.

## 6. C2's size

**One session.** Its production code is the chart step and three small fixes, two of them in the function the chart step's lane uses. The journey, AC1's commands and the concurrency run are proof code. The order, each with its own commit:
1. the workflow's repair (BB3);
2. R6, R7 and M2, with their tests;
3. the chart step;
4. the journey, AC1's two commands and the concurrency run.

**The place to cut is after the second.** If the session stops or runs long, the first two go to review and merge without the rest, and the brief needs no new read for that. C2's prompt also lists the carried entries of each file it changes, N3 among them.

## 7. The merge

1. Apply BB1 to BB3 by script, with the records.
2. PR68's run on the final head, whole. **I need no further read** if only Markdown is added: these words, this report, the dispositions, the mistakes log with its places in PF02, and the records.
3. Codex asked once on that head. A refusal on usage limits is recorded and does not block (OD-100).
4. The checklist, marked ready, the merge, the receipt, the prompts pruned.

**If the mirror fails the final run in the same way,** the repair prevents this item from being verified, so by OD-21 and DM-41 it becomes PR68's own: bring it back to me and re-run nothing.

## 8. Notion, and the pull request

- **Notion** (read only, by page ID; last edited 14:38 UTC, the register copy 12:53): Implementation Control's "Phase", "Next items", "Main", "Branches", "Dev Manager" and "Mistakes log" bullets, "Standing directions" (OD-01 to OD-100), SV5's row, and the DM-114 and DM-115 rows match `75f19f7`. The register copy has all 100 rows. Nine differ in text: the eight known ones, and OD-99, only in how it names `CLAUDE.md`. **No mismatch.**
- **PR68:** draft, head `75f19f7`. Its run on that head, 51358307316, passed thirteen of thirteen jobs. No review thread.

## What I read and ran

- **Read whole:** the consultation; C1-C1's code and tests; its record, verification and delta review; what changed since `6d37b76` in the guides, the carried items and the P11 plan. C1's own code I read for DM-114.
- **Read in part:** C1's prompt (the lines marked "(this prompt)"), the workflow's Mobile job, and the failed job's log (its Chromium steps).
- **Ran, in a cleared environment on a scratch copy:** both offline suites and my probes. No lint or types this time, and no reversal of my own.
- **Not done:** any database, provider, HDE, Railway or TypeSafe call; any write to GitHub or Notion. The three HDE names and the three Stream names are absent from this environment.

Status: complete
