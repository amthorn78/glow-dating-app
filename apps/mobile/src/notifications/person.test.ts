import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, ORIGIN } from '../account/testing.ts';
import { NOTIFICATION_ROUTES } from '../api/glow-api.ts';
import type { DeviceIntent } from '../contracts/generated/gapp-api-v1.ts';
import { INSTALLATION_NAME } from './installation.ts';
import type { NotificationState } from './store.ts';
import { notificationWorld, quiet } from './testing.ts';

/**
 * Two people on one phone (AC3's brief, D4; AC3-B, check 2), for each of the three requests of the notification settings: somebody
 * else signs in before it goes out, while it is on its way, and while its answer is being read. Nothing of the first one's is
 * held, shown or sent afterwards.
 */
const IDLE: NotificationState = { status: 'idle', match: false, message: false, deviceActive: false, denied: false, busy: false, error: null };
const READY: NotificationState = { ...IDLE, status: 'ready' };
const FIRST = 'someone@example.invalid', SECOND = 'another@example.invalid', PASSWORD = 'a long password';
const ROUTES = { read: NOTIFICATION_ROUTES.settings.path, device: NOTIFICATION_ROUTES.device.path, save: NOTIFICATION_ROUTES.save.path } as const;
type Kind = keyof typeof ROUTES;

/** The first person, whose match notifications are on for this phone unless the request in question is their registration. */
async function first(kind: Kind, options: Parameters<typeof notificationWorld>[0] = {}) {
  const world = notificationWorld(options), client = await world.signedIn(FIRST), { notifications, account, sessions } = client, seen: NotificationState[] = [];
  await notifications.load();
  if (kind !== 'device') await notifications.setKind('match', true);
  // The second person's sign-in, answered by the server already: `comes` lets them in within one call, as a listener of the store can.
  const { meta } = await (await world.server.fetch(`${ORIGIN}/_allauth/app/v1/auth/login`, { method: 'POST', headers: {}, body: JSON.stringify({ email: SECOND }) })).json() as { meta: { access_token: string; refresh_token: string } };
  const comes = () => { void sessions.begin({ access: meta.access_token, refresh: meta.refresh_token }, world.clock.now()); };
  notifications.subscribe(() => { seen.push(notifications.getSnapshot()); });
  /** What the request in question is started by: the page's own reading, or a press. */
  const asks = () => kind === 'read' ? notifications.load() : notifications.setKind(kind === 'device' ? 'match' : 'message', true);
  /** Holds the next answer to a path back, after the server has done what was asked, until what this returns is called. */
  const hold = (path: string) => { let go = () => undefined as void; const held = new Promise<void>(resolve => { go = resolve; }); world.server.upset(path, async answer => { await held; return answer; }); return go; };
  return { ...world, notifications, account, seen, asks, hold, comes };
}
type World = Awaited<ReturnType<typeof first>>;
/** The second person signs in, and nothing of the first is there: not then, and not once what was held back has come. */
async function second({ account, notifications, seen, sent, handed, glow, installation }: World, kind: Kind, release: () => void, running: Promise<void>, before: { sent: number; handed: number }, here = false) {
  if (!here) await account.signIn(SECOND, PASSWORD);
  release(); await running; await quiet();
  assert.deepEqual(seen.filter(state => JSON.stringify(state) !== JSON.stringify(IDLE)), [], 'nothing of the first person is shown, at any moment since');
  assert.deepEqual([notifications.getSnapshot(), sent().length - before.sent, handed.length - before.handed], [IDLE, 0, 0], 'and nothing more is sent, or handed to the sessions');
  // The second person's own: no registration of theirs, and a press of theirs is a command of their own.
  const firsts = sent().filter(({ route }) => route === 'device').map(({ body }) => body!);
  await notifications.load();
  assert.deepEqual(notifications.getSnapshot(), READY);
  await notifications.setKind('message', true);
  const theirs = JSON.parse(sent().filter(({ route }) => route === 'device').at(-1)!.body!) as DeviceIntent;
  assert.deepEqual([notifications.getSnapshot(), glow.settings.get(SECOND), theirs.meta.expected_version, theirs.device_id === installation()], [{ ...READY, message: true, deviceActive: true }, { match: false, message: true }, 0, true]);
  assert.ok(firsts.every(body => { const one = JSON.parse(body) as DeviceIntent; return one.meta.idempotency_key !== theirs.meta.idempotency_key && one.provider_token !== theirs.provider_token; }), 'no command of the first person\'s is sent again for the second');
  // What the first person's own account holds is as their own requests left it.
  assert.equal(glow.settings.get(FIRST)?.match ?? false, kind !== 'device' || glow.applied.filter(each => each === 'settings').length > 1);
}

