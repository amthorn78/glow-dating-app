# DM-108 — SV5 A1's pre-merge read (PR65), with R1's home and form

- **Owner:** App Manager 15, for Nathan to carry to Dev Manager 8 (OD-25, OD-89). Nathan pastes the relay message into Dev Manager 8's session (`session_01Q789u36dhmxexzQPwrtcnw`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** D-07's second read of A1; R1 is a defect at a privacy boundary whose fix changes identity code; and PR65 carries PF01 1.22 and ADR 0004's entry.
- **Where the answer goes:** Dev Manager 8's report in `docs/continuity/dev-manager/reviews/` and the review log's DM-108 row; the SV5 record, under A1's review; the brief's "Sessions".
- **If no report arrives:** PR65 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after PR65 merges and its receipt is recorded.

---

**DM-108 (App Manager 15, 22 December 2026).** Sent at the commit named in the relay message.

**The state.** PR65 is a draft. Its code head is `a376f06`. On `046d43a`, whose code is the same, PR run 50960913814 passed all twelve jobs and Codex found nothing. The full exact-head review reported **approve with nits**. The SV5 record (`docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md`) holds A1, my verification, and "Exact-head review of A1" with each finding's disposition.

**Asked.**

1. **R1: the password-reset route tells a stranger which addresses have an account.**
   - **What it is.** While a reset is pending, `GET auth/password/reset` with a wrong code answers 500 for an address with no active account, every time. For a member's it answers 400, then 409 after three. It is on `main` since SV1: A1 neither made nor changed it. SV1's `enum.reset_unknown_and_known_alike` compares the first request only.
   - **The cause, in allauth 65.21.1** (`headless/account/views.py`, `ResetPasswordView.get`): with no user it builds its check without a code, and `normalize_user_code(None)` raises. The same branch counts no attempt. I reproduced the error offline. `POST` is right: it passes the process's empty code, which never matches, and it counts.
   - **Its siblings.** Sign-up's verification always has a code; changing the address during verification is off (`ACCOUNT_EMAIL_VERIFICATION_SUPPORTS_CHANGE`), so it answers 409 to all.
   - **The form I propose.** Glow serves that one route with a subclass of allauth's view, mounted before allauth's include. When the pending process has no user, its `get` checks the code against the process's empty one, counts the attempt and answers `incorrect_code`; everything else is allauth's. No fork, and no change to the pin. A database case compares an unknown, a member's and a suspended address on `GET` and `POST`, through the fourth attempt, with status, body and no mail.
   - **Its home.**
     - **(a) SV5 A2 (recommended).** It serves the identity routes together for the first time and has a full review with sign-in in its scope. Gain: no further session or review for sealed code. Cost: the defect stays on `main` until A2 merges.
     - **(b) A correction in PR65 now.** Gain: `main` never holds A1 without the fix. Cost: a correction session, its delta review and your confirmation, for a defect A1 did not make.
   - **Ask:** (a) or (b); the form; and whether it should also be reported to allauth, which would be an outside act and so Nathan's to allow.
2. **R2, R3 and R5: words for the brief's A2,** if you agree they are A2's. Proposed, for revision 3:
   - **D8,** at its end: "**A2 closes the reset route's leak** (A1's review, R1; DM-108): with a reset pending for an address that has no active account, `GET auth/password/reset` answers as it does for a member's, `incorrect_code`, each wrong code counted and 409 after the third. A case compares an unknown, a member's and a suspended address, on `GET` and `POST`, through the fourth attempt."
   - **D4,** at its end: "**What a caller names itself** (A1's review, R2; DM-108): the mail backend and the cache come from the loader's table only. A test shows that the table gives neither a sample nor one of Django's in-process backends (`locmem`, `dummy`, `console`, `filebased`) outside development and test. The table's test covers `glow_server` too (R3)."
   - **D2,** in "Readiness": "A server started with a feature off says so once at its start, by a fixed line for each (R5)."
   - **Ask:** approve, or your words.
3. **A1 as settled.** D4 with AT3a to AT3d, and D8. The session's judgments for you to see: the completeness check's third group of exceptions, 12 classes that are no stand-in, each with its reason (the review found all twelve true, and one reason, `_Facts`', wrongly worded); each operation's `no_media_ports`; `conf.settings(email_backend=, caches=)`. The stop: A1 stopped once, before any change, because my prompt had wrongly said that four samples already used the shared check (AM15-05).
4. **What I added in the brief's revision 2,** after your read: A1 and A2; `GLOW_PROFILES_MEDIA_PORTS`; the trial's findings; D8's suspended sign-in made exact. **Ask:** confirm.
5. **Governing Markdown in PR65,** as merged text: PF01 1.22 and ADR 0004's entry, applied from your section 10 by script. **Ask:** confirm at this commit.
6. **Records and Notion** since DM-107: AM15-03 to AM15-05; your three Notion points corrected; the SV1 record's note on R1; the carried-items file, "Carried to SV5 A2".
7. **The merge, after your answer:** your words applied; the PR run on the final head, its non-Markdown paths equal to `a376f06`'s; the checklist filled; PR65 marked ready; Codex's last pass; the merge; the receipt. A1's prompts and DM-108 are pruned; DM-107's consultation stays until SV5's last pull request. Then A2's prompt. **Ask:** confirm.
