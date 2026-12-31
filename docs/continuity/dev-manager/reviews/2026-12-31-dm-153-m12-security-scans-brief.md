# DM-153: M12's brief goes ahead, with one tool fewer and a list without holes

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 31 December 2026, for App Manager 20. Nathan carries it.
- **Read at:** `6982a69bcb01fa582743cfd95f3c8ff31284214e` of `claude/practical-maxwell-nw906f`; the code is that of `main`, `baa30bb23a054dabf5fa55bb25b666f35a30f6c3`.
- **The brief: yes.** The prompt may be written from it once section 7's words are in, with no further read of mine (CO1).
- **The search on documents is Nathan's to decide** (CO2). His own words are wider than the policy's. Until he answers, documents stay free of it. I recommend that he allow it.
- **No Semgrep** (CO5). Written as Glow writes a route, the faults that only it caught do not ring. Two more settings of Ruff see all four of them.
- **The search for secrets does not see a database's address with its password in it** (CO7). Two short rules of ours close that, and more.
- **The list has two holes** (CO8). An entry can go on covering a text that has changed, and a change can bring its own silence.
- **One item, the packages first** (CO6). Nine of the app's packages move, and none of Expo's own.
- **The governing words are mine, here** (CO10). They go in with M12's pull request.
- **What the Python side means for Glow's own code** is in the message alone.
- **Nobody is affected,** since nothing is served.

## The answers

| Question | Answer |
|---|---|
| 1, the brief | **Yes,** with section 7's words (CO1) |
| 2, documents | **Nathan's** (CO2). I have asked him. Until he answers: no |
| 3, an advisory that a change did not bring | **Right by PF01,** with four changes (CO3) |
| 4, who reads an entry | **The right cut** (CO4). `assert` may be turned off whole: I have read it |
| 5, Semgrep's rules | **No, and no Semgrep** (CO5) |
| 6, one item or two | **One** (CO6) |
| 7, the governing words | **Mine, in section 7** (CO10) |
| 8, PF02 | **Approved** (CO11) |

## 1. The brief, and documents

**CO1. It does what PF01 asks, and measures before it chooses.** One list that alone decides, a planted fault for each tool, and the way with a real secret are right. I ran its tools myself, and its numbers hold: the ten locks, the fourteen places, Ruff's 72, the 37 in the workflows. With section 7's words in it, no further read is needed before the prompt. My second read is the one before the merge.

**CO2. Whether documents are searched is Nathan's to decide.** The policy says "neither application CI nor code/security review", and four seconds of search are neither, as you say. But the policy puts his words shorter than they were: *"I do not want any docs paths checked for CI unless they contain scripts, which they should not"* (`docs/planning/claude-setup-optimization.md`, "Documentation exemption"). A search of a documentation push is such a check.

- **For it:** the repository is public. A key in a document would be found within a minute, and not within a day. With CO7's rules no document in the whole history of `main` rings. It starts no check of ours and no review.
- **Against it:** one more thing can turn a documentation push red. And once the repository is private it costs about 276 minutes a month, at December's pace.
- **Either way** each full-scope run and the daily one search the whole history, documents among it. The search that counts most is the one before the push (CO10): after it, anybody can have read the key.

## 2. Advisories, and who reads an entry

**CO3. Right.** PF01 says that a new finding fails the run, and leaves to this brief "what of it holds a merge back". Four things change:

- **What a change brings is measured.** An advisory holds a change back if the locks of its merge base do not have it. As the brief stands, a change to one lock is held for an advisory that came to another one overnight.
- **On any other change nothing is searched.** There the search could fail nothing, and it would need osv.dev to answer.
- **"Shipped" goes by the bundle, and not by the lock.** Of the 512 packages that the app's lock does not mark `dev`, the three bundles hold 59, by their own source maps. None of the thirteen with an advisory is among them. By the lock, each advisory in Expo's build tools would hold the next merge back. And "high" needs a number: 7.0 and more.
- **An entry whose day has passed fails the daily run alone.** Otherwise every change turns red on that day, for something that it did not bring.

**A daily run that has stopped looks like a green one.** So the manager reads its date, too.

**CO4. The right cut, with three additions.** I read those entries in the pre-merge read of the change that adds them, so they need no consultation. You write the entries for advisories yourself, with the item under way: a change to the list is full scope, and a pull request for one line would cost a review. And a real secret gets no entry before it is invalid.

**`assert` may be turned off whole.** I read its 43 places in the server. Each tells the type checker what holds by then, and none decides who may do what. The server starts without `-O`, and its entrypoint does not pass `PYTHONOPTIMIZE` on.

## 3. The tools

**CO5. No Semgrep.** I planted the four faults that only it caught, and a query built as text, in two ways: as plain Django, and as Glow writes a route, where the slice's own contract reads the body and an operation does the work.

| Faults that ring | Plain Django, of 5 | As Glow writes it, of 4 |
|---|---|---|
| Semgrep, its public sets | 4 | 0 |
| Ruff's security rules | 1 | 1 |
| Ruff, with a list of what the server may not use without a decision | 5 | 4 |

The fifth, a view without its cross-site check, has no counterpart in a route that takes a token.

