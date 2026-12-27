# DM-134: SV2-S merges without more measuring, and its pre-merge read

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 26 December 2026, for App Manager 18. Nathan carries it.
- **Read at:** `a6fd6a7e2f8f92ee4c7a1551ec75ee4dac338d06` of `claude/practical-maxwell-nw906f`. The code head is `ebe5e747129bccb6622eb08ab251486057a8a7ef`.
- **SV2-S merges without the measuring,** once C2's delta review has approved it. M11 finds the cause.
- **This is also SV2-S's pre-merge read.** The merge needs no further round with me (BU6).
- **The delta review can start now.**
- **Nothing here waits for a decision of Nathan's.**

## The answers

| Question | Answer |
|---|---|
| 1, measure before the merge | **No.** SV2-S merges (BU1), and the measuring would not have decided it (BU2) |
| 2, M11's place | **After M10: yes. Before stage 2: too late.** It comes before the next item that adds a command to the server (BU3) |
| 3, C2 as it is built | **As I gave it** (BU4) |
| 3, its delta review beside the measuring | **It starts now,** and there is no measuring (BU4) |
| 4, AM18-23 and AM18-24 | **In their right places** (BU5) |
| Not asked: the pre-merge read | **Done, at `a6fd6a7e`** (BU6) |

## 1. R1: the ten runs

**BU1. SV2-S merges.** BT5's rule was there so that a result like this one would be looked at. I have looked, line by line.

**What SV2-S changes in that run,** by reading. Two of its 22 kinds of write send more while they hold the account's row:

| What the run does | Statements sent while the row is held, `main` | With SV2-S |
|---|---|---|
| Saves the gender | 39 | 41 |
| Saves the "show me" sets | 26 | 30 |
| Reads the catalog before that save | 19 | 21 |
| Everything else in the run, the worker's steps included | the same | the same |

- **That is under one in a hundred of all that the run sends.** The members' own start adds nothing more: a page asks about each pair and reads the priorities in the same statements, with a start or without. And the run picks its pairs by itself, so the order of a page moves nothing.
- **There is nothing in SV2-S to correct.** Each command that names the catalog's version reads every setting of the catalog, and SV2-S adds one setting (D1). What could be cheaper is how settings are read, in every command. That is M11's (BU3).
- **Chance is a fair part of the count.** Dealt at random into two fives, these ten runs meet BT5's rule in 41 of 252 ways, about one time in six. The limit itself, met 13 times against 1, comes that far apart about one time in 40.
- **OD-21 is kept.** The failure is older than SV2-S, its repair is an item of its own, and CI is dependable on this point: 92 runs now, 13 of them with SV2-S's code, and none met the limit. Nobody is served before stage 2.

**What stays open:** SV2-S may still make the failure likelier in a way that neither of us sees. The record says so (section 7).

**My order of the runs was a weak one.** With strict turns, always `main` first, a disturbance that comes and goes in step with them falls on one side alone.

**BU2. Why the measuring would not have decided it.**

- **Its first rule is met by chance about every second time.** It looks at many commands, by two figures each, over two pairs of runs. I simulated it with no difference between the sides: it was met in 24 to 81 of 100 tries, 55 in the middle, by how many commands and holds one assumes. With every command truly 5 in 100 slower on one side, it was met in 64.
- **It cannot see what SV2-S adds.** That is 4 statements on 26 at most, and the rule asks for a quarter more time.
- **Its second rule can only be met by chance.** The one lock that SV2-S adds is a shared one, on the new setting. Only a publication would hold it against anybody, and the run publishes nothing.

So it would most likely have sent SV2-S back for a correction that nobody could name.

## 2. M11

**BU3.**

