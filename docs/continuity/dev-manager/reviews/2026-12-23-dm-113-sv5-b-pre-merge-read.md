# DM-113 — SV5 B's pre-merge read (PR67)

- **From:** Dev Manager 8, `session_01Q789u36dhmxexzQPwrtcnw` ("Glow Dev Manager 8"), on `claude/dev-manager`, 23 December 2026.
- **To:** App Manager 16, through Nathan (OD-25, OD-97). App Manager 15 sent it, and handed over while I read.
- **Consultation:** `docs/ephemeral/2026-12-23-dm-113-sv5-b-pre-merge-read.md`, read whole at `9b71629090fd18008e0be45fc4680da55d585915` of `claude/practical-maxwell-nw906f`. I also read the three handover commits after it. **This read covers `d5acaf81b477a82af9095af3401ed4f9e191099e`,** PR67's head now. The code head is `e33a6135932875bd2ecbf8681c5a9081a4af0365`, and only Markdown has changed since. `main` is at `3904697def7937a8338f935416c9af0b37d99361`.
- **Labels:** AZ1 to AZ4 have words in section 7. All are Markdown, and none is a governing text. The next label is BA.
- **Nothing here needs holding back.** What earlier reports withheld stays withheld.
- **Environment** (names only): none of the six forbidden names is present. I called no provider, database server, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub, Notion or glow-docs.

## 1. Answers

| Item | Verdict | In short |
|---|---|---|
| **PR67** | **Approved to merge** | With AZ1 to AZ4. If only Markdown is added, and it is these words, this report, its dispositions and records, it needs no further read |
| 1 F1 | **(a): kept, as a stated limit** | The guide says it (AZ1). AC1's brief decides the rest, for every slice at once (AZ2) |
| 2 B-C1 | **Confirmed** | It is the form I gave, a little stricter. The profile's row was my mistake (section 3) |
| 3 The governing read | **Stands** | PF02 and the manager workflow are my text, and what AY4f allows |
| 4 B whole | **Approved** | All four choices no brief gave. Two limits go to the P11 plan (AZ4) |
| 5 The merge, and session C | **Confirmed** | With three notes (section 5). Two traps for C's prompt (AZ3), and advice on its size (section 6) |

## 2. Item 1: F1

**The finding's facts are right.** I checked them with the pinned driver's own classes, and with the slices' own transaction code over a stand-in connection. **The remedy is not, for three reasons:**

- **It would split one command's answers.** SV2's and SV3's own statements call every error but an integrity error retryable, a missing table included, and have since before SV5. Only the nested part would differ.
- **The line it draws is in the wrong place.** Option (b) calls every `InternalError` but `25P03` lasting. A database that has turned read-only in a failover (`25006`) is one too, and it passes. And a full disk, an I/O error and a missing file, which do not pass by themselves, are `OperationalError`, a timeout's own type. The driver's type cannot tell the two apart anywhere.
- **The old answer was no better.** Before B-C1 the member was told that the like, or the block, conflicted with something. It did not.

**What `retryable` means is the real point.** It says that a repeat is safe. It does not say that it will work. That is true here: nothing was stored. AZ1 puts it in the guide, where the app's author reads it.

**Later, once, and for every slice.** AC1's brief already decides whether the contract gains a code for the server's own fault. AZ2 puts this question beside it. I do not promise a change: if the contract gains no code, this stays as it is.

**The reviewer was right to raise it.** My ruling was one line in a table, and the prompt did not name it.

## 3. Items 2 and 3: B-C1, and the words

**B-C1 against DM-112, section 6,** read line by line:
- **The three places, the handler and the guard** are my form. The two functions name the `error` outcome as well as its reason, and the like still refuses `no_change`. Both are stricter than my trial, and right.
- **The three cases can each fail.** Each checks that one statement waits, and that it is the nested writer's. On the code before B-C1 each finds 409, by its session's own reversal.
- **55 non-test lines, 15 paths,** counted from the diff. No earlier assertion changed outside the eight tests.

**The profile's row was my mistake first.** I wrote that only the nested writer waits for it, without opening `_profile`, which takes that row `FOR UPDATE`. It cost a stop and a question to Nathan. The table in SHARE mode is the right hold. Please add to AM15-23 that the Dev Manager had not read it either.

