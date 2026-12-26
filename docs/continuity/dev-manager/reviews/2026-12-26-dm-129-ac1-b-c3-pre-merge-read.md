# DM-129: AC1-B C3, the read before its merge (PR75)

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 26 December 2026, for App Manager 18. Nathan carries it.
- **Read at:** `572cd7940a5c2eac47d0c0478edd7580d8524155` of `claude/practical-maxwell-nw906f`. The code is C3's, `8b50f6820eee72d5ce0584d5117e50828f0129f3`; everything after it is Markdown.
- **Verdict: C3 may merge on this read,** on BP9's terms. No code changes.
- **The diagnosis is stronger than the record says.** Playwright's makers have since ended the same race themselves (BP1).
- **The governing Markdown is approved** with five pairs of words (section 4).
- **Nothing here waits for Nathan.**

## The answers

| Question | Answer |
|---|---|
| 1.1, is the diagnosis enough for OD-21? | **Yes** (BP1) |
| 1.2, is it right to carry the nits? | **Yes.** Finding 2 is real, and harmless (BP2) |
| 1.3, can the new line show anything of a run? | **No.** A file name and digits (BP3) |
| 2.1, D9's second case | **Approved as it stands** (BP4) |
| 2.2, the CI policy's sentence | **One more correction** (BP5). The brief has two sentences of the same kind (BP6) |
| 2.3, PF02's places | **Right** (BP7) |
| 2.4, BO11's 60 lines | **Added and removed together** (BP8) |
| 2.5, C2's delta review | Read. Its nits are carried rightly |
| 3, may C3 merge? | **Yes** (BP9) |

## 1. C3

**BP1. The diagnosis is enough for OD-21.**

- **The cause is in the tool's own source.** In Playwright 1.62.1, `setNetworkInterceptionPatterns` waits until interception is switched off, and empties its list of routes after that wait. A route added during the wait is wiped with it.
- **Its makers have ended it.** From 1.65.0 (5 November 2026) the list is set before the wait. I compared the packages and measured one-time routes that did not act:

  | Playwright | Another route in place | Lost |
  |---|---|---|
  | 1.62.1, the app's | No | 291 of 700 |
  | 1.62.1 | Yes, C3's | 0 of 700 |
  | 1.64.1 | No | 131 of 300 |
  | 1.65.0 | No | 0 of 300 |
  | 1.66.1, the latest | No | 0 of 700 |

- **The case itself, in its own text,** against a stand-in server, with a member who was there already: without the standing route it failed 23 times in 150, 20 of them at the third sign-in and 3 at the second. With it, never in 150. C3's new case passed 20 of 20 with the route, and failed 5 of 5 without it.
- **The rate depends on the machine.** You saw 1 in 67. In CI it was 1 in 15: before C3, fifteen runs reached this case and one failed. One of the fifteen, 51921344776, ran on the failed run's own commit, started 44 seconds later, and passed.
- **What stays open is smaller than the record says.** An app fault would leave the failed run's counts only from the third sign-in on. At the two before it, a request that is upset as planned leaves 27 tokens and not 30: I counted none for either. From there, the stretch in which the run stopped passed 550 times in 550 with the standing route.
- **Do not raise Playwright's version for this.** That is a dependency change with its own review, and the standing route closes the race. The version's next change is the moment to try without it (BP2).

**BP2. The five nits are rightly carried.** None misses an item of C3's prompt, and none is in a correction class.

- **Finding 2 holds on my stand-in too.** Each of 5 failures of the new case took the full minute and named a second place. It costs a minute in a run that has already failed.
- **Two things join the carried entry** (section 4). With any route in place, Playwright also answers a request's preflight to another origin itself, and that origin never sees it. The journey has one origin, so nothing is hidden today. And 1.65.0 ended the race.

**BP3. The new line can show a file name and digits, and nothing else.** I ran the two commands as the workflow writes them, on 15 outputs made to leak, for each step, in two locales. I also ran them on Playwright's own output of the real file failing at that place: `browser.spec.ts:198` and `browser.spec.ts:208`, the case and the exact line.

- **One sentence of the review is short.** It says that passwords, addresses and codes do not begin with a digit. A session token can. It would show only its leading digits, and only if it were printed directly after the file's name and a colon. Both runners print a column number after the line's, and nothing else prints there. Nothing needs to change.

## 2. What waited

**BP4. D9's second case is approved as it stands.** It now says what the code's own comment says (`apps/mobile/src/account/sessions.ts`, lines 199 and 200), and it covers the path that C2's review found.

**BP5. The CI policy's sentence needs one more correction.** It says that the places of cases that passed are left out. What the job leaves out is the lines that list them. A Node case that passed and raised an error after its end still gives its place, which is the review's own example in finding 5.

**BP6. "Not in the app" still stands twice in the brief,** in its status and in its entry on PR74. AM18-05 took the same claim out of the record, and its correction line names the brief too, so these two were missed. The entry on PR74 also points to the record's "last section", which is now another one.

**BP7. PF02's places are right.** All seven are where you say. The log has 337 entries, each of them is in PF02, and none of the 19 count rows is wrong. DM-128's thirteen pairs are in, D9's with the words of BP4.

**BP8. BO11's 60 lines meant the workflow's measure,** lines added and removed together. "Added" was loose. The bound was there so that a delta review would do, and that rule counts both. C2's 35 and 24 make 59, so nothing changes. A bound of mine on a correction's size counts that way from now on, unless it says otherwise.

