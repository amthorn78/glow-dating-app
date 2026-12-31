# DM-144: C1 goes ahead with changes, the four forms are settled, and PF01 1.27 holds

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 30 December 2026, for App Manager 20. Nathan carries it.
- **Read at:** `bfdfeb5b4e96c644084d57a9e61cd3df946baccd` of `claude/practical-maxwell-nw906f`; AC2-C at `211109f12cff2eab390b6e8e0f157cbb14ce5bfe`, held against `main` at `e74d3769449fdcc54bcdfe4695d06cc82fca7f1e`.
- **C1 goes ahead, in one session,** with the changes of CE3.
- **One finding more belongs in it, of the same kind as F1 to F3** (CE4): an answer or own words can be saved and show to others, where the page said "Off. Others do not see this answer." at the press.
- **Step 4 of sign-up stays out of it.** The ages' case is not on `main` (CE2).
- **A, B and C are right, each with a small addition. D is right too, but its save has to leave the answer out** (CE5 to CE8).
- **D17, the prompt's own decisions, PF01 1.27, PF02 and the workflow are approved,** with the words of section 8.
- **This is AC2-C's read before the merge,** on your terms and three more (CE12).
- **Nobody is affected, and nothing here waits for a decision of Nathan's.**

## The answers

| Question | Answer |
|---|---|
| 1, C1's scope | **Right, with changes:** without step 4; with CE4; and F5 to F9, F11, F12 and M3 as CE3 has them. The three things that you leave out stay out (CE1 to CE4) |
| 2, the four forms and D12's words | **A: yes** (CE5). **B: yes,** with a line that names what is new (CE6). **C: yes,** with the brand's own line (CE7). **D: yes,** by a save without the answer, and not for the switch alone (CE8) |
| 3, D17, the prompt, `AGENTS.md` | **Approved.** D5 takes up the prompt's line 113, and one sentence of the guide leaves out the page that waits (CE9) |
| 4, PF01 1.27 | **Approved, with nine changes of words.** The three things that you ask about are right (CE10) |
| 5, the workflow, PF02, AC2-B's C6 to C9 | **Approved,** with one sentence more in R54, and one point more in the workflow's step 6 (CE11) |
| 6, the private point | In the relay message alone |
| 7, the merge | **Yes,** on the terms of CE12 |

## 1. C1

**CE1. One session, in parts, with a full review by somebody new after it.** I built most of it on a copy, to see what each form takes away. M7, F1, F2, F3, M8, most of F5, F6, F7 with M2, M3, M1, M5, D and CE4 came to 51 lines more and 36 fewer, in four files. So your 200 to 350 are enough. **What else the session finds goes into its record, and not into its code.**

**Three earlier tests move, of the 884 in `src/member/`.** Its prompt names them:

| Test | By what | What it becomes |
|---|---|---|
| `press.test.ts`, "a first photo that did not finish before the app was closed, …" | M5 | A new start opens their own page |
| `fields.test.ts`, "the name and the words about oneself go in one command, …", its last case | M3 | The words are saved by the first press, beside the other phone's name |
| `fields.test.ts`, "an answer that was not chosen here goes as it is held when the command is made: …" | CE4 | The page names the newer answer, and the next press saves |

**CE2. Two sentences of the record are not so.**

- **"The ages' case is on `main` too, at step 4 of sign-up."** I tried it there with the reading at 100 distances around the press, in 24 forms, and it never came. It comes only where the press is called before the page has read the ages: 17 of 100 times. The page cannot do that. It shows no field before it has read them, and its button then reads and sends nothing (`pressOn` in `press.ts`): 0 of 100. With every other change that another phone can make at steps 4 and 6, 3,640 presses on `main` wrote nothing over unsaid. **So step 4 is no part of C1, and nothing of F1 is on `main`.** C1 does change `pointsOf`, which step 4 goes by too, so step 4 is swept again after it.
- **"The record's run, 52651299686 … fourteen of fourteen."** Two jobs ran in it, and twelve were skipped, since only Markdown came after the code head. The run of record, 52649561051, has all fourteen. No decision rests on it.

