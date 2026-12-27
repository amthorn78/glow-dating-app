import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWER_LIMIT_MS } from '../api/transport.ts';
import { createClient } from './client.ts';
import { ANSWERS, ORIGIN, settle, stoppable, world } from './testing.ts';

const REFRESH = 'tokens/refresh', SIGN_OUT = 'auth/session', ACCESS = 'account/access', RUN_OUT = 300_000;

test('a sign-in stores the refresh token alone, and the app opened again is signed in by one refresh', async () => {
  const { server, store, open, signedIn, entries } = world();
  const first = await signedIn();
  assert.equal(first.account.getSnapshot().step, 'signed_in');
  const [session] = server.sessions;
  assert.deepEqual(entries(), { 'glow.session.1': { v: 1, state: 'open', refresh: session!.refresh } });
  const kept = [...store.entries.values()].join();
  for (const secret of [...session!.access, 'new-session-token-0123456789', 'a long password', 'someone@example.invalid']) assert.ok(!kept.includes(secret));
  const again = await open();
  assert.equal(again.account.getSnapshot().step, 'signed_in');
  assert.equal(server.count(REFRESH), 1);
  assert.deepEqual(entries(), { 'glow.session.1': { v: 1, state: 'open', refresh: session!.refresh } });
});

test('the app renews an access token by its own clock, before the server\'s 300 seconds are over', async () => {
  const { server, clock, signedIn } = world();
  const { sessions } = await signedIn();
  clock.move(280_000);
  assert.equal((await sessions.ask('access')).kind, 'data');
  assert.equal(server.count(REFRESH), 0);
  clock.move(20_000);
  assert.equal((await sessions.ask('access')).kind, 'data');
  assert.equal(server.count(REFRESH), 1);
  // A clock that was set back says nothing about the token's age.
  clock.move(-10_000_000);
  assert.equal((await sessions.ask('access')).kind, 'data');
  assert.equal(server.count(REFRESH), 2);
});

for (const known of [true, false]) test(`ten requests at once with a token that ran out, ${known ? 'known' : 'unknown'} to the app, make one refresh, and each is answered`, async () => {
  const { server, clock, signedIn } = world();
  const { sessions } = await signedIn();
  if (known) clock.move(RUN_OUT); else server.sessions[0]!.access.clear();
  const before = server.count(ACCESS);
  const answers = await Promise.all(Array.from({ length: 10 }, () => sessions.ask('access')));
  assert.deepEqual(answers.map(({ kind }) => kind), Array(10).fill('data'));
  assert.equal(server.count(REFRESH), 1);
  assert.equal(server.count(ACCESS) - before, known ? 10 : 20);
});

test('the new refresh token is stored before the new access token is used, and before any request waiting for it goes', async () => {
  const { server, store, clock, signedIn } = world();
  const { sessions } = await signedIn();
  clock.move(RUN_OUT);
  let stored = () => undefined as void;
  const write = store.write.bind(store);
  store.write = async (name, value) => { await new Promise<void>(resolve => { stored = resolve; }); await write(name, value); };
  const before = server.count(ACCESS), waiting = [sessions.ask('access'), sessions.ask('access')];
  await settle(); await settle();
  assert.equal(server.count(REFRESH), 1);
  assert.equal(server.count(ACCESS), before);
  assert.ok(!store.entries.get('glow.session.1')!.includes(server.sessions[0]!.refresh));
  stored();
  assert.deepEqual((await Promise.all(waiting)).map(({ kind }) => kind), ['data', 'data']);
  assert.ok(store.entries.get('glow.session.1')!.includes(server.sessions[0]!.refresh));
});

for (const at of ['a refresh', 'a sign-in'] as const) test(`a request that comes while the new refresh token of ${at} is being written does not go out before the write is over`, async () => {
  const { server, store, clock, open, signedIn } = world(), { account, sessions } = await (at === 'a refresh' ? signedIn() : open());
  clock.move(RUN_OUT);
  let stored = () => undefined as void, held = false;
  const write = store.write.bind(store);
  store.write = async (name, value) => { if (!held) { held = true; await new Promise<void>(resolve => { stored = resolve; }); } await write(name, value); };
  const before = server.count(ACCESS), first = at === 'a refresh' ? sessions.ask('access') : account.signIn('someone@example.invalid', 'a long password');
  await settle(); await settle();
  assert.equal(held, true);
  const late = sessions.ask('access');
  await settle(); await settle();
  assert.equal(server.count(ACCESS), before);
  stored(); await first;
  assert.equal((await late).kind, 'data');
  assert.ok(store.entries.get('glow.session.1')!.includes(server.sessions[0]!.refresh));
});

