import assert from 'node:assert/strict';
import test from 'node:test';
import { inspect } from 'node:util';
import { createClient } from '../account/client.ts';
import { ANSWERS, ORIGIN, TestClock, world as plainWorld } from '../account/testing.ts';
import { GlowApi, NOTIFICATION_ROUTES } from '../api/glow-api.ts';
import { Transport } from '../api/transport.ts';
import type { DeviceIntent, NotificationIntent } from '../contracts/generated/gapp-api-v1.ts';
import { NotificationClient } from './client.ts';
import { INSTALLATION_NAME, writeInstallation } from './installation.ts';
import { serverTransport } from './server.ts';
import { STAND_IN_TOKEN_PREFIX, standInDevice } from './stand-in.ts';
import type { NotificationState } from './store.ts';
import { notificationWorld } from './testing.ts';

/**
 * The notification settings on Glow's own routes (AC3's brief, D12; AC3-B, part 6): P06.3's client and store, composed as
 * `createClient` composes them, on a stand-in for F12 on the server. What a person must not see of another is in `person.test.ts`,
 * and each command's answers are in `commands.test.ts`.
 */
const IDLE: NotificationState = { status: 'idle', match: false, message: false, deviceActive: false, denied: false, busy: false, error: null };
const READY: NotificationState = { ...IDLE, status: 'ready' };
const { settings: READ, device: DEVICE, save: SAVE } = NOTIFICATION_ROUTES;
const own = (name: string) => (act: string, entry: string) => entry === INSTALLATION_NAME && act === name;
/** Everything of a value that a log or a failed assertion would print. */
const shown = (value: unknown) => `${inspect(value, { depth: 12, showHidden: true, getters: true })} ${JSON.stringify(value) ?? ''}`;

test('a sign-in asks nothing and draws nothing; the page\'s own reading is the app\'s, names this installation, and says the absence of a registration: both kinds off', async () => {
  const world = notificationWorld(), { notifications } = await world.signedIn();
  assert.deepEqual([notifications.getSnapshot(), world.drawn.length, world.sent().length, world.installation()], [IDLE, 0, 0, null]);
  await notifications.load();
  assert.deepEqual(notifications.getSnapshot(), READY);
  assert.deepEqual([world.drawn.length, world.installation() === world.drawn[0], world.sent().map(({ route, named, body }) => [route, named, body]), world.handed], [1, true, [['settings', true, undefined]], ['app']]);
});

test('turning a kind on registers this installation with the stand-in\'s token and then saves only that kind, each as the person\'s; the next kind registers nothing again', async () => {
  const world = notificationWorld(), { notifications } = await world.signedIn();
  await notifications.load(); await notifications.setKind('match', true);
  assert.deepEqual(notifications.getSnapshot(), { ...READY, match: true, deviceActive: true });
  const [, register, save] = world.sent(), device = JSON.parse(register!.body!) as DeviceIntent, kinds = JSON.parse(save!.body!) as NotificationIntent;
  assert.deepEqual([world.sent().map(({ route, named }) => [route, named]), world.handed], [[['settings', true], ['device', true], ['save', true]], ['app', 'person', 'person']]);
  assert.deepEqual([device.action, device.meta.expected_version, device.device_id === world.installation(), device.provider_token?.startsWith(STAND_IN_TOKEN_PREFIX)], ['register', 0, true, true]);
  assert.deepEqual([kinds.meta.expected_version, kinds.match_notifications, kinds.message_notifications, 'device_id' in kinds], [1, true, false, false]);
  assert.match(device.meta.idempotency_key, /^k[0-9a-z]+-[a-z0-9]{24}$/);
  assert.notEqual(device.meta.idempotency_key, kinds.meta.idempotency_key);
  await notifications.setKind('message', true); await notifications.setKind('match', false);
  assert.deepEqual([notifications.getSnapshot(), world.glow.applied, world.glow.settings.get('someone@example.invalid'), world.drawn.length], [{ ...READY, message: true, deviceActive: true }, ['register', 'settings', 'settings', 'settings'], { match: false, message: true }, 1]);
});

