# DM-132: a set that the member chose, and that comes to match their answers

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 26 December 2026, for App Manager 18. Nathan carries it.
- **Read at:** `49c03608d9d64deb31ab2ee7203fafb8ac5948b6` of `claude/practical-maxwell-nw906f`. The code head is `24a3f9b5ed576e202d1497cf8fa00401e9e73721`.
- **Question 1: the second way.** The server remembers whose set it is. That is one small correction to SV2-S, before its review.
- **The reason:** a page that Nathan approved on 26 December already tells members which of the two ways holds, and it is the second.
- **Nothing here waits for Nathan.** This is not the pre-merge read.

## The answers

| Question | Answer |
|---|---|
| 1, does such a set go with the answers | **No, it stays the member's** (BS1), by a mark (BS2) |
| 1, does the first way keep the rule or bend it | **It bends it.** With the second way, PF01's sentence and the carried-items file's stand as they are |
| 2, no constraint on `starting_answer` | **Right** (BS4) |
| 2, a pick limit of 1, carried to P07 | **Right,** with one line in the configuration guide until then (BS4) |
| 3, PF02's places | **Right,** AM18-13's too (BS5) |
| 3, the page that takes back the onboarding consent | **Yes, in AC2-C** (BS6) |
| 3, area names | **Yes, in the app alone.** The search has to leave the ending out too (BS7) |

## 1. Whose set it is

**BS1. A set of the member's own stays, also when a later answer makes the two the same.** Three reasons.