- **Its rules look for `request.GET` and its like in the function that does the harm.** Glow has no such function. I ran the public sets. The repository's own, which found two more in your trial, I did not run. I expect the same of them, since the free edition does not follow a value from one function into another.
- **Ruff's list rings six times** on the server as it is, at the provider's client and at the readers of Glow's own files. It is the same idea as the brief's for the app.
- **Semgrep brings 67 packages,** itself among them, where the server has twelve. Two of them have seven advisories today, one of them high, and only Semgrep can end them.
- **In the workflows** it rings 37 times at one rule. zizmor is made for workflows, and has its rules inside it (MIT, one package, offline). Of the faults that I planted it missed one that Semgrep saw, a script piped into a shell, and saw two that Semgrep missed. It rings four times here, at one low rule.
- **For the app** ESLint sees all eight faults that I planted, with three forms more and no new package. On the app as it is it rings in one test file.

**The scope decides how long the list gets.** Over all that D1 names (the server with its tests, the proofs and `scripts/`) Ruff rings 656 times, and not 72. PF01 asks for the server and the app. Without tests and proofs the first list has some sixty entries.

**CO6. One item, the packages first.** Nothing is served, so nothing is won by a pull request of their own, and it would cost Nathan one review more. They get a run of their own, though: the session pushes them by themselves, and pushes nothing more until that run has ended. **And they are fewer than the brief has it.** Of the app's thirteen with an advisory nine can move within what the others ask for, by one command, and nothing else moves. Four stay: `css-what`, `domutils`, `glob` and `minimatch`.

**CO7. The search for secrets needs settings of ours.** I planted fifteen kinds that Glow has or will have, with values drawn at random:

| Kind, with its name beside it | Default rules, in code | Default rules, in a document | With two rules of ours |
|---|---|---|---|
| A database's address with its password in it | No | No | Yes |
| Django's own key, where it has special characters | No | No | Yes |
| The keys of Stream, Railway, Cloudflare, R2, Expo and HDE; a database's password | Yes | No | Yes |
| The keys of Stripe, GitHub, Amazon and Anthropic; a member's token; a private key | Yes | Yes | Yes |

- **In a document the general rule gives false alarms alone.** Six of the fourteen places are in documents. All six are sentences, such as "API: `GLOW_ENV=test python manage.py check`". It is left out there.
- **With both rules** the whole history of `main` gives nine findings, all in code and all made-up, and none in a document.
- **By default the tool reads every branch that was fetched,** so somebody else's finding fails your run; and it does not read what a merge itself brings. I tried both. One option ends both.
- **The log says how many, and nothing else.** A public line with the rule, the commit and the file leads a stranger to a key that is still valid. The database jobs do so already after a scan that is not clean.

## 4. The list

**CO8. Two holes, each tried:**

- **An entry covers more than was read.** The brief knows a finding by "the text of the line". Of the server's fourteen findings on SQL eleven go over several lines, up to 24, and the line is only the first of them, such as `MEMBER = f"""`. Somebody can put a request's value into that text later, and the old entry still fits. So the entry holds a digest of the whole text that the tool marks, and how often it stands in the file.
- **A change can bring its own silence.** With a `.gitleaks.toml` at the root the fourteen findings were none; with an `osv-scanner.toml` beside a lock, so were that lock's. The script names each tool's settings itself, honours no mark in a comment, and fails where such a file exists.

**Two smaller things.** One advisory can have two IDs, as one has today, and get another later, so an entry goes by any of its names. And a day 90 days away makes sense for an advisory, but not for a made-up value in a commit that never changes: there it is a year.

## 5. What the brief leaves out

**CO9. Three things:**

- **What stands in no lock:** Python, Node and npm themselves, the server's base image and the database's. No tool here looks at them. The brief says so, and P09.1's takes them.
- **The scans' own lock** is a lock too, and is searched like the ten. So the script looks for the locks that Git knows, and has no list of ten.
- **A carried entry falls due.** M12 is "the next change to the Foundation workflow", so its record reads the browser install's first attempts since the last reading (DM-97).

## 6. The governing words, and PF02

**CO10. Mine, in section 7:** the CI policy, the manager workflow, `AGENTS.md` and my charter. They speak of a script that does not exist yet, so they go in with M12's pull request, and I read their final text before it merges. The one that matters most is new: **whoever pushes searches first.** Prompts ask it of their sessions, and I do it too.

**CO11. PF02: approved.** AM20-25 repeats R62, and AM20-26 repeats R02. No rule changes. By script, all 423 entries of the log are named, and the 19 counts of section 6 are right.

## 7. The words, as pairs

Each pair is the old passage, which stands once in its file at `6982a69b`, and the new one in its place. There are 45. Those for the brief go in now, and the others with M12's pull request. Section 8 holds what changes if Nathan allows the search on documents.

### For the brief, now, `docs/planning/m12-security-scans.md`

**CO3, the outcome:**

> ```
> Every change to Glow is searched for three things before it can merge: faults in the code that a tool can recognize, packages with a published security advisory, and secrets that were committed. The search for advisories also runs by itself, since one can appear without any change of ours.
> ```
> ```
> Every change to Glow's code is searched for three things before it can merge: faults that a tool can recognize, packages with a published security advisory that the change brings, and secrets that were committed. The searches for advisories and for secrets also run once a day by themselves on `main`: an advisory can appear without any change of ours, and a secret can come in with a document.
> ```

