# SV2-L — The change limits of OD-64

- **Work ID:** SV2-L (PF01 §8, "Server slices"; the M09 record, section 4.3, item 4).
- **Status: brief, revision 1, 24 December 2026, by App Manager 16,** for the Dev Manager's first read (D-07) as DM-119. No prompt is written before its answer.
- **Owner:** Nathan Amthor, by the order he resumed (OD-49) and PF01's stage 1 (OD-78, OD-80). **Manager:** App Manager 16. **Session:** one, started by Nathan in `Glow App - No Stream` or his Codex environment: no Stream call, no provider, no credential.
- **Starting point:** `main` at `23c7429` (PR69). Every line cited below was read there.
- **Each form marked "recommended"** is the manager's proposal; what the Dev Manager decides replaces the mark.

## Outcome

Two people see each other only if each fits the other's "show me" choices (OD-60). So a member who changes their own details, and watches who is still shown, can map other people's choices, and with their gender, perhaps their orientation (SV3's F7). OD-64 bounds that by field. After SV2-L the server:

1. allows at most two changes in any 30 days to each of gender, orientation and relationship status, as a console setting;
2. allows one self-service correction of the birth date;
3. lets support lift a limit at a member's request, with no reason asked;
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

- **Gender, orientation, relationship status:** a command whose set of values differs from the one held. The member's first choice in a field is not a change. **`not-stated`** (orientation and relationship status only; gender has none) **is a value:** going from it or to it is a change, because who is shown changes with it.
- **Never a change, and never refused:** the member's own words, the display flag, the same values in another order, and "looking for".
- **A change the console forces is not counted, and not refused** (recommended). Every save is a new choice (`own_value_refusal`, `glow_domain/profile_fields.py`): once the console retires a value a member holds, or lowers the pick limit below what they hold, they cannot save even new own words without choosing other values. With no change left, that field would be shut to them. So when the set held would itself be refused today, replacing it is free.
- **The birth date:** a passing date at either writer that differs from the one held. The first passing date is not a change. **After a failing date has reset the state, the next passing date is a change, whatever it is** (recommended): the age state's old date was cleared, and otherwise a date under 18 would be a way round the limit. The age state's version tells the two apart: a failing date on an account that never passed changes nothing (`adult_check`), so a version above the first means that a date was held.
- **A date under 18 is always judged first,** as now (DM-55): the limit never keeps a failing date from its reset. **The consequence, stated:** a member with no correction left who enters a date under 18 loses the adult pass, as today, and comes back only through support.

### D2 — The setting

- **`profile.change_limits`,** version 1, seeded by migration 0015 with the reason `OD-64`:
  - `fields`: for each of `gender`, `orientation` and `relationship_status`, `changes: 2` and `days: 30`;
  - `birth_date`: `corrections: 1`;
  - `review`: `returns: 2`, `days: 90` (D6).
- **The fixed limits the console cannot cross** (recommended, each a number to challenge):
  - the three fields always have a limit: `changes` from 1 to 10, `days` from 7 to 365;
  - `corrections` from 0 to 3;
  - "looking for" can have none: the schema has no key for it;
  - `review.returns` is at least 2, so that one change, or one change and its return, is never marked; `review.days` from 30 to 365.
- **It is not one of the catalog's settings:** a publication does not make every member's catalog stale. A new version applies from then on, to the changes already counted too.

### D3 — Where it is checked

- **In the writer's transaction, under the account row's lock,** after the command's own checks (replay, state, version, value, consent) and before anything is written. So two commands of one member cannot both take the last change.
- **The window rolls:** a change counts for `days` from its own time, by the database's clock.
- **A refusal writes nothing,** and keeps no idempotency record. A replay of a command that committed answers as today, whatever the limit says now.
- **The answer** (recommended): `rate_limited`, `retryable: false`. The contract has the code; no profile operation returns it today, so it tells this refusal from every other; and `retryable: false` keeps a client from trying again by itself.
- **The setting's pointer** joins the one `read_shared` call of each writer and of each read that shows D4's counts, in name order (D19): after `profile.age_range`, before `profile.gender`. **`adult_check` makes no such call of its own today;** its recompute takes `consent.onboarding` later. So its new call takes both, or the pointers would be locked out of order.

### D4 — What the member sees

- `OwnFieldValue` gains `changes_left` and `next_change_at`: both null for "looking for"; the second is null while a change is left.
- `OwnAgeState` gains `corrections_left`.
- **These are additions to answers only.** The schemas are closed, so the contract, its generated client and its validators change in one commit. No screen changes: AC2 builds them.

### D5 — The consent's withdrawal

**A withdrawal is always allowed, never counted and never refused.** It also erases what D6 remembers of the values left, for its two fields. The times of the changes stay: otherwise withdrawing and accepting again would give two new changes each time. A later choice, from `not-stated`, counts.

### D6 — What is stored, and the pattern

- **One table, `ProfileChange`** (migration 0015), a row for each counted change: the account, the field, the time, whether it still counts, whether it was a return, whether it completed a pattern, and a **keyed** digest of the value left.
- **Never a value.** A history of someone's gender or orientation would be worse than the probing it bounds. The digest is made as SV2's idempotency digests are (`salted_hmac` under `SECRET_KEY`, its salt naming the account and the field), so it can only answer "is this the value they left?". The birth date has no digest.
- **A return** is a change to a value the member left within `review.days`. **The pattern** is `review.returns` returns in one field within that time. With two changes in 30 days, two returns take two windows, so it cannot be seen in 30 days alone.
- **What follows from it: nothing by itself.** The row is marked, a staff read lists the marked ones (the account, the field, the times), and P07's review decides. The member is not told, and no limit changes. A single gender change is never marked.
- **What the digest does not protect against:** the lists are short, so someone who holds both the table and `SECRET_KEY` can work out each value left. That is why it has an end.
- **How long** (recommended): the digest goes after `review.days`; the row goes once it is older than both the field's `days` and `review.days` in the setting in force, by a step of the retention sweep; a marked row waits for P07, 365 days at most. If a later publication lengthens a window, only the rows still held count. A birth date's row stays with the account, since its limit has no window.
- **The alternative** is no digest: the server then counts changes and cannot see a return, so OD-64's signal could only be "used every change, window after window".

### D7 — Support lifts a limit

- **`staff.lift_change_limit(account, field)`:** the changes counted so far in that field stop counting. For the birth date, that is one more correction.
- **No reason is asked,** by OD-64. The audit row's reason is the fixed word `member_request`, its scope `support`.
- **It does not touch the pattern:** a lift does not hide returns from the review.

### D8 — A member who is never verified

OD-64 says: before verification "one self-service correction, and after it, changes only through support". **Recommended reading:** after the one correction, support changes the date, verified or not. So the birth date has a limit at once, and nothing waits on ID validation but the lock to the ID's date. **The alternative** reads "after it" as after verification, and leaves an unverified member's date unlimited after all, which would leave the age range open to probing for the whole MVP.

### D9 — The notice

OD-64's (a), that people you are shown can tell that their profile fits your choices, belongs to the "show me" screens. **Recommended: AC2 builds it,** with its final words from P08. SV2-L writes the development words into the carried-items file, "Carried to AC2", and changes no screen.

## Owned paths

- `services/api/glow_profiles/`: `operations.py`, `staff.py`, `contract.py`, `tx.py` (the refusal's code), and one new module for the limits; `glow_domain/profile_settings.py`; `glow_persistence/models.py` and migration 0015; `glow_server/retention.py`, its one new step; `services/api/tests/`;
- `packages/contracts/production/` and what its generator writes, the app's `src/contracts/generated/` among them;
- `proofs/postgres-ordering/`: the profile, discovery and composed suites, their support modules, `tests/` and the README's counts;
- the guides that state what changes: `data-model.md`, `production-contracts.md`, `configuration.md`.

**Not in it:** a screen; a route for staff; SV3's code; the ID's lock; any event type; the served runtime, the image, the workflow. **Carried on:** the notice to AC2 (D9); the table's export and deletion to P08; the console's view of marked rows and the lift to P07; the lock to ID validation.

## What in the earlier tests is expected to change

- **The pins:** the list of settings and its count; the models' and migrations' lists; the retention's steps; the contract's digests; each suite's count.
- **Cases that change a limited field more than twice, or a birth date more than once.** Cases in the profile and discovery suites change a field or a date again and again on one member; which of them pass a limit is not yet counted. **Recommended:** each such case lifts the limit by D7's operation, or publishes a wider setting, and says so; no assertion changes. The session lists them in its record.
- **The deadlock run is not touched:** its field writes keep the value `woman`, and its birth inputs keep one date (`composed_support.py`, `do_field`, `do_birth_input`).

## Acceptance checks

1. For each of the three fields: two changes pass, the third is refused with nothing written, and it passes when the first is 30 days old, by the database's clock. The first choice, own words, the flag, an equal set, "looking for" and a change the console forces never count.
2. Two commands of one member at the same moment, with one change left: one passes.
3. A birth date: the first, one correction, and the next refused, at each writer and across the two; a date under 18 resets the state even with no correction left, and the passing date after it counts.
4. A withdrawal with no change left passes, counts nothing and leaves no digest of its two fields; accepting again and choosing counts.
5. A published setting applies at once; each fixed limit refuses a publication beyond it, by name.
6. A lift frees the field it names and no other, with its audit row and no reason asked.
7. Two returns within 90 days mark one row; one change and one return mark none; the staff read holds no value.
8. No value, own word, date or digest is in a log line, an event, an answer to anyone, or the results. The suites' scans look for each.
9. A replayed command answers as before, with no change left.
10. The retention's step removes what D6 says and nothing else.
11. Every other suite passes; each earlier case that changes is named, with no assertion weakened.

## Review plan

The manager's verification; one exact-head code and security review with a written threat model (who can learn another member's choices, and how fast; what the new table would tell someone who reads it; each way round the limit: another account, the withdrawal, the failing date, two commands at once, a replay, a lift); any correction (D-07); the Dev Manager's pre-merge read.

**Said plainly in the record:** this is not a full bound (OD-64). One change still tells the changer something, and a second account starts again.

## Classification expectation

Full scope: code, a migration and the contract.

## Sessions

- **Revision 1** (24 December 2026): this brief, for the Dev Manager's first read as DM-119.