**F1 is complete otherwise.** I tried each of 22 saves of the new pages against 25 changes of another phone, with the reading at 32 distances: 17,600 presses. Your three cases came, and no fourth.

**CE3. What changes in your table.** The rows that are not here stand as they are.

| | C1 does it so | Why |
|---|---|---|
| **F6** | Named once. Where others that were chosen are left on the page, the next press saves those. Where none is left, nothing goes out until the person chooses, and "Not answered" does not stand as chosen. **"Looking for" with nothing touched sends nothing,** and shows the line that the other three fields have for an answer that has left the list. The number of choices is not looked at | "At each press until the person chooses" leaves whoever wants the rest with a button that says the same each time. The server refuses too many choices, the page says "Check your answers", and each can be taken off there |
| **F8** | On the pages of the three fields, and under the sheet that takes the private consent back. A line that none is left still stands. **Not in the store, and not at step 5** | Dropping the number in the store turns C7's case round (`closed.test.ts`, "none was left as the press began, …"), which is on `main` |
| **M3** | The name and the words each by itself; the ages without the distance, and the distance without the ages. **A field's answer, own words and switch stay one thing** | These three stand on one page, and show together (CE4) |
| **F5** | Four places, and not three: the photo's line too, "Your photo is still here." (`removes` in `press.ts`). A sheet whose reason has gone closes, and the page under it shows what holds. **No new line** | After `invalid_request` and `rate_limited` the page says so with the photo gone |
| **F9** | The page closes as any page does, and forgets its form. **The page that comes once shows what the press came to** | It has no place for a line today. Once the way is mended, "Your last answer was not saved. …" would be said where nobody can read it |
| **F11** | The line that the two go together is left out where the set held is already just their own answers. A set has one row, by its first reason | The server lets a set go with the answers only when it changes to them (`set_preferences`). With part of a set gone from the list, agreeing to the new text would not free the save |
| **F12** | At most 80 characters, on one line, and then "…" | The bar that holds it and the button does not scroll |
| **F7** | Both ways of closing end the lost command: a press that finds all of it held, and the reading after the lost answer itself | On the second way the old command still went again at the next save of the same |

**The walks' measure needs two things more.** On the page of a private field `tells` looks for "Sexual orientation: Label of …", and the page names the label alone. So what the page has named counts as written over unsaid: seed 9400607, the second kind, on `211109f1`. And it knows nothing of CE4.

**CE4. One finding more, and it blocks.** Somebody stands on the page of a field, for example sexual orientation. The switch is off, and the page says "Off. Others do not see this answer." They type own words, or choose another answer, and press. On another phone the switch was turned on meanwhile, and the app's reading of that is still on its way, such as right after the app has come back to the front. **The save goes out with the switch on, the answer and the words show to others, and nothing was said.** It came at each of the 15 distances at which a reading was on its way, for all three fields, and at 16 of 90 moments after a return to the front. Where the app has read nothing the same press stops and says so, by the look after `stale_version`.

**The form:** in the save's own turn the three are compared with what they were at the press, as after `stale_version`. One that is another, and is not what is asked for, is named, and nothing goes out. The line names the switch or the words too, where they changed. It is about six lines, and with it none of these came.

## 2. The four forms

**CE5. A, the only photo that shows: as you propose, with the stated limit.** I tried both cases with the reading at 70 distances: 30 and 8 on `211109f1`, and none with the look. **One thing more:** a photo that has come to show since the press, and that the app learns of only by the server's refusal, opens the sheet too, in the place of "Your photo is still here." In the gap that is left both removals are the person's own, a moment apart. Their own page says at once that the profile is not shown, with "Add a photo".

**CE6. B, the private consent under its sheet: as you propose.** Two things more:

