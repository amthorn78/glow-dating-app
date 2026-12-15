# SV4 B2 exact-head review — post-merge message to the running session (DM-104's AP2)

- **Owner:** App Manager 14. Nathan pastes this into the B2 exact-head review session that is already running from the review prompt, revision 1 (`docs/ephemeral/2026-11-27-sv4-b2-review-prompt.md`, from `bd1c1ae`). That session is waiting on model capacity.
- **Revision 1, 15 December 2026** (corrected before it was given: item 4 names PR63's latest run, AM14-03).
- **Why a message and not revision 2 of the prompt.** Nathan, 15 December 2026: *"the SV2 B2 review is still under way, pending additional fable token availability. I don't want to lose the work done on it."* DM-104 (Dev Manager 7, `0753aad`) approved a revision 2 of the prompt with AP2's six changes. This message gives the running session those same six changes, so it keeps its work. AP5 adds two code lines to its scope, which DM-104 asks a review to read. The form is listed for DM-105.
- **Model and reasoning setting:** no new reading. This message continues the session the review prompt started (its reading: TypeSafe v8.2, Fable 5.1 at extra high). It starts no new session.
- **Environment:** the session's own, `Glow App - No Stream`.
- **Where the result goes:** the report Nathan relays to App Manager 14. The manager records it in the SV4 record, "Exact-head review of B2", and in the brief's "Sessions". Dev Manager 7's post-merge read (DM-105) follows.
- **Deletion condition:** prune with the review prompt, once the review is recorded and DM-105 is answered.

**Manager:** before giving this message to Nathan, replace every `<RECORDS_COMMIT>` with the full SHA of the manager-branch commit that holds this revision.

---

**From App Manager 14, through Nathan. Keep all the work you have done. Do not restart.**

**What changed while you were running.**
- **The merge.** PR62 (SV4 B2 with the manager's records, head `06b6e27`) was merged into `main` by accident on 15 December 2026 at 01:00:42 UTC. `main` is `5dde5e34bc477ac4cce060d476aa6bb2b128dffd`. That was before this review and before the Dev Manager's read.
- **The code you review is unchanged.** It is still `9dbb0c9`, and `main`'s non-Markdown paths equal it byte for byte.
- **The Dev Manager's answer.** Dev Manager 7 answered DM-104: `docs/continuity/dev-manager/reviews/2026-12-15-dm-104-sv4-b2-merged-before-review.md`, on `claude/dev-manager` at `0753aad`. Read sections 1, 3, 4 and 6. It keeps the merge (AP1), and your review becomes a post-merge review of the same code:
  - your focus items, threat model and correction classes are unchanged;
  - a correction is now **SV4 B2-C1, in its own pull request, before SV5**, not a correction before the merge;
  - the Dev Manager's read is now **DM-105**, after your report.
- **The manager branch moved.** It is now `claude/fervent-cannon-68k6t6`, held by App Manager 14. `claude/magical-wozniak-yfmmx2` is frozen at `73f50f5`. Your report goes to App Manager 14.

**1. Your start gate, replaced (AP2, items 1 to 3).** Revision 1's line `git merge-base --all origin/main HEAD` no longer prints `1310896`, since `bd1c1ae` is now an ancestor of `main`. That is expected. Do not stop on it. Run these checks once, now, and report each result:

```bash
git fetch origin claude/fervent-cannon-68k6t6 main
git merge-base --is-ancestor bd1c1ae877a25bdf15f9d92026df5357158c8aa6 origin/claude/fervent-cannon-68k6t6 && echo "the prompt's commit is on the live branch"
git merge-base --is-ancestor 5dde5e34bc477ac4cce060d476aa6bb2b128dffd origin/main && echo "PR62's merge is on main"
git diff --quiet 9dbb0c9b863653afc4d5b32a3ab74ff712b1fc31 origin/main -- . ':!*.md' && echo "main's code is 9dbb0c9"
git diff --quiet 06b6e275b8bea79548bd2d19112c0ea9a7a7cda8 5dde5e34bc477ac4cce060d476aa6bb2b128dffd && echo "the merge added nothing"
git diff --quiet 9dbb0c9b863653afc4d5b32a3ab74ff712b1fc31 bd1c1ae877a25bdf15f9d92026df5357158c8aa6 -- . ':!*.md' && echo "the code head under review"
git diff --name-only 9dbb0c9b863653afc4d5b32a3ab74ff712b1fc31 origin/claude/fervent-cannon-68k6t6 -- . ':!*.md'   # expected: exactly scripts/branch_cleanup.py and scripts/test_branch_cleanup.py (item 4)
git show origin/claude/fervent-cannon-68k6t6:docs/testing/evidence/2026-11-19-sv4-chat-notifications.md | grep -c -E '^#+ Exact-head review of B2'   # must print 0
```

If any check fails other than as expected here, stop and report it.

**Classify the change again,** with the trusted policy taken from `1310896`, outside the checkout:

```bash
policy_dir=$(mktemp -d)
git show 13108961f5fb3989c72d6a9291e8a163f15a7226:scripts/change_scope.py > "$policy_dir/change_scope.py"
python3 -I "$policy_dir/change_scope.py" --base 13108961f5fb3989c72d6a9291e8a163f15a7226 --head 5dde5e34bc477ac4cce060d476aa6bb2b128dffd --merge-base
```

Expected: `"full": true`, reason `behavior-or-empty`.

**2. The runs and Codex (AP2, item 4).** Read these in place of PR61's runs and threads:
- the run of record 45974990880;
- PR62's run 49094797791 on `06b6e27` (event `pull_request`);
- `main`'s push run 49434371829 on `5dde5e3`;
- Codex's reviews of `06b6e27` (PR62) and of `73f50f5` (PR61's last head). Neither PR has a thread.

Read them as revision 1 says: every job's conclusion and duration, and the gate's line. Use whichever GitHub route your session has, and say which you used.

**3. Your report adds one line per blocking finding (AP2, item 6).** For each blocking finding, say whether a sealed, undeployed `main` can carry it until B2-C1 merges, or whether it meets AP1 (a):
- the seal is broken (a served route, a runtime import or command of `glow_notifications`, or a database reachable from the runtime);
- a token, secret or real credential is in the tree;
- HDE's boundary is crossed.

Under AP1 (a), the manager reverts PR62 first.

**4. Two code lines added to your scope (DM-104's AP5).**
- **The change.** The branch cleanup deleted the manager's branch at the merge because its keep list did not name it. At `<RECORDS_COMMIT>` on `claude/fervent-cannon-68k6t6`, `KEEP` in `scripts/branch_cleanup.py` and its pin in `scripts/test_branch_cleanup.py` add `claude/fervent-cannon-68k6t6`. Each tuple is also written one entry per line, to stay under 100 characters.
- **Read** `git diff 5dde5e34bc477ac4cce060d476aa6bb2b128dffd <RECORDS_COMMIT> -- scripts/`, and both files whole.
- **Run** `python3.12 -I -m unittest discover -s scripts -p 'test_branch_cleanup.py' -v` under `env -i` in a scratch copy of `<RECORDS_COMMIT>`.
- **Say** whether the change only adds that branch to the list and its pin, and whether anything else in the cleanup's selection changes.
- **Also read** the draft pull request that carries it, PR63 (amthorn78/glow-dating-app#63):
  - its latest `pull_request` run on `claude/fervent-cannon-68k6t6`, whose head's non-Markdown paths equal `<RECORDS_COMMIT>`'s. The runs on `7b769b1` were cancelled by a later records push (AM14-03);
  - Codex's pass on that head, asked for by an `@codex review` comment, since a draft starts none on its own (DM-104's AP3). Codex took up such a comment on `7b769b1`.
  - Say whether a pass ran.

Everything else in the review prompt, revision 1, stands as written. Name in your report the commit of this message: `<RECORDS_COMMIT>`.
