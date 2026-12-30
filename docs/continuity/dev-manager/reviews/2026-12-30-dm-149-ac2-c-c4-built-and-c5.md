# DM-149: C4 holds, form A is not enough, and the sheet says only what was read

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 30 December 2026, for App Manager 20. Nathan carries it.
- **Read at:** `b5f9bd708a018fdde6e30a0108bd323a279d2319` of `claude/practical-maxwell-nw906f`; the code is that of `b72c4f86a640b5f198c2f5eb2cf44055026d6bd6`.
- **C4 holds** (CK1).
- **The line: not form A.** With it the sheet still says "Nothing was removed." untruly, once the app has read the consent between two presses, and at a third press. Two of the four refusals in C5's own list of cases lead there (CK2).
- **What I ask for instead** adds no condition and no new line: the sheet says what was read, and nothing of the two answers (CK2).
- **C5's prompt may go to Nathan** once section 5's words are in it, and your own trial of this form stands behind it (CK4). It needs no further read of mine.
- **The way to the merge: right** (CK5).
- **For Nathan:** a line that he approved on 26 December goes from this sheet, and one that he approved on 29 December for the other consent's sheet stands there. If he would rather keep the first, he says so before C5 starts, and it comes back to me. Nobody is affected, since nothing is served.
- One more point is in the relay message alone.

## The answers

| Question | Answer |
|---|---|
| 1, the line | **Not A.** Where the consent was read and stands: "That did not save. Your consent still stands. Try again.", always. Where it could not be read: "Glow cannot tell yet whether that was saved. Try again." (CK2). D13 gets other words (CK3) |
| 2, C5's prompt | **Yes, with section 5's words** and your trial of them (CK4) |
| 3, the way to the merge | **Right** (CK5) |
| PF02 | **Approved,** AM20-11 to AM20-13 (CK6) |

## 1. C4

**CK1. C4 holds.** Its code is the three lines that I had tried for DM-148, and two comments. CJ2 and CJ3 are closed as they were asked for. What is left is what CJ3 had not asked (CK7).

## 2. The line

**CK2. Form A mends two presses, and no more.** It compares the consent at the end of a press with the one that was held as that press began. That one moves. In each row the first press took effect, its answer was lost, and the consent was given again on another phone:

| What comes then | `b72c4f86` | With A | What I ask for |
|---|---|---|---|
| They come back to this phone, and the app reads the consent. They press again, and Glow answers | "Nothing was removed." | **"Nothing was removed."** | "Your consent still stands." |
| They press again, and Glow refuses by `policy_unresolved` or `provider_unavailable` | "Nothing was removed." | "Your consent still stands." | "Your consent still stands." |
| After that they press a third time, and Glow answers | "Nothing was removed." | **"Nothing was removed."** | "Your consent still stands." |

- **The first row is the likeliest way there.** Whoever agrees again on another phone comes back to this one afterwards, and the app reads the consent as it comes to the front.
- **The third row is in C5's own list,** which says that the next press takes the consent back then. After these two codes it does not. The earlier command stays the one to send, and Glow knows it and answers with what it holds. The press after that takes the consent back.

**The sheet has a second line of this kind.** Where Glow refuses, and the consent cannot be read after that, it says "Glow could not check what it holds, so it saved nothing more. Your answers are kept. Try again." On a sheet that removes two answers, that says that they are still there.

**Held against what had happened at Glow since the sheet opened,** in random orders of two to seven events on both consents' sheets:

| | Presses | "Nothing was removed.", untrue | "Your answers are kept.", untrue |
|---|---|---|---|
| `b72c4f86` | 49,003 | 1,581 | 1,000 |
| With A | 52,316 | 677 | 1,082 |
| What I ask for | 41,087 | 0 | 0 |

In them are answers that are lost, with the readings after them or without; eight refusals, each also with the reading after it failing; another phone that takes the consent back, gives it, or does both; the app back at the front; and the sheet or its page opened anew. The lines that say what holds were right in all of them.

**So the sheet says what was read,** as the onboarding consent's sheet does:

- the consent was read, and stands: `consent_stands`, always;
- it could not be read: `saved_unknown`, which this sheet says already while a press is in doubt. "That did not save. Try again." would not do there: in 5 of 38,328 presses it stood where their own earlier press had taken effect, and the app could not tell yet;
- all else stays as it is.