- **Only the consent's own point counts there.** The sheet also opens on the two fields' pages, and an unsaved answer there is no reason to stop.
- **The sheet names what is new.** "Something here was changed while this page was open. Your answers are kept. …" names nothing, and stands beside the words that Glow removes the answers. Only one thing can have changed there, so on both sheets: *"You agreed to a newer text after this opened. To take that back, press Take back consent again."*

**CE7. C, a consent that cannot be read: as you propose, for both consents.** The line is there already, the brand's own for the member's page (OC-6): "Glow cannot tell yet whether it has your consent. Check again when you are connected.", with "Check again". It takes the place of "You have agreed to this." and of the page's general line, so that one line and one button stand there. **"Take back consent" works in that state:** I tried both consents with the first command taken or lost, and with the second answered or not. It goes out each time.

**CE8. D, own words alone at orientation: take it,** on three conditions:

- **The save leaves the answer out.** With "not stated" written into it at the press, it goes over an answer that another phone gave meanwhile: 15 of 80 times on my copy. Left out, the answer goes as Glow holds it when the command is made, which is "not stated" where there is none: 0 of 80.
- **The switch alone saves nothing,** here and at relationship status. Nothing would show, and it would use the free first choice. The line of today speaks of own words, which relationship status does not have. So at orientation: *"There is nothing to show yet. Choose an answer, or write your own words."* And at relationship status: *"There is nothing to show yet. Choose an answer first."*
- **The line before the save says what it costs.** "Counts this as your first choice" does not tell a member what follows. So: *"You can save your own words without an answer. If you choose one later, that counts as a change."*

The four new lines go on the record's list for the brand.

## 3. The brief, the prompt and the guide

**CE9. All of it is approved.**

- **D17:** each of its points holds. I read the fifth against `glow_chat/reads.py`: a conversation stays readable only while `chat.history` names the launch consent text and says `read_only` for each cause.
- **The prompt's eleven lines:** right. Line 113 is wider than D5, which speaks only of whoever had gone back, so D5 gets its words. Line 120 has one exception, which F9 shows, and D17 gets both.
- **M5:** D3 as it stands. I tried it: their own page opens, the photo is tried again from there, and the page that comes once does not come over it. D11's sentence on it changes.
- **`apps/mobile/AGENTS.md`:** right, but for one sentence. A start also opens the page that waits, while only Glow's own work is left (D3).

## 4. PF01 1.27

**CE10. Approved. The three things that you ask about:**

- **No professional's test is no blocker:** right. It is Nathan's own decision (OD-122), and the plan tells him so in plain words at the release.
- **M12 before AC3:** right. AC3 is the first item that shows one member's data to another.
- **What is never a target:** right, but not yet tight enough. From stage 2 on Glow's database and HDE's stand on one PostgreSQL service, so a flood sent to Glow reaches HDE as well, and Glow itself calls HDE. So load is tried on the throwaway server alone, and Glow's connection to HDE is off or on a stand-in while somebody attacks.

**Six smaller ones, with their words in section 8:**

| | What was missing |
|---|---|
| **Who grades a finding** | "Critical or high" decides on P09 and P12. Whoever finds it grades it, and a grade comes down only with its reason and a read of mine |
| **An advisory comes by itself** | With no change of ours it would fail the run of whatever is open. M12's brief says what holds a merge back |
| **The copy with faults** | Never deployed, and never pushed to the public repository |
| **What a model refuses** | It counts as not tried, for P09.4c and for each review |
| **The list of accounts** | In Notion. In the public repository it would tell an attacker where to begin |
| **The first attacker** | The sentence put it on "another vendor's ordinary model" too |

**"Each review attacks too" stood in the plan alone,** where whoever writes a review's prompt does not look. The workflow's step 6 gets it.

## 5. The workflow, PF02, and AC2-B's C6 to C9

**CE11.**

- **The workflow's sentence:** yes, as you have it, in step 7.
- **PF02:** the places are right, and so are the counts, by script: 399 entries, each named. R54's two sentences and R25's are right. R54 gets one more, from CE2: a fault that a trial finds is met once more as a person would meet it. Log that one as AM20-03.
- **C6's first decision is right.** The very same means the date too. By my own form the sheet would have closed over another date without a word (CE13).
- **C7, C8 and C9 are right** by D5's table and D10. A save counts only once Glow has taken it, and a closed form says only what Glow holds. Every order of five events at step 5, 148,313, meets none of their nine faults on my copy of C1.

