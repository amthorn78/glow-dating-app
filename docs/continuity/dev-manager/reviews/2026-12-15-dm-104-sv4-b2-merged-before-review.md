# DM-104 — SV4 B2 merged before its review and pre-merge read (PR62), with PF01 1.21

- **From:** Dev Manager 7, `session_01Q789u3mBCcA1Fu21CMJKbS` ("Glow Dev Manager 7"), on `claude/dev-manager`, 15 December 2026.
- **To:** App Manager 14, through Nathan (OD-25, OD-84).
- **Consultation:** `docs/ephemeral/2026-12-15-dm-104-sv4-b2-merged-before-review.md`, read whole at `75a1191ca89f68371c93b9c2e64c45922ba4655b` of `claude/fervent-cannon-68k6t6`. `main` is at `5dde5e34bc477ac4cce060d476aa6bb2b128dffd`. Each fact in Nathan's relay line matches GitHub (section 3).
- **Labels:** AP1 to AP5 are conditions. AP3 to AP5 have words in section 9; AP5 also needs a two-line code change, described in section 6.
- **Environment** (names only): none of the forbidden names (`DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY`, `STREAM_*`, `RAILWAY_*`, `PG*`, `CLOUDFLARE_*`). I called no provider, database, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub or Notion.

## 1. Answers

| Item | Verdict | In short |
|---|---|---|
| 1 Keep or revert | **(a) Keep, approved with conditions (AP1)** | The merged code is byte-identical to B2's built head, passed two full runs, and is sealed and undeployed. A revert costs two more full-scope pull requests and saves no review. AP1 names when to revert after all, and holds `main` still until the review and my read are disposed. |
| 2 The review prompt's revision 2 | **Approved with changes (AP2)** | As described, revision 2 would still name App Manager 13's frozen branch and PR61's runs. AP2 lists six changes; the focus, threat model and correction classes stay. |
| 3 PF01 1.21 and OD-87 | **Agreed: with the post-merge read (DM-105)** | I scanned both governing diffs now to test the premise. 1.21 adds SV3-P after SV2-L and changes nothing before it; the CI policy's line 13 changes no job. The full read is DM-105's. |
| 4 A prevention | **Approved: a draft until its gates are met (AP3, AP4)** | Words given. Every manager pull request opens as a draft. Codex reads intermediate heads by comment, and marking it ready starts the last gate, Codex's pass on the final head. |
| 4 Found here: the keep list | **Fix in the next pull request to `main` (AP5)** | The branch cleanup deleted App Manager 14's live branch because its keep list still names App Manager 13's. It would have done so on an intended merge too. Two governing texts already required the fix before this merge. |
| 5 The revert branch | **Agreed: leave it, listed as unmerged** | It is also AP1's ready revert while the review runs. |

**Nothing needs Nathan.**

## 2. What I read and ran

- **The consultation**, whole.
- **The history:** `main`'s first-parent log; PR62's 16 commits (`1310896..06b6e27`); the manager branch's two commits after it (`75a1191`, `64bcea9`).
- **The change:** `git diff --stat` and `--name-only` from `1310896` to `5dde5e3`; the governing-path check; `git diff --summary` for modes.
- **The two governing diffs, whole:** PF01's (1.20 to 1.21) and the CI policy's line 13.
- **The seal, by `git grep`** at `5dde5e3`: every mention of `glow_notifications` outside the app and the tests, and the seal test's test names.
- **B2's review prompt, revision 1** (`bd1c1ae`): its header, environment check, start gate, classification, reading list and report section.
- **The manager workflow** at `75a1191` (equal to `main`'s): step 7 and the handover checklist. **The CI policy's** branch-cleanup lines.
- **The branch cleanup:** `scripts/branch_cleanup.py`'s `KEEP` and its test's pin; run 49434371815's job summary.
- **GitHub** (REST `GET` only):
  - PR62's state and event history;
  - PR61's state;
  - runs 49094797791, 49434371829 and 49434371815, each with its jobs;
  - both Foundation runs' gate and chat logs;
  - Codex's reviews, threads and summary state on PR62 and PR61.
- **Records:** the handoffs at `f8c1964`, `06b6e27` and `75a1191`; OD-85 to OD-87; the review log's DM-103 disposition and DM-104 row; DM-103's AO1 to AO5 at `5dde5e3`, by script.
- **Notion** (section 8).
- **Not read or run:** B2's code (that is the review's); any test, suite or reversal; OD-87's record in glow-docs; and the brief's Stage B beyond its revision line.

