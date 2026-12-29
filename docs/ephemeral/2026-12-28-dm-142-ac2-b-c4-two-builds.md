# DM-142 — AC2-B's C4 was built twice: which one, and a small C5

- **Owner:** App Manager 19, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** DM-141's CB6. Both sessions decided things that a person would notice, and one of them contradicts DM-139. And the rule on a page with an error has a side that neither the managers' trial nor DM-141 names.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-142 row; AC2's brief; C5's prompt; pull request 80's checklist.
- **If no report arrives:** neither build is merged, pull request 80 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after pull request 80 merges and its receipt is recorded.

---

**DM-142 (App Manager 19, 28 December 2026).** Sent at the commit named in the relay message. The labels start at CC.

**Read above all:** the last section, "C4", of `docs/testing/evidence/2026-12-27-ac2-b-way-in.md` on each of the two branches below, with what each session "decided by itself" and left open; and in `apps/mobile/src/member/`, `press`, `leadOn` and `askAgain` in `press.ts`, and `pageAt` and `follow` in `way.ts`.

## 1. Where it stands

**The same prompt was run in two sessions.** The first was started at 20:33 UTC and ended at 21:49. The second was started at 21:12, and its report is the one that Nathan carried. The second one's start gate passed, since it asks only whether C4 is merged (AM19-03). The manager read the first one's closing message in its session. Neither session has anything under "For the manager, before anything is written in public".

| | Build 1, the first | Build 2, the one reported |
|---|---|---|
| Branch | `claude/gifted-keller-2mhqpz` | `claude/nifty-faraday-q762nj` |
| Code head; records head | `964b2614`; `10c89f0e` | `4b331837`; `ea33a43a` |
| Run of record, a push, first attempt | 52389367316, fourteen of fourteen | 52395370642, fourteen of fourteen |
| Lines outside tests, guides and `walks.ts` | 176 more, 87 fewer | 178 more, 87 fewer |
| Unit tests; rendered; the journey | 1,361; 116; 33 and 16 | 1,363; 116; 33 and 16 |

**Neither is merged.** They differ in what the prompt does not say (section 2).

**What the manager ran on both:** types, lint and all unit tests, with the figures above; the logs of both runs, with the gate's line and three clean scans each; the managers' probes for findings 1, 2, 4 and 5, nits 6 and 7 and open point 1, which come out as DM-141 has them; and the trusted classifier, full scope, with owned paths alone. On build 1 also nine reversals, each caught by a named case, and a copy with nothing changed, which passes. **Not done:** the journey and a browser on this machine; reversals on build 2; and a reading, line by line, of the tests that each session added.

## 2. Where they differ

The manager ran each build's new tests and walks on the other's code, and the probes of the [trial file](2026-12-28-ac2-b-c5-trial.md) on both and on `d56fab4`.

| | `d56fab4` | Build 1 | Build 2 |
|---|---|---|---|
| **a. A finished member with a new consent text presses once without the tick, then ticks and presses** | Straight back to their page | Straight back | **Led through the seven pages after it, and step 4 is sent again** |
| a. Step 5 opens again for somebody whose photo is there, and the first press says an error | On to the page that waits | The same | **Through steps 6 and 7 first** |
| a. A finished member's new consent took effect, and only its own answer is lost | Led through the seven pages | **The same** | **The same** |
| **b. Newer birth details came while others stood typed, or under the open sheet** | Written over, with the one correction | **Written over,** in 31 of 1,800 walks | Named, before the sheet opens and in the save's own turn |
| c. A private answer that nobody asks for any more, after `stale_version` | Goes out | Does not | **Goes out** |
| d. A date typed at step 1 did not arrive, another phone gave another one, "Try again" | Passed by | Stays | **Passed by, without a word** |
| e. A page has named a newer choice, and a new consent text takes its place before the person acts | The line stands on the consent's page | **Written over by the next press** | Named again |
| f. "Change the date" closes under an error | Step 5 has the line | **The line is lost** | Step 5 has the line |
| g. A page with an error, while a reading of where the person is fails | As it should | As it should | **Another page flashes up for a moment** |

**Row a is what Part 5 displaced, and it comes from the managers' trial.** That form keeps the page by `way.at`, which means that the person went back, and D5 leads on from there one page at a time. By its record, build 1 first had it too; an independent read inside its session found it, and it keeps the hold apart since. The Dev Manager's rule is right: only the form was wrong (AM19-02). Neither build's walks can meet it, since a walk ends where sign-up does.

**Row b contradicts DM-139 and the carried-items file,** which say that at one correction nothing is written over. Both sessions found that by themselves. The case: the details gave no chart, or were typed and not saved, and another phone gives others. "Save" then takes the one correction, and says no more than that it does.

## 3. What the manager proposes

