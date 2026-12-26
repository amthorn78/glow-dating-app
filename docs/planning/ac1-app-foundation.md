# AC1 — The app's foundation

- **Work ID:** AC1 (PF01 1.24, §8, "The app's real client"; the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), section 4.3, item 5).
- **Status: closed, 26 December 2026.** The brief: revision 2, 25 December 2026, by App Manager 17. The Dev Manager approved revision 1 with conditions BM1 to BM12 ([DM-126](../continuity/dev-manager/reviews/2026-12-25-dm-126-ac1-brief.md) and [its addendum](../continuity/dev-manager/reviews/2026-12-25-dm-126-logo.md)), whose words are in; revision 2 needs no further read. **AC1-A is built, corrected once (C1) and verified** ([its record](../testing/evidence/2026-12-25-ac1-a-look.md)). Its exact-head review approves it with nits, and the Dev Manager's pre-merge read lets PR73 merge ([DM-127](../continuity/dev-manager/reviews/2026-12-25-dm-127-ac1-a-pre-merge-read.md)). It merged with PR73 at `290d9a9`. **AC1-B is built and verified** ([its record](../testing/evidence/2026-12-25-ac1-b-account.md)). Its correction C1 is built and verified too. Its exact-head review asks for one small correction ([report](../testing/evidence/2026-12-26-ac1-b-review.md)). [DM-128](../continuity/dev-manager/reviews/2026-12-26-dm-128-ac1-b-review-and-merge.md) settles that correction, C2, and lets PR74 merge on its terms (BO11). C2 is built and verified, and its delta review approves it with nits ([report](../testing/evidence/2026-12-26-ac1-b-c2-review.md)). PR74 merged at `cdfd64d`. `main`'s run on it failed by a race in a browser test, and nothing points at the app. Correction C3, which removes the race, is built and verified. It merged with PR75 at `046d581`, and `main`'s run passed. **AC1 is closed** (26 December 2026).
- **Owner:** Nathan Amthor, by the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 18 (App Manager 17 to 26 December). **Sessions:** two, one after the other, AC1-A and AC1-B, each started by Nathan in `Glow App - No Stream` or his Codex environment, each with its own pull request, full exact-head review and pre-merge read.
- **Starting point:** `main` at `ff444fc` (PR72). Every line cited below was read there. The brand's files were read in `amthorn78/glow-docs` at `663db49`. That repository is private, so this brief names its files and quotes no value from them.

## Outcome

Today the app runs on made-up data inside itself, in provisional colours and the phone's own font. After AC1:

1. **AC1-A, the look:** the app has Glow's colours, typefaces, logo and icons, and the three tabs of the brand's interface standard.
2. **AC1-B, the account:** a person can sign up, confirm their address with a mailed code, sign in, recover access and sign out **against Glow's real server,** and stays signed in when the app is closed and opened again.
3. CI runs that second journey in a browser against the real server on a throwaway database, with no made-up back-end in its path.

It runs in development and test only, with made-up people. Nothing is deployed or served to anyone, no mail leaves the machine, and no provider or HDE is called.

## What the code has today

- **The app is one guarded development build.** `app.config.ts`, `scripts/development.mjs`, `src/config/development.ts` and `src/config/release-guard.ts` each refuse any mode but `fixture`. `src/app/_layout.tsx` mounts one provider, whose store makes the onboarding, profile and photo samples; the others are made from it when a screen first asks for them.
- **No screen reaches a server.** `EXPO_PUBLIC_GLOW_API_BASE_URL` is read by nothing that a screen uses; its validator already takes an HTTPS origin or a private HTTP one, with no credentials or path.
- **The look is nearly one file.** `src/components/ui.tsx` holds nine colours and all but two of the text styles; two web buttons set their own (`src/discovery/next-page-button.web.tsx`, `src/interactions/action-button.web.tsx`). Three more colours are written by hand: two in `ui.tsx`, and one in `app.config.ts`. The typed word "glow" is in `src/onboarding/shell.tsx` and `src/discovery/screen.tsx`. `expo-font` is installed and unused. There is no tab bar and no icon.
- **The server side is ready.** The composed server serves allauth's routes and `GET api/v1/account/access` (SV1, SV5). The proof package serves a folder of web pages and the server from one address, and gives a test the last mailed code by a second port (SV5 C2; `docs/operations/local-development.md`).
- **How allauth's routes answer** (`identity_support.py`, the identity suite): a sign-up answers 401 with a pending verification and a session token; the code, sent with that token, answers 200 with an access token (300 seconds) and a refresh token (30 days); a refresh answers 200 with a new pair, and 400 when it is refused; a sign-out that worked answers 401.

