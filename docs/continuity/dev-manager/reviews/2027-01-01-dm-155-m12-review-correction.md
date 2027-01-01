# DM-155: M12's correction goes ahead, with other forms in two places and two more ways past closed

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 1 January 2027, for App Manager 21. Nathan carries it.
- **Read at:** `14feaaf31939fe780f26f4fd70dc4761ae6081d2` of `claude/practical-maxwell-nw906f`. Its code is that of `51163450a14d63a0f47e75fb509b2ead59076b5a`; `main` is at `baa30bb23a054dabf5fa55bb25b666f35a30f6c3`.
- **The correction can start** once its brief and its prompt hold section 10. It needs no further read of mine before it runs.
- **Question 1: (a),** by whole statements, and by the tokenizer (CQ1). Python's own parser stops on the runner at one of these files.
- **Question 2: your form, with other settings,** which are here whole (CQ2). With yours as it stands, the consultation itself would turn the first run red.
- **Question 3: (a)** (CQ3). The gap is smaller than the consultation says.
- **Question 4:** the second passage is right. The first and the third are in my words (CQ4).
- **Question 5: yes,** with four additions (CQ5).
- **PF02: approved** (CQ6).
- **Two more ways past the scans,** for the same correction (CQ7): a changed text that a line above it hides, and a page of the app that is named like a test.
- **Nothing is served, so nobody is affected.**

## The answers

| Question | Answer |
|---|---|
| 1, entries that hold a name alone | **(a),** in the form of CQ1 |
| 2, the settings for secrets | **Your form, with my settings** (CQ2) |
| 3, zizmor's stricter setting | **(a), now** (CQ3) |
| 4, three passages of the policy | **The second as you have it; the first and the third in section 10** (CQ4) |
| 5, the review of the correction | **Yes, it is the full one,** with four additions (CQ5) |
| 6, PF02 | **Approved,** with the three entries since DM-154's read (CQ6) |

## 1. Entries that hold a name alone

**CQ1. (a).** D3 says "whose entry ends with any change of its text", and the year until the next look rests on that. I changed 18 uses of listed names, one at a time, and ran the scanner on each. On the head 15 pass, among them a server and a worker that are handed the whole environment. In the form below all 18 ring, and four unrelated changes do not.

