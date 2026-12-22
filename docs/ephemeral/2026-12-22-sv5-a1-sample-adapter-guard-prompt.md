# SV5 A1 prompt — every sample adapter refuses outside development and test, and SV1's loose ends

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 2, 22 December 2026.** Revision 1 (`9cd79c8`) said that every sample in `glow_domain` already calls `require_fixture_environment`. Four do not (`compatibility.py`, `fixture_coherence.py`, `eligibility_facts.py`, `pair_evaluation.py`), and the session stopped, correctly, before any change. Revision 2 adds the four files, the tests that clear their environment, and the helpers the completeness check may name as exceptions. The same session continues, so the reading below, taken for revision 1, stands.
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 2 (D1, D4, D8, D15; A1's owned paths and acceptance check).
- **Where the result goes:**
  - the session's code on its own branch, and the new record `docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md`, section "A1";
  - the run of record: the Foundation run on its last code commit;
  - the manager adds its verification to the record, and records the outcome in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.51 (confidence 0.43); level probabilities low 0.00, medium 0.09, high 0.43, extra high 0.36, max 0.12. Ultracode off, P(on) 0.02. Model probabilities Fable 5.2 0.19, Opus 5.6 0.77, Sonnet 5.6 0.04, Haiku 5.5 0.00 (confidence 0.69). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.017, Fable 5.2 at high 0.080, Fable 5.2 at extra high 0.067, Fable 5.2 at max 0.022, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.002, Fable 5.2 at extra high with ultracode 0.001, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.068, Opus 5.6 at high 0.324, Opus 5.6 at extra high 0.272, Opus 5.6 at max 0.091, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.001, Opus 5.6 at high with ultracode 0.007, Opus 5.6 at extra high with ultracode 0.006, Opus 5.6 at max with ultracode 0.002, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.004, Sonnet 5.6 at high 0.017, Sonnet 5.6 at extra high 0.014, Sonnet 5.6 at max 0.005, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between extra high and high. Sent 2026-12-22T01:27:24Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the brief was read as DM-107, which allowed D4 to go first alone, and this prompt authorizes no credential use and no live provider action.
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only; this work needs nothing from it (OD-74).
- **It runs alone** (OD-29). Then, in order: the manager's verification; a pull request from the manager branch, its run and Codex's review; A1's exact-head code and security review, with its threat model; any correction under D-07; the Dev Manager's pre-merge read; the merge.
- **Deletion condition:** prune after A1's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<START_SHA>` with the full SHA of the manager-branch commit that holds this revision, and run its start gate against the live branch.

---

You are the **implementation session for SV5 A1**, for the Glow dating app, in the public repository `amthorn78/glow-dating-app` (public for now; OD-51). Nathan Amthor, its owner, started you manually; you are not the manager. This prompt is revision 2, from commit `<START_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need.

**What A1 is.** The first of SV5's four sessions. The app's server slices run today on **sample adapters**: in-memory stand-ins for the mail provider, the photo store and its checks, chat, push and compatibility. Later sessions join the slices into one server. Before that, A1 makes sure that no sample can ever run outside development and test. It covers:
- **D4** (M09's finding C-04): one guard, read from the process itself, that every sample adapter calls when it is made, and no default to a sample;
- **D8** (M09's H-10): three database cases, and one docstring with its test, that SV1 left open.

There is no new route, migration, dependency, provider call, HDE call or stored credential. The served runtime stays sealed.

**The brief, revision 2, is the specification** (D1, D4, D8, D15, A1's owned paths, "Exclusions", A1's acceptance check). Where this prompt summarizes the brief, the brief wins. Where it adds to it, it says so.

**What came before.** SV1 to SV4 are on `main` (`e727da9`, PR64). The manager branch has changed only Markdown since. Dev Manager 8 approved the brief (DM-107); its AT3a to AT3d are D4's words.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:**
   ```bash
   for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
   ```
   If any is present, stop and report.
2. **No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set:** `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'` prints names only. If any is present, stop and report.
3. **AWS and GitHub token names may be present** (OD-76). Record which, by name only. Never read, print or use their values, or pass one to a repository command.
4. **The toolchain:** CPython 3.12.14 as `python3.12`; Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`; Docker if present. Record the versions.
5. **A clean process environment** for every repository command: `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables (`docs/operations/local-development.md`). An install adds the proxy and CA variables by reference.

## 2. Start gate

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch -C <your session branch> <START_SHA>     # your branch starts at this prompt's commit
git rev-parse HEAD                                   # must print <START_SHA>
git merge-base --is-ancestor <START_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git merge-base --is-ancestor e727da9499581555f4886d0eadd3397f4531295c HEAD && echo "PR64's merge present"
git diff --quiet e727da9499581555f4886d0eadd3397f4531295c HEAD -- . ':!*.md' && echo "main's code"
git diff --name-only <START_SHA> origin/claude/practical-maxwell-nw906f -- services proofs packages apps .github docs/operations docs/planning/sv5-composed-server-worker.md   # must print nothing
git ls-tree -r --name-only origin/claude/practical-maxwell-nw906f docs/testing/evidence | grep -c sv5   # must print 0
```

If a check fails, stop and report. The prompt is stale if its commit is not on the live branch, if an owned path or the brief changed there since, or if A1's record already exists.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`, any nested `AGENTS.md` on your paths, `services/api/README.md`, `proofs/postgres-ordering/README.md`, and `proofs/stream-chat/README.md`'s "Checks (offline)" and "P06.2 Stage B2";
- the brief: D1, D4, D8, D15, "Owned paths", "Exclusions", "Acceptance checks";
- DM-107's report (`docs/continuity/dev-manager/reviews/2026-12-22-dm-107-sv5-brief.md`), sections 1 and 4;
- the code: `glow_identity/conf.py` and `mail.py`; `glow_profiles/media.py`, `media_fixtures.py` and `conf.py`; `glow_discovery/policy.py`, `apps.py` and `pages.py` (`_with_photos`); `glow_notifications/providers.py` (the factory pattern to follow); in `glow_domain/`: `provider_fixtures.py`, `identity_verification.py`, `chat_provider_fixtures.py` and `notification_fixtures.py`;
- the proof: the five suites' settings modules, `chat_support.py` (its factories), `profile_support.py` (`test_ports`), `discovery_cases.py` around line 1959, `identity_cases.py` and `identity_support.py`;
- `.github/workflows/foundation.yml`, whole, and the carried-items file's sections named in item 7 below.

## 3. What to do

**1. The guard** (D4). One function in `glow_domain`, in a module of its own (suggested: `sample_environment.py`):
- It reads `GLOW_ENV` from the process environment itself, at each call. It takes no argument and reads no Django setting.
- It returns the value when it is exactly `development` or `test`. Anything else, a missing or empty name included, raises, with a fixed message that holds no value.
- **The existing `require_fixture_environment(environment)`** (`glow_domain/provider_fixtures.py`) keeps its argument, its check and its `ValueError`, and also calls the guard. Every sample in `glow_domain` that already calls it is then covered: the chat provider, the token store, the push transport, the scripted provider, the chart resolver and the in-memory services.
- **Four samples have a private check of their own, which reads only their argument** (revision 2): `FixtureCompatibilityProvider` (`compatibility.py`), `FixtureChartMappingRepository` (`fixture_coherence.py`), `FixtureEligibilityRepository` (`eligibility_facts.py`) and `FixturePairEvaluationService` (`pair_evaluation.py`). Each keeps its argument, its check and its message, and also calls the guard. Import the guard from its own module: `provider_fixtures.py` imports `compatibility.py` and `fixture_coherence.py`, so importing it back would be a cycle.

**2. Every sample adapter calls it when it is made.** Beyond those: `FixtureEmailBackend`; `FixtureStorage`, `FixtureProcessing`, `NoDetector`, `FixtureCheck` and `NoHold`; and `FixtureIdentityCheck`.

**3. No default to a sample** (D4):
- **The media ports** come from a setting, `GLOW_PROFILES_MEDIA_PORTS`: a dotted path to a factory that returns `MediaPorts`, read as `glow_notifications/providers.py` reads its two.
  - With none named, every media operation that needs a port returns a refusal with `provider_unavailable` and its own fixed reason. It does not raise. A discovery page then shows no photo, as `_with_photos` already does for any refusal.
  - `glow_profiles.media` no longer imports `media_fixtures`.
- **`media_fixtures` makes nothing when it is imported.** Today it makes its store at import, and the member routes import it through `media.py`. With the guard, that would stop the routes from loading. Make the store on first use, once per process.
- **The discovery slice:** `policy.require_fixture_environment` and `compatibility_port` take the environment from the guard. The setting `GLOW_DISCOVERY_ENVIRONMENT` goes, from the code and from both proof settings modules. The boot still refuses with `ImproperlyConfigured`.
- **The identity fragment:** its two sample defaults, the mail backend and the local-memory cache, need the guard too. Suggested: `settings()` calls the guard unless its caller supplies its own mail backend and cache. Never leave `EMAIL_BACKEND` or `CACHES` simply unset: Django's own defaults are an SMTP backend and a local-memory cache.
- **The profile, discovery and chat suites' settings** name the sample media ports themselves.

**4. `GLOW_ENV=test` in every process that makes a sample.** The manager's trial (a rough guard in a scratch copy) found these; your own run confirms the list:
- **`.github/workflows/foundation.yml`:**
  - in the five database jobs, every `env -i` command that runs the offline tests, or runs under a proof settings module;
  - in "Stream proof checks", the offline tests and `python checks/run_plan.py`.
  - In a multi-line command, put `GLOW_ENV=test \` on a line of its own: four suites' offline tests pin the first `env -i` line word for word.
  - Change nothing else in the workflow.
- **The API's child processes** that run under the offline settings modules: the helpers in `test_discovery_offline.py` (`under_discovery_settings`, which five other modules use), `test_profiles_offline.py`, `test_identity_offline.py`, `test_interactions_offline.py` and `test_profile_age.py`.
- **Documented commands:** the two proofs' READMEs (the live `conformance` command's line included) and `docs/operations/local-development.md`, wherever a command now needs it.
- The contracts' Python tests and the served runtime need no change.

**5. The tests of D4,** each with its reversal:
- **every sample adapter by name,** in one list, `NoDetector`, `NoHold`, `FixtureCheck` and the identity fragment's two defaults included. Each is made in a child process with `GLOW_ENV` missing, empty, `staging`, `production` and `Test`, and refuses, whatever a settings module says; each is made with `development` and `test`. A sample that takes an environment argument refuses even when it is given `"test"`;
- **a completeness check** on that list: a class in `services/api`'s packages that is a sample adapter and is not in it fails the test. Say in the test how it recognises one, and what it cannot see. It may name exceptions, each with its reason (revision 2): records and values; and the helpers that do nothing without a guarded sample, `FixtureDiscoveryClock`, `FixtureDiscoveryAuthority`, `FixtureIdentityRegistry`, `FixtureInteractionWorker` and `PopulationCompatibilityProvider`. The served runtime's `glow_api/fixtures.py` and its development route are outside it: its loader already refuses every other environment;
- **the routes load** and each media operation answers `provider_unavailable`, writing nothing, with no `GLOW_PROFILES_MEDIA_PORTS`;
- **importing** every module of the five slice packages with `GLOW_ENV` missing makes no sample;
- **the served runtime** still names no media port, and installs none of the slices.

**6. D8's three identity cases,** on the disposable database, each stating what is so today:
- **the reset code's own limits:** three wrong codes end the process, and a code older than 180 seconds is refused. Follow `verify.attempt_limit` and `verify.expired_code_refused`;
- **a suspended member's sign-in:** with a wrong password, the answer is the same as for an address that has no account; with the right password, state exactly what allauth answers. A different answer there is not a defect by itself, since only the holder of the password sees it. No session or token results either way;
- **the 10-second window** (allauth's `confirm_email` limit; the SV1 record, "the narrow window"): show that a second request naming an address mailed within 10 seconds answers 429 where a free address does not, and that after the window both answer alike. This is a recorded limit, not a fix.
- **`mail_forbidden_found`** (`identity_support.py`; DM-50): its docstring says that it removes every code the run's cases issued, and a test pins the removal as exact, case-sensitive and of every occurrence.
- **If a case finds a defect,** leave that case out, report exactly what you saw, and finish the rest. Do not fix it.

**7. Carried entries that follow a file you change** (DM-107, AT14a), from `docs/planning/carried-to-later-items.md`. Take each one whose file you change for your own work, if it is a wording correction or a small test change. Otherwise leave it carried, and say so. An entry may ask for a change to a test's assertion; that change is allowed, and you record it. At least:
- **"Carried to the next change to the Foundation workflow (DM-97)":** the Chromium install's first attempt. Beyond those the SV4 record states, the manager read 42 s (45953977134), 23 s (45974990880), 26 s (50906459232), 25 s (50930715287) and 40 s (50933911971), from the jobs' step times. Add your own run's. If every one is under the entry's 480 s, record them and change nothing;
- **"Carried to the next change to each file (from SV4)":** the settings modules' docstrings that still describe a shared PostgreSQL; `job_secret_files`' spelling, if you change `test_identity_offline.py` in the proof; AR-7 (`test_interactions_offline.py`); the Stream proof README's two stale lines; A2-C1's F2, the comment only, if you change `test_chat_routes_offline.py`;
- **"Carried to the next change to SV2's profile guards and suite":** N2 (`identity_verification.py`, line 46); and, if you change `profile_support.py`, `profile_cases.py` or `test_profile_recompute.py`, their entries.

**Owned paths** (you change only these):
- `services/api/glow_domain/`: the guard's new module, `provider_fixtures.py`, `identity_verification.py`, `compatibility.py`, `fixture_coherence.py`, `eligibility_facts.py` and `pair_evaluation.py`, the last four for the guard's import and call only;
- `services/api/glow_identity/conf.py` and `mail.py`; `services/api/glow_profiles/media.py`, `media_fixtures.py` and `conf.py`; `services/api/glow_discovery/policy.py` and `apps.py`;
- `services/api/tests/` and `proofs/postgres-ordering/tests/`: your new tests, and the earlier tests listed below;
- `proofs/postgres-ordering/glow_ordering_proof/`: `profile_settings.py`, `discovery_settings.py`, `chat_settings.py`, `identity_settings.py`, `profile_support.py`, `chat_support.py`, `profile_cases.py`, `discovery_cases.py`, `identity_cases.py` and `identity_support.py`;
- `.github/workflows/foundation.yml`, item 4's lines only;
- `proofs/postgres-ordering/README.md`, `proofs/stream-chat/README.md`, `services/api/README.md` and `docs/operations/local-development.md`: the commands, the new setting, the case count and item 7's lines;
- the record, new.

**Not yours:** the brief, the handoff, the review log, the carried-items file, the CI policy, `glow_api/`, `Dockerfile`, every `requirements` file, migrations, contracts, `apps/mobile`, `proofs/stream-chat`'s code, and every other path.

**Earlier tests expected to change** (the manager's trial, at `main`'s code). Every assertion they make stays, unless this list says otherwise:

| Test | Why |
|---|---|
| API `test_discovery_offline.py`: the helper, and `test_a_fixture_provider_is_refused_outside_development_and_test` | The refusal now comes from the process's `GLOW_ENV`, not the removed setting |
| API `test_profiles_offline.py`, `test_identity_offline.py`, `test_interactions_offline.py` | Their child processes gain `GLOW_ENV=test`; `test_identity_offline.py` also pins the fragment's mail backend |
| API `test_profile_media.py` | It calls `media_fixtures.default_ports()`, and names `media_fixtures` among what the views never call |
| API `test_profile_recompute.py`, `test_only_the_recompute_writes_a_profiles_state` | It pins a line number in `media.py`, which moves: the number only |
| API `test_discovery_sealed_runtime.py` | It reads the removed setting as `None`, which stays so |
| Proof `test_chat_offline.py` (line 112) and `test_discovery_offline.py` (line 113) | They assert the removed setting: that assertion becomes its absence, with the media ports' setting pinned |
| API `test_profile_age.py` | Its child process gains `GLOW_ENV=test` (revision 2) |
| Proof `test_chat_offline.py`, `test_discovery_offline.py`, `test_profile_offline.py` and `test_identity_offline.py` | They clear the environment before they load a settings module: the environment they give it gains `GLOW_ENV=test` (revision 2) |
| Proof `discovery_cases.py`, line 1959, and `profile_support.py`'s `test_ports` | They use the default that goes |

**Your own sweep:** before you change anything, grep the API's tests, the proof's source and tests, the Stream proof and the workflow for each name you remove, move or guard, and record what you find. Handle a further test the same way if its assertions all stay.

## 4. Stop rules, pushes and limits

**Stop and report, with no further change, if:**
- the work needs a path outside the list;
- a test would be weakened or deleted, or an earlier assertion would change in a way that neither the table nor item 7's entries name;
- a suite's case would have to change what it proves, beyond where its sample ports come from;
- a sample would have to run with `GLOW_ENV` missing for something to pass;
- the served runtime would import a slice, or gain a route or a setting;
- a new dependency, migration or contract change is needed;
- a job no longer fits its `timeout-minutes`.

**Pushes.** Push only your own session branch, with `git push -u origin <branch>`. Never push `main`, the manager branch or `claude/dev-manager`, and never delete a branch.
- After you push a code commit, push nothing more until its Foundation run has finished: a newer push cancels it, and the run of record is lost. Push your records commit after that.
- The workflow runs on pushes to `claude/**` and `ccr-**`. If your branch is named otherwise, no run starts; say so.
- If the run stays `queued` with no jobs for 30 minutes, do not re-run, dispatch or push to start it, and ask no one to (OD-58). Record it, push your records commit, and report.
- If the run fails, read its log. If your own change caused it, you may fix that and push a new code commit, and your report names both runs. Otherwise stop and report. Never re-run it.

**GitHub** is read only beyond your pushes: no pull request, comment, review, dispatch or setting. Change nothing in Notion.

**Network:** PyPI and npm for hash-locked installs from the existing locks; Docker Hub for the PostgreSQL image the workflow pins; GitHub.

**Local database runs** are allowed only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`, its four conditions): a throwaway PostgreSQL from the pinned image, on loopback, with a generated password and the run's marker, removed afterwards. They are iteration, not evidence. Migrations reach it only through the proof's own commands.

**Never:** dump the environment, or print, log or commit a credential, password, marker, token or key; call a provider or HDE; connect to any database but such a throwaway one; run `playwright install`, `eas`, a native build or `manage.py migrate`.

## 5. Checks, then the report

- **The trusted classifier,** from `main` (`e727da9499581555f4886d0eadd3397f4531295c`), extracted outside your checkout, in a full clone, run with `python3 -I`: `change_scope.py --base e727da9499581555f4886d0eadd3397f4531295c --head <your code head> --merge-base` prints `"full": true`.
- **The diff:** `git diff --name-only <START_SHA> <your head>` lists only owned paths.
- **The API's checks** in `services/api`, from `requirements-dev.lock`: `python manage.py check`, `python manage.py test tests`, `python manage.py makemigrations --check --dry-run`, `ruff check .`, `ruff format --check .` and `mypy`. Record the counts and skips before and after (the manager's last run at this code: 760 tests, 2 skipped).
- **The proof's offline tests,** Ruff and mypy in `proofs/postgres-ordering`. **The Stream proof's** offline checks, as its README gives them, after `npm ci --ignore-scripts`. **The contracts' Python tests.**
- **Reversals,** each with its failing output, then restored (`git status` clean). At least: the guard accepts a missing name; the guard reads a setting; one sample without the call; the environment argument alone deciding; `_ports` falling back to the samples; the store made at import; the fragment's guard removed; a sample left out of the list; `GLOW_ENV=test` taken from one proof job; and one for each of D8's cases and for the exactness test.
- **The run of record,** on your last code commit: all twelve jobs pass, and the gate prints "Application checks passed". Record each database suite's case count: ordering, profile, discovery and chat unchanged, identity up by D8's cases.

**The record,** new, section "A1": this prompt's revision and commit; the environment check and start gate; what you built, by item; your sweep, and each earlier test changed, with why; the samples' list and what the completeness check cannot see; what each D8 case found; the carried entries taken and left; the reversals; every command and result; any local database run; the run of record with each job's duration; limits and deviations.

**Your final message,** which Nathan relays, starts with the outcome in one sentence and then gives: your branch, the prompt's commit, the code and records heads; the run of record's link and result; what you built, by item; what D8's cases found; each earlier test changed; every stop, limit, deviation and open question; and what you did not do.