## Decisions for both sessions

### D1 — Two sessions, the look first

The look touches every screen and no server. The account journey adds new screens, so it is built once, on the final components. The other order would build those screens twice. They are apart because their reviews are: AC1-A's is about the screens and what a member can still do on them, AC1-B's about custody of a sign-in.

**AC1-B's order** (DM-126), each part a commit of its own: first the client with its run without a browser (D7 to D9, and D12's job); then the mode, the screens and the browser's journey. If the session runs long, it stops after the first part, which then has a review and a merge of its own.

### D2 — allauth's upgrade does not hold AC1

The carried entry recommends the upgrade first, to the first release that holds both fixes of OD-94. On 25 December 65.23.3 is still the latest and holds neither. **AC1 is built on the pinned 65.21.1.** The upgrade stays its own reviewed change, done when that release is out.
- AC1's client uses only routes that SV1 pinned, and none that a later release adds.
- Upgrading twice, now to 65.23.3 and again to the later release, would need the identity suite and every release's notes read twice.
- **The binding rule stands:** no environment serves sign-in to a person before the upgrade (DM-108, DM-111). AC1 serves none.
- When the upgrade comes, AC1-B's journey is run on it too. That is a check it does not have today.

### D3 — The brand's approval is tentative, and that is enough to build on

BD-12 allows the brand's files to be used as working standards. PF01 1.20 moved Nathan's final approval to stage 3. So AC1 builds on them now, and a later change of a colour or a logo is a change of a file.

**What goes into the app becomes public.** This repository is public for now (OD-51), and a committed file is public from that moment and cannot be called back. PF01 §8 has the app take the tokens, the type, the icons and each screen's production copy, so those are decided (DM-126). It does not name the logo, so Nathan was asked. On 25 December 2026 he answered: *"Publish the logo"* (OD-107). **That is the one form that the header needs.** The app icon, the splash screen and any other form come with P09, and the brand's final approval stays in stage 3. The sessions copy values, files and those words into the app, and no text of the brand's standards.

## AC1-A — The look

### D4 — Tokens, type and logo

- **Tokens** are one generated file, the night theme, whose header names the glow-docs commit it came from and the source file's SHA-256. The script that makes it is in `apps/mobile/scripts/`, so a changed colour is a new run and never an edit. The app cannot read glow-docs when it is built. A test repeats the brand's own contrast checks on that file, and another finds any colour written by hand outside it.
- **Type:** the four font files that the brand's typography standard names, with their licence texts, committed as files, and its text styles. Each file is copied from a pinned source that the record names, with its version and SHA-256. The app never fetches a font. If one fails to load, the phone's font stands in and every screen still works.
- **The logo** replaces the typed word "glow": the brand's horizontal form, as a vector, and no other form of it (D3). Its shapes are copied as they are, without the file's comment. Its colour is the token that the brand's logo standard names for the app (its section 5), because the file has a colour of its own, which check 1 would refuse. Its size and clear space are that standard's too (sections 3 and 4). The record names the file's source and SHA-256, and a screen reader is given the name Glow.
- **Icons:** the few that the screens need, from the set that the brand's visual standard recommends, copied as vectors with the set's licence text. `react-native-svg` 15.16.0, the version that Expo SDK 58 names, draws them and the logo, and comes in by `apps/mobile/AGENTS.md`'s steps for a dependency. **The set's own package stays out** (DM-126): it holds 15,289 files, had 24 releases between 14 November and 23 December, and nearly doubles the development bundle when it is imported in the usual way. The radio and checkbox marks are drawn and no longer characters.
- **The day theme waits.** The app is dark only today (`userInterfaceStyle`), and no item asks for the other.

