# DM-146: C3 goes ahead with three of its forms changed, and a delta review of it leads to the merge

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 30 December 2026, for App Manager 20. Nathan carries it.
- **Read at:** `a98adf7f0e289d8d9cb81babd9850cefce76bb40` of `claude/practical-maxwell-nw906f`; the code at `6402ee27b737c07d723581a7d6d967be7a003961`.
- **All five findings are real.** I met each one by the pages' own buttons.
- **R1: both halves, A and B, each with an addition.** After a lost answer, B as I read it still lets an answer out that shows (CG2). And A's line is out of view when the person presses "Continue", so the answer's own row says it too (CG3).
- **R3 reaches further than a newer consent.** After an earlier answer that was lost, a withdrawal, a pause or a resume that Glow refuses ends without a word about it (CG6).
- **P1's form would ask somebody to choose their own picture again** (CG8).
- **N1 goes into C3. N2 stays carried** (CG9).
- **C3 gets a delta review, and then the merge, with no further read of mine,** on the terms of CG11. My version of C3 is 49 lines by step 6's count.
- **Nobody is affected, and nothing here waits for a decision of Nathan's.**

## The answers

| Question | Answer |
|---|---|
| 1, R1 | **A and B, with your two lines.** B goes by the switch as the page had it at the press, also after a lost answer (CG2). The row says it too (CG3). What the page names gets a sentence for the switch (CG4). D12 gets other words (section 6) |
| 2, R2 and R4 | **As proposed** (CG5, CG7) |
| 2, R3 | **By another rule:** the sheet closes only where this press's own answer was lost (CG6) |
| 2, P1 | **With C3, and narrower** (CG8) |
| 3, what is carried | **N2, yes. N1, no:** one clause closes it (CG9). What else is due with C3 is in CG10 |
| 4, the way to the merge | **Yes,** on the terms of CG11 |
| 5, PF02 | **All three approved,** with one sentence more in R54 (CG12) |

## 1. R1

**CG1. A and B are both needed, and you are right to leave the three other ways.** There is no third such page: I read every line of `copy.ts` that speaks of showing, and found the same two.

I swept 13 saves of an answer or of own words: step 3, the two private questions in sign-up and on the page that comes once, and the pages of the three fields. Each went against eight changes of another phone, with the app's reading at 28 moments. I did it with nothing lost, with an answer lost, and with the reading after it lost as well.

| An answer went out and shows, where the page had said that it does not | Of 14,868 presses |
|---|---|
| `6402ee27` | **1,692,** at step 3 and at the private questions. None on the pages of the fields |
| Your form, built on a copy as I read it | **444,** all at the private questions, after an answer that was lost |
| The same with CG2 | **0** |

**CG2. B compares with the switch as the page had it at the press, also after an answer that was lost.** After a lost answer the press reads first, to make sure of it (D5), and `#each` begins only then. A switch that another phone has turned on meanwhile is by then part of what `#each` starts from. So the press hands over which fields its page said to show, as it hands over the text of the consent that was ticked, and the look before each save compares with that.

- **None of the 1,052 tests of `src/member/` tells the two forms apart.** So C3 brings the case: the consent's answer is lost, the switch comes on, and the next press names it.
- **The very same answer, saved on another phone with its switch on, still leads on.** That phone showed it, and nothing goes out from here (D5).

**CG3. The row of an answer says it too.** On the page of the private questions the first line stands above the consent's text. I looked at it in a browser, with the server's own text. The switch was on and read before the press, the answer was chosen, and "Continue" was in reach:

| Window | The first line ends above the window by | The question's row |
|---|---|---|
| 320 by 568 | 657 points | in view |
| 375 by 667 | 454 points | in view |
| 390 by 844 | 252 points | in view |
| 430 by 932 | 73 points | in view |

So A alone says the truth where nobody sees it as they press.

