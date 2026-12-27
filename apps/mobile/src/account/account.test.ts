import assert from 'node:assert/strict';
import test from 'node:test';
import type { Account, Step } from './account.ts';
import { createClient } from './client.ts';
import { DOING, LEAVING, NOT_KEPT, NOTICES, noticeForCodes, type NoticeKey } from './copy.ts';
import { ANSWERS, ORIGIN, settle, world } from './testing.ts';

const EMAIL = 'someone@example.invalid', PASSWORD = 'a long password', CODE = 'ABCD-EFGH';
const said = (account: Account): [Step, NoticeKey | undefined] => { const { step, notice, doing } = account.getSnapshot(); assert.equal(doing, null); return [step, notice?.key]; };
type World = ReturnType<typeof world>;
/** The app at each step, with what the person has done to get there. */
const AT: Record<string, (made: World) => Promise<Account>> = {
  signed_out: async ({ open }) => (await open()).account,
  verify: async made => { const account = await AT.signed_out!(made); await account.signUp(EMAIL, PASSWORD); return account; },
  verify_again: async made => { const account = await AT.verify!(made); account.askAgain(); return account; },
  recover: async made => { const account = await AT.signed_out!(made); account.recover(); return account; },
  recover_code: async made => { const account = await AT.recover!(made); await account.askRecovery(EMAIL); return account; },
  recover_password: async made => { const account = await AT.recover_code!(made); await account.checkCode(CODE); return account; },
};
const PATHS = { signUp: 'auth/signup', signIn: 'auth/login', confirm: 'auth/email/verify', askRecovery: 'auth/password/request', checkCode: 'auth/password/reset', savePassword: 'auth/password/reset' } as const;
const ACTS: Record<keyof typeof PATHS, (account: Account) => Promise<void>> = {
  signUp: account => account.signUp(EMAIL, PASSWORD), signIn: account => account.signIn(EMAIL, PASSWORD), confirm: account => account.confirm(CODE),
  askRecovery: account => account.askRecovery(EMAIL), checkCode: account => account.checkCode(CODE), savePassword: account => account.savePassword(PASSWORD),
};
const { bare, refused } = ANSWERS, fault = () => ANSWERS.error(503, 'provider_unavailable'), S = 's'.repeat(32);

