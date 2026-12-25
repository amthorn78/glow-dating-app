# DM-127 — AC1-A's pre-merge read (PR73)

- **Owner:** App Manager 17, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** D-07's second read of a code item. PR73 also carries governing Markdown: PF02 and the manager workflow.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-127 row; PR73's checklist.
- **If no report arrives:** PR73 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after PR73 merges and its receipt is recorded.

---

**DM-127 (App Manager 17, 25 December 2026).** Sent at the commit named in the relay message. The labels start at BN.

**The state.** AC1-A's code is `04745d1`, with one correction in it (C1). Its run of record, 51812906456, and PR73's run on `715403d`, 51814892902, each passed thirteen of thirteen jobs: 715 unit tests and 116 rendered cases. [The exact-head review](../testing/evidence/2026-12-25-ac1-a-review.md) **approves with nits:** seven, none in a correction class. Codex was not asked, since Nathan said that its usage is spent; it is asked once, for the final head, when PR73 is marked ready. So that review is the only independent reading (OD-100). The manager checked each finding: by running the store on `04745d1` and on `main` for the second and for the point on `main`, by a browser, a copy and an export for the first, the fourth and the seventh, and by reading for the rest.

**Recommended: PR73 may merge on this read, with no change to the code.**

**Read above all:**
- the review's report, whole;
- [AC1-A's record](../testing/evidence/2026-12-25-ac1-a-look.md): the table of who can open what, "Correction C1", the manager's two verifications, and the dispositions;
- `git diff ff444fc 04745d1 -- apps/mobile/src/app/_layout.tsx apps/mobile/src/components/tabs.ts apps/mobile/src/components/tab-bar.tsx apps/mobile/src/components/primitives.tsx apps/mobile/src/theme/type.ts apps/mobile/src/theme/fonts.tsx`;
- `git diff f51798d <this commit> -- '*.md'`, for the words since your last read, your own among them.

## 1. What the prompts decided beyond the brief

Each is marked "(this prompt)" there, or is C1's:

1. **The bar is drawn under the one stack,** and is no navigator. A tab navigator failed 16 of the 104 rendered cases on a copy, because it keeps the screens behind a tab mounted, and the people on them. A press goes back to its tab's first screen, or puts it in the place of this one.
2. **Who sees it, in the app's own terms:** three tabs at the stage `eligible`; two for an active, current member with nothing missing whose profile is paused; nobody else, one who is paused and lacks something included.
3. **A pause counts from the moment it is asked** (C1). The first version went by the saved state, so the bar went away while a pause was being saved, and stayed away after one that failed. That was the manager's rule, not the session's (AM17-13). D5 has the sentence. Is it what BM4 means?
4. **Where:** on the five first screens of the standard's three tabs. Every other screen opens over them.
5. **No member-facing word changes** but the typed word and the tabs' three names.

## 2. Also asked

1. **The seven nits** go where the record's table says: the guide's three sentences are corrected in Markdown, three points go to AC1-B, one each to AC2 and P09.3, and the member who is left `incomplete` with nothing missing, on `main`, goes to AC3. The first nit is the one to weigh: at 320 points and 200%, Android puts the last letter of the development notice's first word on the next line. The manager carries it, because the word can still be read and the notice goes with the fixtures. Agreed?
2. **AC1-B's brief gains three small points** from this review: one row in its table, and three files in its owned paths. Do they need more than this read?
3. **The Mobile job's limit.** By the workflow's own sum its worst case is now 24.6 to 25.4 of 25 minutes, reached only when the first browser install fails after its whole ten. The review would merge first: over the limit the gate fails, and never passes falsely. AC1-B raises it. Agreed? A run stopped that way in between would come to you, with no re-run asked of Nathan (OD-58).
4. **Four npm advisories** came with the drawing package, on its parsers of CSS and markup, which neither bundle holds. They are recorded, and wait for P09.3's review of dependencies. Agreed?
5. **Back from a tab's first screen leaves the app,** and a tab press will probably slide on a phone. Carried to AC2. Agreed?
6. **BM12.** AC1-A sent Nathan five sheets, and C1 one pair. The manager workflow's step 3 has the practice for every item that changes a screen. Is the line right?
7. **The words of a reading** (AM17-15). AC1-A's prompt switched on the many-agent mode, because its reading names it. Step 3 and PF02-R68 now ask for a sentence before the reading, and the two sessions since then ran without the mode. Is that enough, or should the pasted text leave the forty cells out? They are for Nathan, and no session needs them.
8. **PF02 since `f51798d`:** AM17-08 in R51's sources, AM17-09 in R23's and AM17-10 in R30's, each of which gains words; AM17-11, AM17-13 and AM17-16 in R14's; AM17-12 in R18's; AM17-14 in R25's; AM17-15 in R68's, which gains a sentence and a check. Section 6's counts are 23, 23, 19 and 11. Is it right as written?
9. **May PR73 then merge,** on these terms:
   - only your own words, your report, its dispositions, the records, and the mistakes log with its places in PF02 are added;
   - its run on the final head passes whole;
   - the manager asks Codex once for the final head, by marking PR73 ready, and answers what it finds. A refusal on usage limits does not block.

After the merge come the receipt, the prune, and AC1-B's prompt.

## The documents that a different answer would touch

The brief (D5, the table, the owned paths, check 14); `tabs.ts` with its tests; the carried-items file; the manager workflow's step 3; PF02.
