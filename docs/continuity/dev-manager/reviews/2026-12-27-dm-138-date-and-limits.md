# DM-138: a birth date under 18 waits for no limit

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 27 December 2026, for App Manager 18. Nathan carries it.
- **Read at:** `2aa204779595122319fb5787755170c02639581e` of `claude/practical-maxwell-nw906f`. The code is `main`'s, `80d711882cbb2d956eaf1b222817db077eb4e98a`.
- **N3 comes from me.** BX4 had the change limits join `needs`, "one word each". That was my own addition to C2, and I did not hold it against DM-120, which is mine too (BY1).
- **Your aim is right, and the form can be simpler:** each kind of change names what it can go out without. Nothing of that is asked for first, and nothing of it holds the change back (BY2).
- **N1 is words,** but for every page and not for the birth details alone (BY4). **N2 is the page's rule,** and the store holds half of it as well (BY5).
- **PF02 is right,** and R25 gains a sentence (BY6).
- **AC2-B's prompt goes to Nathan with no further read of mine,** once the words are in (BY7).
- **Nothing here waits for a decision of Nathan's.**

## The answers

| Question | Answer |
|---|---|
| 1, N3's form | **The aim, yes. The form, simpler:** a word in each kind's rule, and nothing asked for before the save (BY2) |
| 1, D10's words | **Right but for two things:** a new time or place can take the last correction too, and the form stays open (BY3) |
| 2, N1 | **Words, yes, but others.** "Nothing was sent now" is not true after `stale_version`, and other changes meet the same (BY4) |
| 2, N2 | **A rule of the page, yes, both halves of it.** The store holds the first one too (BY5) |
| 3, PF02 | **The place and both counts are right.** R25 gains the condition (BY6) |
| 4, AC2-B's prompt | **Yes, with no further read** (BY7) |

## 1. N3

**BY1. The fault is as you say, and I brought it.** To merge with it known was right: nothing is served, and no page can send a date yet. I tried it on copies of `80d71188`, on the stand-in, with the change limits unreadable in two ways: the reading is refused, or it gets no answer. Your form is built as I read your words.

| With the limits unreadable | `main` | Your form | The simpler one (BY2) |
|---|---|---|---|
| A date under 18, at the age check and among the details | Nothing is sent, and the pass stays | It goes out, and the pass ends | The same |
| A passing date, and a new time | Nothing is sent | Saved | Saved |
| A new member's first date | Nothing is sent: sign-up stops at its first step | Saved | Saved |
| 300 random runs, and each date under 18 in them that met a pass | 106, and none of them ended it | 46, and each ended it | 40, and each ended it |
| What is asked for before the save | The limits | The limits, for up to 35 seconds (`transport.ts`, `ANSWER_LIMIT_MS`) | Nothing |

- **A broken list is enough.** The server reads the lists together with the limits (`operations.py`, `read`), so one broken setting among the lists makes the limits unreadable too. The server would still judge every date then, since neither writer of a date reads the lists.
- **Where the limits' own setting is broken,** the server refuses a passing date (`policy_unresolved`), and the app says that Glow cannot do it now. That stays so, and is right.

**BY2. The form.** `needs` says two things today: what has to be held before a save, and what is read again after one. The limits belong to the second alone. So each kind of change names what it can go out without:

```ts
/** What of `needs` it can go out without. That holds back nothing, and is read again all the same. */
without?: readonly Thing[];
```

- **`change.ts`:** `without: ['limits']` for `adult_check` and for `birth_input`.
- **`member.ts`:** `lacking` leaves out what is in `without`. For N3 that is its only change. What is read after a save, after `stale_version` and after an answer that does not tell stays as BX4 has it.
- **Nothing of it is asked for before the save.** The person has pressed already, so the number can no longer help them. And where that reading gets no answer, someone under 18 would sit before a waiting page for up to 35 seconds, and can close it.
- **One test over every kind of change** holds the whole class: for each thing that a kind needs and does not name in `without`, the command made without it is another one. The only two exceptions are what D12 looks at before a "show me" save. It would have caught my mistake. On `main` it fails, and names the limits at the date and at the details, and what belongs to the point below. On my copy it passes.

