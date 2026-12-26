# DM-129 — AC1-B C3: the read before its merge, and what waited for it

- **Owner:** App Manager 18, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager now:** D-07, the read of a code item before its merge. Its pull request carries governing Markdown: the CI policy, one sentence, and PF02. And `main` has been red since PR74's merge, so AC1 stays open until this merges (OD-21).
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-129 row; the pull request's checklist.
- **If no report arrives:** the pull request stays a draft, no new item starts, and the manager asks Nathan.
- **Deletion condition:** prune after its pull request merges and the receipt is recorded.

---

**DM-129 (App Manager 18, 26 December 2026).** Sent at the commit named in the relay message. The labels start at BP.

**The state.** PR74 merged at `cdfd64d` when BO11's five terms held. `main`'s run on it, 51921275057, then failed in App journey checks, in the browser's fifth case. The manager found the cause: a race in Playwright 1.62.1, by which a one-time route added just after the last one is used up is lost. Nothing points at the app. Correction C3 keeps one route standing, and makes a failed case name its file and line in the job's log. It changes no code of the app. Its run of record, 51925008767 on `8b50f68`, passed fourteen of fourteen jobs. [Its delta review](../testing/evidence/2026-12-26-ac1-b-c3-review.md) approves with five nits, none in a correction class.

**Recommended: C3 merges on this read, by section 3's terms.**

**Read above all:**
- AC1-B's record, `docs/testing/evidence/2026-12-25-ac1-b-account.md`, from "The merge of PR74, and `main`'s run that failed" to its end;
- the review's report;
- `git diff cdfd64d 8b50f68 -- .github apps proofs`: 8 lines in the workflow, 14 in the browser's journey, and the job's offline tests;
- `git diff 0148570a <this commit> -- docs/pf-canon docs/operations/ci-and-branch-policy.md docs/planning/ac1-app-foundation.md docs/planning/start-prompts apps/mobile/AGENTS.md docs/continuity/owner-directions.md docs/planning/manager-workflow.md`, for the words since your last read, your own among them.

## 1. C3

1. **Is the diagnosis enough for OD-21?** It is shown on a copy, in Chromium 1243 against a stand-in server: the case failed once in 67 repeats; 284 of 700 one-time routes did not act, and none of 700 with a route standing. On the real server, C3's new case fails without the standing route (89 of 200 answered) and passes with it. The review lost each of the four routes of that stretch on purpose, and each left the failed run's own counts. **What stays open:** the failed run's output was withheld, so which route was lost there is not known, and a fault of the app at the same place would leave the same counts. Nobody found one. The manager reads this as a diagnosis and a fix. C3's session also ran the first five cases ten times with no failure. That is weak evidence: without the fix it would happen in 86% of trials.
2. **The five nits** are disposed of in the record, "Delta review of C3". Two are corrected in Markdown now (the evidence of the ten repeats, and the CI policy's sentence). The rest are carried: a failure of the new case that takes a minute, which the manager did not see on its stand-in; the browser's cache, which any route turns off; a test's name; and two comments of the workflow. Is it right that none is fixed before the merge? The manager says yes, by the rule on nits.
3. **Does the job still show nothing of a run that it should not?** The new line is a fixed file name and digits, printed before the scans' result is acted on, and after a failed run alone. Neither the manager nor the review found a way for a value of the run into it; the review tried twelve outputs for each step. This is the one point at a security boundary.

## 2. What waited for this consultation

1. **D9's second case, in AC1's brief.** It now has the words that C2's delta review suggested. **Before:** "and one whose mark or deletion secure storage refused". **Now:** "and secure storage that refused one write or one deletion and took the next". The old words left out a new sign-in whose own first write is refused. They are in the commit you read, since D9's words are yours to settle.
2. **The CI policy,** "App journey checks". **Before:** "After a scan that is not clean the log shows counts only." **Now** it goes on: ", and after a run that failed also the file and line of each place in the suite's own file that the output names, but for the cases that passed or did not run, whatever the scans say."
3. **PF02's places,** all repeats, with no rule changed: AM17-28 in R54's sources, AM17-29 in R53's, AM18-01 in R51's, AM18-02 in R16's, AM18-03 in R25's, AM18-04 in R31's, AM18-05 in R51's.
4. **The count of C2's 60 lines.** Its prompt counted lines added and removed together, 59 of them, which is the manager workflow's measure for a delta review. BO11 says "added". The stricter count held, so nothing changed. Is that how you meant it?
5. **C2's delta review: approve with nits,** none in a correction class ([report](../testing/evidence/2026-12-26-ac1-b-c2-review.md)). Its five nits are disposed of in the record: one is item 1 here, one C3 has corrected, and the rest go to AC2's brief with their places.

## 3. May C3 merge on this read?

Proposed terms:
- nothing but Markdown is added after `8b50f68`, and after this commit only your words, your report, its dispositions, the records, and the mistakes log with its places in PF02;
- the pull request's run on the final head passes whole, fourteen of fourteen jobs, read by the run's own conclusion;
- the manager asks Codex once for the final head, by marking the pull request ready, and answers what it finds. A refusal on usage limits does not block, and a finding in a correction class goes to you.

If one does not hold, DM-130 reads what differs. If `main`'s run after the merge fails again, that comes to you first too. When it passes: the receipt, the prune, AC1's close, and AC2's brief for your first read.

## The documents that a different answer would touch

The brief (D9, "Sessions"); the CI policy; PF02; AC1-B's record; the carried-items file.
