# SV3-P — Discovery priorities (Magic-10)

- **Work ID:** SV3-P (PF01 §8, "Server slices"; OD-87).
- **Status: brief, revision 1, 24 December 2026, by App Manager 16,** for the Dev Manager's first read (D-07; DM-122). No prompt is written before it.
- **Owner:** Nathan Amthor, by OD-87 and the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 16. **Session:** one, started by Nathan in `Glow App - No Stream` or his Codex environment: no Stream call, no provider, no credential.
- **Starting point:** `main` at `0e3c077` (PR70). Every line cited below was read there.
- **Nathan's decisions,** quoted in OD-87: *"band-level first, percentile scale, go with your recommendations"*. The record's D1 to D7 are in glow-docs, `docs/ephemeral/CRD-candidate-20-PO-decisions-20261213-v1.0.md`. Here they are written "record D1" and so on.

## Outcome

Today every recommended person is in one band, and chance orders them. After SV3-P a member can say what matters most to them, in the ten categories that HDE compares two people by, and recommendations put the people who fit best first:

1. for each category, how much it matters (0 to 100) and how much of it they would like (1 to 100, or nothing);
2. for each category, if they choose, to leave out people who are far from that;
3. only the order of their own recommendations changes, and who is left out of them. **Who may see whom does not:** that is OD-60's, both ways.

**This slice shows, stores and logs no band, no fit and no number about another person.** The connection view, which shows bands, is AC3's. Real bands wait for HDE's contract (A01) and P11. Until then the sample adapter makes them up, and says so.

## What the code has today

- **One band for everyone:** `policy.band` answers 0 for each ready pair (`glow_discovery/policy.py:161-170`), and `pages._recommend` sorts by it, then by a value PostgreSQL draws for each candidate (`pages.py:128-158`; `predicates.py:232-236`).
- **The pair read is already there:** up to 100 candidates a batch, one port call each. The port's ready result carries no band (`glow_domain/compatibility.py:63-79`).
- **A refresh is already there:** each save of a "show me" set or a filter raises the account's `preferences_version` (`glow_profiles/operations.py:135`), and a batch built under an earlier one is refused as stale (`pages.py:176-198`).
- **HDE's side is ready in its canon.** Reader v2 answers an eligible pair with exactly ten `{id, band}` items in one fixed order, the same both ways, and no number (HDE's PF05 v2.5.9, §5.1.6). The 30/35/25/10 mix still stands (PF01 v1.3.14, §5.3.7).

## Decisions

### D1 — What is stored

- **`DiscoveryPriority`:** one row for each account and category, deleted with the account: `importance` 0 to 100; `level` 1 to 100, or none; `leave_out_far`, false unless chosen. The database holds the ranges, the ten names, one row a category, and that `leave_out_far` needs a level and an importance above 0.
- **"No level" is its own state,** and not importance 0 (record D3, D4). Importance 0 ignores the category. No level leaves it out of the fit whatever its importance.
- **A member who has set nothing has no row.** Their read gives each category the starting importance (D4) and no level. So nothing counts until they choose a level, and D5's order alone is used.
- **The ten categories are code,** in HDE's order: `harmony`, `heat`, `communication`, `alignment`, `comfort`, `consistency`, `expansion`, `creativity`, `drive`, `balance`. They are HDE's to change, not the console's.

### D2 — The fit

- A level's band: 1 to 30 Cool, 31 to 65 Open, 66 to 90 Warm, 91 to 100 Glow (record §2).
- **Fit = the sum, over the categories that count, of importance × how many bands apart the pair and the level are.** Cool 0, Open 1, Warm 2, Glow 3. Lower comes first. Whole numbers only.
- **A ready pair always has all ten bands,** so no category is ever without one. The port's type refuses a ready result that has not exactly the ten, and any other result that carries a band. `pending`, `unavailable` and `unsupported` keep the meaning they have (SV3's D6): one pair pending or unavailable makes the whole batch so.
- **The fit sorts the batch's candidates, not everyone.** A batch is up to 100 eligible people drawn at random, as now, since each needs a pair read (A07). With more than 100 eligible, a better fit can be outside the batch.

