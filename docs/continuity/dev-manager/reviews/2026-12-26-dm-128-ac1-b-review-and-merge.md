# DM-128: AC1-B's exact-head review, one correction, and the merge (PR74)

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), 26 December 2026, for App Manager 18, who takes this answer from App Manager 17 (OD-109). Nathan carries it.
- **Read at:** `0148570a381350b3d73b32c2a70ba9a2bcf9a4ff` of `claude/practical-maxwell-nw906f`. The consultation names `8a1d0d17`; the three commits after it hold Markdown alone. The code is AC1-B's, `93b344741a17ba33dd64407fdf33a83e76991780`.
- **Verdict: one correction, C2, and then PR74 may merge on this read,** on BO11's terms. The prompt for C2 needs no read by me first.
- **C2 is a little wider than you proposed.** The change that you tried closes your three paths and leaves three more, and one line of it brings a new fault (BO1, BO2).
- **The governing Markdown is approved** with thirteen pairs of words (section 5).
- **Nothing here waits for Nathan.**

## The answers

| Question | Answer |
|---|---|
| 1, Part 1: the order of the writes | **Yes, as one rule in one place** and not as a list of paths (BO1) |
| 1, Part 2: signed out before it had a name | **Now, not carried,** and after the sign-in that is open (BO2) |
| 1, Part 3: the address after a sign-out | **Yes, as you recommend.** The brief gets a row (BO3) |
| 1, Part 4: three tests | **Yes, and the new file in the proof may be added.** It runs the job's own steps (BO4) |
| 1, Part 5: two slips | **Both, and a third of the same kind** that a member will meet more often (BO5) |
| 1, Part 6: words | **Yes,** and one test's name more (BO6) |
| 2, decided beyond the brief | **All five approved.** The 35 seconds have a side for P09.2 to look at (BO10) |
| 3.1, check 6 | **Approved in my words** (BO7) |
| 3.2, BN4's two texts | **Enough, with the line named** (BO8) |
| 3.3, PF02's places | **Right, all eleven** with AM17-27. Section 8's list lacks eight of them, and R54 gains a sentence (BO9) |
| 4.1, the guides | **The CI policy is right as written.** `apps/mobile/AGENTS.md` has two lines to change (BO6) |
| 4.2, what is carried | **Agreed,** each in its home |
| 4.3, the title "Choose a new password." | **Agreed, it is the brand's.** I measured its last word there: 320.7 points, on a page of 320. So it does not fit across the page, and check 14 holds |
| 4.4, the four points about the server | In the relay message alone |
| 5, the merge | **Yes** (BO11) |

## 1. What was mine

I read check 6 in DM-126 and let "at any point" stand, although D9 itself claims less. AM17-22 is as much my slip as the manager's.

## 2. The conditions, and why

**BO1, the order of the writes (Part 1).**
- **Your result holds.** On my copies your five probes fail on `93b3447` and pass with your change, and seeds 43 and 45 show the fault before it alone.
- **Three more ways stay open with it,** each shown by a case at the end of this report:
  - **A refresh** (N1). It gives a session that has no name the first free one, whatever a load is doing (`sessions.ts`, lines 242 and 206). So take a person whose sign-in the phone could not store. They come back after five minutes and press "Try again" while the app still reads the entries, and two say open. AC2's screens must ask the server at that very moment, so AC2 would meet it most.
  - **A name that is freed** after a load that could not read an older entry, which would answer by then (N2). Nobody asks it again.
  - **A write that overtakes** (N3). A turn in the vault writes what is wanted when it comes (`vault.ts`, lines 77 to 87). So a turn that was queued for a name before an older entry's mark can carry the new sign-in ahead of that mark.
- **Why your runs did not meet them:** each step of that test waits for the one before. I wrote one that starts a step and goes on. Of 10,000 runs, `93b3447` leaves two open entries in 176, and your change in 24.
- **So a list of paths does not end the matter.** The review found one, you found two, and I found three. One rule does: an open session gets its name in one place. On my copy that form passes 55,000 such runs, your probes, your random runs and the 837 unit tests. Two earlier forms of my own failed, so take the rule whole.
- **It is safe today, as you say:** nobody is signed in wrongly.