**Why not a better condition.** "Nothing was removed." says what has happened, and the app knows only what is held (D5). To say it rightly the app would have to keep since when the consent has not moved, over presses, readings and pages. "Your consent still stands." tells the same person what they need: it is not done yet.

**What it costs** is what your table says of B. "Nothing was removed." stands in the brand's list for this sheet (copy drafts 1.4, section 9, point 8; BD-24), and is then said nowhere. Its place is taken by a line that is approved for the other sheet (BD-26). C5's record lists that for the brand.

**On my copy** it is three names in `pressWithdrawPrivate`, and one line out of `copy.ts`: 4 lines more and 4 fewer outside tests. Eleven earlier tests state the old lines and take the new ones. All 1,987 pass then, and types and lint are clean.

**CK3. D13 gets other words than yours,** in section 5. They hold for every order of events, and need no "since the press began".

## 3. C5's prompt

**CK4. I read it whole,** ran its start gate at `b5f9bd70`, and held its quotes, paths and links against the repository. They are right. What changes, by section 5:

- Part 1: what is wrong, what the sheet says then, and the cases;
- which press takes the consent back, with one sentence for the carried entry;
- the earlier tests: eleven, and not none;
- the session's sweep, the reversals, and two more known rings.

**Yours to write anew:** the header's "The sweep behind it", from your own trial of this form (PF02-R25), and the level, by your own rule. If your trial shows anything else than section 2, it comes back to me.

## 4. The way to the merge, and PF02

**CK5. Right.** CG11 holds, with CH6's and CJ6's words, and with these:

- "C3 and C4" reads "C3 to C5", and "C1 to C4" reads "C1 to C5".
- **The review** also tries section 2's three rows, and a refusal whose reading fails, each on `b72c4f86` first.
- **Your sweep** runs once more on C5's head, with three presses and more in it, and the app back at the front between them.
- **"Its ten threads" reads "its threads".** They are eighteen by now, each with an answer, and none is resolved yet. The answer in the last one names form A, so it needs a line once C5 is in.
- **The governing Markdown** is what I read at `b5f9bd70`, with this report's words, and PF02's places that only repeat a rule.
- A nit is carried, and a further correction goes by the workflow's step 6, as before.

**The order from here:** the words, and your trial; C5's prompt to Nathan; C5; your verification; the one review; the merge. Then M12's brief, and AC3's.

**CK6. PF02: approved.** AM20-11 into R51 and R54, AM20-12 into R01, and AM20-13 into R54, with no rule changed. By script, all 410 entries of the log are named, and the 19 counts of section 6 are right.

**CK7. AM20-13 is mine as much as yours.** DM-148 says of the eight refusals that "each of the eight is told". I had tried them with nobody else acting, and had not asked what another phone can do between two presses, as R54 has it. C4 was built on that, and the untrue line came more often for it.

## 5. The words, as pairs

Each pair is the old passage, which stands once in its file at `b5f9bd70`, and the new one in its place.

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**CK3, what a line may say after a press (D13):**

> ```
> since Glow shows it by itself once nothing is missing.
> ```
> ```
> since Glow shows it by itself once nothing is missing. **The sheet that takes the private consent back says nothing of the two answers after a press,** neither that nothing was removed nor that they are kept: an earlier press whose answer was lost can have removed them (D5). It says that the consent still stands, as the onboarding consent's sheet does, or, where that could not be read, that Glow cannot tell yet.
> ```

### C5's prompt, `docs/ephemeral/2026-12-30-ac2-c-c5-prompt.md`

**What it is:**

> ```
> a correction of one line of the Glow app,
> ```
> ```
> a small correction of the Glow app,
> ```

**What came before:**

> ```
> The manager then found that it takes no fault of Glow's to meet it.
> ```
> ```
> The manager then found that it takes no fault of Glow's to meet it, and the Dev Manager found a second line of its kind on the same sheet.
> ```

**What to read:**

> ```
> `copy.ts`, `stands.test.ts` and `unsure.test.ts`.
> ```
> ```
> `copy.ts`, `stands.test.ts`, `refused.test.ts`, `fields.test.ts` and `unsure.test.ts`.
> ```

**How much it is:**

