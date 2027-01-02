import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { InteractionIntent } from '../contracts/generated/gapp-api-v1.ts';
import { quiet } from '../member/testing.ts';
import type { ListName } from './people.ts';
import { idOf, peopleWorld } from './testing.ts';

/**
 * A like and a pass (AC3's brief, D4, D6 and D7; AC3-B, check 3): each taken, known already, lost, refused and stale; and lost, then
 * changed by somebody else before the repeat. Nothing goes out twice, and nothing that nobody pressed.
 */
type World = Awaited<ReturnType<typeof peopleWorld>>;
const LIKE = '/api/v1/discovery/interaction', PAGE = '/api/v1/discovery/page';
const names = ({ store }: World, list: ListName) => store.getSnapshot()[list].people.map(({ display_name }) => Number(display_name.replace('Person ', '')));
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, at) => from + at);
const opened = async () => { const world = await peopleWorld(); world.store.show('recommended'); world.store.show('explore'); await quiet(); return world; };
/** The likes and passes that went out, each as it went. */
const sent = ({ server }: World) => server.asked.filter(({ path }) => path === LIKE).map(({ init }) => init.body as string);
const intents = (world: World) => sent(world).map(text => JSON.parse(text) as InteractionIntent);
const press = ({ store }: World, n: number) => store.getSnapshot().presses.get(idOf(n)) ?? null;
const rows = ({ people }: World) => [...people.of().rows].map(([profile, { state }]) => `${Number(profile.slice(-4)) - 1000} ${state}`);

test('a like that Glow takes: it names the list as it stands and carries version 0; the person leaves both lists at once, one line stands in their card\'s place, and the list is read again under it with as many people as stood there', async () => {
  const world = await opened(), { store, people } = world, pages = people.pages.length;
  assert.deepEqual(await store.like('recommended', idOf(5)), { kind: 'liked', match_id: null });
  const [intent] = intents(world), batch = people.of().batches.get('recommendations')!;
  assert.deepEqual([sent(world).length, intent!.operation, intent!.action, intent!.target_profile_id, intent!.meta.expected_version, intent!.batch_version], [1, 'interaction', 'like', idOf(5), 0, 1]);
  assert.match(intent!.meta.idempotency_key, /^k[0-9a-z]+-[0-9a-z]{24}$/);
  assert.deepEqual([rows(world), names(world, 'recommended'), names(world, 'explore')], [['5 liked'], [...range(1, 4), ...range(6, 21)], range(22, 30)]);
  // The line stands under the card that stood before it, and the list under it is a new one on the server.
  assert.deepEqual([store.getSnapshot().recommended.after, store.getSnapshot().recommended.knows, press(world, 5), store.getSnapshot().matched], [{ what: 'liked', under: idOf(4) }, null, null, null]);
  assert.deepEqual([people.pages.slice(pages).map(({ collection, limit }) => `${collection} ${limit}`), batch.id !== intent!.batch_id], [['recommendations 20'], true]);
  // The next press on the list ends the line, and is taken at once.
  assert.deepEqual([await store.pass('recommended', idOf(1)), store.getSnapshot().recommended.after, rows(world)], [{ kind: 'passed', match_id: null }, { what: 'passed', under: null }, ['5 liked', '1 passed']]);
});

test('the line finds its place by the card before it: where that one has gone too, by the nearest one before it that is still there, and else at the top', async () => {
  const world = await opened(), { store, people } = world;
  await store.pass('recommended', idOf(4)); assert.deepEqual(store.getSnapshot().recommended.after, { what: 'passed', under: idOf(3) });
  // Whoever is shown to nobody any more leaves the list as it is read again.
  people.pool = people.pool.filter(each => each.profile_id !== idOf(3)); await store.ask('recommended');
  assert.deepEqual(store.getSnapshot().recommended.after, { what: 'passed', under: idOf(2) });
  people.pool = people.pool.filter(each => ![idOf(1), idOf(2)].includes(each.profile_id)); await store.ask('recommended');
  assert.deepEqual([store.getSnapshot().recommended.after, names(world, 'recommended')[0]], [{ what: 'passed', under: null }, 5]);
});

