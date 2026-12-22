# SV5 A1 exact-head review prompt — no sample adapter outside development and test, with a written threat model

- **Owner:** App Manager 15. Nathan starts this session manually, in the `Glow App - No Stream` environment (OD-36), and relays its report.
- **Revision 1, 22 December 2026.**
- **Durable brief:** [SV5 — the composed server and the worker](../planning/sv5-composed-server-worker.md), revision 2: D1, D4, D8, A1's owned paths and acceptance check, "Review plan".
- **Where the result goes:** the report Nathan relays. The manager records it in the SV5 record, "Exact-head review of A1", with a disposition for each finding, and in the brief's "Sessions".
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks.
  - **TypeSafe v9: Fable 5.2 at max.** Effort score 3.84 (confidence 0.88); level probabilities low 0.00, medium 0.00, high 0.02, extra high 0.10, max 0.88. Ultracode off, P(on) 0.04. Model probabilities Fable 5.2 0.96, Opus 5.6 0.04, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.95). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.018, Fable 5.2 at extra high 0.092, Fable 5.2 at max 0.811, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.001, Fable 5.2 at extra high with ultracode 0.004, Fable 5.2 at max with ultracode 0.034, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.000, Opus 5.6 at high 0.001, Opus 5.6 at extra high 0.004, Opus 5.6 at max 0.034, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.000, Opus 5.6 at extra high with ultracode 0.000, Opus 5.6 at max with ultracode 0.001, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-22T03:11:54Z. Nathan picks the cell.
