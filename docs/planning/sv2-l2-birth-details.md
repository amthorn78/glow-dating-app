# SV2-L2 — The limit on birth details

- **Work ID:** SV2-L2 (PF01 1.24, §8, "Server slices", "The limit on birth details").
- **Status: closed, 25 December 2026.** PR72 merged at `ff444fc`; [the record](../testing/evidence/2026-12-25-sv2-l2-birth-details.md), "The merge: SV2-L2 is closed", holds the receipt.
- **Brief: revision 3, 25 December 2026, by App Manager 17.** The Dev Manager approved revision 1 with conditions BK1 to BK8 ([DM-124](../continuity/dev-manager/reviews/2026-12-25-dm-124-sv2-l2-brief.md)), whose words are in revision 2. It is built and verified at `b34a53e`, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/ff444fcd2f7464b85c5971d4af3cc792dbfcfd08/docs/ephemeral/2026-12-25-sv2-l2-prompt.md); [the record](../testing/evidence/2026-12-25-sv2-l2-birth-details.md) has the run. The [exact-head review](../testing/evidence/2026-12-25-sv2-l2-review.md) approves with nits. Revision 3 states what it found unstated (D1, "After a date under 18"). The Dev Manager has decided that it stays, in the words now there, and its pre-merge read clears the merge ([DM-125](../continuity/dev-manager/reviews/2026-12-25-dm-125-sv2-l2-pre-merge-read.md)).
- **Owner:** Nathan Amthor, by OD-103 and OD-105. **Manager:** App Manager 17, from 25 December 2026; App Manager 16 wrote revision 1. **Session:** one, started by Nathan in `Glow App - No Stream` or his Codex environment: no Stream call, no provider, no credential.
- **Starting point:** `main` at `412af1c` (PR71). Every line cited below was read there.
- **Nathan's decisions,** 25 December 2026. OD-103: *"I may only want to allow it once for a correction, and then if they need to have it done again for some reason, they need to go through support. I don't want them to be able to casually just recalculate."* OD-105: it is built before the app's birth-details screen (AC2). OD-104: what depends on HDE waits for the integration.

## Outcome

A chart is worked out from a member's birth details: the date, the time, the place and the time zone. After SV2-L2 the server:

1. lets a member correct those details **once by themselves,** whatever the correction changes, as a console setting;
2. after that, only once support has lifted the limit;
3. asks for no new chart when the same details are given again;
4. tells the member what they have left, as now.

## What the code has today

- **The date alone is limited.** `count_correction` (`glow_profiles/change_limits.py:216`) returns at once when the date is the one held. A new time or place on it is free, any number of times.
- **Every save makes a new version and asks for a chart again,** the same details included (`save_birth_input`, `glow_profiles/operations.py:1272`). It also clears the chart held and hides the profile until the next one comes.
- **Two writers change the date:** the eligibility step (`adult_check`) and the birth details. A new date at the first makes the details held `missing`, and the member then gives them again.
- **The states of the details held:** `pending` (a chart is asked for), `resolved`, `ambiguous` and `unsupported` (no chart came out), `missing` (the date moved on). No code writes the sixth, `unavailable`.
- **What stands already** (SV2-L): the setting, `corrections` from 1 to 3 and 1 at launch; one row for each correction, which holds nothing of what changed; support's lift; the member's read; and the rules for a date under 18. All of it stays. But the last of these reads the count, which now holds more than the date (D1, "After a date under 18").

## Decisions

### D1 — What takes the correction

**The details** are the six things that a chart is asked for with: the date, the time, whether it is known or approximate, the place as typed, the time zone and its source. Two sets are the same when all six are equal as stored. **"The same date" is the one the age state holds,** which either writer can move, and not the one in the details held.

| The details held | The same given again | Other details, the same date | Another date |
|---|---|---|---|
| None yet | – | Free: the first | As now: free as a first date, a correction after one |
| `pending` or `resolved` | **No change** | **The correction** | The correction, once for all that changes |
| `missing` or `unavailable` | Free, with the date now held: a new version | Free | A correction, as now |
| `ambiguous` or `unsupported` | **No change** | Free | A correction, as now |