**CO9, what stands in no lock:**

> ```
> P09.4a's list does, and from this item on each review of a route tries to break it too (the manager workflow, step 6).
> ```
> ```
> P09.4a's list does, and from this item on each review of a route tries to break it too (the manager workflow, step 6). **Nor does one look at what stands in no lock:** Python, Node and npm themselves, the server's base image and the database's. P09.1's brief takes them, with PF01's "dependency update policy".
> ```

**CO6, the first run's table:**

> ```
> | The same with ordinary updates, none forced | The contracts' 0, the chat proof's 1, the app's 14 by `npm audit`. That moves 48 of the app's packages, Expo's own among them | |
> ```
> ```
> | The same with ordinary updates, none forced | The contracts' 0, the chat proof's 1, the app's 14 by `npm audit`. That moves 48 of the app's packages, Expo's own among them | |
> | The same, moving only the packages that have an advisory, each within what the others ask for (DM-153) | The contracts' 0, the chat proof's 1, the app's 4 by OSV-Scanner. That moves nine of the app's packages, and none of Expo's | |
> ```

**CO5, the same table:**

> ```
> and 6 others. Not judged yet | Under a second |
> ```
> ```
> and 6 others. Not judged yet. With the tests, the proofs and `scripts/` it is 656 (DM-153) | Under a second |
> ```

**CO5, what the tools catch:**

> ```
> **Missed by all of them:** another member's data given out by its number, and debug mode left on.
> ```
> ```
> **With D1's settings Ruff sees the four that only Semgrep had** (DM-153). Three of them can also be written the way Glow writes a route, where the slice's own contract reads the body and an operation does the work. Ruff sees those as well, and Semgrep none. The session measures D1's tools on all 27 again.
>
> **Missed by all of them:** another member's data given out by its number, and debug mode left on.
> ```

**CO5, D1, advisories:**

> ```
> | Advisories, npm and Python | OSV-Scanner 2.6.0 (Google; free software). It reads all ten locks, three of npm's and seven of Python's, and asks osv.dev by package name and version | The release's file, by its SHA-256 |
> ```
> ```
> | Advisories, npm and Python | OSV-Scanner (Google; free software), the newest release when the session starts: 2.8.1 on 31 December 2026, where 2.6.0 is of September. The script gives it every lock that Git knows: ten today, three of npm's and seven of Python's, and the scans' own. It asks osv.dev by package name and version | The release's file, by its SHA-256 |
> ```

**CO7, D1, secrets:**

> ```
> | Secrets, in the history and in the change | Gitleaks 8.30.1 (MIT), the program and not its GitHub action, whose licence is another | The release's file, by its SHA-256 |
> ```
> ```
> | Secrets, in the history and in the change | Gitleaks 8.30.1 (MIT), the program and not its GitHub action, whose licence is another. Its settings are ours, `security/gitleaks.toml` (D9) | The release's file, by its SHA-256 |
> ```

**CO5, D1, the server:**

> ```
> | The server, the proofs and `scripts/` | Ruff's security rules (`S`). Ruff is in the locks already | The locks |
> ```
> ```
> | The server and `scripts/`, without tests | Ruff, with settings of ours, `security/ruff.toml`: its security rules (`S`); and a list of what the server may not use without a decision (`TID251`, `PTH123`): what asks another address, redirects, reads or gives out a file, goes without the cross-site check, or calls a text safe. Ruff is in the locks already. Not the tests and the proofs, which serve nobody | The locks |
> ```

**CO5, D1, the workflows:**

> ```
> | The server, the app and the workflows | Semgrep Community Edition, with those of its own free rules that are marked as security. The set that its website hands out finds less: 12 and 1 in the manager's trial, where the rules' own repository gave 14 and 3. Their licence allows them "only for your own internal business purposes", and does not allow passing them on. So they are fetched at a named commit in the run, and never copied into this repository | A hash lock of its own, and the rules' commit |
> ```
> ```
> | The workflows | zizmor (MIT), which is made for them. Its rules are inside it, so a run fetches nothing more, and it works offline | A hash lock of the scans' own, with one package |
> ```

**CO5, D1, the app:**

> ```
> | The app | ESLint's own rules on code from text (`no-eval`, `no-implied-eval`, `no-new-func`, `no-script-url`); and imports that the app may not have without a decision, a web view and unencrypted storage among them | The app's lock |
> ```
> ```
> | The app, without tests | ESLint's own rules on code from text (`no-eval`, `no-implied-eval`, `no-new-func`, `no-script-url`); imports that the app may not have without a decision, a web view and unencrypted storage among them; and three forms (`no-restricted-syntax`): text put into a page as it is, an address without encryption, and an address opened outside the app. They run with the app's ordinary lint. No comment in a file turns one off (`noInlineConfig`), and nothing is excepted from them today | The app's lock |
> ```

**CO5, D1, what is not chosen:**

