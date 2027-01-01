# AC3 — Discovery to conversation

- **Work ID:** AC3 (PF01 1.27, §8, "The app's real client"; the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), section 4.3, item 7).
- **Status: brief, revision 1, 1 January 2027, by App Manager 21,** for the Dev Manager's first read (D-07; DM-157). No prompt goes out before that read.
- **Owner:** Nathan Amthor, by the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 21. **Sessions:** five, one after the other, AC3-A to AC3-E, each started by Nathan in `Glow App - No Stream` or his Codex environment, each with its own pull request, full exact-head review and pre-merge read.
- **Starting point:** `main` at `e170b3e` (PR82). Every line cited below was read there. The brand's files were read in `amthorn78/glow-docs` at `18d60ac` (`docs/brand/interface.md`, version 0.5). That repository is private, so this brief names its sections and rules and quotes nothing new from them.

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

- **AC3-A, the server's part** (D2, D3). It shows one member something of another, and waits for no drawing.
- **AC3-B, the client.** Every request and what the app remembers, with two people who meet and talk without a browser. First of all the mend that waits for this item (DM-152, CN3). No screen.
- **AC3-C, Discover.** The tabs, both lists, the sheet, a person's page with the connection view, Like and Pass, and the resonance page.
- **AC3-D, Matches.** The list, the conversation, the way to end it, the dot and the notification settings.
- **AC3-E, the samples go.** Almost only deletion, with a list of what each deleted test held.

The client stands apart for the reason that it did in AC2: its review is about private data and repeated commands, and a screen's about what a person reads and can do. The server's part is its own, since its review attacks it on a throwaway server (PF01, P09). The last one is apart so that some 15,000 deleted lines stand beside no new screen.

**The alternative was three:** the server and the client in one, all screens in the next, then the samples. That saves two rounds of review. AC2-C built about twenty pages in one session and needed seven corrections.

### D2 — What the server gains (AC3-A)

- **Who a match is, in one read.** A list for the member alone, at most 200: for each match that they may still see, its ID and version, since when, the other person's **name**, whether it is open or read-only, the unread count and the time of the latest message. It is chat's own list (`route_reads.py`, `_list`), made in the same transaction and under the same locks, with three things more. So the app asks once for its one list, and never shows a match without a name or a conversation without its match.
  - **Newest first,** by the latest message, or by the match where there is none.
  - **A read-only one gives the name alone,** and is the same for every cause (OD-60, H). An ended match, a block and a deletion are not listed, as today.
  - **No text of a message.** The marker has none today, by rule (DM-22, 6.1), and the text stands with the provider.
- **A matched person's page, in one read:** the same card as in discovery, by the same switches (OD-60), with D3's bands. It is given only while the conversation is open. Otherwise it answers one refusal, whatever the cause.
- **Recommended is short, and Explore has the rest.** A new setting, `discovery.recommended`, says how many of the drawn people Recommended holds: 20 at launch, within fixed limits of 5 and 100. They are the best by the member's fit, as now. Everybody else who was not chosen stands in Explore.
- **Explore keeps its order for the day,** by a key like Recommended's (SV3-P's D5), worked out in Python after the draw. With more than 100 people left for a member, who is drawn still changes. **The key names the list,** so the two orders have nothing to do with each other: in one order, two lists with different fits would show where a fit ends (DM-123).
- **With it, A2's finding A2R-10:** `is_read_only` answers "no" for an entry that was never looked at. It refuses such an entry instead. The older projection, which always says `open` (`glow_domain/chat_projections.py`, line 77), goes, since tests alone call it.
- **No new command.** So M11 stays where it is, before P07.2 (DM-134).
- **`GET matches` and `GET chat/conversations` then have no caller in the app.** They stay for now, and AC3-E's prompt says whether they go.

**The alternative for the first point** is two reads that the app puts together, one of who and one of what was said. Each is simpler. They come from two moments, so a new match can stand there for a while without a name.

### D3 — The ten bands go through now, and are made up

