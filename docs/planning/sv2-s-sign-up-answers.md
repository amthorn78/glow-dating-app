# SV2-S — Sign-up's answers, and what they start a member with

- **Work ID:** SV2-S (PF01 1.25, §8, "Server slices"; OD-114).
- **Status: closed, 27 December 2026.** The brief: revision 4, 26 December 2026, by App Manager 18. Dev Manager 10 approved revision 1 with BR1 to BR8 ([DM-131](../continuity/dev-manager/reviews/2026-12-26-dm-131-sv2-s-brief.md), `8ad6853`), settled one question after the build ([DM-132](../continuity/dev-manager/reviews/2026-12-26-dm-132-sv2-s-a-chosen-set.md), `e676886`), and then the forms of correction C2 after the exact-head review ([DM-133](../continuity/dev-manager/reviews/2026-12-26-dm-133-sv2-s-review.md), `d5f812d`). This revision holds the words of all three as given, so it needs no further read. **Built on 26 December 2026** from revision 2 ([its record](../testing/evidence/2026-12-26-sv2-s-sign-up-answers.md)); [C1](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-c1-prompt.md) brought it to revision 3 the same day. [C2](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-c2-prompt.md) brought D1, D2 and checks 1, 9 and 12 to this one, also that day, and its delta review approved it.
- **Owner:** Nathan Amthor, by OD-114. **Manager:** App Manager 18. **Session:** one, started by Nathan in `Glow App - No Stream` or his Codex environment: no Stream call, no provider, no credential.
- **Starting point:** `main` at `046d581` (PR75). Every line cited below was read there.
- **Nathan's decisions,** 26 December 2026: what sign-up asks, the four presets and what each raises, orientation's list, and whom a member starts with (OD-114, *"approve all"*). [The Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-direction-connection-system-and-sign-up.md) has his words and the tables he approved. "Carried to SV2-S's brief" in [the carried-items file](carried-to-later-items.md) has the list this brief takes up.

## Outcome

Today "looking for" is a list of five answers that starts nothing, orientation's list is empty, and a profile without a few words about its owner cannot show. After SV2-S the server:

1. offers **four main answers** to "looking for": a romantic relationship, friendship, a professional connection, creative collaboration. The four finer ones of today stay for romance;
2. gives a member, in the save of their first answer, **priorities to start with** and a view of **people who look for the same thing;**
3. never overwrites either once the member has made it their own, and says which it is;
4. offers orientation's nine answers;
5. shows a profile that has no words.

**In the code the ready-made priorities are "starting points", never presets:** HDE's canon uses that word for a scoring profile inside the engine.

## What the code has today

- **The list:** `profile.looking_for`, version 1, has `long-term`, `short-term`, `casual`, `new-friends` and `figuring-it-out`, with any number of picks (`glow_domain/profile_settings.py`, `LAUNCH_DEFAULTS`). Orientation's has no value. A published value is retired and never removed (`_list_refusals`).
- **The writer:** `set_field` (`glow_profiles/operations.py:493`) saves the answer alone. It touches neither the "show me" sets nor the priorities.
- **The sets:** the profile's first save makes all four `all` (`_create_preferences`, line 397). `set_preferences` (line 591) takes all four in one save, and nothing records that the member ever did it.
- **The priorities:** `set_priorities` (line 742) alone writes the ten rows. `priorities.set_refusal` says what a whole set is.
- **Every recommended pair is already asked for,** priorities or none (`glow_discovery/pages.py`, `_recommend`). So giving everybody priorities adds no question to HDE.
- **Words:** `requirements.missing` asks for them (`requirements.py:122`), a save that clears them takes a visible profile out of sight (`save_profile`; `recompute.entry`), and the contract's `CandidateProfile.summary` has at least one character.
- **`narrowable` off** makes discovery pass over a field's sets (`predicates.sees`), and makes `set_preferences` refuse any save that holds a narrowed one.

## Decisions

### D1 — The answers and their starting points, in one setting

- **The list's version 2,** in this order: `romantic-relationship` ("A romantic relationship"), `friendship` ("Friendship"), `professional-connection` ("A professional connection"), `creative-collaboration` ("Creative collaboration"), then `long-term`, `short-term`, `casual` and `figuring-it-out` as they are, and `new-friends`, retired.
- **A new setting, `profile.starting_points`,** has one entry for each main answer: its ID, the finer answers that belong to it, a number one, and all ten categories, each with an importance and a level or none. **So this setting is what makes an answer a main one,** and what ties a finer one to it.