/** The table of answers and words in AC1-B's record: the step, what the person does, what the server answers, and where that leaves them. */
const TABLE: [step: string, act: keyof typeof PATHS, name: string, answer: 'never' | 'lost' | (() => { status: number; body: unknown }), then: Step, says: NoticeKey | undefined][] = [
  ['signed_out', 'signUp', 'a code is on its way', () => ANSWERS.codeSent('verify_email', S), 'verify', undefined],
  ['signed_out', 'signUp', 'a short password', () => refused('password_too_short', 'password'), 'signed_out', 'password_short'],
  ['signed_out', 'signUp', 'a common password', () => refused('password_too_common', 'password'), 'signed_out', 'password_common'],
  ['signed_out', 'signUp', 'a password of numbers', () => refused('password_entirely_numeric', 'password'), 'signed_out', 'password_numbers'],
  ['signed_out', 'signUp', 'no whole address', () => refused('invalid', 'email'), 'signed_out', 'address_wrong'],
  ['signed_out', 'signUp', 'a code with no words here', () => refused('a_new_code', 'email'), 'signed_out', 'not_accepted'],
  ['signed_out', 'signUp', 'a limit', () => bare(429), 'signed_out', 'wait'],
  ['signed_out', 'signUp', 'a server\'s fault', fault, 'signed_out', 'fault'],
  ['signed_out', 'signUp', 'another step\'s code', () => ANSWERS.codeSent('password_reset_by_code', S), 'signed_out', 'fault'],
  ['signed_out', 'signUp', 'a sign-in, which a sign-up never gives', () => ANSWERS.signedIn('a'.repeat(40), 'r'.repeat(40)), 'signed_out', 'fault'],
  ['signed_out', 'signUp', 'no answer', 'never', 'signed_out', 'no_answer'],
  ['signed_out', 'signIn', 'the address is not confirmed yet', () => ANSWERS.codeSent('verify_email', S), 'verify', undefined],
  ['signed_out', 'signIn', 'a password that does not match', () => refused('email_password_mismatch', 'password'), 'signed_out', 'not_signed_in'],
  ['signed_out', 'signIn', 'a right password whose last step failed', () => ANSWERS.unauthenticated(), 'signed_out', 'not_signed_in'],
  ['signed_out', 'signIn', 'a limit reached', () => refused('too_many_login_attempts'), 'signed_out', 'wait'],
  ['signed_out', 'signIn', 'a limit of the network\'s', () => bare(429), 'signed_out', 'wait'],
  ['signed_out', 'signIn', 'a server\'s fault', fault, 'signed_out', 'fault'],
  ['signed_out', 'signIn', 'no answer', 'lost', 'signed_out', 'no_answer'],
  ['verify', 'confirm', 'a wrong code', () => refused('incorrect_code', 'key'), 'verify', 'code_wrong'],
  ['verify', 'confirm', 'a code that ran out, or was tried three times', () => bare(409), 'verify_again', 'code_over'],
  ['verify', 'confirm', 'a step whose session is gone', () => ANSWERS.gone(), 'verify_again', 'code_over'],
  ['verify', 'confirm', 'a confirmed address and no sign-in', () => ANSWERS.unauthenticated(), 'verify_again', 'code_over'],
  ['verify', 'confirm', 'a server\'s fault, which can have spent the code', fault, 'verify', 'code_unsure'],
  ['verify', 'confirm', 'no answer', 'never', 'verify', 'no_answer'],
  ['verify_again', 'signIn', 'a new code', () => ANSWERS.codeSent('verify_email', S), 'verify', 'new_code'],
  ['verify_again', 'signIn', 'within ten seconds of the last message', () => refused('too_many_login_attempts'), 'verify_again', 'wait_a_moment'],
  ['verify_again', 'signIn', 'a password that does not match', () => refused('email_password_mismatch', 'password'), 'verify_again', 'not_signed_in'],
  ['recover', 'askRecovery', 'a code is on its way, whether or not there is an account', () => ANSWERS.codeSent('password_reset_by_code', S), 'recover_code', undefined],
  ['recover', 'askRecovery', 'no whole address', () => refused('invalid', 'email'), 'recover', 'address_wrong'],
  ['recover', 'askRecovery', 'a limit', () => bare(429), 'recover', 'wait'],
  ['recover', 'askRecovery', 'a server\'s fault', fault, 'recover', 'fault'],
  ['recover', 'askRecovery', 'no answer', 'never', 'recover', 'no_answer'],
  ['recover_code', 'checkCode', 'the right code', () => ANSWERS.codeRight(), 'recover_password', undefined],
  ['recover_code', 'checkCode', 'a wrong code', () => refused('incorrect_code', 'key'), 'recover_code', 'code_wrong'],
  ['recover_code', 'checkCode', 'a code that ran out, or was tried three times', () => bare(409), 'recover', 'code_over_recovery'],
  ['recover_code', 'checkCode', 'a limit', () => bare(429), 'recover_code', 'wait'],
  ['recover_code', 'checkCode', 'a server\'s fault', fault, 'recover_code', 'fault'],
  ['recover_code', 'checkCode', 'no answer', 'never', 'recover_code', 'no_answer'],
  ['recover_password', 'savePassword', 'the password is saved', () => ANSWERS.unauthenticated(), 'signed_out', 'password_saved'],
  ['recover_password', 'savePassword', 'a password like the address', () => refused('password_too_similar', 'password'), 'recover_password', 'password_similar'],
  ['recover_password', 'savePassword', 'the time ran out', () => bare(409), 'recover', 'password_late'],
  ['recover_password', 'savePassword', 'a server\'s fault', fault, 'recover_password', 'password_unsure'],
  ['recover_password', 'savePassword', 'no answer', 'lost', 'recover_password', 'password_unsure'],
  ['recover_password', 'savePassword', 'a code that is not right after all', () => refused('incorrect_code', 'key'), 'recover_code', 'code_wrong'],
];
for (const [step, act, name, answer, then, says] of TABLE) test(`${step}, ${act}: ${name}`, async () => {
  const made = world(), account = await AT[step]!(made);
  assert.equal(account.getSnapshot().step, step);
  made.server.upset(PATHS[act], answer);
  const sent = made.server.count(PATHS[act]);
  await ACTS[act](account); await settle();
  assert.deepEqual(said(account), [then, says]);
  assert.equal(made.server.count(PATHS[act]) - sent, 1, 'sent once, and never again by the app');
  assert.equal(account.getSnapshot().address, EMAIL);
  // The step's token is kept while its code is waited for, and no longer.
  const kept = made.entries()['glow.code'];
  assert.equal(Boolean(kept), ['verify', 'recover_code', 'recover_password'].includes(then) || (then === 'verify_again' && says !== 'code_over'));
  // The person can go on: another try from here is taken.
  await account.leave();
  if (account.getSnapshot().step === 'signed_out') { await account.signIn(EMAIL, PASSWORD); assert.equal(account.getSnapshot().step, 'signed_in'); }
  assert.equal(made.entries()['glow.code'], undefined);
});