- **One save is one correction,** whatever it changes.
- **`missing` is free because the correction is already taken:** the date moved at the eligibility step, or the account came back after a date under 18, and either counted. So a date corrected there, with the details then given again, is one correction and not two. **The details held keep their old date until then.** Given again with that one, they hold another date, and take a correction like any other. Were they free, the date would move back uncounted.
- **`unavailable` has the same rule.** No code writes it, and only the member leaves it (F03's `retry` and `correct`). If the same details changed nothing there, they could not ask again.
- **Where no chart came out, other details are free.** Nothing was worked out that could be worked out again, and a member cannot be shown without a chart. A new date still counts, by OD-64. Today nothing reaches these two states: the sample resolver answers `ambiguous` only without a time, which the server refuses. What a failed try costs, and any limit on tries, is the integration's (OD-104).
- **`pending` counts.** A save has asked for a chart by then, and OD-103 limits the asking. So a member who sees a slip a second after saving uses their correction on it. AC2's form asks them to check first.
- **No change** means no version, no event, no chart asked for, no correction, and a visible profile stays visible. The key's record is kept, and the shared recompute ends the command, as when the eligibility step is given the date held.
- **After a date under 18, any correction ends the way back** (the exact-head review's S1). An account that gave such a date returns by itself once, and only while no correction counts (DM-120). Until this item only a corrected date counted. Now a corrected time or place counts too. So a member who has corrected the place alone, and then gives a date under 18, by mistake or not, cannot return by themselves, at any setting. Support's lift is refused as well, since no date is held. Who may bring them back is P07's (G-01). **Why it stays so** (DM-125): at launch the one correction is used, and after it there is only support (OD-103), so the count alone refuses the account. Above 1 it is DM-120's rule that refuses it, on the side of the age. A way back outside the count would give it a third chart at launch, unless it led to exactly the details held. **What keeps a member out of it at launch:** with no correction left, no other passing date is accepted, so the app has no reason to offer the date (AC2).

### D2 — One count, and its names

- **The count is SV2-L's own:** `ProfileChange` rows of the field `birth_date`, the setting's `birth_date.corrections`, the refusal `change_limit:birth_date`, and `corrections_left` in `OwnChangeLimits`. The names stay, since that payload is closed; every sentence that explains them says birth details.
- **The range stays 1 to 3,** with 1 at launch, since each of OD-64's limits is the console's.
- **Support's lift** frees the one count for any of the details. Nothing of it changes, its reason and its refusal after a date under 18 included.
- **`corrections_left` is what a save that takes a correction would meet.** Before the first details, and while those held are `missing`, `ambiguous`, `unsupported` or `unavailable`, details on the same date take none, so they pass with 0 left. Two reads of the member's own tell a client so: their details (`resolution`) and their age state (the date). The contract says it in DM-124's words. F03 names `OwnChangeLimits` among its answers, as F02 and F04 do.

### D3 — Where it is checked

In the birth details' own transaction, where the date's limit is checked now: after the replay, the date's own outcome, the consent, the version and the texts, and before anything is written. The comparison reads the version already locked there. No new lock, setting, table, migration or route. A date under 18 is still judged first, with a broken setting too.

### D4 — The order's key stays as it is

SV3-P's order of recommendations leaves the viewer's own chart out of its key. With D1 the version of the birth details could stand for it (DM-123, BJ3). **This item does not take that.** The version is the app's own, so OD-104 does not decide it. But nothing reaches the gap while charts are samples, `glow_discovery` is not this item's, and the key changes again at the integration, for HDE's bands and mix: one change then does for both. The entry stays with the integration ("Carried to P11B"), and takes DM-124's words when this item merges.

### D5 — What it bounds, and what it does not

At launch one account gets two charts at most by itself, and with the setting at 3, four. Each further one goes through support, whose lift frees every correction counted so far: one at launch, and up to three at 3. **Not bounded:** another account; a chart asked for again by the worker, which is the same one; other details tried while no chart comes out, which the integration bounds ("Carried to P11B"); and details that are wrong from the start. This is OD-103's limit, not a check that the details are true.

## Owned paths

- `services/api/`: `glow_profiles/operations.py` (`save_birth_input`), `change_limits.py`; the words alone in `glow_profiles/staff.py`, `contract.py`, `glow_domain/profile_settings.py`, `glow_persistence/models.py` (`ProfileChange`, `BirthInput`) and `glow_server/retention.py`; `tests/`;
- `packages/contracts/`: `production/` (the description of `OwnChangeLimits`; F03's answers), `tests/`, the README's section; and what `npm run generate` writes in the app, never by hand;
- `proofs/postgres-ordering/`: the profile and composed suites with their support, `tests/`, and the README's counts;
- the guides: `data-model.md`, `production-contracts.md`, `configuration.md`.

**Not in it:** a screen; a staff route; `glow_discovery`; the chart step (`chart.py`) and its port; a migration; the setting's numbers; the workflow; a manager-owned file.

## Carried entries this item takes up (PF02-R30)

- **"Carried to the limit on birth details",** every point: D1 (one save, the same details, the eligibility step, no chart), D2 (the contract's words), D4 (the key). Its deadline beside AC2's stays in the P11 plan.
- **Left where they are:** AC2's two entries on the birth form; P07's on the lift; P11B's on the order's key.
- **`glow_profiles/staff.py` and `glow_server/retention.py`** ("Carried to the next change to each file", "From SV2-L C1's exact-head review"): both entries are due with this change, and taken. A lift given while the account was an adult's gives its one return back (`staff.py`, line 28). The events step's delete can wait too, for a notification ledger row that another transaction holds (`retention.py`, lines 45 to 47).
- No other carried entry names a file that this item changes as due with its next change (searched by each file's name and by "birth").

## What in the earlier tests is expected to change

**The manager's trial** (a copy of `412af1c`, no database): D1 in 55 changed lines before docstrings, in `operations.py` and `change_limits.py`. **None of the API's 1086 offline tests moves, and none of the proof's 514.** So the birth details' writer is held by the database suites alone, and this item adds offline tests for D1's table. **One of the contract package's 60 tests moves:** `SV2LContractTests.test_the_change_limits_are_the_owners_own_and_additive` lists the flows that answer `OwnChangeLimits`, and gains F03.

**In the database suites, by reading each call.** The harness gives a new place name each time (`profile_support.py`, `birth_body`), so there every second save is other details:

| Case | Why |
|---|---|
| `sv2l.a_birth_date_has_one_correction_across_both_writers` | It says that with none left a new time of birth passes, and counts nothing. That is the rule this item replaces: it becomes a refusal. The date held, with the same details, still passes |
| `birth.submit_correct_change_write_private_revisions` | One member changes the details twice. The second needs support's lift first, by its own operation, and the case says so |
| The concurrency run (`composed_support.py`, `do_birth_input`) | Its saves would soon all be refused. Each is preceded by the lift, so the kind keeps its pace. The run takes `no_change` from it as well as `applied`: `note_step` takes `applied` alone, and a member with nothing counted answers `no_change` |
| Every other case that saves a member's details twice | One change each, so it takes the one correction: `adult.a_birth_input_with_another_date_changes_it`, `birth.a_seeded_mapping_returns_to_pending`, the completion cases, and the composed suite's four chart cases. Each stands as it is; a run may show one more |

## Acceptance checks

1. The first details are free. The same again, while `pending` and while `resolved`, changes nothing: no version, event, chart asked for or correction, and a visible profile stays visible with its chart. No version of the account's moves, so no batch goes stale.
2. A change of any one of the six takes the correction; the next, of any, is `rate_limited` with nothing written. A save that changes all six takes one. An offline test holds the six compared to what the chart's port is sent (`chart.py`, `_port_input`), but for the identifiers and the consent, so that a detail added for HDE cannot escape the limit.
3. A date corrected at the eligibility step, and then the details given again with another time and place, is one correction. A further change is refused, at each writer. Between the two, while the details are `missing`, the same six with their old date are refused too.
4. While `ambiguous` or `unsupported`: other details on the same date are free, the same ones change nothing, and a new date counts. While `unavailable`, which the test sets itself: the same ones and others are free, each a new version.
5. An account that comes back after a date under 18 gives its details again as a new version, the same ones included, and that takes nothing more than its return did.
6. At launch, support's lift gives one correction back, for any of the six; above 1, all that counted. It is refused while no date is held.
7. Two commands at one moment, with one correction left: one passes, for two saves of the details, and for one of each writer. The second names the version that the first leaves, as in `sv2l.two_commands_at_once_take_one_change`, so that nothing but the limit can refuse it.
8. A date under 18 is judged before the limit and before the comparison, with no correction left and with the limits' or the consent's setting broken.
9. The member's read and the writers agree at each step of checks 1 to 6, and at a setting of 3: a save that takes a correction passes only while the read says that one is left, and a save that takes none passes whatever it says.
10. A refused or unchanged save leaves nothing of what was typed anywhere. No row, event, log line or result holds any of the six but the member's own details and their answer.
11. The worker asks the chart's port once for each version, and an unchanged save asks nothing.
12. Every other suite passes. Each earlier case that changes is named, and no assertion weakens but the one that states the old rule.

## Review plan

The manager's verification; one full exact-head code and security review, with a written threat model (each way to get another chart: the two writers in turn, a date under 18 and back, a replay, two commands at once, a state with no chart, the old date given again while the details are `missing`, a lift, text that differs by a space); any correction (D-07); the Dev Manager's pre-merge read.

## Classification expectation

Full scope: code and the contract's words.

## Sessions

- **Revision 1** (25 December 2026): the brief, for the Dev Manager's first read as DM-124.
- **Revision 2** (25 December 2026, App Manager 17): DM-124's 17 pairs for this file, by script, and the brief then read whole (PF02-R18). App Manager 17 built D1 again on a copy: the same 55 lines, and no offline test of the API's or the proof's moves; with F03's answer in the registry, the one contract test named above moves, and no other.
- **SV2-L2** (25 December 2026; `claude/nifty-pasteur-jduzly`): built at `b34a53e`, run 51753456876, thirteen of thirteen jobs; verified and merged into the manager branch by App Manager 17.
- **The exact-head review** (25 December 2026; [report](../testing/evidence/2026-12-25-sv2-l2-review.md)): approve with nits. No code change is asked for. Its S1 needed a decision, which DM-125 gives.
- **Revision 3** (25 December 2026, App Manager 17): S1's consequence stated in D1; what a lift frees, in D5 and check 6 (N5). DM-125's one pair of words for this file is in it (BL1), and the brief was read again after it (PF02-R18).
- **The merge** (25 December 2026): PR72 at `ff444fc`. SV2-L2 is closed.
