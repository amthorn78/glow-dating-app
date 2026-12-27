# SV2-S: sign-up's answers, and what they start a member with (evidence)

- **Work item:** SV2-S ([brief](../../planning/sv2-s-sign-up-answers.md), revision 2, with the Dev Manager's words, [DM-131](../../continuity/dev-manager/reviews/2026-12-26-dm-131-sv2-s-brief.md); OD-114).
- **What it does:** "looking for" has four main answers. The save of the first gives the member that answer's priorities, and shows them only people who look for the same thing. Neither is overwritten once it is their own. Orientation has its nine values. A profile shows without words.
- **Nothing here is served to a member before P11.** No deployment, provider, HDE call or stored credential. Every person is made up.
- **The evidence of record** is the CI run on the code head, below. Every local database run is iteration.

## The session

- **The prompt:** SV2-S's implementation prompt, revision 1, from `70eb1bb1acd5343f0cc18b9d1aa27c61360acc06` of `claude/practical-maxwell-nw906f`, started by Nathan.
- **The branch:** `claude/great-volta-0zkdsu`, this session's own, in place of `claude/sv2-s`, as the prompt allows.
- **The code head:** `24a3f9b5ed576e202d1497cf8fa00401e9e73721`. The records commit, this file alone, follows its run.

| Commit | What |
|---|---|
| `39164f09` | Part 5, first: the two failures by chance |
| `5711f3e3` | Part 1 |
| `1c5c65f3` | Part 4 |
| `e932ac81` | Part 2 |
| `b8c1905b` | Part 3, with the offline tests of parts 2 and 3 |
| `ed0c4bea` | Part 5: the cases, the earlier ones moved over, the guides |
| `24a3f9b5` | Part 5: two answers that only one suite, or none, told apart |

- **Where it ran, names only.** `Glow App - No Stream`. None of the three HDE names, and none beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`. No value was read or printed.
- **The empty environment:** the tests, the checks, the installs, `npm` and every process that met a database ran under `env -i` with their own variables. **Not all did:** Git, `gh`, Ruff, mypy and file commands ran in the session's own shell.
- **Versions:** Python 3.12.14, Node 24.19.0, npm 11.9.0. Local databases: PostgreSQL 16.16 from the machine's own binaries; CI has 17.11.
- **The start gate** passed: the checkout was unshallowed, the three lines printed, and the two lists were empty.

## What was built, and why

### Part 1. The answers, the starting points and the migrations (D1, D3, D6)

- **`profile.starting_points`** has a list, `answers`, with an entry for each main answer: `id`, `finer_ids`, `number_one`, `priorities`. Its closed schema comes first. Then four limits, each refused by its own name: a main answer at least, each answer once, a whole set (`priorities.set_refusal`), and never a 0. The brief has one fixed limit; the other three have names because check 9 asks for a refusal "by its limit's name".
- **`SIGN_UP_SEED`** is the one constant. `LAUNCH_DEFAULTS`, which has version 1 of each setting, names the new setting's version 1 by reference.
- **0019** has the two columns. **0020** takes both lists' pointers `FOR UPDATE` before it writes. Its reversal writes the three pointers in name order, which waits for whoever holds one, then looks again. It looks at the answers by the setting version they were saved under, so an orientation set back to "not stated" keeps it too.

### Part 2. The save (D1, D2, D4)

- **`_start_preferences`** is the whole of D2: each of the two by its own rule, one step for both or none. `set_field` calls it after the answer's row and before the recompute.
- **One text each:** `_write_priorities` writes the ten rows for both commands and says whose they are; `_write_sets` writes the sets; `_step_preferences` is the step, which `set_preferences` and `set_priorities` now use too.
- **`profile_fields`** has the rules as pure functions: `answer_refusal`, `main_answers` and `follows`, which D2, D3 and D4 share.

### Part 3. The profile without words, and the read (D3, D5)

- `missing` no longer reads the words. `clears_summary` and the recompute's `edit` entry are gone, so every demotion is `requirement_removed`.
- **The read takes no pointer.** It says what the member's own rows hold, and no setting changes that.

### Part 4. The contract (D7)

- As the prompt has it, and nothing else in the schema and the flows. The entries of `looking_for_answers` are written in place, so no further type is named. `ProfileCatalog`'s description gains what the new member is, and D4's rule, since it says what a narrowed set may hold.
- **The finer answers are in the list's order too.** The brief gives an order for the main ones alone.

### Part 5. The proof

- Below, check by check. `ready_member` clears the priorities by the command. `started_member` and `shown_member` keep them.

## The acceptance checks

"Offline" is `services/api/tests/test_sign_up_offline.py`: 21 tests, most of which run the writers whole on tables in memory. The cases have the prefix `sv2s.`: twelve in the profile suite (P), five in the discovery suite (D), one in the composed suite (C).

| Check | Case | Offline |
|---|---|---|
| 1 | P `the_first_answer_gives_its_ten_and_its_set`, `what_was_set_before_the_first_answer_stays` | The same, with every write in its order |
| 2 | P `each_refused_answer_writes_nothing` | Each refusal, also where one setting alone has the answer |
| 3 | P `a_changed_answer_moves_each_by_its_own_rule` | Fourteen answers in a row; eight things a member does between two |
| 4 | D `two_people_are_shown_by_what_they_both_look_for`, `adding_the_others_answer_shows_both_ways`, `the_zero_rule_meets_whoever_left_their_start`, `a_changed_answer_makes_the_open_batches_stale_once` | None: it needs PostgreSQL |
| 5 | P `a_profile_shows_with_both_in_place_or_not_at_all` | A fault at each of the two writes; the recompute last |
| 6 | P `none_of_it_is_a_change_of_the_day`, and the first and third above | The count untouched |
| 7 | P: each case above but the refusals; `a_set_that_glow_wrote_never_blocks_a_save` | The three facts at each step; the filters and a refused save mark nothing |
| 8 | P `a_set_that_glow_wrote_never_blocks_a_save` | The same, with every other field and the consent |
| 9 | P `a_publication_is_whole_and_moves_no_member`; D the open batches | 18 crossings by name, 26 malformed contents |
| 10 | P `a_profile_without_words_shows`; D `a_card_without_words_is_a_whole_answer` | `missing`, with words and without; the contract's tests |
| 11 | P `the_seed_and_its_reversal` | `test_model_definitions.py`: each refusal at either look |
| 12 | P `nothing_of_a_start_leaves_but_to_its_owner`; D the first and the card; C; and every suite's scans | |
| 13 | C `two_sign_ups_each_with_their_own_start` | None: it needs the server and the worker |
| 14 | P `two_commands_at_once_go_one_after_the_other` | None: it needs PostgreSQL |

## Earlier tests changed

**One that no list names, by the prompt's rule for such a one:** `test_every_binding_of_a_label_name_is_pinned` (the proof's `test_profile_offline.py`) holds a digest of the values that `fields.values_within_pick_limits` goes through. The brief changes that case (its line 410), so one digest of the list moved. Nothing else in that test did.

**The brief's and the prompt's tables, offline:** `test_profile_settings.py`, two; `test_model_definitions.py`, one; `test_profile_recompute.py`, four; `test_profiles_offline.py`, `test_server_settings.py`, `test_priorities_offline.py`, one each; `test_profile_contract.py`, two; `test_transition_contract.py`, four; the app's `policy.test.ts`, one; the proof's route list, two lock counts and three pinned plans. Two differ from the count there:

- `test_profile_recompute.py`: four, not three. The fourth, `test_only_the_reset_leaves_the_consents_setting_unread`, passes as it was: it named the keyword that is gone.
- The API's `test_discovery_offline.py`: none. The save asks for held priorities through the function that already reads them, so the table is named no more often.

**The corpus:** `invalid-empty-visible-bio` is `valid-empty-visible-bio`. The three invalid catalogs gain the member too, or they would fail for another reason than the one in their name.

**In the database suites,** each named by the brief: `settings.launch_defaults`; `fields.values_within_pick_limits`; `sets.start_at_all_and_stay_the_owners`; `completion.refuses_each_missing_requirement`, `completion.removals_demote_and_empty_values_are_refused` and `completion.the_profile_edit_never_takes_a_profile_out_of_sight_by_itself` (its new name), which state the old rule on words and turn round; `completion.every_requirement_writer_…`; `sv2l.what_is_not_a_change_…`; `pointers.one_order_in_every_transaction`; `predicates.profile_states`, `disclosure.no_count_reason_or_private_value`, `card.fields_area_and_photos`, `own_versions.alike_…`; the plans' population; four composed members. **No stated count of versions, events or audit rows had to move** for the two steps of `ready_member`: each case works its own out.

**One place the brief does not name:** `profile_suite.used_database_reasons` took any version above 1 for a used database. It now asks for a version that no seed wrote. **My own search:** `looking_for`, `looking for`, `summary`, `bio`, `clears_summary`, `words`, `CATALOG_SETTINGS`, `catalog.1`, `number__gt`, `seven`, `start at all`, `DiscoveryPriority`, `preferences_changed`, `LAUNCH_DEFAULTS`.

## The carried entries (PF02-R30)

| Entry | |
|---|---|
| N2, the chance failure, and the eight bare digits | Taken first, in a commit of their own, with the repairs given |
| The words of `operations.py` (`_limits_projection`), `models.py` (`ProfileChange`), `composed_cases.py` (`limits.the_same_birth_details_…`) | Taken |
| `test_birth_details_offline.py` (N4), `test_profile_pointer_order.py` (N-b), `test_sv2r_requirements.py` (nit 1), `discovery_scan.py` | Left: none of the four files changed |
| `retention.py`, line 121 (the same review's fourth) | Left: not an owned path |

## What the query plans show

Over 1,000 members who look for all four main answers, two in five for romance, with the "looking for" sets that Glow writes; two in three hold their own priorities and three in ten those of their start. Compared with the same case on the starting commit, both on the local PostgreSQL 16:

- **No plan changed its shape.** Each has the same nodes, tables and indexes, and none reads a table whole.
- **One probe is run that never was.** With every set at all, the lookup of an answer (`profile_field_choice`) was planned and never executed. Now it runs for "looking for", in both directions: 1,100 and 573 times in the recommendations' selection, about 0.002 ms each.
- **The time is the same:** the recommendations' selection took 37.2 ms and 37.7 before, the broader one 32.8 and 34.6.
- **In the run of record** (PostgreSQL 17.11) the plans have the same kinds of node: 48.4 ms, 43.2 ms, 4.2 ms for a page's recheck and 0.3 ms for a pair. This session did not compare them with an earlier CI run's, line by line.

## Reversals

Each in a copy, against the offline tests above and against the profile suite's new cases on PostgreSQL. **Fifty-six, all caught.** Where a column is empty, that side does not see it.

| Reversed | What fails offline | On PostgreSQL |
|---|---|---|
| A finer answer taken alone; beside another main one; an unnamed value taken | `an_answer_needs_a_main_one_…`, `each_refusal_writes_nothing` | "each for its own reason"; for the second, "a refused answer: answers 400" |
| A 0 taken; no main answer taken; an ID twice taken | `each_crossing_is_refused_by_name` | "refused by its limit's name" |
| The set not written at the first answer; the priorities not written | Twelve failures, the first answer's first | Nine cases; eight cases |
| Either alone, or both, written after the recompute | `the_first_answer_writes_both_in_one_step_…` | Both: nothing, since it is still one commit. Either alone: the step is two |
| Both in a transaction of their own; a fault between them that leaves one | `a_fault_between_the_writes_…` | "the fault ends it" |
| A set of their own overwritten, later and at the first; priorities of their own, the same two | `what_the_member_made_their_own_…`, `what_a_member_set_before_it_…` | "their set stays, …"; "everyone, saved, is a choice"; "their priorities stay, …" |
| Cleared ones given back by a later answer; both left standing | The same; `both_follow_…` | "their priorities stay, …"; "the set follows" |
| The set compared as a list, in the save; in D4 | `both_follow_…`; `it_is_taken_back_in_any_order_…` | "the set follows"; "a save about gender, …: answers 200" |
| D4 given to every field; the consent passed over with it | `it_is_taken_back_in_any_order_…` | "a gender set that is their own gender: answers 400"; "a sensitive set beside it, …: answers 403" |
| The priorities moved when only the second main answer changed | `a_new_version_of_the_setting_…` |  |
| The same start written again at every change | The same, and `both_follow_…` | "one step for both, or none" |
| The last main answer in place of the first; a finer one; the main one of whatever comes first | `both_follow_…` | "the priorities are the first main answer's" |
| One of the day's changes used | `both_follow_…` | "no change of the day is used" |
| Refused with none left |  | "an answer: answers 200" |
| The version moved twice; the same answer again that moves it | `both_follow_…` | "one step …" |
| Whose they are left after `set_priorities` writes; after it clears | `what_the_member_made_their_own_…` | "their priorities stay, and the set follows" |
| `show_me_saved` set by the filters | `a_save_of_the_sets_marks_them_…` |  |
| Set by the answer's own save; never set | The same | Five cases; four |
| The words asked for again; the old rule left in `OwnProfile` | `the_requirements_are_the_same_…`; the corpus and `SV2SContractTests` | "it shows with no words, …"; "GET /api/v1/profile: the body is its DTO" |
| The read answers for another member; each of its three facts turned round | `a_save_of_the_sets_marks_them_…` and others | "the read says what is so", seven cases each |
| A retired main answer in the catalog; a retired finer one | `the_catalog_gives_the_live_answers_…` | "and offered no more"; nothing for the second |
| The seed run where a list has moved on | `the_seed_refuses_a_list_that_moved_on_…` | `IntegrityError` |
| The reversal without its second look; the answers; the sets; the later versions | The same | "and its second look refuses it"; "refused by name, or not" |
| An answer, a set, the ten, or whose they are, in a log line |  | "no log line holds a value", and the value scan, "FOUND" |
| A starting point in an event | Fails, but only because no database is there | "no event holds one" |
| An answer in a refusal | `each_refusal_writes_nothing` | "each for its own reason" |

**One was not caught at first,** and one only on PostgreSQL. "The main one of whatever comes first" takes a leading finer answer for its own main one, and no answer in the tests had such a one before another main answer. "The set compared as a list, in the save" passed offline. `24a3f9b5` adds an answer for each, and both were run again: caught on both sides. The changes to migration 0020 also fail its pinned digest, which is not counted here.

## Every check, on the code head

| Check | Result |
|---|---|
| The trusted classifier, from `main` at `046d581`, outside the checkout, `python3 -I`, full SHAs, `--merge-base` | `"full": true`, `behavior-or-empty` |
| The diff from `70eb1bb` | 47 files, each in an owned path |
| The API: `manage.py check`; `makemigrations --check --dry-run`; `manage.py test tests` | No issues; no changes; 1123 pass (1100 before) |
| The proof's offline tests | 528 pass (523 before) |
| `ruff check`, `ruff format --check`, `mypy`, in both | Pass |
| The contract's Python tests; `npm run check` | 66 pass (60 before); 1177 pass (1108 before) |
| A second `npm run generate` | Changes nothing |
| `npm run check --prefix apps/mobile` | 853 pass |

The API's and the proof's offline tests ran here in parts, by module, side by side. CI runs each whole.

## Local database runs (iteration, not evidence)

On throwaway clusters under P06.DB's D4: `initdb` for each run, `127.0.0.1`, SCRAM, generated values, migrations through the proof's own command, all removed afterwards.

| Tree | Profile | Discovery | Composed | Chat |
|---|---|---|---|---|
| `70eb1bb`, as found | 108 of 108 | 76 of 76 | 55 of 55 | |
| Part 5, before its last edits | 120 of 120, 273 s | 81 of 81, 379 s | 56 of 56, 323 s | 80 of 80, 350 s |

After those runs: the seed's case reads its pointers through the store, a docstring was reworded, and `24a3f9b5` came. Each changed case was run again alone. The whole suites on the code head are CI's.

## The run of record

**[51975035211](https://github.com/amthorn78/glow-dating-app/actions/runs/51975035211)**, on `24a3f9b5`, 26 December 2026, first attempt: fourteen of fourteen jobs, "Application checks passed".

| Job | Duration | What it counted |
|---|---|---|
| Change scope | 5 s | Every check runs |
| API checks | 174 s | 1123 tests, and the contract's 66 |
| Mobile checks | 567 s | The contract package's 1177 tests, the app's 853 and 116 rendered |
| App journey checks | 272 s | 9 |
| API mobile smoke | 83 s | |
| API artifact checks | 19 s | |
| Stream proof checks | 70 s | 648 tests |
| Database proof checks (ordering) | 433 s | 56, 108 and 66 cases, unchanged. Each database job also ran the proof's 528 offline tests |
| Database proof checks (identity) | 140 s | 55 cases, unchanged |
| Database proof checks (profile) | 267 s | 120 cases: 108, and SV2-S's twelve |
| Database proof checks (discovery) | 464 s | 81 cases: 76, and SV2-S's five |
| Database proof checks (chat) | 389 s | 80 cases, unchanged |
| Database proof checks (composed) | 394 s | 56 cases: 55, and SV2-S's one. The concurrency run: 523 writes of 22 kinds in 47 s, 36 pushes, no deadlock |
| Foundation gate | 3 s | "Application checks passed" |

Each suite's own scans were clean. No failed first attempt of an installer was found in the jobs' logs.

**One run before it,** [51974656271](https://github.com/amthorn78/glow-dating-app/actions/runs/51974656271) on `ed0c4bea`, was cancelled by the push of `24a3f9b5`. No job of it failed by itself; its gate did, since the jobs it asks for were cancelled. It is no evidence.

## What the review must know

**No way was found of being shown to somebody one should not be, or of losing a choice, that breaks D2 to D4.** Looked for, beyond what the brief names:

| Way | What was found |
|---|---|
| **A chosen set that comes to match by itself** | Somebody who looks for romance chooses to see romance and friendship. Later they add friendship to their answer, so the two now say the same. When they then drop romance, the set follows, and romance goes from it. D2's words allow it ("one that the member chose themselves and that holds the same is followed too"), but it is a choice made before the match and lost after it. Shown offline; nothing outside that rule |
| The other member's side | A set that follows changes whom the member sees and who sees them in one commit. The member's own open pages are stale from then on. Somebody else's open page is not: from its next part on it leaves the member out, if the two no longer fit. What was sent before, or is on its way, still shows them. A like is judged by the rule when it is saved |
| A set of Glow's while the field may not be narrowed | It is stored, and discovery passes over it, as over any other. Switching narrowing on again puts it in force |
| An answer that staff retire | Its holders keep it and still match on it. A new member cannot join them |
| An old command sent again | Within a day its key replays, and moves nothing. After that its expected version is old |
| The same ten saved by the member | No change, so they stay Glow's, and a new first answer moves them. By SV3-P's D7 and the brief's D3 |
| The withdrawal of the sensitive-fields consent | It touches neither the answer, nor its set, nor the two columns |
| A main answer made a finer one by a publication | As built, two people with different main answers could then share it, and match. Correction C2 refuses such a version (DM-133) |
| A pick limit of 1 on "looking for" | The console can publish one. Then no finer and no second answer can be saved. For P07's page |
| `profile.starting_points` missing, or its pointer naming no version of it | Every save that reads the catalog is `policy_unresolved`, as with each of its other settings. A date under 18 still resets |

**Also worth a look:**

- **A profile that lacked its words alone** is complete by the new rule, and stays `incomplete` until the next write of one of the requirements, as with any requirement that lapses or falls away without a write. Nobody is in that state: nothing is deployed.
- **`set_field` locks one row more,** the preferences, after the field's own. The consent's withdrawal takes the two the other way round; both hold the account's row first, so they cannot meet.
- **`starting_answer` has no constraint in the table,** and nor has its agreement with the ten rows. The writer holds both, as it does all ten or none.
- **The seed's audit rows** have the action `seed_launch_default`, with 1 and 2 as the versions of the two lists.

## What the scans cannot tell from ordinary text

They look for the list of answers, an answer beside a column's or a field's name, each main answer's ten in every form that a set of priorities is looked for, and its number one beside its name. **Not for one answer's bare name:** "friendship" and "casual" are words, and the settings, the catalog and the cases have each name too. Nor for a bare number or a category's name alone, as in SV3-P. The case on what leaves the server looks for one bare name, `creative-collaboration`, and for the two columns' names, in its own exchange.

## What this does not bound

In the brief's words (D8): "An answer shows the priorities"; "The zero rule now meets everybody"; "A few orders for nothing"; "At the start a member sees fewer people".

## Limits and deviations

- The offline tests' tables, clock and settings are stand-ins. What PostgreSQL adds, the locks and the rollback above all, is the suites'.
- **Two places that call the seed do so outside `migrate`:** the profile case runs both directions on the real tables, in transactions it rolls back.
- **Deviations:** the branch's name; the commands named above that ran outside the empty environment; and the parts' commits. Part 4 was committed before parts 2 and 3, and the offline tests of part 2 came with part 3.
- The reversals ran with SV2-S's own cases, not the whole suites.

## Manager verification of SV2-S (26 December 2026)

App Manager 18 read every change to the server's code, the two migrations, the contract and the guides, and the changes to the earlier database cases and their support, at the code head, `24a3f9b`, against the brief's revision 2, DM-131 and the prompt. The new cases and offline tests were run and tried with reversals, not read line by line. **The manager finds each decision of the brief in the code, only owned paths changed, and no earlier assertion weakened but those that state the old rule on words.** The branch is merged into the manager branch.

- **The run of record,** 51975035211: a push of `24a3f9b`, first attempt, fourteen of fourteen jobs, "Application checks passed". The counts, read from the jobs' logs and result files, are the record's: 1123, 528, 66 and 648 tests, the contract package's 1177, the app's 853 and 116; ordering 56, 108 and 66, identity 55, profile 120, discovery 81, chat 80, composed 56. No case failed, and no scan of the profile, discovery or composed suite found a secret or a private value.
- **The trusted classifier:** `"full": true`. **The diff:** 47 files, each an owned path, 42 of them not Markdown.
- **Run again by the manager,** on a checkout of `24a3f9b`, with no database: the API's 1123 tests, the proof's 528 and the contract's 66; `makemigrations --check`; lint, format and types on the API and the proof; the contract package's 1177 and the app's 853 with its types and lint; and a second `npm run generate`, which changed nothing. All pass.
- **The manager's own reversals,** twelve, offline, each in a copy. **Eleven fail a test:** the catalog's version not taken with a written set; no refusal for a missing preferences row; the set written in another order; a member's own priorities called Glow's at the first answer; the number one lost; the answers offered in the setting's order; the pointer's version not given back by the reversal; a saved set that matches and is not followed; a lapse that the edit finds without an event of its own; the preferences read without a lock; and the two columns not stored. **The twelfth changes nothing that can happen:** the new read without its check for a profile, since a member with no profile has no preferences row either, and is refused for that.
- **The open point, "A chosen set that comes to match by itself":** the manager ran the story on the code, offline, and it is as the record says. The question is in DM-132.

**What the session addresses to the manager:**

| Point | The manager's answer |
|---|---|
| Should a set that the member chose stay theirs once it comes to match? | **Yes** (DM-132, BS1). Correction C1 builds it, before the exact-head review. Until then the lines above that say the two are compared, and that 0019 has two columns, are true of `24a3f9b` alone |
| `test_every_binding_of_a_label_name_is_pinned`, a test that no list named | **Right to change:** it holds a digest of the values that a case named by the brief goes through |
| `profile_suite.used_database_reasons`, a place that the brief does not name | **Right to change,** and no weaker: it now asks for a version that no seed wrote, so any publication by staff still counts |
| A pick limit of 1 on "looking for" can be published | **Carried** to P07, and the configuration guide warns of it (DM-132, BS4) |
| `starting_answer` has no constraint in the table | **A stated limit,** and right (DM-132, BS4). The review is asked to judge it too |
| Some commands ran outside the empty environment; the parts were committed in another order | Noted. No forbidden name was present, and no value was read |

**A pull request that is not the manager's:** number 76 was opened from this session's branch at 16:37:54 UTC, not as a draft, under Nathan's account. The session says that it opened none. It names `5d8b29a`; its run 51976548570 passed, and Codex completed a code review of that commit with no finding. The manager closed it unmerged at 16:55:51 UTC (OD-117), since its own, 77, carries the same commits with the records. Codex also read `89d1137`, the same code, on 77, with no finding.

## C1: a set that the member chose stays theirs (26 December 2026)

**What it does:** the server remembers whether the "looking for" set goes with the member's answers, by a mark on the preferences row, `looking_for_follows`. Until now it compared the two lists, so a set that the member chose, and that a later answer came to match, was moved with the next one (DM-132, BS1 to BS3; the brief's revision 3, D2, D3, D4, D6 and check 3).

- **The prompt:** revision 1, from `f68abfe487716a3d585ecdd3d56d780a0703f4ea` of `claude/practical-maxwell-nw906f`, started by Nathan.
- **The branch:** `claude/gallant-albattani-nspfmz`, this session's own, in place of `claude/sv2-s-c1`, as the prompt allows.
- **The code head:** `f091ff7a6aca996e72bca3b7363460db1cde36db`, one commit. The records commit, this file alone, follows its run.
- **Where it ran, names only.** `Glow App - No Stream`. None of the three HDE names, and none beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`. No value was read or printed.
- **Versions:** Python 3.12.14, Node 24.19.0, npm 11.9.0.
- **The start gate** passed: the checkout was unshallowed, both lines printed, the list was empty and the count was 0.

### What changed, and why

- **The column,** in 0019 itself, false at first, with no constraint. No new migration.
- **`_start_preferences`:** a later answer moves the set when the mark says so. Glow's write sets the mark. It still looks whether the set already holds the new answers, only so that the same answers in another order make no step.
- **`set_preferences`:** the set that comes in is compared with the one held before it is written. The same in any order leaves the mark. Another one sets it to whether it is exactly the member's answers.
- **Both saves name the column.**
- **The read** gives the mark and compares nothing. `own_starting_point` takes the row alone.
- **D4's rule** is as it was. `follows` in `profile_fields.py` changed in its words alone: it says what D4 takes back and what a save makes of the mark, never whose a held set is.

### The table, row by row

"Offline" is the new class `WhoseSetTests` in `test_sign_up_offline.py`, eight tests. On the database it is one case, `sv2s.a_set_of_their_own_stays_theirs`: 39 steps of six members, each with the set, the mark in the row and what the read says.

| What happens | The mark says | Offline | In the case |
|---|---|---|---|
| Glow writes the set, at the first answer or a later one | yes | `test_glows_write_says_yes_at_the_first_answer_and_at_a_later_one` | Each newcomer; the third story's second answer; the answer after the way back |
| The member saves another set, exactly their answers, in any order | yes | `test_a_saved_set_goes_with_the_answers_when_it_is_exactly_them` | "The way back", in another order |
| The member saves any other set, everyone included | no | `test_any_other_saved_set_is_the_members_own` | Wider, narrower and everyone |
| The set is sent back as it is, in any order | as before | `test_the_set_sent_back_stays_whose_it_was` | Saves about gender, in both orders, with each mark |
| An answer changes while the set is their own | no | `test_dm132s_three_stories_…`, `test_a_set_saved_before_the_first_answer_…` | The three stories; the set saved before the first answer |
| The sensitive-fields consent is taken back | as before | `test_withdrawing_the_sensitive_fields_consent_leaves_the_mark` | One member with each mark |

`test_both_saves_name_the_mark_among_the_columns_they_write` is the eighth: the tables in memory keep what a save does not name, so the names are looked at.

### Earlier tests changed

**None that the prompt does not name.**

| Test | What changed |
|---|---|
| `test_sv2s_migrations_follow_0018` | 0019's digest, its operations, the new column's default, and that no constraint names it |
| `test_only_the_recompute_writes_a_profiles_state` | Two line numbers, 1238 to 1244 and 1258 to 1264 |
| `test_the_first_answer_writes_both_in_one_step_before_the_recompute` | The column among those the answer's save writes |
| `test_what_a_member_set_before_it_stays_…`, `test_the_read_takes_no_pointer_…` | The rows in memory have the column; no assertion moved |
| `test_the_case_count_is_pinned` and `SV2S_CASES` (`test_profile_offline.py`) | 121, and the new case's name |
| `_facts` (`starting_cases.py`) | It takes the row's mark in place of comparing |

`seed_population` gives its rows the mark. By running, every other database case holds as it was. In the test files changed, four comments, a docstring and one result line that stated the old rule were reworded.

### The words

DM-132's section 8, its seven pairs, by a script that reads them from the report and found each old passage once. The paragraph of `production-contracts.md` names revision 3 and DM-132. `npm run generate` then wrote two of the app's files. The proof's README has the new case and the count.

**Three sentences of `data-model.md` are now behind, and no pair covers them.** They are left as they are, for the manager:

- "SV2-S's two columns say to someone who reads the table": there are three, and the new one tells such a reader whether this member's set goes with their answers or is one of their own;
- "`set_preferences` sets the first and nothing clears it; `set_field` sets the second": `looking_for_follows` is written by both;
- "The sensitive-fields consent's withdrawal changes neither": it changes none of the three.

### Lines of this record that C1 changes

They stay above as they were written, true of `24a3f9b` alone:

- "0019 has the two columns" (Part 1), "nor the two columns" (the withdrawal's row) and "the two columns' names" (the scans): there are three;
- "`follows`, which D2, D3 and D4 share" (Part 2): D2 goes by the mark;
- the way "A chosen set that comes to match by itself": closed;
- the profile suite's twelve cases and 120: thirteen, and 121. The API's 1123 tests: 1131.

### The count of lines

From `f68abfe` to the code head, in every file but Markdown and tests. Docstrings and comments count.

| File | Added | Removed |
|---|---|---|
| `glow_profiles/operations.py` | 26 | 20 |
| `glow_persistence/migrations/0019_starting_points.py` | 11 | 4 |
| `glow_profiles/contract.py` | 5 | 6 |
| `glow_domain/profile_fields.py` | 5 | 2 |
| `glow_persistence/models.py` | 4 | 0 |
| `packages/contracts/production/gapp-api-v1.schema.json` | 1 | 1 |
| **Together** | **52** | **33** |
| Apart, generated: `gapp-api-v1.ts`, `validators.js` | 2 | 2 |

### Reversals

Each in a copy, against `test_sign_up_offline.py` and against SV2-S's thirteen cases on PostgreSQL. **Fifteen, all caught on both sides.** The new case fails for every one of them; the last column names what else does.

| Reversed | What fails offline | What the new case says | Other cases that fail |
|---|---|---|---|
| The mark left out of the answer's save | `both_saves_name_the_mark_…`, `the_first_answer_writes_both_…` | "it goes with their answers, or is their own" | Six |
| Left out of the sets' save | `both_saves_name_the_mark_…` | The same | `a_changed_answer_…` |
| Glow's write does not set it | Ten, `glows_write_says_yes_…` among them | The same | Six |
| Compared after the new set is written | Seven, `any_other_saved_set_…` among them | The same | `a_changed_answer_…` |
| Compared with the set held in one order only | `the_set_sent_back_…` | The same | |
| Compared with the answers in one order only | `a_saved_set_goes_with_the_answers_…` | The same | |
| A save about gender sets it | `the_set_sent_back_…` | The same | |
| A save about gender clears it | Three, `the_set_sent_back_…` among them | The same | Three |
| A later answer compares again | Four, `dm132s_three_stories_…` among them | "the set is the one the step leaves" | |
| The read compares again | Five, `dm132s_three_stories_…` among them | "the read says what is so" | |
| A first answer sets it although the sets were saved | Three, `a_set_saved_before_the_first_answer_…` among them | "it goes with their answers, or is their own" | `what_was_set_before_…` |
| Exactly the answers, saved, does not set it | `a_saved_set_goes_with_the_answers_…` | The same | |
| *Not asked for:* an answer that comes to match sets it | Five | The same | |
| *Not asked for:* another set does not clear it | Seven | The same | `a_changed_answer_…` |
| *Not asked for:* the consent's withdrawal clears it | `withdrawing_the_sensitive_fields_consent_…` | The same | |

### Every check

| Check | Result |
|---|---|
| The trusted classifier, from `main` at `046d581`, outside the checkout, `python3 -I`, full SHAs, `--merge-base` | `"full": true`, `behavior-or-empty` |
| The diff from `f68abfe` | 19 files, each in an owned path |
| The API: `manage.py check`; `makemigrations --check --dry-run`; `manage.py test tests` | No issues; no changes; 1131 pass (1123 before) |
| The proof's offline tests | 528 pass, as before |
| `ruff check`, `ruff format --check`, `mypy`, in both | Pass |
| The contract's Python tests; `npm run check` | 66 pass; 1177 pass |
| A second `npm run generate` | Changes nothing |
| `npm run check --prefix apps/mobile` | 853 pass |

The API's and the proof's offline tests ran here by module, side by side. CI ran each whole.

### Local database runs (iteration, not evidence)

On throwaway clusters under P06.DB's D4: PostgreSQL 16.16 from the machine's own binaries, `initdb` for each run, `127.0.0.1`, SCRAM, generated values, migrations through the proof's own command, all removed afterwards. On the code head, whole and side by side: **profile 121 of 121 (225 s), discovery 81 of 81 (325 s), composed 56 of 56 (268 s).** The reversals ran SV2-S's own cases alone, through a small script outside the repository.

### The run of record

**[51984389526](https://github.com/amthorn78/glow-dating-app/actions/runs/51984389526)**, a push of `f091ff7a`, 26 December 2026, first attempt: fourteen of fourteen jobs, "Application checks passed".

| Job | Duration | What it counted |
|---|---|---|
| Change scope | 5 s | Every check runs |
| API checks | 149 s | 1131 tests, and the contract's 66 |
| Mobile checks | 501 s | The contract package's 1177 tests, the app's 853 and 116 rendered |
| App journey checks | 254 s | 9 |
| API mobile smoke | 83 s | |
| API artifact checks | 19 s | |
| Stream proof checks | 73 s | 648 tests |
| Database proof checks (ordering) | 555 s | 56, 108 and 66 cases. Each database job also ran the proof's 528 offline tests |
| Database proof checks (identity) | 173 s | 55 cases |
| Database proof checks (profile) | 334 s | 121 cases, the new one among them |
| Database proof checks (discovery) | 447 s | 81 cases |
| Database proof checks (chat) | 457 s | 80 cases |
| Database proof checks (composed) | 362 s | 56 cases. The concurrency run: 722 writes of 22 kinds in 45 s, 22 pushes, no deadlock |
| Foundation gate | 3 s | "Application checks passed" |

The scans of the identity, profile, discovery, chat and composed suites were clean.

### Limits and deviations

- **The mark has no constraint,** as DM-132 has it (BS4). The two writers hold it, under the account row's lock. A row changed by hand could say yes for a set that is not the answers, and the next answer would then move it.
- **A member whose own set has come to match** cannot join the two by saving the same set again (BS3).
- **Not every file was read whole,** as the prompt asks. The code that changed, the brief, DM-132, this record, the API's and the contract's READMEs and `test_sign_up_offline.py` were, but for parts of `operations.py` and `contract.py` that C1 does not touch. Of `models.py`, `profile_cases.py`, `discovery_support.py`, the other three test files, the two guides and the proof's README, the parts that name this work were read, found by search.
- **The empty environment:** the tests, the checks, the installs, `npm`, the push and every process that met a database ran under `env -i` with their own variables. Some reading Git commands, `gh`, file commands and the scripts that made the edits ran in the session's own shell, in which none of the forbidden names was present.

## Manager verification of SV2-S C1 (26 December 2026)

App Manager 18 read C1's whole change at its code head, `f091ff7`, line by line, with its tests, its case and this record's section, against DM-132's BS1 to BS3, the brief's revision 3 and the prompt. **The code does what BS2's table says, in each of its six rows, and no more; only owned paths changed; and no earlier assertion moved that the prompt does not name.** The branch is merged into the manager branch.

- **The run of record,** 51984389526: a push of `f091ff7`, first attempt, fourteen of fourteen jobs, "Application checks passed". The counts, read from the jobs' logs and result files, are the record's: 1131, 528, 66 and 648 tests, the contract package's 1177, the app's 853 and 116; ordering 56, 108 and 66, identity 55, profile 121, discovery 81, chat 80, composed 56. No case failed, and no scan found a secret or a private value.
- **The trusted classifier:** `"full": true`. **The diff:** 19 files, each an owned path.
- **Run again by the manager,** on a checkout of `f091ff7`, with no database: the API's 1131 tests, the proof's 528 and the contract's 66; `makemigrations --check`; lint, format and types on the API; the contract package's 1177 and the app's 853; and a second `npm run generate`, which changed nothing. All pass.
- **The manager's own reversals,** eight, offline, each in a copy. **Six fail a test:** everyone keeps the mark; a wider set counts as the answers; the mark that a save can set and never clear; a saved set that never goes with the answers again; a set of the member's own that joins once an answer matches it; and a read that goes by whether the sets were saved.
  - **One changes nothing that can happen:** the first answer going by the mark too, since no mark is set before it.
  - **One shows a missing test:** D4's rule tied to the mark passes every offline test. The brief takes back a set that holds just the answers, *whoever chose it*. No test has one of the member's own while the field may not be narrowed. The manager ran that story on the code: the save about gender is taken, and the set and its mark stay.

| Point | The manager's answer |
|---|---|
| Three sentences of `data-model.md` that C1 left behind | **Corrected by the manager,** in the commit that holds this section |
| The missing test of D4 for a set of the member's own | **Carried** to the next change to `test_sign_up_offline.py`: the code is right, no acceptance check rests on it, and it is no security boundary. The review is asked to judge that |
| Files read in part, and commands outside the empty environment | Noted. No forbidden name was present, and no value was read |

**Next:** the pull request's run and Codex; [the exact-head review](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-review-prompt.md), revision 2, on this head.

## Exact-head review of SV2-S (26 December 2026)

- **The review:** an independent session in Nathan's Codex environment, from [the review prompt](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-review-prompt.md)'s revision 2 at `d0045b2`, of code head `f091ff7`. **Verdict: changes requested,** with one blocking finding, five that should be fixed, and nits. Start gate and classification passed.
- **Where its report is:** at Nathan's word it is in the private repository `amthorn78/glow-docs`, `6ef5a5b`, branch `docs/20261226-glow-app-sv2-s-review`. It asks to stay there, so nothing is quoted from it here. Two nits on `main` are held on a private Notion page under SV2-S's row until DM-133 says whether they may be written in public.
- **What it found right:** correction C1, against each row of DM-132's table; one step and one transaction; the owner's read; D4, in the manager's missing case too; a profile without words; both migrations, with their two looks; and the contract's change.
- **What it ran:** the API's 1131 tests, the proof's 528, the contract's 66 and 1177 and the app's 853; the profile and discovery suites whole on PostgreSQL 17.11, 121 and 81; the composed suite twice, 55 of 56 each time (R1); fifteen changed copies, each caught, and a sixteenth, the manager's known one, that is not; 9,300 steps of made-up members against its own model of the rules; and nine more pairs of commands at once.
- **Its limits:** Python 3.12.15 in place of 3.12.14, no Docker, and large unchanged files read in part.

| Finding | What | The manager's check |
|---|---|---|
| B1, blocking; behaviour, and who sees whom | A new version of `profile.starting_points` may move a finer answer to another main one, or make a main one finer. Answers held from before then share an ID with answers that mean something else. So two people with different main answers, neither with a set of their own, can see each other, like and match | **Right.** Run on the code, offline: "casual" moved from romance to friendship is published with no refusal, and the two members' answers and sets then share it. The lists have a rule against the like (a published value is never removed), and this setting has none. **The manager's brief missed it** (AM18-20) |
| S1, should fix; behaviour | After such a version, the same answer saved again, with nothing changed, can have another first main answer, and moves the member's priorities | **Right,** run on the code. It has B1's cause: with every answer kept in its place it cannot happen |
| S2, should fix; a member's choice | Priorities that a member set and cleared before their first answer are given back by it. A clearing after it stays | **Right,** run on the code. The manager's prompt says so ("this prompt"), against the rule that a clearing is the member's own word |
| S3, should fix; evidence that check 12 rests on | The case that says "each event" reads the events of the preferences row alone, and looks for two of the three columns' names. The review found nothing that leaks | **Right,** by reading the case |
| S4, should fix; a claim | This record says that a page or a like in between is refused as stale. That is so for the member who saves. Somebody else's open page only leaves that member out at its next check, and an answer already on its way still shows them | **Right.** The line above is false as it stands, and is corrected with DM-133's words |
| R1, should fix; OD-21 | The concurrency run failed three times of three on the reviewer's machine: three or four waits for an account's row met their time limit. On `main` it passed, once. *(This line said "their 5 seconds" until C2's verification. A request's wait ends after 4: AM18-23.)* | **The failure is right; its cause is not known.** The same limit was met in two reviews before SV2-S existed, of SV5 C2 and of SV2-L. In CI the run has passed each time since SV2-S began. To the Dev Manager |
| Nits | Seven on words and small tests; and three limits: what the priorities show after a publication, a form filled in on one phone while another changes the answer, and rows older than 0019 | To the Dev Manager, with a proposal for each |

**The Dev Manager's answer, DM-133** (`d5f812d`), is accepted as written:

| Finding | Disposition |
|---|---|
| B1, S1 | **C2:** a new version of the setting keeps every answer of the version before it in its place. The Dev Manager tried 400 sequences of random publications: with the rule nobody shares an answer without sharing a main one |
| S2 | **C2:** the clearing stays, by `priority_day`, which nothing may ever empty |
| S3 | **C2:** the case reads every event that its exchange wrote and says how many, with a control for each place |
| S4 | **Corrected in this record,** in the Dev Manager's words |
| R1 | **Not brought by SV2-S:** the same limit was met in 2 of 5 runs before it, in the same environment, and never in 88 runs of CI that it read, nine of them with SV2-S's code. Whether SV2-S makes it likelier is measured beside C2: ten runs by the review's own session, five on `main` and five on `f091ff7`, in turns. **The rule, set before the first run:** SV2-S's side is clearly worse if it meets the limit in at least three runs more, or if its five runs have ten or more waits over a second together and at least twice as many as `main`'s. Then it goes to the Dev Manager before the merge, and also if neither side has such a wait. The cause is an item of its own, M11 |
| Nits | N1, N4 and the code's part of N6 in C2; N3, N7 and the rest of N6 by the manager, with this batch, and N7's part in the guides with C2; N2 and N5 carried, each to its file's next change |
| Limits | "At launch" goes into D8. A page filled in on one phone while another changes the answer is carried to AC3 |
| Two nits on `main` | May be public (BT8). **One:** the value scans can still count a clean run, where a held date's eight digits are the first eight characters of a random identifier, one chance in 2 to the power of 32 for one date and one identifier. A stated limit, with no change. **Two:** `Preferences.policy_version` also moves with a save of the filters, and does not move when the sensitive-fields consent is taken back. The data model says so from this batch on, and the model's comment with C2 |

**Next:** [correction C2](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-c2-prompt.md), and its delta review.

## C2: an answer keeps its place, and a clearing before the first answer stays (26 December 2026)

**What it does:** a new version of `profile.starting_points` keeps every answer of the version before it in its place, so two people who share a finer answer share its main one too, whenever each of them answered. Priorities that a member set and cleared before their first answer stay cleared. The case on what leaves the server reads everything that its exchange wrote (DM-133, BT1 to BT3, BT6 to BT8; the brief's revision 4, D1, D2, D8 and checks 1, 9 and 12).

- **The prompt:** revision 1, from `d72e018c2b7059a8e778baaacf20dd2f559aac69` of `claude/practical-maxwell-nw906f`, started by Nathan.
- **The branch:** `claude/bold-pasteur-4545cx`, this session's own, in place of `claude/sv2-s-c2`, as the prompt allows.
- **The code head:** `ebe5e747129bccb6622eb08ab251486057a8a7ef`, one commit. The records commit, this file alone, follows its run.
- **Where it ran, names only.** `Glow App - No Stream`. None of the three HDE names, and none beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`. No value was read or printed.
- **Versions:** Python 3.12.14, Node 24.19.0, npm 11.9.0.
- **The start gate** passed: the checkout was unshallowed, both lines printed, the list was empty and the count was 0.

### Each finding, what changed, and why

| Finding | What changed |
|---|---|
| B1, S1 | `_starting_point_refusals` takes the version before, which `publish` already reads under the setting's lock. `_places` pairs each answer with its main one, and a main one with itself. Every pair of the version before must be in the new one, so one comparison refuses all four crossings. It is judged last, and only where nothing else refuses, so each other crossing keeps its one name. The limit is `starting_points_keep_each_answers_place`. Nothing else is read, and no history |
| S2 | `_start_preferences` gives the ten at the first answer only where `priority_day` is empty. The column's comment says that nothing may ever empty it, and what now reads it |
| S3 | The case reads every outbox row after the last one before its exchange, by `sequence`, with every text column that the model has, and holds that they are three `profile_field_changed` and three `preferences_changed`, in turn. Its check, `told_in`, is one function over rows and lines |
| N1 | The texts of two limits, and the same words in the module's docstring |
| N4 | `check`, in the case on the profile edit, asks for `visible` where nothing demotes |
| N6, the code's part | `seed_population`'s docstring: "about" before each share |
| BT8 | The comment on `Preferences.policy_version` |
| D4's missing test | Added, below |

`set_priorities`' docstring said that a clearing makes the member "again one who has set nothing". That is no longer so, and it now says that they hold none again.

### The tests and cases

| What | Where | What it shows |
|---|---|---|
| `test_an_answer_keeps_its_place_for_good` | Offline, `LimitTests` | Eight crossings refused by the limit's name: an answer dropped, main or finer; a finer one moved, or made main; a main one made finer; two changed over; one dropped where another is added. Seven taken: the same again, an answer more of each kind and of both, another order of each, other priorities. What only the version before brought is kept |
| `test_the_same_answer_after_a_good_version_moves_nothing` | Offline, `LaterAnswerTests` | Three answers saved again after a good version move nothing. The same two main ones in the other order still do |
| `test_what_a_member_set_before_it_stays_and_so_does_a_clearing` | Offline, turned round | Given and cleared, on the same day and on an earlier one: still cleared, also at the answer after it. A clearing with nothing to clear is no choice, and the ten are given |
| `test_a_set_of_their_own_that_matches_by_itself_is_taken_back_too` | Offline, `SetsGlowWroteTests` | D4's missing test: taken in a save about gender while the field may not be narrowed, and still theirs |
| `test_a_looking_for_set_that_a_member_chose_is_held_and_everyone_is_not` | The proof, offline | `sets` holds a chosen set, and not "all" |
| `test_what_leaves_is_looked_for_in_every_event_and_log_line` | The proof, offline | `told_in` finds each of the seven names, and a held form, in each column of each event and in a log line |
| `sv2s.a_publication_is_whole_and_moves_no_member` | Profile | Five crossings of the new limit beside the six before, with nothing written. A version with a main answer more and a finer one beside it, another order and other priorities is taken. The next one without them is refused, and so is each move of an added one. The same answer again moves nothing of the preferences, their version included |
| `sv2s.what_was_set_before_the_first_answer_stays` | Profile | S2, as offline, in the rows and in the read |
| `sv2s.nothing_of_a_start_leaves_but_to_its_owner` | Profile | S3, with 29 planted copies, each seen in the place where it was planted: each name in the key of an event of each kind and in a log line, and a held form in each column. Nothing is planted in the table. The columns read are held equal to those that PostgreSQL says could hold text |
| `sv2s.a_refused_move_leaves_two_main_answers_apart` | Discovery, **new**, the 82nd | B1's story to its end, for a finer answer moved and for one made main. Refused by name; the friend from before and somebody who signs up afterwards cannot take the answer; neither sees whoever gave it before, in either direction; and a like is refused both ways, with nothing written |

The two answers that the profile case adds stay in that database's setting for good. The list never names them. The case starts from the version that it finds and ends with that version's order and priorities.

### What the scans look for now, and what they cannot tell

- **Two forms more,** in every suite's value scan: an answer beside its name in JSON without a space, and a "looking for" set that a member chose, in each form of an answer.
- **"All" is not held:** it is ordinary text.
- **A yes or no alone is not looked for:** `true` beside no name could be anything. The names of the two columns that hold one are looked for, in the case's own exchange alone.
- **In that exchange** the case looks for the bare IDs of the four answers given in it, `creative-collaboration`, `friendship`, `romantic-relationship` and `casual`, and for all three columns' names. Over a whole run the bare IDs still cannot be told from other text.

### Earlier tests changed

**None that the prompt does not name.**

| Test or case | What changed |
|---|---|
| `test_what_a_member_set_before_it_stays_and_what_they_cleared_is_given` | Turned round, and renamed as above |
| `test_only_the_recompute_writes_a_profiles_state` | Two line numbers, 1244 to 1245 and 1264 to 1265 |
| `sv2s.what_was_set_before_the_first_answer_stays` | Turned round. It runs within one UTC day, since it now reads the day |
| `sv2s.a_publication_is_whole_and_moves_no_member`, `sv2s.nothing_of_a_start_leaves_but_to_its_owner` | As above. The first can no longer put the seed's version back, so it leaves its two answers in |
| `completion.the_profile_edit_never_takes_a_profile_out_of_sight_by_itself` | N4 |
| `test_an_answer_and_its_start_are_seen_in_each_form_the_code_could_print` | The form without a space |
| `test_the_case_count_is_pinned` and `SV2S_CASES` (`test_discovery_offline.py`) | 82, and the new case's name. The profile suite's 121 stays |

### The words

DM-133's section 9, its nine pairs, by a script that reads them from the report and found each old passage once: `configuration.md` three, `production-contracts.md` two, `data-model.md` four. The proof's README has what the cases show and the count of 82.

**Two passages are left as they are, for the manager:**

- `DiscoveryPriority`'s docstring in `models.py`: "A member's first answer to "looking for" writes the ten that it starts them with". It names no exception, and had none for a set of the member's own before C2 either. The prompt gives this session two comments of that file, and this is a third;
- F04's paragraph in `production-contracts.md` still names the brief's revision 3. No pair covers it.

### Lines of this record that C2 changes

They stay above as they were written, true of the heads they speak of:

- "Then four limits" (SV2-S, Part 1): there are five;
- "The case on what leaves the server looks for one bare name, `creative-collaboration`, and for the two columns' names" (the scans): four, and all three;
- that section's list of what the scans look for: the two forms above come to it;
- the discovery suite's five cases and 81: six, and 82. The API's 1131 tests: 1134. The proof's 528: 530;
- `test_what_a_member_set_before_it_stays_and_what_they_cleared_is_given`, named in the sections above in short: it has another name, and says the opposite of a clearing.

### The count of lines

`git diff --numstat` from `d72e018` to the code head, in every file but Markdown and tests. Docstrings and comments count.

| File | Added | Removed |
|---|---|---|
| `glow_domain/profile_settings.py` | 22 | 8 |
| `glow_persistence/models.py` | 6 | 3 |
| `glow_profiles/operations.py` | 5 | 4 |
| **Together, 48 of the 60** | **33** | **15** |

### Reversals

Each in a copy, against the offline tests and, where a cell says so, against the named case on PostgreSQL. **Nineteen, each caught on at least one side.** An empty cell was not run, or that side cannot see it.

| Reversed | What fails offline | On PostgreSQL |
|---|---|---|
| The rule left out | `an_answer_keeps_its_place_for_good` | The publication; the refused move: "refused by its limit's name" |
| The rule left out, with the new discovery case's checks of the refusals taken out too | | The refused move: "neither sees the other". So the story's end is a check of its own |
| The rule for main answers alone | The same | Both cases, as the first |
| For finer answers alone | The same | The publication |
| An answer may be dropped | The same | The publication |
| The current version not handed on, in the check | The same | Both cases |
| Not handed on, by the store | **Nothing** | Both cases |
| *Not asked for:* judged beside the other limits | `each_crossing_is_refused_by_name` | The publication |
| The first answer goes by what is held | `what_a_member_set_before_it_…` | "a clearing before the answer stays" |
| By the day's count | The same | The same |
| *Not asked for:* D4 tied to the mark, the manager's own of C1 | `a_set_of_their_own_that_matches_…` | |
| *Not asked for:* a cleared summary pauses the profile (N4) | | "the cleared summary: demoted, or left visible" |
| The events read by the preferences row alone | | "three saved answers write three events of the answer and three of the preferences" |
| A text column left out | | "each with all of its text" |
| Each of the three columns' names left out, one at a time | `what_leaves_is_looked_for_…`, each time | "seen in a key", each time |
| *Not asked for:* the form without a space left out | `a_looking_for_set_…`, `an_answer_and_its_start_…` | |
| *Not asked for:* a chosen set not held | `a_looking_for_set_…` | |

### Every check

| Check | Result |
|---|---|
| The trusted classifier, from `main` at `046d581`, outside the checkout, `python3 -I`, full SHAs, `--merge-base` | `"full": true`, `behavior-or-empty` |
| The diff from `d72e018` | 17 files, each in an owned path |
| The API: `manage.py check`; `makemigrations --check --dry-run`; `manage.py test tests` | No issues; no changes; 1134 pass (1131 before) |
| The proof's offline tests | 530 pass (528 before) |
| `ruff check`, `ruff format --check`, `mypy`, in both | Pass |
| The contract's Python tests | 66 pass |

The proof's offline tests were run once without `GLOW_ENV=test`, which CI sets: three of the chat suite's then refuse their samples. With CI's command all pass. Nothing of the contract or the app changed, so their Node checks were left to CI.

### Local database runs (iteration, not evidence)

On throwaway clusters under P06.DB's D4: PostgreSQL 16.16 from the machine's own binaries, `initdb` for each run, `127.0.0.1`, SCRAM, generated values, migrations through the proof's own command, all removed afterwards. On the code head's code, whole and side by side: **profile 121 of 121 (370 s), discovery 82 of 82 (502 s), composed 56 of 56 (389 s).** Each suite's scans were clean. The concurrency run met no time limit there. The reversals ran the named cases alone, through a small script outside the repository.

### The run of record

**[52017514380](https://github.com/amthorn78/glow-dating-app/actions/runs/52017514380)**, a push of `ebe5e747`, 26 December 2026, first attempt: fourteen of fourteen jobs, "Application checks passed".

| Job | Duration | What it counted |
|---|---|---|
| Change scope | 7 s | Every check runs |
| API checks | 175 s | 1134 tests, and the contract's 66 |
| Mobile checks | 560 s | The contract package's 1177 tests, the app's 853 and 116 rendered |
| App journey checks | 302 s | 9 |
| API mobile smoke | 100 s | |
| API artifact checks | 22 s | |
| Stream proof checks | 73 s | 648 tests |
| Database proof checks (ordering) | 554 s | 56, 108 and 66 cases. Each database job also ran the proof's 530 offline tests |
| Database proof checks (identity) | 139 s | 55 cases |
| Database proof checks (profile) | 386 s | 121 cases |
| Database proof checks (discovery) | 487 s | 82 cases, the new one among them |
| Database proof checks (chat) | 459 s | 80 cases |
| Database proof checks (composed) | 413 s | 56 cases. The concurrency run: 510 writes of 22 kinds in 47 s, 51 pushes, no deadlock and no statement ended |
| Foundation gate | 3 s | "Application checks passed" |

The scans of the identity, profile, discovery, chat and composed suites were clean.

### Limits and deviations

- **The rule holds from version to version, and trusts the store.** A version written into the table by hand is not judged.
- **Nothing ever leaves,** so the schema's bounds, 50 main answers and 50 finer ones beside each, now count every answer ever named. No launch value is near them.
- **No offline test sees whether the store hands on the current version.** The two database cases do.
- **Not every file was read whole,** as the prompt asks. The brief, DM-133, this record, `CLAUDE.md`, `AGENTS.md`, `profile_settings.py`, `starting_cases.py`, `starting_discovery_cases.py`, `profile_support.py` and `test_sign_up_offline.py` were. Of `operations.py` all but its last part was, and of the API's README its second half. Of `models.py`, `discovery_support.py`, `profile_cases.py`, `discovery_cases.py`, the other test files, the three guides and the proof's README, the parts that this work touches were read, found by search.
- **The empty environment:** the tests, the checks, the installs, the commit, the push and every process that met a database ran under `env -i` with their own variables. Reading Git commands, `gh`, file commands and the scripts that made the edits, the copies and the throwaway clusters ran in the session's own shell, in which none of the forbidden names was present.

## Manager verification of SV2-S C2 (26 December 2026)

App Manager 18 read C2's whole change at its code head, `ebe5e74`, line by line, with its tests, its cases and this record's section "C2", against DM-133's BT1 to BT3, BT6 to BT8 and its section 9, the brief's revision 4 and the prompt. **The code does what DM-133 asks and no more; only owned paths changed; and no earlier assertion moved that the prompt does not name.** The branch is merged into the manager branch.

- **The run of record,** 52017514380: a push of `ebe5e74`, first attempt, fourteen of fourteen jobs, "Application checks passed". The counts of the offline tests, and of the cases that the manager read in the jobs' logs, are the record's: 1134, 530 and 66 tests; the thirteen cases of SV2-S in the profile suite and six in the discovery suite; and the concurrency run, 510 writes, with no statement ended.
- **The count of lines,** from `git diff --numstat d72e018 ebe5e74`: 33 added and 15 taken out in three files, **48 of the 60.** A delta review is enough (DM-133, BT7).
- **The trusted classifier:** `"full": true`. **The diff:** 17 files, each an owned path.
- **DM-133's section 9:** its nine pairs, by script. Each old passage stands once at `d72e018`, and the three guides at `ebe5e74` are those texts with exactly these pairs applied.
- **Run again by the manager,** on a checkout of `8df2a31`, with no database: the API's 1134 tests, the proof's 530 and the contract's 66; `manage.py check`; `makemigrations --check`; lint, format and types in both. All pass.
- **The manager's own reversals,** eight, offline, each in a copy, **all caught:** the rule by names alone, without places; the two versions held to be the same; the comparison the other way round; places counted by position; the priorities counted as part of a place; a first answer that never gives the ten; one that always does; and one that gives them where the clearing was on another day.
- **The claims,** each held against the code: "every outbox row after the last one before its exchange", by `sequence`; "every text column that the model has"; the 29 planted copies; and "under the setting's lock" (`settings_store.publish`). No sentence was found that says more than the code. *(Three do: C2's delta review, N2, N4 and N5; AM18-26.)*

| Point | The manager's answer |
|---|---|
| `DiscoveryPriority`'s docstring says that a first answer writes the ten, with no exception | **Carried** to the next change to `models.py`: it was as imprecise before C2, and no check rests on it |
| F04's paragraph in `production-contracts.md` names the brief's revision 3 | **Corrected by the manager,** in the commit that holds this section |
| The schema's 50 main answers, and 50 finer ones beside each, now count every answer ever named | A stated limit. No launch value is near it |
| Files read in part, and commands outside the empty environment | Noted. No forbidden name was present, and no value was read |

**Next:** the pull request's run and Codex; [the delta review](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-c2-delta-review-prompt.md).

## The ten measuring runs of the concurrency case (R1; 26 December 2026)

The review's own session made them in Nathan's Codex environment, by DM-133's BT5: the case `storm.every_writer_at_once_and_no_deadlock` alone, a fresh database for each run, `main` (`046d581`) and SV2-S (`f091ff7`) in turns, one after the other, with PostgreSQL 17.11 and its log of lock waits on. Its report is in the private repository `amthorn78/glow-docs`, `ce4d3b7`, on the review's branch. The figures here are those that BT5 asked for.

| Run | Side | Result | Waits that met the limit | Waits over 1 s | The longest | Writes | Statements watched |
|---|---|---|---|---|---|---|---|
| 1 | `main` | Passed | 0 | 0 | none | 339 | 51,465 |
| 2 | SV2-S | Failed | 4 | 6 | 4.0 s | 299 | 49,908 |
| 3 | `main` | Failed | 1 | 8 | 4.0 s | 323 | 48,197 |
| 4 | SV2-S | Passed | 0 | 0 | none | 341 | 51,693 |
| 5 | `main` | Passed | 0 | 5 | 3.0 s | 347 | 54,160 |
| 6 | SV2-S | Failed | 2 | 8 | 4.0 s | 366 | 54,268 |
| 7 | `main` | Passed | 0 | 3 | 3.2 s | 332 | 53,107 |
| 8 | SV2-S | Failed | 3 | 15 | 4.1 s | 414 | 56,882 |
| 9 | `main` | Passed | 0 | 0 | none | 316 | 51,374 |
| 10 | SV2-S | Failed | 4 | 7 | 4.0 s | 313 | 55,926 |
| **Together** | `main` | 4 of 5 passed | **1** | **16** | | 1,657 | 258,303 |
| | SV2-S | 1 of 5 passed | **13** | **36** | | 1,733 | 268,677 |

**By the rule that stood here beforehand, SV2-S's side is clearly worse, on both of its counts:** three runs more met the limit; and 36 waits over a second are more than ten, and more than twice 16. **So it goes to the Dev Manager before the merge (DM-134).**

- **What it does not show:** a cause. No run had a deadlock. Run 3 shows again that the failure comes without SV2-S. The session could not say that nothing else used the machine, and it ran Python 3.12.15 in place of 3.12.14.
- **Who held the rows:** each wait over two seconds was for an account's row. The log ties three of them to what the holder did: twice the holder had itself waited for an account's row, and once it was a read that takes the row shared.
- **What SV2-S changes in that run, by the manager's reading:** no lock on an account's row, in mode, order or place. The commands and reads that build the catalog send two statements more while they hold the row, and the save of the "show me" sets two reads more. The run saves no answer to "looking for" in its timed part. Its members start with priorities, where on `main` they get them on the way. For each write the two sides sent the same number of statements, 155.9 on `main` and 155.0 with SV2-S.
- **In CI** the run has still never met the limit: 92 runs read so far, thirteen of them with SV2-S's code (DM-133's 88 and nine, and four since: 52015074089, 52017514380, 52025259908 and 52025264213).
- **The answer (DM-134):** SV2-S merges without a further measuring, and M11 finds the cause. The rule was there to have this result looked at. By chance alone it is met about one time in six: dealt at random into two fives, the ten runs meet it in 41 of 252 ways. SV2-S adds two statements to a save of the gender, four to a save of the "show me" sets and two to the catalog's read before it. That is under one in a hundred of all that this run sends, and nothing else of it changes. Whether SV2-S makes the failure likelier in a way that nobody sees is neither shown nor ruled out.

## Delta review of SV2-S C2 (27 December 2026)

- **The review:** an independent session, from [the review prompt](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-c2-delta-review-prompt.md)'s revision 1 at `a6fd6a7`, of code head `ebe5e74`. **Verdict: approve with nits.** No finding is blocking or should be fixed, and none falls in a correction class. Start gate, classification and the count of 48 lines passed. It names no defect that is already on `main`.
- **B1, S1, S2 and S3 are closed on this head,** by its own runs:
  - **the rule:** 180 random chains of publications, 2,536 versions taken and 924 refused for a place, 115,443 pairs of made-up members compared, and no fault. The same walk finds 2,420 faults without the rule, and 41 clearings given back without S2's line;
  - **two publications at once:** the second waited for the first each time, and was then judged against it;
  - **B1's story on the database:** a finer answer moved, one made main, and one dropped and put elsewhere are all refused. With the rule taken out, each story ends in likes both ways;
  - **a clearing** stays, on the same day and on an earlier one, through every other save in between;
  - **what leaves the server:** each control fails when the check is broken, and four real leaks planted in the app's code are caught.
- **What it ran:** the API's 1134 offline tests and the proof's 530, lint and types; the profile and discovery suites whole on PostgreSQL 17.11, 121 and 82, their scans clean; and fifteen reversals. **Not run:** the contract's tests, and the ordering, identity, chat and composed suites. Large files were read around what changed.
- **The runs, as it read them:** 52017514380 and 52025264213, fourteen of fourteen each. Codex found nothing on `a6fd6a7`.

| Finding | What | Disposition |
|---|---|---|
| N1 | The comment on the discovery suite's count says "SV2-S's 5"; it is 6, and the count is right | **Carried** to the next change to `discovery_cases.py` |
| N2 | The proof's README says that copies are planted "in each place". They go into one event of each kind | **Corrected by the manager,** in the commit that holds this section |
| N3 | The exchange also writes the commands' records (`IdempotencyRecord`). The case checks their digest alone, and names no limit for the other columns. Nothing is there today, and these rows do not leave the server | **Carried** to the next change to `starting_cases.py` |
| N4 | The case does not see a value in a log record's extra fields, and none has one today. Its docstring says "answers, sets and priorities", where its exchange saves answers alone | **Carried** with N3 |
| N5 | Two comments say that each of the four refused changes would let two people share an answer. A drop does so only with a second version, which puts the answer elsewhere | **Carried** to the next change to `starting_cases.py` and `test_sign_up_offline.py` |
| N6 | With `profile.narrowing` switched off for "looking for", people with different main answers are shown to each other. That is the switch's design (OD-60), and older than C2. The guide did not say so beside the starting points | **The guide says it,** from this commit on. Carried to P07's page for the setting, and to the next consultation: whether "looking for" should keep that switch, now that it decides who meets whom |

**With it DM-134's terms hold** (BU6): the review approves, and nothing but Markdown has changed since `ebe5e74`. **Next:** the merge of pull request 77.

## The merge of PR77: SV2-S is closed (27 December 2026)

- **PR77** merged into `main` at `e7f4754` on 27 December 2026, 02:07:29 UTC, with the expected head `bf57eb1` pinned. `main`'s tree equals that head's, whose non-Markdown paths equal the code head `ebe5e74`.
- **Its terms held** (DM-134, BU6; the manager workflow, step 7):
  - C2's delta review approved, with nits, none in a correction class, and nothing but Markdown came after `ebe5e74`;
  - after `a6fd6a7`, the Dev Manager's read, came only its report and words, their dispositions, the review's record, two sentences in guides, and the mistakes log with its places in PF02;
  - PR run 52040617491 on `bf57eb1`, first attempt: fourteen of fourteen jobs, "Application checks passed". The concurrency run: 862 writes, no statement ended;
  - **Codex** read the final head once the draft was marked ready: its code review completed on `bf57eb1` at 02:04:28 UTC with no findings;
  - the merge pinned the head.
- **`main`'s push run** 52042229691 on `e7f4754`, first attempt: success, fourteen of fourteen jobs, "Application checks passed" (02:17:06 UTC).
- **The branch cleanup** (run 52042229720) deleted exactly the three merged session branches: `claude/great-volta-0zkdsu` (`5d8b29a`), `claude/gallant-albattani-nspfmz` (`e58db96`) and `claude/bold-pasteur-4545cx` (`8df2a31`). It kept `main`, the four branches on `KEEP` and the unmerged `revert-62-…`.
- **Pruned,** their links pinned at `e7f4754`: the five prompts of SV2-S, its two corrections and their reviews, and the consultations DM-131 to DM-134.
- **What SV2-S leaves,** each with its home in the carried-items file: the screens (AC2, AC3); the console's page for the starting points, and what it says of narrowing (P07); why the concurrency run waits for locks (M11); and the nits of the reviews (the next change to each file).
- **Next:** M10, the app's move to Python 3.14 (OD-118), and beside it AC2's brief, revision 3.
