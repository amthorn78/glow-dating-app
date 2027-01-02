import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, ORIGIN, TestClock, world, type Reply } from '../account/testing.ts';
import type { DeviceIntent, InteractionIntent, MessageIntent, NotificationIntent, PersonCard, PrioritiesIntent, UnmatchIntent } from '../contracts/generated/gapp-api-v1.ts';
import { CHAT_ROUTES, COMMANDS, GlowApi, INSTALLATION_HEADER, NOTIFICATION_ROUTES, OWN_ROUTES, PEOPLE_ROUTES, personPath, type Answered } from './glow-api.ts';
import { Transport } from './transport.ts';

/**
 * The requests about other people (AC3's brief, D2 and D4; AC3-B, part 2): each goes to its own route, as it is, and is
 * answered with one kind of data. An answer about something else than what was asked is a fault, however well formed.
 */
const ID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const MATCH = ID(1), OTHER_MATCH = ID(2), PERSON = ID(11), OTHER_PERSON = ID(12), INSTALLATION = ID(21), BATCH = ID(31), SUBMISSION = ID(41);
const AT = '2027-01-02T10:00:00Z', meta = { idempotency_key: 'k-made-up-key-0123456789', expected_version: 0 };
const card = (profile_id: string): PersonCard => ({ profile_id, display_name: 'Made Up', age: 30, summary: '', media_delivery_refs: [], details: { looking_for: ['friendship'], gender: null, orientation: null, relationship_status: null, area_name: null }, compatibility: { status: 'pending' } });
const page = (collection: 'recommendations' | 'discovery', ...people: string[]) => ({ kind: 'person_card_page', collection, batch_id: BATCH, version: 1, state: people.length ? 'ready' : 'empty', items: people.map(card), next_cursor: null, expires_at: AT });
const match = (match_id: string) => ({ match_id, version: 1, matched_at: AT, display_name: 'Made Up', state: 'open', unread_count: 0, latest: null });
const message = (submission_id: string) => ({ submission_id, author: 'other', at: AT, content: 'text', text: 'Made-up words.', delivery: null });
const settings = { kind: 'notifications', version: 1, match_notifications: true, message_notifications: false, device_state: 'active' };
const data = (held: object): Reply => ({ status: 200, body: { contract_version: 'gapp-api-v1', request_id: ID(99), data: held } });

type Sent = { method: string; path: string; headers: Record<string, string>; body: string | undefined };
function api(...replies: Reply[]) {
  const sent: Sent[] = [];
  const transport = new Transport(ORIGIN, async (input, init) => {
    sent.push({ method: init.method!, path: new URL(input).pathname, headers: init.headers as Record<string, string>, body: init.body as string | undefined });
    const { status, body } = replies.shift() ?? ANSWERS.error(404, 'not_found');
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  }, new TestClock());
  return { api: new GlowApi(transport), sent };
}
const like: InteractionIntent = { operation: 'interaction', meta, target_profile_id: PERSON, batch_id: BATCH, batch_version: 1, action: 'like' };
const unmatch: UnmatchIntent = { operation: 'unmatch', meta, match_id: MATCH };
const words: MessageIntent = { operation: 'message', meta, match_id: MATCH, text: 'Made-up words.' };
const register: DeviceIntent = { operation: 'device', meta, device_id: INSTALLATION, action: 'register', provider_token: 'a-made-up-token' };
const kinds: NotificationIntent = { operation: 'notifications', meta, match_notifications: true, message_notifications: false };

