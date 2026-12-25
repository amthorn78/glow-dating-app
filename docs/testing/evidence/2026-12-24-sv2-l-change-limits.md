# SV2-L: the change limits of OD-64 (evidence)

- **Work item:** SV2-L ([brief](../../planning/sv2-l-change-limits.md), revision 2, whose decisions are the Dev Manager's words, [DM-119](../../continuity/dev-manager/reviews/2026-12-24-dm-119-sv2-l-brief.md); OD-64; OD-68).
- **What it does:** on the server, a member can change their own gender, orientation and relationship status twice each in any 30 days, and correct their birth date once by themselves. Support can lift a limit. A repeated change-and-revert pattern is marked for a later review. A read tells the member what they have left, and when.
- **Nothing here is served to a member before P11.** The profile routes run only under the proof's settings, and since SV5 in the composed server, which runs in development and test alone. No provider, no HDE call, no stored credential.
- **The evidence of record** is the CI run on the code head, below. Every local database run is iteration.

## The session

- **The prompt:** SV2-L's implementation prompt, revision 1, from `735a4555e1f0f2b907796268309cac660e6d621b` of `claude/practical-maxwell-nw906f`, started by Nathan.
- **The branch:** `claude/keen-cray-sn76tl`, this session's own, in place of the prompt's `claude/sv2-l`, as the prompt allows. Its name matches `claude/**`, so the Foundation workflow runs on its pushes.
- **The code head:** `eb75c572d63cc77833c8360f7dc7238b911aed25`. The records commit (this file alone) follows the run of record.

| Commit | What |
|---|---|
| `03541e2` | SV2-L, part 1: the change limits' setting, the counted changes' table and their migrations (OD-64) |
| `c16d24b` | SV2-L, part 2: the three writers hold each change to its limit, and the withdrawal erases the values left |
| `91db882` | SV2-L, part 3: support lifts a change limit, and a staff read of the marked changes |
| `0c05b0e` | SV2-L, part 4: the contract gains OwnChangeLimits (F02 and F04, the owner only) |
| `9690a3b` | SV2-L, part 4: GET api/v1/profile/change-limits, what a member has left and when |
| `d8cf850` | SV2-L, part 5: the retention sweep's sixth step, for the counted changes (D6) |
| `3d3becc` | SV2-L, part 6: the proof on PostgreSQL |
| `7105ffd` | SV2-L, part 6: the guides |
| `fffd08c` | SV2-L: the offline table applies every column a lift writes |
| `c71a132` | SV2-L: ProfileChange's docstring says what the sweep does with a row |
| `d70d562` | SV2-L: the proof's HTTP case holds its two commands under the longest request time |
| `9b2b714` | SV2-L: nothing of the limits is read before a birth date is judged |
| `5f3ad1a` | SV2-L: the proof README says what the case of a date under 18 now shows |
| `eb75c57` | SV2-L: the concurrency run no longer uses up the pairs that never matched |

## Where it ran

- **The environment, names only.** None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` was present, and no name beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN` and `GH_NO_UPDATE_NOTIFIER`. No value was read, printed or passed on, but for the GitHub client's own use of its token.
- **Every repository command** ran in an environment that began empty (`env -i`), with only its own variables. An install also had the proxy and CA variables, by name.
- **Versions:** Python 3.12.14, Node 24.19.0, npm 11.9.0. PostgreSQL 17.11, from the image the workflow pins by digest.
- **The start gate:** the checkout was shallow and was unshallowed. `HEAD` was `735a455`; that commit was on the live manager branch; PR69's merge was present; no path but Markdown differed from `main` at `23c7429`; no owned path had moved on the live branch; and no SV2-L record existed. Neither branch had moved when the code was pushed.

## What was built, and why

### Part 1. The setting, the table and their migrations (D2, D6)

- **`profile.change_limits`** (`glow_domain/profile_settings.py`): a closed schema, its launch default, its reason `OD-64`, and six fixed limits, each refused under a name of its own. It is not one of the catalog's settings, so a publication makes no member's catalog stale.
- **`ProfileChange`** (`glow_persistence/models.py`, migration 0015): one row for each counted change. The database holds D6's rules too: a closed field name (`profile_change_field`); no digest, return or mark on a birth date's row (`profile_change_birth_date`); a digest of 64 hexadecimal characters or none (`profile_change_digest`); and a version of 1 or more.
- **The seed** (migration 0016): a literal copy of the default, held equal to it by a test. Both migrations are pinned by their SHA-256.
- **One index** (`profile_change_lookup`: account, field, time), for the question every writer asks. The sweep and the staff read have none, as no other sweep has one; the table is short, since a member adds a few rows a month at most.

### Part 2. The writers (D1, D3, D5)

- **`glow_profiles/change_limits.py`** is the one place that counts, digests, and finds a return or a mark. The three writers call it after their own checks and before their first write; the withdrawal calls it to forget the values left; the member's read asks the same function what is left.
- **A forced change** is judged by `own_value_refusal` on the set held, the rule the writer already applies to a new choice.
- **The birth date** is told apart from a first date by the age state's version, which only the age port's one transition moves. A test pins that.
- **The pointers:** each writer takes the limits' pointer in its one `read_shared` call. `set_field` adds it to the call it had. The two birth date writers take it with `consent.onboarding`, once a replay is answered and the date is judged, so nothing of the limits is read before that.
- **No lock was added.** The account row's lock is what keeps two commands of one member apart. The API still makes 50 `select_for_update` calls, as the proof's lock scan counts them.
- **The refusal:** `rate_limited` (429), never retryable, with no `Retry-After`, and one constant reason code for each field.

### Part 3. What support has (D7)

- **`staff.lift_change_limit`:** the changes counted so far in one field stop counting, with an audit row under the account and `change_limit.<field>`. For the three fields the reason is the fixed word `member_request`. For the birth date the staff member gives one, and the lift is refused while the age state is `unknown`.
- **`staff.marked_changes`:** the marked rows for P07, oldest first, 100 to a page at most, by a key. It gives the account, the field and the time. It writes nothing.

### Part 4. The member's read and the contract (D4)

- **`OwnChangeLimits`** at `GET api/v1/profile/change-limits`, for its owner, before a profile exists too. The schema itself holds that `next_change_at` is null exactly when `changes_left` is above 0. The time is rounded up to a whole second.
- **The contract changed in one commit:** the schema, `openapi.json`, F02's and F04's responses, 67 corpus cases, the tests, the README and the generated files. The schema's diff is additions only.
- **`production-contracts.md`** has the `rate_limited` row in DM-119's words.

### Part 5. The sweep's step (D6)

- **One step, one statement, 500 rows at most.** It clears a digest once the review's days are over, and removes a row once it is also older than its field's window. A marked row waits 180 days, or its window if that is longer. A birth date's row is never taken.
- **It fails alone:** a missing or broken setting (`Refused`) counts as this step's failure, and the run and the worker's lane go on. The six steps' names are one list, and a test holds each of them declared in telemetry's closed list.

### Part 6. The proof and the guides

- **The profile suite** gains fourteen cases (`sv2l.`), and **the composed suite** two. The digests of the values left are now among what the profile, discovery and composed suites' scans look for.
- **`pointers.one_order_in_every_transaction`** checks the eligibility step, a birth input and the limits' read by name.
- **Time:** no case waits. Where a case needs an older change it moves that row's own time in the disposable database, marked as a harness write.
- **The concurrency run's helper** is mended ("The failed run, its cause and its fix").
- **The guides:** `data-model.md`, `production-contracts.md`, `configuration.md`, `services/api/README.md` and the proof README.

## Each number, and its reason

| Number | At launch | The console's range | Reason |
|---|---|---|---|
| Changes to gender, orientation, relationship status, each | 2 | 1 to 5 | OD-64's 2. The three always have a limit, and a member who needs more has the lift (DM-119, BF2) |
| The window | 30 days | 30 to 365 | OD-64's 30. So the loosest setting is 5 changes in 30 days |
| Corrections of the birth date | 1 | 1 to 3 | OD-64 gives every member one. At 0 a lift would free nothing |
| Returns that make the pattern | 2 | 2 to 5 | At 1, one change and its return would be marked. With no upper end the console could switch the signal off without saying so |
| The days it looks back, and a digest's life | 90 | 60 to 180 | Two returns take three changes, so more than 30 days. 180 is the longest a digest may live |
| A marked row's life | 180 days, or its window if longer | in code | Long enough for P07's one operator to read a short list (BF6). Provisional, for A05 |
| Rows in one run of the step | 500 | in code | The other steps' bound |
| Marked rows in one page | 100 | in code | This session's choice, provisional: P07's console has no page yet |
| The contract's ceilings on `changes_left` and `corrections_left` | 100 | in the schema | Transport ceilings, above any setting, so that a publication never needs a new contract |

## Each acceptance check

| Check | On the database | Offline |
|---|---|---|
| 1. Two changes, and what never counts | `sv2l.two_changes_pass_and_the_third_waits_for_the_window`, `sv2l.what_is_not_a_change_is_never_counted_or_refused`, `sv2l.a_change_the_console_forces_is_free` | `WhatCountsTests` |
| 2. Two commands at once | `sv2l.two_commands_at_once_take_one_change` (three waits seen on the account's row); composed `limits.two_commands_at_once_take_one_change`, over HTTP | none: it needs a database |
| 3. The birth date | `sv2l.a_birth_date_has_one_correction_across_both_writers`, `sv2l.a_date_under_18_is_judged_before_the_limit` (with the limits' setting broken too) | `CorrectionTests`, `WriterTests` |
| 4. The withdrawal | `sv2l.a_withdrawal_is_never_refused_and_leaves_no_digest` | `PatternTests`, `WriterTests` |
| 5. The setting | `sv2l.a_publication_applies_at_once_within_the_fixed_limits` | `FixedLimitTests`, `WhatCountsTests` |
| 6. The lift | `sv2l.support_lifts_one_limit_and_no_other`, `sv2l.a_date_under_18_is_judged_before_the_limit` | `LiftTests` |
| 7. The pattern | `sv2l.two_returns_within_90_days_mark_a_change` | `PatternTests`, `LiftTests` |
| 8. No value, date or digest anywhere else | `sv2l.a_digest_is_keyed_and_leaves_its_table_in_no_answer`, `sv2l.malformed_direct_writes_are_refused`; the value scans of the profile, discovery and composed suites | `DigestTests`, `WriterTests` |
| 9. A replay | `sv2l.a_replay_answers_as_before_with_none_left`; composed `limits.two_commands_at_once_take_one_change` | none: it needs a database |
| 10. The sweep's step | composed `retention.counted_changes_go_by_the_setting_in_force`: the command and the worker's lane | `ChangesTests`, `RunTests` |
| 11. Every other suite | The run of record, below | The run of record |
| 12. The read and the writers | `sv2l.the_read_says_what_the_next_command_meets` (46 states of the three fields), `sv2l.a_change_the_console_forces_is_free` | `ReadTests` |

The offline classes are in `services/api/tests/test_change_limits_offline.py`, but for `FixedLimitTests` (`test_profile_settings.py`) and `ChangesTests` and `RunTests` (`test_server_retention.py`).

## What the change touches: this session's search, and each earlier test changed

**The search.** Every caller of the three writers and of `_catalog_and_sensitive_consent`; every line in `services/api` that writes a field's value or moves the age state's version; every test that lists the settings, the routes, the staff operations, the models, the migrations or the sweep's steps; every case of every suite that changes a limited field or a birth date; the proof's static scans; and every guide that counts the sweeps, the routes or the cases. It found nothing outside the owned paths that had to change, and two docstrings there that are now a little out of date ("Limits and deviations").

**One earlier assertion the prompt's table did not name:**

- `test_profile_offline.py`, `test_an_absent_json_is_nothing_to_upload`: the status it expects for a missing results file moves from `PASSED` to `REFUSED`. The new value is the brief's: "a suite that reports 0 held and 0 read, and a missing results file (DM-116, BC10)", under "Carried entries this item takes up". Nothing else in the test changed.

**The others, each in the prompt's table:**

| Test | What moved |
|---|---|
| API `test_model_definitions.py`: `test_model_and_migration_state_have_no_drift_without_a_database` | 44 models become 45 |
| The same file: `test_sv2_stage_a_migrations_follow_0004` | The migration leaf, `0016_change_limits_seed`; the settings migration 0007 does not hold are three |
| API `test_profile_settings.py`: `test_the_launch_values_are_od60s_and_od61s` | The change limits join the settings whose reason is not OD-60. `OD-64` is asserted for them in a test beside it |
| API `test_profile_recompute.py`: `test_only_the_recompute_writes_a_profiles_state` | The two line numbers of `operations.py`, 934 and 954, become 977 and 997 |
| API `test_profiles_offline.py`: `test_the_member_routes_are_served_and_no_staff_route`, `test_every_operation_takes_the_account_row_first` | The new route; `lift_change_limit` joins the staff operations that take the account row first |
| API `test_server_settings.py`: `test_every_route_served_is_a_slices_own_or_a_health_route` | 17 profile routes become 18 |
| API `test_server_retention.py`: `test_a_step_that_fails_is_counted_and_the_others_still_run`, `test_each_step_asks_for_a_usable_connection_and_sends_one_statement`, `test_it_prints_counts_and_says_when_a_step_failed` | Five steps become six, with their names, two new counts and the printed line; the new step's read of its setting beside its one statement |
| The same file: `test_the_lists_are_written_out_and_not_worked_out` | It allows exactly `settings_store` from `glow_profiles` and `Refused` from `glow_profiles.tx`, under their own names, and refuses any other import of a slice, a plain `import` too, which it did not look for before. Both lists are still found written out |
| API `test_server_worker.py`: `test_a_failed_retention_step_is_said_and_the_later_ones_run` | The steps' names, and their number |
| Proof `test_profile_offline.py`: `test_the_expected_routes_are_the_api_routes` | By `EXPECTED_PROFILE_ROUTES` in `profile_cases.py`: the new route |
| The same file: `test_the_case_count_is_pinned` | 77 cases become 91. SV2-R's eight keep their place in the plan, and SV2-L's fourteen follow them |
| Proof `test_composed_offline.py`: `test_the_plan_is_the_pinned_cases_and_names_each_decision` | 51 cases become 53, and the checks they name gain `SV2-L 2` and `SV2-L 10` |
| Proof `profile_cases.py`: `adult.age_years_is_whole_years_never_the_date` | The lift before the third date |

**Three fixtures, no assertion:** the scan's sample lines in `test_profile_offline.py` and `test_discovery_offline.py` are the suites' printed lines, which now name the digests.

**In the profile suite's own cases:** `adult.age_years_is_whole_years_never_the_date` lifts its member's limit by D7's operation before the third date, and says so. No other earlier case passed a limit, in any suite. `media.the_checks_decisions…` and `_photo_snapshot` are the carried entries below.

## The carried entries

**Taken:**

- `glow_profiles/staff.py`: SV2-R's N2, the module docstring on an approval and its revocation.
- `glow_server/retention.py` and `retention_sweeps.py`: SV5 C1's two entries, the words on what runs the sweeps.
- `test_server_worker.py`: SV5 C2's entry. `test_neither_the_failed_wakes_nor_the_new_ones_hold_the_other` no longer swallows a `SessionLost`.
- `profile_cases.py`: SV2-R's N3, the assertion scoped to the case's own photos; and nit 2: `_photo_snapshot` now compares every column of the photo, its objects and its profile, the account's `eligibility_version`, and each audit row and event, where it counted them.
- `profile_suite.py`: N-f, the value scan's line names the photos' values, and now the digests; and its docstring's "third disposable database".
- `discovery_suite.py`: its docstring's "fourth disposable database". The file changed because its scan's line names the digests too.
- `profile_scan.py`: BC10, as `composed_scan.py` took it (0 held, 0 read and no results file are each refused); and its docstring's job name.

**Left, because this item does not change their files:** `discovery_scan.py` (BC10 and its docstring), `test_profile_pointer_order.py` (N-b) and `test_sv2r_requirements.py` (nit 1). `chat_scan.py` and `identity_scan.py` have BC10 too, and are outside this item's paths.

## An independent read of the diff

An agent of this session, given the diff, the brief and the prompt's rules but none of this session's conclusions, read the application code at `fffd08c`. It is part of this session's own checking and does not stand in for the review.

- **It found nothing blocking, and no way past a limit that the brief does not name.** Beside reading, it ran 400 random histories against rules it wrote from the brief, and the writers of `735a455` beside the new ones: `rate_limited` came only where the old writer would have applied the command, with nothing written.
- **One edge, corrected** (`9b2b714`): the birth date writers read the limits' setting first, so with that setting missing or broken a date under 18 would have been refused before its reset. No code of the app leaves a setting so. A case and a reversal now hold it.
- **Three nits, corrected in the same commit:** two wordings, and whole numbers far outside a fixed limit, which were refused as the schema's and not by the limit's name.
- **One nit left,** in a file outside the owned paths ("Limits and deviations").

## The reversals

Each was made in a copy of its own at `5f3ad1a`, with its own database where it needed one. Since then only the concurrency run's helper and the proof README have changed. The same copy with nothing reversed passes every test and case named here.

| Reversed | Offline: the test that fails | On the database: the case, and what it says |
|---|---|---|
| An equal set in another order counted | `test_what_is_not_a_change_counts_nothing_with_none_left_too` | profile, `sv2l.a_change_the_console_forces_is_free`: "another set counts, and the same one in another order does not" |
| The first choice counted | `test_a_lift_hides_no_return_and_a_withdrawal_hides_only_the_values` (and 5 more) | profile, `sv2l.two_changes_pass_and_the_third_waits_for_the_window`: "the first choice in a field is not a change" |
| Own words, the flag or the same value counted | `test_each_member_and_each_field_has_its_own_limit` (and 1 more) | profile, `sv2l.what_is_not_a_change_is_never_counted_or_refused`: "own words, the flag or the same value again: answers 200" |
| A forced change counted | `test_the_read_and_the_writer_agree_at_every_step` (and 1 more) | profile, `sv2l.a_change_the_console_forces_is_free`: "it counts nothing: no row, none moved" |
| A forced change refused with none left | `test_a_change_the_console_forces_is_free` | profile, `sv2l.a_change_the_console_forces_is_free`: "the read says that a change is possible now" |
| `not-stated` treated as no value | `test_two_returns_within_the_reviews_days_mark_one_row` (and 1 more) | profile, `sv2l.what_is_not_a_change_is_never_counted_or_refused`: "the value after it is one" |
| The check left out of `set_field` | `test_each_writer_asks_after_its_own_checks_and_before_its_first_write` | profile, `sv2l.two_changes_pass_and_the_third_waits_for_the_window`: "two changes pass, each counted" |
| The check left out of `adult_check` | `test_a_date_under_18_is_judged_before_the_limit` (and 2 more) | profile, `sv2l.a_birth_date_has_one_correction_across_both_writers`: "it counts" |
| The check left out of `save_birth_input` | `test_a_date_under_18_is_judged_before_the_limit` (and 1 more) | profile, `sv2l.a_birth_date_has_one_correction_across_both_writers`: "and at the birth input, with no revision written" |
| The window by the row's creation | `test_the_first_date_is_free_and_one_correction_follows` (and 9 more) | profile, `sv2l.two_changes_pass_and_the_third_waits_for_the_window`: "a choice that passes: answers 200" |
| The window's bound turned round | `test_a_lift_frees_the_field_it_names_and_no_other` (and 5 more) | profile, `sv2l.two_changes_pass_and_the_third_waits_for_the_window`: "the third change is refused, with nothing written" |
| A field's changes read before the account row's lock | none: a case alone | profile, `sv2l.two_commands_at_once_take_one_change`: "the second is refused by the limit" |
| The corrections read before the account row's lock | none: a case alone | profile, `sv2l.two_commands_at_once_take_one_change`: "the birth input is refused by the limit" |
| A passing date after a reset taken as a first date | `test_the_first_date_is_free_and_one_correction_follows` | profile, `sv2l.a_date_under_18_is_judged_before_the_limit`: "every passing date after it is refused, the one held before it too" |
| The limit judged before a date under 18 | `test_a_date_under_18_is_judged_before_the_limit` (and 2 more) | profile, `sv2l.a_date_under_18_is_judged_before_the_limit`: "a date under 18, with no correction left: answers 403" |
| The limits' setting read before a date is judged | `test_a_date_under_18_is_judged_before_the_limit` (and 1 more) | profile, `sv2l.a_date_under_18_is_judged_before_the_limit`: "a replay: answers 200" |
| The withdrawal counted | `test_the_module_takes_no_lock_and_nothing_else_writes_the_table` | profile, `sv2l.a_withdrawal_is_never_refused_and_leaves_no_digest`: "nothing is counted, and the times and the return stay" |
| The withdrawal refused | `test_the_limits_pointer_is_in_each_writers_one_first_read` (and 1 more) | profile, `sv2l.a_withdrawal_is_never_refused_and_leaves_no_digest`: "with no change left: answers 200" |
| The withdrawal leaving a digest | `test_the_withdrawal_erases_and_never_asks` | profile, `sv2l.a_withdrawal_is_never_refused_and_leaves_no_digest`: "no digest of its two fields is left" |
| The withdrawal removing the times | `test_a_lift_hides_no_return_and_a_withdrawal_hides_only_the_values` | profile, `sv2l.a_withdrawal_is_never_refused_and_leaves_no_digest`: "nothing is counted, and the times and the return stay" |
| The digest without its key | `test_a_stored_digest_answers_one_question_for_one_member_and_field` | profile, `sv2l.a_digest_is_keyed_and_leaves_its_table_in_no_answer`: "the run's key makes it, from the member and the field" |
| The digest without the account in its salt | `test_a_stored_digest_answers_one_question_for_one_member_and_field` | profile, `sv2l.a_digest_is_keyed_and_leaves_its_table_in_no_answer`: "two members, or two fields: two digests of one value" |
| The digest without the field in its salt | `test_a_stored_digest_answers_one_question_for_one_member_and_field` | profile, `sv2l.a_digest_is_keyed_and_leaves_its_table_in_no_answer`: "two members, or two fields: two digests of one value" |
| The digest over the set unsorted | `test_a_stored_digest_answers_one_question_for_one_member_and_field` | none: offline alone |
| A return found on a digest past its days | `test_a_value_left_longer_ago_is_no_return_though_nothing_was_swept` | profile, `sv2l.two_returns_within_90_days_mark_a_change`: "a value left 91 days ago makes no return" |
| One return marked | `test_a_lift_hides_no_return_and_a_withdrawal_hides_only_the_values` (and 2 more) | profile, `sv2l.two_returns_within_90_days_mark_a_change`: "one change and one return mark none" |
| Only the return that first completes the pattern marked | `test_two_returns_within_the_reviews_days_mark_one_row` | profile, `sv2l.two_returns_within_90_days_mark_a_change`: "and the third" |
| A lift that frees every field | `test_a_lift_frees_the_field_it_names_and_no_other` | profile, `sv2l.support_lifts_one_limit_and_no_other`: "the field it names is free, and no other" |
| A birth date's lift with no reason | `test_a_birth_dates_lift_needs_a_reason_and_a_date_held` | profile, `sv2l.support_lifts_one_limit_and_no_other`: "a lift that is not one is refused" |
| A birth date's lift while the state is `unknown` | `test_a_birth_dates_lift_needs_a_reason_and_a_date_held` | profile, `sv2l.a_date_under_18_is_judged_before_the_limit`: "support's lift is refused while the age state is unknown" |
| A lift that clears the marks (offline, it cleared the returns too: F7 of the review) | `test_a_lift_frees_the_field_it_names_and_no_other` | profile, `sv2l.two_returns_within_90_days_mark_a_change`: "a lift hides nothing" |
| The staff read giving the digest | `test_the_staff_read_names_no_digest_and_writes_nothing` | profile, `sv2l.two_returns_within_90_days_mark_a_change`: "the account, the field and the time: no value and no digest" |
| `next_change_at` rounded down | `test_the_change_limits_say_what_is_left_and_never_too_early` | profile, `sv2l.the_read_says_what_the_next_command_meets`: "until the first is out" |
| D4's read answering for another member | `test_the_read_asks_the_writers_function_for_its_own_account_alone` | profile, `sv2l.the_read_says_what_the_next_command_meets`: "another member's read says nothing of these" |
| The schema without its rule on `next_change_at` | `test_a_time_is_given_exactly_when_none_is_left` (and 1 more) | none: offline alone |
| No fixed limit on `changes` | `test_each_change_limit_stays_in_its_range_by_name` | profile, `sv2l.a_publication_applies_at_once_within_the_fixed_limits`: "a value beyond a fixed limit is refused by that limit's name" |
| No fixed limit on `days` | `test_each_change_limit_stays_in_its_range_by_name` | profile, `sv2l.a_publication_applies_at_once_within_the_fixed_limits`: "a value beyond a fixed limit is refused by that limit's name" |
| No fixed limit on `corrections` | `test_each_change_limit_stays_in_its_range_by_name` | profile, `sv2l.a_publication_applies_at_once_within_the_fixed_limits`: "a value beyond a fixed limit is refused by that limit's name" |
| No fixed limit on `review.returns` | `test_each_change_limit_stays_in_its_range_by_name` | profile, `sv2l.a_publication_applies_at_once_within_the_fixed_limits`: "a value beyond a fixed limit is refused by that limit's name" |
| No fixed limit on `review.days` | `test_each_change_limit_stays_in_its_range_by_name` | profile, `sv2l.a_publication_applies_at_once_within_the_fixed_limits`: "a value beyond a fixed limit is refused by that limit's name" |
| "Looking for" given a limit | `test_looking_for_can_have_no_change_limit` | profile, `sv2l.a_publication_applies_at_once_within_the_fixed_limits`: "a value beyond a fixed limit is refused by that limit's name" |
| `adult_check` reading the limits alone and first | `test_the_limits_pointer_is_in_each_writers_one_first_read` | profile, `pointers.one_order_in_every_transaction`: "the adult check: answers 200" |
| The step's lane undeclared | `test_a_missing_or_broken_setting_is_its_own_steps_failure` (and 1 more) | composed, `retention.counted_changes_go_by_the_setting_in_force`: "ERROR: ValueError" |
| `Refused` not caught in the step | `test_a_missing_or_broken_setting_is_its_own_steps_failure` | composed, `retention.counted_changes_go_by_the_setting_in_force`: "ERROR: Refused" |
| A birth date's row swept | `test_how_long_each_row_stays_follows_the_setting` | composed, `retention.counted_changes_go_by_the_setting_in_force`: "four go, two lose it" |
| A marked row swept with the others | `test_how_long_each_row_stays_follows_the_setting` | composed, `retention.counted_changes_go_by_the_setting_in_force`: "four go, two lose it" |
| The sweep by the row's creation | `test_the_statement_takes_its_own_table_alone_bounded_and_waits_for_no_row` | composed, `retention.counted_changes_go_by_the_setting_in_force`: "four go, two lose it" |
| A value in a log line | none: a case alone | profile, the value scan: FOUND: 2 found in the same output |
| A date in a log line | none: a case alone | profile, the value scan: FOUND: 2 found in the same output |
| A digest in a log line | none: a case alone | profile, the value scan: FOUND: 4 found in the same output; composed, the value scan: FOUND: 2 found in the same output; discovery, the value scan: FOUND: 2 found in the same output |
| The table taking "looking for" | none: a case alone | profile, `sv2l.malformed_direct_writes_are_refused`: "PostgreSQL refuses the write by profile_change_field" |
| The table taking a birth date's digest | none: a case alone | profile, `sv2l.malformed_direct_writes_are_refused`: "PostgreSQL refuses the write by profile_change_birth_date" |
| The table taking a birth date's return | none: a case alone | profile, `sv2l.malformed_direct_writes_are_refused`: "PostgreSQL refuses the write by profile_change_birth_date" |
| The table taking a birth date's mark | none: a case alone | profile, `sv2l.malformed_direct_writes_are_refused`: "PostgreSQL refuses the write by profile_change_birth_date" |
| The table taking any text as a digest | none: a case alone | profile, `sv2l.malformed_direct_writes_are_refused`: "PostgreSQL refuses the write by profile_change_digest" |
| The table taking version 0 | none: a case alone | profile, `sv2l.malformed_direct_writes_are_refused`: "PostgreSQL refuses the write by glow_persistence_profilechange_version" |
| The profile scan accepting 0 held or 0 read (BC10) | `test_a_suite_that_held_or_read_nothing_is_refused` | none: offline alone |
| The profile scan accepting no results file (BC10) | `test_an_absent_json_is_nothing_to_upload` | none: offline alone |

One reversal found a fault in this session's own test: a lift that cleared the marks passed offline, because the test's stand-in table ignored the columns it did not expect. The stand-in was corrected, and the reversal now fails offline too.

## Every check

| Check | Result |
|---|---|
| **The trusted classifier:** `scripts/change_scope.py` of `main` at `23c7429`, extracted outside the checkout, `python3 -I`, full SHAs, `--merge-base` | `"full": true`, reason `behavior-or-empty` |
| **The diff** from `735a455` to the code head | 49 files, each in an owned path |
| **The API** (Python 3.12.14, `requirements-dev.lock`, `GLOW_ENV=test`): `manage.py check` | No issues |
| `manage.py test tests` | 1047 pass (1007 before) |
| `ruff check .`, `ruff format --check .`, `mypy` | Pass; 252 files formatted; 151 files typed |
| `python -m glow_persistence.static_check` | 45 models agree with migrations 0001 to 0016 |
| **The proof,** from its own lock: its offline tests | 507 pass (505 before) |
| Ruff and mypy | Pass; 89 files |
| `python -m glow_ordering_proof.account_lock_scan` | The same seven sites, each `FOR NO KEY UPDATE`; 55 calls read, as before |
| **The contract:** its Python tests | 57 pass (55 before) |
| `npm run check --prefix packages/contracts` | 993 pass (926 before) |
| A second `npm run generate` | Changes nothing |
| `npm run check --prefix apps/mobile` | 691 pass, as before |

## Local database runs (iteration, not evidence)

On a throwaway PostgreSQL 17.11 under P06.DB's D4: the workflow's own image by its digest, on `127.0.0.1` alone, with generated credentials in files only this session's user could read, a new database for each run, and migrations through the proof's own commands. It was removed afterwards, with its volume and credentials.

| Tree | Profile | Discovery | Composed | Chat | Identity |
|---|---|---|---|---|---|
| `735a455`, before any change | 77 of 77, 154 s | 70 of 70, 312 s | 51 of 51, 301 s | not run | not run |
| `c16d24b`, part 2 | 76 of 77, 141 s | 70 of 70, 299 s | 51 of 51, 311 s | 80 of 80, 381 s | not run |
| `3d3becc`, part 6 | 91 of 91, 248 s beside discovery | 70 of 70, 365 s | 53 of 53, 352 s | 80 of 80, 412 s | 55 of 55, 93 s |
| `eb75c57`, the code head | not run whole | not run | 53 of 53, 336 s | not run | not run |

- **After `9b2b714`** the cases of the birth date, the eligibility step, the setting, the pointers and the two commands at once were run again: 18 of 18. The profile and discovery suites were not run whole again here. CI ran them on the code head.
- **Part 2's one failure** was `adult.age_years_is_whole_years_never_the_date`, refused at its third date, as the prompt's table says. No other case of any suite passed a limit.
- **The concurrency run** (`storm.`) at part 6: 380 writes of 21 kinds by eight clients beside the worker, which swept every two seconds, and no deadlock by PostgreSQL's own count.
- **Every suite's own scans** were clean, and the row-lock record refused no statement. The job's check of the output passed for each but identity's, which was not run: this session's wrapper names one of its files differently. CI runs it.
- **The ordering suite** was not run locally. CI runs it.

## The runs

| Run | Head | Result |
|---|---|---|
| [51601912990](https://github.com/amthorn78/glow-dating-app/actions/runs/51601912990) | `d70d562` | Thirteen of thirteen jobs |
| [51605568779](https://github.com/amthorn78/glow-dating-app/actions/runs/51605568779) | `5f3ad1a` | Composed failed by chance, and so the gate. The other eleven passed. Its cause is below |
| **[51610677794](https://github.com/amthorn78/glow-dating-app/actions/runs/51610677794)** | **`eb75c57`, the code head** | **The run of record: thirteen of thirteen jobs, "Application checks passed"** |

The run of record, 24 December 2026:

| Job | Duration | What it counted |
|---|---|---|
| Change scope | 5 s | Every check runs |
| API checks | 138 s | 1047 tests, and the contract's 57 |
| Mobile checks | 418 s | The contract package's 993 tests, and the app's 691 |
| API mobile smoke | 63 s | |
| API artifact checks | 22 s | |
| Stream proof checks | 80 s | 648 tests |
| Database proof checks (ordering) | 409 s | 56, 108 and 66 cases, unchanged. Each of the six database jobs also ran the proof's 507 offline tests |
| Database proof checks (identity) | 155 s | 55 cases, unchanged |
| Database proof checks (profile) | 240 s | 91 cases: 77, and SV2-L's fourteen |
| Database proof checks (discovery) | 338 s | 70 cases, unchanged |
| Database proof checks (chat) | 291 s | 80 cases, unchanged |
| Database proof checks (composed) | 389 s | 53 cases: 51, and SV2-L's two. The concurrency run: 647 writes in 45 s, 9 pushes, no deadlock. Its planted control found two |
| Foundation gate | 2 s | "Application checks passed" |

Each suite's own scans were clean.

## The failed run, its cause and its fix

Run 51605568779 failed in one job, composed, and so in the gate. The other eleven passed. **Nobody re-ran it (OD-58).**

- **What failed:** the concurrency run (`storm.every_writer_at_once_and_no_deadlock`). It broke no rule and found no deadlock. It ended short of its own least number of pushes: "no rule was broken, but the run ended short after 180 s: 6 pushes", where it asks for 8. The eight CI runs of this case before it had 12 to 51.
- **The cause is on `main`,** in the proof's helper (`composed_support.py`), which was byte for byte `main`'s. A pair can match once. Every block marked its pair as over, one that had never matched too. A fast machine can so use up every pair in the first 45 seconds. From then on there is nothing to match, send or push, and running on to 180 seconds cannot help. The failed run's own numbers fit: 85 blocks and 26 matches among its 14 members' 91 pairs, and sends that stopped at 40. DM-117's F3 had let the run go on for its pushes; this is the case that it does not reach.
- **Shown on `main`'s own code,** `735a455`, by a probe that watches the run from outside and changes nothing in the tree. A longer first phase stands for a faster machine:

| Code | First phase | Pushes asked | Pairs left free | Outcome |
|---|---|---|---|---|
| `735a455` | 45 s | 8 | 9 at 56 s | Passed, 45 pushes |
| `735a455` | 90 s | 8 | none from 80 s on | Passed with 11. No like, send or push after 80 s |
| `735a455` | 90 s | 80 | none from 100 s on | **Failed with the same words:** short after 180 s, at 16. Every kind of write had stopped by 120 s |
| fixed | 45 s | 8 | 33 at 45 s | Passed, 37 pushes |
| fixed | 90 s | 8 | 16 at 90 s | Passed, 15 pushes |
| fixed | 150 s | 8 | 9 at 150 s | Passed, 55 pushes |
| fixed | 90 s | 80 | 15 at 100 s | Passed after 117 s: matches, sends and pushes came back |

- **The fix** (`eb75c57`, a commit of its own): a block marks its pair as over only if the database holds a match of theirs. A match made just before the block, and noted just after it, is still marked. **No rule, no least number and no assertion changed.**
- **Why it was made here.** Nathan's direction of 25 September 2026 (OD-21; the manager workflow): a failure that "prevents this work from being verified" is fixed "as part of the current item", after a diagnosis. The file is an owned path. The brief says that "the deadlock run is not touched", of the limits, and that still holds: its field writes keep `woman`, and its birth inputs keep one date. **This is the one change outside the brief's parts, for the manager and the review to judge.**

## What the review must know

**No way round a limit was found that the brief does not name.** Each one looked for, and what was found:

| Way | What was found |
|---|---|
| Another account | It starts again. The brief says so |
| The withdrawal | It moves the two sensitive fields to "not stated" with no change taken, and hides a return. The next choice takes a change, so it gives no extra value to state. A member can therefore be shown as "not stated" once more for each choice they had, for nothing, which tells them who keeps all of that field. The brief allows it (D5: never counted, never refused) |
| A date under 18 | It resets the state and takes nothing itself. The next passing date takes a correction, whatever it is; with none left, none passes, and support cannot lift it |
| Two commands at once | The account row's lock puts them in order. For the birth date the two writers expect different versions, so the lock alone separates them. The case holds both orders, and the reversal that reads before the lock is caught |
| A replay | Answered before the limit is asked, with what is held now. The same key with another value conflicts. After its 24 hours the key is new, but the version it expects is old |
| A lift | Staff only, with no route. It frees one field of one member, and hides no return |
| Going round three values | Seen: a return is a change to any value left within the review's days, not only to the last one |
| A first choice made again | None is possible: no code deletes a field's row, and the withdrawal keeps it |
| A change the console forces | One free choice for each time the console retires a value the member holds, or lowers the pick limit below their set. The set then held is valid, so the next change counts |
| Several values in one change | A change is of the set (D1). Where the console raises a field's pick limit, one change can take several new values at once. At launch each of the three takes one |
| A setting changed | Lowered or raised, it applies at once to the changes already counted. A window lengthened counts only the rows still held (D6) |
| The sweep beside a writer | It takes only what is past both windows, and skips a row that is held. It can free no change early |
| The process's clock | The database's clock alone decides |
| "Looking for", the area, the age range, the "show me" sets | OD-64 sets no limit on them |

**What the new table would tell someone who reads it:** without the key, that a member changed a field, when, whether support lifted it, and whether the value then chosen was one they had left before. With the key as well, each value left within the review's days, since the lists are short. A birth date's row says only that the date was corrected, and when. `data-model.md` says this in full.

**Four things to look at:**

1. **The concurrency run's helper changed,** to mend a chance failure that is on `main` too ("The failed run, its cause and its fix").
2. **The sweep's statement** first joined a function, and the proof's lock scan counted it as a possible lock on an account. The statement was rewritten to name its table. The scan and its pins are unchanged.
3. **`save_birth_input`'s one `read_shared` call moved.** It came first, for `consent.onboarding`. It now takes the limits too and follows the date's outcome, as `adult_check`'s does. So nothing of this item, a broken setting included, keeps a date under 18 from its reset (D1). The order of locks is still the account's row first and pointers in name order. A publication takes pointers alone, so no wait can close a circle.
4. **A lift given a reason for one of the three fields is refused** (`reason_not_taken`), not given without it. OD-64 asks no justification, so none is stored by mistake. D7 does not say which.

## What this does not bound

In the brief's words: "this is not a full bound (OD-64). One change still tells the changer something, and a second account starts again. At the launch values a first choice and two changes are already all three genders, so the limit bounds how often the list is walked, not the first walk."

## Limits and deviations

- **No screen, no route for staff, and no notice.** AC2 builds the screens and the notice (D9), P07 the console.
- **The sensitive-fields consent's wording** does not yet say that a digest is kept. P08 writes it, and P11 waits for it (the brief, D6).
- **The numbers marked provisional** are A05's to settle: 90 and 180 days, and the page of 100.
- **The prompt says that `pointers.one_order_in_every_transaction` "today runs none of the three".** It did run `adult_check` and a birth input, inside `ready_member`, without naming them. It now checks each of the three by name.
- **Two docstrings outside the owned paths are now a little out of date,** and were left. `glow_profiles/__init__.py` says that each staff operation takes a reason, and lists neither the new module nor the staff read. `settings_store.read_unlocked` says it is "for a read that writes nothing", and the sweep's step now reads through it before it writes.
- **The cases move a change's own time** in the database in place of waiting. No case shows 30 real days.
- **A row-lock wait in the cases** is seen in `pg_locks` and `pg_blocking_pids`, not inferred from time.
- **The branch** is not the prompt's `claude/sv2-l`.
- **No stop rule was met.** The one fault found on `main` is inside these paths, and is mended.

## Manager verification of SV2-L (24 December 2026)

App Manager 16, at the code head `eb75c57` and the records head `5da2758`, merged into the manager branch at `0ce03b7`:

- **The branch:** fourteen code commits on the prompt's; the records head adds this file only. 49 files, each in an owned path. The trusted classifier: `"full": true`. No key, token or connection string is in the added lines. The line counts are right: 892 added and 54 removed in 14 application files, 113 and 2 in the three contract files.
- **The run of record,** 51610677794, read from GitHub: a push of that head, first attempt, thirteen of thirteen jobs. From its logs: 1047 API tests, 507 proof tests, 57 contract tests, ordering 56, 108 and 66, identity 55, profile 91, discovery 70, chat 80, composed 53, "Application checks passed".
- **The failed run,** 51605568779 on `5f3ad1a`: composed and so the gate, the other eleven jobs passed. Its log says what the session quotes: no rule broken, short after 180 seconds, 6 pushes.
- **The manager's own run** on a clean export: the same counts, 1047, 507 and 57; lint, format and types.
- **The application code, read whole** against the brief: D1 to D8 as written. **[Withdrawn: not so for one sentence of D1, nor for the sweep beside a publication; the exact-head review's F1 and F2, below; AM16-19.]** The three writers ask one function, after their own checks and before their first write; the read asks the same one.
- **Fourteen reversals of the manager's own,** offline, thirteen of them in forms the session does not list: the steps' lanes in another order; a marked row kept a year; the refusal answered 409; two fields with one refusal's name; the staff read with no bound, and open to anyone; a lift that takes the reason it is given; the pattern one return late; the next change dated from the oldest one; the birth date's corrections given a window; the seed unlike the default; the read's settings in another order; the limits joined to the catalog's version; and the check left out of the birth input. Each fails a test.
- **The words the prompt gave** for the contract's `rate_limited` row are in, exactly.

**The session's two questions:**

1. **`eb75c57` stays in this item.** OD-21: a failure that "prevents this work from being verified" is fixed "as part of the current item", after a diagnosis. The diagnosis is by experiment, on `main`'s own code; the file is an owned path; nobody re-ran anything; no rule, least number or assertion changed. The brief's "the deadlock run is not touched" speaks of its writes and dates, which are not. The review judges the diagnosis and the repair, and the Dev Manager reads both before the merge.
2. **Refusing a lift that gives a reason is accepted.** OD-64 asks no justification for the three fields, so none may be kept. A refusal tells the caller so; dropping the reason would hide that it was given. The review and the pre-merge read may say otherwise.

**What else the session did beyond the brief,** accepted: the limits' setting is read only once the date is judged, so a broken setting cannot keep a date under 18 from its reset. In `save_birth_input` that moves the read of `consent.onboarding` behind the account's own rows. Only a publication locks a setting against its readers (`settings_store.publish`), and it takes no account's row, so the manager sees no circle; it is the review's third focus.

**A mistake of the prompt's:** it said that `pointers.one_order_in_every_transaction` ran none of `adult_check`, a birth input and the new read. It ran the first two, inside `ready_member` (AM16-17). The session said so and named each.

## Exact-head review of SV2-L (24 December 2026)

- **The review:** an independent session in Nathan's Codex environment, from the review prompt's revision 1 at `8f75a0d`, of code head `eb75c57` ([its report](2026-12-24-sv2-l-review.md), `4035756` on `docs/sv2-l-review`, merged here). **Verdict: changes requested. Two findings are blocking and five are should-fix.** Start gate and classification passed.
- **Where it ran:** the prompt named `Glow App - No Stream`. The shell held `DATABASE_URL`, `HD_API_KEY` and `GEO_API_KEY`, so its first check stopped it; Nathan directed an environment that begins empty, which passed. It read no value.
- **What it ran:** the API's 1047 tests, the proof's 507, the contract's 57 and 993, lint, format and types; the profile suite, 91 of 91, and the composed suite, 53 of 53 at the second try, on a throwaway PostgreSQL 17.11; 21 reversals; and its own probes, two of which show the blocking findings on the database.
- **What it read on GitHub:** the four runs. PR70's, 51614142685 on `8f75a0d`: first attempt, thirteen of thirteen jobs, 1047, 507 and 57 tests, each suite's count unchanged. **Codex read `8f75a0d`** and found no major issue (15:26 UTC). Later, on `9d45bca`, the same code with C1's prompt: PR70's run 51639284947 passed at its first attempt, thirteen of thirteen jobs, and Codex refused on the account's usage limits (18:00 UTC), which does not block (OD-100).
- **Its answer to the manager's question:** it accepts `reason_not_taken`. **On `eb75c57`:** it accepts the repair and its diagnosis.
- **Its publication:** Nathan asked for the report to be published, so it is in the public repository whole, with the seven points it found on `main`. The manager has read each: none opens anything today, since there is no deployment and no real member.

| Finding | What | The manager's check | Disposition (App Manager 16; settled in DM-120, below) |
|---|---|---|---|
| F1, blocking; behaviour, a security boundary | An account with no correction left that entered a date under 18 comes back when the console raises `corrections`. At 3 it can come back three times | **Right.** `corrections_left` is the setting less the corrections used, whatever the age state. The brief's D1 says that nothing in this item brings such an account back, and its D2 applies a new number to what is already counted. The manager applied both and did not see that they conflict (AM16-19) | A correction, C1: such an account comes back by itself once at most, and only with no correction counted, whatever the setting says |
| F2, blocking; behaviour | The sweep reads the setting with no lock, so a publication that lengthens a window can land before the sweep removes rows by the old one | **Right,** by the code: `read_unlocked`, then the statement, with nothing held between them | C1: the pointer held `FOR SHARE` over the read and the statement, in one transaction |
| F3, should fix; a security boundary, a false claim | A failed insert puts the digest in the database's exception text, and in PostgreSQL's own log. The app's own log and answers hold none | **Right.** The P11 plan has this family (DM-62, B1R-4) and not this value | The P11 plan's entry gains it; the model's docstring and `data-model.md` say what is the app's and what is the database's |
| F4, should fix; a false claim | The scan never looked for two digests: a case erases them before the ledger holds them | **Right:** `sv2l.two_returns_within_90_days_mark_a_change` withdraws the consent before its first `hold_digests` | C1: the suites' helper holds the digests before each withdrawal, with a positive control; the record says which outputs are scanned |
| F5, should fix; behaviour under a damaged setting | Content no publication could write lets the sweep take a birth date's row, or ends the run with `KeyError` | **Right.** No normal path writes it | C1, in F2's lines: the content is checked by its own schema before anything is removed, and the statement names the three fields itself |
| F6, should fix; migration reversal | Reversing 0016 after a publication, then applying it again, makes the next publication fail | **Right.** 0007, 0009 and 0012, on `main`, do the same | C1: 0016 refuses to be reversed once a later version exists. The older three: carried |
| F7, should fix; the record | "A lift that clears the marks": the offline test named starts with no marked row, so it catches a cleared return, not a cleared mark. The database case catches both | **Right** | C1: the test starts from a marked row; the record's line is corrected |
| Nits, eleven | Words in docstrings and guides; a preliminary injection in `test_server_worker.py` that still swallows `SessionLost`; no constraint that a mark is a return; a date typed into a lift's reason | Read, each | The words, the test and the constraint: C1. The reason's form: P07 |

**Two failures of its first composed run,** both on a machine busy with its other work: a lock's timeout case missed its last check, and the concurrency run met one lock timeout on an account's row. Neither showed on fresh storage, nor in any of the five CI runs that ran this suite. **Each is a time limit met,** and the cause is not known. The first case gives the real server one second for a request, 0.4 of it for a lock and 0.6 for a statement. The second fails on any wait for a lock that reaches its limit, 4 seconds for a request. A busy machine fits both, and does not prove it. No change (DM-120); if CI ever shows either, it is diagnosed and not run again.

**On `main` already** (B1 to B7 in the report), none fixed by this change: their homes are in the carried-items file, "Carried from SV2-L's exact-head review".

**Settled in DM-120** (Dev Manager 10, 24 December 2026; [report](../../continuity/dev-manager/reviews/2026-12-24-dm-120-sv2-l-review.md), `8019121`). The dispositions above stand, with three changes:
- **F1:** while no date is held and a correction counts, none is left, whatever number the setting holds (BG1). The setting's range stays 1 to 3.
- **F2 and F5:** the step takes its setting through the store's own locked read, in one transaction, and `settings_store.py` does not change (BG2).
- **Two of the points on `main` join C1:** B2, the reset under a broken consent setting (BG5), and B7, the proof's leap-day helper (BG6).

**The manager's trial of the forms** (a copy of `eb75c57`, no database): 87 lines outside tests in seven files, as in the Dev Manager's own; twelve of the API's 1047 tests move and none of the proof's 507; Ruff's lint and format, and mypy, pass.

**Lines of the first session's record that the review corrects.** They stay above as written:

| Where | What it says | What is so |
|---|---|---|
| Part 5 | The sweep's step is "one step, one statement" | One change of data, after two look-ups of its setting. After C1, one transaction |
| "Each number, and its reason" | 180 days is "the longest a digest may live" | It is the longest a setting can keep one. A failed or late run leaves it longer |
| "Each acceptance check", 8 | The scans show that no digest is anywhere else | They missed two digests of one case (F4), and read neither a failed write nor PostgreSQL's log. C1 states what each scan reads |
| "What the review must know", a date under 18 | With no correction left, no date passes | True at one correction. A publication of more brought such an account back (F1). After C1, none does |
| The same, a setting changed | It applies at once to the changes already counted | But for the account above, after C1 |
| "The reversals", a lift that clears the marks | The offline test catches it | It catches a cleared return. The database case catches a cleared mark (F7) |

## C1: the correction (DM-120)

- **The prompt:** SV2-L C1's, revision 1, from `9d45bca35fac20ccd9702c277e4794aa4e5e25fa` of `claude/practical-maxwell-nw906f`, started by Nathan.
- **The branch:** `claude/brave-johnson-ihnapk`, this session's own, in place of the prompt's `claude/sv2-l-c1`, as the prompt allows. It matches `claude/**`, so the Foundation workflow runs on its pushes.
- **The code head:** `253704ac6704dfbc6d42810c100ce308a7cf02c2`. This section is the records commit, and follows the run of record.
- **Every form of DM-120 (BG1 to BG5) held on the database.** No other form was built, and no stop rule was met.

| Commit | What |
|---|---|
| `fbfb79fe` | The application's five corrections, with their offline tests |
| `e910bb95` | The proof on PostgreSQL |
| `253704ac` | The guides |

### C1: where it ran

- **The environment, names only.** None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` was present, and no name beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN` and `GH_NO_UPDATE_NOTIFIER`. No value was read or printed.
- **How commands were started.** Each install, test, lint, type check, suite and migration, and the fetch and branch of the start gate, ran under `env -i` with only its own variables; the wrapper repeated both names checks inside. An install also had the proxy and CA variables, by name. **Not so started:** the commands that only read or edit files, the later Git commands (`status`, `diff`, `show`, `add`, `log`, `push`), the trusted classifier, the generator of the throwaway credentials and the GitHub client. They ran in the shell as given, which held none of those names.
- **Versions:** Python 3.12.14, Docker 29.10.2, PostgreSQL 17.11 from the image the workflow pins by digest.
- **The start gate** passed, each line as the prompt words it; the checkout was shallow and was unshallowed. When the code was pushed the manager branch stood at `e924345c`, which changes three Markdown files, none in these paths but this record, in a line of an earlier section.

### C1: each point, what changed and why

| Point | What changed | Why |
|---|---|---|
| **F1** (BG1) | `change_limits.corrections_left` takes the age state too. While that holds no date and a correction counts, it answers 0. Both writers ask it through `count_correction`, and the member's read asks it with the account's own row | The number is no longer what decides who comes back after a date under 18 |
| **B2** (BG5) | `recompute` takes `adult_check_reset`, which only `_reset_failing_date` passes. It then reads no setting, and the adult check is what is missing | The reset ended with a read of the consent's setting, so a broken one rolled it back |
| **F2, F5** (BG2) | The sweep's step is one durable transaction: the pointer through `settings_store.read_shared`, with a stand-in for the transaction as chat's history read has; the content through `ps.publication_refusals`; then the one statement, for `ps.LIMITED_FIELDS` | No publication can fall between the read and the removal, and content no publication would take removes nothing. `settings_store.py` is unchanged |
| **F6** (BG3) | 0016's reversal raises `IrreversibleError` once a version after the first exists, before its first delete | Applied again, the pointer would name version 1 beside the later ones |
| **A mark is a return** | `profile_change_mark`, a fifth constraint of the table, in migration 0015 itself | Only the writer kept it so |
| **F4** (BG4) | `ProfileContext.sensitive` holds every stored digest before it sends a withdrawal | Every suite's withdrawal goes through it. Two of one case's digests had been erased unseen |
| **F7** | The offline lift test starts from marked rows | It had started from a return with no mark |
| **B7** (BG6) | `years_ago` takes 28 February in a common year | On a 29 February, someone born on 1 March is a year younger |

### C1: the tests and cases, and what each shows

**On the database:**

| Case | What it now shows too |
|---|---|
| profile, `sv2l.a_date_under_18_is_judged_before_the_limit` | **Part 1,** after each writer's reset with a correction counted: a publication of 3 brings nothing back, by the read and by the writer, for three dates. **Part 2,** at 3 with none counted: the account returns once, with two corrections left while a date is held, and after its next date under 18 none is left and it does not return. **Part 4,** with the onboarding consent's setting broken, at each writer, for a visible profile and a paused one: a passing date is refused with nothing written; a date under 18 commits its reset, the visible profile becomes incomplete, the paused one stays paused, and the birth input is `missing`. Each broken setting is put back and seen to be; the launch values too |
| profile, `sv2l.two_returns_within_90_days_mark_a_change` | The digests a withdrawal erases are among what the scans look for |
| profile, `sv2l.malformed_direct_writes_are_refused` | PostgreSQL refuses a mark on a change that is no return, by `profile_change_mark`. 13 writes, and all five constraints of 0015 |
| composed, `retention.the_step_and_a_publication_wait_for_each_other` (new) | **1.** The step is stopped as it sends its statement: a publication of longer windows waits for it, one row goes and one loses its digest by the setting in force, and then it is published. **2.** `publish`'s own probe holds a publication before its commit: the step waits, then takes nothing by the new numbers. **3.** One held past the worker's lock timeout (5 seconds): that step alone fails, with no row touched, the other steps do theirs, and the next run goes on. Each wait is seen in `pg_stat_activity`, `pg_blocking_pids` and `pg_locks` |

**Offline,** eight new tests:

| Test | What it shows |
|---|---|
| `test_change_limits_offline.py`: `test_after_a_date_under_18_the_setting_brings_no_account_back` | Every order of six events (two dates, a date under 18, a lift, the settings 1 and 3), 46,656 of them: an account returns at most once between two lifts, never with a correction counted, and the read says what the writer does |
| `test_model_definitions.py`: `test_sv2l_the_seed_is_reversed_only_while_no_later_version_exists` | With a version 2 the reversal raises and nothing is deleted. With none it removes its three rows and no other setting's |
| `test_server_retention.py`: `test_a_setting_no_publication_would_take_and_a_locks_timeout_take_no_row` | A stray `fields.birth_date`, no `review.days`, a window below its limit, content that is no setting, and a lock's timeout: each fails the last step alone, before its statement |
| `test_profile_recompute.py`: `test_only_the_reset_leaves_the_consents_setting_unread` | No other writer passes the keyword |
| The same file: `test_the_reset_ends_alike_with_the_consents_setting_whole_or_broken` | For a visible, a paused and an incomplete profile, and an account with none: the same end as the ordinary recompute's, whole or broken |
| `test_profile_offline.py`: `test_a_digest_is_held_before_a_withdrawal_erases_it_and_found_where_planted` | Each digest is held before the command is sent; one planted in a log record, in a write and in the results is found in each |
| The same file: `test_no_case_withdraws_the_sensitive_consent_by_another_way` | No other function of the proof sends a withdrawal |
| The same file: `test_on_a_29_february_the_age_is_right_in_a_common_year_too` | B7, by the rule's own function, and every other day of a year unchanged |

### C1: what each suite's scan reads, and what it looks for (check 8)

| Suite | It reads | It looks for |
|---|---|---|
| Profile, discovery, chat | Every log record at DEBUG, everything the process wrote to its two streams, every response's headers, and the results JSON | The run's secrets; and own words, dates, times, places, coordinates, the photos' values, the suites' fixture values, and the digests held, each as the suite handles it; chat's, message texts and provider identifiers too |
| Composed | The same, and all that the server processes it started printed | The same, and each account's identifier and each answer of the chart stand-in |
| Identity | Log records, writes and the results JSON | The run's secrets alone. It holds no member value |

- **When a digest is held:** after each case in the profile, discovery and composed suites, and before each withdrawal in every suite. A case that has one swept holds it itself.
- **What no scan reads:** PostgreSQL's own log; the text of an exception the app catches; and response bodies. The bodies are checked by `sv2l.a_digest_is_keyed_and_leaves_its_table_in_no_answer` alone, which looks for its own digests in every body served up to then.
- **What none looks for:** the ID of a launch value, such as a gender's, which the catalog serves to everyone.
- **So the claim is:** the app logs the digest nowhere. PostgreSQL's own log can hold it when a statement fails (F3); that is P11's.

### C1: the count of lines

`git diff --numstat 9d45bca35fac20ccd9702c277e4794aa4e5e25fa 253704ac6704dfbc6d42810c100ce308a7cf02c2`, without the tests:

| File | Added | Removed |
|---|---|---|
| `glow_server/retention.py` | 50 | 24 |
| `glow_profiles/recompute.py` | 20 | 4 |
| `glow_profiles/change_limits.py` | 11 | 3 |
| Migration 0016 | 10 | 2 |
| `glow_profiles/operations.py` | 8 | 4 |
| `glow_persistence/models.py` | 7 | 2 |
| Migration 0015 | 4 | 0 |
| `glow_domain/profile_settings.py`, words only | 2 | 2 |
| **The application, eight files, docstrings included** | **112** | **41** |
| The proof's `composed_cases.py` | 202 | 21 |
| `profile_cases.py` | 80 | 13 |
| `profile_support.py` | 9 | 4 |

The guides: `configuration.md` 18 and 10, `data-model.md` 2 and 2, `production-contracts.md` 2 and 2, the proof's `README.md` 8 and 2. Twenty-two files in all, each an owned path.

### C1: each earlier test changed

**No assertion outside the prompt's table changed.** Those in it:

| Test | What moved |
|---|---|
| `test_change_limits_offline.py`: `test_the_first_date_is_free_and_one_correction_follows`, `test_a_birth_dates_lift_needs_a_reason_and_a_date_held`, `test_each_member_and_each_field_has_its_own_limit` | The calls pass the age state. No expected number changed |
| The same file: `test_the_read_asks_the_writers_function_for_its_own_account_alone` | The read's pinned call; two assertions added |
| The same file: `test_a_lift_frees_the_field_it_names_and_no_other` | Two more changes for each account, on days 33 and 34, so that two rows are marked, and the lift's day moves behind them. No held number moved; one assertion added |
| `test_server_retention.py`: `test_each_step_asks_for_a_usable_connection_and_sends_one_statement`, `test_a_missing_or_broken_setting_is_its_own_steps_failure`, `test_a_step_that_fails_is_counted_and_the_others_still_run`, `test_how_long_each_row_stays_follows_the_setting` | Their stand-ins read through `read_shared` and record the transaction. Each says more than it did: the setting is the transaction's first act, and it commits or rolls back |
| The same file: `test_the_lists_are_written_out_and_not_worked_out` | It allows the four names the prompt gives |
| `test_model_definitions.py`: `test_sv2l_migrations_follow_0014`, `test_sv2l_the_counted_changes_hold_no_value` | Both hashes; the fifth constraint |
| `test_profile_recompute.py`: `test_only_the_recompute_writes_a_profiles_state` | Its line numbers: 138 to 154, 977 to 980, 997 to 1000 |
| `test_server_worker.py`: `test_neither_the_failed_wakes_nor_the_new_ones_hold_the_other` | Its first failure reaches the lane as a pass's does, so a `SessionLost` is no longer swallowed. The helper that did so is gone. No assertion changed |
| `test_composed_offline.py`: `test_the_plan_is_the_pinned_cases_and_names_each_decision` | 53 cases become 54, with the new one's name. The profile suite's 91 stay |

In the profile suite's own case, `sv2l.malformed_direct_writes_are_refused` counts five declared constraints where it counted four. In the composed suite, a helper that made an expired request key moved out of its case, for two cases to use.

### C1: the words

- **The guides:** `configuration.md`: the setting applies at once but for an account that a date under 18 reset; the step's reading of it; 0016's refusal; and what a new `SECRET_KEY` restarts, which is the shared cache's counts and not the change limits'. `production-contracts.md`: F02 to F04; where the profile routes run; and the two answers of the framework's that carry no no-store header (B4, "Carried to P10"). `data-model.md`: `ProfileChange`, what its flags say and what a reader can still work out, and `AccountAgeState`.
- **F3:** the model's docstring and `data-model.md` say that the app logs the digest nowhere and that PostgreSQL's own log is P11's.
- **The nits:** the lock order in `operations.py`; the step's two look-ups in `retention.py`; the longest a setting can keep a digest, in `profile_settings.py`, twice; what 0016's three rows carry; `_photo_snapshot`; and the preliminary injection in `test_server_worker.py`.
- **The proof's README:** its counts, and what the changed cases show.

### C1: the reversals

Each in a copy of its own, with its own database where it has a case. The same tree with nothing reversed passes every one.

| Reversed | Offline: the test that fails | On the database: the case, and what it says |
|---|---|---|
| The rule left out of the writers | `test_after_a_date_under_18_the_setting_brings_no_account_back` (and 1 more) | `sv2l.a_date_under_18…`: "at 3 every passing date is refused still" |
| The rule left out of the read | `test_the_read_asks_the_writers_function_for_its_own_account_alone` | The same: "at 3 the read says none is left, as before" |
| The rule by the setting's number | `test_after_a_date_under_18_the_setting_brings_no_account_back` | The same: "at 3 the read says none is left, as before" |
| The keyword not passed by the reset | `test_only_the_reset_leaves_the_consents_setting_unread` | The same: "a date under 18, then: answers 403" |
| The keyword passed by `adult_check` for a passing date | `test_only_the_reset_leaves_the_consents_setting_unread` | `completion.every_requirement_writer_meeting_the_last_one_makes_it_visible`: "the adult check: the profile is visible" |
| The setting read with nothing held, the step first | `test_each_step_asks_for_a_usable_connection_and_sends_one_statement` (and 4 more) | `retention.the_step_and_a_publication…`: "the publication waits for the step" |
| The same, the publication first (the first order's two checks let through in the copy) | as above | The same: "the step waits for the publication" |
| The lock taken with no transaction around it | `test_each_step_asks_for_a_usable_connection_and_sends_one_statement` (and 3 more) | The same: "the publication waits for the step" |
| The content not checked | `test_a_setting_no_publication_would_take_and_a_locks_timeout_take_no_row` | none: offline alone |
| The fields taken from the setting | `test_how_long_each_row_stays_follows_the_setting` | none: offline alone |
| 0016's refusal left out | `test_sv2l_the_seed_is_reversed_only_while_no_later_version_exists`, and the hash | none: offline alone |
| The refusal made after the first delete | The same two | none: offline alone |
| The constraint left out | `test_sv2l_the_counted_changes_hold_no_value`, and the hash | `sv2l.malformed_direct_writes…`: "a write for every constraint it declares" |
| The digests not held before a withdrawal | `test_a_digest_is_held_before_a_withdrawal_erases_it_and_found_where_planted` (and 1 more) | `sv2l.two_returns…`: "each erased digest is looked for in the run's output" |
| A planted digest not held | `test_a_digest_is_held_before_a_withdrawal_erases_it_and_found_where_planted` | The same |
| A lift that clears the mark alone | `test_a_lift_frees_the_field_it_names_and_no_other`: `['counts', 'marked'] != ['counts']` | `sv2l.two_returns…`: "a lift hides nothing" |
| `years_ago` back to 1 March | `test_on_a_29_february_the_age_is_right_in_a_common_year_too`: `'2010-03-01' != '2010-02-28'` | none: it needs a 29 February |

### C1: every check

| Check | Result |
|---|---|
| **The trusted classifier:** `scripts/change_scope.py` of `main` at `23c7429873942eb14198b57681911e30126f69d2`, extracted outside the checkout, `python3 -I`, full SHAs, `--merge-base` | `"full": true`, reason `behavior-or-empty` |
| **The API** (`requirements-dev.lock`, `GLOW_ENV=test`): `manage.py check` | No issues |
| `manage.py test tests`, in four parts side by side | 1052 pass (1047 before) |
| `ruff check .`, `ruff format --check .`, `mypy` | Pass; 252 files formatted; 151 files typed |
| `python -m glow_persistence.static_check` | 45 models agree with migrations 0001 to 0016 |
| **The proof,** from its own lock: its offline tests, in four parts | 510 pass (507 before) |
| Ruff and mypy | Pass; 89 files |
| `python -m glow_ordering_proof.account_lock_scan` | The same seven sites and 55 calls |
| **The contracts' Python tests** | 57 pass |

### C1: local database runs (iteration, not evidence)

On throwaway PostgreSQL 17.11 servers under P06.DB's D4: the workflow's image by its digest, listening on `127.0.0.1` alone, one server for each run, with generated credentials in files only this session's user could read, and migrations through the proof's own commands. Each was removed after its run, with its volume and credentials. This container has no `iptables`, so they ran on the host's network and not Docker's bridge, with SCRAM asked for on loopback too.

- **The code head's tree, but for a later README and guides:** profile 91 of 91 in 176 s, and composed 54 of 54 in 292 s, side by side. Every scan clean; no row lock refused.
- **The concurrency run** there: 472 writes of 21 kinds, 22 pushes, no deadlock.

### C1: the run of record

**[51643159591](https://github.com/amthorn78/glow-dating-app/actions/runs/51643159591)**, a push of `253704ac`, the code head, first attempt, 24 December 2026: **thirteen of thirteen jobs, "Application checks passed".** It was the only run of this branch before this section. Each count is read from the job's own log.

| Job | Duration | What it counted |
|---|---|---|
| Change scope | 8 s | Every check runs |
| API checks | 127 s | 1052 tests, and the contracts' 57 |
| Mobile checks | 427 s | The contract package's 993 tests, and the app's 691 |
| API mobile smoke | 72 s | |
| API artifact checks | 22 s | |
| Stream proof checks | 82 s | 648 tests |
| Database proof checks (ordering) | 455 s | 56, 108 and 66 cases, unchanged. Each of the six database jobs also ran the proof's 510 offline tests |
| Database proof checks (identity) | 178 s | 55 cases, unchanged |
| Database proof checks (profile) | 209 s | 91 cases, the same names |
| Database proof checks (discovery) | 261 s | 70 cases, unchanged |
| Database proof checks (chat) | 433 s | 80 cases, unchanged |
| Database proof checks (composed) | 316 s | 54 cases: 53, and C1's one |
| Foundation gate | 3 s | "Application checks passed" |

- **The concurrency run:** 870 writes of 21 kinds in 45 s by eight clients, 424 refused, 23 pushes, no deadlock; 68.6 s in all. Its control found its planted deadlock after 4.5 s and 36 writes.
- **Each suite's own scans** were clean: 1105 member values held in profile, 1413 in discovery, 2659 in chat and 2035 in composed, none found.

### C1: limits

- **0016's reversal looks before it deletes, with nothing held.** A publication that commits between the two would leave what F6 found. A reversal is an operator's act with the app stopped, and the settled form has no lock (BG3), so none was added.
- **The step's third wait in its case is the worker's real five seconds.** It adds about that to the composed suite.
- **A 29 February is shown by a stand-in for the database's date,** never by a run on that day.
- **The two orders are shown for one publication and one step.** A run of many is the concurrency run's, whose worker sweeps while no setting of the limits is published.
- **For the manager:** the carried entry on `settings_store.read_unlocked`'s docstring closes with this (DM-120, BG6), since the sweep no longer reads through it.

## Manager verification of C1 (24 December 2026)

App Manager 16 read the correction whole at its code head, `253704a`, with this record's section "C1", against DM-120's section 2 and the brief's revision 3. **It is what DM-120 settled, in the owned paths, with nothing weakened that the manager can find.** The branch is merged into the manager branch.

- **The run of record,** 51643159591: a push of `253704a`, first attempt, thirteen of thirteen jobs. The counts, read from the jobs' logs, are the record's: 1052, 510, 57 and 648 tests; ordering 56, 108 and 66, identity 55, discovery 70, chat 80, profile 91, composed 54. The new composed case took 5.5 seconds, and its log shows each wait with the process that held the lock. The concurrency run: 870 writes, 23 pushes, no deadlock.
- **The trusted classifier:** `"full": true`. **The diff:** 22 files, each an owned path; `settings_store.py` and `staff.py` unchanged. 112 lines added and 41 removed in eight application files, docstrings included. The trial's 87 lines were before docstrings.
- **Run again by the manager,** on an export of `253704a`, with no database: the API's 1052 tests and the proof's 510, lint, format and types on both, and the models' static check. All pass.
- **The manager's own reversals,** ten, offline: nine fail a test. They are: the date's rule from two corrections counted; the read asked with another account's age state; 0016's refusal from version 3, and by any setting's version; a marked row's 180 days left out; the content not checked; the setting read with nothing held; the reset without its keyword; and the digests not held before a withdrawal.
- **One passes every test:** `corrections_left` answers 0 for an account with no age state too, and taking that half out changes nothing a test sees. It is on the safe side, and no account should reach it, since sign-up writes the row. The review is asked to judge it.
- **Each earlier test changed** is in the prompt's table, or is the profile case that counts the table's constraints, whose fifth is the prompt's own.
- **The limit it states on 0016** is accepted, for the review and DM-121 to judge: the reversal looks, then deletes, with no lock held. DM-120's form has none, and a reversal is an operator's act.
- **One wording mended here:** `configuration.md` called the limits in the shared cache allauth's sign-in limits, in two places. They are sign-up's and others' too.

**What its report addresses to the manager, and where each goes:** the carried entry on `read_unlocked`'s docstring, closed; the branch's move while it worked, merged with no conflict; no open question; no new defect on `main`. **Next:** PR70's run and Codex on the commit that holds [the review prompt](https://github.com/amthorn78/glow-dating-app/blob/0e3c077cc0fd79c388d0885e96110a18db084b56/docs/ephemeral/2026-12-24-sv2-l-c1-review-prompt.md); a full exact-head review; DM-121.

## Exact-head review of C1 (24 December 2026)

- **The review:** an independent session, from the review prompt's revision 1 at `d54ce00`, of code head `253704a` ([its report](2026-12-24-sv2-l-c1-review.md), as Nathan relayed it). **Verdict: approve with nits. Nothing is blocking or should-fix.** F1 to F7 are closed. Its environment check, start gate and classification passed.
- **What it ran:** the API's 1052 tests, the proof's 510 and the contract's 57, lint, format, types and the migration check; the profile suite, 91 of 91, and the composed suite, 54 of 54, on a throwaway PostgreSQL 17.11; 30 offline reversals and 8 on the database; and its own probes: 630 random events with no mismatch, 45 rounds of four commands at once, 14 resets compared with `9d45bca`'s, 35 settings over 6,136 rows, and 30 damaged contents.
- **What it read on GitHub:** 51643159591, and PR70's run 51645726533 on `d54ce00`: first attempt, thirteen of thirteen jobs. **Codex refused `d54ce00`** on the account's usage limits (18:40 UTC), so this review is the only independent reading of C1 (OD-100).
- **Nothing withheld:** its one point on `main`, M1, is a docstring's word on a wait that has a bound, and tells no one anything of use.

| Finding | What | The manager's check | Disposition (App Manager 16; confirmed in DM-121, with the changes below) |
|---|---|---|---|
| M1, nit, on `main` | `retention.py`'s docstring says a held row is "never waited for". The events step skips a held event, and its delete waits for a held ledger row, up to the lock timeout; then that step fails alone | **Right,** by the statement: only the events are locked with `SKIP LOCKED` | Carried to the file's next change |
| N1, nit | C1 repeats it: "The one wait is the last step's" | **Right** | The same entry |
| N2, nit | Two guides say "returns by itself once at most", and do not name a lift given while the account is an adult's | **Right.** The brief's D1 and the carried-items file say it | **Done here:** both guides name it |
| N3, nit | While version 1 is the only one, reversing 0016 and 0015 and applying them again empties the counts, so an account that a date under 18 has reset can return once more | **Right,** by the migrations: 0015's reversal drops the table | P11's migration plan, in B6's entry |
| N4, nit | 0016's stated limit, reproduced: its reversal waits for a publication, deletes the pointer and ends well. A second look after that delete closes it, with no lock (tried by the review) | **Right,** by reading: under READ COMMITTED the later look sees the version that the wait let commit | Not taken into the code now: no correction class, and an operator's act. The same entry |
| N5, nit | The digest of the value *chosen* is worked out too, only to compare, and no scan looks for it. It is never sent to the database | **Right** | One line, below |

- **The manager's point** (`corrections_left` with no age state): the review says that nothing is needed. Only the read could get there, and without that half it would fail with an error, not give a correction. **Accepted.**
- **N5's line, for "what each suite's scan reads":** none looks for the digest of a value just chosen, which the app works out only to compare and stores nowhere.
- **What it read more narrowly than asked** is listed in its report. The manager read C1's whole diff, with the guides and the README. The generated contract files are the first review's, unchanged since.

**DM-121** (Dev Manager 10, 24 December 2026; [report](../../continuity/dev-manager/reviews/2026-12-24-dm-121-sv2-l-pre-merge-read.md), `f43a9cf`): the pre-merge read. **PR70 may merge on it, under BH5; no code changes.** It read C1's whole diff and what the first session left, and ran its own checks. The dispositions above stand, with these changes:
- **N3 and N4** (BH1): B6's entry had a wrong ground and a rule that did not cover N3. In its new words P11 chooses, before its first application to a database that lasts, between reversals that refuse and a plan that forbids them for all five files.
- **N2** (BH4): a third home, `staff.py`'s docstring, joins the carried entry.
- **A mark** (BH3) is a return *at or past* the pattern, as the code has it. The brief and `data-model.md` now say so.

## The merge: SV2-L is closed (24 December 2026)

- **PR70** (SV2-L with C1, and App Manager 16's records) merged into `main` at `0e3c077` on 24 December 2026, 20:05:34 UTC, with the expected head `5574e53` pinned; `main`'s tree equals that head's, whose non-Markdown paths equal the code head `253704a`.
- **The gates, on `5574e53`** (DM-121, BH5):
  - after `253704a` only Markdown changed, and after `dba49ef` only what BH5 names;
  - PR run 51656526959, first attempt: all thirteen jobs, with "Application checks passed"; API 1052, proof 510, contracts 57; profile 91, composed 54; the concurrency run with 876 writes, 13 pushes and no deadlock;
  - the exact-head reviews of `eb75c57` and `253704a`, each finding with its disposition (DM-120, DM-121);
  - **Codex** was asked once on that head, by marking the draft ready, and refused on the account's usage limits (20:05:16 UTC). It had read the branch at `8f75a0d`, with no major issue, and refused `9d45bca` and `d54ce00` for the same reason (OD-100). So it never read C1, whose independent reading is its exact-head review.
- **`main`'s push run** 51658345531 on `0e3c077`: first attempt, all thirteen jobs, with "Application checks passed" (20:15:33 UTC); API 1052, proof 510, contracts 57, Stream proof 648; ordering 56, 108 and 66, identity 55, profile 91, discovery 70, chat 80, composed 54; the concurrency run with 624 writes, 14 pushes and no deadlock.
- **The branch cleanup** (run 51658345625) deleted exactly three merged session branches, each head as recorded: `claude/keen-cray-sn76tl` (`5da2758`), `docs/sv2-l-review` (`4035756`) and `claude/brave-johnson-ihnapk` (`2a69cc8`). It kept `main`, the four branches on `KEEP` and the unmerged `revert-62-…`.
- **Pruned,** their links pinned at `0e3c077`: the prompts of SV2-L and C1, their two review prompts, and the consultations DM-119, DM-120 and DM-121.
- **What SV2-L leaves,** each with its home in the carried-items file: the screens' notice and what is left (AC2); support's lift, the review of the marks, a list that must keep one live value, and an account that entered a date under 18 (P07); the consents' words, export and deletion (P08); the reversal of five migrations, before P11's first application to a database that lasts (B6). **What binds:** no environment serves sign-in to a person before allauth's upgrade (DM-108, DM-111).
- **Next:** SV3-P, the discovery priorities: its brief, for the Dev Manager's first read (D-07; DM-122).
