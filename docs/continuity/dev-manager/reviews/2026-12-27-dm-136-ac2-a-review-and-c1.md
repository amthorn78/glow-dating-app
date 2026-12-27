# DM-136: AC2-A's correction C1, the brief's four passages, and the merge

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 27 December 2026, for App Manager 18. Nathan carries it.
- **Read at:** `eb071357559b75760098b3ef2af3cb433b344423` of `claude/practical-maxwell-nw906f`. AC2-A's code head is `a92566862c21889a139e8315631fbed0a56bce11`, and only Markdown has changed since.
- **C1's scope is right,** with what is not taken (BW1). F4 and F8 need more than is proposed (BW2, BW3), and four other things a detail (BW4).
- **F4 is not about a pause alone.** Five other changes have the same fault. After one of them the app says that nobody sees the profile, and others do (BW2). I had approved the brief with a pause alone.
- **The brief's passages:** two as they are, two with changes (BW5).
- **I read C1 before the merge** (BW7).
- **Nothing here waits for a decision of Nathan's.**

## The answers

| Question | Answer |
|---|---|
| 1, C1's scope | **Right,** with what is not taken. More for F4 and F8, and details for F1, F3, F9 and the tests (BW1 to BW4) |
| 2, the four passages | A paused member, and the switch: **as they are.** Two moments: **right, with another end.** A pause with no answer: **right, and too narrow** (BW5) |
| 3, the private page | **What it proposes is right. Yes, all eight may be public,** and earlier than asked (BW6) |
| 4, the merge | **I want to read C1 first.** It is a short read (BW7) |
| 4, the CI policy's paragraph | **Approved** (BW8) |
| 5, PF02 | **The four places are right,** with one row more for AM18-33. **The sentence for R54: yes,** with "for each kind of command" in it (BW9) |
| 6, the environments | **Both as you propose** (BW10) |

## 1. The correction, C1

**BW1. The scope is right: one session, one correction, and a full review by somebody new.** So is what you do not take: a list of case names (F12), F13's first part, and F15. I tried six of the findings again on a copy of the code head, with probes of my own, and then a correction of three of them:

| Finding | At `a925668` | With my correction, on a copy |
|---|---|---|
| F1, two of its three ways | A repeat is called saved, while another order or `missing` birth details are held | Called changed |
| F4, a pause and a resume, four times each: the answer lost, the command never arrived, an unreadable answer, `provider_unavailable` | The old claim stays in all eight, and nothing is asked. It is false where the command had arrived | Right in all eight |
| F5, two of its three ways | The old consent text stays. The sign that completion could not be read goes | Not tried |
| F6 | The own page, with step 7 open and "none", beside an approved photo | The waiting page, and no step open |
| F8, `instead` | An approved photo is removed, and the profile is no longer shown | Not tried |
| F13, its second part | Saved as everyone, without a word | Not tried |

**BW2. F4 holds for every change that can move who sees the profile.** With its answer lost, the app goes on saying what it said before, and asks nothing:

| The change | The app says | On the server |
|---|---|---|
| A pause | Others see the profile | They do not |
| **A resume** | Others do not see it | **They do** |
| The onboarding consent taken back | Others see it | They do not |
| **That consent given again** | Others do not see it | **They do** |
| The only photo removed | Others see it | They do not |
| A corrected birth time | Others see it | They do not |
| A date under 18 | Others see it | They do not |

- **The two in bold are the worse ones:** somebody believes that they are not seen.
- **One rule, at one place, holds for all.** It is for each command whose `moves` name `completion`: eight of the thirteen kinds. After no answer, one that cannot be read, or `provider_unavailable`, the app claims neither. It reads the thing and completion at once, and then gives the same outcome as today. The same command can still go again.
- **Why `provider_unavailable` too:** the server gives it for any error of the database, one at the commit among them, and the save may then have taken effect (`tx.py`, `run`).
- **D13 speaks of a pause alone, and I approved it so** (DM-130, BQ10). That was too narrow, and the proposal follows it.

