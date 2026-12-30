# Current handoff — App Manager 20 (30 December 2026; DM-146, on AC2-C's third correction, is with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 20** (`session_01Q789u2mfwbywhfnRn1LoeN`; OD-120). It pushes `claude/practical-maxwell-nw906f`, on `KEEP`.
- **Dev Manager 11** (`session_01Q789tzwbSAruwxbcFZZx28`; OD-124; start note `651a3b3`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from CG.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32).
- **`main`** is at `e74d376` (PR80: AC2-B, the pages of sign-up); its run passed. D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL; Railway to analyze), OD-80 and OD-104 (no HDE design decision; what waits for the integration is not made final), OD-81 and OD-110 (both old repositories deprecated), **OD-115 (Glow is a connection system, not only a dating app)**; the repository public (OD-51).
- **The order** (PF01 1.27): stage 1: AC2, M12 (security scans in CI; OD-121), AC3, then P07.2, P07.3, P08.1, P08.2, P09.1, P09.4a (exploit testing); stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixtures), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1, SV2-S, M10, AC2-A, AC2-B.
- **Owner directions:** OD-01 to OD-124. **Review log:** DM-01 to DM-146. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (30 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 20 | Dev Manager 11, by Nathan | [DM-146](../ephemeral/2026-12-30-dm-146-ac2-c-c3.md) | Look at `claude/dev-manager`; ask Nathan |
| Nathan | Anthropic | Its answer to his application (OD-123) | He says so |

## Next actions

1. **AC2, onboarding to a visible profile:** [the brief](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, approved in DM-135. **AC2-A,** the client, is done ([its record](../testing/evidence/2026-12-27-ac2-a-client.md)). **AC2-B,** the pages of sign-up, is done ([its record](../testing/evidence/2026-12-27-ac2-b-way-in.md)). The brand has answered (`8dbd2aa`; the brief's D17). **Now: AC2-C,** the member's own page: built and reviewed ([its record](../testing/evidence/2026-12-29-ac2-c-own-page.md)); **its corrections C1** (DM-144) **and C2** (DM-145) are built, verified and in this branch, code head `6402ee2`. Their review asks for changes. **Now:** DM-146, on a small C3. **Then:** C3, its delta review, the merge on CF9's terms ([the report](dev-manager/reviews/2026-12-30-dm-145-ac2-c-c1-and-c2.md)). After it M12's brief, then AC3's. **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
   - **M11** (why commands wait for locks) comes before the next item that adds a server command (DM-134).
2. **Manager records:** PF02 is at revision 1.10. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, on their pages under SV5's row in Notion, and three under AC2's.

**Carried follow-ups:** [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (30 December 2026)

- **Open PRs:** one, a draft, from this branch: AC2-C.
- **Remote branches, ten:** `main` (`e74d376`); `claude/practical-maxwell-nw906f`; `claude/dev-manager` (`651a3b3`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all four beside `main` on `KEEP`; `claude/nice-ramanujan-3rkqtz` (`6479407`, AC2-C), `claude/exciting-goldberg-7fkj7k` (`9f875eb`, C1) and `claude/loving-edison-gdxkw9` (`fc0d7e6`, C2), all in this branch; and two that are not merged: `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`) and `claude/nifty-faraday-q762nj` (`ea33a43`), C4's build 2, which nothing needs any more.
