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

## Exact-head review of AC3-B

By a new session, which Nathan started on 2 January 2027 and whose report he relayed the same day. It read the code head `8b30bac32c178823a9a00f3ffdf0722c0f78ad43` at `65768112`, by [its prompt](../../ephemeral/2027-01-02-ac3-b-review-prompt.md), revision 1, and attacked throwaway servers of its own, with made-up members. Three sub-reviewers read and ran beside it. Its model refused nothing.

**Verdict: changes requested.** No page uses these stores on Glow's routes yet, so nobody is harmed today. A correction, **C1,** comes before the merge. What it takes stands below ("What DM-160 settles").

**Six points more stand on a private page** under AC3's row in Notion. The review found nothing that a stranger could use. DM-160 has given each its place (below).

### What it confirmed

- **Nothing of one person's reached the next one.** Somebody else signed in 34 times, over twelve kinds of request: with one that went out late, with one that was lost, and with an answer that came late. Beside that, two and three answers came at one moment, a listener signed the person out in the middle of a snapshot, and the server ended a session. No request went with the first one's token afterwards, and no store took anything. Two small effects are left: point 5, and one point of the private page.
- **The app ends no session by itself:** two refreshes in an hour without an answer, and then no request until a press or a return to the front.
- **Presses at one moment,** on one phone and on two, a message with an unmatch, the sheet beside the member's own page: nothing went out twice.
- **Each other command tells the truth after a lost answer,** with the same bytes: a like and a pass as long as their card stands (R1), an unmatch, the priorities, the sheet, a registration and a save of the settings.
- **Answers that do not fit change nothing:** twelve bent lists; a like that is answered about somebody else; a person, a history and a read position of another match; a late history. But R8.
- **The limits:** 199 and 200 matches are taken, and 201 are refused. With some 190 people Recommended holds 20 and Explore up to 100, and nobody stands twice or in both. Messages of 4,000 letters and of 4,000 emoji come back as they went, and 52 messages come in three pages, each once.
- **After a sign-out** every store and every snapshot is empty, and no error holds anything. Secure storage holds the installation's ID alone.
- **The run without a browser** passes on its own server too: 42 of 42, on PostgreSQL 16.16, with its scan clean. A phone's build reaches no sample.
- **What goes out by itself** is as the record's table says, but for point 3, R4, R6 and R10.
- **The tests:** each of this record's 25 reversals is caught, in at least one form. The 2,647 unit tests, the Expo check, the export and `static` pass, and 65 repeated runs brought no chance failure. Of 19 breaks of its own 11 are caught by no test. Most of them are R2's and R3's.

### Findings, and the manager's check of each

App Manager 21 read each at its lines. Where it says "tried", it was on a copy of the code head, with the tests' own stand-in for the server. Where the last column says C1, DM-160 has agreed.

