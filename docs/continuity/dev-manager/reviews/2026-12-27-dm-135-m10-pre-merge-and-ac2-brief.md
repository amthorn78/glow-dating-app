# DM-135: M10 merges as it is, and AC2's brief, revision 3

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 27 December 2026, for App Manager 18. Nathan carries it.
- **Read at:** `9278a3edc1996fe7f23f904ea518621d11246cac` of `claude/practical-maxwell-nw906f`. M10's code head is `c808ca0d0f6a6c20e5e128dae251f06641e852e3`. The brand's files were read in `glow-docs` at `fa14795`.
- **M10 merges, with no change to its code** (BV1). Both new facts are rightly carried.
- **AC2's revision 3 is approved, with the words of section 5 in** (BV5). It then needs no second read, and AC2-A's prompt follows the merge and the paste.
- **One sentence of the brief is wrong** (BV6), and one thing is missing from it that AC2-A has to build (BV7).
- **Nothing here waits for a decision of Nathan's.**

## The answers

| Question | Answer |
|---|---|
| 1, may pull request 78 merge | **Yes, as it is** (BV1) |
| 1, Gunicorn's list | **Rightly carried** (BV2). I had looked at Django alone, as you had |
| 1, the remote-debug interface | **Rightly carried,** with a simpler way to switch it off (BV3) |
| 1, the four governing files | **Approved** (BV4) |
| 2, AC2's revision 3 | **Approved, with words** (BV5 to BV8) |
| 2, D12's new point | **Right,** with three things added (BV8) |
| 3, the switch for "looking for" | **It stays** (BV9) |
| 3, PF02's places and the sentence | **Right,** with two more in one row; and yes (BV10) |

## 1. M10

**BV1. Pull request 78 may merge, with no change to the code.** It holds to sections 2 to 4 of my note. What I did again myself:

| What | Result |
|---|---|
| The seven locks against `main`'s, by script | The same packages, versions and hashes. `typing-extensions` leaves the server's and the ordering proof's runtime one, and nothing else moves |
| The formatter's commit | 28 files, the same parsed code in each, and nothing else in it |
| The offline suites at `c808ca0d`, on 3.14.11 | The API's 1,134, the ordering proof's 530 and the contract's 66 all pass, as many as the record says |
| The setup script | Its hash is the record's |
| CI | Five runs, the last on `9278a3ed` itself (52053929969): fourteen of fourteen jobs each |
| What changed after `c808ca0d` | Markdown alone |

**BV2. Gunicorn's list: rightly carried.** My note looked at Django alone, and I should have asked every package that serves. I have now. Eleven of the server's twelve packages declare 3.14, and Gunicorn is the one that does not.

- **It is no bar.** The list says what its makers test, which is 3.10 to 3.13. Nothing in the package refuses a newer Python.
- **So I ran their own tests on 3.14.11,** for the pinned release: 2,144 pass and none fails, the same as on 3.12.16. The ones that need containers were left out, and 286 skip themselves on both.
- **The entry said what to read, and not what to do if the answer is still no.** It does now: the same run once, with the release of that day.

**BV3. The remote-debug interface: rightly carried.** Python's own guide says the same as the review: it needs the rights that any debugger needs, and opens no new way in. My advice for stage 2 is off, since nobody debugs a served process that way. **There is a simpler way than a name that is passed on:** the interpreter's own switch, in each fixed command line. I tried it with the pinned Gunicorn, and the process that serves has it off.

**BV4. The four governing files are approved.** Each changes in one line, by the version and the command's name alone, compared by script. `AGENTS.md` and the charter name no version. My own search finds 3.12 nowhere else that somebody works from today.

## 2. AC2's brief, revision 3

**BV5. Approved, with the words of section 5.** I held every new sentence against the code at `e7f47545` and against the brand's files. The lines it cites, the 925 names and the 539 hold. So do D8, D9, D10, step 4's save, the time of the next change and the rule on which source wins. Your questions to the brand are the right ones.

**BV6. A new consent text does hide a member.** D3 says that it hides nobody by itself, and that the profile shows until the next save. The profile's own state does stay `visible`. But discovery reads the consent itself. From that moment nobody is shown the member, and the member's own pages of people are refused. A case of the proof holds both (`predicates.consent`).

