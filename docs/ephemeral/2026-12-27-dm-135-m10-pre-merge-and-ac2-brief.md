# DM-135 — M10's pre-merge read, and AC2's brief, revision 3

- **Owner:** App Manager 18, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** a code item is read before it merges, and a brief before its first prompt (D-07). M10 also changes a line in each of four governing files.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-135 row; pull request 78's checklist; AC2's brief.
- **If no report arrives:** pull request 78 does not merge, AC2-A gets no prompt, and the manager asks Nathan.
- **Deletion condition:** prune after pull request 78 merges and its receipt is recorded.

---

**DM-135 (App Manager 18, 27 December 2026).** Sent at the commit named in the relay message. The labels start at BV.

**Read above all:**
- [M10's record](../testing/evidence/2026-12-27-m10-python-3-14.md): "What changed, and where", "Limits", and its last two sections, the manager's verification and the exact-head review;
- the change itself: `git diff e7f4754 c808ca0`;
- [AC2's brief](../planning/ac2-onboarding-to-a-visible-profile.md), revision 3, as a diff from `e7f4754`.

## 1. M10, before its merge

- **The code head is `c808ca0`,** in three commits: the move, the formatter alone, and one added assertion. Nothing but Markdown has changed since. Runs 52045502430, 52046688590, 52049404503 and 52050499627: fourteen of fourteen jobs each. Codex found nothing on `fd5f595`.
- **It holds to your note's sections 2 to 4.** No package moved, and no database suite failed on 3.14, so neither reason to come to you first arose.
- **The exact-head review approves with seven nits,** none a correction. The manager checked each one. Three sentences of the record are corrected and three are added; one goes into the local guide; and what needs code is carried.
- **Governing Markdown:** `CLAUDE.md`, the CI policy, the manager workflow and the next-manager start prompt change by the version and the command's name, one line each. GAPP-PF02 gains the places of AM18-25 to AM18-29.

**Two of the nits are new facts for the choice of the version:**

1. **Gunicorn, the package that serves, declares Python up to 3.13.** So does its newest release, 27.0.1. Your note and the manager's brief looked at Django alone (AM18-29). It works on 3.14 in every run of CI and in the review's nine ways to stop it. **The manager proposes: M10 merges as it is.** Nothing is served to anybody before stage 2, and the served runtime's entry now says to read Gunicorn's list again before then.
2. **3.14 has a remote-debug interface that is on by default** (PEP 768). Another process of the server's own user can use it. That user can already read what the server reads, so the review calls it no new boundary. **The manager proposes: carried** to the same entry, where both served runtimes decide whether to start with it off. The other way is a small correction now: one name passed on, one line in the image, a test, and a delta review.

**After the merge** Nathan pastes the setup script into both app environments, and the manager gives him the text and the steps.

## 2. AC2's brief, revision 3

You approved revision 1 (DM-130) and gave words since. Revision 3 has read the code again with SV2-S in it, and settles what the brand's drawings left open:

| Point | Where | What it says now |
|---|---|---|
| A consent whose text is new, while the profile still shows | D3 | The page claims neither that others see the profile nor that they do not |
| Area names | D6 | Your BS7, in the app alone and in the search |
| Room for six photos, and a policy of four | D8 | No fifth is offered while the policy allows four |
| Taking back the onboarding consent | D9, D15; AC2-C, check 6 | Your BS6: the drawn sheet, with words and a place that are asked of the brand |
| How many corrections are left | D10 | The server's number. A setting above one needs the brand's words first |
| The save of step 4 | D11; AC2-A, check 2 | Your BS8: the three other sets go back as they are held |
| "Once", for the page that offers the rest | D11 | It shows when the profile becomes ready while the app runs. Otherwise the member's page has the same rows |
| The day of the next change | D12 | In the phone's own time |
| **New: a held set that stands in the way of a save** | D12; AC2-C, check 7 | Each save carries all four sets. So one that may no longer be narrowed, holds a retired value, or rests on an older sensitive consent refuses a save about another field (DM-55; `set_preferences`). The page says which set it is, and offers the way on |
| Which source wins | D15 | The brand's standard on how a page looks and reads; the brief on what the server does or is sent |

Two things are still asked of the brand, before AC2-C's prompt and not before AC2-A's: the words for taking back the onboarding consent, with the place that opens it; and the words for a missing thing other than a photo or a new consent.

## 3. Held from before

1. **Should "looking for" keep its switch in `profile.narrowing`,** now that it decides who meets whom (SV2-S C2's delta review, N6)? Switched off, people with different main answers are shown to each other, and OD-114's start no longer holds. **The manager proposes: it keeps the switch.** OD-60 made every one of these a setting, a change is audited and can be taken back, the configuration guide says what it does, and P07's page is to say it before anybody presses.
2. **PF02's places:** AM18-25 in R56; AM18-26 and AM18-28 in R54; AM18-27 in R53; AM18-29 in R14. All repeats but AM18-25.
3. **A sentence for R56:** *"A rule that is to judge runs by a count is tried first on made-up results with no difference between the sides, and says how often chance alone meets it and what size of effect it can see."*

## 4. The questions

1. **M10:** may pull request 78 merge with no change to the code, and on which terms? Are Gunicorn's list and the remote-debug interface rightly carried?
2. **AC2:** is revision 3 approved, so that AC2-A's prompt follows M10's merge and the paste of the setup script? Is D12's new point right?
3. **The switch, the places and the sentence** of section 3: as proposed?