> ```
> - **Bandit:** it caught the same lines as Ruff's rules.
> ```
> ```
> - **Bandit:** it caught the same lines as Ruff's rules.
> - **Semgrep's Community Edition** (DM-153): its rules for the server look for `request.GET` and its like in the function that does the harm, and Glow writes no route so. Its licence does not let the rules be passed on, so every run would fetch them. It brings 67 packages, two of which have advisories that only Semgrep can end. In the workflows it rings 37 times at one rule, and at nothing else.
> ```

**CO3, D2's table:**

> ```
> | Search | When it runs | What fails the run |
> |---|---|---|
> | **Secrets** | On every push and pull request, **also one of Markdown alone** | Any finding that is not in the list |
> | **Static analysis** | On every full-scope change | Any finding that is not in the list |
> | **Advisories, on a change to a lock, or to the list** | With the full-scope checks | Any advisory in one of the ten locks that is not in the list |
> | **Advisories, on any other change** | The same | Nothing. The run says how many are new, and the one on `main` deals with them. A change is not held for what it did not bring |
> | **Advisories, on `main`** | Once a day, by itself | Any that is not in the list |
> ```
> ```
> | Search | When it runs | What fails the run |
> |---|---|---|
> | **Secrets** | On every full-scope change, and once a day on `main` | Any finding that is not in the list |
> | **Static analysis** | On every full-scope change | Any finding that is not in the list |
> | **Advisories, on a change to a lock, or to the list** | With the full-scope checks | An advisory that the locks of the merge base do not have and that is not in the list. A change is not held for what it did not bring |
> | **Advisories, on `main`** | Once a day, by itself | Any that is not in the list; and each entry of the list, of whatever kind, whose day has passed |
>
> On any other change no advisory is looked for: it could fail nothing there.
> ```

**CO2, documents:**

> ```
> **Markdown needs a word of the Dev Manager's.** Ordinary documentation runs no application check, and gets no review (Nathan, 24 September 2026). This is neither: it reads four seconds of text, and starts nothing of ours. Six of the 14 places above are in documents, and a secret in a document of a public repository is as public as one in code.
> ```
> ```
> **Ordinary documentation starts no search.** Nathan's words of 24 September 2026: *"I do not want any docs paths checked for CI unless they contain scripts, which they should not"*. Whether the search for secrets may run there all the same is his to decide (DM-153, CO2). Documents are searched either way, since each full-scope run and the daily one read the whole history; and whoever pushes searches first (the manager workflow, step 5).
> ```

**CO3, a red run on `main`:**

> ```
> **What the manager does with a red run on `main`:** it looks at that run at each start and before each prompt.
> ```
> ```
> **What the manager does with a red run on `main`:** it looks at that run at each start and before each prompt. A last run that is older than two days counts as red, since one that has stopped looks like a green one.
> ```

**CO3, served, shipped and high:**

> ```
> - **A high or critical one in what is served or shipped** (the server's lock; the app's own packages) is mended before the next merge.
> ```
> ```
> - **A high or critical one in what is served or shipped** is mended before the next merge. High is 7.0 and more, by the highest number that the advisory's records give; one without a number counts as high. Served is what `requirements-server.lock` or `requirements.lock` holds. Shipped is what a bundle of the app holds, by the source map that the export can write beside it, and not by the lock: on 31 December 2026 the three bundles held 59 of the 512 packages that the lock does not mark `dev`, and none with an advisory (DM-153).
> ```

**CO3 and CO4, the others:**

> ```
> - **Any other one** is mended or listed within 14 days.
> ```
> ```
> - **Any other one** is mended or listed within 14 days. The manager writes such an entry itself, on its own branch, with the item under way.
> - **Once something is served,** the next merge is too late for it. Stage 2's brief sets a time.
> ```

**CO8, D3, how a finding is known:**

> ```
> - the tool, and the finding: for an advisory its ID, the package and the lock; for code the rule, the file and the text of the line, so that it does not move with a line number; for a secret the rule, the commit and the file;
> ```
> ```
> - the tool, and the finding:
>   - for an advisory the package, the lock and its ID, under any of its names: one advisory can have two IDs, and get another later. One entry can hold several advisories of one package where the reason is the same;
>   - for code the rule, the file, a digest of the whole text that the tool marks, and how often that stands in the file. The first line alone is not enough: of the server's fourteen findings on SQL eleven go over several lines, up to 24, and a value put into that text later would pass under the old entry (DM-153);
>   - for a secret the tool's own fingerprint: the commit, the file, the rule and the line. A commit never changes, so it does not move, and three of the fourteen findings stand in one file of one commit;
> ```

**CO8, D3, the day:**

> ```
> - **the day to look again,** 90 days away at most, and 30 for a high or critical one;
> ```
> ```
> - **the day to look again:** for an advisory 90 days away at most, and 30 for a high or critical one in what is served or shipped. For code, whose entry ends with any change of its text, and for a made-up value it is a year at most;
> ```

**CO3 and CO8, D3, what else fails:**

