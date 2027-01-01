# M12 · Security scans in CI

31 December 2026 implementation · Evidence recorded 1 January 2027 UTC · Codex implementation session for App Manager 21

[PR 82](https://github.com/amthorn78/glow-dating-app/pull/82) passed all 16 jobs on the [code run of record](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327). A separate [documentation push](https://github.com/amthorn78/glow-dating-app/actions/runs/53057371321) ran only Change scope, Secret search and Foundation gate. The scheduled advisory check awaits merge to `main`. Nothing was deployed.

## Scope and provenance

- [Prompt revision 2](https://github.com/amthorn78/glow-dating-app/blob/6d2281faf9185ffdbf6f6093df1efb59052b8987/docs/ephemeral/2026-12-31-m12-prompt.md) at `6d2281faf9185ffdbf6f6093df1efb59052b8987` and [brief revision 4](https://github.com/amthorn78/glow-dating-app/blob/e986b74f0c08288ef6ed13af9c90296a485bd56c/docs/planning/m12-security-scans.md) at `e986b74f0c08288ef6ed13af9c90296a485bd56c`. App Manager 21 authorized the gate test and the workflow handoff. The manager owns the governing text.
- At the start, only the manager branch contained the assigned prompt. Its code matched `main` at `baa30bb23a054dabf5fa55bb25b666f35a30f6c3`, including AC2-C. The intervening records left the checked paths unchanged.
- I worked in Nathan’s Codex environment on Linux x86-64. The initial name check found only `DATABASE_URL`, `HD_API_KEY` and `GEO_API_KEY` under DM-114 BA8. No AWS or GitHub token names appeared. I checked names alone. The Glow no-stream wrapper and an empty environment with explicit PATH, HOME, LANG and command-specific inputs kept those names out of repository commands.
- Python 3.14.11, Node 24.19.0, npm 11.9.0 and uv 0.12.17. I also ran the scanner on Python 3.13.17. PyPI, npm, GitHub release and asset hosts, OSV, the tool documentation and bootstrap hosts answered before the Part 1 push. I used Git over HTTPS, the GitHub connector for PRs, jobs and logs and the public Actions API for run metadata and timestamps.
- I made no local database connection, provider or HDE call, native build, browser installation, dispatch, rerun or Notion change.

## Part 1 · Dependency updates

[Part 1](https://github.com/amthorn78/glow-dating-app/commit/229d4b403ab68e0d8f791bd08d353c725930eec8) went up alone. [Foundation 53044752013](https://github.com/amthorn78/glow-dating-app/actions/runs/53044752013) passed 14/14 including the hosted database suites, rendered checks and journey before the other parts went up.

I regenerated the chat, API and database proof Python locks in that order, runtime before development, then the API server lock. The npm changes used a scoped mobile update and audit fixes in contracts and chat. Comparing every entry of the ten locks with D8 found only the 15 changes below and the authorized departure of `proxy-from-env`. No direct dependency was added to retain it. All upgrades stayed within their major versions.

The API inventory follows the four wheels’ metadata. The other inventories matched 684 mobile and 20 contracts package paths. I checked the source references before changing version comments, including the cache and creation command digests. Historical migration headers stayed intact. The three Part 1 assertion edits were the proof’s Django pin, the runner’s axios version and the API lock digest in the sealed-runtime test.

In axios 1.23.0, `lib/defaults/index.js` lines 166–169 provide only Accept and Content-Type as common defaults. Method defaults are empty. `lib/core/mergeConfig.js` line 206 selects the header merge and `lib/core/Axios.js` line 225 combines headers before the interceptor loop at 230. The runner’s header list stands.

OSV IDs below are grouped by original package version, once across all affected locks. API covers the three API locks unless qualified. Each Python proof has two locks.

| Package | Versions | Locks | Advisory numbers |
|---|---|---|---|
| `axios` | 1.20.0 → 1.23.0 | chat proof | CVE-2026-139876, CVE-2026-144616 |
| `certifi` | 2026.7.22 → 2026.10.19 | API dev, chat proof | CVE-2026-144304 |
| `cross-spawn` | 7.0.6 → 7.1.2 | mobile | CVE-2026-137197, CVE-2026-137198, CVE-2026-137199 |
| `django` | 5.2.17 → 5.2.20 | API, database proof | CVE-2026-111211, CVE-2026-111362, CVE-2026-113593, CVE-2026-114582, CVE-2026-115868, CVE-2026-119642, CVE-2026-124827, CVE-2026-125673, CVE-2026-127929, CVE-2026-132092, CVE-2026-132809, CVE-2026-77050, CVE-2026-84429, CVE-2026-87890, CVE-2026-87975 |
| `djangorestframework` | 3.18.1 → 3.18.2 | API, database proof | CVE-2026-114136, CVE-2026-114137, CVE-2026-114138 |
| `js-yaml` | 4.3.2 → 4.3.3 | mobile, contracts | CVE-2026-162278 |
| `node-forge` | 1.4.2 → 1.7.0 | mobile | CVE-2026-125332, CVE-2026-125333, CVE-2026-125334, CVE-2026-125335, CVE-2026-140099, CVE-2026-159083, CVE-2026-159085, CVE-2026-159115, CVE-2026-159116, CVE-2026-159119, CVE-2026-161164, CVE-2026-161283, CVE-2026-161284, CVE-2026-161285, CVE-2026-161286, CVE-2026-161291, CVE-2026-161292, CVE-2026-161304, CVE-2026-161305, CVE-2026-161306, CVE-2026-161308, CVE-2026-161312, CVE-2026-161314, CVE-2026-161315, CVE-2026-161316, CVE-2026-161320 |
| `proxy-from-env` | 2.1.0 → removed | chat proof | No advisory, D8 removal |
| `semver` | 6.3.1 → 6.3.2 | mobile | CVE-2026-137201 |
| `semver` | 7.8.5 → 7.8.6 | chat proof, mobile | CVE-2026-137201 |
| `sqlparse` | 0.6.0 → 0.6.1 | API, database proof | CVE-2026-112307 |
| `terser` | 5.51.2 → 5.51.4 | mobile | CVE-2026-140012 |
| `ua-parser-js` | 1.0.41 → 1.0.42 | mobile | CVE-2026-162117 |
| `ws` | 7.5.13 → 7.5.16 | mobile | CVE-2026-140009, CVE-2026-162250, CVE-2026-162251, CVE-2026-162252, CVE-2026-162253 |
| `ws` | 8.21.3 → 8.23.4 | chat proof | CVE-2026-140009, CVE-2026-162250, CVE-2026-162251, CVE-2026-162252, CVE-2026-162253 |
| `ws` | 8.22.1 → 8.23.4 | mobile | CVE-2026-140009, CVE-2026-162250, CVE-2026-162251, CVE-2026-162252, CVE-2026-162253 |

## Parts 2 and 3 · Scanner and settings

[Part 2](https://github.com/amthorn78/glow-dating-app/commit/f1916489ee1afa9014b192058a6e9c083e54e3e1) added the standard-library [scanner](../../../scripts/security_scan.py), [offline tests](../../../scripts/test_security_scan.py), generated samples and one dated list. [Part 3](https://github.com/amthorn78/glow-dating-app/commit/57d09e55d8df1723d73d4bfd635ca2159da2bc16) set the tool rules and added the mobile checks. Each active search must detect its samples and account for its inputs. The script decides from each report and the list. A failed or incomplete search fails the command.

| Command | Inputs and decision |
|---|---|
| `secrets` | Gitleaks 8.30.1 reads full history reachable from HEAD, including remerge diffs and Markdown. Unexpected or missing fingerprints fail. CI emits only a count or an unavailable result. Every Gitleaks run used `--redact=100`. |
| `static` | Ruff 0.16.8 checks tracked Python under the API and scripts excluding their tests. zizmor 1.34.0 reads workflow YAML offline. Unlisted diagnostics, changed counts or missing files fail. |
| `advisories --base <full SHA>` | A unique merge base is required. If a lock or the list changed, OSV-Scanner 2.8.1 checks every lock at both revisions. A new unlisted advisory fails by lock, package and intersecting IDs. An unrelated existing advisory does not block the change. With neither input changed the lookup is skipped. |
| `daily` | Check every head lock for unlisted advisories and every entry for overdue review. The change comparison does not fail solely on an expired date. |

The scanner checks SHA-256 on downloads and cache hits before running tools in temporary storage. Pins come from the [Gitleaks release](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1), [OSV-Scanner release](https://github.com/google/osv-scanner/releases/tag/v2.8.1), API development lock and [scanner lock](../../../security/requirements.lock). Downloads and OSV lookups have one retry. Only package names and versions go to OSV. I checked automatic settings and overrides against the [Gitleaks](https://github.com/gitleaks/gitleaks), [OSV](https://google.github.io/osv-scanner/configuration/), [Ruff](https://docs.astral.sh/ruff/configuration), [zizmor](https://docs.zizmor.sh/configuration/) and [ESLint](https://eslint.org/docs/latest/use/configure/configuration-files) documentation.

[History settings](../../../security/gitleaks.toml) add checks for credential-bearing connection addresses and high-entropy values near relevant names. The generic API heuristic is omitted in Markdown because of prose matches. The other rules still cover documents.

[Ruff settings](../../../security/ruff.toml) select S, PTH123 for built-in `open` and TID251 to require decisions on the following APIs. These added checks found four Path imports, one httpx import and one open in the server, plus three uses in the loopback smoke client.

| Reason for review | Names |
|---|---|
| Destinations and timeouts | `requests`, `httpx`, `aiohttp`, `urllib3`, `urllib.request`, `http.client.HTTPConnection`, `http.client.HTTPSConnection` |
| Redirect destinations | Django’s `shortcuts.redirect`, `HttpResponseRedirect`, `HttpResponsePermanentRedirect`, `RedirectView` |
| Path origin and files served | `pathlib.Path`, `io.open`, Django’s `FileResponse` and `static.serve` |
| Cross-site checks and trusted markup | `csrf_exempt`, `mark_safe`, `SafeString` |

[Mobile ESLint](../../../apps/mobile/eslint.config.mjs) runs in the existing Mobile job with inline configuration disabled. Its [test](../../../apps/mobile/scripts/security.test.mjs) checks 13 rejected examples and one allowed HTTPS example as files under `src/`. The test also established that the timer globals needed declarations for `no-implied-eval`.

### What the tools detected in 27 synthetic cases

I linted the examples in scratch space without executing them. Ruff detected 15 of 17 server cases. The SQL f-string, redirect, trusted markup, path and outbound destination still triggered when a contract passed the value to an operation as in Glow. The token routes have no equivalent decorator case.

| Server example | Diagnostic |
|---|---|
| Request value in SQL f-string, helper SQL with percent formatting, concatenated raw query | S608 in all three |
| Shell subprocess, unpickled body, YAML full loader | S602, S301, S506 respectively |
| Request redirect, request destination, CSRF exemption | TID251 in each |
| Request text marked safe | S308 and TID251 |
| File opened by request name | PTH123 |
| TLS verification disabled | S501 and TID251 |
| Token from ordinary random, MD5, eval | S311, S324, S307 respectively |
| Another member’s data by number, debug enabled | Neither detected |

ESLint detected 6 of 10 app cases.

| App example | Diagnostic |
|---|---|
| `dangerouslySetInnerHTML`, `innerHTML`, address assigned to `location.href`, literal HTTP fetch | `no-restricted-syntax` in each |
| `eval` | `no-eval` |
| Web view open to every origin | `no-restricted-imports` on the module |
| Address passed to exec, token from Math.random, RegExp from the address, token in localStorage | None detected |

## Part 4 · First-run decisions

I read every finding. [Part 4](https://github.com/amthorn78/glow-dating-app/commit/fa91894f76c1989560ff3039c4d63c90b2e5570c) completed the [67 entries](../../../security/accepted.toml) with individual reasons, reader and review dates. The numbers below follow file order. The 53 code entries cover 63 occurrences. Each matches the tool, rule, path, digest of the complete marked text and count. Workflow digests include related and enclosing spans. No separate change to runtime behavior was needed. Independent review and the Dev Manager’s first read remain outstanding.

| Entries | What was judged and why |
|---|---|
| 1 | One S101 decision covers 43 API assertions about types, settings and invariants plus ten test assertions in `scripts/container_smoke.py`. Authorization uses explicit checks. The Dev Manager should include all ten smoke sites in the first read. |
| 2–5 | Branch cleanup reads a fixed GitHub API origin without redirects. Ref arguments are separate. Its file paths belong to the offline caller or runner. |
| 6–8 | Classification invokes runner Git with validated revisions and writes to the runner’s output path. |
| 9–12 | Container checks pass separate arguments to runner Docker and use private, bounded temporary storage. |
| 13–16 | The scanner reads tracked inputs and private temporary files, uses fixed HTTPS release locations, verifies downloads and starts tools with argument vectors. |
| 17–20 | The prepared API uses Gunicorn’s worker directory and fixed launch module. Its development placeholder cannot start production. Malformed telemetry retains a fixed diagnostic to avoid a raw fallback. |
| 21–24 | Chat and route reads interpolate schema constants or fixed subqueries. IDs, arrays and row keys are bound separately. |
| 25–34 | Eligibility queries compose internal projections, aliases, predicates and ordering. The driver binds member values, switches, batches, limits and positions. |
| 35–39 | The transport import identifies exception types. Both fixture paths resolve relative to checked-in sources. The other two reports are decision labels. |
| 40–43 | Notification labels and a setting name describe registration outcomes and configuration without carrying device data. |
| 44–46 | The migration verifies packaged data. Only the offline derivation tool takes caller paths and it creates its output exclusively. |
| 47–51 | Server and worker use the container worker directory, fixed modules, current interpreter and filtered environment. Two constants name slots. |
| 52 | The smoke client uses an OS-selected loopback port and disables external proxies. |
| 53–54 | Four workflow installations use the exact npm release pinned by manifests and checked by the toolchain test. |
| 55–63 | All nine history matches were synthetic on inspection. No values or locations are reproduced here. |
| 64–65 | `css-what` and `domutils` await an SVG dependency chain that permits fixed selector and DOM helpers. |
| 66 | `glob` awaits compatible Expo configuration and build tooling. |
| 67 | `minimatch` awaits compatible ranges in Expo fingerprinting, glob and ESLint. |

The four mobile decisions cover 15 OSV groups and are classified as neither served nor shipped, relying on DM-153’s source-map check of all three bundles. I did not independently repeat that bundle classification. The installation audit counted 19 mobile items including dependents, zero in chat and contracts. The script derives served status from the two API runtime locks. Review limits are 30 days for high or unscored served or shipped advisories, 90 for other advisories and 365 for the remaining entries.

## Part 5 · Workflow and integration

Secret search depends on Change scope and runs even for ordinary documentation. Security scans follows full scope. Both use pinned checkout, full history, no persisted credentials, read-only contents and time limits. The API job runs the scanner tests alongside the classifier and cleanup tests. The scan commands use the runner’s `python3 -I`. There is no new setup-python pin.

The original offline proof expected the previous gate and failed once. GitHub also refused the workflow push. After revision 4 I changed only `test_the_gate_requires_each_suites_job` in the [offline proof](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/proofs/postgres-ordering/tests/test_discovery_offline.py#L619-L709). I preserved `148a5655` locally and cherry-picked it cleanly onto B. I kept the existing sign-in and sent the workflow and proof commits in a Markdown patch.

| Boundary | Evidence |
|---|---|
| Patch base B | `fa91894f76c1989560ff3039c4d63c90b2e5570c` |
| Local tested head L | `cc46947fd982aba23385e042b7ac699c26048383` |
| [Implementation push](https://github.com/amthorn78/glow-dating-app/actions/runs/53053326425) | `89eedfcc8df470b374f1a00d9ba1b952440dc8d2` passed 14/14 under the previous workflow. No change under `.github` went up directly. |
| Patch SHA-256 | `2c1837d13a96b39bd516dd8cd07605f3eb2017aec9014c704c59f8abc1915abb` over 13,584 bytes |
| [PR code head](https://github.com/amthorn78/glow-dating-app/commit/51163450a14d63a0f47e75fb509b2ead59076b5a) | `51163450a14d63a0f47e75fb509b2ead59076b5a` includes the manager’s merge, test, patch application and Markdown. |

I extracted the committed patch in a clean clone, compared every byte, applied both messages with `git am` and reran the gate test. The result matched L apart from the handoff file. At the PR code head I checked the three matching blob IDs again, `549ee785` for daily, `39e84114` for Foundation and `0be3541a` for the proof. The implementation push and PR head have identical `scripts`, `security`, `apps` and `packages` trees. The sole non-Markdown difference between L and the PR code head is the manager’s test.

App Manager 21 wrote `services/api/tests/test_answer_time.py` at Nathan’s direction (OD-127). This implementation session did not write it. Both hosted API logs show that these answers come within a limit. I did not run the manager’s comparison, repeat the complete local suite on the merged tree or review the manager’s Markdown changes.

### Carried decisions

- The journey comment now says that since AC2-C C1 the scan also covers some choices from lists. The journey behavior and limits stayed unchanged.
- For DM-97 I checked 259 runs after 52046688590 through 53044752013 plus the next documentation run 53046349480, which skipped Mobile. Of 260 observations, 138 first installs passed, two were cancelled, one timed out and 119 never started. In the newer 152, 81 successful first attempts took 18–274 seconds by the API. In the earlier 108, 57 took approximately 18–79 seconds by neighboring log timestamps.
- [52602986399](https://github.com/amthorn78/glow-dating-app/actions/runs/52602986399) spent 613 seconds including termination, paused 60 seconds and passed the 12-second retry. The first step reported success despite timeout because it continued on error. DM-97 therefore raises Mobile from 30 to 35 minutes and its first attempt from 10 to 12. The six-minute retry stays. Other work peaked at 232 seconds and rendering at 413 in the newer sample. Reserving both attempts and the pause leaves 315 seconds. The PR run needed no retry.

## Checks and hosted evidence

The trusted `scripts/change_scope.py` from `baa30bb23a054dabf5fa55bb25b666f35a30f6c3` ran outside the checkout with `python3 -I`, full SHAs and `--merge-base`. It returned full scope on the 41 implementation paths from the assigned start to L and the 87 paths from main to the PR code head. It returned ordinary documentation for the two paths from the PR code head to `fc63e6b2b090574545d12bb639ae82e3f509eda3`. My 41 paths were authorized. Excluding tests and samples, 30 files had 1,734 additions and 184 deletions including locks and settings. Whitespace checks passed on L. The separate handoff file retained the patch’s exact whitespace.

### Local results on L

| Suite | Passed |
|---|---:|
| API | 1,134 |
| Offline database proof | 539 |
| Chat proof | 648 |
| Mobile | 2,410 |
| Contracts, JavaScript and Python | 1,177 and 66 |
| Change scope, cleanup and scanner | 14, 18 and 17 |
| **Total** | **6,023** |

All nine suites passed. So did the API system check, Ruff lint and format checks and mypy on the three Python components, chat client syntax, the offline chat plan, mobile `npm run check`, offline `check:expo` and contracts checks.

All four scanner commands passed on L and in a separate clean clone on Python 3.13 with an empty tool cache. History read 1,626 commits with changes on L. The pre-push `python3 scripts/security_scan.py secrets` on `89eedfcc` read 1,625. Both matched the nine reviewed entries. Static analysis read 185 Python files and three workflows. Advisory comparisons against main and Part 1 each read 10 base and 11 head locks. Daily read 884 package/version pairs counting once per lock. Mobile’s 684 installed paths reduced to 653 pairs.

### GitHub Actions

I read the run metadata, attempt-one jobs and all 35 executed job logs for the three runs below. Durations are job completion minus start in UTC. Skipped jobs are excluded. The two code runs share `51163450`. The documentation push is `fc63e6b2`.

| Event and run | Jobs | Secret search | Security scans | Gate log |
|---|---|---:|---:|---|
| [PR 82, run of record](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327) | 16/16 passed | [11 s](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327/job/164288464970) | [9 s](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327/job/164288465003) | [Application checks passed](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327/job/164291822365) |
| [Code push](https://github.com/amthorn78/glow-dating-app/actions/runs/53055689553) | 16/16 passed | [10 s](https://github.com/amthorn78/glow-dating-app/actions/runs/53055689553/job/164288416163) | [15 s](https://github.com/amthorn78/glow-dating-app/actions/runs/53055689553/job/164288416180) | [Application checks passed](https://github.com/amthorn78/glow-dating-app/actions/runs/53055689553/job/164292111970) |
| [Documentation push](https://github.com/amthorn78/glow-dating-app/actions/runs/53057371321) | 3 passed, 13 skipped | [11 s](https://github.com/amthorn78/glow-dating-app/actions/runs/53057371321/job/164293852649) | Skipped | [Ordinary documentation: application jobs intentionally skipped](https://github.com/amthorn78/glow-dating-app/actions/runs/53057371321/job/164293940542) |

On the documentation push only Change scope, Secret search and Foundation gate ran. After the samples, both code scans logged 185 Python files, three workflows and 21 lock snapshots. Each history search reported nine findings with count-only scanner output.

On the PR, [API checks](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327/job/164288464922) reported 1,136 API tests, two skipped because the shallow checkout lacked A1’s comparison base. The script suites and both contract suites passed. [Mobile](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327/job/164288464886) ran `check`, `check:expo`, development export and rendered onboarding. The six database jobs, Stream proof, API artifact, API mobile smoke and browser journey passed. The local total counts the proof suite once.

The other PR jobs took 11 seconds for scope, 553 for Mobile, 202 for API, 76 for Stream, 19 for the artifact, 76 for smoke, 483 for journey and 3 for the gate. The database jobs took 432 seconds for ordering, 141 for identity, 379 for profile, 365 for discovery, 411 for chat and 403 for composed.

### Incremental monthly minutes if private

I counted all [December 2026 Foundation runs](https://api.github.com/repos/amthorn78/glow-dating-app/actions/workflows/365084524/runs?created=2026-12-01..2026-12-31&per_page=100) by creation date UTC, paginating through runs 1532–2180. The 649 distinct runs were 478 pushes and 171 pull requests, all first attempts. A push and a PR on the same head consume separate jobs.

[GitHub rounds each hosted job up to a whole minute](https://docs.github.com/en/actions/how-tos/monitor-workflows/view-job-execution-time). For planning I allow one Linux minute for each of the two measured jobs and one for each daily job. The daily estimate uses a local cold run of 4.5 seconds and assumes checkout and downloads fit within that minute. No hosted daily duration exists yet.

| Additional job | December workload used | Minutes |
|---|---|---:|
| Secret search | One per trigger, conservatively including four cancelled runs with no jobs | 649 |
| Security scans | Mobile as the historical full-scope indicator, 293 successes + 3 failures + 59 cancellations. Excludes 290 skips and the four unclassified runs. | 355 |
| Daily advisories | One per calendar day | 31 |
| **Incremental planning total** | **Before included allowances, excluding pre-existing jobs** | **1,035** |

Counting only runs that created jobs lowers that estimate to 1,031 minutes. Treating all four unclassified triggers as full scope instead gives 1,039. Cancellations may reduce usage. Each job crossing another minute adds a rounded minute. These estimates cover the new jobs only.

## Acceptance checks and reversals

| Check | Evidence and outcome |
|---|---|
| 1 · Four decisions | [Decision tests](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L42-L63) and [lock comparisons](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L217-L260) plus disposable copies. Listed history and code findings passed, unlisted ones failed. A new unlisted advisory failed, a carried one in another lock did not block a change, and daily rejected an unlisted advisory. |
| 2 · Acceptance list | [Validation cases](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L57-L126) and [multiline matches](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L261-L299). An entry without a reason, a stale or duplicate match and 31 days where 30 applied failed. Another ID of the same advisory matched. Expiry passed on a change and failed daily. Both a later-line edit and a second copy of the accepted SQL failed in disposable files. |
| 3 · Samples | [Coverage and silence cases](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L300-L321), [nested settings](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L353-L377) and the mobile test. Making any of the four scanner samples silent failed its command. Missing or excluded inputs failed coverage. The real tool trials below confirmed the configuration checks. |
| 4 · History and output | [Output tests](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L322-L352) and disposable history trials. All 15 synthetic kinds matched in code and three document forms. Each result was checked for absence of the value, rule, commit and file. A harmless marker appeared once in a merge-only change and zero times on an unrelated branch. The public wrapper also handled failure and crash cases. No generated secret was committed. |
| 5 · Packages and suites | The Part 1 table, [14-job dependency run](https://github.com/amthorn78/glow-dating-app/actions/runs/53044752013), local totals and [16-job integrated run](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327) cover the locks, proofs, contracts, app, Expo and server. The integrated API result includes the manager’s test and the two skips described above. |
| 6 · First run | The 67 decisions above reconcile with [the list](../../../security/accepted.toml). Both full runs passed with that list. |
| 7 · Time and cost | The two code runs and the documentation push supply the measured durations. The December estimate is 1,035 additional minutes including the estimated daily job. |
| 8 · Gate | [Full scope](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327) and [documentation](https://github.com/amthorn78/glow-dating-app/actions/runs/53057371321) produced the required jobs and exact closing lines. The offline reversals below exercise both outcomes. |
| 9 · Browser install | The DM-97 review above led to 35 minutes for the job and 12 for the first install. The [Mobile steps](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327/job/164288464886) passed on the first install. |

### What the reversal checks covered

- The gate proof checks all 15 dependencies in order, the tuple of 13 conditional jobs and the separate Secret search assertion. Both correct combinations passed. All 84 one-job wrong results failed with the expected message, including failure, cancellation and skip of Secret search in each mode.
- In a disposable clone of L, removing either new job from the needs list, removing the Secret search assertion or dropping Security scans from the tuple each failed the proof. Skipping the scan inside the loop tripped its structural assertion. Omitting the scan at execution failed six subtests. Restricting Secret search to full scope failed three. Restoring the workflow passed.
- Each scanner failed when its sample no longer produced the required finding. Inline suppression did not silence Ruff or the workflow check. The scanner passed tracked files by name with its own Ruff config, `--ignore-noqa` and `--no-respect-gitignore`. Nested `pyproject.toml`, `ruff.toml`, `.ruff.toml` and `.gitignore` left the result unchanged. The [file checks](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L127-L145) and disposable trials rejected nested Gitleaks settings and ignore files, OSV settings, both zizmor YAML spellings, ESLint settings and its suppressions file.
- [Tool and lock tests](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L161-L216) rejected a bad download digest, corrupt cache, repeated lookup failure, partial reply, empty lock and unknown lock name. A supported lock at a new path was included. Changing only the list triggered comparison. The script checks package coverage even for clean versions.
- [App Manager 21](https://github.com/amthorn78/glow-dating-app/blob/fc63e6b2b090574545d12bb639ae82e3f509eda3/docs/planning/m12-security-scans.md#sessions) separately reported seven rejections in a disposable clone, covering a document marker both present and removed later, a credential-bearing address, an inline suppression, an altered listed query, reverted server packages, tool settings and an unpinned action. I did not repeat the manager’s trials.
- **Manager’s additional finding.** The workflow selector does not give local actions under `.github/actions/` to zizmor. I confirmed the directory has no tracked files at the PR code head. Review should decide how to cover it before introducing a local action.

### Limits and follow-up

The scanner, samples, settings, list and workflow can themselves change enforcement. Such changes receive full scope. Independent review should compare the complete workflow with trusted policy, inspect actual steps and recheck every decision. Static rules do not establish authorization, follow every alias or inspect a built native app. History rules can miss unstructured, unnamed or low-entropy values. An earlier broad rule also matched prose and expressions. Search before every push because a hosted result comes after publication.

The lock checks omit the Python, Node and npm runtimes and the server and database images. OSV coverage depends on published records. Bundle membership needs separate evidence. The checks provide no evidence of a deployed service.

[Daily advisories](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/.github/workflows/advisories.yml) has read-only contents, a ten-minute limit and a 05:37 UTC schedule on main with no manual trigger. After merge the manager should check the first run’s date, coverage and result, then check at startup and before each prompt. Treat a missing run or a result over two days old as a failure. Scheduling, notification delivery and the first hosted duration remain unverified.

## Manager verification of M12

App Manager 21, 31 December 2026 and 1 January 2027, in `Glow App - No Stream`. The code head is `51163450`.

**What was checked:**

- **The locks:** all ten compared entry by entry, `6d2281f` against `229d4b4`, with the brief's D8. They agree, and nothing else moved.
- **The hand-over:** `claude/m12` merged at `89eedfcc`, with every path outside Markdown byte for byte the same. The patch has the SHA-256 that its file gives, and the three files have the blobs that the session named.
- **Read whole:** the scanner, its tests, its settings and samples, the app's lint rules with their test, the workflow patch, and the list's 14 entries that are not about code.
- **Run here:** the four commands on the code head, all passed; the 49 tests of `scripts/`, before the last Markdown commit; and the test of OD-127 on the committed file.
- **Eight things planted in a throwaway clone:** the brief, "Sessions", has them. Seven failed as they should. An action of our own under `.github/actions/` passed.
- **The runs:** 53055694327, 53055689553, 53057371321 and 53053326425, job by job. The two API tests that skip in a shallow checkout skip on `main` too (53027803048), so M12 did not bring that.
- **The sums of the monthly estimate** and the count of 53 code entries with 63 places.

**What was not:** the reasons of the list's 53 code entries against their places; the 27 planted cases; the 260 runs behind the browser's limits and December's counts of runs, which are the session's; whether the four packages that stay are in a bundle, which is the Dev Manager's (DM-153); and any of the local suites again. The exact-head review reads the entries, one by one.

## Exact-head review of M12

By a new session, which Nathan started on 1 January 2027 and whose report he relayed the same day. It read the code head `51163450` at `bbcec0b8`, by [its prompt](../../ephemeral/2027-01-01-m12-review-prompt.md), revision 1. It used no sub-reviewer, and its model refused nothing.

**Verdict: changes requested. Nothing is blocking.** Merged as it is, M12 would add protection that `main` lacks. But something bad can still get past it unseen in five ways that fall in the correction classes (F1 to F5), and its own tests do not hold what it hands to the tools (F7). So a correction comes before the merge.

**No value that may be a real secret was found,** also under wider settings over the whole history, and no defect on `main` that this change leaves. What the report says of `services/api/tests/test_answer_time.py` stands on the private page under M12's row in Notion, as its prompt asks.

### What it confirmed

- **The gate** fails with either new job failed, skipped, cancelled or missing, on both kinds of change.
- **Nothing gets out.** Each outcome of the secret search that it ran through the step's own text shows a count or "unavailable", and no value, place or error: found, not found, a stale entry, a wrong sum, no network, broken settings and a shallow history among them.
- **All 67 entries are true at the head,** each place opened. The nine values in the history are made up. None of the four packages that stay on the list is in the Android, iOS or web bundle.
- **The locks moved exactly as the brief's D8 says,** and the 18 changed entries of npm's and the 19 of Python's are what their registries serve.
- **The re-runs pass:** the four commands on Python 3.12, 3.13 and 3.14; 49 tests of `scripts/`; the API's 1,136; the proofs' 539 and 648; the app's 2,410 with `check:expo`; the contracts' 1,177 and 66. More than twelve of this record's reversals ended as recorded.
- **The hosted runs** are as this record says. Codex's two answers on the pull request are refusals for its usage limits (OD-100).

### Findings, and the manager's check of each

App Manager 21 tried each on throwaway clones of the code head, with values drawn at random and never printed. Each holds.

| Finding | What it is | The manager's own check | Where it goes |
|---|---|---|---|
| **F1** | A secret beside its name is not seen in a document when it is hexadecimal or a UUID, as R2's and Railway's are. Such text cannot reach the rule's line for randomness. The scanner's own samples are drawn so that they always do | Of 200 drawn values each, none was seen in any of the three document forms. Of 200 passwords of 32 letters, 152 were seen in code and 115 in a table | The correction; DM-155, question 2 |
| **F2** | Gitleaks brings its own list of skipped paths, and our rules inherit it: npm's locks, pictures, fonts, PDFs, and any path with `gitleaks.toml` in it | Five places tried through the script: all pass with the count at nine. **One thing more:** Gitleaks never reads the settings file that it is given, so the correction hands it a copy | The correction; DM-155, question 2 |
| **F3** | A push is compared with the push before it. The one that brings an old package fails, and the next one says "no advisory lookup required" and passes | The same on a clone that took the code head for `main`. Compared with that, the second push fails too | The correction |
| **F4** | The app's security rules reach `src/` alone, and skip any name with `.test.` or `.spec.` in it | `eval` passes in six such files. By the review all bundled code is under `src/` today | The correction |
| **F5** | An action of our own is never given to zizmor, and written as `$/.github/actions/…` its use rings nowhere | The same. Given the file, zizmor finds both planted faults | The correction |
| **F6** | For 19 of Ruff's 51 entries the tool marks a name alone, such as `subprocess.run`. The entry then goes on covering that call with any other argument | Five changed uses tried: none rings. 19 of 51 counted by script | DM-155, question 1: the form is the Dev Manager's (DM-153, CO8) |
| **F7** | 30 of 73 deliberate breaks of the scanner leave its 17 tests green, most of them in the arguments handed to the tools | 20 breaks tried, most of them the report's: 17 pass unseen | The correction, in tests |
| **F8** | Sentences stronger than the code: in the CI policy, in the brief (D1, D2, D3 and check 4), in this record (the `secrets` row and check 4), a comment in `services/api/requirements.in`, and the pull request's description | Read against the code: each is so | The policy's by DM-155, question 4; the pull request's is mended; the others with the correction |
| **F9** | Smaller limits, below | An address without a user name passes, and so does `permissions: write-all` for a whole workflow that has one job | DM-155, questions 2 and 3; the rest is carried |

**Its answers to the manager's two questions:** a local action is a hole to close now, by giving every `action.yml` and `action.yaml` to zizmor; and the digest of a workflow finding is right for the two entries there are, since the places that it covers are the step itself.

### Limits that stay, written down

As the correction C1 leaves them (the brief, revision 5; [DM-155](../../continuity/dev-manager/reviews/2027-01-01-dm-155-m12-review-correction.md)).

- **Forms of a secret that nothing sees:** a value without its name, or split over two lines; one beside a name that the brief's D9 does not list, such as `PWD` or one that ends in `KEY` alone; `Authorization: Bearer`; a value under 32 characters in a document; text that is compressed or in UTF-16; a file's, a branch's or a tag's name; a commit's message, and the text of a pull request; and, in a path that Gitleaks skips by itself, a key that has a form of its own but stands without its name.
- **Code that no tool is given:** the shell and Node scripts of `scripts/`, the `Dockerfile`, Python without its ending, a notebook, and a test's module that server code would import. None of these is in the image that P03 builds.
- **Workflows:** `pip install <name>`, `npx <name>` and a script piped into a shell ring at no setting of zizmor. Nobody checks that an action's commit is its release's.
- **Advisories:** a lock under another name, such as `constraints.txt`, is not seen. A second copy of a listed package passes, and so does a lock entry from another host.
- **The scans run on the runner image's own Python.**
- **What a listed text is built from elsewhere,** such as a fragment handed to a listed SQL text, and what is done later with what a listed call gave back, such as a `Path` that is kept in a variable, is read in review alone.

They are carried to the next change to the scans ([the carried items](../../planning/carried-to-later-items.md)).

**Not read or run by the review:** the governing Markdown as rules; the database suites, the rendered tests and the journey, for which CI's runs stand; the 27 planted cases and the 260 runs behind the browser's limits, of which it checked the one that the limits rest on; `npm audit`; and a cancelled run with the new jobs, since none exists yet.

**The manager's trial of the corrections together** (F1 to F6, and zizmor's stricter setting), on a clone and not for use as it is. On its final state the four commands and the app's lint pass on Python 3.14 with nothing planted, and every gap of F1 to F6 rings when it is planted again, through the script or the workflow's own step; for F4 through the app's lint. 48 of the 49 tests of `scripts/` pass, and one of the scanner's needs the settings files in its folder. It is 158 lines by the count of the manager workflow's step 6, 54 of them in the list. Two more made-up values of the history then ring, and get an entry each. **On the runner's Python 3.12 its `static` stops** (the Dev Manager, DM-155, CQ1; AM21-06): it cut the files with Python's own parser, which cannot read 14 of the server's. **A second trial, in the forms of DM-155,** passes on 3.12, 3.13 and 3.14. Every gap of F1 to F6 rings on it through 3.12, or through the app's lint, and so do the two that DM-155 found: a changed query below a comment with a form feed or a U+2028, and a page of the app that is named like a test. It is 239 lines, 54 of them in the list. The API's 1,136 tests (with OD-127's in its new form), the database proof's 539 offline ones and the app's whole check pass on it. One of the scanner's own 17 tests has to change.

**Two runs on `bbcec0b8`,** the commit that holds the review's prompt: [53061784042](https://github.com/amthorn78/glow-dating-app/actions/runs/53061784042) (event `pull_request`), sixteen of sixteen jobs; and 53061778099 (event `push`), documentation alone, three passed and thirteen skipped.