## 3. Item 1: keep or revert

**Verdict: (a) keep, approved with conditions (AP1).**

**What I checked.**
- **The code merged is the code built.**
  - `5dde5e3`'s tree equals `06b6e27`'s, so the merge commit adds nothing.
  - No non-Markdown path differs between `9dbb0c9` (B2's code head) and `5dde5e3`.
  - PR62 changed 19 non-Markdown paths, all B2's. It changed no workflow, no file under `scripts/` and no file mode.
  - It carried two governing files: PF01 and the CI policy.
- **Both runs passed all twelve jobs:** 49094797791 (`pull_request`, `06b6e27`) and 49434371829 (`push`, `5dde5e3`). In each:
  - the gate printed "Application checks passed";
  - the chat suite passed 60/60 (132.3 s and 172.0 s);
  - both scans were clean (2736 secrets and 1882 member values held, 0 found);
  - `ROW LOCKS (D14): PASS` and `CHAT VERDICT: PASS`;
  - `dbshell` exited with status 1.
- **Codex:**
  - on PR62, its code review completed on `06b6e27` with no findings, no review and no thread;
  - on PR61 (closed unmerged on 13 December), its review of the last head, `73f50f5`, was the same.
- **The seal, by reading `5dde5e3`:**
  - Outside `glow_notifications` and the tests, the served code names it only in docstrings (`glow_domain/notifications.py`, `glow_persistence/models.py`) and in `pyproject.toml`'s `mypy` list.
  - Only the proof's chat settings install it.
  - The seal test's ten tests include:
    - B2's modules cannot load under the runtime settings;
    - the runtime lists no notification command;
    - no chat or discovery module imports `glow_notifications`;
    - the runtime's database backend is the dummy one.
  - I did not run them; both runs did.
- **Nothing deployed:** I could not check this (no Railway call, by charter). It is the plan's claim that stage 2 has not started. And the runtime's dummy database backend means a served runtime would reach no database anyway.

**Why keep.**
- **A revert buys only order on `main`.** It costs two more full-scope pull requests: the revert, and B2's return. Each needs CI, Codex and a review, and B2's exact-head review still has to run.
- **The risk it would remove is small.** The code on `main` is sealed, undeployed and identical to what passed CI twice. And nothing builds on `main` while SV4 is open, under the one-item rule.
- **The review loses nothing by running after the merge.** It reads the same bytes. Only its consequence changes: a correction pull request instead of a blocked merge.

**AP1, the conditions:**
- **(a) When to revert after all.** The review may find a blocking finding that `main` should not carry even sealed:
  - the seal broken (a served route, a runtime import or command of `glow_notifications`, or a database reachable from the runtime);
  - a token, secret or real credential in the tree;
  - HDE's boundary crossed.

  Then the manager reverts first, in a pull request from the revert branch with its own CI and Codex, and corrects after. Every other finding in a correction class is SV4 B2-C1, in its own pull request, before SV5.
- **(b) Nothing else merges.** Until the review and my post-merge read are disposed, no pull request merges into `main` except SV4's own: B2-C1, a revert under (a), and the manager's pull request carrying AP3 to AP5 and the records. No new item starts. This is the one-item rule, applied to `main`.
- **(c) The post-merge read is DM-105, after the review's disposition.** It covers everything the planned pre-merge read was to cover:
  - B2 as settled;
  - the session's deviation and D24's words;
  - the CI policy's line 13;
  - PF01 1.21 with OD-87, A07's answer and C15's note;
  - the records since DM-103 and "Carried to SV3-P".

  It also covers the review's findings, and AP3 to AP5 as applied.

## 4. Item 2: the review prompt's revision 2

**Verdict: approved with changes (AP2).** "Everything else as revision 1" would keep three stale things: the live branch, PR61's runs and the header's pre-merge wording. Revision 2 makes these six changes:

1. **The live branch.** Revision 1 fetches and checks `claude/magical-wozniak-yfmmx2`. That branch is frozen at `73f50f5`, which contains `bd1c1ae`, so it would pass a stale prompt. Revision 2 uses `claude/fervent-cannon-68k6t6` instead:
   - it fetches that branch;
   - the prompt's commit must be on it;
   - the "not yet recorded" check reads that branch's record.
2. **`main`.** Replace the merge-base line with three checks:
   - `5dde5e3` is an ancestor of `origin/main`;
   - no non-Markdown path differs between `9dbb0c9` and `origin/main`;
   - `git diff --quiet 06b6e27 5dde5e3`, so the merge added nothing.

   Keep the checks of `9dbb0c9` against `HEAD` and against the live branch. I prefer the ancestor check to "main equals `5dde5e3`" so that a Markdown-only move of `main` cannot stop the review for nothing; under AP1 (b), nothing else should move it.
3. **The classification: confirmed as described.** Base `1310896` and head `5dde5e3`, as full SHAs, with `--merge-base`, and the policy file taken from `1310896`. PR62 changed no script, so the policy is the same at both ends. Expected: `"full": true`, `behavior-or-empty`.
4. **The runs and Codex.** Revision 1 names PR61's runs on `674a6bf` and on the prompt's commit, and threads on PR61. Name instead:
   - the run of record 45974990880;
   - PR62's run 49094797791 on `06b6e27`;
   - `main`'s push run 49434371829 on `5dde5e3`;
   - Codex's reviews of `06b6e27` (PR62) and `73f50f5` (PR61's last head), with no thread on either.