test('a refresh whose answer is lost is sent once more, with the same token, and then the person is asked to sign in', async () => {
  const { server, clock, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  clock.move(RUN_OUT);
  server.upset(REFRESH, 'never');
  assert.equal((await sessions.ask('access')).kind, 'data');
  const sent = () => server.asked.filter(({ path }) => path.endsWith(REFRESH)).map(({ body }) => body.refresh_token);
  assert.equal(sent().length, 2);
  assert.equal(sent()[0], sent()[1]);
  clock.move(RUN_OUT);
  server.upset(REFRESH, 'lost');
  assert.equal((await sessions.ask('access')).kind, 'signed_out');
  assert.equal(sent().length, 4);
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().notice?.key], ['signed_out', 'sign_in_again']);
  assert.deepEqual(entries(), {});
});

test('with no answer to either, the token stays, and is not sent a third time until the person asks, the app comes to the front or it starts', async () => {
  const { server, clock, open, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  const kept = entries();
  clock.move(RUN_OUT);
  server.away = true;
  assert.deepEqual((await Promise.all(Array.from({ length: 10 }, () => sessions.ask('access')))).map(({ kind }) => kind), Array(10).fill('no_answer'));
  for (let more = 0; more < 5; more++) assert.equal((await sessions.ask('access')).kind, 'no_answer');
  assert.equal(server.count(REFRESH), 2);
  assert.equal((await sessions.ask('access', 'person')).kind, 'no_answer');
  assert.equal(server.count(REFRESH), 4);
  await account.front();
  assert.equal((await sessions.ask('access')).kind, 'no_answer');
  assert.equal(server.count(REFRESH), 6);
  assert.deepEqual(entries(), kept);
  assert.equal((await open()).account.getSnapshot().step, 'unreachable');
  assert.equal(server.count(REFRESH), 8);
  assert.deepEqual(entries(), kept);
  server.away = false;
  assert.equal((await sessions.ask('access', 'person')).kind, 'data');
});

test('only a 400 that holds its status and nothing else refuses a refresh token: another 400 and a server\'s fault keep it', async () => {
  for (const answer of [ANSWERS.refused('invalid'), ANSWERS.error(400, 'invalid_request'), { status: 400, body: { status: 400, detail: 'x' } }, { status: 400, body: null }, ANSWERS.bare(500), ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.bare(401), ANSWERS.bare(429), ANSWERS.renewed('short', 'short')]) {
    const { server, clock, signedIn, entries } = world();
    const { account, sessions } = await signedIn();
    const kept = entries();
    clock.move(RUN_OUT);
    server.upset(REFRESH, () => answer, () => answer);
    assert.equal((await sessions.ask('access')).kind, 'fault', JSON.stringify(answer));
    assert.equal(server.count(REFRESH), 2);
    assert.deepEqual(entries(), kept);
    assert.equal(account.getSnapshot().step, 'signed_in');
  }
  const { server, clock, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  clock.move(RUN_OUT);
  server.end(server.sessions[0]!);
  assert.equal((await sessions.ask('access')).kind, 'signed_out');
  assert.equal(server.count(REFRESH), 1);
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().notice?.key, entries()], ['signed_out', 'sign_in_again', {}]);
});

test('a refresh that the server answers only after 30 seconds is waited for, and not sent twice', async () => {
  const { server, clock, signedIn } = world();
  const { sessions } = await signedIn();
  clock.move(RUN_OUT);
  server.upset(REFRESH, async answer => { clock.move(30_000); await settle(); return answer; });
  assert.equal((await sessions.ask('access')).kind, 'data');
  assert.equal(server.count(REFRESH), 1);
  assert.ok(ANSWER_LIMIT_MS > 30_000);
});

test('a request that answers 401 is sent once more, after one refresh; a second 401 signs the person out by the sign-out\'s own path', async () => {
  const { server, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  const refused = () => ANSWERS.error(401, 'unauthenticated');
  const before = server.count(ACCESS);
  server.upset(ACCESS, refused, refused);
  assert.equal((await sessions.ask('access')).kind, 'signed_out');
  assert.equal(server.count(ACCESS) - before, 2);
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().notice?.key], ['signed_out', 'sign_in_again']);
  await sessions.finish(); await settle();
  assert.equal(server.count(SIGN_OUT, 'DELETE'), 1);
  assert.deepEqual([server.sessions[0]!.alive, entries()], [false, {}]);
});

test('no other answer is sent again by the app', async () => {
  for (const [upset, kind] of [[() => ANSWERS.error(503, 'provider_unavailable', true), 'refused'], [() => ANSWERS.error(403, 'forbidden'), 'refused'], [() => ANSWERS.error(401, 'forbidden'), 'fault'], [() => ANSWERS.error(403, 'unauthenticated'), 'fault'],
    [() => ({ status: 401, body: { status: 401 } }), 'fault'], [() => ({ status: 200, body: ANSWERS.error(401, 'unauthenticated').body }), 'fault'], ['lost', 'no_answer']] as const) {
    const { server, signedIn } = world();
    const { account, sessions } = await signedIn();
    const before = server.count(ACCESS);
    server.upset(ACCESS, upset);
    assert.equal((await sessions.ask('access', 'person')).kind, kind);
    assert.equal(server.count(ACCESS) - before, 1);
    assert.equal(server.count(REFRESH), 0);
    assert.equal(account.getSnapshot().step, 'signed_in');
  }
});

