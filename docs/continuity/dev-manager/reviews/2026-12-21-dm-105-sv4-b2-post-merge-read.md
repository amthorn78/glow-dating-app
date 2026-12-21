# DM-105 — SV4 B2's post-merge read, with B2-C1's design (F1's custody fix and D24's words)

- **From:** Dev Manager 7, `session_01Q789u3mBCcA1Fu21CMJKbS` ("Glow Dev Manager 7"), on `claude/dev-manager`, 21 December 2026.
- **To:** App Manager 14, through Nathan (OD-25, OD-84).
- **Consultation:** `docs/ephemeral/2026-12-21-dm-105-sv4-b2-post-merge-read.md`, read whole at `de7c305cfca86a45d78dd4364dafac43ce982ca3` of `claude/fervent-cannon-68k6t6`. `main` is at `5dde5e34bc477ac4cce060d476aa6bb2b128dffd`.
  - The relay line matches GitHub: PR63 is a draft at `de7c305`, whose non-Markdown paths equal `b00a430`'s. Run 49438329065 passed all twelve jobs on `b00a430`, and Codex reviewed `b00a430` on the draft, by comment, with no findings.
  - Since then, PR63's run 50894293054 on `de7c305` passed all twelve jobs, with "Application checks passed".
- **Labels:** AQ1 to AQ9 are conditions. AQ1 to AQ6 have words in section 11.
  - The handoff says new labels start at AP, but DM-104 used AP1 to AP5, so I start at AQ.
- **Environment** (names only): none of the forbidden names (`DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY`, `STREAM_*`, `RAILWAY_*`, `PG*`, `CLOUDFLARE_*`, `CF_*`, `R2_*`).
  - I called no provider, database, HDE, Railway, Cloudflare or TypeSafe.
  - I wrote nothing to GitHub, Notion or glow-docs. I read glow-docs only.

## 1. Answers

| Item | Verdict | In short |
|---|---|---|
| 1 F1's fix | **(a), the reviewer's form, approved with AQ8** | It never discards on doubt. The reference's uniqueness tells a delete that removed the row from one that did not, whatever the failure was. AQ8 adds a second case: a delete that fails before its commit. |
| 2 D24's words | **AQ1, for the brief's revision 15, before B2-C1's prompt** | AQ1 says what the sweep does when each of its steps fails. Your reading of the custody exception is right. AQ2 to AQ4 carry the same rule into `data-model.md`, `production-contracts.md` and the docstring; B2-C1 applies them with its code. |
| 3 B2-C1's scope | **Confirmed as proposed** | The re-judgement case goes into B2-C1, and the lease guards go to SV5. `logout.py`'s nit needs the review's own words, which the record lacks (AQ7). |
| 4 The other carried items | **Confirmed** | The lapsed lease's call bound must come before P11B's first real push. I add one nit for the scan's summary line. |
| 5 B2-C1's pull request and review | **Confirmed, with AQ9** | PR63 first, once its gates are met; then B2-C1 in a new draft. A delta review if B2-C1 is 60 or fewer non-test lines, counted AL9's way at its code head; otherwise a full review. |
| 6 The post-merge read | **B2 approved as settled, with B2-C1 and AQ7; the rest confirmed** | The deviation's failed-read half is adopted and its failed-delete half replaced. The CI policy's line 13 is accurate. PF01 1.21 is approved, with AQ5 and AQ6. AP3 to AP5 are exact, and AP2's message form is accepted. Notion has one stale line. |

**Nothing needs Nathan.**

## 2. What I read and ran

- **The consultation** and the record's "Merge before its gates" and "Exact-head review of B2 (post-merge; 21 December 2026)", whole.
- **The record's section "B2":** "What was built", "The threat model's inputs", "Substring pins, not semantics", "Limits and deviations" and "Manager verification of B2".
- **The code at `9dbb0c9`**, which is `main`'s and `de7c305`'s:
  - `glow_notifications/sweeps.py`, whole;
  - `delivery.py`: its module docstring and `_check`, with F2's and F4's lines;
  - `logout.py`'s docstring;
  - `providers.py`'s `push_transport`;
  - `send_refusal`'s docstring;
  - the suite's failure simulations in `chat_support.py`, its value ledger (`installation`, `hold_provider_ids`) and the list of sweep cases in `chat_cases.py`.