test('the wait after a message is ten seconds for the address that was mailed, and minutes for any other', async () => {
  const { server, clock, open } = world(), { account } = await open();
  await account.signUp(EMAIL, PASSWORD); await account.leave();
  const limited = async (email: string) => { server.upset('auth/signup', () => bare(429)); await account.signUp(email, PASSWORD); return account.getSnapshot().notice?.key; };
  assert.equal(await limited(` ${EMAIL.toUpperCase()} `), 'wait_a_moment');
  assert.equal(await limited('other@example.invalid'), 'wait');
  clock.move(10_000);
  assert.equal(await limited(EMAIL), 'wait');
  // Once the address is confirmed, a limit on it is one of tries, however lately it was mailed.
  await account.signUp(EMAIL, PASSWORD); await account.confirm(CODE); await account.signOut();
  assert.equal(await limited(EMAIL), 'wait');
});

test('a new code comes by signing in again, and in recovery by asking again: never by the route that sends one again, which the server refuses while a code is pending', async () => {
  const { server, open } = world(), { account } = await open();
  await account.signUp(EMAIL, PASSWORD);
  account.askAgain(); assert.equal(account.getSnapshot().step, 'verify_again');
  account.haveCode(); assert.equal(account.getSnapshot().step, 'verify');
  account.askAgain();
  server.upset('auth/login', () => ANSWERS.codeSent('verify_email', S)); await account.signIn(EMAIL, PASSWORD);
  assert.deepEqual(said(account), ['verify', 'new_code']);
  assert.equal(account.back(), true); await settle();
  account.recover(); await account.askRecovery(EMAIL); await account.recoverAgain(); await account.askRecovery(EMAIL);
  assert.equal(account.getSnapshot().step, 'recover_code');
  assert.deepEqual(server.asked.map(({ method, path }) => `${method} ${path.replace('/_allauth/app/v1/', '')}`), ['POST auth/signup', 'POST auth/login', 'POST auth/password/request', 'POST auth/password/request']);
});

test('Android\'s back button goes back one step, and is the phone\'s own where there is none', async () => {
  for (const [step, back] of [['signed_out', 'signed_out'], ['verify', 'signed_out'], ['verify_again', 'verify'], ['recover', 'signed_out'], ['recover_code', 'signed_out'], ['recover_password', 'signed_out']] as const) {
    const made = world(), account = await AT[step]!(made);
    assert.equal(account.back(), step !== 'signed_out', step); await settle();
    assert.equal(account.getSnapshot().step, back);
    // The person has gone back, so the step's token is gone too.
    assert.equal(made.entries()['glow.code'] !== undefined, back === 'verify', step);
  }
  const { account } = await world().signedIn();
  assert.equal(account.back(), false);
});