test('a phone has no stand-in for the permission and the token: turning a kind on says that this version cannot, and asks nothing of Glow or of anybody', async () => {
  const world = notificationWorld({ device: null }), { notifications } = await world.signedIn();
  await notifications.load(); await notifications.setKind('match', true);
  assert.deepEqual([notifications.getSnapshot(), world.sent().map(({ route }) => route), world.handed, world.glow.applied], [{ ...READY, cannot: 'this_version' }, ['settings'], ['app'], []]);
  // It says so until the next press or reading, and turning off what is off asks nothing either.
  await notifications.setKind('match', false);
  assert.deepEqual([notifications.getSnapshot(), world.sent().length], [{ ...READY, cannot: 'this_version' }, 1]);
  await notifications.load();
  assert.deepEqual(notifications.getSnapshot(), READY);
  // A stand-in that says no is a denied permission, as a phone's own will be: nothing is registered or saved.
  const denied = notificationWorld({ device: standInDevice('denied') }), other = (await denied.signedIn()).notifications;
  await other.load(); await other.setKind('message', true);
  assert.deepEqual([other.getSnapshot(), denied.sent().map(({ route }) => route), denied.glow.applied], [{ ...READY, denied: true }, ['settings'], []]);
});

test('where secure storage gives or takes no ID, nothing is asked of Glow and nothing is handed to the sessions; the state says so, and a press asks again', async () => {
  for (const act of ['read', 'write']) {
    const world = notificationWorld(), { notifications } = await world.signedIn();
    world.store.refuses = own(act);
    await notifications.load();
    assert.deepEqual([notifications.getSnapshot(), world.sent().length, world.handed, world.installation(), world.drawn.length], [{ ...IDLE, status: 'error', cannot: 'no_installation' }, 0, [], null, act === 'read' ? 0 : 1], act);
    await notifications.setKind('match', true);
    assert.deepEqual([notifications.getSnapshot().status, world.sent().length], ['error', 0], 'a page that did not load turns nothing on');
    world.store.refuses = () => false;
    await notifications.ask();
    assert.deepEqual([notifications.getSnapshot(), world.sent().map(({ route, named }) => [route, named]), world.handed, world.installation() === world.drawn.at(-1)], [READY, [['settings', true]], ['person'], true], act);
  }
});

test('the installation\'s ID stands in no state, in nothing of the store that can be printed, and in no failure, whatever the answers', async () => {
  const world = notificationWorld(), { notifications } = await world.signedIn(), states: NotificationState[] = [];
  notifications.subscribe(() => { states.push(notifications.getSnapshot()); });
  await notifications.load();
  const id = world.installation()!;
  for (const upset of ['lost', 'never', ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.error(409, 'state_conflict'), ANSWERS.error(409, 'stale_version'), { status: 200, body: { id } }] as const) { world.server.upset(DEVICE.path, upset); await notifications.setKind('match', true); }
  await notifications.setKind('match', true);
  for (const upset of ['lost', ANSWERS.error(409, 'idempotency_conflict'), { status: 200, body: { id } }] as const) { world.server.upset(SAVE.path, upset); await notifications.setKind('message', true); }
  world.server.upset(READ.path, 'never'); await notifications.load(); await notifications.ask();
  assert.ok(states.length > 20 && new Set(states.map(({ error }) => error)).size >= 6, 'the store has been through its failures');
  assert.deepEqual([id.length, shown(states).includes(id), shown(notifications).includes(id), shown(notifications.getSnapshot()).includes(id)], [36, false, false, false]);
  // The client's own failures carry a code and a fixed sentence, whatever the transport said or threw.
  const api = new GlowApi(new Transport(ORIGIN, async () => { throw new Error(`no connection for ${id}`); }, new TestClock()));
  const client = new NotificationClient(serverTransport(api, { other: send => send('token') }));
  const failure = await client.read({ person: {}, by: 'app' }, id).then(() => null, (error: unknown) => shown(error) + String(error));
  assert.deepEqual([failure === null, failure?.includes(id)], [false, false]);
});