- **The row reads "Queer. This shows on your profile."** while the switch is on, with the line that the brand already has for the name (`name_shows`). While it is off, the row stays as it is.
- The journey's own layout rules find nothing against it at 320 by 568 and at 390 by 844, at 100% and at 200%.
- At step 3 the line under the genders is in view with the button, so nothing is added there.
- **The row's words come from `press.ts`,** so that a unit test holds them. **One state in the browser holds the view,** at 390 by 844, by the journey's own way of another phone (`elsewhere` in `browser.spec.ts`): what says that the answer shows is in view beside "Continue". With the first line alone it fails.
- C3's session sends Nathan one picture of that page with a switch on (DM-126, BM12).

**CG4. The switch gets a sentence of its own.** "Sexual orientation: Not answered, shown on your profile." reads as if others saw "Not answered". Glow leaves a field without an answer out, but for own words (`displayed` in `services/api/glow_domain/profile_fields.py`). So the page names what it holds as before, and then: *"Sexual orientation now shows on your profile."*, or *"… no longer shows on your profile."*, and the same for relationship status and gender.

**For the brand, with the other lines, and with nothing waiting for it:** your two first lines, the row, and that sentence. Two places of its standard, in sections 4 and 4.2, go by how it was until now, and need a look with them.

## 2. R2 to R4, and P1

**CG5. R2 as proposed.** In 6 of 12 cases "still" was false on `6402ee27`. With `unread` among what has read nothing it was false in none. It costs one more reading of the press, where the profile could not be read.

**CG6. R3: the sheet closes only where this press's own answer was lost.** The cause is one line in `followed`: it takes an earlier lost answer for one of this press's. So more goes wrong than the newer consent. I lost the answer of an earlier change, with the reading after it: the name, the words, the area, gender, "looking for", a pause or a consent. Then Glow refused a withdrawal, a pause or a resume, by each of six codes. In 120 cases what was asked for did not hold, and a person has to be told:

| Glow refuses | `6402ee27`, and your form as I read it: nothing in any of the 120 | With the rule above: a line in each |
|---|---|---|
| **a withdrawal** | The sheet closes and their own page opens, with no word of the refusal | The sheet stays: "That did not save. Your consent still stands. Try again." |
| **a pause** | The page stands as before, with no word of it | "That did not save. Your profile is still shown. Try again." |
| **a resume** | The same | "That did not save. Your profile is still paused. Try again." |

- After three of the six codes their page even says that Glow cannot tell whether the profile is paused, or whether it has the consent, although Glow has just answered.
- After `policy_unresolved` a pause and a resume say that Glow could not finish it just now, as they do without an earlier loss.
- **That is what D13 and D17 ask for,** and it needs no change in `pressWithdraw`. The store marks the running press where it learns that an answer does not tell (`#ask` in `member.ts`), and `followed` goes by that mark.
- Your form does mend the review's own case: a newer consent that the app reads as the button is pressed is named at each of 13 moments. But one that another phone gives only as the withdrawal is on its way is refused as `stale_version`, and with your form nothing is said of it.

**CG7. R4 as proposed.** Somebody takes the private consent back, and the answer is lost. On `6402ee27` four presses of "Check again" left the page saying that it cannot tell, while Glow held the consent as taken back. With your line the first press shows it.

**CG8. P1 goes with C3, and asks for a picture less often than you propose.** A photo that was chosen here, and whose request got no answer, has no name yet that the app knows. After the next reading it stands there as one that did not finish. "Try again" sends the same picture then, and that is right (D8). By your rule it would open the picker. So:

- **It asks for a picture only where the photo that did not finish here is known by its name, and is another one.**
- **One case is left.** Somebody has such a photo without a name, and another phone's unfinished one beside it. "Try again" on the other one still sends the picture that was chosen here. Nothing is lost by it, as you say of P1, and by what the app keeps today it cannot tell the two apart.
- C3's test has the four states: known by name beside another phone's; without a name; another phone's alone; and without a name beside another phone's.

## 3. What is carried

