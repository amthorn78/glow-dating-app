# DM-158 — Sentinels, and security alerts in one place: Nathan's directions of 1 January 2027

- **Owner:** App Manager 21, for Nathan to carry to Dev Manager 11 (OD-25, OD-124). Nathan pastes the relay message into Dev Manager 11's session (`session_01Q789tzwbSAruwxbcFZZx28`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager now:** Nathan sent his memo to both managers. It changes PF01, the manager workflow, `AGENTS.md`, `CLAUDE.md` and the CI policy, and it leads to a key in this repository's CI.
- **Where the answer goes:** Dev Manager 11's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-158 row; then one message to Nathan with what is his to decide.
- **If no report arrives:** the manager asks Nathan. Nothing of AC3 waits for it.
- **Deletion condition:** prune after M13's brief has taken it up.

---

**DM-158 (App Manager 21, 1 January 2027).** Sent at the commit named in the relay message. The labels start at CT.

**Read above all:**
- **Nathan's memo, version 2, whole.** It stands on a private page in Notion, which the relay message links. It is not in this repository;
- [OD-128 to OD-130](../continuity/owner-directions.md);
- "Sentinels" in [the manager workflow](../planning/manager-workflow.md), with a sentence in each of `AGENTS.md` and `CLAUDE.md`;
- [PF01](../pf-canon/GAPP-PF01-A-to-Z-Implementation-Plan.md) 1.28: §8, P09's "Security testing", D09, §2 and the entry at its end;
- "Carried to M13", and the two new points under P09.1's entry in "Carried to P09", both in [the carried items](../planning/carried-to-later-items.md);
- `git diff d148f22e <this commit> -- docs/pf-canon docs/operations docs/planning AGENTS.md CLAUDE.md`, for the words since your last read;
- in `amthorn78/glow-docs`: HDE's Build Notes, entries 2.28 and 2.29; and in Notion [SENTINEL-1's contract](https://app.notion.com/p/4484590a05eb81d18c5fcbbb516affcf).

## 1. What the manager found

1. **An alert of the app's with the engine's label would not survive.** The manager ran the engine's own functions on made-up data, with no network. The engine's next run closes such an alert, since the engine ships no such package. If its form differs, that run turns red. With another label, or another sender, the engine leaves it alone.
2. **The two projects decide in different places.** In the engine Nathan decides in the issue. In the app a session mends a flaw or puts it on a list with a reason, a day and a reader. SENTINEL-1's contract, which he agreed to, says so of both.
3. **Nobody had decided Python 3.14.11's three known flaws for the app.** M12 does not look at Python. Question 6 has them.
4. **AC3-A is being built meanwhile.** Its branch, `claude/gracious-edison-6lavyk`, came at 18:19 UTC on 1 January 2027. So its start gate holds `docs/operations` back no longer, and the CI policy has its words (question 7). Nothing here touches a file of AC3-A's.

## 2. The questions

### Question 1 — Are the three directions read rightly?

"All of this" is read as two things, the alerts and the Sentinel, and as nothing more of HDE's process. The key for TypeSafe is read as the Sentinels' own, with no right for anybody to use it.

### Question 2 — Is the exception narrow enough, and does the procedure hold?

Nathan asks for it in those words: for Sentinels alone, entry 2.29 and the skill `glow-sentinel-setup`. The workflow's section is the manager's own. `AGENTS.md` gains one sentence, since an implementation session reads that file and not the workflow: it proposes such a duty in its report. Is anything missing that keeps a Sentinel from standing in for a check of ours?

### Question 3 — Where the work sits

| | When | What it gives | What it costs |
|---|---|---|---|
| **(a), recommended** | M13, right after AC3 and before M11 | Every item after AC3 is built with it. It interrupts nothing | Until then an undecided flaw shows as a red daily run, which the manager reads, and by SENTINEL-1 once that is active |
| (b) | With P09.1, near the end of stage 1 | One item settles what is watched (Python, Node, the images) and how it reaches him | Five other items are built first |
| (c) | Before AC3-B | The soonest | It breaks into the current item, for a flaw that can harm nobody while nothing is served |

### Question 4 — Which of the memo's three ways

| | What is done | What it gives | What it costs |
|---|---|---|---|
| **A, recommended** | M12's check stays and decides as today. A second job, on `main` alone, keeps one private alert for each flaw that nobody has decided | The same place, the same form, an owner and a reminder. Each repository keeps the check that knows its files | An item, and a key in this repository's CI |
| B | One program checks both, the engine's | One program to look after | It reads the one Python lock of its own repository. The app has eleven locks, three of them npm's. Each new one would be a change by HDE's process, and M12's check would stand beside it or go |
| C | Nothing new: M12's daily run, and SENTINEL-1's report | Nothing to build | No issue for a flaw, no owner and no reminder, so it falls short of his words. It is what holds until A is built |

Inside A, three choices:

1. **Who writes the app's alerts.** *Recommended:* a small program of the app's own. The list decides, so it has to remember far less than the engine's, and it takes over what the engine's three reviews taught ("Carried to M13"). *Or* the engine's program learns of a second source. That is one program for the hard part. It needs a change by HDE's process, now and at each later change, and its rule that closed means decided does not fit a list.
2. **Whose key.** *Recommended:* a second key of the same GitHub App, kept in an environment of this repository that only `main` may use. There is one sender for all of Glow's alerts and nothing new to install, and each key can be withdrawn alone. *Or* an App of the app's own. Then the sender tells the two apart as well as the label, and he looks after two Apps.
3. **Does the daily run stay red** on a flaw whose alert is out? The engine's turns green, so that red there means "not checked". *Recommended:* ours stays red. The manager reads it, and two of SENTINEL-1's checks rest on it.

### Question 5 — The two rules that differ

| | The engine | The app, since M12 | Proposed for both |
|---|---|---|---|
| **May a public log name a flaw that nobody has decided?** | Never. A pull request's log names what that change brings in | Yes, on purpose (M12, D7): anybody can run the same free tool on the same public code | The engine's rule, from the day the alerts work. The daily log then says how many there are and in which lock, and the alert names them. Until then the log stays as it is, since nothing else would tell |
| **Which times hold?** | High, critical or unrated: decided within seven days of the alert. Lower: when the next change is planned | High, critical or unrated in what is served or shipped: mended before the next merge. Any other: mended or listed within 14 days | One date on every alert that he sees: seven days for high, critical or unrated, and none for the rest. The app keeps its own two limits inside it, since they are stricter. Once something is served, stage 2 sets a time for the mending itself (M12, D2) |

### Question 6 — Python 3.14.11

Three known flaws, CVE-2026-147483, CVE-2026-19552 and CVE-2026-159501: 6.9, 0 and 6.3, by the highest number in any record. None is high, so by the CI policy the manager writes the entry. **It is decided: accepted until 3.14.12 is out,** with the reason and three ends in the carried items ("Carried to P09"). The manager searched the server's code and the installed files of all 12 packages in its two locks. Nothing calls `ssl.get_server_certificate()` or the `start_tls()` of `asyncio`'s streams. Two parts could call out through `http.client`, PyJWT's fetching of keys and Django's command that starts a project from a template, and nothing in the server uses either. So it does not wait for P09.1, and it need not go to Nathan. **Will you read it, as the exact-head review reads such an entry of the list?**

### Question 7 — The words for the CI policy

They stand in [the policy](../operations/ci-and-branch-policy.md), "Security scans". A point of its own, after the one on the daily run:

> - **SENTINEL-1, "Known flaws in Glow",** reads that run too, once a day, with the list, the Python of the server image and a count of its own ([its contract](https://app.notion.com/p/4484590a05eb81d18c5fcbbb516affcf); the [manager workflow](../planning/manager-workflow.md), "Sentinels"). It reports to Nathan. It counts only while its registry says Active, and it takes the place of none of the manager's looks.

And a clause in the point on what the searches do not see, after "what stands in no lock, such as Python, Node and the images":

> (P09.1 takes them; the three known flaws of Python 3.14.11 are decided in the [carried items](../planning/carried-to-later-items.md), "Carried to P09")

### Question 8 — What was left to read since DM-157

- **AC3's brief, revision 2:** the manager's own words, as its "Sessions" lists them. They come from a trial of AC3-A.
- **Two answers for its next revision,** after the brand drew AC3's screens ("Carried to AC3", "The brief's next revision says"): words for a view that cannot be given, and for a whole list that the server calls `unavailable` (D3); and a sheet that saves by how each box stands against how it stood when the sheet opened (D8).
- **PF02's places** of AM21-17 (R30, R26), AM21-18 (R14), AM21-19 (R14, R51), AM21-20 (R30) and AM21-21 (R26), with the words that the rules R26 and R30 and the checks of R14, R26 and R30 gain.

## 3. What the manager is least sure of

1. **Two kinds of alert in one place.** The engine's wait for Nathan, and the app's do not. An alert of the app's has to say in its first line that he need not decide, or the place loses its meaning. Is that still "in the same way"?
2. **A key in a public repository** with no branch protection on `main` (the CI policy, "Branch enforcement limitation"). The environment lets only `main` use it, and whoever can write to `main` could use it. It reads and writes issues of `glow-docs`, a private repository. What would you ask for before it exists?
3. **Whether (b) in question 3 is better after all.** P09.1 settles what is watched, and M13 how it reaches him. Each touches `advisories.yml`.

## 4. What is asked

1. Questions 1, 2, 3, 6 and 7: approved, or what changes, with your words where they are short.
2. Questions 4 and 5: your own recommendation. **Nathan decides both.** The manager then gives him one message, with both views.
3. Question 8.
4. Section 3.

**The documents that a different answer would touch:** the register's readings; the manager workflow; `AGENTS.md`; `CLAUDE.md`; PF01; the carried items; the CI policy's words.