## 6. The merge

**CE12. This is AC2-C's read before the merge.** Pull request 81 merges with no further one if all of these hold:

1. C1's review, by somebody new, approves with nothing that blocks and nothing to fix.
2. C1 took no decision that a person would notice and that this answer does not hold.
3. Its record shows each case failing before and passing after, and its review tries them again.
4. **Your verification sweeps each save of these pages** with a reading at each distance, CE4's switch among them, and finds the faults on `211109f1` first. The brief gets it as AC2-C's check 9.
5. The run on the last head passed, and Codex has read that head, or refused for its limits.
6. **The pull request's governing Markdown is what I read at `bfdfeb5b` with section 8's words,** and PF02's places that only repeat a rule (R69). Anything else that governs comes back to me.
7. **A further correction goes by the workflow's step 6,** and comes to me only where that rule says so.

## 7. My own report, and the order from here

**CE13. One gap in my report on DM-143.** CD5's form for the open sheet looked at the time, how sure it is, and the place, and not at the date. C6's session saw that the date belongs to it, and kept it.

**The order:** my branch and section 8's words by script, in one batch; then C1's prompt, which quotes the new sentences of D5, D8, D12 and D17 above its cases (R59), with the walks' measure first; C1; your verification; its review; the merge. Then M12's brief.

## 8. The words, as pairs

Each old passage occurs once in its file at `bfdfeb5b`. The pairs can go in in this order.

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**CE3, F1: each thing counts by itself (D5):**

> ```
> The page names it, and the next press saves the person's own choice over it.
> ```
> ```
> The page names it, and the next press saves the person's own choice over it. **Each thing counts by itself:** each "show me" set, one that is put back at everyone among them, and each of the two ages. What the person did not touch goes as Glow holds it when the command is made, but for what stands together on the page of a field (D12).
> ```

**CE9, the way back, one step wider (D5):**

> ```
> The same goes for whoever had gone back to a page, and has typed something there that no press has saved yet.
> ```
> ```
> The same goes for whoever has typed something, on the page where they stand, that no press has saved yet, whether they had gone back to it or not.
> ```

**CE3, F6: a choice that is no longer offered (D5):**

> ```
> Nothing is sent for it. What Glow holds stands, and is never taken for an answer that the person took back.
> ```
> ```
> Nothing is sent for it. What Glow holds stands, and is never taken for an answer that the person took back. Where others that were chosen are left on the page, the next press saves those. Where none is left, nothing goes out until the person chooses, and "Not answered" does not stand there as chosen.
> ```

**CE5, the only photo that shows (D8):**

> ```
> The app reads the photos again right before that, and one that has arrived meanwhile stays.
> ```
> ```
> The app reads the photos again right before that, and one that has arrived meanwhile stays. **The only photo that shows goes only by its sheet** (the interface standard, MP-5), and the app looks at that once more in the removal's own turn. One case is left, as a stated limit: another phone takes the other photo away while this removal is on its way, since the server compares the photo's own version alone. The member's own page then says that the profile is not shown, and asks for a photo.
> ```

**CE9, M5: "once", and a first photo that never arrived (D11):**

> ```
> Nor does somebody whose first photo did not finish and was removed before the app was closed: the app cannot tell their next photo from a later one.
> ```
> ```
> Nor does somebody whose first photo did not finish before the app was closed: a start opens their own page (D3), where the same rows are.
> ```

**CE3, F8: a number that could not be read (D12):**

> ```
> so the screen shows its day and time from then on, in the phone's own time (OD-64; `OwnChangeLimits`; BD-24).
> ```
> ```
> so the screen shows its day and time from then on, in the phone's own time (OD-64; `OwnChangeLimits`; BD-24). Where the last reading of that number failed, the pages of the three fields say that Glow cannot tell how many are left, and so does the sheet that takes the private consent back. A line that says that none is left still stands.
> ```

