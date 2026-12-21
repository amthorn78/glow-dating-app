# Current handoff — App Manager 15 (21 December 2026; B2-C1 with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`, the last as [P06.2 to its merge](history/p06-2-handoff.md).

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 15** (OD-88; `session_01Q789u2zrwpWghsonoTTktc`) holds `claude/practical-maxwell-nw906f`, from `7096b40`; its first PR to `main` adds that branch to `KEEP` (AP4, AP5).
- **Dev Manager 8** (`session_01Q789u36dhmxexzQPwrtcnw`; OD-89; start note `2bd275e`) holds `claude/dev-manager`; Nathan carries each consultation (OD-25). Next: DM-106, labels from AS.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `5b7b021` (PR63: records, AP3 to AP5); before it `5dde5e3` (PR62, SV4 B2, merged before its review; DM-104). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 (no HDE design decision), OD-81; the repository public (OD-51).
- **The order** (PF01 1.21): stage 1: SV4, SV5, SV2-L, SV3-P (OD-87), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV3, SV2-R.
- **Owner directions:** OD-01 to OD-89. **Review log:** DM-01 to DM-105. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (21 December 2026, App Manager 15)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 15 | Nathan (B2-C1's session) | B2-C1's report: the prompt (`docs/ephemeral/2026-12-21-sv4-b2-c1-correction-prompt.md`, revision 1, from `f03be7f`; given 21 December); its branch `claude/funny-pasteur-4i3ald` is pushed | Nothing else starts; then verify, a draft PR from AM15's branch with `KEEP`, its review (AQ9; the `KEEP` lines read, not counted). A re-given prompt names AM15's branch in its gate |

## Next actions

1. **SV4 Stage A merged:** A0 (PR57, `499ccbb`), A1 (PR58, `43e794a`), A2 with A2-C1 (PR59, `988a36a`). **Now: SV4 Stage B** (the M09 record, section 4.3, item 2), the brief's revision 15 (D16 to D31). **B1 merged** with PR60 at `1310896` (B1 `e7e7e84` and its correction B1-C1 `48f0801`, DM-102's form (b); DM-103's pre-merge read; the SV4 record, "Merge (27 November 2026)"). **B2 built** (code `9dbb0c9`, run 45974990880, the chat suite 60/60), verified and merged into the manager branch at `aa11c83`; PR62 merged it at `5dde5e3` before its gates. DM-104 kept it (AP1). Its post-merge review asked for B2-C1 (F1 custody; F2 to F4 tests); DM-105 settled it (revision 15). PR63 merged at `5b7b021`. **Next:** B2-C1's report; its draft PR; its review (AQ9, with AQ7's narrowed items); the Dev Manager's pre-merge read. Carried items: "Carried to SV4".
2. **Manager records:** PF02 1.9 (AM12-31 to AM12-49, AM13-01 to AM13-24, AM14-01 to AM14-05, AM15-01; proposed rules: AM12-49's GitHub routes, AM14-02's keep list, AM14-04's prompt from its file; DM-98's false-claim wording); the manager workflow's next revision: DM-100's AL9 (the delta review's line count), for the Dev Manager's read; the status log's move (M09 (b)); R-07, R-10, R-26, R-28.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (21 December 2026)

- **Open PRs:** none (PR63 merged on 21 December).
- **Remote branches, seven** (21 December): `main` (`5b7b021`); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen, on `KEEP`); `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen); `claude/practical-maxwell-nw906f` (App Manager 15's); `claude/dev-manager` (`2bd275e`, merged); `claude/funny-pasteur-4i3ald` (B2-C1's, unverified); `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, from GitHub's revert button; DM-104 item 5).
