# DM-139: AC2-B's correction, and its read before the merge

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 28 December 2026, for App Manager 18. Nathan carries it.
- **Read at:** `d584be874d98b5e6f14e6cc78c00fe092ed9dbab` of `claude/practical-maxwell-nw906f`. AC2-B's code head is `0a00732695001bbef8b1310faa1b0bee216070e8`, and only Markdown has changed since.
- **C1 goes ahead as you have it, without F6 (BZ2) and with six things more,** which neither the review nor your record has (BZ3). The first needs one phone alone: a save whose answer is lost, and then a change back. The page goes on without a word, and Glow keeps what the person gave up. With a birth time only support could put that right.
- **This is AC2-B's read before the merge** (BZ7).
- **Nobody is affected, and nothing here waits for a decision of Nathan's.**

## The answers

| Question | Answer |
|---|---|
| 1, C1's scope | **Right, with two changes:** F6 is not taken (BZ2), and six things join (BZ3) |
| 2, D10 | **Right in substance.** The words differ, since `missing` is another date and not the same details (BZ5) |
| 2, D11 | **Right, for another reason.** The server does keep a count; the app cannot tell from it (BZ5) |
| 2, D5 | **Right, and not enough.** Four rules (BZ5) |
| 2, `AGENTS.md` | **Right,** with two things more (BZ6) |
| 3, the merge | **Yes, this is the read,** on your terms with three more (BZ7). `AGENTS.md` is approved |
| 4, PF02 | **Right,** with a sentence more in R54 and one in R30 (BZ8) |

## 1. What I tried

**BZ1. All of it on the stand-in, in copies of the code head.**

- **The findings that can be tried there:** F1 to F4, F9's first part, and M1 on each page of the seven steps. They are as the review and you have them. F1 is also on the private page, between the consent and the answers.
- **Random walks over the pages.** Each presses a page's own button. In four presses of ten a request can go wrong, in one of the ways that D5's table names. In the second kind another phone and Glow's lists also act between the requests of one press. That is far more than a phone meets: the walks show what can happen, and not how often.
- **A correction of my own,** for all that they met: 103 lines added and 52 taken out, in four files, without F6, F7, F10, F11 and tests. All 1,153 unit tests pass on it as they are, and so do the types and the linter.

| Walks that met it | The code head | My copy |
|---|---|---|
| **One phone,** and in those presses one request in four goes wrong | of 2,200 | of 4,400 |
| The page's button never leads on, though Glow answers again | 156 | 0 |
| An answer of step 2 is left behind; a private page has no question; Glow holds other birth details than the page showed | 2; 1; 1 | 0 |
| **A second phone and changing lists as well,** and one in five | of 2,200 | of 4,400 |
| A newer choice is written over, unseen | 224 | 0 |
| The page's button never leads on | 141 | 0 |
| An answer of step 2 is left behind; a private page has no question; the page goes on with something else held than was asked for | 8; 6; 2 | 0 |

## 2. The correction

**BZ2. Your table is right but for F6.**

- **F6 stays out: the instant is not there.** With React 19.3.0, as the app has it, I changed the store 200 times and pressed in the next task, in Chromium. What stood beside the box and what the store held never differed. They differ only for a press inside the very task of the change, and no person makes one. The phone's renderer does the same, by reading. There a finger can still land in the moment before the glass shows the new text. The box behind it is the new one by then, so that form would not catch it, and nothing goes out before "Continue", beside the new text. So the form that you tried closes nothing. It changes 20 lines of earlier tests, and at the date it adds a press that does nothing and says nothing. The record gets these reasons in a line or two.
- **F5, F8 and F12 rightly stay out,** for your reasons. A count of the photos' versions could tell the plainest case of F8, but would tie the app to the steps of a photo's check.
- **F9's words:** "The genders are not saved until you put it right." And "There is room for" stands only where as many photos count as there is room for: those that are neither rejected, nor removed, nor being removed. Any other `conflict` gets its usual line.
- **F11 has two more places that say "alone":** the README's row on `way.ts`, and that file's opening comment. C1 changes both.
- **F7, F10 and the three tests** as you have them. I did not measure F10.

**BZ3. Six things more.** I met each on the code head, and none on my copy.