**BW3. F8: what became of a photo is told by the photos, read after the upload.**

| The photos show it as | The app says |
|---|---|
| Received, being checked, approved or not approved | It arrived, and which of these it is |
| `upload_pending`, and the store refused or did not answer | It did not finish |
| `upload_pending`, and the store said "sent" | It does not know yet. Only the real store can bring this, so its item decides the rest |
| Gone, or being removed | It was removed meanwhile. Not "saved" |
| The photos could not be read | It does not know |

- **`instead` takes only a photo that did not finish or was not approved,** by a reading right before. The journey's last upload case gives it an approved one today, and has to change with it.
- **Each upload has its own sign,** so that the end of one does not end the other's.

**BW4. Smaller ones.**

- **F1, the order of photos:** it is saved when the approved photos are exactly the ones asked for, in that order.
- **F3, a guard:** what is held already is left out, but the consent still goes first whenever an answer was chosen and the text accepted is not the present one. Else somebody who ticks a new text and changes no answer would have accepted nothing.
- **F9: once more is not enough.** A photo that is being checked moves the collection's version twice (`media.py`, `review` and `run_check`), so the second try can meet the second move. The test asks again while the answer is `stale_version`, five times at most, and names any other refusal. This is by reading: I did not measure it.
- **One present test has to change, and C1's prompt names it** (PF02-R25): "`idempotency_conflict`, `unsupported_contract` and an answer that is not one are faults: nothing is adopted". It expects `visible` after a pause whose answer could not be read. The app now asks, and finds `paused`. Of the 196 tests in `src/member`, `src/account` and `src/api` it is the only one that my correction moves. So no present test holds F1 or F6, and the one that touches F4 holds the fault.
- **C1's record has a table with a row for each of the thirteen kinds of command:** the answer lost, the command never arrived, an unreadable answer, `provider_unavailable`; a change by somebody else before the repeat; and two answers from two moments. Each place says what came out, or that it was not tried.

## 2. The brief

**BW5. The four passages,** in section 7 as they go in:

- **A paused member: as you have it,** with one sentence more. The server takes a resume only once the work is done.
- **Two moments: right, with another end.** "Stays where they are" needs a place, and a start has none. And only the waiting page asks again by itself. So what still differs counts as Glow's own work, as it does for the chart already. The server cannot stay so: a photo's approval and what follows from it are one step there.
- **No answer that decides: the rule goes to D3,** for every change of BW2. D13 refers to it, and D5's table and two checks follow.
- **The switch: as you have it.**
- **A fifth, for D8:** it said that trying again removes the unfinished photo first, and not that nothing else is ever removed so. BW3's rule closes that.

## 3. The private page

**BW6. By its labels alone.** What you propose for P1 to P8 is right, P4 and P5 among them. P1 and P3 each get one thing more. **All eight may be written in public, and from C1's prompt on.** The reasons are in the message that Nathan carries, and not here.

## 4. The merge

**BW7. I read C1 before the merge.** It costs Nathan one more message, and I think that it is worth it:

- Three findings that block passed your verification, and the cause of one passed my read of the brief.
- F4 reached further even after a full review. This is the part of the app that holds private data, and so far each further reader has found something in it.
- **It is short.** Send it once C1's review approves: C1's head, its run, the review's verdict, and what C1 decided by itself. I read the difference and nothing else, and whatever else waits for me can come with it.
- **Your other terms stand:** the review approves with nothing that blocks; the last head's run is fourteen of fourteen; and Codex has read that head, or refused for its limits (OD-100).

**BW8. The CI policy's paragraph is approved.** It now says what the scan does not look for, which is M2. F12's line in the job needs a sentence there too. It stands in section 8, for C1's own commit, and is approved with this.

## 5. PF02

**BW9.**