> ```
> **The run fails too** where an entry's day has passed, where an entry matches nothing any more, and where one has no reason. There are no exceptions in the tools' own files, and none in a comment in the code, but for the `noqa` marks that stand there today.
> ```
> ```
> **The run fails too** where an entry has no reason, and where one matches nothing any more: that is on the change that ends the finding, and the entry goes out with it. **An entry whose day has passed fails the daily run alone.** Otherwise every change would turn red on that day, for something that it did not bring.
>
> **There are no exceptions in the tools' own files, and none in a comment in the code.** Each tool reads such files and marks by itself, so a change could bring its own silence: a `.gitleaks.toml` at the root ended all fourteen findings, and an `osv-scanner.toml` beside a lock all of that lock's (DM-153). So the script names each tool's settings itself, has it honour no mark (`--ignore-gitleaks-allow`, `--ignore-noqa`, `--no-ignores`, `noInlineConfig`), and fails where such a file exists. No mark of a security rule stands in the code today.
> ```

**CO4, D3, `assert`:**

> ```
> `assert` in tests is the one that is expected.
> ```
> ```
> `assert` (`S101`) is the one that is expected, and the Dev Manager has read it (DM-153, CO4): its 43 places in the server each tell the type checker what holds by then, and none decides who may do what. The server starts without `-O`, and its entrypoint does not pass `PYTHONOPTIMIZE` on (`PASSED_ON`).
> ```

**CO4, D4, how the Dev Manager reads:**

> ```
> - **The Dev Manager:** each secret; each high or critical advisory in what is served or shipped; each rule turned off whole.
> ```
> ```
> - **The Dev Manager:** each secret; each high or critical advisory in what is served or shipped; each rule turned off whole. It reads them in the pre-merge read of the change that adds them, with no consultation of their own.
> ```

**CO4, D4, the first list and a real secret:**

> ```
> - **The first list** is read whole by both.
> ```
> ```
> - **The first list** is read whole by both. With D1's scope it has some sixty entries.
> - **A real secret gets no entry before it is invalid** (D7). The entry then gives the day.
> ```

**CO7 and CO9, D5:**

> ```
> The planted secret is put together as the run starts, and never committed. The samples are taken from the 27 that the manager planted.
> ```
> ```
> The planted secrets, one of each kind that D9 names, are put together as the run starts, and never committed. The planted lock has a name that nothing else takes for a lock, so that GitHub gives no warning about it. The samples are taken from the 27 that the manager planted.
>
> **What a search has read is counted, too.** The run prints how many commits, files, and locks with their packages each tool read. It fails where one of these is none, where a lock that Git knows was not read, and where a tool says that it could not read a file.
> ```

**CO2, D6, the two jobs:**

> ```
> - **In `foundation.yml`,** two jobs, both in the gate: **Secret search,** always; and **Security scans** (static analysis and advisories), on full scope, by the same trusted classifier as today. The gate then expects the first to have passed also for ordinary documentation.
> ```
> ```
> - **In `foundation.yml`,** two jobs, both in the gate and both on full scope, by the same trusted classifier as today: **Secret search**; and **Security scans** (static analysis, and the advisories of a change to a lock). Ordinary documentation skips them as it does the twelve.
> ```

**CO3 and CO10, D6, the daily run, the downloads and the search before a push:**

> ```
> - **In a second file, `advisories.yml`,** the daily run on `main` alone, by the same script, with read-only permission and nothing else.
> ```
> ```
> - **In a second file, `daily-security.yml`,** the daily run on `main` alone, for advisories, secrets and entries whose day has passed, by the same script, with read-only permission and nothing else.
> - **Each download of a tool** is tried once more after a pause, as the toolchain's are (the CI policy): nobody re-runs a failed job (OD-58).
> - **A session can run it too.** The script gets its tools itself, by their SHA-256, and the session shows that `python3 scripts/security_scan.py secrets` works in `Glow App - No Stream`. The repository is public, so only a search before the push keeps a secret in.
> ```

**CO9, D6, the carried entry:**

> ```
> - **The comment on the journey's scan** in `foundation.yml` is put right with it ([the carried items](carried-to-later-items.md), "Carried to the next change to the workflow").
> ```
> ```
> - **The comment on the journey's scan** in `foundation.yml` is put right with it ([the carried items](carried-to-later-items.md), "Carried to the next change to the workflow").
> - **The browser install's first attempts** (the carried items, "Carried to the next change to the Foundation workflow (DM-97)"): this is the next change to that file. The record reads the runs that none has read yet, and the limits stay or rise by that entry's rule.
> ```

**CO7, D7, a secret:**

> ```
> - **A secret is never printed,** nor a part of it: the rule, the commit and the file stand there alone.
> ```
> ```
> - **Of secrets the log says how many, and nothing else.** A public line with the rule, the commit and the file leads a stranger to a secret that is still valid (PF01, P09: what a stranger could use stays out until it is mended). The database jobs do so already after a scan that is not clean. Whoever deals with it runs the same search, which then names the place, and never the value.
> ```

**CO7, D7, a finding in the code:**

> ```
> - **A finding in the code is printed** with its rule, file and line. Anybody can run the same free tool on the same public code, so hiding it would help nobody. When the repository is private, so are the logs.
> ```
> ```
> - **A finding in the code is printed** with its rule, file and line, and an advisory with its package. Anybody can run the same free tool on the same public code, so hiding it would help nobody. When the repository is private, so are the logs. If stage 2 deploys something while it is still public, its brief looks at this again.
> ```

