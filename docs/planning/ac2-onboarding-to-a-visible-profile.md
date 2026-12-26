# AC2 — Onboarding to a visible profile

- **Work ID:** AC2 (PF01 1.24, §8, "The app's real client"; the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), section 4.3, item 6).
- **Status: brief, revision 1, 26 December 2026, by App Manager 18,** for the Dev Manager's first read (D-07; DM-130). No prompt is written before that read.
- **Owner:** Nathan Amthor, by the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 18. **Sessions:** three, one after the other, AC2-A, AC2-B and AC2-C, each started by Nathan in `Glow App - No Stream` or his Codex environment, each with its own pull request, full exact-head review and pre-merge read.
- **Starting point:** `main` at `046d581` (PR75). Every line cited below was read there. The brand's files were read in `amthorn78/glow-docs` at `7ddf4e1`. That repository is private, so this brief names its files and sections, and quotes nothing new from them.

## Outcome

Today a person can create an account on Glow's real server and sign in, and then sees a page that stands in for the rest. After AC2:

1. **They can finish their profile on the real server:** consent and age, birth details, name and words, area and a photo. The app says what is left and what Glow is still checking, until the profile is ready.
2. **They can look after it afterwards:** change their details within the limits, say whom they want to see, take back a consent, manage photos, pause and resume, and sign out.
3. **CI runs that whole way** against the real server on a throwaway database, without a browser and in one, with no made-up back-end in its path.

It runs in development and test only, with made-up people. Nothing is deployed or served, no provider or HDE is called, and a photo reaches no real store.

**What it does not bring:** seeing or meeting other people (AC3); a photo chosen on a real phone, or shown back from the server (D8); deleting an account (P08); reporting and blocking (P07).

## What the code has today

- **The server has every route that this needs,** but for one (D7). `services/api/glow_profiles/urls.py` lists them: consent, the sensitive-fields consent, the adult check, birth details, profile, fields, change limits, preferences, filters, area, catalog, photos, visibility and completion.
- **The server decides when a profile shows.** `requirements.py`, `missing`, reads consent, the adult pass, the name, words, gender and "looking for", an area, an approved photo and a resolved chart. Each writer of one of them ends with `recompute.py`'s rule, in its own transaction. So the member never presses anything to appear.
- **The proof already walks it by requests** (`composed_cases.py`, `_arrive`): consent, adult check, birth details, profile, two fields, area, photo; then it waits for the worker, which resolves the chart by a stand-in and passes the photo. The case itself plays the phone's upload.
- **The app's `server` mode has six screens** (`src/account/`), one open at a time, chosen by the step the person is at. Its client sends two kinds of request: allauth's, and one read of Glow's own (`src/api/glow-api.ts`, `OWN_ROUTES`). It has sent no command yet.
- **The sample screens** for consent, birth, profile, photos and preferences run in `fixture` mode on `src/onboarding/`, `src/profiles/` and `src/media/`. **The other samples stand on those:** discovery, interactions, chat and notifications import their stores and facts.
- **What the sample screens lack:** the four fields of OD-60 with their display choices, the "show me" sets, the filters, an area, the sensitive-fields consent, the change limits, and every screen before an account.

## Decisions for the three sessions

### D1 — Three sessions, the client first

- **AC2-A, the client.** Every request, what the app remembers of the answers, the area list, the photo's way in, and the run without a browser from sign-up to a visible profile. No screen.
- **AC2-B, the way in.** The screens before an account, the five steps, and the page that waits.
- **AC2-C, looking after it.** The member's own page and what hangs from it.

The client is apart because its review is about private data and repeated commands, and the screens' about what a person reads and can do. The screens are two sessions because together they are about fifteen, and AC1-B's six with their client were already a long session.

**The alternative was two,** with all the screens in one. It saves one round of review, and makes the review that matters most to members the largest one.

### D2 — The samples stay until AC3