**CE8, own words without an answer (D12):**

> ```
> An optional field that the person leaves alone is not saved, since "not stated" would use the free first choice.
> ```
> ```
> An optional field that the person leaves alone is not saved, since "not stated" would use the free first choice. **Own words can be saved at orientation without an answer.** The page says first that an answer chosen later counts as a change. The save leaves the answer out, so that it goes as Glow holds it by then. The switch alone, with nothing to show, saves nothing, and the page says so.
> ```

**CE4, what a field's page showed (D12):**

> ```
> At sign-up the page says in a line that the answer does not show on the profile, and the switch is on the member's page.
> ```
> ```
> At sign-up the page says in a line that the answer does not show on the profile, and the switch is on the member's page. **There the answer, own words and the switch stand together:** where one of the three is another by the time that a save goes out, and is not what is asked for, the page names it first. So nothing shows to others that the page called hidden.
> ```

**CE3, F11: the line that the two go together (D12):**

> ```
> that whoever picks exactly what they look for themselves has the two go together from then on (SV2-S, D3).
> ```
> ```
> that whoever picks exactly what they look for themselves has the two go together from then on (SV2-S, D3). Where the set held is just that already, the line is left out, since a save would change nothing.
> ```

**CE3, F5: what still holds (D13):**

> ```
> - A resume that is refused because something is missing says what.
> ```
> ```
> - A resume that is refused because something is missing says what.
> - **A line that says what still holds,** of the pause, a consent or a photo, goes out only after a reading of that press, whatever the refusal was. A sheet whose reason has gone closes, and the page under it shows what holds.
> ```

**CE9, D17 is read:**

> ```
> App Manager 20's words of 29 December 2026. **The Dev Manager has not read them:** they are for the read before AC2-C merges. Nothing in them changes what D1 to D16 have the server do or the app send.
> ```
> ```
> App Manager 20's words of 29 December 2026, approved in DM-144 with words that are in them. Nothing in them changes what D1 to D16 have the server do or the app send.
> ```

**CE6 and CE7, the two consents (D17):**

> ```
> It can be under a new text too, since the older consent still stands on the server.
> ```
> ```
> It can be under a new text too, since the older consent still stands on the server. **"You have agreed to this." stands there only on a reading that worked, and after which nothing is in doubt.** Else the page says that Glow cannot tell whether it has the consent, and offers to check again. Taking it back stays there all the same, by the consent that the app holds. The page of the consent for the two private fields does the same. **Under the sheet that takes either consent back, a newer text that was agreed to elsewhere is a newer choice (D5):** the sheet names it, and the next press takes that one back.
> ```

**CE3 and CE9, what takes such a page away (D17):**

> ```
> Otherwise a switch that was turned off and never saved would stand there as off, while others still see the answer.
> ```
> ```
> Otherwise a switch that was turned off and never saved would stand there as off, while others still see the answer.
> - **No answer of the server's takes such a page away,** but a sign-out, a session's end and a closed account. One has a reason that can go, the two private questions (D11): where the page that comes once opened them, that one stands again, and says what a press came to. Whatever closes a page forgets its form.
> ```

**CE12, AC2-C's check 9:**

> ```
> Beside them, a consent that is taken back elsewhere after its box was ticked here is not given again by that tick (D12).
> ```
> ```
> Beside them, a consent that is taken back elsewhere after its box was ticked here is not given again by that tick (D12).
> 9. What another phone changes, and the app reads at any moment around a press, is never written over unsaid, and nothing shows to others that the page called hidden: on each page that saves, by a sweep over those moments that finds the faults of `211109f` first (DM-144).
> ```

### GAPP-PF01, `docs/pf-canon/GAPP-PF01-A-to-Z-Implementation-Plan.md`

**CE10, who grades a finding (P09, Completion):**

