# Delta review of SV5 C2-C2

**Verdict: changes requested, for one sentence of the P11 plan. The code and the tests are approved as they stand.** F1, F2 and F3 are closed.

## For the manager, before anything is written in public

Nothing. I found no new defect that is already on `main`.

## Gate and classification

- **Prompt:** revision 1, from `a8c67582de20741cec3569551d56f7474fb1a719`. Code head `75b6c65cc4a515942f8485b52486b822e4a91dfd`.
- **Environment:** none of the refused names was present. Present, names only: `AWS_ACCESS_KEY_ID`, `AWS_CA_BUNDLE`, `AWS_SECRET_ACCESS_KEY`, `GH_NO_UPDATE_NOTIFIER`, `GH_TOKEN`, `GITHUB_TOKEN`. Python 3.12.14, Docker 29.10.2.
- **Start gate:** every check passed, after unshallowing. The live branch and `main` had not moved when I finished.
- **Classification** by `main`'s policy: `"full": true`, `behavior-or-empty`.
- **Line count:** 10 non-test lines, 5 added and 5 removed, all in `worker.py`.

## Findings

### 1. Should fix, words: chat can wait longer than the P11 plan says
**Where:** `docs/testing/p11-deferred-acceptance.md:332` (DM-117's pair 4).

**Class:** the third, a false claim that a decision would rest on. That decision is P11's deadline for the photo ports. This merge does not rest on it.

The sentence says that "up to 45 provider steps can stand between two of its turns", and sets the ports' deadline from that. The 45 is right for photo and chart steps, and I reproduced its figures (1,015, 350 and 70 seconds). As a ceiling it is too low, for two reasons:

- **It leaves out the push lane,** which runs between two of chat's turns: up to ten deliveries a pass, each able to use its lease of about 30 seconds. It also leaves out the discard sweep's calls to the token store. On the worker's own `pass_once` at 29 seconds a call, chat waits 1,305 seconds behind 45 steps, and 1,595 with ten pushes.
- **A step is not one call.** `review`, `run_check`, `recheck` and `request_purge` can each wait twice, with a statement between, and the deadline holds for each wait. On PostgreSQL with a 1-second limit, a review took 1.64 seconds and a check 1.65, and neither lost its session.

So a deadline worked out as "chat's wait ÷ 45" could be about twice too long.

**Suggested words,** in place of "up to 45 provider steps can stand between two of its turns: … five state sweeps":

> much can stand between two of its turns: up to 45 photo and chart steps (five in each of the four wake-up lanes that ask a provider, and five in each of the five state sweeps), up to ten notification deliveries, each able to use its lease of about 30 seconds, and the discard sweep's calls to the token store. A photo step can wait twice, and the deadline above holds for each wait.

### Nits, in no class: record and carry
- **2. A lock lost inside a step is not logged.** `observability-and-workers.md:24` says `lane_failed` follows when a step loses its session. If another worker takes the lock while the step's own transaction is open, the pass ends and the log says nothing. The behaviour is the same on `main`.
- **3. A line no test needs.** Taking out `_lane`'s renewal after a failure (`worker.py:139`, `main`'s own line) fails no worker test and none of four composed cases. It is harmless, because the next lane renews first.
- **4. A leftover in a test.** `test_neither_the_failed_wakes_nor_the_new_ones_hold_the_other` still swallows a `SessionLost` from `_lane`, so it would not notice the old rule coming back. Four other tests do.

## DM-117's two conditions, at `a8c6758`

- **The non-test code is only the four agreed changes: held.** `_lane` is identical to `main`'s.
- **What was added since `0dd0bdf` is only what BD7 lists: held.** I count the review log, the handoff, the brief's session entries, one carried item and the two prompts as records. All five pairs are in place, checked by script.
- **Its second condition,** which you did not ask about, is that this review finds nothing in a correction class. Finding 1 is in one. As BD7 is written, DM-118 then reads that one sentence.

## Threat model

| Without the change | What stops it now | Proof |
|---|---|---|
| **BD1:** three slow photos leave every later lane out for good | A lost session ends only its lane's turn | The new API test and the new PostgreSQL case. The old code failed my model |
| **BD2:** a recovered wake waits for good behind older ones | Due wakes are tried in the order they failed | The ninety-wake test; the random mixes |

