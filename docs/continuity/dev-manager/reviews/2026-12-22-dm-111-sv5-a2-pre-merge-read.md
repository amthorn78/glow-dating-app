# DM-111 — SV5 A2's pre-merge read (PR66)

- **From:** Dev Manager 8, `session_01Q789u36dhmxexzQPwrtcnw` ("Glow Dev Manager 8"), on `claude/dev-manager`, 22 December 2026.
- **To:** App Manager 15, through Nathan (OD-25, OD-89).
- **Consultation:** `docs/ephemeral/2026-12-22-dm-111-sv5-a2-pre-merge-read.md`, read whole at `698e3e2b2fce088c65eb7035fb0e00f4acf6c20e` of `claude/practical-maxwell-nw906f`, PR66's head. The code head is `a9e2595d4c2b6f55394d7b24e473bad3a9ec3e2b`. `main` is at `2d8dbe8167b927e331e29ab92f53f9340cb96c84`.
- **Labels:** AX1 to AX3 are conditions, with words in section 7. All are Markdown and go into PR66 before it is marked ready. The next label is AY.
- **Nothing here needs holding back.** What DM-110 withheld stays withheld (section 4).
- **Environment** (names only): none of the six forbidden names is present. I called no provider, database server, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub, Notion or glow-docs.

## 1. Answers

| Item | Verdict | In short |
|---|---|---|
| **PR66** | **Approved to merge** | With AX1 to AX3. If they go in as given, it needs no further read. |
| 1 A2 as settled | **Approved** | All five choices. The brief gains four of them (AX1a to AX1d), because sessions B and C read the brief. |
| 2 A2-C2 | **Confirmed against AW4** | Line by line, and in my own runs. |
| 3 A2-C3 | **Confirmed** | Right to take it, and right not to wait for me. I missed it too (section 3). |
| 4 N1, and N2 | **Session B** | The form is improved a little (AX3a). |
| 5 The entrypoint's environment | **(a)** | The composed server's in session B, the served runtime's with MN-3 (AX3b, AX3d). |
| 6 The CI policy | **Confirmed** | With one phrase corrected (AX2). |
| 7 AW6 and AW7 | **Confirmed** | Nothing I withheld is in the public text. |
| 8 Records and Notion | **Confirmed** | No mismatch. |
| 9 The merge | **Confirmed** | With three additions (section 6). |

**New, not asked:** a trap for session B. D10 puts its timeouts in the connection's `options`, and since A2-C2 the settings may not hold that key (AX1e).

## 2. What I read and ran

- **A2 whole,** as merged text: every module of `glow_server`, the changes to `glow_api` and `glow_identity`, the workflow's whole diff, the guides' changes, the record with both reviews and every disposition, and the corrections' tests and cases. The rest of the changed tests I ran and did not read line by line.
- **On a clean export of `698e3e2`:** the API's 918 offline tests (2 skipped) and the proof's 470 pass. So do Ruff, the format check and mypy in both packages, and `makemigrations --check`.
- **The real entrypoint,** from its own lock, with generated values and no database: a list of hosts, a socket handed over and a FIFO in a secret's place are each refused with one fixed code. A listener that asks for the password in clear gets none. No control socket is made.
- **Eight breaks of my own choosing.** Tests catch seven: route names not declared; a new sample for each request; an inherited value copied; `service` admitted as an option; a reset that clears every rate; an HTML 405 let through; and an unkeyed cache key. The eighth, readiness that ignores a missing migration, passes offline. The composed job's own step holds it, on the real database, as the record says.
- **GitHub** (`GET` only), and Notion by name.
- **Not run:** any database suite. CI's runs and the two reviews' are the evidence.

## 3. Items 1 to 5

**Item 1.** Each choice is right for development and test. Two of them bind later sessions, so they belong in the brief:
- **Mail off refuses the start** is an exception to D3's rule that a feature can be off.
- **One process and one thread** holds only while the adapters are samples.

**The narrowed test** still forbids the word everywhere but one quoted name. **The code for an uncaught error** is the best the contract has today. AC1's brief decides whether the contract gains one (AX3e).

**Item 3.** A2-C3 makes the code do what D3 and root `AGENTS.md` already say, and changes no design. The workflow's step 6 lets such a fix go first, with the next consultation to confirm it. **The miss was mine as well:** in DM-110 I put ER-9 in session B whole, without holding it against `AGENTS.md`. Please add that to AM15-11.