On that copy, with BY5's line: nine lines more and seven fewer, in two files. All 1,067 unit tests pass, with `date.test.ts` changed in the two places that BY5 names, and so do the types and the linter. 2,520 random runs with lost answers, and 600 more with the limits unreadable, found no fault.

**One more point of the same class is on `main`.** Nathan has it first, in the message that goes with this report, and you have it from him. The same word mends it.

**BY3. D10's words.** Right but for two things. A new time or place takes a correction as a new date does (SV2-L2), so "a change may use the last one". And they say that the form stays open, since D10's next sentence closes it "with none left". They hold at the first step too (D9). AC2-B's check 5 gains the case, and D5 the rule for every change.

## 2. N1 and N2

**BY4. N1: words and no code, as you propose, but for every page.**

- **After `stale_version` something was sent,** so "nothing was sent now" is not true in every order.
- **Other changes meet the same.** I tried a name, an area, gender and the ages. Each was saved with its answer lost; then another one never arrived; then came the first again, while nothing could be read. Each time the outcome is `unread`, and the server holds what was typed.
- **One press can hold several changes** (steps 3 and 4). I had every reading fail once the first one was saved. The outcome is `unread`, and at step 4 the ages are saved, at step 3 the name. So it speaks of the change, and not of the whole press. The carried-items file says so of `in_the_way` alone, and a pair has it say so of every outcome but `saved`.

So `unread` says two things that are always true: this press did not save the change, and the app could not see what Glow holds. It becomes a row of D5's table. The comment in `outcome.ts`, "Not saved, and what the server holds could not be read", then says the same.

**BY5. N2: the page's rule, both halves.** Tried with no age state held at the press, and a date that another phone had changed meanwhile:

| The save | Today | With the store's half |
|---|---|---|
| gives no date | goes out with the new date, which the page did not show | is not sent; the date is read, and the page shows it |
| gives the old date, which the page had shown | puts the old date back and is called saved; with none left, `limit` | the same: only the page knows that the person did not change it |

- **D10 takes the page's rule whole.**
- **The store takes its half,** since that makes it simpler: in `#saving`, `shown !== undefined &&` goes. A later page can then not forget it. A date that is given goes out as today, so nothing of this holds back one under 18.
- **Two places in `date.test.ts` move with it:** the test "with nothing held at the press the save goes out with the date that is read" turns round; and the helper `elsewhere`, which saves on a phone that has read nothing, reads the age state first. The people of the journey have all read their page before they save. That is by reading: I did not run it.

## 3. PF02 and the prompt

**BY6. PF02.** The place and the counts are right, by script: 368 entries in the log, each named in PF02, and 26 and 23 in the two rows. **R25's first step speaks of a count, a state or a setting.** AM18-36 is about a condition, and its prevention says so in the log alone. By R69 a prevention stands in its rule, so the step and its check gain the condition. **The log's entry says that I approved the form without being told.** It was my own form, so one pair puts that right.

**BY7. AC2-B's prompt goes to Nathan with no further read of mine,** once section 4's words are in, if it holds these:

- **The mending comes first, as a commit of its own:** BY2, BY5's line, and the comments.
- **Its cases:** each row of BY1's table but the last two, both ways, seen to fail before; the first row of BY5's; and the one test over every kind.
- **BY5's two places in `date.test.ts`,** by name, as expected to change.
- **What says the old rule today:** the comment on `needs` in `change.ts`; the one on `unread` in `outcome.ts`; and lines 101 and 102 of the app's README.
- **The owned paths.** The brief leaves out the store's files, and `context.tsx`, which the carried-items file has AC2-B change. A pair puts them in.

The read before AC2-B's merge stays (D-07).