- **The page's rule is right all the same:** it claims neither. So nothing that the brand drew has to change.
- **Whoever builds on the reason would build on something false,** AC3 above all. The words put it right in D3 and in the carried-items file, and AC3 gets a line.
- **I read that sentence in the carried-items file for DM-132, and passed over it.**

**BV7. The brief does not say when sign-up is over.** D3 has two rules, and one state meets both. The step is the first one that is open; and something that lapses later brings the member's page. When somebody's only photo is refused, the photo is what is open, for a new person and for a member of a year alike, and `completion` says no more than that. AC2-A builds the choice between the two rules, so it is settled now.

- **By the first rule alone,** the member of a year would land on step 7, with no way to their own page or to taking back a consent, and later to their conversations.
- **So sign-up ends at a point that the server shows:** once the upload of a first photo was asked for. The version of the photos' collection is 1 until then, and never 1 again. After that a new start opens the waiting page, or the person's own page with what is missing at its top.
- **In the same run nothing changes:** the waiting page leads a new person back to step 7, with the state that Nathan approved there.
- **"Once" follows the same line.** As written, a member who corrects a birth time months later would be told again that their profile is ready.
- **And nobody could sign out during sign-up.** The brief and the drawings have a way out for a date under 18, for a restricted account and on the member's page. The pages of sign-up take the place of the one that has it today. So whoever signed up with a wrong address could not leave; and on a phone, where the way stops at the photo until P09.2, nobody could.

**BV8. D12's new point is right.** The server refuses exactly those saves. Three things belong to it:

- **The answer names no set.** It is `invalid_request` or `forbidden` and no more. So the app finds the set itself, before it sends.
- **A save that goes again by itself is built from the sets just read.** With the older ones it could undo what a new answer has moved, which is what BS8 keeps step 4 from doing.
- **A field that may not be narrowed has no choice to offer,** at step 4 too.

Smaller, each in the words: what `forbidden` means at a "show me" save; a version that also moves when the consent for the private fields is taken back; what a sign-out at step 3 opens; a home in P07 for the words on more than one correction; and a line of D11 that the drawings have overtaken.

## 3. Held from before

**BV9. "Looking for" keeps its switch,** as you propose. OD-60 gave each of the four fields one, and OD-114 changed what people start with, not that. The sets stay stored, so switching it on again puts them back in force. And with few members at the start, it is a quick way to show people more people.

- **The app may then not promise what no longer holds.** Step 2 says that people see those who look for the same thing. While the switch is off, that sentence is left out.
- **P07's page owes the other three the same warning,** and gender above all. With gender's switch off, whoever chose to meet women alone is shown to men.

**BV10. PF02.**

- **The five places are right.** AM18-27 and AM18-28 also belong in the last row of section 6, by their own words: each had its prevention written down a day or less before. That makes 20.
- **The sentence for R56: yes,** with "before it is proposed", which is when it helps. It gets a check and a line on what changed. My own rule in BT5 had the same fault, so I hold mine to it too.

## 4. The terms

**BV11.**

1. The words of section 5 go in by script, with your next commit. They are Markdown alone, so M10's code head stays `c808ca0d`.
2. M10 merges once the run on that last head has passed, fourteen of fourteen, and Codex has read it or refused for its limits (OD-100). It comes back to me only if something other than Markdown changes.
3. Then Nathan pastes the setup script into both app environments, and into his Codex environment if he uses it for the app.
4. AC2-A's prompt follows, with no second read of the brief. The session first says which Python it has. If that is not 3.14.11, it runs `main`'s setup script itself and says so.
5. Come back before AC2-A builds the step if the version of the photos' collection cannot carry BV7's rule.
6. The request to the brand goes once, with its third point. No prompt waits for that one.

## 5. The words

Each old passage occurs once in its file at `9278a3ed`. The pairs can go in in this order.

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**BV6, what a new consent text does (D3):**

> ```
> A consent whose text is new hides nobody by itself: the profile shows until the member's next save, which finds the lapse (SV2's D9). So the page names what is missing, and says that others see the profile, or that they do not, only by `visibility`, and for a new consent text says neither (the interface standard, MP-3).
> ```
> ```
> After a new consent text the profile's state stays `visible` until the next write that checks the requirements again (SV2's D9; `recompute.py`). A "show me" save is none. **Other people stop seeing it at once all the same:** discovery reads the consent itself, so it shows the member to nobody, and refuses them its own pages (`glow_discovery/predicates.py`, CONSENT; the case `predicates.consent`). So the page names what is missing, and says that others see the profile, or that they do not, only by `visibility`. With a new consent text it says neither, whatever `visibility` holds (the interface standard, MP-3).
> ```