### D3 — Leaving people out (record D3's separate control)

- **Recommended:** a choice for each category, off by default. It leaves out of recommendations a person whose band is **two or more** from the member's level. A Glow level keeps Warm and Glow, about 35 in 100 pairs; Warm keeps all but Cool, 70; Open all but Glow, 90; Cool keeps Cool and Open, 65.
- **Recommendations only.** Broader discovery still shows everyone eligible, as it does for an `unsupported` pair today, and asks HDE nothing. The screen says so (AC3).
- **Several at once empty the page quickly:** three categories at Glow keep about 4 in 100, if one category tells nothing of another. An empty page says nothing of the cause (SV3's D8). The app knows the member's own choices, so it can say that they may be the reason.
- **The other forms:** the level's own band only, which at Glow keeps 1 in 10; or no new control now, since a pass, a block and the "show me" sets already leave people out. The second is a smaller slice, and leaves record D3's second half unbuilt.

### D4 — The setting (OD-60's pattern)

- **`discovery.priorities`,** seeded by a migration of its own with the reason `OD-87`: `enabled` (true), `leave_out` (true), `starting_importance` (50).
- **`enabled` off** ignores every member's priorities, the leaving out included, and D5's order alone is used. Nothing stored changes. It is there because **the band cut holds only while HDE keeps its mix**: if HDE changes it, staff can switch the ranking off at once, and the code follows.
- **`leave_out` off** ignores that choice alone.
- **Fixed limits in code:** `starting_importance` is 1 to 100. The categories, the cut and "two bands" are not in the console.
- **It joins the selection's settings,** in name order after `consent.onboarding` (SV3's D19), so a publication makes every batch stale, as the others do. A like and a pass take that set's locks too, and gain one. It is not one of the catalog's settings.
- **Its seed's reversal** refuses once a later version exists, and looks again after the pointer's delete (DM-121, BH1).

### D5 — The order within one fit (record D5)

- **A seeded order for each viewer, new each UTC day.** The key is an HMAC under `SECRET_KEY`, with a salt of its own, over the viewer, the day and the candidate. It is worked out in Python, as the cursor's is (`glow_discovery/keys.py`), so **no key and nothing made from it enters a statement or a log.**
- **This changes DM-61's K2 for recommendations.** K2 drew a new random value for each batch, with no key, because the key would have travelled in the statement. Here it does not. **A fixed order also tells less:** with a new draw each time, someone who asks again and again sees which people never change places, and so where one fit ends and the next begins.
- **New each day,** so that nobody is last for good.
- **Which 100 are in the batch, and broader discovery's order,** stay PostgreSQL's draw, as K2 has them.

### D6 — The sample bands

`FixtureCompatibilityResult` gains `bands`, set only when ready. The sample adapter works them out from the pair's two references with a hash, the same both ways, in about HDE's mix. They stay marked as made up, in development and test alone. The real adapter is P11B's. No priority is sent to HDE, then or now.

### D7 — The command, the read and the contract

- **`PrioritiesIntent`** (`operation: priorities`) at `POST api/v1/profile/priorities`: the member's expected version and all ten categories in order, each with its importance, level or null, and `leave_out_far`. A missing, repeated or unknown category, a number out of range, or leaving out with nothing to compare is `invalid_request`.
- **`OwnPriorities`** at `GET` the same address: the version and the ten. For its owner only.
- **The version is the preferences' own,** shared with the "show me" sets and the filters, as those two share it now. So a save of one makes an open form of another stale.
- **The same set again changes nothing:** no version, no event, no stale batch. Every other save raises `preferences_version` and emits `preferences_changed`, as a filter's does.
- **It needs a profile,** as the filters do, and no consent of its own.
- **Two new closed payloads,** each joining its union at the end, in F04. Nothing existing changes.
- **No name here is a member's word.** The brand never shows "Magic-10" to members (`brand-foundation.md:99`). Its own concept of this screen is called "Priorities" (`interface.md`, section 9). The words for the ten are AC3's.