| Main answer | Number one, 100 | 75 each | Finer answers |
|---|---|---|---|
| `romantic-relationship` | harmony | heat, comfort, communication | the four |
| `friendship` | comfort | harmony, communication, expansion | none |
| `professional-connection` | alignment | drive, consistency, communication | none |
| `creative-collaboration` | creativity | expansion, communication, drive | none |

  Each of these has the level 100. The other six have 50 and no level, so they do not count.
- **Checked whole before anything is written:** a closed schema, with at least one main answer; each ID once, as main or as finer; each set whole by `priorities.set_refusal`. **Fixed limit in code: no importance is 0,** so that no start hides anybody by itself.
- **Every answer keeps its place, for good** (DM-133). A new version names every answer that the version before it names, each where it was: as a main one, or beside the same main one. It may add answers, and change their order and their priorities. So two people who share a finer answer share its main one too, whenever each of them answered; and an answer that has not changed always begins with the same main one. Nothing ever leaves, so the version before is all that the check looks at. A new meaning takes a new ID. An answer added by mistake, or in the wrong place, is left off the list, or retired there.
- **What the server takes:** at least one main answer, and a finer one only beside its own main one. A live value that the setting does not name is refused too. All three are `invalid_request`, each with a reason of its own.
- **So neither setting has to be published in step with the other:** an answer that only one of them has cannot be saved, and nothing else breaks. A new main answer is put in `profile.starting_points` first and in the list second.
- **It joins the catalog's settings** (`CATALOG_SETTINGS`), last in name order (D19). A publication makes an older catalog `stale_version`, as a list's does, and the version label gains a number. The catalog's read gains `looking_for_answers`: the main answers in the list's order, each with its finer ones and its starting priorities; of both kinds, the live ones alone.

**The alternatives:** the finer ones and the priorities inside the list's own values, which makes one of the four lists unlike the others and changes a schema that all four share; or a constant in code, which OD-60's pattern rules out.

### D2 — One save sets both

In `set_field` for "looking for", in its transaction, before the recompute:

- **The first answer** writes the main answer's ten rows as the member's priorities, and makes their "looking for" set equal to their own answers. Priorities that they set before it stay, and so does a clearing of them: the answer then gives none (DM-133). A set that they saved before it stays too.
- **A later answer that differs** moves each of the two by its own rule:
  - the set follows while it goes with the answers, which a mark of its own says (D3). It does from Glow's own write, or from the save in which the member made it exactly their answers, until they save another one. **A set of their own stays as they chose it,** also once a later answer makes the two the same (DM-132);
  - the priorities follow while they stand as Glow set them, and only when the first main answer is another one.
- **With two main answers** the set holds both, and the priorities are the first one's, in the order the member gave them.
- **Not followed:** a new version of the setting. A member keeps what they started with until their first main answer changes.
- **Not counted:** none of this uses one of the day's changes of the priorities, and "looking for" still has no limit of its own (OD-64).
- **One step for both:** the preferences' version, the account's `preferences_version` and `preferences_changed` move once, and only if something changed. So the member's open batches go stale once. A set that is written takes the catalog's version with it, as in `set_preferences` (`Preferences.policy_version`).

**No moment is left in between:** the recompute that can make the profile visible runs after both, in the same transaction.

### D3 — What the server remembers, and says

Three columns on the preferences row, and one read:

- **Whether the member has saved their "show me" sets,** by `set_preferences`, everyone included. One mark for the four, since one command always carries all four.
- **Whether the "looking for" set goes with the answers.** Glow's write says yes. A "show me" save that changes this set says yes where the new one holds exactly the member's answers, in any order, and no otherwise. One that sends the set back as it is, in any order, leaves the mark as it was. So a save about gender alone never changes whose the set is.
- **Whose starting points the priorities are:** the main answer's ID, or none. `set_priorities` empties it whenever it writes or clears. The same set again changes nothing, as today, and leaves it.
- **`OwnStartingPoint`** at `GET api/v1/profile/starting-point`, for its owner alone: the preferences' version; whether the sets were ever saved; whether the "looking for" set goes with the answers, by its mark; and the answer whose starting points the priorities are, or null. AC2 opens its step on whom they would like to meet by the first. AC3's screens use the other two. Before a profile it is `not_found`, as the preferences' read is.
- **Withdrawing the sensitive-fields consent** changes none of the three.