| | On the code head | In C1 |
|---|---|---|
| **1. A lost save, and then a change back** | A save takes effect, but its answer is lost, and so is what the app reads right after it (after a private answer it reads nothing). The page says that Glow cannot tell. The person puts back what stood there before, and presses. The app compares that with what it held before the save, finds nothing to send, and goes on. **Glow keeps what the person gave up.** It is so for a private answer, for the area, and for the birth time, whose one correction is used by then. The page for another date says "That is the date Glow has already", which is not true. Where nothing can be read, the name and the ages go the same way | After a lost answer, what the page takes for held is read again first. If that fails the page says so (`unread`). If Glow holds something else, the page shows it and stays |
| **2. F1, for a set that is put back at everyone** | Another phone chooses for that set anew, before the press or between its two saves. It is written over with everyone, unseen | F1's comparison takes every set that the press changes |
| **3. After `changed`, the page does not say what Glow holds** | At step 4, on the private page, and for "looking for" at step 3 the person's own choice stands in its place. The next press writes over the newer one | The page names it, as step 3 does today for the name and the gender |
| **4. F4, for a private answer** | One is held, another is chosen, and Glow stops offering that other one while the page is open. The app takes the held answer back, uses one of the changes, and goes on without a word. With none held it drops the choice without a word. At step 3 a gender in the same case gets "No gender is chosen yet" | F4's rule holds on every page |
| **5. M1 reaches further** | At steps 3 and 4 the button says "Saved. … Try again." each time and never leads on. At step 4 it sends both saves again each time. And where the app holds an older answer about where the person is, "Continue" does nothing at the date and at the area, in 6 of the walks with no "Try again" on the page. So "Nobody is stuck" in the record does not always hold | One way on for every press, whether it saved something or found nothing to send. Where the page would stay, the app asks where the person is. Then it goes on, or says that all is saved |
| **6. F3's other end** | An answer of step 2 that waits is left behind without a word, once another phone has brought the person past step 3. And where the private page goes during a press, nothing says what the press came to | The answer that waits opens step 3 first. The page that takes the other's place says what the press came to |

All six are of the classes that a correction takes (D-07): something is lost, or called held when it is not, or somebody is stuck. C1 stays over 60 lines, so your plan for its review stays too.

**BZ4. Where my own first copies went wrong.** Each of these is worth a case:

- **What a failed reading drops is not compared.** What could not be read again after a save is no longer held. If it is not read before the next save, a newer choice slips through.
- **`trouble` is not enough at the private page.** After a lost answer to a field the app reads nothing by itself, and no trouble shows. There the answer goes to the store, which reads first and leaves out what is held.
- **After `unread`, `same` and `metAs` are not asked.** What is held is then older than the press.
- **The closed form of step 5** takes what is held for sure too, and needs the same reading.
- **The server is asked also where `where` is known,** since an older answer can still ask for what is held by now. After that, somebody who came by "Back" goes one page on, as today.
- **With a new profile the server gives an empty list** where nothing was held. That one is yours.

## 3. The words

**BZ5. The brief.**

- **D10:** your rule, with the server's table named. With `missing` the date is another one, so the words say that the same time and place are confirmed and sent again. The journey does reach `missing` (check 6), so the sentence after it changes too. BA-4 in the brand's standard has the old wide sentence: it goes on the record's list for the brand.
- **D11, "once":** the server does keep a sign, a count of versions. The app cannot tell from it whose next photo it is.
- **D5:** your passage, and three rules for the first, fourth and fifth thing of BZ3. They bind AC2-C's pages too, so AC2-B's check 4 names what is tried.
- **D11 again:** two sentences for the sixth.
- **P07's console:** with more than one correction, the confirmation at step 5 would save over newer details that the page has read. At one, nothing is written over: I tried both. The carried-items file gets the sentence.

**BZ6. `apps/mobile/AGENTS.md` is approved,** all of `80d71188` to `0a007326`, with your passage and two things in it: a page that another one opened (another date, the help on a birth time, the page after a date under 18), and the last page, for while the server cannot be read.

## 4. The merge

**BZ7. Yes, this is AC2-B's read before the merge.** I read the whole change, and tried it. Pull request 80 merges on the terms of your section 4, with three more:

- **C1's record shows each case of F1 to F4, of M1 and of BZ3,** seen to fail on the code head and to pass after the correction. Its review tries them again.
- **C1 walks its pages at random,** with answers lost, and with a second phone and the lists between the requests of one press. Its record says what the walks look for, and how many ran. "Stuck" means here that the page's own button does not lead on, with "Try again" left alone: AC2-B's own walks found nobody stuck.
- **If one of them cannot be built so, or C1 has to decide something else that a person would notice,** it stops, and comes back to me first.