test('an answer about the account with a missing, extra or wrong field opens nothing', async () => {
  const good = ANSWERS.access().body as { data: Record<string, unknown> };
  const bodies = [{ ...good, extra: 1 }, { ...good, request_id: undefined }, { ...good, data: { ...good.data, email: 'x' } }, { ...good, data: { ...good.data, version: '2' } }, { ...good, data: { ...good.data, state: 'paused' } },
    { ...good, data: { kind: 'account_access' } }, ANSWERS.access('suspended').body, ANSWERS.access('active', 'revoked').body, { ...good, data: { kind: 'public_request' } }];
  for (const body of bodies) {
    const { server, open, signedIn } = world();
    await signedIn();
    server.upset(ACCESS, () => ({ status: 200, body }));
    const { account } = await open();
    assert.deepEqual([account.getSnapshot().step, account.getSnapshot().notice?.key], ['unreachable', 'cannot_open'], JSON.stringify(body));
    await account.tryAgain();
    assert.equal(account.getSnapshot().step, 'signed_in');
  }
});

test('a sign-out is finished by the server\'s refusal of the refresh token, not by a 401: a token that ran out unknown to the app ends nothing at first', async () => {
  const { server, signedIn, entries } = world();
  const { account } = await signedIn();
  server.sessions[0]!.access.clear();
  await account.signOut();
  assert.equal(server.count(SIGN_OUT, 'DELETE'), 2);
  assert.deepEqual([server.sessions[0]!.alive, entries(), account.getSnapshot().leaving], [false, {}, null]);
  // The usual one: a sign-out, and the one refresh that shows it.
  const usual = world(), client = await usual.signedIn();
  await client.account.signOut();
  assert.deepEqual([usual.server.count(SIGN_OUT, 'DELETE'), usual.server.count(REFRESH), usual.server.sessions[0]!.alive], [1, 1, false]);
  // One that had run out by the app's clock is renewed first.
  const late = world(), old = await late.signedIn();
  late.clock.move(RUN_OUT);
  await old.account.signOut();
  assert.deepEqual([late.server.count(SIGN_OUT, 'DELETE'), late.server.count(REFRESH), late.server.sessions[0]!.alive], [1, 2, false]);
});

test('a sign-out with no connection closes the app at once, is marked by one write, survives a restart and ends that one session later', async () => {
  const { server, store, open, signedIn, entries } = world();
  const other = await world().signedIn();
  assert.equal(other.account.getSnapshot().step, 'signed_in');
  const { account } = await signedIn();
  const elsewhere = createClient({ origin: ORIGIN, fetch: server.fetch, store: world().store, clock: world().clock });
  await elsewhere.account.start(); await elsewhere.account.signIn('someone@example.invalid', 'a long password');
  server.away = true;
  const writes = store.log.length, leaving = account.signOut();
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().notice?.key], ['signed_out', 'signed_out']);
  await leaving;
  assert.equal(account.getSnapshot().leaving, 'waiting');
  assert.deepEqual(store.log.slice(writes).map(({ act, name }) => [act, name]), [['write', 'glow.session.1']]);
  assert.deepEqual(entries(), { 'glow.session.1': { v: 1, state: 'ending', refresh: server.sessions[0]!.refresh } });
  const again = await open(); await again.sessions.finish();
  assert.deepEqual([again.account.getSnapshot().step, again.account.getSnapshot().leaving], ['signed_out', 'waiting']);
  assert.equal(server.sessions[0]!.alive, true);
  server.away = false;
  await again.account.front();
  assert.deepEqual(server.sessions.map(({ alive }) => alive), [false, true]);
  assert.deepEqual([entries(), again.account.getSnapshot().leaving], [{}, null]);
  assert.equal((await elsewhere.sessions.ask('access')).kind, 'data');
});

