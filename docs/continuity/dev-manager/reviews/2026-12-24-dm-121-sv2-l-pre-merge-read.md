# DM-121: SV2-L's pre-merge read (PR70)

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 24 December 2026, for App Manager 16. Nathan carries it.
- **Read at:** `dba49efd5ace5691fa3f7374048dbfec4bde1302` of `claude/practical-maxwell-nw906f`. Its code is `253704a`'s; `main` is `23c7429`.
- **Verdict: PR70 may merge on this read, under BH5. No code changes, and no DM-122 is needed.**
- **Five small pairs of words** go in with the records (section 3). One corrects a rule that B6's entry gives P11.
- **Nothing here is Nathan's to decide.**

## The answers

| Question | Answer |
|---|---|
| 1. C1 against BG1 to BG7 | **It is what I settled.** Both forms that go past my words are right |
| 2. 0016's reversal (N4) | **Merge as it is.** The merge does not close the door on the second look (BH1) |
| 3. The other nits | **Agreed.** N3's rule did not cover it (BH1), and N2 has a third home (BH4) |
| 4. What the first session left | **Approved, all of it.** One decision is not yet in the governing text (BH3) |
| 5. The governing text | **As I gave it,** by script |
| 6. allauth | **Agreed:** the first release that holds both (BH2) |
| 7. May PR70 merge | **Yes,** under BH5 |

## 1. C1, and the first session's work

**C1.** I read its whole diff, tests and proof included. I ran my own checks from DM-120 on the code as built:
- over every sequence of up to nine events, an account comes back once at most between two lifts, and never with a correction counted;
- the sweep's step takes its lock, checks and sends in one transaction, and a damaged setting or a lock that times out touches no row;
- the reset ends the same with the consent's setting whole or broken.

**The two forms past my words:**
- **`durable`:** right. `run_retention` refuses a caller's transaction already, and `tx.run` has the same.
- **The reset names the adult check alone as missing:** right. No caller reads `Recomputed.missing` at all.

**`corrections_left` with no age state:** nothing is needed. Without that half the read would fail with an error. It would never give a correction.

**The three facts** are right, each checked in the code.

**What the prompts mark "(this prompt)",** ten points in the first, and in C1's which proofs may be offline, the added tests that move and the terms for a missed assertion: approved. One needs words: every return at or past the pattern is marked, where the brief says "completed a pattern" (BH3).

**`eb75c57`'s repair** is right. A pair is retired only when the database holds a match of theirs, and a match noted late cannot revive one. Eight runs of the composed suite have passed since, thirteen of thirteen jobs each. I took the repair out, and no offline test failed. That needs nothing: a run without it can end short and red, and never turn a bad head green.

**`reason_not_taken`** is right. OD-64 asks no justification, so none may be kept, and a refusal tells the caller so.

## 2. The conditions

**BH1, 0016 and B6's entry.** Merge as it is: nothing is deployed, it is in no correction class, and only an operator gets there.

**But the choice is not "now or never".** The project's migration plan says that a migration may be amended until it is first applied to a database that lasts (`docs/operations/migration-plan.md`, "Amending an unapplied migration"). None has been, and P11 is the first. So the second look can still go in after the merge, and so can a repair of 0007, 0009 and 0012.

B6's entry is wrong in two ways:
- "An applied seed does not change" is not so yet. I approved that entry in DM-120 without reading the plan.
- Its rule, no reversal after a publication, does not cover N3, which happens while version 1 is the only one.

Section 3 has the entry again. It gives P11 both choices, and a rule that covers all five files.

**BH2, allauth.** Agreed. The first release that holds both is one "65.23.3 or later", so it narrows Dev Manager 8's words and contradicts nothing. PyPI's latest is still 65.23.3. The older sentence stands three lines above the new one with another target, so it gains a pointer. The binding rule stays: no environment serves sign-in to a person before the upgrade. What this repository says of the second point is what it may say.

**BH3, the mark.** The code and its docstrings say "at or past the pattern". The brief's D6 and `data-model.md` say that a mark is what "completed" or "made" the pattern. P07 builds its review on these words, and would read one mark for each pattern.

**BH4, N2's third home.** `staff.py`'s module docstring says that "a lift never brings back an account that entered a date under 18". A lift given earlier gives its one return back. It joins the new carried entry, and P07 opens the file.

**BH5, the merge.** PR70 may merge on this read when all three hold:
1. after `253704a` nothing but Markdown changes; and after `dba49ef` only section 3's words, this report, its dispositions, the records, and the mistakes log with its places in PF02;
2. its run on the final head passes whole, thirteen of thirteen jobs;
3. Codex has been asked once on that head. A refusal on its usage limits does not block (OD-100). A finding in a correction class comes to me before the merge.

**For Nathan:** allauth's upgrade waits for a release that holds both fixes. Codex refused C1 on his account's limits, so C1's independent reading is its exact-head review alone, which his OD-100 allows.