| Finding | What it is | The manager's check | Where it goes |
|---|---|---|---|
| **Point 1,** should fix, the gravest | So, on the server. After a pause that is over the history holds the same words twice. So it does after a pause of the sender's own on a second phone. And where the other one reads the message and then unmatches, the app calls it not sent | The manager's own finding | **C1** (DM-160, question 1) |
| **Point 2,** should fix | So. The words of a message that never arrived are lost in the same way | The manager's own | **C1,** in one form with point 1 |
| **Point 3,** should fix | So. Without a trip there is one reading in 31 minutes; after a short trip there is none in two and a half hours | The manager's own | **C1** |
| **Point 4,** should fix | So. A restriction that staff lift is the same case | The manager's own | **C1:** the store ends it (DM-160, question 2) |
| **Point 5,** a nit by its effect | So. The next person's own list is read once, with their own token | The manager's own | AC3-D |
| **R1,** should fix | A like or a pass without an answer is let go of once its card has left the lists. Their page can still stand open. The same button then says that the list has changed and nothing was saved, although Glow has it. And where the like made a match, its page does not open | Tried: so, for both. Nobody who was liked or passed comes back in a later list, so the press is dropped just where it counted. The brief's D4 and D7 say otherwise, and this record names it as a decision of the session's (AM21-47) | **C1** |
| **R2,** should fix, tests at a security boundary | Seven things are rightly emptied or looked at for the next person, and no test notices if one is not. The second person in the tests has no profile, and so sees nobody | Tried by breaks: so | **C1** |
| **R3,** should fix, tests | In eight places no test holds who asks, the person or the app. And a client that kept the installation's header for later requests would pass every test | Tried by breaks: so, and it goes further. On Glow's routes 29 places in `people.ts` and `chat/store.ts` say who asks. Turned round one at a time, 24 of them pass all of today's tests, a like, a message and an unmatch among them | **C1** |
| **R4,** should fix | After `stale_version` the list is read without a look whether the app is in front | Tried: so, one reading while it is away | **C1** |
| **R5,** a nit | A list that has run out says so. After a second failure it says only that it could not load | Tried: so | AC3-C |
| **R6,** a nit | After two refreshes without an answer the return to the front asks for the matches before that stop is lifted. So they stay unread for up to 30 seconds more | Tried: so | AC3-D |
| **R7,** a nit for now | A list of fewer than 200 matches counts as whole. The server says that it need not be (`glow_chat/route_reads.py`) | Read: so. A match whose other member has no usable name is left out at any number, while its conversation stands | The P11 plan, finding 3's entry |
| **R8,** a nit | An answer with more people than were asked for is taken, up to 50 | Tried: 50 are taken where 20 were asked for | AC3-C |
| **R9,** a nit, tests | The run of two people has four weak places: a wait of 20 seconds for what cannot come; a comparison of a thing with itself; a fixed wait of 300 milliseconds; and a third person whose profile does not show, so that another refusal passes for the right one | Read: so | **C1** |
| **R10,** a nit | Three readings of the settings at once are three requests | Tried: so | The README says so now; AC3-D |
| **R11,** a nit | Each like and pass expects version 0. Once people come again or a pass can be taken back, a second decision about the same person is refused each time | Read: so | "Carried to P07" |
| **R12,** nits, words | Sentences of the README, docstrings, a comment, and names of tests that say more than they show | Each sentence and docstring read: so. The names of the tests are the review's word | The README is mended with this section, but for what C1 makes true: that a list is read "at the moment it runs out", and that nothing is asked for in the background. C1 takes the docstrings and the names in the files that it changes, AC3-C the comment in `account/context.tsx` |

**What its focus on the pages adds,** for AC3-C and AC3-D: states for which a page has no value of its own yet. They are in the [carried items](../../planning/carried-to-later-items.md), "Carried to AC3".

### Its answers to the manager's three questions

1. **A message that may have arrived.** The app says that it cannot tell, now, and in the client. To look for the same words in the history would add a guess. To have the server answer first what it knows is the cure at the root. But it turns round an order that P06.DB settled, so it is an item of the server's own.
2. **The guard on the samples** (`src/account/routes.test.ts`) proves less than before, narrowly: made-up answers written into one of the ten files that it names would pass. No sample is reached today.
3. **The list that a resume elsewhere does not bring back.** The store ends that state. The member's store reads completion at each return, and so knows first. A page would have to compare two stores and ask as if the person had.

### Words of this record that it corrects

- **"What this session decided by itself":** that a like without an answer is dropped once its person stands in no list goes against the brief (R1).
- **"The reversals":** six of the counts came out otherwise in the review's own forms of them. Each break is caught either way.
- **"What goes out by itself":** nothing while the app is away, but for R4.

**Runs on `65768112`,** the commit that holds the review's prompt: [53308097167](https://github.com/amthorn78/glow-dating-app/actions/runs/53308097167) (event `pull_request`, first attempt) and 53308057821 (event `push`, first attempt), each sixteen of sixteen, "Application checks passed". From the logs of the first: 1,183, 544, 72 and 648 tests in Python; 1,540 and 2,647 in Node; the journey's 42 cases; discovery 92 of 92, chat 94 of 94, composed 57 of 57, ordering 56, 108 and 66, identity 55, profile 121; 11 secret findings. **Codex** was asked for its review of that commit on 2 January 2027, and refused at 14:06:36 and 14:06:40 UTC, for its usage limits. That does not block (OD-100).

