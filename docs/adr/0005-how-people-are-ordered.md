# ADR 0005: How people are ordered, and where a band comes from

Date: 2027-01-01
Status: Accepted. Written by App Manager 21 with AC3-A ([AC3's brief](../planning/ac3-discovery-to-conversation.md), D18), and approved by the Dev Manager (DM-159). It decides nothing new. It brings together what Nathan decided (OD-87, OD-102, OD-104, OD-115) and what the Dev Manager settled (DM-61, DM-122, DM-123, DM-157).
Work items: AC3-A, and before it SV3 and SV3-P. P05 owed this record (the [M09 record](../testing/evidence/2026-11-18-m09-project-status-review.md), H-04).

## Context

Two lists show a member other people: **Recommended** (`recommendations` in the code) and **Explore** (`discovery`, which the older documents call broader discovery). Who stands at the top of them meets more people than somebody who never gets there. So what puts a person there has to be written down in one place, and so does what never does.

One app serves romance, friendship, professional connections and creative collaboration (OD-115). Both lists work the same way for all four.

The ten bands are made up until HDE's own arrive with the integration (OD-104).

## Decision

**1. First, who may be there at all.** No order changes that, and no order is asked for somebody who may not.
- Both members are visible, adult and under the consent in force, and neither blocks the other. **Whom each wants to see holds both ways,** and so does age, while the setting says so, as it does at launch. **Distance goes one way:** it is the looking member's own choice, so somebody who looks only nearby can still be shown to people farther off ([SV3's brief](../planning/sv3-eligibility-discovery-interactions.md), D3 to D5). Whoever the member has already liked or passed, or matched with, is not shown again. A pass can end, where staff have switched undo or resurfacing on.
- **The zero rule** (OD-102): when one of two members has set a category to 0, and it is the other's number one, neither sees the other. It reads the two members' own settings and no band.
- Each page asks all of it again, and so does a like.

**2. Then a draw.** Up to 100 of those people are drawn at random for each new list (DM-61, K2). Nothing of a person makes the draw likelier to take them.

**3. Recommended goes by the member's own fit.**
- The fit adds up, over the categories to which the member gave a level: how much the category matters to them, times how many bands apart the pair and that level are (Cool, Open, Warm, Glow). The lowest comes first ([SV3-P's brief](../planning/sv3-p-discovery-priorities.md), D2).
- People with one fit stand in a keyed order: of the member, the UTC day, whether the ranking is on, their ten priorities as they are held, and the person (D5 there). A member who has set nothing has that order alone.
- **The cut comes last.** Of everybody drawn the list keeps the first 20. The number is a setting, `discovery.recommended`, from 5 to 100.

**4. Explore has the rest, in an order of its own for the day:** a keyed order of the list's name, the member, the UTC day and the person. It goes neither by the member's priorities nor by any band. So the others keep their places through each like and pass of a day.

**5. What never orders anybody:**
- what the other person set, but for the zero rule, which hides and does not order;
- how many likes, passes, matches or messages anybody has, how long they have been here, or when they were last active;
- their photos, words, age, area or distance, once they may be shown at all;
- money: nobody can buy a place today;
- a person on the staff. Staff can switch the ranking or the zero rule off and publish another number, for everybody at once and within limits in the code. Each publication has its version, its reason and a line in the audit. None names a member.

**6. Where a band comes from, and what is kept of it.**
- From the compatibility port, asked with the two members' chart references. Today the app's own stand-in answers, in development and test alone. It makes the ten bands up, by a hash of the two references, and each card names their source, `fixture`.
- Recommended asks for everybody drawn, before its order. One pair that is pending or unavailable makes the whole list so, and one that is unsupported is left out of it. On every other page Glow asks for the people on that page alone, after the page's transaction has ended, and one that is not ready keeps its place and says so.
- A card names the ten bands. It never gives a number, a fit, a place or a reason.
- **No band and no fit is stored or logged.** A list keeps only who stands where, and is good for 30 minutes.

## Why the keys

- **Nobody is last for good,** since each day has another order.
- **Asking again shows nothing new.** With a new draw for each list, somebody who asks often would see who never changes places, and so where one fit ends and the next begins (DM-122).
- **The two lists share no key,** and no two sets of priorities do. In one order, two lists with different fits would show where a fit ends (DM-123).
- **While a card names the bands, all this hides little,** since whoever sees them can work out their own fit with that person. It stays as it is, because the integration may decide that members do not see the bands.

## Limits

- **With more than 100 people left for a member, the best for them can be outside the draw,** and each new list draws others, so its best 20 change too (the [P11 plan](../testing/p11-deferred-acceptance.md), "Recommendations from a random 100").
- **With 20 people or fewer, Explore is empty while Recommended's list is good.** It then says that everybody who fits is in Recommended. Once that list has run out, or a like, a pass or a save of the member's own has made it old, Explore alone would hold them all. So the app reads Recommended first ([AC3's brief](../planning/ac3-discovery-to-conversation.md), D6).
- **The bands' cut holds only while HDE keeps its mix.** If HDE changes it, staff switch the ranking off at once, and the code follows.
- **What the law calls such a list** is for counsel (the carried items, "Carried to P09", on UST-37 and UST-38).

## What waits for the integration

HDE decides it (OD-80, OD-104): whether members may see the bands at all, and the lines that go with them; whether fewer than ten can come; what marks a result as out of date; what is kept, and for how long; what a page may cost in pair reads; and what stands in the key for the member's own chart and for HDE's mix (the carried items, "Carried to P11B").

## Revisit when

- HDE's contract is there, or HDE changes its mix;
- members are not to see the bands: the keys and the cut at 20 are then read again for what they give away;
- many members regularly have more than 100 people left;
- anything else is to have a say in who stands where, a paid plan above all. That is Nathan's to decide, and this record changes first.