/** Each request: how it is asked, what goes out, and an answer of its own kind about what was asked. */
const REQUESTS: readonly { name: string; ask: (glow: GlowApi) => Promise<Answered<{ kind: string }>>; method: 'GET' | 'POST'; path: string; body: object | undefined; good: object; header?: true }[] = [
  { name: 'a page of Recommended', ask: glow => glow.page({ collection: 'recommendations', cursor: null, limit: 20 }, 'token'), ...PEOPLE_ROUTES.page, body: { collection: 'recommendations', cursor: null, limit: 20 }, good: page('recommendations', PERSON, OTHER_PERSON) },
  { name: 'a page of Explore', ask: glow => glow.page({ collection: 'discovery', cursor: 'a-cursor', limit: 50 }, 'token'), ...PEOPLE_ROUTES.page, body: { collection: 'discovery', cursor: 'a-cursor', limit: 50 }, good: page('discovery') },
  { name: 'a like', ask: glow => glow.interact(like, 'token'), ...PEOPLE_ROUTES.interaction, body: like, good: { kind: 'interaction', target_profile_id: PERSON, version: 1, state: 'liked', match_id: MATCH } },
  { name: 'a matched person', ask: glow => glow.person(MATCH, 'token'), method: 'GET', path: personPath(MATCH), body: undefined, good: { kind: 'matched_person', match_id: MATCH, person: card(PERSON) } },
  { name: 'the matches', ask: glow => glow.matches('token'), ...CHAT_ROUTES.matches, body: undefined, good: { kind: 'own_matches', matches: [match(MATCH), match(OTHER_MATCH)] } },
  { name: 'an unmatch', ask: glow => glow.unmatch(unmatch, 'token'), ...CHAT_ROUTES.unmatch, body: unmatch, good: { kind: 'match', match_id: MATCH, version: 2, other_profile_id: PERSON, state: 'unmatched' } },
  { name: 'a page of a conversation', ask: glow => glow.history({ match_id: MATCH, cursor: null, limit: 20 }, 'token'), ...CHAT_ROUTES.history, body: { match_id: MATCH, cursor: null, limit: 20 }, good: { kind: 'message_page', match_id: MATCH, messages: [message(SUBMISSION), message(ID(42))], older_cursor: null, newer_cursor: null } },
  { name: 'a message', ask: glow => glow.message(words, 'token'), ...CHAT_ROUTES.message, body: words, good: { kind: 'message', submission_id: SUBMISSION, version: 1, state: 'accepted' } },
  { name: 'the read position', ask: glow => glow.readCursor({ operation: 'read_cursor', match_id: MATCH, submission_id: SUBMISSION }, 'token'), ...CHAT_ROUTES.read_cursor, body: { operation: 'read_cursor', match_id: MATCH, submission_id: SUBMISSION }, good: { kind: 'conversation', match_id: MATCH, state: 'open', unread_count: 0, latest: null } },
  { name: 'the notification settings', ask: glow => glow.notifications(INSTALLATION, 'token'), ...NOTIFICATION_ROUTES.settings, body: undefined, good: settings, header: true },
  { name: 'a registration', ask: glow => glow.device(INSTALLATION, register, 'token'), ...NOTIFICATION_ROUTES.device, body: register, good: settings, header: true },
  { name: 'a save of the notification settings', ask: glow => glow.saveNotifications(INSTALLATION, kinds, 'token'), ...NOTIFICATION_ROUTES.save, body: kinds, good: settings, header: true },
];

for (const { name, ask, method, path, body, good, header } of REQUESTS) {
  test(`${name} goes to its own route, once and as it is, with the access token, and is answered with its one kind of data`, async () => {
    const { api: glow, sent } = api(data(good));
    assert.deepEqual(await ask(glow), { kind: 'data', data: good });
    assert.equal(sent.length, 1);
    const [{ headers, ...went }] = sent as [Sent];
    assert.deepEqual(went, { method, path, body: body && JSON.stringify(body) });
    assert.equal(headers.Authorization, 'Bearer token');
    // The header that names the installation goes out with the three routes of the notification settings, and with no other.
    assert.equal(headers[INSTALLATION_HEADER], header ? INSTALLATION : undefined);
    // A GET has no body and no content type, as the server asks.
    assert.equal(headers['Content-Type'], body ? 'application/json' : undefined);
  });
  test(`${name}: any other kind of data, and data with a field too many, is a fault; a refusal is one by its code, and no answer is none`, async () => {
    for (const other of REQUESTS.filter(each => (each.good as { kind: string }).kind !== (good as { kind: string }).kind)) assert.deepEqual(await ask(api(data(other.good)).api), { kind: 'fault' }, other.name);
    assert.deepEqual(await ask(api(data({ ...good, provider_id: 'x' })).api), { kind: 'fault' });
    assert.deepEqual(await ask(api({ status: 200, body: good }).api), { kind: 'fault' });
    for (const [status, code, retryable] of [[409, 'stale_version', false], [404, 'not_found', false], [403, 'forbidden', false], [409, 'state_conflict', true], [503, 'provider_unavailable', true], [429, 'rate_limited', false]] as const)
      assert.deepEqual(await ask(api(ANSWERS.error(status, code, retryable)).api), { kind: 'refused', code, retryable });
    assert.deepEqual(await ask(api(ANSWERS.error(401, 'unauthenticated')).api), { kind: 'unauthenticated' });
    // A status and a code that do not agree are no refusal that the app may act on.
    for (const [status, code] of [[401, 'not_found'], [404, 'unauthenticated'], [500, 'not_found'], [409, 'provider_unavailable']] as const) assert.deepEqual(await ask(api(ANSWERS.error(status, code)).api), { kind: 'fault' });
    const none = new GlowApi(new Transport(ORIGIN, async () => { throw new TypeError('no connection'); }, new TestClock()));
    assert.deepEqual(await ask(none), { kind: 'no_answer' });
  });
}

