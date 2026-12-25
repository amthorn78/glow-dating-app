# SV3-P — Discovery priorities (Magic-10)

- **Work ID:** SV3-P (PF01 §8, "Server slices"; OD-87).
- **Status: closed, 25 December 2026.** PR71 merged at `412af1c`; [the record](../testing/evidence/2026-12-24-sv3-p-discovery-priorities.md), "The merge: SV3-P is closed", holds the receipt.
- **Brief: revision 4, 25 December 2026, by App Manager 16.** Dev Manager 10 approved the brief with BI1 to BI8 (DM-122, `4a85885`; [report](../continuity/dev-manager/reviews/2026-12-24-dm-122-sv3-p-brief.md)) and, after the exact-head review, the work and its correction with BJ1 to BJ8 (DM-123, `302053a`; [report](../continuity/dev-manager/reviews/2026-12-25-dm-123-sv3-p-review.md)). This revision holds its words as given, and the manager read it whole after they went in, so it needs no further read. DM-123 is D-07's second read too, on its four conditions (BJ8).
- **Owner:** Nathan Amthor, by OD-87 and the order he resumed (OD-49; PF01's stage 1). **Manager:** App Manager 16. **Session:** one, started by Nathan in `Glow App - No Stream` or his Codex environment: no Stream call, no provider, no credential.
- **Starting point:** `main` at `0e3c077` (PR70). Every line cited below was read there.
- **Nathan's decisions:** OD-87, quoted there: *"band-level first, percentile scale, go with your recommendations"*. The record's D1 to D7 are in glow-docs, `docs/ephemeral/CRD-candidate-20-PO-decisions-20261213-v1.0.md`. Here they are written "record D1" and so on. **OD-102 (24 December) replaces part of record D3:** *"Yes a weight of zero in the highest prioritized category hides people"*, both ways.

## Outcome

Today every recommended person is in one band, and chance orders them. After SV3-P a member can say what matters most to them, in the ten categories that HDE compares two people by:

1. for each category, how much it matters (0 to 100) and how much of it they would like (1 to 100, or nothing);
2. which one is their **number one**;
3. recommendations then put the people who fit best first;
4. **two people are hidden from each other when one of them has set to 0 the category that is the other's number one** (OD-102).

Point 4 joins OD-60's rules of who may see whom. Nothing else here changes them.

**This slice shows, stores and logs no band, no fit and no number about another person.** The connection view, which shows bands, is AC3's. Real bands wait for HDE's contract (A01) and P11. Until then the sample adapter makes them up, and says so.

## What the code has today

- **One band for everyone:** `policy.band` answers 0 for each ready pair (`glow_discovery/policy.py:161-170`), and `pages._recommend` sorts by it, then by a value PostgreSQL draws for each candidate (`pages.py:128-158`; `predicates.py:232-236`).
- **The pair read is already there:** up to 100 candidates a batch, one port call each. The port's ready result carries no band (`glow_domain/compatibility.py:63-79`).
- **A refresh is already there:** each save of a "show me" set or a filter raises the account's `preferences_version` (`glow_profiles/operations.py:135`), and a batch built under an earlier one is refused as stale (`pages.py:176-198`).
- **One text says who may see whom:** `glow_discovery/predicates.py`. The batch's selection, each page's recheck and the like's own read all use it, for the viewer and for the candidate. A match, once made, does not depend on it: `glow_chat` reads no preference.
- **HDE's side is ready in its canon.** Reader v2 answers an eligible pair with exactly ten `{id, band}` items in one fixed order, the same both ways, and no number (HDE's PF05 v2.5.9, §5.1.6). The 30/35/25/10 mix still stands (PF01 v1.3.14, §5.3.7).

## Decisions

### D1 — What is stored

- **`DiscoveryPriority`:** one row for each account and category, deleted with the account: `importance` 0 to 100; `level` 1 to 100, or none; `number_one`, true for one category. The database holds the ranges, the ten names, one row a category, at most one number one an account, and that a number one is never at 0. What no single row can show, the writer holds under the account's lock: all ten rows or none, and one number one, at least as high as every other.
- **The number one is the member's own choice,** as in Glow Story ("Every user chooses a #1 category") and the brand's concept. **Its importance must be at least every other's,** so "number one" and OD-102's "highest prioritized" can never mean two categories. The member's choice settles a tie. **Every set names a number one,** so not all ten can be 0. Without that rule a member with no number one could set all ten to 0, hide everyone who has one, and never be hidden (DM-122).
- **"No level" is its own state,** and not importance 0 (record D3, D4). Importance 0 keeps the category out of the fit, and hides (D3). No level only keeps it out of the fit.
- **A member who has set nothing, or has cleared what they set (D7), has no row:** no number one and no 0. The rule hides nobody from them, nor them from anybody. Their read gives each category the starting importance (D4) and no level, so D5's order alone is used. Sign-up asks for none of this.
- **The ten categories are code,** in HDE's order: `harmony`, `heat`, `communication`, `alignment`, `comfort`, `consistency`, `expansion`, `creativity`, `drive`, `balance`. They are HDE's to change, not the console's.

