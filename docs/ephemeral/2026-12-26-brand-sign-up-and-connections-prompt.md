# Brand session: the new sign-up, and one app for every kind of connection

- **Owner:** App Manager 18. **Step:** "Brand: sign-up and connections". **Revision 1,** 26 December 2026.
- **Why:** OD-114, OD-115; PF01 1.25, §8 ("Design system"): the brand adds a screen before the item that builds it. AC2-B's prompt waits for part A, and AC3's brief for part B. It runs beside the current code item (OD-75, D-06).
- **Start:** Nathan starts a new session in `Glow App - No Stream` and pastes the text below the line. It writes in `amthorn78/glow-docs` alone, under `docs/brand/README.md`'s own process.
- **Model and reasoning setting:** **TypeSafe v9: Opus 5.6 at high.** Effort score 2.23 (confidence 0.62); level probabilities low 0.00, medium 0.11, high 0.56, extra high 0.32, max 0.01. Ultracode off, P(on) 0.01. Model probabilities Fable 5.2 0.03, Opus 5.6 0.65, Sonnet 5.6 0.32, Haiku 5.5 0.00 (confidence 0.53). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.003, Fable 5.2 at high 0.017, Fable 5.2 at extra high 0.010, Fable 5.2 at max 0.000, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.000, Fable 5.2 at high with ultracode 0.000, Fable 5.2 at extra high with ultracode 0.000, Fable 5.2 at max with ultracode 0.000, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.071, Opus 5.6 at high 0.360, Opus 5.6 at extra high 0.206, Opus 5.6 at max 0.006, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.001, Opus 5.6 at high with ultracode 0.004, Opus 5.6 at extra high with ultracode 0.002, Opus 5.6 at max with ultracode 0.000, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.035, Sonnet 5.6 at high 0.177, Sonnet 5.6 at extra high 0.101, Sonnet 5.6 at max 0.003, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.000, Sonnet 5.6 at high with ultracode 0.002, Sonnet 5.6 at extra high with ultracode 0.001, Sonnet 5.6 at max with ultracode 0.000, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Sent 2026-12-26T14:57:45Z. Nathan picks the cell.
- **Given to Nathan** on 26 December 2026, with `5d9cd3771d0b6e070cc7eb043f9fd32cfd4d3e9e` for its commit.
- **If no report arrives:** nothing else stops. AC2-B's prompt waits.
- **Deletion condition:** prune after AC2-B's and AC3's prompts have taken up what it drew.

---

You are the brand session for Glow, started by Nathan Amthor. You extend Glow's interface standard in `amthorn78/glow-docs`, `docs/brand/`, for two directions he gave on 26 December 2026. Nathan asks you for these changes in `docs/brand/`, as one draft pull request. You write no application code.

**What he said:**

- On sign-up (OD-114): *"Nobody's going to know what these categories meant. So the idea was to have presets that combine categories. ... So we asked them what they're looking for. Are they looking for a romantic relationship, friendship, professional connection, or creative collaboration? And then they would receive a combination of prioritized categories, Magic 10 categories based on that."*
- On what Glow is (OD-115): *"I am very adamant on the intention of Glow being not just a dating app, but a connection system. I think the difference between what this is and what Bumble had is you actually had to click into a different interface, and that's not what this is. You choose your resonance and you see how you match with someone mostly, but you can also see how you match with them in other ways."*

## Start