test('a sign-out sends nothing for the registration, and hands the sessions nothing: the store is empty at once, and the server ends the registration by itself', async () => {
  const world = notificationWorld(), { notifications, account } = await world.signedIn();
  await notifications.load(); await notifications.setKind('match', true);
  const sent = world.sent().length, handed = world.handed.length, id = world.installation();
  const leaving = account.signOut();
  assert.deepEqual(notifications.getSnapshot(), IDLE, 'before anything is stored or sent');
  await leaving;
  assert.deepEqual([world.sent().length - sent, world.handed.length - handed, world.glow.applied.includes('revoke'), world.installation() === id], [0, 0, false, true]);
  // Signed out, a reading and a press ask nothing.
  await notifications.load(); await notifications.ask(); await notifications.setKind('match', true);
  assert.deepEqual([notifications.getSnapshot(), world.sent().length - sent, world.handed.length - handed], [IDLE, 0, 0]);
  // The same member again: the server has ended what that session registered, so both are off, and turning one on registers anew.
  await account.signIn('someone@example.invalid', 'a long password'); await notifications.load();
  assert.deepEqual([notifications.getSnapshot(), world.glow.of('someone@example.invalid', id!)?.state], [READY, 'revoked']);
  await notifications.setKind('match', true);
  assert.deepEqual([notifications.getSnapshot(), world.glow.applied, world.drawn.length], [{ ...READY, match: true, deviceActive: true }, ['register', 'settings', 'register', 'settings'], 1]);
});

test('the ID is the phone\'s, and not a person\'s: the next person on it is known by the same one, and their registration ends the first one\'s', async () => {
  const world = notificationWorld(), { notifications, account } = await world.signedIn();
  await notifications.load(); await notifications.setKind('message', true);
  const id = world.installation()!;
  // The first session is still alive on the server: its sign-out has no answer.
  world.server.away = true; await account.signOut(); world.server.away = false;
  await account.signIn('another@example.invalid', 'a long password'); await notifications.load();
  assert.deepEqual(notifications.getSnapshot(), READY, 'the second person has none of their own, and sees nothing of the first\'s');
  await notifications.setKind('match', true);
  assert.deepEqual([world.installation() === id, world.drawn.length, world.glow.applied, world.glow.of('someone@example.invalid', id)?.state, world.glow.of('another@example.invalid', id)?.state], [true, 1, ['register', 'settings', 'transfer', 'register', 'settings'], 'revoked', 'active']);
  assert.deepEqual([notifications.getSnapshot(), world.glow.settings.get('another@example.invalid'), world.glow.settings.get('someone@example.invalid')], [{ ...READY, match: true, deviceActive: true }, { match: true, message: false }, { match: false, message: true }]);
});

test('a reading that the app makes by itself lifts nothing: after two refreshes without an answer it does not go out, and no third refresh does, until the person asks', async () => {
  const world = notificationWorld(), { notifications } = await world.signedIn(), { server, clock } = world;
  await notifications.load();
  clock.move(300_000);
  const refreshed = server.count('tokens/refresh'), sent = world.sent().length;
  server.upset('tokens/refresh', 'never', 'never');
  await notifications.load();
  assert.deepEqual([notifications.getSnapshot(), server.count('tokens/refresh') - refreshed], [{ ...IDLE, status: 'error', error: 'offline' }, 2]);
  for (let turn = 0; turn < 4; turn++) await notifications.load();
  assert.deepEqual([server.count('tokens/refresh') - refreshed, world.sent().length - sent, world.handed.slice(1)], [2, 0, Array(5).fill('app')]);
  await notifications.ask();
  assert.deepEqual([notifications.getSnapshot(), server.count('tokens/refresh') - refreshed, world.sent().length - sent, world.handed.at(-1)], [READY, 3, 1, 'person']);
});