test('someone else can sign in while a session waits to end: each keeps its own entry, and an answered request ends the first', async () => {
  const { server, open, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  server.away = true;
  await account.signOut();
  server.away = false;
  // The sign-in's own answer sets the ending off; here the ending has no answer yet again.
  server.upset(REFRESH, 'never', 'never'); server.upset(SIGN_OUT, 'never');
  await account.signIn('another@example.invalid', 'another password');
  await sessions.finish();
  assert.equal(account.getSnapshot().step, 'signed_in');
  assert.deepEqual([server.sessions[0]!.alive, server.sessions[1]!.alive, Object.keys(entries())], [false, true, ['glow.session.2']]);
  assert.equal((await open()).account.getSnapshot().step, 'signed_in');
});

test('a fifth sign-in while four sessions wait to end lives in memory, says so, and is stored when a name is free', async () => {
  const { server, clock, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  for (let more = 0; more < 4; more++) {
    server.upset(SIGN_OUT, 'never'); server.upset(REFRESH, 'never', 'never');
    await account.signOut();
    server.upset(SIGN_OUT, ...Array(8).fill('never')); server.upset(REFRESH, ...Array(16).fill('never'));
    await account.signIn('someone@example.invalid', 'a long password'); await sessions.finish();
    assert.equal(account.getSnapshot().step, 'signed_in');
    assert.equal(account.getSnapshot().kept, more < 3);
  }
  assert.deepEqual(Object.values(entries()).map(({ state }) => state), Array(4).fill('ending'));
  clock.move(1);
  for (let tries = 0; tries < 60 && Object.values(entries()).some(({ state }) => state === 'ending'); tries++) await account.front();
  assert.deepEqual(Object.values(entries()), [{ v: 1, state: 'open', refresh: server.sessions[4]!.refresh }]);
  assert.deepEqual([account.getSnapshot().kept, server.sessions.map(({ alive }) => alive)], [true, [false, false, false, false, true]]);
});

test('a refresh that ends after the sign-out stores its new token as good for the ending alone', async () => {
  const { server, store, clock, signedIn } = world();
  const { account, sessions } = await signedIn();
  clock.move(RUN_OUT);
  let answer = () => undefined as void;
  server.upset(REFRESH, async found => { await new Promise<void>(resolve => { answer = resolve; }); return found; });
  const asked = sessions.ask('access');
  await settle();
  const written = store.log.length, leaving = account.signOut();
  await settle(); answer();
  assert.equal((await asked).kind, 'signed_out');
  await leaving;
  assert.ok(store.log.slice(written).filter(({ act }) => act === 'write').every(({ value }) => (JSON.parse(value!) as { state: string }).state === 'ending'));
  assert.deepEqual([server.sessions[0]!.alive, store.entries.size], [false, 0]);
});

test('an answer that comes after the sign-out reaches no one', async () => {
  const { server, signedIn } = world();
  const { account, sessions } = await signedIn();
  let answer = () => undefined as void;
  server.upset(ACCESS, async found => { await new Promise<void>(resolve => { answer = resolve; }); return found; });
  const asked = sessions.ask('access');
  await settle();
  const leaving = account.signOut();
  answer();
  assert.deepEqual(await asked, { kind: 'signed_out' });
  await leaving;
});

test('a read that fails is not an empty store: nothing opens, nothing is deleted, and the front or the person tries again', async () => {
  for (const again of ['front', 'tryAgain'] as const) {
    const { server, store, open, signedIn, entries } = world();
    await signedIn();
    const kept = entries();
    store.refuses = act => act === 'read';
    const { account } = await open();
    assert.deepEqual([account.getSnapshot().step, account.getSnapshot().notice?.key], ['unread', 'unread']);
    // One entry that cannot be read is enough.
    store.refuses = (act, name) => act === 'read' && name === 'glow.session.3';
    await account[again]();
    assert.equal(account.getSnapshot().step, 'unread');
    assert.deepEqual([entries(), server.count(REFRESH)], [kept, 0]);
    store.refuses = () => false;
    await account[again]();
    assert.equal(account.getSnapshot().step, 'signed_in');
  }
});

test('a write that fails leaves the session to live until the app closes, and is tried again at the front', async () => {
  const { server, store, clock, open, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  clock.move(RUN_OUT);
  store.refuses = act => act === 'write';
  const kept = entries();
  assert.equal((await sessions.ask('access')).kind, 'data');
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept, entries()], ['signed_in', false, kept]);
  store.refuses = () => false;
  await account.front();
  assert.deepEqual([account.getSnapshot().kept, entries()], [true, { 'glow.session.1': { v: 1, state: 'open', refresh: server.sessions[0]!.refresh } }]);
  assert.equal((await open()).account.getSnapshot().step, 'signed_in');
});

for (const unread of [null, 'glow.session.3']) test(`a sign-in made before secure storage had answered is stored once it does, ${unread ? 'with one entry still unread' : 'with every entry read'}`, async () => {
  const { server, store, open, entries } = world();
  store.refuses = () => true;
  const { account } = await open();
  account.signInInstead();
  store.refuses = (_, name) => name === unread;
  await account.signIn('someone@example.invalid', 'a long password');
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept], ['signed_in', true]);
  assert.deepEqual(entries(), { 'glow.session.1': { v: 1, state: 'open', refresh: server.sessions[0]!.refresh } });
  store.refuses = () => false;
  assert.equal((await open()).account.getSnapshot().step, 'signed_in');
});

