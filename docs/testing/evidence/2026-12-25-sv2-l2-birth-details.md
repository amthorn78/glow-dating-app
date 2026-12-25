# SV2-L2: one correction for all the birth details (evidence)

- **Work item:** SV2-L2 ([brief](../../planning/sv2-l2-birth-details.md), revision 2, with the Dev Manager's words, [DM-124](../../continuity/dev-manager/reviews/2026-12-25-dm-124-sv2-l2-brief.md); OD-103 to OD-105).
- **What it does:** a member can correct their birth details once by themselves, whatever the correction changes of the date, the time, its precision, the place, the time zone and its source. After that, only once support has lifted the limit. The same details given again change nothing and ask for no chart.
- **Nothing here is served to a member before P11.** No deployment, provider, HDE call or stored credential. Charts are made up.
- **The evidence of record** is the CI run on the code head, below. Every local database run is iteration.

## The session

- **The prompt:** SV2-L2's implementation prompt, revision 1, from `83dfb9ab6191873c2ea060bdd1bdd96a1b9c1909` of `claude/practical-maxwell-nw906f`, started by Nathan.
- **The branch:** `claude/nifty-pasteur-jduzly`, this session's own, in place of `claude/sv2-l2`, as the prompt allows.
- **The code head:** `b34a53e21d505010e3855e605246abbe62730727`. The records commit, this file alone, follows its run.

| Commit | What |
|---|---|
| `38372e14` | Part 1: the rule |
| `8059d1c4` | Part 2: the contract and F03 |
| `dd70244e` | Part 3: the words, with the two carried entries |
| `b34a53e2` | Part 4: the tests, the proof and its README |

- **Where it ran, names only.** None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY`, and no name beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`. No value was read or printed.
- **The empty environment:** the checks, tests, installs and commits ran under `env -i` with their own variables; installs, fetches and the push had the proxy and CA variables by name. **Not all did:** some read-only Git and file commands, one `git add`, the `docker` commands and `gh` ran in the session's own shell.
- **Versions:** Python 3.12.14, Node 24.19.0, npm 11.9.0; PostgreSQL 17.11, from the image the workflow pins by digest.
- **The start gate** passed: the checkout was unshallowed, the three lines printed, and the two lists were empty.

## What was built, and why

### Part 1. The rule (D1, D3)

- **`change_limits.birth_save`** is D1's table. It asks for the date first, and the date is the age state's. Then it reads `ON_THE_DATE_HELD`, which names all six states, with what the same details do there and what others do. **A state it does not name counts,** whatever is given: neither free nor "no change".
- **`change_limits.birth_details`** is the one list of the six. The save compares the values it is about to store with that list, with no trimming and no change of case.
- **`count_correction` stays the one place that counts and refuses.** It takes one more argument, what the save is. A new date counts by the old rule whatever that argument says, so a fault in the table cannot make a date free. The eligibility step's call is as it was.
- **An unchanged save** ends as `adult_check` does on the date held: the shared recompute, the key's record, `no_change`, and the details as they are.
- No lock, setting, route, table, migration or second read of the limits was added. 28 lines of code were added in `operations.py` and 37 in `change_limits.py`, without comments and docstrings.

### Part 2. The contract (D2)

- The description of `OwnChangeLimits` has DM-124's words and no others. F03 gains `OwnChangeLimits` after `OwnBirthInput`, in `response_contracts` and in `projection_roles`. `npm run generate` rewrote the description in the app's two generated files.

### Part 3. The words

- Every place in DM-124's section 6, and the three sentences that would have become untrue. `BirthInput` gains a docstring.
- **This session's own search:** `correction(s)`, `corrections_left`, `change limit`, `CHANGE_LIMIT`, `OD-64`, `birth date`, `birth input`, `new private revision`, `next command meets`, `date was corrected`, in the API, the proof, the contract package, the app and the guides. It added the `BirthInput` row of `data-model.md`, `lift_change_limit`'s docstring and two test comments.
- **Left as they are:** the docstrings of migrations 0015 and 0016, which are outside the owned paths and say what the date's limit was when they were written; and comments that name a row of the field `birth_date` as "a birth date's".
- **The two carried entries, taken:** `staff.py` (a lift given while the account was an adult's gives its one return back) and `retention.py` (the events step's delete can wait too, for a notification ledger row).

## The acceptance checks

"Offline" is `services/api/tests/test_birth_details_offline.py`: 14 tests that run both writers whole on rows in memory. The cases are the profile suite's, but for check 11.

| Check | Case | Offline |
|---|---|---|
| 1 | `sv2l2.the_details_held_given_again_change_nothing` | The table's cells; an unchanged save's ending |
| 2 | `sv2l2.each_of_the_six_takes_the_one_correction` | Each of the six, then each of the six; the texts as stored; the six against `_port_input` |
| 3 | `sv2l2.a_date_corrected_first_and_the_details_after_it_are_one` | The same date is the age state's |
| 4 | `sv2l2.where_no_chart_came_out_other_details_are_free` | The table's cells |
| 5 | `sv2l2.a_return_after_a_date_under_18_takes_one_and_no_more` | The same, at both writers |
| 6 | `sv2l2.support_gives_one_correction_back_for_any_of_the_six` | Each pair of the six |
| 7 | `sv2l2.two_saves_at_once_take_one_correction` | None: it needs PostgreSQL |
| 8 | `sv2l2.a_date_under_18_comes_before_the_limit_and_the_comparison` | With none left and with the setting broken |
| 9 | Every case above but 7, 8 and 10; and `sv2l2.at_three_corrections_the_read_and_the_writers_agree` | Every state that the commands can reach, at 1, 2 and 3 |
| 10 | `sv2l2.a_refused_or_unchanged_save_leaves_nothing_of_what_was_typed`, and the suite's own scans | Rows, events, keys, result and log records |
| 11 | Composed: `limits.the_same_birth_details_ask_for_no_chart` | None: it needs the worker |
| 12 | The run of record | |

**The bound (D5):** over every state that the member's own commands, a date under 18 and the port's answers can reach, one account gets at most 2 charts at a setting of 1, 3 at 2, and 4 at 3.

## Earlier tests changed

All are in the prompt's table. No other assertion changed.

- `sv2l.a_birth_date_has_one_correction_across_both_writers`: another time of birth, with none left, is now refused with nothing written.
- `birth.submit_correct_change_write_private_revisions`: support's lift before the second change.
- `do_birth_input` in `composed_support.py`: the lift before each save, taking `applied` and `no_change`. The kinds stay 22, with their numbers.
- `SV2LContractTests.test_the_change_limits_are_the_owners_own_and_additive`: F03.
- The pinned counts and plans: 98 to 108 in the profile suite, 54 to 55 in the composed one.

With part 1 alone and the suites as they were, 96 of 98 profile cases and 54 of 54 composed cases passed. The two that failed are the two named above.

## Reversals

Each in a copy. 36 offline, all caught; ten on PostgreSQL, with the new cases alone, all caught there too, one of them only there.

| Reversed | What fails offline | On PostgreSQL |
|---|---|---|
| The date alone counted, as today | Six or more tests: the table, the six, the bound | All ten cases: "while a chart is asked for: nothing"; composed: "no version and no event" |
| Each of the six left out, one at a time (six) | `test_each_of_the_six_alone_…`: `['no_change']` for `['applied']`; for the date, the table's cells | |
| Compared without case; without outer spaces | `test_the_texts_are_compared_as_stored_…` | |
| `pending` free; `resolved` free | The table; for `resolved`, the bound too | |
| `missing` counted | The table; the return after a date under 18 | |
| Others counted while `ambiguous`; while `unsupported` | The table | |
| The same make a version in each of those two | The table; an unchanged save's ending | |
| The same change nothing while `unavailable` | The table | "in a new version, whose chart is asked for" |
| A state not named, free | `test_every_state_of_the_details_is_named_…` | |
| The same date read from the details held | `test_the_same_date_is_the_one_the_age_state_holds`; the bound | |
| The date moved back uncounted | The same test | "the old six, with their old date, are refused" |
| An unchanged save raises the account's version | An unchanged save's ending | "while a chart is asked for: nothing" |
| It writes an event | The same | Composed: "the same, while a chart is asked for: answers 200". PostgreSQL refuses a second event for one version |
| It clears the mapping | The same | |
| It keeps no record of its key | The same | "while a chart is asked for: nothing" |
| A save of all six takes two | The table; the bound | |
| The limit before the date under 18 | `test_the_date_and_every_other_check_…` | "a date under 18, with none left: answers 403" |
| The comparison and the limit before the version | The same: `no_change` for `stale_version` | "a version not held: answers 409" |
| The refusal after the first write | The two tests of the writer's order. The rollback hides it from any case | |
| The writer differs from the read at 3 | The bound: "refused with one left" | |
| The member's read stops at one | None: the read's own answer is the suite's | "three are left" |
| The lift leaves the time or the place counted | `test_a_lift_gives_one_back_for_any_of_the_six` | |
| F03 out of the registry; F03 without its role | `SV2LContractTests`: `not_found` for `allowed` | |
| A seventh detail sent to the port | `test_the_six_are_what_the_charts_port_is_sent` | |
| One of the six in a log line; an event; a refusal | `test_a_refused_or_unchanged_save_leaves_nothing_…` | The log line: the value scan, "FOUND" |

**Two were first caught for a wrong reason, or not at all, and were put right.** On PostgreSQL alone, the comparison moved before the version check passed; the first case now sends a stale version too. And the first form of "the limit before the date under 18" failed on the settings' pointer order, not on the rule, so it was written again.

## Every check, on the code head

| Check | Result |
|---|---|
| The trusted classifier, from `main` at `412af1c`, outside the checkout, `python3 -I`, full SHAs, `--merge-base` | `"full": true`, `behavior-or-empty` |
| The diff from `83dfb9a` | 24 files, each in an owned path |
| The API: `manage.py check`; `manage.py test tests` | No issues; 1100 pass (1086 before) |
| `ruff check`, `ruff format --check`, `mypy`; `static_check` | Pass; 46 models agree with migrations 0001 to 0018 |
| The proof's offline tests; Ruff; mypy; `account_lock_scan` | 515 pass (514 before); pass; the same seven locks |
| The contract's Python tests; `npm run check` | 60 pass; 1108 pass |
| A second `npm run generate` | Changes nothing |
| `npm run check --prefix apps/mobile` | 691 pass |
| `makemigrations --check --dry-run`, in each local database run | No changes detected |

The API's and the proof's offline tests ran here in parts, by module, side by side. CI runs each whole.

## Local database runs (iteration, not evidence)

On a throwaway PostgreSQL 17.11 under P06.DB's D4: the pinned image, on `127.0.0.1`, generated values, a new database for each run, migrations through the proof's own commands, all removed afterwards. This session started the container's own Docker daemon for it.

| Tree | Profile | Composed |
|---|---|---|
| Part 1, with the suites unchanged | 96 of 98, 207 s | 54 of 54, 292 s |
| Part 4, before its last edits | 108 of 108, 264 s | 55 of 55, 318 s |
| `b34a53e2`, the code head | 108 of 108, 231 s | 55 of 55, 288 s |

Each run of parts 4 and after had clean scans. The other suites were not run here.

## The run of record

**[51753456876](https://github.com/amthorn78/glow-dating-app/actions/runs/51753456876)**, on `b34a53e2`, 25 December 2026: thirteen of thirteen jobs, "Application checks passed". It is the branch's only run on code.

| Job | Duration | What it counted |
|---|---|---|
| Change scope | 7 s | Every check runs |
| API checks | 159 s | 1100 tests, and the contract's 60 |
| Mobile checks | 477 s | The contract package's 1108 tests, the app's 691 and 104 rendered |
| API mobile smoke | 97 s | |
| API artifact checks | 22 s | |
| Stream proof checks | 71 s | 648 tests |
| Database proof checks (ordering) | 418 s | 56, 108 and 66 cases, unchanged. Each database job also ran the proof's 515 offline tests |
| Database proof checks (identity) | 138 s | 55 cases, unchanged |
| Database proof checks (profile) | 206 s | 108 cases: 98, and SV2-L2's ten |
| Database proof checks (discovery) | 440 s | 76 cases, unchanged |
| Database proof checks (chat) | 427 s | 80 cases, unchanged |
| Database proof checks (composed) | 405 s | 55 cases: 54, and SV2-L2's one. The concurrency run: 549 writes of 22 kinds in 45 s, 16 of them birth inputs, 33 pushes, no deadlock |
| Foundation gate | 3 s | "Application checks passed" |

Each suite's own scans were clean.

## What the review must know

**No way to another chart was found that breaks the bound.** The brief names the two writers in turn, a date under 18 and back, a replay, two commands at once, a state with no chart, the old date given again, a lift, and a text that differs by a space. Others looked for:

| Way | What was found |
|---|---|
| A save while the worker is asking | The save puts a new version in place, and the answer for the old one is refused (`not_the_current_revision`). The port has then been asked twice, for two versions, and the second took the correction |
| The details turned bad on purpose, for free tries | Leaving `resolved` takes the correction. Tries while no chart comes out are then free, until one does. Two charts still; the number of calls has no bound (the brief's D5; OD-104) |
| A lift asked for in advance | `no_change`: it frees nothing that has not been counted |
| A key used again after its 24 hours | Judged as new, and the version it names is old. **[Not so for an unchanged save's key, whose version is the one still held: the exact-head review's N1. No extra chart follows]** |
| The onboarding consent withdrawn and given again | It makes no version. An input still `pending` is asked about under the same key |
| The setting raised | It gives every account that holds a date the difference, those that have used theirs too (SV2-L's D2) |
| The same text in another Unicode form | Another text, so it takes the correction. It gives nothing away, but the birth form can send one by accident: a point for AC2, beside DM-124's two |

**Also worth a look:**

- **After a new consent version,** the same details make no revision, so the one held keeps the consent version it was given under, and the port is sent that one. Before, a second save renewed it. No code compares it today; the integration may.
- **An unchanged save still ends with the recompute,** as the eligibility step's does. If something else had lapsed without a write, it moves the profile then, and the account's version with it.
- **The answer to an unchanged save is 200** with the version that was held. The app can tell it from a new one by that version alone.

## What this does not bound

In the brief's words (D5): "another account; a chart asked for again by the worker, which is the same one; other details tried while no chart comes out, which the integration bounds ("Carried to P11B"); and details that are wrong from the start. This is OD-103's limit, not a check that the details are true."

## Limits and deviations

- `ambiguous`, `unsupported` and `unavailable` are set by the tests. No adapter here gives the first two for details that the server accepts, and no code writes the third. **[`FixtureChartResolver` answers `ambiguous` for an approximate time, which the server accepts; the worker uses another adapter, which does not: the exact-head review's N5]**
- The offline tests' tables, clock and settings are stand-ins. What PostgreSQL adds, the locks above all, is the suites'.
- `ON_THE_DATE_HELD` is held to the model's states by a test, not by the database.
- **Deviations:** the branch's name; the commands named above that ran outside the empty environment; and two comments changed in earlier tests, with no assertion.

## Manager verification of SV2-L2 (25 December 2026)

App Manager 17 read the change whole at its code head, `b34a53e`, with the contract, the guides' changes, this record and the new tests and cases, against the brief's revision 2, DM-124 and the prompt. **The manager finds D1's table, cell by cell, and each other decision of the brief in the code, in the owned paths, and no earlier assertion weakened but the one that states the old rule.** The branch is merged into the manager branch.

- **The run of record,** 51753456876: a push of `b34a53e`, first attempt, thirteen of thirteen jobs, "Application checks passed". The counts, read from the jobs' logs, are the record's: 1100, 515, 60 and 648 tests, the contract package's 1108 and the app's 691 and 104; ordering 56, 108 and 66, identity 55, profile 108, discovery 76, chat 80, composed 55; the concurrency run with 549 writes of 22 kinds and no deadlock.
- **The trusted classifier:** `"full": true`. **The diff:** 24 files, each an owned path, 19 of them not Markdown. The contract's schema changes in one description, in DM-124's words.
- **Run again by the manager,** on an export of `b34a53e`, with no database: the API's 1100 tests, the proof's 515 and the contract's 60; lint, format and types on the API and the proof. All pass.
- **The manager's own reversals,** ten, offline, each in a copy: the source stored from the zone's name; the time compared without its seconds; the caller not saying what the save is; an unknown state that changes nothing; the unchanged save's key naming the next version; the unchanged save ending as `applied`, and without its recompute; the eligibility step always counting; the first details counting; and the refusal under another field's code. **All ten fail a test.**
- **The concurrency run made fewer writes:** 549, where the three runs before it made 791, 850 and 859. The machine also took 27 to 34 percent longer over the 52 other cases that the four runs share, which accounts for most of it. Every kind's floor was met. The pull request's run is a second reading, and the review is asked.

**What the session addresses to the manager:**

| Point | The manager's answer |
|---|---|
| After a new consent version, the same details keep the consent version they were given under | **Left as it is, and carried** to P11B. The acceptance has its own record, and no code compares the two (searched: `consent_version`). The review is asked to judge it |
| The same place in another Unicode form takes the correction | **Carried** to AC2, beside DM-124's two points on the birth form |
| Migrations 0015 and 0016 still say "birth date" in their docstrings | **A stated limit.** They say what the limit was when they were written |
| Some read-only commands ran outside the empty environment | Noted. No forbidden name was present, and no value was read or printed |

**Next:** a draft pull request and its run; Codex, asked once; [the exact-head review](https://github.com/amthorn78/glow-dating-app/blob/ff444fcd2f7464b85c5971d4af3cc792dbfcfd08/docs/ephemeral/2026-12-25-sv2-l2-review-prompt.md), with its threat model.

## Exact-head review of SV2-L2 (25 December 2026)

- **The review:** an independent session in `Glow App - No Stream`, from [the review prompt](https://github.com/amthorn78/glow-dating-app/blob/ff444fcd2f7464b85c5971d4af3cc792dbfcfd08/docs/ephemeral/2026-12-25-sv2-l2-review-prompt.md)'s revision 1 at `c94f557`, of code head `b34a53e` ([its report](2026-12-25-sv2-l2-review.md)). **Verdict: approve with nits. One finding is should-fix, and it asks for a decision and words, not for code; five are nits.** Start gate and classification passed.
- **Its main answer:** one account cannot get more charts by itself than the brief says: two at launch, three at 2, four at 3.
- **What it ran:** the API's 1100 tests, the proof's 515, the contract's 60 and 1108, the app's 691, lint, format and types; the profile and composed suites on a local PostgreSQL, 108 and 55; 45 changed copies offline and 12 on PostgreSQL; 4,004 random commands against its own reading of the table; 23 interleavings.
- **What it read on GitHub:** runs 51753456876 and 51758483331, thirteen of thirteen jobs each. **Codex** refused on the account's usage limits at 08:53:21 UTC on 25 December, which does not block (OD-100). So this review is the only independent reading of the code.

| Finding | What | The manager's check | Disposition (App Manager 17; settled in DM-125, below) |
|---|---|---|---|
| S1, should fix; a decision | A corrected place or time now ends the one way back after a date under 18. Until now only a corrected date did | **Right.** The manager ran the same story through both writers, offline, on `b34a53e` and on `412af1c`: on `main` the true date passes, and here it is refused, at 1 and at 3. A form that lets such an account back gave it three different charts at launch | **No code change is recommended.** The consequence is stated in the brief's D1, in both guides, and in AC2's and P07's entries. **DM-125 agrees** (BL1), with another reason |
| N1, nit | Above one correction, an old command can move the date back and take another | **Right,** by the same runs: at a setting of 2, a form left open does it on `main` too, and an unchanged save's old key does it here alone. At 1 both are refused, **until support has lifted the limit:** then the old command is applied, and takes the correction that the lift gave back (DM-125, BL2; run again by the manager) | Carried to P07, to be closed before the console can lift this limit or publish more than 1, with a warning in `configuration.md`. The record's line on the expired key is marked |
| N2, nit (OD-21) | One new case can fail with nothing wrong: its birth time can equal the second in an `Expires` header, and its date can equal the case before's across midnight, UTC | **Right,** by reading: the case searches the headers as plain text, and `years_ago(32, days=-140)` is tomorrow's name for the date before | Carried to the suite's next change, with the repair that the review tried. By the review's rough figures this case fails by chance about once in 5,000 to 6,000 runs |
| N3, nit | The contract guide says that the first birth details never count. They do when their date is not the eligibility step's | **Right** (AM17-03) | Corrected |
| N4, nit | Three gaps in the tests: a time compared to the minute on both sides; the consent check below the comparison; a second writer of the details | **Right.** The manager made the first two on copies, and every offline test passed | Carried to the files' next change. None opens a way to another chart in this code |
| N5, nit | Five sentences | **Right,** each read | The two in the proof's README, the brief's two and this record's one are corrected. `operations.py`, line 226, is carried |

**Three points that are already on `main`,** none a security matter:

| Point | Disposition |
|---|---|
| The proof's scans also look for a held date as eight bare digits, which a digest or an identifier can hold by chance: about 6 in 100,000 for each date in each search of the profile database, by the review's measure (`profile_support.py`, line 137) | Carried to the file's next change (OD-21) |
| Three sentences are false: `configuration.md`, line 493; the comment at `retention.py`, line 121; `ProfileChange`'s docstring in `models.py`, line 496 | The guide is corrected. The other two are carried to each file's next change |
| The eligibility step marks the details `missing` without raising their version | With N1, for P07 |

**Its two answers to the manager:**
- **The consent version:** right to leave, and to carry. It adds two points, now in "Carried to P11B": the key must change with a newer consent, and `unavailable` is free too.
- **The concurrency run:** the lift costs nothing that matters. A third run of the same code, 51758478685, made 843 writes (the manager read it in that job's log), beside 549 and 602, and 791, 850 and 859 before the change. The machine made the difference.

**From its threat model,** what nothing stops, and where each now is: another account, and the calls to the provider while no chart comes out (D5; P11B); a difference that the app makes by itself (AC2); the way back (S1); an old command above one correction (N1); a second writer of the details (N4); a detail passed to HDE beside the six (P11B).

**No finding falls in a correction class** by the review's own reading, S1 but for the decision. So no correction pass is commissioned, and DM-125 asks for none.

**Settled in DM-125** (Dev Manager 10, 25 December 2026; [report](../../continuity/dev-manager/reviews/2026-12-25-dm-125-sv2-l2-pre-merge-read.md), `4f0f541`). PR72 may merge with no change to the code. The dispositions above stand, with these changes:
- **S1** stays and is stated (BL1). At launch the count alone refuses the member, by OD-103. Above 1 it is DM-120's rule, on the side of the age. The manager took that rule out on a copy: at 1 the member is still refused, and at 2 and 3 they return. No part of it is Nathan's to choose now; who may bring such an account back is his, in P07 (G-01).
- **N1's** deadline moves to the console's lift (BL2), as its row now says.
- **N2 and the scans** wait, and the scans' repair is written down (BL5). If either fails by chance on the final head's run, the repair is this item's, before the merge (BL6).
- **N4:** the default of `save` is taken away when the file next changes (BL5).
- **The contract guide** says again that the first birth date does not count (BL4; AM17-07).

**The run on `c076778`,** the commit that DM-125 read: PR run 51769790173, first attempt, thirteen of thirteen jobs, "Application checks passed"; the concurrency run with 796 writes of 22 kinds and no deadlock.

**Next, on BL6's four terms:** the final head's run; Codex, asked once more; the merge.

## The merge: SV2-L2 is closed (25 December 2026)

- **PR72** (SV2-L2, and App Manager 17's records) merged into `main` at `ff444fc` on 25 December 2026, 10:53:12 UTC, with the expected head `10f9197` pinned; `main`'s tree equals that head's, whose non-Markdown paths equal the code head `b34a53e`.
- **The gates, on `10f9197`** (DM-125, BL6, all four):
  - no file but Markdown changed after `b34a53e`;
  - after `c076778` only DM-125's words, its report and dispositions, the records, and the mistakes log with its places in PF02 were added;
  - PR run 51772199034, first attempt: all thirteen jobs, with "Application checks passed"; API 1100, proof 515, contracts 60, Stream proof 648; the contract package 1108, the app 691 and 104 rendered; ordering 56, 108 and 66, identity 55, profile 108, discovery 76, chat 80, composed 55; the concurrency run with 696 writes of 22 kinds and no deadlock;
  - **Codex** was asked once on that head, by marking the draft ready, and refused on the account's usage limits (10:52:13 UTC). It refused `c94f557` for the same reason (OD-100). So it never read SV2-L2: its independent reading is the exact-head review of `b34a53e`.
- **`main`'s push run** 51773560755 on `ff444fc`, first attempt: all thirteen jobs, with "Application checks passed"; the same counts; the concurrency run with 566 writes of 22 kinds and no deadlock. Over the six runs of this code the writes are 549, 602, 843, 796, 696 and 566, with no deadlock in any.
- **The branch cleanup** (run 51773560718) deleted exactly one merged session branch, its head as recorded: `claude/nifty-pasteur-jduzly` (`dbcedc9`). It kept `main`, the four branches on `KEEP` and the unmerged `revert-62-…`.
- **DM-124's section 5** (BK7) is applied: its pair for the order's key, and the places that spoke of the limit as not yet built.
- **Pruned,** their links pinned at `ff444fc`: SV2-L2's prompt and its review prompt, and the consultations DM-124 and DM-125.
- **What SV2-L2 leaves,** each with its home in the carried-items file: what the birth form sends and says (AC2); who brings back an account after a date under 18, and an old command that moves a date back, before the console can lift the limit (P07); a bound on the tries that bring no chart, the consent version with the port's key, a detail added for HDE, and what stands in the order's key (P11B); the two chance failures, the gaps in the tests and four docstrings (the next change to each file).
- **Next:** AC1, the app's foundation: its brief, for the Dev Manager's first read (D-07; DM-126).
