# M12 — Automated security scans in CI

- **Work ID:** M12 (PF01 1.27, §8, stage 1, and P09, "Security testing"; OD-121, OD-123).
- **Status: done. PR82 merged at `e170b3e` on 1 January 2027** ([the record](../testing/evidence/2026-12-31-m12-security-scans.md), "The merge of PR82"). Brief, revision 9, 1 January 2027, by App Manager 21. Revision 9 narrows D7, D9 and check 4 after C2's delta review, which approves (C2R-1 and C2R-4), in the manager's words. **Revision 8** says that C2 is built, and gives D9 one limit more, in the manager's words: a value with a `/` in it, such as base64. **Revision 7** is the small correction C2, after C1's exact-head review: the Dev Manager's words in D5, D7, D9 and check 4 ([DM-156's report](../continuity/dev-manager/reviews/2027-01-01-dm-156-m12-c1-review.md), CR1 to CR3), and the manager's own section "Correction C2", check 11 and who reads C2. **Revision 6** follows the manager's verification of C1: a run names rows and prints no text (D3, D7, check 4), check 10 says how the cases were before C1, and "Correction C1" has an addition. **Revision 5** is the correction C1, after the exact-head review: the Dev Manager's words in D1, D3, D5 and D9 ([DM-155's report](../continuity/dev-manager/reviews/2027-01-01-dm-155-m12-review-correction.md), CQ1 to CQ9), the manager's own in D1, D2, D3, D9 and the checks, and a section "Correction C1". **Revision 4** added who runs the regression test on the old versions (D8, the Dev Manager's words, DM-154), one test to the owned paths, and how the workflow files reach GitHub ("Sessions"). **Revision 3,** by App Manager 20, names the package that leaves one lock (D8), says how Ruff is kept from the settings in the folders (D3), and names both environments.
- **Before it:** revision 2, the same day. The Dev Manager has read revision 1 and said yes, with words of its own ([DM-153's report](../continuity/dev-manager/reviews/2026-12-31-dm-153-m12-security-scans-brief.md), CO1 to CO11), which are in. Revision 2 adds what the manager then tried on copies: D8's table, and the tools' downloads. Its read before the merge is done too, at revision 6 (DM-156, CR4 to CR8).
- **Owner:** Nathan Amthor. **Manager:** App Manager 21, from App Manager 20 (OD-126). **Sessions:** the implementation, started by Nathan in his Codex environment, and the corrections C1 and C2, both by one session, in `Glow App - No Stream`, since C1 changes the workflow (AM20-33): no Stream call, no provider, no credential, no deployment.
- **Starting point:** `main` at `baa30bb` (PR81: AC2-C). The numbers below were taken there on 31 December 2026.

## Outcome

Every change to Glow is searched for secrets before it can merge, documentation too. A change to its code is also searched for faults that a tool can recognize, and for packages with a published security advisory that it brings. The search for advisories also runs once a day by itself, since one can appear without any change of ours. What is found is mended, or stands in one list with its reason and a date to look again.

Nothing that a member meets changes, but for the packages that are raised.

**What it does not do.** No tool here finds a member who reaches another member's data. P09.4a's list does, and from this item on each review of a route tries to break it too (the manager workflow, step 6). **Nor does one look at what stands in no lock:** Python, Node and npm themselves, the server's base image and the database's. P09.1's brief takes them, with PF01's "dependency update policy".

## What there is today

- One `npm audit` line in each phase's evidence (the CI policy, "Dependency drift"), and each proof suite's search of its own output for that run's secrets.
- No static analysis for security, no look at the Python packages' advisories, and no search of the history for secrets.

**The first run, tried by the manager on 31 December 2026,** each tool in a scratch folder, nothing installed in the repository:

| Search | What it found | Time |
|---|---|---|
| Published advisories, npm | The app's lock: 26 packages by `npm audit`, which counts also those that only depend on one; 11 by OSV-Scanner, which names the ones that have it. The contracts' lock: 1. The chat proof's: 3 | 2 seconds for all ten locks |
| The same with ordinary updates, none forced | The contracts' 0, the chat proof's 1, the app's 14 by `npm audit`. That moves 48 of the app's packages, Expo's own among them | |
| The same, moving only the packages that have an advisory, each within what the others ask for (DM-153) | The contracts' 0, the chat proof's 1, the app's 4 by OSV-Scanner. That moves nine of the app's packages, and none of Expo's. The chat proof's last one is `ws`, which its own `package.json` pins; with that pin raised it has 0 (D8) | |
| Published advisories, Python | Django 5.2.17, djangorestframework 3.18.1 and sqlparse 0.6.0, which the server holds; and certifi 2026.7.22, which nothing that is served holds. Each has a version that ends its advisories and moves nothing else (D8) | |
| Secrets in the history of `main`, 1,524 commits | 14 places by Gitleaks, in tests and documents. The three that the manager opened are made-up values of tests. The session reads all 14 | 4 seconds |
| Static analysis, the server without its tests | Ruff's security rules: 72, of which 43 are `assert`, 14 SQL built as text, 9 a string in a name like a password's, and 6 others. Not judged yet. With the tests, the proofs and `scripts/` it is 656 (DM-153) | Under a second |
| Static analysis, the server without its tests, the app, `scripts/` and the workflows | Semgrep's free rules, those marked as security alone: 92, of which 37 are one rule on how the workflows mask a value, 36 in the app and 14 in the server. All its rules together ring 435 times, mostly on style. Not judged yet | Under a minute |

**What the tools catch, measured.** The manager planted 17 common faults in a scratch server file and 10 in a scratch app file:

| | Server, of 17 | App, of 10 |
|---|---|---|
| Ruff's security rules | 11 | – |
| Bandit | The same 11 | – |
| Semgrep, its security rules, as they stand in their repository | 14, four of them faults that the other two miss: a redirect to anywhere, a request to anywhere, a file read by a name from the request, a view without its cross-site check | 3: code from text, text put into a page as it is, an address without encryption |
| Together | 15 | 3 |

**With D1's settings Ruff sees the four that only Semgrep had** (DM-153). Three of them can also be written the way Glow writes a route, where the slice's own contract reads the body and an operation does the work. Ruff sees those as well, and Semgrep none. The session measures D1's tools on all 27 again.

**Missed by all of them:** another member's data given out by its number, and debug mode left on. One rule of Semgrep's rings at every answer that a server gives, that one among them, and was left out of the count. For the app the tools are weak: it is no web page, and most of their rules are for one.

## Decisions

### D1 — The tools

Each costs nothing, also once the repository is private (OD-51). None needs an account, a token or an upload of our code.

| For | Tool | How it is pinned |
|---|---|---|
| Advisories, npm and Python | OSV-Scanner (Google; free software), the newest release when the session starts: 2.8.1 on 31 December 2026, where 2.6.0 is of September. The script gives it every lock that Git knows: ten today, three of npm's and seven of Python's, and the scans' own. It asks osv.dev by package name and version | The release's file, by its SHA-256 |
| Secrets, in the history and in the change | Gitleaks 8.30.1 (MIT), the program and not its GitHub action, whose licence is another. Its settings are ours: `security/gitleaks.toml` for its own rules, `security/gitleaks-own.toml` for ours (D9) | The release's file, by its SHA-256 |
| The server and `scripts/`, without tests | Ruff, with settings of ours, `security/ruff.toml`: its security rules (`S`); and a list of what the server may not use without a decision (`TID251`, `PTH123`): what asks another address, redirects, reads or gives out a file, goes without the cross-site check, or calls a text safe. Ruff is in the locks already. Not the tests and the proofs, which serve nobody | The locks |
| The workflows, and every action of our own (`action.yml`, `action.yaml`) in any folder | zizmor (MIT), which is made for them. Its rules are inside it, so a run fetches nothing more, and it works offline. It runs with its stricter setting (`--persona pedantic`): the default one does not report `permissions: write-all` for a whole workflow that has one job (DM-155). What rings there as a matter of style, such as a job without a name, is mended, and never listed | A hash lock of the scans' own, with one package |
| The app, its tests and settings too | ESLint's own rules on code from text (`no-eval`, `no-implied-eval`, `no-new-func`, `no-script-url`); imports that the app may not have without a decision, a web view and unencrypted storage among them; and three forms (`no-restricted-syntax`): text put into a page as it is, an address without encryption, and an address opened outside the app. They run with the app's ordinary lint. No comment in a file turns one off (`noInlineConfig`), and no entry excepts anything from them. One form alone, the address without encryption, is left out for tests and for the Playwright settings, which speak to this machine, and never under `src/app`: every file there is a page of the app, whatever its name (DM-155) | The app's lock |

**Not chosen:**
- **GitHub's CodeQL:** it stops being free once the repository is private (PF01, M12).
- **Bandit:** it caught the same lines as Ruff's rules.
- **Semgrep's Community Edition** (DM-153): its rules for the server look for `request.GET` and its like in the function that does the harm, and Glow writes no route so. Its licence does not let the rules be passed on, so every run would fetch them. It brings 67 packages, two of which have advisories that only Semgrep can end. In the workflows it rings 37 times at one rule, and at nothing else.
- **SonarQube's free edition:** it does not follow input through Python code.
- **`npm audit` and `pip-audit`:** two tools for what one does, and neither has a list with a date.

### D2 — What holds a merge back

| Search | When it runs | What fails the run |
|---|---|---|
| **Secrets** | On every pull request, and on every push that starts a run (the CI policy, "The push filter"), **also one of Markdown alone** | Any finding that is not in the list |
| **Static analysis** | On every full-scope change | Any finding that is not in the list |
| **Advisories, on a change to a lock, or to the list** | With the full-scope checks | An advisory that the locks of the merge base do not have and that is not in the list. A change is not held for what it did not bring |
| **Advisories, on `main`** | Once a day, by itself | Any that is not in the list; and each entry of the list, of whatever kind, whose day has passed |

On any other change no advisory is looked for: it could fail nothing there. **On a push to a branch the comparison is with `main`,** and not with the push before it, which may have failed for that very package (the exact-head review, F3).

**Ordinary documentation is searched for secrets, and for nothing else.** Nathan was asked whether that search may run when only documents are pushed, and answered on 31 December 2026: *"Search documents too"* (DM-153, CO2). His direction of 24 September 2026 stands for all the rest: *"I do not want any docs paths checked for CI unless they contain scripts, which they should not"*. **Whoever pushes searches first** all the same (the manager workflow, step 5): a false alarm found then is a sentence to reword. After the push the commit stays in the history, and only an entry in the list ends the alarm, which makes the change full scope.

**What the manager does with a red run on `main`:** it looks at that run at each start and before each prompt. A last run that is older than two days counts as red, since one that has stopped looks like a green one.
- **A high or critical one in what is served or shipped** is mended before the next merge, **[since 1 January 2027 also within seven days at the latest: OD-131]**. High is 7.0 and more, by the highest number that the advisory's records give; one without a number counts as high. Served is what `requirements-server.lock` or `requirements.lock` holds. Shipped is what a bundle of the app holds, by the source map that the export can write beside it, and not by the lock: on 31 December 2026 the three bundles held 59 of the 512 packages that the lock does not mark `dev`, and none with an advisory (DM-153).
- **Any other one** is mended or listed within 14 days. The manager writes such an entry itself, on its own branch, with the item under way.
- **Once something is served,** the next merge is too late for it. Stage 2's brief sets a time.

### D3 — One list, for all of them

`security/accepted.toml`, read by a script of our own, `scripts/security_scan.py`. The tools write what they find as data. The script holds it against the list, and it alone decides whether the run fails. An entry has:

- the tool, and the finding:
  - for an advisory the package, the lock and its ID, under any of its names: one advisory can have two IDs, and get another later. One entry can hold several advisories of one package where the reason is the same;
  - for code the rule, the file, a digest of the whole text that the tool marks, and how often that stands in the file. **Where the tool marks a name alone,** such as `subprocess.run`, or `Path` at its import, the digest holds each whole statement of that file in which the name stands, and of a block its head (DM-155). The file is cut into statements by the tokenizer, since the runner's Python is older than the server's and cannot parse all of it. The first line alone is not enough: of the server's fourteen findings on SQL eleven go over several lines, up to 24, and a value put into that text later would pass under the old entry (DM-153);
  - for a secret the tool's own fingerprint: the commit, the file, the rule and the line. A commit never changes, so it does not move, and three of the fourteen findings stand in one file of one commit;
- **the reason,** in a sentence that says why it does no harm here, or what it waits for;
- **the day to look again:** for an advisory 90 days away at most, and 30 for a high or critical one in what is served or shipped. For code, whose entry ends with any change of its text, and for a made-up value it is a year at most;
- who read it.

**A run that ends an entry says what comes in its place:** the new digest, the count, and the rows of the lines that it holds (DM-155). Nobody works such a digest out by hand, and the lines are what has to be read again, in the file: the run does not print their text (D7). **The script counts rows by line feeds alone,** as Ruff does: with Python's own way of splitting lines, a form feed or a U+2028 in a comment above a listed text let a changed one pass (DM-155).

**The run fails too** where an entry has no reason, and where one matches nothing any more: that is on the change that ends the finding, and the entry goes out with it. **An entry whose day has passed fails the daily run alone.** Otherwise every change would turn red on that day, for something that it did not bring.

**There are no exceptions in the tools' own files, and none in a comment in the code.** Each tool reads such files and marks by itself, so a change could bring its own silence: a `.gitleaks.toml` at the root ended all fourteen findings, and an `osv-scanner.toml` beside a lock all of that lock's (DM-153). So the script names each tool's settings itself, has it honour no mark (`--ignore-gitleaks-allow`, `--ignore-noqa`, `--no-ignores`, `noInlineConfig`), and fails where such a file exists. No mark of a security rule stands in the code today. **Ruff needs one thing more** (the manager's, tried on 31 December 2026): `services/api/pyproject.toml` holds the ordinary lint's settings, and stays. The script hands Ruff its own settings by `--config`, and each file by its name from Git, with `--no-respect-gitignore`. A `pyproject.toml`, a `ruff.toml` or a `.gitignore` in a folder then changes nothing, so they do not fail the run.

A rule can be turned off whole, by an entry of its own with the reason. `assert` (`S101`) is the one that is expected, and the Dev Manager has read it (DM-153, CO4): its 43 places in the server each tell the type checker what holds by then, and none decides who may do what. The server starts without `-O`, and its entrypoint does not pass `PYTHONOPTIMIZE` on (`PASSED_ON`).

### D4 — Who reads an entry before it goes on the list

- **The Dev Manager:** each secret; each high or critical advisory in what is served or shipped; each rule turned off whole. It reads them in the pre-merge read of the change that adds them, with no consultation of their own.
- **The exact-head review of the change that adds it:** every other one. The list is no Markdown, so a change to it is always full scope.
- **The first list** is read whole by both. With D1's scope it has some sixty entries.
- **A real secret gets no entry before it is invalid** (D7). The entry then gives the day.

### D5 — A scan shows that it can find something

A search that finds nothing looks the same as one that did not run. So each tool first runs on a small planted sample, and the run fails if the known fault does not ring: `scripts/security_samples/`, a few lines for each tool, marked as made-up faults and imported by nothing. The planted secrets, one of each kind that D9 names, in its real form, in three ways of writing code and three of a document, and one in a path that Gitleaks skips by itself, are put together as the run starts, and never committed. One that goes by a line for randomness, ours or one of Gitleaks's own, is drawn so that it always clears it: a sample that chance can miss turns a run red for nothing (OD-21). Amazon's is one of them (DM-156). The planted lock has a name that nothing else takes for a lock, so that GitHub gives no warning about it. The samples are taken from the 27 that the manager planted.

**What a search has read is counted, too.** The run prints how many commits, files, and locks with their packages each tool read. It fails where one of these is none, where a lock that Git knows was not read, and where a tool says that it could not read a file.

### D6 — Where it runs

- **In `foundation.yml`,** two jobs, both in the gate: **Secret search,** always; and **Security scans** (static analysis, and the advisories of a change to a lock), on full scope, by the same trusted classifier as today. For ordinary documentation the gate then expects the first to have passed, and all else to be skipped.
- **In a second file, `advisories.yml`,** the daily run on `main` alone, for advisories and for entries whose day has passed, by the same script, with read-only permission and nothing else.
- **Each download of a tool** is tried once more after a pause, as the toolchain's are (the CI policy): nobody re-runs a failed job (OD-58).
- **A session can run it too.** The script gets its tools itself, by their SHA-256. The manager fetched both release files in `Glow App - No Stream` on 31 December 2026, and each had its published sum. The session shows that `python3 scripts/security_scan.py secrets` works in `Glow App - No Stream`. The repository is public, so only a search before the push keeps a secret in.
- As every job: `contents: read`, no credential kept by the checkout, no secret, a time limit, actions pinned by commit.
- **The comment on the journey's scan** in `foundation.yml` is put right with it ([the carried items](carried-to-later-items.md), "Carried to the next change to the workflow").
- **The browser install's first attempts** (the carried items, "Carried to the next change to the Foundation workflow (DM-97)"): this is the next change to that file. The record reads the runs that none has read yet, and the limits stay or rise by that entry's rule.

### D7 — What a run may print

The repository is public, and so is every log.
- **Of secrets the log says how many, and nothing else.** A public line with the rule, the commit and the file leads a stranger to a secret that is still valid (PF01, P09: what a stranger could use stays out until it is mended). The database jobs do so already after a scan that is not clean. Whoever deals with it runs the same search outside CI, which then names the place, and never the value. There it also names an entry that matches nothing any more, and says in the script's own words why it could not search (DM-156). Of an error that is not the script's own, such as no network, it says nothing more.
- **A finding in the code is printed** with its rule, file and line, and an advisory with its package. Anybody can run the same free tool on the same public code, so hiding it would help nobody. When the repository is private, so are the logs. If stage 2 deploys something while it is still public, its brief looks at this again. **[From the day that M13's alerts work, the daily log no longer names an advisory that nobody has decided: OD-131.]** **The text that stands there is never printed,** whatever the rule: Ruff marks the very value beside a name such as `password`, and a statement that it marks for something else can hold one too.
- **If a secret turns out to be real:** it is made invalid first, and Nathan hears of it privately. It is not named in a commit, a pull request or a record before that.

### D8 — What is mended with the first run

- **The packages first,** in commits of their own, before the scans. Only a package that has an advisory moves, within what the others ask for, and no major version moves. In the app's lock those are nine, by name, and none of Expo's: `npm update semver cross-spawn ws js-yaml node-forge terser ua-parser-js --package-lock-only` did it on a copy (DM-153). **The session pushes them by themselves, and pushes nothing more until that Foundation run has ended,** so that a failure of a database suite shows before anything stands on it.
- **What moves, tried by the manager on a copy** (31 December 2026). After it OSV-Scanner finds four packages in all ten locks, the four below:

  | Where | From, to | How |
  |---|---|---|
  | The server's three locks and the database proof's two | Django 5.2.17 to 5.2.20, djangorestframework 3.18.1 to 3.18.2, sqlparse 0.6.0 to 0.6.1 | The two pins in `services/api/requirements.in` and in `proofs/postgres-ordering/requirements.in`, then the README's lock commands with `--upgrade-package sqlparse` |
  | The API's development lock and the chat proof's two | certifi 2026.7.22 to 2026.10.19 | The same commands, with `--upgrade-package certifi==2026.10.19` |
  | The app's lock | semver 6.3.1 to 6.3.2 and 7.8.5 to 7.8.6; cross-spawn 7.0.6 to 7.1.2; ws 7.5.13 to 7.5.16 and 8.22.1 to 8.23.4; js-yaml 4.3.2 to 4.3.3; node-forge 1.4.2 to 1.7.0; terser 5.51.2 to 5.51.4; ua-parser-js 1.0.41 to 1.0.42 | The command above |
  | The contracts' lock | js-yaml 4.3.2 to 4.3.3, inside another package | `npm audit fix --package-lock-only --ignore-scripts`. `npm update js-yaml` would also move the contracts' own js-yaml, which has no advisory |
  | The chat proof's lock | axios 1.20.0 to 1.23.0, semver 7.8.5 to 7.8.6, ws 8.21.3 to 8.23.4. **One package leaves:** proxy-from-env 2.1.0, whose work axios 1.23.0 does itself, and which nothing else asks for | `npm audit fix`, and the pin of `ws` in its `package.json`. 8.23.4 is the smallest that ends all of its advisories |

  **No other package enters, leaves or moves,** in any of the ten: compared entry by entry, by the manager and by M12's session, each on a copy of its own. With axios on either version the runner's requests go through the agent that it names, and through no proxy that the environment names (tried on this machine's own ports alone).

  **What passed on that copy:** the app's 2,409 unit tests, its types, its lint and `check:expo`; the contracts' checks; and, but for the lines that name a version, the API's 1,134 unit tests, the database proof's 539 offline ones and the chat proof's 648. **Those lines are four:** `test_django_pin.py`, line 46; the digest of `requirements.lock` in `test_server_sealed_runtime.py`; the version of axios in the chat proof's `test_runner.py`; and `services/api/dependency-inventory.json`, which a test holds to the locks. The database suites, the rendered tests and the journey were not run on it.
- **An advisory that reaches Glow's own code** gets a test that fails on the old version (PF01, P09). The session runs it on the raised versions. Before the review the manager runs the committed file on the old ones, on a copy. There it has to fail in each place that it covers, by its limit and by nothing else. If the file changes after that, the manager does it again (DM-154).
- **What cannot move that way** goes on the list with what it waits for. In the app that is four: `css-what` and `domutils`, which `react-native-svg` asks for, and `glob` and `minimatch`, which Expo's and ESLint's tools ask for. None is in a bundle.
- **Each finding in the code is read.** A real one is mended here if it takes a few lines and changes no design; otherwise it comes to the manager. A false one goes on the list.
- **Whatever a stranger could use** goes to the manager in the session's message alone.

### D9 — What the search for secrets sees (DM-153)

Fifteen kinds of secret that Glow has or will have were planted, with values drawn at random, in code and in three forms of a document. In code that was one way of writing alone, `NAME = "…"`. For DM-156 the eight kinds that go by their name alone were written in 56 ways by the manager and in 75 by the Dev Manager, in code, in a shell and in documents.

- **The default rules are not enough.** A database's address with its password in it rings nowhere, and Django's key does not where it has special characters. In a document only a kind with a form of its own rings: the keys of Stripe, GitHub, Amazon and Anthropic, a member's token and a private key.
- **Four rules of ours close that** (DM-155, DM-156), in `security/gitleaks-own.toml`. One is for an address with a password in it, with or without a user's name, but for hosts that cannot be real (`example`, `test`, `invalid`, this machine), and for the word `password` itself or a placeholder in the password's place, such as `<password>`, `***` or `${DB_PASSWORD}`. The others go by a name that ends as a secret's does: `SECRET`, `SECRET_KEY`, `SECRET_ACCESS_KEY`, `TOKEN`, `PASSWORD`, `PASSWD`, `PASSPHRASE` or `API_KEY`, in capitals or small letters. The second rule takes one run of 32 letters and digits or more, or a UUID, in the same row, at most 20 characters behind the name, whatever stands between. It leaves out a commit's full SHA behind words, as in "Secret search passed at `<SHA>`". The third takes, at the same distance, 32 characters or more of letters, digits and the signs that keys have, with a randomness above 4.4. For these two, `secretKey`, `secret-key` and "API key" are names as well. The fourth takes any other value of 32 characters or more with a randomness above 4.2, behind `=`, `:` or `|` alone.
- **They run by themselves, without Gitleaks's own settings.** Those skip whole paths: npm's locks, pictures, fonts, PDFs, and any path with `gitleaks.toml` in it. And each run gets a copy of its settings file, since Gitleaks never reads the one that it was given.
- **In a document the general rule (`generic-api-key`) is left out.** It saw none of the fifteen there. Six of the fourteen findings are in documents, and all six are sentences, such as "API: `GLOW_ENV=test python manage.py check`".
- **On the whole history** that gives eleven findings, all in code and all made-up, and none in a document. With the first settings it was nine. The Dev Manager has read the two that came (DM-155, CQ2).
- **It reads the commits behind the one under test, and what a merge of two branches itself brings** (`--log-opts="--diff-merges=remerge HEAD"`). By default the tool reads every branch that was fetched, and leaves out what a merge brings. Of a merge of three branches or more Git does not show what the merge itself brings, so that is not searched. The history has no such merge (DM-156).
- **What it still does not see:** a value that stands alone, without its name, where it has no form of its own; in a path that Gitleaks skips, also one that has such a form; one more than 20 characters behind its name, or on another row, where Ruff's formatter puts a long one in the server's code, once its row goes over 100 characters; one of 40 hexadecimal characters with words before it, since it looks like a commit; one or two in a thousand of the URL-safe tokens, by the line of 4.4; one with a `/` in it, such as base64, unless it stands right behind `=`, `:` or `|`, or 32 signs stand unbroken in it; one in front of its name; one whose signs are escaped, as `printf %q` or Markdown writes them; a real password inside a placeholder's brackets in an address, such as `<…>` (these four found by C2's session and by its review, and carried); and whatever stands in a commit's message or in the text of a pull request. M12's record lists the other forms.

## Exclusions

No attack on a running server (P09.4a). No scan of a built phone app (P09.4c). No change to what the app or the server does, but for a mended finding. No new account, no paid service, no upload of code. Nothing of HDE's.

## Owned paths

`.github/workflows/foundation.yml` and `advisories.yml`; `scripts/security_scan.py`, its test and `scripts/security_samples/`; `security/`: the list, the tools' settings and the scans' own lock; the lint settings of `apps/mobile`, with their test; the ten locks and their input files, the three `dependency-inventory.json`, the tests and comments that name a version that moves, and `package.json` where a version stands there; in `proofs/postgres-ordering/tests/test_discovery_offline.py` the method `test_the_gate_requires_each_suites_job` alone, which holds the gate's list of jobs (revision 4; AM20-32); code that a mended finding touches; M12's record. **For C1 also:** the comments on the permissions in `.github/workflows/branch-cleanup.yml`, and `services/api/tests/test_answer_time.py`. The words of the CI policy, the manager workflow and `AGENTS.md` are the manager's.

## Acceptance checks

1. **Each of D2's rows,** shown both ways by a run or a test: what fails it, and what does not.
2. **The list:** an entry that is new, one whose day has passed, one that matches nothing and one without a reason each fail or pass as D3 says, in the script's own tests. So do a second ID of a listed advisory, and a value put into a later line of a listed text.
3. **Each sample of D5 rings,** and the run fails where one is made silent: by hand, and by each file and mark of a tool's own that a change could bring.
4. **No secret is printed,** nor where it stands: planted ones, and what the log shows of them. A made-up password in the server's code rings in `static`, which names its row and never its value. Each kind of D9 rings in its real form, in code, in a document, and in a path that Gitleaks skips by itself, as far as D9 says so. One that goes by its name rings however it is written, in the same row and at most 20 characters behind the name, but for what D9 says that the search does not see. One that a merge brings rings, and one on another branch does not.
5. **The locks:** each package that moved, from and to, with its advisory; the full checks, the proof suites and `check:expo` pass.
6. **Every finding of the first run** has its line in the record: mended, or listed with its reason.
7. **How long each job takes,** and what a month of them would cost in minutes once the repository is private.
8. **The gate:** a documentation change passes with the secret search run and all else skipped; a full one needs both new jobs.
9. **The carried entry** on the browser install (D6) is read, and closed or carried on.
10. **The correction C1:** each case of its table's rows 1 to 6 rings at C1's head, and the record says how it was at `51163450`, where most passed unseen and some did not (AM21-09); with nothing planted the four commands pass, on the runner's Python 3.12 and on 3.13 and 3.14; and each break of the scanner that C1's row on its tests names is caught.
11. **The correction C2:** each line of "What C2's tests hold" in DM-156's report has a test, which fails on the code before C2 or on the break that it names. The history gives the same eleven findings, and no entry of the list ends. With nothing planted the four commands pass on Python 3.12, and `secrets` and `static` on 3.13 and 3.14 too.

**Classification:** full scope. **Review:** a full exact-head review by somebody new, who reads the whole workflow difference and the jobs' real steps (root `AGENTS.md`), and tries to get a planted fault, a planted secret and an old package past the scans. **C1 is read by a new exact-head review** (DM-155, CQ5), by somebody who built nothing of M12, of its first review or of C1. It reads the correction's whole difference; the scanner, its settings, its tests and the app's lint rules as they stand at C1's head; the workflows whole, as they differ from `main`, with the real steps of each job that changes; and each new entry and each with a new digest, its reason held against every line that the digest now holds. It tries again to get past the scans. What is the same byte for byte at both heads is not read again, and the start gate lists the paths that are not. **C2 is read by a delta review** (the manager workflow, step 6), by the session that reviewed C1 (DM-156, CR8). It reads each file that C2 touches as it stands at the head, and it holds `security/gitleaks-own.toml` against the report's section 6, byte for byte; plants its own ways of writing again, with new values, and the sentences with a commit's SHA; and sees that a run in CI prints its one line and no more, also when it fails. With more than 60 lines, or in another design, C2 gets a full review by somebody new. **Evidence:** `docs/testing/evidence/<date>-m12-security-scans.md`.

## Correction C1 (the exact-head review, and DM-155)

One correction, in one session, for everything that [the review](../testing/evidence/2026-12-31-m12-security-scans.md) ("Exact-head review of M12", F1 to F9) and the Dev Manager found. The decisions above say what holds; this table says what it changes.

| | What gets past at `51163450` | What C1 does |
|---|---|---|
| **1. Secrets** (F1, F2, F9; CQ2) | In a document, a named secret that is hexadecimal, a UUID or lower case; and anything in a path that Gitleaks skips by itself | Three rules of ours (D9; four since C2), in the Dev Manager's settings file as DM-155's report has it, whole; D5's samples in their real forms. Two made-up values of the history get an entry |
| **2. Entries that hold a name alone** (F6; CQ1) | For 19 of Ruff's 51 entries, the same call with any other argument | D3: the digest holds the whole statements. The 19 get new ones, each reason read again against every line that it then covers. A run that ends an entry says what comes in its place |
| **3. Rows** (CQ7) | A changed text of a listed query, below a comment with a form feed or a U+2028 | D3: rows by line feeds alone |
| **4. The app** (F4; CQ7) | `eval` in a file outside `src/`, in one with `.test.` or `.spec.` in its name, and in a page of the app that is named like a test | D1: the rules reach every file |
| **5. Actions of our own, and a whole workflow's permissions** (F5, F9; CQ3) | An action in this repository with an unpinned one inside; `write-all` for a workflow that has one job | D1. Three small things that the stricter setting reports are mended: the daily run's job gets a name and its workflow a concurrency group, and each permission of the cleanup's job says what it is for |
| **6. A push** (F3) | An old package, from the second push on | D2 |
| **7. The scanner's own tests** (F7) | Most breaks of what the scanner hands to its tools | A test for each: Gitleaks's `--ignore-gitleaks-allow`, `--redact=100`, its settings in both runs, the history's options, its error check and the number of commits; the check for a shallow history; that the samples run; zizmor's `--offline`, `--no-config`, `--no-ignores`, its stricter setting and the check for an ignored finding; OSV-Scanner's `--no-ignore` and `--config`; the check for a link; and which files are selected and which are not |
| **8. The test of OD-127** | | Each place is asked three times and the quickest answer counts, and the limit is 0.02 s |
| **9. Words** (F8) | | The comment above the pins in `services/api/requirements.in`, and two sentences of M12's record |

**An addition to C1** (after the manager's verification, 1 January 2027), by the same session, in one commit:

- **A run of `static` names the rule, the file, the rows, the digest and the count, and no text of the code,** in CI and outside it, for each rule. C1 had built the text in, at its prompt's word (AM21-10). The manager then planted four made-up passwords in the server's code: a default, an argument, a variable, and one inside a listed name's statement. All four stood in the log, and the search for secrets sees none of them, since they are short. This applies D7's words (DM-153, CO7) and check 4, so it needs no consultation first; the read before the merge confirms it.
- **A comment at the top of the list** says which entries hold less than they seem to: one for an import that Ruff does not mark by its name alone, and one for a decorator.

**Not in C1:** the rest of F9, and what an entry for such an import or for a decorator does not hold ([the carried items](carried-to-later-items.md), "Carried to the next change to the security scans").

## Correction C2 (C1's exact-head review, and DM-156)

One small correction, by C1's session, for what [C1's review](../testing/evidence/2026-12-31-m12-security-scans.md) ("Exact-head review of C1", C1R-1 to C1R-6) and the Dev Manager found. It holds sections 1, 2 and 6 of [DM-156's report](../continuity/dev-manager/reviews/2027-01-01-dm-156-m12-c1-review.md), and nothing else. The Dev Manager's trial is 30 lines outside tests, without the comment on rows.

| | What is open at `6ffb1882` | What C2 does |
|---|---|---|
| **1. A named secret, and placeholders** (C1R-1, C1R-5; CR1) | The eight kinds without a form of their own pass unseen in many ways of writing: a typed constant, `os.environ["NAME"] = "…"`, bytes, brackets, a dash in a document. A placeholder in an address rings | D9's four rules: `security/gitleaks-own.toml` as the report's section 6 has it, whole |
| **2. The samples** (CR2, CR3) | They show one way of writing code. And Amazon's is missed by chance, in one run of 5,121 (AM21-13) | D5: a typed constant and `os.environ` besides, and Amazon's drawn without repeats |
| **3. A local run** (C1R-4; CR3) | It says "unavailable" and no reason. Of an entry that matches nothing any more it gives the count alone | D7: outside CI a `ScanError`'s own words, and that entry's fingerprint. Any other error prints nothing of itself, and in CI the one line stays the only one |
| **4. The scanner's tests** (C1R-2; CR3) | Seven breaks leave every test green. Three cases are refused for another reason than the one that they stand for | A test for each break, and the three cases mended |
| **5. A comment** (C1R-6) | | How rows are counted |

**Not in C2:** a value on another row than its name, the rest of C1R-3 and C1R-6, and the reason of one entry (CR4). They are [carried](carried-to-later-items.md), "Carried to the next change to the security scans".

## Not verified yet

- Whether the server's code meets any of the advisories: one does, CVE-2026-114138 ([the record](../testing/evidence/2026-12-31-m12-security-scans.md), "The advisory that reaches Glow's own code").
- Whom GitHub tells of a daily run that fails. The manager looks at it either way.
- What GitHub does with a daily run once a repository has seen no push for 60 days. It is not expected to matter while the app is being built.

## Sessions

- **The implementation session** ([the M12 prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2026-12-31-m12-prompt.md)), on 31 December 2026, stopped three times in Part 1, each before any commit, and each time rightly: proxy-from-env leaves the chat proof's lock and D8's first table did not say so (AM20-27); the prompt named one environment where it should name both (AM20-28); and the one regression test P09 asks for was under-described, so it passed on the old and the raised versions alike (AM20-29). The prompt was corrected to revision 2, the brief to revision 3.
- **Part 1's packages are raised and pushed** (`claude/m12` at `229d4b4`, one commit on `6d2281f`). Its [Foundation run](https://github.com/amthorn78/glow-dating-app/actions/runs/53044752013) passed on 31 December 2026: fourteen of fourteen jobs, "Application checks passed". App Manager 21 compared the ten locks with D8's table, entry by entry: they agree, and nothing else moved. The rest of that commit is not verified yet.
- **What is missing of Part 1 is the regression test.** The session writes it and runs it on the raised versions; the manager runs the committed file on the old ones (D8; [DM-154](../continuity/dev-manager/reviews/2026-12-31-dm-154-m12-regression-evidence.md)). The specifics stay out of this public file until M12 merges (DM-153; D7). In the end the session did not write it, and App Manager 21 did, at Nathan's word (OD-127): `services/api/tests/test_answer_time.py`.
- **Parts 2 to 5 were built in the session's checkout** by its report of 31 December 2026 (private `glow-docs`, `96bfe21`); Nathan had let it go on after Part 1's green run. It stopped again, rightly, on two things:
  - **One test that the prompt did not name:** the database proof's check of the gate holds the gate's list of jobs, and D6 adds two (AM20-32). The session changed that method alone. It keeps every old job's cases, and gains those of the two new jobs: Secret search has to pass in both modes, and Security scans goes with the application jobs.
  - **GitHub refused the push of the workflow files,** since that environment's sign-in may not write them (AM20-33). The sign-in stays as it is, and nobody is asked to widen it (OD-58). The session pushes everything else, and hands over its last commit, the workflow with that test, as a patch in a Markdown file on its branch. The manager applies it to the manager branch, unchanged, and shows by the files' own digests that it is the session's. Cloud sessions have pushed every change to the workflow since 25 September 2026. **The run of record for all of M12's code is then the pull request's,** with sixteen jobs (the manager workflow, step 5, "A session branch outside the push filter").
- **Delivered and integrated** (31 December 2026). `claude/m12` at `89eedfc` holds Parts 1 to 4 and the patch, and its [run](https://github.com/amthorn78/glow-dating-app/actions/runs/53053326425) passed fourteen of fourteen jobs. The session's report of it is in private `glow-docs`, at `25ed9d5`. App Manager 21 merged the branch and applied the patch: its SHA-256 and the three files' blobs are the session's own (`2c1837d1…`; `549ee785`, `39e84114`, `0be3541a`). M12's code on the manager branch is then the session's, byte for byte, with the one test of OD-127 beside it.
- **What the manager tried on it,** in `Glow App - No Stream`: all four commands pass there. On a throwaway clone it planted eight things. Seven failed as they should: a key in a document, also after a later commit takes it out, with nothing of it in a CI log; a database's address with its password; `eval` with a mark that silences Ruff; a value in a listed SQL text; the old packages back in the server's lock; a tool's own settings file; and an action without its pin. **One passed: an action of our own under `.github/actions/`,** which zizmor is not given. None exists today. The review reads whether that is a limit or a hole.
- **The run of record for M12's code** is [pull request 82](https://github.com/amthorn78/glow-dating-app/pull/82)'s, [53055694327](https://github.com/amthorn78/glow-dating-app/actions/runs/53055694327) (event `pull_request`, first attempt, on `5116345`): sixteen of sixteen jobs, "Application checks passed". Secret search took 11 seconds and Security scans 9; in the push run on the same commit, 53055689553, 10 and 15. Codex answered that its usage limits are reached (31 December 2026, 23:30:58 UTC, on `5116345`; OD-100). **[M12's record](../testing/evidence/2026-12-31-m12-security-scans.md)** came from its session (`4e3aba4`, 1 January 2027), with the manager's verification at its end. The exact-head review followed ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-review-prompt.md)).
- **The exact-head review** (1 January 2027, on `5116345`) asks for changes, none of them blocking ([M12's record](../testing/evidence/2026-12-31-m12-security-scans.md), "Exact-head review of M12"). The gate, the logs, the list and the locks hold. Five ways past the scans are open: a secret beside its name in hexadecimal or as a UUID, in a document; whole paths that Gitleaks skips by itself; a push that is compared with the push before it; files of the app outside `src/`; and actions of our own. The scanner's tests do not hold what it hands to its tools. And an entry of the list that holds a name alone goes on covering a changed call. App Manager 21 tried each and found it so. [DM-155](../continuity/dev-manager/reviews/2027-01-01-dm-155-m12-review-correction.md) settled the forms, and closed two more ways. The correction C1 followed ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c1-prompt.md)), in `Glow App - No Stream`, since it changes the workflow.
- **C1 is built, verified and integrated** (1 January 2027; `claude/festive-turing-17o0nh` from `b21ebe5`, code head `117225b`, record `c940f5f`). Every row of its table is closed, and its [run](https://github.com/amthorn78/glow-dating-app/actions/runs/53082039154) on the code head (event `push`) passed sixteen of sixteen jobs. App Manager 21 read all of it and planted its own and the Dev Manager's cases again ([the record](../testing/evidence/2026-12-31-m12-security-scans.md), "Manager verification of C1"). **The addition is in too** (the same branch; code head `6ffb188`, record `da017c1`): a run names rows and prints no text, ten lines outside tests and Markdown; its run, [53085940626](https://github.com/amthorn78/glow-dating-app/actions/runs/53085940626), passed sixteen of sixteen. The new exact-head review of C1 with it followed ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c1-review-prompt.md)).
- **C1's exact-head review** (1 January 2027, on `6ffb188`) asks for changes, none of them blocking ([the record](../testing/evidence/2026-12-31-m12-security-scans.md), "Exact-head review of C1"). One finding has to be mended before the merge: "in code" had been tried in one way of writing, and a typed constant such as `NAME: Final = "…"` passes unseen. App Manager 21 tried each finding and found it so. [DM-156](../continuity/dev-manager/reviews/2027-01-01-dm-156-m12-c1-review.md) settled the rules for it, in a form that goes further than the manager's, and the Dev Manager's read before the merge is done: M12 merges with no further one, on the terms of CR8. The correction C2 followed ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c2-prompt.md)), by C1's session.
- **C2 is built, verified and integrated** (1 January 2027; `claude/festive-turing-17o0nh` from `7180453`, code head `f5e9c04`, record `1ddd467`): 37 lines outside tests. Its [run](https://github.com/amthorn78/glow-dating-app/actions/runs/53138462791) on the code head (event `push`) passed sixteen of sixteen jobs. App Manager 21 read all of it, and tried it in ways of its own ([the record](../testing/evidence/2026-12-31-m12-security-scans.md), "Manager verification of C2"). Its session found one limit more, base64, which is carried. Its delta review followed ([its prompt](https://github.com/amthorn78/glow-dating-app/blob/e170b3e4f45fb77de62a1459aa9a6d1d3a275062/docs/ephemeral/2027-01-01-m12-c2-review-prompt.md)).
- **C2's delta review approves with nits,** and nothing has to be mended before the merge (1 January 2027, on `f5e9c04`; [the record](../testing/evidence/2026-12-31-m12-security-scans.md), "Delta review of C2"). It was done by a new session, and not by the one that CR8 names; it built nothing of M12 either. App Manager 21 tried each of its four findings and found it so. **Pull request 82 merged** at `e170b3e` on the same day, on the terms of CR8.