**CG9. N1 goes into C3, and N2 stays carried.** One clause in `pressSet` closes N1: where "Everyone" stood there because the field may not be narrowed, and it may be again by the time that the save goes out, a choice that Glow holds is named first. On `6402ee27` it was written over at 3 of 7 moments, and with the clause at none. The name of its test is then true as it stands. Nothing can bring N1 about before P07's console, so if it does not go in easily, it stays carried and the test gets the name that you propose.

**CG10. C3 is "the next change" for three headings of the carried file,** by PF02-R30: it changes sign-up's pages, the store and the walks. So each entry needs a word:

- **The walks take three points beside `hidden`.** They are test support, and do not count towards the size:
  - a switch at step 3 and at the private questions is news. Otherwise `alike` rings where the page is right to stop (a second phone, seed 1700001984);
  - `newer` and `early` count only a command that changed something. Glow answers a repeat that it knows with 200 and changes nothing: `newer` at seed 1710000942 and `early` at 1700002909, both of a second phone, are false alarms on every version;
  - the labels of a set in any order (`over`, seed 1020000876), which is the entry of today.
- **Everything else under the three headings stays,** and section 6 has words for the headings. A correction before a merge takes what its review found, and no more.

The walks alone would hardly have found R1: with `hidden` over each page, 2,833 walks on `6402ee27` met it once. The sweep stays the measure.

## 4. C3, and the merge

**CG11. Yes, on CF9's terms, read as you propose, and with these:**

1. **C3's size decides its review.** With at most 60 lines by step 6's count it is a delta review. With more, or with another design than this report's, it is a full exact-head review.
2. **The delta review is by somebody new, who built none of C1 to C3.** It reads each path that C3 touches as it stands: `#each` with both of its callers, `followed` for a pause, a resume and either way of the consent, `sameAgain` for each state of a photo, and "Check again" on each page that hangs from their own. It tries R1 to R4, P1 and N1 again, and approves with nothing that blocks and nothing to fix.
3. **Your sweep goes over each page that saves,** those of sign-up and the page that comes once among them, **also after an answer that was lost,** and finds R1 on `6402ee27` first. The refusals of CG6 are tried after an earlier loss.
4. **Each case has a test that fails on `6402ee27`,** and CG2's also on a form that compares only from `#each` on.
5. C3 takes no decision that a person would notice and that this report does not hold.
6. The run on the last head has passed, and Codex has read that head or refused for its limits. Its ten threads on pull request 81 are answered and outdated, and still open. They are closed before the merge, as the one on pull request 80 was.
7. The governing Markdown is what I read at `a98adf7f`, with section 6's words, and PF02's places that only repeat a rule.
8. A further correction goes by step 6, and comes to me only where that rule says so.

**What my version of C3 showed,** on a copy, with all of this and N1 in it: 29 lines more and 20 fewer, in `copy.ts`, `member.ts`, `own.ts`, `press.ts`, `screens.tsx` and `way.ts`.

- All 1,926 unit tests pass, with none changed. Types and lint are clean. So no earlier assertion moves.
- The sweep of CG1 finds nothing. Your own sweep of the member's own pages, from C1's trial, finds nothing in 16,335 presses.
- 4,400 states of sign-up and of the page that comes once, before and after: 22 differ, each by a switch. I also read what the two have in common, and no newer choice was written over unsaid.
- 17,735 walks, with 338,843 presses. They met `newer` once, which is CG10's false alarm, and `alike` twice, on seeds that ring on `6402ee27` too (1710000601 and 1710005587). The last 5,313 of them, of a second phone, had `newer` and `early` put right, and met nothing.

**The order from here:** the words; C3's prompt, which needs no read of mine unless it holds something that is not here; C3; your verification; the delta review; the merge. Then M12's brief, and AC3's. The prompt also names the app's README: beside "If something was changed, nothing more is sent", it says that a switch counts too.

**The line with all eight choices** at 320 by 568 and at 100%: right. D17's measure decides, and CF4 had found "nothing moves" in its own twelve cases alone.

## 5. PF02, and what was ours

**CG12. Approved:** AM20-08's sentence and its check, AM20-06 into R54 and R51, and AM20-07 into R51. By script, all 405 entries of the log are named, and the 19 counts of section 6 are right.