test('a like that finds the other one\'s like makes the match, and says who it is; from a person\'s page, the page closes once the press is answered', async () => {
  const world = await opened(), { store, people } = world; people.likesBack.add(idOf(7));
  store.open('recommended', idOf(7)); assert.equal((store.getSnapshot().open as { person: { display_name: string } }).person.display_name, 'Person 7');
  const outcome = await store.like('recommended', idOf(7));
  assert.equal(outcome.kind, 'liked');
  const { matched, open } = store.getSnapshot();
  assert.deepEqual([matched?.match_id, matched?.person.display_name, open, people.of().matches.length], [(outcome as { match_id: string }).match_id, 'Person 7', null, 1]);
  store.leaveMatched(); assert.equal(store.getSnapshot().matched, null);
  // Somebody who is matched stands in no list again.
  await store.ask('explore'); assert.ok(!names(world, 'recommended').includes(7) && !names(world, 'explore').includes(7));
});

for (const lost of ['lost', 'never'] as const) test(`a like whose answer is ${lost === 'lost' ? 'lost' : 'never sent'}: the page stays, the same button sends the same command, byte for byte, and the other one waits`, async () => {
  const world = await opened(), { store, server, people } = world; people.likesBack.add(idOf(9));
  store.open('recommended', idOf(9)); server.upset(LIKE, lost);
  assert.deepEqual(await store.like('recommended', idOf(9)), { kind: 'unknown' });
  assert.deepEqual([press(world, 9), store.getSnapshot().open?.from, names(world, 'recommended').includes(9), rows(world)], [{ action: 'like', state: 'unanswered' }, 'recommended', true, lost === 'lost' ? ['9 liked'] : []]);
  // The other button waits, and sends nothing.
  assert.deepEqual([await store.pass('recommended', idOf(9)), sent(world).length], [{ kind: 'waits' }, 1]);
  const outcome = await store.like('recommended', idOf(9));
  assert.deepEqual([outcome.kind, sent(world).length, sent(world)[0] === sent(world)[1], rows(world), people.of().matches.length], ['liked', 2, true, ['9 liked'], 1]);
  assert.deepEqual([press(world, 9), store.getSnapshot().open, store.getSnapshot().matched?.person.display_name], [null, null, 'Person 9']);
});

test('a like that Glow knows already is answered with what it holds, also after its list was used up: it is taken, once', async () => {
  const world = await opened(), { store, server } = world;
  server.upset(LIKE, 'lost'); assert.deepEqual(await store.like('explore', idOf(25)), { kind: 'unknown' });
  // Another press on the same list meanwhile reads it again, and the first one's person has left it on the server.
  assert.deepEqual(await store.pass('explore', idOf(26)), { kind: 'changed' });
  assert.deepEqual([names(world, 'explore').includes(25), press(world, 25), rows(world)], [false, { action: 'like', state: 'unanswered' }, ['25 liked']]);
  // Their page can still stand open. The same button is the same command, and its answer says what became of it.
  assert.deepEqual([await store.like('explore', idOf(25)), sent(world).length, sent(world)[0] === sent(world)[2], press(world, 25), rows(world)], [{ kind: 'liked', match_id: null }, 3, true, null, ['25 liked']]);
});

test('`stale_version`: nothing was saved, the list is read again and says that it has changed, and the like is never sent again by the app itself', async () => {
  const world = await opened(), { store, server, people } = world;
  server.upset(LIKE, ANSWERS.error(409, 'stale_version'));
  const pages = people.pages.length;
  assert.deepEqual(await store.like('recommended', idOf(3)), { kind: 'changed' });
  await quiet();
  assert.deepEqual([sent(world).length, rows(world), store.getSnapshot().recommended.knows, names(world, 'recommended'), press(world, 3)], [1, [], 'changed', range(1, 20), null]);
  // Both lists are old by it, since something of the member's own can have been saved elsewhere: the open ones are read, Recommended first.
  assert.deepEqual(people.pages.slice(pages).map(({ collection }) => collection), ['recommendations', 'discovery']);
  // The next press is a new command, and ends the line.
  assert.deepEqual(await store.like('recommended', idOf(3)), { kind: 'liked', match_id: null });
  assert.deepEqual([new Set(intents(world).map(({ meta }) => meta.idempotency_key)).size, store.getSnapshot().recommended.knows], [2, null]);
});

test('after any save of the member\'s own, a changed name among them, the next like is taken at the first press; and a list that was made old elsewhere is read first', async () => {
  const world = await opened(), { store, client: { member }, glow } = world;
  assert.deepEqual(await member.save({ do: 'profile', display_name: 'Another Name' }), { kind: 'saved' });
  // The press comes before the reading that the save began has ended: it waits for it, and is taken.
  assert.deepEqual([await store.like('recommended', idOf(2)), sent(world).length, rows(world)], [{ kind: 'liked', match_id: null }, 1, ['2 liked']]);
  // Another phone saves something: the server takes no like from the list that is held. It says so, once, and the next press is taken.
  glow.of().preferences.version += 1;
  assert.deepEqual([await store.like('recommended', idOf(4)), await store.like('recommended', idOf(4)), rows(world)], [{ kind: 'changed' }, { kind: 'liked', match_id: null }, ['2 liked', '4 liked']]);
});