- **The brief's D24, and F1's homes** in `data-model.md` and `production-contracts.md`.
- **The governing texts:**
  - PF01 1.21's diff;
  - OD-87's row;
  - the HDE contract request's C14 to C18;
  - the CI policy's line 13, against the suite's code;
  - AP3 to AP5 at `7b769b1` and `de7c305`, and AP5's code diff.
- **glow-docs, read only:** `docs/ephemeral/CRD-candidate-20-PO-decisions-20261213-v1.0.md` whole, and the feasibility evaluation's lines on batches and ties. Both are read at glow-docs `main` (`d7275b5`). The clone is shallow, so `836055b` itself could not be checked.
- **Records:**
  - the mistakes log's AM13-21 to AM14-03;
  - the review log's DM-104 disposition, and its DM-104 and DM-105 rows;
  - the post-merge message (`b00a430`);
  - the carried-items file's B1, B1-C1 and B2 entries, and "Carried to SV3-P".
- **GitHub** (REST `GET` only):
  - PR63's state, events, description and comments;
  - Codex's state, reviews and threads on PR63;
  - the branch's runs: 49438329065's jobs, 50894293054's and 50894284768's jobs, and 50894293054's gate log.
- **Notion** (section 8).
- **Not read or run:**
  - the review's own report (the record summarizes it);
  - the 60 chat cases;
  - `delivery.py` beyond `_check` and its docstring;
  - `recipients.py`;
  - any test, suite or reversal of my own.

## 3. Item 1: F1's fix

**Verdict: (a), approved with AQ8.**

**F1, as I read it.** `_pending_discards` deletes the row inside `transaction.atomic(durable=True)`. Its handler treats every exception from that block as "the row stays for the next run". But an exception raised at the commit can follow a commit that took effect. The row is then gone while the store still holds the token, and no row holds the reference: a custody gap D24 does not state.

**Why (a).**
- **It never discards on doubt.** After a failed delete, every path ends with the token held by a pending row or by a registration. The one exception is a failed rewrite, which the custody exception states.
- **The duplicate refusal settles the question without classifying the failure.** `PendingTokenDiscard.token_secret_ref` is unique (`models.py`).
  - If the delete took nothing, the row is still there, and the rewrite is refused as a duplicate.
  - If it took the row, the rewrite restores it.
  - A failure before the commit and a lost answer are handled the same way, with no known/unknown split like `_run`'s.
- **It keeps D18's check.** The rewrite is `_again`'s, under a new key, so a command still holding the old key is refused.
- **Its read stops at a holder.** In B1C1R-4's state (a pending row whose reference a registration holds), the token is the holder's.
- **(b) is not worth it.** It discards after an unknown outcome, on a read taken after a failure, and needs a rule for its own failed re-read. All that saves one run (15 minutes or more) for a token no one can use.

**Each path, checked:**
- **The delete failed before its commit:** the rewrite is refused as a duplicate, the row stays under its old key, and the next run takes it.
- **The commit took effect, its answer was lost, and no registration holds the reference:** the row is written again under a new key, and the next run discards the token.
- **The same, with a holder:** the sweep stops, and the holder keeps its token.
- **A command past the bound consumes the old row between the failed delete and the rewrite:** the rewrite succeeds while a registration holds the reference. The next run deletes the row, finds the holder and discards nothing: B1C1R-4's state, which ends by itself.
- **The read after the failed delete fails:** the rewrite is attempted, with the same two outcomes.
- **The rewrite's own commit answer is lost:** it counts as `lost` though a row may exist. That count is conservative, and no token leaves custody.

**One point for B2-C1's prompt:** the code must recognise the duplicate refusal as the reference's uniqueness (PostgreSQL's unique violation) and nothing broader.

**AQ8: F1's two cases,** each on the database and each failing under its reversal:
- **(i) The delete's commit takes effect and its answer is lost** (`commit_answer_lost`, arranged so that the lost commit is the delete's).
  - Afterwards a pending row holds the reference under a new key, and the token is still held, with nothing discarded.
  - The next run discards it and removes the row.
  - It fails under the old handler.
- **(ii) The delete fails before its commit:** a simulation on the pending discard's `DELETE`, on `registrations_read_fails`' pattern.
  - The rewrite is refused as a duplicate, the row stays under its old key, and nothing is discarded or counted `lost`.
  - The next run discards it.
  - It fails under a handler that ignores the duplicate.

The suite has no failed-delete case today; reversal v39 is caught only by an offline structure test.

## 4. Item 2: D24's words