**One sentence more for R54.** The comparison is only half of what went wrong. CE4 was found on three pages, and nobody asked which other pages do the same. You did just that for C3, with the lines of `copy.ts`. So: *"A fault that is found on one page is looked for on every other page that does the same thing, before its correction is called whole."* The check gets a part for it.

**CG13. The same gap was in the Dev Manager's reports.** DM-144's CE4 names the pages of the three fields alone. DM-145's CF1 tried it on those three, and said that C1 does what it was for, although check 9, in DM-144's own words, speaks of each page that saves. So AM20-08 is not the manager's alone.

## 6. The words, as pairs

Each pair is the old passage, which stands once in its file at `a98adf7f`, and the new one in its place.

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**CG1 to CG3, who sees an answer (D12):**

> ```
> At sign-up the page says in a line that the answer does not show on the profile, and the switch is on the member's page.
> ```
> ```
> At sign-up the page says of each of the three whether its answer shows on the profile, by the switch as Glow holds it, and where one shows, the page says so beside the answer itself. The switch is on the member's page, so an answer shows only once the person has turned it on there.
> ```

> ```
> So nothing shows to others that the page called hidden.
> ```
> ```
> **At step 3 and on the page of the two private questions the switch counts as well:** where it is another by the time that a save goes out than the page had it as the button was pressed, also after an answer that was lost, the page names it first. So nothing shows to others that the page called hidden. The very same answer, saved on another phone with its switch on, leads on: nothing goes out from here (D5).
> ```

**CG5 and CG6, what still holds (D13):**

> ```
> - **A line that says what still holds,** of the pause, a consent or a photo, goes out only after a reading of that press, whatever the refusal was.
> ```
> ```
> - **A line that says what still holds,** of the pause, a consent or a photo, goes out only after a reading of that press, whatever the refusal was, and also where nothing was sent. **Each press goes by its own answer:** an earlier one that was lost, of whatever change, hides no refusal and closes no sheet.
> ```

**CG8, "Try again" on a photo (D8):**

> ```
> One that is still `upload_pending` did not finish: the app says so, and offers to try again, which removes the unfinished one first, or to remove it.
> ```
> ```
> One that is still `upload_pending` did not finish: the app says so, and offers to try again, which removes the unfinished one first, or to remove it. Trying again sends that photo's own picture. Where the app does not have it, it asks for one, and does not send the picture of another photo that did not finish here. A photo that was chosen here and whose request had no answer has no name yet that the app knows, so its picture goes again.
> ```

**CG11, AC2-C's check 9:**

> ```
> on each page that saves, by a sweep over those moments that finds the faults of `211109f` first (DM-144).
> ```
> ```
> on each page that saves, those of sign-up and the page that comes once among them, and also after an answer that was lost, by a sweep over those moments that finds the faults of `211109f` and of `6402ee2` first (DM-144, DM-146).
> ```

### The carried entries, `docs/planning/carried-to-later-items.md`

**CG10, three headings.** With C3's integration the entry on the labels goes, and N1's too if its clause is in.

> ```
> ## Carried to the next change to sign-up's pages (AC2-C C1's trial, 30 December 2026)
> ```
> ```
> ## Carried to the next change to sign-up's pages after AC2-C (AC2-C C1's trial, 30 December 2026; C3 leaves them, DM-146)
> ```

> ```
> ## Carried to the next change to the app's store of a member (AC2-C C1, 30 December 2026)
> ```
> ```
> ## Carried to the next change to the app's store of a member after AC2-C (AC2-C C1, 30 December 2026; C3 leaves it, DM-146)
> ```

> ```
> ## Carried to the next change to the member's own pages or to the walks (AC2-C C2, 30 December 2026)
> ```
> ```
> ## Carried to the next change to the member's own pages or to the walks after AC2-C (AC2-C C2, 30 December 2026; what C3 takes goes with it, DM-146)
> ```

### PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**R54, its rule:**

