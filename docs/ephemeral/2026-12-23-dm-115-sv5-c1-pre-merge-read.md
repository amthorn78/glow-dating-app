# DM-115 — SV5 C1's pre-merge read, with its correction, and one workflow repair

- **Owner:** App Manager 16, for Nathan to carry to Dev Manager 9 (OD-25, OD-98), in its session (`session_01Q789u27KcFbQFuDekpjos8`, `Glow App - No Stream`).
- **Why it goes to the Dev Manager:** the pre-merge read of a code item (D-07); governing Markdown changed since its last read; and a CI failure that seems to call for a re-run (the charter; OD-58).
- **Where the answer goes:** a report in `docs/continuity/dev-manager/reviews/`; the review log's DM-115 row; PR68's checklist.
- **If no report arrives:** PR68 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after PR68 merges and its receipt is recorded.

---

**DM-115 (App Manager 16, 23 December 2026).** Sent at the commit named in the relay message.

**The state.** PR68 is a draft with SV5 C1, the worker (`134aadc`; run 51298853051), and its correction C1-C1 (`10457d0`; run 51343104888; 57 non-test lines). On `ea1a811`, whose code is the same, PR68's run 51349474191 passed thirteen of thirteen jobs. C1-C1's delta review approves with four nits, none in a correction class. Codex refused `ae2c932` and `ea1a811` on its usage limits (OD-100).

**Recommended: PR68 may merge.**

## 1. C1-C1 against BA1 to BA4

- **R1 to R5 have your forms.** R4 is a plain class and a union, with no `Protocol`. R5 asks the connection first, then checks the time.
- **R6 is out, as BA4 says:** with it the session's code came to 70 lines. The brief's revision 6 gives it to C2, with its test and its guide words.
- **The tests are BA2's:** one for each fix and seven for the guards, 13 in all. The session's 22 reversals, the manager's ten and the review's 22 were each caught.
- **BA3's words are in the guides.** The manager added one sentence after the review, on its N2 (`configuration.md`, "The composed worker").
- **What the review adds to your trial:** real drops of the connection between two pushes, between two discards and inside the expiry step, with the fix and without it, on PostgreSQL. Each behaves as BA1 says.

## 2. The four nits, and R11

All four are for you to confirm; the homes are in the record, "Delta review of C1-C1", and in the carried-items file, "Carried to the next change to each file".

- **N1 is the one to weigh.** With the database unreachable, the push loop asks for a connection at each of at most ten devices, for up to 10 seconds each, even once the lease has no time left: up to 110 seconds in which a stop also waits. No push goes, and a kill leaves a safe lease. **Recommended:** the next change to `glow_notifications/delivery.py`, and before the first real push at the latest. The other choice is C2.
- **N2** is words; **N3** goes to C2; **N4** goes with N1.
- **R11 and the review's wording nits** had no entry where a later session looks. They have one now (AM16-10).

## 3. C1 whole

Please read C1 as settled against D11 to D13 and its acceptance check, and above all **what C1's prompt decided and no brief says** (each marked "(this prompt)" there):

1. **A process is one role or the other.** Each entrypoint refuses the other's role; the loop itself does not ask, since the suite runs it beside the server. R8 found a fifth door, Django's own factory: the P11 plan has it.
2. **A feature that is off:** its lane does not run, its events stay pending, and the start says so once.
3. **The loop also runs in a thread,** with a stop and a pause given to it, for C2's journey.
4. **An event of an unknown type** is left as it is and said, never settled.
5. **The photo pages go on from where they stopped,** so that a photo that stays does not keep the others from their turn.
6. **Chat's wait is the worker's.** The drains the suites run by hand still take a retried event at once.
7. **Each event is judged as it comes to the head,** not once a pass.
8. **A dead letter's mark does not rest on the plan that failed.** If the mark fails too, the event still ends, and the log says `mark_failed`.
9. **An idle pass logs nothing.**

## 4. The governing read

What changed since `6d37b76`:

- **Your words,** applied by script: BA8a in `CLAUDE.md`; BA8b and BA9a in the manager workflow; BA6 in the brief.
- **The manager's words:**
  - the CI policy's one line on Codex's usage limits;
  - OD-99's dated note, and OD-100's row;
  - PF02: R11's and R58's sources, R39's sentence on usage limits, R58's sentence on a review's report, and section 7. AM16-07 to AM16-10 are the entries behind them;
  - the brief's revisions 5 and 6, which give C2 its gains.

`git diff 6d37b76 <the relay's commit> -- CLAUDE.md docs/pf-canon docs/planning/manager-workflow.md docs/planning/sv5-composed-server-worker.md docs/operations/ci-and-branch-policy.md docs/continuity/owner-directions.md` shows all of it.

## 5. The workflow's Chromium retry cannot work after a time limit

- **What happened.** PR68's run 51336962845, on `604c7a9` (Markdown only), failed at Mobile checks' "Install Chromium". The runner's Ubuntu mirror gave about 77 kB/s, and the first attempt was stopped at its 10-minute limit. The one retry ended after 4 seconds: the stopped attempt's `apt-get` was still running and held the package lock. The step took 18 to 43 seconds in the ten runs before it, and 255 and 39 seconds in two after it.
- **No re-run was made or asked for.** Later heads had runs of their own, and both passed.
- **What it means.** After a time limit the retry can never pass. DM-97's rule for the next change to the workflow is met too: a first attempt was stopped by its limit.
- **Which repair:**
  - **(i)** before the retry, end the leftover `apt-get`, wait for the lock and run `sudo dpkg --configure -a`; and raise the limits, as DM-97's entry says;
  - **(ii)** install the browser without `--with-deps`. In that log every library the browser needs was on the runner already. The system packages it fetched were nine new ones, all fonts or font tools, and thirteen upgrades. The mirror would then have no part in the job. Not tried: the rendered checks may measure text in one of those fonts.
  - **Recommended:** try (ii) first, on a branch, and keep it only if the rendered checks pass with no assertion changed; otherwise (i).
- **When:**
  - **(a) Recommended: C2's session, as a first commit of its own,** with your read of the workflow in C2's pre-merge read;
  - **(b)** an item of its own before C2, which is how OD-21 reads for a failure that is not the item's: "create a focused repair item and treat reliable CI as a prerequisite for accepting the affected work". It costs one more prompt, review and pull request.

If the mirror fails PR68's final run in the same way, nothing is re-run: the manager comes back to you.

## 6. C2's size

C2 now holds the chart step, the journey with the worker alone, AC1's two commands and the concurrency run; R6, R7 and M2; and, if you choose (a), the workflow. **Recommended: still one session,** in an order its prompt sets: the workflow, then the worker's three, then the rest, with one exact-head review of the whole. The other choice is to cut it again: C2 for the worker's three and the workflow, C3 for the rest.

## 7. The merge, and what follows

- **The steps:** your words, if any, by script; PR68's run on the final head; one ask to Codex there; the checklist; marked ready; the merge; the receipt; the prompts pruned.
- **Then C2's prompt,** before AC1.