### D2 — The fit

- A level's band: 1 to 30 Cool, 31 to 65 Open, 66 to 90 Warm, 91 to 100 Glow (record §2).
- **Fit = the sum, over the categories that count, of importance × how many bands apart the pair and the level are.** Cool 0, Open 1, Warm 2, Glow 3. Lower comes first. Whole numbers only.
- **A ready pair always has all ten bands,** so no category is ever without one. The port's type refuses a ready result that has not exactly the ten, and any other result that carries a band. `pending`, `unavailable` and `unsupported` keep the meaning they have (SV3's D6): one pair pending or unavailable makes the whole batch so.
- **The fit sorts the batch's candidates, not everyone.** A batch is up to 100 eligible people drawn at random, as now, since each needs a pair read (A07). With more than 100 eligible, a better fit can be outside the batch, and each new batch draws another 100. The P11 plan's "Recommendations from a random 100" takes this up for P11B (DM-122).

### D3 — The zero rule (OD-102)

- **The rule:** if Ana sets Heat to 0, and Heat is Ben's number one, neither sees the other. It holds in recommendations and in broader discovery, on each page's recheck, and when a like is made.
- **Where it goes:** one new condition in `predicates.py`, in `viewer_accepts` and `candidate_accepts`, beside the four fields. So the selection, the recheck and the like cannot disagree. It reads the rows of D1 alone. No band and no pair read is needed.
- **A match already made stays,** as after a change to a "show me" set. A pending like is not removed, and is not shown to anyone.
- **It is no block.** The person it hides can clear or move their own number one, is then seen again, and can be liked. What keeps one person away is a block.
- **It is not a failure of the fail-closed rule:** no row means that the member has set nothing, and so passes. The code says so.
- **Where it comes from:** Glow Story's zero-weight rule, "If you set a weight = 0 for a category, you won't be shown people who have that category as their #1", and HDE's PF14 §11.1, which now governs HDE's dev and admin sampler alone; the meaning of 0 in member discovery is the app's (HDE's PF05 v2.5.9, §4.1.3). Both give one direction. Nathan chose both ways, so nobody likes a person who cannot see them.
- **Nothing else in the priorities leaves people out.** Record D3's "separate control" was the alternative to this rule. Revision 1's form of it, a choice to hide people two bands away, is withdrawn.

### D4 — The setting (OD-60's pattern)

- **`discovery.priorities`,** seeded by a migration of its own with the reason `OD-87`: `ranking` (true), `zero_rule` (true), `starting_importance` (50), `changes_a_day` (10).
- **`ranking` off** orders by D5 alone. Nothing stored changes, and the zero rule stays. It is there because **the band cut holds only while HDE keeps its mix**: if HDE changes it, staff can switch the ranking off at once, and the code follows.
- **`zero_rule` off** makes 0 ignore the category and hide nobody.
- **Fixed limits in code:** `starting_importance` 1 to 100; `changes_a_day` 3 to 50. The categories, the cut and the rule's two directions are not in the console.
- **It joins the selection's settings,** in name order after `consent.onboarding` (SV3's D19), so a publication makes every batch stale, as the others do. A like and a pass take that set's locks too, and gain one. It is not one of the catalog's settings.
- **Its seed's reversal** refuses once a later version exists, and looks again after the pointer's delete (DM-121, BH1).

### D5 — The order within one fit (record D5)