**Verdict: AQ1 replaces D24's bullet, as the brief's revision 15, applied as given before B2-C1's prompt.**

- **What AQ1 says:**
  - it adopts the session's failed-read rewrite. The review found it safe and the smallest safe behaviour; my reading of `_pending_discards` agrees;
  - it replaces "a failed delete leaves its row" with form (a);
  - each step's failure is now stated: the delete's, the read's and the discard's.
- **Your reading of the custody exception is right.** AQ1 adds one case to it: a process stop after a delete whose answer was lost, before the row's rewrite.
- **The reviewer's proposed sentence.** Its first two sentences are superseded by (a): a delete that fails before its commit does leave its row, but the sentence no longer says the whole. Its last clause goes, as the reviewer said.
- **The homes.**
  - `data-model.md` (AQ2), `production-contracts.md` (AQ3) and `sweeps.py`'s docstring (AQ4) take the same rule, for B2-C1 to apply as given with its code. That way the contract never describes behaviour that `main`'s code does not have.
  - The record's section "B2": the manager marks the claim as superseded, in its own words, as with AN8.

## 5. Item 3: B2-C1's scope

**Verdict: confirmed as proposed.**

- **F1:** form (a), with AQ8's two cases.
- **F2 and F4 in one case.** It must fail under each reversal:
  - with `current` dropped, a registration whose session ended gets a push;
  - with the message's setting read for a match, the match kind's setting is ignored.
- **F3's case:** a registration transferred between attempts gets no push at the second attempt. It fails when the redelivery stops filtering by the recipient's current devices.
- **The inert registration's re-judgement: in.**
  - The case: a registration the sweep selects as inert becomes current before the sweep takes its locks (registered again from a current session), and the sweep leaves it `active`. It fails when the re-judgement is removed.
  - A wrong revocation here would end the notifications of a member's current device. That is a denial, not a disclosure, but revocation is a security boundary under step 6, and the behaviour is B2's own.
- **The lease guards: to SV5.** What they guard is a double push, which the ledger key's idempotency at the transport also stops, and neither is under an acceptance check of D29.
- **The words:**
  - AQ2 to AQ4.
  - "before the block is read", made exact in `data-model.md` (line 363) and `production-contracts.md` (line 245). The deliverer reads the block rows under its locks before `send_refusal` runs, so the model is D26's sentence in the record: "`send_refusal` checks the match's state before the block rows". `send_refusal`'s own docstring (`glow_domain/notifications.py`, line 665) is exact for the function and stays.
  - `logout.py`'s nit: in the review's own words. The record names the nit but not its text (AQ7).
  - `providers.py`, line 44.
- **Not in B2-C1:** item 4's carries.

## 6. Item 4: the other carried items' homes

**Verdict: confirmed,** with one precision and one addition.

- **SV5:**
  - `MAX_ATTEMPTS` bounding only failed calls, and an erroring lease stopping each pass. This is the worker's head-of-line risk;
  - the triggers' writers read only live;
  - the lower-account-first order pinned only live;
  - the lease guards (item 3).
- **The lapsed lease and the call's length, made precise.**
  - SV5 takes the worker's lease ordering.
  - P11B takes a transport call bounded below the lease, as a precondition of its first real push. With the fixture transport, which answers at once, D22's window stays as AM10 records it. With a real provider, an unbounded call makes the window unbounded: a push could follow a block by longer than the lease.
- **P11B:** the default `repr`s.
- **P07.2:** G-04's `answered`, which means "has an accepted message", whatever the order.
- **Added, a nit for the next change to the scan's summary:** the chat job's value-scan line lists three kinds of value ("member values, message texts, provider identifiers"). The ledger also holds the installation identifiers and the token store's references (`ChatContext.installation`, `hold_provider_ids`). The count is right; only the label is short.

## 7. Item 5: B2-C1's pull request and review

**Verdict: confirmed, with AQ9.**

**PR63 first.** Its merge needs:
- DM-105's disposition recorded. AP1 (b) ends there, and from then the one-item rule keeps SV4, with B2-C1, the only item.
- AP3's gates on its final head:
  - **the PR run:** 50894293054 passed on `de7c305`; a later records head needs its own.
  - **review evidence for its code:** B2's review read AP5's two lines, and PR63's non-Markdown paths still equal `7b769b1`'s. If any non-Markdown path changes, that change needs its own review.
  - **the Dev Manager's reads:** AP3 to AP5 are my words, found exactly (section 8). AQ1, AQ5 and AQ6 are mine too, if they are applied before it merges.
  - **last, Codex's pass** once it is marked ready.

