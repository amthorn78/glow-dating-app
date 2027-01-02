# Manager workflow — manual relay

Nathan remains product and account owner. This is a high-trust AI implementation experiment run from the codebase, repository Markdown and Notion. Do not import Nathan's prompt libraries, HDE workflows or a new orchestration framework as governing authority. One narrow exception, for Sentinels alone, is under "Sentinels" below (OD-130).

## The process: Nathan relays every session by hand

Nathan's direction, 24 September 2026:

> "this will be a manual relay. You give me prompts for the implementors, I relay back their findings and you follow up as needed. that is the process. I reinitiate you manually as needed."
>
> "just make sure you don't restrict the implementor sessions, they can use whatever tools, subagents, wakeups, etc they need"

- **The manager writes prompts.** For each bounded work item it writes a persistent brief and a paste-ready prompt.
- **Nathan starts every implementation and review session himself.** He opens it in the app cloud environment the prompt names (OD-36), pastes the prompt, and relays that session's report back to the manager.
- **The manager follows up through Nathan.** It checks relayed findings against the pushed branch, then gives Nathan the next prompt: a correction, a review or a close-out.
- **Nothing unexplained goes to Nathan** (Nathan, 27 September 2026; OD-32): *"If you have questions, they need to go to dev manager. I am not sending any implementation prompts with mysterious outstanding items"*. An item is put to him only with what it is, what breaks without it, the options and the recommendation; otherwise it is not put. Questions go to the Dev Manager first, and Nathan sees only what is his to decide. An option goes to him only with what it gains: when the record gives no reason for the alternative, the item asks for his direction alone (AM4-02, AM5-23). A message that carries a prompt carries no other open item.
- **Nathan reinitiates managers.** Manager sessions (App Manager 1, App Manager 2, …) do not run continuously. Every manager leaves a self-contained handoff so the next one can start cold.
  - **Or he directs the outgoing manager to create its successor** (Nathan, 27 September 2026; OD-31): *"I want you to create a new version of yourself, App Manager 4. Make sure notion and your repo are current, and that all your procedures, parameters and github activity transition smoothly. Remember, all critical context should be either in notion or in repo."*
  - The outgoing manager then runs the handover checklist below, and creates the session with the remote-session tools, as it created the Dev Manager. It sends the [next-manager start prompt](start-prompts/next-manager.md) as the first message, and sets the manager PR's head branch as the session's outcome branch.

**The manager never starts implementation or review work itself.** It does not use subagents (Agent/Task tool) or remote-session tools for that work. When it needs something done, it writes a prompt for Nathan. Nathan brings the manager back when there is something to act on. The one exception is the Dev Manager below: Nathan directed the manager to create that session and relay to it itself. A successor manager, created only at Nathan's direction (OD-31), is not implementation or review work.

**Implementation and review sessions are not restricted in tooling.** They may use any tools, subagents, scheduled wake-ups or other capabilities their assignment needs. Their boundaries are about scope: owned paths, their own branch, and the reporting the prompt asks for.

**One work item at a time (Nathan, 24 September 2026).** *"I don't think we should start new tasks until CI and reviews are clear on a current one."*

- The manager starts or commissions no new work item until the current item's final head passes every CI job and its exact-head review is clean. New work items include implementation, diagnosis, documentation sweeps and feature preparation.
- Corrections, re-reviews and the merge close-out belong to the current item.
- **A Markdown-only item may run beside a code item** (Nathan, 19 November 2026; OD-75, M09's D-06). A research or policy item whose whole change is ordinary documentation (the trusted classifier's `ordinary-docs-only`) may start while a code item is open. It has its own brief, prompt, branch and message; it owns no path the code item owns, and neither waits on the other. One such item runs at a time. If its change turns out to be full scope, it stops and waits its turn.
- **The process is linear** (Nathan, 25 September 2026; OD-29): *"This process needs to be LINEAR."*
  - One task and one session at a time, inside the current item too. Never plan or offer two sessions side by side, except a Markdown-only item beside a code item (above).
  - Each message to Nathan carries at most one prompt or relay message, pasted in full. Never point him to a prompt in an earlier message.
  - That prompt is for the next task not recorded as complete. The next one comes only after the current task's report is verified and recorded. With a Markdown-only item beside a code item, this order holds within each item.
  - State a session's status only from Nathan's own words or its pushed branch.
- **A failure that can turn the current item's CI red belongs to the current item too** (Nathan, 25 September 2026; OD-21): *"CI needs to give us a dependable result. Investigate the failure now. If it is caused by this work or prevents this work from being verified, fix it as part of the current item. If it is unrelated, create a focused repair item and treat reliable CI as a prerequisite for accepting the affected work. A passing rerun alone does not resolve an intermittent failure."*

**Dev Manager (Nathan, 25 September 2026).** *"The Dev Manager should act as a second layer of oversight rather than as the primary implementer."* It is a persistent management and review session that the primary manager creates itself and consults by manual relay. It reviews, challenges and approves consequential architectural, implementation, workflow and process decisions, and it watches the documentation chain. It has no scoring. Its [charter](dev-manager.md) holds Nathan's direction, the triggers for consulting it, the relay and the records. The primary manager stays responsible for coordination and for moving work forward.