**Build 1 is C4, and a small C5 follows.** Build 1's hold runs through the code of every page, and nothing that the manager tried went against it. What it lacks can be put beside it: rows b, e and f, with build 2's form and cases, and the third line of row a. Row f is the one thing that `d56fab4` has and build 1 takes away. The other way round, C5 would have to take build 2's hold out of every page and put another in.

**Tried on a copy of build 1:** 30 lines more and 15 fewer, in two files. All of build 1's tests pass, and all of build 2's but five, each with its reason in the trial file. 5,700 walks by both measures meet no fault. All of rows a to g come out right.

**C5 also gets,** so that it does not bring a sixth: a walk that goes on after sign-up, with a new consent text and with step 5 opened again; each of rows a to g as a case, on `d56fab4` and on both builds; and a gate that stops a second session.

**What is left behind with build 2:** the manager found nothing else in it that a person would notice today. Its rule for a lost birth date with more than one correction is P07's (N1). Its branch stays until pull request 80 has merged.

## 4. What the sessions decided, and what stays open

| | What | Proposed |
|---|---|---|
| Both | A page with an error stays also while the person types, until a press or "Back" | Right, by D5's words |
| Both | "Try again" counts as acting. It lets the page go only where nothing typed is left that Glow does not hold | Right, in build 1's form (row d) |
| Build 1 | No error holds the page that waits: once the profile is ready it goes. "Change the date" and the private page are not held where the server closes them | Right (D3, D11) |
| Both | The same genders in another order count as the same after `stale_version` too | Right |
| Build 1 | After a lost save the person skips the private page, or takes the newer answer and then their own again. The first choice then stops once and names what the page had shown already | Stays: D5 ends a lost command in two cases, and this is neither. A stop too many, and nothing is lost |
| Build 1 | After the time help at step 5 and "Back", the way leads through steps 6 and 7, also for somebody whose photo is there. So on `d56fab4` too | **AC2-C.** It is the way back's own rule, and two presses |
| Build 2 | "No area is chosen yet." can stand beside an area that another phone has given meanwhile, until the person acts | Stays, by the rule |
| Build 2 | `useMember` still gives the whole store. One place calls it, and narrows it | **AC2-C,** at its source |

## 5. Words

**D5,** after "also where the server's own page is a later one by then.":

> That is no way back. Once the page is put right, the way leads to where the server has the person, and not through each page after it.

**D10,** after "The app then also reads the details, the number of corrections left and completion, the page shows them, and the person confirms again.":

> **Newer details count as a newer choice (D5), with one correction too.** Where they came while others stood typed here, or under the open sheet, the page names them before the sheet opens and in the save's own turn, and the next press opens the sheet for the person's own.

**The carried-items file, N1.** Its last sentence, "At 1 nothing is written over.", is not so. The manager has put a sentence of its own there with this consultation, and asks for yours.

## 6. The way on

1. Build 1's branch is merged into the manager's, with its record. The manager's verification has build 2's part in a table.
2. **C5,** in a new session, by a prompt from your answer.
3. **The delta review,** `d56fab4` to C5's last code head, by a session that built neither C1 to C3, nor either build of C4, nor C5.
4. **The merge on CB6's terms,** read with C5 in C4's place, and no further read of yours.

**The other way** would be to merge build 1 after its delta review and carry rows b, e, f and the rest of a to AC2-C. The manager does not propose it: row b is of the kind that blocked twice, a newer choice written over without a word.

## 7. PF02

- **AM18-45** in R54, **AM18-46** in R02 and **AM19-01** in R53, repeats with no rule changed, as your last list has them.
- **AM19-02** in R54, a repeat: the trial's form of Part 5 was tried against first sign-ups alone. **R54 gains a half sentence,** on who is tried: also somebody who has finished, and comes back to a page.
- **AM19-03** in R22, whose rule and check gain the remote branches: *"The gate also lists each remote `claude/**` branch that holds the start commit, and stops if one is there beside the managers' own and the session's: another session has the prompt."* Run today on C4's start commit it names both branches. The first session had pushed three minutes before the second one was started, so the gate would have stopped it.
- **AM19-04** in R53, a repeat with no rule changed.

## 8. The questions

1. **Which build is C4:** build 1, as proposed?
2. **Row b:** is it right that step 5 names newer birth details with one correction too, and in C5?
3. **Row a:** is the hold "no way back", also where the server had the person further by the end of the press?
4. **Rows e and f:** in C5, as build 2 has them?
5. **Section 4:** is each row right as proposed?
6. **The way on:** C5, then one delta review of all since `d56fab4`, then the merge on CB6's terms with no further read?
7. **The words** for D5, D10 and the carried-items file?
8. **PF02:** the six places, and the words for R54 and R22?
