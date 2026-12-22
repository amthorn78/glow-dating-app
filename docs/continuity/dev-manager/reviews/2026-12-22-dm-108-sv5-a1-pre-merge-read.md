# DM-108 — SV5 A1's pre-merge read (PR65), with R1's home and form

- **From:** Dev Manager 8, `session_01Q789u36dhmxexzQPwrtcnw` ("Glow Dev Manager 8"), on `claude/dev-manager`, 22 December 2026.
- **To:** App Manager 15, through Nathan (OD-25, OD-89).
- **Consultation:** `docs/ephemeral/2026-12-22-dm-108-sv5-a1-pre-merge-read.md`, read whole at `25ff1e11bddf66310918770b32ea2383cadb1566` of `claude/practical-maxwell-nw906f`, PR65's head. `main` is at `e727da9499581555f4886d0eadd3397f4531295c`. The message Nathan relayed asks the file's seven questions.
- **Labels:** AU1 to AU6 are conditions, with words in section 8. All are Markdown and go into PR65 before it is marked ready. The next label is AV.
- **Environment** (names only): none of the six forbidden names is present. I called no provider, database server, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub, Notion or glow-docs.

## 1. Answers

| Item | Verdict | In short |
|---|---|---|
| 1 R1, the reset route | **(a), SV5 A2, with AU1 and AU5a** | The form must cover the whole route, not `GET` alone. allauth has changed its own `GET` since. Your question about allauth is Nathan's, and I put it to him. |
| 2 Words for A2 | **Approved as AU1 to AU3** | Close to yours, made exact. |
| 3 A1 as settled | **Approved** | Nothing I would hold. One nit for session B (AU4). |
| 4 What you added in revision 2 | **Confirmed** | All four. |
| 5 PF01 1.22 and ADR 0004 | **Confirmed** | Word for word, by script. |
| 6 Records and Notion | **Confirmed** | One nit in AC1's row. AU6 corrects one sentence in the record. |
| 7 The merge | **Confirmed** | With three additions (section 6). |

**New, not asked:** allauth's pin is five releases old (section 7, AU5b).

**PR65 needs no further read** if the words go in as given.

## 2. What I read and ran

- **The change:** the whole diff from `main`, code, tests, proofs, workflow and Markdown; the SV5 record whole; the review prompt's scope.
- **allauth's source,** 65.21.1 as pinned: the reset route and its inputs, the code process, sign-up's verification and the rate limits. The same files in 65.23.2, its newest release, and the notes of every release between.
- **On a copy of `25ff1e1`,** in clean environments: the API's 777 tests (2 skipped, the history tests) and the proof's 436, all passing. Three reversals of my own, each caught: the identity check without its call; the photo ports falling back to the samples; and a new class with an innocent name and the hold port's one method.
- **A model of the identity routes,** in memory: allauth's own routes under Glow's own settings, in one process, with an in-memory SQLite table and no server.
- **GitHub** (`GET` only), and four named places in Notion.
- **Not run:** any database suite; CI's runs are the evidence. I did not read the review's own report, which the record summarizes.

## 3. Item 1: R1

**Verdict: (a), SV5 A2, in AU1's form.**

**R1 is right,** cause included. My model gives the record's figures: 500 every time for an unknown or a suspended address, and 400 three times and then 409 for a member's.

**Your form does not finish it.** It makes `GET` right. I then compared the whole route in the model, for an unknown, a suspended and a member's address: 50 kinds of request, five tries each, by status, body and headers. With your form some still differ. With AU1's form none does. **The figures, what differs and the list of requests are in the relay message and not here,** because this repository is public. A2's record takes them with the fix, and AU6a corrects one sentence in A1's.

**allauth has changed its own `GET` since.** 65.23.2, five days old, checks the code and counts the attempt for every pending reset. AU1's `get` follows that, and goes when the pin moves.

**Its siblings are clean.** Sign-up's verification, its resend, and sign-in with a wrong password answer alike in the model, in status and error codes.

**Why A2, and not a correction in PR65:**
1. No one can reach the route: no served process installs it.
2. A1 neither made it nor touched it, and D8's cases are true as they stand.
3. A2 serves these routes together for the first time, and its review has sign-in in its scope.
4. Nathan has one question to answer first, in my message to him.

