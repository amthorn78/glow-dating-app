# AC3-A C2 review prompt — no like of the proof by chance, a delta review of one exact head

- **Owner:** App Manager 21. Nathan pastes it into the session that reviewed C1, or into a new one, and relays its report.
- **Revision 1, 2 January 2027.**
- **Durable brief:** [AC3 — Discovery to conversation](../planning/ac3-discovery-to-conversation.md), revision 3, AC3-A's check 7; [the CI policy](../operations/ci-and-branch-policy.md), "Intermittent failures" (OD-21).
- **Where the result goes:** [AC3-A's record](../testing/evidence/2027-01-01-ac3-a-servers-part.md), under "Delta review of C2"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.58 (confidence 0.63); level probabilities low 0.00, medium 0.03, high 0.37, extra high 0.59, max 0.01. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.00, Opus 5.6 0.99, Sonnet 5.6 0.01, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.000, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.029, Opus 5.6 at high 0.363, Opus 5.6 at extra high 0.578, Opus 5.6 at max 0.010, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.004, Opus 5.6 at extra high with ultracode 0.006, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.004, Sonnet 5.6 at extra high 0.006, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between high and extra high. Sent 2027-01-02T09:47:56Z. Nathan picks the cell.
- **Environment** (OD-36): where that session runs, `Glow App - No Stream` or Nathan's Codex environment, on the terms of its first prompt. A new one runs in `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Who may take it** (DM-159, CU9): the session that reviewed C1, or somebody else who built nothing of AC3-A, C1 or C2 and is neither a manager nor the Dev Manager.
- **A delta review** (the manager workflow, step 6): C2 has no line outside tests and Markdown.
- **The Dev Manager's read:** none before it runs. It authorizes no stored credential and no live provider action.
- **It runs alone** (OD-29). Then, if it approves or leaves nits alone: the checklist of step 7 for the last head, and the merge of pull request 83. Nothing more goes to the Dev Manager (CU9). Then AC3-B.
- **Codex** reads the commit that holds this prompt before Nathan gets it. What it said stands in the manager's message.
- **Deletion condition:** prune after AC3-A's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **delta review of AC3-A's correction C2,** tests alone, for the Glow app, a connection system and not only a dating app, in the public repository `amthorn78/glow-dating-app` (public for now; OD-51): a review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This text is meant for the session that reviewed C1. Somebody else may take it who built nothing of AC3-A, C1 or C2, and who is neither a manager nor the Dev Manager. If anything of it is yours after all, say so and stop. It is the prompt `docs/ephemeral/2027-01-02-ac3-a-c2-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need.

**What it is.** C1's delta review found one thing to mend: since Recommended holds the best 20, one case of the composed suite fails by chance, in about one run of six. C2 mends it with tests alone. Each case of that suite begins with the members of earlier cases out of sight. The helper that likes and passes ends the case, and says why, where the page that it takes itself is full. And a database that fails at the second look of a person's page is tried in a test now.

**The merge rests on you.** If you approve, or leave nits alone, pull request 83 merges: AC3-A with C1 and C2. After you only Codex reads the final head.

**The code head under review is `94a8ab37feabb8239b054d9b98b4be1c4d5edffe`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

## 1. Start

If your container is a new one, or you are a new session, first run section 1 of `docs/ephemeral/2027-01-01-ac3-a-review-prompt.md`: names only, and the environment that begins empty. **Its rules under "How you work" stand for this review too:** change nothing in either repository, on GitHub or in Notion; scratch work in a copy outside the checkout; a throwaway database alone, removed afterwards; its network line; and its "Never" list.

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet 94a8ab37feabb8239b054d9b98b4be1c4d5edffe HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet 94a8ab37feabb8239b054d9b98b4be1c4d5edffe origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2027-01-01-ac3-a-servers-part.md | grep -c -E '^#+ Delta review of C2'   # must print 0
git diff --name-only 07af124fc3e29f1d629d1c5fe618c93560df18ca 94a8ab37feabb8239b054d9b98b4be1c4d5edffe -- . ':!*.md'   # must print the five paths below, and no other
```

```text
proofs/postgres-ordering/glow_ordering_proof/composed_cases.py
proofs/postgres-ordering/glow_ordering_proof/interaction_cases.py
proofs/postgres-ordering/tests/test_composed_offline.py
proofs/postgres-ordering/tests/test_discovery_offline.py
services/api/tests/test_matched_person_offline.py
```

The three `echo` lines must print. Then classify the change as section 2 of `docs/ephemeral/2027-01-01-ac3-a-review-prompt.md` says: `"full": true`. If a check fails, stop and report.

## 2. What you read

- **The difference, whole:** `git diff 07af124fc3e29f1d629d1c5fe618c93560df18ca 94a8ab37feabb8239b054d9b98b4be1c4d5edffe -- . ':!*.md'`, 151 lines more and 10 fewer; and each function, case and test that it changes as it stands at the head.
- **What they rest on,** in `proofs/postgres-ordering/glow_ordering_proof/`: `run_case` of the three suites; `hide_everyone`, `page` and `current` in `discovery_support.py`; every caller of `_act`; and each case that takes a page itself and likes or passes out of it (`_intent`, and `_decide` in `ac3a_discovery_cases.py`). And `read` in `services/api/glow_discovery/person.py`.
- **As claims about the code:** AC3-A's record, "C2" and "Manager verification of C2"; and what C2 changed in the proof's README. What was asked for stands in `docs/ephemeral/2027-01-02-ac3-a-c2-prompt.md`.

**Known. Do not spend time on finding these; judge what follows from them:**
- **A page holds 50 cards at most,** so under a size above 50 the guard could not see that the list is full (the carried items, "The proof's likes").
- **If `storm.every_writer_at_once_and_no_deadlock` fails outside CI by a wait that met its time limit,** say so in one line, with the count, and make no finding of it (M11). Any other failure is a finding.

## 3. The focus

Give a verdict on each.

1. **Chance.** Can a like or a pass in any of the three suites still miss its person with nothing wrong? Say how many people are in sight at most: through `_act`, on a page that a case takes itself, and in the concurrency run. Is there any other test that can fail by chance since Recommended holds 20?
2. **What the composed suite shows.** Does one of its cases show less than before, now that nobody of an earlier one is in sight? Does putting them out of sight change what a later case reads, such as a count, an event, a notice or the worker's work?
3. **The guard.** Is it right at its edge, for a like and for a pass, and under each size that a case publishes? Can it end a case that is right?
4. **The failing database.** Is each of the five failures tried in both moments and held to the first look's answer? Would the test see a refusal, a page, or another reason in its place?
5. **Nothing weaker.** Does an earlier test or case prove less than before?
6. **Each claim** of the record's two sections, of the docstrings and of the README. Is any false, or stronger than the code or the runs?

**Re-run, at least,** in a scratch copy of the code head, each package from its own lock, under `env -i`, on Python 3.14.11:
- the proof's offline tests (544) and the API's (1,183, `GLOW_ENV=test`), Ruff and mypy of both, and `python3 scripts/security_scan.py static`;
- **on a throwaway PostgreSQL, the composed suite whole, twice** (57), and the chat and the discovery suite once (94 and 92);
- **the measurement of C1's review once more,** with C2 as it is: the pair of `lanes.all_delivery_types_and_a_later_commit`, where that case stands in the suite, at least 25 times, with the count of who is in sight;
- **the record's three breaks,** and then breaks of your own.

Nothing of the server changed. So there is no attack in this review, and the contract's suites and the app's need not run again.

**The runs on GitHub,** read and not started again: 53245968952, on the code head (event `push`); and pull request 83's on `<PROMPT_SHA>` (event `pull_request`), which you find by its commit. Say what each job of them did.

**The correction classes** are those of AC3-A's review prompt (D-07; the manager workflow, step 6), and one more: a test that can still fail by chance because Recommended holds 20 (OD-21). Anything else is recorded and carried. For each finding say its severity (blocking, should fix, nit), its place, the evidence, whether it falls in one of these classes, and about how many lines its correction takes.

## 4. Your report

Your final message, which Nathan relays whole. First, and nowhere else, **"For the manager, before anything is written in public":** a defect that is already on `main` and that this change does not fix, and anything that a stranger could use. The repository is public. If there is nothing, say so. Then:

- **the verdict:** approve, approve with nits, or changes requested; and whether anything has to be mended before the merge;
- the commit of this prompt, the code head that you read, where you ran, and the results of the start gate and the classification;
- every finding, as above;
- an answer to each of the six points, and the measurement's counts;
- the checks, breaks and local runs, each with its result; the runs on GitHub, pull request 83 and Codex's answer there, as you read them;
- what you did not read or run, or read more narrowly than asked, and why.
