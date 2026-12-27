/**
 * The order of the writes when steps overlap (DM-128, BO1). Each step is started and not waited for, and secure storage
 * and the server each take a random number of turns. Reads, writes and deletions are refused at times. Two cases are let
 * through, the stated limits: the older entry was asked for in the same load, a moment before, or in the same return to
 * the front or sign-in whose own write had been refused, and did not answer; or its own mark or deletion was refused.
 * Each lets an entry through only until secure storage has taken a write or a deletion of that entry again.
 * A third case is known and not let through, and `SEED=41 ONLY=218` shows it: a refresh of the token saves its own entry,
 * and if that entry's write was refused before, it goes out as `open` while an older one is still unread. If the app stops
 * right then, the next start ends both, and the person signs in again (DM-137, BX7).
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
    let deaf = new Set<string>(r() < 0.5 ? SESSION_NAMES : []), mute = new Set<string>(), refused = new Set<string>(), moment = 0, alive = { is: true }, client!: ReturnType<typeof createClient>;
    const holds = (state: 'open' | 'ending') => SESSION_NAMES.filter(name => says(store.entries.get(name), state));
    store.refuses = (act, name) => act === 'read' ? deaf.has(name) : mute.has(name) && Boolean(refused.add(name));
    /** Starts the app. Nothing that an earlier life asked for comes back or takes effect. */
    const start = () => {
      alive.is = false; refused = new Set();
      const mine = alive = { is: true }, asked = new Map<string, { at: number; failed: boolean }>();
      const wait = async (most: number) => { await turns(most); if (!mine.is) await new Promise(() => undefined); };
      let loads = 0, began = 0;
      const spans = new Set<number>();
      client = createClient({ origin: ORIGIN, clock,
        fetch: async (url, init) => { await wait(lag); print(`-> ${init.method} ${url.split('/').slice(-2).join('/')}`); const answer = await server.fetch(url, init); await wait(lag); return answer; },
        store: {
          read: async name => { asked.set(name, { at: ++moment, failed: false }); await wait(slow); try { const value = await store.read(name); print(`read ${name} ${value?.slice(6, 62) ?? 'nothing'}`); return value; } catch (error) { asked.set(name, { at: ++moment, failed: true }); print(`read ${name} refused`); throw error; } },
          remove: async name => { await wait(slow); await store.remove(name); refused.delete(name); print(`remove ${name}`); await wait(1); },
          write: async (name, value) => {
            const inLoad = loads > 0, since = began;
            await wait(slow);
            const before = store.entries.get(name);
            await store.write(name, value); print(`write ${name} ${value.slice(6, 62)}`);
            if (says(value, 'open') && !says(before, 'open')) for (const other of holds('open')) if (other !== name) {
              const last = asked.get(other);
              if (refused.has(other) || (refused.has(name) && asked.get(other)?.failed && [...spans].some(from => asked.get(other)!.at > from))) continue;
              if (!(inLoad && last?.failed && last.at > since)) fault(!last ? 'two open: the older was never asked for' : last.failed ? 'two open: the older was not asked for again' : 'two open: the older was being read, or had been');
            }
            // After the look at it, since this can be the write that was refused and goes again.
            refused.delete(name);
            await wait(1);
          } } });
      // Where a load begins: an entry that did not answer in it was asked for a moment ago.
      const load = client.sessions.load.bind(client.sessions);
      client.sessions.load = () => { if (loads === 0) began = ++moment; loads += 1; return load().finally(() => { loads -= 1; }); };
      // A return to the front and a sign-in each ask for every entry first. A write of theirs that was refused goes again after that.
      const spanned = <Arguments extends unknown[]>(act: (...all: Arguments) => Promise<void>) => (...all: Arguments) => { const from = ++moment; spans.add(from); return act(...all).finally(() => { spans.delete(from); }); };
      client.sessions.wake = spanned(client.sessions.wake.bind(client.sessions)); client.sessions.begin = spanned(client.sessions.begin.bind(client.sessions));
      void client.account.start();
    };
    const signIn = (who: string) => {
      const { account } = client;
      if (account.getSnapshot().step === 'unread') account.signInInstead();
      if (account.getSnapshot().step === 'signed_out') void account.signIn(who, 'a long password');
    };
    start();
    for (let i = 6 + Math.floor(r() * 10); i > 0; i--) {
      const act = pick(['sign in', 'sign in', 'sign out', 'swap', 'front', 'front', 'back later', 'back later', 'try', 'deaf', 'deaf to one', 'hears', 'mute', 'mute one', 'speaks', 'speaks', 'away', 'near', 'dies']), { account, sessions } = client, { step } = account.getSnapshot();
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
      if (act === 'mute') mute = new Set(SESSION_NAMES); if (act === 'mute one') mute = new Set([pick(SESSION_NAMES)]); if (act === 'speaks') mute = new Set();
      if (act === 'away') server.away = true; if (act === 'near') server.away = false;
      if (act === 'dies') start();
      await turns(6);
    }
    // Everything answers again, and the person comes back to the app.
    server.away = false; deaf = new Set(); mute = new Set();
    for (let i = 0; i < 4; i++) { for (let j = 0; j < 40; j++) await settle(); await client.account.front(); await client.account.tryAgain(); }
    for (let j = 0; j < 40; j++) await settle();
    const { step, doing, kept, leaving } = client.account.getSnapshot(), open = holds('open').length, ending = holds('ending').length;
    if (doing || leaving || !['signed_in', 'signed_out'].includes(step)) fault(`it never settles: ${step} ${doing ?? ''} ${leaving ?? ''}`);
    else if (ending > 0 || open !== Number(step === 'signed_in') || (step === 'signed_in' && !kept)) fault('what is stored is not what the screen says');
  }
  assert.deepEqual([...faults], []);
});
