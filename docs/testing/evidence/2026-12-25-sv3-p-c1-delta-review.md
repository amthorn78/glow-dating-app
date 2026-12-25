# Delta review of SV3-P C1

*Stored by App Manager 16 on 25 December 2026, word for word as Nathan relayed it. The session's progress notes before it are left out.*

---

**Verdict: approve with nits.** C1 closes finding 1. I found three nits and nothing in a correction class. The two DM-123 conditions you asked about both hold.

## For the manager, before anything is written in public

I found no defect that is already on `main`.

## Where this ran

- **Prompt:** revision 1, commit `c9af52470a637b5827a7a98c9b724857cf28611a`. Code head `b60c7a0559edecb79e2f5776dfc30abd1b316555`.
- **Environment check:** neither names check printed anything. Present, names only: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_CA_BUNDLE`, `GH_TOKEN`, `GITHUB_TOKEN`, `GH_NO_UPDATE_NOTIFIER`.
- **Versions:** Python 3.12.14. Docker 29.10.2 has no daemon here, so local databases ran on PostgreSQL 16.16 from a local binary.
- **Start gate:** passed whole.
  - The clone was shallow, and I unshallowed it.
  - `HEAD` is the prompt's commit, and the one merge base is `0e3c077c…`.
  - All four lines printed, and the review-heading count is 0.
- **Classification:** `"full": true`, by the policy from `main`.
- **Non-test lines: 37 of 60.** `keys.py` 18 added and 10 removed, `pages.py` 5 and 2, `operations.py` 1 and 1.

## Findings

| # | Severity | Where | What, and the evidence | Class |
|---|---|---|---|---|
| 1 | Nit | `keys.py:27-29`; the brief's D5, line 71; the carried-items file, line 207 | **The list of what can change a fit through HDE leaves out a candidate's own new chart.** It names the viewer's chart, and HDE's bands and mix. Nothing reaches this today, since the sample resolver gives an account one reference for good. In 150 made-up crowds the one person moved in 98. Each move shows only that some fit ends in between, over 47 places on average. No edge was pinned. | None. Carry to "Carried to P11B": the plan says whether it stays out of the key |
| 2 | Nit | `keys.py:19-20` | **"So no page is a key to another" says too much.** Take two ranked pages whose sets differ by one point of importance and give the same fits. Between them they always include every edge, and showed exactly the edges in 211 of 300 crowds. D5 and D8 state that cost rightly (two changes or more). The words are older than C1, and DM-123 kept them. | None. For the file's next change |
| 3 | Nit | `test_discovery_offline.py:448` | **No test sees the key made the same on and off for a member who has set nothing.** This is the manager's own finding, and I confirm it. It is harmless (focus 3). | None: no boundary or acceptance check rests on it |

## DM-123's two conditions

- **The first holds.** Only `keys.order`, `_recommend` and `set_priorities` changed. The changes are BJ1's message and its caller, BJ7's line, and docstrings: 37 lines. No earlier assertion is weaker.
- **The third holds.** I checked the word pairs by script.
  - Fifteen of the report's eighteen pairs and all eleven of the addendum's are in, each once. The other three are the ones the addendum drops.
  - PF01, the P11 plan, the carried-items file and the register hold nothing beyond the pairs.
  - The brief adds its status line and session entries.
  - The rest is the Dev Manager's reports (stored as written), dispositions, records, two prompts, and AM16-28 and AM16-29 with their places in PF02.

## Threat model for BJ1

| Question | Answer |
|---|---|
| What goes wrong without it | Staff switch the ranking off, and the page becomes the bare keyed order. Beside the ranked page it shows where fits end, at no cost in changes |
| What stops it now | The switch is in the message, so the two orders are unrelated. The page's fits and its key use the one value read under the setting's lock |
| What it does not stop | The viewer's own chart, and HDE's bands and mix (carried); a candidate's new chart (finding 1); two sets with the same fits, at two changes; the same set over several days (D5 accepts it); many accounts |
| What proves it | `OrderKeyTests`, `RankingTests`, `priorities.one_order_a_day_for_one_set` and `priorities.a_page_follows_the_fit` |

## The focus

**1. The message: holds.** Its parts are the viewer, the day, the switch, the ten and the candidate, in D5's order.
- 192 different inputs gave 192 messages.
- The ten read the same as text, as an object, or in any order.

**2. Two pages of one order: holds.** I found no third thing in the app as it stands.
- The zero rule and every other setting change who is shown, not the fits.
- I ran a page against a publication of the switch in all four orders on PostgreSQL. Each page's fits and key were of one switch value. A batch built before the publication was stale.
- A release that changes `fit` itself would also change fits under the same key. The P11B plan can cover that with the cut.

**3. The switch, both ways: holds.** I used 300 crowds of 100 people for each kind of member, on the app's own page code.

| Member | Switch left out of the key | As built |
|---|---|---|
| Weighs one category | Every edge in 300 of 300 crowds, none false | None of 300; no better than chance |
| Weighs several | 7,365 of 8,332 edges, none false | No better than chance |
| Has set nothing | No edge exists | No edge exists |

- On, off, then on again gave the same ranked page in 60 of 60 crowds.
- **The manager's question: yes, it is harmless.** With nothing set there is one fit, so either form has no edge to show. That page beside a ranked one also showed none of 742 edges.

**4. The writer: holds.** I tried 29 shapes and 5 clearing sequences past the parser, and 16 raw bodies through it.
- Only null for both clears.
- Every other half set is refused with nothing written. Four shapes the parser already refuses raise an error in the writer, also with nothing written.
- A clearing with no change left is applied, and the count stays at 3 of 3. A set after it is refused for the limit.

**5. The tests: hold.**
- **Assertions:** none is gone or weaker. "Four" became "five", and the rest gained the new value.
- **`_differing`:** it makes sure of what both cases assert. The old odds of a false failure were 1 in 4,307 and 1 in 126,428. What is left is negligible: about 2 in 100 million that two of the five orders match.
- **Midnight:** I turned the day at each request, from the first save to the case's end. Without the guards 18 and 16 turning points fail; with them, none.

**6. Nothing else moved: holds.** Predicates, eligibility, policy, the contract, the models, the migrations and the cursor functions are unchanged.

**7. The words: hold, but for findings 1 and 2.** DM-123's words are in as given. The record's counts, job times and reversals match what I read and ran.

## Checks

| Check | Result |
|---|---|
| API: `manage.py check`, Ruff, format, mypy | Clean |
| API tests | 1086 pass, 2 skipped |
| Proof: offline tests, Ruff, format, mypy | 514 pass; clean |
| The earlier tests on the corrected code | 2 of 1084 fail, the two the record names; none of 514 |
| The record's ten reversals, offline | All caught |
| My fourteen reversals, offline | Thirteen caught; the other is finding 3 |
| Switch left out, and a constant passed, on PostgreSQL | Each caught by the cases the record names |
| Profile and discovery suites, PostgreSQL 16.16 | 98 of 98 and 76 of 76, scans clean |

The first run of both suites also passed every case, but its secret scans could not run because my runner misnamed its files. I ran both again, whole.

## GitHub

I read the pull request with the GitHub tools. The runs and job logs came from REST `GET` calls with no token.

| What | State |
|---|---|
| 51729442269, C1's code | 13 of 13 jobs, "Application checks passed" |
| 51732882301, pull request run on `c9af524` | 13 of 13 jobs, "Application checks passed" |
| 51732878504, push run on the same commit | 13 of 13 jobs, "Application checks passed" |
| Pull request 71 | Draft; no review and no thread |
| Codex | Asked at 05:34:53Z, refused on its usage limits at 05:35:02Z. **So this is the only independent reading of C1** |

Codex's summary comment marks that review as failed. Its hidden data says there are findings, but no review or thread exists.

## Not read, not run, or read more narrowly

- **PostgreSQL 17.11:** not run locally. The composed, ordering, identity and chat suites were not run here either; I read their counts from CI.
- **The long guides and the older parts of the record:** read by changed passage, not end to end.
- **The long test modules:** I read each changed function and its main helpers, not every function called.
- **`services/api/README.md`, `glow-docs` and Notion:** not read.
- **No sub-reviewer was used,** and no usage limit stopped anything.

I changed nothing in the repository, on GitHub or in Notion. `git status` is clean, with the checkout detached at the prompt's commit. The scratch copies, environments and database clusters are removed.

**Nothing is needed from Nathan** beyond relaying this to App Manager 16.
