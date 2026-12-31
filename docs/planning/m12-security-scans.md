# M12 — Automated security scans in CI

- **Work ID:** M12 (PF01 1.27, §8, stage 1, and P09, "Security testing"; OD-121, OD-123).
- **Status: brief, revision 1, 31 December 2026, by App Manager 20.** With the Dev Manager for its first read (D-07), as [DM-153](../ephemeral/2026-12-31-dm-153-m12-brief.md). No prompt is written before that read.
- **Owner:** Nathan Amthor. **Manager:** App Manager 20. **Session:** one, started by Nathan in `Glow App - No Stream`: no Stream call, no provider, no credential, no deployment.
- **Starting point:** `main` at `baa30bb` (PR81: AC2-C). The numbers below were taken there on 31 December 2026.

## Outcome

Every change to Glow is searched for three things before it can merge: faults in the code that a tool can recognize, packages with a published security advisory, and secrets that were committed. The search for advisories also runs by itself, since one can appear without any change of ours. What is found is mended, or stands in one list with its reason and a date to look again.

Nothing that a member meets changes, but for the packages that are raised.

**What it does not do.** No tool here finds a member who reaches another member's data. P09.4a's list does, and from this item on each review of a route tries to break it too (the manager workflow, step 6).

## What there is today

- One `npm audit` line in each phase's evidence (the CI policy, "Dependency drift"), and each proof suite's search of its own output for that run's secrets.
- No static analysis for security, no look at the Python packages' advisories, and no search of the history for secrets.

**The first run, tried by the manager on 31 December 2026,** each tool in a scratch folder, nothing installed in the repository:

| Search | What it found | Time |
|---|---|---|
| Published advisories, npm | The app's lock: 26 packages by `npm audit`, which counts also those that only depend on one; 11 by OSV-Scanner, which names the ones that have it. The contracts' lock: 1. The chat proof's: 3 | 2 seconds for all ten locks |
| The same with ordinary updates, none forced | The contracts' 0, the chat proof's 1, the app's 14 by `npm audit`. That moves 48 of the app's packages, Expo's own among them | |
| Published advisories, Python | Read, and told to Nathan first. It comes into this brief with its next revision | |
| Secrets in the history of `main`, 1,524 commits | 14 places by Gitleaks, in tests and documents. The three that the manager opened are made-up values of tests. The session reads all 14 | 4 seconds |
| Static analysis, the server without its tests | Ruff's security rules: 72, of which 43 are `assert`, 14 SQL built as text, 9 a string in a name like a password's, and 6 others. Not judged yet | Under a second |
| Static analysis, the server without its tests, the app, `scripts/` and the workflows | Semgrep's free rules, those marked as security alone: 92, of which 37 are one rule on how the workflows mask a value, 36 in the app and 14 in the server. All its rules together ring 435 times, mostly on style. Not judged yet | Under a minute |

**What the tools catch, measured.** The manager planted 17 common faults in a scratch server file and 10 in a scratch app file:

| | Server, of 17 | App, of 10 |
|---|---|---|
| Ruff's security rules | 11 | – |
| Bandit | The same 11 | – |
| Semgrep, its security rules, as they stand in their repository | 14, four of them faults that the other two miss: a redirect to anywhere, a request to anywhere, a file read by a name from the request, a view without its cross-site check | 3: code from text, text put into a page as it is, an address without encryption |
| Together | 15 | 3 |

**Missed by all of them:** another member's data given out by its number, and debug mode left on. One rule of Semgrep's rings at every answer that a server gives, that one among them, and was left out of the count. For the app the tools are weak: it is no web page, and most of their rules are for one.

## Decisions

### D1 — The tools

Each costs nothing, also once the repository is private (OD-51). None needs an account, a token or an upload of our code.

| For | Tool | How it is pinned |
|---|---|---|
| Advisories, npm and Python | OSV-Scanner 2.6.0 (Google; free software). It reads all ten locks, three of npm's and seven of Python's, and asks osv.dev by package name and version | The release's file, by its SHA-256 |
| Secrets, in the history and in the change | Gitleaks 8.30.1 (MIT), the program and not its GitHub action, whose licence is another | The release's file, by its SHA-256 |
| The server, the proofs and `scripts/` | Ruff's security rules (`S`). Ruff is in the locks already | The locks |
| The server, the app and the workflows | Semgrep Community Edition, with those of its own free rules that are marked as security. The set that its website hands out finds less: 12 and 1 in the manager's trial, where the rules' own repository gave 14 and 3. Their licence allows them "only for your own internal business purposes", and does not allow passing them on. So they are fetched at a named commit in the run, and never copied into this repository | A hash lock of its own, and the rules' commit |
| The app | ESLint's own rules on code from text (`no-eval`, `no-implied-eval`, `no-new-func`, `no-script-url`); and imports that the app may not have without a decision, a web view and unencrypted storage among them | The app's lock |

**Not chosen:**
- **GitHub's CodeQL:** it stops being free once the repository is private (PF01, M12).
- **Bandit:** it caught the same lines as Ruff's rules.
- **SonarQube's free edition:** it does not follow input through Python code.
- **`npm audit` and `pip-audit`:** two tools for what one does, and neither has a list with a date.

### D2 — What holds a merge back

| Search | When it runs | What fails the run |
|---|---|---|
| **Secrets** | On every push and pull request, **also one of Markdown alone** | Any finding that is not in the list |
| **Static analysis** | On every full-scope change | Any finding that is not in the list |
| **Advisories, on a change to a lock, or to the list** | With the full-scope checks | Any advisory in one of the ten locks that is not in the list |
| **Advisories, on any other change** | The same | Nothing. The run says how many are new, and the one on `main` deals with them. A change is not held for what it did not bring |
| **Advisories, on `main`** | Once a day, by itself | Any that is not in the list |

