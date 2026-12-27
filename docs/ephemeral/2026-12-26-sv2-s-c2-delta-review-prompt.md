# SV2-S C2 delta review prompt — an answer keeps its place, a clearing stays, and what the evidence reads

- **Owner:** App Manager 18. Nathan starts this session manually, and relays its report.
- **Revision 1, 26 December 2026.**
- **Durable brief:** [SV2-S — Sign-up's answers](../planning/sv2-s-sign-up-answers.md), revision 4; [DM-133's report](../continuity/dev-manager/reviews/2026-12-26-dm-133-sv2-s-review.md), BT1 to BT3 and BT7.
- **Where the result goes:** the report Nathan relays. The manager records it in the SV2-S record, "Delta review of SV2-S C2", with a disposition for each finding, and in the brief's "Sessions".
- **Why a delta review:** 48 lines outside Markdown and tests, within the 60 of the manager workflow, step 6, and no design changes (DM-133, BT7). The exact-head review of SV2-S read the rest at `f091ff7`.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at high.** Effort score 2.06 (confidence 0.86); level probabilities low 0.00, medium 0.06, high 0.83, extra high 0.11, max 0.00. Ultracode off, P(on) 0. Model probabilities Fable 5.2 0.00, Opus 5.6 0.99, Sonnet 5.6 0.01, Haiku 5.5 0.00 (confidence 0.99). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.000, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.059, Opus 5.6 at high 0.822, Opus 5.6 at extra high 0.109, Opus 5.6 at max 0.000, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.001, Sonnet 5.6 at high 0.008, Sonnet 5.6 at extra high 0.001, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-26T23:28:02Z. Nathan picks the cell.
  - The text that was scored says nine files of tests and cases. They are ten (AM18-24). The reading stands as made.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Its pre-merge read follows (D-07; DM-133, BT9).
- **Environment** (OD-36; DM-120, BG8): `Glow App - No Stream`, or Nathan's Codex environment (OD-43, OD-99) on the terms of `CLAUDE.md`'s "Environment" (DM-114, BA8), which section 1 states. Nathan chooses. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), but for the measuring of the concurrency run (DM-134), which changes nothing. It comes after the pull request's run on the commit that holds this prompt, and after the manager has asked Codex once for its review of that commit (OD-100).
- **Deletion condition:** prune after SV2-S's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate.

---

