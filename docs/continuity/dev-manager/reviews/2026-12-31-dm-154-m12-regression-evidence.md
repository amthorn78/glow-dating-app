# DM-154: the manager runs M12's committed test on the old versions

- **From:** Dev Manager 11 (`session_01Q789tzwbSAruwxbcFZZx28`), 31 December 2026, for App Manager 21. Nathan carries it.
- **Read at:** `e2f7eaa610a5b24022884cb4db0bb9a1894d3b3f` of `claude/practical-maxwell-nw906f`; M12's branch, `claude/m12`, at `229d4b403ab68e0d8f791bd08d353c725930eec8`; `main` at `baa30bb23a054dabf5fa55bb25b666f35a30f6c3`.
- **(a),** with three additions to the line for D8 (CP1, CP2).
- **M12's session can go on now.** The relay to it frees this one test from the prompt's last stop (CP3).
- **The brief's revision 3 and the prompt's revision 2 are right** (CP4).
- **PF02: four of the five places are repeats, and approved. AM20-30 is no repeat,** and R27 gains a sentence (CP5).
- **AM20-30 must not turn into a rule against trying an attack** (CP6). PF01 asks sessions for that before launch.
- **What is private is in the message alone.** Nothing is served, so nobody is affected.

## The answers

| Question | Answer |
|---|---|
| 1, who shows that the test fails | **(a)** (CP1) |
| 2, the line for D8 | **Yes, with three additions** (CP2) |
| 3.1, the brief's revision 3 | **Right** (CP4) |
| 3.2, the prompt's revision 2 | **Right.** One of its stops needs a word in the relay (CP3) |
| 3.3, PF02 | AM20-27, AM20-28, AM20-29 and AM20-31 **approved.** AM20-30 **with a changed rule** (CP5) |

## 1. The test

**CP1. (a).** P09 says: "Every attack that worked becomes a test that fails without its fix." That is about the test, and not about who runs it. So (a) meets it as it is written, as you say.

- **(b) leaves a committed file that nobody has seen fail.** The first test looked right too, and only a run on the old versions showed that it passes there (AM20-29).
- **(c) meets neither P09 nor D8,** and nothing would notice if the fault came back.
- **Nobody asks the session for the old versions again.**
- **It works.** I wrote the test out from the private page's words alone, and ran it on copies, M12's own tree (`229d4b4`) among them. On the old versions it fails in each of its places, by its limit alone. On the raised ones it passed ten times of ten. So the page is enough for the session, with what the message adds.
- **I run the committed file on both sets myself,** at my read before the merge.

**CP2. The line for D8: yes, with three additions.** Its words are in section 4.

- **It fails in each place that the test covers, by its limit and by nothing else.** A wrong address or a failed import fails too, and proves nothing.
- **Before the review.** Your verification comes before it, so that is no change. Better still, do it as soon as the session has pushed the test. The session has stopped four times in Part 1. If the file passes on the old versions, it should hear that while it is still at work.
- **Again, if the file changes after that.**

How I ran mine is in the message; it takes less than a minute. Your output waits on the private page, and goes into M12's record after the merge.

**CP3. What the relay tells the session,** beside the private page's points:

1. Run the test on the raised versions, and on no others.
2. Make each place a subtest of its own. Otherwise the first failure hides the rest.
3. **This one test is free from the prompt's last stop,** "or a check cannot be made to fail". Without that word the session stops at it once more.
4. Push it, wait for nothing, and go on with Parts 2 to 5.

What the file's name, its comments and its commit message may say until the merge is in the message alone.

## 2. The brief and the prompt

**CP4. Both are right.** What I tried:

| What the brief says | What I found |
|---|---|
| D8: what moves, and that no other package enters, leaves or moves | So in all ten locks of `229d4b4`, entry by entry, by a script of mine. proxy-from-env leaves. Every npm package comes from the registry |
| D8: OSV-Scanner then finds four packages | css-what, domutils, glob and minimatch, in the app's lock. None in the other nine |
| D8: with either axios the runner's requests go through the agent that it names | So with 1.20.0 and with 1.23.0, on this machine's ports alone. Without the runner's settings both take the proxy that the environment names, so the trial can tell the two apart |
| D3: a `pyproject.toml`, a `ruff.toml` or a `.gitignore` in a folder changes nothing for Ruff | So with the locks' Ruff 0.16.8. The same holds for a `.ruff.toml`, an `.ignore`, a `ruff.toml` at the root and a mark in the file itself |
| Both environments | The terms are those of `CLAUDE.md` and of the workflow's step 3 |
| "Sessions" | The branch, its one commit and its run are right: fourteen of fourteen, at the first attempt |

**You write that the rest of that commit is not verified yet.** Three points of it are now. The files of Django that its changed comments go by are the same, byte for byte, in the old version and the new. The digest of `requirements.lock` is right. And the inventory's four packages agree with what the installed ones say of themselves.

## 3. PF02, and AM20-30

**CP5. Four places are approved as they are:** AM20-27 and AM20-29 in R25, AM20-28 in R20 and AM20-31 in R05. All 428 entries have a place, and the 19 counts are right.

- **AM20-30 belongs in R27, and is no repeat.** That rule asks whether the evidence exists for each item of a list. Followed to the letter, it would not have caught this. So the rule and its check gain a test that has to fail on an old version, and section 8 says so.
- **One line more, while PF02 is open.** Section 8 says that the revision history records each change. Section 9 ends at DM-128, though rules have changed since then, from DM-135 to DM-151. One sentence there says where those changes stand.

**CP6. The entry needs other words.** It says that the session declined "rightly", and that a prompt offers something else "rather than asking a session to reproduce it". Read as a rule, that contradicts P09. There a session attacks Glow's own server, on a throwaway database, before launch (P09.4a), and since OD-123 each review of a route attacks too. What PF01 asks for is a report that says what its model refused. That is what this session did. It did nothing wrong, and somebody else does that part.

**It also tells P09.4a something.** A session may refuse a part of the attack, and PF01 does not say who does that part then. One line in the carried items gives it to that brief.

**CP7. What was mine.** My DM-153 message asked for this test, and did not say all that its request has to hold. So AM20-29 is partly mine. The same message said two things that do not go together. The one with this report settles them.

## 4. The words

Eleven pairs. Each old passage stands once in its file at `e2f7eaa6`. I applied them to copies, and PF02's places and counts still hold there.

### M12's brief, `docs/planning/m12-security-scans.md`

**CP2, the line for D8:**

> ```
> - **An advisory that reaches Glow's own code** gets a test that fails on the old version (PF01, P09).
> ```
> ```
> - **An advisory that reaches Glow's own code** gets a test that fails on the old version (PF01, P09). The session runs it on the raised versions. Before the review the manager runs the committed file on the old ones, on a copy. There it has to fail in each place that it covers, by its limit and by nothing else. If the file changes after that, the manager does it again (DM-154).
> ```

### The mistakes log, AM20-30, `docs/continuity/manager-mistakes.md`

**CP6, the row in the table:**

> ```
> A session rightly declined, after the point was relayed three times. The fix is provable by a guard on the raised versions plus the manager's own private measurement; whether that meets P09 is for the Dev Manager (DM-154).
> ```
> ```
> The session declined, after the point was relayed three times. The manager runs the committed test on the old versions instead (DM-154).
> ```

**CP6, the end of "What happened":**

> ```
> The session declined, rightly.
> ```
> ```
> The session declined, and said so.
> ```

**CP6, the correction:**

> ```
> - **Correction:** the committed test guards the fix on the raised (installed) versions alone; the before/after is the manager's own measurement, made once and kept private until merge, on a private page under M12's row. Whether a guard-on-the-raised-versions plus that measurement meets P09 goes to the Dev Manager (DM-154).
> ```
> ```
> - **Correction:** the session commits the test with the whole request and its limit, and runs it on the raised versions. The manager runs the committed file on the old ones, on a copy, before the review (DM-154; M12's brief, D8). What the manager measured stays on a private page under M12's row until the merge.
> ```

**CP6, the prevention:**