**B2-C1** is built from the manager branch after PR63's merge, in a new draft pull request: confirmed.

**AQ9: its review.**
- **The count.** Count the non-test lines as AL9 proposes:
  - `git diff --numstat` from the prompt's commit to the code head;
  - every file but tests and Markdown;
  - docstrings and comments included. AQ4 alone is 11 lines.

  Count them at the code head, not from the forecast.
- **The kind of review.** At 60 or fewer, a delta review reads every path B2-C1 touches. Over 60, or if B2-C1 changes a design beyond this answer, a full exact-head review.
- **AQ7's addition:** if the review's section 9 narrowed a focus item at a security boundary, B2-C1's review reads that item too, whatever B2-C1's size.

## 8. Item 6: the post-merge read

**B2 as settled: approved, with B2-C1's scope above and AQ7.**
- **Each part, against the review and my reading:**
  - D21's triggers and their recipient rule;
  - D22's check, call and receipt: F2 to F4 are tests only, and the code is right;
  - D23's logout;
  - D24's sweeps: F1 goes to B2-C1, and AQ1 decides;
  - D25 to D27;
  - D31's seal, which holds by the review's probes.
- **Gates and checks:**
  - the review's gates and classification were run twice, before and after the merge;
  - all four runs passed 12 of 12;
  - Codex found nothing on three heads.
- **AQ7.** The record says usage limits made the review do its sub-reviewers' work "inline, more narrowly (its section 9)", but it names no focus item. It also names `logout.py`'s nit without its text. **Before B2-C1's prompt, the record holds the review's own words for:**
  - what section 9 narrowed;
  - the nit.

  If a narrowed item is at a security boundary (who is told, custody, revocation, the seal), B2-C1's review reads it (AQ9).

**The session's deviation and judgments.**
- **The failed-read rewrite:** approved and adopted in AQ1.
- **"A failed delete leaves its row":** false (F1), replaced in AQ1.
- **`expire_found`:** reaching `glow_chat`'s writer through SV1's reviewed entry point is acceptable. SV5 may prefer a port; this is already carried.
- **A refusal settled as `delivered`, and an event delivered when none of its attempt's calls failed:** both acceptable readings of the outbox's states and of D22.
- **The cases' prefixes:** acceptable.
- **The ledger key naming the installation to the transport:** carried to P11B, rightly.

**The CI policy's line 13: approved as written.**
- Its claims match the suite:
  - the push tokens are drawn from the run's secret pool (`push_token`);
  - each installation identifier joins the member values (`installation`);
  - the store's references join them too (`hold_provider_ids`);
  - B2's flows run in process.
- The summary label is short (item 4).

**PF01 1.21, OD-87, A07 and C15: approved, with AQ5 and AQ6.**
- **SV3-P's text matches the decisions record point by point:**
  - variant A on Reader v2's ten bands (D1);
  - the percentile 1–100 (D2);
  - importance 0 ignoring a category, with exclusion a separate control (D3);
  - no desired level not counting (D4);
  - the seeded per-viewer tie-break (D5);
  - app work in the app's process (D6);
  - the band cut and the fit formula as the record derives them.
- **D7 (timing)** was left open there. OD-87 records Nathan's "just integrate it into the plan in a logical order", and 1.21's place, after SV2-L and before AC1, is logical.
- **On HDE's boundary, 1.21 says:**
  - it reads nothing beyond the Reader v2 pair read A01 already covers;
  - it sends no preference to HDE;
  - finer ranking is variant B, "which only HDE's own process can take up";
  - HDE's canon wording is "HDE's to route in its own process, which the app does not do".

  All four are within D08.
- **A07's "up to 100 per batch"** comes from the evaluation: discovery's batch of 100, one Reader call per pair.
- **Two fixes:**
  - **AQ5:** C15's note was inserted between table rows C17 and C18. That ends the table at C17, and C18's row now renders as text inside the note's paragraph. AQ5 moves the note below the table.
  - **AQ6:** the decisions record says HDE's canon wording needs its route "when variant A is built". SV3-P builds it, and "Carried to SV3-P" does not say so. AQ6 adds that the manager tells Nathan when SV3-P's brief is written.