- **The Dev Manager's read:** none before it runs: the review authorizes no credential use and no live provider action. Dev Manager 8's pre-merge read (DM-108) follows this review (D-07).
- **Environment** (OD-36): `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached, read only (OD-74); this review needs nothing from it.
- **It runs alone** (OD-29), after the pull request's run and Codex's review of the commit that holds this prompt (the manager workflow, step 6).
- **Deletion condition:** prune after A1's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

You are the **exact-head review of SV5 A1** for the Glow dating app, repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one exact head, with a written threat model. Nathan Amthor, its owner, started you manually. This prompt is revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

**What A1 is.** The app's server slices run on **sample adapters**: in-memory stand-ins for the mail provider, the photo store and its checks, the identity check, chat, push and compatibility. A1 is the first of SV5's four sessions. It makes sure none can run outside development and test (the brief's D4), before A2 joins the slices into one server. It also adds the three identity cases SV1 left open (D8). Everything stays sealed: no route, migration, dependency or provider changes.

**What came before.** Dev Manager 8 approved the brief (DM-107: `docs/continuity/dev-manager/reviews/2026-12-22-dm-107-sv5-brief.md`; AT3a to AT3d are D4's words). A1's session stopped once, before any change: four samples checked only their own argument. The manager added them. Then it built A1: code `a376f06`, run of record 50958242542 (twelve jobs passed), records `cb1f6da`. The manager verified and merged it into its branch.

**The code head under review is `a376f0642b1e74d2324ee82a2de9935f2b97e45e`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

**Your scope:**
- **The change, in full:** `git diff e727da9499581555f4886d0eadd3397f4531295c a376f0642b1e74d2324ee82a2de9935f2b97e45e`, its non-Markdown paths, each changed function read in its whole module:
  - `services/api/glow_domain/`: `sample_environment.py` (new), `provider_fixtures.py`, `compatibility.py`, `fixture_coherence.py`, `eligibility_facts.py`, `pair_evaluation.py`, `identity_verification.py`;
  - `services/api/glow_identity/conf.py` and `mail.py`; `services/api/glow_profiles/media.py`, `media_fixtures.py` and `conf.py`; `services/api/glow_discovery/policy.py` and `apps.py`;
  - `services/api/tests/` and `proofs/postgres-ordering/tests/`, the new and changed tests;
  - `proofs/postgres-ordering/glow_ordering_proof/`, the four suites' settings, and the changed case and support modules;
  - `.github/workflows/foundation.yml`, its whole diff.
- **What it relies on,** read where it relies on it: every other module of `glow_domain` that holds a stand-in; `glow_discovery/pages.py`; `glow_profiles/views.py`, `tx.py` and `contract.py`; `glow_notifications/providers.py`; `glow_api/configuration.py`, `settings.py`, `runtime.py`, `fixtures.py` and `views.py`; the proof's `environment.py`, `chat_support.py` and `profile_support.py`; allauth 65.21.1's sign-in, reset and rate-limit code, for D8.
- **The Markdown, as claims about the code:** `services/api/README.md`'s "Sample adapters", the two proofs' READMEs, `docs/operations/local-development.md`'s line, and the SV5 record's section "A1", "Manager verification of A1" included.
- **Out of scope:** the composed server, its loader and its adapters' table (A2); the sweeps (B); the worker (C); PF01 1.22, ADR 0004's entry and the brief, which are the Dev Manager's words.

**The threat model.** Write it in your report. For each threat give the code that stops it and the test or run that proves it.
- **Assets:** a member's mail, photos, chat, push and compatibility results in staging and production, none of which a stand-in may ever give or swallow; a photo under a legal hold, which `NoHold` would let be purged; the served runtime's seal; what a sign-in answer tells a stranger.
- **Actors:** an operator who names a sample in a settings module, or misspells or omits `GLOW_ENV`; a later developer who adds a sample and forgets the guard, or gives a caller a default; code that passes `"test"` itself; someone probing sign-in, reset and sign-up.
- **Entry points:** each sample's constructor; the factories settings name; module import; `conf.settings()`; the discovery app's boot; each media operation; the workflow's and the tests' processes.

**The focus.** Give a verdict on each:
1. **The guard.** Does it read the process alone, at each call, and refuse everything but the two exact names? Is any path left on which a sample is usable without it: made at import, by a function, by a class that inherits or skips a constructor, held from an earlier call, or named by a string?
2. **Every sample, and the list.** Find the samples yourself, in the packages, before you read the session's list, and compare. Then read `EXCEPTIONS` one by one: is each reason true? Above all the five helpers and the twelve classes said to be no stand-in. What could a later sample look like that the recogniser misses, and is that limit stated?
3. **No default to a sample.** With no media ports named, does every operation refuse before any read or write, and does each caller handle that refusal? Is a retryable 503 the right answer to a member? Is a discovery page without photos right, and not a silent failure? What happens where a settings module names the sample ports in staging?
4. **The identity fragment.** Can a caller end with an unset or sample mail backend or cache outside development and test? `GLOW_IDENTITY_CHAT_PROVIDER` still says `fixture`: say whether anything rests on that before A2.
5. **Nothing weakened.** Compare each earlier test with `main`'s. Does each suite still prove what it proved, its cases unchanged but for where its ports come from? Is the store shared between requests as before, with its lock right?
6. **The workflow.** Its whole diff: only `GLOW_ENV=test`, inside each command's own `env -i`, in the commands that need it. Does it change what any refusal step proves (the decoy's marker, `dbshell`, the second run)?
7. **D8's cases.** Is each true of the code, and could each fail for the reason it names? Is any sensitive to a slow runner (the 6-second and 11-second checks, 175 and 185 seconds)? Two facts to weigh: a password can be set up to 360 seconds after a reset is asked for; and a suspended member's right password is answered differently from a wrong one. Say whether either is a defect.
8. **The served runtime and the image.** `glow_domain` is copied into the image. Is anything the runtime imports or answers changed?
9. **The words,** in the READMEs, the docstrings and the record: is any false?

**Re-run, at least,** in a scratch copy of the code head, each package in a virtual environment installed from its own lock with `pip install --require-hashes`, under `env -i`:
- **The API:** `GLOW_ENV=test python manage.py check && GLOW_ENV=test python manage.py test tests`; `ruff check .`, `ruff format --check .` and `mypy`; `GLOW_ENV=test python manage.py makemigrations --check --dry-run`.
- **The ordering proof:** its offline tests with `GLOW_ENV=test`, and again without it, to see what refuses; `ruff` and `mypy`.
- **Reversals, on copies, restored afterwards:** the record's 1, 2, 4, 11, 13, 14, 16 and 21, and any other you doubt. Then samples of your own that try to escape the list.
- **The identity suite** on a throwaway PostgreSQL under P06.DB's D4, if Docker allows, with D8's reversals. It is informational; CI's run is the run of record. Docker Hub may answer 429; the same digest is on `mirror.gcr.io/library/postgres`.

**The correction classes** (D-07; the manager workflow, step 6). Report every finding with its severity. A correction pass takes every blocking finding, and any should-fix finding that is:
- **a defect in application behaviour,** such as a media operation that writes before it refuses, or a route that no longer loads;
- **a defect at a security boundary,** such as a sample that can be made or used outside development and test, a default that falls back to one, or a sign-in answer that tells a stranger something new;
- **a false claim that a decision or the merge would rest on.**

A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. The reach of a static scan is a recorded limit. Anything else is recorded and carried. For each finding, say whether it falls in one of these classes.

**How you work:**
- Nathan started you and will relay your report to the manager, App Manager 15. You are neither the manager nor an implementer.
- You may use any tools, subagents, scheduled wake-ups or other capabilities the review needs, including Claude Code's code-review and security-review capabilities. If a usage limit stops a sub-reviewer, say which focus item it left narrower.
- **Change nothing** in the repository, on GitHub or in Notion: no commits, pushes, comments, thread resolutions, re-runs or workflow dispatches. Read GitHub with the GitHub tools where your session has them, otherwise with `gh api` REST `GET` calls, and say which you used.
- **Scratch work goes in a copy outside the checkout.** Confirm afterwards that `git status` is clean.
- **Network:** PyPI, for hash-locked installs; Docker Hub, or `mirror.gcr.io` for the same digest, only for the PostgreSQL image the workflow pins (`postgres@sha256:d74eeac9a635390a49bc21bd49fccd973de707e2a53a76ac49b552b8712ec46f`); GitHub, read only. Name a page you cannot reach as unread.
- **Local database runs** only under D4's conditions (`docs/planning/p06-db-disposable-postgres-proof.md`): Docker, loopback only, generated passwords, the run's marker on each database, no `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or `PG*` name present, and removed afterwards. Migrations run only through the proof's own commands; never run `manage.py migrate` yourself.
- **Never:** dump the environment, or print a credential, password, marker, token or key; call a provider or HDE; connect to any other database, HDE or Railway; run `playwright install`, `eas`, a native build or a package install script.

