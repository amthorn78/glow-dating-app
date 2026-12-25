# SV3-P: the discovery priorities (evidence)

- **Work item:** SV3-P ([brief](../../planning/sv3-p-discovery-priorities.md), revision 3; [DM-122](../../continuity/dev-manager/reviews/2026-12-24-dm-122-sv3-p-brief.md); OD-87; OD-102).
- **What it does:** on the server, a member can say for each of ten categories how much it matters, how much of it they would like, and which one is their number one. Recommendations then put the people who fit best first. Two people are hidden from each other when one of them has set to 0 the category that is the other's number one.
- **Nothing here is served to a member before P11.** The routes run only under the proof's settings and in the composed server, which runs in development and test alone. Every band is made up. No provider, no HDE call, no stored credential.
- **The evidence of record** is the CI run on the code head, below. Every local database run is iteration.

## The session

- **The prompt:** SV3-P's implementation prompt, revision 1, from `0add63b5350752f211eb227b2e703f992c0cfb1e` of `claude/practical-maxwell-nw906f`, started by Nathan.
- **The branch:** `claude/awesome-thompson-wm2tut`, this session's own, in place of the prompt's `claude/sv3-p`, as the prompt allows. Its name matches `claude/**`, so the Foundation workflow runs on its pushes.
- **The code head:** `bc9abfa8f6e6972cd052faba3b72b01d15e92721`. The records commit (this file alone) follows the run of record.

| Commit | What |
|---|---|
| `96700d1c` | Part 1: the priorities' table, their setting and its seed |
| `355bb0b7` | Part 2: the ten bands, the cut and the fit |
| `b03e5a5f` | Part 3: the command, the owner's read and the contract |
| `f2620597` | Part 4: the zero rule, both ways |
| `a763b660` | Part 5: recommendations in the order of the member's fit |
| `e6b12936` | Part 5: the member's own ten are read once for a selection, not once a candidate |
| `ab677769` | Part 6: the profile, discovery and composed suites' cases |
| `1165b080` | Part 6: the guides |
| `bc9abfa8` | Part 6: the discovery suite's words name the order's key |

## Where it ran

- **The environment, names only.** None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` was present, and no name beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN` and `GH_NO_UPDATE_NOTIFIER`. No value was read, printed or passed on, but for the GitHub client's own use of its token.
- **Every repository command** ran in an environment that began empty (`env -i`), with only its own variables. An install also had the proxy and CA variables, by name.
- **Versions:** Python 3.12.14, Node 24.19.0, npm 11.9.0.
- **The start gate:** the checkout was shallow and was unshallowed. `HEAD` was `0add63b`; that commit was on the live manager branch; PR70's merge was present; no path but Markdown differed from `main` at `0e3c077`; no owned path had moved on the live branch; and no SV3-P record existed.

## What was built, and why

### Part 1. The table, the setting and their migrations (D1, D4)

- **`DiscoveryPriority`** (`glow_persistence/models.py`, migration 0017): one row for each account and category, deleted with the account. PostgreSQL holds the ten names, the ranges, one row a category, at most one number one an account, and that a number one is never at 0.
- **Two columns on the preferences row,** `priority_day` and `priority_changes`. A constraint holds that both are set or neither is.
- **`discovery.priorities`** (`glow_domain/profile_settings.py`): a closed schema, its launch default, its reason `OD-87`, and two fixed limits, each refused under a name of its own. It is not one of the catalog's settings.
- **The seed** (migration 0018): a literal copy of the default, held equal to it by a test. **Its reversal looks twice:** before it changes anything, and again after the pointer's delete, which waits for a publication that holds the pointer.
- Both migrations are pinned by their SHA-256 (`9fb1b709…` and `2a1d515e…`).

### Part 2. The ten bands and the fit (D2, D6)

- **`glow_domain/priorities.py`** is pure: the names, the bands, the cut, the fit, and the rule of a whole set. A test holds that it reads no storage, no setting and no clock.
- **The port's type** refuses a ready result without exactly the ten, and any other result with a band. **Given the ten in another order, it does not refuse: it holds them in HDE's order.** Each band carries its name, so the order it came in says nothing.
- **The sample bands** are a hash of the pair's two references, the same both ways. Over 20,000 pairs the mix was Cool 30.1, Open 34.8, Warm 25.2 and Glow 10.0 in 100. They exist only on a result whose source is `fixture`, and that result's printed form leaves them out.

### Part 3. The command, the read and the contract (D7)

- **`set_priorities`** follows `set_filters`: the account row, the setting's pointer, the preferences row. It checks a repeat of the key, the version, the set's own rules, the same set, and the limit last. Clearing skips the limit alone.
- **`OwnPriorities`** asks the writer's own function what is left, so the read and the command cannot differ.
- **The contract changed in one commit:** two payloads and the three definitions they share, both unions at their ends, F04, `openapi.json`, 115 corpus cases, the tests, the README and the generated files. The schema's diff is additions only.

### Part 4. The zero rule (D3)

- **`predicates.spares(x, y)`** is the only text of the rule, in one direction. `viewer_accepts` asks it one way and `candidate_accepts` the other, so the selection, the recheck and the like share it. A test counts it in every statement, and another holds that no other module reads anyone's priorities but their owner's.
- **A change and a like at the same moment:** the like locks both accounts and the command locks its own. The concurrency case holds the target's save at its commit, once for each direction of the rule, sees the like wait for it, and sees the like refused.

### Part 5. The order (D5)

- **`keys.order`**: an HMAC under `SECRET_KEY`, with a salt of its own, over one JSON list of the viewer, the day, the ten as held and the candidate. JSON marks where each part ends, so no two inputs give one message.
- **The ten come in the selection's own statement,** under the account lock that `pages.create` holds from its first statement. So the zero rule, the order and the batch's `preferences_version` are of one moment.
- **They are read once a selection** (`MATERIALIZED`). PostgreSQL had folded the small query into the join and run it again for each candidate, about 26 ms of 116 on the plans' population.
- **`ranking` off** gives each ready pair one fit. Every pair is still asked for.
- `policy.band` is gone, and so are the words that said recommendations' order has no key.

### Part 6. The proof and the guides

- **The profile suite** gains seven cases (`sv3p.`), **the discovery suite** six (`priority_cases.py`: `zero_rule.` and `priorities.`), and **the composed suite** none of its own: its journey sets priorities over HTTP and follows their order, and its concurrency run gains a 22nd kind of write.
- **The discovery cases read the brief's cut and fit a second time,** apart from the app's own functions, and hold the pages to that reading.
- **Time:** no case waits. The limit's case moves the row's own day in the disposable database, and says so. The order's case gives the page another day.
- **The guides:** `data-model.md`, `production-contracts.md`, `configuration.md`, `discovery-fixtures.md` and the two READMEs.

## Each number, and its reason

