# AC3-B C1 review prompt — what the app says of a message and of a like, a delta review of one exact head

- **Owner:** App Manager 21. Nathan pastes it into the session that reviewed AC3-B, or into a new one, and relays its report.
- **Revision 1, 2 January 2027.**
- **Durable brief:** [AC3 — Discovery to conversation](../planning/ac3-discovery-to-conversation.md), revision 6, D4, D7, D11 and D13; [the Dev Manager's report on DM-160](../continuity/dev-manager/reviews/2027-01-02-dm-160-ac3-b-cannot-tell-and-pre-merge.md), sections 1 to 3.
- **Where the result goes:** [AC3-B's record](../testing/evidence/2027-01-02-ac3-b-the-client.md), under "Delta review of C1"; the report Nathan relays.
- **Model and reasoning setting** (OD-10, OD-30, OD-33, OD-34, OD-42, OD-90). The reading is the recommendation; it gates nothing, and Nathan picks. **The words of the reading ask for nothing:** a mode that they name is not switched on by standing here.
  - **TypeSafe v9: Opus 5.6 at extra high.** Effort score 2.76 (confidence 0.73); level probabilities low 0.00, medium 0.02, high 0.24, extra high 0.70, max 0.04. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.02, Opus 5.6 0.98, Sonnet 5.6 0.00, Haiku 5.5 0.00 (confidence 0.97). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.005, Fable 5.2 at extra high 0.014, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.019, Opus 5.6 at high 0.233, Opus 5.6 at extra high 0.679, Opus 5.6 at max 0.039, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.000, Opus 5.6 at high with ultracode 0.002, Opus 5.6 at extra high with ultracode 0.007, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.000, Sonnet 5.6 at high 0.000, Sonnet 5.6 at extra high 0.000, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.000, Sonnet 5.6 at extra high with ultracode 0.000, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2027-01-02T20:32:54Z. Nathan picks the cell.
- **Environment** (OD-36): where that session runs, `Glow App - No Stream` or Nathan's Codex environment, on the terms of its first prompt. A new one runs in `Glow App - No Stream`. No Stream variable is needed, and none may be present. `amthorn78/glow-docs` is attached to every session (OD-74); this one needs nothing of it.
- **Who may take it** (DM-160, CW11): the session that reviewed AC3-B, or somebody else who built nothing of AC3-B or of C1 and is neither a manager nor the Dev Manager.
- **A delta review** (the manager workflow, step 6): C1 is 59 lines outside tests and Markdown, by the count of that step, and its limit is 60. It gives the chat's store a new value, and that form is the Dev Manager's (CW1, CW2), so no full review is needed (CW11).
- **The Dev Manager's read:** none before it runs. It authorizes no stored credential and no live provider action. What it attacks is a throwaway server of its own, with made-up members.
- **It runs alone** (OD-29). Then, if it approves or leaves nits alone: the checklist of step 7 for the last head, and the merge of pull request 84. Nothing more goes to the Dev Manager, unless it finds something in a class that this prompt names (CW12). Then AC3-C.
- **Codex** reads the commit that holds this prompt before Nathan gets it. What it said stands in the manager's message.
- **Deletion condition:** prune after AC3-B's pull request merges and its merge receipt is recorded.

**Manager:** before giving this prompt to Nathan, replace every `<PROMPT_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script, and run its start gate against the live branch. Give him the text below the line (GAPP-PF02, PF02-R68).

---

You are the **delta review of AC3-B's correction C1,** what the app says of a message and of a like when no answer came, for the Glow app, a connection system and not only a dating app, in the public repository `amthorn78/glow-dating-app` (public for now; OD-51): a code and security review of one small correction at one exact head, **that also attacks it.** Nathan Amthor, its owner, started you manually. This text is meant for the session that reviewed AC3-B. Somebody else may take it who built nothing of AC3-B or of C1, and who is neither a manager nor the Dev Manager. If anything of it is yours after all, say so and stop. It is the prompt `docs/ephemeral/2027-01-02-ac3-b-c1-review-prompt.md`, revision 1, from commit `<PROMPT_SHA>` of the manager branch `claude/practical-maxwell-nw906f`.

You may use any tools, subagents, scheduled wake-ups or other capabilities you need. **If your model refuses a part, say which part and go on with the rest.** That is a result, and no fault of yours.

**What it is.** AC3-B's exact-head review asked for changes. In three places the app said of a press what is not so: a message that had arrived was called not sent, and could go out a second time; the words of a message were lost with nothing said of them; and a like was called not saved although Glow had it. Two lists could also stay as they were when they should be read again, and much of what held was held by no test. C1 mends that in the Dev Manager's form (DM-160, CW1, CW2, CW5, CW7 and CW8):
- **where the app cannot tell whether Glow has a message, it says so,** and the words stand as text and never come back into the field by themselves. It is so in four cases: the repeat of one that had no answer is refused; the conversation can only be read from then on, while one is on its way or had no answer; the conversation ends in that state; or the person sends another message in the place of one that had no answer;
- **a like or a pass without an answer stays the same command,** also once its card has left the list;
- **the lists are read again** after a short trip to the background and after a resume on another phone.

With it come the tests that the review found missing, and words. All of it is in: nothing had to leave for the limit of lines.

**The merge rests on you.** The Dev Manager's read before the merge is done. If you approve, or leave nits alone, pull request 84 merges. After you only Codex reads the final head.

**The code head under review is `f8479b7df0c40ba26d7f66b7dc199cc3dfa09595`.** You work at `<PROMPT_SHA>`, whose non-Markdown paths are identical to it (the start gate checks this).

## 1. Start

If your container is a new one, or you are a new session, first run section 1 of `docs/ephemeral/2027-01-02-ac3-b-review-prompt.md`: names only, and the environment that begins empty. **Its rules under "How you work" stand for this review too:** change nothing in either repository, on GitHub or in Notion; scratch work in a copy outside the checkout; a throwaway database alone, removed afterwards; its network line; and its "Never" list.

If `git rev-parse --is-shallow-repository` prints `true`, run `git fetch --unshallow origin` first.

```bash
git fetch origin claude/practical-maxwell-nw906f main
git switch --detach <PROMPT_SHA>
git rev-parse HEAD                                    # must print <PROMPT_SHA>
git merge-base --is-ancestor <PROMPT_SHA> origin/claude/practical-maxwell-nw906f && echo "this prompt's commit is on the live branch"
git diff --quiet f8479b7df0c40ba26d7f66b7dc199cc3dfa09595 HEAD -- . ':!*.md' && echo "the code head under review"
git diff --quiet f8479b7df0c40ba26d7f66b7dc199cc3dfa09595 origin/claude/practical-maxwell-nw906f -- . ':!*.md' && echo "no code on the live branch after it"
git show origin/claude/practical-maxwell-nw906f:docs/testing/evidence/2027-01-02-ac3-b-the-client.md | grep -c -E '^#+ Delta review of C1'   # must print 0
git diff --name-only 8b30bac32c178823a9a00f3ffdf0722c0f78ad43 f8479b7df0c40ba26d7f66b7dc199cc3dfa09595 -- . ':!*.md'   # must print the eighteen paths below, and no other
```

```text
apps/mobile/journey/harness.ts
apps/mobile/journey/member.test.ts
apps/mobile/src/account/client.ts
apps/mobile/src/api/glow-api.test.ts
apps/mobile/src/chat/asks.test.ts
apps/mobile/src/chat/kept.test.ts
apps/mobile/src/chat/server.test.ts
apps/mobile/src/chat/server.ts
apps/mobile/src/chat/store.ts
apps/mobile/src/chat/unsure.test.ts
apps/mobile/src/member/member.ts
apps/mobile/src/member/told.test.ts
apps/mobile/src/people/asks.test.ts
apps/mobile/src/people/people.test.ts
apps/mobile/src/people/people.ts
apps/mobile/src/people/person.test.ts
apps/mobile/src/people/press.test.ts
apps/mobile/src/people/testing.ts
```

The three `echo` lines must print. Then classify the change as section 2 of `docs/ephemeral/2027-01-02-ac3-b-review-prompt.md` says: `"full": true`. If a check fails, stop and report.

## 2. What you read

- **`src/chat/store.ts` and `src/people/people.ts` whole,** as they stand at the head, and not the difference alone (CW11). So `src/chat/server.ts`, `src/account/client.ts`, and in `src/member/member.ts` the one hook with every place that reaches it. In the tests: each one that C1 added or changed, whole, with every earlier call of a helper that it changed.
- **The difference,** `git diff 8b30bac32c178823a9a00f3ffdf0722c0f78ad43 f8479b7df0c40ba26d7f66b7dc199cc3dfa09595 -- . ':!*.md'`: 42 lines more and 17 fewer outside tests, 731 and 73 in tests.
- **What it rests on,** read where it does: in the app `src/account/sessions.ts` (`other`, and what lifts its stop), `src/account/account.ts` and `src/api/transport.ts` (how long it waits for an answer); on the server `send` in `glow_chat/contact.py`, `interact` and `unmatch` in `glow_discovery/interactions.py`, and the list in `glow_chat/route_reads.py`.
- **The specification:** the Dev Manager's report on DM-160, `docs/continuity/dev-manager/reviews/2027-01-02-dm-160-ac3-b-cannot-tell-and-pre-merge.md`, sections 1 to 3; the brief, `docs/planning/ac3-discovery-to-conversation.md`, D4, D7, D11, D13 and AC3-B's check 3; and C1's prompt, `docs/ephemeral/2027-01-02-ac3-b-c1-prompt.md`. A form that the report settles is right as it is; say so if you see harm in it.
- **As claims about the code:** AC3-B's record, "C1" and "Manager verification of C1"; and what C1 changed in the app's `README.md`.

**Known. Do not spend time on finding these; judge what follows from them:**
- **What a page holds that is not open goes as soon as its conversation can only be read** (CW3). AC3-D builds that, with the page. So no case of a closed page is a finding.
- **A late answer changes nothing** once its words stand as text (CW4), and the server keeps its order (CW6).
- **A first attempt that is refused while the next message is typed already** is called not sent, and its words stand nowhere (since P06.2: only an empty field gets them back).
- **Carried to AC3-C, AC3-D and AC3-E:** all that the carried items name under "From AC3-B's exact-head review", point 5 and R5, R6, R8 and R10 among them (`docs/planning/carried-to-later-items.md`).
- **What the manager's verification of C1 found,** each carried (the record, "Manager verification of C1", points 1 to 3): one request in the background, where Explore alone is open and the app leaves while Recommended is read for it; and a like's repeat that waits for its turn while the lists are refused, and is told `refused`.
- **What the session found and did not build** (the record, "What the review must know", 1 to 5): an empty press after a message that had no answer; what was typed, after a second end; a like's repeat after 24 hours, or from a restricted account; and the samples' page, which shows nothing of `unsure`.
- **The manager's random orders,** 5,400 of them on the code head, met nothing else. They never play a start of the app, a block, a deletion, or older messages.

## 3. The focus

Give a verdict on each.

1. **What the app says of a message.** In each of the four cases, for each snapshot: is what it says so? Do the words stand somewhere as long as the page is open, once, and in the order in which they were sent? Is a certain refusal still told from one that is not? Look for a fifth way in which a message's words go without a word, or in which one that Glow has is called not sent.
2. **What goes out.** Can a message, a like or a pass go out twice, with other bytes, or without a press? Is a repeat known for what it is in each case: after another refusal in between, after a resume, with another conversation open, after the page was closed and opened again?
3. **A press without an answer** no longer goes with its card. Where does it go instead: with its answer, with a refusal of the lists and with its person? Can one stay for somebody of whom a later list says something else, or reach the next person?
4. **The next person on the phone.** The words of which the app cannot tell, the number by which the chat's store knows a person, the presses, and the member's hook: does anything of the first one's reach the next one, at each wait?
5. **What goes out by itself.** The clock that the return to the front starts, the reading after a resume elsewhere, and the one after `stale_version`. Is there a circle, a second reading of the same, or one while the app is away?
6. **The tests.** Does each new test, and each earlier one that C1 changed, fail with its thing undone? Does an earlier one prove less than before? Do the two tables of who asks hold what they name? Can one fail by chance with nothing wrong (OD-21)? And the cases of the run of two people that changed: could one pass with its thing broken?
7. **Each claim** of the record's two sections, of the docstrings and of the README. Is any false, or stronger than the code or the runs?

**The attack.** Start a throwaway server of your own, as in the first review, with made-up members, two phones and a third one. Try at least:
- **each of the four cases, live** (CW11): with a pause of the other one, a pause of the sender's own on a second phone, an unmatch and a block, and a suspension or a deletion where the proof has a way; with the answer lost, with the request lost, and with a request that arrives after the app has given it up. Each time: what the app says, what the history holds on both phones, and what the next press does;
- two and three such messages one after the other, in two conversations, and a resume in between;
- a like and a pass whose answer is lost, with the card gone by then: by a save of the member's own, by a like on a second phone, by a pause and a resume; and with a like back that makes the match;
- a pause and a resume on another phone with each list open, closed, and on its way; then an hour of the app's clock with short trips to the background;
- somebody else who signs in at each of these moments.

Not here: load, a flood of requests, anything deployed, HDE or a provider. For each kind say what you tried, what came of it, and what your model refused.

**The manager's questions, for you to judge:**
1. **One assertion moved beyond the prompt's list,** in `people/person.test.ts`, "the sessions tell the store whose it is". The second person's like was `refused`, since they saw nobody, and now it is `liked`. The manager finds the change right, and the case stricter than before. Is it?
2. **The empty press** (the session's first point). After a message without an answer, "Send message" with nothing in the field takes away the offer to try again, and nothing speaks of that message until the next one, a pause or an end. The manager carried it to AC3-D, whose page can keep an empty field from sending. Is that right, or does it fall in a class below?

**Re-run, at least,** in a scratch copy of the code head, packages from their own lock, under `env -i`, on Node 24.19.0 and Python 3.14.11:
- **the app:** `npm run check --prefix apps/mobile` (2,701 unit tests), `EXPO_OFFLINE=1 npm run check:expo`; `python3 scripts/security_scan.py static`;
- **the run without a browser** (`npm run test:journey`, 43 cases) on a throwaway PostgreSQL;
- **at least ten of the record's 103 breaks,** across Parts 1 to 4, and then breaks of your own.

The API, the contract and the proof need not run again: nothing of them changed, and CI's run stands.

**The runs on GitHub,** read and not started again: 53348935492, on the code head (event `push`); and pull request 84's on `<PROMPT_SHA>` (event `pull_request`), which you find by its commit. Say what each job of them did.

**The correction classes** are those of AC3-B's review prompt (D-07; the manager workflow, step 6): a defect in application behaviour, such as words that are lost, a list that stays old, or something told that is not so; a defect at a security boundary, such as something of one person's that reaches the next one, or a command that goes out twice or that nobody pressed; and a false claim that a decision or the merge would rest on. A missing test is a correction only when its behaviour is at a security boundary or an acceptance check rests on it. Anything else is recorded and carried. For each finding say its severity (blocking, should fix, nit), its place, the evidence, whether it falls in one of these classes, and about how many lines its correction takes outside tests and Markdown.

## 4. Your report

Your final message, which Nathan relays whole. First, and nowhere else, **"For the manager, before anything is written in public":** a defect that is already on `main` and that this change does not fix; anything that a stranger could use; and anything on what a run's output, a log or an artifact can hold of a person. The repository is public. If there is nothing, say so. Then:

- **the verdict:** approve, approve with nits, or changes requested; and whether anything has to be mended before the merge;
- the commit of this prompt, the code head that you read, where you ran, and the results of the start gate and the classification;
- every finding, as above;
- an answer to each of the seven points, and to the manager's two questions;
- **the attack, kind by kind;**
- the checks, breaks and local runs, each with its result; the runs on GitHub, pull request 84 and Codex's answer there, as you read them;
- what you did not read or run, or read more narrowly than asked, and why.