**The page says so.** It is the page on which a member changes what they look for. The line under its title says which of the two ways holds (glow-docs `fa14795`, copy drafts 1.3, section 9, point 7). Nathan approved its wording on 26 December 2026 (BD-24). The brand read your D2 that way too (its notes on AC2's drawings, section 5, point 9). Built the first way, that line is untrue for these members.

**More can be lost than your story shows.** I ran two more on `24a3f9b`, offline. Each starts with somebody who signs up for romance:

| What they do | Whom they then see, as built | With a mark |
|---|---|---|
| Yours: they choose to see friendship too, add friendship to their answers, and drop romance from them | friendship | romance, friendship |
| The same, but they drop friendship again | romance. **What they had added by hand is gone** | romance, friendship |
| They add friendship to their answers, and choose to see friendship alone. They drop romance from their answers. Later they look for romance again | romance, friendship. **Whoever looks for romance sees them again** | friendship |

The third matters most. The set works both ways, so it is also how a member decides who sees them.

**The page has nothing more to explain.** Its line is the same for everybody, and each member knows whether they set it themselves. The priorities work by a record already: two members can hold the same ten, and only one's follow the answer.

**The fault is in my words.** In DM-131 I wrote that nothing can tell a chosen set from Glow's (BR4). That was so only because the brief kept no mark.

**What the second way costs a member:** when their answer moves on, a set of their own does not. So they can see few people until they change it. The pages of people show what the server goes by (the brand's PP-8), and a member changes it there.

## 2. The correction

**BS2. One mark on the preferences row: whether the "looking for" set goes with the answers.** I call it `looking_for_follows`, the name that the contract has for it.

| What happens | The mark says |
|---|---|
| Glow writes the set, at the first answer or a later one | yes |
| The member saves another set, and it is exactly their answers, in any order | yes |
| The member saves any other set, everyone included | no |
| The member saves something else and sends this set back as it is, in any order | as before |
| An answer changes while the set is the member's own | no, also once the two are the same |
| The sensitive-fields consent is taken back | as before |

- **Your reading of the code was right:** one column, in 0019 itself, since no database that lasts has it yet; `_start_preferences` and `set_preferences`; and the read, which then compares nothing.
- **Two places to be careful.** `set_preferences` compares with the set held before it writes the new one. And both saves name the columns that they write, so a mark left out there is lost. Only one test in memory looks at those names, and only for an answer's save. The database cases notice both.
- **What it took on my copy:** 21 lines added and 16 taken out, in four files, before docstrings. No new migration, and no change in the contract's shape.
- **Tests that move:** five of the API's 1,123 offline tests, none of the proof's 528 and none of the contract's 66. One pins 0019, one holds line numbers, and three use a row in memory that lacks the column. Of the database cases, by reading, every one still holds. One helper there compares, and takes the row's mark instead (`_facts`, in `starting_cases.py`).
- **New cases,** offline and on the database: each row of the table above; the three stories of BS1; and a set saved before the first answer, and the same as it.

**BS3. What stays, and what it leaves.**

- D4 goes by the values alone, whoever chose the set. `show_me_saved` stays, and so does every member of the contract.
- **A member whose own set has come to match cannot join the two by saving the same set again,** since that changes nothing. They save another one first. No page needs more before AC3, whose brief already weighs one command for both.

## 3. The two points from the build

**BS4.**

- **No constraint on `starting_answer`: right.** The table can see neither a setting nor ten rows. One function sets both, under the account row's lock. The new mark is of the same kind, and needs none either.
- **The pick limit goes to P07, beside B1.** Until P07's console exists, whoever publishes a list reads the configuration guide. It warns of the one fault and not of the other, so it gains a line.

## 4. The records

**BS5.** AM18-08 to AM18-12 are in their right places, and the three counts that moved are right. So are AM18-13's place and OD-117's reading, which you hold for the next consultation. One thing is missing: AM18-10 and AM18-13 reached Nathan, and by the log's own rule each then needs a section of its own.

## 5. For AC2

**BS6. Taking back the onboarding consent: yes, a page more, in AC2-C.** The brand has drawn the sheet that takes back the other consent, with its states (interface standard, section 12.3; the notes on AC2's drawings, point 8). The same sheet serves here. So the request is for its words, and for the place that opens it. The words say what the server does: the profile stops being shown; conversations stay readable, and nobody can send a new message in them; nothing is deleted; and agreeing again brings the profile back by itself, if nothing else is missing.

**BS7. Area names: yes, in the app alone.** I counted too: 925 names, 387 and 538, all different without the ending. **The search has to look at the name without the ending as well.** Otherwise "mic", typed for Michigan, fits 539 of the 925, because of "Micro".

**BS8. Two points for revision 3,** both from this mark:

- **The save of step 4 carries all four sets.** An app that fills the other three with "everyone" makes that the member's own choice, and undoes whom they start with. It sends them back as the server holds them.
- **The preferences page,** once it is drawn, says that whoever picks exactly what they look for themselves has the two go together from then on.

## 6. The terms

**BS9.**

1. Section 7's words go in with your next commit. The brief's status, its revision number and its Sessions line are yours, and so are the record's lines on this question.
2. The correction is one session's, with BS2 and section 8. Whether it is the one that built SV2-S is yours to choose.
3. After its run passes and you have verified it, the exact-head review reads the new head, once. Its prompt gains one question: does the mark say yes when, and only when, BS2's table says so?
4. Applied as given, neither the words nor the correction needs a further read before the review. **Come back first** if the session wants the mark to mean anything else.
5. At the pre-merge read I look at the mark first, and then at BR8's list.

## 7. The words, for your next commit

Each old passage occurs once in its file at `49c03608`, and none of these files has changed since. The pairs can go in in this order.

### SV2-S's brief, `docs/planning/sv2-s-sign-up-answers.md`

**BS2, D2, when the set follows:**

> ```
>   - the set follows while it holds exactly the answers held until now, in any order, which is how Glow set it. One that the member chose themselves and that holds the same is followed too, since it says the same thing;
> ```
> ```
>   - the set follows while it goes with the answers, which a mark of its own says (D3). It does from Glow's own write, or from the save in which the member made it exactly their answers, until they save another one. **A set of their own stays as they chose it,** also once a later answer makes the two the same (DM-132);
> ```

**BS2, D3, the columns:**

> ```
> Two columns on the preferences row, and one read:
> ```
> ```
> Three columns on the preferences row, and one read:
> ```

**BS2, D3, the new one:**

> ```
> - **Whose starting points the priorities are:** the main answer's ID, or none.
> ```
> ```
> - **Whether the "looking for" set goes with the answers.** Glow's write says yes. A "show me" save that changes this set says yes where the new one holds exactly the member's answers, in any order, and no otherwise. One that sends the set back as it is, in any order, leaves the mark as it was. So a save about gender alone never changes whose the set is.
> - **Whose starting points the priorities are:** the main answer's ID, or none.
> ```

**BS2, D3, the read:**

> ```
> whether the "looking for" set still follows the answers; and the answer whose starting points
> ```
> ```
> whether the "looking for" set goes with the answers, by its mark; and the answer whose starting points
> ```

**BS2, D3, the consent:**

> ```
> - **Withdrawing the sensitive-fields consent** changes neither.
> ```
> ```
> - **Withdrawing the sensitive-fields consent** changes none of the three.
> ```

**BS2, D3, why not a mark for each set:**

> ```
> One is enough: only "looking for" follows anything, and whether it still does can be told by comparing. A mark for each would have to be in the command too,
> ```
> ```
> One says that the four were saved, and "looking for" alone has a second, since no other set follows anything. Comparing cannot take its place: a set that the member chose can come to hold the same as their answers (DM-132). A mark for each would have to be in the command too,
> ```

**BS3, D4:**

> ```
> in any order, is always taken. Every other set is checked as now.
> ```
> ```
> in any order, is always taken, whoever chose it. Every other set is checked as now.
> ```

**BS2, the table of carried points:**

> ```
> | Which is which | D3, with one mark in place of four |
> ```
> ```
> | Which is which | D3, with one mark for the four and one for "looking for" alone |
> ```

**BS2, D6:**

> ```
> - **0019,** the two columns.
> ```
> ```
> - **0019,** the three columns.
> ```

**BS2, P08's export:**

> ```
> P08's export has the two columns.
> ```
> ```
> P08's export has the three columns.
> ```

**BS2, check 3:**

> ```
> After they saved other priorities, or cleared them, only the set does.
> ```
> ```
> After they saved other priorities, or cleared them, only the set does. **A set of their own, wider or narrower than their answers, stays as they chose it:** when a later answer makes the two the same, when the answer then changes again, and after a save about another field. Once they save exactly their answers as the set, it goes with them again.
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BS2, for P08:**

> ```
> and so do the two columns that SV2-S adds there (its brief, D3).
> ```
> ```
> and so do the three columns that SV2-S adds there (its brief, D3).
> ```

**BS7, area names, for AC2:**

> ```
> Proposed: the app leaves the ending out wherever a member reads a name, in the search, on their own page and on AC3's cards. The data, the IDs and the file that a test compares stay as they are.
> ```
> ```
> **So the app leaves the ending out** wherever a member reads a name, in the search, on their own page and on AC3's cards (DM-132). The data, the IDs and the file that a test compares stay as they are. **The search looks at the name as it is shown too.** With the ending in it, "mic", typed for Michigan, fits 539 of the 925, and "are" fits all. The state stays in every name: 54 place names stand in more than one state.
> ```

**BS6 and BS8, for AC2's revision 3:**

> ```
> AC2-C needs the page, and the brand draws it first;
> ```
> ```
> AC2-C needs the page, and the brand draws it first. It says what the server does (DM-132): the profile stops being shown; conversations stay readable, and nobody can send a new message in them; nothing that Glow holds is deleted; and once the member agrees again, the profile shows by itself if nothing else is missing (a paused one stays paused);
>     - **the save of step 4 carries all four "show me" sets.** The app sends back, as the server holds them, the three that the step does not ask about. "Looking for" above all: sent as everyone, it would be a choice of the member's own, and undo what their answer started. AC2-A's run reads `looking_for_follows` after that step, and it is still true;
>     - **the preferences page, once it is drawn,** says that whoever picks exactly what they look for themselves has the two go together from then on (SV2-S, D3);
> ```

**BS2, for AC3, adding a kind:**

> ```
> The "show me" set follows by itself while it is as Glow set it (SV2-S, D2); otherwise the page adds the kind there too.
> ```
> ```
> The "show me" set follows by itself while it goes with the answers, and otherwise the page adds the kind there too. `OwnStartingPoint` says which (`looking_for_follows`; SV2-S, D3). The page never tells it by comparing the two lists, since a set of the member's own can hold the same and stays.
> ```

**BS3, for AC3, one command:**

> ```
> or asks for one command that does both.
> ```
> ```
> or asks for one command that does both. Such a command could also have a set of the member's own go with their answers again. Until then only a save that changes the set to exactly those answers does.
> ```

### The configuration guide, `docs/operations/configuration.md`

**BS4, the pick limit:**

> ```
>   limit refuses that yet.
> ```
> ```
>   limit refuses that yet. **And give that list no pick limit of 1:** no finer and no second answer
>   could then be saved, and no fixed limit refuses that either.
> ```

## 8. The words that go in with the code

For the correction's session, in its own commit. `npm run generate` then writes the app's files.

### The production contracts, F04, `docs/architecture/production-contracts.md`

**BS2, the rule:**

> ```
> the set while it holds exactly the answers held until then, in any order, and the priorities while they still are as Glow set them
> ```
> ```
> the set while it goes with the answers, from Glow's own write or from a save that makes it exactly them, in any order, until the member saves another one; and the priorities while they still are as Glow set them
> ```

**BS2, what is never overwritten:**

> ```
> What a member made their own is never overwritten, a clearing included, and a new version of the setting moves nobody's.
> ```
> ```
> What a member made their own is never overwritten: not a clearing, and not a set that a later answer comes to match (DM-132). A new version of the setting moves nobody's.
> ```

**BS2, the read:**

> ```
> `looking_for_follows`, whether that set still holds just their answers, false before the first;
> ```
> ```
> `looking_for_follows`, whether that set goes with their answers, false before the first, and false too for a set of their own that only holds the same;
> ```

### The data model, `docs/architecture/data-model.md`

**BS2, the column:**

> ```
> everyone included (one mark for the four), and `starting_answer`,
> ```
> ```
> everyone included (one mark for the four); `looking_for_follows`, whether their "looking for" set goes with their own answers; and `starting_answer`,
> ```

**BS2, when the set moves:**

> ```
> and a later one again while it holds just the answers held until then (SV2-S's D2).
> ```
> ```
> and a later one again while the set goes with the answers (`looking_for_follows`; SV2-S's D2).
> ```

### The contract's README, `packages/contracts/README.md`

**BS2, `OwnStartingPoint`:**

> ```
> whether the "looking for" set still holds just their
>   answers;
> ```
> ```
> whether the "looking for" set goes with their own
>   answers;
> ```

### The contract, `packages/contracts/production/gapp-api-v1.schema.json`

**BS2, `OwnStartingPoint`'s description:**

> ```
> looking_for_follows says whether the \"looking for\" set holds exactly their answers, and so goes with them when they change; it is false while there is no answer.
> ```
> ```
> looking_for_follows says whether the \"looking for\" set goes with their answers when they change: from Glow's own write, or from a save that made it exactly them, until they save another one. A set of their own can hold the same and stay, so a client goes by this and never compares. It is false while there is no answer.
> ```

## 9. Notion

Read by ID, and right for `83d1a873`: Implementation Control's status and next steps of today, and its lines on the branches, the mistakes log and the canon; the Dev Manager page's rows for DM-131 and DM-132; the rows of SV2-S, AC2 and AC3; and the register's copy, 117 rows of 117. Of the two long pages I read the lines that name this work, and not the rest.

## 10. What I read and ran

- **The consultation, SV2-S's record and the brief,** whole. The held review prompt, by its lines on this question.
- **The code at `24a3f9b`:** the writers and the read in `glow_profiles/operations.py`; `contract.py`; `recompute.py`; `profile_fields.py`; the models and 0019; the two-way rule in `glow_discovery/predicates.py`; and the consent's writer in `glow_chat/contact.py`.
- **The tests:** `test_sign_up_offline.py`, and each case in `starting_cases.py` that reads whose set it is.
- **The brand's approved pages** (glow-docs `fa14795`): the interface standard 0.4, sections 4, 5.5, 9 and 12; decisions BD-14 to BD-25; and the copy drafts 1.3, section 9.
- **The change of the canon, the workflow and the guides** between `5d9cd377` and `49c03608`.
- **Run on two copies,** in a clean environment. The unchanged one passes: the API's 1,123 offline tests, the proof's 528 and the contract's 66. On the other I tried the second way, with section 8's words in the contract. Its lint, format and type check pass, the tests that move are BS2's, and in Node the contract's 1,177 tests and the app's 853 pass. The stories of BS1 ran on both.
- **Not run:** the database suites, since I may not start a database.
- **The manager branch moved to `83d1a873` while I read** (OD-117, AM18-13). Nothing that this report rests on changed.

Status: complete