**The question.** PF01 1.25 has AC3 build the connection view, in which a person can also look at a match in the other ways (OD-115). M09's line has it say "Not ready yet." until HDE answers. With that line alone none of the view is built in stage 1: no band, no order, no other way to look.

**Recommended: the app's own stand-in gives them.** The port has ten bands for each ready pair since SV3-P (`glow_domain/compatibility.py`), made up by a hash, and its sample refuses to start outside development and test (`sample_environment`; SV5's D4). So:

- Each card of a page, and a matched person's page, says `ready`, `pending`, `unavailable` or `unsupported`, and only with `ready` the ten bands by name. Never a number, and no word on who made them.
- They are worked out for the people on that page alone, at most 50, Explore's too. Nothing of them is stored or logged.
- One that is not ready leaves its card in place, which says so. Recommended's own rule stays: one pair that is pending or unavailable makes that whole list so (SV3's D6).
- **No line comes with them.** The port has none. The view then shows each band alone, as the standard has it (CV-4).

**What is left to the integration,** since HDE decides it (OD-80, OD-104): its lines, and whose line each person reads; what marks a result as out of date; what is kept, and for how long; and what a page may cost in pair reads (A07), which grows with Explore's bands.

**The alternative** is M09's line: every card and every view say "Not ready yet.", and the view is built with the integration. It costs nothing now, and nobody can take a made-up band for a real one. Nathan then sees the product's main screen for the first time in stage 2, together with everything else that is new there.

### D4 — What the app holds, and what it sends again

| Thing | Where |
|---|---|
| Both lists of people, and the one whose page is open | Memory, in one store beside the member's |
| The matches, the open conversation, and what is typed in each | Memory |
| The ID of this installation, for the notifications (D12) | The phone's secure storage |

- **Everything goes the moment the session does,** and belongs to the person who asked, as in AC2 (its D4): the sessions send for nobody else, and an answer reaches nobody who comes after them.
- **Nothing about another person** is written to the phone, logged, or put in an address or in a test's output.
- **The same press after no answer is the same command,** with its key and its bytes: a like, a pass, a message, an unmatch. What became of it is the server's answer to that.
- **`stale_version` on a like or a pass** means that the list is used up, or that this person is not for them any more. Nothing was saved. The app reads the list again by itself, says that it has changed, and **never sends the like again by itself.**
- **When it asks by itself,** only in front: the open conversation every 3 seconds and the matches every 30 while they are open, as the chat has it now (P06.2, point d); elsewhere in the app the matches every 60 seconds, for the dot; and all that is open once on the return. What these readings lock on a busy server is sized at P11 (its plan, the chat section).

### D5 — Three tabs, and the way back

- **Who has finished sign-up has the three tabs, always** (D13). Before that there are none (the standard, section 2).
- **Each tab keeps its place** while another one is open, and changing tabs does not slide. A person, a conversation and a form open over the tabs, without the bar, and close to where the person was.
- **Back** closes what is open. From a tab's first page it leads to Discover, and from there out of the app.
- **A start or a sign-in opens Discover** where the profile shows. Otherwise it opens what it opens today: the page that waits, while only Glow's own work is left, or the member's own page. The page that comes once, at the end of sign-up, leads to Discover.
- **An address opens a tab at most.** It never holds an ID, a name or a value. One that names a page over a tab, and that the app has not opened by itself, leads to its tab. A notification will open a conversation from inside the app (P09.2).
- **The member's own pages stay as they are,** with their own way from one to the next (`src/member/way.ts`). They stand in the third tab.
- **No new package.** The router that the app has brings tabs that keep their place (`expo-router/js-tabs`, 58.0.29). The bar is AC1-A's.

### D6 — The two lists

