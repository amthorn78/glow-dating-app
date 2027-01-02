# AC3 — Discovery to conversation

- **Work ID:** AC3 (PF01 1.27, §8, "The app's real client"; the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), section 4.3, item 7).
- **Status: brief, revision 6, 2 January 2027, by App Manager 21.** **Revision 6 is DM-160's:** what the app says of a message of which it cannot tell whether Glow has it, and what a closed page holds (D4, D11); the button of a page whose card has left the list (D7); who reads the open list anew once others see the member again (D13); one line more to ask the brand for (D16); and two checks. Revision 3 was approved by Dev Manager 11 ([DM-159](../continuity/dev-manager/reviews/2027-01-01-dm-159-ac3-a-second-look-and-pre-merge.md)), the manager's own words in it too. **Revision 5** makes one sentence of D8 exact, as AC3-B's session found it in the server: which answer stays when none would be left. **Revision 4 turns no decision round.** AC3-A is done. Under "Owned paths" and "Carried entries" it adds what the manager's trial and its search for AC3-B's prompt found: a few files that the client has to change beside, and three follow-ups on the chat's store that fall due with it. They are the manager's words, and approved as they stand, revision 5 with them ([DM-160](../continuity/dev-manager/reviews/2027-01-02-dm-160-ac3-b-cannot-tell-and-pre-merge.md)). Revision 2 was approved by Dev Manager 11 ([DM-157](../continuity/dev-manager/reviews/2027-01-01-dm-157-ac3-brief.md), with its 47 pairs of words; the manager's own words in it, [DM-158](../continuity/dev-manager/reviews/2027-01-01-dm-158-sentinels-and-alerts.md), CT16). **Revision 3 takes in the brand's answer:** D3, D5 to D14, D16, and what AC3-C and AC3-D build. For D3 and D8 the words are the Dev Manager's (CT16). It also says what AC3-A has built and written. No decision of revision 2 turns round. Each session's prompt follows it, and each pull request goes to the Dev Manager before its merge (D-07).
- **Owner:** Nathan Amthor, by the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 21. **Sessions:** five, one after the other, AC3-A to AC3-E, each started by Nathan in `Glow App - No Stream` or his Codex environment, each with its own pull request, full exact-head review and pre-merge read.
- **Starting point:** `main` at `e170b3e` (PR82). Every line cited below was read there. The brand's files were read in `amthorn78/glow-docs` at `18d60ac` (`docs/brand/interface.md`, version 0.5), and for revision 3 at `f16cf50` (version 0.6, "the standard" below, and its copy drafts 1.5). That repository is private, so this brief names its sections and rules and quotes nothing new from them.

## Outcome

Today a person can sign up on Glow's real server and look after their own profile. They see nobody. After AC3:

1. **They meet people:** Recommended and Explore, each saying what it is set to; a person's page with the connection view; Like and Pass.
2. **They talk:** a match, one list of matches with their conversations, messages, and a way to end it.
3. **They set their resonance,** and add another kind of connection where they look at people.
4. **The app runs on Glow's server alone.** The samples inside it go, all at once.
5. **CI walks it with two made-up people,** from their sign-up to a conversation, against the real server on a throwaway database.

It runs in development and test only, with made-up people. Nothing is deployed or served, no provider and no HDE is called, and every band is made up.

**What it does not bring:** blocking and reporting (P07.2); a photo that can be seen (the R2 adapter); push on a phone (P09.2); HDE's own bands and its lines (the integration, OD-104); an undo of a pass, which is off at launch; changing the address or the password (D14).

## What the code has today

- **The server has nearly all of it:** the page of people, like, pass, unmatch and block (`glow_discovery/urls.py`, `interaction_urls.py`), chat's four routes (`glow_chat/urls.py`), the priorities and the starting point (`glow_profiles/urls.py`), and the notification settings. `glow_server/urls.py` serves them all. No command is missing.
- **Four things are missing or do not fit,** found while this brief was written:
  1. **Nobody can say who a match is.** `MatchProjection` holds IDs, a version and a state; `ConversationSummary` a match's ID. No route gives the name of somebody that the member has matched with. The samples take it from their own made-up people (`apps/mobile/src/interactions/fixture-adapter.ts`, line 309).
  2. **No band reaches the app.** Every card says `pending` (`glow_discovery/contract.py`, lines 17, 18 and 202), and the contract's type has no ready state. So the connection view has nothing to show.
  3. **With fewer than 100 people for a member, Explore is empty.** Recommended takes up to 100, which is everybody who was drawn (`policy.py`, line 66), and Explore leaves out whoever stands in it (`pages.py`, lines 189 to 201 and 248). Once a like has used Recommended up, Explore holds all of them, until Recommended is read again.
  4. **Explore's order is drawn anew for each list** (`predicates.py`, line 293), and a like or a pass uses its list up (SV3's D9). So after each press there the other people change places.
- **The app's `server` mode** has the member's own store and pages (`src/member/`), all on one address. Nothing in it asks about another person.
- **The samples** are eight folders, `onboarding`, `profiles`, `media`, `discovery`, `interactions`, `chat`, `notifications` and `eligibility`: 12,675 lines, of which 6,774 are tests. 116 rendered cases run on them, in 5.6 minutes of the Mobile job.
- **Part of them is worth keeping:** the chat's client and store (`src/chat/client.ts`, `store.ts`) were built for a real transport, with their rules on polling, the read position and a lost send; so were those of the notifications.

A path that begins with `src/` is in `apps/mobile/`, and one that begins with `glow_` in `services/api/`.

## Decisions

### D1 — Five sessions, the server first and the samples last

- **AC3-A, the server's part** (D2, D3). It shows one member something of another, and waits for no drawing. **Done** ([its record](../testing/evidence/2027-01-01-ac3-a-servers-part.md); PR83 merged at `0c79fa8`).
- **AC3-B, the client.** Every request and what the app remembers, with two people who meet and talk without a browser. First of all the mend that waits for this item (DM-152, CN3). No screen.
- **AC3-C, Discover.** The tabs, both lists, the sheet, a person's page with the connection view, Like and Pass, and the resonance page with its row. **Until AC3-D is in, the bar has two tabs,** since Matches would be empty (AC2's D13 left the whole bar out for that reason), and the page of a new match leads back to the list.
- **AC3-D, Matches.** Its tab, the list, the conversation, the way to end it, the dot and the notification settings; the way there for a restricted member (D13); and what is left of the third tab (D14): its rows, the first photo and the help's page.
- **AC3-E, the samples go.** Almost only deletion, with a list of what each deleted test held.

The client stands apart for the reason that it did in AC2: its review is about private data and repeated commands, and a screen's about what a person reads and can do. The server's part is its own, since its review attacks it on a throwaway server (PF01, P09). The last one is apart so that some 15,000 deleted lines stand beside no new screen.

**The alternative was three:** the server and the client in one, all screens in the next, then the samples. That saves two rounds of review. AC2-C built about twenty pages in one session and needed seven corrections.

