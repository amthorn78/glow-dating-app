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
| `secrets` | Gitleaks 8.30.1 reads the history reachable from HEAD, including remerge diffs and Markdown. Since C1 it does so twice: by its own rules, which skip whole paths (npm's locks, pictures, fonts, PDFs, and any path with `gitleaks.toml` in it), and by ours, which skip none. Before C1 both sets skipped those paths, so this row's "full history" did not hold. Unexpected or missing fingerprints fail. CI emits only a count or an unavailable result. Every Gitleaks run used `--redact=100`. |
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
| 4 · History and output | [Output tests](https://github.com/amthorn78/glow-dating-app/blob/51163450a14d63a0f47e75fb509b2ead59076b5a/scripts/test_security_scan.py#L322-L352) and disposable history trials. Since C1 all 15 synthetic kinds match in code and three document forms in the form that each really has, and one in a path that Gitleaks skips by itself. Before C1 they matched only as this session drew them: in a document a hexadecimal value or a UUID beside its name was not seen, and a password of 32 letters only most of the time. Each result was checked for absence of the value, rule, commit and file. A harmless marker appeared once in a merge-only change and zero times on an unrelated branch. The public wrapper also handled failure and crash cases. No generated secret was committed. |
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

By a new session, which Nathan started on 1 January 2027 and whose report he relayed the same day. It read the code head `51163450` at `bbcec0b8`, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-review-prompt.md), revision 1. It used no sub-reviewer, and its model refused nothing.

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

As the corrections C1 and C2 leave them (the brief, revision 8; [DM-155](../../continuity/dev-manager/reviews/2027-01-01-dm-155-m12-review-correction.md) and [DM-156](../../continuity/dev-manager/reviews/2027-01-01-dm-156-m12-c1-review.md)).

- **Forms of a secret that nothing sees:** a value without its name, or split over two lines; one beside a name that the brief's D9 does not list, such as `PWD` or one that ends in `KEY` alone; `Authorization: Bearer`; a value under 32 characters in a document; text that is compressed or in UTF-16; a file's, a branch's or a tag's name; a commit's message, and the text of a pull request; and, in a path that Gitleaks skips by itself, a key that has a form of its own but stands without its name.
- **More of the same,** found by C1's review (C1R-3), by the Dev Manager (DM-156, CR1) and by C2's session: a value on another row than its name, as `name:` and `value:` stand, or where Ruff's formatter puts a long one in the server's code; one more than 20 characters behind its name, such as `NAME: str = Field(default="…")`; 40 hexadecimal characters with words before them, which look like a commit; one or two in a thousand of the URL-safe tokens; a value with a `/` in it, such as base64, unless it stands right behind `=`, `:` or `|`, or 32 signs stand unbroken in it; one in front of its name, as in `printf %s … | gh secret set NAME`; one whose signs are escaped, as `printf %q` or Markdown writes them, in part; a real password inside a placeholder's brackets in an address, such as `<…>` or `${…}`; in a path that Gitleaks skips by itself, an AWS key or a private key with its name beside it, and a key whose file later gets an ordinary name; what a merge of three branches or more itself brings; and an address with a placeholder for its host, or with none.
- **Code that no tool is given:** the shell and Node scripts of `scripts/`, the `Dockerfile`, Python without its ending, a notebook, and a test's module that server code would import. None of these is in the image that P03 builds.
- **Workflows:** `pip install <name>`, `npx <name>` and a script piped into a shell ring at no setting of zizmor. Nobody checks that an action's commit is its release's.
- **Advisories:** a lock under another name, such as `constraints.txt`, is not seen. A second copy of a listed package passes, and so does a lock entry from another host.
- **The scans run on the runner image's own Python.**
- **An entry holds the uses of an import only where Ruff marks a name alone,** as at `import httpx` or `from pathlib import Path`. For `import httpx as h`, `from httpx import get`, `from httpx import *` or `from pathlib import Path as P` it marks the import, and a later use passes unseen. At `from pathlib import *` it marks nothing at all; the server's ordinary lint refuses a star import where no `noqa` silences it, and `scripts/` has no such lint. **An entry for a decorator** holds its line, and not the function below it, so the mark can move to another one. **Inside a t-string** Python 3.12 sees no name. No entry has such a form. At C1's head none of the 185 files has such an import of a watched module, a listed name in a decorator, or a t-string. C1's session found the first and the last of these.
- **What a listed text is built from elsewhere,** such as a fragment handed to a listed SQL text, and what is done later with what a listed call gave back, such as a `Path` that is kept in a variable, is read in review alone.

They are carried to the next change to the scans ([the carried items](../../planning/carried-to-later-items.md)).

**Not read or run by the review:** the governing Markdown as rules; the database suites, the rendered tests and the journey, for which CI's runs stand; the 27 planted cases and the 260 runs behind the browser's limits, of which it checked the one that the limits rest on; `npm audit`; and a cancelled run with the new jobs, since none exists yet.

**The manager's trial of the corrections together** (F1 to F6, and zizmor's stricter setting), on a clone and not for use as it is. On its final state the four commands and the app's lint pass on Python 3.14 with nothing planted, and every gap of F1 to F6 rings when it is planted again, through the script or the workflow's own step; for F4 through the app's lint. 48 of the 49 tests of `scripts/` pass, and one of the scanner's needs the settings files in its folder. It is 158 lines by the count of the manager workflow's step 6, 54 of them in the list. Two more made-up values of the history then ring, and get an entry each. **On the runner's Python 3.12 its `static` stops** (the Dev Manager, DM-155, CQ1; AM21-06): it cut the files with Python's own parser, which cannot read 14 of the server's. **A second trial, in the forms of DM-155,** passes on 3.12, 3.13 and 3.14. Every gap of F1 to F6 rings on it through 3.12, or through the app's lint, and so do the two that DM-155 found: a changed query below a comment with a form feed or a U+2028, and a page of the app that is named like a test. It is 239 lines, 54 of them in the list. The API's 1,136 tests (with OD-127's in its new form), the database proof's 539 offline ones and the app's whole check pass on it. One of the scanner's own 17 tests has to change.

**Two runs on `bbcec0b8`,** the commit that holds the review's prompt: [53061784042](https://github.com/amthorn78/glow-dating-app/actions/runs/53061784042) (event `pull_request`), sixteen of sixteen jobs; and 53061778099 (event `push`), documentation alone, three passed and thirteen skipped.

## C1 (1 January 2027)

The correction of the exact-head review's findings and of DM-155's, by a new implementation session, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c1-prompt.md), revision 1, at `b21ebe5d5dc5ad53d99dbca35ccc7e027a5b34cd`. Branch `claude/festive-turing-17o0nh`, the session's own. Code head `117225b519c05b947bee2b7d162bfbe03167486b`, six commits, one for each part.