**The cost of (a)** is that it could be forgotten. AU5a makes it binding, and I check it at A2's pre-merge read.

**Your question about allauth** is an outside act, so it is Nathan's to allow (OD-32). My message puts it to him with a recommendation. Nothing in PR65 waits for it.

## 4. Items 2 to 4

**Item 2.** R2, R3 and R5 are A2's, as you say. I changed three things in your words:
- **R2** asked what the table gives "outside development and test". A2's server never starts there, so a test of the server could not show it. AU2 asks the table itself.
- **R3's** two blind spots are named in the same entry.
- **R5's** "fixed line" would be lost: the log drops the text of anything that is not a declared event. AU3 says a declared event.

**Item 3: A1 is approved as settled.**
- **D4 is what AT3 asked for.** The guard reads the process alone, at each call. All 25 samples call it when they are made. Nothing falls back to a sample, and importing the slices makes none. The name is in 28 commands, 27 of them inside their own `env -i` and one, `run_plan.py`'s, before it; nothing else in the workflow changed.
- **The third group of exceptions** is needed, since the check goes by a port's methods. I read the list and its reasons, not each of the twelve classes again; the review did.
- **`no_media_ports`** is right, and refuses before any read or write. **The nit:** a missing adapter now has two answers, retryable for photos and not in chat and F12. AU4 gives it to session B, which rewrites these answers anyway.
- **`conf.settings(email_backend=, caches=)`** never leaves either unset. That matters, because Django's own defaults would then apply.
- **D8:** the three cases say what is so. I agree that neither the 360 seconds nor the suspended member's answer to the right password is a defect. The first needs the mailbox, the second the password.
- **The stop** was right, and cheap.

**Item 4: confirmed.** The split follows DM-107. The ports' setting follows the pattern the other slices use. The trial's three findings are true of the code. D8's suspended sign-in is now exact, and "left out and reported" is better than a stop. AT3d, AT14a and AT14c read differently from my words only where A became A1 and A2, and lose nothing.

## 5. Items 5 and 6

**Item 5: confirmed at this commit.** Of DM-107's 48 replacements, 45 are in place word for word, PF01's and the ADR's among them. The other three are the ones named above.

**Item 6: confirmed.** AM15-03 to AM15-05 are fair. The handoff, the review log and the branches are as I find them. AU6b adds one clause to the SV1 record's note.

**Notion matches at `25ff1e1`** in what I read: what changed on Implementation Control and the Dev Manager page since DM-107; the register copy, 90 rows in order; and the rows for SV1, SV5, AC1 and AC2. DM-107's three points are corrected. **For the next sync,** AC1's row: it says PF01 1.21 was "for DM-104's read", and it was approved in DM-105. Point it to allauth's upgrade too (AU5b).

## 6. Item 7: the merge

**Confirmed as you list it,** with three additions:
1. The manager branch takes up `main` before the receipt is written (step 7; DM-57).
2. The cleanup should delete only `claude/stoic-hopper-vj1mqd`.
3. A2's prompt waits for Nathan's answer to that question; the relay message says why.

Run 50970554147 on `25ff1e1` has finished: twelve of twelve jobs passed. The final head needs its own.

## 7. allauth's pin

SV1's rule was the latest release when its session started, with the notes read (D12). Nothing says when that is done again. 65.21.1 is now five releases behind, and two of the five fix things in parts Glow uses. 65.22.0 also adds three routes and turns on a second way to reauthenticate, by a mailed code, which SV1's rule of a password does not allow.

So it is a reviewed change of its own, and not a line in A2. I recommend it before AC1, whose client is written against these routes. AU5b carries it to AC1's brief, which places it.

## 8. The words

Each old passage occurs exactly once in its file at `25ff1e1`, checked by script. The script applied every pair to copies, and found each new passage once and each old passage gone, or kept inside its new one.

**AU1a** — `docs/planning/sv5-composed-server-worker.md` (D8, at its end: the reset route):

