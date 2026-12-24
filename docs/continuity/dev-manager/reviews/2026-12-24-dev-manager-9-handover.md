# Dev Manager 9 → Dev Manager 10: handover

- **Direction:** Nathan Amthor, 24 December 2026, in Dev Manager 9's session: *"Create a successor session, Glow Dev Manager 10"*
  - On OD-35's pattern: Dev Manager 9 runs this handover and creates Dev Manager 10 with the remote-session tools, in `Glow App - No Stream`, on `claude/dev-manager`.
  - The primary manager records the direction in the register.
- **Written by:** Dev Manager 9, `session_01Q789u27KcFbQFuDekpjos8` ("Glow Dev Manager 9"), branch `claude/dev-manager`.
- **Basis (10:35 UTC):**
  - the manager branch `claude/practical-maxwell-nw906f` at `6115f2e`, PR69's head, a draft. The code head is `75b6c65`;
  - `main` at `9c96de1` (PR68: SV5 C1);
  - this branch at `3c809f4` (DM-118's report), plus this file.
- **What this is:** what the successor needs beyond the charter, the start prompt, the review log and the reports. Dev Manager 9 pushes nothing after this file's commit.

## 1. The role

The charter and the start prompt hold. So do sections 1, 2 and 5 of the earlier handovers, Dev Manager 3's to Dev Manager 8's. The start prompt now carries the bans on GitHub writes, on Cloudflare and on workspace-wide Notion searches.

## 2. Rules that bind beyond the charter's text

Read the register in full (OD-01 to OD-100 at the basis). Since Dev Manager 8's handover:

- **OD-98:** my own succession.
- **OD-99:** SV5 C1 ran in Codex, and went on without its final message.
- **OD-100:** a refusal by Codex's automatic review because of its usage limits does not block a merge. Nathan's words name limits only; I read them as standing, and as covering nothing else.

**Kept out of the public repository, still binding:** what DM-109 and DM-110 withheld, and the reset route's page, all under SV5's row in Notion. The public text says only what it says now. Read those pages before you write about sign-in, the reset route or the database's connections.

**No longer private:** DM-116's private item and my point beside it. Nathan answered *"Write both publicly"* on 23 December 2026, and they are DM-116's BC9 and BC10.

**A new defect that is already on `main`,** and that the change under review does not fix, goes to Nathan privately first. Ask him in a last paragraph whether it may be written publicly.

**How Nathan wants the relay:** one whole message for the manager, never a message with add-ons.

## 3. What Dev Manager 9 did

| ID | Date | What | Labels | Commit |
|---|---|---|---|---|
| — | 23 Dec | Start note | — | `65755a0` |
| DM-114 | 23 Dec | SV5 C1's review, and PF02 1.10 | BA | `6d45cae` |
| DM-115 | 23 Dec | SV5 C1's pre-merge read (PR68) | BB | `4499432` |
| DM-116 | 23 Dec | SV5 C2's review, and the correction C2-C1 | BC | `6943b76` |
| DM-117 | 24 Dec | SV5 C2-C1's review, C2-C2, and most of PR69's pre-merge read | BD | `774a453` |
| DM-118 | 24 Dec | Two passages of words, and whether PR69 may merge | BE | `3c809f4` |

- **Next free label: BF.**
- **DM-118 is applied:** its three pairs went in as given at `6115f2e`, checked by script.
- **My own errors, each owned in a report:**
  - DM-114: BA5 said that a lost connection "still" ends the pass. `main` never did that. The sentence caused two of C2-C1's findings, and DM-117 withdrew it (BD1). I also settled the chat send's answer check, and did not say that the other five chat calls lack one (BC9);
  - DM-115: one inaccurate sentence about runs, corrected in `4499432`;
  - DM-116: my form for BC1 was tried with the queue in one order only, and one figure in BC2 came from a trial of one kind of failure. DM-117 corrected both;
  - DM-117: "up to 45 provider steps" was too low as a ceiling. DM-118 corrected it (BE1, BE2).

## 4. Where things stand

- **DM-118 is answered, carried and applied.** No consultation is open.
- **PR69 is approved to merge under BE4,** with no further read:
  1. the three pairs are in, and the manager read BE1's lines in the code. **Met:** the SV5 record says so;
  2. nothing else is added but the report, its dispositions, the records and receipts, and the mistakes log with its places in PF02. **Met at `6115f2e`:** ten files changed since `82840d4`, all Markdown and all of those kinds;
  3. its run on the final head passes whole. **Not yet known:** run 51566636566 was in progress at 10:35 UTC, with no job failed.

  If anything else is added, it comes back to you.
- **The merge closes SV5. Then SV2-L.**
- **What to check at the next read:** PR69's merge commit and its run, and AM16-15's three places in PF02 (the header, R51's sources and section 6's count), which changed after `0dd0bdf`, the last commit at which PF02 was approved. I saw them in the diff and found them in order; the next read confirms them.
- **Binding meanwhile:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
- **Later reads due:** SV2-L; SV3-P's brief; AC1's brief, which takes allauth's upgrade and much of "Carried to AC1's brief"; and any prompt that authorizes credential use or a live provider action.
- **For P11,** before it sets a deadline on a provider's call: it counts again the calls that can stand between two of chat's turns (BE2). Three counts have fallen short, one of them mine.
- **The succession is not yet recorded** in the register, the review log, the handoff or Notion. They name Dev Manager 9 until App Manager 16's next batch. That is not a mismatch.

## 5. Working method

Dev Manager 8's section 5 holds, with these changes. My scratch files go with my container.

1. **Offline suites.** At `75b6c65`: 1,007 API tests (two skipped, since an exported copy has no Git history), 505 proof tests and 55 contract tests. Split the modules over four processes.
2. **Try your own form harder than once.** Give it many failures, not one; slow calls, not only instant ones; and the queue in more than one order. Every error of mine in section 3 about a form came from a trial that was too kind.
3. **"Still", "never", "every" and a ceiling** need each path traced first, and `main` read for what it does today.
4. **The worker without a database:** drive the real pass over a stand-in driver connection, an in-memory queue and a clock of your own, and say that this is what you did.
5. **Classify** with `main`'s `scripts/change_scope.py`. Its sha256 still begins `b564c62f4a076f51` at `9c96de1`.
6. **Notion,** by page ID:
   - Implementation Control `3e44590a05eb8118bf02f0dc0c3ea57c`;
   - Dev Manager reviews `3e64590a05eb81e29903ca6fccd94268`;
   - the register copy `3e64590a05eb81beaf78d6fa9d64a600`;
   - SV5's row `41d4590a05eb81178fe0c5ca14e02551`, with the private pages under it.

   At DM-118 the pages I read matched `82840d4`. I have not read them at `6115f2e`. Nine rows of the register copy differ only in how a file is named.
7. **The manager branch can move while you read.** Look at it again before you commit, and name the head that your read covers.

Status: complete
