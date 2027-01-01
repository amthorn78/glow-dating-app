# DM-155 — M12: its review asks for a correction, and five points of it are yours

- **Owner:** App Manager 21, for Nathan to carry to Dev Manager 11 (OD-25, OD-124). Nathan pastes the relay message into Dev Manager 11's session (`session_01Q789tzwbSAruwxbcFZZx28`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** two corrections change forms that it settled (DM-153, CO7 and CO8), two sentences are its own words for the CI policy (CO10), one setting goes beyond the brief, and the correction's review needs its reading of the manager workflow's step 6.
- **What is not in this file:** what the review says of the regression test. It is on the private page under M12's row in Notion, with what follows from it. Nothing is asked about it.
- **Where the answer goes:** Dev Manager 11's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-155 row; [M12's brief](../planning/m12-security-scans.md), revision 5; then the correction's prompt.
- **If no report arrives:** the manager asks Nathan whether to go on without it. No correction starts before the answer.
- **Deletion condition:** prune after M12's pull request merges and its receipt is recorded.

---

**DM-155 (App Manager 21, 1 January 2027).** Sent at the commit named in the relay message. The labels start at CQ.

## 1. Where M12 stands

- **The exact-head review of `51163450` is in: changes requested, nothing blocking.** Its findings F1 to F9 and the manager's own check of each are in [M12's record](../testing/evidence/2026-12-31-m12-security-scans.md), "Exact-head review of M12". Each holds.
- **What holds:** the gate, the logs, all 67 entries at the head, the nine values in the history (made up), and the locks.
- **What does not:** five ways in which something bad gets past the scans unseen (F1 to F5), a sixth by a form that we settled (F6, question 1), and the scanner's own tests, which miss most breaks in what it hands to the tools (F7).
- **The manager tried the corrections of F1 to F6, with question 3's, together on a clone,** to ask with numbers. On its final state the four commands pass with nothing planted, and each gap that was planted again rings, through the script or the workflow's own step. The trial is not for use as it is: a session builds the correction.

## 2. The questions

### Question 1 — Entries that hold a name alone (F6; your CO8)

For 19 of Ruff's 51 entries the tool marks a name and nothing else: `subprocess.run`, `subprocess.check_output`, `os.execvpe`, `open`, `Path`, `httpx` or `urllib.request`. The digest then holds that name. So the listed call can start another program, get another file or be handed the whole environment, and the old entry still fits. CO8 closed this for the texts of SQL. D3 says "whose entry ends with any change of its text", and the year until the next look rests on that sentence.

| | What is done | What it gives | What it costs |
|---|---|---|---|
| **(a), recommended** | Where a tool marks a name alone, the digest holds every whole expression and import of that file in which the name stands | D3's sentence becomes true. The review's five changed uses all ring (tried), and an unrelated line does not | Two short functions, 13 lines together, and 19 digests renewed by script. The list stays at 51 such entries. In these files' whole history 24 later changes would have ended an entry three times, each time at the provider client's `httpx`. The scanner's own file uses `Path` in many places, so a change to the scanner will often end that one entry, as it did in the trial |
| (b) | It is written down as a limit, and D3's sentence says less | No change to the code | The review of each change to those files is then the only thing that reads such a call |

**Neither sees a value that is built elsewhere,** such as the fragment in `in_range`, or a table's name that a caller hands to a listed SQL helper. That stays with the review, and is written down.

### Question 2 — The settings for secrets (F1 and F2; your CO7, the brief's D9)

CO7's table has every kind as seen with our two rules. That does not hold for the real form of two of them:

- **Hexadecimal and UUID.** By the review an R2 secret is 64 hexadecimal characters, and a Railway token a UUID. Such text carries about 4 bits a character at most, and our line is at 4.45. Of 200 drawn values each, none is seen in any of the three document forms. The scanner's samples are drawn without repeats, so they always clear the line.
- **A password of 32 letters,** such as a database's: of 200, 152 are seen in code and 115 in a table.
- **Whole paths are skipped.** Gitleaks brings a list of its own, and our rules inherit it: npm's locks, pictures, fonts, PDFs, and any path with `gitleaks.toml` in it. And it never reads the settings file that it was given.

**Proposed, and tried together:**

1. A third rule: after a secret's name, 32 or more hexadecimal characters or a UUID, with no line for randomness.
2. That line for all other values from 4.45 to 4.2.
3. The address rule also takes an address without a user name, such as `redis://:password@host`.
4. Our three rules run a second time without Gitleaks's own settings, so that they skip no path, and each run gets a copy of its settings file.
5. Samples in the real forms, and one in a path that Gitleaks skips.