### D8 — What a viewer can learn, and what it costs

- **Another member learns nothing:** nobody is told that someone set priorities, ranked them or left them out.
- **The viewer can work out bands.** By setting one category at a time, they can read each shown person's band with them, all ten in time. The brand's connection view, which AC3 builds, shows a member the same ten labels on a profile (`interface.md`, 5.1). So what this adds is speed: a whole page at once, with no profile opened. Whether members may see bands at all is A01's question C17.
- **The deeper risk is invented birth dates.** Each gives ten more facts about everyone shown, and enough of them could work back towards a person's chart, and so towards their birth details. One account can use two dates at launch (SV2-L); many accounts can use many. It is the connection view's risk as much as this slice's.
- **SV3-P cannot prevent that:** ordering by bands is the feature. Its bands are made up, and nothing is served before P11. **It becomes a gate, for P11B:** before a real band orders a real member's page, C17 is answered and the number of changes in a day has a limit, on OD-64's pattern.
- **Cost:** each change means new pair reads, up to 100 on the next page. The same gate bounds it (A07).

## Owned paths

- `services/api/`: `glow_domain/priorities.py` (new), `compatibility.py`, `profile_settings.py`; `glow_profiles/` `operations.py`, `contract.py`, `views.py`, `urls.py`; `glow_discovery/` `pages.py`, `policy.py`, `keys.py`, and `predicates.py`, its words only; `glow_persistence/models.py` with migrations 0017 (the table) and 0018 (the seed); `tests/`; `README.md`, if a line of it changes;
- `packages/contracts/`: `production/`, `corpus/`, `tests/`, the README's section for this item; and what `npm run generate` writes in `apps/mobile/src/contracts/generated/`, never by hand;
- `proofs/postgres-ordering/`: the profile, discovery and composed suites with their support, `tests/` and the README's counts;
- the guides: `data-model.md`, `production-contracts.md`, `configuration.md`, and `discovery-fixtures.md`, "The server".

**Not in it:** a screen; the mobile fixtures; HDE, its adapter or any call; a staff route; a limit on changes; mutual fit; `CompatibilitySnapshot`; the retention sweep; the workflow; a manager-owned file.

## Carried entries this item takes up (PF02-R30)