> ```
> Add no more than the points need: on the manager's copy it is one line changed.
> ```
> ```
> Add no more than the points need: on the Dev Manager's copy Part 1 is three names in one function, and a line taken out of `copy.ts` that nothing says any more.
> ```

**Part 1, its title:**

> ```
> ### Part 1. "Nothing was removed" only where the consent is still the one that the press stood on
> ```
> ```
> ### Part 1. The sheet of the private consent says nothing of the two answers after a press
> ```

**D13, in its quote:**

> ```
> since Glow shows it by itself once nothing is missing.
> ```
> ```
> since Glow shows it by itself once nothing is missing. **The sheet that takes the private consent back says nothing of the two answers after a press,** neither that nothing was removed nor that they are kept: an earlier press whose answer was lost can have removed them (D5). It says that the consent still stands, as the onboarding consent's sheet does, or, where that could not be read, that Glow cannot tell yet.
> ```

**What is wrong:**

> ```
> It says so too where that press is refused, and where another phone took the consent back and gave it again as the press ran.
> ```
> ```
> It says so too where that press is refused, and where another phone took the consent back and gave it again as the press ran. And where Glow refuses, and the consent cannot be read after that, the sheet says "Glow could not check what it holds, so it saved nothing more. Your answers are kept. Try again.", also where the two had been removed.
>
> **To compare the consent with the one that the press began with does not mend it.** The app can read the consent between two presses, and the command of an earlier press can still be the one that goes out. So the sheet says what was read, and nothing of what has happened.
> ```

**What it says then:**

> ```
> **What it says then:** *"That did not save. Your consent still stands. Try again."* (`consent_stands`, which the onboarding consent's sheet says already), wherever the consent that is held by then has another version than the one that the press began with. With the same version the line stays: *"That did not save. Nothing was removed. Try again."* A consent to a newer text is named as today, and one that is held as taken back closes the sheet as today. It is one condition in `pressWithdrawPrivate`, in `own.ts`.
> ```
> ```
> **What it says then,** in `pressWithdrawPrivate`, in `own.ts`, with no condition more:
> - **the consent was read in that press, and stands:** *"That did not save. Your consent still stands. Try again."* (`consent_stands`, which the onboarding consent's sheet says already), in place of `nothing_removed`. Nothing says that one any more, so it leaves `copy.ts`;
> - **it could not be read,** also where nothing went out for that reason: *"Glow cannot tell yet whether that was saved. Try again."* (`saved_unknown`, as today while it is in doubt), in place of `OWN.unread`, which stands there twice.
>
> A consent to a newer text is named as today, and one that is held as taken back closes the sheet as today.
> ```

**The cases:**

> ```
> **The cases,** on the page of a private field and on the consent's own: the first press took effect and its answer was lost, the consent was given again to the same text, and the second press is answered, or refused by `policy_unresolved`, `provider_unavailable`, `stale_version` and `state_conflict`; with no press before, another phone takes it back and gives it again as the press runs; and the next press takes it back then. What stays: the first press had never arrived, and nobody did anything meanwhile; and a newer text.
> ```
> ```
> **The cases,** on the page of a private field and on the consent's own. The first press took effect and its answer was lost, and the consent was given again to the same text. Then:
> - the second press is answered, or refused by `policy_unresolved`, `provider_unavailable`, `stale_version` and `state_conflict`;
> - the app comes back to the front, which reads the consent, and the second press is answered;
> - the second press is refused by `policy_unresolved` or `provider_unavailable`, and the third is answered;
> - the app comes back to the front, and the second press is refused, with the reading after it failing.
>
> With no press before: another phone takes it back and gives it again as the press runs; and a press is refused, with the reading after it failing.
>
> **The next press that Glow answers takes the consent back then.** After `policy_unresolved` and `provider_unavailable` it is the one after that: the same command goes out once more first, and the sheet says in between that the consent still stands (carried: DM-145, CF3). What stays: the line while what came of a press is in doubt; and a newer text. Where the first press had never arrived, and nobody did anything meanwhile, a refusal has the new line too.
> ```

**The README and the record:**

> ```
> - **`apps/mobile/README.md`:** only a sentence that C5 makes untrue, if there is one. It is named in your report.
> ```
> ```
> - **`apps/mobile/README.md`:** only a sentence that C5 makes untrue, if there is one. It is named in your report.
> - **The record** lists for the brand: on this sheet "Your consent still stands." stands where the brand's list has "Nothing was removed."
> ```

