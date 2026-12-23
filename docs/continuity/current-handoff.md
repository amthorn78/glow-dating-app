# Current handoff — App Manager 15 (23 December 2026; SV5 B and B-C1 reviewed; DM-113, the pre-merge read, with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`, the last as [P06.2 to its merge](history/p06-2-handoff.md).

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 15** (OD-88; `session_01Q789u2zrwpWghsonoTTktc`) holds `claude/practical-maxwell-nw906f`, on `KEEP` since PR64.
- **Dev Manager 8** (`session_01Q789u36dhmxexzQPwrtcnw`; OD-89; start note `2bd275e`) holds `claude/dev-manager`; Nathan carries each consultation (OD-25). Labels from AY.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `3904697` (PR66: SV5 A2 with A2-C1 to A2-C3, DM-109's to DM-111's texts). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 (no HDE design decision), OD-81; the repository public (OD-51).
- **The order** (PF01 1.22): stage 1: SV5, SV2-L, SV3-P (OD-87), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV4, SV2-R.
- **Owner directions:** OD-01 to OD-95. **Review log:** DM-01 to DM-113. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (23 December 2026, App Manager 15)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 15 | Nathan, then Dev Manager 8 | DM-113's answer (`docs/ephemeral/2026-12-23-dm-113-sv5-b-pre-merge-read.md`), given 23 December | Ask Nathan; look at `claude/dev-manager` |

## Next actions

1. **SV5, the composed server and the worker:** [its brief](../planning/sv5-composed-server-worker.md), revision 3 (DM-107 to DM-111 applied). Four sessions: A1 (the sample adapters' guard) and A2 (the composed server, with its corrections) are merged; B (the safe sweeps) is built and verified (`c8f2346`), reviewed (changes requested, narrowly), and corrected by B-C1 (`e33a613`), reviewed, with the pre-merge read, DM-113, next; then C (the worker), which also makes the notification sweep's steps fail alone. **Binding:** nothing but the proof runs the notification sweep until session B merges (DM-106, AS2; DM-107); and no environment serves sign-in to a person before allauth's upgrade ("Carried to AC1's brief"; DM-108, DM-111).
2. **Manager records:** PF02 is at revision 1.9 (OD-95), read in DM-112; it changes with each mistake from now on (PF02-R69). Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (23 December 2026)

- **Open PRs:** PR67, SV5 B's and PF02 1.9's, a draft from the manager branch (PR66 merged on 22 December).
- **Remote branches, nine:** `claude/lucid-franklin-n8rzau` (`466c743`, SV5 B's), `claude/eager-fermat-hp5ax8` (`5e31d22`, B-C1's) and `docs/sv5-b-c1-delta-review` (`18d0d83`, its delta review's report), all merged into the manager branch; `main` (`3904697`); `claude/practical-maxwell-nw906f` (App Manager 15's); `claude/dev-manager` (`9735082`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all four on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
