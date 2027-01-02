# AC3-A: the server's part of the way from discovery to a conversation (evidence)

- **What this is:** the record of AC3-A, the first of AC3's five sessions ([the brief](../../planning/ac3-discovery-to-conversation.md), revision 2, D2 to D4 and D18; DM-157). It built what the server gains: one list that says who each match is, a matched person's page, the ten bands of a pair on every card, a short Recommended and an Explore that keeps its order for the day. No new command, nothing deployed or served, no provider and no HDE called, every person made up.
- **The prompt:** [`docs/ephemeral/2027-01-01-ac3-a-prompt.md`](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-01-ac3-a-prompt.md), revision 1, at `95cd746af15f35c6e06cb56218f5d91c83509342` of `claude/practical-maxwell-nw906f`. `main` was `e170b3e4f45fb77de62a1459aa9a6d1d3a275062`, and still is at the push.
- **The branch:** `claude/gracious-edison-6lavyk`, the name this session was given; the handoff expects `claude/ac3-a`, which does not exist. **Code head:** `8d9df9e3ff99ad9ca3b99adf79107898ae0426eb`. The records commit that adds this file changes Markdown alone.
- **Outcome:** all seven parts built; every check below green; the run of record on the code head passed, sixteen of sixteen jobs. Nothing stopped the work. What a reviewer may weigh differently is under "What the review must know".
- **Since then:** its exact-head review (below); the correction C1, whose code head is `07af124fc3e29f1d629d1c5fe618c93560df18ca` ("C1"); and its delta review, after which a correction C2 of tests alone mends a case that failed by chance ("Delta review of C1"). C2's delta review approves it, and pull request 83 merged at `0c79fa8` on 2 January 2027 (the last section).

## The session