**`fixture` mode does not change in AC2.** Its screens and their 116 rendered checks stay until AC3 replaces the last of them, and then go together. If AC2 took the onboarding, profile and photo samples away, discovery, interactions, chat and notifications would lose what they stand on, and AC3 would have to rebuild it for a few weeks' use.
- AC2's screens open in `server` mode alone, and build no sample (AC1's D6 and its test on imports).
- So AC2 takes no button away that repeats a tab. That entry (DM-127), and C-10's sixty API tests, go to AC3 whole.
- PF01 §8's rule holds: AC2 adds no screen that runs on a sample.

### D3 — The server says where a person is

- **After every sign-in, start and return to the front** the app reads `profile/completion`, and what the next step shows. It keeps no progress of its own. This is also what AC1-B left: a session ended elsewhere is noticed on the return.
- **The step is the first of these that the server says is missing:** consent and the adult check, one step; birth details; name, words, gender and "looking for"; area; photo. A person who stops and comes back is at the right one, on any phone.
- **`chart` is missing in two ways,** and `birth-input` tells them apart. With no details, or details that the server calls `missing`, `ambiguous` or `unsupported`, the birth step opens and says why. While they are `pending`, Glow is working and the person is asked for nothing.
- **When only Glow's own work is left,** the waiting page says what is being checked. It asks the server again after 2, 4, 8, 16 and then every 30 seconds while it is open and in front, and at once when the person asks.
- **Something that lapses later,** such as a photo that was rejected or a new consent text, brings the member's page with what is missing at its top, and not the whole path again.
- **`restricted` and `removed`** open one plain page with sign-out. Its words wait for P07.

### D4 — What the app keeps

| Thing | Where | Why |
|---|---|---|
| Every answer about the member: details, choices, limits, photos' states | Memory only, in one store beside the session's | It is private, and the server has it |
| A form that is half filled | Memory only, until it is saved, cancelled or the session ends | A birth date or an orientation is never written to the phone |
| The bytes of a chosen photo | Memory only, until the app closes | D8 |

- **A sign-out, a session that ended, and another person signing in empty all of it at once,** before anything is stored or sent, as AC1's D9 does with the screens.
- **Nothing of it is logged,** put in an address, an error's text or a test's output. The journey's ledger and scan gain the birth date, time and place, the own words, the profile's text and the area's name.

### D5 — A command, and what is sent again

