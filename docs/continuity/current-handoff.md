# Current handoff — App Manager 15 (22 December 2026; SV5 A2-C2 and A2-C3 verified; their delta review next)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`, the last as [P06.2 to its merge](history/p06-2-handoff.md).

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 15** (OD-88; `session_01Q789u2zrwpWghsonoTTktc`) holds `claude/practical-maxwell-nw906f`, on `KEEP` since PR64.
- **Dev Manager 8** (`session_01Q789u36dhmxexzQPwrtcnw`; OD-89; start note `2bd275e`) holds `claude/dev-manager`; Nathan carries each consultation (OD-25). Labels from AX.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `2d8dbe8` (PR65: SV5 A1, DM-107's and DM-108's texts). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 (no HDE design decision), OD-81; the repository public (OD-51).
- **The order** (PF01 1.22): stage 1: SV5, SV2-L, SV3-P (OD-87), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV4, SV2-R.
- **Owner directions:** OD-01 to OD-94. **Review log:** DM-01 to DM-110. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (22 December 2026, App Manager 15)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 15 | PR66's run and Codex, then Nathan and the review session | The delta review of A2-C2 and A2-C3 (`docs/ephemeral/2026-12-22-sv5-a2-c2-delta-review-prompt.md`, revision 2), given once both are done | Read PR66, then ask Nathan |

## Next actions

1. **SV5, the composed server and the worker:** [its brief](../planning/sv5-composed-server-worker.md), revision 3 (DM-107 to DM-110 applied). Four sessions: A1 (the sample adapters' guard) is merged; A2 (the composed server) is built (`a88cab8`, run 51012892192) and verified, with its correction A2-C1 (`8e4e8af`, run 51026586641): in PR66, reviewed: corrected by A2-C2 (`fb438b9`, run 51123512703): and A2-C3 (`a9e2595`, run 51136849532): next one delta review of both, the pre-merge read; then B (the safe sweeps) and C (the worker). A2 closes the reset route's leak (D8; binding until it merges). **Binding:** nothing but the proof runs the notification sweep until session B merges (DM-106, AS2; DM-107).
2. **Manager records:** PF02 1.9 (AM12-31 to AM12-49, AM13-01 to AM13-24, AM14-01 to AM14-06, AM15-01 to AM15-11; proposed rules: AM12-49's GitHub routes, AM14-02's keep list, AM14-04's prompt from its file; DM-98's false-claim wording); the status log's move (M09 (b)); R-07, R-10, R-26, R-28.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (22 December 2026)

- **Open PRs:** PR66 (SV5 A2 with A2-C1), a draft. Codex's P1 on `8800ec0` is corrected by A2-C3.
- **Remote branches, ten:** `claude/magical-hawking-77tgda` (`060c2df`, A2-C2's) and `claude/cool-pasteur-jp7lfc` (`c053390`, A2-C3's), both merged into the manager branch; `claude/sleepy-dijkstra-7lzb67` (`af50c41`, SV5 A2's) and `claude/eloquent-bohr-6ltnk7` (`f031eb2`, A2-C1's), both merged into the manager branch; `main` (`2d8dbe8`); `claude/practical-maxwell-nw906f` (App Manager 15's); `claude/dev-manager` (`4987fe6`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all four on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
