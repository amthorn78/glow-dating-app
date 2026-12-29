# Brand session, third request: what AC2-C still lacks

- **Owner:** App Manager 19, and since OD-120 App Manager 20, to whom its report goes. **Step:** "Brand: what AC2-C still lacks". **Revision 1,** 29 December 2026.
- **Why:** AC2-B is merged. AC2-C, the member's own page, has its brief approved, but a few of its lines and one sheet do not exist yet ([AC2's brief](../planning/ac2-onboarding-to-a-visible-profile.md), D9 and D15; [the carried items](../planning/carried-to-later-items.md)). PF01 1.26, section 8: the brand adds a screen before the item that builds it. AC2-C's prompt waits for part A. Part B holds up nothing.
- **Start:** Nathan pastes the text below the line into a new session in `Glow App - No Stream`, with `glow-docs` and `glow-dating-app` attached. The first design session (`session_01Q789tytuvaUZV3VuciJbuw`) is archived.
- **Model and reasoning setting:** **TypeSafe v9: Opus 5.6 at high.** Effort score 2.41 (confidence 0.55); level probabilities low 0.00, medium 0.06, high 0.50, extra high 0.40, max 0.04. Ultracode off, P(on) 0.3. Model probabilities Fable 5.2 0.02, Opus 5.6 0.78, Sonnet 5.6 0.20, Haiku 5.5 0.00 (confidence 0.71). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.001, Fable 5.2 at high 0.007, Fable 5.2 at extra high 0.006, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.003, Fable 5.2 at extra high with ultracode 0.002, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.033, Opus 5.6 at high 0.273, Opus 5.6 at extra high 0.218, Opus 5.6 at max 0.022, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.014, Opus 5.6 at high with ultracode 0.117, Opus 5.6 at extra high with ultracode 0.094, Opus 5.6 at max with ultracode 0.009, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.008, Sonnet 5.6 at high 0.070, Sonnet 5.6 at extra high 0.056, Sonnet 5.6 at max 0.006, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.004, Sonnet 5.6 at high with ultracode 0.030, Sonnet 5.6 at extra high with ultracode 0.024, Sonnet 5.6 at max with ultracode 0.002, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between extra high and high. Sent 2026-12-29T20:08:22Z. Nathan picks the cell.
- **If no report arrives:** AC2-C's prompt waits, and nothing else runs meanwhile.
- **Deletion condition:** prune after AC2-C's prompt has taken up what it drew.

---

This is a third request for the brand session of Glow, from App Manager 19, 29 December 2026. Nathan Amthor asks you for these changes in `amthorn78/glow-docs`, `docs/brand/`, as one new draft pull request. The first two requests, pull requests 823 and 824 there, are merged; their screens are what these follow. Where this says "yours" or "you drew", it means the brand's. You write no application code.

**Why:** the pages of sign-up are built and merged, from those drawings. The member's own page comes next. It lacks one sheet and a few lines, which no drawing has. And the pages of sign-up have lines and choices that their sessions made by themselves, which the brand has not seen.

## Start

1. Check that `amthorn78/glow-docs` and `amthorn78/glow-dating-app` are both here. List the names, never the values, of the environment's variables, and stop if `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or a name that starts with `STREAM` is there. Read `docs/brand/README.md`, `interface.md`, `voice-and-copy.md`, `decisions.md` and `brand-check.md`, and in `docs/ephemeral/brand/` the copy drafts 1.3.
2. In `glow-dating-app`, which you only read, at commit `<START_SHA>`:
   - `docs/planning/ac2-onboarding-to-a-visible-profile.md`: D3, D9 to D13 and D15;
   - `docs/testing/evidence/2026-12-27-ac2-b-way-in.md`: the four parts called "For the brand" (one of them is a line in bold), with the list of choices that no drawing settles;
   - `apps/mobile/src/member/copy.ts`: `WORDS` are your lines, and `OWN` are the sessions' own.
3. Work on a new branch of `glow-docs`, from its current `main`.

## Part A: what AC2-C waits for

1. **The sheet that takes back the onboarding consent, and the place on the member's page that opens it** (D9). It follows the sheet that you drew for the other consent (`interface.md`, 12.3). Before the press it says what follows, all of it:
   - the profile stops being shown;
   - conversations stay readable, and nobody can send a new message in them;
   - nothing that Glow holds is deleted;
   - after the member agrees again the profile shows by itself, if nothing else is missing. One that was paused stays paused.

   Draw it for a paused member too, whose profile nobody sees now. **And afterwards:** the consent stands at the top of the page as what is missing, with the way to give it again. Your line "The consent text has changed." is not so here, since the member took it back. A tick counts for the consent as it stood when the box was ticked: if it was given or taken back on another phone since, the box is open again, and the page says so (D12). When no answer came, the page says neither that others see the profile nor that they do not (D3).