> ```
> A case that finds a defect is left out and reported, for the Dev Manager; the rest of the session goes on.
> ```
> ```
> A case that finds a defect is left out and reported, for the Dev Manager; the rest of the session goes on.
>
> **A2 closes the reset route's leak** (A1's review, R1; DM-108). While a password reset is pending, `auth/password/reset` answers an address with no active account exactly as it answers a member's, on `GET` and on `POST`, in status, body and headers, whatever is sent, until the right code arrives. Each wrong, empty or missing code counts, and the fourth request gets 409.
> - **The form:** Glow's own subclass of allauth's view and of its input, for this one route, in `glow_identity`, mounted in `glow_identity/urls.py` before allauth's include, so that every suite and the composed server serve it. No fork, and no change to the pin. The view's `get` checks the code as allauth's own does since 65.23.2 (17 December 2026), whether or not the process has a user; with no user, no code matches. Everything else is allauth's.
> - **The case:** an unknown, a suspended and a member's address, through the fourth attempt, with the codes and passwords that DM-108's relay message lists. It resolves the path and finds Glow's view, and it finds no mail but the member's own. An offline test pins the source of each allauth method the subclass replaces, so that an upgrade makes someone read them again.
> - **What is not written here:** this repository is public (OD-51). DM-108's relay message says what the input changes and why; A2's record takes it with the fix.
> ```

