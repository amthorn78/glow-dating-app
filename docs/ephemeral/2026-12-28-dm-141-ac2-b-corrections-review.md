# DM-141 — The review of AC2-B's corrections: a fourth one, C4, and its way to the merge

- **Owner:** App Manager 18, for Nathan to carry to Dev Manager 10 (OD-25, OD-101). Nathan pastes the relay message into Dev Manager 10's session (`session_01Q789u3Thy92QpBas6FG4Te`, `Glow App - No Stream`) and relays its answer.
- **Why it goes to the Dev Manager:** the review asks for changes, so DM-139's and DM-140's terms (BZ7, CA6) are not met. C2 took a decision that does not hold. Two points were open already, and PF02 gains entries.
- **Where the answer goes:** Dev Manager 10's report in `docs/continuity/dev-manager/reviews/`; the review log's DM-141 row; AC2's brief; C4's prompt; pull request 80's checklist.
- **If no report arrives:** C4 gets no prompt, pull request 80 stays a draft, and the manager asks Nathan.
- **Deletion condition:** prune after pull request 80 merges and its receipt is recorded.

---

**DM-141 (App Manager 18, 28 December 2026).** Sent at the commit named in the relay message. The labels start at CB.

**Read above all:** [AC2-B's record](../testing/evidence/2026-12-27-ac2-b-way-in.md), its last three sections, from "C3" on; and at `d56fab4`: `src/member/member.ts` (`#saving`, `#each`), `way.ts` (`pointsOf`, `follow`), `press.ts` (`pressPrivate`) and `screens.tsx` (`Question`).

**Finding 1 is not written here.** It is in the relay message and on a private page in Notion, as AC2-A's eight were (DM-136, BW6), until you say that it may be public. Nothing of it is on `main`, nothing is served, and the review found nothing that a stranger could use.

## 1. Where it stands

**The review asks for changes: two findings block, and three are to be fixed.** It was made by somebody new, on the real server and in a browser too. **All five are real:** the manager met 1, 2, 4 and 5 by probes on a copy of `d56fab4`, and read the third in the code and then met it in walks.

- **C1 to C3 do what their prompts ask.** The review tried 22 cases in other forms, and each fails on the earlier code and passes now.
- **C1 brought finding 1, and C2 finding 2.** Each took a new step for a good reason, and nobody tried what that step displaced. The manager's own checks passed over both (AM18-43, AM18-44).

## 2. The findings, and a form for each

The forms were tried together on a copy: 24 lines more and 17 fewer, in five files. All 404 tests of `src/member/` pass but four, which are one assertion (finding 4).

| | What happens | The form |
|---|---|---|
| **1, blocking** | On the private page | There too: one line |
| **2, blocking** | A save takes effect and its answer is lost. Another phone puts back what stood there before. The same button is pressed again: the command is sent again, the server answers with what is held, and **the app makes a new one and writes over it, without a word.** `0a00732` and C1 stop there and name it. It is C2's first decision by itself, made so that nothing is named twice | That decision is taken back: an answer that shows something else is always named. **And once a page has named a newer choice, the lost command is dropped,** so the next press is a new one. Nothing is named twice then either |
| **3** | The sheet of a private question keeps the answer that it opened with. The app reads a newer one under it. "Keep this answer", then "Continue", writes the older one over it, without a word | "Keep this answer" hands over what the person had been shown as the sheet opened. The press then names the newer answer |
| **4** | The private consent is saved, and its answer is not. Another phone takes the consent back, and the app reads that. **The box stands ticked again, and the next press gives the consent again** | A tick is spent once its consent is held. Then the box is open, and the press says "Your consent is not given yet." One assertion of `onward.test.ts` moves, at the two pages with a box |
| **5** | "Saved. Glow could not load what comes next. Try again." and other lines of a press stay as the page moves on by itself | What was said goes with its page (`follow`) |

**What the walks missed, and a stricter measure.** The walks take a choice for shown if it equals the last one shown, and they know no sheet, no old tick and no line on another page. The manager gave a copy of them a stricter measure:

| Walks with a second phone, 1,800 on each | `d56fab4` | The copy |
|---|---|---|
| A choice put back after a lost save, the same pressed again | 1 | 0 |
| A newer private answer under the open sheet | 1 | 0 |
| A line of a press on another page | 135 | 0 |
| A private consent given on a tick that is older than its withdrawal | 10 | **8** |

With one phone, 1,000 on each: a line on another page 9 times, and none on the copy.

## 3. What finding 4's form leaves open

**The eight that are left are one more turn of finding 4:** the consent was given or taken back on another phone while the box stood ticked here, before this phone held it. A wider rule would close them: **a tick counts for the consent as it stood when the box was ticked.** The manager tried it. It moves nine tests, and it changes what the page says after a lost consent, among them the case that C3 made of rule b.

**Nobody can take a consent back in the app before AC2-C builds that.** So the manager proposes the narrow form now, and the wider rule for AC2-C's brief, with its words.

## 4. The points that were open, and the nits

| | What | Proposed |
|---|---|---|
| Open point 1 | The same genders in another order, between the press and the look: a stop that names nothing | **C4:** one line in the same place. In the copy above |
| Open point 2 | The private page goes, and its save ends by `provider_unavailable` or by no answer: "Your answers are kept … try again." of a page that has gone | **AC2-C,** as the review has it, with its words: "Glow cannot tell yet whether your last answer was saved.", then what they are looking for now, then what is saved already |
| Nit 6 | The private answers and their consent go out, although the press's own first reading shows that nobody asks for them any more | **C4:** they do not go out, and the next page says the line of a `conflict`. Three lines, tried: no further test moves. A private answer that Glow does not need is better not stored, and D11 has "Whoever looks for something else is not asked" |
| Nit 7 | With gender's switch off and nothing typed, a newer choice of genders becomes "Everyone" without a word | **C4:** the page stands on everyone there (CA2, detail 3). One condition moved, in the copy above |
| Nit 8 | Step 3 with nothing to send says "Saving." while it reads | **AC2-C.** The mark of a press does not know yet whether a save will come. A form by the store's own list of saves moves two cases of C2 |
| Nit 9 | "A saved page that lacks something still leads on" has no test | **C4:** a case |
| Claims | Three comments and two sentences of the guides and the record are not so today | **C4** makes the code true again, and corrects what is left |

## 5. The way on

**The manager proposes C4,** in a new session: the five findings, open point 1, nits 6, 7 and 9, and the claims. Then a delta review, `d56fab4` to C4's last code head, by a session that did not build C4. Then the merge, on the terms of BZ7 and CA6, with C4 and that review among them, and no further read of yours if they are met.

**Three things are new in C4's prompt,** so that a fourth correction does not bring a fifth:

- **Each case is run on four heads:** `0a00732`, C1, C2 and C3. Where an earlier one stops and names something, C4 must too.
- **The walks get the stricter measure** of section 2, with the other threats of the review plan, and run on C3's code first, where they have to meet each finding.
- **Each wait before a save, and each stop that goes, is listed,** with what was tried there.

## 6. Words

**D5,** after "The page names it, and the next press saves the person's own choice over it.":

> **A save whose answer was lost can have taken effect, and another phone can have changed that since, also back to what stood there before.** The answer to the same command, sent again, shows it, and the page names it. Once a page has named a newer choice, the next press is a new command. What the app reads under an open sheet was not shown either. What was said of a press stands on its own page, and goes with it.

**D11,** after "Whoever looks for something else is not asked.":

> If that changes while a press runs, nothing more of these answers goes out.

**D12, for AC2-B:** "A tick stands for one consent. Once that is held it is spent." **For AC2-C:** "A tick counts for the consent as it stood when the box was ticked. If that was given or taken back elsewhere since, the box is open again, and the page says so."

## 7. PF02

- **AM18-41** in R54 and **AM18-42** in R53, repeats, no rule changed.
- **AM18-43 and AM18-44** in R54, repeats. The manager proposes a sentence for it: "A correction is also tried against what it displaces: each stop that it takes away, and each wait that it puts before a save, with the threats that the item's review plan names."

## 8. The questions

1. **Finding 1:** is the form right, and may it be public from C4's prompt on?
2. **Findings 2, 3 and 5:** are the forms right?
3. **Finding 4:** the narrow form now, and the wider rule for AC2-C?
4. **Section 4:** what goes into C4, and what to AC2-C? Is nit 6 right, that nothing goes out any more?
5. **The way on:** C4, a delta review, and the merge on BZ7's and CA6's terms, with the three new things?
6. **The words** for D5, D11 and D12?
7. **PF02:** the four places, and the sentence for R54?