**BV7, where sign-up ends (D3):**

> ```
> brings the member's page with what is missing at its top, and not the whole path again.
> ```
> ```
> brings the member's page with what is missing at its top, and not the whole path again.
> - **Sign-up is over once the upload of a first photo was asked for, and the server shows it:** the version of the photos' collection is 1 until then and above 1 for good, also after a photo is removed (`media.py`, `collection_version`). Until then the app opens the first open step. From then on a start or a sign-in opens the waiting page while only Glow's own work is left, and the member's page otherwise. Without this, a member whose only photo was refused or removed would land on step 7, with no way to their own page or to taking back a consent. Until AC2-C has built that page, the app opens the step instead. **In the same run the waiting page still leads back to the step:** to step 5 for birth details that gave no chart, and to step 7 for a photo that was not approved (the interface standard, sections 4.5 and 4.1, SU-7).
> - **Every page of sign-up has a way to sign out, and so has the waiting page.** It never looks like the main thing to do. Today the signed-in page has it (`src/account/screens.tsx`), and these pages take that one's place; on a phone the way stops at the photo until P09.2. Once AC2-C has built the member's page, the waiting page leads there too.
> ```

**BV8, the versions (D5):**

> ```
> which a save of "looking for" can move too (SV2-S, D2);
> ```
> ```
> which a save of "looking for" can move too (SV2-S, D2), and which taking back the sensitive-fields consent moves, with those of the two private fields;
> ```

**BV8, what `forbidden` means (D5):**

> ```
> at the two private fields, no consent for them; at a resume, something missing |
> ```
> ```
> at the two private fields, no consent for them; at a "show me" save, one of those two narrowed without the current consent (D12); at a resume, something missing |
> ```

**BV7, "once" (D11):**

> ```
> - **"Once" means: when the profile becomes ready while the app runs,** also if it was in the background meanwhile. The app keeps no progress (D3), so whoever closed it while waiting does not see that page, and finds the same rows on the member's page.
> ```
> ```
> - **"Once" means: when the profile becomes ready in the run of the app in which the person finished the steps,** also if the app was in the background meanwhile. A member whose profile comes back later, with a new photo or a corrected birth time, does not see it again. The app keeps no progress (D3), so whoever closed it while waiting does not see that page either, and finds the same rows on the member's page.
> ```

**BV8, a held set that stands in the way (D12):**

> ```
> A held one can stand in the way: narrowed on a field that may no longer be narrowed, or with a value that has been retired. The server then refuses the save, except where "looking for" holds just the member's own answers (SV2-S, D4). The page asks for that set anew, and says which it is. **So can a consent whose text is new:** with orientation or relationship status narrowed under the older text, the server refuses every such save (`sensitive_consent_required`; DM-55), also one about another field. The page then offers the new text, or that set back at everyone.
> ```
> ```
> **A save that the app sends again by itself after `stale_version` is built from the sets just read,** never from the ones before: those could undo what a new answer to "looking for" has moved. A held one can stand in the way: narrowed on a field that may no longer be narrowed, or with a value that has been retired. The server then refuses the save, except where "looking for" holds just the member's own answers (SV2-S, D4). **It answers `invalid_request` and names no set,** so the app looks before it sends, by the catalog (`narrowable`, `retired_values`). The page says which set it is and asks for it anew; one on a field that may no longer be narrowed can only go back to everyone. **So can a consent whose text is new:** with orientation or relationship status narrowed under the older text, the server refuses every such save (`forbidden`; DM-55), also one about another field. The app sees that beforehand too, by the version that the member accepted. The page then offers the new text, or whichever of the two is narrowed back at everyone.
> - **A field that may not be narrowed has no "show me" choice** (the catalog's `narrowable`; OD-60). With gender's switch off, step 4 shows the ages alone, and saves everyone. **While "looking for" may not be narrowed, no page says that people see those who look for the same thing,** since the server then passes over that rule (DM-135).
> ```

**BV8, a line that is done (D11):**

> ```
> - **The brand's flow changes with this,** in its order and by the new questions (D15).
> ```
> ```
> - **The brand has drawn it so** (D15).
> ```