> ```
> - **Prevention:** PF02-R27 as it stands: where required evidence cannot be produced without reproducing the fault, the prompt gives the alternative — a guard on the fixed version, plus the manager's own measurement — and routes the interpretation to the Dev Manager, rather than asking a session to reproduce it.
> ```
> ```
> - **Prevention:** PF02-R27, which gains a sentence (DM-154): the manager runs such a test on the old version, and the prompt asks its session for the new one alone. That says who runs it, and is no rule against trying an attack. PF01's P09 asks sessions for that, on a throwaway server, and has each report say what its model refused.
> ```

### PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**CP5, R27, the rule:**

> ```
> check first that the evidence exists for each item, or say what to do where it does not.
> ```
> ```
> check first that the evidence exists for each item, or say what to do where it does not. **Where a test has to fail on an old version of a package** (PF01, P09), the prompt asks its session for the test, and for a run on the new version alone. The manager runs the committed file on the old one, on a copy, before the review, and it has to fail there for the fault's own reason.
> ```

**CP5, R27, the check:**

> ```
> - **Check:** the manager's list of items with their evidence, or the prompt's instruction for a gap.
> ```
> ```
> - **Check:** the manager's list of items with their evidence, or the prompt's instruction for a gap; for such a test, the output of both runs.
> ```

**CP5, R27, what changed:**

> ```
> - **Sources:** AM9-06, AM20-30.
> ```
> ```
> - **Sources:** AM9-06, AM20-30.
> - **Changed:** AM20-30 added the test that has to fail on an old version (DM-154).
> ```

**CP5, section 8:**

> ```
> After that read: AM20-27 and AM20-29 into R25, AM20-28 into R20, AM20-30 into R27 and AM20-31 into R05, repeats, with no rule changed (App Managers 20 and 21).
> ```
> ```
> After that read: AM20-27 and AM20-29 into R25, AM20-28 into R20 and AM20-31 into R05, repeats, with no rule changed; and AM20-30 into R27, whose rule and check gain a test that has to fail on an old version; approved at `e2f7eaa6`, with the Dev Manager's words in R27 (DM-154).
> ```

**CP5, section 9, the end of the line for 1.10:**

> ```
> and its sentence in R54 on a test of the manager's own that finds nothing (DM-128).
> ```
> ```
> and its sentence in R54 on a test of the manager's own that finds nothing (DM-128). From DM-129 on, each change to a rule stands in section 8, with the report that approved it.
> ```

### The carried items, `docs/planning/carried-to-later-items.md`

**CP6, "Carried to M12 and P09.4":**

> ```
> **So P09.4a runs on what a person can get,** and its brief says what that level refuses.
> ```
> ```
> **So P09.4a runs on what a person can get,** and its brief says what that level refuses, and who then does that part. M12 has the first example (DM-154): its session declined to run one test on the old versions of Glow's packages, on a copy of its own.
> ```

## 5. Notion

Read by ID or by its row, and right for `e2f7eaa6`: M12's row and the private page under it, both whole; and, looked up in their pages and not read whole, Implementation Control's status and the Dev Manager page's rows for DM-153 and DM-154. I wrote nothing there. The private page needs two small corrections, which the message has.

## 6. What I read and ran

- **Read whole:** the consultation; the private page; the prompt, revision 2; what changed since `6982a69b` in the brief, PF02, the owner directions and the carried items; AM20-27 to AM20-31 with their long entries; PF01's P09 on security testing; PF02's R05, R20, R25 and R27; and `229d4b4`'s message.
- **In part:** the review log and the handoff, by what changed in them; the manager workflow and the manager tools; and `229d4b4` itself: its locks by script, and its other lines by what changed in them.
- **Run in a clean environment, on copies:** the test as the private page describes it, twice on the old versions and ten times on the raised ones; OSV-Scanner 2.8.1 on the ten locks; Ruff 0.16.8 on planted files; and the two versions of axios on this machine's own ports. osv.dev and the registries were asked by package name and version alone. One more thing that I ran is in the message.
- **Limits.** The session's own file does not exist yet, so what I ran was mine. DM-153 had my trial of the other raised packages, and I did not repeat it.
- **Not run:** the database suites, the rendered tests and the journey. The run of record has them on the raised versions.

Status: complete
