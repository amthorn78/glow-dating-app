import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Upset } from '../account/testing.ts';
import { NOTIFICATION_ROUTES } from '../api/glow-api.ts';
import type { DeviceIntent, NotificationIntent } from '../contracts/generated/gapp-api-v1.ts';
import type { NotificationState } from './store.ts';
import { notificationWorld } from './testing.ts';

/**
 * The two commands of the notification settings on Glow's own routes, a registration and a save of the settings (AC3's brief, D4
 * and D12): each taken, known already, lost, refused and stale; and lost, then changed by somebody else before the repeat.
 * **The same press after no answer is the same command, with its key and its bytes.**
 */
const READY: NotificationState = { status: 'ready', match: false, message: false, deviceActive: false, denied: false, busy: false, error: null };
const ON: NotificationState = { ...READY, match: true, deviceActive: true };
const { device: DEVICE, save: SAVE } = NOTIFICATION_ROUTES, ME = 'someone@example.invalid';
async function loaded() {
  const world = notificationWorld(), { notifications, account } = await world.signedIn();
  await notifications.load();
  const bodies = (route: 'device' | 'save') => world.sent().filter(each => each.route === route).map(({ body }) => body!);
  const keys = (route: 'device' | 'save') => bodies(route).map(body => (JSON.parse(body) as DeviceIntent | NotificationIntent).meta.idempotency_key);
  return { ...world, notifications, account, state: () => notifications.getSnapshot(), bodies, keys };
}
/** A member whose match notifications are on. */
async function enabled() { const world = await loaded(); await world.notifications.setKind('match', true); assert.deepEqual(world.state(), ON); return world; }

// -- A registration --------------------------------------------------------------------------------

test('a registration that is taken: the installation is registered once, and the save follows it by the version that it left', async () => {
  const { notifications, state, glow, bodies } = await loaded();
  await notifications.setKind('match', true);
  assert.deepEqual([state(), glow.applied, glow.tokens, bodies('device').length, (JSON.parse(bodies('save')[0]!) as NotificationIntent).meta.expected_version], [ON, ['register', 'settings'], 1, 1, 1]);
});

for (const [lost, arrived] of [['lost', true], ['never', false]] as const) test(`a registration whose answer ${arrived ? 'was lost' : 'never came, since it never arrived'}: nothing is called on, and the same press sends the same command, byte for byte, which takes effect once`, async () => {
  const { notifications, state, glow, bodies, server } = await loaded();
  server.upset(DEVICE.path, lost);
  await notifications.setKind('match', true);
  assert.deepEqual([state(), glow.applied, bodies('save').length], [{ ...READY, error: 'offline' }, arrived ? ['register'] : [], 0]);
  await notifications.setKind('match', true);
  const [first, again, ...more] = bodies('device');
  assert.deepEqual([state(), glow.applied, first === again, more.length, glow.tokens], [ON, ['register', 'settings'], true, 0, 1]);
});

test('a registration that Glow knows already answers with what is held now, and the save goes by that', async () => {
  const { notifications, state, glow, server, bodies } = await loaded();
  server.upset(DEVICE.path, 'lost');
  await notifications.setKind('match', true);
  // Another phone of theirs saves the settings before the repeat: the registration's own version has moved with it.
  glow.elsewhere(ME, false, true);
  await notifications.setKind('match', true);
  assert.deepEqual([state(), glow.applied, bodies('device')[0] === bodies('device')[1], (JSON.parse(bodies('save')[0]!) as NotificationIntent).meta.expected_version, glow.settings.get(ME)], [{ ...ON, message: true }, ['register', 'settings'], true, 2, { match: true, message: true }]);
});