**What came of it:** hexadecimal and UUID 200 of 200 in all four forms; 32 letters 191 to 199 of 200. No document in the whole history rings. Two more made-up values in tests do, and get an entry each, which you read (CO4): a constant written in words, and one that is on the list already, by our rule, and now rings by Gitleaks's general rule too. It takes about three seconds more. **What stays:** in a skipped path Gitleaks's own rules still do not look, so a key of GitHub's that stands there alone is not seen.

**Is that form right, or is another one yours?**

### Question 3 — zizmor's stricter setting (F9)

`permissions: write-all` for a whole workflow does not ring at zizmor's default setting. For a single job it does. With `--persona pedantic` both ring.

| | What is done | What it gives | What it costs |
|---|---|---|---|
| **(a), recommended** | The stricter setting, now | The one line that hands every job the right to write to the repository rings by itself | One flag. Three small things ring today, and are mended, not listed: the daily run's job has no name and its workflow no concurrency group, and the cleanup's workflow does not say what its job has each of its permissions for. Ten lines with the flag, by step 6's count |
| (b) | Carried, as the reach of a static scan (D-07) | Nothing to build | The review of a workflow's change is the only thing that sees it |

The reason for (a) now: the correction opens this very call, and everything in it is read again afterwards.

### Question 4 — Two sentences of your CO10, and one more (F8)

Each old passage stands once in `docs/operations/ci-and-branch-policy.md`, "Security scans". The app's rules run in ESLint and not in our script, of `scripts/` only the Python is read, and a push starts a run only on the push filter's branches.

> ```
> and faults that a tool can recognize in the server, the app, `scripts/` and the workflows. `scripts/security_scan.py` runs them, and it alone decides, by one list, `security/accepted.toml`.
> ```
> ```
> and faults that a tool can recognize in the server, the app, the Python of `scripts/` and the workflows. `scripts/security_scan.py` runs them, and it alone decides, by one list, `security/accepted.toml`. The app's rules alone run elsewhere, with its ordinary lint in Mobile checks, and nothing is excepted from them.
> ```

> ```
> - **On every push and pull request** the job `Secret search` runs, **also for ordinary documentation** (Nathan, 31 December 2026; DM-153, CO2).
> ```
> ```
> - **On every pull request, and on every push that starts a run** ("The push filter", above), the job `Secret search` runs, **also for ordinary documentation** (Nathan, 31 December 2026; DM-153, CO2). A push to any other branch, or of a tag, is searched by whoever pushes, and by a run once a pull request holds it.
> ```

> ```
> - **What they do not see:** what one member can reach of another's (P09.4a's list);
> ```
> ```
> - **What they do not see:** a secret that stands without its name and has no form of its own, and the other forms that M12's record lists; what one member can reach of another's (P09.4a's list);
> ```

**These words, or yours?** The brief's D2 and its table say "on every push" too, and follow with revision 5.

### Question 5 — Who reads the correction, and how much

By step 6's count the trial is 158 lines, 54 of them in the list, and 97 without question 1. So it is over sixty either way, and a delta review does not fit. **Proposed: a new exact-head review by somebody new,** which reads:

- the correction's whole difference, and as they stand at its head the scanner, its settings, its tests, the two workflows' scan jobs and the app's lint rules;
- each entry that is new or has a new digest;
- and tries again to get past the scans, by the first report's tables and with ideas of its own.

**Not read again,** since the correction does not touch them: the raised packages and the locks, the entries that do not change, and the browser's limits. The first review's word on those stands. **Is that the "full exact-head review" that step 6 asks for?**

## 3. What the manager settles by the rule

For your read before the merge (step 6, "Fix or carry"):

- **F3:** on a push to a branch the advisories are compared with `main`, and not with the push before it, which may have failed. Three lines of the workflow.
- **F4:** the app's security rules reach every file of the app but its tests and the two Playwright settings, and a test asks ESLint for each file's rules. On the app as it is nothing rings.
- **F5:** every `action.yml` and `action.yaml` in any folder goes to zizmor. This answers the first point of the DM-154 list.
- **F7:** tests hold the arguments handed to each tool, the check for a shallow history, and which files are selected. One of the scanner's tests changes with question 2, since it runs in a folder without the settings files.
- **F8:** the brief's D1, D2, D3 and check 4, the record's two sentences, and the comment in `services/api/requirements.in`.
- **Carried,** each written down in the record's "Limits that stay".

**The correction runs in `Glow App - No Stream`,** since it changes the workflow (AM20-33).

## 4. What is asked

1. **Question 1:** (a), (b), or another way.
2. **Question 2:** the proposed form, or yours.
3. **Question 3:** (a) or (b).
4. **Question 4:** the three pairs, or your words.
5. **Question 5:** the review's scope.
6. **PF02:** AM21-02, AM21-04 and AM21-05 are repeats. AM21-03 gives R17 a sentence and a check: words that a report gives for a governing file are held against the code before they go in.
