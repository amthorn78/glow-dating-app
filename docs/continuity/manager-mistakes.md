# Manager mistakes log

Nathan's direction, 25 September 2026: *"I also want you to track your mistakes."*

Each Claude manager records its own mistakes here when they are found. A mistake can be found by Nathan, a reviewer, a check, a tool's guard or the manager itself. Each entry says what happened, what caught it, its effect, the correction and what prevents a repeat. The log is part of the record of this high-trust experiment. It does not replace the evidence records.

**The standing rules are in [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md)** (OD-66): each prevention here that still applies is stated there once, as a rule with a check, traced to its entries. This log stays the dated record of what happened (OD-11): evidence, not authority.

**Adding an entry**

- Add the entry when the mistake is found, in the same change as its correction where possible, and add a row to the summary.
- Name the PF02 rule the mistake broke, or propose a new or changed rule, and change PF02 in the same batch (PF02-R69; OD-95).
- Number entries per manager: `AM2-01`, `AM3-01`, and so on.
- Choose one kind:
  - **process:** departed from the plan or the manual-relay process;
  - **accuracy:** a wrong statement in a prompt, record or report;
  - **follow-through:** a commitment not kept;
  - **execution:** a wrong command or tool use.
- Record what actually happened, including who caught it. Never soften an entry or leave one out.
- **Every mistake gets a summary row. A full section is needed only when the mistake reached a record, a prompt, Nathan or `main`** (DM-01 P8, 25 September 2026). A slip that its own tool caught, with no effect, needs only its summary row.
- **A repeated prevention becomes a checklist item.** When a mistake repeats one already logged, move its prevention into a checklist the manager actually runs, such as a PF02 rule's check, the manager workflow or a start prompt, and say where in the entry.

## Summary

| ID | Date | Kind | Mistake | Caught by |
|---|---|---|---|---|
| AM2-01 | 24 Sep 2026 | accuracy | M02-I1 prompt said downloads work in a clean `env -i` process; true for curl, not npm | M02-I1 implementer |
| AM2-02 | 24 Sep 2026 | accuracy | M02-I1 prompt prescribed a bare `npx expo install`, which the config guard rejects | M02-I1 implementer |
| AM2-03 | 24 Sep 2026 | execution | Ran the pin test with `python3.12 -I`, which cannot import it | App Manager 2 |
| AM2-04 | 24 Sep 2026 | accuracy | M02-C1 prompt body pointed to sections named only in its unpasted header | App Manager 2, before giving the prompt to Nathan |
| AM2-05 | 24 Sep 2026 | execution | Did not capture the send time of the delta review's TypeSafe request | App Manager 2 |
| AM2-06 | 24 Sep 2026 | process | Merged PR18 three seconds after marking it ready; Codex's automatic review found a P2 after the merge | App Manager 2, reading PR18 during the close-out |
| AM2-07 | 25 Sep 2026 | follow-through | Promised to deal with the old session branches after M02 merged, then did not | App Manager 2, while compiling this log |
| AM2-08 | 25 Sep 2026 | process | Handed over a work queue of its own instead of the plan's next step, the P06.1 proposal | Nathan |
| AM2-09 | 25 Sep 2026 | process | The next-manager start prompt left PF00, PF01 and the Claude handoff out of the required reading | App Manager 2, while fixing AM2-08 |
| AM2-10 | 25 Sep 2026 | process | Tried to run the Setup script by hand in the manager session instead of handing over to a new session | Tool permission guard, then Nathan |
| AM2-11 | 25 Sep 2026 | execution | Three Notion slips: a bare `.md` filename became a broken link, an update's match text omitted link markup, and a status block called current policy "history" | App Manager 2's readbacks |
| AM3-01 | 25 Sep 2026 | execution | A Notion readback query passed a bare property filter where the tool requires a group, and failed validation | The Notion tool's input validation |
| AM3-02 | 25 Sep 2026 | follow-through | Pushed records that did not recommend ultracode for the I1 review, although the manager had committed to recommend it if the scorer flagged it, and the scorer did | App Manager 3, while syncing Notion |
| AM3-03 | 25 Sep 2026 | execution | Ran the trusted classifier with `--head HEAD` instead of a SHA; it failed closed | The classifier's fail-closed output |
| AM3-04 | 25 Sep 2026 | execution | Bare Python module filenames in a Notion row became broken web links, the AM2-11 slip with `.py` | App Manager 3's readback |
| AM3-05 | 25 Sep 2026 | process | Named the I1 review head, then changed the review prompt in a later commit, so the text Nathan received was not the prompt at the named head | The Dev Manager (DM-01 P2) |
| AM3-06 | 25 Sep 2026 | accuracy | Wrote the Dev Manager read into the governing documents as in force, while its disposition said it awaited Nathan | The Dev Manager (DM-03 G1) |
| AM3-07 | 25 Sep 2026 | accuracy | Recorded Nathan's principle as conditional on the I1 review along with the display rule, and left ADR 0003's interim safeguard out of PF01 | The Dev Manager (DM-03 G3, G4) |
| AM3-08 | 25 Sep 2026 | accuracy | Two consistency slips in one batch: the brief both granted and excluded `.github/`, and freezing the Claude handoff left two operations pages citing its inventory as current | The Dev Manager (DM-03 E1, E2) |
| AM3-09 | 25 Sep 2026 | follow-through | Revised PF00 and PF01 several times without updating Notion's operating procedure, which still cited PF00 1.4 and PF01 1.5 | The Dev Manager (Notion operational-guidance note) |
| AM3-10 | 25 Sep 2026 | accuracy | Applied ADR 0004 in some documents and missed six others that still stated the superseded same-logical-database preference as current | App Manager 3, while writing the HDE contract request |
| AM3-11 | 25 Sep 2026 | process | Planned the I1 review and the flake diagnosis to run side by side, and in chat offered Nathan a second prompt while he was starting the first, pointing him to an earlier message for it | Nathan |
| AM3-12 | 25 Sep 2026 | accuracy | Told Nathan the I1 review was running, and later the only task running, when he had not started it | Nathan |
| AM3-13 | 26 Sep 2026 | accuracy | Recorded in ADR 0003's Context and the brief, as established, that the other member receives S15's text in `member.updated` events; I1's harness could not show which event carried it | The exact-head review of I1 (finding 4) |
| AM3-14 | 26 Sep 2026 | execution | Ran the trusted classifier with a short base SHA; it answered `missing-or-invalid-comparison`, and the re-run with full SHAs gave `ordinary-docs-only` | The classifier itself |
| AM3-15 | 26 Sep 2026 | accuracy | The handoff's "Branches" section kept saying that every other remote branch was merged into `main` after the I1 and flake session branches were integrated only into PR26 | App Manager 3, checking branches for C1's integration |
| AM3-16 | 26 Sep 2026 | accuracy | The C2 prompt told the session that RT2 and RT3 HOLD on a `feature` refusal, copying the C1 review's suggested fix without checking it against the brief's matrix quality rule and the harness's own verdict for a feature refusal | C2's own review sub-agent, reported by the C2 session |
| AM3-17 | 26 Sep 2026 | process | Did not tell Nathan that the manager's own container still held the three `STREAM_*` variables after OD-28 limited them to sessions that call Stream. The manager never read or used them | App Manager 3, checking variable names while verifying C2 |
| AM3-18 | 26 Sep 2026 | accuracy | Told Nathan, and wrote in Notion, that all 99 of C2's fix reversals were demonstrated, from the script's summary alone; one reversal failed only because its edit broke the file's syntax | The exact-head review of C2, finding 3 |
| AM3-19 | 26 Sep 2026 | accuracy | The DM-04 consultation told the Dev Manager that the Stream variables were not set for its read, and the records said "No Stream variables"; its container, started before OD-28, holds them, as AM3-17 had found for the manager's own | The Dev Manager, DM-04 finding 10 |
| AM3-20 | 26 Sep 2026 | accuracy | Told Nathan that TypeSafe "only scores the level and can't pick a model". Its Choice questions can pick one, and the v4 request already asks one | Nathan |
| AM3-21 | 27 Sep 2026 | accuracy | A Notion usage-log row said the manager had corrected nit 6's line reference in the I2a review; the evidence record keeps that reference | App Manager 3, re-reading the row |
| AM3-22 | 26 Sep 2026 | accuracy | Recording the I1 review's confirmation of S15, updated OD-14's row and ADR 0003 but left PF01 §7 calling the display rule "conditional on the exact-head review confirming S15". Recorded by App Manager 5 | Dev Manager 2, DM-07 finding 1.2 |
| AM3-23 | 25 Sep 2026 | accuracy | The Work Register row M03 kept "The Dev Manager's ten questions are with Nathan." after Nathan answered them. Recorded by App Manager 5, which had corrected M03's links on 28 September without reading that text | Dev Manager 2, DM-07 finding 8 |
| AM4-01 | 27 Sep 2026 | process | The first report to Nathan listed two standing items as "waiting on you" without saying what they were or what he could do; he would not send the I2b prompt while they stood | Nathan |
| AM4-02 | 27 Sep 2026 | process | Asked Nathan to pick a model and level for I2b when the manager's call and TypeSafe's readings were the same | Nathan |
| AM4-03 | 27 Sep 2026 | process | Scoring requests too thin for an informed reading: one line per level, no facts about cost or capability on either model | Nathan |
| AM4-04 | 27 Sep 2026 | process | Overrode Nathan's six-rung ladder, left max unreachable, and presented the manager's own model judgement as a recommendation | Nathan |
| AM4-05 | 27 Sep 2026 | accuracy | Two slips in the handover records: the start procedure said its placeholders were filled in, and AM4-03 and AM4-04 had no summary rows. Recorded by App Manager 5 | App Manager 5, reading the handover commit |
| AM4-06 | 27 Sep 2026 | accuracy | The verification of I2b repeated I2b's underivable "the plan's eleven" in its own disposition, and did not flag I2b's mypy count of 55 although its own run printed 53. Recorded by App Manager 5 | The exact-head review of I2b (nits 5 and 6) |
| AM4-07 | 27 Sep 2026 | accuracy | Integrating I2b, which added the fifth application job, updated the CI policy's counts but left the build-and-deploy runbook's "All four must pass". Recorded by App Manager 5 | App Manager 5, in its supersession sweep for P06.DB's sixth job |
| AM5-01 | 27 Sep 2026 | execution | Ran the trusted classifier with a short base SHA while checking its own records batch; it answered `missing-or-invalid-comparison`, and the re-run with full SHAs gave `ordinary-docs-only`. A repeat of AM3-14 | The classifier itself |
| AM5-02 | 27 Sep 2026 | accuracy | Recording Nathan's pick for C4 in the TypeSafe uses table, set the *Nathan's pick* column but left the row's *PR* text saying "Nathan's pick pending" | App Manager 5, while writing the C4 review's row |
| AM5-03 | 27 Sep 2026 | accuracy | Two Work Register texts left stale in Notion: the P06.1 row's body still said I2b's review was in flight after the review was recorded, and the D10 row still said "until PR26 merges" after PR27 replaced PR26. A repeat of AM5-02 | App Manager 5, querying the Work Register for old wording after AM5-02 |
| AM5-04 | 27 Sep 2026 | process | Pushed one records batch as three pushes within five minutes (`c7fd0a9`, `a5a113b`, `93cb9a0`): the entries AM5-02 and AM5-03, found during the Notion sync, were each pushed at once instead of with the next batch, and the later pushes cancelled four full runs (359 to 362). DM-01 P2 asks for pushes only when a session needs them. This entry was pushed after PR run 364 finished, so it cancelled no run, though it started one more | App Manager 5, reading the runs |
| AM5-05 | 27 Sep 2026 | accuracy | The brief's entry for the C4 review listed the classes that get another correction pass without "or DOES NOT MEET", so its "only" excluded a class the prompt includes | App Manager 5, comparing the brief with the prompt |
| AM5-06 | 28 Sep 2026 | accuracy | The verification of C5 found "no slip" in C5's section, which, like `README.md:398`, said JSON nested two levels deep in a query value is reachable only through a request-options argument; a `product` step's `params` can carry it too. The verification of C4 had passed the same list to the review untested | The exact-head review of C5 (nit 1) |
| AM5-07 | 28 Sep 2026 | accuracy | Four link properties of two Work Register rows left stale in Notion: D10's *Plan Reference* pointed at the Dev Manager charter on `claude/stoic-carson-66gdig` and its *Evidence* at PR26; M03's *Plan Reference* and *Evidence* pointed at the charter and the review log on the same old branch. The takeover batch replaced the old branch's links in page bodies, and AM5-03's old-wording query read only the rows' *Next Action* text. A repeat of AM5-03 | Dev Manager 2, its start note and DM-06 (finding 6), for D10; App Manager 5's new link query, for M03 |
| AM5-08 | 28 Sep 2026 | accuracy | Wrote that the dashboard's Chat count was "within 7%" of the sessions' ledgers; the bound it had computed, 162 calls, is 7.2% of the ledgers | Dev Manager 2, DM-07 item 5 |
| AM5-09 | 29 Sep 2026 | accuracy | Syncing the batch that recorded DM-07 (`c775f39`), updated the P06.1 row's *Next Action* but left its page body saying "The Dev Manager's close-out read (DM-07) is next." A repeat of AM5-03 | App Manager 5, fetching the whole row while syncing the next batch |
| AM5-10 | 29 Sep 2026 | accuracy | The post-merge batch (`041a081`) marked P06.1 done in the brief's Work ID line and status paragraph but left its headline "Status: in progress." The supersession sweep ran after the commit, not before | App Manager 5, in its supersession sweep before that batch's Notion sync |
| AM5-11 | 29 Sep 2026 | accuracy | Created a Work Register row for P06.DB without searching for an existing one; the register already held P06.DB's planned-stage row, "Planned", so it had two | Dev Manager 2, DM-08 section 8 |
| AM5-12 | 29 Sep 2026 | accuracy | The P06.DB verification named API artifact checks as the job already using the upload pin (it is Mobile checks), and repeated the session's "all three `***` are checkout's" without deriving it (line 152 is setup-python's) | The P06.DB exact-head review (F6 and its log confirmation) |
| AM5-13 | 29 Sep 2026 | accuracy | Two pick-recording batches, the review's (`49525a6`) and C1's, marked the session in flight in the P06.DB brief's Sessions but left its headline saying the session was next. It repeats AM5-10 | App Manager 5, in its supersession sweep before pushing the C1 pick |
| AM5-14 | 29 Sep 2026 | accuracy | The P06.DB-C1 prompt had the session push its records after its code, with the push run of its code commit as the evidence, but did not tell it to wait for that run to finish. The records push started a second run on the branch, and the code run, whose eight jobs all passed, was marked `cancelled` | The P06.DB-C1 session, which reported the label and its cause; Nathan then asked why |
| AM5-15 | 4 Oct 2026 | accuracy | The P06.DB-C1 prompt's start gate checked only its own start commit, so it could not tell that its work was already done and integrated. A session started from it on 4 October, in place of C1's review, passed the gate and made the whole correction pass again; reading Nathan's "ran in opus 5.5 extra high" as the review's start, the manager recorded the review as in flight (`d27519b`) | App Manager 5, verifying the second session's report |
| AM5-16 | 4 Oct 2026 | accuracy | The verification of P06.DB-C1 passed over its local run 2 ("same database, rows accumulating"), whose overlap counts include run 1's rows because the stress run's run tag is fixed, and so did not raise the one-run-per-database limit for C1's review | App Manager 5, checking the second session's "one run per database" limit against C1's code |
| AM5-17 | 5 Oct 2026 | accuracy | The correction for AM5-16 (`cbb3ff7`) named only C1's local run 2's overlap counts, not its controls, and left the implementation's local run 2, which had also reused its database, saying its first race's 200 was established. It repeats AM5-16 | C1's exact-head review (R5) |
| AM5-18 | 5 Oct 2026 | accuracy | The P06.DB brief took loopback as the proof's database boundary: D1 gives the settings a loopback host as their guard, and D4 says a local run "connects to no other database". A loopback host names a route, not a disposable database, so a misdirected local `migrate` could change a database that is not the proof's | Codex's second code review of PR28 (CX3) |
| AM5-19 | 5 Oct 2026 | accuracy | The C2 prompt's revision 1 replaced DM-10's 2.3 query with one that named no database to run in. `pg_class` holds one database's relations, so a step that ran the query from another database would pass whatever the wrong-marker `migrate` did to the proof's database. It also gave the prefix test in words only, which did not exclude `LIKE 'pg_%'`, where `_` is a wildcard | Dev Manager 2, DM-11 item 1, before the prompt ran |
| AM5-20 | 5 Oct 2026 | execution | Verifying C2, restored the scratch worktree after the first fix reversal with `git checkout -- .`, which kept the reverted files that `git checkout <sha> -- <files>` had also staged; the next five reversals and the control ran on a reverted tree. The results were discarded and the reversals redone after a hard reset; no record carried them | App Manager 5, when the unchanged control failed |
| AM5-21 | 5 Oct 2026 | accuracy | Recording C2's run of record at its integration (`dd67696`), the P11 plan said run 37262466651 "reran the whole plan with the same results". Its outcome was the same; its numbers were not (526 submissions against 617, and 197 to 200 overlaps per race against 174 to 200) | C2's exact-head review (F3) |
| AM5-22 | 5 Oct 2026 | accuracy | The handoff's current-item line kept calling the P06.DB brief "revision 2" through revisions 3 to 5, although three records batches changed the handoff and the brief. It repeats the mechanism of AM5-10 and AM5-13 | App Manager 5, in the supersession sweep for revision 6 |
| AM5-23 | 5 Oct 2026 | process | The report of PR28's merge put P06.2's start to Nathan as a choice, with "Hold" as the other option, though nothing in the record argues for holding; only his direction was needed (OD-12). It repeats the mechanism of AM4-02, a choice with nothing to choose | Nathan: *"why would I want to hold?"* |
| AM5-24 | 5 Oct 2026 | follow-through | The retirement of `app-builder-1/p05-1-birth-diagnostics` fell due when the flake fix merged (29 September); the handoff carried it without asking Nathan, the only person who can delete a branch, and no manager set up a cleanup of merged branches. Recorded by App Manager 6 | Nathan ("bad branching hygiene"), with 38 branches |
| AM6-01 | 5 Oct 2026 | process | Took on Stage A's run of record itself: subscribed to PR29's CI events and scheduled a check-in to watch the run, work that belongs to the worker session | Nathan |
| AM6-02 | 22 Oct 2026 | accuracy | Recorded B1-C1's race times as "7 to 23 s" from a listing cut off at 20 lines; the adapter's slowest race took 29.7 s against its 30-second cap | B1-C1's exact-head review (finding 1) |
| AM6-03 | 23 Oct 2026 | scope | Stage B2's prompt added a pinned, untyped SDK to `services/api` but its owned paths named neither `pyproject.toml`, where the type check's override for it lives, nor the API README; the session changed both, reporting one | App Manager 6, verifying Stage B2 |
| AM7-01 | 23 Oct 2026 | accuracy | B2-C1's prompt (revision 2) said `tzdata` stays as resolved and nothing else moves in the lock alignment, copied from DM-17 5.1 without reading the lock, which lists `tzdata` `# via python-dateutil`; aligning `python-dateutil` to 2.9.0.post0 removed it | The B2-C1 session |
| AM7-02 | 23 Oct 2026 | accuracy | B2-C1's prompt said "Each push runs the Foundation workflow on your branch"; the session's harness named its branch `ccr-…`, outside the workflow's push filter, so no run started and the session had no run of record | The B2-C1 session |
| AM7-03 | 23 Oct 2026 | accuracy | B2-C2's prompt, revisions 1 and 2, let the session send "the Video and Feeds `PUT`s that section 4 item 5.1 plans"; item 5.1 is the chat dry run, and the products dry run is item 6.1 | App Manager 7, reading revision 2 before giving it to Nathan |
| AM7-04 | 23 Oct 2026 | accuracy | B2-C2's prompt allowed only "D1 and the class-2 types' grants" in the comparison after the chat apply; emptying those grants necessarily removes `agent` from nine roles' `scopes` in the roles read, which the rule did not allow | The B2-C2 session |
| AM7-05 | 23 Oct 2026 | accuracy | The D8 message for Nathan, revision 1, said "four things" and listed three, called the chat type `agent` "a second kind of chat room" when six others existed, said the removals "held" when they held for one evening's run, and said (b) closes "every way" a Stream change could reach a member "permanently"; it gave (a) no cost line and (b) no "what stays open" line | The Dev Manager (DM-20 item 5), before it reached Nathan |
| AM7-06 | 24 Oct 2026 | accuracy | The brief's revision 8, point ii, said Stream's server-side send "creates that user (M5)" as fact; the evidence record marks it an inference (C4's read found the user absent before M5, D10's read found it after) | Stage B2's exact-head review |
| AM7-07 | 24 Oct 2026 | follow-through | The handoff's branch list kept `claude/dev-manager` at `821efc7` (DM-19, merge `5480b99`) through DM-20's integration, when its head became `ca806e3` (merge `855a92b`) | App Manager 7, checking the remote branches at B2-C4's integration |
| AM7-08 | 24 Oct 2026 | accuracy | PR31's body and Implementation Control said B2-C4 generalized "every run identifier" in the conformance results, repeating the session's claim; strings already passed through `_generic` keep their random part | B2-C4's exact-head re-review (C4R1) |
| AM7-09 | 24 Oct 2026 | follow-through | After DM-21, the manager told Nathan "NOTHING NEEDED" and left its own next steps (Codex's review, the final run, PR31's merge) waiting on his next message | Nathan: *"You don't have a planned next step?"* |
| AM7-10 | 24 Oct 2026 | accuracy | The P11 plan said the reads' guards meant "no enclosing Django transaction can hold their locks", and carried a session's raw-`BEGIN` limit unchecked; `set_autocommit(False)` passed both guards | C1-C1's exact-head re-review (R1) |
| AM7-11 | 24 Oct 2026 | follow-through | DM-17's follow-up on the harness client's `npm ci` advisory was due "before Stage C", and was not decided before C1 ran and merged | App Manager 7, updating the handoff after PR32 merged |
| AM7-12 | 24 Oct 2026 | follow-through | After verifying Codex's CX8 on PR33, the manager carried it to P11 and put the alternative (a correction pass before the merge) to Nathan as a question, instead of consulting the Dev Manager first (OD-32) | Nathan: *"I don't feel comfortable answering that question. It should be an escalationf for the dev manager"* |
| AM7-13 | 25 Oct 2026 | process | The manager gave Nathan C2-C1's exact-head re-review prompt while Codex's review of C2-C1's head was still running; Codex then found CX9, and the manager sent DM-24, which can change the code under review, while telling Nathan the re-review should continue | Nathan: *"You requested a premature review, and now you are looking for a dev manager consultation"* |
| AM7-14 | 25 Oct 2026 | accuracy | Nathan directed the manager to create App Manager 8; the manager read his words as his own hand start, recorded OD-46, the handoff and Notion that way, and told him to start it | Nathan: *"i told you to create the Glow App Manager 8 session"* |
| AM8-01 | 25 Oct 2026 | follow-through | The first report and DM-25 revision 1 went to Nathan without checking PR33's open review threads; Codex's CX10 (00:42 UTC), unrecorded since App Manager 7's handover, was missed | App Manager 8, reading PR33's threads after Codex's next summary reported unresolved findings |
| AM8-02 | 25 Oct 2026 | accuracy | Notion's DM-24 row named the records commit `1ec5186` as the merge of DM-24's report; the merge is `f87f3b5` | Dev Manager 3, start note section 5 |
| AM8-03 | 25 Oct 2026 | accuracy | CX10's records and DM-25 said the unread count "never clears" and that any member sending 20 messages in a row would reach it; both overstated the code | Dev Manager 3, DM-25 section 5 |
| AM8-04 | 25 Oct 2026 | accuracy | Notion paraphrased the re-review's F3 as a revocation dropping "a list read begun after it started", which reads as the reverse of the finding | Dev Manager 3, DM-27 4.1 |
| AM8-05 | 25 Oct 2026 | accuracy | DM-27's proposed d.2 asked for tests of two `cursorKnown` clears that, under d.1, could never fail | Dev Manager 3, DM-27 section 3 |
| AM8-06 | 25 Oct 2026 | accuracy | CX12's records said "history out of order … until it is reopened"; the messages stay in order with a gap, and reopening the same conversation does not clear it; and `:248` for `:244` | Dev Manager 3, DM-28 section 3 and 4.3 |
| AM8-07 | 25 Oct 2026 | follow-through | The Work Register row's Next Action property was left at `9776c6f` when its page body was updated for CX12 and DM-28 | Dev Manager 3, DM-28 4.1 |
| AM8-08 | 25 Oct 2026 | accuracy | *Implementation Control* said "Show earlier messages" is idle once the reload merges; the code turns only `loading` into `idle` | Dev Manager 3, DM-29 1.3 |
| AM8-09 | 25 Oct 2026 | accuracy | "Manager verification of Stage C2-C3" gave `store.ts` as +16 −14; the numstat is +14 −16 | The combined re-review, finding 13 |
| AM8-10 | 25 Oct 2026 | accuracy | Chat reports labelled the push and PR runs of three Markdown-only commits the wrong way round | Dev Manager 3, DM-30 4.3 |
| AM8-11 | 26 Oct 2026 | follow-through | Notion's standing status bullets on Implementation Control left at App Manager 7's state; read-backs checked only the edited strings | M05 review, finding 30 |
| AM8-12 | 26 Oct 2026 | process | The current handoff kept over its 5 KB limit, with follow-ups whose only home it was | M05 review, finding 38 |
| AM8-13 | 26 Oct 2026 | follow-through | The `89f2601` Notion sync left two Implementation Control bullets stale ("No PR is open" with PR34 open; DM-31 "goes to it next" after its answer), repeating AM8-11 | App Manager 8, at the `72c60dd` sync |
| AM8-14 | 26 Oct 2026 | records | M04's brief recorded its implementation prompt's TypeSafe reading in its Sessions line, which step 3 keeps to the prompt's header and the uses table (DM-01 P8) | App Manager 8, at M04's integration |
| AM8-15 | 26 Oct 2026 | accuracy | PR37's description named a PR run ID, 40367951219, that the manager had not read; the run did not exist yet | App Manager 8, on rereading the description it had just posted |
| AM8-16 | 26 Oct 2026 | follow-through | After PR37 merged, the manager named M06 as the next item and ended its turn "NOTHING NEEDED", with no brief and no handoff for Nathan | Nathan: *"ok, why did you not give me a handoff for the next task?"* |
| AM8-17 | 1 Nov 2026 | accuracy | M06 stage two's prompt required `npm audit signatures` and limited the network to the npm registry and `docs.expo.dev`; the command needs Sigstore's TUF host, so the session had to deviate | The stage-two session, which logged the deviation |
| AM8-18 | 1 Nov 2026 | follow-through | M06 stage two's record raised "one precision for the Dev Manager" (`noxcturnal` published by GitHub Actions without provenance), and the manager's verification did not route it | The exact-head review, finding 2 |
| AM8-19 | 1 Nov 2026 | records | Nine prompts and consultations pruned on 26 October and 1 November (M05's, DM-31 to DM-33, M04's four, M06's assessment) left their Notion links on the manager branch, where the files no longer exist | The manager, while pinning M06's links in Notion |
| AM8-20 | 1 Nov 2026 | prompt | P06.2-F's prompt told the session to push its code and read the run of record, but not to hold a records push while that run was in progress, though a newer push on the branch cancels the older run; the session's records push cancelled the run on its code head | The session itself |
| AM8-21 | 1 Nov 2026 | accuracy | P06.2-F's Manager verification counted the diff as "18 changed, 5 added, 2 removed" (it is 17, 6 and 2) and repeated the session's "Expo still inlines it there" without reading a bundle | The exact-head review, findings 7 and 10 |
| AM8-22 | 26 Oct to 2 Nov 2026 | follow-through | Implementation Control's standing status bullets (Phase, Next items, Manager, Main, Branches, Mistakes log) left at 26 October through M06, P09.3a, P06.2-F and the handover; the batches updated only the opening paragraph. The Dev Manager page's consultations stopped at DM-32 likewise. A repeat of AM8-11 and AM8-13. Recorded by App Manager 9 | App Manager 9, reading the whole status section before its first sync |
| AM9-01 | 2 Nov 2026 | accuracy | The first report told Nathan that Implementation Control's status section matched `76dbe4a`, after reading only its opening paragraph; its standing bullets did not (AM8-22) | App Manager 9, reading the whole section before its first sync |
| AM9-02 | 2 Nov 2026 | process | One records batch pushed as two pushes five minutes apart (`c6108e4`, then `06ec8b6` for AM8-22 and AM9-01, at the stop hook's request); the second cancelled the push and PR runs on `c6108e4` (41445575445, 41445585520), whose gates then failed. A repeat of AM5-04's mechanism. It recurred the same day: `903c41f`, then `3cf2ee1` for a wrong checkpoint time and AM8-22's addition, cancelled PR run 41482411075 | App Manager 9, reading the cancelled runs |
| AM9-03 | 2 Nov 2026 | accuracy | The verification of C1 repeated the session's "finds Glow's data by type through any binding" in the delta prompt, Notion and the reply on Codex's thread, after re-running only the session's planted forms and its one named evasion; the delta re-review found more than 20 edits in the two files that pass | C1's delta re-review (findings 1 to 5) |
| AM9-04 | 2 Nov 2026 | accuracy | Wrote the handoff's checkpoint and branch-list times from memory three times: 13:20 UTC for 16:32 (pushed at `903c41f`), 18:30 for 18:24 (pushed at `007377e`), and 20:30 for 21:51 (caught before its push) | App Manager 9, reading `date -u` after each |
| AM9-05 | 2 Nov 2026 | accuracy | Notion's status lead and P06.2-F's Work Register row said the manager recommended "view models as their own item"; DM-39's consultation and the review log asked (c)'s timing without recommending one. The commit message of `6a9a6b5` said the same | Dev Manager 3, DM-39 section 9 |
| AM9-06 | 3 Nov 2026 | accuracy | C3's prompt and the brief's Outcome 1 asked each item of the check's refusal list to name, by ID, the planted forms that pin it, without the manager first checking that each item had one; several had none | Correction C3, its point 1 |
| AM9-07 | 3 Nov 2026 | accuracy | Implementation Control's "Standing directions" line said the Notion register copy holds OD-01 to OD-54 after OD-55 and OD-56 were added to it; App Manager 9's readbacks covered the status section and missed it | App Manager 9, recording OD-57 |
| AM9-08 | 8 Nov 2026 | accuracy | DM-40's option (a) proposed narrowed words for finding 1 ("an object property holding a function, given by reference") without trying forms just inside them; an accessor, a class field and an untyped literal given later pass inside those words | Dev Manager 3, DM-40 section 3 |
| AM9-09 | 8 Nov 2026 | accuracy | The two uses-table rows for C3's delta re-review were created without the PR field, which App Manager 9's earlier rows carry; the skill's printed row has no PR key | Dev Manager 3, DM-40 section 8 |
| AM9-10 | 8 Nov 2026 | process | After C4's run of record failed, asked Nathan to use "Re-run failed jobs" on the run page, posted the same request on PR40, and bundled a relay that depended on it; the CI question should have gone to the Dev Manager first (OD-32), and Nathan does not perform GitHub operations | Nathan (OD-58) |
| AM9-11 | 8 Nov 2026 | accuracy | The review log's DM-40 row (`7983b31`) and DM-41 row (`9e0334a`) linked their consultations as `../ephemeral/`, which resolves under `docs/continuity/`; the log's other rows use `../../ephemeral/` | App Manager 9, syncing Notion |
| AM9-12 | 8 Nov 2026 | follow-through | The OD-58 batch's supersession sweep (step 5) missed two governing texts that still put a GitHub operation on Nathan or kept CI re-runs from the Dev Manager: the charter's "Not for" ("CI reruns") and step 7's branch-cleanup sentence ("the names to delete go to Nathan"). Recorded by App Manager 10 (OD-11; DM-41 7.2) | Dev Manager 4 (DM-41 6.3, 6.4) |
| AM10-01 | 8 Nov 2026 | prompt | C6's prompt, pushed at `678dabd`, quoted DM-42's conditions by line range, and the ranges cut 2.1's opening and carried the report's own section heading into the prompt; found on re-reading the filled text before giving it, and corrected in the same revision before it was given; the correcting push cancelled PR run 42490599464 on the superseded `678dabd` | App Manager 10 |
| AM10-02 | 8 Nov 2026 | accuracy | P06.3's brief, revision 1 (`8bf9d8d`), named the route guard's predicate (`SAFE_ROUTES`, `canAccessRoute`) as the screen's guard and excluded `src/app/_layout.tsx`, whose `Stack.Protected` line is what guards a screen; as written, the new screen would open signed out or the session would stop | Dev Manager 4, DM-44 item 6 |
| AM10-03 | 9 Nov 2026 | accuracy | The verification of correction C1 (the P06.3 record, pushed at `1a2a2c7`) said the adapter's change was the moved `capture` "plus two comment lines"; there are three | C1's delta review, N-3 |
| AM10-04 | 9 Nov 2026 | process | Correction C1's prompt (`3a2b930`) went to Nathan without a Dev Manager consultation, though step 6 consults the Dev Manager when a fix touches a security boundary, revocation included; C1 changed when an ended session's command is refused | Dev Manager 4, DM-45 section 16 |
| AM10-05 | 9 Nov 2026 | follow-through | Notion's operating-procedure summary kept its stamp at `1ce2fcb` (26 October) through App Manager 10's governing-text changes of 8 November (`33c4cc2`, `0a49e62`, `678dabd`, `86e65dc`); the match check moves the stamp when a governing text changes | App Manager 10, checking the summary after adding step 6's sentence |
| AM10-06 | 9 Nov 2026 | follow-through | DM-45 section 9 approved SV1's email change as needing "`ACCOUNT_CHANGE_EMAIL = True` … and reauthentication"; the brief's D3 (revisions 2 and 3) named neither setting, and the prompt left the settings to the session, which kept allauth's default, reauthentication off | the SV1 implementation session's findings, read in the manager's verification |
| AM10-07 | 9 Nov 2026 | accuracy | DM-48 (`38142b3`) proposed words for acceptance check 11 ("the sixth request at `account/password/change` within 300 seconds … is refused") that describe a case allauth's default `5/m/user` also passes, since a sixth request sent at once is refused at 5 a minute too; and its D3 replacement left "They use Django's cache" pointing at the threat model | Dev Manager 4, DM-48 section 3 |
| AM10-08 | 9 Nov 2026 | follow-through | Implementation Control's Branches bullet kept the manager branch's "at this sync" hash one commit behind the status line at two syncs in a row (`30fdf1a` against `38142b3`; `38d48e2` against `cae9cea`); the status edit did not move the bullet | Dev Manager 4, DM-48 section 9 and DM-49 section 5 |
| AM10-09 | 9 Nov 2026 | follow-through | Integrating correction C1, App Manager 10 added C1.5 to P11's plan but left, in the same SV1 entry, "No reauthentication: an email change needs none", which C1 made false; the supersession sweep did not search for the replaced setting's state | Dev Manager 4, DM-50 section 4 |
| AM10-10 | 9 Nov 2026 | accuracy | The second A05 message, revision 1, took its facts from the matrix's section 9 summary and the manager's reading of the design, not from each cited row and text: Apple's row has no derived-data rule (AP-23), California's is a right to limit, not consent (UST-42), New York's fraud-ban notice binds only a paid service (UST-08), "a city or ZIP code" widened the research's "city/region", and rematch was said to change the data model, which says the opposite (`Match`) | Dev Manager 4, DM-51 section 5 |
| AM10-11 | 10 Nov 2026 | accuracy | SV2's brief, revision 1, proposed mechanisms without reading the code and contract they rely on: D7 had SV1's age port update an existing row (`record` refuses one, and `glow_identity` was excluded) and the birth input hold the date before the member gives a place; D11 gave the sensitive consent as `ConsentIntent` with a new purpose (it has no purpose field); D6 assumed `accept_consent` checks the version; D9 left out P04.2's chart and "looking for" requirements | Dev Manager 4, DM-52 sections 8, 9 and 11 |
| AM10-12 | 10 Nov 2026 | accuracy | SV2's brief, revisions 1 and 2, gave D11's additive DTOs owned paths without reading what a DTO addition writes: `generate.mjs` rewrites `apps/mobile/src/contracts/generated/`, which CI compares byte for byte and the corpus test imports, and P04.3 and C1 also registered their DTOs in `flows-v1.json`. The brief excluded `apps/**`, left out the registry, and said the mobile app's generated validators stay untouched | App Manager 10, writing Stage A's prompt |
| AM10-13 | 10 Nov 2026 | prompt | SV2 Stage A's prompt, at `481e2f3`, had its start gate check `main`'s merge commit `c864edd` as an ancestor of the session's branch. That commit is not on the manager branch, so every session would have stopped at the gate | App Manager 10, dry-running the gate before giving Nathan the prompt |
| AM10-14 | 10 Nov 2026 | accuracy | Verifying SV2 Stage A's correction C1 (`40db2c2`), App Manager 10 accepted C1-3 (a future birth date refused with no rerun) as a reading of DM-54's words and put only its supporting argument in the review prompt's revision 1. It did not set it against the brief's acceptance item 7, which counts "a future date" among the dates that fail, or `adult_outcome`, which fails one | Codex, its P2 finding on `40db2c2` |
| AM10-19 | 11 Nov 2026 | accuracy | The brief's "Stage B, correction C1" and C1's prompt placed the state-write guard's allowlist in `tests/test_profiles_offline.py`, from memory; it is `NOT_A_PROFILES_STATE` in `tests/test_profile_recompute.py`, outside C1's owned paths, so the brief's rule to update it could not apply | C1's session, its deviation 1 |
| AM10-18 | 11 Nov 2026 | follow-through | Routing Stage B's prompt, the handoff's checkpoint and branch list were written as 01:24 UTC in the same command whose clock read 01:19: AM10-17's prevention was written but not followed | App Manager 10, reading the command's clock line |
| AM10-17 | 10 Nov 2026 | follow-through | The handoff's waiting checkpoint after PR43's receipt gave 23:57 UTC, written before the clock was read; the clock read 23:55 (AM9-04 repeated) | App Manager 10, when the commit's own clock line printed |
| AM10-16 | 10 Nov 2026 | accuracy | Pruning SV2 Stage A's prompts, App Manager 10's link-pinning script matched link targets by file name. The Dev Manager's reports in `reviews/` share their names with the consultations, so it also pointed 16 links to the reports at the pruned consultations | App Manager 10, reading the script's word diff before the commit |
| AM10-15 | 10 Nov 2026 | accuracy | DM-55's consultation (`496c39e`), item 1.4, proposed erasing the date, time, place and time zone of every birth input revision after a date under 18. It did not read what that breaks: `OwnBirthInput` requires a full `BirthInput`, so the owner's reads would fail on an erased revision; the next save compares its expected version with the erased row's; and `birth_time_uncertainty` ties the time to its precision | Dev Manager 4, DM-55 section 3 |
| AM10-20 | 11 Nov 2026 | follow-through | Implementation Control's "Mistakes log" bullet left listing AM10-01 as the last entry, at `0e890dc`, through AM10-02 to AM10-19 and App Manager 10's last sync at `8130439`. A repeat of AM8-22's mechanism. Recorded by App Manager 11 | App Manager 11, reading the whole page at its start |
| AM10-21 | 11 Nov 2026 | follow-through | Implementation Control's "Standing directions" line left saying the register copy holds OD-01 to OD-62 after OD-63 was added to the copy at `8130439`. A repeat of AM9-07. Recorded by App Manager 11 | App Manager 11, reading the whole page at its start |
| AM10-22 | 11 Nov 2026 | follow-through | Implementation Control's "Phase" bullet left ending "Now: P06.2-F, the mobile hardening, in PR40" after PR40 to PR44 merged, and its "Next items" bullet left saying "now SV2 … Stage B next" after PR44 merged. A repeat of AM8-22's mechanism, as AM10-20 is. Recorded by App Manager 11 | App Manager 11, reading the status section's standing bullets in its first sync |
| AM11-01 | 11 Nov 2026 | accuracy | The first report told Nathan that the next message would carry a prompt for the matrix recheck; the recheck is the manager's own records reading (the OD-60 and P06.3 recheck records), not a session | App Manager 11, reading the earlier recheck records before writing the prompt |
| AM11-02 | 11 Nov 2026 | follow-through | Correcting Implementation Control's "Next items" bullet, replaced only its opening and left "P06.2-F (now, PR40)" further on in the same bullet; the readback searched for the edited strings only. A repeat of AM8-11's mechanism | Dev Manager 4, DM-60 section 18 |
| AM11-03 | 11 Nov 2026 | follow-through | The handoff's checkpoint at `fe1b6ba` gave 19:14 UTC, written before the clock was read; the clock read 19:12 (AM10-17's mechanism) | App Manager 11, when the commit's own clock line printed |
| AM11-04 | 11 Nov 2026 | follow-through | The batch at `d35b0ba` pushed the handoff at 5,198 bytes, over its 5 KB limit, with its "Branches and PRs" section still at App Manager 10's handover (17:09 UTC); both corrected in the next commit, before Stage A's PR was opened, which cancelled the push run on `d35b0ba` (not a run of record) | App Manager 11, reading the commit's byte count |
| AM11-05 | 11 Nov 2026 | follow-through | After opening PR45 at 22:39 UTC, told Nathan "NOTHING NEEDED" and set nothing to wake the manager when the run and Codex finished (22:47 and 22:42); the review prompt waited until Nathan asked at 23:37. A repeat of AM7-09 | Nathan: "still waiting?" |
| AM11-06 | 11 Nov 2026 | accuracy | The review prompt's first TypeSafe action text counted its numbered items as sixteen; there are twenty. Caught before the reading was used; re-sent with the true count, the same cell, both readings recorded | App Manager 11, comparing the text with the prompt |
| AM11-07 | 11 Nov 2026 | follow-through | The handoff's checkpoint at `b09cbf3` gave 23:41 UTC, written before the clock was read (it read 23:40): AM11-03 repeated within the hour. The time now comes from the clock inside the same command that writes it | App Manager 11, reading the commit's clock line |
| AM11-08 | 12 Nov 2026 | follow-through | The Notion sync for `1ffff7d` changed Implementation Control's "Branches" bullet from three branches to four and left its next sentence, "All three are kept by the cleanup's keep-list"; the edit replaced the list, not the bullet. AM11-02's mechanism, repeated | App Manager 11, reading the bullet back |
| AM11-09 | 12 Nov 2026 | accuracy | C1's prompt, revision 1, named the tie-break's files as `predicates.py`, `pages.py` and `keys.py` "and what they need", without `eligibility.py`, whose `parameters` passes the pads it told the session to remove. Corrected in revision 2 before it was given | App Manager 11, checking Codex's CX2 against the prompt |
| AM11-10 | 12 Nov 2026 | process | Held DM-62's relay message for a Codex pass on its own commit, a wait the workflow sets only for review and correction prompts; Codex had already passed the same code at `c3fb5bb` with nothing new. Nathan had nothing to run until he asked what the manager was doing | Nathan: "what are you even doing?" |
| AM11-11 | 12 Nov 2026 | follow-through | Brief revision 3's sync left Implementation Control's "Next items" saying "its brief, revision 2"; the sweep searched the repository, not Notion's standing lines, for the previous revision number. AM5-22's mechanism, repeated | Dev Manager 4, DM-62 section 7 |
| AM11-12 | 12 Nov 2026 | follow-through | The batch at `b67bae2`, which merged DM-62's report, left the handoff's branch list giving `claude/dev-manager` at DM-61's head (`133a715`); AM11-11's new sweep was run for the brief's revision number only. Corrected in the next commit, before any session read it | App Manager 11, listing the branches for Notion's "Branches" bullet |
| AM11-13 | 12 Nov 2026 | accuracy | The exact-head review prompt's revision 2 said "Four offline reversals, at least" over a list of five; seen before it was given, and given as written rather than revised and re-reviewed by Codex | App Manager 11, reading the filled prompt |
| AM11-14 | 12 Nov 2026 | follow-through | The CI policy's discovery sentence, written by the manager at `d35b0ba`, still said the suite's key keys "its keyed tie-break" after DM-61's K2 removed the key; the sweep for K2 did not search for "keyed" outside the brief, and C1's prompt did not list the CI policy or the fixtures note among its records | The exact-head review, F5 |
| AM11-15 | 12 Nov 2026 | follow-through | Recording PR45's run of record for Stage A (`b09cbf3`), and later C1's, the manager left the P11 plan's SV3 entry saying "Run of record: none yet" and concurrency "not claimed" | The exact-head review, F6 |
| AM11-16 | 12 Nov 2026 | accuracy | The evidence record's "PR45's run on `4b771e0`" said "Every other job passed"; the gate job also failed, as designed | The exact-head review, N6; corrected at the next batch |
| AM11-17 | 12 Nov 2026 | follow-through | Gave DM-65 at `c661dce` without a watch on Codex's pass, then wrote C2's prompt at `2475d7b` without reading PR45's comments; Codex's P2 on `c661dce` (17:39 UTC) was found only at 18:47, after the pass on the prompt's commit. Both of its findings were already C2's items, so the prompt stood | App Manager 11, reading PR45's comments before giving C2's prompt |
| AM11-18 | 13 Nov 2026 | communication | After giving F7's decision message on 12 November, named it to Nathan in later status lines only as "your F7 decision", a review label he had no reason to keep in mind, without saying what it was; he asked "what 'F7' decision?" | Nathan |
| AM11-19 | 13 Nov 2026 | records | Two standing lines left stale after their facts changed: the handoff's title ("C2 continues after DM-66") through two later commits (`6b376cf`, `3000014`), and the brief's D8 ("Whether to bound the probing is put to Nathan … it is decided before then") after OD-64 was recorded beneath it (`058829c`) | Dev Manager 4 (DM-67 section 7; GD13, GD14) |
| AM11-20 | 13 Nov 2026 | records | Two standing lines left stale again: `claude/dev-manager`'s head (`a53bdb0`) in the handoff's branch list and Notion's Branches bullet after DM-67's report (`e7786bb`) was merged at `2d04951` (AM11-12's pattern); Notion's "Next items" kept the brief's revision 8 after revision 9 (AM11-11's pattern) | Dev Manager 5 (start note, section 4) |
| AM11-21 | 13 Nov 2026 | process | After C4's prompt was committed at `0fbc130`, the manager appended Codex's review of that commit to the evidence record, one of C4's owned paths (`3bbc06f`), then gave Nathan revision 1. Its start gate found the owned path changed and the session stopped, with no change | The C4 session, at its start gate |
| AM11-22 | 15 Nov 2026 | prompt | B0's prompt passed the brief's stop clause "if a test of C1's to C5's sections no longer passes" unqualified, though item 5 (T3 narrowed) necessarily changes C2's three assertions that pin the wider rule. The session converted them rather than stopping, and flagged it | The manager, when the B0 session reported its plan mid-run; the session flagged it too |
| AM11-23 | 15 Nov 2026 | prompt | Stage B's prompt (revision 1, `e2fd265`) said no earlier test was expected to change (DD5), and named no pre-Stage B statement D14's check would fail. The session found six earlier tests that pin what Stage B extends (the selection's parameter names, the migration leaf, two route tests, the plan's coverage and its case count) and two statements in the ordering suite's harness that take `FOR UPDATE` on the account table; it stopped at the stop rule | The Stage B session |
| AM11-24 | 15 Nov 2026 | prompt | Stage B's prompt gave undo's reversal as "on with a waiting period, working before it ends", the words for resurfacing; D12 lets undo withdraw a pass within `waiting_days`, so its reversal is working after the window ends | The Stage B session |
| AM11-25 | 15 Nov 2026 | follow-through | Three times in Notion's Implementation Control Branches bullet, a time was written before the clock was read (05:20 for 05:16; 13:33 for 13:31; 14:16 for 14:15): AM11-03 and AM11-07's mechanism again, here with the clock read in a call sent in parallel with the write | App Manager 11, at each read-back, before the message reported the sync |
| AM11-26 | 15 Nov 2026 | follow-through | Integrating B-C1, which added seven discovery cases (59 to 66), the manager left its own CI policy sentence for Stage B at "59 cases in all"; the verification of B-C1 read the proof README's paragraph and the contract document, not the manager's own governing sentence. AM11-14's mechanism | The exact-head review of Stage B, #9 |
| AM11-27 | 15 Nov 2026 | records | The handoff, kept under 5 KB by the documentation map, went over it at `2d8f28a` (5,049 bytes) and grew through six more commits to 6,152 bytes at `e75649d`; no commit checked its size. AM11-04's mechanism | App Manager 11, reading its size before the DM-75 commit |
| AM11-28 | 15 Nov 2026 | follow-through | Gave DM-75 at `c9bca52` without a watch on Codex's pass, then wrote B-C2's prompt at `f39bd0d` without reading PR47's comments; Codex's two P2s on `c9bca52` (17:23 UTC) were read only at 23:18, after its pass on the prompt's commit. All four of Codex's findings since were already the review's (#1, #2, #4, #5), so the prompt stood. AM11-17 repeated | App Manager 11, reading PR47's comments before giving B-C2's prompt |
| AM11-29 | 16 Nov 2026 | follow-through | AM11-28's new rule broken at its first use: pushed `e6fa3c1` (records only) and gave B-C2's prompt without waiting for Codex's pass on it; Codex posted a fifth finding there at 23:23 UTC, on B-C1's version ledger. The delta re-review prompt's revision 1 was then written at `b0386f8` without reading PR47's comments, since the wait checked only Codex's state on the new commit. Read at 01:20; revision 2, before revision 1 was given, adds it | App Manager 11, reading PR47's comments before giving the review prompt |
| AM11-30 | 16 Nov 2026 | records | Created M08's TypeSafe uses row in Notion without the script's Notes, Rung probabilities, Model probabilities, TypeSafe detail and token fields; completed from the printed row before the read-back. Also, since Stage B's exact-head review row (15 November), new rows were created with *Nathan's pick* "pending" and set to "not recorded" only after the session, where the manager workflow's step 3 sets "not recorded" at creation | App Manager 11, comparing the row with the script's output, and reading step 3 for DM-76 |
| AM11-31 | 16 Nov 2026 | records | Two Notion standing lines left stale: Implementation Control's procedure summary kept its stamp and links at `854c214` (11 November) through the CI policy's changes at `d35b0ba`, `2475d7b`, `622a4f4` and `f39bd0d`, the manager workflow's at `b67bae2` and `a919dea`, and OD-63 to OD-66; and the Work Register's SV3 row was not updated at `553d9ed` or `e19f731`. AM10-05's mechanism (PF02-R12), and AM11-11's | Dev Manager 5 (DM-76 section 10) |
| AM11-32 | 16 Nov 2026 | prompt | B-C5's prompt allowed the network "PyPI only" while its run-of-record step asked for the Database job's log lines, which the GitHub tools give, beyond a tail, only as a download link to GitHub's Actions results host; the session downloaded the whole log from that link and recorded the departure | B-C5's session, in its report |
| AM11-33 | 16 Nov 2026 | follow-through | The Notion sync for `2e669c8` added B-C5's session branch to Implementation Control's "Branches" bullet and left its count, "nine", and its listing time, 18:07 UTC; the read-back checked the edited text, not the whole bullet. AM11-08's mechanism, repeated, though its prevention is a checklist item | Dev Manager 5 (DM-80 section 8) |
| AM12-01 | 17 Nov 2026 | execution | Ran the trusted classifier for B-C6 in the session's shallow clone: the merge base came out as `04b89d3`, not `947576d`, and the path list as the whole of PR45 to PR47. Caught before any use; `git fetch --unshallow origin` and the re-run gave one merge base, `947576d`. The review prompt's start gate now says to unshallow first | App Manager 12, reading the path list |
| AM12-02 | 17 Nov 2026 | execution | Re-ran the proof's offline tests on an export of `proofs/` and `services/api` alone: 31 errors, from tests that read `packages/contracts` and the workflow. Caught before any record; the whole-tree export passed (`Ran 376 tests`, `OK`). The review prompt says to use a whole-tree copy | App Manager 12, reading the errors |
| AM12-03 | 17 Nov 2026 | accuracy | Implementation Control's status, synced for `adf9a56`, said B-C6's run had "every row-lock count equal to B-C5's run"; the account-table counts are equal, but the ordering suite's statement and writer-lock totals differ from run to run (570,395 and 104,427 against 601,985 and 104,751) | App Manager 12, reading the page back |
| AM12-04 | 17 Nov 2026 | follow-through | The same sync gave the Branches bullet's recount the time "01:20 UTC", not read from a clock; AM11-25's mechanism | App Manager 12, reading the page back |
| AM12-05 | 17 Nov 2026 | prompt | B-C6's review prompt asked for "PR47's pull-request run on this prompt's commit or its parent": the parent had no run of its own, and the manager's push of `f30a4f8` cancelled the run on the prompt's commit, so only the child's run finished; the review read it and said so | B-C6's short review, in its report |
| AM12-06 | 17 Nov 2026 | process | Disposed B-C6's review nit RN3, a Markdown record nit, as carried by the workflow's step 6 (b), in the record and the carried-items file, and recommended it in DM-81; the brief's own rule for SV3's record nits (its correction classes, from C4's section) corrects a Markdown one before the merge | Dev Manager 5, DM-81 section 4 |
| AM12-07 | 17 Nov 2026 | follow-through | The handoff's SV3 bullet kept "Stage B with B-C1 to B-C5 is in PR47 (code head `0d784d4`)" through three records batches (`adf9a56`, `4a7015d`, `22b8d52`) after B-C6 was integrated; each batch's edit replaced the bullet's last sentences, not its whole text | App Manager 12, rewriting the handoff at PR47's receipt |
| AM12-08 | 17 Nov 2026 | accuracy | The record's "Delta re-review of B-C6" linked its prompt as `../ephemeral/…`, copied from B-C5's section, which resolves to `docs/testing/ephemeral/`, a path that does not exist; both links were broken from the start | App Manager 12, its link check while pruning the prompts |
| AM12-09 | 17 Nov 2026 | accuracy | Told Nathan that 17 links in Implementation Control through the manager branch to September and October prompts were dead, before checking: the files still exist on the branch, so the links resolve; caught by the next command, before any write. Breaks PF02-R57 | App Manager 12, finding the files' deletion commits |
| AM12-10 | 17 Nov 2026 | execution | The background watch for PR48's run and Codex pass read Codex's summary comment by the ID of PR47's comment (6894885144), carried from the PR47 watch script; it never saw PR48's pass (comment 6943349840, completed at 09:22:47 UTC with no findings) and timed out at 09:51 UTC, printing PR47's head `22b8d52`. The script also required the final head, so it failed safe: no merge on a wrong pass; 28 minutes lost. Proposes a change to PF02-R42 (a watch finds what it waits for by the pull request and head it is for), applied as PF02 revision 1.1 | App Manager 12, reading the timed-out watch's output |
| AM12-11 | 17 Nov 2026 | accuracy | Wrote the handoff's waiting checkpoint as "10:25 UTC" before reading the clock; `date -u`, run in the same command right after the write, printed 10:06, and the line was corrected before any commit. Breaks PF02-R01 (a repeat of AM12-04) | App Manager 12, the clock reading printed after the write |
| AM12-12 | 17 Nov 2026 | execution | Writing PR49's watch script, ran it once by a stray `bash wait5.sh 2>&1 \| head -0` meant only to check the file; it made read-only GitHub requests, its output was discarded, and it stopped at once (a process check found no watch running). No effect. No PF02 rule fits: an event with no standing rule (PF02 section 7) | App Manager 12, the process check before starting the real watch |
| AM12-13 | 17 Nov 2026 | execution | Scored A05-V's prompt with `--session research`; the uses table's Session field takes only implementation, review, correction or manager, so the printed row was refused. The script sends only the action text, so the reading is unchanged; the row was created with "implementation", as P09.3a's research row has it, and its PR metrics say so. No effect. No PF02 rule fits: an event with no standing rule (PF02 section 7) | App Manager 12, the table's validation on the first write |
| AM12-14 | 17 Nov 2026 | accuracy | Added DM-83's row to the Dev Manager page in Notion with the review log's seven cells (an "App Manager 12" cell included) under the page table's six headers, so every later cell sat one column right and the last was dropped; the read-back checked only that the row existed. It stood from DM-83's sync to its answer's sync, through Dev Manager 5's Notion check, and was corrected when the answer was written in. Breaks PF02-R09; proposes a sentence on a new table row, applied as part of PF02's revision 1.2 | App Manager 12, when the answer's write failed to match |
| AM12-15 | 17 Nov 2026 | accuracy | Wrote in OD-68's State cell, in DM-84 and in Implementation Control's status that store billing "gives Glow no card details", citing the A05-V record's section 10 and AP-39 and GP-38; none of them says it. It was the A05-V session's own statement in its relayed message, unchecked. Corrected by DM-84's QQ1 in the register, and in Notion at this batch's sync. Breaks PF02-R54 (a repeat); its fold-in waits for the records batch after PR50's merge, so that PR50 merges on DM-84's read | Dev Manager 5, DM-84 section 4 |
| AM12-16 | 17 Nov 2026 | execution | Twice sent an empty `update_content` call (no `content_updates`) to A05's Work Register row in Notion, alongside a meant property update: once in DM-83's sync (for `126cbfd`), beside the A05-V row's creation, and once in DM-85's sync (for `495d55b`). The tool refused each before any write; no effect. Found at the second refusal, before PR51's merge, and logged with its receipt. No PF02 rule fits: an event with no standing rule (PF02 section 7) | App Manager 12, the tool's refusal |
| AM12-17 | 17 Nov 2026 | accuracy | The card-check decision message's revision 1, sent to the Dev Manager in DM-86, put four facts more strongly than the record: "one free trial per person" where the stores and Stripe limit a store account or a card; Stripe's check "confirms the card is valid" where the record says verification "isn't always performed"; C3's fee comparison without the record's open question on Google's fee for renewals; and "under either option" for the Android app honouring a link purchase, where the options differ. It also left out Colorado's renewal notice, which the record's facts table lists. Corrected by DM-86's SS2 to SS12 before the message reached Nathan. Breaks PF02-R59 (a repeat), folded in as PF02's revision 1.5 | Dev Manager 5, DM-86 section 3 |
| AM12-18 | 17 Nov 2026 | accuracy | OD-70's row said the decision message "offered 'all as recommended' as a reply"; that wording was in App Manager 12's covering note in its session, not in the message's file. The same row wrote "a single payment of $100" for his "a one-time thing" without marking it as a reading. Both stood in the register and its Notion copy from `3298ce8` until DM-87's TT1 to TT3 were applied. Breaks PF02-R50 (the record of a direction matches its words; a repeat); its fold-in waits for the records batch after PR52's merge, so that PR52 merges on DM-87's read | Dev Manager 5, DM-87 section 3 |
| AM12-19 | 17 Nov 2026 | follow-through | Implementation Control's Branches line for `a784bb7` was written as listed at 23:03 UTC; no `git ls-remote` was run at that time with a clock reading (the listing ran with the push, untimed). Re-listed at 23:07 UTC with the clock read, and corrected about four minutes after the write. Breaks PF02-R01 (a repeat of AM12-04 and AM12-11) | App Manager 12, before reading the page back |
| AM12-20 | 18 Nov 2026 | follow-through | Writing the A05-V3 record's addendum after DM-89, App Manager 12 typed "from 04:0x UTC" for the range reads, with the clock at 03:50, then replaced it with "between 03:47 and 03:49 UTC" before listing the files' times, which read 03:49:24 to 03:50:18. Both were caught by that listing, before any commit; no effect. Breaks PF02-R01 (a repeat of AM12-04, AM12-11 and AM12-19); its fold-in follows PR53's merge, so that PR53 carries PF02 1.6 unchanged (DM-89 section 6) | App Manager 12, listing the files' times |
| AM12-21 | 18 Nov 2026 | execution | To see whether Codex re-reviews on new commits, App Manager 12 read the Codex comments of PR45, PR47, PR51 and PR52 with `gh api`, which this cloud environment reserves for search, instead of the GitHub MCP tools. Reading that back, it saw that its own watch scripts, used since 17 November 2026, poll GitHub's public API with `curl`, also outside the environment's rule that GitHub is read through the GitHub tools; it stopped using them and read PR53's last checks with the GitHub tools. All read-only; no effect on any record. Folded into PF02-R42 with PF02's revision 1.7, after PR53's merge: a wait on a run or a Codex summary reads them only through the GitHub tools | App Manager 12, on reading its command back |
| AM12-22 | 18 Nov 2026 | accuracy | SV2-R's brief, revision 1 (read by Dev Manager 5 in DM-91), said in acceptance check 4 that with the toggle on "the existing tests pass unchanged", and its owned paths left out the proof's profile suite, without reading the tests that assert the behaviour it changes: the toggle's seed is off, so the existing cases of the check's decisions would see approvals under the toggle's reason, AST tests assert one approval in `media.py`, and three completion cases expect `identity_verification`. Breaks PF02-R14; its fold-in, with a sentence on earlier tests, follows the next pull request's merge, so that it carries PF02 1.7 as DM-91 approved it | App Manager 12, writing SV2-R's prompt, before any prompt went to Nathan |
| AM12-23 | 18 Nov 2026 | follow-through | Writing the handoff's waiting checkpoint after SV2-R's prompt, App Manager 12 typed "15:59 UTC" into the script that wrote it, with the clock just read at 15:58:24. Caught on reading the script's output, before any commit, and replaced from a clock reading taken in the same command as the write; no effect. Breaks PF02-R01 (a repeat of AM12-04, AM12-11, AM12-19 and AM12-20): a time typed, not taken from the clock inside the writing command. Folds in with AM12-22 after the next merge | App Manager 12, reading its own output |
| AM12-24 | 18 Nov 2026 | accuracy | SV2-R's brief, revisions 3 and 4, still left out of its owned paths and "Earlier tests" the proof's offline test of the profile suite's plan (`test_profile_offline.py`: the case count, the Stage B count and `LABEL_BINDINGS`), which any new profile case breaks; and YY7's words, applied as given, kept line 338 of `test_model_definitions.py`, which fails once `ALL_SETTINGS` gains the toggle. App Manager 12 had read the suite's cases but not the offline test that pins their plan. The implementation session found both and stopped before changing anything; the prompt had gone to Nathan and the session's time was spent. A repeat of AM12-22 under PF02-R14, in the same brief; it folds in with it after the next merge | The SV2-R implementation session, at its stop rule |
| AM12-25 | 18 Nov 2026 | follow-through | DM-91's disposition recorded the second `media_approved` event for the same photo as "noted for P11 (section 4.3), with no change here", but App Manager 12 wrote the note in no home: at `e2bacf7`, neither the P11 plan nor the carried-items file had it, nor the recheck's worker, and the disposition's "Where applied" named neither. Breaks PF02-R17 (the disposition lists each named requirement with where it is carried) | The SV2-R exact-head review (its N4) |
| AM12-26 | 18 Nov 2026 | follow-through | SV2-R's brief did not take up three carried entries due at its changes: "Carried to the next change to SV2's profile guards and suite" says the next change to each file takes up its entry, and SV2-R changed `test_profile_recompute.py` (N-a), `test_profile_media.py` (N-d) and `profile_support.py` (N-c). Breaks PF02-R30; its fold-in proposes that R30 also reads the entries due at "the next change to" a file the brief's owned paths change | App Manager 12, disposing of SV2-R's exact-head review |
| AM12-27 | 18 Nov 2026 | execution | Merging C1's session branch, App Manager 12 passed the merge message to `git merge -F -` from a here-document; `git merge` does not read a message from standard input ("could not read file '-'"), so nothing was merged. Caught by git's error; rerun with the message in a scratch file (`5d8fab8`); no effect | git, at the command |
| AM12-28 | 18 Nov 2026 | follow-through | Updating Implementation Control after C1's verification, App Manager 12 wrote "listed with the GitHub tools … 22:05 UTC" for the branches before it had listed them; the listing, made next, ran at 22:04:42. Caught on reading the clock after the listing; Notion corrected to 22:04 within a minute and read back. Breaks PF02-R01 (a repeat of AM12-04, AM12-11, AM12-19, AM12-20 and AM12-23): a time written before the act it stamps, not from the clock at it | App Manager 12, reading the clock after the listing |
| AM12-29 | 18 Nov 2026 | follow-through | After PR54 merged, App Manager 12 committed the merge receipt (`09e72f9`) on `115bc5a` without first taking `main`'s merge commit `6edae78` into the manager branch, as it had after PR53 (fast-forwarded to `15d54f6`). M09's start gate, run in a throwaway worktree before the prompt went out, failed its line "PR54's merge present". Corrected by merging `main` into the branch (`18776fe`), which changed no content; the prompt names the commit after it. Breaks the merge receipt's step in the manager workflow (step 7): the branch takes `main`'s merge before the receipt | M09's start gate, before the prompt was given |
| AM12-30 | 19 Nov 2026 | records | Three statements in App Manager 12's handoff were wrong when M09 read it (R-17): the founding-member offer as "\$100 for life", where OD-71 defines "lifetime" as for as long as Glow runs the service and "for life" is the measure five state laws bar; the Chromium failure "follows DM-59 section 7", a ruling written for PR44 only; and PF02 1.8 as covering "AM12-22 to AM12-28", where the review log says AM12-22 to AM12-26 and the log now holds AM12-29. Caught by M09; corrected in the handoff with its verification. No decision rested on them | M09, R-17 |
| AM12-31 | 19 Nov 2026 | records | M09's uses-table row was created with *Nathan's pick* left as the skill's printed "pending", where the procedure sets "not recorded" by hand (DM-34 D1.1; the manager workflow's step 3). Caught on rereading Implementation Control's procedure summary while moving its stamp; set to "not recorded" at 00:50 UTC and read back. No reading changed. Breaks PF02-R68 | The manager, at the summary's check |
| AM12-32 | 19 Nov 2026 | accuracy | Four errors in App Manager 12's DM-94 texts, each found by Dev Manager 5's read: (1) item 4 said SV2-R's correction C1 would by D-07's new line have been carried, but C1.1 guards a staff restriction and an owner's removal, security boundaries, so it stays a correction; (2) PF02-R14's new sentence was garbled; (3) the D-06 bullet left "The process is linear" saying the next prompt waits for the current task, which blocks the item beside a code item; (4) AM12-30 was called a repeat of R46, which did not cover the handoff. Corrected by AD7, AD10, AD5 and AD12 to AD15, applied as given before anything merged. No effect beyond the read. Breaks PF02-R28 (an effect named without reading the record it rests on) and R02 (a passage the change made false, left unswept) | Dev Manager 5, DM-94 |
| AM12-33 | 19 Nov 2026 | accuracy | App Manager 12's verification of A01-R, and PF01 1.20 after it, routed to SV2-L a sign-up refusal of an unknown or missing birth time (OD-61) that SV2's D8 already makes: `save_birth_input` answers `birth_time_required` (`services/api/glow_profiles/operations.py`, lines 1113 to 1116), and the profile suite's `birth.a_time_is_required_and_approximate_is_kept` proves it on PostgreSQL. A01-R read the port (`provider_contracts.py`), and the manager took the port for the server's behaviour without reading the writer. The same verification routed "sending the place as entered", which is the port's present shape. Effect: four records named work already done (PF01's stage 1 and its 1.20 entry, the carried-items file, A01-R's dispositions), on the manager branch only. Corrected by AE1, AE5 and AE7 to AE9, applied as given before anything merged. Breaks PF02-R14 (a statement about code made without reading it), a repeat: its check is to cover a statement that the code lacks a behaviour, with the writer read and cited, at PF02's next revision | Dev Manager 5, DM-95 |
| AM12-34 | 19 Nov 2026 | accuracy | OD-77's row read Nathan's "available" as Railway and WordPress hosting "at no new cost", and said their M07 lines need no new spending. M07's own line 6 says Railway's plans include a set amount of usage and bill usage beyond it. Effect: the register, on the manager branch only. Corrected by AE6 before anything merged. Breaks PF02-R50 (the record of a direction matches its words), a repeat of AM12-18: its check is to cover a reading that states a cost, a scope or a consequence, which cites the record it rests on, at PF02's next revision | Dev Manager 5, DM-95 |
| AM12-35 | 19 Nov 2026 | follow-through | Three Notion lines were stale at `83e88b8`: Implementation Control's Branches bullet still gave the manager branch at `dd56951` and four branches, with A01-R's branch missing, although the status line was edited at `83e88b8` without it; the Dev Manager page had no DM-95 row when DM-95 was sent; and A04's Depends On in the Work Register still put the legal entity first, against OD-77. The first two repeat DM-94's mismatches. Corrected in Notion in the DM-95 batch and read back. Breaks PF02-R05 and R11 (every edit of the status line carries the Branches bullet's edit), repeats; and no rule yet puts a consultation's row on the Dev Manager page when it is sent, or moves a Work Register row when an owner direction changes it: both proposed for PF02's next revision | Dev Manager 5, DM-95 |
| AM12-36 | 19 Nov 2026 | follow-through | Three more standing lines were stale, found by App Manager 12 while syncing DM-95's batch: the handoff's order line at `83e88b8` still read "PF01 1.19: A01-R next" after A01-R was done and PF01 1.20 written; Implementation Control's Phase bullet still ended "Now: M08", done since PR48; and its Manager bullet listed the manager branch's pull requests only to PR51 and said none was open. No decision rested on them. Corrected in the handoff at `c33d1cf` and in Notion in the same sync, each read back. Breaks PF02-R11 (each status bullet checked by name against the handoff at each sync), a repeat; its check is to cover the Phase and Manager bullets' last sentence at PF02's next revision | App Manager 12 |
| AM12-37 | 19 Nov 2026 | accuracy | Five errors in SV4's brief, revision 1, each found by Dev Manager 5's first read (DM-96): (1) D3's mechanism required `retired_at` null only in `activate_reciprocal`, missing SV3's like's own reciprocity check (`glow_discovery/interactions.py`, lines 355 to 365), so the other member's later like would have been refused and would have revealed the old like; (2) D4 changed F10's `unmatch` row from `restricted` without searching for the flow registry's readers, and the mobile fixture adapter reads F10 at run time (`fixture-adapter.ts`, line 204), so the change would have failed the mobile checks; (3) D5 mapped a `removed` profile to `restriction` without reading F04, where `removed` follows only `deletion_requested`; (4) D7's list of the token code's users missed `ReciprocalWriterTests`, which pins every definition in `contact.py`, and others; (5) D7 called N6 a Setup-script item, where it is a lint pattern. Effect: the brief on the manager branch only, before any prompt. Corrected by AG2 to AG15, AG18 and AG19, applied as given. Breaks PF02-R14 (read the code before naming a mechanism, including every writer and checker of the data a change touches, and every reader of a contract it changes), a repeat: its check is to cover a search for every reader of a contract file and every checker of a row a design changes, at PF02's next revision | Dev Manager 5, DM-96 |
| AM12-38 | 19 Nov 2026 | follow-through | SV4's Work Register row was edited (its Evidence, at `ccc05ec`) without reading its Owner Role, which still named App Manager 8, and with its Next Action still opening on PF01 1.19, superseded by 1.20 since PR56. Effect: two stale properties in Notion. Corrected and read back in DM-96's batch. Breaks PF02-R09 (when editing a row, read every text property of that row), a repeat | Dev Manager 5, DM-96 |
| AM12-39 | 19 Nov 2026 | accuracy | SV4's brief, revisions 1 and 2, gave A0 owned paths that could not hold the database job's split: three of the proof's offline test files read the workflow's steps and each suite's secret scan lists the secret files of the one shared job (`identity_scan.py`, `profile_scan.py`, `discovery_scan.py`, with `test_identity_offline.py`, `test_profile_offline.py` and `test_discovery_offline.py`), and the brief named none of them. Found by App Manager 12 while listing A0's earlier tests for its prompt, before the prompt went out. Corrected by the brief's revision 3 (D2's rule for the scans, A0's owned paths, D11), which the Dev Manager reads at A0's pre-merge read. Breaks PF02-R14 (every reader of a file a change touches, found by search), a repeat of AM12-37's search | App Manager 12 |
| AM12-40 | 19 Nov 2026 | follow-through | A0's integration batch (`82edbdc`, 05:28 UTC) moved the handoff's waiting checkpoint without listing the remote branches, so its "Branches and PRs" section still read 04:12 UTC: no open PR, three branches, `claude/dev-manager` at `15aa78d`. By then A0's branch `claude/affectionate-curie-hzo99y` existed, PR57 was about to open, and `claude/dev-manager` held Dev Manager 5's handover and Dev Manager 6's start note (04:16 and 04:22 UTC), so the succession went unrecorded for about 70 minutes. Found by App Manager 12 when it listed the branches for the Notion sync at 05:33 UTC, before A0's review prompt was given. No decision rested on it. Corrected in the next records batch, with OD-82. Breaks PF02-R05 (every branch head and standing line moves with the batch), a repeat of AM12-35 and AM12-36: its check is to list the remote branches with the clock in every batch that moves the waiting checkpoint, at PF02's next revision | App Manager 12 |
| AM12-41 | 19 Nov 2026 | follow-through | The Dev Manager page in Notion, "How it works", named the primary managers only from App Manager 4 to App Manager 10, although App Manager 11 had held the role from 11 November and App Manager 12 from 17 November, and App Manager 12 edited that page in every batch since. Found by App Manager 12 at 05:38 UTC while adding Dev Manager 6's Sessions row; corrected and read back. No decision rested on it. Breaks PF02-R11 (each standing line checked at each sync), a repeat of AM12-36 | App Manager 12 |
| AM12-42 | 19 Nov 2026 | accuracy | "Manager verification of A0" said the old database job's 30 steps went 22 byte for byte and 8 changed, and that each credentials step masks five values. The counts are 23 and 7 (the line's own list names 7), and the ordering job's step masks four. Found by A0's exact-head review (F5). No decision rested on it. Corrected in the record. Breaks PF02-R14 (a record that states a count is checked against what it counts), a repeat of AM12-22 and AM12-24 | A0's exact-head review |
| AM12-43 | 19 Nov 2026 | records | The uses-table row for C1's delta review was created with its *TypeSafe detail* written by hand (no latency or token counts) and without *Input tokens* and *Output tokens*, where the skill requires the script's printed Notion row, verbatim. Found by App Manager 12 at once; the row was rebuilt from the saved reading with the skill's own function, corrected and read back at 16:40 UTC. No reading changed. Breaks PF02-R68 (the uses-table row is the script's, with only *Nathan's pick*, *PR* and *PR metrics* set by hand), a repeat of AM12-31 | App Manager 12 |
| AM12-44 | 19 Nov 2026 | follow-through | An empty Notion update call (`update_content` with no replacements) was sent for SV4's Work Register row while C2's batch was synced; the tool refused it before any write. No effect; the row's real update followed and was read back. Breaks PF02 section 7 (each Notion call carries its change), a repeat of AM12-16 | App Manager 12 |
| AM12-45 | 19 Nov 2026 | records | The manager's verifications of A0, C1 and C2, and PR57's body, said the trusted classifier was "run outside the checkout"; the copy was outside and the checkout was the working directory (run from outside, it prints `comparison-unavailable`). Found by C2's delta review (N-B). No decision rested on it. Corrected in the record and the pull request's body. Breaks PF02-R04 (a record states what was done, exactly), a repeat of AM12-30 | C2's delta review |
| AM12-46 | 20 Nov 2026 | accuracy | SV4's brief, revisions 1 to 3: A1's owned paths omitted three files D4 and D7 need (`gapp-api-v1.schema.json` for `MatchProjection`'s description; the ordering and Stream proofs' READMEs), and D7's list of the token code's users missed `ContactResult.grant` and the outcome `granted`, `IAT_BACKDATE_SECONDS`, the ordering suite's token-case plan test, the refusal pin in `test_chat_sealed_runtime.py`, and the Stream proof's rows that need the signer, beyond its helper. Found by the manager's own search while writing A1's prompt, before it was given. Corrected in the brief's revision 4 and the prompt. Breaks PF02-R14 (search for every reader before naming a mechanism), a repeat of AM12-37 and AM12-39 | The manager |
| AM12-47 | 20 Nov 2026 | accuracy | A1's prompt, revision 1: its list of earlier tests, from the manager's search at its commit, omitted three tests A1's work changes (the migration leaf in `test_model_definitions.py`, which the manager had read for `0011`; the discovery suite's pinned case count, where D3's cases must go; the read phase's first-lock case for a suspension, which D5 makes read-only), with the Stream proof's count tests and `test_identity_sealed_runtime.py`'s pin. A1's session found them with its own search and stopped before any change, as its stop rule says. Corrected in the prompt's revision 2 and the brief's revision 5. Breaks PF02-R14 (search for every reader, and every test that pins a count), a repeat of AM12-46 the same day | A1's session |
| AM12-48 | 22 Nov 2026 | accuracy | The manager's verification of A1 accepted its limit on `ReciprocalWriterTests` ("a later change to `contact.py` fails it") and carried it, without checking what the class's two history tests do once A1 is on `main`: they compare `contact.py` with `main`'s merge base, so after the merge they compare A1 with itself and fail, and `main`'s push runs run them. Found by A1's exact-head review (AR-1, blocking) before the merge; nothing merged on it. Fixed by A1-C1. Breaks PF02-R14 (read the code before naming a mechanism) | A1's exact-head review |
| AM12-49 | 22 Nov 2026 | accuracy | A1-C1's prompt, revision 1, the handoff and Implementation Control said the GitHub MCP tools were retired and told the session to read GitHub with `gh api`, from a system notice in App Manager 12's own session; the condition was local to that session (Nathan, OD-83). Found by Nathan before the prompt ran; the prompt is withdrawn and App Manager 13 regenerates it. Proposed for PF02's next revision: a tool change seen in the manager's own session is confirmed for other sessions before a prompt or record relies on it | Nathan |
| AM13-01 | 22 Nov 2026 | accuracy | A1-C1's prompt, revision 2, its delta review prompt, and "Manager verification of A1-C1" cited Codex's P1 thread on PR58 as left by its review of `4618859`; the thread's comment (4657212763) was posted on `998116b` at 07:40:57 UTC, before `4618859` existed. The manager took the commit from Codex's summary comment, which names its latest review, not from the thread's own `commit_id`. Found by C1's delta review (N5); no decision rested on it (both commits carry `bc0675d`'s code). Corrected in the record. Breaks PF02-R57 (write an ID or a result only after reading it) | C1's delta review |
| AM13-02 | 22 Nov 2026 | records | A1-C2's uses-table row was created with *TypeSafe detail* shortened (its HTTP status, time and token counts left out) and without *Input tokens* and *Output tokens*, retyped instead of pasted from the skill's printed row. Found by the manager while checking the write; corrected from the printed row within minutes and read back. Breaks PF02-R68 (create a uses row from the printed row, whole) | The manager |
| AM13-03 | 22 Nov 2026 | process | C1's and C2's delta review prompts named correction classes wider than D-07: "a docstring claiming more than the code does, at the detector … boundary" and "makes a record claim more than the code, the tests or the runs show" leave out D-07's condition "that a decision or the merge would rest on" (the workflow's step 6: a prompt's classes "are drawn from those three"). The wide class sent D1-1 to C2 and made E-1 look undecided. Found by Dev Manager 7 (DM-98, section 3.4); no correction was wrong, and nothing needed undoing. A repeat of a pattern: the record line has been in every SV4 review prompt since A0's (App Manager 12's). Breaks PF02-R19 and the workflow's step 6. Proposed for PF02's next revision: Dev Manager 7's wording of the false-claim class (DM-98, section 3.4) | Dev Manager 7 |
| AM13-04 | 22 Nov 2026 | accuracy | A2's prompt and the brief's revision 8 listed the earlier tests A2 extends from a sweep of the tests only, not of the earlier suites' database cases, and missed SV3's `match.no_route_creates_a_match`, which pins the exact routes the discovery suite serves; A2's new `GET api/v1/matches` failed it, and A2's run of record 45018516461 failed in Database proof checks (discovery). The session stopped as its stop rule says. A second miss of the same sweep: `DiscoveryPlanTests.test_the_routes_are_the_apis`, which the session's first offline run caught. Found by A2's session; nothing merged on it. Corrected in the brief's revision 9 and the resume message. Breaks PF02-R25 (grep every suite's source, harnesses included), a repeat of AM12-47's pattern | A2's session |
| AM13-05 | 22 Nov 2026 | process | After Codex's clean pass on `7e8811e`, the commit of A2's review prompt, revision 2, the manager pushed a records commit (`95e1278`) before giving the prompt, which put PF02-R40's wait (Codex's pass on every push) in front of the prompt. Codex started no pass on `95e1278`; after 17 minutes the manager gave the prompt without it, telling Nathan. Nothing in the review rested on that commit, which holds only records. Breaks PF02-R40 as written; the clean pass on the prompt's own commit was the one R39 needs | App Manager 13 |
| AM13-06 | 26 Nov 2026 | follow-through | The Notion sync for DM-99's batch (`e28a5e2`) updated Implementation Control's status heading, "Main" and "Branches" but not its "Dev Manager" bullet (still DM-98 and labels from AJ) or its "Mistakes log" bullet (still to AM13-04), and the edit to "Main" counted three Codex threads where there are two. Found by Dev Manager 7 (DM-99, section 8); nothing rested on them. Corrected in the next batch's sync. Breaks the supersession sweep's rule for Notion's standing lines (the manager workflow, step 5; AM5-22) | Dev Manager 7 |
| AM13-07 | 26 Nov 2026 | accuracy | A2-C1's prompt (item 6) took A2R-8's `match_version` fallback without a sweep of the helper's callers. `transactions.non_atomic_requests` builds its send's body inside `ATOMIC_REQUESTS`, where SV3's match read refuses, and passed only through the fallback, so the session's first local run failed it, and its stop rule stopped it (the case was not named). Found by A2-C1's session; nothing pushed. Corrected by the resume message, which names the case for one change. Breaks PF02-R25 (sweep the earlier tests, every suite's source and harnesses included), the same pattern as AM13-04 | A2-C1's session |
| AM13-08 | 26 Nov 2026 | accuracy | A2-C1's resume message (decision 2) told the session to record that the list's own-account check "is reached only by test data, since every writer that takes an account out of `active` also moves its epoch, so the session check refuses first": the session's claim from its stop report, repeated as an instruction without reading `route_reads.py`'s order (the own-account check comes before the session's) or `_revoke_account` (it locks only the account row). The claim is false. Found by A2-C1's delta review (F1); behaviour unaffected. Breaks PF02-R54 (a session's claim stays the session's until checked: a residual said to be reachable "only through" one route is tested against every input that reaches the check) and PF02-R57 (write a result only after reading it) | A2-C1's delta review |
| AM13-09 | 26 Nov 2026 | accuracy | The record's "Manager verification of A2-C1" counted A2-C1's added code lines only ("44 code lines") and concluded "so the code stays under the 60 lines DM-99 relied on", where DM-99 and the workflow's step 6 count non-test lines, and earlier items counted them added and removed, docstrings included (DM-48; P06.2-F's C5): 108 changed non-test lines, over the 60. The sentence moved the measure without saying so. Found by Dev Manager 7 (DM-100, section 7.3), who let the delta review stand for this merge; corrected by AL7, and AL9 proposed for the workflow. Breaks the workflow's "Copy a source's qualifiers in its own words" | Dev Manager 7 |
| AM13-10 | 26 Nov 2026 | follow-through | Implementation Control's "Next items" (A1 "in PR58"; "App Manager 13 regenerates A1-C1's prompt") and "Manager" bullets (the manager branch as "the head of PR58"; "records its session ID", with no ID recorded) stayed stale from PR58's merge on 22 November through the syncs for DM-98's, DM-99's and DM-100's batches, and "Branches" left out `15a5646`: each sync checked only the lines its batch changed. Found by Dev Manager 7 (DM-100, section 11), after DM-98 and DM-99 missed them; nothing rested on them. Corrected in the next sync, in the Dev Manager's words, with the session ID added. A repeat of AM13-06. Breaks the supersession sweep's rule for Notion's standing lines (the manager workflow, step 5; AM5-22) | Dev Manager 7 |
| AM13-11 | 26 Nov 2026 | accuracy | The delta review cited `chat_cases.py` "179 to 181" for `list_checks`'s docstring, whose claim is at 1179 to 1181, and the manager copied the citation unread into the record's F1 row, the carried entry and DM-100's consultation. Found by Dev Manager 7 (DM-100, section 3.4); no decision rested on it. Corrected by AL3 and AL6. Breaks PF02-R57 (write an ID or a result only after reading it) | Dev Manager 7 |
| AM13-12 | 26 Nov 2026 | follow-through | The SV4 brief's "Manager:" line kept "App Manager 12" from App Manager 13's start on 22 November (OD-83) through revisions 7 to 10, while its status line named App Manager 13; each revision's sweep read the status line only. Found by App Manager 13 at PR59's receipt; nothing rested on it. Corrected in the receipt. Breaks the supersession sweep (the manager workflow, step 5: a status change reads each changed document's status lines, headline first; AM5-13) | App Manager 13 |
| AM13-13 | 26 Nov 2026 | follow-through | PR59's receipt sync moved SV4's Next Action but left its Evidence linking the record at `d34c5ab`, which has no merge receipt, and the next sync (`8edd003`) kept it. Found by Dev Manager 7 (DM-101, section 14); nothing rested on it. Corrected in the next sync. Breaks the manager workflow's step 5 (every field that states a changed status is updated; AM5-03, AM5-07) | Dev Manager 7 |
| AM13-14 | 26 Nov 2026 | accuracy | The brief's revision 11 made two statements without checking them: D18's "none but the transport holds a reference" (a registration's row and a pending discard's row hold references by design), and D30's "Carried to P09.2", a section the carried-items file does not have (it is "Carried to P09"). Found by Dev Manager 7 (DM-101, sections 5.2 and 12); corrected by AM4 and AM15 before any prompt. Breaks PF02-R57 (write an ID or a result only after reading it) | Dev Manager 7 |
| AM13-15 | 26 Nov 2026 | accuracy | B1's prompt owned a new app, `services/api/glow_notifications/`, without `services/api/pyproject.toml`, whose `mypy` list names each package CI type-checks, so CI's `mypy` does not reach the new app; B1's session checked it by name and recorded the gap. Found by B1's session; nothing rested on it. Routed to B2's owned paths. Breaks PF02-R25 (sweep every list a change extends, its configuration included) | B1's session |
| AM13-16 | 27 Nov 2026 | accuracy | DM-102's consultation, item 5, put the brief's revision 12 at `cd1f771`, DM-101's merge; revision 12 is at `e6d19ea`. Found by Dev Manager 7 (DM-102, section 7); nothing rested on it, and the review log and Notion had it right. Recorded here. Breaks PF02-R57 (write an ID or a result only after reading it) | Dev Manager 7 |
| AM13-17 | 27 Nov 2026 | follow-through | `c331899`'s Notion sync changed Implementation Control and SV4's row but gave the Dev Manager page no DM-102 row, which the review log had ("Awaited"). Found by Dev Manager 7 (DM-102, section 8); nothing rested on it. Corrected in the next sync. Breaks PF02-R08 (a status change carried to every page that states it) | Dev Manager 7 |
| AM13-18 | 27 Nov 2026 | accuracy | B1-C1's prompt, item 8, said the four earlier cases' pending-discard expectations change "and nothing else in those cases changes", but those cases found their reference through its token, which a discarded reference no longer resolves to, so their lookup had to change too; the session changed it to the store's issue order and recorded it as a deviation rather than stopping under the prompt's earlier-test rule. Found by B1-C1's session; nothing rested on it, and the exact-head review reads the change. Breaks PF02-R52 (trace a state's end: a discarded reference's state ends its lookup by token) | B1-C1's session |
| AM13-19 | 27 Nov 2026 | execution | The trusted classifier was run on `47ecc48`'s batch with a short base SHA (`4185119`), and answered `missing-or-invalid-comparison` ("full": true, no paths). Found by App Manager 13 from the output; re-run with full SHAs at once (`ordinary-docs-only` for the batch; `"full": true` for PR60); nothing rested on it. Breaks the classifier's own invocation (root `AGENTS.md`: full SHAs, `--merge-base`) | App Manager 13 |
| AM13-20 | 27 Nov 2026 | execution | The uses row for B1-C1's review prompt was created with "PLACEHOLDER" in *Rung probabilities*, *Model probabilities* and *TypeSafe detail*, and without the token counts, instead of the script's printed row. Found by App Manager 13 from the create's echo; corrected from the script's output and read back before the prompt went out. Breaks the TypeSafe skill's step 4 (the printed row, verbatim) | App Manager 13 |
| AM13-21 | 27 Nov 2026 | accuracy | The review log's DM-103 row listed "the brief's revisions 12 and 13 as applied" among its asks, which the consultation (and Notion's row) did not ask. Found by Dev Manager 7 (DM-103, section 9), who answered it; nothing rested on it. Corrected in the row. Breaks PF02-R13 (write a record's text from its source) | Dev Manager 7 |
| AM13-22 | 27 Nov 2026 | follow-through | Implementation Control's "Branches" bullet: the syncs for DM-101's, DM-102's and DM-103's batches replaced `claude/dev-manager`'s entry in the historical list before PR59's merge ("Before it, five") instead of the current one, so the current list kept `0256d2c` and the historical list came to show `2a619de`. Each edit matched an old string once and was read back as applied, but no sync read the whole bullet. Found by App Manager 13 at PR60's receipt sync; corrected there (the historical entry restored as `0256d2c`, DM-100, merged at `ea79fef`). Nothing rested on it. Breaks PF02-R09 (edit Notion from what was fetched: an old string's context, not its match alone) | App Manager 13 |
| AM13-23 | 27 Nov 2026 | process | The handoff's checkpoint, written at PR60's receipt, held B2's prompt for "Codex's pass on the commit that holds it", and B2's first draft said the same. No pull request is open, so Codex reviews no commit of the manager branch; and PF02-R39 and R40 concern review and correction prompts for code under review, on a pull request's head, not an implementation prompt (B1's prompt, `6a22ddf`, went out with none). Found by App Manager 13 before the prompt's commit; the checkpoint and the brief's "Sessions" entry corrected to the start gate alone. Nothing rested on it. Breaks PF02-R13 (write a record's text from its source: here, the rule's own scope) | App Manager 13 |
| AM13-24 | 9 and 13 Dec 2026 | follow-through | Notion's copy of the owner-direction register: OD-85 and OD-86 were added below the table as paragraphs with escaped pipes, not as table rows; OD-85's quote omitted the Stream correspondent's name the repository row gives, both rows carried a "(repository commit …)" note the repository rows do not, and the page's match stamp stayed at `52b0d13` (22 November). The readbacks did not compare the page's rows with the repository's. Found by App Manager 14 when it added OD-87; corrected there (the rows restored in the table as the repository has them, 87 rows against 87, and the stamp moved to `2a5d11a`). Nothing rested on it. Breaks the match check (the manager workflow, "Notion and the repository": the register copy matches the repository at the batch's commit, confirmed by a readback) and PF02-R11 (read back every standing line of the page) | App Manager 13 |
| AM14-01 | 13 Dec 2026 | follow-through | App Manager 14's first records batch (`50f4c0f`, PR62 replacing PR61) swept the living documents for `PR61` but not for the replaced manager, so the SV4 brief's status line kept "**Manager:** App Manager 13". It repeats AM13-12. Found by App Manager 14 in the sweep for PF01 1.21's batch; corrected there (the brief's line 5). Nothing rested on it. Breaks PF02-R03 (search for a replaced thing by every name it has: a manager change replaces the manager's name as well as the branch and the PR) | App Manager 14 |
| AM14-02 | 13 Dec 2026 | process | App Manager 14 took over the manager branch as `claude/fervent-cannon-68k6t6` without adding it to the branch cleanup's keep list (`KEEP` in `scripts/branch_cleanup.py`), which the handover checklist and the CI policy's line 72 required before the next merge. The handoff recorded it as "off the keep-list; the open PR protects it", but an open pull request protects its head branch only until that pull request merges. At PR62's merge, intended or not, the cleanup deleted the branch (run 49434371815); Nathan restored it from the pull request. Found by Dev Manager 7 in DM-104 (AP5). Corrected: `KEEP` and its test's pin name the branch, and the CI policy and the handover checklist take AP4's and AP5's words, all in the pull request that follows PR62. Nothing was lost; the cleanup deletes only fully merged branches. Breaks the handover checklist (the manager workflow, "Handover checklist": the keep-list check). Proposed PF02 rule: a manager branch not on the keep list is added by the first pull request from it to `main` (AP4's words) | App Manager 14 |
| AM14-03 | 15 Dec 2026 | process | App Manager 14 pushed the handoff (`839ce6d`) 23 seconds after PR63's first head `7b769b1`, which cancelled both runs on `7b769b1` (49438139462 and 49438170136). The post-merge message, at `7b769b1`, told the review to read "its run on `<RECORDS_COMMIT>`". The handoff could have gone in the same commit. Found by App Manager 14 on reading the runs, before the message was given; the message is corrected to name PR63's latest run, whose non-Markdown paths equal its commit's. Nothing rested on it. Breaks PF02-R35 (one records batch, one push: no cancelled run on the manager branch's records heads) | App Manager 14 |
| AM14-04 | 21 Dec 2026 | prompt | The text of B2-C1's prompt that App Manager 14 pasted to Nathan was retyped, not copied from the file at `f03be7f`. Its report list reads "the reveresals and what caught each" where the file reads "the reversals". Found by App Manager 14 at its handover. Nothing rests on it: the session's instructions are otherwise the file's, and the misspelling changes no meaning. Proposed PF02 rule, beside R44: the prompt given is the committed file's text with its placeholders filled, produced by script from the file, never retyped | App Manager 14 |
| AM14-05 | 21 Dec 2026 | follow-through | App Manager 14's handover sync (`7096b40`) left standing lines of Notion's Implementation Control behind: "Dev Manager" stopped at DM-103 with labels from AP, and "Mistakes log" at AM14-01 (both before DM-104, DM-105 and AM14-02 to AM14-04). SV4's Work Register *Evidence* still names the brief's revision 14 and links the record at `bd1c1ae`, which holds no post-merge review. Found by App Manager 15 at its start; nothing rested on it. The two lines corrected in App Manager 15's first sync; the *Evidence* field in its second, after Dev Manager 8's start note (section 5). Repeats AM13-10 and AM13-13. Breaks PF02-R11 (read back every standing line of the page) | App Manager 15 |
| AM14-06 | 21 Dec 2026 | accuracy | B2-C1's prompt listed four homes of F1's false claim and gave `glow_persistence/models.py` to no one, though `PendingTokenDiscard`'s docstring states the same custody exception (AM13's B2 prompt had listed it among the custody docstrings). Found by B2-C1's session, which left the file alone and reported it; nothing rested on it. Carried to that file's next change, its class put to B2-C1's review. Breaks PF02-R03 (search for a replaced thing by every name it has) and R23 (owned paths cover everything the change writes) | B2-C1's session |
| AM15-01 | 21 Dec 2026 | follow-through | App Manager 15's first Notion sync (`e433fe3`) corrected some standing lines and left others stale: Implementation Control's "Phase", "Next items" (with a link to the HDE contract request on a frozen branch, without the app's launch answer) and "Standing directions", and the Dev Manager page's "How it works". It searched for the Dev Manager's name and the lines it changed, and did not check every standing line by name. The same batch gave A1's review findings as AR-1 to AR-4, where they run to AR-16. The lines were found by Dev Manager 8 (start note, section 5, a read made before the sync), the label range from its section 4; nothing rested on them. Corrected in the next batch. Breaks PF02-R11 (read back every standing line of the page) and R57 | Dev Manager 8 |
| AM15-02 | 21 Dec 2026 | accuracy | "Manager verification of B2-C1" routed one stale custody docstring (`PendingTokenDiscard`'s), as the session reported it, without searching the API for the old exception's words; `glow_notifications/persistence.py`'s "Custody" paragraph states it too. Found by B2-C1's exact-head review (N3); nothing rested on it. Carried with the other. The same pattern as AM14-06, logged the same day. Breaks PF02-R03 (search for a replaced thing by every name it has) and R54 (a session's claim stays the session's until checked) | B2-C1's exact-head review |
| AM15-03 | 22 Dec 2026 | accuracy | DM-107's consultation, its relay message and the report to Nathan said that "no record named before" two facts: that chat's history depends on the outbox's message events, and that chat's deliverer has no wait. The first was already in the data model ("The order follows acceptance") and in the P11 plan. Neither was searched before the claim. Found by Dev Manager 8 (DM-107, section 2); the design was right either way, and AT8c now cites both. Breaks PF02-R51 (run the claims checklist) | Dev Manager 8 |
| AM15-04 | 22 Dec 2026 | completeness | SV5's brief, revision 1, planned a journey that could not finish: a profile is visible only with a resolved chart, and no code in `services/api` writes one. M09 had recorded that as C-03, and the brief settled the event that asks for a chart "with no effect". The brief traced the event types' consumers, and not the journey's own requirements. It also required a "byte-identical" image that session A's own paths would change. Found by Dev Manager 8 (DM-107, sections 3 and 4) before any prompt; corrected by AT1, AT10a and AT10b. Breaks PF02-R30 (settle the follow-ups due before a stage) and R25 (no item triggers its own stop clause) | Dev Manager 8 |
| AM15-05 | 22 Dec 2026 | accuracy | SV5 A1's prompt, revision 1, said that the compatibility provider and every other sample in `glow_domain` already call `require_fixture_environment`, so the guard placed there would cover them. Four have a private check of their own, `FixtureCompatibilityProvider` among them, in files the prompt did not own. The manager's trial of the guard asked which tests broke, and never whether each sample refused. Found by A1's session, which stopped before any change; revision 2 adds the four files. Cost: one stop and one relay. Breaks PF02-R14 (read the code before naming a mechanism), R15 (prove a protected boundary on the protected thing) and R23 (owned paths cover everything the change writes) | SV5 A1's session |
| AM15-06 | 22 Dec 2026 | accuracy | A1's review disposition and DM-108 proposed a form for part of the reset route only, and called the rest right. The manager had not traced the whole route. Found by Dev Manager 8 (DM-108, section 3), who compared the whole route and widened the form (AU1); the record is corrected (AU6a). Nothing was built on it. Breaks PF02-R14 (read the code before naming a mechanism) and R55 (follow a stray read to every result) | Dev Manager 8 |
| AM15-07 | 22 Dec 2026 | completeness | SV5 A2's prompt, revision 1, left `test_identity_sealed_runtime.py` out of its list of earlier tests. That test forbids the word `jwt` in `glow_api`, where the brief puts the slot `GLOW_JWT_SIGNING_KEY`. The manager's sweep searched for the names A2 extends, and not for tests that forbid words in the files A2 changes. Found by A2's session, which stopped before any change; revision 2 adds it, and settles the same trap for the route names. Cost: one stop and one relay, the second of its kind in SV5 (AM15-05). Breaks PF02-R25 (sweep the earlier tests). Proposed for PF02 1.9: before a stage's prompt, also list every test that scans a file the stage changes, with what it forbids, and make the change in a scratch copy with the suites run | SV5 A2's session |
| AM15-08 | 22 Dec 2026 | accuracy | The text beside SV5 A2-C1's prompt said that allauth writes `10/60.0/ip` for the network address's limit. The pinned allauth writes `10/60/ip`. The manager had printed one key, the address's (`5/300.0/key`), and wrote the other by analogy. No effect: the text also said to use what the pinned allauth writes, and the session did, and corrected it. Rule: PF02's on checking each claim against its source; proposed wording: a value quoted from a library is one that was printed or read, never inferred from its neighbour | SV5 A2-C1's session |
| AM15-09 | 22 Dec 2026 | accuracy | DM-110, revision 1 (`ec94d23`), its relay message and the report to Nathan said that Codex was still blocked by its usage limit. The manager's last evidence was Codex's answer of 10:13 UTC, more than six hours old, and it had not asked Codex on the new head. Asked again at 16:32 UTC, Codex reviewed at once. Effect: a needless question about merging without Codex, withdrawn before DM-110 was sent. Rule: PF02-R40's, that each pushed head gets its own Codex pass; proposed wording: before a message states an outside service's condition, ask the service again in the same turn | Nathan |
| AM15-10 | 22 Dec 2026 | follow-through | Two Notion syncs (`06a52c5`, `e8d5384`) logged AM15-08 and AM15-09 in the repository and left Implementation Control's "Mistakes log" line at AM15-07. A repeat of AM14-05 and AM15-01. Corrected at `18de781`'s sync. Prevention, now part of each sync's script: the page's ranges (owner directions, mistakes, labels, branches) are searched for their old last number after every write | Dev Manager 8 (DM-110) |
| AM15-11 | 22 Dec 2026 | accuracy | SV5 A2's exact-head review said, in a nit (ER-9), that the loader copies every value of the environment before it refuses a name by presence. The manager listed it for DM-110 only as "the review's other findings" and accepted its home in session B, without holding it against root `AGENTS.md` (inherited credentials are never read or copied) or the two sentences of ours that say it does not happen. The manager's own verification of A2 had read the loader and missed it too. Dev Manager 8 placed ER-9 in session B in DM-110 without holding it against `AGENTS.md` either, and asked for that to stand here (DM-111). Effect: one more correction before the merge. Rule: PF02's on holding each finding against the rule it touches, whatever its severity; proposed wording: before a nit is carried, search the governing files and the item's own text for the rule or claim it contradicts | Codex, on `8800ec0` |
| AM15-12 | 22 Dec 2026 | completeness | SV5 B's prompt named the earlier tests that would change. Its table missed two chat cases, `notifications.a_failed_handle_write_discards_at_once` and `notifications.an_unknown_outcome_leaves_the_handle`, which asserted the old answer to a database error. The manager's trial ran the offline tests only, and its search of the database cases looked for the sweep's old steps, not for the old answer (`state_conflict`), though the prompt changed both. Found by B's session's first whole run of the suite. Effect: one stop and one question to Nathan. Rule: PF02's on sweeping every consumer of a changed behaviour; proposed wording: for each behaviour a prompt changes, search the database cases, which no offline trial runs, for the old value itself. Done: PF02-R25, step 2 | SV5 B's session |
| AM15-13 | 22 Dec 2026 | accuracy | The description of SV5 B's exact-head review was sent to the scorer with the change's size wrong (32 files and 2,600 lines; it is 34 and about 3,900): the command that counts ran in the same call as the text that used the figure. A repeat of the same slip earlier that day. No effect: corrected and scored again before the prompt was written, with the same cell. Breaks PF02-R53, which now says that the count is read before the text is written | App Manager 15 |
| AM15-14 | 22 Dec 2026 | follow-through | PF02 was not changed for any mistake after AM12-30, though its own section 8 and the manager workflow say that each goes in with the next records batch. App Managers 12 to 15 each carried the change in the handoff as later work ("PF02 1.9"), through ten merges (PR56 to PR66, but for PR61, closed unmerged), and App Manager 15 called it not urgent. Effect: 61 entries, many of them repeats whose rules were never tightened, two stops and relays in SV5 for the same sweep among them. Found by Nathan (*"all these mistakes need to be used to update your SOPs"*, OD-95). Corrected: PF02 1.9, with PF02-R69 | Nathan |
| AM15-15 | 22 Dec 2026 | accuracy | A message to Nathan said that 53 logged mistakes had not become rules. The count is 61 (AM12-31 to AM12-49, 19; AM13, 24; AM14, 6; AM15-01 to AM15-12, 12). The figure was not counted before it was written. Corrected in the next message. Breaks PF02-R53 and R46 | App Manager 15 |
| AM15-16 | 22 Dec 2026 | follow-through | Implementation Control's procedure summary kept its links and its stamp at `e727da9` (PR64) after PF01's revision 1.22 (PR65) and the CI policy's change (PR66). Nothing rested on it. Found while syncing PF02 1.9. Corrected in the same sync. Breaks PF02-R12, whose check was read against each batch and never against the stamp's own commit; its check is now the command that compares the two | App Manager 15 |
| AM15-17 | 23 Dec 2026 | completeness | SV5 B's prompt asked for one answer to a timeout "on every Glow route" and "everywhere it can surface", and named three places. It missed three places that turn a nested chat writer's error into the old answer (`glow_profiles/operations.py:114`; `glow_discovery/interactions.py:140`, and the like's own check at line 386), and it extended the answer to allauth's routes without asking whether a repeat there is safe. The manager's verification of B then read the answers it had named, and not every place that gives the old one. Found by B's exact-head review (N2, R1). Effect: a correction before the merge. Breaks PF02-R14 and R25; R25's step 2 now searches the code for every place that gives the old answer, and asks of each route whether the new one is true there | B's exact-head review |
| AM15-18 | 23 Dec 2026 | accuracy | DM-112's draft, the SV5 record's draft and a line of progress to Nathan said that a trial of one fix failed 14 tests. The count is 13: the listing had been read by eye. Corrected before the commit. The third figure of this kind in two days (AM15-13, AM15-15), so by PF02-R69 the check changes: PF02-R53 now asks for the command that counted each figure, run again on the finished text. Breaks PF02-R53 | App Manager 15 |
| AM15-19 | 23 Dec 2026 | follow-through | Implementation Control's "Main" line still said that `main` was `2d8dbe8` (PR65) after PR66 merged at `3904697`, through four syncs (`24b54e5`, `4e1f518`, `891c67b`, `2dd53dc`), and its status heading still said 22 December. The search for old values found another line with the old commit at the first of them, and not this one. Nothing rested on it. Corrected in this batch's sync. Breaks PF02-R11, whose check now also compares each standing line with its present value (AY4a) | Dev Manager 8 (DM-112) |
| AM15-20 | 23 Dec 2026 | accuracy | DM-112's proposed words for allauth's routes would have had the app never repeat a request there. A sign-out must be repeated until it succeeds, and a refresh once: SV1's own case shows the first. And its item 1 left a deadlock's final answer in the same three places, taking D10's sentence for the code. The manager had not read those routes whole. Corrected before anything was applied (AY1a, AY2a). Breaks PF02-R14, a repeat | Dev Manager 8 (DM-112) |
| AM15-21 | 23 Dec 2026 | accuracy | DM-112 said that the correction, with the sweep's loop, would be near 60 non-test lines, and asked for a limit of 80. The loop alone is 63, so the whole would be about 100. The manager had tried and counted the other points, and estimated that one. Nothing rested on it: the loop goes to session C and the limit stays 60. Breaks PF02-R53, a repeat | Dev Manager 8 (DM-112) |
| AM15-22 | 23 Dec 2026 | records | The SV5 record's table of B's review sent ten older points to homes by number without saying what they are, named N4 and R7 without their points, and did not say what was searched before a finding was carried, which PF02-R18 had asked for since the day before. No later reader could have acted on them. Corrected in this batch. Breaks PF02-R18 and R58, a repeat | Dev Manager 8 (DM-112) |
| AM15-23 | 23 Dec 2026 | accuracy | SV5 B-C1's prompt, point 7, held the profile's row against a pause, as DM-112's section 6 does. The pause command locks that row itself before the nested writer, so the case could not fail without the correction. The manager had printed the command's lines while writing the prompt, and did not read what its `_profile` call locks. Found by B-C1's session, on PostgreSQL, before any change; Nathan chose the table's lock on the manager's advice. Cost: one stop and one question to Nathan. Breaks PF02-R16 (a proposed check must be able to fail) and R14, a repeat; the Dev Manager's words are held to the code as anyone's are. The Dev Manager had not read `_profile` either, and says that the mistake was its own first (DM-113, section 3) | SV5 B-C1's session |
| AM15-24 | 23 Dec 2026 | completeness | B-C1's delta review prompt asked whether any result is "now called retryable that a repeat cannot help", and told the reviewer to read sections 3, 4 and 6 of DM-112's report. Section 5 holds the ruling on that point (`InternalError` by its name: kept). So the review reported it as a finding (F1), without the ruling. Effect: one more question to the Dev Manager, carried with its pre-merge read, and no extra relay. Breaks PF02-R17 (carry every rule a Dev Manager's report names into the text that needs it), a repeat | App Manager 15, reading the report |
| AM16-01 | 23 Dec 2026 | execution | Ran the trusted classifier on PR67 in a shallow clone, with the check for one in the same command and not before it. Seen in that command's own output (`true`); history fetched whole and the classifier run again, with the same answer, full scope, from the merge base `3904697`. No effect. Breaks PF02-R38, a repeat of AM12-01 and AM13-19 | App Manager 16, by the check's output |
| AM16-02 | 23 Dec 2026 | follow-through | The Notion sync at `f0a876e` left Implementation Control's "Phase" bullet saying that DM-113 was next, after DM-113 had been answered, and the report to Nathan said that Notion was updated to match. PF02-R11's two scripts were run: the comparison names no "Phase" bullet, and the search was not given the old state in that bullet's words. No decision rested on it. Corrected in Notion at 07:32 UTC and told to Nathan in the next message. Breaks PF02-R11, whose comparison now names the "Phase" and "Next items" bullets too | Dev Manager 9 (its start note) |
| AM16-03 | 23 Dec 2026 | execution | The word-applying script was cut out of `manager-tools.md` with a pattern that stopped at the first fence inside the code, so it did not run; the batch's other edits, in the same command, went in without AZ1 to AZ4. Python's own error showed it, and the four pairs were applied, 4 of 4, before the commit. No effect. An event with no standing rule (PF02, section 7) | App Manager 16, by Python's error |
| AM16-04 | 23 Dec 2026 | follow-through | Implementation Control's "Next items" bullet still said that SV5 B's pre-merge read was next, from `f0a876e`'s sync until the one at `1b6450d`, though after AM16-02 the manager had told Nathan that the page was corrected. Only the "Phase" bullet had been. The manager's next sync read every status bullet and found it; corrected in Notion and told to Nathan. No decision rested on it. Breaks PF02-R11, whose 1.10 comparison already names this bullet | App Manager 16, at the next sync |
| AM16-05 | 23 Dec 2026 | execution | Pushed `5c42aa6` after waiting for PR68's run on `ae2c932`, without looking at the push's own run on the same commit (51303696294), whose last job was still going; GitHub cancelled it, and its gate failed. No effect: the pull request's run on that commit had passed whole, and nothing named the other. Told to Nathan. Breaks PF02-R35, a repeat, whose rule now names both runs | App Manager 16, in the listing after the push |
| AM16-06 | 23 Dec 2026 | accuracy | The verification of SV5 C1, the review's prompt, Notion and the message to Nathan said that a wrong database met inside the expiry step ends the run at the next step's connection. It does so only if that next connection is wrong too; otherwise the run goes on and nothing says so. The manager had run the step alone and inferred the rest. No decision rested on it: the finding went to the review, which found it wider. Breaks PF02-R52 | C1's exact-head review (R3) |
| AM16-07 | 23 Dec 2026 | follow-through | Implementation Control's "Phase" bullet still said that SV5 has four sessions, after the brief's revision 4 cut session C in two and made them five. The sync at `1b6450d` rewrote that bullet's end and not its count. No decision rested on it; corrected in Notion. Breaks PF02-R11, a repeat: the comparison reads the bullet for its new words, not for a count beside them | Dev Manager 9, DM-114, section 8 |
| AM16-08 | 23 Dec 2026 | completeness | DM-114's consultation did not name the corrections to the guides that C1's review asks for with R1 to R5 and R9 ("Claims to correct"), and listed only its wording nits. The Dev Manager found them and put them in C1-C1 (BA3). No effect. Breaks PF02-R58, whose list now names a report's groups of findings | Dev Manager 9, DM-114, BA3 |
| AM16-09 | 23 Dec 2026 | execution | Merging C1-C1's session branch, App Manager 16 passed the merge message to `git merge -F -` from a here-document, which git does not read ("could not read file '-'"), so nothing was merged. Caught by git's error; run again with the message in a scratch file (`38526b4`); no effect. A repeat of AM12-27 | git, at the command |
| AM16-10 | 23 Dec 2026 | follow-through | DM-114 sent R11 of C1's review and its wording nits to "the next change to each file". The record's table said so, but the batch at `604c7a9` gave them no entry in the carried-items file, where a later session looks. No effect: C1-C1 was not to take them, and no other session had started. Now entered, file by file, with the delta review's nits. Breaks PF02-R58, a repeat, and the manager workflow, step 5, "Batching records" | App Manager 16, while giving the delta review's nits their homes |
| AM16-11 | 23 Dec 2026 | accuracy | The text sent to the scorer for C2's review prompt says 16 files of application code. There are 13. It also says ten focus questions, and the prompt has eleven. The command that counts them ran beside the scorer's, not before it. The other figures were right. Whether the reading would differ was not tested: one text gets one reading, so it was not sent again, and the prompt's header says so of the files. Breaks PF02-R53, a repeat | App Manager 16, reading the count beside the reading |
| AM16-12 | 23 Dec 2026 | accuracy | The manager's sentence in the CI policy said that the composed job masks each line of the signing key. The command leaves out the key's first and last line, which are fixed words. The manager had read the command. Corrected before the Dev Manager's read of that text. Breaks PF02-R51, a repeat | C2's exact-head review |
| AM16-13 | 23 Dec 2026 | design | DM-116 proposed two forms for C2-C1 that would not have worked. The wait for a failed wake let a healthy one starve once more than about sixty fail; the manager had tried twelve and wrote "whatever arrives". The check for a lost session asked the connection after the step, when Django had already opened a new one; the manager had not tried it, and said only that no database case was run. No effect: both were changed before the prompt. Breaks PF02-R14 (the mechanism named without reading what Django does on the way out of a transaction), a repeat | Dev Manager 9, in DM-116 |
| AM16-14 | 23 Dec 2026 | accuracy | Wrote that no step that loses its session at every try is known, and that later lanes stop only behind 60 inputs at once, and recommended a stated limit on that ground. The photo steps are such steps, and three are enough. The P11 plan already said that their calls are made inside the step's transaction. Breaks PF02-R51, a repeat, which gains two words | C2-C1's exact-head review |
| AM16-15 | 24 Dec 2026 | accuracy | Correcting the P11 plan's count of the calls that can stand between two of chat's turns, wrote "The entry says all of it". It did not: the push lane also ends sessions, and each end discards up to ten tokens with no lease to bound it. The manager had read the sweep's calls, and taken the push lane's from the review. Breaks PF02-R51 (*every* only after tracing each path), a repeat | Dev Manager 9, in DM-118 |
| AM16-16 | 24 Dec 2026 | design | SV2-L's brief, revision 1, sent for its first read, broke a standing rule of the contract and left out what the rules ask a brief to name. It added fields to two closed payloads, where `production-contracts.md` says that needs a new contract version and earlier Dev Manager reports had applied it. Its owned paths missed the read's own files, the telemetry's lane list and most of the contract package, and it named no carried entry due in its files. No effect: all of it was settled before any prompt. Breaks PF02-R14, R23 and R30, repeats; R30 gains a sentence | Dev Manager 10, in DM-119 |
| AM16-17 | 24 Dec 2026 | accuracy | SV2-L's prompt said that the profile suite's `pointers.one_order_in_every_transaction` "today runs none of the three" writers and reads it was to gain. It ran two of them, inside `ready_member`, the helper it calls. The manager had searched the case's own lines and not followed the helper. No effect: the session saw it and names each. Breaks PF02-R51 (*none* only after tracing), a repeat | SV2-L's implementation session |
| AM16-18 | 24 Dec 2026 | accuracy | The text SV2-L's review prompt was scored on says that the reviewer can run three proof suites on a local database; the prompt asks for two. The file and line counts were taken by command before the text was written, and this one was not. The reading may have moved by it; it stands, with the note in its row. Breaks PF02-R53, a repeat of AM16-11 | App Manager 16, on creating the reading's row |
| AM16-19 | 24 Dec 2026 | accuracy | Wrote in SV2-L's verification that the code follows D1 to D8 "as written". It could not: D1 says that nothing in the item brings back an account that entered a date under 18 with no correction left, and D2 applies a raised number of corrections to everyone at once. The manager had put both passages into the brief by script, without reading one against the other, and in the verification read each decision against the code and not against the next. It also missed that the sweep reads its setting with nothing held. Breaks PF02-R51 and R18, repeats | SV2-L's exact-head review, F1 and F2 |
| AM16-20 | 24 Dec 2026 | accuracy | B6's entry, for P11's migration plan, had two faults. It said that an applied seed does not change, though the project's migration plan lets a migration be amended until its first application to a database that lasts, and none has had one. And when C1's review added reversing 0015 and 0016 while version 1 is the only one, the manager put that under the entry's old rule, "not reversed after a publication", which does not cover it. No effect: corrected before the merge. Breaks PF02-R14 (the rule's text not read), a repeat | Dev Manager 10, in DM-121 (BH1) |
| AM16-21 | 24 Dec 2026 | completeness | Recorded C1's review's N2, two guides that leave out an earlier lift, as "Done here: both guides name it", without searching for the claim's own words. `staff.py`'s docstring has it too. No effect: the third home is in the carried entry. Breaks PF02-R03, a repeat | Dev Manager 10, in DM-121 (BH4) |
| AM16-22 | 24 Dec 2026 | accuracy | SV3-P's brief, revision 1, DM-122 and the message to Nathan said that the brand's concept hides people at a weight of 0, and that this contradicts OD-87. The concept hides only "people who put that category first". The manager had read the sentence, and left its condition out. Glow Story, which states the same rule, was not read. No effect on code: Nathan answered at once, and DM-122 was replaced before it was read. Breaks PF02-R59, a repeat | Nathan |
| AM16-23 | 24 Dec 2026 | follow-through | DM-122's header, pushed at `c039373`, still said that the brief's revision 2 applies the answer, after the brief had itself become revision 2. Mended to revision 3 before the message went to Nathan. No effect. Breaks PF02-R02, a repeat | App Manager 16 |
| AM16-24 | 24 Dec 2026 | accuracy | SV3-P's brief, revision 2, made three claims stronger than its design. D5 said that one order for a day tells less than new draws; to someone who keeps changing their priorities it tells more. D8 said that the limit on changes slows what the zero rule tells; four saves give it. And "no other control leaves people out", in the brief and in PF01 1.23, forgets the "show me" sets, the age range and the distance. No effect: corrected before the prompt. Breaks PF02-R51, a repeat | Dev Manager 10, in DM-122 (BI1, BI4, BI8) |
| AM16-25 | 24 Dec 2026 | completeness | The same brief left out three things. The P11 plan's "Recommendations from a random 100" asks for the opposite of D2, and was not named. The manager's own trial refused a save without a number one, and the brief did not say so. And a member could not take back what they had set. No effect: corrected before the prompt. Breaks PF02-R30, a repeat | Dev Manager 10, in DM-122 (BI2, BI5) |
| AM16-26 | 24 Dec 2026 | completeness | SV3-P's prompt put the new command into the profile suite's `pointers.one_order_in_every_transaction`, and did not see that a later case, on stored digests, holds the whole list of commands (`COMMAND_OPERATIONS`). The session had to extend a list on how a request is kept, which the prompt told it to stop at, and asked. The search was for the settings, the routes and the kinds of write, not for the commands. No effect: the check is wider. Breaks PF02-R25, a repeat | The implementation session |
| AM16-27 | 25 Dec 2026 | accuracy | SV3-P's brief, D8, says that one account can use two birth dates at launch, as the measure of what one account can try. SV2-L counts the date alone. Another time or place on the same date is another chart, and nothing counts it. C17's answer and P11 would have rested on the sentence. Breaks PF02-R51, a repeat | SV3-P's exact-head review |
| AM16-28 | 25 Dec 2026 | accuracy | Two claims in DM-123 and SV3-P's record were not so. D5's proposed bullet said that the order's key holds what can change the fits on the viewer's side, and in the next sentence that it leaves one such thing out; it leaves out two. And the record gave a known person's birth details to "C17's and P11B's", where neither entry named them. No effect: the Dev Manager's words replace both. Breaks PF02-R51, a repeat | Dev Manager 10 (DM-123, BJ2 and BJ6) |
| AM16-29 | 25 Dec 2026 | accuracy | The manager read OD-104, "some of these things can be left", as sending OD-103's limit on birth details to the integration. The count is the app's own and does not depend on HDE. The register called it the manager's reading; five other places stated it as settled. Nathan chose the other time (OD-105). No effect on code. Breaks PF02-R50, a repeat | Dev Manager 10 (DM-123, BJ4) |
| AM17-01 | 25 Dec 2026 | accuracy | While verifying SV2-L2, told Nathan that the run's machine was "about 28% slower on the same 54 cases". The manager had two totals on screen, and had not counted the cases or worked out the range. It is 27 to 34 percent, over 52 cases. No decision rested on it; it was counted before the record and the review's prompt were committed. Breaks PF02-R53, a repeat | App Manager 17, counting it for the record |
| AM17-02 | 25 Dec 2026 | accuracy | SV2-L2's brief says that the rules for a date under 18 stay, and so did its prompt's sweep and the manager's verification. Their code does stay. The count they read now holds the time and the place too, so correcting either ends the one way back after such a date. Neither text said so, and Nathan had not been told. Breaks PF02-R25, a repeat | SV2-L2's exact-head review, S1 |
| AM17-03 | 25 Dec 2026 | accuracy | The manager's verification of SV2-L2 says that it read the record and the guides' changes, and passed two sentences that the code contradicts: an expired key is safe because "the version it names is old", which an unchanged save's is not; and the first birth details never count, which they do on another date than the eligibility step's. Breaks PF02-R54, a repeat | SV2-L2's exact-head review, N1 and N3 |
| AM17-04 | 25 Dec 2026 | accuracy | DM-125 gave the Dev Manager a word diff from `987da3f`, the commit of its own last report. That tree is its branch's own, which is older, so the diff has 227 files. From `2d3fbc8`, the manager-branch commit it last read, it has 18. The command had not been run. Breaks PF02-R20, a repeat | Dev Manager 10 (DM-125) |
| AM17-05 | 25 Dec 2026 | accuracy | DM-125 says that both chance failures are carried "with the repair written down". The carried entry had one for the new case and none for the scans' eight digits. Breaks PF02-R51, a repeat | Dev Manager 10 (DM-125, BL5) |
| AM17-06 | 25 Dec 2026 | accuracy | Two statements on the review's findings were traced along one path only. The brief gave one reason for S1 at every setting; at launch it is the count alone that refuses the member. And N1's "At 1 each is refused and nothing is lost", in the carried entry and the record, is not so once support has lifted the limit. Breaks PF02-R51, a repeat | Dev Manager 10 (DM-125, BL1 and BL2) |
| AM17-07 | 25 Dec 2026 | accuracy | The contract guide's paragraph on the limits said that the first birth date does not count. SV2-L2's session replaced that sentence, and the manager's verification, and then its repair of N3, let the fact go. The next sentence says that a new date counts at either writer. Breaks PF02-R54, a repeat | Dev Manager 10 (DM-125, BL4) |
| AM17-08 | 25 Dec 2026 | accuracy | AC1's brief says that one provider's store "builds every sample back-end", and that one file holds "every text style". The store makes three, and two web buttons set their own styles. The manager had read the store and the file, and not searched for the rest. Breaks PF02-R51, a repeat | Dev Manager 10 (DM-126, BM2) |
| AM17-09 | 25 Dec 2026 | completeness | AC1's owned paths left out files that each session must change: for AC1-A the header's word and four folders of screens; for AC1-B a test that pins the gate's list, the test of the mode's guard, the link filter and two guides. AC1-B would have failed CI. Breaks PF02-R23, a repeat | Dev Manager 10 (DM-126, BM2) |
| AM17-10 | 25 Dec 2026 | completeness | AC1's brief did not list six carried entries that name its files or its subject, and sent others on to AC2, AC3, P09 and P11B without a line under any of them. Breaks PF02-R30, a repeat | Dev Manager 10 (DM-126, BM2 and BM9) |
| AM17-11 | 25 Dec 2026 | accuracy | AC1's brief has the screen offer a new code after a failed one. The server refuses that while a code is pending (409), which SV1's own record says (F-7). The manager named the step and did not read the route. Breaks PF02-R14, a repeat | Dev Manager 10 (DM-126, BM9) |
| AM17-12 | 25 Dec 2026 | accuracy | Two pairs of sentences in AC1's brief do not agree: who sees the tab bar (D5), and whether a refresh with no answer may be sent a third time (D8 and check 5). Breaks PF02-R18, a repeat | Dev Manager 10 (DM-126, BM4 and BM7) |
| AM17-13 | 25 Dec 2026 | accuracy | AC1-A's prompt says who sees the tab bar by the saved state alone. The store counts a member as paused from the moment they ask, which the manager had read (`pauseRequested`). So the bar went away while a pause was being saved, and stayed away after one that failed. Breaks PF02-R14, a repeat | AC1-A's session, which asked and left the rule as it was |
| AM17-14 | 25 Dec 2026 | completeness | AC1-A's prompt lists the tests that read source files, without `display-rule.test.ts`, which edits the chat screen's import line. It was in the manager's own notes of the sweep. Breaks PF02-R25, a repeat | AC1-A's session |
| AM17-15 | 25 Dec 2026 | process | The TypeSafe reading in a prompt's header names a mode of Claude Code, and the word alone switched it on, against the reading itself, which had it off. Eight agents ran one review. No rule covered it | AC1-A's session |
| AM17-16 | 25 Dec 2026 | accuracy | AC1-A's prompt gives a reason for a rule on fonts: Android "looks for another file" when a weight stands beside a bundled face. For a face that is loaded as the app runs, it applies the weight to that face. The manager wrote it from memory of the documentation, and a comment in the code repeats it. The rule itself is right. Breaks PF02-R14, a repeat | AC1-A's exact-head review, finding 3 |
| AM17-17 | 25 Dec 2026 | accuracy | A carried entry says of a pause that failed that it "was not saved but still holds", and asks the real profile to say so. That is the sample store's way. On the server a pause that failed hides nobody, so the entry asked for a false sentence that would hurt a member. The manager had not read the server's `set_visibility`. Breaks PF02-R14, a repeat | Dev Manager 10 (DM-127, BN1) |
| AM17-18 | 25 Dec 2026 | completeness | Five points of AC1-A were carried to the wrong item: three to AC2 and two to AC3, against PF01 §8, where the first tab's screens are AC3's and the profile is AC2's. And one was carried nowhere: when the buttons that repeat a tab go, a member with no bar needs another way to those screens. Breaks PF02-R30, a repeat | Dev Manager 10 (DM-127, BN2) |
| AM17-19 | 25 Dec 2026 | completeness | A row put into AC1-B's table has `rendered/look.spec.ts` look for split words. The manager had not tried it. It fails on the case's first screen, on a file that AC1-B may not change, and would have stopped that session. Breaks PF02-R25, a repeat | Dev Manager 10 (DM-127, BN3) |
| AM17-20 | 25 Dec 2026 | accuracy | Twice, the time of a branch listing was written into Notion ahead of the clock: 17:00 for 16:31, and 18:00 for 17:55 (UTC). Breaks PF02-R01, a repeat | App Manager 17, in each sync's read-back |
| AM17-21 | 25 Dec 2026 | accuracy | AC1-A's verification passed its check 4, "no label is cut with text at 200%", on a case that enlarges every element but the titles. The manager had read the case, and not what its selector leaves out. Breaks PF02-R54 | AC1-B's session |
| AM17-22 | 25 Dec 2026 | accuracy | AC1's brief, check 6: "A stop at any point leaves the sign-out to be finished, and opens no private screen." A stop between the press and the end of the mark's one write does neither, and nothing can change that. D9 itself claims less. Breaks PF02-R51 | AC1-B's session, by its table of stops |
| AM17-23 | 25 Dec 2026 | accuracy | Since SV3-P, the discovery suite's `SECRET_KEY` keys the order of recommendations. The carried entry named the workflow's comment that says otherwise, and not the CI policy, which said the same (App Manager 16's batch). Breaks PF02-R03, a repeat | AC1-B's session |
| AM17-24 | 26 Dec 2026 | accuracy | C1's verification says that no random run broke a rule, one of them being that two entries never both say open "unless a mark was refused or an entry could not be read". That exception excused the fault that the review then found, and two more like it. Breaks PF02-R54 | AC1-B's exact-head review, finding 1; the manager's probes after it |
| AM17-25 | 25 Dec 2026 | accuracy | AC1-B's review prompt counts "three earlier tests" outside the folders that it names. There are two. The diff command beside it is right, and nothing followed. Seen after the push, and given as written. Breaks PF02-R53, a repeat | App Manager 17, reading the filled prompt |
| AM17-26 | 25 Dec 2026 | completeness | AC1-B's prompt calls the composed job's scan "the pattern" for the new job, and does not name the tests that hold that pattern in every other suite's job. So nothing held the new job's order of file, scans and show. Breaks PF02-R25, a repeat | AC1-B's exact-head review, finding 2 |
| AM17-27 | 26 Dec 2026 | accuracy | Nathan asked for a TypeSafe score with DM-128's relay message. The manager wrote that one request into the register, the workflow, PF02 and the start prompt as a standing rule for every relay message, and logged its absence as a mistake. He withdrew the request minutes later: a relay message needs no reading. Breaks PF02-R50, a repeat | Nathan's next message; App Manager 17 |
| AM17-28 | 26 Dec 2026 | accuracy | The entry on AM17-24 says that C2 "closes the order on every path", and DM-128 rests the change that was tried on 8,800 random runs. In that test each step waits for the one before, which nobody wrote down. Three more paths stay open, and one line of the change gives the last free name to the wrong session. Breaks PF02-R54, a repeat | Dev Manager 10 (DM-128, BO1 and BO2) |
| AM17-29 | 26 Dec 2026 | accuracy | The consultation and the trial's file give `src/account` 102 tests. It has 101. Breaks PF02-R53, a repeat | Dev Manager 10 (DM-128, section 4) |
| AM18-01 | 26 Dec 2026 | accuracy | C2's verification says that a session with a name waits for the store "in the same way" as one without, whose sign-out now waits for a load. It is the same kind of wait, and not the same amount: one write, against up to four reads and a write. It also left out what follows if the app closes meanwhile. Breaks PF02-R51, a repeat | C2's delta review |
| AM18-02 | 26 Dec 2026 | execution | A check of each run's gate looked in its log for "Application checks passed". The log also echoes the script that holds those words, so the check printed them for `main`'s run on `cdfd64d`, which failed. Breaks PF02-R16, a repeat | App Manager 18, by the run's own conclusion, read in the same command |
| AM18-03 | 26 Dec 2026 | accuracy | AC1-B C3's prompt changed what a job shows and did not name the two sentences that say it: the workflow's own comment, outside the scripts that the session could change, and one of the CI policy. Breaks PF02-R25, a repeat | C3's session, the comment; App Manager 18, the policy, at the verification |
| AM18-04 | 26 Dec 2026 | process | DM-129's text asked for the Dev Manager's read to stand as AC1-B C3's independent review. The charter says that a Dev Manager's approval is not an exact-head review, and the last repair of a failure by chance had a review session. Breaks PF02-R31, a repeat | App Manager 18, on reading the charter for the relay message, after the push and before anything went to Nathan |
| AM18-05 | 26 Dec 2026 | accuracy | Three sentences on AC1-B C3 said more than was shown: ten passing repeats were taken as evidence that a failure seen once in 67 is gone, in a session's record that the manager passed and in DM-129; "the app is not at fault", an inference, was written as a fact; and the CI policy's new sentence, "each failed case", was looser than the line it describes. Breaks PF02-R51, a repeat | C3's delta review |
| AM18-06 | 26 Dec 2026 | follow-through | AM18-05's correction was made in the record and in DM-129, and its entry named the brief too, where the claim still stood twice; the manager's own search had printed both lines. Implementation Control had it as well. The CI policy's corrected sentence was still not exact. And the Dev Manager page had named App Manager 17 as the manager since OD-109. Breaks PF02-R02 and R11, repeats | Dev Manager 10, DM-129 |
| AM18-07 | 26 Dec 2026 | accuracy | AC2's brief, revision 1, said what the server does in five places without reading the code to its end: `policy_unresolved` mended by reading the catalog again, `stale_version` only after somebody's change, four answers left out, a birth form closed for good while the details could still be saved, and "nobody is worse off" for being asked late whom they want to see. The last two would have left a member stuck, or shown to people they did not want. Breaks PF02-R14, a repeat | Dev Manager 10 (DM-130, BQ2 to BQ4) |
| AM18-08 | 26 Dec 2026 | completeness | SV2-S's brief, revision 1, changed the card's type so that a profile can show without words, and did not name the same rule in `OwnProfile`, the member's own read: the manager had printed that definition with its end cut off. As written, the end of sign-up would have been an error for everybody. Its list of earlier tests, made by reading, left out the discovery suite's cases and six files of offline tests, and its check 3 said other than its D2. Breaks PF02-R14, a repeat | Dev Manager 10 (DM-131, BR1, BR3 and BR4) |
| AM18-09 | 26 Dec 2026 | completeness | The same brief named no carried entry that falls due with the files it changes, and said "nothing new". Nine do, or may, and two of them are failures by chance that a run can meet. The rule's own search, by each owned file's name, was not run. Breaks PF02-R30, a repeat | Dev Manager 10 (DM-131, BR2) |
| AM18-10 | 26 Dec 2026 | process | The brand's first request told that session not to merge its pull request, and did not say who does. So its report asked Nathan to merge it. He should never be left a step on GitHub. Breaks PF02-R45, a repeat | App Manager 18, on reading the report; the pull request was merged by then |
| AM18-11 | 26 Dec 2026 | execution | A stray `rm -f /dev/null` at the end of a check deleted the container's null device, and the next redirect made a plain file in its place. It was seen in the same command's output and put back with `mknod` within a minute. Nothing of the repository was touched | App Manager 18, by the command's own last line |
| AM18-12 | 26 Dec 2026 | accuracy | DM-132, as first pushed (`89d1137`), gave a rule as words that Nathan approved: "What a member chose is never overwritten". They are the Dev Manager's own, in PF01 1.25 and the carried-items file. He approved the four recommendations, and this is none of them. The question to the Dev Manager rested on it. Breaks PF02-R59, a repeat | App Manager 18, on checking the words against the note of what he approved, before the message went to Nathan |
| AM18-13 | 26 Dec 2026 | process | Asked Nathan whether it may close pull request 76, a stray one whose commits the manager branch already had. Closing it is housekeeping on GitHub, which is the manager's (OD-58), and it can be undone. Breaks PF02-R45's purpose, a repeat | Nathan (OD-117) |
| AM18-14 | 26 Dec 2026 | accuracy | Wrote 16:57 UTC in Notion as the time the branches were listed, before the clock was read. It said 16:56. Breaks PF02-R01, a repeat | App Manager 18, by the clock in the same step's output; corrected at once |
| AM18-15 | 26 Dec 2026 | accuracy | A standing line of Implementation Control still said that the register's copy holds OD-01 to OD-110, after the syncs that added OD-111 to OD-116. Their read-backs did not search for the old last direction. Breaks PF02-R11, a repeat | App Manager 18, on searching for "OD-01 to" for OD-117's sync; corrected in it |
| AM18-16 | 26 Dec 2026 | completeness | DM-132 recommended the weaker of two ways, and said that a page could hardly explain the other. A page that Nathan had approved that day already explains it. The manager noted that drawing's findings in the same batch, and did not search its words for the question. Breaks PF02-R59, a repeat | Dev Manager 10, DM-132 (BS1) |
| AM18-17 | 26 Dec 2026 | process | Logged AM18-10 and AM18-13, which reached Nathan, without the section that this log asks for. Breaks PF02-R69, a repeat | Dev Manager 10, DM-132 (BS5) |
| AM18-18 | 26 Dec 2026 | follow-through | The review log's row for Dev Manager 10 still gave BQ as the next label after DM-130, DM-131 and DM-132 were recorded, each in its own row. Breaks PF02-R02, a repeat | App Manager 18, on finding the same old line in Notion and searching the repository for it |
| AM18-19 | 26 Dec 2026 | follow-through | Implementation Control's "Phase" and "Next items" bullets still said that SV2-S's prompt was with Nathan, through five syncs in which SV2-S was built, corrected and sent to review. The read-backs searched for commits, ranges and labels, and not for the item's old state, which PF02-R11 names. Breaks PF02-R11, a repeat | App Manager 18, on reading both bullets for M10's sync |
| AM18-20 | 26 Dec 2026 | completeness | SV2-S's brief gave a new setting the power to say what an answer is, and no rule that a new version keeps what the old one said. The brief itself names the lists' rule of that kind. So a publication could let two people with different main answers match. Breaks PF02-R14, a repeat | SV2-S's exact-head review, B1 |
| AM18-21 | 26 Dec 2026 | accuracy | SV2-S's prompt gave a member's cleared priorities back at their first answer, marked "(this prompt)", on the day that the Dev Manager had approved the brief because "clearing is the member's own word". Breaks PF02-R59, a repeat | SV2-S's exact-head review, S2 |
| AM18-22 | 26 Dec 2026 | accuracy | The manager's verification of SV2-S let two claims stand unchecked and did not say so: a line of the record on other people's open pages, and a case that says "each event" and reads one row's. Breaks PF02-R54, a repeat | SV2-S's exact-head review, S3 and S4 |
| AM18-23 | 26 Dec 2026 | accuracy | SV2-S's record, DM-133's text and M11's entry said that a request's wait for a lock ends after 5 seconds. It ends after 4: 5 is the worker's. The review had named no figure, and the manager wrote one without reading `connections.py`. Breaks PF02-R53, a repeat | App Manager 18, on reading the ten runs' report, whose longest waits stop at 4.0 |
| AM18-24 | 26 Dec 2026 | accuracy | The text sent to the scorer for C2's delta review said nine files of tests and cases. There are ten: the count was made after the text was sent. Breaks PF02-R53, a repeat | App Manager 18, on counting them for the prompt |
| AM18-25 | 26 Dec 2026 | completeness | DM-134 proposed four more measuring runs and a rule to judge them, and had tried neither. By chance alone the rule is met about every second time, and it asks for a quarter more time where SV2-S adds at most 4 statements to 26. Beside PF02-R56, whose rule says nothing of this | Dev Manager 10, DM-134 (BU2) |
| AM18-26 | 27 Dec 2026 | accuracy | The manager's verification of SV2-S C2 said that no sentence of it says more than the code. Three do: the proof's README ("in each place"), a case's docstring ("answers, sets and priorities") and two comments on the four refused changes. Breaks PF02-R54, a repeat | C2's delta review, N2, N4 and N5 |
| AM18-27 | 27 Dec 2026 | accuracy | The text sent to the scorer for M10 says about 80 files. By the owned paths they are about 60, counted after the text was sent. The same as AM18-24, a day later, with its prevention written down. Breaks PF02-R53, a repeat | App Manager 18, on counting them for the prompt |
| AM18-28 | 27 Dec 2026 | accuracy | The manager's verification of M10 said that `requires-python` in the proofs is read by nothing; uv reads it. It also let two lines of the session's record stand, on `uvx` and on where the stricter certificate checks first matter. Breaks PF02-R54, a repeat | M10's exact-head review, N3, N4 and N6 |
| AM18-29 | 27 Dec 2026 | completeness | M10's brief held the new version against Django's stated support alone. Gunicorn, the package that serves, declares no 3.14, and neither the brief, the prompt nor the verification says so. Breaks PF02-R14, a repeat | M10's exact-head review, N1 |
| AM18-30 | 27 Dec 2026 | accuracy | AC2's brief, revision 3, and before it the carried-items file, said that a new consent text hides nobody until the member's next save. Discovery reads the consent itself, and hides the member at once. The manager had read the writer and not the other reader. Breaks PF02-R14, a repeat | Dev Manager 10, DM-135 (BV6) |
| AM18-31 | 27 Dec 2026 | completeness | The same brief had two rules for where the app opens, and one state meets both: a member whose only photo was refused. It did not say when sign-up is over. And it took the one page with a sign-out away without a way out in sign-up. Breaks PF02-R14, a repeat | Dev Manager 10, DM-135 (BV7) |
| AM18-32 | 27 Dec 2026 | accuracy | The text sent to the scorer for AC2-A's prompt says that a table has ten kinds of answer. It has nine rows, counted after the text was sent. The third time in two days, after AM18-24 and AM18-27. Breaks PF02-R53, a repeat | App Manager 18, on counting it a minute later |
| AM18-33 | 27 Dec 2026 | accuracy | The manager's verification of AC2-A said that the change does what the brief asks, but for one thing. The exact-head review found three blocking faults and more. The verification also let a sentence of the session's stand that says more than the code does. Breaks PF02-R54, a repeat | AC2-A's exact-head review |
| AM18-34 | 27 Dec 2026 | notion | M10's row in the Work Register went on saying that Nathan has yet to paste the setup script, after he had. The syncs since then read Implementation Control and AC2's row, and not the row of the item that had changed. In the same way the handoff kept `claude/dev-manager` at the commit before DM-136's answer. Breaks PF02-R11, a repeat | Dev Manager 10, DM-136 (section 9); the handoff's line by App Manager 18 |
| AM18-35 | 27 Dec 2026 | accuracy | The prompt for C1's exact-head review said that the manager had probed each of the thirteen kinds of command. It was twelve, as the record of the same commit says. And it summed up the first review's verdicts on the threats from memory: two were left out. Breaks PF02-R53, a repeat | App Manager 18, on reading the filled prompt before giving it |
| AM18-36 | 27 Dec 2026 | accuracy | C2 made the change limits a condition for sending a birth date. The manager tried that change on a copy, put it in C2's prompt, and passed its consequence on as a known limit, without saying that it also holds back a date under 18, which the server is built never to do (SV2-L's D1; DM-120). Breaks PF02-R25, a repeat of AM17-02 | C2's delta review, N3 |
| AM18-37 | 27 Dec 2026 | follow-through | AC2-A was closed, and the opening status line of AC2's brief went on saying that it is in review. The batch changed the brief's last section, the handoff, the review log and Notion, and did not read that line. Breaks PF02-R02, a repeat | App Manager 18, on reading the brief whole for AC2-B's prompt |
| AM18-38 | 28 Dec 2026 | accuracy | The manager's verification of AC2-B said that each page is as the drawings have it. The walk used the stand-in, whose consent text is two words long. With the server's own text "Skip this page" is out of view, where the brand's standard has it always in view. Breaks PF02-R54, a repeat | AC2-B's exact-head review, F10 |
| AM18-39 | 28 Dec 2026 | accuracy | The prompt for AC2-B's exact-head review lists what is known already, and left out that the scan does not look for what a member picks from a list. The CI policy states it, and DM-136 approved that. The review spent a finding on it. Breaks PF02-R30, a repeat | The manager, on reading F12 |
| AM18-40 | 28 Dec 2026 | accuracy | The prompt of AC2-B's correction C1 gave D5's first rule in words of its own, and left out "since the page showed it". C1 then compares from the press on, and a newer choice that the app has already read is still written over. Breaks PF02-R59, a repeat | C1's session, as an open question; the manager, on comparing the prompt with D5 |
| AM18-41 | 28 Dec 2026 | accuracy | The prompt of AC2-B's correction C2 says that two browser cases "can fail by chance on a browser that is not the pinned one". C1's record had only seen them fail there. The cause was not looked for, though OD-21 asks for that, and CI's pinned browser then met one of them in C2's run of record. Breaks PF02-R54, a repeat | C2's session, by its failed run |
| AM18-42 | 28 Dec 2026 | accuracy | Revision 1 of C3's prompt, and the record beside it, said that each of six rules had been left out against every test of the folder. Two had been run against ten test files, and the sixth was C2's own finding, which the manager had not tried. Breaks PF02-R53, a repeat | The manager, on reading the filled prompt whole |
| AM18-43 | 28 Dec 2026 | accuracy | The verification of AC2-B's C2 says that the session's first decision stands inside DM-140's words. It took away a stop that C1 had, and the case for which that stop stood was not tried: after a lost save, a choice that another phone put back is written over without a word. Breaks PF02-R54, a repeat | The exact-head review of the corrections |
| AM18-44 | 28 Dec 2026 | completeness | The verification of AC2-B's C1 did not try a threat that the item's review plan names against a step that C1 puts before a save. The review found it, and it blocks the merge. Breaks PF02-R54, a repeat | The same review |
| AM18-45 | 28 Dec 2026 | completeness | Three of the forms that DM-141 proposed were tried by the cases that they mend, and not by what they displace: two bring a fault back, and one has a page say something false. Breaks PF02-R54, a repeat. Recorded by App Manager 19 | Dev Manager 10 (DM-141, CB2, CB3 and CB5) |
| AM18-46 | 27 Dec 2026 | follow-through | The Dev Manager's row in the review log kept BW as its next label through six consultations, DM-136 to DM-141. It is AM18-18 once more. Breaks PF02-R02, a repeat. Recorded by App Manager 19. No effect: each relay message and the handoff named the right label | App Manager 19, while recording DM-141 |
| AM19-01 | 28 Dec 2026 | accuracy | The text for the reading of C4's prompt says about 25 test cases and one earlier review. The prompt names 33, and there were two reviews. Breaks PF02-R53, a repeat | The manager, on reading the text beside the prompt |
| AM19-02 | 28 Dec 2026 | accuracy | The trial's form of C4's Part 5, which keeps a page with an error open, kept it by the mark of a way back. A finished member who meets a new consent text and presses once without the tick is then led through seven more pages. The form was tried against first sign-ups alone. Breaks PF02-R54, a repeat | The first of C4's two sessions, by an independent read inside it |
| AM19-03 | 28 Dec 2026 | accuracy | C4's prompt was run in two sessions, 38 minutes apart. Its start gate asks whether C4 is merged, and not whether another session has it, so the second one passed. Breaks PF02-R22, which gains the case | The manager, on an unknown branch among the remote ones |
| AM19-04 | 28 Dec 2026 | accuracy | A line of progress to Nathan gave the walks of a trial as 6,600 with 118,000 presses, before they were counted. They were 5,700 and 114,031. Breaks PF02-R53, a repeat | The manager, with the count a minute later |
| AM19-05 | 28 Dec 2026 | process | DM-142's relay message asked the Dev Manager to merge the manager branch into `claude/dev-manager`. The charter has it the other way: that branch only adds report files, and the manager merges it. Breaks PF02-R31, a repeat | The Dev Manager, who did not do it (DM-142) |
| AM19-06 | 28 Dec 2026 | accuracy | DM-142 says that all of its rows come out right on the manager's trial. Row e rested on a case of build 2's in which another phone's save leaves step 4 open. The server ends the step there, so the person was still led past their choice. And nobody who had gone back had tried the trial. Breaks PF02-R54, a repeat | The Dev Manager, in DM-142 (CC3, CC4) |
| AM19-07 | 28 Dec 2026 | execution | `c069b79` was pushed with the handoff at 5,007 bytes. The count was printed by the same command that committed, so nothing stopped on it. Breaks PF02-R07, a repeat. No effect: the next commit, minutes later, cut it | The manager, on reading the output |
| AM19-08 | 28 Dec 2026 | accuracy | C5's prompt gives AC2-C "where somebody is led who had gone back when a new consent text came, **and had typed nothing**". The last four words are the manager's: DM-142 (CC5) has everybody who had gone back. So whoever had typed something without a press belonged to nobody, and is still led past it. Breaks PF02-R26, a repeat | C5's session, which reported the gap; the manager found where it came from |
| AM19-09 | 29 Dec 2026 | accuracy | The verification of C5 passed over two of its faults: where another phone has given the very same birth details, the save stops, and the open sheet names a cost that there is not. Each new stop was tried with other details alone. Breaks PF02-R54, a repeat | The Dev Manager, in DM-143 (CD2), by every order of a few events |
| AM19-10 | 29 Dec 2026 | accuracy | DM-143 proposed a sentence for the charter as new, and said that without it each repeat of a rule needs one more consultation before pull request 80 merges. PF02-R69 has had that rule since DM-112. Breaks PF02-R51, a repeat | The Dev Manager, in DM-143 (CD6) |
| AM19-11 | 29 Dec 2026 | accuracy | The trial of C6's four forms passed over what one of them takes away. Where another phone changes the birth date and gives the same time and place again, C5 keeps the open sheet, and the save then says the new date. The form closes the sheet without a word. The trial tried the very same details on one date alone. Breaks PF02-R54, a repeat | C6's session, which kept C5's behaviour and reported it |
| AM19-12 | 29 Dec 2026 | accuracy | C5's prompt had step 5 say "Check all three, then save again" for newer birth details, also where the other phone has used the correction and the form is closed. The verifications of C5 and of C6 met that line on the closed form, and a wrong date beside Glow's details, and called both right. Breaks PF02-R54, a repeat | The review of C4 to C6 (its F2); the wrong date by the manager, on trying F2 |
| AM19-13 | 29 Dec 2026 | accuracy | C7's prompt had step 5 say "That did not save, because you have used your correction" wherever its form is closed by the end of a press. Glow can have taken that save, and the other phone replaced it since. D5's table says that no line may claim that what was typed is not saved. The trial and the verification looked at whether the line asks for something, and not at whether it is so. C7's review prompt also said that an old date beside `missing` details needs more than one correction, which is not so. Breaks PF02-R54, a repeat | The delta review of C7 (its F1, and the fifth known point) |
| AM19-14 | 29 Dec 2026 | accuracy | C8's prompt gave step 5 the line "You have used your correction, so these stay as they are", and said that it is true wherever its rule holds. The line stands until the person acts, and the form can open again before that: then the text beside it says that the time and the place can still be changed. The trial tried each line at the end of a press, and not after what the app reads later. Breaks PF02-R54, a repeat, on the same day as AM19-13 | The manager, in the verification of C8, by trying what its session had reported from reading the code |
| AM19-15 | 29 Dec 2026 | accuracy | C8's prompt and its trial say that the walks met "did not save" wrongly in 5 of 1,680 on C7, and an old date once (162213). Two of the five were false alarms of the manager's own measure, which left out the date, and at 162213 the time was old and not the date. No trail of the six was read. Breaks PF02-R54, a repeat | C8's session, which could not find them again; the manager, on reading the trails |
| AM19-16 | 29 Dec 2026 | completeness | C9's prompt keeps case 6 as on C8, a press during which the date cannot be read at all, and does not say that its line can stand on an open form as well. Its trial says that this fault came in none of 51,149 presses, and not that in each of them at most one answer failed, so that this state was never tried. Breaks PF02-R54, a repeat: a test that finds nothing also says what it does not show | C9's session, by a probe of its own |
| AM19-17 | 29 Dec 2026 | accuracy | The verification of C9 carried case 6 for the reason, among others, that no details come back without a chart on the real server yet. The form is open for `missing` details as well, which the real server gives, and the same line can stand there. The review's prompt also said that the next press on "Change the date" is refused and says why, which is so for a valid date alone. Each was tried in one form. Breaks PF02-R54, a repeat. No effect: the review carries both all the same | The delta review of C8 and C9 (its N1 and N2) |
| AM19-18 | 29 Dec 2026 | accuracy | The sync that closed AC2-B gave the time of the branch listing on Implementation Control as 20:27 UTC, with no clock read before it. It was 20:26. Breaks PF02-R01, a repeat | The manager, on the next reading of the clock; put right in the next write |
| AM19-19 | 29 Dec 2026 | execution | The same sync wrote new "PR metrics" into the row of the review of C8 and C9 in the uses table, without reading what stood there, so the size of the reviewed change was lost. Breaks PF02-R09, a repeat | The manager, on reading the rows beside it. The old text was put back from the session's transcript, and Git gives the same figures |
| AM20-01 | 29 Dec 2026 | completeness | AC2-C's prompt lists eight earlier tests that move by Part 3's rule, where the member's own page opens. The manager had tried that rule in a narrower form than the prompt's own sentence, which left out whoever's first photo never arrived. With the sentence as it is written, one test more moves (`press.test.ts`, "a first photo that did not finish …"). Breaks PF02-R25, a repeat | The manager, in verifying AC2-C: the session had met that test, kept it, and built an exception to D3 for it, which it named. The Dev Manager settles which of the two holds (M5 of the verification) |
| AM20-02 | 30 Dec 2026 | completeness | The verification of AC2-C lists what it did not try, and leaves out a reading that ends between a press and its save on the new pages. Its own sweeps had each answer lost, refused or unread, and another person at each request, and no change of another phone's. Three of the review's five blocking findings come by such a moment. Breaks PF02-R54, a repeat: a check that finds nothing also says what it does not show | The exact-head review of AC2-C (F1, F2, F3) |
| AM20-03 | 30 Dec 2026 | accuracy | Told Nathan, the Dev Manager and AC2-C's record that one case of the review's F1, the age range, is on `main` too, at step 4 of sign-up. The manager's trial had called the press by itself, before the page had read the ages; the page's own button reads them first, and sends nothing. The record also gave run 52651299686 as fourteen of fourteen jobs, where two ran and twelve were skipped. Breaks PF02-R54, which gains a sentence, and PF02-R57, a repeat | The Dev Manager (DM-144, CE2) |
| AM20-04 | 30 Dec 2026 | accuracy | C1's prompt gives the false alarm at seed 320000295 of the walks a cause that it does not have ("something that was typed as the app held it, which another phone changed afterwards"), and C1's trial says that the trail explains it. The manager had read the end of that trail and not the whole. The private page had lost its reason, and got it back while a later page stood open. Breaks PF02-R51, a repeat: a source's own words | AC2-C C1's session |
| AM20-05 | 30 Dec 2026 | completeness | C1's prompt lists the earlier tests that move, and leaves out three that follow from the longer list of the scan and from the further states that the same prompt asks for: `journey/scan.test.ts`, the browser's last case and its layout case. The trial had run the unit tests, and not the journey's own. Breaks PF02-R25, a repeat | AC2-C C1's session, which changed each as the prompt allows and named it |
| AM20-06 | 30 Dec 2026 | completeness | DM-145 proposed a form for the bar under a page, and did not say what it takes away: at 200% text it hides what Glow holds now, which today is in view at 390 and at 430 points. Its words for D12 said "always", where two states are not so. Breaks PF02-R54 and PF02-R51, repeats | The Dev Manager (DM-145, CF4 and CF6) |
| AM20-07 | 30 Dec 2026 | accuracy | C2's prompt says "At 100% nothing moves", as a thing that has to come. DM-145 had found that in the cases that it tried, and did not claim more. The longest line at 320 by 568 is higher than three quarters of the page at 100% too, so the prompt asked for two things that cannot both be. Breaks PF02-R51, a repeat: a source's qualifiers in its own words | AC2-C C2's session |
| AM20-08 | 30 Dec 2026 | completeness | Told Nathan and the Dev Manager that C1 had closed every fault it was for. CE4's fault, an answer that shows where the page says that it does not, still stood on two pages: step 3 and the two private questions. The manager's sweeps went over the member's own pages alone. Its comparison of steps 1 to 6 before and after C1 had the fault in its rows, in both versions, and the manager had read only what differed. Breaks PF02-R54, which gains two sentences (DM-146) | The exact-head review of C1 and C2 (R1) |
| AM20-09 | 30 Dec 2026 | accuracy | Wrote in DM-147 and in the review log that a refusal after an earlier loss was silent in 30 of 30 on `6402ee27`. Of those, 18 were a pause or a resume, which the member's own page does not offer at that moment: the trial had called the presses without looking for their buttons. C3's prompt asked its session for the same cases, "where the page offers the button", so they could not have failed. Breaks PF02-R54; the prevention of AM20-03 again | Dev Manager 11 (DM-147, CH4) |
| AM20-10 | 30 Dec 2026 | accuracy | C3's prompt says that the walks' `early` counts "only a command that changed something", and that the manager had built Part 1 "in this prompt's own words". On its copy it had narrowed one of `early`'s three places alone. By the prompt's words the walks would no longer have found a private answer that is sent without its consent, since Glow refuses each. Breaks PF02-R25 and R51 | AC2-C C3's session, which kept the measure whole |
| AM20-11 | 30 Dec 2026 | accuracy | DM-148 said three things that were not so. That the Dev Manager's version of C3 lets the name go out where a switch has turned: the manager had not seen that version, and it stops there. That the untrue line also stands as the page is first read: that was read off the code, and nobody can meet it. That one line more above a page goes by something unread: there are two, and the manager had passed over step 4's in its own list. Breaks PF02-R51 and R54 | Dev Manager 11 (DM-148, CJ2, CJ4 and the relay message) |
| AM20-12 | 30 Dec 2026 | accuracy | Typed the time of the branch list in Notion ahead of the clock, twice in one evening: 19:40 at 19:28 UTC, and 21:45 at 21:39. Each was put right within the same sync. Breaks PF02-R01: the clock's line has to come before the write | The manager, by the clock's line right after each write |
| AM20-13 | 30 Dec 2026 | completeness | DM-148 proposed that a refused second withdrawal of the private consent is told after a reading, and had tried it with nobody else acting. It did not ask what another phone can have done between the two presses. Where that one agreed again, the sheet says "Nothing was removed.", which is untrue, after five refusals that it had answered truly before. Breaks PF02-R54, the change between two commands (DM-139) | AC2-C C4's session |
| AM20-14 | 30 Dec 2026 | completeness | DM-149 said that form A leaves no untrue line on the private consent's sheet, and that no other line there is untrue. Its sweep had two presses at the most, never had the app come back to the front in between, and did not count "Your answers are kept." as a claim. A third press, or a return to the app, brings the line back, and that other line is untrue too. Breaks PF02-R54 | Dev Manager 11 (DM-149, CK2) |
| AM20-15 | 30 Dec 2026 | execution | Committed and pushed the handoff at 5,001 bytes, one over its limit, since the command that counted it also made the commit. Put right in the next commit, before any message named one. Breaks PF02-R07 | The manager, by the count in the same output |
| AM20-16 | 31 Dec 2026 | accuracy | The "random orders" behind C5's prompt came from a generator that ran in a circle of some 10,500 draws, since its product outgrew what JavaScript holds exactly. A few hundred orders were counted as 7,566 and 7,734 presses, in the prompt and in AC2-C's record. Drawn anew, they show the same. PF02-R54 gains a sentence | The manager, from two seeds that gave the same counts, and a find that fixed orders met and random ones did not |
| AM20-17 | 31 Dec 2026 | completeness | C5's Part 2 took a form that the manager had tried in sign-up alone, with the private page open in its usual way, and with nothing else changed on the other phone. From the page that comes once, an answer that never arrived now goes with no word, where it was named before; and the untrue line stays where the other private answer has changed too. Breaks PF02-R54 | The manager, in C5's verification, before the review |
| AM20-18 | 31 Dec 2026 | completeness | DM-150 said that none of 30 fixed orders is wrong on the manager's copy. In two of them its own output had the line on `not_read`, "That did not load.", which shows no line. The manager saw the page's name, took it for a rare corner, and neither read that screen nor said so. Breaks PF02-R54 | Dev Manager 11 (DM-150, CL3) |
| AM20-19 | 31 Dec 2026 | completeness | The manager's sweep of the private page rang at an answer that stood typed just as the app held it, and that another phone had changed. The manager judged that no fault, had the sweep leave it out, and said so in neither C6's prompt nor AC2-C's record, which gave "none" in 75,867 presses. By the rule in the prompt it counts. Breaks PF02-R54 | AC2-C C6's session, by a sweep of its own |
| AM20-20 | 31 Dec 2026 | completeness | The manager's sweeps of C3 to C6 held each line as its press ended, and never what stood there after the app had read something later. AC2-C's record said "no line untrue" with no such limit. 44 lines can stand untrue. Breaks PF02-R54 | The review of C3 to C6 (F1, F2) |
| AM20-21 | 31 Dec 2026 | completeness | DM-151 and C7's prompt said that the manager had gone through every line that a press can leave, and gave a table of 44. Five more stand untrue at steps 5 and 6, and six kinds stood in neither of the prompt's lists. One of the 44 was called a line on no screen that outlasts the rule; the manager's trial had pressed before the page had read. Breaks PF02-R54 | Dev Manager 11 (DM-151, CM5), and the manager |
| AM20-22 | 31 Dec 2026 | completeness | The manager's rule for lines that no longer hold, as proposed in DM-151, also took away what a person still needs: that a change did not save, at step 5; what is wrong with a name that is too long; and it left a right field marked as wrong. The trial looked for what stands untrue, and not for what the rule takes away. Breaks PF02-R54 | Dev Manager 11 (DM-151, CM2 to CM4) |
| AM20-23 | 31 Dec 2026 | completeness | C7's prompt listed what a page is held by, and left out what the person is looking for, at step 4 and on three pages of whom they see. A set by what people look for that is just their own answers stands in no save's way, so the line that says it does stayed untrue once their own answer came to be the same. The manager's trial form and its sweep had the same gap. Breaks PF02-R54 | AC2-C C7's session |
| AM20-24 | 31 Dec 2026 | accuracy | AC2-C's record, and the message to Nathan with it, said that the sweep over standing lines had found nothing on C7's head but a false alarm of its own. It was a fault: "Your consent is not given yet." still stood once the app had read that the consent is given. The alarm had come on the manager's trial form before, for the moment of the press alone. The manager set it aside there, and C7's prompt gave "none" for that sweep and did not name it. Breaks PF02-R54 | The delta review of C7 (M1), and the manager on reading that trail again |
| AM20-25 | 31 Dec 2026 | follow-through | The review log says of C7's Part 4, which went in with no consultation, that the next consultation names it. DM-152 was that consultation, and did not. The promise stood in the review log alone, and not in the handoff's next actions. Breaks PF02-R62 | Dev Manager 11 (DM-152, CN4) |
| AM20-26 | 31 Dec 2026 | follow-through | Pull request 81's text said that its governing Markdown holds PF02's places of AM20-01 to AM20-15, when nine more had come since. Each batch changed the checklist below and not the summary above it. Breaks PF02-R02 | Dev Manager 11 (DM-152, CN5) |
| AM20-27 | 31 Dec 2026 | completeness | M12's brief and prompt gave a table of every package that moves, and said that no other may. The manager's own trial had shown one more change, proxy-from-env leaving the chat proof's lock with the new axios, and the table left it out. So the prompt's first part ran into its own stop. Breaks PF02-R25 | M12's session, which stopped as told |
| AM20-28 | 31 Dec 2026 | process | M12's prompt named one environment, and had any name of the shared ones stop the session. The workflow has a prompt of this kind name both, with the terms for Nathan's Codex environment; AC2-C's prompt did. The session stopped at its first check until he pointed it to the clean shell. Breaks PF02-R20 | M12's session |
| AM20-29 | 31 Dec 2026 | completeness | The part of M12's prompt that stands in Nathan's message alone asked for a test that fails on the old packages, and did not say what its request has to hold. The manager had passed on the Dev Manager's measurement and had not tried the test in the prompt's own words. The session's test, true to those words, passed on both. Breaks PF02-R25 | M12's session, which stopped as told |
| AM20-30 | 31 Dec 2026 | completeness | M12's regression evidence for the advisory that reaches Glow's code was required in its "fails-on-old" form, which obliges a session to install the vulnerable versions and reproduce the fault against the app's routes. The session declined, after the point was relayed three times. The manager runs the committed test on the old versions instead (DM-154). Breaks PF02-R27 | M12's session |
| AM20-31 | 31 Dec 2026 | accuracy | The handover said that Part 1 of M12 was not pushed, and listed seven remote branches, in the handoff, M12's brief and Notion. `claude/m12` had stood on the remote at `229d4b4` for about 13 minutes by the handover commit, and its Foundation run had passed. Breaks PF02-R05 | App Manager 21, at its start, by listing the remote |
| AM20-32 | 31 Dec 2026 | completeness | M12's prompt said that its sweep had read every test that reads the workflow. It had not named the database proof's test of the gate, which holds the gate's list of jobs, and M12 adds two. That test reads the workflow through a helper of another module, and does not name the file. Breaks PF02-R25 | M12's session, which stopped as told |
| AM20-33 | 31 Dec 2026 | process | M12's prompt let the session run in Nathan's Codex environment, and M12 changes the workflow. Nobody had asked whether that environment's sign-in may push a workflow file. DM-41 had named that risk on 8 November 2026. GitHub refused the push. Breaks PF02-R20 | M12's session |
| AM20-34 | 31 Dec 2026 | process | Two public files said more of a point that had to stay private until M12's merge than its private page allows: M12's brief and this log's entry AM20-30 named, at `ceb658e8`, the kind of request and that the fault is one of time; and the handoff linked the private page. Two places more have hinted at the point since `053a411c`. Breaks PF02-R17 | App Manager 21, at its start; recorded after the merge |
| AM21-01 | 31 Dec 2026 | accuracy | DM-154, and the message to Nathan with it, said that M12's session waited for the answer. It had gone on with Parts 2 to 5 by his word. The manager had taken its state from the handover, which it had just found wrong on the same session. Breaks PF02-R44 | M12's report, relayed by Nathan |
| AM21-02 | 1 Jan 2027 | accuracy | PR82's description called the four packages that stay on the security list "the app's build tools". Two of them, css-what and domutils, come with `react-native-svg`, a package of the app itself, as M12's brief says (D8). Breaks PF02-R51 | M12's exact-head review (F8) |
| AM21-03 | 1 Jan 2027 | accuracy | The manager put DM-153's words for the CI policy into the pull request without holding each against the code. Two say more than the code does: that every push is searched, and that the script alone runs every search. PF02-R17 gains a sentence | M12's exact-head review (F8) |
| AM21-04 | 1 Jan 2027 | accuracy | M12's review prompt names three kinds of private finding at its end, and its seventh focus speaks of "your two private kinds". A third kind had been added, and the older count left. Breaks PF02-R51 | The manager, after the prompt had been given |
| AM21-05 | 1 Jan 2027 | accuracy | M12's record and DM-155, at `bc8e1aa`, said that the manager's trial of the correction passes the scanner's four commands and its tests. The trial's last change had come after they ran, and with it one command and one test failed. DM-155 also named six of seven things, and gave 37 changes where there were 24. Breaks PF02-R57 | The manager, on reading both again before the message went to Nathan |
| AM21-06 | 1 Jan 2027 | accuracy | M12's record and DM-155 said that the scanner's four commands pass on the manager's trial, and recommended its form. It had been run on Python 3.14 alone. The scan job runs on the runner's 3.12, where the trial's `static` stops: Python's own parser cannot read 14 of the server's files there. Breaks PF02-R20 | DM-155's report (CQ1) |
| AM21-07 | 1 Jan 2027 | accuracy | DM-155 proposed a rule for addresses, and wrote an example of one into its own text. By that rule the example rings, so every run from the correction's first one on would have been red. The manager had not run the proposed rules over the commit that holds the proposal. Breaks PF02-R16 | DM-155's report (CQ2) |
| AM21-08 | 1 Jan 2027 | accuracy | M12's record and DM-155 said that `permissions: write-all` for a whole workflow does not ring at zizmor's default setting. That is so for a workflow of one job, the only kind that the manager had tried. With two jobs it rings. Breaks PF02-R54 | DM-155's report (CQ3) |
| AM21-09 | 1 Jan 2027 | accuracy | M12's brief (check 10) and C1's prompt said that each case of C1's rows 1 to 6 passes unseen at `51163450`. Three kinds of secret were seen there, two of them nearly always and one in half of the draws and more, and one of the files named did not exist there. The manager's own counts had shown it. Breaks PF02-R51 | C1's session, by its prompt's rule to see each case pass first |
| AM21-10 | 1 Jan 2027 | accuracy | C1's prompt told the session to print the text of each marked line, since "nothing of it is hidden" in a public repository. The brief's D7 says rule, file and line, and its check 4 that no secret is printed. Built so, a run prints a password that stands in the server's code. Breaks PF02-R59 | C1's session, as its open question |
| AM21-11 | 1 Jan 2027 | accuracy | In Notion, the "Next items" bullet of Implementation Control went on saying that M12's review was with Nathan through two syncs after it had come back. The manager's script showed that bullet at its first "is current", which belongs to an item long done. Breaks PF02-R11 | App Manager 21, reading the whole bullet at the next sync |
| AM21-12 | 1 Jan 2027 | accuracy | The manager verified C1, and wrote in M12's record and to Nathan that it holds. Of "in code", where the brief says that each kind of secret rings, it had tried one way of writing, `NAME = "…"`. A typed constant, which is Glow's own style, passes unseen, and so do more. Breaks PF02-R54 | C1's exact-head review (C1R-1) |
| AM21-13 | 1 Jan 2027 | accuracy | C1's prompt asked for 200 runs of the scanner's samples, "none may" miss, as the proof that chance cannot miss one, and the manager ran its own trial 300 times and wrote that none missed. Such a count does not show a miss rarer than about one in a hundred. One kind is missed in one run of 5,121: the prompt had it drawn as it comes, and Gitleaks's own rule for it has a line for randomness. Breaks PF02-R56 | DM-156's report (CR2) |
| AM21-14 | 1 Jan 2027 | accuracy | The manager told Nathan, and wrote into the text of pull request 82, that with C2 a secret is seen however it is written, up to 20 characters behind its name. The Dev Manager's sentence speaks of the kinds of secret that Glow has. A value with `/` in it, such as base64, still passes in some ways of writing. Breaks PF02-R51 | C2's session, which tried base64 |
| AM21-15 | 31 Dec 2026 | process | The manager reworded AM20-34's two files at `e2f7eaa6`, and left the private page's address in the handoff. Breaks PF02-R17 | DM-154's message; recorded after the merge |
| AM21-16 | 31 Dec 2026 | completeness | The manager wrote M12's regression test with a limit of 0.1 s, and tried it with both packages old and with both raised. It had not tried each alone: with djangorestframework's fix alone gone the test passed. So it did not hold the one fix that it is for. Breaks PF02-R16 | M12's exact-head review; recorded after the merge |
| AM21-17 | 1 Jan 2027 | completeness | AC3's brief, in its first revision, left out seven entries that wait for the next change to a file of AC3-A's. PF02-R30's check, a search by each owned file's name, finds them, and had not been run. The same brief gave most of D14, and a restricted member's way to their matches, to no session and to no check. Breaks PF02-R30; PF02-R26 gains a sentence | DM-157's report (CS6, CS14) |
| AM21-18 | 1 Jan 2027 | process | The brief's D3 sent made-up bands to the app with "no word on who made them". PF01 §5 and SV3-P's D6 say that such bands are marked as made up. The brief did not say that it turned a reviewed rule round. Breaks PF02-R14 | DM-157's report (CS1) |
| AM21-19 | 1 Jan 2027 | accuracy | Six sentences of the same brief were contradicted by the code or by another sentence of its own. So one said that "nobody sees a change" where a list changes what it says and whom it holds. Breaks PF02-R14 and R51 | DM-157's report (CS4, CS5, CS7 to CS9, CS13) |
| AM21-20 | 1 Jan 2027 | completeness | D16 of AC3's brief asks the brand "once" for nine points, and left out four: the lines that AC2-C's sessions wrote and left for the brand; that the drawings of November are approved only tentatively, and in one theme; what a card and a person's page lack; and the button at the end of sign-up, which leads elsewhere with AC3. Breaks PF02-R30, which gains a few words | App Manager 21, while writing the request |
| AM21-21 | 1 Jan 2027 | completeness | AC3's brief names four states of a connection view (D3), and asked the brand for no words for two of them (D16). And D8 does not say what a box of the sheet does that is emptied and ticked again, so nobody could tell how a kind that stands only in whom a member sees gets onto their profile. Breaks PF02-R26, whose check gains a sentence | The brand's session, while it drew |
| AM21-22 | 1 Jan 2027 | currency | The register's copy in Notion gained OD-127 on 31 December 2026, and its line "Matched to" went on naming OD-126 and its commit until 1 January. Breaks PF02-R11, whose check gains that line | App Manager 21, while it added OD-128 to OD-130 |
| AM21-23 | 1 Jan 2027 | accuracy | AC3-A's prompt asked for the carried entry F2 only if the reach of that test changes. The brief's table asks for it wherever the file changes, and the brief wins. The file changed for other tests, so the session had to choose, and asked. Breaks PF02-R30, whose check gains a sentence | AC3-A's session, in its report |
| AM21-24 | 1 Jan 2027 | accuracy | The handoff and the review log waited for a branch called `claude/ac3-a`, a name that AC3-A's prompt suggests and does not fix. The session's had another one. Breaks PF02-R42, a repeat of AM12-10, which gains a few words | App Manager 21, while it listed the branches |
| AM21-25 | 1 Jan 2027 | currency | In Notion, the "Main" bullet of Implementation Control went on saying "Open pull requests: none since PR63's merge on 21 December 2026" through PR64 to PR82. The comparison of standing lines asked that bullet for the commit of `main` alone. Breaks PF02-R11, whose check gains the open pull request | App Manager 21, while it wrote PR83 into that page |
| AM21-26 | 1 Jan 2027 | accuracy | PF01's words on unified alerts (1.28, P09) gave the way of M13 as settled, which Nathan has still to choose, and said that SENTINEL-1 looks at the daily run and the list once a day, which it does not do yet. Breaks PF02-R18, whose check gains a few words | DM-158's report (CT6) |
| AM21-27 | 1 Jan 2027 | completeness | DM-158 recommended a key in this repository for the app's alerts, and a form in which each day's alerts follow from two things alone. The manager had not gone through three days that will come: the repository goes private again, and the key stops working; Nathan closes an alert himself, and it comes back the next morning; a flaw stands in a tool that only builds, and he gets mail that never needs him. Breaks PF02-R46, which gains a sentence | DM-158's report (CT7, CT9) |
| AM21-28 | 1 Jan 2027 | accuracy | Two answers that the manager wrote for the next revision of AC3's brief, to mend AM21-21, did not fit their case. One took words that guess at a wrong reason. The other, after a change on another phone, had the sheet show one choice and save another. Breaks PF02-R26, whose check gains a few words | DM-158's report (CT16) |
| AM21-29 | 1 Jan 2027 | accuracy | The CI policy says that a "high or critical" advisory in what is served is mended before the next merge. M12's brief (D2) counts one without a rating as high, and the policy left it out. The words were the Dev Manager's (DM-153); the manager put them in without holding them against the brief. Breaks PF02-R17, a repeat of AM21-03, which gains a few words | DM-158's report (CT15) |
| AM21-30 | 1 Jan 2027 | accuracy | ADR 0005 said two things that the code does not: that distance holds each way, where it goes by the looking member alone; and that Explore is empty for whoever has 20 people or fewer, which holds only while Recommended's list is good. The second stood in AC3's brief too (D2), against its own D6. Breaks PF02-R51 | AC3-A's exact-head review (finding 2) |
| AM21-31 | 1 Jan 2027 | accuracy | The manager wrote into AC3-A's record that no earlier rule had become weaker. One check had: a helper asks a second route now, and the check after it reads that route's header. The manager had read the changed assertions and helpers, and not each earlier call of a changed helper. Breaks PF02-R54, whose check gains a few words | AC3-A's exact-head review (finding 4) |
| AM21-32 | 1 Jan 2027 | completeness | AC3's brief and AC3-A's prompt put the port's call after the page's transaction, and did not say that the page looks again after it. The history read does, for the same reason. So a person's card could leave after a block, for as long as the port takes. Breaks PF02-R14, which gains a sentence | AC3-A's exact-head review (finding 1) |
| AM21-33 | 1 Jan 2027 | process | DM-159 asked for one answer "on the private page alone". The Dev Manager's charter says that it does not edit Notion. Breaks PF02-R21, a repeat | App Manager 21, while it wrote the relay message, which says so |
| AM21-34 | 1 Jan 2027 | completeness | DM-159 recommended a second look "after the port has answered", and did not say where the photos stand. They are read in transactions of their own, each of which asks the hold port, so one wait would have stayed behind the look. The rule that names just this had gone into PF02 in the same batch (AM21-32). Breaks PF02-R14, whose new sentence gains its second half, in the Dev Manager's words | DM-159's report (CU1) |
| AM21-35 | 1 Jan 2027 | accuracy | AC3's brief (D6) had the app read a list again after a save of the member's own "that changes whom they see". In the code nearly every such save makes both lists old, a changed name too. By the brief the next like would have been refused once, and Recommended's people would have stood in both lists. Breaks PF02-R14, a repeat | DM-159's report (CU11) |
| AM21-36 | 1 Jan 2027 | accuracy | The comparison that PF02-R11 gained after AM21-25 asks Notion's "Main" bullet for the open pull request. It reads a bullet up to its first "Before it", and the sentence on open pull requests stands behind that. So it could never find one. The manager had written the command and not run it. Breaks PF02-R20, a repeat; R11's comparison has the Dev Manager's words | DM-159's report (CU15) |
| AM21-37 | 1 Jan 2027 | accuracy | Three sentences said more than their source, or not enough. The CI policy had the private alert name a flaw in a tool, for which no alert comes. Three guides had Explore hold "everybody else who was drawn", where it draws for itself; the manager had passed them in its verification, and had mended the other half of that very sentence. The P11 plan had the match take its time from the database's clock "before that", and did not say before what. Breaks PF02-R51 and PF02-R54, repeats | DM-159's report (CU13, CU14, CU16) |
| AM21-38 | 1 Jan 2027 | completeness | Three states of AC3's screens had no words in revision 3 of its brief: a person's card in the list after a press without an answer (D7); a finer answer that stands alone in the set, which "at least one kind stays chosen" would have refused (D8); and the button where several things are missing (D13). Breaks PF02-R26, a repeat | DM-159's report (CU10) |
| AM21-39 | 1 Jan 2027 | execution | Merging the report on DM-159, App Manager 21 passed the merge message to `git merge -F -` from a here-document, which git does not read ("could not read file '-'"), so nothing was merged. Caught by git's error; run again with the message in a file (`808de52`); no effect. The third time, after AM12-27 and AM16-09: the first batch after PR83's merge puts it into the manager workflow, step 5 | git, at the command |
| AM21-40 | 2 Jan 2027 | accuracy | The carried entry on two cases of the contract's corpus named them by their numbers, 1527 and 1528, with no commit. C1's prompt, written in the same batch, puts six new cases before them, so since C1 the numbers mean two other cases. Breaks PF02-R52, a repeat | App Manager 21, while it integrated C1 |
| AM21-41 | 2 Jan 2027 | completeness | AC3-A's prompt cut Recommended from up to 100 people to 20. It named the cases that the new number turns round, and not the helper that likes somebody out of that list for three suites. The composed suite never hides its earlier members, so one of its cases has more than 20 in sight, and fails by chance in about one run of six. Breaks PF02-R25, a repeat | Run 53222726203, and C1's delta review (finding 1) |
| AM21-42 | 2 Jan 2027 | completeness | C1's session reported this very cause for a case of its own that had failed by chance, and mended that case. The manager wrote it into the verification, did not ask which other cases have it, and told Nathan that pull request 83 can merge after one review. Breaks PF02-R54, a repeat | The same run |
| AM21-43 | 2 Jan 2027 | completeness | AC3's brief names the follow-ups that its five sessions take up. It leaves out three on the chat's store that fall due with AC3-B, in the P11 plan and in the P06.2 brief. The manager had searched the carried-items file alone, and for AC3-A's files alone, and the Dev Manager read the brief twice without them. Breaks PF02-R30, a repeat | The manager's own search for AC3-B's prompt, before it was written |
| AM21-44 | 2 Jan 2027 | accuracy | C2 added two phrases to the proof's README that say more than the code: the chat suite's likes go through the new guard, and a like can miss with 20 or more people in sight. One chat case takes its page itself, and with exactly 20 in sight everybody is on the page. The manager's verification had counted that very case, and let both phrases pass. Breaks PF02-R54, a repeat | C2's delta review (finding 2) |
| AM21-45 | 2 Jan 2027 | completeness | AC3-B's prompt puts the chat's store and that of the notification settings on Glow's own routes, and lists the earlier tests that change with it. It leaves out the one that takes every file of their two folders for a sample. By the prompt's letter the session had to stop there. The manager's trial had changed the chat's store and the requests, and had not joined them to the app's client. Breaks PF02-R25, a repeat | AC3-B's session, which changed the test, named it first and asked |
| AM21-46 | 2 Jan 2027 | completeness | The same prompt says of the P11 plan's points on the chat's store which fall due and which stay. One stands in neither list: a repeat that is refused although the first attempt arrived. Its entry calls that out of reach, which was so until a pause left a conversation to be read (SV4). With AC3-B a message can go out twice that way. Breaks PF02-R30, a repeat | The manager's own verification of AC3-B |
| AM21-47 | 2 Jan 2027 | accuracy | AC3-B's session wrote a chapter of the app's README, and its record lists what it decided by itself. The manager's verification corrected one sentence of the chapter. It let five stand that say more than the code, one of them against its own point 3, and one decision that goes against the brief's D4 and D7: a like or a pass without an answer is dropped once its card has gone. Nor did it say that it had not held them against the code. Breaks PF02-R54, a repeat | AC3-B's exact-head review (R1, R12) |
| AM21-48 | 2 Jan 2027 | completeness | DM-160's first question names the ways in which a message without an answer loses its words, and leaves out the one that needs nobody else: the person writes the next message and sends it. The app says "sent" for that one, and the first one's words are gone without a word. Neither the manager's verification of AC3-B, nor its exact-head review, nor the manager's trial had tried it. Breaks PF02-R54, a repeat | Dev Manager 11 (DM-160, CW1) |
| AM21-49 | 2 Jan 2027 | accuracy | The sentence that AM21-45 gave to PF02-R25 cannot be understood without that entry: "a test that goes by what imports what shows nothing else". Whoever meets the rule by itself learns neither what goes wrong nor when. Breaks PF02-R69 | Dev Manager 11 (DM-160, CW14) |
| AM21-50 | 2 Jan 2027 | completeness | DM-160's question and C1's prompt list the ways in which the words of a message without an answer go without a word. One more stands in neither: "Send message" with an empty field, or with a text that is too long. The app then says of that press that it cannot be sent, takes away the offer to try the first one again, and nothing speaks of it any more. Breaks PF02-R54, a repeat of AM21-48 | C1's session, which named it and did not build it |
| AM21-51 | 2 Jan 2027 | completeness | C1's prompt has R4 mended in the one place that the review names, the reading after `stale_version`. The manager had not looked for the other places where the app asks by itself without a look whether it is in front. There is one more, Explore's own reading after Recommended's. Breaks PF02-R54, a repeat | The manager's own random orders, once the prompt had gone out |
| AM21-52 | 2 Jan 2027 | accuracy | The text sent to the scorer for the prompt of C1's delta review says that two stores of about 1,150 lines are read whole. They have 1,082. The count ran in the same command, and its output was read only after the text had gone. Breaks PF02-R53, a repeat | App Manager 21, in the output of that command |

## App Manager 21

### AM21-52 — A figure for the scorer, written before its count was read (accuracy)

- **What happened:** the manager wrote the text that describes a session's work from memory, counted the lines of the two files in the same command, and sent the text before it had read the count. It says about 1,150 lines, and there are 1,082.
- **Caught by:** App Manager 21, in the output of that very command.
- **Effect:** the uses table holds the text as it was sent. No rung of the reading stands near a cut, and one text gets one reading, so nothing was sent again.
- **Correction:** the prompt's own figures come from the commands that count them.
- **Prevention:** PF02-R53, a repeat: the command that counts runs, and its output is read, before the text that uses the figure is written. The text for the scorer is such a text too.

### AM21-51 — One place of a fault, and not the others of its kind (completeness)

- **What happened:** the review found that the list is read after `stale_version` without a look whether the app is in front. The manager tried that place, and put it into the prompt of the correction as R4. It did not go through the other places where a store asks by itself. Where Explore alone is open, its reading begins with Recommended's, and its own goes out after that, also if the app has gone to the background in between.
- **Caught by:** the manager's own random orders, which it ran on its trial once the prompt had gone out.
- **Effect:** one request of the member's own, which nobody sees. C1 is right as its prompt has it, and the README's sentence on the background was not.
- **Correction:** the README names the exception, and AC3-C mends it with the next change of that file.
- **Prevention:** PF02-R54, a repeat: a fault that is found in one case is looked for in every other one that does the same thing, before its correction is called whole. Here that is one search, for each request that goes out as `app`.

### AM21-50 — A press that cannot go out (completeness)

- **What happened:** AM21-48 was the next message that is sent in the place of one without an answer. The manager put it into C1's prompt, and did not ask what else the person can do there. They can also press "Send message" with nothing in the field. The store then says that this cannot be sent, and with that line the offer to try the first one again is gone.
- **Caught by:** C1's session.
- **Effect:** none on a person: no page uses the store on Glow's routes yet. The words are not lost, since the next message, a pause or an end brings them back as text.
- **Correction:** the carried items have it for AC3-D, whose page can keep an empty field from sending at all. The prompt of C1's review names it, and asks whether that is right.
- **Prevention:** PF02-R54, a repeat. Among the words that it gains after AC3-B's merge (AM21-48) stands this one too: a press of the same person that cannot go out. The manager's random orders, which play such presses in any order, are how the next client is tried before its prompt is written.

### AM21-49 — A rule's sentence that only its entry explains (accuracy)

- **What happened:** AM21-45 was a trial in which two stores were tried each by itself, so that a test on the app's imports saw nothing. The manager gave PF02-R25 a sentence for it, and wrote it with the entry still in mind. By itself it says that such a test "shows nothing else", and not that it stays quiet in the trial and fails in the session.
- **Caught by:** Dev Manager 11, in its read before AC3-B merges.
- **Effect:** none yet. The next manager would have met the sentence without the entry.
- **Correction:** the Dev Manager's words are in the rule.
- **Prevention:** PF02-R69 has a lesson reach its rule, and does not say that it has to be understood there by itself. That sentence waits for the first batch after the merge, and the handoff names it until then. Meanwhile the manager reads each sentence that a rule gains once more alone, without its entry.

### AM21-48 — The most frequent way of losing a message's words (completeness)

- **What happened:** The manager had found that a message's words can be lost without a word, and asked the Dev Manager in which cases the app has to say that it cannot tell. It named three: the repeat is refused, the conversation can only be read by then, or it has ended. In each of them somebody else does something. The manager's probes, its trial of the correction and the exact-head review had all looked at these three. Nobody had let the person go on writing. A bad connection is enough for that, so it is probably the most frequent of all.
- **Caught by:** Dev Manager 11, which tried the form on a copy of its own.
- **Effect:** none on a person: nothing is served, and the correction was not yet written. Without that read C1 would have left the gap.
- **Correction:** the fourth case is in AC3's brief (D11) and in C1's prompt, with its tests.
- **Prevention:** PF02-R54, a repeat. Its list of what is tried for a client that sends commands has a lost answer, a change back, a change by somebody else, and two answers from two moments. It lacks the next command of the same person, sent in the place of one without an answer. By PF02-R69 those words wait for the first batch after the merge, and the handoff names them until then. C1's prompt has the case already, and the prompt of its review will have it.

### AM21-47 — Five sentences and a decision that the verification let pass (accuracy)

- **What happened:** PF02-R54 asks for each sentence that a session adds to a guide, and each row of its own list, to be read against the code, and for the ones that were not to be named. The manager read AC3-B's chapter of the README as a whole, and mended the sentence that caught its eye. It did not go through the chapter line by line, as it had not with C2's two phrases that same morning (AM21-44). In the record's list of the session's own decisions one says that a press without an answer is dropped once its card has gone. The brief says that only the server's answer tells what became of a press.
- **Caught by:** AC3-B's exact-head review.
- **Effect:** the prompt of that review named five points, and not this one. Nothing is served, and the correction comes before the merge either way.
- **Correction:** three sentences of the README, with the record of the review. The other two become true with C1, which also mends the press.
- **Prevention:** PF02-R54, a repeat. The rule alone has not been enough twice on one day, so the rule gains a step that does not rest on care: a script lists the sentences that a guide gained or changed, and the session's own decisions, and each gets the line of code or the rule of the brief that it was held against.

### AM21-46 — A carried entry that had come within reach (completeness)

- **What happened:** AC3-B is the first to send to Glow's own chat routes. Its prompt took the points of the P11 plan that fall due with that, and named those that stay. It passed over one, on a repeat that is refused although its first attempt arrived: the words come back, and the person can send them again. The entry says "not reachable", since a version rises only when contact ends. That was so when it was written. Since SV4 a pause refuses a message, leaves the conversation to be read, and ends.
- **Caught by:** the manager's own probe, as it verified AC3-B.
- **Effect:** a correction more for AC3-B. Nothing is served.
- **Correction:** the P11 plan's entry names the way. AC3-B's exact-head review judges the mend.
- **Prevention:** PF02-R30, a repeat, which gains a sentence: where an entry says why it can wait, that reason is held against the code of the day before the entry stays.

### AM21-45 — An earlier test that the trial could not show (completeness)

- **What happened:** The prompt moved the chat's store and the settings' onto Glow's own routes, and so into what the app's client makes. One earlier test goes through everything that the client imports, and took the whole of both folders for samples. The prompt's table of earlier tests does not name it. The manager had tried the store and the requests on a copy, each by itself, and the two had not been joined there.
- **Caught by:** AC3-B's session.
- **Effect:** the session had to choose between a stop and a change that the prompt does not allow by its letter. It changed the test, named it first and asked. The manager and the exact-head review judge the change.
- **Correction:** the record of AC3-B says what the manager found.
- **Prevention:** PF02-R25, a repeat, whose fourth step gains a sentence: what the item joins is joined in the trial too.

### AM21-44 — Two phrases of a guide against the manager's own count (accuracy)

- **What happened:** C2 describes its guard in the proof's README. By it the chat suite's likes go through the guard, and a like can miss with 20 or more people in sight. One chat case takes its page itself and likes out of it, and with exactly 20 in sight everybody is on the page. The manager's verification says that it read the change whole, and its own count of the cases names that one. It did not hold the README against that count.
- **Caught by:** C2's delta review.
- **Effect:** none on code, and no decision rested on the phrases.
- **Correction:** both phrases, with the record of that review.
- **Prevention:** PF02-R54, a repeat: each sentence that a session adds to a guide is read against the code line it speaks of, and so against what the manager itself has counted there.

### AM21-43 — Three follow-ups that the brief did not name (completeness)

- **What happened:** The table of carried entries in AC3's brief says at its end what was searched for: the files that AC3-A may change, in the carried-items file. PF02-R30 names the P11 plan beside that file, and asks for every owned file. AC3-B puts the chat's store on a real transport for the first time, and the P11 plan has two points that are due before that. The P06.2 brief has one for the next change of the same file.
- **Caught by:** the manager's search by file name for AC3-B's prompt, on the day before it can go out.
- **Effect:** none on code. The brief went to the Dev Manager twice without them.
- **Correction:** the carried items name all three under "For AC3-B's prompt". That prompt and the brief's next revision take them, for the Dev Manager's read before AC3-B merges.
- **Prevention:** PF02-R30, a repeat. Its first sentence names the P11 plan, and its check does not: that is a search of the carried-items file alone. With the first batch after pull request 83's merge the check also reads the P11 plan and what the briefs themselves carry to later changes.

### AM21-42 — A cause that was named, and not looked for elsewhere (completeness)

- **What happened:** C1's report has a section "One mistake of mine, mended". Members match through Recommended, which holds 20, and its new case left 30 people in sight, so that one pair could not always be made. The manager's verification listed the sentence as the session's own word. It did not ask which other cases make a match with that many in sight. One does, in the composed suite, and the run on the next commit failed by it. By then the manager had told Nathan that pull request 83 could merge after one short review.
- **Caught by:** the push run 53222726203. The delta review found it by itself.
- **Effect:** one correction and one review more, and a sentence to Nathan that had to be taken back.
- **Correction:** C2; the manager's message of 2 January 2027, 00:55 UTC.
- **Prevention:** PF02-R54, a repeat. It says that a fault found on one page is looked for on every other page that does the same. A fault found in one case is looked for in every other case, before its correction is called whole. The rule's words gain the case with the first batch after pull request 83's merge.

### AM21-41 — A list cut to 20, and the helper that likes out of it (completeness)

- **What happened:** by AC3-A's brief Recommended holds 20 people and no longer up to 100. The manager's sweep for the prompt listed the cases that say how many it holds. It did not list `interaction_cases._act`, by which three suites make their matches over the routes: a like out of the member's own first page. Two of the suites hide the members of earlier cases. The composed one does not, and has 22 others in sight at its last match but the concurrency run's.
- **Caught by:** run 53222726203, and C1's delta review, which measured it: 11 of 70 pairs.
- **Effect:** about one run in six fails with nothing wrong. Eleven runs hold AC3-A's case, and one of them failed. AC3-A's session, its review and the manager's verification did not see it.
- **Correction:** C2: each case of the composed suite begins alone, and a like out of a full page ends its case every time.
- **Prevention:** PF02-R25, a repeat. Its first step asks for just this: where a count comes to hold less than before, each place that reads it is listed with what it now does, one whose code does not change included.

### AM21-40 — Two cases named by their numbers, which moved (accuracy)

- **What happened:** finding 13 of AC3-A's review names two cases of the contract's corpus that carry three defects each, by their places in the file. The manager carried the entry with those two numbers and no commit. In the same batch it wrote C1's prompt, which puts six new cases before them. Since C1 the numbers mean two other cases.
- **Caught by:** the manager, which looked for each place that points into the corpus when it integrated C1.
- **Effect:** none. Nobody had taken the entry.
- **Correction:** the entry gives the two cases' names.
- **Prevention:** PF02-R52, a repeat. Its text asks for the commit beside a line's number. Where a thing has a name of its own, an entry that will be read later gives the name.

### AM21-38 — Three states without words (completeness)

- **What happened:** revision 3 of AC3's brief says what each control does, by the brand's rules. For three states it did not. Whoever goes back to the list after a press that had no answer: what does that person's card say? Somebody whose "looking for" set holds one finer answer and no kind: the sheet would have refused to save as soon as it opened. And somebody who lacks several things: one button cannot lead to all of them.
- **Caught by:** DM-159's report (CU10).
- **Effect:** none. No prompt had taken them.
- **Correction:** the brief, in the Dev Manager's words.
- **Prevention:** PF02-R26's check, a repeat. It stands: it asks for each state that a control can stand in, and the manager had gone through the states that the brand draws, and not through those that the server allows.

### AM21-37 — Three sentences that said more than their source, or not enough (accuracy)

- **What happened:** for OD-131 the manager wrote into the CI policy that the private alert names a flaw once M13's alerts work. An alert comes only for what is served or shipped ("Carried to M13"), so for a flaw in a tool nothing would have been named there. AC3-A's guides say that Explore holds "everybody else who was drawn". It draws for itself, up to 100 of everybody else who fits. The manager had read those sentences for its verification. After the review's finding 2 it mended their second half, and did not look at the first. And a line of the P11 plan said "before that" of a moment that no word names.
- **Caught by:** DM-159's report (CU13, CU14, CU16).
- **Effect:** none. The two lists differ only for whoever has more than 100 people.
- **Correction:** the CI policy, the P11 plan and the three guides, in the Dev Manager's words; one docstring in C1.
- **Prevention:** PF02-R51 and PF02-R54, repeats. A sentence that is found false in one half is read whole against the code.

### AM21-36 — A comparison that could not find what it asks for (accuracy)

- **What happened:** after AM21-25 the manager added "the open pull request" to the "Main" part of PF02-R11's comparison. The command cuts a bullet at its first "Before it", and the sentence on open pull requests comes long after that. The manager's own script of each sync reads that bullet whole, so nobody noticed.
- **Caught by:** DM-159's report (CU15). Dev Manager 11 ran the command as it is written.
- **Effect:** none on the page, which named PR83 in "Branches" too. Whoever had run the command would have been told that the page was stale.
- **Correction:** the comparison asks the "Branches" bullet, whose first words name the pull request. The manager ran both forms on the page as it stood: the old one prints STALE, the new one does not.
- **Prevention:** PF02-R20, a repeat. A command that a rule prescribes is run as it is written, before it goes in.

### AM21-35 — A rule on saves that the code does not bear out (accuracy)

- **What happened:** AC3's brief (D6) listed when the app reads a list again, and named among the reasons "a save of the member's own that changes whom they see". The manager had read that a list goes by the versions of the member's account, and not which saves step them. A name, a few words and a field's switch do so too.
- **Caught by:** DM-159's report (CU11). It had passed the Dev Manager's first read (DM-157), as the report says.
- **Effect:** none. AC3-B builds it.
- **Correction:** D6 and AC3-B's check 3, in the Dev Manager's words. The manager then read every writer of a version, and found two saves that step none; they go to AC3-B's prompt ("Carried to AC3").
- **Prevention:** PF02-R14, a repeat. Its text asks for "the writers that compare its version", and the writers that step it belong to them.

### AM21-34 — A second look with one wait left behind it (completeness)

- **What happened:** for the gap that AC3-A's review found, the manager recommended in DM-159 that the whole look runs again "after the port has answered". Its trial read the photos after that look, as the code did before. Each photo is read in a transaction of its own that asks the hold port, which is a call to somebody outside once P11 has one. So a block in that moment would still have given the page.
- **Caught by:** DM-159's report (CU1), which tried both orders.
- **Effect:** none: a proposal, whose place in the question said that it was open.
- **Correction:** the second look is the last step (the brief, D2; C1's prompt).
- **Prevention:** PF02-R14. Its sentence on a wait outside a transaction now ends: "and waits for nothing more once that last look is taken".

### AM21-33 — An answer asked for in a place where the Dev Manager does not write (process)

- **What happened:** the last section of DM-159 asked for question 5's answer "on the private page alone where it says more than the public text may". That page is in Notion, and the charter says that the Dev Manager does not edit Notion. DM-156 had it right: in the message to Nathan.
- **Caught by:** the manager, which held the relay message against the charter.
- **Effect:** none. The relay message said how to answer.
- **Correction:** the relay message. The manager writes the answer onto the page.
- **Prevention:** PF02-R21, a repeat: a text is read as its receiver will read it, before the push.

### AM21-32 — A wait outside the transaction, and no second look (completeness)

- **What happened:** AC3's brief (D2, D3) and AC3-A's prompt have the port asked once the page's transaction has ended, so that no lock waits for a provider. Neither says what holds of the person by the time that the port has answered. The history read makes its checks again after its provider call, in a new transaction (DM-22, 3.2). The manager had read that code for the same brief, for its refusals alone.
- **Caught by:** AC3-A's exact-head review, which held the port and committed a block meanwhile.
- **Effect:** none today: the stand-in answers at once, and nothing is served. With HDE the gap would have been as long as HDE takes.
- **Correction:** C1, for the person's page; the P11 plan's line on the port, for the lists (DM-159).
- **Prevention:** PF02-R14. A design that waits for something outside a transaction says what is looked at again afterwards.

### AM21-31 — "No earlier rule became weaker", and one check had (accuracy)

- **What happened:** the chat suite's helper `conversations` asks the new list as well since AC3-A, and holds the two together. An earlier case calls it and then reads the header of the last answer, which is the new list's by now. So that case no longer holds the header of the older list. The manager's verification said that every changed assertion and helper was read, and drew the sum from that.
- **Caught by:** AC3-A's exact-head review.
- **Effect:** small. The older list does send the header, and its route goes with AC3-E.
- **Correction:** C1. The record's sentence names the check.
- **Prevention:** PF02-R54's check. For a changed helper of the tests, each earlier call of it is read for what it shows now.

### AM21-30 — Two sentences of ADR 0005 that the code does not bear out (accuracy)

- **What happened:** the manager wrote in ADR 0005 that both members' rules hold "each way", and named distance among them. `predicates.py` asks distance of the looking member alone. It also wrote that Explore is empty with 20 people or fewer, without the condition that AC3's brief gives in D6: only while Recommended's list is good. The brief's D2 left it out as well, and three guides and a docstring of AC3-A's repeat it.
- **Caught by:** AC3-A's exact-head review.
- **Effect:** none. The Dev Manager had not read the ADR yet.
- **Correction:** the ADR, the brief and the guides, with the review's record; the docstring in C1.
- **Prevention:** PF02-R51, a repeat. A rule that is said of both sides is read in the code for each side.

### AM21-29 — An advisory without a rating, left out of the CI policy (accuracy)

- **What happened:** M12's D2 says that an advisory without a number counts as high. The CI policy's sentence on times speaks of "high or critical" alone. It came with the Dev Manager's words for the policy (DM-153, CO10), which the manager put in at `51163450`. It passed the reads of both until DM-158, and is on `main` since PR82.
- **Caught by:** Dev Manager 11, as it read the same section for DM-158 (CT15).
- **Effect:** none known.
- **Correction:** the policy names one without a rating.
- **Prevention:** PF02-R17. Words for a governing file are held against the item's brief too, and for what they leave out.

### AM21-28 — Two answers that did not fit their case (accuracy)

- **What happened:** after AM21-21 the manager wrote two answers for the next revision of AC3's brief. For a whole Recommended that the server calls `unavailable` it took the words of a list that could not load: they guess at a reason, and it is not this one. For the sheet it wrote that the save goes by how each box stood when the sheet opened, and did not say what holds after a change on another phone.
- **Caught by:** DM-158's report (CT16).
- **Effect:** none. Both stood in the carried items alone, and no prompt had taken them.
- **Correction:** "Carried to AC3", in the Dev Manager's words. The brand is asked for its line with the next request.
- **Prevention:** PF02-R26's check. The words of a state are true of its cause, and a control is gone through after a change on another phone too.

### AM21-27 — Three days that a proposal did not go through (completeness)

- **What happened:** for the app's alerts the manager recommended a second key of the engine's GitHub App, kept in an environment of this repository, and wrote that each day's alerts follow from two things alone. It had set out what each way costs on the day it is built, and not what comes later. OD-51 says that the repository will be private again, and GitHub's free plan then ignores the environment. An alert that Nathan closes himself would have come back the next morning. And the 15 advisories on the list today are all in tools that only build or test, so each of their like would have brought him mail that never needs him.
- **Caught by:** DM-158's report (CT7, CT9), which also found a form with no key.
- **Effect:** none on a decision: nothing had gone to Nathan. The manager's recommendation changed.
- **Correction:** "Carried to M13", in the Dev Manager's words.
- **Prevention:** PF02-R46. An option is gone through each change that a recorded direction already announces, and through what Nathan can do to it himself.

### AM21-26 — An open choice written as settled, and a watch as running (accuracy)

- **What happened:** PF01's P09 said what M13 does in the words of way A, and that "before M13's brief Nathan chooses the way". It also said that SENTINEL-1 "looks at both once a day". The register and the manager workflow, of the same commit, say that he has still to choose, and that the Sentinel covers nothing until its registry says Active.
- **Caught by:** DM-158's report (CT6).
- **Effect:** none. Whoever read PF01 alone would have taken both as settled.
- **Correction:** PF01, in the Dev Manager's words.
- **Prevention:** PF02-R18, a repeat: a rule that awaits Nathan is not written as in force. Its check names what is not running yet, too.

### AM21-25 — A sentence on open pull requests that stood for eleven days (currency)

- **What happened:** in Notion, the "Main" bullet of Implementation Control ends with the open pull requests. That sentence named PR63's merge as the last one from 21 December 2026 on, while PR64 to PR82 were opened and merged.
- **Caught by:** the manager, which read the whole bullet as it wrote PR83 into the page.
- **Effect:** none known.
- **Correction:** the sentence names PR83 and the time at which it was opened.
- **Prevention:** PF02-R11's check. The comparison asks the "Main" bullet for the open pull request too.

### AM21-24 — A branch awaited by a name that nobody had fixed (accuracy)

- **What happened:** the handoff's waiting checkpoint and a condition in the review log both said "once `claude/ac3-a` exists". The prompt allows that name or "your session's own `claude/**` branch", and a session's harness often gives the other. The draft of DM-158 said so too.
- **Caught by:** the manager, which listed every branch before it wrote them into Notion, and found `claude/gracious-edison-6lavyk` with AC3-A's commits.
- **Effect:** none. DM-158 had not gone out. Without that listing, the CI policy's words on SENTINEL-1 would have waited for a branch that never comes.
- **Correction:** the handoff, the review log and DM-158, at `1503a3ee`.
- **Prevention:** PF02-R42. A session's branch is found by the commit that it starts from, and not by the name that its prompt suggests.

### AM21-23 — A prompt that asks for less than its brief (accuracy)

- **What happened:** the brief's table of carried entries gives F2 to AC3-A "if it changes the file". The prompt says "if you change ... the reach of `test_chat_routes_offline.py`'s completeness test". The file changed for other tests. By the prompt's own rule the brief wins where the prompt summarizes it, so the two did not agree on whether F2 was due.
- **Caught by:** AC3-A's session, which went by the prompt, said so in its record, and asked.
- **Effect:** small. F2 is the reach of a test, and stays carried (D-07). Nathan had an open question to relay.
- **Correction:** the carried entry says why AC3-A left it.
- **Prevention:** PF02-R30's check. A prompt gives each carried entry the condition that the brief's table has, in its words.

### AM21-22 — A line of the register's copy that stood still (currency)

- **What happened:** the register's copy in Notion says at its top which commit it is matched to, and which direction came last. When OD-127 joined its rows, that line was left as it was. The read-back compared the rows, and the control page's range line, and was right about both.
- **Caught by:** the manager, which read the line when it added three more rows.
- **Effect:** none. The copy held every row.
- **Correction:** the line names OD-127's commit and the newest one.
- **Prevention:** PF02-R11's check. The register page's "Matched to" line names the last direction that its rows hold.

### AM21-21 — Two states without words, and a box that is ticked again (completeness)

- **What happened:** by D3 a card's view is ready, pending, unavailable or unsupported. The brand's standard had words for one that is pending, and they are untrue of the last two. D16 asked for none, and neither did the manager's request. D8 says what the sheet does with a kind that somebody ticks, and with one that they take away. It does not say what it does with one that is emptied and ticked again. That matters where a kind stands only in whom the member sees: its box is ticked already, so nothing in the sheet puts it on their profile.
- **Caught by:** the brand's session, which drew each state (its notes, section 5, points 1 and 2).
- **Effect:** none. The brand gave the words, and Nathan approved them. The brief had been read and approved without either.
- **Correction:** the carried items ("Carried to AC3") hold both answers for the brief's next revision.
- **Prevention:** PF02-R26's check. For a screen, each state that a decision names has its words, in the standard or in what the brand is asked; and each control has what it does in each state that it can stand in.

### AM21-20 — Nine points for the brand, and four more (completeness)

- **What happened:** AC3's brief lists in D16 what the screens still lack, for one request to the brand. The manager had put the list together from the carried items and from the decisions D5 to D14. It had not read what AC2-C's record leaves "for the brand", 51 new lines of the app and 11 changed ones. Nor had it held the November drawings against the brand's own log, which calls them tentatively approved, or the drawn card and the drawn page of a person against what the server gives.
- **Caught by:** App Manager 21, while it checked each fact of the request.
- **Effect:** none. The request holds all of it. The brief had been read and approved without.
- **Correction:** points 1, 3, 6 and 11 of the request. D16 follows in the brief's next revision, once AC3-A's session has started.
- **Prevention:** PF02-R30: what the record of the item before leaves for somebody is a recorded follow-up too, and is read before a brief asks them. For a page that "is drawn", the drawing is opened and held against what the page has to show.

### AM21-19 — Six sentences that the code or the brief itself contradicts (accuracy)

- **What happened:** the brief's first revision said, each time without a hedge:
  - Recommended is read first, "so the two stay apart" (D6). The server leaves out of Explore only whoever stands in a Recommended that is still good, and the next person moves up after a like;
  - a read-only conversation gives "the name alone" (D2). The contract gives its unread count and its time too;
  - after a half-saved sheet "nobody sees a change" (D8). The row on the lists goes by the set, and so do the people in them;
  - the dot stands for a match that this run has not shown, and an old match gives none after a restart (D10). Both cannot hold;
  - the chat's store stays as it is (D11), beside "what is typed in each" conversation (D4). The store holds one draft;
  - completion "is read again" (D13), with no end if the two answers go on differing.
- **Caught by:** Dev Manager 11, by reading the code that each sentence speaks of (DM-157).
- **Effect:** none yet, since nothing was built from it. Nathan had carried the brief to the Dev Manager with them.
- **Correction:** the Dev Manager's pairs, in revision 2.
- **Prevention:** PF02-R14 and R51 as they stand: a sentence with "nobody", "alone" or "the same" is traced through the code that decides it, and held against every other sentence of the brief that names the same thing. The manager had read all six places, and had written each sentence from the side of the one page that it describes.

### AM21-18 — A reviewed rule turned round without a word (process)

- **What happened:** D3 proposed that the app's own stand-in gives the ten bands, and that the contract carries "no word on who made them". PF01 §5 says that such labels "are marked as fixtures in development/test contexts". SV3-P's D6, which the manager cited in the same decision for something else, keeps it so. The brief named neither rule.
- **Caught by:** Dev Manager 11 (DM-157, CS1).
- **Effect:** none built. As proposed, Nathan would have seen made-up bands on the product's main screen with nothing to say so.
- **Correction:** a ready answer names its source, and each place with a band says in one line that they are made up (the brief, D3, checks 3 of AC3-A and of AC3-C).
- **Prevention:** PF02-R14 says already that a design which changes a reviewed rule says so. Its check asked for the files and lines of mechanisms, and not for rules. Now it asks for both.

### AM21-17 — What waited for these files, and a decision that no session builds (completeness)

- **What happened:** the brief's table of carried entries took the section "Carried to AC3" and what the design's own words found. It did not take what waits elsewhere for "the next change to" a file that AC3-A changes. One of those counts: unless a route says that it is about one conversation, a refused read tells an ended session from a hidden conversation, and AC3-A adds such a route (A2-C1's F6). Apart from that, the third tab's rows, the first photo, the help's page and a restricted member's way to their matches stood in decisions, and in no session's description and no check.
- **Caught by:** Dev Manager 11 (DM-157, CS6, CS14).
- **Effect:** none built. AC3-A's prompt would have gone out without the first, and nobody would have built the second.
- **Correction:** revision 2 has both. The manager then ran the search by every owned file's name, and found one entry more.
- **Prevention:** PF02-R30's check is that search, and nothing in the brief showed whether it had been run. The table now ends with the search and its number of hits. PF02-R26 gains a sentence: each part of a decision stands with the session that builds it and with the check that shows it.

### AM21-16 — A test that passed with its fix gone (completeness)

- **What happened:** the advisory that reaches Glow's own code is mended by djangorestframework 3.18.2 (M12's record, "The advisory that reaches Glow's own code"). Django 5.2.20, raised beside it, makes the same request quicker as well. The manager's test failed with both old, at 0.26 s, and passed with both raised. With djangorestframework alone old it took 0.062 to 0.088 s, under the limit of 0.1 s.
- **Caught by:** M12's exact-head review, which built the two mixed pairs.
- **Effect:** none on the packages, which were raised. Until C1 the test would not have noticed that fix going away.
- **Correction:** C1: the quickest of three answers counts, and the limit is 0.02 s. The manager, C1's review and the Dev Manager then ran the file on all four pairs.
- **Prevention:** PF02-R16 as it stands: a proposed check is confirmed by a reversal of what it covers. Where two things move together, each is taken back alone.

### AM21-15 — The private page's address, left in the handoff (process)

- **What happened:** DM-153's message asked that the specifics of one advisory stay out of the public repository until the merge. App Manager 20 kept them on a private page, and linked it in the handoff at `ceb658e8`. App Manager 21 reworded two files that said too much (AM20-34), and did not take the link out.
- **Caught by:** Dev Manager 11 (DM-154). It opened the address once without a sign-in, and got an empty page.
- **Effect:** none known. The address says nothing by itself.
- **Correction:** taken out with DM-154's answer.
- **Prevention:** PF02-R17 as it stands: each requirement of a report's message is carried, and the disposition says where. "Private until the merge" holds the page's address too.

### AM21-14 — "A secret", where the source says which kinds (accuracy)

- **What happened:** DM-156 says of its four rules that every *kind* which goes by its name rings however it is written. The manager had tried that with the eight kinds in 56 ways. In its message to Nathan, and in the pull request's text, "every kind" became "a secret". The third rule takes the signs that those kinds have, and its own line shows that `/` is not among them.
- **Caught by:** C2's session, which drew 300 values in base64 during its run.
- **Effect:** until the manager's next message Nathan had a sentence that promised more than the search does. No decision rested on it, and none of the eight kinds is made so.
- **Correction:** told to Nathan in the next message; the pull request's text; a limit in the brief's D9 and in M12's record; carried, with the point at which such a key is tried first.
- **Prevention:** PF02-R51 as it stands: a source's qualifiers in its own words.

### AM21-13 — A count of runs that could not show the chance (accuracy)

- **What happened:** the brief's D5 says that no sample may be missed by chance. C1's prompt said that only our own line for randomness decides on a sample, and had all others "drawn as they come", after DM-155's words "as they really are". The manager did not look whether a rule of Gitleaks's own has such a line. The one for Amazon's keys has it. The prompt then asked for 200 runs as the proof. In its trial of C2 the manager ran the samples 300 times, and wrote into M12's record that none missed.
- **Caught by:** Dev Manager 11, which computed the chance, and took its own part in it (CR9). The manager's sum gives the same.
- **Effect:** none yet. At C1's head one run of the search in about 5,000 turns red for nothing.
- **Correction:** C2 draws that sample without repeats, as before C1, and a test holds it.
- **Prevention:** PF02-R56 as it stands: whoever judges by a count of runs says what size of effect that count can see. Where chance alone decides, the chance is computed.

### AM21-12 — "In code", tried in one way of writing (accuracy)

- **What happened:** the brief's check 4 says that each kind of D9 rings "in code and in a document". The manager planted the document's three forms, and of code `NAME = "…"` alone, as the samples and DM-155's trials do. It then wrote "C1 holds". `NAME: str = "…"`, `NAME: Final = "…"`, `os.environ["NAME"] = "…"`, bytes, a value in brackets, and TypeScript's typed constant pass unseen for eight kinds of fifteen.
- **Caught by:** C1's exact-head review, with values drawn for each way of writing.
- **Effect:** none yet: `main` has no such search at all, and rules that see these ways find no such value in the whole history. One correction more, with one consultation and one small review.
- **Correction:** C2, by the Dev Manager's lines (DM-156). The manager's own table now has 56 ways.
- **Prevention:** PF02-R54 as it stands: a verification that meets "each" or "every" tries at least two forms that the session did not list. Here the forms to try stand in Glow's own code.

### AM21-11 — A line of Notion that the check looked at in the wrong place (accuracy)

- **What happened:** the syncs for `14feaaf3` and `b21ebe5d` left "its review with Nathan" in the "Next items" bullet, when the review was in and its correction under way. The manager reads each standing line by a script of its own, and that printed this bullet at the first "is current", AC2's. PF02-R11's comparison would not have caught it either: of this bullet it asked for the next item's name, and not for its state.
- **Caught by:** App Manager 21, reading the bullet to its end at the sync for `4326cbfb`.
- **Effect:** one line of the page contradicted the others on M12's state, from 02:11 to 03:58 UTC. Nobody is known to have read it.
- **Correction:** the line, at that sync. The script now shows the bullet's last "is current".
- **Prevention:** PF02-R11's comparison asks for the state of the item under way in that bullet.

### AM21-10 — A prompt that asked for more than the brief allows (accuracy)

- **What happened:** DM-155 asks that a run which ends an entry also says the lines that it holds. C1's prompt made of it "each statement or text that the digest holds, with its row", and gave a reason of its own: "It is code of ours in a public repository, so nothing of it is hidden." It did not quote D7, whose sentence speaks of this very output: a finding in the code is printed "with its rule, file and line". Ruff's rules for passwords mark the value itself.
- **Caught by:** C1's session, which built what the prompt asked and then put the question.
- **Effect:** none yet: today each such text is a label or a public placeholder. At C1's head a made-up password in the server's code stands in the log (four of four, tried by the manager). One round more with that session.
- **Correction:** an addition to C1: a run names rows, and prints no text (the brief, revision 6, D3, D7 and check 4).
- **Prevention:** PF02-R59 as it stands: a prompt that has a rule of the brief built quotes the rule's own sentence. Here two decisions spoke of the same output, and the prompt quoted one.

### AM21-09 — "Each passes unseen", against the manager's own counts (accuracy)

- **What happened:** the brief's check 10 said that each case of C1's rows 1 to 6 passes unseen at the reviewed head, and C1's prompt listed the cases under that sentence. In a document 32 letters were seen in half of the draws and more, Stream's 64 characters and a URL-safe token of 40 nearly always. `security/gitleaks-own.toml` did not exist there. The record's own line on F1 gives such a count, and so does DM-155's table.
- **Caught by:** C1's session. Its prompt told it to see each case pass before mending it, so it found at once which did not.
- **Effect:** none on the code: each case rings at C1's head.
- **Correction:** check 10 points to the record, whose table says how each case was.
- **Prevention:** PF02-R51 as it stands: "each" and "every" only after each was traced; here a look at the counts already made.

### AM21-08 — One case tried, and every case claimed (accuracy)

- **What happened:** the manager gave zizmor one made-up workflow with `write-all` at its top, of one job, and wrote that the setting is not reported "for a whole workflow".
- **Caught by:** Dev Manager 11, which tried the three workflows that Glow has.
- **Effect:** the gap looked wider than it is, in the record and in the question to the Dev Manager. Its answer is the same.
- **Correction:** the record's line, in the Dev Manager's words.
- **Prevention:** PF02-R54 as it stands: a claim of "any" or "every" is tried in at least two forms, here one job and two.

### AM21-07 — A proposal that its own rule refuses (accuracy)

- **What happened:** DM-155's second question proposed that the search also takes an address without a user's name, and gave an example of such an address, with the word "password" in the password's place. The trial had been run before that text existed.
- **Caught by:** Dev Manager 11, which ran the proposed rules over the whole history.
- **Effect:** none in a run. Built as proposed, the correction would have been red from its first run on, until an entry stood for the manager's own sentence.
- **Correction:** the Dev Manager's rule leaves out the word `password` itself.
- **Prevention:** PF02-R16 as it stands: the words for what a check refuses are tried on forms just inside them. Here that includes the text that proposes them. Until M12 merges, the manager also runs the new rules over each commit before it pushes.

### AM21-06 — Tried on another Python than the job's (accuracy)

- **What happened:** the manager built the correction on a clone to ask with numbers, and ran it on Python 3.14, the server's. It recommended the form, and wrote into the record that the four commands pass. The job **Security scans** uses the runner's own `python3`, which is 3.12 (M04's record), and the brief says that the script has to run on 3.13 too. On 3.12 the trial's `static` stops with a `SyntaxError` at a line that only 3.14 can read.
- **Caught by:** Dev Manager 11, from M04's record and by its own run.
- **Effect:** none in a run. Built as recommended, the job would have failed on its first run.
- **Correction:** the Dev Manager's form cuts the files with the tokenizer. The manager's second trial passes on 3.12, 3.13 and 3.14, and the record says what each ran on.
- **Prevention:** PF02-R20 as it stands: a claim is tested with the tool that will be used, here the Python of the job. C1's prompt names all three.

### AM21-05 — A result of a state before the last change (accuracy)

- **What happened:** the manager tried M12's corrections together on a clone, ran the scanner's commands and tests, and then made one change more, the copy of Gitleaks's settings file. It wrote into M12's record and DM-155 that "the four commands, the scanner's 17 tests and the app's lint pass". On the changed trial `static` failed, since the change had ended an entry of the list, and one test failed for want of a file. Two figures in DM-155 were wrong besides: one of the seven names that Ruff marks was left out, and "37 later changes" counted a change once for each entry that it met.
- **Caught by:** the manager, holding both texts against the outputs once more before giving Nathan the message.
- **Effect:** two public files were wrong for some minutes, at `bc8e1aa`. Nobody had been sent to them.
- **Correction:** the trial was finished and everything run on its final state, each gap planted again; then both texts.
- **Prevention:** PF02-R57 as it stands, and its check: a result is that of the state it names. After the last change to a trial, each command that the text will name runs again.

### AM21-04 — A count left as it was when the list grew (accuracy)

- **What happened:** the review prompt's last part lists three kinds of finding that go to the manager alone. Its seventh focus, written before the third was added, says "the first of your two private kinds".
- **Caught by:** the manager, reading the prompt again after Nathan had it.
- **Effect:** none seen. The review gave each kind its own place.
- **Correction:** none in the prompt, which is used up and is pruned with M12.
- **Prevention:** PF02-R51 as it stands, with the manager workflow's "Claims: a checklist": after an edit each count in the text is held against what it counts.

### AM21-03 — The Dev Manager's words, not held against the code (accuracy)

- **What happened:** DM-153 gave the words of the CI policy's "Security scans" before any code existed (CO10). The manager put them in with M12's pull request, and held its own additions against the code, but not those. They say that the secret search runs "on every push", when a push starts a run on the push filter's branches alone; and that `scripts/security_scan.py` runs every search "and it alone decides", when the app's rules run in ESLint.
- **Caught by:** M12's exact-head review (F8).
- **Effect:** a governing file on an open pull request said too much. Nothing was merged on it.
- **Correction:** DM-155 proposes the words.
- **Prevention:** PF02-R17 gains a sentence: words that a report gives for a governing file are held against the code, the workflow and the settings that they speak of before they go in, whoever wrote them.

### AM21-02 — Two packages called build tools (accuracy)

- **What happened:** the description of pull request 82 said that every package with an advisory is raised "but for four of the app's build tools". The brief's D8, which the manager had read, says that `react-native-svg` asks for two of them. That is a package of the app.
- **Caught by:** M12's exact-head review (F8).
- **Effect:** none on a decision. None of the four is in a bundle, and the list gives each its true reason.
- **Correction:** the description says "four of the app's packages, none of which is in a bundle".
- **Prevention:** PF02-R51 as it stands: a source's qualifiers in its own words.

### AM21-01 — A session's state, taken from the record (accuracy)

- **What happened:** the handover said that M12's session waited for the manager. App Manager 21 wrote that into the handoff's checkpoint, DM-154's message and the message to Nathan. The session had gone on, by Nathan's own word to it, and had built Parts 2 to 5.
- **Caught by:** M12's report, which Nathan relayed with DM-154's answer.
- **Effect:** Nathan read that the session waited, when it worked. The Dev Manager's answer held either way.
- **Correction:** the handoff and the brief say what the session's report says, as the session's.
- **Prevention:** PF02-R44 as it stands: a session's state comes from Nathan's words or its pushed branch. Where the manager has neither, it says so.

## App Manager 20

### AM20-34 — More in public than the private page allows (process)

- **What happened:** the advisory that reaches Glow's own code had to stay private until the merge (DM-153's message; M12's brief, D7). At the handover, `ceb658e8`, M12's brief and the log's AM20-30 named the kind of request and that the fault is one of time, and the handoff linked the private page. Two places have hinted at it since `053a411c`: the last sentence of "What happened" in AM20-29, and "route by route" at the end of DM-153's disposition. C1's review found more, which only join up with the record's table of packages: the brief's D8 and "Sessions", DM-154's report, and this log.
- **Caught by:** App Manager 21, at its start; C1's exact-head review.
- **Effect:** none known. The advisories are public, and nothing of Glow's is served.
- **Correction:** the two files were reworded at `e2f7eaa6`. The others were left as they were, since a change would have pointed at them. This entry waited for the merge for the same reason.
- **Prevention:** PF02-R17 as it stands: a requirement that a report's message names is carried into each text that touches its subject, and a public text is held against it before the push.

### AM20-33 — An environment that may not push what the prompt asks for (process)

- **What happened:** correcting AM20-28, the manager named both environments for M12, by the workflow's rule on credentials and connections. M12 changes `.github/workflows/`. GitHub lets a sign-in write those files only where it has been given that right, and the one in Nathan's Codex environment has not.
- **Caught by:** M12's session, whose push GitHub refused twice.
- **Effect:** Parts 2 to 5 stand in one checkout alone, and the session's report asked Nathan for a step on GitHub, which no manager may put to him (OD-58).
- **Correction:** the session pushes what does not touch the workflow, and hands over the rest as a patch that the manager applies unchanged (M12's brief, "Sessions").
- **Prevention:** PF02-R20 as it stands: a claim that an environment can do the prompt's work is tried with what the session will use, its push included. A prompt that changes the workflow names a cloud environment, from which every such change since 25 September 2026 was pushed, or says how the files are handed over.

### AM20-32 — The gate's own test, not named (completeness)

- **What happened:** the prompt's sweep covered "every test that reads the workflow". `test_the_gate_requires_each_suites_job`, in `proofs/postgres-ordering/tests/test_discovery_offline.py`, compares the gate's list of jobs with its own. D6 adds two jobs to that list.
- **Caught by:** M12's session, in its offline run. It changed nothing there, since the prompt's exception does not cover it.
- **Effect:** one stop, with four commits built.
- **Correction:** the brief's owned paths name that method, and the relay says what it has to hold.
- **Prevention:** PF02-R25, step 2, as it stands: the search takes each name that the item adds to or changes, here the gate's jobs, and not the file's name alone. Six test files read the workflow by a helper (`workflow_job`), which one search shows.

### AM20-31 — "Not pushed", said of a branch that was (accuracy)

- **What happened:** App Manager 20's handover commit (`ceb658e`, 22:10:24 UTC) said that Part 1 of M12 stood in the session's own workspace, "not pushed", and the handoff and Notion listed seven remote branches. The push of `claude/m12` at `229d4b4` had started its Foundation run at 21:57:35 UTC, and the run had passed by 22:08:40.
- **Caught by:** App Manager 21, at its start, by `git ls-remote origin` and the list of runs.
- **Effect:** the successor was told that a passed run did not exist, and that the work stood in one container alone. No prompt or decision rested on it.
- **Correction:** the handoff, the brief and Notion name the branch, its commit and its run. The manager compared the ten locks with the brief's table.
- **Prevention:** PF02-R05 as it stands: the remote's branches are listed in the command that writes the list, and "not pushed" is said of a session's work only after that listing.

### AM20-30 — Evidence required as a reproduction of the fault (completeness)

- **What happened:** PF01 P09 asks that an advisory which reaches Glow's own code gets a test that fails on the old version. The manager required that test in its "fails-on-old" form, which means installing the old packages and reproducing the fault against the app's own routes. Three relays pressed the session toward it; the first gave too little of the request (AM20-29), and the full one still asked for the reproduction. The session declined, and said so.
- **Caught by:** M12's session, which stopped before building any such test, with Part 1's package bump committed in its own workspace.
- **Effect:** a further stop on Part 1, with the test not written. (This line said that nothing was pushed, which was wrong: AM20-31.)
- **Correction:** the session commits the test with the whole request and its limit, and runs it on the raised versions. The manager runs the committed file on the old ones, on a copy, before the review (DM-154; M12's brief, D8). What the manager measured stays on a private page under M12's row until the merge.
- **Prevention:** PF02-R27, which gains a sentence (DM-154): the manager runs such a test on the old version, and the prompt asks its session for the new one alone. That says who runs it, and is no rule against trying an attack. PF01's P09 asks sessions for that, on a throwaway server, and has each report say what its model refused.

### AM20-29 — A test asked for, and never tried in the prompt's words (completeness)

- **What happened:** one point of M12 is private until it is merged, so the prompt gives it in Nathan's message alone. It asked for a test, with the limit that the new packages keep and the old ones break. It described the request in half a sentence. A request that fits that sentence, and is much too small, stays within the limit on both.
- **Caught by:** M12's session. It tried the test on both sets of packages before it wrote it into the repository, as it was told.
- **Effect:** a second stop and a second relay. Nothing was pushed.
- **Correction:** the manager tried it on both sets, on each route that the point is about, and gives the session the whole request, with what it measured.
- **Prevention:** PF02-R25, step 4, as it stands: the trial makes each change as the prompt's own sentence says it. That holds for a test that the prompt asks for, on the code where it has to fail, and for a point that the manager passes on from a report.

### AM20-28 — A prompt for one environment, where two are meant (process)

- **What happened:** the manager had tried the tools' downloads in `Glow App - No Stream`, and so wrote that environment alone into M12's brief and prompt. The workflow's step 4 has a prompt that authorizes no credential, no live action and no shared database name both environments, with the terms that let a session go on in Nathan's Codex environment (DM-114, DM-120). AC2-C's prompt had them.
- **Caught by:** M12's session, whose first check stopped it.
- **Effect:** one stop, which Nathan had to answer himself.
- **Correction:** the prompt's revision 2 names both, with the terms, and has the session try each host that it needs.
- **Prevention:** PF02-R20 as it stands: a claim on the environment is held against where the session will run. A new prompt's section 1 is taken from the last prompt that ran, and each word that differs has its reason in the header.

### AM20-27 — A change that the trial had shown, and the table left out (completeness)

- **What happened:** the manager raised the packages on a copy, and saw proxy-from-env leave the chat proof's lock, since axios 1.23.0 no longer asks for it. The table in the brief's D8 was written from the versions that move. The prompt then said "no package moves that is not in that table", and stopped the session on any.
- **Caught by:** M12's session, which stopped before any commit, and compared all ten locks.
- **Effect:** one stop and one relay. Nothing was pushed.
- **Correction:** D8 names the package that leaves, and what was compared; the prompt says "enters, leaves or moves". The other stops of the prompt were held against the repository as it is, and two are worded anew.
- **Prevention:** PF02-R25, step 5, as it stands: each stop clause is held against each item. For a table of what changes that means the trial's whole difference, entry by entry, by script, and not the list of versions.

### AM20-26 — The summary of a pull request, left behind by its checklist (follow-through)

- **What happened:** the text of pull request 81 begins with what it holds, and goes on with its checklist. The manager moved the checklist with each batch by a script that names its lines. The line above it, on PF02's places, named AM20-01 to AM20-15 while the log grew to AM20-24.
- **Caught by:** Dev Manager 11 (DM-152, CN5).
- **Effect:** none. The checklist named the last entry each time, and the Dev Manager read PF02 itself.
- **Correction:** the line names the entries by now, and the log's last one with them.
- **Prevention:** PF02-R02 as it stands: the search before a batch goes over the pull request's own text too, for the number that the batch replaces.

### AM20-25 — A point promised for the next consultation, and not named there (follow-through)

- **What happened:** a tick that outlives taking a consent back went into C7 with no consultation, as the workflow's step 6 allows. The review log said that the next consultation names it. The manager wrote DM-152 from the review's findings and C7's own decisions, and did not search the review log for what it owed.
- **Caught by:** Dev Manager 11 (DM-152, CN4), who read the part all the same.
- **Effect:** none. The part holds, and was needed.
- **Correction:** the review log says so where the promise stood.
- **Prevention:** PF02-R62 as it stands: a promise goes into the handoff's next actions in the same batch. A consultation is also held against each "the next consultation" in the review log before it is sent.

### AM20-24 — A real fault called a false alarm (accuracy)

- **What happened:** the manager's sweep rang once on C7's head, on "Your consent is not given yet." at the private questions. The manager had met that alarm once on its trial form, in 38,655 orders, on a trail that ends with the press: the app had the consent and not yet its new text, so the line was right by what the app had read. The manager set it aside, and C7's prompt gave "none" with no word of it. On C7's head the trail goes on. The app comes back, reads the text too, and the line still stands. The sweep said so in a second entry beside the first, and the manager took both for the known one.
- **Caught by:** the delta review of C7 (M1), whose own sweep met it on another page and traced it to its cause. The manager then ran the order on its three copies.
- **Effect:** AC2-C's record and a message to Nathan called the sweep clean. Nothing was merged on it.
- **Correction:** the row in "Manager verification of C7" is corrected and marked. The fault goes to the Dev Manager (DM-152).
- **Prevention:** PF02-R54 as it stands: a claim about what a sweep found is made from the whole trail. An alarm that is set aside as known names its cause, and is held against that cause each time that it comes, up to the trail's last event.

### AM20-23 — What a line goes by, taken from its page and not from its rule (completeness)

- **What happened:** for each page the manager's prompt named what its lines are held by: what the page saves, the consents, the date and the photos. "Glow no longer offers a choice of who you see by what people look for. …" is over by one thing more, the person's own answer, since a set that is just that answer is always taken (SV2-S, D4). The manager's trial ended that line only by changing the set, and its sweep, which draws a change of that answer too, did not hold the line against it.
- **Caught by:** AC2-C C7's session, which built it in and named it as a decision of its own.
- **Effect:** none. The line is mended, with a test for each of the four pages.
- **Correction:** none is needed in the code. The prompt of C7's review asks whether anything else of the kind is left.
- **Prevention:** PF02-R54 as it stands: what a line claims is read off the function that decides it (here `inTheWay`), with each thing that this function reads, and not off the page that the line stands on.

### AM20-22 — A rule tried for what it ends, and not for what it takes away (completeness)

- **What happened:** the manager proposed that every line gives way once the app has read something else of its page. Its trial held each line that stands against what the app had read, and found none untrue. It did not ask of each line that went whether the person still needed it. In three places they do: "That did not save, because you have used your correction." at step 5, where nothing else says it; "That name is too long." and seven like it, which no other phone can mend; and the mark on a field, which stayed where the field was right by then.
- **Caught by:** Dev Manager 11, who built the rule from the prompt's words and counted the lines that it ended (DM-151, CM2 to CM4).
- **Effect:** none that stayed: C7's prompt had been given to nobody. Built as it stood, it would have led people past what did not save.
- **Correction:** DM-151's words are in the brief and in the prompt. The manager's copy has them, and each case was met there.
- **Prevention:** PF02-R54 as it stands: a correction is also tried against what it displaces. For a rule that ends lines, that is each line that it ends.

### AM20-21 — "Every line", and it was not (completeness)

- **What happened:** the manager read the lists of the app's lines, made a case for each kind that it thought of, and wrote that it had gone through every line that a press can leave. Five stood untrue that it had not met: a missing time, place and choice, "Nothing has changed yet.", and a missing area. Six kinds more were in neither of the prompt's lists. And one case pressed the button before the page had read what it shows, so the manager took a fault of its trial for a limit of the rule.
- **Caught by:** Dev Manager 11 (DM-151, CM5) for the five. The manager found the rest, by going through each call that leaves a line, once more, against both lists.
- **Effect:** none that stayed. The rule covered them, and the tests, which are built from the table, would not have.
- **Correction:** the prompt's table names them. AC2-C's record says that the 44 were not all.
- **Prevention:** PF02-R54 as it stands: a completeness claim is made of a list that a script or a search gave, with each entry's place beside it. And a case meets a fault by the page's own button, after the page has read what it shows.

### AM20-20 — Lines held as the press ends, and never afterwards (completeness)

- **What happened:** the manager's sweeps over AC2-C's corrections compared what a page says with what the app holds at the end of each press. A line stands until the person acts, and the app reads more meanwhile. No sweep looked at the line then. The verifications of C3 to C6 said "no line untrue", and none named that limit.
- **Caught by:** the exact-head review of C3 to C6, whose own sweep held each line that stands after every event. It found two (F1, F2). The manager then went through them, and met 44. The Dev Manager met five more (AM20-21).
- **Effect:** one correction more, C7, and one review more. C3's prompt, which the manager wrote, gave the switch's sentence no end, so F1 came with it. Nobody was affected, since nothing is served.
- **Correction:** the manager has a sweep now that holds each line after every event. It finds 242 untrue ones in 41,385 random orders on `e0f392b7`, and none on its trial of the new rule. AC2-C's record names what the earlier results do not show.
- **Prevention:** PF02-R54 asks for it already for a line that a correction brings ("the later ones too until the person acts"). It gains a sentence for the sweep itself.

### AM20-19 — An exception written into the check, and not into the report (completeness)

- **What happened:** the last order that rang on the manager's copy had an answer that somebody chose once more as it was held. Another phone had removed it. The manager reasoned that such a press asks for no change, and taught the sweep to pass over it. The prompt's rule says otherwise: it goes by each answer that stood typed.
- **Caught by:** AC2-C C6's session, whose own sweep followed the rule's words, nine times in 17,387 presses.
- **Effect:** none that stayed. The session built the case. Had it taken the manager's "none" for its measure, the review would have met it.
- **Correction:** C6 has the case, with a test. AC2-C's record names what the sweep had left out.
- **Prevention:** PF02-R54 as it stands: a verification says what its own test lets through. Whatever a sweep is taught to pass over is named beside its result, in the prompt and in the record, with the reason.

### AM20-18 — A line that was there, on a page that shows none (completeness)

- **What happened:** the manager's fixed orders print the page and the line that stands on it. Two of the thirty printed `not_read` for the page. The line was the right one, so the orders counted as right, and DM-150 and AC2-C's record said that none is wrong. The screen of that page has no place for a line.
- **Caught by:** Dev Manager 11, who read which screens show what was said.
- **Effect:** one part more in C6's prompt, before it went out. With the manager's form somebody would still have lost an answer with no word, in the very case that it was to mend.
- **Correction:** C6's prompt has the line stand where it is seen. The manager's sweep counts a line on a page that shows none as missing, and finds that on the copy before.
- **Prevention:** PF02-R54 as it stands: a fault, and its correction, are met as a person would meet them, on the page that shows them. What the manager's own output says that is not expected goes into the consultation, also where it looks rare.

### AM20-17 — A form tried by one way into the page (completeness)

- **What happened:** the Dev Manager's message named one untrue line, with a form for it. The manager built the form on a copy and swept 336 orders. All of them came to the page through sign-up, and in all of them the other phone changed one thing. The same page opens in two more ways, and one of those forgets what was typed as the page goes.
- **Caught by:** the manager, in C5's verification. It had begun to try the session's two finds, and drew the orders by all three ways in.
- **Effect:** C5 took away a line that was right, in one case. One more small correction and one more consultation before the review. Nothing is served, and nothing was merged.
- **Correction:** DM-150, and C6's prompt, with one rule for each way in and each button, and the three wrong forms named.
- **Prevention:** PF02-R54 as it stands: a correction is tried also by "somebody who has finished and comes back to one" of the pages. The manager's sweep of that page now draws the way in as well, and holds the absence of a line as it holds the line.

### AM20-16 — Random orders that ran in a circle (accuracy)

- **What happened:** after AM20-14 the manager wrote a sweep with a random generator of its own, a well-known formula on plain JavaScript numbers. Its product is larger than those hold exactly, so it fell into a circle of 10,466 draws. The sweep counted the presses, and never how many of its orders were new.
- **Caught by:** the manager, in C5's verification: two seeds gave the same counts to the digit, and a fault that fixed orders meet each time did not come up.
- **Effect:** C5's prompt, AC2-C's record and the word to Nathan gave 7,566 and 7,734 presses as evidence, and it was a few hundred orders. The conclusion held.
- **Correction:** both sweeps draw with the walks' own generator, and were run again on C4's and C5's heads. The record has the new figures beside the old ones, and DM-150 says so to the Dev Manager.
- **Prevention:** PF02-R54 gains a sentence: random orders are drawn with the walks' own generator, or with one shown not to run in a circle, and the record gives how many orders there were.

### AM20-14 — A sweep that ended where its author did (completeness)

- **What happened:** the manager had just logged AM20-13, a form tried with nobody else acting. For DM-149 it swept 5,880 presses with another phone in them, found one untrue line, and proposed a condition that made it go. All of its orders had one press before and one after. It wrote that no other line of either sheet is untrue in any.
- **Caught by:** Dev Manager 11, with random orders of two to seven events: the app back at the front, a third press, a refusal whose reading fails.
- **Effect:** one more form of the line, before anything was built. C5's prompt had not gone out. The likeliest way to the line, somebody who comes back from the other phone, was one that the manager's form did not mend.
- **Correction:** C5's prompt has the Dev Manager's form. The record says what does not hold. The manager's sweep now draws its events at random, and counts each line that says something of the answers.
- **Prevention:** PF02-R54 as it stands: what is tried on a client that sends commands. Where a line's truth hangs on what has happened, the orders are drawn at random and longer than the case that was found, and the claims to hold are listed from the copy file, and not from memory.

### AM20-13 — A form tried with nobody else acting (completeness)

- **What happened:** the manager proposed CJ3's form in DM-148, and tried it with the first withdrawal arrived or not, and with each code. In none of those did another phone do anything between the two presses. If that phone agrees again to the same text, the reading shows a consent that stands, and the sheet concludes that nothing was removed. Two private answers were.
- **Caught by:** AC2-C C4's session, before it committed. It built the prompt's rule, and wrote the line down as open. The manager then met it also where Glow answers the second press, which had been so since AC2-C's first version.
- **Effect:** one more small correction and one more consultation before the review. Nothing is served, and nothing was merged.
- **Correction:** DM-149, and C5's prompt.
- **Prevention:** PF02-R54 as it stands: a client that sends commands is tried with another phone's change between two of them. The manager's sweep of the consents' sheets now has it, and holds what each line claims against what has happened at Glow.

### AM20-11 — Three statements that nobody had tried (accuracy)

- **What happened:** in DM-148 the manager compared C3's form with "your version and the manager's", though it had seen only its own. It wrote that the untrue line also stands while the page is first read, since the code would say it then. And it wrote that it had listed every line that stands above a page and that one more goes by something unread. Step 4's was in that list too; the manager had taken it for harmless and had not said so.
- **Caught by:** Dev Manager 11, who tried each. It also found the way that matters more: the line comes right after an answer that shows was saved.
- **Effect:** none on the code. C4's prompt would have asked for a case that cannot be met, and would not have named the worse one.
- **Correction:** C4's prompt, AC2-C's record and the carried entry have it right. DM-148's consultation stays as it was sent.
- **Prevention:** PF02-R51 and R54 as they stand. Of another's copy the manager writes only what its report says. A state is written down as met only with the presses that lead to it. A list that is called whole names what was left out, and why.

### AM20-10 — A prompt's sentence wider than its trial (accuracy)

- **What happened:** DM-146 (CG10) has `newer` and `early` count only a command that changed something. The manager put that sentence into C3's prompt. On its copy it had changed one place of `early`, a command that Glow took, and had left the two others, which count a command as it goes out. Both seeds were quiet, so it wrote that Part 1 was built in the prompt's own words.
- **Caught by:** AC2-C C3's session, which asked what the sentence would let pass, and kept a refused command counted where the app itself held that the consent is not given.
- **Effect:** none on the code. A session that followed the words would have blinded one measure of the walks, for the very thing that the consent is there for.
- **Correction:** DM-148 says it. The walks stand as the session built them.
- **Prevention:** PF02-R25 and R51 as they stand: the trial is built from the prompt's sentences, and a sentence is held against the trial's difference before it is written that the two are the same. For a measure that is narrowed, the manager also tries what it has to go on finding, by a fault put back.

### AM20-09 — Presses that no page offers, counted as met (accuracy)

- **What happened:** DM-146 said that after an earlier lost answer a refused withdrawal, pause or resume goes unsaid. The manager tried it by calling the three presses, met it in 30 of 30, and wrote so in DM-147 and in the review log. After such a loss the member's own page offers neither "Pause" nor "Resume" until the app has read again, and a test holds that. So 12 of the 30, the withdrawal's, can be met, and 18 cannot. When the manager wrote C3's prompt it wondered whether the page offers them, and wrote "where the page offers the button" in place of looking.
- **Caught by:** Dev Manager 11, whose own CG6 had the same mistake (DM-147, CH4 and CH7).
- **Effect:** none on the code. C3's session would have met cases that cannot fail, and by its prompt it would have had to stop.
- **Correction:** C3's prompt has the withdrawal's cases alone, in the Dev Manager's words. The log's row for CG6 says what the 30 were. DM-147's consultation stays as it was sent.
- **Prevention:** PF02-R54 as it stands: by the page's own button, after the page has read what it shows. The manager's probes ask the page for its button before each press, and stop where it is not there; C3's verification runs that way.

### AM20-08 — A fault that stood in the manager's own rows (completeness)

- **What happened:** DM-144 named CE4 on the pages of the three fields, and the manager checked C1 there. Its sweep took each save of the member's own pages. For sign-up it compared 4,095 pairs of presses before and after C1, and wrote "No difference". One row of that comparison is another phone that turns orientation's switch on, on the page of the two private questions. In both versions it ends with the answer shown, while the page says "Your answers do not show on your profile.". The two rows were the same, so nobody read them. The manager then told Nathan that every fault C1 was meant to fix is gone, and wrote it in the record and in DM-145.
- **Caught by:** the exact-head review of C1 and C2, whose sweep went over every page that saves and asked of each what it had said.
- **Effect:** the review of C1 and C2 could not approve. One more small correction follows, with a delta review. Nothing is served, and nothing was merged.
- **Correction:** the record says which sentences do not hold. The sweep now goes over the pages of sign-up and the page that comes once. Nathan is told in the next message, first.
- **Prevention:** PF02-R54 gains two sentences (DM-146): a comparison with the code before shows what a change brings, and never that either is right; and a fault that is found on one page is looked for on every other page that does the same thing. C3's verification sweeps every page that saves an answer, and asks of each what it says of who sees it.

### AM20-07 — A finding made into a rule, without its bounds (accuracy)

- **What happened:** the Dev Manager measured twelve cases and wrote that at 100% nothing moves there. C2's prompt gave it as a requirement for every state. It also asked for the longest line that a press can bring, which the prompt itself said may be longer than any that was tried. At 320 by 568 that line needs more than three quarters of the page at 100% as well, so one of the two had to give.
- **Caught by:** AC2-C C2's session, which compared 52 states.
- **Effect:** none on the code. The brief comes before the prompt, and the session followed D17's measure and said so.
- **Correction:** the record says which state moves, and why.
- **Prevention:** PF02-R51 stands: what a source found in some cases goes into a prompt with those cases, and as a requirement only where the brief has it.

### AM20-06 — A form proposed without what it takes away (completeness)

- **What happened:** the manager tried a bar whose line takes at most two fifths of the window, in a browser at four sizes. It measured the button, the page and the arrow, and proposed the form. It did not look for what stands at the end of that line, which is what Glow holds now, and which the next press writes over. In all 12 cases that the Dev Manager tried it was out of view as the line came. The second line above the same button, about an emptied box, was not measured either. And the words for D12 said that turning the switch off is "always" saved: it is not for an answer that has left the list, or under a new text of the consent.
- **Caught by:** the Dev Manager (DM-145, CF4 and CF6), who built both forms and measured twelve cases of each.
- **Effect:** none on the code. The form that goes into C2 is the Dev Manager's.
- **Correction:** the brief has the Dev Manager's words (D12, D17 and AC2-C's check 8), and C2's prompt its form. The manager tried that form in the same twelve cases, with the emptied box and with the states of the switch, before it wrote the prompt.
- **Prevention:** PF02-R54 stands, "what a correction displaces": a form that bounds, hides or moves something is measured for what a person has to read there, and not only for what they have to press. PF02-R51 stands for "always".

### AM20-05 — Three earlier tests that a longer list moves (completeness)

- **What happened:** C1's prompt asked for one kind more in the scan of the journey's output, and for further states in the browser's layout case. Three earlier assertions count exactly these: the made-up ledger of `journey/scan.test.ts`, the browser's last case, and "34 states". The prompt's table named none of the three. The manager's trial had run the unit tests and read the journey's cases for the pages' words alone.
- **Caught by:** AC2-C C1's session.
- **Effect:** none on the code. The prompt's own allowance covered them, and the session named each one in its record.
- **Correction:** none in the prompt, which is used. The record names the three.
- **Prevention:** PF02-R25 stands, its first step above all: a list that comes to hold more is a count that changes, and each place that reads it is named. C2's prompt searches `journey/` for each number that it moves.

### AM20-04 — A cause that was read off the end of a trail (accuracy)

- **What happened:** a random walk on the manager's trial of C1 rang at seed 320000295 (`left`). The manager read the last lines of its trail, saw another phone's change, and wrote in C1's trial and prompt that something typed as the app held it had been changed afterwards. The trail begins otherwise: the page of the two private questions had lost its reason, and got it back while a later page of sign-up stood open.
- **Caught by:** AC2-C C1's session, which read the walk again. The manager then read the whole trail, and it is so.
- **Effect:** small. The session mended the measure by the right cause (`reason`), and says so in its record.
- **Correction:** the record of C1 has the right cause. The prompt and the trial stay as they were used.
- **Prevention:** PF02-R51 stands: a cause is given only from the whole source, and a trail counts as one. Where only its end was read, the prompt says that the cause is open.

### AM20-03 — A fault of a trial, told as one that people meet (accuracy)

- **What happened:** the manager looked for the review's F1 on `main` as well, and met the ages' case at step 4 of sign-up in 16 of 20 orders. It wrote so in AC2-C's record and in DM-144, and told Nathan that the same fault is in finished code. The trial had called the press directly, before the page had read the ages. The page shows no field before that, and its button then reads and sends nothing. In the same record the manager gave its own run of a Markdown commit as "fourteen of fourteen", without reading its jobs: two had run, and twelve were skipped.
- **Caught by:** the Dev Manager (DM-144, CE2), who tried 100 distances in 24 forms by the page's own button, and read the run job by job.
- **Effect:** Nathan was told of a fault in finished code that is not there. No code and no decision rests on it: the scope of C1 waited for this read, and step 4 stays out of it.
- **Correction:** the record's two passages, in the Dev Manager's words. Nathan is told in the next message, first.
- **Prevention:** PF02-R54, whose rule and check gain a sentence: a fault that a trial finds is met once more as a person would meet it, by the page's own button, after the page has read what it shows. The sweeps for C1 press by the page's own button. PF02-R57 stands for the run.

### AM20-02 — A list of what was not tried, with a gap in it (completeness)

- **What happened:** the manager swept sixteen presses of AC2-C with every kind of upset answer, and changed the person at each request. It wrote under "Not tried by the manager" the real server, a screen reader, a phone and the pictures. It had also not tried what another phone changes and the app reads while a press runs, but for the random walks. The walks do that, and their measure passes over a set that the person puts back, and takes the two ages for one thing.
- **Caught by:** the exact-head review, whose F1, F2 and F3 come by such a reading.
- **Effect:** none on the review, which looked for itself. Three findings that block came with it, and not before it.
- **Prevention:** PF02-R54 stands. The verification of C1 sweeps each save of these pages with a reading at each distance around it, as the manager's tries of F1 and F2 did, and C1 mends the walks' measure.

### AM20-01 — A trial narrower than the sentence that it stood for (completeness)

- **What happened:** before AC2-C's prompt the manager tried Part 3's rule, "sign-up is over and the person comes by a start or a sign-in", in `pageBy`, and counted the tests that move: eight. The line that was tried also asked that the page that comes once is not still to come, which the prompt's sentence does not. So a ninth test, for whoever's first photo never arrived, stood on no list.
- **Caught by:** App Manager 20, in verifying AC2-C, by a run of the 884 tests of `src/member/` with the sentence as it is written: one moves.
- **Effect:** the session met that test, found it on no list, kept it, and built the same exception to D3 that the trial had. It named the choice. D3 and that test say two different things, and the Dev Manager is asked which holds (M5 of the verification).
- **Correction:** none in the prompt, which is used. The verification says it, and the next consultation asks.
- **Prevention:** PF02-R25, whose fourth step gains: the trial makes the change as the prompt's own sentence says it, and a condition that the trial adds goes into the sentence, or out of the trial.

## App Manager 19

### AM19-14 — A line that outlives its state (accuracy)

- **What happened:** for C7's false line the manager chose one that the page has already for a closed form, and wrote that it is true wherever the rule holds. That was tried at the end of each press. But a line stands until the next one (D5), and the form opens again when no chart comes out. The page's own text goes by what is held, and changes with it; a line of a press does not.
- **Caught by:** the manager, on trying what C8's session had found by reading: at every request of a press, and then with what the app reads later. A first form of that sweep found nothing, since it left off too early. Held against C7, it also missed what is known there.
- **Effect:** a ninth correction, of one line. Nothing is served. C8 is right by its prompt.
- **Prevention:** PF02-R54 stands. The sentence that waits for it (AM19-12, AM19-13) gets one part more: a line is read in each state that can show it, **the later ones too, until the person acts;** and a sweep that finds nothing is first held against a version with a known fault. C9's trial has the sweep, and the review after it uses it. **In R54 since the first batch after the merge** (29 December 2026).

### AM19-13 — A true rule with a line that is not always true (accuracy)

- **What happened:** the review of C4 to C6 found lines that ask to try again on a closed form. The manager gave one line for all of them, "That did not save, because you have used your correction. …", from the server's own refusal, where it is always so. In the other places nobody knows what came of the save, or knows that it was taken. The page has another line for a closed form, which is true whatever came of it. And the manager judged the fifth known point by reading, and gave its limit as known.
- **Caught by:** the delta review of C7, by a second client that saves between the take and a lost answer.
- **Effect:** an eighth correction. Nothing is served, and nothing was lost by it: the page names what Glow holds, and the next press leads on.
- **Prevention:** PF02-R54 stands. The sentence that AM19-12 has for it, on a line that a correction brings or moves, covers this too: it is read in each state that can show it, **and against each thing that can have come of the save.** Both wait for the first batch after the merge, and the handoff names them. C8's prompt measures it: a line that says that something did not save, where Glow had taken it.

### AM19-12 — A line that is not true on the page that shows it (accuracy)

- **What happened:** C5 names newer birth details before anything goes over them. The prompt gave the words, case by case, and one case where the form closes. Nobody asked whether the words are true there: a closed form has nothing to check, and nothing to save again. The manager's verification of C5 lists the case as "Named, and nothing goes out; then on", and that of C6 has a script with a changed date, which looks at no words.
- **Caught by:** the review of C4 to C6, whose focus asks of each line whether it is true.
- **Effect:** a seventh correction. Nothing is served, and nothing was lost by it: the next press leads on.
- **Prevention:** PF02-R54 stands, and lacks this: a line that a correction brings or moves is read in each state of the page that can show it. By PF02-R69 that sentence waits for the first batch after the merge, and the handoff names it. C7's prompt and the manager's script have it already: each line is measured against whether the form is open, and against Glow's own date.

### AM19-11 — A form tried without what it takes away (accuracy)

- **What happened:** DM-143 gave four forms for C6. The manager built them on a copy, and tried each with the cases that it is for. By the second, an open sheet closes where Glow holds the very same time and place. That the date can be another one by then was tried by nobody.
- **Caught by:** C6's session, which counts the date among the very same, and says that a person can notice it.
- **Effect:** none in the code. C6's prompt points to the trial, which does not say so.
- **Prevention:** PF02-R54 stands: a correction is tried also against what the form that it replaces did right. For step 5 the manager's script of every order now has a changed date among its events.

### AM19-10 — A rule proposed that stood already (accuracy)

- **What happened:** the manager had met the question of a place that is folded in after the last read, and wrote a sentence for the charter. It did not search PF02 for the thing itself, and R69 says it: such an entry is folded in at once, and the next read confirms it.
- **Caught by:** the Dev Manager.
- **Effect:** none on the work. Nathan carried a question that was answered already, and the message to him gave it as one of the three that matter most.
- **Prevention:** PF02-R51 stands: "new" is said only after a search of the repository for the thing itself.

### AM19-09 — A new stop, tried only with what it is for (accuracy)

- **What happened:** C5 names newer birth details before anything goes over them. The manager tried that with other details, in five ways, and by walks that look for a needless stop only where there is one phone. That the other phone gives what stands typed here was tried by nobody.
- **Caught by:** the Dev Manager, who ran every order of five events at step 5 for three people. A and B came at once, 122 and 217 times.
- **Effect:** a sixth correction, before the review and not after it.
- **Prevention:** PF02-R54 stands: each stop that a correction brings is tried where nothing is to be stopped, too. For C6 the manager runs every order of a few events beside its walks.

### AM19-08 — An item narrowed on its way into a prompt (accuracy)

- **What happened:** CC5 gives AC2-C everybody who had gone back when a new consent text came. The manager wrote it into C5's prompt with "and had typed nothing", to keep it apart from C5's own rule, and did not see that a third group stands between the two: whoever typed something that no press had saved.
- **Caught by:** C5's session, whose report says that these belong to nobody. The manager held the prompt beside CC5, and found the sheet of step 5 as one case more.
- **Effect:** no fault that was not there before. The case waits for DM-143, and not for C5's own review.
- **Correction:** DM-143 asks for the item's words, with what is typed in them.
- **Prevention:** PF02-R26 stands: an item that goes from a report into a prompt keeps the report's words, and a limit that the manager adds is marked "(this prompt)", as its other additions are.

### AM19-06 — A session's case taken for what the server does (accuracy)

- **What happened:** the manager judged row e by build 2's own test, and did not read whether the server would answer so. A save of the genders ends step 4 (`show_me_saved`), so after a new consent text the way goes on, and the person's choice is left behind without a word. The trial also asked whether the mark of a way back was set, which can be left over from an earlier one.
- **Caught by:** the Dev Manager, who read the server's code and tried it with somebody who had gone back.
- **Effect:** none on code. DM-142's answer has the rule for both, and it reaches further: the gap was on every page that saves, since `0a00732`.
- **Correction:** the trial is made anew by CC2 to CC4. The manager then tried each of the seven pages that save, and not only the three that the report names.
- **Prevention:** PF02-R54 stands, with who tries it (DM-142). A case that has another phone act is held against the server's own code before a row rests on it.

### AM19-05 — The Dev Manager asked to merge the wrong way (process)

- **What happened:** the relay message of DM-142 was written from memory, and not beside the charter's "Integration" or an earlier message.
- **Caught by:** the Dev Manager, who read the commit by its number and merged nothing.
- **Effect:** none.
- **Prevention:** PF02-R31 stands: how the last consultation was sent is read before the next one is written.

### AM19-04 — Walks given before they were counted (accuracy)

- **What happened:** after seven sets of walks the manager wrote their sum into a line of progress from memory, and got both figures wrong.
- **Caught by:** the manager, with the sum by a script in the next command.
- **Effect:** none on a record. The next line to Nathan put both right.
- **Prevention:** PF02-R53 stands. It holds for a line of progress too: no figure without the output that counted it.

### AM19-03 — A start gate that does not see another session at work (accuracy)

- **What happened:** Nathan started C4's prompt at 20:33 UTC from his phone, and at 21:12 on the web. AM5-15 has the gate check that the work is not merged yet, and nothing else. The first session had pushed its branch at 21:08, on the prompt's start commit, and no line of the gate looks at other branches.
- **Caught by:** the manager, at the verification of the second one's report: the list of remote branches had one more than any report named.
- **Effect:** a whole session's work done twice, with two CI runs each. Neither build is merged. Held against each other they showed faults that neither session, nor the manager's trial, had met alone.
- **Correction:** DM-142 asks which build is taken.
- **Prevention:** PF02-R22 gains it. The gate lists each remote `claude/**` branch that holds the start commit, and stops if one is there beside the managers' own and the session's. Run on C4's start commit, it names both branches. The first session made its first commit ten minutes after its start and pushed 35 minutes after it, so the prompt also has each session push with its first commit (DM-142).

### AM19-02 — A form that was tried on first sign-ups alone (accuracy)

- **What happened:** DM-141 (CB3) has a page with an error stay until the person acts. The manager's form did that by the mark that says that the person went back, and from there the way leads on one page at a time. In a first sign-up nothing shows that. Somebody who has finished is led through the seven pages after the consent, and step 4 is sent again. `d56fab4` leads them straight back. None of the 404 tests and none of the 3,600 walks showed it: a walk ends where sign-up does.
- **Caught by:** the first of the two sessions, whose first form was the same. The second one's build has it.
- **Effect:** nothing is merged or served. The prompt pointed to the trial, as no specification.
- **Correction:** the hold is a mark of its own, as in the first session's build (DM-142).
- **Prevention:** PF02-R54 stands, and its list of what is tried gains who tries it: also somebody who has gone back to an earlier page, and somebody who has finished and comes back to one (DM-142). C5's walks go on after sign-up.

### AM19-01 — Two figures of a scorer's text, sent before they were counted (accuracy)

- **What happened:** the text for C4's reading says "about 25 test cases" and that "one review" had covered the code. The prompt names 33 cases, and there had been two reviews. The manager had read AM18-32, whose prevention is to list each number beside the output that counted it, and wrote the text without that list.
- **Caught by:** the manager, reading the text again beside the prompt, a minute after sending.
- **Effect:** none on the choice of a session that can be seen. The reading stands as made, and the prompt's header says so.
- **Correction:** the note in the header.
- **Prevention:** PF02-R53 stands. A rule that is only remembered has failed four times, so the manager tools gain a script that refuses a text with a number that has no line for its count. It runs in the command that sends the text.

## App Manager 18

### AM18-46 — The next label, left behind in the same home again (follow-through)

- **What happened:** AM18-18's prevention is a search for "labels start at" with each consultation. The Dev Manager's own row in the review log was not in what the batches of DM-136 to DM-141 changed, and named BW all the while.
- **Caught by:** App Manager 19, while recording DM-141.
- **Effect:** none. The handoff and each relay message named the right label.
- **Correction:** the row.
- **Prevention:** PF02-R02 stands. The batch that records an answer runs `grep -rn 'labels start at' docs/continuity`, and reads each hit.

### AM18-45 — A form that took back what its predecessor did right (completeness)

- **What happened:** DM-141 proposed forms for the review's findings, tried on a copy. The one for finding 2 went by the case in which C2 was wrong, and not by the two in which it was right, and lost both. The one for finding 5 let a person go past something that did not save. The one for nit 7 had the page say that something changed when nothing did. The tests, the probes and 1,800 walks with a stricter measure showed none of the three.
- **Caught by:** Dev Manager 10, in DM-141, by trying each case on the four earlier heads too. Recorded by App Manager 19.
- **Effect:** none on the code. C4's prompt has the Dev Manager's forms.
- **Correction:** CB2, CB3 and CB5, in the brief's words and C4's prompt.
- **Prevention:** PF02-R54, as DM-141 has it now: a correction is also tried against what the form that it replaces did right.

### AM18-44 — A new step before a save, not tried with the review plan's threats (completeness)

- **What happened:** C1 has a press read what came of a lost save before it goes on. The manager's probes, walks and reversals of C1 went by its prompt's cases. None took a threat of the review plan to that new step: somebody else who signs in on the same phone. If that happens while the press still reads, it goes on, and saves the first person's birth date for the second one.
- **Caught by:** the exact-head review of C1, C2 and C3.
- **Effect:** a blocking finding, and a part of a fourth correction. Nothing reached `main`.
- **Correction:** proposed in DM-141, with a form that was tried.
- **Prevention:** PF02-R54 gains it (DM-141): a correction is also tried against what it displaces, with the threats that the item's review plan names.

### AM18-43 — A decision taken for right without the case that it displaced (accuracy)

- **What happened:** C2's record says that a lost save is made anew once the page has named a newer choice, so that nothing is named twice. The manager read that as DM-140's own words. Before it, a repeat whose answer showed something else always stopped and named it. The new form goes by what was last shown, and what another phone puts back is just that. The manager's walks count a choice as shown if it equals the last one shown, so they could not see it.
- **Caught by:** the exact-head review of C1, C2 and C3, by running its case on the earlier heads as well.
- **Effect:** a blocking finding, and the greater part of a fourth correction. Nothing reached `main`.
- **Correction:** proposed in DM-141, with a form and a stricter measure for the walks, both tried.
- **Prevention:** the same sentence.

### AM18-42 — A claim wider than what had been run (accuracy)

- **What happened:** the reversal runner takes ten of the folder's test files. Three of the five rules that it did not catch were then run against all of them, and two were not. The prompt and the record spoke of every test and of all six rules.
- **Caught by:** the manager, on reading the filled prompt whole (PF02-R21), after its file card had been sent and before the prompt was given.
- **Effect:** a second revision, one more push, and a second file card. All five were then run on whole copies, and the claim held for them.
- **Correction:** revision 2 names a to e as the manager's and f as C2's; the record's sentence is corrected.
- **Prevention:** PF02-R53 as it stands: the command runs, and its output is read, before the text that uses the figure is written.

### AM18-41 — A failure by chance put down to the browser (accuracy)

- **What happened:** C1's record names two browser cases that fail now and then on another Chromium, on the earlier code too, and says that CI passed. The manager's verification of C1 passed over it, and C2's prompt gave it as a property of that browser. One look at the fixture shows a wait that a reload can leave open on any browser.
- **Caught by:** C2's session, whose run of record failed by it.
- **Effect:** C2 has no green run of record, and a third correction is needed.
- **Correction:** the cause was shown on a bare page, and C3 mends both cases.
- **Prevention:** PF02-R54 as it stands: a session's claim is not turned into a line of the manager's own before it is checked. By OD-21 a failure by chance that a report names gets its cause, or a home, in the verification of that report.

### AM18-40 — A rule in the prompt's own words, without its qualifier (accuracy)

- **What happened:** C1's prompt, Part 1, says that the comparison is made before each change. D5 says what is compared with what: whether something was changed elsewhere "since the page showed it". The prompt did not carry that, and its cases name a choice made "before the press" without saying that the app may have read it.
- **Caught by:** C1's session, which built what the prompt has and named the case as open; then the manager, on comparing the two texts.
- **Effect:** one more small correction and one more consultation for Nathan to carry.
- **Correction:** DM-140, with a form that was tried.
- **Prevention:** PF02-R59 gains it (DM-140): a prompt that has a rule of the brief built quotes the rule's own sentence, and takes its cases from that.

### AM18-39 — A known limit that a review's prompt did not name (accuracy)

- **What happened:** the list of what is known already was made from AC2-B's own record. The limit of the scan stands in AC2-A's record and in the CI policy.
- **Caught by:** the manager, on reading F12 of the review.
- **Effect:** one finding of the review, which is settled, and which Nathan read as open.
- **Correction:** the record and DM-139 say that it is settled. C1's review prompt names it.
- **Prevention:** PF02-R30 gains it (DM-139): a review's prompt takes what is known from the item's earlier records and the CI policy too, and says where each was settled.

### AM18-38 — "As the drawings have it", on a consent text of two words (accuracy)

- **What happened:** the manager walked the exported pages on the stand-in and compared them with the brand's pictures. The stand-in's text for the second consent is "Its text." The server's is about a hundred words, and moves "Skip this page" 300 points under the screen's edge.
- **Caught by:** AC2-B's exact-head review (F10), by reading. The manager then measured it.
- **Effect:** a sentence in AC2-B's record and in the message to Nathan that said more than was seen. The review's prompt did not point at it.
- **Correction:** the record's new section says so. C1 keeps the button in view.
- **Prevention:** a sentence for PF02-R54, proposed in DM-139: pages are looked at with the server's own texts and its longest names.

### AM18-37 — The brief's own status line, two reviews old (follow-through)

- **What happened:** the receipt batch was prepared as a script, by a list of passages. The brief's status line was not on it, and had been wrong since AC2-A's first review.
- **Caught by:** the manager, reading the brief whole.
- **Effect:** none beyond the line: the handoff and Notion had the present state.
- **Correction:** the line, with DM-138's words.
- **Prevention:** PF02-R02 stands: at a status change each changed document's status lines are read, headline first. A batch made as a script is checked the same way after it has run, on every document that it changes.

### AM18-36 — A new condition also held back a date under 18 (accuracy)

- **What happened:** the number of corrections joined what has to be held before a save of the date (DM-137, BX4). The manager had tried it, and saw that all the tests still passed. It did not list what else reads that condition: the save of a date under 18 is the same command. C2's session wrote the consequence for a save in general, and the manager carried that sentence on.
- **Caught by:** C2's delta review.
- **Effect:** none for anybody: no page sends a date yet. The form was the Dev Manager's own (DM-137, BX4), and they had not held it against DM-120 either. One more question goes to them.
- **Correction:** the record, the carried-items file and DM-138.
- **Prevention:** PF02-R25 stands, its first step: where a setting or a state comes to hold more than before, each place that reads it is listed with what it now does. That holds for a condition in the app as well: for each new one, the prompt names each command that now waits for it, and the date under 18 by name.

### AM18-35 — Thirteen for twelve, in a prompt (accuracy)

- **What happened:** the prompt's text was written before the record's table of what was tried, and was not read against it afterwards.
- **Caught by:** the manager, reading the filled prompt whole.
- **Effect:** none: nobody had it. One more commit, and the pull request's run began anew.
- **Correction:** revision 2.
- **Prevention:** a prompt's sentences on what the manager did are written last, from the record, and checked against it by the same reading that checks the placeholders.

### AM18-34 — The row of the item that had changed was not read (notion)

- **What happened:** "Pasted in both" changed M10's state. The sync after it wrote Implementation Control, the inventory and AC2's row. M10 was done already, so nobody opened its row.
- **Caught by:** Dev Manager 10, who read the rows by ID.
- **Effect:** for about three hours one row asked Nathan for something that he had done.
- **Correction:** the row, on 27 December 2026; the handoff's branch line, with C1's verification.
- **Prevention:** PF02-R11 stands: when a status changes an item, that item's row moves in the same sync. The search for old values after a sync also covers the Work Register, by a query for the old words over every row, and not the one page alone.

### AM18-33 — "But for one thing" was a sum nobody had made (accuracy)

- **What happened:** the manager read the code, ran the tests and made 17 reversals, all caught, and wrote that the change does what the brief asks but for one thing. A reversal shows that a test holds what it names. It does not show what no test names: no answer had been taken away from a pause, nobody else had changed anything before a repeat, and no two answers had come from two moments.
- **Caught by:** AC2-A's exact-head review, by probes of exactly those three kinds.
- **Effect:** none on anybody: nothing is served, and the review stands before the merge for this. The Dev Manager would have read a wrong sentence.
- **Correction:** the record says so in its last section. The probes are made again by the manager, and agree with the review.
- **Prevention:** a verification gives no sum. It lists what was tried and what was not. For a client that sends commands, the manager's own probes include, for each kind of command, a lost answer, a change by somebody else before the repeat, and two answers from two moments. Proposed as a sentence of PF02-R54 (DM-136).

### AM18-32 — The same count, a third time (accuracy)

- **What happened:** the text for the scorer was written after the prompt, as AM18-27 asks, and most of its numbers had been counted. One had not.
- **Caught by:** the manager, a minute after sending.
- **Effect:** none on the choice of a session that can be seen: nine for ten. The reading stands as made, and the prompt's header says so.
- **Correction:** the note in the header.
- **Prevention:** a rule that is only remembered failed three times. From the next prompt on, the numbers of the text are listed first in the command that sends it, each beside the output that counted it, and the text is sent by the same command only after that.

### AM18-31 — Two rules for one state, and no way out (completeness)

- **What happened:** D3 of AC2's brief opens the first open step, and also says that something which lapses later brings the member's own page. The brief did not walk a member of a year through a refused photo, who meets both rules. Nor did it ask what happens to the sign-out on the page that sign-up's pages replace.
- **Caught by:** Dev Manager 10.
- **Effect:** none: AC2-A has no prompt yet. As written, that member would have landed on the last step of sign-up, with no way to their own page, and nobody could have signed out while signing up.
- **Correction:** the Dev Manager's words in D3, D11, D15 and two checks.
- **Prevention:** PF02-R14 stands ("the whole route, from each entry to each answer"). A rule for where the app opens is walked with a new person and with an old member through each thing that can go missing.

### AM18-30 — "Hides nobody", from one of the two places that decide it (accuracy)

- **What happened:** the sentence was drawn from SV2's brief and the recompute, which leave the profile's state as it is. Discovery has a check of the consent of its own, and a case of the proof holds it.
- **Caught by:** Dev Manager 10. It had stood in the carried-items file since 26 December, through DM-132.
- **Effect:** none on what the page shows, since it claims neither. AC3 could have been built on it.
- **Correction:** D3, the carried-items file, and a line for AC3.
- **Prevention:** PF02-R14 stands: every reader of the row is searched for. A sentence that says who sees a member reads `glow_discovery/predicates.py` first.

### AM18-29 — One package asked, and not the one that serves (completeness)

- **What happened:** the brief's D1 names Django's support as the limit on the version. Nobody asked what the other packages declare. Gunicorn's own list ends at 3.13, in the pinned release and in the newest.
- **Caught by:** M10's exact-head review.
- **Effect:** none on the merge so far: it works on 3.14 in every run. Nathan and the Dev Manager chose the version without this fact, so it goes to the Dev Manager with DM-135.
- **Correction:** the record's "Limits", the brief's "Sessions" and an entry for the served runtime, before stage 2.
- **Prevention:** PF02-R14 stands: what a package supports is read in the installed package. A brief that moves an interpreter reads that line for each package that serves.

### AM18-28 — "Read by nothing", and two lines let through (accuracy)

- **What happened:** the verification looked for a job or an install that reads `requires-python`, found none, and wrote "nothing". The tool that the same change brings in reads it. The same verification says that the manager read the record whole. It does not list the sentences that it had not held against anything, and two of those were wrong.
- **Caught by:** M10's exact-head review.
- **Effect:** none on the merge: each is a nit. The first wrong line also stood in the review's prompt, as a question.
- **Correction:** the three lines of the record, each marked.
- **Prevention:** PF02-R54 stands, and AM18-26's list of the sentences checked was not made here. "Nothing" and "only" are searched for in the session's own lines before a verification is written.

### AM18-27 — The same count, sent before it was made (accuracy)

- **What happened:** the manager wrote M10's text for the scorer from its notes, and counted the files by the owned paths a minute later. AM18-24's prevention says to count first.
- **Caught by:** the manager, on writing the prompt's header.
- **Effect:** none on the choice of a session. The reading for M10 was made with 80 for 60, stands as made, and is noted beside it.
- **Correction:** the note in the prompt's header and in the uses row.
- **Prevention:** PF02-R53 stands. The text for the scorer is written after the prompt and not before it, with each number copied from the output that counted it.

### AM18-26 — "No sentence was found" was not a list of the sentences read (accuracy)

- **What happened:** the verification held four claims of C2's record against the code, and then wrote one sentence about all the others. It did not say which ones it had not checked, as PF02-R54 asks.
- **Caught by:** C2's delta review.
- **Effect:** none on the merge: each is a nit.
- **Correction:** a note in the sentence itself; the README's words; the rest carried.
- **Prevention:** PF02-R54 stands. The verification lists the sentences it checked, one by one, and writes nothing about the rest but that they are unchecked.

### AM18-25 — A rule for measuring that chance alone would meet (completeness)

- **What happened:** the manager set out how four more runs would be judged: many commands, two figures for each, two pairs of runs. It gave thresholds that looked strict, and did not ask how often runs with no difference would pass them, or whether a difference of the size that it had just read in the code could be seen.
- **Caught by:** Dev Manager 10, by simulating the rule.
- **Effect:** none: nothing was run. As proposed, it would have cost an hour, and most likely a correction that nobody could name.
- **Correction:** DM-134: SV2-S merges, and M11 begins with a measuring on one side alone.
- **Prevention:** a rule that judges runs by a count is tried on made-up results with no difference before it is proposed. The sentence for PF02-R56 goes to the Dev Manager with the next consultation.

### AM18-23 and AM18-24 — Two figures written before they were counted (accuracy)

- **What happened:** the manager turned a review's "account-lock timeouts" into "their 5 seconds" from memory of the worker's setting, and carried it into a consultation and a later item's entry. And it wrote the number of files into the scorer's text from the list in the session's report, which it had not counted.
- **Caught by:** the manager, by a measured time that did not fit, and by the count for the prompt.
- **Effect:** none on a decision. DM-133's answer names no figure of its own. The reading for the delta review was made with nine for ten, and stands as made.
- **Correction:** the record, with a note in the line itself; M11's entry; DM-134's section 1. DM-133's text stays as it was sent.
- **Prevention:** PF02-R53 stands: a limit is read in the code that sets it, at the head, for the connection that met it; and the command that counts runs before the scorer's text is written.

### AM18-20 to AM18-22 — What SV2-S's review found in the manager's own work (completeness, accuracy)

- **What happened:** the brief moved the meaning of an answer into a setting that staff can publish, and asked what a publication does to a member's rows, not what it does to two members who meet afterwards. The prompt settled a case that the brief had left open, against the rule beside it. And the verification named the cases it had run, but not the record's sentences and the case's own claim that it had not held against the code.
- **Caught by:** the exact-head review.
- **Effect:** none on anybody: nothing is served. One more correction and a second review.
- **Correction:** DM-133, then correction C2.
- **Prevention:** PF02-R14, R59 and R54 stand. For a setting that says what stored values mean: walk two members through a publication, one who answered before it and one after. For each "(this prompt)": name the rule beside it, and ask whether they agree.

### AM18-19 — Two bullets that no sync read (follow-through)

- **What happened:** the page's lead and its list of next steps were kept right, and the two bullets below them that say the same were not opened. The search for old values left out the item's own state, though PF02-R11's check lists it.
- **Caught by:** App Manager 18, when the Dev Manager's edit of "Next items" made it read the line.
- **Effect:** for about four hours the page said two things about SV2-S. Nathan's messages and the handoff were right.
- **Correction:** both bullets, in the same sync.
- **Prevention:** PF02-R11 stands. The read-back prints the end of "Phase" and the current item's words in "Next items" each time, and they are read, not searched.

### AM18-18 — The next label, left behind in one of its homes (follow-through)

- **What happened:** three batches recorded the Dev Manager's answers and moved the next label in the handoff. The session's own row in the review log says it too, and stayed at BQ.
- **Caught by:** App Manager 18, two batches later.
- **Effect:** none: each relay message named the right label.
- **Correction:** the row.
- **Prevention:** PF02-R02 stands. The search for a consultation's records includes "labels start at".

### AM18-16 — A question about a page, asked without reading the page (completeness)

- **What happened:** the manager put two ways to the Dev Manager for a set that a member chose, and recommended the one that lets a later answer move it, since "a page can hardly explain" the other. The brand's copy for that very page, approved by Nathan the same day, says in one line that the member's own choice stays. The manager had read the brand's report and carried its open points, and did not look in the drafts for what the page says.
- **Caught by:** Dev Manager 10, in DM-132.
- **Effect:** none on the code. Followed, it would have made an approved line untrue.
- **Correction:** DM-132's words, and correction C1.
- **Prevention:** PF02-R59 stands. Before a consultation says what a page can or cannot tell a member, search the brand's approved drafts for that page and name the line, or say that there is none.

### AM18-14 and AM18-15 — Two lines in Notion that no check read (accuracy)

- **What happened:** the listing's time was typed a minute ahead of the clock. And the line that gives the register copy's range was left at OD-110 by the syncs that added six directions.
- **Caught by:** App Manager 18, both.
- **Effect:** a wrong time for under a minute; a wrong range from the first of those syncs until OD-117's.
- **Correction:** both lines, in Notion.
- **Prevention:** PF02-R01 and R11 stand. R11's search for old values starts with "OD-01 to", "AM18-01 to" and "Labels".

### AM18-13 — A question to Nathan that was the manager's own (process)

- **What happened:** a stray pull request stood open and could be merged with one click. The manager saw that nobody needed it, and asked Nathan whether it may close it.
- **Caught by:** Nathan: *"that is up to you, you are the process manager"* (OD-117).
- **Effect:** one more thing for him to answer, and two minutes in which the pull request stayed open.
- **Correction:** closed; OD-117 recorded.
- **Prevention:** PF02-R45 stands, and OD-117 widens what it is for: what can be undone and touches only how the work is run is done, and then reported in one line.

### AM18-10 — A merge that nobody was named for (process)

- **What happened:** the brand's first request told its session not to merge its pull request in the private documents repository, and did not say who does. The session's report then asked Nathan to merge it.
- **Caught by:** App Manager 18, on reading the report.
- **Effect:** a step on GitHub reached Nathan, against OD-58. The pull request was merged by then.
- **Correction:** the second request told its session to merge its own pull request once Nathan had approved, and it did.
- **Prevention:** PF02-R45 stands. A prompt that ends in a pull request says who merges it, and never leaves it open.

### AM18-08 and AM18-09 — A brief that skipped its own rules' searches (completeness)

- **What happened:** the manager wrote SV2-S's brief in the same turn as it applied 89 pairs of words, and ran neither search that its rules ask for. For the contract it printed each definition with its first 1,500 characters: `OwnProfile`'s rule on a visible profile stood after them. For the carried entries it read the section made for this item alone. For the earlier tests it searched for the old answers, and not for who makes the suites' members.
- **Caught by:** Dev Manager 10, in DM-131, by a trial on a copy and by the rule's own search.
- **Effect:** none on the code. The prompt was not written yet.
- **Correction:** DM-131's words, in the brief's revision 2. For the prompt the manager ran both searches.
- **Prevention:** PF02-R14 and R30 stand. A definition that a design relies on is read to its end, and never through a cut. The two searches are run before a brief is sent, and the brief says what they found.

### AM18-07 — A brief that told the server's answers from their names (accuracy)

- **What happened:** for AC2's table of answers the manager read the writers that give each code, and not what brings a code about: `settings_store.py` for `policy_unresolved`, and the recompute, which moves a profile's version by itself. For the birth form it read that a date under 18 marks the details `missing`, and that none is left after one correction, each in its own place, and never put the two together. It weighed the late question on whom a person wants to see by the viewer's side alone, though the rule works both ways.
- **Caught by:** Dev Manager 10, in DM-130, before any prompt.
- **Effect:** none on the code. Built as written, a mistyped birth date could have ended a sign-up for good.
- **Correction:** DM-130's words, in the brief's revision 2.
- **Prevention:** PF02-R14 stands. For a table of answers: for each code, the search for every place that raises it, and one line on what brings it about. For a form that closes: the walk from each state that closes it back to a state that opens it.

### AM18-06 — A correction that its own entry said was complete (follow-through)

- **What happened:** the manager searched the repository for "not in the app", read the hits, corrected the record and DM-129, and wrote that the brief was corrected too. It had changed other lines of the brief, and not those two. It did not search again after the last edit, or search Notion. In the same way, the Notion sync at its start did not search the Dev Manager page for its predecessor's name.
- **Caught by:** Dev Manager 10, in DM-129 (BP5, BP6, BP10).
- **Effect:** none on the merge. Two false sentences in the brief, one in Notion, and one entry of this log that said more than was done.
- **Correction:** DM-129's words, and both Notion pages.
- **Prevention:** PF02-R02 stands: the search is run again after the last edit, and prints nothing. R11's search covers the Dev Manager page as well.

### AM18-05 — Three sentences stronger than what was shown (accuracy)

- **What happened:** the manager passed the session's sentence that ten repeats show the race closed, and gave the same repeats to the Dev Manager as evidence. It had itself measured the failure at once in 67, so ten repeats without the fix would pass in 86% of trials. It wrote "the app is not at fault" from counts that a fault of the app at that place would leave too. And its sentence in the CI policy named the usual output of the new line, not all of it.
- **Caught by:** C3's delta review, before DM-129 was sent.
- **Effect:** none on the decision: other evidence shows the fix, and the review found no other cause.
- **Correction:** the record, DM-129, the brief and the CI policy.
- **Prevention:** PF02-R51 stands. Before repeats are called evidence for a rare failure, work out how often they would pass without the fix.

### AM18-04 — A consultation that asked for what its charter excludes (process)

- **What happened:** the manager wrote DM-129 to spare Nathan a session, and recommended the Dev Manager's read in place of C3's review. It had not reread the charter's "Verdicts", or how P06.1's flake fix was accepted.
- **Caught by:** App Manager 18, on reading the charter for the relay message.
- **Effect:** one push and one sync of records that said DM-129 was going to Nathan. The message was not given.
- **Correction:** C3's delta review prompt goes first; DM-129 loses that question and waits.
- **Prevention:** PF02-R31 stands.

### AM18-03 — A comment that describes what a change alters (accuracy)

- **What happened:** C3's prompt lets the session change the scripts of two steps, and its sweep looked for the readers of what they print. It did not look for the comment above another step of the same job, which says what is shown when an output is withheld, or for the CI policy's sentence on the same.
- **Caught by:** C3's session, for the comment, which it left, as its lines asked, and reported; the manager's verification, for the policy.
- **Effect:** one comment on `main` that is a little short, until the workflow's next change. None on what the job does.
- **Correction:** the policy's sentence, before its merge. The carried-items file has the comment.
- **Prevention:** PF02-R25 stands. The sweep for a change to a job reads that job's comments and its paragraph in the CI policy whole, and the owned lines include the ones that describe the change.

### AM18-01 — "In the same way", for two waits of different length (accuracy)

- **What happened:** the manager found that a sign-out without a name now waits for the store, and compared it with one that has a name by reading both paths. It did not count what each waits for, and wrote "in the same way" in the record and in the review's prompt.
- **Caught by:** C2's delta review, by a store that takes ten turns for each operation: turn 51, against turn 11.
- **Effect:** none on the decision: the review reads it as a limit too. The record made the limit look smaller than it is.
- **Correction:** the record's section on the review, and P09.2's entry.
- **Prevention:** PF02-R51 stands. A comparison of two paths gives the figure for each.

## App Manager 17

### AM17-28 and AM17-29 — A test whose steps never overlapped, and a count (accuracy)

- **What happened:** App Manager 17 tried a change for C2 and tested it with random sequences. The test let each step end before the next began, and neither the trial's file nor the consultation said so. It also gave the folder's tests as 102.
- **Caught by:** Dev Manager 10, DM-128, by a test that starts a step and goes on, and by counting.
- **Effect:** none on code: no prompt had been written. As proposed, C2 would have left three ways to two open entries, and could have left a signed-in person unstored where today's code stores them.
- **Correction:** C2's prompt has the Dev Manager's rule, cases and test. Recorded by App Manager 18.
- **Prevention:** PF02-R54 has a sentence for it, in the Dev Manager's words: a test that finds nothing is reported with what it never does, such as two steps at once.

### AM17-27 — A standing rule made from one request (accuracy)

- **What happened:** Nathan wrote *"you didn't give me a typesafe score. give me the score"* of DM-128's relay message. The manager took it for a rule about every such message. It wrote OD-108 "In force", changed the manager workflow, PF02-R68 and the next-manager start prompt, and logged the missing reading as its mistake, all in the handover commits (`437ba584`, `22563fab`).
- **Caught by:** Nathan's next message, at 01:54 UTC on 26 December: *"nevermind I see it's a dev manager prompt"*. App Manager 17 passed it on after the handover, and App Manager 18 read it in that session's transcript.
- **Effect:** three governing or start texts and Notion said a wrong rule until App Manager 18's first records batch. DM-128 itself is not changed by it.
- **Correction:** App Manager 18's first records batch: OD-108 is marked withdrawn, and the three texts are as they were. This entry replaces the first AM17-27, which called the missing reading a mistake; it was none.
- **Prevention:** PF02-R50 stands: a reading that adds a scope to his words cites the record it rests on. A request about one message is answered for that message.

### AM17-24 to AM17-26 — An exception that hid the fault, a count, and a pattern without its tests (accuracy, completeness)

- **What happened:** the manager's random test of the custody code met the fault that C1 left, two open entries at once. The manager took each such run for a case that the prompt accepts, wrote an exception for it, and reported that nothing broke (AM17-24). The review prompt gave a count from memory (AM17-25). And the implementation prompt named a job as the pattern without looking for what tests it (AM17-26).
- **Caught by:** AC1-B's exact-head review; the count by the manager.
- **Effect:** the record claimed more for C1 than was so, for five hours, and the review corrected it before the merge. The fault itself is safe: it signs out a person who has just signed in. The new job's order is right today.
- **Correction:** the record says so at the claim; C2 closes the order on every path and adds the tests.
- **Prevention:** PF02-R25, R53 and R54 stand. An exception that a test of the manager's own needs is written into the record as what the test did not look at, and each run that it excuses is traced to its cause first.

### AM17-20 to AM17-23 — Two times, two claims and a sweep (accuracy)

- **What happened:** a listing's time was written from an estimate, twice (AM17-20). A test's name was taken for what the test does: "text at 200%" left the titles as they were (AM17-21). A check promised "any point", while the design it checks has one write before which nothing is stored (AM17-22). And a stale sentence, reported in one file, was not looked for by its own words in the others (AM17-23).
- **Caught by:** the manager's read-back; and AC1-B's session, for the other three.
- **Effect:** the two times stood in Notion for minutes. AC1-A's screens do hold with the titles in, by two runs. The brief's check 6 stands as written until the Dev Manager's words replace it. The CI policy said something untrue of the discovery suite's key for a day.
- **Correction:** AC1-A's record says what the case did not show, and AC1-B C1 closes it; the CI policy is corrected; the pre-merge read is asked for check 6's words.
- **Prevention:** PF02-R01, R03, R51 and R54 stand.

### AM17-17 to AM17-19 — Three faults in what was carried from AC1-A's review (accuracy, completeness)

- **What happened:** in the turn that recorded the review, the manager wrote six points into later items' lists and one row into AC1-B's table. It described the failed pause from the sample store alone (AM17-17). It chose the items from memory of what each builds, and not from PF01 §8 (AM17-18). And it added a check to a test without running it (AM17-19).
- **Caught by:** Dev Manager 10, DM-127, by reading the server's operation and PF01 §8, and by making the change on a copy.
- **Effect:** none: AC1-B, AC2 and AC3 have no prompt yet. Left as they were, AC1-B would have stopped, and the real profile could have told members that they were hidden while others saw them.
- **Correction:** the Dev Manager's words, in the brief, the carried-items file and AC1-A's record.
- **Prevention:** PF02-R14, R25 and R30 stand. A row that asks a later session for a check is a change like any other, and is tried on a copy first (R25, step 4).

### AM17-16 — A reason about Android, from memory (accuracy)

- **What happened:** AC1-A's prompt told the session to set no `fontWeight` beside a bundled typeface, and gave a reason that holds for typefaces built into the app, and not for ones loaded as it runs. The installed source says so in a comment of its own (`ReactFontManager.kt`, `getTypeface`).
- **Caught by:** AC1-A's exact-head review.
- **Effect:** none on what the app does. A comment in `src/theme/type.ts` gives the false reason.
- **Correction:** the comment goes to AC1-B, whose owned paths gain the file.
- **Prevention:** PF02-R14 stands: a mechanism named in a prompt is read in the installed source first, a platform's included.

### AM17-13 to AM17-15 — What AC1-A's prompt got wrong (accuracy, completeness, process)

- **What happened:** the manager put the brief's "whose profile is paused" into the app's own terms from the saved state, although it had read that the store keeps a second mark from the press until a pause is saved (AM17-13). It left one test out when it copied its notes of the sweep into the prompt (AM17-14). And it put the reading into the header as the skill prints it, with a word that Claude Code acts on wherever it stands in a pasted message (AM17-15).
- **Caught by:** AC1-A's session, in its report.
- **Effect:** the bar's gap is reproduced, and correction C1 closes it before the review. The missed test changed nothing: the session left it alone. The mode cost Nathan the work of eight agents, who found one real fault.
- **Correction:** C1; the brief's D5 gains the sentence.
- **Prevention:** PF02-R14 and R25 stand. The manager workflow's step 3 gains a sentence for AM17-15, and C1's prompt has it: the words of the reading ask for nothing. PF02-R68 names it.

### AM17-08 to AM17-12 — Five gaps in AC1's brief, found at its first read (accuracy, completeness)

- **What happened:** the manager wrote AC1's brief in the turn that closed SV2-L2. It read the app's layout, its store, its style file and the server's identity suite, and tried the web export. It did not search the app for the other places that hold a colour, a style, a sample or the mode (AM17-08, AM17-09), the workflow's tests for the gate's list (AM17-09), or the carried-items file for each owned file's name (AM17-10). It wrote what the screen does after a failed code from the contract guide, and did not read the resend route (AM17-11). And it did not set the sentences on the bar, or those on a refresh, beside each other (AM17-12).
- **Caught by:** Dev Manager 10, DM-126, BM2, BM4, BM7 and BM9, by reading the code and by running the gate's test with a fourteenth job.
- **Effect:** none on code: no prompt had been written. As it stood, AC1-A could not have restyled some screens, AC1-B would have stopped on a test that it could not change, and its screen could not have been built.
- **Correction:** the Dev Manager's 45 pairs of words, in revision 2 and in the carried-items file.
- **Prevention:** PF02-R23 gains a sentence: a brief's owned paths come from a search for what changes, over the whole component. PF02-R30 gains two: the search of the carried-items file is by each owned file's name, and an entry that is sent on is written under its new item in the same batch. R14, R18 and R51 stand as they are.

### AM17-07 — A repaired sentence that no longer said what the old one did (accuracy)

- **What happened:** on `main` the contract guide says "nor does the first birth date". SV2-L2 made it "nor do the first birth details", which N3 found too wide. The manager narrowed it to "on the date that `OwnAgeState` holds", and compared the new words with the code, not with the sentence they replaced.
- **Caught by:** Dev Manager 10, DM-125, BL4.
- **Effect:** none on code; `data-model.md` had the fact right. The guide was wrong on the pull request only.
- **Correction:** BL4's words.
- **Prevention:** PF02-R54, whose rule now has a changed sentence read against what it said before, in the Dev Manager's words (BL3).

### AM17-06 — Two findings explained by one path each (accuracy)

- **What happened:** the manager ran S1 at a setting of 1 and of 3, saw the same refusal, and gave it one reason, a third chart at launch. It did not ask which rule refuses at each. At launch the count alone does, by OD-103; above 1 it is DM-120's rule, for the age. For N1 it ran the old command at 1 and at 2, and not after support's lift, where at 1 it is applied and takes the correction that the lift gave back.
- **Caught by:** Dev Manager 10, DM-125, BL1 and BL2, by running both.
- **Effect:** the decision stands. N1's deadline would have been too late: the console's lift, and not only a higher number, needs it closed. Nobody can reach it today, since the lift has no route.
- **Correction:** BL1's and BL2's words. The manager ran both again, with the same result. The record's row on N1 is corrected.
- **Prevention:** PF02-R51 as it stands. A statement that nothing is lost is tried after each command that changes the count, support's included.

### AM17-05 — A repair said to be written down that was not (accuracy)

- **What happened:** the consultation speaks of N2 and the scans' bare digits together, "with the repair written down". The review tried a repair for N2 only, and the carried entry has only that one.
- **Caught by:** Dev Manager 10, DM-125, BL5.
- **Effect:** none. The next session would have had to find one.
- **Correction:** BL5's words give the scans' repair.
- **Prevention:** PF02-R51 as it stands: a sentence on two things is checked for each.

### AM17-04 — A diff command given and not run (accuracy)

- **What happened:** DM-125 asks for "the words since your last read" by a diff from `987da3f`. That is the Dev Manager's report commit, on its own branch, whose tree has not had the manager branch's changes. The manager had not run it.
- **Caught by:** Dev Manager 10, DM-125, which read from `2d3fbc8` in its place.
- **Effect:** none on the read. It cost the Dev Manager the finding of the right commit.
- **Correction:** the next consultation gives the diff from the manager-branch commit that the Dev Manager last read, which its report names: `c076778` for DM-126.
- **Prevention:** PF02-R20 as it stands, for a consultation too: each command in it is run before it is given, and its count of files read.

### AM17-03 — Two of a session's sentences passed without the code beside them (accuracy)

- **What happened:** the verification read SV2-L2's record and guides whole, for sense and against the brief. It did not set each new sentence beside the line it speaks of. The record's row on an expired key was the session's own finding for the review, and the manager did not test it. The contract guide's "nor do the first birth details" is contradicted by an offline test in the same change ("another date, 1 left").
- **Caught by:** SV2-L2's exact-head review: N1, on PostgreSQL, and N3.
- **Effect:** none on code. At one correction the old command is refused, until support has lifted the limit (AM17-06).
- **Correction:** the guide is corrected, the record's row is marked, and N1 is carried to P07 with a warning in `configuration.md`.
- **Prevention:** PF02-R54 gains the step: each sentence that a session adds to a guide, and each row of its own list for the review, is read against its code line before the verification is written.

### AM17-02 — A count that came to hold more, and a reader of it that nobody named (accuracy)

- **What happened:** SV2-L2 widens one count, from corrected dates to corrected birth details. `corrections_left` reads that count for a second purpose: after a date under 18, an account with a correction counted cannot return by itself. The brief says of those rules "All of it stays". App Manager 16 wrote that in revision 1; App Manager 17 kept it in revision 2, listed `corrections_left` in the prompt's sweep, and verified the code. None of the three says what that reader now does.
- **Caught by:** SV2-L2's exact-head review, S1, on PostgreSQL with both versions.
- **Effect:** no code is wrong by the brief's words. A consequence for members went unstated, to the Dev Manager in DM-124 and to Nathan.
- **Correction:** stated in the brief's revision 3, both guides, and AC2's and P07's entries. The decision goes to the Dev Manager in DM-125, and Nathan is told.
- **Prevention:** PF02-R25's first step gains a sentence: where a count, a state or a setting comes to hold more or less, each place that reads it is listed with what it now does, one whose code does not change included.

### AM17-01 — A percentage told before it was counted (accuracy)

- **What happened:** the manager compared SV2-L2's composed run with three earlier ones by a script that printed each total. It wrote "about 28% slower on the same 54 cases" to Nathan from those totals. The script had left out the concurrency run's own two cases, so 52 are compared; and against the three runs one by one the range is 27 to 34 percent.
- **Caught by:** App Manager 17, by a command that counts both, run for the record.
- **Effect:** none. It was a line on the way, and no decision rested on it.
- **Correction:** the record and the review's prompt have the counted figures, and Nathan was told in the next message.
- **Prevention:** PF02-R53 as it stands: the command that counts runs, and its output is read, before a figure is told to Nathan, in a line on the way too.

## App Manager 16

### AM16-29 — A reading of his words, written as settled (accuracy)

- **What happened:** Nathan limited birth details to one correction (OD-103), and minutes later left what depends on HDE to the integration (OD-104). The manager joined the two and wrote that the limit is "built with the integration". The message to him said that this was a reading he could change, and so did the register's row. The brief's proposed words, the P11 plan, the carried-items file twice and OD-64's row did not.
- **Caught by:** Dev Manager 10, who read OD-104 as covering what depends on HDE alone, and put both views to him.
- **Effect:** none on code. AC2's birth form would have been written against a limit that the server did not have.
- **Correction:** OD-105, PF01 1.24, and the words in each place.
- **Prevention:** PF02-R50 as it stands. A direction that says "some of these" is applied to each thing by its own test, here whether it depends on HDE, and a doubt is asked in one line.

### AM16-28 — A sentence that its neighbour contradicts, and a home that was not there (accuracy)

- **What happened:** the proposed bullet for D5 gave a rule for the key and then broke it, and named one thing left out where the manager's own carried entry named two. And the record's threat model sent one way to learn bands to two homes without a look at either.
- **Caught by:** Dev Manager 10, in DM-123.
- **Effect:** none. The next developer would have read the rule and not the gap.
- **Correction:** the Dev Manager's words, in the brief, the carried entry and `keys.py`'s docstring (C1).
- **Prevention:** PF02-R51 as it stands. "It is X's" is written only after X's entry is open and says it.

### AM16-27 — A limit named by what it counts, and not by what it leaves (accuracy)

- **What happened:** D8 measures how many invented birth dates a person can try. It says "One account can use two dates at launch (SV2-L)". True of dates. But a chart comes from the date, the time and the place, and `count_correction` looks at the date alone. The manager had written SV2-L's brief too, whose limit is on the date, and did not set the two side by side.
- **Caught by:** SV3-P's exact-head review, by reading and with a probe on the database.
- **Effect:** none yet. The sentence is there for C17's answer and for P11, which would have taken two for the number.
- **Correction:** the brief's D8 and the P11 plan, with DM-123's words.
- **Prevention:** PF02-R51 as it stands. A limit cited as a bound is followed to what it leaves uncounted, in its own code.

### AM16-26 — A list of commands that the prompt's own addition had to extend (completeness)

- **What happened:** the prompt asked for the new command in `pointers.one_order_in_every_transaction`, a case that runs early and leaves the command's stored record. `digests.keyed_and_not_reproducible_without_the_key` runs later, and compares the kinds of command it finds with `COMMAND_OPERATIONS`. The prompt's sweep searched for the settings, the routes, the tie-break and the kinds of write, and not for the operation's name beside the others'. It also told the session to stop at any assertion on custody or privacy, and this list is near one.
- **Caught by:** the implementation session, which extended the list, left the assertion as it was, and put it first in its report.
- **Effect:** none. One more kind of digest is held to be keyed.
- **Correction:** confirmed in the record, "Manager verification of SV3-P".
- **Prevention:** PF02-R25 as it stands. Its search for a new command takes an existing command's own name (`filters`, here) through the suites, since each list that names one is a list the new one may join.

### AM16-25 — A plan's entry that asks for the opposite, and a rule kept in the trial only (completeness)

- **What happened:** the brief's D2 sorts 100 people drawn at random. The P11 plan's entry on the same 100 asks P11 to show that "the selection takes the best bands first". The manager had searched the carried entries by each owned file and by "SV3-P", and not the P11 plan by the design's own words. Also, the trial's code refused a save with no number one, and the brief's text did not carry that rule. And it gave no way to clear a set, in a closed payload that a later change would have to reopen.
- **Caught by:** Dev Manager 10, in DM-122 (BI2, BI5).
- **Effect:** none. Without BI2, a member with no number one could have hidden everyone who has one and never been hidden.
- **Correction:** its words, by script.
- **Prevention:** PF02-R30, which gains a sentence: the search for due entries also uses the design's own words, for an entry that the design answers or contradicts. And a rule that the trial's code enforces is written in the brief (R14 as it stands).

### AM16-24 — Three claims stronger than the design (accuracy)

- **What happened:** D5 argued that a fixed order tells less than new draws. The manager had pictured someone who asks again and changes nothing. Someone who changes their priorities learns every band's edge from one page for each category. D8 called the limit on changes something that slows the zero rule's disclosure, and gave the case of nine zeros in one save without following it: four saves give everyone's number one. "No other control leaves people out" was written of the priorities and reads as a claim about the app.
- **Caught by:** Dev Manager 10, in DM-122, by trying the first two on made-up crowds.
- **Effect:** none. As written, the order would have shown more than the draw it replaced, once bands are real.
- **Correction:** its words, by script; the order's key covers the member's own ten.
- **Prevention:** PF02-R51 as it stands. For a claim about what a design tells someone, the path to trace is that of a person who changes what they can change, and compares.

### AM16-22 — A rule given without its condition (accuracy)

- **What happened:** the brand's interface standard says, "A weight of 0 excludes people who put that category first." The manager had the sentence on screen, and wrote in the brief "a weight of 0 that leaves people out", in DM-122 "0 leaves people out there", and to Nathan "It says a weight of 0 hides people". From that it called the two in conflict, and sent the point to AC3 as a thing for later. The full rule fits beside OD-87's fit: 0 keeps the category out of the order, and hides those whose number one it is. Glow Story states it as a key rule of the product. The brief cited neither Glow Story nor HDE's PF14 §11.1, though the evaluation behind OD-87 names the second in the row that asks what 0 means.
- **Caught by:** Nathan: "Yes a weight of zero in the highest prioritized category hides people".
- **Effect:** none on code. DM-122 was replaced before Dev Manager 10 read it. The rule changes who may see whom, so found later it would have reopened the slice.
- **Correction:** OD-102; the brief's revision 2; PF01 1.23; the carried entry for AC3.
- **Prevention:** PF02-R59, which gains a sentence: a rule is given with its condition, in its source's own words. And where a brief takes one side of two sources, the message to Nathan says so as a choice, not as a thing for later.

### AM16-21 — A claim corrected in two homes, with a third not searched for (completeness)

- **What happened:** C1's review named two guides that say an account comes back "once at most" and leave out a lift given earlier. The manager mended both and wrote "Done here". It did not search for the claim's words, so `glow_profiles/staff.py`, line 28, "a lift never brings back an account that entered a date under 18", stayed unnamed.
- **Caught by:** Dev Manager 10, in DM-121 (BH4).
- **Effect:** none. It is a docstring, and P07 opens the file.
- **Correction:** the carried entry names it. A search of the code, the contract, the guides, the brief and the plans for the claim's words finds no fourth home.
- **Prevention:** PF02-R03 as it stands: for a claim found false, its own words are searched in every docstring and document before any place is treated as the last.

### AM16-20 — A rule for P11 with a wrong ground, and a case it does not cover (accuracy)

- **What happened:** the manager wrote B6's entry from the first review's words: migrations 0007, 0009 and 0012 are not reversed after a publication, since "an applied seed does not change". It had not read `docs/operations/migration-plan.md`, "Amending an unapplied migration". Then it added C1's review's N3 to the entry with "It says so of 0015 and 0016 too". N3 happens before any second publication, so the rule named does not stop it.
- **Caught by:** Dev Manager 10, in DM-121 (BH1). It had approved the first half in DM-120, and says so.
- **Effect:** none: P11 has not begun.
- **Correction:** BH1's words, by script.
- **Prevention:** PF02-R14 as it stands: before a consultation or an entry rests on a rule, the rule's own text is read. And a case added to a rule is tried against the rule's words.

### AM16-19 — "D1 to D8 as written", where two of them conflict (accuracy)

- **What happened:** DM-119's conditions BF1 and BF2 went into the brief by script, each old passage found once. BF1 has an account that entered a date under 18 with no correction left stay out until P07 decides. BF2 lets the console raise the corrections from 1 to 3, and D2 applies a new version to what is already counted. So a publication brings such an account back. The implementation follows both sentences, and its own test expects the raise to give a correction. The manager's verification read each decision against the code, found each one there, and wrote "as written". It also read the sweep's step, and did not ask what a publication between its read and its statement would do.
- **Caught by:** SV2-L's exact-head review, F1 and F2, both shown on a database.
- **Effect:** no harm: nothing is merged. A correction session and a second review follow.
- **Correction:** the record's sentence is withdrawn; DM-120 settles the forms.
- **Prevention:** PF02-R18 as it stands, a disposition and its governing text agreeing "part by part", read across conditions too: when a report's words go in by script, the brief is then read whole, each new sentence against every other that names the same number, state or setting. And a verification that says "as written" is a claim under R51.

### AM16-17 — "Today it runs none of the three" (accuracy)

- **What happened:** SV2-L's prompt asked for `adult_check`, a birth input and the new read to join one profile case, and said that the case ran none of them. The manager had searched the case's lines for the names. The case calls `ready_member` inside its watched block, and that helper runs the first two.
- **Caught by:** SV2-L's implementation session, which says so in its record.
- **Effect:** none. The session names and checks all three.
- **Correction:** the record's "Manager verification of SV2-L".
- **Prevention:** PF02-R51 as it stands: *none*, like *every*, only after the calls are followed, a case's helpers included.

### AM16-16 — A brief that broke the contract's closed-payload rule and named no carried entry (design)

- **What happened:** SV2-L's brief, revision 1, had the member's counts added to `OwnFieldValue` and `OwnAgeState`, and called them "additions to answers only". Both are closed payloads, and `docs/architecture/production-contracts.md` says that every addition to one needs a new negotiated contract version. The manager had read the two definitions, seen `additionalProperties: false`, and not the rule. The owned paths left out `views.py`, `urls.py`, `glow_api/telemetry.py` and the contract's corpus and tests. No carried entry was named, though at least four files the item changes have one due.
- **Caught by:** Dev Manager 10, in DM-119 (BF4, BF10).
- **Effect:** none on code. The design of one decision changed, and the brief took a second revision it would have needed anyway.
- **Correction:** DM-119's words, applied by script in revision 2. The manager then tried the change on a copy and searched the carried items by each owned file. It found one more carried entry, one earlier case that passes a limit, and one test that bars an import the brief needs.
- **Prevention:** PF02-R14 as it stands, the rule's text and not only the DTO's; R23 as it stands; and R30, which now says that the brief already lists the entries when it goes to its first read. The trial belongs before that read too, when the change is small enough to try.

### AM16-15 — "The entry says all of it", with one lane not traced (accuracy)

- **What happened:** C2-C2's delta review found that the P11 plan's count of provider steps between two of chat's turns was too low as a ceiling, and named the push lane's ten deliveries and the sweep's calls. The manager counted the sweep's, 1,000, and wrote in the SV5 record that the entry now said all of it. It took the push lane's bound, "its lease of about 30 seconds", from the review without reading what else that lane does. For the end of a session, `_logout` discards the token of each of its devices after its commit, up to ten calls, and nothing checks the time.
- **Caught by:** Dev Manager 9, in DM-118 (BE1).
- **Effect:** none on code. The entry stood short from `82840d4` until this correction; it is for P11, which has not begun.
- **Correction:** DM-118's pair 1. The manager then followed each lane between two of chat's turns to its calls, and found no other.
- **Prevention:** PF02-R51 as it stands: *all*, like *every*, only after each path is traced by the one who writes it. A reviewer's list is a start, not the trace.

### AM16-14 — "No such step is known", with no search (accuracy)

- **What happened:** C2-C1's session reported that from 60 wakes that each lose their session at every try, no later lane runs. The manager's verification took the number as it stood, added "no such step is known", and recommended a stated limit. It wrote the same into the P11 plan and the review's prompt, with another form ("sits out the next one") that it had not tried. It had not read what a photo step waits for inside its transaction, nor the worker's own limit of 30 seconds idle in one. The P11 plan's entry "The ports' calls" (DM-58, item 4), in the same file, names those calls. With calls that outlast 30 seconds, three photos are enough; and the untried form fails when two lanes lose their sessions.
- **Caught by:** C2-C1's exact-head review, F2.
- **Effect:** none on code. The review's prompt asked for a judgement of the limit, so the claim was tested before the Dev Manager read it. The P11 plan was wrong from `da4310a` until the correction.
- **Correction:** the P11 plan's entry is rewritten, the two passages of the SV5 record are marked, and DM-117 withdraws the recommendation.
- **Prevention:** PF02-R51's own sentence, which now names "none is known" beside "no record names this" and "new": each is said only after a search of the repository, code and plans, for the thing itself.

## App Manager 2

### AM2-01 — A network claim based on curl only (accuracy)

- **What happened:** the M02-I1 prompt said direct HTTPS works in a clean process (`env -i`). App Manager 2 had tested only curl. In this environment npm also needs the proxy variable and `NODE_EXTRA_CA_CERTS`; without them `npm ci` failed with `SELF_SIGNED_CERT_IN_CHAIN`.
- **Caught by:** the M02-I1 implementer.
- **Effect:** two failed installs of about 70 s each in the implementation session. No wrong change landed.
- **Correction:** accepted and recorded in the evidence record. `docs/operations/local-development.md` documents the pass-through.
- **Prevention:** test every environment claim in a prompt with the tool the session will actually use.

### AM2-02 — A command that fails as written (accuracy)

- **What happened:** the M02-I1 prompt prescribed `npx expo install`. `app.config.ts` rejects a bare Expo CLI run; the repository's wrapper `node scripts/development.mjs install` is required.
- **Caught by:** the M02-I1 implementer.
- **Effect:** one failed command. The implementer used the wrapper.
- **Correction:** accepted and recorded. `apps/mobile/AGENTS.md` now gives the wrapper form.
- **Prevention:** take prescribed commands from the repository's documented commands, or run them before putting them in a prompt.

### AM2-03 — Wrong invocation of the pin test (execution)

- **What happened:** App Manager 2 ran `python3.12 -I -m unittest tests.test_toolchain_pins`. Isolated mode drops the working directory from `sys.path`, so the import failed with `ModuleNotFoundError`.
- **Caught by:** App Manager 2.
- **Effect:** none. The re-run without `-I` passed, and the evidence records the invocation error.
- **Prevention:** use the documented command.

### AM2-04 — A prompt body that referred to its header (accuracy)

- **What happened:** the committed M02-C1 prompt body said "the two sections named above". Those names appeared only in the file header, which Nathan does not paste.
- **Caught by:** App Manager 2, before giving the prompt to Nathan.
- **Effect:** none. Commit `4857561` named the sections in the body two minutes later, which changed the start SHA from `38ccbf1`.
- **Prevention:** before committing a prompt, read the paste-ready body on its own.

### AM2-05 — An approximate time in the usage log (execution)

- **What happened:** the send time of the delta review's TypeSafe request was not captured, so its row records "about 23:05 UTC".
- **Caught by:** App Manager 2, when logging the row.
- **Effect:** one approximate timestamp.
- **Prevention:** print the UTC time with every scorer request.

### AM2-06 — Merged before Codex's automatic review finished (process)

- **What happened:** App Manager 2 marked PR18 ready and merged it three seconds later. Marking it ready had started Codex's code and security review. That review finished five minutes after the merge, with a P2: `ln -sfn` into a directory-shaped link destination succeeds silently.
- **Caught by:** App Manager 2, reading PR18's comments during the close-out.
- **Effect:** the P2 is on `main` unfixed. It has no effect in the `Glow app` environment, where the link paths are symlinks.
- **Correction:** App Manager 2 reproduced the finding and replied on PR18. [PR20](https://github.com/amthorn78/glow-dating-app/pull/20) records it, and the fix is a recorded follow-up.
- **Prevention:** step 7 of the [manager workflow](../planning/manager-workflow.md), "Wait for Codex": mark a full-scope PR ready once its final head is pushed, and merge only after Codex's summary shows both reviews completed.

### AM2-07 — The session-branch clean-up was forgotten (follow-through)

- **What happened:** on 24 September App Manager 2 told Nathan: "I'll deal with old session branches after M02 merges. I may not be able to delete them from this session … if so, I'll list them for you." The M02 close-out did neither.
- **Caught by:** App Manager 2, while searching its transcript for this log.
- **Effect:** none yet. The branches were left as they were.
- **Correction:** the current handoff now lists them. (That list is archived in the [earlier handoff](history/m02-p06-1-handoff.md) since the handoff was slimmed on 25 September 2026.)
  - The M02 session branches are fully merged into `main`: `claude/ecstatic-goodall-qajdh4`, `claude/eager-goodall-1zjgey` and `claude/vigilant-einstein-i95w78`.
  - A cloud session cannot delete another session's branch. Nathan may delete merged branches on GitHub.
  - `app-builder-1/p05-1-birth-diagnostics` is deliberately unmerged and stays.
- **Prevention:** record a promised later action in the handoff's next actions when it is made.

### AM2-08 — A work queue of its own instead of the plan (process)

- **What happened:** after M02, App Manager 2 wrote a queue into the handoff, the brief, the next-manager start prompt and Notion: the rendered-test diagnosis first and a P06.1 proposal last. That conflicted with PF01's phase sequence and with the initiation assignment, which ends *"Complete the optimization before proposing whether to resume P06.1."* It also conflicted with App Manager 1's handoff: "Propose, don't dispatch."
- **Caught by:** Nathan: *"there is a specific plan and process that you should be adhering to."*
- **Effect:** the handoff merged in PR19 would have routed App Manager 3 away from the plan. No work item started.
- **Correction:** [PR21](https://github.com/amthorn78/glow-dating-app/pull/21) routes the next manager to the P06.1 proposal. The other items are recorded follow-ups for Nathan to schedule, and Notion matches.
- **Prevention:** before writing next actions, re-read PF01's sequence, the initiation assignment and the previous handoff's next actions, and quote the governing line in the handoff.

### AM2-09 — The start prompt omitted the plan (process)

- **What happened:** the next-manager start prompt merged in PR19 left PF00, PF01, the documentation guide and the full Claude handoff out of its required reading. Root `AGENTS.md` requires them.
- **Caught by:** App Manager 2, while correcting AM2-08.
- **Effect:** none. PR21 corrected it before any manager used the prompt.
- **Prevention:** build a start prompt's reading list from the first paragraph of `AGENTS.md` and PF00's "Start here".

### AM2-10 — Tried to run the Setup script inside the manager session (process)

- **What happened:** after Nathan pasted the new Setup script, App Manager 2 tried to run it by hand in its own session to preview the result. That would have replaced its own toolchain. The right step was to hand over to a new manager session, where the Setup script runs.
- **Caught by:** the tool permission guard, which blocked the command as destructive. Then Nathan: *"you will need to initialize a new session of yourself to use the new script."*
- **Effect:** none; the command did not run.
- **Correction:** App Manager 2 prepared the App Manager 3 handoff and start prompt.
- **Prevention:** environment changes take effect through new sessions. The manager neither changes its own environment nor runs setup tooling.

### AM2-11 — Notion slips (execution)

- **What happened:**
  - A Work Register "Next Action" contained a bare `.md` filename, which Notion turned into a broken link.
  - An Implementation Control update failed, because its match text omitted a link's markup.
  - The new current-status block at the top of Implementation Control ended "The sections below are history", but the operating procedure right below it is current policy.
- **Caught by:** App Manager 2's readbacks.
- **Effect:** none lasting. All three were fixed within the hour.
- **Prevention:**
  - Avoid bare `name.md` in Notion text.
  - Match link markup exactly as fetched.
  - Read the surrounding sections before writing a statement about them.

## App Manager 3

### AM3-01 — A Notion query with an unwrapped filter (execution)

- **What happened:** after correcting the Work Register's P05.3 row, App Manager 3 read it back with a rows-mode query whose filter was a single property condition. The tool requires the filter to be a group, so the call failed input validation.
- **Caught by:** the Notion tool's input validation.
- **Effect:** none. The query was re-sent with the condition inside a group and confirmed the update.
- **Prevention:** in rows-mode Notion queries, always wrap conditions in a group, as the reconciliation's first query did.

### AM3-02 — A level commitment not carried into the review prompt (follow-through)

- **What happened:** after P06.1-I1 started, App Manager 3 told Nathan twice that it expected to recommend "max, or ultracode if the scorer flags it" for the I1 review. It also wrote that into the Work Register's P06.1 row. The scorer then flagged ultracode: P(`single_session`) was 0.37. But the review prompt, the brief and the handoff said that the manager did not recommend ultracode. Commit `200437d` pushed them.
- **Caught by:** App Manager 3, which read the P06.1 row while syncing Notion, before the prompt reached Nathan.
- **Effect:** none on the review. One extra documentation commit, which also became the review head.
- **Correction:** the prompt, the brief and the handoff now recommend max with ultracode, as committed. Nathan picks the level.
- **Prevention:** before recording a level, re-read what the manager has already promised: the handoff, the brief, the Notion rows and its messages to Nathan. Record a conditional level commitment in the brief's "Reasoning levels" when it is made.

### AM3-03 — The classifier given a symbolic head (execution)

- **What happened:** to classify its own documentation delta, App Manager 3 passed `--head HEAD` to the trusted classifier. The documented command resolves `head=$(git rev-parse HEAD)` first. The classifier printed `{"full": true, "reason": "missing-or-invalid-comparison", …}`.
- **Caught by:** the classifier's fail-closed output.
- **Effect:** none. The re-run with the full SHA printed `ordinary-docs-only` for `9ff600f..cd72000`.
- **Prevention:** use the manager workflow's classification command as written.

### AM3-04 — Bare module filenames in Notion (execution)

- **What happened:** the usage-log row for the I1 review named `proof_run.py` and `matrix.py` in plain text. Notion turned `run.py` and `matrix.py` into links to `http://run.py` and `http://matrix.py`.
- **Caught by:** App Manager 3's readback of the row.
- **Effect:** none lasting. The row was rewritten minutes later without filenames.
- **Prevention:** AM2-11's rule covers every filename with an extension, not only `name.md`. In Notion text, describe files without bare filenames.
- **Checklist:** because this repeated AM2-11, the prevention moved into the manager workflow's "Writing to Notion" checklist on 25 September 2026.

### AM3-05 — The review prompt changed after its review head was named (process)

- **What happened:**
  - At 08:03 UTC App Manager 3 committed `c0a34f8` and named it as the head for the exact-head review of P06.1-I1.
  - At 08:08 it added a rule to the review prompt in `9819939`: run every live command from one checkout, one at a time.
  - At 08:09 it gave Nathan the prompt text with that rule, and the text still named `c0a34f8`. The prompt stored at the named head was therefore an earlier text than the one Nathan received.
- **Caught by:** the Dev Manager, in DM-01 finding P2.
- **Effect:** none on any result, because the review had not run. Revision 2's header withdraws the earlier text, and App Manager 3's report on DM-01 and DM-02 tells Nathan not to use it.
- **Correction:** revision 2 of the review prompt names I1's code head, `9ff600f`, and reads the later Markdown records at a named records commit. The review report states the prompt commit it received.
- **Prevention:** workflow step 6, "Name the code head", and step 5, "Batching records".

### AM3-06 — A rule written as in force while its disposition said "pending" (accuracy)

- **What happened:** in the batch at `fa4dc5f`, App Manager 3 wrote the Dev Manager's read of governing Markdown and live prompts into `AGENTS.md`, the charter, the CI policy and the manager workflow without qualification. The same batch's review log disposed of DM-01 P1 as "Accepted, pending Nathan's answer to DM-01 question 2".
- **Caught by:** the Dev Manager, in DM-03 finding G1.
- **Effect:** none. The texts were on the manager branch only, and the rule has a basis in Nathan's direction OD-15.
- **Correction:** the charter cites OD-15 as the authority, and P1's disposition reads "accepted under OD-15", with DM-01 question 2 asking Nathan to confirm or withdraw the rule.
- **Prevention:** a disposition and the governing text that applies it say the same thing. The Dev Manager's read of governing Markdown (charter, "Read before it takes effect") checks this.

### AM3-07 — The principle recorded as conditional, and an interim safeguard left out (accuracy)

- **What happened:** ADR 0003's status and register row OD-14 made the whole S15 decision conditional on the I1 review, including Nathan's principle, which does not depend on it. PF01 section 7 listed the proposed carve-outs but left out the ADR's interim sentence, that no session hides a legally required disclosure or treats a mandated system screen as a defect.
- **Caught by:** the Dev Manager, in DM-03 findings G3 and G4.
- **Effect:** none; the records were on the manager branch only.
- **Correction:** the ADR's status, OD-14 and the brief separate the conditional display rule from the principle, and PF01 section 7 carries the interim sentence.
- **Prevention:** when a decision has parts with different conditions, record each part's condition separately, in every home.

### AM3-08 — Two consistency slips in one batch (accuracy)

- **What happened:**
  - The P06.1 brief gained an owned path for I2b in `.github/workflows/foundation.yml`, while its exclusions still listed `.github/`.
  - Freezing the Claude handoff left `docs/operations/local-development.md` and `docs/operations/environment-inventory.md` pointing to its variable inventory as the current one.
- **Caught by:** the Dev Manager, in DM-03 findings E1 and E2.
- **Effect:** none. No I2b prompt had been written, and no session had relied on the inventory since the freeze.
- **Correction:** the exclusions carve out I2b's one job. The inventory moved verbatim to `docs/operations/environment-inventory.md`, and the frozen handoff keeps a pointer.
- **Prevention:** when a change freezes or moves a document, search for every link to it (`grep -rn '<file name>' docs`) and repoint the ones that treat it as current. When adding an owned path, reread the exclusions.

### AM3-09 — Notion's operating procedure left citing old canon revisions (follow-through)

- **What happened:** App Manager 3 revised PF00 (1.6 to 1.8) and PF01 (1.7 to 1.9) on 25 September and synced Implementation Control's status block each time. It did not update the operating procedure on the same page, whose authority line still cited "PF00 1.4 and PF01 1.5". The procedure also lacked the Dev Manager's relay rules.
- **Caught by:** the Dev Manager, reading Notion after Nathan's direction that operational guidance lives there too (its Notion operational-guidance note).
- **Effect:** Notion named outdated canon revisions as the procedure's authority. No decision is known to have relied on it.
- **Correction:** the operating procedure is rewritten to match the repository and names the commit it was last matched to. The history moved to a sub-page.
- **Prevention:** the repository–Notion match check that ends every records batch (manager workflow, "Notion and the repository").

### AM3-10 — ADR 0004 applied in some documents and missed in others (accuracy)

- **What happened:** the `9b548de` batch applied ADR 0004 (the app's own logical database, OD-18) to PF01, the migration plan, the P11 cases, the domain boundaries, two fixture notes, provider conformance and one row of the resource-ownership record. Six living documents still stated the superseded same-logical-database preference as current:
  - `docs/operations/environments.md`, in five places;
  - `docs/operations/resource-ownership.md`, in its opening paragraph and its persistence section;
  - `docs/operations/configuration.md`;
  - `docs/operations/operational-runbooks.md`, under backup and restore;
  - `docs/architecture/data-model.md`;
  - `docs/architecture/reciprocal-eligibility-fixtures.md`.

  One paragraph of `docs/operations/migration-plan.md` also sat outside its supersession note. PR26's description called the architecture notes aligned.
- **Caught by:** App Manager 3, while collecting the app's HDE requirements for the HDE contract request.
- **Effect:** none known. No session or decision relied on those passages, and P11 has not started.
- **Correction:** each passage now carries a supersession note or a corrected sentence citing ADR 0004. The State of the App snapshot, dated records and source snapshots keep their history.
- **Prevention:** this repeats AM3-08's kind of slip: a change made in one home and missed in others. Its prevention is now a checklist item, "Supersession sweep", in step 5 of the manager workflow.

### AM3-11 — Two sessions offered at once (process)

- **What happened:** App Manager 3 planned the I1 review and the flake diagnosis to run side by side, in the handoff, the brief, the flake prompt's header, PR26 and Notion. In chat, after giving Nathan the review prompt, it told him he could also start the flake diagnosis, whose prompt was in an earlier message.
- **Caught by:** Nathan: *"you MAY NOT give me more than one prompt at a time. Your last message is wholly rejected."* and *"This process needs to be LINEAR."*
- **Effect:** Nathan rejected the messages. By his account he started no review, so no two sessions ran at once.
- **Correction:** Nathan's direction is recorded as OD-29. The handoff, the brief, the flake prompt's header, PR26 and Notion now give a linear order: the flake diagnosis first, then the I1 review.
- **Prevention:** the manager workflow's rule "The process is linear" (OD-29): one prompt per message, pasted in full, for the next task not recorded as complete.

### AM3-12 — A session reported as running when it had not started (accuracy)

- **What happened:** after Nathan wrote *"running it on max"*, App Manager 3 told him the I1 review was running, and later that it was the only task running. Nathan had not started it.
- **Caught by:** Nathan: *"I have not started any review"*.
- **Effect:** the claim was in chat only. No record, prompt or Notion page said the review had started.
- **Correction:** the records give the review as queued after the flake diagnosis.
- **Prevention:** the same rule, which says a session's status comes only from Nathan's own words or its pushed branch.

### AM3-13 — An implementer's claim recorded as established (accuracy)

- **What happened:** App Manager 3 copied I1's statement that the other member receives S15's text *"in realtime `member.updated` events"* into ADR 0003's Context and the brief's "S15: decided", as an established result. The harness could not establish it. B's own channel query raised a local `channels.queried` event carrying the queried state, and the harness searched every recorded event, so its events view found the marker whenever the query did. The manager's verification of I1 read the S15 procedure and did not catch this.
- **Caught by:** the exact-head review of I1, finding 4.
- **Effect:** none on the decision. S15 stands on the channel-query path alone, which the review confirmed live. The display rule already ignores `member.updated` events.
- **Correction:** ADR 0003's Context and the brief now give the event path as unproven and point to I2a, which maps the event types. The evidence record's own lines are corrected in the correction pass, P06.1-C1, with the harness fix.
- **Prevention:** when a record cites a live result as the basis of a decision, name the view or check that produced it, and give an implementer's claim as the implementer's until a review confirms it.

### AM3-15 — A stale branch statement in the handoff (accuracy)

- **What happened:** the handoff's "Branches" section said that every remote branch other than those it named was fully merged into `main`. After App Manager 3 integrated the I1 session branch (`claude/compassionate-lamport-531vtk`) and the flake diagnosis branch (`claude/trusting-mayer-bw6p40`) into PR26, both were merged only into PR26, and the line was not updated.
- **Caught by:** App Manager 3, checking where each remote branch is merged before recording C1's integration.
- **Effect:** none known. No branch was deleted or retired on the strength of it.
- **Correction:** the section now names the session branches merged into PR26, C1's included.
- **Prevention:** an integration batch updates the handoff's "Branches" section in the same commit as the merge's records.

### AM3-16 — A reviewer's suggested rule copied into a prompt unchecked (accuracy)

- **What happened:** C1's exact-head review suggested that RT2 and RT3 give HOLDS only for an `auth`, `permission` or `feature` refusal. App Manager 3 wrote that rule into the C2 prompt, finding 3, as given. It conflicts with the brief's matrix quality rule, under which a refusal counts only when it is an authentication or permission error, and with the harness's own verdict for every other feature refusal, "REFUSED (feature off; not a permission error)". For RT2 it also hides that only the configuration protects B: with typing on, typing events carry any custom field the client adds.
- **Caught by:** C2's own review sub-agent. The C2 session built the rule as directed and reported the conflict as a decision for the manager.
- **Effect:** none on any result. No live run has used the rule, and I1's recorded RT2 result stays as recorded.
- **Correction:** the manager decided that a `feature` refusal in RT2 and RT3 gets "REFUSED (feature off; not a permission error)". The next session that changes the harness makes the change, before any live run, with a test. The C2 review prompt tells the reviewer so.
- **Prevention:** before writing a reviewer's suggested fix into a prompt, check it against the brief's matrix quality rule and the harness's existing verdicts, and say in the prompt where it departs from either.

### AM3-18 — A fix-reversal summary taken at its word (accuracy)

- **What happened:** verifying C2, App Manager 3 ran `checks/fix_reversals.py` and recorded its summary, "reversals: 99, not demonstrated: 0". It told Nathan that all 99 reversals fail without their fix and pass with it, and wrote "99 of 99 fix reversals" in the Work Register. One reversal, C1's "F2 end of run", no longer reverted its fix at C2's head: its pattern matched inside a line C2 had indented further, the edited file did not compile, and the script counted the `SyntaxError` as a failing test. The C1 review had checked each reversal's failure reason; the manager's verification of C2 did not.
- **Caught by:** the exact-head review of C2, finding 3.
- **Effect:** none on the harness. The fix that reversal covers is still tested: with a correct reversal its three tests fail. The real count is 98 of 99 demonstrated.
- **Correction:** the evidence record and the Work Register now give 98 of 99. P06.1-C3 repairs the reversal and makes the script count an edit that does not compile as "not demonstrated".
- **Prevention:** when verifying a fix-reversal run, check each reversal's failure reason, not only the summary, until the script itself rejects an edit that does not compile.

### AM3-19 — "No Stream variables" for a session started before OD-28 (accuracy)

- **What happened:** the DM-04 consultation told the Dev Manager "The Stream variables are not set for this read", and its header, the handoff and Notion said "No Stream variables" for the read. The Dev Manager's session started on 25 September at 09:00 UTC, while the variables were set in the `Glow app` environment, and a session's environment is fixed when it starts. AM3-17 had found the same for App Manager 3's own container, and the manager did not apply it to the Dev Manager's.
- **Caught by:** the Dev Manager's names-only check, DM-04 finding 10. The consultation also told it to report any `STREAM_*` name it found and never read or use the value, and it did so.
- **Effect:** none known. The Dev Manager never read, printed or used the values, and its read needed none. The planned rotation of the secret at P06.1's close covers every container started while the variables were set. (OD-37, 29 September, later dropped that rotation as a close-out item.)
- **Correction:** the consultation's header, the brief, the handoff and Notion now say that none were added for the read, and that the Dev Manager's container holds them.
- **Prevention:** this repeats AM3-17's lesson, so it is now a checklist item in the manager workflow, step 3 ("Prompt"): a prompt or consultation says which credentials a session holds, not only which it needs, and for a session started while the variables were set it says "none added", never "none present".

### AM3-20 — "TypeSafe can't pick a model" (accuracy)

- **What happened:** reporting OD-30 to Nathan on 26 September, the manager wrote: *"TypeSafe is unchanged: it only scores the level and can't pick a model, so its readings stay comparable with earlier ones."* The first half was a choice: the v4 request stays unchanged. The second half was false. A TypeSafe Choice question picks one of a set of options, and the v4 request already asks one, `shape`. The records made only the narrower statement, that v4's reading names no model.
- **Caught by:** Nathan: *"typesafe should be able to pick a model. there must be some semantic rules that can help this"*.
- **Effect:** none on any session. I2a's prompt was given before OD-30, so no prompt lacked a model reading it should have had.
- **Correction:** the model question m1, a separate TypeSafe request, so v4 stays comparable. Its option criteria are the semantic rules for each model. Its decision rule and the manager's labels for 11 past sessions were saved in the Notion usage log before the first run, and the calibration agreed on all 11. The manager workflow, OD-30 and the usage log now describe both readings.
- **Prevention:** before telling Nathan that a tool cannot do something, check the tool's documentation. Say what the current setup does, not what the tool cannot do.

### AM3-21 — A Notion note contradicted the record (accuracy)

- **What happened:** on 27 September, at about 01:21 UTC, the manager wrote the I2a review's outcome into its row of the Notion usage log. The note said that the manager had "corrected … one line reference in nit 6". Its verification in the evidence record, written minutes earlier, keeps that reference: the line names the run as the guard's scope, which is what the record says.
- **Caught by:** App Manager 3, re-reading the row.
- **Effect:** the row misstated the record for about a minute.
- **Correction:** the note was rewritten from the evidence record at about 01:22 UTC and read back.
- **Prevention:** write a Notion note from the committed record, not from memory of the work. The Notion checklist's readback step ("compare it with what was intended") compares with that record.

### AM3-22 — PF01 §7 left calling the display rule conditional (accuracy)

- **What happened:** PF01 §7, written at `fa4dc5f` on 25 September, said Nathan accepted the display rule for S15 *"conditional on the exact-head review confirming S15"*. The I1 review confirmed S15 the same day. App Manager 3's batch that recorded the review (`b9df3a2`, 26 September) updated OD-14's row and ADR 0003, but its supersession sweep missed PF01 §7. App Manager 4 and App Manager 5 did not catch it either, and App Manager 5's DM-07 consultation named PF01 among the files to read without finding it.
- **Caught by:** Dev Manager 2, DM-07 finding 1.2, as a condition before PR27 merges.
- **Effect:** the manager branch's PF01 stated a condition already met, from 26 to 29 September. It never reached `main`, and no decision rested on it: OD-14's row and ADR 0003 said the rule stands.
- **Correction:** PF01 1.11 replaces the clause with the Dev Manager's text, "confirmed live by the I1 review on 25 September 2026".
- **Prevention:** it repeats AM3-08 and AM3-10, supersession sweeps that missed a document, and the manager workflow's step 5 already carries the sweep: search the repository for the old wording. When the decision is that a condition is met, the old wording includes the condition's own words, here "conditional on", not only the rule's name.

### AM3-23 — M03 kept "the ten questions are with Nathan" (accuracy)

- **What happened:** the Work Register row M03's *Next Action*, written after App Manager 3 applied DM-03 on 25 September, ends: *"The Dev Manager's ten questions are with Nathan."* Nathan answered that day; DM-01's questions 2 and 3 were not among his answers (DM-04 finding 12), which the Dev Manager page records. The row was not updated. On 28 September App Manager 5 corrected M03's two links (AM5-07) without reading its *Next Action*.
- **Caught by:** Dev Manager 2, DM-07 finding 8.
- **Effect:** none on any decision: the Dev Manager page, the register and the repository gave the answers.
- **Correction:** M03's *Next Action* now says what Nathan answered, what stays open and that DM-07 made the close-out read; read back.
- **Prevention:** the Notion checklist's old-wording query already reads every property. A manager that edits a row reads every text property of that row too, not only the one it came to fix.

## App Manager 4

### AM4-01 — Two unexplained items put to Nathan (process)

- **What happened:** App Manager 4's first report, which gave Nathan revision 2 of the I2b prompt, carried a line "Waiting on you, standing: confirmation of the shared-restore risk ADR 0004 records as accepted; the HDE contract date (OD-23). Neither blocks I2b." It copied the handoff's waiting checkpoint without saying what either item was, what would break without it, or what Nathan could do. The reporting guidance the start prompt names says a request is never phrased as an observation, and that an item is put to Nathan only with what it does, its impact, the options and a recommendation.
- **Caught by:** Nathan: *"I don't know enough about what this means. If you have questions, they need to go to dev manager. I am not sending any implementation prompts with mysterious outstanding items"*.
- **Effect:** Nathan did not start I2b from that message. No record or prompt was wrong.
- **Correction:** his direction is OD-32. Both items leave the waiting checkpoint: ADR 0004's accepted restore risk is a question for the Dev Manager's close-out read, and the HDE contract date stays in Nathan's own process, where OD-23 put it. The prompt was given again, alone.
- **Prevention:** OD-32's rule in the manager workflow and the start prompt: every item put to Nathan is explained or not put; questions go to the Dev Manager first.

### AM4-02 — A choice offered between identical options (process)

- **What happened:** the message that gave Nathan I2b's prompt said "my call is Fable 5.1, extra high; TypeSafe agrees. You pick." There was nothing to pick.
- **Caught by:** Nathan: *"For the record, you asked me to pick between 2 identical options."*
- **Effect:** none on the session; he ran it on Fable 5.1 at extra high.
- **Correction:** none needed in the records.
- **Prevention:** when the manager's call and TypeSafe's readings agree, the message states the model and level as the recommendation and asks nothing. Only a disagreement is put to Nathan, with both readings.

### AM4-03 — Scoring requests too thin for an informed reading (process)

- **What happened:** the TypeSafe requests inherited and written by earlier managers (v4, m1) described each level in one line, said nothing about what a level costs or does on either model, and v4's second question was written for another project; m1's model criteria were the manager's own rules with no vendor facts. The readings looked precise but rested on almost no information, and the manager's call carried an unmeasured claim ("a lower level on Fable often matches a higher one on Opus") as if it were known.
- **Caught by:** Nathan: *"I am feeling less trust about the scoring. There is a huge gap between fable extra high and opus extra high. ... It's important that your semantic query contains enough information for actual informed decisions."*
- **Effect:** the I2b review prompt was re-scored before it started; no session ran on a wrong reading.
- **Correction:** OD-33; the [reasoning-strength matrix](../planning/reasoning-level-matrix.md) researched from Anthropic's documentation, and the request v5 that carries it, pre-registered and calibrated before use; the manager workflow's step 3 no longer states the unmeasured claim.
- **Prevention:** a scoring request carries the researched facts a reader would need to decide; any change to it is a new version with a rule saved before its first run; a claim about the models is written as judgement unless a source is cited.

### AM4-04 — Overrode the owner's ladder and presented unreachable readings as informed (process)

- **What happened:** Nathan directed a six-rung ladder with ultracode at the top. The manager built v5 around Anthropic's definition instead, told him ultracode "is not a sixth level", worded the max rung so that no review or implementation in this project could reach it, and then presented v5's reading (Opus 5.5 at extra high for the first review of an 11,700-line new system) as a defensible, informed reading. The manager also put its own model judgement to Nathan as a recommendation when no evidence supports an agent's judgement of model strength.
- **Caught by:** Nathan: *"that is stupid. Ultracode needs to be in there, and max needs to be reachable"*; *"extra high is NOT the most capable model in any sense"*; *"I don't really care about your judgment I am only interested in the typesafe score"*.
- **Effect:** the I2b review had not started; no session ran on the v5 reading. A day of scoring revisions.
- **Correction:** OD-34; request v6 with six rungs, built from third-party benchmarks and tested live for reachability before adoption; every recorded prompt re-read with it; the outcome column dropped; the reading produced by the Claude skill `typesafe-scoring`.
- **Prevention:** an owner direction about the shape of a record or a scale is applied as given; a fact from documentation that seems to contradict it is stated once, in one sentence, and does not change the design. A scorer's request is accepted only after a live reachability test on archetype texts, never on the manager's reading of its wording. The manager's own strength judgement is recorded for comparison and never put to Nathan.

### AM4-05 — Two slips in the handover records (accuracy)

Recorded by App Manager 5, after App Manager 4's handover.

- **What happened:**
  - App Manager 4's handover commit `4bc1cd2` added to the next-manager start procedure: "For App Manager 5 the outgoing manager has filled both in below the line, so Nathan pastes the text as it is." The text below the line still carried `<N>` and `<BRANCH>`.
  - AM4-03 and AM4-04 had full sections but no summary rows, against this log's rule that every mistake gets one.
- **Caught by:** App Manager 5, reading the handover commit `2a86c8e` at its start.
- **Effect:** none known. The start text Nathan pasted into App Manager 5's session had both filled in (App Manager 5, `claude/stoic-carson-66gdig`), so no session received the placeholders.
- **Correction:** the start procedure's note now says the text keeps both placeholders and that the current handoff names the branch; the three summary rows are added.
- **Prevention:** before a handover commit, read the start procedure below the line as the successor will receive it, and check that every section of this log has its summary row.

### AM4-06 — The I2b verification repeated an underivable count and missed a wrong one (accuracy)

Recorded by App Manager 5, after I2b's exact-head review.

- **What happened:** App Manager 4's verification of I2b, in the evidence record, accepted "fifteen live commands against the plan's eleven" in its dispositions. It copied I2b's "the plan's eleven", which no count of the I2b prompt's section 5 gives: that section names thirteen commands, the reserve rerun included. The same verification ran mypy and printed "53 source files", but did not flag I2b's "Checks" item 4, which says 55.
- **Caught by:** the exact-head review of I2b, nits 5 and 6.
- **Effect:** two wrong numbers in the record. No verdict or decision rests on either.
- **Correction:** the disposition bullet is corrected in place and marked. P06.1-C4 corrects I2b's own two sentences, marked.
- **Prevention:** a verification derives every count it repeats from its source, and compares each of its own check outputs with the figure the report under verification gives for the same check.

### AM4-07 — A job count left at four when I2b added the fifth (accuracy)

Recorded by App Manager 5, at P06.DB's integration.

- **What happened:** I2b added the Foundation job "Stream proof checks", integrated at `55b2238`. App Manager 4's integration updated the CI policy's job list and counts, but `docs/operations/build-and-deploy.md` kept "All four must pass on the actual proposed candidate before merge", naming P03's four jobs.
- **Caught by:** App Manager 5's supersession sweep when P06.DB added the sixth job.
- **Effect:** one runbook sentence understated the jobs a merge needs. The CI policy, which governs, was right, and the gate required every job.
- **Correction:** the sentence now defers to the CI policy's list (`541ec99`).
- **Prevention:** when a job is added, the sweep searches every document that names a job or counts them (for example "API artifact checks", "Stream proof checks", "four", "five"), not only the CI policy.

## App Manager 5

### AM5-01 — The classifier given a short SHA again (execution)

- **What happened:** checking its own records batch `47fe797`, App Manager 5 ran the trusted classifier with `--base 70a55c9`, a short SHA. The policy answered `missing-or-invalid-comparison`, full scope, as it does for any comparison it cannot read. The re-run with full SHAs gave `ordinary-docs-only`, 8 paths. It repeats AM3-14.
- **Caught by:** the classifier itself.
- **Effect:** none; the batch was already committed, and the full-SHA result is the one recorded.
- **Correction:** none needed.
- **Prevention:** because it repeats AM3-14, whose prevention was never written down, the rule is now a checklist item in the manager workflow's "Classification (trusted base policy)": pass full 40-character SHAs from `git rev-parse`.

### AM5-02 — A uses-table row kept "Nathan's pick pending" after his pick (accuracy)

- **What happened:** when Nathan picked Opus 5.5 at high for C4, App Manager 5 set the *Nathan's pick* column of C4's row in the TypeSafe uses table (Notion), but left the row's *PR* text ending "Nathan's pick pending", written when it scored the prompt. The row contradicted itself until the records batch that integrated C4.
- **Caught by:** App Manager 5, reading C4's row while writing the C4 review's row.
- **Effect:** none on any decision: the *Nathan's pick* column, which the table's default view shows, was right. No other row carries a pick status in its *PR* text.
- **Correction:** the row's *PR* text now says that Nathan picked Opus 5.5 at high and where C4's result is recorded; read back.
- **Prevention:** a row's *PR* text carries no pick status; only the *Nathan's pick* column does. The C4 review's row follows that.

### AM5-03 — Two Work Register texts left stale (accuracy)

- **What happened:** two Notion texts kept a state that App Manager 5's own batches had changed:
  - the P06.1 row's body said "I2b (its review in flight)". The takeover batch wrote it while the review ran; the batch that recorded the review (`47fe797`, `2c2d450`) updated the row's *Next Action* but not its body;
  - the D10 row's *Next Action* said D10 is "on the manager branch until PR26 merges". The takeover batch replaced PR26's branch links across Notion, but not this text, and PR26 is closed.
- **Caught by:** App Manager 5, querying the Work Register for old wording after finding AM5-02, while syncing the batch that integrated C4.
- **Effect:** none on any decision: the rows' other fields, Implementation Control and the repository were right.
- **Correction:** both texts corrected and read back.
- **Prevention:** it repeats AM5-02, a status left stale in a field the update did not touch, so the prevention is now an item of the manager workflow's checklist "Writing to Notion": when a status changes, update every property and page body that states it, then query the touched databases for the old wording before the batch ends.

### AM5-05 — The brief's bound for the C4 review left out a class (accuracy)

- **What happened:** the brief's entry for the C4 review, written with its prompt at `c7fd0a9`, summarised the classes that get another correction pass. Where the prompt says "lose an observed FAIL or DOES NOT MEET", the entry said "lose an observed FAIL", so its "only" excluded a class the prompt includes.
- **Caught by:** App Manager 5, comparing the entry with the prompt before giving the prompt to Nathan.
- **Effect:** none: the review follows its prompt, and no report has yet been dispositioned against the brief.
- **Correction:** the entry now uses the prompt's wording.
- **Prevention:** a brief entry that restates a prompt's bound uses the prompt's words, not a summary.

### AM5-06 — The C5 verification missed a wrong reachability claim (accuracy)

- **What happened:** App Manager 5's verification of C5 said "no slip found" in C5's own section. That section's "Deviations and limits", like `README.md:398`, said the non-header residuals, JSON nested two levels deep in a query value among them, are reachable only through a request-options argument. A `product` step's `params` can carry the nested JSON too, past `validate` and the runner's check. The wording dates from C4's README, and the manager's verification of C4 had passed that list to the review without testing it.
- **Caught by:** the exact-head review of C5, its nit 1.
- **Effect:** none on any result or decision. The residual is C4's, and the C4 review assessed it. No case or harness op carries nested JSON, and whether Stream decodes JSON nested inside a JSON query value is not known.
- **Correction:** `README.md:398` and the evidence record at lines 3600, 4107 and 4191 are corrected in place and marked. The manager confirmed the claim offline with the real `productRefusal`: one level of nested JSON is refused, two levels pass.
- **Prevention:** when a record says a residual is reachable "only through" one route, the verification tests the claim against every input that reaches the checked requests (for the runner's product check, the `product` op's own `params` and body first), not only against the named route.

### AM5-07 — Four Work Register links left on the old branch and PR26 (accuracy)

- **What happened:** two Work Register rows kept link properties from before App Manager 5's takeover. D10's *Plan Reference* pointed at the Dev Manager charter on `claude/stoic-carson-66gdig`, App Manager 4's branch, and its *Evidence* at PR26, closed on 27 September. M03's *Plan Reference* and *Evidence* pointed at the charter and the review log on the same branch. The takeover batch replaced the old branch's links in page bodies, not in properties. When AM5-03 corrected D10's *Next Action*, its old-wording query read only the rows' *Next Action* text.
- **Caught by:** Dev Manager 2, in its start note and in DM-06 (finding 6), for D10. App Manager 5 found M03's two while running the prevention below over every link property of the Work Register.
- **Effect:** none on any decision. The old branch still exists, so every link resolved, to the superseded head; Implementation Control, the rows' other fields and the repository named the manager branch and PR27.
- **Correction:** D10's *Plan Reference* now points at the charter on `claude/magical-wozniak-yfmmx2`, and its *Evidence* at PR27; M03's two links point at the charter and the review log on the same branch; all read back.
- **Prevention:** it repeats AM5-03, so the manager workflow's checklist item for "Writing to Notion" now says that the old-wording query reads every property, links and URLs included, not only text: when a branch or PR is replaced, it looks for the old branch name and PR number in each.

### AM5-08 — "Within 7%" for a bound of 7.2% (accuracy)

- **What happened:** the economics discovery's verification computed that, if the dashboard's Chat count excludes I2b's Video and Feeds requests, Stream counted up to 162 more calls than the sessions' ledgers, "about 7%". The disposition, the brief, the review log's DM-06 section, the DM-07 consultation, Notion's P06.1 row and App Manager 5's report to Nathan then said "within 7%". 162 is 7.2% of the ledgers' 2,261 calls.
- **Caught by:** Dev Manager 2, DM-07 item 5, as a wording nit.
- **Effect:** none on any decision: either way the difference is about 0.1% of the plan, and the verification itself said "about".
- **Correction:** "within about 7%", with "at most 162 calls", in the brief, the evidence record, the review log and Notion; each corrected line says so.
- **Prevention:** a figure carried from a verification into a summary keeps its hedge ("about", "up to") or its exact value; a bound is never rounded down into "within".

### AM5-09 — The P06.1 row's page body left saying DM-07 was next (accuracy)

- **What happened:** the batch that recorded DM-07 (`c775f39`) rewrote the P06.1 row's *Next Action* and read it back with a database query, which returns properties only. The row's page body, which also states the item's status, kept *"The Dev Manager's close-out read (DM-07) is next."*
- **Caught by:** App Manager 5, fetching the whole row page while syncing the next batch (`7fac723`).
- **Effect:** none on any decision. The row's properties, Implementation Control and the repository were right; the body was stale for about 17 minutes.
- **Correction:** the body now says that DM-07 is done and that Nathan answered the close-out; read back.
- **Prevention:** it repeats AM5-03, whose item in the Notion checklist already names page bodies; the readback that missed it used a query. A row whose status changes is read back by fetching its whole page, body included.

### AM5-10 — The P06.1 brief's headline left "in progress" after the merge (accuracy)

- **What happened:** the post-merge batch (`041a081`) marked P06.1 done in the brief's Work ID line and at the end of its status paragraph, but left the brief's first line, "**Status: in progress.**", unchanged.
- **Caught by:** App Manager 5, in its supersession sweep before the Notion sync of that batch.
- **Effect:** none on any decision. The brief contradicted itself for about ten minutes; the evidence record, the handoff and the register were right, and nothing had yet been sent that reads the brief.
- **Correction:** the headline now says done, with the merge commit and the receipt.
- **Prevention:** the supersession sweep already covers it, since the headline treated the old state as current; the sweep ran after the commit instead of before it. It now runs before each records commit, and for a status change it searches each changed document's status lines as well as the old wording.

### AM5-11 — A second Work Register row for P06.DB (accuracy)

- **What happened:** syncing the post-merge batch (`041a081`), App Manager 5 created a row for P06.DB in the Work Register without searching it first. An earlier manager had already added P06.DB's planned-stage row, "Planned", when Nathan approved the item (OD-17), so a query by Work ID returned two rows.
- **Caught by:** Dev Manager 2, DM-08 section 8.
- **Effect:** none on any decision. The new row was the one kept current; the older row stayed "Planned" for under an hour after the item started.
- **Correction:** the older row now sits under the current row as a page, its text kept in its body, so the Work Register holds one P06.DB row.
- **Prevention:** the manager workflow's Notion checklist now asks for a search of the database by Work ID before a row is created, and the old-wording query also looks for duplicate Work IDs (DM-08 section 8).

### AM5-12 — Two unchecked attributions in the P06.DB verification (accuracy)

- **What happened:** App Manager 5's verification of P06.DB, in its evidence record, made two attributions without checking them:
  - it said the results upload used the `actions/upload-artifact` commit that API artifact checks already used. The job that already used it is Mobile checks, in its step "Save empty-form layout evidence";
  - it repeated the session's statement that the log's three `***` were all `actions/checkout`'s token masking. Line 152 is `actions/setup-python`'s `token` input.
- **Caught by:** the P06.DB exact-head review: F6 names Mobile checks, and its log confirmation names setup-python. The manager then found both slips when checking the review's statements.
- **Effect:** two wrong attributions in the record. No verdict rests on either: the pin is the same commit, and no mask stands for a password. The review prompt, given as written, repeats the second one.
- **Correction:** both verification bullets are corrected in place and marked; the session's statement is added to the verification's "Corrections to this record".
- **Prevention:** a verification states which job or step a line belongs to only after reading it there. It is the same rule as AM4-06's, which asks for every count to be derived from its source.

### AM5-13 — The P06.DB brief's headline left at "next" after two picks (accuracy)

- **What happened:** recording Nathan's pick for the P06.DB exact-head review (`49525a6`), App Manager 5 marked the review in flight in the brief's Sessions and in the handoff. The brief's headline status still said "its exact-head review is next". Recording his pick for P06.DB-C1 repeated it before the push: the headline said C1 "is next".
- **Caught by:** App Manager 5, in its supersession sweep before pushing the C1 pick.
- **Effect:** none on any decision. The first slip stood on the pushed branch until `4511bbc` rewrote the headline the same morning. The second was never pushed. In both batches the brief's own Sessions and the handoff said in flight.
- **Correction:** the headline now says C1 is in flight. The first slip needed none, since `4511bbc` had replaced the line.
- **Prevention:** it repeats AM5-10, whose prevention (at a status change, read each changed document's status lines) was written only in this log. It is now part of the supersession-sweep item in the manager workflow's step 5, "Verify and integrate", which also says to run the sweep before each records commit.

### AM5-14 — The C1 prompt did not say to wait for the code run before pushing again (accuracy)

- **What happened:** the P06.DB-C1 prompt (section 4, item 6) made the push run of the session's last code commit its evidence and expected records commits after it. It did not tell the session to wait for that run to finish before pushing again, although the CI policy records that runs of the same branch cancel each other. The session pushed its records 50 seconds after its code. The second run waited until the code run's gate had finished, then started, and the code run, whose eight jobs had all passed, was marked `cancelled`. No earlier session prompt carried the rule either.
- **Caught by:** the P06.DB-C1 session, which reported the label and its cause and asked for a decision; Nathan then asked whether the cloud environment was the cause.
- **Effect:** the run of record's run-level status reads `cancelled`, although every job passed. It needed a decision and an explanation, and it raised the question of whether the proof needs another environment; it does not. No result changes.
- **Correction:** the manager accepted the run's job results as C1's run of record and recorded the label as a limit (the evidence record, "Manager verification of P06.DB-C1"). PR28's pull-request run on the integrated head runs every job again.
- **Prevention:** it repeats the mechanism of AM5-04, a later push cancelling a code run, this time through a session's pushes. The rule is now a checklist item in the manager workflow's step 3, "Say when a session may push again": a prompt whose session pushes code and then records tells it to push nothing more until the code run has finished.

### AM5-15 — The C1 prompt's start gate could not tell that its work was done (accuracy)

- **What happened:** the P06.DB-C1 prompt's start gate fast-forwarded to its start commit, `4511bbc`, and checked that the proof package had not changed between the reviewed head and that commit. Both stay true of that commit, so the gate passes however late the prompt is run. On 4 October Nathan started a session from it, on Opus 5.5 at extra high, in place of C1's review. It passed the gate and made the whole correction pass again on its own branch, `claude/magical-goldberg-ie0j16`, five days after C1 had been verified and integrated at `ea21ac8`. Every earlier prompt used the same gate, the one the manager workflow's prompt template gives ("fetch, fast-forward to the named SHA, verify"). Reading Nathan's message "ran in opus 5.5 extra high" as the start of C1's review, the manager recorded the review as in flight (`d27519b`).
- **Caught by:** App Manager 5, verifying the second session's report, whose first line named the correction prompt's revision and start commit.
- **Effect:** a full correction session, a Foundation run and a branch that PR28 does not use. C1's review has not run yet. `d27519b`'s records and the uses table named the wrong session the same day. No code or evidence on PR28 changed. The second session's report also raised two points that hold for PR28's code; they are now in C1's review.
- **Correction:** the second run is recorded and not integrated (the evidence record, "A second run of the C1 correction prompt"). The review's records are corrected, and revision 2 of C1's review prompt has a start gate that checks the live branch.
- **Prevention:** the manager workflow's step 3 has a new item, "Make a stale prompt stop at its start gate", and the prompt template's start-gate line points to it. The gate also checks the live manager branch and stops if the work the prompt asks for has already landed there.

### AM5-16 — The C1 verification missed the accumulated rows in local run 2 (accuracy)

- **What happened:** C1's section of the evidence record gives its local run 2, in the same database as run 1 with "rows accumulating", every race at 200 of 200 overlaps. The stress run's run tag is fixed (`design:stress`), so each of run 2's per-iteration reads also returned run 1's rows, and an iteration counted as an overlap when either run's writers overlapped. F1 was a read that took in rows from outside the measured race; this is the same kind of read across runs. The manager's verification read the section and the diff and did not raise it.
- **Caught by:** App Manager 5, checking the second session's "one run per database" limit against C1's code.
- **Effect:** none on evidence. Local runs are iteration, not evidence, and the job's database is new in each run. C1's section carried counts that are not run 2's own, and revision 1 of C1's review prompt did not ask about the limit.
- **Correction:** the evidence record's section "A second run of the C1 correction prompt" corrects the statement and records the limit, and revision 2 of C1's review prompt asks about it (focus area 10).
- **Prevention:** when a fix narrows a read to its own rows, the verification checks every way other rows can still reach it: other races, other iterations, and other runs in the same database.

### AM5-17 — The correction for AM5-16 stopped at the overlap counts (accuracy)

- **What happened:** correcting C1's local run 2 (`cbb3ff7`), the manager said that its overlap counts took in run 1's rows. The same rows reach that run's stress controls and the oracle parts of its forced controls, which the correction did not name. The implementation's local run 2 had also reused its database, and the in-place correction in its row still said its first race's 200 was established; neither the verification of C1 nor the correction noticed.
- **Caught by:** C1's exact-head review, R5.
- **Effect:** none on evidence, since local runs are iteration, not evidence. Two record statements were incomplete or wrong for a day.
- **Correction:** the evidence record's "Exact-head review of P06.DB-C1", under "Corrections to this record".
- **Prevention:** it repeats AM5-16, so the prevention is now a checklist item in the manager workflow's step 5, "Follow a stray read to every result": a verification or correction that finds such a read lists every result computed from those rows and every record that reports one, and checks each.

### AM5-18 — The P06.DB brief took loopback as the database boundary (accuracy)

- **What happened:** the brief the manager wrote for P06.DB (revisions 1 and 2) gave the proof's settings an explicit loopback host as their guard against any other database (D1). For local runs it said the recipe "connects to no other database" (D4, condition 2). A loopback host or a Unix socket names a route, not a database. An SSH-forwarded or other local server passes the check, and the documented first command, `migrate`, changes it before `run`'s server checks. The code was built to the brief, and the manager's verification, DM-08 and both exact-head reviews accepted the guard as written.
- **Caught by:** Codex's second code review of PR28, of `9bcec21` (CX3, P1).
- **Effect:** no evidence changes: every run of record used the CI job's own container, which is safe by construction. PR28 did not merge. It needs a correction pass, P06.DB-C2, its exact-head review and the Dev Manager's read of the design first (DM-10).
- **Correction:** brief revision 3 adds the run's marker to D1, D3 and D4. The disposable database's creator sets a marker generated for the run as the database's comment, and the proof refuses any database without it. See the evidence record, "Codex's second code review, of `9bcec21`".
- **Prevention:** when a brief draws a protected boundary, it says how the code proves the boundary holds, by checking the protected thing itself (here, which database it is) rather than a stand-in for it (the route to it), and the review prompt's classes test that proof.

### AM5-19 — The C2 prompt's departure named no database for its query (accuracy)

- **What happened:** writing the C2 prompt (revision 1, `d50f334`), the manager found that DM-10's 2.3 query counts PostgreSQL's own `pg_toast` relations even in a new database, and replaced it with a query that also excludes the `pg_` schemas. The replacement said what to count, but not where. `pg_class` holds one database's relations, and the prompt did not say that the step runs the query in the proof's database. A step that ran it from another database, such as `postgres`, would pass whatever the wrong-marker `migrate` did to the proof's database. The prompt also gave the prefix test in words, "starts with `pg_`", without the SQL; written as `LIKE 'pg_%'`, the test treats `_` as a wildcard and also excludes a schema such as `pgx`, which a role can create.
- **Caught by:** Dev Manager 2, DM-11 item 1, before the prompt ran: "Its query could be satisfied from the wrong database, and its prefix test is a wildcard."
- **Effect:** none on evidence or code: revision 1 never ran.
- **Correction:** revision 2 of the C2 prompt replaces the departure with DM-11's words: the query runs with `psql -d` naming the proof's database, the prefix test is `starts_with(nspname, 'pg_')`, and every schema's count must be the same before and after the wrong-marker `migrate`.
- **Prevention:** when a prompt specifies a database check, it names the database the check runs in and gives the exact SQL test, and asks of the check what 2.3 asks of the exit code: whether it could pass for the wrong reason.

### AM5-21 — The P11 plan said C2's run had "the same results" (accuracy)

- **What happened:** recording C2's run of record at its integration (`dd67696`), the manager wrote in the P11 plan's "Early partial evidence" that Foundation run 37262466651 "reran the whole plan with the same results". Its outcome was the same: 55 of 55 cases, every control failing by its declared signal, and zero violations in the design's rows. Its numbers were not: 526 submissions against C1's 617, and 197 to 200 overlaps per race against 174 to 200.
- **Caught by:** C2's exact-head review (F3).
- **Effect:** none on a mark: DB06's entry gives each run's own overlap counts, and the marks stand as worded. A reader could have taken the counts to repeat.
- **Correction:** the sentence now says "the same outcome" and names it, in the review's words.
- **Prevention:** a record that compares two runs of a timing-dependent suite says what is the same (the plan, the outcome) and gives each run's own counts; "the same results" is not used for them.

### AM5-22 — The handoff kept naming the brief's revision 2 (accuracy)

- **What happened:** the handoff's current-item line, written on 29 September, says the P06.DB brief is "revision 2, which applies the Dev Manager's read (DM-08) as written". Revisions 3 (CX3's marker), 4 (DM-10's conditions) and 5 (DM-11's words) followed on 5 October, each in a records batch that also changed the handoff, and the line stayed.
- **Caught by:** App Manager 5, in the supersession sweep for revision 6, which looked for the brief's revision numbers in living documents.
- **Effect:** none on a decision or a prompt: the line links the brief, whose status line names its current revision, and every prompt names the revision it read. A successor reading only the handoff would have taken revision 2 as current.
- **Correction:** the line named revision 6, the current one at the correction, and points to the brief's status line for the others.
- **Prevention:** it repeats the mechanism of AM5-10 and AM5-13, a status fact left behind in another document. The supersession sweep in the manager workflow's step 5 already requires a search for the old wording; when a brief's revision changes, the old wording includes its previous revision number, so the sweep searches the living documents for it.

### AM5-23 — A "hold" option with nothing for it (process)

- **What happened:** the report of PR28's merge put P06.2's start to Nathan as two options, "Start P06.2 now" and "Hold. No new work starts", and recommended starting. Nothing in the record argues for holding: P06.DB's CI and reviews are clear (OD-08), both proofs P06.2 depends on are done, P06.1's evidence record says P06.2 needs no approvals, and nothing else waits on him. The message needed only his direction, which OD-12 requires before other feature work starts.
- **Caught by:** Nathan: *"why would I want to hold?"*
- **Effect:** none on the work: nothing had started, and P06.2 still needs his direction. It cost him a message.
- **Correction:** the answer says that nothing argues for holding and asks for his direction alone.
- **Prevention:** it repeats AM4-02's mechanism, a choice with nothing to choose, whose prevention covered only the model and level. The manager workflow's rule "Nothing unexplained goes to Nathan" now says that an option goes to him only with what it gains, and that when the record gives no reason for the alternative, the item asks for his direction alone.

### AM5-24 — Merged branches left for Nathan to find (follow-through)

Recorded by App Manager 6 on App Manager 5's behalf, from App Manager 5's relayed message: App Manager 5 writes nothing after its handover commit `a1eb9dc`.

- **What happened:** the retirement of `app-builder-1/p05-1-birth-diagnostics` fell due when the flake fix merged, with PR27 at `47db18d` on 29 September (the flake-diagnosis evidence record retired it "after PR26 merges", and PR27 replaced PR26). The handoff carried the retirement without asking Nathan, the only person who can delete a branch. No manager set up a cleanup of merged branches, though OD-09 gives the managers branch management. By 5 October the repository had 38 branches, 33 of them fully merged into `main`.
- **Caught by:** Nathan on 5 October: *"I am a little concerned about this bad branching hygiene"*.
- **Effect:** none on code or evidence: no repository link named any of the old branches. Some old Notion pages linked to files through a branch name and needed repointing before the deletion. It cost Nathan the cleanup by hand.
- **Correction:** App Manager 5 gave Nathan the list of 34 deletable branches and a delete command; he deleted them on GitHub on 5 October, with `claude/magical-goldberg-ie0j16`, the second run of C1's prompt, never integrated (the handoff of 5 October recorded the result; the current handoff now lists only live branches). Notion links through deleted branches were repointed to `main` or commit-pinned URLs.
- **Prevention:** the manager workflow's step 7 now reports the branch state at each merge, and links Notion only to `main`, a commit ID or the manager branch (OD-39). The work item M04 automates the deletion of merged branches.

## App Manager 6

### AM6-01 — Watching CI that belongs to the worker (process)

- **What happened:** Stage A's push run 37372546600 had no run of record (three jobs got no runner). Integrating the branch, App Manager 6 named PR29's run on the integrated head as the run of record, subscribed the manager session to PR29's CI events and scheduled a check-in to watch it, rather than giving Nathan a relay message for the worker session, whose prompt (section 4, item 6) owns the run of record.
- **Caught by:** Nathan: *"you should not be watching CI, that work belongs to the worker session, so give me a response to pass on"*.
- **Effect:** none on the work: the runs had not finished, and the manager recorded no result from them. It cost Nathan a message, and it put the manager into the implementation work it never does.
- **Correction:** the subscription is removed and the check-in deleted. The relay message gives the run of record back to the Stage A session.
- **Prevention:** when a session's report leaves its run of record open, the manager answers with a relay message to that session; it never watches or chases the session's CI itself. The manager workflow's step 5 reads the CI of the manager branch's own pushes only.

### AM6-02 — A figure read from a cut-off listing (accuracy)

- **What happened:** verifying B1-C1's run of record, App Manager 6 listed the race lines of the database job's log through `head -20` and wrote "Its races ran 7 to 23 s each" in the evidence record. The listing held all 12 of the reference design's races and 8 of the adapter's 15; the 7 it cut off included the slowest, `race.withdraw_high` at 29.7 s, 0.3 s under the per-race cap.
- **Caught by:** B1-C1's exact-head review, finding 1.
- **Effect:** the record understated the job's time margin, which is the basis for deciding when the job's budget goes to the Dev Manager. No result changed, and nothing was decided on it before the correction.
- **Correction:** the bullet is corrected in place and marked; the margin goes to the Dev Manager with Stage B2's prompt (DM-16).
- **Prevention:** a range, a count or a maximum written into a record comes from the whole source, never from a truncated listing; when output is truncated, the figure is computed over the full file (for example `grep … | sort`) and the line count is checked against the expected total.

### AM6-03 — Owned paths that missed what a new dependency needs (scope)

- **What happened:** Stage B2's prompt let the session pin `getstream` and `pyjwt` in `services/api`'s development scope and named the files the pin touches: `requirements-dev.in`, `requirements-dev.lock` and `dependency-inventory.json`. It did not name `services/api/pyproject.toml`, where mypy needs an override for an SDK that ships no type information, or the API README, which describes the component's dependencies. The session changed both without stopping (section 5 said "Nothing else. Report any other change you think is needed"), and reported the first.
- **Caught by:** App Manager 6, verifying Stage B2's paths against section 5.
- **Effect:** two small, reasonable changes outside the prompt's words, which now need the Dev Manager's disposition (DM-17 item 4). No check was weakened: the override applies to `getstream` alone.
- **Correction:** both go to the Dev Manager in DM-17, with the recommendation to accept them.
- **Prevention:** when a prompt adds a dependency to a component, its owned paths name the component's type-check and lint configuration and its README as well as the dependency files, or say that they stay unchanged and why.

## App Manager 7

### AM7-01 — A lock expectation copied without reading the lock (accuracy)

- **What happened:** B2-C1's prompt, revision 2, applied DM-17 5.1 as written: regenerate the API's development lock with the harness's lock as a constraint, and leave `tzdata`, "which only the API holds", as resolved; the prompt added "nothing else moves". The lock before the alignment lists `tzdata` `# via python-dateutil`: only `python-dateutil` 3.0.0 required it, so aligning `python-dateutil` to the harness's 2.9.0.post0 left it an orphan, and uv dropped it.
- **Caught by:** the B2-C1 session, which recorded the deviation and did not edit the lock by hand.
- **Effect:** none on the work: the session handled it correctly, `pip check` and every API check pass without `tzdata`, and nothing was decided on the wrong sentence. The pin test's docstring repeats the sentence, and B2-C2 corrects it. The Dev Manager reads the deviation in DM-18.
- **Correction:** the evidence record, "Manager verification of Stage B2-C1", and the brief's B2-C2 point v record it; B2-C2's prompt corrects the docstring.
- **Prevention:** when a prompt predicts how a lock will change, the manager derives the prediction from the lock's own `# via` lines first, and quotes a condition's expectation only after checking it against them.

### AM7-02 — "Each push runs the workflow" for a branch outside its filter (accuracy)

- **What happened:** B2-C1's prompt, revision 2, said "Each push runs the Foundation workflow on your branch", inherited from B2's prompt. The workflow's `push` trigger names `main`, `app-builder-1/**`, `app-planner-1/**` and `claude/**`; the session's harness named its branch `ccr-a4379c5f-jeokfe`, so none of its pushes started a run, and its check 6 (the run of record) could not be met.
- **Caught by:** the B2-C1 session, which ran the workflow's checks locally and reported that no run existed.
- **Effect:** B2-C1's offline code had no CI run until the manager integrated it; the run of record is PR31's run on the integrating head. No result was wrong.
- **Correction:** B2-C2's prompt names the filter and tells the session to say when its branch is outside it; the brief's B2-C2 point vi and a new step-5 bullet in the manager workflow say the integrating head's PR run is then the run of record, for the Dev Manager to read in DM-18; whether the filter should name such branches goes to M04's brief.
- **Prevention:** the manager workflow's step 5 bullet "A session branch outside the push filter"; prompts state the filter rather than promise a run.

### AM7-03 — A cross-reference to the wrong item (accuracy)

- **What happened:** B2-C2's prompt, revision 1, moved the Video and Feeds lockdown from B2-C1's item 4.4 to item 6 and its dry run to item 6.1, but its "Never" line still said the session may send "the Video and Feeds `PUT`s that section 4 item 5.1 plans"; item 5.1 is the chat target's dry run. Revision 2 carried it, and the Dev Manager's read (DM-18) did not mention it.
- **Caught by:** App Manager 7, reading revision 2 in full before giving it to Nathan.
- **Effect:** none: no session ran either revision. Read literally, the line would have allowed no Video or Feeds `PUT` at all, since item 5.1 plans none, and the session would have stopped at item 6 as a departure.
- **Correction:** revision 2 reads "section 4 item 6.1" before it goes to Nathan. The fix changes a reference, not what the prompt allows; the review log's DM-18 entry lists it for the next consultation to confirm. DM-19 item 6 confirmed it, and the Dev Manager recorded its own share (DM-18 read revision 1 without catching the reference) and now checks every cross-reference in a prompt it reads.
- **Prevention:** when a revision renumbers or moves an item, the manager searches the prompt for every "item N" reference and checks each against the new numbering before the revision is committed.

### AM7-04 — An allowed-change set that left out the plan's own effects (accuracy)

- **What happened:** B2-C2's prompt, revisions 1 and 2, said of the comparison after the chat apply: "The only changes allowed are D1 and the class-2 types' grants", carrying DM-17 2.3's allowed set ("D1 and D4"), which named the application, the chat types and the call types and visibilities. B2-C1's full view, which runs that comparison, also reads the roles, and a role's `scopes` lists the scopes in which it holds grants, so emptying the chat type `agent`'s grants necessarily removes `agent` from the `scopes` of the nine roles that held them. App Manager 7 wrote the allowed set without deriving what the planned change does to the roles read, so the rule did not allow those nine fields.
- **Caught by:** the B2-C2 session, which reported them as fields outside the planned grants, beside the unplanned `blocklist_behavior` field (D6).
- **Effect:** none on the application or the result: the session also stopped on D6, which the rule rightly did not allow, so the stop happened either way. Read as written, the rule would have stopped the session on the roles' `scopes` alone, and the products apply's rule would have done the same for `user` and `guest`.
- **Correction:** the brief's B2-C3 point i states the derived changes before the apply: a role's `scopes` losing exactly the scopes in which the apply emptied all of its grants. DM-19 approved the rule with conditions 2.1 to 2.4 and confirmed this entry; the Dev Manager recorded its own share (the allowed set began in its DM-17 2.3, and DM-18 3.1 re-read it).
- **Prevention:** when a prompt states what a comparison may show after a change, the manager derives every field the planned change alters in every read the comparison covers (here the roles read as well as the types), and lists them, before the prompt is committed.

### AM7-05 — Plain words that outran the record (accuracy)

- **What happened:** writing the D8 message for Nathan, revision 1, App Manager 7 simplified the record and lost accuracy: "four things" with three listed (the two call types counted as one item); "a second kind of chat room" for the chat type `agent`, when six other kinds already existed; "the removals held", when the record shows them held from 21:14 and 22:29 to 22:31 UTC on one evening; and (b) closing "every way a Stream change could reach a member, permanently", when it closes the app's way in and Stream's server side still needs the settings check. It also left out two of OD-32's lines: what (a) costs, and what (b) leaves open.
- **Caught by:** the Dev Manager, reading the message in DM-20 before it went to Nathan (OD-32).
- **Effect:** none on Nathan: revision 1 did not go to him. Revision 2 uses DM-20's words as written.
- **Correction:** the message's revision 2, in DM-20 section 7's words.
- **Prevention:** before a plain-language message goes to Nathan, the manager checks every count, comparison and duration in it against the record line by line, avoids absolutes ("every", "permanently") unless the record shows them, and gives each option all of OD-32's lines: what it is, what it costs, what it closes and what stays open.

### AM7-06 — An inference recorded as fact (accuracy)

- **What happened:** writing the brief's revision 8, point ii, App Manager 7 wrote that a send naming a sender Stream does not hold "is accepted and creates that user (M5)". The run shows M5 accepted, and that the user existed afterwards. Its creation by the send is an inference: C4's read found the user absent before M5, and D10's read found it after. The evidence record says so; the brief did not.
- **Caught by:** Stage B2's exact-head review (focus area 9), as a precision, not a finding.
- **Effect:** none on a decision. DM-20 item 2 approved no adapter change on the same evidence, and the inference is well supported.
- **Correction:** the brief's revision 10 and the P11 plan mark it an inference, in the evidence record's terms.
- **Prevention:** when a record summarizes another record, keep its qualifiers ("by inference", "not shown live") with the claim.

### AM7-07 — A branch head left stale in the handoff (follow-through)

- **What happened:** integrating DM-20's report (`ca806e3`, merge `855a92b`), App Manager 7 updated the review log and the Dev Manager's state, but not the handoff's branch list, which kept `claude/dev-manager` at DM-19's `821efc7`.
- **Caught by:** App Manager 7, listing the remote branches when it added B2-C4's session branch.
- **Effect:** none; no session read that line in between. PR31's body named `ca806e3`.
- **Correction:** the handoff's branch list, checked against `git ls-remote` on 24 October.
- **Prevention:** at each integration, the manager lists the remote branches and updates every line of the handoff's branch list, not only the new branch's.

### AM7-08 — A session's completeness claim repeated unchecked (accuracy)

- **What happened:** recording B2-C4, App Manager 7 read `_without_ids` and described it accurately in the evidence record ("replaces every value of `self.ids`"). But PR31's body and Implementation Control repeated the session's wider claim, "every run identifier generalized". The manager had not checked the strings that reach the results after `_generic` has already rewritten the prefix.
- **Caught by:** B2-C4's exact-head re-review (C4R1).
- **Effect:** none on a decision. The re-review caught it before the merge, and B2-C5 makes the claim true.
- **Correction:** PR31's body and Implementation Control are corrected with the re-review's record.
- **Prevention:** a summary for PR31 or Notion repeats a completeness claim ("every", "all") only after the manager has checked it against the code paths that feed the result; otherwise it describes the mechanism.

### AM7-09 — The manager's own next step left waiting on Nathan (follow-through)

- **What happened:** after integrating DM-21's report, App Manager 7 told Nathan "NOTHING NEEDED" and said it would read Codex's review and the final run when his next message arrived. Reading Codex's review, verifying the run and merging PR31 were the manager's own steps, with nothing of Nathan's needed. So was writing Stage C's design afterwards.
- **Caught by:** Nathan: *"You don't have a planned next step?"*
- **Effect:** PR31's merge and Stage C's design waited one relay turn. No record was wrong.
- **Correction:** the manager read Codex's review and verified the final run, merged PR31 and recorded the receipt (`d0439fc`). It then wrote Stage C's design and DM-22 in the same turn.
- **Prevention:** before ending a turn, the manager checks the handoff's next actions. Any step that needs nothing from Nathan or another session, it takes now. A message that ends a turn is "NOTHING NEEDED" only when the next step is someone else's.

### AM7-10 — A session's limit turned into an absolute in the P11 plan (accuracy)

- **What happened:** recording C1-C1, App Manager 7 wrote in the P11 plan that the reads' guards meant "no enclosing Django transaction can hold their locks across it". It also carried the session's C1C1-X1 (raw `BEGIN`) as the remaining limit. The manager had checked neither claim. Django's own `transaction.set_autocommit(False)` passes both guards, and the pinned psycopg already refuses a raw `BEGIN`.
- **Caught by:** C1-C1's exact-head re-review (R1).
- **Effect:** none on a decision or a member. The re-review caught it before PR32 merges, and nothing is served.
- **Correction:** the P11 plan's line and the manager's verification note are corrected in place, marked as corrections. C1-C2 closes the path in code.
- **Prevention:** AM7-08's rule applies to the manager's own summaries as well as to a session's claims. A record says "no", "never" or "every" only when the manager has checked the paths it covers. Otherwise it states what the mechanism does.

### AM7-11 — A follow-up due "before Stage C" not decided when Stage C started (follow-through)

- **What happened:** DM-17 (item 5) approved B2-C1's handling of the harness client's `npm ci` advisory, and set its follow-up to be decided before Stage C, "whose mobile app has its own lock". App Manager 7 kept it among the handoff's recorded follow-ups. It then wrote Stage C's design and C1's prompt without deciding it, and C1 ran and merged first.
- **Caught by:** App Manager 7, updating the handoff after PR32 merged.
- **Effect:** none. C1 changed no dependency. The advisory's package, `follow-redirects` 1.16.0, is only in the harness's client lock: the mobile app's and the contracts' locks hold none. No live harness run has occurred since.
- **Correction:** decided before C2. The P11 plan carries the lock's update as a fix required before the harness's next live run.
- **Prevention:** before writing a stage's first prompt, the manager reads the handoff's recorded follow-ups for any due "before" that stage, and decides or schedules each one first.

### AM7-12 — A review question put to Nathan instead of the Dev Manager (follow-through)

- **What happened:** after verifying Codex's CX8 on PR33 (the read cursor advances past messages not yet scrolled into view), App Manager 7 carried it to the P11 plan, following CX4 to CX7, and replied on Codex's thread. In the same message it asked Nathan whether to fix it before the merge instead. That choice is a review question that no correction class decides. OD-32 sends such questions to the Dev Manager first, and Nathan receives only what the Dev Manager refers to him. The manager's carry disposition had also not weighed that CX8 misses item 8 of C2's own prompt ("when the member has seen newer messages").
- **Caught by:** Nathan: *"I don't feel comfortable answering that question. It should be an escalationf for the dev manager"*.
- **Effect:** none on the code or a member. PR33's merge is held for the Dev Manager's read, and the reply on Codex's thread ("not fixed in this PR") may need correcting.
- **Correction:** DM-23 to the Dev Manager, with a recommendation of a correction pass, C2-C1. The merge is held.
- **Prevention:** when a verified finding leaves a choice between fixing it before a merge and carrying it, and no correction class decides it, the manager consults the Dev Manager before saying anything to Nathan. A finding that misses an item of the stage's own prompt is weighed as such, not only by the precedent of earlier carried findings.

### AM7-13 — An exact-head review requested before Codex had reported on that head (process)

- **What happened:**
  - App Manager 7 integrated C2-C1 and gave Nathan its exact-head re-review prompt from `83ce64d` on 25 October. Codex's automatic review of C2-C1's head `73ef97e` had started at 00:22:36 UTC and was still running.
  - Codex posted CX9 at 00:25 UTC, a verified defect in the code under review. The manager sent DM-24, whose recommended outcome, a correction pass, changes that code.
  - In the same message, it told Nathan that the re-review should continue because "its report covers C2-C1's own diff". A review of a head that is about to change certifies nothing for the merge, and the work goes to waste.
- **Caught by:** Nathan: *"You requested a premature review, and now you are looking for a dev manager consultation. ... I have not submitted "review session for P06.2 Stage C2-C1" and will not due to your confused context. Your subsequent dev manager escalation invalidates that."*
- **Effect:** none on the code or a member. C2-C1's re-review never ran; its prompt is withdrawn. DM-24 revision 1 assumed the re-review was in flight, so revision 2 corrects that. App Manager 8 receives DM-24's answer (OD-46).
- **Correction:**
  - the re-review prompt is marked withdrawn;
  - DM-24 revision 2 states that the re-review did not run, and proposes one exact-head re-review after any correction pass, given only after Codex has reported on that head;
  - the evidence record, the brief's Sessions, the handoff and Notion are corrected.
- **Prevention:**
  - Codex reviews each new head within minutes. Before giving Nathan an exact-head review prompt, the manager waits for Codex's review of the head's code commit to report, and handles any finding first.
  - When a new finding may change the code under a review that is already with Nathan, the manager tells Nathan to hold that review. It never tells him to continue it.

### AM7-14 — A direction to create the successor read as Nathan's own hand start (accuracy)

- **What happened:** Nathan wrote: *"It's time to create a new Glow App Manager Session. ... I will submit the DM-24 request, create a new session to receive it. It will be Glow App Manager 8."* App Manager 7 read "create a new session" as Nathan's own act. It recorded OD-46, the handoff, the start procedure and Notion as a hand start, with a replacement PR for PR33. It then told Nathan to start App Manager 8 himself.
- **Caught by:** Nathan: *"i told you to create the Glow App Manager 8 session"*.
- **Effect:** a delay, and records that briefly named the wrong path (a replacement PR instead of the manager branch as the successor's outcome branch). No PR was closed and no branch was created.
- **Correction:**
  - OD-46, the handoff, the start procedure, DM-24's header and Notion are corrected;
  - App Manager 7 creates App Manager 8 with the remote-session tools, in `Glow App - No Stream`, with the manager branch as its outcome branch (OD-31).
- **Prevention:** a direction to the outgoing manager that says it is time to create a new manager session is OD-31's case: the outgoing manager creates the successor. When the words leave unclear who creates it, the manager asks in one line before recording either path.

## App Manager 8

### AM8-01 — A start report and a consultation sent without reading the PR's open threads (follow-through)

- **What happened:** App Manager 8 started, read the handoff, found DM-24's report and sent Nathan its first report with DM-25 revision 1, saying nothing else was open. It read PR33's check runs and body, but not its review threads. Codex had posted CX10 at 00:42 UTC (on C2-C1's cursor code), before App Manager 7's handover commit; the handover did not record it, and App Manager 8 did not find it.
- **Caught by:** App Manager 8, reading PR33's review threads when Codex's next summary reported unresolved findings.
- **Effect:** DM-25 revision 1 went to Nathan without CX10, which needs the same Dev Manager read (its fix changes DM-23 2.3's rule). If carried, the Dev Manager would have answered without it. No code, prompt or merge was affected.
- **Correction:** CX10 verified and recorded in the evidence record; DM-25 revision 2 adds it as item 3 and replaces revision 1; Nathan is told to carry revision 2 only.
- **Prevention:** at start, and before any message that says nothing else is open on a PR, the manager lists the PR's review threads and Codex's latest summary, and checks each unresolved thread against the records.

### AM8-02 — A records commit named as a merge commit (accuracy)

- **What happened:** App Manager 8 wrote on Notion's *Dev Manager — reviews and approvals* that DM-24 was "merged at `1ec5186`". `1ec5186` is the records commit after the merge; the merge is `f87f3b5`, as earlier rows name the merge itself. The review log named no SHA.
- **Caught by:** Dev Manager 3, comparing Notion with the repository in its start note.
- **Effect:** none on a decision; a reader following the SHA finds the records, not the merge.
- **Correction:** the review log and Notion name `f87f3b5`.
- **Prevention:** when a record names a merge, the manager takes the SHA from `git log --merges -1` after the merge, not from the batch's last commit.

### AM8-03 — A defect's effect and reach overstated (accuracy)

- **What happened:** recording CX10, App Manager 8 wrote that the unread count "never clears" and that the defect reaches "any member who sends 20 messages in a row after an unread one", in the evidence record, DM-25, the review log and Notion. The count clears once the member views a later incoming message, and through this app the defect takes a missed view, since sending usually brings the incoming message into view.
- **Caught by:** Dev Manager 3, DM-25 section 5.
- **Effect:** none on the verdict, which DM-25 reached on C2's item 8; the records overstated the defect.
- **Correction:** the evidence record's CX10 section, the review log's DM-25 row and the Work Register row state the outcome and reach in DM-25 3.7's terms, marked as corrections.
- **Prevention:** AM7-05's and AM7-10's rule applies to a defect's effect as well as to a fix: "never", "any" and "every" only when the manager has traced the paths that end it. For a stuck state, the manager names what clears it.

### AM8-04 — A finding paraphrased into its reverse (accuracy)

- **What happened:** writing *Implementation Control*'s status after the re-review, App Manager 8 summarized F3 as "a revocation drops a list read begun after it started". Read with "it" as the revocation, that says the opposite of the finding: a list read made after a revocation is kept (DM-24 1.3). The review's words are "begun after the authority change that led to it".
- **Caught by:** Dev Manager 3, DM-27 4.1.
- **Effect:** none on a decision; the repository's records used the review's words.
- **Correction:** Notion's line now uses the review's words; the P11 plan's F3 limit quotes them.
- **Prevention:** a finding's timing or causal clause is copied in the source's words, not shortened, in every summary.

### AM8-05 — Proposed tests that could never fail (accuracy)

- **What happened:** DM-27's proposed d.2 asked C2-C3 for one test per clear of `cursorKnown` (F2), beside d.1's `cursorKnown && from >= 0`. `lastRead` and `cursorKnown` are set and cleared together, so under d.1 neither clear can change a result, and no such test can fail under its reversal: the same kind of error as DM-24 1.4's impossible pairings (DM-26 item 1).
- **Caught by:** Dev Manager 3, DM-27 section 3, before any session met it.
- **Effect:** none; DM-27 1.1 removes the flag and drops the tests.
- **Correction:** C2-C3's prompt quotes DM-27 1.1 to 1.4, not d.1 to d.4.
- **Prevention:** before proposing a test condition, the manager checks that a reversal of the code it covers can make it fail, given every other condition proposed with it.

### AM8-06 — A stuck state's effect and end stated without tracing them (accuracy)

- **What happened:** recording CX12, App Manager 8 wrote that the history is "out of order and partly unreachable in the open conversation until it is reopened", and cited `:248` for the `stale` branch. The messages stay in order with a silent gap; leaving and reopening the same conversation keeps the window (`select()` returns at once, `:124`), so the state lasts until another conversation or account is selected, a revocation, another `stale` reload or a restart. The branch is at `:244`.
- **Caught by:** Dev Manager 3, DM-28 section 3 and 4.3.
- **Effect:** none on the verdict; the records overstated one part and misstated the end.
- **Correction:** the evidence record's CX12 lines, marked as corrections.
- **Prevention:** AM8-03's prevention ("for a stuck state, the manager names what clears it") repeated here. So before writing a stuck state's end, the manager now traces every call that could reset it (here `select`, `closeConversation`, `resetConversation`, `revoke`), and cites a line only after reading it at the commit named.

### AM8-07 — A Notion property left behind its page body (follow-through)

- **What happened:** writing CX12 and DM-28 to the Work Register row, App Manager 8 updated the page body but not the Next Action property, which stayed at `9776c6f`.
- **Caught by:** Dev Manager 3, DM-28 4.1.
- **Effect:** a reader of the property saw a step already past; no decision used it.
- **Correction:** the property is updated in this batch.
- **Prevention:** this repeats AM5-02 and AM5-03, whose prevention is already the manager workflow's checklist item ("update every property and page body that states it"). The manager now writes the Work Register's property and body together on every update, and reads both back.

### AM8-08 — A state change stated without its scope (accuracy)

- **What happened:** writing C2-C4 to *Implementation Control*, App Manager 8 wrote that "Show earlier messages" is idle once the reload merges. The code turns only a `loading` state into `idle` at the replacement; an earlier `error` is kept (`store.ts:245`). The manager's own verification in the evidence record stated it correctly; the Notion summary dropped the qualifier, as DM-28 1.2's words and the session's record had.
- **Caught by:** Dev Manager 3, DM-29 1.3.
- **Effect:** a reader of Notion could take the observation DM-29 decided as already fixed; no decision used it.
- **Correction:** the phrase is corrected in this batch, and the evidence record's two unscoped lines are annotated (DM-29 1.3).
- **Prevention:** a summary of a state change names which state changes, in the code's terms, and is checked against the verification it summarizes before it is written (AM8-03 and AM8-04's kind: a summary that says more than its source).

### AM8-09 — A diffstat written in the wrong order (accuracy)

- **What happened:** "Manager verification of Stage C2-C3" gave `store.ts` as +16 −14 for `1506986..ccf8392`; `git diff --numstat` gives 14 added and 16 removed.
- **Caught by:** the combined exact-head re-review of C2-C3 and C2-C4, finding 13.
- **Effect:** none on a decision; a record figure was reversed.
- **Correction:** corrected in place, with an annotation.
- **Prevention:** a diffstat in a record is pasted from `git diff --numstat` or `--shortstat` output, not retyped.

### AM8-10 — Push and PR runs swapped (accuracy)

- **What happened:** reporting CI on `ab05992`, `c3cce7a` and `c2b7929` to Nathan, App Manager 8 called the run whose application jobs all ran the push run, and the run that skipped them the PR run. It is the other way round: on a Markdown-only commit, the push run compares with the branch's previous head and skips the application jobs; the PR run compares from the merge base with `main` and runs them all.
- **Caught by:** Dev Manager 3, DM-30 4.3 (for `c2b7929`); the manager then checked the others with `get_workflow_run`.
- **Effect:** none on a decision; no repository record carried the swap (the evidence record's labels for `33bae36` are right).
- **Correction:** recorded in the evidence record (DM-30's lines).
- **Prevention:** a run is named by the `event` field of `get_workflow_run`, never by which jobs it skipped; the pre-merge checklist names the PR run on the final head (DM-30 4.3).

### AM8-11 — Notion's standing status bullets left stale (follow-through)

- **What happened:** each records batch updated the lead paragraph of Notion's *Implementation Control* and read back the strings it had edited. The page's standing bullets (Manager, Dev Manager, `main`, branches, mistakes, phase, next items) stayed at App Manager 7's state of 24 October, and its procedure copy stayed stamped `51844a5`. The match check compared only what each batch changed. App Manager 7's batches had done the same.
- **Caught by:** the M05 review, finding 30.
- **Effect:** for about two days Notion misstated the manager, the Dev Manager, `main` and the branches. No decision rested on it.
- **Correction:** the bullets corrected and read back on 26 October. The procedure copy goes with M05's proposal S5 to DM-31.
- **Prevention:** the match check reads the whole status section, not only the edited strings. M05's claims checklist (P-7, for DM-31) carries it.

### AM8-12 — The handoff over its 5 KB limit (process)

- **What happened:** the documentation map keeps the current handoff under 5 KB (DM-01 P3). It was last under at `2542a06` on 23 October and reached 20.9 KB by PR33's merge. App Manager 8's archive at `f669f37` halved it to 10.9 KB but left it over, with follow-ups whose only home was the handoff.
- **Caught by:** the M05 review, finding 38.
- **Effect:** the handoff changed in most records batches, and gated follow-ups lived only in a routing file.
- **Correction:** on 26 October the follow-ups moved to their owning homes (the P06.2 brief's "Carried to later changes", the M02 brief and the P11 plan), and the handoff went under 5 KB.
- **Prevention:** each records batch checks the handoff's size with `wc -c` before its commit. M05's P-7 proposes the standing rule (DM-31).

### AM8-13 — Two status bullets left stale again (follow-through)

- **What happened:** the sync that stamped Implementation Control at `89f2601` updated the lead paragraph but not the `main` bullet, which said "No PR is open" while PR34 was open, nor the Dev Manager bullet, which said DM-31 "goes to it next" after Dev Manager 3 had answered it (`8d51446`). AM8-11's prevention, reading the whole status section back, was not applied to that sync.
- **Caught by:** App Manager 8, reading the whole status section at the `72c60dd` sync.
- **Effect:** for about an hour Notion misstated the open PR and DM-31's state. No decision rested on it.
- **Correction:** both bullets, the phase and next-items bullets and the branch heads corrected and read back at the `72c60dd` sync.
- **Prevention:** AM8-11's, applied to every sync: after the edits, fetch the page and check every status bullet against the handoff, not only the edited strings. The claims checklist's last line already says so.

### AM8-14 — A TypeSafe reading in a brief (records)

- **What happened:** the commit that gave M04's prompt to Nathan wrote the prompt's reading ("Opus 5.5 at extra high, flagged at the boundary with max") into the brief's Sessions line. Step 3 says the readings live in the prompt's header and the Notion uses table only, not in briefs, handoffs or reports (DM-01 P8). PR35 merged it.
- **Caught by:** App Manager 8, rereading the Sessions line to add the integration.
- **Effect:** none on a decision. The brief repeated, correctly, what the header holds; a reader could take it for a recommendation that outlives the prompt.
- **Correction:** the line now points to the prompt's header and the uses table, in M04's PR.
- **Prevention:** before a records commit that names a prompt, search the changed briefs, handoffs and reports for a model name with a rung (`grep -nE '(Fable|Opus|Sonnet|Haiku) [0-9.]+ at'`); only Nathan's pick, the cell he ran, may stand there.

### AM8-15 — A run ID written before it was read (accuracy)

- **What happened:** opening the docs-only PR37, the manager wrote its pre-merge checklist with a PR run ID, 40367951219, and ticked the item. No run had been read: the PR had just been opened, and its run did not exist yet. The ID was a placeholder that looked like evidence.
- **Caught by:** App Manager 8, minutes later, when it checked the runs on the head to fill in that item.
- **Effect:** for a few minutes PR37's description claimed a run of record that no one had read. Nothing was merged on it.
- **Correction:** the description now names the real PR run, 40375587337 on `7bc15c0`, read with its jobs and the gate's line (`Ordinary documentation: application jobs intentionally skipped`).
- **Prevention:** the claims checklist's rule applies to PR descriptions too: an ID, a count or a result goes into any record only after it is read, and an item not yet checked stays unticked and says "pending".

### AM8-16 — The next item named, but no handoff given (follow-through)

- **What happened:** after PR37 merged, the manager reported the merge, named M06 as the next item (OD-49) and said "I write its brief next", then ended its turn with "NOTHING NEEDED". It had written no brief and no prompt, so Nathan had nothing to run, and the relay stopped on the manager.
- **Caught by:** Nathan: *"ok, why did you not give me a handoff for the next task?"*
- **Effect:** one relay round lost. No work was wrong.
- **Correction:** the same turn wrote M06's brief and its assessment prompt, with the prompt's TypeSafe reading, and gave Nathan the prompt.
- **Prevention:** a report that closes an item carries the next item's handoff in the same message: the prompt or the consultation, ready to run. "NOTHING NEEDED" is used only when nothing waits on the manager; when the next step is the manager's own work, the manager does it before reporting.

### AM8-17 — A required command needed a host the prompt excluded (accuracy)

- **What happened:** M06 stage two's prompt required `npm audit signatures` (the new-package review, DM-35 section 8) and limited the network to the npm registry and `docs.expo.dev`. The command refreshes Sigstore's public TUF metadata from `tuf-repo-cdn.sigstore.dev` when its cache is older than npm's seed, so the prompt contradicted itself.
- **Caught by:** the stage-two session, which recorded the contact as a deviation and did not run the command again.
- **Effect:** one contact with a host outside the prompt, fetching public signed key data with no credential. The command then failed on another package's attestation, and the session checked the registry signatures locally instead.
- **Correction:** recorded in the stage-two record's "Manager verification".
- **Prevention:** before a prompt requires a command, the manager checks which hosts it contacts and names them in the prompt's network line, or drops the command.

### AM8-18 — A session's note for the Dev Manager not routed (follow-through)

- **What happened:** M06 stage two's record said "one precision for the Dev Manager": the brief names `noxcturnal`'s maintainer, not its publishing identity, and the version was published by GitHub Actions through npm's trusted publishing without a provenance attestation. The manager's verification checked the package's facts but did not route the note to the Dev Manager.
- **Caught by:** the exact-head review, finding 2.
- **Effect:** none yet; PR38 had not merged. The note would have reached the merge unread by the Dev Manager.
- **Correction:** DM-36 carries it with the review's finding 1, before the merge.
- **Prevention:** the manager's verification lists every item a session addresses to the Dev Manager or to Nathan, and routes each in the same batch.

### AM8-19 — Pruned prompts left with unpinned Notion links (records)

- **What happened:** when the manager pruned M05's prompt and DM-31's consultation (`7bc15c0`), M04's four prompts with DM-32's and DM-33's consultations (`1bf067b`), and M06's assessment prompt (`0139b10`), it pinned the repository's links but left Implementation Control's links to those files on the manager branch. Nine links there pointed at files that no longer exist.
- **Caught by:** the manager, listing Implementation Control's ephemeral links while pinning M06's after PR38 merged.
- **Effect:** a reader following those links in Notion got GitHub's "not found" from 26 October or 1 November until this fix. No decision rested on them; the repository's links were pinned.
- **Correction:** the nine links, and M06's three, now point at the commit before each prune. Every remaining manager-branch ephemeral link in the page names a file that exists.
- **Prevention:** a prune batch lists every link to the pruned files in the repository and in Notion (Implementation Control and the Work Register rows), pins each to a commit that holds the file, and reads Notion back before it reports the prune.

### AM8-20 — A prompt that let a records push cancel the code head's run (prompt)

- **What happened:** P06.2-F's prompt said "Commit and push… The run of record is the one on your last code commit." The Foundation workflow cancels a branch's in-progress run when a newer push lands, and a Markdown-only push's run skips the application jobs. The session pushed its draft record while the run on its code head `3db50d8` was in progress, so that run was cancelled, and the records head's run covered no code.
- **Caught by:** the session, which stopped and asked Nathan.
- **Effect:** about 40 minutes and one extra cycle. Nathan approved a `--force-with-lease` reset of the session's own branch to `67b0201` and the fast-forward push of `3db50d8`; run 41359462167 is the run of record. No commit was rewritten.
- **Correction:** none needed in the code; the record and the brief's "Sessions" say what happened.
- **Prevention:** every implementation prompt that names a run of record says: push the code, wait for its run to complete, and push records only after it, or push code and records together in one push.

### AM8-21 — A miscount and an unchecked claim in a verification (accuracy)

- **What happened:** P06.2-F's Manager verification said the 25 paths were "18 changed, 5 added, 2 removed"; `git diff --name-status 67b0201 3db50d8` gives 17 modified, 6 added and 2 deleted. It also said "Expo still inlines it there" of the layout's mode, repeating the session's sentence. The manager had read the diff, not a bundle; a development bundle reads the mode through Expo's env module, `_expoVirtualEnv.env.EXPO_PUBLIC_GLOW_MODE`, as it reads the two unchanged reads.
- **Caught by:** the exact-head review, findings 7 and 10.
- **Effect:** records only. The total of 25 was right, and the guard's behavior is unchanged.
- **Correction:** both sentences corrected in place in the record, marked.
- **Prevention:** a verification's counts come from a command's output (`git diff --name-status … | cut -c1 | sort | uniq -c`), quoted as counted; a claim about build output either comes from reading that output or is attributed to the session that made it.

### AM8-22 — Implementation Control's standing bullets left at 26 October (follow-through)

- **What happened:** from 26 October to the handover on 2 November, each Notion sync prepended a new entry to the opening paragraph of Implementation Control's "Current status" and left the section's standing bullets as they were. At `76dbe4a` they still said that App Manager 8 was the manager with PR37 open, that `main` was `35a5827` with PR38 open, the branch list of 26 October 18:50 UTC, M06 as the next item, a Phase line ending at M04, and a mistakes list ending at AM8-18. Recorded by App Manager 9.
- **Caught by:** App Manager 9, reading the whole section before its first sync.
- **Effect:** a reader of the bullets alone got a state a week old. The opening paragraph, the handoff and the Work Register row were current, and no decision rested on the bullets.
- **Correction:** the six bullets are brought up to date in App Manager 9's first sync (at `c6108e4`'s records), and read back. The same gap was on *Dev Manager — reviews and approvals*, whose consultations stopped at DM-32 (last edited 26 October); DM-33 to DM-37, with DM-38, were added at `903c41f`'s sync and read back.
- **Prevention:** it repeats AM8-11 and AM8-13, whose prevention is already in the manager workflow's claims checklist ("read back the whole status section, not only what changed"). The checklist item is unchanged; what was missing was running it: each sync's readback now lists the section's standing bullets by name with the state each states, against the handoff.

## App Manager 9

### AM9-01 — A Notion match claimed from its first paragraph (accuracy)

- **What happened:** App Manager 9's first report told Nathan that "Implementation Control's status section and the P06.2-F Work Register row both match `76dbe4a`". The page is over 180,000 characters, and the manager had read only the status section's opening paragraph; the section's standing bullets did not match (AM8-22). The report said it had read only the status section, which was itself more than it had read.
- **Caught by:** App Manager 9, reading the whole section before its first sync.
- **Effect:** one line of one report to Nathan; nothing was decided on it.
- **Correction:** this entry, the bullets' correction (AM8-22), and the next report to Nathan, which says so.
- **Prevention:** the claims checklist's "say *every*, *no* or *never* only after tracing each path" covers a match claim: a match is stated only for the parts read, by name, or after reading the whole section.

### AM9-03 — A session's completeness claim repeated after testing only its own forms (accuracy)

- **What happened:** C1's record said its type check "finds Glow's data by type … through any binding" and that "every way that type can be dropped or widened in the file is either a refusal above or a type error". App Manager 9's verification re-ran PA, PB, PC and finding 2's reversal and confirmed the one evasion the record named, then wrote "through any binding" in its own words in the delta re-review prompt, the Work Register row, Implementation Control and its reply on Codex's thread (`display-rule.test.ts:133`). It tried no form of its own.
- **Caught by:** C1's delta re-review, findings 1 to 5: more than 20 edits confined to `screen.tsx` or `rows.ts` pass the test, `tsc` and ESLint. The manager re-ran three; each passed.
- **Effect:** the claim reached the prompt (which asked the reviewer to test it, so the review was not misled), Notion and a PR comment. No merge rested on it.
- **Correction:** the record's "Delta re-review of correction C1" states the finding; Notion's texts are corrected at this batch's sync; the PR thread gets a reply when C2's fix is on the PR.
- **Prevention** (as DM-38 4.1 and 4.2 strengthen it): it repeats the mechanism of AM7-08 and AM8-21's second half, a session's claim repeated unchecked.
  - A verification that meets a completeness claim ("any", "every", "all") tries forms the session did not list, at least two, recording each with its result, **and** still attributes the claim to the session, with its own forms and their results beside it. No test over source proves "through any binding", so the manager never makes such a claim in its own words (DM-38 4.1).
  - Part of the cause was the brief: C1's Outcome 1 asked for a check that "fails … through any binding", which no source check can show, and the session then claimed exactly that. A brief asks for named forms and a stated guarantee with its limits, never "any" or "every" over arbitrary code (DM-38 4.2). Brief revision 2 applies it to C1's Outcome 1 and to C2.
  - This applies the claims checklist's first item (say *every*, *no* or *never* only after tracing each path) to a session's words as well as the manager's own.

### AM9-04 — Times written from memory (accuracy)

- **What happened:** the current handoff's waiting checkpoint and branch-list headings carry a time. App Manager 9 wrote them without reading the clock: "13:20 UTC" at 16:32 (`903c41f`, corrected at `3cf2ee1`), "18:30" at 18:24 (`007377e`, corrected in the batch after it), and "20:30" at 21:51, caught before its push.
- **Caught by:** App Manager 9, reading `date -u` after writing each.
- **Effect:** two pushed records said a wait or a listing began at a time it did not; no decision rested on either, and the waits' causes were right.
- **Correction:** each time corrected from `date -u`.
- **Prevention:** a time that goes into a record comes from a command run in the same step (`date -u +%H:%M`, or a tool result's timestamp), never from memory; the records script takes it as an argument.

### AM9-05 — A recommendation in Notion that the consultation did not make (accuracy)

- **What happened:** syncing `6a9a6b5`, the manager wrote in Implementation Control's status lead and P06.2-F's Work Register row that DM-39 recommended restating the guarantee "and view models as their own item". The consultation's item 3 asked whether (c) should become its own item, and made no recommendation; the review log's row says the same. The commit message of `6a9a6b5` carries the same phrase.
- **Caught by:** Dev Manager 3, DM-39 section 9.
- **Effect:** Notion overstated the manager's position on one question for the time between the sync and this batch; the Dev Manager answered the question as asked, and nothing was decided on the Notion text.
- **Correction:** both Notion texts corrected at this batch's sync to say the timing was asked, with DM-39's answer; the commit message stays as history.
- **Prevention:** a Notion summary of a consultation is written from the consultation's own text, item by item ("recommended" only where it says so), and the readback compares each "recommended" in the summary with the consultation.

### AM9-06 — A prompt asked for evidence the manager had not checked exists (accuracy)

- **What happened:** C3's prompt and the brief's "Correction C3" Outcome 1 asked each item of "What it refuses, in its own terms" to name, by ID, the planted forms that pin it. The text came from DM-39 section 4.2's terms. The manager did not first check that each item had a planted form. Several did not: a rest read; an `in` check, a `for…in` or a destructuring assignment; some widenings; an inferred predicate; a type error; and two source-check items.
- **Caught by:** correction C3, its point 1. The session marked each such item "no planted form", confirmed each refusal by a probe and added none, as DM-39 1.1 requires.
- **Effect:** none on the code. The prompt asked for something that could not be met as written; the session reported it, and the open question went to the delta re-review (its focus 9).
- **Correction:** recorded in "Manager verification of correction C3"; the delta re-review's prompt states the gap and asks for a view on it.
- **Prevention:** when a prompt asks a session to cite evidence for each item of a list (an ID, a test, a run), the manager checks first that the evidence exists for each item, or the prompt says what to do where it does not.

### AM9-07 — A range on Implementation Control left behind the register (accuracy)

- **What happened:** Implementation Control's "Standing directions" section says which directions Notion's copy of the register holds. It still said OD-01 to OD-54 after OD-55 (1 November) and OD-56 (2 November) were added to the copy. App Manager 9's readbacks of the page covered the status section and its standing bullets, not the sections after the operating procedure.
- **Caught by:** App Manager 9, recording OD-57.
- **Effect:** a reader of Implementation Control alone would have missed two directions; the copy itself was current.
- **Correction:** the line now names OD-01 to OD-57, at this batch's sync.
- **Prevention:** a page's readback covers every section that names a range, a count or a commit, not only the section the batch wrote; adding a direction updates the register copy and that line together.

### AM9-08 — Narrowed words proposed without forms just inside them (accuracy)

- **What happened:** DM-40's option (a) proposed the words for finding 1's narrowed callback item: "a declared function, a `useCallback` result or an object property holding a function, given by reference". The manager had re-run the review's forms, but did not try forms just inside its own proposed words.
- **Caught by:** Dev Manager 3, DM-40 section 3. An accessor (F1c), a class field (G3) and an untyped literal given later (G2) pass the check and sit inside those words.
- **Effect:** none on the code; the Dev Manager gave section 4.2's syntax-exact words instead, and C4 uses them.
- **Correction:** recorded in the review log's "DM-40" and the record's dispositions.
- **Prevention:** AM9-03's prevention extends to proposals. Wording the manager proposes for what a check refuses is tried with forms just inside its words before it is proposed, or the proposal says it is untried. Words name syntax, not categories.

### AM9-09 — Uses rows without the PR field (accuracy)

- **What happened:** the uses-table rows "P06.2-F C3 delta re-review" and its revision 2 were created from the skill's printed row, which has no PR key, without adding the PR field that the manager's earlier rows carry.
- **Caught by:** Dev Manager 3, DM-40 section 8.
- **Effect:** the two rows did not name their PR for five days.
- **Correction:** both rows name PR40, at this batch's sync.
- **Prevention:** before creating a uses row, add the PR field (the PR, its scope and the code head) to the skill's printed properties.

### AM9-10 — Asked Nathan to perform a GitHub Actions re-run (process)

- **What happened:** C4 stopped because its push run, 42464917902, failed in two jobs that C4 does not touch: a 504 while `setup-python` downloaded Python, and a rendered test that calls `page.goBack()` straight after a logout click. The manager verified C4's code, diagnosed both failures, and then asked Nathan to use "Re-run failed jobs" on the run page. It posted the same request on PR40, and gave him a relay for C4's session that depended on that re-run. It followed the manager workflow's "Actions re-runs" line, which says to do exactly that.
- **Caught by:** Nathan, the same day: *"no, rejected, asking me to do github actions is incorrect. You are failing at process."* (OD-58).
- **Effect:** none on the code or the runs; nothing was re-run. The PR comment carried the request until it was marked withdrawn.
- **Correction:** the PR comment is marked withdrawn; how to handle the failure goes to the Dev Manager as DM-41; the workflow line is replaced (OD-58), for the Dev Manager's read before PR40 merges; App Manager 10 receives DM-41's report. DM-41 found two more texts that put the old rule in force, missed by the sweep (AM9-12): the charter's "Not for" ("CI reruns") and step 7's branch-cleanup sentence ("the names to delete go to Nathan"); App Manager 10 replaced both in DM-41's words (6.3, 6.4).
- **Prevention:** the manager never asks Nathan to perform a GitHub operation (a re-run, a comment, a merge, a setting). A CI failure that seems to call for a re-run, or any question about how to verify a head, goes to the Dev Manager first (OD-32), with options that need no action from Nathan (DM-41 6.2, 7.1). A written procedure that puts a GitHub operation on Nathan is reported to the Dev Manager as a conflict, not followed.

### AM9-11 — Two review-log links resolved to a missing folder (accuracy)

- **What happened:** the review log's DM-40 row, written at `7983b31`, and DM-41 row, written at `9e0334a`, linked their consultations as `../ephemeral/…`. From `docs/continuity/dev-manager/` that resolves to `docs/continuity/ephemeral/`, which does not exist. The log's other 30 consultation links use `../../ephemeral/`.
- **Caught by:** App Manager 9, checking every relative link in its handover batch before creating its successor.
- **Effect:** two broken links in the log, from 3 to 8 November; nothing else.
- **Correction:** both links corrected in the handover batch.
- **Prevention:** before each records commit, resolve every relative link added in it and confirm that the target exists.

### AM9-12 — The OD-58 sweep missed two governing texts (follow-through)

- **What happened:** App Manager 9's OD-58 batch replaced the manager workflow's "Actions re-runs" line and the start prompt's rule, but its supersession sweep did not find two other governing texts that conflicted with OD-58: the charter's "Not for", which excluded "CI reruns" from the Dev Manager, and step 7's branch-cleanup sentence, which said that when a cleanup run fails "the names to delete go to Nathan".
- **Caught by:** Dev Manager 4, in DM-41 (6.3, 6.4, 7.2). Recorded by App Manager 10 (OD-11).
- **Effect:** none acted on; both texts stood from 8 November, 09:37 UTC, until App Manager 10 replaced them.
- **Correction:** both replaced in DM-41's words; AM9-10's correction lists them.
- **Prevention:** a sweep for a new rule searches for the action it forbids, by every name (here: re-run, rerun, delete, "goes to Nathan"), in every governing text, not only for the line it replaces.

## App Manager 12

### AM12-47 — A1's list of earlier tests missed three it changes (accuracy)

- **What happened:** A1's prompt, revision 1 (`1d55ec4`), listed the earlier tests A1 may change, from the manager's search at its commit. It omitted three that A1's work must change: the one migration leaf `test_model_definitions.py` asserts (line 323), in a file the manager had read for `0011`; the discovery suite's pinned case count (`test_discovery_offline.py`, lines 716 to 725), where D3's cases must go, since only that suite serves the like and the own-versions read; and `read.final_check_first_lock`'s suspension variant (`read_phase.py`, lines 629 to 685), which D5 makes read-only. It also gave no lines for the Stream proof's count tests, and missed `test_identity_sealed_runtime.py`'s exact pin of the refusal list. The same search, earlier that day, had already missed paths and users of the token code (AM12-46).
- **Caught by:** A1's session, with its own search at its commit; it stopped before any change, as its stop rule says.
- **Effect:** one session's run spent without a change; nothing was built, pushed or merged on the list.
- **Correction:** A1's prompt, revision 2, and the brief's revision 5 name each test, with the session's points answered.
- **Prevention:** a checklist item, for PF02-R14's check in revision 1.9 (the review log's deferred row): before a prompt lists earlier tests, search for every test that asserts a count, a migration leaf, an exact set or a slice of a list the stage extends, and name the suite each new case must go in with that suite's pins. A repeat of AM12-46.

### AM12-48 — A test that compares with `main` accepted without moving `main` (accuracy)

- **What happened:** A1's record limited `ReciprocalWriterTests` to failing on "a later change to `contact.py`". The manager's verification accepted that and carried it ("A2's prompt names `ReciprocalWriterTests` if A2 changes `contact.py`"). The class's two history tests compare `contact.py` with `main`'s merge base and assert A1's edits; once A1 is on `main` they compare A1 with itself and fail. The manager's own re-run had `main` at `499ccbb`, where they pass, and PR and session-branch runs skip them.
- **Caught by:** A1's exact-head review (AR-1, blocking), from `main`'s push-run log; reproduced by the manager with a local `main` at A1's head.
- **Effect:** none merged; had PR58 merged, `main`'s first push run would have failed API checks and the gate.
- **Correction:** A1-C1 compares with A1's pinned base.
- **Prevention:** for PF02-R14's check in revision 1.9: when a test compares with a moving ref (`main`, `origin/main`, a merge base), run it with that ref moved to the change's own head before accepting a claim about when it fails.

### AM12-28 — A listing's time written before the listing (follow-through)

- **What happened:** updating Implementation Control's Branches bullet after correction C1's verification, App Manager 12 wrote "listed with the GitHub tools by App Manager 12, 18 November 2026, 22:05 UTC" before it had listed the branches. The listing, made next, ran at 22:04:42.
- **Caught by:** App Manager 12, reading the clock after the listing.
- **Effect:** Implementation Control carried "22:05" from about 22:04 to 22:04:54, when it was corrected to "22:04" and read back. The branches it named were right.
- **Correction:** the bullet says 22:04.
- **Prevention:** PF02-R01 as it stands (a repeat of AM12-04, AM12-11, AM12-19, AM12-20 and AM12-23): the act first, then its time from the clock read at it; never a time written ahead. It folds into R01's sources with PF02 1.8.

### AM12-26 — Carried entries due at SV2-R's files not taken up (follow-through)

- **What happened:** the carried-items file's "Carried to the next change to SV2's profile guards and suite" says that the next change to each file takes up its entry. SV2-R's brief gave its session `services/api/tests/` and the proof's profile suite as owned paths, and the session changed `test_profile_recompute.py`, `test_profile_media.py` and `profile_support.py`, whose entries are N-a (async creates and a forced-insert clone the creation guard does not see), N-d (`.update(`, `bulk_create` and `events.emit(` missing from the held branch's write list) and N-c (the ledger docstring's "as their hex and their `repr`"). The brief named none of them, so the session did not take them up. App Manager 12 had read the carried items for entries due "before" SV2-R, not for entries due at the next change to a file it would change.
- **Caught by:** App Manager 12, disposing of SV2-R's exact-head review, when its N3 would have been carried to `profile_cases.py` under the same section.
- **Effect:** SV2-R's code head (`f4703a1`) left the three entries open, and the exact-head review read code without them. Nothing reached `main`.
- **Correction:** the brief's revision 7, correction C1.4, takes up all three, each guard with a reversal; the carried-items file says so.
- **Prevention:** PF02-R30 gains a sentence when this folds in: the recorded follow-ups read before a stage's first prompt include those due at "the next change to" any file the brief's owned paths may change.

### AM12-25 — A Dev Manager's note for P11 written in no home (follow-through)

- **What happened:** DM-91 section 4.3 said that the recheck's approval emits `media_approved` a second time for the same photo, and that a later consumer must not take it as a first approval: "a note for P11, with no change here". App Manager 12's disposition in the review log said the event "is noted for P11 (section 4.3), with no change here", and its "Where applied" named the brief and the carried items' P08.3 entry only. No note was written in the P11 plan (`docs/testing/p11-deferred-acceptance.md`) or the carried-items file, and neither had the recheck's worker, which SV2-R leaves to P11.
- **Caught by:** the SV2-R exact-head review (its N4), at `e2bacf7`.
- **Effect:** the note was missing from P11's plan from DM-91's disposition (`b345fcc`) until this batch. Nothing was built on its absence.
- **Correction:** the P11 plan's "SV2-R carryforward" holds the recheck's worker (with the review's note that `awaiting_recheck()` is unbounded and takes no lock) and DM-91 section 4.3's note.
- **Prevention:** PF02-R17's check as it stands: the disposition lists each named requirement, a note for a later stage included, with where it is carried; "noted" with no home is not a disposition.

### AM12-24 — The same brief's earlier tests still incomplete (accuracy)

- **What happened:** after AM12-22, SV2-R's brief, revision 3, named the earlier tests expected to change, and DM-92 completed the list as revision 4, which the prompt (at `9c888c0`) carried to Nathan. Neither named `proofs/postgres-ordering/tests/test_profile_offline.py`, whose `test_the_case_count_is_pinned`, `test_the_plan_covers_every_acceptance_check` and `test_every_binding_of_a_label_name_is_pinned` pin the profile suite's plan, so any new profile case for checks 1, 3 to 6 or 9 breaks them, and the file was outside the owned paths. And YY7's words, applied as given, said "its assertion on `0007`'s seed stays", which kept line 338 (`set(seed.SEED) == set(ps.ALL_SETTINGS) - {ps.MEDIA_POLICY}`), and that fails once `ALL_SETTINGS` gains the toggle. App Manager 12 had read the suite's cases and the migration test's leaf, not the offline test that pins the plan or the line after the one it named.
- **Caught by:** the SV2-R implementation session, at its stop rule, before changing anything.
- **Effect:** the prompt reached Nathan, and the session's run ended at its stop with no change and nothing pushed; a second session start is needed.
- **Correction:** the brief's revision 5, the manager's: the offline test joins the owned paths for its pins only, "Earlier tests" names its three tests, and YY7's words are corrected for line 338. It goes to the Dev Manager (DM-93) before the prompt's revision 2.
- **Prevention:** AM12-22's sentence for PF02-R14, when both fold in, reads the pins too: before a brief says what earlier tests do, read the tests, the proof cases and the tests that pin their plan or count, for every behaviour, setting or case it changes or adds, and name those expected to change.

### AM12-22 — A brief said earlier tests pass unchanged without reading them (accuracy)

- **What happened:** SV2-R's brief, revision 1 (at `e8bd919`, read by Dev Manager 5 in DM-91), changed what `run_check` does while a new setting is off, and seeded that setting off, yet its acceptance check 4 said that with the toggle on "the existing tests pass unchanged". It also set the identity requirement aside without listing the cases that expect it. The manager had read `run_check`, the requirements and the registry, but not the tests and proof cases that assert them: the profile suite's cases of the check's decisions would see approvals under the toggle's reason, `test_profile_media.py`'s AST tests assert one approval in `media.py`, three completion cases expect `identity_verification`, and the writer, command, settings and migration lists name what exists. Its owned paths left out the proof's profile suite, where acceptance check 9 runs on the disposable database.
- **Caught by:** App Manager 12, writing SV2-R's prompt after DM-91 approved revision 2, before any prompt went to Nathan.
- **Effect:** none on Nathan or `main`. Dev Manager 5's DM-91 read approved the check as written. No session ran on it.
- **Correction:** the brief's revision 3, the manager's: the proof's profile suite joins the owned paths; check 4 says the cases publish the toggle on in their setup; and "Earlier tests" names those expected to change, under SV3's rule (DD5). It goes to the Dev Manager (DM-92) before the prompt.
- **Prevention:** PF02-R14 gains a sentence when this folds in: before a brief says what earlier tests do, read the tests and proof cases that assert the behaviour it changes, and name those expected to change.

### AM12-18 — An owner direction's row went beyond his words (accuracy)

- **What happened:** OD-70's row described the card-check decision message as having "offered 'all as recommended' as a reply". The message's file has no reply wording; the phrase was in App Manager 12's covering note in its session. The row also recorded "a single payment of $100" for Nathan's "So it would be a one-time thing", a likely reading but not the only one (it could mean a one-time offer), without marking it as a reading.
- **Caught by:** Dev Manager 5, DM-87 section 3.
- **Effect:** both stood in the register and its Notion copy from `3298ce8` until this batch. Nothing was built on them.
- **Correction:** DM-87's TT1 to TT3 applied as given. The covering note's offered reply is now recorded as the session's, in the Direction cell.
- **Prevention:** PF02-R50 as it stands: the record of a direction matches its words, names where each quoted line was said, and marks the manager's reading of a phrase as a reading.

### AM12-17 — The decision message stated four facts more strongly than the record (accuracy)

- **What happened:** the card-check decision message's revision 1 (at `4d4693d`, sent to the Dev Manager in DM-86) wrote "one free trial per person", where Apple limits a person's offers without saying how it tells two accounts apart, Google's setting is per app and account, and Stripe's fingerprint identifies a card; it wrote that Stripe's check "confirms the card is valid", where the record says automatic verification "isn't always performed"; it compared the Android link's fees with Play's as if every renewal carried Google's 10%, which no page read settles; and it said the Android app's honouring of a link purchase was for the brief "under either option", where the two options differ. It also left Colorado's notice before the first automatic renewal (UST-30) out of the rules for a trial of any length. Each was a summary of the record's facts table or sections 6 to 8, not their own words.
- **Caught by:** Dev Manager 5, DM-86 section 3.
- **Effect:** none on Nathan or `main`: the revision went only to the Dev Manager, and the DM-86 consultation repeats "one trial per person" in its summary of C1. Implementation Control's status at `4d4693d` did not state the four facts.
- **Correction:** SS2 to SS12 applied as given in revision 2, with C3's option (b) line made to agree with SS10.
- **Prevention:** PF02-R59 as it stands: each statement in a decision message is checked against the cells or the source's own words before the Dev Manager reads it, and a summary of the record keeps the record's limits ("isn't always", "not settled") with it.

### AM12-08 — A relative link copied without resolving it (accuracy)

- **What happened:** the record's "Delta re-review of B-C6" opened with a link to its prompt as `../ephemeral/2026-11-17-…`, the form B-C5's section used. From `docs/testing/evidence/` that resolves to `docs/testing/ephemeral/`, which does not exist; both sections' links were broken from the start.
- **Caught by:** App Manager 12, the link check run while pruning the closed prompts at PR47's receipt.
- **Effect:** two dead links in the record from `adf9a56` (B-C5's from `3962900`) until the receipt.
- **Correction:** both pinned to the prompts at `36a19f7`, where each file exists.
- **Prevention:** a link written into a record is resolved from the file's own folder before the commit; the pruning script's check (every relative link to `docs/ephemeral/` resolves to a file) runs at each records batch, not only at a receipt.

### AM12-07 — The handoff's SV3 bullet left one batch behind, three times (follow-through)

- **What happened:** after B-C6 was integrated, the handoff's SV3 bullet still said "Stage B with B-C1 to B-C5 is in PR47 (code head `0d784d4`)" at `adf9a56`, `4a7015d` and `22b8d52`. Each batch replaced the bullet's last sentences by script and read back only what it replaced.
- **Caught by:** App Manager 12, rewriting the handoff for PR47's receipt.
- **Effect:** the handoff, which only routes, misstated the code head under review for about seven hours; the checkpoint and next actions were right, and no session read the line.
- **Correction:** the handoff rewritten whole at the receipt.
- **Prevention:** AM11-08's checklist item (read back every whole bullet an edit touches, and check each count and status word in it) applies to the handoff's own bullets too; a scripted replacement prints the whole bullet after it.

### AM12-06 — A record nit disposed by the general rule, not the brief's narrower one (process)

- **What happened:** recording B-C6's short review, the manager disposed of RN3 (the README's N1 sentence, Markdown) as a recorded follow-up under the manager workflow's step 6 (b), wrote it into the carried-items file, and recommended (b) to the Dev Manager in DM-81. SV3's brief states the correction classes every SV3 review has used since C4, and among them: a record nit is "corrected before the merge where it is Markdown, and at the next change to its file where it is a docstring (DM-70, DM-72)". The narrower rule governs.
- **Caught by:** Dev Manager 5, DM-81 section 4.
- **Effect:** none on `main`: RN3 is corrected before PR47's merge in MM1's words; the carried entry was removed in the same batch.
- **Correction:** MM1 applied in the proof README; the record's note "After DM-81"; the carried-items section narrowed to RN1 and RN2.
- **Prevention:** before disposing of a review finding, read the brief's own correction classes and its rule for record nits, not only the workflow's step 6, and apply the narrower.

### AM12-05 — A review prompt named runs by kinship (prompt)

- **What happened:** B-C6's review prompt, copied from B-C5's, asked the review to read "PR47's pull-request run on this prompt's commit or its parent, if one has finished". The parent, `a9dea5a`, was pushed together with the prompt's commit `adf9a56` and started no run; the manager then pushed `f30a4f8` before giving the prompt, which cancelled the run on `adf9a56` (43996869910). The only finished run was on the child, `f30a4f8` (43997200785).
- **Caught by:** B-C6's short review, which read the child's run, checked that its non-Markdown paths are `adf9a56`'s, and reported the departure.
- **Effect:** none on the evidence; the review's reading of the run was the one the prompt meant. The manager had read both gates' logs.
- **Correction:** recorded in the evidence record's "Delta re-review of B-C6" and in DM-81 item 5.
- **Prevention:** a review prompt names the run by what it must hold, not by its commit's place: the PR run on the latest manager-branch head whose non-Markdown paths equal the code head under review. And a records push after a review prompt's commit is made only once that commit's run has finished, or the prompt names the run that will.

### AM12-04 — A listing time not read from a clock (follow-through)

- **What happened:** the Notion sync for `adf9a56` wrote that App Manager 12 recounted the branches at 01:20 UTC. The listing ran earlier in the session, and no clock was read for it.
- **Caught by:** App Manager 12, reading the page back.
- **Effect:** the wrong time stood in Notion for about two minutes.
- **Correction:** the branches listed again with `git ls-remote` (eleven, the manager branch at `adf9a56`), the clock read (01:37 UTC), and the bullet corrected and read back.
- **Prevention:** AM11-25's, already in force: a time comes from a clock read in an earlier call. A recount is re-run when its time was not taken.

### AM12-03 — "Every row-lock count" for the account-table counts (accuracy)

- **What happened:** Implementation Control's status for `adf9a56` said B-C6's run of record had "every row-lock count equal to B-C5's run". The brief's definition, the record and the manager's verification compare the account-table counts, which are equal; the ordering suite's statement and writer-lock totals vary with its stress phase (570,395 and 104,427 against 601,985 and 104,751).
- **Caught by:** App Manager 12, reading the page back.
- **Effect:** the overstatement stood in Notion for about two minutes; no repository record carried it.
- **Correction:** the sentence now names what is equal: each suite's case count, row-lock verdict and account-table lock count.
- **Prevention:** the claims checklist's first item: say *every* only after tracing each path. A summary written for Notion names the measure the source compares, in the source's words.

## App Manager 11

### AM11-23 — A stage's predictable stops not swept before its prompt (prompt)

- **What happened:** Stage B's prompt, revision 1 (`e2fd265`), carried DD5's sentence and the manager's reading that no earlier test was expected to change. That reading came from a sweep of SV2's settings tests, the proof's references to `predicates.VIEWER` and F08's contract test. It did not read Stage A's own tests, which pin what Stage B extends: the selection's parameter names (`KeyTests` in `services/api/tests/test_discovery_offline.py`), the migration graph's leaf (`test_model_definitions.py`), "the page route ... and no action route" (the API's and the proof's route tests), the plan's coverage of checks 7 to 11 and its case count (40). Nor did it grep the proof's own harness for statements D14's new check would fail; the ordering suite sends two that take `FOR UPDATE` on the account table (`planted.py`'s `_suspend`, `cases.py`'s `_harness_holder`), and D14 makes such a statement a stop.
- **Caught by:** the Stage B session, which stopped at the stop rule with app code built and nothing else; its branch's run (43676976494) failed the API job on the two tests, as it said it would.
- **Effect:** a session stopped part-way; a consultation (DM-73) and a revision 2 before Stage B continues. Nothing merged, nothing lost.
- **Correction:** DM-73 to Dev Manager 5; revision 2 names each earlier test with its reason and settles the harness statements.
- **Prevention:** before a stage's prompt, the manager lists every test that pins what the stage extends (a module's routes, a plan's coverage or count, the migration leaf, a parameter set or signature its items change) by reading the earlier stage's tests whole, and greps every suite's source, harness included, for the statements the stage's new checks refuse; each finding is named in the prompt, or settled before it.

### AM11-24 — Undo's reversal worded as resurfacing's (prompt)

- **What happened:** Stage B's prompt listed "each on with a waiting period, working before it ends" as D12's reversal for resurfacing and undo alike. For undo, D12 withdraws a pass within `waiting_days`; the reversal is undo working after the window ends.
- **Caught by:** the Stage B session, in its stop report.
- **Effect:** none; the brief wins over the prompt, and the session read it so.
- **Correction:** revision 2 words each reversal by its own rule.
- **Prevention:** a reversal shared by two items is written once per item, from each item's own words.

### AM11-25 — Times written before the clock, three times in one day (follow-through)

- **What happened:** at three Notion syncs on 15 November, the Implementation Control's Branches bullet was given a listing time before the clock was read: 05:20 (the clock read 05:16), 13:33 (13:31) and 14:16 (14:15). At the third, the clock and `git ls-remote` ran in a call sent in parallel with the Notion write, so the write could not use them.
- **Caught by:** App Manager 11, at each sync's read-back, before the message to Nathan reported it.
- **Effect:** none; each was corrected within the same sync, and none was relied on.
- **Correction:** each corrected in Notion at once.
- **Prevention:** a time in any record comes from a clock read in an earlier call, never typed ahead of it or read in a call sent alongside the write; AM11-07's rule (the time from the clock inside the command that writes it) extends to Notion writes.

### AM11-33 — A branch added to the Branches bullet, its count left (follow-through)

- **What happened:** the Notion sync for `2e669c8` added B-C5's session branch, `claude/brave-gates-1ty8o2`, to Implementation Control's "Branches" bullet, and left the bullet's count, "nine", and its listing time, "18:07 UTC". Ten branches existed. The read-back confirmed the inserted text, not the whole bullet.
- **Caught by:** Dev Manager 5, DM-80 section 8.
- **Effect:** the bullet's count read one short from about 22:34 UTC until the correction; no decision rested on it.
- **Correction:** the count and the listing time corrected from a fresh `git ls-remote` (ten branches, 23:26 UTC), read back as the whole bullet.
- **Prevention:** AM11-08's prevention is already a checklist item (the manager workflow's claims checklist reads back every whole bullet an edit touches, and checks each count and status word in it), and this sync skipped it. Every read-back of an edit to a counted list now prints the whole bullet and compares its count with the number of items it names, before the read-back is reported.

### AM11-32 — A network line narrower than the log reading the same prompt asked for (prompt)

- **What happened:** B-C5's prompt (revision 1, `5d1977e`) said "**Network:** PyPI only" and, in its run-of-record step, asked the session to read each suite's D14 line, own-objects counts and account-table lock counts "with your GitHub tools". Beyond a tail, the GitHub tools give a job's log only as a signed download link to GitHub's Actions results host. To read the Database job's whole log (2,657 lines), the session downloaded it from that link with `curl`, outside the network line, and recorded it as a departure without recording the link.
- **Caught by:** B-C5's session, in its report and record.
- **Effect:** none on the evidence: the host is GitHub's own results store, reached through a link the GitHub tools returned, read-only and with no credential; the counts it gave match the manager's own read of the same log. The prompt's words and the session's work disagreed until the departure was accepted.
- **Correction:** the departure accepted in "Manager verification of B-C5"; B-C5's review prompt names GitHub's Actions results host, reached only through a download link the GitHub tools return, with no link recorded.
- **Prevention:** a prompt that asks for counts from a job's log names, in its network line, GitHub's Actions results host through the GitHub tools' download link, or says that a tail is enough; before pushing a prompt, read its network line against every step that reads something remote.

### AM11-31 — The procedure summary's stamp and the SV3 row left behind (records)

- **What happened:** Implementation Control's operating-procedure summary states the commit its links point to and moves it when a governing text changes (AM10-05). Its stamp stayed at `854c214` (11 November) while the CI policy changed four times (`d35b0ba`, `2475d7b`, `622a4f4`, `f39bd0d`), the manager workflow twice (`b67bae2`: the supersession sweep covers Notion's standing lines; `a919dea`: the whole-line read-back), and the register gained OD-63 to OD-66. Dev Manager 5 named the CI policy and the register; the manager found the workflow's two changes when moving the stamp. Separately, the Work Register's SV3 row was not updated at `553d9ed` (M08's prompt; B-C2's review given) or `e19f731`, so it still said the review was going to Nathan.
- **Caught by:** Dev Manager 5, DM-76 section 10 (its DM-74 and DM-75 reads had not checked the stamp).
- **Effect:** none on the work; the summary's substance was still true (no summarized rule had changed), but its links pointed at an old commit, and the SV3 row misstated the review's state for two batches.
- **Correction:** the stamp and its nine links moved to `b192164`, with the moves listed; "One item at a time" notes OD-66's exception; the SV3 row brought to the handoff's state.
- **Prevention:** every records batch that changes a governing path (the CI policy, the register, the workflow, the charter, `AGENTS.md`, `CLAUDE.md`, the canon) moves the summary's stamp in the same sync (PF02-R12); and every sync updates the Work Register row of each item the batch touches, not only the item named in the commit.

### AM11-30 — TypeSafe uses rows created from part of the printed row, and with the pick "pending" (records)

- **What happened:** M08's row in the Notion uses table was created with the cell, level, model, session, date and PR fields only; the script's Notes, Rung probabilities, Model probabilities, TypeSafe detail and token counts were left out.
- **Caught by:** App Manager 11, comparing the created row with the script's printed row before the read-back.
- **Effect:** none; the row was completed from the printed row and read back, matching it, before the prompt was given.
- **Correction:** the five fields added verbatim.
- **Also:** from Stage B's exact-head review row onward, rows were created with *Nathan's pick* "pending" and set to "not recorded" after the session ran; the manager workflow's step 3 sets "not recorded" in place of "pending" at creation. The two rows still "pending" (B-C2's delta re-review, revision 2, and M08) were set to "not recorded" on 16 November.
- **Prevention:** a uses row is created by pasting the script's printed "Notion row" object whole, with *Nathan's pick* set to "not recorded" (step 3), then adding only PR and PR metrics (the skill's step 4); never by retyping fields.

### AM11-29 — AM11-28's rule broken at its first use (follow-through)

- **What happened:** AM11-28's prevention says that after any push to PR47's head the manager waits for Codex's pass on it and reads PR47's comments before writing or giving the next prompt. Minutes after writing it, the manager pushed `e6fa3c1` (records only) and gave B-C2's prompt without that wait. Codex's pass on `e6fa3c1` (23:23 UTC) found a defect in B-C1's version ledger. At `b0386f8` the manager wrote the delta re-review prompt's revision 1 without reading PR47's comments; its wait script read only Codex's state on the new commit, whose "findings" flag counts unresolved findings anywhere on the PR.
- **Caught by:** App Manager 11, listing PR47's comments before giving the review prompt (01:20).
- **Effect:** B-C2 could not have fixed it (the ledger was outside its owned paths). The review prompt's revision 1 was not given; revision 2 adds the finding to its scope.
- **Correction:** the finding recorded in the evidence record and the brief's "Sessions"; the review prompt revised before it was given, with a new TypeSafe reading.
- **Prevention:** the wait script now lists PR47's review comments created since the last check and prints each, and the manager reads that list before any prompt or consultation goes to Nathan; a records-only push counts as a push to PR47's head.

### AM11-28 — Codex's review of a consultation's commit not read before the next prompt (follow-through)

- **What happened:** DM-75 was given at `c9bca52` with no watch on Codex's review of that commit. Codex reviewed it at 17:23 UTC with two P2 findings: a `restricted` match shows the blocked member the block's direction, and D14's rule reads a quoted `--` as a comment. B-C2's prompt was written at `f39bd0d` without reading PR47's comments. The two findings were read only at 23:18, when the wait on Codex's pass over `f39bd0d` showed findings.
- **Caught by:** App Manager 11, reading PR47's comments before giving B-C2's prompt.
- **Effect:** none on the work. Both findings were the exact-head review's #1 and #4, already disposed by DM-75 (#1 carried to SV4; #4 B-C2's item 4); Codex's two findings on `f39bd0d` are #2 and #5, B-C2's items 2 and 5. The prompt stood.
- **Correction:** the four findings recorded in the brief's "Sessions"; B-C2's verification records them in the evidence record and resolves the threads it answers.
- **Prevention:** AM11-17's rule, applied to consultations too: after any push to PR47's head, the manager waits for Codex's pass on it and reads PR47's comments before writing or giving the next prompt or consultation.

### AM11-27 — The handoff over its size limit for seven commits (records)

- **What happened:** the documentation map keeps the handoff under 5 KB. It reached 5,049 bytes at `2d8f28a` (05:14 UTC on 15 November) and grew with each routing update to 6,152 bytes at `e75649d`. Each commit added a sentence to the SV3 bullet, and none checked the size; AM11-04's byte count was no longer run.
- **Caught by:** App Manager 11, reading the file's size before the DM-75 commit.
- **Effect:** none on the work; the handoff routed correctly but carried history that lives in the brief and the record.
- **Correction:** cut to 4,476 bytes in the DM-75 commit; the SV3 bullet now points to the brief's status line and "Sessions" for the history.
- **Prevention:** every commit that changes the handoff prints its byte count (`wc -c`) before the commit, and a count of 5,000 or more is cut in that commit.

### AM11-26 — A count in the manager's governing sentence left stale by a correction (follow-through)

- **What happened:** the CI policy's Database proof checks paragraph gained the manager's sentence for Stage B ("DB04, DB05 and DB10; 59 cases in all"). B-C1 then added seven cases, 66 in all. Integrating B-C1, the manager updated nothing in the CI policy; its verification checked the proof README and the contract document, which B-C1 owned, and not the governing sentence the manager owns.
- **Caught by:** the exact-head review of Stage B, #9.
- **Effect:** none on the code or the runs; the policy understated the suite's cases at PR47's head for one review.
- **Correction:** the sentence is corrected with the brief's revision 17 (DM-75 item 6), and Dev Manager 5 reads it at the pre-merge read.
- **Prevention:** when a correction changes a count, a route list or a case list, the manager's verification greps every record for the old figure, the manager's own governing sentences included (the CI policy, the P11 plan's entry, the handoff), and corrects them before the integration commit.

### AM11-22 — A stop clause that the prompt's own item triggers (prompt)

- **What happened:** B0's prompt (revision 1, `c89fe2d`) carried the brief's stop clause "if a test of C1's to C5's sections no longer passes" as written (DM-71's CC3). Item 5 of the same prompt narrows T3's date rule and drops the README's limit for it, so C2's three assertions that pin the wider rule (the email date, the `Expires` text read in any text, and the README limit's planted date) cannot pass after it. The manager did not reconcile the two before giving the prompt.
- **Caught by:** the manager, reading the session's progress message mid-run; the session also flagged it in its report and asked for the reading to be confirmed.
- **Effect:** none on the work. The session converted the three assertions under the narrowed rule, each with a reversal against the wider rule, rather than stopping; the manager's verification confirmed nothing else changed. The literal stop clause was met, so the reading goes to Dev Manager 5 with the pre-merge read.
- **Correction:** recorded in the evidence record ("Manager verification of B0"); the reading goes to Dev Manager 5.
- **Prevention:** before giving a prompt, the manager checks each stop clause against each item that changes a rule some earlier test pins, and names those tests in the item as expected to change (with what they become), so the clause stops only on unexpected failures.

### AM11-21 — A records commit into the owned paths of a prompt about to run (process)

- **What happened:** C4's prompt, revision 1, was committed at `0fbc130`; its start gate requires that the live manager branch has not changed C4's owned paths since that commit. While waiting for Codex's pass on `0fbc130`, the manager recorded that pass by appending a line to the evidence record, an owned path, and pushed it at `3bbc06f`. It then gave Nathan revision 1 without running the prompt's start gate against the live branch.
- **Caught by:** the C4 session, at its start gate.
- **Effect:** one session start lost; no change made and nothing pushed. The gate worked as designed.
- **Correction:** revision 2, from the commit that holds it; the manager ran its start gate against the live branch before giving it.
- **Prevention:** from a prompt's commit until its session's branch is integrated, the manager writes nothing to that prompt's owned paths; a Codex pass or other fact seen meanwhile goes to the handoff, and into the session's owned records only at integration. Before giving any implementation or correction prompt, the manager runs the prompt's own start-gate commands against the live branch.

### AM11-20 — AM11-11's and AM11-12's patterns again (records)

- **What happened:** the batch at `2e3ef0f` merged DM-67's report and moved the brief to revision 9. It did not update `claude/dev-manager`'s head where the handoff's branch list and Notion's Branches bullet name it (still `a53bdb0`), and it left Notion's "Next items" at "its brief, revision 8".
- **Caught by:** Dev Manager 5, in its start note (section 4).
- **Effect:** none on the work; neither misled the next step.
- **Correction:** both fixed at the records commit after `6cf247c`, with the succession.
- **Prevention:** the manager workflow's supersession sweep already names both (a brief's previous revision number; every record that names a branch's head). Before each records batch is pushed, the manager now greps the handoff and Notion's standing lines for the previous revision number and for every branch head the batch moved.

### AM11-19 — A title and a sentence left behind by their own updates (records)

- **What happened:** the handoff's body moved on at `6b376cf` and `3000014`, but its title still said "C2 continues after DM-66". In D8, OD-64's answer went in as a sub-bullet beneath "Whether to bound the probing is put to Nathan … it is decided before then", and that sentence was left as it was.
- **Caught by:** Dev Manager 4, reading Notion and the repository for DM-67 (section 7), which gave the words (GD13, GD14).
- **Effect:** none on the work; neither misled a reader of the current state, as the Dev Manager notes.
- **Correction:** both applied in DM-67's words, at its merge's records commit.
- **Prevention:** the supersession sweep also reads the file's title when a handoff's state changes, and the sentence a new sub-bullet answers when an answer is recorded under it.

### AM11-18 — A pending decision named only by its review label (communication)

- **What happened:** F7's decision message (`docs/ephemeral/2026-11-12-f7-two-way-disclosure-decision.md`) went to Nathan on 12 November. In the messages after it, the manager reminded him of it only as "your F7 decision", a finding label from the exact-head review, never with what it was about.
- **Caught by:** Nathan, asking "what 'F7' decision?"
- **Effect:** the decision stayed unanswered longer than it needed to; it holds no merge.
- **Correction:** the manager restated the decision in plain words, with its options, in the reply.
- **Prevention:** a reminder to Nathan of a pending decision says in plain words what the decision is about, every time, not only its label (OD-32).

### AM11-17 — A Codex pass on a consultation's commit left unread (follow-through)

- **What happened:** after AM11-10, consultations go to Nathan without waiting for Codex. The manager gave DM-65 at `c661dce` and set no watch for that pass, so its P2 (17:39 UTC, `pointers.name_order`'s `id(tx)`) went unread. C2's prompt was then written at `2475d7b` without reading PR45's comments; the finding surfaced only when the watch on the prompt's commit ended at 18:47.
- **Caught by:** App Manager 11, listing PR45's review comments before giving the prompt.
- **Effect:** none on the work: both new findings were the review's F4 and DM-64's item, already C2's items 4 and 10. The prompt went as written.
- **Correction:** both recorded (the brief's "Sessions"; the evidence record with C2's verification).
- **Prevention:** not waiting for Codex before a consultation still means reading its result: before writing any prompt, list PR45's review comments since the last one read, and set a watch on every pass whose result is not yet read.

### AM11-13 to AM11-16 — Four slips the exact-head review and the manager found

- **What happened:**
  - **AM11-13:** the review prompt's revision 2 (`3b36969`) headed its reversal list "Four offline reversals, at least" over five items. The manager saw it before giving the prompt and gave it as written, to avoid another commit and Codex pass, saying so to Nathan.
  - **AM11-14:** the CI policy's discovery sentence, the manager's own (`d35b0ba`), kept "its keyed tie-break" after DM-61's K2. The sweep at `1ffff7d` searched the brief, not every text, for "keyed", and C1's prompt listed neither the CI policy nor `discovery-fixtures.md`.
  - **AM11-15:** the P11 plan's SV3 entry kept "Run of record: none yet" after the manager recorded PR45's run of record (`b09cbf3`), and "concurrency … not claimed" after C1's.
  - **AM11-16:** the evidence record said "Every other job passed" of a run whose gate job also failed.
- **Caught by:** the manager (AM11-13); the exact-head review, F5, F6 and N6 (AM11-14 to AM11-16).
- **Effect:** none on code. Three records claimed more than the runs and code show, until C2; AM11-16's line is corrected at this batch.
- **Correction:** AM11-16 now; AM11-14 and AM11-15 in C2, as the review's F5 and F6 (DM-65).
- **Prevention:** AM11-11's sweep, applied to a replaced design as well as a revision number: when a decision replaces a design, search every text (`docs`, `.github`, code comments) for the old design's own words (here "keyed"), and when a run of record lands, search for "none yet" and "not claimed" in each record that names the item.

### AM11-12 — The branch list left at the Dev Manager's previous head (follow-through)

- **What happened:** the batch at `b67bae2` merged DM-62's report (`f5c69fa`) and left the handoff's "Branches and PRs" giving `claude/dev-manager` at `133a715`, DM-61's head. The sweep the same batch added (AM11-11) was run for the brief's revision number only.
- **Caught by:** App Manager 11, listing the branches for Notion's "Branches" bullet.
- **Effect:** the handoff was wrong at `b67bae2` for a few minutes; no session read it. Corrected at `823be0b`, with the summary row; this section follows at the next batch.
- **Correction:** the branch list gives `880635d`, merged at `f5c69fa`.
- **Prevention:** the supersession sweep for a batch that merges a branch includes that branch's head wherever a record names it (the handoff's "Branches and PRs", Notion's "Branches").

### AM11-11 — The brief's old revision number left in Notion (follow-through)

- **What happened:** the sync for the brief's revision 3 (`1ffff7d`) updated Implementation Control's status, "Branches" and "Mistakes log" lines, and left "Next items" saying "its brief, revision 2, approved by the Dev Manager in DM-60". The supersession sweep searched the repository only.
- **Caught by:** Dev Manager 4, DM-62 section 7.
- **Effect:** Notion named the wrong revision for about 90 minutes; no session read it.
- **Correction:** the bullet names revision 4 at this batch, read back.
- **Prevention:** AM5-22's, repeated, so now in the checklist: the manager workflow's supersession sweep also searches Notion's standing lines, and searches for a brief's previous revision number.

### AM11-10 — A consultation held for a wait the workflow does not set (process)

- **What happened:** DM-62 was committed at `c3fb5bb` (00:49 UTC), and the manager chose to wait for Codex's pass on that commit before giving its relay message. Codex finished at 00:52 with nothing new, but the stop hook's push of a one-line handoff change (`3cdddd3`) restarted the wait, and the manager told Nathan "NOTHING NEEDED" twice. The workflow's wait for Codex (step 6) covers review and correction prompts, not consultations.
- **Caught by:** Nathan: "what are you even doing? I feel like you have not been very task oriented".
- **Effect:** DM-62 reached Nathan only when he asked; Codex never started on `3cdddd3`, so the wait would not have ended on its own.
- **Correction:** the message was given at once, and the watch kept running alongside it.
- **Prevention:** a consultation goes to Nathan as soon as its commit is pushed. A later Codex finding on the same code goes to the Dev Manager as an addition, without holding the message.

### AM11-09 — The prompt named the tie-break's files without the one that passes the key (accuracy)

- **What happened:** C1's prompt, revision 1 (`1ffff7d`), gave the tie-break's owned files as `predicates.py`, `pages.py` and `keys.py` "and what they need", and listed the same three to read whole. It told the session to remove `keys.sql_pads` "and their parameters", which are set in `eligibility.parameters`, a file it never named. The brief's own path, `services/api/glow_discovery/**`, does include it.
- **Caught by:** App Manager 11, checking Codex's CX2 (`eligibility.py:67`) against the prompt.
- **Effect:** the prompt had not been given. A session reading the parenthesis as a limit could have stopped, or left the pads' parameters behind. One more revision, TypeSafe reading and Codex pass.
- **Correction:** revision 2 names `eligibility.py` in the owned paths, the reading list and item 2.
- **Prevention:** when a prompt removes a function or a value, find every caller and every place that sets it with a scan, and name each file in the owned paths and the reading list.

### AM11-08 — The branch count changed and the sentence after it did not (follow-through)

- **What happened:** the sync for `1ffff7d` replaced the list in Implementation Control's "Branches" bullet, from three branches to four, and left the bullet's next sentence, "All three are kept by the cleanup's keep-list", unchanged. Stage A's session branch is the fourth, and it is not on the keep-list.
- **Caught by:** App Manager 11, reading the bullet back.
- **Effect:** Notion's bullet read wrongly for about ten minutes; no decision rested on it.
- **Correction:** the sentence now says the first three are on the keep-list, read back in the next sync.
- **Prevention:** AM11-02's, repeated, so now a checklist item: the manager workflow's claims checklist reads back every whole bullet an edit touches, and checks each count and status word in it against the edit.

### AM11-05 — A wait with nothing set to end it (follow-through)

- **What happened:** after opening PR45 at 22:39 UTC, the manager told Nathan "NOTHING NEEDED" and that it was waiting for the run and Codex. It set no wake-up, background watch or check-in. The run passed at 22:47 and Codex finished at 22:42, but nothing happened until Nathan asked "still waiting?" at 23:37.
- **Caught by:** Nathan.
- **Effect:** the exact-head review prompt reached Nathan about 50 minutes later than it could have.
- **Correction:** the run and Codex were read at once, and the prompt written.
- **Prevention:** AM7-09's, now a checklist step: a wait on CI or Codex ends the turn only after a background watch or a scheduled wake-up is set for it. The message to Nathan names that watch and the time it fires.

### AM11-02 — A stale phrase left in the bullet being corrected (follow-through)

- **What happened:** App Manager 11's first sync corrected the opening of Implementation Control's "Next items" bullet ("now SV2 …") and left, in the same bullet, "P06.2-F (now, PR40)". Its readback counted the new strings and the old opening only.
- **Caught by:** Dev Manager 4, DM-60 section 18.
- **Effect:** Notion called a merged item current for about an hour; no decision rested on it.
- **Correction:** "P06.2-F (**done**, PR40)" at the next sync, read back.
- **Prevention:** AM8-11's, which this repeats: when a sync corrects a standing line, read the whole line after the edit and search it for every status word ("now", "next", "in flight", "pending"), not only for the edited strings.

### AM11-01 — A session promised for the manager's own work (accuracy)

- **What happened:** the first report to Nathan said that the next message would carry one prompt, for the matrix recheck for SV3. The two earlier rechecks (8 and 10 November) were App Manager 10's own records readings of public pages, each recorded as "not an implementation or review session", and DM-37 5.1 has the brief recheck its rows on the day it is written.
- **Caught by:** App Manager 11, reading the OD-60 recheck record to write that prompt, before any prompt was given.
- **Effect:** Nathan was told to expect a session that was not needed. No prompt was written or given. The next message corrected it.
- **Correction:** the recheck was done by the manager and recorded (`docs/testing/evidence/2026-11-11-sv3-matrix-recheck.md`), and the next message to Nathan said the earlier statement was wrong.
- **Prevention:** before naming a session's prompt for a step, read how the step was done last time, in its evidence record.

### AM10-22, AM10-21 and AM10-20 (recorded by App Manager 11)

- **What happened:** App Manager 10's last Notion sync, at `8130439`, moved Implementation Control's status section, but two standing lines stayed old. The "Mistakes log" bullet still listed AM10-01 as the last entry, at `0e890dc`, although the log held AM10-02 to AM10-19. The "Standing directions" line still said the register copy held OD-01 to OD-62, although OD-63 had been added to the copy.
- **Caught by:** App Manager 11, reading the whole page at its start.
- **Also (AM10-22):** the "Phase" bullet still ended "Now: P06.2-F, the mobile hardening, in PR40", stale since PR40 merged, and the "Next items" bullet still said "now SV2 … Stage B next", stale since PR44 merged.
- **Effect:** Notion understated the mistakes log by 18 entries and the register by one row, and named items already merged as current; no decision rested on any of them.
- **Correction:** all four lines corrected in App Manager 11's first sync, with readbacks.
- **Prevention:** AM8-22's and AM9-07's: the readback of a sync covers every standing line of the page, not only the status paragraph.

## App Manager 10

### AM10-19 — A test's location named from memory (accuracy)

- **What happened:** the brief's "Stage B, correction C1 (DM-58 item 9)" and C1's prompt, revision 1, told the session that the state-write guard's allowlist was in `tests/test_profiles_offline.py`, beside `LockOrderTests`, and that a line C1 moved would update it. The allowlist is `NOT_A_PROFILES_STATE` in `tests/test_profile_recompute.py`, which pins `media.py:128` and is not one of C1's owned paths. No one checked the location against the code.
- **Caught by:** C1's session (its deviation 1).
- **Effect:** none in the code. The session kept the pinned line at 128 by shortening `media.py`'s module docstring, wrote nothing outside its owned paths, and the guard passes unchanged.
- **Correction:** the manager's verification of C1 records the location; the brief's C1 section stands as history.
- **Prevention:** a brief or prompt that names a file, a test class or a line for a session finds it in the code (`git grep`) before it is written, as a start gate's commands are dry-run.

### AM10-18 — AM10-17 repeated the next day (follow-through)

- **What happened:** the script that routed Stage B's prompt in the handoff wrote its waiting checkpoint and its branch list as 01:24 UTC. The same command's clock printed 01:19. AM10-17's prevention, taking the time from the clock's output, had been logged but was not followed: the time was typed into the script.
- **Caught by:** App Manager 10, reading the command's clock line.
- **Effect:** none: both were corrected to 01:19 before any commit.
- **Correction:** the handoff reads 01:19 UTC.
- **Prevention:** a script that writes a time takes it from `date -u` through a shell variable in the same command, and no time is typed by hand.

### AM10-17 — A time written before the clock was read (follow-through)

- **What happened:** completing PR43's merge receipt, the script that updated the handoff wrote the waiting checkpoint as 23:57 UTC. The clock, read in the same command, printed 23:55. AM9-04's rule is to read the clock before writing a time.
- **Caught by:** App Manager 10, when the command's clock line printed.
- **Effect:** none: the unpushed commit was amended to 23:55 before the push.
- **Correction:** the checkpoint reads 23:55 UTC.
- **Prevention:** the clock command runs before the script that writes a time, and the script takes the time from its output, not from the manager.

### AM10-16 — Links rewritten by file name, not by path (accuracy)

- **What happened:** to pin the links to SV2 Stage A's eleven pruned prompts and consultations at `4dc2061`, a script matched each link target's file name against the prune list. The Dev Manager's reports in `docs/continuity/dev-manager/reviews/` have the same file names as the consultations, so the script also pointed 16 links to DM-53 to DM-56's reports at the pruned consultations, in the brief, the review log and the evidence record.
- **Caught by:** App Manager 10, reading the word diff's removed targets before the commit.
- **Effect:** none: the changes were reverted, and the script was rerun matching each target's resolved path; it pinned 19 links, none to a report.
- **Correction:** the pinned links point only to `docs/ephemeral/` files.
- **Prevention:** a script that rewrites links resolves each target against its file's directory and matches the full path, and the manager reads the removed targets in the word diff before committing.

### AM10-15 — A data erasure proposed without reading what it breaks (accuracy)

- **What happened:** DM-55 item 1.4 proposed that a reset erase every birth input revision's private fields, keeping the rows as `missing`, and named the migration it needed. It did not read the read path, the save path or the model checks that erasure touches:
  - `OwnBirthInput` requires a full `BirthInput`, and `contract.own_birth_input` calls `birth_date.isoformat()`, so both owner reads would fail on an erased revision;
  - the next save compares its expected version with the erased row's;
  - `birth_time_uncertainty` ties `local_time` to `time_precision`;
  - G-05's hold may need to stop an erasure.
- **Caught by:** Dev Manager 4, in DM-55 section 3.
- **Effect:** none: 1.4 was declined as worded and carried to P07 for G-01 (Z18), before any prompt.
- **Correction:** Z2 and Z18 in DM-55's words.
- **Prevention:** AM10-11's rule covers a consultation's proposals too. Before proposing a change to stored data, the manager reads every DTO and read that returns it, the writers that compare its version, and the model's checks on it.

### AM10-14 — A reading accepted with one side of the words (accuracy)

- **What happened:** C1's session left C1-3 to the manager: a future birth date keeps its 400 refusal, and only a date under 18 takes DM-54's refused-and-rerun path. The manager accepted it as a reading for the review and the Dev Manager, citing D7's validity clause ("valid, not in the future"). The review prompt's revision 1 gave that side only. The brief's acceptance item 7 counts "a future date" among the dates that fail, and `adult_outcome` fails one; Y6 and Y7 speak of a date that fails "the rule" and "the adult rule".
- **Caught by:** Codex, its P2 finding on `40db2c2` (`operations.py:1019`).
- **Effect:** none: revision 1 was held before Nathan ran it.
- **Correction:** the review prompt's revision 2 puts both readings in focus item 3, and the records say the reading is contested.
- **Prevention:** before accepting a session's reading of a Dev Manager's words, the manager reads every place the brief and the code use the term at issue, and puts the counter-reading beside it.

### AM10-13 — A start gate checked a commit its branch does not hold (prompt)

- **What happened:** SV2 Stage A's prompt, at `481e2f3`, checked `git merge-base --is-ancestor c864edd… HEAD`. `c864edd` is PR42's merge commit on `main`, and the manager branch does not contain it. SV1's prompt had checked the PR's head and said that `main`'s merge has the same tree.
- **Caught by:** App Manager 10, running the gate's commands against the prompt's commit before giving it to Nathan.
- **Effect:** none: the prompt had not gone out. Every session would have stopped at the gate and reported.
- **Correction:** the gate checks PR42's head, `df8a04c`, whose tree equals `c864edd`'s (`a6624de`).
- **Prevention:** before giving Nathan a prompt, the manager runs its start gate's commands against the commit the prompt names, and an ancestry check names a commit on the branch the session starts from.

### AM10-12 — Owned paths given without reading what the change writes (accuracy)

- **What happened:** SV2's brief, revisions 1 and 2, made D11's contract additions additive DTOs and gave them owned paths without reading what adding a DTO writes.
  - `packages/contracts/scripts/generate.mjs` writes `apps/mobile/src/contracts/generated/` from every schema definition. CI's Mobile checks job runs its `--check`, which fails on any byte difference, and `corpus.test.mjs` imports the generated validators. The brief excluded `apps/**`, and D11 said the mobile app's generated validators stay untouched until P10.
  - P04.3 registered `MediaCollection` in F05 of `flows-v1.json`, and P06.2 C1 its DTOs in F11, with a README section. The brief's owned paths left out the registry and the README.
  - P06.2 C1's prompt had owned both, so the precedent D11 names was not read.
- **Caught by:** App Manager 10, reading the generator, the corpus test and the registry while writing Stage A's prompt.
- **Effect:** none on code: the prompt was held, and the paths went to the Dev Manager as DM-53, since DM-52's report repeats the untouched claim.
- **Correction:** DM-53's answer, applied in revision 3.
- **Prevention:** before a brief lists owned paths for a change to a generated or registered artifact, the manager reads the generator's output paths, the checks that compare them, and the owned paths of the precedent the brief names.

### AM10-11 — Mechanisms proposed without reading their code (accuracy)

- **What happened:** SV2's brief, revision 1, named existing functions, DTOs and rules as the mechanisms for its design without reading them.
  - D7 had the adult check update SV1's `unknown` age row through `AgeAssurancePort`, whose `record` refuses an existing row by design, while the brief excluded `glow_identity`. It also kept the date in the birth input, which at that step cannot exist, since its shape needs a place the member has not given yet.
  - D11 gave the sensitive-fields consent as `ConsentIntent` with a new purpose; `ConsentIntent` has no purpose field.
  - D6 relied on `accept_consent` for F02's "old consent version rejected", which it does not check.
  - D9's completion list left out P04.2's reviewed requirements, the resolved chart and a "looking for" value.
- **Caught by:** Dev Manager 4, DM-52 sections 8, 9 and 11, which read each function, schema and fixture rule.
- **Effect:** none on code: no prompt had gone out. Revision 2 applies B17 to B28 and B34 to B37.
- **Correction:** DM-52's words, applied as written.
- **Prevention:** before a brief names an existing function, DTO or reviewed rule as a mechanism, the manager reads its signature and docstring, the DTO's properties, or the fixture rule's text, and cites the line; a design that changes a reviewed rule says so.

### AM10-10 — Facts written from a summary, not from the rows (accuracy)

- **What happened:** the second A05 message, revision 1, cited matrix rows and design texts but took their content from the matrix's section 9 summary and from the manager's own reading. Five statements were wrong against their sources: both stores ask for derived data (only Google's row says so, GP-25); California requires consent at its threshold (its row is a right to limit, UST-42); New York's fraud-ban notice binds now (only for a paid service, UST-08); the research's "city/region" became "a city or ZIP code", without its privacy testing; and rematch added later "changes the data model's one-pair rule" (the `Match` row says rematch is policy on one pair record). The matrix's own section 9 line carried the California error.
- **Caught by:** Dev Manager 4, DM-51 section 5, which read every cited row.
- **Effect:** none on Nathan: the message had not gone to him. Revision 2 applies M1 to M17, and X1 corrects the matrix.
- **Correction:** DM-51's M1 to M17 and X1, applied as written.
- **Prevention:** before a decision message goes to the Dev Manager, each statement that cites a row or a design text is checked against that row's own cells or that text's own words, not a summary of them; a paraphrase of a source is quoted or marked as a paraphrase.

### AM10-09 — A replaced state left in P11's plan (follow-through)

- **What happened:** C1 turned `ACCOUNT_REAUTHENTICATION_REQUIRED` on. Integrating C1, App Manager 10 added C1.5's session-list bullet to the P11 plan's SV1 entry. The same entry kept, under "Limits", "No reauthentication: an email change needs none (`ACCOUNT_REAUTHENTICATION_REQUIRED` keeps its default, off)". Its list of what SV1 proves also named neither C1's reauthentication case nor C2's password-change limit.
- **Caught by:** Dev Manager 4, DM-50 section 4, in a sweep of the living documents for the states C1 and C2 replaced.
- **Effect:** none on the code. P11 could have wired the app without allauth's `reauthenticate` flow; the server would still refuse the change, so the cost would have been a broken screen, not a weaker boundary.
- **Correction:** DM-50 2.1's words, applied as written.
- **Prevention:** a correction that changes a setting or a behavior gets a supersession sweep that `git grep`s the living documents (the P11 plan, the carried-items file, the architecture texts, the CI policy) for the replaced state, by the setting's name and by its plain words, before its integration's records commit.

### AM10-08 — The Branches bullet one commit behind the status (follow-through)

- **What happened:** at the syncs for `38142b3` and `cae9cea`, App Manager 10 moved Implementation Control's status line to the new commit. Each time, it left the Branches bullet's "at this sync" hash at the commit before (`30fdf1a` and `38d48e2`).
- **Caught by:** Dev Manager 4, DM-48 section 9 and DM-49 section 5, each as a nit.
- **Effect:** none on the work. The page read one commit behind in one place until the next sync. The repository wins (OD-27).
- **Correction:** the bullet was fixed at the `2f577f8` sync and again at DM-49's disposition sync.
- **Prevention:** every Implementation Control status edit carries the Branches bullet's edit in the same call. The bullet's "at this sync" hash and its listing time are checked against the status line's commit when the page is read back.

### AM10-07 — A proposed check that the old setting also passes (accuracy)

- **What happened:** DM-48 proposed `change_password` at `5/300s/user`, with words for acceptance check 11: "the sixth request at `account/password/change` within 300 seconds, a wrong current password among them", is refused. A sixth request sent at once is refused under allauth's default, `5/m/user`, too, so a case written to those words passes whether or not the setting is in place. The proposed D3 replacement also changed only the bullet's first sentence, so its next sentence, "They use Django's cache", would have pointed at the threat model.
- **Caught by:** Dev Manager 4, DM-48 section 3 (C2.1, C2.3).
- **Effect:** none: no prompt had been written. As proposed, the case and its reversal could not have shown the new limit.
- **Correction:** C2.3's words: a sixth request with the right password, sent more than 60 and less than 300 seconds after the first of five, is refused and the password unchanged, with a reversal that restores the default. C2.1 replaces the whole bullet.
- **Prevention:** a check for a changed value names the observation only the new value produces, and says what the old value would do there. A replacement of one sentence is read with the sentences after it.

### AM10-06 — An approval's named setting was not carried into the brief (follow-through)

- **What happened:** DM-45 section 9 approved "email change verified by code. That needs `ACCOUNT_CHANGE_EMAIL = True`, which defaults to `False`, and reauthentication, which does not cycle the key." It was approval text, not a blockquoted condition, so App Manager 10's revision 2 did not carry it. D3 kept "The evidence names the installed release's settings for this", and the prompt left the settings to the session. The session turned on `ACCOUNT_CHANGE_EMAIL` and kept `ACCOUNT_REAUTHENTICATION_REQUIRED` at its default, off.
- **Caught by:** the SV1 implementation session, which reported that an email change needs no reauthentication; App Manager 10 matched it to DM-45's words in the verification.
- **Effect:** at code head `269ac3b`, a holder of a live access token, refresh token or session key can move the account's address and then reset the password from it. Nothing is served: the runtime is sealed and the proof uses synthetic accounts.
- **Correction:** DM-47 puts the gap and a proposed correction (`ACCOUNT_REAUTHENTICATION_REQUIRED = True`, with its cases and a reversal) to the Dev Manager before the exact-head review.
- **Prevention:** when disposing of a Dev Manager report, read its approval text as well as its conditions, and carry into the brief every setting, rule or requirement the approval names; one the manager does not carry is put back to the Dev Manager in the disposition.

### AM10-05 — The procedure summary's stamp was not moved (follow-through)

- **What happened:** the manager workflow's match check says that when a governing text changes, Notion's procedure summary "is checked and its stamp moved". App Manager 10 changed governing texts four times on 8 November (OD-58's texts and the CI policy's paragraphs, at `33c4cc2`, `0a49e62`, `678dabd` and `86e65dc`) and did not move the stamp, which still named `1ce2fcb` (26 October). Earlier managers' governing changes after 26 October had left it there too.
- **Caught by:** App Manager 10, reading the summary after adding step 6's sentence on 9 November.
- **Effect:** the summary's links pointed at an older commit. Its statements were still true at the new commit; it did not mention OD-58's rule that Nathan is never asked to perform a GitHub operation.
- **Correction:** the stamp and every link moved to this batch's commit, with OD-58's rule added, and read back.
- **Prevention:** a records batch whose diff touches a governing path (`AGENTS.md`, `CLAUDE.md`, `docs/pf-canon/`, the manager workflow, the Dev Manager charter, the CI policy, the owner-direction register) moves the summary's stamp in the same Notion sync; the batch's `git diff --name-only` is checked against that list before the sync.

### AM10-04 — A correction on a revocation path went without a consultation (process)

- **What happened:** step 6 says the Dev Manager is consulted when a fix "touches a security boundary (authorization, revocation, privacy or data ownership)". Correction C1 changed when the mobile fixture adapter refuses an ended session's command, a revocation path. App Manager 10 judged that the fix only applied DM-44 1.2's words, recorded that reading, and wrote C1's prompt without a consultation.
- **Caught by:** Dev Manager 4, DM-45 section 16.
- **Effect:** none in substance. The Dev Manager read `85ae241` and confirmed C1 against DM-44 1.2.
- **Correction:** step 6 gains the Dev Manager's sentence: a fix that only makes code do what a Dev Manager condition already says, in that condition's words, and changes no design, interface, contract or dependency, needs no consultation first, even on a security boundary; the correction's brief names the condition, and the next consultation confirms the fix.
- **Prevention:** before a correction prompt, read step 6's consultation triggers against the fix one by one, and name in the brief the condition whose words the fix applies, if any; a trigger that applies with no such condition means a consultation first.

### AM10-03 — A line count from memory in the verification of C1 (accuracy)

- **What happened:** the manager's "Manager verification of correction C1" said the one non-test change was the moved `capture(session)` "plus two comment lines". The diff adds three: two `//` lines at `fixture-adapter.ts:100-101` and a `/** … */` line at `:120`. The `+6 −5` count beside it was right. The manager counted the comment lines from its reading of the file, not from the diff's added lines.
- **Caught by:** C1's delta review, N-3.
- **Effect:** the record understated the change by one comment line, from `1a2a2c7` until the correction; no disposition rested on it.
- **Correction:** the line corrected in that section, with a note, and the delta review's section records it.
- **Prevention:** the claims checklist's "check every count against its source" applies to the manager's own counts too: count added and removed lines from `git diff`'s `+` and `-` lines, not from a read of the file.

### AM10-02 — The brief named the guard's predicate, not its enforcement (accuracy)

- **What happened:** P06.3's brief, revision 1, said `/notifications` would be guarded by one new entry in `SAFE_ROUTES` and `canAccessRoute`, and excluded `src/app/_layout.tsx`. In Expo Router 58 a screen is guarded by its own `Stack.Protected` line in the layout, and a route file the layout does not declare is added unguarded. The manager read `routes.ts` and the layout's imports, but not the layout's `Stack.Protected` lines.
- **Caught by:** Dev Manager 4, DM-44 item 6, from Expo Router 58.0.29's source.
- **Effect:** none in code: no prompt had been written. As written, the session would either have shipped a screen that opens signed out while every `canAccessRoute` unit test passed, or stopped on the exclusion.
- **Correction:** the brief's revision 2 applies DM-44 6.1 to 6.3: one owned `Stack.Protected` line, and a rendered test whose reversal removes it.
- **Prevention:** when a brief adds a screen or changes access, read how access is enforced at render (the layout's `Stack.Protected` lines), not only the predicate, and name the enforcing line in the owned paths with a rendered test of it.

### AM10-01 — Conditions quoted by line range lost a sentence (prompt)

- **What happened:** C6's prompt quoted DM-42's conditions by extracting line ranges of the report. One range began two lines late, so item 2's condition lost its opening ("2.1 Finding 3 is valid" and its locations), and another carried the report's heading "## 5. Item 5" into the prompt, beside the prompt's own numbered sections.
- **Caught by:** App Manager 10, reading the filled prompt whole before giving it to Nathan.
- **Effect:** the prompt had not been given. The correcting push (`0e890dc`), three minutes after `678dabd`, cancelled PR run 42490599464 on `678dabd` (Database proof checks and Mobile checks cancelled, the gate failed), AM9-02's mechanism; that head was records only and superseded. One more Codex pass.
- **Correction:** items 2 and 3 and the review's conditions re-extracted whole, without the heading, in the same revision.
- **Prevention:** after quoting conditions into a prompt, check each quoted block's first and last lines against the source's condition numbers, and read the filled prompt whole before pushing it.