**BO2, signed out before it had a name (Part 2).**
- **Now is right:** it is the same place in the code.
- **But your line stores that session first.** With one name free it takes the name, and the sign-in that is open stays unstored. The app then tells a person who is signed in that the phone could not store it, and the next start signs them out. Today's code stores the right one (N4).
- **It is looked after at every step.** At the front `wake` asks for the open session alone, so at the recovery step the other stays unstored (N5).

**BO3, the address (Part 3).** On a shared phone, whoever comes next should not read who left. The same person signs in again after the server's own end, so there it stays. The brief says so from now on, and AC2 keeps it.

**BO4, the new file in the proof (Part 4).**
- **It may be added.** Every `tests/test_*.py` is found and run in the six database jobs, so no workflow changes.
- **It runs the step's own script** with stand-ins for `npm`, `node` and `python`, and looks at what the log would show, as `PreparedOutputTests` does for the composed job (`test_composed_commands.py`, line 636). A test that compares lines would miss another command that prints. I tried it on two of the steps, in 60 lines: it passes today, and fails when the client's output is shown before the scan.

**BO5, the way back from recovery (Part 5).** I walked it in a browser. A member chooses "Sign in", types their address, opens "Recover access" and presses "Cancel". The form is now on "Create an account", with their address in it. They type their password and press the button that is there, and the app asks for a code that no mail will bring. It is finding 7's trap on a likelier path, and the same line closes both.

**BO6, words.**
- **`apps/mobile/AGENTS.md`:** `npm start` is still "the fixture-only wrapper", which takes both modes now. And "put one in an address" can be read as an email address.
- **Part 6** misses one of the review's names: the test in `release-guard.test.ts` says "inlined" too.

**BO7, check 6.** Yours is right. Mine adds that the mark waits for what secure storage was asked for first, as the review showed, and what happens where the mark is refused: that sign-out goes on at the server, so it is not "as if nothing had been pressed".

**BO8, BN4's two texts.** Yours is enough. Mine names the line and the end, so that a script can take it. The other places that say "in full" mean the whole message, and stay.

**BO9, PF02.**
- **The places are right:** 330 mistakes, each placed; 19 count rows, none wrong; and AM17-17 to AM17-27 each under the rule that its entry names.
- **Section 8 stops at AM17-19.** The pair completes it.
- **AM17-24 is more than a repeat.** Its entry says what to do from now on, and no rule does. This read met it once more: the trial's file names what its test lets through, and not that its steps never overlap. So R54 says it.

**BO10, the 35 seconds.** One limit above the server's own is right, for the reason that D8 gives. But a refresh is sent twice. So on a network that takes a request and never answers, the opening screen stands for 70 seconds with no button. P09.2 has the network to judge that by.

**BO11, the merge.** PR74 merges with no further read when all five hold:
1. C2's non-test code is Parts 1 to 3 and 5, as section 3 words them, and Part 6's comments, with 60 added lines or fewer, tests aside, and no earlier assertion weakened. Mine added 32 and removed 25, comments included, without Part 6.
2. Its delta review approves with nothing in a correction class, and has run the test of overlapping steps on C2's code with seeds of its own, 10,000 runs or more.
3. What is added after `0148570a` beside C2 is section 5's words, this report and its dispositions, the records, and the mistakes log with its places in PF02.
4. The run on the final head passes whole, fourteen of fourteen jobs.
5. Codex has been asked once for the final head, by marking PR74 ready. A refusal on its usage limits does not block (OD-100). A finding in a correction class comes to me.

If one does not hold, DM-129 reads what differs. After the merge: the receipt, the prune, AC1's close, and AC2's brief for my first read.

## 3. Words for C2's prompt

They are for the prompt as they stand. How the code does it is the session's own choice.

