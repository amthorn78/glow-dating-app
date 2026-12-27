# Brand session, second request: the rest of AC2's pages

- **Owner:** App Manager 18. **Step:** "Brand: the rest of AC2's pages". **Revision 1,** 26 December 2026.
- **Why:** the first request named four things for sign-up, and AC2's brief has more pages that nobody has drawn (the brand's BD-17 leaves three of them out by name). PF01 1.25, §8: the brand adds a screen before the item that builds it. AC2-B's prompt waits for part A, and AC2-C's for part B. It runs beside the current code item (OD-75, D-06).
- **Start:** Nathan pastes the text below the line into the same design session (`session_01Q789tytuvaUZV3VuciJbuw`), which has the drawing tools at hand; or into a new one in `Glow App - No Stream`.
- **Model and reasoning setting:** **TypeSafe v9: Sonnet 5.6 at high.** Effort score 1.63 (confidence 0.59); level probabilities low 0.00, medium 0.43, high 0.51, extra high 0.06, max 0.00. Ultracode off, P(on) 0.07. Model probabilities Fable 5.2 0.00, Opus 5.6 0.22, Sonnet 5.6 0.78, Haiku 5.5 0.00 (confidence 0.71). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.000, Fable 5.2 at high 0.000, Fable 5.2 at extra high 0.000, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.088, Opus 5.6 at high 0.104, Opus 5.6 at extra high 0.012, Opus 5.6 at max 0.000, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.007, Opus 5.6 at high with ultracode 0.008, Opus 5.6 at extra high with ultracode 0.001, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.312, Sonnet 5.6 at high 0.370, Sonnet 5.6 at extra high 0.044, Sonnet 5.6 at max 0.000, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.023, Sonnet 5.6 at high with ultracode 0.028, Sonnet 5.6 at extra high with ultracode 0.003, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between medium and high. Sent 2026-12-26T15:49:57Z. Nathan picks the cell.
- **If no report arrives:** nothing else stops. AC2-B's prompt waits.
- **Deletion condition:** prune after AC2-B's and AC2-C's prompts have taken up what it drew.

---

This is a second request for the brand session of Glow, from App Manager 18, 26 December 2026. Nathan Amthor asks you for these changes in `amthorn78/glow-docs`, `docs/brand/`, as one new draft pull request. Your first one, 823, is merged, and its screens are what these pages follow. You write no application code.

**Why:** the first request named four things for sign-up. AC2, the item that builds sign-up and the member's own page, needs a few pages more, and they have no drawing yet.

## Start

1. If you are a new session: check that `amthorn78/glow-docs` and `amthorn78/glow-dating-app` are both here. List the names, never the values, of the environment's variables, and stop if `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or a name that starts with `STREAM` is there. Read `docs/brand/README.md`, `interface.md`, `voice-and-copy.md`, `decisions.md` and `brand-check.md`, and in `docs/ephemeral/brand/` the copy drafts 1.2 and the prototype notes on the connection screens.
2. In `glow-dating-app`, which you only read, at commit `<commit>`: `docs/planning/ac2-onboarding-to-a-visible-profile.md`, D3, D5, D8 to D13 and D15; and `docs/planning/carried-to-later-items.md`, "Carried to AC2's brief", its last entry.
3. Work on a new branch of `glow-docs`, from its current `main`.

## Part A: the end of sign-up

1. **A date under 18** (D9), a page of its own. Glow is for adults, and it did not keep the date. Sign-out comes first. Under it, in a quieter line for whoever mistyped, is a way back to an empty form. It never says which date would pass. Beside it, the same step for a person who can give no date any more, since the one correction is used: no field, and a word on support that promises no route, because none exists yet.
2. **Birth details that are asked for again** (D3, D10): Glow could not use them, or a changed date set them back. The page says why in plain words, with the date as text. Draw it with a correction left and with none left. Draw "Change the date" as well, which says first that it uses the one correction, and that a date under 18 ends the age check.
3. **The waiting page after step 7** (D3): what Glow is still checking; that the profile then shows by itself; a way to ask again. After two minutes its words change: this takes longer than usual, and the app may be closed. It promises no time.
4. **The page that offers the rest** (D11), once, when the profile is ready: a few words about themselves, a second answer to what they are looking for, the finer answers for romance, the private questions for whoever passed them, and distance. One press goes on without any.

## Part B: the member's own page

5. **The page itself** (D3, D13), without a tab bar for now, with something missing at its top: a photo that was not approved, or a consent whose text is new. And its photos page, with room for six: one shown, one being checked, one not approved (no reason is known, so none is guessed), one that did not finish.
6. **Pause** (D13): while it is saved; after it failed, when the profile is still shown; with no answer yet; and a resume that is refused because something is missing.
7. **Changing a field** (D12): the last change for now; none left, with the day of the next in the phone's own time; and the switch that says whether others see it. "Looking for" has no switch and always shows. Draw it with a second main answer, and with the finer answers under romance.
8. **Taking back the consent for the two private fields** (D12): what is removed, said before it happens, and that giving an answer again counts as a change.

## How

- As in your first request: phone size, dark and light, 320 points with text at 200%, made-up people, `brand-check.md`, and each page's states. Send Nathan the pictures.
- **Ask Nathan, one question at a time,** with your recommendation. One is certain, since your drafts leave it open: which word members read for the ten, "area" or "category", now that sign-up also asks for a home area.
- His answers become rows in `decisions.md`. Nothing counts as approved before he says so.
- **The pull request:** open one draft. When Nathan has approved the pages and tells you to merge, merge it yourself. Do not leave him a step on GitHub.

**Do not:** write anything in `glow-dating-app`; copy text or pictures from `glow-docs` into it, since it is public; change `docs/hde/`; call HDE or any provider; change the steps, the presets or a screen that he has approved.

**Stop and ask** if a page cannot be drawn without changing one of those, or if AC2's brief says something that the page cannot do.

## Report

One short message for Nathan to carry to App Manager 18: the branch, the commit and the pull request, and whether it is merged; for each of the eight points where it stands, and whether he approved it; his answers with their row numbers; the lines that are still drafts; anything in the app's documents that the drawing shows to be wrong or missing; and what you did not do.
