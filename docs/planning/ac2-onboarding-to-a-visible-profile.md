# AC2 — Onboarding to a visible profile

- **Work ID:** AC2 (PF01 1.26, §8, "The app's real client"; the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), section 4.3, item 6).
- **Status: brief, revision 3, 27 December 2026, by App Manager 18, approved in [DM-135](../continuity/dev-manager/reviews/2026-12-27-dm-135-m10-pre-merge-and-ac2-brief.md) with words, which this text holds.** Dev Manager 10 approved revision 1 with words ([DM-130](../continuity/dev-manager/reviews/2026-12-26-dm-130-ac2-brief.md), BQ1 to BQ15), and gave more after Nathan's directions of the same day ([photos](../continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md), OD-111 to OD-113; [sign-up](../continuity/dev-manager/reviews/2026-12-26-owner-direction-connection-system-and-sign-up.md), OD-114 to OD-116). Revision 2 held them as given. **[SV2-S](sv2-s-sign-up-answers.md),** sign-up's server part, is on `main` since 27 December (PR77). Revision 3 has read the code again with it, and settles what the brand's drawings left open. M10, the app's move to Python 3.14 (OD-118), is merged (`112ca7b`). [AC2-A's prompt](https://github.com/amthorn78/glow-dating-app/blob/80d711882cbb2d956eaf1b222817db077eb4e98a/docs/ephemeral/2026-12-27-ac2-a-prompt.md) is done: PR79, merged at `80d7118`. **AC2-B is built, and so are its corrections C1, C2 and C3; their review asks for changes, and DM-141 asks what a fourth one takes** ("Sessions").
- **Owner:** Nathan Amthor, by the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 18. **Sessions:** three, one after the other, AC2-A, AC2-B and AC2-C, each started by Nathan in `Glow App - No Stream` or his Codex environment, each with its own pull request, full exact-head review and pre-merge read.
- **Starting point:** `main` at `e7f4754` (PR77). Every line of the server's code cited below was read there; the app's own code did not change since `046d581`, but for the generated contract and one test. The brand's files were read in `amthorn78/glow-docs` at `fa14795`. That repository is private, so this brief names its files and sections, and quotes nothing new from them.

## Outcome

Today a person can create an account on Glow's real server and sign in, and then sees a page that stands in for the rest. After AC2:

1. **They can sign up on the real server, as OD-114 has it:** age and consent, what they are looking for, who they are, whom they would like to meet, birth details, area and a photo. The app says what is left and what Glow is still checking, until the profile is ready. **On a phone the way stops at the photo until P09.2** (D8): the whole of it is walked in a browser, and without one.
2. **They can look after it afterwards:** change their details within the limits, say whom they want to see, take back a consent, manage photos, pause and resume, and sign out.
3. **CI runs that whole way** against the real server on a throwaway database, without a browser and in one, with no made-up back-end in its path.

It runs in development and test only, with made-up people. Nothing is deployed or served, no provider or HDE is called, and a photo reaches no real store.

**What it does not bring:** seeing or meeting other people (AC3); a photo chosen on a real phone, or shown back from the server (D8); deleting an account (P08); reporting and blocking (P07).

## What the code has today

- **The server has every route that this needs,** but for one (D7). `services/api/glow_profiles/urls.py` lists them: consent, the sensitive-fields consent, the adult check, birth details, profile, fields, change limits, preferences, filters, area, catalog, photos, visibility and completion.
- **The server decides when a profile shows.** `requirements.py`, `missing`, reads consent, the adult pass, the name, gender and "looking for", an area, an approved photo and a resolved chart. Words about oneself are no requirement since SV2-S. Each writer of one of them ends with `recompute.py`'s rule, in its own transaction. So the member never presses anything to appear.
- **SV2-S is in it** (OD-114). What the app meets of it:
  - the catalog's `looking_for_answers`: the main answers that can be given now, in the list's order, each with its finer ones and what it starts a member with. The labels stand in the list. **The app shows neither the number one nor the ten,** here or anywhere in sign-up;
  - a save of "looking for" that also writes the priorities and the "show me" set for that field, in one step of the preferences' version;
  - `GET profile/starting-point`: whether the member ever saved their "show me" sets (`show_me_saved`), whether the "looking for" one goes with their answers (`looking_for_follows`), and whose starting points their priorities are. Before a profile it is `not_found`;
  - an answer with no main one, or a finer one without its own, is `invalid_request`;
  - `OwnProfile` may be `visible` with an empty summary.
- **The proof already walks it by requests** (`composed_cases.py`, `_arrive`): consent, adult check, birth details, profile, two fields, area, photo; then it waits for the worker, which resolves the chart by a stand-in and passes the photo. The case itself plays the phone's upload.
- **The app's `server` mode has six screens** (`src/account/`), one open at a time, chosen by the step the person is at. Its client sends two kinds of request: allauth's, and one read of Glow's own (`src/api/glow-api.ts`, `OWN_ROUTES`). It has sent no command yet.
- **The sample screens** for consent, birth, profile, photos and preferences run in `fixture` mode on `src/onboarding/`, `src/profiles/` and `src/media/`. **The other samples stand on those:** discovery, interactions, chat and notifications import their stores and facts.
- **What the sample screens lack:** the four fields of OD-60 with their display choices, the "show me" sets, the filters, an area, the sensitive-fields consent, the change limits, and every screen before an account.

## Decisions for the three sessions

### D1 — Three sessions, the client first

- **AC2-A, the client.** Every request, what the app remembers of the answers, the area list, the photo's way in, and the run without a browser from sign-up to a visible profile. No screen.
- **AC2-B, the way in.** The screens before an account, the seven steps, and the page that waits.
- **AC2-C, looking after it.** The member's own page and what hangs from it.

The client is apart because its review is about private data and repeated commands, and the screens' about what a person reads and can do. The screens are two sessions because together they are about twenty, and AC1-B's six with their client were already a long session.

**The alternative was two,** with all the screens in one. It saves one round of review, and makes the review that matters most to members the largest one.

### D2 — The samples stay until AC3

**`fixture` mode does not change in AC2.** Its screens and their 116 rendered checks stay until AC3 replaces the last of them, and then go together. If AC2 took the onboarding, profile and photo samples away, discovery, interactions, chat and notifications would lose what they stand on, and AC3 would have to rebuild it for a few weeks' use.
- AC2's screens open in `server` mode alone, and build no sample (AC1's D6 and its test on imports).
- So AC2 takes no button away that repeats a tab. That entry (DM-127), and C-10's sixty API tests, go to AC3 whole.
- PF01 §8's rule holds: AC2 adds no screen that runs on a sample.

