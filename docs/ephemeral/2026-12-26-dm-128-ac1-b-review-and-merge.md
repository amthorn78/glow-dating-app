# DM-128 — AC1-B: the exact-head review, one correction, and the merge (PR74)

- **Owner:** App Manager 17, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager now:** the correction would settle a question of privacy that the brief leaves open, so it comes first (the manager workflow, step 6). It is also D-07's second read of AC1-B: if the terms in section 5 are right, nothing further is asked before PR74 merges. PR74 carries governing Markdown: `apps/mobile/AGENTS.md`, the CI policy and PF02.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-128 row; the correction's prompt; PR74's checklist.
- **Model and reasoning setting** (taken once, at Nathan's request, which he then withdrew: OD-108). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.99 (confidence 0.96); level probabilities low 0.00, medium 0.00, high 0.03, extra high 0.95, max 0.02. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.02, Opus 5.6 0.98, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.001, Fable 5.2 at extra high 0.019, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.029, Opus 5.6 at extra high 0.922, Opus 5.6 at max 0.019, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.009, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-26T01:50:55Z. Nathan picks the cell.
- **If no report arrives:** PR74 stays a draft, no correction starts, and the manager asks Nathan.
- **Deletion condition:** prune after PR74 merges and its receipt is recorded.

---

**DM-128 (App Manager 17, 26 December 2026).** Sent at the commit named in the relay message. The labels start at BO.

**The state.** AC1-B's code is `93b3447`, with one correction in it (C1). Its run of record, 51842480708, and PR74's run on `57f239a`, 51846254946, each passed fourteen of fourteen jobs: 837 unit tests, 116 rendered cases, and the two journeys on the real server, 15 cases and 8. [The exact-head review](../testing/evidence/2026-12-26-ac1-b-review.md) asks for **changes, small:** no blocking finding, four that should be fixed, three of them in a correction class, and eight nits. It found no way by which a sign-in is kept, sent or shown where it should not be, none by which one mode reaches the other, and no sign-out that is believed and did not happen, beyond the limits that the record states. Codex was not asked (OD-100), so that review is the only independent reading. The manager ran the findings that can be run and read the rest ([the record](../testing/evidence/2026-12-25-ac1-b-account.md), "Exact-head review of AC1-B"): all hold.

**Recommended: one correction, C2, in the words of section 1; its delta review; and then the merge on this read, by section 5's terms.**

**Read above all:**
- the review's report, whole, and the record from "Manager verification of AC1-B" to its end;
- `git diff 290d9a9 93b3447 -- apps/mobile/src/api apps/mobile/src/account apps/mobile/src/config apps/mobile/app.config.ts .github/workflows/foundation.yml`;
- `git diff b4b71e3 <this commit> -- apps/mobile/AGENTS.md docs/operations/ci-and-branch-policy.md docs/pf-canon docs/architecture/production-contracts.md docs/planning/ac1-app-foundation.md docs/planning/carried-to-later-items.md`, for the words since your last read, your own among them.

## 1. The correction, C2

**Part 1. The order of the writes** (the review's finding 1). A new sign-in is stored after every older entry that says open is marked, so that no stop leaves two. C1 promised that on every path, and it does not hold on three:

| Path | Found by |
|---|---|
| An earlier sign-out frees a name while a load has not yet read a later entry | The review |
| Somebody signs in while the front is still reading the entries | The manager |
| Somebody signs in after a load that could read three entries and not the fourth, which can be read by then | The manager |

What follows is safe, and unkind: the next start finds two open entries, opens neither and ends both, so the person who has just signed in is signed out. **The fix, tried on a copy:** `begin` loads what is still unread before it stores the new sign-in, and a freed name is left to a load that is under way. A few lines. The 102 tests of `src/account` pass as they stand. A test of the manager's own runs random sequences of sign-ins, sign-outs, restarts and refusals, with a store that answers slowly in three quarters of them: 8,800 runs of fourteen steps find no two open entries, where the code as it is shows some in two of the same four parts. What stays, as the record already says, is a store that refuses one write or one deletion and takes the next.

**Part 2. A session that was signed out before it ever had a name** (finding 5, a nit). When the store answers again, it is stored as good for its end alone, and the next start ends it. Without that, an app that is closed first leaves it on the server for up to 30 days, and "Keep Glow open until this message goes away" stands although the store works. The review would carry it, "before a session carries a device's notifications". **The manager would do it now:** it is one line in the method that Part 1 changes, D7's rule reads that way, and a later item would open this code again, with a full review, for that line alone.

**Part 3. The address after a sign-out** (finding 4). Account entry shows the address of the person who left, until the app closes. The brief does not say what becomes of it. **Recommended: a sign-out that the person asks for empties it; a session that the server ended keeps it,** since the same person is asked to sign in again. The review would do so before the merge. One word of code.

**Part 4. Three tests at a security boundary:**
- **The new job's order: file, scans, show** (finding 2). Every other suite's job has it pinned in the proof's offline tests. For the new one the manager's prompt named the pattern and not the tests that hold it (AM17-26). With the client's output shown before the scan, all 515 pass. The proof has the helpers, and they read the new job as they stand. So the test belongs there, in a new file, `proofs/postgres-ordering/tests/test_journey_offline.py`. **That is outside AC1-B's owned paths:** may it be added? The other home is `apps/mobile/scripts/`, with helpers written again.
- **"Stored before it is used", for a caller that comes during the write** (finding 3). The manager's own two reversals, one at a refresh and one at a sign-in, fail no test either.
- **A limit on the wait in `journey/client.test.ts`** (finding 11), so that a later change fails there and does not hang the job for 30 minutes.

**Part 5. Two slips beside it, a few lines together:** "Sign in", pressed on the entry that could not be read, opens the form on "Create an account" (finding 7); and `theAccount()` asks for an origin where its own error says "needs the server mode" (finding 8). Neither is in a correction class. The manager would take both, since the pass runs anyway, and the first one's button says one thing and does another.

**Part 6. Words** (finding 10): the comments in `vault.ts` and `release-guard.ts`, a test's name in `browser.spec.ts`, and the record's sentence on the gap.

**Its size:** about 25 non-test lines, no workflow, contract, package or design. It gets a delta review (the manager workflow, step 6).

## 2. What the prompts decided beyond the brief

Each is marked "(this prompt)" there, or is C1's:

1. **Where the client lives,** `src/api/` and `src/account/`, and that Node's own test runner runs all of it.
2. **"You are signed in" is on `/`,** and no address is new.
3. **The job's name and id,** and that its runs are no part of `npm test`.
4. **C1's Parts 1 and 2** apply D7 and D9 in your own words (BM6, BM8). The session went further in two places: a sign-in without a name is looked after at every step, and the order holds where a name is freed during a load. The second is what Part 1 above completes.
5. **35 seconds** as the app's time limit, above any setting that the server allows. A phone that sleeps through a refresh loses its sign-in, safely (the review's probe). P09.2 measures how often, and says whether the server's rule needs a grace. That was there since DM-126.

## 3. Words that need yours

1. **AC1's check 6** (AM17-22). It says: "A stop at any point leaves the sign-out to be finished, and opens no private screen." Nothing can hold that between the press and the end of the mark's one write. Proposed: "**Once the mark is written,** a stop at any point leaves the sign-out to be finished, and opens no private screen. A stop before that, in the time that the write takes, is as if nothing had been pressed."
2. **BN4's two texts.** PF02-R44 says "The prompt given is the committed file's text", and the next-manager start prompt says "pasted in full". Proposed for both: "**from below the header's line**, whole". Is that enough?
3. **PF02's places** of AM17-17 to AM17-26: all repeats, no rule changed.

## 4. Also asked

1. **`apps/mobile/AGENTS.md`:** the second mode, what each guard takes, and the section "The two modes". **The CI policy:** the fourteenth job, the Mobile job's 30 minutes, the gate's twelve application jobs, and the discovery suite's key, which SV3-P had changed (AM17-23). Are they right as written?
2. **What is carried,** each with its home in the carried-items file: to P09.2, what only a phone shows, with the merged Android manifest and two harmless permissions that the package's dependency may add; to AC2, that its real screens ask the server when the app comes back to the front, as a requirement; to the brand, the lines that the session wrote and two that say something not quite so (finding 6); and to whoever writes a second form of an entry, that an old `ending` one is ended first (finding 9). Agreed?
3. **The title "Choose a new password."** is split at 320 points with text at 200%. Left for the brand. Agreed?
4. **Four points about the server,** all on `main` before AC1-B, are in the relay message and on a private page, and not here. Where do they go, and does any of them change what is said about AC1-B? The manager's proposal is with them.

## 5. May PR74 merge on this read?

Proposed terms, on DM-123's pattern (BJ8):
- C2's non-test code is Parts 1 to 3 and 5 and the comments of Part 6, in 60 lines or fewer, with no earlier assertion weakened;
- its delta review approves, with nothing in a correction class;
- what is added after this commit beside C2 is your words, your report, its dispositions, the records, and the mistakes log with its places in PF02;
- the run on the final head passes whole, fourteen of fourteen jobs;
- the manager asks Codex once for the final head, by marking PR74 ready, and answers what it finds. A refusal on usage limits does not block, and a finding in a correction class goes to you.

If one does not hold, DM-129 reads what differs. After the merge come the receipt, the prune, AC1's close, and AC2's brief for your first read.

## The documents that a different answer would touch

The brief (check 6, the owned paths, "Sessions"); C2's prompt, not yet written; the carried-items file; PF02-R44 and the next-manager start prompt; the CI policy.