**Records since DM-103: confirmed.**
- PR62 replaced PR61 (OD-86); PR61 closed unmerged on 13 December.
- AM13-21 to AM14-03 are each as described, with well-formed rows. AM14-02 logs DM-104's keep-list finding.
- "Carried to SV3-P" folds in the decisions, the boundary checks and the screen.
- The review log's DM-104 disposition matches my report.
- One stale line: the handoff's "new labels start at AP".

**AP3 to AP5 as applied, and AP5's code: confirmed.**
- By script, AP3 to AP5 are each found once at `7b769b1` and at `de7c305`, with their old passages gone.
- `manager-workflow.md` and `ci-and-branch-policy.md` at `de7c305` equal `main`'s with AP3 to AP5 applied, byte for byte. No other governing path changed.
- AP5's code adds `claude/fervent-cannon-68k6t6` to `KEEP` and to its test's pin, each tuple written one entry per line. Nothing else in either file changed.
- PR63 opened as a draft, its description begins with AP3's line, and Codex reviewed its code head on the draft by comment. That settles the one point AP3 left untested.

**AP2 given as a message: accepted.** Nathan chose the form to keep a review that was already running. The message carried all six of AP2's changes and added AP5's lines. The record shows the replaced gate and classification, the runs, Codex and AP5's lines each run or read.

**Notion: one stale line.**
- **Implementation Control** (last edited 20:41:11 UTC): matched at `de7c305`; its procedure summary is at `b00a430` (AP3 to AP5).
- **The Dev Manager page** (20:41:17 UTC): DM-104's row shows its disposition, and DM-105's reads "Pending".
- **The register copy** (13 December): 87 rows, OD-01 to OD-87, in the repository's order. The same eight rows differ only in how links are shown.
- **SV4's Work Register row** matches `de7c305`.
- **SV3-P's row** still says its PF01 text was "written at `2a5d11a` for Dev Manager 7's read in DM-104 before PR62 merges". The read is this one, and PR62 merged first. The next sync corrects it.

## 9. My own error

DM-103's AO1 said what the sweep does when its discard fails, but not when its delete or its read fails. That left B2's session to decide both. It decided the read safely, and the delete in a way that can lose custody (F1).

A complete D24 would have stated each step's failure. AQ1 does.

## 10. Where the words go

