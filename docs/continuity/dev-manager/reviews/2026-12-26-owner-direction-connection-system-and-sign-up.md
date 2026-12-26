# Nathan's directions of 26 December 2026: a connection system, sign-up and presets

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), for App Manager 18. Nathan carries it.
- **Consultation ID:** none. This is owner input, and it uses no labels.
- **Read at:** `216bd748dfe012e5cdfa6507704868440ff0b6ca` of `claude/practical-maxwell-nw906f`, with the words of [DM-130](2026-12-26-dm-130-ac2-brief.md) and of [the photo note](2026-12-26-owner-decisions-photos-and-domain.md) already in. `glow-docs` at `7ddf4e1`, read only. It is private, so I name its files and sections, and quote nothing new.
- **Write no prompt for AC2-A yet.** A small server item, SV2-S, comes first (section 5).
- **Nothing here waits for Nathan.** The words of section 7 can go in with your next Markdown commit, after those of the two notes above. Applied as given, they need no further read. SV2-S's brief comes to me first (D-07).

## 1. What he said, word for word

1. **At 14:00 UTC, on sign-up:** *"Well, so this is the thing about the sign up. Nobody's going to know what these categories meant. So the idea was to have presets that combine categories. That was in the original branding, right? So we asked them what they're looking for. Are they looking for a romantic relationship, friendship, professional connection, or creative collaboration? And then they would receive a combination of prioritized categories, Magic 10 categories based on that. So I don't know if that made it into the design or not, but that was a big deal. Otherwise, I have to explain to them what the onboarding means. So the idea is to have presets that they can customize later."*
2. **At 14:02 UTC:** *"And yes, the basic questions, consent, gender, sexual orientation, what am I looking for, relationship status, those should also be in the initial onboarding. And then all the other things can be filled out later."*
3. **At 14:17 UTC, to my draft of the presets, with four recommendations:** *"approve all and make sure that the notion plan is current."* And in the same message: *"I am very adamant on the intention of Glow being not just a dating app, but a connection system. I think the difference between what this is and what Bumble had is you actually had to click into a different interface, and that's not what this is. You choose your resonance and you see how you match with someone mostly, but you can also see how you match with them in other ways. But it is important to me that it is possible for people to meet all kinds of connections here. In fact, a later use case, once it's refined, will be to connect people for local networking and meetup events. So it's not just a dating app. And this is important."*

## 2. What he approved

**Sign-up,** as the draft had it:

| Step | What the person answers |
|---|---|
| 1 | Birth date and consent |
| 2 | What they are looking for: one of four answers. It sets the preset, and the ten categories are never mentioned |
| 3 | Name and gender; sexual orientation and relationship status, which can be skipped |
| 4 | Whom they would like to meet: genders and ages |
| 5 | Birth time and place |
| 6 | Their area |
| 7 | One photo |

**Later:** a few words about themselves, their own mix of the ten categories, long-term or casual, distance, and more photos.

**The four recommendations:**

1. **The presets.** Each puts one category first and raises three more. None switches a category off.

| They pick | Comes first | Also raised |
|---|---|---|
| Romantic relationship | Harmony | Heat, Comfort, Communication |
| Friendship | Comfort | Harmony, Communication, Expansion |
| Professional connection | Alignment | Drive, Consistency, Communication |
| Creative collaboration | Creativity | Expansion, Communication, Drive |

2. **People start by seeing only those who look for the same thing,** and can add a second answer.
3. **Orientation's list:** straight, gay, lesbian, bisexual, pansexual, asexual, demisexual, queer, questioning, and own words.
4. **Orientation and relationship status are asked at sign-up only of people who pick romance.** Others can add them later.

The numbers behind the presets are mine, not his: 100 for the first category, 75 for the three, and the highest level for all four. They follow the five steps of the brand's concept for that screen, so AC3's screen can show a preset in its own words.

## 3. What it means