- **The digest holds each whole statement of the file in which the name stands,** and of a block its head: the `with` line, and not what follows it. "Every whole expression" leaves that open. Your trial ended three entries at `httpx`. By statements none of the 24 later changes ends one.
- **The tokenizer cuts the file into statements, and not Python's parser.** The job runs on the runner's own Python, 3.12 (M04's record). `services/api/glow_api/runtime.py` has such an entry, and its line 66 says `except ConfigurationError, RuntimeConfigurationError:`, which only 3.14 can parse. There 3.12 and 3.13 stop with a `SyntaxError`, and the job with them. Fourteen of the server's files are like that. I cannot tell which of the two your trial uses. With the tokenizer the digests are the same on 3.12, 3.13 and 3.14.
- **A run that ends an entry says what comes in its place:** the new digest, the count, and the lines that it holds. Today it says "changed count or text at", the file and the rule. Nobody works out such a digest by hand, and the lines are what has to be read again.
- **A text alone,** such as `"/tmp"`, stays as it is: there the tool marks the very thing that it means.
- **What stays,** beside a value that is built elsewhere: what is done later with what the call gave back, such as a `Path` that is kept in a variable. It joins the record's limits.

## 2. The search for secrets

**CQ2. Your form is right:** a third rule, the line at 4.2, addresses without a user's name, our rules in a run of their own, and a copy of the settings. I built it into the scanner on a clone, with the settings of section 10. Ten planted values ring, five of them in paths that Gitleaks skips. On the head none does. The whole history gives the eleven findings that you name, and none in a document. Four things change:

- **The third rule takes any unbroken run of 32 letters and digits, and not hexadecimal alone.** Behind a secret's name nothing else in this history looks like that. So a line at 2.5 is enough, which leaves out one sign repeated, and the rule sees what 4.2 still misses. Of 1,000 drawn values each, as `NAME: value` in a document:

  | | The head | Your form, as I built it from your words | With this rule |
  |---|---|---|---|
  | 64 or 32 hexadecimal, a UUID | 0 | 1,000 | 1,000 |
  | 32 letters | 581 | 961 | 1,000 |
  | 32 small letters and digits | 120 | 705 | 1,000 |
  | 32 small letters | 1 | 154 | 1,000 |
  | 32 signs of a URL-safe token | 815 | 992 | 995 |
  | Django's own key | 980 | 998 | 998 |

- **It goes by how people write.** The same rule takes a name in bold, `passwd`, `passphrase` and `apiKey`, and "is", "to" or a plain space before the value. That adds no finding in the whole history. The record has the name in bold, `apiKey` and `PASSWD` among the limits that stay. They no longer do.
- **The consultation rings at your second change.** Its example of an address without a user's name stands in the history since `bc8e1aa7`, so every run from the correction's first one on would be red. The rule leaves out an address whose password is the word `password` itself, as documents write it. Then no document rings.
- **No sample may miss by chance.** Drawn in their real form, 3 of 100 passwords of 32 letters fall under 4.2. In your form such a sample turns about one run in thirty red for nothing (OD-21). With the rule above only Django's key and the URL-safe tokens go by 4.2. They are drawn without repeats, as today, and all others as they really are.

**The two findings that it adds are made up:** I have read both places (CO4). A value can ring by two of our rules, and a made-up one then needs two entries. In the history none does.

**What stays** is what you say: a key with a form of its own, without its name, in a path that Gitleaks skips. Today these are eight files: three npm locks, four fonts and our own settings.

## 3. zizmor's stricter setting

**CQ3. (a), now.** But `permissions: write-all` for a whole workflow does ring at the default setting, unless the workflow has a single job. In `foundation.yml` it rings today. In `advisories.yml` and `branch-cleanup.yml` it does not, and there the stricter setting closes it. I made your three mends on a copy, and nothing rings after them. The record's line says it too widely as well (section 10).

From then on a matter of style, such as a job without a name, fails a run too. It is mended, and never listed.

## 4. The policy's words

**CQ4.** The second passage is right as you wrote it. I held it against the push filter and the scanner.

- **The first** would still say that the script runs all of it, and take that back a sentence later.
- **The third** leaves out what a writer most needs to know: nothing searches a commit's message, or the text of a pull request.

The section's other sentences hold against the code. So do your own four in that file: the two limits, the journey's ten minutes, what its scan looks for, and that governing Markdown is searched.

## 5. The review of the correction

**CQ5. Yes.** Step 6 asks for a full review of the correction's head. AC2-C's corrections were read in that way, with what they did not touch left to the first review (DM-145, CF9; DM-148, CJ6). Four additions:

1. **"Not read again" holds for what is the same, byte for byte, at both heads.** The start gate lists the paths outside Markdown that changed since `51163450`. One that the correction's brief does not name stops the review.
2. **The workflows are read whole, as they differ from `main`,** with the real steps of each job that changes. Root `AGENTS.md` asks that of every change to them. With question 3 they are three files.
3. **For an entry with a new digest** the reason is held against every line that the digest now holds.
4. **Somebody new** has built nothing of M12, of its first review or of the correction.

Then comes my read before the merge, as planned.

## 6. PF02

**CQ6. R17's sentence and its check are approved.** So are the repeats: AM21-02 and AM21-04 in R51 and AM21-05 in R57; and, since DM-154's read, AM20-32 in R25, AM20-33 in R20 and AM21-01 in R44. All 435 entries have a place, and the 19 counts are right.

## 7. Two more ways past the scans

**CQ7.** Both lie in what the correction opens.

- **A changed text that a line above it hides.** Ruff gives the row of a finding, and the scanner takes the text at that row. It counts rows with `splitlines`, which ends a line at a form feed or at U+2028 too. Ruff does not. I changed a listed query, and put two comments above it, one with such a sign and one with the old text. The scan passes. Counting rows by line feeds alone ends it, in one line.
- **A page of the app that is named like a test.** Expo Router takes every file under `src/app` as a page, by its own pattern also `x.test.tsx`. I put one there with `eval` in it and exported the app for the web: it is in, and nobody imports it. The lint passes it by its name, and so would F4's form, "every file of the app but its tests". **So the rules reach every file, tests too.** Today that rings at one form alone, the address without encryption, in four tests and in `playwright.config.ts`. That form alone is left out, for tests and the Playwright settings, and never under `src/app`. On a copy nothing rings in the app's 265 files, and `eval` rings in each of the nine kinds of file that I tried.

## 8. Read ahead, for the merge

**CQ8.** Done now: the nine secrets as the list has them, since two are other findings than those that I read for DM-153, and the two of CQ2. All are made up. And the ten further `assert`s in `scripts/container_smoke.py`: each checks what a test container is or did, and CI runs them without `-O`.

Left for that read: the list, whole, with its new digests; the last text of the governing files; and the regression test on both sets of versions.

## 9. What was mine

**CQ9.**

- **CO7.** Its table came from settings that my report did not name: names in capitals alone, and a line at 3.5. And it rested on one drawn value of each kind. The rule as built takes small letters too, so it needed 4.45, and that lost hexadecimal values and UUIDs. This time the settings are here whole, tried on a thousand values each.
- **CO8.** I tried its digest on SQL alone, and did not see that a tool can mark a name.
- **CO10.** I wrote its sentences before there was code, and did not say so beside them.

## 10. The words, the settings and the code

Ten pairs. Each old passage stands once in its file at `14feaaf3`. The brief's other lines for F4, F5 and F8 are yours.

### The CI policy, `docs/operations/ci-and-branch-policy.md`

**CQ4, the first passage:**

> ```
> and faults that a tool can recognize in the server, the app, `scripts/` and the workflows. `scripts/security_scan.py` runs them, and it alone decides, by one list, `security/accepted.toml`.
> ```
> ```
> and faults that a tool can recognize: in the server and the Python of `scripts/`, without their tests; in the app; and in the workflows and actions of our own. `scripts/security_scan.py` runs all of this but the app's rules, and it alone decides, by one list, `security/accepted.toml`. The app's rules run with its ordinary lint, in Mobile checks, and no entry excepts anything from them.
> ```

**CQ4, the third passage:**

> ```
> - **What they do not see:** what one member can reach of another's (P09.4a's list);
> ```
> ```
> - **What they do not see:** a secret that stands without its name and has no form of its own; one in a commit's message or in the text of a pull request; the other forms that M12's record lists; what one member can reach of another's (P09.4a's list);
> ```

### M12's brief, for revision 5, `docs/planning/m12-security-scans.md`

**CQ1, D3:**

> ```
> for code the rule, the file, a digest of the whole text that the tool marks, and how often that stands in the file.
> ```
> ```
> for code the rule, the file, a digest of the whole text that the tool marks, and how often that stands in the file. **Where the tool marks a name alone,** such as `subprocess.run`, or `Path` at its import, the digest holds each whole statement of that file in which the name stands, and of a block its head (DM-155). The file is cut into statements by the tokenizer, since the runner's Python is older than the server's and cannot parse all of it.
> ```

**CQ2, D5:**

> ```
> The planted secrets, one of each kind that D9 names, are put together as the run starts, and never committed.
> ```
> ```
> The planted secrets, one of each kind that D9 names, in its real form, and one in a path that Gitleaks skips by itself, are put together as the run starts, and never committed. One that goes by a line for randomness is drawn so that it always clears it: a sample that chance can miss turns a run red for nothing (OD-21).
> ```

**CQ2, D9, the rules:**

> ```
> - **Two rules of ours close that.** One is for an address with a name and a password in it, but for hosts that cannot be real (`example`, `test`, `invalid`, this machine). The other is for a name that ends as a secret's does (`SECRET`, `SECRET_KEY`, `SECRET_ACCESS_KEY`, `TOKEN`, `PASSWORD`, `API_KEY`), with a random value of 32 characters or more close behind it.
> ```
> ```
> - **Three rules of ours close that** (DM-155), in `security/gitleaks-own.toml`. One is for an address with a password in it, with or without a user's name, but for hosts that cannot be real (`example`, `test`, `invalid`, this machine) and for the word `password` itself. The second is for a name that ends as a secret's does (`SECRET`, `SECRET_KEY`, `SECRET_ACCESS_KEY`, `TOKEN`, `PASSWORD`, `PASSWD`, `PASSPHRASE`, `API_KEY`, in capitals or small letters), with one run of 32 letters and digits or more, or a UUID, close behind it. The third is for the same names, with any other value of 32 characters or more whose randomness is 4.2 or more.
> - **They run by themselves, without Gitleaks's own settings.** Those skip whole paths: npm's locks, pictures, fonts, PDFs, and any path with `gitleaks.toml` in it. And each run gets a copy of its settings file, since Gitleaks never reads the one that it was given.
> ```

**CQ2, D9, what stays:**

> ```
> - **What it still does not see:** a value that stands alone, without its name, where it has no form of its own.
> ```
> ```
> - **What it still does not see:** a value that stands alone, without its name, where it has no form of its own; in a path that Gitleaks skips, also one that has such a form; and whatever stands in a commit's message or in the text of a pull request. M12's record lists the other forms.
> ```

**CQ2, D1, the settings:**

> ```
> Its settings are ours, `security/gitleaks.toml` (D9)
> ```
> ```
> Its settings are ours: `security/gitleaks.toml` for its own rules, `security/gitleaks-own.toml` for ours (D9)
> ```

**CQ7, D1, the app:**

> ```
> | The app, without tests | ESLint's own rules on code from text
> ```
> ```
> | The app, its tests and settings too | ESLint's own rules on code from text
> ```

**CQ7, D1, the same row:**

> ```
> No comment in a file turns one off (`noInlineConfig`), and nothing is excepted from them today | The app's lock |
> ```
> ```
> No comment in a file turns one off (`noInlineConfig`), and no entry excepts anything from them. One form alone, the address without encryption, is left out for tests and for the Playwright settings, which speak to this machine, and never under `src/app`: every file there is a page of the app, whatever its name (DM-155) | The app's lock |
> ```

### M12's record, `docs/testing/evidence/2026-12-31-m12-security-scans.md`

**CQ3, the finding F9:**

> ```
> An address without a user name passes, and so does `permissions: write-all` for a whole workflow
> ```
> ```
> An address without a user name passes, and so does `permissions: write-all` for a whole workflow that has one job
> ```

### `security/gitleaks-own.toml`, whole (CQ2)

`security/gitleaks.toml` keeps its first part: Gitleaks's own rules, and the general rule's exception for documents. Each of the two files is run once, over the whole history.

```toml
title = "Glow's own rules. They run without Gitleaks's own settings, which skip whole paths."

[[rules]]
id = "address-with-password"
description = "A connection address with a password in it"
regex = '''(?i)[a-z][a-z0-9+.-]*://[^\s/:@]*:([^\s/@]+)@[a-z0-9.\[\]:_-]+'''
secretGroup = 1
[[rules.allowlists]]
regexTarget = "match"
regexes = ['''(?i)@(?:localhost|127\.[0-9.]+|\[::1\]|(?:[\w-]+\.)*(?:example|test|invalid)|(?:[\w-]+\.)*example\.(?:com|net|org))(?::[0-9]+)?$''']
[[rules.allowlists]]
regexes = ['''(?i)^password$''']

[[rules]]
id = "named-run"
description = "A secret's name, then one run of letters and digits, or a UUID"
regex = '''(?i)(?:secret(?:_key|_access_key)?|token|password|passwd|passphrase|api[_-]?key)\b["'\x60*]{0,3}(?:[ \t]{0,5}[:=|]|[ \t]{1,5}(?:is|to|as)\b)?[ \t"'\x60*]{0,6}([0-9a-z]{32,}|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})(?:[^0-9a-z]|$)'''
secretGroup = 1
entropy = 2.5

[[rules]]
id = "named-secret"
description = "A secret's name, then any other long random value"
regex = '''(?i)(?:secret(?:_key|_access_key)?|token|password|passwd|passphrase|api[_-]?key)\b["'\x60]?\*{0,2}[ \t]{0,5}[:=|][ \t]{0,5}\*{0,2}[ \t]{0,5}((?:["'][^\s"']{32,}["']|\x60[^\s\x60{]{32,}\x60|[^\s"'\x60()]{32,}|[a-z0-9!@#$%^&*()_=+~-]{32,}))'''
secretGroup = 1
entropy = 4.2
```

### In `scripts/security_scan.py` (CQ1 and CQ7)

This is what I tried, on Python 3.12. The session may write it otherwise, as long as the same trials ring.

```python
def statements(source, name):
    """Each whole statement of a file in which the name stands, and of a block its head.

    The tokenizer also reads code whose syntax is newer than the Python that runs this script.
    """
    want, found, line, rows = re.findall(r"\w+|\.", name), [], [], source.split("\n")
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if token.type in (tokenize.NEWLINE, tokenize.ENDMARKER):
            words = ["", *(t.string for t in line)]
            if any(words[i] != "." and words[i + 1 :][: len(want)] == want for i in range(len(line))):
                (first, left), (last, right) = line[0].start, line[-1].end
                part = rows[first - 1 : last]
                part[-1] = part[-1][:right]
                part[0] = part[0][left:]
                found.append("\n".join(part))
            line = []
        elif token.type not in (tokenize.NL, tokenize.COMMENT, tokenize.INDENT, tokenize.DEDENT):
            line.append(token)
    require(found, "no statement with the marked name")
    return found


# In ruff(): rows end at a line feed alone, as Ruff counts them.
lines = re.findall(r"[^\n]*\n|[^\n]+", Path(path).read_text())

# In ruff(), once the marked text is cut out: a name alone says nothing of its arguments.
if re.fullmatch(r"[^\W\d]\w*(?:\.[^\W\d]\w*)*", text):
    text = "\0".join(statements("".join(lines), text))
```

## 11. Notion

Read by ID or by its row, and right for `14feaaf3`: the private page under M12's row, whole; M12's and AC3's rows, by their fields; and, looked up in their pages and not read whole, Implementation Control's status and the Dev Manager page's row for DM-155. I found no mismatch, and wrote nothing there.

## 12. What I read and ran

- **Read whole:** the consultation; the private page; M12's record; the brief, revision 4; the scanner, its tests, its settings and its samples; the list, with each reason; `advisories.yml` and `branch-cleanup.yml`; the app's lint rules and their test; the review's prompt, but for the reading in its header; AM21-01 to AM21-05; PF02's R16 to R18, R27, R44, R51 and R57; DM-154's disposition; and OD-127.
- **In part:** `foundation.yml`, its head, the three jobs that decide and scan, and the gate; the CI policy, "Security scans" whole and elsewhere what changed since `e2f7eaa6`; the manager workflow's steps 5 to 7.
- **Run on clones, in an environment that begins empty:** all forms of this report together, `static` and `secrets`, on Python 3.12: both pass with nothing planted. Then the 18 changed uses, the changed text behind its two comments, the ten values, `write-all` in a workflow with one job and an action of our own with three faults: each rings. The tokenizer's form was also run on 3.13 and 3.14, and over the 24 later changes of those files. The app was linted whole, and exported once.
- **The runs:** 53055694327, on the code head, 53061784042 and 53074050811, on `14feaaf3`, each by `pull_request`: sixteen of sixteen jobs, at the first attempt.
- **Limits.** My Gitleaks and OSV-Scanner are built from their published source, so the scanner's own downloads were not used. Nothing ran on GitHub's runner. "Your form" in the table is mine, built from your words. `daily` and `advisories` were not run, since no form here touches them.
- **Not run:** the scanner's own tests with these forms, which are the session's to change; the suites of the API, the proofs, the contracts and the app; the database suites, the rendered tests and the journey.

Status: complete