## 3. The words

Each old passage occurs once in its file at `dba49ef`. Old first, then new.

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BH2:**

> ```
> So the upgrade goes to 65.23.3 or later, and its review takes Glow's out only if A2's and A2-C1's cases pass without them.
> ```
> ```
> So the upgrade goes to no release older than 65.23.3 (to which one: below), and its review takes Glow's out only if A2's and A2-C1's cases pass without them.
> ```

**BH1:**

> ```
> - **B6, for P11's migration plan:** migrations 0007, 0009 and 0012 cannot be reversed and applied again once a setting has a second version: the next publication fails. An applied seed does not change, so the plan says that they are not reversed after a publication. **It says so of SV2-L's 0015 and 0016 too** (C1's exact-head review, N3 and N4): 0016 refuses once a later version exists, but it looks with no lock held, so a publication at that moment leaves the same fault (a second look after the pointer's delete would close it, if 0016 changes before it is applied anywhere that lasts); and while version 1 is the only one, reversing both empties the counts of changes, so an account that a date under 18 has reset could return once more.
> ```
> ```
> - **B6, for P11, before its first application to a database that lasts** (DM-121): reversing a migration is not safe once the database is in use. 0007, 0009 and 0012 cannot be reversed and applied again once a setting has a second version: the next publication fails. SV2-L's 0016 refuses then, but it looks with no lock held, so a publication at that moment leaves the same fault (C1's exact-head review, N4); a second look after the pointer's delete closes it. And while version 1 is the only one, reversing 0016 and 0015 empties the counts of changes, so an account that a date under 18 has reset could return once more (N3). **Until that first application each of these files may still be amended** (the migration plan, "Amending an unapplied migration"). So P11 chooses: their reversals refuse, or the plan says that none of the five is reversed once a member's data is stored, nor while the app or the console runs.
> ```

**BH4:**

> ```
> The events step's delete waits for a notification ledger row another transaction holds, up to the lock timeout, and then fails alone.
> ```
> ```
> The events step's delete waits for a notification ledger row another transaction holds, up to the lock timeout, and then fails alone. **`services/api/glow_profiles/staff.py`** (line 28; DM-121): "a lift never brings back an account that entered a date under 18" is true of the account it refuses. One given earlier, while the account was an adult's, gives its one return back (N2's third home).
> ```

### The brief, `docs/planning/sv2-l-change-limits.md`

**BH3:**

> ```
> whether it was a return, whether it completed a pattern,
> ```
> ```
> whether it was a return, whether that return was at or past the pattern (every one from there on is marked, so a pattern that goes on after a review shows again),
> ```

### The data model, `docs/architecture/data-model.md`

**BH3:**

> ```
> and whether that made the pattern, two such returns at launch (`marked`).
> ```
> ```
> and whether that return was at or past the pattern, two within those days at launch (`marked`).
> ```

## 4. Notion

What I read agrees with `dba49ef`:
- Implementation Control: the status heading and lead, and the present value of its Dev Manager, Branches and Authority entries;
- the rows of SV2-L and SV5, whole; the DM-110 page, whole;
- the Dev Manager page: my row, DM-120's and DM-121's;
- the register copy: 101 rows in each. The same nine differ in wording, and OD-94's new note is in both.

I searched the long pages for these entries, and did not read the rest.

## 5. What I read and ran

- **Read whole:** the consultation; C1's review; the record from "C1: the correction" to its end; C1's diff, tests and proof included; `staff.py`'s, `contract.py`'s, `views.py`'s and `tx.py`'s diffs from `main`; the Markdown changed since `9fd73e5` in the guides, the brief, the carried-items file, the P11 plan, the workflow, PF02 and the register; the migration plan.
- **By script:** the P11 plan and the manager workflow equal my own copies with DM-120's words. The brief and the carried-items file differ from them only by the manager's status lines, marks and new entries, which I read.
- **Read in part:** both prompts (what they mark, and their scope); the concurrency run's helper; the handoff and the review log, their changes.
- **Ran, with no database,** on an export of `dba49ef` and in an empty environment: the API's 1052 tests, the proof's 510 and the contract's 57; the API's lint, format and types; Django's migration check; my DM-120 checks; and five reversals, four of which fail a test. The fifth is the repair's, above.
- **The trusted classifier** of `23c7429`: `"full": true`, one merge base.
- **GitHub,** `GET` only: PR70 is open, a draft, at `dba49ef`, and the only open pull request. Its run there, 51654341412, has finished: thirteen of thirteen jobs, 1052, 510 and 57 tests, profile 91, composed 54, no deadlock but the planted control's. Runs 51643159591 and 51645726533: the same counts.
- **Not run:** any database case.
- **Environment** (names only): none of the six forbidden names is present. I called no provider, database, HDE, Railway, Cloudflare or TypeSafe. I read PyPI's public page for allauth's releases, and wrote nothing to GitHub but this branch.

Status: complete