**BV7, what is asked of the brand (D15):**

> ```
> - **Two things are still asked of the brand, before AC2-C's prompt:** the words of the sheet that takes back the onboarding consent, with the place that opens it (D9); and the words for a thing missing other than a photo or a new consent. The manager asks Nathan once, for both.
> ```
> ```
> - **Two things are still asked of the brand, before AC2-C's prompt:** the words of the sheet that takes back the onboarding consent, with the place that opens it (D9); and the words for a thing missing other than a photo or a new consent. **A third holds up no prompt:** where the way to sign out stands in sign-up and on the waiting page, and where the waiting page leads to the member's page (D3). The words for both exist. Without an answer the session places them, and lists them in its record for the brand. The manager asks Nathan once, for all three.
> ```

**BV7, AC2-A's check 2:**

> ```
> **After that step `looking_for_follows` is still true,** for both.
> ```
> ```
> **After that step `looking_for_follows` is still true,** for both. A member who removed their only photo, or took back their consent, is at their own page on a new start, and at no step (D3).
> ```

**BV7, AC2-B's check 2:**

> ```
> 2. Stopping at each step and signing in again opens that step.
> ```
> ```
> 2. Signing out from each step's own page and signing in again opens that step. From step 3 before its save it opens step 2, whose answer waited in memory (D11).
> ```

**BV8, AC2-B's check 9:**

> ```
> No page of sign-up names one of the ten categories.
> ```
> ```
> No page of sign-up names one of the ten categories. With gender or "looking for" not narrowable, steps 2 and 4 say and offer only what then holds (D12), by a test.
> ```

**BV8, AC2-C's check 7:**