> **Part 1. An open session gets its name in one place,** the end of a load: when every entry that was still unread has been asked for, nothing that says open is left to mark, and secure storage has nothing left to do. A new sign-in, the refresh of a session that has no name, a name that is freed and the return to the front each ask for a load that starts after them, and none of them names an open session itself. Two cases stay, and the comment, the test and the record say so: an older entry that was asked for in that same load and did not answer, and a store that refuses one write or one deletion and takes the next.
>
> **Tests:** the review's path and the manager's two; N1 to N3 at the end of DM-128's report; and the test of overlapping steps there, in `src/account/`, with its 1,000 runs, which take under three seconds. **Reversals:** the refresh, the freed name and the new sign-in each naming the session at once, and the wait for the store left out. Each fails a test.
>
> **Part 2. A session that was signed out before it had a name** is stored at the end of the same load, as good for its end alone, after the sign-in that is open, so that the last free name goes to whoever is signed in. It is looked after at whatever step the person is. **Tests:** N4 and N5.
>
> **Part 3. A sign-out that the person asks for empties the address.** One that the server ended keeps it. **Tests:** both, and in the browser's journey the field is empty after a sign-out.
>
> **Part 4. What the new job shows,** in `proofs/postgres-ordering/tests/test_journey_offline.py`: the test runs the script of each step that can show a run's output (the migrations, the client, the browser), with stand-ins for its commands. The output is shown only when both scans are clean. After either is not, or cannot run, the log holds the fixed words and counts, and the step fails. A run that failed and scanned clean is shown, and fails the step. The server's own log is never shown.
>
> **Part 5. The form opens on "Sign in" for whoever has shown that they have an account:** as now after a sign-out, a session that ended and a saved password; and from C2 on also after "Sign in" on the entry that could not be read, and after recovery is left by "Cancel" or by Android's back. A first start opens it on "Create an account". **Tests:** both new ways, in the browser's journey. And `theAccount()` asks for the mode as well as the origin.

Part 4's other two tests, "stored before it is used" and the limit on the wait, are as you have them.

## 4. What I checked and found right

