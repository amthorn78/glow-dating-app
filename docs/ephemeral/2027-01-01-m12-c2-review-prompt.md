# M12 C2 review prompt — the search for secrets, a delta review of one exact head

- **Owner:** App Manager 21. Nathan pastes it into the session that reviewed C1, and relays its report.
- **Revision 1, 1 January 2027.**
- **Durable brief:** [M12 — Automated security scans in CI](../planning/m12-security-scans.md), revision 8, "Correction C2", "Acceptance checks" and its line on this review; [the Dev Manager's report on DM-156](../continuity/dev-manager/reviews/2027-01-01-dm-156-m12-c1-review.md), CR8, for the terms.
- **Where the result goes:** [M12's record](../testing/evidence/2026-12-31-m12-security-scans.md), under "Delta review of C2"; the report he relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 3 (confidence 0.98); level probabilities low 0.00, medium 0.00, high 0.01, extra high 0.97, max 0.02. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.01, Opus 5.6 0.99, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.010, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.010, Opus 5.6 at extra high 0.951, Opus 5.6 at max 0.020, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.010, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2027-01-01T13:02:25Z. Nathan picks the cell.
- **Environment** (OD-36): where that session runs, `Glow App - No Stream` or Nathan's Codex environment, on the terms of its first prompt. If it is gone, a new one in `Glow App - No Stream` can take this prompt, when it built nothing of M12 and is neither a manager nor the Dev Manager. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **A delta review** (the manager workflow, step 6): C2 is 37 lines outside tests and Markdown, by the count of that step, under its limit of 60, and its design is the Dev Manager's.
- **The Dev Manager's read:** none before it runs. It authorizes no stored credential and no live provider action.
- **It runs alone** (OD-29). Then, if it approves or leaves nits alone: the checklist of step 7 for the last head, the merge of pull request 82, and the first daily run on `main`. Nothing more goes to the Dev Manager (CR8), unless step 6 sends it there.
- **Codex** reads the commit that holds this prompt before Nathan gets it. What it said stands in the manager's message.
- **Deletion condition:** prune after M12's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **delta review of M12's correction C2,** the search for secrets in CI, for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This text is meant for the session that reviewed C1 (DM-156, CR8). You built nothing of M12, and nothing of C2. If anything of it is yours after all, say so and stop. It is the prompt `docs/ephemeral/2027-01-01-m12-c2-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need. **If your model refuses a part, say which part and go on with the rest.** That is a result, and no fault of yours.

**What it is.** Your report asked for changes, none of them blocking. The manager tried each finding, and each holds. C2 takes C1R-1, C1R-2, C1R-4, C1R-5 and one comment of C1R-6. Its search rules are the Dev Manager's (DM-156, CR1), and not the two lines that you tried. Two things more were found there: a sample that chance could miss (CR2), and three test cases that were refused for another reason than their own (CR3).

**The merge rests on you.** The Dev Manager's read before the merge is done. If you approve, or leave nits alone, pull request 82 merges. After you only Codex reads the final head.

**The code head under review is `f5e9c046b5966776329d0494374ab26b62424330`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

## 1. Start

If your container is a new one, or you are a new session, first run section 1 of `docs/ephemeral/2027-01-01-m12-c1-review-prompt.md`: names only, and the environment that begins empty. **Its rules under "How you work" stand for this review too:** change nothing in either repository, on GitHub or in Notion; scratch work in a copy outside the checkout; no value printed, and Gitleaks with `--redact=100`; its network line; and its "Never" list.

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet f5e9c046b5966776329d0494374ab26b62424330 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet f5e9c046b5966776329d0494374ab26b62424330 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-31-m12-security-scans.md | grep -c -E '^#+ Delta review of C2'   # must print 0
git diff --name-only 6ffb1882605be1ed38e3e8a6949929d588e927a7 f5e9c046b5966776329d0494374ab26b62424330 -- . ':!*.md'   # must print the four paths below, and no other
```

```text
scripts/security_samples/secret.sample
scripts/security_scan.py
scripts/test_security_scan.py
security/gitleaks-own.toml
```

The three `echo` lines must print. If a check fails, stop and report.

## 2. What you read

- **Each of the four files whole, as it stands at the head,** and not the difference alone; and the difference, `git diff 6ffb1882605be1ed38e3e8a6949929d588e927a7 f5e9c046b5966776329d0494374ab26b62424330 -- . ':!*.md'`: 29 lines more and 8 fewer outside tests, 240 and 8 in tests. And in `.github/workflows/foundation.yml` the step of `Secret search`, which did not change and has a test now.
- **The specification:** the Dev Manager's report on DM-156, `docs/continuity/dev-manager/reviews/2027-01-01-dm-156-m12-c1-review.md`, sections 1, 2, 4 and 6; the brief, `docs/planning/m12-security-scans.md`, revision 8: D5, D7, D9, "Correction C2" and the checks 4 and 11; and C2's prompt, `docs/ephemeral/2027-01-01-m12-c2-prompt.md`. A form that the report settles is right as it is; say so if you see harm in it.
- **M12's record,** "C2", "Manager verification of C2" and "Limits that stay, written down", as claims about the code.

**Known. Do not spend time on finding these; judge what follows from them:**
- **What passes unseen by design** (D9): a value on another row than its name; one more than 20 characters behind it, such as `NAME: str = Field(default="…")`; 40 hexadecimal characters behind words, as a commit's SHA; one or two in a thousand of the URL-safe tokens.
- **Six breaks that no test catches** (the record, "Manager verification of C2"), carried.
- **The fourth rule, `named-secret`,** is the third of C1, unchanged.

## 3. The focus

The Dev Manager asks for the first three (CR8). Give a verdict on each.

1. **`security/gitleaks-own.toml` against section 6 of the report,** byte for byte.
2. **Your own ways of writing again, with new values:** each of the eight kinds that go by their name alone, in yours and in some that nobody has named yet, here, in the report or in the record; and the sentences with a commit's SHA. What passes unseen has to stand in D9 or in the record's limits.
3. **A run in CI prints its one line and no more, also when it fails:** for each way in which the search can fail, and through the step's own text. Outside CI: does the reason that it now prints, or the fingerprint of an entry that matches nothing, let out anything that it should keep in?
4. **Does it ring for nothing more often?** The whole history, your ordinary lines, and new ones. Every push is held to this search, documents too.
5. **Did it open anything?** What rang at `6ffb1882605be1ed38e3e8a6949929d588e927a7` and rings no longer, but for the placeholders and a commit's SHA behind words.
6. **The tests:** your breaks of the search step and of `check_names` again, the other breaks that C2's prompt names, and the three mended cases. Is each caught, by a test that names it? Can a new test pass with the thing that it names broken?
7. **Each claim** of the record's two sections on C2. Is any false, or stronger than the code or the runs?

**The manager's question, for you to judge.** A value with `/` in it, such as base64, is seen right behind `=`, `:` or `|`, and elsewhere only in part: of 300 drawn values, 187 to 203 in four of the new ways, where C1 saw none (the record, "C2"). None of the eight kinds is made so. The manager carried it, since a change to the rules is the Dev Manager's and nothing got worse. Is that right, or a hole to close before the merge?

**Re-run, at least,** in a scratch copy of the code head, under `env -i`: the script's four commands on Python 3.12, `advisories` with `--base baa30bb23a054dabf5fa55bb25b666f35a30f6c3`, and `secrets` and `static` on 3.14 too; `python -I -m unittest discover -s scripts -p 'test_*.py'` (81) on 3.14, and the scanner's own (49) on 3.12. **Hold each way past the search against the code head as it is:** it has to pass there unseen to be a finding. The suites of the API, the app, the proofs and the contracts need not run again: nothing of theirs changed, and CI's run stands.

**The runs on GitHub,** read and not started again: 53138462791, on the code head (event `push`); and pull request 82's on `<PROMPT_SHA>` (event `pull_request`), which you find by its commit. Say what each job of them did.

**The correction classes** are those of your first prompt (D-07; the manager workflow, step 6): a defect in application behaviour, here also a search that says it has read what it has not; a defect at a security boundary, such as a secret of a kind that the brief names and that gets past unseen, or a value that a log shows; and a false claim that a decision or the merge would rest on. The reach of a free tool and a kind that the brief does not name are limits: they are recorded and carried. For each finding say its severity, its place, the evidence, whether it falls in one of these classes, and about how many lines its correction takes outside tests and Markdown.

## 4. Your report

Your final message, which Nathan relays whole. First, and nowhere else, **"For the manager, before anything is written in public":** a value that may be a real secret; a defect on `main` that this change leaves; anything that a stranger could use; and whatever you say of `services/api/tests/test_answer_time.py`, which C2 does not touch. If there is nothing, say so. Then:

- **the verdict:** approve, approve with nits, or changes requested; and whether anything has to be mended before the merge;
- the commit of this prompt, the code head that you read, and where you ran;
- every finding, as above;
- an answer to each of the seven points, and to the manager's question;
- the checks, each with its result, and what you did not do.
