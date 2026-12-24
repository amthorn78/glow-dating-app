# Current handoff — App Manager 16 (24 December 2026; SV2-L C1 approved with nits; DM-121, the pre-merge read, with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 16** (`session_01Q789u3rtFfkzEoLtCFMks1`; OD-97). It holds and pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 15 pushes nothing and edits nothing in Notion.
- **Dev Manager 10** (`session_01Q789u3Thy92QpBas6FG4Te`; OD-101; start note `ab2ed77`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from BH.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `23c7429` (PR69: SV5 C2 with C2-C1 and C2-C2, DM-116's to DM-118's texts). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 (no HDE design decision), OD-81; the repository public (OD-51).
- **The order** (PF01 1.22): stage 1: SV2-L, SV3-P (OD-87), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R.
- **Owner directions:** OD-01 to OD-101. **Review log:** DM-01 to DM-121. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (24 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 16 | Dev Manager 10, by Nathan's relay | [DM-121](../ephemeral/2026-12-24-dm-121-sv2-l-pre-merge-read.md): SV2-L's pre-merge read | Asks Nathan; PR70 stays a draft |

## Next actions

1. **SV2-L, the change limits of OD-64** (PF01 §8, "Server slices"): [its brief](../planning/sv2-l-change-limits.md), revision 3, holds DM-119's and DM-120's words. It is built, verified and on the manager branch (code `eb75c57`; [the record](../testing/evidence/2026-12-24-sv2-l-change-limits.md)). [Its exact-head review](../testing/evidence/2026-12-24-sv2-l-review.md) asks for changes, two of them blocking. DM-120 (`8019121`) settled the correction, C1, which is built, verified and on the manager branch (code `253704a`). [Its exact-head review](../testing/evidence/2026-12-24-sv2-l-c1-review.md) approves with nits. **Next:** DM-121's answer; the merge of PR70; SV2-L's receipt; then SV3-P's brief. **SV5 is closed** ([the receipt](../testing/evidence/2026-12-22-sv5-composed-server-worker.md), "C2's merge: SV5 is closed"). **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
2. **Manager records:** PF02 is at revision 1.10, approved in DM-114 and DM-115. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109 and DM-110 withheld, on their pages under SV5's row in Notion.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (24 December 2026)

- **Open PRs:** PR70 (SV2-L), a draft, from the manager branch.
- **Remote branches, nine:** `main` (`23c7429`); `claude/brave-johnson-ihnapk` (`2a69cc8`, SV2-L C1's session, merged here; the cleanup takes it); `docs/sv2-l-review` (`4035756`, the review, merged here; the cleanup takes it); `claude/keen-cray-sn76tl` (`5da2758`, SV2-L's session, merged here; the cleanup takes it); `claude/practical-maxwell-nw906f` (App Manager 16's); `claude/dev-manager` (`8019121`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), the last four on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