test('a registration that Glow cannot take now is the same command when it is asked for again; one that it refuses for good is not', async () => {
  const { notifications, state, glow, bodies, keys, server } = await loaded();
  server.upset(DEVICE.path, ANSWERS.error(503, 'provider_unavailable', true));
  await notifications.setKind('match', true);
  assert.deepEqual([state(), glow.applied], [{ ...READY, error: 'temporary' }, []]);
  // An adapter that nobody configured: no repeat helps, and the next press is a new command.
  server.upset(DEVICE.path, ANSWERS.error(503, 'provider_unavailable', false));
  await notifications.setKind('match', true);
  assert.deepEqual([state(), bodies('device')[0] === bodies('device')[1], glow.applied], [{ ...READY, error: 'temporary' }, true, []]);
  for (const refusal of [ANSWERS.error(409, 'idempotency_conflict'), ANSWERS.error(403, 'forbidden'), ANSWERS.error(400, 'invalid_request')]) { server.upset(DEVICE.path, refusal); await notifications.setKind('match', true); }
  assert.deepEqual([state().error, new Set(keys('device')).size, keys('device').length, glow.applied, bodies('save').length], ['invalid_request', 4, 5, [], 0]);
  await notifications.setKind('match', true);
  assert.deepEqual([state(), new Set(keys('device')).size, glow.applied], [ON, 5, ['register', 'settings']]);
});

test('a stale registration: the settings are read again, as the person\'s, and the next press is a new command by the version that was read', async () => {
  const world = await enabled(), { notifications, state, glow, account, keys, bodies } = world;
  // The member signs out and in again: the server has ended the registration, and the store reads it as revoked.
  await account.signOut(); await account.signIn(ME, 'a long password'); await notifications.load();
  assert.deepEqual([state(), glow.of(ME, world.installation()!)?.version], [READY, 3]);
  const sent = world.sent().length;
  glow.elsewhere(ME, true, false);
  await notifications.setKind('message', true);
  for (let turn = 0; turn < 6; turn++) await new Promise(resolve => { setImmediate(resolve); });
  assert.deepEqual([state(), world.sent().slice(sent).map(({ route }) => route), world.handed.slice(-2), glow.applied.slice(2)], [{ ...READY, error: 'stale' }, ['device', 'settings'], ['person', 'person'], []]);
  await notifications.setKind('message', true);
  const [stale, fresh] = bodies('device').slice(-2).map(body => JSON.parse(body) as DeviceIntent);
  assert.deepEqual([state(), stale!.meta.expected_version, fresh!.meta.expected_version, new Set(keys('device').slice(-2)).size, glow.applied.slice(2)], [{ ...READY, match: true, message: true, deviceActive: true }, 3, 4, 2, ['register', 'settings']]);
});

// -- A save of the settings ------------------------------------------------------------------------

test('a save that is taken changes only its kind, and the next one goes by the version that it left', async () => {
  const { notifications, state, glow, bodies } = await enabled();
  await notifications.setKind('message', true); await notifications.setKind('match', false);
  const sent = bodies('save').map(body => JSON.parse(body) as NotificationIntent);
  assert.deepEqual([state(), sent.map(({ meta, match_notifications, message_notifications }) => [meta.expected_version, match_notifications, message_notifications]), glow.settings.get(ME)],
    [{ ...READY, message: true, deviceActive: true }, [[1, true, false], [2, true, true], [3, false, true]], { match: false, message: true }]);
});

for (const [lost, arrived] of [['lost', true], ['never', false]] as const) test(`a save whose answer ${arrived ? 'was lost' : 'never came, since it never arrived'}: the page says that it does not know, and the same press sends the same command, byte for byte, which takes effect once`, async () => {
  const { notifications, state, glow, bodies, server } = await enabled();
  server.upset(SAVE.path, lost);
  await notifications.setKind('message', true);
  assert.deepEqual([state(), glow.settings.get(ME)?.message], [{ ...ON, error: 'offline' }, arrived]);
  await notifications.setKind('message', true);
  const [, first, again, ...more] = bodies('save');
  assert.deepEqual([state(), first === again, more.length, glow.applied, glow.settings.get(ME)], [{ ...ON, message: true }, true, 0, ['register', 'settings', 'settings'], { match: true, message: true }]);
});

