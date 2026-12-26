import assert from 'node:assert/strict';
import test from 'node:test';
import type { Clock, Fetch } from '../src/api/transport.ts';
import { createClient } from '../src/account/client.ts';
import { LastingStore, stoppable } from '../src/account/testing.ts';
import { counted, mailedCode, newAddress, newPassword, otherCode, recordAnswer, recordRequest, room, SERVER } from './harness.ts';

/**
 * The app's own client against Glow's real server, on a throwaway database: what a page cannot show.
 * Nothing stands in for the server. To lose or alter an answer, the request function is wrapped; the
 * clock is the app's alone, so the server would still take a token that the app calls old.
 */
const REFRESH = 'tokens/refresh', SIGN_OUT = 'auth/session', ACCESS = 'account/access', RUN_OUT = 300_000;
type Upset = 'never' | 'lost' | 'token refused' | ((response: Response) => Promise<Response>);

/** A phone: its secure storage, its clock and its connection, which outlive the app that is opened on it. */
class Phone {
  readonly store = new LastingStore();
  readonly asked: { route: string; method: string }[] = [];
  readonly #upsets: { route: string; upset: Upset }[] = [];
  #ahead = 0;
  away = false;
  readonly clock: Clock = { now: () => Date.now() + this.#ahead, after: (milliseconds, then) => { const timer = setTimeout(then, milliseconds); timer.unref(); return () => { clearTimeout(timer); }; } };
  move(milliseconds: number) { this.#ahead += milliseconds; }
  upset(route: string, ...upsets: Upset[]) { for (const upset of upsets) this.#upsets.push({ route, upset }); }
  count(route: string) { return this.asked.filter(request => request.route.endsWith(route)).length; }
  entries() { return Object.fromEntries([...this.store.entries].map(([name, value]) => [name, JSON.parse(value) as Record<string, string>])); }

  readonly fetch: Fetch = async (input, init) => {
    this.asked.push({ route: input, method: init.method! });
    const at = this.#upsets.findIndex(({ route }) => input.endsWith(route)), upset = at < 0 ? undefined : this.#upsets.splice(at, 1)[0]!.upset;
    if (this.away || upset === 'never') throw new TypeError('no connection');
    counted(input);
    // One changed letter in the signature: the server refuses it as it refuses one that it has let go.
    const headers = { ...init.headers as Record<string, string> };
    if (upset === 'token refused') headers.Authorization = headers.Authorization!.replace(/.{5}$/, tail => tail.startsWith('A') ? `B${tail.slice(1)}` : `A${tail.slice(1)}`);
    recordRequest(headers, init.body as string | undefined);
    const response = await fetch(input, { ...init, headers }), text = await response.text();
    recordAnswer(text);
    if (upset === 'lost') throw new TypeError('the connection closed');
    const answer = new Response(text, { status: response.status, headers: response.headers });
    return typeof upset === 'function' ? upset(answer) : answer;
  };
  async open() { const client = createClient({ origin: SERVER, fetch: this.fetch, store: this.store, clock: this.clock }); await client.account.start(); return client; }
}
const step = ({ account }: { account: { getSnapshot(): { step: string } } }) => account.getSnapshot().step;
const said = ({ account }: { account: { getSnapshot(): { notice: { key: string } | null } } }) => account.getSnapshot().notice?.key;

const made: { address: string; password: string }[] = [];
/** Signs up on a phone and confirms the address with the mailed code. */
async function signUp(phone: Phone) {
  const person = { address: newAddress(), password: newPassword() }, client = await phone.open();
  await client.account.signUp(person.address, person.password);
  assert.equal(step(client), 'verify');
  await client.account.confirm(await mailedCode(person.address));
  assert.equal(step(client), 'signed_in');
  made.push(person);
  return { ...client, person };
}
/** Phones that a case has left signed in. The next case opens the app on one, so that few cases spend a sign-in. */
const idle: Phone[] = [];
async function signIn() {
  const left = idle.pop(), phone = left ?? new Phone();
  if (!left) await room('auth/login', 1);
  const client = await phone.open();
  if (!left) await client.account.signIn(made[0]!.address, made[0]!.password);
  assert.equal(step(client), 'signed_in', said(client));
  phone.asked.length = 0;
  return { ...client, phone };
}
/** Whether the server still takes a phone's session: by its own answer to a request, and with no refresh. */
const alive = async ({ sessions }: Pick<Awaited<ReturnType<typeof signIn>>, 'sessions'>) => (await sessions.ask('access', 'person')).kind === 'data';

test('sign up, enter the mailed code, close the app and open it again: signed in, by one refresh, with the refresh token alone kept', async () => {
  const phone = new Phone();
  await signUp(phone);
  assert.deepEqual(Object.keys(phone.entries()), ['glow.session.1']);
  assert.deepEqual(Object.keys(phone.entries()['glow.session.1']!).sort(), ['refresh', 'state', 'v']);
  assert.ok(phone.store.log.some(({ act, name }) => act === 'write' && name === 'glow.code'), 'the step\'s token was kept while its code was awaited');
  assert.equal(phone.count(REFRESH), 0);
  const before = phone.entries()['glow.session.1']!.refresh, again = await phone.open();
  assert.equal(step(again), 'signed_in');
  assert.equal(phone.count(REFRESH), 1);
  assert.notEqual(phone.entries()['glow.session.1']!.refresh, before);
  idle.push(phone);
});

test('closed while the code is awaited, the app opens again on it, and the code still works', async () => {
  const phone = new Phone(), first = await phone.open(), address = newAddress();
  await first.account.signUp(address, newPassword());
  const again = await phone.open();
  assert.equal(step(again), 'verify');
  await again.account.confirm(await mailedCode(address));
  assert.equal(step(again), 'signed_in');
  idle.push(phone);
});

test('300 seconds on, by the app\'s clock, one refresh serves ten requests at once; and so it does when the server had refused the token first', async () => {
  const { phone, sessions } = await signIn();
  phone.move(RUN_OUT);
  const ten = () => Promise.all(Array.from({ length: 10 }, async () => (await sessions.ask('access')).kind));
  assert.deepEqual(await ten(), Array(10).fill('data'));
  assert.equal(phone.count(REFRESH), 1);
  phone.upset(ACCESS, ...Array<Upset>(10).fill('token refused'));
  assert.deepEqual(await ten(), Array(10).fill('data'));
  assert.equal(phone.count(REFRESH), 2);
  idle.push(phone);
});

test('a refresh that never arrived is sent once more and completes; one whose answer was lost ends the session, and the person is asked to sign in', async () => {
  const client = await signIn(), { phone, sessions } = client;
  phone.move(RUN_OUT); phone.upset(REFRESH, 'never');
  assert.equal((await sessions.ask('access')).kind, 'data');
  assert.equal(phone.count(REFRESH), 2);
  phone.move(RUN_OUT); phone.upset(REFRESH, 'lost');
  assert.equal((await sessions.ask('access')).kind, 'signed_out');
  assert.equal(phone.count(REFRESH), 4);
  assert.deepEqual([step(client), said(client), phone.entries()], ['signed_out', 'sign_in_again', {}]);
});

test('with no answer at all the token stays, and the app opened without a connection is not signed in until the server says so', async () => {
  const { phone, sessions } = await signIn();
  phone.move(RUN_OUT); phone.away = true;
  assert.equal((await sessions.ask('access')).kind, 'no_answer');
  assert.equal((await sessions.ask('access')).kind, 'no_answer');
  assert.equal(phone.count(REFRESH), 2);
  const again = await phone.open();
  assert.deepEqual([step(again), said(again)], ['unreachable', 'cannot_reach']);
  phone.away = false;
  await again.account.front();
  assert.equal(step(again), 'signed_in');
  idle.push(phone);
});

test('an altered answer signs nobody in', async () => {
  const phone = new Phone(), client = await phone.open(), person = made[0]!;
  const alter = (change: (body: { meta: Record<string, unknown> }) => void): Upset => async response => { const body = await response.json() as { meta: Record<string, unknown> }; change(body); return new Response(JSON.stringify(body), { status: response.status, headers: response.headers }); };
  for (const upset of [alter(body => { body.meta.extra = true; }), alter(body => { delete body.meta.refresh_token; }), alter(body => { body.meta.access_token = 7; })]) {
    phone.upset('auth/login', upset);
    await client.account.signIn(person.address, person.password);
    assert.deepEqual([step(client), said(client), phone.entries()], ['signed_out', 'fault', {}]);
  }
});

test('a sign-out with no connection closes the app at once, survives a restart, and ends that one session and no other when the connection is back', async () => {
  const { phone, account } = await signIn(), other = await signIn();
  phone.away = true;
  const leaving = account.signOut();
  assert.equal(account.getSnapshot().step, 'signed_out');
  await leaving;
  assert.deepEqual([account.getSnapshot().leaving, phone.entries()['glow.session.1']?.state], ['waiting', 'ending']);
  const again = await phone.open(); await again.sessions.finish();
  assert.deepEqual([step(again), again.account.getSnapshot().leaving], ['signed_out', 'waiting']);
  const refresh = phone.entries()['glow.session.1']!.refresh!;
  phone.away = false;
  await again.account.front();
  assert.deepEqual([phone.entries(), again.account.getSnapshot().leaving], [{}, null]);
  assert.equal(await alive(other), true);
  idle.push(other.phone);
  // The entry as it was: the server has let that session go.
  const later = new Phone(); later.store.entries.set('glow.session.1', JSON.stringify({ v: 1, state: 'open', refresh }));
  assert.equal(step(await later.open()), 'signed_out');
});

test('a sign-out whose access token the server had let go, unknown to the app, is not taken as finished by its 401', async () => {
  const { phone, account } = await signIn();
  phone.upset(SIGN_OUT, 'token refused');
  await account.signOut();
  assert.deepEqual([phone.count(SIGN_OUT), phone.count(REFRESH), phone.entries()], [2, 2, {}]);
});

test('a sign-out whose last refresh has its answer lost is over all the same', async () => {
  const { phone, account } = await signIn();
  phone.upset(REFRESH, 'lost');
  await account.signOut();
  assert.deepEqual([phone.count(SIGN_OUT), phone.count(REFRESH), phone.entries()], [1, 2, {}]);
});

test('someone else signs in while a session waits to end, and that sign-in\'s own answer sets the ending off', async () => {
  const { phone, account, sessions } = await signIn(), second = (await signUp(new Phone())).person;
  phone.away = true; await account.signOut(); phone.away = false;
  await account.signIn(second.address, second.password); await sessions.finish();
  assert.equal(account.getSnapshot().step, 'signed_in');
  assert.deepEqual(Object.values(phone.entries()).map(({ state }) => state), ['open']);
  assert.equal(step(await phone.open()), 'signed_in');
  idle.push(phone);
});

test('recovery elsewhere: the code first, then the new password; the old one is refused, and a phone that was signed in is asked to sign in', async () => {
  const phone = new Phone(), { person } = await signUp(phone), client = await new Phone().open();
  const old = person.password, fresh = newPassword();
  client.account.recover(); await client.account.askRecovery(person.address);
  assert.equal(step(client), 'recover_code');
  const code = await mailedCode(person.address);
  await client.account.checkCode(otherCode(code)); assert.deepEqual([step(client), said(client)], ['recover_code', 'code_wrong']);
  await client.account.checkCode(code); assert.equal(step(client), 'recover_password');
  await client.account.savePassword(newPassword().slice(0, 9)); assert.deepEqual([step(client), said(client)], ['recover_password', 'password_short']);
  await client.account.savePassword(fresh); assert.deepEqual([step(client), said(client)], ['signed_out', 'password_saved']);
  await client.account.signIn(person.address, old); assert.deepEqual([step(client), said(client)], ['signed_out', 'not_signed_in']);
  await client.account.signIn(person.address, fresh); assert.equal(step(client), 'signed_in');
  person.password = fresh;
  const again = await phone.open();
  assert.deepEqual([step(again), said(again), phone.entries()], ['signed_out', 'sign_in_again', {}]);
});

test('a taken address at sign-up, and one with no account at recovery, say what any other says, through the code\'s limit', async () => {
  // Ten seconds after its last message, the taken address is mailed again as a new one is (SV1's record).
  await new Promise(resolve => { setTimeout(resolve, 10_500); });
  const through = async (act: 'signUp' | 'askRecovery', address: string) => {
    const phone = new Phone(), client = await phone.open(), seen: unknown[] = [], wrong = otherCode(null);
    if (act === 'askRecovery') client.account.recover();
    await (act === 'signUp' ? client.account.signUp(address, newPassword()) : client.account.askRecovery(address));
    seen.push(step(client), said(client));
    for (let tries = 0; tries < 4; tries++) { await (act === 'signUp' ? client.account.confirm(wrong) : client.account.checkCode(wrong)); seen.push(step(client), said(client), Object.keys(phone.entries())); }
    return seen;
  };
  const taken = await through('signUp', made[0]!.address);
  assert.deepEqual(taken, await through('signUp', newAddress()));
  assert.deepEqual(taken.slice(-3), ['verify_again', 'code_over', []]);
  const known = await through('askRecovery', made[0]!.address);
  assert.deepEqual(known, await through('askRecovery', newAddress()));
  assert.deepEqual(known.slice(-3), ['recover', 'code_over_recovery', []]);
});

// The record's table of stops, on the real server: what the next start finds, and that no sign-out is left unfinished.
const RUNS = {
  'a sign-in after a code': ['verify', 'verify', 'verify', 'signed_in', 'signed_in', 'signed_in', 'signed_in', 'signed_in'],
  'a refresh': ['signed_in', 'signed_out', 'signed_out', 'signed_in', 'signed_in', 'signed_in'],
  'a sign-out': ['signed_in', ...Array<string>(11).fill('signed_out')],
};
/** With fewer operations than the table has, a stop would never come: the case then fails here, and says at which one. */
async function reached(stopped: Promise<void>, what: string) {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => { reject(new Error(`${what} did not come within 20 seconds`)); }, 20_000); });
  try { await Promise.race([stopped, late]); } finally { clearTimeout(timer); }
}
for (const [name, opens] of Object.entries(RUNS)) test(`stopped at any point of ${name}, the app opens again as the table says`, async () => {
  await (name === 'a sign-in after a code' ? room('auth/signup', opens.length) : room('auth/login', opens.length - idle.length));
  const seen = await Promise.all(opens.map(async (_, index) => {
    const phone = name === 'a sign-in after a code' ? new Phone() : idle.pop() ?? new Phone(), stop = stoppable(phone, phone.store), client = createClient({ origin: SERVER, fetch: stop.fetch, store: stop.store, clock: phone.clock });
    await client.account.start();
    let code = '';
    if (name === 'a sign-in after a code') { const address = newAddress(); await client.account.signUp(address, newPassword()); code = await mailedCode(address); }
    else {
      if (step(client) !== 'signed_in') await client.account.signIn(made[0]!.address, made[0]!.password);
      assert.equal(step(client), 'signed_in', said(client));
      phone.move(RUN_OUT);
    }
    stop.stopAt(Math.floor(index / 2) + 1, index % 2 === 1);
    void (name === 'a refresh' ? client.sessions.ask('access') : name === 'a sign-out' ? client.account.signOut() : client.account.confirm(code));
    await reached(stop.stopped, `operation ${Math.floor(index / 2) + 1} of ${name}`);
    const again = await phone.open(); await again.sessions.finish();
    assert.equal(again.account.getSnapshot().leaving, null);
    if (step(again) === 'signed_out') assert.deepEqual(phone.entries(), {}); else if (step(again) === 'signed_in') idle.push(phone);
    return step(again);
  }));
  assert.deepEqual(seen, opens);
});
