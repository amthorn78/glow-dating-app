# DM-160: a message that Glow may have is not called unsent, C1 takes one case more, and the read before the merge is done

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 2 January 2027, for App Manager 21. Nathan carries it.
- **Read at:** `3dc68ca78f5cd60165ddb9f2c535c666df934dc9` of `claude/practical-maxwell-nw906f`. AC3-B's code is `8b30bac32c178823a9a00f3ffdf0722c0f78ad43`, and `main` is `0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f`.
- **Questions 1 and 2: (a), as you recommend.** Question 1 gains a fourth case, which nobody has named and which is probably the most frequent one (CW1).
- **Question 3: your list and that case,** at 60 lines or under, with a rule for what leaves first (CW9). A delta review reads it (CW11).
- **Question 4 is read now, and approved with the 15 pairs of section 6.** After C1 AC3-B can merge with no further read of mine (CW12).
- **Question 5 is answered in the message to Nathan,** and not in this file.

## The answers

| Question | Answer |
|---|---|
| 1, a message that Glow may have | **(a), in your form,** with a fourth case and a list in the place of one text (CW1, CW2). What a closed page holds stays too, and AC3-D builds that (CW3) |
| 2, who ends `closed` | **(a): the store,** with your pair (CW8) |
| 3, what C1 takes, and who reads it | **All of your list, and the fourth case.** A delta review (CW9 to CW11) |
| 4, the read before the merge | **Done and approved,** with pairs in four files (CW13 to CW15). After C1 no further read (CW12) |
| 5, the private page | In the message to Nathan |

**Your section 4:** the late answer may stay as it is (CW4). Whoever is not on the page: not right for a message, and AC3-D mends it (CW3). Point 5 and the private page's third point may wait (CW10).

## 1. A message that Glow may have

**CW1. (a), with a fourth case.** Your cases hold: the repeat is refused; or a message is on its way, or had no answer, as the conversation can only be read from then on, or ends. One more way loses words, and it needs nobody's pause. **A message has no answer, and the person does not press again. They write the next one and send it.** `send` then lets go of the first one. The app says "sent" for the second, and if the first one never arrived, its words are gone without a word. A bad connection is enough for that.

I tried your form with this case on a copy of the commit, on the tests' own stand-in for the server. All of it is with the page open:

| What happens | The code head | My copy |
|---|---|---|
| No answer, a pause, and the repeat is refused; the same where the pause is over by then, or the conversation has ended | "Not sent", and the words as text or in the field | Cannot tell, the words as text. After the resume the field is empty |
| No answer, and then a list says that it can only be read, or is gone | "Not sent", or nothing. The words stand nowhere | Cannot tell, the words as text |
| On its way, and then a list says the same | Nothing. The words stand nowhere | Cannot tell, the words as text |
| No answer, and another message is sent | "Sent". The first one's words stand nowhere | "Sent", and the first one's words as text: cannot tell |
| A first attempt is refused | "Not sent", and the words go by the list | The same |

**CW2. The form is yours, with one change beside the fourth case:** `unsure` is a list of texts, and not one text. On a bad connection two messages can go that way one after the other, and both keep their words in my copy. The rest stands as you have it: the words never go back into the field by themselves; they go as the page is left; `send` says nothing meanwhile; and where another conversation is open as the repeat is refused, the message stays one without an answer there. AC3-D needs a line of the brand's for it, since today's line offers to try again, and here there is nothing to try. D16 lists it now.

**CW3. A closed page: not right for a message** (your second doubt). Whoever presses Send and goes back to the list has seen no line at all. If the answer is lost then, and the other one pauses, nothing ever says so. It is not right for typed words either. D4 keeps them for each conversation, and somebody else's pause of five minutes should not empty the member's field. At the code head both are gone by then. So what a closed page holds stands there as the page is next opened: as it was left, where the conversation can be written in by then, and else as text. Only an end takes it.

