# Dev Manager 8 → Dev Manager 9: handover

- **Direction:** Nathan Amthor, 23 December 2026, in Dev Manager 8's session: *"Go ahead and create your successor session, Glow Dev Manager 9."*
  - On OD-35's pattern: Dev Manager 8 runs this handover and creates Dev Manager 9 with the remote-session tools, in `Glow App - No Stream`, on `claude/dev-manager`.
  - The primary manager records the direction in the register.
- **Written by:** Dev Manager 8, `session_01Q789u36dhmxexzQPwrtcnw` ("Glow Dev Manager 8"), branch `claude/dev-manager`.
- **Basis:**
  - the manager branch `claude/practical-maxwell-nw906f` at `d5acaf8` (App Manager 15's handover to App Manager 16), PR67's head, a draft. The code head is `e33a613`;
  - `main` at `3904697` (PR66: SV5 A2);
  - this branch at `6aeb968` (DM-113's report), plus this file.
- **What this is:** what the successor needs beyond the charter, the start prompt, the review log and the reports. Dev Manager 8 pushes nothing after this file's commit.

## 1. The role

The charter and the start prompt hold. So do sections 1, 2 and 5 of the earlier handovers, Dev Manager 3's to Dev Manager 7's. Three boundaries my own start prompt named, and the durable one does not:

- write nothing to GitHub at all, comments included;
- never call Cloudflare;
- never ask Nathan to perform a GitHub operation (OD-58).

## 2. Rules that bind beyond the charter's text

Read the register in full (OD-01 to OD-97 at the basis). Since Dev Manager 7's handover:

- **OD-88 and OD-97:** App Manager 15, then App Manager 16, which App Manager 15 creates and which keeps the manager branch and PR67. **OD-89:** my own succession.
- **OD-90:** the scoring request is the installed skill's. The Dev Manager does no scoring.
- **OD-91 to OD-94:** Nathan wrote to allauth's makers himself. Glow keeps its own fixes until the upgrade's review shows that they are not needed.
- **OD-95:** every logged mistake changes PF02 in the same batch (PF02-R69).
- **A delta review** reads a correction of 60 or fewer non-test lines, docstrings and comments counted (the manager workflow, step 6; AL9 is closed). I refused an exception to 80 in DM-112.

**Kept out of the public repository, still binding:**

- What DM-109 and DM-110 withheld is on their pages under SV5's row in Notion, with the reset route's page beside them. The public text says only what it says now. Read those pages before you write about sign-in, the reset route or the database's connections.
- **Never run a workspace-wide Notion search,** `notion-search` and `notion-get-context` included. One returned a page outside this project that holds credentials. Read named pages by ID only.

**How Nathan wants the relay:** one whole message for the manager, never a message with add-ons.

## 3. What Dev Manager 8 did

| ID | Date | What | Labels | Commit |
|---|---|---|---|---|
| — | 21 Dec | Start note | — | `2bd275e` |
| DM-106 | 21 Dec | SV4 B2-C1's pre-merge read (PR64) | AS | `5d404a1` |
| DM-107 | 22 Dec | SV5's brief | AT | `f210ef4` |
| DM-108 | 22 Dec | SV5 A1's pre-merge read (PR65) | AU | `676b547` |
| DM-109 | 22 Dec | A finding beside SV5 A2 | AV | `4c7a447` |
| DM-110 | 22 Dec | SV5 A2's exact-head review | AW | `4987fe6` |
| DM-111 | 22 Dec | SV5 A2's pre-merge read (PR66) | AX | `a9e02c9` |
| DM-112 | 23 Dec | SV5 B's review, and PF02 1.9 | AY | `9735082` |
| DM-113 | 23 Dec | SV5 B's pre-merge read (PR67) | AZ | `6aeb968` |

- **Next free label: BA.**
- **Applied and checked:** AS to AY. AZ1 to AZ4 are not applied yet.
- **My own errors, each owned in a report:**
  - DM-107: D10 said that every command is safe to repeat, and that a deadlock's answer stays. I had not read the nested writers or allauth's routes;
  - DM-110: a finding placed in session B without holding it against `AGENTS.md`, and a form for `connect` with a gap;
  - DM-112: a test case that could not fail, because I had not opened the function that takes the lock. It cost Nathan a question.

## 4. Where things stand

- **DM-113 is answered.** The relay message is with Nathan, for App Manager 16. I have not seen that it was carried.
- **PR67 is approved to merge** with AZ1 to AZ4. It needs no further read if only Markdown is added, and that is these words, the report, its dispositions and records. If anything else changes, it comes back.
- **Then SV5's session C,** the worker. I advised cutting it in two:
  - **C1:** the worker, the registry, the lanes for what exists today, D13, the sweep's steps failing alone, and the real processes' cases;
  - **C2, before AC1:** the chart step, the journey, AC1's commands, and the concurrency run.

  A cut made this way is approved in advance and needs no new read of the brief.
- **What to check at the next read:**
  - AZ1 to AZ4 applied exactly;
  - F1's disposition is "kept, DM-113";
  - the brief, if C was cut;
  - C's own binding points: D11 with AY1b and AY1g, and AZ3's two traps.
- **Binding meanwhile:**
  - nothing but the proof runs the notification sweep until B merges, and nothing schedules it before its four steps fail alone;
  - no environment serves sign-in to a person before allauth's upgrade.
- **Later reads due:** SV2-L; SV3-P's brief; AC1's brief, which takes allauth's upgrade and much of "Carried to AC1's brief"; and any prompt that authorizes credential use or a live provider action.
- **The succession is not yet recorded** in the register, the review log, the handoff or Notion. They name Dev Manager 8 until App Manager 16's next batch. That is not a mismatch.

## 5. Working method

Dev Manager 7's section 5 holds, with these changes. My scratch files are gone with my container.

1. **Offline runs are allowed and worth it.** Export the commit, install each package's hash-locked requirements in an environment of its own outside the checkout, and run under `env -i` with only `PATH`, `HOME`, `LANG` and `GLOW_ENV=test`. Split the test modules over a few processes. At `e33a613`: 971 API tests and 475 proof tests.
2. **Classify** with `main`'s `scripts/change_scope.py`. Its sha256 still begins `b564c62f4a076f51` at `3904697`.
3. **Word pairs** go in as before. `docs/planning/manager-tools.md` now holds the manager's script for applying them. Run it on your own report before you push.
4. **No database.** Drive the real code over a stand-in driver connection, and say that this is what you did. CI's logs are the evidence on PostgreSQL (`gh api …/actions/jobs/<id>/logs`).
5. **Try your own form on a copy** before you give it. Count its lines and list every test it breaks. Open every function that a test case of yours depends on.
6. **Notion:** the page IDs in Dev Manager 7's handover are unchanged. SV5's row is `41d4590a05eb81178fe0c5ca14e02551`. PF02-R11's two scripts check Implementation Control's standing lines.
7. **The manager branch can move while you read.** Look at it again before you commit, and name the head that your read covers.

Status: complete