**The report asked for a mark for each set.** One says that the four were saved, and "looking for" alone has a second, since no other set follows anything. Comparing cannot take its place: a set that the member chose can come to hold the same as their answers (DM-132). A mark for each would have to be in the command too, and `PreferencesIntent` and `OwnPreferences` are also what the samples are built on, which stay until AC3.

### D4 — A set that Glow wrote never blocks a save

`set_preferences` refuses a narrowed set while its field may not be narrowed, and a retired value. A member who sends back the "looking for" set that Glow wrote would meet both, in a save about something else. So a "looking for" set that holds exactly the member's own answers, in any order, is always taken, whoever chose it. Every other set is checked as now.

### D5 — A profile without words

- `requirements.missing` no longer reads the words, so `profile_fields` means a name, a gender and an answer to "looking for".
- A save that clears them changes nothing but the words. `clears_summary` goes from `save_profile` and `recompute`, and the registry loses the one transition that only it made: F04's owner `edit` from `visible` to `incomplete`. A lapse that an edit finds stays `requirement_removed`.
- `CandidateProfile.summary` may be empty, in the form that `OwnProfile.summary` has. A screen then leaves the place out (AC3).
- **`OwnProfile` loses its rule that a `visible` profile has words.** The contract refuses such an answer today (`OwnProfile`'s `allOf`; the corpus case `invalid-empty-visible-bio`). With that rule left in, the owner's read would be no valid answer from the moment their profile shows. AC2's sign-up sends no words, so it would end in an error for everybody. Words that are only blank stay refused.
- **The samples keep their own rule** (`glow_domain/eligibility_facts.py`, `glow_domain/discovery.py`; the app's `src/profiles/`), and go with it in AC3 (AC2's D2).

### D6 — The migrations

- **0019,** the three columns. **0020,** the seed, reason `OD-114`: version 2 of the two lists, with their pointers moved as a publication moves them, and version 1 of the new setting. Each of the three has its `StaffAudit` row, and no event is emitted, as with the earlier seeds. Two files, as SV2-L and SV3-P have.
- **Version 1 of each list stays as 0007 wrote it.** `LAUNCH_DEFAULTS` stays version 1. The new content has a constant of its own, which a test holds equal to the seed, and which passes `publication_refusals` against version 1.
- **It refuses to run** where one of the two pointers is not at version 1.
- **Its reversal refuses,** with nothing changed, once a later version of any of the three exists or a member's answer was saved under one of them. It looks twice, as 0018 does (DM-121, BH1).

### D7 — The contract

- **New, at the end of its union:** `OwnStartingPoint`, in F04.
- **Changed:** `ProfileCatalog` gains `looking_for_answers`; `CandidateProfile.summary` may be empty; `OwnProfile` may be `visible` without words; F04 loses one transition (D5). Earlier slices could say that no existing DTO changed. This one cannot. Nothing reads the catalog yet: AC2-A is the first.
- **Unchanged:** every command, `OwnPreferences` and `OwnPriorities`. The samples' types stay as they are, and so does their own rule on words. Of the app's files the generated ones change, and one test, which states the contract's old rule (`src/profiles/policy.test.ts`, line 66).

### D8 — What others can learn, and what it costs

- **An answer shows the priorities.** "Looking for" is always on the profile, so until a member changes them, anybody can tell what they put first. P08's wording says so (carried).
- **The zero rule now meets everybody.** Until now a member had a number one only by choosing it. From here on, whoever sets Harmony to 0 hides everyone who looks for romance and left their start as it is, and is hidden from them. AC3's screen says it before it saves (carried).
- **A few orders for nothing.** SV3-P's D5 makes each look at the order cost a counted change. An answer to "looking for" is not counted, so somebody can go through the starting points and see one order for each: at launch, four in a day. A new version with other priorities can add to them. They are the same for everyone, nobody can choose them, and the order's key holds the ten, so a second look at one shows the same order. Beyond that a look costs what it does today.
- **Its cost** is a fresh page after a changed answer, as after any changed field today.
- **At the start a member sees fewer people,** which is Nathan's choice, and can add an answer. That answer then shows on their profile. Another kind that is added to the "show me" set alone brings almost nobody: the rule works both ways, and those people start with their own kind. AC3's page says so (carried).

## Owned paths

- `services/api/`: `glow_domain/` `profile_settings.py`, `profile_fields.py`; `priorities.py` for a shared check alone; `glow_profiles/` `operations.py`, `catalog.py`, `contract.py`, `requirements.py`, `recompute.py`, `views.py`, `urls.py`; `glow_persistence/models.py` with migrations 0019 and 0020; the words alone, where this item makes them untrue; `tests/`; `README.md`, if a line of it changes;
- `packages/contracts/`: `production/`, `corpus/` for this item's cases, `tests/`, the README's section; what `npm run generate` writes in `apps/mobile/src/contracts/generated/`, never by hand; and in `apps/mobile/src/profiles/policy.test.ts` the one test that D7 names;
- `proofs/postgres-ordering/`: the profile, discovery and composed suites with their support, `tests/`, and the README's counts;
- the guides: `data-model.md`; `production-contracts.md` (F04; "Compound actions and model projections"); `configuration.md`.

**Not in it:** a screen; the samples, but for that one test; HDE, its port or any call; `glow_discovery`'s rules, statements and key; the change limits; a staff route; the sensitive-fields consent's words; the workflow; a manager-owned file.

## Carried entries this item takes up (PF02-R30)

Every point of "Carried to SV2-S's brief":

| Point | Where |
|---|---|
| Four main answers; the finer ones beside theirs | D1 |
| Orientation's list | D1's pattern: `straight`, `gay`, `lesbian`, `bisexual`, `pansexual`, `asexual`, `demisexual`, `queer`, `questioning`, one pick, each labelled with its own name |
| The presets as a setting; never a 0 | D1 |
| One save; never overwritten; not counted | D2 |
| Which is which | D3, with one mark for the four and one for "looking for" alone |
| A profile without words | D5 |
| What stays | D7, and "Not in it" |
| What the brief settles: the tie, and a new version | D1, D2 |

**Due with the next change to a file that this item changes** (the carried-items file, "Carried to the next change to each file" and "Carried to the next change to SV2's profile guards and suite"). Each is taken with its file:

- `profile_cases.py` and `profile_support.py`: the two entries on failures by chance from SV2-L2's review (N2, and the eight bare digits), with the repairs they give. A run of this item can meet either;
- the words of `operations.py` (`_limits_projection`), `models.py` (`ProfileChange`) and `composed_cases.py` (`limits.the_same_birth_details_ask_for_no_chart`), from the same review;
- only if this item changes them: `test_birth_details_offline.py` (N4), `test_profile_pointer_order.py` (N-b), `test_sv2r_requirements.py` (nit 1) and `discovery_scan.py` (its docstring, and a suite that reports 0 held and 0 read).

**On to later items:** AC3's pages, with what adding a kind does (DM-131). P07's console lists the new setting, and its B1 (a mandatory field keeps a live value) now also means a main one. P08's export has the three columns. Both are written under their phases in the same batch as this brief.

## What in the earlier tests is expected to change

**The offline tests are from the Dev Manager's trial** of D1 to D7 on a copy, with the contract and no database (DM-131): about 280 added lines of application code before docstrings, and two migrations. Twenty-one Python tests move: twelve of the API's 1100, four of the proof's 523 and five of the contract package's 60. In Node three of the contract's 1108 tests move, and one of the app's 853. **The database cases are by reading.** The prompt has the whole list, by PF02-R25's sweep at its commit.

| Where | Why |
|---|---|
| `test_profile_settings.py`, two; `test_model_definitions.py`, one | One more setting and its reason; the catalog's label; the last migration |
| `test_profile_recompute.py`, three | The words' rule goes, and F04's entry with it; its line numbers |
| `test_profiles_offline.py` and `test_server_settings.py`, one each; the proof's `test_profile_offline.py`, one | One route more |
| `test_priorities_offline.py`, one | The writer of the priorities saves one column more |
| `test_discovery_offline.py`: the API's, one; the proof's, two | They count the places that name the priorities' table, and the calls that lock a row |
| `test_profile_contract.py`, two; `test_transition_contract.py`, four; `test_production_contract.py`, one; `corpus.test.mjs`, three cases; the proof's `test_profile_offline.py`, one more; the app's `src/profiles/policy.test.ts`, one | The catalog's new member; F04's answers and transitions; a profile without words. The two catalog cases of the corpus gain the member, and `invalid-empty-visible-bio` becomes a valid case |
| `profile_cases.py`: the launch content and its audit rows (lines 149 to 158) and the catalog (167); a finer answer alone, or `new-friends` (410, 1392, 1894, 1918, 5154); each case that clears the words or misses them (1420; 2402 to 2434) | Version 2; `new-friends` retired; a finer answer alone refused; the old rule stated |
| `profile_cases.py`: `sets.start_at_all_and_stay_the_owners` (495) | Three sets start at all, and "looking for" at the member's own answers |
| `profile_support.py:661`, `composed_cases.py:1817, 1909, 3690, 3983`: a member who saves `long-term` alone | They save the main answer with it |
| Each earlier case that speaks of a member with nothing set: SV3-P's, in `profile_cases.py` (from 6444) and `priority_cases.py`, and `pages.random_stable_order` (`discovery_cases.py`, 937) | Every member of `ready_member` would now have a number one. **So `ready_member` clears the priorities that the answer set,** by the command, which uses no change, and these cases stay as they are. The new cases make their own members |
| The discovery suite, whose members come from the same writers: a profile hidden by clearing its words (`discovery_cases.py`, 372 and 391; `interaction_cases.py`, 1803); a finer answer alone, or `new-friends` (`discovery_cases.py`, 1912, 1913, 1924 and 1986) | Another requirement goes in place of the words; version 2's values |
| The population behind the recorded query plans (`discovery_support.py`, 541 and 574) | It gets main answers, and the "looking for" sets that Glow writes. With every set at all, the plans would be of members unlike the real ones |
| The composed cases with a stated page, order or batch | Members made by the writer now have priorities, and see those who look for the same thing |
| The concurrency run | Nothing. Its kinds stay 22, and the one that saves a field saves gender alone (`composed_support.py:995`). Two commands at once on the answer get a case of their own (check 14) |

**A case that states the old rule on words turns round.** No other assertion weakens.

## Acceptance checks

1. For each main answer, the first save gives exactly D1's ten rows and number one, and a "looking for" set equal to the answer, with one step of the preferences' version. A repeat of the command changes nothing. What the member did before it stays: priorities of their own; a clearing of them, on the same day or an earlier one; and a saved "show me" set.
2. The refusals of D1, each with nothing written: a finer answer alone; one beside another main answer; a value the starting points do not name; `new-friends`.
3. A changed answer moves the set and the priorities while they stand as Glow set them. After the member saved another set, only the priorities still move. After they saved other priorities, or cleared them, only the set does. **A set of their own, wider or narrower than their answers, stays as they chose it:** when a later answer makes the two the same, when the answer then changes again, and after a save about another field. Once they save exactly their answers as the set, it goes with them again. A finer answer joins the set and leaves the priorities, and so does a second main one. The two main ones in the other order bring the other one's.
4. Two members with the same main answer see each other, whatever finer ones each has, and two with different ones do not, in both collections and at a like. When one adds the other's answer they do, both ways.
5. **No moment in between:** a profile whose last requirement is this answer is visible with its set and its priorities in place, or not at all. A fault put between the writes leaves none of them.
6. None of this uses a change of the day's ten. With none left, a changed answer still works.
7. The owner's read says each of D3's three facts at each step of checks 1 to 3, and after a "show me" save of `all` for everything. Nobody else reads it.
8. A "show me" save about gender alone passes with the "looking for" set as Glow wrote it: with narrowing off for that field, also when two answers come back in another order, and with the answer retired.
9. A publication of the starting points with a 0, without a category, without a number one, with an ID twice or with no main answer is refused by its limit's name. So is one that drops an answer, moves a finer one to another main one, or makes a finer one main or a main one finer, also where only the version before it brought that answer. After the refused move two people with different main answers still do not see each other, in either direction, somebody who signs up then included. A good version (an answer more, another order, other priorities) changes no member's rows, and makes an older catalog `stale_version`. The same answer saved again after it moves nothing, and the same two main ones in the other order still do.
10. A profile without words shows. Its card and its owner's own read are valid answers by the contract's check, each with an empty `summary`. Clearing the words of a visible profile leaves it visible. Each other requirement still takes it back.
11. The seed runs once on a database at 0018, and refuses where a list has moved on. Its reversal gives back version 1 of both lists, and is refused once a later version exists or an answer was saved under version 2, also when that happens while it waits.
12. No answer, log line, event or result holds another person's priorities, set or starting point. The scans look for the new values, and the record says what they cannot tell from ordinary text. The case on it reads every event that its exchange writes, by their number and their order, with every text column of each, and looks for the names of all three columns there and in the log. A value planted in each of these places makes it fail.
13. The composed journey signs one member up for romance and one for friendship over HTTP, and reads each one's starting point back. Every other suite passes; each earlier case that changes is named.
14. Two commands of one member at one moment, an answer with a set of priorities and an answer with a "show me" save: one after the other, never a mix of both. The one that finds the preferences moved on is `stale_version`, with nothing written.

## Review plan

The manager's verification; one full exact-head code and security review, with a written threat model (an answer changed back and forth, with priorities or a set of the member's own in between; two commands at once, of the answer and of either; a publication in the middle; what an order tells, by D8; a profile that shows a moment too early); any correction (D-07); the Dev Manager's pre-merge read.