**The earlier tests:**

> ```
> **Earlier tests expected to change** (PF02-R25): none. Not one of the 1,987 unit tests moves on the manager's copy.
> ```
> ```
> **Earlier tests expected to change** (PF02-R25): eleven, in three files, each only in the line that it expects, and in a title that says the old one. `nothing_removed` becomes `consent_stands`, and `OWN.unread` becomes `WORDS.saved_unknown`:
> - `fields.test.ts`, "its version is the held one's, …": both, once each;
> - `refused.test.ts`, the four F5 tests of the private consent: both, as `still` and `general` in its one row of `PLACES`;
> - `stands.test.ts`, the five CJ3 tests of a withdrawal that had not arrived, and "CJ3: so it is at the first press, …": the first of the two, where the sentence is written out.
>
> On the Dev Manager's copy all 1,987 pass with these.
> ```

**The session's own sweep:**

> ```
> What another phone does meanwhile, at several moments, and each answer or refusal of the second press are in it.
> ```
> ```
> What another phone does meanwhile, at several moments, and each answer or refusal of the second press are in it. So are three presses and more, the app back at the front and the page opened anew between them, and a refusal with the reading after it failing. "Your answers are kept." is a claim there too.
> ```

**The known rings:**

> ```
> `left` at 1920000342 and `over` at 1971000767 (a second phone).
> ```
> ```
> `left` at 1920000342, `over` at 1971000767 and 2220000654, and `shut` at 2410001342 (a second phone). In the last one a reading that was on its way closes the form after the line was chosen (AC2-B's record has the kind).
> ```

**The reversals:**

> ```
> the condition left out; and the new line said always.
> ```
> ```
> each of the two old lines back in its place.
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**CK4, one press more:**

> ```
> a reading that shows a lost command as done ends it (`over` in `apps/mobile/src/member/member.ts`).
> ```
> ```
> a reading that shows a lost command as done ends it (`over` in `apps/mobile/src/member/member.ts`). **The same comes on a consent's sheet** (DM-149), where Glow refuses a press by `policy_unresolved`, or on the private one by `provider_unavailable`, and the consent was given again meanwhile: the next press says that the consent still stands, and the one after it takes it back. There the way out is `over` right before that line, by D5's own rule. On a copy each of 27 orders on the private sheet took one press then, and no unit test changed.
> ```

## 6. Notion

Fetched by ID, and right for `b5f9bd70`: AC2's row, read whole; and, looked up in their pages and not read whole, Implementation Control's status and its twelve branches, the Dev Manager page's rows for DM-148 and DM-149, and the register's copy, which has all 124 directions. I found no mismatch, and wrote nothing there.

## 7. What I read and ran

- **Read whole:** the consultation; C5's prompt; the record's sections "C4" and "Manager verification of C4"; C4's difference outside tests; what changed in governing Markdown since `b678cb99`, word by word. DM-148's six pairs are in as given.
- **In part:** the app's README, for what it says of these sheets: I found no sentence that this form makes untrue; the server's command for the private consent, which reads its settings before it knows a repeat, and answers a repeat with what is held.
- **CI and GitHub:** run 52852610935, on `b72c4f86`, fourteen of fourteen jobs at the first attempt; 52857013042, pull request 81's on `b5f9bd70`, fourteen of fourteen too; the pull request, a draft, with Codex's last point, which is yours in form A; twelve branches.
- **Run in a clean environment, on copies** of `b72c4f86`, as it is, with A, and with what I ask for: what this report names. The cases of C5's prompt come out alike on both pages that open the sheet.
- **Walks on the form that I ask for:** 7,152, with 130,697 presses, on new seeds. Four rang (a second phone), each also on `6402ee27` and on `b72c4f86`, with the same trail as there: `alike` at 2410000301 and 2420000872, `shut` at 2410001342, and `again` at 2420001444, where a gender stood typed at step 3 that had not been pressed. An earlier copy rang `over` at 2220000654, and so does `b72c4f86`: the carried kind.
- **I have not seen your copy.**
- **Not run:** a browser, the rendered tests, the journey, the databases, a phone, a screen reader.

Status: complete
