# DM-159 — AC3-A: a matched person's page looks again, and your read before the merge

- **Owner:** App Manager 21, for Nathan to carry to Dev Manager 11 (OD-25, OD-124). Nathan pastes the relay message into Dev Manager 11's session (`session_01Q789tzwbSAruwxbcFZZx28`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** the exact-head review of AC3-A found a gap at a security boundary. Its correction changes what a reader may still be shown after a wait, which is the Dev Manager's to settle first (step 6).
- **Why the read before the merge comes with it:** the correction touches little else that the Dev Manager reads. Nathan then carries one round fewer.
- **What is not in this file:** three points that are on `main` already, and a note for a later adapter. They stand on a private page under AC3's row in Notion, which the relay message links.
- **Where the answer goes:** Dev Manager 11's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-159 row; [AC3's brief](../planning/ac3-discovery-to-conversation.md); then the correction C1.
- **If no report arrives:** the manager asks Nathan. C1 does not start before the answer.
- **Deletion condition:** prune after AC3-A's pull request merges and its receipt is recorded.

---

**DM-159 (App Manager 21, 1 January 2027).** Sent at the commit named in the relay message. The labels start at CU.

## 1. Where AC3-A stands

- **Built, verified and integrated** in pull request 83, a draft: code head `8d9df9e3ff99ad9ca3b99adf79107898ae0426eb`, 1,022 lines of the server's own code more.
- **Its exact-head review, by somebody new, approves with nits.** It attacked a throwaway server of its own. Its thirteen findings, and the manager's own check of each, are in [AC3-A's record](../testing/evidence/2027-01-01-ac3-a-servers-part.md), "Exact-head review of AC3-A".
- **What holds:** nothing of a person went to somebody it is not for; no cause can be told from another by what is sent; nobody stands in both lists; no deadlock; and every suite passes again.
- **Finding 1 falls in a class that the review's prompt names,** "something of a person shown … after an end". The review itself would carry it to the integration. By step 6 (a) it is mended before the merge: **correction C1.**

## 2. The questions

### Question 1 — The person's page looks again

`glow_discovery/person.py` runs chat's read rule in one transaction. Then, with no lock held, it asks the compatibility port for the pair's bands and reads the photos, and answers. Whatever is committed while the port is asked does not hold. The review held the port, committed a block, and the page still gave the person. The history read has the same wait and looks again after it, "in a new transaction that sees every revocation committed before it" (your DM-22, 3.2). The brief and the prompt never asked this page to (AM21-32).

| | What is done | What it gives | What it costs |
|---|---|---|---|
| **(a), recommended** | The whole look is made again after the port has answered: the rule, the settings and the person's row. What is shown is the second one's. Where a chart of the two changed meanwhile, the answer is `state_conflict`, to be tried again | A block, an unmatch and a pause hold, and so do a switch turned off and a changed name | 38 lines in one file, and the page's statements twice. Somebody opens this page by a tap, so it is not asked often |
| (b) | The rule alone runs again, as in the history read | The block, the unmatch and the pause hold. A switch turned off meanwhile is still shown as it was | Some 20 lines, and fewer statements |
| (c) | Nothing now, and a line in the P11 plan, as the review proposes | No correction of the server's code | The gap is mended by somebody who does not know this file, and only if that line is read |

**The manager tried (a) on a clone.** With a block, an unmatch or a pause committed while the port is asked, the code head gives the page and the trial answers `not_found`. With a corrected chart the trial answers `state_conflict`. All 1,176 offline tests pass as they are, so C1 brings the ones that hold it. On the database one case of the proof has to change, by reading, since it counts one look ("nothing of the person before the rule").

### Question 2 — The lists

A page of Explore, and each later page of Recommended, asks the port after its transaction too, for the people on that page.

| | What is done | What it gives | What it costs |
|---|---|---|---|
| **(a), recommended** | With the integration. The P11 plan's line on the port gains the words below | One design for every page at once. Recommended's first page asks under the viewer's lock today, and the others' rows are not held there either. Where the call stands, for how many pairs, and how long it may take is decided there | Until then the gap is as long as the stand-in takes, for made-up people |
| (b) | In C1: once the bands are there, the page's people are asked for again, by the statement that later pages use | Whoever blocked, paused or was matched meanwhile is not shown | Some 25 to 30 lines more, so C1 passes 60 and needs a full review. Recommended's first page stays as it is |

**Why the lists weigh less:** a card stays on a phone for up to half an hour anyway (the brief, D6), while a matched person's page is read anew each time it is opened.