test('one client sends every request, in either order: the header that names the installation is on the three of the settings alone, whatever went out before', async () => {
  for (const order of [REQUESTS, [...REQUESTS].reverse(), [...REQUESTS, ...REQUESTS]]) {
    const { api: glow, sent } = api(...order.map(({ good }) => data(good)));
    for (const { ask, good } of order) assert.deepEqual(await ask(glow), { kind: 'data', data: good });
    assert.deepEqual(sent.map(({ path, headers }) => [path, Object.entries(headers).filter(([name, value]) => name.toLowerCase() === INSTALLATION_HEADER.toLowerCase() || value.includes(INSTALLATION)).map(([, value]) => value)]),
      order.map(({ path, header }) => [path, header ? [INSTALLATION] : []]));
  }
});

test('an answer about something else than what was asked is a fault, however well formed: another collection, a person twice, another person, another match, a match or a message twice', async () => {
  const FAULT = { kind: 'fault' };
  const wrong: [string, (glow: GlowApi) => Promise<unknown>, object][] = [
    ['Explore for Recommended', glow => glow.page({ collection: 'recommendations', cursor: null, limit: 20 }, 'token'), page('discovery', PERSON)],
    ['Recommended for Explore', glow => glow.page({ collection: 'discovery', cursor: null, limit: 20 }, 'token'), page('recommendations', PERSON)],
    ['one person twice on a page', glow => glow.page({ collection: 'recommendations', cursor: null, limit: 20 }, 'token'), page('recommendations', PERSON, OTHER_PERSON, PERSON)],
    ['a like of somebody else', glow => glow.interact(like, 'token'), { kind: 'interaction', target_profile_id: OTHER_PERSON, version: 1, state: 'liked', match_id: null }],
    ['the person of another match', glow => glow.person(MATCH, 'token'), { kind: 'matched_person', match_id: OTHER_MATCH, person: card(PERSON) }],
    ['one match twice', glow => glow.matches('token'), { kind: 'own_matches', matches: [match(MATCH), match(MATCH)] }],
    ['another match unmatched', glow => glow.unmatch(unmatch, 'token'), { kind: 'match', match_id: OTHER_MATCH, version: 2, other_profile_id: PERSON, state: 'unmatched' }],
    ['a page of another conversation', glow => glow.history({ match_id: MATCH, cursor: null, limit: 20 }, 'token'), { kind: 'message_page', match_id: OTHER_MATCH, messages: [], older_cursor: null, newer_cursor: null }],
    ['one message twice', glow => glow.history({ match_id: MATCH, cursor: null, limit: 20 }, 'token'), { kind: 'message_page', match_id: MATCH, messages: [message(SUBMISSION), message(SUBMISSION)], older_cursor: null, newer_cursor: null }],
    ['the read position of another conversation', glow => glow.readCursor({ operation: 'read_cursor', match_id: MATCH, submission_id: SUBMISSION }, 'token'), { kind: 'conversation', match_id: OTHER_MATCH, state: 'open', unread_count: 0, latest: null }],
  ];
  for (const [name, ask, answer] of wrong) {
    const { api: glow, sent } = api(data(answer));
    assert.deepEqual([await ask(glow), sent.length], [FAULT, 1], name);
  }
});

test('an ID that is none goes into no path and no header: nothing is sent for it, nor a registration for another installation', async () => {
  for (const id of ['', 'x', `${MATCH}/../x`, MATCH.toUpperCase().replace(/0/g, 'A'), `${MATCH}?x=1`, ` ${MATCH}`, `${MATCH}\r\nX-Other: 1`]) {
    const { api: glow, sent } = api(data(settings), data(settings), data(settings), data(settings));
    assert.deepEqual([await glow.person(id, 'token'), await glow.notifications(id, 'token'), await glow.device(id, { ...register, device_id: id }, 'token'), await glow.saveNotifications(id, kinds, 'token'), sent.length], [...Array<object>(4).fill({ kind: 'fault' }), 0], JSON.stringify(id));
  }
  const { api: glow, sent } = api(data(settings));
  assert.deepEqual([await glow.device(INSTALLATION, { ...register, device_id: ID(22) }, 'token'), sent.length], [{ kind: 'fault' }, 0]);
  assert.equal(personPath(MATCH), `/api/v1/matches/${MATCH}/person`);
});