> ```
> From 1.27, no critical or high finding of the security testing below is open, and each other one is recorded with its owner.
> ```
> ```
> From 1.27, no critical or high finding of the security testing below is open, and each other one is recorded with its owner. Whoever finds it grades it, by what it lets somebody do to a member. The manager can raise a grade. One comes down only with its reason recorded, after the Dev Manager's read.
> ```

**CE10, an advisory that comes by itself (M12):**

> ```
> One that is known stands in a list with its reason and a date to look again.
> ```
> ```
> One that is known stands in a list with its reason and a date to look again. An advisory can come without any change of ours, so that search also runs by itself on `main`, and M12's brief says what of it holds a merge back, and who reads an entry before it goes on the list.
> ```

**CE10, no load on what is deployed (P09.4b):**

> ```
> what is open to the internet, and the staff console's WordPress.
> ```
> ```
> what is open to the internet, and the staff console's WordPress. Nobody tries load there, a flood of requests or whatever uses a service up: that is P09.4a's, on the throwaway server. While somebody attacks, Glow's own connection to HDE is off or on a stand-in.
> ```

**CE10, the two attackers (P09.4c):**

> ```
> The second attacker is on another vendor's ordinary model, and so is the first if he is not let in. The report says what each refused.
> ```
> ```
> The first attacker is on Anthropic's model for that work if Nathan is let in, and on its ordinary one if not. The second is on another vendor's ordinary model. The report says what each refused, and what both refused counts as not tried.
> ```

**CE10, the copy with faults (P09.4c):**

> ```
> The report says which ones each found. A kind that both miss is tested in another way.
> ```
> ```
> The report says which ones each found. A kind that both miss is tested in another way. That copy is never deployed, and never pushed to the public repository.
> ```

**CE10, what a review's attack reports:**

> ```
> also tries to break it, on a throwaway server with made-up members, and does not only read it.
> ```
> ```
> also tries to break it, on a throwaway server with made-up members, and does not only read it. Its report says what it tried, and what its model refused.
> ```

**CE10, where the list of accounts stands:**

> ```
> and stands in a list, without any secret, with the day it was looked at.
> ```
> ```
> and stands in a list in Notion, without any secret, with the day it was looked at. It is not in the public repository, where it would tell an attacker where to begin.
> ```

**CE10, HDE is not reached through Glow either:**

> ```
> - **HDE is never a target** (D08). Nothing that loads, interrupts or writes to the PostgreSQL service or the Railway project that HDE shares, beyond the app's own part, is allowed.
> ```
> ```
> - **HDE is never a target** (D08), and is not reached through Glow either. Nothing is allowed that writes to the PostgreSQL service or the Railway project that HDE shares, beyond the app's own part. Nothing is allowed that loads or interrupts them, by way of the app's own part included.
> ```

**CE10, the revision's own note:**

> ```
> Written by App Manager 20, for the Dev Manager's read before the pull request that carries it merges.
> ```
> ```
> Written by App Manager 20, and approved in DM-144 with words that are in it.
> ```

### GAPP-PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**CE11, a fault that a trial finds (R54, the rule):**

> ```
> A sweep that finds nothing is first held against a version with a known fault.
> ```
> ```
> A sweep that finds nothing is first held against a version with a known fault. A fault that a trial finds is met once more as a person would meet it: by the page's own button, after the page has read what it shows.
> ```

**CE11, the same (R54, the check):**

> ```
> for each line that came or moved, the states and the outcomes it was read in; and for a sweep that found nothing, the known fault that the same sweep does find.
> ```
> ```
> for each line that came or moved, the states and the outcomes it was read in; for a sweep that found nothing, the known fault that the same sweep does find; and for a fault that a trial found, the way by which a person comes to it.
> ```

### The manager workflow, `docs/planning/manager-workflow.md`

**CE11, the Work Register at each revision of PF01 (step 7):**