**The order from here:** the words of section 4, by script, with your next commit; what Nathan's message adds; AC2-B's prompt.

## 4. The words

Each old passage occurs once in its file at `2aa20477`. The pairs can go in in this order.

### AC2's brief, `docs/planning/ac2-onboarding-to-a-visible-profile.md`

**BY2, what can hold a change back (D5):**

> ```
> - **After an answer that is no success,** with D3's rule beside it
> ```
> ```
> - **Only what a change is made from can hold it back,** or what is looked at before it goes out (D12). What is only shown beside it, or read again after it, is not asked for first and holds back nothing: the number of corrections above all (D10).
> - **After an answer that is no success,** with D3's rule beside it
> ```

**BY4, a change whose reading failed (D5's table):**

> ```
> | `not_found`, on a read | Nothing is held yet: the form is empty, and the first command carries version 0 |
> ```
> ```
> | `not_found`, on a read | Nothing is held yet: the form is empty, and the first command carries version 0 |
> | What the change needs could not be read, before it went out or after `stale_version` | Says that this press did not save it, and that the app could not see what Glow holds. It never says that what was typed is not saved, since an earlier press may have saved it. Keeps the form, and offers it again |
> ```

**BY5, a page that does not have the date (D10):**

> ```
> one that gives no date, or the one that the page showed.
> ```
> ```
> one that gives no date, or the one that the page showed. **The page offers no save while no age state is held, and gives a date only where the person has changed it.** Should a save that leaves the date alone come with none held, the app reads the date and sends nothing, and the page shows it first.
> ```

**BY3, a number that cannot be read (D10):**

> ```
> also after one whose answer does not tell what came of it, and after `stale_version`.
> ```
> ```
> also after one whose answer does not tell what came of it, and after `stale_version`. **Where it cannot be read, it holds back nothing,** here or at the first step (D9): the form stays open, and the page says that it cannot tell how many are left, and that a change may use the last one. The server counts, and a date under 18 ends the adult pass whatever its limits say (SV2-L's D1; DM-120).
> ```

**BY5, AC2-B's check 3:**

> ```
> nothing goes out before the page has shown the new one, with the number of corrections left.
> ```
> ```
> nothing goes out before the page has shown the new one, with the number of corrections left. While no age state is held no save is offered, and a date is given only where the person changed it.
> ```

**BY3, AC2-B's check 5:**

> ```
> are each refused in words, and none is shown as saved.
> ```
> ```
> are each refused in words, and none is shown as saved. **A date under 18 ends the adult pass also where the change limits cannot be read,** at the first step and at "Change the date", by a test: once with a refused reading, and once with one that gets no answer.
> ```

**BY7, the owned paths of AC2-B and AC2-C:**

> ```
> new screens in `src/member/`, the files of `src/app/` that open them, `src/account/` `root.tsx`, `routes.ts`, `screens.tsx`, `copy.ts` and their tests,
> ```
> ```
> new screens in `src/member/`, and the store's files there with their tests, for the points that the carried-items file gives to each; the files of `src/app/` that open them, `src/account/` `root.tsx`, `routes.ts`, `screens.tsx`, `copy.ts`, `context.tsx` and their tests, `account.test.ts`,
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BY3, the number of corrections:**

> ```
>   - **the number of corrections has to be read before a save of the date or of the details.** Where it cannot be, the outcome is `unread` and nothing was sent;
> ```
> ```
>   - **where the number of corrections cannot be read, the form stays open, and the page says that it cannot tell how many are left** (D10; DM-138). It goes by whether the limits are held, since `trouble` says only that something could not be read;
> ```

**BY2, a date under 18:**

> ```
> C2 holds it back. The form is DM-138's;
> ```
> ```
> C2 holds it back. AC2-B's session mends this first (DM-138, BY2): each kind of change names what it can go out without, and nothing of that is asked for first or holds it back. One test goes over every kind;
> ```

**BY4, `unread`:**

> ```
>   - `unread` at the birth details says that nothing was sent now, and not that nothing is saved (N1; DM-138);
> ```
> ```
>   - **`unread` says, on every page, that this press did not save the change and that the app could not see what Glow holds** (N1; D5; DM-138). It never says that what was typed is not saved. The comment in `outcome.ts` then says the same;
> ```

**BY4, one press with several changes:**

> ```
>   - after `in_the_way` from step 4 the ages are saved already;
> ```
> ```
>   - **after any outcome but `saved`, what the same press had sent before the change that failed is saved already:** at step 4 the ages, at step 3 the name (DM-138, BY4);
> ```

**BY5, no age state held:**

> ```
> Otherwise a save can go out beside a date that the page did not show (N2; AC2-B's check 3);
> ```
> ```
> Otherwise a save can go out beside a date that the page did not show (N2; AC2-B's check 3). For a save that leaves the date alone the store holds to it too: its exception for a press with no age state held goes (`member.ts`; DM-138, BY5);
> ```

### GAPP-PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**BY6, R25's first step:**

> ```
> The brief says the same when it goes to its first read.
> ```
> ```
> The brief says the same when it goes to its first read. **A new condition before something is sent or written is such a change too:** each thing that now waits for it is listed, a date under 18 and whatever takes a profile out of sight by name.
> ```

**BY6, R25's check:**

> ```
> it says what each reader of a widened or narrowed count, state or setting now does, as the brief did at its first read;
> ```
> ```
> it says what each reader of a widened or narrowed count, state or setting now does, and what each new condition holds back, as the brief did at its first read;
> ```

**BY6, R25's line on what changed:**

> ```
> and the rule for a date under 18, whose code did not change, reads it.
> ```
> ```
> and the rule for a date under 18, whose code did not change, reads it. AM18-36 added the condition (DM-138): the number of corrections, once it had to be held before a save, held back a date under 18.
> ```

**BY6, the line on what is folded in:**

> ```
> After that read: AM18-36 into R25, a repeat (App Manager 18).
> ```
> ```
> After that read: AM18-36 into R25, a repeat, whose first step and check gain the condition; approved at `2aa2047` with the Dev Manager's words (DM-138; App Manager 18).
> ```

### The mistakes log, `docs/continuity/manager-mistakes.md`

**BY1, whose form it was (AM18-36):**

> ```
> The Dev Manager approved the form without being told, and one more question goes to them.
> ```
> ```
> The form was the Dev Manager's own (DM-137, BX4), and they had not held it against DM-120 either. One more question goes to them.
> ```

## 5. Notion

Read by ID, and right for `2aa20477`: AC2's row; Implementation Control's status, the order of what comes next, and its bullets on `main` and the branches; the Dev Manager page's row for DM-138, with the next label; and the register's copy, 118 rows of 118. I found no mismatch, and wrote nothing there.

## 6. What I read and ran

- **Read whole:** the consultation; AC2-A's record from DM-137's answer to its end; C2's difference; `member.ts`, `change.ts` and `outcome.ts`; of the brief, D3 to D13, the checks and the owned paths; what the carried-items file gives to AC2-B and AC2-C; AM18-36 with AM17-02; and PF02's R25. On the server: both writers of a birth date, and the reading of the change limits.
- **CI and GitHub:** `main`'s run 52140991506, fourteen of fourteen jobs; pull request 79, merged; none open; six branches.
- **Run in a clean environment, on copies:** the cases of BY1, BY4 and BY5; the one test of BY2; the 1,067 unit tests, the types, and the linter over `src/member` and `src/account` on the copy with BY2 and BY5; the store's 197 unit tests on a copy with your form; and the random runs.
- **The limits of that:** all of it used the stand-in server, where I had the reading fail and not the setting behind it. What the real server does with a broken setting is by reading. C2's delta review met N3 on the real one.
- **Not run:** the journey, the browser and the database suites, which I read from CI.

Status: complete
