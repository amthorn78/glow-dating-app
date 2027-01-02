# Glow native development foundation

An iOS/Android Expo Router application with fixture account/onboarding, profile/preferences/visibility, private media, bounded discovery and like/pass/match/unmatch journeys. This is an isolated development preview, not a usable dating service. All people and credentials are fictional. Media and interaction commands use in-memory substitutes; no photo reaches a real provider. Interactions, messaging, provider uploads and HDE connections remain unavailable. **One journey is real, in development and test only:** the account, and from there the seven steps of sign-up to a profile that shows, against Glow's own server ("The account journey" below). On a phone it stops at the photo. The client of that server also has each request for other people, matches, conversations and notification settings, and what the app remembers of them, with no screen of theirs yet ("Other people, matches and conversations" below). Nothing is served to anyone.

## Reproduce

Use Node **24.19.0** and npm **11.9.0** (both declared in `package.json`), then from this directory:

```sh
npm ci --ignore-scripts
npm run check
npm run check:expo
npm start
```

The `start`, `android`, and `ios` scripts explicitly select development fixture mode when unset. They also take `EXPO_PUBLIC_GLOW_MODE=server`, the account journey, and reject any other mode. On a suitably equipped workstation, `npm run android` or `npm run ios` opens the installed emulator/simulator. Native runtime and device acceptance have not yet been performed. Consumer web delivery is outside scope; only iOS/Android are configured. React DOM/web packages are pinned Router peers, not a web product.

The earlier nonpersistent API layout transport remains available for smoke checks. Since P05.2 no screen mounts a loader for it, so setting `EXPO_PUBLIC_GLOW_API_BASE_URL` for `npm start` in `fixture` mode changes no screen. `app.config.ts` still allows the name, and the root smoke script checks an origin with the same rules (`src/config/development.ts`). It is set as follows after starting the isolated API:

```sh
EXPO_PUBLIC_GLOW_API_BASE_URL=http://127.0.0.1:8000 npm start
```

Use `http://10.0.2.2:8000` for the Android emulator's host loopback. A physical device requires a deliberately configured reachable development origin; loopback would point at the phone itself. This code does not change native cleartext networking policies: device HTTP transport must be verified separately. The transport (`src/data/recommendations.ts`) reports a failed request as an error and never falls back to bundled data; the screen loader and the bundled layout fixtures it used were removed in P06.2-F, having had no importer since P05.2. P05.2 recommendation and broader-discovery screens use their separate, explicitly in-memory discovery composition, not this anonymous layout endpoint; setting an origin does not turn that journey into authenticated API discovery. The root HTTP/mobile smoke script exercises the retained transport.

`EXPO_PUBLIC_*` variables are public application configuration, never secrets. `.env.example` lists names and purposes. No production/HDE origin or secret belongs in this preview. Normal builds allow only `EXPO_PUBLIC_GLOW_MODE` and `EXPO_PUBLIC_GLOW_API_BASE_URL`, without echoing rejected names or values. The rendered test harness additionally accepts Expo's injected `EXPO_PUBLIC_PROJECT_ROOT` only when it exactly equals this app-config directory; arbitrary values remain rejected. This checks names, not the semantic contents of the allowed app values; the API-origin validator still rejects credentials. Official [Expo environment guidance](https://docs.expo.dev/guides/environment-variables/) confirms these values are embedded in client code. Reopen/reload Metro after changing environment configuration.

## Implementation boundary

- `src/app`: guarded account, verification/recovery, adult/consent, private birth and owner profile/preferences/media screens. Ordinary onboarding can save an incomplete profile; unresolved chart/policy and other eligibility requirements still prevent discovery even after synthetic photo approval. Recommended/explore layouts require current eligibility in the explicit fictional eligible scenario.
- `src/theme` and `src/components`: the generated tokens, the fonts, the shared components, the logo, the icons and the tab bar; see "The look" below.
- `src/onboarding`: explicit synthetic adapter, versioned state/checkpoint boundary, civil-date policy and fixed-route allowlist. No local-storage, credential persistence or production endpoint is introduced.
- `src/profiles`: owner-bound in-memory adapter and drafts using existing generated profile/preferences/visibility contracts; provisional catalog, version/idempotency checks, completeness/visibility and candidate projection. No production protocol or durable persistence is added.
- `src/media`: owner-bound in-memory lifecycle adapter/store, versioned development limits, actual PNG container checks, Expo system-picker boundary and synthetic provider/system/moderator events. Current approved owned assets supply profile media evidence. There is no pixel decoder, metadata stripping, real storage/delivery or production media route.
- `src/contracts/recommendations.ts`: closed `gapp-dev-v1` response projection using generated TypeScript and standalone runtime schema validators. Rejects private/unrecognized fields, HDE scores/ready results, duplicate IDs and underage records. These checks are defense in depth; real eligibility must be enforced by the API in later phases.
- `src/data/recommendations.ts`: credential-free, bounded GET to `/api/v1/development/recommendations`, retained for layout/HTTP smoke with cancellation and response validation. This does not supply the P05.2 queue. No writes.
- `src/discovery`: bounded in-memory recommendation and broader-discovery composition, current per-candidate eligibility, continuation/adoption guards and shared fictional source corpus. See [discovery semantics](../../docs/architecture/discovery-fixtures.md).
- `src/interactions`: current-session fixture commands, immutable-receipt retry, committed consumption, participant-scoped matches and revocation. The Python domain remains authoritative; this presentation substitute follows shared contract cases.
- `src/chat`: P06.2 C2's conversation list, conversation and composer, behind the `ChatTransport` interface, with the generated validators as the boundary. The screens stand on an in-process chat fixture; see the P06.2 C2 walkthrough below. The same client and store also run on Glow's own routes, through the app's one client and with no screen yet; see "Other people, matches and conversations" below. No socket, event stream or provider package in either.
- `src/notifications`: P06.3's notification settings, in the same two compositions: the screen on an in-process fixture, and Glow's own routes with this installation's ID. No push provider, and a phone has no permission or token to give yet.
- `src/config/development.ts`: the two development modes and origin validation.
- `src/api` and `src/account`: the client of Glow's own server, the custody of a sign-in and the screens before one in `server` mode; see "The account journey" below.
- `src/member` and `src/areas`: what the app remembers of a member on that server, the step they are at, what they ask for, their pages, and the list of home areas; see "A member's own way" below.
- `src/people`: what the app remembers of other people on that server: the two lists and the one whose page is open. No screen yet; see "Other people, matches and conversations" below.
- `app.config.ts` and `src/app/_layout.tsx`: build-config and runtime development guards; the layout's predicate is `src/config/release-guard.ts`, so a unit test covers it.

Recommended and broader discovery use finite queues with accessible browsing controls, explicit refresh and honest exhaustion. Each mode preserves its own progress; switching modes does not reset it. Browsing records no like or pass, and no chat action is available. Portraits are synthetic placeholders, not real people. The colours, text styles, logo and icons are the brand's, which Nathan has approved tentatively (BD-12); see "The look" below.

## The look

**One file holds every colour and text style, and the brand's own measures:** `src/theme/tokens.ts`, the night theme. A few sizes that belong to one component are written there. It is generated from the brand's token source in `amthorn78/glow-docs`, which the app cannot read when it is built. Never edit it. To take a changed value, run the script with a clone of that repository and, if it is not the clone's `HEAD`, the commit to read:

```sh
node scripts/theme-tokens.mjs <path of a glow-docs clone> [commit]
```

The file's header names the commit, the source's SHA-256 and its own body's, so a hand edit fails a test. `src/theme/tokens.test.ts` repeats the brand's contrast checks on it, and `src/theme/only-tokens.test.ts` looks for a colour or a text style written by hand anywhere else in `src/` or in `app.config.ts`, in the forms that it lists; the rendered cases read what was drawn. Use the styles of `src/components/ui.tsx`, and `Text`, `TextInput` and `Pressable` from `src/components/primitives.tsx`: they hold the stand-in font and the focus ring.