**The delta review's two other points** go to session C, as proposed. Its departures are recorded, and none changes what it found. By its own report it ran where three forbidden names were set, stopped, told Nathan, and used none of their values. That is what `CLAUDE.md` asks.

**The governing read of DM-112 stands.** By script:
- the manager workflow is exactly my text;
- PF02 is my text, with AM15-19 to AM15-24 in their rules' sources, five rows of section 6 with their counts, and the header's line;
- all 274 log entries are placed, and every count equals its list.

**The three handover commits change no governing text.** OD-96, OD-97, the handoff, the start procedure and `manager-tools.md` are in order. Since App Manager 16 keeps this branch, no keep-list change is needed, and the question an earlier handoff put to me falls away. I ran the word-applying command of `manager-tools.md` on my DM-112 report: it gives my text in all six files.

## 4. Item 4: B whole

**D9, D10 and B's acceptance check are met.** I read the code whole for DM-112 and B-C1's for this. What I added now:

- **Every Glow route.** I sent a valid request to each of the 43 method and route pairs of Glow's own slices, under the composed URL file, with a database whose first statement fails in five ways: a lock's timeout, a statement's, an idle transaction, a lost connection and a deadlock. The 42 that reach a statement of their own all answer as retryable. The other, `account/access`, reads only at the door, which B's own test covers.
- **On PostgreSQL,** run 51263844041, on the same code, passes B's six sweep cases (four dropped connections, a run that stops, and the worker's three timeouts with a half-open connection), its two retention cases, its eight timeout cases, and the real process's two.

**The four choices no brief gave:**

| Choice | Verdict |
|---|---|
| The server's timeouts, two, three and four fifths | **Approved.** At every setting from 1 to 30 seconds they come in the right order, end before the request, and never pass the worker's. At the default, two full waits on a lock fit in one request. The third does not, which is R4 |
| `migrate` as the server's own command, with no timeout | **Approved for development and test.** Django picks it, and nothing else asks for that set. On a database that serves members it needs a limit of its own (AZ4) |
| The closed list, 37 removed and one kept | **Approved.** I traced every reader of the events' table. Chat's reads join `message_submitted` alone, and both deliverers read only events not yet settled. No removed event can be written again, since each key carries a version that only rises |
| A missing photo adapter, not retryable | **Approved.** No repeat helps until the server changes |

**Two limits that no record sends to stage 2 (AZ4):**
- **The connection attempt** has its own 10 seconds, outside B's timeouts. Against a database that does not answer at all, the server's process can end before the member gets an answer. On loopback a stopped database refuses at once, so this matters from stage 2.
- **A migration that waits for a table** makes later requests for that table wait behind it.

## 5. Item 5: the merge

**The steps are right.** Three notes:

- **F1's disposition** becomes "kept, DM-113", in the record's table and in PR67's checklist.
- **The run must finish on the final head.** Each push cancels the run before it, as the handover commits did to three. So make one last batch: this report, its dispositions, AZ1 to AZ4 and the records. Then push nothing until its run is done.
- **The cleanup should delete three branches:** `claude/lucid-franklin-n8rzau`, `claude/eager-fermat-hp5ax8` and `docs/sv5-b-c1-delta-review`.

## 6. Session C's prompt

**Two traps in what B leaves (AZ3):**
- **The sweeps' commands close the connection.** Each wraps itself in `connecting_as`. A worker that ran them would lose its advisory lock each time. I tried it: after `run_retention()` the connection is the same one and open, and after the command it is closed.
- **A second worker cannot wait in `pg_advisory_lock`.** The worker's own timeouts end that wait.

**C is too large for one session, I think.** By the brief's list it is larger than B, and B took one correction and two reviews. The brief lets the chart step become a session of its own. **I would do that now, and put three more things with it:**
- **C1:** the worker, the registry, the lanes for what exists today, the retries and dead letters (D13), the sweeps' steps, and the real processes' cases. The registry names the chart step as an owner still to come, so that one type stays pending until C2.
- **C2, before AC1:** the chart step, the journey with the worker alone, AC1's two commands, and the concurrency run.

This is advice, not a condition. **If you cut it this way, the brief needs no new read from me:** write it into the brief, and list it for C1's pre-merge read.

## 7. The words