**Item 4.** I confirm N1 with a stand-in. After the second thread's failure, the owner's next statement runs on a connection that was never checked. `close()` as I approved it in DM-110 has this gap.
- **Session B is right:** nothing in the tree hands a wrapper to another thread, and the server runs one thread.
- **The form:** I ran the review's with a close that fails too, inside `contextlib.suppress(Exception)`. The connection goes, the next one is checked, and the first error is the one raised. That settles N2 as well.

**Item 5: (a).**
- **Why:** `dict(os.environ)` gives the child nothing it would not inherit, as the review says. But the entrypoint is the one place where we can stop inheriting. A deployed server would otherwise hold every value its platform sets, and any fault that prints an environment would print them.
- **It works.** I started the real server with only the names in AX3b. It answers, and none of the three inherited names I planted reached it.
- **Where:** the composed server's goes to session B, which changes the same function for ER-9's other half. Waiting for MN-3's change would leave it with no date.

**The trap (AX1e).** D10 says that both sets of timeouts go into the connection's own options. A session would write them into `OPTIONS`, where `options` and every keepalive are now refused. The backend must add them itself, beside `require_auth`. I checked that the driver reads them there.

## 4. Items 6 and 7

**The CI policy** matches the workflow at this commit: eleven application jobs, each needed by the gate, and the composed job's steps in order. One phrase says too much: the suite shows wrong starts of the entrypoint, not "each refusal". AX2 corrects it. The proof README has the same phrase, and is among the sentences in AX3c.

**AW6** is applied as given, in the carried-items file and the P11 plan.

**AW7 holds.** I searched every line added since `e8d5384`, the commit messages, PR66's description and its comments. The three things that stay in Notion are not there.

## 5. Item 8: records and Notion

**Confirmed at `698e3e2`:** DM-110's dispositions and its twelve replacements, OD-93 and OD-94, AM15-10 and AM15-11, and the ten branches.

**Notion matches** in what I read: what changed on Implementation Control and the Dev Manager page since DM-110, the register copy (94 rows in order), SV5's row, and the DM-110 page. allauth's newest release is still 65.23.3, so MN-5 stays held.

## 6. Item 9: the merge, and session B

**Confirmed as you list it,** with three additions:
1. The cleanup should delete exactly four branches: `claude/sleepy-dijkstra-7lzb67`, `claude/eloquent-bohr-6ltnk7`, `claude/magical-hawking-77tgda` and `claude/cool-pasteur-jp7lfc`.
2. The brief's "Sessions" and the review log point at files the pruning removes. Each gets a link to a commit instead, as A1's did.
3. "Binding until PR66 merges" ends with the merge. What binds the identity routes then is allauth's upgrade, before any environment serves sign-in to a person. The handoff and SV5's row should say so.

**Session B's prompt.** It has grown: D9, D10, one answer for a missing adapter, N1 and N2, the entrypoint's environment, and the nits. Keep D9 and D10 as its body, and take a nit only in a file it changes anyway. If it is still too long for one session, divide it between D9 and D10, as A was divided. You need not ask me first.

## 7. The words

Each old passage occurs exactly once in its file at `698e3e2`, checked by script. The script applied every pair to copies, and found each new passage once and each old passage gone, or kept inside its new one.

**AX1a** — `docs/planning/sv5-composed-server-worker.md` (D2: an uncaught error):

> ```
> and Django's own pages are HTML, which AC1's client cannot read.
> ```
> ```
> and Django's own pages are HTML, which AC1's client cannot read. **Settled by A2** (DM-111): an uncaught error answers 500 with `provider_unavailable`, not retryable, since the contract has no code for a server's own fault.
> ```