**Fonts** are files of the app, loaded beside the screens and never in front of them (`src/theme/fonts.tsx`). Until one has loaded, or if it never does, the phone's own font stands in at the same size and weight. Each file has a family name of its own, so no style sets a weight beside one.

**The tab bar** (`src/components/tab-bar.tsx`) is drawn under the one stack, on `/recommended`, `/explore`, `/matches`, `/conversations` and `/profile`; every other screen opens over the tabs. `tabsFor` in `src/components/tabs.ts` says who sees it: three tabs for a member who can be discovered (the app's stage `eligible`), the second and the third while the profile is paused and nothing else is missing, none otherwise. A profile counts as paused from the moment the member asks for it, so a pause that is being saved, or that failed, keeps the two tabs. **It guards nothing.** `canAccessRoute` decides what opens, and a member in onboarding still opens the second and third tabs' screens without a bar. A tab goes back to its screen with `router.dismissTo`, so tabs never pile up screens. When the measured labels do not fit side by side, the bar takes a row for each tab.

| Asset | Source | Licence |
|---|---|---|
| `assets/fonts/DMSans_*.ttf` (400, 600, 700) | npm `@expo-google-fonts/dm-sans` 0.4.2 | SIL Open Font License 1.1, `DMSans-OFL.txt` |
| `assets/fonts/Nunito_800ExtraBold.ttf` | npm `@expo-google-fonts/nunito` 0.4.2 | SIL Open Font License 1.1, `Nunito-OFL.txt` |
| Ten icons in `src/components/vectors.tsx` | npm `lucide-react-native` 1.96.0, the vectors alone | ISC, and MIT for eight of them, `assets/icons/LICENSE.txt` |
| The logo, `src/components/logo-shapes.ts` | `amthorn78/glow-docs` at `663db49`, `docs/brand/logo/candidates/Glow_Horizontal_Outlined_White.svg` | Glow's own; no other form of it is in this repository (OD-107) |

The font and icon packages are not dependencies. `react-native-svg` draws the logo, the icons and the field behind a missing portrait. It has native code, so a phone needs a new development build. The rendered cases are in `rendered/look.spec.ts`; no phone has shown any of this yet (P09.2). Hashes and checks are in the [AC1-A record](../../docs/testing/evidence/2026-12-25-ac1-a-look.md).

## The account journey (`server` mode)

`EXPO_PUBLIC_GLOW_MODE=server`, with the origin of a development server in `EXPO_PUBLIC_GLOW_API_BASE_URL`, mounts a second root (`src/account/root.tsx`): the pages before an account and account entry on `/account`, the mailed code on `/verify`, recovery on `/recovery` and `/reset-password`, and every page of a signed-in person on `/`. There is no sample back-end. One screen is open at a time, and the step the person is at says which (`src/account/routes.ts`). Every other address is closed, and a link from outside opens `/`.

| Module | What it does |
|---|---|
| `src/api/transport.ts` | One origin, a time limit longer than the server's own, no redirect followed, no cookie. JSON both ways, but for a photo's bytes, which go out by a `PUT` of their own |
| `src/api/sign-in-answers.ts` | The closed decoder of the sign-in service's answers. Glow's own routes go by the generated validators |
| `src/account/vault.ts`, `phone-store.ts` | Secure storage: `glow.session.1` to `.4`, each open or waiting to end, and `glow.code`. A write that fails is wanted still. The one other entry there, `glow.installation`, is `src/notifications/installation.ts`'s, below |
| `src/account/sessions.ts` | One refresh at a time, stored before it is used; a sign-out that only the server's refusal of the refresh token finishes |
| `src/account/account.ts`, `copy.ts` | Each step, and what a screen says after each answer. The welcome and how it works open for a start with no session and no code, and once passed not again in that run |

The client imports no React Native. It is given its request function, its secure store, its clock, the news that the app is in front, the phone's way to draw a random ID and, in a run against the server alone, a named stand-in for a phone's permission and push token. So Node's test runner runs all of it (`src/api/*.test.ts`, `src/account/*.test.ts`, and those of `src/member`, `src/people`, `src/chat` and `src/notifications`). On the web, which is the harness alone, a stand-in in memory takes the place of secure storage (`secure-store.web.ts`), so a reload signs out.

### A member's own way (AC2)

`createClient` gives a third thing beside the account and the sessions: `member`, one store in memory alone. [AC2's brief](../../docs/planning/ac2-onboarding-to-a-visible-profile.md), D3 to D12, is its specification.

| Module | What it does |
|---|---|
| `src/member/member.ts` | What the server holds of the member, and what they ask for. It is emptied the moment the open session goes or another takes its place. Each request belongs to the person at the press: the sessions send it for nobody else, and its answer reaches nobody who comes after them. By itself it asks the server only while the app is in front and a screen listens: after a sign-in, at a start, at each return to the front, and on the waiting page while that is open. One question goes out also while the app is away: what came of one of the eight kinds of change that can move who sees the profile, after an answer that does not tell |
| `src/member/held.ts` | What it holds, by the name of each read, and what an answer can show to be old: two answers from two moments, about the photo, the chart or the onboarding consent; a new consent text; and a private consent that was taken back elsewhere. That is read once more |
| `src/member/where.ts` | Where the person is, by what the server holds and by nothing else: `opens` for a start or a sign-in, `open` for the first step that is open, and whether the page may say that others see the profile |
| `src/member/change.ts` | Each thing that a person can ask for, as the contract's own command, with its key and the version that the server last gave |
| `src/member/outcome.ts` | What became of it: one kind for each row of D5's table, and none of them a text |
| `src/member/show-me.ts` | Which held "show me" set would have a save refused, before anything is sent |
| `src/areas/` | The 925 home areas, generated from the server's file by `node scripts/area-list.mjs`, their names as they are shown, and the search |
| `src/api/upload.ts` | A photo's bytes, by one grant: `sent`, `refused` or `no_answer`. Its one form is for development; the real store's adapter takes its place (P11) |

**The pages** are the brand's drawings: `interface.md` 0.5 in `amthorn78/glow-docs`, sections 4.1 to 4.7 for the way in (AC2-B) and 12 for the member's own page and what hangs from it (AC2-C).

| Module | What it does |
|---|---|
| `src/member/way.ts` | Which page is open. What the server holds says which step is, by `where`. Beside it counts what is remembered of one person in one run: a way back, a page that another one opened, a page passed over, the answer of step 2 before it is saved, the last page for while the server cannot be read, and whether the page that comes once has come. What was typed is there too, the page of which all is saved, what the last press came to, for as long as its page stands, and what of Glow's counts as shown to the person (`shown`). A tick goes once its own consent is held. `unshown` tells whether Glow holds a newer choice of a page's things than that, while something else stands typed there. `held` is the list of the pages where something is not saved: the way leads to the first of them before the server's own page, also where another one, such as the consent's, has opened in between, and it is no way back. A page that somebody had gone back to joins it as an earlier one opens, where something typed there was never pressed; so does step 5 under its sheet, the time help and "Change the date". The open sheet of step 5 holds its page for as long as it still asks for something, and closes where Glow holds the very same by then, of the same date, and works on them or has their chart: where the very same gave no chart, or are of another date, it stays. A line goes with its page, and what one named that went by itself is named again; where "Change the date" closes, step 5 has its line. It is in the store (`getSeen`), and goes the moment that the session does. From the member's own page on, `home` says that they are there and `opened` which pages opened one another; no answer of the server's takes such a page away, but that the account is closed, and that the two private questions, opened from the page that comes once, lose their reason: that one stands again then. Whatever closes a page forgets its form, however many close at once (`onlyOpen`). `sheet` is the one that stands open: it closes by itself once its reason has gone, but not while its press runs, `doing` what a running press does to who sees the profile, `doubt` what Glow has not said since, and `ticks` the consent that each box was ticked for |
| `src/member/press.ts` | What each page needs and shows, and what each of its buttons does. One press at a time, and one way on for all of them (`leadOn`). `press` takes the person at its start and hands each press its saves, bound to them: the store as the pages have it (`PageMember`) has none, so a press that has waited saves for nobody else. A page that a press leaves with an error, or with something unsaved as an earlier page opens, joins the list `held`; what no press has saved joins it in `way.ts`. It leaves it by its own way on, by "Back" from it, or where a way on or "Try again" finds nothing on it that Glow does not hold (`left`), such as in the closed form of step 5; what the app cannot tell keeps it (`keeps`). For that list, whether somebody went back to a page is told by the page, and not by the mark: another one would stand without it. Whether one goes on one page at a time still goes by the mark. What a page's words name of what Glow holds counts as shown once they are said (`named`), and a lost command for it is over then. With each line the app keeps what Glow held then of what its page goes by (`goesBy`): once it has read something else of that, "Something here was changed while this page was open." stands above the button in its place, and what the line had named counts as shown no more. What the press itself came to, or what is wrong with something typed there, stands until the person acts, also as the beginning of a line that goes on to say what Glow holds (`staysOf`); a line that calls something done goes with nothing in its place. `busy` is what the button says while a press runs: "Checking." while it only asks, and else "Saving.". No React Native in it, so Node's tests hold what goes out |
| `src/member/missing.ts` | What the member's own page says: who sees the profile, by Glow's word alone, or what is missing, each thing with its reason and its way on, and what Glow cannot tell yet |
| `src/member/own.ts` | The profile field by field, the consent for the two private fields, the page that offers the rest, and the preferences: what stands on each page, and what its button does. A save gives only what the person touched there |
| `src/member/typed.ts` | How a date, a time and an age are read as they were typed, and said back in words |
| `src/member/copy.ts` | Every line: the brand's (`WORDS`), and those written here (`OWN`) |
| `src/member/screens.tsx`, `own-screens.tsx`, `parts.tsx` | The pages and their frame |

- **A birth detail goes out only after the page has shown it back:** a date in words under its field, and the time and the place together with the date on a sheet. What the sheet showed is what is sent. A date is given only at the first step and at "Change the date".
- **A person can sign out** on each page of sign-up, on the page that waits, on the one that comes once and on their own page, also while something is being saved. A page that hangs from their own has an arrow back to it in that place, and no "Sign out". "Back" and the arrow send nothing.
- **Once sign-up is over, a start or a sign-in opens the member's own page,** and no step (D3, D17), also where the first photo never arrived; or the page that waits, for a profile that is not paused, while only Glow's own work is left. Whoever finishes the steps in this run still goes by the page that waits and the one that comes once. From their own page the member changes each thing on a page of its own, which opens as Glow holds it, saves one thing and goes back. What is missing is said there, with one button that puts it right.
- **It says that others see the profile, or that they do not, only where Glow has said so.** While a pause, a resume or the onboarding consent is on its way, or after an answer that does not tell, it says neither, and asks. A line that says what still holds, of the pause, a consent or a photo, needs a reading of that press, whatever the refusal was, and also where nothing was sent (`nothingRead`), and it says what that reading holds: a profile that was resumed elsewhere is not called paused. Where that reading fails, a general line stands there. Each press goes by its own answer: the store marks the running press where the answer to it does not tell (`unclear`), so an earlier one that was lost hides no refusal and closes no sheet.
- **Taking a consent back says first what follows,** on a sheet whose main button keeps it. One that was given to a newer text elsewhere meanwhile is named there first, and the next press takes that one back. "You have agreed to this." stands on a page of a consent only where the consent and its text were read and nothing is in doubt; else the page says that Glow cannot tell, and it can be taken back all the same (`cannotTell`). A tick stands for the consent as it stood when the box was ticked: given or taken back elsewhere since, the box is open again, and the page says so.
- **Nothing of the two private fields, or of whom the member sees by them, goes out without their consent, by what the app holds.** One that another phone took back, and that the app has not read, the server refuses. Its page opens first and leads on to the page that they came for. There it can be given by itself; in sign-up it goes out only with an answer.
- **A field is saved as the person left it:** the answer, own words and the switch, each only where it was touched. **The three stand together:** where one of them is another by the time that the save goes out than as the button was pressed, and is not what is asked for, the page names it, and nothing goes out. So nothing shows that the page called hidden. "Not stated" goes out only where an answer is taken back. Own words can be saved at orientation without an answer, which is then left out of the change and goes as it is held; the switch alone is not saved where it is turned on with nothing to show; turned off there, it is, and costs no change. With no change left the answer stands as text with the day and time of the next, never too early, and own words and the switch can still be saved. Where the number of changes could not be read, the page says so, and not that one is the last.
- **An answer that Glow no longer offers** stays as Glow holds it, and is never taken for one that the person took back. One that was chosen here is named: with others left on the page the next press saves those, and with none left nothing goes out until the person chooses.
- **Each "show me" set is saved by itself,** with the other three as Glow holds them when the command is made, and so is each of the two ages. One that would have the save refused is named first, once, with a way to end it. One that is ended counts as touched, so a newer choice of it is named before it goes. So is one that Glow holds where "Everyone" stood on the page only because the field might not be narrowed, and it may be again by then.
- **The only photo that shows goes only by its sheet,** and the app looks at that once more in the removal's own turn. One case is left (D8): another phone takes the other photo away while this removal is on its way.
- **On a phone the way stops at the photo,** and the page says so: only the harness's web pages can choose one (P09.2).

- **The same change asked for again,** after no answer, an answer that cannot be read or `unavailable`, is the same command, with the same key and the same bytes. The same fields are the same change, in whatever order they come. A changed one is another command, and takes the place of the one before it of its kind; each chosen photo has a place of its own. Birth details that left the date alone are made anew once that date has changed. To a command that it knows the server answers with what is held now, so a repeat is `saved` only if that is what was asked for, and `changed` otherwise, always: the save can have taken effect and another phone can have changed that since, also back to what stood there before. A lost command is over (`over`) once a page has named what Glow holds, or a press has led on or closed with all of it held as asked, and not by a later reading alone; where the private page has lost its reason, a consent that was ticked there alone is over without being held; the same asked for after that is a new command. A lost consent is not over by being named beside something else. After a restart nothing is sent again.
- **After an answer that does not tell what came of a change,** for each of the eight kinds that can move who sees the profile, `where.shown` is `unsaid`, and the app reads the thing and completion at once. Only that reading, or a later one of completion, says one of the two again.
- **Before each save of the birth details that leaves the date alone,** one that gives no date or the one that was held at the press, the store reads the age state, since no version protects the date. If the date is another one, or none was held at the press, nothing is sent: the details, the change limits and completion are read too, and the outcome is `changed`. If it cannot be read, nothing is sent either: the outcome is `unread`, or `unknown` where the same save had gone out before without an answer that tells.
- **A change waits only for what it is made from** (DM-138). Each kind names in its rule what it can go out `without`: the change limits for a birth date, the birth details and a profile field, the private consent for a private field, and the catalog for a consent. Nothing of that is asked for before the save or holds it back, so a date under 18 ends the pass, and a consent is taken back, whatever cannot be read. It is read again afterwards, also after an answer that does not tell and after `stale_version`.
- **After `stale_version`** the app sends one new command by itself, only where nothing that the person asked to change has changed and nothing else stops the press by then, and never for a birth detail or a consent. The name and the words about oneself count each by itself, and so do each of the ages and the distance; the answer, own words and the switch of a field are one thing.
- **Three pages save several things with one press:** `saveAboutYou`, `savePrivateAnswers` and `saveWhomToMeet`. The sheet for another kind of connection does too (`saveKinds`), by rules of its own; see "Other people, matches and conversations" below. What the page shows is read once more first. Before each of the saves, and not only the first, the store looks whether anything that the press changes was changed elsewhere since the page showed it, to something that is not asked for either, a set that is put back at everyone among it. A newer choice that the app has read while the person's own one stood in its place, or under the open sheet of a question, was not shown, so it counts too. The same set in another order is no change. For the private page the store also looks whether anybody still asks for its answers: if not, nothing more is sent, neither an answer nor the consent. What could not be read after the save before is read first. If something was changed, nothing more is sent and the outcome is `changed`. **At step 3 and at the private questions the switch counts too, by what the page said as the button was pressed:** the press hands over which of its answers the page said to show (`shows`), and where a switch is another by the time that a save goes out, also after an answer that was lost, nothing more is sent, and the page names it. A press that hands nothing over counts as one whose page said that nothing shows. The very same answer, saved on another phone with its switch on, leads on where nothing is left to send. The page of the private questions says which answers show in its first line and in each answer's own row (`privateText`, `privateRow`); while the switches are not read, that line says neither. The first that is not saved ends it, and what was saved before it stands. Pressing again leaves out what is held already, but for step 4, which sends the ages again, and for the private consent, which goes first whenever the accepted text is not the present one. Step 4 saves everyone only for a page that asks for everyone.
- **A page that saves one thing goes by the same:** the area looks right before its save, and so do the birth details at step 5: as the button is pressed, before the sheet opens, as the sheet is confirmed, and in the save's own turn. What the sheet asks for stands there as typed, and the open sheet keeps its page, also where another phone has done the step meanwhile. The very same details are no news: a save of them counts as done, and the open sheet closes, but where they gave no chart, or are of another date: then it stays. What Glow held as asked when a press began says nothing of what came of it. A save that Glow answers as taken counts, also one that it answers as unchanged or as known, with the same version; after any other answer it counts only where the details are of a later version by then. Where the form is closed by the end of any press there, or at "Change the date", the page says that the details were saved while it was open, and what Glow holds, in place of the line of an error, such as one that asks to check, to save or to try again, and nothing of what came of a save: an earlier one, or this one, can have been taken. "Saved. Glow could not load what comes next. Try again." is no error, and stands. That line stands until the person acts or the app reads other details or another date, and the form can open again before that, so what can still be changed is said by the text under the date alone, each time by what the app holds. Only where nothing can be named, since the details or the date could not be read, does the line say that Glow could not check them, which is true with the form open too. "That did not save" stands there only where Glow has refused that very press for the limit. What is still in doubt is said as it is, and so are that Glow could not be asked and that it has a date already. Before the details and the date are named, both are read where the app has them of two days, and always where the details are `missing`, since those are of an older date by nature. Whether the form is closed says nothing of what the person was shown, so newer details are named once it opens again, with no correction left too. After newer details the number of corrections is read again, and one that cannot be read is not known any more and holds back nothing. Step 2 looks too, where the answer is chosen, although step 3 saves it. After a newer choice was named, the next press saves the person's own over it, also where an earlier save of the same had lost its answer: that command is over by then, and the press makes a new one. No press does both.
- **After an answer that did not tell, what is held can be older than what Glow holds.** The store knows of what (`doubts`), until that is read. A press that finds nothing to send, or says something because of what is held, has it read first (`sure`). "Check again" on a page that hangs from the member's own has read what that page is not sure of too, also while only Glow's own work is left. With no such answer it asks for nothing: what stands there is then as old as the last reading, which a page does as it opens, and the app at each return to the front. If the person has gone by the end of that reading, nothing is sure, and the press ends.
- **Once all of a page is saved, its button only leads on,** and nothing goes out again for it. Where the page would stay, the app asks where the person is, and says so if that fails.
- **Random walks** press the pages' own buttons on the stand-in, with answers lost, a second phone, lists that change and the app coming back to the front (`src/member/walks.ts`). The second phone also puts back what stood there before a lost save, and acts under an open sheet; in a third kind somebody else signs in while a press runs. Four kinds of people walk (`WHO`): somebody new, somebody who has gone back, somebody who has used the time help or "Change the date", and somebody who has finished. From the member's own page they open what hangs from it, and change the profile and the preferences there. They go on after sign-up, with a new consent text, also during a press, with step 5 open again, and with birth details from another phone. On a page of their own the second phone often acts right before the button is pressed, with the app's reading of that still on its way. They count by when each value was changed, read and shown, and not by the value alone, each "show me" set and each of the two ages by itself: a newer choice that is written over and was never shown, a consent given on a spent tick, an answer, own words, a switch or a set that a save changed and the person had not touched, a private answer or set without its consent, an answer or own words that went out with the switch on where the page had said that others do not see them, on each page that saves an answer, the only photo that shows gone without its sheet, a newer consent taken back that the sheet had not named, a word on who sees the profile that Glow had not said, something missing that could not be put right from the member's own page, a line on another page, a stop for the very same that stands typed, somebody who is led through a page once more without having gone back, or past what did not save or was never pressed, and anything of one person that reaches the next. At step 5 they also count a save that Glow did not take and that is called or counted as saved, a line that asks to save or to try again on a closed form, a line that says that something did not save where Glow had taken it or there was nothing to save, and a date beside Glow's details that was never theirs, or, where they are `missing`, that Glow did not hold during the press. And after each event, not only after a press, they count a line that says that the details stay as they are while the form is open. A command that Glow knows already, or refuses where the app could not know better, changes nothing and counts for none of this; a switch that has turned at step 3 or at the private questions is news, and no needless stop; and the labels of a set are the same in any order. `NO_FAULTS` names what they may meet and is none. A small part of them is in `npm test`, with fixed seeds.
- **Every order of five events at step 5** is run by hand, with `node src/member/orders.ts`, for three people, in about two minutes (`src/member/orders.ts`). It leaves nothing to chance, looks for the same at step 5, that line after each event too, and is no part of `npm test`; ten single orders are.
- **What became of a photo** is told by the photos, read after its upload. `addPhoto(selection, instead)` removes `instead` only if it did not finish or was not approved, by a reading right before. "Try again" sends that photo's own picture (`sameAgain`). Where the app does not have it, it asks for one, and does not send the picture of another photo that did not finish here and is known by its name. One whose request had no answer has no name yet, so its picture goes again; where its request took effect and another picture was chosen here after it, that one goes up in its place. Beside another phone's unfinished photo the app cannot tell the two apart.

### Other people, matches and conversations (AC3-B)

`createClient` gives three more stores beside `member`: `people`, `chat` and `notifications`. Each is in memory alone. [AC3's brief](../../docs/planning/ac3-discovery-to-conversation.md), D4 to D13, is their specification. **No screen shows any of this yet:** AC3-C to AC3-E build the pages, and until then the chat's and the settings' screens stand on the samples.

**Whose it is, and when it goes.** The sessions tell each store who is signed in, before anything is stored or sent, by an object that is another one for each sign-in. The moment the open session goes, or another takes its place, a store lets go of all that it holds: both lists of people, the open person, the matches, the open conversation with its messages, what was typed in each conversation, a message or a press that had no answer, the words of a message of which the app cannot tell, and the settings. Each request names the person who asked for it. The sessions send it for nobody else, and its answer changes nothing once somebody else is there. **Nothing of another person is written to the phone or logged.** One address names something of theirs, that of a matched person's page, and it holds the ID of the match alone. The phone's secure storage gains one entry, `glow.installation`, which is the phone's and no person's.

| Module | What it does |
|---|---|
| `src/api/glow-api.ts` | Each request of Glow's own routes, and its answer read by the generated validators. An answer must also be about what was asked for: the same list, person, match or conversation. Anything else is a fault, and nothing of it is kept. The one address that names something, a matched person's, is made only from an ID in the server's form, and so is the header that names the installation. Three routes carry the header that names the installation, and no other request does |
| `src/account/sessions.ts`, `other` | How every such request goes out: for the person named and nobody else, with the token renewed as for the member's own. Asked by the app itself it stops after two refreshes without an answer, until a person presses, the app comes back to the front or it starts anew |
| `src/people/people.ts` | The two lists, Recommended and Explore, and the one person whose page is open. Nobody stands in both lists. A like and a pass name the list as it stands; the same press after no answer is the same command, also once its card has left the lists while the person's page still stands open, and after `stale_version` the list is read again and nothing is sent again. Where Glow had given the member no list, the open one is read anew once completion says that others see the profile, also after a resume on another phone. How old a list is counts by the app's own clock, from the moment its request went out |
| `src/member/show-me.ts`, `Member.saveKinds` | The sheet for another kind of connection: its row, its boxes, and what a save of them asks for. Where the "looking for" set goes with the answers, one command does both; where the set is the member's own, the set goes first and the answer last. The answers and the set are read again right before each command |
| `src/member/change.ts`, `priorities` | The priorities as one command: each category's weight and the one that leads. The same set saved again costs none of the day's ten changes |
| `src/chat/store.ts`, `client.ts` | The matches, the conversations and the composer. On Glow's own routes the list is the member's matches, each with its own version, a dot for what is unread and whether the conversation can only be read. A refused message does not end a conversation by itself: the list is read, and says open, read-only or gone. What was typed stays with its conversation, and stands as text beside the field once nothing can be sent there. **Of some messages the app cannot tell whether Glow has them** (`unsure`): one that had no answer and whose repeat is refused; one that is on its way or had no answer as the conversation can only be read from then on, or ends; and one that had no answer and has another one sent in its place. None of them is called not sent. Their words stand as text until the page is left, and never go back into the field. An unmatch carries the match's version, and after no answer the same press is the same command |
| `src/chat/server.ts`, `server-transport.ts` | That store's composition on Glow's own routes, and its transport through the sessions. The store knows a person by a number of its own, another one for each who comes and after each sign-out, and is never given the session |
| `src/chat/samples.ts`, `context.ts` | Its composition for the samples' screens, on the in-process fixture |
| `src/notifications/store.ts`, `client.ts` | The two kinds of notification for this installation. The same press after no answer is the same command |
| `src/notifications/server.ts` | Its composition on Glow's own routes, and its transport through the sessions |
| `src/notifications/installation.ts` | This installation's ID: a UUID drawn once, by the phone's own random source, and kept in secure storage as `glow.installation`. No state, log, error or address holds it. Where storage gives or takes none, nothing is asked of Glow |
| `src/notifications/stand-in.ts` | The named stand-in for a phone's permission and push token, which only a run against the server is given. Without it, turning a kind on says that this version cannot (`cannot`), and asks nothing |
| `src/notifications/context.ts` | The composition for the samples' screen, on the in-process fixture |

**What the app asks by itself,** and only while it is in front. The matches and the open conversation also wait until the server has said that the session is good. The lists of people and the settings are asked for as their pages open, which AC3-C and AC3-D build behind the account's own check, where every page of a member stands:

- **An open conversation:** its newer messages every 3 seconds, and once as the app comes back to the front.
- **The matches:** every 30 seconds while their list is shown, and every 60 seconds elsewhere in the app while something listens for the dot.
- **A list of people:** only while its page is open and none is held that the server would still take a like from. That is as it opens, at the moment it runs out (30 minutes, less ten seconds), after a like or a pass from it, after a save of the member's own, and, where Glow had given them none, once others see their profile again. The clock of a list that is still good goes on after a trip to the background. A photo's grant and the photos' order make no list old.
- **The settings:** once as their page opens.

One read of each kind runs at a time, but for the settings, which are asked for each time that their page opens. Each goes out as the app's own (`by`), so it lifts no stop of the sessions'. Nothing is asked in the background, but for one reading: where Explore alone is open, and the app goes there while Recommended is read for it, Explore's own request still goes out (AC3-C mends that). And **no command goes out that nobody pressed:** a like, a pass, a message, an unmatch and a save go only with a press, and a lost one goes again only when the same button is pressed. Within its own press, a save of the member's own that Glow answers with `stale_version` goes once more, by the rule under "A member's own way" above; a like never does. The one command without a press is the read position, which moves as the person reads (the P06.2 C2 walkthrough, point 4).

**Not built here:** every page, and every word that a person reads. On a phone the settings cannot register: the platform's permission and the push token are P09.2's.

### The two runs against the real server

**Both run on** the proof's `composed-serve` on a throwaway database; [local development](../../docs/operations/local-development.md) has the commands, and App journey checks runs both in CI. Neither is part of `npm test`.

- **`npm run test:journey`** shows what a page cannot, in two files that share one process, since the server counts sign-ups by the machine's address. `journey/client.test.ts`: a restart, 300 seconds by the app's clock, a lost answer, ten requests at once, a sign-out that finishes later, and a stop at each point of a sign-in, a refresh and a sign-out. `journey/member.test.ts`: two made-up members from sign-up to a profile that shows, with a new start after each step, and then each change, limit and consent, lost answers, and the photo's way in. Then two of them meet, by the client alone: they find each other, like, match, write, read and end it, at each step once with the answer lost, with a start of the app in between, with a pause in the middle, also one that comes while a message has had no answer, and with a third person, whose profile shows, and who reaches nothing of theirs; the notification settings run on the real routes, with the stand-in for a phone's permission and token. The ledger of what the run made up also holds each message's text and the IDs of profiles, matches and the installation, and the job looks for all of it in every output and in the server's log. The job fails if its summary counts a case as skipped or as not run. It takes about two and a half minutes, one of them the wait for a grant to run out.
- **`npm run test:journey:browser`** walks the pages in Chromium, from the welcome to a profile that is ready, and then the member's own page: each step again after a sign-in, each of the four answers, a birth date that is refused or changed, each thing of the member's page changed and read back after a sign-in, whom they see and both ages by the server's own answers, both consents taken back and given again, the onboarding one also with its answer lost, a pause that was refused, lost and saved, what is said after the answers that it upsets, every other address closed at four of the steps, and the layout at 320 points with text at 200%. `playwright.journey.config.ts` is its configuration.
- **`npm run test:journey:bundles`** reads the exports made in `server` mode: both phones' have the phone's secure store, and not the stand-in.

**Not proven:** a phone, on which nobody can choose a photo yet either. Secure storage, filling a password or a code, coming back from the background and a real network are P09.2's, as is an app that is installed again and finds an old entry. The words are the brand's, with some of the same voice that it lacks; the [AC1-B record](../../docs/testing/evidence/2026-12-25-ac1-b-account.md) the [AC2-B record](../../docs/testing/evidence/2026-12-27-ac2-b-way-in.md) and the [AC2-C record](../../docs/testing/evidence/2026-12-29-ac2-c-own-page.md) list them.

## Release exclusion and verification

`app.config.ts` rejects any environment except `GLOW_APP_ENV=development` with `EXPO_PUBLIC_GLOW_MODE` at `fixture` or `server`; it also rejects `server` without a safe origin, and EAS profiles other than `development`. The runtime refuses to render routes when React Native `__DEV__` is false. No EAS project, signing identity, application bundle ID, production profile or store distribution is configured. These are guardrails in this foundation, not a certification of a future release pipeline.

```sh
npm run export:development
```

This creates **development JavaScript bundles/assets** for iOS and Android in ignored `.work/native-export/`. It does not compile native code, sign a package, run an emulator/device or prove accessibility and native transport behavior. Do not deploy or distribute this output to real users.

Official scaffold: `create-expo-app@5.0.0` with `expo-template-default@57.0.26`, narrowed to mobile. The upstream MIT notice is preserved in `EXPO-TEMPLATE-LICENSE.md`. Exact dependencies and integrity values are in `package.json` and `package-lock.json`. See `../../docs/testing/mobile-foundation.md` for actual commands, results, sources and remaining evidence.

## P02 contract artifacts

P05.1's `src/eligibility/facts.ts` derives reciprocal fixture decisions from
explicit raw facts and shared
`packages/contracts/fixtures/reciprocal-eligibility-v1.json` corpus. Owner readiness
is separate from fictional viewer → owner candidate-preview permission; retained
results bind the current pair version and candidate age comes from private fixture
birth date/clock. The earlier Alex/Jordan/Riley items remain static smoke/layout samples in the
anonymous HTTP fixture. They do not supply the P05.2 journey, which independently
evaluates current owner-to-candidate pairs from the shared discovery population. See
[reciprocal policy/integration](../../docs/architecture/reciprocal-eligibility-fixtures.md)
and [P05.1 evidence](../../docs/testing/p05-1-checkpoint.md).
[P05.2 discovery](../../docs/architecture/discovery-fixtures.md) adds bounded
queues; P05.3 composes explicit interaction commands with their current authority.
No production endpoint is added.

`src/contracts/generated/` is generated from `packages/contracts` schemas. Do not edit it directly. The development parser consumes generated validation and a key-uniqueness check; `production.ts` adds parsers for the P02 logical design without an HTTP client or activated production route. Use the repository contract generation/check commands in `../../packages/contracts/README.md`. All current screen data remains synthetic and pending. No native dependency/API was changed for contract validation.

## P04.1 fixture walkthrough

Start at the account screen. Use **alex@example.invalid** or **sam@example.invalid**
and the displayed non-secret **fixture-passphrase**. Registration and sign-in both
normally lead to a controlled synthetic verification challenge. A seeded restricted
fixture account keeps its restriction after expiry/sign-in/recovery until an
explicit development scenario replaces it. Use the outcome controls
to exercise expired/invalid/wrong-context/replayed, temporary-error or rate-limited
results. After Expired, selecting Success still rejects the same challenge;
Resend creates a new usable one. Recovery receipts are neutral
for unrelated fictional addresses and never deliver email. A successful synthetic
reset requires a fresh sign-in.

After verification, enter a fictional civil date and accept the clearly labeled
development consent. The fixture clock is **2026-09-23T12:00:00Z** and demonstration
minimum age is **18**, with March 1 used for a leap birthday in a nonleap year.
These are explicit test inputs, not a launch-jurisdiction or legal decision.
A05 owns approved policy, terms, privacy and consent content before live use.

Enter private fictional birth facts using YYYY-MM-DD and, if supplied, HH:MM:SS.
Known and approximate times preserve their supplied values; unknown is null.
Historical timezone/provenance remain null. Resolution fixtures cover pending,
ambiguous, unavailable and unsupported; no form creates a chart. Saving ends at
**profile incomplete**, never discovery. Choose **Your profile and preferences**
to continue the P04.2 owner journey below, then **Manage your photos** for the
P04.3 fixture walkthrough. Photo approval does not resolve chart or launch policy.

Back navigation retains deliberate private-form edits within the current in-memory
session. Correcting the eligibility date clears obsolete saved/unsaved birth facts
and initializes the private date from that correction. An old form callback cannot
restore them. Ordinary publications and resolution retries retain deliberate edits.
If a submitted private birth date makes the age check fail, retained eligibility
screens show that new date; a no-edit Save cannot restore an older adult date.
Consent controls follow the current authoritative decision without silently
reaccepting a withdrawn value.
Development scenarios provide explicit eligible, underage, unknown-policy,
stale/withdrawn-consent, suspended and deletion-pending cases. Selecting a scenario,
logging out or expiring a session clears its private draft. Expiring a suspended
or deletion-pending session returns to account entry without requiring a scenario
reset; sign-in still enforces the same account restriction. Checkpoints accept only
validated snapshots issued by this live store for the same current account,
session and revision. They are not durable process-restart or cross-device storage.

```sh
npm run check
EXPO_OFFLINE=1 npm run check:expo
EXPO_OFFLINE=1 npm run export:development
npx playwright install --with-deps chromium   # a workstation or a CLI environment (OD-57); never in a Claude cloud container
npm run test:rendered
```

The rendered suite starts Expo on localhost and exercises the actual Router and
React Native Web screens in Chromium. This is an internal development test surface;
Playwright sets `GLOW_RENDERED_TESTS=1` to enable web only for that process. Normal
product platforms remain iOS and Android, and release guards still reject unsafe
environments with the harness flag set. It tests interaction, guards and a
320px enlarged-text layout, not device keyboard behavior, VoiceOver/TalkBack,
secure storage, real links/email or signed builds. Failure traces and automatic
screenshots are disabled; only empty account and profile form layouts are explicitly captured.
See [P04.1 evidence](../../docs/testing/p04-1-checkpoint.md) and
[fixture architecture](../../docs/architecture/onboarding-fixtures.md).

## P04.2 profile and preferences walkthrough

From the remaining-onboarding screen choose **Your profile and preferences**.
The same owner-area link appears in recommendation and explore previews. An active,
verified session can manage its own profile even while discovery requirements are
missing; signed-out and restricted accounts cannot use the owner forms.

1. Choose **Create profile** or **Edit profile**. Enter a fictional display name
   and biography. A name must be nonblank and at most 80 contract characters;
   the biography can be exactly empty or nonblank up to 500. Whitespace-only text
   is rejected. Empty biography saves as incomplete; filling text does not approve
   photos or resolve a chart.
2. Choose **Leave and keep draft**, then return to the form. Deliberate unsaved
   edits remain in the same live session. **Cancel edits** returns to current
   accepted details without saving. **Save profile** updates the accepted record
   only after current ownership/version/response checks.
3. Use **Choose profile fixture outcome** to exercise **Temporary error**,
   **Invalid response** and **Version conflict**. The panel is labeled
   **SYNTHETIC TEST CONTROLS**. Retry a temporary error with Success; use
   **Refresh saved details** to inspect changed source state after a conflict.
4. Open **Edit private preferences**. The **PROVISIONAL PREVIEW CHOICES** use
   `development-preferences-1`, dimension `demo_connection`, and **Demo option A/B**
   (`demo_a`/`demo_b`). These are fictional editing examples, not selected launch
   geography, gender/orientation or matching policy. Preferences remain private.
5. Open **Preview saved profile**. The owner preview shows saved details, not
   unfinished edits. It is available for incomplete profiles and does not establish
   public visibility. The separate fictional eligible-viewer projection remains
   unavailable unless current candidate/viewer requirements pass.

At the original P04.2 checkpoint, ordinary onboarding could not supply approved
media. P04.3 adds synthetic photo approval; real chart resolution and approved
launch policy remain unavailable, so ordinary onboarding stays incomplete. The dashboard
lists current missing requirements instead of silently granting discovery.
An empty or saved profile is different from a complete/visible profile.

To exercise visibility, use the explicit eligible development scenario. It seeds
fictional chart/moderation and independent viewer/pair facts plus an approved
synthetic media asset, not actual provider work.
From the owner dashboard choose **Pause profile**. New recommendations and the
eligible-viewer preview become unavailable. Edit while paused; the saved profile
stays paused. **Resume profile** rechecks current eligibility and cannot restore
past contact permissions. P05.1 separates owner readiness from reciprocal pair
permission: saving current configured preferences can leave the complete owner
profile visible while excluding the fictional viewer's candidate preview. The
saved preference/source revision invalidates old pair contexts in either case.

The development screen can change synthetic profile, preferences, policy, media
or reciprocal source evidence while forms are retained. Revisit the forms to
inspect reconciliation and candidate/recommendation revocation. Stale callbacks,
logout, account changes, expiry and restriction must not restore earlier private
details or visibility. The existing P04.1 birth-date/consent/challenge and recovery
regressions remain part of the required evidence.

Saved records and drafts last only for the current in-memory session. Reloading or
closing the app clears them; no browser storage or cross-device recovery is added.
Use fictional input only. Do not capture populated private forms, credentials or
traces as public evidence. Run the same `check`, `check:expo`,
`export:development` and `test:rendered` commands above. See
[P04.2 architecture](../../docs/architecture/profiles-preferences-fixtures.md) and
[P04.2 evidence](../../docs/testing/p04-2-checkpoint.md) for actual results and limits.

## P04.3 private media walkthrough

From **Your profile and preferences**, choose **Manage your photos**. The screen
title is **Your photos, kept private.** Owner controls and the separate
**SYNTHETIC DEVELOPER CONTROLS** panel have different roles. Use only synthetic
files. Originals are represented by **Private photo placeholder**, never rendered.

1. Choose **Show media fixture controls**, then **Select fixture: Valid synthetic PNG**.
   The **Private selection** panel shows a bounded byte count. **Cancel selection**
   discards it without creating an upload. Alternatively, **Choose a test photo**
   opens Expo's image-only picker on native, or a bounded file selector in the
   internal browser harness. The browser reads a web `File`
   only after its size check, then checks the returned byte count. Native assets
   currently have no verified bounded reader and return unsupported without a grant.
2. Choose **Prepare private upload**. The photo enters **Upload pending**.
   Choose **Upload photo 1** to exercise synthetic progress and reach **Quarantined**.
   Upload completion alone supplies no approval or delivery permission.
3. In the developer panel, choose **System: send Photo 1 to review** to reach
   **Review pending**, then **Moderator: approve Photo 1** to reach **Approved**.
   These are simulated separate actors. Ordinary owner controls cannot approve
   media. **Moderator: reject Photo 1** instead produces **Rejected**; remove it
   before choosing a replacement. No rejected → upload-pending shortcut exists.
4. Repeat with a second synthetic photo. Approved rows offer **Move photo 1 earlier**
   and **Move photo 1 later**, with unavailable directions disabled. Ordering uses
   the current complete approved collection and its aggregate version.
5. Choose **Remove photo 1**. Delivery eligibility is revoked immediately;
   **Removal pending** remains until the developer-only **Storage: retry or confirm Photo 1 purge**
   succeeds. **Removed** means synthetic acknowledgment only. An error or
   interruption does not prove byte deletion.

Numbers in these labels follow the displayed row. **Refresh photo status** reads
accepted state; **Return to your profile** preserves eligible work within this
process. Revisit a retained screen before a full reload when checking revocation.
Logout, expiry and account replacement clear private presentation; a reload clears
all fixture state and is not interruption-recovery evidence.

The developer panel also offers **Simulate picker: denied**, **Simulate picker: limited**,
**Simulate picker: cancelled** and **Simulate picker: unsupported**; these do not
test device permissions. Invalid, unsupported, truncated, oversized and
excessive-dimension selection fixtures exercise the local boundary.
**Media fixture outcome: error** or **Media fixture outcome: interrupted** leaves
eligible upload work retryable through **Retry photo 1 upload**. Upload attempts
are bounded. **Cancel photo 1 upload** requests removal and still needs separate
purge acknowledgment. **Advance synthetic clock past grant expiry** exercises
actual fixture-clock expiry separately from **Media fixture outcome: expired**.
Returning the outcome to success never revives that grant; remove the pending
photo and select again for a replacement. **Invalidate synthetic media policy**
denies new grants and delivery. Malformed/stale/wrong-object outcomes are rejection
scenarios, not provider responses.

`development-media-1` currently allows PNG only, at most 1 MiB encoded, 2048 per
side, 4,194,304 declared pixels, four live photos, a 60-second app grant, three
upload attempts and three purge attempts. These are provisional fixture inputs,
not approved launch limits or Cloudflare guarantees. The collection ceiling of
twenty also bounds retained history; it is not the photo limit.

The parser checks signature, chunk framing/CRC, selected IHDR fields, IDAT/IEND
and resource limits. It does not decode pixels or remove metadata. Safe processing
and moderation are simulated; approved references are non-delivering strings,
and candidate photos remain labeled placeholders. Removing or restricting the
last approved photo blocks current discovery/eligible-viewer preview. A saved
`visible` profile can therefore show blocked effective visibility. Explicit pause
survives media changes; resume rechecks all current requirements. Photo approval
alone cannot satisfy missing chart, consent, adult, moderation or launch-policy
evidence. Reciprocal preferences and both block directions are separate pair
requirements, not circular prerequisites for owner profile completeness.

Run the existing check/export/rendered commands above. Their actual results are
recorded in [P04.3 evidence](../../docs/testing/p04-3-checkpoint.md), not implied
by this walkthrough. See [media semantics](../../docs/architecture/private-media-fixtures.md),
[provider mapping](../../docs/architecture/media-provider-mapping.md) and
[deferred acceptance](../../docs/testing/p11-deferred-acceptance.md) for the
remaining native, processing, storage, delivery, purge and durability proofs.

## P05.2 discovery walkthrough

Use the explicitly eligible fictional scenario, then open recommended people.
Ordinary registration/onboarding remains blocked when required facts are unresolved.
Each card comes from an independently checked pair in the shared fictional
population, with synthetic approved-media placeholders and pending compatibility.
No engine score or live Human Design result is implied.

Browse the finite recommended queue, then use broader discovery. Each mode keeps
its own progress; returning to a mode resumes it. A person can appear in both
separate mode queues, but not twice within one accepted queue. Reaching the end
shows exhaustion. Manual refresh creates a new bounded queue for that mode only;
neither browsing nor refresh records a pass, like or resurfacing decision.

The fixture uses two cards per page, scans/retains at most twenty candidates,
retains one queue per mode and expires a queue after five minutes on its numeric
lifetime clock, separate from the fixed civil-day eligibility fixture clock. Both modes apply the same reciprocal eligibility/disclosure rules; broader
discovery never restores an excluded candidate as fallback. Recommended ordering
is fixture priority then profile ID; broader ordering is profile ID. Neither
ordering expresses Human Design compatibility or selected launch policy.

Source changes, pause, consent/media loss, expiry, logout or account replacement
discard obsolete cards and continuations. Same-value restoration cannot resurrect
a former queue. Reload requires explicit refresh. Loading, empty, partial,
pending/unavailable, exhausted and error/offline states remain distinct; provider
errors do not mean there are no eligible people. A retry cannot adopt a late
response from an earlier request, account, mode or refresh.

Run the existing check/export/rendered commands above. The new discovery suite
adds to the inherited 52 browser cases, including the real-scroll birth-field
focus regression; hosted results are required when local Chromium is unavailable.
See [P05.2 checkpoint](../../docs/testing/p05-2-checkpoint.md) for actual results,
[discovery semantics](../../docs/architecture/discovery-fixtures.md) for exact
bounds/provenance and [P11](../../docs/testing/p11-deferred-acceptance.md) for real
authentication, persistence, provider and native-device acceptance.

## P05.3 interaction walkthrough

On an eligible fictional card, use the labeled **Like Fictional Jules** or **Pass Fictional Jules**
controls. Pending submission is announced separately from a committed result.
An accepted choice is consumed by authoritative interaction state in both modes;
switching modes or refreshing does not turn a saved pass into a new opportunity.
Committed actions invalidate any existing mode queues. Use **Refresh preview**
to start that mode's next bounded selection of remaining people; an untouched
mode still loads normally on first entry. A reciprocal setup that records only
the other person's private like leaves your current candidate page unchanged.
An error does not imply a successful like or match. **Retry same action** retains
the original intent and idempotency key; stale authority requires a fresh preview.

**Your matches** shows only the current participant's permitted connections. A
unilateral like produces no mutual-match row. On **Development scenarios**, the
explicit **Submit fictional Jules reciprocal like** setup submits the other
fictional participant's command through the same service. Use it before or after
your own like to exercise both arrival orders. This is an internal test setup,
not a client-supplied reciprocity or match flag. Normal screens never reveal
another person's unreciprocated action.

Open a mutual match to view only its allowed synthetic profile and current
connection status. **Unmatch** commits a versioned revocation. Pausing your
profile leaves **Your matches** available from the owner profile so an active
participant can still unmatch. Restricted and unmatched rows show a generic
connection status, with the former profile removed. Unblock and resume do not
reactivate a historical match. There is no undo, automatic rematch, provider
channel or messaging token. An active match opens a fictional conversation (see
the P06.2 C2 walkthrough); an unmatched or restricted one shows no history.

The developer controls include normal, offline, lost-response and delayed
delivery. Select offline, submit a command, return delivery to normal, and choose
**Retry same action** to test a recoverable error. A lost-response scenario commits
before withholding confirmation, so its consumed card cannot become actionable
again while retry recovers the original receipt. A delayed submission exposes
**Complete delayed fixture delivery** in its clearly labeled fixture feedback.
Leaving a pending screen suppresses obsolete response adoption; account/session
replacement also clears private projections. Block/unblock setup uses the same
interaction authority and cannot grant a new match or contact permission.

Routes `/matches` and `/match` remain fixed, query-free Router destinations.
Selected IDs stay inside the current scoped store, and the service rechecks
participant access. Navigation guards are presentation safeguards, not backend
authorization. Web action buttons preserve keyboard focus during pending work;
committed/error feedback receives focus only on the active route, and on web
never while a shown text field has focus. The rendered
suite covers these states at 320px as well as the 69 inherited cases. One inherited
refresh case now explicitly checks that navigation creates no committed result
while the new Like/Pass controls remain available; its finite-queue assertions
are preserved.

Implementation checked the committed Expo **57.0.24** and Router **57.0.22**
against the official [SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/),
[documentation index](https://docs.expo.dev/llms.txt),
[Router API](https://docs.expo.dev/versions/v57.0.0/sdk/router/),
[navigation guide](https://docs.expo.dev/router/basics/navigation/) and
[protected routes](https://docs.expo.dev/router/advanced/protected/).
No package or native-directory change was needed. Actual check results belong in
[P05.3 evidence](../../docs/testing/p05-3-checkpoint.md); Chromium rendering does
not establish native keyboard, VoiceOver/TalkBack or signed-device acceptance.

## P06.2 C2 chat walkthrough

Under OD-45 the app holds no provider credential, SDK or connection: Glow's API
serves a conversation's history and its new messages. The screens of this walkthrough
read through the `ChatTransport` interface (`src/chat/transport.ts`), on the in-process
fixture `src/chat/fixture-adapter.ts`. The interface's other implementation is on Glow's
own routes (`src/chat/server-transport.ts`), and has no screen yet; see "Other people,
matches and conversations" above. Every response passes the generated validators at the
client boundary (`src/chat/client.ts`) before the screens see it; every intent passes
`parseAppIntent`. A response the validators refuse, including any carrying a provider
field, is refused whole and shows Glow's own error state.

1. Use the explicit eligible fictional scenario, submit **Submit fictional Jules
   reciprocal like** on **Development scenarios**, then like Fictional Jules. Open
   **Your matches**, **View match with Fictional Jules**, then **Open conversation**.
   **Your matches** also offers **Your conversations**, the list (`/conversations`);
   a conversation is `/conversation`. Both are fixed, query-free routes guarded like
   `/matches`, for a current active account only: a restricted account can still end a
   connection but reaches no conversation.
2. The list shows each conversation's unread count and the time of its latest message,
   never its text. Names come from Glow's match projection, never from a chat response. A
   conversation the list marks closed shows **This conversation is unavailable.**, with no count,
   time or reason, and cannot be opened from the list.
   The list is read when shown and every 30 seconds while it stays shown; **Refresh
   conversations** reads it now.
3. An open conversation asks for newer messages every 3 seconds while the app is in
   the foreground, with the page's own `newer_cursor`. Leaving the screen or the
   foreground stops polling; returning resumes it with one read. **Show earlier
   messages** follows the page's `older_cursor`. Messages are keyed on `submission_id`
   and shown in the order the pages give, never by their time.
4. Write in **Message** and choose **Send message**. Your own pending and failed
   messages appear to you only, marked **Sending** or **Not delivered**; the other
   person's never appear until accepted. Your own read cursor moves forward only to the
   newest accepted message that has been wholly inside the conversation's visible area (or,
   for a message taller than that area, has filled it) while the conversation was shown
   and the app was in the foreground, as the rendered layout measures it (each message's measured box against the scroll view's measured offset and
   height). A page arriving never moves it, and opening a long conversation clears only the
   messages in view; the screen opens at the top and does not scroll to the newest message.
   A message that arrives while you are scrolled away stays unread until it is scrolled into
   view. A command is sent only when that position passes a message from the other person,
   one at a time, never backward. The app knows where Glow holds your cursor only while the
   message its last successful command moved it to is among the loaded messages: not before
   a command has succeeded for that conversation in this session (closing and reopening the
   same conversation keeps the position; selecting another conversation or account, or a
   revocation, clears it), nor once a reload of the newest page leaves that message out. Otherwise it also sends one when the conversation's entry in
   the list shows an unread count above zero, or when it holds no entry for it (as when the
   conversation is opened from a match); Glow moves a cursor forward only. A move held back
   is reconsidered when an earlier page or a list read brings new evidence, never on each
   scroll. The other person's read state is never shown, and read receipts are not built.
5. **Show chat fixture controls** opens the **SYNTHETIC CHAT TEST CONTROLS**. Fictional
   Jules can send a message, or one held in delivery that **Deliver held fictional
   messages** accepts later; it then reaches your next poll after the message accepted
   before it, and counts as unread. **Seed 25 fictional history messages** gives an
   older page. **Fictional Jules sends a message whose stored text then changes** shows
   **This message is unavailable.**, with no reason. **Your next messages** holds or
   fails your own deliveries.
6. **Chat offline fixture**, **Chat lost response fixture** and **Chat delayed fixture**
   are P05's delivery scenarios. An unconfirmed send offers **Retry the same message**,
   which reuses the same idempotency key and payload, so the conversation shows one
   message for it. **Fail the text read** gives Glow's retryable "could not be loaded"
   state, never a page of unavailable messages.
7. **Provider field: …** plants one provider field (a member or user object, custom
   data, `member.updated`, `ai_indicator.*`, a channel name or image, a provider ID or
   timestamp, or a provider's error text) in every response. The validators refuse it,
   and the screens show **Messages could not be shown. Try again.** with nothing of the
   response. **Provider field: none** restores normal responses.
8. **Block fictional Jules**, **Fictional Jules blocks you**, an unmatch, a pause, a
   withdrawn consent, a suspension or a deletion the interactions fixture models all
   refuse the conversation as they refuse a send (the brief's point c, the interim rule
   of DM-22 3.1). The screen shows **This conversation is unavailable.** with no
   reason, drops the history, draft and cursors, and stops polling; the list no longer
   shows it. Signing out or another account clears everything.

**Verified limits.** All people, messages and times are fictional and last only for the
current in-memory session. The fixture applies C1's semantics as a presentation
substitute; the Python reads in `services/api` remain authoritative, and P11 serves them.
The chat code has no network client of its own, and no API URL, WebSocket, `EventSource`, push or realtime service: in `server` mode its requests go through the account journey's client (`src/api/`, above), and in the samples none goes anywhere. Outside that client, the app's only network code is the retained development transport in `src/data/recommendations.ts`, used by the root smoke script.
`src/chat/no-provider.test.ts` checks the forms DM-22 7.1 names: it fails on a package
whose name contains `stream-chat`, `getstream` or `@stream-io/` in `package.json`,
`package-lock.json` or a literal import, `require` or dynamic import in the app's source,
and on a construction of `WebSocket` or `EventSource` written directly (`new WebSocket(`,
`new a.b.WebSocket(`, `new a?.WebSocket(`, `new a['WebSocket'](` or
`Reflect.construct(WebSocket`), and on any bare use of either name, so an aliased constructor
fails too (P06.2-F). It does not catch a computed module name or a name built from fragments. The fixture shows another member (fictional Jules) only within the signed-in
member's session. A send's `expected_version` is the match projection's version, which
equals the fixture's contact version; on Glow's own routes it is the match's own version,
as the list of matches gives it. Background polling uses React Native's `AppState` (on the rendered web
harness, the page's visibility); native background behavior, push (P06.3), keyboard
behavior, VoiceOver/TalkBack and devices are unverified. Unit tests run on fixture time
(`src/chat/*.test.ts`); the rendered journeys are `rendered/chat.spec.ts`, whose
pinned-browser evidence comes from hosted CI. The read cursor's visibility measurement is
shown in Chromium only; on devices, `measureLayout` and `onScroll` are unverified. Results
are in the [P06.2 evidence record](../../docs/testing/evidence/2026-10-05-p06-2-chat-integration.md),
"Stage C2" to "Stage C2-C4", with their manager verifications and exact-head reviews, and in the
[P06.2-F record](../../docs/testing/evidence/2026-11-01-p06-2-f-mobile-hardening.md).
