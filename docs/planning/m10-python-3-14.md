# M10 — The app moves to Python 3.14

- **Work ID:** M10 (PF01 1.26, §8, stage 1; OD-118).
- **Status: closed, 27 December 2026.** The brief: revision 2, 27 December 2026, by App Manager 18. It holds to sections 2 to 4 of [the Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-direction-python-3.14.md) (`002e948`), so it needs no first read; the Dev Manager read revision 1 as well (DM-134, BU7). Revision 2 corrects one count and names the places that a new search found. Its [prompt](https://github.com/amthorn78/glow-dating-app/blob/112ca7b96ed9476b74be46b8e89e02b40383b3e1/docs/ephemeral/2026-12-27-m10-prompt.md) is written from `main` after SV2-S's merge. **Built and verified on 27 December 2026** ([its record](../testing/evidence/2026-12-27-m10-python-3-14.md)), on 3.14.11; its exact-head review comes next.
- **Owner:** Nathan Amthor, by OD-118: *"Move after SV2-S"*. **Manager:** App Manager 18. **Session:** one, started by Nathan in `Glow App - No Stream`: no Stream call, no provider, no credential.
- **Starting point:** `main` after SV2-S's merge. The places below were read at `d0045b2e`, and again after SV2-S's correction C2.

## Outcome

The app's server, its checks, its container image and its work environments run on Python 3.14 in place of 3.12. Nothing that a member, an operator or a client meets changes, and no package moves to another version.

**Why now:** 3.12 gets security fixes alone, until October 2028. Nothing is live yet, so the move is at its cheapest, and everything after it is built and tested on the version that Glow launches with.

## What the Dev Manager's trial showed

On a copy of the manager branch at `d0045b2e`, with 3.14.11: the five locks that something installs all install unchanged; one of 2,405 offline tests fails, for the way `ast.dump` prints; lint and types pass; the server starts, answers and stops; and the setup script builds 3.14.11. **Not tried:** the database suites, the container image and CI. This item's run is the proof of those.

## Decisions

### D1 — The version

The newest 3.14 of the day on which the session pins it. The same exact version everywhere: the base image, `actions/setup-python`, `.python-version` and the setup script, whose checksum is the one that python.org publishes. The image stays on Debian bookworm, pinned by its digest. **Not 3.15:** Django 5.2 supports 3.14 and nothing newer.

### D2 — No package moves

The seven locks are compiled anew with the READMEs' own commands, with uv 0.12.17 and 3.14 as the version. Expected: three stay as they are, two change in comments alone, and the server's and the proof's lose `typing-extensions`, which psycopg asks for only below 3.13. The manager compiled them too, on 27 December 2026, with that result. The proof's runtime lock needs the constraint that its README names in the text and not in the command. First the session compiles them for 3.12 and finds the committed files again, byte for byte, so that the method is shown before it is used.

**A package that has to change version stops the session** and comes to the Dev Manager.

### D3 — The formatter's change stands alone

With 3.14 as its target the formatter rewrites 28 files, 37 lines, each from `except (A, B):` to `except A, B:` (counted again on 27 December; the note and revision 1 say 32 lines). That is one commit, holding nothing else. The record shows that the parsed code of each file is the same before and after.

### D4 — `scripts/` stays readable by older Pythons

CI's first job runs `change_scope.py` with the runner's own `python3`, before any setup, and sessions run it with theirs. The new form of `except` is a syntax error there. So no Python file of `scripts/` changes but where it names the version, which is one line: `container_smoke.py`, line 60, as `(3, 12, 14)`. Each still parses as Python 3.11.

### D5 — The digests go on saying what they say

`test_every_writer_is_pinned_by_its_digest` takes the digest of what `ast.dump` prints, and that prints less since 3.13. It gets `show_empty=True` and keeps the digests that it has.

### D6 — The setup script, once

`scripts/bootstrap-toolchain.sh` gets the version, its checksum and the name `python3.14`, and takes its two open points along ([setup optimization](claude-setup-optimization.md)): the words "both package.json files", and uv 0.12.17, checked like the rest. So Nathan pastes it once.

### D7 — The words

- **Where a guide says how to work today,** it says 3.14: `CLAUDE.md`; the root README and those of the API and both proofs; `docs/operations/` (`local-development.md`, `build-and-deploy.md`, `ci-and-branch-policy.md`, `environment-inventory.md`, and `observability-and-workers.md`, one link); and the next-manager start procedure.
- **`CLAUDE.md`, the CI policy, the manager workflow (step 1 names the command) and the start procedure are governing or manager-owned.** The session changes the version in them and nothing else, and the Dev Manager reads the first three before the merge.
- **What says what was done then stays:** the checkpoints and records under `docs/testing/`, closed briefs, and history.

### D8 — The carried entries that fall due (PF02-R30)

- **"Carried to the next change to the Foundation workflow (DM-97)", the open ones:**
  1. **the Chromium install's first attempt:** its duration, from the runs' step times, in every run since `main`'s 51824202368, which AC1-B read last. One is known to have been stopped by its ten minutes, in PR74's run 51918460897, and its retry passed. That is what DM-115's BB3 built the retry for, so the limits stay. They come back to the manager only if a retry failed too, or if a job came within two minutes of its 30;
  2. **`foundation.yml`, the job `app-journey`:** the comment above the migrations' step says "Otherwise only counts are said", and a failed run also shows places since AC1-B C3; and the comments beside the line "Where a failed case failed": it can also name a helper, or a Node case that passed and raised an error after its end;
  3. **`test_journey_offline.py`:** the name of `test_after_a_scan_that_is_not_clean_or_cannot_run_only_fixed_words_and_counts_are_shown` leaves out the places;
  4. **`glow_server/settings.py`,** the docstring on what `SECRET_KEY` keys: it leaves out the order of recommendations (`glow_discovery/keys.py`);
  5. **`glow_discovery/keys.py`,** the clause "so no page is a key to another": two sets that give the same fits do show, between them, where the fits end, and that costs two changes. The clause says that cost.
- **`test_dependency_pins.py`:** lines 7 and 8 say that the signer uses PyJWT directly. SV4 A1 retired the signer, and no module of the app imports it: allauth does. Line 17 names the version.
- **Not due:** the comment on the leftover `apt-get` in `foundation.yml`, which AC1-B corrected (`36f032e`); and an entry for the next change to one of the formatter's files, since that commit holds nothing else.

The prompt lists each by its words, after a new search at its own commit.

## What stays out

- **allauth's upgrade,** a reviewed change of its own.
- **`glow_api/runtime.py`'s entry,** "Carried to the next change to the served runtime". It changes what the runtime accepts, and has a date of its own, before stage 2.
- **HDE,** which moves by its own process. The two programs talk over HTTP and need not run the same version (OD-80, OD-104).
- Any new use of what 3.13 or 3.14 brings.

## Owned paths

- `services/api/`: `.python-version`, `pyproject.toml`, the locks, `dependency-inventory.json`, `README.md`; the formatter's files; D8's two docstrings; `tests/`;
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
- **Revision 2** (27 December 2026, App Manager 18): 37 lines and not 32; `container_smoke.py`; the manager workflow; and each carried entry by its words, two of them docstrings of the server. No decision changes.
- **The implementation session** (27 December 2026, from the prompt at `1c40e86`; `claude/keen-curie-fkdvzk`): code head `c808ca0`, in three commits, runs 52045502430 and 52046688590, fourteen of fourteen jobs each. The manager verified it and merged it into its branch.
- **The exact-head review** (27 December 2026, [its prompt](https://github.com/amthorn78/glow-dating-app/blob/112ca7b96ed9476b74be46b8e89e02b40383b3e1/docs/ephemeral/2026-12-27-m10-review-prompt.md)): approve with nits, seven of them, none a correction ([the record](../testing/evidence/2026-12-27-m10-python-3-14.md), "Exact-head review of M10"). One is a gap of D1: it looked at Django's support for 3.14 and not at Gunicorn's, which declares 3.13 at most.
- **The Dev Manager's pre-merge read** ([DM-135](../continuity/dev-manager/reviews/2026-12-27-dm-135-m10-pre-merge-and-ac2-brief.md), `6dea35b`, a read of `9278a3e`): it merges with no change to the code (BV1 to BV4, BV11).
- **M10 is closed** (27 December 2026): PR78 merged at `112ca7b`; `main`'s run 52064451949 passed. The receipt is in the record, "The merge of PR78: M10 is closed".
