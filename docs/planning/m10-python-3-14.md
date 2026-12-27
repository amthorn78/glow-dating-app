# M10 — The app moves to Python 3.14

- **Work ID:** M10 (PF01 1.26, §8, stage 1; OD-118).
- **Status: brief, revision 1, 26 December 2026, by App Manager 18.** It holds to sections 2 to 4 of [the Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-direction-python-3.14.md) (`002e948`), so it needs no first read. **Not started:** its prompt follows SV2-S's merge, and is written from `main` as it is then.
- **Owner:** Nathan Amthor, by OD-118: *"Move after SV2-S"*. **Manager:** App Manager 18. **Session:** one, started by Nathan in `Glow App - No Stream`: no Stream call, no provider, no credential.
- **Starting point:** `main` after SV2-S's merge. The places below were read at `d0045b2e`.

## Outcome

The app's server, its checks, its container image and its work environments run on Python 3.14 in place of 3.12. Nothing that a member, an operator or a client meets changes, and no package moves to another version.

**Why now:** 3.12 gets security fixes alone, until October 2028. Nothing is live yet, so the move is at its cheapest, and everything after it is built and tested on the version that Glow launches with.

## What the Dev Manager's trial showed

On a copy of the manager branch at `d0045b2e`, with 3.14.11: the five locks that something installs all install unchanged; one of 2,405 offline tests fails, for the way `ast.dump` prints; lint and types pass; the server starts, answers and stops; and the setup script builds 3.14.11. **Not tried:** the database suites, the container image and CI. This item's run is the proof of those.

## Decisions

### D1 — The version

The newest 3.14 of the day on which the session pins it. The same exact version everywhere: the base image, `actions/setup-python`, `.python-version` and the setup script, whose checksum is the one that python.org publishes. The image stays on Debian bookworm, pinned by its digest. **Not 3.15:** Django 5.2 supports 3.14 and nothing newer.

### D2 — No package moves

The seven locks are compiled anew with the READMEs' own commands, with uv 0.12.17 and 3.14 as the version. Expected: three stay as they are, two change in comments alone, and the server's and the proof's lose `typing-extensions`, which psycopg asks for only below 3.13. First the session compiles them for 3.12 and finds the committed files again, byte for byte, so that the method is shown before it is used.

**A package that has to change version stops the session** and comes to the Dev Manager.

### D3 — The formatter's change stands alone

With 3.14 as its target the formatter rewrites 28 files, 32 lines, each from `except (A, B):` to `except A, B:`. That is one commit, holding nothing else. The record shows that the parsed code of each file is the same before and after.

### D4 — `scripts/` stays readable by older Pythons

CI's first job runs `change_scope.py` with the runner's own `python3`, before any setup, and sessions run it with theirs. The new form of `except` is a syntax error there. So no Python file of `scripts/` changes but where it names the version, and each still parses as Python 3.11.

### D5 — The digests go on saying what they say

`test_every_writer_is_pinned_by_its_digest` takes the digest of what `ast.dump` prints, and that prints less since 3.13. It gets `show_empty=True` and keeps the digests that it has.

### D6 — The setup script, once

`scripts/bootstrap-toolchain.sh` gets the version, its checksum and the name `python3.14`, and takes its two open points along ([setup optimization](claude-setup-optimization.md)): the words "both package.json files", and uv 0.12.17, checked like the rest. So Nathan pastes it once.

### D7 — The words

- **Where a guide says how to work today,** it says 3.14: `CLAUDE.md`; the root README and those of the API and both proofs; `docs/operations/` (`local-development.md`, `build-and-deploy.md`, `ci-and-branch-policy.md`, `environment-inventory.md`, and `observability-and-workers.md`, one link); and the next-manager start procedure.
- **`CLAUDE.md`, the CI policy and the start procedure are governing or manager-owned.** The session changes the version in them and nothing else, and the Dev Manager reads the first two before the merge.
- **What says what was done then stays:** the checkpoints and records under `docs/testing/`, closed briefs, and history.