test('a lost save, and then another press: that is another command, by the version that the app holds; if the first had arrived it is stale, and the settings are read', async () => {
  const { notifications, state, glow, keys, server } = await enabled();
  server.upset(SAVE.path, 'lost');
  await notifications.setKind('message', true);
  await notifications.setKind('match', false);
  for (let turn = 0; turn < 6; turn++) await new Promise(resolve => { setImmediate(resolve); });
  assert.deepEqual([state(), new Set(keys('save')).size, glow.applied, glow.settings.get(ME)], [{ ...ON, message: true, error: 'stale' }, 3, ['register', 'settings', 'settings'], { match: true, message: true }]);
  // The press before the last is over: asked for again, it is a new command.
  await notifications.setKind('match', false);
  assert.deepEqual([state(), new Set(keys('save')).size, glow.settings.get(ME)], [{ ...READY, message: true, deviceActive: true }, 4, { match: false, message: true }]);
});

test('a save that was lost, and changed by somebody else before the repeat: Glow answers the same command with what is held now, the page shows that and says that it has changed, and the next press is a new command', async () => {
  const { notifications, state, glow, bodies, keys, server } = await enabled();
  server.upset(SAVE.path, 'lost');
  await notifications.setKind('message', true);
  // It had arrived. Another phone of theirs turns it off again, and match too.
  glow.elsewhere(ME, false, false);
  await notifications.setKind('message', true);
  assert.deepEqual([state(), bodies('save')[1] === bodies('save')[2], glow.applied, glow.settings.get(ME)], [{ ...READY, deviceActive: true, error: 'stale' }, true, ['register', 'settings', 'settings'], { match: false, message: false }]);
  await notifications.setKind('message', true);
  assert.deepEqual([state(), new Set(keys('save')).size, glow.settings.get(ME)], [{ ...READY, message: true, deviceActive: true }, 3, { match: false, message: true }]);
});

test('a save that Glow refuses: each refusal by its code, with nothing called saved; one that can be tried again is the same command, and any other is not', async () => {
  const { notifications, state, glow, keys, server } = await enabled();
  const refusals: [Upset, NotificationState['error'], boolean][] = [[ANSWERS.error(503, 'provider_unavailable', true), 'temporary', true], [{ status: 200, body: { kind: 'notifications' } }, 'invalid_response', true],
    [ANSWERS.error(409, 'idempotency_conflict'), 'conflict', false], [ANSWERS.error(400, 'invalid_request'), 'invalid_request', false], [ANSWERS.error(403, 'forbidden'), 'unavailable', false]];
  let before = keys('save').at(-1);
  for (const [refusal, error, same] of refusals) {
    server.upset(SAVE.path, refusal);
    await notifications.setKind('message', true);
    assert.deepEqual([state(), glow.settings.get(ME)], [{ ...ON, error }, { match: true, message: false }], String(error));
    await notifications.setKind('message', true);
    const [first, again] = keys('save').slice(-2);
    assert.deepEqual([first !== before, first === again, state(), glow.settings.get(ME)?.message], [true, same, { ...ON, message: true }, true], String(error));
    before = again;
    await notifications.setKind('message', false);
  }
});

test('a stale save, and one for a registration that has ended: the settings are read again, and the page shows what Glow holds', async () => {
  const world = await enabled(), { notifications, state, glow } = world;
  glow.elsewhere(ME, true, true);
  const sent = world.sent().length;
  await notifications.setKind('match', false);
  for (let turn = 0; turn < 6; turn++) await new Promise(resolve => { setImmediate(resolve); });
  assert.deepEqual([state(), world.sent().slice(sent).map(({ route }) => route), world.handed.slice(-2), glow.settings.get(ME)], [{ ...ON, message: true, error: 'stale' }, ['save', 'settings'], ['person', 'person'], { match: true, message: true }]);
  // The server has ended the registration meanwhile: the save is refused, and the page then shows both off.
  Object.assign(glow.of(ME, world.installation()!)!, { state: 'revoked', version: 9, token: null });
  await notifications.setKind('match', false);
  for (let turn = 0; turn < 6; turn++) await new Promise(resolve => { setImmediate(resolve); });
  assert.deepEqual([state(), glow.settings.get(ME)], [{ ...READY, error: 'not_active' }, { match: true, message: true }]);
});
