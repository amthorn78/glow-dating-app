# SV2-L — The change limits of OD-64

- **Work ID:** SV2-L (PF01 §8, "Server slices"; the M09 record, section 4.3, item 4).
- **Status: closed, 24 December 2026.** PR70 merged at `0e3c077`; [the record](../testing/evidence/2026-12-24-sv2-l-change-limits.md), "The merge: SV2-L is closed", holds the receipt.
- **Brief: revision 3, 24 December 2026, by App Manager 16.** Dev Manager 10 approved revision 1 with BF1 to BF10 (DM-119, `ec79ae5`; [report](../continuity/dev-manager/reviews/2026-12-24-dm-119-sv2-l-brief.md)) and, after the exact-head review, the correction's forms with BG1 to BG8 (DM-120, `8019121`; [report](../continuity/dev-manager/reviews/2026-12-24-dm-120-sv2-l-review.md)). This revision holds its words as given, and the manager read it whole after they went in, so it needs no further read. D-07's second read is before the merge (DM-121).
- **Owner:** Nathan Amthor, by the order he resumed (OD-49) and PF01's stage 1 (OD-78, OD-80). **Manager:** App Manager 16. **Session:** one, started by Nathan in `Glow App - No Stream` or his Codex environment: no Stream call, no provider, no credential.
- **Starting point:** `main` at `23c7429` (PR69). Every line cited below was read there.
- **A form marked "DM-119"** is settled there: the Dev Manager's words, or the manager's form as approved.

## Outcome