### D8 — The carried entries that fall due (PF02-R30)

- "Carried to the next change to the Foundation workflow (DM-97)": the open ones, with the durations of the Chromium install's first attempt since the last reading; and the comment of `foundation.yml` at lines 124 to 126.
- `test_dependency_pins.py`, lines 7 and 8 and line 17, which name the version or the set.

The prompt lists each by its words, after a new search at its own commit.

## What stays out

- **allauth's upgrade,** a reviewed change of its own.
- **`glow_api/runtime.py`'s entry,** "Carried to the next change to the served runtime". It changes what the runtime accepts, and has a date of its own, before stage 2.
- **HDE,** which moves by its own process. The two programs talk over HTTP and need not run the same version (OD-80, OD-104).
- Any new use of what 3.13 or 3.14 brings.

## Owned paths

- `services/api/`: `.python-version`, `pyproject.toml`, the locks, `dependency-inventory.json`, `README.md`; the formatter's files; `tests/`;
- `proofs/postgres-ordering/` and `proofs/stream-chat/`: `pyproject.toml`, the locks, `README.md`, the formatter's files, `tests/`;
- `Dockerfile`; `.github/workflows/foundation.yml`, its 20 version lines and D8's comments; `scripts/bootstrap-toolchain.sh`, and a script only where it names the version;
- D7's guides; the item's evidence record.

## Earlier tests that move

| Test | Why |
|---|---|
| `test_every_writer_is_pinned_by_its_digest` (`test_interactions_offline.py`) | D5 |
| Four of `test_dependency_pins.py`, and one of the proof's `test_django_pin.py` | The server's 13 packages are 12 |
| One of `test_server_sealed_runtime.py` | It pins the `Dockerfile`'s digest |

From the Dev Manager's trial. The prompt has the whole list, by PF02-R25's sweep at its commit, with the tests that name the version.

## Acceptance checks

1. The run: fourteen of fourteen jobs, each Python job on the pinned 3.14, by its own log.
2. Every suite counts what it counted on `main` before, offline and on the database, with nothing newly skipped.
3. The locks: the same packages at the same versions and hashes, but for `typing-extensions` in two. Shown by a comparison, not by eye.
4. The formatter's commit: the parsed code is the same in every file.
5. The image builds from the pinned digest, runs as before in the smoke test, and says its version.
6. The setup script builds the toolchain from nothing, finds it whole on a second run, refuses a wrong checksum, and links `python3.14` and uv.
7. No pin of 3.12 is left outside history, records and closed briefs. A search shows it.
8. No assertion is weakened, and no behaviour of the server changes.

## Review plan

The manager's verification; one exact-head review; the Dev Manager's read before the merge (D-07). The review's points: where each download and digest comes from; the lock comparison and the parsed code, done again by the reviewer; and **what 3.13 and 3.14 changed that a passing test may not show**, read against the code: warnings that are new, what is removed, how threads and processes start and stop in the worker, and the stricter certificate checks since 3.13, which the calls to outside services meet only at integration.

**The reviewer is told,** until M11 closes (DM-134, BU3): if `storm.every_writer_at_once_and_no_deadlock` fails outside CI by a wait that met its time limit, say so in one line, with the count, and make no finding of it. Any other failure of that case is a finding.

**Back to the Dev Manager first,** if a package has to move or a database suite fails on 3.14.

## Classification expectation

Full scope: the workflow, the image, the locks and code.

## After the merge

- **Nathan pastes the new setup script** into `Glow app` and `Glow App - No Stream`, before AC2-A's session starts. If he uses his Codex environment for the app, it needs 3.14 too. The manager gives him the text and the steps in one message.
- A session that began earlier has 3.12 and runs the script by hand.
- The manager's prompts name `python3.14` from then on.

It can run while AC2's brief gets its revision 3, which is Markdown alone (D-06).

## Sessions

- **Revision 1** (26 December 2026, App Manager 18): from the Dev Manager's note, sections 2 to 4.