for (const step of ['signed_in', 'unreachable'] as const) test(`one that secure storage refuses until later is stored when the app comes to the front, at the step ${step}`, async () => {
  const { server, store, open, entries } = world();
  store.refuses = () => true;
  const { account } = await open();
  account.signInInstead();
  if (step === 'unreachable') server.upset(ACCESS, 'never');
  await account.signIn('someone@example.invalid', 'a long password');
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept, entries()], [step, false, {}]);
  store.refuses = () => false; server.away = true;
  await account.front();
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept, Object.values(entries()).map(({ state }) => state)], [step, true, ['open']]);
});

/** The writes of a log, and the most entries that said `open` at any one moment of it. */
const written = (log: ReturnType<typeof world>['store']['log']) => {
  const states = new Map<string, string>(), writes: string[] = [];
  let most = 0;
  for (const { act, name, value } of log) {
    const state = value === null ? 'gone' : (JSON.parse(value) as { state?: string }).state;
    if (!name.startsWith('glow.session') || !state) continue;
    states.set(name, state);
    if (act === 'write') writes.push(`${name.slice(5)}:${state}`);
    most = Math.max(most, [...states.values()].filter(each => each === 'open').length);
  }
  return { writes, most };
};
for (const unread of [null, 'glow.session.4']) test(`an old entry that says open is marked before the new sign-in is stored, ${unread ? 'with one entry still unread' : 'with every entry read'}`, async () => {
  const { server, store, open, signedIn } = world();
  await signedIn();
  store.refuses = () => true;
  const { account } = await open();
  account.signInInstead();
  store.refuses = (_, name) => name === unread;
  await account.signIn('another@example.invalid', 'another password');
  const { writes, most } = written(store.log);
  assert.deepEqual([writes.slice(0, 3), most], [['session.1:open', 'session.1:ending', 'session.2:open'], 1]);
  assert.equal(account.getSnapshot().kept, true);
  store.refuses = () => false;
  assert.equal((await open()).account.getSnapshot().step, 'signed_in');
  assert.equal(server.sessions[1]!.alive, true);
});

test('the same order holds when an earlier sign-out ends while the entries are being read', async () => {
  const { server, store, open, signedIn } = world();
  await signedIn();
  store.refuses = () => true;
  const { account } = await open();
  account.signInInstead();
  await account.signIn('another@example.invalid', 'another password');
  let end = () => undefined as void, answer = () => undefined as void;
  server.upset(SIGN_OUT, async found => { await new Promise<void>(resolve => { end = resolve; }); return found; });
  const leaving = account.signOut();
  await account.signIn('third@example.invalid', 'a third password');
  assert.equal(account.getSnapshot().kept, false);
  store.refuses = () => false;
  const read = store.read.bind(store);
  store.read = async name => { if (name === 'glow.session.4') await new Promise<void>(resolve => { answer = resolve; }); return read(name); };
  const front = account.front();
  await settle(); end(); await settle(); answer();
  await Promise.all([front, leaving]);
  const { writes, most } = written(store.log);
  assert.deepEqual([writes.slice(0, 3), most, account.getSnapshot().kept], [['session.1:open', 'session.1:ending', 'session.2:open'], 1, true]);
});

// One rule for the order of the writes (DM-128): an open session gets its name at the end of a load alone. N1 to N5 are the Dev Manager's own cases.
type W = ReturnType<typeof world>;
/** The most entries that said open at any one write. */
const watch = (store: W['store']) => { let most = 0; const write = store.write.bind(store); store.write = async (n, v) => { await write(n, v); most = Math.max(most, [...store.entries].filter(([m, w]) => m.startsWith('glow.session') && w.includes('"state":"open"')).length); }; return () => most; };
/** Holds the next operation on a name until it is let go. */
const hold = (store: W['store'], act: 'read' | 'remove', name: string) => { let go = () => undefined as void; const real = (store[act] as (n: string) => Promise<never>).bind(store); (store as unknown as Record<string, unknown>)[act] = async (n: string) => { if (n === name) await new Promise<void>(r => { go = r; }); return real(n); }; return () => go(); };
const entry = async ({ server }: W, state: 'open' | 'ending') => { const { meta } = await (await server.fetch(`${ORIGIN}/_allauth/app/v1/auth/login`, { method: 'POST', headers: {}, body: '{"email":"old@example.invalid"}' })).json() as { meta: { refresh_token: string } }; return JSON.stringify({ v: 1, state, refresh: meta.refresh_token }); };
const turns = async (n: number) => { for (let i = 0; i < n; i++) await settle(); };