Each pair is the passage as it stands at `d5acaf8`, then its replacement. A script checked that each old passage occurs once, there and at `9b71629`.

**AZ1** — `docs/architecture/production-contracts.md` ("A timeout or a lost connection": what `retryable` says):

> ```
> An integrity error and an operation asked for inside an open transaction keep their own answers. A page of discovery can come
> ```
> ```
> An integrity error and an operation asked for inside an open transaction keep their own answers. **`retryable` says that a repeat is safe, not that it will work:** a lasting fault of the database, such as a full disk or a damaged page, can get the same answer, because a slice knows an error by its type alone (DM-113). A page of discovery can come
> ```

**AZ2** — `docs/planning/carried-to-later-items.md` ("Carried to AC1's brief": a code for the server's own fault):

> ```
> AC1's brief decides whether the contract gains one, since its client is the first to read the codes.
> ```
> ```
> AC1's brief decides whether the contract gains one, since its client is the first to read the codes. **With it goes the same question for the slices** (SV5 B-C1's delta review, F1; DM-113). Today they answer a lasting fault of the database as retryable, in their own statements and in a nested chat writer alike, and the server's log does not say which fault it was. If the contract gains the code, every slice tells the two apart at once, and by PostgreSQL's own code, not by the driver's type: the idle timeout (`25P03`), a damaged page (`XX001`) and a database turned read-only in a failover (`25006`) share one type, and a full disk (`53100`) has a timeout's.
> ```

**AZ3** — `docs/planning/carried-to-later-items.md` ("Carried to SV5 C": two traps for the worker):

> ```
> The helper does not say that it replaced a connection, which C's advisory lock needs to know (D11).
> ```
> ```
> The helper does not say that it replaced a connection, which C's advisory lock needs to know (D11). **Two traps beside it** (DM-113). The commands `retention_sweeps` and `notification_sweeps` close their thread's connection on the way in and out (`connecting_as`), so a worker that ran them would lose its lock each time: it calls `run_retention` and the sweep's steps instead. And a second worker cannot wait in `pg_advisory_lock`, because the worker's own timeouts end the wait: it tries (`pg_try_advisory_lock`), pauses, and tries again.
> ```

**AZ4** — `docs/testing/p11-deferred-acceptance.md` ("SV5 B carryforward": the connection attempt, and a migration's wait):

> ```
> - **The keepalive's 10 idle seconds** are not below the default request timeout of 10 (N8). It matters once the database is not on loopback.
> ```
> ```
> - **The keepalive's 10 idle seconds** are not below the default request timeout of 10 (N8). It matters once the database is not on loopback.
> - **Nor is the connection attempt's own bound** (`connect_timeout`, 10 seconds for each address the name gives; DM-113). Once the database is not on loopback, one that does not answer at all can end the server's process before the member gets an answer. This bound goes below the request timeout with the keepalive's.
> - **A migration on a database that serves members** (DM-113). `migrate` has no timeout, by design. While it waits for a table, later statements on that table queue behind it, and their requests can end in a 503. Stage 2's procedure gives a migration a lock timeout of its own, and tries it again.
> ```

## 8. Checks and limits

- **On a clean export of `9b71629`:** the API's 971 offline tests and the proof's 475 pass. The trusted classifier says full scope. The pull request changes no lock, workflow, `Dockerfile`, migration, contract, script or mobile file.
- **GitHub** (`GET` only): runs 51261388130 and 51263844041, thirteen of thirteen jobs each. Codex found nothing on `e036672`. PR67 is a draft, with two threads, both answered and neither resolved. The run on `d5acaf8` (51274235836) was still going when I wrote this. The final head's run is the one that counts.
- **Notion matches `d5acaf8`:** the register's 97 rows (eight differ only in how a file is named, as before), the control page's standing lines by PF02-R11's script, the summary's stamp, SV5's row, and the Dev Manager page's rows for DM-112 and DM-113. SV5's row still names App Manager 15 under Owner Role, for App Manager 16's first sync.
- **The words:** all 4 pairs were read back out of this file and applied to the texts at `d5acaf8`.
- **From PostgreSQL's documentation, not run:** that a timeout ends a wait in `pg_advisory_lock`, and that later statements queue behind a waiting migration. I run no database.
- **Not run:** any database suite. CI's runs are the evidence.

Status: complete
