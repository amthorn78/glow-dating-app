# Nathan's direction: the two old repositories are deprecated; and three rules from HDE's side

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 26 December 2026, for App Manager 18. Nathan carries it.
- **Consultation ID:** none. This is owner input. It uses no labels, so DM-129's still start at BP.
- **Read at:** `main` at `cdfd64d9e440cd291e361cb92686debca1ca36fb`, and `claude/practical-maxwell-nw906f` at `a73bb28a4459a1946999d25a35f58cbe719cf3dd`.
- **Nothing here waits for Nathan, and C3 (PR75) need not wait for it.** The words of section 4 can go in with your next Markdown commit. Applied as given, they need no further read.

## 1. The direction, word for word

> "those repos will never be used and should be considered deprecated"

Nathan said it in my session on 26 December 2026, while I was searching `glow-backend-v4` and `glow-frontend-v2` for section 2. I read "those repos" as these two. I stopped the search there.

**What it changes:**

1. **`glow-backend-v4` is deprecated too.** `glow-frontend-v2` has been since 19 November (OD-81).
2. **Neither is used again.** ADR 0001 kept the old backend to "reference selected contracts and validation cases", and its section "What may inform new implementation" names cases from both. That is history now. No app code was copied from either (ADR 0001), so nothing in the app changes.

**What it does not change:**

1. **Nothing is switched off or deleted by it.** PF01 §3: "Retirement is separate work." On 23 September 2026 the resource inventory recorded the old backend's Railway service with a deployment that had succeeded, made on 24 October 2025. I did not look at Railway, so I do not know whether it runs today. The Railway analysis establishes that, and proposes its retirement for Nathan's decision (OD-79).
2. **HDE's canon still names both.** That text changes only in HDE's process (D08; OD-80).

## 2. The check: does anything hold an HDE version value?

Nathan carried a message from HDE's side. HDE's release of 26 December 2026 changed two identity values: the hash of its narrative pack, and `release_id`. The message says that no compatibility result changed, and asks three questions. This repository is public, so the message's exact names and values are not quoted here.

| Question | The mobile app | The app's API | The two old repositories, their own files |
|---|---|---|---|
| Does anything call HDE's narrative route? | No | No | No |
| Does anything send or store the narrative pack's hash? | No | No | No |
| Does anything compare `release_id` with a fixed value, or keep it in configuration, a fixture or a cache key? | No | No | No |

- **The app does not call HDE yet.** Its compatibility provider can only be the fixture (`services/api/glow_api/configuration.py:29`). Both of the API's servers refuse to start where any of the six HDE names is set (`FORBIDDEN_CONNECTION_NAMES`, `services/api/glow_api/configuration_profiles.py`). The mobile app calls its own server alone (`apps/mobile/src/account/context.tsx:18`).
- **What was searched:** every file of the seven live branches, and every commit of the history, for the message's six search terms. The files were also searched for the two new values. Outside Markdown there is no match, in any file or any commit.
- **Two notes in Markdown are worth knowing:**
  - A01-R's record quotes a `release_id` of August 2026 twice, as history (lines 120 and 318). Nothing reads it, and it is not a value to copy.
  - The same record says of the later adapter "The cache key gains `release_id`" (line 310), and the carried-items file says "caching by `release_id`". None of it is built. Section 3 says what the third rule means for it.
- **The app has fields of its own named for an engine's version.** They hold made-up values alone, such as `fixture:no-engine` (`services/api/glow_discovery/policy.py:75`).
- **The old repositories, as far as I had searched them:**
  - `glow-backend-v4`, at its `main` (`1b91efd`), its last recorded deployment (`520f99a`) and its four other branches: no term, and no call to HDE.
  - `glow-frontend-v2`, at its `main` (`f0f95ca`) and its three other branches: no term in its own files. Five files of the packages committed with it (`node_modules`) matched a term. I did not open them.
  - I searched no other old repository. The app's records show no other old backend as deployed.

## 3. The three rules, for the integration

They are inputs to the later integration process, and decide no design now (OD-80, OD-104).

1. **The app sends HDE no hash of the narrative pack.** It is not a public parameter, and without it HDE uses its current text.
2. **If the app keeps narrative text, it reads that hash from each response,** and refreshes the text when the hash changes.
3. **The app never expects a fixed `release_id`.** It changes with every HDE release.

**What the third means for the app's plan.** A saved result still records the `release_id` it came with (PF01 §5). But `release_id` also changes when no result does, as it did on 26 December. Used alone as the sign that a saved result is out of date, it would discard every saved result at each release. The integration asks HDE what marks a change in results.

**One more input.** The message speaks of HDE's staging. A01-R had found no test environment (C03, P-5). The integration asks whether the app's checks may use it.

## 4. The words

Each old passage occurs once in its file at `a73bb28a`. OD-110 is the next free number there. If another row takes it first, use the next one throughout.

### The owner-direction register, `docs/continuity/owner-directions.md`

**Words 1, a new last row, after OD-109.** Replace `<commit>` with the commit that the relay message names.

> ```
> | OD-110 | 26 Dec 2026 | In Dev Manager 10's session, while it searched `glow-backend-v4` and `glow-frontend-v2` for saved HDE version values (recorded word for word in `docs/continuity/dev-manager/reviews/2026-12-26-owner-direction-old-repos-and-engine-versions.md`, `<commit>`): *"those repos will never be used and should be considered deprecated"* | In force, with OD-81. **`glow-backend-v4` is deprecated too, and neither old repository is used again:** no app work takes code, contracts or test cases from them. The Dev Manager's reading: "those repos" are the two it was searching. The direction switches nothing off and deletes nothing: the old backend's Railway service stays as it is until the Railway analysis and his decision (OD-79). HDE's canon still names both; that text changes only in HDE's process (D08; OD-80) | ADR 0001, "Later direction"; `docs/operations/resource-ownership.md`; the Railway analysis item in `docs/planning/carried-to-later-items.md` |
> ```

