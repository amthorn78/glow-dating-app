# Current handoff — App Manager 19 (28 December 2026; C5's prompt is with Nathan)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 19** (`session_01Q789tzHbvoLwYiC3T6WZA5`), created by App Manager 18 (OD-119), which pushes and edits nothing now. It pushes `claude/practical-maxwell-nw906f`, on `KEEP`.
- **Dev Manager 10** (`session_01Q789u3Thy92QpBas6FG4Te`; OD-101; start note `ab2ed77`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from CD.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `80d7118` (PR79: AC2-A, the app's client); its run passed. D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL service; Railway to analyze), OD-80 and OD-104 (no HDE design decision; what waits for the integration is not made final), OD-81 and OD-110 (both old repositories deprecated), **OD-115 (Glow is a connection system, not only a dating app)**; the repository public (OD-51).
- **The order** (PF01 1.26): stage 1: AC2, AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixtures), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1, SV2-S, M10, AC2-A.
- **Owner directions:** OD-01 to OD-119. **Review log:** DM-01 to DM-142. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (28 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 19 | Nathan, then C5's session | [C5's prompt](../ephemeral/2026-12-28-ac2-b-c5-prompt.md), and then its report | Look for a `claude/**` branch with a C5 section in AC2-B's record, then ask Nathan |

## Next actions

1. **AC2, onboarding to a visible profile:** [the brief](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, approved in DM-135. Three sessions. **AC2-A,** the client, is done ([its record](../testing/evidence/2026-12-27-ac2-a-client.md)). AC2-B, the pages of sign-up, is built ([its record](../testing/evidence/2026-12-27-ac2-b-way-in.md)). C4 was built twice, and build 1 is taken (DM-142). **Now:** C5 ([probes for its verification](../ephemeral/2026-12-28-ac2-b-c5-trial.md)). **Then:** a delta review by a session that built none of the corrections; the merge, on CC6's terms. Before AC2-C's prompt, the brand is asked for four things (its D15; DM-141, CB5). **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
   - **M11** (why commands wait for locks) comes before the next item that adds a server command (DM-134).
2. **Manager records:** PF02 is at revision 1.10, approved in DM-114 and DM-115. Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, on their pages under SV5's row in Notion.

**Carried follow-ups** live in their owning homes: [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (28 December 2026)

- **Open PRs:** PR80, a draft: AC2-B.
- **Remote branches, twelve:** `main` (`80d7118`); `claude/practical-maxwell-nw906f` (App Manager 19's); `claude/dev-manager` (`6de2b5f`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all four beside `main` on `KEEP`; `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`, unmerged); `claude/pensive-hypatia-407okv` (`c8bd515`), `claude/dazzling-fermi-xwwu1j` (`e5d61e2`), `claude/compassionate-clarke-slpkl3` (`80eadb3`), `claude/tender-gauss-jonzdv` (`3dc020f`) and `claude/gifted-keller-2mhqpz` (`10c89f0`), AC2-B's, merged into the manager's; `claude/nifty-faraday-q762nj` (`ea33a43`), C4's build 2, **not merged,** kept until PR80 merges.