test('a sign-out that the person asks for empties the address; a session that the server ended keeps it', async () => {
  const ways = {
    'the person': async ({ account }: Awaited<ReturnType<World['open']>>) => { await account.signOut(); },
    'the server, at a refresh': async ({ sessions }: Awaited<ReturnType<World['open']>>, { server, clock }: World) => { server.end(server.sessions[0]!); clock.move(300_000); await sessions.ask('access'); },
    'the server, by a second 401': async ({ sessions }: Awaited<ReturnType<World['open']>>, { server }: World) => { const no = () => ANSWERS.error(401, 'unauthenticated'); server.upset('account/access', no, no); await sessions.ask('access'); await sessions.finish(); },
  };
  for (const [who, end] of Object.entries(ways)) {
    const made = world(), client = await made.signedIn();
    assert.equal(client.account.getSnapshot().address, EMAIL);
    await end(client, made);
    assert.deepEqual([client.account.getSnapshot().step, client.account.getSnapshot().address], ['signed_out', who === 'the person' ? '' : EMAIL], who);
  }
});

test('whoever leaves recovery, by its button or by Android\'s back, or signs in past an unread entry is known to have an account; at a first start and after a sign-up nobody is', async () => {
  for (const [step, known] of [['signed_out', false], ['verify', false], ['recover', true], ['recover_code', true], ['recover_password', true]] as const) for (const way of ['leave', 'back'] as const) {
    const account = await AT[step]!(world());
    assert.equal(account.known, false, step);
    await account[way](); await settle();
    assert.deepEqual([account.getSnapshot().step, account.known], ['signed_out', known], `${step}, ${way}`);
  }
  const { store, open } = world();
  store.refuses = () => true;
  const { account } = await open();
  assert.deepEqual([account.getSnapshot().step, account.known], ['unread', false]);
  account.signInInstead();
  assert.equal(account.known, true);
});

test('an address or a password left empty, and a code that no mail holds, go nowhere', async () => {
  const { server, open } = world(), { account } = await open();
  await account.signUp('  ', PASSWORD); assert.deepEqual(said(account), ['signed_out', 'address_missing']);
  await account.signIn(EMAIL, ''); assert.deepEqual(said(account), ['signed_out', 'password_missing']);
  await account.signUp(EMAIL, PASSWORD);
  await account.confirm(' '); assert.deepEqual(said(account), ['verify', 'code_missing']);
  for (const typed of ['ABCD\u00e9', 'A:B', 'A'.repeat(33)]) { await account.confirm(typed); assert.deepEqual(said(account), ['verify', 'code_wrong']); }
  assert.deepEqual(server.asked.map(({ path }) => path.split('/').pop()), ['signup']);
  await account.confirm(' abcd efgh ');
  assert.equal(server.asked.find(({ path }) => path.endsWith('verify'))?.body.key, 'abcdefgh');
});

test('closed while a code is awaited, the app opens again on that code; the address is not kept, and neither is a code that was found right', async () => {
  for (const [step, opens] of [['verify', 'verify'], ['recover_code', 'recover_code'], ['recover_password', 'recover_code']] as const) {
    const made = world(), before = await AT[step]!(made);
    const kept = [...made.store.entries.values()].join();
    for (const typed of [EMAIL, PASSWORD, CODE]) assert.ok(!kept.includes(typed), step);
    assert.ok(!JSON.stringify(before.getSnapshot()).includes(CODE) && !JSON.stringify(before.getSnapshot()).includes(PASSWORD));
    const { account } = await made.open();
    assert.deepEqual([account.getSnapshot().step, account.getSnapshot().address], [opens, '']);
    await ACTS[opens === 'verify' ? 'confirm' : 'checkCode'](account);
    assert.equal(account.getSnapshot().step, opens === 'verify' ? 'signed_in' : 'recover_password');
  }
});

