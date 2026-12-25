# DM-127: AC1-A's pre-merge read (PR73), the app's look

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 25 December 2026, for App Manager 17. Nathan carries it.
- **Read at:** `b4b71e3afd3e268cc8aa84f0067c83183531f15d` of `claude/practical-maxwell-nw906f`. Its code is AC1-A's, `04745d1`.
- **Verdict: PR73 may merge on this read, with no change to the code,** on BN6's terms.
- **The governing Markdown is approved:** PF02 and the manager workflow's step 3, with the words of BN4 and BN5.
- **Eleven pairs of words** go in first (section 4). They need no further read by me.
- **Nothing here waits for Nathan.**

## The answers

| Question | Answer |
|---|---|
| 1.1 The bar under the one stack | **Right.** It also keeps the people behind a tab from staying mounted |
| 1.2 Who sees it | **Right for now.** D5 has to say "lacks nothing else" (BN1). And before the buttons that repeat a tab go, the members who have no bar need another way (BN2) |
| 1.3 A pause counts from the press | **Yes, that is what BM4 means,** on the samples. It must not go over to the server as it is (BN1) |
| 1.4 The five first screens | **Right** |
| 1.5 No member-facing word changes | **Right.** Production copy goes with each screen's item |
| 2.1 The seven nits | **Agreed, the first one too:** by my own run it is one word, in a notice that no member will see. Five points change homes (BN2) |
| 2.2 AC1-B's three points | **They need no other read, but one of them would have stopped its session** (BN3) |
| 2.3 The Mobile job's limit | **Agreed:** merge first, and AC1-B raises it. BN6 says what happens if a run is stopped before that |
| 2.4 The four advisories | **Agreed.** My own export for both platforms holds none of the twelve small packages |
| 2.5 Back, and the slide | **Agreed, but they are AC3's** (BN2) |
| 2.6 Pictures for Nathan | **The line is right** |
| 2.7 The words of a reading | **Leave them out of what he pastes** (BN4) |
| 2.8 PF02 | **Right as written:** the nine places; the counts 23, 23, 19 and 11 with the other fifteen; and all 319 mistakes, each placed. R14 and R68 gain words (BN4, BN5) |
| 2.9 The merge | **Yes** (BN6) |

## 1. What was mine

- **C1 comes from BM4.** It said "one whose profile is paused", and not from when, nor what holds for a paused member who lacks something. Your prompt had to settle both.
- **The first nit's gap is in my words too.** BM10's check 14 asks for text at 200% and says nothing of the letter spacing, which Android scales with it.

## 2. The conditions, and why

**BN1, a pause that failed (D5, C1).**
- **C1 is right for what it is built on.** The sample store closes Discover from the press, so two tabs are the true picture. That is BM4's own reason.
- **With the server it is not so.** I ran a pause that fails, in a browser. The profile then says "Visibility: blocked" and "Your profile is currently unavailable to others". On the samples that holds. The server saves a pause in one transaction (`set_visibility`, `services/api/glow_profiles/operations.py`), so one that failed leaves the profile where everyone sees it. A member who wants to hide would believe that they are hidden.
- **The carried entry has it the wrong way round:** "the pause was not saved but still holds". So it is written anew, for the item that builds the real profile, and D5 says that its rule is for the samples.
- **Nothing waits for it.** That text is on `main` before AC1-A, on made-up people.

**BN2, five points in the wrong home, and the members who have no bar.**
- **PF01 §8 has AC2 as "onboarding to a visible profile" and AC3 as "discovery to conversation".** The points on Recommended's buttons, on where back goes and on how a press moves are under AC2, "with the first tab's real screens". Those are AC3's. The failed pause, and the member left `incomplete`, are under AC3. Both are about the profile sample, which AC2 replaces. No item's deliverables name the pause control, so AC2's brief says who builds it.
- **One entry is missing.** Today every screen keeps the buttons that repeat a tab, so a member who sees no bar loses nothing. AC2 and AC3 take those buttons away. Then a member with matches, whose photo is taken back, has neither. A restricted one could not reach Matches to end a connection. So the brief that takes the first button away says what they have instead.

**BN3, AC1-B's check 14.**
- **The table's row would have stopped the session.** It has `rendered/look.spec.ts` look for split words. I made that change on a copy. The case fails on its first screen: on the notice's "DEVELOPMENT", whose file is not among AC1-B's, and on the sample addresses, which no screen could fit. With the letter spacing doubled and nothing else, it passes.
- **"Split" needs a measure.** At that size an address, or a long word in a title, is wider than the page, whatever the screen does. So the rule is that no word is split which would fit across the page.
- **The check itself now says it,** since a prompt and a review are written from the checks.

