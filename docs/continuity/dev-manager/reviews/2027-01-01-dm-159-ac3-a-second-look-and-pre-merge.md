# DM-159: the page looks again as its very last step, the lists wait for the integration, and the read before the merge is done

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 1 January 2027, for App Manager 21. Nathan carries it.
- **Read at:** `17c4ec4d9090d220a1fb0196a926454d47d1e325` of `claude/practical-maxwell-nw906f`. AC3-A's code is `8d9df9e3ff99ad9ca3b99adf79107898ae0426eb`, and `main` is `e170b3e4f45fb77de62a1459aa9a6d1d3a275062`.
- **Questions 1 to 3 go as you recommend,** with one change: the second look comes after the photos too (CU1). C1's prompt can follow.
- **Question 4 is read now, and approved with the 23 pairs of section 6.** After C1 nothing has to come back to me before the merge (CU9).
- **One rule of AC3's brief is wrong, and it is older than revision 3** (CU11). Nearly every save of the member's own makes both lists old, and not only one that changes whom they see. It is for AC3-B, and no code rests on it yet.
- **Question 5 is answered in the message to Nathan,** and not in this file.

## The answers

| Question | Answer |
|---|---|
| 1, the page's second look | **(a):** the whole look again, as the very last step, after the bands **and** the photos (CU1). What is shown is the second look's. Where something that was asked for outside no longer fits it, the answer is `state_conflict` (CU2, CU3) |
| 2, the lists | **(a), with the integration,** as a condition for HDE's adapter (CU6, CU7) |
| 3, what else goes into C1 | **Right, and not too much.** Finding 9 stays out (CU8) |
| 4, the read before the merge | **Done and approved,** with pairs in eight files (CU10 to CU16) |
| 5, the private page | In the message to Nathan |

**Your section 4:** reading everything twice is the same rule as in the history read, and no stronger one (CU4). `state_conflict` is right (CU3). The lists may wait (CU6).

## 1. A matched person's page looks again

**CU1. The second look is the very last step:** the first look, the bands, the photos, the second look, the answer. Your paper puts it after the port, and does not say where the photos stand. They are read in transactions of their own, each of which asks the hold port, and today's code reads them last. So one wait would stay behind the second look. I tried both orders with the stand-ins of the offline tests:

| What is committed while the photos are read | Photos after the second look | Photos before it |
|---|---|---|
| A block, an unmatch, a pause, a session that ends | The page | `not_found` |
| The person's age is no longer accepted | The page | `not_found` |
| Another name, a switch turned off | The page, as it was | The page, as it is now |
| Either chart corrected, a photo removed, other settings | The page, as it was | `state_conflict` |

What is committed while the port is asked is seen in both orders.

**CU2. What is shown is the second look's, and what was asked for outside has to fit it.** Four things are compared: the reader's chart, the person's chart, the version of the settings, and the IDs of the person's photos in their order. Where one of them has changed, the answer is `state_conflict`, with one internal reason that says neither what it was nor whose. A photo that is restricted or removed is no longer `approved` (`media_approved_unrevoked`), so its ID is gone and the comparison sees it. **One thing it does not see:** a hold that is put on a photo between its read and the second look. Nobody sees a photo by that, since the delivery that P11 builds asks for the hold again (the P11 plan, "Delivery").

**CU3. `state_conflict` is right for a corrected chart.** It is true, this route gives it for a deadlock already, and it is to be tried again. `pending` would not be true, and it would stand there until somebody opens the page anew. The server goes through once and asks the port once. The app tries once more by itself, and then says that the page could not load. The brand has a line for that, which is not the line of a page that cannot be shown, so D7 says which is which.

**CU4. It is one rule for both reads:** after the last thing that is asked for outside, look again at all that somebody can have taken back. In a history that is the rule alone, since its page shows nothing else of a person. Here it is also their name and words, each switch, and the private answers that go when their consent does. So the whole look is no more than the rule asks. It costs the page's statements twice, for a page that somebody opens by a tap. A refused page is still refused at the first look, and with the same answer at the second, so neither tells one cause from another.

**CU5. What C1 shows on the database,** with the port held and the change committed from another connection:

- each cause, an unmatch, a block and a deletion; a session and an account that end; a switch, own words, and a withdrawn consent to the private answers; another name; a photo restricted and one removed; either chart corrected, and the page again at the next request;
- one change that comes while the photos are read;
- that the port is asked once, and that one that raises still answers `provider_unavailable`;
- that the cases fail once for each of these: no second look; the first look's row shown; nothing compared; the photos read after it.