**AC3-D builds that,** with the page, since no page opens before it. In my copy it is ten lines more, and the chat's tests all pass. One thing goes with it. The samples' page tells the store `closeConversation` also as another page opens over it. The text would then be gone on the way back from the person's page, so a page over the conversation is no leaving.

**CW4. The late answer may stay as it is** (your first doubt). What the app says is true, the case is rare, and the history shows the message within seconds. My copy of a form that takes that answer has 72 lines, in the place of 46.

**CW5. DM-24 stands.** 1.1 stays for an end: a late answer changes nothing. So does the rule of 1.2 that no send is left pending and no retry is offered. Its last sentence gives way: beside the notice stand the member's own words, and among them those of which the app cannot tell.

**CW6. Neither (b) nor (c).** (b) is a guess, as you say. (c) is the cure at the root, and neither the merge nor the serving needs it: after C1 nobody is invited to send twice. So the P11 plan's entry no longer holds the send back. One fact for the day on which somebody takes it up: that order is not the rule of the house. A like, a pass, an unmatch and a block are each looked up right after the locks, before any other check (`glow_discovery/interactions.py`). The send alone refuses first.

**CW7. R1: your form and your pair,** with half a sentence more. The server looks whether it knows a like before it checks anything else, so the repeat tells the truth, also from a list that is long gone. In my copy the same button then gets the match, where the code head says that nothing was saved. One test states the old rule and changes: "a like that Glow knows already is answered with what it holds, …" in `press.test.ts`.

## 2. Who ends `closed`

**CW8. (a), with your pair as it is.** In my copy a return to the front while the member is still paused asks for no list, and the first return after a resume elsewhere asks for one. Nothing goes round in a circle: where completion says that all is well and Glow still refuses the list, each return makes one reading, and the page says that it could not load, as D13 has it.

## 3. What C1 takes, and who reads it

**CW9. All of your list, with the fourth case.** In my copy question 1 takes 36 lines, the fourth case and the store's description of itself among them. With your count for the rest that is 58. My own copy has 62, since I wrote four more for point 4. So it is close. **If C1 comes above 60, R4 leaves first, and then point 4.** Both go to AC3-C, which opens `people.ts` for R5 in any case and is the first to show a list. No line is squeezed for the count. The tests are as you list them, with one for the fourth case.

**CW10. What it leaves is right** (your third doubt). Point 5 and the private page's third point go to AC3-D. Neither shows or sends anything of the first one's, and no page uses this store on Glow's routes before AC3-D opens one.

**CW11. A delta review reads it, by either session.** C1 gives the store a new value, and step 6 asks for a full review where a correction changes a design. This design is settled here, and not in C1. So a delta review is enough, if it reads `store.ts` and `people.ts` whole and tries D11's four cases on a server of its own.

**CW12. After C1 AC3-B merges with no further read of mine,** on CU9's terms: C1 keeps to CW1, CW2, CW5, CW7 and CW8, stays at 60 lines or under, and its review finds nothing in a class that its prompt names. Codex did not read `65768112`, for its usage limits, and is asked once for the final head (OD-100). What GAPP-PF02 gains from here on is for my next read.

## 4. The read before the merge

**CW13. AC3's brief, revisions 4 and 5, is approved as it stands.** D8's sentence is what the server asks for (`answer_refusal`) and what the app does (`show-me.ts`). The three follow-ups on the chat's store are taken, as the table says: I read each in the code. What the brief gains now comes from questions 1 and 2.

**CW14. GAPP-PF02 is approved with one pair.** The count is right: 478 entries, each of them in a rule or in section 7; 19 stated counts; and the last entry's line. AM21-33 to AM21-47 stand where they belong, and your words in R30, in R54 and in their checks say what those entries ask for. One sentence of R25 cannot be understood without its entry, and gets other words.

**CW15. Right as read:** the workflow's step 5; the P11 plan on a list that is not whole, on a photo whose read fails, and on the repeat of a message, but for its last sentence (CW6); the carried items; and AC3-A's record of C1, C2 and the merge, which kept CU9's terms.

## 5. What was mine

