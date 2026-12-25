# AC1 — The app's foundation

- **Work ID:** AC1 (PF01 1.24, §8, "The app's real client"; the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), section 4.3, item 5).
- **Status: brief, revision 1, 25 December 2026, by App Manager 17.** It goes to the Dev Manager as DM-126 before any prompt (D-07).
- **Owner:** Nathan Amthor, by the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 17. **Sessions:** two, one after the other, AC1-A and AC1-B, each started by Nathan in `Glow App - No Stream` or his Codex environment, each with its own pull request, full exact-head review and pre-merge read.
- **Starting point:** `main` at `ff444fc` (PR72). Every line cited below was read there. The brand's files were read in `amthorn78/glow-docs` at `663db49`. That repository is private, so this brief names its files and quotes no value from them.

## Outcome

Today the app runs on made-up data inside itself, in provisional colours and the phone's own font. After AC1:

1. **AC1-A, the look:** the app has Glow's colours, typefaces, logo and icons, and the three tabs of the brand's interface standard.
2. **AC1-B, the account:** a person can sign up, confirm their address with a mailed code, sign in, recover access and sign out **against Glow's real server,** and stays signed in when the app is closed and opened again.
3. CI runs that second journey in a browser against the real server on a throwaway database, with no made-up back-end in its path.

It runs in development and test only, with made-up people. Nothing is deployed or served to anyone, no mail leaves the machine, and no provider or HDE is called.

## What the code has today

- **The app is one guarded development build.** `app.config.ts`, `scripts/development.mjs`, `src/config/development.ts` and `src/config/release-guard.ts` each refuse any mode but `fixture`. `src/app/_layout.tsx` mounts one provider, whose store builds every sample back-end.
- **No screen reaches a server.** `EXPO_PUBLIC_GLOW_API_BASE_URL` is read by nothing that a screen uses; its validator already takes an HTTPS origin or a private HTTP one, with no credentials or path.
- **The look is one file.** `src/components/ui.tsx` holds nine colours and every text style. Three more colours are written by hand: two there, and one in `app.config.ts`. `expo-font` is installed and unused. There is no tab bar and no icon.
- **The server side is ready.** The composed server serves allauth's routes and `GET api/v1/account/access` (SV1, SV5). The proof package serves a folder of web pages and the server from one address, and gives a test the last mailed code by a second port (SV5 C2; `docs/operations/local-development.md`).
- **How allauth's routes answer** (`identity_support.py`, the identity suite): a sign-up answers 401 with a pending verification and a session token; the code, sent with that token, answers 200 with an access token (300 seconds) and a refresh token (30 days); a refresh answers 200 with a new pair, and 400 when it is refused; a sign-out that worked answers 401.

## Decisions for both sessions

### D1 — Two sessions, the look first

The look touches every screen and no server. The account journey adds new screens, so it is built once, on the final components. The other order would build those screens twice. They are apart because their reviews are: AC1-A's is about the screens and what a member can still do on them, AC1-B's about custody of a sign-in.

### D2 — allauth's upgrade does not hold AC1

The carried entry recommends the upgrade first, to the first release that holds both fixes of OD-94. On 25 December 65.23.3 is still the latest and holds neither. **AC1 is built on the pinned 65.21.1.** The upgrade stays its own reviewed change, done when that release is out.
- AC1's client uses only routes that SV1 pinned, and none that a later release adds.
- Upgrading twice, now to 65.23.3 and again to the later release, would need the identity suite and every release's notes read twice.
- **The binding rule stands:** no environment serves sign-in to a person before the upgrade (DM-108, DM-111). AC1 serves none.
- When the upgrade comes, AC1-B's journey is run on it too. That is a check it does not have today.

### D3 — The brand's approval is tentative, and that is enough to build on

BD-12 allows the brand's files to be used as working standards. PF01 1.20 moved Nathan's final approval to stage 3. So AC1 builds on them now, and a later change of a colour or a logo is a change of a file.

**The values become public.** This repository is public for now (OD-51), and a committed colour, font or logo file is public from that moment. PF01 §8 has the app adopt them in AC1, so the manager reads that as decided. The sessions copy values and files into the app and no text of the brand's standards.

## AC1-A — The look

### D4 — Tokens, type and logo

- **Tokens** are one generated file, the night theme, whose header names the glow-docs commit it came from. The app cannot read glow-docs when it is built. A test repeats the brand's own contrast checks on that file, and another finds any colour written by hand outside it.
- **Type:** the four font files that the brand's typography standard names, with their licence texts, committed as files, and its text styles. The app never fetches a font. If one fails to load, the phone's font stands in and every screen still works.
- **The logo** replaces the typed word "glow": the brand's horizontal form, as a vector.
- **Icons:** the set that the brand's visual standard recommends, on `react-native-svg` 15.16.0, the version that Expo SDK 58 names. Both packages come in by `apps/mobile/AGENTS.md`'s steps for a dependency. The radio and checkbox marks are drawn and no longer characters.
- **The day theme waits.** The app is dark only today (`userInterfaceStyle`), and no item asks for the other.

### D5 — Three tabs, and what they hold now