- **"Carried to SV3-P",** every point: the touch points (above), the set (D1, D7), the separate control (D3), "no level" (D1), the seed (D5), the defaults (D1, D4), the states without a band (D2), and the boundary (D2, D6).
- **HDE's canon wording is done, by HDE.** That entry had the manager tell Nathan that a route is due. HDE took it on 16 December 2026 (HDE-CRD-0005, S05; PF30.1): its PF01 v1.3.14 and PF14 v3.5.16 now say that member discovery ranking is the app's, at band level.
- **`glow_discovery/policy.py`:** SV5's entry on docstrings that say only the proof's settings name an adapter.
- **`discovery_scan.py`,** if it changes: SV5 C2's entry on a suite that reports 0 held and 0 read.
- **On to later items:** AC3, the screen, the brand's section on it (below), the member's words for the ten, what is said of an empty page and of broader discovery, and the ranking ADR; P07, the setting's screen; P08, the table in export and deletion, and the consent's words; P11B, D8's gate, and the adapter's mapping (ten bands or a refusal; an ineligible pair; HDE's release against the cut).
- **What the brand already says of this screen** (glow-docs, `docs/brand/interface.md`, section 9; BD-06, 14 November). It is a concept on paper, older than OD-87: one most important category, five named steps for importance, and a weight of 0 that **leaves people out**. OD-87 decides that 0 ignores the category. The brand rewrites that section in its own process before AC3 is briefed (PF01 §8, "Design system"). Two points hold: 0 to 100 can carry the five steps; and with priorities in scope, the connection view and each card lead with **the member's most important category** (CV-6). The app works that out from `OwnPriorities`: the highest importance, and HDE's order on a tie, so Harmony for a member who has set nothing.

## What in the earlier tests is expected to change

From the manager's trial of D1 to D7 on a copy, without the contract package or a database: about 320 added lines of application code, before docstrings and the two migrations. **Twelve offline tests move,** nine of the API's 1052 and three of the proof's 510:

| Test | Why |
|---|---|
| `test_discovery_offline.py` (API): `test_the_ports_states_and_the_bands_order_recommendations` | One band and a drawn tie-break become ten bands, the fit and D5's order |
| The same: `test_the_selection_settings_are_named_in_order_and_versioned_together` | One more setting |
| `test_model_definitions.py`: `test_model_and_migration_state_have_no_drift_without_a_database`, `test_sv2_stage_a_migrations_follow_0004` | A model, two migrations, a setting that 0007 does not hold |
| `test_profile_settings.py`: `test_the_launch_values_are_od60s_and_od61s` | The new setting |
| `test_profiles_offline.py`: `test_every_operation_takes_the_account_row_first`, `test_the_member_routes_are_served_and_no_staff_route` | One command, one route |
| `test_server_settings.py`: `test_every_route_served_is_a_slices_own_or_a_health_route` | 18 profile routes become 19 |
| `test_profile_recompute.py`: `test_only_the_recompute_writes_a_profiles_state` | Its line numbers |
| `test_profile_offline.py` (proof): `test_the_expected_routes_are_the_api_routes` | One route |
| `test_discovery_offline.py` (proof): `test_the_tree_has_only_no_key_account_locks_at_the_seven_sites`, `test_the_tree_is_unchanged` | One more caller of the account's lock |

**In the database suites, by reading:** the case that proves K2 (`random_stable_order`, `discovery_cases.py:936-996`) says that "two batches over the same candidates are ordered differently". For recommendations it becomes the opposite, within a day (D5), and stays for broader discovery. Its checks that no statement carries the key, or anything made from it, stay. The policy label `discovery.1.1.1.1.1` gains a number. **The concurrency run gains this writer,** so its 21 kinds become 22.

## Acceptance checks

1. For each category, the fit follows D2 at every edge of the cut (30, 31, 65, 66, 90, 91, 100), and the order of a page follows the fit. Importance 0 and no level each change nothing.
2. A member who set nothing, one with every importance 0, and `enabled` off each get D5's order alone.
3. `leave_out_far` leaves out a band two or more away and no nearer one, from recommendations alone; broader discovery still shows that person; `leave_out` off shows them again.
4. Two batches of one viewer over the same people have one order within a UTC day and another the next day. Two viewers' orders differ. No statement, parameter or log line holds the key, the seed or anything made from them.
5. A changed set makes both collections' batches stale; the same set again does not, and writes nothing. A publication of the setting does.
6. A stale version, a reused key, a replay and each malformed set are answered as D7 says, with nothing written.
7. The owner alone reads their priorities. No answer, log line, event or results file holds a priority, a band or a fit, but the owner's own answer; the suites' scans look for what can be told from ordinary text, and the record says what cannot.
8. A ready result without exactly the ten bands is refused, and never ranked. No band or fit is stored: the batch keeps places only.
9. Eligibility is untouched: for every pair, who may see whom is what it was, whatever either has set.
10. The database refuses each value D1 excludes. 0018's reversal is refused once a later version exists, with nothing changed.
11. The composed journey sets priorities over HTTP and sees them in its next page's order; the concurrency run passes with the new writer.
12. Every other suite passes; each earlier case that changes is named, with no assertion weakened.

## Review plan

The manager's verification; one full exact-head code and security review with a written threat model (D8, first of all; what the order tells; what the table tells someone who reads it); any correction (D-07); the Dev Manager's pre-merge read.

## Classification expectation

Full scope: code, two migrations and the contract.

## Sessions

- **Revision 1** (24 December 2026): the brief, for the Dev Manager's first read as DM-122.