- **Each command has a key that no other has,** so C-14 closes: not a counter that starts at 1 with each launch, but the time and random characters together. The server compares keys within one member and one kind of command (`idempotency.py`), so the key needs to be unique and not secret. **No package is added** for it: React Native has no secure random source of its own, and none is needed here.
- **The same command goes again with the same key,** as long as the app runs: once by itself after a refresh of the access token (AC1's D8: the server refuses a request that is `unauthenticated` before it does any of it), and otherwise only when the person asks.
- **After a restart nothing is sent again.** The app reads what the server has, which shows whether the command arrived. That is why keys are not stored.
- **One command at a time** for one thing, and each carries the version that the server last gave. **Three versions behave unlike the rest,** and are read in the code first: a consent expects the version its read gives, which is already one ahead (`contract.py`, `onboarding_eligibility`, `sensitive_consent`); "show me" sets and filters share one version; a photo's grant and an order go by the collection's, and a removal by the photo's own.
- **After an answer that is no success:**

| Answer | What the app does |
|---|---|
| No answer | Says that it does not know whether it was saved, keeps the form, offers the same command again |
| `stale_version` | Reads again, shows what changed, keeps what the person typed |
| `policy_unresolved` | Reads the catalog again; a choice that is gone is asked for anew |
| `rate_limited` | Reads the change limits again, and says when the next change is possible |
| `forbidden`, `state_conflict` | Reads completion again and goes by it |
| `idempotency_conflict`, a malformed answer | A fault: nothing is adopted, and the form is kept |

### D6 — The area is chosen from a list in the app

- **No route gives the 925 areas.** The server maps coordinates to one, and takes an area's ID. The app gets the list as a generated file, from the server's own (`glow_profiles/data/cbsa_areas_2024.tsv`): ID and name, about 30 KB, public data. A test compares the two files, so neither moves alone.
- The person types part of a city's or state's name and picks from what fits. The screen says that an area can be large, that its name shows with the profile (the server sends it to everyone who may see them, `glow_discovery/contract.py`, line 188, and there is no switch for it), and that whoever lives in none picks the nearest (SV2's D5).
- **The alternative, a new route,** would follow a change of the table without a new app. The table changes about once a year, and the contract would grow for it.
- **The phone's own location is not in AC2.** OD-60 allows it and the server has the route, but it needs a native package, a permission and the stores' privacy answers, and only a phone can show that it works. It goes to **P09.2,** the first item with a device.

### D7 — The photo's way in is a stand-in, and says so

- **What is recorded:** `MediaUploadGrant` gains no field, and how the store's credential reaches the phone is P11's, once PV04 has verified its form (DM-57, U3 and U6; `production-contracts.md`, "P04.3"). So AC2 does not choose it.
- **What AC2 builds:** the app's upload behind one small interface: it is given a grant and the bytes, and answers "sent", "too late" or "no answer". In `server` mode, which is development only, its one form sends the bytes to a fixed path of the same origin, with the grant's reference and no access token.
- **The other end is the proof's,** in `composed-serve`, never in `glow_server`: it takes a `PUT` for one grant, once, before its expiry and within the byte limit; puts the object in the sample store; and hands the store's own event to `record_upload`, which is what the composed case does by hand today. It lists nothing, reads nothing back, logs no reference, and refuses any other method.
- **The R2 adapter replaces that one form,** and nothing else of the client.
- **So AC2 needs no store account.** M07's list (19 November 2026, line 8) says that R2 is first needed by AC2, for a real upload. PF01's order from 1.20 puts the free services' adapters in stage 2, and DM-57 puts the credential with P11. This brief follows those two.

### D8 — What a photo shows, for now

- **On a phone nobody can choose a photo yet.** The app's picker answers "unsupported" there until a bounded reader of the phone's file is built and shown on a device (the P11 plan, N01). The web harness can. So AC2's whole way is walked in the harness, and a phone stops at the photo step, whose words say so in development.
- **The app cannot show a photo from the server.** `approved_delivery_ref` is an opaque reference, and delivery is P11's. The member's page shows the picture from memory while the app that chose it runs, and otherwise a placeholder with the state in words.
- **The limits are the development policy's** (PNG, 1 MiB, 2,048 points a side, four photos). They stay in one place in the app. C-06 stays with the photo processor.
- **An upload that did not finish** counts against the four (C-11). After a restart the app finds it as `upload_pending`, says that it did not finish, and offers to remove it.

### D9 — Consent and age

- **The consent's words come from the server** (`catalog`, `consents`), with their version, and are shown as they are, in a part of their own. They are development text until P08's. The app adds one plain sentence beside them and no summary.
- **The date is shown back in words and confirmed before it is sent.** The screen says that Glow is for adults and that the date stays private.
- **Two commands leave this step,** consent and then the date. If the second fails, the first stands, and the step shows only what is left.
- **A date under 18 is refused, and the app says so plainly,** with sign-out beside it. The form stays open, since the server lets an account with no earlier pass try again. What Glow does about a suspected minor is G-01's, for P07.

### D10 — Birth details, and the one correction

- **The form shows the date from `OwnAgeState`,** as text. "Change the date" opens it, and says first that this uses the one correction (OD-103; DM-124), before the first chart too.
- **A time is required** (OD-61). The person says whether it is exact or about right. "Unknown" is not offered, since the server refuses it, and a short help page says where people usually find it.
- **The place is free text.** The app takes the spaces off its ends and sends one Unicode form always. It sends no time zone, and gives back what the server holds for whatever the person did not change, the time zone and its source included. So the app never makes a difference of its own (DM-124; SV2-L2).
- **All three are shown together and confirmed before the first save and every later one.** The confirmation says how many corrections are left, by `OwnChangeLimits`. With none left, the page shows the details, says that support can help, and offers no form. It says no more than that: no support route exists before P07.
- **While no chart came out,** the screen says that other details on the same date take no correction. No stand-in on the real server gives that answer, so Node's tests show it and the journey cannot.

### D11 — The profile, and what waits until later

- **The five steps ask only for what the server needs:** age and consent; birth details; name, words, gender and "looking for"; area; photo. Each says where the person is, and has a way back (the interface standard, section 2).
- **Orientation, relationship status, own words, the "show me" sets, the age range and the distance come after,** on the member's page. The last page of the path offers them once. Everybody starts by seeing everyone (OD-60), so nobody is worse off for passing.
- **The brand's flow has preferences before the end.** The manager recommends after: the path is shorter, and two of the fields need a second consent.
- **Sign-up does not ask for a number one category.** The recommendation of SV3-P (DM-122): nothing waits for it, and AC3's screen offers it. **It is Nathan's to decide,** after the Dev Manager's read.

### D12 — The four fields, and the two-way notice

- **The lists, limits and labels come from the catalog,** never from the app. A field whose list is empty is not shown, as orientation's is today. A value marked `choose_again` is asked for anew, and a list with one distance choice shows none.
- **Before the last change of a field** the screen says that it is the last, and when the next is possible (OD-64; `OwnChangeLimits`). An optional field that the person leaves alone is not saved, since "not stated" would use the free first choice.
- **Each field says whether others see it,** and the switch is off until the person turns it on.
- **Each "show me" screen carries OD-64's notice,** in the development words that the carried-items file has.
- **Orientation, relationship status and their "show me" sets open only with the sensitive-fields consent.** Before it is taken back, the screen says what is removed, and that stating a field again counts as a change.

### D13 — Pause goes by the server's answer

AC2-C builds the control, which no item named (M09's P-01).
- While a pause is being saved, the page says so. **After one that failed it says that the profile is still shown,** and offers the pause again. With no answer it asks the server before it says either.
- A resume that is refused because something is missing says what.
- **`server` mode has no tab bar before AC3,** since two of the three tabs would be empty. The member's page is its home, and AC3 adds the bar around it by the same answer.

### D14 — The screens before an account

Two, and a help page: the welcome, how it works, and later the page about a birth time. The interface standard lists them (section 3), and the copy drafts have their words (version 1.1, section 5). They open for whoever starts the app with no session and no code waiting, with "Sign in" beside "Get started" on the first of them. They do not come back after a sign-out, a session that ended or a recovery, as long as the app runs. After a restart they do: the app keeps no mark that says somebody was here, and AC2 adds none.

### D15 — What the screens say

- **Production copy from the brand's copy pass** (sections 3.3 and 3.4) and copy drafts, as PF01 §8 has it. A line that neither has is written in the same voice and listed in the record for the brand. The small headings above a section follow the standard's length.
- **The identity check is not a step** (OD-68), and no screen names one.
- **The same action has the same label everywhere,** each error says what happened, what is safe and what to do, and no provider is named.
- **A saved change is told from other news,** by its kind and not by its words, so the brand's colour for a completed state is used at last.
- **Two of AC1-B's lines are put right:** the one after a code that worked and a sign-in that failed, and "a few minutes" for a limit of ten seconds after a restart.

### D16 — The journey in CI

- **The run without a browser** goes on from AC1-B's: a member from sign-up to a visible profile, by the app's own client, with the worker running; then each change, limit and consent; a command whose answer is lost, sent again; the same after a restart; and an upload that is too late, too large, repeated or sent for somebody else's grant.
- **The browser's** walks the screens. Its cases share members where they can, because the server allows one address 20 sign-ups and 30 sign-ins a minute.
- **The job keeps its 30 minutes.** It took 3 minutes 49 in C3's run of record.

## What each session builds

### AC2-A — The client and the photo's way in

**Parts,** each a commit of its own: (1) commands, keys and the answers to them; (2) the member's store and the step; (3) the area list; (4) the upload and the proof's end of it; (5) the run without a browser; (6) what C2's and C3's reviews left in the files it changes.

**Acceptance:**

1. In CI, against the composed server and with no browser: a new member reaches `visible` by the app's client alone, with nothing seeded.
2. After each of the five parts, a new client on the same account is at the right next step.
3. Two app starts never send the same key. A command whose answer was lost, sent again in the same run, takes effect once.
4. Each row of D5's table, on a server that gives that answer.
5. **A member who takes back consent, edits their profile and consents again is `visible` with nothing left to press,** the fault that the sample had (AC1-A's review). By the server's code it cannot happen, since the consent's own writer ends with the recompute (`operations.py`, line 954). The run shows it.
6. The photo's way in takes one upload for one grant, in time and within the limit, and nothing else. It is in the proof's package alone, and no import of `glow_server` reaches it.
7. A sign-out, a session's end and another member's sign-in leave nothing of the earlier member in the store, while a request of theirs is still on its way.
8. No private value of D4's list is in any output of the job, by the scan.
9. The app's area file equals the server's, by ID and name.
10. **Sessions, from C2's review:** a load that throws does not stop the next one; at the front an older entry is asked for before a refused write is tried again, which closes the path that its finding 1 found; the test of overlapping steps also refuses writes and deletions; and two sessions named in one load have a test.

### AC2-B — The way in

**Acceptance:**

1. In a browser against the composed server: welcome, how it works, sign-up, the code, the five steps, the waiting page, and a profile that is ready.
2. Stopping at each step and signing in again opens that step. Going back keeps what was saved.
3. No birth detail is sent before it was shown back and confirmed. What was not changed goes back as the server holds it, by a test on the request itself.
4. Each step's four states: ready, waiting, error and, where it applies, restricted. After each error the person can go on, and keeps what they typed.
5. A date under 18, a future one and an impossible one are each refused in words, and none is shown as saved.
6. With the correction used, no form for the birth details is offered.
7. No sample is built, no address of the app but the step's own opens, and `fixture` mode's rendered suite passes unchanged.
8. The screens hold at 320 points with text at 200%, as AC1-B's check 14 has it, with the focus on the title and on an error.

### AC2-C — Looking after it

**Acceptance:**

1. In a browser against the composed server: each thing of the member's page is changed and read back after a new sign-in.
2. Before the last change of a field, and with none left, the screen says so with the date. A refusal shows the server's new number.
3. Every "show me" screen carries the notice. Orientation and relationship status cannot be stated or narrowed without their consent, and taking it back removes what D12 says.
4. A pause that was refused or not answered never says that the profile is hidden. One that was saved is still there after a new sign-in.
5. A photo that is removed, rejected or unfinished says what it is in the member's words, and the page says when a profile stopped being ready because of it.
6. The checks 4, 7 and 8 of AC2-B, for these screens.

## Owned paths

- **AC2-A:** `apps/mobile/`: `src/api/`, `src/account/` (not its screens), a new `src/member/` and `src/areas/`, `scripts/` (the area list's script and its test), `journey/`, `package.json`'s scripts, `README.md`; `proofs/postgres-ordering/`: `composed_serve.py` and what it needs of `composed_support.py`, `tests/test_composed_commands.py`, `tests/test_journey_offline.py`; `.github/workflows/foundation.yml`, the job `app-journey`; `docs/operations/local-development.md` and the CI policy's paragraph on that job.
- **AC2-B and AC2-C:** `apps/mobile/`: new screens in `src/member/`, the files of `src/app/` that open them, `src/account/` `root.tsx`, `routes.ts`, `screens.tsx`, `copy.ts` and their tests, `src/components/ui.tsx` for a part that both modes can use, `journey/browser.spec.ts`, `README.md`. `ServerRoot`'s `Stack.Protected` lines decide what opens (`src/account/root.tsx`), and `routes.test.ts` holds the whole list.
- **None of them:** `services/api`, the contract, a migration, the proof's suites and cases, `src/onboarding/`, `src/profiles/`, `src/media/`'s sample adapter and store, `src/eligibility/`, `rendered/`, a new package, a native build.
- **Read, not changed:** `src/media/picker.web.ts` and `src/media/policy.ts`, whose reader and limits AC2 uses.

**Earlier tests expected to change:** `src/account/routes.test.ts` (the list of closed files); `src/account/overlap.test.ts` and `sessions.test.ts` (AC2-A's check 10); `journey/scan.test.ts` (new kinds); `tests/test_composed_commands.py` (line 129: `composed-serve` hands a `PUT` to the application today); `tests/test_journey_offline.py` (a name). Each prompt has the full list, by PF02-R25's sweep at its commit.

**Governing Markdown:** the CI policy (AC2-A); `apps/mobile/AGENTS.md` only if the two modes' description changes.

## Carried entries this item takes up (PF02-R30)

| Entry | Where it goes |
|---|---|
| OD-64's notice on each "show me" screen | D12, AC2-C |
| What is left, before a last change or correction (SV2-L's D4) | D10, AC2-B; D12, AC2-C |
| A birth date confirmed before it is sent, at both steps; with none left, no form | D9 and D10 |
| An unanswered optional field is left unsaved | D12 |
| What the sensitive-fields consent's withdrawal does | D12 |
| C-14, request keys | D5, AC2-A |
| The screens before an account | D14, AC2-B |
| The address after a sign-out | Done in AC1-B C2; the real sign-out keeps it (AC2-C) |
| The app asks on its return to the front | D3, AC2-A |
| Two lines of AC1-B that say something not quite so | D15, AC2-B |
| AC1-B's own lines, and the title that is split at 200% | **To the brand,** with the lines that AC2 adds; the record lists them |
| An entry in an unknown form is removed | No entry's form changes in AC2 |
| C2's delta review: four points on `src/account/` | AC2-A, check 10; the two comments with it |
| C3's delta review: the case of 200, and the standing route's comment | AC2-A |
| C3's delta review: the workflow's three comments and a test's name | AC2-A, with the job |
| The workflow's comment on a leftover `apt-get` (SV5 C2's review), and the Chromium install's first attempts (DM-97) | AC2-A, which changes that file: the comment is put right, and its record lists each first attempt since AC1-B's list. One reached its limit of ten minutes in PR74's last run, 51918460897, and its retry passed |
| The token for a saved state; the small headings' length | D15 |
| A pause that was not saved hides nobody | D13, AC2-C |
| A member left `incomplete` with nothing missing | AC2-A, check 5 |
| Before a button that repeats a tab goes | **To AC3** (D2) |
| Whether sign-up asks for a number one category | D11: Nathan, after DM-130 |
| The birth form (OD-103; DM-124; SV2-L2) | D10, AC2-B |
| C-10, the API tests named for the samples | **To AC3** (D2) |
| The phone's upload has no way in (`local-development.md`) | D7, AC2-A |
| The upload's credential, C-06, C-11 and N01 | **Stay** with the R2 adapter, the photo processor and P11; D7 and D8 say what AC2 does meanwhile |
| The phone's approximate location (OD-60) | **To P09.2** (D6) |

## Review plan

Each session: the manager's verification; one full exact-head code and security review; any correction (D-07); the Dev Manager's pre-merge read.
- **AC2-A's review** writes a threat model: a second person on the same phone while the first one's request is on its way; a command sent twice, late or after a restart; an answer that belongs to another account, thing or version; what a log, an address or a CI artifact holds of a birth detail or an orientation; and the photo's way in, for somebody who guesses or reuses a grant.
- **AC2-B's review** looks above all for a birth detail that is sent without being confirmed or that differs without the person's doing, a step that cannot be left, and a word that promises more than the server does.
- **AC2-C's review** looks above all for a choice that is shown to others against the member's switch, a pause or a consent that is said to hold and does not, and a limit that is found only by a refusal.

**Nathan sees each new screen** (DM-126, BM12): AC2-B and AC2-C send him pictures at phone size, in their sessions, of made-up people alone.

## Classification expectation

Full scope for all three: code, tests, and in AC2-A the workflow.

## Sessions

- **Revision 1** (26 December 2026, App Manager 18): the brief, for the Dev Manager's first read as DM-130.