- **A seeded order for each viewer, new each UTC day and for each set of priorities.** A candidate's place is an HMAC under `SECRET_KEY`, with a salt of its own, over the viewer, the day, whether `ranking` is on, the viewer's ten as they are held, and the candidate. It is worked out in Python, as the cursor's is (`glow_discovery/keys.py`), so **neither the key nor a digest made with it enters a statement or a log.** The batch's entries keep the places that come of it, as they keep K2's.
- **This changes DM-61's K2 for recommendations.** K2 drew a new random value for each batch, with no key, because the key would have travelled in the statement. Here it does not. **K2 also said that new draws tell nothing. With real bands they do** (DM-122): someone who asks again and again sees which people never change places, and so where one fit ends and the next begins. One order for one set closes that within a day.
- **The set is in it because one order for the whole day would tell more.** A page with nothing set would show that order, and then one page for each category would show where every band ends. With the set in it, each look at a category costs two changes or more, and changes are counted (D7).
- **The `ranking` switch is in it for the same reason** (DM-123): two pages in one order, with different fits, show where the fits end. In the app alone, a member changes their fits by the ten and staff change them by the switch, and both are in the key. **What goes through HDE is left out until the integration** (OD-104): the viewer's own chart, and HDE's bands and mix, which D2's cut follows. Neither changes today: the sample adapters give an account one chart, and a pair one set of bands, for good. Something stands for both in the key before a real band orders a real member's page ("Carried to P11B").
- **New each day,** so that nobody is last for good.
- **Which 100 are in the batch, and broader discovery's order,** stay PostgreSQL's draw, as K2 has them.

### D6 — The sample bands

`FixtureCompatibilityResult` gains `bands`, set only when ready. The sample adapter works them out from the pair's two references with a hash, the same both ways, in about HDE's mix. They stay marked as made up, in development and test alone. The real adapter is P11B's. No priority is sent to HDE, then or now.

### D7 — The command, the read and the contract