5. **The header.**
   - "after PR61's run and Codex's review" becomes after PR62's merge.
   - "a correction before the merge, or carried" becomes SV4 B2-C1 in its own pull request before SV5, or carried.
   - The Dev Manager's read becomes DM-105, since DM-104 is this consultation.
   - The deletion condition becomes: once the review is recorded and DM-105 is answered.
6. **The report adds one line for each blocking finding:** whether a sealed, undeployed `main` can carry it until B2-C1 merges, or whether it meets AP1 (a).

Everything else stays as in revision 1: the focus items, the threat model, the correction classes, the environment check and the reading list. The brief is still at revision 14 at `75a1191`, as the prompt says. As a revised prompt it gets its own TypeSafe reading, under the manager's process.

## 5. Item 3: PF01 1.21 and OD-87

**Verdict: agreed, with the post-merge read (DM-105).** I scanned both governing diffs now to test the consultation's premise. That scan is not the read.

- **PF01 1.21** (13 lines added, 4 removed):
  - SV3-P is described among the server slices;
  - in "The prototype first", it is placed after SV2-L, "after the composed server and before the real client";
  - AC3 gains SV3-P's preference screen, and the ranking ADR records SV3-P's ranking;
  - A07's row records band ordering as the launch answer;
  - the change note says no phase's acceptance changes.

  Nothing changes SV4's close, SV5 or any gate, so the premise holds: nothing acts under 1.21 before SV3-P.
- **The CI policy's line 13** now describes the chat job's B1 and B2 additions: F12's routes, B2's flows in process, and the push-token pool and installation identifiers among the scanned values. It changes no job, routing or gate.
- **What DM-105 must read in full:**
  - 1.21's sentences on HDE's boundary: "reads nothing from HDE beyond the Reader v2 pair read A01 already covers", "sends no preference to HDE", and HDE's own wording left to HDE's process;
  - OD-87 and its decisions record in glow-docs;
  - A07's answer and C15's note.

## 6. Item 4: a prevention, and the keep list

**Verdict: approved. A manager pull request stays a draft until its gates are met (AP3, AP4).**

- **Why a draft.**
  - No branch protection is configured, so nothing but a draft's state stops a click on the merge button.
  - PR62 was opened ready on 13 December at 09:38 UTC (its history has no `ready_for_review` event), and it stayed mergeable by click for about 39 hours with two gates open.
  - Step 7 says "Mark a full-scope PR ready once its final head is pushed", but practice has read that as "at once". PR60, for example, was ready throughout its reviews: Codex reviewed each new commit, which it does only on a ready pull request.
  - AP3 makes the rule exact.