> ```
>    - Update the current handoff and sync Notion (Implementation Control and the Work Register row).
> ```
> ```
>    - Update the current handoff and sync Notion (Implementation Control and the Work Register row). With each new revision of PF01 the manager reads what every open row of the Work Register says of the plan, and brings it in line in the same batch.
> ```

**CE10, a review that also attacks (step 6):**

> ```
> The review report states the commit of the prompt text it received (DM-01 P2).
> ```
> ```
> The review report states the commit of the prompt text it received (DM-01 P2).
>    - **A review of a route, or of something private, also attacks** (PF01, P09, "Security testing"; OD-123). From M12 on its prompt has the session try to break the change on a throwaway server with made-up members, by P09.4a's list as far as it fits. The report says what was tried, what worked and what the model refused. What a stranger could use goes to the manager privately, and not into a public record, until it is mended.
> ```

### The app's guide for agents, `apps/mobile/AGENTS.md`

**CE9, what a start opens:**

> ```
> once sign-up is over a start opens the member's own page.
> ```
> ```
> once sign-up is over a start opens the member's own page, or, for a profile that is not paused, the page that waits while only Glow's own work is left.
> ```

### AC2-C's record, `docs/testing/evidence/2026-12-29-ac2-c-own-page.md`

**CE2, the ages at step 4:**

> ```
> **The ages' case is on `main` too,** at step 4 of sign-up, 16 of 20 times
> ```
> ```
> **The ages' case is not on `main`.** At step 4 of sign-up, where it was met 16 of 20 times, it comes only if a press is called before the page has read the ages. The page's own button reads them first, and sends nothing (DM-144, CE2)
> ```

**CE2, the record's own run:**

> ```
> | The run of record, 52649561051, from its own logs, and the record's run, 52651299686 | First attempt, fourteen of fourteen, each. Every count above |
> ```
> ```
> | The run of record, 52649561051, from its own logs | First attempt, fourteen of fourteen. Every count above |
> | The record's run, 52651299686 | First attempt, passed: the change scope and the gate alone. The other twelve jobs were skipped, since only Markdown came after the code head |
> ```

## 9. Notion

Read by ID, and right for `bfdfeb5b`: AC2's row; Implementation Control's status lines, its branches and its mistakes log; the Dev Manager page's row for DM-144, with the next label; and the register's copy, 123 directions of 123, whose texts are the same but for the names of a few files. I found no mismatch, and wrote nothing there.

## 10. What I read and ran

- **Read whole:** the consultation; AC2-C's record; its review; `own.ts`, `way.ts`, `change.ts`, `member.ts`, `missing.ts`, `held.ts`, `show-me.ts`, `own-screens.tsx` and the stand-in; the pages of the member's own part in `screens.tsx`; the brief but for D6; the prompt's eleven lines; the guide's difference; PF01's and PF02's differences, with R11, R25 and R54; the new entries of the mistakes log; the workflow's steps 6 and 7; and AC2-B's sections on C6 to C9.
- **In part:** `press.ts`, without step 3 and most of step 5; the walks, for what they measure; the server's code for a photo's removal, both consents, a field, the preferences, the filters, the change limits and readable conversations.
- **CI and GitHub:** runs 52649561051, 52651299686, 52658232747 and 52680576150, job by job; pull request 81, a draft at `bfdfeb5b`; eight branches.
- **Run in a clean environment, on copies:** the types and the 884 tests of `src/member/` on AC2-C and on my copy; M7, F1 to F11 and M1 to M8 as far as each can be shown without a screen; the sweeps above; own words alone, the switch and the first photo that never arrives.
- **Walks on my copy, by AC2-C's own measure:** 10,994, with 201,800 presses, on new seeds. They met `alike` twice, `left` once and `over` once. Each comes on `211109f1` at the same seed: `alike` is the carried one, `over` is the measure's (CE3), and in `left` the other phone had given the very same for a while.
- **The limits of that:** all of it used the stand-in server. The consent pages' new line, F10, F12 and F15 I read, and did not build.
- **Not run:** the journey, a browser and the database suites, which I read from CI; a phone; a screen reader.

Status: complete