You are the **delta review of SV2-S C2** for the Glow app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head. Nathan Amthor, its owner, started you manually. This prompt is `docs/ephemeral/2026-12-26-sv2-s-c2-delta-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What came before.** SV2-S starts a member from their answer to "what are you looking for". A setting that staff publish, `profile.starting_points`, says which answers are main ones, which finer ones stand beside each, and what each main one starts a member with. An exact-head review of `f091ff7` asked for changes:
- **B1, the blocker:** a new version could move a finer answer to another main one, or make a main one finer. Two people who mean different things then shared an answer, saw each other, and could like and match. **S1,** from the same cause: the same answer saved again could move the member's priorities.
- **S2:** priorities that a member set and cleared before their first answer were given back by it.
- **S3:** the case that says that nothing of a start leaves the server read only some of the events, and looked for two of the three columns' names.

DM-133 settled the forms, and C2 builds them: every answer of the version in force keeps its place in the next one; the first answer gives its priorities only where the member never gave a set; and the case reads everything that its exchange wrote. It is in pull request 77, a draft. Yours is its first independent reading.

Everything runs in development and test, on made-up people. Nothing is served to anyone.

**The code head under review is `ebe5e747129bccb6622eb08ab251486057a8a7ef`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:** `git diff d72e018c2b7059a8e778baaacf20dd2f559aac69 ebe5e747129bccb6622eb08ab251486057a8a7ef`, its 13 non-Markdown paths, each changed function read whole as it stands at the head:
- `services/api/`: `glow_domain/profile_settings.py` (the limits, `_places`, `_starting_point_refusals`, `publication_refusals`); `glow_profiles/operations.py` (`_start_preferences`, `set_priorities`); `glow_persistence/models.py` (`Preferences`, its comments); `tests/test_sign_up_offline.py` and `test_profile_recompute.py`;
- `proofs/postgres-ordering/`: `glow_ordering_proof/` `starting_cases.py`, `starting_discovery_cases.py`, `profile_support.py`, `profile_cases.py`, `discovery_support.py`, `discovery_cases.py`; and `tests/` `test_profile_offline.py`, `test_discovery_offline.py`;
- the words, as claims, at `<PROMPT_SHA>`: what C2 changes in `docs/operations/configuration.md`, `docs/architecture/production-contracts.md`, `docs/architecture/data-model.md` and the proof's README; and the SV2-S record, `docs/testing/evidence/2026-12-26-sv2-s-sign-up-answers.md`, "C2" and "Manager verification of SV2-S C2".

**What it relies on,** read where it relies on it: `glow_profiles/settings_store.py` (`publish`), `glow_domain/profile_fields.py`, `glow_profiles/catalog.py`, `glow_discovery/predicates.py`, `glow_persistence/models.py` (`OutboxEvent`).

**Out of scope:** the rest of SV2-S, which the first review read; the forms themselves, which are the Dev Manager's; the screens; and **the concurrency run's waits for locks (R1),** which are measured apart. If that run fails for you by a wait that met its time limit, say so in one line, and make no finding of it.

**The focus.** Give a verdict on each:
1. **The rule.** After any chain of versions that the server takes, does every answer ever named stand where it first stood? Does the rule refuse anything that it should take? Is it judged last, so that every other crossing keeps its own name? Is the version that it compares with the one in force, under the setting's lock, also when two publish at once?
2. **B1's story, to its end,** run by you on this head. Can two people with different main answers, neither with a set of their own, still come to see each other, like or match, by any publication of any setting that the server takes?
3. **A clearing.** A set given and cleared before the first answer, on the same day and on an earlier one: is it still cleared after the first answer, and after later ones? Can anything empty `priority_day`, or set it without a set that the member gave? Is a member who only cleared, with nothing to clear, still given the ten?
4. **What leaves the server.** Does the case read every event that its exchange wrote, and every text column? **See each of its controls fail,** by a planted copy of your own or by breaking the check: an answer in a `profile_field_changed` key, a column's name in a `preferences_changed` key, and the third column's name in a log line. Is there another place that its exchange writes to and that the case neither reads nor names as a limit?
5. **The tests.** Compare each changed one with `d72e018c2b7059a8e778baaacf20dd2f559aac69`'s: is any assertion gone or weaker, beyond the old decision on a clearing? Could a new one fail by chance with nothing wrong (OD-21)? The profile suite's setting now keeps two added answers for good: does any later case rest on the launch version?
6. **The words.** Is any sentence in the comments, the texts of the limits, the tests' names, the guides or the record's two sections false, or stronger than the code?

**A short threat model** in your report: what a publication, a stale phone and a member's own client could still do to who sees whom and to a member's own choice, what stops each, and the test that proves it.

**Re-run, at least,** in a scratch copy of the code head, under `env -i`, each package in an environment installed from its own lock (`pip install --require-hashes`):
- **The API:** `GLOW_ENV=test python manage.py check`, `python manage.py makemigrations --check --dry-run`, `python manage.py test tests` (1134 tests), `ruff check .`, `ruff format --check .` and `mypy`.
- **The proof:** its offline tests, `GLOW_ENV=test python -m unittest discover -s tests -t .` (530), `ruff` and `mypy`.
- **The profile and discovery suites** (121 and 82), on a throwaway database of your own, if one can run where you are. It is informational; CI's run is the run of record.
- **Reversals, on copies:** at least four of the record's, then probes of your own for focus 1, 2 and 3.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is a defect in application behaviour, a defect at a security boundary, or a false claim that a decision or the merge would rest on: a docstring, record, README or test name that claims more than the code, the tests or the runs show, where that claim is what the decision, an acceptance check or the merge reads. Any other overclaim is recorded and carried. A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. For each finding, say whether it falls in one of these classes.

**A defect that is already on `main`** and that this change does not fix goes first in your final message, and nowhere else, under the heading "For the manager, before anything is written in public". The repository is public.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 18. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for installs from the locks; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins; GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under P06.DB's D4 (`docs/planning/p06-db-disposable-postgres-proof.md`): a throwaway PostgreSQL, from that image or a local binary, on loopback or a Unix socket, with generated values, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.
- `amthorn78/glow-docs` is private and this repository is public: quote nothing from it.

## 1. Environment check (names only; never print values)

1. In the shell you were given, before any wrapper:
   ```bash
   for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done
   compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'
   ```
   - **Nothing printed:** go on.
   - **In Nathan's Codex environment, and only the first line's three names printed:** you may go on (DM-114's BA8). Record which names. Never read a value, and open no file and no process that holds one. Start **every** command, Git included, in an environment that begins empty and names each variable it passes, and first repeat both checks inside it:
     ```bash
     env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8 bash --noprofile --norc
     ```
     A name still printed there stops you.
   - **Anything else printed, or a name printed in any other environment:** stop and report.
2. **AWS and GitHub token names may be present** (OD-76). Record which. Never read, print or use their values.
3. **The same empty environment** for every repository command, plus only the command's own variables; an install adds the proxy and CA variables by name.
4. Record the versions of Python (`python3.12`; 3.12.14 is the pinned one) and of PostgreSQL, where you run one.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: 046d58173c132ae5826bb89564f41b2785f6eacc
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet ebe5e747129bccb6622eb08ab251486057a8a7ef HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet ebe5e747129bccb6622eb08ab251486057a8a7ef origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-26-sv2-s-sign-up-answers.md | grep -c -E '^#+ Delta review of SV2-S C2'   # must print 0
```

The three `echo` lines must print. If any check fails, stop and report. Then **count the correction's lines** yourself, added and removed together, with `git diff --numstat d72e018c2b7059a8e778baaacf20dd2f559aac69 ebe5e747129bccb6622eb08ab251486057a8a7ef`, in every file but Markdown and tests (the proof's suite, case and support modules count as tests). More than 60: stop and report.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:** root `AGENTS.md` and `CLAUDE.md`; the brief, D1, D2, D4, D8 and the acceptance checks; DM-133's report; C2's prompt, `docs/ephemeral/2026-12-26-sv2-s-c2-prompt.md`; the SV2-S record from "Exact-head review of SV2-S" to its end; and every path in your scope, as the scope says.

**The runs,** read from GitHub, each by its own conclusion and job by job: 52017514380 (C2's code) and the pull request's run on `<PROMPT_SHA>` (event `pull_request`). The gate's log also echoes its script, so its words alone show nothing. Then Codex's answer to the manager's request for `<PROMPT_SHA>` on pull request 77. A refusal because of its usage limits stops nothing (OD-100): say that it is one.

## 3. Report

Your final message is the report Nathan relays. **It holds the whole report,** also if a later notice makes you write again:
- the prompt revision and commit, and the environment check's, the start gate's, the count's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the short threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's answer as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
