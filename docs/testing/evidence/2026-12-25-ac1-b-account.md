# AC1-B — The client and the account journey: evidence

- **Item:** AC1-B, by [the brief](../../planning/ac1-app-foundation.md), revision 2 (D1 to D3, D6 to D12), and [its prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-25-ac1-b-prompt.md), revision 1, at `822b337f5d89a30368bc334e8a0a52d0752b3b77`.
- **Branch:** `claude/awesome-maxwell-v3qwml`, the session's own, from that commit. **Code head:** `2fe1e2f`. Five commits: `584e08a` the client, `36f032e` its run and the job, `0bcb467` the mode, the screens and the browser's journey, `72cd909` the guides, `2fe1e2f` a correction ("Checks").
- **Run of record:** [51834175717](https://github.com/amthorn78/glow-dating-app/actions/runs/51834175717) on `2fe1e2f`: fourteen of fourteen jobs, "Application checks passed".
- **Where it ran:** 25 December 2026, in `Glow App - No Stream`. Installs, builds, tests, commits and pushes ran in an environment that begins empty; reads of the tree and of the runs' logs ran in the session's own shell too. Docker's daemon was started by hand for the throwaway database. Neither names check printed anything, before the wrapper or in it. `AWS_*` and `GH_TOKEN`/`GITHUB_TOKEN` names were there (OD-76); the first was passed by name to `gh`, and no value was read. Node 24.19.0, npm 11.9.0, Python 3.12.14. The start gate passed. GitHub was read by `gh api`.
- **All four parts are built.** Part 2 had a green run of its own first, 51829607112 on `36f032e`, fourteen of fourteen.

## What was built

**Part 1, the client** (`src/api/`, `src/account/`; D7, D8, D9, D11). It imports no React Native: its request function, secure store, clock and "in front" are given to it, so Node's test runner runs all of it.

- **`transport.ts`:** one origin, JSON only, `redirect: 'error'`, `credentials: 'omit'`, and 35 seconds for an answer. The server's own limit is 10 seconds unless it is set, and 30 at most, so 35 is above any setting. In the installed source of Expo's `fetch`, both phones honour both settings (`NativeRequest.kt`, `NativeResponse.kt`; `NativeResponse.swift`, `ExpoURLSessionTask.swift`). `EXPO_PUBLIC_USE_RN_FETCH`, which would bring React Native's own back, is refused by `app.config.ts` like any name that is not reviewed.
- **`sign-in-answers.ts`:** the closed decoder for allauth's routes, from the forms that the composed server was seen to answer in. **`glow-api.ts`:** each route with the answers that it gives; any other, however well formed, is a fault. Glow's own route goes by the generated validators.
- **`vault.ts`:** five fixed names, `glow.session.1` to `.4` and `glow.code`. It holds what the app wants in each entry and what the store is known to hold, so a write that fails is wanted still, and the last word wins.
- **`sessions.ts`:** custody. One refresh at a time, stored before it is used; a sign-out marked by one write and finished by the server's refusal of the refresh token.
- **`account.ts`, `copy.ts`:** the steps, and what is said after each answer.
- **Three stores behind one interface:** `phone-store.ts` with `secure-store.ts`; `secure-store.web.ts`, in memory; and `LastingStore` in `testing.ts`, which outlives a client and can refuse.

**Part 2, the job** (D12): "App journey checks", id `app-journey`, in both of the gate's lists. It prepares the composed suite's database by that job's own steps and runs `journey/client.test.ts` against `composed-serve`.

**Part 3, the mode and the screens** (D6, D10): `server` is allowed at the four places, and a missing or unsafe origin ends the build in that mode. The second root is `src/account/root.tsx`. **The step alone opens a screen** (`routes.ts`), so no address and no link chooses one; a parameter in an address is taken away. "You are signed in" is on `/`. `journey/browser.spec.ts` walks the six screens.

**Part 4:** the guides that the brief names, `apps/mobile/README.md` and `AGENTS.md`, and the CI policy. Pictures of the six screens, in three sheets, went to Nathan in the session; none is committed.

**The new package:** `expo-secure-store` 58.0.4, MIT, with no install script and nothing under it, by `AGENTS.md`'s steps, its version made exact by hand. One lock entry and one inventory entry. The introspected configuration has both of Android's backup rules and no Face ID text.

## The table of stops

Worked out before the custody code, and listed whole before its tests. `sessions.test.ts` stops the app at every operation, before it takes effect and after ("done"), and `journey/client.test.ts` does the same on the real server.

| During | Stopped at | Secure storage then holds | The next start |
|---|---|---|---|
| A sign-in after a code | 1. The code goes to the server | The code's entry | The code's screen. If it had arrived, the server says that the step is over, and the person signs in |
| | 2. The session's entry is written | The code's entry; "done": both | As above; "done": signed in |
| | 3. The code's entry goes; 4. The account is asked for | The session's entry | Signed in |
| A refresh | 1. It goes to the server | The old token | Signed in. If it had arrived, that token is used up: the person is asked to sign in |
| | 2. The new token is written | The old one; "done": the new one | Asked to sign in; "done": signed in |
| | 3. The request that waited goes | The new token | Signed in |
| A sign-out | 1. The mark is written | The entry, still open; "done": marked | **Signed in, as if it had not been pressed;** "done": signed out |
| | 2. A refresh; 3. its token is written; 4. the sign-out; 5. the refresh that shows it; 6. the entry goes | The marked entry | Signed out, no private screen, and the session is ended on the server |

**Check 6 has one gap, by this table:** a stop between the press and the end of that one write. Nothing is sent before the write. The gap is as long as that write and what secure storage was asked for before it, for which the mark also waits.

## The table of answers and words

`account.test.ts` holds each row. Words marked † are the brand's copy pass's.

| Screen | After | It then shows | And says |
|---|---|---|---|
| Account | A code is on its way, for a free address or a taken one | Verify | Glow sent a message to your email address. Open it to confirm the address is yours. † |
| | A password that is too short, common, all numbers, or like the address | Account | What is wrong with it, one thing at a time |
| | No whole address | Account | That is not a whole email address. Check it, then try again. |
| | A refused sign-in; a right password whose last step failed | Account | Glow could not sign you in. Check your email address and password, then try again. |
| | A limit | Account | There were too many tries. Wait a few minutes, then try again. |
| Verify | A wrong code | Verify | That code did not work. Check the message, then enter the code again. |
| | One that ran out, or any after three wrong ones | Verify, with the address kept and the password asked for | That code no longer works. Enter your password, and Glow will send you a new one. |
| | A new code | Verify | Glow sent you a new code. Only the newest one works. |
| | Within ten seconds of the last message | Verify | Glow sent a message to this address a moment ago. Wait a few seconds, then try again. |
| | A server's fault, which can have spent the code | Verify | Something went wrong on our side. Try the code again, or get a new one. |
| Recovery | An address, with an account or without | Recovery, the code | If the address belongs to an account, Glow sent it a message with a code. The code works for three minutes. |
| | One that ran out, or any after three wrong ones | Recovery, the address | That code no longer works. Send for a new one below. |
| New password | It is saved | Account | Your new password is saved. Sign in with it now. |
| | The time ran out | Recovery, the address | The time to save a password ran out. Send for a new code below. If you just saved a password, try to sign in with it. |
| | A fault, or no answer | New password | Glow cannot tell if your new password was saved. Check your connection, then save it again. |
| Any | A server's fault | The same | Something went wrong on our side. Wait a few minutes, then try again. |
| | No connection | The same | Glow did not answer. Check your connection, then try again. |
| | A code of the service's with no words here | The same | Glow could not take that. Check what you entered, then try again. |
| Entry | No connection, with a sign-in kept | Entry | Glow did not answer. Your sign-in is still on this device. Check your connection, then try again. |
| | Secure storage did not answer | Entry | Glow could not read your sign-in on this device. Unlock the device and try again, or sign in. |
| | The session is over | Account | Your sign-in has ended. Sign in again to go on. |
| Signed in | Sign-out with no connection | Account | You are signed out on this device. Glow could not finish that yet, and will try again by itself. |
| | One whose mark could not be written, as soon as that write has failed and whatever the server does (C1) | Account | You are signed out for now, but this device could not store that. Keep Glow open until this message goes away. |

**Words written here, for the brand:** every line in the table that is not marked; those for an empty field, a password that is short, common, all numbers or close to the address, "You are signed out." and a sign-in that could not be stored (`copy.ts`); the seven waiting lines (`DOING`); and on the screens the titles "Almost there.", "Not quite ready." and "You are signed in.", the text under the last, the texts for signing in and for asking for a new code, the label "Code from the message", the hints "Use at least ten characters." and "Eight letters. You can leave out the dash.", and the buttons "Confirm address", "Enter the code", "Check the code", "Send a new message", "Try again" and "Sign out". The header has the logo without the tagline, as the copy pass has it.

## Acceptance

| Check | Shown by |
|---|---|
| 1. The journey | `browser.spec.ts`, its first case; `client.test.ts`, "recovery elsewhere" |
| 2. No sample; other addresses closed | `routes.test.ts`: the imports of the second root, every file of `src/app`, every link; `browser.spec.ts`: each address at four steps, one address for every request, and the server's own mark on each answer |
| 3. Opened again, by one refresh; asked to sign in once it is over | `client.test.ts`, its first case and "recovery elsewhere"; `sessions.test.ts` |
| 4. Ten at once, one refresh | `sessions.test.ts`, known and unknown to the app; `client.test.ts` |
| 5. A lost answer | `sessions.test.ts`, `client.test.ts`: one that never arrived, one lost, and none at all |
| 6. A sign-out | `sessions.test.ts`, `client.test.ts`: with no connection, after a restart, one session and no other, a 401 that ended nothing, each stop. The gap is above |
| 7. Taken and unknown addresses | `browser.spec.ts`: the whole text of each screen, through three wrong codes and a fourth; `client.test.ts` |
| 8. What the screen says | The table's tests; `browser.spec.ts`, two cases |
| 9. Custody and the scan | `sessions.test.ts`, `account.test.ts`; `browser.spec.ts` after every case: the browser's stores, its console and its addresses; the job's two scans, with `scan.test.ts` |
| 10. A missing, extra or wrong field | `sign-in-answers.test.ts` changes every field of every form in turn; `sessions.test.ts` for Glow's route; `client.test.ts` |
| 11. `fixture` as before; release refused | The 116 rendered cases; `build-guard.test.mjs`, `release-guard.test.ts`, `development.test.ts` |
| 12. Unsafe origins | `development.test.ts`, `build-guard.test.mjs` |
| 13. The phones' bundles | `bundles.test.ts`, in the job |
| 14. 320 points, 200% | `browser.spec.ts`, 17 screens and states, with a planted fault of each kind found |

**Check 14, one word:** "password." in the brand's title "Choose a new password." is as wide as the page at that size: 320 points in the pinned Chromium and 321 in another revision, on a page of 320. **It is split there.** The measure asks a word for one point of room before it calls a split a fault, and this is the only word that the point excuses. Keeping it whole would take other words for the title, or a smaller title at that size: the brand's to say.

## Earlier tests, and the carried entries

- **Changed as the prompt names them:** `test_the_gate_requires_each_suites_job`; `release-guard.test.ts`, `development.test.ts` and `build-guard.test.mjs`, which gain cases and lose none; `vectors.test.ts`; `rendered/look.spec.ts`. **No other earlier assertion changed.**
- **The workflow's debts.** The Mobile job's limit is 30 minutes: 2.4 before the install, 10 and 1 and 6 for its two attempts, and 6.3 for the rendered checks make 25.7. The rendered step has since taken up to 6:18 (run 51822873265). Both comments are brought up to date: the discovery job's key, and lines 124 to 126.
- **Each Chromium install's first attempt since SV5 C2** (`0d27b4a`, run 51382317523), from the runs' step times: 60 runs up to `main`'s 51824202368, all passed at the first attempt, in 19 to 48 seconds in 57 of them, and in 92, 185 and 420 in the others. None reached 480 seconds or its limit, so the limits stay.
- R-19 (`.env.example`), DM-126's clause in `configuration.md`, and AC1-A's findings 1, 3 and 4 are taken.

## Reversals

Each was made in a copy, failed a test, and was undone. The first line that failed is given for the main ones.

| Reversal | What failed |
|---|---|
| A second refresh at the same time | Ten at once: `signed_out` for `data` |
| The new access token used before the new refresh token is stored | "stored before": 3 requests, not 1 |
| A refresh sent a third time by itself | 12 refreshes, not 2 |
| Another 400, and a 5xx, taken as a refusal | `signed_out` for `fault` |
| A time limit of 5 seconds | `signed_out` for `data` |
| A redirect followed; cookies sent; a token sent to another origin | The other server was reached; `include` for `omit`; 21 cases |
| An extra, a missing and a wrong field taken | 13, 12 and 4 forms |
| A failed read taken as empty | `signed_in` for `unread`, one entry unread |
| The refresh token in another entry; the code's token kept after its step; the new session token kept | The entries, exactly |
| A sign-out finished on the 401 alone | 1 sign-out for 2; and on the real server `[1, 0]` for `[2, 2]` |
| One lost with a restart; one that ends another session; a marked entry that opens; the mark written last | The restart; the other phone; `unreachable` for `signed_out`; the table of stops |
| Glow's route sent again after a second 401, or after an answer that is no 401; signed in without the server's answer | Each its own case |
| Two open entries, the first opened; a write without the iPhone's setting | Each its own case |
| A sample imported by the second root; a sample that takes `server`; an address left off the list; a screen open at every step; a link that chooses | `routes.test.ts`, each |
| `server` in a release build, at each of the four places; an origin with a path | Each its own test |
| "That password is wrong"; a new code by the resend route; the service's own words; a limit at sign-up said otherwise | `account.test.ts` |
| A token, a password, a code and an address planted in the browser run's real output | The scan: status 3, each |
| The job left out of `needs`, and of the script's list | The gate's test, each |
| In the browser: closed addresses opened; a token in `localStorage`; one in the console; an error without the focus; async routes on | Each failed its case |
| A second import from the drawing package | 2 for 1 |

**Four defects of this session's own were found by its tests or its reading, and fixed before the code head:** an entry read by two callers at once made two copies, and its token went twice; an old entry that could be read again stayed open beside a newer sign-in; "a moment ago" was said of a limit that had nothing to do with a message; and the first form of check 14's measure passed over every title, which the planted fault showed.

## Checks

- **CI, two runs on the code.** 51833113310 on `72cd909` failed, by this session's own change: App journey checks failed its last browser case on that one word, and the gate with it. The other jobs that had finished had passed, Mobile checks among them. `2fe1e2f` corrects the measure. **51834175717 on `2fe1e2f`** is the run of record:

  | Job | Duration | Counts |
  |---|---|---|
  | **App journey checks** | **5:04** | 3 for the scan, 3 for the bundles, 15 without a browser, 8 in Chromium; 250 tokens, 36 passwords, 22 codes and 22 addresses looked for, none found |
  | Mobile checks | 7:47 | 826 unit tests, 1,108 contract tests, 116 rendered cases in 5:26 |
  | API checks | 3:18 | 1,100 and 60 tests |
  | API mobile smoke; API artifact checks; Stream proof checks | 1:25; 0:20; 1:09 | 648 of Stream's |
  | Database proof checks: ordering; identity; profile | 7:02; 2:35; 3:57 | Its read phase 66 of 66; 55 of 55; 108 of 108 |
  | Database proof checks: discovery; chat; composed | 6:03; 7:18; 5:06 | 76 of 76; 80 of 80; 55 of 55 |
  | Change scope; Foundation gate | 0:05; 0:03 | |

  No retry fired in either job that installs Chromium: 34 seconds in Mobile checks. The new job uploaded nothing.

- **Locally, for iteration:** `npm ci --ignore-scripts`; `npm run check`, 826 unit tests (715 before); `check:expo`; both phones' export in each mode; the proof's offline tests, 515; Ruff and mypy; `tests.test_toolchain_pins`; every step of the new job, replayed on a throwaway PostgreSQL from the pinned image; the rendered suite, 116, in another Chromium revision.
- **The trusted classifier** from `main` (`290d9a9`): `"full": true`. **The diff:** owned paths only.
- **The brand's folder:** of every run of eight words that this adds, 26 are also there, and all are the copy pass's lines for these screens.

## For the review's threat model

What was looked for beyond the brief, and what was found:

1. **A sign-in whose answer is lost** leaves a session on the server that no device holds a token for, for up to 30 days. Nobody can use it, and the app cannot end it. A new password ends it.
2. **Two copies of the client** would send one token twice. The app keeps one for as long as it runs, outside React (`context.tsx`). A developer's fast refresh of that file can still make a second.
3. **Two entries that both say open** can follow from a mark that could not be written. Neither is opened, and both are ended.
4. **On Android the package does not say when a write to the disk fails:** `saveEncryptedItem` gives `commit()`'s answer back, and `setItemImpl` drops it. A mark lost so would open the session at the next start. It also answers "nothing" for an entry whose key is gone, which here is signed out. Both are P09.2's.
5. **A fifth sign-in while four sessions wait to end** lives in memory, says so, and is stored when a name is free.
6. **The recovery code** stays in memory from its check until the new password goes, since the server asks for it twice. After a restart it is typed again. The address is in memory too, and never stored, so after a restart the form for a new code is empty.
7. **The step's token** stays in secure storage if the person never opens the app again. With no code it signs nobody in, and the server lets the step go in minutes.
8. **An app that waits behind a slow proxy** for more than 35 seconds sends a refresh again, and can end its own session. The person signs in again.
9. **A clock set back** counts every token as run out; one set forward costs a refresh.
10. **Not looked at on a phone:** the app switcher's picture of a screen with an address or a code on it, a keyboard that learns, and the clipboard.
11. **A development export** opens two sockets of Expo's own to its own address, which the server answers 404. The browser's case holds them to that address.
12. **`server` mode's bundle holds the samples' code,** never made: the other root, its provider and each sample's own refusal stand between.
13. **HTTP on a private network is allowed in development,** so a token crosses it in the clear.

## Limits and deviations

- **No phone has run any of this.** Secure storage, both `fetch` settings, filling a field, coming to the front and Android's back button were read in source or run with stand-ins. They are P09.2's.
- **"After the 30 days"** is shown by a token that the server refuses, which gets the same answer. The server's clock was not moved.
- **`unread`, "could not be stored" and "could not be marked"** are shown in the browser by making the stand-in refuse, and in Node by `LastingStore`.
- **The journey's folder** is `apps/mobile/journey/`, by the prompt's words. `testing.ts` is in `src/account/`, as chat's is, and the second root cannot reach it.
- **The browser's run waits** until a minute has passed since the client's, because the server allows one address 20 sign-ups a minute.
- **Text on a phone set to very large type** was measured in Chromium alone.

## Manager verification of AC1-B (25 December 2026)

App Manager 17 read the change whole at its code head, `2fe1e2f`, with its tests, the workflow, the guides and this record, against the brief's revision 2, DM-126, DM-127 and the prompt. **The manager finds each decision of D6 to D12 in the code, in the owned paths, with no earlier assertion changed but those that the prompt names, and two faults in what the app does.** The branch is merged into the manager branch, and [correction C1](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-25-ac1-b-c1-prompt.md) comes before the review.

- **The run of record,** 51834175717: a push of `2fe1e2f`, first attempt, fourteen of fourteen jobs, "Application checks passed". **The new job's steps and log, read one by one:** each step ran but the two retries of an install; 3 cases of the scan, 3 of the bundles, 15 without a browser, 8 in Chromium; 250 tokens, 36 passwords, 22 codes and 22 addresses looked for in the server's log, and none found; the container, the credentials and the ledgers removed. It uploaded nothing.
- **The workflow's change, read whole:** the job, its place in both of the gate's lists, the Mobile job's 30 minutes, and comments. No other job's steps change. **The trusted classifier,** from `main`: `"full": true`. **The diff:** 60 files, each an owned path.
- **The new package:** the lockfile and the inventory gain one entry, `expo-secure-store` 58.0.4, as in the manager's own trial of the install.
- **Run again by the manager,** after a clean install from the pushed lock: types, lint, Expo's own check and the 826 unit tests; the pages exported in `server` mode, and the six screens looked at with stubbed answers. All pass. The manager starts no database, so the two journeys are CI's.
- **The manager's own reversals,** 26, each in a copy, against the unit tests of `src/account`, `src/api` and `src/components`. **Sixteen failed a test.** Of the ten that did not, three change nothing that can be seen, three are held by the journey's job, by reading, and one, Android's back button, waits for a phone. **Three matter, and C1 has them:** the start that finishes an old sign-out, the listener that tells the client that the app is in front, and a write that failed after it took effect.

**The two faults,** each shown by a trial on the session's own stand-ins:

| Fault | What happens | Against |
|---|---|---|
| A sign-in made after secure storage did not answer is never stored, though it answers again | "This device could not store your sign-in" stays, no return to the front changes it, and the app opened again is signed out, with the session alive on the server | D7: a write that fails is tried again at the front |
| A sign-out whose mark cannot be written says so only when the first attempt to end the session is over | For as long as the server is silent the screen says "You are signed out.", and the app closed and opened then is signed in | D9: the screen says it if the mark could not be written |

**What the session addresses to the manager:**

| Point | The manager's answer |
|---|---|
| The brand's title "Choose a new password." is split at 320 points with text at 200% | **Left as it is, and carried** to AC2 for the brand, with the lines that the session wrote. One word, at the smallest width and twice the text. The measure's one point of room is right: that word is as wide as the page |
| Check 6's gap, between the press on "Sign out" and the end of that write | **Right, and it cannot be closed:** nothing can be stored before it is written. The check's "at any point" says too much (AM17-22). The pre-merge read is asked for its words |
| A sign-in whose answer is lost leaves a session for up to 30 days | **A stated limit.** No device holds its token, and a new password ends it |
| Android's package does not report a write that failed | **Carried** to P09.2, with what else only a phone shows |
| `rendered/look.spec.ts` never enlarges a title | **Right** (AM17-21). C1, Part 3. AC1-A's record says so now |
| The CI policy on the discovery suite's `SECRET_KEY`; the guide on Docker | **Right, both corrected** with this section (AM17-23). So is the policy's count of the gate's jobs, which stayed at eleven in one sentence |
| Docker's daemon started by hand; some reads in the session's own shell | **Accepted:** the prompt allows a throwaway database, and the shell had passed the names check |

**One point of the manager's own:** after a sign-out, account entry still shows the address of the person who left. The brief does not say what becomes of it, so C1 leaves it alone. The review and the pre-merge read are asked, and AC2 has the entry.

**Next:** C1, in the same session; its verification; a draft pull request and its run; the exact-head review of the whole, with its threat model.

## Correction C1

- **Prompt:** [C1](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-25-ac1-b-c1-prompt.md), revision 1, at `1add16a9a484a5dd9bee74420efa5b7bdafe38d4`. **Branch:** `claude/beautiful-planck-9agcxa`, a new session's own, from that commit. **Code head:** `93b3447`, after `9a16317`.
- **Where it ran:** 25 December 2026, in `Glow App - No Stream`. Installs, tests and builds ran in an environment that begins empty; Git, `gh` and Docker ran in the shell itself. Neither names check printed anything, in the shell or in the empty environment; `AWS_*` and `GH_TOKEN`/`GITHUB_TOKEN` names were there. The start gate passed. Node 24.19.0, npm 11.9.0, Python 3.12.14.
- **Size:** 28 lines added and 8 removed in `sessions.ts`, the one file that is not a test. **No earlier assertion changed.**

**Part 1, a sign-in is stored as soon as the store answers.** After each load, an open session without a name is stored under a free one, and what the load found open is marked first. With an entry still unread both happen too, once somebody has signed in: nothing found is opened over them, so nothing is left to wait for. Two points go beyond the case that the prompt describes, and are its rule applied:

- **At the front, a session without a name has the entries read at every step** (`wake`, one line). `front()` reads none at the step `unreachable`, so a sign-in with no word of the server on the account stayed in memory although the store had answered again.
- **The order holds where an earlier sign-out frees a name while the entries are being read.** `#forget` stored the waiting sign-in by itself, before an old entry that the load had just found open was marked. Both now go through one method, `#place`.

**Part 2, a sign-out that could not be stored says so at once.** `leaving` is `unsaved` from the moment that the mark's write has failed, or that no name was free for it. A mark that is written, or still being written, changes nothing.

**Part 3:** the start alone; the return to the front, in the browser's case of the sign-out finished later; the write that failed after it took effect; and titles in `scaleText` and `layoutFaults`. That case now also shows that each title it enlarges is twice as large, and that a title cut by its width or by its height is found.

| Reversal, each in a copy | What failed |
|---|---|
| Nothing stored after a load | Six cases: `kept` is `false` for `true`; no `session.2:open` |
| The new session stored before the old one is marked | Two cases: 2 entries that say open at one moment, for 1 |
| Nothing stored while one entry is unread | Two cases |
| A freed name taken before the mark | "The same order holds": 2 for 1 |
| No entry read at the front | The step `unreachable`: `false` for `true` |
| `unsaved` only after an attempt | `null` for `'unsaved'` |
| `unsaved` said of a mark that was written; or before its write has ended | `'unsaved'` for `null`, and two earlier cases; the list of all that was said |
| The start without `finish()` | The session is alive, and its entry marked |
| No `AppState` listener, in the browser on the real server | The waiting line stays: 1 for 0, after 10 seconds |
| What is held not forgotten before a write | One entry left for none; the last act `write` for `remove` |
| Titles left out of `scaleText`; out of `layoutFaults` | 32 for 64 pixels; no fault for "cut: Start with a little trust." |

**Checks.** `npm run check`, 837 unit tests (826 before). In another Chromium revision, for iteration: the rendered suite, 116, and the journey on a throwaway PostgreSQL from the pinned image, 15 without a browser and 8 in it, each output scanned clean; the database was removed. The trusted classifier from `main` (`290d9a9`): `"full": true`. **The run of record:** [51842480708](https://github.com/amthorn78/glow-dating-app/actions/runs/51842480708), a push of `93b3447`, first attempt: fourteen of fourteen jobs, "Application checks passed". **App journey checks,** 5:56: 3 for the scan, 3 for the bundles, 15 without a browser, 8 in Chromium; 255 tokens, 36 passwords, 22 codes and 22 addresses looked for in the server's log, none found. **Mobile checks,** 7:39: 837 unit tests, 1,108 contract tests, 116 rendered cases. The run before it, 51842358342 on `9a16317`, was cancelled by the push of `93b3447`.

**Left as they are:**

- **A session signed out before it ever had a name** gets none when the store answers again, unless a refresh gives it a new token. The line "Keep Glow open" stays until the server has ended it. Closed before that, the app is signed out, and the session lives on at the server for up to 30 days, with no device that holds its token.
- **A mark that is refused while the next write is taken** still leaves two entries that say open, as before C1. Neither is opened, and both are ended.

## Manager verification of C1 (25 December 2026)

App Manager 17 read the correction whole at its code head, `93b3447`, against its prompt, D7 and D9. **The manager finds each of its three parts in the code, in the paths that the prompt names, and no earlier assertion changed.** The branch is merged into the manager branch.

- **The run of record,** 51842480708: a push of `93b3447`, first attempt, fourteen of fourteen jobs, "Application checks passed", with the counts that the session gives, read in the two jobs' logs. The manager branch's own run on AC1-B before the correction, 51836868656 on `1add16a`, passed the same fourteen.
- **Run again by the manager:** types, lint and the 837 unit tests. All pass.
- **Random sequences,** by a test of the manager's own on the session's stand-ins, not committed: 10,000 runs of fourteen steps each, among them sign-ins, sign-outs, returns to the front, restarts, a clock that moves, a connection that goes, lost answers, and a store that refuses all or one entry. After each run everything answers again. **On `93b3447` none broke a rule. On the code before it all four parts of the test found the first fault,** a sign-in that is never stored. The rules: a refresh token goes out twice only after a lost answer; no session that was signed out opens again, unless its mark was refused, or the app was stopped in the gap of that one write; two entries never both say open, unless a mark was refused or an entry could not be read; no ending is left over; and what the app says of a stored sign-in is so when it opens again.
- **Ten reversals of the manager's own, in copies: eight failed a test.** The other two change nothing that can be seen.
- **Non-test code of AC1-B with C1:** 1,325 lines added and 26 removed, in 29 files, and 308 and 11 in the workflow.

**The two places where the session went beyond the prompt's words are right as far as they go:** each is Part 1's rule on a path that the manager had not tried, and each has a test that fails without it. **Corrected on 26 December 2026** (AM17-24): the order does not hold on three other paths, and the random test above had left two of them out, by excusing every run in which an entry could not be read ("Exact-head review of AC1-B", finding 1).

**The session's open question,** whether a session that was signed out before it was ever stored should get a name later: **no, a stated limit.** It takes a store that refused, a sign-out, and an app that is closed before the server has answered. The person is signed out, as they asked, and no device holds the token. It is the same limit as a sign-in whose answer was lost. The review is asked to judge it.

**One more point of the manager's own:** the signed-in page asks the server nothing when the app comes back to the front, so a session that was ended elsewhere shows until the next request. The page is a stand-in. AC2's list has it.

**Next:** a draft pull request and its run; [the exact-head review](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-25-ac1-b-review-prompt.md) of the whole of AC1-B.

## Exact-head review of AC1-B (26 December 2026)

- **The review:** an independent session in `Glow App - No Stream`, from [the review prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-25-ac1-b-review-prompt.md)'s revision 1 at `57f239a`, of code head `93b3447` ([its report](2026-12-26-ac1-b-review.md)). **Verdict: changes requested, small.** No blocking finding; four that should be fixed, three of them in a correction class; eight nits.
- **Its main answers:** no path keeps, sends or shows a sign-in where it should not be; no sign-out is believed that did not happen, beyond the limits that this record states; no mode reaches the other. The app decoded 63 real answers of the server as designed.
- **What it ran:** the 837 unit tests, types, lint, Expo's check, both exports and the bundles' three tests, the proof's 515 offline tests, the 116 rendered cases, and both journeys on a throwaway database of its own, 15 and 8; 59 reversals, of which 57 failed a test, and the other two are findings 2 and 3; probes of its own on the custody code, and one with an access token that had really run out.
- **What it read on GitHub:** runs 51842480708, 51834175717, 51833113310 and PR74's 51846254946. **Codex** was not asked for this head (OD-100): this is the only independent reading of the code.
- **Four points about the server** were addressed to the manager alone. All are on `main` before AC1-B, and nothing in it changes them. They are on a private page beside those of DM-110 and DM-126, and go to the Dev Manager in Nathan's relay.

| Finding | What | The manager's check | Disposition (App Manager 17; for DM-128) |
|---|---|---|---|
| 1, should fix | The order that C1 promises does not hold where a name is freed while a later entry is still unread | **Right,** reproduced. **Two more paths have the same fault, found by the manager's own probes:** a sign-in while the front still reads the entries, and one after a load that could not read one of them. The manager's random test had left such cases out (AM17-24) | **C2, Part 1.** One change closes all three, tried on a copy |
| 2, should fix | No test holds that the new job shows its output only after the scans | **Right:** no test in the repository names the job but the gate's. AC1-B's prompt named the pattern, and not the tests that hold it for the other jobs (AM17-26) | **C2, Part 4** |
| 3, should fix | "Stored before it is used" is held only for callers that already wait | **Right,** by two reversals of the manager's own, at a refresh and at a sign-in | **C2, Part 4** |
| 4, should fix | After a sign-out the form still shows the address of the person who left | **Right,** seen in a browser before the review | **C2, Part 3,** if the Dev Manager agrees: the brief leaves it open |
| 5 | A session that was signed out before it had a name gets none later | **Right,** reproduced | **C2, Part 2,** and not carried: one line in the same method. For the Dev Manager |
| 6 | Two lines say something that is not quite so: after a code that worked but whose sign-in failed on the server; and after a restart, within ten seconds of a message | **Right,** the first by a run, the second by reading | Carried to AC2, with the words for the brand |
| 7 | "Sign in", from the entry that could not be read, opens the form on "Create an account" | **Right,** by reading | **C2, Part 5** |
| 8 | `theAccount()` asks for an origin and not for the mode | **Right,** by reading. Nothing reaches it in `fixture` mode | **C2, Part 5** |
| 9 | An entry in an unknown form is removed, one that waits to end included, and its session is not ended | **Right,** reproduced. No second form exists | Carried: due with the first change to an entry's form |
| 10 | Five sentences say more than the code or the package | **Right,** each read | **C2, Part 6** |
| 11 | Four weaknesses of the tests | **Right,** by reading | The wait without a limit: C2, Part 4. The other three are recorded here: the browser's run makes 7 failed sign-ins in a minute, and the server allows an address 10; the scan does not find a value that is cut short; and npm asks for its newest version inside the client's step |
| 12 | A parameter whose name holds `&` is not cleared from the address | **Right,** by reading. No screen reads one, and on a phone no link brings one | Recorded |

**The manager's four questions, as the review answers them:**
1. **Empty the address** before the merge, with the pass that the other findings cause. A session that the server ended may keep it.
2. **The gap cannot be closed,** and no screen or guide promises more. Check 6's "a stop at any point" does, and so does this record's "as short as one write is": the mark also waits for what the store is already doing.
3. **It is a limit, but a few lines would close it.** The review would carry it with a due date. The manager proposes to close it now.
4. **AC2's brief is enough** for the page that asks nothing at the front, if it stands there as a requirement. It does.

**Also carried to P09.2, from its threat model:** Android's own HTTP client may repeat a request by itself; Expo's `fetch` leaves the phone's cache on, and only the server's `no-store` keeps answers off the disk; Android answers "nothing" for a key that is lost; and the package's dependency may add two harmless permissions at the first native build, so P09.2 records the merged manifest.

**Limits that stay as they are, stated here once more:** a session whose sign-out never reaches the server lives until its 30 days are over if the app is never opened again; and an iPhone that has the app installed again finds the old entry, and opens it, until P09.2's mark.

**DM-128** (Dev Manager 10, 26 December 2026; [its report](../../continuity/dev-manager/reviews/2026-12-26-dm-128-ac1-b-review-and-merge.md)) settles the table's open rows: one correction, C2, and then PR74 may merge on its terms (BO11). It also corrects this section:

- **The change that App Manager 17 tried closes three paths and leaves three more:** a refresh, a name that is freed after an entry could not be read, and a write that overtakes an older entry's mark (BO1). One rule takes the place of the list.
- **Its line for finding 5 gives the last free name to the session that was signed out,** so that the person who is signed in stays unstored (BO2; AM17-28).
- **The random test did not show them,** because its steps never overlap (AM17-28). `src/account` has 101 tests, and not the 102 that the consultation and the trial's file give (AM17-29).

App Manager 18 ran the Dev Manager's cases and its test of overlapping steps on a form of its own, on a copy: all five cases pass, and 20,000 runs find nothing. **Next:** [C2](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c2-prompt.md).

## Correction C2

- **Prompt:** [C2](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c2-prompt.md), revision 1, at `f89b96481caaab894bf965b0fbd0886e9ddc813b`. **Branch:** `claude/inspiring-heisenberg-r4e0k2`, the session's own, from that commit. **Code head:** `3379216e1543f8b185277a6b8466f041b13bc840`, after `6bbab94`.
- **Where it ran:** 26 December 2026, in a cloud session where neither names check printed anything; `AWS_*`, `GH_TOKEN` and `GITHUB_TOKEN` names were there. Installs, tests, builds and the journey ran in an environment that begins empty; Git, `gh` and Docker in the shell itself. The start gate passed. Node 24.19.0, npm 11.9.0, Python 3.12.14.
- **Size, outside tests:** 35 lines added and 24 removed, 59 together, in six files, comments included. **No earlier assertion changed;** two tests have a new name (Part 6).

**Part 1, one place that names an open session.** `#place` in `sessions.ts`, at the end of a load, gives a name to whoever has none, at a moment when secure storage has nothing left to do (`Vault.rest`). A sign-in, a refresh without a name, a freed name and the return to the front ask for a load, and none of them names anybody. Three points of the form:

- **A load that is asked for while one is under way starts after it, and the one under way then names nobody.** Without that, a load that had asked for an older entry before the sign-in would name the sign-in without asking again.
- **A sign-in has every older entry's mark asked for at once,** and not one after the other: secure storage could be at rest between two of them.
- **A session that is over writes nothing more.** Its name can be somebody else's by the time its own load has ended.

**Two cases stay,** in which a stop can leave two entries that say open, so that the next start opens neither: an older entry that was asked for in that same load and did not answer; and secure storage that refuses one write or one deletion and takes the next.

**Part 2.** The same place stores what was signed out without a name, after whoever is open, and `wake` asks for a load at every step. This closes the first limit that C1 left.
**Part 3.** `Account.signOut` empties the address. `onEnded`, and a second 401, keep it.
**Part 4.** `test_journey_offline.py`, five tests, runs the script of four steps on stand-ins: the migrations, the client, the browser, and the stop of the server for its log. In the client's tests: a request that comes during the write, at a refresh and at a sign-in; and 20 seconds at most for each stop of the journey, with the operation's number in the error.
**Part 5.** `Account.known` opens the form on "Sign in"; it is in memory alone. `theAccount()` asks for the mode too. No test holds that line, since Node cannot import the file.
**Part 6.** The five sentences; the tests' names in `release-guard.test.ts` and `browser.spec.ts`.

**Tests:** the review's path, the manager's two, N1 to N5 and the test of overlapping steps, the last six taken from DM-128's report by script and equal to it; three of this session's own, for the three points above; the address, both ways; both new ways of the form and Android's back, in Node, and both ways in the browser.

| Reversal, each in a copy | What failed first |
|---|---|
| The refresh names at once | N1: 2 entries that say open, for 1; and the overlapping steps, run 382 |
| The freed name is given at once | The overlapping steps, run 3; the review's path, N2, N3 and C1's case |
| The sign-in names at once | An old entry beside it: `[true, true]` alive for `[false, true]`; and seven more, the overlapping steps among them |
| No wait for the store | N3 alone: 2 for 1 |
| A load names whoever came after it began; marks one after the other; a session that is over writes | Its own case, each: 2 for 1; 2 for 1; `ending` for the next person's `open` |
| What was signed out stored first; the front asks for the open one alone | N4: `[false, false]` for `[true, true]`; N5: nothing for `ending` |
| The address kept at a sign-out; emptied at the server's end | The address for nothing; nothing for the address. In the browser, on the code before C2: length 36 for 0 |
| The access token set before the write, at a refresh; at a sign-in | "does not go out before the write is over", each: 1 request for 0 at the sign-in |
| The client's output shown before its scan (by `cat`, and by `tee`); the browser's; the migrations'; the server's log shown; the client's second scan left out | `test_journey_offline.py`, each: the value 4 times for 2; the server's value found; status 0 |
| Recovery left, and an unread entry passed, without `known` | The case in Node, each; in the browser, with the form not asking: "Sign in" not checked, in both cases |
| A list of operations longer than the run | "operation 4 of a refresh did not come within 20 seconds" |

**One fault of this session's own, found by a reversal:** the browser's first check of the emptied field would have printed the address if it failed, and the scan would have withheld the whole output. `3379216` compares its length.

**Checks.** `npm run check`: 853 unit tests (837 before). The proof: 520 offline tests (515 before), Ruff, mypy. **The overlapping steps:** 20,000 runs on this code, seeds 31 to 38 with 2,500 each, and 30,000 on the form before its last change, seeds 11 to 22: nothing found. The trusted classifier from `main` (`290d9a9`): `"full": true`. For iteration, on a throwaway PostgreSQL from the pinned image, by the job's own steps: 15 without a browser and 8 in another Chromium revision, each output scanned clean, and the server's own log; the database was removed. The rendered suite was left to CI.

**The run of record:** [51888529878](https://github.com/amthorn78/glow-dating-app/actions/runs/51888529878), a push of `3379216`, first attempt: fourteen of fourteen jobs, "Application checks passed". **App journey checks,** 4:31: 3 for the scan, 3 for the bundles, 15 without a browser, 8 in Chromium; 255 tokens, 36 passwords, 22 codes and 22 addresses looked for in the server's log, none found. **Mobile checks,** 9:17: 853 unit tests, 1,108 contract tests, 116 rendered cases. The proof's offline tests: 520. The test of overlapping steps took 4.2 seconds there with its 1,000 runs, where DM-128 says under three. The run before it, 51888336058 on `6bbab94`, was cancelled by the push of `3379216`.

**Pictures,** one sheet, sent to Nathan in the session: account entry after a sign-out and after "Cancel" in recovery, before and with C2, on stubbed answers. **Not run on a phone,** as before.

## Manager verification of C2 (26 December 2026)

App Manager 18 read the correction whole at its code head, `3379216`, with its tests and this record, against its prompt and DM-128's section 3. **The manager finds each of its six parts in the code, in the paths that the prompt names, and no earlier assertion changed.** The branch is merged into the manager branch, fast forward.

- **The run of record,** 51888529878: a push of `3379216`, first attempt, fourteen of fourteen jobs, "Application checks passed". The counts that the session gives are in the logs: 853 unit tests, 1,108 contract tests, 116 rendered cases, 15 and 8 in the journey, 520 offline tests of the proof. 51888336058 on `6bbab94` was cancelled, as the session says.
- **The size,** by `git diff --numstat f89b9648 3379216`: 35 lines added and 24 removed outside tests, 59 of the 60. The lock is unchanged. **The trusted classifier** from `main`: `"full": true`.
- **The Dev Manager's tests went in as given:** `overlap.test.ts` equals the report's, and so do N1 to N5.
- **Run again by the manager,** on a copy: types, lint on the changed files, the 853 unit tests, and App Manager 17's five probes. All pass. **The test of overlapping steps** on seeds of the manager's own, 101 to 106 with 2,500 runs each: nothing in 15,000. The proof's new test and two of its neighbours: 106 tests pass.
- **Reversals of the manager's own:** thirteen in the app, of which twelve failed a test. The thirteenth does not wait for the marks of what a load has found, and changes nothing that can be seen: each mark is asked for at once, and the naming waits for the store. Six in a copy of the workflow, among them the client's output through `tee`, either scan in place of both, and the server's log on a failed start: each failed the new test.
- **The three safeguards that the session added** are the rule's own, applied. Each has a test that fails without it, by the manager's reversals too.

**What a random test of the manager's found, traced.** App Manager 17's random sequences, on three new seeds, met two open entries in two runs (seed 51, run 2084; seed 53, run 721; both with a slow store). In both, the older entry was asked for in that same load and refused, and the store began to answer for the last entry just after. That is the first of the two cases that stay. **What the manager's tests do not show:** in that random test no two steps overlap; the test of overlapping steps refuses no write and no deletion; neither is a phone; and the manager starts no database, so the two journeys are CI's and the session's.

**One change of behaviour that the report does not name,** found by reading and shown by a probe. Somebody signs in while secure storage refuses, so that the sign-in has no name, and signs out. Before C2 the app said at once that this could not be stored, and asked the server to end the session. Now both wait for the load. With a store that refuses at once, as a locked iPhone's does, nothing changes. With one that is slow, both come once it has answered, and with one that never answers, never. A session that has a name has waited in the same way since AC1-B was built, for its mark. **The manager reads it as a limit,** and asks the delta review.

**`theAccount()`'s check of the mode has no test,** as the session says. Finding 8 was a nit, and nothing reaches the line in `fixture` mode. Recorded.

**Next:** PR74's run on this commit; [the delta review](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c2-delta-review-prompt.md); the merge, by BO11's terms.

## Delta review of C2 (26 December 2026)

- **The review:** an independent cloud session, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c2-delta-review-prompt.md)'s revision 1 at `32301b1`, of code head `3379216` ([its report](2026-12-26-ac1-b-c2-review.md)). **Verdict: approve with nits.** Five nits, none in a correction class. **BO11's first three terms hold,** by its own count of 59 lines and 20,000 runs of the test of overlapping steps on seeds 2001 to 2008, which found nothing.
- **What it ran:** the 853 unit tests; the proof's 520 offline tests; both journeys on a throwaway database, 15 and 8; the record's reversals, all of which failed a test; and a wider test of its own, with refusals, a locked phone, writes that land as the app stops, and two apps at once.
- **What it read on GitHub:** 51888529878 on `3379216` and PR74's 51890494986 on `32301b1`, fourteen of fourteen each. PR74 has no review, comment or thread.

| Finding | What | The manager's check | Disposition (App Manager 18) |
|---|---|---|---|
| 1, nit | D9's two cases leave out a path: an older entry does not answer, the new sign-in's own first write is refused, and the return to the front writes it before it asks for the older one again | **Right,** reproduced: two entries say open. The code before C2 does the same. The code's comment and this record cover it | **Carried.** D9's words are the Dev Manager's, and BO11's third term lets in only words of its own. So the review's words go to the next consultation. The order in `wake` goes to AC2, with finding 2 |
| 2, nit | A load that throws is kept for ever, and every later load fails with it | **Right,** reproduced, and new with C2: before it, the next load worked. Only a listener that throws can cause it, and none does | Carried to AC2, whose screens are the next listeners: a small change, with a test |
| 3, nit | `test_journey_offline.py`'s "wherever it stands" is true inside its four steps alone | **Right,** by reading | Carried to the next change to the Foundation workflow |
| 4, nit | No test holds the loop in `rest`, or two sessions named in one load | **Right:** the manager's own reversal took the whole wait out, and not the loop | Carried to AC2, with finding 2 |
| 5, nit | Two comments say a little more than the code | **Right,** by reading | Carried to AC2, with finding 2 |

**The manager's question: a limit, and not a correction.** The review corrects the manager's words on it (AM18-01). A stored session waits for one write, and a session without a name for up to four reads and one write. Meanwhile the screen says "You are signed out." without "Keep Glow open". If the app closes in that time, the session lives on the server for up to 30 days, and no device holds its token. When every name is taken, nothing changed. **Carried to P09.2,** which can measure how long a phone's store takes.

**Next:** the merge of PR74, by BO11's terms.

## The merge of PR74, and `main`'s run that failed (26 December 2026)

- **PR74** merged into `main` at `cdfd64d` on 26 December 2026, 08:22:56 UTC, with the expected head `c5ed8a2` pinned; `main`'s tree equals that head's.
- **BO11's five terms held.** PR run 51918460897 on `c5ed8a2`: fourteen of fourteen jobs. In Mobile checks the Chromium install stopped at its limit of ten minutes on its first attempt, and its one retry passed. Codex was asked once and refused on the account's usage limits (08:21:54 UTC; OD-100), so it never read AC1-B.
- **The branch cleanup** (run 51921275148) deleted the three merged session branches: `claude/awesome-maxwell-v3qwml` (`3508f05`), `claude/beautiful-planck-9agcxa` (`80caeba`) and `claude/inspiring-heisenberg-r4e0k2` (`77b43d3`).
- **`main`'s push run 51921275057 on `cdfd64d` failed,** on its first attempt: twelve jobs passed; App journey checks failed, and the gate with it. The step was the walk in a browser: "4 cases passed, 1 failed", and the full output withheld. The six runs before it, read by App Manager 18 and on C2's code or the code before it, passed that step. **So AC1 stays open** (OD-21).

**The diagnosis** (App Manager 18):

- **Where.** The cases run in order, so the fifth failed: "after a server's fault and with no connection". The ledger of a run that stops there holds four addresses, and the scan wants five of each kind, so it does not pass and the job withholds the reason. **Any failure before the sixth case is hidden that way.** The step's counts place it: 30 tokens are the 27 of the first four cases and one more sign-in's three. The same reading gives 49 for a whole run, which is what the passing runs show.
- **Why.** The case makes one request fail on purpose, by a Playwright route that acts once. When such a route is used up and none is left, Playwright 1.62.1 switches interception off in the background, and a route added in that moment is wiped with it. The next request then reaches the server and succeeds, and the case waits ten seconds for a notice that never comes.
- **Shown** on a copy of `main`, in Chromium 1243 against a stand-in server: the case's first half failed once in 67 repeats, at its second sign-in, which came back 200 and signed the person in, with three tokens. In a direct measure 284 of 700 one-time routes did not act. With one other route in place all the time, none of 700, and none of 54 repeats of the case.
- **What it does not show.** The failed run's own output is gone, so which of the case's one-time routes was lost there is not known. Its counts, its place and its length fit this cause, and no other was found.
- **Nothing points at the app:** it did what the server's answer said. That is an inference, since a fault of the app at the same place would leave the same counts (C3's delta review, focus 1), but only from the third sign-in on: at the two before it, a request that is upset as planned leaves 27 tokens and not 30 (DM-129). No code of the app changes.
- **Playwright has ended this race itself,** in 1.65.0 of 5 November 2026; the app pins 1.62.1. The Dev Manager compared the packages and measured them (DM-129): 131 of 300 one-time routes lost in 1.64.1, none of 300 in 1.65.0, with no other route in place. In its copy the fifth case failed 23 times in 150 without the standing route, and never in 150 with it. In CI that case failed once in the 15 runs before C3 that reached it. One of them, 51921344776, on the failed run's own commit and started 44 seconds later, passed.

**Next:** [correction C3](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c3-prompt.md), the test and the hidden reason. AC1's receipt, its prune and AC2's brief follow it.

## Correction C3

- **Prompt:** [C3](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c3-prompt.md), revision 1, at `5bee4b623f3d46c4f5120bb56eb98f71ff84a3ab`. **Branch:** `claude/ecstatic-faraday-tq13em`, the session's own, from that commit. **Code head:** `8b50f6820eee72d5ce0584d5117e50828f0129f3`, one commit.
- **Where it ran:** 26 December 2026, in a cloud session where neither names check printed anything; `AWS_*`, `GH_TOKEN` and `GITHUB_TOKEN` names were there. Installs, tests, the export and the journey ran in an environment that begins empty; Git, `gh` and Docker in the shell itself. The start gate passed. Node 24.19.0, npm 11.9.0, Python 3.12.14.
- **Size, outside tests and Markdown:** 8 lines added and none removed, all in the workflow.

**Part 1.** The fixture `kept` registers one route that matches no address of the run, before each case starts. The new case, the sixth of nine, upsets 200 requests of the page's own one after another and wants none answered: 0.7 seconds in CI.
**Part 2.** After a run that failed, the client's step and the browser's step print each place once, by `client\.test\.ts:[0-9]+` and `browser\.spec\.ts:[0-9]+`, before the rest. The lines of cases that passed, and of cases that did not run after the failed one, are left out first: Playwright's list gives those a place too. Three new tests, and one earlier assertion: the whole output after a scan that is not clean gains the one line for `run=1`, and stays for `run=0`. The stand-in for `npm` now answers each step with its own form.
**Part 3.** The opening words of `test_journey_offline.py` say "wherever it stands inside those four steps".

| Reversal, each in a copy | What failed first |
|---|---|
| The standing route taken out | The new case: 89 of the 200 requests answered, for 0 |
| The pattern takes the rest of the line | The new test finds no line that is only a place; and in the compared output, `client.test.ts:88:1 with synthetic-value-of-the-run` for `client.test.ts:88` |
| The line printed after a run that passed | `client.test.ts:88` found in its output |
| The guard for "no place found" taken out | The step ends before it shows the output: the value 0 times for 2 |
| The lines of other cases not left out | `client.test.ts:11` and `:303` beside `:88` |

**Checks.** `npm run check`: 853 unit tests. The proof: 523 offline tests (520 before), Ruff, mypy. The trusted classifier from `main` (`cdfd64d`): `"full": true`.

**The journey, locally,** on a throwaway PostgreSQL from the pinned image, by the job's own steps, in Chromium 1243 and not the pinned 1234: 15 without a browser; the whole browser suite once, 9 of 9; then its first five cases ten times, a minute apart, 50 of 50. The outputs of the job's steps, and the server's own log, scanned clean. The database was removed. **A real failure was seen too:** the first local start found no browser, and the step showed `browser.spec.ts:87` and nothing of the eight cases that did not run. Node's own output of a failed case was tried on a small file: its two places, and none of the passed or the skipped case.

**The run of record:** [51925008767](https://github.com/amthorn78/glow-dating-app/actions/runs/51925008767), a push of `8b50f68`, first attempt: fourteen of fourteen jobs, "Application checks passed" (2026-12-26T09:06:58.7265508Z). **App journey checks,** 3:49: 3 for the scan, 3 for the bundles, 15 without a browser, 9 in Chromium. **Mobile checks,** 7:06: 853 unit tests, 1,108 contract tests, 116 rendered cases. The proof's offline tests: 523.

**Limits.** The repeats show that the lost route is gone here, and not which route was lost in `main`'s failed run. *[Not the repeats: the new case and the measure of 700 show it. "Delta review of C3", finding 1.]* A failure that names no place in the suite's own file shows no place. **One comment is now a little short:** in the workflow, above the migrations' step, "Otherwise only counts are said" does not name the places. It stands outside the two scripts that C3 may change, so it is left for the next change to that file.

### Manager verification of C3 (App Manager 18, 26 December 2026)

- **Read whole:** the code commit `8b50f68` and the records commit `7e517e7`, on `5bee4b6`. Four files, all owned. Eight lines added outside tests and Markdown, none removed. The one earlier assertion that moved gains the new line for `run=1` alone, as the prompt expected. No case, scan, minimum or time limit is loosened. The trusted classifier from `main`: `"full": true`.
- **The run of record,** 51925008767, read by its own conclusion and job by job: a push of `8b50f68`, first attempt, success, fourteen of fourteen; the counts are as the session reports them. The values looked for are the same as before C3 (255 tokens, 36 passwords, 22 codes, 22 addresses), so the new case adds none.
- **Of the manager's own:** the 8 tests of `test_journey_offline.py` pass; the browser's pattern taken wider fails 14 of their checks, and the client's guard taken out fails one. A made-up output in the form of Playwright's own, with a passed case, a failed one and one that did not run, gives the failed case's two places and nothing else.
- **Not repeated by the manager:** the journey on a database, which it may not connect to.
- **Two sentences that the prompt should have named** (AM18-03). The workflow's comment above the migrations' step, "Otherwise only counts are said": the session saw it, left it as its lines asked, and it is carried to the next change to that file. And the CI policy's "the log shows counts only": corrected here, for the Dev Manager's read.
- **Integrated** into the manager branch by fast-forward at `7e517e7`.

**Next:** C3's delta review, below; then the Dev Manager's read before the merge ([DM-129](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-dm-129-ac1-b-c3-pre-merge-read.md)).

### Delta review of C3 (26 December 2026)

- **The review:** an independent cloud session, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/046d58173c132ae5826bb89564f41b2785f6eacc/docs/ephemeral/2026-12-26-ac1-b-c3-delta-review-prompt.md)'s revision 1 at `a73bb28`, of code head `8b50f68` ([its report](2026-12-26-ac1-b-c3-review.md)). **Verdict: approve with nits.** Five nits, none in a correction class. It counts 8 lines outside tests.
- **What it adds to the diagnosis.** The first four cases leave 14 passwords, 6 codes and 4 addresses, and so did the failed run, with 30 tokens for 27. So the failure came after one more sign-in and before the refused one. It lost each of the four routes of that stretch on purpose, against the real server: each gave three more tokens and a wait of ten seconds. With Playwright's window made wider, the fifth case fails without the standing route and passes with it.
- **What the job may show:** twelve made-up outputs for each step showed a file name and digits alone, and 448 combinations of status, scans and log ended as before C3.
- **PR75's run** 51928930452 on `a73bb28`, first attempt: success, fourteen of fourteen jobs, 9 cases in Chromium.

| Finding | What it says | The manager's check | Disposition |
|---|---|---|---|
| 1, nit | The ten repeats do not show that the race is closed: a failure seen once in 67 would pass ten times in 86% of trials | **Right,** by the same sum. The new case and the measure of 700 show it | Corrected here, and in DM-129 (AM18-05) |
| 2, nit | A failure of the new case takes a full minute, and names a second place that misleads, since the case never reads the answer's body | **Not seen by the manager:** on its stand-in, with and without the body sent apart from the headers, such a failure ends in seconds. The review saw it eight times on the real server | Carried to AC2, with its first change to the journey |
| 3, nit | Any route turns off the browser's HTTP cache, in every case now, and nothing says so | **Right,** by Playwright's source; the server's answers say `no-store` | Said here. The comment is carried with finding 2 |
| 4, nit | A test's name says "only fixed words and counts", and it now expects a place too | **Right,** by reading | Carried to the next change to the Foundation workflow |
| 5, nit | "The file and line of each failed case" is loose: the line can also name a helper, or a Node case that passed and raised an error after its end | **Right:** the step takes each place in the suite's own file that the output names, but for the lines of passed cases and of those that did not run | The CI policy is corrected, for the Dev Manager's read. The workflow's two comments are carried with finding 4 |

**Next:** the Dev Manager's read before the merge, below.

### The Dev Manager's read before the merge (DM-129, 26 December 2026)

- **C3 may merge on this read,** on BP9's five terms ([report](../../continuity/dev-manager/reviews/2026-12-26-dm-129-ac1-b-c3-pre-merge-read.md), `4e70099`, a read of `572cd79`). No code changes. Its five pairs of words are applied by script.
- **It confirms the cause from outside this repository:** Playwright's makers ended the race in 1.65.0. The manager read both packages: 1.64.1 empties its list of routes after the wait, and 1.65.0 sets it before.
- **Finding 2 of C3's delta review is real:** on the Dev Manager's stand-in too, each failure of the new case took the full minute. The manager's stand-in had not shown it. It stays carried.

**Next:** the merge of PR75, on BP9's terms.

## The merge of C3: AC1 is closed (26 December 2026)

- **PR75** (AC1-B C3, with DM-129's and OD-110's records) merged into `main` at `046d581` on 26 December 2026, 13:00:56 UTC, with the expected head `1c46a38` pinned; `main`'s tree equals that head's, whose non-Markdown paths equal the code head `8b50f68`.
- **BP9's five terms held:**
  - nothing but Markdown came after `8b50f68`;
  - after `572cd79` came only the Dev Manager's words, its two reports, their dispositions, the records, and the mistakes log with its places in PF02;
  - PR run 51948142746 on `1c46a38`, first attempt: success, fourteen of fourteen jobs, "Application checks passed" (12:40:14 UTC), 9 cases in Chromium;
  - **Codex** was asked once, by marking the draft ready. This time it read the head: its code review ended at 12:48:20 UTC with no findings. It had refused PR73 and PR74 on the account's usage limits (OD-100);
  - the merge pinned the head.
- **`main`'s push run** 51951327516 on `046d581`, first attempt: success, fourteen of fourteen jobs, "Application checks passed" (13:10:44 UTC). App journey checks: 9 cases in Chromium, each scan clean. No retry of an install ran. **So `main` is green again,** and OD-21 is met: the cause of the failure is known and removed, and not only run again.
- **The branch cleanup** (run 51951327372) deleted exactly one merged session branch: `claude/ecstatic-faraday-tq13em` (`7e517e7`). It kept `main`, the four branches on `KEEP` and the unmerged `revert-62-…`.
- **Pruned,** their links pinned at `046d581`: the eleven files of AC1-B, its three corrections and their reviews, and the consultations DM-126, DM-128 and DM-129.
- **What AC1 leaves,** each with its home in the carried-items file: the real screens, request keys that survive a restart, what the app asks on its return to the front, and the nits of C2's and C3's reviews (AC2); the first tab's buttons, back and the slide (AC3); all that no phone has shown (P09.2); the licence texts and the server's log (P09.3); the mails' wording (P11B); the workflow's three comments and one test's name (the next change to that file). **No environment serves sign-in to a person before allauth's upgrade** (DM-108, DM-111).
- **Next:** AC2, onboarding to a visible profile; its brief goes to the Dev Manager first (D-07).