/** An older entry that says open, and an app that could read none of them: the person has chosen to sign in anew. */
const unread = async (w: W, name: string) => { w.store.entries.set(name, await entry(w, 'open')); w.store.refuses = () => true; const { account } = await w.open(); account.signInInstead(); return account; };
const stored = (account: Awaited<ReturnType<typeof unread>>, most: () => number) => { const { step, kept } = account.getSnapshot(); assert.deepEqual([most(), step, kept], [1, 'signed_in', true]); };

test('an older entry is marked first when a name is freed while the front has not reached that entry (the review)', async () => {
  const w = world(), { server, store } = w, account = await unread(w, 'glow.session.4');
  await account.signIn('b@example.invalid', 'pw');
  let end = () => undefined as void;
  server.upset(SIGN_OUT, async found => { await new Promise<void>(resolve => { end = resolve; }); return found; });
  const leaving = account.signOut(); await turns(4);
  await account.signIn('c@example.invalid', 'pw');
  store.refuses = () => false;
  const most = watch(store), go = hold(store, 'read', 'glow.session.3'), front = account.front();
  await turns(2); end(); await turns(6); go();
  await Promise.all([front, leaving]); await turns(4);
  stored(account, most);
});
test('... when someone signs in while the front still reads the entries', async () => {
  const w = world(), { store } = w, account = await unread(w, 'glow.session.4');
  store.refuses = () => false;
  const most = watch(store), go = hold(store, 'read', 'glow.session.4'), front = account.front();
  await turns(2);
  const signing = account.signIn('b@example.invalid', 'pw');
  await turns(8); go();
  await Promise.all([front, signing]); await turns(2);
  stored(account, most);
});
test('... when someone signs in after the front could read every entry but that one, which answers by then', async () => {
  const w = world(), { store } = w, account = await unread(w, 'glow.session.4');
  store.refuses = (_, name) => name === 'glow.session.4';
  await account.front();
  store.refuses = () => false;
  const most = watch(store);
  await account.signIn('b@example.invalid', 'pw'); await turns(2);
  stored(account, most);
});
test('... when that entry did not answer the front, and the sign-in is made before the front has asked for the last one: it is asked for again', async () => {
  const w = world(), { store } = w, account = await unread(w, 'glow.session.1');
  store.refuses = (_, name) => name === 'glow.session.1';
  const most = watch(store), go = hold(store, 'read', 'glow.session.4'), front = account.front();
  await turns(4); store.refuses = () => false;
  const signing = account.signIn('b@example.invalid', 'pw');
  await turns(4); go();
  await Promise.all([front, signing]); await turns(2);
  stored(account, most);
});
test('... when there are two of them, and the front has read the last entry before both are marked', async () => {
  const w = world(), { store } = w;
  for (const name of ['glow.session.1', 'glow.session.2']) store.entries.set(name, await entry(w, 'open'));
  store.refuses = (_, name) => name === 'glow.session.4';
  const { account } = await w.open(); account.signInInstead(); store.refuses = () => false;
  const most = watch(store), go = hold(store, 'read', 'glow.session.4'), front = account.front();
  await turns(2);
  const signing = account.signIn('b@example.invalid', 'pw');
  await turns(4); go();
  await Promise.all([front, signing]); await turns(2);
  stored(account, most);
});
test('a session that is over by the time its sign-out could be stored leaves alone the name that somebody else has by then', async () => {
  const w = world(), { server, store, entries } = w; store.refuses = () => true;
  const { account } = await w.open(); account.signInInstead(); await account.signIn('a@example.invalid', 'pw');
  store.refuses = (_, name) => name === 'glow.session.4';
  let written = () => undefined as void, held = false;
  const write = store.write.bind(store);
  store.write = async (name, value) => { if (!held) { held = true; await new Promise<void>(resolve => { written = resolve; }); } await write(name, value); };
  const leaving = account.signOut(); await turns(2);
  assert.equal(held, true);
  // The front has the last entry asked for again, and that takes its time. Meanwhile the first session ends, and the next person signs in.
  store.refuses = () => false;
  const go = hold(store, 'read', 'glow.session.4'), front = account.front(); written(); await turns(2);
  const signing = account.signIn('b@example.invalid', 'pw'); await turns(8); go();
  await Promise.all([leaving, front, signing]); await turns(4);
  assert.deepEqual([server.sessions.map(({ alive }) => alive), entries()], [[false, true], { 'glow.session.1': { v: 1, state: 'open', refresh: server.sessions[1]!.refresh } }]);
  assert.equal(account.getSnapshot().kept, true);
});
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

