# DM-113 — SV5 B's pre-merge read, with the delta review's one finding

- **Owner:** App Manager 15, for Nathan to carry to Dev Manager 8 (OD-25, OD-89), in its session (`session_01Q789u36dhmxexzQPwrtcnw`, `Glow App - No Stream`).
- **Why it goes to the Dev Manager:** the pre-merge read of a code item (D-07); and a review finding that asks to change what DM-112 settled (the manager workflow, step 6).
- **Where the answer goes:** a report in `docs/continuity/dev-manager/reviews/`; the review log's DM-113 row; PR67's checklist.
- **If no report arrives:** PR67 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after PR67 merges and its receipt is recorded.

---

**DM-113 (App Manager 15, 23 December 2026).** Sent at the commit named in the relay message.

**The state.** PR67 is a draft with SV5 B (`c8f2346`) and its correction B-C1 (`e33a613`; run 51261388130; 55 non-test lines). On `e036672`, whose code is the same, run 51263844041 passed thirteen of thirteen jobs and Codex found nothing. B-C1's delta review asks for one change, F1 (the SV5 record, "Delta review of B-C1").

## 1. F1: a lasting fault answered as retryable

- **The finding.** The driver raises both the idle timeout (`25P03`) and data corruption (`XX001`) as `InternalError`. A nested writer hands over the type's name alone, so B-C1's two functions answer both as 503, retryable. The review puts it in class (a) and asks for a distinction carried through the nested result.
- **Its facts are right;** the manager reproduced them. You kept this rule in DM-112, section 5. The review does not mention that, because the manager's prompt named sections 3, 4 and 6 of your report (AM15-24).
- **What the manager found beside it:**
  - the same fault in the same command's own statement answers the same 503, retryable (`glow_profiles/tx.py`, `run`), on `main` since SV2;
  - a full disk, an I/O error and a missing file are `OperationalError` in the driver, so every route calls them retryable, the server's handler included;
  - the other answer a nested writer has is 409 `state_conflict`, which tells the member that their action conflicts with something. It does not.
- **(a) Kept, as a stated limit** (recommended). Nothing is stored, a repeat does no harm, and one command gives one answer. `retryable` cannot mean "will work" while the driver's own classes do not separate the two.
- **(b) A distinction, now.** A correction B-C2: `glow_chat/contact.py`'s `_run` names an `InternalError` other than `25P03` by its code, and the two functions answer it with a 503 that is not retryable. It opens a file B's exclusions bar, and makes a command's nested part differ from its own statements unless `tx.run`, chat's reads and F12 change too.
- **(c) A distinction, later,** for every slice at once, with the contract's code for the server's own fault ("Carried to AC1's brief").

If you choose (a) or (c), the rest of this is the pre-merge read.

## 2. B-C1 against DM-112, section 6

- **The pause case holds the profile table in SHARE mode, not the profile's row.** The pause locks that row itself, so your words and the prompt's described a case that could not fail (AM15-23). The session showed it on PostgreSQL and stopped; Nathan chose the table.
- Everything else is as you gave it. No earlier assertion changed outside the eight tests.
- **The delta review's two other points** go to session C: a test that a `RevocationError` ended by a final error stays final; and the three cases' search for the waiting statement, which reads the whole server's sessions.

## 3. Your words

- **AY1, AY3b, AY4 and AY5** went in at `27e9b91`; **AY2 and AY3a** at `e036672`, with B-C1.
- **PF02 and the manager workflow:** equal to `2dd53dc`'s text with AY4 and AY5, but for AM15-19 to AM15-24, each a repeat (its ID in the rule's sources, its row and count in section 6, the header's line), as AY4f allows. Please confirm that DM-112's governing read stands.
- **The ten older points** of B's exact-head review now have their file, line and home in the record. None needed a private page.

## 4. B whole

Please read B as settled against D9, D10 and its acceptance check, and above all what no brief gave: the server's timeouts as two, three and four fifths of the request's, never above the worker's; `migrate` as the server's own command, with none; the closed list of 37 removed event types and one kept, with an unlisted type kept and counted; and a missing photo adapter's answer, not retryable.

## 5. The merge, and what follows

- **The steps:** your words, if any, by script; PR67's run on the final head; the checklist; both Codex threads resolved (answered at `e33a613`); marked ready; Codex's last pass; the merge; the receipt.
- **Then session C's prompt:** the worker, with a chart step, and the notification sweep's steps failing alone (D11, AY1b, AY1g).