test('a like that was lost, and then changed by somebody else before the repeat: the same command is refused as stale, and nothing of it is saved', async () => {
  const world = await opened(), { store, server, people, glow } = world;
  server.upset(LIKE, 'never'); assert.deepEqual(await store.like('recommended', idOf(6)), { kind: 'unknown' });
  // Another phone of theirs has passed that person meanwhile, and has saved something of their own.
  people.of().rows.set(idOf(6), { state: 'passed', version: 1 }); glow.of().preferences.version += 1;
  assert.deepEqual([await store.like('recommended', idOf(6)), sent(world).length, sent(world)[0] === sent(world)[1], rows(world)], [{ kind: 'changed' }, 2, true, ['6 passed']]);
  assert.deepEqual([names(world, 'recommended').includes(6), press(world, 6)], [false, null]);
});

test('what Glow refuses is not taken for saved: a state that does not fit, a key used twice, and a service that is not there, after which the same press is the same command', async () => {
  const world = await opened(), { store, server } = world;
  for (const [reply, kind] of [[ANSWERS.error(409, 'state_conflict'), 'refused'], [ANSWERS.error(400, 'invalid_request'), 'refused'], [ANSWERS.error(409, 'idempotency_conflict'), 'fault']] as const) {
    server.upset(LIKE, reply);
    assert.deepEqual([await store.pass('recommended', idOf(8)), press(world, 8), rows(world), names(world, 'recommended').includes(8)], [{ kind }, null, [], true], kind);
  }
  assert.equal(new Set(intents(world).map(({ meta }) => meta.idempotency_key)).size, 3, 'each was a command of its own');
  const before = sent(world).length;
  server.upset(LIKE, ANSWERS.error(503, 'provider_unavailable', true), { status: 200, body: { nothing: 1 } });
  assert.deepEqual([await store.pass('recommended', idOf(8)), await store.pass('recommended', idOf(8)), press(world, 8)], [{ kind: 'unavailable' }, { kind: 'fault' }, { action: 'pass', state: 'unanswered' }]);
  assert.deepEqual([await store.pass('recommended', idOf(8)), new Set(sent(world).slice(before)).size, rows(world)], [{ kind: 'passed', match_id: null }, 1, ['8 passed']]);
});

test('one press for a person at a time: a second one while the first runs gets its outcome and sends nothing, and the other button waits', async () => {
  const world = await opened(), { store, server } = world;
  let go = () => undefined as void;
  server.upset(LIKE, answer => new Promise(resolve => { go = () => resolve(answer); }));
  const first = store.like('recommended', idOf(10)), second = store.like('recommended', idOf(10)), otherButton = store.pass('recommended', idOf(10));
  await quiet(); assert.deepEqual(press(world, 10), { action: 'like', state: 'running' });
  go();
  assert.deepEqual([await first, await second, await otherButton, sent(world).length], [{ kind: 'liked', match_id: null }, { kind: 'liked', match_id: null }, { kind: 'waits' }, 1]);
});

test('somebody who no longer stands in the list: nothing is sent, and the page says that the list has changed', async () => {
  const world = await opened(), { store } = world;
  assert.deepEqual([await store.like('recommended', idOf(25)), await store.like('explore', idOf(99)), sent(world).length], [{ kind: 'changed' }, { kind: 'changed' }, 0]);
  assert.deepEqual([store.getSnapshot().recommended.knows, store.getSnapshot().explore.knows], ['changed', 'changed']);
});

test('a list that is old and cannot be read again takes no press: nothing is sent, and the outcome says that the app could not read it', async () => {
  const world = await opened(), { store, server, client: { member } } = world;
  // Neither the readings that the save begins for the two open lists, nor the one that the press asks for, have an answer.
  server.upset(PAGE, 'never', 'never', 'never');
  assert.deepEqual(await member.save({ do: 'profile', summary: 'Other words.' }), { kind: 'saved' }); await quiet();
  assert.deepEqual([await store.like('recommended', idOf(3)), sent(world).length, store.getSnapshot().recommended.knows], [{ kind: 'unread' }, 0, 'unread']);
  assert.deepEqual([await store.like('recommended', idOf(3)), sent(world).length], [{ kind: 'liked', match_id: null }, 1]);
});