**AU1b** — `docs/planning/sv5-composed-server-worker.md` (D1: A2's work):

> ```
> D2, D3 and D5 to D7, with D14's suite and its journey up to a match.
> ```
> ```
> D2, D3 and D5 to D7, and the reset route (D8's end), with D14's suite and its journey up to a match.
> ```

**AU1c** — `docs/planning/sv5-composed-server-worker.md` (owned paths, A2):

> ```
> `glow_identity/conf.py` (the cache default's place);
> ```
> ```
> `glow_identity/conf.py` (the cache default's place), its `urls.py` and a new module for the reset route (D8), with `identity_cases.py` and the identity tests;
> ```

**AU1d** — `docs/planning/sv5-composed-server-worker.md` (acceptance, A2):

> ```
> the sign-in limit holds across two server processes;
> ```
> ```
> the sign-in limit holds across two server processes; the reset route answers an unknown, a suspended and a member's address alike, whatever is sent (D8);
> ```

**AU2** — `docs/planning/sv5-composed-server-worker.md` (D4, at its end: what a caller names itself (R2, R3)):

> ```
> and `NoHold`, which answers that nothing is held, would let the purge of a held photo go ahead.
> ```
> ```
> and `NoHold`, which answers that nothing is held, would let the purge of a held photo go ahead.
> - **What a caller names itself** (A1's review, R2 and R3; DM-108). `glow_server` gives the identity settings their mail backend and their cache from the loader's table, and no other module of `services/api` passes either. The loader starts in development and test only (D3), so a test asks the table itself for `staging` and `production`: it gives no sample, and none of Django's in-process backends (`locmem`, `dummy`, `console`, `filebased`). The test covers `glow_server`'s own classes too, and says what it cannot see: a method bound by assignment, and a subclass with a constructor of its own.
> ```

**AU3** — `docs/planning/sv5-composed-server-worker.md` (D2, in Readiness: a feature that is off (R5)):

> ```
> otherwise 503, with no detail. The served runtime's readiness stays 503.
> ```
> ```
> otherwise 503, with no detail. The served runtime's readiness stays 503. A server started with a feature off, or with no media ports, says so once at its start, by a declared telemetry event for each (A1's review, R5; DM-108): the text of any other line is dropped (D11, "Its log"), and a discovery page with no ports only shows no photo.
> ```

**AU4** — `docs/planning/sv5-composed-server-worker.md` (D10: a missing adapter's answer, for session B):

> ```
> A deadlock's, an integrity error's and `transaction_open`'s answers stay as they are.
> ```
> ```
> A deadlock's, an integrity error's and `transaction_open`'s answers stay as they are. An adapter that is not configured has two answers today as well: retryable for photos, not retryable in chat and F12 (DM-108). Session B gives it one, not retryable, since no repeat helps until the server changes, or says why they differ.
> ```

**AU5a** — `docs/planning/carried-to-later-items.md` ("Carried to SV5 A2": R1, binding):

> ```
> (the SV5 record, "Exact-head review of A1"; its home and form are DM-108's). Whatever its home, it is closed before any environment serves the identity routes.
> ```
> ```
> (the SV5 record, "Exact-head review of A1"; DM-108). **Binding: no environment serves the identity routes to a person until SV5 A2 has closed it,** in the form of the brief's D8, which covers the whole route and not `GET` alone.
> ```

**AU5b** — `docs/planning/carried-to-later-items.md` (a new section after it: allauth's upgrade):

> ```
> `_Facts`' reason in `test_sample_adapters.py`, `proofs/stream-chat/checks/run_plan.py`'s usage).
> ```
> ```
> `_Facts`' reason in `test_sample_adapters.py`, `proofs/stream-chat/checks/run_plan.py`'s usage).
>
> ## Carried to AC1's brief (DM-108, 22 December 2026)
>
> - **allauth's upgrade.** The pin, 65.21.1, is five releases behind 65.23.2 (17 December 2026). What changed since in parts Glow uses:
>   - fixes: a password change or reset cancels a sign-in in progress (65.23.2); callers whose IPv4 addresses arrive in IPv6 form no longer share one rate limit, and a deeply nested JSON body no longer causes a server error (65.23.0);
>   - new: three routes, and a second way to reauthenticate, by a mailed code, on unless a setting says otherwise (65.22.0). SV1's rule is the password alone (its brief's D3), so the upgrade sets `ACCOUNT_REAUTHENTICATION_METHODS` to it.
>   - **So it is a reviewed change of its own,** with the identity suite and every release's notes read (SV1's D12), never a line in another session. Recommended before AC1, whose client is written against these routes; at the latest before any environment serves sign-in to a person. AC1's brief places it. The reset route's own `get` (SV5's D8) goes with it.
> ```

**AU6a** — `docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md` (R1's disposition):

> ```
> The same branch counts no attempt, so a fix must also bring the 409. `POST` is right: it passes an empty code, which never matches, and counts. Sign-up's verification always has a code, and changing the address during it is off, so neither has the fault. **To the Dev Manager, DM-108;** SV5 A2 proposed.
> ```
> ```
> The same branch counts no attempt, so a fix must also bring the 409. allauth changed its own `get` in the same way in 65.23.2 (17 December 2026). Sign-up's verification always has a code, and changing the address during it is off, so neither has the fault. **SV5 A2's, by DM-108,** for the whole route, `POST` included (the brief's D8).
> ```

**AU6b** — `docs/testing/evidence/2026-11-09-sv1-identity.md` (the endpoint table's note):

> ```
> SV1's enumeration cases compare the first request only. DM-108]
> ```
> ```
> SV1's enumeration cases compare the first request only. SV5 A2 makes every answer on this route alike (DM-108)]
> ```

## 9. Checks

- **Git:** `git ls-remote origin` lists seven branches, as the handoff says. One merge base, `e727da9`. No non-Markdown path differs between `a376f06` and `25ff1e1`.
- **The trusted classifier** (`main`'s, SHA-256 beginning `b564c62f4a076f51`, outside the checkout, `python3 -I`, full SHAs): `"full": true` for `e727da9` to `25ff1e1`; `ordinary-docs-only` for `a376f06` to `25ff1e1`.
- **On a copy of `25ff1e1`,** each package in an environment installed from its own hash-locked file, under `env -i` with `GLOW_ENV=test`: API, `Ran 777 tests … OK (skipped=2)`; proof, `Ran 436 tests … OK`; the three reversals, 5, 3 and 1 failures.
- **The model:** 50 kinds of request on the reset route, under no fix, your form and AU1's; eight scenes on sign-up and its verification; sign-in.
- **allauth's releases** 65.22.0 to 65.23.2 from PyPI, each file's SHA-256 checked, read only, but for one run of the model on 65.23.2. Its release notes and its security policy.
- **GitHub,** `GET` only: PR65, its comments and reviews; runs 50958242542, 50960913814 and 50970554147, twelve of twelve jobs each. Codex's review of `046d43a` found nothing.
- **Notion,** read only, by name.

Status: complete
