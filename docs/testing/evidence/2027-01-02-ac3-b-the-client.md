# AC3-B: the client, with two people who meet and talk without a browser (evidence)

- **What this is:** the record of AC3-B, the second of AC3's five sessions ([the brief](../../planning/ac3-discovery-to-conversation.md), revision 4: D1, D4 to D13, D17, "AC3-B"). It built the app's client: every request that AC3's screens will need, and what the app remembers of other people. No screen, and no word that a person reads. Nothing deployed or served, no provider and no HDE called, every person made up.
- **The prompt:** [`docs/ephemeral/2027-01-02-ac3-b-prompt.md`](https://github.com/amthorn78/glow-dating-app/blob/2f149b9df3c0c50cb5b5853ae442c16773a2e01e/docs/ephemeral/2027-01-02-ac3-b-prompt.md), revision 1, at `2f149b9df3c0c50cb5b5853ae442c16773a2e01e` of `claude/practical-maxwell-nw906f`. `main` was `0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f`, and still is at the push.
- **The branch:** `claude/blissful-keller-m5f8gr`, the name this session was given. **Code head:** `8b30bac32c178823a9a00f3ffdf0722c0f78ad43`. The two commits after it, the app's `README.md` and this file, change Markdown alone.
- **Outcome:** all nine parts built; every check below green; the run of record on the code head passed, sixteen of sixteen jobs. Nothing stopped the work. Two earlier tests changed beyond the prompt's table, and one file was moved to stay inside the owned paths; both are under "Earlier tests changed" and "Limits and deviations".

## The session

- **Where:** Nathan's cloud environment `Glow App - No Stream` (its one variable name: `CLAUDE_CODE_AUTO_COMPACT_WINDOW`). Python 3.14.11, Node 24.19.0, npm 11.9.0, from the pinned toolchain.
- **Names found, values never read:** none of `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY`; none beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present (OD-76): `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`.
- **How commands ran:** each repository command in an environment that began empty (`env -i`, with `PATH`, `HOME`, `LANG` and the command's own names); installs and the scans' downloads added the proxy and CA names.
- **The start gate** passed line for line: the prompt's commit checked out, its echoes, no evidence file with `ac3-b` in its name, no diff.
- **GitHub** was read with `gh api` (REST), the route this session has. No pull request, comment or review; nothing in Notion. Nothing is quoted from `amthorn78/glow-docs`.
- **Two parts were built by forks of this session,** each in a worktree of its own, and their commits picked onto the branch: Part 4 and Part 6. Each ran its own reversals; this session read their diffs and ran the whole suite over the result.

## What was built, and why

**Part 1. CN3, with N1 and N2** (`aa6958f`). `src/member/way.ts`: `glowHolds` and `goesBy` also take what Glow offers: the consent texts' versions, and each field's list with whether it may be narrowed. So a line goes once Glow offers something else, and not only once the member's own values change (DM-152). N1 renames a test that said more than it showed; N2 adds the two that C7's review missed.

**Part 2. The requests** (`f433056`). `src/api/glow-api.ts`: a page of a list, a like and a pass, a matched person, the matches, an unmatch, a conversation's page, a message, the read position, and the notification settings' three routes; the priorities join the member's own reads and commands. Each answer is read by the generated validators and must be about what was asked for: another list, person, match or conversation is a fault. `src/account/sessions.ts` gains one public method, `other`, over the same private `#send`, and no other line changes: whose a request is has to be said, and nobody is taken for it.

**Part 3. Two lists and one person** (`77a142e`, `9c10892`). The new `src/people/people.ts`, in memory alone. Recommended is read before Explore wherever none is held that the server would still take a like from, since the server leaves out of Explore whoever stands in a fresh Recommended. A list's age counts on the app's own clock from the moment its request went out. A save of the member's own makes both lists old, by a new hook of the member's store (`onSave`); a photo's grant and the photos' order do not.

**Part 4. Another kind of connection, and the priorities** (`b076beb`, `8b30bac`). `Member.saveKinds` and the sheet's values in `src/member/show-me.ts`; the priorities as one command in `change.ts`. Where the "looking for" set goes with the answers, one command does both; where the set is the member's own, the set goes first and the answer last, each only where it changes something, and both are read again right before each command.

**Parts 5 and 7. Matches and conversations; what the app asks by itself** (`91e7834`, `d61c70b`). `src/chat/store.ts` now runs on two compositions: the samples' (`samples.ts`) and Glow's own routes (`server.ts`, `server-transport.ts`). D10 and D11: what was typed is kept for each conversation; a refused message reads the list and goes by it; read-only keeps the history and takes the field away; a whole list that leaves the open conversation out ends it; after an end the notice stands until Glow says that the conversation can be read. `src/account/account.ts` tells every store, and not the member's alone, that the session is good and whether the app is in front (`Told`). The two parts share a commit because the store's intervals and its owner are one change.

**Part 6. Notification settings** (`5cd67b5`, `b2b8204`, `78c93bb`, `8503660`). `src/notifications/server.ts` on the real routes; `installation.ts` draws this installation's ID once, by the function that the phone gives, and keeps it in secure storage as `glow.installation`, in the form of the app's other entries. A phone has no permission or token to give yet, so turning a kind on there says that this version cannot; a run against the server is given a named stand-in (`stand-in.ts`). A sign-out sends nothing: the server ends the registration of a session that ends.

**Part 8. Two people, without a browser** (`b37c274`). Nine cases in `journey/member.test.ts`, before its last one. The ledger learns each message's text and the IDs of profiles, matches and the installation, as four new kinds in `journey/scan.ts`.

**Part 9. The guides and this record.** The app's `README.md`: a new section on what the client holds of other people, whose it is and when it goes, the table of files, what goes out by itself, and the run.

## The brief's seven checks

| Check | Shown by |
|---|---|
| 1. CN3, N1, N2 | `member/over.test.ts`: "CN3: a line goes once Glow offers something else: …", "a thing that can no longer be read ends no line" (N2), and the renamed case (N1). `member/everyone.test.ts`: "step 4: the genders are cleared, …" and the source test of the screen's condition (N2) |
| 2. Two people on one phone | For each request, somebody else signs in before it goes out, while it is on its way, and while its answer is being read: `people/person.test.ts` (a page, a like, a pass, a matched person), `chat/server.test.ts` (the matches, a page, a message, the read position, an unmatch; and a fourth moment, as the press begins), `notifications/person.test.ts` (a reading, a registration, a save), `member/priorities.test.ts` and `member/kinds.test.ts` (the priorities, the sheet). "a sign-out empties everything at once, before anything is sent" in each store. `api/glow-api.test.ts`: "any other request goes through the sessions: for whoever asks and for nobody else" |
| 3. Each command, in each row of D4 | A like and a pass: `people/press.test.ts` (taken; known already; lost, in two forms; lost, then changed by somebody else; refused; "after any save of the member's own … the next like is taken at the first press"). An unmatch and a message: `chat/server.test.ts`, `chat/kept.test.ts`, `chat/store.test.ts`. The priorities: `member/priorities.test.ts`. The sheet's two: `member/kinds.test.ts`. A registration and a save: `notifications/commands.test.ts`. Nobody in both lists: `people/people.test.ts`, two cases. **The read position** has no key and no version: see "Limits" |
| 4. The sheet | `member/kinds.test.ts`, 39 cases: both saves lost after each, a second phone that changes either, another set in the way, and each case of D8's boxes |
| 5. What the app asks by itself | `chat/server.test.ts`: "what the app asks by itself: the open conversation every 3 seconds, the matches every 30 while they are open and every 60 elsewhere, …", "one at a time of each kind", "each reading that the app makes by itself goes out as the app's", "nothing … before the server has said that the session is good". `people/people.test.ts`: "a list runs out after its 30 minutes …; away, it waits for the return", "one reading of a list at a time", "what the app asks by itself goes out as the app's". `notifications/server.test.ts`: "… after two refreshes without an answer it does not go out, and no third refresh does" |
| 6. D17's run, in CI | The nine new cases of `journey/member.test.ts`, in "App journey checks" of the run below |
| 7. Nothing of a person in a log, an address, a file or the output | The job's own scans, with the four new kinds, over the run's output and the server's log; `journey/scan.test.ts`; the last case, on secure storage; `notifications/installation.test.ts`, "nothing that can be printed holds it" |

## Earlier tests changed

**Beyond the prompt's table, listed first:**

1. **`src/account/routes.test.ts`,** "no sample back-end can be reached from the second root or its screens". It took every file of `src/chat/` and `src/notifications/` for a sample. Since D11 and D12 put the chat's and the settings' client and store on Glow's own routes, `createClient` imports them. The test now names ten files that are no samples (`CONVERSATIONS`, `SETTINGS`), as it named the photo reader's four, and gains an assertion that each named file is reached. Every other file of the two folders is still refused. Four reversals show that it still rings: the chat's store importing the samples' authority, the second root reaching the samples' composition of the chat, the settings' store importing a sample, and the server's composition importing the samples' context. **This is more than the words of one old value,** so it is for the manager and the review to weigh: the rule "`server` mode reaches no sample" stands, and what counts as a sample is now said by file for these two folders.
2. **`src/member/without.test.ts`,** "for each kind of change, the command made without a thing that it needs is another one, …". Its table is typed over every kind of change, so the new kind `priorities` needs a row, and the read names `priorities`. Added lines alone; no value of an assertion changed.
3. **`src/notifications/fixture-scope.test.ts`:** its docstring alone, which said that the module is fixture-only. No assertion changed.

**From the table:** `member/everyone.test.ts`, "step 4: the genders are cleared, …" (the short line, by CN3); `member/over.test.ts`, a name (N1); `chat/store.test.ts`, the six cases of CX9 "through a send's refusal" and "a retryable failure keeps the draft empty …; a refusal that ends access drops it" (D11: a refused message reads the list first); `journey/member.test.ts`, the last case (the installation's ID, and nothing else); `journey/scan.test.ts`, the kinds. `member/change.test.ts` did not change.

## Carried entries

| Entry | What became of it |
|---|---|
| Lines that go by what Glow offers, with N1 and N2 (DM-152, CN3) | **Taken,** Part 1 |
| The P11 plan, finding 3: a whole list that leaves the open conversation out ends it, and a sign-out empties it | **Taken,** Part 5: `chat/kept.test.ts`, "a whole list that leaves the open conversation out ends it at once, before any read of its own; one that is full says nothing by that"; `chat/server.test.ts`, "a sign-out empties everything at once" |
| The P11 plan, C2C2-X1: after an end the notice stands until the server has said that the conversation can be read | **Taken,** Part 5: `chat/kept.test.ts`, "after an end the notice stands, with nothing to write in, while a read is on its way", and "a read after an end that fails without an answer leaves the notice" |
| The P06.2 brief: a test over every snapshot, on what was typed after a final refusal | **Taken,** in D11's form: `chat/kept.test.ts`, "after a final refusal, what was typed stands once in every snapshot, in the field or beside it" |
| The P11 plan, finding 6: the authority signal's request volume | **Left.** Glow's own routes have no authority signal: the store reads the list at its intervals and nothing per change. The volume is under "What goes out by itself" |
| The P11 plan: the read position's starting point (C2C1-X1), and cursor commands across a revocation (C2C2-X2) | **Left,** unchanged: the client relies on the server's rule that a position moves forward only |
| The P11 plan: a retry refused after its first attempt committed (P06.2-F, finding 4) | **Left, and it is the server's.** See "What the review must know", the last way of sending twice |
| The P11 plan: a revocation also drops a list read begun after the change that led to it (F3) | **Left,** and narrower now: after an unmatch's final refusal and after a refused message the store reads the list at once |
| The chat pages' view models (H-06) | **Left,** D11, AC3-D |

## What goes out by itself in one minute of an open app

Only while the app is in front and the server has said that the session is good; each as the app's own, one of each kind at a time.

| Where the person is | Route | In one minute |
|---|---|---|
| A conversation open | `POST /api/v1/chat/history` | 20 |
| | `GET /api/v1/chat/matches` | 1 |
| | `POST /api/v1/chat/read-cursor` | none by the clock: one as the person reads a newer message of the other one |
| The matches open | `GET /api/v1/chat/matches` | 2 |
| Anywhere else, while something listens for the dot | `GET /api/v1/chat/matches` | 1 |
| A list of people open | `POST /api/v1/discovery/page` | none. One as it opens, as it runs out (30 minutes, less ten seconds), after a like or a pass from it, and after a save of the member's own; two where Explore needs a Recommended first |
| The settings open | `GET /api/v1/notifications` | none: one as the page opens |
| The app away | | nothing of these |

**At this head no screen of the app listens to any of these stores,** so in the running app none of it goes out yet: the numbers are the stores', by their tests on the app's own clock. The member's own questions are AC2's and unchanged.

## The reversals

Each in a copy of the checkout, with the suite run over it. The number is how many tests fail.

- **Part 1:** a page does not go by what Glow offers (2); a thing that can no longer be read ends a line, and the screen's old condition at step 4 (each fails its test; their counts were not kept).
- **Part 2:** a request without its person (1); an answer of another match, person or collection taken (1); the installation's header on another route (9); an ID that is none in a path or a header (1); a reading sent as the person's lifts the stop after two refreshes (1).
- **Part 3:** a save that Glow took is not told (3), nor one whose answer did not tell (1); an answer taken without looking whose it is, a page (1) and a like (**0**, below); a like sent again by the app after `stale_version` (3); the same press with a new key after no answer, a like and a pass (4); Explore read without Recommended (5); somebody in both lists (1); somebody who comes into Recommended stays in the Explore that is held (3); a list kept after a save (4), after 30 minutes (4), by the server's time with a clock that is wrong (1), and after a clock went back (1); a place lost as the list is read again (1); more than 50 at once (1); a reading by the app sent as the person's (1); two readings of one list at once (14); a reading while the app is away (1); a list read again and again after it could not load (1); a like that goes on after its person has gone (2); a matched person's page kept after it is left (2), asked for again and again after `state_conflict` (1), a refusal told from a failure (1); `forbidden` with the lists kept (3); a photo's order makes the lists old (1); the line's place by a number (1).
- **Part 4** (the fork's): the set sent last (12); the answer sent though nothing of it changed (8), and the set (5); a change on another phone written over (4); the same press with a new key after no answer, for the set, the answer and the priorities (6); a row of the priorities that nobody touched goes as a step of the page (13); two commands although the set goes with the answers (3); the answers and the set not read again before the second command (3); their last answer taken away (2); a kind leaves without its finer answers (5); a sheet with nothing chosen is sent (1); the day's limit told without its time (1); an answer that Glow no longer offers goes out (1); what shares the preferences' version is not read again (4); a set in another order taken for a change (1); a kind added before the answers that they have (10); the sheet goes on for whoever is there by then (6).
- **Parts 5 and 7:** a draft lost as another conversation opens (1), and a message without an answer (1); a refused message that ends a conversation by itself (8), or goes by a list made before it (1); a conversation that the list leaves out stays open (9); a full list that leaves it out ends it (1); something to write in after an end (2); a failed read after an end takes the notice away (1); something to write in a read-only conversation (1); what was typed lost at the end (9), or kept after the page is left (3); the end and the text in two snapshots (1); the store not told whose it is (18); the owner's end in two snapshots (1); an unmatch with a new key after no answer (4), that ends the conversation before the server has said so (6), with another version than the match's own, and a message with it (7), taken although the match still stands (1), refused without a reading of the list (2); the matches and the conversation read as the person's (1, 1); two readings at once (2, 1); a reading while the app is away (7), or before the session is good (1); the matches every 30 seconds elsewhere too (1), or though nobody listens (2); the dot without the unread messages (1), forgetting what the list has shown (1), for a match in which somebody has written (1).
- **Part 6** (the fork's): the ID drawn twice, by two uses at once (1) and at a later start (3, and 4 in the entry's new form); drawn although the storage could not be read (2); used although the storage did not take it (3); an entry or a drawing that is no ID taken (1, 1, 1); the ID named in a state (27), in a field that can be printed (1), in an error (2); an answer's refusal taken without looking whose it is, for a reading, a registration and a save (3, 2, 2); a reading after a stale answer that goes out for whoever is there (3); a save handed on for somebody who has gone (5); a reading that goes on after the phone's storage (9); a page's reading sent as the person's (4); the same press with a new key, a save (4) and a registration (5); another press sending the kept command (1); a refused command kept (2); the first person's command kept for the second (3); a sign-out that sends a revoke (25), or leaves what the store held (32); a version with no stand-in asking the platform (3).
- **Part 8:** each of the four kinds taken out of the scan (2 each); a ledger that does not learn a message's text fails the job's own scan of the run.
- **Five fail no test,** and each is said here as it is. In each the store's own look at who is there is taken away, and the sessions still answer `signed_out` for whoever has gone, so nothing reaches the next person: an answer taken without looking whose it is, for a like; and, in the settings, for a reading, a registration and a save, and the save after a registration's answer. The same holds for the chat's guards after each snapshot where only a sign-out happens between. Two layers hold these; no test tells the two apart.

## The checks

| Check | Result |
|---|---|
| The trusted classifier, `change_scope.py` of `main` (`0c79fa8`), extracted outside the checkout, `python3 -I`, full SHAs, `--merge-base` | `"full": true`, `behavior-or-empty`; one merge base, `main`'s head |
| The diff against the prompt's commit | 58 files, all in `apps/mobile/src/{api,people,chat,notifications,member,account}` and `apps/mobile/journey`; with the records commits also `apps/mobile/README.md` and this file |
| `npm run check` | typecheck and lint clean; **2,647** unit tests pass (2,413 before) |
| `EXPO_OFFLINE=1 npm run check:expo` | "Dependencies are up to date" |
| `EXPO_OFFLINE=1 npm run export:development` | exported, both platforms |
| `python3 scripts/security_scan.py static` | exit 0 |
| `python3 scripts/security_scan.py secrets`, before the push | exit 0, "Secret findings: 11", all accepted |
| The rendered suite | in CI alone, as the prompt says |

**The local run** (iteration, not evidence). A throwaway PostgreSQL 16.16 from a local binary, on loopback, with generated values (the workflow pins the 17.11 image, which this session could not pull); migrations by the proof's own command; the proof's `composed-serve`. `npm run test:journey`: 33 cases in 107 seconds at the prompt's commit, and **42 of 42 in 142 seconds** at the code head, with the scan clean over the run's output and the server's log and output. The database, its files and the ledgers were removed afterwards. The proof's `composed_scan` did not run locally: it expects a file of the job's own directory.

## The run of record

[Foundation, run 53303919902](https://github.com/amthorn78/glow-dating-app/actions/runs/53303919902), on the push of `8b30bac32c178823a9a00f3ffdf0722c0f78ad43`, first attempt, never run again: **success, sixteen of sixteen jobs,** and the gate printed "Application checks passed". It began at 13:28:41 UTC on 2 January 2027 and ended at 13:41:06.

| Job | Duration |
|---|---|
| Change scope | 7 s |
| Secret search | 10 s |
| Security scans | 7 s |
| API artifact checks | 21 s |
| API checks | 2 min 43 s |
| API mobile smoke | 1 min 40 s |
| Stream proof checks | 1 min 20 s |
| **Mobile checks** | **8 min 22 s**, of which the rendered suite 5 min 23 s |
| **App journey checks** | **9 min 29 s** |
| Database proof checks (identity) | 2 min 35 s |
| Database proof checks (composed) | 5 min 24 s |
| Database proof checks (profile) | 6 min 26 s |
| Database proof checks (discovery) | 7 min 23 s |
| Database proof checks (ordering) | 9 min 54 s |
| Database proof checks (chat) | 12 min 6 s |
| Foundation gate | 4 s |

**App journey checks,** from its log: the run without a browser took 2 minutes 24 seconds, **42 cases, 42 passed,** none skipped or cancelled. Its scan looked for 311 tokens, 22 passwords, 19 codes, 19 addresses and, of the new kinds, 4 messages, 4 profiles, 1 match and 2 installations, and found none in the output; the job's own secrets were found 0 times. The journey in a browser took 4 minutes 1 second, and the server's own log held nothing of the run. The job took 9 minutes 46 seconds before this work (the prompt's number), so D17's limit of 12 minutes stands with room, and the run needs no split.

## What the review must know

**Ways looked for of reaching the next person on the phone,** and what was found:

1. **A request that goes out for whoever is there.** Each store hands the sessions the person that it was told of, and never asks who is there now. Found and mended in the settings' store (the fork): after a stale answer, its reading went out for whoever had come.
2. **An answer that arrives after a sign-out.** Each store looks at who is there after every wait. Found: none that a test could reach. The sessions answer `signed_out` first, which is why five reversals fail no test.
3. **A listener that signs the person out while a store shows something.** Found and mended in the chat's store: `unmatch` said `done` after a listener had signed the person out in the middle of its snapshot. The end now says `done` in its own snapshot, the owner's change is one snapshot, and every request is guarded after each snapshot that comes before it. The settings' store has the same test at each moment at which it shows something.
4. **Something kept across people:** a like or a message without an answer, what was typed, the dot's memory of what the list has shown, a kept command of the settings. Each is emptied as the sessions tell the store, before anything is stored or sent.
5. **Something of a person written down.** Nothing of another person is stored, logged or put in an address. A matched person's address is made from the match's ID alone. The one new entry in secure storage is the installation's ID, which names the phone and no person. It is held in private fields, a request's arguments and one header, and in no state or error.
6. **The samples' code reached from `server` mode.** See `routes.test.ts` above.

**Ways looked for of sending something twice, or that nobody pressed:**

1. **A repeat with a new key.** After no answer the same press is the same command, with its key and its bytes: a like, a pass, a message, an unmatch, the priorities, the sheet's set and answer, a registration and a save.
2. **A command by the app itself.** A like is never sent again after `stale_version`. The priorities and the sheet's set go through the member's store, and so by AC2's rule: after `stale_version` one new command goes by itself, only where nothing that the person touched has changed. The read position goes as the person reads, with no press: that is P06.2's rule, which the brief keeps.
3. **A message refused after it had arrived.** The server checks the match's version before it looks whether it knows a message (`glow_chat/contact.py`). So a message that arrived, whose answer was lost, and whose match's version moved before the repeat, is refused. By D11 the store then reads the list, and where that says open, the words stand in the field again. **A second press would send the same words twice.** The history shows the first one by then. The client cannot tell this case from any other refusal; the P11 plan carries it for the server.

**Also:** the chat's store is shared with the samples until AC3-E, so two rules of D11 reach the samples' screens now: a refused message there reads the list first, and after an end the notice stays while a later read runs. The rendered suite in CI holds those screens.

## What this session decided by itself

- **Who asks.** A list that opens, and every reading on a timer, goes as the app's; a reading or a command that a person asks for goes as theirs. The read position goes as the app's.
- **Lists.** A list that could not be read counts as old. A removed photo makes both lists old; a grant and an order do not. The list counts as run out ten seconds early. A list read again asks for as many as stood there, at least 20 and at most 50. Explore is not read where Recommended could not be. A like on a list that is not good first reads it. A like without an answer is dropped once its person stands in no list.
- **The member's store** gained `shows`, so that a refused list can ask completion once more (D13), and `onSave`.
- **The chat.** The matches are read every 60 seconds only while something listens and the session is good. A list of 200, the server's bound, says nothing by leaving a conversation out. Read-only drops a message that could be tried again. The server's transports wrap each validated answer in an envelope with a made-up request ID, since the client's boundary reads one.
- **The sheet** (the fork). An outcome type of its own. Where no kind would be left among the answers, the first kind stays with its finer answers: the brief says "their last answer", and the server needs a kind.
- **The settings** (the fork). The state's key `cannot`; `createClient` takes the drawing function and the stand-in as options; an entry in secure storage that is no ID of this form blocks the settings, and nothing is drawn over it.
- **Commits.** Parts 5 and 7 share one; Parts 4 and 6 were built by forks.

## Limits and deviations

- **A file moved to stay inside the owned paths.** The fork's new `src/member/kinds.ts` is not among the files that the prompt names in `src/member/`. Its contents stand in `show-me.ts`, which is named (`8b30bac`). The history holds the earlier file.
- **The read position** carries no key and no version, so it has no "known already" and no "stale". Shown: taken, lost and sent again after the next read, refused (which ends the conversation, as a refused reading does), and somebody else at each moment.
- **Expo's `uuid`.** The SDK 58 reference lists `uuid` on `expo` for Android, iOS, tvOS and Web, and describes no method. `uuid.v4()` was read in the installed source. No phone has run it.
- **No phone, and no browser here.** The rendered suite and the pinned database ran in CI alone.
- **The harness's line that takes a message's text** has no unit test: the harness needs the run's environment. The job's scan is its check.
- **The journey's time:** 9 minutes 29 seconds for the job, against D17's limit of 12. The nine new cases add about 35 seconds to the run without a browser.

## Manager verification of AC3-B

App Manager 21, 2 January 2027, in `Glow App - No Stream`, on the code head `8b30bac32c178823a9a00f3ffdf0722c0f78ad43`. The manager branch took the session's branch by a fast-forward. After the code head come two files of Markdown alone.

**All nine parts are built, and the code is integrated as it came. The manager found five points that its tests do not show.** Four of them are defects in what the app does (D-07). They go to the exact-head review first, and then into one correction with what the review finds.

**Read whole:** the diff of the 58 paths, but for the new files of unit tests; the journey's nine cases; each earlier test that changed beyond the prompt's table; the README's change; and this record. All 58 are owned paths, and `sessions.ts` has four added lines and no other. **Read in part:** the new unit tests, by their names and where a break led to one.

| What the manager ran, on copies, in an environment that begins empty | Result |
|---|---|
| Types, lint and every unit test | Clean; 2,647 pass |
| `static` and `secrets`, on the integrated branch | Pass; 11 findings, all accepted |
| 24 breaks, none of them in the session's list, each against the tests of its folders | 20 are caught; 4 no test notices (below) |
| Ten probes, on the tests' own stand-in for the server | The five points below. The chat's readings go on rightly after each kind of trip to the background that was tried |

**The run of record, job by job** (53303919902, event `push`, first attempt): sixteen of sixteen, "Application checks passed". From the logs: 1,183, 544, 72 and 648 tests in Python; 1,540 and 2,647 in Node; the journey's 42 cases; discovery 92 of 92, chat 94 of 94, composed 57 of 57, ordering 56, 108 and 66, identity 55, profile 121; 11 secret findings.

### What the manager found

1. **A message can go out twice, and the app says that it was not sent although it was.** It arrives, and its answer is lost. Before the same press goes again, the other one pauses. The server then refuses the repeat: `send` looks whether both profiles are visible before it looks whether it knows the message (`services/api/glow_chat/contact.py`). The app says that it was refused, and keeps the words as text, while the history beside them shows the message. Once the other one is back, the words stand in the field again, and one more press sends them a second time. Shown on the stand-in; the server's order is read in its code. **So the third way of "sending something twice" above is so, but not for the reason given there.** A match's version moves only when contact ends, and a pause moves none. And the app can tell this case from any other refusal: it knows that what was refused was the repeat of a message that had no answer. The [P11 plan](../p11-deferred-acceptance.md) has the server's side, and called it out of reach.
2. **Words can be lost without a word** (D11; CO-3, CO-4). A message is on its way. A list that is read meanwhile says that the conversation can only be read, or has ended. Then the message is refused. By then the store has let go of what it was sending (`setReadOnly` and `revoke` in `src/chat/store.ts`). The words stand nowhere, and nothing says that they were not sent.
3. **After a short trip to the background an open list no longer runs out** (D6). `People.away()` stops its clock, and `front()` does not start it again. A list that was still good at the return then stays as it is for as long as its page is open: in the probe for more than two hours, with somebody on it who had gone. D6 promises about half an hour. With one call more in `front()`, `#watch()`, the probe passes, and so do the 176 tests of `people/` and `account/`. A short look at something else is enough: `account/context.tsx` takes every state but `active` for a trip, and an iPhone says `inactive` also as the notifications are opened or a call comes in (React Native's `AppState.js`).
4. **Who paused on another phone and resumed there sees no list on this one** (D13). `people.closed` ends with a save made here, or as the person asks. After a resume elsewhere completion says that others see the profile again. Yet neither the return to the front nor the page that opens anew reads a list, and both of its values are empty (`said`, `knows`), so a page could say nothing. Either the store ends it, or AC3-C's page asks.
5. **A nit.** A refused message waits for a list that is on its way. If somebody else signs in meanwhile, the store then reads the new person's own list once more, as if they had asked for it (`listMadeNow`). Nothing of the first person's is in it.

**Four breaks that no test notices:** whoever was liked or passed may stand in a list again (`#decided`); the next people of another list are taken (`more`, the batch's ID); a second unmatch goes out while one is on its way; and older messages are asked for as the app's own. The server holds the first three by itself. The fourth changes only whether that press lifts the sessions' stop.

**The session's open question, `routes.test.ts`: the change stands, and the review judges it.** By the letter of the prompt it was a stop, since the test guards what `server` mode may reach. The session named it first and asked. The manager finds it right: the rule is the same, each of the ten files is named and has to be reached, and every other file of the two folders is refused as before. The prompt should have named this test (AM21-45).

**Put right by the manager beside the integration:** one sentence of the app's README, on what lifts the stop after two refreshes without an answer: the return to the front and a start do so too (`Sessions.wake`); the brief's D8, on which answer stays when none would be left (its revision 5); and the sentences of the P11 plan, the P06.2 brief, the carried items and the guide to the local run that AC3-B makes old. SV4's brief stays as it is: it says that AC1 to AC3 replace the notifications' fixture, and the samples go with AC3-E.

**Not checked by the manager, and the session's own word:** the run on a local server, the session's own reversals, and that `uuid.v4()` works on a phone. No probe ran against the real server.