- **Glow is a connection system.** One app, one profile and one interface serve all four kinds of connection. Nobody switches to another mode or section. That is his answer to what I had told him of Bumble, whose business mode is [gone](https://support.bumble.com/hc/en-us/articles/30208230972189-Availability-of-Bumble-Bizz) and whose friends mode [moves to an app of its own](https://support.bumble.com/hc/en-us/articles/38968977692957-BFF-Mode-is-closing-down): there, a person had to go into another interface.
- **All four are open from the first day.** I had written to him that this could wait until launch. I read his answer as settling it, and told him so. Each answer stays a value of a setting.
- **"You choose your resonance":** the answer to what they are looking for, with its preset. It sets what a person mostly sees. **"You can also see how you match with them in other ways":** in the same view of a match, a person can put another kind of connection first. That is AC3's, and the brand draws it first.
- **It agrees with his second recommendation.** People start with those who look for the same thing. The page says so, and they can add another kind on it.
- **Local networking and meetup events are a later use.** Nothing is built for them now.

**How it was missed.** Glow Story has presets as a way to start, for four purposes like his. The brand's standard left them out (`docs/brand/interface.md`, section 9), because HDE's canon does not govern presets. But that canon means scoring profiles inside the engine, and it leaves what a viewer prefers to the app (its PF01, §1 and §7). SV3-P's brief then listed presets as not in it, and I approved that brief (DM-122) without telling Nathan. In DM-130 I advised against asking about priorities at sign-up. The brand's audience page puts dating before friendship and collaboration, and PF01 called Glow a dating application. So nothing in either plan would have caught it.

## 4. What changes in my answer to DM-130

| Point | Now |
|---|---|
| BQ2, whom they want to see | Stands. It moves before the birth details, and the server says when it is open: the preferences' version no longer shows it |
| BQ9, the brand | Grows: four things for AC2, and more for AC3 (section 6). One request to Nathan, not two |
| BQ12, three sessions | Stands. AC2-B grows to about fourteen pages, most of them one question each. If its prompt finds that too much, split it after step 4 |
| BQ13, the question for Nathan | Withdrawn. Do not put it to him |
| BQ15, points 2 and 3 | AC2-A's prompt waits for SV2-S's merge and the brief's next revision. AC2-B's waits for the brand's sign-up screens. AC2-C's waits for no screen of the brand's: the consent it waited for is drawn with AC2-B's |

## 5. The order from here

1. **The words of all three reports** go in. The brief's revision number and its status line are yours.
2. **SV2-S, the server part of sign-up.** Its list is in section 7, as a new section of the carried-items file. One session should do: a setting for the presets, two lists, the writer of "looking for", the completion rule, the contract and one migration. The brief comes to me first.
3. **Beside it, the brand's session in `glow-docs`** (D-06): one request, which you write and Nathan starts.
4. **AC2-A, AC2-B, AC2-C,** then AC3.

**Your sweep** (AM3-08): "dating application" or "dating app" also describes Glow in the root `README.md` (lines 1 and 3) and in GAPP-PF00 (line 4). The titles, the repository's name and the page names in Notion are labels and can stay. Snapshots and history stay as they are.

## 6. What the brand draws, in one request

For AC2-B, before its prompt:

1. What they are looking for: four answers, one line on what the answer does, and none of the ten categories. **His word for the choice is "resonance".** Whether the screen uses it is for that session and for him.
2. The two private questions, with their consent and a way past them.
3. The home area.
4. The new order of the steps (its section 4).

For AC3, before its brief:

5. The view of a match, with another kind of connection put first in it (its section 5).
6. The pages where people are shown: what they are set to, and how a person adds another kind there.
7. The priorities screen, opening on a preset (its section 9).

And its audience page (`docs/brand/brand-foundation.md`, section 3), which puts dating first and the other kinds after it.

## 7. The words

Each old passage occurs once in its file at `216bd748`, once the words of DM-130 and of the photo note are in. OD-114 to OD-116 are the next free numbers after that note's three. If PF01 has moved to 1.25 for something else, take the next number, here and in every other word that names it.

### The owner-direction register, `docs/continuity/owner-directions.md`

**Words 1, three new last rows, after OD-113.** Replace `<commit>` with the commit that the relay message names.

> ```
> | OD-114 | 26 Dec 2026 | In Dev Manager 10's session (recorded word for word in `docs/continuity/dev-manager/reviews/2026-12-26-owner-direction-connection-system-and-sign-up.md`, `<commit>`), on what sign-up asks: *"Nobody's going to know what these categories meant. So the idea was to have presets that combine categories. That was in the original branding, right? So we asked them what they're looking for. Are they looking for a romantic relationship, friendship, professional connection, or creative collaboration? And then they would receive a combination of prioritized categories, Magic 10 categories based on that."* Then: *"And yes, the basic questions, consent, gender, sexual orientation, what am I looking for, relationship status, those should also be in the initial onboarding. And then all the other things can be filled out later."* To the Dev Manager's draft, with four recommendations: *"approve all"* | In force; **it changes OD-60 in part. Sign-up asks what a person is looking for, and the answer sets a preset:** ready-made priorities over the ten categories, which they can change later. There are four answers. Each puts one category first and raises three more: a romantic relationship (Harmony; Heat, Comfort, Communication), friendship (Comfort; Harmony, Communication, Expansion), a professional connection (Alignment; Drive, Consistency, Communication), creative collaboration (Creativity; Expansion, Communication, Drive). No preset switches a category off. **People start by seeing only those who look for the same thing,** and can add a second answer. **Orientation's list:** straight, gay, lesbian, bisexual, pansexual, asexual, demisexual, queer, questioning, and own words. **Orientation and relationship status are asked at sign-up only of people who look for romance,** who can skip both; others can add them later. **Later:** a few words about oneself, one's own mix of the ten, the finer answers for romance (long-term, short-term, casual, still figuring it out), distance and more photos | `docs/continuity/dev-manager/reviews/2026-12-26-owner-direction-connection-system-and-sign-up.md`; PF01 1.25, §8; AC2's brief, D11; `docs/planning/carried-to-later-items.md`, "Carried to SV2-S's brief" |
> | OD-115 | 26 Dec 2026 | In the same session, with that approval, after the Dev Manager wrote that Bumble has closed its business mode and is moving its friends mode to an app of its own: *"I am very adamant on the intention of Glow being not just a dating app, but a connection system. I think the difference between what this is and what Bumble had is you actually had to click into a different interface, and that's not what this is. You choose your resonance and you see how you match with someone mostly, but you can also see how you match with them in other ways. But it is important to me that it is possible for people to meet all kinds of connections here. In fact, a later use case, once it's refined, will be to connect people for local networking and meetup events. So it's not just a dating app. And this is important."* | In force. **Glow is a connection system, and not only a dating app.** The Dev Manager's reading: one app, one profile and one interface for all four kinds of connection, with no mode to switch. All four are open from the first day. What a person looks for sets what they mostly see, and they can look at the same match in the other ways too. **A later use, after launch:** local networking and meetup events. Nothing is built for it now, and a design that would shut it out goes to the Dev Manager first. The rules for dating services still apply, since romance is one of the four | PF01 1.25, §1, §8 and D11; both start prompts; `docs/planning/carried-to-later-items.md`, "Carried to AC3", "Carried to P09" and "Carried to a later use" |
> | OD-116 | 26 Dec 2026 | In the same message, to the Dev Manager: *"make sure that the notion plan is current"* | In force for that occasion, on OD-73's pattern. **Dev Manager 10 brought the plan in Notion up to date itself,** though its charter has it read Notion and never edit it. It changed rows of the Work Register for open items and added one dated entry to Implementation Control; the record lists every change, before and after. It widens no later session's charter: the manager keeps Notion, and the repository wins on any difference (OD-27) | `docs/continuity/dev-manager/reviews/2026-12-26-notion-plan-update.md` |
> ```

**Words 2, the list of directions given in the Dev Manager's session:**

> ```
> OD-105, OD-107 and OD-110 to OD-113; DM-25 4.2
> ```
> ```
> OD-105, OD-107 and OD-110 to OD-116; DM-25 4.2
> ```

**Words 3, OD-60's row:**

> ```
> | In force. **Every item is a setting**, stored server-side
> ```
> ```
> | In force, **changed in part by OD-114** ("looking for" has four main answers, people start with those who look for the same thing, and orientation's list is set). **Every item is a setting**, stored server-side
> ```

### PF01, revision 1.25, `docs/pf-canon/GAPP-PF01-A-to-Z-Implementation-Plan.md`

**Words 4, the revision:**

> ```
> **Revision:** 1.24 · **Date:** 25 December 2026
> ```
> ```
> **Revision:** 1.25 · **Date:** 26 December 2026
> ```

**Words 5, §1, what Glow is:**

> ```
> Build a new Glow mobile dating application by assembling maintained frameworks, libraries and services around Glow-owned product logic.
> ```
> ```
> **Glow is a connection system, and not only a dating app** (Nathan, 26 December 2026; OD-115). People meet in it for a romantic relationship, for friendship, for a professional connection and for creative collaboration, in one app and one interface. Build its new mobile application by assembling maintained frameworks, libraries and services around Glow-owned product logic.
> ```

**Words 6, §1, what the app owns:**

> ```
> The app owns dating accounts, consent, profiles,
> ```
> ```
> The app owns accounts, consent, profiles,
> ```

**Words 7, §1, the product baseline:**

> ```
> - iOS and Android applications; no consumer web dating application.
> ```
> ```
> - iOS and Android applications; no consumer web application.
> - One account, one profile and one interface for every kind of connection (OD-115), with no mode to switch and no separate section. What a person looks for sets what they mostly see, and they can look at a match in the other ways too.
> ```

**Words 8, §1, a later use:**

> ```
> Existing-user migration is included only if P01 discovers relevant users/data and the owner authorizes a defined migration.
> ```
> ```
> Existing-user migration is included only if P01 discovers relevant users/data and the owner authorizes a defined migration. **A later use, after launch:** local networking and meetup events (OD-115). Nothing is built for it now, and a design that would shut it out goes to the Dev Manager first.
> ```

**Words 9, §8, a new server slice:**

> ```
> SV2-L counts the date alone.
> ```
> ```
> SV2-L counts the date alone.
> - **SV2-S,** sign-up's server part (1.25; OD-114), before AC2. "Looking for" gets its four main answers, and orientation its list. Each main answer has a preset, ready-made priorities over the ten categories, kept as a setting. The save of a member's first answer also sets its preset, and starts them with people who look for the same thing. What a member has chosen themselves is never overwritten. A profile shows without a few words about its owner. SV3-P's tables, order and zero rule stay as they are.
> ```

**Words 10, §8, AC2:**

> ```
> - **AC2,** onboarding to a visible profile.
> ```
> ```
> - **AC2,** onboarding to a visible profile, by the sign-up of OD-114 (1.25).
> ```

**Words 11, §8, AC3:**

> ```
> with the connection view, SV3-P's preference screen, and the ranking and provenance ADR that P05 owed, which records SV3-P's ranking.
> ```
> ```
> with the connection view, in which a person can look at a match in the other ways too (1.25; OD-115), SV3-P's preference screen, which opens on the member's preset, and the ranking and provenance ADR that P05 owed, which records SV3-P's ranking.
> ```

**Words 12, §8, stage 1:**

> ```
>   - AC1 to AC3;
> ```
> ```
>   - sign-up's server part, SV2-S (1.25; OD-114), before AC2, so that AC2's sign-up is built on the server's final rule;
>   - AC1 to AC3;
> ```

**Words 13, §8, stage 3:**

> ```
> Then P07.1 (the policies and the operator's duties), P08.3 (the paid plan),
> ```
> ```
> Then P07.1 (the policies and the operator's duties), P07.4 (the live selfie at launch; 1.25, OD-113), P08.3 (the paid plan),
> ```

**Words 14, §10, a new decision after D10:**

> ```
> the outgoing Dev Manager creates its successor at Nathan's direction (OD-35; the charter) |
> ```
> ```
> the outgoing Dev Manager creates its successor at Nathan's direction (OD-35; the charter) |
> | D11 | Glow is a connection system, and not only a dating app: romance, friendship, professional connections and creative collaboration in one app, with one profile and one interface. Local networking and meetup events are a later use | Owner direction, 26 December 2026 (OD-115) |
> ```

**Words 15, §10, A05:**

> ```
> The third, on retention and the moderation and support operators, goes to him before P07's brief |
> ```
> ```
> The third, on retention and the moderation and support operators, goes to him before P07's brief. On 26 December 2026 he also set the photo limits (OD-113) and orientation's list (OD-114) |
> ```

**Words 16, the revision history, at the end of the file, after an empty line.**

> ```
> 1.25 — what Glow is, and its sign-up, after Nathan's directions of 26 December 2026 in Dev Manager 10's session: *"I am very adamant on the intention of Glow being not just a dating app, but a connection system."* (OD-115); and *"approve all"*, to the Dev Manager's draft of the presets and its four recommendations on sign-up (OD-114). In the Dev Manager's words.
>
> - §1: Glow is a connection system, with four kinds of connection in one app and one interface. Local networking and meetup events are named as a later use.
> - §8: SV2-S, sign-up's server part, is new and comes before AC2. AC2 and AC3 name what the two directions add to them. P07.4, the live selfie at launch (OD-113), joins stage 3.
> - §10: D11 records what Glow is. A05 names the photo limits and orientation's list as answered.
>
> **The product's scope changes, by Nathan's direction. No phase's acceptance changes.** No D08 authority, source or contract, or HDE boundary changes. The presets are the app's own: HDE's canon uses the same word for a scoring profile inside the engine, and nothing here touches that. Affected tasks: SV2-S and P07.4 (new), AC2, AC3, P07.1, P08 and P09.
> ```

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**Words 17, the Outcome:**

> ```
> 1. **They can finish their profile on the real server:** consent and age, birth details, name and words, area and a photo.
> ```
> ```
> 1. **They can sign up on the real server, as OD-114 has it:** age and consent, what they are looking for, who they are, whom they would like to meet, birth details, area and a photo.
> ```

**Words 18, what the code has today:**

> ```
> - **The proof already walks it by requests** (`composed_cases.py`, `_arrive`)
> ```
> ```
> - **SV2-S changes this first** (PF01 1.25, §8; OD-114): four answers to "looking for", with a preset for each; orientation's list; whom a person starts with; and a profile that shows without words. These bullets, and each line of code cited below, are read again once it is merged.
> - **The proof already walks it by requests** (`composed_cases.py`, `_arrive`)
> ```

**Words 19, D1, the count:**

> ```
> The screens before an account, the six steps, and the page that waits.
> ```
> ```
> The screens before an account, the seven steps, and the page that waits.
> ```

**Words 20, D3, the step:**

> ```
> - **The step is the first of these that the server says is missing:** the adult check and consent, one step; birth details; name, words, gender and "looking for"; area; photo. A person who stops and comes back is at the right one, on any phone. One step that the server never asks for stands between the area and the photo (D11).
> ```
> ```
> - **The step is the first of these that is open, by what the server holds:** the adult check and consent, one step; what they are looking for, name and gender; the two private questions; whom they would like to meet; birth details; area; photo. The server reports five of them as missing. The two private questions and whom they would like to meet it never asks for, and D11 says when each is open. A person who stops and comes back is at the right one, on any phone.
> ```

**Words 21, D11, the heading:**

> ```
> ### D11 — The profile, and what waits until later
> ```
> ```
> ### D11 — The seven steps of sign-up, and what waits until later
> ```

**Words 22, D11, the seven steps:**

> ```
> - **Five of the six steps ask only for what the server needs:** age and consent; birth details; name, words, gender and "looking for"; area; photo. Each says where the person is, and has a way back (the interface standard, section 2). The third sends three commands in this order: the profile, then gender, then "looking for", since the server takes no field before the profile.
> ```
> ```
> - **Sign-up has seven steps** (OD-114), in this order: (1) birth date and consent; (2) what they are looking for; (3) name and gender, and for whoever looks for romance the two private questions; (4) whom they would like to meet; (5) birth time and place; (6) area; (7) photo. Each says where the person is, and has a way back (the interface standard, section 2).
> - **What they are looking for has four answers,** and the person picks one: a romantic relationship, friendship, a professional connection or creative collaboration. The catalog gives them, in its order. The screen says that the answer sets whom Glow puts first, that they will see people who look for the same thing, and that all of it can change later. **It names none of the ten categories.** The answer waits in the form's memory until step 3 is saved, since the server takes no field before the profile. The app then sends the profile, without words, then "looking for", then gender. **The server sets the preset, and whom the person starts with, in the save of "looking for"** (SV2-S). The app sends neither.
> - **The two private questions are sexual orientation and relationship status,** on a page of their own, for whoever looks for romance. The page shows the sensitive-fields consent first, as the server has it, and sends no answer before that consent is accepted. Each question can be left open, and one press skips the whole page. The page is open while neither question is answered and the person has not yet said whom they would like to meet. Whoever looks for something else is not asked.
> ```

**Words 23, D11, whom they would like to meet:**

> ```
> - **One step is there for the person, between the area and the photo: whom they want to see,** by gender and by age.
> ```
> ```
> - **Step 4 is there for the person: whom they would like to meet,** by gender and by age.
> ```

**Words 24, D11, what that step saves:**

> ```
> One press goes on, and saves what the step shows: the genders first, then the ages.
> ```
> ```
> One press goes on, and saves what the step shows: the ages first, then the genders, so that an interruption leaves the step open.
> ```

**Words 25, D11, when that step is open:**

> ```
>   - It opens while the server's preferences are still as the profile's first save made them (version 1), so the app keeps no mark of its own.
> ```
> ```
>   - It is open until the person has chosen the genders, everyone included. The server says so from SV2-S on, and the app keeps no mark of its own. The version of the preferences does not show it, since the save of "looking for" moves that version too.
> ```

**Words 26, D11, what comes after:**

> ```
> - **Orientation, relationship status, their "show me" sets, own words and the distance come after,** on the member's page. The last page of the path offers them once. Two of them need a second consent.
> ```
> ```
> - **Everything else comes after,** on the member's page: a few words about themselves; a second answer to what they are looking for; the finer answers for romance (long-term, short-term, casual, still figuring it out); own words; the other "show me" sets; and the distance. The last page of the path offers them once. Whoever skipped the two private questions, or was not asked, finds them there.
> ```

**Words 27, D11, the brand's flow:**

> ```
> - **The brand's flow has all its preferences before the end.** This one takes the two that matter from the first day.
> ```
> ```
> - **The brand's flow changes with this,** in its order and by the new questions (D15).
> ```

**Words 28, D11, the number one:**

> ```
> - **Sign-up does not ask for a number one category.** The recommendation of SV3-P (DM-122): nothing waits for it, and AC3's screen offers it. **It is Nathan's to decide,** after the Dev Manager's read.
> ```
> ```
> - **Sign-up asks for no number one category, and gives one:** the preset's (OD-114). The ten categories, and a mix of one's own, are on AC3's screen.
> ```

**Words 29, D12, a list that is empty:**

> ```
> A field whose list is empty is not shown, as orientation's is today.
> ```
> ```
> A field whose list is empty is not shown, as orientation's was before SV2-S.
> ```

**Words 30, D12, the switches:**

> ```
> The other three have one, which is off until the person turns it on.
> ```
> ```
> The other three have one, which is off until the person turns it on. At sign-up the page says in a line that the answer does not show on the profile, and the switch is on the member's page.
> ```

**Words 31, D15, what the brand draws first:**

> ```
> - **Two screens are not in the brand's standard yet:** the home area (AC2-B), and the consent for the two private fields (AC2-C). PF01 §8 has the brand add such a screen in `glow-docs` first. AC2-A builds no screen and waits for nothing. AC2-B's prompt waits for the first and AC2-C's for the second, so the manager asks Nathan now to start both with the brand.
> ```
> ```
> - **The brand draws the new sign-up first** (PF01 §8): what they are looking for; the two private questions with their consent; the home area; and the new order of the steps. Its standard has none of the four today, so the manager asks Nathan once, for all of them, with what AC3 needs (the carried-items file, "Carried to AC3"). AC2-B's prompt waits for them. AC2-A builds no screen, and waits for SV2-S alone.
> ```

**Words 32, AC2-A, check 2:**

> ```
> 2. After each of the six steps, a new client on the same account is at the right next one. Whoever went on from the step on whom they want to see is not asked it again.
> ```
> ```
> 2. After each of the seven steps, a new client on the same account is at the right next one. The run takes one person through romance, with the two private questions, and one through friendship, without them, and the server's reads show each one's preset. Whoever went on from the step on whom they would like to meet is asked neither that nor the private questions again.
> ```

**Words 33, AC2-B, check 1:**

> ```
> welcome, how it works, sign-up, the code, the six steps, the waiting page, and a profile that is ready.
> ```
> ```
> welcome, how it works, sign-up, the code, the seven steps, the waiting page, and a profile that is ready.
> ```

**Words 34, AC2-B, a new check 9:**

> ```
> as AC1-B's check 14 has it, with the focus on the title and on an error.
> ```
> ```
> as AC1-B's check 14 has it, with the focus on the title and on an error.
> 9. Each of the four answers is walked once, and romance twice: with the two private questions answered, and with the page skipped. No orientation and no relationship status is sent before its consent is accepted, by a test on the requests. No page of sign-up names one of the ten categories.
> ```

**Words 35, the carried entries, the number one:**

> ```
> | Whether sign-up asks for a number one category | D11: Nathan, after DM-130 |
> ```
> ```
> | Whether sign-up asks for a number one category | Answered by OD-114: the preset gives one (D11) |
> ```

**Words 36, the carried entries, the notice:**

> ```
> | OD-64's notice on each "show me" screen | D12, AC2-C |
> ```
> ```
> | OD-64's notice on each "show me" screen | D11, AC2-B; D12, AC2-C |
> ```

**Words 37, AC2-B's review:**

> ```
> a step that cannot be left, and a word that promises more than the server does.
> ```
> ```
> a step that cannot be left, a private answer that is sent before its consent or that the page makes look required, and a word that promises more than the server does.
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**Words 38, the question on the number one, in "Carried to AC2's brief":**

> ```
> - **From SV3-P (OD-102; DM-122), a question for Nathan:** whether sign-up asks for a number one category. Glow Story says that every user chooses one. Until a member has one, the zero rule never touches them. Recommended: not at sign-up, since nothing waits for it; the priorities screen (AC3) offers it.
> ```
> ```
> - **From SV3-P (OD-102; DM-122), answered by OD-114** (26 December 2026): sign-up asks for no number one category, and gives one. The answer to what a person is looking for sets a preset, whose first category is their number one until they change it on the priorities screen (AC3).
> ```

**Words 39, a new section, for SV2-S:**

> ```
> ## Carried from SV2-L's exact-head review (24 December 2026; the lines are as at `23c7429`)
> ```
> ```
> ## Carried to SV2-S's brief (sign-up's server part; OD-114, 26 December 2026)
>
> Built before AC2, as a sealed slice, by SV2's and SV3-P's rules. The brief comes to the Dev Manager first (D-07). Nathan's words, and what he approved, are in [the Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-direction-connection-system-and-sign-up.md).
>
> - **"Looking for" has four main answers:** a romantic relationship, friendship, a professional connection, creative collaboration. `new-friends` is retired, since friendship takes its place. `long-term`, `short-term`, `casual` and `figuring-it-out` stay as finer answers for romance. Sign-up does not ask them, and the server takes one only beside the main one.
> - **Orientation's list:** straight, gay, lesbian, bisexual, pansexual, asexual, demisexual, queer, questioning, in that order. One pick and the member's own words, as now.
> - **The presets are a setting of their own** (OD-60's pattern): one for each main answer, holding all ten categories, checked whole before anything is written, and served with the catalog. **A preset never holds a 0,** as a fixed limit in code, so that no answer hides anybody by itself. At launch the category that comes first has the importance 100 and the three raised with it 75, each of the four with the level 100. The other six have the starting importance and no level, so they do not count. In the code the setting is not called a preset: HDE's canon uses that word for a scoring profile inside the engine.
> - **One save does it all.** The save of a member's first "looking for" also writes the preset as their priorities, and makes their "show me" set for that field equal to their own answers, in the same transaction. So no interruption leaves anybody shown to people who look for something else.
> - **What a member chose is never overwritten.** Both follow a later change of the answer only while they stand as Glow set them. With two answers the set holds both, and the preset is the first one's. What the server writes by itself uses none of the day's changes of the priorities.
> - **The member's own reads say which is which:** for each "show me" set, whether the member chose it, everyone included; and for the priorities, whether they are a preset, and whose. AC2 opens its step on whom they would like to meet by the first. AC3's screens use both.
> - **A profile shows without words about its owner.** Today they are a requirement (`requirements.py`, `missing`), clearing them takes a profile out of sight (`operations.py`, `save_profile`; `recompute.py`), and a candidate's `summary` is never empty (the contract's `CandidateProfile`; `production-contracts.md`). A card with none leaves the place out.
> - **What stays as it is:** SV3-P's tables, its order and the zero rule; HDE and its port; and OD-64's limits, so "looking for" still has none.
> - **What the brief settles:** how the server ties a finer answer to its main one; and what a new version of a preset does for members who still hold the old one. Recommended for the second: nothing, until they change their answer.
>
> ## Carried from SV2-L's exact-head review (24 December 2026; the lines are as at `23c7429`)
> ```

**Words 40, the priorities screen, in "Carried to AC3":**

> ```
> Before AC3 is briefed, the brand's process adds what is newer: the level a member would like, and that a 0 hides both ways.
> ```
> ```
> Before AC3 is briefed, the brand's process adds what is newer: the level a member would like, that a 0 hides both ways, and the presets of OD-114. **The screen opens on the member's preset,** says which answer set it, and lets them change it from there. **A 0 on a preset's first category hides nearly everyone who gave that answer,** since all of them start with it as their number one. So the screen says that before it saves.
> ```

**Words 41, one interface, in "Carried to AC3":**

> ```
> - **From SV4's brief (DM-96; AG17):** the real client shows a read-only conversation
> ```
> ```
> - **From OD-115 (26 December 2026): one interface for every kind of connection.** Nathan: *"You choose your resonance and you see how you match with someone mostly, but you can also see how you match with them in other ways."* The Dev Manager's reading, for the brand to draw first and Nathan to see before it is built:
>   - the connection view leads with the person's own choice. In the same view they can put another kind of connection first, by the categories of its preset. The ten lines stay the same ten: no score, no total and no second profile (the brand's rules CV-2 and CV-10);
>   - the pages where people are shown say what they are set to, and a person can add another kind there, without leaving the page. A person is shown to others by the same rule, both ways (OD-60);
>   - no switch turns the whole app from one kind of connection to another.
> - **From SV4's brief (DM-96; AG17):** the real client shows a read-only conversation
> ```

**Words 42, the console, in "Carried to P07":**

> ```
> the four two-way lists (gender, orientation, looking for, relationship status) and whether members can narrow by each;
> ```
> ```
> the four two-way lists (gender, orientation, looking for, relationship status) and whether members can narrow by each; the presets of OD-114, one for each main answer to "looking for";
> ```

**Words 43, orientation's list, in "Carried to P07":**

> ```
> two launch values OD-60 does not give, each with a recommendation in OD-32's form. **The orientation list** ships empty, so orientation matches nothing until it has values, though Nathan said orientation "DOES need to be used for matching" (OD-60). **The distance choices** ship as `anywhere` only;
> ```
> ```
> two launch values OD-60 does not give. **The orientation list is set** (OD-114, 26 December 2026), and SV2-S puts it in. **The distance choices** go to Nathan with a recommendation in OD-32's form. They ship as `anywhere` only;
> ```

**Words 44, the priorities, in "Carried to P08":**

> ```
> The consents' final wording names them, and says that other people can work out what a member puts first and what they set to 0.
> ```
> ```
> The consents' final wording names them, and says that other people can work out what a member puts first and what they set to 0. It also says that Glow sets a person's first priorities from what they are looking for (OD-114). Until the person changes them, they say nothing that "looking for" does not show already.
> ```

**Words 45, what Glow is, in "Carried to P09":**

> ```
> - **From AC1's brief** (its D11; DM-126), **for P09.3:** the server's log says
> ```
> ```
> - **From OD-115 (26 December 2026), for P09.3 and P07.1:** the store listing, the site and the policies say what Glow is: a connection system, for romance, friendship, professional connections and creative collaboration. The matrix's rules for dating services stay, since romance is one of the four. P07.1 reads their definitions again with all four in mind, and P09.3 chooses the stores' categories (AP-04, GP-11, GP-18).
> - **From AC1's brief** (its D11; DM-126), **for P09.3:** the server's log says
> ```

**Words 46, a new section, for the later use:**

> ```
> ## Carried to an EU launch (OD-55)
> ```
> ```
> ## Carried to a later use, after launch: local networking and meetup events (OD-115)
>
> - **Nathan, 26 December 2026:** *"In fact, a later use case, once it's refined, will be to connect people for local networking and meetup events."* Nothing is built for it before launch, and no launch item grows for it. **What it would meet today,** for whoever writes its brief: chat is between two matched people; a member's place is a census area, and Glow keeps no exact place (OD-60); and the requirements matrix has no row on events where strangers meet. A design that would shut this use out goes to the Dev Manager first.
>
> ## Carried to an EU launch (OD-55)
> ```

**Words 47, the live selfie's place:**

> ```
> an item of its own in stage 3, beside P07.1. PF01's next revision adds it to the order.
> ```
> ```
> an item of its own, P07.4, in stage 3 beside P07.1 (PF01 1.25, §8).
> ```

### The next manager's start prompt, `docs/planning/start-prompts/next-manager.md`

**Words 48, what Glow is:**

> ```
> the Claude implementation manager for Nathan Amthor's Glow dating app: repository
> ```
> ```
> the Claude implementation manager for Nathan Amthor's Glow app, a connection system and not only a dating app (OD-115): repository
> ```

### The Dev Manager's start prompt, `docs/planning/start-prompts/dev-manager.md`

**Words 49, what Glow is:**

> ```
> the Dev Manager for the Glow dating app, repository
> ```
> ```
> the Dev Manager for the Glow app, a connection system and not only a dating app (OD-115), repository
> ```

## 8. What I read and ran

- **The repository** at `216bd748`: PF01 §1, §7, §8, §10 and its history; AC2's brief, SV3-P's and SV4's D7; the owner directions from OD-60 on; the carried items; `profile_settings.py`, `profile_fields.py`, `priorities.py`, `requirements.py`, `operations.py`, `predicates.py` and the contract's profile parts; and the matrix's rows on dating services.
- **`glow-docs`** at `7ddf4e1`: Glow Story; the brand's interface standard, foundation, decisions and copy drafts; HDE's PF01, §7 and §8.
- **HDE's repository,** read only: no preset is written down there either.
- **The web:** Bumble's two help pages, as a search showed them on 26 December 2026. I could not open the pages themselves.
- **The words** were applied to copies by script, after those of the two notes: each old passage was found once.
- **Notion:** Nathan asked me to bring its plan up to date (OD-116). What I changed there, before and after, is in `2026-12-26-notion-plan-update.md`, beside this note.
- **Nothing was called:** no provider, account, database, Railway or HDE. No secret was read.

Status: complete
