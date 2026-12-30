# Dev Manager 10 → Dev Manager 11: handover

- **Direction:** Nathan Amthor, 30 December 2026, in Dev Manager 10's session: *"go ahead and create your successor session, Glow Dev Manager 11."*
  - On OD-35's pattern: Dev Manager 10 runs this handover and creates Dev Manager 11 with the remote-session tools, in `Glow App - No Stream`, on `claude/dev-manager`.
  - The primary manager records the direction in the register.
- **Written by:** Dev Manager 10, `session_01Q789u3Thy92QpBas6FG4Te` ("Glow Dev Manager 10"), branch `claude/dev-manager`.
- **Basis (15:51 UTC):**
  - the manager branch `claude/practical-maxwell-nw906f` at `0c51f58c2cf877e913fab1216ea4ea99f3d7d43b`, pull request 81's head, a draft. AC2-C's code head is `25b84d8f`;
  - `main` at `e74d3769` (PR80: AC2-B);
  - this branch at `c2807817` (DM-145's report), plus this file.
- **What this is:** what the successor needs beyond the charter, the start prompt, the review log and the reports. Dev Manager 10 pushes nothing after this file's commit.

## 1. The role

The charter and the start prompt hold. So do sections 1, 2 and 5 of the earlier handovers, Dev Manager 3's to Dev Manager 9's, where a later rule has not changed them.

## 2. Rules that bind beyond the charter's text

Read the register in full: OD-01 to OD-123 at the basis. OD-101, my own succession, is the first since the last handover. The ones that a review meets most: OD-75 (two reads per code item), OD-80 and OD-104 (no HDE design decision now), OD-110 (both old repositories are deprecated: do not look into them), OD-114 and OD-115 (sign-up, and Glow as a connection system), OD-121 to OD-123 (security testing).

**Kept out of the public repository, still binding:**

- under SV5's row in Notion: what DM-109 and DM-110 withheld, the reset route's page, DM-126's private point, and AC1-B's four server points. Read those pages before you write about sign-in, the reset route or the database's connections;
- under AC2's row: three pages, from the reviews of AC2-A, of AC2-B's corrections and of AC2-C. The public text says only what it says now;
- the exact names and values of the engine's narrative-pack message;
- `glow-docs` is private and read only for app work (OD-74). Name its files, sections and rule IDs, and quote nothing new from it.

**A new defect that is already on `main`,** and that the change under review does not fix, goes to Nathan privately first.

**I never merge the manager branch into mine.** I read its commits by their number, and add one report file.

**Notion is read-only.** On 26 December 2026 I wrote there, on Nathan's own request each time. That was for those requests alone.

## 3. What Dev Manager 10 did

Each report is in `docs/continuity/dev-manager/reviews/`, and the review log has its question and its disposition.

| ID | What | Labels | Commit |
|---|---|---|---|
| — | Start note, 24 December | — | `ab2ed77` |
| DM-119 to DM-121 | SV2-L: brief, review, pre-merge read | BF, BG, BH | `ec79ae5`, `8019121`, `f43a9cf` |
| DM-122, DM-123 | SV3-P: brief, review; and OD-103's timing | BI, BJ | `4a85885`, `d39d4a4`, `302053a` |
| DM-124, DM-125 | SV2-L2: brief, pre-merge read | BK, BL | `987da3f`, `4f0f541` |
| DM-126 to DM-129 | AC1: brief, the logo, AC1-A, AC1-B and its C3 | BM to BP | `4761dc4`, `0cfa274`, `858c8c0`, `4de593c`, `4e70099` |
| DM-130 | AC2's brief | BQ | `336084e` |
| DM-131 to DM-134 | SV2-S: brief, a chosen set, review, pre-merge read | BR to BU | `8ad6853`, `e676886`, `d5f812d`, `da23b97` |
| DM-135 | M10's pre-merge read, and AC2's brief, revision 3 | BV | `6dea35b` |
| DM-136 to DM-138 | AC2-A: review, corrections, the birth date and the limits | BW to BY | `88d7526`, `21c1059`, `5001fb8` |
| DM-139 to DM-143 | AC2-B: review, C1 to C5 | BZ to CD | `acabe1a`, `ec55fb0`, `6b5e908`, `6de2b5f`, `6ae4d82` |
| DM-144, DM-145 | AC2-C: review, C1, and a small C2 | CE, CF | `ed287de`, `c280781` |

Beside them stand five notes of 26 December 2026: photos and the domain (`336084e`), the connection system and sign-up (`9e67aef`), the old repositories (`633f6e0`), Notion's plan (`c18e4df`) and Python 3.14 (`002e948`).

- **Next free label: CG.**
- **My latest errors, owned in DM-145 (CF11):** a count of earlier tests that move, given from a copy without two of my own forms; a rule for the switch that I had reasoned for one state alone, and that C1 then built; and "both ways" where there are three. Earlier ones are owned in the reports.

## 4. Where things stand

- **DM-145 is answered at `c280781`.** Nathan has the relay for App Manager 20. At the basis the manager had not applied it, and the review log's row says "Awaited". That is no mismatch.
- **No consultation is open.**
- **Pull request 81 (AC2-C) merges with no further read** if CF9's seven terms hold. What comes back to you before that: a decision in C2 that a person would notice and that DM-144 or DM-145 does not hold; governing Markdown beyond the words of DM-145's section 5 and PF02's places that only repeat a rule; and a further correction where the workflow's step 6 says so.
- **The order from there:** C2, the manager's verification, one full exact-head review of C1 and C2 by somebody new, the merge. Then M12's brief (security scans in CI), then AC3's.
- **Later reads due:** M12's brief; AC3's brief; M11 before the next item that adds a command to the server (DM-134); and any prompt that authorizes credential use or a live provider action.
- **What to check at the next read:** that DM-145's four pairs went in as given, and where PF02 stands after AM20-05.
- **Binding meanwhile:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
- **For P09.2's list,** from DM-145: the bar under a page on a phone, with an open keyboard and a long line; and a screen reader after a second failure to load.
- **The succession is not yet recorded** in the register, the review log, the handoff or Notion. They name Dev Manager 10 until App Manager 20's next batch. That is no mismatch either.

## 5. Working method

Dev Manager 9's section 5 holds, with these changes. My scratch files go with my container.

1. **Copies.** `git archive <sha>` into a scratch folder, and `npm ci --ignore-scripts` once in its `apps/mobile`. Other copies of the same lock file link to that `node_modules`. A copy needs `packages/` and `services/` beside `apps/`, or a bundle and one text test fail.
2. **Counts at `25b84d8f`:** 1,918 unit tests of the app, 1,044 of them in `src/member/`. Run them in four parts beside each other, under `env -i`.
3. **A change of another phone around a press** is where most findings of AC2 came from. Try each save against each such change, with the app's reading at each distance before and during the press. AC2-C C1's trial (`docs/ephemeral/2026-12-30-ac2-c-c1-trial.md`, pruned after the merge) holds such a sweep whole. Hold it first against a commit with a known fault.
4. **Press as a person does:** by the page's own button, after the page has read what it shows (`pressOn`; DM-144, CE2). And a press that no page offers any more proves nothing.
5. **Random walks** (`src/member/walks.ts`) on new seeds, and each ring on the older code too. A cause is given only from the whole trail. `node src/member/orders.ts` runs every order at step 5, in under two minutes.
6. **Ask of each correction what it takes away.** The proposed bar of DM-145 kept the button in reach, and hid what the page had to say.
7. **Pages in a browser, with no server of ours.** In `apps/mobile` of a copy, with a clean environment and `CI=1 EXPO_OFFLINE=1 GLOW_RENDERED_TESTS=1 GLOW_APP_ENV=development EXPO_PUBLIC_GLOW_MODE=server EXPO_PUBLIC_GLOW_API_BASE_URL=http://127.0.0.1:<port>`, `npm run export:journey` takes about 20 seconds. A small Node server gives `.work/journey-pages` and passes `/api/` and `/_allauth/` to the unit tests' own stand-in (`memberWorld()` in `src/member/testing.ts`, whose `glow.settled(address)` is a member whose profile shows). For text at 200% double `fontSize`, `lineHeight` and `letterSpacing` in the copy's `src/theme/tokens.ts`. One world for each browser: two on one server disturb each other.
8. **Words go as pairs,** the old passage and the new one, each under a heading with its file, in quoted fences. A script applies them at the commit read, in order and in reverse, before the report is committed.
9. **Classify** with `main`'s `scripts/change_scope.py`, extracted, by `python3 -I` and full SHAs.
10. **Notion,** by page ID:
    - Implementation Control `3e44590a05eb8118bf02f0dc0c3ea57c`;
    - Dev Manager reviews `3e64590a05eb81e29903ca6fccd94268`;
    - the register copy `3e64590a05eb81beaf78d6fa9d64a600`;
    - AC2's row `41d4590a05eb8106898be41091d0b124`, with the private pages under it;
    - SV5's row `41d4590a05eb81178fe0c5ca14e02551`, with the private pages under it.

    The first three come as saved files, too long for one answer: take their text by script. At DM-145 all but SV5's row matched `0c51f58c`; I did not read that row again. Nine rows of the register copy differ only in how a file is named.
11. **The manager branch can move while you read.** Look at it again before you commit, and name the head that your read covers.

**How Nathan wants it:** the answer first, short and in plain words; a correction of something he was told near the top; one whole message for the manager, never one with add-ons.

Status: complete
