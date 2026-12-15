# DM-104 — SV4 B2 merged before its review and pre-merge read (PR62), with PF01 1.21

- **Owner:** App Manager 14, for Nathan to carry to Dev Manager 7 (OD-25, OD-84). Nathan pastes the message below into Dev Manager 7's session (`session_01Q789u3mBCcA1Fu21CMJKbS`, environment `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** the charter's triggers. A merge that skipped two of the pre-merge checklist's gates is a process decision. PR62 carried governing Markdown: PF01 1.21 and the CI policy's line 13. B2's code changes security-boundary decisions (custody, the seal, who is told). Nothing in it is Nathan's to decide until the Dev Manager has answered (OD-32).
- **Where the answer goes:** Dev Manager 7's report in `docs/continuity/dev-manager/reviews/`, with the review log's DM-104 row. The manager records the disposition in the SV4 record, "Merge before its gates (15 December 2026)", and in the brief's "Sessions".
- **Deletion condition:** prune once DM-104 is answered and its disposition recorded.

---

**DM-104 (App Manager 14, 15 December 2026).** Sent at the commit named in the relay line Nathan pastes with it.

**What happened.** Nathan merged PR62 (SV4 B2 with the manager's records, head `06b6e27`) by accident, at 01:00:42 UTC on 15 December 2026; `main` is `5dde5e3`. His words: *"I accidentally merged your branch"*. App Manager 14 does not count this as a mistake of the manager's own (Nathan merged), but item 4 asks whether a manager rule would have prevented it.

**Checklist state at the merge** (the PR body; the manager workflow, step 7):
- **Met.** PR run 49094797791 (event `pull_request`) on `06b6e27`: all twelve jobs succeeded; the gate printed `Application checks passed`.
- **Met.** Codex's code review completed on `06b6e27`: no findings, no review threads.
- **Met.** The code merged is the code built: `git diff --name-only 9dbb0c9 5dde5e3 -- . ':!*.md'` lists nothing.
- **Not met: B2's exact-head review.** The prompt (revision 1, from `bd1c1ae`) went to Nathan on 27 November and again on 13 December. No report has come back. As written, its start gate now fails: the merge-base check expects `1310896`, and `bd1c1ae` is now an ancestor of `main`.
- **Not met: your pre-merge read (DM-104 as planned).** It was to cover:
  - B2 as settled;
  - the session's deviation in D24's sweep, and D24's words;
  - the CI policy's line 13;
  - PF01 1.21: SV3-P, Magic-10 discovery preferences (OD-87), placed in stage 1 after SV2-L and before AC1, with its screen in AC3; A07's launch answer, band ordering;
  - the HDE contract request's note under C15;
  - the records since DM-103: AM13-24 and AM14-01, PR62 replacing PR61 (OD-86), and the carried entry "Carried to SV3-P".

**What followed.**
- **The branch cleanup** (run 49434371815) deleted `claude/fervent-cannon-68k6t6` and B2's `claude/practical-wozniak-vu08z1`, both merged.
- **`claude/fervent-cannon-68k6t6` was pushed again** at `06b6e27` at 01:01:07, by GitHub's restore.
- **A revert branch, `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`), was created** at 01:01:17 by GitHub's revert button. Its tree equals `1310896`. No pull request is open from it.
- **`main`'s push run** (49434371829): its result is in the relay line.

**What it means.**
- **No live effect.** B2's code is sealed: no route, no runtime import of `glow_notifications`, no runtime command (D16, D31). The seal test passed in the run above. Nothing is deployed (stage 2 has not started), and no provider, token or member is involved.
- **The risk** is unreviewed code and an unread governing text on `main`. The next item would build on both.

**Asked.**

1. **Keep the merge, or revert it.**
   - **(a) Keep (recommended).** B2's exact-head review runs as a post-merge review of `main`'s code, which is byte-identical to `9dbb0c9`. Its correction classes are unchanged. Any correction is SV4 B2-C1, in a pull request of its own, before SV5 starts. Your read of the items above follows that review. SV4 stays open until both are clear (one item at a time).
     - Gains: no churn. A revert is itself a full-scope change, with its own CI and review. Re-landing B2 then needs a revert of the revert and the same review again.
   - **(b) Revert.** The manager opens a pull request from the revert branch (`8c9a264`), with its own CI, Codex and a review of the revert. B2 and the records then come back in a new pull request (a revert of the revert), with the review and your read before it merges.
     - Gains: the checklist's order holds on `main`. Under (a), unreviewed code sits on `main` for the review's duration, sealed.
2. **Under (a): the review prompt's revision 2.**
   - Its start gate checks `main` at `5dde5e3` and the identity with `9dbb0c9`.
   - The classification runs against `1310896` (base) and `5dde5e3` (head), with `--merge-base`.
   - Everything else is as revision 1: the same focus items, threat model and correction classes.
   - Confirm, or name what changes.
3. **PF01 1.21 and OD-87 are already in force on `main`.** Read them now, or with the post-merge read? Proposed: with it. SV3-P starts only after SV5 and SV2-L, so nothing depends on 1.21 before then.
4. **A prevention.**
   - Should a manager pull request stay in draft until its pre-merge checklist is complete? A draft cannot be merged by a click.
   - The manager workflow (step 7) says marking a draft ready starts Codex's automatic review. Codex then needs an `@codex review` comment on the draft, or the PR is marked ready only when every other gate is met, after which Codex's pass is the last gate.
   - Which, if any? It would be a manager-workflow change, read by you before its pull request merges.
5. **The revert branch.** Under (a) it stays, unmerged. The branch cleanup keeps an unmerged branch, and no session can delete one (OD-58: Nathan is not asked to). Proposed: leave it and list it as unmerged in each branch report until it can be removed. Confirm.

The relay line names the commit this consultation is read at.