Two people see each other only if each fits the other's "show me" choices (OD-60). So a member who changes their own details, and watches who is still shown, can map other people's choices, and with their gender, perhaps their orientation (SV3's F7). OD-64 bounds that by field. After SV2-L the server:

1. allows at most two changes in any 30 days to each of gender, orientation and relationship status, as a console setting;
2. allows one self-service correction of the birth date, as a console setting too;
3. lets support lift a limit at a member's request, with no reason asked for the three fields;
4. marks a repeated change-and-revert pattern for P07's review, and does nothing else with it;
5. tells the member what they have left, and when.

Nothing is served to a member before P11, and the P11 plan already names this as a precondition of serving discovery.

**What waits, by OD-68:** the birth date's lock to the ID's date once a member is identity-verified. No member is verified in the MVP.

## What the code has today

- **One writer sets a field's value:** `set_field` (`glow_profiles/operations.py:411`), under the account row's lock. A second one clears two of them: the sensitive consent's withdrawal, `_withdraw_sensitive_data` (`:858`), sets orientation and relationship status to `not-stated`.
- **Two writers set the birth date:** `adult_check` (`:977`) and `save_birth_input` (`:1067`), both through the age port (`glow_identity/age.py`). A date under 18 from a member already declared adult resets the age state and stores nothing of the date (`_reset_failing_date`, `:1190`; DM-54).
- **No history is kept.** A field's row holds its present value and a version. The version also moves when only the member's own words or the display flag change, and so does the event `profile_field_changed`, which the retention sweep removes 30 days after it is settled. Neither can count changes of value.
- **Settings** are versioned, audited and bounded by fixed limits in code (`glow_domain/profile_settings.py`). A slice adds one with its schema, its launch default, a seed in a migration of its own, and its name in the one pointer order (D19 of SV2's brief).
- **Staff operations** are domain functions with an audit row and no route, until P07 (`glow_profiles/staff.py`).

## Decisions

### D1 — What is a change

- **Gender, orientation, relationship status:** a command whose set of values differs from the one held. The member's first choice in a field is not a change, an explicit `not-stated` included; the next value then counts. **`not-stated`** (orientation and relationship status only; gender has none) **is a value:** going from it or to it is a change, because who is shown changes with it.
- **Never a change, and never refused:** the member's own words, the display flag, the same values in another order, and "looking for".
- **A change the console forces is not counted, and not refused** (DM-119). Every save is a new choice (`own_value_refusal`, `glow_domain/profile_fields.py`): once the console retires a value a member holds, or lowers the pick limit below what they hold, they cannot save even new own words without choosing other values. With no change left, that field would be shut to them. So when the set held would itself be refused today, replacing it is free: it counts nothing and writes no row (D6).
- **The birth date:** a passing date at either writer that differs from the one held. The first passing date is not a change. **After a failing date has reset the state, the next passing date is a change, whatever it is** (DM-119): the age state's old date was cleared, and otherwise a date under 18 would be a way round the limit. The age state's version tells the two apart: a failing date on an account that never passed changes nothing (`adult_check`), so a version above the first means that a date was held. A test pins that only the port's one transition moves that version; P09.2, which adds age states, looks at it again.
- **A date under 18 is always judged first,** as now (DM-55): the limit never keeps a failing date from its reset, and neither does a broken setting, the limits' or the onboarding consent's (DM-120). After a reset the adult check is missing whatever that consent's setting says, so the reset's recompute does not read it. **The consequence, stated:** a member who enters a date under 18 loses the adult pass, as today. **With no correction counted, the account may return by itself once,** where today it may any number of times: the date it returns with is a correction. **With one counted, nothing in this item brings it back,** whatever number the setting holds and whatever is published later: while no date is held and a correction counts, none is left (DM-120). Such a date is the member's own statement that they are a minor (DM-55), so who may undo it, and on what, is G-01's, decided in P07 before P11 (D7). A lift given while the account is an adult's makes its corrections stop counting, so it gives that one return back.

### D2 — The setting

- **`profile.change_limits`,** version 1, seeded with the reason `OD-64` by migration 0016, after 0015's table (D6), as 0009 followed 0008:
  - `fields`: for each of `gender`, `orientation` and `relationship_status`, `changes: 2` and `days: 30`;
  - `birth_date`: `corrections: 1`;
  - `review`: `returns: 2`, `days: 90` (D6).
- **The fixed limits the console cannot cross** (DM-119):
  - the three fields always have a limit: `changes` from 1 to 5, `days` from 30 to 365, so the loosest setting is 5 changes in 30 days. A member who needs more has support's lift;
  - `corrections` from 1 to 3: OD-64's one is the launch value, since each of its limits is a console setting, and at 0 a lift would free nothing (D7). The number does not decide who comes back after a date under 18 (D1);
  - "looking for" can have none: the schema has no key for it;
  - `review.returns` from 2 to 5: below 2, one change and its return would be marked, and with no upper end the console could switch OD-64's signal off without saying so;
  - `review.days` from 60 to 180: at 30 the launch limit could not show two returns, which need three changes, and 180 days is the longest a setting can keep a digest (D6). With one change in a long window a return can still go unseen; there the limit itself does the work.
- **It is not one of the catalog's settings:** a publication does not make every member's catalog stale. A new version applies from then on, to the changes already counted too. **It never brings back** an account that a date under 18 has reset and that has a correction counted (D1).
- **Migration 0016 refuses to be reversed once a later version exists,** before it changes anything (DM-120). Applied again, its pointer would name version 1 beside the later ones, and the next publication would fail.

### D3 — Where it is checked

- **In the writer's transaction, under the account row's lock,** after the command's own checks (replay, state, version, value, consent) and before anything is written. So two commands of one member cannot both take the last change.
- **The window rolls:** a change counts for `days` from its own time, by the database's clock.
- **A refusal writes nothing,** and keeps no idempotency record. A replay of a command that committed answers as today, whatever the limit says now.
- **The answer** (DM-119): `rate_limited` (429), `retryable: false`, with no `Retry-After`. No profile operation returns the code today, but it cannot be kept for this refusal alone: the composed server gives any 429 that is not JSON the same body (`glow_server/answers.py`), and P09.1 may throttle requests. So the app learns what is left, and when, from D4's read, never from the code. The contract's table gains this case in the same change.
- **The setting's pointer** joins the one `read_shared` call of each of the three writers, in name order (D19): after `profile.age_range`, before `profile.gender`. D4's read takes it with the catalog's, in one call of its own; no other read changes. **`adult_check` makes no such call of its own today;** its recompute takes `consent.onboarding` later. So its new call takes both, or the pointers would be locked out of order.

### D4 — What the member sees

- **A read of its own** (DM-119): `OwnChangeLimits`, at `GET api/v1/profile/change-limits`, for its owner only. `OwnFieldValue` and `OwnAgeState` are closed payloads, and "All additions to a closed payload need a new negotiated contract version" (`production-contracts.md`), so neither gains a field. A new response is additive, as `OwnInteractionVersions` was (DM-74).
- **Its fields:** for each of gender, orientation and relationship status, `changes_left` and `next_change_at`; for the birth date, `corrections_left`. "Looking for" is not in it.
  - `changes_left` is what the writer would allow now, so it is at least 1 while the set held would itself be refused (D1).
  - `next_change_at` is null while `changes_left` is above 0. Otherwise it is the moment when fewer than `changes` counted changes will be left in the window, which is right after a publication lowers the limit too. It is rounded up to a whole second: `contract.instant` drops the fraction, and would show it early.
  - `corrections_left` is the setting's number until a first date is held, and 0 while a date under 18 has left none held and a correction counts (D1). The read answers before a profile exists, since the birth date comes first.
- **The contract changes in one commit:** the schema, `openapi.json`, `flows-v1.json` (F02 and F04 each gain the response, for the `owner` only), the corpus, the contract's tests and README, and what the generator writes. No screen changes: AC2 builds them.

### D5 — The consent's withdrawal

**A withdrawal is always allowed, never counted and never refused.** It also erases what D6 remembers of the values left, for its two fields. The times of the changes and D6's marks stay: otherwise withdrawing and accepting again would give two new changes each time, or clear a pattern already seen. A later choice, from `not-stated`, counts, so a member with no change left who withdraws cannot state the field again until the window frees one or support lifts it. **Its limit, stated:** a withdrawal between two changes hides a return in these two fields. It never hides the changes.

### D6 — What is stored, and the pattern

- **One table, `ProfileChange`** (migration 0015), a row for each counted change: the account, the field, the time, whether it still counts, whether it was a return, whether that return was at or past the pattern (every one from there on is marked, so a pattern that goes on after a review shows again), and a **keyed** digest of the value left.
- **Never a value.** A history of someone's gender or orientation would be worse than the probing it bounds. The digest is made as SV2's idempotency digests are (`salted_hmac` with SHA-256 under `SECRET_KEY`, over the sorted set, its salt naming the account and the field), so it can only answer "is this the value they left?". It is never served, the app logs it nowhere, and the staff read leaves it out. PostgreSQL's own log can hold it when a statement fails; that is P11's (the P11 plan). The birth date has no digest. After a change of `SECRET_KEY` earlier digests match nothing, so returns to those values go unseen; no limit changes.
- **A return** is a change to a value the member left within `review.days`. **The pattern** is `review.returns` returns in one field within that time. With two changes in 30 days, two returns take two windows, so it cannot be seen in 30 days alone.
- **What follows from it: nothing by itself.** The row is marked, a staff read lists the marked ones (the account, the field, the times), and P07's review decides. The member is not told, and no limit changes. A single gender change is never marked, and the table refuses a mark on a change that is no return (DM-120).
- **What the digest does not protect against:** the lists are short, so someone who holds both the table and `SECRET_KEY` can work out each value left. That is why it has an end. Without the key, the table still says when a member changed a field, and a row marked as a return says that the value then chosen had been held before.
- **How long** (DM-119; provisional, for the third A05 message): the writer applies each window itself, whether or not the sweep has run. The sweep's new step clears a digest after `review.days`, and removes a row once it is older than both the field's `days` and `review.days` in the setting in force; a marked row waits for P07, 180 days at most, or its window if that is longer. **The step holds the setting until its rows are gone,** so no publication falls between its reading and its removal; it takes rows of the three fields alone, and none by a setting that a publication would refuse (DM-120). What a failed or late run leaves, the next one takes. If a later publication lengthens a window, only the rows still held count. A birth date's row stays with the account, since its limit has no window.
- **Settled (DM-119): the digest.** OD-64 asks for the pattern by name, and with no digest the server could only mark a member who used every change, window after window, which an honest member may do. P07.2 and P07.3, which read the marks, are built in stage 1 (PF01 §8), before any environment holds a real member. **It needs P08's words:** the sensitive-fields consent's development text says that Glow uses these fields "only to match people both ways", and this is another use (the P11 plan).

### D7 — Support lifts a limit

- **`staff.lift_change_limit(account, field)`,** with a staff subject and a request ID as the other staff operations have: the changes counted so far in that field stop counting. When none counts, it is `no_change` and writes nothing.
- **For the three fields no reason is asked,** by OD-64: the audit row's reason is the fixed word `member_request`.
- **For the birth date the staff member gives a reason,** as for every other staff operation: OD-64 asks no justification for the three fields only. The member then enters the date; no staff member types one.
- **A birth date's lift is refused (`state_conflict`) while the age state is `unknown`.** An account that entered a date under 18 is G-01's, and a lift must not make it an adult's again. P07 decides who may (the carried-items file).
- **The audit row:** scope `support`, action `lift_change_limit`, the account as its object and `change_limit.<field>` as its object type, so that P07's console can list an account's earlier lifts.
- **It does not touch the pattern:** a lift does not hide returns from the review.

### D8 — A member who is never verified

OD-64 says: before verification "one self-service correction, and after it, changes only through support". **Settled (DM-119, DM-120):** after the corrections the setting allows, one at launch, only support's lift (D7) lets the member change the date, verified or not. The birth date has a limit at once, and nothing waits on ID validation but the lock to the ID's date.

### D9 — The notice

OD-64's (a), that people you are shown can tell that their profile fits your choices, belongs to the "show me" screens. **Settled (DM-119): AC2 builds it,** with its final words from P08. The development words are in the carried-items file, "Carried to AC2's brief". SV2-L changes no screen and no manager-owned file.

## Owned paths

- `services/api/glow_profiles/`: `operations.py`, `staff.py`, `contract.py`, `views.py` and `urls.py` (D4's read), `tx.py` (the refusal's code), `recompute.py` (the reset's recompute; DM-120), and one new module for the limits; `glow_domain/profile_settings.py`; `glow_persistence/models.py` with migrations 0015 (the table) and 0016 (the seed); `glow_server/retention.py`, its one new step, and its command `retention_sweeps.py`, the words only; `glow_api/telemetry.py`, the step's lane name only; `services/api/README.md`, its line on the sweeps; `services/api/tests/`;
- `packages/contracts/`: `production/`, `corpus/`, `tests/` and the README's section for this item; and what `npm run generate` writes in the app's `src/contracts/generated/`, never by hand;
- `proofs/postgres-ordering/`: the profile, discovery and composed suites, their support and scan modules, `tests/` and the README's counts;
- the guides that state what changes: `data-model.md`, `production-contracts.md`, `configuration.md` (the setting, the sweep's table, and what a new `SECRET_KEY` hides).

**The sweep's step** is one transaction (DM-120). It takes the setting's pointer through `settings_store.read_shared`, with a stand-in for the transaction as chat's history read has (`glow_chat/reads.py`, `_Pointers`), so no other module names the pointer's table (`test_profile_pointer_order.py`) and no second lock is written. It refuses content that a publication would refuse (`ps.publication_refusals`). Then it sends its one statement, 500 rows at most, for the three fields the code names (`ps.LIMITED_FIELDS`). A publication waits for that statement, and the step for a publication, each within its own connection's lock timeout; past the step's, it fails alone and the next run goes on. **One existing test bars its imports as written:** `test_server_retention.py`'s `test_the_lists_are_written_out_and_not_worked_out` refuses any import from `glow_profiles` in `retention.py`, so that no list of event types is ever taken from a slice. It comes to allow the four names the step needs, `settings_store`, and `Refused`, `Tx` and `POLICY_UNRESOLVED` from `glow_profiles.tx`, and nothing else; the lists stay literal. **Its lane name is declared in the same commit,** and a test holds every step's name declared: an undeclared one raises at the step's first failure and ends that run (tried in DM-119).

**Not in it:** a screen; a route for staff; SV3's code; the ID's lock; any event type; the served runtime, but for that one name; the image; the workflow; any manager-owned file. **Carried on,** in the carried-items file: the notice and the screens to AC2; the setting's screen, the lift, the marked rows and G-01's question to P07; the consents' wording and the table's export and deletion to P08; the lock to ID validation.

## Carried entries this item takes up (PF02-R30)

Each when the item changes its file; the carried-items file has the words.

- `glow_profiles/staff.py`: the module docstring on an approval and its revocation (SV2-R's N2).
- `glow_server/retention.py` and `retention_sweeps.py`: SV5 C1's two entries.
- `test_server_worker.py`: SV5 C2's entry on the `SessionLost` that `test_neither_the_failed_wakes_nor_the_new_ones_hold_the_other` still swallows (App Manager 16's search).
- `profile_cases.py`: SV2-R's N3 (the assertion scoped to the case's own photos) and nit 2 (`_photo_snapshot`).
- `profile_suite.py`: N-f, and its docstring's "third disposable database"; `discovery_suite.py`'s "fourth", if it changes.
- `profile_scan.py`, and `discovery_scan.py` if it changes: a suite that reports 0 held and 0 read, and a missing results file (DM-116, BC10); and the docstring's "Database proof checks job".
- `test_profile_pointer_order.py` (N-b) and `test_sv2r_requirements.py` (nit 1), only if they change.
- For the correction C1 (DM-120): `operations.py` and `recompute.py`, B2 (D1); `profile_support.py`, B7 (`years_ago` on a 29 February).

## What in the earlier tests is expected to change

- **The pins,** from a stub of this change run against the offline suites (DM-119); the prompt's own sweep confirms them:
  - API: `test_model_definitions.py` (44 models, the migration leaf, the settings 0007 does not hold); `test_profile_settings.py` (the launch reasons); `test_profile_recompute.py` (`NOT_A_PROFILES_STATE`'s two line numbers in `operations.py`); `test_profiles_offline.py` (the routes and the staff operations); `test_server_settings.py` (17 profile routes become 18); `test_server_retention.py` and `test_server_worker.py` (five steps, their statements, names, counts and printed line);
  - the proof: `EXPECTED_PROFILE_ROUTES` in `profile_cases.py`, and each suite's count of cases;
  - the contract: the corpus and the registry's tests. No test pins a contract file by digest.
- **One earlier case passes a limit at the launch values:** the profile suite's `adult.age_years_is_whole_years_never_the_date` gives one member three passing dates, so the third would be refused. DM-119 read every case and found none; App Manager 16's check of each call, loops included, found this one (24 December 2026). No member changes a limited field more than twice. Three cases use both changes: `two_way.keep_all`, `pages.recheck_is_one_snapshot` and `fields.sensitive_needs_the_current_consent_version`. That case, and any other a run shows, lifts its own member's limit by D7's operation and says so; it never publishes a wider setting, which would hold for every later case of the run. No assertion changes but the pins.
- **The deadlock run is not touched:** its field writes keep the value `woman`, and its birth inputs keep one date (`composed_support.py`, `do_field`, `do_birth_input`).

## Acceptance checks

1. For each of the three fields: two changes pass, the third is refused with nothing written, and it passes when the first is 30 days old, by the database's clock. The first choice, own words, the flag, an equal set, "looking for" and a change the console forces never count.
2. Two commands of one member at the same moment, with one change left: one passes.
3. At the launch values: a first birth date, one correction, and the next refused, at each writer and across the two. A date under 18 resets the state even with no correction left, and with the limits' or the onboarding consent's setting broken. The passing date after it counts; with a correction counted it is refused, before and after an attempted lift, and after a publication of 3 corrections, whichever writer took the date under 18. At 3, an account with none counted returns once, and after its next date under 18 not again. D4's read says the same at each step.
4. A withdrawal with no change left passes, counts nothing and leaves no digest of its two fields; accepting again and choosing counts.
5. A published setting applies at once, but for the account of check 3; each fixed limit refuses a publication beyond it, by name. Once a later version exists, 0016's reversal is refused with nothing changed.
6. A lift frees the field it names and no other, with its audit row: no reason taken for the three fields, one required for the birth date, refused while the age state is `unknown`, and `no_change` with nothing written when none counts.
7. Two returns within 90 days mark one row, by going back and forth and by going round three values; one change and one return mark none; a return to a value left more than 90 days ago is none, though the sweep has not run; the staff read holds no value and no digest, and the table refuses a mark on a change that is no return.
8. No value, own word, date or digest is in a log line of the app's, an event or the results, and no digest is in an answer to anyone. A date is only in its owner's answers, and a value or own words too, but for a field its member shows (SV3). The suites' scans look for own words, dates and digests, in the outputs the record names; a digest is held before a withdrawal erases it, and a planted one is found. They look for no value's ID, such as a gender's, which the catalog serves to everyone: an event has no field for one, and the app's log takes declared names and codes only. PostgreSQL's own log is P11's. A stored digest cannot be reproduced without the key, and one value left by two members gives two digests.
9. A replayed command answers as before, with no change left.
10. The retention's step removes what D6 says and nothing else, beside a publication too: one that arrives after the step's read waits for it, and a step that finds one begun waits, then goes by the new numbers. A setting that a publication would refuse takes no row, and fails that step alone.
11. Every other suite passes; each earlier case that changes is named, with no assertion weakened.
12. D4's read and the writers agree: with no change counted, one, the last, a forced change, a lift and a lowered setting, what the read says is what the next command meets.

## Review plan

The manager's verification; one exact-head code and security review with a written threat model (who can learn another member's choices, and how fast; what the new table would tell someone who reads it; each way round the limit: another account, the withdrawal, the failing date, two commands at once, a replay, a lift, going round three values); any correction (D-07); the Dev Manager's pre-merge read.

**Said plainly in the record:** this is not a full bound (OD-64). One change still tells the changer something, and a second account starts again. At the launch values a first choice and two changes are already all three genders, so the limit bounds how often the list is walked, not the first walk.

## Classification expectation

Full scope: code, a migration and the contract.

## Sessions

- **Revision 1** (24 December 2026, `d32e763`): the brief, for the Dev Manager's first read as DM-119.
- **Revision 2** (24 December 2026): DM-119's answer (`ec79ae5`), BF1 to BF10, each passage in the report's own words, by script. The counts a member sees move to a read of their own (BF4); the fixed limits are tighter (BF2); a birth date's lift takes a reason and never brings back an account that entered a date under 18 (BF1, BF7); the owned paths, the expected test changes and the carried entries are written out (BF10). **Three facts are the manager's,** found by its own trial and search, for the pre-merge read: the one earlier case that passes a limit, the test that bars the sweep's import, and one more carried entry.
- **The session** (24 December 2026): built at `eb75c57` on `claude/keen-cray-sn76tl`, from the prompt's revision 1 (`735a455`); run of record 51610677794, thirteen of thirteen jobs; profile 91 and composed 53. Verified and merged into the manager branch ([the record](../testing/evidence/2026-12-24-sv2-l-change-limits.md)). It also mends the concurrency run's helper (`eb75c57`; OD-21). Its exact-head review is next.
- **The exact-head review** (24 December 2026; [report](../testing/evidence/2026-12-24-sv2-l-review.md), `4035756`): changes requested. Two findings are blocking: a publication can bring back an account that entered a date under 18 (F1), and the sweep can remove a row that a new setting still needs (F2).
- **Revision 3** (24 December 2026): DM-120's answer (`8019121`), BG1 to BG7, each passage in the report's own words, by script. D1, D2 and D4 no longer conflict on an account that entered a date under 18; the sweep's step holds its setting; 0016 refuses an unsafe reversal; check 8 claims what the scans do. The correction, C1, runs from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/0e3c077cc0fd79c388d0885e96110a18db084b56/docs/ephemeral/2026-12-24-sv2-l-c1-prompt.md).
- **C1** (24 December 2026): built at `253704a` on `claude/brave-johnson-ihnapk`, from the prompt's revision 1 (`9d45bca`); run of record 51643159591, thirteen of thirteen jobs; profile 91 and composed 54. Every form of DM-120 held on the database. Verified and merged into the manager branch ([the record](../testing/evidence/2026-12-24-sv2-l-change-limits.md), "C1" and "Manager verification of C1").
- **C1's exact-head review** (24 December 2026; [report](../testing/evidence/2026-12-24-sv2-l-c1-review.md)): approve with nits, nothing in a correction class. The two blocking findings of the first review are closed.
- **DM-121** (24 December 2026, `f43a9cf`; [report](../continuity/dev-manager/reviews/2026-12-24-dm-121-sv2-l-pre-merge-read.md)): the pre-merge read. PR70 may merge under BH5, with no change to the code. D6's words on a mark are its own (BH3).
- **The merge** (24 December 2026): PR70 at `0e3c077`. SV2-L is closed.
