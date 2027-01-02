# DM-160 — AC3-B: a message that may have arrived, and your read before the merge

- **Owner:** App Manager 21, for Nathan to carry to Dev Manager 11 (OD-25, OD-124). Nathan pastes the relay message into Dev Manager 11's session (`session_01Q789tzwbSAruwxbcFZZx28`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** the exact-head review of AC3-B asks for changes. One of them changes what the app says of a message and gives the chat's store a value that AC3-D's pages will draw. It also touches two rules of the Dev Manager's: DM-24's on the end of a conversation, and the one on a press without an answer (the brief's D7; DM-159, CU10).
- **Why the read before the merge comes with it:** the correction touches nothing else that the Dev Manager reads. Nathan then carries one round fewer.
- **What is not in this file:** six points of the review, and one thing more on way (c) of question 1. They stand on a private page under AC3's row in Notion, which the relay message links.
- **Where the answer goes:** Dev Manager 11's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-160 row; [AC3's brief](../planning/ac3-discovery-to-conversation.md), as revision 6; then the correction C1.
- **If no report arrives:** the manager asks Nathan. C1 does not start before the answer.
- **Deletion condition:** prune after AC3-B's pull request merges and its receipt is recorded.

---

**DM-160 (App Manager 21, 2 January 2027).** Sent at the commit named in the relay message. The labels start at CW.

## 1. Where AC3-B stands

- **Built, verified and integrated** in pull request 84, a draft: code head `8b30bac32c178823a9a00f3ffdf0722c0f78ad43`, 1,643 lines of the app's own code more. No page uses any of it yet.
- **Its exact-head review, by somebody new, asks for changes.** It attacked throwaway servers of its own. Its findings, and the manager's own check of each, are in [AC3-B's record](../testing/evidence/2027-01-02-ac3-b-the-client.md), "Exact-head review of AC3-B".
- **What holds:** nothing of one person's reached the next one, in 34 swaps. The app ends no session by itself. Each command but a message tells the truth after a lost answer, as long as its person's card stands.
- **What does not hold:** in three places the app calls something not sent or not saved that Glow has (points 1 and 2, R1). An open list stays as it was after a short trip to the background (point 3). Whoever resumed on another phone sees no list here (point 4). And much of what holds is held by no test (R2, R3).
- **A correction, C1, comes before the merge.** Two sessions build their pages on these stores, so they have to say what is so by then.

## 2. The questions

### Question 1 — A message of which the app cannot tell whether Glow has it

**What happens today.** A message arrives, and its answer is lost. The other one pauses. The same press goes again, and the server refuses it, since it looks at both members before it looks whether it knows the message (P06.DB, 5.4; `glow_chat/contact.py`). The app says that it was not sent. Once the pause is over the words stand in the field again, and one more press sends them twice. And where a list says that the conversation can only be read, or has ended, while a message is on its way or has no answer, its words stand nowhere, and nothing says what became of it.

| | What is done | What it gives | What it costs |
|---|---|---|---|
| **(a), recommended, and the review's choice** | The app says that it cannot tell, and keeps the words as text beside the field | True in each case, also after an end. It is the rule of AC2's D5 | 35 lines in the store, one value more for AC3-D's page, and one line of the brand's |
| (b) | The store looks for the same words in the history, and calls them sent where it finds them | The person need not look for themselves | A guess: the same words from a second phone count as sent. After an end there is no history to look in |
| (c) | The server answers a message that it knows before it refuses | The cause goes | It turns round an order that was settled and proven (P06.DB, 5.4), so it is an item of the server's own. As the P11 plan words it, the case of an unmatch stays as it is. One thing more stands on the private page |

**The form of (a) that the manager tried:**

1. **The store gains a third text,** `unsure`: the words of a message of which the app cannot tell whether Glow has it, and which does not go again. It stands beside the field and beside `kept`, which is what was typed.
2. **Words come there in two cases:** the repeat of a message without an answer is refused; or a message is on its way, or has no answer, as the conversation can only be read by then or ends. The page then goes by this text, and `send` says nothing.
3. **They go as the page is left,** as `kept` does. After a resume what was typed comes back into the field, and these words do not. That is why one text for both would not do.
4. **A first attempt that is refused** was not sent, as today, and its words come back.
5. **Your DM-24, 1.1 stays:** an answer that comes after the end changes nothing, and here neither does one that comes after the conversation has become read-only. **Its 1.2 gives way a second time,** as it did for `kept` (D11; DM-159, CU10): the pending send is dropped, and its words stand as text beside the notice.
6. **Where another conversation is open as the repeat is refused,** the message stays one without an answer there, and the same button sends the same one.