test('one thing runs at a time, and a sign-out does not wait for it', async () => {
  const { server, open } = world(), { account } = await open();
  await Promise.all([account.signUp(EMAIL, PASSWORD), account.signUp(EMAIL, PASSWORD), account.leave()]);
  assert.equal(server.count('auth/signup'), 1);
  const slow = world(); await slow.signedIn(); slow.server.away = true;
  const { account: waiting } = await slow.open();
  assert.equal(waiting.getSnapshot().step, 'unreachable');
  slow.server.away = false; slow.server.upset('account/access', () => new Promise(() => undefined));
  void waiting.tryAgain(); await settle();
  assert.equal(waiting.getSnapshot().doing, 'reaching');
  await waiting.signOut();
  assert.deepEqual(said(waiting), ['signed_out', 'signed_out']);
  await waiting.signIn('another@example.invalid', PASSWORD);
  assert.equal(waiting.getSnapshot().step, 'signed_in');
});

for (const next of ['nobody', 'another person'] as const) for (const says of ['yes', 'nothing'] as const) test(`a sign-out right after the server said ${says} at a start leaves no step of a session that is gone, at whatever distance, and ${next} is signed in after it`, async () => {
  for (let distance = 0; distance <= 40; distance++) {
    const { server, store, clock, signedIn } = world(); await signedIn();
    let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; });
    server.upset('account/access', async answer => { await until; if (says === 'nothing') throw new TypeError('the connection closed'); return answer; });
    const { account, sessions, member } = createClient({ origin: ORIGIN, fetch: server.fetch, store, clock }), starting = account.start(); await settle(); await settle();
    assert.deepEqual([account.getSnapshot().doing, sessions.open], ['reaching', true]);
    go(); for (let turn = 0; turn < distance; turn++) await Promise.resolve();
    const leaving = account.signOut(), wrong: string[] = [];
    assert.deepEqual([account.getSnapshot().step, sessions.open], ['signed_out', false]);
    account.subscribe(() => { const { step } = account.getSnapshot(); if ((step === 'signed_in' || step === 'unreachable') && !sessions.open) wrong.push(step); });
    if (next === 'another person') await account.signIn('another@example.invalid', PASSWORD);
    await starting; await leaving; await sessions.finish(); for (let turn = 0; turn < 4; turn++) await settle();
    assert.deepEqual(wrong, [], `${distance}`);
    assert.deepEqual([...said(account), sessions.open, server.sessions.map(({ alive }) => alive)], next === 'another person' ? ['signed_in', undefined, true, [false, true]] : ['signed_out', 'signed_out', false, [false]], `${distance}`);
    assert.deepEqual(member.getSnapshot().held, {});
    // A press does what it says.
    await account.signOut(); assert.equal(account.getSnapshot().step, 'signed_out');
    await account.signIn(EMAIL, PASSWORD); assert.equal(account.getSnapshot().step, 'signed_in');
  }
});

test('the pages before an account open for a start with no session and no code, and in that run not again: after a sign-in, a sign-out, an end or a recovery', async () => {
  const made = world(), { account, sessions } = await made.open(), at = () => account.getSnapshot().welcome;
  assert.deepEqual([account.getSnapshot().step, at(), account.back()], ['signed_out', 'welcome', false], 'Android\'s own button leaves the app from the first of them');
  account.getStarted(); assert.equal(at(), 'how_it_works');
  assert.deepEqual([account.back(), at()], [true, 'welcome']);
  account.getStarted(); account.enter('create'); assert.deepEqual([at(), account.known, account.back()], [null, false, false]);
  account.enter('sign_in'); assert.equal(account.known, false, 'once they are passed, their buttons do nothing');
  await account.signIn(EMAIL, PASSWORD); assert.deepEqual([account.getSnapshot().step, at()], ['signed_in', null]);
  await account.signOut(); assert.deepEqual([account.getSnapshot().step, at()], ['signed_out', null]);
  account.recover(); await account.leave(); assert.equal(at(), null);
  await account.signIn(EMAIL, PASSWORD); made.server.end(made.server.sessions.at(-1)!); await sessions.ask('access'); assert.deepEqual([account.getSnapshot().step, at()], ['signed_out', null]);
  const ended = await made.open(); assert.equal(ended.account.getSnapshot().welcome, 'welcome', 'after a restart they are there again');
  ended.account.enter('sign_in'); assert.deepEqual([ended.account.getSnapshot().welcome, ended.account.known], [null, true]);
  await account.front(); assert.equal(at(), null);
});
test('neither page opens for whoever has a session, a code that waits or an entry that cannot be read; one whose sign-out has not finished meets the welcome, which says so', async () => {
  const code = world(); await AT.verify!(code); assert.deepEqual([(await code.open()).account.getSnapshot().step, (await code.open()).account.getSnapshot().welcome], ['verify', null]);
  const session = world(); await session.signedIn(); const { account } = await session.open(); assert.deepEqual([account.getSnapshot().step, account.getSnapshot().welcome], ['signed_in', null]);
  session.store.refuses = act => act === 'read'; const unread = (await session.open()).account; assert.deepEqual([unread.getSnapshot().step, unread.getSnapshot().welcome], ['unread', null]);
  unread.signInInstead(); assert.deepEqual([unread.getSnapshot().step, unread.getSnapshot().welcome], ['signed_out', null]);
  session.store.refuses = () => false; session.server.away = true; await account.signOut();
  const { step, welcome, leaving } = (await session.open()).account.getSnapshot(); assert.deepEqual([step, welcome, leaving], ['signed_out', 'welcome', 'waiting']);
});