for (const kind of ['read', 'device', 'save'] as const) {
  test(`${kind}: somebody else signs in before it goes out, while the access token is renewed: it is sent for nobody`, async () => {
    const world = await first(kind), { account, clock, hold, asks, sent, handed, seen } = world;
    clock.move(300_000);
    const release = hold('tokens/refresh'), before = { sent: sent().length, handed: handed.length + 1 }, running = asks();
    await quiet();
    assert.equal(sent().length, before.sent, 'it waits for the token');
    // The sign-out's own end of the session waits for the same refresh, so it is not waited for here.
    seen.length = 0;
    const leaving = account.signOut();
    assert.deepEqual(world.notifications.getSnapshot(), IDLE);
    release(); await leaving;
    await second(world, kind, () => undefined, running, before);
  });

  test(`${kind}: somebody else signs in while it is on its way: its answer reaches nobody, and nothing follows it`, async () => {
    const world = await first(kind), { account, hold, asks, sent, handed, seen } = world;
    const release = hold(ROUTES[kind]), running = asks();
    await quiet();
    const before = { sent: sent().length, handed: handed.length };
    assert.equal(sent().at(-1)?.route, kind === 'read' ? 'settings' : kind, 'it has gone out');
    seen.length = 0;
    await account.signOut();
    assert.deepEqual(world.notifications.getSnapshot(), IDLE);
    await second(world, kind, release, running, before);
  });

  test(`${kind}: somebody else comes while its answer is being read, by a listener of the store: what was read is let go, and nothing follows it`, async () => {
    const world = await first(kind), { notifications, seen, asks, sent, handed, comes } = world;
    const before = { sent: -1, handed: -1 };
    // The first state that shows the answer: the session goes in that very call.
    const answered = (state: NotificationState) => kind === 'read' ? state.status === 'ready' : kind === 'device' ? state.deviceActive : state.message;
    // A reading that failed first, so that the answer in question is the first to say `ready`.
    if (kind === 'read') { world.server.upset(ROUTES.read, 'never'); await notifications.load(); assert.equal(notifications.getSnapshot().status, 'error'); }
    notifications.subscribe(() => { if (before.sent < 0 && answered(notifications.getSnapshot())) { Object.assign(before, { sent: sent().length, handed: handed.length }); seen.length = 0; comes(); } });
    const running = asks();
    await running; await quiet();
    assert.ok(before.sent > 0, 'the answer came, and was shown to the listener');
    await second(world, kind, () => undefined, running, before, true);
  });
}

test('the first use of the installation\'s ID: somebody else signs in while the phone\'s secure storage is read, and nothing goes out for the first person', async () => {
  const world = notificationWorld(), { notifications, account } = await world.signedIn(FIRST), seen: NotificationState[] = [];
  let go = () => undefined as void;
  const held = new Promise<void>(resolve => { go = resolve; }), read = world.store.read.bind(world.store);
  world.store.read = async name => { if (name === INSTALLATION_NAME) await held; return read(name); };
  const running = notifications.load();
  await quiet();
  await account.signOut(); await account.signIn(SECOND, PASSWORD);
  notifications.subscribe(() => { seen.push(notifications.getSnapshot()); });
  go(); await running; await quiet();
  assert.deepEqual([seen, notifications.getSnapshot(), world.sent().length, world.handed.length], [[], IDLE, 0, 0]);
  await notifications.load();
  assert.deepEqual([notifications.getSnapshot(), world.sent().length, world.drawn.length], [READY, 1, 1]);
});

