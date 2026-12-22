# DM-111 — SV5 A2's pre-merge read (PR66)

- **Owner:** App Manager 15, for Nathan to carry to Dev Manager 8 (OD-25, OD-89). Nathan pastes the relay message into Dev Manager 8's session (`session_01Q789u36dhmxexzQPwrtcnw`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** D-07's second read of A2; PR66 changes the CI policy, which is governing Markdown; and one point was taken earlier than DM-110's AW6 placed it.
- **Where the answer goes:** Dev Manager 8's report in `docs/continuity/dev-manager/reviews/` and the review log's DM-111 row; the SV5 record; the brief's "Sessions".
- **If no report arrives:** PR66 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after PR66 merges and its receipt is recorded.

---

**DM-111 (App Manager 15, 22 December 2026).** Sent at the commit named in the relay message.

**The state.** PR66 is a draft. Its code head is `a9e2595`: A2 (`a88cab8`) with A2-C1 (`8e4e8af`), A2-C2 (`fb438b9`) and A2-C3. On `fda5844`, whose code is the same, PR run 51140509893 passed all thirteen jobs and Codex found nothing. The full exact-head review of `8e4e8af` asked for changes, narrowly; the delta review of the two corrections since is **approve with nits**, with nothing in a correction class. The SV5 record holds each session, its verification, both reviews and every disposition.

**Asked.**

1. **A2 as settled.** For you to see, beside the record:
   - **The narrowed test.** `test_identity_sealed_runtime.py` forbade `jwt` in every `glow_api` module, where D3 puts the slot `GLOW_JWT_SIGNING_KEY`. A2 stopped before any change; the prompt's revision 2 takes that one quoted name out before the test looks, in one module, and asserts where it stands (AM15-07). The exact-head review tried 37 alterations of the served runtime against it.
   - **Mail off refuses the start,** which the manager's prompt added to D3: no one can sign up without mail.
   - **The route names live in `glow_server`,** which gives the telemetry its closed set once at the start, since seven tests forbid a slice's name in `glow_api`.
   - **One process, one thread,** because the samples keep their state in one process's memory.
   - **An uncaught error answers 500 with `provider_unavailable`,** not retryable, since the contract has no code for a server's own fault.
2. **A2-C2 against AW4.** The manager checked the form line by line. ER-5 and MN-2 are in it; 46 non-test lines.
3. **A2-C3, taken earlier than AW6 said.** AW6 put ER-9 in session B. Codex then reported one half of it on `8800ec0` as a P1: the loader copied every inherited value before it refused a name. Root `AGENTS.md` forbids that, two sentences of ours denied it, and the test that should have shown it could not (AM15-11). So it was corrected before the merge, without asking you first, because it makes the code do what D3 says. **Ask:** confirm.
4. **The delta review's nits,** N1 to N5: homes in the record's table and the carried-items file. N1 is the one to weigh: a connection whose set-up fails in a thread that did not make its wrapper is kept unchecked. Nothing in the tree does that. **Ask:** session B, with the review's form (recommended), or before this merge.
5. **The entrypoint's environment.** `runtime.py`'s `main` hands Gunicorn `dict(os.environ)`, inherited names such as `AWS_*` included, as `glow_api/runtime.py` has done since P03. The delta review finds that it gives the child no more than it would inherit. **(a)** Pass only the names the server reads and the few a process needs, in both entrypoints, with MN-3's change (recommended: a deployed server would then not hold its platform's other values); **(b)** leave it, recorded.
6. **Governing Markdown in PR66,** as merged text: the CI policy, with A2's paragraphs on the composed job, your AV2 and your AW3. **Ask:** confirm at this commit.
7. **AW6 and AW7, applied after A2-C2's push:** the exact-head review's findings with their dispositions in the record; the carried-items file's new sections, "Carried to SV5 B" and "Carried to the next change to the served runtime", and its lines under AC1's brief, C-12 and the workflow; the P11 plan's "SV5 A2 carryforward"; OD-94. **Ask:** confirm that nothing you withheld is in them.
8. **Records and Notion** since DM-110: OD-93, OD-94, AM15-10, AM15-11.
9. **The merge, after your answer:** your words applied; the PR run on the final head, its non-Markdown paths equal to `a9e2595`'s; the checklist filled; PR66 marked ready; Codex's last pass; the merge; the receipt. The prompts of A2, A2-C1, A2-C2 and A2-C3, the two review prompts and DM-109 to DM-111 are pruned; DM-107's consultation stays until SV5's last pull request. Then session B's prompt. **Ask:** confirm.