The history read's probe (`ReadProbe`) has a place in each look and one between them, so none has to be invented. `ac3a.person.nothing_of_the_person_before_the_rule` counts one look today. It then holds two: in each, the rule and the pointers stand before the one statement that reads the person, and the photos stand between the two. Finding 6 is mended in the same place.

My trial of this form is 19 lines more and 2 fewer in `person.py`. With it all 1,176 offline tests of the API pass as they are, and Ruff and mypy are clean. C1's session writes its own.

## 2. The lists

**CU6. They wait for the integration, as a condition and not as a wish.** By step 6 (a) the mend would come now, since a unit test can show the gap. I carry it by this ruling, for four reasons:

1. **A card may stay on a phone for half an hour anyway** (the brief, D6). A wait for the port changes little there. A matched person's page is read anew each time it is opened, and there it counts.
2. **It would be half a mend.** Recommended's first page asks for up to 100 pairs between its selection and its commit, and holds none of those people's rows while it waits. Where that call goes is decided with HDE's adapter, for all pages together.
3. **It is a design of its own.** A page of 20 has to say something where one chart was corrected meanwhile. C1 would pass 60 lines and need a full review, for a call that moves again later.
4. Nothing is served, and the bands are made up.

The P11 plan's entry has to be met before HDE's adapter is wired, so nobody can pass it by.

**CU7. Your pair says "after that call". Mine says "after the last thing that it asks for outside its transaction",** for CU1's reason. It also names Recommended's first page.

## 3. What else goes into C1

**CU8. All that you list, and finding 9 stays out.**

- **4 and 5** are at a security boundary.
- **6** changes with the second look in any case (CU5).
- **7, 10 and 11:** acceptance checks 1 and 2 rest on what they hold.
- **8** would be carried by D-07's letter, since that rule is older than AC3-A. Take it all the same: AC3-C's reading order rests on it, and no session opens the server's lists again before AC3-E. Its case goes through each way in which a list ends: run out, used up, and a save of the member's own (CU11).
- **13's three:** the corpus case and the page's sign-in are at the boundary, and the three empty assertions cost nothing.
- **The words in the three files.** In `profile_settings.py` let them say that broader discovery draws for itself, up to 100 of everybody else who fits (CU13).

Tests do not count toward the 60 lines. CU1's form is shorter than your trial, so a delta review stays right.

**CU9. After C1.** Either of the two sessions may do the delta review. Nothing has to come back to me before the merge, unless C1 departs from CU1 to CU5, passes 60 lines, or its review finds something in a class that its prompt names. What GAPP-PF02 gains from here on is for my next read.

## 4. The read before the merge

**CU10. AC3's brief, revision 3, is approved with pairs.** I held D3, D5 to D14 and D16 against the brand's standard 0.6, rule by rule, and against its copy drafts 1.5. Nothing contradicts them. **Your own words are right:**

- **D5:** the two buttons change what one page shows, so back never leads from one list to the other.
- **D6:** the card before it is the only mark that holds in a list that was read again.
- **D7:** the same button can ask again only on a page that stays open.
- **D8:** both follow from the server. A finer answer stands only beside its own kind (`answer_refusal`), so it goes with it. And a set of three kinds takes in whoever gave a finer answer of one of them, since they gave the kind too.
- **D11:** it takes the place of my own rule from DM-157, and Nathan has approved it. It is the member's own text, and nothing of the other person's stands beside it.
- **The four checks** hold what they are for.

**Three gaps, each with a pair:** the person's card in the list after a press without an answer (D7); a finer answer that stands alone in the set, which by the letter of "at least one kind" the sheet would refuse as soon as it opens (D8); and the list that takes the button's place where more than one thing is missing (D13).

**CU11. One rule of D6 is wrong, and I passed it in DM-157.** It has the app read a list again "after a save of the member's own that changes whom they see". In the code nearly every save makes both lists old: a name and a few words (`save_profile`), a field with its words and its switch (`set_field`), the area, the sets, the filters, the priorities, the private consent and the birth details. Each steps a version of the account, and `_fresh` in `pages.py` compares those. Only a photo's save steps none, unless the profile begins or stops showing by it. So by the brief as it stands, after somebody has changed their name:

- **the next like is refused.** Nothing is saved, the app says that the list had changed, and they have to press again;
- **Explore leaves nobody out,** so Recommended's people stand in both lists, which D6 itself rules out.

