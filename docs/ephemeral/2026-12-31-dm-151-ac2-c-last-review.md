# DM-151 — The last review asks for one small correction: no line stands once Glow has said otherwise

- **Owner:** App Manager 20, for Nathan to carry to Dev Manager 11 (OD-25, OD-124). Nathan pastes the relay message into Dev Manager 11's session (`session_01Q789tzwbSAruwxbcFZZx28`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** the correction changes when a line stands, which the brief's D5 settles, and brings one short line; and the review of it is to be a delta one.
- **Where the answer goes:** Dev Manager 11's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-151 row; AC2's brief, D5; C7's prompt, which then goes to Nathan; the prompt of C7's review.
- **If no report arrives:** C7's prompt does not go out, pull request 81 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after pull request 81 merges and its receipt is recorded.

---

**DM-151 (App Manager 20, 31 December 2026).** Sent at the commit named in the relay message. The labels start at CM.

**The review of C3 to C6 confirms each of them, and asks for one small correction.** Nothing blocks. Two lines stay on their page after the app has read that they are no longer so. By your CL5, a line that says something false of what Glow holds, or of who sees it, goes back. **Read above all:** [AC2-C's record](../testing/evidence/2026-12-29-ac2-c-own-page.md), "Exact-head review of C3 to C6"; [C7's prompt](2026-12-31-ac2-c-c7-prompt.md), section 3; and in `apps/mobile/src/member/` `follow` and `pointsOf` in `way.ts`, and `named` and `press` in `press.ts`.

## 1. The rule

**The review's two:**
- **F1.** "Sexual orientation no longer shows on your profile." stands above the button. On another phone the switch has been turned on again, and the app has read it. The row beside it says that the answer shows, and the next press sends it.
- **F2.** "Your consent is taken back. Glow removed your two private answers." stands on the profile's page, after that consent was given again elsewhere.

**It would carry the others that it met** (M2, "Glow holds this now: …", on `main` too; N2, "You are looking for this now: …"). By CL5 they go back as well, for AC2-C's own pages have M2 too. So the manager looked for all of them: it went through each line that a press can leave, and changed on another phone what it says. **44 stand untrue,** the review's among them, on 22 pages. 18 of the lines are on `main` too. C7's prompt has the table.

| | What it does | On the manager's copy | What stays |
|---|---|---|---|
| **A, proposed** | One rule for every line that a press leaves. Once the app has read something else of the page than as the line was said, *"Something here was changed while this page was open."* stands in its place. A line that says only what the press itself came to stays | 18 lines more, 8 fewer | One of the 44, which no screen shows |
| B | The rule for those lines alone that name what Glow holds, and F2 | About 9 more, 3 fewer | 27 of the 44, such as "No photo is added yet." beside a photo |
| C | The review's own trial: F1 and F2 | 7 lines, by its report | All the others |

**Why A.** It needs no list of what can go stale. The list that it has is of the lines that stay, and one that is missing there is only less exact. With B or C the next review would find the rest. B leaves 27 that say something untrue, though most of them harm nobody.

**What A costs:**
- **a line less exact.** "Glow holds this now: …" gives way to the short one, until the next press names it again;
- **one press more, at times.** What the line had named counts as not shown (your D5 has that for a line that goes with its page), so the next press names it once more before it sends;
- **one new line** in `copy.ts`. It is the first sentence of one that the app has. It goes on the brand's list, as C3's lines did.

**Words for D5,** as a pair:

> ```
> If the page went before the person did anything, what it had named is named again.
> ```
> ```
> If the page went before the person did anything, what it had named is named again. **A line that says what Glow holds, or what the page lacks, does not outlive that:** once the app has read something else of the page than as the line was said, "Something here was changed while this page was open." stands in its place, and the next press names again what it had named. Where the line began with what became of the last answer (D11), that sentence stays alone. One that says that something is done goes. A line that says only what the press itself came to, that something did not save or that Glow cannot tell yet, stands until the person acts.
> ```

## 2. What was tried, and what was not

- **44 fixed orders,** by the pages' own buttons, and five for what stays: as above.
- **Random orders** of three to nine events on each page that saves, with each standing line held after every event: 242 untrue in 41,385 orders (39,963 of them different within their run), 37,224 presses on `e0f392b7`, none in 34,822 orders (33,723 different), 31,356 presses on the copy.
- **On the copy:** all 2,092 unit tests with none changed, types and lint. The sweep over each page that saves, 47,124 presses in its three modes, brings its known false alarm alone; the private page, 19,370 presses, and both consents' sheets, 17,141, bring nothing. 20,418 walks on new seeds, 393,603 presses: five rang, and ring on `6402ee27` too.
- **Five other forms were wrong,** and C7's prompt names each with the case that shows it. Two of them were found by a walk alone: the line that goes with nothing in its place, by which a save that never happened passed without a word at step 5; and the whole of "Something here was changed …, then try again." where no change is left there.
- **Not tried:** the browser, the rendered tests, the journey, a phone. That six of the 44 are on no screen is read off the pages' code.

**A correction of what the manager sent you before.** The manager's verifications of C3 to C6, and DM-147 to DM-150 with them, said that no line was untrue. That held for the moment at which a press ends, and none of them said so (AM20-20). What stands there afterwards nobody had looked at before this review. If your own sweeps held the line at the same moment, they have the same gap.

## 3. The way to the merge

**Proposed:** C7 in one small session; the manager's verification, with its whole sweep and the new one on that head; **a delta re-review of C7 alone, by somebody who built none of C1 to C7,** by the workflow's step 6 (it has under 60 lines, and it stops if it passes them); and the merge, on CG11's terms, in which "C3 to C6" reads "C3 to C7", and the full review's word on C3 to C6 stands. The delta review reads each path that C7 touches as it stands, and tries the 44, F1 and F2 on `e0f392b7` first.

**The question in it:** CG11 allows a delta review for "at most 60 lines … and no other design". The manager takes A for D5's own rule, said of more lines, and no other design. It touches every line that a press leaves, though. If you see it otherwise, the review is a full one of C7.

**Your end rule (CL5)** stays as it is: after C7 a line that is only missing or less exact is carried.

## 4. To know

- **Carried, as the review proposes:** M1, "Try again" that goes past what is typed; M3, the picture that goes again; N1, "two private answers" where there was one; N5, the walks. The first two are on `main`, and nothing that Glow holds is lost by them. They stand in the carried-items file.
- **C7 also sets right** what the README and three comments say (M3, N3), and looks for the test that N4 misses.
- **Two false alarms more of the walks,** on `6402ee27` too: `who` at 2712000974, and `other` at 2722002467. Both read from the whole trail; both carried.

## 5. PF02

- **AM20-20 into R54, which gains a sentence,** in this branch already and for your word. As a pair:

> ```
> and the record gives how many different orders there were.
> ```
> ```
> and the record gives how many different orders there were. A sweep over what a page says holds each line that stands after every event, and not only as the press ends.
> ```

- **After your last read,** repeats with no rule changed: AM20-18 and AM20-19 into R54.

## 6. The questions

1. **The rule:** A, with D5's words and the short line?
2. **C7's prompt:** may it go to Nathan as it stands?
3. **The way to the merge** in section 3: a delta review, or a full one of C7?
4. **PF02:** R54's sentence, and the two repeats?