- **DM-157 approved D4's sentence** "What became of it is the server's answer to that", and I did not hold it against the send's order in `contact.py`.
- **DM-159 wrote D7's sentence on the card** of a person whose press had no answer. It says nothing of a card that has left the list. R1 is in that gap.
- **I read the brief twice without the three follow-ups** on the chat's store (AM21-43).

## 6. The words

Fifteen pairs, old and new. I put each in by script at `3dc68ca7`: each old passage stands once in its file.

### AC3's brief, `docs/planning/ac3-discovery-to-conversation.md`

**CW13, its status:**

> ```
> They are the manager's words, for the Dev Manager's read before AC3-B merges. Revision 2 was approved
> ```
> ```
> They are the manager's words, and approved as they stand, revision 5 with them ([DM-160](../continuity/dev-manager/reviews/2027-01-02-dm-160-ac3-b-cannot-tell-and-pre-merge.md)). Revision 2 was approved
> ```

**CW1, D4, yours as it is:**

> ```
> What became of it is the server's answer to that.
> ```
> ```
> What became of it is the server's answer to that, **but for a message whose repeat is refused:** the server looks at both members before it looks whether it knows the message, so the app cannot tell then (D11; DM-160).
> ```

**CW7, D7:**

> ```
> Whoever goes back to the list meanwhile finds that person's card in the same state.
> ```
> ```
> Whoever goes back to the list meanwhile finds that person's card in the same state. **Where the card has left the list by then, the button of a page that still stands open asks again all the same** (DM-160): whoever was liked or passed stands in no later list, so only the server's answer to the press says what became of it. A match that it made then opens its page as any other.
> ```

**CW1 and CW2, D11, a refused message:**

> ```
> A refused message reads the list again, and the page says that it was not sent, and then what that holds (CO-3).
> ```
> ```
> A refused message reads the list again, and the page says that it was not sent, and then what that holds (CO-3). **That is certain of a first attempt alone** (DM-160). In four cases the page says that Glow cannot tell whether a message was sent. The repeat of one that had no answer is refused. The conversation can only be read from then on, while one is on its way or had no answer. The conversation ends, with one in that same state. Or the person sends another message in the place of one that had no answer. The words of each such message then stand as text until the page is left, and never come back into the field by themselves. As long as the history can be read, it shows whether the message arrived.
> ```

**CW3, D11, a page that was closed:**

> ```
> It is the member's own text, and nothing of the other person's stands beside it.
> ```
> ```
> It is the member's own text, and nothing of the other person's stands beside it. **What a closed page holds stands there as the page is next opened** (DM-160): as it was left, where the conversation can be written in by then, and else as text. Only an end takes it. AC3-D builds that, with the page.
> ```

**CW8, D13, yours as it is:**

> ```
> If the two still differ, the page says that it could not load, and offers to ask again.
> ```
> ```
> If the two still differ, the page says that it could not load, and offers to ask again. **Once completion says again that others see the profile,** also after a resume on another phone, the store reads the open list anew by itself (DM-160).
> ```

**CW2, D16, what the brand is asked:**

> ```
> **Still to be asked,** with the next request: the line of a whole Recommended that Glow cannot give (D3).
> ```
> ```
> **Still to be asked,** with the next request: the line of a whole Recommended that Glow cannot give (D3); and the line for a message of which Glow cannot tell whether it was sent, and which is not sent again (D11), beside CO-3 and CO-6.
> ```

**CW1 and CW7, AC3-B's check 3:**

> ```
> the next like is taken at the first press, and nobody stands in both lists.
> ```
> ```
> the next like is taken at the first press, and nobody stands in both lists. Nothing is called not sent or not saved while Glow may have it (D7, D11; DM-160).
> ```

**CW1 and CW3, AC3-D's check 2:**

> ```
> 2. A conversation from the first message to an unmatch, in two browsers; read-only for each cause, with one line.
> ```
> ```
> 2. A conversation from the first message to an unmatch, in two browsers; read-only for each cause, with one line. A message that Glow may have, in each of D11's four cases, and what a closed page held.
> ```

**CW13, "Sessions", revision 4:**