**CO6, D8, the packages:**

> ```
> - **The packages first,** in commits of their own, before the scans. Each one that has an advisory goes to the smallest version that ends it. Nothing is forced, and no major version moves. Expo's own packages move only as far as `check:expo` stays right.
> ```
> ```
> - **The packages first,** in commits of their own, before the scans. Only a package that has an advisory moves, within what the others ask for, and no major version moves. In the app's lock those are nine, by name, and none of Expo's: `npm update semver cross-spawn ws js-yaml node-forge terser ua-parser-js --package-lock-only` did it on a copy (DM-153). **The session pushes them by themselves, and pushes nothing more until that Foundation run has ended,** so that a failure of a database suite shows before anything stands on it.
> - **An advisory that reaches Glow's own code** gets a test that fails on the old version (PF01, P09).
> ```

**CO6, D8, what stays:**

> ```
> - **What cannot move that way** goes on the list with what it waits for.
> ```
> ```
> - **What cannot move that way** goes on the list with what it waits for. In the app that is four: `css-what` and `domutils`, which `react-native-svg` asks for, and `glob` and `minimatch`, which Expo's and ESLint's tools ask for. None is in a bundle.
> ```

**CO7, a decision more, D9:**

> ```
> ## Exclusions
>
> ```
> ```
> ### D9 — What the search for secrets sees (DM-153)
>
> Fifteen kinds of secret that Glow has or will have were planted, with values drawn at random, in code and in three forms of a document.
>
> - **The default rules are not enough.** A database's address with its password in it rings nowhere, and Django's key does not where it has special characters. In a document only a kind with a form of its own rings: the keys of Stripe, GitHub, Amazon and Anthropic, a member's token and a private key.
> - **Two rules of ours close that.** One is for an address with a name and a password in it, but for hosts that cannot be real (`example`, `test`, `invalid`, this machine). The other is for a name that ends as a secret's does (`SECRET`, `SECRET_KEY`, `SECRET_ACCESS_KEY`, `TOKEN`, `PASSWORD`, `API_KEY`), with a random value of 32 characters or more close behind it.
> - **In a document the general rule (`generic-api-key`) is left out.** It saw none of the fifteen there. Six of the fourteen findings are in documents, and all six are sentences, such as "API: `GLOW_ENV=test python manage.py check`".
> - **On the whole history of `main`** that gives nine findings, all in code and all made-up, and none in a document.
> - **It reads the commits behind the one under test, and what each merge itself brings** (`--log-opts="--diff-merges=remerge HEAD"`). By default the tool reads every branch that was fetched, and leaves out what a merge brings.
> - **What it still does not see:** a value that stands alone, without its name, where it has no form of its own.
>
> ## Exclusions
>
> ```

**The owned paths:**

> ```
> `.github/workflows/foundation.yml` and `advisories.yml`; `scripts/security_scan.py`, its test, `scripts/security_samples/` and the scans' own lock; `security/accepted.toml`; the lint settings of `services/api`, the two proofs and `apps/mobile`; the ten locks and their input files, and `package.json` where a version stands there;
> ```
> ```
> `.github/workflows/foundation.yml` and `daily-security.yml`; `scripts/security_scan.py`, its test and `scripts/security_samples/`; `security/`: the list, the tools' settings and the scans' own lock; the lint settings of `apps/mobile`; the ten locks and their input files, the three `dependency-inventory.json`, the tests and comments that name a version that moves, and `package.json` where a version stands there;
> ```

**Acceptance checks 2 to 4:**

> ```
> 2. **The list:** an entry that is new, one whose day has passed, one that matches nothing and one without a reason each fail or pass as D3 says, in the script's own tests.
> 3. **Each sample of D5 rings,** and the run fails where one is made silent.
> 4. **No secret is printed:** a planted one, and what the log shows of it.
> ```
> ```
> 2. **The list:** an entry that is new, one whose day has passed, one that matches nothing and one without a reason each fail or pass as D3 says, in the script's own tests. So do a second ID of a listed advisory, and a value put into a later line of a listed text.
> 3. **Each sample of D5 rings,** and the run fails where one is made silent: by hand, and by each file and mark of a tool's own that a change could bring.
> 4. **No secret is printed,** nor where it stands: planted ones, and what the log shows of them. Each kind of D9 rings, in code and in a document. One that a merge brings rings, and one on another branch does not.
> ```

**Acceptance check 8, and a ninth:**

> ```
> 8. **The gate:** a documentation change passes with the secret search run and all else skipped; a full one needs both new jobs.
> ```
> ```
> 8. **The gate:** a documentation change passes with both new jobs skipped, as the twelve are; a full one needs both.
> 9. **The carried entry** on the browser install (D6) is read, and closed or carried on.
> ```

**Not verified yet, two lines:**

> ```
> - Which commit of Semgrep's rules is pinned. The manager's trial took the newest of 31 December 2026.
> - Whether the server's code meets any of the advisories. The packages are raised either way.
> ```
> ```
> - Whether the tools' release files can be fetched in a cloud session.
> - Whether the server's code meets any of the advisories: read for DM-153, and told in its message alone. It comes into the record once the packages are raised.
> ```

### With M12's pull request: the CI policy, `docs/operations/ci-and-branch-policy.md`