**Where it ran:** `Glow App - No Stream`, no name of HDE's, Stream's or a provider's present; AWS and GitHub token names were (OD-76). Python 3.14.11, Node 24.19.0, npm 11.9.0; the scanner also on Python 3.12.3 and 3.13.18. Commands ran in an environment that begins empty, but for the start gate's first Git commands, the pushes and the reads of GitHub, which ran in the session's own shell. GitHub was read with `gh api`.

### The cases, at `51163450` and at the code head

Each planted alone on a throwaway clone and committed there; the scanner run through Python 3.12, the app's rules by `eslint .`, the workflow's step by its own text with GitHub's variables. Those marked + are this session's own.

| Row | Planted | Before | Now |
|---|---|---|---|
| 2 | The scanner's `subprocess.run`, the server's `os.execvpe` and the worker's handed the whole environment; the worker's given another program; `open` in `areas_source.py` with another name and mode; `httpx.get` and `Path(name).read_text()` beside their listed imports | 7 pass | 7 ring |
| 2 | + One more argument in a use of each listed name: 18 uses, in all 19 entries but the scanner's `urllib.request`, whose call rang before by another rule | 18 pass | 18 ring |
| 3 | A listed query changed below a comment with a form feed, with a U+2028, and + with a U+0085, and one with the old text | 3 pass | 3 ring |
| 2, 3 | To pass: nothing planted; an unrelated function in a listed file; a comment above a listed call | Pass | Pass |
| 3 | + To pass: a comment with a form feed above an unchanged listed query | Rang | Passes |
| 1 | In the three forms of a document: R2's 64 hexadecimal characters; Railway's UUID | 2 pass | 2 ring |
| 1 | The same with a database's 32 letters | Seen 130 to 158 times of 200 | Rings, 200 of 200 |
| 1 | The same with Stream's 64 and a URL-safe token of 40: never open in this form | Ring | Ring |
| 1 | A named value in the app's `package-lock.json`, an `.svg`, a `.pdf`, a path with `gitleaks.toml` in its name, and `security/gitleaks.toml` | 5 pass | 5 ring |
| 1 | A named value in `security/gitleaks-own.toml`, which did not exist before | Rings | Rings |
| 1 | An address with a password and no user's name; a name in bold; `apiKey`; `PASSWD`; + such an address in an `.svg`; + a value that a later commit takes out | 6 pass | 6 ring |
| 1 | To pass: the history as it is; an address whose password is the word itself | Passes; rang | Both pass |
| 4 | `eval` in `lib/`, `App.tsx`, a script, a `.js` at the root, `src/x.spec.ts`, `src/x.test.helper.ts`, `rendered/`, `journey/`, `src/app/x.test.tsx`, + `src/x.test.ts` and + a settings file; an address without encryption in `src/app/x.test.tsx`, + `src/app/z.spec.ts` and + `lib/` | 14 pass | 14 ring |
| 4 | To pass: the app's 265 files; such an address in `src/x.test.ts` and in the Playwright settings | Pass | Pass |
| 5 | An action of ours with an unpinned one inside, used as `$/.github/actions/…`, + and as `action.yaml` in another folder; `write-all` for a workflow of one job, + and with the ending `.yaml` | 4 pass | 4 ring |
| 5 | + To pass: a pinned action of ours in a sound workflow | Passes | Passes |
| 6 | The server's old locks, then a second push of other code, on a branch | Passes | Rings |
| 6 | The same on `main`, where the first push rings | Passes | Passes, as meant |
| 6 | The same as a pull request; as the first push of a new branch | Ring | Ring |
| 6 | To pass, +: a second push with nothing old; a branch whose `main` has the old locks itself | Pass | Pass |

In a CI log each of the secret cases showed a count and nothing else. **The samples ran 200 times, and none missed.**

### The 19 entries with a new digest

The digests are the same, byte for byte, on 3.12, 3.13 and 3.14. Each reason was held against every line that its digest now holds. Fourteen stand as they were: `branch_cleanup.py` (3), `change_scope.py` (2), the scanner's `urllib.request` and `subprocess.run`, `discovery_fixtures.py`, `interactions.py`, `0006_area_table.py`, the `open` of `areas_source.py`, the server's and the worker's `os.execvpe`, and `smoke.py`. Five are written anew:

- **`container_smoke.py`, `subprocess.run`:** it named the image's inspection and the refusals; the first call also starts, probes, stops and removes the container.
- **The scanner's `Path`:** it said "reads", and one line moves a download into the cache. It also covers C1's new lines.
- **`glow_api/runtime.py`, `os.execvpe`:** it was silent on the environment, which that entrypoint hands on whole, after inherited connections are refused by name.
- **`chat_provider_stream.py`, `httpx`:** it spoke of the import alone; three lines that catch a transport error are held now.
- **`areas_source.py`, `Path`:** one line is a constant and takes no path from a caller.

The entries for code stay 53. With the two secrets, in `test_redaction.py` and `test_notifications_routes_offline.py`, the list has 69. Both values are plainly made up. The history gives eleven findings and no other.

### The breaks of the scanner (row 7)

40 breaks, each on a copy and through 3.12: every one of the prompt's list, and some more. All are caught.

| Break | The test that fails |
|---|---|
| Gitleaks without `--ignore-gitleaks-allow`, `--redact=100` or the history's options | `test_the_command_of_the_search_for_secrets` |
| Gitleaks without its settings in either run; a run left out; the settings not copied | The same, and `test_the_search_runs_by_each_settings_file_from_a_copy` |
| Gitleaks without its error check; with no commit read | `test_a_search_that_did_not_read_everything_fails_in_either_run` |
| A shallow history; Gitleaks's samples not run | `test_the_search_refuses_a_shallow_history_and_runs_its_samples_first` |
| The samples not run: Ruff, OSV-Scanner; zizmor | `test_missing_files_and_silent_samples`; `test_silent_workflow_sample` |
| zizmor without `--offline`, `--no-config`, `--no-ignores` or its stricter setting; an ignored finding | `test_the_workflow_check_runs_offline_and_strictly` |
| OSV-Scanner without `--no-ignore` or `--config` | `test_the_command_of_the_search_for_advisories` |
| A link, on disk or in Git | `test_a_link_or_a_missing_file_is_refused` |
| The server, `scripts/`, either ending of a workflow or an action of ours not selected | `test_which_files_are_selected_and_which_are_not` |
| Rows by `splitlines` | `test_rows_end_at_line_feeds_alone` |