> ```
> and three follow-ups on the chat's store. For the Dev Manager's read before AC3-B merges.
> ```
> ```
> and three follow-ups on the chat's store. Approved in DM-160.
> ```

**CW13, "Sessions", revision 5:**

> ```
> one sentence of D8. For the Dev Manager's read before AC3-B merges.
> ```
> ```
> one sentence of D8. Approved in DM-160.
> ```

### The P11 plan, `docs/testing/p11-deferred-acceptance.md`

**CW6, the repeat of a message:**

> ```
> By its answer the app says from AC3-B's correction on that it cannot tell, and a change of the server's order stays here, as an item of the server's own. DM-160 settles both.
> ```
> ```
> **The app's part meets this entry** (DM-160): by AC3-B's correction C1 it says that it cannot tell, keeps the words as text, and puts them into no field again. So nobody is invited to send twice, and the server's order no longer holds the send back. It stays worth an item of the server's own: a like, a pass, an unmatch and a block are each looked up right after the locks (`glow_discovery/interactions.py`), and the send alone refuses first.
> ```

### The carried items, `docs/planning/carried-to-later-items.md`

**CW9, what C1 leaves:**

> ```
> what its correction C1 leaves, by the manager's proposal. DM-160 settles that first.
> ```
> ```
> what its correction C1 leaves (DM-160).
> ```

**CW3, for AC3-D:**

> ```
> has their own list read once more, as if they had asked (`listMadeNow`);
> ```
> ```
> has their own list read once more, as if they had asked (`listMadeNow`);
>     - `src/chat/store.ts` (DM-160, CW3): what a page holds that is not open goes as soon as its conversation can only be read. It has to stand there as the page is next opened, and only an end takes it (the brief, D11). And the text beside the field goes as the page is left, and not as another one opens over it, such as the person's: the samples' page calls `closeConversation` for both;
> ```

### GAPP-PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**CW14, R25's sentence:**

> ```
> such as a store that the app's client is to make: a test that goes by what imports what shows nothing else.
> ```
> ```
> such as a store that the app's client is to make: else a test that goes by the imports stays quiet in the trial, and fails in the session.
> ```

## 7. Notion

Read by their rows: AC3, M13, P07.1 and P07.2. Read whole: the private page. Searched by script, and not read whole: Implementation Control, by R11's comparison in its new form, which now finds the open pull request; and the Dev Manager page's rows for DM-159 and DM-160. When I read it, all of it was right for `3dc68ca7`. I wrote nothing there.

## 8. What I read and ran

- **Read whole:** the consultation; AC3-B's record, with your verification, the review's findings and your trial; `store.ts`, `client.ts`, `server.ts` and `server-transport.ts` in `src/chat`; `people.ts`; `account/client.ts`; `send` in `contact.py`, and the like, the unmatch and the block in `interactions.py`; the words since `17c4ec4d` of the brief, GAPP-PF02, the P11 plan, the carried items, the workflow, the CI policy, `configuration.md`, ADR 0005 and AC3-A's record; and AM21-33 to AM21-47.
- **In part:** `sessions.ts`, `member.ts`, `show-me.ts` and `account.ts` in the app; the tests of the two stores; `pages.py` and `route_reads.py`.
- **Run, on a copy of the commit:** C1's list in my own form, with tables of probes on the code head and on the copy; all 2,647 unit tests of the app, of which one fails, the one that states R1's old rule, and one more needed the new value in its empty state; types, and the linter on the changed files; the 15 pairs; GAPP-PF02's count; and the search for secrets on a copy of `main` that holds this report.
- **On GitHub:** pull request 84 is an open draft at `3dc68ca7`, and its run 53326757547 passed, sixteen of sixteen jobs.
- **Limits.** My probes ran on the tests' stand-in, and not on a server. My copy is no code for C1: its session writes its own. I did not see the code of your trial. I did not recount how many files the brief's search names for AC3-B.
- **Not run:** the rendered suite, the journey, and any suite of the API, the proofs or the contracts.

Status: complete