- **`PrioritiesIntent`** (`operation: priorities`) at `POST api/v1/profile/priorities`: the member's expected version, the number one, and all ten categories, keyed by name as `OwnChangeLimits` keys its fields, each with its importance and its level or null. A missing or unknown category, which the contract itself refuses, a number out of range, or a number one that is missing, at 0 or below another is `invalid_request`. **Or null for both, to clear them:** the rows go, and the member is again one who has set nothing. Clearing uses no change, and the limit never refuses it: what a member has said they can always take back, and each new set counts.
- **`OwnPriorities`** at `GET` the same address: the version, the number one or null, and the ten; how many changes are left today and, with none, when the next is possible (`OwnChangeLimit`'s two fields); and whether the order and the zero rule are on (D4), as the catalog gives the age range's direction, so that the screen never says what the server does not do. For its owner only.
- **A limit on changes:** at most `changes_a_day` saves in a UTC day that change one set for another, or give a first one, counted on the preferences row under the account's lock (two columns; no sweep). With none left the answer is `rate_limited`, with OD-64's meaning: not to be repeated, and nothing written.
- **The version is the preferences' own,** shared with the "show me" sets and the filters, as those two share it now. So a save of one makes an open form of another stale.
- **The same set again changes nothing:** no version, no event, no stale batch, and no change used. Every other save raises `preferences_version` and emits `preferences_changed`, as a filter's does. A repeat of one save, or its key used for another, is answered as SV2's commands answer it, and uses no change.
- **It needs a profile,** as the filters do, and no consent of its own.
- **Two new closed payloads,** each joining its union at the end, in F04. Nothing existing changes.
- **No name here is a member's word.** The brand never shows "Magic-10" to members (`brand-foundation.md:99`). Its own concept of this screen is called "Priorities" (`interface.md`, section 9). The words for the ten are AC3's.

### D8 — What others can learn, and what it costs

- **The zero rule tells something.** Someone who sets a category to 0 and looks at who has gone has found people whose number one it is. OD-60 accepted that for the "show me" sets: a viewer who narrows a field "learns it for everyone shown". Someone who moves their own number one, and looks at who comes and goes, has found people who set it to 0. OD-64 weighed that, and set no limit for "looking for", the softest of the four fields. A priority is nearer to that field than to orientation. **Heat may be the exception:** P08 decides whether what a member sets for it is data about sex life, as OD-60 asks of relationship status. No answer and no text ever gives the reason.
- **What answers it is the notice** on the screen (OD-64 (a)'s pattern; AC3). **The limit on changes (D7) does not bound it** (DM-122). Four saves, each with another half of the categories at 0, give the number one of everyone shown, or say that it is the asker's own or none. Ten, each with another number one, give everyone who set any category to 0. Only `zero_rule` off ends it.
- **A viewer can work out bands.** By setting one category at a time, they can read each shown person's band with them, all ten in time. The brand's connection view, which AC3 builds, shows a member the same ten labels on a profile (`interface.md`, 5.1). So what this adds is speed: a whole page at once, with no profile opened. Whether members may see bands at all is A01's question C17.
- **The deeper risk is invented birth details.** Each new set of them gives ten more facts about everyone shown, and enough of them could work back towards a person's chart, and so towards their birth details. One account can use two dates at launch, and today any number of times and places on each, since SV2-L counts the date alone. OD-103 gives it one correction of all three, and then support. Many accounts can use many. And the birth details of a person one knows, typed in as one's own, show that person's bands with everyone shown. All of this is the connection view's risk as much as this slice's.
- **SV3-P cannot prevent that:** ordering by bands is the feature. Its bands are made up, and nothing is served before P11. **What must be in place:** before discovery serves a real member, the notice, the consents' words and P08's decision on Heat; before the app asks HDE for a real member's chart, OD-103's limit; before a real band orders a real member's page, C17's answer, and what stands in the order's key for the viewer's chart and HDE's bands (D5; P11B).
- **Cost:** a change means a fresh page of recommendations, up to 100 pair reads. So does every like and every pass made there, since each uses up its batch (SV3's D9). The limit bounds the changes' share alone, 1,000 a day for one member at launch. What bounds the rest is P11B's, with A07 (DM-122).

## Owned paths

- `services/api/`: `glow_domain/priorities.py` (new), `compatibility.py`, `profile_settings.py`; `glow_profiles/` `operations.py`, `contract.py`, `views.py`, `urls.py`; `glow_discovery/` `pages.py`, `policy.py`, `keys.py`, `predicates.py` and `eligibility.py`; the words alone, where this item makes them untrue or incomplete, in `glow_discovery/__init__.py` ("the tie-break has no key"), `glow_discovery/interactions.py` ("must pass D3 to D5") and `glow_profiles/tx.py` (what the app reads after a `rate_limited`); `glow_persistence/models.py` with migrations 0017 (the table, and the two columns) and 0018 (the seed); `tests/`; `README.md`, if a line of it changes;
- `packages/contracts/`: `production/`, `corpus/`, `tests/`, the README's section for this item; and what `npm run generate` writes in `apps/mobile/src/contracts/generated/`, never by hand;
- `proofs/postgres-ordering/`: the profile, discovery and composed suites with their support, `tests/` and the README's counts;
- the guides: `data-model.md`, `production-contracts.md`, `configuration.md`, and `discovery-fixtures.md`, "The server".

**Not in it:** a screen; the mobile fixtures; HDE, its adapter or any call; a staff route; presets; mutual fit; `CompatibilitySnapshot`; the retention sweep; the workflow; a manager-owned file.

## Carried entries this item takes up (PF02-R30)

- **"Carried to SV3-P",** every point: the touch points (above), the set (D1, D7), the separate control (D3, replaced by OD-102), "no level" (D1), the seed (D5), the defaults (D1, D4), the states without a band (D2), and the boundary (D2, D6).
- **HDE's canon wording is done, by HDE.** That entry had the manager tell Nathan that a route is due. HDE took it on 16 December 2026 (HDE-CRD-0005, S05; PF30.1): its PF01 v1.3.14 and PF14 v3.5.16 now say that member discovery ranking is the app's, at band level.
- **`glow_discovery/policy.py`:** SV5's entry on docstrings that say only the proof's settings name an adapter.
- **`discovery_scan.py`,** if it changes: SV5 C2's entry on a suite that reports 0 held and 0 read.
- **On to later items:** AC2, whether sign-up asks for a number one, which is Nathan's; AC3, the screen, the brand's section on it (below), the notice of D8, the member's words for the ten and for a level, one save for the whole screen, what is said of an empty page, and the ranking ADR; P07, the setting's screen, and what a restriction stops; P08, the table in export and deletion, the consent's words, and Heat (D8); P09, both stores' declarations; P11, what must be in place (D8); P11B, the adapter's mapping (ten bands or a refusal; an ineligible pair; HDE's release against the cut), the random 100 (D2) and what bounds the pair reads (D8); the next change to the workflow, one comment.
- **What the brand already says of this screen** (glow-docs, `docs/brand/interface.md`, section 9; BD-06, 14 November): a concept on paper, with one most important category, a weight for each of the ten in five named steps, and "You will not be shown people who put this first" for 0. **This slice agrees with it.** Two things are newer, and the brand's own process adds them before AC3 is briefed (PF01 §8, "Design system"): the level a member would like (OD-87), and that the hiding goes both ways (OD-102). The number one is also the category that leads the connection view and each card (CV-6), and Harmony leads for a member who has none.

## What in the earlier tests is expected to change

From the manager's trial of D1 to D7 on a copy, without the contract package or a database: about 340 added lines of application code, before most docstrings and the two migrations. With the contract's two payloads on the copy too (DM-122), **sixteen offline tests move:** twelve of the API's 1052, three of the proof's 510 and one of the contract package's 57:

| Test | Why |
|---|---|
| `test_discovery_offline.py` (API): `test_the_ports_states_and_the_bands_order_recommendations` | One band and a drawn tie-break become ten bands, the fit and D5's order |
| The same: `test_the_selection_settings_are_named_in_order_and_versioned_together` | One more setting |
| The same: `test_the_tie_break_is_drawn_in_the_selection_with_no_key` | The statements take one more parameter, the zero rule's switch. It is no key |
| `test_change_limits_offline.py`: `test_the_one_code_is_the_profile_slices_limit_alone` | One more constant refusal under `rate_limited` |
| `test_model_definitions.py`: `test_model_and_migration_state_have_no_drift_without_a_database`, `test_sv2_stage_a_migrations_follow_0004` | A model, two migrations, a setting that 0007 does not hold |
| `test_profile_settings.py`: `test_the_launch_values_are_od60s_and_od61s` | The new setting |
| `test_profiles_offline.py`: `test_every_operation_takes_the_account_row_first`, `test_the_member_routes_are_served_and_no_staff_route` | One command, one route |
| `test_server_settings.py`: `test_every_route_served_is_a_slices_own_or_a_health_route` | 18 profile routes become 19 |
| `test_profile_recompute.py`: `test_only_the_recompute_writes_a_profiles_state` | Its line numbers |
| `test_profile_offline.py` (proof): `test_the_expected_routes_are_the_api_routes` | One route |
| `test_discovery_offline.py` (proof): `test_the_tree_has_only_no_key_account_locks_at_the_seven_sites`, `test_the_tree_is_unchanged` | One more caller of the account's lock |
| `test_profile_contract.py`: `test_every_request_the_routes_take_is_a_contract_definition` | One more request |
| `test_transition_contract.py` (contracts): `test_the_change_limits_are_the_owners_own_and_additive` | It holds the whole list of F04's answers, which gains one at its end |

**In the database suites, by reading:** the case that proves K2 (`random_stable_order`, `discovery_cases.py:936-996`) says that "two batches over the same candidates are ordered differently". For recommendations it becomes the opposite, within a day (D5), and stays for broader discovery. Its check that no statement carries a value made from the key stays, **and its list of values to look for grows:** the new order's derived key (`discovery_support.derived_from_secret_key`, which the other suites' scans use too) and the digests of the case's own people. Without them it would pass and look for neither (DM-122). The policy label `discovery.1.1.1.1.1` gains a number. The suites' members have no priorities, so no earlier case meets the zero rule. The population behind the recorded query plans gains some, or the plans would show the new condition over an empty table. **The concurrency run gains this writer,** so its 21 kinds become 22.

## Acceptance checks

1. For each category, the fit follows D2 at every edge of the cut (30, 31, 65, 66, 90, 91, 100), and the order of a page follows the fit. Importance 0 and no level each add nothing to the fit.
2. A member who set nothing, one with no level anywhere, and `ranking` off each get D5's order alone.
3. **The zero rule, each way round:** with one member's category at 0 and the same category the other's number one, neither sees the other in either collection; after the other member's change, the next page of a batch built before it leaves them out, and after the viewer's own, that page is refused as stale; a like is refused as for any pair no longer eligible. An importance of 1, or another number one, hides nobody. `zero_rule` off shows them again. A match made before stays.
4. Two batches of one viewer over the same people, with the same priorities and `ranking` as it was, have one order within a UTC day and another the next day. Another set that gives the same fits has another order, and so have another viewer and `ranking` off. No statement, parameter or log line holds the key, the key derived from it or a digest made with it.
5. A changed set makes both collections' batches stale; the same set again does not, and writes nothing but the record of the command's own key. A publication of the setting does.
6. A stale version, a reused key, a replay and each malformed set, one with no number one included, are answered as D7 says, with nothing written. Clearing leaves no row, also with no change left, and the member is then answered as one who never set any. The owner's read says when the next change is possible, and which of the two switches is off.
7. The owner alone reads their priorities. No answer, log line, event or results file holds a priority, a band or a fit, but the owner's own answer; the suites' scans look for what can be told from ordinary text, and the record says what cannot.
8. A ready result without exactly the ten bands is refused, and never ranked. No band or fit is stored: the batch keeps places only.
9. The zero rule is the only change to who may see whom: with it off, or with neither member at 0, the answer for every pair is what it was.
10. The database refuses each row that breaks what D1 says it holds, a second number one and a number one at 0 included. The writer refuses what no single row can show. The change limit refuses the save after the last, with nothing written, and allows one again the next UTC day; two at once cannot both take the last. 0018's reversal is refused once a later version exists, with nothing changed.
11. The composed journey sets priorities over HTTP and sees them in its next page's order; the concurrency run passes with the new writer.
12. Every other suite passes; each earlier case that changes is named, with no assertion weakened.

## Review plan

The manager's verification; one full exact-head code and security review with a written threat model (D3 and D8, first of all; what the order tells; what the table tells someone who reads it); any correction (D-07); the Dev Manager's pre-merge read.

## Classification expectation

Full scope: code, two migrations and the contract.

## Sessions

- **Revision 1** (24 December 2026, `41e8640`): the brief, for the Dev Manager's first read as DM-122. Not read: Nathan answered first.
- **Revision 2** (24 December 2026): OD-102. The zero rule, both ways, in the eligibility rule (D3); the member's number one (D1); a limit on changes in a day, built here in place of a gate (D7, D8). Revision 1's choice to leave out people two bands away is withdrawn. It had also said that the brand's concept hides people at 0, without its condition (AM16-22). The manager tried the new form on a copy.
- **DM-122** (24 December 2026, `4a85885`; [report](../continuity/dev-manager/reviews/2026-12-24-dm-122-sv3-p-brief.md)): approved, with BI1 to BI8.
- **Revision 3** (24 December 2026): its words, by script, each old passage found once. The order's key covers the member's own ten (D5); every set names a number one, and a member can clear what they set (D1, D7); the owner's read says when the next change is possible and which switch is off (D7); D8 no longer says that the limit bounds what the zero rule tells; sixteen earlier tests, not fourteen. **One form is the manager's choice,** from the two the report leaves open: the ten are keyed by name, so they have no order to get wrong. The pre-merge read sees it.
- **The session** (24 December 2026): built at `bc9abfa` on `claude/awesome-thompson-wm2tut`, from the prompt's revision 1 (`0add63b`); run of record 51684346034, thirteen of thirteen jobs; profile 98, discovery 76 and composed 54. Verified and merged into the manager branch ([the record](../testing/evidence/2026-12-24-sv3-p-discovery-priorities.md)). It asks whether the order's key should also hold the `ranking` switch: DM-123.
- **The exact-head review** (25 December 2026; [report](../testing/evidence/2026-12-25-sv3-p-review.md)): changes requested. The order's key lacks the `ranking` switch and the viewer's chart, and D8 understates what one account can try. The rest holds. Nathan then limited new birth details to one correction, and left what depends on HDE to the integration (OD-103, OD-104). So the correction, C1, takes the switch, and the chart is carried. The forms went to DM-123.
- **DM-123** (25 December 2026, `302053a`; [report](../continuity/dev-manager/reviews/2026-12-25-dm-123-sv3-p-review.md) and [addendum](../continuity/dev-manager/reviews/2026-12-25-dm-123-od-103-timing.md)): approved, with BJ1 to BJ9.
- **Revision 4** (25 December 2026): its words, by script, each old passage found once. The order's key also holds the `ranking` switch, and D5 says what it leaves out until the integration; the zero rule is no block (D3); D8 speaks of birth details, not dates alone; checks 4 and 5. Nathan has OD-103's limit built before AC2 (OD-105), as an item of its own, SV2-L2 (merged on 25 December 2026, `ff444fc`). **C1** follows, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/412af1c2ba3d852b6b5368632529bf10058ce987/docs/ephemeral/2026-12-25-sv3-p-c1-prompt.md).
- **C1** (25 December 2026): built at `b60c7a0` on `claude/vigilant-ptolemy-yowh17`, from its prompt's revision 1 (`10d49c6`); 37 non-test lines; run of record 51729442269, thirteen of thirteen jobs. Verified and merged into the manager branch.
- **C1's delta review** (25 December 2026; [report](../testing/evidence/2026-12-25-sv3-p-c1-delta-review.md)): approve with nits, three, none a correction. It finds DM-123's first and third conditions to hold.
- **The merge** (25 December 2026): PR71 at `412af1c`. SV3-P is closed.