**Markdown needs a word of the Dev Manager's.** Ordinary documentation runs no application check, and gets no review (Nathan, 24 September 2026). This is neither: it reads four seconds of text, and starts nothing of ours. Six of the 14 places above are in documents, and a secret in a document of a public repository is as public as one in code.

**What the manager does with a red run on `main`:** it looks at that run at each start and before each prompt.
- **A high or critical one in what is served or shipped** (the server's lock; the app's own packages) is mended before the next merge.
- **Any other one** is mended or listed within 14 days.

### D3 — One list, for all of them

`security/accepted.toml`, read by a script of our own, `scripts/security_scan.py`. The tools write what they find as data. The script holds it against the list, and it alone decides whether the run fails. An entry has:

- the tool, and the finding: for an advisory its ID, the package and the lock; for code the rule, the file and the text of the line, so that it does not move with a line number; for a secret the rule, the commit and the file;
- **the reason,** in a sentence that says why it does no harm here, or what it waits for;
- **the day to look again,** 90 days away at most, and 30 for a high or critical one;
- who read it.

**The run fails too** where an entry's day has passed, where an entry matches nothing any more, and where one has no reason. There are no exceptions in the tools' own files, and none in a comment in the code, but for the `noqa` marks that stand there today.

A rule can be turned off whole, by an entry of its own with the reason. `assert` in tests is the one that is expected.

### D4 — Who reads an entry before it goes on the list

- **The Dev Manager:** each secret; each high or critical advisory in what is served or shipped; each rule turned off whole.
- **The exact-head review of the change that adds it:** every other one. The list is no Markdown, so a change to it is always full scope.
- **The first list** is read whole by both.

### D5 — A scan shows that it can find something

A search that finds nothing looks the same as one that did not run. So each tool first runs on a small planted sample, and the run fails if the known fault does not ring: `scripts/security_samples/`, a few lines for each tool, marked as made-up faults and imported by nothing. The planted secret is put together as the run starts, and never committed. The samples are taken from the 27 that the manager planted.

### D6 — Where it runs

- **In `foundation.yml`,** two jobs, both in the gate: **Secret search,** always; and **Security scans** (static analysis and advisories), on full scope, by the same trusted classifier as today. The gate then expects the first to have passed also for ordinary documentation.
- **In a second file, `advisories.yml`,** the daily run on `main` alone, by the same script, with read-only permission and nothing else.
- As every job: `contents: read`, no credential kept by the checkout, no secret, a time limit, actions pinned by commit.
- **The comment on the journey's scan** in `foundation.yml` is put right with it ([the carried items](carried-to-later-items.md), "Carried to the next change to the workflow").

### D7 — What a run may print

The repository is public, and so is every log.
- **A secret is never printed,** nor a part of it: the rule, the commit and the file stand there alone.
- **A finding in the code is printed** with its rule, file and line. Anybody can run the same free tool on the same public code, so hiding it would help nobody. When the repository is private, so are the logs.
- **If a secret turns out to be real:** it is made invalid first, and Nathan hears of it privately. It is not named in a commit, a pull request or a record before that.

### D8 — What is mended with the first run

- **The packages first,** in commits of their own, before the scans. Each one that has an advisory goes to the smallest version that ends it. Nothing is forced, and no major version moves. Expo's own packages move only as far as `check:expo` stays right.
- **What cannot move that way** goes on the list with what it waits for.
- **Each finding in the code is read.** A real one is mended here if it takes a few lines and changes no design; otherwise it comes to the manager. A false one goes on the list.
- **Whatever a stranger could use** goes to the manager in the session's message alone.

## Exclusions

No attack on a running server (P09.4a). No scan of a built phone app (P09.4c). No change to what the app or the server does, but for a mended finding. No new account, no paid service, no upload of code. Nothing of HDE's.

## Owned paths

`.github/workflows/foundation.yml` and `advisories.yml`; `scripts/security_scan.py`, its test, `scripts/security_samples/` and the scans' own lock; `security/accepted.toml`; the lint settings of `services/api`, the two proofs and `apps/mobile`; the ten locks and their input files, and `package.json` where a version stands there; code that a mended finding touches; M12's record. The words of the CI policy, the manager workflow and `AGENTS.md` are the manager's.

## Acceptance checks

1. **Each of D2's rows,** shown both ways by a run or a test: what fails it, and what does not.
2. **The list:** an entry that is new, one whose day has passed, one that matches nothing and one without a reason each fail or pass as D3 says, in the script's own tests.
3. **Each sample of D5 rings,** and the run fails where one is made silent.
4. **No secret is printed:** a planted one, and what the log shows of it.
5. **The locks:** each package that moved, from and to, with its advisory; the full checks, the proof suites and `check:expo` pass.
6. **Every finding of the first run** has its line in the record: mended, or listed with its reason.
7. **How long each job takes,** and what a month of them would cost in minutes once the repository is private.
8. **The gate:** a documentation change passes with the secret search run and all else skipped; a full one needs both new jobs.

**Classification:** full scope. **Review:** a full exact-head review by somebody new, who reads the whole workflow difference and the jobs' real steps (root `AGENTS.md`), and tries to get a planted fault, a planted secret and an old package past the scans. **Evidence:** `docs/testing/evidence/<date>-m12-security-scans.md`.

## Not verified yet

- Which commit of Semgrep's rules is pinned. The manager's trial took the newest of 31 December 2026.
- Whether the server's code meets any of the advisories. The packages are raised either way.
- Whom GitHub tells of a daily run that fails. The manager looks at it either way.
- What GitHub does with a daily run once a repository has seen no push for 60 days. It is not expected to matter while the app is being built.

## Sessions

None yet.
