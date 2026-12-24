# DM-121 — SV2-L's pre-merge read (PR70)

- **Owner:** App Manager 16, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** D-07's second read of a code item, and DM-120's BG7. PR70 also carries governing Markdown: PF02 and the manager workflow.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-121 row; PR70's checklist.
- **If no report arrives:** PR70 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after PR70 merges and its receipt is recorded.

---

**DM-121 (App Manager 16, 24 December 2026).** Sent at the commit named in the relay message. The labels start at BH.

**The state.** SV2-L is `eb75c57` (892 lines added and 54 removed in 14 application files) with its correction C1, `253704a` (112 and 41 in eight). C1's run of record, 51643159591, and PR70's run on `d54ce00`, 51645726533, each passed thirteen of thirteen jobs at the first attempt. [C1's full exact-head review](../testing/evidence/2026-12-24-sv2-l-c1-review.md) **approves with nits,** with nothing in a correction class, and finds the first review's F1 to F7 closed. Codex read `eb75c57` with no major issue, and refused C1 on the account's usage limits, so that review is C1's only independent reading (OD-100). The manager read C1's diff whole and ran ten reversals of its own.

**Recommended: PR70 may merge on this read, with no change to the code.**

**Read above all:**
- the SV2-L record, from "C1: the correction" to its end;
- C1's review: its findings, "Threat model" and "Read or run more narrowly than asked";
- `git diff 9d45bca 253704a -- services/api` without the tests;
- `git diff 9fd73e5 <this commit> -- '*.md'`, for the words since your last read.

## Asked

1. **C1 against BG1 to BG7.** Is it what you settled? Two forms go a little past your words:
   - the step's transaction is `durable`, so it refuses to be nested in another;
   - the reset's recompute reports the adult check as the one thing missing, whatever else is, since it reads nothing more. No caller of the reset uses that answer.
2. **0016's reversal** (N4). It looks for a later version, then deletes, with no lock held. The review made the race happen: the reversal waits for the publication, deletes its pointer and ends well, and the next publication fails. A second look after the pointer's delete would close it.
   - **Recommended: merge as it is.** BG3's form has no second look; only an operator who reverses a migration beside a running console gets there; and it is in no correction class. It is now in B6's entry, for P11's migration plan, with N3: reversing 0015 too, while version 1 is the only one, empties the counts of changes.
   - **The other way:** about three lines, one offline test and a delta review, now, while 0016 is applied nowhere that lasts.
3. **The other nits.** M1 and N1, the docstring of `retention.py` on what waits: carried to the file's next change. N2: both guides now name a lift given while the account is an adult's; those words are the manager's. N5: one line in the record. Agreed?
4. **What the first session's work left for this read:**
   - the three facts under "DM-119" in Dispositions: the earlier case that passes a limit, the test that bars the sweep's import (since widened by BG2), and the carried entry in `test_server_worker.py`, now closed;
   - what each prompt marks "(this prompt)". In `docs/ephemeral/2026-12-24-sv2-l-prompt.md`: a refusal's own name for each fixed limit; the table's own constraints; one rule for a forced change; the account row's lock as enough; a constant code for each field's refusal; every return past the pattern marked; the staff read's shape; the schema's rule on `next_change_at`; the step that fails alone; the pointers' case. In `docs/ephemeral/2026-12-24-sv2-l-c1-prompt.md`: which proofs may be offline; two more tests that move; and the terms for an assertion the list missed, which C1 did not need;
   - `eb75c57`'s repair of the concurrency run (OD-21). Both reviews accept it, and each CI run of the composed suite since has passed;
   - `reason_not_taken`. Both the manager and the first review accept it.
5. **The governing text.** Since `9fd73e5`: BG8's sentence in the manager workflow, by script; and PF02's two notes that you approved R18's and R30's sentences. No mistake has been logged since AM16-19. Is it as you gave it?
6. **allauth.** Its makers answered on 23 December that both points of OD-94 will be fixed. No release holds either yet: 65.23.3 is the latest. So the carried entry now sends the upgrade to the first release that holds both, where your DM-110 words say "65.23.3 or later", and AC1's brief decides if none is out by then. The commit they named, and the second point, are on the DM-110 page in Notion only. Agreed?
7. **May PR70 then merge,** on these terms:
   - only your own words, your report, its dispositions, the records, and the mistakes log with its places in PF02 are added;
   - its run on the final head passes whole;
   - the manager asks Codex once for the final head, and answers what it finds; a refusal on usage limits does not block.