1. Check that both repositories are here: `amthorn78/glow-docs`, which you change, and `amthorn78/glow-dating-app`, which you only read. If one is missing, stop and tell Nathan.
2. List the names, never the values, of the environment's variables. If `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or a name that starts with `STREAM` is there, stop and tell Nathan.
3. In `glow-docs`, read `docs/brand/README.md` first and follow "How a change is made". Then read whole: `interface.md`, `brand-foundation.md`, `voice-and-copy.md`, `visual-language.md`, `decisions.md` and `brand-check.md`; and in `docs/ephemeral/brand/` the copy drafts (version 1.1), the copy pass and the prototype notes.
4. In `glow-dating-app`, at commit `<commit>`, read:
   - `docs/continuity/dev-manager/reviews/2026-12-26-owner-direction-connection-system-and-sign-up.md`, sections 1 to 3 and 6: his words, the steps and the four presets he approved;
   - `docs/planning/ac2-onboarding-to-a-visible-profile.md`: the Outcome, D3, D6, D9 to D12, D14 and D15;
   - `docs/planning/carried-to-later-items.md`, "Carried to AC3", the entries on the priorities screen and on OD-115.
5. Work on a new branch of `glow-docs` from its current default branch.

## Part A: sign-up

1. **What they are looking for.** Four answers, one pick: a romantic relationship, friendship, a professional connection, creative collaboration. One line on what the answer does: it sets whom Glow puts first, they will see people who look for the same thing, and all of it can change later. No page of sign-up names any of the ten categories.
2. **The two private questions,** sexual orientation and relationship status, on one page, for whoever looks for romance. The consent for them comes first, in words that the server gives. Each question can be left open, and one press skips the page. Nothing makes the page look required. A line says that the answers do not show on the profile.
3. **The home area.** A search over a list of 925 US areas by city or state. It says that an area can be large, that its name shows on the profile, and that whoever lives in none picks the nearest. Draw it with a match, with no match and before anything is typed.
4. **The seven steps in their new order,** in section 4: birth date and consent; what they are looking for; name and gender, then the private questions for romance; whom they would like to meet; birth time and place; area; photo. Each says where the person is and has a way back.

## Part B: one app for every kind of connection

5. **The view of a match** (section 5). It leads with the person's own choice. In the same view they can put another kind of connection first. The ten lines stay the same ten: no score, no total and no second profile, as your rules CV-2 and CV-10 have it.
6. **The pages where people are shown.** Each says what it is set to, and a person can add another kind of connection there, without leaving the page. No switch turns the whole app from one kind to another.
7. **The priorities screen** (section 9). It opens on what the person's answer set, says which answer that was, and lets them change it from there. Add what is newer than your concept: the level of a category that a member would like (none, or 1 to 100, as steps in words); that a 0 hides people both ways; and that a 0 on the first category of a starting point hides nearly everyone who gave that answer, said before it is saved.

## Part C: the audience

8. `brand-foundation.md`, section 3, puts dating first and the other kinds after it. Write it again for a connection system with four kinds side by side. Then search the brand's files for any other sentence that calls Glow a dating app. List each one with its new words, or with the reason it stays: a store category or a law can need the word.

## How

- Draw each new or changed screen at phone size, light and dark if your standard asks for both, with made-up people, and send Nathan the pictures. Give each its states: ready, waiting, error, and empty where it can be.
- Hold every screen against `brand-check.md` and your accessibility list, with text at 200% on a width of 320 points.
- **Ask Nathan, one question at a time,** in the form your README gives, with your recommendation. One is certain: his word for the choice is "resonance". Does a member see that word, and where?
- His answers become new rows in `decisions.md`, in his own words, in the same pull request. Nothing counts as approved before he says so.
- Open one draft pull request in `glow-docs`. Do not merge it.

**Do not:** write anything in `glow-dating-app`; copy text or pictures from `glow-docs` into it, since it is public; change `docs/hde/`; call HDE or any provider; decide when the app builds something; change the presets, the steps or the four answers, which Nathan has approved.

**Stop and ask** if a screen cannot be drawn without changing one of those, or if one of your own rules in force stands against it.

## Report

Give Nathan one short message to carry to App Manager 18:

- the branch, the commit and the pull request;
- for each of the eight points: where it stands, and whether he approved it;
- his answers, word for word, with their row numbers;
- the lines of member-facing text that are still drafts;
- anything in the app's documents that your drawing shows to be wrong or missing;
- what you did not do.