test('the priorities are the member\'s own: their read and their command share one path, and each is answered with `own_priorities` alone', async () => {
  const ten = Object.fromEntries(['harmony', 'heat', 'communication', 'alignment', 'comfort', 'consistency', 'expansion', 'creativity', 'drive', 'balance'].map(name => [name, { importance: 50, level: null }])) as unknown as PrioritiesIntent['priorities'] & object;
  const own = { kind: 'own_priorities', version: 3, number_one: 'harmony', priorities: ten, changes: { changes_left: 9, next_change_at: null }, ranking: true, zero_rule: true };
  const intent: PrioritiesIntent = { operation: 'priorities', meta, number_one: 'harmony', priorities: ten };
  const { api: glow, sent } = api(data(own), data(own), data(settings), data(settings));
  assert.deepEqual([await glow.own('priorities', 'token'), await glow.command(intent, 'token')], [{ kind: 'data', data: own }, { kind: 'data', data: own }]);
  assert.deepEqual(sent.map(({ method, path, body }) => [method, path, body]), [['GET', OWN_ROUTES.priorities.path, undefined], ['POST', COMMANDS.priorities.path, JSON.stringify(intent)]]);
  assert.equal(OWN_ROUTES.priorities.path, COMMANDS.priorities.path);
  assert.deepEqual([await glow.own('priorities', 'token'), await glow.command(intent, 'token')], [{ kind: 'fault' }, { kind: 'fault' }]);
});

// -- The sessions' third way in -------------------------------------------------------------------------

test('any other request goes through the sessions: for whoever asks and for nobody else, and once more after one refresh, the same one', async () => {
  const { server, signedIn } = world(), client = await signedIn();
  let person: object | null = null;
  client.sessions.onPerson = each => { person = each; client.member.meet(each); };
  await client.account.signOut(); await client.account.signIn('someone@example.invalid', 'a long password');
  const mine = person!;
  assert.ok(mine);
  const bodies: string[] = [];
  server.own = ({ path, body }) => { if (path !== PEOPLE_ROUTES.interaction.path) return undefined; bodies.push(JSON.stringify(body)); return data({ kind: 'interaction', target_profile_id: PERSON, version: 1, state: 'liked', match_id: null }); };
  const send = (glow: GlowApi, whose: object | null, by: 'app' | 'person' = 'person') => client.sessions.other(token => glow.interact(like, token), by, whose);
  const glow = new GlowApi(new Transport(ORIGIN, server.fetch, new TestClock()));
  assert.equal((await send(glow, mine)).kind, 'data');
  // Refused for its token, it goes once more after one refresh, as it was.
  const refreshed = server.count('tokens/refresh');
  server.upset(PEOPLE_ROUTES.interaction.path, ANSWERS.error(401, 'unauthenticated'));
  assert.equal((await send(glow, mine)).kind, 'data');
  assert.deepEqual([server.count('tokens/refresh') - refreshed, server.count(PEOPLE_ROUTES.interaction.path), new Set(bodies).size], [1, 3, 1]);
  // For nobody, and for whoever was there before, nothing goes out.
  const before = server.asked.length;
  assert.deepEqual([await send(glow, null), await send(glow, {}), server.asked.length - before], [{ kind: 'signed_out' }, { kind: 'signed_out' }, 0]);
  await client.account.signOut(); await client.account.signIn('another@example.invalid', 'a long password');
  const sent = server.count(PEOPLE_ROUTES.interaction.path);
  assert.deepEqual([await send(glow, mine), server.count(PEOPLE_ROUTES.interaction.path) - sent], [{ kind: 'signed_out' }, 0]);
  assert.notEqual(person, mine);
});

test('a request that the app sends by itself lifts nothing: after two refreshes without an answer it does not go out, and no third refresh does, until a person asks', async () => {
  const { server, clock, signedIn } = world(), client = await signedIn();
  let person: object | null = null;
  client.sessions.onPerson = each => { person = each; client.member.meet(each); };
  await client.account.signOut(); await client.account.signIn('someone@example.invalid', 'a long password');
  server.own = ({ path }) => path === CHAT_ROUTES.matches.path ? data({ kind: 'own_matches', matches: [] }) : undefined;
  const glow = new GlowApi(new Transport(ORIGIN, server.fetch, clock)), ask = (by: 'app' | 'person') => client.sessions.other(token => glow.matches(token), by, person);
  assert.equal((await ask('app')).kind, 'data');
  // The access token has run out, and the refresh has no answer, twice.
  clock.move(300_000);
  const refreshed = server.count('tokens/refresh'), asked = server.count(CHAT_ROUTES.matches.path);
  server.upset('tokens/refresh', 'never', 'never');
  assert.deepEqual([await ask('app'), server.count('tokens/refresh') - refreshed], [{ kind: 'no_answer' }, 2]);
  for (let turn = 0; turn < 5; turn++) assert.deepEqual(await ask('app'), { kind: 'no_answer' });
  assert.deepEqual([server.count('tokens/refresh') - refreshed, server.count(CHAT_ROUTES.matches.path) - asked], [2, 0]);
  assert.equal((await ask('person')).kind, 'data');
  assert.equal(server.count('tokens/refresh') - refreshed, 3);
});
