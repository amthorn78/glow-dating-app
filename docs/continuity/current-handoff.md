# Current handoff — App Manager 16 (24 December 2026; SV5 C2-C2 reviewed; DM-118, then the merge)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 16** (`session_01Q789u3rtFfkzEoLtCFMks1`; OD-97). It holds and pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 15 pushes nothing and edits nothing in Notion.
- **Dev Manager 9** (`session_01Q789u27KcFbQFuDekpjos8`; OD-98; start note `65755a0`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from BA.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `9c96de1` (PR68: SV5 C1 with C1-C1, PF02 1.10, DM-114's and DM-115's texts). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 (no HDE design decision), OD-81; the repository public (OD-51).
- **The order** (PF01 1.22): stage 1: SV5, SV2-L, SV3-P (OD-87), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV4, SV2-R.
- **Owner directions:** OD-01 to OD-100. **Review log:** DM-01 to DM-118. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (24 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 16 | Nathan, then Dev Manager 9 | DM-118's answer (`docs/ephemeral/2026-12-24-dm-118-sv5-c2-c2-words.md`): two passages of words | Ask Nathan; look at `claude/dev-manager` |

## Next actions

1. **SV5:** [its brief](../planning/sv5-composed-server-worker.md), revision 8. A1, A2, B and **C1, the worker** with C1-C1, are merged (each receipt is in the SV5 record). **C2, the last session,** is built, verified and on the manager branch (code `220acca`; the SV5 record, "C2" and "Manager verification of C2"). Its exact-head review (`01332f1`) asks for changes, none blocking, DM-116 (`6943b76`) settled them, and the correction, **C2-C1,** is built, verified and on the manager branch (`cd5d221`). Its own review (24 December) asked for a small second one, **C2-C2,** approved in DM-117 (`774a453`), built, verified and on the manager branch (`75b6c65`); its delta review approves the code. **Next, in order:** DM-118, a read of two passages of words; the merge, which closes SV5. **Then SV2-L.** **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
2. **Manager records:** PF02 is at revision 1.10, approved in DM-114 and DM-115. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109 and DM-110 withheld, on their pages under SV5's row in Notion.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (24 December 2026)

- **Open PRs:** PR69 (C2), a draft, from the manager branch.
- **Remote branches, ten:** `main` (`9c96de1`); `claude/amazing-lovelace-qcfg4w` (`e1521c8`, C2-C2's session, merged here; the cleanup takes it); `claude/gallant-heisenberg-f9rel2` (`575b468`, C2-C1's session, merged here; the cleanup takes it); `docs/sv5-c2-review` (`01332f1`, the review, merged here; the cleanup takes it); `claude/quirky-lamport-6qzl35` (`0268d27`, C2's session, merged here; the cleanup takes it); `claude/practical-maxwell-nw906f` (App Manager 16's); `claude/dev-manager` (`774a453`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all four on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged, no further use).
