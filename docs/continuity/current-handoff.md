# Current handoff — App Manager 21 (1 January 2027; the delta review of M12's C2 with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 21** (`session_01Q789tytPgLyEadvxjUtFt3`; OD-126). It pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 20 created it (OD-126) and is finished: send it no message.
- **Dev Manager 11** (`session_01Q789tzwbSAruwxbcFZZx28`; OD-124) holds `claude/dev-manager`; Nathan carries each consultation. Labels from CS.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32).
- **`main`** is at `baa30bb` (PR81: AC2-C); its run passed. D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL; Railway to analyze), OD-80 and OD-104 (no HDE design decision), OD-81 and OD-110 (both old repositories deprecated), **OD-115 (Glow is a connection system, not only a dating app)**; the repository public (OD-51).
- **The order** (PF01 1.27): stage 1: M12 (OD-121), AC3, then P07.2, P07.3, P08.1, P08.2, P09.1, P09.4a (exploit testing); stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixtures), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1, SV2-S, M10, AC2.
- **Owner directions:** OD-01 to OD-127. **Review log:** DM-01 to DM-156. **Linear (OD-29).** Prompts name the environment (OD-36) and glow-docs (OD-74).

## Waiting checkpoint (1 January 2027)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 21 | The session that reviewed C1, by Nathan | [The delta review of C2](../ephemeral/2027-01-01-m12-c2-review-prompt.md) | Ask Nathan; a new session can take the same prompt |
| Nathan | Anthropic | Its answer to his application (OD-123) | He says so |

## Next actions

1. **M12, security scans in CI** ([the brief](../planning/m12-security-scans.md), rev 8; DM-153 to DM-156; [the record](../testing/evidence/2026-12-31-m12-security-scans.md)). All of it is on this branch, the corrections C1 and C2 too, and checked by the manager. The Dev Manager's read before the merge is done, and no further one is needed on CR8's terms. **Now: the delta review of C2,** by the session that reviewed C1 (CR8). Then, if it approves or has nits alone: step 7's checklist, the merge, and the first daily run on `main`. **Codex's two threads on PR82** are answered; C2 mends both. **If `test_answer_time.py` changes,** run it on the old versions again (D8). What is private: the page under M12's row in Notion (D7).
2. **AC3's brief** after it. It takes the mend of DM-152 (CN3), first, and the points on the app's pages in the carried items. **AC2 is done** ([AC2-C's record](../testing/evidence/2026-12-29-ac2-c-own-page.md), its receipt); the brand has new lines to give words to. **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
   - **M11** (why commands wait for locks) comes before the next item that adds a server command (DM-134).
3. **Manager records:** PF02 is at revision 1.10. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, on private pages under the SV5, AC2 and M12 rows in Notion.

**Carried follow-ups:** [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs

- **Open PRs:** [82](https://github.com/amthorn78/glow-dating-app/pull/82), M12, from this branch, a draft. **Code head:** `f5e9c04`.
- **Remote branches, nine:** `main` (`baa30bb`); the manager branch; `claude/m12` (`4e3aba4`) and `claude/festive-turing-17o0nh` (C1 and C2, `1ddd467`), both merged into it; `claude/dev-manager` (`d4cd8d6`, merged); two frozen on `KEEP`, `claude/fervent-cannon-68k6t6` (`7096b40`) and `claude/magical-wozniak-yfmmx2` (`73f50f5`); and two unmerged, `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`) and `claude/nifty-faraday-q762nj` (`ea33a43`).