- **The change, read whole:** the client, the custody, the screens, the two modes and their guards, the journey's files, and the workflow with its new job. I found no way by which a token, a password or a code is kept, sent or shown where it should not be, and none by which one mode reaches the other.
- **What the prompts decided** (your section 2). Points 1 to 3 change nothing that a member sees. Point 4 is right as far as it goes, and BO1 completes it. Point 5 is BO10.
- **The 837 unit tests, types and lint,** on a clean install from the lock, and the proof's 515 offline tests. One package came in, `expo-secure-store` 58.0.4, with one entry in the lock.
- **The new job:** every step that prints a run's output writes it to a file first, and shows it after two clean scans. Its worst case is about 23 of its 30 minutes. Both of the gate's lists have it.
- **The guides** against the code and the workflow, but for BO6's two lines.
- **The runs,** by their jobs: 51842480708 on `93b3447` and 51846254946 on `57f239a`, fourteen of fourteen each.
- **What becomes public.** I compared every run of eight words that PR74 adds with the brand's folder. What they share is production lines of its copy pass, which D3 lets in, and a file's name.
- **DM-127's eleven pairs** are in as I gave them.
- **One count to mend:** `src/account` has 101 tests and not 102 (the consultation and the trial's file).

## 5. The words

Each old passage occurs once in its file, at `0148570a` and at `8a1d0d17`.

### The brief, `docs/planning/ac1-app-foundation.md`

**BO1, D9:**

> ```
> The person can sign in as someone else meanwhile, and each session waiting to end keeps its own entry.
> ```
> ```
> The person can sign in as someone else meanwhile, and each session waiting to end keeps its own entry. **A new sign-in is stored last** (DM-128): when every entry has been asked for, what says open is marked, and secure storage has nothing left to do. A refresh, a name that is freed and the return to the front keep the same order. So no stop leaves two entries that say open, of which the next start would open neither. Two cases stay: an older entry that was just asked for and did not answer, and one whose mark or deletion secure storage refused.
> ```

**BO3, D7's table:**

> ```
> | The password and the code | The field, cleared when sent | Never stored |
> ```
> ```
> | The password and the code | The field, cleared when sent | Never stored |
> | The address typed last | Memory only, for the steps that ask for it again. A sign-out that the person asks for empties it; a session that the server ended keeps it (DM-128) | Whoever has the phone next must not read who left. After the server's own end the same person is asked to sign in again |
> ```

**BO4, AC1-B's owned paths:**

> ```
> the gate's two lists in `proofs/postgres-ordering/tests/test_discovery_offline.py`;
> ```
> ```
> the gate's two lists in `proofs/postgres-ordering/tests/test_discovery_offline.py`, and beside it, from C2 (DM-128), a new file, `test_journey_offline.py`, for what the new job shows;
> ```

**BO4, what neither session owns:**

> ```
> the proof's suites but for that one test
> ```
> ```
> the proof's suites but for those two files
> ```

**BO7, AC1-B's check 6:**

> ```
> A stop at any point leaves the sign-out to be finished, and opens no private screen.
> ```
> ```
> **Once the mark is written,** a stop at any point leaves the sign-out to be finished, and opens no private screen. A stop before that, while secure storage still writes it or does what it was asked for first, is as if nothing had been pressed. Where secure storage refuses the mark, the screen says so (D9).
> ```

### The app's AGENTS file, `apps/mobile/AGENTS.md`

**BO6, the wrapper:**

> ```
> npm start                                  # Expo dev server through the fixture-only wrapper
> ```
> ```
> npm start                                  # Expo dev server through the development-only wrapper
> ```

**BO6, what is never logged:**

> ```
> Never log a token, a password, a code or an address, or put one in an address, an error or a test's output.
> ```
> ```
> Never log a token, a password, a code or an email address, or put one in a URL, an error or a test's output.
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**BO10, in P09.2's entry:**

> ```
> and says whether the server's rule needs a short grace.
> ```
> ```
> and says whether the server's rule needs a short grace. **On a network that takes a request and never answers,** the opening screen stands for two of the app's time limits, 70 seconds, with no button, and a sign-in waits for one, 35 (DM-128). P09.2 says whether the person needs a way out sooner.
> ```

### The next-manager start prompt, `docs/planning/start-prompts/next-manager.md`

**BO8:**

> ```
> The text follows in full, inside a four-backtick block, so that he can paste it as it is.
> ```
> ```
> The text follows whole, and a prompt's from below its header's `---` line to the file's end (GAPP-PF02-R44), inside a four-backtick block, so that he can paste it as it is.
> ```

### PF02, `docs/pf-canon/GAPP-PF02-Manager-Practice-Rules.md`

**BO8, R44's rule:**

> ```
> The prompt given is the committed file's text, its placeholders filled by script from the file, never retyped.
> ```
> ```
> The prompt given is the committed file's text from below the header's `---` line to the file's end, its placeholders filled by script from the file, never retyped.
> ```

**BO9, R54's rule:**

> ```
> each row of its own list for the review, is read against the code line it speaks of; a changed sentence also against what it said before.
> ```
> ```
> each row of its own list for the review, is read against the code line it speaks of; a changed sentence also against what it said before. When a test of the manager's own finds nothing, the verification also says what that test does not show: each case that it lets through, traced to its cause first, and what it never does, such as two steps at once.
> ```

**BO9, section 8's list:**

> ```
> AM17-17 into R14, AM17-18 into R30 and AM17-19 into R25, all repeats, with no rule changed (App Manager 17).
> ```
> ```
> AM17-17 into R14, AM17-18 into R30, AM17-19 and AM17-26 into R25, AM17-20 into R01, AM17-21 and AM17-24 into R54, AM17-22 into R51, AM17-23 into R03, AM17-25 into R53 and AM17-27 into R50, all repeats; approved at `0148570a`, with words more in R44 and a sentence more in R54 (DM-128) (App Managers 17 and 18).
> ```

**BO9, section 9, revision 1.10:**

> ```
> with the Dev Manager's sentence in R14 on platforms and packages and its words in R68 (DM-127).
> ```
> ```
> with the Dev Manager's sentence in R14 on platforms and packages and its words in R68 (DM-127). Then its words in R44 on where a prompt's text begins, and its sentence in R54 on a test of the manager's own that finds nothing (DM-128).
> ```

## 6. What I tell Nathan

He is asked nothing. He hears that the sign-in part of the app is sound, and that it needs one more small correction before it merges. He hears what a person notices of it: signing out clears the address from the form, and "Cancel" on the recovery page leads back to "Sign in". And he hears that today, in rare moments, someone who has just signed in could find themselves signed out; that this exposes nobody; and that the correction closes it.

## 7. Notion

- **It agrees with `0148570a` in what I read:** the rows of AC1 and SV5; what Implementation Control says of DM-128, AC1-B, PR74 and App Manager 18; the Dev Manager page's row for DM-128, which is open; the new private page; and the register copy, 109 rows in each. The same nine rows differ in wording as at DM-124.
- **No mismatch.** I searched the two long pages for these entries, and did not read the rest.

## 8. What I read and ran

- **Read whole:** the consultation; the exact-head review; AC1-B's record; your trial; the code's diff from `290d9a9`, with its tests and the workflow; the words since `b4b71e3` in the brief, the app's guides, the CI policy, the configuration and environment guides, PF02, the carried-items file and the mistakes log's new entries.
- **Read in part:** the handoff, the review log, the register, the manager workflow, the next-manager start prompt and the two AC1-B prompts, for this item's entries; the brief's AC1-A half, which I read for DM-127.
- **Ran, with no database,** in an empty environment, on copies of `93b3447`: the checks above; your probes and random runs; the cases and the test below, on the code as it is, with your change, and with mine, and with each part of mine undone; and the server mode's pages in a browser, against the unit tests' own play server. The test below lets steps overlap far more often than a person does. So its figures compare the versions with each other, and do not say how often a phone would meet a fault.
- **Not run:** the journeys against the real server, and the rendered suite, which passed in both runs above; a phone or a simulator.
- **The trusted classifier,** from `main`: `"full": true`.
- **GitHub,** `GET` only: PR74 with its reviews and comments, of which it has none, the runs and their jobs.
- **Environment** (names only): none of the six forbidden names is present. I called no provider, database, HDE, Railway, Cloudflare or TypeSafe, and wrote nothing to GitHub but this branch.

## 9. The cases, and the test of overlapping steps

Both files go into `apps/mobile/src/account/` and run with Node's own test runner. They pass types and lint there. On `93b3447` N1, N2, N3 and N5 fail, and N4 passes. With the change that was tried, all five fail. The second test fails on both at each of six seeds.

**The five cases:**

````ts
/** DM-128: N1 to N3 are the three ways of BO1, N4 and N5 are BO2. Each fails with the change that was tried. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORIGIN, settle, world } from './testing.ts';
type W = ReturnType<typeof world>;
/** The most entries that said open at any one write. */
const watch = (store: W['store']) => { let most = 0; const write = store.write.bind(store); store.write = async (n, v) => { await write(n, v); most = Math.max(most, [...store.entries].filter(([m, w]) => m.startsWith('glow.session') && w.includes('"state":"open"')).length); }; return () => most; };
/** Holds the next operation on a name until it is let go. */
const hold = (store: W['store'], act: 'read' | 'remove', name: string) => { let go = () => undefined as void; const real = (store[act] as (n: string) => Promise<never>).bind(store); (store as unknown as Record<string, unknown>)[act] = async (n: string) => { if (n === name) await new Promise<void>(r => { go = r; }); return real(n); }; return () => go(); };
const entry = async ({ server }: W, state: 'open' | 'ending') => { const { meta } = await (await server.fetch(`${ORIGIN}/_allauth/app/v1/auth/login`, { method: 'POST', headers: {}, body: '{"email":"old@example.invalid"}' })).json() as { meta: { refresh_token: string } }; return JSON.stringify({ v: 1, state, refresh: meta.refresh_token }); };
const turns = async (n: number) => { for (let i = 0; i < n; i++) await settle(); };

test('N1 a refresh, while the front still reads the entries: "Try again" pressed after five minutes', async () => {
  const w = world(), { server, store, clock } = w; store.entries.set('glow.session.4', await entry(w, 'open')); store.refuses = () => true;
  const { account } = await w.open(); account.signInInstead(); server.upset('account/access', 'never'); await account.signIn('b@example.invalid', 'pw');
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept], ['unreachable', false]);
  clock.move(300_000); store.refuses = () => false; const most = watch(store), go = hold(store, 'read', 'glow.session.4');
  const front = account.front(); await turns(4); const again = account.tryAgain(); await turns(8); go(); await Promise.all([front, again]); await turns(8);
  assert.deepEqual([most(), account.getSnapshot().step, account.getSnapshot().kept], [1, 'signed_in', true]);
});
test('N2 a name that is freed after a load that could not read an older entry, which answers by then', async () => {
  const w = world(), { server, store } = w; for (const n of [1, 2, 3]) store.entries.set(`glow.session.${n}`, await entry(w, 'ending')); store.entries.set('glow.session.4', await entry(w, 'open'));
  store.refuses = (act, name) => act === 'read' && name === 'glow.session.4';
  // Nothing that would end a session is answered yet.
  let ends = false; const real = server.fetch; Object.assign(server, { fetch: async (url: string, init: RequestInit) => { if (!ends && /tokens\/refresh$|auth\/session$/.test(url)) throw new TypeError('no connection'); return real(url, init); } });
  const { account, sessions } = await w.open(); await sessions.finish(); account.signInInstead(); await account.signIn('b@example.invalid', 'pw'); await turns(8);
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept], ['signed_in', false]);
  store.refuses = () => false; ends = true; const most = watch(store);
  for (let i = 0; i < 12 && !account.getSnapshot().kept; i++) { await sessions.ask('access'); await turns(8); }
  assert.deepEqual([most(), account.getSnapshot().step, account.getSnapshot().kept], [1, 'signed_in', true]);
});
test('N3 someone else signs in while the mark of the sign-out is still on its way, and the front has queued a turn for the name they get', async () => {
  const w = world(), { store } = w; store.entries.set('glow.session.1', await entry(w, 'open')); store.entries.set('glow.session.2', await entry(w, 'ending'));
  const go = hold(store, 'remove', 'glow.session.2'), { account } = await w.open(); await turns(12);
  assert.equal(account.getSnapshot().step, 'signed_in');
  const most = watch(store), front = account.front(); await turns(2);
  const leaving = account.signOut(), signing = account.signIn('b@example.invalid', 'pw'); await turns(8); go(); await turns(8); go();
  await Promise.all([front, leaving, signing]); await turns(8);
  assert.deepEqual([most(), account.getSnapshot().step, account.getSnapshot().kept], [1, 'signed_in', true]);
});
test('N4 with one name free, the sign-in that is open has it, and not one that was signed out without a name', async () => {
  const w = world(), { server, store } = w; for (const n of [1, 2, 3]) store.entries.set(`glow.session.${n}`, await entry(w, 'ending')); store.refuses = () => true;
  const { account } = await w.open(); account.signInInstead(); await account.signIn('a@example.invalid', 'pw');
  server.upset('auth/session', ...Array(40).fill('never')); server.upset('tokens/refresh', ...Array(80).fill('never'));
  await account.signOut(); await account.signIn('b@example.invalid', 'pw'); store.refuses = () => false; await account.front(); await turns(8);
  assert.deepEqual([account.getSnapshot().kept, store.entries.get('glow.session.4')?.includes(server.sessions.at(-1)!.refresh)], [true, true]);
});
test('N5 one that was signed out without a name is stored at the front, at the recovery step too', async () => {
  const w = world(), { server, store, entries } = w; store.refuses = () => true; const { account } = await w.open(); account.signInInstead(); await account.signIn('a@example.invalid', 'pw');
  server.upset('auth/session', ...Array(40).fill('never')); server.upset('tokens/refresh', ...Array(80).fill('never')); await account.signOut(); account.recover('x@example.invalid');
  store.refuses = () => false; await account.front(); await turns(4);
  assert.deepEqual(Object.values(entries()).map(({ state }) => state), ['ending']);
});
````

**The test of overlapping steps:**

````ts
/**
 * The order of the writes when steps overlap (DM-128, BO1). Each step is started and not waited for, and secure storage
 * and the server each take a random number of turns. Reads are refused at times; no write and no deletion is. One case
 * is let through, the stated limit: the older entry was asked for in the same load, a moment before, and did not answer.
 * `N` and `SEED` change the runs, and `ONLY=<run>` prints one of them step by step.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from './client.ts';
import { ORIGIN, settle, world } from './testing.ts';
import { SESSION_NAMES } from './vault.ts';

const N = Number(process.env.N ?? 1000), SEED = Number(process.env.SEED ?? 1), ONLY = process.env.ONLY;
const random = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const says = (value: string | undefined, state: 'open' | 'ending') => value?.includes(`"state":"${state}"`) ?? false;

test('no two entries say open, whatever overlaps', async () => {
  const faults = new Map<string, string>();
  for (let run = ONLY === undefined ? 0 : Number(ONLY); run < (ONLY === undefined ? N : Number(ONLY) + 1); run++) {
    const r = random(SEED * 100003 + run), pick = <X>(all: readonly X[]) => all[Math.floor(r() * all.length)]!, { server, store, clock } = world(), trail: string[] = [];
    const print = (line: string) => { if (ONLY !== undefined) process.stdout.write(`  ${line}\n`); }, fault = (kind: string) => { if (!faults.has(kind)) faults.set(kind, `run ${run}: ${trail.join(' ')}`); };
    const turns = async (most: number) => { for (let i = Math.floor(r() * (most + 1)); i > 0; i--) await settle(); };
    // What an earlier life of the app has left: up to four entries, one of them open at most, under any names.
    const names = [...SESSION_NAMES].sort(() => r() - 0.5), left = Math.floor(r() * 5), signedIn = r() < 0.7;
    for (let i = 0; i < left; i++) {
      const { meta } = await (await server.fetch(`${ORIGIN}/_allauth/app/v1/auth/login`, { method: 'POST', headers: {}, body: JSON.stringify({ email: `old${i}@example.invalid` }) })).json() as { meta: { refresh_token: string } };
      store.entries.set(names[i]!, JSON.stringify({ v: 1, state: i === 0 && signedIn ? 'open' : 'ending', refresh: meta.refresh_token }));
    }
    const slow = pick([0, 1, 2, 4, 12]), lag = pick([0, 1, 3]);
    let deaf = new Set<string>(r() < 0.5 ? SESSION_NAMES : []), moment = 0, alive = { is: true }, client!: ReturnType<typeof createClient>;
    const holds = (state: 'open' | 'ending') => SESSION_NAMES.filter(name => says(store.entries.get(name), state));
    store.refuses = (act, name) => act === 'read' && deaf.has(name);
    /** Starts the app. Nothing that an earlier life asked for comes back or takes effect. */
    const start = () => {
      alive.is = false;
      const mine = alive = { is: true }, asked = new Map<string, { at: number; failed: boolean }>();
      const wait = async (most: number) => { await turns(most); if (!mine.is) await new Promise(() => undefined); };
      let loads = 0, began = 0;
      client = createClient({ origin: ORIGIN, clock,
        fetch: async (url, init) => { await wait(lag); print(`-> ${init.method} ${url.split('/').slice(-2).join('/')}`); const answer = await server.fetch(url, init); await wait(lag); return answer; },
        store: {
          read: async name => { asked.set(name, { at: ++moment, failed: false }); await wait(slow); try { const value = await store.read(name); print(`read ${name} ${value?.slice(6, 62) ?? 'nothing'}`); return value; } catch (error) { asked.set(name, { at: ++moment, failed: true }); print(`read ${name} refused`); throw error; } },
          remove: async name => { await wait(slow); await store.remove(name); print(`remove ${name}`); await wait(1); },
          write: async (name, value) => {
            const inLoad = loads > 0, since = began;
            await wait(slow);
            const before = store.entries.get(name);
            await store.write(name, value); print(`write ${name} ${value.slice(6, 62)}`);
            if (says(value, 'open') && !says(before, 'open')) for (const other of holds('open')) if (other !== name) {
              const last = asked.get(other);
              if (!(inLoad && last?.failed && last.at > since)) fault(!last ? 'two open: the older was never asked for' : last.failed ? 'two open: the older was not asked for again' : 'two open: the older was being read, or had been');
            }
            await wait(1);
          } } });
      // Where a load begins: an entry that did not answer in it was asked for a moment ago.
      const load = client.sessions.load.bind(client.sessions);
      client.sessions.load = () => { if (loads === 0) began = ++moment; loads += 1; return load().finally(() => { loads -= 1; }); };
      void client.account.start();
    };
    const signIn = (who: string) => {
      const { account } = client;
      if (account.getSnapshot().step === 'unread') account.signInInstead();
      if (account.getSnapshot().step === 'signed_out') void account.signIn(who, 'a long password');
    };
    start();
    for (let i = 6 + Math.floor(r() * 10); i > 0; i--) {
      const act = pick(['sign in', 'sign in', 'sign out', 'swap', 'front', 'front', 'back later', 'back later', 'try', 'deaf', 'deaf to one', 'hears', 'away', 'near', 'dies']), { account, sessions } = client, { step } = account.getSnapshot();
      trail.push(act); print(`${act} (${step})`);
      const button = step === 'signed_in' || step === 'unreachable';
      if (act === 'sign in') signIn(`p${i}@example.invalid`);
      if ((act === 'sign out' || act === 'swap') && button) { void account.signOut(); if (account.getSnapshot().step !== 'signed_out') fault('a private screen after the press'); }
      if (act === 'swap') signIn(`q${i}@example.invalid`);
      if (act === 'front') void account.front();
      if (act === 'try') void account.tryAgain();
      // Five minutes later the phone is unlocked, the app is in front, and the screen or the person asks at once.
      if (act === 'back later') { deaf = new Set(r() < 0.3 ? [pick(SESSION_NAMES)] : []); clock.move(300_000); void account.front(); await turns(4); if (account.getSnapshot().step === 'signed_in') void sessions.ask('access'); else void account.tryAgain(); }
      if (act === 'deaf') deaf = new Set(SESSION_NAMES); if (act === 'deaf to one') deaf = new Set([pick(SESSION_NAMES)]); if (act === 'hears') deaf = new Set();
      if (act === 'away') server.away = true; if (act === 'near') server.away = false;
      if (act === 'dies') start();
      await turns(6);
    }
    // Everything answers again, and the person comes back to the app.
    server.away = false; deaf = new Set();
    for (let i = 0; i < 4; i++) { for (let j = 0; j < 40; j++) await settle(); await client.account.front(); await client.account.tryAgain(); }
    for (let j = 0; j < 40; j++) await settle();
    const { step, doing, kept, leaving } = client.account.getSnapshot(), open = holds('open').length, ending = holds('ending').length;
    if (doing || leaving || !['signed_in', 'signed_out'].includes(step)) fault(`it never settles: ${step} ${doing ?? ''} ${leaving ?? ''}`);
    else if (ending > 0 || open !== Number(step === 'signed_in') || (step === 'signed_in' && !kept)) fault('what is stored is not what the screen says');
  }
  assert.deepEqual([...faults], []);
});
````

Status: complete