## Classification expectation

Full scope: code, two migrations and the contract.

## Sessions

- **Revision 1** (26 December 2026, App Manager 18, `5d9cd37`): the brief, for the Dev Manager's first read as DM-131.
- **DM-131** (26 December 2026, `8ad6853`): approved, with BR1 to BR8. The Dev Manager tried D1 to D7 on a copy.
- **Revision 2** (26 December 2026, App Manager 18): its 26 pairs for this file, by script, each old passage found once. `OwnProfile` may be `visible` without words (D5, D7); each of the two starting points goes by its own rule (D2, check 3); the carried entries that fall due; and the earlier tests from the trial.
- **The implementation session** (26 December 2026, from the prompt at `70eb1bb`): code head `24a3f9b`, run 51975035211, fourteen of fourteen jobs. The manager verified it and merged it into its branch ([the record](../testing/evidence/2026-12-26-sv2-s-sign-up-answers.md)).
- **DM-132** (26 December 2026, `e676886`): a set that the member chose stays theirs, also when a later answer makes the two the same. The server remembers whose it is by a mark, `looking_for_follows`. The Dev Manager tried it on a copy.
- **Revision 3** (26 December 2026, App Manager 18): its eleven pairs for this file, by script, each old passage found once (D2, D3, D4, D6, check 3, two tables).
- **C1** (26 December 2026): [its prompt](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-c1-prompt.md), one session, before the exact-head review. Code head `f091ff7`, run 51984389526, fourteen of fourteen jobs. Verified and merged into the manager branch.
- **The exact-head review** (26 December 2026, of `f091ff7`): changes requested, with one blocker, on D1 ([the record](../testing/evidence/2026-12-26-sv2-s-sign-up-answers.md)).
- **DM-133** (26 December 2026, `d5f812d`): an answer keeps its place for good; a clearing before the first answer stays, by `priority_day`; and the case on what leaves reads everything that its exchange wrote.
- **Revision 4** (26 December 2026, App Manager 18): its six pairs for this file, by script, each old passage found once (D1, D2, D8, checks 1, 9 and 12).
- **C2** (26 December 2026): [its prompt](https://github.com/amthorn78/glow-dating-app/blob/e7f47545ef4b604261f1b3384f36073b9f8c30f8/docs/ephemeral/2026-12-26-sv2-s-c2-prompt.md), one session. Code head `ebe5e74`, run 52017514380, fourteen of fourteen jobs; 48 lines of the 60. Verified and merged into the manager branch.
- **The ten measuring runs of R1** (26 December 2026): SV2-S's side was clearly worse, by the rule set beforehand. To the Dev Manager before the merge, as DM-134.
- **DM-134** (26 December 2026, `da23b97`): SV2-S merges without a further measuring, once C2's delta review has approved it, and M11 finds the cause. It is the pre-merge read too, at `a6fd6a7`.
- **C2's delta review** (27 December 2026, of `ebe5e74`): approve with nits, none in a correction class ([the record](../testing/evidence/2026-12-26-sv2-s-sign-up-answers.md)). DM-134's terms for the merge hold.
- **SV2-S is closed** (27 December 2026): PR77 merged at `e7f4754`; `main`'s run 52042229691 passed. The receipt is in the record, "The merge of PR77: SV2-S is closed".