2. **The other things that can be missing at the top of that page.** You drew two, a photo and a consent with a new text. The member's own choice in point 1 is the third. Two more can come after sign-up:
   - **the age check,** which ends when somebody enters a date under 18 at "Change the date". The right date takes a correction. With none left, the page offers no date, and says that Glow support can help;
   - **birth details that gave no chart:** Glow could not use them, could not work the chart out, or the date has moved on. While Glow is still working on them nothing is asked of the member. A paused one reads what is being worked on, and that the profile stays paused until they resume it (D3).

   Say also how two or three of these stand together. Name, gender, what they are looking for and the home area cannot be missing after sign-up today. One plain line that fits any of them is enough.
3. **The private questions go away while an answer is being saved** (D11). Somebody looks for romance and answers them. On another phone they change what they are looking for, and this page has no reason any more. The next page takes its place. Where the save got no answer, or Glow could not do it just then, that page says today that "your answers are kept" and "try again", and the page with those answers is gone. Three things are to be said there, in as few words as you can: whether the last answer was saved is not known yet; what they are looking for now; and what is saved already.
4. **Birth details, where Glow could not check what it holds.** Somebody whose correction is used presses, another phone has changed something, and what Glow holds cannot be read just then. The page says today: "You have used your correction, so these stay as they are. Glow support can help with this." The form can be open again by then, and the time and the place can still be changed, so that is not always so. **Needed:** one line that is true whether the form is open or closed. Your "Glow could not check just now. Nothing was lost. Try again." is near, but its last two sentences may not fit: nobody knows whether that save arrived, and a closed form has nothing to try.
5. **"Change the date" with no correction left.** A member can stand there when another phone used the correction. The page says today "This uses 1 of your 0 corrections. A date under 18 ends the age check." What does it say instead, and does it still offer a field?

## Part B: what holds up nothing

6. **Where "Sign out" stands** in sign-up and on the waiting page, and where the waiting page leads to the member's page. The words exist. Today "Sign out" stands last on every page of sign-up, at the left, as quiet as "Change the date", and as the main button where there is nothing else to do.
7. **The sessions' own lines and choices.** Read every line of `OWN`, and the list of choices that no drawing settles. For each: it stands, or your words instead, or a small drawing. These need your eye most:
   - "Glow holds this now: …" alone, on a closed form for birth details, with no reason beside it;
   - "Checking." beside "Continue", which was yours for "Check now" alone;
   - "Check this page, then try again.", on a page where nothing is wrong;
   - "Skip this page", which has no edge or shadow against what scrolls above it;
   - "You have used your correction. Glow will check these details again.", which is yours. In a rare case it stands beside the very same details that Glow could not use, and then Glow will not;
   - a title that is split at 200%, and a few area names that are wider than their box at 200%, such as "Charlottesville".
8. **One sentence of yours that is not quite so.** BA-4 says of all birth details with no chart that the same ones change nothing. Glow does take the same ones again where it could not work the chart out, or where the date has moved on.

## How

- As before: phone size, dark and light, 320 points with text at 200%, made-up people, `brand-check.md`, and each page's states. Send Nathan the pictures.
- **Ask Nathan, one question at a time,** with your recommendation. Lines that only put a fact right need no question each: show him them together, once.
- His answers become rows in `decisions.md`. Nothing counts as approved before he says so.
- **The pull request:** open one draft. When Nathan has approved the pages and tells you to merge, merge it yourself. Do not leave him a step on GitHub.

**Do not:** write anything in `glow-dating-app`; copy text or pictures from `glow-docs` into it, since it is public; change `docs/hde/`; call HDE or any provider; change a screen that he has approved, beyond the points above; promise a way to reach support, beyond "Glow support can help", since none exists yet.

**Stop and ask** if a page cannot be drawn without changing something that he has approved, or if AC2's brief says something that the page cannot do.

## Report

One short message for Nathan to carry to App Manager 19: the branch, the commit and the pull request, and whether it is merged; for each of the eight points where it stands, and whether he approved it; his answers with their row numbers; the lines of `OWN` that change, by name; the lines that are still drafts; anything in the app's documents that the drawing shows to be wrong or missing; and what you did not do.