- **Messages travel by hand** (Nathan, 25 September 2026; OD-25): *"reports in repo and messages to relay manually"*.
  - The Dev Manager's reports stay in `docs/continuity/dev-manager/reviews/`, and each answer ends with a paste-ready message for Nathan to carry to the primary manager.
  - The primary manager gives Nathan paste-ready consultations in the same way. It no longer sends scheduled messages into the Dev Manager's session.
- **Two reads per code item** (Nathan, 19 November 2026; OD-75, M09's D-07). The Dev Manager reads a code item's brief before its first prompt goes out, and the pre-merge read before it merges. Between them, a finding, a correction or a session's stop goes to it only when its charter names the case (among them a design decision or a design blocker, a change to a security-boundary decision, governing Markdown, a prompt that authorizes credential use or live provider actions, a CI failure that seems to call for a re-run) or step 6's rule sends it. Everything else the item settles is listed for the pre-merge read.

**Mistakes log (Nathan, 25 September 2026).** *"I also want you to track your mistakes."* Every manager records its own mistakes in the [manager mistakes log](../continuity/manager-mistakes.md) when they are found, whoever finds them. That covers departures from the plan or process, wrong statements, commitments not kept and wrong commands. Each entry records what caught the mistake, its effect, the correction and the prevention. A new manager reads the log at the start. The standing rules the log's preventions set are in [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md), the manager practice rules (OD-66), each with a check and traced to its entries; a new manager reads PF02 after the current handoff and before the log. Each new entry names the PF02 rule it broke, or proposes a new or changed rule, and the same batch changes PF02 (PF02-R69; Nathan, 22 December 2026, OD-95), for the Dev Manager's read before that batch's pull request merges (PF02, "Maintenance").

| Session | Started by | Does | Never |
|---|---|---|---|
| **Manager** (App Manager *N*) | Nathan, with a start prompt or the current handoff; or its predecessor, at Nathan's direction (OD-31) | Reads state; writes briefs, prompts and handoffs; verifies relayed reports against pushed branches; classifies changes; integrates branches; drives PR/CI/merge; syncs Notion | Starts implementation or review work itself (subagents or remote-session tools); performs a commissioned work item unless Nathan directs it |
| **Implementation** | Nathan, pasting a manager prompt | Works within its owned paths on its own session branch from the named commit, using any tools, subagents or wake-ups it needs; runs the listed checks; pushes its own branch; reports | Edits manager-owned files or other sessions' branches; merges to main (the manager integrates) |
| **Review** | Nathan, pasting a manager review prompt | Reviews one exact head with any tools it needs; reports findings | Changes the reviewed branch |
| **Dev Manager** | The primary manager, with the remote-session tools (Nathan, 25 September 2026) | Reviews and approves consequential decisions and process; periodic process and build reviews; documentation oversight. Answers through report files on its own branch, with a relay message that Nathan carries (OD-25) | Implements, commissions sessions, merges, edits Notion or decides for Nathan |

## Cycle

1. **Start.** Check the environment first, by names only: `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` means the HDE-shared environment. Say so and never read or use the values. Then check the pinned toolchain (`node --version`, `npm --version`, `python3.14 --version`). Verify remote main, open PRs and the worktree. Look at the last daily run of `advisories.yml` on `main`, and at its date, here and before each prompt (the CI policy, "Security scans"). Read the current handoff, applicable instructions and the relevant code. Keep verified behavior, dated evidence, inherited plans and unresolved assumptions separate.
2. **Brief.** Choose one bounded work item. Write its persistent brief in `docs/planning/` using the template below. Do useful independent work before asking Nathan for a concrete missing input. If the brief makes architectural or procedural choices, consult the [Dev Manager](dev-manager.md) before commissioning it.
3. **Prompt.** Write the paste-ready prompt in `docs/ephemeral/YYYY-MM-DD-work-id-purpose.md`, linking the brief. Commit and push it on the manager branch, then give Nathan the exact text to paste. A fresh session must be able to act on it alone.
   - **Sweep every consumer first** (PF02-R25; OD-95). Before writing an implementation or correction prompt, run PF02-R25's five steps at the commit it names. The prompt says which terms were searched and which suites the trial ran, and lists every earlier test and database case expected to change.
   - **Say where the result goes.** Each prompt names the file and heading where its result will be recorded, so that a later manager finds it without reconstruction (DM-01 P6).
   - **Nathan sees each screen that changes** (DM-126, BM12; his question of 25 December 2026, "Is there any way for me to see mock-ups of any of this visually?"). A prompt for a session that changes a screen asks it to send him pictures of those screens with its findings, in the session: at phone size, from the rendered suite's browser, before and after where there was a before. They show made-up people alone, and no password or mailed code. They are never committed.
   - **A Dev Manager read first** for any prompt that authorizes credential use or live provider actions, before Nathan runs it (DM-01 P1; [charter](dev-manager.md)).
   - **Say which credentials a session holds, not only which it needs** (AM3-17, AM3-19). A session's environment is fixed when it starts: one started while the `STREAM_*` variables were set holds them until it ends. Its prompt or consultation then says "none added", never "none present", and tells it to check names only and never read or use the values.
   - **Say when a session may push again** (AM5-04, AM5-14; DM-32 1.14). A prompt whose session pushes code and then records tells it to push nothing more to its branch until the Foundation run on its code commit has finished. Since M04, a newer run of the same branch cancels an earlier run's application jobs, after a delay, and the earlier run's gate fails, so an early push discards the code run (the CI policy, "Documentation and agent-review policy"). This rule is what keeps a run of record.
   - **Make a stale prompt stop at its start gate** (AM5-15). A gate that checks only the prompt's own commit passes however late the prompt is run, so a prompt pasted again by mistake repeats its work. The gate also checks the live manager branch and stops if the prompt's work has already landed there: for an implementation or correction prompt, any change since the prompt's commit to a path the session would change; for a review prompt, a non-Markdown change after the reviewed head, or the review's own heading in its evidence record.
   - **Every prompt names the environment to start in** (OD-36): `Glow app`, which holds the Stream variables, only for a session that calls Stream; `Glow App - No Stream` for managers, the Dev Manager and offline sessions (DM-07 item 6 (c)). A task that needs network access or tools a cloud environment refuses may be allocated to an environment with a more open network policy, or outside the cloud sessions (Nathan, 5 October 2026; OD-40); the prompt names it, and the credential and connection rules are unchanged; the prompt's names-only environment check runs there too, and the session stops if an HDE, database or production credential name is present. **One exception, for Nathan's Codex environment** (OD-43, OD-99; DM-114): when the names are only `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY`, and the prompt authorizes no credential, no live provider action and no connection to HDE, Railway or a shared or production database, the prompt may let the session go on as `CLAUDE.md`'s "Environment" says. The prompt gives the command that starts the empty environment and the check to repeat inside it. **A prompt that meets those terms names both environments,** and Nathan chooses (DM-120). **Nathan also has a CLI agent running in an open environment** (Nathan, 23 October 2026; OD-43): a task that fails in a cloud session because of the environment (a refused host, a missing or blocked tool, a permission policy, the disk allowance) may succeed there, so the manager considers giving it to that agent before treating the failure as a blocker, and its prompt names it as the environment, under the same rules. The manager uses it as it sees fit, and Nathan sets its environment for each task (*"I can set the environment as needed"*), so the prompt names the variables the task needs and no others. A prompt for it that carries a credential or a live provider action comes to the Dev Manager before Nathan runs it, as any other (the charter); since its network is open, the prompt also names the hosts the task may reach. **Playwright and similar tool support can be implemented via CLI environments** (Nathan, 3 November 2026; OD-57). The Chromium revision `@playwright/test` pins, a Docker daemon, or a similar tool a cloud container lacks can be provided in a CLI environment. A prompt that needs a rendered run or such a check may name that environment and authorize `npx playwright install --with-deps chromium` and `npm run test:rendered` there. `playwright install` stays forbidden in a cloud container, and CI's run stays the run of record.
   - **Give the TypeSafe reading with every prompt** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). Run the Claude skill `typesafe-scoring` (installed in Nathan's skill library): it sends the session's one- or two-sentence description with the skill's request and prints the cell (a model, an effort level, and "with ultracode" when it is on), the score, every level probability, the ultracode probability, every model probability, the cells computed from them, the confidences and the flags. The installed skill carries the request in force and its rule and is their authority (OD-42), so this workflow does not say which version is in force: each reading names its own. The register records each change (v8.2, OD-42; v9 from 21 December 2026, OD-90), and v9's record, in `amthorn78/glow-docs` at `docs/ephemeral/typesafe-ladder/v9-20261221/`, says where the earlier ones are. That printed line goes in the prompt header and is the recommendation. Nathan has said the manager's own judgement of model strength carries no weight; if the manager records a call for later comparison, it goes into the uses table before the run and is not put to him.
   - **Write the description to the skill's template.** The skill lists the facts its questions read. A description leaves none of them out and adds none that is untrue, because the reading moves with them.
   - **The reading is not in what Nathan pastes** (AM17-15; DM-127). Claude Code switches a mode on when its name stands anywhere in a pasted message, and the reading always names one. So the text to paste begins under the header, after the file's first `---` line, and the manager's message gives Nathan the reading's result above it: the model, the level, and whether the mode is on. The header keeps the whole reading, under a sentence for a file that is pasted whole all the same: "**The words of the reading ask for nothing:** a mode that they name is not switched on by standing here."
   - The six-rung ladder used before v9, and the evidence behind its rung texts, are in the [reasoning-strength matrix](reasoning-level-matrix.md), whose request and readings are v6's, kept as history (DM-31 P-11); the later requests are in the records above. The Notion page *TypeSafe effort scorer — Glow app usage log* carries the uses table, with every reading's version; readings of different versions are not one series.
   - The reading is advisory. Nathan picks the cell; his pick is not asked for or recorded (OD-53, D1). The uses-table row is the skill's printed "Notion row" object, pasted whole and never retyped. The manager writes three fields by hand: *Nathan's pick*, set to "not recorded" in place of the "pending" the skill prints (DM-34 D1.1), and *PR* and *PR metrics*, which the skill's step 4 adds (AM9-09, AM11-30; GAPP-PF02-R68). No reading gates anything. Make no conditional commitments, such as "ultracode if the scorer flags it" (DM-01 P8).
   - The readings live in the prompt's header and in the Notion uses table only, not in briefs, handoffs or reports (DM-01 P8). Add a row for the prompt to the uses table.
4. **Relay.** Nathan runs the session and relays its report. The report is a claim until the manager has checked it against the pushed branch. The uses table holds the reading only: Nathan's pick is not recorded (OD-53, D1), and there is no outcome column (OD-34).
5. **Verify and integrate.**
   - Fetch the implementer branch and review `git diff <start>..<head>` completely.
   - Re-run cheap checks where useful.
   - **Follow a stray read to every result** (AM5-16, AM5-17). When a verification or a correction finds a read that can take in rows from outside what it measures, such as another race, another iteration or an earlier run in the same database, it lists every result computed from those rows (counts, controls, the oracle) and every record that reports one, and checks each.
   - Classify the whole change (command below).
   - Integrate with `git merge --ff-only <head>`, or a merge commit if the manager branch moved. A merge's message comes from a file, as a commit's does (AM21-39).
   - **Search for secrets before every push,** a documentation push included: `python3 scripts/security_scan.py secrets` (M12). The repository is public, so afterwards is too late. Each prompt asks the same of its session.
   - Push the manager branch and read the actual CI job steps and results.
   - **A session's run of record is the session's** (AM6-01). While it is open, the manager does not subscribe to, watch or chase it: when a report leaves it open, the manager gives Nathan a relay message for that session. Once the session reports it finished, the manager reads its logs to verify the report, as this step requires.
   - **A session branch outside the push filter** (AM7-02). The Foundation workflow runs on a push only for the branches its push filter names (the CI policy, "The push filter"). M04 added `ccr-**`, the form B2-C1's harness gave its branch, while the repository is public (OD-51). A session's harness may still name its branch otherwise. Such a branch starts no run, and the prompt says so. The run of record for its code is then the PR run on the manager-branch head that integrates it, which the manager reads as its own branch's run, after confirming and recording that every non-Markdown path at that head is byte-identical to the session's code head.
   - **Batching records** (DM-01 P2). While a code PR is under review, every manager push to its head branch starts a full PR run and moves the branch head. So batch the manager's records: push them only when a session needs them (a brief or prompt it must read) and at close-out, not after each step. Integrate Dev Manager reports in the same batches. End every batch with the repository–Notion match check below. The current handoff stays under 5 KB and routes only. A follow-up goes to its owning brief or the P11 plan when it is recorded, or, when the owning item has no brief yet, to a "Carried to <item>" section of one file, `docs/planning/carried-to-later-items.md`; that item's Work Register row points to it, and its brief folds it in. Each merge receipt commit-pins the item's links into `docs/ephemeral/` and prunes its prompts (M05 S4 and S6; DM-31 3.6).
   - **Per-pass evidence** (M05 S3; DM-31). Each pass's evidence record keeps one template: identity, the run of record, a checks table, deviations, and what the review must know. About 150 lines is the target, more only with a stated reason; what the review must know is never cut. Review reports are linked, not copied.
   - **Supersession sweep** (AM3-08, AM3-10, AM5-10, AM5-13). Run it before each records commit. When a batch applies a decision that replaces an earlier one, or freezes or moves a document, search the repository and Notion's standing lines for the old wording, a brief's previous revision number included, and for links to the old home, for example `grep -rn '<old phrase>' docs` (AM5-22, AM11-11). When a batch changes a status, such as a session starting or ending, also read the status lines of each document it changes, headline first. Fix every living document that still treats the old state as current. Dated records and snapshots keep their history, with a supersession note where they would otherwise mislead.
   - **No acceptance on a rerun alone** (OD-21). A head whose run failed intermittently is not accepted because a rerun passed. The failure needs a diagnosis, and then either a fix or a recorded, reviewed explanation. Reliable CI is a prerequisite for accepting the affected work.
   - **Push runs as evidence** (DM-32 1.12). A push run counts as evidence for code only if its Foundation gate log says `Application checks passed`. Otherwise use the PR run, which compares from the merge base. Why a push run can fail that test (it compares against the previous push, and a newer run of the same ref discards it) is in the CI policy, "Documentation and agent-review policy".
6. **Review and follow up.** For full-scope changes, write a bounded review prompt for an exact head; Nathan runs it in a separate session. Findings go back as correction prompts (same or new implementation session). Every new head needs its own checks and review; an earlier-head review never certifies a later head.
   - **A small correction gets a delta re-review** (M05 S2, on DM-31's terms; OD-53). A correction of 60 or fewer non-test lines that answers a review finding is re-reviewed by a delta review, not by a new full exact-head review. Its non-test lines are the lines it adds and removes, as `git diff --numstat` counts them from the commit its prompt names to its session's code head, in every file but Markdown and tests; the proof's suite, case and support modules are tests, and docstrings and comments count. A brief or a Dev Manager read that confirms a delta review before the code exists makes it conditional on that count. The delta review reads every path the correction touches as it stands at the head, not the diff alone, and keeps the review's security focus. Its prompt follows Codex's pass on the commit that holds it, in the same cycle, and Codex still reads the final head. A larger correction, or one that changes a design, still gets a full exact-head review.
   - **Name the code head.** A review prompt names the head that carries the code under review, not a later records commit. The review report states the commit of the prompt text it received (DM-01 P2).
   - **A review of a route, or of something private, also attacks** (PF01, P09, "Security testing"; OD-123). From M12 on its prompt has the session try to break the change on a throwaway server with made-up members, by P09.4a's list as far as it fits. The report says what was tried, what worked and what the model refused. What a stranger could use goes to the manager privately, and not into a public record, until it is mended.
   - **Design decisions.** A design decision that arises here, such as a design blocker, goes to the Dev Manager before it is treated as settled. When the decision rests on a live finding, the exact-head review must confirm that finding live, and the decision stays conditional until it does (DM-01 P4).
   - **Wait for Codex before a review prompt** (AM7-13; DM-28 2.4; DM-30 4.2; DM-31 3.3). Before giving Nathan an exact-head review prompt, or a correction prompt for code under review, wait until Codex's review has completed on the code head and on the commit that holds the prompt, and handle each finding first; a new finding then joins that pass instead of starting another. A pass shown running with no result is not complete. **If a Codex review shows running with no result 60 minutes after it started, the manager posts `@codex review` once on that PR** (DM-29 2.3; OD-53), and tells Nathan if that pass stalls too. When a new finding may change code under a review already with Nathan, tell him to hold it.
   - **What a correction pass is for** (Nathan, 19 November 2026; OD-75, M09's D-07). A correction pass is commissioned only for a defect in application behaviour, a defect at a security boundary (authorization, revocation, privacy, data ownership or the protected HDE boundary, a staff restriction and an owner's removal included), or a false claim that a decision or the merge would rest on. A review prompt's correction classes are drawn from those three. A missing test of the item's own behaviour is a correction only when that behaviour is at a security boundary or an acceptance check of the item's brief rests on it. Anything else a review finds, such as the reach of a static scan or a guard, a test of behaviour the item does not change, or a record's wording that misleads no decision, is written down in the evidence record as a limit and carried under rule (b) below, as DM-68 and DM-78 ruled in SV3.
   - **Fix or carry, by rule** (DM-23; DM-31 3.4). (a) A defect in a stage's own code is fixed before the merge if it misses an item of that stage's prompt or falls in a correction class its review prompt names. (b) A nit, one that misses no item and is in no class, is a recorded follow-up. (c) A defect that no offline test can show, because only P11's environment produces it, is carried to the P11 plan. (a) wins over (c) whenever a unit test can show the defect. The Dev Manager is still consulted when the fix's design changes or departs from a condition it set (DM-25 2.1); when the fix changes a security-boundary decision (authorization, revocation, privacy or data ownership), a contract, a dependency or a component's interface; when the rule does not decide; or when a charter trigger applies. Any other fix is listed for the pre-merge read (OD-75, D-07). A fix whose effect on a security-boundary decision is unclear counts as changing it. The exact-head review reads the fix against the rule. A fix needs no consultation first when it only makes code do what a Dev Manager condition already says, in that condition's words, and changes no design, interface, contract or dependency, even on a security boundary. The correction's brief names the condition, and the next consultation confirms the fix against it. (DM-45, section 16.)
7. **Merge and close.** Follow [CI/review policy](../operations/ci-and-branch-policy.md). No branch protection is configured on this repository (the CI policy, "Branch enforcement limitation"; OD-51, OD-52), so fill in a **pre-merge checklist** in the PR description before merging (DM-01 P7):
   - the ID of the PR run (event `pull_request`, read from `get_workflow_run`) on the exact head, whose Foundation gate says `Application checks passed` (DM-30 4.3; AM8-10);
   - the exact-head review report for that head;
   - Codex's summary, showing its code review complete on that head (its security reviews are no longer available: Nathan, 22 October 2026, OD-41);
   - the Dev Manager's dispositions in the review log for any governing Markdown the PR carries, with reads that cover its final text (DM-01 P1; a read covers one commit, per the charter);
   - PF02's "Folded in to" line, naming the mistakes log's last entry (PF02-R69);
   - each entry that the change adds to `security/accepted.toml`, with who read it (the CI policy, "Security scans").

   Then:
   - **A draft until its gates are met** (DM-104). No branch protection stops a click on the merge button; only a draft's state does. So every manager pull request, ordinary documentation included, is opened as a draft and stays one until every other item of the checklist above is met for its final head: the PR run, the exact-head review with its dispositions, and the Dev Manager's reads. Its description begins with the line *Draft until its pre-merge checklist is complete; the manager merges it.* A draft's pushes still start the Foundation run. While it is a draft, the manager asks Codex to review each code head that an exact-head or delta review must see, with an `@codex review` comment, so that Codex's findings still reach that review; if a comment on a draft starts no review, the review prompt says so and the review runs without that reading. A push after the pull request is marked ready (a correction, words) is made only after it is converted back to a draft.
   - **Wait for Codex.** Marking the draft ready starts Codex's automatic code review of the final head, the last gate; on PR18 it took about five minutes and finished after the merge. Merge only after Codex's summary comment shows the code review completed on the final head, and verify each Codex finding like any other review finding. **A refusal because of Codex's usage limits does not block** (Nathan, 23 December 2026), here, in step 6's wait or in the checklist above. The manager asks once for the final head, and records the refusal with its commit and time. The exact-head review, any delta review and the Dev Manager's read are still needed. Any other failure, and a pass still running, waits as before, and a finding Codex has posted is still answered. Codex's security reviews are no longer available (OD-41); the exact-head code and security review sessions are unchanged; the exact-head review prompt for a full-scope PR names its security focus areas explicitly, since it is now the only security reading.
   - Merge within the standing app-only authorization.
   - Verify actual main.
   - **Bring `main` into the manager branch** (DM-57). Before any new commit on the manager branch, the receipt included, fast-forward it to `main` (`git fetch origin main`, then `git merge --ff-only origin/main`). If commits already follow the merged head, merge `main` into the branch instead. No history is rewritten, and the next PR's merge base is `main`'s merge commit.
   - Record an ordinary-documentation receipt in `docs/testing/evidence/`.
   - Update the current handoff and sync Notion (Implementation Control and the Work Register row). With each new revision of PF01 the manager reads what every open row of the Work Register says of the plan, and brings it in line in the same batch.
   - Prune closed prompts once their unique content lives in persistent homes.
   - **Report the branch state** (OD-09, OD-39; AM5-24). At each merge, list every remote branch: which are fully merged into `main`, and which hold unmerged work, with the reason each is kept. Keep `main`, the manager branch and `claude/dev-manager`. Since M04, the branch cleanup deletes the fully merged branches when a merge reaches `main` (the CI policy, "Branch cleanup"): the manager reads that run's job summary, records its deletions in the merge receipt, and checks the remote against it. Whenever a cleanup run fails, the manager lists the branches by hand and records them in the merge receipt; the next cleanup run deletes the fully merged ones. A session cannot delete a branch, and the manager never asks Nathan to (OD-58).
   - **Link Notion only to `main`, a commit ID or the manager branch**, never to an implementation or review session's branch, which is deleted once merged.
   - If Notion is unavailable, record the pending sync in the repository.

**Waiting checkpoints** (DM-01 P6). Before any long wait (a relay, a review, a Dev Manager report), the manager records in the current handoff what it waits for, from whom, and what it does if nothing arrives. Compaction or a handover then loses nothing. Each names the cause of the wait (a session running, a relay, a decision of Nathan's, an external party) and when it started, so a reforecast can keep hands-on time apart from waiting (PF01 §11; M05 S8).

**Handover checklist** (OD-31). Before a successor starts, the outgoing manager:

- pushes every records batch and reads its CI;
- brings Notion into line with the repository at that commit, with readbacks;
- moves anything the successor needs out of its own session files, such as request templates or drafts, into the repository or Notion;
- routes the current handoff to the successor: who holds the branch, what is in flight, who carries it, and what comes next;
- checks the branch cleanup's keep-list (`KEEP` in `scripts/branch_cleanup.py`) against the branch the successor will push. A branch not on it needs a full-scope change that adds it, carried at the latest by the first pull request from that branch to `main`, or the cleanup deletes it once that pull request merges (the CI policy, "Branch cleanup"): an open pull request protects its head branch only until it merges (DM-104). The handoff says which;
- brings the next-manager start prompt up to date;
- once the successor starts, pushes nothing and edits nothing in Notion. The branch head at that moment is its handover commit.

**Notion and the repository** (Nathan, 25 September 2026; OD-26 and OD-27, with OD-53).

- **What Notion carries.** Implementation Control carries a summary of the operational guidance, as its operating procedure, with links into the repository at the commit it names (OD-53, S5), and a matching copy of the owner-direction register, on its own page. Nathan: *"operational guidance should live in notion, not just in repo, do not ignore that resource, it is critical"*.
- **Which copy wins.** Nathan made keeping the two consistent the primary manager's responsibility. App Manager 3's rule: **the repository wins, and Notion is corrected to match.** Sessions read the repository at an exact commit, and Git keeps its history.
- **The match check.** Every records batch and every close-out ends with a check, confirmed by a readback, that the register copy matches the repository at the batch's commit and that the procedure summary is still true at it. The summary names the commit its links point to; when a governing text changes, the summary is checked and its stamp moved. A mismatch is a defect, fixed at once. The check ends with PF02-R11's two scripts, after the last write: a search for each old value the batch replaced, and a comparison of each standing line with its present value.

**Writing to Notion: a checklist.** AM3-04 repeated AM2-11, so these preventions are now a checklist the manager runs on every Notion write:

- Write no bare filename with an extension, such as `name.md` or `name.py`. Notion turns it into a web link. Describe the file instead, or link its repository URL.
- Escape a literal `$` as `\$`.
- In a rows-mode query, wrap the filters in a group (AM3-01).
- Read back every write and compare it with what was intended.
- When a status changes (a session done, a review recorded, a PR replaced), update every property and page body that states it, then query the touched databases for the old wording before the batch ends (AM5-02, AM5-03). The query reads every property, links and URLs included, not only text; when a branch or PR is replaced, it looks for the old branch name and PR number in each (AM5-07).
- Before creating a row, search the database for its Work ID; the old-wording query also looks for duplicate Work IDs (AM5-11; DM-08 section 8).

**Claims: a checklist** (DM-01 P8; AM7-05, AM7-08, AM7-10, AM8-03, AM8-04, AM8-06, AM8-08 and AM8-11; M05 S7; DM-31 3.5). Before a claim goes into a record, a prompt or a message:

- Say *every*, *no* or *never* only after tracing each path.
- Copy a source's qualifiers in its own words.
- Check every count in a message to Nathan against its source.
- Name what clears a stuck state.
- Fetch a whole Notion page, write a property and the body together, and read both back, and read back the whole status section, not only what changed.
- After an edit, read back every whole bullet or line it touched, and check each count and status word in it ("three", "now", "next", "pending") against the edit (AM11-02, AM11-08).

## Sentinels

A Sentinel is a scheduled agent of Nathan's for a duty that goes on after a work item has ended. It watches something, looks at it again or does it later, and reports to him. It reads and reports, and does nothing more unless he gives it a named right. One subject has one Sentinel for the whole of Glow, so the app has none of its own (Nathan, 1 January 2027; OD-130).

- **The exception.** For Sentinels, and for nothing else, two sources from outside hold here too: HDE's Build Notes, entry 2.29 (`amthorn78/glow-docs`, `docs/hde/pfcanon/`, the highest version; once its text has moved on from there, the place in HDE's canon that holds it), and the skill `glow-sentinel-setup`. The rest of HDE's process does not come with them: not its change lanes, its prompts or its receipts. **Who does what among the app's sessions is said here, and not by the skill.** It can load by itself in any session, and it then offers to write a contract. An item's session proposes (below), and goes no further.
- **SENTINEL-1, "Known flaws in Glow",** looks at the engine and at the app ([its contract](https://app.notion.com/p/4484590a05eb81d18c5fcbbb516affcf); [the registry](https://app.notion.com/p/4484590a05eb817c8c55ff96cba266de)). Once a day it reads whether `advisories.yml` ran and what it said, `security/accepted.toml`, the Python in the `Dockerfile`, and a count of its own by `security_scan.py daily`. **It covers nothing until the registry says Active.** After that, too, the manager looks at the daily run itself (step 1). **What a Sentinel reports is an observation.** No acceptance check, review or receipt of ours rests on it.

**When a session meets a duty that outlasts its item,**

1. it reads the acceptance checks of the item's brief. If one of them asks for that duty, or if that is not clear, the duty stays in the item. A defect that makes the item unsafe stays in it too, and what PF01 asks for before a release stays in the plan. A Sentinel never takes the place of an acceptance check, a review, a run or the manager's own look, and it never hides a defect that is open;
2. if none asks for it, the session's report proposes it: what to watch and why, how often, what it reads, and which check is met without it. The item goes on meanwhile. If it closes before Nathan has answered, its record says that the point is open and that nobody watches it;
3. the manager looks in the registry whether a Sentinel there can take it, and brings the proposal to Nathan;
4. on his word a session of its own, with a prompt of the manager's, prepares and rehearses it with the skill. In Notion it writes in the registry alone, and into this repository nothing. He agrees to the contract, and he alone starts it. It counts as running only once the registry shows its four proofs. The item's record and the registry then name each other.

**What has to be built is no duty for a Sentinel.** It stays in the plan.

**When SENTINEL-1 finds something in the app,** Nathan gives the manager the link of that run. The app's sessions mend it or list it, by the CI policy's rules and times. Nobody here touches the finding: the Sentinel sees the change the next day and closes it itself.

**Nathan is told before one of these changes,** since SENTINEL-1's checks rest on them, and a prompt that changes one says so:

- the name or the schedule of `advisories.yml`;
- the command `security_scan.py daily`, or its lines "OSV read … locks", "Review due for acceptance …", "Scan failed: …" and "Unlisted advisory …";
- the place or the fields of `security/accepted.toml`;
- the three locks that the server and the phone app are built from (`services/api/requirements.lock`, `services/api/requirements-server.lock`, `apps/mobile/package-lock.json`), by their names, or one more such lock;
- an address that the command downloads from or asks, since the Sentinel's network opens only a few;
- the CI policy's times for a known flaw, which its contract repeats;
- the line `FROM python:` in the `Dockerfile`;
- and before anything of the app is served for the first time.

**App sessions leave alone** the engine's repository, its alerts in `glow-docs` and the GitHub App that writes them; SENTINEL-1's contract, prompt and task; and the environment "Glow Sentinels". What the app needs changed there, the manager names to Nathan. Nothing from those alerts goes into this repository, and no flaw of the engine's that he has not decided.

## Branches and pushes

- A cloud session can push only its own working branch.
  - An implementation session first runs `git fetch origin <manager-branch>` and `git merge --ff-only <start-sha>` on its own branch, then verifies `git rev-parse HEAD`. It pushes only that branch and reports the branch name and head SHA.
  - The manager integrates relayed branches into its own branch, which is the PR head.
- A manager that Nathan starts by hand cannot push the previous manager's branch. It continues on its own branch from the previous head, opens a replacement PR and closes the old PR with a link to the new one.
- A successor created by its predecessor (OD-31) has the manager PR's head branch as its outcome branch. It pushes that branch, and the PR stays.
- Concurrent writers need disjoint owned paths. Never let two sessions edit the same file uncoordinated.
- **Branch and PR discretion.** Nathan, 24 September 2026: *"I will trust you to manage the branches and PRs as you see fit."* The manager decides branch and PR mechanics within these rules. Merging still requires the gates in the [CI/review policy](../operations/ci-and-branch-policy.md). It never uses force-pushes or rewritten history.
- **Actions re-runs.** A rerun can confirm a diagnosis; it never resolves an intermittent failure by itself (OD-21). The manager session's GitHub integration cannot re-run Actions jobs; on 24 September 2026 a failed-jobs re-run returned `403 Resource not accessible by integration`. **The manager never asks Nathan to perform a GitHub operation, a re-run included** (Nathan, 8 November 2026; OD-58): *"asking me to do github actions is incorrect"*. When a failure seems to call for a re-run, the manager takes it to the Dev Manager first (OD-32), with options that need no action from Nathan. Pushing an empty commit to trigger CI is not allowed.

## Classification (trusted base policy)

Run this from the repository root. The policy runs from a temporary directory outside the candidate tree, and no candidate code runs:

```bash
git fetch origin main
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Pass full 40-character SHAs, from `git rev-parse` as above: the policy fails closed on a short SHA, answering `missing-or-invalid-comparison` (AM3-14, AM5-01). Use the PR's base SHA when it differs from `origin/main`. A change made only of Markdown files classifies as `ordinary-docs-only`: no application checks and no code or security review. Two exceptions stay full scope (Nathan, 24 September 2026; the classifier on `main` has enforced both since M02 merged that day):

- any path under a `.claude/` directory;
- a comparison with more than one merge base.

When `git merge-base --all` returns more than one base, review against `origin/main` directly, not `origin/main...HEAD`. The manager still reads the diff when integrating. Anything else is full scope. For workflow or classification-policy changes, also inspect the entire workflow diff and the actual job steps and results; candidate-controlled YAML can bypass its own checks. The classifier always comes from `main`, so a policy change affects later PRs only after it merges.

## Brief template (persistent, `docs/planning/`)

A brief contains:

- Work ID and title
- Owner and manager
- Starting commit and manager branch
- Outcome
- Owned paths (writable)
- Manager-owned paths
- Exclusions
- Dependencies and inputs
- Acceptance checks, as exact commands with expected results
- Classification expectation
- Evidence home
- Report format
- Review plan

## Prompt template (disposable, `docs/ephemeral/`)

A prompt contains:

- Header: owner, brief link, deletion condition.
- Role line: "You are an implementation (or review) session started manually by Nathan; you are not the manager."
- Environment check and credential rule.
- Start gate: fetch, fast-forward to the named SHA, verify; then check the live manager branch, so that a stale prompt stops (step 3, AM5-15).
- Deliverables limited to owned paths, with the explicit exclusions.
- Checks to run.
- Push rule: own session branch only.
- Report format: branch, SHAs, tree, changed paths, every check with exact results, failures, deviations, open questions.
- Tooling line: "You may use any tools, subagents, scheduled wake-ups or other capabilities you need."

Store inert evidence and receipts in `docs/testing/evidence/YYYY-MM-DD-work-id-purpose.md`.

## Boundaries

- Feature work stays paused until Nathan's recorded direction resumes it. His directions are in the [owner-direction register](../continuity/owner-directions.md). Reconcile P06.1 prerequisites with Nathan before commissioning live work. Never turn fixture success into production acceptance.
- HDE source, canon, database objects, credentials, services and shared resources remain protected by effect.
- P11 owns app database wiring and migrations after ownership prerequisites.
- No legacy-user migration is needed; legacy retirement still needs its own consumer, backup and authorization review.
- No credentials belong in source, prompts, reports or Notion.
