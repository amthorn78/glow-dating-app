# Current handoff — App Manager 19 to App Manager 20 (29 December 2026; AC2-B is merged, and the brand is asked for what AC2-C lacks)

This file only routes: the current item, what happens next and who waits on whom. Each fact lives in one home, listed in the [documentation map](../README.md); earlier handoffs are in `docs/continuity/history/`.

- **Process:** Nathan's manual relay ([manager workflow](../planning/manager-workflow.md)), with the [Dev Manager](../planning/dev-manager.md) as second-layer reviewer (OD-25). Standing directions: the [owner-direction register](owner-directions.md). A new manager starts from the [start procedure](../planning/start-prompts/next-manager.md) and reads [GAPP-PF02](../pf-canon/GAPP-PF02-Manager-Practice-Rules.md) before the [mistakes log](manager-mistakes.md).

## Now

- **Manager: App Manager 20,** created by App Manager 19 (OD-120). It pushes `claude/practical-maxwell-nw906f`, on `KEEP`. App Manager 19 (`session_01Q789tzHbvoLwYiC3T6WZA5`) then pushes and edits nothing.
- **Dev Manager 10** (`session_01Q789u3Thy92QpBas6FG4Te`; OD-101; start note `ab2ed77`) holds `claude/dev-manager`; Nathan carries each consultation. Labels from CE.
- **Never ask Nathan to perform a GitHub operation** (OD-58); a seeming re-run goes to the Dev Manager first (OD-32). Sessions read GitHub with the GitHub tools where they have them, otherwise `gh api` REST, read only.
- **`main`** is at `e74d376` (PR80: AC2-B, the pages of sign-up); its run passed. D-07: the Dev Manager reads a code item at its brief and before its merge; D-06: one Markdown-only item may run beside a code item.
- **Standing context:** OD-77 (no cost now), OD-78 (the whole system first), OD-79 (HDE's PostgreSQL; Railway to analyze), OD-80 and OD-104 (no HDE design decision; what waits for the integration is not made final), OD-81 and OD-110 (both old repositories deprecated), **OD-115 (Glow is a connection system, not only a dating app)**; the repository public (OD-51).
- **The order** (PF01 1.26): stage 1: AC2, AC3, then P07.2, P07.3, P08.1, P08.2, P09.1; stage 2, integration (Nathan starts it); stage 3, business set-up and release. The Railway analysis (once authorized) and M09-R may run beside a code item (D-06).
- **Done:** P00 to P05 (fixtures), M01 to M09, A01-R, P06.1, P06.DB, P06.2, P09.3a, P06.2-F, P06.3, SV1 to SV5, SV2-R, SV2-L, SV3-P, SV2-L2, AC1, SV2-S, M10, AC2-A, AC2-B.
- **Owner directions:** OD-01 to OD-120. **Review log:** DM-01 to DM-143. **Linear (OD-29).** Every prompt names its environment (OD-36) and glow-docs as attached (OD-74).

## Waiting checkpoint (29 December 2026)

| Who waits | On whom | For what | If nothing arrives |
|---|---|---|---|
| App Manager 20 | Nathan and the brand's session | [The third request](../ephemeral/2026-12-29-brand-what-ac2-c-lacks-prompt.md), given to Nathan at `71bbbea`. The session list shows "Glow brand session three" (`session_01Q789u3nyM4LJdFS5vtwbPp`) since 20:43 UTC. Its report, which will name App Manager 19 | AC2-C's prompt waits. Ask Nathan; nothing else runs |

## Next actions

1. **AC2, onboarding to a visible profile:** [the brief](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, approved in DM-135. **AC2-A,** the client, is done ([its record](../testing/evidence/2026-12-27-ac2-a-client.md)). **AC2-B,** the pages of sign-up, is done ([its record](../testing/evidence/2026-12-27-ac2-b-way-in.md)). **Now:** the brand's third request; its part A comes before AC2-C's prompt. **Then:** its words, read in glow-docs at the merged commit; and AC2-C, the member's own page. Its brief is approved, so no read comes before the prompt; what it takes up is in the carried-items file. The walks' and the tests' own points come before AC2-C's. **Binding:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
   - **M11** (why commands wait for locks) comes before the next item that adds a server command (DM-134).
2. **Manager records:** PF02 is at revision 1.10; R54's two new sentences wait for the next consultation (the review log, "What the next consultation holds"). Still to do: the status log's move (M09 (b)); R-07, R-10, R-26, R-28. **Kept out of the public repository:** what DM-109, DM-110, DM-126 and AC1-B's review withheld, on their pages under SV5's row in Notion.

**Carried follow-ups:** [`carried-to-later-items.md`](../planning/carried-to-later-items.md), the P11 plan, the review log's "Deferred conditions".

## Branches and PRs (29 December 2026)

- **Open PRs:** none.
- **Remote branches, seven:** `main` (`e74d376`); `claude/practical-maxwell-nw906f`; `claude/dev-manager` (`6ae4d82`, merged); `claude/fervent-cannon-68k6t6` (`7096b40`, frozen) and `claude/magical-wozniak-yfmmx2` (`73f50f5`, frozen), all four beside `main` on `KEEP`; and two that are not merged: `revert-62-claude/fervent-cannon-68k6t6` (`8c9a264`) and `claude/nifty-faraday-q762nj` (`ea33a43`), C4's build 2, which nothing needs any more.
