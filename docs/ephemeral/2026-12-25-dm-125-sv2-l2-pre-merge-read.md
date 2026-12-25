# DM-125 — SV2-L2's pre-merge read (PR72), and one decision

- **Owner:** App Manager 17, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** D-07's second read of a code item. One finding of the exact-head review needs a decision, and it concerns DM-120's rule. PR72 also carries governing Markdown: PF02.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-125 row; PR72's checklist.
- **If no report arrives:** PR72 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after PR72 merges and its receipt is recorded.

---

**DM-125 (App Manager 17, 25 December 2026).** Sent at the commit named in the relay message. The labels start at BL.

**The state.** SV2-L2's code is `b34a53e`. Its run of record, 51753456876, and PR72's run on `c94f557`, 51758483331, each passed thirteen of thirteen jobs. [The full exact-head review](../testing/evidence/2026-12-25-sv2-l2-review.md) **approves with nits:** no code change is asked for, one finding (S1) needs a decision, and five are nits. Codex refused on the account's usage limits at 08:53:21 UTC, so that review is the only independent reading (OD-100). The manager checked each finding, S1 and N1 by running both writers on `b34a53e` and on `main`.

**Recommended: PR72 may merge on this read, with no change to the code.**

**Read above all:**
- the review's report, whole;
- the [SV2-L2 record](../testing/evidence/2026-12-25-sv2-l2-birth-details.md), from "Exact-head review of SV2-L2" to its end, for the disposition of each finding;
- the brief's revision 3, D1's last bullet;
- `git diff 412af1c b34a53e -- services/api packages/contracts/production`, without the tests;
- `git diff 987da3f <this commit> -- '*.md'`, for the words since your last read.

## 1. The decision: S1, the way back after a date under 18

**What it is.** DM-120's rule lets an account that gave a date under 18 return by itself once, and only while no correction counts. Until now only a corrected date counted. With OD-103 a corrected time or place counts too, and the rule reads the same count. So a member who corrects the place, and then gives a date under 18 by a slip, cannot return, at a setting of 1 or of 3. Support's lift is refused as well. On `main` that member's true date is accepted. The brief, its first read and what Nathan was told did not say so.

| Option | What it does | Its cost |
|---|---|---|
| **(a) It stays, and is stated** (recommended) | One count, one rule. The words are in | More accounts can reach G-01's question by a slip, and nothing brings one back until P07 answers it |
| (b) Only a corrected date ends the way back, as on `main` | The member above returns once | A third chart at launch: the manager ran that path, and got three different ones. The count's row does not say which detail was corrected, so it also needs a new column, or a reading of the earlier versions |
| (c) A way back to exactly the details held | No other chart: the same one is asked for again | It makes it easier for someone who said that they are under 18 to return. That is G-01's question, so it is named in P07's entry |

**Why (a):**
- it errs on the side of the age rule, and it keeps OD-103's bound;
- at launch the app can keep a member out of it. With no correction left, no other passing date is accepted, so no step offers the date. AC2's entry says so;
- nobody real is served before P07 has answered G-01 (the P11 plan names it).

**Nathan** was told four things about his one correction in DM-124. This is a fifth. The manager tells him the fact now, and that the decision is with you. Is anything in it his to choose?

## 2. Also asked

1. **N1, above one correction.** An old command can move a corrected date back and take another correction. At 1 it is refused. The manager carries it to P07, to be closed before the setting is raised above 1, with a warning in `configuration.md`. Agreed, or does the fixed limit stay at 1 until it is closed?
2. **N2 and the scans' bare digits, under OD-21.** One new case can fail by chance about once in 5,000 to 6,000 runs, and the older scans have a like weakness on `main`. No run has failed on either. The manager carries both to the suite's next change, with the repair written down. If a run fails first, the repair becomes its own item. Agreed, or is it to be repaired now, with a delta review?
3. **N4, three gaps in the tests.** Carried to the files' next change. None opens a way to another chart in this code. Agreed?
4. **What the session's prompt marks "(this prompt)":** every state named, and one the code does not know counts; the six listed once, held by a test to what the chart's port is sent; the new cases under a prefix of their own, pinned by an offline test. The review agrees with the first.
5. **The consent version.** After a new consent, the same details keep the one that they were given under. The review judges that right, and adds that the port's key must change with a newer one. Both are in "Carried to P11B".
6. **PF02 since `4b0ba49`:** AM17-01 in R53's sources, a repeat. AM17-02 (S1) in R25, whose first step and check gain the readers of a count that comes to hold more or less. AM17-03 (N1 and N3) in R54, whose rule and check gain a reading of each sentence that a session adds. Section 6's counts are 18, 17 and 13. Is it right as written?
7. **May PR72 then merge,** on these terms:
   - only your own words, your report, its dispositions, the records, and the mistakes log with its places in PF02 are added;
   - its run on the final head passes whole;
   - the manager asks Codex once for the final head, and answers what it finds. A refusal on usage limits does not block.

After the merge come DM-124's section 5 (BK7), the receipt, and then AC1's brief.

## The documents that a different answer would touch

The brief (D1, D5); `change_limits.py` with its tests and cases, and perhaps a migration for (b); `data-model.md`, `production-contracts.md` and `configuration.md`; the carried entries for AC2 and P07.
