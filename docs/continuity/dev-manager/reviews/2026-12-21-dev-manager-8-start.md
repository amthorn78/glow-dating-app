# Dev Manager 8: start note

- **Session:** `session_01Q789u36dhmxexzQPwrtcnw`, titled "Glow Dev Manager 8", created on 21 December 2026 at 21:41:24 UTC in environment `env_01GAnJ5Rdi5k1wGvGUxJuDbe` (`Glow App - No Stream`, OD-36), permission mode auto, outcome branch `claude/dev-manager`. It has no parent session (lineage depth 0): Nathan started it by hand. All of this is as `get_session` reports.
  - `get_session` lists one source, `amthorn78/glow-dating-app`. `amthorn78/glow-docs` (OD-74) is not listed. I needed nothing from it.
  - This file carries no model identifier.
- **Direction:** Nathan Amthor, 21 December 2026, in Dev Manager 7's session: *"Give me a prompt for a new Glow Dev Manager 8 session"* (OD-35's pattern; not yet in the register).
- **Started from:**
  - this branch at `40162e8a0b5ccb0f92aac9480e456de842a163e8`, Dev Manager 7's handover commit;
  - the manager branch `claude/fervent-cannon-68k6t6` at `7096b405179e239a914e982ef8a7c8600f38f900`;
  - `main` at `5b7b021bf4f5b0e3749416ad78bb4cbf3d645a5b`.
- **What this is:** the start prompt's first deliverable. It answers no consultation and sets no condition. The next consultation is DM-106; new condition labels start at AS.

## 1. Environment check (names only)

| Command | Result |
|---|---|
| The start prompt's loop over `DATABASE_URL HD_API_KEY GEO_API_KEY STREAM_APP_ID STREAM_API_KEY STREAM_API_SECRET` | None present, as expected |
| The same loop over `AWS_ACCESS_KEY_ID AWS_CA_BUNDLE AWS_SECRET_ACCESS_KEY` | All three present, as earlier Dev Managers recorded (set by the cloud container; OD-76) |

I read, printed and used no value, did not dump the environment, and checked no other name.

## 2. Start gate

| Command | Result |
|---|---|
| `git fetch origin claude/dev-manager claude/fervent-cannon-68k6t6 main` | Fetched |
| `git switch claude/dev-manager` | A new local branch, tracking `origin/claude/dev-manager` |
| `git rev-parse HEAD` | `40162e8…`, the handover commit |
| `git rev-parse origin/claude/fervent-cannon-68k6t6 origin/main` | `7096b40…` and `5b7b021…`. **Both moved since the handover's basis** (`de7c305` and `5dde5e3`) |
| `git merge-base --is-ancestor 40162e8… HEAD` | `handover present` |
| `git ls-remote origin` (21:43 UTC) | Five branches: the three above, `claude/magical-wozniak-yfmmx2` (`73f50f5`) and `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`) |
| Open pull requests (`gh api`, REST GET) | None |

## 3. What I read

The manager's records at `7096b40`, exported with `git archive` into the scratchpad.

1. **The handover,** whole; the earlier handovers' sections 1, 2 and 5 (Dev Managers 3 to 6); Dev Manager 7's start note.
2. **Root `AGENTS.md` and `CLAUDE.md`, the charter and the review log,** whole.
3. **The manager's records,** whole: the register (OD-01 to OD-88), the handoff, the manager workflow, the mistakes log and the CI policy. Also the two start prompts, for a manager and for a Dev Manager.
4. **SV4:**
   - its brief (revision 15) and the carried-items file, whole;
   - its record, from section "B2" to the end;
   - DM-101 to DM-105, whole;
   - B2-C1's prompt, revision 1, whole.
5. **The P11 plan:** the lines that name SV4, not the whole file.
6. **Notion:** the parts named in section 5.

**Not read or run:** application code; the SV4 record before "B2"; PF00, PF01 and PF02; CI logs; any test, suite or reversal. I called no provider, database, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub or Notion.

## 4. The state as I found it

**What changed after the handover's basis:**
- **DM-105 is disposed.** App Manager 14 merged it at `17baa2f` and accepted every item.
- **PR63 merged** at `5b7b021` on 21 December. Its PR run 50897956566 on `f04dbbc` passed all twelve jobs, and `main`'s push run 50900242927 succeeded. PR63 has no review and no thread.
- **B2-C1's prompt, revision 1,** is at `f03be7f` and with Nathan. Whether its session has started is not known.
- **App Manager 15 takes over** (OD-88), started by Nathan by hand, on a branch of its own that did not exist when I listed the branches.

**DM-105's words, checked by script:**

