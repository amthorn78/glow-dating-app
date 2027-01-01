# Brand session, fourth request: what AC3 still lacks

- **Owner:** App Manager 21, to whom its report goes. **Step:** "Brand: what AC3 still lacks". **Revision 1,** 1 January 2027.
- **Why:** AC3's brief is approved (DM-157), and its first session, the server's part, has its prompt. The sessions after it build Discover (AC3-C) and Matches (AC3-D), and need pages and words that no drawing has ([AC3's brief](../planning/ac3-discovery-to-conversation.md), D16). PF01, section 8: the brand adds a screen before the item that builds it.
- **What waits for it:** AC3-C's prompt, for part A and the ten category lines of point 10. AC3-D's prompt, for part B and the rest of point 10. AC3-A and AC3-B wait for none of it.
- **What it adds to D16:** D16 has nine points. The manager found four things more while writing this, and the brand is to be asked only once: the drawings of November are approved tentatively, in one theme (point 6); a card and a person's page lack what a person can show (point 1); the button at the end of sign-up leads elsewhere with AC3 (point 3); and nobody has passed on the lines that AC2-C's sessions left for the brand (point 11). D16 follows in the brief's next revision, once AC3-A's session has started, since its start gate compares that file.
- **Start:** Nathan pastes the text below the line into a new session in `Glow App - No Stream`, with `glow-docs` and `glow-dating-app` attached. It may run beside AC3-A: it is Markdown with the brand's own drawings, in another repository (D-06).
- **Model and reasoning setting.** The reading is the recommendation; it gates nothing, and Nathan picks. The words of the reading ask for nothing.
  - **TypeSafe v9: Opus 5.6 at high.** Effort score 2.48 (confidence 0.56); level probabilities low 0.00, medium 0.02, high 0.51, extra high 0.43, max 0.04. Ultracode off, P(on) 0.42. Model probabilities Fable 5.2 0.06, Opus 5.6 0.86, Sonnet 5.6 0.08, Haiku 5.5 0.00 (confidence 0.81). Forty cells, computed from the three answers: Fable 5.2 at low 0.000, Fable 5.2 at medium 0.001, Fable 5.2 at high 0.018, Fable 5.2 at extra high 0.015, Fable 5.2 at max 0.001, Fable 5.2 at low with ultracode 0.000, Fable 5.2 at medium with ultracode 0.001, Fable 5.2 at high with ultracode 0.013, Fable 5.2 at extra high with ultracode 0.011, Fable 5.2 at max with ultracode 0.001, Opus 5.6 at low 0.000, Opus 5.6 at medium 0.010, Opus 5.6 at high 0.254, Opus 5.6 at extra high 0.214, Opus 5.6 at max 0.020, Opus 5.6 at low with ultracode 0.000, Opus 5.6 at medium with ultracode 0.007, Opus 5.6 at high with ultracode 0.184, Opus 5.6 at extra high with ultracode 0.155, Opus 5.6 at max with ultracode 0.014, Sonnet 5.6 at low 0.000, Sonnet 5.6 at medium 0.001, Sonnet 5.6 at high 0.024, Sonnet 5.6 at extra high 0.020, Sonnet 5.6 at max 0.002, Sonnet 5.6 at low with ultracode 0.000, Sonnet 5.6 at medium with ultracode 0.001, Sonnet 5.6 at high with ultracode 0.017, Sonnet 5.6 at extra high with ultracode 0.014, Sonnet 5.6 at max with ultracode 0.001, Haiku 5.5 at low 0.000, Haiku 5.5 at medium 0.000, Haiku 5.5 at high 0.000, Haiku 5.5 at extra high 0.000, Haiku 5.5 at max 0.000, Haiku 5.5 at low with ultracode 0.000, Haiku 5.5 at medium with ultracode 0.000, Haiku 5.5 at high with ultracode 0.000, Haiku 5.5 at extra high with ultracode 0.000, Haiku 5.5 at max with ultracode 0.000. Flags: effort boundary between extra high and high; ultracode near tie. Sent 2027-01-01T15:56:44Z. Nathan picks the cell.
- **Given to Nathan** on 1 January 2027, with `eb109297b80b5c055e5624f5a29f40af3f724f72` for its commit. **Answered the same day:** glow-docs pull request 944, merged at `f16cf50`, with Nathan's approval of all eleven points (the brand's BD-30 to BD-45). What it leaves for the app is in the [carried items](../planning/carried-to-later-items.md), "Carried to AC3".
- **Deletion condition:** prune after AC3-D's prompt has taken up what it drew.

**Manager:** before giving this to Nathan, replace every `<START_SHA>` with the full SHA of the manager-branch commit that holds this revision, by script.

---

This is a fourth request for the brand session of Glow, from App Manager 21, 1 January 2027. Nathan Amthor asks you for these changes in `amthorn78/glow-docs`, `docs/brand/`, as one new draft pull request. The first three requests, pull requests 823, 824 and 879 there, are merged; their screens are what these follow. Where this says "yours" or "you drew", it means the brand's. You write no application code.

**Why:** sign-up and the member's own page are built and merged, from your drawings. Next comes what Glow is for: meeting people, matches and conversations. You have drawn the view of a match, the pages of people and the resonance screen, and Nathan has approved them. The other pages have a drawing of November, or none.

## Start

1. Check that `amthorn78/glow-docs` and `amthorn78/glow-dating-app` are both here. List the names, never the values, of the environment's variables, and stop if `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY` or a name that starts with `STREAM` is there. Read `docs/brand/README.md`, `interface.md`, `voice-and-copy.md`, `decisions.md` and `brand-check.md`, and in `docs/ephemeral/brand/` the copy drafts 1.4 and the notes of the four sets of drawings.
2. In `glow-dating-app`, which you only read, at commit `<START_SHA>` (fetch its whole history first):
   - `docs/planning/ac3-discovery-to-conversation.md`: D2, D3 and D5 to D14;
   - `apps/mobile/src/chat/copy.ts`, `apps/mobile/src/notifications/copy.ts` and `apps/mobile/src/member/copy.ts`;
   - for point 11, `docs/testing/evidence/2026-12-29-ac2-c-own-page.md`: "Lines and choices for the brand", and each later "New lines for the brand".
3. Work on a new branch of `glow-docs`, from its current `main`.

**What holds on every page here:**
- One app serves four kinds of connection. No line may fit a partner and not a friend or a colleague.
- No photo can be seen yet, so each person has your placeholder.
- In development every band is made up, and the app says so in a line of its own, on each list and in each view. It is no line for members. Leave it out.
- Report and Block come with the item after AC3. Keep their place, and draw the pages without them.
- Times are in the phone's own zone.

## Part A: Discover, which is built first

1. **The view of a match, the pages of people and the resonance screen, once more.**
   - Some of their words break at 320 points with text at 200% (your notes of 29 December, section 5). Put that right.
   - **They lack what a person can show.** On a card and on the person's page: the home area, without its ending. On the page also: the finer answers under "A romantic relationship"; gender and sexual orientation, each with up to 40 characters of the person's own words; and relationship status. The last three stand there only where that person shows them. Draw somebody who shows all of it, and somebody who shows none of it and has written nothing about themselves.
   - A card whose connection view is not ready stays in the list, and says so.
2. **Recommended and Explore** (D6).
   - **How does one get from one to the other, and back?** No drawing shows it. Discover opens on Recommended. Each list keeps its place while the other is open. What they are set to (your section 5.5) holds for both.
   - **Recommended holds at most 20 people, the best fit first. Explore has everybody else.** So for whoever has 20 people or fewer Explore is empty, and at first that will be many. It then says that everybody who fits is in Recommended, with the way there, and not that there is nobody.
   - **The other states of each list:** nobody in either; Glow is still preparing it; it could not load; it has changed, and the app is reading it again by itself; while that runs the cards stay and their buttons wait; it was too old and could not be read again, so its cards are gone.
   - After 20 people stands "Show more people", a secondary button. The list ends, and says so.
3. **Who cannot meet people now** (D13). In the place of the lists:
   - somebody paused reads that they see nobody while the profile is paused, with "Resume profile";
   - somebody who lacks something, or has a new consent text, reads what their own page says at its top, with the same button (your section 12.5). Draw it with one thing and with several;
   - where Glow is still checking, the same, with nothing to press;
   - a restricted member has no tabs, and sees the closed page. It gains one way, to their matches, where they can read and end one, and write to nobody. Needed: the words of that way, and where it stands. The page's other words wait for the app's P07.

   **And the page at the end of sign-up** (your section 4.7): "Go to your page" stands on its button today. With AC3 that button leads to Discover. What does it say then?
4. **The sheet for another kind of connection** (D8; your section 5.5). Two things lie behind it: whom a member sees goes by a choice of their own, and what others read is their answer. For most people the two go together. Somebody can have set them apart, and then the sheet saves twice, the choice first. What do the row on the list and the sheet say where:
   - the choice is everyone, and so are the boxes of the sheet;
   - the choice holds a finer answer, such as "A long-term relationship", and not its kind;
   - they take away the only kind that they answered? It leaves whom they see. It stays on their profile, since Glow needs one answer;
   - only the first save arrived? They see the new people already, and are seen by them, and their profile does not say so yet. The next press sends the rest. "That did not save" would not be true;
   - another choice of theirs stands in the way of the save? The sheet names it, and leads to its page;
   - another phone changed the answer or the choice while the sheet was open? Nothing was sent;
   - no answer came, and Glow cannot tell yet;
   - Glow no longer offers a choice here? The row says everybody, and the sheet changes the answer alone.
5. **Like and Pass** (D7).
   - What is said after each: in the list, where the card goes; and after a person's page, which closes.
   - While it is saved. Where no answer came: Glow cannot tell yet, and the same press asks again and never counts twice. Where nothing was saved, because the list had changed.
   - **A pass is for good at launch.** That person does not come again, and it cannot be taken back. So the page or the button says so before the press, also to somebody who hears it. Glow can change both by a setting later, so the line holds for launch.

## Part B: Matches and You

6. **Your drawings of November that AC3 takes:** the page of a new match, the list of matches, the conversation, the sheet of an unmatch, "You", the notification settings and the help page. Nathan approved them tentatively (BD-12). They are drawn in one theme, from before Glow stood for four kinds of connection. Bring each to version 0.5, so that he can approve it with the rest. The words of the notification settings are the app's own, and its tests hold them. They stand unless he wants them otherwise. Draw those settings with one kind switched on.
7. **The list of matches** (D10). Your drawing shows the latest message in each row. The server gives no text outside a conversation, so each row has the placeholder, the name and one line:
   - a new match, as long as nobody has written;
   - the unread messages, in words;
   - or when the latest message was;
   - for a conversation that can only be read: that no new message can be sent, and before that its unread messages, if there are any.

   How does a time read, here and in the conversation: today, yesterday, this year, and earlier? The list's states: loading, none yet, not loaded, and old. And what does a screen reader say for the dot on the tab, which stands for an unread message or a new match?
8. **A conversation** (D11).
   - **Read only:** the messages stay. In the place of the field one line says that no new message can be sent, and never why. It is the same line for every cause, the member's own pause too.
   - **It has changed while it was open,** and a message was refused. The page says what holds now: it is still open, and they can try again; it can only be read; or it is not there any more. What was typed stays until they leave. "Not there any more" has one wording for an unmatch, a block and an account that is gone. It says neither which, nor who.
   - **No answer came to a message:** Glow cannot tell yet whether it was sent. Trying again never sends it twice.
   - **The menu** has two entries, the person's page and Unmatch, and for a conversation that can only be read Unmatch alone. Report and Block join them later.
   - **A matched person's page** is that of Discover without Like and Pass. It is given only while the conversation is open. Otherwise one line says that it cannot be shown, and not why.
   - **After an unmatch:** one line on the list; and where no answer came.
   - **Two sheets that are built,** before a pause and before the onboarding consent is taken back, say that one's matches stay. Those people then go on seeing one's name in their list, and nothing else of one's profile. Should the sheets say that? Ask Nathan.
9. **The third tab, and the first photo** (D14).
   - It is the member's page that you drew (section 12), now inside the tabs and with two rows more: Profile, Photos, Preferences, Your resonance; then Notifications, Your consent, Help and about; then Pause and Sign out.
   - A card shows the first photo alone. So a member chooses it: one button under each other photo that shows. Its words; and then: saved, not saved, no answer yet, and where another phone has changed the photos meanwhile.

## Part C: words that still need an answer

10. **What is still a draft** in the copy drafts 1.4, sections 1 to 3, but for the store's text: one line for each of the ten categories, which an open row of the resonance screen shows; the explanation of the four bands, which Help shows with them; and the few lines and spoken names that section 1 lists beside them. Show Nathan the words together, once.
11. **The lines that AC2-C's sessions wrote themselves.** You read `OWN` in `apps/mobile/src/member/copy.ts` at `71bbbea`, when it had 82 entries. 51 are new since, and 11 have changed, some of them to your words: `git diff 71bbbea <START_SHA> -- apps/mobile/src/member/copy.ts`. The record lists the choices beside them, and a later part of it says which no longer hold. For each: it stands, or your words instead. One is not always so: "Your consent is taken back. Glow removed your two private answers." stands also where there was one answer, or none (`private_gone`).

## How

- As before: phone size, dark and light, 320 points with text at 200%, made-up people, `brand-check.md`, and each page's states. Send Nathan the pictures.
- Part A first, since its pages are built first.
- **Ask Nathan, one question at a time,** with your recommendation. Lines that only put a fact right need no question each: show him them together, once.
- His answers become rows in `decisions.md`. Nothing counts as approved before he says so.
- **The pull request:** open one draft. When Nathan has approved the pages and tells you to merge, merge it yourself. Do not leave him a step on GitHub.

**Do not:** write anything in `glow-dating-app`; copy text or pictures from `glow-docs` into it, since it is public; change `docs/hde/`; call HDE or any provider; change a screen that he has approved, beyond the points above; put a number to a band; promise a way to reach support, beyond "Glow support can help", since none exists yet.

**Stop and ask** if a page cannot be drawn without changing something that he has approved, or if AC3's brief says something that the page cannot do.

## Report

One short message for Nathan to carry to App Manager 21: the branch, the commit and the pull request, and whether it is merged; for each of the eleven points where it stands, and whether he approved it; his answers with their row numbers; the lines of `OWN` that change, by name; the lines that are still drafts; anything in the app's documents that the drawing shows to be wrong or missing; and what you did not do.