## 1. Environment check (names only; never print values)

1. **None of `DATABASE_URL`, `HD_API_KEY` or `GEO_API_KEY` may be set:** `for n in DATABASE_URL HD_API_KEY GEO_API_KEY; do [ -n "${!n+x}" ] && echo "$n present"; done`. If any is present, stop and report.
2. **No `STREAM_*`, `PG*`, `R2_*`, `CLOUDFLARE_*`, `CF_*` or `RAILWAY_*` name may be set:** `compgen -e | grep -E '^(STREAM_|PG|R2_|CLOUDFLARE_|CF_|RAILWAY_)'`. If any is present, stop and report.
3. **AWS and GitHub token names may be present** (OD-76). Record which. Never read, print or use their values.
4. **The toolchain:** `python3.12` (3.12.14), Node 24.19.0 and npm 11.9.0 in `$HOME/.local/bin`; Docker if present. Record the versions.
5. **A clean process environment** for every repository command: `env -i PATH="$HOME/.local/bin:/usr/bin:/bin" HOME="$HOME" LANG=C.UTF-8`, plus only the command's own variables.

## 2. Start gate

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --all origin/main HEAD                 # one line: e727da9499581555f4886d0eadd3397f4531295c
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet a376f0642b1e74d2324ee82a2de9935f2b97e45e HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet a376f0642b1e74d2324ee82a2de9935f2b97e45e origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2026-12-22-sv5-composed-server-worker.md | grep -c -E '^#+ Exact-head review of A1'   # must print 0
```

If any check fails, stop and report: the prompt is stale if its commit is not on the live branch, a non-Markdown path changed there after the code head, or this review is already recorded.

**Classify the change** as root `AGENTS.md` requires, with the trusted base policy outside the candidate tree:

```bash
base=$(git rev-parse origin/main); head=$(git rev-parse HEAD)
policy_dir=$(mktemp -d)
git show "$base:scripts/change_scope.py" > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base "$base" --head "$head" --merge-base
```

Expected: `"full": true`. Anything else: stop and report.

**Then read, completely, at `HEAD`:**
- root `AGENTS.md` and `CLAUDE.md`; `services/api/README.md`; `proofs/postgres-ordering/README.md`;
- the brief's D1, D4, D8, "Owned paths", "Exclusions", "Acceptance checks" and "Review plan";
- DM-107's report, sections 1 and 4, and its AT3a to AT3d;
- the SV5 record, whole;
- every module in your scope, whole.

**The runs,** read from GitHub: 50958242542, and the pull request's run on `<PROMPT_SHA>` (event `pull_request`): every job's conclusion, and the gate's line. Then Codex's review of `<PROMPT_SHA>`, and any thread on the open pull request from `claude/practical-maxwell-nw906f`.

## 3. Report

Your final message is the report Nathan relays:
- the prompt revision and commit, and the environment check's, the start gate's and the classification's results;
- your verdict: **approve**, **approve with nits** or **changes requested**;
- every finding: severity (blocking, should fix, nit), file and line, evidence, and correction class if any;
- the threat model;
- the focus, item by item, with your verdict;
- the checks, reversals, probes and local runs, each with its exact result;
- the runs and Codex's reviews as you read them, and which GitHub route you used;
- what you did not read or run, or read more narrowly than asked, and why.