- **The first tab** holds Recommended and Explore, **the second** the matches and conversations, **the third** the profile and what hangs from it. Their names are the standard's. Each tab has an icon and a label that is always visible.
- **The addresses of the screens do not change,** and neither do their guards. A tab appears only where its screens are open to the member today. Onboarding, a restricted account and account entry have no tab bar.
- **At large text** the three labels do not fit at 320 points with text doubled (the brand's prototype record). There the bar becomes three rows, each with its icon beside its label. Nothing is cut, and no text is made smaller. This rule is the app's; the brand's standard has none yet.
- **After a sign-out,** back lands on account entry, never on a tab (P11's N01; P06.2-F).
- **Not in AC1-A:** the dot for new matches and messages, one merged list of matches and conversations, grouped rows on the third tab, and new screens such as Welcome and Help. They come with AC2 and AC3, on real data.

### Acceptance, AC1-A

1. Every colour on a screen comes from the token file. The contrast checks pass, and a hand-written colour fails a test.
2. The standard's styles are the only text styles. With the fonts withheld, each rendered journey still passes.
3. A member with every requirement met sees three tabs and reaches each screen they could reach before. A member in onboarding, a restricted one and a signed-out one see none, and an address typed in is refused as before.
4. At 320 points wide with text at 200%, no label is cut or overlaps, on each tab's first screen and on the four account screens. Every target is at least 48 points.
5. Sign-out from each tab, then back: account entry.
6. A screen reader is given each tab's name and whether it is selected; an icon beside a label is silent.
7. No request leaves the app's own address in any rendered journey, a font's included.
8. Every earlier test passes. Each one that changes is named in the prompt, with its new value.
9. No provider's, font maker's or icon library's name reaches a member's screen.

## AC1-B — The client and the account journey

### D6 — A second development mode, `server`

- `EXPO_PUBLIC_GLOW_MODE` may be `fixture`, as now and by default, or `server`. **Both are development only:** every present guard stays, and refuses a release build in either mode (PF01 §8).
- **In `server` mode** the app needs an origin, and mounts a second root with the real client and six screens: entry, account, verify, recovery, new password and a plain "you are signed in" screen with sign-out. Every other address is closed, since those screens still run on samples. **It builds no sample back-end,** and a test fails if one can be reached from that root's imports.
- **`fixture` mode does not change.** Its screens and their 104 rendered checks stay until AC2 and AC3 replace them.

### D7 — What the app keeps, and where

| Thing | Where | Why |
|---|---|---|
| The refresh token | The phone's secure storage (`expo-secure-store`), for this device only, readable while it is unlocked | It is what keeps a person signed in |
| The access token | Memory only | It lives 300 seconds |
| allauth's session token | Memory only, until the token pair arrives, then dropped | allauth accepts it for the session's whole life (DM-46). If the app closes before the code is entered, the person signs in again and gets a new code |
| The password and the code | The field, cleared when sent | Never stored |

- **No other store.** Nothing is written to the browser's storage. On the web, which is the test harness alone, the secure store is a stand-in in memory, so a reload signs out.
- **Nothing of it is ever logged,** put in an address, an error's text or a test's output.
- **A new refresh token is stored before the new access token is used.** If it cannot be stored, the session lives until the app closes.
- **On an iPhone, secure storage survives the app being removed** (Expo's documentation). So an app installed again can find an old session. **The brief states it and carries it to P09.2,** the first item with a device: a mark kept outside secure storage would tell a new install, and nothing can prove it before.

### D8 — Requests, and what is sent again

- **One client** for the app: the origin checked once, a time limit on every request, JSON only, and every answer checked by the generated validators or, for allauth's routes, by a small closed decoder of its own. An answer that fits neither is an error, never a guess. A token goes to that one origin and to no other: the session reads what the platform's own `fetch` does with a redirect, on the web and on a phone, and states it.
- **One refresh at a time.** Requests that need a new token wait for the one refresh. A second refresh with the same token would end the session (SV1's D2).
- **Only two things are sent again by the app itself,** as the contract guide has it ("allauth's routes"): a refresh, once, and a sign-out, until it succeeds. Everything else says what happened and waits for the person.
- **A refused refresh** ends the session in the app: the tokens go, and account entry says that the person needs to sign in again.
- **With no connection at start,** the app keeps the token and says that it cannot reach Glow. It never shows a signed-in screen without the server's own answer (`AccountAccess`).

### D9 — Sign-out closes the app at once, and finishes on the server

A sign-out that is lost leaves the session alive on the server for up to 30 days, with its device's notifications.
- **Every private screen closes at once.** The access token is refreshed first if it has run out, because allauth answers an expired one as if the sign-out had worked.
- **If the server cannot be reached,** the refresh token stays in secure storage, marked as good for ending that session and for nothing else. The app tries again when it starts and when it comes to the front. The person can sign in as someone else meanwhile, and each session waiting to end keeps its own entry.
- The screen says so in plain words.

### D10 — What the screens say, and never say

- **Production copy** for these screens, from the brand's copy pass, whose words have no code entry. The few lines it lacks are written in the same voice, and listed in the record for the brand.
- **A sign-up for an address that already has an account looks the same** as any other: check your email. Recovery says the same whether or not an account exists.
- **A refused sign-in never says that the password is wrong,** since a right one can meet the same answer (DM-112).
- **After a failed code,** the screen offers a new one: a code can be spent by an attempt that failed on the server.
- The phone's own password and one-time-code filling work on each field.

### D11 — No new code in the contract

DM-111 and DM-113 leave to this brief whether the contract gains a code for the server's own fault, with which every slice would tell a passing fault from a lasting one. **Recommended: no.**
- The app decides by `retryable` and by its own rule in D8. It sends nothing again by itself but D8's two, so a lasting fault marked retryable costs one more try by the person.
- The words on the screen would be the same.
- The change would touch every slice and its proofs, for something that only an operator can use. **That need is the log's:** which fault it was, by PostgreSQL's own code. It goes to P09.3, with monitoring.

### D12 — The journey in CI

- **A fourteenth job, "App journey checks".** It prepares a throwaway PostgreSQL as the composed suite's job does (P06.DB's D4), exports the app as web pages in `server` mode, starts the proof's `composed-serve` on them, and runs a second Playwright suite, which reads each mailed code by `composed-code`. A job of its own keeps a failure apart, and the composed job is at 7 of its 30 minutes before a browser's install, which can take 16.
- **The same client also runs without a browser** in that job, against the same server, with a secure store in memory that outlives the client and a clock that the test moves. That proves what a page cannot: a restart, a refresh after 300 seconds, a lost answer, a sign-out that finishes later.
- **Tried by the manager** on a copy, without the server: a development export opens each screen from a file of its own, and its first load reloads the page, which the proof's file server answers 404. With `asyncRoutes` off in the harness, the export takes 6 seconds, loads once, moves between screens without a reload and calls no other address.
- **What it does not prove:** a phone. Secure storage, the keyboard's code filling, coming back from the background and a real network are P09.2's, on devices.

### Acceptance, AC1-B

1. In a browser against the composed server: sign up, enter the mailed code, see "signed in", sign out, sign in, recover with a mailed code, and sign in with the new password. The old one is refused.
2. **No sample in the path:** `server` mode builds none, by a test on its imports and by the job's own check that every request goes to the one address and is answered by the server.
3. Closed and opened again, the person is still signed in, by one refresh. After the 30 days, or once the session was ended elsewhere, they are asked to sign in.
4. Ten requests at once with an expired access token make one refresh.
5. A refresh whose answer is lost is sent once more, with the same token. It completes, or the person is asked to sign in. It is never sent a third time.
6. A sign-out with no connection closes every private screen at once, survives a restart and ends the session on the server when the connection is back. It ends that one session and no other.
7. A sign-up for a taken address, and a recovery for an unknown one, show what any other shows, with the same steps after, but for the ten seconds that the server's own limit leaves open after a mail (SV1's record).
8. After a wrong code, an expired one, a refused password, a limit reached and a server fault, the screen says what to do next, and the person can go on.
9. The refresh token is in secure storage and nowhere else. No token, password, code or address is in a log, an address bar, a test's output or an uploaded file, by a scan of the job's output.
10. An answer with a missing, extra or wrong field is an error and signs nobody in.
11. `fixture` mode, its rendered suite and every guard stand as before. A release build is refused in both modes.
12. An origin with a path, a credential or plain HTTP off a private network is refused.

## Owned paths

- **AC1-A:** `apps/mobile/`: `src/components/`, a new `src/theme/`, `assets/`, `src/app/` (the layout, the tabs' group, the screens' styles), `package.json` with its lock and `dependency-inventory.json`, `app.config.ts`, `rendered/`, `README.md`.
- **AC1-B:** `apps/mobile/`: a new `src/api/` and `src/account/`, the account screens in `src/app/`, `src/config/`, `app.config.ts`, `scripts/development.mjs`, `.env.example`, the packages, a second Playwright configuration with its suite, `README.md` and `AGENTS.md`; `.github/workflows/foundation.yml` (the new job and the gate); the guides `ci-and-branch-policy.md`, `local-development.md` and `production-contracts.md`.
- **Neither:** `services/api`, the contract, a migration, the proof's suites, a native build, an Expo project.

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

## Review plan

Each session: the manager's verification; one full exact-head code and security review; any correction (D-07); the Dev Manager's pre-merge read.
- **AC1-A's review** looks above all for a screen that became reachable or unreachable, a private screen left behind a tab after sign-out, and what the two new packages run or fetch.
- **AC1-B's review** writes a threat model: a stolen or lost phone, unlocked and locked; an app installed again; a second person on the same phone; a network that drops, repeats or alters an answer; a hostile origin; a link that opens the app; two refreshes at once; a sign-out that never arrives; what a log, a crash report or a CI artifact holds; how an answer tells a taken address from a free one; and a build that mixes the two modes.

## Classification expectation

Full scope for both: code, dependencies, assets, and in AC1-B the workflow.

## Sessions

- **Revision 1** (25 December 2026, App Manager 17): the brief, for the Dev Manager's first read as DM-126.
