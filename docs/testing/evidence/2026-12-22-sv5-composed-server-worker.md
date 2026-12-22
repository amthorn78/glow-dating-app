# SV5: the composed server and the worker, proven on disposable PostgreSQL

- **Brief:** [SV5](../../planning/sv5-composed-server-worker.md), revision 2, with [DM-107](../../continuity/dev-manager/reviews/2026-12-22-dm-107-sv5-brief.md)'s AT1 to AT14 applied.
- **This record** is written by the sessions. Each has its own section.

## A1

- **Session:** SV5 A1's implementation session, started by Nathan from [A1's prompt](https://github.com/amthorn78/glow-dating-app/blob/a3186334ab8ab369a076d82051b2904437d6aead/docs/ephemeral/2026-12-22-sv5-a1-sample-adapter-guard-prompt.md): revision 1 from `9cd79c848675c478f32660e005ed1f29ca76fcee`, then revision 2 from `a3186334ab8ab369a076d82051b2904437d6aead`, both of the manager branch `claude/practical-maxwell-nw906f`.
- **Branch:** `claude/stoic-hopper-vj1mqd`, which the push filter's `claude/**` covers.
- **Code head:** `a376f0642b1e74d2324ee82a2de9935f2b97e45e`. **Records head:** the commit that adds this record, pushed after the code head's run had finished.
- **What A1 built:** D4 (every sample adapter refuses outside development and test) and D8 (SV1's three open identity cases, and `mail_forbidden_found`).
- **What A1 did not touch:** a route, a migration, a dependency, a provider, HDE, a stored credential or `glow_api/`.

### The stop, and its answer

- **The stop** (rule: "the work needs a path outside the list"), before any change. Revision 1 said that every sample in `glow_domain` already calls `require_fixture_environment`. Four do not: `FixtureCompatibilityProvider` (`compatibility.py`), `FixtureChartMappingRepository` (`fixture_coherence.py`), `FixtureEligibilityRepository` (`eligibility_facts.py`) and `FixturePairEvaluationService` (`pair_evaluation.py`). Each has a check of its own that reads only its argument.
- **What showed it:** a rough guard in a scratch clone, in every file the list allowed, run with `GLOW_ENV` missing and `production`. The chat provider, the token store, the push transport and the scripted provider refused; those four were still made when given `"test"`.
- **The answer** (App Manager 15, relayed by Nathan, 22 December 2026): the four files are A1's, for the guard's import and call only. Revision 2 of the prompt records it, adds the tests that clear their environment, and names the helpers the completeness check may leave out. The session went on from revision 2's commit.

### The environment check and the start gate

- **The environment** (names only): the cloud environment `Glow App - No Stream` (`get_environment`).
  - No `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY`; no `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name.
  - Present, by name: `AWS_ACCESS_KEY_ID`, `AWS_CA_BUNDLE`, `AWS_SECRET_ACCESS_KEY` (OD-76), `GH_TOKEN` and `GITHUB_TOKEN`. None was printed or passed to a repository command. The runs' status, jobs and logs were read with `gh api`, which takes the session's GitHub access from the environment itself.
  - **The toolchain:** Python 3.12.14; Node v24.19.0 and npm 11.9.0, from `$HOME/.local/bin`; Docker 29.10.1, its daemon not running.
  - Every repository command ran under `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8` with only its own variables; the installs added the proxy and CA variables by reference.
- **The start gate** passed at revision 1's commit, and again at revision 2's: `HEAD` was the prompt's commit; "on the live branch"; "PR64's merge present"; "main's code"; no owned path or brief changed since; no `sv5` record on the live branch.
- The clone was shallow and was made full (`git fetch --unshallow`), as the classifier needs. So the two history tests that CI's shallow clone skips also ran here.

### What was built

1. **The guard:** `services/api/glow_domain/sample_environment.py`, `sample_environment()`. It reads `GLOW_ENV` from `os.environ` at each call, takes no argument, reads no Django setting, and imports nothing but `os`. It returns the value when it is exactly `development` or `test`; anything else raises `SampleRefused` (a `ValueError`) with one fixed message. `require_fixture_environment(environment)` keeps its argument, its check and its `ValueError`, then calls the guard.
2. **Every sample calls it when it is made:** `FixtureEmailBackend`; `FixtureStorage`, `FixtureProcessing`, `NoDetector`, `FixtureCheck` and `NoHold`; `FixtureIdentityCheck`; the four above, after their own check; and, through `require_fixture_environment`, the rest of `glow_domain`'s.
3. **No default to a sample:**
   - **The media ports** come from `GLOW_PROFILES_MEDIA_PORTS`, a dotted path to a factory (`glow_profiles.media.media_ports`), read at each operation as `glow_notifications/providers.py` reads its two. With none named, each of the eight operations that need a port returns `Result("refused", "provider_unavailable", "no_media_ports")` before it reads or writes anything. `glow_profiles.media` no longer imports `media_fixtures`.
   - **`media_fixtures`** makes nothing at import: its store is made on first use, once per process, under a lock. `default_ports` and `default_storage` keep their names; `default_ports` is now the factory the proof's settings name.
   - **The discovery slice:** `policy.require_fixture_environment` and `compatibility_port` take the environment from the guard. `GLOW_DISCOVERY_ENVIRONMENT` is gone from the code and from both proof settings modules. The boot still refuses with `ImproperlyConfigured("fixture_compatibility_refused")`.
   - **The identity fragment:** `conf.settings()` calls the guard unless its caller passes both its own `email_backend` and its own `caches`, and it always sets both. The settings constant, now `_SETTINGS`, no longer holds either sample.
   - **The proof's settings:** the profile, discovery and chat settings name the sample ports themselves.
4. **`GLOW_ENV=test`:**
   - **the workflow:** 21 multi-line `env -i` commands, each on a line of its own (five in the ordering job, four in each other suite's); the offline tests' command in the five database jobs and in "Stream proof checks"; and `python checks/run_plan.py`. Nothing else in the workflow changed. The four secret checks (`identity_scan`, `profile_scan`, `discovery_scan`, `chat_scan`) make no sample and have none;
   - **the API's child processes:** the helpers in `test_discovery_offline.py`, `test_profiles_offline.py` and `test_identity_offline.py`, and the child in `test_profile_age.py`;
   - **documents:** the two proofs' READMEs, the live `conformance` line included; a sentence in the local-development guide, whose own commands already had what they need; and `services/api/README.md`, a new section, "Sample adapters".
5. **D4's tests:** `services/api/tests/test_sample_adapters.py`, with the list in `tests/sample_adapters.py`; and `proofs/postgres-ordering/tests/test_sample_environment_offline.py` (each suite's settings refuse any other environment; the workflow's commands that need the name have it inside their own `env -i`, and no other has it).
6. **D8:** below.

The image copies `glow_domain`. In it, only the seven files the prompt names changed: the new module and `provider_fixtures.py`, `identity_verification.py`, `compatibility.py`, `fixture_coherence.py`, `eligibility_facts.py` and `pair_evaluation.py`. `glow_api`, the `Dockerfile` and every lock are unchanged.

### The list of samples, and what the completeness check cannot see

- **The list** (`SAMPLES`, 25): `FixtureEmailBackend`; `FixtureIdentityCheck`; `FixtureStorage`, `FixtureProcessing`, `NoDetector`, `FixtureCheck`, `NoHold`; `FixtureChatProvider`; `FixtureTokenStore`, `FixturePushTransport`, `FixtureNotificationWorld`, `NotificationService`; `FixtureCompatibilityProvider`; `FixtureChartResolver`, `ScriptedCompatibilityProvider`, `FixtureEngineLifecycle`, `FixtureMappingUnitOfWork`, `FixtureCompatibilityBatchService`; `FixtureChartMappingRepository`; `FixtureEligibilityRepository`; `FixturePairEvaluationService`; `FixtureDiscoverySource`, `FixtureDiscoveryService`; `FixtureInteractionRepository`, `FixtureInteractionService`. With them, the identity fragment's two defaults, each asked for alone and both together (`FRAGMENT`, 3).
- **How each is shown:** one child process per environment (`GLOW_ENV` missing, empty, `staging`, `production`, `Test`; then `development` and `test`), under Django settings that claim `GLOW_ENV="test"`, `ENVIRONMENT="test"` and `GLOW_DISCOVERY_ENVIRONMENT="test"`. Each sample is given `"test"` as its own argument and placeholders for the rest, so that only its own call can refuse.
- **How the check recognises a sample,** from the source of the five slices, `glow_domain` and `glow_persistence`: a class whose name or module says so; one with every method of one of the domain's ports (`Protocol` classes), whatever it is called; one that subclasses one of Django's mail, cache or storage seams, or another sample; or one that calls the guard.
- **The exceptions it names, each with its reason:** 27 records, values and errors; the five helpers revision 2 names; and 12 classes the signs above also catch that are no stand-in: nine that read or write Glow's own database, `StreamChatProvider`, `TrustedEligibilityService` and `DiscoveryConfig`. `FixtureClock` (`notification_fixtures.py`) is named as a value.
- **What it cannot see** (its docstring says so): a stand-in that is no class (a function, a closure, a `Mock`, a class built by `type`); one whose name says nothing and that has only some of a port's methods, takes them from a base outside these packages or answers through `__getattr__`; one that stands in for something with no port here; Django's own in-process backends named by a setting's string, for which another test reads the strings in these packages; and anything outside them, such as the proofs' own test doubles.

### The sweep, and each earlier test changed

**The sweep** (before any change; `git grep` over `services`, `proofs`, `packages`, `scripts` and the workflow) for `GLOW_DISCOVERY_ENVIRONMENT`, `ENVIRONMENT_SETTING`, `FIXTURE_ENVIRONMENTS`, `media_fixtures`, `default_ports`, `default_storage`, `_STORAGE`, each guarded class, `require_fixture_environment`, every `{"development", "test"}` check, `conf.settings`, and every child process or environment a test or a script builds. It found the prompt's list and:

- the four private checks (the stop);
- `test_profile_age.py`, and the four proof tests that clear the environment (revision 2 lists them);
- `test_interactions_offline.py` needs no `GLOW_ENV`: its child processes go through `test_discovery_offline.py`'s helper, and its one environment of its own runs `git`;
- `proofs/stream-chat/checks/fix_reversals.py` (not A1's), below, "Limits and deviations".

| Earlier test | Change | Why |
|---|---|---|
| API `test_discovery_offline.py` | The helper gains `GLOW_ENV=test`. `test_a_fixture_provider_is_refused_outside_development_and_test` changes the process's `GLOW_ENV`, with the removed setting still saying `test`; its assertions stay | The refusal comes from the process |
| API `test_profiles_offline.py`, `test_identity_offline.py`, `test_profile_age.py` | The child process gains `GLOW_ENV=test`; every assertion stays | The identity fragment's defaults |
| API `test_profile_recompute.py` | `media.py`'s pinned line, 132 to 157; and nit 4, below | The lines moved |
| API `test_interactions_offline.py` | Wording and one test's name (AR-7); every assertion stays | Carried entry |
| Proof `test_chat_offline.py`, `test_discovery_offline.py` | `GOOD` gains `GLOW_ENV`; the removed setting's assertion becomes its absence, with the media ports' setting pinned | The table |
| Proof `test_profile_offline.py` | `GOOD` gains `GLOW_ENV` | The table |
| Proof `test_identity_offline.py` | `GOOD` gains `GLOW_ENV`; the plan's count (52) and D8's three cases pinned; the exactness test; `job_secret_files` and `writers`, below | The table; D8; carried entry |
| Proof `discovery_cases.py`, `card.fields_area_and_photos` | It replaces `media.media_ports`, not the import that went | The table |
| Proof `profile_support.py`, `test_ports` | Its docstring only: it already takes the sample factory by name | The table |

`test_profile_media.py`, `test_discovery_sealed_runtime.py` and `test_chat_routes_offline.py` pass unchanged.

### D8: what each case found

No case found a defect. The identity suite has 52 cases: SV1's 49 and these three.

- **`reset.code_limits`:** three wrong codes, whichever of the two requests carries each, get 400; then the right code gets 409, and so does the right code with a new password. The old password still works, and a new request's code works after two wrong ones. A code confirmed 175 seconds after the request is accepted; at 185 seconds it gets 409, and so does a new password sent with it. **Also true today:** confirming the code starts allauth's 180 seconds again for the new password (`confirm_code`), so a code confirmed at its last moment can still set a password up to 360 seconds after the request. The case shows 175 and 185 seconds after a confirmation at 175.
- **`signin.suspended_member`** (suspended at both layers): with a wrong password, 400 `email_password_mismatch`, the same status and body as for an address that has no account. With the right password, allauth answers 401 with `data.flows` `login`, `signup` and `password_reset_by_code`, none pending, and `meta` `{"is_authenticated": false}`: the answer of any signed-out caller, with no error code and no reason. Either way there is no token, no Django session, no `UserSession`, no `AccountSession` and no mail. The case compares no response times.
- **`enum.ten_second_window`:** allauth's limit resolves to one mail per address in 10 seconds. Straight after an address is mailed, and 6 seconds on, a sign-up that names it answers 429 where a free address gets 401 and a code; its owner is mailed nothing. At 11 seconds both answer 401 with the same shape. An email change by a reauthenticated member does the same: 429 against 200, then 200 and 200. It stays a recorded limit.
- **`mail_forbidden_found`:** its docstring says that it removes every code the run's cases issued, each exactly as issued, at every occurrence; `test_the_removal_is_exact_case_sensitive_and_of_every_occurrence` pins that.

### The carried entries

**Taken:**

- **DM-50's N-1 and N-2:** the two lines above.
- **DM-97, the Chromium install's first attempt:** the durations since SV4 A0 are 187, 22, 22, 203, 38, 38, 41 and 21 s (the SV4 record, with PR and push runs of 104, 23 and 23 s); 42 (45953977134), 23 (45974990880), 26 (50906459232), 25 (50930715287) and 40 s (50933911971), as the prompt gives them; and 30 s in this run of record. Each is under 480 s and none was stopped by its limit, so nothing changes, `sudo dpkg --configure -a` included.
- **From SV4:** the identity, profile and discovery settings' docstrings (each suite's database is the only one in its job's PostgreSQL, beside a decoy). `job_secret_files`' spelling (F7's D5), and `writers()`' (C1's N1, X3): both now read `"$dir/x"`, `"${dir}/x"`, `"$dir"/x` and `$dir/x`, with or without a space after the redirection, with a test. AR-7, with A1-C1's two stale words in the same file: `test_block_retires_at_one_statement_and_ends_an_active_match_as_unmatched`. The Stream proof README's two stale lines (AR-14's line 103, AR-15's line 248).
- **From SV2:** N2 in `identity_verification.py`; nit 3, `profile_support.py`'s docstring and the proof README's sentence; nit 4, `_clones` now sees a key cleared by tuple unpacking, `_state.adding`, and `force_insert` through `**`, with a test.

**Left carried:**

- **the file is unchanged by A1:** the three scans' and the suites' docstrings, `test_row_locks_offline.py`'s lines and `row_locks.py`'s RN1 and RN2; AR-4, AR-5 (with N3), AR-8 to AR-11; A2R-11 and A2R-13; A2-C1's F2 (`test_chat_routes_offline.py` needed no change) and F6; N2's half in `staff.py`; N3 and nit 2 (`profile_cases.py` needed no change), nit 1, N-b and N-f; the chat scan's label (DM-105); the other lines A1 of SV4 made stale, the test name in `proofs/stream-chat/tests/test_conformance.py` among them;
- **the file changed, but the entry is no small change:** X4, X5, X9, X14 and X15 ("substring pins, not semantics") ask for new pins on the credentials, role, decoy and `dbshell` steps of every suite's job, and N3 for the gate step around its script; and a secret file written outside the credentials step still escapes `job_secret_files` (its docstring now says so).

### The reversals

Each was applied alone in a scratch clone of the code commit, its tests failed as shown, and it was then restored (`git status` clean each time). Numbers 1 and 2 ran again on the final code head, after the refusal's class was simplified; the rest ran on the commit before that change, which touched nothing they read.

| # | Reversal | What failed |
|---|---|---|
| 1 | The guard accepts a missing name | 30 failures in three tests: `'made glow_identity.mail.FixtureEmailBackend' != 'SampleRefused: …'` |
| 2 | The guard reads a setting | 155 failures in four tests, `test_it_takes_no_argument_and_reads_only_the_process_environment` among them: `'test' != 'development'` |
| 3 | `NoHold` without the call | `test_each_refuses_outside_development_and_test`: `'made glow_profiles.media_fixtures.NoHold' != …`, for each of the five values |
| 4 | The environment argument alone decides (`require_fixture_environment`) | The same test, 65 failures: `'made …FixtureChatProvider' != …` |
| 5 | The compatibility provider's own call removed | The same test, 5: `'made glow_domain.compatibility.FixtureCompatibilityProvider' != …` |
| 6 to 8 | The chart mappings', the eligibility repository's and the pair evaluation's own call removed | The same test, 5, 10 (its subclass too) and 5 |
| 9, 10 | The mail backend's and the identity check's call removed | The same test, 5 each |
| 11 | `_ports` falls back to the samples | Three tests of `NoDefaultTests`: `ImproperlyConfigured: settings.DATABASES is improperly configured` (the operation went on to the database) |
| 12 | One operation goes on without its ports | `test_every_media_operation_refuses_where_no_port_is_named`: `'NoneType' object has no attribute 'storage'` |
| 13 | The store made at import | `test_importing_the_slices_makes_no_sample`: `1 != 0`; and `test_a_named_factory_…` |
| 14 | The fragment's guard removed | `test_each_refuses_…`, 15: `'made builtins.dict' != …` |
| 15 | The fragment's guard asks only when both defaults are taken | The same, 10 |
| 16 | `NoHold` left out of the list | `test_every_sample_adapter_is_in_the_list`: "Items in the first set but not the second" |
| 17 | A new class, `Nothing`, with the hold port's one method, in `glow_profiles/requirements.py` | The same |
| 18 | Discovery's boot does not ask the guard | `test_the_discovery_app_refuses_to_boot_whatever_the_settings_say`: `0 == 0` |
| 19 | Discovery's policy trusts the old setting | The same, and `test_a_fixture_provider_is_refused_outside_development_and_test` |
| 20 | The served runtime names the sample ports | `ServedRuntimeTests`: `… is not None` |
| 21 | `GLOW_ENV=test` taken from the chat job's suite command | `test_every_proof_command_that_makes_a_sample_has_the_name_and_no_other_does`: "Lists differ" |
| 22 | The run plan's name moved from the command to the step's `env` | The same |
| 23 | The profile settings name no media ports | `test_each_suite_that_serves_photos_names_the_sample_ports_itself`: `None != …` |
| 24 to 27 | `mail_forbidden_found` removes only the first occurrence; ignores case; also removes the code without its dash; removes only the first code issued | The exactness test, each |
| 28 | The secret-file helper reads one spelling again | `test_each_spelling_of_the_directory_is_seen`, 4 |
| 29 | `_clones` misses a row marked as new | `test_the_clone_guard_sees_the_three_spellings_it_missed` |

**D8's cases,** each run alone on a throwaway database (below), with a passing control first:

| Case | Reversal | What failed |
|---|---|---|
| `reset.code_limits` | Four wrong codes allowed | "then the right code is refused (409)" |
| | The code lives 900 seconds | "185 s on, the code: 409" |
| `signin.suspended_member` | A wrong password on a suspended account answers `account_inactive` | "with allauth's one code for it" |
| | The right password answers `account_inactive` | "no error in the answer" |
| `enum.ten_second_window` | The limit is 30 seconds | "one mail per 10 s, by address"; with that check aside, "11 s on, the taken address is answered as before the window" |
| | No effective limit | "0 s on, a taken address: 429" |

### The checks

| Check | Result |
|---|---|
| The trusted classifier, `change_scope.py` from `e727da9`, outside the checkout, `python3 -I`, `--merge-base` | `"full": true` |
| `git diff --name-only a318633… <code head>` | 40 paths, all owned |
| API: `manage.py check`; `makemigrations --check --dry-run`; `static_check` | No issues; "No changes detected"; "Static definitions agree: 44 app models" |
| API: `manage.py test tests` | Before: 760 tests, no skip. After: 777, no skip (the clone is full; CI skips two). Run in four parts, each module once |
| API: `ruff check .`, `ruff format --check .`, `mypy` | Clean; 198 files; 115 source files |
| Contracts' Python tests, with no `GLOW_ENV` | 55 tests, OK |
| Proof offline tests | Before: 431. After: 436, OK |
| Proof: Ruff, mypy | Clean; 79 files |
| Stream proof, after `npm ci --ignore-scripts`: offline tests; `run_plan.py`; Ruff; mypy; `node --check` | 648 tests, OK; "run plan: fits"; clean; 57 source files; clean. Without `GLOW_ENV`, `run_plan.py` exits 1 with `SampleRefused` |

**Local database runs** (P06.DB's D4: iteration, not evidence). The session started `dockerd` itself and stopped it afterwards. Each run had its own throwaway PostgreSQL from the pinned image, `postgres@sha256:d74eeac9…ec46f`, on loopback, with a generated password, marker and keys; each container and its files were removed. On A1's code all five suites passed: ordering 56, 108 and 66; identity 52; profile 77; discovery 70; chat 65; every scan clean. The identity suite's first run, before D8's cases, was 49 of 49.

### The run of record

Foundation run [50958242542](https://github.com/amthorn78/glow-dating-app/actions/runs/50958242542): event `push`, head `a376f0642b1e74d2324ee82a2de9935f2b97e45e`, attempt 1, 22 December 2026, 02:54:32 to 03:03:31 UTC. It is the only run of A1's code: nothing was pushed before it. All twelve jobs succeeded, and the gate's log ends "Application checks passed".

| Job | Result | Duration | What it shows |
|---|---|---|---|
| Change scope | success | 10 s | |
| API checks | success | 95 s | `Ran 777 tests`, `OK (skipped=2)`: the two history tests, in CI's shallow clone; the contracts' `Ran 55 tests` |
| Mobile checks | success | 416 s | Chromium's first install 30 s (02:56:24 to 02:56:54), the pause and the retry skipped; the rendered checks 285 s |
| API mobile smoke | success | 92 s | |
| API artifact checks | success | 20 s | |
| Stream proof checks | success | 70 s | `Ran 648 tests`; "run plan: fits" |
| Database proof checks (ordering) | success | 519 s | `[reference] cases: 56/56`, `[adapter] cases: 108/108`, `[read] cases: 66/66`; the three verdicts PASS |
| Database proof checks (identity) | success | 107 s | `[identity] cases: 52/52 passed`; the secret scan clean; `IDENTITY VERDICT: PASS` |
| Database proof checks (profile) | success | 123 s | `[profile] cases: 77/77 passed`; both scans clean; `PROFILE VERDICT: PASS` |
| Database proof checks (discovery) | success | 309 s | `[discovery] cases: 70/70 passed`; both scans clean; `DISCOVERY VERDICT: PASS` |
| Database proof checks (chat) | success | 221 s | `[chat] cases: 65/65 passed`; both scans clean; `CHAT VERDICT: PASS` |
| Foundation gate | success | 2 s | "Application checks passed" |

- **The case counts** against `main`'s run 50933911971 (`e727da9`): ordering 56, 108 and 66, profile 77, discovery 70 and chat 65, unchanged; identity 49 to 52, D8's three.
- **In each database job:** `Ran 436 tests`; `dbshell exit status: 1`, refused; `ROW LOCKS (D14): PASS`; and, in the four suites' jobs, the decoy's marker refused (`exit status 1`).
- **The time limits:** each database job has 30 minutes. The longest, ordering, took 519 s (359 s in 50933911971; its code is unchanged but for the environment name). Mobile has 25 minutes and took 416 s.

### Limits and deviations

- **What the guard does not stop:** a caller that names Django's local-memory cache itself (`settings(caches=…)`) gets it in any environment, since that class is Django's; and code that writes `os.environ["GLOW_ENV"]` inside the process. A test shows that no module of the API or the proof writes any name but `DJANGO_SETTINGS_MODULE`. A2's loader chooses both adapters from its table.
- **An error, not a refusal, where a sample is named outside development and test:** a settings module there that names the sample ports gets `SampleRefused` from each photo operation, not `provider_unavailable`. It fails closed.
- **The completeness check's third group of exceptions** (classes that are no stand-in) goes beyond the two kinds the prompt names. They are caught because the check goes by a port's methods, not only by names.
- **`checks/fix_reversals.py` is broken on `main`, and stays so.** Five of the Stream proof's reversals, those whose tests build the run plan, are "not demonstrated" at `e727da9`'s code: the script copies only `proofs/stream-chat`, so `services/api` is missing there (`No module named 'glow_domain'`), since P06.2 Stage B2. The same five give the same results on A1's code. The script is not in CI and not A1's. Whoever mends its copy must also add `GLOW_ENV=test` to the environment it builds (its line 37).
- **Not A1's to change:** `docs/operations/configuration.md` does not name `GLOW_PROFILES_MEDIA_PORTS`, a Django setting; A2 completes that guide (D15).
- **`test_ports`** needed no code change: it already took the sample factory by name.

### Manager verification of A1 (22 December 2026)

App Manager 15 read the whole diff `a318633` to `a376f06` and this record, and checked the claims below itself.

- **The branch:** two commits on `a318633`, code `a376f06` and records `cb1f6da`; the second adds this record only. Forty paths, all owned. The trusted classifier prints `"full": true`.
- **The run of record,** 50958242542, read from GitHub: event `push`, head `a376f06`, attempt 1, twelve of twelve jobs. From the jobs' logs: 777 API tests (2 skipped), 436 proof tests in each database job, 648 Stream proof tests, "run plan: fits"; ordering 56, 108 and 66, identity 52, profile 77, discovery 70, chat 65; every verdict PASS, every scan clean; the gate's "Application checks passed".
- **The workflow diff,** read whole: 21 added lines `GLOW_ENV=test \`, and the same name added to seven one-line commands. Nothing else. Its job steps and results are the run's above.
- **Run again on a clean export of `a376f06`:** the API's 777 tests, the proof's 436, the contracts' 55, `makemigrations --check`, Ruff and mypy in both packages: all pass.
- **Five reversals of the manager's own choosing,** each caught: `FixtureProcessing` without its call; `_ports` falling back to the samples; the store made at import; `GLOW_ENV=test` taken from the chat job's last command; and a new class with an innocent name and the token store's two methods, in `glow_chat`.
- **Not run again:** the database suites (CI's run is the evidence), the Stream proof's tests, and D8's reversals.
- **For the review to weigh:** a password can be set up to 360 seconds after a reset is asked for, since a confirmed code starts allauth's 180 seconds again; and the completeness check's 12 further exceptions.
- **`checks/fix_reversals.py`,** broken on `main` since P06.2 Stage B2, is carried ("Carried to the next change to the Stream proof's reversal script").

### Exact-head review of A1 (22 December 2026)

- **The review:** an independent session, from the review prompt's revision 1 at `046d43a`, of code head `a376f06`. Start gate and classification passed; the checkout left clean. **Verdict: approve with nits.** It found no way to make or use a guarded sample outside development and test, short of code that skips a constructor, and nothing that falls back to a sample.
- **What it ran:** the API's 777 tests, the proof's 436 (and again without `GLOW_ENV`: 3 errors, each `SampleRefused`), both packages' lint and types; nine of the record's reversals; the identity suite on a throwaway PostgreSQL, 52 of 52, with D8's six reversals; its own probes. It read runs 50958242542 and 50960913814, twelve of twelve jobs each, and Codex's review of `046d43a`, with no findings.
- **Its own list of samples** matched A1's: the same 25, and the same five helpers.

| Finding | What | Disposition (App Manager 15) |
|---|---|---|
| **R1, should fix; on `main` before A1** | While a password reset is pending, `GET auth/password/reset` with a wrong code answers 500 for an address with no active account, every time, and 400 for a member's, then 409 after three. A stranger can so learn which addresses have an account | **Confirmed.** allauth 65.21.1 gives its check no code when the process has no user (`headless/account/views.py`, `get`), and `normalize_user_code(None)` raises. The manager reproduced the error offline. The same branch counts no attempt, so a fix must also bring the 409. allauth changed its own `get` in the same way in 65.23.2 (17 December 2026). Sign-up's verification always has a code, and changing the address during it is off, so neither has the fault. **SV5 A2's, by DM-108,** for the whole route, `POST` included (the brief's D8). The route is sealed, so no one can reach it |
| **R2, nit; should fix in A2** | `settings()` guards its two defaults, not a sample or a Django in-process backend its caller names | **Accepted.** Carried to A2, with words proposed in DM-108. The limit above ("What the guard does not stop") is wider than it says: it holds for the mail backends too, and only when the caller gives both values |
| **R3, nit** | The completeness check misses a method bound by assignment, a subclass through an aliased import with its own constructor, and a package outside its list, `glow_server` among them | **Recorded limit** (the reach of a static scan). Carried to A2, whose table test replaces the list; `services/api/README.md` corrected |
| **R4, nit** | Two of D8's timed checks leave 4 and 5 seconds of real time; a stalled runner could fail them falsely, never pass them falsely | **Carried** to the next change to `identity_cases.py` |
| **R5, nit** | A discovery page with no media port shows no photo and logs nothing | **Carried to A2:** the photos' state visible at the start |
| **R6, nit** | `GLOW_IDENTITY_CHAT_PROVIDER` still says `fixture` | **Already A2's** (the brief's D3) |
| **R7, nit (words)** | Imprecise sentences | **The Markdown's corrected** in `services/api/README.md` and the local-development guide. In this record: `checks/run_plan.py` has the name before its command, not inside an `env -i`; four of the five suites' settings refuse, the ordering suite's do not; ten, not all, of the twelve classes that are no stand-in are caught by a port's methods. **The docstrings** (`settings.py`'s "Run with", `test_sample_environment_offline.py`, `_Facts`' reason, `checks/run_plan.py`'s usage) are carried to the next change to each file |

- **Its verdicts on the two facts to weigh:** neither the 360 seconds nor the suspended member's answer to the right password is a defect.
- **One thing this record did not say:** the served runtime now imports one more module, `glow_domain.sample_environment`; its answers are `main`'s.
- **No correction pass.** No finding is in a correction class for A1's own code. The code head stays `a376f06`.

### A1's merge (22 December 2026)

- **PR65** merged into `main` at `2d8dbe8` on 22 December 2026, 06:30:39 UTC, with the expected head `7708436` pinned; `main`'s tree equals that head's, whose non-Markdown paths equal A1's code head `a376f06`.
- **The gates, on `7708436`:** PR run 50988884590, all twelve jobs, with "Application checks passed"; A1's exact-head review; DM-108's AU1 to AU6, applied as given; Codex's review, started by marking the draft ready, completed with no findings and no thread.
- **`main`'s push run** 50990926424 on `2d8dbe8`: twelve of twelve jobs, the gate's "Application checks passed", identity 52/52.
- **The branch cleanup** (run 50990926512) deleted only `claude/stoic-hopper-vj1mqd` (`cb1f6da`), merged.
- **Pruned,** their links pinned at `2d8dbe8`: A1's prompt, its review prompt and the DM-108 consultation. DM-107's stays until SV5's last pull request.
- **Next:** SV5 A2, the composed server.