// Four points of C2's delta review (AC2's brief, AC2-A's check 10).
test('a load that throws ends itself and no other: the next one works, and so does one asked for meanwhile', async () => {
  for (const meanwhile of [false, true]) {
    const { store, open, entries } = world();
    store.refuses = () => true;
    const { account, sessions } = await open();
    account.signInInstead();
    store.refuses = () => false;
    const said = sessions.onChanged;
    let thrown = 0;
    sessions.onChanged = () => { if (thrown === 0) { thrown += 1; throw new Error('a listener'); } said(); };
    // It throws at the end of its first load alone.
    const first = sessions.load().then(() => 'ended', () => 'threw'), second = meanwhile ? sessions.load() : null;
    assert.equal(await first, meanwhile ? 'ended' : 'threw');
    if (second) assert.equal(await second, true);
    assert.equal(thrown, 1);
    assert.equal(await sessions.load(), true);
    await account.signIn('someone@example.invalid', 'a long password');
    assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept, Object.keys(entries())], ['signed_in', true, ['glow.session.1']]);
  }
});
test('at the front an older entry is asked for, and marked, before a sign-in\'s own refused write is tried again', async () => {
  const w = world(), { store } = w, account = await unread(w, 'glow.session.4');
  // The older entry does not answer the sign-in, which gets a name. Its own first write is refused.
  store.refuses = (act, name) => act === 'read' ? name === 'glow.session.4' : true;
  await account.signIn('b@example.invalid', 'pw');
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().kept], ['signed_in', false]);
  store.refuses = () => false;
  const most = watch(store), before = store.log.length;
  await account.front(); await turns(4);
  stored(account, most);
  assert.deepEqual(written(store.log.slice(before)).writes.slice(0, 2), ['session.4:ending', 'session.1:open']);
});
test('two sessions without a name both get one in the same load, whoever is open first', async () => {
  const w = world(), { server, store, entries } = w; store.refuses = () => true;
  const { account, sessions } = await w.open(); account.signInInstead(); await account.signIn('a@example.invalid', 'pw');
  server.upset('auth/session', ...Array(40).fill('never')); server.upset('tokens/refresh', ...Array(80).fill('never'));
  await account.signOut(); await account.signIn('b@example.invalid', 'pw');
  assert.deepEqual(entries(), {});
  store.refuses = () => false;
  await sessions.load();
  assert.deepEqual(entries(), { 'glow.session.1': { v: 1, state: 'open', refresh: server.sessions[1]!.refresh }, 'glow.session.2': { v: 1, state: 'ending', refresh: server.sessions[0]!.refresh } });
});

test('a sign-out whose mark cannot be written says so, goes on, and is marked at the front', async () => {
  const { server, store, signedIn, entries } = world();
  const { account } = await signedIn();
  store.refuses = act => act !== 'read'; server.away = true;
  await account.signOut();
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().leaving], ['signed_out', 'unsaved']);
  store.refuses = () => false;
  await account.front();
  assert.deepEqual([account.getSnapshot().leaving, entries()['glow.session.1']?.state], ['waiting', 'ending']);
});

for (const refused of [true, false]) test(`while the server has not answered a sign-out, ${refused ? 'the app says at once that the mark could not be stored' : 'a mark that is stored says nothing yet'}`, async () => {
  const { server, store, signedIn, entries } = world();
  const { account } = await signedIn();
  let answer = () => undefined as void;
  server.upset(SIGN_OUT, async found => { await new Promise<void>(resolve => { answer = resolve; }); return found; });
  store.refuses = act => refused && act === 'write';
  const said: (string | null)[] = [];
  account.subscribe(() => { said.push(account.getSnapshot().leaving); });
  const leaving = account.signOut();
  await settle();
  assert.equal(server.count(SIGN_OUT, 'DELETE'), 1);
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().leaving, entries()['glow.session.1']?.state], ['signed_out', refused ? 'unsaved' : null, refused ? 'open' : 'ending']);
  if (!refused) assert.ok(said.every(each => each === null));
  answer(); await leaving;
  assert.deepEqual([account.getSnapshot().leaving, server.sessions[0]!.alive, entries()], [null, false, {}]);
});

test('the start alone finishes a sign-out from before: nothing else is asked for', async () => {
  const { server, open, signedIn, entries } = world();
  const { account } = await signedIn();
  server.away = true;
  await account.signOut();
  server.away = false;
  assert.deepEqual([server.sessions[0]!.alive, entries()['glow.session.1']?.state], [true, 'ending']);
  const again = await open(); await settle();
  assert.deepEqual([server.sessions[0]!.alive, entries()], [false, {}]);
  assert.deepEqual([again.account.getSnapshot().step, again.account.getSnapshot().leaving], ['signed_out', null]);
});