| Number | Value | The console's range | Reason |
|---|---|---|---|
| The cut | 30, 65, 90 | in code | HDE's mix, 30/35/25/10. It holds only while HDE keeps it, so staff can switch the ranking off (D2, D4) |
| Bands apart | 0 to 3 | in code | Cool 0, Open 1, Warm 2, Glow 3 (D2). The largest fit is 10 × 100 × 3 = 3,000 |
| Importance | 0 to 100 | in code | OD-87's percentile scale. 0 is OD-102's |
| Level | 1 to 100, or none | in code | The same scale. "No level" is a state of its own (D1) |
| Where each importance starts | 50 | 1 to 100 | D4. Never 0, which would hide people from a member who chose nothing |
| Changes in a UTC day | 10 | 3 to 50 | D4 and D7. It bounds haste and a share of the cost, not what the zero rule tells (D8) |
| `changes_left`'s ceiling in the contract | 100 | in the schema | `OwnChangeLimit`'s own, by reference, above any setting |
| Candidates a batch | 100 | in code | Unchanged (SV3's D7) |

## Each acceptance check

| Check | On the database | Offline |
|---|---|---|
| 1. The fit at every edge, and a page in its order | `priorities.a_page_follows_the_fit` | `FitTests`; `RankingTests` |
| 2. D5's order alone | `priorities.a_page_follows_the_fit` (no level, a level at 0, nothing set, `ranking` off) | `FitTests`; `RankingTests` |
| 3. The zero rule, each way round | `zero_rule.hides_both_ways_in_both_collections`, `zero_rule.at_the_recheck_and_at_the_like`, `concurrency.changes_during_a_like_are_seen` | `ZeroRuleTests` |
| 4. One order a day for one set | `priorities.one_order_a_day_for_one_set`, `pages.random_stable_order` | `OrderKeyTests` |
| 5. What makes a batch stale | `priorities.a_save_makes_both_batches_stale`, `sv3p.a_whole_set_is_saved_read_and_cleared` | `CommandTests` |
| 6. Each refusal, a clearing, and the read | `sv3p.each_malformed_set_is_refused_with_nothing_written`, `sv3p.the_limit_counts_a_utc_day_and_never_holds_a_clearing`, `sv3p.a_publication_applies_at_once_within_the_fixed_limits` | `WholeSetTests`; `CommandTests`; `LimitTests` |
| 7. The owner alone | `sv3p.a_whole_set_is_saved_read_and_cleared`; the four suites' value scans | `SampleBandTests`; `test_no_log_line_carries_a_value`; the contract's `SV3PContractTests` |
| 8. Exactly the ten, and none stored | `priorities.a_page_follows_the_fit` | `ReadyResultTests` |
| 9. The only change to who may see whom | `zero_rule.is_the_only_change_to_who_may_see_whom`: 42 ordered pairs, with the rule on, off, and before anyone set anything | none: it needs a database |
| 10. The table, the writer, the limit and the reversal | `sv3p.malformed_direct_writes_are_refused`, `sv3p.two_saves_at_once_take_the_last_change`, `sv3p.the_settings_reversal_is_refused_once_a_later_version_exists` | `test_model_definitions.py`, its three `sv3p` tests |
| 11. The composed journey and the concurrency run | `journey.two_members_to_a_match`, `storm.every_writer_at_once_and_no_deadlock` | `test_composed_commands.py` |
| 12. Every other suite | The run of record, below | The run of record |

The offline classes are in `services/api/tests/`: `test_priorities.py`, `test_priorities_offline.py` and `test_discovery_offline.py`.

**What the scans cannot tell from ordinary text (check 7).** The scans look for a member's set in each form the code could print that ordinary text cannot hold: a category with its numbers, as the command's and the answer's JSON, as the row the selection brings and as Python prints them; the number one beside its name; and a band as Python prints it. They look for each digest that a case works out, and for the order's derived key, too. **They cannot tell** a band's bare number (0 to 3), a fit, an importance or a level alone, or a category's name alone. For those the evidence is by reading: `test_no_log_line_carries_a_value` allows a log line in `glow_discovery` only a reason code, `glow_profiles` logs only a refusal's code (`views.py`), and the new codes name no category and no number.

## What the change touches: this session's search, and each earlier test changed

**The search.** Every reader of `SELECTION_SETTINGS`, `ALL_SETTINGS`, `TIE_BREAK`, `policy.band` and `FixtureCompatibilityResult`; every statement built from `viewer_accepts` and `candidate_accepts`; every caller of the account's lock; every test that lists the settings, the routes, the models, the migrations, the reason codes or the kinds of command; every place that keys something with `SECRET_KEY`; every scan's list of values; and every guide that counts the settings, the kinds or the cases. It found nothing outside the owned paths that had to change, and two docstrings there that are incomplete ("Limits and deviations").

**One earlier list changed that neither the brief's table nor the prompt's names:**

- **`COMMAND_OPERATIONS`** (`profile_cases.py`), which `digests.keyed_and_not_reproducible_without_the_key` compares with the kinds of command it found: it gains `priorities`, the brief's own word for the operation. The prompt puts the new command into `pointers.one_order_in_every_transaction`, which runs before it and leaves such a record. **The check is wider, not weaker:** the new command's stored digest is now held to be keyed too. The assertion itself did not change. It is about how a member's request is kept, so the manager should look at this one.

**The brief's sixteen,** each for the brief's reason, and no other offline test but the pinned counts below:

| Test | What changed |
|---|---|
| `test_discovery_offline.py` (API), three | The ranking test follows the ten bands, the fit and D5's order; one more setting; one more parameter, the zero rule's switch |
| `test_change_limits_offline.py`, one | One more constant refusal, `change_limit:priorities` |
| `test_model_definitions.py`, two | One more model, two migrations, and a setting that 0007 does not hold |
| `test_profile_settings.py`, one | The new setting |
| `test_profiles_offline.py`, two | One command and one route, in the lists that the tests read |
| `test_server_settings.py`, one | 18 profile routes become 19 |
| `test_profile_recompute.py`, one | Its line numbers |
| `test_profile_contract.py`, one | One more request |
| `test_profile_offline.py` (proof), one | One route, in the list that the test reads |
| `test_discovery_offline.py` (proof), two | One more caller of the account's lock |
| `test_transition_contract.py`, one | F04's answers gain one at the end |

**The prompt's own table:** the three pinned plans (91 to 98, 70 to 76, and the composed suite's 54, whose list of named checks gains `SV3-P 11`) and the concurrency run's 21 kinds, now 22. `test_the_server_decides_every_corpus_case_as_the_contract_does` did not change.

**In the database suites,** each named by the brief or the prompt:

- **`pages.random_stable_order`:** each collection now makes two batches. For broader discovery the old assertion stands, word for word. For recommendations two batches have one order, the keyed one. Every other check is made for both. The list of values to look for gains the order's derived key and the digests of the case's own people.
- **`concurrency.changes_during_a_like_are_seen`:** two saves of the target's priorities, one for each direction of the rule.
- **`pointers.one_order_in_every_transaction`:** the new command and the new read.
- **The plans' case:** two in three of its 1,000 members hold priorities, each with a number one and two categories at 0, and so does the viewer.
- **`journey.two_members_to_a_match`:** two more members arrive, so that there is an order to see.
- **`constraints.batch_writes_are_refused`:** the label on its harness row gains a number, as the real one did.

## Carried entries

- **Taken:** `glow_discovery/policy.py`'s part of ER-15, the docstring that said only the proof's settings name an adapter.
- **Left:** `discovery_scan.py`'s, on a suite that reports 0 held and 0 read, since that file did not change. `glow_discovery/conf.py`'s part of ER-15, since that file is outside the owned paths.

## The zero rule on PostgreSQL

**It worked as D3 says at its first run** (local, PostgreSQL 16.16), with no change to its text since. The plans' case then ran it over 1,000 members, two in three holding ten rows each. In the run of record (PostgreSQL 17.11):

| Statement | Time | The number one's index, times read | The other's row by category, times read |
|---|---|---|---|
| Selection, recommendations | 39.7 ms | 1,000 and 866 | 1,000 and 532 |
| Selection, broader | 35.8 ms | 900 and 766 | 900 and 465 |
| Recheck, a page of 50 | 2.9 ms | 51 and 51 | 51 and 31 |
| The like's pair read | 0.2 ms | 1 and 1 | 1 and none |
| The viewer's own read | 0.06 ms | none | none |

Each pair of numbers is the two directions.

- **What the plans show of the new condition.** For each pair and direction it is two index scans of `glow_persistence_discoverypriority`, one row at most each: `discovery_priority_one_first` finds the one member's number one, and then, only where there is one, `discovery_priority_category` finds the other's row of that category. Neither reads the whole table, so 0017 adds no index for the rule. The table's other index is the foreign key's, on the account, which the viewer's own read uses.
- **The viewer's own ten** are read once a selection, by the account's index.
- These are measurements of one disposable setup, and no claim of capacity.

## The reversals

Each in a copy of the tree, one change at a time. **All 48 are seen,** 47 of them at the first try. The offline tests named are the API's, but for the order's key left off the list, which is the proof's. The database column is a local run of the named cases. They ran before the last commit, which changes only words and a label.