- **Recommended is read first,** also where somebody opens Explore and the app holds neither. So the two stay apart.
- **A list is read** when it is opened and none is held, when it has run out (30 minutes), after a like or a pass from it, after a save of the member's own that changes whom they see, and when they ask. While that runs the cards stay, and their buttons wait.
- **The order is the server's.** 20 people at a time, then "Show more people", a secondary button. It ends, and says so.
- **Each state has its own words:** nobody now; Glow is still preparing these; it could not load; it has changed; and, for somebody who cannot meet people now, D13's page.
- **On each card:** the placeholder of a photo, the name and the age, what they are looking for, their area without its ending (DM-132), and the band of the member's own first category, whatever that person looks for (the standard, 5.3). Like and Pass are both secondary there.

### D7 — A person's page, Like and Pass

- **It shows what the card's read gave:** the words about them, if there are any; what they are looking for, with the finer answers; gender, orientation and relationship status only where they show them; their area; and the connection view. An answer that the app's catalog does not know is left out.
- **The connection view** is the standard's section 5, all of CV-1 to CV-17. "Put first" has the four kinds with their categories from the catalog's `looking_for_answers`, never from the app. It opens on the member's own choice each time and saves nothing.
- **Like is the page's main button.** After either press it closes, and the list goes on.
- **A like that finds the other one's like** opens the page of a new match, with the way to the conversation. The other person finds it in their list (D10).
- **A matched person's page** has neither button. It is read anew each time it is opened (D2).

### D8 — Adding another kind of connection