> ```
> A fault that a trial finds is met once more as a person would meet it: by the page's own button, after the page has read what it shows.
> ```
> ```
> A fault that a trial finds is met once more as a person would meet it: by the page's own button, after the page has read what it shows. A comparison with the code before shows what a change brings, and never that either is right: what the two have in common is read too, against what the page says. A fault that is found on one page is looked for on every other page that does the same thing, before its correction is called whole.
> ```

**R54, its check:**

> ```
> and for a fault that a trial found, the way by which a person comes to it.
> ```
> ```
> for a fault that a trial found, the way by which a person comes to it; for a comparison, what was read of what the two have in common; and for a fault that was found on one page, the other pages that it was looked for on.
> ```

**R54, "Changed":**

> ```
> AM20-03 added that a fault of a trial is met once more as a person would meet it (DM-144).
> ```
> ```
> AM20-03 added that a fault of a trial is met once more as a person would meet it (DM-144). AM20-08 added what two versions have in common, and the other pages that do the same (DM-146).
> ```

**Its section 8:**

> ```
> and AM20-08 into R54, a repeat, for which DM-146 asks for a sentence.
> ```
> ```
> and AM20-08 into R54, whose rule and check gain two points; approved at `a98adf7f`, the second point in the Dev Manager's words (DM-146).
> ```

### The mistakes log, `docs/continuity/manager-mistakes.md`

**AM20-08, its row and its prevention:**

> ```
> Breaks PF02-R54, for which the manager proposes a sentence |
> ```
> ```
> Breaks PF02-R54, which gains two sentences (DM-146) |
> ```

> ```
> the manager proposes a sentence for PF02-R54, in DM-146: a comparison with the code before shows what a change brings, and never that either is right.
> ```
> ```
> PF02-R54 gains two sentences (DM-146): a comparison with the code before shows what a change brings, and never that either is right; and a fault that is found on one page is looked for on every other page that does the same thing.
> ```

## 7. Notion

Read by ID, and right for `a98adf7f`: AC2's row; Implementation Control's status, its next items and its mistakes log; the Dev Manager page's rows for DM-144 to DM-146 and for Dev Managers 10 and 11, where the mismatch of my start note is put right; and the register's copy, 124 directions of 124, whose texts are the same but for the names of a few files. I found no mismatch, and wrote nothing there.

## 8. What I read and ran

- **Read whole:** the consultation; the record's sections "C2", "Manager verification of C2" and "Exact-head review of C1 and C2"; that review's prompt; the brief's D3 to D17, AC2-C's checks and its review plan; DM-144's and DM-145's reports; C1's trial; the log's AM20-06 to AM20-08; and, at `6402ee27`, `member.ts`, `press.ts`, `own.ts`, `way.ts`, `screens.tsx`, `own-screens.tsx`, `parts.tsx`, `change.ts`, `held.ts`, `where.ts`, `show-me.ts`, `missing.ts`, `copy.ts`, `outcome.ts` and the two stand-ins.
- **DM-145's four pairs of words are in as given.** Nothing else that governs has changed since `0c51f58c`, but PF02's places of AM20-06 to AM20-08.
- **In part:** the walks, the journey's browser file, the app's README; the server's code for a field's save, for taking a consent back and for what others are shown.
- **CI and GitHub:** run 52792586994, on `6402ee27`, and 52811133701, on `a98adf7f`, fourteen of fourteen jobs each; 52811125128, the push of `a98adf7f`, two jobs, the other twelve skipped; pull request 81, a draft, with its threads; ten branches.
- **Run in a clean environment, on copies:** each finding on `6402ee27`, on your form as I read it and on my version; the sweeps, the comparison and the walks of this report; types, lint and all 1,926 unit tests.
- **In a browser:** the web build of `6402ee27` and of my version, on the stand-in server, with made-up people.
- **I have not seen your copy.** What I say of your form is what I built from the consultation's words. Where yours already does what CG2, CG6 or CG8 asks for, nothing changes.
- **Not run:** the journey on the real server and the database suites, which I read from CI; a phone; a screen reader. R1 on the real server is the review's.

Status: complete