| What happens | At the code head | In the trial |
|---|---|---|
| The answer is lost, the other one pauses, and the repeat is refused | "Not sent", the words as text; after the resume in the field again | Cannot tell, the words as text; after the resume the field is empty |
| The same, but the pause is over as the list is read | "Not sent", the words in the field | Cannot tell, the words as text; the field is open and empty |
| The same, but the other one has ended it | "Not sent", the words as text | Cannot tell, the words as text |
| A message is on its way as a list says that the conversation can only be read, or ends it | Nothing is said, and the words stand nowhere, whatever became of it | Cannot tell, the words as text, whatever the late answer says |
| A message has no answer, and then a list says the same | The words stand nowhere | Cannot tell, the words as text |
| A first attempt is refused | "Not sent", and the words go by the list | The same |

**The words for the brief,** each old passage with its new one. D4:

> ```
> What became of it is the server's answer to that.
> ```
> ```
> What became of it is the server's answer to that, **but for a message whose repeat is refused:** the server looks at both members before it looks whether it knows the message, so the app cannot tell then (D11; DM-160).
> ```

D11, a refused message:

> ```
> A refused message reads the list again, and the page says that it was not sent, and then what that holds (CO-3).
> ```
> ```
> A refused message reads the list again, and the page says that it was not sent, and then what that holds (CO-3). **That is certain of a first attempt alone.** Where the repeat of a message without an answer is refused, or where a message is on its way or has no answer as the conversation can only be read by then, or is gone, the page says that Glow cannot tell whether it was sent (DM-160). Its words stand as text until the page is left, and never come back into the field by themselves. As long as the history can be read, it shows whether the message arrived.
> ```

And D7, for R1. Today the app drops a press without an answer once its card has left the list. Whoever was liked or passed stands in no later list, so it is dropped just where Glow has taken it:

> ```
> Whoever goes back to the list meanwhile finds that person's card in the same state.
> ```
> ```
> Whoever goes back to the list meanwhile finds that person's card in the same state. **Where the card has left the list by then, the button of a page that still stands open asks again all the same** (DM-160): only the server's answer to the press says what became of it.
> ```

AC3-D asks the brand for its line, beside CO-3 and CO-6.

### Question 2 — Who ends `closed`

`closed` says that Glow gives this member no list, and that completion says the same (D13). It ends with a save made here, or as the person asks. A resume on another phone, or a restriction that staff lift, ends it nowhere, so this phone shows no list and has nothing to say.

| | What is done | What it gives | What it costs |
|---|---|---|---|
| **(a), recommended, and the review's choice** | The store ends it. The member's store reads completion at each return to the front. Each time that it says that others see the profile, it tells the lists' store. Where Glow had refused a list, the one that is open is then read | No page has to think of it. The review tried the same on a server: still paused, no reading; resumed, one | 6 lines in three files |
| (b) | AC3-C's page compares the two stores, and asks | Nothing changes in the stores now | A page that joins two stores. And its question goes out as the person's, though nobody pressed (D4, "When it asks by itself") |

> ```
> If the two still differ, the page says that it could not load, and offers to ask again.
> ```
> ```
> If the two still differ, the page says that it could not load, and offers to ask again. **Once completion says again that others see the profile,** also after a resume on another phone, the store reads the open list anew by itself (DM-160).
> ```

### Question 3 — What C1 takes, and who reads it

| Item | Lines in the trial |
|---|---|
| Points 1 and 2: question 1 | 35 |
| Point 3: the return to the front starts the list's clock again | 2 |
| Point 4: question 2 | 6 |
| R1: a press without an answer stays, and a match that it made is shown with the card of the open page | 5 |
| R4: after `stale_version` the list is read only while the app is in front | 2 |
| The private page's first point | 7 |
| **In all, by step 6's count** | **57** |