C1's review prompt names F5, F6, F8 and F12 as settled, each with its reason (AM18-39).

## 5. PF02

**BZ8. The three places are right,** and so are the counts, by script: 371 entries in the log, each named, and 27, 20 and 27 in the rows that moved.

- **R54: your sentence is right.** Two things join it that the verification had not tried: a change by somebody else between two saves of one press, and a change back after a lost answer.
- **R30 gains a sentence.** It speaks of follow-ups that are due. What a review's prompt lists as known stands in the log's prevention alone, and by R69 a prevention stands in its rule.

**BZ9. The order from here.** The words of section 6 by script, with your next commit; C1's prompt, with no read of mine; C1; its exact-head review by somebody new; the merge.

## 6. The words, as pairs

Each old passage occurs once in its file at `d584be87`. The pairs can go in in this order.

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**BZ5, one press (D5):**

> ```
> and the catalog where a consent is taken back (D9, D12).
> ```
> ```
> and the catalog where a consent is taken back (D9, D12).
> - **Where one press saves several things, the app looks before each of them,** and not only before the first, whether something that the press changes was changed elsewhere since the page showed it, to something that is not asked for. A set that the person puts back at everyone is such a thing too. What could not be read again after the save before is read first. If something was changed, nothing more goes out. The page says what is saved already and what Glow holds now, also where the person's own choice stands in its place.
> - **A press that finds nothing to send makes sure of it first.** After a lost answer, what the page takes for held can be older than what Glow holds. So the app reads it again. If that fails the page says so, and calls nothing held or saved. If Glow holds something else, the page shows it and stays.
> - **Once all of a page is saved, the same button leads on** (the interface standard, SU-5). Where the page would stay, the app asks the server where the person is. If that fails, the page says that all is saved, and that what comes next could not be loaded.
> - **A choice that Glow stops offering while its page is open is named, on every page.** Nothing is sent for it. What Glow holds stands, and is never taken for an answer that the person took back.
> ```

**BZ5, details with no chart (D10):**

> ```
> and pressing on with nothing changed says that the same details change nothing. No stand-in on the real server gives that answer, so Node's tests show it and the journey cannot.
> ```
> ```
> and pressing on with nothing changed goes by the server (`change_limits.py`, `ON_THE_DATE_HELD`). Where it could not use the details (`ambiguous`, `unsupported`), the same ones change nothing, and the screen says so. Where it could not work the chart out (`unavailable`), or the date has moved on (`missing`), the same time and place are confirmed and sent again: that takes no correction, and asks for the chart once more. No stand-in on the real server gives one of the first three, so Node's tests show them and the journey cannot.
> ```

**BZ5, the answer that waits (D11):**

> ```
> The answer waits in the form's memory until step 3 is saved, since the server takes no field before the profile.
> ```
> ```
> The answer waits in the form's memory until step 3 is saved, since the server takes no field before the profile. **While it waits, step 3 stands before every later page,** also where another phone has brought the person further meanwhile.
> ```

**BZ5, the private page whose reason goes (D11):**

> ```
> The page is open while neither question is answered and the person has not yet said whom they would like to meet.
> ```
> ```
> The page is open while neither question is answered and the person has not yet said whom they would like to meet. **If its reason goes while it is open,** such as by a change on another phone, the next page on the path takes its place, and says what a press that was still running came to.
> ```

**BZ5, "once" (D11):**

> ```
> A member whose profile comes back later, with a new photo or a corrected birth time, does not see it again.
> ```
> ```
> A member whose profile comes back later, with a new photo or a corrected birth time, does not see it again. Nor does somebody whose first photo did not finish and was removed before the app was closed: the app cannot tell their next photo from a later one.
> ```

**BZ5, AC2-B's check 4:**

> ```
> After each error the person can go on, and keeps what they typed.
> ```
> ```
> After each error the person can go on, and keeps what they typed. **On each page that saves, three more things are tried** (D5): an answer that is lost, and then a change back; a change on another phone between two saves of one press; and a choice that Glow stops offering while the page is open.
> ```

### The app's AGENTS file, `apps/mobile/AGENTS.md`

**BZ6, which page is open:**