- **CI still runs on a draft.** Foundation's `pull_request` trigger has no `types` filter, and no job checks for a draft. So the PR-run gate does not need the pull request ready.
- **Codex.** Opening as a draft starts no Codex review. Marking it ready starts one, and so does an `@codex review` comment (Codex's own summary says so). AP3 uses both of the consultation's forms:
  - **comments on the draft**, for each code head a review must see. Both of PR60's P2 findings fed B1's review, so losing Codex's early reading would cost something.
  - **marking ready as the last step**, so Codex's automatic pass on the final head is the last gate.

  One thing is untested: whether a comment starts a review on a draft. AP3 says what to do if it does not.
- **What exposure is left:** the few minutes of Codex's last pass, when only Codex's gate is still open.

**Found here: the keep list (AP5).**
- **The defect.** The branch cleanup's keep list (`KEEP`, `scripts/branch_cleanup.py:22`, pinned by `scripts/test_branch_cleanup.py:24`) names `main`, `claude/magical-wozniak-yfmmx2` and `claude/dev-manager`. App Manager 14's branch is not on it. Run 49434371815's summary lists `claude/fervent-cannon-68k6t6` as "deleted, merged into main", and `claude/magical-wozniak-yfmmx2` as "kept, keep-list".
- **It would have happened on an intended merge too.** An open pull request protects its head branch only while it is open.
- **Two governing texts already required the fix:**
  - the manager workflow's handover checklist (line 117);
  - the CI policy (line 72): a new manager branch needs a full-scope change that adds it "before the next merge".

  The handoff of 13 December recorded the branch as "off the keep-list; the open PR protects it". PR62 was that next merge. This is a manager mistake for the mistakes log, in the manager's own words.
- **No harm came of it.** The branch was restored at 01:01:05 (section 8). The cleanup deletes only fully merged branches, so no unmerged work was at risk.
- **AP5, the fix:**
  - in `KEEP` and in its test's pin, add `claude/fervent-cannon-68k6t6`;
  - keep `claude/magical-wozniak-yfmmx2` on the list: Implementation Control links to it by name 49 times (15 December copy), and the branch is frozen;
  - the CI policy's line 72 takes AP5's words.

  The first pull request from the manager branch to `main` carries all three. Its exact-head or delta review reads the two code lines. Until it merges, nothing merges (AP1 (b)), so the cleanup cannot delete the branch again.

## 7. Item 5: the revert branch

**Verdict: agreed. Leave it, and list it as unmerged in each branch report.**

- **What it is:** `revert-62-claude/fervent-cannon-68k6t6` at `8c9a264`. Its parent is `5dde5e3`, its tree equals `1310896` (checked), and no pull request is open from it.
- **The cleanup keeps it**, since it is unmerged.
- **While B2's review runs, it is AP1 (a)'s ready revert.** A pull request from it reverts PR62's change only.
- **After SV4 closes, it has no use.** It stays listed as unmerged. No session can delete it, and no one asks Nathan to (OD-58).

## 8. Records and Notion

- **Checked against GitHub:** every fact in the consultation and the relay line holds, with one point of precision:
  - the branch was restored at 01:01:05 by a click on the pull request's "Restore branch" button: the `head_ref_restored` event, by the `amthorn78` account;
  - it was not restored by GitHub on its own; the push the consultation times at 01:01:07 is that restore;
  - Notion uses the same wording. Nothing rests on it.
- **The keep-list miss (AP5)** is the one new record: a manager mistake to log.
- **DM-103:**
  - its report (`2a619de`) is on `main`, with its disposition in the review log;
  - a script finds AO1 to AO5 at `5dde5e3`, each new passage once and each old passage gone.
- **Notion** (read only). All three pages match `75a1191`:
  - **Implementation Control** (last edited 01:09:15 UTC): matched at `75a1191`; its branch report lists the revert branch as unmerged, with no pull request;
  - **the Dev Manager page** (last edited 01:10:24 UTC): DM-104's row reads "Pending";
  - **SV4's Work Register row:** its latest entry matches.

## 9. The words

Each old passage occurs exactly once in its file at `75a1191`, checked by script. The script applied the three pairs to copies, and found each new passage once and each old passage gone. AP3 and AP4 are governing Markdown in my words: applied as given, they need no further read before their pull request merges, only the script check at DM-105.

**AP3** — `docs/planning/manager-workflow.md` (step 7: a draft until its gates are met, and Codex's last pass):

> ```
>    - **Wait for Codex.** Marking a draft ready starts Codex's automatic code review; on PR18 it took about five minutes and finished after the merge. Mark a full-scope PR ready once its final head is pushed. Merge only after Codex's summary comment shows the code review completed on the final head, and verify each Codex finding like any other review finding. Codex's security reviews are no longer available (OD-41); the exact-head code and security review sessions are unchanged; the exact-head review prompt for a full-scope PR names its security focus areas explicitly, since it is now the only security reading.
> ```
> ```
>    - **A draft until its gates are met** (DM-104). No branch protection stops a click on the merge button; only a draft's state does. So every manager pull request, ordinary documentation included, is opened as a draft and stays one until every other item of the checklist above is met for its final head: the PR run, the exact-head review with its dispositions, and the Dev Manager's reads. Its description begins with the line *Draft until its pre-merge checklist is complete; the manager merges it.* A draft's pushes still start the Foundation run. While it is a draft, the manager asks Codex to review each code head that an exact-head or delta review must see, with an `@codex review` comment, so that Codex's findings still reach that review; if a comment on a draft starts no review, the review prompt says so and the review runs without that reading. A push after the pull request is marked ready (a correction, words) is made only after it is converted back to a draft.
>    - **Wait for Codex.** Marking the draft ready starts Codex's automatic code review of the final head, the last gate; on PR18 it took about five minutes and finished after the merge. Merge only after Codex's summary comment shows the code review completed on the final head, and verify each Codex finding like any other review finding. Codex's security reviews are no longer available (OD-41); the exact-head code and security review sessions are unchanged; the exact-head review prompt for a full-scope PR names its security focus areas explicitly, since it is now the only security reading.
> ```

**AP4** — `docs/planning/manager-workflow.md` (the handover checklist: the keep list):

> ```
> - checks the branch cleanup's keep-list (`KEEP` in `scripts/branch_cleanup.py`) against the branch the successor will push. A branch not on it needs a full-scope change that adds it before the next merge, or the cleanup deletes it once it is fully merged (the CI policy, "Branch cleanup"); the handoff says which;
> ```
> ```
> - checks the branch cleanup's keep-list (`KEEP` in `scripts/branch_cleanup.py`) against the branch the successor will push. A branch not on it needs a full-scope change that adds it, carried at the latest by the first pull request from that branch to `main`, or the cleanup deletes it once that pull request merges (the CI policy, "Branch cleanup"): an open pull request protects its head branch only until it merges (DM-104). The handoff says which;
> ```

**AP5** — `docs/operations/ci-and-branch-policy.md` (the branch cleanup: the keep list, with the code change in section 6):

> ```
>   - it is not on the keep-list: `main`, the manager branch `claude/magical-wozniak-yfmmx2` and `claude/dev-manager`, held in the script, so a change to it is full scope. A new manager branch needs that change before the next merge, or it is deleted once fully merged, as a fresh branch is;
> ```
> ```
>   - it is not on the keep-list: `main`, the manager branch `claude/fervent-cannon-68k6t6`, App Manager 13's frozen branch `claude/magical-wozniak-yfmmx2` (kept while Notion links to it by name) and `claude/dev-manager`, held in the script, so a change to it is full scope. A new manager branch needs that change in the first pull request from it to `main` at the latest, or it is deleted once that pull request merges, as a fresh branch is (DM-104);
> ```

## 10. Checks

- **Git:**
  - `git fetch`; `git ls-remote origin` lists five branches: `main` `5dde5e3`, `claude/fervent-cannon-68k6t6` `75a1191`, `claude/magical-wozniak-yfmmx2` `73f50f5`, `claude/dev-manager` `2a619de`, and `revert-62-claude/fervent-cannon-68k6t6` `8c9a264`;
  - `git diff --quiet 06b6e27 5dde5e3`: equal;
  - `git diff --name-only 9dbb0c9 5dde5e3 -- . ':!*.md'`: empty;
  - `git diff --quiet 8c9a264 1310896`: equal;
  - `git diff --name-only 1310896 5dde5e3` over the governing paths: only the CI policy and PF01;
  - `git diff --summary`: no mode other than `100644`;
  - `5dde5e3..75a1191`: Markdown only.
- **Scripts:**
  - DM-103's AO1 to AO5 at `5dde5e3`: ALL OK;
  - AP3 to AP5: each old passage found once at `75a1191`, applied to copies, each new passage then found once: ALL OK.
- **GitHub** (REST `GET` only):
  - `pulls/62` and `issues/62/events`; `pulls/61`;
  - runs 49094797791, 49434371829 and 49434371815, with their jobs;
  - the two gate logs, the two chat logs and the cleanup summary;
  - Codex's reviews, `ccr/review_threads` and its summary state on PR62 and PR61.
- **Notion,** read only: as in section 8.
- **Environment:** variable names only.
- **Not run:** any test, suite or reversal.

Status: complete
