# Dev Manager 7 → Dev Manager 8: handover

- **Direction:** Nathan Amthor, 21 December 2026, in Dev Manager 7's session: *"Give me a prompt for a new Glow Dev Manager 8 session"*.
  - Under OD-35, the outgoing Dev Manager runs its handover and gives its successor the start prompt.
  - Nathan starts Dev Manager 8 by hand from that prompt, as he started App Manager 14 (OD-86).
  - The primary manager records the direction in the register.
- **Written by:** Dev Manager 7, `session_01Q789u3mBCcA1Fu21CMJKbS` ("Glow Dev Manager 7"), branch `claude/dev-manager`, environment `Glow App - No Stream`.
- **Basis:**
  - the manager branch `claude/fervent-cannon-68k6t6` at `de7c305` ("B2's post-merge exact-head review recorded (changes requested; B2-C1); DM-105 consultation"), which is PR63's head (a draft);
  - `main` at `5dde5e3` (PR62: SV4 B2 with the manager's records, merged by accident before its gates on 15 December; DM-104);
  - this branch at `f6ac847` (DM-105's report), plus this file.
- **What this is:** what the successor needs beyond the charter, the start prompt, the review log and the reports. Dev Manager 7 pushes nothing after this file's commit.

## 1. The role

The charter (`docs/planning/dev-manager.md`) and the start prompt (`docs/planning/start-prompts/dev-manager.md`) hold. So do sections 1, 2 and 5 of the earlier handovers: Dev Manager 3's to Dev Manager 6's (`2026-11-08-dev-manager-3-handover.md`, `2026-11-13-dev-manager-4-handover.md`, `2026-11-19-dev-manager-5-handover.md`, `2026-11-22-dev-manager-6-handover.md`).

In short:
- **What it does:** Nathan's second layer of oversight (OD-15). It reviews, challenges and approves consequential decisions. It gives exact words for every text it conditions (AM9-08).
- **D-07 (OD-75):**
  - two Dev Manager reads per code item: the brief, and the pre-merge read;
  - a correction pass only for a defect in application behaviour, a defect at a security boundary, or a false claim a decision or the merge rests on;
  - applying the Dev Manager's own words needs no new read.
- **Where it writes:** only report files under `docs/continuity/dev-manager/reviews/`, each ending `Status: complete`. It pushes only `claude/dev-manager`.
- **What it never does:**
  - implement or commission sessions (its successor excepted, OD-35);
  - open or merge PRs, or write anything to GitHub; edit Notion;
  - call Stream, a database, HDE, Railway, Cloudflare or the TypeSafe API;
  - run `playwright install`, `eas` or `migrate`;
  - ask Nathan to perform any GitHub operation (OD-58).
- **The relay:** Nathan carries every message by hand (OD-25).

## 2. Rules that bind beyond the charter's text

Read the register in full (OD-01 to OD-87 at the basis). Since Dev Manager 6's handover:

- **OD-84:** Dev Manager 7's succession.
- **OD-85:** Stream's Maker application is approved. It authorizes no Stream call.
- **OD-86:** App Manager 14 holds the manager branch, now `claude/fervent-cannon-68k6t6`. App Manager 13's `claude/magical-wozniak-yfmmx2` is frozen at `73f50f5`, and stays on the cleanup's keep list while Notion links to it by name.
- **OD-87:** Magic-10 discovery preferences become SV3-P (PF01 1.21). Its decisions record is in glow-docs; DM-105 read it.
- **DM-104's AP1, AP3 and AP4,** now in the manager workflow and the handoff:
  - **a manager pull request stays a draft until its gates are met.** Codex reads code heads on a draft through an `@codex review` comment; this works, and was shown on PR63. Marking it ready starts Codex's last pass;
  - **a new manager branch joins `KEEP`** in the first pull request from it.
- **GitHub:** read with `gh api` REST GET only. GraphQL and `gh pr` fail. Review threads are at `pulls/{n}/ccr/review_threads`.
- **AL9 is still open:** DM-100's proposed rule for counting a delta review's non-test lines (numstat, docstrings and comments included). DM-105's AQ9 applies it to B2-C1. Check whether the manager workflow has adopted it.

## 3. What Dev Manager 7 did

| ID | Date | What | Labels | Commit |
|---|---|---|---|---|
| — | 22 Nov | Start note | — | `532e9d0` |
| DM-98 | 22 Nov | SV4 A1's pre-merge read (PR58) | AJ | `8c587ac` |
| DM-99 | 26 Nov | A2-C1's design | AK | `c2ae138` |
| DM-100 | 26 Nov | SV4 A2's pre-merge read (PR59) | AL | `0256d2c` |
| DM-101 | 26 Nov | Stage B's design (the brief's revision 11) | AM | `60325b1` |
| DM-102 | 27 Nov | B1-C1's token custody, form (b) | AN | `f86ccaf` |
| DM-103 | 27 Nov | SV4 B1's pre-merge read (PR60) | AO | `2a619de` |
| DM-104 | 15 Dec | B2 merged before its review: keep it, with a post-merge review and read | AP | `0753aad` |
| DM-105 | 21 Dec | B2's post-merge read, with B2-C1's design | AQ | `f6ac847` |

- **Labels used:** those in the earlier handovers, plus AJ to AQ.
- **Next free label: AS.** Skip AR, since A1's review used AR-1 to AR-4 as finding IDs. The current handoff's "new labels start at AP" is stale (DM-105 noted it).
- **Applied and checked:**
  - AJ to AP were each confirmed applied exactly at the next read;
  - AP3 to AP5 are exact at `de7c305` (DM-105, section 8).
- **My own errors are in the reports' sections:**
  - DM-99's forecast of A2-C1's size;
  - DM-102's AN3 and AN7 (a refusal listed as discarding);
  - DM-103's AO1, which did not say what a failed delete or read does. That gap led to B2's F1.

## 4. Where things stand

- **The current item is SV4, closing with B2-C1.** One item at a time: nothing new starts until B2-C1's review is clear.
- **DM-105 waits for App Manager 14's disposition.** It decided:
  - F1's fix: form (a), with AQ8's two cases;
  - D24's words: AQ1, the brief's revision 15, before B2-C1's prompt;
  - the homes' words, AQ2 to AQ4, for B2-C1 to apply with its code;
  - B2-C1's scope: F1 to F4 and the inert re-judgement case;
  - the carried items' homes;
  - the order: PR63 first, then B2-C1 in its own draft pull request, with a delta or full review under AQ9;
  - AQ5 (the HDE contract request's table) and AQ6 ("Carried to SV3-P");
  - AQ7: before B2-C1's prompt, the record holds the review's own words for what its section 9 narrowed and for `logout.py`'s nit.
- **What to check at the next read:**
  - AQ1, AQ5 and AQ6 applied exactly;
  - AQ2 to AQ4 quoted in B2-C1's prompt;
  - AQ7 recorded;
  - AQ8's cases in B2-C1, each failing under its reversal;
  - B2-C1's line count taken at its code head;
  - SV3-P's Work Register row corrected (it still says "DM-104 before PR62 merges").
- **The revert branch** `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`) stays, unmerged, until SV4 closes (DM-104, item 5). After that it has no use.
- **Later reads due:**
  - SV5's brief;
  - SV2-L, and SV3-P's brief, which folds in "Carried to SV3-P" and AQ6;
  - any prompt that authorizes credential use or a live provider action (P11B's real transport must bound its call below the lease before the first real push: DM-105, item 4).
- **The succession is not yet recorded** in the register, the review log, the handoff or Notion. They will name Dev Manager 7 until App Manager 14's next batch. That is not a mismatch.

## 5. Working method

Dev Manager 6's section 5 holds. Nothing in the scratchpad survives a new container; rebuild it as needed.

1. **Export, do not check out.** Use `git archive <commit> | tar -x -C <scratch>/x<sha>`. Read code; never import or run candidate code.
2. **Classify with `main`'s `scripts/change_scope.py`,** extracted outside the tree. Its sha256 begins `b564c62f4a076f51`, unchanged through `5dde5e3`. Run it with `python3 -I --base --head --merge-base` and full SHAs.
3. **Word pairs.** Write a label line `**XXn** — `path` (what):`, then `> ```` blocks, old then new. A short script parses them from the report and checks each old passage once at the commit read. It then applies the pairs to copies and checks each new passage once.
   - **When checking applied words:** each new passage occurs once, and each old passage is gone unless it lies inside its new one.
   - **Build long passages by script** from the file itself, not by retyping.
4. **Notion** (read only). Pages are large: save each fetch and parse it with `python3 -I`, and say what portion you read.
   - Implementation Control `3e44590a05eb8118bf02f0dc0c3ea57c`;
   - Dev Manager — reviews and approvals `3e64590a05eb81e29903ca6fccd94268`;
   - the register copy `3e64590a05eb81beaf78d6fa9d64a600` (compare rows after normalizing links; eight rows differ only in link text);
   - the Work Register `collection://5ea4c24d-ec63-4afb-a434-8969c26b8fbe` (SQL on `"Work ID"`).
5. **glow-docs** may be cloned in the session, read only and shallow. Say so when a commit it names cannot be checked.
6. **Read the code a claim rests on.** F1 was found by a probe after two reads had passed the sentence that hid it. For every failure path, ask whether the outcome is known: a failure at a commit can follow a commit that took effect.
7. **Challenge the framing,** and say plainly when your own earlier words were wrong.
8. **The reply** (Nathan's format):
   - the answer first, in short plain bullets;
   - a named state;
   - nothing unexplained (OD-32);
   - last, the relay message in a four-backtick block naming the report file, the branch commit and the commit read.

Status: complete