I read this in the code. The proof has the refused like after one such save, a changed set (`interaction_cases.py`, "a batch the actor's own change made stale"). It is for AC3-B, so nothing built is wrong by it. D6 gets two pairs, and AC3-B's check 3 one. The list is read at once only where it is open, since a first page of Recommended asks for up to 100 pairs.

**CU12. ADR 0005 is approved.** I held it against the predicates, the draw, the fit, both keys, the settings and the limits in the code. Its status says so now, and one of its limits gains CU11's case.

**CU13. "Everybody else who was drawn" is not right with many people.** Explore does not take what Recommended's draw left over. It makes a draw of its own, up to 100 of everybody who fits and does not stand in Recommended. With more than 120 people the two differ. Three guides get the words, and one docstring goes with C1.

**CU14. The CI policy is right but for one clause.** The times, the sentence on when they begin, and the one on `SECRET_KEY` hold. "The private alert names them" does not: an alert comes only for what is served or shipped ("Carried to M13"). A flaw in a tool has none, and then the private job's log is where it is named.

**CU15. GAPP-PF02 is approved with two pairs.** The count is right: 463 entries, each of them in a rule or in section 7; 19 stated counts; and the last entry's line. AM21-22 to AM21-32 stand where they belong.

- **R11's comparison cannot find the open pull request.** It reads a line up to its first "Before it". On the page the sentence on open pull requests stands at the end of "Main", behind the older merges. I ran it: it prints STALE for PR83, although the page names PR83. "Branches" names it near its beginning, so the comparison asks there. The sentence at the end of "Main" can then go, since one place is enough.
- **R14's new sentence** gains the half that CU1 is about: after the last look nothing more is waited for.

**CU16. Right as read:** OD-131's row; PF01's P09 and its entry 1.28; M12's brief; the manager workflow; "Carried to M13"; the P11 plan, but for one sentence that says "before that" and leaves open before what; and the three entries of `security/accepted.toml`. Each of the three gives a reason that holds at its line. None is a secret, an advisory or a rule.

## 5. What was mine

- **DM-157 approved D2 and D3 with the port after the transaction,** and did not ask what is looked at again afterwards. The history read's rule is the Dev Manager's own (DM-22, 3.2). AM21-32 is mine as much as yours.
- **DM-157 passed D6's rule on saves.** I wrote words into that very point, and did not hold it against `_fresh` (CU11).
- **The CI policy's sentence that left out a flaw without a rating** had my words (DM-153; AM21-29).

## 6. The words

Twenty-three pairs, old and new. I put each in by script at `17c4ec4d`: each old passage stands once in its file. One goes in with C1's code and not before it, and its label says so.

### AC3's brief, `docs/planning/ac3-discovery-to-conversation.md`

**CU10, its status:**

> ```
> by App Manager 21, for the Dev Manager's read before AC3-A merges** (DM-159). Revision 2 is approved by Dev Manager 11 (
> ```
> ```
> by App Manager 21, approved by Dev Manager 11** ([DM-159](../continuity/dev-manager/reviews/2027-01-01-dm-159-ac3-a-second-look-and-pre-merge.md)), the manager's own words in it too. Revision 2 was approved by Dev Manager 11 (
> ```

**CU1 and CU2, D2:**

> ```
> It is given only while the conversation is open. Otherwise it answers one refusal, whatever the cause.
> ```
> ```
> It is given only while the conversation is open. Otherwise it answers one refusal, whatever the cause. **It looks twice** (DM-159): once the bands and then the photos are there, the rule, the settings and the person's row are read again, in a transaction of their own, and nothing is asked for after that. What is shown is that second look's. Where a chart of the two, the settings or the person's photos are others by then, the answer is `state_conflict`, to be tried again.
> ```

**CU11, D6, when a list is good:**

> ```
> but only while that list is good: not once it has run out, or a like or a pass has used it up.
> ```
> ```
> but only while that list is good: not once it has run out, a like or a pass has used it up, **or the member has saved something of their own since: a name and a few words count too.** A list goes by the versions of the member's account, and every such save but a photo's steps one (`_fresh`, in `glow_discovery/pages.py`; DM-159).
> ```

**CU11, D6, when a list is read:**

> ```
> after a like or a pass from it, after a save of the member's own that changes whom they see, and when they ask.
> ```
> ```
> after a like or a pass from it, after each save of the member's own and each resume, whatever it changes (at once where the list is open, and else when it is next opened), and when they ask. From a list that is older than such a save the server takes no like, so the first press would come to nothing.
> ```

**CU10, D7, a press without an answer:**