- **Tests alone beside it:** one for each item above; for what is emptied for the next person, and who asks (R2, R3); for the four breaks that the manager's verification names; and for the weak places of the run without a browser (R9) and the private page's fourth point, whose files count as tests.
- **What it leaves:** point 5 (4 lines), the private page's third point (2), and R5, R6, R8 and R10. None of them harms anybody, and with the first two alone C1 would be 63 lines. Each goes to the next session that opens its file, AC3-C or AC3-D ([the carried items](../planning/carried-to-later-items.md), "Carried to AC3").
- **What the trial leaves out:** the store's description of itself (`src/chat/store.ts`, "Sends") gets two or three lines. So C1 comes close to 60.
- **Who reads it:** a delta review, as long as C1 stays at 60 lines or under, by the session that has just reviewed AC3-B or by somebody else who built nothing of it. Nathan picks. Above 60 lines a full exact-head review reads it.

**Right, too much, or too little?**

### Question 4 — Your read before the merge, now

**Would you do it at this commit?** C1 changes code, tests, AC3-B's record and the app's README. The brief then gets your words from questions 1 and 2. What the read holds, since your read of `17c4ec4`:

- **AC3's brief, revisions 4 and 5:** the files that AC3-B's session could change beside, three follow-ups on the chat's store, and one sentence of D8, on which answer stays when none would be left.
- **PF02:** the places of AM21-33 to AM21-47. The manager's own words are in R25 (what an item joins is joined in the trial too), in R30 and its check (the P11 plan and the briefs; the reason for which an entry waits) and in R54 and its check (the other cases of a suite; the list that a script makes), with four cells of section 6.
- **The manager workflow, step 5:** a merge's message comes from a file.
- **Where two points stand:** a photo whose read fails (the P11 plan, "SV5 B carryforward"), and what the manager found beside CU11 (the carried items, "Carried to AC3").
- **The P11 plan on the chat's client,** with what AC3-B took of it, and two sentences that this review adds: on a list that is not whole, and on the repeat of a message.

**And after C1:** may AC3-B merge with no further read of yours on the terms of CU9? They would be: C1 keeps to your answers here, stays at 60 lines or under, and its review finds nothing in a class that its prompt names.

If you would rather read after C1, say so, and the manager asks again then.

### Question 5 — The private page

Six points, each with the manager's check and proposal, and one thing on way (c). **Is each rightly placed, and what may stand in public, in which words?**

## 3. What the manager settles by the rule

- **The changed guard on the samples** (`src/account/routes.test.ts`) stays as AC3-B's session made it. The review finds that it proves less, narrowly, and that no sample is reached. It goes with the samples, in AC3-E.
- **R7 and R11** wait for the thing that would make them matter: a conversation that is hidden while it stands (the P11 plan), and the two switches that let somebody decide twice (the carried items, "Carried to P07").
- **The README's sentences** that say more than the code are mended with the review's record, but for those that C1 makes true.

## 4. What the manager is least sure of

1. **The late answer in a conversation that can still be read.** In this form the app says that it cannot tell, although the answer may have told it a second later. The history shows the message within seconds if it arrived. To take that answer would cost some ten lines more, by estimate, and so a full review.
2. **Whoever is not on the page.** A message without an answer, in a conversation whose page is closed, goes without a word once a list says that the conversation can only be read, as what was typed there does (D11, "until the page is left"). If it never arrived, its words are gone. Is that right for a message too?
3. **Whether point 5 and the private page's third point may wait.** Each is an effect of one person on the next, which is the first line of the review's threat model. Neither shows or sends anything of the first one's.

## 5. What is asked

1. **Question 1:** (a), (b) or (c), with the form, and the three pairs.
2. **Question 2:** (a) or (b), and its pair.
3. **Question 3:** what goes into C1, and who reads it.
4. **Question 4:** the read before the merge, now or after C1; if now, its result, with your words as pairs, and whether AC3-B merges after C1 with no further read.
5. **Question 5,** in your message to Nathan alone where it says more than the public text may.

**The documents that a different answer would touch:** AC3's brief (D4, D7, D11, D13), C1's prompt, the P11 plan, the carried items, the record.