test('a stale answer that lets somebody else in as it is shown: the settings are not read again for whoever came, by a press that was not theirs', async () => {
  const world = await first('save'), { notifications, glow, sent, handed, seen, comes } = world;
  glow.elsewhere(FIRST, true, true);
  const at = { sent: -1, handed: -1 };
  notifications.subscribe(() => { if (at.sent < 0 && notifications.getSnapshot().error === 'stale') { Object.assign(at, { sent: sent().length, handed: handed.length }); seen.length = 0; comes(); } });
  await notifications.setKind('match', false);
  await quiet(40);
  assert.ok(at.sent > 0, 'the stale answer came, and was shown to the listener');
  assert.deepEqual([seen.filter(state => JSON.stringify(state) !== JSON.stringify(IDLE)), notifications.getSnapshot(), sent().length - at.sent, handed.length - at.handed], [[], IDLE, 0, 0]);
  // A refusal that ends nothing does the same for a registration.
  const other = await first('device');
  other.server.upset(ROUTES.device, ANSWERS.error(409, 'state_conflict'));
  const mark = { handed: -1 };
  other.notifications.subscribe(() => { if (mark.handed < 0 && other.notifications.getSnapshot().error === 'not_active') { mark.handed = other.handed.length; other.comes(); } });
  await other.notifications.setKind('match', true);
  await quiet(40);
  assert.deepEqual([mark.handed > 0, other.handed.length - mark.handed, other.notifications.getSnapshot()], [true, 0, IDLE]);
});

/** What a person can start, each from a first person whose settings are loaded. */
const FLOWS: Readonly<Record<string, { begins: () => Promise<World>; runs: (world: World) => Promise<void> }>> = {
  'the page\'s own reading': { begins: () => first('read'), runs: ({ notifications }) => notifications.load() },
  'a reading that the person asks for, after one that failed': { begins: async () => { const world = await first('read'); world.server.upset(ROUTES.read, 'never'); await world.notifications.load(); return world; }, runs: ({ notifications }) => notifications.ask() },
  'a kind turned on, with the registration before it': { begins: () => first('device'), runs: ({ notifications }) => notifications.setKind('match', true) },
  'a kind turned on where this version has no stand-in for the permission and the token': { begins: () => first('device', { device: null }), runs: ({ notifications }) => notifications.setKind('match', true) },
  'a kind turned on beside another': { begins: () => first('save'), runs: ({ notifications }) => notifications.setKind('message', true) },
  'a kind turned off': { begins: () => first('save'), runs: ({ notifications }) => notifications.setKind('match', false) },
  'a save that is stale, and the reading after it': { begins: async () => { const world = await first('save'); world.glow.elsewhere(FIRST, true, true); return world; }, runs: ({ notifications }) => notifications.setKind('message', true) },
  'a registration that is refused, and the reading after it': { begins: async () => { const world = await first('device'); world.server.upset(ROUTES.device, ANSWERS.error(409, 'state_conflict')); return world; }, runs: ({ notifications }) => notifications.setKind('match', true) },
  'a save whose answer was lost': { begins: async () => { const world = await first('save'); world.server.upset(ROUTES.save, 'lost'); return world; }, runs: ({ notifications }) => notifications.setKind('message', true) },
  'the repeat of a lost save that somebody else has changed since': {
    begins: async () => { const world = await first('save'); world.server.upset(ROUTES.save, 'lost'); await world.notifications.setKind('message', true); world.glow.elsewhere(FIRST, false, false); return world; },
    runs: ({ notifications }) => notifications.setKind('message', true) },
};
for (const [name, { begins, runs }] of Object.entries(FLOWS)) for (const how of ['the session goes', 'somebody else comes'] as const) test(`${how} at each moment at which the store shows something, in turn: ${name}. Nothing more is shown, sent or handed to the sessions`, async () => {
  let moments = 0;
  for (let nth = 1; nth < 20; nth++) {
    const world = await begins(), { notifications, account, sent, handed, comes } = world, at = { sent: -1, handed: -1 }, after: NotificationState[] = [];
    let shown = 0;
    notifications.subscribe(() => {
      if (at.sent >= 0) { after.push(notifications.getSnapshot()); return; }
      if ((shown += 1) === nth) { Object.assign(at, { sent: sent().length, handed: handed.length }); if (how === 'the session goes') void account.signOut(); else comes(); }
    });
    await runs(world); await quiet(30);
    if (at.sent < 0) { moments = nth - 1; break; }
    assert.deepEqual([after.filter(state => JSON.stringify(state) !== JSON.stringify(IDLE)), notifications.getSnapshot(), sent().length - at.sent, handed.length - at.handed], [[], IDLE, 0, 0], `at the ${nth}. moment`);
  }
  assert.ok(moments >= 2, `it shows something ${moments} times`);
});