> ```
> 7. A save of one "show me" set leaves the other three as they were, and `looking_for_follows` too. A save that the sensitive-fields consent's new text refuses says so, and offers D12's two ways on.
> ```
> ```
> 7. A save of one "show me" set leaves the other three as they were, and `looking_for_follows` too, also when the app sends it again after `stale_version`. A held set that stands in the way, by a retired value, by its field's switch or by the sensitive-fields consent's new text, is named before anything is sent, with D12's way on.
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BV2, Gunicorn:**

> ```
> Read what the release of the day declares, and its notes on 3.14.
> ```
> ```
> Read what the release of the day declares, and its notes on 3.14. **It is the only one of the server's twelve packages that does not declare 3.14** (PyPI, DM-135), and its makers test it on 3.10 to 3.13. Its own tests for 26.2.0, run by the Dev Manager on 3.14.11 on 27 December 2026, all pass: 2,144, as many as on 3.12.16, without those that need containers. If the release of the day still does not declare 3.14, the same run is made once with it.
> ```

**BV3, the remote-debug interface:**

> ```
> Decide whether the servers start with it off (`PYTHON_DISABLE_REMOTE_DEBUG`). The composed server passes on named variables alone, so the name has to be added there.
> ```
> ```
> **Recommended: both servers start with it off** (DM-135), since nobody debugs a served process that way. The interpreter's own switch does it: `-X disable-remote-debug`, before `-m gunicorn` in each fixed command line. So no name has to be passed on, and nobody who deploys has to remember it. Tried with Gunicorn 26.2.0 on 3.14.11: the process that serves then has it off (`sys.is_remote_debug_enabled()`). It is one lock more and no boundary, since the server's own user can still use the system's own debugger.
> ```

**BV9, for P07, the switch:**

> ```
> that people are then shown to each other whatever they look for (SV2-S C2's delta review, N6).
> ```
> ```
> that people are then shown to each other whatever they look for (SV2-S C2's delta review, N6). **The field keeps its switch** (OD-60; DM-135). The page says the same of the other three, and of gender above all: with its switch off, whoever chose to meet women alone is shown to men. P07's brief says how members who narrowed a field learn that their choice does not hold for now.
> ```

**BV8, for P07, the number of corrections:**

> ```
> A version that moves with that step's change would close both.
> ```
> ```
> A version that moves with that step's change would close both. **And the app's approved lines fit one correction alone** (AC2's brief, D10), so the brand writes the others before more than one is published.
> ```

**BV6, the entry it came from:**

> ```
> **a consent whose text is new hides nobody until the member's next save** (D9 of SV2's brief), so the server can say `visible` and `consent` missing together. The page claims neither;
> ```
> ```
> **after a new consent text the profile's state stays `visible` until the next write that checks the requirements again** (D9 of SV2's brief), so the server can say `visible` and `consent` missing together. Discovery hides such a member at once (`predicates.consent`; put right in DM-135). The page claims neither;
> ```

**BV6, for AC3:**

> ```
> and it puts the tab bar around the member's page of `server` mode, which AC2 builds without one (its D13).
> ```
> ```
> and it puts the tab bar around the member's page of `server` mode, which AC2 builds without one (its D13).
> - **From DM-135:** a member whose accepted consent text is no longer the current one is shown to nobody, and discovery's pages answer them `forbidden` (`predicates.consent`), while their profile still says `visible`. AC3's pages then show the new text, and not an empty list.
> ```

### GAPP-PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**BV10, R56's sentence:**

> ```
> it does not call them "the same results".
> ```
> ```
> it does not call them "the same results". A rule that is to judge runs by a count is tried, before it is proposed, on made-up results with no difference between the sides, and says how often chance alone meets it and what size of effect it can see.
> ```

**BV10, R56's check:**

> ```
> - **Check:** each run's counts are stated.
> - **Sources:** AM5-21, AM18-25.
> ```
> ```
> - **Check:** each run's counts are stated; a rule that judges runs stands beside the two figures of its own trial.
> - **Sources:** AM5-21, AM18-25.
> - **Changed:** AM18-25 added the rule that judges runs (DM-135).
> ```

**BV10, two more in a row of section 6:**

> ```
> | A logged prevention not run at its next use | 18 | AM8-13, AM8-22, AM10-17, AM10-18, AM11-03, AM11-07, AM11-27, AM11-29, AM12-43, AM12-47, AM13-02, AM13-10, AM13-20, AM14-05, AM15-10, AM15-14, AM16-01, AM18-17 | Each rule's check (section 2): R01, R07, R11, R25, R38, R40, R68; R69 |
> ```
> ```
> | A logged prevention not run at its next use | 20 | AM8-13, AM8-22, AM10-17, AM10-18, AM11-03, AM11-07, AM11-27, AM11-29, AM12-43, AM12-47, AM13-02, AM13-10, AM13-20, AM14-05, AM15-10, AM15-14, AM16-01, AM18-17, AM18-27, AM18-28 | Each rule's check (section 2): R01, R07, R11, R25, R38, R40, R53, R54, R68; R69 |
> ```

**BV10, the line on what is folded in:**

> ```
> After that read: AM18-25 into R56, whose words wait for the next consultation, AM18-26 into R54, AM18-27 into R53, AM18-28 into R54 and AM18-29 into R14, repeats (App Manager 18).
> ```
> ```
> After that read: AM18-25 into R56, which gains a sentence on a rule that judges runs; and AM18-26 into R54, AM18-27 into R53, AM18-28 into R54 and AM18-29 into R14, repeats; approved at `9278a3e` with the Dev Manager's words (DM-135; App Manager 18).
> ```

## 6. Notion

Read by ID, and right for `9278a3ed`: the rows of AC2, M10, M11 and SV2-S; the Dev Manager page's rows for DM-133 to DM-135; Implementation Control's bullets on the phase, the next items, `main`, the branches, the two managers and the mistakes log; and the register's copy, 118 rows of 118. I found no mismatch in them, and wrote nothing there.

## 7. What I read and ran

- **M10:** the consultation, the brief and the record, whole; the change but for the formatter's 28 files, which I compared by script; the served runtimes' entry; pull request 78 with its comments; and python.org's guide to the remote-debug interface.
- **AC2:** the brief whole, and its change since `e7f4754`; on `main`, the profile's operations, contract, fields, catalog, requirements and recompute, the photos' collection, the change limits, and discovery's predicates and settings; the app's account screens and routes; and the brand's interface standard 0.4, its decisions, its copy drafts and its notes on the drawings.
- **PF02:** its change since `a6fd6a7`, with the log's five entries; the counts of section 6, by script.
- **Run, in a clean environment:** the offline suites; the locks and the parsed code, by script; every package of the server's lock at PyPI; Gunicorn's own tests on two Pythons; its served process with the switch and without; and the area names.
- **Not run:** the database suites, the image and the journey, which I read from CI; and the setup script, which I read whole and did not run at this head.

Status: complete