**CO10, the jobs:**

> ```
> For full-scope changes all twelve application jobs must pass on the actual candidate.
> ```
> ```
> For full-scope changes all twelve application jobs and the two security jobs ("Security scans", below) must pass on the actual candidate.
> ```

**CO10, a section of its own:**

> ```
> ## Documentation and agent-review policy — 24 September 2026
>
> ```
> ```
> ## Security scans (M12; PF01, P09, "Security testing")
>
> Three searches, with free tools that are pinned and get no account, no secret and no code of ours ([M12's brief](../planning/m12-security-scans.md)): published advisories in every lock; secrets in the whole history; and faults that a tool can recognize in the server, the app, `scripts/` and the workflows. `scripts/security_scan.py` runs them, and it alone decides, by one list, `security/accepted.toml`.
>
> - **On a full-scope change** the jobs `Secret search` and `Security scans` run, and both are in the gate. They fail on a finding that is not in the list. Of advisories only those count that the change brings, which the locks of its merge base do not have.
> - **Once a day on `main`** (`daily-security.yml`) advisories and secrets are searched for again, and an entry whose day has passed fails the run. It holds no change back by itself. The manager looks at it, and at its date, at each start and before each prompt: a last run older than two days counts as red. A high or critical advisory in what is served or shipped is mended before the next merge, and any other is mended or listed within 14 days.
> - **Ordinary documentation starts no search** (Nathan, 24 September 2026). The next full-scope run and the daily one read it with the history.
> - **Whoever pushes searches first:** `python3 scripts/security_scan.py secrets`, before a documentation push too. The repository is public, so only that keeps a secret in. One that was pushed counts as known to everybody. It is made invalid first, and Nathan hears of it privately before a commit, a pull request or a record names it.
> - **An entry of the list** has its finding, a reason, a day to look again and who read it. The Dev Manager reads each secret, each high or critical advisory in what is served or shipped, and each rule that is turned off whole. The exact-head review reads every other one. A change to the list is full scope.
> - **Each download of a tool** is tried once more after a pause, as a toolchain install is (above).
> - **What they do not see:** what one member can reach of another's (P09.4a's list); what stands in no lock, such as Python, Node and the images; and a built phone app (P09.4c).
>
> ## Documentation and agent-review policy — 24 September 2026
>
> ```

**CO10, what documentation skips:**

> ```
> It skips the application jobs (twelve since AC1-B) and code/security review.
> ```
> ```
> It skips the application jobs (twelve since AC1-B), the two security jobs (M12) and code/security review.
> ```

**CO10, dependency drift:**

> ```
> **Dependency drift** (DM-02 B9). Each phase's evidence records one `npm audit` result line per npm package it touched, so a change in the advisory picture is visible.
> ```
> ```
> **Dependency drift** is seen by M12's daily run, which looks at every lock ("Security scans", above). Before it each phase's evidence recorded one `npm audit` line per npm package that it touched (DM-02 B9).
> ```

**CO10, the gate:**

> ```
> `Foundation gate` always reports and succeeds only for twelve successful application jobs or twelve explicitly exempt skipped jobs after successful classification
> ```
> ```
> `Foundation gate` always reports and succeeds only for twelve successful application jobs and the two security jobs, or for all fourteen explicitly exempt and skipped, after successful classification
> ```

### With M12's pull request: the manager workflow, `docs/planning/manager-workflow.md`

**CO3, step 1:**

> ```
> Verify remote main, open PRs and the worktree.
> ```
> ```
> Verify remote main, open PRs and the worktree. Look at the last daily security run on `main`, and at its date, here and before each prompt (the CI policy, "Security scans").
> ```

**CO10, step 5:**

> ```
>    - Push the manager branch and read the actual CI job steps and results.
> ```
> ```
>    - **Search for secrets before every push,** a documentation push included: `python3 scripts/security_scan.py secrets` (M12). The repository is public, so afterwards is too late. Each prompt asks the same of its session.
>    - Push the manager branch and read the actual CI job steps and results.
> ```

**CO4, step 7, the checklist:**

> ```
>    - PF02's "Folded in to" line, naming the mistakes log's last entry (PF02-R69).
> ```
> ```
>    - PF02's "Folded in to" line, naming the mistakes log's last entry (PF02-R69);
>    - each entry that the change adds to `security/accepted.toml`, with who read it (the CI policy, "Security scans").
> ```

### With M12's pull request: root instructions, `AGENTS.md`

**CO10:**

> ```
> App processes run without them.
> ```
> ```
> App processes run without them. Before a push, search what you push for secrets: `python3 scripts/security_scan.py secrets` (`docs/operations/ci-and-branch-policy.md`, "Security scans"); the repository is public.
> ```

### With M12's pull request: the Dev Manager's charter, `docs/planning/dev-manager.md`

**CO4, what I read before it takes effect:**

> ```
> - **Prompts that authorize credential use or live provider actions:** read before Nathan runs them.
> ```
> ```
> - **Prompts that authorize credential use or live provider actions:** read before Nathan runs them.
> - **Entries of the security list** (M12; the CI policy, "Security scans"): each secret, each high or critical advisory in what is served or shipped, and each rule that is turned off whole. They are read in the pre-merge read of the change that adds them.
> ```