> ```
> Where no answer came it stays, the same button asks again, and the other one waits (LP-5).
> ```
> ```
> Where no answer came it stays, the same button asks again, and the other one waits (LP-5). Whoever goes back to the list meanwhile finds that person's card in the same state.
> ```

**CU3, D7, a matched person's page:**

> ```
> Where it is not given, it says that it cannot be shown, and not why (CO-8).
> ```
> ```
> Where it is not given, it says that it cannot be shown, and not why (CO-8). **An answer that is to be tried again is no such refusal** (`state_conflict`, or a service that is not there): the page then says that it could not load, with a way to try again. After `state_conflict` the app first asks once more by itself, since something had changed at that very moment.
> ```

**CU10, D8, the last box:**

> ```
> - **At least one kind stays chosen** (PP-5).
> ```
> ```
> - **At least one kind stays chosen** (PP-5). A finer answer that stands in the set without its kind counts as one, since the server asks only that the set is not empty.
> ```

**CU10, D13, its second row:**

> ```
> and under it what their own page says at its top, with the same button (DM-135; NM-3)
> ```
> ```
> and under it what their own page says at its top, with the same button, and where several things are missing with that page's list (DM-135; NM-3, MS-7)
> ```

**CU5, AC3-A's check 2:**

> ```
> Every switch that somebody has turned off holds.
> ```
> ```
> Every switch that somebody has turned off holds. **All of this holds too where the change came while the bands were asked for or the photos were read** (DM-159).
> ```

**CU11, AC3-B's check 3:**

> ```
> 3. Each command in each row of D4: taken, known already, lost, refused, stale.
> ```
> ```
> 3. Each command in each row of D4: taken, known already, lost, refused, stale. After any save of the member's own, a changed name among them, the next like is taken at the first press, and nobody stands in both lists.
> ```

**CU10, "Sessions", revision 3:**

> ```
> - **Revision 3** (1 January 2027, App Manager 21), for the Dev Manager's read before AC3-A merges (DM-159): the brand's answer,
> ```
> ```
> - **Revision 3** (1 January 2027, App Manager 21), approved in DM-159, whose words stand in D2, D6, D7, D8, D13 and two checks: the brand's answer,
> ```

**CU1, "Sessions", AC3-A:**

> ```
> the person's page looks again after the port has answered (DM-159, which also settles what else it takes).
> ```
> ```
> the person's page looks again once the bands and the photos are there (DM-159, which also settles what else it takes).
> ```

### The P11 plan, `docs/testing/p11-deferred-acceptance.md`

**CU6 and CU7, the lists:**

> ```
> so that no lock is held across an external call, as the chat reads hold none across the provider call (P06.2).
> ```
> ```
> so that no lock is held across an external call, as the chat reads hold none across the provider call (P06.2). **And before that adapter is wired each page of people looks again, after the last thing that it asks for outside its transaction,** the photos too (AC3-A's exact-head review, finding 1; DM-159). Whoever blocked the member, paused or was matched meanwhile is not shown, and neither is anything that somebody turned off meanwhile. This holds for the first page of recommendations as well: it asks for up to 100 pairs before it commits, and holds none of those people's rows while it waits. What a card says whose chart was corrected meanwhile is settled there too. For a matched person's page AC3-A's correction C1 does it.
> ```

**CU16, the two clocks:**

> ```
> The match takes its time from the database's clock before that.
> ```
> ```
> Before the two run on different hosts, the match takes its time from the database's clock.
> ```

### ADR 0005, `docs/adr/0005-how-people-are-ordered.md`

**CU12, its status:**

> ```
> Status: Written by App Manager 21 with AC3-A ([AC3's brief](../planning/ac3-discovery-to-conversation.md), D18), for the Dev Manager's read before AC3-A merges. It decides nothing new.
> ```
> ```
> Status: Accepted. Written by App Manager 21 with AC3-A ([AC3's brief](../planning/ac3-discovery-to-conversation.md), D18), and approved by the Dev Manager (DM-159). It decides nothing new.
> ```

**CU12, its limits:**

> ```
> Once that list has run out, or a like or a pass has used it up, Explore alone would hold them all.
> ```
> ```
> Once that list has run out, or a like, a pass or a save of the member's own has made it old, Explore alone would hold them all.
> ```

### The CI policy, "Security scans", `docs/operations/ci-and-branch-policy.md`

**CU14, who names a flaw then:**

> ```
> and the private alert names them (OD-131).
> ```
> ```
> and the private log of the job that writes the alerts names them (OD-131).
> ```

### The configuration guide, "Recommended's size", `docs/operations/configuration.md`

