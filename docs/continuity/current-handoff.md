# Current handoff — App Manager 14 (13 December 2026; SV4 B2's review with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`, the last as [P06.2 to its merge](history/p06-2-handoff.md).

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 14** (OD-86), started by hand by Nathan in `Glow App - No Stream`. It holds `claude/fervent-cannon-68k6t6` from `73f50f5`, and PR62, which replaced PR61 on 13 December. App Manager 13 pushes nothing after `73f50f5`.
- **Dev Manager 7** (`session_01Q789u3mBCcA1Fu21CMJKbS`; OD-84; start note `532e9d0`) holds `claude/dev-manager`; Nathan carries each consultation (OD-25). DM-103 answered (`2a619de`, merged at `1a0abb1`); new condition labels start at AP.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `1310896` (PR60, SV4 B1 with B1-C1); before it `988a36a` (PR59, SV4 A2), `43e794a` (PR58, SV4 A1) and `499ccbb` (PR57, SV4 A0). D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now; legal entity deferred), OD-78 (the whole system working together first), OD-79 (the database on HDE's PostgreSQL service; Railway to analyze and retire), OD-80 (no HDE design decision now), OD-81 (`glow-frontend-v2` deprecated); the repository public for now (OD-51).
- **The order** (PF01 1.21, in PR62): stage 1: SV4, SV5, SV2-L, SV3-P (OD-87), AC1 to AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixture scope), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV3, SV2-R.
- **Owner directions:** OD-01 to OD-87. **Review log:** DM-01 to DM-103. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (27 November 2026, App Manager 13)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 14 | Nathan | B2's exact-head review report (a relay, since 27 November): the prompt (`docs/ephemeral/2026-11-27-sv4-b2-review-prompt.md`, revision 1, from `bd1c1ae`) was given to Nathan on 27 November 2026 | Nothing starts; then record it ("Exact-head review of B2") and DM-104, which also decides D24's words and reads PF01 1.21 |

## Next actions (App Manager 13)

1. **SV4 Stage A merged:** A0 (PR57, `499ccbb`), A1 (PR58, `43e794a`), A2 with A2-C1 (PR59, `988a36a`). **Now: SV4 Stage B** (the M09 record, section 4.3, item 2), the brief's revision 14 (D16 to D31). **B1 merged** with PR60 at `1310896` (B1 `e7e7e84` and its correction B1-C1 `48f0801`, DM-102's form (b); DM-103's pre-merge read; the SV4 record, "Merge (27 November 2026)"). **B2 built** (code `9dbb0c9`, run 45974990880, the chat suite 60/60), verified and merged into the manager branch at `aa11c83`; PR62 (which replaced PR61) carries it to `main`. **Next:** B2's exact-head review, with its threat model and the session's deviation in D24's sweep; then Dev Manager 7's pre-merge read (DM-104), which also decides D24's words. Carried items: "Carried to SV4".
2. **Manager records:** PF02 1.9 (AM12-31 to AM12-49, AM13-01 to AM13-23; AM12-49's proposed rule: a prompt names both GitHub routes; DM-98's wording of the false-claim class); the manager workflow's next revision: DM-100's AL9 (the delta review's line count), for the Dev Manager's read; the status log's move (M09 (b)); R-07, R-10, R-26, R-28.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (13 December 2026)

- **Open PRs:** PR62 (SV4 B2), from `claude/fervent-cannon-68k6t6`; PR61 closed.
- **Remote branches, five** (13 December): `main` (`1310896`); `claude/fervent-cannon-68k6t6` (PR62's head; off the keep-list; the open PR protects it); `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen); B2's `claude/practical-wozniak-vu08z1` (`a9c4f3b`, merged at `aa11c83`; the cleanup deletes it once PR62 merges); `claude/dev-manager` (`2a619de`, merged).