test('two entries that both say open are both ended, and neither is opened', async () => {
  const { server, store, open, signedIn, entries } = world();
  const { account, sessions } = await signedIn();
  // The mark is not written, someone else signs in, and the app is stopped before anything is set right.
  store.refuses = (act, name) => act !== 'read' && name === 'glow.session.1';
  server.upset(SIGN_OUT, ...Array(4).fill('never')); server.upset(REFRESH, ...Array(8).fill('never'));
  await account.signOut(); await account.signIn('another@example.invalid', 'another password'); await sessions.finish();
  assert.deepEqual(Object.values(entries()).map(({ state }) => state), ['open', 'open']);
  store.refuses = () => false; server.away = true;
  const again = await open(); await again.sessions.finish();
  assert.equal(again.account.getSnapshot().step, 'signed_out');
  assert.deepEqual(Object.values(entries()).map(({ state }) => state), ['ending', 'ending']);
});

test('an entry in a form that this version does not know signs nobody in, and is removed', async () => {
  const { store, open } = world();
  store.entries.set('glow.session.2', '{"v":9,"token":"x"}'); store.entries.set('glow.code', 'x');
  const { account } = await open();
  assert.deepEqual([account.getSnapshot().step, store.entries.size], ['signed_out', 0]);
});

/**
 * The table of stops in AC1-B's record: at every operation of a sign-in, a refresh and a sign-out,
 * before it takes effect and after ("done"). Each line has the operation, what secure storage then
 * holds, where the app opens, and how many sessions are alive on the server once it has.
 */
const EXPECTED = {
  // 1 the code goes to the server; 2 the session's entry is written; 3 the code's goes; 4 the account is asked for.
  'a sign-in after a code': ['1 | code:verify | verify | 0 alive', '1 done | code:verify | verify | 1 alive', '2 | code:verify | verify | 1 alive',
    '2 done | code:verify session.1:open | signed_in | 1 alive', '3 | code:verify session.1:open | signed_in | 1 alive', '3 done | session.1:open | signed_in | 1 alive',
    '4 | session.1:open | signed_in | 1 alive', '4 done | session.1:open | signed_in | 1 alive'],
  // 1 the refresh; 2 the new token is written; 3 the request that waited for it.
  'a refresh': ['1 | session.1:open | signed_in | 1 alive', '1 done | session.1:open | signed_out | 0 alive', '2 | session.1:open | signed_out | 0 alive',
    '2 done | session.1:open | signed_in | 1 alive', '3 | session.1:open | signed_in | 1 alive', '3 done | session.1:open | signed_in | 1 alive'],
  // 1 the mark; 2 a refresh, since the access token had run out; 3 its token is written; 4 the sign-out; 5 the refresh that shows it; 6 the entry goes.
  'a sign-out': ['1 | session.1:open | signed_in | 1 alive', ...['1 done', '2', '2 done', '3', '3 done', '4', '4 done', '5', '5 done', '6'].map(point => `${point} | session.1:ending | signed_out | 0 alive`), '6 done | nothing | signed_out | 0 alive'],
};
const RUNS = {
  'a sign-in after a code': { before: 'verify', run: (client: ReturnType<typeof createClient>) => client.account.confirm('ABCD-EFGH') },
  'a refresh': { before: 'signed_in', run: (client: ReturnType<typeof createClient>) => client.sessions.ask('access') },
  'a sign-out': { before: 'signed_in', run: (client: ReturnType<typeof createClient>) => client.account.signOut() },
} as const;
for (const [name, { before, run }] of Object.entries(RUNS)) test(`stopped at any point of ${name}, the app opens again as the record's table says`, async () => {
  const seen: string[] = [];
  for (let operation = 1; ; operation++) {
    let ended = false;
    for (const tookEffect of [false, true]) {
      const { server, store, clock, open, entries } = world();
      const stop = stoppable(server, store), client = createClient({ origin: ORIGIN, fetch: stop.fetch, store: stop.store, clock });
      await client.account.start();
      if (before === 'verify') await client.account.signUp('someone@example.invalid', 'a long password');
      else await client.account.signIn('someone@example.invalid', 'a long password');
      assert.equal(client.account.getSnapshot().step, before);
      if (name !== 'a sign-in after a code') clock.move(RUN_OUT);
      stop.stopAt(operation, tookEffect);
      void run(client);
      for (let turns = 0; turns < 40; turns++) await settle();
      ended = stop.operations < operation;
      if (ended) break;
      const found = Object.entries(entries()).map(([entry, value]) => `${entry.slice(5)}:${String(value.state ?? value.step)}`).join(' ') || 'nothing';
      const again = await open(); await again.sessions.finish(); await settle();
      const { step, leaving } = again.account.getSnapshot(), alive = server.sessions.filter(session => session.alive).length;
      seen.push(`${operation}${tookEffect ? ' done' : ''} | ${found} | ${step} | ${alive} alive`);
      assert.equal(leaving, null);
    }
    if (ended) break;
  }
  assert.deepEqual(seen, EXPECTED[name as keyof typeof EXPECTED]);
});