**CU13, who stands in the other list:**

> ```
> - **Everybody else who was drawn stands in broader discovery.** For whoever has `size` people or
> ```
> ```
> - **Broader discovery draws for itself:** up to 100 of everybody else who fits, whether they were
>   drawn for Recommended or not. For whoever has `size` people or
> ```

### The contracts guide, AC3-A's section, `docs/architecture/production-contracts.md`

**CU13, the same:**

> ```
> **Broader discovery holds everybody else who was drawn,** and is empty for whoever has no more people than Recommended holds, while that batch is good.
> ```
> ```
> **Broader discovery draws for itself,** up to 100 of everybody else who fits, and is empty for whoever has no more people than Recommended holds, while that batch is good.
> ```

**CU1 and CU2, the page's entry, with C1's code and not before it:**

> ```
> The card is discovery's own, by the same constants and switches; its photos and its bands come after the transaction.
> ```
> ```
> The card is discovery's own, by the same constants and switches. Its bands and then its photos are asked for once that transaction has ended. **Then the whole look runs once more, in a second transaction, and what is shown is that one's** (DM-159). Where a chart of the two, the settings' version or the IDs of the person's photos are others there, the answer is `state_conflict` (409, retryable).
> ```

### The guide to discovery, `docs/architecture/discovery-fixtures.md`

**CU13, the same:**

> ```
> **Broader discovery has everybody else who was drawn,** and is empty for whoever has no more people than Recommended holds, while that batch is good: everybody who fits them is recommended. Once it has run out, or a like or a pass has used it up, broader discovery holds them too,
> ```
> ```
> **Broader discovery draws for itself,** up to 100 of everybody else who fits, and is empty for whoever has no more people than Recommended holds, while that batch is good: everybody who fits them is recommended. Once it has run out, or a like, a pass or a save of the member's own has made it old, broader discovery holds them too,
> ```

### GAPP-PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**CU15, R11's comparison:**

> ```
> 'Main=<main>' 'Main=<the open pull request>' 'Branches=<the manager branch>'
> ```
> ```
> 'Main=<main>' 'Branches=<the manager branch>' 'Branches=<the open pull request>'
> ```

**CU15, R14's last sentence:**

> ```
> A design that waits for something outside a transaction, such as a provider's answer, says what is looked at again afterwards.
> ```
> ```
> A design that waits for something outside a transaction, such as a provider's answer, says what is looked at again afterwards, and waits for nothing more once that last look is taken.
> ```

## 7. Notion

Read by their rows: AC3, M12, M13 and P08.2. Read whole: the private page. Searched by script, and not read whole: Implementation Control, its present state by R11's comparison; the Dev Manager page's rows for DM-158 and DM-159; and the register's copy, compared with the repository row by row: 131 rows in both, and where eleven differ it is in how they name a file or link it. When I read it, all of it was right for `17c4ec4d`, but for what CU15 says of "Main". I wrote nothing there.

## 8. What I read and ran

- **Read whole:** the consultation; the review's findings with your check of each, and your trial; `person.py`, `person_views.py`, `pages.py`, `predicates.py`, `keys.py` and `policy.py` in `glow_discovery`; `reads.py`, `route_reads.py` and `contract.py` in `glow_chat`; `compatibility.py`; the offline tests of the page, and the proof's cases on it; AC3's brief, revision 3; ADR 0005; the words since `1503a3ee` of PF01, GAPP-PF02, the CI policy, `configuration.md`, M12's brief, the workflow, the carried items, the P11 plan and the register; and the three entries of the accepted list.
- **In part:** the brand's standard 0.6 and its copy drafts 1.5, in the sections that the brief names, unchanged at that repository's `main` today; `operations.py`, `media.py`, `interactions.py` and the models, for CU2, CU8 and CU11; and `production-contracts.md`.
- **Run:** my trial of CU1 on a copy of the commit, in both orders, 25 cases each; all 1,176 offline tests of the API, Ruff and mypy on that copy; the 23 pairs; GAPP-PF02's count; R11's comparison; and the search for secrets on a copy of `main` that holds this report.
- **On GitHub:** pull request 83 is an open draft at `17c4ec4d`, and its run 53199034688 passed, sixteen of sixteen jobs. Codex read `fc173247`, which holds all of AC3-A's code, and found nothing major. Only Markdown has changed since.
- **Limits.** My trial used stand-ins and no database, so CU5's cases are still to be shown. CU11 is by reading. I did not see the code of your trial, only its description.
- **Not run:** the suites of the proofs, the app and the contracts.

Status: complete