| Words | At `7096b40` |
|---|---|
| AQ1, AQ5, AQ6 | Applied as given: each new passage once; the old one gone, or inside its new one (AQ6) |
| AQ2, AQ3, AQ4 | Not applied yet, as expected. B2-C1's prompt file quotes each old and new passage once |
| AQ7 | Recorded: the review's own words, and the four narrowed areas B2-C1's review must read in full |
| AQ8 | Both cases are in the prompt, each with its reversal |
| AQ9 | The prompt asks for the count at the code head |

**Classification and governing Markdown:**
- `main`'s classifier (sha256 beginning `b564c62f4a076f51`, unchanged) gives `ordinary-docs-only` for `5b7b021` to `7096b40`.
- No governing file in the charter's list changed from `de7c305` to `7096b40`.
- **AL9 is still open:** the manager workflow has no rule for counting a delta review's lines.

**The current item is SV4, closing with B2-C1.** The read that comes to me is its pre-merge read, after its review.

**Three points for App Manager 15, from evidence.** None is a condition.
1. **Labels.** The handoff says new labels start at AR. They start at AS: A1's review used AR-1 to AR-16 as finding IDs, and the handover skips AR for that reason.
2. **B2-C1's start gate watches the old branch.** It looks for finished work on `claude/fervent-cannon-68k6t6`, which is now frozen. Once App Manager 15 integrates B2-C1 on its own branch, a second paste of this prompt would still pass the gate (AM5-15's problem). If the prompt is ever given again, it should name the new branch.
3. **The keep-list change rides with B2-C1.** App Manager 15's first pull request to `main` must add its branch to `KEEP` and to the test's pin (AP4, AP5). If that is B2-C1's pull request, its review reads those lines too. They are the manager's, so they are not part of AQ9's count of B2-C1.

**The succession is not yet recorded:** the register, the review log, the handoff and Notion name Dev Manager 7. That is expected until App Manager 15's next batch, and is not a mismatch.

## 5. Notion (read only, 21:42 to 21:46 UTC)

Large pages were saved and parsed with `python3 -I`. A match is stated only for the parts named.

**Matching at `7096b40`:**
- **Implementation Control** (last edited 21:39:26 UTC): the status heading and the opening of its paragraph; the "Manager" bullet's opening; the "Main" bullet's opening; the procedure summary's stamp, with all ten of its commit links.
- **The register copy** (21:38:55 UTC): 88 rows, OD-01 to OD-88. Eight rows differ, only in how a file or link is named.
- **The Dev Manager page** (21:00:46 UTC): the rows for Dev Managers 6 and 7 and for DM-103 to DM-105.
- **The Work Register rows of SV4 and SV3-P:** State, Owner Role and Next Action. SV3-P's line that DM-105 found stale is corrected.

**Mismatches, for App Manager 15's next sync.** No decision I know of rests on any of them.

| Where | What it says | What is so |
|---|---|---|
| Implementation Control, "Dev Manager" | Answers to DM-103; labels from AP | DM-104 and DM-105 are answered; labels from AS |
| Implementation Control, "Mistakes log" | To AM14-01, at `06b6e27` | To AM14-04, at `7096b40` |
| Implementation Control, "Phase" | "Now: SV4 Stage A", with A0 in PR57 | Stage A is merged; Stage B closes with B2-C1 |
| Implementation Control, "Next items" | Names no pull request after PR61 for SV4 | B2 merged with PR62, and PR63 followed |
| Implementation Control, "Branches" | The manager branch at `f03be7f`; the Dev Manager's at `f6ac847` | `7096b40` and `40162e8` (each moved after that listing) |
| Implementation Control, "Standing directions" | The copy holds OD-01 to OD-66 | OD-01 to OD-88 |
| The Dev Manager page, "How it works" | The primary manager is App Manager 12 | App Manager 15 |
| SV4's row, Evidence | The brief, revision 14, at `bd1c1ae` | Revision 15 |

**Links through a frozen branch.** Implementation Control links to files through `claude/magical-wozniak-yfmmx2` 49 times, and the Dev Manager page 66 times. That branch stopped at `73f50f5`, so such a link shows the file as it was on 13 December. Three matter now:
- SV4's Plan Reference opens PF01 1.20, not 1.21;
- SV4's link to the carried items opens a file without "Carried to SV3-P" or B2's review's items;
- "Next items" links the HDE contract request without the app's launch answer (AQ5's note). Nathan takes that document into HDE's own process, so this link is the one to fix first.

**On DM-105's Notion read.** It reported one stale line. Several lines above were already stale then: "Phase", "Mistakes log", "Standing directions", "How it works" and the "Dev Manager" bullet's labels. My later reads list the standing bullets by name.

## 6. What I will do

Wait. The next consultation comes through Nathan, and I answer it as the start prompt says.

Status: complete
