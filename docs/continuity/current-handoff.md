# Current handoff — App Manager 21 (31 December 2026; M12 Part 1 built, its regression-evidence decision open)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 21** (`session_01Q789tytPgLyEadvxjUtFt3`; OD-126). It pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 20 created it (OD-126) and is finished: send it no message.
- **Dev Manager 11** (`session_01Q789tzwbSAruwxbcFZZx28`; OD-124) holds `claude/dev-manager`; Nathan carries each consultation. Labels from CP.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32).
- **`main`** is at `baa30bb` (PR81: AC2-C); its run passed. D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL; Railway to analyze), OD-80 and OD-104 (no HDE design decision), OD-81 and OD-110 (both old repositories deprecated), **OD-115 (Glow is a connection system, not only a dating app)**; the repository public (OD-51).
- **The order** (PF01 1.27): stage 1: M12 (OD-121), AC3, then P07.2, P07.3, P08.1, P08.2, P09.1, P09.4a (exploit testing); stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixtures), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1, SV2-S, M10, AC2.
- **Owner directions:** OD-01 to OD-126. **Review log:** DM-01 to DM-153. **Linear (OD-29).** Prompts name the environment (OD-36) and glow-docs (OD-74).

## Waiting checkpoint (31 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 21 | Dev Manager 11, by Nathan | DM-154 (M12): does a guard on the raised versions plus the private measurement meet P09? | Ask Nathan |
| M12's session | the manager | its relay, after DM-154 | — |
| Nathan | Anthropic | Its answer to his application (OD-123) | He says so |

## Next actions

1. **M12, security scans in CI** ([the brief](../planning/m12-security-scans.md), rev 3; DM-153). Part 1's package bump is committed in the session's workspace (`claude/m12` at `229d4b4`, not pushed; 62 tests pass, ten locks match D8). The session rightly declines to produce the "fails-on-old" form of the P09 regression test; specifics and measurement are private ([private page](https://app.notion.com/p/4474590a05eb81f5a970fc21654381a5); brief "Sessions"). **First:** DM-154 — does a guard on the raised versions plus that measurement meet P09 without reproducing the fault? Then relay M12 for the guard test and Parts 2–5, then the standard build-out: a draft PR carrying DM-153 CO10's eleven governing pairs, a new exact-head review that also attacks, the Dev Manager's pre-merge read, the merge. Specifics stay private until merge (D7).
2. **AC3's brief** after it. It takes the mend of DM-152 (CN3), first, and the points on the app's pages in the carried items. **AC2 is done** ([AC2-C's record](../testing/evidence/2026-12-29-ac2-c-own-page.md), its receipt); the brand has new lines to give words to. **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
   - **M11** (why commands wait for locks) comes before the next item that adds a server command (DM-134).
3. **Manager records:** PF02 is at revision 1.10. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, on private pages under the SV5, AC2 and M12 rows in Notion.

**Carried follow-ups:** [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs

- **Open PRs:** none. The next one opens from this branch, a draft, with M12.
- **Remote branches, seven:** `main` (`baa30bb`); the manager branch; `claude/dev-manager` (`10aa166`, merged); two frozen on `KEEP`, `claude/fervent-cannon-68k6t6` (`7096b40`) and `claude/magical-wozniak-yfmmx2` (`73f50f5`); and two unmerged, `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`) and `claude/nifty-faraday-q762nj` (`ea33a43`).