**Not read or run by the review:** the rendered suite and the journey in a browser, for which it took CI's results; PostgreSQL 17; the suspension or the deletion of a member in the middle of a conversation; bent answers for the settings; and a trip to the background at every wait.

### The manager's trial of C1

On copies of the code head, and not for use as it is. It holds points 1 to 4, R1, R4 and one point of the private page; DM-160 describes the form of each. **It is 57 lines by step 6's count.** Types and lint are clean. The 2,647 unit tests pass, with 14 probes of the manager's own, and the 23 rendered cases of the chat and of the corrections pass in the machine's own Chromium. Two tests state an old value and change with it: the empty state in `chat/server.test.ts`, and one case of `people/press.test.ts`, which held R1 as it was. No server and no database was used.

### What DM-160 settles

[Dev Manager 11's report](../../continuity/dev-manager/reviews/2027-01-02-dm-160-ac3-b-cannot-tell-and-pre-merge.md) (`6d3cf45`, a read of `3dc68ca`, 2 January 2027):

- **A message that Glow may have** (CW1, CW2, CW5): the manager's form, and a case that nobody had named (AM21-48). A message has no answer, and the person does not press again: they write the next one and send it. The app then says "sent" for that one, and the first one's words are gone without a word. It is probably the most frequent of the four. So the app keeps a list of such texts, and not one.
- **What a closed page holds** stands there as the page is next opened, and only an end takes it. AC3-D builds that, with the page (CW3). A late answer may stay as it is, and the server's order stays too (CW4, CW6).
- **R1** in the manager's form: the same button asks again, although the card has left the list (CW7). **Point 4:** the store ends `closed`, and no page asks (CW8).
- **C1 takes** points 1 to 4, R1 to R4 and R9, the four breaks that the manager's verification names, R12's words in the files that it changes, and two points of the private page. If it comes above 60 lines, R4 leaves first, and then point 4, both to AC3-C (CW9). Point 5 goes to AC3-D (CW10).
- **The other four points of the private page** are in the [carried items](../../planning/carried-to-later-items.md), "Carried to AC3", two for AC3-D and two for AC3-E. One sentence on the server's order is in the [P11 plan](../p11-deferred-acceptance.md).
- **The read before the merge is done** (CW13 to CW15). After C1 AC3-B merges with no further read of the Dev Manager's, if C1 keeps to CW1, CW2, CW5, CW7 and CW8, stays at 60 lines or under, and its delta review finds nothing in a class that its prompt names (CW11, CW12).

**The manager tried that form too,** on a clone of the code head, and not for use as it is: 59 lines by step 6's count, in five files. Types and lint are clean. All 2,647 unit tests pass, two of them with a new value in the place of an old one, the same two as above, and so do 33 tests of the manager's own. Of the 31 places in the two stores that say who asks, turned round one at a time, today's tests notice 5 and the trial's 29; the other two belong to the samples' authority. Each of 34 further breaks is noticed by a test of the trial. An earlier form also passed the 23 rendered cases of the chat and of the state corrections, in the machine's own Chromium. No server was used. On the code head the fourth case is as the report has it: "sent" for the second message, and the first one's words nowhere.

**The run on `3dc68ca`,** the commit that records the review: [53326757547](https://github.com/amthorn78/glow-dating-app/actions/runs/53326757547) (event `pull_request`, first attempt), sixteen of sixteen, "Application checks passed". From its logs: 1,540 and 2,647 tests in Node, 116 rendered cases, the journey's 42 and the browser's 21, and 11 secret findings. The code is that of `65768112`.

## C1 (2 January 2027)

**What it is:** AC3-B's correction, by [its prompt](../../ephemeral/2027-01-02-ac3-b-c1-prompt.md), revision 1, at `ef3ed96f7777d0d842c041d8d65408e61a6a002b`, and sections 1 to 3 of [DM-160](../../continuity/dev-manager/reviews/2027-01-02-dm-160-ac3-b-cannot-tell-and-pre-merge.md). **All of it is built, R4 and point 4 too, in 59 lines.** Nothing served, no provider and no HDE called, every person made up.

- **Branch and code head:** `claude/cool-franklin-gam8hx`, a new session's own; `f8479b7df0c40ba26d7f66b7dc199cc3dfa09595`. The commit after it changes this file and the app's `README.md` alone.
- **Where:** `Glow App - No Stream`. Python 3.14.11, Node 24.19.0, npm 11.9.0. None of the names that stop a session was there. Present, values never read: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`. Each command of the repository ran in an environment that began empty; GitHub was read by `gh api`.

### What the app says now of a message

| What happens, with its page open | `send` | Its words |
|---|---|---|
| No answer | Without an answer, and the same button sends the same one | Nowhere, as before: the button stands for them |
| Its repeat is refused | Nothing | `unsure`. The field is empty, also after a resume |
| On its way or without an answer, as the conversation can only be read from then on, or ends | Nothing | `unsure`; what was typed beside it stands in `kept` |
| Without an answer, and another one is sent in its place | What becomes of the new one | `unsure`, in the order in which they were sent |
| A first attempt is refused | Not sent, as before | In the field or in `kept`, by the list |
| Its repeat is refused while its page is not open | As before the repeat | It stays one without an answer |
| The page is left, another one opens, the session goes | Nothing | Nowhere, in the same snapshot |

### Each finding, its test and its break

Every break ran in a copy, beside a control without one. Of 103 on the unit tests 100 are caught; the other three are named under the table.

| Finding | Held by | Breaks that it fails on |
|---|---|---|
| Points 1 and 2, CW1, CW2, CW5 | `chat/unsure.test.ts`, 28 cases, each with every snapshot; `chat/kept.test.ts`, the session that is over | 26: a refused repeat called not sent, back in the field, in both, or nowhere; a first refusal taken for a repeat; read-only, an end and the next message, each letting go; the last text kept alone, or the other order; the words outliving their page, or going along; a closed page that gains words; a late answer that acts |
| Point 3 | `people/people.test.ts`: a short trip, two lists, a trip right before the end | `#watch` left out of `front` |
| Point 4, CW8 | The same: paused, resumed, with no page open, still refused, never refused; `member/told.test.ts` | The hook not wired, never told, told although nobody sees the profile or nobody can say; acted on where no list was refused; no reading after it |
| R1, CW7 | `people/press.test.ts`: a like with and without the other one's, a pass, somebody else's page, a refusal of the lists | A press dropped with its card; a match without its person, or with whoever's page is open; a press that outlives a refusal |
| R4 | The same: to the background while a like is on its way | The reading without its look |
| The chat's store and the session | `chat/server.test.ts`, a walk through all that the store holds | The session given; no new number after a sign-out, for whoever comes, or ever |
| R2 | `people/person.test.ts`, three cases with a second person who sees everybody; `chat/server.test.ts`, the dot | Each thing of `meet` kept in turn; `#refused` that does not look whose it is; `shownMatches` kept |
| R3, who asks | `people/asks.test.ts`, 25 rows, and `chat/asks.test.ts`, 22 | Each of 32 places turned round, and the four that pass it on |
| R3, the header | `api/glow-api.test.ts`, one client, in three orders | A client that remembers it |
| The manager's four | `people/people.test.ts`, `chat/asks.test.ts` | `#decided` and `batch_id` not looked at; a second unmatch sent; the fourth is a row of the table |
| R9 | `journey/member.test.ts`, on a local server | The repeat called not sent: the new case fails. A third person whose profile does not show: their case fails |

**Three breaks that no test notices:** the two places of the samples' authority, which goes with AC3-E, and `#old` kept for the next person, which changes nothing that can be seen: with no list held none is good.

**R12:** the seven names and comments of the prompt's table show what they say, or say less. In the two stores the descriptions say what C1 made of them. **The scan's list is longer.**

### What this session decided by itself, each held against the brief

1. **A refused repeat whose page is not open reads no list.** D11 has a refused message read it, for what the page then says. Here no page is open, and that very reading would take the message away while the pause stands, against CW2. The store's own readings still do, as before (CW3, AC3-D).
2. **Every final refusal of a repeat counts,** such as a key that was used, and not only `not_found`. D11 says "refused". The list is read only after the one that it can explain, as before.
3. **The member's own unmatch is an end too:** a message without an answer then stands as text. D11: "The conversation ends".
4. **Where the conversation can only be read by then and its page is not open, `send` says nothing.** Before, it said that the message could not be sent again, which a page can only show as not sent (AC3-B's check 3). What the page holds goes as before.
5. **A repeat that is answered "signed out" puts its words nowhere,** not in the field or beside it either (D4). Only the samples' transport can answer so.
6. **A resume elsewhere counts as a save made here:** both lists are old by it (D6: "each resume, whatever it changes").
7. **A match whose person has neither a card nor an open page is named by nobody:** the outcome holds its ID. Nobody can press there.
8. **In the journey** the pause gains a case of its own, and the third person is a new member.

### Earlier tests changed

Those of the prompt's list: `EMPTY` in `chat/server.test.ts`; the case of `press.test.ts` that held R1; the second person of `person.test.ts` and `chat/server.test.ts`; the journey's cases. **One assertion more moved with the second person,** in `person.test.ts`, "the sessions tell the store whose it is": their like was `refused`, since they saw nobody, and is now `liked`. The case also says that it is a command and a list of their own. The names of the table, with what each needed. No assertion about custody, authorization or privacy is weaker. In the journey the history holds one message more, so 2, 3 and 3 are 3, 4 and 4.

### The checks

- **On the code head:** types and lint clean; 2,701 unit tests, all passed (2,647 before); `check:expo`, `export:development` and `static` passed; `secrets` 11 findings, all accepted; the trusted classifier of `0c79fa8` `"full": true`.
- **Size,** by `git diff --numstat` from `ef3ed96` without Markdown and tests: `store.ts` 26 and 8, `people.ts` 8 and 7, `server.ts` 4 and 2, `member.ts` 3 and 0, `client.ts` 1 and 0. **59.**
- **A local run, iteration and not evidence:** `test:journey`, 43 of 43, both scans clean, on PostgreSQL 16.16 from the machine's own binary, on loopback, with generated values, migrated by the job's own command, and removed with all its files. Two further runs of it held the two breaks above.
- **The run of record:** [53348935492](https://github.com/amthorn78/glow-dating-app/actions/runs/53348935492) on the code head (event `push`, first attempt), sixteen of sixteen, "Application checks passed". From its logs: 1,540 and 2,701 tests in Node, 116 rendered cases, the journey's 43 and the browser's 21, each scan clean, and 11 secret findings. **"App journey checks" took 8 minutes 25 seconds** (D17's limit is 12 minutes), so it stays one job.

### What the review must know

**Looked for, on the stand-in:** a message twice, by a repeat after a pause and after an end, three presses at one moment, and a listener that sends in the very snapshot of the refusal: one message each time. Words lost, and a press called what it was not: the table above, and these, **found and not built:**

1. **"Send message" with an empty field, after a message that had no answer.** The app then says that this one cannot be sent, and no longer offers to try the first one again, and its words stand nowhere. They are not lost: the next message, a pause or an end puts them into `unsure`. But until then nothing speaks of them. So it was before C1. For AC3-D: an empty field sends nothing, or the line of the first one stays.
2. **What was typed is let go of by a second end.** A conversation ends, its words stand as text, Glow gives it again while the page is still open, and then it can only be read: `kept` is emptied. It needs a conversation that comes back.
3. **What a closed page holds** goes as before, also a first attempt that is refused after the page was left (CW3, AC3-D).
4. **A like's repeat is known to the server for 24 hours** (`RECORD_LIFETIME`). After that the same button meets `stale_version`, and the app says that the list has changed and nothing was saved. And where the member's own account was restricted meanwhile, the server refuses before it looks, and the outcome is `refused`. The one needs a page that stands open for a day, the other staff. Both are read in the code, and not tried.
5. **The samples' page shows nothing of `unsure` yet,** since C1 changes no screen: after a refused repeat it is silent until AC3-D.

**Limits:** D11's four cases ran on the real server for the first one alone, and on the stand-in for the others. No rendered suite ran here, no phone, and no PostgreSQL 17 but CI's.

### Manager verification of C1

App Manager 21, 2 January 2027, in `Glow App - No Stream`, on the code head `f8479b7df0c40ba26d7f66b7dc199cc3dfa09595`. The manager branch took the session's branch by a fast-forward, and after the code head it holds Markdown alone. The trusted classifier of `main` (`0c79fa8`): `"full": true`. The 18 paths outside Markdown are the prompt's. **The size is 59 lines by step 6's count,** so a delta review reads it (DM-160, CW11).

**Run, on a fresh clone:**
- types; the linter on each file that changed; all 2,701 unit tests;
- 33 tests of the manager's own, from its trial. They all pass, and 24 of them fail on the code that was reviewed;
- **who asks:** each of the 31 places in `people.ts` and `chat/store.ts` turned round, one at a time. The two tables alone notice 29. The other two are the samples' authority;
- **32 breaks of the manager's own choice** in the five files: the session's tests catch every one;
- **random orders,** 3,000 around messages in two conversations and 2,400 around the two lists and their presses, drawn with the walks' own generator and no two alike. They play what the member, the other one, the network and the phone can do, and ask after each step whether every text that was sent arrived once, is called what it is, and stands somewhere as long as its page is open. On the code that was reviewed they ring for points 1 to 4, R1, R4 and the fourth case. On C1 they ring for what is known, and for points 1 and 2 below. They never play a start of the app, a block, a deletion, or older messages.

**Read:** the change outside the tests, whole; every test that it adds or changes, against what stood there before; the eleven sentences that the README gained or changed, by a script's list, each against its line of code; and each of the session's eight decisions against the brief.

**The run of record is as the session says,** read by its own conclusion and job by job, with the counts from its logs. The records commit's own run, [53350345674](https://github.com/amthorn78/glow-dating-app/actions/runs/53350345674) (documents alone), passed too.

**The assertion beyond the prompt's list is right, and stricter than before.** The prompt names the second person of `person.test.ts`. Their like was refused, since they saw nobody. Now it is taken, and the case also holds that its key and its list are their own, and that Glow has it for them alone.

**The eight decisions stand.** The first is better than the manager's trial: there the list was read after a refused repeat on a closed page too, and that reading let go of the message.

**What the manager found:**

1. **One request in the background,** of R4's kind. Explore is read only after a Recommended that is good. Where Explore alone is open, and the app goes to the background while Recommended is read for it, Explore's own request still goes out. Tried: one. C1 mends R4 in the one place that the prompt named (AM21-51). It is the member's own list, and nobody sees it, so it goes to AC3-C with R5. The README says so meanwhile.
2. **A like's repeat that waits for its turn while the lists are refused** is told `refused`, although Glow has it: the refusal has let go of the command by then. Its page closes in that moment, so nothing shows it. AC3-C.
3. **A first attempt that is refused while the next message is typed already** is called not sent, rightly, and its words stand nowhere. So it has been since P06.2, which gives them back to an empty field alone. AC3-D.

**What the session found and did not build,** each tried or read by the manager: the first two are so, and the first also with a text that is too long; AC3-D takes them. The third is CW3's. The fourth is so in the server's code; AC3-C takes it with point 2. A message's key is kept with the message (`MessageSubmission`), so no repeat doubles one, also after a day. The fifth is as the prompt has it.

**Not checked by the manager:** the run on a local server with its two breaks, and the session's 103 breaks as its own list.

**The run on `ef3ed96`,** the commit that holds C1's prompt: [53343119802](https://github.com/amthorn78/glow-dating-app/actions/runs/53343119802) (event `pull_request`, first attempt), sixteen of sixteen, "Application checks passed". "App journey checks" took 15 minutes there, five of them the system packages for the browser from Ubuntu's mirror, which take 25 seconds as a rule. **Codex** read that commit on 2 January 2027 (19:02:56 UTC) and named five points, all known: points 1 to 3 and R1, which C1 mends, and point 5. Each has its answer.
