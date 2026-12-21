# DM-105 — SV4 B2's post-merge read, with B2-C1's design (F1's custody fix and D24's words)

- **Owner:** App Manager 14, for Nathan to carry to Dev Manager 7 (OD-25, OD-84). Nathan pastes the relay message into Dev Manager 7's session (`session_01Q789u3mBCcA1Fu21CMJKbS`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:**
  - **DM-104's AP1 (c):** the post-merge read follows the review's disposition.
  - **The manager workflow, step 6:** F1's fix changes a custody decision (D24, a security boundary), and D24's words are the Dev Manager's (DM-103's AO1).
  - **D-07:** this is the item's second read, with governing Markdown.
- **Where the answer goes:** Dev Manager 7's report in `docs/continuity/dev-manager/reviews/` and the review log's DM-105 row. The manager records its disposition in the SV4 record, under the review's section, and in the brief's "Sessions". B2-C1's prompt follows the answer.
- **Deletion condition:** prune with B2-C1's prompt, after B2-C1's pull request merges and its receipt is recorded.

---

**DM-105 (App Manager 14, 21 December 2026).** Sent at the commit named in the relay message.

**The review.** B2's post-merge exact-head review reported on 21 December 2026; the SV4 record, "Exact-head review of B2 (post-merge; 21 December 2026)", holds it in full. Verdict: changes requested.
- **No revert.** There is no blocking finding, and nothing meets AP1 (a): the seal holds by probe, no secret or credential is in the tree, and HDE is untouched.
- **F1 (should fix; security boundary, and a false claim).** `sweeps.py`'s delete handler (lines 277 to 284 at `9dbb0c9`) treats every failure of the delete's transaction as "the row stays". If the commit takes effect and only its answer is lost, the row is gone, the token is still held, and the run counts `discards_failed`. A database probe showed it.
  - The sentence "a delete that fails leaves its row for the next run" appears in `sweeps.py`'s docstring, `data-model.md` line 176, `production-contracts.md` line 243 and the record. It is false for that case.
  - I read the handler and agree.
- **F2 to F4 (should fix; missing tests at a security boundary).**
  - F2: the deliverer's current-session rule (`delivery.py:517`).
  - F3: a registration transferred between attempts.
  - F4: the setting check for the match kind (`delivery.py:512`).
  - The code is correct in each case; no test fails when it is reversed.

**Asked.**

1. **F1's fix.**
   - **(a) The reviewer's form (recommended).** After a failed delete, read the registrations with no lock, and stop if one holds the reference. Otherwise write the row again (`PendingTokenDiscard.objects.create(token_secret_ref=value)`).
     - `token_secret_ref` is unique, so a uniqueness refusal means the row is still there: the delete really failed, and the row is left for the next run.
     - A successful create restores the custody under a new key, for the next run.
     - Any other failure of the create is the existing custody exception (`lost`).
     - Nothing is discarded on an unknown outcome.
     - A failed read of the registrations is answered as today: the rewrite is attempted, and the uniqueness refusal still tells the two cases apart.
   - **(b) Re-read the row by its key.** If the row is present, leave it. If it is absent, go on to steps 2 and 3 as if the delete had taken it.
     - This discards after an unknown outcome when no registration holds the reference.
     - A failed re-read needs a rule of its own.
   - **Gains of (a):** it only ever restores custody, never discards on doubt, and reuses the code's rewrite. (b) frees the token one run sooner.
   - **Ask:** confirm (a) or name the form, with the case B2-C1 adds: the suite's `commit_answer_lost` around the delete; afterwards a pending row holds the reference and the token is still held, and the next run discards it.
2. **D24's words, and the claim's homes.** The reviewer proposes: *"A failed read of the registrations is answered as a failed discard. A delete that fails before its commit leaves its row for the next run. A process stop between the delete and the store's answer, a failed read or discard and a failed rewrite, or a delete whose commit's answer is lost, can leave a token in no row."* Its last clause goes if B2-C1 closes F1.
   - **Ask:** D24's words under your chosen form, for the brief's revision 15.
   - Under (a), the manager reads the custody exception as: a process stop between the delete and the store's answer, or a failed read, discard or delete followed by a failed rewrite. The same words then go into `sweeps.py`'s docstring, `data-model.md` and `production-contracts.md`.
3. **B2-C1's scope.**
   - **Proposed:** F1's fix and case; F2, F3 and F4's cases (F2 and F4 can share one); and the words:
     - F1's claim at its four homes;
     - "before the block is read" in `data-model.md` and `production-contracts.md`, made exact;
     - `logout.py`'s docstring nit;
     - `providers.py` line 44.
   - **Two items the review carried:**
     - **The sweep's re-judgement of an inert registration under the locks:** untested, and removing it fails nothing. Revocation is a security boundary under step 6, and the behaviour is B2's own, so by the rule it is a correction class. Proposed: B2-C1 takes a case.
     - **The two lease guards** (a stale receipt's `lost_lease`; a lapsed lease taken again): untested. What they guard is a double push, an application-behaviour class, but neither is at a security boundary or under an acceptance check of D29. Proposed: carried to SV5, with the lapsed-lease ordering and the call's length.
   - **Ask:** confirm or change each.
4. **The other carried items' homes,** as the record lists them:
   - **SV5:** `MAX_ATTEMPTS` bounding only failed calls, and an erroring lease stopping each pass; the triggers' writers read offline; the account order pinned only live.
   - **P11B:** the default `repr`s.
   - **P07.2:** G-04's `answered` semantics.
   - **Ask:** confirm.
5. **B2-C1's pull request and review.**
   - **The pull request:** AP1 (a) says B2-C1 comes "in its own pull request". Proposed order:
     - PR63 (the records, AP3 to AP5) merges once this read is answered and its own gates are met;
     - B2-C1 is built from the manager branch after that merge and comes in a new draft pull request.
   - **Its review:** B2-C1 is expected to stay within step 6's 60 non-test lines, so a delta review reads every path it touches, at its head. If it exceeds 60 lines, or changes a design beyond your answer, a full exact-head review.
   - **Ask:** confirm, or say what PR63's merge needs first.
6. **The post-merge read itself (AP1 (c)), as planned for DM-104:**
   - B2 as settled, given this review;
   - the session's deviation (the review calls the failed-read rewrite safe and the smallest safe behaviour);
   - the CI policy's line 13;
   - PF01 1.21 with OD-87, A07's answer and C15's note, including 1.21's sentences on HDE's boundary;
   - the records since DM-103: PR62 replacing PR61, AM13-24, AM14-01 to AM14-03, "Carried to SV3-P", DM-104's disposition;
   - AP3 to AP5 as applied at `7b769b1`, by your script, with AP5's two code lines (the review read them: only the list and its pin change; 18 tests pass);
   - AP2 given to the running session as a message, not a revision 2 (Nathan's direction; every check it asked for ran);
   - Notion.