### D2 — What the server gains (AC3-A)

- **Who a match is, in one read.** A list for the member alone, at most 200: for each match that they may still see, its ID and version, since when, the other person's **name**, whether it is open or read-only, the unread count and the time of the latest message. It is chat's own list (`route_reads.py`, `_list`), made in the same transaction and under the same locks, with three things more. So the app asks once for its one list, and never shows a match without a name or a conversation without its match.
  - **Newest first,** by the latest message, or by the match where there is none. **The bound of 200 goes by the same order.** Today it puts every match without a message last (`CANDIDATES`), so whoever has 200 conversations would not see a new match.
  - **A read-only one gives the name, and nothing else of the person.** It is the same for every cause (OD-60, H). Its unread count and the time of its latest message stay, as the contract has them (SV4's D9). An ended match, a block and a deletion are not listed, as today.
  - **No text of a message.** The marker has none today, by rule (DM-22, 6.1), and the text stands with the provider.
- **A matched person's page, in one read:** the same card as in discovery, by the same switches (OD-60), with D3's bands. It is given only while the conversation is open. Otherwise it answers one refusal, whatever the cause. **It looks twice** (DM-159): once the bands and then the photos are there, the rule, the settings and the person's row are read again, in a transaction of their own, and nothing is asked for after that. What is shown is that second look's. Where a chart of the two, the settings or the person's photos are others by then, the answer is `state_conflict`, to be tried again.
- **Recommended is short, and Explore has the rest.** A new setting, `discovery.recommended`, says how many of the drawn people Recommended holds: 20 at launch, within fixed limits of 5 and 100. They are the best by the member's fit, as now. Everybody else who was not chosen stands in Explore. **For whoever has 20 people or fewer Explore stays empty while that list is good** (D6). It then says that everybody who fits is in Recommended, and not that there is nobody. P07's console gets a line for the setting.
- **Explore keeps its order for the day,** by a key like Recommended's (SV3-P's D5), worked out in Python after the draw (DM-61, K2). It is made of the member, the day, the list's name and the person, and not of the member's priorities, by which Explore does not go. **The key names the list,** so the two orders have nothing to do with each other: in one order, two lists with different fits would show where a fit ends (DM-123). **With more than 100 people left for a member, each new list draws others,** and so the best 20 of them change too. D18's record says so.
- **With it, A2's finding A2R-10:** `is_read_only` answers "no" for an entry that was never looked at. It refuses such an entry instead. The older projection, which always says `open` (`glow_domain/chat_projections.py`, line 77), goes, since tests alone call it.
- **No new command.** So M11 stays where it is, before P07.2 (DM-134).
- **`GET matches`, `GET matches/<id>` and `GET chat/conversations` then have no caller in the app, and go with AC3-E.** Until then the samples' chat needs the types of the last. **So AC3-A's cases hold on the new list each rule that the cases of the two lists hold today:** each cause, whom it leaves out, the order, the bound and the locks. What A2R-12 found ends with the read of one match; what a deletion does to a match stays P08.2's.

**How the answers look** (revision 2). The contract's types are closed, and none that stands gains a field. So each new answer is a type of its own:

| Route | Answer | What it holds |
|---|---|---|
| `GET chat/matches` | `OwnMatches` | At most 200 `OwnMatch`: `match_id`, `version`, `matched_at`, `display_name`, `state` (`open` or `read_only`), `unread_count`, `latest` |
| `GET matches/<id>/person` | `MatchedPerson` | `match_id`, and the `person` as a `PersonCard` |
| `POST discovery/page`, as today | `PersonCardPage` | The fields and rules of `CandidateCardPage`, with a `PersonCard` for each person: today's card in one piece, with D3's `compatibility` |

- **One setting more under the rows** (revision 2). A like and a pass read the same settings as a page does, while they hold both accounts' rows. So each sends 14 statements for them, where it was 12. AC3-A's record says how many a like sends in all, before and after, and M11 goes by that.
- **The new list gives no ID of a person,** and a read-only conversation has no page of one. So whoever reports or blocks somebody from there has to name the match, or the list gains the ID. That is P07.2's.

**The alternative for the first point was** two reads that the app puts together, one of who and one of what was said. Each is simpler. They come from two moments, so a new match could stand there for a while without a name.

### D3 — The ten bands go through now, and are made up

**The question.** PF01 1.25 has AC3 build the connection view, in which a person can also look at a match in the other ways (OD-115). M09's line has it say "Not ready yet." until HDE answers. With that line alone none of the view is built in stage 1: no band, no order, no other way to look.

**Decided: the app's own stand-in gives them** (DM-157, CS1). The port has ten bands for each ready pair since SV3-P (`glow_domain/compatibility.py`), made up by a hash, and its sample refuses to start outside development and test (`sample_environment`; SV5's D4). So:

- Each card of a page, and a matched person's page, says `ready`, `pending`, `unavailable` or `unsupported`, and only with `ready` the ten bands by name. Never a number. **A `ready` one names its source, `fixture`,** as the cards of the development contract do. The contract knows no other value until the integration adds its own, and an answer without one is refused.
- **Where bands stand, the page says in one line that they are made up:** once under the title of each list, and once in the view. PF01 §5 asks for that mark in development and test, and SV3-P's D6 keeps it. It is a line of the development build and no word for members, so the brand is not asked for it. It goes when the stand-in does.
- They are worked out for the people on that page alone, at most 50, Explore's too. Nothing of them is stored or logged.
- One that is not ready leaves its card in place, which says so. **One that is being prepared, and one that Glow cannot give at all** (`unavailable`, `unsupported`), have words of their own each (CV-8; BD-31). Recommended's own rule stays: one pair that is pending or unavailable makes that whole list so (SV3's D6).
- **A whole Recommended that the server calls `unavailable`** has CV-8's title alone, with the button to Explore (LI-2), which still has its people. The words of a list that could not load do not fit: they guess at a reason, and it is not this one (DM-158, CT16). The brand is asked for its line with the next request.
- **No line comes with them.** The port has none. The view then shows each band alone, as the standard has it (CV-4).
- **Ten or none.** The port refuses a ready result that has not all ten (SV3-P's D2), and so does the contract. So the view of one category alone (CV-9) can come to nobody now, and waits for the integration.

**What is left to the integration,** since HDE decides it (OD-80, OD-104): whether members may see the bands at all (A01's question C17); its lines, and whose line each person reads; whether fewer than ten can come; what marks a result as out of date; what is kept, and for how long; and what a page may cost in pair reads (A07), which grows with Explore's bands. The ready state can change then, and the contract calls it provisional.

**The alternative was** M09's line: every card and every view say "Not ready yet.", and the view is built with the integration. It costs nothing now, and nobody can take a made-up band for a real one. But Nathan would see the product's main screen for the first time in stage 2, together with everything else that is new there.

### D4 — What the app holds, and what it sends again

| Thing | Where |
|---|---|
| Both lists of people, and the one whose page is open | Memory, in one store beside the member's |
| The matches, the open conversation, and for each of them what is typed and a message that had no answer | Memory |
| The ID of this installation, for the notifications (D12) | The phone's secure storage |

- **Everything goes the moment the session does,** and belongs to the person who asked, as in AC2 (its D4): the sessions send for nobody else, and an answer reaches nobody who comes after them.
- **Nothing about another person** is written to the phone, logged, or put in an address or in a test's output.
- **The same press after no answer is the same command,** with its key and its bytes: a like, a pass, a message, an unmatch. What became of it is the server's answer to that, **but for a message whose repeat is refused:** the server looks at both members before it looks whether it knows the message, so the app cannot tell then (D11; DM-160).
- **`stale_version` on a like or a pass** means that the list is used up, or that this person is not for them any more. Nothing was saved. The app reads the list again by itself, says that it has changed, and **never sends the like again by itself.**
- **When it asks by itself,** only in front: the open conversation every 3 seconds and the matches every 30 while they are open, as the chat has it now (P06.2, point d); elsewhere in the app the matches every 60 seconds, for the dot; and all that is open once on the return. **Such a reading goes out as the app's, and never as the person's** (`by` in `src/account/sessions.ts`). After two refreshes of the token without an answer nothing then goes out by itself, until the app comes to the front again or the person presses: a third could end their session (AC1's D8; AC2's D3).
- **What these readings cost.** Each one locks the accounts of everybody in the list for as long as it takes, and meanwhile sends some eight statements for each conversation (`route_reads.py`, `_list`). AC3-A adds none for each match. Its record says how many statements a list of 1, 20 and 200 sends while it holds the rows, and how long that takes on the throwaway server. M11 and P11 go by those numbers (the P11 plan, "revocation lock waits").

### D5 — Three tabs, and the way back

- **Who has finished sign-up has the three tabs, always** (D13), and two until AC3-D (D1). Before that there are none (the standard, section 2).
- **Recommended and Explore are two buttons above Discover's title** (BD-30; LI-1), and no tabs of their own. Discover opens on Recommended, and each list keeps its place. Both are that tab's first page.
- **Each tab keeps its place** while another one is open, and changing tabs does not slide. A person, a conversation and a form open over the tabs, without the bar, and close to where the person was.
- **Back** closes what is open. From a tab's first page it leads to Discover, and from there out of the app.
- **A start or a sign-in opens Discover** where the profile shows. Otherwise it opens what it opens today: the page that waits, while only Glow's own work is left, or the member's own page. The page that comes once, at the end of sign-up, leads to Discover, and its button says so (BD-32).
- **An address opens a tab at most.** It never holds an ID, a name or a value. One that names a page over a tab, and that the app has not opened by itself, leads to its tab. A notification will open a conversation from inside the app (P09.2).
- **The member's own pages stay as they are,** with their own way from one to the next (`src/member/way.ts`). They stand in the third tab.
- **No new package.** The router that the app has brings tabs that keep their place (`expo-router/js-tabs`, 58.0.29). The bar is AC1-A's.

### D6 — The two lists

- **Nobody stands in both lists.** The server leaves out of Explore whoever stands in Recommended, but only while that list is good: not once it has run out, a like or a pass has used it up, **or the member has saved something of their own since: a name and a few words count too.** A list goes by the versions of the member's account, and every such save but a photo's steps one (`_fresh`, in `glow_discovery/pages.py`; DM-159). So before the app reads Explore, it reads Recommended wherever it holds none that is good. Somebody who comes into Recommended later leaves the Explore that the app holds. Whoever was liked or passed leaves both at once.
- **A list is read** when it is opened and none is held, when it has run out (30 minutes), after a like or a pass from it, after each save of the member's own and each resume, whatever it changes (at once where the list is open, and else when it is next opened), and when they ask. From a list that is older than such a save the server takes no like, so the first press would come to nothing. **It then brings as many people as stood there,** at most 50 in one request, so that nobody loses their place. While that runs the cards stay, their buttons wait, and one line above them says so (LI-6). **A list that has run out and cannot be read again loses its cards,** and says that, and not that there is nobody (LI-7). So what somebody has turned off leaves other phones within about half an hour.
- **The order is the server's.** 20 people at a time, then "Show more people", a secondary button. It ends, and says so. Recommended's end leads on to Explore (LI-2).
- **Each state has its own words:** nobody in either list, with the offer of another kind, unless all are chosen (LI-4, PP-7); everybody who fits is in Recommended (D2), with the way there (LI-3); Glow is still preparing these, with a button that asks again (LI-5); a whole list that Glow cannot give (D3); it could not load; it has changed; and, for somebody who cannot meet people now, D13's page.
- **On each card:** the placeholder of a photo, the name and the age, what they are looking for, their area without its ending (DM-132), and the band of the member's own first category, whatever that person looks for (the standard, 5.3). Like and Pass are both secondary there.
- **That a pass is for good** stands once at the top of each list that has cards, and a screen reader says it with each Pass button (LP-2; BD-35). It is so while two settings are off, and no answer tells the app whether they are: P07 carries that.
- **After a press one line takes the card's place,** also where the press came from the person's page, and stands until the next press on the list (LP-4; BD-36). Meanwhile the list is read again under it. **So the page finds that place by the card before it, and not by a number.** Where that card has gone too, it takes the nearest one before it that is still there, and otherwise the top. Where the list had changed, nothing was saved, and the page says so above the cards (LP-6).

### D7 — A person's page, Like and Pass

- **It shows what the card's read gave,** in the standard's order (5.7): the picture's placeholder, the name and the age; what they are looking for; their area; the words about them, if there are any; one panel with what they chose to show, which is the finer answers, gender, orientation and relationship status (PG-1, PG-2); the connection view; and the two buttons. **What is not shown is not mentioned,** and whoever shows nothing has no panel (PG-3). An answer that the app's catalog does not know is left out.
- **The connection view** is the standard's section 5, all of CV-1 to CV-17 but CV-9 (D3). "Put first" has the four kinds with their categories from the catalog's `looking_for_answers`, never from the app. Beside a kind's first category stand those that its starting point gives a level: three today, and as many as the setting then names. It opens on the member's own choice each time and saves nothing. Its link leads to the page of help that the app has; the page on the bands comes with AC3-D (D14).
- **Like is the page's main button.** That a pass is for good stands above both (LP-2). Once a press is answered the page closes, and the list goes on with D6's line. Where no answer came it stays, the same button asks again, and the other one waits (LP-5). Whoever goes back to the list meanwhile finds that person's card in the same state. **Where the card has left the list by then, the button of a page that still stands open asks again all the same** (DM-160): whoever was liked or passed stands in no later list, so only the server's answer to the press says what became of it. A match that it made then opens its page as any other.
- **A like that finds the other one's like** opens the page of a new match (13.1; BD-37), with the way to the conversation; until AC3-D, with the way back to the list alone, and without its sentence on talking (D1). The other person finds it in their list (D10).
- **A matched person's page** has neither button, nor the line on a pass. It is read anew each time it is opened (D2). Where it is not given, it says that it cannot be shown, and not why (CO-8). **An answer that is to be tried again is no such refusal** (`state_conflict`, or a service that is not there): the page then says that it could not load, with a way to try again. After `state_conflict` the app first asks once more by itself, since something had changed at that very moment.

### D8 — Adding another kind of connection

- **The row on each list says what the server goes by:** the kinds in the member's "looking for" set (PP-8), or everybody where the set is everyone. **Two cases more.** The set can hold a finer answer without its kind, since the member's own page offers the finer ones too, and the row then names that answer. And where the catalog says that nobody may narrow "looking for", the server passes over the set (AC2's D12; DM-135). Then the row says everybody, and the sheet, which has another title, changes the answer alone (PP-9, PP-17).
- **The sheet's boxes are that set.** What is ticked there joins the set **and** their answers, after those they have, so their priorities stay (OD-115). What is unticked leaves both. But where no kind would be left among their answers, the first one stays there, with its finer answers, since the server needs a main answer. What nobody touched stays, in each of the two.
- **The save goes by how each box stands against how it stood when the sheet opened.** So a box that is emptied and ticked again changes nothing. After a change on another phone the ticks stay, and the sheet tells what stands on the server by then (PP-16). From there on the save goes by that, so that the sheet saves what it shows (DM-158, CT16). **A kind that stands only in whom the member sees** is ticked already, and the sheet marks it (PP-10). It gets onto their profile from their own page, and not from the sheet.
- **Where the set is everyone, all four boxes are ticked.** A kind that is taken away leaves the set, which then holds the other three, and leaves their answers if it stands there; the sheet says both (PP-11). **A finer answer that stands in the set without its kind** has a box of its own. A kind that is taken away takes its finer answers with it, and its box names them (PP-12).
- **At least one kind stays chosen** (PP-5). A finer answer that stands in the set without its kind counts as one, since the server asks only that the set is not empty. Where the last answer would go, the sheet says before the save that it stays on the profile, and no longer decides whom they see (PP-13).
- **Where the set goes with the answers** (`looking_for_follows`) one save does both. **Where it is their own, two go out: the set first, and the answer last,** and only the one of them that changes something. The answer is what others read. **If only the set arrives,** their profile says nothing new, but "That did not save" is not true. The row on the lists then shows the new kind, since it goes by the set, and they can already see people who look for it, and be seen by them. So the sheet stays open and says that their profile does not show it yet, and the next press sends the answer. Its other button only closes it, since nothing is undone (PP-14). Afterwards the set stays their own, also where the two then hold the same (DM-132).
- **Right before it saves, the app reads the answers and the set again.** If either was changed on another phone since the sheet showed it, nothing goes out, and the sheet names it (AC2's D5). Its own first save is no such change. This is what SV2-S's review asked for (DM-133).
- **What can stand in the way of a set on the member's own page can do so here** (AC2's D12), since the command carries all four sets. The sheet then names the one that does, leads to its page, and says that what was changed here is not saved (PP-15).

**One command for both** would end the case of two saves. It is a new command on the server, so M11 would come first. It is not built for this.

### D9 — Your resonance

- **The standard's section 9, whole** (RS-1 to RS-9): one page, one save for all ten. The row that opens it has the page's own name (BD-41). The steps stand for the values that it names. **A row that nobody touched goes out as the server holds it,** also where its value lies between two steps.
- **Which answers a category at Off would hide** comes from the catalog's starting points, never from the app.
- **What the server says of itself decides what the page says:** the changes left and the time of the next one, in the phone's own time; whether the order and the hiding are on.
- **No way back to the starting point, and no "clear".** A member can set every step by hand. Giving Glow's mix back, so that it goes with later answers again, is a new command. It is carried, with M11 before it.
- **After a save both lists are old** and are read again as they are opened.

### D10 — One list of matches, and the dot

- **A row:** the placeholder, the name, and one line: a new match, as long as nobody has written; the unread messages in words; or the time of the latest one, in the phone's own time. A read-only one says that no new message can be sent, and before that its unread messages, if there are any: otherwise the dot stands for a message that no row names. It opens the conversation.
- **The standard's 13.2 has its words** (ML-1 to ML-6; BD-38): how a time reads; a list that could not be brought up to date, which keeps its rows and says that they can be from before; and the line above the rows after an unmatch.
- **No line of a message stands in it,** since the server gives none (D2).
- **The page "match" of the samples goes.** To see the person, or to unmatch, stands in the conversation's menu, where Report and Block come with P07.2. In one that can only be read the menu has the unmatch alone (CO-7).
- **The dot** has no number, and a screen reader hears it in words (BD-38). It is there for an unread message, and for an open match in which nobody has written and which the list has not shown in this run of the app. So a match that was made while the app was closed has its dot at the next start. The app keeps nothing of it, so after a restart a match in which nobody has written gives the dot again, until the list has been open.

### D11 — The conversation

- **The chat's client and store stay,** on a transport of Glow's own routes. What tied them to the samples goes, and **two of the store's rules change** (`src/chat/store.ts`):
  - **What is typed, and a message that had no answer, are kept for each conversation** (D4). Today both go as soon as another one is opened (`resetConversation`).
  - **A refused message does not end the conversation by itself.** The server answers it `not_found`, whether the conversation has become read-only or has ended, or the match's version was old (DM-99). Today the store then drops the history and what was typed. Now it reads the list first, and goes by that: open, read-only or gone. A refused reading of the history still ends it at once (DM-24). What was typed outlives that until the page is left (below).
  - **The samples' chat runs on the same two files until AC3-E,** and the samples' notifications on theirs (D12). AC3-B's prompt says how both go on meanwhile, and which tests change with the two rules. The rendered cases pass as they are.
- **A read-only conversation** keeps its history and has no field to write in. One line says that no new message can be sent, and never why (OD-60, H; DM-96; CO-2). A refused message reads the list again, and the page says that it was not sent, and then what that holds (CO-3). **That is certain of a first attempt alone** (DM-160). In four cases the page says that Glow cannot tell whether a message was sent. The repeat of one that had no answer is refused. The conversation can only be read from then on, while one is on its way or had no answer. The conversation ends, with one in that same state. Or the person sends another message in the place of one that had no answer. The words of each such message then stand as text until the page is left, and never come back into the field by themselves. As long as the history can be read, it shows whether the message arrived.
- **What was typed stays** in the field while the conversation is open, as long as D4 says. Where it can only be read by then, or is gone, it stands as text until the page is left, and then goes (CO-4). It is the member's own text, and nothing of the other person's stands beside it. **What a closed page holds stands there as the page is next opened** (DM-160): as it was left, where the conversation can be written in by then, and else as text. Only an end takes it. AC3-D builds that, with the page.
- **One that is gone** has one wording for an unmatch, a block and a deletion, and then no name, picture, menu or message (CO-5).
- **Times are the phone's,** and the day stands once above its messages (CO-1). Today they are shown in UTC (`src/chat/copy.ts`, `timeLabel`).
- **A message is shown as plain text.** An address in it is no link.
- **Unmatch** has the standard's sheet (13.4), and says that it ends for both and cannot be undone. Its command carries the match's version. Without an answer the sheet says that Glow cannot tell yet, and the same button tries again.
- **What the pages are given** (DM-38, option (c)). Today the greater part of `display-rule.test.ts`, 750 lines, reads the types on the screens, and a list of ordinary changes gets past it (the carried items). **In the place of that part,** since the pages are built anew:
  1. the list of matches and the conversation get rows of their own, each made in one file by naming every field. A row carries a mark that only that file can give, so the compiler refuses an answer of the server's in its place. The mark is a private field of a class: one that is a property goes along with a copy, and `{ ...row, line: answer.state }` still passes for a row (DM-157);
  2. a page imports its parts, its words, its rows and the one module that hands them to it, and nothing else. It holds no cast and no `any`;
  3. a test goes through the types of everything that those modules hand out, and finds nothing of the contract's in them, and no `any` or `unknown`;
  4. a test makes each row from an answer that brought more than it should. The row has exactly its named fields, each a text, a number, a yes or no, or nothing;
  5. **the rest of that file stays,** on the new routes. Each of its 15 fields of a provider's, put into every kind of answer, is refused and shows nothing, and no word of ours names a provider (ADR 0003). AC3-A's two answers join them, and the planted fields move out of the samples' file. `no-provider.test.ts` stays as it is.

  **The manager tried it on a small copy** (1 January 2027; some 50 lines for the second and the third). 21 ways of getting an answer onto a page ring, such as in a group, a map, a callback, a class, by `Pick`, and as it came; and three wrong ways of making a row are refused. The right page stays quiet. Its first form missed a way, a type under `Readonly`. So the carried forms (DM-39, DM-40, DM-42) are each tried against it in AC3-D, and the record says which part stops it. One that none stops is a finding. The harmless forms of the same entries, a `FlatList` over rows among them, have to stay quiet. **No type shows a raw value that was copied as a text.** For that the browser's run looks at the pages (D17).

### D12 — The notification settings

- **The page of P06.3 comes over as it is,** on the real routes, with its own words but for one line (13.5; BD-37). The header that names the installation, `Glow-Installation-Id`, is new in the app, and goes out with these routes alone. **Somebody else who is signed in and knows that ID can end the phone's registration** (DM-101, AM7). So the phone draws it at random at its first use (`uuid.v4()` of `expo`, which the app has; not `Math.random`), and it stands in no log, no address and no output of a run.
- **Permission and the device's push token are P09.2's.** Until then the run in a browser has a named stand-in for both, and on a phone the page says that this version cannot turn them on, as step 7 does for a photo.
- **A sign-out ends the registration on the server** (SV4's D23). The app adds nothing to that.

### D13 — Who cannot meet people now

| The member | What Discover shows |
|---|---|
| Paused | That they see nobody while the profile is paused, and "Resume profile" (NM-2) |
| Something is missing, or there is a new consent text | When they can meet people, and under it what their own page says at its top, with the same button, and where several things are missing with that page's list (DM-135; NM-3, MS-7) |
| Glow is still checking | The same, with nothing to press (NM-4) |
| Restricted or removed | No tabs: the closed page, as today. **A restricted one has the way to their matches there,** where they can read and end one (BN2): a sentence and a secondary button, and "Sign out" stays the main one. The list opens with a way back, and no tabs (NM-5) |

In the first three the title and the tabs stay, and neither the lists, nor their two buttons, nor D8's row is there (NM-1; BD-33).

- **Discover goes by completion,** which the app holds anyway. Where discovery answers `forbidden` and completion says that all is well, completion is read again, once. If the two still differ, the page says that it could not load, and offers to ask again. **Once completion says again that others see the profile,** also after a resume on another phone, the store reads the open list anew by itself (DM-160).
- Matches and You are open to everybody with tabs. So no button that repeats a tab is needed any more.

### D14 — The third tab

- **Its rows:** Profile, Photos, Preferences, Your resonance; Notifications, Your consent, Help and about; then Pause and Sign out, as buttons (MP-1; BD-42).
- **A member chooses their first photo:** one button under each other photo that shows. The server and the app's store can save an order since AC2-A, and a card shows the first photo alone. Dragging would need a second way (A-7), and this one gives any order when it is pressed more than once. It moves that one photo to the front, and the others keep their order. The page says above the photos what became of it: saved, not saved, not known yet, or changed elsewhere (FP-1 to FP-5; 12.6). **The photos' spoken names** change with their places (BD-43).
- **Help gains one page** on the four bands and the ten categories (13.6). Nathan has approved its words, without the sentence on the lines, which the app does not have yet (BD-43).
- **Changing the address or the password goes to P08.2,** which builds the rest of the account's page, its deletion. Nobody signs in to a served Glow before the sign-in package is raised (DM-108), so nothing waits for it here. The server has the routes since SV1, and asks for the password again before an address changes.

### D15 — The samples go (AC3-E)

- **In the app:** `fixture` mode, its screens, stores and adapters, the development page, and the 116 rendered cases. The reader of a chosen photo moves to the member's own pages. The mode's variable takes one value, and the guards on development stay.
- **What they showed and the server cannot** is shown by answers given at the network's edge, in the browser's run: a band of each kind for each place, a list that is not ready, an answer with a field too many, and one with nine bands. No sample stays in the app for that.
- **On the server (C-10):** `discovery`, `discovery_fixtures`, `interactions`, `interaction_fixtures`, `eligibility_facts` and `pair_evaluation` in `glow_domain/`. Only tests import them, or they each other. They go with those tests, and with their rows in the server's list of samples (`glow_server/adapters.py`, `OTHER_SAMPLES`). `fixture_coherence` is also used by one class of `provider_fixtures.py`, whose other parts stay, since proofs and stand-ins use them. The prompt sweeps each first, and says what becomes of that class.
- **The server's three older reads** (D2): `GET matches`, `GET matches/<id>` and `GET chat/conversations`, with their cases, once the new list holds their rules. With them go the contract's types that nothing uses then, `CandidateCardPage`, `MatchList` and `ConversationList` among them.
- **The record lists every deleted test,** with where its point is held now, or why it goes.
- **Not in it:** the served runtime's development route with its smoke job, which goes with that runtime (stage 2).

### D16 — What the screens say

**The brand has answered all nine points** that this brief asked it for (1 January 2027; [the request](../ephemeral/2027-01-01-brand-what-ac3-lacks-prompt.md), eleven points by then). Nathan approved each drawing with its words (BD-30 to BD-45). The words stand in its copy drafts 1.5, sections 12 and 13.

| # | Asked for | Where it stands now |
|---|---|---|
| 1 | Three drawings split words at 320 points with text at 200% | The standard, 6.2: space gives way before a word does. The manager drew the set again from its source: 196 of 196 pages pass at both sizes |
| 2 | The way between Recommended and Explore, and Explore where everybody who fits is in Recommended | LI-1 to LI-3 (D5, D6) |
| 3 | The list of matches without a line of a message, and its states | 13.2 (D10) |
| 4 | A read-only conversation, and a matched person's page; what the sheets of a pause and of the onboarding consent say | 13.3; CO-8; and one sentence more in both sheets, on what one's matches go on seeing (BD-40; PA-5, OC-8) |
| 5 | Discover for somebody who is paused or lacks something | 5.9 (D13) |
| 6 | The sheet for another kind, in five cases | PP-9 to PP-17 (D8) |
| 7 | The choice of the first photo | 12.6 (D14) |
| 8 | Nathan's word on the lines for the ten categories and the four bands | BD-43 (D9, D14) |
| 9 | What is said after a like, a pass and an unmatch, and where an answer was lost | LP-2 to LP-6, ML-6 and 13.4 (D6, D7, D10, D11) |

**Still to be asked,** with the next request: the line of a whole Recommended that Glow cannot give (D3); and the line for a message of which Glow cannot tell whether it was sent, and which is not sent again (D11), beside CO-3 and CO-6.

### D17 — The journey in CI

- **Without a browser** (AC3-B): two made-up members sign up, find each other, like, match, write, read and end it; with answers lost at each step, a pause in the middle, and a third person who reaches nothing of theirs.
- **In a browser** (AC3-C, AC3-D): the same two, each in a browser of their own. **On each page it sees that no text holds an ID, a time as the server writes it, or a word with an underscore:** that is what a raw value of the server's looks like.
- **The time.** App journey checks took 9 minutes 46 seconds on `main` at `e170b3e`, in a job of 30 that keeps 17 for a slow install. If a usual run goes past 12 minutes, its two parts become two jobs. AC3-E gives back nearly 6 minutes of the Mobile job.
- **Nathan sees each new screen** (DM-126, BM12), from that browser, with made-up people.

### D18 — The record of how people are ordered

[`docs/adr/0005`](../adr/0005-how-people-are-ordered.md), which P05 owed: what orders Recommended and what never does; the day's key; Explore; the size; the zero rule; where a band comes from and what is kept of it; and what waits for HDE. The manager has written it, with AC3-A's pull request.

## What each session builds

### AC3-A — The server's part

**Built** at `8d9df9e`, with its correction C1 at `07af124`, and verified by the manager ([the record](../testing/evidence/2027-01-01-ac3-a-servers-part.md), which goes through the eight checks). What its reviews find goes there.

Checks:
1. The list names each match that the member may still see: open, read-only for each cause, a new one and one with messages, in D2's order, and never more than 200. A new one is there also for whoever has 200 with messages. **A read-only one is the same for every cause.** An ended one, and another member's, are never there.
2. A matched person's page is given while the conversation is open, and answers one refusal otherwise: for each cause, after an unmatch, a block and a deletion, for a stranger's match and for one that does not exist. Every switch that somebody has turned off holds. **All of this holds too where the change came while the bands were asked for or the photos were read** (DM-159).
3. Bands: ten or none, for each answer of the port, on a first page, a later one, in Explore and for a match. None is stored, by the tables' columns, and none is logged, by what the routes write there. A search for the bands' names shows nothing, since they are ordinary words. Outside development and test the sample refuses.
4. With 60 eligible people Recommended holds 20 and Explore the other 40. The setting's limits hold, and its publication makes open lists stale.
5. Through ten likes and passes in Explore the others keep their order. That order and Recommended's share no key.
6. `is_read_only` refuses an entry that was not looked at (A2R-10).
7. Each new check fails once without what it is for. No earlier test changes that the prompt does not list. **Known by now,** since D2 and D3 turn them round: `pages.random_stable_order` (Explore in an order of chance), `pages.recommended_then_broader` (Explore asks for no pair), `priorities.a_page_follows_the_fit` (no page names a band), `card.fields_area_and_photos` and `disclosure.no_count_reason_or_private_value` (every card is pending), and `plans.population_and_bounds` (Recommended holds 100). The prompt's table has these, and what the manager's trial and sweep found besides.
8. The list's cost, in the numbers that D4 asks for.

### AC3-B — The client

Checks:
1. CN3: a line goes once Glow offers something else, with the two tests that C7's review misses (N1, N2).
2. Two people on one phone: nothing of the first one's reaches the second, with a request on its way at each moment.
3. Each command in each row of D4: taken, known already, lost, refused, stale. After any save of the member's own, a changed name among them, the next like is taken at the first press, and nobody stands in both lists. Nothing is called not sent or not saved while Glow may have it (D7, D11; DM-160).
4. The sheet's two saves, lost after each, with a second phone that changes either, and with another set in the way; and each case of D8's boxes: emptied and ticked again, everyone, a finer answer with its kind and without it, a kind that stands in the set alone, and the last answer.
5. What the app asks by itself: how often, one at a time, nothing while it is away, and no third refresh of the token.
6. D17's run without a browser, in CI.
7. Nothing of a person in a log, an address, a file or the run's output, by the job's own searches.

### AC3-C — Discover

**With the screens it takes what the brand's answer changes on pages that stand:**
- the rule on large text (the standard, 6.2), in parts that AC2's pages use too;
- the last page of sign-up, whose button has a new label and a new way (BD-32, OF-5);
- five lines of AC2's pages (BD-44): `goes_together`, `text_not_loaded` and `holds_no_words` in `OWN`, `private_gone` in `WORDS` (`src/member/copy.ts`), and the button of "Home area" where that page is opened from the profile. The sixth line of BD-44 is one that the app has already.

With its pictures Nathan is told that the bands are made up, and that Recommended holds 20 (DM-157, CS1 and CS3).

Checks:
1. Each tab keeps its place; back, and every address, as in D5.
2. Both lists in each state of D6, a whole Recommended that Glow cannot give among them. Like, pass, a match, a lost answer and a used-up list, from a card and from a person's page; and the line after a press stands in its card's place while the list is read again, also where the card before it has gone.
3. The connection view holds CV-1 to CV-17 but CV-9, with a screen reader's order, and no number anywhere. Each place with a band says that it is made up.
4. The sheet and the resonance page, with a second phone; the last change of a day, in a time zone behind UTC.
5. Discover for each member of D13.
6. Each page at 320 points with text at 200%, and the standard's list A-1 to A-10.
7. The walks of AC2 take the two new forms.
8. AC2's pages at large text by the standard's 6.2; the last page of sign-up; and the five lines, each where it stands.

### AC3-D — Matches

**With the screens it takes what the brand's answer changes on pages that stand:**
- one sentence more in two sheets, before a pause and before the onboarding consent is taken back, in each of their forms (BD-40; PA-5, OC-8);
- the loading line of the notification settings, with its copy test (BD-37);
- the chat's lines, by the table in the copy drafts' section 12, which names each old one in `src/chat/copy.ts`;
- the spoken names of the photos (D14).

Checks:
1. The list, the dot and each state; the times in the phone's own zone.
2. A conversation from the first message to an unmatch, in two browsers; read-only for each cause, with one line. A message that Glow may have, in each of D11's four cases, and what a closed page held.
3. What the chat's own tests hold today holds still, but for D11's two rules: the read position, older pages, a lost send, a revocation by a refused reading (`store.test.ts`).
4. D11's five parts, each with its reversal; the carried forms, and the harmless ones.
5. The notification settings on the real routes.
6. Each page at 320 points with text at 200%, and A-1 to A-10.
7. A restricted member reads a conversation and ends one from the closed page, and reaches nothing else (D13).
8. The third tab's rows, each with its page. The first photo is chosen, also with a lost answer, and while a second phone changes the photos.
9. Both sheets in each form; and no line of the chat's pages is one that the copy drafts' table replaces.

### AC3-E — The samples go

Checks:
1. Nothing in the app reaches a sample, and the word `fixture` names no mode.
2. The list of deleted tests is whole, by script, and the manager can follow each line.
3. What the browser's run shows by answers at the edge covers what D15 names.
4. The release guards refuse what they refused before.

## Owned paths

Each prompt names them by file, after its own sweep (PF02-R23, R25). By area:
- **AC3-A:** `services/api/glow_discovery/`, `glow_chat/route_reads.py`, `contract.py`, `views.py` and `urls.py`, `glow_domain/profile_settings.py` and `chat_projections.py`, one docstring of `glow_profiles/catalog.py`, one migration for the new setting (0021), their tests; `packages/contracts/` with what `npm run generate` writes; the discovery, chat and composed suites; the guides that it makes untrue. By the manager's trial also (revision 2) `security/accepted.toml`, for the SQL statements that it changes, and one docstring of `glow_server/settings.py`, on what `SECRET_KEY` keys.
- **AC3-B:** `apps/mobile/src/` (`api/`, `account/client.ts`, `member/way.ts` and the sheet's save in `member/`, a new folder for people, `chat/` and `notifications/` but for their screens), `apps/mobile/journey/`. By the manager's trial also (revision 4): `account/sessions.ts`, for one public method over the same private `#send` and for no other line, since its two ways in are typed for the member's own; `account/account.ts`, for the type of the stores that it tells when the app is in front and when it is not; `account/context.tsx`, for the function that draws the installation's ID, which Node cannot load; in `member/`, `change.ts`, `held.ts`, `member.ts`, `outcome.ts`, `show-me.ts` and `testing.ts`, for the sheet's save, the priorities, and word of each save that makes a list old; and the app's `README.md`. D17's run without a browser goes into `journey/member.test.ts`, since the workflow names the run's two files.
- **AC3-C and AC3-D:** the screens of those, `src/app/`, `src/components/`, the member's page, its rows and its words (`src/member/copy.ts`), the last page of sign-up, the browser's journey.
- **AC3-E:** what D15 names, the Mobile job's steps in the workflow, the README, `docs/architecture/`'s guides to the samples.

**Manager-owned:** `docs/continuity/`, `docs/planning/`, `docs/pf-canon/`, `docs/operations/ci-and-branch-policy.md`, `AGENTS.md`, `CLAUDE.md`, and the ADR. **With AC3-A's pull request** the manager also puts right what it makes untrue in the P11 plan (DB11's order, and who asks for pairs) and in the CI policy (what `SECRET_KEY` keys).

**Not in it:** a new dependency; HDE, its adapter or any call; a staff route; a provider; the sessions' store (`src/account/sessions.ts`), but for the one method that AC3-B adds to it.

## Carried entries this item takes up (PF02-R30)

| Entry | Where it goes |
|---|---|
| The priorities screen (SV3-P; OD-87, OD-102; DM-122, DM-123) | D9 |
| One interface for every kind (OD-115): another kind first in the view; adding one where people are shown | D7; D8 |
| Adding a kind can take two saves; a page filled in on one phone while another changes the answer (the brand's session; DM-133) | D8 |
| No way back to a starting point | D9: no control. **Carried,** with M11 before it |
| With two answers the first leads; the three beside it from the catalog; the day's limit in the phone's zone | D6; D7; D9 |
| A read-only conversation (DM-96) | D2, D10, D11 |
| The sample's `stale_version` for a send (DM-99) | D15: it goes with the sample |
| A2R-10, the mark that is missing | D2, AC3-A: **taken** |
| A2R-12, a deletion that reads as no unmatch | **Stays with P08.2.** The app calls no route that gives one match's state, and that route goes (D2) |
| Due at the next change to three files (PF02-R30): `glow_chat/contract.py`, whose answer to a refused read fails open for a new route of a conversation (A2-C1's F6); `glow_chat/views.py`, a 401 without its header (A2R-11); and the contract's schema, two descriptions, with one in `glow_profiles/catalog.py` (SV2-S's review, N2) | AC3-A: **taken** |
| Words in files that AC3-A changes: the docstrings of `glow_chat/views.py` and `glow_discovery/conf.py` (ER-15); a count in `discovery_cases.py` (SV2-S's review, N1); and a docstring in `composed_cases.py` (SV2-L2's review) | AC3-A: **taken,** and the last one was right already |
| The scans of the discovery and chat suites pass a run that held and read nothing (SV5 C2's review, B2); the reach of a test in `test_chat_routes_offline.py` (A2-C1's F2) | **Both stay carried.** AC3-A did not change the scans' files. Of the test's file it changed other tests, and its prompt asked for less than this table (AM21-23) |
| The installation's ID, drawn at random and shown nowhere (DM-101, AM7; "Carried to P09") | D12 |
| The dot; one list; the third tab's rows and Help; a paused member's first tab; the account page (DM-126) | D10; D14; D13; **to P08.2** |
| Fewer primary buttons; back from a tab; no slide (AC1-A) | D6; D5 |
| The samples, C-10, the buttons that repeat a tab, the bar around the member's page (AC2's D2; BN2) | D15; D13; D5 |
| A new consent text gives no empty list (DM-135) | D13 |
| Three drawings split words; the order of the photos (the brand's third request) | D16: **settled**; D14 |
| Lines that go by what Glow offers, with N1 and N2 (DM-152, CN3) | AC3-B, its first part: **taken** |
| Before the chat's store takes a real transport (the [P11 plan](../testing/p11-deferred-acceptance.md), "The mobile chat client, when P11 connects it to Glow's API"): a whole list that leaves the open conversation out ends it, and a sign-out empties it (finding 3); and after an end the notice stands until the server has said that the conversation can be read (C2C2-X1) | AC3-B, with D11 (revision 4; AM21-43): **taken** |
| At the next change to the chat's store: a test over every snapshot, on what was typed after a final refusal (the [P06.2 brief](p06-2-chat-integration.md), "Carried to later changes") | AC3-B, in D11's form (revision 4; AM21-43): **taken** |
| The chat pages' view models, with every carried form (H-06; DM-38 to DM-42) | D11, AC3-D |
| The ranking record (H-04) | D18 |
| No number is ever shown (A01-R) | D7 |
| The sample's birth form still takes an unknown time ("Carried to P10") | D15: it goes with the sample |
| The small headings' length, and the token for a saved state (AC1-A) | D16: the brand's words; the first stays as AC2's pages have it |
| Sign-up's pages, the member's store and pages, the walks, the sessions: every other entry (AC2-C, DM-137) | **Stay.** Each is true but less exact than it could be, or ends by itself, or belongs to a page that AC3 does not change (DM-152, CN2) |

**Searched for by file name** (PF02-R30; revision 2): of the 57 files that AC3-A may change, 28 are named in the carried items, in 29 lines. What is open and due there stands above. The other lines are taken already, or speak of something that AC3-A leaves as it is. **For AC3-B** (revision 4): of the 104 files that it may change today, 14 are named in the carried items, the P11 plan and the briefs, in 20 lines. What falls due stands above. The sessions' entry (DM-137) is among what stays, since AC3-B changes no line of theirs. Two on the notifications go with P09.2, which brings the real permission, and two on the chat's sample go with AC3-E. The others are taken already, or stay by the last row.

## Review plan

Each session: the manager's verification; one full exact-head code and security review; any correction (D-07); the Dev Manager's pre-merge read. **Each review also attacks,** on a throwaway server with made-up members (PF01, P09; OD-123).

- **AC3-A's** looks above all for anybody who learns something of a person that they should not: a stranger, somebody blocked, unmatched, paused or hidden; a cause that can be told from another; a band of a pair that was never shown.
- **AC3-B's** looks for a request or an answer that reaches the next person on the phone, a like or a message that goes out twice or that nobody pressed, and for what a log or an artifact holds.
- **AC3-C's** looks for a private answer that shows against its switch, for what the two lists together give away, and for a word that promises more than the server does.
- **AC3-D's** looks for a message that is called sent and is not, a cause that the page gives away, and text that does more than stand there.
- **AC3-E's** looks for a check that was lost, and for a guard that became weaker.

## Classification expectation

Full scope for all five: code, tests, in AC3-A the contract and a migration, in AC3-E the workflow.

## Sessions

- **Revision 1** (1 January 2027, App Manager 21): the brief, for the Dev Manager's first read as DM-157.
- **Revision 2** (1 January 2027, App Manager 21): DM-157's 47 pairs (CS1 to CS14). Then the manager's own, from a trial of AC3-A on a copy of `main`: how the new answers look, one setting more under a like's rows, and what P07.2 needs (D2); which of the server's reads and types go with the samples (D15); more of AC3-A's paths, one carried entry and the search for them, and more of the tests that change; and the decided points said as decided. No decision changed.
- **Revision 3** (1 January 2027, App Manager 21), approved in DM-159, whose words stand in D2, D6, D7, D8, D13 and two checks: the brand's answer, each time by its rule's number: D3, D5 to D14 and D16, and under AC3-C and AC3-D what they take along with their checks. For a whole Recommended that Glow cannot give (D3), and for how the sheet saves (D8), the words are the Dev Manager's (DM-158, CT16). **The manager's own are these:** both lists are Discover's first page, so back from either leads out of the app (D5); where the line after a press stands when the card before it has gone too (D6); that a person's page stays open where no answer came (D7); that a set of everyone with one kind taken away holds the other three, and that a kind takes its finer answers out of both, the set and their own answers (D8); that what was typed outlives the end of a conversation until the page is left (D11); and AC3-B's check 4, AC3-C's checks 2 and 8, and AC3-D's check 9. The table of carried entries says what AC3-A took.
- **AC3-A** (1 January 2027): built from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-01-ac3-a-prompt.md), revision 1, on `claude/gracious-edison-6lavyk`, code head `8d9df9e`; its run passed, sixteen of sixteen jobs ([the record](../testing/evidence/2027-01-01-ac3-a-servers-part.md)). Verified and integrated by the manager, with [ADR 0005](../adr/0005-how-people-are-ordered.md) (D18) and the corrections that "Owned paths" names. **Its exact-head review** (1 January 2027) approves with nits. One small correction, **C1** ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-01-ac3-a-c1-prompt.md)), was built on `claude/zen-mccarthy-ll67cj`, code head `07af124`: the person's page looks again once the bands and the photos are there, and the tests that the review found missing are there (DM-159, CU1 to CU8). Its run passed, sixteen of sixteen jobs. Verified and integrated by the manager on 2 January 2027. Its delta review ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-02-ac3-a-c1-review-prompt.md)) finds it right, and nothing in the server's code to mend. Since Recommended holds 20, one case of the composed suite failed by chance. So a last correction of tests alone, **C2** ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-02-ac3-a-c2-prompt.md)), was built on `claude/hopeful-dijkstra-7xpgom`, code head `94a8ab3` (OD-21). Its run passed, sixteen of sixteen jobs. Verified and integrated by the manager on 2 January 2027. Its delta review ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-02-ac3-a-c2-review-prompt.md)) approves with nits, and nothing has to be mended: the pair that failed by chance failed 8 times in 60 without C2, and never in 40 with it. **PR83 merged** at `0c79fa8` on 2 January 2027.
- **Revision 4** (2 January 2027, App Manager 21): the files that AC3-B's session may change beside, and three follow-ups on the chat's store. Approved in DM-160.
- **AC3-B** (2 January 2027): built from [its prompt](../ephemeral/2027-01-02-ac3-b-prompt.md), revision 1, on `claude/blissful-keller-m5f8gr`, code head `8b30bac`; its run passed, sixteen of sixteen jobs ([the record](../testing/evidence/2027-01-02-ac3-b-the-client.md)). Verified and integrated by the manager on 2 January 2027, who found five points for its exact-head review ([its prompt](../ephemeral/2027-01-02-ac3-b-review-prompt.md)). **That review** (2 January 2027) asks for changes, and a correction, **C1** ([its prompt](../ephemeral/2027-01-02-ac3-b-c1-prompt.md)), comes before the merge. DM-160 has settled its form. It was built on `claude/cool-franklin-gam8hx`, code head `f8479b7`, in 59 lines, and its run passed, sixteen of sixteen jobs. Verified and integrated by the manager on 2 January 2027. Next: its delta review ([its prompt](../ephemeral/2027-01-02-ac3-b-c1-review-prompt.md)).
- **Revision 5** (2 January 2027, App Manager 21): one sentence of D8. Approved in DM-160.
- **Revision 6** (2 January 2027, App Manager 21): DM-160's eleven pairs for this brief (CW1 to CW3, CW7, CW8 and CW13). D4, D7, D11, D13 and D16 gain words, and so do AC3-B's check 3 and AC3-D's check 2.