**BN4, the reading.**
- **The sentence has worked twice.** But it asks each session to set aside what its own tool has just told it.
- **No session needs the header.** In AC1-A's three prompts the text under the line repeats what the session has to know, and the word stands above the line and nowhere below it. So the text to paste begins there, and nothing is switched on. The sentence stays, for a file that is pasted whole all the same.

**BN5, R14.** AM17-16's entry says that a platform's mechanism is read in the installed source, and that R14 stands. But R14 names a function, a DTO, a setting and a reviewed rule, and no platform. One sentence adds it.

**BN6, the merge.** PR73 merges with no further read when all four hold:
1. No file but Markdown changes after `04745d1`.
2. What is added after `b4b71e3` is section 4's words, this report and its dispositions, the records, and the mistakes log with its places in PF02.
3. The run on the final head passes whole, thirteen of thirteen jobs.
4. Codex has been asked once for the final head, by marking PR73 ready. A refusal on its usage limits does not block (OD-100). A finding in a correction class comes to me.

**If a run is stopped at the Mobile job's limit,** on PR73 or on `main` after it, this read is the review that OD-21 asks for, on one condition: the job's log shows that the first Chromium install ran out its ten minutes and that nothing else had failed. You record it. On PR73 the record's own commit is the next try; on `main`, AC1-B's merge is. Any other stop comes to me. Nobody is asked to run anything again (OD-58).

After the merge: the receipt, the prune, and AC1-B's prompt. It needs no read by me first.

## 3. What I checked and found right

- **The change, read whole:** each changed module, the token script, the new tests and the rendered cases. It has 56 files outside `docs/`, every one an owned path. No store, adapter or guard is changed, and no earlier test.
- **`tabsFor`.** By `publish` in the profile store, a visible profile with nothing missing that cannot be discovered is one whose pause was asked, or whose member's account or session is not active. The rule asks for the account and the session by itself, so only the pause is left.
- **The first nit.** I looked for split words on 25 screens and states at 320 points and 200%, on `main`'s code and on this, with the letter spacing as it is and doubled. One word is split now that was not before and that would fit across the page: "DEVELOPMENT", with the spacing doubled.
- **A clean install from the lock:** types, lint, the 715 unit tests, and the export for both platforms. Neither bundle holds a parser that the advisories are about, nor the icon set's package.
- **The claims about Android,** in the installed source: letter spacing is scaled with the text; a weight is applied to a face that was loaded as the app runs; and `expo-font` registers its faces so.
- **The sources.** The hashes of the four typefaces and of the logo's file are those that I gave.
- **What becomes public.** I compared every run of eight words that PR73 adds with the brand's folder. It holds the token values, the logo's angles, the measures and a few working phrases, and no sentence of the brand's standards.
- **DM-126's words:** the 43 pairs and the addendum's five are in as given.
- **The runs:** 51812906456, 51814892902, and 51819933148 on `b4b71e3`, which has finished since you wrote. Thirteen of thirteen jobs each; the last with 1,108 contract tests, 715 unit tests and 116 rendered cases.
- **PR73:** a draft, with no review, comment or thread.

## 4. The words

Each old passage occurs once in its file at `b4b71e3`. Old first, then new.

### The brief, `docs/planning/ac1-app-foundation.md`

**BN1, D5:**

> ```
> and one whose profile is paused, with the second and the third, since the first one's screens are closed to them today. **A profile counts as paused from the moment the member asks for it** (C1), as the app's own store has it, so a pause that is being saved, or that failed, keeps the two tabs. Nobody else does.
> ```
> ```
> and one whose profile is paused and who lacks nothing else, with the second and the third, since the first one's screens are closed to them today. **A profile counts as paused from the moment the member asks for it** (C1), as the sample store has it, so a pause that is being saved, or that failed, keeps the two tabs. That is for the samples. With the server, a pause that failed has hidden nobody, so AC2 goes by the server's answer (DM-127). Nobody else sees the bar.
> ```

**BN3, AC1-B's check 14:**

> ```
> 14. The six screens hold at 320 points with text at 200%, with targets of 48 points, the focus on the title and on an error, and every colour and text style from AC1-A's.
> ```
> ```
> 14. The six screens hold at 320 points with text at 200%, and its letter spacing doubled with it, as on Android (DM-127): no word is split in two that would fit across the page. They have targets of 48 points, the focus on the title and on an error, and every colour and text style from AC1-A's.
> ```

**BN3, the table's row:**

