# Current handoff — App Manager 21 (2 January 2027; AC3-A's C1 is reviewed, C2 has its prompt)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 21** (`session_01Q789tytPgLyEadvxjUtFt3`; OD-126). It pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 20 created it (OD-126) and is finished: send it no message.
- **Dev Manager 11** (`session_01Q789tzwbSAruwxbcFZZx28`; OD-124) holds `claude/dev-manager`; Nathan carries each consultation. Labels from CW.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first.
- **`main`** is at `e170b3e` (PR82: M12); its run passed. D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL; Railway to analyze), OD-80 and OD-104 (no HDE design decision), OD-81 and OD-110 (both old repositories deprecated), **OD-115 (Glow is a connection system, not only a dating app)**; the repository public (OD-51).
- **The order** (PF01 1.28): stage 1: AC3; M13 (unified alerts); M11 (why commands wait for locks; DM-134); then P07.2, P07.3, P08.1, P08.2, P09.1, P09.4a (exploit testing); stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis and M09-R may run beside a code item.
- **Done:** P00 to P05, M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1, SV2-S, M10, AC2, M12.
- **Owner directions:** OD-01 to OD-131. **Review log:** DM-01 to DM-159. **Linear (OD-29).** Prompts name the environment (OD-36) and glow-docs (OD-74).

## Waiting checkpoint (2 January 2027)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 21 | Nathan, then the session | The report on [C2](../ephemeral/2027-01-02-ac3-a-c2-prompt.md) (tests alone); he gets its prompt once Codex has read it | Ask him; look for a branch from that commit |
| Nathan | Anthropic | Its answer to his application (OD-123) | He says so |

## Next actions

1. **AC3, discovery to conversation in the app** ([the brief](../planning/ac3-discovery-to-conversation.md), revision 3; DM-157: five sessions, AC3-A to AC3-E). **Now: AC3-A, the server's part,** built ([its record](../testing/evidence/2027-01-01-ac3-a-servers-part.md)). The pre-merge read is done (DM-159); C1 is in and reviewed. **One case fails by chance** (OD-21). Next: C2, which mends it; its delta review; the merge. AC3-B begins with the mend of DM-152 (CN3). **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
2. **Unified alerts** (OD-128 to OD-131) are decided: M13, right after AC3, writes them from `glow-docs` with no key (the [carried items](../planning/carried-to-later-items.md), "Carried to M13"). **When PR83 merges, Nathan gets new words for SENTINEL-1's contract** (a page under M13's row in Notion). It covers nothing until its registry says Active.
3. **Read the daily run** (`advisories.yml`, 05:37 UTC, first on 2 January 2027) at each start and before each prompt: its date, coverage and result. **Search before each push:** `python3 scripts/security_scan.py secrets`.
4. **Manager records:** PF02 is at revision 1.10. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **After PR83's merge** the workflow's step 5 says that a merge message comes from a file (AM21-39), and PF02-R54 names cases beside pages (AM21-42). **Not in the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, Nathan's memo, and what AC3-A's review measured: private pages under Notion's rows of SV5, AC2, AC3 and M13.

**Carried follow-ups:** the carried items, the P11 plan, the review log's "Deferred conditions".

## Branches and PRs

- **Open PR:** AC3-A's, from this branch, a draft.
- **Remote branches, nine:** `main` (`e170b3e`); the manager branch; AC3-A's, `claude/gracious-edison-6lavyk`, and C1's, `claude/zen-mccarthy-ll67cj`; `claude/dev-manager` (`60f01e9`, merged); two frozen on `KEEP`, `claude/fervent-cannon-68k6t6` (`7096b40`) and `claude/magical-wozniak-yfmmx2` (`73f50f5`); and two unmerged, `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`) and `claude/nifty-faraday-q762nj` (`ea33a43`).