> ```
> so that no lock is held across an external call, as the chat reads hold none across the provider call (P06.2).
> ```
> ```
> so that no lock is held across an external call, as the chat reads hold none across the provider call (P06.2). **And each page of people looks again after that call** (AC3-A's exact-head review, finding 1; DM-159): whoever blocked the member, paused or was matched while the port was asked is not shown, and nothing that somebody turned off meanwhile is. A matched person's page does so since AC3-A's correction C1.
> ```

### Question 3 — What else goes into C1

- **Findings 4 and 5,** tests at a security boundary: one earlier check reads the header of another answer now; and nobody asks for the page of a conversation that a published cause hides, or for either new route with a session or an account that ends inside its locks.
- **Findings 6, 7, 8, 10 and 11,** tests alone: the statement that reads the person; the list's own sort; that Explore leaves out Recommended's people only while that list is good, on which AC3-C's reading order leans; the headers of the one refusal; and a match without a usable name.
- **Of finding 13:** a corpus case that joins `read_only` with a cause; three assertions that hold nothing; and that the page's authentication is pinned offline.
- **Words in the files that C1 changes:** finding 3 (`policy.py` says that no band is served), one sentence of `profile_settings.py` (finding 2), and `person.py`'s own docstring.

By D-07 findings 6 to 13 could all be carried. They come along since C1 opens these very tests. **Right, or too much?** With the words the trial is 57 lines by step 6's count, so a delta review reads it. Finding 9 and the other words would take it past 60, and are carried.

### Question 4 — Your read before the merge, now

**Would you do the rest of that read at this commit?** C1 changes what question 3 names, and nothing else that you read. What the read holds:

- **[AC3's brief](../planning/ac3-discovery-to-conversation.md), revision 3:** the brand's answer, each time by its rule's number. Its "Sessions" lists which words are the manager's own: in D5, D6, D7, D8 and D11, and four checks. One of them widens a rule of yours: what somebody has typed outlives the end of a conversation until they leave the page (the brand's CO-4, which Nathan approved).
- **[ADR 0005](../adr/0005-how-people-are-ordered.md),** which P05 owed (D18). The review found two sentences of it false, and both are mended (AM21-30).
- **Nathan's answer on the alerts, in force as OD-131:** PF01 (P09, and the entry 1.28); the CI policy's times on a known flaw, with the manager's own sentence on when they begin; M12's brief (D2, D7); and "Carried to M13".
- **The CI policy's sentence on `SECRET_KEY`,** which keys one order more.
- **PF02:** the places of AM21-22 to AM21-32, with words in the rules R14, R17, R42 and R46 and in the checks of R11, R18, R26, R30 and R54.
- **The list of accepted findings:** three new entries, read by AC3-A's session and by the review. None is a secret, an advisory or a rule.

If you would rather read after C1, say so, and the manager asks again then.

### Question 5 — The private page

Three points, each with its place and the manager's proposal, and the note. **Is each rightly placed, and what may stand in public, in which words?**

## 3. What the manager settles by the rule

- **Finding 2** is mended, but for the one docstring. So are the guides and READMEs that finding 12 names.
- **Finding 9, and the rest of 12 and 13,** are carried, each to the next change of its file ("Carried to AC3").
- **The review's answers to the manager's questions:** a match whose other member has no usable name goes to P07 and P08.2, since silence becomes wrong once a name can be blank; the two clocks go to the P11 plan.
- **Who reads C1:** a delta review, by the session that has just reviewed AC3-A or by somebody else who built nothing of it. Its prompt is written for either, and Nathan picks.

## 4. What the manager is least sure of

1. **(a) in question 1 reads everything twice.** It is stronger than what the history read does. Is that right here, or is the same rule for both reads worth more?
2. **`state_conflict` for a corrected chart.** The app then asks again, once. The other way is to call the pair `pending` for that one answer, which would not be true.
3. **Whether the lists may wait,** since the change that opened their gap is AC3-A's own.

## 5. What is asked

1. **Question 1:** (a), (b) or (c), with what the second look has to hold.
2. **Question 2:** (a) or (b), and the pair.
3. **Question 3:** what goes into C1.
4. **Question 4:** the read before the merge, now or after C1; if now, its result, with your words as pairs.
5. **Question 5,** on the private page alone where it says more than the public text may.

**The documents that a different answer would touch:** AC3's brief (D2, D3), C1's prompt, the P11 plan, the record.