> ```
> AC1-B: check 14 doubles the letter spacing with the text, as Android does, and looks for a word that is split in two, on its own six screens and in `rendered/look.spec.ts`;
> ```
> ```
> AC1-B: check 14, on its own six screens. `rendered/look.spec.ts` doubles the letter spacing too, and does not look for split words (DM-127): the screens with samples have some today, among them the notice's "DEVELOPMENT" (`src/components/ui.tsx`, not a path of AC1-B's) and the sample addresses, and they go with the samples;
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BN1, BN2, in "Carried to AC2's brief":**

> ```
> - **From AC1-A's record** ("Limits, deviations"; 25 December 2026): a tab takes the place of a tab, so back from a tab's first screen leaves the app, and no text says what it should do; the token for a saved or completed state is not used, since the stores give one untyped line for all news; and some of the small headings above a section are longer than the brand's standard likes, which goes with the production copy.
> - **From AC1-A's exact-head review** (findings 6 and its third answer; 25 December 2026): Recommended draws a primary button on each card and another for the next page, where the brand's colour standard asks for fewer (`apps/mobile/src/interactions/controls.tsx`, line 36); and a tab press will probably slide on a phone, as a push or a pop does, since the stack animates a replacement as a push. Both with the first tab's real screens.
> ```
> ```
> - **From AC1-A's record** ("Limits, deviations"; 25 December 2026): the token for a saved or completed state is not used, since the stores give one untyped line for all news; and some of the small headings above a section are longer than the brand's standard likes, which goes with the production copy, AC3's too.
> - **A pause that was not saved hides nobody** (AC1-A C1's report; DM-127). The sample store counts a member as paused from the press, and after a pause that failed as well: Discover closes, two tabs show, and the profile says "Visibility: blocked" and "Your profile is currently unavailable to others" (`apps/mobile/src/components/profile-controls.tsx`, `ProfileVisibility`). With the server that is false. A pause that it refused, or that never reached it, leaves the profile where other people see it, and the member would believe that they are hidden. So the real profile goes by the server's answer. While a pause is being saved, it says so. After one that failed, it says that the profile is still shown, and offers the pause again. With no answer, it asks the server before it says either. The bar and Discover follow the same answer. No item's deliverables name the pause control yet (the M09 record, P-01), so AC2's brief says who builds it.
> - **From AC1-A's exact-head review** (25 December 2026; on `main` before it): a member who withdraws consent, saves their profile and consents again stays `incomplete` with nothing missing. Discover stays closed, no tab shows, and only saving the profile again leads out (`apps/mobile/src/profiles/fixture-adapter.ts`, line 161). AC2 replaces that sample; its brief checks that the server's own recompute leaves nobody there.
> - **Before a button that repeats a tab goes** (DM-127; for AC3 too). AC2 and AC3 take those buttons away as they rebuild each screen (AC1's D5). Some members see no bar, and reach the screens under it by those buttons alone: one in onboarding; one who lacks something again, such as a photo taken back or a consent withdrawn, paused or not; and a restricted one, who must reach Matches to end a connection. So the brief that takes the first such button away says how each of them still gets there: by the bar, whose rule is `tabsFor`, or by a button that stays.
> ```

**BN2, in "Carried to AC3":**

> ```
> - **From AC1-A C1's report** (25 December 2026): after a pause that failed, the profile says "Visibility: blocked" and asks the member to review the remaining requirements, though none is missing (`apps/mobile/src/components/profile-controls.tsx`, `ProfileVisibility`). Nothing says that the pause was not saved but still holds, and only another pause and then a resume lead out. The real profile screen says which it is, and offers the way back.
> - **From AC1-A's exact-head review** (25 December 2026; on `main` before it): a member who withdraws consent, saves their profile and consents again stays `incomplete` with nothing missing. Discover stays closed, no tab shows, and only saving the profile again leads out (`apps/mobile/src/profiles/fixture-adapter.ts`, line 161). AC3 retires that sample; its brief checks that the server's own recompute leaves nobody there.
> ```
> ```
> - **From AC1-A's record and its exact-head review** (25 December 2026; DM-127), with the first tab's real screens, which are AC3's: Recommended draws a primary button on each card and another for the next page, where the brand's colour standard asks for fewer (`apps/mobile/src/interactions/controls.tsx`, line 36); a tab takes the place of a tab, so back from a tab's first screen leaves the app, and no text says what it should do; and a tab press will probably slide on a phone, as a push or a pop does, since the stack animates a replacement as a push.
> ```

### AC1-A's record, `docs/testing/evidence/2026-12-25-ac1-a-look.md`

**BN2, under the review's dispositions:**

> ```
> **Next:** DM-127, the Dev Manager's pre-merge read.
> ```
> ```
> **DM-127 changed five of these homes,** by PF01 §8, where AC2 is "onboarding to a visible profile" and AC3 "discovery to conversation". Recommended's buttons, where back goes from a tab, and how a tab press moves are AC3's. The pause that failed, and the member left `incomplete`, are AC2's. The rows above keep what was written first.
>
> **Next:** DM-127, the Dev Manager's pre-merge read.
> ```

### The manager workflow, `docs/planning/manager-workflow.md`

**BN4, step 3:**

> ```
>    - **The words of the reading ask for nothing** (AM17-15). Claude Code switches a mode on when its name stands anywhere in a pasted message, and the reading always names one. So the header says, just before the reading: "**The words of the reading ask for nothing:** a mode that they name is not switched on by standing here."
> ```
> ```
>    - **The reading is not in what Nathan pastes** (AM17-15; DM-127). Claude Code switches a mode on when its name stands anywhere in a pasted message, and the reading always names one. So the text to paste begins under the header, after the file's first `---` line, and the manager's message gives Nathan the reading's result above it: the model, the level, and whether the mode is on. The header keeps the whole reading, under a sentence for a file that is pasted whole all the same: "**The words of the reading ask for nothing:** a mode that they name is not switched on by standing here."
> ```

### PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**BN5, R14's rule:**

> ```
> read its signature and docstring, the DTO's properties or the rule's text, and cite the line. Before proposing a change to stored data,
> ```
> ```
> read its signature and docstring, the DTO's properties or the rule's text, and cite the line. What a platform or an installed package does is read in the installed source, and not told from memory of its documentation. Before proposing a change to stored data,
> ```

**BN5, R14's "Changed":**

> ```
> - **Changed:** 1.9 added the missing behaviour, the search for readers, writers and callers, the whole route and the journey.
> ```
> ```
> - **Changed:** 1.9 added the missing behaviour, the search for readers, writers and callers, the whole route and the journey. AM17-16 added the platform and the package (DM-127).
> ```

**BN4, R68's rule:**

> ```
> In a prompt's header the reading stands under a sentence that its words ask for nothing.
> ```
> ```
> In a prompt's header the reading stands under a sentence that its words ask for nothing, and the text that Nathan pastes begins below the header.
> ```

**BN4, R68's check:**

> ```
> `grep -c 'The words of the reading ask for nothing' <prompt>` prints 1;
> ```
> ```
> `grep -c 'The words of the reading ask for nothing' <prompt>` prints 1, and `sed '1,/^---$/d' <prompt> | grep -ci ultracode` prints 0;
> ```

## 5. What I tell Nathan

He is asked nothing. He hears that the new look may merge. He hears that if pausing a profile fails, the test app says that the profile is hidden; that this is harmless on made-up people and would be wrong with real ones; and that it is now written down for the item that builds the real profile. And he hears that the text he pastes into a session gets shorter, since the scoring table stays out of it.

## 6. Notion

- **It agrees with `b4b71e3` in what I read:** the rows of AC1, SV5, AC2, AC3, P09.2 and P09.3; what Implementation Control says of DM-127, AC1-A and PR73; the Dev Manager page's rows for me and DM-127; DM-126's private page; and the register copy, 107 rows in each. The same nine rows differ in wording as at DM-124.
- **No mismatch.** I searched the two long pages for these entries, and did not read the rest.

## 7. What I read and ran

- **Read whole:** the consultation; the exact-head review; AC1-A's record; both session prompts and the review's prompt; the code's diff from `ff444fc`, but for the generated token values, the lockfile and the licence texts, which I read in part; the diffs since `f51798d` of the brief, the carried-items file, the app's guide, PF02, the manager workflow, the mistakes log, the register, the review log and the handoff.
- **Read in part:** the profile and onboarding stores, the route guard, and the server's `set_visibility`; PF01 §8; the M09 record's section 4.3; the brand's rule on large text, whose other standards I read for DM-126; React Native's and `expo-font`'s Android source.
- **Ran, with no database,** in an empty environment, on exports of `b4b71e3` and of `main`'s code: the checks above; the store through a failed pause and through the member left `incomplete`; a web export of each and a browser on it; and the 320-point case of `rendered/look.spec.ts` in three forms, its own, with the letter spacing doubled, and with the look for split words.
- **Not run:** the whole rendered suite, which passed in the three runs above; a phone or a simulator. What I say of Android is from source. The npm advisories are as the record and the review give them.
- **The trusted classifier,** from `main`: `"full": true`.
- **GitHub,** `GET` only: PR73, the runs with their jobs, the last Mobile job's log, and the branches.
- **Environment** (names only): none of the six forbidden names is present. I called no provider, database, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub but this branch.

Status: complete
