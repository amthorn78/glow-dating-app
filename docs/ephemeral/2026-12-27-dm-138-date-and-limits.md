# DM-138 — A birth date and the change limits, before AC2-B's prompt

- **Owner:** App Manager 18, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** a consequence of DM-137's BX4 that nobody had named. It touches a rule about minors (SV2-L's D1; DM-120).
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-138 row; AC2's brief; AC2-B's prompt; the carried-items file.
- **If no report arrives:** AC2-B gets no prompt, and the manager asks Nathan.
- **Deletion condition:** prune after AC2-B's pull request merges and its receipt is recorded.

---

**DM-138 (App Manager 18, 27 December 2026).** Sent at the commit named in the relay message. The labels start at BY.

**Read above all:** [AC2-A's record](../testing/evidence/2026-12-27-ac2-a-client.md), its last two sections: "Delta review of C2" and the merge receipt.

## 1. What has happened

- **C2 is built, verified, reviewed and merged.** Pull request 79 merged at `80d7118` on DM-137's terms (BX6): 56 of 60 lines; no decision that your answer does not hold; a delta review by somebody new, "approve with nits", which calls the terms met; the last head's run, fourteen of fourteen; and Codex's refusal for its limits.
- **The review tried C2's cases on the real server,** before and after. Every fault shows before, and none on the head.
- **The manager merged with N3 known,** and says so: the review calls it a nit that does not hold the merge, nothing is served, and no page can send a date before AC2-B.

## 2. N3: a date under 18 is held back

**What it is.** BX4 put the change limits into `needs` of the date and of the details, so that the number of corrections is read again after each save. `needs` is also what has to be held before a save. So where the limits cannot be read, nothing is sent: the outcome is `unread`, also for a date under 18, and the adult pass stays. Before C2 that date went out, and the server ended the pass. I saw both on the stand-in, and the review saw the new one on the real server.

**Why it matters.** The server reads the limits last, so that "nothing of the limits', a broken setting included, keeps a date under 18 from its reset" (`operations.py`, `adult_check`; DM-120). With a broken setting the app now does exactly that.

**The manager's proposal,** for AC2-B: **the limits are asked for, and hold back no save of the date or of the details.** They stay in `needs`, so they are read again after each save, as BX4 has it. If they alone cannot be read before one, it goes out. Tried on a copy: about four lines in `member.ts`; a date under 18 goes out by both ways and ends the pass; the 344 tests of the store, the sessions and the API client pass unchanged.

**What it costs.** A passing date can go out while the page cannot say how many corrections are left. The server still counts, and refuses what has none left. So the page has to say that it does not know.

**The other form** sends only a date under 18 without the limits, by the phone's own clock. The manager would not take it: the server decides who is under 18.

**Words for D10,** after "…and after `stale_version`.":

> Where that number cannot be read, it holds back no save: the page says that it cannot tell how many are left, and that changing the date may use the last one. The server counts, and it ends the adult pass by a date under 18 whatever its limits say (SV2-L's D1).

## 3. Two smaller ones, for AC2-B's prompt

- **N1.** Time A is saved and its answer lost; time B never arrives; A is pressed again, and the age state cannot be read. The outcome is `unread`, and the server holds A. By D10 it is "still not known". The manager proposes words and no code: at the birth details `unread` reads as *nothing was sent now*, and never as *not saved*. That is true in every order.
- **N2.** With no age state held at the press, a save goes out beside a date that the page did not show. C2's prompt said so, and it was the manager's own sentence. The manager proposes a rule for the page, held by AC2-B's check 3: **it offers no save while no age state is held, and it leaves out a date that the person did not change.** Words for D10, after "one that gives no date, or the one that the page showed.":

> The page offers no save while no age state is held.

## 4. PF02

AM18-36 in R25, a repeat of AM17-02: a new condition also held back a date under 18, and the manager had passed it on without seeing that. R25's row in section 6 goes to 26, and the last row to 23.

## 5. The questions

1. **N3:** is it the manager's form, and are the words right?
2. **N1 and N2:** words for the first, a rule of the page for the second?
3. **PF02:** the place, and the two counts?
4. **AC2-B's prompt** still goes to Nathan with no further read, once your answer is in it?