- **After M10: right,** for your reason.
- **Before the next item that adds a command to the server.** By today's order that is P07.2, or AC3 if its brief takes a new command. M10 and AC2 add none. Left until stage 2, five items of server work would each meet this failure in their reviews, and there the run could no longer tell a new fault from the old one.
- **Its first step is your measuring, on one side alone,** with one figure more: how the time of a hold divides.
- **Where it looks first: the settings.** Each is read with two statements, one after the other, while the row is held. For a save of the gender that is 24 of 41. One statement could lock all their pointers in name order (D19), and one could read their versions.
- **Until then each review outside CI is told what this failure is.** The delta review's prompt has such a line. M10's review is the next to need it.
- **PF01's words,** at its next revision, in §8's stage 1 after "AC1 to AC3;": "M11, why commands wait for an account's row on a slow machine (OD-21; DM-134), after M10 and before the next item that adds a command to the server;".

## 3. C2 and its delta review

**BU4. C2 is as I gave it.** I read its whole change: the rule, the clearing, the case with its 29 planted copies, the new discovery case, and the words. All 22 pairs of DM-133 stand as given. On its head the offline tests pass (1,134, 530 and 66), and my 400 random sequences of publications, run on its own code, moved no answer and took none away. Carrying `DiscoveryPriority`'s docstring is right.

**The delta review can start now, at `a6fd6a7e`.** That commit's pull-request run passed, fourteen of fourteen, and Codex found nothing on it. The prompt can go out as it is: that R1 is "measured apart" is true of the ten runs. Your next commit does not disturb it, since it holds words alone.

## 4. The mistakes

**BU5. AM18-23 and AM18-24 belong in R53,** and every count in section 6 is right.

**I share AM18-23.** I had seen both figures, 4 seconds in DM-120 and 5 in DM-133's text. I wrote around them, and should have said so.

## 5. SV2-S's pre-merge read

**BU6. Done here, at `a6fd6a7e`,** so that Nathan carries nothing more for it.

| What BT9, BS9 and BR8 name | What I found |
|---|---|
| An answer keeps its place | It holds (BU4) |
| The mark, `looking_for_follows` | It says yes when, and only when, BS2's table says so: eight stories, run on the head. Two places write it: Glow's own write, and the member's save of the sets |
| The day, `priority_day` | One place writes it, `set_priorities`, and nothing empties it |
| The contract against D7 | Exactly D7: a new type at the end of its union, the catalog's new member, a card and an owner's read that may have no words, and one transition less. No command changed |
| `ready_member` | It clears what the answer gave, by the command. The earlier cases keep the member that they speak of |
| 0020's two looks | Both are there, before its writes and after them. Each looks for a later version of any of the three, an answer saved under version 2, and a set that version 1 cannot hold |
| What the scans cannot tell | It is said, and it is right: one answer's bare name over a whole run, a bare number, a yes or no alone, and "all" |
| What the prompts mark "(this prompt)" | I read each mark. One was wrong, priorities given back after a clearing, and C2 has corrected it |
| Governing Markdown | GAPP-PF00 1.13, GAPP-PF01 1.26 and GAPP-PF02 1.10, each against `main`: my words as given, and your places and counts right |

**The merge needs nothing more from me if** the delta review approves, with nits or without, and nothing but Markdown changes after `ebe5e74`. The review's record, your dispositions and this report's words need no further read.

**Come back if** the delta review asks for a change of code, or if CI meets the limit.

## 6. The terms

**BU7.**

1. Nathan gets the delta review's prompt now.
2. Section 7's words go in with your next commit. The review log, the handoff and pull request 77's checklist are yours.
3. After the delta review: the workflow's step 7, and the merge.
4. Then M10's prompt. I have read its brief: it holds to my note, and needs no further read.

## 7. The words, for your next commit

Each old passage occurs once in its file at `a6fd6a7e`. The pairs can go in in this order.

### SV2-S's record, `docs/testing/evidence/2026-12-26-sv2-s-sign-up-answers.md`

**BU1, the ten runs, and what follows:**