**Words 2, the list of directions given in the Dev Manager's session:**

> ```
> OD-101, OD-105 and OD-107; DM-25 4.2
> ```
> ```
> OD-101, OD-105, OD-107 and OD-110; DM-25 4.2
> ```

### ADR 0001, `docs/adr/0001-isolated-application-foundation.md`

**Words 3, a new section.** Insert it, followed by one blank line, immediately before the line `## Decision`, the only line that is exactly that.

> ```
> ## Later direction: `glow-backend-v4` deprecated, and neither old repository used
>
> On 26 December 2026 Nathan said of `glow-backend-v4` and `glow-frontend-v2`: *"those repos will never be used and should be considered deprecated"* (OD-110). So the old backend's disposition below, "Preserve; reference selected contracts and validation cases", is history, and so is the section "What may inform new implementation": no app work takes code, contracts or test cases from either repository. For these two, the words "not a permanent prohibition on reviewed reuse" above no longer hold. This note switches nothing off and deletes nothing. What becomes of the old backend's Railway service is for the Railway analysis and Nathan's decision (OD-79; PF01 §3, "Retirement is separate work").
> ```

### The resource inventory, `docs/operations/resource-ownership.md`

**Words 4, the old backend's row:**

> ```
> source `amthorn78/glow-backend-v4`, `main` | Preserve; no reuse, restart or retirement |
> ```
> ```
> source `amthorn78/glow-backend-v4`, `main` | Deprecated, and never used again (OD-110). No restart, redeploy, change or removal before the Railway analysis and Nathan's decision (OD-79) |
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**Words 5, the Railway analysis item:**

> ```
> So its deprecation alone does not show that `glow-backend-v4` has no caller.
> ```
> ```
> So its deprecation alone does not show that `glow-backend-v4` has no caller. **Both are deprecated and never used again** (OD-110, 26 December 2026). That settles their use, not their removal: the analysis still establishes what calls `glow-backend-v4`, and proposes its retirement for Nathan's decision. The [database audit](database-audit-2026-09-23.md) puts that retirement before any clean-up of the old tables (its cleanup proposal, step 2).
> ```

**Words 6, the later integration process:**

> ```
> and the adapter's HDE-facing design (identifier, authentication, network path, test data, caching by `release_id`).
> ```
> ```
> and the adapter's HDE-facing design (identifier, authentication, network path, test data, caching by `release_id`).
>   - **Three rules from HDE's side** ([the Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-direction-old-repos-and-engine-versions.md), 26 December 2026), as inputs that decide no design now. The app sends HDE no hash of the narrative pack: it is not a public parameter, and without it HDE uses its current text. If the app keeps narrative text, it reads that hash from each response, and refreshes the text when the hash changes. The app never expects a fixed `release_id`: it changes with every HDE release.
>   - **What the third rule means for "caching by `release_id`":** a saved result records the `release_id` it came with (PF01 §5). But `release_id` also changes when no result does. Used alone as the sign that a saved result is out of date, it would discard every one at each release. The integration asks HDE what marks a change in results.
>   - **HDE's staging:** the same message speaks of a staging deployment. A01-R had found no test environment (C03, P-5), so the integration asks whether the app's checks may use it.
> ```

## 5. No change needed

- **PF01 §3:** its table is a dated inventory (23 September 2026), and the reuse assessment that it asks for is done (P01.1). Its rule on retirement already covers what the direction leaves open.
- **PF01 §5 and the contract request:** cache keys include "input/engine/contract versions". The rule stands. Which HDE value stands for the engine's version is for the integration.
- **PF01 §10, A02:** "the legacy disposition is the Railway analysis" is still right.
- **A01-R's record and the September database records** are dated evidence. Words 5 and 6 carry what is new.
- **`configuration_profiles.py`** lists the old backend's service among those the app must never target. That safeguard stays.

## 6. The manager's own records, in your own words

- **The review log:** this note as owner input, as OD-81's was, and in Dev Manager 10's Sessions row.
- **The current handoff:** OD-110 beside OD-81 in its standing context.
- **Notion:** the register copy gains OD-110 (OD-26). A01's row gains the message's exact names, which the relay message gives. They belong in Notion only.

## 7. Checks

- **Environment, names only:** none of `DATABASE_URL`, `HD_API_KEY`, `GEO_API_KEY`, `STREAM_APP_ID`, `STREAM_API_KEY` and `STREAM_API_SECRET` is set.
- **No calls** to HDE, Railway, a database, Stream, Cloudflare or TypeSafe. GitHub, for the two old repositories, was read only.
- **Notion, read only:** Implementation Control was searched for the two repositories' names, not read whole. It names only `glow-frontend-v2`, as deprecated, and that is right. The Work Register's rows P01.1, A01, A01-R, A02, A03 and A07 were read: P01.1 and A03 are the history of finished items, and the others need no correction. The register copy ends at OD-109, as the repository does.
- **The words:** each old passage was found once at `a73bb28a`, and each new one once after the change (checked by script, and read back from this file).
- **One thing was run,** on files exported at `a73bb28a`, with an empty environment and made-up settings: the start-up check of both servers refused each of the six HDE names. No test suite was run, since nothing here changes code.

Status: complete