/** An app that opens on a stored sign-in, and what happens right after the server's yes, before the account goes by it. */
async function rightAfterTheYes(between: (client: ReturnType<typeof createClient>, server: World['server']) => Promise<void>) {
  const { server, store, clock, signedIn } = world(); await signedIn();
  const client = createClient({ origin: ORIGIN, fetch: server.fetch, store, clock }), { sessions } = client, ask = sessions.ask.bind(sessions);
  let first = true;
  sessions.ask = (async (...asked: Parameters<typeof ask>) => { const answer = await ask(...asked); if (first) { first = false; assert.equal(answer.kind, 'data'); await between(client, server); } return answer; }) as typeof sessions.ask;
  await client.account.start();
  return client;
}
test('a refresh that is refused right after the server\'s yes ends the session: the step is not signed in, though no sign-out came between', async () => {
  const { account, sessions } = await rightAfterTheYes(async (client, server) => {
    server.end(server.sessions[0]!);
    assert.deepEqual(await client.sessions.ask('access', 'person'), { kind: 'signed_out' });
  });
  assert.deepEqual([...said(account), sessions.open], ['signed_out', 'sign_in_again', false]);
});
test('a sign-out and another person\'s sign-in right after the server\'s yes: its answer opens nothing for them, though a session is open', async () => {
  let answer = () => undefined as void, signing = Promise.resolve();
  const { account, sessions } = await rightAfterTheYes(async (client, server) => {
    void client.account.signOut();
    server.upset('account/access', async reply => { await new Promise<void>(resolve => { answer = resolve; }); return reply; });
    signing = client.account.signIn('another@example.invalid', PASSWORD); await settle(); await settle();
  });
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().doing, sessions.open], ['opening', 'signing_in', true]);
  answer(); await signing;
  assert.deepEqual(said(account), ['signed_in', undefined]);
});

test('from an entry that cannot be read the person can sign in anew, and the old one is ended once it can', async () => {
  const { server, store, open, signedIn, entries } = world();
  await signedIn();
  store.refuses = (act, name) => act === 'read' && name === 'glow.session.1';
  const { account, sessions } = await open();
  account.signInInstead(); await account.signIn('another@example.invalid', PASSWORD);
  assert.deepEqual([account.getSnapshot().step, Object.keys(entries())], ['signed_in', ['glow.session.1', 'glow.session.2']]);
  await account.signOut();
  store.refuses = () => false;
  await account.front(); await sessions.finish();
  assert.deepEqual([account.getSnapshot().step, server.sessions.map(({ alive }) => alive), entries()], ['signed_out', [false, false], {}]);
});

