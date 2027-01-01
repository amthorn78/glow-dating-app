# AC2-C: the member's own page, and what hangs from it (evidence)

- **Work item:** AC2-C ([brief](../../planning/ac2-onboarding-to-a-visible-profile.md), "AC2-C — Looking after it", D17; the Dev Manager's words in D1 to D16).
- **What it does:** whoever has signed up has a page of their own. It says who sees the profile or what is missing, and from there they pause and resume, take each consent back and give it again, look after their photos, change the profile field by field, and set whom they want to see. The brand's corrections of sign-up came first. **All eight parts are built.** The session did not stop after Part 5.
- **Development and test only.** No deployment, live provider, HDE call or stored credential. Every person is made up, and no photo reached a real store. On a phone nobody can choose a photo yet (D8).
- **The evidence of record** is the CI run on the last code head, below. Every local run is iteration.

## The session

- **The prompt:** `docs/ephemeral/2026-12-29-ac2-c-prompt.md`, revision 1, at `89beb4d7517d8b8879b97938de48d984912b9f6b` of `claude/practical-maxwell-nw906f`, started by Nathan. Its start gate passed. The checkout was shallow and was made whole first.
- **The branch:** `claude/nice-ramanujan-3rkqtz`, this session's own.
- **Where it ran, names only.** A cloud environment in which neither check printed a name: none of the three HDE names, and none beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`, and the proxy's and the CA's. No value was read.
- **Versions:** Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The empty environment:** installs, types, lint, tests, exports, the server and the runs against it had an environment that began empty. Git, `gh`, Docker and the scratch scripts that took pictures ran in the session's own shell; see "Limits and deviations".
- **The brand's files** were read from an export of `8dbd2aa` in a scratch folder, and both sets of pictures were drawn there. Nothing was written in `glow-docs`.
- **GitHub** was read by `gh api` (REST). No pull request, comment or review.

| Commit | What |
|---|---|
| `96de7877` | Part 1, the walks' and the tests' own points, and the way back that they met |
| `7905448e` | Part 2, what the brand corrected in sign-up |
| `bcd0d9f0` | Parts 3 to 5: the member's page, pause, the consent, photos |
| `4c2fc9b1` | Parts 6 and 7: the profile, the private consent, the page that offers the rest, the preferences |
| `d3b17fe7` | Part 8: the journey in a browser and the guides, with two faults that the browser met |
| `b58eb8db` | What longer walks and CI's browser met |
| `211109f1` | An answer that was not chosen goes as it is held. **The final code head,** `211109f12cff2eab390b6e8e0f157cbb14ce5bfe` |

Without tests and walks, 1,098 lines came in `src/` and 205 went.

## The pages

Each reads what it shows before it shows it, and opens as Glow holds it. The arrow and Android's own button lead to the page that opened it, and so does a save that took effect. The words are the brand's where it has them (`WORDS`); `OWN` has the rest, listed below.

| Page | When it opens | Reads | Sends | Words |
|---|---|---|---|---|
| The member's own | Sign-up is over, by a start or a sign-in, or the member is paused; "Go to your page" | Where they are, and what is missing | `visibility` | Drafts 9 and 10 |
| Pause, a sheet | "Pause profile", while Glow says `visible` | | `visibility` | Drafts 9 |
| Your consent | Its row, "Give consent again", "Read the new text" | Consent, catalog | `consent`, given | Drafts 9 to 11 |
| Take it back, a sheet | From there, also where the text cannot be read | | `consent`, withdrawn, with the held one's version | Drafts 11 |
| Photos | Its row, "Add a photo" | Photos | An upload, `remove` | Drafts 9 |
| Remove the only photo, a sheet | Before the only one that shows goes | | `remove` | Drafts 9; two lines of `OWN` |
| Help and about | Its row | | | "How it works" |
| Your profile | Its row | Profile, fields, catalog, area | | Drafts 9 |
| Name; a few words about you | Their rows; the words also from the page that offers the rest | Profile | `profile`: the one that was changed, the other as held | `OWN`, but for the labels |
| Gender; sexual orientation; relationship status | Their rows | Fields, catalog, limits; the private consent | The field: the answer if it was chosen, own words and the switch if they were touched | Drafts 9 |
| What you are looking for | Its row; two rows of the page that offers the rest | Fields, catalog | `looking_for` | Drafts 9 |
| Home area; birth details; the date | Their rows; what is missing | As at steps 6, 5 and 1 | As there | As there |
| The consent for the two private fields | Before one of the two, or its "show me" set, without that consent or with an older one | Private consent, catalog | `sensitive_consent`, by itself | `OWN` for its first line |
| Take it back, a sheet | From each of the two, and from its own page | Limits | The same, withdrawn, with the held one's version | Drafts 9 |
| Preferences; one page for each set; ages; distance | Their row; a field that may not be narrowed has none, the distance only with more than one choice | Sets, filters, fields, private consent, catalog | `preferences`: one set changed, three as held; `filters` | Step 4's, and `OWN` |
| The page that offers the rest | Once, as before | Profile, fields, catalog | | Drafts 4.7's |

## Each part

1. **The tests' own points.** The walks' mark of who went back is the app's; a tick counts as typed; "the very same" counts only where Glow holds just those; no gender is `not-stated`; one thing can fail for a whole press, in `orders.ts` too. C7's two conditions and N3 have tests. `useMember` gives `PageMember`.
2. **Sign-up.** Every row of the prompt's table, and **the wider way back was taken:** it is a small change of `followed` in `way.ts`, and no walk got worse.
3. **The member's page.** `missing.ts` says what is missing in one function, with a test for each row of MS-1 to MS-9. While Glow works on something the page asks again by itself.
4. **The onboarding consent,** 5. **photos,** 6. **the profile** and 7. **the preferences** follow the brief and the drawings. `own.ts` has what the pages of the last two do.
8. **The journey** has five cases more. The client does nothing anew, so `member.test.ts` gains none.

## What the walks and the browser met

**On `main`'s code** the mended walks met one fault of sign-up often: whoever used the time help or "Change the date" was led through steps 6 and 7 once more. It is mended (Part 1). The rare ones are in "The walks" below.

**In this session's own code,** each mended, with a test of its own:

| Met by | What |
|---|---|
| Walks | At step 5, a save that sent nothing led to the member's own page without a word, where only its sheet had held the page |
| Walks | A private answer that Glow no longer offers was taken back by a save that never touched it |
| Walks | An answer went out although its consent had been read as taken back in the same press. The server refuses it |
| Walks | A consent that could not be read was given again though Glow held it. No page shows a button then |
| Walks | A save of own words, of the switch or of the words about oneself sent the answer or the name as it stood at the press. Another phone's newer one, read while the save waited, was put back |
| Walks | "Your profile is still shown" stayed after Glow had said otherwise. Such a line goes now with what it says |
| Walks | Whoever stood back at step 5 and was paused by then was refused for a consent that no page asked for |
| Walks | "Change the date", closed with the last correction, opened again by itself where their number could not be read |
| Browser | After a pause or a consent taken back that was saved, with completion not read after it, the page said "Nothing changed." |
| Browser | Titles and one row broke inside a word at 320 points with text at 200% |

## The checks

| Check | Shown by |
|---|---|
| 1. Each thing changed and read back after a new sign-in | The browser: "the page that comes once offers the rest; then each thing …" |
| 2. The last change, the day of the next, a refusal's number | The browser: "before the last change of an answer …"; `fields.test.ts`, the limit |
| 3. The notice on every "show me" page; nothing private without its consent; what taking it back removes | The browser, the same cases and "both consents …"; `fields.test.ts` |
| 4. A pause and the consent, refused, lost and saved | The browser: "a pause that was refused …"; `own.test.ts` |
| 5. A photo's state in words, and that the profile stopped being ready because of it | The browser: "each step waits …", "a pause that was refused …"; `missing.test.ts` |
| 6. Taking the onboarding consent back, and giving it again | The browser: "both consents …"; `own.test.ts` |
| 7. One set changed and three as they were, `looking_for_follows` too, after `stale_version` too; a set in the way named first | `fields.test.ts`; the browser reads the command that goes out |
| 8. AC2-B's 4, 7 and 8 for these pages; a tick for one consent | `fields.test.ts` and `own.test.ts`, the rows of D5 and the second press; `person.test.ts`; the two cases at 320 points |

**The interface standard, section 8.** One line where it holds for all the new pages by the same parts:

| | Every new page and sheet |
|---|---|
| A-1 | `only-tokens.test.ts`; in the browser, each colour and style is one of the tokens' |
| A-2 | States have a mark and words; the chosen one has a stronger edge and its box; the switch says "On" or "Off" |
| A-3 | Each control has its role and name. A row says its value too, and each of several photos' buttons says which |
| A-4 | The title has the focus on arrival, and an error or a sheet's title when it comes. The browser holds both |
| A-5, A-6 | The browser at 320 points, also with text at 200%: 34 states of these pages, and the page that offers the rest |
| A-7 | No gesture. Android's own button does what the arrow does |
| A-8, A-10 | Nothing moves, times out, flashes or plays sound |
| A-9 | No band stands on these pages |

## Earlier assertions changed

**On the prompt's list,** as it says: `closed.test.ts` (the constant, the helper's kind, unread lines), `newer.test.ts` (the constant), `orders.test.ts` (two lines), `copy.test.ts` (`unread`; the two approved lines that say "by itself"), `said.test.ts` (the end of the sentence), `past.test.ts` and `stays.test.ts` (Part 3's rule), `press.test.ts` (`whoSees`, and "stands once"), and `journey/browser.spec.ts`.

**Not on it,** each by the old line alone, with the new one in the prompt's or the drafts' words, and nothing else of the test changed:

| Test | Old, new |
|---|---|
| `asks.test.ts`, three places; `open.test.ts`; `past.test.ts`, one | The private page that went while its save ran: "That did not save, because …" is now that the last answer was not saved, and what they are looking for |
| `failed.test.ts`; `unsettled.test.ts`, three; `press.test.ts`, one | Step 5 where Glow could not check: `OWN.unread` is now BA-8's line |

`person.test.ts` compares more than it did. In the walks one measure of sign-up is narrower than before: a refused save counts as wrongly denied only where Glow holds it, or the app cannot know (`replaced`, and "anew" also by what the app holds). `main` says the same line there, and it is true.

## The carried points

| Point | What became of it |
|---|---|
| The version of a consent that is taken back; something true for a paused member | Part 4; Part 3, and the sheets |
| Words of the brand for the private page, step 5 and "Change the date" | Part 2 |
| A page that stands as saved, whose consent was taken back elsewhere | Part 2: the box is open, and the page says why |
| The way back: too long, lost, passed by a consent text, or by what was typed and not pressed | Parts 1 and 2 |
| "Saved. Glow could not load what comes next." after a press that saved nothing | Part 2 |
| The walks' own mark and "very same"; the second reading; "Checking."; N3, N4, N5 | Parts 1 and 2 |
| `useMember` | Part 1 |
| A date among the details | None is given there: "Change the date" stays the only way |
| The waiting page's `long` sign; a slow outcome; a photo's four outcomes; `instead`; `away()` | As AC2-B left them. The photos page uses the same press and words |
| The four that the prompt does not take | Left as they are |

## Lines and choices for the brand

**Lines written here,** by page:
- **The member's own page:** "Glow can only show your profile with your consent."; "It is not given yet."; "Your birth time and place are missing."; "one more thing"; "That did not save. Try again."; "Glow could not finish that just now. Wait a few minutes, then try again."
- **The consent:** "If you agree again, Glow shows your profile when nothing else is missing, unless it is paused." (where Glow does not say whether it is paused); "The text could not load. You can take back your consent all the same, or try again."
- **Photos:** "There is room for 4 photos."; "This development version cannot take a photo from a phone yet."; before the only one goes, for a paused member "Your profile is paused. You cannot resume it until another photo is approved.", and where it does not show anyway "Your profile cannot show until another photo is approved."
- **The profile:** the titles "Your name.", "A few words about you.", "Relationship status."; "Save name", "Save words"; "Always shown.", "Shown.", "Not shown."; the two lines for words that are too long, and "Up to 500 characters. You can leave this empty."; "No answer is chosen yet. Choose one, and your own words and the switch go with it."; "Your own words still show while the switch is on."; "These show on your profile."; "That did not save, because you have no change left for now."; "Glow cannot tell right now whether you have a change left. A change may be the last one for now."; what is held, named after a newer choice ("your own words, …", "no words", "shown on your profile", "not shown on your profile").
- **The private consent's page:** "Glow needs your consent before you can answer sexual orientation or relationship status, or choose who you see by them."
- **Preferences:** the titles "Preferences.", "Genders.", "What people look for.", "Ages.", "Distance."; "If you choose exactly what you are looking for yourself, the two go together from then on."; "Glow no longer offers this choice, so this page now saves Everyone."; "Nothing is chosen yet. Choose one, or Everyone."; a set in the way, on another page than the genders': "This choice cannot be saved until …".

**Choices:**
- **"Choose a new password."** has the smallest title size, one step under the brand's. In the brand's it still broke at 320 points with text at 200%, which is what it was to mend.
- **The time of the next change** reads "January 26, 2027, 6:12 PM", as in sign-up. The drawing writes it shorter, without the year.
- **"Birth details" and "Home area"** keep their button "Continue", also from the profile.
- **Name and words are two pages.** The rows of the profile are two.
- **The line about own words** stands where the answer is left open with the switch on: the server goes on showing them.
- **Somebody whose first photo never arrived** still opens at step 7 (D11), and not at their own page.

## Reversals

Each in a copy of the code, with the tests named by file. The number is that of failing tests; 22 is one test run by itself, since the whole file does not end.

| Taken away | Fails |
|---|---|
| The news at step 5 holds its page; a tick outlives the onboarding consent; the private one | 2; 8; 9 |
| The member's page after a new start; an address of its own; a page by a mark; what the one before opened; typed | 3; 1; 552; 16; 18 |
| A pause called failed after a lost answer; "still shown" without a reading; "shown" beside a new text; "by itself" to a paused member | 2; 9; 6; 1 |
| Not taken back where the text could not be read; the catalog's version, for each of the two; the sentence for a shown profile | 1; 1, 1; 1 |
| A switch sent untouched; standing as typed after the way back | 1; 4 |
| A private answer, a private set before its consent; "not stated" for a question left alone | 2, 2; 1 |
| Another set changed; "looking for" as everyone; a first answer that loses its place | 11; 1; 3 |
| The only photo without its sheet; a fifth place; a second press; what was typed lost after an error | 1; 1; 1; 8 |
| Each of the mended faults of "What the walks and the browser met" but the layout, which the browser's case holds; the limit met by a refusal alone; TB-2's line | 1 each, 2, 1 |

**Two were not noticed at first,** and have a test since: the catalog's version for the private consent, and a consent given again unread. A switch sent as it is held, though untouched, changes nothing that goes out, so the reversal sends it as on. An example of the output, for the switch:

```text
✖ a save gives the answer, and own words and the switch only where the person touched them: …
  + actual - expected
      'own', 'other words',
  +   true, true
  -   false, false
```

## The walks

On the final code, with seeds that nobody had used, and the same seeds on `main`'s code with the walks as mended in Part 1, which know no page of the member's own:

| Seeds | Kind | The final code | `main` |
|---|---|---|---|
| 970000 to 975899, 900 of each thousand: 5,400 | A second phone, and Glow's lists | 109,659 presses: `alike` 2 | `again` 81, `shut` 2, `alike` 2, `other` 1 |
| 976000 to 976899: 900 | One phone | 16,292 presses, none | `again` 40 |
| 977000 to 977899: 900 | Somebody else signs in | 13,995 presses, none | `again` 113 |

- **`alike` stays:** the page stops once too often at step 5, for the very same details from another phone, with a line that is true. `main` has it as often. Nothing is lost.
- **They look over the new pages** for what the prompt lists: `who`, `tick`, `untouched` with `over`, `early`, `follows`, `left` with `other`, and `settled`: that whatever is missing can be put right from the member's page. `early` counts by the consent that the app holds: one that another phone took back unread is refused by the server.
- **Every order of five events at step 5,** with two events more than before: 45,657 orders for somebody new, 55,078 for somebody who has gone back and 47,578 for somebody whose details gave no chart. None of the nine faults.

## Every check

| Check | Result |
|---|---|
| The trusted classifier of `main`, extracted, `python3 -I`, full SHAs, `--merge-base` | `"full": true` |
| The diff since the prompt's commit | 40 files with this record's 41st, all owned |
| `npm ci --ignore-scripts`; types; lint | Clean |
| Unit tests | 1,758, up from 1,616; none fails or is skipped |
| `journey/scan.test.ts`; `check:expo` | 5; up to date |
| Both phones' bundles in each mode; `test:journey:bundles` | Exported; 3 |
| `test:rendered` | In CI, 116 of 116, unchanged. Not run locally |
| The journey without a browser, locally | 33 of 33 |
| The journey in a browser, locally (another revision than the pinned one) | 21 of 21 in 4.1 minutes: the 16 that were there, and 5 |

## The run of record

[Run 52649561051](https://github.com/amthorn78/glow-dating-app/actions/runs/52649561051), attempt 1, on `211109f12cff2eab390b6e8e0f157cbb14ce5bfe`: **fourteen of fourteen jobs, "Application checks passed".**

| Job | Minutes | Job | Minutes |
|---|---|---|---|
| Change scope | 0:08 | Database proof checks (composed) | 7:00 |
| Mobile checks: 1,758 unit tests, 116 rendered | 10:42 | Database proof checks (ordering) | 6:34 |
| **App journey checks:** 5, 3, 33 and 21 | **9:37** | Database proof checks (discovery) | 6:05 |
| API checks | 3:00 | Database proof checks (chat) | 5:32 |
| API mobile smoke | 1:41 | Database proof checks (profile) | 4:54 |
| API artifact checks | 0:26 | Database proof checks (identity) | 2:57 |
| Stream proof checks | 1:14 | Foundation gate | 0:03 |

The journey job took 6:54 before, of its 30 minutes; the prompt's bound is 15.

## For the review

**A choice that is shown against the member's switch.** Looked for: a switch sent with another save, sent again after `stale_version`, kept as typed after the way back, or read while a save waits; own words beside an open answer; an answer that went back to an older one. Found and mended: the answer that was put back, whose own words and switch then stood beside another answer than the member's newer one. **What stands:** the server shows own words for as long as the switch is on, also with the answer left open. The page says so before the save.

**A pause or a consent said to hold that does not.** Looked for in every state of `where` with each answer lost, refused or unread, at each moment of a press (`says` in `walks.ts`). Found and mended: "still shown" after Glow had said otherwise, and "Nothing changed." after a change that was saved.

**A limit that is met only by a refusal.** The page says the last change and the day of the next by the limits that it reads as it opens. Where they cannot be read it says so before the press. Only another phone's change between that reading and the save leads to a refusal, and then the server's number stands there.

**The sharpest places:** `follow` and `followed` in `way.ts`; `saves` in `own.ts`, the one way of saving on the profile's and preferences' pages; `setVisibility` and `pressWithdraw` in `press.ts`; `ownPage` in `missing.ts`.

## What AC3 can build on

- **A page that hangs from the member's own** is a name in `OwnView` (`way.ts`), what it reads in `SHOWS`, its form in `formOf`, its points in `pointsOf`, a press through `saves`, and a component on `OwnPart`. The way there and back, forgetting what was typed, and naming a newer choice come with that.
- **`openPage` takes a page that has to come first,** as the private consent does, and leads on to the one that was asked for.
- **A change can leave out what the page does not show** (`change.ts`): it is filled in as it is held when the command is made.
- **`stillSo`** marks a line that has to go with what it says.

## Limits and deviations

- **Parts 3 to 5 are one commit, and so are 6 and 7,** since they share their files. Later commits mend earlier parts.
- **Four runs failed in the journey job:** those of `7905448e`, `bcd0d9f0`, `4c2fc9b1` and `d3b17fe7`, the first three since the browser's cases still told of the old pages, the last for a word that CI's browser measured one point wider. `96de7877`'s was green. `b58eb8db`'s was cancelled by the push after it, with the journey job green.
- **Git and `gh` ran with the session's variables,** and not in the empty environment. No value was read or printed.
- **`npm test` takes longer than it did:** about 60 to 75 seconds alone on the session's machine, 52 before.
- **Not proven:** a phone, a screen reader (A-11, P09.2), a real network. A second choice of distance, a set that stands in the way, and a photo that is refused were shown by changing an answer on its way, since the run's own server gives none.
- **The local database** was a throwaway PostgreSQL from the pinned image, on loopback, with generated values. It is removed.

## Manager verification of AC2-C (30 December 2026)

App Manager 20 read AC2-C's difference at its code head, `211109f1`: each file outside tests and Markdown, the changed earlier tests, the walks and their measures, the browser's new cases, the three guides and the sections above. Only owned paths changed, and nothing but this record came after the code head. The lines are as reported. The branch is merged into the manager branch.

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 1,758 |
| The run of record, 52649561051, from its own logs | First attempt, fourteen of fourteen. Every count above |
| The record's run, 52651299686 | First attempt, passed: the change scope and the gate alone. The other twelve jobs were skipped, since only Markdown came after the code head |
| **The words:** each of the 132 entries of `WORDS` that are new or changed, by script against the brand's files at `8dbd2aa` | Each stands there. The 26 new lines of `OWN` that do not are in "Lines and choices for the brand" |
| **Sixteen of the new presses, with eight kinds of answer that is lost, refused or never comes,** and the readings after it working or failing | No page denies what took effect, and nobody is stuck |
| **Another person signs in, or this one signs out,** at each request of those presses: 154 orders | Nothing of the first reached the second |
| **Random walks with seeds that nobody had used:** 9,425, with 172,699 presses, of all three kinds | `alike` once, as in "The walks" above. One seed beyond them, 4601737, gives `left`, by a false alarm of the measure: what was typed was what the app held already, and the other phone changed it afterwards |
| **46 reversals of the manager's own,** in `press.ts`, `own.ts`, `way.ts`, `missing.ts`, `change.ts`, `member.ts` and `copy.ts` | The tests catch 35. Two of the others are the two halves of one look, and together they are caught. Of the other nine, two let a consent go out (M4) |

**Eight points, the last two from Codex. None lets something of one person reach another, or shows a choice against a switch.**

| | What it is | The manager's proposal |
|---|---|---|
| **M1** | **A paused member is told that their profile stops showing.** They have a new consent text that they have not agreed to, and remove their only photo. Glow does not say then who sees the profile (`unsaid`), and `whatRemovingDoes` in `press.ts` takes that for a profile that may show. It is paused, and does not show | Correct it: look at the pause first |
| **M2** | **One press too many after a lost answer,** at the words about oneself, own words and the distance. The answer of a save is lost, another phone changes the same thing, and the app reads that. The page names it, and the next press names it once more, with the same line; only the one after it saves. `savedBy` in `press.ts` knows the other things and not these three, so the lost command is not over once the page has named what Glow holds (D5) | Correct it |
| **M3** | **"Something here was changed while this page was open." where nothing on that page was.** On the page of the words about oneself, the name was changed elsewhere, and the line ends "Glow holds this now: no words." The two are one thing for the server. The next press saves | Correct it if it is small |
| **M4** | **Two rules that no test in `npm test` holds:** each consent looks at its tick once more in its save's own turn. Without that a consent goes out on a tick that is over, since it was given or taken back elsewhere meanwhile. The walks run by hand find both at once (6 and 2 times in about 2,000), and the 360 in `npm test` neither | A test for each: it is a consent |
| **M5** | **Somebody whose first upload was asked for and never arrived** opens at step 7 after a new start. D3 says the member's own page, once an upload was asked for. The session named it as a choice, and `press.test.ts` has a test of AC2-B's that needs it: the page that comes once then comes. With D3's rule as it is written that one test moves, of the 884 in `src/member/` | For the Dev Manager's read. The manager would keep it, with D3's words changed: such a person has not finished |
| **M6** | **Own words alone are refused for a private field that was never answered:** "No answer is chosen yet. Choose one, and your own words and the switch go with it." The server takes them, and the app too once the field was answered before. No text of the brand's or the brief's asks for it | For the Dev Manager's read |
| **M7** | **Words typed for one private field go out with the other one,** and the person cannot see why the save is refused. Somebody has typed own words at orientation, and not saved them; a new text of the private consent opens its page; and they take the consent back there. `pressWithdrawPrivate` in `own.ts` then replaces the list of open pages, and forgets the form of the last one alone. Relationship status has no field for own words, and does not forget them as it opens, so its next save carries them. The server refuses that (`glow_profiles/contract.py`, line 209), and nothing is stored. The page says "Glow could not take that. Check your answers, then try again.", each time, until gender's or orientation's page was opened or the app starts anew. The stand-in takes such words, so no test and no walk could meet it | Correct it, and have the stand-in refuse what the server refuses |
| **M8** | **"That did not save. Nothing was removed. Try again." where the private consent is taken back already.** The server answers that it cannot do it now (`policy_unresolved`), and the reading after that shows that another phone has taken it back. The same function says its line without looking at what was read. The next press closes the sheet. The onboarding consent and the pause look once more there | Correct it |

**M7 and M8 are Codex's,** from its review of `bd857bcf` (pull request 81, 30 December 2026). The manager tried both on a copy, M7 with the server's own rule put in.

**The other seven reversals that no test catches.** Six of them ran in about 2,000 walks each, and showed no fault:
- the reading after a pause that Glow could not take (`unavailable`), which may find that another phone has done the same;
- a consent held by its turn, counted as sent; the private consent counted as held while it is in doubt;
- an old tick cleared as each consent's page opens, twice, which the tick's own rule covers;
- going to one's own page, which ends the page that comes once, and the birth details that Glow works on, which are never asked for: each is covered elsewhere (the last did not walk).

**M5 comes from the prompt:** its list of earlier tests that move was one short, by the manager's own trial (AM20-01).

**Not tried by the manager:** the journey on the real server, beyond CI's logs; a screen reader; a phone; the pictures, which the session sent to Nathan.

**Next:** its full exact-head review, by somebody new.

## Exact-head review of AC2-C (30 December 2026)

One session of Nathan's read `211109f1` in his Codex environment, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/ca8824de4c96f5dcb9a807bb36b973fb5f50f066/docs/ephemeral/2026-12-30-ac2-c-review-prompt.md) at `ca8824de`. **Its verdict: changes requested, with five findings that block.** Its report is in the private repository `glow-docs`, at `bd9e35f` of `docs/20261230-ac2-c-exact-head-review`. One point of it, on what CI may show, is on a private page under AC2's row in Notion.

**What it ran:** the start gate and the classification as expected; types, lint and 1,758 unit tests; the scan's five; both exports and the three checks on the bundles; the journey without a browser on a throwaway PostgreSQL, 33 of 33; 6,000 random walks, which met `alike` once; 148,313 orders at step 5, with none of the nine faults; 23 reversals, 19 caught; and 96 cases of the four presses that change who sees the profile. It had no browser of its own. Nobody is affected: nothing is served, and nothing is merged.

**The manager tried M7, F1 to F11 and P3 to P7's subjects on a copy or in the code,** each as the table says.

| Finding | What it is | Tried by the manager |
|---|---|---|
| **M7, blocking** | As above | As above |
| **F1, blocking.** A newer choice in the preferences is written over unsaid | A gender set that Glow retired is to go back to everyone, from another set's page; another phone has chosen a valid one meanwhile, and the app has read it. The save puts everyone in its place. The same for the set of the gender page itself, beside another set that is ended there. And whoever changes the youngest age alone writes over a newer oldest age | **So.** With the reading at 40 distances around the press: 20, 16 and 16 times. **The ages' case is not on `main`.** At step 4 of sign-up, where it was met 16 of 20 times, it comes only if a press is called before the page has read the ages. The page's own button reads them first, and sends nothing (DM-144, CE2) |
| **F2, blocking.** The only photo that shows can go without its sheet | A photo is still being checked as "Remove photo" is pressed, and shows by the time that its removal goes out; or two show, and another phone removes the other one at that moment | **So,** both; the first 8 of 40 times |
| **F3, blocking.** Taking back the private consent acts on a newer one | The sheet is open; the consent is given to a new text on another phone, and the app reads that. The press takes back the newer one and says that it is done. The onboarding consent stops there and names it | **So** |
| **F4, blocking.** "You have agreed to this." where the consent is taken back | The answer to a withdrawal is lost, and nothing can be read. The member's own page says that it cannot tell. The page of the consent, opened again, goes by the older consent that the app still holds | **So** |
| F5. "Still paused" and "still stands" without a reading | After a refusal that brings no reading (`invalid_request`, `rate_limited`, `idempotency_conflict`), the line goes by what was held before. Two smaller ones: a test that sees two lines where the page draws one; and a pause sheet that stays after its reason has gone | **So,** the first |
| F6. What Glow no longer offers counts as taken back | A chosen orientation is withdrawn from the list. The first press names it, and the second sends "Not answered" and spends a change. On the page of what they are looking for, a held answer that left the list goes with a save that changed nothing. And a smaller limit of choices is not looked at | **So,** the first two |
| F7. A lost command that was settled goes again | M2, wider: also for a name, where the page closed with all of it held as asked | **So** |
| F8. An older number of changes counts as today's | Reading the limits fails, and the page and the sheet go by the number from before | **So** |
| F9. An offer that loses its reason leads into sign-up | From the page that comes once, the private questions open; what the person looks for changes elsewhere; step 4 opens in their place | **So** |
| F10. One photo stands there twice | A photo that did not finish is refused by Glow: it stands there as refused, and once more as not finished, and takes two places | **So** |
| F11. Three on the preferences | A line that says that two things go together from then on, where a save with nothing changed sends nothing; one set that stands in the way for two reasons has two rows; and the distance has no notice | **The first two are so.** The third is not taken: the distance works in the viewer's direction alone (`glow_discovery/predicates.py`), and the notice would say something untrue |
| F12. A long text in a line | What Glow holds is named whole, also 500 characters, in the bar that holds the button and does not scroll | Read in the code |
| F13. A browser case can fail by chance | Two made-up birth times can be the same, about once in 1,800 runs | Read in the code |
| F14. Sentences of the guide and of this record that say more than the code does | On what is kept, when it is read, and where "Sign out" is | Each goes with its correction |
| F15. A notice that is no error looks and sounds like one, and one that is has no focus | Under the box of a consent; and where a page could not load | Read in the code |
| F16, a nit | Three tests that take more than one text | |
| The day of the next change can be early | The time drops the seconds, and the server rounds them up: up to 59 seconds too early. On `main` too | Read in the code |
| The stand-in takes what the server refuses | Beside M7: the number of choices, the finer answers | Read in the code |

**M1 to M4 and M8 are confirmed,** M2 as F7 and M3 with it. **On M5 the review is for D3 as it is written,** the member's own page: at step 7 such a person has no way to their consent, on a phone they cannot choose a photo yet, and their own page can name the photo that did not finish. The manager agrees now, and withdraws its own proposal. **On M6 it is for taking own words alone,** with the person told what that costs.

**What the manager's verification had not tried:** a reading that ends between a press and its save, on the new pages. The walks do it, and their measure passes this over (F1). The verification did not say so (AM20-02).

**The Dev Manager's read (DM-144, 30 December 2026):** C1's scope and its forms are settled, with one finding more that blocks. On the page of one of the three fields, a save can go out with the switch turned on, after the page said "Off. Others do not see this answer." at the press, since another phone turned it on meanwhile (CE4). Two passages above are corrected in its words (CE2, AM20-03).

**Next:** C1, in one session ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/baa30bb23a054dabf5fa55bb25b666f35a30f6c3/docs/ephemeral/2026-12-30-ac2-c-c1-prompt.md)), and its own exact-head review. The manager built nearly all of it on a copy first. Five earlier unit tests move, two more than DM-144 lists, by its own new lines ([the trial](https://github.com/amthorn78/glow-dating-app/blob/baa30bb23a054dabf5fa55bb25b666f35a30f6c3/docs/ephemeral/2026-12-30-ac2-c-c1-trial.md)).

## C1 (30 December 2026)

One session of Nathan's corrected what the review, the manager and the Dev Manager found, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/216e308676ade30c820ef943c7ce2352af219446/docs/ephemeral/2026-12-30-ac2-c-c1-prompt.md), revision 1, at `216e308676ade30c820ef943c7ce2352af219446`. Every point of it is built. Development and test only, on made-up people: no deployment, live provider, HDE call or stored credential.

- **Branch and code head:** `claude/exciting-goldberg-7fkj7k`, `25b84d8f369c8f1f8d4836604000c5303f551778`. Every local run below was on `f8767de4`, but where it says otherwise; one comment of `journey/browser.spec.ts` is all that came after it. The start gate passed; the checkout was shallow and was made whole first.
- **Where it ran, names only.** A cloud environment in which neither check printed a name. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`, and the proxy's and the CA's. No value was read.
- **Versions:** Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The size:** 193 lines more and 120 fewer in `src/` outside tests and what serves them. With the stand-in, the walks and the journey's helpers, 302 and 173.

| Commit | What |
|---|---|
| `42e1f973` | Part 1, the measure and the stand-in |
| `a5a9edd2` | Part 2, what a page forgets, and the smallest points |
| `bcbe885c` | Part 3, what another phone has changed |
| `d02ba255` | Part 4, what is said after a refusal, and what a lost command leaves |
| `ce46d608` | Part 5, answers, limits and long texts |
| `f13e772c`, `f8767de4`, `25b84d8f` | Part 6, the journey, the notices and the guide; one guard less; a shorter comment. **The last is the final code head** |

### Each case, before and now

The new tests ran on `211109f1` and on the code head: 160, of which 121 failed there. By the page's own button, after the page has read what it shows. Where a reading counts, it was tried at eleven distances: ended before the press, begun up to 30 promises before it, begun during it, and none.

| | On `211109f1` | Now | In |
|---|---|---|---|
| **M7** | The typed words stay, and go out with relationship status | The answer alone; no command has words for a field that has none | `forgets.test.ts` |
| **F9** | Step 4 of sign-up | The page that comes once, with the line on what the press came to | The same |
| **M1; M5** | "Your profile stops showing, …"; step 7 | "Your profile is paused. …"; the member's own page | The same |
| **F10; the day of the next change** | Two places; up to 59 seconds early | One, by Glow's name; the minute rounded up | The same |
| **F1, 1** | Everyone in the place of the newer choice, at 8 of 11 distances | Named, nothing goes out; the next press ends it | `meanwhile.test.ts` |
| **F1, 2; F1, 3** | The older genders, or the older other age, at 10 of 11 | They stay as the other phone has them | The same |
| **F1, 4** | "Those ages do not fit." alone, where the app had read it | The same, and what Glow holds | The same |
| **CE4** | Goes out with the switch on, in each of 12 cases over the three fields | "… Glow holds this now: Label of queer, shown on your profile."; the next press saves | The same |
| **F2** | Gone without its sheet, or "Your photo is still here.", at 8 of 11 | The sheet, and nothing goes out | The same |
| **F3; M8** | The newer private consent is taken back; "Nothing was removed." | The new line, and the next press takes it back; it is taken back, with no error | The same |
| **F4** | "You have agreed to this." after a lost withdrawal | "Glow cannot tell yet whether it has your consent. …", and taking it back works | The same, and the browser |
| **F5** | "Still" by what was held before, in 17 of 20 pairs of place and refusal; sheets stay | Only after a reading; a sheet closes by itself | `refused.test.ts` |
| **F7, M2** | One press more after a lost answer, or after the page had closed, for each thing that is saved | The next press saves | The same |
| **M3** | "Something here was changed …" | Saved by the first press, beside the other phone's change | The same |
| **M4** | Held, and no test said so | A test for each consent | The same |
| **F6** | "Not stated" goes out by the second press; "looking for" goes out untouched | Nothing goes out until the person chooses | `offered.test.ts` |
| **F8** | An older number counts as today's | "Glow cannot tell right now …"; that none is left still stands | The same |
| **M6** | One refusal for all | Own words alone are saved; the switch alone has each field's own line | The same |
| **F11, F12** | A line that promises nothing; two rows; 500 characters | None; one row; 80, and "…" | The same |

**F13 to F16** and the review's point on the journey have no case of their own. The second birth time is always another one. The browser now reads each set and both ages by the server's own answers after a new sign-in, compares the moment of the next change with the server's, saves own words with no change left, and really loses the answer that takes the onboarding consent back. The comment on the pause says less. The scan's list is longer.

### The walks

**What the measure looks for now, beside the rest:** each "show me" set and each of the two ages by itself, also in what a page names; `hidden`, an answer that went out with the switch on where the page had said "Off"; `only`, the only photo gone without its sheet; and `newer`, a newer consent taken back unnamed. The second phone now changes both ages, retires a choice that is held, agrees to a new text, and adds, passes or removes a second photo. In a third of the presses on these pages it acts right before the button, with the reading of that on its way. The gap that D8 states is counted by its name (`gap`), and is no fault.

The same seeds, which nobody had used, on both, with the final measure:

| Seeds | Kind | `211109f1` | The code head |
|---|---|---|---|
| 61000000 to 61002499 | A second phone, and Glow's lists | 50,829 presses: `untouched` 5, `over` 5, `hidden` 5, `only` 3, `newer` 2, `alike` 2, `who` 1 | 50,912: `alike` 1, `who` 1 |
| 62000000 to 62002499 | The same | 51,056: `over` 8, `untouched` 6, `only` 3, `newer` 2, `hidden` 1 | 51,074: none |
| 63000000 to 63002499 | One phone | 45,569: none | 45,539: none |
| 64000000 to 64002499 | Somebody else signs in | 38,957: none | 38,959: none |

- **By finding, on `211109f1`:** F1 is `over` and `untouched` (for example 62000013, 61000622), CE4 is `hidden` (61000509), F2 `only` (61000012), F3 `newer` (61001596).
- **The two that are left** come at the same seeds on `211109f1`. `alike` (61000621) is the carried one at step 5. `who` (61000654) is the measure's: one reading asks for completion twice before the app takes either answer in, and the measure takes both for said.
- **On the way** 12,000 walks of the second kind and 5,600 of the others, on other seeds, met F6 twice before Part 5, the carried `alike` once, and in sign-up `again` once (somebody else signs in, 45200456), which comes on `211109f1` too.
- **False alarms mended:** `tells` on the page of a private field; `left` for what the app had held just so meanwhile (4601737); `alike` where the switch or the words are another. **The seed 320000295 has another cause than the prompt gives:** the private page got its reason back while a later page of sign-up stood open. It is counted as `reason` now.
- **The manager's sweep,** 22,869 presses: its 24 kinds of fault on `211109f1`, with the trial's own counts, and none on the code head.
- **Every order of five events at step 5:** 45,657, 55,078 and 47,578. None of the nine faults.

### What this session decided by itself

1. **"Those ages do not fit."** names what Glow holds wherever one of the two is Glow's, also where no other phone changed it: the app cannot tell the two apart.
2. **A photo's removal, after an answer that cannot be read,** says "still here" once a reading shows it. The app cannot tell that answer from `idempotency_conflict`. Without a reading its line is the old one.
3. **The pause's sheet** closes too where the profile no longer shows for another reason. What was said on a sheet goes with it.
4. **F7 goes for both consents and the pause as well,** by D5's general sentence. Each was one press too many.
5. **F4 counts the text too:** where only that could not be read again, the page cannot tell either. It goes for a consent to the present text; the page of an older one is as it was.
6. **With no answer left of what was chosen,** "A choice of yours is no longer offered. Choose again." is said at each press until the person chooses.
7. **A finer answer goes with its main one** that has left the list, since the page has no place for it and the server refuses it. That page also has the standing line of the other three fields.
8. **The switch alone** is refused with nothing to show for whoever has answered before too, and in both directions, as D12's sentence has it.
9. **Under the private consent's sheet** both lines can stand: that none is left for one field, and that Glow cannot tell for the other.
10. **The page "That did not load."** keeps the focus at its title, which says the same. After "…" comes no full stop.

### Earlier tests changed

**On the prompt's list, as it says:** `press.test.ts`, one; `fields.test.ts`, four; `own.test.ts`, the pause and the resume that Glow cannot do now; `said.test.ts`, `missing.test.ts` and `past.test.ts`; `journey/browser.spec.ts`, `goes-together`; the walks and their helpers.

**Not on it, by the longer list alone:** `journey/scan.test.ts` has one kind more in its made-up ledger and in the line that says the counts; `journey/browser.spec.ts`, one kind more in its last case, and 37 states in place of 34. The case on own words with no change left saves some now.

### New lines for the brand

- Under each consent's sheet: "You agreed to a newer text after this opened. To take that back, press Take back consent again."
- At orientation: "There is nothing to show yet. Choose an answer, or write your own words." At relationship status: "There is nothing to show yet. Choose an answer first."
- Before the save of own words alone: "You can save your own words without an answer. If you choose one later, that counts as a change."
- **Old lines in a new place:** "Glow cannot tell yet whether it has your consent. …" with "Check again", on both consents' pages; "Glow no longer offers the answer you gave. Choose again." on the page of what they are looking for; "Those ages do not fit. …", followed by what Glow holds.
- **Gone:** "No answer is chosen yet. Choose one, and your own words and the switch go with it."

### What the sections above say, and no longer holds

| Above | What holds |
|---|---|
| "Consent, catalog", "Limits" and the like under "Reads", and "Each reads what it shows before it shows it" | The sheet of the private consent on that consent's own page goes by the number of changes as it was last read, and not anew |
| "The arrow and Android's own button lead to the page that opened it" | Also from the two private questions that lost their reason: to the page that comes once |
| "Somebody whose first photo never arrived still opens at step 7 (D11)" | At their own page |
| "No answer is chosen yet. …"; "The line about own words" | Own words alone are saved at orientation, with a line of their own before |
| "A limit that is met only by a refusal" | Where the number could not be read, the page says so, and an older one no longer counts |
| "A choice that is shown against the member's switch … What stands" | CE4 was missed there. It is mended |
| "34 states of these pages" | 37. The page of the distance is not among them, since no launch setting shows it |

### Reversals

57 of the session's own, each in a copy with the tests named by file: 54 fail. **The three that do not** took away one of two halves:
- the look at the private consent as the button is pressed: the look in the save's own turn says the same, and with both gone two tests fail;
- the answer written into a save of own words alone: CE4's look stops the same case first;
- own words that count as typed at relationship status: `chosenField` has none there. That guard was superfluous and is gone.

The rest, with the number of failing tests: a form kept as the pages close, 1; words sent with relationship status, 1; a set that is ended, 8, and one left alone, 10, as at the press; the oldest age, 20, the youngest, 10; the three not looked at in the turn, 13; the photos, 5; the private consent in the turn, 2; each tick's last look, 1 and 1; "You have agreed to this." after a failed reading, 1; "still" without a reading, 8, 4, 4 and 4; each sheet that stays, 1, 2, 1 and 1; a lost command by either way of closing, 9 and 6; "Not answered" for an answer that has left the list, 3; an older number, 1 and 1. For the look in the turn:

```text
✖ CE4, orientation, {"orientation":["bisexual"]}, and {"shown":true} on another phone: what is another by the time that the save goes out is named, …
  +   'own', null
  -   'field_orientation', 'Something here was changed while this page was open. … Glow holds this now: Label of queer, shown on your profile.'
```

### Every check

| Check | Result |
|---|---|
| The trusted classifier of `main`, extracted, `python3 -I`, full SHAs, `--merge-base` | `"full": true` |
| The diff since the prompt's commit | 29 files with this record's 30th, all owned |
| `npm ci --ignore-scripts`; types; lint | Clean |
| Unit tests | 1,918, up from 1,758; none fails or is skipped |
| `journey/scan.test.ts`; `check:expo` | 5; up to date |
| Both exports in `server` mode; `test:journey:bundles` | Exported; 3 |
| `test:rendered`, locally, another browser revision than the pinned one | 116 of 116 |
| The journey without a browser; in one, the same revision, both on the code of `f13e772c` | 33 of 33; 21 of 21 in 4.4 minutes; both scans and that of the server's log clean |

### The run of record

[Run 52765793184](https://github.com/amthorn78/glow-dating-app/actions/runs/52765793184), attempt 1, on `25b84d8f369c8f1f8d4836604000c5303f551778`: **fourteen of fourteen jobs, "Application checks passed".**

| Job | Minutes | Job | Minutes |
|---|---|---|---|
| Change scope | 0:12 | Database proof checks (composed) | 6:45 |
| Mobile checks: 1,918 unit tests, 116 rendered | 9:32 | Database proof checks (ordering) | 7:12 |
| **App journey checks:** 5, 3, 33 and 21 | **8:30** | Database proof checks (discovery) | 7:20 |
| API checks | 2:18 | Database proof checks (chat) | 5:34 |
| API mobile smoke | 1:14 | Database proof checks (profile) | 6:07 |
| API artifact checks | 0:20 | Database proof checks (identity) | 2:54 |
| Stream proof checks | 1:20 | Foundation gate | 0:03 |

The journey job took 9:37 in AC2-C's run, of its 30 minutes.

**Earlier runs of this branch:** 52764051377, on `f8767de4`, fourteen of fourteen; 52761196380, on `f13e772c`, passed. Two failed by what their commits had left open: 52753306252, on `42e1f973`, in the walks of `npm test`, since the measure was mended before the code; and 52757568057, on `ce46d608`, in the browser's `goes-together`, which Part 6 changed. `bcbe885c`'s and `d02ba255`'s were cancelled by the push after them.

### Found, and not built

1. **At 320 points with text at 200% the line that names a newer choice fills the window, and the button under it is out of reach,** since that bar does not scroll. With the longest text of F12 the line is 1,034 points high in a window of 568. The sentence before the name alone takes about 600, so F12's 80 characters do not mend it. It is so on each page with that bar, and by the same sentence on `211109f1`, where it was not measured. At 100% it fits.
2. **The page of the distance** breaks its title inside a word at the same size. No launch setting shows that page.
3. **At step 7 of sign-up a photo that did not finish, and that has arrived after all and is the only one that shows, goes without a sheet,** where the app's reading of that is on its way as "Remove photo" is pressed. `removePhoto` has no such look, on `main` either.
4. **At step 5 of sign-up,** where another phone has done the step meanwhile, whoever opens the time help twice is led through step 6 once more. On `main` once is enough. Nothing is lost.
5. **The private consent's own page** does not read the number of changes that its sheet names.
6. **The member's own page** gives a photo that did not finish the general reason where it is the only thing missing, and its own one in a list (the review, F10).

### Limits and open questions

- **Git, `gh` and Docker ran with the session's own variables,** and not in the empty environment. No value was read or printed. The local database was a throwaway PostgreSQL from the pinned image, on loopback, with generated values. It is removed.
- **By the stand-in alone:** every case of the table above but F4 at the onboarding consent and F11's line, which the browser walks too. Another phone's change around a press was not tried on the real server.
- **Not tried:** a phone; a screen reader, so F15's roles and focus are read in the code and seen in the browser's cases, but for the page that could not load; a real network.
- **Open:** whether the first point above holds up the merge. It touches AC2-B's check 8, which check 8 of AC2-C takes over.

## Manager verification of C1 (30 December 2026)

App Manager 20 read C1's difference, `216e3086` to `25b84d8f`: every file outside tests and Markdown, the changed earlier tests, the stand-in, the walks and their measures, the journey's changes, the app's README and the section above. Only owned paths changed, and nothing but this record came after the code head. The branch is merged into the manager branch. **C1 does what its prompt asks. One fault against check 8 is left, which was there before (Found, 1), and it holds up the merge.**

**The way by which each fault is met below is a person's:** by the page's own button, after the page has read what it shows (PF02-R54).

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 1,918, none fails |
| The run of record, 52765793184, from its own jobs | First attempt, fourteen of fourteen. 52767576270, on the record's commit, passed |
| **29 small cases of the manager's own,** on M1, M3, M7, F5 to F10 and own words alone | Each as the prompt has it |
| **Each save of these pages, with a change of another phone and a reading at each distance around the press:** the sweep of C1's trial, 22,869 presses, CE4's switch among them | None of its 24 kinds of fault. On `211109f1` the same sweep finds all 24 |
| **The same, and then the button once more, until it is done:** 13,068 | Nobody is stuck. One press more at most, but where the person has to choose |
| **Steps 1 to 6 of sign-up,** by pairs of presses, against the code before C1: 4,095 pairs | No difference (CE2: step 4 swept again) |
| **Every order of five events at step 5** | 45,657, 55,078 and 47,578, as the session has them. None of the nine faults |
| **Random walks on seeds that nobody had used,** with C1's measure. One phone: 710000000 to 710000952, 715000000 to 715002573. A second phone, and Glow's lists: 720000000 to 720000650, 725000000 to 725001876, 730000000 to 730000677, 735000000 to 735001935. Somebody else signs in: 740000000 to 740001015, 745000000 to 745002777 | `stuck` at 725000799 and at 735001851, which is the measure's, below. Nothing else |
| **52 reversals of the manager's own** | 45 fail a test in `src/member/`. The seven others are below |
| **The bar under these pages, in a browser** (the web build on the stand-in, text at 200%) | Found, 1, is so, below |

**`stuck`, twice, is a false alarm.** No change is left for relationship status, no answer stands there, and the switch is on. The page then has the day of the next change in the answer's place, and nothing to choose. The walk presses "Save" twelve times all the same, and meets "There is nothing to show yet. Choose an answer first." each time. A person turns the switch back, or goes back. The line asks for something that the page offers only from that day on; the day stands above it.

**The seed 320000295** is as the session says, and not as the prompt says. The manager had not read the whole of its trail (AM20-04).

**Found, 1: the bar, measured.** What was said of the last press stands above the button, in a bar that does not scroll. Only the pages that hang from the member's own have it; in sign-up that line scrolls with the page.

| Window, text at 200% | The line that names a newer choice |
|---|---|
| 320 by 568 | With a short text already 684 points high. It covers the page and the arrow back, and the button begins at 709, below the window |
| 375 by 667, 390 by 844 | With a short text it fits. With a long one the button is below the window |
| Any of these at 100% | It fits |

**The switch cannot be turned off with nothing to show** ("What this session decided by itself", 8). That follows D12's words, and the prompt's. Whoever shows an answer, takes it back and turns the switch off afterwards is refused. The switch stays on at Glow, and an answer given later shows at once. The page says "On" by then. The manager proposes that turning it off is always saved.

**The seven reversals that no test catches:**
- **two that deserve a test:** the page of a "show me" set that may no longer be narrowed, where the save puts it at everyone with nothing touched (`onlyEveryone`, among what counts as touched); and a consent's page that cannot tell by doubt alone (`cannotTell`);
- a lost pause, which is over once a reading shows it held;
- the line about own words alone, where the answer is asked for anew;
- three that another rule covers: the point at relationship status for own words, which it does not have; a field left out of what the page compares with itself; and the answer in a save of own words alone, which the session names too.

**Not tried by the manager:** the journey on the real server, beyond CI's jobs; a phone, and with it an open keyboard over that bar; a screen reader; the pictures. Of the section above it did not check again: the counts of the first table and of the walks on `211109f1`, and the session's own 57 reversals.

**Next:** DM-145, on the session's decisions and on a small correction, C2: the bar, the switch, the number of changes on the private consent's own page (Found, 5), a line for a photo that did not finish (Found, 6), the two tests, and `stuck`. Then one full exact-head review of C1 and C2 together, by somebody new. Found 2 to 4 are carried. **DM-145 is answered** ([the report](../../continuity/dev-manager/reviews/2026-12-30-dm-145-ac2-c-c1-and-c2.md)): C1 holds; the bar gets another form than the manager's, since that hid what Glow holds now (AM20-06); and Found 2, the distance's title, goes into C2.

## C2 (30 December 2026)

One session of Nathan's corrected the bar, the switch and the small points that DM-145 left, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/3575b2a8b5eda4c0fb644c1578c09ab1f99cf760/docs/ephemeral/2026-12-30-ac2-c-c2-prompt.md), revision 1, at `3575b2a8b5eda4c0fb644c1578c09ab1f99cf760`. Every point is built. Development and test only, on made-up people: no deployment, live provider, HDE call or stored credential.

- **Branch and code head:** `claude/loving-edison-gdxkw9`, `6402ee27b737c07d723581a7d6d967be7a003961`: `ec274727` Part 1, `a8d769b2` Part 2, `3a335b03` Part 3, `6402ee27` Part 4. The start gate passed; the checkout was shallow and was made whole first.
- **Where it ran, names only.** A cloud environment in which neither check printed a name. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`, and the proxy's and the CA's. No value was read. Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The size:** 25 lines more and 17 fewer in `src/` outside tests and what serves them; the walks, 8 and 4.

### Each case, before and now

| | On `25b84d8f` | Now | In |
|---|---|---|---|
| **The rule:** each button of such a bar lies wholly in the window | Found nothing before; with it, the two states below | None, in 40 states | `faults`, `browser.spec.ts` |
| 320 points, 200%: **the longest line** (all eight choices of what people look for) | The button from 1,409 to 1,477 of 568; the line's end out of reach | In the window; the end can be scrolled to | The same |
| 320 points, 200%: **the emptied box,** with no press | The button from 559 to 627 of 568 | In the window | The same |
| 390 by 844, 200%, a short text: what Glow holds is in view, nothing scrolled | So | So. With the line held to two fifths of the window it fails | The same |
| **`stuck`** at 725000799, 735001851, 812100783; **`details`** at 812100697 | Each rings | None rings | `walks.ts` |
| **The switch turned off** with nothing to show, at both private fields, with 2, 1 and no change left | "There is nothing to show yet. …", at each press | Saved by the first press; the switch alone goes out; the number stays | `offered.test.ts` |
| The same, beside an answer that has left the list; with a new text of the private consent | An answer is asked for; its page comes first | As it was. After the new text the switch is saved | The same |
| **The private consent's sheet,** on its own page, after another phone's last change | Nothing said | The line with the day. Unread, the page opens and says that Glow cannot tell | The same |
| **A photo that did not finish,** alone; a later one that was refused | "It needs an approved photo."; its own line | The new line, beside a pause too; its own line | `missing.test.ts` |
| **"Distance."** at 320 points, 200% | Two lines, broken inside the word | One, 257 wide in 272 | By hand, below |
| A set that may no longer be narrowed; a consent that cannot tell by doubt alone | So, with no test | A test each | `meanwhile.test.ts` |

**On the real server,** once: the switch turned off alone is taken, with two changes left and with one, and neither number moves. **A sweep of that save** on the stand-in, against eight changes of another phone at 19 distances of the reading: 429 presses, nothing written over unsaid, nobody stuck.

### The bar, measured

In a browser, on the web build and the stand-in, with every size of text doubled, also of what comes later. "Arrow": with the page scrolled to its top. The last column is with room taken at the page's foot, as a keyboard takes it (216 points at 320, 336 at 390).

| Window; line | `25b84d8f`: button, arrow, page keeps | Now | What Glow holds, lines in view before and now | Now, with a keyboard's room |
|---|---|---|---|---|
| 320 by 568: short, long, longest, emptied box | Out, out, 0 | In, in, 142 | 2 of 5, 2 of 19, 2 of 33; none | In, in, 88 |
| 390 by 844: short | In, in, 205 | In, in, 211 | 5 of 5; 5 of 5 | In, in, 127 |
| 390 by 844: long; longest | Out, out, 0 | In, in, 211 | 15 of 15, 18 of 31; 8 of 15, 8 of 31 | In, in, 127 |
| 390 by 844: emptied box | In, in, 355 | In, in, 355 | | In, in, 127 |
| 568 by 320: all four | Out, out, 0 | In, in, 80 | 1 of 1, 4 of 7, 4 of 15; none | Not tried |

**At 100%,** by the same script: the boxes of the line, the button, the arrow and the bar in 52 states, thirteen of nine pages in four windows upright, on both. **51 are the same to the hundredth of a point. One is not:** the longest line at 320 by 568. Its bar was 473 points high, more than three quarters of the page, and is 426 now. The button and the arrow stand where they stood, and its last line has to be scrolled to. That is D17's measure; DM-145 had not tried that line.

**"Distance."** was looked at on the stand-in, with a second choice of distance in its catalog, in pictures and by its box, at 100% and at 200%.

### The walks

On the code head, with the mended measure, on seeds that nobody had used:

| Seeds | Kind | Presses | What rang |
|---|---|---|---|
| 910000000 to 910001999, 911000000 to 911001999 | A second phone, and Glow's lists | 81,295 | `alike` twice, 910000462 and 911001423 |
| 920000000 to 920000999 | One phone | 17,979 | None |
| 930000000 to 930000999 | Somebody else signs in | 15,731 | None |

**Both are the carried `alike`,** by their whole trails: at step 5 the other phone gives the very same details, and the page stops once for them, with a line that is true. Both ring on `25b84d8f` too.

**The mended measure still finds what it found:** on `211109f1`, seeds 61000000 to 61002499, all 23 rings of C1's measure, at the same seeds. `details` rings 41 times in 900 walks without the look at step 5, by either measure; `stuck` five times in 300 where nothing can be saved with no change left.

### What this session decided by itself

1. **What a person does about `stuck`:** the walk turns the switch back, and does not go back.
2. **The longest line** is the one of all eight choices, by the server's own list; the member's own answers can make the same one. Other sets that were ended on the page could add to it, but no launch setting has a set stand in the way.
3. **The journey puts the other phone's change into the server's answers,** with a refusal for the older version, as its other cases do.

None of these is seen by a member. **Earlier tests changed:** the number of states, 37 to 40, and `walks.ts`, both on the prompt's list. No other assertion.

**The new line for the brand,** on the member's own page, where a photo that did not finish is the only thing missing: "It needs an approved photo, and your last one did not finish."

### What the sections above say, and no longer holds

| Above | What holds |
|---|---|
| C1, "decided by itself", 8, and M6: the switch alone is refused in both directions | Only turned on |
| C1: the sheet on the private consent's own page goes by the number as last read; "The pages": that page reads consent and catalog | It reads the number too |
| C1, Found 1, 2, 5 and 6 | Built. 3 and 4 are carried |
| The other titles are the brand's size, "Distance." among them | "Distance." has the next one |

### Reversals

Each in a copy; the browser's with the member's own cases, each copy with its own server and database.

| Taken away | What fails |
|---|---|
| The bar's height | Both states at 320 points: "out of the window, from 559 to 627 of 568: save-consent", "from 1409 to 1477 of 568: save"; the line's end |
| `flexShrink` on `below`; the same on what is in it | Four states each: "from 551 to 619", "from 701 to 769", "from 551 to 603 of 568: save" |
| What was said, outside the part that scrolls; the emptied box, outside it | Three states, "from 551 to 619 of 568: save-consent"; one, "from 689 to 757 of 568: save-consent" |
| The line held to two fifths of the window | The state at 390 points alone: "what Glow holds", expected true, received false |
| The switch turned off, refused as before; turned on, not refused | 1 test; 3 tests |
| `limits` on that page; the fields beside it | 1; 1 |
| The photo's line; its place behind a later refusal | 1; 2 |
| `onlyEveryone` as touched; the doubt in `cannotTell` | 1, `'man'` for `'all'`; 1, `false` for `true` |
| Each of the two mended alarms | The four seeds ring, as in the first table |

### Every check, and the run of record

The trusted classifier of `main`: `"full": true`. The diff since the prompt's commit: 14 files with this record's 15th, all owned. `npm ci --ignore-scripts`, types and lint: clean. Unit tests: 1,926, up from 1,918, none fails or is skipped. `scan.test.ts` 5; `check:expo` up to date; both exports in `server` mode, bundles 3. With another browser revision than the pinned one: the journey 33 of 33 and 21 of 21, its scans clean; `test:rendered` 116 of 116.

[Run 52792586994](https://github.com/amthorn78/glow-dating-app/actions/runs/52792586994), attempt 1, on `6402ee27b737c07d723581a7d6d967be7a003961`: **fourteen of fourteen jobs, "Application checks passed".** Mobile checks 10:47 (1,926 unit tests, 116 rendered). **App journey checks 8:22** of its 30 minutes (5, 3, 33 and 21), after 8:30 in C1's run and 9:37 in AC2-C's. The runs of `ec274727` and `3a335b03` were cancelled by the pushes after them.

### Limits and open questions

- **The environment:** the install, the last full check, the exports, the servers, the journeys and the pushes ran in an environment that began empty. `gh`, Docker, some reading Git commands, and the types, lint, tests, walks and measuring scripts on the way ran in the session's own shell. No value was read or printed. The local databases were throwaways from the pinned image, on loopback, with generated values. They are removed.
- **Four of the browser's reversals ran twice.** The first time their pages came from another copy, by a cache that the copies shared. The results above are of the second time, with a cache for each and the bundle looked at.
- **Not tried:** a phone, so the keyboard is imitated, and that a press goes through with one open is read in the code; a screen reader; the switch turned off with no change left, on the real server.
- **Found, and not built:** a photo that another phone is sending at that moment is one that did not finish, by the server's word for it. The new line then says so until it has arrived, as the list's row did already.
- **For P09.2's list, as DM-145 has it:** at 320 points and on its side, what Glow holds is below the cut as the line comes; so is part of a long text at 390.

## Manager verification of C2 (30 December 2026)

App Manager 20 read C2's difference, `3575b2a8` to `6402ee27`, whole: 14 files, all owned, and nothing but this record after the code head. The branch is merged into the manager branch. **Every point of the prompt is built, and the fault against check 8 is gone. The manager found nothing that has to be mended before the review.**

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 1,926, none fails |
| The run of record, 52792586994, from its own jobs | First attempt, fourteen of fourteen. 52796851200, on the record's commit, passed: two jobs ran and twelve were skipped |
| **The manager's sweep, with one save more** (CF9's fourth term): each save of these pages, with a change of another phone and a reading at each distance around the press | 26,334 presses, none of its 24 kinds of fault. On `211109f1` the same sweep, without that save, finds all 24 |
| **That save alone, finer:** the switch turned off with nothing to show, at both private fields, with a change left and with none, and beside own words | 7,425 presses: saved, or what the other phone has changed is named first, or the consent's new text comes first. On `25b84d8f` it is refused, or an earlier line stands there |
| **The bar in a browser,** by a script of the manager's own, on the web build and the unit tests' stand-in, text at 100% and at 200%: a short line, a long one and the emptied box, at 320 by 568, 375 by 667, 390 by 844, 430 by 932, 568 by 320 and 844 by 390 | The button and the arrow are within reach in each. The page keeps 80 points at the least, at 568 by 320. A short line at 390 and at 430 points is in view whole at 200% |
| **Random walks on seeds that nobody had used.** One phone: 1010000000 to 1010002399. A second phone, and Glow's lists: 1020000000 to 1020001711, 1030000000 to 1030001659. Somebody else signs in: 1040000000 to 1040002540 | `over` once, at 1020000876, which is the measure's, below. Nothing else |
| **Eight reversals of the manager's own,** other than the session's | Five fail a test. The three others are below |

**`over` at 1020000876 is a false alarm,** by its whole trail. The page had named the newer choice, "… Label of romantic-relationship, Label of long-term.", and the next press wrote over it, as D5 has it. The measure looks for the two labels in the other order (`nameIt` and `tells` in `walks.ts`). With the order left aside it does not ring. The entry is carried.

**The one state that moves at 100%** (the line with all eight choices at 320 by 568) follows D17: the bar takes at most three quarters of the page, and what is above the button scrolls. The prompt had said that nothing moves at 100%, which DM-145 had found in twelve cases, and not in this one (AM20-07). The button and the arrow stay where they were.

**A photo that is still going up from this phone** gives no untrue line: until it has arrived the arrow back does nothing, so nobody sees their own page. From another phone it is as the session says: "your last one did not finish", until it has arrived. The server has one word for both. It is carried.

**The three reversals that no test catches,** none with a fault behind it: the switch turned off and on again where it is on at Glow; own words that are cleared as the switch is turned on; and the catalog among what the private consent's page reads. And one thing for the review: the browser's new rule finds the bar by its `testID`. Without that name it would look at nothing, and no state would say so.

**Not tried by the manager:** the journey on the real server, beyond CI's jobs; an open keyboard; a phone; a screen reader. Not checked again: the session's 52 states at 100%, its own reversals and its walks.

**Next:** one full exact-head review of C1 and C2 together, by somebody new (CF9).

## Exact-head review of C1 and C2 (30 December 2026)

One new session of Nathan's read `6402ee27` against `211109f1`, by its prompt, `docs/ephemeral/2026-12-30-ac2-c-corrections-review-prompt.md`, revision 1, at `b7e0b93fcfa8d3cff2417f00d051c845f2e1bd89`. **Its verdict: changes requested. One finding blocks (R1), and three small ones are to be fixed with it (R2 to R4).** M1 to M8, F1 to F16, CE4 on the pages of the fields and C2's points are closed, but for F5 where the reading before a save fails (R2).

**What it ran:** the start gate and the classification as expected; 1,926 unit tests, types and lint; the scan's five; both exports and the three checks on the bundles; both journeys on a throwaway PostgreSQL, 33 of 33 and 21 of 21, scans clean; the rendered suite, 116 of 116; 148,313 orders at step 5, no fault; 8,000 random walks, which met the carried `alike` twice; a sweep of its own over every page that saves, 68,576 presses, and 54,544 with the first answer lost, refused or unreadable; 37 reversals, of which 36 fail a test; and R1 on the real server, with two browser sessions of one made-up member.

**The manager met R1 to R4 and P1 on a copy of the code head, each by the page's own presses.**

| Finding | What it is | What the manager met |
|---|---|---|
| **R1, blocking.** The page says that an answer does not show, and it shows | **The two private questions:** the page always says "Your answers do not show on your profile.", and the save sends the answer alone, with the switch as Glow holds it. **Step 3's gender:** its line follows the switch, but the look before the save (`#each` in `member.ts`) compares only the answer | **So.** The first with no race at all, where own words alone were saved elsewhere with the switch on. The second wherever the switch is turned on elsewhere and comes to be read as the press runs. It is CE4's fault on two pages that CE4 did not name. In what is on `main` no page can turn a switch on |
| **R2, should fix.** "still" without a reading | The profile could not be read, so a pause or a resume is refused before it goes out. "Your profile is still paused." stands there while Glow shows it (F5; D13) | **So,** both, after a new sign-in |
| **R3, should fix.** A newer onboarding consent is taken back unsaid | After a pause whose answer was lost, the sheet closes as "Take back consent" is pressed, before anything goes out. The look for a newer consent goes by that sheet | **So,** at each of 13 distances. Without that pause it is named at each |
| **R4, should fix.** A button that does nothing | "Check again" on the private consent's page, while only Glow's own work is left | **So,** four times |
| **P1, should fix, on `main` too.** The wrong picture | With a photo that did not finish here, and one of another phone's, "Try again" on the other one removes that one and sends the picture chosen here | **So,** also on `main`'s code at step 7. Nothing is lost by it: the photo that goes had never arrived |

**Nits:** N1, a set that may no longer be narrowed is written over by everyone where another phone's newer choice comes to be read as Glow allows it again, and the name of its test says more than that; N2, "Save consent" on a page that cannot tell leads on and sends nothing; N3 and N4, two comments that say more than the code does; N5, the browser's new rule needs the bar's name, as known; N6, two sentences of the app's README that hold once R1 and R2 are mended.

**What the sections above say, and does not hold:** "CE4 … It is mended" and "Only after a reading" in C1's table; and in both of the manager's verifications that nothing is left of what they were for, or to be mended. **The manager's sweeps had gone over the member's own pages alone,** and its comparison of steps 1 to 6 looked for what C1 had changed. R1's first half stood in those rows, in both versions (AM20-08).

**The manager's sweep now goes over the pages of sign-up and the page that comes once too.** On `6402ee27` it meets R1 on each page that has it. With a small correction on a copy it does not.

**Next:** DM-146, on the form of a third correction, C3. Then C3, its verification, and its delta review by somebody new. **DM-146 is answered** (`fc34674`): all five findings are real, and three of the forms change.

**One fault more, W1,** met as the manager built C3 on a copy, by a walk on new seeds (`who`, a second phone, 1730000172 and 1730000670). Where another phone has resumed the profile and its only photo was refused since, a press of "Resume" says *"Your profile is still paused. It needs an approved photo before you can resume."* Glow holds it as `incomplete`, and shows it by itself once a photo is approved. It stands on `211109f1`, on `25b84d8f` and on `6402ee27`, and not on `main`. Neither the manager's sweeps nor the two reviews had met it. It goes into C3 (DM-147, `b2c4fe1`, CH1).

## C3 (30 December 2026)

One session of Nathan's corrected R1 to R4, P1, N1 and W1, by its prompt, `docs/ephemeral/2026-12-30-ac2-c-c3-prompt.md`, revision 2, at `a61e8b0272afd987a8a49217f0742d6a2bb0b320`. Every point is built, N1 with one clause. Development and test only, on made-up people: no deployment, live provider, HDE call or stored credential.

- **Branch and code head:** `claude/fervent-bohr-ik08fk`, `59a11dc0b764e38d042dba616122429daf6111dd`: `e9142294` Part 1, `7a11c35b` Part 2, `5f539eff` Part 3, `caad202e` Part 4, `3344f4e1` Part 5, `59a11dc0` one comment. The start gate passed; the checkout was shallow and was made whole first.
- **Where it ran, names only.** A cloud environment in which neither check printed a name. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, and the proxy's and the CA's. No value was read. Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The size: 84 lines outside tests and Markdown,** 52 more and 32 fewer, most of them changed in place. That is over the 60, so its review is a full one (CG11, 1).

### Each case, before and now

40 new cases, by the pages' own buttons: 35 fail on `6402ee27`. The five others hold what has to stay as it was.

| | On `6402ee27` | Now | In |
|---|---|---|---|
| **R1, what goes out,** at step 3 and at the private questions: a switch turned on or off at 18 moments around the press, between two saves, and after a lost answer | Goes out, unsaid | Nothing goes out that the page had said otherwise of. "… Sexual orientation now shows on your profile.", and the next press saves | `switches.test.ts` |
| **CG2:** the consent's answer is lost, and the switch comes on | "Queer" goes out, and shows | The next press names it, also against a form that compares only from `#each` on | The same |
| **D5:** the very same answer from another phone, its switch on | Leads on | Leads on | The same |
| **CH5:** no hand-over | Goes out | Nothing, while a switch is on | The same |
| **R1, what the page says:** the first line and the row, in each combination | "Your answers do not show on your profile."; "Queer" | By the switches; "Queer. This shows on your profile." | The same; `browser.spec.ts` |
| **R2:** a pause and a resume that were never sent | "still", also where another phone has done the same | "still" only by a reading; else what holds, with no error | `stands.test.ts` |
| **R3:** a withdrawal refused by each of six codes, after a change of the profile, a pause or a consent whose answer was lost | The sheet closes, with no word of it | "That did not save. Your consent still stands. Try again."; its own lost answer still closes the sheet and asks | The same |
| **R4:** "Check again" while Glow still works | The page cannot tell | The first press shows what Glow holds | The same |
| **W1** | "Your profile is still paused. …" | "Your profile is not shown. It needs an approved photo, and your last one was not approved."; a paused one keeps its line | The same |
| **P1,** four states | The picture chosen here goes for another photo that did not finish | The app asks for one. Without a name it goes again, also beside another phone's | `forgets.test.ts` |
| **N1,** at two sets and 11 moments | Written over by everyone | Named first, by the app's own look and by the server's refusal; it stays | `meanwhile.test.ts` |

**A sweep of this session's own:** 12 saves of an answer or own words, ten changes of another phone, 23 moments, with nothing lost, an answer lost, and the reading after it lost too: 8,280 cases. An answer went out and showed, against what the page had said, 1,834 times on `6402ee27` and never now. Nobody is stuck.

### The walks

The mended measure finds R1 on `6402ee27` (`hidden`, 1800000791 and, on `211109f1`, 61001027). On `211109f1`, seeds 61000000 to 61002499, all that rang before rings at the same seeds. Where the app does not look at the consent in a save's own turn, `early` rings nine times in 1,400 walks, by either measure.

| Seeds, on the code head | Kind | Presses | What rang |
|---|---|---|---|
| The six of Parts 1 and 3 | A second phone, and Glow's lists | | None |
| 1860000000 to 1860002399 | The same | 49,610 | None |
| 1870000000 to 1870001199 | One phone | 21,514 | None |
| 1880000000 to 1880001199 | Somebody else signs in | 18,731 | None |
| 1743000471; 1750001261 | The two known ones | | `again`; `stuck` |

On the way, 6,000 walks on other seeds met the carried `alike` at step 5 (1810000150) and `again` (1830001033, somebody else signs in: after the time help and "Change the date" steps 6 and 7 stand there once more, saved). By their whole trails; both ring on `6402ee27` too.

### What this session decided by itself

1. **A switch counts for its page, and not for its own answer alone.** Where it has turned and any save is left to go out, the name or the other answer too, the page names it first. D12 says "a save"; the very same answer leads on where nothing is left to send.
2. **The sentence on the switch** also stands where the press only makes sure of a lost answer, and names a newer one.
3. **`early` goes on counting a refused command** as it goes for the first time, where the app itself held that the consent is not given. By the prompt's words alone, "only a command that changed something", the walks would no longer find an answer that is sent without its consent, since Glow refuses each. A repeat, and a refusal that the app could not foresee, count no more (1800001898).

**Earlier tests changed:** `toHaveLength(41)` on the way in, 42 now, and `walks.ts`, both on the prompt's list. No other assertion.

**New lines for the brand:** "Answer both, one or neither. Sexual orientation shows on your profile. Relationship status does not.", and the other way round; "Answer both, one or neither. Your answers show on your profile."; the row "Queer. This shows on your profile."; "Sexual orientation now shows on your profile." and "… no longer shows on your profile.", the same for relationship status and gender.

**What the sections above say, and no longer holds:** C1's "CE4 … It is mended", now so on every page; in C1's walks, `hidden` "where the page had said "Off"", now on each page that saves an answer; F5's "Only after a reading", now also where nothing was sent; the labels' order of 1020000876, no longer carried; 41 states on the way in, now 42.

### Reversals

Twenty, each in a copy, and each fails a test: the first line, 2; the row, 1; the hand-over left out, 7 and 17, taken after the press has made sure, 9, and compared only from `#each` on, 10; no look at the switch, 23; left out counted as anything, 1; the switch's sentence in its three places, 7, 16 and 1; `unread`, 2; the mark of this press's own answer, 4, never set, 8, kept from the press before, 4; "Check again", 1; `paused` in W1's line, 1; the photo's name, 1 and 1; N1's clause, 1. **In the browser, with the first line alone:** "that the answer shows is in view beside "Continue"", expected true, received false. **Each mended point of the walks,** put back on `6402ee27`: `hidden` is quiet at 1800000791; `newer` rings at 1710000942, `early` at 1700002909 and 1800001898, `over` at 1020000876.

```text
✖ R1, CG2: the consent's answer is lost, the switch comes on, and the next press names it: …     (compared only from #each on)
  +   'whom_to_meet',        -   'private_questions',
  +     'queer'              -     'not-stated'
```

### Every check, and the run of record

The trusted classifier of `main`: `"full": true`. The diff since the prompt's commit: 15 files with this record's 16th, all owned. `npm ci --ignore-scripts`, types and lint: clean. Unit tests: 1,967, up from 1,926, none fails or is skipped. `scan.test.ts` 5; `check:expo` up to date; both exports in `server` mode, bundles 3. With another browser revision than the pinned one: the journey 33 of 33 and 21 of 21, its scans clean, on `3344f4e1`; `test:rendered` 116 of 116.

[Run 52836297067](https://github.com/amthorn78/glow-dating-app/actions/runs/52836297067), attempt 1, on `59a11dc0b764e38d042dba616122429daf6111dd`: **fourteen of fourteen jobs, "Application checks passed".** Mobile checks 9:16 (1,967 unit tests, 116 rendered). **App journey checks 9:42** of its 30 minutes (5, 3, 33 and 21), after 8:22 in C2's run. Run 52833753713, on `3344f4e1`, passed too; the three before it were cancelled by the pushes after them.

### Found, and not built

1. **The first line of the private questions says "do not show" while the switches could not be read.** The consent is saved, and the fields' reading after it fails: the page says that it could not check, has no rows, and its first line falls back to "Your answers do not show on your profile.", also where a switch is on. Nothing can go out from there: the next press only reads, and the line is right again.
2. **The private consent's withdrawal, refused after the same one had lost its answer:** after `policy_unresolved`, `rate_limited`, `invalid_request` and `idempotency_conflict` the sheet says again that Glow cannot tell, and does not read, though a reading would tell. The line claims nothing untrue. "Check again" shows it (`pressWithdrawPrivate`).

### Limits and open questions

- **The environment:** Git, `gh`, Docker and the scripts that edited files ran in the session's own shell; installs, checks, exports, servers, journeys and walks in one that began empty. No value was read or printed. The local databases were throwaways from the pinned image, on loopback, with generated values. They are removed.
- **R1 was not walked with two real sessions of one member on the real server:** in the browser the other phone is a changed answer. Not tried: a phone, a screen reader.
- **Open:** whether the first find above is to be mended with this item. It needs a word on what the line says while Glow cannot be asked.

## Manager verification of C3 (30 December 2026)

App Manager 20 read C3's difference, `a61e8b02` to `59a11dc0`, whole: 15 files, all owned, and nothing but this record after the code head. The branch is merged into the manager branch. **R1 to R4, P1, N1 and W1 are closed. The session's first find is real, and is to be mended before the review.**

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 1,967, none fails |
| The run of record, 52836297067, from its own jobs | First attempt, fourteen of fourteen. 52838117747, on the record's commit, passed: two jobs ran and twelve were skipped |
| **The manager's sweep:** each page that saves, those of sign-up and the page that comes once among them, with a change of another phone and a reading at each distance around the press | 19,800 presses, and 19,008 after a lost answer with the reading after it lost too: nothing but one false alarm of the sweep's own. On `6402ee27` it meets R1 at step 3 and at the private questions first |
| **Every line of who sees the profile,** and that the consent stands, against each one and each ordered two of seven changes from elsewhere, with nothing lost, with the answer and the readings lost, and with a refusal | 9,900 presses, none untrue. On `6402ee27` 20 of 3,300 are, all W1's |
| **A refusal after an earlier loss,** only where the page offers the button (AM20-09) | 12 of 12 are told. On `6402ee27` none is |
| R2, R4, P1's four states, N1 | As the prompt has them. N1: written over 8 times on `6402ee27`, and never now |
| **Sign-up's steps, before and after:** 1,638 rows | 10 differ, each by orientation's switch alone |
| **Random walks on new seeds.** The six named ones. A second phone: 1910000000 to 1910001725, 1911000000 to 1911001758. One phone: 1912000000 to 1912002420. Somebody else signs in: 1913000000 to 1913002582 | 8,489 walks, 155,835 presses: none rings |
| **Five of the session's reversals,** again | They fail 17, 10, 4, 1 and 1 tests, as the session says |

**What the session decided by itself.** All three stand, by the manager's reading, and the first two go to the Dev Manager, since a person can notice them (DM-148). The first shows as this: with gender held as it is typed and only the name left to go out, a switch that another phone has turned on stops the page once, with "Gender now shows on your profile."; on `6402ee27` the name went out and nothing was said.

**The first find,** "do not show" while the switches are not read. It is the page of the private questions alone: its line stands above the page whether that is read or not, while step 3's stands in the page. On the member's own pages such lines are drawn only once the page is read. It also stands there as the page is first read. **The second find** can come after `policy_unresolved`, `provider_unavailable` and other faults of Glow's own. The server knows a repeat before it looks at a limit or a version (`idempotency.decide` in `services/api/glow_profiles/operations.py`), so the other codes cannot come there. Both are mended on a copy with three lines changed.

**One ring on the way,** `left`, a second phone, seed 1920000342, on `25b84d8f`, `6402ee27` and `59a11dc0`. It is the measure's, by its whole trail: while the catalog cannot be read the walk takes the gender that stands typed for no answer. All that was typed had been held at Glow meanwhile. Carried.

**Not tried by the manager:** the journey on the real server, beyond CI's jobs; the new state in a browser; a phone; a screen reader. Not checked again: the session's own sweep, and its other reversals.

**Next:** DM-148, on the two finds and what the session decided. Then C4, very small, its verification, and one full exact-head review of C3 and C4 together, by somebody new.

**DM-148 is answered** (`19dda53`): C3 holds, both finds go into C4, and what the session decided stands. **What this section says, and does not hold:** the unread line does not stand there "as the page is first read", since no page was met that opens so (1,511 openings). It has a second way instead, which the manager has met since, on `59a11dc0`: the first answer is saved, the second is refused by `stale_version` or `state_conflict`, and the reading after that fails. Then the page says that the answers do not show, beside an answer that shows and has just been saved (CJ2).

## C4 (30 December 2026)

One session of Nathan's corrected the two finds of C3 (DM-148, CJ2 and CJ3), by its prompt, `docs/ephemeral/2026-12-30-ac2-c-c4-prompt.md`, revision 2, at `3aaabf4eb8cd0d28247898e5499cfc859daa97af`. Both are built. Development and test only, on made-up people: no deployment, live provider, HDE call or stored credential.

- **Branch and code head:** `claude/dreamy-maxwell-mzrb9p`, `b72c4f86a640b5f198c2f5eb2cf44055026d6bd6`: `fce15e99` Part 1, `c9052f7c` Part 2, `b72c4f86` Part 3. The start gate passed; the checkout was shallow and was made whole first.
- **Where it ran, names only.** A cloud environment in which neither check printed a name. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, and the proxy's and the CA's. No value was read. Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The size: 5 lines more and 5 fewer outside tests and Markdown,** in `copy.ts`, `press.ts` and `own.ts`: three of code, and two comments beside them.

| Case, by the pages' own buttons | On `59a11dc0` | Now | In |
|---|---|---|---|
| **CJ2:** the consent is saved, and the reading after it fails; a switch on, or both off | "Answer both, one or neither. Your answers do not show on your profile." | "Answer both, one or neither." | `switches.test.ts` |
| **CJ2:** the first answer is saved, the second refused by `stale_version` or `state_conflict`, and the reading after that fails | The same, beside "Saved already: your consent and your sexual orientation." | "Answer both, one or neither." | The same |
| After the next reading, each of the four lines; the press that reads sends nothing | Right | Right | The same |
| Step 3 `lacks` what it shows while the switches are not read | Yes | Yes | The same |
| **CJ3:** a second withdrawal refused by each of the five codes; the first had not arrived | "Glow cannot tell yet whether that was saved. Try again." | "That did not save. Nothing was removed. Try again.", and the next press takes it back | `stands.test.ts` |
| The same; the first had taken effect | The same line | The sheet closes: "Your consent is taken back. Glow removed your two private answers." | The same |
| The same, and that reading fails too | The same line | The same line | The same |
| **At the first press,** where its own answer leaves the consent in doubt: `provider_unavailable`, or an unreadable one | The same line | Told, as above | The same |

Of the 20 new tests 14 fail on `59a11dc0`. The six others hold what stays: step 3's, and the five where the reading fails too.

**A sweep of this session's own.** The page's three saves, each with its answer lost, never arrived, or refused by eight codes, with readings that work or fail, in each state of the two switches: 8,876 looks at the first line. On `59a11dc0` 276 are untrue, all in CJ2's two ways, the refusal of the first answer among them; now none. Nobody is stuck. A second withdrawal refused by each of eight codes: 6 of 16 are told on `59a11dc0`, and now 16.

**The walks, on the code head,** on new seeds: a second phone, 2010000000 to 2010001799, 36,535 presses; one phone, 2020000000 to 2020000799, 14,495; somebody else signs in, 2030000000 to 2030000799, 12,517. **None rings.** The six known ones ring as before, on `59a11dc0` too. In 1,600 of these walks each of the two mended states came once: so they show that nothing else broke, and the cases and the sweep show the two points.

**What this session decided by itself:** nothing that a person would notice. Two comments follow the code; and the case at the first press is there because the prompt's rule, "after each answer that has read nothing", reaches it.

**Earlier tests changed:** none. **New line for the brand:** "Answer both, one or neither." (`OWN.shows_unread`), alone.

**What the sections above say, and no longer holds:** C3's "Found, and not built", 1 and 2, and its open question; in C3's table, "By the switches", which is now so only once they are read.

**Reversals,** each in a copy: the line while the switches are not read, 3 tests fail; the same line where there is no profile yet, 1 (C3's own); the reading after the second refusal, 11.

```text
+ 'Answer both, one or neither. Your answers do not show on your profile.'   - 'Answer both, one or neither.'                               (not read)
+ 'Answer both, one or neither.'   - 'Answer both, one or neither. Your answers do not show on your profile.'                               (no profile yet)
+ 'Glow cannot tell yet whether that was saved. Try again.'   - 'That did not save. Nothing was removed. Try again.'                        (second refusal)
```

**Every check.** The trusted classifier of `main`: `"full": true`. The diff since the prompt's commit: 6 files with this record's 7th, all owned. `npm ci --ignore-scripts`, types and lint: clean. Unit tests: 1,987, up from 1,967, none fails or is skipped. `check:expo`: up to date. `test:rendered`: 116 of 116, with another browser revision than the pinned one (1243, not 1234) and three workers. **The run of record,** [52852610935](https://github.com/amthorn78/glow-dating-app/actions/runs/52852610935), attempt 1, on the code head: **fourteen of fourteen jobs, "Application checks passed"** (1,987 unit tests, 116 rendered; the journey 33 and 21). Run 52852349270, on Part 1, was cancelled by the push after it.

**Found, and not built.** The first withdrawal takes effect and its answer is lost; another phone agrees again to the same text; then Glow refuses the second press. The sheet says "That did not save. Nothing was removed. Try again.", though the first press had removed the two answers. On `59a11dc0` it says so after `stale_version` and `state_conflict`. **With C4 also after the five codes,** where it said that Glow cannot tell. Under a newer text the sheet names that instead. The prompt's rule gives this line, so it is built so.

**Limits and open questions.** Not tried: the two states in a browser, two real sessions of one member on the real server, a phone, a screen reader. The journey ran in CI alone. Local Git, `gh` and the edits of files ran in the session's own shell; installs, checks, walks, fetches and pushes in one that began empty. **Open:** whether the find above is carried, or gets other words.

## Manager verification of C4 (30 December 2026)

App Manager 20 read C4's difference, `3aaabf4e` to `b72c4f86`, whole: 6 files, all owned, and nothing but this record after the code head. Its code is the three lines of the manager's trial, and two comments. The branch is merged into the manager branch. **Both points are closed. The session's open find is real, and needs no fault of Glow's: it is to be mended before the review.**

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 1,987, none fails |
| The run of record, 52852610935, from its own jobs | First attempt, fourteen of fourteen. 52854915444, on the record's commit, passed: two jobs ran and twelve were skipped |
| **CJ2:** the first line in each state, and its two ways | "Answer both, one or neither." while the fields are not read, and as before in each other state, somebody with no profile yet among them |
| **CJ3:** a second withdrawal refused by seven codes, after the first had taken effect or had not | 14 of 14 are told, and where the reading fails too the line is as before |
| **What the two consents' sheets claim, held against what has happened at Glow.** The first press's answer lost, or never arrived, or no press before; seven things that another phone does meanwhile, at six moments; the second press answered, lost, or refused by eight codes | 5,880 presses. **"Nothing was removed" is untrue in 816 of them,** and was in 432 on `59a11dc0`. No other line is untrue in any |

**The open find, and how somebody comes to it.** The first withdrawal takes effect, and its answer is lost. Another phone agrees again, to the same text. The second press goes out as the same command, and Glow, which knows it, answers with what it holds now (`idempotency.decide`). The sheet says "Nothing was removed.", though the two private answers were. So it also comes with no refusal at all, and it has been so since AC2-C's first version. C4 has added the refusals after which the sheet used to say that Glow cannot tell. D5 asks for that change to be named. With one condition more, by the consent's version, it is untrue in none of the 5,880 (DM-149).

**Walks,** on that copy with the one condition: a second phone, 2110000000 to 2110001896 and 2111000000 to 2111001914; somebody else signs in, 2112000000 to 2112002862: 122,657 presses. `again` rang once, at 2112000121, after "Change the date", as it does on `6402ee27`: a carried kind.

**Not tried by the manager:** the journey on the real server, beyond CI's jobs; the two states in a browser; a phone; a screen reader. Not done again on C4 alone: the sweep over each page that saves, which runs on the head that the review reads (CJ6).

**Next:** DM-149, on that line. Then C5, one line, its verification, and one full exact-head review of C3, C4 and C5 together, by somebody new.

**DM-149 is answered** (`83c41a7`): C4 holds, and the line gets another form. **What this section says, and does not hold:** "No other line is untrue in any", and that one condition mends it. The manager's sweep had two presses, a first loss that was always followed by lost readings or by none, and did not hold "Your answers are kept." for a claim. In random orders of two to seven events, 7,566 presses on `b72c4f86`, that line is untrue in 356 and "Nothing was removed." in 722. With the condition the second still came at a third press, and once the app had come back to the front in between (CK2).

**A third line, on `main` too,** from the Dev Manager's answer: the page of the two private questions says "Your last answer was not saved." of an answer that Glow holds, where its reply was lost and another phone has changed what the person is looking for meanwhile. The manager met it in 18 of 336 orders. All three go into C5, and are untrue in no order on the manager's copy.

**Corrected on 31 December 2026:** the random orders of this section, with 7,566 presses, came from a generator that ran in a circle of some 10,500 draws, so they were a few hundred orders again and again. Drawn anew, by the walks' own generator, 600 of 7,610 presses on `b72c4f86` say "Nothing was removed." untruly, and 367 "Your answers are kept." What they showed stands.

## C5 (31 December 2026)

One session of Nathan's corrected three lines (DM-149, CK2 to CK4, and the Dev Manager's answer), by its prompt, `docs/ephemeral/2026-12-30-ac2-c-c5-prompt.md`, revision 2, at `12ce3e195a4ada5b6519ad2cad0da8d31351efdd`. Both parts are built as the specification has them. Development and test only, on made-up people: no deployment, live provider, HDE call or stored credential.

- **Branch and code head:** `claude/focused-ritchie-tg4t12`, `b5b85ec16fa77eb3db88ca0d825b126258da8ef7`: `22e972ed` Part 1, `b5b85ec1` Part 2. The start gate passed; the checkout was shallow and was made whole first.
- **Where it ran, names only.** A cloud environment in which neither check printed a name. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, and the proxy's and the CA's. No value was read. Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The size: 7 lines more and 7 fewer outside tests and Markdown,** in `own.ts`, `press.ts` and `copy.ts`: five of code, and two comments beside them.

"Stands" is "That did not save. Your consent still stands. Try again.", "removed" the same with "Nothing was removed.", "cannot tell" is "Glow cannot tell yet whether that was saved. Try again.", and "kept" is "Glow could not check what it holds, so it saved nothing more. Your answers are kept. Try again."

| Case | On `b72c4f86` | Now | In |
|---|---|---|---|
| **Part 1,** on the page of a private field and on the consent's own. The first press took effect, its answer was lost, and the consent was given again to the same text; the second press is answered | Removed | Stands; the next press takes it back | `stands.test.ts` |
| The same; the app comes back to the front, and the second press is answered | Removed | Stands; the next press takes it back | The same |
| The same; the second press is refused by `stale_version` or `state_conflict` | Removed | Stands; the next press takes it back | The same |
| The same; it is refused by `policy_unresolved` or `provider_unavailable`, and the third is answered | Removed, twice | Stands, twice; the fourth takes it back | The same |
| The same; the app at the front, and the second press refused by each of eight codes, with every reading after it lost | Kept; after `provider_unavailable` cannot tell | Cannot tell | The same |
| No press before: another phone takes it back and gives it again as the press runs | Removed | Stands; the next press takes it back | The same |
| No press before: refused by each of the eight, with every reading after it lost; and the next press, where nothing goes out since the consent cannot be read | Kept; after `provider_unavailable` cannot tell | Cannot tell | The same |
| **Part 2,** the consent given before or in the same press: one answer, at each of the two questions, or the second of two, saved with its reply lost; then "looking for" changes elsewhere | "Your last answer was not saved. You are looking for this now: …" | The next page, with no line | `asks.test.ts` |

32 new tests: 24 fail on `b72c4f86`. **The eight others hold what stays:** a consent given again to a newer text is named, and one that is held as taken back closes the sheet (2); an answer that had not arrived (4), and one of two that is not saved (2), "Your last answer was not saved."

**A sweep of this session's own, with the same script on both heads.** Both consents' sheets: every pair of a first press (none, or five kinds) and a second one (13 outcomes, with none, one or all of the readings after it lost), with nothing or five things that another phone does, at seven moments; and 24,000 random orders of two to eight events, and then presses until the consent is taken back, with the app at the front, "Check again", and the sheet and its page opened anew. Part 2: each command of the press with each outcome, four changes of another phone at eleven moments, three outcomes of the next press; and 24,000 random orders of two to six events.

| | Presses | On `b72c4f86` | Now |
|---|---|---|---|
| "Nothing was removed.", where the answers had been | 132,854 | 9,345 | Said nowhere |
| "Your answers are kept.", on the private sheet, where they were not | The same | 3,960 | 0 |
| Each other line of the two sheets, by the last reading of that press; a sheet that stays with no word; nobody stuck | The same | 0 | 0 |
| "Your last answer was not saved.", where the app had read them held as asked | 163,337 | 1,938 | 22 |

**The 22 are no fault,** each by its whole trail: Glow had taken no answer of this phone's. Another phone had taken the consent back, and gave it again with the very same answers as the press was reading. The app had read the consent as taken back.

**The walks, on the code head,** on new seeds: a second phone, 3300000000 to 3300001599, 32,524 presses; one phone, 3400000000 to 3400000799, 14,565; somebody else signs in, 3500000000 to 3500000799, 12,454. **None rings.** The nine known ones ring as before, on `b72c4f86` too. How often these walks came to the mended states was not counted: they show that nothing else broke.

**What this session decided by itself:** nothing that a person would notice. Two comments follow the code, and the cases of a reading that fails go over all eight refusals.

**Earlier tests changed:** the eleven of the prompt's list, each as it says, in `fields.test.ts` (1), `refused.test.ts` (4, by one row) and `stands.test.ts` (6), with the titles that said the old line. No other. **The README:** no sentence became untrue. **For the brand:** on the sheet that takes the private consent back "Your consent still stands." stands where the brand's list has "Nothing was removed."

**What the sections above say, and no longer holds:** C4's two rows with "Nothing was removed.", its "Found, and not built" and its open question; in C1 to C4, wherever the private consent's sheet says "Nothing was removed." or that the answers are kept.

**Reversals,** each in a copy: "Nothing was removed." back, 25 tests fail; the other old line back after the reading that fails, 9, and where nothing goes out, 2; `before` back in Part 2, 6.

```text
+ 'That did not save. Nothing was removed. Try again.'   - 'That did not save. Your consent still stands. Try again.'
+ 'Glow could not check what it holds, so it saved nothing more. Your answers are kept. Try again.'   - 'Glow cannot tell yet whether that was saved. Try again.'   (both places)
+ said: 'Your last answer was not saved. You are looking for this now: Label of friendship.'   - said: null
```

**Every check.** The trusted classifier of `main`: `"full": true`. The diff since the prompt's commit: 7 files with this record's 8th, all owned. `npm ci --ignore-scripts`, types and lint: clean. Unit tests: 2,019, up from 1,987, none fails or is skipped. `check:expo`: up to date. `test:rendered`: 116 of 116, with another browser revision than the pinned one (1243, not 1234) and three workers. **The run of record,** [52869171098](https://github.com/amthorn78/glow-dating-app/actions/runs/52869171098), attempt 1, on the code head: **fourteen of fourteen jobs, "Application checks passed"** (2,019 unit tests, 116 rendered; the journey 33 and 21). Run 52868928063, on Part 1, was cancelled by the push after it.

**Found, and not built.** Each is on `main` too, in that version's words.

1. **"Your last answer was not saved." of one that was saved, and that another phone has undone since.** The answer is saved and its reply is lost; another phone gives another answer, or takes the consent back, and changes "looking for" too. The next press says the line, 746 times in the sweep on either head. The app cannot know better: by what is held, the answer is not there.
2. **The page goes with no word of an answer that is not saved,** where the press only reads. A save is refused by `stale_version`, and the readings after it fail; the page says so. Another phone changes "looking for". The button then reads what the page lacks (`pressOn`), and the next page opens with no line: 1,114 times, on either head.

**Limits and open questions.** "That did not save." goes before "Your consent still stands." also where a press of theirs had taken effect and another phone has undone it since: 5,116 times, 59 of them of that very press. That is as the specification has it; the second sentence is right each time. Not tried: the new lines in a browser, two real sessions of one member on the real server, a phone, a screen reader. The journey ran in CI alone. The edits of files, reads of Git and `gh` ran in the session's own shell; the start gate, installs, checks, sweeps, walks, commits and pushes in one that began empty. **Open:** whether the two finds are carried or mended.

## Manager verification of C5 (31 December 2026)

App Manager 20 read C5's difference, `12ce3e19` to `b5b85ec1`, whole: 7 files, all owned, and nothing but this record after the code head. Its code is the five lines of the manager's trial, and two comments. The branch is merged into the manager branch. **Part 1 holds. Part 2 is built as the prompt has it, and the prompt's form is too narrow:** one case is worse than before, and one is left.

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 2,019, none fails |
| The run of record, 52869171098, from its own jobs | First attempt, fourteen of fourteen. 52871729742, on the record's commit, passed: two jobs ran and twelve were skipped |
| The session's count of its tests, and its reversals | 24 of the 32 new ones fail on `b72c4f86`, beside the eleven that moved. Reversals: 25, 9 and 6 fail, as it says; the 2 were not tried again |
| **The two consents' sheets,** in random orders of two to seven events, three presses and more, the app back at the front | 22,312 presses, no line untrue. The same orders find 967 in 7,610 on `b72c4f86` |
| **Each page that saves,** those of sign-up and the page that comes once among them, with a change of another phone and a reading at each distance around the press | 19,800 presses; 8,316 after a lost answer; 19,008 after one with the reading after it lost too: nothing but the sweep's known false alarm. On `6402ee27` it meets R1 first |
| Each line of who sees the profile; a refused withdrawal after an earlier loss; CJ2's two ways; N1; P1 | 9,900 presses, none untrue; 12 of 12 told; right in each |
| Walks on new seeds | 9,596, 175,313 presses. Two rang, `alike` at 2610001314 (step 5) and `again` at 2612001721 (after the time help), and ring on `6402ee27` too: carried kinds |

**What Part 2 leaves,** each met in fixed orders. "The line" is "Your last answer was not saved. You are looking for this now: …".

| | On `b72c4f86` | On C5 |
|---|---|---|
| **1. The questions opened from the page that comes once, an answer that never arrived, and "Continue" again** | The line, rightly | **Nothing is said.** That page forgets what was typed as its reason goes, and C5 looks for it after that |
| **2. The answer saved, its reply lost, and the other private answer changed elsewhere too** | The line, untrue | The same |
| **3. "Read the new text" at step 4: the newer consent alone ticked, beside an answer long held** | The line, with no answer typed | The same |
| **4. A press that only reads,** the session's second find: also by "Try again", which stands there after each save whose readings failed | Nothing, and the answer is not saved | The same |
| **5. Saved, and undone elsewhere since,** the session's first find | The line, untrue | The same |

By the three ways into the page and four outcomes of a first press, 30 orders: 24 wrong on `b72c4f86`, 22 on C5. In random orders 155 wrong or missing lines in 8,939 presses, and 150 in 8,399.

**One rule closes all five on the manager's copy** (DM-150): the line goes by what stood typed as the button was pressed, held against what Glow holds after the press's last reading; and it says "is" for "was". 22 lines more and 15 fewer; all 2,019 unit tests pass as they are; none wrong in the 30 orders, nor in 52,454 presses of random ones. Three forms before it were wrong. One of those the walks alone caught, at 2630000241: an answer that Glow stops offering at that moment.

**A false alarm of the walks:** `details` at 2645001480, on every version since `6402ee27`. "Change the date" had named the other phone's details, and the measure does not count that place.

**Not tried by the manager:** the new lines in a browser, the rendered tests, the journey beyond CI's jobs, a phone, a screen reader.

**Next:** DM-150, on that rule. Then C6, small, its verification, and one full exact-head review of C3 to C6 together, by somebody new.

**DM-150 is answered** (`f28bcdb`): the rule is right, and the line keeps its word. Nathan was asked for "is", and answered *"Keep was not saved"* (31 December 2026). So case 5 stays, and is settled: of now the line is right, since Glow does not hold that answer. **What this section says, and does not hold:** "none wrong in the 30 orders". In two of them the line stood on "That did not load.", which shows none, and "Try again" wipes it there. With one reading more, of where the person is, it stands on the page that comes once. The manager tried that with "was", by four ways into the page: 22 lines more and 14 fewer, all in `press.ts`; all 2,019 unit tests as they are; none wrong in the 30 orders, nor in 75,867 presses of random ones, 58,525 different orders. Such a line on a page that shows none counts as missing there.

## C6 (31 December 2026)

One session of Nathan's corrected what the page says that takes the place of the two private questions (DM-150, CL2 to CL4), by its prompt, `docs/ephemeral/2026-12-31-ac2-c-c6-prompt.md`, revision 2, at `3b565a0087ab474c4f8fd29ac940d52e68aaea4c`. The rule is built as the specification has it. Development and test only, on made-up people: no deployment, live provider, HDE call or stored credential.

- **Branch and code head:** `claude/youthful-einstein-l991w4`, `e0f392b7cb9eac2e2e2d9323c3b57c4603393d41`: `a8c84131` the rule with its tests, `e0f392b7` tests alone. The start gate passed; the checkout was shallow and was made whole first.
- **Where it ran, names only.** A cloud environment in which neither check printed a name. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, and the proxy's and the CA's. No value was read. Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The size: 36 lines more and 22 fewer outside tests and Markdown,** all in `press.ts`: one function, `replaced`, called by the page's own button, by the same where it only reads, and by "Try again". No word changes, so there is nothing for the brand. **The README:** no sentence became untrue.

"The line" is "Your last answer was not saved. You are looking for this now: …". Each case by all three ways into the page and by both buttons, unless it says otherwise; "Try again" said nothing in any of them before.

| Case, then "Continue" | On `b72c4f86` | On C5, `b5b85ec1` | Now, by either button |
|---|---|---|---|
| **1.** The answer never arrived, nor a reading after it | The line | The line; from the page that comes once nothing | The line |
| **2.** Saved, its reply lost, and the other private answer changed elsewhere too | The line | The line | Nothing |
| **2,** a switch or the consent's text changed in its place | The line | Nothing | Nothing |
| **3.** The newer consent alone ticked at step 4, beside answers long held | The line | The line | Nothing |
| **4.** Refused by `stale_version` or `state_conflict`, the readings after it lost; and "Try again" beside "Glow could not bring this page up to date." | Nothing; from the page that comes once on "That did not load." | The same | The line, on the page that comes once |
| Two answers, one held and one that never arrived | The line | The line; from the page that comes once nothing | The line |
| **5.** Saved, and undone elsewhere since: another answer, or the consent taken back | The line | The line; with the consent taken back, from the page that comes once, nothing | The line, as settled |
| One answer chosen once more as it is held, so that it is not sent, and changed elsewhere, where the other phone gives the other one as it stands typed here | Nothing | Nothing | The line |
| The answer is held, and where the person is is not known: what the app reads to lead on brings another answer and another "looking for" (sign-up) | Nothing | Nothing | The line |

After a lost command their own page stands there and not the page that comes once, as before, since nothing tells whether the profile shows. **73 new tests, in `replaced.test.ts`: 32 fail on C5 and 36 on `b72c4f86`.** The 41 others hold what stays: row 2 by "Try again" and with a switch or the text, an answer that Glow stops offering as the press runs, "Skip this page", the app back at the front, the button of a page that has said that all is saved, a press of which Glow has taken all, "Glow cannot tell yet …", and the page that keeps its reason.

**The sweep of this session's own,** the same orders on each version, two to eight events, by the three ways and by somebody who has gone back, drawn with the generator of `walks.ts`: 29,887 different orders of 30,000. The line, its absence, its words and the page it stands on are held against what stood typed at the press and what Glow had last answered, by the stand-in's own state.

| 43,875 presses | `b72c4f86` | C5 | Now |
|---|---|---|---|
| No word, and an answer is not held | 1,109 | 1,404 | 0 |
| Called not saved, and held or never typed | 783 | 740 | 0 |
| Said where no screen shows it, since nothing says where the person is | 21 | 21 | 5, carried (DM-150) |

Event by event, now and C5 differ in 2,163 orders: in 2,158 at a press that found the reason gone, and in 5 where it came back during the one reading more (see "Found"). **The last two rows of the first table are not in the prompt.** An earlier turn of this sweep found the first of them, 9 times in 17,387 presses of the first build, and reading the code after it the second.

**The walks,** on `a8c84131`, whose code is the head's but for one test file: a second phone, 2,001 (3600000000, 3610000000, 3620000000, 3630000000 and 3640000000 on, and 2630000241), 41,063 presses; one phone, 550 (3700000000 and 3710000000 on), 10,026; somebody else signs in, 600 (3800000000 and 3810000000 on), 9,103. **None rings.**

**What this session decided by itself:** (1) an answer in whose place no change was left at the press does not count as typed, as everywhere in `way.ts`, since Glow's stands there. (2) Where a reply was lost and all that was sent is read as held, Glow has taken it: no line, as before. (3) A lost command is over once the page leads on with no line, also that of the consent alone. (4) "Its reason gone" stays "looking for something else than romance".

**Earlier tests changed:** none. **What the sections above say, and no longer holds:** in C5, "Found, and not built", 2, and the open question; in its verification, "What Part 2 leaves", rows 1 to 4.

**Reversals,** each in a copy, by five test files: C5's `left` over what is typed after the reading, 19 fail; `beside`, 2, and the walk 2630000241 rings (`other`); the outcome alone, 32; "Try again" without the rule, 16; the button that only reads, 7; without the reading of where the person is, 3; the last two rows of the table, 2 and 1.

```text
left, beside, "Try again", the button that only reads:   + null   - 'Your last answer was not saved. You are looking for this now: Label of friendship.'
the outcome alone:   + 'Your last answer was not saved. You are looking for this now: Label of friendship.'   - null
where the person is, left out:   + 'not_read', null   - 'ready', 'Your last answer was not saved. You are looking for this now: Label of friendship.'
```

**Every check.** The trusted classifier of `main`: `"full": true`. The diff since the prompt's commit: 2 files with this record's 3rd, all owned. `npm ci --ignore-scripts`, types and lint: clean. Unit tests: 2,092, up from 2,019, none fails or is skipped. `check:expo`: up to date. `test:rendered`: 116 of 116, with another browser revision than the pinned one (1243, not 1234) and three workers. **The run of record,** [52952415223](https://github.com/amthorn78/glow-dating-app/actions/runs/52952415223), attempt 1, on the code head: **fourteen of fourteen jobs, "Application checks passed"** (2,092 unit tests, 116 rendered; the journey 33 and 21). Run 52951996820, on `a8c84131`, was cancelled by the push after it.

**Found, and not built.** (1) **The reason goes and comes back within one press,** from the page that comes once: the page has closed by then, and their page opens with no word of an answer that is not saved. 2 times in 43,875 presses. (2) An answer that this very press had saved, and that another phone has changed since, while the other one was refused and is held all the same: the line, beside "Saved already: your sexual orientation." Once; and once "Glow cannot tell yet …", after a lost reply. (3) Glow stops offering every answer to both questions as a press runs: the next page says "A choice of yours is no longer offered. Choose again.", where nothing can be chosen. As on C5. (4) The README says of the page that comes once that it "stands again then"; after a lost command it is their own page. As before C6.

**Limits.** Not tried: the lines in a browser, a phone, a screen reader, two real sessions of one member on the real server. That "That did not load." shows no line is read off its code. The journey ran in CI alone. Edits of files, reads of Git and `gh` ran in the session's own shell; installs, checks, sweeps, walks, commits and pushes in one that began empty. **Open:** whether (1) is carried, as a line that is only missing.

## Manager verification of C6 (31 December 2026)

App Manager 20 read C6's difference, `3b565a00` to `e0f392b7`, whole: two files, both owned, and nothing but this record after the code head. The branch is merged into the manager branch. **Rows 1 to 4 of DM-150 are closed, row 5 stays as settled, and the line stands on a page that shows it.** The session's two cases more are right: the rule covers both, and neither manager's copy had them.

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 2,092, none fails |
| The run of record, 52952415223, from its own jobs | First attempt, fourteen of fourteen. 52954148686, on the record's commit, passed |
| The session's count of its tests, and four of its reversals | 36 fail on `b72c4f86` and 32 on C5, as it says. "Try again" without the rule 16, no reading of where the person is 3, no second look after leading on 1; C5's own form is the 32 |
| **The private page,** in random orders of two to eight events, by the three ways in and by somebody who has gone back, all readings failing or one alone | 46,231 presses, 36,282 orders, 35,574 of them different within their run: no line wrong or missing, and none on a page that shows none |
| DM-150's 30 fixed orders; the other answer, a switch or the consent's text changed too; "Saved." and what Glow has taken | As settled in each |
| **The two consents' sheets,** in random orders | 23,188 presses, no line untrue. The same orders find 1,010 in 7,772 on `b72c4f86` |
| **Each page that saves,** with a change of another phone and a reading at each distance around the press | 19,800 presses; 8,316 after a lost answer; 19,008 after one with the reading after it lost too: nothing but the sweep's known false alarm. On `6402ee27` it meets R1 first |
| Each line of who sees the profile; a refused withdrawal after an earlier loss; CJ2's two ways; N1; P1 | 9,900 presses, none untrue; 12 of 12 told; right in each |
| Walks on new seeds, and 2630000241 | 12,812, 235,210 presses. Three rang, `again` at 2663002011 (somebody else signs in, after "Change the date") and at 2661000453, `alike` at 2661002332 (a second phone), and ring on `6402ee27` too: carried kinds |

**The session's open question** is settled by DM-150 (CL5): its first find is a line that is only missing. The manager met it in one order: from the page that comes once nothing is said, and in sign-up the page stands there again with the answer typed. It is carried, with the second, the third and the fourth. **What the session decided by itself** stands: none of the four is more than the rule, or than what was so before.

**What the manager's own sweep had left out, and had not said:** an answer that stood typed just as the app held it counted as one that asks for nothing. The rule counts it (AM20-19).

**Not tried by the manager:** the lines in a browser, the rendered tests, the journey beyond CI's jobs, a phone, a screen reader.

**The manager's sweep that CG11 asks for is done on this head,** which is the one that the review reads. **Next:** [one full exact-head review of C3 to C6 together](https://github.com/amthorn78/glow-dating-app/blob/baa30bb23a054dabf5fa55bb25b666f35a30f6c3/docs/ephemeral/2026-12-31-ac2-c-last-review-prompt.md), by somebody who built none of C1 to C6; then the merge, on CG11's terms.

## Exact-head review of C3 to C6 (31 December 2026)

One new session of Nathan's read `6402ee27` to `e0f392b7`, by its prompt, `docs/ephemeral/2026-12-31-ac2-c-last-review-prompt.md`, revision 1, at `a35a7c60fb9ddb024a5fcebbdb785e9af7e65811`. **Its verdict: changes requested, for one small correction.** Nothing blocks. C3 to C6 each close what they were for: R1 to R4, P1, N1, W1, CJ2 both ways, CJ3, CK2's rows and a refusal whose reading fails, and DM-150's rows 1 to 4, each met on the older code first. No page's own statement of who sees an answer is broken in any of its sweeps. Two lines are to be mended (F1, F2).

**What it ran:** the start gate and the classification as expected; 2,092 unit tests, types, lint, the scan's five, `check:expo`, both exports and the bundles' three; the journey on a throwaway PostgreSQL, 33 of 33 and 21 of 21, scans clean; the rendered suite, 116 of 116, with another browser than the pinned one; two real sessions of one member; the new tests on the older code; 24 reversals, each of which fails a test; 17 probes of its own; 6,600 walks, 122,992 presses, in which `again` rang once, as on `6402ee27`. Its sweeps: every page that saves, 20,384 cases and 47,534 presses, nothing shown against the page and nothing written over, where `6402ee27` has R1 828 times; the private page's place, 15,852 presses; both consents' sheets, 6,191; pause and resume, 4,659; none wrong. Runs 52836297067, 52852610935, 52869171098, 52952415223 and 52957659852 each a first attempt, fourteen of fourteen. Not tried: a phone, a screen reader, the pinned browser. `glow-docs` was not attached to it.

**The manager met each finding on a copy of the code head, by the pages' own buttons.**

| Finding | What it is | What the manager met |
|---|---|---|
| **F1, should fix** | "Sexual orientation now shows / no longer shows on your profile.", which C3 brought to step 3 and to the private questions, stays once another phone has turned the switch back and the app has read it. The row beside it says otherwise, and the next press sends the answer | **So,** on both pages. On a field's page the same is said by "Glow holds this now: …, shown on your profile" |
| **F2, should fix** | "Your consent is taken back. Glow removed your two private answers." stays on the profile's page after that consent was given again elsewhere. Older than C3, and not on `main` | **So** |
| M1, on `main`, carry | "Try again" beside "Glow could not bring this page up to date." goes past an answer that no press has sent, without a word, where another phone has done that step | **So,** at the private questions and at step 6, on `main` too |
| M2, on `main`, carry | "Glow holds this now: …" stays after a later reading shows another value | **So,** at steps 3 to 6 on `main`, and on eight of AC2-C's own pages. It goes into C7 |
| M3, on `main`, carry | "Try again" can send the second of two pictures chosen here in place of the first, whose request took effect and whose answer was lost. Nothing is lost at Glow | **So,** on `main` too. It is carried; what a comment and the README say of it goes into C7 |

**Nits:** N1, "two private answers" is said also where there was one, or none; N2, "You are looking for this now: …" can go stale; N3, the comments on `over` and `SAVES`, and the README, leave out that a consent ticked alone is over without being held; N4, no test notices if the doubt is left out of `replaced`; N5, the walks do not hold a line's own words against the switch. N2 to N4 go into C7, N1 and N5 are carried.

**There is more of it than the review found.** The manager went through every line that a press can leave, and changed on another phone what it says. **38 more stand** after the app has read the change, on 19 pages: a choice "in the way" that has ended, "Glow no longer offers the answer you gave.", "No gender is chosen yet." beside a gender, "Your consent is not given yet." beside "You have agreed to this.", "It is … now." of a birth date that has changed again, "No photo is added yet." beside one. 17 of them are on `main` too, and six of the 38 no screen shows, since the line goes with its box. The next press goes by what Glow holds, and not by the line, so no answer is lost by one, and none goes out that the page's row and switch say otherwise of.

**What the sections above say, and does not hold:** C3's "Nothing goes out that the page had said otherwise of" (F1), and with it the README's "nothing shows that the page called hidden". And of the manager's own verifications of C3 to C6: each "no line untrue" holds for the moment at which a press ends, and for no later one. No sweep had held a line that stands against what the app reads afterwards (AM20-20).

**Next:** DM-151, on one rule for all of these lines, and a small C7. Then its verification, a delta re-review by somebody new, and the merge, on CG11's terms.

**DM-151 is answered** (`0fff144c`, CM1 to CM8): the rule is right, with three changes. What the press itself came to stays, also where its line goes on to say what Glow holds; what is wrong with something typed stays; and the short line stands above the button, at no field. **The manager's 44 were not all:** five more stand untrue, at steps 5 and 6, on `main` too, and the manager then met six more kinds that its table had not named, such as "Your birth date is missing." The one of the 44 that was said to be on no screen, and to outlast the rule, came of the manager's own trial, which pressed before the page had read what it shows; pressed after that, the rule ends it (AM20-21).

**Three points more, which the Dev Manager found.** The first two are in C7 and the third is carried. All three are on `main` too, and the manager met each by the page's own button, there and on `e0f392b7`. (a) Where the text of the private consent is a new one as the button is pressed, the line says "Glow can only show your profile with your consent.", which is the other consent's: the profile shows without this one, and this one has to be free. (b) At step 4 Glow can withdraw the choice of genders while "No gender is chosen yet." stands there. The page's own line, that it now saves Everyone, is hidden by that, and the next press saves Everyone over the genders that were held, with no word before it. (c) On the waiting page "Glow cannot be reached right now." stands on after the app has reached Glow again by itself.

**One fault more of the manager's,** which a walk on its copy met (2743001262, a second phone), and which stands since `211109f1`, though not on `main`: somebody ticks the box for a new text of a consent, takes that consent back instead, and the answer is lost. Once the app reads that it is taken back, the box still stands ticked, and "Save consent" gives it by that tick. The brief's D12 and AC2-C's check 8 say that it does not. So it goes into C7, with no further consultation (the workflow, step 6).

## C7 (31 December 2026)

One session of Nathan's built the rule on how long a line stands, and four small points beside it (DM-151, CM1 to CM5), by its prompt, `docs/ephemeral/2026-12-31-ac2-c-c7-prompt.md`, revision 2, at `fef86f1b17315332ea0f59690323dbf3e3c2b20f`. All five parts are built. Development and test only, on made-up people: no deployment, live provider, HDE call or stored credential.

- **Branch and code head:** `claude/gallant-sagan-mvtkq4`, `088b4c3d92403eec16ee0df7d03e6e2341d14770`: `d8deacf2` Part 1, `f839608b` Part 2, `c75b7b24` Part 3, `62234519` Part 4, `f983c0ae` Part 5, `088b4c3d` one test. The start gate passed; the checkout was shallow and was made whole first.
- **Where it ran, names only.** A cloud environment in which neither check printed a name. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`, and the proxy's and the CA's. No value was read. Python 3.14.11, Node 24.19.0, npm 11.9.0.
- **The size: 40 lines more and 19 fewer, 59, outside tests and Markdown,** comments among them. At most 60, so C7 stays a small one, by one line.

**How it is built.** `press` keeps with each line what Glow held then of what its page goes by (`goesBy`, `way.ts`); `follow` compares; `staysOf` (`copy.ts`) has the lines that stay. The short line has no number of its own, so that it takes no focus.

| Case: the line stands, another phone changes what it says, and the app reads that | On `e0f392b7` | Now |
|---|---|---|
| F1, both ways, at step 3 and for each of the two private questions | The line stands | The short line; the next press names what Glow holds |
| F2, from the private consent's page and from a field's | It stands | Nothing in its place |
| "Glow holds this now: …" at steps 2 to 6, each field's page, the name, the words, the four sets, the ages, the distance | It stands | The short line; the next press names the newer one |
| "You are looking for this now: …", in sign-up, on the page that comes once and on their own | It stands | "Your last answer was not saved.", or that Glow cannot tell yet, with "Saved already: …" where it was said |
| A choice in the way, for each of its reasons, at step 4 and on the pages of the sets | It stands | The short line; the next press saves |
| "Glow no longer offers the answer you gave."; the consent not given, its text a new one, its box emptied, on four pages; the ages that do not fit | It stands | The short line |
| What the page lacks, at steps 1 to 7 and on each page of their own that can say so; each line of the birth date and of the photos | It stands | The short line |
| "That did not save, because you have used your correction.", "Glow cannot tell yet …", "A choice of yours is no longer offered." and their like, each with "Glow holds this now: …" | It stands whole | The first part, in its words and its place |
| **Part 2.** A new text of the private consent as the button is pressed, on both pages | "… Glow can only show your profile with your consent." | "The consent text has changed. Read it, and tick the box if you agree." |
| **Part 3.** "No gender is chosen yet." stands, and Glow withdraws the choice | No word that everyone is saved | The page says it, and the next press does it |
| **Part 4.** A new text ticked, then the consent taken back, with the answer lost or taken back elsewhere at that moment | "Save consent" gives it by that tick | The box is open, and nothing is given |

**317 new tests, in `over`, `agreed`, `everyone` and `replaced.test.ts`.** 271 fail on `e0f392b7`. The 46 others hold what stays: each kind of line under "It stays", a change on another page, a first reading, an approved photo, the lines with `still`, the onboarding consent's words, step 4 as before, and the review's N4, whose test fails only without `member.doubts`. Each row of Part 1 runs twice, with the app back at the front and as the page's own reading ends.

**The sweep of this session's own,** 41 ways into the pages that save, three to nine events, drawn with the generator of `walks.ts`; after every event each statement of the line is held against what the app has read, by rules written apart from the code.

| 100,000 orders, 81,462 different, 160,000 presses, the same on both | `e0f392b7` | Code head |
|---|---|---|
| A line stood untrue | 4,392 | 3: "Nothing has changed yet.", where the details had gone to something else and back between two readings, which D5 calls no news |
| The same, where Glow had changed its own lists | 225 | 11, carried (DM-151) |
| A line that stays ended, one gone with nothing in its place, a field still marked, a choice written over that no standing line had named, somebody led past what did not save with no word of it | 0 | 0 |

**That the other side can ring** was tried on 24,000 orders with a reversal each: every line over, 628; nothing in its place, 1,294; at the field, 1,072; without `unsaid`, 2. It did not ring with Part 3 or Part 4 undone, so for those two the cases stand and the sweep says nothing; nor was the last of that row's five seen to ring. An earlier 100,000 on other seeds came out alike, with one alarm more, of the sweep itself: an area that had stood on the page before another one was typed, and stood there again, is no news.

**The walks,** on the code head: 5,005 with a second phone (4190000000 and 4200000000 on, and the five seeds of the prompt), 1,000 with one phone (4210000000 on), 1,000 where somebody else signs in (4220000000 on), 136,276 presses: **none rings.** On `f983c0ae`, whose code is the same, 7,000 more (4150000000, 4160000000, 4170000000 and 4180000000 on): two rang, and ring on `e0f392b7` with the same trail. `other` at 4150001072 is a false alarm: the press had ended with its line on the private page, and a reading after it took the page's reason. `again` at 4180000746 is of the carried kind.

**What this session decided by itself:**
1. **Step 4 and the pages of whom they see by gender, orientation or status go by what they are looking for too.** The prompt's list has not got it. A set by what people look for that is just their own answers stands in no save's way, so "Glow no longer offers a choice of who you see by what people look for. …" stayed untrue once their own answer came to be the same. Met by the page's own button. It costs a line less exact there.
2. **"Saved already: …" stays with a beginning that stays,** since only what is said of Glow goes. After the short line nothing stands.
3. **Lines in neither list.** Over: "Glow does not offer a choice of genders any more, …", "Glow needs your consent to this text before it can save an answer.", "Your birth details were saved while this page was open. …", "You agreed to a newer text after this opened. …" on its sheet, and "Your birth date is missing." at "Change the date". It stays: "Glow could not check your birth details just now. …".
4. **After a refused withdrawal the box is open as well,** since it opens as the press starts.

**Earlier tests changed:** none; one comment in `forgets.test.ts`. **For the brand,** two lines, each the beginning of one that it has: "Something here was changed while this page was open." and "The consent text has changed. Read it, and tick the box if you agree." **What the sections above say, and no longer holds:** in "Exact-head review of C3 to C6", F1, F2, M2, N2 to N4, the points (a) and (b), and the tick. **The README:** the closed form's line also gives way once the app has read otherwise; the rule stands beside `named`; and its two sentences are whole.

**Reversals,** each in a copy, by six test files. The five wrong forms: `still` alone, 189 fail; `named` alone, 185; every line, 57; nothing in its place, 236, and the walk 2712001572 rings (`unsaved`); all of `OWN.changed`, 236, and 2726000319 and 2726001966 ring (`shut`). Without `unsaid`, 16; a line that says both, over whole, 22; one on something typed, over, 10; at the field, 91; with a focus, 234. Left out of what a page goes by: what it saves, 180; the switches, 12; the onboarding consent, 6; the private one, 28; the date, 8; the details' own date, 1; the photos, 14; what they look for, 8. Parts 2 to 4: 6, 1, and 2 and 3. N4: 3.

```text
still alone, named alone, what it saves, each switch, consent, date and the photos:   + the older line   - 'Something here was changed while this page was open.'
every line; both, over whole:   + 'Something here was changed while this page was open.'   - 'Your last answer was not saved.'
nothing in its place:   + null   - 'Something here was changed while this page was open.'
without unsaid:   + 'private_questions', null   - 'about_you', 'Something here was changed … Glow holds this now: Made Up, Label of woman.'
Part 4:   + 'consent.sensitive_profile.v2', true   - undefined, false
```

**Every check.** The trusted classifier of `main`: `"full": true`. The diff since the prompt's commit: 13 files and this record, all owned. `npm ci --ignore-scripts`, types and lint: clean. Unit tests: 2,409, up from 2,092, none fails or is skipped. `check:expo`: up to date. `test:rendered`: 116 of 116, with another browser revision than the pinned one (1243) and three workers. **The run of record,** [52996921135](https://github.com/amthorn78/glow-dating-app/actions/runs/52996921135), attempt 1, on the code head: **fourteen of fourteen jobs, "Application checks passed"** (2,409 unit tests, 116 rendered; the journey 33 and 21). Runs 52992103313, on `d8deacf2`, and 52994850856, on `f983c0ae`, passed too.

**Found, and not built.** (1) At step 4 no press says "Glow does not offer a choice of genders any more, …" alone: the ages always go first, so "Saved already: the ages." follows. The case is held by its function. (2) At "Change the date" an empty field is called "Your birth date is missing.", beside a date that Glow holds. On `main` too. (3) At step 7 a photo's own line ("That photo did not finish. …") is hidden while any line stands above the button, the short one too, until the next press. Its state still stands under the picture.

**Limits.** Not tried: the lines in a browser, where the short one stands and that it takes no focus are read off the code and its state; a phone; a screen reader; two real sessions of one member on the real server. The journey ran in CI alone. Edits of files, some reads of Git and `gh` ran in the session's own shell; installs, checks, sweeps, walks, commits and pushes in one that began empty. **Open:** whether decision 1 stands as it is.

## Manager verification of C7 (31 December 2026)

App Manager 20 read C7's difference, `e0f392b7` to `088b4c3d`, whole: twelve files of code and tests and the README, all owned, and nothing but this record after the code head. The branch is merged into the manager branch. **All five parts hold. F1, F2 and each line that the manager had met before go once the app has read otherwise, and what the press itself came to stays.** The size is 59 by the manager's own count too, 40 and 19, so the review is a delta one (DM-151, CM6).

| Tried, on a copy of the code head | What came out |
|---|---|
| Types, lint, the unit tests | Clean; 2,409, none fails |
| The run of record, 52996921135, from its own jobs | First attempt, fourteen of fourteen. 53000463055, on the record's commit, passed |
| The session's count of its tests | 271 of 317 fail on `e0f392b7`. Two more fail there only because the function that they call is new, and pass with the old condition in its place |
| Eighteen reversals of the manager's, by the four test files that C7 added to | Each fails: 237 the short line left out, 55 every line over, 16 without `unsaid`, 91 at the field, 9 "Saved already: …" left out, 2 and 4 what they look for, at step 4 and on the pages of the sets, 3 and 3 Part 2, 1 Part 3, 2 and 3 Part 4 |
| Every order that the manager had for F1, F2, M1 to M3, N2, the table and DM-151's points, by the pages' own buttons | As on the manager's own trial form in each, and better in one: "Saved already: …" stays there |
| **Each line that stands, held after every event,** in random orders on each page that saves | 29,648 orders (28,694 different), 29,735 presses: one line untrue. *Corrected on 31 December 2026: this row first called it a false alarm of the sweep's own. It is the review's M1 (AM20-24).* The same sweep finds 330 in 48,694 on `e0f392b7` |
| **Each page that saves,** with a change of another phone and a reading at each distance around the press | 19,800 presses; 8,316 after a lost answer; 19,008 after one with the reading after it lost too: nothing but the known false alarm of this other sweep, whose second phone does nothing there before a consent exists |
| The private page, and the two consents' sheets, in random orders | 17,104 orders with 21,956 presses, and 12,420 with 18,460: no line wrong |
| Walks on new seeds, and the five of the prompt | 21,050, 403,209 presses. The five are quiet. Four rang, with the same trail on `6402ee27` and on `e0f392b7`: `again` at 2831000486, 2832000709 and 2832001667, and `over` at 2837002141, all with a second phone. The last is a false alarm: the page had just named the newer answer |

**The session's open question: decision 1 stands.** Step 4 and the pages of whom they see by gender, orientation and status go by what the person is looking for, too. D5 says "something else of the page", and a set by what people look for that is just their own answers stands in no save's way (SV2-S, D4), so the line about it is untrue by then. It costs a line that is less exact. The manager's prompt had left it out, and so had the manager's own form (AM20-23). The other three decisions stand as well: "Saved already: …" says what that press did, and stays true; the lines in neither list fall where the rule's words put them; and a box that is open after a refused withdrawal gives nothing by itself.

**Not tried by the manager:** the lines in a browser, the rendered tests, the journey beyond CI's jobs, a phone, a screen reader.

**The manager's sweep that CG11 asks for is done on this head,** which is the one that the review reads. **Next:** [the delta review of C7](https://github.com/amthorn78/glow-dating-app/blob/baa30bb23a054dabf5fa55bb25b666f35a30f6c3/docs/ephemeral/2026-12-31-ac2-c-c7-review-prompt.md), by somebody who built none of C1 to C7; then the merge, on CG11's terms.

## Delta review of C7 (31 December 2026)

One new session of Nathan's read `e0f392b7` to `088b4c3d`, by its prompt, `docs/ephemeral/2026-12-31-ac2-c-c7-review-prompt.md`, revision 1, at `00488daa063f1f810e7c3b8ff47b51137e33a273`. **Its verdict: approve with nits, and nothing to fix before the merge.** F1, F2, each row of the table and the three cases of CM2 stand on `e0f392b7`, and are over on the code head.

**What it ran:** the start gate and the classification as expected; 2,409 unit tests, types, lint, `check:expo`; the rendered suite, 116 of 116, with another browser than the pinned one; the new tests on the older code, 271 failing, and two more for want of their function; 115 orders of its own, 110 of them untrue on `e0f392b7` and none now; 36 reversals, and each of the 32 lines that stay left out by itself; 10,400 walks, 203,536 presses, in which `again` rang once (4233000072, a second phone), as on `e0f392b7`. Its sweep over standing lines: 272,000 orders, 390,678 presses. Three more, each of which rings on the older code first: who sees an answer, 30,000 orders, none wrong, where `e0f392b7` sent an answer as shown under the word "hidden" 20 times; both consents, 20,000, none given by a tick made for something else, where `e0f392b7` gave five; step 4, 16,000, always said, and once. In a browser: the short line stands above the button on four pages, and marks no field. Runs 52996921135 and 53003863449 each a first attempt, fourteen of fourteen. Not tried: the journey, a phone, a screen reader.

**The manager's two questions.** Decision 1 holds, and is needed: without it 14 lines stood untrue in 4,000 orders, with it none in 14,000. What the rule does not reach is M1, N4, what D5 calls no news, and two lines of readings that failed.

| Finding, each a nit that the review would carry | What the manager met, by the pages' own buttons |
|---|---|
| **M1. One way is left in which a consent's line stays untrue.** Glow has a new text of a consent, and another phone agrees to it. The app reads that consent, and its reading of the text fails. The person presses, and the page says that the consent is not given, or that its text has changed. Then the text is read, and the line stays. The rule goes by the consent's state and version, and not by whether that is the present text (`glowHolds` in `way.ts`) | **So,** at step 4, on the private consent's page and on the page of a set. **Elsewhere no screen shows it** (DM-152, CN1): on the onboarding consent's own page, which the review does not name, the line goes out of sight with the button once the consent is given; at step 1 and at the private questions it goes with its box, and the short one is missing there. Step 4, step 1 and the private questions have it on `main` too. The next press saves the person's own answer or choice, where the page has one, and leads on; no consent goes out |
| M2. "Glow could not finish that just now. … then try again." stays at step 5 after another phone has used the last correction and the form is closed. D5 has it so | **So,** on `main` too |
| N1. A test's name in `over.test.ts` speaks of "This page could not load.", which the test does not try | **So.** No test fails without that exception |
| N2. Two reversals fail no test: a thing that can no longer be read ends a line; and the screen has step 4's old condition | The first: so. The second by the review's word |
| N3. Where the older line stood at a field, the focus falls to the page's body as it goes | By the review's word; no browser was opened |
| N4. "You can change this again from …" stays after a later day was read. Only a changed limit on the stand-in brings it | By the review's word |

**M1 is what the manager's sweep had rung on,** and the manager had called it a false alarm without reading that trail to its end (AM20-24). The correction stands in the section above.

**How rare it is.** In random orders of three to eight events about nothing but a consent, its text, its state and their readings, on five pages, the line stood untrue 14 times in 11,773 orders on the code head, and 69 times in 1,277 on `e0f392b7`. In the review's sweep over everything it came once.

**It is not merged on that yet.** The end rule of DM-150 (CL5) sends back a line that says something false of what Glow holds, and DM-151 carries one that Glow makes untrue by its own lists. M1 is both. So [DM-152](https://github.com/amthorn78/glow-dating-app/blob/baa30bb23a054dabf5fa55bb25b666f35a30f6c3/docs/ephemeral/2026-12-31-dm-152-ac2-c-c7-review.md) asks which holds, before the merge.

**DM-152 is answered** (31 December 2026, `61a0abf7`; [the report](../../continuity/dev-manager/reviews/2026-12-31-dm-152-ac2-c-c7-review-and-the-merge.md), CN1 to CN7): M1 is carried, and one rule (CN2) takes the place of CL5's end rule, so that no line has two answers. The mend is a little wider than the manager's, in the same two lines, and goes first into the next change to `apps/mobile/src/member/`, into AC3 at the latest ([the carried items](../../planning/carried-to-later-items.md)). Decision 1 stands and is needed, and so do the other three, and Part 4. Pull request 81 merges on CG11's terms, with no further read.

**Two points more of the Dev Manager's,** both on `main` too and both carried. The manager met each by the page's own button, on `main` and on C7's head: at the private questions a press can end with no word that a screen shows, where the consent's text changes and is agreed to elsewhere at that moment; and a line can stand on beside an answer that is new on Glow's own list.

## The merge of PR81: AC2-C is closed, and AC2 with it (31 December 2026)

- **PR81** merged into `main` at `baa30bb` on 31 December 2026, 19:46:03 UTC, with the expected head `fc3aa4a` pinned. `main`'s tree equals that head's, whose non-Markdown paths equal the code head `088b4c3`.
- **Its terms held** (DM-146, CG11, with the words of DM-147 to DM-152; the manager workflow, step 7):
  - **the reviews:** the full one of C3 to C6, whose word stands for `e0f392b`, and the delta one of C7, which approves with nits. Each by somebody who built none of what it read;
  - **the manager's sweeps** on C7's head ("Manager verification of C7", with its correction);
  - **each case** has a test that fails on the code before it;
  - **no decision** that a person would notice and that no report of the Dev Manager's holds: C7's first one is confirmed (DM-152, CN4);
  - **PR run** 53025725694 on `fc3aa4a`, first attempt: fourteen of fourteen jobs, "Application checks passed" (19:41:30 UTC);
  - **Codex** read `fc3aa4a`, which holds C7, and found no major issues (19:34:37 UTC). Once the draft was marked ready it read the head again, and ended with no finding (19:45:27 UTC);
  - **the twenty-three threads** are answered and resolved;
  - **the governing Markdown** is what the Dev Manager read at `266b893`, with DM-152's words, and PF02's places of AM20-25 and AM20-26, repeats, which are on the next consultation's list.
- **`main`'s push run** 53027803048 on `baa30bb`, first attempt: success, fourteen of fourteen jobs (19:56:19 UTC).
- **The branch cleanup** (run 53027803017) deleted exactly the eight merged session branches: `claude/nice-ramanujan-3rkqtz` (`6479407`, AC2-C), `claude/exciting-goldberg-7fkj7k` (`9f875eb`, C1), `claude/loving-edison-gdxkw9` (`fc0d7e6`, C2), `claude/fervent-bohr-ik08fk` (`7a3e334`, C3), `claude/dreamy-maxwell-mzrb9p` (`64b0986`, C4), `claude/focused-ritchie-tg4t12` (`5b17a69`, C5), `claude/youthful-einstein-l991w4` (`5dabe5f`, C6) and `claude/gallant-sagan-mvtkq4` (`b218571`, C7). It kept `main`, the four others on `KEEP`, and two that are not merged: `revert-62-…` and `claude/nifty-faraday-q762nj` (`ea33a43`), which nothing needs.
- **Pruned,** their links pinned at `baa30bb`: AC2-C's prompt, those of C1 to C7 and of the four reviews, C1's trial, the consultations DM-144 to DM-152, and two of AC2 as a whole, the brand's prompt for the rest of its pages and DM-130.
- **What AC2-C leaves,** each in [the carried items](../../planning/carried-to-later-items.md): the lines that go by what Glow offers, with their mend, which goes into AC3 at the latest (DM-152, CN3); the points on sign-up's pages, the member's own, the app's store and the walks; and the photo's way on a phone, which stops at step 7 until P09.2. **For the brand:** the new lines of C1, C3, C4, C5 and C7.
- **Nobody is affected by what is left:** no environment serves sign-in to a person (DM-108, DM-111).
- **Next:** [M12](../../planning/m12-security-scans.md), the security scans in CI. Its brief is with the Dev Manager (DM-153).