- **The row on each list says what the server goes by:** the kinds in the member's "looking for" set (PP-8), or everybody where the set is everyone.
- **The sheet's boxes are that set.** What is ticked there joins the set **and** their answers, after those they have, so their priorities stay (OD-115). What is unticked leaves both, but for their last answer, which the server needs. What nobody touched stays, in each of the two.
- **Where the set goes with the answers** (`looking_for_follows`) one save does both. **Where it is their own, two go out: the set first, and the answer last.** The answer is what others see. If only the set arrives, nobody sees a change, and "That did not save" is true of all that shows. The next press sends the answer.
- **Right before it saves, the app reads the answers and the set again.** If either was changed on another phone since the sheet showed it, nothing goes out, and the sheet names it (AC2's D5). This is what SV2-S's review asked for (DM-133).

**One command for both** would end the case of two saves. It is a new command on the server, so M11 would come first. Not recommended for this.

### D9 — Your resonance

- **The standard's section 9, whole** (RS-1 to RS-9): one page, one save for all ten. The steps stand for the values that it names. **A row that nobody touched goes out as the server holds it,** also where its value lies between two steps.
- **Which answers a category at Off would hide** comes from the catalog's starting points, never from the app.
- **What the server says of itself decides what the page says:** the changes left and the time of the next one, in the phone's own time; whether the order and the hiding are on.
- **No way back to the starting point, and no "clear".** A member can set every step by hand. Giving Glow's mix back, so that it goes with later answers again, is a new command. It is carried, with M11 before it.
- **After a save both lists are old** and are read again as they are opened.

### D10 — One list of matches, and the dot

- **A row:** the placeholder, the name, and one line: a new match, as long as nobody has written; the unread messages in words; or the time of the latest one, in the phone's own time. A read-only one says only that no new message can be sent. It opens the conversation.
- **No line of a message stands in it,** since the server gives none (D2).
- **The page "match" of the samples goes.** To see the person, or to unmatch, stands in the conversation's menu, where Report and Block come with P07.2.
- **The dot** is there for an unread message, and for a match that this run of the app has not shown yet. The app keeps nothing of it, so after a restart an old match gives no dot. It stands in the list all the same.

### D11 — The conversation

- **The chat's client and store stay,** on a transport of Glow's own routes. What tied them to the samples goes.
- **A read-only conversation** keeps its history and has no field to write in. One line says that no new message can be sent, and never why (OD-60, H; DM-96). A refused message reads the list again, and the page says what that holds.
- **Times are the phone's.** Today they are shown in UTC (`src/chat/copy.ts`, `timeLabel`).
- **A message is shown as plain text.** An address in it is no link.
- **Unmatch** has the standard's sheet, and says that it ends for both and cannot be undone. Its command carries the match's version.
- **What the pages are given** (DM-38, option (c)). Today `display-rule.test.ts`, 750 lines, reads the types on the screens, and a list of ordinary changes gets past it (the carried items). **Proposed in its place,** since the pages are built anew:
  1. the list of matches and the conversation get rows of their own, each made in one file by naming every field. A row carries a mark that only that file can give, so the compiler refuses an answer of the server's in its place;
  2. a page imports its parts, its words, its rows and the one module that hands them to it, and nothing else. It holds no cast and no `any`;
  3. a test goes through the types of everything that those modules hand out, and finds nothing of the contract's in them, and no `any` or `unknown`;
  4. a test makes each row from an answer that brought more than it should. The row has exactly its named fields, each a text, a number, a yes or no, or nothing.

  **The manager tried it on a small copy** (1 January 2027; some 50 lines for the second and the third). 21 ways of getting an answer onto a page ring, such as in a group, a map, a callback, a class, by `Pick`, and as it came; and three wrong ways of making a row are refused. The right page stays quiet. Its first form missed a way, a type under `Readonly`. So the carried forms (DM-39, DM-40, DM-42) are each tried against it in AC3-D, and the record says which part stops it. One that none stops is a finding.

### D12 — The notification settings

- **The page of P06.3 comes over as it is,** on the real routes. The header that names the installation is new in the app's requests.
- **Permission and the device's push token are P09.2's.** Until then the run in a browser has a named stand-in for both, and on a phone the page says that this version cannot turn them on, as step 7 does for a photo.
- **A sign-out ends the registration on the server** (SV4's D23). The app adds nothing to that.

### D13 — Who cannot meet people now

| The member | What Discover shows |
|---|---|
| Paused | That they see nobody while the profile is paused, and "Resume profile" |
| Something is missing, or there is a new consent text | What their own page says at its top, with the same button (DM-135) |
| Glow is still checking | The same, with nothing to press |
| Restricted or removed | No tabs: the closed page, as today. **A restricted one has the way to their matches there,** where they can read and end one (BN2) |

- **Discover goes by completion,** which the app holds anyway. Where discovery answers `forbidden` and completion says that all is well, completion is read again.
- Matches and You are open to everybody with tabs. So no button that repeats a tab is needed any more.

### D14 — The third tab

- **Its rows:** Profile, Photos, Preferences, Your resonance; Notifications, Your consent, Help and about; then Pause and Sign out.
- **A member chooses their first photo:** one button under each other photo that shows. The server and the app's store can save an order since AC2-A, and a card shows the first photo alone. Dragging would need a second way (A-7), and this one gives any order when it is pressed more than once.
- **Help gains one page** on the four bands and the ten categories. Its words are drafts of the brand's, and Nathan approves them first.
- **Changing the address or the password goes to P08.2,** which builds the rest of the account's page, its deletion. Nobody signs in to a served Glow before the sign-in package is raised (DM-108), so nothing waits for it here. The server has the routes since SV1, and asks for the password again before an address changes.

### D15 — The samples go (AC3-E)

- **In the app:** `fixture` mode, its screens, stores and adapters, the development page, and the 116 rendered cases. The reader of a chosen photo moves to the member's own pages. The mode's variable takes one value, and the guards on development stay.
- **What they showed and the server cannot** is shown by answers given at the network's edge, in the browser's run: a band of each kind for each place, one category alone, a list that is not ready, an answer with a field too many. No sample stays in the app for that.
- **On the server (C-10):** `discovery`, `discovery_fixtures`, `interactions`, `interaction_fixtures`, `eligibility_facts` and `pair_evaluation` in `glow_domain/`. Only tests import them, or they each other. They go with those tests, and with their rows in the server's list of samples (`glow_server/adapters.py`, `OTHER_SAMPLES`). `fixture_coherence` is also used by one class of `provider_fixtures.py`, whose other parts stay, since proofs and stand-ins use them. The prompt sweeps each first, and says what becomes of that class.
- **The record lists every deleted test,** with where its point is held now, or why it goes.
- **Not in it:** the served runtime's development route with its smoke job, which goes with that runtime (stage 2).

### D16 — What the screens say, and what the brand is asked for first

The view of a match, the pages of people and the resonance page are drawn and approved (the standard, sections 5, 5.5 and 9). The list of matches, the conversation, the page of a new match, the sheet of an unmatch and the notification settings are drawn since November. **AC3-C and AC3-D wait for the brand's answer to these, asked once:**

1. Three drawings split words at 320 points with text at 200%.
2. How one goes from Recommended to Explore and back. No drawing shows it.
3. The list of matches without a line of a message, with a new match, a read-only one, and its states.
4. A read-only conversation, and a matched person's page.
5. Discover for somebody who is paused or lacks something (D13).
6. The sheet for another kind where the set is everyone, where a last answer stays, and where a finer answer goes with its kind.
7. The choice of the first photo (D14).
8. Nathan's word on the lines for the ten categories and the four bands, which the resonance page and the help need.
9. What is said after a like, a pass and an unmatch, and where an answer was lost. A pass is for good at launch (OD-60, R), so its button says so to whoever hears it, or the page does.

AC3-A and AC3-B need none of it. So the brand can draw while AC3-A is built (D-06).

### D17 — The journey in CI

- **Without a browser** (AC3-B): two made-up members sign up, find each other, like, match, write, read and end it; with answers lost at each step, a pause in the middle, and a third person who reaches nothing of theirs.
- **In a browser** (AC3-C, AC3-D): the same two, each in a browser of their own.
- **The time.** App journey checks took 9 minutes 46 seconds on `main` at `e170b3e`, in a job of 30 that keeps 17 for a slow install. If a usual run goes past 12 minutes, its two parts become two jobs. AC3-E gives back nearly 6 minutes of the Mobile job.
- **Nathan sees each new screen** (DM-126, BM12), from that browser, with made-up people.

### D18 — The record of how people are ordered

`docs/adr/0005`, which P05 owed: what orders Recommended and what never does; the day's key; Explore; the size; the zero rule; where a band comes from and what is kept of it; and what waits for HDE. The manager writes it, with AC3-A's pull request.

## What each session builds

### AC3-A — The server's part

Checks:
1. The list names each match that the member may still see: open, read-only for each cause, a new one and one with messages, in D2's order, and never more than 200. **A read-only one is the same for every cause.** An ended one, and another member's, are never there.
2. A matched person's page is given while the conversation is open, and answers one refusal otherwise: for each cause, after an unmatch, a block and a deletion, for a stranger's match and for one that does not exist. Every switch that somebody has turned off holds.
3. Bands: ten or none, for each answer of the port, on a first page, a later one, in Explore and for a match. None is stored or logged, which the suite's own search shows. Outside development and test the sample refuses.
4. With 60 eligible people Recommended holds 20 and Explore the other 40. The setting's limits hold, and its publication makes open lists stale.
5. Through ten likes and passes in Explore the others keep their order. That order and Recommended's share no key.
6. `is_read_only` refuses an entry that was not looked at (A2R-10).
7. Each new check fails once without what it is for. No earlier test changes that the prompt does not list.

### AC3-B — The client

Checks:
1. CN3: a line goes once Glow offers something else, with the two tests that C7's review misses (N1, N2).
2. Two people on one phone: nothing of the first one's reaches the second, with a request on its way at each moment.
3. Each command in each row of D4: taken, known already, lost, refused, stale.
4. The sheet's two saves, lost after each, and with a second phone that changes either.
5. What the app asks by itself: how often, one at a time, and nothing while it is away.
6. D17's run without a browser, in CI.
7. Nothing of a person in a log, an address, a file or the run's output, by the job's own searches.

### AC3-C — Discover

Checks:
1. Each tab keeps its place; back, and every address, as in D5.
2. Both lists in each state. Like, pass, a match, a lost answer and a used-up list, from a card and from a person's page.
3. The connection view holds CV-1 to CV-17, with a screen reader's order, and no number anywhere.
4. The sheet and the resonance page, with a second phone; the last change of a day, in a time zone behind UTC.
5. Discover for each member of D13.
6. Each page at 320 points with text at 200%, and the standard's list A-1 to A-10.
7. The walks of AC2 take the two new forms.

### AC3-D — Matches

Checks:
1. The list, the dot and each state; the times in the phone's own zone.
2. A conversation from the first message to an unmatch, in two browsers; read-only for each cause, with one line.
3. What the chat's own tests hold today holds still: the read position, older pages, a lost send, a revocation (`store.test.ts`).
4. D11's four parts, each with its reversal, and the carried forms.
5. The notification settings on the real routes.
6. Each page at 320 points with text at 200%, and A-1 to A-10.

### AC3-E — The samples go

Checks:
1. Nothing in the app reaches a sample, and the word `fixture` names no mode.
2. The list of deleted tests is whole, by script, and the manager can follow each line.
3. What the browser's run shows by answers at the edge covers what D15 names.
4. The release guards refuse what they refused before.

## Owned paths

Each prompt names them by file, after its own sweep (PF02-R23, R25). By area:
- **AC3-A:** `services/api/glow_discovery/`, `glow_chat/route_reads.py`, `contract.py`, `views.py` and `urls.py`, `glow_domain/profile_settings.py` and `chat_projections.py`, one migration for the new setting (0021), their tests; `packages/contracts/` with what `npm run generate` writes; the discovery, chat and composed suites; the guides that it makes untrue.
- **AC3-B:** `apps/mobile/src/` (`api/`, `account/client.ts`, `member/way.ts` and the sheet's save in `member/`, a new folder for people, `chat/` and `notifications/` but for their screens), `apps/mobile/journey/`.
- **AC3-C and AC3-D:** the screens of those, `src/app/`, `src/components/`, the member's page and its rows, the browser's journey.
- **AC3-E:** what D15 names, the Mobile job's steps in the workflow, the README, `docs/architecture/`'s guides to the samples.

**Manager-owned:** `docs/continuity/`, `docs/planning/`, `docs/pf-canon/`, `docs/operations/ci-and-branch-policy.md`, `AGENTS.md`, `CLAUDE.md`, and the ADR.

**Not in it:** a new dependency; HDE, its adapter or any call; a staff route; a provider; the sessions' store (`src/account/sessions.ts`).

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
| A2R-10, the mark that is missing | D2, AC3-A |
| A2R-12, a deletion that reads as no unmatch | **Stays with P08.2.** The app calls no route that gives one match's state |
| The dot; one list; the third tab's rows and Help; a paused member's first tab; the account page (DM-126) | D10; D14; D13; **to P08.2** |
| Fewer primary buttons; back from a tab; no slide (AC1-A) | D6; D5 |
| The samples, C-10, the buttons that repeat a tab, the bar around the member's page (AC2's D2; BN2) | D15; D13; D5 |
| A new consent text gives no empty list (DM-135) | D13 |
| Three drawings split words; the order of the photos (the brand's third request) | D16; D14 |
| Lines that go by what Glow offers, with N1 and N2 (DM-152, CN3) | AC3-B, its first part |
| The chat pages' view models, with every carried form (H-06; DM-38 to DM-42) | D11, AC3-D |
| The ranking record (H-04) | D18 |
| No number is ever shown (A01-R) | D7 |
| The sample's birth form still takes an unknown time ("Carried to P10") | D15: it goes with the sample |
| The small headings' length, and the token for a saved state (AC1-A) | D16: the brand's words; the first stays as AC2's pages have it |
| Sign-up's pages, the member's store and pages, the walks, the sessions: every other entry (AC2-C, DM-137) | **Stay.** Each is true but less exact than it could be, or ends by itself, or belongs to a page that AC3 does not change (DM-152, CN2) |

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