## 8. If Nathan allows the search on documents

These eight go on top of section 7. Each old passage stands once in its file after the pairs above. `<day>` and `<his words>` are filled in from his answer.

### The brief, `docs/planning/m12-security-scans.md`

**D2's table:**

> ```
> | **Secrets** | On every full-scope change, and once a day on `main` | Any finding that is not in the list |
> ```
> ```
> | **Secrets** | On every push and pull request, also one of documentation alone, and once a day on `main` | Any finding that is not in the list |
> ```

**D2, documents:**

> ```
> **Ordinary documentation starts no search.** Nathan's words of 24 September 2026: *"I do not want any docs paths checked for CI unless they contain scripts, which they should not"*. Whether the search for secrets may run there all the same is his to decide (DM-153, CO2). Documents are searched either way, since each full-scope run and the daily one read the whole history; and whoever pushes searches first (the manager workflow, step 5).
> ```
> ```
> **Ordinary documentation starts the search for secrets, and nothing else** (Nathan, <day>: *"<his words>"*). His direction of 24 September 2026 stands for all the rest. Whoever pushes searches first all the same (the manager workflow, step 5).
> ```

**D6:**

> ```
> two jobs, both in the gate and both on full scope, by the same trusted classifier as today: **Secret search**; and **Security scans** (static analysis, and the advisories of a change to a lock). Ordinary documentation skips them as it does the twelve.
> ```
> ```
> two jobs, both in the gate: **Secret search**, always; and **Security scans** (static analysis, and the advisories of a change to a lock), on full scope, by the same trusted classifier as today. For ordinary documentation the gate expects the first to have passed, and all else to be skipped.
> ```

**Acceptance check 8:**

> ```
> a documentation change passes with both new jobs skipped, as the twelve are; a full one needs both.
> ```
> ```
> a documentation change passes with the secret search run and all else skipped; a full one needs both new jobs.
> ```

### The CI policy, with M12's pull request, `docs/operations/ci-and-branch-policy.md`

**The section "Security scans":**

> ```
> - **Ordinary documentation starts no search** (Nathan, 24 September 2026). The next full-scope run and the daily one read it with the history.
> ```
> ```
> - **Ordinary documentation starts `Secret search`, and nothing else** (Nathan, <day>).
> ```

**What documentation skips:**

> ```
> It skips the application jobs (twelve since AC1-B), the two security jobs (M12) and code/security review.
> ```
> ```
> It skips the application jobs (twelve since AC1-B), the job `Security scans` (M12) and code/security review. The search for secrets alone runs on it (Nathan, <day>).
> ```

**The gate:**

> ```
> or for all fourteen explicitly exempt and skipped, after successful classification
> ```
> ```
> or for a passed `Secret search` with all thirteen others explicitly exempt and skipped, after successful classification
> ```

### Root instructions, with M12's pull request, `AGENTS.md`

**The rules on reviews:**

> ```
> Ordinary documentation runs neither application CI nor code/security review.
> ```
> ```
> Ordinary documentation runs neither application CI nor code/security review; the search for secrets alone runs on it (Nathan, <day>).
> ```

## 9. Notion

Read by ID or by its row, and right for `6982a69b`: AC2's row, whole; M12's, M11's, AC3's and P09.4a's, by their fields; and, looked up in their pages and not read whole, Implementation Control's status and the Dev Manager page's rows for DM-152 and DM-153. I found no mismatch, and wrote nothing there.

## 10. What I read and ran

- **Read whole:** the consultation; the brief; PF01's P09 on security testing and its revision note 1.27; the CI policy; `scripts/change_scope.py`; `AGENTS.md`; the owner directions OD-51, OD-52, OD-58, OD-75, OD-100 and OD-121 to OD-124; the carried items for M12 and for the workflow's next change; what changed in PF02 since `266b893d`, with AM20-25 and AM20-26.
- **In part:** the manager workflow; the charter; `foundation.yml`, for its classifier, its gate and what its jobs install; the server's views, its start and its settings.
- **DM-152's three pairs** are in, the third with the third kind that its message asked for, and so is the message's other point. Pull request 81 is merged at `baa30bb2`, and `main`'s run 53027803048 passed, fourteen of fourteen, first attempt.
- **Run in a clean environment, on copies,** with tools from the package registries: OSV-Scanner 2.8.1 on the ten locks, whose answer was that of my own queries of osv.dev in every one; Gitleaks 8.30.1 on the history, with its rules and with ours, on planted secrets, a merge and a second branch; Ruff 0.16.8; Semgrep 1.190.0 with its public rule sets, its reporting turned off; zizmor 1.34.0; ESLint with the app's lock; `npm update` on three locks; and an export of the app for both phones and the web, with source maps. osv.dev and the registries were asked by package name and version alone.
- **Limits.** Semgrep's own repository of rules was not read, since GitHub is open to me for this repository alone. The faults that I planted are mine, and not the manager's 27. Whether a cloud session can fetch the tools' release files is not tried: I built the two from their published source.
- **Not run:** the database suites, the rendered tests, the journey, a phone, and any of this in GitHub's runners.

Status: complete