- **Where:** Nathan's cloud environment `Glow App - No Stream` (its one variable name: `CLAUDE_CODE_AUTO_COMPACT_WINDOW`). Python 3.14.11, Node 24.19.0, npm 11.9.0, from the pinned toolchain.
- **Names found, values never read:** none of `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY`; none beginning `STREAM_`, `PG`, `R2_`, `CLOUDFLARE_`, `CF_` or `RAILWAY_`. Present (OD-76): `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`.
- **How commands ran:** each repository command in an environment that began empty (`env -i`, with `PATH`, `HOME`, `LANG` and the command's own names); installs and the scans' downloads added the proxy and CA names.
- **The start gate** passed line for line: the prompt's commit checked out, its three echoes, no evidence file, no diff.
- **GitHub** was read with `gh api` (REST), the route this session has. No pull request, comment or review; nothing in Notion.

## What was built, and why

**Part 1. What waited in these files** (PF02-R30). `glow_chat.contract.read_error` takes `conversation` with no default, so each caller says whether it speaks of one conversation (A2-C1's F6). `route_reads.is_read_only` raises `NotJudged` for an entry that no read judged, `ServedEntry.read_only` has no default, and the two projections that always said `open` are gone from `glow_domain/chat_projections.py` (A2R-10). A 401 of chat's reads carries `WWW-Authenticate: Bearer` (A2R-11). The carried words are below.

**Part 2. The contract.** Seven types, additions alone: `CategoryBands`, `PairCompatibility`, `PersonCard`, `PersonCardPage`, `MatchedPerson`, `OwnMatch`, `OwnMatches`. F07 gains `PersonCardPage`; F09 `OwnMatches` and `MatchedPerson`; F11 `OwnMatches`. The corpus gains 357 cases (1,534). A test holds, by digest, that every type, request and transition that stood on `main` is unchanged but for N2's two descriptions.

**Part 3. Recommended and Explore** (D2). The setting `discovery.recommended`, `{"size": 20}`, 5 to 100, never a boolean; migration 0021 on 0018's pattern, its reversal looking twice; the seventh of the selection's settings, so in the batch's version. The cut comes after the sort. Explore's entries are put in a keyed order of the list's name, the viewer, the UTC day and the person, under a salt of its own (`keys.explore_order`).

**Part 4. The bands** (D3). A ready pair gives its ten bands by name with the source that the port's result names; any other answer its state alone. The first page of Recommended reuses the answers that its order asked for. Every other page asks for its own pairs, at most 50, after its transaction, where the photos are read. A port that raises answers `provider_unavailable`. Nothing of a band is stored or logged.

**Part 5. The list** (D2). `GET api/v1/chat/matches`, answering `OwnMatches`: chat's own `_list`, which the older list reads through too. The version and the time come with the match's locked row; all names in one statement under the account locks held. The candidates' statement and the sort rank a match with no message by its own time.

**Part 6. A matched person's page** (D2). `GET api/v1/matches/<match_id>/person`, answering `MatchedPerson`, in `glow_discovery` (`person.py` for the read, `person_views.py` for the view). Chat's rule decides first (`route_reads.authorize_open`: the adapter's `_authorize`, then no cause at all); then the selection's settings, their pointers after `chat.history`'s; then one statement reads the person. Every refusal is the history read's.

**Part 7. The proof, the guides and this record.** Nineteen new cases under `ac3a.`: nine in the discovery suite (91), nine in the chat suite (89), one in the composed suite (57).

## The acceptance checks

| Check | Shown by |
|---|---|
| 1. The list | Chat `ac3a.matches.names_states_and_order`, `.read_only_is_the_same_for_every_cause` (11 causes), `.an_ended_one_and_another_members_are_never_there`, `.a_new_one_beside_two_hundred_conversations`; `list.bounded_locks`; composed `ac3a.journey.the_one_list_and_the_other_persons_page`; API `test_chat_routes_offline.py` (ten new tests). And every earlier chat case that reads a list, since the helpers read the new one beside it |
| 2. A matched person's page | Chat `ac3a.person.the_card_of_discovery_and_every_switch`, `.one_refusal_whatever_the_cause` (19 refusals, one body), `.nothing_of_the_person_before_the_rule`; `d4.block_and_unmatch_serve_the_same`, `wrong_member.every_route_not_found`; the composed case; API `test_matched_person_offline.py` (14 tests) |
| 3. Bands | Discovery `ac3a.bands.*` (four cases); chat `ac3a.person.bands_for_each_answer_of_the_port`; API `BandTests` (seven) |
| 4. Recommended | Discovery `ac3a.recommended.twenty_of_sixty_and_the_rest_in_explore`, `.the_settings_limits_and_its_publication`, `ac3a.seed.recommended_and_its_reversal`; `plans.population_and_bounds`; API `test_profile_settings.py`, `test_model_definitions.py` |
| 5. Explore | Discovery `ac3a.explore.keeps_its_order_through_ten_likes_and_passes`, `.shares_no_key_with_recommended`; `pages.random_stable_order`; API `ExploreOrderTests` |
| 6. `is_read_only` refuses | API `test_an_entry_no_read_judged_is_refused_and_never_served_open`, `test_no_projection_here_serves_a_conversation_without_its_mark` |
| 7. Each fails once without its change | "Reversals", below: 35 of 35 caught |
| 8. The list's cost | Chat `ac3a.matches.the_lists_cost_with_1_20_and_200`; "The list's cost", below |

## My own search for what the change touches

- **Every caller of what moved:** `read_error` (three callers, each now says `conversation`); `is_read_only` and `ServedEntry` (chat's contract and views); the two projections that went (tests alone called them); `contract.card` and `_with_photos` (the page, and one test that calls the step by name).
- **Every reader of a setting in discovery:** `person.py` reads the selection through `pages._selection`, and the test that names such modules names it.
- **Every SQL statement changed or added:** three, all in the accepted list below. A test of the API scans the proof for any mention of the pointers' table: the new cases find a pointer's lock by its parameter, and read the seed's state through the store, so none is added.
- **Every route list:** the API's tests of the served routes, the proof's route lists for both suites, `match.no_route_creates_a_match`, the composed timeouts' case.

## Earlier tests and cases changed

**Beyond the prompt's table, each by its rule for such a one:**

1. **Discovery `match.no_route_creates_a_match`** (`interaction_cases.py`): its exact set of routes under `api/v1/matches` gains `api/v1/matches/<uuid:match_id>/person`, the prompt's own route. Nothing else in it changed.
2. **Chat `d4.block_and_unmatch_serve_the_same`:** its expected answers gain the two new reads (`own_matches: []`, `person: (404, not_found)`), since `surfaces()` gains both, as the prompt asks. No earlier value changed.
3. **Two places in the proof's offline tests that are no assertion of a value:** `test_chat_offline._function` also looks in AC3-A's module, so that the test which holds that no case before the last three publishes a cause hidden reads the new cases too; and `test_the_suite_calls_the_server_over_http_and_never_djangos_test_client` gains AC3-A's composed module in its list.

**By the table:** all of its rows, as it says. The three count pins are 91, 89 and 57, each with a test that names AC3-A's cases and their checks. **The chat suite's new cases stand after the two older lists' cases, not last,** because the suite's last three cases publish a cause hidden, which cannot be undone, and the new cases read read-only conversations; the test of that order is unchanged. **The composed suite's case stands after its two journeys,** because it waits for the worker's queue to empty, as the journey does, and the concurrency run leaves one.

## The carried entries (PF02-R30)

- **Taken:** A2-C1's F6 (`read_error`); A2R-10; A2R-11; N2 (two schema descriptions, one docstring of `glow_profiles/catalog.py`); ER-15 for `glow_chat/views.py` and `glow_discovery/conf.py`; N1 (`discovery_cases.py`'s count).
- **Found taken already:** the docstring of `composed_cases.py` (SV2-L2's review): SV2-S wrote it right at `ed0c4bea`.
- **Left, since their files did not change:** B2 (the discovery and chat scans pass a run that held and read nothing: `discovery_scan.py`, `chat_scan.py`) and A0's docstring of `discovery_scan.py`.
- **Left, and a question for the manager:** F2, the reach of the completeness test in `test_chat_routes_offline.py`. The prompt gives it to AC3-A if it changes that test's reach, which it did not; the brief's table says "if it changes the file", and the file did change, for other tests. This session went by the prompt's words. The test still reads `read_shared`'s own raises and not `_setting`'s.

## The list's cost, and the like's count

Counted by the cases' own counter on this session's throwaway PostgreSQL 16.16, and on a copy of `main` by the same counter. **Statements between the list's first lock and its commit:**

| Matches | `main` | AC3-A | Time here, AC3-A (and `main`) |
|---|---|---|---|
| 1 | 14 | 15 | 9 ms (13 to 17) |
| 20 | 166 | 167 | 128 to 143 ms (181 to 186) |
| 200 | 1,606 | 1,607 | 1,243 to 1,371 ms (2,014 to 2,024) |

- **8 statements for each match,** with nobody having written and with a message in each alike, as on `main`; **one statement more in all,** for the names, whatever the number. The case pins both.
- **The times are an upper bound of this setup,** not a capacity: they are taken inside the suite, whose row-lock recorder reads every statement, and the two columns come from different runs on a shared machine. They say that the list holds the account rows of everybody in it for about as long as 1,600 statements take. The run of record's numbers are in its log, in the case's detail line: on PostgreSQL 17.11 there, 15, 167 and 1,607 statements again, in 7 to 8 ms, 96 to 103 ms and 936 to 1,047 ms.
- **A like,** its whole request: 35 statements on `main`, 37 now; one that makes a match 58, now 60; a pass 33, now 35. The two more are the seventh setting's pointer and its version, read under both accounts' rows (the brief's "14 where it was 12").

## What the query plans show

At 1,000 seeded members, compared with the same case on a copy of `main`, both on the local PostgreSQL 16:

- **One node changed.** The broader selection reads `recommendationentry` by a sequential scan where `main` used its index: the recommendations batch that it leaves out now holds 20 entries, and the table 120 rows here. No other plan reads a table whole. Not shown here: that a planner with a large table takes the index again.
- **The recheck,** which now also brings each entry's chart: the same nodes, 4.7 ms (4.3 on `main`). **The person's statement,** new: index scans alone, 0.18 ms.
- **The selections:** 47.8 ms for recommendations (51.4) and 33.1 ms for broader (44.2).
- **Statements in a request:** a first page of recommendations 107, where it was 225 (20 cards, not 50; two more for the setting); a first page of broader discovery 228, where it was 226.

## The accepted list (`security/accepted.toml`)

Three entries of Ruff's S608, each read by this session (`read_by = "Claude AC3-A"`), to be looked at again on 1 December 2027. Two replace entries that ended with their statements: the list's candidates (`route_reads.py`) and the recheck (`predicates.py`). One is new: the person's statement (`predicates.py`). In each, what is put into the text is a constant of the module, and every value of a member's is a driver parameter. `python3 scripts/security_scan.py static` exits 0.

## Reversals

Each in a copy of the tree, one at a time, with the API's offline tests and the case named run there. **35 of 35 were caught.** The failing line is the case's own, or the test's name.

| Undone | What failed |
|---|---|
| The list: a match without a message last again, in the sort | `ac3a.matches.names_states_and_order`: "a match made after that message stands before it" |
| The same, in the candidates | `ac3a.matches.a_new_one_beside_two_hundred_conversations`: "a new match is first, and the oldest gives way"; API `test_the_sort_and_the_candidates_say_one_order` |
| A name for each match in a statement of its own | `ac3a.matches.the_lists_cost_with_1_20_and_200`: "new, 20: the names are one statement"; API `test_the_list_adds_one_statement_for_all_names_and_none_for_a_match` |
| An entry made without a name | API: the harness's entry with no name is made, where it must be refused (`RouteTests` errors on it) |
| A deleted person's match given (the other account's state not looked at) | `ac3a.matches.an_ended_one_and_another_members_are_never_there`: "deletion: the ended one is gone, the other stays"; with the match's state not looked at either: "unmatch: …" |
| A read-only entry that differs by its cause | `ac3a.matches.read_only_is_the_same_for_every_cause`: "own_pause: the same entry, read-only: its name, its count and its marker kept" |
| `is_read_only` answers no for an entry nobody judged | API: `RouteTests` and `MatchedPersonTests` error where the refusal is expected |
| The page given in a read-only conversation | `ac3a.person.one_refusal_whatever_the_cause`: "own_pause: the page is refused: answers 404" |
| A read-only conversation refused by another code | The same case and line; API `test_every_refusal_is_the_history_reads` |
| An ended session answered as the list answers it | API `test_every_refusal_is_the_history_reads` (five subtests) |
| The person read before the rule decides | `ac3a.person.nothing_of_the_person_before_the_rule`: "one statement reads the person"; API `test_a_refusal_of_the_rule_reads_nothing_else` |
| One of their switches passed over | `ac3a.person.the_card_of_discovery_and_every_switch`: "gender: off, it is not on the page"; API `test_the_card_is_by_the_persons_own_switches` |
| A held photo shown | The same case: "approved, deliverable photos only" |
| Nine bands passed on | `ac3a.bands.ten_or_none_for_each_answer_of_the_port`: "the body is its DTO"; API `BandTests` |
| A source written by the route | API `test_the_source_is_read_from_the_result_and_never_written_here` |
| A band on a card that is not ready | `ac3a.bands.ten_or_none_…`: "the body is its DTO" |
| The port asked under the page's lock | `ac3a.bands.asked_for_the_page_alone_and_after_its_transaction`; API `test_the_port_is_asked_in_one_place_and_under_a_lock_only_where_it_was` |
| Asked for somebody who is not on the page | The same case: "broader's first page asks for its own three, once each, and for nobody else drawn" |
| Asked twice for the first page of Recommended | The same case: "the order of recommendations asks for every pair that was drawn, once"; API `test_the_first_page_of_recommendations_asks_for_no_pair_again` |
| A pair's answer stored (a snapshot row) | `ac3a.bands.none_is_stored_and_none_is_logged`: "serving them added rows to the batch and its entries alone" |
| A pair's bands in a log | The same case: "the slice's own loggers wrote nothing for a served page" |
| A port that raises answers 500 | `ac3a.bands.a_port_that_raises_and_the_sample_outside_development`: "a later page: answers 503" |
| Recommended: the cut before the sort | `ac3a.recommended.twenty_of_sixty_…`: "the 20 that fit best, in the fit's order: the cut comes after the sort" |
| The draw cut to 20 | The same case: "after asking for all 60, and not for 20" |
| The size left out of the version | `ac3a.recommended.the_settings_limits_and_its_publication`: "recommendations: stale: answers 409" |
| 4 and 101 published; `true` taken for a number | The same case: "outside its limits: refused by the limit's name; no number: by the schema"; API `test_profile_settings.py`, one test each |
| Explore: the order of chance left | `ac3a.explore.keeps_its_order_…`: "broader discovery is in its own keyed order for the day" |
| The viewer's priorities in its key | `ac3a.explore.shares_no_key_with_recommended`: "the keyed order of the day" |
| Recommended's salt; the day left out | The same case: "each place is the MAC that the brief names"; API `ExploreOrderTests` |
| Somebody of Recommended not left out; those drawn and not kept left out | `ac3a.recommended.twenty_of_sixty_…`: "broader discovery holds the other 40", each |
| The seed's reversal without its second look | `ac3a.seed.recommended_and_its_reversal`: "the second look refuses it"; API `test_ac3a_the_seeds_reversal_looks_again_after_the_pointers_delete` |

**Two cases were made stronger on the way.** `ac3a.bands.none_is_stored_and_none_is_logged` at first passed with no log record at all; it now hears one refused request as its control. The "stored" reversal at first failed by an error of its own row; it was written again as a valid row, and then failed at the case's own line.

## Every check, on the code head

- **The trusted classifier** from `main`, extracted outside the checkout, `python3 -I`, full SHAs, `--merge-base`: `"full": true` (`behavior-or-empty`). **The diff** from the prompt's commit: 62 files, all in owned paths.
- **The API:** `manage.py check` and `makemigrations --check --dry-run` clean; `manage.py test tests` 1,176 (1,136 on `main`); `ruff check`, `ruff format --check` and `mypy` clean (154 files).
- **The proof:** 541 offline tests (539); Ruff and mypy clean (96 files).
- **The contract:** 72 Python tests (66); `npm run check` 1,534 (1,177); a second `npm run generate` changes nothing. **The app:** `npm run check` 2,413, as before.
- **The scans:** `static` exits 0. `secrets` says 11 findings, each the accepted one, read before the push.

## Local database runs (iteration, not evidence)

A throwaway PostgreSQL under P06.DB's D4: the local binaries of **16.16**, since no Docker daemon runs here (CI has 17.11), on loopback, a non-superuser role, generated values in a directory of mode 700, migrations by the proof's own recipe, stopped and removed with those values once the run of record had passed. On the final tree, each suite whole: **discovery 91 of 91** (479 s), **chat 89 of 89** (547 s), **composed 57 of 57** (293 s), each with its row locks' check and its scans clean. The concurrency run passed both times it ran; no wait met its limit.

## The run of record

**[53179604865](https://github.com/amthorn78/glow-dating-app/actions/runs/53179604865)**, a push of `8d9df9e3`, 1 January 2027, first attempt: **success, sixteen of sixteen jobs,** and the gate prints "Application checks passed". No run came before it on this branch, and none was re-run or dispatched.

| Job | Result | Time |
|---|---|---|
| Change scope | success | 0 min 06 s |
| Secret search | success | 0 min 16 s |
| Security scans | success | 0 min 15 s |
| API checks | success | 2 min 55 s |
| API artifact checks | success | 0 min 21 s |
| API mobile smoke | success | 1 min 30 s |
| Mobile checks | success | 10 min 41 s |
| App journey checks | success | 8 min 43 s |
| Stream proof checks | success | 1 min 24 s |
| Database proof checks (ordering) | success | 6 min 05 s |
| Database proof checks (identity) | success | 2 min 32 s |
| Database proof checks (profile) | success | 4 min 50 s |
| Database proof checks (discovery) | success | 7 min 37 s |
| Database proof checks (chat) | success | 9 min 11 s |
| Database proof checks (composed) | success | 5 min 48 s |
| Foundation gate | success | 0 min 04 s |

**The suites' counts,** from the jobs' logs: ordering 56 of 56 (reference), 108 of 108 (adapter) and 66 of 66 (reads), identity 55 of 55 and profile 121 of 121, each as in `main`'s own run (53147757788); **discovery 91 of 91** (337 s; 82 there), **chat 89 of 89** (428 s; 80 there, in 219 s) and **composed 57 of 57** (234 s; 56 there), its concurrency run with no deadlock and no wait at its limit. Each of AC3-A's 19 cases passed. **The chat suite takes about three and a half minutes longer:** the cases with 200 conversations and the list's cost make most of it.

**The plans there** (PostgreSQL 17.11, from the job's results file) have the shapes of the local ones, the one sequential scan included: 38.8 ms and 37.4 ms for the two selections, 3.5 ms for a page's recheck, 0.25 ms for a pair and 0.09 ms for the person's statement. The statements in a request are the same as locally.

## What the review must know

**No way was found for anybody to learn of a person what they should not, or to tell one cause from another, through an answer.** Looked for, and what was found:

- **A cause told by the list.** Each of the eleven causes leaves the entry that was there while it was open, with `read_only` for `open`: the version, the time, the name, the count and the marker do not move. Held by equality, and by one shape for all.
- **A cause told by the page.** Nineteen refusals (eleven causes, an unmatch, a block, a deletion, the ender's own, a stranger's match, none, a pause) have one body, which is the history read's. A 503 for a raising port comes only after the rule has passed, so only a member of an open conversation can get it; a refused page asks for no pair (held).
- **Something of the person read too early.** In a refused page no statement reads the person, no photo, no field, and no pointer but `chat.history`'s (held by the statements as sent, and in the source).
- **A switch passed over.** The page is held, field for field, against what discovery shows the same person to somebody else, with each switch off and on.
- **A band of a pair that is not the viewer's.** The port is asked with the request's own account and the person on the page, and for nobody else (held).
- **Logs.** The person's route logs its internal reason, which differs by cause, as chat's views do. It is a code, never a value, and no member reads it.

**What a reviewer may weigh differently:**

1. **The page goes by chat's rule, not by discovery's.** A matched person is shown whatever either has since set in "show me", the age range or the priorities. Blocks and every cause are chat's rule's. That is D2 as written.
2. **A match whose other member has no usable name is left out of both lists,** the older one too, since both read through one code. No writer of the app leaves a profile without a name, so no case reaches it through the routes. The other way would be a list that fails whole.
3. **A page of a person whose card cannot be made** (no adult age state, an age outside 18 to 150, no name, no "looking for") answers the one refusal, as the prompt says. A visible profile has all of them, and no case here made one lack any through the routes; the offline test makes each lack.
4. **`pending` and `unsupported` now reach a member,** on a card of Explore and on a matched person's page, where Recommended left such a pair out or was pending whole. `pending` says that one of the two has no chart.
5. **`matched_at` is the match row's `created_at`,** the application's clock, and a message's time is the database's. The order compares them. On one host they agree.
6. **`PairCompatibility` is an `anyOf`** of two closed shapes, not a `oneOf`: the proof's own schema check decides a `oneOf` only by `kind`, and that file is not AC3-A's. The two shapes share no value, so the same answers pass.
7. **The view stands in `person_views.py`,** apart from the read: a test of the sample adapters takes a class with `get` outside a `*views` module for a stand-in of a port.

## Limits and deviations

- **The branch's name** is not `claude/ac3-a`.
- **PostgreSQL 16.16 locally,** 17.11 in CI. The plans and times above are the local ones but where the run is named.
- **The times of the list** are an upper bound of this setup, as said there.
- **Not tried:** a writer holding a row against the person's page (it takes the locks of the history read, whose waits the earlier cases hold); the list with conversations of many messages each (one message each here).
- **The page's own reasons are pinned by a list written by hand** (`test_every_refusal_is_the_history_reads`): the rule's reasons come from the history read's own table, but a reason added later to `person.py` alone fails nothing until it is listed. An unknown reason answers `not_found`, so it would fail closed.
- **Nothing stopped the work.** No path beyond the owned ones, no new command, lock or order of locks, and no type that stood changed but for N2's two descriptions.

## Manager verification of AC3-A

App Manager 21, 1 January 2027, in `Glow App - No Stream`, on the code head `8d9df9e3ff99ad9ca3b99adf79107898ae0426eb`. The manager branch took the session's branch by a merge (`5f4aabc`), since four commits of documentation had come meanwhile. Every path outside Markdown is the session's, byte for byte.

**AC3-A holds, and its code is integrated as it came.**

**Read whole:** the 21 files of the API; the contract's change and the migration; the three new modules of cases, and every change to an earlier case or helper; and the guides. The 62 paths are all owned ones. No earlier rule became weaker, **but for one check, which the review found (its finding 4, below; AM21-31):** each changed assertion says what the brief's D2 or D3 now says, and the three outside the prompt's table are of the kind that the prompt allows.

| What the manager ran, on a copy, in an environment that begins empty | Result |
|---|---|
| The API's offline tests on 3.14.11 | 1,176 pass, two of them skipped for want of a Git history |
| The proof's offline tests | 541 pass |
| `static`, and `advisories` against `main`, on the merge | Pass |
| Six things undone, one at a time, against the offline tests: that only an open conversation gives the page; the code of an ended session there; the bands' source read from the result; Explore's own salt; the order of the candidates; and the adult state on a person's page | Each is caught |

**The run of record, job by job** (53179604865, event `push`, first attempt): sixteen of sixteen, "Application checks passed". From the logs: 1,176, 541 and 72 tests in Python; 1,534 and 2,413 in Node; discovery 91 of 91, chat 89 of 89 and composed 57 of 57; no deadlock in the concurrency run; and the list's 15, 167 and 1,607 statements, in 8, 96 and 936 milliseconds where nobody had written.

**The session's open question, F2:** it stays carried. The prompt had asked for less than the brief's table (AM21-23). It is the reach of a test, which no correction is for (D-07).

**Put right by the manager beside the merge:** the two sentences of the P11 plan that the session names, and a third there ("Recommendations from a random 100"); the CI policy's sentence on `SECRET_KEY`; one sentence of `production-contracts.md`, which left out that the composed server serves these routes too; and the carried entries that AC3-A took.

**For the review, from this reading:** a match whose other member has no usable name is left out of every list, and nothing says so; the new reads have not run beside the writers of the concurrency run; and `matched_at` and a message's time come from two clocks, by which one list is ordered.

**Not checked by the manager, and the session's own word:** what `main` sent for the same list (14, 166 and 1,606), which the cost case is held against; the 35 reversals, but for the six above; the runs on a local database; and the query plans.

## Exact-head review of AC3-A

By a new session, which Nathan started on 1 January 2027 and whose report he relayed the same day. It read the code head `8d9df9e3ff99ad9ca3b99adf79107898ae0426eb` at `fc173247`, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-01-ac3-a-review-prompt.md), revision 1, and attacked a throwaway server of its own, with made-up members. Five sub-reviewers read beside it. Its model refused nothing.

**Verdict: approve with nits.** By its own word nothing in the code has to be mended before the merge. By the workflow's rule (step 6 (a)) finding 1 falls in a class that its prompt names, so a small correction, **C1,** comes first.

**Beside these findings:** three points that are on `main` already and that AC3-A does not mend, and a note for a later adapter. Each of the three needs a cause that staff have published as hidden, or a deletion. No stranger can use one, and nothing is served. Since DM-159 each has its home: the [P11 plan](../p11-deferred-acceptance.md), "Before a match's state is served to a member", and the [carried items](../../planning/carried-to-later-items.md), "Carried to P07", "the review's limits", A2R-12 and the photo store's adapter. What the review measured, and how, stays on the private page under AC3's row in Notion.

### What it confirmed

- **Nothing of a person goes to somebody it is not for.** Every field of the page was the other member's own. Ten other IDs in the match's place, a profile's and a batch's among them, got one answer of 123 bytes.
- **No cause can be told from another by what is sent:** the eleven read-only causes are alike on every surface, bytes and headers, and so are an unmatch and a block. A deletion differs on the older read of one match alone, as is known (A2R-12).
- **A session that ends while the request waits in its locks** gets 404 on the page and 401 on the list, and a suspended account 404 on both.
- **Two requests at one moment:** ten kinds of writer in both orders, and twelve seconds of readers against pauses and publications. Each waited where it should, none met a deadlock, and each read served what was committed. What comes after the transaction is finding 1.
- **The limits:** 199 to 206 matches, 0 to 140 people, sizes of 5, 20 and 100. At most 200 in order, in about 1.2 seconds; nobody in both lists, and no duplicate, in 44 readings.
- **Malformed input, photos, and a port that raises with a name in its message:** nothing of a person in an answer or in a log.
- **The orders:** Recommended goes by the fit, with no better fit left in Explore. Explore's order equals its key and does not move with the priorities. Over 1,500 people it has no relation to another member's, another day's or the person's ID.
- **The tests:** 20 of this record's reversals, all caught, and 15 breaks of its own. Eleven were caught, three by nothing (findings 7 and 8), and one was void.
- **The re-runs pass:** 1,176, 541 and 72 tests in Python, 1,534 and 2,413 in Node; the discovery, chat and composed suites, 91, 89 and 57, on PostgreSQL 16.16; the concurrency run with no deadlock; `static` and `secrets`. **It counted what `main` sends for the same list:** 14, 166 and 1,606 statements, as this record says.

### Findings, and the manager's check of each

App Manager 21 read each at its lines. Where it says "tried", it was on a copy of the code head.

| Finding | What it is | The manager's check | Where it goes |
|---|---|---|---|
| **1,** should fix, a security boundary | After the rule's transaction the page asks the port and reads the photos, and nothing looks again. With the port held, a block and an unmatch were committed, and the page still answered with the person. An Explore page likewise showed somebody who had blocked the viewer meanwhile. Today the gap is the stand-in's call. With HDE it is as long as HDE takes | Tried with the offline tests' own stand-ins: after a block, an unmatch or a pause in that gap the page is given. The history read looks again after its provider call; this page was never asked to (AM21-32) | **C1,** for the person's page. The lists with the integration, where the port's place is decided (the P11 plan, "The compatibility port under a page's locks"). DM-159, questions 1 and 2 |
| **2,** should fix | Two sentences of ADR 0005 are false. Distance goes by the looking member alone, and not each way. And with 20 people or fewer Explore is empty only while Recommended's list is good | Read: so, and both are the manager's (AM21-30) | **Mended** with this section: the ADR, three guides and AC3's brief. One docstring in C1 |
| **3,** should fix | `glow_discovery/policy.py` says that no band is served. Since this change they are | Read: so | C1 |
| **4,** should fix, tests | One earlier check proves less. The helper that it calls asks a second route now, so the check reads that route's `no-store` header | Read: so. The manager had written that no earlier rule became weaker (AM21-31) | C1 |
| **5,** should fix, tests | The proof never asks for the page of a conversation that a published cause hides, nor for either new route with a session or an account that ends inside its locks. The review's own runs show each right | Read: so | C1: the behaviour is at a security boundary |
| **6,** nit, tests | A case that says "nothing of the person before the rule" knows such a statement by a parameter and two tables. One that reads both names passes it. The offline test fails then, in its set-up | Read: so | C1, by DM-159's answer |
| **7,** nit, tests | Nothing holds the list's own sort | Tried without it: the 92 tests of the three modules pass | The same |
| **8,** nit, tests | Nothing holds that Explore leaves out Recommended's people only while that list is good. The rule is older than AC3-A | Tried without it: the same 92 pass | The same |
| **9,** nit | `error_for` and `error()` in `glow_domain/chat_projections.py` still give a list's answer to a later caller that leaves something out | Read: tests alone call `error()` and `response()` | Carried, to the next change of that file |
| **10,** nit, tests | "One refusal" compares status and body, and no header | Read: so | C1, by DM-159's answer |
| **11,** nit, tests | Nothing holds that a match without a usable name is left out. A made-up name in its place passes | Tried: the 92 pass | The same |
| **12,** nits, words | Some twenty places in docstrings, guides, READMEs and this record | Each read | The guides and READMEs are mended with this section, this record below. C1 takes the docstrings of the files that it changes. The others are carried |
| **13,** nits, the contract and the proof | Six places that hold less than they could, such as no corpus case that joins `read_only` with a cause | Read in part | C1 takes three, by DM-159's answer. The others are carried |

### Its answers to the manager's three questions

1. **A match whose other member has no usable name** may be left out in silence for now: no writer leaves a profile without one. Once one can, by moderation in P07 or a deletion in P08.2, silence is wrong. After AC3-E the member could then neither end that match nor block from it. Carried to both.
2. **The two clocks** matter to the order alone, and within their difference. `matched_at` is the application's, a message's time the database's. Nothing is lost or shown to the wrong person. Carried to the P11 plan: the match takes its time from the database's clock.
3. **`pending` on one card** comes up on no path that it found. It tried a corrected birth date over HTTP: the person became incomplete, left the lists, and came back with every card `ready`. What HDE's own `pending` says is for the integration.

### Words of this record that it corrects

- **Part 2:** the union of `AppResponse` changed too, beside what F07, F09 and F11 gain.
- **"My own search":** `read_error` has five callers, and not three. `NAMES` is a fourth statement, and the matches' lock reads two columns more.
- **"Earlier tests and cases changed":** the composed suite's case stands between the two journeys.
- **"What the review must know":** "no statement reads the person" holds for the card. The rule itself reads the person's account, the state of their profile and their consent.

**Runs on `fc173247`,** the commit that holds the review's prompt: [53184090198](https://github.com/amthorn78/glow-dating-app/actions/runs/53184090198) (event `pull_request`, first attempt) and 53184058363 (event `push`), each sixteen of sixteen, "Application checks passed". **Codex** completed its code review of that commit on 1 January 2027, 18:59:24 UTC: "Didn't find any major issues".

**The count of 35 reversals** it did not check, since the table has 31 rows. It is right: three of the rows hold more than one thing undone.

**Not read or run by the review:** the ordering, identity and profile suites and the rendered tests, for which it took CI's results; PostgreSQL 17; the send and the read cursor against the clock; what a push carries.

### The manager's trial of C1

On a clone of the manager branch, and not for use as it is. **The whole look at the page is made again once the port has answered, and what is shown is the second one's.** Where a chart of the two changed meanwhile, the answer is `state_conflict`, to be tried again. Something committed while the port is asked:

| Committed meanwhile | The code head | The trial |
|---|---|---|
| A block or an unmatch | The page | `not_found` |
| A pause | The page | `not_found` |
| Another name | The page, with the old name | The page, with the new one |
| A switch turned off | The page, with what it showed | The page without it, read in the second look |
| A chart corrected | The page, with the old bands | `state_conflict`, to be tried again |

All 1,176 offline tests pass as they are, so none holds the second look yet; Ruff and mypy pass. With the words that go with it the trial is 57 lines by step 6's count, so a delta review reads it. No database was used.

### What DM-159 settles

[Dev Manager 11's report](../../continuity/dev-manager/reviews/2027-01-01-dm-159-ac3-a-second-look-and-pre-merge.md) (`60f01e9`, a read of `17c4ec4`, 1 January 2027):

- **The page's form is another one than the trial's** (CU1, CU2): the first look, the bands, the photos, the second look, the answer. In the trial the photos still came last, and each of them waits for the hold port (AM21-34). Both charts, the settings' version and the photos' IDs are compared, and where one differs the answer is `state_conflict`.
- **The lists wait for the integration,** as a condition before HDE's adapter is wired (CU6, CU7; the P11 plan).
- **C1 takes** findings 4 to 8, 10 and 11 and three of 13, with the words of the files that it changes. Finding 9 stays out (CU8).
- **The read before the merge is done.** After C1 nothing comes back to the Dev Manager before it, but for the three cases that CU9 names.

**The manager tried that form too,** on a clone and with the offline tests' stand-ins. Each of 14 changes was made once while the bands were asked for, and once while the photos were read. Both moments come out alike: a block or an unmatch, a pause, a hidden cause, a session that ends and an age no longer accepted give `not_found`; another name, a switch turned off and a birthday stand on the page as they are now; either chart corrected, a photo removed, approved or moved, and other settings give `state_conflict`. At the code head each of them still gives the first look's page. The page looks twice and asks the port once. All 1,176 offline tests of the API pass as they are, and with the words of four files it is 41 lines by step 6's count.

## C1 (1 January 2027)

The correction that the exact-head review and [DM-159](../../continuity/dev-manager/reviews/2027-01-01-dm-159-ac3-a-second-look-and-pre-merge.md) ask for, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-01-ac3-a-c1-prompt.md), revision 1, at `bb77c785aa95c62a20bf92cba01a6eaa302d225e`. A new session did it, and not the one that built AC3-A.

- **Branch:** `claude/zen-mccarthy-ll67cj`, the name this session was given. **Code head:** `07af124fc3e29f1d629d1c5fe618c93560df18ca`, five commits after the prompt's. The records commit changes this file alone.
- **Where:** `Glow App - No Stream`. Python 3.14.11, Node 24.19.0, npm 11.9.0. None of the names of the prompt's two checks was there. Present, values never read (OD-76): `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`. Each command of the repository ran in an environment that began empty. GitHub was read by `gh api`.
- **Size:** 55 lines added and removed outside tests and Markdown, of at most 60: `person.py` 29 and 8, `person_views.py` 5 and 4, `policy.py` 2 and 2, `profile_settings.py` 3 and 2. No statement of SQL, lock, order of locks, command, path or type is new.

### What the page does now

The first look, the bands, the photos, the whole look once more in a transaction of its own, the answer. What is shown is the second look's. **Both moments come out alike:**

| What is committed while the bands are asked for, or while the photos are read | The answer |
|---|---|
| A cause, an unmatch, a block, a deletion, the reader's session or account ended, an age no longer accepted, a birth date corrected with no chart for it yet | `not_found` (404), with the history read's body; its own reason in the log |
| Another name, a switch, own words, a withdrawn consent to the private answers | The page, as the rows say it then |
| Either chart, the settings' version, the IDs of the person's photos or their order | `state_conflict` (409), to be tried again; `card_changed` in the log for all of them |
| Nothing | The page |

The port is asked once. One that raises is `provider_unavailable` (503) as before, with no second look.

### Each finding, and what holds it

Each test or case failed once on its break, in a copy, one at a time: 39 breaks, all caught.

| What | Held by | The breaks |
|---|---|---|
| 1, the second look (CU1 to CU4) | API `test_matched_person_offline.py`, four new tests: 30 changes in each of the two moments, and CU1's order in the source | No second look; the first look's row; nothing compared; each of the four left out; the photos' order; the photos read after it; a second look after a port that raises, or none where the bands are not ready; another reason; not to be tried again |
| 1, on the database (CU5) | Chat `ac3a.person.an_end_while_the_bands_are_asked_for_refuses` (19 ends), `.what_is_shown_is_the_second_looks`, `.what_no_longer_fits_is_to_be_tried_again`, `.a_change_while_the_photos_are_read`, `.the_route_when_something_changed_meanwhile` | CU5's four, each by every case that it touches: "own_pause: refused, with nothing of the person (given)"; "another name: the whole card, as it is now"; "the other person's chart: to be tried again (given)"; "a pause while a photo is read". Also a second look after a port that raises, and the pair asked for twice |
| 6 | `ac3a.person.nothing_of_the_person_before_the_rule`: two looks, and a statement known by the tables and columns that it reads | A statement that takes both names before the rule, in every page and in refused ones alone; one between the looks |
| 4 | `routes.refuse_what_is_not_their_dto` | The older list without its `no-store` |
| 5 | `d5.each_cause_hidden`, `reads.session_ended_in_locks_answers_as_hidden`, `list.block_session_and_own_account_checks` | A hidden cause told on the page; 401 for a session ended in the page's locks; the new list answering as one conversation; the reader's own account not looked at |
| 7, 11 | API `test_chat_routes_offline.py`, two new tests through both lists' routes | The sort taken out; a sort by the time alone; a made-up name |
| 8 | Discovery `ac3a.explore.holds_recommendeds_people_once_that_list_has_ended`: run out, a like, a pass, a changed name, changed filters | `_fresh` left out of `_current_recommendations`; the versions not compared in it |
| 10 | The two cases that the prompt names | A header more on the page's read-only refusal; one on the list for the member's own pause |
| 13 | Six corpus cases; the page's two classes; two of the three empty assertions hold what they say, and the third is gone | A contract whose read-only match may carry more; another authenticator; no permission class; a page that changes the viewer's profile; a later page that fails before it asks |
| 2, 3, 12 | The words of four files and four guides | Words |

### What this session decided by itself

1. **`read` keeps its own `TransactionProbe`,** which observes both looks. No case needs `ReadProbe`, so `chat_reads.py` is unchanged.
2. **The reader's chart is compared as the port was given it** (`ChartMapping`), the person's as its four columns.
3. **The pause is the change that commits while the hold port waits.** `delivery_reference` holds the person's account row meanwhile, so their own block would wait for the photo. Their block, name and photo are changed between two photos, where no lock is held.
4. **The route's block is still under way when the second look begins,** and is seen to be waited for: a harder order than one that has committed.
5. **The route's chart is corrected by `seed_chart` alone;** the other cases go through the member's routes.
6. **Of `Expires` the name alone is compared,** as of the date: Django sets it to the moment of the answer.
7. **"No card" went:** the contract's `Error` is closed, and the case holds each reply to it already.
8. **One sentence each in `packages/contracts/README.md` and `services/api/README.md`** says that the page looks twice.

### Earlier tests changed

Those that the prompt names, and no other: the cases and assertions of Parts 2 and 3, and the pins in `test_chat_offline.py` (94) and `test_discovery_offline.py` (92). In `test_the_source_takes_the_rule_first_and_the_person_last` and `test_the_route_logs_codes_only_and_runs_in_no_callers_transaction` assertions were added and none changed.

### The checks, on the code head

- **The trusted classifier** from `main`: `"full": true`. **The diff** from the prompt's commit: 20 files, all owned paths.
- **The API:** 1,182 tests (1,176); `check`, `makemigrations --check`, Ruff and mypy clean. **The proof:** 541 offline tests; Ruff and mypy clean. **The contract:** 72 in Python; `npm run check` 1,540; `npm run generate` changes nothing. **The scans:** `static` passes; `secrets` 11 findings, all accepted, before each push.
- **A local database** under P06.DB's D4 (iteration, not evidence): PostgreSQL 16.16 from the local binaries, loopback, generated values, all removed afterwards. Whole: discovery 92 of 92 and composed 57 of 57 on `69da6462`, which has all of the code but for two docstrings and the case mended since; chat 94 of 94 on the code head; each with its row locks' check and its scans clean.
- **One of the new cases failed by chance, and was mended.** In the first whole run of the chat suite `an_end_while…` could not match one of its pairs: two members match through Recommended, which holds 20, and the case left 30 people visible. Measured in three runs, one of which failed so. Each turn now begins with the earlier pairs out of sight; three runs then had 2 people visible at most.

### The runs

**The run of record: [53213299220](https://github.com/amthorn78/glow-dating-app/actions/runs/53213299220),** a push of `07af124f`, 1 January 2027, first attempt: **success, sixteen of sixteen jobs, "Application checks passed".** Chat 94 of 94 (612 s; 89 before), discovery 92 of 92 (415 s; 91 before), ordering 56, 108 and 66, identity 55, profile 121 and composed 57, each as before; 1,182, 541 and 72 tests in Python, 1,540 and 2,413 in Node. The chat job took 12 min 36 s of its 30.

**The run before it: [53212152959](https://github.com/amthorn78/glow-dating-app/actions/runs/53212152959),** a push of `248ac471`, first attempt: sixteen of sixteen too, **but with the case that could fail by chance,** which passed there. None was re-run or dispatched.

### What the review must know

**Ways looked for of still getting a page that one should not:**

- **A revocation under way, not yet committed,** when the second look begins: waited for, then refused (the route's case).
- **Both looks passed and something in between:** a pause that began and ended between them gives the page, which is right at that moment. A chart's and a setting's version only rise, and no writer makes a restricted photo approved again. Photos put in another order and back again fit again.
- **A session that runs out by time alone** while the port is asked: refused (tried by hand).
- **A hold put on a photo after it was read:** the page still names the photo, as CU2 says. Tried by hand: `delivery_reference` then gives nothing for it.
- **What the 409 tells:** the rule decides first in the second look too, so only somebody whose conversation is open gets it. It is one body for all four things, either member's.
- **After the second look's commit:** what is committed then is not seen, as in the history read.
- **The lists still have the gap** (CU6).

**Found, and not built:** while the hold port is asked, `delivery_reference` holds the photo's owner's account row `FOR SHARE`, so a slow hold port would delay that person's own block, pause or deletion. Today it is a stand-in. It is older than AC3-A, and it concerns every page with photos. The P11 plan's entry on the compatibility port does not name it.

**Limits:** 17.11 in CI and 16.16 locally. A wait at either port was made by a stand-in. The reader's pause is the one change tried while the hold port itself waits. Nothing stopped the work.

## Manager verification of C1

App Manager 21, 2 January 2027, in `Glow App - No Stream`, on C1's code head `07af124fc3e29f1d629d1c5fe618c93560df18ca`. The manager branch took the session's branch by fast-forward (`49ec81f`), so each path is the session's, byte for byte. Between its code head and its last commit this record alone changes.

**C1 holds, and it keeps the form of DM-159 (CU1 to CU5).** It is 55 lines by step 6's count, under the limit of 60. So a delta review reads it, and by CU9 nothing goes back to the Dev Manager before that.

**Read whole:** the change in all its 20 files, with each earlier call of the two helpers that it changed (`own_matches_alone` and `watching_port`; PF02-R54), and the five new chat cases as they stand. The passage of `production-contracts.md` is the Dev Manager's, byte for byte. The session's eight decisions stand.

| What the manager ran, on a copy, in an environment that begins empty | Result |
|---|---|
| The API's offline tests on 3.14.11; `check`, `makemigrations --check`, Ruff and mypy | 1,182 pass; clean |
| The proof's offline tests, Ruff and mypy | 541 pass; clean |
| The contract: its tests in Python and in Node; `npm run generate` | 72 and 1,540 pass; nothing changes |
| `static`, `secrets`, and the trusted classifier from `main` | Pass; 11 findings, all accepted; `"full": true` |
| The manager's 14 changes from before C1, each made once while the bands were asked for and once while the photos were read | Both moments come out alike, as the first table of "C1" says, with two looks and the port asked once |
| Eight breaks of its own against the three test modules that read the page | Six are caught |

**The two that no offline test catches** hide nothing today:

- **A database that fails at the second look, told as a refusal.** The page would then say `not_found` of a conversation that stands. The code is right: it answers as at the first look, `provider_unavailable`, or `state_conflict` for a deadlock. The tests try such a failure at the first look alone. Carried, since it is in no correction class (D-07). The delta review is asked whether that is right.
- **The caller's probe not handed to the second look.** No case needs it (the session's first decision).

**The run of record, job by job** (53213299220, event `push`, first attempt): sixteen of sixteen, "Application checks passed". From the logs: 1,182, 541 and 72 tests in Python; 1,540 and 2,413 in Node; chat 94 of 94, discovery 92 of 92, composed 57 of 57, ordering 56, 108 and 66, identity 55, profile 121; 11 secret findings. The run on the record (53214903090) is documentation alone. **Pull request 83's run** on `bb77c78`, before C1: [53205412210](https://github.com/amthorn78/glow-dating-app/actions/runs/53205412210) (event `pull_request`, first attempt), sixteen of sixteen.

**The session's open question** has its home: that the hold port is asked while the photo's owner's account row is held stands in the [P11 plan](../p11-deferred-acceptance.md), "The ports' calls", with what the integration decides there.

**Codex** reviewed `bb77c78` on 1 January 2027, 21:56:33 UTC, with one finding (P1, `person.py`): that nothing looks again after the calls outside. It is the review's finding 1, and C1 mends it.

**Put right by the manager beside the merge:** the carried entry on two cases of the corpus named them by their numbers, which C1's six new cases moved. It names them by their names now (AM21-40).

**Not checked by the manager, and the session's own word:** its 39 breaks; the runs on a local database; and the three runs that measured the case which could fail by chance.

## Delta review of C1

By a new session, which Nathan started on 2 January 2027 and whose report he relayed the same day. It read the code head `07af124fc3e29f1d629d1c5fe618c93560df18ca` at `3d5b6b5`, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-02-ac3-a-c1-review-prompt.md), revision 1, and attacked servers of its own on one throwaway database, with made-up members. Its model refused nothing.

**Verdict: changes requested, for one line in a test file.** In its words C1 itself holds, and nothing in the server's code needs mending. Its one finding to mend is a case of the composed suite that fails by chance since AC3-A. It is in none of D-07's classes. By OD-21 it is mended in the item that causes it, so a last small correction, **C2,** comes before the merge: tests alone.

### What it confirmed

- **The form** (its point 1): the second look is the whole first one, with the same locks in the same order, in its own transaction, and nothing outside is waited for after it.
- **Nobody gets a page who should not,** in any way that it tried: 14 ends in each of the two moments; four ends, each beside a changed chart, photo or setting; eight writers still under way, each committing and each rolling back; a pause or a switch that is taken back.
- **The answers tell nothing more:** 47 refusals of both looks were one form, and all 12 `state_conflict` answers another. An end beside something changed is 404 and never 409, so the 409 reaches only somebody whose conversation is open.
- **Many pages at once:** 566 on four servers against 462 changes in 45 seconds. Each given card was one state from after the port's answer. No deadlock, and no answer of 500 or more.
- **What fails:** a connection lost at three points, a port that raises, a lock past its limit, a deadlock, and a session that runs out. Each answer is the right one, and each line in the log is a code.
- **The re-runs pass:** 1,182, 541 and 72 tests in Python and 1,540 in Node; the chat and discovery suites whole, twice, 94 and 92; the composed suite whole, with a mend of the finding below in its copy, 57 of 57; `static`.
- **The breaks:** 21 of the record's 39, all caught, CU5's four among them on the database; and 10 of its own, of which the same two passed that the manager names above.

### Findings, and where each goes

| Finding | What it is | The manager's check | Where it goes |
|---|---|---|---|
| **1,** should fix, tests | `lanes.all_delivery_types_and_a_later_commit` of the composed suite fails by chance, in about one run of six (below) | The same, from the code, before the report came | **C2** |
| **2,** nit, tests | `ac3a.person.one_refusal_whatever_the_cause` comes to 17 of the 20 places in Recommended. A few causes more, and it would fail by chance too | Read: so | C2, whose guard makes such a case fail each time |
| **3,** nit, tests | No test has the database fail at the second look. Carrying it is right, in the review's answer to the manager's question | Tried: the test takes some 25 lines, and fails on that break alone | C2, since a commit is made anyway |
| **Beside them** | A photo whose read fails counts as one that may not be delivered: the card goes out with fewer photos, as a whole answer, and the log says nothing of it. It fails closed, and no stranger can use it. It is older than C1 | Read: so | The [P11 plan](../p11-deferred-acceptance.md), "SV5 B carryforward", the entry on a page's photo reads |
| **Beside them** | Several waits in one request can pass the request's own time limit, and the second look adds to them | Known (`glow_server/connections.py`) | The same entry |

### The run that failed, and why (OD-21)

- **[53222726203](https://github.com/amthorn78/glow-dating-app/actions/runs/53222726203)** (event `push`, on `3d5b6b5`, 2 January 2027, first attempt): **failure.** In "Database proof checks (composed)" 56 of 57 cases passed, and `lanes.all_delivery_types_and_a_later_commit` ended with "the like: answers 200". Every other suite and check passed.
- **[53222728451](https://github.com/amthorn78/glow-dating-app/actions/runs/53222728451)** (event `pull_request`, the same commit, first attempt): sixteen of sixteen, "Application checks passed".

**The cause.** Three suites make a match by likes out of the member's own first page of Recommended (`interaction_cases._act`). Since AC3-A that list holds the best 20 of whoever fits, and up to 100 before. The discovery and the chat suite put the members of earlier cases out of sight at the start of each case. The composed suite does not. Its earlier cases leave 21 people in sight, two of them from AC3-A's own, so each of this case's two members has 22 to choose from. Two are left out, by a fit that is made up for each pair. So each like misses its person with a chance of 2 in 22, and is refused as `stale_version`.

**How sure.** The manager read it from the code; the log does not say with which code the like was refused. The review measured it on a database: with 22 others in sight 11 of 70 pairs failed, with the same words, and with the earlier members hidden none of 25. It is the first failure in the eleven runs that hold AC3-A's case. Nothing of the app is wrong, and `main` does not have it.

**It should have been found sooner.** AC3-A's prompt did not ask which cases rest on the longer list (AM21-41). And C1's session had named this very cause for a case of its own, and the manager did not look for it in others (AM21-42).

**Codex** reviewed `3d5b6b5` on 2 January 2027, 00:28:48 UTC: "Didn't find any major issues".

**Not read or run by the review:** the long test files beyond what C1 changed there; the ordering, identity and profile suites and the app's, for which it took CI's results; PostgreSQL 17; and 18 of the record's 39 breaks.

## C2 (2 January 2027)

The correction of tests alone that C1's delta review asks for, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-02-ac3-a-c2-prompt.md), revision 1, at `693f09e90c2287dba5a6fe5d497af0d6a68553c9`. A new session did it, which reviewed neither AC3-A nor C1.

- **Branch:** `claude/hopeful-dijkstra-7xpgom`, the name this session was given. **Code head:** `94a8ab37feabb8239b054d9b98b4be1c4d5edffe`, four commits after the prompt's. The records commit changes this file alone.
- **Where:** `Glow App - No Stream`. Python 3.14.11, Node 24.19.0, npm 11.9.0. None of the names of the two checks was there. Present, values never read (OD-76): `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`. GitHub was read by `gh api`.
- **Changed:** six files, all owned paths, none outside tests and Markdown.

| Part | What holds it | The break, in a copy, and what it printed |
|---|---|---|
| **1.** `composed_cases.run_case` puts everybody out of sight before the case | `test_composed_offline.py`, `test_every_case_begins_alone`: the order of the three steps, for a case that passes, one that fails and one that errs | The call taken out. That test: "['limits cleared', 'case']". The composed suite, four times of four: `lanes.all_delivery_types_and_a_later_commit` "FAILED: the like: the member's first page is full, 20 cards of 20: more people are in sight than the case means, so the one it means may be left out"; 56 of 57 in the whole run, 37 of 38 in the three that stopped after that case |
| **2.** `interaction_cases._act` ends the case at a full page that it took itself | `test_discovery_offline.py`, `FullPageTests`, two tests: one card fewer than the setting goes on, as many do not, at 5, 20 and 50; a given page is not touched | The guard taken out: "['page', 'like'] != ['page']", at each of the three sizes |
| **3.** A database that fails at the second look | `test_matched_person_offline.py`, one test: the five failures in both moments | `_failed(outcome)` as `"refused"` at the second look: ten failures of that test and of no other, "['not_found', False] != ['provider_unavailable', True]" among them |
| **4.** The words | The proof's README, AC3-A's passages and the composed suite's | Words |

**How many were in sight** at a page that `_act` takes, counted in copies of the composed suite: at `lanes.all_delivery_types_and_a_later_commit`, its fullest like, **22 before** (20 on the page, 2 left out) **and 1 after.** The fullest after is `journey.two_members_to_a_match`, with 3. Before, the next fullest was AC3-A's own journey, with 18.

### What this session decided by itself

1. **The call stands in `run_case`,** where the prompt has it. No case failed for it, so `_pair` is unchanged.
2. **It stands before the `try`,** as in the other two suites: an error there ends the suite, as one in the clearing of the limits just above does.
3. **Part 1's offline test runs `run_case` with stand-ins,** and does not search its source as the chat suite's does.
4. **The guard is `if page is None`,** where the line read `page or ctx.page(actor)`. No case gives an empty page.
5. **The concurrency run keeps its own `hide_everyone`.** It is no longer needed there, and does no harm.
6. **Part 4 was committed before Part 3,** so that the run of record is on a commit of code.

### The checks, on the code head

- **The trusted classifier** from `main`: `"full": true`.
- **The proof:** 544 offline tests (541); Ruff and mypy clean. **The API:** 1,183 tests (1,182); Ruff and mypy clean. **The scans:** `static` passes; `secrets` 11 findings, all accepted, before each push.
- **Throwaway databases** under P06.DB's D4 (iteration, not evidence): PostgreSQL 17.11 from the pinned image, loopback, generated values, all removed afterwards. Whole: composed 57 of 57, chat 94 of 94, discovery 92 of 92. No count of cases changed, and no earlier test or case.

**The run of record: [53245968952](https://github.com/amthorn78/glow-dating-app/actions/runs/53245968952),** a push of `94a8ab37`, 2 January 2027, first attempt: **success, sixteen of sixteen jobs, "Application checks passed".** Composed 57 of 57, chat 94 of 94, discovery 92 of 92, ordering 56, 108 and 66, identity 55, profile 121, each as before; 1,183, 544 and 72 tests in Python. None was re-run or dispatched.

**Found, and not built:** a page that `_act` takes holds 50 cards at most, so with `discovery.recommended` above 50 the guard could not see a full list. No case calls `_act` under such a setting. A few cases take their page by themselves and like out of it, such as the second like of `timeouts.the_matches_held_against_a_like_that_matches_answers_retryable`. They are not held to the guard, as the prompt has it.

**Limits:** the chance itself was not measured again. That no like can miss its person follows from a page that is not full, and was seen in one whole run of each suite. Nothing stopped the work.

## Manager verification of C2

App Manager 21, 2 January 2027, in `Glow App - No Stream`, on C2's code head `94a8ab37feabb8239b054d9b98b4be1c4d5edffe`. The manager branch took the session's branch by fast-forward (`ffe334f`), so each path is the session's, byte for byte. Between its code head and its last commit this record alone changes.

**C2 holds, and no line outside tests and Markdown changes.** The trusted classifier calls it full scope, since tests are code, so a delta review reads it before the merge.

**Read whole:** the change in all its files, and the session's report, which Nathan relayed on 2 January 2027. It says what the record says, with no stop and no open question. The session's six decisions stand.

| What the manager ran, on a copy, in an environment that begins empty | Result |
|---|---|
| The API's offline tests on 3.14.11; Ruff and mypy | 1,183 pass; clean |
| The proof's offline tests, Ruff and mypy | 544 pass; clean |
| `static`, `secrets`, and the trusted classifier from `main` | Pass; 11 findings, all accepted; `"full": true` |
| The record's three breaks | Each fails in the test that the record names, and in no other of the modules that hold them |
| Nine of its own: the call after the case; a full page that goes on; 20 whatever the setting; the launch value in place of today's; the guard after the like is sent; a given page held to it too; and the failure at the second look not to be tried again, answered with the first look's page, or without its reason | Each is caught |

**No other case has the cause** (PF02-R54). The manager went through the three suites' 243 cases, each with every helper that it calls. 93 like or pass:
- **The guard holds each like for which `_act` takes the page.** The others are made from a page that the case took itself: in the composed suite by two cases and the concurrency run, in the chat suite by one, and in the discovery suite by many. Each of those cases begins alone now. But for the three below, none makes 15 people or more in a loop, or seeds them. The concurrency run has 14 members, so nobody has more than 13 in sight.
- **Three seed more.** In two of them whoever is liked is taken from the page itself (`ac3a.explore.keeps_its_order_through_ten_likes_and_passes`, and the case of the size's limits). In the third the match is made before they are there (`list.bounded_locks`).
- **No case likes through `_act` under a size above 50,** as the session says.

**What C2 found and did not build** stands in the [carried items](../../planning/carried-to-later-items.md), "From AC3-A's exact-head review".

**The run of record, job by job** (53245968952, event `push`, first attempt): sixteen of sixteen, "Application checks passed". From the logs: 1,183, 544 and 72 tests in Python; 1,540 and 2,413 in Node; chat 94 of 94, discovery 92 of 92, composed 57 of 57, ordering 56, 108 and 66, identity 55, profile 121; 11 secret findings. The run on the record (53247083224) is documentation alone. **Pull request 83's run** on `693f09e`, before C2: [53228230520](https://github.com/amthorn78/glow-dating-app/actions/runs/53228230520) (event `pull_request`, first attempt), sixteen of sixteen. The case that fails by chance passed in it, which settles nothing (OD-21).

**Codex** reviewed `693f09e` on 2 January 2027, 01:17:29 UTC: "Didn't find any major issues".

**Not checked by the manager, and the session's own word:** how many were in sight, before and after; the four runs of the composed suite with the call taken out; and its whole runs on a local database.

## Delta review of C2

By a new session that built nothing of AC3-A, C1 or C2, which Nathan started on 2 January 2027 and whose report he relayed the same day. It read the code head `94a8ab37feabb8239b054d9b98b4be1c4d5edffe` at `50aa3309c6c734cd63c1a3bcc519b49d9a0ef861`, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/0c79fa82a6eda4e76326d67ef8b8bfd8cbfeca7f/docs/ephemeral/2027-01-02-ac3-a-c2-review-prompt.md), revision 1. Its model refused nothing.

**Verdict: approve with nits. Nothing has to be mended before the merge.** C2 removes the failure by chance. Its two nits are in no correction class, and it had nothing for the manager in private.

### What it confirmed

- **Chance** (its point 1). It logged every like and pass in the three suites, with a size of 20 in force each time. A page that `_act` takes held 3 cards at most in the composed suite, 17 in the chat suite (`ac3a.person.one_refusal_whatever_the_cause`) and 9 in the discovery suite. Where a case takes its page itself, 13 people at most are in sight, in the concurrency run too. Where more are, the case takes its person from that page, as `ac3a.explore.keeps_its_order_through_ten_likes_and_passes` does with 45. It found no other test that can fail by chance because of the 20.
- **The measurement once more,** the pair of `lanes.all_delivery_types_and_a_later_commit`, where that case stands in the suite:

  | | Pairs | Failed | In sight |
  |---|---|---|---|
  | With C2 | 40 | 0 | 1, at each of the 80 likes |
  | Without C2, the control | 60 | 8 | 22: 20 on the page, 2 left out |

  Each of the 8 was 409 `stale_version`, with the person not on the page. So the code that the log of run 53222726203 does not give is known now.
- **What the composed suite shows** (point 2): no less than before. It compared 55 cases before and after, by events, notices, matches, messages and profiles. 48 are the same in every count, and six differ in times or process numbers alone. In one the worker sends one push fewer: `retention.settled_events_go_and_history_reads_the_same` leaves a notice for a member who is paused now, so it settles without a push. No case reads it.
- **The guard** (point 3) is right at its edge, on real pages at 5, 20, 21 and 50, for a like and for a pass. It can end a case that is right in one situation alone: as many people in sight as the list holds, where nobody is left out. No case is there.
- **The failing database** (point 4): each of the five failures is tried in both moments and held to the first look's answer. The test rests on a stand-in for the transaction, and not on a connection that is really lost.
- **Nothing weaker** (point 5): no earlier assertion is changed or gone, and the three counts of cases are the same.
- **The claims** (point 6): all that it checked hold but the two phrases of finding 2, the manager's count of 93 among them.
- **The re-runs pass:** 1,183 and 544 offline tests, Ruff and mypy, `static`; on PostgreSQL 16.16 the composed suite whole, twice, 57 of 57, chat 94 of 94, discovery 92 of 92. The wait of M11 did not occur. The record's three breaks fail as the record says, and of its own 14 eleven are caught offline. The other three are finding 1, a `hide_everyone` that does nothing (the same as the record's first break, on a database), and the one beside the findings.

### Findings, and where each goes

| Finding | What it is | The manager's check | Where it goes |
|---|---|---|---|
| **1,** nit, tests | `FullPageTests` tries a like alone. With a guard that holds likes and lets a pass go on, all 544 offline tests pass. The code is right for a pass | Tried: so. With one that holds passes alone that test fails | The [carried items](../../planning/carried-to-later-items.md), "The proof's likes" |
| **2,** nit, words | The proof's README: a like can miss "with 20 or more people in sight", and "the chat suite's likes" go through the guard. It begins at 21, and one chat case takes its page itself (`ar12.like_while_a_block_waits_and_a_match_after_unblock`) | Read: so. The manager's own verification had counted that case, and let the sentence pass (AM21-44) | Put right with this section |
| **Beside them** | A guard that counts 50 at most passes every offline test too. It would be a mend of one line for a size above 50 | Tried: so | The same entry |

### The runs on the head that it read, and Codex

- **Pull request 83's run** on `50aa330`: [53280638379](https://github.com/amthorn78/glow-dating-app/actions/runs/53280638379) (event `pull_request`, first attempt): sixteen of sixteen, "Application checks passed". From the logs, read by the manager: 1,183, 544 and 72 tests in Python; 1,540 and 2,413 in Node; composed 57 of 57, chat 94 of 94, discovery 92 of 92, ordering 56, 108 and 66, identity 55, profile 121; 11 secret findings.
- **The push run** on the same commit: [53280632548](https://github.com/amthorn78/glow-dating-app/actions/runs/53280632548) (event `push`, first attempt): sixteen of sixteen, "Application checks passed".
- **Codex** reviewed `50aa330` on 2 January 2027, 09:54:14 UTC: "Didn't find any major issues".

**Not read or run by the review:** PostgreSQL 17, and the contract's, the app's, the ordering, identity and profile suites, for which it took CI's results; the two concurrency cases in its comparison; and each line of the long case files. **Not tried again by the manager:** its measurement, its logs of who was in sight, its comparison, and its runs on a database.

## The merge of PR83: AC3-A is done (2 January 2027)

- **PR83** merged into `main` at `0c79fa8` on 2 January 2027, 11:01:38 UTC, with the expected head `df08ca4` pinned. `main`'s tree equals that head's, whose non-Markdown paths equal the code head `94a8ab3`.
- **Its terms held** (DM-159, CU9; the manager workflow, step 7):
  - **the reviews:** the full one of AC3-A, which approves with nits, and the delta ones of C1 and of C2. The last one approves with nits. Each by somebody who built none of what it read;
  - **PR run** 53286290715 on `df08ca4`, first attempt: sixteen of sixteen jobs, "Application checks passed" (10:55:28 UTC);
  - **Codex** read `df08ca4` once the draft was marked ready: its code review is complete, with no findings (its thumbs-up at 11:00:44 UTC);
  - **the Dev Manager's read before the merge** was at `17c4ec4` (DM-159), and its words are in. None of CU9's three cases came up. PF02's places of AM21-33 to AM21-44, repeats, are on the next consultation's list;
  - **the list of accepted findings:** 70 entries. Three are AC3-A's, one new and two in the place of older ones; its session read them, and so did its review.
- **`main`'s push run** 53288134301 on `0c79fa8`, first attempt: success, sixteen of sixteen jobs (11:11:50 UTC).
- **The branch cleanup** (run 53288134238) deleted exactly the three merged session branches: `claude/gracious-edison-6lavyk` (`23f7ff5`), `claude/zen-mccarthy-ll67cj` (`49ec81f`) and `claude/hopeful-dijkstra-7xpgom` (`ffe334f`). It kept `main`, the manager branch, `claude/dev-manager` and the two frozen ones by its list, and two others as unmerged.
- **Pruned,** their links pinned at `0c79fa8`: the prompts of AC3-A, C1 and C2, those of their three reviews, and the consultation DM-159. DM-157, DM-158 and the brand's fourth request stay until what they name has taken them up.
- **What AC3-A leaves** stands in the [carried items](../../planning/carried-to-later-items.md), "From AC3-A's exact-head review" and "For AC3-B's prompt", and in the [P11 plan](../p11-deferred-acceptance.md): what the lists of people take before HDE's adapter is wired, a page's photo reads, and the calls of the ports.
- **Next:** AC3-B, the app's client.