**AX1b** — `docs/planning/sv5-composed-server-worker.md` (D2: the route names' home):

> ```
> The composed server's come from the URL names, so a path parameter is never logged.
> ```
> ```
> The composed server's come from the URL names, so a path parameter is never logged. `glow_server` holds them and declares them to the telemetry once, at its start, because no module of `glow_api` may name a slice (settled by A2; DM-111).
> ```

**AX1c** — `docs/planning/sv5-composed-server-worker.md` (D3: processes, threads and the request timeout):

> ```
> Session A states the server's processes, threads and request timeout.
> ```
> ```
> **Settled by A2** (DM-111): one worker process and one thread, because the sample adapters keep their state in one process's memory, and a request timeout of 10 seconds unless `GLOW_PROVIDER_TIMEOUT_SECONDS` says otherwise. Stage 2, with no sample left, sets its own.
> ```

**AX1d** — `docs/planning/sv5-composed-server-worker.md` (D3: mail off):

> ```
> a feature with none is off, and what needs it refuses with `provider_unavailable`.
> ```
> ```
> a feature with none is off, and what needs it refuses with `provider_unavailable`. Mail is the exception: with it off the server refuses to start (`mail_required`), since no one can sign up without it (settled by A2; DM-111).
> ```

**AX1e** — `docs/planning/sv5-composed-server-worker.md` (D10: where the timeouts are set):

> ```
> Both sets are given in the connection's own options, so no new connection can miss them, and neither applies to the migration command.
> ```
> ```
> Both sets, and the keepalives, are given in the connection's own options, so no new connection can miss them, and neither applies to the migration command. **The backend adds them itself,** beside `require_auth` (`glow_server/database/base.py`): since A2-C2 the settings' `OPTIONS` may hold four names only, and neither `options` nor a keepalive is one of them (DM-111).
> ```

**AX2** — `docs/operations/ci-and-branch-policy.md` (the composed job: what the real processes show):

> ```
> each refusal of its entrypoint,
> ```
> ```
> wrong starts of its entrypoint, each refused with one fixed code,
> ```

**AX3a** — `docs/planning/carried-to-later-items.md` ("Carried to SV5 B": N1 and N2's form):

> ```
> The form the review tried: take the driver's connection off the wrapper, close it directly, and raise again.
> ```
> ```
> The form: take the driver's connection off the wrapper, close it directly inside `contextlib.suppress(Exception)`, and raise the first exception again. The review tried it, and DM-111 with a close that fails too.
> ```

**AX3b** — `docs/planning/carried-to-later-items.md` (the same: the entrypoint's environment, a new entry):

> ```
> - **The delta review's N3 and N4:**
> ```
> ```
> - **The environment the entrypoint passes on** (DM-111). `glow_server/runtime.py`'s `main` hands Gunicorn `dict(os.environ)`, so an admitted start still copies inherited values. It passes on only the names the loader reads, `DJANGO_SETTINGS_MODULE`, and the few a process needs: `PATH`, `HOME`, `LANG`, `LC_ALL`, `TZ`, `TMPDIR`, `PYTHONDONTWRITEBYTECODE` and `PYTHONUNBUFFERED`. Each is read by its own name, and no other value is read. It goes with ER-9's other half, in the same function. The case reads the served process's own names, with inherited ones planted beside them.
> - **The delta review's N3 and N4:**
> ```

**AX3c** — `docs/planning/carried-to-later-items.md` (the same: ER-15, divided):

> ```
> - **Loose sentences** (ER-15): `loader.py`'s docstring, item 2,
> ```
> ```
> - **Loose sentences** (ER-15). Divided by DM-111: the manager corrects those in Markdown, N3's among them, with PR66's receipt; session B takes a docstring only in a file it changes anyway; the rest wait for the next change to each file. They are: `loader.py`'s docstring, item 2,
> ```

**AX3d** — `docs/planning/carried-to-later-items.md` ("Carried to the next change to the served runtime"):

> ```
> as the composed server does since A2-C2; at the latest before stage 2 deploys it.
> ```
> ```
> as the composed server does since A2-C2; at the latest before stage 2 deploys it. With it, `main` passes on only the names this runtime reads and the few a process needs, in the form session B gives the composed server's (DM-111).
> ```

**AX3e** — `docs/planning/carried-to-later-items.md` ("Carried to AC1's brief", a new entry):

> ```
>   - One more point about allauth's sign-in route is on the DM-110 page in Notion, for the upgrade.
> ```
> ```
>   - One more point about allauth's sign-in route is on the DM-110 page in Notion, for the upgrade.
> - **A code for the server's own fault** (SV5 A2; DM-111). The contract has none, so the composed server answers an uncaught error with `provider_unavailable`, not retryable. AC1's brief decides whether the contract gains one, since its client is the first to read the codes.
> ```

## 8. Checks

- **Git:** `git ls-remote origin` lists ten branches, as the handoff says. One merge base, `2d8dbe8`. No non-Markdown path differs between `a9e2595` and `698e3e2`. The `Dockerfile`, `.dockerignore`, the image's lock, `glow_api/runtime.py` and `glow_domain` do not differ from `main`.
- **The trusted classifier** (SHA-256 beginning `b564c62f4a076f51`, outside the checkout, `python3 -I`, full SHAs): `"full": true` for `2d8dbe8` to `698e3e2`.
- **GitHub,** `GET` only: PR66, open and a draft, its two threads resolved; Codex on `fda5844`, no finding; runs 51123512703, 51136849532 and 51140509893, thirteen of thirteen jobs each. Run 51149238929, on `698e3e2`, was still going when I wrote this. The final head needs its own run.
- **The offline tests,** each package in an environment installed from its own hash-locked file, under `env -i` with `GLOW_ENV=test`, in parallel parts.
- **Notion,** read only, by name.

Status: complete