**Reversals of Parts 1 to 4,** 19 more, each correction taken back by itself on a clone: all fail. The scanner's own tests catch each of our three rules, the address without a user's name, the name in bold, the three new names, the samples' forms and the push compared with `main`. The app's test catches the files outside `src/`, names like a test's, `src/app`, and the one form that is left out. `static` catches the old digests and each of the three mends, and `secrets` each new entry and the exception for the word `password`.

### Checks

- **Nothing planted:** `secrets`, `static`, `daily` and `advisories --base baa30bb2…` pass on 3.12, 3.13 (with an empty tool cache) and 3.14. The trusted classifier from `main` gives `"full": true`; the twelve paths are owned ones.
- **Suites,** from hash-locked installs: `scripts/` 65 (the scanner's 33, on 3.12 and 3.13 too); the API's 1,136, with `ruff check`, `ruff format --check` and `mypy`; the database proof's 539 offline ones; the app's `npm run check` with 2,413 unit tests, and `check:expo`. The proof was first run without `GLOW_ENV=test` and three tests stopped; by CI's own command all pass.
- **`test_answer_time.py`:** these answers come within a limit. Ten runs on the locked versions passed; the slowest answer that counted took 0.0005 s.
- **Size,** outside Markdown and tests: 267 lines added and 168 removed, 435, where the manager's copy had 239. 102 of them are the list's. The rest of the difference is mostly moved text: the search's body inside a loop over both settings files, and the app's three forms named once for two uses.
- **The run of record:** [53082039154](https://github.com/amthorn78/glow-dating-app/actions/runs/53082039154) (event `push`, first attempt, on the code head): sixteen of sixteen jobs, "Application checks passed". Secret search took 12 seconds and says eleven findings; Security scans took 18 and read 185 Python files, three workflows and 21 locks. **It shows the correction of F3 on GitHub itself:** the step was given the push before, `c42ba0f1`, from which no lock differs, and compared with `main` all the same. The only run before it, 53080806106 on `c42ba0f1`, passed too.

### What this session decided by itself

- What a run says: a line `Ended` with the old digest and both counts, then `Unlisted` with the new one. At C1's code head the text of its lines followed; since the addition below it names their rows alone.
- Both of a database's samples have a password of 32 letters. The one in a skipped path is R2's, in an npm lock.
- Three more tests than asked: our rules held by Python against names and addresses that no sample has; each tool's whole command held, and not single arguments; and the workflow step's text run for four kinds of event.
- The Playwright settings are named by their two file names, without a pattern.
- On `main` a push without one before it is still compared with `main` itself, as today.
- Names: the job "Published advisories", the group `daily-advisories`; `read_by` is "Claude M12 C1", and with "Dev Manager 11" for the two secrets.
- In `test_answer_time.py` all three answers have to be refusals, and the quickest one counts.

**Earlier tests changed:** `test_missing_files_and_silent_samples`, which now gets the settings files. No assertion of it or of any other changed, but for `test_answer_time.py`'s own form.

**What the sections above say that no longer holds:** 67 entries, and their numbers from 60 on; nine values in the history; 17 tests of the scanner; the app's rules as files under `src/` alone; zizmor given the workflows alone; and the local action as an open point.

### Found, and not built

- **An import under another name.** Ruff marks `httpx as h` or `Path as P` whole, which is no name alone, so an entry for it would hold the import and none of its uses. No entry is like that today. Whoever lists one has to know it.
- **A t-string** (Python 3.14): 3.12's tokenizer sees no name inside it, so such a statement is not held there. None stands in the code.
- **A run printed the text that Ruff marks,** for `S105` and its like the very value beside a name such as `password`. Closed by the addition below.

**Two slips, neither in public.** The first form of Part 2's commit held two addresses in a test that our new rule rings at; the search before the push found them, and the commit was mended before it was pushed. And while reading the two made-up values, this session's own terminal showed the one of `test_redaction.py`, since a mask did not cover its dots.

**Limits:** the run of record is of a push; the pull request's, the daily run and its new group have not run. Nothing was run on the old versions of the packages, which the manager does for `test_answer_time.py`. The contracts' suites, the chat proof, the database suites, the rendered tests and the journey ran on GitHub alone. The open question, whether a run should print that text, is answered: it prints none (the addition).

### The addition

One commit more, `6ffb1882605be1ed38e3e8a6949929d588e927a7`, on `4326cbfb36b69e6ffbca7dad675802fcd33f686b`, by the same session in the same environment (1 January 2027; the brief, revision 6: D3, D7, check 4).

- **What a run says now.** A line `Unlisted` has the tool, the rule, the file, the rows, the digest and the count, and no text of the code, in CI and outside it, for Ruff and for zizmor: `Unlisted ruff S603 'marked.py' rows 4-5, 8 digest … count 2`. `Ended` is as it was. The same rows are named once, and a text that ends at a line feed does not name the row below it.
- **The list's head** says which entries hold less than they seem to: one for an import that Ruff does not mark by its name alone, and one for a decorator. Tried again: Ruff marks `import httpx` by its name, and the four other forms with more. No entry and no digest changed: 69 entries, 53 of them for code.
- **The test,** `test_a_run_names_rows_and_prints_no_text_of_the_code`: values drawn as it runs, as a default, as an argument, in a variable and inside a statement of a listed name, and one in a workflow finding of two places. It failed on `117225b5`'s scanner, and its message holds no value then either. One earlier test changed, `test_a_run_that_ends_an_entry_says_what_comes_in_its_place`, in its three lines on the text. The scanner has 34 tests now, and `scripts/` 66; they pass on 3.14, and the scanner's on 3.12 and 3.13 too. Of 42 breaks none passes unseen.
- **On a throwaway clone,** the same four places in `worker_runtime.py` and a value in a workflow, by the real tools: at `117225b5` `static` printed all five, and now none, with `CI=true` and without it. Each rings with its rows. `secrets` sees none of them, since they are short.
- **Nothing planted:** `secrets` and `static` pass on 3.12, 3.13 and 3.14, `daily` and `advisories --base baa30bb2…` on 3.12.
- **Size,** outside tests and Markdown: 10 lines added and 7 removed.
- **The run:** [53085940626](https://github.com/amthorn78/glow-dating-app/actions/runs/53085940626) (event `push`, first attempt, on that commit): sixteen of sixteen jobs, "Application checks passed". Secret search took 16 seconds and says eleven findings; Security scans took 16 and read 185 Python files, three workflows and 21 locks.
- **What stays:** the digest is printed, since an entry needs it. A short or common password can be guessed from the digest of its text alone. That matters only where somebody sees a log and not the code.

## Manager verification of C1

App Manager 21, 1 January 2027, in `Glow App - No Stream`, on C1's code head `117225b519c05b947bee2b7d162bfbe03167486b`. The branch is merged by fast-forward. Between its code head and its last commit this record alone changes.

**C1 holds. One thing was added to it:** a run no longer prints the text of the code (below).

**Read whole:** the difference from `b21ebe5d`; the scanner with its new tests; the three settings files, of which `gitleaks-own.toml` is the Dev Manager's byte for byte; each of the 19 reasons against every line that its digest now holds; and C1's own section above. All twelve paths outside Markdown are owned ones.

**Run here,** on throwaway clones and in an environment that begins empty:

| What | Result |
|---|---|
| `secrets` and `static` on Python 3.12, 3.13 and 3.14; `daily` and `advisories` on 3.12; nothing planted | Pass: 11 findings, 185 Python files, 3 workflows, 21 locks |
| The 65 tests of `scripts/` on 3.14, and the scanner's 33 on 3.12 | Pass |
| 39 cases through the script on 3.12, each planted alone: the review's, DM-155's and the manager's own | 34 ring. Five have to pass, and do |
| The workflow's own step, as the first push of a branch, a later one, a push to `main` and a pull request, with the old locks planted | Rings, rings, passes as meant, rings |
| `eval` in eleven files of the app and an unencrypted address in four | 14 ring; the address in a test under `src/` passes, as meant |
| 36 breaks of the scanner, twelve of them in no list of C1's or of its prompt | Each is caught |
| The test of OD-127, the committed file (D8) | It holds |

**The runs,** job by job: [53082039154](https://github.com/amthorn78/glow-dating-app/actions/runs/53082039154) on the code head (event `push`, first attempt), sixteen of sixteen, "Application checks passed"; its step was given `c42ba0f1`, and compared with `main` all the same: the log names ten locks of the base and eleven of the head. And 53083259122 on the last commit, documentation alone: three passed, thirteen skipped.

**What a run prints** (C1's open question). Neither the value nor any other text, whatever the rule, in CI and outside it. The brief says so already: a finding in the code is printed "with its rule, file and line" (D7), and "no secret is printed" (check 4). It was the prompt that asked for the text (AM21-10). Tried at C1's head: four made-up passwords of twelve small letters in the server's code, as a default, as an argument, in a variable, and inside a statement of a listed name. `static` printed all four, and `secrets` saw none. Leaving out the password rules alone would have kept the fourth. C1's session has taken the text out, in the addition.

**Wider than C1 says: an import under another form.** C1 names `httpx as h` and `Path as P`. The ordinary `from httpx import get` is the same: an entry for it holds no later use. And an entry for a decorator does not hold the function below it. Both stand in "Limits that stay" above, and are carried: this is the reach of a tool, and no entry has such a form (OD-75, D-07).

**How the cases were before C1.** The brief and the prompt said that each passed unseen at `51163450`. That was too much (AM21-09). Of 200 draws each in a document, 107 to 153 passwords of 32 letters were seen there, 199 of Stream's form and all of the URL-safe one. C1's table above has it right.

**Not checked by the manager, and C1's own word:** the 200 runs of the samples; the 18 changed uses with one more argument; the 19 reversals; the local suites of the API, the proofs and the app, for which CI's run stands; and the digests' sameness on 3.13 and 3.14 beyond `static` passing there.

**The addition holds too** (code head `6ffb1882605be1ed38e3e8a6949929d588e927a7`; merged by fast-forward). Read whole: outside tests and Markdown ten lines are added and seven removed, in the function that prints and in the comment at the top of the list. No entry changes.

- **Planted again,** with `CI=true` and without it: the four passwords in the server's code, and one in a workflow. `static` names their rows and prints none. Before the addition it printed the one in the workflow as well.
- **As before the addition:** the static cases and the workflow's own step come out the same. The four commands pass, and so do the 66 tests of `scripts/` on 3.14 and the scanner's 34 on 3.12 and 3.13.
- **42 breaks of the scanner,** six of them in what a run says: each is caught.
- **The runs,** job by job: [53085940626](https://github.com/amthorn78/glow-dating-app/actions/runs/53085940626) on the code head (event `push`, first attempt), sixteen of sixteen, "Application checks passed"; and 53087088204 on the record, documentation alone. **Pull request 82's run** on `4326cbfb`, with C1 and before the addition: [53085285551](https://github.com/amthorn78/glow-dating-app/actions/runs/53085285551) (event `pull_request`, first attempt), sixteen of sixteen, "Application checks passed". There the step compared with `main`, the pull request's base.
- **What its session found** is right, and a limit: a short password can be guessed from the digest of its text alone. Whoever can read the log can read the code today.

## Exact-head review of C1

By a new session, which Nathan started on 1 January 2027 and whose report he relayed the same day. It read the code head `6ffb1882605be1ed38e3e8a6949929d588e927a7` at `abfad6cd`, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c1-review-prompt.md), revision 1, on DM-155's terms (CQ5). It used no sub-reviewer, and its model refused nothing.

**Verdict: changes requested. Nothing is blocking.** One finding falls in a correction class (C1R-1), and the review recommends to mend it before the merge. Merged as it is, M12 would still be better than what `main` has.

**No value that may be a real secret was found,** and no defect on `main` that this change leaves. What the report says of `services/api/tests/test_answer_time.py` stands on the private page under M12's row in Notion, as its prompt asks.

### What it confirmed

- **F1 to F9 and the two ways of CQ7** are closed or carried, but for F1 in the ways of writing of C1R-1.
- **Nothing gets out.** 29 made-up passwords in the server's code, 13 in workflows and actions, one in an entry that ends, and a failure of each tool: no value in any output, in CI or outside it.
- **The 21 new or renewed entries** are true of every line that they hold, with the right count and day. The two values in the history are made up.
- **An entry covers what it says.** Of 29 changes that have to ring 26 do. The other three take intent: a full-width letter in a name, twice, and `globals()["Path"]`. The digests are the same on 3.12, 3.13 and 3.14 for 5,256 names in 428 files.
- **The workflows:** each kind of push compares with what it should, and none of 150 wrong results passes the gate. What zizmor's stricter setting raised at 23 ordinary additions can all be mended.
- **The app's rules** hold for all 265 code files.
- **The tests** catch every break that C1's row names, and all 29 of this record's that it tried. Of 108 breaks of its own they miss 46, most of them in checks that can only fail (C1R-2).
- **The re-runs pass:** the four commands with an empty tool cache; 66 and 34 tests; the app's 2,413 with types and lint; the scanner's samples 300 times.
- **The hosted runs** are as this record says, 53089785534 and 53089779246 on `abfad6cd` with them (below).

### Findings, and the manager's check of each

App Manager 21 tried each on throwaway clones of the code head, with values drawn at random and never printed. Each holds.

| Finding | What it is | The manager's own check | Where it goes |
|---|---|---|---|
| **C1R-1,** should fix, a security boundary | Eight of D9's fifteen kinds have no form of their own. For them a named secret passes unseen in common ways of writing code: `NAME: str = "…"`, `NAME: Final = "…"`, `os.environ["NAME"] = "…"`, `NAME = b"…"`, `NAME = ("…")`, and TypeScript's `const NAME: string = '…'`. In a document, behind "is" or "to", Django's key passes and the URL-safe tokens do in part | The eight kinds in 56 ways, 25 draws each: every value is seen in 20 ways, some are in 13, and none in 23, those that the review names among them. 33 strings in `services/api` and 16 in the proofs are typed constants | The correction C2; the lines are the Dev Manager's (DM-156, question 1) |
| **C1R-2,** should fix, tests alone | Some checks can be broken with every test green: the Secret search step's text, and the call of `check_names` | Nine breaks: seven leave all tests green. The step always passes; it lets errors out; it shows all output; `check_names` is not called; several merge bases, a tool's exit code, and Ruff's errors are not read | C2, as tests |
| **C1R-3,** nit | The written limits are not complete | Six planted through the script, and the ways of writing among them in the table of C1R-1: each passes unseen. The history has no merge of three or more | "Limits that stay", above; carried; one sentence of the brief's D9 (DM-156, question 5) |
| **C1R-4,** nit | A local run says too little | In a shallow clone "Secret findings: unavailable", and no reason. Of an entry that matches nothing, the count alone | C2 (DM-156, CR3) |
| **C1R-5,** nit | A placeholder in an address rings: `<password>`, `***`, `${DB_PASSWORD}` | All three ring | With C1R-1 |
| **C1R-6,** nit | Words: a comment on rows, one on the t-string, and a test's name that says more than it holds | Read: so | The comment on rows in C2; the rest carried |

**Its answers to the manager's two questions:** it is right to carry what an entry for some imports and for a decorator does not hold, since to list the first one is a full-scope change, and the comment stands at the top of the list. And the rule on an unbroken run of 32 does not ring too often: in 602,081 added lines of the history no name stands within 20 characters before such a run.

**The manager's trial of C2,** on a clone and not for use as it is: three lines of `security/gitleaks-own.toml`, two samples and a few lines of the scanner, 21 lines by the manager workflow's count. The four commands pass on 3.12 with nothing planted, `secrets` on 3.13 too. The 66 tests of `scripts/` pass, and none has to change. The ways that the review names ring through the script, and placeholders no longer do. The samples ran 300 times, and none missed. On the history the wider rules find the eleven that the list has, and no other.

**The Dev Manager settled it in another form** ([DM-156](../../continuity/dev-manager/reviews/2027-01-01-dm-156-m12-c1-review.md), CR1 to CR3): four rules, and no list of what may stand between a name and its value. App Manager 21 built C2 once more on a clone, with both files cut from the report by script, and tried the report's claims before the words went into the brief:

| | Now | The manager's lines | The Dev Manager's rules |
|---|---|---|---|
| The eight kinds in 56 ways, 25 draws each: every value is seen, some are, none is | 21, 12, 23 | 34, 20, 2 | **51, 3, 2.** In each of the three one value of 200 was missed |
| **What rings for nothing:** this repository's history | The three that the list has | The same three | The same three |
| 4,304 other files of Glow's that are not public; counts alone | 52 | 25 | 25 |
| The server's installed Python packages | 40 | 42 | 62 |
| React Native's own package | 8 | 11 | 10 |

- **The two ways that none sees** put the value on another row than the name.
- **35 lines by the tool itself,** the names, the distance (20 characters ring, 21 do not), a commit's SHA behind words and right behind a name, placeholders and random values in an address: each rings or stays silent as the report says. Of 5,000 drawn values each, 4,996 of Django's key and 4,991 of a URL-safe token are seen in a way that only the new third rule reads.
- **The sample that chance can miss** (CR2): the manager's own sum gives the same, one value in 5,121. Drawn without repeats the lowest randomness is 3.88, where Gitleaks's line for it is 3. Some hundred runs do not show such a chance, neither C1's 200 nor the manager's 300 (AM21-13).
- **The three test cases** (CR3): with the check that each stands for taken out, all tests stay green; in the mended form each case is then accepted, so its test fails.
- **On that clone** the four commands pass on 3.12 with nothing planted, `secrets` and `static` on 3.13 and 3.14 too. The 66 tests of `scripts/` pass on 3.14 and the scanner's 34 on 3.12 and 3.13, none changed. It is 31 lines by step 6's count.

**Runs on `abfad6cd`,** the commit that holds the review's prompt: [53089785534](https://github.com/amthorn78/glow-dating-app/actions/runs/53089785534) (event `pull_request`, first attempt) and 53089779246 (event `push`), each sixteen of sixteen, "Application checks passed". **Codex** completed its code review of that commit on 1 January 2027, 04:43:38 UTC: "Didn't find any major issues".

**Not read or run by the review:** the suites of the API, the proofs and the contracts, the database suites, the rendered tests and the journey, as its prompt allows; and the 48 entries that did not change. Of the 46 breaks that no test catches it ran twelve through the real commands, and judged the rest by reading.

## C2 (1 January 2027)

The small correction of what C1's exact-head review and DM-156 found, by C1's session, from [its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c2-prompt.md), revision 1, at `7180453a11122684141f8012915615d059606f06`. Branch `claude/festive-turing-17o0nh`. Code head `f5e9c046b5966776329d0494374ab26b62424330`, five commits, one for each part.

**Where it ran:** `Glow App - No Stream`, no name of HDE's, Stream's or a provider's present; AWS and GitHub token names were (OD-76). Python 3.12.3, 3.13.18 and 3.14.11. Commands ran in an environment that begins empty, but for the fetches, the pushes and the reads of GitHub (`gh api`).

### What rings now, and what no longer does

Through the script itself, `CI=true`, Python 3.12, each planted alone with a drawn value on a throwaway clone. Those marked + are this session's own.

| Planted | At `6ffb1882` | Now |
|---|---|---|
| Stream's secret as a typed constant; a URL-safe token in `os.environ["NAME"] = "…"`; R2's key behind a dash in a document; + a password as bytes | 4 pass | 4 ring |
| An address with `<password>`, + and with `${DB_PASSWORD}` | 2 ring | 2 pass |
| To pass: a commit's SHA in "Secret search passed at …", + and in a table; nothing planted | Pass | Pass |

- **The rules and the samples** are the report's files, cut by script; both have the digests that the prompt gives. The history gives the same eleven findings, and no entry of the list ends.
- **The stand-in against the tool:** 2,000 lines of the new tests, with drawn values, went through Gitleaks too. None came out otherwise. The six tests of our rules ran 60 times, and none failed by chance.
- **A local run in a shallow clone** now says "Scan failed: shallow history" above its one line. In CI the one line stands alone.

### The tests

The scanner has 49 now, and `scripts/` 81. Each new one failed on the code or on the break beside it.

| Test | Fails on |
|---|---|
| `test_our_rules_see_a_named_secret_however_it_is_written`, `…know_the_names_of_a_secret`, `…tell_a_commit_from_a_secret`, `…pass_a_placeholder_in_an_address` | C1's rules; the new third rule or an exception taken out |
| `test_our_rules_reach_twenty_characters_behind_a_name` | C1's rules; a distance of 19 or 21 in either rule |
| `test_no_draw_of_amazons_sample_can_miss` | The sample drawn with repeats |
| `test_the_samples_stand_in_three_ways_of_code_and_three_of_a_document`, and the hidden samples of `test_the_samples_stand_in_each_form_and_in_a_skipped_path` | C1's samples; the samples of code in a document |
| `test_a_search_that_fails_says_why_outside_ci_alone` | No reason outside CI; one in CI |
| `test_any_other_error_says_nothing_of_itself` | Any error's words printed |
| `test_an_entry_that_matches_nothing_is_named_outside_ci_alone` | The entry not named; named in CI |
| `test_the_step_of_the_search_shows_one_line_and_fails_with_the_scanner` | The step always passes, lets errors out, or shows all output |
| `test_each_command_refuses_a_tools_own_settings_file` | `check_names` not called, in all four commands or in any one of them |
| `test_more_than_one_merge_base_is_refused`, `test_a_tools_exit_code_is_read`, `test_an_error_of_ruffs_is_read_in_either_run` | The check that each names |

**Earlier tests changed:** the three cases that the prompt names, in `test_empty_fields_and_dates` and `test_offline_or_partial_osv`. With its check taken out each is now accepted, and its test fails. Beside them the stand-in moved out of `test_our_rules_see_a_secret_by_its_name_or_in_an_address` into a helper, and two more samples are hidden in the test above. No earlier assertion changed. 31 breaks of C2's, each part taken back among them, and C1's 42: none passes unseen.

### Checks

- **Nothing planted:** the four commands pass on 3.12, `secrets` and `static` on 3.13 and 3.14. The 81 tests pass on 3.14, the scanner's 49 on 3.12 and 3.13 too. The trusted classifier gives `"full": true`; only owned paths changed.
- **Size,** outside tests and Markdown: 29 lines added and 8 removed, 37.
- **The run of record:** [53138462791](https://github.com/amthorn78/glow-dating-app/actions/runs/53138462791) (event `push`, first attempt, on the code head): sixteen of sixteen jobs, "Application checks passed". Secret search took 14 seconds and says eleven findings; Security scans took 15 and read 185 Python files, three workflows and 21 locks.

**What this session decided by itself:** a commit's SHA is held silent with backquotes and without them, in a sentence and in a table; the exit code is held at the function that all tools go through; an error in Ruff's list of files is held too; and the comment beside the samples speaks of "a line for randomness", since there are several now. Ruff's row behind a lone carriage return was tried again: it is the one that the script counts.

**What the sections above say that no longer holds:** three rules of ours, 61 files of samples in four forms, the scanner's 34 tests and the 66 of `scripts/`; and, in "Limits that stay", a dash, brackets or "is now" before a value, and escaped JSON.

**Found, and not built: a value with `/` in it, such as base64.** The new third rule takes the signs of the eight kinds that go by their name alone, and `/` and `.` are not among them. Of 300 drawn values of 32 bytes in base64, as a password's, 187 to 203 were seen as a typed constant, in `os.environ`, as bytes and behind a dash; all 300 in `NAME = "…"` and `NAME: …`. At `6ffb1882` none was seen in those four ways, so nothing got worse. It matters if a database's password is ever made that way.

**Limits:** the run of record is of a push; the pull request's has not run on this head. No suite but that of `scripts/` was run here; CI's run stands for the others.

## Manager verification of C2

App Manager 21, 1 January 2027, in `Glow App - No Stream`, on C2's code head `f5e9c046b5966776329d0494374ab26b62424330`. The branch is merged by fast-forward. Between its code head and its last commit this record alone changes.

**C2 holds.** Its own section above is right in each point that was checked, and it found a limit that nobody had named (below).

**Read whole:** the difference from `7180453a`, its tests with it. `security/gitleaks-own.toml` and the sample file are the report's, byte for byte. The list and Gitleaks's own settings are as they were. Outside Markdown only the four owned paths change, by 37 lines without the tests.

**Run here,** on throwaway clones and in an environment that begins empty:

| What | Result |
|---|---|
| The four commands on Python 3.12, `secrets` and `static` on 3.13 and 3.14 too, nothing planted | Pass; eleven findings |
| The 81 tests of `scripts/` on 3.14, and the scanner's 49 on 3.12 and 3.13 | Pass |
| The eight kinds in 34 ways, nearly all of them in neither the report's list nor C2's tests, by the script itself: Kotlin, Swift, Go, Rust, C#, a Dockerfile, a plist, `gh secret set`, a table with a column between, and more | At `6ffb1882` all eight were seen in 9 ways, some in 10 and none in 15. Now all eight are in 33. None is as `NAME: str = Field(default="…")`, where 23 characters stand between: D9's limit |
| Four forms of base64, 20 drawn values each, in six of these ways | All 80 seen right behind `=`. A typed constant in Kotlin, a sentence, `gh secret set` and a plist: 49 to 55 of 80, where at `6ffb1882` it was 20 of 80 in the sentence and none in the others. In `Field(…)` none |
| 20 ways in which a run ends or fails: a shallow clone, no network, a changed tool, a broken list, broken settings, a sample less, and more; in CI, outside it, and through the workflow's own step | In CI and through the step one line each time. Outside CI also the script's own words, and for an error that is no `ScanError` nothing more. A made-up value inside the broken file showed in none. One in a folder's name showed outside CI alone, where the script names a tool's own settings file in it |
| C1's 42 breaks again, and 54 of the manager's own of what C2 changes | C1's are all caught, and 48 of the 54 |

**The six that no test catches** hide nothing today, since the samples run through the tool each time, and the settings are held byte for byte: both new rules reaching over the end of a row; the third rule's line for randomness at 4.9; the second rule with a run of 40 where it is 32, and with the names that it had before C2; and the number of sample files not compared. None is in a correction class (D-07). They are carried.

**The open question: base64** is carried, by step 6 (b). None of the eight kinds that go by their name alone is made so, nothing got worse by C2, and a change to the rules is the Dev Manager's (DM-156, CR8). The brief's D9 names the limit since revision 8, and the delta review is asked whether that is right. **The manager had said more than the rules do:** in the text of pull request 82, and to Nathan, that a secret is now seen however it is written (AM21-14).

**The runs,** job by job: [53138462791](https://github.com/amthorn78/glow-dating-app/actions/runs/53138462791) on the code head (event `push`, first attempt), sixteen of sixteen, "Application checks passed"; and 53139668223 on the record, documentation alone: three passed, thirteen skipped. **Pull request 82's run** on `7180453a`, before C2: [53136415252](https://github.com/amthorn78/glow-dating-app/actions/runs/53136415252) (event `pull_request`, first attempt), sixteen of sixteen, "Application checks passed".

**Codex** reviewed `7180453a` on 1 January 2027, 12:11:49 UTC, and had two findings. Both were known, and C2 mends both: a named secret in a typed constant (C1R-1), and the sample that chance can miss (DM-156, CR2).

**Not checked by the manager, and C2's own word:** its 2,000 lines through the stand-in and the tool, where the manager ran 118, three times; its 60 runs of the six tests; and its 31 breaks.

## Delta review of C2

By a new session, which Nathan started on 1 January 2027 and whose report he relayed the same day. **It is not the session that reviewed C1, which CR8 names.** It built nothing of M12, of C1 or of C2 either, and it did each of the three things that CR8 asks for. It read the code head `f5e9c046b5966776329d0494374ab26b62424330` at `b284a36e`, by [its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c2-review-prompt.md), revision 1, in a fresh cloud container with no name of HDE's, Stream's or a provider's. It used no sub-reviewer, and its model refused nothing.

**Verdict: approve with nits. Nothing has to be mended before the merge.**

**No value that may be a real secret was found,** no defect on `main` that this change leaves, and nothing that a stranger could use. It did not read or run `services/api/tests/test_answer_time.py`, which C2 does not touch.

### What it confirmed

- **The rules and the samples** are section 6's, byte for byte.
- **The eight kinds in 100 ways of its own,** 25 draws of each kind in each way: every value is seen in 87 ways, where at `6ffb1882` it was 24; some in 4, where it was 27; none in 9, where it was 49. Of the nine, four put the value in front of its name (C2R-1), and five put it more than 20 characters behind. The line of 4.4 missed 21 of 20,000 URL-safe tokens of 40 signs. Of 32 signs, which none of the kinds has, it misses about 7 in 100.
- **What a run prints:** of 25 ways in which the search ends or fails the workflow's step printed one line each time, and no made-up value came out of it. Outside CI the reasons hold the script's own words alone, and at most the path of a tool's settings file.
- **Rings for nothing:** the history gives the same eleven. 251 lines of Glow's documents that name a secret and a short SHA were given a full one, and none rings. Of 73 ordinary lines that it wrote to provoke the rules 35 ring, where it was 13: most of the new ones are long names, digests, UUIDs and page IDs close behind a secret's name.
- **Nothing was opened** but what the prompt names, over about 120,000 random lines.
- **The tests:** 86 of its 110 breaks are caught, and every one that C2's prompt names, each by a test that names it. It found no new test that passes with the thing that it names broken.
- **The claims** of both sections above hold, but for C2R-4. **The re-runs pass.** In both hosted runs, 53138462791 and 53142504646, sixteen of sixteen jobs succeeded.

### Findings, and the manager's check of each

App Manager 21 tried each on clones of the code head, with values drawn at random and never printed. Each holds. All four are nits, and none is in a correction class.

| Finding | What it is | The manager's own check | Where it goes |
|---|---|---|---|
| **C2R-1** | Three ways past the search stand in no list of limits: a value in front of its name; one whose signs are escaped; and a real password inside a placeholder's brackets in an address, which rang before C2. So D9 and check 4 say more than the rules do | In front of the name: none of 240. Escaped: 53 of 150 of Django's key behind `=`, and none of Railway's behind a colon in Markdown. In brackets: none of 80, where at `6ffb1882` it was all | The brief, D9 and check 4, and the limits above; carried |
| **C2R-2** | New false alarms: "Secret search's head is `<SHA>`", "Secret search" in quotation marks before one, and a pinned action whose name ends in `token` | All ring, and did not before. No workflow of Glow's uses such an action | Carried |
| **C2R-3** | Tests: the fourth rule can be taken out whole with the scanner's 49 tests green; so can the line that names a new finding in a local run; and `continue-on-error` on the search step is caught by none | Each so: the 81 tests stay green, and for the third the gate's test does too. Without the fourth rule the real run fails, since three entries of the list then end | Carried |
| **C2R-4** | Words: C2's section speaks of the signs of fifteen kinds, where eight are meant; and D7 says that a local run tells why it could not search, which with no network it does not | Read: so | Mended, above and in D7 |

**Base64: right to carry,** by its judgement. Two forms that it tried: with `/` in the third rule the history rings at six more places, each of which would need an entry. A rule of its own, for letters, digits, `+` and `/` with the line at 4.4, rings at none there and at one in Glow's other files; it sees all values of 32 bytes and 88 in 100 of 24. The second is for the Dev Manager at the next change. **Its advice:** the secrets that Glow makes itself, such as the database role's password, are made as hexadecimal or URL-safe values. Then no rule is needed.

**The run on `b284a36e`,** the commit that holds the review's prompt: [53142504646](https://github.com/amthorn78/glow-dating-app/actions/runs/53142504646) (event `pull_request`, first attempt), sixteen of sixteen, "Application checks passed"; Secret search took 13 seconds and says eleven findings. **Codex** completed its code review of that commit on 1 January 2027, 13:07:04 UTC: "Didn't find any major issues".

**Not read or run by the review:** the suites of the API, the app, the proofs and the contracts, as its prompt allows; C1's 42 breaks and C2's 31, one by one; and the record's count for React Native's package. Of the hosted runs it read four jobs' logs each, and the others by their conclusions.

## The advisory that reaches Glow's own code

Kept out of this public repository until the merge (DM-153's message; the brief's D7), and written down after it. Nothing of Glow's is served to anybody, so nobody was affected.

- **What it is:** CVE-2026-114138 in djangorestframework, with CVE-2026-84429 in Django. A long `Accept` header makes the framework's own choice of an answer's form expensive. 28 of the server's 36 views that are built on the framework leave that choice to it, and it is made before sign-in is checked; chat's views, the notifications' and `MatchListView` do not. The health checks of `glow_api`, an app of its own, leave it too.
- **What it cost** (App Manager 20, 31 December 2026; processor time, on copies): the server lets through 32 header fields of 4,096 bytes. One such field took about 0.018 s on the old versions. 28 of them took about 0.5 s, and under 0.001 s on the raised ones.
- **What does not reach Glow,** by the Dev Manager's read (DM-153): CVE-2026-132092, since no query takes an alias or a JSON key from data, and none uses a range; CVE-2026-114136, since Glow reads the body itself (tried, and refused); and the others, whose parts Glow does not use. `certifi` is in the development locks alone.
- **The test** (OD-127): `services/api/tests/test_answer_time.py` sends 28 `Accept` fields of 4,094 bytes to five places. Each has to answer with a 406, and the quickest of three answers has to take under 0.02 s of processor time.

| Django and djangorestframework | The manager | C1's review | The Dev Manager |
|---|---|---|---|
| 5.2.17 and 3.18.1, as before M12 | All five places fail, 0.26 s | Fail, 0.33 s | Fail, 0.31 to 0.48 s |
| 5.2.20 and 3.18.1 | All five fail, 0.065 s | Fail, 0.094 to 0.097 s | Fail, 0.077 to 0.078 s |
| 5.2.17 and 3.18.2 | Passes | Passes | Passes, 0.0006 s at most |
| 5.2.20 and 3.18.2, as now | Passes | Passes | Passes, 0.0006 s at most |

- **It holds djangorestframework's fix, and not Django's** (DM-155): with Django's alone gone, no answer is slow.
- **Its first form did not hold that by itself.** At `51163450` the limit was 0.1 s, and the file passed with djangorestframework's fix alone gone, at 0.062 to 0.088 s (M12's exact-head review; AM21-16). C1 changed it.
- **Carried:** all three requests to a place send the same header, so a fix that only remembers a header would pass. After any change of the file its runs on the old versions are due again (D8).

## The merge of PR82: M12 is done (1 January 2027)

- **PR82** merged into `main` at `e170b3e` on 1 January 2027, 13:52:14 UTC, with the expected head `6d8081e` pinned. `main`'s tree equals that head's, whose non-Markdown paths equal the code head `f5e9c04`.
- **Its terms held** (DM-156, CR8; the manager workflow, step 7):
  - **the reviews:** the full ones of M12 and of C1, and the delta one of C2, which approves with nits. Each by somebody who built none of what it read;
  - **PR run** 53146225560 on `6d8081e`, first attempt: sixteen of sixteen jobs, "Application checks passed" (13:48:40 UTC);
  - **Codex** read `6d8081e` once the draft was marked ready: its code review is complete, with no findings (13:51:20 UTC);
  - **its two threads** are answered and resolved;
  - **the governing Markdown** is what the Dev Manager read at `261d4d0`, with its message's words for one sentence of the CI policy, and PF02's places of AM21-13 and AM21-14, repeats, which are on the next consultation's list;
  - **the list:** 69 entries, each with who read it, read whole by the Dev Manager (DM-156, CR4).
- **`main`'s push run** 53147757788 on `e170b3e`, first attempt: success, sixteen of sixteen jobs (14:02:24 UTC). Secret search says eleven findings.
- **The branch cleanup** (run 53147757516) deleted exactly the two merged session branches: `claude/m12` (`4e3aba4`) and `claude/festive-turing-17o0nh` (`1ddd467`). It kept `main`, the manager branch, `claude/dev-manager` and the two frozen ones by its list, and two others as unmerged.
- **Pruned,** their links pinned at `e170b3e`: M12's prompt and its workflow patch, the prompts of C1 and C2 and of the three reviews, and the consultations DM-153 to DM-156.
- **What M12 leaves,** in [the carried items](../../planning/carried-to-later-items.md), "Carried to the next change to the security scans": what the searches do not see, tests, and a rule for base64. What stands in no lock goes to P09.1. **From now on** each review of a route also attacks, and whoever pushes searches first.
- **The first daily run** (`advisories.yml`, 05:37 UTC) is due on 2 January 2027. The manager reads its date, coverage and result, and then at each start and before each prompt. **It ran, and passed:** [53255444210](https://github.com/amthorn78/glow-dating-app/actions/runs/53255444210), event `schedule`, `main` at `e170b3e`, first attempt, 2 January 2027, 05:40:36 to 05:40:47 UTC. It found its sample first, and then read all eleven locks, 884 package versions in all: no advisory that is not in the list, and no entry whose day has passed.
- **Next:** AC3's brief.
