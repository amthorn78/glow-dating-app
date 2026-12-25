# Current handoff — App Manager 17 (25 December 2026; SV2-L2 is built; its exact-head review prompt goes to Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 17** (`session_01Q789tyNBjRB2f8d8xkL4Yx`; OD-106), created by App Manager 16, which pushes nothing and edits nothing in Notion now. It holds and pushes `claude/practical-maxwell-nw906f`, on `KEEP`.
- **Dev Manager 10** (`session_01Q789u3Thy92QpBas6FG4Te`; OD-101; start note `ab2ed77`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from BL.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `412af1c` (PR71: SV3-P with C1, DM-122's and DM-123's texts). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 and OD-104 (no HDE design decision; what waits for the integration is not made final), OD-81; the repository public (OD-51).
- **The order** (PF01 1.24): stage 1: SV2-L2 (the limit on birth details; OD-103, OD-105), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P.
- **Owner directions:** OD-01 to OD-106. **Review log:** DM-01 to DM-124. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (25 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 17 | Nathan, then the review session | SV2-L2's exact-head review, from [its prompt](../ephemeral/2026-12-25-sv2-l2-review-prompt.md), revision 1, given once the pull request's run on its commit has passed; not confirmed as started | Ask Nathan. A review pushes no branch |

## Next actions

1. **SV2-L2, the limit on birth details** (OD-103 to OD-105; PF01 §8, "Server slices"): [its brief](../planning/sv2-l2-birth-details.md), revision 2, approved in [DM-124](dev-manager/reviews/2026-12-25-dm-124-sv2-l2-brief.md) (BK1 to BK8). Built at `b34a53e` and verified ([record](../testing/evidence/2026-12-25-sv2-l2-birth-details.md)); its pull request is a draft from the manager branch. **Next:** the exact-head review; any correction (D-07); the Dev Manager's pre-merge read, DM-125; the merge. At its merge, the review log's BK7 entry. SV3-P's receipt is in [its record](../testing/evidence/2026-12-24-sv3-p-discovery-priorities.md). **Then AC1's brief** (its row in the Work Register says what it waits for). **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
2. **Manager records:** PF02 is at revision 1.10, approved in DM-114 and DM-115. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109 and DM-110 withheld, on their pages under SV5's row in Notion.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (25 December 2026)

- **Open PRs:** SV2-L2's, a draft, from the manager branch.
- **Remote branches, seven:** `claude/nifty-pasteur-jduzly` (`dbcedc9`, SV2-L2's session, merged into the manager branch); `main` (`412af1c`); `claude/practical-maxwell-nw906f` (App Manager 17's); `claude/dev-manager` (`987da3f`, merged into the manager branch); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), the last four on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