**What BD1 newly allows:** later lanes run in the same pass on a renewed connection, and more slow calls can stand before chat's next turn.
- The first is safe because every new connection checks the database and takes the lock before any work. The rival's part of the changed case and my session drops show it.
- The second is finding 1.

## The focus, item by item

1. **The lost session: right.** I ended 335 real sessions on PostgreSQL. They covered the review, check, purge, chart and policy lanes and four state sweeps, at the page's query, first read, transaction start, row lock, provider call, commit, lost commit answer, settlement and lost settlement answer.
   - 331 ended as DM-117 says. The other 4 are the chart's own renewal after its call, which succeeds as it should.
   - Every unfinished wake or input stayed pending and finished later.
2. **The lock: right.** Each place was tried with a rival holding the lock, a rival that took it and gave it back, a database under another name, and one that refuses connections. No later lane ran without the lock or the check, and no statement followed the refusal.
   - A soak with 281 random kills and 25 takeovers started 2,549 lanes, all with the lock. Nothing was left over or done twice.
3. **The order: right.** I ran 1,519 random mixes through `pass_once`, with failing, session-losing, flaky and recovering wakes, new arrivals and random drops. No wake, lane or sweep was held. The old code and two reversals each fail the same probe.
4. **What it costs: the bound is too low** (finding 1). DM-117's table reproduces (63, 94 and 187 seconds).
   - **A stop:** no step started after it in 66 modelled stops.
   - **The sweeps:** they wait longer than on C2-C1 when sessions are lost, as chat does.
   - **A member's own write:** no worse, by reasoning from the hold times. I did not measure it.
5. **The deadlock run: steady enough.**
   - **The run:** six of six passed locally, one on a slowed machine. Two had only 9 and 12 pushes, so F3 was needed. With the first part cut to 8 seconds, every kind was full with 2 pushes, and the run went on until it had them.
   - **The control:** 18 of 18 found their deadlock, in 6.3 to 17.6 seconds, ten of them on starved CPUs. 45 is enough.
6. **The new cases: they show what they say.** The slow-photo case passed 3 of 3, and the changed lost-session case 1 of 1, on one core shared with four busy processes. No earlier case leaves a photo that could disturb the slow-photo case. A pause of over a second inside another transaction of that pass could still fail it; it would fail, not pass wrongly.
7. **Nothing weakened.** Only BD3's assertions and the pinned plan changed. Each new one fails for its own reason.
8. **The words:** true, but for finding 1 and nit 2. The figures I checked in the record are exact.

## Checks

| Check | Result |
|---|---|
| API | 1007 tests passed, 2 skipped. Django's check, migrations, Ruff, format (248 files) and mypy (150) clean |
| Proof, offline | 505 passed. Ruff, format and mypy (89 files) clean |
| Contracts | 55 passed |
| Composed suite, PostgreSQL 17.11, pinned digest | 51 of 51 in 317 s, both scans clean. Run of 50.7 s, 20 pushes, no deadlock; control 8.0 s |
| Offline reversals | 19: nine of the record's and ten of mine. 18 fail a named test; the other is nit 3 |
| Reversals on PostgreSQL | 7: six fail a case; the seventh is nit 3 |

Every database, credential and the Docker daemon I started are gone, and `git status` is clean.

## GitHub (read with `gh api`, GET only)

- **Run 51546805965** (push, `75b6c65`): first attempt, thirteen of thirteen jobs, "Application checks passed". Composed 51 of 51, 51 pushes, control 12.1 s.
- **Run 51550012389** (pull request, `a8c6758`): first attempt, thirteen of thirteen, the same gate line. Composed 51 of 51, 17 pushes, control 5.9 s.
- **Pull request 69:** open, a draft. Both threads are unresolved and outdated.
- **Codex answered this time:** "Didn't find any major issues", on `a8c67582de`. So mine is not the only independent reading.

## Read or run more narrowly than asked

- In the two long proof modules I read the changed functions and what they call. I read `glow_chat/delivery.py` in outline only.
- I did not drop sessions in the recheck's sweep on PostgreSQL, only in the model.
- I did not run the other five database suites locally. I read their counts from both runs.
- Git reads, file reads, `gh` and the `docker` client ran in the session's own shell, where the refused names were absent. Installs, tests, the classifier and database runs used an empty environment.
- I used no sub-reviewer and met no usage limit.