test('`createClient` makes the store and has the sessions tell it: a sign-in and a sign-out reach it, and a client that is given no way to draw an ID draws none', async () => {
  const { server, store, clock, signedIn } = plainWorld(), client = await signedIn();
  await client.notifications.load();
  assert.deepEqual([client.notifications.getSnapshot(), store.entries.has(INSTALLATION_NAME), server.count(READ.path)], [READY, true, 1]);
  const leaving = client.account.signOut();
  assert.deepEqual(client.notifications.getSnapshot(), IDLE);
  await leaving;
  // No drawing function: the one that the phone holds already is used, and where it holds none, nothing is drawn, written or asked.
  const bare = createClient({ origin: ORIGIN, fetch: server.fetch, store, clock });
  await bare.account.start(); await bare.account.signIn('someone@example.invalid', 'a long password'); await bare.notifications.load();
  assert.deepEqual([bare.notifications.getSnapshot(), server.count(READ.path)], [READY, 2]);
  await bare.account.signOut(); store.entries.delete(INSTALLATION_NAME);
  const none = createClient({ origin: ORIGIN, fetch: server.fetch, store, clock });
  await none.account.start(); await none.account.signIn('someone@example.invalid', 'a long password'); await none.notifications.load();
  assert.deepEqual([none.notifications.getSnapshot(), server.count(READ.path), store.entries.has(INSTALLATION_NAME)], [{ ...IDLE, status: 'error', cannot: 'no_installation' }, 2, false]);
  // And no stand-in: this version cannot.
  store.entries.set(INSTALLATION_NAME, writeInstallation('6f12d000-0000-4000-8000-000000000009'));
  await none.notifications.ask(); await none.notifications.setKind('match', true);
  assert.deepEqual([none.notifications.getSnapshot(), server.count(DEVICE.path)], [{ ...READY, cannot: 'this_version' }, 0]);
});

test('the transport of Glow\'s own routes gives the client what it reads: the data, each refusal by its code, an answer that is none, and no answer', async () => {
  const replies: unknown[] = [], sessions = { other: async () => replies.shift() } as unknown as Parameters<typeof serverTransport>[1];
  const client = new NotificationClient(serverTransport(new GlowApi(new Transport(ORIGIN, async () => { throw new Error('unused'); }, new TestClock())), sessions));
  const who = { person: {}, by: 'app' } as const, id = '6f12d000-0000-4000-8000-000000000001', data = { kind: 'notifications', version: 3, match_notifications: true, message_notifications: false, device_state: 'active' };
  const code = (work: Promise<unknown>) => work.then(() => 'none', (error: { code?: string; retryable?: boolean }) => `${error.code} ${error.retryable}`);
  replies.push({ kind: 'data', data }, { kind: 'refused', code: 'not_found', retryable: false });
  assert.deepEqual([await client.read(who, id), await client.read(who, id)], [{ status: 'present', settings: data }, { status: 'absent' }]);
  const cases: [object, string][] = [[{ kind: 'refused', code: 'stale_version', retryable: false }, 'stale false'], [{ kind: 'refused', code: 'state_conflict', retryable: true }, 'not_active false'], [{ kind: 'refused', code: 'provider_unavailable', retryable: true }, 'temporary true'],
    [{ kind: 'refused', code: 'provider_unavailable', retryable: false }, 'temporary false'], [{ kind: 'refused', code: 'idempotency_conflict', retryable: false }, 'conflict false'], [{ kind: 'refused', code: 'forbidden', retryable: false }, 'unavailable false'],
    [{ kind: 'signed_out' }, 'signed_out false'], [{ kind: 'unauthenticated' }, 'signed_out false'], [{ kind: 'fault' }, 'invalid_response true'], [{ kind: 'no_answer' }, 'offline true'],
    // Data that the app's client let through and that is none all the same is still refused here.
    [{ kind: 'data', data: { ...data, provider_token: 'x' } }, 'invalid_response true'], [{ kind: 'data', data: { ...data, device_state: 'none' } }, 'invalid_response true']];
  for (const [reply, expected] of cases) { replies.push(reply); assert.equal(await code(client.save(who, id, client.settingsIntent(true, false, 1, 'k-made-up'))), expected, JSON.stringify(reply)); }
});