> ```
> - **In CI** the run has still never met the limit: 90 runs read so far, eleven of them with SV2-S's code (DM-133's 88 and nine, and two since: 52015074089 and 52017514380).
> ```
> ```
> - **In CI** the run has still never met the limit: 92 runs read so far, thirteen of them with SV2-S's code (DM-133's 88 and nine, and four since: 52015074089, 52017514380, 52025259908 and 52025264213).
> - **The answer (DM-134):** SV2-S merges without a further measuring, and M11 finds the cause. The rule was there to have this result looked at. By chance alone it is met about one time in six: dealt at random into two fives, the ten runs meet it in 41 of 252 ways. SV2-S adds two statements to a save of the gender, four to a save of the "show me" sets and two to the catalog's read before it. That is under one in a hundred of all that this run sends, and nothing else of it changes. Whether SV2-S makes the failure likelier in a way that nobody sees is neither shown nor ruled out.
> ```

### The carried-items file, M11, `docs/planning/carried-to-later-items.md`

**BU3, its place:**

> ```
> An item of its own, after M10 and before stage 2, since stage 2 brings the first server that people reach. PF01 places it at its next revision.
> ```
> ```
> An item of its own, after M10 and before the next item that adds a command to the server (DM-134): by today's order P07.2, or AC3 if its brief takes a new command. M10 and AC2 add none. Stage 2, which brings the first server that people reach, is the last date for it and not the aim. PF01 places it at its next revision.
> ```

**BU3, its first step, and where it looks first:**

> ```
> - **It starts** by telling the run's own weight from the app's locks: this case has eight servers, eight clients and the worker in one process, which no deployed server has.
> ```
> ```
> - **It starts by measuring,** in the environment where the failure shows, on `main` as it then is and on no other side: this case alone, five times, with one thing added to the proof's helper in a scratch copy. For each transaction that locks an account's row it notes the command, the lock's mode, how long it waited, how long it then held the row, how many statements it sent while it held it, and how that time divides: waiting for another row, in the database, and between two statements. The last is mostly the run's own weight, since this case has eight servers, eight clients and the worker in one process, which no deployed server has. For each wait over two seconds it follows the chain to its first holder.
> - **Where it looks first** (DM-134, by reading): the settings. A command reads each one with two statements, one after the other, while it holds the row: 24 of the 41 that a save of the gender sends then, and 18 of the 30 of a save of the "show me" sets. One statement can lock all their pointers in name order (D19), and one can read their versions. That is a lead and no finding: nothing changes before the measuring.
> ```

**BU3, until it closes:**

> ```
> `main` failed once in five, SV2-S four times. DM-134 says what comes before SV2-S's merge, and what of it is this item's first step.
> ```
> ```
> `main` failed once in five, SV2-S four times. SV2-S merges without a further measuring (DM-134).
> - **Each review that runs the composed suite outside CI is told, until this item closes:** if this case fails by a wait that met its time limit, say so in one line, with the count, and make no finding of it. Any other failure of the case is a finding.
> ```

## 8. Notion

Read by ID, and right for `a6fd6a7e`: the rows of SV2-S, M10, M11 and AC2; the Dev Manager page's rows for DM-133 and DM-134; and Implementation Control's bullets on the phase, the next items, `main`, the branches and the Dev Manager. I found no mismatch in them, and wrote nothing there.

## 9. What I read and ran

- **The consultation, the ten runs' report, and the record's last three sections,** whole. The report is private, and nothing of it is quoted beyond the record's own figures.
- **C2's change,** whole, with its record, and its delta review's prompt.
- **What the concurrency run does on each side:** its operations, clients and helper; the members' arrival; every function of the profiles that differs from `main`; the page that a like begins with; and the settings that each command reads.
- **For the pre-merge read:** the contract's three production files, compared by script with `main`'s; migrations 0019 and 0020; every place that reads or writes the three columns and the day; the prompts' marks; and the canon's whole change since `main`.
- **CI's logs:** the four runs since DM-133's count that reached the concurrency run.
- **Run, in a clean environment:** the offline suites on C2's head; the random publications and the eight stories of the mark on the same head; the ten runs dealt at random, every way; and the simulation of the rule, over 27 sets of assumptions.
- **The counts of statements are by reading,** and not measured.
- **Not run:** the database suites, since I may not start a database.

Status: complete