### D5 — Three tabs, and what they hold now

- **The first tab** holds Recommended and Explore, **the second** the matches and conversations, **the third** the profile and what hangs from it. Their names are the standard's. Each tab has an icon and a label that is always visible.
- **The addresses of the screens do not change,** and neither do their guards. **Who sees the bar** (DM-126): a member who meets every requirement, with three tabs; and one whose profile is paused and who lacks nothing else, with the second and the third, since the first one's screens are closed to them today. **A profile counts as paused from the moment the member asks for it** (C1), as the sample store has it, so a pause that is being saved, or that failed, keeps the two tabs. That is for the samples. With the server, a pause that failed has hidden nobody, so AC2 goes by the server's answer (DM-127). Nobody else sees the bar. A member in onboarding can open the second and third tabs' screens today, and a restricted one the matches. Both go on doing so, by the same buttons and addresses and without a bar, so the bar never becomes a guard for the screens under it. Which screens open over the tabs is the standard's (its section 2). The buttons that repeat a tab stay until AC2 and AC3 rebuild their screens.
- **Where the three labels do not fit side by side,** as at 320 points with text doubled (the brand's prototype record), the bar becomes three rows, each with its icon beside its label. Nothing is cut, and no text is made smaller: the brand's typography standard asks for that at any large size (its section 5). **The bar goes by whether the labels fit, as measured, and not by the phone's text-size setting** (DM-126). React Native Web always gives that setting as 1, so a bar that reads it would never change in the rendered suite.
- **After a sign-out,** back lands on account entry, never on a tab (P11's N01; P06.2-F).
- **Not in AC1-A:** the dot for new matches and messages, one merged list of matches and conversations, grouped rows on the third tab, and new screens such as Welcome and Help. They come with AC2 and AC3, on real data, and the carried-items file has them under each.

### Acceptance, AC1-A

1. Every colour on a screen comes from the token file. The contrast checks pass, and a hand-written colour fails a test.
2. The standard's styles are the only text styles. With the fonts withheld, one journey through every screen still passes. The suite is not run twice (DM-126): in its worst case the Mobile job has half a minute to spare.
3. A member with every requirement met sees three tabs, and a paused one two. A member in onboarding, a restricted one and a signed-out one see none. Each of the five reaches exactly the screens they could reach before, by button and by a typed address, and is refused the others as before.
4. At 320 points wide with text at 200%, no label is cut or overlaps, on each tab's first screen and on the four account screens. Every target is at least 48 points.
5. Sign-out from each tab, then back: account entry.
6. A screen reader is given each tab's name and whether it is selected; an icon beside a label is silent.
7. No request leaves the app's own address in any rendered journey, a font's included.
8. Every earlier test passes. Each one that changes is named in the prompt, with its new value.
9. No provider's, font maker's or icon library's name reaches a member's screen.

## AC1-B — The client and the account journey

### D6 — A second development mode, `server`

- `EXPO_PUBLIC_GLOW_MODE` may be `fixture`, as now and by default, or `server`. **Both are development only:** every present guard stays, and refuses a release build in either mode (PF01 §8). **The samples' own refusals do not change** (DM-126): the onboarding, profile, photo and discovery samples go on refusing any mode but `fixture`, and the others are made from those, so none can be made in `server` mode, whatever is imported.
- **In `server` mode** the app needs an origin, and mounts a second root with the real client and six screens: entry, account, verify, recovery, new password and a plain "you are signed in" screen with sign-out. Every other address is closed, since those screens still run on samples. **It builds no sample back-end,** and a test fails if one can be reached from that root's imports.
- **`fixture` mode does not change.** Its screens and their 104 rendered checks stay until AC2 and AC3 replace them.

### D7 — What the app keeps, and where

| Thing | Where | Why |
|---|---|---|
| The refresh token | The phone's secure storage (`expo-secure-store`), for this device only. On an iPhone it opens only while the phone is unlocked, which each write asks for; the package has no such setting for Android | It is what keeps a person signed in |
| The access token | Memory only | It lives 300 seconds |
| allauth's session token, while a code is awaited | Secure storage, in an entry of its own, from the answer that asks for a code until that step is done, the person goes back, or the server says that it is over (409, 410); then deleted (DM-126) | The person leaves the app to read the mail, and a phone can close it meanwhile. Were it in memory alone, the code they come back with would then be useless |
| The new session token that comes with the pair | Nowhere | allauth accepts it for the session's whole life (DM-46) |
| The password and the code | The field, cleared when sent | Never stored |
| The address typed last | Memory only, for the steps that ask for it again. A sign-out that the person asks for empties it; a session that the server ended keeps it (DM-128) | Whoever has the phone next must not read who left. After the server's own end the same person is asked to sign in again |

- **No other store.** Nothing is written to the browser's storage. On the web, which is the test harness alone, the secure store is a stand-in in memory, so a reload signs out. It is chosen by the platform's own file (`.web.ts`), so no phone's bundle holds it. The package comes with its config plugin, which keeps Android's backup away from the store, and with the plugin's Face ID text turned off (`faceIDPermission: false`), since nothing here asks for a face.
- **Nothing of it is ever logged,** put in an address, an error's text or a test's output.
- **A new refresh token is stored before the new access token is used.** If it cannot be stored, the session lives until the app closes.
- **A read or a write that fails is tried again when the app comes to the front** (DM-126). An iPhone refuses both while it is locked, and a refresh's answer can arrive just then. So a failed read is not an empty store: only the store's own answer that there is nothing means signed out.
- **On an iPhone, secure storage survives the app being removed** (Expo's documentation). So an app installed again can find an old session. **It goes to P09.2,** the first item with a device: a mark kept outside secure storage would tell a new install, and nothing can prove it before. What a new install finds is never opened. It is ended on the server, by D9's path, which AC1-B builds.

### D8 — Requests, and what is sent again

- **One client** for the app: the origin checked once, a time limit on every request, JSON only, and every answer checked by the generated validators or, for allauth's routes, by a small closed decoder of its own. An answer that fits neither is an error, never a guess. A token goes to that one origin and to no other, so **every request refuses a redirect and leaves cookies out** (`redirect: 'error'`, `credentials: 'omit'`; DM-126). Expo SDK 58's own `fetch`, which a phone uses, follows a redirect and keeps a server's cookies unless it is told not to. It takes both settings on an iPhone and on Android, as a browser does.
- **One refresh at a time.** Requests that need a new token wait for the one refresh. A second refresh with the same token would end the session (SV1's D2). So a refresh's time limit is longer than the server's own for a request (10 seconds unless set): an app that gives up sooner, and sends it again, ends its own session.
- **Of allauth's routes only two are sent again by the app itself,** as the contract guide has it ("allauth's routes"): a refresh, once, and a sign-out, until it is finished (D9).
- **A request to one of Glow's own routes that answers 401 `unauthenticated` is sent once more, after one refresh** (DM-126). The server refuses it before it does any of it, and an access token can run out on the way. A second 401 signs the person out, by D9's path. Everything else says what happened and waits for the person.
- **A refresh is refused when allauth's own answer says so:** a 400 that holds its status and nothing else. That ends the session in the app: the tokens go, and account entry says that the person needs to sign in again. A 400 in any other form, a 5xx or no answer refuses nothing, and the token stays.
- **With no connection at start,** the app keeps the token and says that it cannot reach Glow. It tries again when the person asks, when it comes to the front and when it next starts. It never shows a signed-in screen without the server's own answer (`AccountAccess`).

### D9 — Sign-out closes the app at once, and finishes on the server

A sign-out that is lost leaves the session alive on the server for up to 30 days, with its device's notifications.
- **Every private screen closes at once,** and the session's entry in secure storage is marked as good for ending that session and for nothing else. The mark is one write over the entry, so a stop can never leave a signed-in entry beside a marked one. A start that finds the mark opens no private screen.
- **A sign-out is finished when the server then refuses the session's refresh token, and only then** (DM-126). allauth answers a sign-out 401 whether it ended the session or the access token had run out, and the app cannot always tell which: a phone can put it to sleep between two steps. So the access token is refreshed first if it has run out, and after the sign-out the app refreshes once more. Refused, the session is over, and the entry is deleted. Accepted, it was not, and the app signs out again with the new token. If the answer to that refresh is lost and the app sends it again, the session ends as well (SV1's D2). The contract guide's rule on a sign-out gains this with AC1-B.
- **If the server cannot be reached,** the marked entry stays. The app tries again when it starts, when it comes to the front, and after any request that the server answered. The person can sign in as someone else meanwhile, and each session waiting to end keeps its own entry. **A new sign-in is stored last** (DM-128): when every entry has been asked for, what says open is marked, and secure storage has nothing left to do. A refresh, a name that is freed and the return to the front keep the same order. So no stop leaves two entries that say open, of which the next start would open neither. Two cases stay: an older entry that was just asked for and did not answer, and secure storage that refused one write or one deletion and took the next. Secure storage cannot list what it holds, so the entries have a few fixed names.
- The screen says so in plain words, and says it too if the mark could not be written.

### D10 — What the screens say, and never say

- **Production copy** for these screens, from the brand's copy pass, whose words have no code entry. The few lines it lacks are written in the same voice, and listed in the record for the brand. **PF01 §8 wants a screen in the brand's standard before its item is briefed** (DM-126). The account flow is there, recovery included; this item adds the code's field and those lines, from the standard's own parts. The "you are signed in" page is a stand-in that AC2 replaces.
- **A sign-up for an address that already has an account looks the same** as any other: check your email. Recovery says the same whether or not an account exists.
- **A refused sign-in never says that the password is wrong,** since a right one can meet the same answer (DM-112).
- **A new code comes by signing in again** (DM-126). The server refuses to send another while a code is pending (409; SV1's F-7), and a second sign-up with the address brings a notice and no code. So after a failed or late code, which an attempt that failed on the server can have spent, the screen keeps the address, asks for the password again and signs in. Within ten seconds of the last mail the server refuses that too, and the screen says to wait. In recovery, a new code comes by asking for one again.
- **Recovery checks the code first, and asks for the new password after.** A code lives three minutes from the request, and a checked one gives the new password three more (the identity suite, `reset.code_limits`).
- **No text of allauth's reaches the screen** (DM-126). Its errors carry a code and a message. The app reads the code, with words of its own for each and one line for a code it does not know (PF01 §7, "Product presentation").
- The phone's own password and one-time-code filling are declared on each field. P09.2 shows that they work.

### D11 — No new code in the contract

DM-111 and DM-113 leave to this brief whether the contract gains a code for the server's own fault, with which every slice would tell a passing fault from a lasting one. **Recommended: no.**
- The app decides by `retryable` and by its own rule in D8. It sends nothing again by itself but what D8 names, so a lasting fault marked retryable costs one more try by the person.
- The words on the screen would be the same.
- The change would touch every slice and its proofs, for something that only an operator can use. **That need is the log's:** which fault it was, by PostgreSQL's own code. It goes to P09.3, with monitoring.

### D12 — The journey in CI

- **A fourteenth job, "App journey checks".** It prepares a throwaway PostgreSQL as the composed suite's job does (P06.DB's D4), exports the app as web pages in `server` mode, starts the proof's `composed-serve` on them, and runs a second Playwright suite, which reads each mailed code by `composed-code`. A job of its own keeps a failure apart, and the composed job is at 7 of its 30 minutes before a browser's install, which can take 16. The install is Mobile checks', with its one retry. The gate names the new job in both of its lists, which a test of the proof package pins (`tests/test_discovery_offline.py`).
- **The same client also runs without a browser** in that job, against the same server, with a secure store in memory that outlives the client and a clock that the test moves. That proves what a page cannot: a restart, the refresh that the app makes after 300 seconds by its own clock, a lost answer, a sign-out that finishes later. **The clock is the app's alone** (DM-126): the server's does not move, and it would still take the old access token. What the app does with a token that the server has let go is shown with one that it refuses, which meets the same 401.
- **Tried by the manager** on a copy, without the server: a development export opens each screen from a file of its own, and its first load reloads the page, which the proof's file server answers 404. With `asyncRoutes` off in the harness, the export takes 6 seconds, loads once, moves between screens without a reload and calls no other address.
- **What it does not prove:** a phone. Secure storage, the keyboard's code filling, coming back from the background and a real network are P09.2's, on devices.

### Acceptance, AC1-B

1. In a browser against the composed server: sign up, enter the mailed code, see "signed in", sign out, sign in, recover with a mailed code, and sign in with the new password. The old one is refused.
2. **No sample in the path:** `server` mode builds none, by a test on its imports and by the job's own check that every request goes to the one address and is answered by the server. Each of the app's other addresses is closed in `server` mode, a link's included, by a test over the whole list of routes: the proof's file server answers a typed one itself, with a 404.
3. Closed and opened again, the person is still signed in, by one refresh. After the 30 days, or once the session was ended elsewhere, they are asked to sign in.
4. Ten requests at once with an expired access token make one refresh, and each of the ten is then answered, whether or not the app knew that the token had run out.
5. A refresh whose answer is lost is sent once more by the app itself, with the same token. It completes, or the person is asked to sign in. With no answer to either, the token stays, and is sent again only when the person asks, when the app comes to the front and when it starts.
6. A sign-out with no connection closes every private screen at once, survives a restart and ends the session on the server when the connection is back. It ends that one session and no other. One whose access token had run out, unknown to the app, is not taken as finished. **Once the mark is written,** a stop at any point leaves the sign-out to be finished, and opens no private screen. A stop before that, while secure storage still writes it or does what it was asked for first, is as if nothing had been pressed. Where secure storage refuses the mark, the screen says so (D9).
7. A sign-up for a taken address, and a recovery for an unknown one, show what any other shows, through the code's screen and its limits, but for the ten seconds that the server's own limit leaves open after a mail (SV1's record).
8. After a wrong code, an expired one, a refused password, a limit reached and a server fault, the screen says what to do next, and the person can go on.
9. The refresh token is in secure storage and nowhere else. No token, password, code or address is in a log, an address bar, a test's output or an uploaded file, by a scan of the job's output.
10. An answer with a missing, extra or wrong field is an error and signs nobody in.
11. `fixture` mode, its rendered suite and every guard stand as before. A release build is refused in both modes.
12. An origin with a path, a credential or plain HTTP off a private network is refused.
13. The iPhone and Android bundles build in `server` mode too, with the phone's secure store in them and not the stand-in.
14. The six screens hold at 320 points with text at 200%, and its letter spacing doubled with it, as on Android (DM-127): no word is split in two that would fit across the page. They have targets of 48 points, the focus on the title and on an error, and every colour and text style from AC1-A's.

## Owned paths

- **AC1-A:** `apps/mobile/`: `src/components/`, a new `src/theme/`, `assets/`, `src/app/` (the layout, the tabs' group, the screens' styles), `src/onboarding/shell.tsx`, the `.tsx` files of `src/discovery/`, `src/interactions/`, `src/chat/` and `src/notifications/` (their look alone, never a store or an adapter), `scripts/` (the tokens' script), `package.json` with its lock and `dependency-inventory.json`, `app.config.ts`, `rendered/`, `README.md`.
- **AC1-B:** `apps/mobile/`: a new `src/api/` and `src/account/`, the layout, the link filter (`+native-intent.ts`) and the account screens in `src/app/`, `src/config/`, `app.config.ts`, `scripts/development.mjs`, its guard's test (`scripts/build-guard.test.mjs`), `.env.example`, the packages, a second Playwright configuration with its suite, `README.md` and `AGENTS.md`, and from AC1-A's review `src/theme/type.ts` (a comment), `src/components/vectors.test.ts` and `rendered/look.spec.ts`; `.github/workflows/foundation.yml` (the new job and the gate); the gate's two lists in `proofs/postgres-ordering/tests/test_discovery_offline.py`, and beside it, from C2 (DM-128), a new file, `test_journey_offline.py`, for what the new job shows; the guides `ci-and-branch-policy.md`, `local-development.md`, `configuration.md`, `environment-inventory.md` and `production-contracts.md`.
- **Neither:** `services/api`, the contract, a migration, the proof's suites but for those two files, a native build, an Expo project.

**Governing Markdown in AC1-B,** for the Dev Manager before its merge: `apps/mobile/AGENTS.md` (the second mode) and the CI policy (the fourteenth job).

## Carried entries this item takes up (PF02-R30)

| Entry | Where it goes |
|---|---|
| allauth's upgrade, with Glow's two fixes and the reset route's `get` | D2: its own change, when the release is out |
| Three older points of sign-up and sign-in (DM-112) | The app's side is D10. The server's side goes with the upgrade |
| A code for the server's own fault (DM-111, DM-113) | D11: none; the log's part to P09.3 |
| What the app does when one of allauth's routes fails (DM-112) | D8, D9, D10 |
| The two proof commands | D12 |
| One refresh at a time; the session token's custody (DM-46; the P11 plan) | D7, D8. Real storage on a phone stays with P09.2 |
| C-14, request keys that survive a restart | **To AC2.** No route of AC1 takes a key; AC2's first command does |
| R-19, `.env.example`'s line | AC1-B rewrites it for the two modes |
| H-10, the wording of the mails | **Left:** it is the server's, already in Glow's own words, and final before mail is sent (P11B, the mail adapter) |
| Asking for the password again before an address changes (the P11 plan) | **To AC3,** with the account screen on the third tab, where an address is first changed |
| "Carried to the next change to the Foundation workflow" (DM-97), and the two comments of `foundation.yml` that wait for one (SV3-P's record; SV5 C2's review) | AC1-B: the two comments; the Mobile job's limit, raised by what AC1-A's cases add, since its worst case takes 24.5 of the 25 minutes today; and in its record, how long each Chromium install's first attempt has taken since SV5 C2 |
| How the chat screens hold or render chat data (DM-38; DM-39 3.2) | AC1-A touches `src/chat/screen.tsx` for its colours and text styles alone, so the trigger does not apply |
| C-19, `npm test`'s unquoted glob | AC1-A, which changes `package.json`: today a test two folders down is never run |
| C-10, the API tests named for the samples | **To AC2 and AC3:** AC1 retires no sample |
| `configuration.md`'s warning on `birth_date.corrections` (BL2; DM-126) | AC1-B, with that file |
| The session list before it reaches members (DM-47; the P11 plan) | Not shown in AC1 |
| From AC1-A's exact-head review, findings 1, 3 and 4 | AC1-B: check 14, on its own six screens. `rendered/look.spec.ts` doubles the letter spacing too, and does not look for split words (DM-127): the screens with samples have some today, among them the notice's "DEVELOPMENT" (`src/components/ui.tsx`, not a path of AC1-B's) and the sample addresses, and they go with the samples; the comment in `src/theme/type.ts` says what a weight beside a bundled face does; and `vectors.test.ts` refuses a second import from the drawing package |

## Review plan

Each session: the manager's verification; one full exact-head code and security review; any correction (D-07); the Dev Manager's pre-merge read.
- **AC1-A's review** looks above all for a screen that became reachable or unreachable, a private screen left behind a tab after sign-out, and what the one new package runs or fetches.
- **AC1-B's review** writes a threat model: a stolen or lost phone, unlocked and locked; an app installed again; a second person on the same phone; a network that drops, repeats or alters an answer; a hostile origin; a link that opens the app; two refreshes at once; a sign-out that never arrives; what a log, a crash report or a CI artifact holds; how an answer tells a taken address from a free one; and a build that mixes the two modes.

**Nathan sees each screen that changes** (DM-126, after his question of 25 December 2026). With its findings, each session sends him pictures of those screens at phone size, from the rendered suite's browser: before and after, where there was a before. They show made-up people alone, and no password or mailed code. They are sent to him in the session, and are not committed.

## Classification expectation

Full scope for both: code, dependencies, assets, and in AC1-B the workflow.

## Sessions

- **Revision 1** (25 December 2026, App Manager 17): the brief, for the Dev Manager's first read as DM-126.
- **Revision 2** (25 December 2026, App Manager 17): DM-126's pairs for this file, by script: 37 of the review's 39 and the addendum's three, which have the logo's words after Nathan's yes (OD-107). The brief was then read whole (PF02-R18).
- **AC1-A** (25 December 2026; `claude/vibrant-einstein-spq5bd`): built at `1816d44`, run 51805351873, thirteen of thirteen jobs; verified and merged into the manager branch by App Manager 17.
- **AC1-A C1** (25 December 2026): [its prompt](https://github.com/amthorn78/glow-dating-app/blob/290d9a9bf5275238afa0c91a36edfe94bbd8dbb3/docs/ephemeral/2026-12-25-ac1-a-c1-prompt.md). One defect in what the app does: the bar went away while a pause was being saved, and stayed away if it failed. D5 gains a sentence, for the pre-merge read. Three missing tests go with it. Built at `04745d1`, run 51812906456, thirteen of thirteen jobs; verified and merged into the manager branch.
- **AC1-A's exact-head review** (25 December 2026): approve with nits, no correction ([report](../testing/evidence/2026-12-25-ac1-a-review.md)). Three small points go to AC1-B: the table and its owned paths have them.
- **DM-127** (25 December 2026): PR73 may merge with no change to the code. Three pairs of its words are here: D5 (C1's rule is for the samples), check 14 and the table's last row.
- **AC1-A is closed** (25 December 2026): PR73 merged at `290d9a9`; `main`'s run passed. The receipt is in its record.
- **AC1-B** (25 December 2026; `claude/awesome-maxwell-v3qwml`): [its prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-25-ac1-b-prompt.md), revision 1. All four parts built, at `2fe1e2f`, run 51834175717, fourteen of fourteen jobs; verified and merged into the manager branch by App Manager 17.
- **AC1-B C1** (25 December 2026): [its prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-25-ac1-b-c1-prompt.md). Two faults in what the app does, each against D7's or D9's words: a sign-in made while secure storage did not answer is not stored when it answers again, and a sign-out that could not be stored says so only after the first attempt to end the session. Three missing tests go with it, and the titles in AC1-A's 200% case. Built at `93b3447` (`claude/beautiful-planck-9agcxa`), run 51842480708, fourteen of fourteen jobs; verified and merged into the manager branch.
- **AC1-B's exact-head review** (26 December 2026): changes requested, small ([report](../testing/evidence/2026-12-26-ac1-b-review.md)): the order of the writes on one path, to which the manager's probes add two; two missing tests at a security boundary; and the address that stays after a sign-out. **DM-128** has the correction's scope, C2, and the merge's terms.
- **DM-128** (26 December 2026): five pairs of its words are in this file (BO1, BO3, BO4, BO7).
- **AC1-B C2** (26 December 2026): [its prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c2-prompt.md), revision 1. One rule for the order of the writes, in one place; a session signed out before it had a name; the address after a sign-out; the way back to "Sign in"; and the missing tests. Built at `3379216` (`claude/inspiring-heisenberg-r4e0k2`), run 51888529878, fourteen of fourteen jobs, 59 lines outside tests; verified and merged into the manager branch.
- **C2's delta review** (26 December 2026): approve with nits, none in a correction class ([report](../testing/evidence/2026-12-26-ac1-b-c2-review.md)). BO11's first three terms hold.
- **PR74 merged** (26 December 2026) at `cdfd64d`. **`main`'s run on it failed** by a race in the browser's journey test, and nothing points at the app ([the record](../testing/evidence/2026-12-25-ac1-b-account.md), "The merge of PR74, and `main`'s run that failed"), so AC1 stays open (OD-21).
- **AC1-B C3** (26 December 2026): [its prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c3-prompt.md), revision 1. A one-time route of the journey always acts, and a failed case names its place in the job's log. Tests and the workflow alone. Built at `8b50f68` (`claude/ecstatic-faraday-tq13em`), run 51925008767, fourteen of fourteen jobs, 8 lines outside tests; verified and merged into the manager branch.
- **C3's delta review** (26 December 2026): approve with nits, none in a correction class ([report](../testing/evidence/2026-12-26-ac1-b-c3-review.md)). DM-129 lets it merge, on BP9's terms ([report](../continuity/dev-manager/reviews/2026-12-26-dm-129-ac1-b-c3-pre-merge-read.md)).
- **AC1 is closed** (26 December 2026): PR75 merged at `046d581`; `main`'s run 51951327516 passed. The receipt is in AC1-B's record, "The merge of C3: AC1 is closed".
