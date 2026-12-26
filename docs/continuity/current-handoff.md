# Current handoff — App Manager 18 (26 December 2026; SV2-S is built, DM-132 is with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 18,** `session_01Q789u3Y88ieJYjzdoxvDR7`, created by App Manager 17 (OD-109). It pushes `claude/practical-maxwell-nw906f`, on `KEEP`.
- **Dev Manager 10** (`session_01Q789u3Thy92QpBas6FG4Te`; OD-101; start note `ab2ed77`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from BS.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `046d581` (PR75: AC1-B C3, DM-129's text, OD-110); its run passed. D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 and OD-104 (no HDE design decision; what waits for the integration is not made final), OD-81 and OD-110 (both old repositories deprecated), **OD-115 (Glow is a connection system, not only a dating app)**; the repository public (OD-51).
- **The order** (PF01 1.25): stage 1: SV2-S, AC2, AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1.
- **Owner directions:** OD-01 to OD-116. **Review log:** DM-01 to DM-132 (awaited). **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (26 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 18 | Nathan, then Dev Manager 10 | [DM-132](../ephemeral/2026-12-26-dm-132-sv2-s-a-chosen-set.md): one question on SV2-S before its review | The review prompt stays held |
| App Manager 18 | Nathan | His word on closing pull request 76, which no session says it opened | It stays open, unused; never merge it |

## Next actions

1. **SV2-S, sign-up's server part** (OD-114): [its brief](../planning/sv2-s-sign-up-answers.md), revision 2, approved (DM-131). Built and verified ([its record](../testing/evidence/2026-12-26-sv2-s-sign-up-answers.md); code head `24a3f9b`). **Now:** DM-132. **Then:** [the exact-head review](../ephemeral/2026-12-26-sv2-s-review-prompt.md), held until that answer; the Dev Manager's pre-merge read (BR8); the merge.
   - **Beside it (D-06), done:** the brand drew all of AC2's pages and AC3's screens, and Nathan approved them (glow-docs `49e6426` and `fa14795`; BD-14 to BD-25). What they leave open is in the carried-items file, for AC2's revision 3 and AC3's brief.
   - **After it, AC2:** [its brief](../planning/ac2-onboarding-to-a-visible-profile.md), revision 2, approved (DM-130). Revision 3 reads the code again after SV2-S's merge; then AC2-A's prompt. **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
2. **Manager records:** PF02 is at revision 1.10, approved in DM-114 and DM-115. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, on their pages under SV5's row in Notion.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (26 December 2026)

- **Open PRs:** the manager's draft for SV2-S, from its own branch; and 76, from SV2-S's branch, not the manager's and not used.
- **Remote branches, seven:** `main` (`046d581`); `claude/practical-maxwell-nw906f` (App Manager 18's); `claude/dev-manager` (`8ad6853`, merged); `claude/great-volta-0zkdsu` (`5d8b29a`, SV2-S's, merged into the manager's); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