### D3 — The server says where a person is

- **After every sign-in, start and return to the front** the app reads `profile/completion`, and what the next step shows. It keeps no progress of its own. This is also what AC1-B left: a session ended elsewhere is noticed on the return.
- **The step is the first of these that is open, by what the server holds:** the adult check and consent, one step; what they are looking for, name and gender; the two private questions; whom they would like to meet; birth details; area; photo. The server reports five of them as missing. The two private questions and whom they would like to meet it never asks for, and D11 says when each is open. A person who stops and comes back is at the right one, on any phone.
- **`chart` is missing in two ways,** and `birth-input` tells them apart. With no details, or details that the server calls `missing`, `ambiguous`, `unsupported` or `unavailable`, the birth step opens and says why. While they are `pending`, Glow is working and the person is asked for nothing.
- **The answers of one reading can come from two moments,** since the worker can finish between them. Where one says that the photo or the chart is missing and another shows it there, the app reads both once more. If they still differ, it counts as Glow's own work: no step opens for it, and the waiting page asks again by itself.
- **When only Glow's own work is left,** the waiting page says what is being checked. It also says that the profile then shows to others by itself. It asks the server again after 2, 4, 8, 16 and then every 30 seconds while it is open and in front, and at once when the person asks. **After two refreshes of the token with no answer nothing goes out by itself any more,** since a third could end the session (AC1's D8). The page then says that Glow cannot be reached and offers to ask again, here and on the member's own page. A press, or a return to the front, asks anew. After two minutes its words change: this takes longer than usual, and the app may be closed. It promises no time.
- **Something that lapses later,** such as a photo that was rejected or a new consent text, brings the member's page with what is missing at its top, and not the whole path again.
- **Sign-up is over once the upload of a first photo was asked for, and the server shows it:** the version of the photos' collection is 1 until then and above 1 for good, also after a photo is removed (`media.py`, `collection_version`). Until then the app opens the first open step. From then on a start or a sign-in opens the waiting page while only Glow's own work is left, and the member's page otherwise. Without this, a member whose only photo was refused or removed would land on step 7, with no way to their own page or to taking back a consent. Until AC2-C has built that page, the app opens the step instead. **In the same run the waiting page still leads back to the step:** to step 5 for birth details that gave no chart, and to step 7 for a photo that was not approved (the interface standard, sections 4.5 and 4.1, SU-7).
- **A paused member opens at their own page,** also while only Glow's own work is left. The waiting page says that the profile then shows by itself, and a paused one does not. Their page says what is being worked on, and that the profile stays paused until they resume it. The server takes a resume once that work is done.
- **Every page of sign-up has a way to sign out, and so has the waiting page.** It never looks like the main thing to do. Today the signed-in page has it (`src/account/screens.tsx`), and these pages take that one's place; on a phone the way stops at the photo until P09.2. Once AC2-C has built the member's page, the waiting page leads there too.
- **`visible` and something missing can stand together.** After a new consent text the profile's state stays `visible` until the next write that checks the requirements again (SV2's D9; `recompute.py`). A "show me" save is none. **Other people stop seeing it at once all the same:** discovery reads the consent itself, so it shows the member to nobody, and refuses them its own pages (`glow_discovery/predicates.py`, CONSENT; the case `predicates.consent`). So the page names what is missing, and says that others see the profile, or that they do not, only by `visibility`. With a new consent text it says neither, whatever `visibility` holds (the interface standard, MP-3).
- **The page also says neither after a change that can move who sees the profile, when the answer does not tell what came of it.** Such a change is a pause, a resume, and every other one after which the server works out anew whether the profile shows (`recompute.py`), such as the consent, a photo's removal or the birth details. Such an answer is none at all, one that cannot be read, or `provider_unavailable`, which can also follow a save that took effect (`tx.py`, `run`). The app then reads the thing and completion at once, and says one of the two again only by a reading made after that. A reading waits for a change that the server has begun (`read_account_shared`), and one that is still on its way shows at the next.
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
- **The same command goes again with the same key,** as long as the app runs: once by itself after a refresh of the access token (AC1's D8: the server refuses a request that is `unauthenticated` before it does any of it), and otherwise only when the person asks. One is then no longer the same: a save of the birth details that left the date alone, once that date has changed. It is made anew (D10).
- **After a restart nothing is sent again.** The app reads what the server has, which shows whether the command arrived. That is why keys are not stored.
- **One command at a time** for all that shares a version, and each carries the version that the server last gave, or 0 where it holds nothing yet. **Four versions behave unlike the rest,** and are read in the code first: a consent expects the version its read gives, which is already one ahead (`contract.py`, `onboarding_eligibility`, `sensitive_consent`); "show me" sets and filters share one version, which a save of "looking for" can move too (SV2-S, D2), and which taking back the sensitive-fields consent moves, with those of the two private fields; the profile's text, the area, a pause and a resume share the profile's, which the server moves by itself when a profile becomes ready or stops being ready (`recompute.py`); a photo's grant and an order go by the collection's, which moves at each step of a photo's check, and a removal by the photo's own.
- **Only what a change is made from can hold it back,** or what is looked at before it goes out (D12). What is only shown beside it, or read again after it, is not asked for first and holds back nothing: the number of corrections above all (D10), and the catalog where a consent is taken back (D9, D12).
- **Where one press saves several things, the app looks before each of them,** and not only before the first, whether something that the press changes was changed elsewhere since the page showed it, to something that is not asked for. A set that the person puts back at everyone is such a thing too. What could not be read again after the save before is read first. If something was changed, nothing more goes out. The page says what is saved already and what Glow holds now, also where the person's own choice stands in its place. **A newer choice that the app has read while the person's own one stood in its place was not shown.** So it counts as well, also on a page that saves one thing, and also for the answer of step 2 that waits. The page names it, and the next press saves the person's own choice over it.
- **A press that finds nothing to send makes sure of it first.** After a lost answer, what the page takes for held can be older than what Glow holds. So the app reads it again. If that fails the page says so, and calls nothing held or saved. If Glow holds something else, the page shows it and stays.
- **Once all of a page is saved, the same button leads on** (the interface standard, SU-5). Where the page would stay, the app asks the server where the person is. If that fails, the page says that all is saved, and that what comes next could not be loaded. A page that could not be read keeps its button open too: the press reads what is missing, shows it, and sends nothing. While a press only asks, the button says "Checking.", and not "Saving."
- **A choice that Glow stops offering while its page is open is named, on every page.** Nothing is sent for it. What Glow holds stands, and is never taken for an answer that the person took back.
- **After an answer that is no success,** with D3's rule beside it where the change can move who sees the profile:

| Answer | What the app does |
|---|---|
| No answer | Says that it does not know whether it was saved, keeps the form, offers the same command again |
| `stale_version` | Reads the thing and the catalog again. Where nothing that the person saw has changed, the app sends a new command by itself, once, with the version just read and a new key: a pause above all, and never a birth detail or a consent. Otherwise it shows what changed, keeps what the person typed, and asks again for a choice that is gone. A consent whose text is new is shown and accepted anew |
| `not_found`, on a read | Nothing is held yet: the form is empty, and the first command carries version 0 |
| What the change needs could not be read, before it went out or after `stale_version` | Says that this press did not save it, and that the app could not see what Glow holds. It never says that what was typed is not saved, since an earlier press may have saved it. Keeps the form, and offers it again |
| `invalid_request` | Says what is wrong where the app can tell, such as a date in the future, a place left blank, or an area that is gone. Keeps the form |
| `policy_unresolved`, `provider_unavailable` | Glow cannot do this now. The app says so, keeps the form and offers the same command again. Reading again mends neither |
| `rate_limited` | Reads the change limits again, and says when the next change is possible. No time brings a correction of the birth details back: D10 says what the page then shows |
| `forbidden` | Reads the age state, the consents and completion again, and goes by them. At the adult check it means a date under 18 and nothing else (D9). At the birth details it means such a date, or no pass, or no consent; at the two private fields, no consent for them; at a "show me" save, one of those two narrowed without the current consent (D12); at a resume, something missing |
| `state_conflict` | Reads the thing and completion again, and goes by them |
| `idempotency_conflict`, `unsupported_contract`, a malformed answer | A fault: nothing of that answer is adopted, and the form is kept |

### D6 — The area is chosen from a list in the app

- **No route gives the 925 areas.** The server maps coordinates to one, and takes an area's ID. The app gets the list as a generated file, from the server's own (`glow_profiles/data/cbsa_areas_2024.tsv`): ID and name, about 30 KB, public data. A test compares the two files, so neither moves alone.
- The person types part of a city's or state's name and picks from what fits. The 925 names hold a state's two letters alone ("Abilene, TX Metro Area"), so the app holds the states' names too. **What a member reads leaves out the ending** "Metro Area" or "Micro Area" (DM-132), here, on their own page and later on AC3's cards. All 925 names stay different without it. The generated file and the test keep the server's names whole. **The search looks at the name as it is shown:** with the ending in it, "mic", typed for Michigan, fits 539 of the 925. Two names have an accent ("Cañon City", "Española"), so the search takes a letter with and without it as the same. The screen says that an area can be large, that its name shows with the profile (the server sends it to everyone who may see them, `glow_discovery/contract.py`, line 188, and there is no switch for it), and that whoever lives in none picks the nearest (SV2's D5).
- **The alternative, a new route,** would follow a change of the table without a new app. The table changes about once a year, and the contract would grow for it.
- **The phone's own location is not in AC2.** OD-60 allows it and the server has the route, but it needs a native package, a permission and the stores' privacy answers, and only a phone can show that it works. It goes to **P09.2,** the first item with a device.

### D7 — The photo's way in is a stand-in, and says so

- **What is recorded:** `MediaUploadGrant` gains no field, and how the store's credential reaches the phone is P11's, once PV04 has verified its form (DM-57, U3 and U6; `production-contracts.md`, "P04.3"). So AC2 does not choose it.
- **What AC2 builds:** the app's upload behind one small interface: it is given a grant and the bytes, and answers "sent", "refused" or "no answer". In `server` mode, which is development only, its one form sends the bytes in one `PUT` to a fixed path of the same origin, with no access token and with the grant's reference in a header of its own. The reference is a secret (`production-contracts.md`), so it is never part of an address. This is also the real store's shape: R2 takes a `PUT` to a signed address and [no form upload](https://developers.cloudflare.com/r2/api/s3/presigned-urls/), and answers a late upload and a changed one [with the same status](https://developers.cloudflare.com/r2/pricing/) (both read on 26 December 2026), so the app does not tell the two apart. **The grant is asked for only when the bytes are read and checked,** since it lasts 60 seconds.
- **The other end is the proof's,** in `composed-serve`, never in `glow_server`: it takes a `PUT` for one grant, once, before its expiry and within the byte limit; puts the object in the sample store; and hands the store's own event to `record_upload`, which is what the composed case does by hand today. It lists nothing, reads nothing back, logs no reference, and refuses any other method.
- **The R2 adapter replaces that one form,** and nothing else of the client.
- **So AC2 needs no store account.** M07's list (19 November 2026, line 8) says that R2 is first needed by AC2, for a real upload. PF01's order from 1.20 puts the free services' adapters in stage 2, and DM-57 puts the credential with P11. This brief follows those two.

### D8 — What a photo shows, for now

- **On a phone nobody can choose a photo yet.** The app's picker answers "unsupported" there until a bounded reader of the phone's file is built and shown on a device (the P11 plan, N01). The web harness can. So AC2's whole way is walked in the harness, and a phone stops at the photo step, whose words say so in development.
- **The app cannot show a photo from the server.** `approved_delivery_ref` is an opaque reference, and delivery is P11's. The member's page shows the picture from memory while the app that chose it runs, and otherwise a placeholder with the state in words.
- **The limits are the development policy's** (PNG, 1 MiB, 2,048 pixels a side, four photos). They stay in one place in the app. C-06 stays with the photo processor, and so do Nathan's limits for launch (OD-113). The photos' page has room for his six. While the policy allows four, it offers no fifth, and says how many there can be by the number that the app holds.
- **The contract gives no reason for a rejected photo** (`MediaLifecycle`). So the page says that it was not approved and that another can be chosen, and does not guess why. The photo check's item adds the reason (OD-113).
- **An upload that did not finish** counts against the four (C-11), whether it was refused, was not answered, or was cut off by a restart. In each case the app reads the photos again. One that is still `upload_pending` did not finish: the app says so, and offers to try again, which removes the unfinished one first, or to remove it. **What became of a photo is told by that reading,** and not by the store's answer alone. One that is gone by then was removed meanwhile, and is not called saved. If the photos cannot be read, the app says that it does not know. **Only a photo that did not finish, or was not approved, is removed for another one.** The app reads the photos again right before that, and one that has arrived meanwhile stays.

### D9 — Consent and age

- **The consent's words come from the server** (`catalog`, `consents`), with their version, and are shown as they are, in a part of their own. They are development text until P08's. The app adds one plain sentence beside them and no summary.
- **The date is shown back in words, with the age it makes, and confirmed before it is sent:** in a line under the field, not on a page of its own. A mistyped date that passes costs the one correction to put right (D10), so this confirmation stays beside the later one. The screen says that Glow is for adults and that the date stays private.
- **Two commands leave this step,** the date and then consent, as the brand's flow has them (the interface standard, section 4). So whoever is under 18 leaves no consent behind. If the second fails, the first stands, and the step shows only what is left.
- **A date under 18 is refused, and a page of its own says so plainly:** Glow is for adults, and it did not keep the date. Sign-out comes first. Below it, in a quieter line for whoever mistyped, is a way back to an empty form. The page does not say which date would pass, and the app makes no check of its own before the server's. The app does not lock the form: the server lets an account with no earlier pass try again, a lock on one phone is easy to get round, and it would shut out whoever mistyped twice. What Glow does about a suspected minor is G-01's, for P07.
- **With no correction left and no pass held,** the step offers no date and says that support can help, since the server refuses every date then.
- **Taking this consent back is on the member's page (AC2-C).** The server has the command (`decide_onboarding_consent`), and its own text promises it. A sheet says first what follows (DM-132): the profile stops being shown; conversations stay readable, and nobody can send a new message in them; nothing that Glow holds is deleted; and once the member agrees again, the profile shows by itself if nothing else is missing, while a paused one stays paused. Afterwards the member's page has the consent at its top as what is missing, and the way to give it again. **The sheet is the one that the brand drew for the other consent** (DM-132, BS6; the interface standard, section 12.3). Its words here, and the place that opens it, are asked of the brand first (D15).

### D10 — Birth details, and the one correction

- **The form shows the date from `OwnAgeState`,** as text. "Change the date" opens it, and says first that this uses the one correction (OD-103; DM-124), before the first chart too, and that a date under 18 ends the age check.
- **A time is required** (OD-61). The person says whether it is exact or about right. "Unknown" is not offered, since the server refuses it, and a short help page says where people usually find it.
- **The place is free text.** The app takes the spaces off its ends and sends one Unicode form always. It sends no time zone, and gives back what the server holds for whatever the person did not change, the time zone and its source included. So the app never makes a difference of its own (DM-124; SV2-L2).
- **No version protects the date,** so the app reads the age state right before each save of the birth details that leaves the date alone: one that gives no date, or the one that the page showed. **The page offers no save while no age state is held, and gives a date only where the person has changed it.** Should a save that leaves the date alone come with none held, the app reads the date and sends nothing, and the page shows it first. If that reading fails, nothing is sent; and where the same save had gone out before, it is still not known whether it was saved. If the date is another one than the page showed at the press, nothing is sent either. The app then also reads the details, the number of corrections left and completion, the page shows them, and the person confirms again.
- **All three are shown together and confirmed before the first save and every later one.** The confirmation says how many corrections are left, by `OwnChangeLimits`. The app reads that number again after each save of the date or of the details, also after one whose answer does not tell what came of it, and after `stale_version`. **Where it cannot be read, it holds back nothing,** here or at the first step (D9): the form stays open, and the page says that it cannot tell how many are left, and that a change may use the last one. The server counts, and a date under 18 ends the adult pass whatever its limits say (SV2-L's D1; DM-120). **With none left, the form is closed only while the details are `pending` or `resolved`:** the page then shows them, says that support can help, and offers no form. It says no more than that: no support route exists before P07.
- **While they are `missing`, `ambiguous`, `unsupported` or `unavailable`, the form opens with none left too,** with the date as text and no way to change it. The server takes such a save (the contract's `OwnChangeLimits`; `change_limits.py`, `ON_THE_DATE_HELD`). The app's own way leads there: a date under 18, typed by mistake at "Change the date", ends the adult pass and leaves the details `missing`; the right date then takes the one correction. With no form, that person could never finish.
- **How many are left is the server's number.** The setting allows from one to three, and the approved lines fit one. The app writes the number from `OwnChangeLimits` wherever a line has one. A setting above one needs the brand's words first, and P07's console says so.
- **While no chart came out,** the screen says that other details on the same date take no correction, and pressing on with nothing changed goes by the server (`change_limits.py`, `ON_THE_DATE_HELD`). Where it could not use the details (`ambiguous`, `unsupported`), the same ones change nothing, and the screen says so. Where it could not work the chart out (`unavailable`), or the date has moved on (`missing`), the same time and place are confirmed and sent again: that takes no correction, and asks for the chart once more. No stand-in on the real server gives one of the first three, so Node's tests show them and the journey cannot.

### D11 — The seven steps of sign-up, and what waits until later

- **Sign-up has seven steps** (OD-114), in this order: (1) birth date and consent; (2) what they are looking for; (3) name and gender, and for whoever looks for romance the two private questions; (4) whom they would like to meet; (5) birth time and place; (6) area; (7) photo. Each says where the person is, and has a way back (the interface standard, section 2).
- **What they are looking for has four answers,** and the person picks one: a romantic relationship, friendship, a professional connection or creative collaboration. The catalog gives them (`looking_for_answers`), in its order and with the list's labels. The screen says that the answer sets whom Glow puts first, that they will see people who look for the same thing, and that all of it can change later. **It names none of the ten categories.** The answer waits in the form's memory until step 3 is saved, since the server takes no field before the profile. **While it waits, step 3 stands before every later page,** also where another phone has brought the person further meanwhile. The app then sends the profile, without words, then "looking for", then gender. **The server sets the preset, and whom the person starts with, in the save of "looking for"** (SV2-S). The app sends neither.
- **The two private questions are sexual orientation and relationship status,** on a page of their own, for whoever looks for romance. The page shows the sensitive-fields consent first, as the server has it, and sends no answer before that consent is accepted. **The consent goes out only together with an answer:** whoever skips the page, or goes on with nothing chosen, saves nothing, whatever was ticked (the interface standard, section 4.2). Each question can be left open, and one press skips the whole page. The page is open while neither question is answered and the person has not yet said whom they would like to meet. **If its reason goes while it is open,** such as by a change on another phone, the next page on the path takes its place, and says what a press that was still running came to. Whoever looks for something else is not asked.
- **Step 4 is there for the person: whom they would like to meet,** by gender and by age. Both work both ways (OD-60), so they also decide who sees the person. The profile shows by itself as soon as the last check is done, and only a profile that shows can be paused. So whoever was asked later would first be shown to everyone, with no way to prevent it.
  - It starts at everyone and the whole age range, carries OD-64's notice, and needs no second consent. One press goes on, and saves what the step shows: the ages first, then the genders, so that an interruption leaves the step open. **The command carries all four "show me" sets,** and the step asks about one. So the app reads them just before, changes gender alone, and sends the other three back exactly as the server gave them. "Looking for" above all: sent as everyone, it would be a choice of the member's own, and undo what their answer started (SV2-S, D3).
  - It is open until the person has chosen the genders, everyone included. The server says so (`show_me_saved`), and the app keeps no mark of its own. The version of the preferences does not show it, since the save of "looking for" moves that version too.
  - Its words are the brand's for its preferences (the copy drafts, section 5).
- **Everything else comes after,** on the member's page: a few words about themselves; a second answer to what they are looking for, which the app sends after the one they have, since the first sets the priorities (SV2-S, D2); the finer answers for romance (long-term, short-term, casual, still figuring it out); own words; the other "show me" sets; and the distance. The last page of the path offers them once. Whoever skipped the two private questions, or was not asked, finds them there.
- **"Once" means: when the profile becomes ready in the run of the app in which the person finished the steps,** also if the app was in the background meanwhile. A member whose profile comes back later, with a new photo or a corrected birth time, does not see it again. Nor does somebody whose first photo did not finish and was removed before the app was closed: the app cannot tell their next photo from a later one. The app keeps no progress (D3), so whoever closed it while waiting does not see that page either, and finds the same rows on the member's page. A row shows only where it applies: the finer answers and the private questions for whoever looks for romance, the questions only if they were passed over, and the distance only where the server lists more than one choice.
- **The brand has drawn it so** (D15).
- **Sign-up asks for no number one category, and gives one:** the preset's (OD-114). The ten categories, and a mix of one's own, are on AC3's screen.

### D12 — The four fields, and the two-way notice

- **The lists, limits and labels come from the catalog,** never from the app. A field whose list is empty is not shown, as orientation's was before SV2-S. A value marked `choose_again` is asked for anew, and a list with one distance choice shows none.
- **Before the last change of a field** the screen says that it is the last for now. The server gives the time of the next only once none is left (`next_change_at`, a moment in UTC), so the screen shows its day and time from then on, in the phone's own time (OD-64; `OwnChangeLimits`; BD-24). An optional field that the person leaves alone is not saved, since "not stated" would use the free first choice.
- **Each field says whether others see it.** "Looking for" always shows, so it has no switch. The other three have one, which is off until the person turns it on. At sign-up the page says in a line that the answer does not show on the profile, and the switch is on the member's page.
- **Each "show me" screen carries OD-64's notice,** in the development words that the carried-items file has.
- **A save of one "show me" set sends the other three back as they are held,** as in step 4. **A save that the app sends again by itself after `stale_version` is built from the sets just read,** never from the ones before: those could undo what a new answer to "looking for" has moved. A held one can stand in the way: narrowed on a field that may no longer be narrowed, or with a value that has been retired. The server then refuses the save, except where "looking for" holds just the member's own answers (SV2-S, D4). **It answers `invalid_request` and names no set,** so the app looks before it sends, by the catalog (`narrowable`, `retired_values`). The page says which set it is and asks for it anew; one on a field that may no longer be narrowed can only go back to everyone. **So can a consent whose text is new:** with orientation or relationship status narrowed under the older text, the server refuses every such save (`forbidden`; DM-55), also one about another field. The app sees that beforehand too, by the version that the member accepted. The page then offers the new text, or whichever of the two is narrowed back at everyone.
- **A field that may not be narrowed has no "show me" choice** (the catalog's `narrowable`; OD-60). With gender's switch off, step 4 shows the ages alone, and saves everyone. If the switch goes off while the page is open with a narrower choice, nothing is saved as everyone by itself. The page shows what has changed, and the person saves again. **While "looking for" may not be narrowed, no page says that people see those who look for the same thing,** since the server then passes over that rule (DM-135).
- **The page for "looking for" among them says** that whoever picks exactly what they look for themselves has the two go together from then on (SV2-S, D3).
- **Orientation, relationship status and their "show me" sets open only with the sensitive-fields consent.** Before it is taken back, the screen says what is removed, and that stating a field again counts as a change.

### D13 — Pause goes by the server's answer

AC2-C builds the control, which no item named (M09's P-01).
- Pause is offered only while the server says `visible`; it refuses one from any other state. While a pause is being saved, the page says so. **After one that the server refused it says that the profile is still shown,** where completion, read again, says so, and offers the pause again. After a pause or a resume whose answer does not tell what came of it, D3's rule holds: the page says neither, and goes by what the server then says.
- A resume that is refused because something is missing says what.
- **`server` mode has no tab bar before AC3,** since two of the three tabs would be empty. The member's page is its home, and AC3 adds the bar around it by the same answer.

### D14 — The screens before an account

Two, and a help page: the welcome, how it works, and later the page about a birth time. The interface standard lists them (section 3), and the copy drafts have their words (version 1.1, section 5). They open for whoever starts the app with no session and no code waiting, with "Sign in" beside "Get started" on the first of them. They do not come back after a sign-out, a session that ended or a recovery, as long as the app runs. After a restart they do: the app keeps no mark that says somebody was here, and AC2 adds none.

### D15 — What the screens say

- **Production copy from the brand's copy pass** (sections 3.3 and 3.4) and copy drafts, as PF01 §8 has it. A line that neither has is written in the same voice and listed in the record for the brand. The small headings above a section follow the standard's length.
- **The identity check is not a step** (OD-68), and no screen names one. The live selfie that Nathan wants at launch (OD-113) comes with an item of its own.
- **The brand has drawn AC2's pages, and Nathan approved them** (glow-docs, `interface.md` 0.4; BD-14 to BD-25): sections 3 to 4.7 for AC2-B, section 12 for AC2-C, and the words in the copy drafts 1.3, sections 7 and 9. Where this brief and that standard differ on how a page looks or reads, the standard wins; on what the server does or is sent, this brief.
- **Two things are still asked of the brand, before AC2-C's prompt:** the words of the sheet that takes back the onboarding consent, with the place that opens it (D9); and the words for a thing missing other than a photo or a new consent. **A third holds up no prompt:** where the way to sign out stands in sign-up and on the waiting page, and where the waiting page leads to the member's page (D3). The words for both exist. Without an answer the session places them, and lists them in its record for the brand. The manager asks Nathan once, for all three.
- **These follow a drawn page and need no drawing of their own:** relationship status, as orientation; name, words about oneself and the home area, as a field; the preferences, as step 4 with its notice. The session builds them so, and lists each in its record for the brand.
- **AC2-A builds no screen.** It waits for M10, which Nathan placed before it (OD-118).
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
2. After each of the seven steps, a new client on the same account is at the right next one. The run takes one person through romance, with the two private questions, and one through friendship, without them, and the server's reads show each one's preset. Whoever went on from the step on whom they would like to meet is asked neither that nor the private questions again. **After that step `looking_for_follows` is still true,** for both. A member who removed their only photo, or took back their consent, is at their own page on a new start, and at no step (D3).
3. Two app starts never send the same key. A command whose answer was lost, sent again in the same run, takes effect once.
4. Each row of D5's table, on a server that gives that answer. For each kind of change that can move who sees the profile, also no answer, one that cannot be read and `provider_unavailable`, with what the page may then say (D3).
5. **A member who takes back consent, edits their profile and consents again is `visible` with nothing left to press,** the fault that the sample had (AC1-A's review). By the server's code it cannot happen, since the consent's own writer ends with the recompute (`operations.py`, line 1069). The run shows it.
6. The photo's way in takes one upload for one grant, in time and within the limit, and nothing else. It is in the proof's package alone, and no import of `glow_server` reaches it.
7. A sign-out, a session's end and another member's sign-in leave nothing of the earlier member in the store, while a request of theirs is still on its way.
8. No private value of D4's list is in any output of the job, by the scan.
9. The app's area file equals the server's, by ID and name.
10. **Sessions, from C2's review:** a load that throws does not stop the next one; at the front an older entry is asked for before a refused write is tried again, which closes the path that its finding 1 found; the test of overlapping steps also refuses writes and deletions; and two sessions named in one load have a test.

### AC2-B — The way in

**Acceptance:**

1. In a browser against the composed server: welcome, how it works, sign-up, the code, the seven steps, the waiting page, and a profile that is ready.
2. Signing out from each step's own page and signing in again opens that step. From step 3 before its save it opens step 2, whose answer waited in memory (D11). Going back keeps what was saved.
3. No birth detail is sent before it was shown back and confirmed. What was not changed goes back as the server holds it, by a test on the request itself. Where the date was changed elsewhere, nothing goes out before the page has shown the new one, with the number of corrections left. While no age state is held no save is offered, and a date is given only where the person changed it.
4. Each step's four states: ready, waiting, error and, where it applies, restricted. After each error the person can go on, and keeps what they typed. **On each page that saves, three more things are tried** (D5): an answer that is lost, and then a change back; a change on another phone, once between two saves of one press, and once before the press, read by the app while something else stood typed there; and a choice that Glow stops offering while the page is open.
5. A date under 18, a future one and an impossible one are each refused in words, and none is shown as saved. **A date under 18 ends the adult pass also where the change limits cannot be read,** at the first step and at "Change the date", by a test: once with a refused reading, and once with one that gets no answer.
6. With the correction used and the details `pending` or `resolved`, no form for the birth details is offered. With them `missing` it is, with the date as text, and the save is taken. The journey gets there by the app's own way: a date under 18 at "Change the date", then the right date, then the details.
7. No sample is built, no address of the app but the step's own opens, and `fixture` mode's rendered suite passes unchanged.
8. The screens hold at 320 points with text at 200%, as AC1-B's check 14 has it, with the focus on the title and on an error.
9. Each of the four answers is walked once, and romance twice: with the two private questions answered, and with the page skipped after the box was ticked, which sends nothing. No orientation and no relationship status is sent before its consent is accepted, by a test on the requests. No page of sign-up names one of the ten categories. With gender or "looking for" not narrowable, steps 2 and 4 say and offer only what then holds (D12), by a test.

### AC2-C — Looking after it

**Acceptance:**

1. In a browser against the composed server: each thing of the member's page is changed and read back after a new sign-in.
2. Before the last change of a field the screen says that it is the last for now. With none left it gives the day of the next, by the server's date. A refusal shows the server's new number.
3. Every "show me" screen carries the notice. Orientation and relationship status cannot be stated or narrowed without their consent, and taking it back removes what D12 says.
4. A pause that was refused never says that the profile is hidden. With its answer lost, a pause, a resume, and the onboarding consent taken back and given again each say neither until the server was asked (D3). A pause that was saved is still there after a new sign-in.
5. A photo that is removed, rejected or unfinished says what it is in the member's words, and the page says when a profile stopped being ready because of it.
6. **Taking back the onboarding consent** says first what D9 lists. Afterwards the server says `incomplete`, or still `paused`, and the page has the consent at its top. Once it is given again, a profile with nothing else missing is `visible` with nothing left to press.
7. A save of one "show me" set leaves the other three as they were, and `looking_for_follows` too, also when the app sends it again after `stale_version`. A held set that stands in the way, by a retired value, by its field's switch or by the sensitive-fields consent's new text, is named before anything is sent, with D12's way on.
8. The checks 4, 7 and 8 of AC2-B, for these screens.

## Owned paths

- **AC2-A:** `apps/mobile/`: `src/api/`, `src/account/` (not its screens), a new `src/member/` and `src/areas/`, `scripts/` (the area list's script and its test), `journey/`, `package.json`'s scripts, `README.md`; `proofs/postgres-ordering/`: `composed_serve.py` and what it needs of `composed_support.py`, `tests/test_composed_commands.py`, `tests/test_journey_offline.py`; `.github/workflows/foundation.yml`, the job `app-journey`; `docs/operations/local-development.md` and the CI policy's paragraph on that job.
- **AC2-B and AC2-C:** `apps/mobile/`: new screens in `src/member/`, and the store's files there with their tests, for the points that the carried-items file gives to each; the files of `src/app/` that open them, `src/account/` `root.tsx`, `routes.ts`, `screens.tsx`, `copy.ts`, `context.tsx` and their tests, `account.test.ts`, `src/components/ui.tsx` for a part that both modes can use, `journey/browser.spec.ts`, `README.md`. `ServerRoot`'s `Stack.Protected` lines decide what opens (`src/account/root.tsx`), and `routes.test.ts` holds the whole list.
- **None of them:** `services/api`, the contract, a migration, the proof's suites and cases, `src/onboarding/`, `src/profiles/`, `src/media/`'s sample adapter and store, `src/eligibility/`, `rendered/`, a new package, a native build.
- **Read, not changed:** `src/media/`: `picker.ts`, `picker.web.ts`, `picker-core.ts` and `policy.ts`, whose reader and limits AC2 uses.

**Earlier tests expected to change:** `src/account/routes.test.ts` (the list of closed files; and its rule that no sample can be reached, which refuses every file under `src/media/` today: it lets through the four files named above, by name, and nothing else of that folder); `src/account/overlap.test.ts` and `sessions.test.ts` (AC2-A's check 10); `journey/scan.test.ts` (new kinds); `tests/test_composed_commands.py` (line 129: `composed-serve` hands a `PUT` to the application today). Each prompt has the full list, by PF02-R25's sweep at its commit.

**Governing Markdown:** the CI policy (AC2-A); `apps/mobile/AGENTS.md` only if the two modes' description changes.

## Carried entries this item takes up (PF02-R30)

| Entry | Where it goes |
|---|---|
| OD-64's notice on each "show me" screen | D11, AC2-B; D12, AC2-C |
| What is left, before a last change or correction (SV2-L's D4) | D10, AC2-B; D12, AC2-C |
| A birth date confirmed before it is sent, at both steps; with none left, a form only while the details still have to be given | D9 and D10 |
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
| C3's delta review: the workflow's three comments and a test's name | Taken by M10 (`1a4d606`) |
| The workflow's comment on a leftover `apt-get` (SV5 C2's review) | Taken by AC1-B (`36f032e`) |
| The comment on the two scans, above the migrations' step (M10's review) | AC2-A |
| The Chromium install's first attempts (DM-97) | AC2-A, which changes that file: its record lists each since M10's list, which ends at run 52046688590 |
| Area names without their ending; the day of the next change; the save of step 4; "once"; a new consent text; the number of corrections; the pages that follow a drawn one (the brand's session, 26 December 2026) | D6; D12; D11; D11; D3; D10; D15 |
| Taking back the onboarding consent (DM-132; BS6) | D9 and D15; AC2-C, check 6 |
| The token for a saved state; the small headings' length | D15 |
| A pause that was not saved hides nobody | D13, AC2-C |
| A member left `incomplete` with nothing missing | AC2-A, check 5 |
| Before a button that repeats a tab goes | **To AC3** (D2) |
| Whether sign-up asks for a number one category | Answered by OD-114: the preset gives one (D11) |
| The birth form (OD-103; DM-124; SV2-L2) | D10, AC2-B |
| C-10, the API tests named for the samples | **To AC3** (D2) |
| The phone's upload has no way in (`local-development.md`) | D7, AC2-A |
| The upload's credential, C-06, C-11 and N01 | **Stay** with the R2 adapter, the photo processor and P11; D7 and D8 say what AC2 does meanwhile |
| The phone's approximate location (OD-60) | **To P09.2** (D6) |

## Review plan

Each session: the manager's verification; one full exact-head code and security review; any correction (D-07); the Dev Manager's pre-merge read.
- **AC2-A's review** writes a threat model: a second person on the same phone while the first one's request is on its way; a command sent twice, late, after a restart, or by the app itself after `stale_version`; an answer that belongs to another account, thing or version; what a log, an address or a CI artifact holds of a birth detail or an orientation; and the photo's way in, for somebody who guesses or reuses a grant.
- **AC2-B's review** looks above all for a birth detail that is sent without being confirmed or that differs without the person's doing, a step that cannot be left, a private answer that is sent before its consent or that the page makes look required, and a word that promises more than the server does.
- **AC2-C's review** looks above all for a choice that is shown to others against the member's switch, a pause or a consent that is said to hold and does not, and a limit that is found only by a refusal.

**Nathan sees each new screen** (DM-126, BM12): AC2-B and AC2-C send him pictures at phone size, in their sessions, of made-up people alone.

## Classification expectation

Full scope for all three: code, tests, and in AC2-A the workflow.

## Sessions

- **Revision 1** (26 December 2026, App Manager 18, `216bd74`): the brief, for the Dev Manager's first read as DM-130.
- **DM-130** (26 December 2026, `336084e`): approved with BQ1 to BQ15. Its BQ13, a question for Nathan, is withdrawn: OD-114 answers it.
- **Revision 2** (26 December 2026, App Manager 18): the words of the three reports, by script, each old passage found once, and the brief then read whole (PF02-R18). The status, D1's count of screens and this section are the manager's. If AC2-B's prompt finds its fourteen pages too many for one session, it is split after step 4 (the Dev Manager's advice).
- **DM-131** (26 December 2026, `8ad6853`): two pairs of words on SV2-S's save (D5, D11), by script. The revision stays 2.
- **Revision 3** (27 December 2026, App Manager 18, for the Dev Manager's read): the code read again at `e7f4754`, with SV2-S; what the brand's drawings left open, settled in D3, D6 and D8 to D12; D15, the drawings themselves and the two things still asked of the brand; two checks more for AC2-C; and four carried entries that M10 and AC1-B took. D1, D2, D4, D5, D7, D13, D14 and D16 are unchanged.
- **DM-135** (27 December 2026, `6dea35b`): approved with 12 pairs of words for this brief, put in by script, each old passage found once. Put right: what a new consent text does (D3). New: where sign-up ends, and a way to sign out on each of its pages (D3); "once" (D11); a held set that stands in the way, and a field that may not be narrowed (D12). The revision stays 3. **Back to the Dev Manager** before AC2-A builds the step, if the version of the photos' collection cannot carry D3's rule.
- **AC2-A** (27 December 2026, from the prompt at `4f57b36`; `claude/optimistic-ritchie-q0kpjm`): all six parts, code head `a925668`, run 52090088498, fourteen of fourteen jobs ([the record](../testing/evidence/2026-12-27-ac2-a-client.md)). The version of the photos' collection carries D3's rule. The manager verified it and merged it into its branch. One correction is known: after a refusal because of a new consent text the app keeps the old one. **Open, for the Dev Manager:** a paused member whose corrected birth time is being worked on opens at the waiting page, which says that the profile then shows by itself.
- **AC2-A's exact-head review:** [its prompt](https://github.com/amthorn78/glow-dating-app/blob/80d711882cbb2d956eaf1b222817db077eb4e98a/docs/ephemeral/2026-12-27-ac2-a-review-prompt.md). **Changes requested** (27 December 2026): fifteen findings, two of them blocking, in the record's last section, and eight more points, one of them blocking.
- **DM-136** (27 December 2026, `88d7526`): the correction's scope approved, and ten pairs of words for this brief, put in by script: D3 (two answers from two moments; a paused member; a change whose answer does not tell), D5, D8, D12, D13, and check 4 of AC2-A and of AC2-C. The Dev Manager had approved D13 with a pause alone (DM-130), and says that this was too narrow. The revision stays 3. AC2-B's prompt needs no further read.
- **AC2-A C1** (27 December 2026, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/80d711882cbb2d956eaf1b222817db077eb4e98a/docs/ephemeral/2026-12-27-ac2-a-c1-prompt.md) at `f01efd0`; `claude/dazzling-lamport-kod0li`): 23 findings corrected, code head `fd03ea1`, run 52111755615, fourteen of fourteen jobs. The manager verified it and merged it into its branch. **Its exact-head review:** [the prompt](https://github.com/amthorn78/glow-dating-app/blob/80d711882cbb2d956eaf1b222817db077eb4e98a/docs/ephemeral/2026-12-27-ac2-a-c1-review-prompt.md). **Changes requested, narrowly:** nothing blocks, all 23 are closed, and one more is to be fixed (R1, a birth date).
- **DM-137** ([the consultation](https://github.com/amthorn78/glow-dating-app/blob/80d711882cbb2d956eaf1b222817db077eb4e98a/docs/ephemeral/2026-12-27-dm-137-ac2-a-c1-and-c2.md)): **answered** (27 December 2026, `21c1059`). C1 is right as it stands; C2's scope and form; and five pairs of words for this brief, put in by script: D3 (the waiting page after two refreshes), D5, D10 (the date before each save; the number of corrections) and AC2-B's check 3. The revision stays 3.
- **AC2-A C2** (27 December 2026, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/80d711882cbb2d956eaf1b222817db077eb4e98a/docs/ephemeral/2026-12-27-ac2-a-c2-prompt.md) at `cd2aafd`; `claude/confident-volta-v6kjva`): R1 with DM-137's four details, BX4, R2, A and the small points, in 56 of 60 lines; code head `6873560`, run 52130949385, fourteen of fourteen jobs. The manager verified it and merged it into its branch. **Its delta review:** [the prompt](https://github.com/amthorn78/glow-dating-app/blob/80d711882cbb2d956eaf1b222817db077eb4e98a/docs/ephemeral/2026-12-27-ac2-a-c2-review-prompt.md). **Approve with nits,** eight, and DM-137's terms for the merge are met. **AC2-A is done:** PR79 merged at `80d7118` (27 December 2026), and `main`'s own run passed.
- **DM-138** ([the consultation](../ephemeral/2026-12-27-dm-138-date-and-limits.md)), before AC2-B's prompt: the review's N3, a date under 18 that is not sent where the change limits cannot be read; and two smaller points on the birth details. **Answered** (27 December 2026, `5001fb8`): each kind of change names what it can go out without. Eight pairs of words for this brief, put in by script: D5 (what can hold a change back; a change whose reading failed), D10, AC2-B's checks 3 and 5, and the owned paths. The same class is on `main` for each consent that is taken back and for the fields; AC2-B mends all of it first. The revision stays 3.
- **AC2-B:** [its prompt](../ephemeral/2026-12-27-ac2-b-prompt.md), with no further read of the Dev Manager's (DM-138, BY7). It holds all the pages, with one place to stop: after step 4. **Built** (27 December 2026, from the prompt at `9ec3925`; `claude/pensive-hypatia-407okv`): all seven parts, code head `0a00732`, run 52164070161, fourteen of fourteen jobs ([the record](../testing/evidence/2026-12-27-ac2-b-way-in.md)). The manager verified it and merged it into its branch. One correction is known (M1): after a save whose next reading fails, "Continue" does nothing on six pages, and "Try again" beside it works. **Open, for the Dev Manager:** D10 says of all details with no chart that the same ones change nothing; for `unavailable` the server takes them again. **Its exact-head review:** [the prompt](../ephemeral/2026-12-27-ac2-b-review-prompt.md). **Changes requested** (28 December 2026): twelve findings, one of them blocking, in the record's last section.
- **DM-139** ([the consultation](../ephemeral/2026-12-28-dm-139-ac2-b-review.md)): the scope of correction C1, words for D5, D10 and D11, and AC2-B's read before the merge. **Answered** (28 December 2026, `acabe1a`): the scope without F6 and with six things more, and the merge on terms. Six pairs of words for this brief, put in by script: D5 (four rules on a press), D10, D11 (three passages) and AC2-B's check 4. The revision stays 3.
- **AC2-B C1** (28 December 2026, from [its prompt](../ephemeral/2026-12-28-ac2-b-c1-prompt.md) at `830420d`; `claude/dazzling-fermi-xwwu1j`): all that its prompt names; code head `4d3fc21`, run 52286679911, fourteen of fourteen jobs. The manager verified it and merged it into its branch. One gap against D5's first rule is open: a newer choice that the app has read before the press.
- **DM-140** ([the consultation](../ephemeral/2026-12-28-dm-140-ac2-b-c1.md), [the report](../continuity/dev-manager/reviews/2026-12-28-dm-140-c1-and-the-open-case.md), CA1 to CA9): that gap is closed, in C2, with three small points; one exact-head review of C1 and C2 follows. Its words are in D5 and in AC2-B's check 4.
- **AC2-B C2** (28 December 2026, from [its prompt](../ephemeral/2026-12-28-ac2-b-c2-prompt.md) at `441625d`; `claude/compassionate-clarke-slpkl3`): all that its prompt names; code head `c1b8975`. The manager verified it and merged it into its branch. Its run 52325281766 failed in one browser case, by a race of the test and not by C2 (AC2-B's record).
- **AC2-B C3** (28 December 2026, from [its prompt](../ephemeral/2026-12-28-ac2-b-c3-prompt.md) at `e5a549c`; `claude/tender-gauss-jonzdv`): both browser cases mended with their causes shown (OD-21), one line of the private page, and a case for each of six rules; code head `d56fab4`, run 52344612707, fourteen of fourteen jobs. The manager verified it and merged it into its branch.
- **The exact-head review of C1, C2 and C3 together** (28 December 2026, from [its prompt](../ephemeral/2026-12-28-ac2-b-corrections-review-prompt.md) at `5977af5`): changes requested. Two findings block and three are to be fixed (AC2-B's record).
- **DM-141** ([the consultation](../ephemeral/2026-12-28-dm-141-ac2-b-corrections-review.md)): a fourth correction, C4, its forms and words, and the way to the merge. Sent 28 December 2026.