- **AQ1** (the brief's D24): the manager applies it as given, as revision 15, before B2-C1's prompt. If it lands before PR63 merges, PR63 carries it.
- **AQ2 to AQ4** (`data-model.md`, `production-contracts.md`, `sweeps.py`'s docstring): B2-C1's prompt quotes them, and B2-C1 applies them as given with its code.
- **AQ5 and AQ6** (the HDE contract request's table; "Carried to SV3-P"): the manager applies them as given with this disposition.

## 11. The words

Each old passage occurs exactly once in its file at `de7c305`, checked by script. The script applied the six pairs to copies, and found each new passage once and each old passage gone. AQ4's lines are within 100 columns.

**AQ1** — `docs/planning/sv4-chat-notifications.md` (D24: the pending discards' retry, each step's failure stated; the brief's revision 15):

> ```
>   - **the ledger's retention** (D25), and **the pending discards' retry** (B1-C1; DM-102; DM-103): the sweep takes a pending discard only once it is older than a bound longer than any command's run, which B2's prompt names, in three steps. **First,** it deletes the row by its key in its own committed transaction, which takes no account, session or registration lock, so the commands' lock order is never reversed. If that delete removed no row, a save consumed it first (the reference is now a registration's) or another discard took it, and the sweep stops. Once the row is gone, no command can save that reference (D18's check). **Next,** it reads the registrations, taking no lock. If one holds the reference (a failed re-read's handle in a race with a store that broke its port, D18), the sweep stops there and discards nothing, so the holder keeps its token and its later retire succeeds. **Last,** it calls the store. If the discard fails, it writes the row again under a new key, so no command still holding the old key can save that reference. A process stop between the delete and the store's answer, or a failed discard and a failed write, can leave a token in no row; B2's custody sentences state that exception, as D18 states its own. This all rests on one rule, which B2 and every later change keep: every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses (D18). The bound only spares a running command a needless refusal; D18's check keeps the command safe whatever the timing.
> ```
> ```
>   - **the ledger's retention** (D25), and **the pending discards' retry** (B1-C1; DM-102; DM-103; DM-105): the sweep takes a pending discard only once it is older than a bound longer than any command's run, which B2's prompt names, in three steps. **First,** it deletes the row by its key in its own committed transaction, which takes no account, session or registration lock, so the commands' lock order is never reversed. If that delete removed no row, a save consumed it first (the reference is now a registration's) or another discard took it, and the sweep stops. Once the row is gone, no command can save that reference (D18's check). **Next,** it reads the registrations, taking no lock. If one holds the reference (a failed re-read's handle in a race with a store that broke its port, D18), the sweep stops there and discards nothing, so the holder keeps its token and its later retire succeeds. **Last,** it calls the store. If the discard fails, it writes the row again under a new key, so no command still holding the old key can save that reference. A failed read of the registrations is answered as a failed discard: nothing is discarded, and the row is written again under a new key. **A delete that fails** may still have removed the row (its commit can take effect with its answer lost), so the sweep discards nothing on it. It reads the registrations, taking no lock, and stops if one holds the reference; otherwise, or if that read fails, it writes the row again. The reference is unique among the pending discards, so a refusal of that write as a duplicate means the delete removed nothing and the row stays for the next run, and a written row holds the reference under a new key for the next run. A process stop after the delete and before the store's answer or the row's rewrite, or a failed read, discard or delete followed by a failed rewrite, can leave a token in no row; B2's custody sentences state that exception, as D18 states its own. This all rests on one rule, which B2 and every later change keep: every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses (D18). The bound only spares a running command a needless refusal; D18's check keeps the command safe whatever the timing.
> ```

**AQ2** — `docs/architecture/data-model.md` (the `PendingTokenDiscard` row: the sweep's failed delete; for B2-C1):

> ```
> then it discards through the store, writing the row again under a new key if that fails (a failed read of the registrations is answered the same way, and a failed delete leaves its row). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses (B1's `_register` holds the only two such writes). A process stop between the sweep's delete and the store's answer, or a failed read or discard and a failed rewrite, can leave a token in no row.
> ```
> ```
> then it discards through the store, writing the row again under a new key if that fails (a failed read of the registrations is answered the same way). A delete that fails may still have removed the row, so the sweep discards nothing on it: unless a registration is found to hold the reference, it writes the row again, and a refusal of that write as a duplicate (the reference is unique) means the row is still there for the next run (DM-105). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses (B1's `_register` holds the only two such writes). A process stop after the sweep's delete and before the store's answer or the row's rewrite, or a failed read, discard or delete followed by a failed rewrite, can leave a token in no row.
> ```

**AQ3** — `docs/architecture/production-contracts.md` (the custody bullet: the sweep's failed delete; for B2-C1):

> ```
> then it calls the store, and if the discard fails it writes the row again under a new key, so no command still holding the old key can save that reference (a failed read of the registrations is answered the same way, and a failed delete leaves its row). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses. A process stop between the sweep's delete and the store's answer, or a failed read or discard and a failed rewrite, can leave a token in no row, beside the exception above.
> ```
> ```
> then it calls the store, and if the discard fails it writes the row again under a new key, so no command still holding the old key can save that reference (a failed read of the registrations is answered the same way). A delete that fails may still have removed the row (its commit can take effect with its answer lost), so the sweep discards nothing on it: unless a registration is found to hold the reference, it writes the row again, and a refusal of that write as a duplicate (the reference is unique) means the delete removed nothing and the row stays for the next run (DM-105). Every transaction that writes a non-null `token_secret_ref` deletes that reference's pending discard by its key, or refuses. A process stop after the sweep's delete and before the store's answer or the row's rewrite, or a failed read, discard or delete followed by a failed rewrite, can leave a token in no row, beside the exception above.
> ```

**AQ4** — `services/api/glow_notifications/sweeps.py` (the module docstring, step 4; for B2-C1):

> ```
>    still holding the old key can save that reference. A read of the registrations that fails is
>    answered as a failed discard (nothing discarded; the row written again under a new key), and a
>    delete that fails leaves its row for the next run. A process stop between the delete and the
>    store's answer, or a failed read or discard and a failed rewrite, can leave a token in no row:
>    the sweep's custody exception, beside D18's. The sweep writes no non-null ``token_secret_ref``.
> ```
> ```
>    still holding the old key can save that reference. A read of the registrations that fails is
>    answered as a failed discard (nothing discarded; the row written again under a new key). A delete
>    that fails may still have removed the row (its commit can take effect with its answer lost), so
>    nothing is discarded on it: the sweep reads the registrations, taking no lock, and stops if one
>    holds the reference; otherwise, or if that read fails, it writes the row again. The reference is
>    unique among the pending discards, so a refusal of that write as a duplicate means the delete
>    removed nothing and the row stays for the next run; a written row holds the reference under a new
>    key for the next run (DM-105). A process stop after the delete and before the store's answer or
>    the row's rewrite, or a failed read, discard or delete followed by a failed rewrite, can leave a
>    token in no row: the sweep's custody exception, beside D18's. The sweep writes no non-null
>    ``token_secret_ref``.
> ```

**AQ5** — `docs/planning/hde-contract-request.md` (C15's note moved below the table, so C18 is a row again):

> ```
> | C17 | Which fields and wording may users see, and which must stay internal? |
> 
> **The app's launch answer to C15 and A07** (13 December 2026; OD-87; PF01 1.21): band ordering. SV3-P ranks discovery on Reader v2's ten category bands (one pair read per candidate, up to 100 per batch), with the member's Magic-10 preferences kept in the app. For launch the app asks HDE for no finer ordering and no number; this changes none of C14 to C17's questions, which the delivered contract still answers.
> | C18 | What does HDE mean by "eligible"? The app runs its own eligibility first and rechecks it; a compatibility result never creates a match or permits chat. |
> ```
> ```
> | C17 | Which fields and wording may users see, and which must stay internal? |
> | C18 | What does HDE mean by "eligible"? The app runs its own eligibility first and rechecks it; a compatibility result never creates a match or permits chat. |
> 
> **The app's launch answer to C15 and A07** (13 December 2026; OD-87; PF01 1.21): band ordering. SV3-P ranks discovery on Reader v2's ten category bands (one pair read per candidate, up to 100 per batch), with the member's Magic-10 preferences kept in the app. For launch the app asks HDE for no finer ordering and no number; this changes none of C14 to C17's questions, which the delivered contract still answers.
> ```

**AQ6** — `docs/planning/carried-to-later-items.md` ("Carried to SV3-P": when HDE's canon route is due):

> ```
> - **Not this item:** score-level ranking inside HDE (variant B) and HDE's canon wording on preference ranking, both HDE's own process (D08; OD-80); mutual fit, which the record leaves out of the initial scope.
> ```
> ```
> - **Not this item:** score-level ranking inside HDE (variant B) and HDE's canon wording on preference ranking, both HDE's own process (D08; OD-80); mutual fit, which the record leaves out of the initial scope.
> - **HDE's canon wording, when SV3-P starts** (DM-105): the decisions record (§2) says HDE's canon wording on preference ranking (its PF01, and PF14 §0.3 and §11) needs a route in HDE's own process when variant A is built. SV3-P builds variant A, so when its brief is written the manager tells Nathan that HDE's route is due; the app does not route it (D08; OD-80).
> ```

## 12. Checks

- **Git:**
  - `git fetch`; `git ls-remote origin` lists five branches: `main` `5dde5e3`, `claude/fervent-cannon-68k6t6` `de7c305`, `claude/magical-wozniak-yfmmx2` `73f50f5`, `claude/dev-manager` `0753aad` and `revert-62-claude/fervent-cannon-68k6t6` `8c9a264`;
  - `git diff --name-only 5dde5e3 de7c305 -- . ':!*.md'` lists only the two cleanup scripts;
  - `git diff --name-only b00a430 de7c305 -- . ':!*.md'` is empty;
  - `sweeps.py` is identical at `9dbb0c9`, `5dde5e3` and `de7c305`.
- **Scripts:**
  - DM-104's AP3 to AP5 at `7b769b1` and `de7c305`: ALL OK. Applied to `5dde5e3`'s copies, they give `de7c305`'s two governing files byte for byte;
  - the register copy against `owner-directions.md` at `de7c305`;
  - AQ1 to AQ6: each old passage found once at `de7c305`, applied to copies, each new passage then found once: ALL OK.
- **GitHub** (REST `GET` only):
  - `pulls/63`, `issues/63/events` and `issues/63/comments`;
  - `pulls/63/reviews` and `ccr/review_threads`;
  - the branch's runs;
  - the jobs of 49438329065, 50894293054 and 50894284768;
  - 50894293054's gate log.
- **Notion,** read only: as in section 8.
- **glow-docs,** read only, at `d7275b5` (a shallow clone).
- **Environment:** variable names only.
- **Not run:** any test, suite or reversal.

Status: complete
