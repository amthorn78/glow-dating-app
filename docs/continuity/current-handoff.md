# Current handoff — App Manager 17 to App Manager 18 (26 December 2026; AC1-B's exact-head review asks for one small correction; DM-128 goes to Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 18,** which App Manager 17 creates at Nathan's direction (OD-109). It pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 17 (`session_01Q789tyNBjRB2f8d8xkL4Yx`) then pushes and edits nothing.
- **Dev Manager 10** (`session_01Q789u3Thy92QpBas6FG4Te`; OD-101; start note `ab2ed77`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from BO.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `290d9a9` (PR73: AC1-A, DM-126's and DM-127's texts). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 and OD-104 (no HDE design decision; what waits for the integration is not made final), OD-81; the repository public (OD-51).
- **The order** (PF01 1.24): stage 1: AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1-A.
- **Owner directions:** OD-01 to OD-109. **Review log:** DM-01 to DM-128. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (26 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 18 | Nathan, then Dev Manager 10 | [DM-128](../ephemeral/2026-12-26-dm-128-ac1-b-review-and-merge.md)'s answer. Given to Nathan on 26 December (sent at `8a1d0d1`); not confirmed as sent | Look for its report on `claude/dev-manager`, then ask Nathan |

## Next actions

1. **AC1, the app's foundation** (PF01 §8, "The app's real client"): [its brief](../planning/ac1-app-foundation.md), revision 2, approved in [DM-126](dev-manager/reviews/2026-12-25-dm-126-ac1-brief.md) and [its addendum](dev-manager/reviews/2026-12-25-dm-126-logo.md) (BM1 to BM12). Two sessions. **AC1-A,** the look, is closed (PR73; [record](../testing/evidence/2026-12-25-ac1-a-look.md)). **AC1-B,** the account journey on the real server, is built, corrected once (C1), verified and merged into the manager branch ([record](../testing/evidence/2026-12-25-ac1-b-account.md)); its draft PR is PR74. [The exact-head review](../testing/evidence/2026-12-26-ac1-b-review.md) asks for one small correction, C2. **After DM-128's answer:** C2's prompt, from [the trial](../ephemeral/2026-12-26-ac1-b-c2-trial.md); its verification; its delta review; the merge, by DM-128's terms. AC1 does not wait for allauth's upgrade (its brief's D2). **Binding:** no environment serves sign-in to a person before that upgrade (DM-108, DM-111).
2. **Manager records:** PF02 is at revision 1.10, approved in DM-114 and DM-115. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, on their pages under SV5's row in Notion.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (26 December 2026)

- **Open PRs:** PR74, a draft, from the manager branch (AC1-B).
- **Remote branches, eight:** `main` (`290d9a9`); `claude/practical-maxwell-nw906f` (App Manager 18's); `claude/awesome-maxwell-v3qwml` (`3508f05`, AC1-B's) and `claude/beautiful-planck-9agcxa` (`80caeba`, C1's), both merged into the manager branch; `claude/dev-manager` (`858c8c0`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all on `KEEP` but those two; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