test('Glow refuses a like of somebody who cannot meet people now, and completion agrees: nothing is saved, and the lists go (D13)', async () => {
  const world = await opened(), { store, server, glow } = world;
  server.upset(LIKE, ANSWERS.error(403, 'forbidden')); glow.of().profile!.visibility = 'paused';
  assert.deepEqual([await store.like('recommended', idOf(3)), store.getSnapshot().closed, names(world, 'recommended'), names(world, 'explore'), rows(world)], [{ kind: 'refused' }, true, [], [], []]);
});

for (const action of ['like', 'pass'] as const) for (const back of action === 'like' ? [true, false] : [false])
  test(`a ${action} whose answer was lost, and whose card has left the lists by then, with the person's page still open: the same button sends the same bytes, and says what became of it${back ? '; the match that it made opens by their name' : ''}`, async () => {
    const world = await opened(), { store, server, people } = world; if (back) people.likesBack.add(idOf(9));
    store.open('recommended', idOf(9)); server.upset(LIKE, 'lost'); assert.deepEqual(await store[action]('recommended', idOf(9)), { kind: 'unknown' });
    await store.ask('recommended'); await store.ask('explore');
    assert.deepEqual([names(world, 'recommended').includes(9), names(world, 'explore').includes(9), press(world, 9), store.getSnapshot().open?.from], [false, false, { action, state: 'unanswered' }, 'recommended']);
    // The other button still waits.
    assert.deepEqual(await store[action === 'like' ? 'pass' : 'like']('recommended', idOf(9)), { kind: 'waits' });
    const outcome = await store[action]('recommended', idOf(9)), { matched, open } = store.getSnapshot();
    assert.deepEqual([outcome.kind, sent(world).length, sent(world)[0] === sent(world)[1], rows(world), press(world, 9), open], [action === 'like' ? 'liked' : 'passed', 2, true, [`9 ${action === 'like' ? 'liked' : 'passed'}`], null, null]);
    assert.deepEqual([matched?.person.display_name ?? null, matched?.match_id ?? null, people.of().matches.length], back ? ['Person 9', (outcome as { match_id: string }).match_id, 1] : [null, null, 0]);
  });

test('the page of somebody else that stands open gives a match no name', async () => {
  const world = await opened(), { store, server, people } = world; people.likesBack.add(idOf(9));
  server.upset(LIKE, 'lost'); await store.like('recommended', idOf(9)); await store.ask('recommended'); store.open('recommended', idOf(3));
  const outcome = await store.like('recommended', idOf(9)), { matched, open } = store.getSnapshot();
  assert.deepEqual([outcome.kind, matched, (open as { person: { display_name: string } }).person.display_name], ['liked', null, 'Person 3']);
});

test('a press without an answer goes with a refusal of the lists: after it the next press is a command of its own', async () => {
  const world = await opened(), { store, server, glow } = world; server.upset(LIKE, 'never'); await store.like('recommended', idOf(6));
  glow.of().profile!.visibility = 'paused'; await store.ask('recommended'); assert.deepEqual([store.getSnapshot().closed, press(world, 6)], [true, null]);
  glow.of().profile!.visibility = 'visible'; await store.ask('recommended');
  assert.deepEqual([await store.like('recommended', idOf(6)), new Set(intents(world).map(({ meta }) => meta.idempotency_key)).size, rows(world)], [{ kind: 'liked', match_id: null }, 2, ['6 liked']]);
});

test('the app goes to the background while a like is on its way, and it is `stale_version`: the page says that the list has changed, and the list is read at the return, and not before', async () => {
  const world = await opened(), { store, server, people, glow, client: { account } } = world, pages = people.pages.length;
  // Another phone has saved something: the server takes no like from the list that is held.
  glow.of().preferences.version += 1; server.upset(LIKE, answer => { account.away(); return answer; });
  assert.deepEqual([await store.like('recommended', idOf(3)), store.getSnapshot().recommended.knows], [{ kind: 'changed' }, 'changed']); await quiet();
  assert.equal(people.pages.length, pages, 'nothing is asked for while it is away');
  await account.front(); await quiet();
  assert.deepEqual([people.pages.slice(pages).map(({ collection }) => collection), store.getSnapshot().recommended.knows], [['recommendations', 'discovery'], 'changed']);
  // So it is after a like that was taken.
  server.upset(LIKE, answer => { account.away(); return answer; }); const from = people.pages.length;
  assert.deepEqual(await store.like('recommended', idOf(3)), { kind: 'liked', match_id: null }); await quiet(); assert.equal(people.pages.length, from);
});
