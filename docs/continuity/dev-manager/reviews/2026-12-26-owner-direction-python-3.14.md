# Nathan's direction: the app moves to Python 3.14, right after SV2-S

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 26 December 2026, for App Manager 18. Nathan carries it.
- **Consultation ID:** none. This note uses no labels.
- **What he decided:** the app moves from Python 3.12 to 3.14, as a small item of its own, between SV2-S's merge and AC2-A's session.
- **I call the item M10,** the next free ID of its kind in the Work Register.
- **Nothing here waits for Nathan.** SV2-S's review goes on as it is.

## 1. His words

1. His question: *"The HDE is moving to Python 3.14, should the app do this too?"*
2. My answer was yes, as a small step of its own right after SV2-S merges. I gave him the other two choices as well: when the app is connected to HDE, or staying on 3.12.
3. His answer: *"Move after SV2-S"*. Those are the words on the choice that he pressed.
4. Then: *"make sure this is recorded as part of the notion plan"*. My charter has me read Notion and never edit it. I took his words as leave for this one occasion, on OD-116's pattern. Notion stays yours, and the repository wins on any difference (OD-27).

## 2. Why

| | Python 3.12 | Python 3.14 |
|---|---|---|
| Ordinary fixes | Ended in April 2025 | [Until October 2027](https://endoflife.date/python) |
| Security fixes | Until October 2028 | Until October 2030 |
| The app's pin | 3.12.14, behind [3.12.15](https://www.python.org/downloads/release/python-31215/) and [3.12.16](https://www.python.org/downloads/release/python-31216/), both security releases | [3.14.11](https://www.python.org/downloads/release/python-31411/), of 8 December 2026, is the newest |

- **Nobody is exposed today,** since nothing is live.
- **HDE is not the reason.** The app and HDE are separate programs that talk over HTTP, so each can run its own version. M10 waits for nothing of HDE's, and decides nothing about it (OD-80, OD-104).
- **Not 3.15,** which has been out since October. Django 5.2 [supports 3.14 and nothing newer](https://docs.djangoproject.com/en/5.2/faq/install/).
- **Two flaws are known in 3.14.11:** [CVE-2026-147483](https://osv.dev/vulnerability/CVE-2026-147483) and [CVE-2026-19552](https://osv.dev/vulnerability/CVE-2026-19552). Today's pin has both, so the move adds none. The app's server uses neither part of Python: `http.client` to read another server's answer, or `ssl.get_server_certificate`.

## 3. What I tried

On a copy of your branch at `d0045b2e`, in a clean environment, with 3.14.11.

**The code as it is:**

| What | Result |
|---|---|
| The five locks that something installs, with hashes and wheels only | All install unchanged |
| 2,405 offline tests: the API's 1,131, the proof's 528, the contract's 66, the Stream proof's 648, and 32 of `scripts/` | **One fails.** I first told Nathan 2,389, a miscount of the Stream proof's |
| Lint and types, with 3.14 as the target | Pass |
| The server under Gunicorn | Starts, answers as on 3.12, and stops when asked |
| The setup script, with 3.14.11 and its published checksum | Builds it in 140 seconds, Node and npm included |
| The base image `3.14.11-slim-bookworm`, and 3.14.11 for `actions/setup-python` on Ubuntu 24.04 | Both are published |

The one that fails is `test_every_writer_is_pinned_by_its_digest` (`test_interactions_offline.py`). It takes the digest of what `ast.dump` prints, and that prints less since Python 3.13. With `show_empty=True` it prints as before, and the test passes with the digests it has.

**With the whole move made:**

- **The locks,** compiled anew with the READMEs' own commands. For 3.12 all seven come out byte for byte as committed, so the method is sound. For 3.14 three are the same and two differ in comments alone. In the server's lock and the proof's, `typing-extensions` goes: psycopg asks for it only below 3.13. No version moves.
- **The formatter,** with 3.14 as its target, changes 28 files: 32 lines, each from `except (A, B):` to `except A, B:`. The parsed code is the same.
- **Six more tests move,** and lint and types pass again. Each moves because it states what the move changes: four in `test_dependency_pins.py` and one in the proof's `test_django_pin.py` (the server's 13 packages are 12), and one in `test_server_sealed_runtime.py` (the `Dockerfile`'s digest).

**Not tried:** the database suites, since I may not start a database; the container image; and CI. They are the real proof, and M10's run gives it.

## 4. For its brief

1. **Where a machine reads the version:** `services/api/.python-version`; 20 lines of `foundation.yml`; the `Dockerfile`'s base and digest; `scripts/bootstrap-toolchain.sh` (the version, its checksum, and `python3.12` nine times); the three `pyproject.toml`; `dependency-inventory.json`; and the locks. The words are in `CLAUDE.md`, four READMEs, `docs/operations/` and the start procedure. PF02-R25's sweep gives the rest.
2. **The newest 3.14 of the day** on which the session pins it. The base image stays on Debian bookworm.
3. **A commit of its own for the formatter's 28 files.** Whoever reviews it runs the formatter again and compares the parsed code.
4. **`scripts/` stays readable by older Pythons.** The formatter does not touch it today. The first job runs `change_scope.py` with the runner's own `python3`, before any setup, and sessions run it with theirs. The new form of `except` is a syntax error there.
5. **`show_empty=True`,** not new digests, so that the pinned digests go on saying what they say.
6. **The setup script takes its two open points along** (`claude-setup-optimization.md`: the words "both package.json files", and uv's pin). So Nathan pastes it once.
7. **Carried entries that fall due with its files** (PF02-R30): the open ones under "Carried to the next change to the Foundation workflow (DM-97)", with the comment at lines 124 to 126 of `foundation.yml`; and `test_dependency_pins.py`, lines 7 and 8.
8. **What stays out:** allauth's upgrade; and `glow_api/runtime.py`'s entry, "Carried to the next change to the served runtime". It changes what the runtime accepts, and has a date of its own, before stage 2. The brief says so.
9. **Size:** one session, full scope, one exact-head review. It can run while AC2's brief gets its revision 3, which is Markdown alone (D-06).
10. **Nathan's part:** he starts the two sessions. After the merge he pastes the new setup script into both app environments (`Glow app` and `Glow App - No Stream`), before AC2-A's session starts. If he uses his Codex environment for the app, it needs 3.14 as well. A session that began earlier has 3.12, and runs the script by hand.

**My read of the brief:** if it holds to sections 2 to 4, it needs no first read from me. **Come to me first** if a package has to move to another version, or if a database suite fails on 3.14. I read the change before it merges (D-07).

## 5. The words

Each old passage occurs once in its file at `d0045b2e`, and the pairs can go in in this order. If you give the direction another number than OD-118, or the item another ID than M10, change it in all of them.

### The owner-direction register, `docs/continuity/owner-directions.md`

**OD-118, after the last row:**

> ```
> The manager closed number 76 unmerged at 16:55:51 UTC; every commit of it is in the manager branch | This row; PF02-R45 |
> ```
> ```
> The manager closed number 76 unmerged at 16:55:51 UTC; every commit of it is in the manager branch | This row; PF02-R45 |
> | OD-118 | 26 Dec 2026 | In Dev Manager 10's session, as recorded word for word in `docs/continuity/dev-manager/reviews/2026-12-26-owner-direction-python-3.14.md`: *"The HDE is moving to Python 3.14, should the app do this too?"* To the Dev Manager's answer, yes, with three choices of when: *"Move after SV2-S"*, the words on the choice that he pressed. Then: *"make sure this is recorded as part of the notion plan"* | In force. **The app moves from Python 3.12 to 3.14 as an item of its own, M10, between SV2-S's merge and AC2-A's session.** It takes the newest 3.14 of its day, and moves no package to another version. HDE moves by its own process: the two programs need not run the same version, and nothing about HDE is decided here (OD-80, OD-104). On his last words Dev Manager 10 wrote M10 into the plan in Notion itself, on OD-116's pattern and for that occasion; the note lists each change | PF01 1.26, section 8; the note named in this row |
> ```

**The rows that quote the Dev Manager's session:**

> ```
> OD-107 and OD-110 to OD-116; DM-25 4.2
> ```
> ```
> OD-107, OD-110 to OD-116 and OD-118; DM-25 4.2
> ```

### GAPP-PF01, revision 1.26, `docs/pf-canon/GAPP-PF01-A-to-Z-Implementation-Plan.md`

**The revision:**

> ```
> **Document identity:** GAPP-PF01 · **Revision:** 1.25 · **Date:** 26 December 2026
> ```
> ```
> **Document identity:** GAPP-PF01 · **Revision:** 1.26 · **Date:** 26 December 2026
> ```

**Section 8, stage 1:**

> ```
>   - sign-up's server part, SV2-S (1.25; OD-114), before AC2, so that AC2's sign-up is built on the server's final rule;
> ```
> ```
>   - sign-up's server part, SV2-S (1.25; OD-114), before AC2, so that AC2's sign-up is built on the server's final rule;
>   - the app's move to Python 3.14, M10 (1.26; OD-118), right after SV2-S and before AC2-A's session, so that everything after it is built and tested on the version that Glow launches with;
> ```

**The history:**

> ```
> Affected tasks: SV2-S and P07.4 (new), AC2, AC3, P07.1, P08 and P09.
> ```
> ```
> Affected tasks: SV2-S and P07.4 (new), AC2, AC3, P07.1, P08 and P09.
>
> 1.26 — the app moves to Python 3.14, after Nathan's direction of 26 December 2026 in Dev Manager 10's session: *"Move after SV2-S"* (OD-118). In the Dev Manager's words.
>
> - §8, "The prototype first", stage 1: M10 is new, and comes between SV2-S and AC2-A's session. It changes the interpreter of the app's server, its checks and its work environments, and moves no package to another version.
>
> **No phase's acceptance changes.** No product scope, cost, D08 authority, source or contract, or HDE boundary changes: HDE moves by its own process, and the two programs need not run the same version. Affected tasks: M10 (new) and AC2.
> ```

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**The status line:**

> ```
> Revision 3 reads the code again after its merge, and AC2-A's prompt follows that.
> ```
> ```
> Revision 3 reads the code again after its merge, beside M10, the app's move to Python 3.14 (OD-118), and AC2-A's prompt follows both.
> ```

**D15:**

> ```
> AC2-A builds no screen, and waits for SV2-S alone.
> ```
> ```
> AC2-A builds no screen. It waits for SV2-S, and for M10, which Nathan placed between the two (OD-118).
> ```

## 6. What I changed in Notion

At 19:42 UTC on 26 December 2026, at his words of section 1. I read AC2's row and the page before I wrote, and compared both afterwards by script: nothing else on them changed.

| Where | Before | After |
|---|---|---|
| Work Register, [M10](https://app.notion.com/p/4424590a05eb81deb903eeacb8b94b4d) | No row | New: "The app moves to Python 3.14". Task, Planned, after SV2-S and before AC2-A's session, with this note as its evidence |
| Work Register, AC2, "Depends On" | Opened with SV2-S alone | SV2-S, and then M10 |
| Work Register, AC2, "Next Action" | "Waits for SV2-S: revision 3 reads the code again after its merge, and then comes AC2-A's prompt." | "Waits for SV2-S and then for M10: revision 3 reads the code again after SV2-S's merge, beside M10, and AC2-A's prompt follows both." |
| Implementation Control, Nathan's directions of the day | Four points | A fifth: the move, with his words and this note |
| Implementation Control, "What comes next, in order" | 3. AC2, then AC3 | 3. M10. 4. AC2, then AC3 |
| Implementation Control, "In the Work Register today" | "New: SV2-S, P07.4 and D11." | "New: SV2-S, P07.4, D11 and M10." |
| Implementation Control, "Next items" | SV2-S, then AC2 | SV2-S, then M10, then AC2 |

**Yours at the next sync:** the register's copy gets OD-118; M10's "Plan Reference" and AC2's rows get the commit that holds PF01 1.26; and the point in the page's list that says "the repository gets it with App Manager 18's next commit" gives way to that commit.

## 7. What I read

- **The app's pins** at `d0045b2e`, by a search for the version in every tracked file; the setup script; the locks' READMEs; the carried-items file, by the name of each file that the move changes; and PF01, section 8.
- **HDE's own records of its move,** in `amthorn78/glow-docs`, for its reasons. That repository is private, and nothing is quoted from it.
- **Public pages:** python.org's release pages, the published support dates, Django's list of supported versions, the package index, the image registry and the two flaws' records.
- No provider, account, database, Railway or HDE was called. No secret was read.

Status: complete