**The one that was not:** "the read answers for another member". The case's other member had set nothing, and was read after the first had cleared their set, so a read of everyone's rows looked the same. The case now has two members who hold different sets at the same time, and fails on that change.

| Reversal | Offline | On the database |
|---|---|---|
| Cut 30 off by one | `test_a_level_falls_in_its_band_at_every_edge_of_the_cut` `test_the_fit_is_importance_times_the_bands_apart_in_each_category` ('COOL' != 'OPEN') | — |
| Cut 65 off by one | `test_a_level_falls_in_its_band_at_every_edge_of_the_cut` `test_the_fit_is_importance_times_the_bands_apart_in_each_category` ('WARM' != 'OPEN') | — |
| Cut 90 off by one | `test_a_level_falls_in_its_band_at_every_edge_of_the_cut` `test_the_fit_is_importance_times_the_bands_apart_in_each_category` ('GLOW' != 'WARM') | `priorities.a_page_follows_the_fit`: the best fit first, over every page |
| Fit without the importance | `test_importance_0_and_no_level_each_add_nothing` (3 != 0) | `priorities.a_page_follows_the_fit`: the best fit first, over every page |
| No level taken as a level | `test_importance_0_and_no_level_each_add_nothing` (100 != 0) | `priorities.a_page_follows_the_fit`: the best fit first, over every page |
| The higher fit first | `test_the_ports_states_and_the_bands_order_recommendations` (False is not true) | `priorities.a_page_follows_the_fit`: the best fit first, over every page |
| A ready result with nine bands | `test_a_ready_result_has_exactly_the_ten` (ValueError not raised) | — |
| An unsupported result with ten | `test_no_other_result_carries_a_band` (ValueError not raised) | — |
| Zero rule: viewer direction left out | `test_the_rule_is_one_function_asked_once_in_each_direction` (Lists differ: [0, 0] != [1, 0]) | `zero_rule.hides_both_ways_in_both_collections`: a 0 on the other's number one hides both ways |
| Zero rule: candidate direction left out | `test_the_rule_is_one_function_asked_once_in_each_direction` (Lists differ: [0, 0] != [1, 0]) | `zero_rule.hides_both_ways_in_both_collections`: a 0 on the other's number one hides both ways |
| Zero rule left out of the selection | `test_the_rule_is_one_function_asked_once_in_each_direction` ({'SELECTION': [0, 0], 'RECHECK': [1, 1], 'PAIR': [1, 1],[35 chars], 0]} != {'SELECTION'...) | `zero_rule.hides_both_ways_in_both_collections`: the page and the trusted adapter agree |
| Zero rule left out of the recheck | `test_the_rule_is_one_function_asked_once_in_each_direction` ({'SEL[24 chars]K': [0, 0], 'PAIR': [1, 1], 'VIEWER': [0, 0], [16 chars], 0]} != {'SEL[2...) | `zero_rule.at_the_recheck_and_at_the_like`: recommendations: the next pages leave out each of the two, and no one else |
| Zero rule left out of the like's read | `test_the_rule_is_one_function_asked_once_in_each_direction` ({'SEL[28 chars][1, 1], 'PAIR': [0, 0], 'VIEWER': [0, 0], 'UNCONSUMED': [0, 0]} != {'SEL...) | `concurrency.changes_during_a_like_are_seen`: the target's number one, at 0 for the actor: the like sees it and is refused, stale_version (applied); `zero_rule.at_the_recheck_and_at_the_like`: a like of a pair no longer eligible: answers 409 |
| Zero rule at an importance of 1 | `test_the_rule_is_one_function_asked_once_in_each_direction` ('(NOT[195 chars]er_one AND z.account_id = x.account_id AND z.importance <= 1))' != '(NO...) | `zero_rule.hides_both_ways_in_both_collections`: an importance of 1 hides nobody |
| Zero rule on the highest category | `test_nothing_outside_the_predicates_reads_the_priorities_of_another` `test_the_rule_is_one_function_asked_once_in_each_direction` ({'glow_discovery/predicates.py': 4, 'glow_profiles/operations.py': 5} != {'glow_discove...) | `zero_rule.hides_both_ways_in_both_collections`: a category only as high as the number one hides nobody |
| Zero rule: its switch turned round | — | `zero_rule.hides_both_ways_in_both_collections`: a 0 on the other's number one hides both ways |
| A save with no number one | `test_each_broken_set_is_refused_by_a_code_that_names_no_value` `test_the_server_decides_every_case_one_change_away_as_the_contract_does` (None != 'no_number_one') | `sv3p.each_malformed_set_is_refused_with_nothing_written`: a broken set: answers 400 |
| A number one at 0 | `test_each_broken_set_is_refused_by_a_code_that_names_no_value` ('number_one_below_another' != 'number_one_at_zero') | `sv3p.each_malformed_set_is_refused_with_nothing_written`: a broken set: answers 400 |
| A number one below another | `test_each_broken_set_is_refused_by_a_code_that_names_no_value` (None != 'number_one_below_another') | `sv3p.each_malformed_set_is_refused_with_nothing_written`: a broken set: answers 400 |
| The limit judged before the version | `test_each_refusal_writes_nothing_and_comes_in_its_order` (Lists differ: [['refused', 'change_limit:priorities'], []] != [['no_change', ''], ['rec...) | — |
| The limit judged before the same set | `test_each_refusal_writes_nothing_and_comes_in_its_order` (Lists differ: [['refused', 'change_limit:priorities'], []] != [['no_change', ''], ['rec...) | `sv3p.the_limit_counts_a_utc_day_and_never_holds_a_clearing`: the same set, none left: answers 200 |
| A repeat uses a change | `test_each_refusal_writes_nothing_and_comes_in_its_order` (Lists differ: [['replayed', ''], ['save']] != [['replayed', ''], []]) | `sv3p.each_malformed_set_is_refused_with_nothing_written`: a repeat of one save answers as it did |
| A clearing uses a change | `test_clearing_uses_no_change_is_never_refused_for_the_limit_and_leaves_no_row` (Lists differ: [['ap[30 chars]e', 'save', 'bump', 'event', 'record'], {}, 5, '2026-12-24...) | `sv3p.a_whole_set_is_saved_read_and_cleared`: clearing uses no change and gives none back; `sv3p.the_limit_counts_a_utc_day_and_never_holds_a_clearing`: and none of the three uses a change |
| A clearing refused for the limit | `test_clearing_uses_no_change_is_never_refused_for_the_limit_and_leaves_no_row` (Lists differ: [['refused', 'change_limit:priorities'], [],[328 chars]', 3] != [['applie...) | `sv3p.the_limit_counts_a_utc_day_and_never_holds_a_clearing`: a clearing, none left: answers 200 |
| A clearing leaves a row | `test_a_set_is_written_whole_with_its_version_event_and_record` `test_each_refusal_writes_nothing_and_comes_in_its_order` `test_the_same_set_again_writes_nothing_but_the_keys_record` | `sv3p.a_whole_set_is_saved_read_and_cleared`: nothing set again |
| The count kept from one day to the next | `test_ten_changes_pass_in_a_day_and_the_next_waits_for_the_next_utc_day` `test_the_read_says_what_the_next_command_meets` (Lists differ: [['refused', 'change_limit:priorities'], ['2026-12-24', 10]] != [['applie...) | `sv3p.the_limit_counts_a_utc_day_and_never_holds_a_clearing`: the next day has ten again |
| The count read before the account's lock | `test_every_operation_takes_the_account_row_first` ('early = Preferences.objects.filter(account_id=account_id).first()' != 'lock_account(tx...) | `sv3p.two_saves_at_once_take_the_last_change`: the second is refused by the limit |
| The next change's time a day early | `test_the_read_says_what_the_next_command_meets` (Lists differ: [{'ch[85 chars] {'changes_left': 0, 'next_change_at': '2026-12-24T00:00:0...) | `sv3p.the_limit_counts_a_utc_day_and_never_holds_a_clearing`: none is left until midnight, UTC |
| The read answers for another member | — | `sv3p.a_whole_set_is_saved_read_and_cleared`: another member's is still not set |
| Ranking read the wrong way round | `test_the_priorities_read_as_the_owner_holds_them_or_as_they_start` ({'kin[574 chars], 'next_change_at': None}, 'ranking': False, 'zero_rule': True} != {'ki...) | `sv3p.a_publication_applies_at_once_within_the_fixed_limits`: the owner's read says which of the two is off |
| `zero_rule` read the wrong way round | `test_the_priorities_read_as_the_owner_holds_them_or_as_they_start` ({'kin[574 chars], 'next_change_at': None}, 'ranking': True, 'zero_rule': False} != {'ki...) | `sv3p.a_publication_applies_at_once_within_the_fixed_limits`: the owner's read says which of the two is off |
| Ranking switched the wrong way round | `test_the_ports_states_and_the_bands_order_recommendations` (False is not true) | `priorities.a_page_follows_the_fit`: the best fit first, over every page |
| The order without the day | `test_the_place_is_a_mac_over_exactly_what_the_brief_names` `test_the_ports_states_and_the_bands_order_recommendations` (False is not true) | `priorities.one_order_a_day_for_one_set`: each of the four differs |
| The order without the viewer | `test_the_place_is_a_mac_over_exactly_what_the_brief_names` `test_the_ports_states_and_the_bands_order_recommendations` (False is not true) | `priorities.one_order_a_day_for_one_set`: each of the four differs |
| The order without the member's ten | `test_the_place_is_a_mac_over_exactly_what_the_brief_names` `test_the_ports_states_and_the_bands_order_recommendations` (1 != 31) | `priorities.one_order_a_day_for_one_set`: each of the four differs |
| The ten read outside the lock | `test_each_page_transaction_takes_the_account_row_first` `test_the_viewers_own_ten_come_with_the_selection_and_go_no_further` ({'create': 'tx.cursor.execute', 'continue_page': 'read_account_shared'} != {'create': '...) | `priorities.a_save_makes_both_batches_stale`: and is ordered by the set the save left |
| The order's key left off the list looked for | `test_the_keyed_values_looked_for_cover_every_salt_of_the_keys` ('keys.ORDER_SALT' not found in 'def derived_from_secret_key() -> list[str]:\n    """Eve...) | — |
| `starting_importance` without its limit | `test_each_number_of_the_priorities_stays_in_its_range_by_name` (Tuples differ: () != ('priorities_starting_importance_1_to_100',)) | `sv3p.a_publication_applies_at_once_within_the_fixed_limits`: a publication past a limit is refused by the limit's name |
| `changes_a_day` without its limit | `test_each_number_of_the_priorities_stays_in_its_range_by_name` (Tuples differ: () != ('priorities_changes_a_day_3_to_50',)) | `sv3p.a_publication_applies_at_once_within_the_fixed_limits`: a publication past a limit is refused by the limit's name |
| The setting left out of the selection's | `test_the_selection_settings_are_named_in_order_and_versioned_together` (Lists differ: ['con[24 chars]very.resurfacing', 'profile.age_range', 'profi[29 chars]in...) | `zero_rule.hides_both_ways_in_both_collections`: with the rule off, a 0 hides nobody; `priorities.a_save_makes_both_batches_stale`: discovery: a publication of the setting: answers 409 |
| 0018's second look left out | `test_sv3p_migrations_follow_0016` `test_sv3p_the_seeds_reversal_looks_again_after_the_pointers_delete` ('a7be74867e9f65b3fdd59ecbe916d1de8e1820acadd6c33bb319a01d42733544' != '2a1d515eeff07015...) | `sv3p.the_settings_reversal_is_refused_once_a_later_version_exists`: the second look refuses it |
| A priority in a log line | — | the value scan: FOUND, 29 |
| A band in a log line | — | the value scan: FOUND, 4 |
| A digest in a log line | — | the secret scan: FOUND, 84 |
| A digest in a statement | — | `pages.random_stable_order`: no statement or parameter carries a value derived from the key; `priorities.one_order_a_day_for_one_set`: no statement or parameter carries a digest or a derived key |
| A fit in a log line | `test_no_log_line_carries_a_value` ('apart' not found in ('result.reason', 'INVALID_REQUEST')) | — |
| Two number ones written straight to the table | — | `sv3p.malformed_direct_writes_are_refused`: PostgreSQL refuses the write by discovery_priority_one_first |
| A number one at 0 written straight to the table | — | `sv3p.malformed_direct_writes_are_refused`: PostgreSQL refuses the write by discovery_priority_first_counts |

## Every check

| Check | Result |
|---|---|
| Trusted classifier from `0e3c077`, outside the checkout, `python3 -I`, `--merge-base` | `"full": true` |
| The session's own diff, `0add63b5..bc9abfa8` | 56 files, all in the owned paths |
| API: `manage.py check`, `ruff check`, `ruff format --check`, `mypy` | clean |
| API: `manage.py test tests`, every module | 1,084 pass (1,052 before) |
| Proof: offline tests, Ruff, mypy | 514 pass (510 before); clean |
| Contract: Python tests | 60 pass (57 before) |
| `npm run check --prefix packages/contracts` | 1,108 pass |
| A second `npm run generate` | changes nothing |
| `npm run check --prefix apps/mobile` | 691 pass; types and lint clean |

**What ran on what.** The classifier, the diff and the proof's Ruff and mypy ran on the code head. The rest ran before its last commit, which changes three docstrings and one harness label; the proof's offline tests ran again with those in. The run of record repeats all of it on the code head. The API's and the proof's offline tests ran here module by module, several at once; CI runs each whole in one process.

**Local database runs: iteration, not evidence.** PostgreSQL 16 from a local binary, on loopback, with generated credentials and markers, one cluster a run, each removed afterwards. Whole: profile 98 of 98, discovery 76 of 76, chat 80 of 80, composed 54 of 54, every scan clean. The composed and chat suites ran before the last edits to two profile cases and to the discovery suite's words. Those cases, the whole profile suite and the touched discovery cases ran again after them.

**What a full run found late.** The API's own test of the settings' pointer (`test_nothing_but_the_store_and_the_model_mentions_a_pointer`) failed on this session's reversal case, which named the pointer's model. The test is right and did not change: the case now reads the pointer through `settings_store`, as the app does.

## The run of record

**[Run 51684346034](https://github.com/amthorn78/glow-dating-app/actions/runs/51684346034)** on `bc9abfa8f6e6972cd052faba3b72b01d15e92721`: the push's own run, first attempt, 24 December 2026, 23:12:57 to 23:21:37 UTC. **Thirteen of thirteen jobs succeeded, with "Application checks passed".**

| Job | Result | Time |
|---|---|---|
| Change scope | success | 0 min 09 s |
| API checks | success | 2 min 48 s |
| API artifact checks | success | 0 min 17 s |
| API mobile smoke | success | 1 min 39 s |
| Mobile checks | success | 7 min 05 s |
| Stream proof checks | success | 1 min 19 s |
| Database proof checks (ordering) | success | 7 min 58 s |
| Database proof checks (identity) | success | 2 min 14 s |
| Database proof checks (profile) | success | 4 min 38 s |
| Database proof checks (discovery) | success | 5 min 27 s |
| Database proof checks (chat) | success | 7 min 22 s |
| Database proof checks (composed) | success | 5 min 21 s |
| Foundation gate | success | 0 min 02 s |

| Suite | Cases | Before |
|---|---|---|
| Ordering: reference, adapter, read | 56 of 56, 108 of 108, 66 of 66 | 56, 108, 66 |
| Identity | 55 of 55 | 55 |
| Profile | 98 of 98 | 91 |
| Discovery | 76 of 76 | 70 |
| Chat | 80 of 80 | 80 |
| Composed | 54 of 54 | 54 |
| API, proof, contract and Stream proof tests | 1,084, 514, 60 and 648 | 1,052, 510, 57 and 648 |

- **Every scan is clean.** The value scans held 1,303 values (profile), 2,127 (discovery), 2,659 (chat) and 2,132 (composed), and found none.
- **The concurrency run:** 801 writes of 22 kinds in 45 seconds, 44 of them saves of priorities; 347 refused; 19 pushes; no deadlock, no statement ended by the database and no answer of 500 or more. Its control, with one lock order turned round, was found after 5.6 seconds.
- **`digests.keyed_and_not_reproducible_without_the_key`:** 1,012 stored digests, of 12 kinds of command, each keyed.
- **The run before it,** [51683785599](https://github.com/amthorn78/glow-dating-app/actions/runs/51683785599) on `1165b080`, was cancelled by the push of `bc9abfa8`, about four minutes in. Six of its jobs had succeeded and six were cancelled, so its gate says failure; no check had failed. That commit completes three docstrings and one harness label. No run was dispatched or run again.

## What the review must know

**First, D3 and D8: who may see whom.** The rule is one SQL function, asked once in each direction by each of the three statements. It reads rows, never a band. A member with no row passes it, and the module's text says why that is no exception to "fails closed".

**Each way this session looked for of learning a band, a number one or a zero that the brief does not name, and what it found.** The figures are from small models of the rules alone, with no app code: 300 made-up crowds of 100 people for the order, and 20,000 made-up people for the zero rule. They are a guide, not a proof.

| The way | What was found |
|---|---|
| **The ranking switched off during a UTC day** | **It shows where each fit of that day's set begins and ends.** The order's key does not hold the switch. So one set, seen once ranked and once with `ranking` off on the same day, has the same keyed order in both, and comparing them uses no change. For a set that weighs one category, every edge was exact in all 300 crowds, and there an edge is where a band ends. Only staff can switch it, and `configuration.md` tells them to do so at once if HDE's mix changes. Putting the switch into the key would close it. D5 names what the key holds, so this session left it, and asks |
| **One set that weighs two categories at once** (4 to 1, say) | It reads both from fewer changes than one at a time. All edges of both were clear in 1 crowd in 100 after two sets, 27 after three and 63 after four; for one category alone, 63 after two and 97 after three. So two at once tell somewhat more for each change than D5's "two changes or more" for one. D8 says that all ten can be read in time |
| **The same set on another day** | Another order, with no change used. Two or three days of one set do what two or three changes do in one. D5 closes the draws "within a day" |
| **A second account with the same birth details** | Another viewer, so another order of the same fits. By reading, not modelled |
| **A new `SECRET_KEY`** | One more order that day. Only the operator can cause it; `configuration.md` says so |
| **Clearing as a free look** | Clearing uses no change, so it shows who is there with no rule in the way, free. The model agrees with D8's two counts: four sets give everyone's number one, or say that it is the asker's own or none, and ten give every zero. The free look saves the baseline's change |
| **A person who goes missing between two pages** | The next page leaves them out, and says nothing. A cursor's offset still lets a viewer count that someone left (SV3's brief, "The cursor's offset"; N2), as after a change of a filter. It does not say why |
| **A like refused** | The same body as for any pair no longer eligible. The case compares it with a pause's |
| **What the order says of the other person's own priorities** | Nothing. It reads the viewer's ten and the pair's bands, and no other member's row |
| **Broader discovery** | It asks for no band, and its order is PostgreSQL's draw. The zero rule applies there alike |
| **The owner's read, the refusals, the event** | The read is of the caller's account alone, and no parameter names another. No code names a category or a number. `preferences_changed` carries the row's identifier |
| **The batch, the results files and the plans** | The batch keeps places. The recorded plans hold no priority |
| **The table itself** | A row says what a member puts first, and what they set to 0. `data-model.md` says so, for P08. After a clearing, the keyed digest of the last request stays with its record, for up to 24 hours or until the record is removed, as for every command |

**Where a mistake would hurt most:** `predicates.spares`; `keys.order` and `_held`; the order of the checks in `set_priorities`; and 0018's reversal.

## What this does not bound, in the brief's words

- **"The limit on changes (D7) does not bound it** (DM-122). Four saves, each with another half of the categories at 0, give the number one of everyone shown, or say that it is the asker's own or none. Ten, each with another number one, give everyone who set any category to 0. Only `zero_rule` off ends it."
- **"A viewer can work out bands.** By setting one category at a time, they can read each shown person's band with them, all ten in time."
- **"The deeper risk is invented birth dates.** Each gives ten more facts about everyone shown, and enough of them could work back towards a person's chart, and so towards their birth details."
- **"SV3-P cannot prevent that:** ordering by bands is the feature."
- **"What must be in place:** before discovery serves a real member, the notice, the consents' words and P08's decision on Heat; before a real band orders a real member's page, C17's answer (P11B)."
- "The limit bounds the changes' share alone, 1,000 a day for one member at launch. What bounds the rest is P11B's, with A07 (DM-122)."
- **"The fit sorts the batch's candidates, not everyone."**

## Limits and deviations

- **The bands are made up.** The cases show that a page follows the rule over ten bands a pair. They show nothing about HDE's bands, its mix in real life, or whether the order is a good one.
- **No case shows the best of more than 100,** since a batch is 100 drawn at random (D2).
- **The concurrency run's sets hide no pair** its likes need: each holds a 0 that is nobody's number one. The rule under a race is the discovery suite's.
- **Another day in the order's case.** The case that needs another day changes the date the page works from, in the process. Nothing waits for a real midnight.
- **A run that crosses midnight, UTC:** the cases that count or compare within a day run once more, with members of their own.
- **Two docstrings outside the owned paths are incomplete.** `glow_server/settings.py` lists what `SECRET_KEY` keys, and since this item leaves the order out. `glow_discovery/conf.py` still says that only the proof's discovery settings select an adapter, as it did before (ER-15).
- **The local databases were PostgreSQL 16,** not the workflow's 17.11, since no container could run here.
- **No review has read this.** The Dev Manager has not seen the prompt's additions, marked "(this prompt)" there.

## Manager verification of SV3-P (24 December 2026)

App Manager 16 read the application's diff whole at its code head, `bc9abfa`, with the contract, the guides' changes and this record, and the new database cases, against the brief's revision 3 and the prompt. **The manager finds each of the brief's decisions in the code, in the owned paths, and no earlier assertion weakened.** The branch is merged into the manager branch.

- **The run of record,** 51684346034: a push of `bc9abfa`, first attempt, thirteen of thirteen jobs, "Application checks passed". The counts, read from the jobs' logs, are the record's: 1084, 514, 60 and 648 tests; ordering 56, 108 and 66, identity 55, profile 98, discovery 76, chat 80, composed 54; the concurrency run with 801 writes of 22 kinds and no deadlock.
- **The trusted classifier:** `"full": true`. **The diff:** 56 files, each an owned path; `gapp-api-v1.schema.json` 211 lines added and none removed.
- **Run again by the manager,** on an export of `bc9abfa`, with no database: the API's 1084 tests and the proof's 514, lint, format and types on both. All pass.
- **The manager's own reversals,** fourteen, offline, none of them in the record's 48: twelve fail a test. They are: the order's key without the number-one mark, and without the level; the own ten read for everyone; a save that leaves the batches fresh; the limit off by one; a clearing that gives the day's changes back; one of the command's two parts without the other; the sample bands not alike both ways, and in the result's printed form; the setting read after the preferences row; recommendations ordered by the draw; and a refusal's code that names a category.
- **Two pass every offline test.** The own ten not `MATERIALIZED`: it changes the time alone. The zero rule's switch read the wrong way round in `policy.py`: the record says that the database suite sees that one.

**What the session addresses to the manager:**

| Point | The manager's answer |
|---|---|
| `COMMAND_OPERATIONS` gains `priorities`, in a case on how a stored request is kept | **Confirmed.** The assertion is the same, and one more kind of digest is now held to be keyed. The prompt caused it, by putting the command in an earlier case, and did not name it (AM16-26) |
| Should the order's key hold the `ranking` switch? | **The manager recommends that it does.** On 300 made-up crowds of its own, the switch left out shows every edge in all 300, and put in, in none. D5's words on the key are the Dev Manager's, so it goes to DM-123, after the exact-head review has judged it. It is one more item in the message, and no decision of Nathan's |
| `glow_server/settings.py` lists what `SECRET_KEY` keys, and leaves out this order | A carried entry, for that file's next change |
| `glow_discovery/conf.py`'s docstring | Carried already (ER-15) |

**A point of the manager's, for the review:** two cases expect a set over made-up bands to give more than one fit. By chance all could fit alike: about 1 run in 4,000 for the third set of `priorities.a_page_follows_the_fit`, by the manager's count.

**Next:** a draft pull request and its run; Codex, asked once; [the exact-head review](https://github.com/amthorn78/glow-dating-app/blob/412af1c2ba3d852b6b5368632529bf10058ce987/docs/ephemeral/2026-12-24-sv3-p-review-prompt.md), with its threat model.

## Exact-head review of SV3-P (25 December 2026)

- **The review:** an independent session in `Glow App - No Stream`, from the review prompt's revision 1 at `9641652`, of code head `bc9abfa` ([its report](2026-12-25-sv3-p-review.md)). **Verdict: changes requested. Three findings are should-fix and four are nits.** It found no defect that is already on `main`. Start gate and classification passed.
- **How the report came:** Nathan relayed the session's closing note. The manager read the report itself in the review session and stored it word for word.
- **What it ran:** the API's 1084 tests, the proof's 514, the contract's 60 and 1108, lint, format and types; the profile, discovery and composed suites on a local PostgreSQL 16.16, 98, 76 and 54 cases, with four probes of its own beside them; 27 reversals.
- **What it read on GitHub:** PR71's run 51687331645 on `9641652`, thirteen of thirteen jobs. **Codex** refused on the account's usage limits at 23:35:55 UTC on 24 December, which does not block (OD-100). So this review is the only independent reading.

| Finding | What | The manager's check | Disposition (App Manager 16; the forms go to DM-123) |
|---|---|---|---|
| 1, should fix; a security boundary | The order's key does not hold the `ranking` switch. A page with it off beside a page with it on shows where every fit ends | **Right,** as the manager's own model had it: every edge in 300 of 300 crowds, and none with the switch in the key | A correction, C1: the switch joins the key |
| 2, should fix; a security boundary | Nor does it hold the viewer's own chart. A page under a new chart keeps every place and changes the fits | **Right.** On 300 made-up crowds the two pages leave no doubt: move one edge by one place, and they contradict it. Not reachable today, since the sample resolver gives an account one reference for good (`chart_fixtures.py`, `_tag`) | **Left to the integration** (OD-104), as an entry with a condition ("Carried to P11B"): what a chart's reference means, and when the bands change with it, is HDE's. The review gives that course as the other one |
| 3, should fix; a claim that C17 and P11 rest on | The brief's D8 says that one account can use two dates at launch. It can use any number of times and places on each | **Right,** by the code: `count_correction` returns at once where the date is the one held | The brief's words, and the P11 plan (AM16-27); OD-103 sets the limit |
| 4, nit | Two cases expect "more than one fit" of made-up bands, and can fail by chance | **Right:** 1 in about 4,300 for the first, by the manager's own sum | C1, which opens that file: the case makes sure of it |
| 5, nit | Two profile cases compare `changes_left` over two saves, with no guard for midnight, UTC | **Right.** This record's line on midnight says that such cases run once more. Two do not | C1: the guard the others have |
| 6, nit | Eight places in this record, two guides and a docstring | **Right,** each read. One is the manager's: the P11 plan's entry on the database's log does not name the priorities | C1 takes the record, the guides and the docstring. The P11 plan's entry gains the priorities now |
| 7, nit | No offline test sees the zero rule's switch read the wrong way round. And the writer takes an empty object for a clearing, where only the parser stops it | **Right.** The manager had found the first | C1: an offline test, and one line in the writer |

**One thing the manager adds to finding 2.** The chart in the key would close the case of two charts that really differ. Where new birth details give the same fits, or nearly, it would give a new order over them, and two orders over the same fits show where they end: on the same crowds every edge exactly in 69 of 100 after two looks, and in 95 after three. So the key alone is not enough: a limit on giving new birth details is needed too. **Nathan has set that limit** (OD-103, 25 December 2026): one correction by the member, then support. How often new details give the same bands is HDE's to say, and none of this is built before the integration (OD-104). **Later that day he chose an earlier time for the limit:** before AC2's birth form (OD-105).

**The other form, tried:** each candidate's own fit in the key, in place of the chart. The same birth details again would then tell nothing. But two charts that really differ would share the places of everyone whose fit stays, and on the same crowds that still narrows the edges down.

**From its threat model,** two ways that nothing stops, and that the brief does not say:
- **The zero rule is no block.** The person it hides can move or clear their own number one, is then seen again, and a match made then stays. The brief's D3 and AC3's notice are to say so.
- **A known person's birth details,** typed in by someone else, show that person's bands with everyone shown, once charts are real. That is C17's and P11B's, with finding 3.

**The manager's trial of the form** (a copy of `9641652`, no database): the key with the switch and the chart both, and the writer's line, 20 changed lines before docstrings. The switch alone needs fewer. Two of the API's 1084 tests move, both the order's own (`OrderKeyTests` and `RankingTests`), and none of the proof's 514; format and types pass. Three places in the database suites work out the order by hand, and move with it.

**Settled in DM-123** (Dev Manager 10, 25 December 2026; [report](../../continuity/dev-manager/reviews/2026-12-25-dm-123-sv3-p-review.md) and [addendum](../../continuity/dev-manager/reviews/2026-12-25-dm-123-od-103-timing.md), `302053a`). The dispositions above stand, with these changes:
- **Finding 1** is as proposed (BJ1), and `keys.py` says what the key leaves out (BJ2).
- **Finding 2** waits for the integration, and the condition gains a form of the app's own: the version of the birth details, once OD-103's limit makes no new one of the same details (BJ3).
- **Finding 3:** the limit is not left to the integration. Nathan has it built before AC2 (OD-105).
- **A known person's birth details** are now in the carried entry and in D8. This section had said that they were "C17's and P11B's", where neither named them (AM16-28; BJ6).
- **Finding 7:** the writer clears on null for both, not for `priorities` alone (BJ7).

**The manager's trial of the settled form** (a copy of the merge that holds DM-123's report, no database): 13 changed lines in three files. The same two tests move.

**Next:** C1, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/412af1c2ba3d852b6b5368632529bf10058ce987/docs/ephemeral/2026-12-25-sv3-p-c1-prompt.md); a delta review at 60 non-test lines or fewer; the merge, on DM-123's four conditions (BJ8).

## C1: the order's key holds the ranking switch (25 December 2026)

- **What it is:** the correction that DM-123 settles (BJ1, BJ2, BJ7 and BJ8), from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/412af1c2ba3d852b6b5368632529bf10058ce987/docs/ephemeral/2026-12-25-sv3-p-c1-prompt.md), revision 1, at `10d49c6c3d8a7677d9bef1b3b4dd3a96ca7349fa` of `claude/practical-maxwell-nw906f`. Nathan started the session.
- **The branch:** `claude/vigilant-ptolemy-yowh17`, this session's own, in place of the prompt's `claude/sv3-p-c1`, as the prompt allows. **The code head:** `b60c7a0559edecb79e2f5776dfc30abd1b316555`, one commit. The records commit, this section alone, follows its run.
- **Where it ran:** `Glow App - No Stream`. Neither names check printed anything, outside or inside the empty environment. Present, names only: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN` and `GH_NO_UPDATE_NOTIFIER`. Every install, test, lint and proof command began in an empty environment, with only its own variables by name. Git, the GitHub client and the small model below ran in the session's own shell. Python 3.12.14.
- **The start gate** passed whole: `HEAD` was the prompt's commit, that commit was on the live branch, the code was the reviewed code, no path moved, and no C1 section existed. The checkout was shallow and was unshallowed first.

### What changed, and why

| Point | What | Why |
|---|---|---|
| BJ1, the key | `keys.order` takes whether `ranking` is on, and its message is the viewer, the UTC day, that switch, the ten as held, and the candidate. `pages._recommend` gives it the selection's own value | Two pages in one order, with different fits, show where the fits end. With the switch off every fit is alike, so that page was a key to the ranked one |
| BJ2, the words in the code | `keys.py`'s docstring has the Dev Manager's two passages, and `_recommend`'s says that the key holds the switch | The next developer finds there what the key leaves out until the integration: the viewer's chart, and HDE's bands and mix |
| BJ7, the writer | `set_priorities` clears only where `number_one` and `priorities` are both null. The line changed in place | An empty object, or a number one alone, cleared a set where only the parser stood in the way |

The zero rule's switch and the viewer's chart are not in the key, as BJ1 and OD-104 have it. The message is still one JSON list, where a switch reads as nothing else can, so no two different inputs give one message.

**Lines, as `git diff --numstat` counts them** from the prompt's commit to the code head, in files that are neither Markdown nor tests: **37**, of the 60 allowed.

| File | Added | Removed |
|---|---|---|
| `services/api/glow_discovery/keys.py` | 18 | 10 |
| `services/api/glow_discovery/pages.py` | 5 | 2 |
| `services/api/glow_profiles/operations.py` | 1 | 1 |

### The tests

| Test | What it shows |
|---|---|
| `RankingTests` (API) | `ranking` off has the keyed order of its own. New: where every fit is equal, off has another order than on |
| `OrderKeyTests` (API) | The place is the MAC over the message with the switch in it, on and off, by the test's own second reading |
| `PolicyTests.test_each_switch_of_the_priorities_is_read_as_it_is_set_and_not_as_the_other` (API), new | Each of the four settings of `ranking` and `zero_rule`: `ranking` as the page works by it, and `zero_rule` as the statement is given it |
| `CommandTests.test_only_null_for_both_clears_and_every_other_half_set_is_refused` (API), new | An empty object, the same with a number one, a number one alone, and ten with no number one: each refused, with nothing written. Null for both clears |
| `priorities.one_order_a_day_for_one_set` | The same new check on the database, by a publication of the setting. The order comes back once it is on again. That order's digests join those that no statement may carry: 60 in place of 48 |
| `sv3p.a_whole_set_is_saved_read_and_cleared`, `sv3p.each_malformed_set_is_refused_with_nothing_written` | `_within_one_utc_day`, as the others have it |
| `priorities.a_page_follows_the_fit` (its third set), `priorities.a_save_makes_both_batches_stale` | Each first takes a category in which its people's bands differ (`_differing`) |

**`_differing` asks a little more than the journey's `_their_order`.** The third set's level is 31, in Open, and Cool and Warm are both one band from it. So bands that differ can still fit alike there. The helper asks that they differ in how far they are from the set's own level, which is what the assertion needs.

**Each earlier test changed,** all of them named by the prompt:

- **`test_the_ports_states_and_the_bands_order_recommendations`:** `ranking` off is compared with the order that the key now gives it, and five other things that change the order are six.
- **`test_the_place_is_a_mac_over_exactly_what_the_brief_names`:** the message read by hand has the switch.
- **`priority_cases.py`:** `_expected` and the digests of `one_order_a_day` take the switch, and that case's "each of the four differs" and "four orders" say five. The two chance cases take their category as above.
- **`discovery_cases.py`:** `digests` gives the switch as on.
- **`profile_cases.py`:** the guard on two cases.

No assertion was weakened, and no test outside that list changed. With the application's change alone, those two of the API's 1,084 tests failed, and none of the proof's 514.

### The words

- **The guides:** `production-contracts.md`, the order's message (line 220), and that the positions keep the draw's order for broader discovery only (219); `configuration.md`, what `ranking` off leaves; `data-model.md`, that a like or a pass takes six settings.
- **This record,** four lines above, as the review has them: the target's save in each direction (two places), the digests that a case works out, and 0017's other index, the foreign key's.
- **Counts:** no guide states the API's or the proof's number of offline tests, and no suite's case count moved. So neither README changed. The proof README's sentence on `one_order_a_day` is still true, and does not name the new check.

### The reversals

Each in a copy of the tree, one change at a time. All are caught.

| Reversal | What fails |
|---|---|
| The switch left out of the message | `test_the_place_is_a_mac_over_exactly_what_the_brief_names` ("set", "ranking off", "nothing"); `test_the_ports_states_and_the_bands_order_recommendations` ("ranking off, same fits"); on the database, `priorities.one_order_a_day_for_one_set`: each of the five differs |
| `_recommend` passes a constant, on | The ranking test: "ranking off" ([False, 12] != [True, 12]) and "ranking off, same fits"; on the database, `priorities.a_page_follows_the_fit`: ranking off: the keyed order alone, and `priorities.one_order_a_day_for_one_set`: ranking off: the keyed one of its own |
| `_recommend` passes a constant, off | The ranking test: "glow", "cool", "open", "nothing set", "no level", "importance 0" and "ranking off, same fits" |
| The writer's old line, `clears = not chosen` | The writer's new test: `['applied', '']` where `['refused', 'priorities:not_the_ten']` was due |
| Null asked of `priorities` alone | The same: a number one alone is applied, and clears |
| `ranking` read the wrong way round | The switches' test, all four settings ([False, True] != [True, True]) |
| `zero_rule` read the wrong way round | The same, all four ([True, False] != [True, True]) |
| `ranking` read from `zero_rule` | The same, where the two differ ([False, False] != [True, False]) |
| `zero_rule` read from `ranking` | The same, where the two differ ([True, True] != [True, False]) |
| The statement given `ranking` for `zero_rule` | The same, where the two differ ([True, True] != [True, False]) |

**The two that no reversal of the application can show:**

- **Midnight.** With the day turned in the process at the clearing, and at the repeat, each of the two profile cases fails without its guard ("clearing uses no change and gives none back"; "a repeat of one save answers as it did"), and passes with it.
- **Chance.** A small model over the app's own `sample_bands`, 75,000 made-up crowds: the old third set gave one fit alone in 19 of them, about 1 in 4,000, and the old set of the other case in 1. With `_differing`, none in either.

### Every check

| Check | Result |
|---|---|
| Trusted classifier from `0e3c077`, outside the checkout, `python3 -I`, `--merge-base`, to the code head | `"full": true` |
| The diff from the prompt's commit | 12 files, all in the owned paths |
| API: `manage.py check`, `ruff check`, `ruff format --check`, `mypy` | clean |
| API: `manage.py test tests`, every module | 1,086 pass (1,084 before) |
| Proof: offline tests, Ruff, mypy | 514 pass, as before; clean |

The offline tests ran here module by module, four at once. CI runs each suite whole in one process.

**Local database runs: iteration, not evidence.** PostgreSQL 16.16 from a local binary, on loopback, with generated credentials and markers, one cluster a run, each removed afterwards. Whole: profile 98 of 98, discovery 76 of 76, every scan clean. The composed suite, which uses `_expected`, did not run here.

### The run of record

**[Run 51729442269](https://github.com/amthorn78/glow-dating-app/actions/runs/51729442269)** on `b60c7a0559edecb79e2f5776dfc30abd1b316555`: the push's own run, first attempt, 25 December 2026, 05:07:51 to 05:18:36 UTC. **Thirteen of thirteen jobs succeeded, with "Application checks passed".**

| Job | Result | Time |
|---|---|---|
| Change scope | success | 0 min 05 s |
| API checks | success | 2 min 21 s |
| API artifact checks | success | 0 min 26 s |
| API mobile smoke | success | 1 min 38 s |
| Mobile checks | success | 6 min 25 s |
| Stream proof checks | success | 1 min 18 s |
| Database proof checks (ordering) | success | 10 min 31 s |
| Database proof checks (identity) | success | 2 min 33 s |
| Database proof checks (profile) | success | 4 min 18 s |
| Database proof checks (discovery) | success | 5 min 56 s |
| Database proof checks (chat) | success | 6 min 06 s |
| Database proof checks (composed) | success | 5 min 16 s |
| Foundation gate | success | 0 min 02 s |

| Suite | Cases | Before |
|---|---|---|
| Ordering: reference, adapter, read | 56 of 56, 108 of 108, 66 of 66 | the same |
| Identity | 55 of 55 | 55 |
| Profile | 98 of 98 | 98 |
| Discovery | 76 of 76 | 76 |
| Chat | 80 of 80 | 80 |
| Composed | 54 of 54 | 54 |
| API, proof, contract and Stream proof tests | 1,086, 514, 60 and 648 | 1,084, 514, 60 and 648 |

Every secret and value scan of the database suites is clean. The concurrency run made 791 writes of 22 kinds, with no deadlock. No run was dispatched or run again, and none was cancelled.

### Limits

- **What the key does not close** is as DM-123 has it: the viewer's own chart, and HDE's bands and mix, wait for the integration ("Carried to P11B").
- **The order of the day changed once** for everyone with this commit, since the message did. Nothing is served and nothing stored keeps it.
- **The local databases were PostgreSQL 16,** not the workflow's 17.11, since no container could run here.
- **No review has read this.** The delta review and DM-123's four conditions (BJ8) follow.

## Manager verification of C1 (25 December 2026)

App Manager 16 read C1's diff whole at its code head, `b60c7a0`, against DM-123's BJ1, BJ2, BJ7 and BJ8, the brief's revision 4 and the prompt. **C1 is what they ask, and nothing else.** The branch is merged into the manager branch.

- **The run of record,** 51729442269: a push of `b60c7a0`, first attempt, thirteen of thirteen jobs, "Application checks passed". The counts, read from the jobs' logs, are the record's: 1086, 514, 60 and 648 tests; ordering 56, 108 and 66, identity 55, profile 98, discovery 76, chat 80, composed 54; 791 writes of 22 kinds, no deadlock. `priorities.one_order_a_day_for_one_set` found five orders, none alike, and none of 60 digests in a statement.
- **The trusted classifier:** `"full": true`. **The diff:** twelve files, each an owned path. **Non-test lines: 37,** counted again: `keys.py` 18 and 10, `pages.py` 5 and 2, `operations.py` 1 and 1.
- **Run again by the manager,** on an export of `b60c7a0`, with no database: the API's 1086 tests and the proof's 514. All pass.
- **The Dev Manager's words** are in as given, in `keys.py`, `production-contracts.md` and `configuration.md`.
- **Earlier assertions:** three state a new value, each named by the prompt or its rule. None is weaker.
- **The manager's own reversals,** five, offline, none of them in the record's list. Four fail a test: the switch turned round for the key alone; the message's parts in another order; a clearing on either null; a clearing on a null number one alone. **One passes every test:** the key the same on and off for a member who has set nothing. All of that member's fits are alike either way, so the manager sees nothing that it could show. The delta review is asked.

**DM-123's four conditions** (BJ8): the first holds. The third holds so far. The second is the delta review, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/412af1c2ba3d852b6b5368632529bf10058ce987/docs/ephemeral/2026-12-25-sv3-p-c1-delta-review-prompt.md), and the fourth is the run on the final head.

## Delta review of C1 (25 December 2026)

- **The review:** an independent session in `Glow App - No Stream`, from the delta review prompt's revision 1 at `c9af524`, of code head `b60c7a0` ([its report](2026-12-25-sv3-p-c1-delta-review.md)). **Verdict: approve with nits. Three nits, none in a correction class.** It found no defect that is already on `main`. Start gate and classification passed; it counted 37 non-test lines.
- **What it ran:** the API's 1086 tests and the proof's 514, with lint, format and types; the profile and discovery suites on a local PostgreSQL 16.16, 98 and 76 cases; ten of the record's reversals and fourteen of its own; a page against a publication of the switch, in all four orders.
- **What it read on GitHub:** the runs of `b60c7a0` and of `c9af524`, thirteen of thirteen jobs each. **Codex** refused `c9af524` on its usage limits at 05:35:02 UTC, which does not block (OD-100). So this review is the only independent reading of C1.

| Finding | What | The manager's check | Disposition |
|---|---|---|---|
| 1, nit | What the key leaves out names the viewer's chart, and HDE's bands and mix, and not a new chart of someone shown | **Right.** On the manager's model of 300 crowds that one person alone moves, in 218, and no one else in any. A move says that a fit ends somewhere between. Nothing reaches it today | Carried: "Carried to P11B", the order of recommendations. With it, the reviewer's point that a release which changes the fit's own rule does the same |
| 2, nit | `keys.py`'s "so no page is a key to another" says too much: two sets with the same fits show, between them, where the fits end, at the cost of two changes | **Right:** every edge was among those shown in 300 of 300 crowds, and exactly the edges in 185. D5 and D8 state the cost | Carried: the next change to `keys.py` |
| 3, nit | No test sees the key the same on and off for a member who has set nothing | **The manager's own finding, confirmed as harmless:** that member's people all fit alike, so there is no edge to show | A stated limit. No test is owed |

**DM-123's four conditions** (BJ8): the review finds the first and the third to hold at `c9af524`. Its own approval is the second. What follows `c9af524` is this section, the report, the two carried entries and the standing records. The fourth is the run and Codex on the final head.

## The merge: SV3-P is closed (25 December 2026)

- **PR71** (SV3-P with C1, and App Manager 16's records) merged into `main` at `412af1c` on 25 December 2026, 06:29:58 UTC, with the expected head `b4fd151` pinned; `main`'s tree equals that head's, whose non-Markdown paths equal the code head `b60c7a0`.
- **The gates, on `b4fd151`** (DM-123, BJ8, all four):
  - C1's non-test code is BJ1's message and its caller, BJ7's line, and docstrings, 37 lines, with no assertion weakened; the delta review agrees;
  - that review approves, with nothing in a correction class;
  - after `612df8d` only C1, DM-123's words and reports, the records, and the mistakes log with its places in PF02 were added;
  - PR run 51738492248, first attempt: all thirteen jobs, with "Application checks passed"; API 1086, proof 514, contracts 60, Stream proof 648; ordering 56, 108 and 66, identity 55, profile 98, discovery 76, chat 80, composed 54; the concurrency run with 859 writes of 22 kinds and no deadlock. **Codex** was asked once on that head, by marking the draft ready, and refused on the account's usage limits (06:29:22 UTC). It refused `9641652`, `10d49c6` and `c9af524` for the same reason (OD-100). So it never read SV3-P: its independent readings are the exact-head review of `bc9abfa` and the delta review of `b60c7a0`.
- **`main`'s push run** 51739889330 on `412af1c`, first attempt, finished 06:38:36 UTC: all thirteen jobs, with "Application checks passed"; API 1086, proof 514, contracts 60, Stream proof 648; ordering 56, 108 and 66, identity 55, profile 98, discovery 76, chat 80, composed 54; the concurrency run with 850 writes of 22 kinds and no deadlock.
- **The branch cleanup** (run 51739889210) deleted exactly two merged session branches, each head as recorded: `claude/awesome-thompson-wm2tut` (`085dbae`) and `claude/vigilant-ptolemy-yowh17` (`6a44120`). It kept `main`, the four branches on `KEEP` and the unmerged `revert-62-…`.
- **Pruned,** their links pinned at `412af1c`: the prompts of SV3-P and C1, their two review prompts, and the consultations DM-122 and DM-123.
- **What SV3-P leaves,** each with its home in the carried-items file: sign-up's number one (AC2, a question for Nathan); the screen, its notice and its words (AC3); the setting's screen, and what a restriction stops (P07); export, deletion, the consents' words and Heat (P08); both stores' declarations (P09); the adapter's mapping, what stands in the order's key for the viewer's chart and HDE's bands, the random 100 and a bound on the pair reads (P11B).
- **Next:** SV2-L2, the limit on birth details (OD-103, OD-105): its brief, for the Dev Manager's first read (D-07; DM-124).