- **The four places are right,** and so are the counts, by script: 365 entries in the log, each named, and 19, 24, 29, 25 and 21 in the rows that moved.
- **AM18-33 also belongs in the last row of section 6,** as AM18-28 did (BV10). AM18-26 had set down the same day that a verification lists each sentence it checked. That makes 22.
- **The sentence for R54: yes, with "for each kind of command".** Your own log entry has those words, and the proposal lost them. BW2 shows what they are worth: whoever tries a pause alone finds one case of seven. The rule gets a check and a line on what changed.

## 6. The environments

**BW10. Both as you propose.**

- **The setup script stays pasted.** What runs as root should be a text that somebody has read.
- **`Glow App` is limited again before the next session that calls Stream,** and until then no session starts there. I looked at 11:30 UTC: it is unrestricted, and holds the three Stream values. Your four domains are enough. The setup script's other three hosts are in the default list of package managers ([Anthropic's page](https://code.claude.com/docs/en/cloud-environments), read today), and the level that was called "Custom" is now "Limited". If that session does not start, look first at whether the script reached its hosts.
- **`Glow App - No Stream` is unrestricted too.** It holds no secret of the app's, and may stay so.

**BW11. The order from here.**

1. The words of section 7 go in by script with your next commit. They are Markdown alone, so the code head stays `a925668`.
2. C1's prompt has your table with BW1 to BW4, and what the relay message says on P1 and P3. It needs no read of mine.
3. If C1 would decide something that neither the brief nor this report holds, it asks first.
4. C1's review by somebody new, then BW7's read, then the merge.
5. AC2-B's prompt follows the merge, and needs nothing from me.

## 7. The words

Each old passage occurs once in its file at `eb071357`. The pairs can go in in this order.

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**BW5, two answers from two moments (D3):**

> ```
> While they are `pending`, Glow is working and the person is asked for nothing.
> ```
> ```
> While they are `pending`, Glow is working and the person is asked for nothing.
> - **The answers of one reading can come from two moments,** since the worker can finish between them. Where one says that the photo or the chart is missing and another shows it there, the app reads both once more. If they still differ, it counts as Glow's own work: no step opens for it, and the waiting page asks again by itself.
> ```

**BW5, a paused member (D3):**

> ```
> to step 5 for birth details that gave no chart, and to step 7 for a photo that was not approved (the interface standard, sections 4.5 and 4.1, SU-7).
> ```
> ```
> to step 5 for birth details that gave no chart, and to step 7 for a photo that was not approved (the interface standard, sections 4.5 and 4.1, SU-7).
> - **A paused member opens at their own page,** also while only Glow's own work is left. The waiting page says that the profile then shows by itself, and a paused one does not. Their page says what is being worked on, and that the profile stays paused until they resume it. The server takes a resume once that work is done.
> ```

**BW2, after an answer that does not tell what came of a change (D3):**

> ```
> With a new consent text it says neither, whatever `visibility` holds (the interface standard, MP-3).
> ```
> ```
> With a new consent text it says neither, whatever `visibility` holds (the interface standard, MP-3).
> - **The page also says neither after a change that can move who sees the profile, when the answer does not tell what came of it.** Such a change is a pause, a resume, and every other one after which the server works out anew whether the profile shows (`recompute.py`), such as the consent, a photo's removal or the birth details. Such an answer is none at all, one that cannot be read, or `provider_unavailable`, which can also follow a save that took effect (`tx.py`, `run`). The app then reads the thing and completion at once, and says one of the two again only by a reading made after that. A reading waits for a change that the server has begun (`read_account_shared`), and one that is still on its way shows at the next.
> ```

**BW2, D5's table, its first line:**

> ```
> - **After an answer that is no success:**
> ```
> ```
> - **After an answer that is no success,** with D3's rule beside it where the change can move who sees the profile:
> ```

**BW2, D5's table, its last row:**

> ```
> | A fault: nothing is adopted, and the form is kept |
> ```
> ```
> | A fault: nothing of that answer is adopted, and the form is kept |
> ```

**BW3, what became of a photo (D8):**

> ```
> One that is still `upload_pending` did not finish: the app says so, and offers to try again, which removes the unfinished one first, or to remove it.
> ```
> ```
> One that is still `upload_pending` did not finish: the app says so, and offers to try again, which removes the unfinished one first, or to remove it. **What became of a photo is told by that reading,** and not by the store's answer alone. One that is gone by then was removed meanwhile, and is not called saved. If the photos cannot be read, the app says that it does not know. **Only a photo that did not finish, or was not approved, is removed for another one.** The app reads the photos again right before that, and one that has arrived meanwhile stays.
> ```

**BW5, a switch that goes off meanwhile (D12):**

> ```
> With gender's switch off, step 4 shows the ages alone, and saves everyone.
> ```
> ```
> With gender's switch off, step 4 shows the ages alone, and saves everyone. If the switch goes off while the page is open with a narrower choice, nothing is saved as everyone by itself. The page shows what has changed, and the person saves again.
> ```

**BW2, the pause (D13):**

> ```
> **After one that failed it says that the profile is still shown,** and offers the pause again. With no answer it asks the server before it says either.
> ```
> ```
> **After one that the server refused it says that the profile is still shown,** where completion, read again, says so, and offers the pause again. After a pause or a resume whose answer does not tell what came of it, D3's rule holds: the page says neither, and goes by what the server then says.
> ```

**BW2, AC2-A's check 4:**

> ```
> 4. Each row of D5's table, on a server that gives that answer.
> ```
> ```
> 4. Each row of D5's table, on a server that gives that answer. For each kind of change that can move who sees the profile, also no answer, one that cannot be read and `provider_unavailable`, with what the page may then say (D3).
> ```

**BW2, AC2-C's check 4:**

> ```
> 4. A pause that was refused or not answered never says that the profile is hidden. One that was saved is still there after a new sign-in.
> ```
> ```
> 4. A pause that was refused never says that the profile is hidden. With its answer lost, a pause, a resume, and the onboarding consent taken back and given again each say neither until the server was asked (D3). A pause that was saved is still there after a new sign-in.
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BW2, for AC2-B's and AC2-C's pages:**

> ```
> - **A step that could not be worked out, and a profile that is neither shown nor hidden,** each have something to say.
> ```
> ```
> - **A step that could not be worked out, and a profile that is neither shown nor hidden,** each have something to say, and a way to ask again. The second comes after each change of D3's rule whose answer was lost, and not after a pause alone (DM-136).
> ```

**BW3, for the R2 adapter's item:**

> ```
> and tells the app the policy's limits, which stand in the app until then.
> ```
> ```
> and tells the app the policy's limits, which stand in the app until then. **From AC2-A's record** (DM-136): with the real store, "sent" can come before the server knows. A photo that is still `upload_pending` right after it has then not failed, and the adapter's item says how long the app waits before it calls such a photo unfinished.
> ```

### The environment inventory, `docs/operations/environment-inventory.md`

**BW10, `Glow App`'s network:**

> ```
> When it changed is not known. Whether it should be limited again goes to the Dev Manager with the next consultation |
> ```
> ```
> When it changed is not known. **It is limited again before the next session that calls Stream** (DM-136), and until then no session starts here. The level is now called "Limited", with these four domains and "Allow package managers" checked: the setup script's other hosts are in that list |
> ```

### GAPP-PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**BW9, R54's sentence:**

> ```
> each case that it lets through, traced to its cause first, and what it never does, such as two steps at once.
> ```
> ```
> each case that it lets through, traced to its cause first, and what it never does, such as two steps at once. A verification gives no sum, such as "it does what the brief asks, but for one thing": it lists what was tried and what was not. For a client that sends commands, what is tried includes, for each kind of command, a lost answer, a change by somebody else before the repeat, and two answers from two moments.
> ```

**BW9, R54's check:**

> ```
> the verification names each added or changed sentence, and each row, that it did not check.
> ```
> ```
> the verification names each added or changed sentence, and each row, that it did not check; it gives no sum, and lists what was tried, by kind of command, and what was not.
> ```

**BW9, R54's line on what changed:**

> ```
> AM18-22, AM18-26, AM18-28, AM18-33.
> - **Home:** PF02, adding to the manager workflow,
> ```
> ```
> AM18-22, AM18-26, AM18-28, AM18-33.
> - **Changed:** AM18-33 added that a verification gives no sum, and what is tried on a client that sends commands (DM-136).
> - **Home:** PF02, adding to the manager workflow,
> ```

**BW9, one more in a row of section 6:**

> ```
> | A logged prevention not run at its next use | 21 | AM8-13, AM8-22, AM10-17, AM10-18, AM11-03, AM11-07, AM11-27, AM11-29, AM12-43, AM12-47, AM13-02, AM13-10, AM13-20, AM14-05, AM15-10, AM15-14, AM16-01, AM18-17, AM18-27, AM18-28, AM18-32 |
> ```
> ```
> | A logged prevention not run at its next use | 22 | AM8-13, AM8-22, AM10-17, AM10-18, AM11-03, AM11-07, AM11-27, AM11-29, AM12-43, AM12-47, AM13-02, AM13-10, AM13-20, AM14-05, AM15-10, AM15-14, AM16-01, AM18-17, AM18-27, AM18-28, AM18-32, AM18-33 |
> ```

**BW9, the line on what is folded in:**

> ```
> After that read: AM18-30 and AM18-31 into R14, AM18-32 into R53 and AM18-33 into R54, repeats (App Manager 18).
> ```
> ```
> After that read: AM18-30 and AM18-31 into R14, AM18-32 into R53 and AM18-33 into R54, repeats, with a sentence in R54 on what a verification lists; approved at `eb07135` with the Dev Manager's words (DM-136; App Manager 18).
> ```

## 8. For C1's own commit, and not before

It goes in with the line in the job that makes it true.

### The CI policy, `docs/operations/ci-and-branch-policy.md`

**BW8, a case that was left out:**

> ```
> The lines that list a case as passed or as not run are left out first.
> ```
> ```
> The lines that list a case as passed or as not run are left out first. The job also fails when a run's own summary counts a case as skipped or as not run, whatever else passed.
> ```

## 9. Notion

Read by ID, and right for `eb071357`: AC2's row with its private page; M11's row; the Dev Manager page's rows for DM-135 and DM-136; Implementation Control's status, and its bullets on the phase, the next items, `main`, the branches and the mistakes log; and the register's copy, 118 rows of 118. I wrote nothing there.

**One mismatch: M10's row** still says "Nathan's part, with him now: he pastes the new setup script into both app environments". He has done it, as Implementation Control, AC2's row and the inventory say.

## 10. What I read and ran

- **Read whole:** the consultation; AC2-A's record; the review's two texts; the private page; the store, the sessions, the account, the transport and the upload in `apps/mobile/src/`; the journey's file for a member; and each change of Markdown since `112ca7b` but AC2-A's two prompts. In part: the server's profile operations, photos, transactions and answers, and the worker.
- **CI:** pull request 79's run on `eb071357` (52100178324), by job: fourteen of fourteen.
- **Run in a clean environment, on copies:** the 919 unit tests at `a925668`, all passing; my probes; and a correction of F1, F4, F6, P1, P2 and P7, with its types and the 196 tests of BW4.
- **Not run:** the journey, the proof's suites and the database suites, which I read from CI.
- **Read and not tried by me:** F2, F3, one way each of F1 and F5, F7, the other parts of F8, F9 to F12, and F14.
- **The environments:** by `get_environment`, which returns no variable's value.

Status: complete
