# DM-132 — SV2-S is built: one question before its review, and what the last consultations held

- **Owner:** App Manager 18, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager now:** the answer may change code, a column and a migration that nothing has yet. Before the exact-head review that costs one small round. After it, it costs a second review, and after the merge a migration.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-132 row; SV2-S's record; the brief, if its words change.
- **If no report arrives:** the review prompt is not given to Nathan, and the manager asks him.
- **Deletion condition:** prune after SV2-S's pull request merges and its receipt is recorded.

---

**DM-132 (App Manager 18, 26 December 2026).** Sent at the commit named in the relay message. The labels start at BS.

**Where SV2-S stands.** It is built to the brief, in one session. Its code head is `24a3f9b`, and its run of record passed, fourteen of fourteen jobs. [Its record](../testing/evidence/2026-12-26-sv2-s-sign-up-answers.md) has the session's report and "Manager verification of SV2-S". **This is not the pre-merge read:** that one follows the exact-head review, with BR8's list.

## 1. The question: a set that the member chose, and that later matches their answers by itself

Run by the manager on `24a3f9b`, offline:

| Step | The answer | Who they see, by "looking for" | The read says it follows |
|---|---|---|---|
| They sign up | romance | romance | yes |
| They choose to see friendship too | romance | romance, friendship | no: it is their own |
| They add friendship to their answer | romance, friendship | romance, friendship | yes |
| They drop romance from their answer | friendship | **friendship** | yes |

At the last step, romance goes from a set that they chose themselves.

- **For the code as it is:** D2's words, from DM-131: *"One that the member chose themselves and that holds the same is followed too, since it says the same thing."*
- **Against it:** your own rule, in the carried-items file: *"What a member chose is never overwritten. Both follow a later change of the answer only while they stand as Glow set them."* PF01 1.25 says it too (section 8, SV2-S). It is not among the four recommendations that Nathan approved, and nobody has asked him about it. And DM-131's reason speaks of a set that matches when it is chosen. This one said something else when it was chosen.
- **AC3's page can lead people there.** For somebody with a set of their own, adding a kind saves the answer too (BR5; "Adding a kind can take two saves", the carried-items file).

**The two ways:**

1. **Leave the code, and say it.** One rule that a page can state: a set that holds just your answers goes with them. D2's sentence gains "also when it comes to match later", and AC3's page says, before a changed answer is saved, what goes from the set with it.
2. **Remember whose set it is.** A column on the preferences row, set when Glow writes the set. A save of another set empties it, a save of just the answers sets it, and a save that leaves this set as it is changes nothing. The later answer and the read go by it. By the manager's reading: one column in 0019, three places in `operations.py`, one in the read, their tests, and D2's and D3's words. It was not tried.

**The manager recommends the first.**
- What is lost is small. Whoever looks for romance alone and left their start does not see this member after the change either, since the rule works both ways. What goes is the few whose own set also takes friendship, and one save brings them back.
- With the second, two members have the same answers and the same set, and only one of the sets moves. A page can hardly explain that.

**What the manager is not sure of:** whether the first keeps that rule, or bends it. If it bends it, PF01's sentence and the carried-items file's need the exception too, in your words.

## 2. Two more points from the build

1. **`starting_answer` has no constraint in the table,** and nor has its agreement with the ten rows. The writer holds both, as it holds "all ten or none" (SV3-P). The manager would leave it so.
2. **A pick limit of 1 on "looking for"** can be published, and then no finer and no second answer can be saved. It is carried to P07, beside B1.

## 3. What the last consultations held

1. **PF02's places of AM18-08 to AM18-12,** each a repeat of a rule: R14, R30, R45, section 7 and R59. No rule changed. `git diff 5d9cd37 <this commit> -- docs/pf-canon docs/planning/manager-workflow.md docs/operations` shows all of it, beside SV2-S's own section in `configuration.md` and your words from DM-131.
2. **The brand's second round** is approved by Nathan and merged (glow-docs `fa14795`; BD-22 to BD-25). What it leaves open is in the carried-items file, at the end of AC2's section and in AC3's. AC2's revision 3 settles the first list, and comes to you before AC2-A's prompt. **One of its points needs a page more:** AC2's Outcome says that a member can take back a consent, and no drawn page takes back the onboarding one. The manager would build it in AC2-C, once the brand has drawn it.
3. **Area names.** The brand shows an area without its ending. All 925 stay distinct without it: 387 end in "Metro Area" and 538 in "Micro Area". The manager would have the app leave the ending out when it shows a name, and change nothing on the server.

## The documents that a different answer would touch

SV2-S's brief, D2 and D3; its record; `data-model.md`; `production-contracts.md` (F04); PF01, section 8, SV2-S; the carried-items file, SV2-S's and AC3's sections.