test('an old entry that can be read again is ended beside the new sign-in, which the next start then opens', async () => {
  for (const when of ['before the sign-in ends', 'at the front'] as const) {
    const { server, store, open, signedIn, entries } = world();
    await signedIn();
    store.refuses = (act, name) => act === 'read' && name === 'glow.session.1';
    const { account, sessions } = await open();
    account.signInInstead();
    if (when === 'before the sign-in ends') store.refuses = () => false;
    await account.signIn('another@example.invalid', PASSWORD);
    store.refuses = () => false;
    // Twice at once, as a phone can say it: each entry is still read once and ended once.
    if (when === 'at the front') await Promise.all([account.front(), account.front()]);
    await sessions.finish(); await settle();
    assert.deepEqual([account.getSnapshot().step, server.sessions.map(({ alive }) => alive), Object.values(entries()).map(({ state }) => state)], ['signed_in', [false, true], ['open']], when);
    assert.equal((await open()).account.getSnapshot().step, 'signed_in');
  }
});

test('coming to the front twice at once reads an entry once, so its token is sent once', async () => {
  const { server, store, open, signedIn } = world();
  await signedIn();
  store.refuses = act => act === 'read';
  const { account } = await open();
  account.signInInstead(); store.refuses = () => false;
  await Promise.all([account.front(), account.front(), account.front()]);
  assert.equal(account.getSnapshot().step, 'signed_in');
  assert.deepEqual([server.count('tokens/refresh'), server.sessions[0]!.alive], [1, true]);
});

test('no line of the service\'s own is ever said, and each line of Glow\'s is plain: no password called wrong, no provider, no digit in an error', () => {
  assert.equal(noticeForCodes([]), 'not_accepted');
  assert.equal(noticeForCodes(['constructor']), 'not_accepted');
  assert.equal(noticeForCodes(['unknown', 'password_too_common', 'password_too_short']), 'password_common');
  const lines = [...Object.values(NOTICES).map(([, line]) => line), ...Object.values(DOING), ...Object.values(LEAVING), NOT_KEPT];
  assert.equal(new Set(lines).size, lines.length - 1, 'the two code checks share one line');
  for (const line of lines) {
    assert.doesNotMatch(line, /\b(?:allauth|django|server|token|session|users?|invalid)\b/i, line);
    assert.doesNotMatch(line, /[0-9!\u2014\u2026]/, line);
    assert.doesNotMatch(line, /password (?:is|was) (?:wrong|incorrect|not right)|wrong password|does not exist|no account|already/i, line);
    assert.match(line, /^[A-Z].*\.$/, line);
  }
});

test('a listener that throws stops neither a sign-out nor the end that the server gives a session: it is closed, its entry is marked, and nothing of the member is left', async () => {
  const raised: unknown[] = [], catching = (error: unknown) => { raised.push(error); }, others = process.listeners('uncaughtException');
  process.removeAllListeners('uncaughtException'); process.on('uncaughtException', catching);
  try {
    for (const way of ['a sign-out', 'a second refusal'] as const) {
      const { server, store, signedIn, entries } = world(), { account, sessions, member } = await signedIn();
      member.subscribe(() => undefined); await settle(); await settle();
      const leave = account.subscribe(() => { throw new Error('a screen'); });
      // The server ends nothing yet, so the entry shows whether it was marked.
      server.upset('auth/session', 'never');
      if (way === 'a sign-out') await account.signOut();
      else { server.upset('account/access', ANSWERS.error(401, 'unauthenticated'), ANSWERS.error(401, 'unauthenticated')); assert.deepEqual(await sessions.ask('access'), { kind: 'signed_out' }); for (let turn = 0; turn < 12; turn++) await settle(); }
      assert.deepEqual([sessions.open, account.getSnapshot().step, store.log.at(-1)?.value?.includes('"state":"ending"'), entries()['glow.session.1']?.state, member.getSnapshot().held, member.getSnapshot().where], [false, 'signed_out', true, 'ending', {}, null], way);
      leave(); await settle();
      assert.ok(raised.length > 0, 'its error is raised by itself'); raised.length = 0;
    }
  } finally { process.removeListener('uncaughtException', catching); for (const each of others) process.on('uncaughtException', each); }
});
