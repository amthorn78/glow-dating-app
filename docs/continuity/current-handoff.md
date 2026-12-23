# Current handoff — App Manager 16 (23 December 2026; SV5 C1-C1's delta review with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 16** (`session_01Q789u3rtFfkzEoLtCFMks1`; OD-97). It holds and pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 15 pushes nothing and edits nothing in Notion.
- **Dev Manager 9** (`session_01Q789u27KcFbQFuDekpjos8`; OD-98; start note `65755a0`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from BA.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `78c8f18` (PR67: SV5 B with B-C1, PF02 1.9, DM-112's and DM-113's texts). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 (no HDE design decision), OD-81; the repository public (OD-51).
- **The order** (PF01 1.22): stage 1: SV5, SV2-L, SV3-P (OD-87), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV4, SV2-R.
- **Owner directions:** OD-01 to OD-100. **Review log:** DM-01 to DM-114. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (23 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 16 | Nathan, then C1-C1's delta review session | Its report (`docs/ephemeral/2026-12-23-sv5-c1-c1-delta-review-prompt.md`), given 23 December | Ask Nathan; the review pushes nothing |

## Next actions

1. **SV5:** [its brief](../planning/sv5-composed-server-worker.md), revision 6. A1, A2 and B are merged (B's receipt is in the SV5 record). Session C is cut in two, as DM-113 advised. **C1, the worker,** is built, verified and integrated (code `134aadc`), and reviewed: changes requested, one finding blocking (the SV5 record, "Exact-head review of C1"). **C1-C1,** its correction (DM-114), is built and verified: R1 to R5, code `10457d0`, 57 lines. R6 went to C2 (BA4). **Its delta review** is with Nathan. **With its report:** the dispositions; the pre-merge read, DM-115 ("Deferred conditions" lists what is new, the workflow's Chromium retry among it, with what C1's prompt marks "(this prompt)"); one ask to Codex on the final head, whose refusal on limits does not block (OD-100); that head's own run, whole; the merge. **Then C2, before AC1:** the chart step, the journey with the worker alone, AC1's two commands and the concurrency run, with R6, R7 and M2 from C1's review. **Binding:** nothing schedules the notification sweep before its four steps fail alone (DM-112); no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
2. **Manager records:** PF02 is at revision 1.10, approved in DM-114; three lines since then wait for DM-115. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109 and DM-110 withheld, on their pages under SV5's row in Notion.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (23 December 2026)

- **Open PRs:** PR68 (C1), a draft from the manager branch.
- **Remote branches, nine:** `claude/sv5-c1-worker` (`eaf3d6d`, C1's), `docs/sv5-c1-review` (`37eff65`, its review's) and `claude/relaxed-keller-fhm6ps` (`02f3f22`, C1-C1's), all three merged into the manager branch; `main` (`78c8f18`); `claude/practical-maxwell-nw906f` (App Manager 16's); `claude/dev-manager` (`6d45cae`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all four on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