> ```
> , and the server's answer alone chooses one (`src/member/way.ts`). It has no sample:
> ```
> ```
> . What the server holds says which step is open. Beside it the app remembers, for this person and this run alone, a way back, a page that another one opened, a page passed over, an answer that waits for its save, the last page for while the server cannot be read, and whether the page that comes once has come (`src/member/way.ts`). No address and nothing that is stored chooses a page. This mode has no sample:
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BZ5, more than one correction (P07's console):**

> ```
> so the brand writes the others before more than one is published.
> ```
> ```
> so the brand writes the others before more than one is published. **The app's confirmation at step 5 changes with it:** with a correction left, it would save over newer details that another phone has saved and the page has read (DM-139). At 1 nothing is written over.
> ```

### GAPP-PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**BZ8, R54's rule:**

> ```
> a lost answer, a change by somebody else before the repeat, and two answers from two moments.
> ```
> ```
> a lost answer, a lost answer followed by a change back, a change by somebody else before the repeat, and two answers from two moments; and, where one press sends several, a change by somebody else between two of them. Pages are looked at with the server's own texts and its longest names, since a stand-in's short ones hide what a long one pushes out of view.
> ```

**BZ8, R54's check:**

> ```
> it gives no sum, and lists what was tried, by kind of command, and what was not.
> ```
> ```
> it gives no sum, and lists what was tried, by kind of command, and what was not; for pages it says with whose texts.
> ```

**BZ8, R54's line on what changed:**

> ```
> AM18-33 added that a verification gives no sum, and what is tried on a client that sends commands (DM-136).
> ```
> ```
> AM18-33 added that a verification gives no sum, and what is tried on a client that sends commands (DM-136). AM18-38 added whose texts pages are looked at with; DM-139 added the change back, and the change between two commands of one press.
> ```

**BZ8, R30's rule:**

> ```
> An entry that the brief sends on is written under the item it goes to in the same batch.
> ```
> ```
> An entry that the brief sends on is written under the item it goes to in the same batch. A review's prompt takes what is known and settled from the item's earlier records and the CI policy too, and says where each was settled.
> ```

**BZ8, R30's check:**

> ```
> the brief sent for its first read lists them
> ```
> ```
> the brief sent for its first read lists them; a review's prompt names each settled limit that those records and the CI policy state of the files under review
> ```

**BZ8, R30's line on what changed:**

> ```
> follow-ups now live in their owning briefs or the carried-items file (the manager workflow, step 5, "Batching records").
> ```
> ```
> follow-ups now live in their owning briefs or the carried-items file (the manager workflow, step 5, "Batching records"). AM18-39 added what a review's prompt lists as known (DM-139).
> ```

**BZ8, the line on what is folded in:**

> ```
> After that read: AM18-37 into R02, AM18-38 into R54 and AM18-39 into R30, repeats (App Manager 18; DM-139 asks for their places, and for a sentence in R54).
> ```
> ```
> After that read: AM18-37 into R02, a repeat; and AM18-38 into R54 and AM18-39 into R30, repeats, whose rules and checks each gain words; approved at `d584be8` with the Dev Manager's words (DM-139; App Manager 18).
> ```

### The mistakes log, `docs/continuity/manager-mistakes.md`

**BZ8, AM18-39's prevention:**

> ```
> PF02-R30 stands: the search for what is known goes over every document that the changed files name, the CI policy and the item's earlier records included.
> ```
> ```
> PF02-R30 gains it (DM-139): a review's prompt takes what is known from the item's earlier records and the CI policy too, and says where each was settled.
> ```

## 7. Notion

Read by ID, and right for `d584be87`: AC2's row; Implementation Control's status, the order of what comes next, and its bullets on `main` and the branches; the Dev Manager page's row for DM-139, with the next label; and the register's copy, 118 rows of 118. I found no mismatch, and wrote nothing there.

## 8. What I read and ran

- **Read whole:** the consultation; AC2-B's record; the review's report; the change, `80d71188` to `0a007326`; the brief; AM18-37 to AM18-39; and PF02's R02, R30 and R54. On the server: `change_limits.py`, and in `media.py` the photos' version and the refusals of an upload.
- **CI and GitHub:** runs 52164070161 and 52172911967, fourteen of fourteen jobs each; pull request 80, a draft; Codex's one comment, which is M1; seven branches.
- **Run in a clean environment, on copies:** the cases of BZ2 to BZ5; the walks; the 1,153 unit tests and the types, on the code head and on my copy; the linter over `src/member` and `src/account` on my copy; and PF02's counts.
- **The limits of that:** all of it used the stand-in server. The walks do not press a photo's own buttons but the one that adds it.
- **Not run:** the journey, the browser and the database suites, which I read from CI; F10's measure; a phone.

Status: complete