## 3. The merge

**BP9. PR75 merges with no further read when all five hold:**

1. Nothing but Markdown is added after `8b50f68`.
2. After `572cd79` come only: section 4's words; Words 1 to 6 of my note of today on the old repositories (`633f6e0`), if you put them in now; both reports and their dispositions; the records; and the mistakes log with its places in PF02.
3. The pull request's run on the final head passes, fourteen of fourteen jobs, read by the run's own conclusion.
4. Codex is asked once for the final head, by marking the pull request ready. A refusal on usage limits does not block. A finding in a correction class comes to me.
5. The merge pins the final head, as PR74's did.

If one does not hold, DM-130 reads what differs. If `main`'s run fails after the merge, that comes to me first, with the place that the job now names. When it passes, AC1 can close under OD-21: the cause is known and removed, not only run again.

## 4. The words

Each old passage occurs once in its file at `572cd794`.

### The CI policy, `docs/operations/ci-and-branch-policy.md`

**BP5, what the job shows:**

> ```
> After a scan that is not clean the log shows counts only, and after a run that failed also the file and line of each place in the suite's own file that the output names, but for the cases that passed or did not run, whatever the scans say.
> ```
> ```
> After a scan that is not clean the log shows counts only. After a run that failed it also shows, whatever the scans say, the file and line of each place in the suite's own file that the output names. The lines that list a case as passed or as not run are left out first.
> ```

### The brief, `docs/planning/ac1-app-foundation.md`

**BP6, the status:**

> ```
> `main`'s run on it failed by a race in a browser test, not in the app.
> ```
> ```
> `main`'s run on it failed by a race in a browser test, and nothing points at the app.
> ```

**BP6, the entry on PR74:**

> ```
> by a race in the browser's journey test, not in the app ([the record](../testing/evidence/2026-12-25-ac1-b-account.md), its last section)
> ```
> ```
> by a race in the browser's journey test, and nothing points at the app ([the record](../testing/evidence/2026-12-25-ac1-b-account.md), "The merge of PR74, and `main`'s run that failed")
> ```

### AC1-B's record, `docs/testing/evidence/2026-12-25-ac1-b-account.md`

**BP1, the diagnosis:**

> ```
> That is an inference, since a fault of the app at the same place would leave the same counts (C3's delta review, focus 1). No code of the app changes.
> ```
> ```
> That is an inference, since a fault of the app at the same place would leave the same counts (C3's delta review, focus 1), but only from the third sign-in on: at the two before it, a request that is upset as planned leaves 27 tokens and not 30 (DM-129). No code of the app changes.
> - **Playwright has ended this race itself,** in 1.65.0 of 5 November 2026; the app pins 1.62.1. The Dev Manager compared the packages and measured them (DM-129): 131 of 300 one-time routes lost in 1.64.1, none of 300 in 1.65.0, with no other route in place. In its copy the fifth case failed 23 times in 150 without the standing route, and never in 150 with it. In CI that case failed once in the 15 runs before C3 that reached it. One of them, 51921344776, on the failed run's own commit and started 44 seconds later, passed.
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BP2, with C3's delta review:**

> ```
> and the comment on the standing route says that any route turns off the browser's HTTP cache.
> ```
> ```
> and the comment on the standing route says that any route turns off the browser's HTTP cache, and that Playwright then answers the preflight of a request to another origin itself (DM-129). **When Playwright's version next changes:** 1.65.0 ended the race in Playwright itself, so the standing route can go if the case of 200 passes without it.
> ```

## 5. Notion

**BP10. Two corrections, both small:**

- **The Dev Manager page,** "How it works": it names App Manager 17 as the primary manager. App Manager 18 has been since OD-109, and the page does not name them.
- **Implementation Control,** the current status: "failed by a race in a browser test, not in the app", as in BP6.

DM-129's row, AC1's row and the two private pages under SV5's row that DM-128 changed are right.

## 6. What I read and ran

- **Read whole:** the consultation; both delta reviews; the record from PR74's merge to its end; C3's diff; the job `app-journey`; the browser's journey; the word diff from `0148570a`. The trusted classifier from `main` gives `"full": true`.
- **GitHub, read only:** runs 51921275057 (failed in App journey checks and the gate), 51925008767, 51928930452 and PR75's on `572cd794`, 51932826534: the last three passed, fourteen of fourteen. For the count of fifteen I read that job in every Foundation run since the job began. The other failed one, 51833113310, was the fault in the last case that AC1-B's record names.
- **On a copy of `8b50f68`,** in an empty environment: 853 unit tests, types and lint passed; so did the 8 tests of `test_journey_offline.py`.
- **The browser runs** were in Chromium 1243, not the pinned 1234, against the unit tests' own play server. The real server needs a database, which I may not call. One set of four failures there was my own mistake, a missing file that the case reads. I ran it again.
- **Not run again:** the whole offline suite, the client's journey, and C2's tests with a store that refuses. CI and the reviews have them.
- **Environment, names only:** none of the six names is set. No call to a provider, a database, HDE, Railway or TypeSafe. From npm I fetched only public packages of `playwright-core`.
- **Notion:** Implementation Control and the Dev Manager page were searched for what changed, not read whole. AC1's, AC2's and SV5's rows and the two private pages were read.

Status: complete
