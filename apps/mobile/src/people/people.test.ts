import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { syntheticSelection } from '../media/policy.ts';
import { quiet } from '../member/testing.ts';
import { LIST_LIFE_MS, RUN_OUT_EARLY_MS, type ListName } from './people.ts';
import { card, idOf, peopleWorld } from './testing.ts';

/**
 * The two lists of people (AC3's brief, D4, D6 and D13; AC3-B, part 3): when each is read, that nobody stands in both, how old one may be,
 * and what the page is told of each state. The people are made up, and each is named by a number.
 */
type World = Awaited<ReturnType<typeof peopleWorld>>;
const PAGE = '/api/v1/discovery/page';
const names = ({ store }: World, list: ListName) => store.getSnapshot()[list].people.map(({ display_name }) => Number(display_name.replace('Person ', '')));
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, at) => from + at);
const state = ({ store }: World, list: ListName) => { const { said, knows, more } = store.getSnapshot()[list]; return [said, knows, more]; };
const opened = async (...lists: ListName[]) => { const world = await peopleWorld(); for (const list of lists) world.store.show(list); await quiet(); return world; };
const pages = ({ people }: World, from = 0) => people.pages.slice(from).map(({ collection, cursor, limit }) => `${collection} ${cursor === null ? 'top' : 'on'} ${limit}`);
const both = (world: World) => [...names(world, 'recommended'), ...names(world, 'explore')];

test('a list is read as it opens, 20 at a time and in the server\'s order; Explore is read only after a Recommended that is good, so that nobody stands in both', async () => {
  const world = await peopleWorld(), { store } = world;
  assert.deepEqual([store.getSnapshot().recommended, pages(world)], [{ said: null, knows: null, people: [], more: false, after: null }, []]);
  store.show('explore'); await quiet();
  assert.deepEqual(pages(world), ['recommendations top 20', 'discovery top 20']);
  assert.deepEqual([names(world, 'recommended'), names(world, 'explore')], [range(1, 20), range(21, 30)]);
  assert.deepEqual([state(world, 'recommended'), state(world, 'explore')], [['ready', null, false], ['ready', null, false]]);
  // Opened once more, with both good, nothing is asked for.
  store.hide('explore'); store.show('recommended'); store.show('explore'); await quiet();
  assert.equal(pages(world).length, 2);
});

test('"Show more people" brings the next 20 from where the list stood, and the list ends', async () => {
  const world = await peopleWorld(), { store, people } = world; people.pool = range(1, 60).map(n => card(n)); people.size = 45;
  store.show('recommended'); await quiet();
  assert.deepEqual([names(world, 'recommended'), state(world, 'recommended')], [range(1, 20), ['ready', null, true]]);
  await store.more('recommended'); assert.deepEqual([names(world, 'recommended'), state(world, 'recommended')], [range(1, 40), ['ready', null, true]]);
  await store.more('recommended'); assert.deepEqual([names(world, 'recommended'), state(world, 'recommended')], [range(1, 45), ['ready', null, false]]);
  await store.more('recommended'); assert.deepEqual(pages(world), ['recommendations top 20', 'recommendations on 20', 'recommendations on 20']);
  // Whoever is shown to nobody any more by then is not brought, and nobody comes twice.
  store.show('explore'); await quiet(); assert.deepEqual([names(world, 'explore'), both(world).length, new Set(both(world)).size], [range(46, 60), 60, 60]);
});

test('each state is one value: nobody in either list, everybody who fits in Recommended, a list that Glow is still preparing, and one that it cannot give', async () => {
  const nobody = await peopleWorld(); nobody.people.pool = []; nobody.store.show('explore'); await quiet();
  assert.deepEqual([state(nobody, 'recommended'), state(nobody, 'explore')], [['empty', null, false], ['empty', null, false]]);
  const few = await peopleWorld(); few.people.pool = range(1, 7).map(n => card(n)); few.store.show('explore'); await quiet();
  assert.deepEqual([state(few, 'recommended'), names(few, 'recommended'), state(few, 'explore')], [['ready', null, false], range(1, 7), ['empty', null, false]]);
  for (const said of ['pending', 'unavailable'] as const) {
    const world = await peopleWorld(); world.people.recommended = said; world.store.show('explore'); await quiet();
    // Explore still has its people: the server leaves nobody out of it then.
    assert.deepEqual([state(world, 'recommended'), names(world, 'recommended'), state(world, 'explore'), names(world, 'explore')], [[said, null, false], [], ['ready', null, true], range(1, 20)]);
    // Once Recommended is there, whoever stands in it leaves the Explore that is held.
    world.people.recommended = 'ready'; await world.store.ask('recommended');
    assert.deepEqual([names(world, 'recommended'), names(world, 'explore')], [range(1, 20), []]);
  }
});

test('a list that could not load keeps its people and says so, until the person asks again; nothing is asked for again and again', async () => {
  const world = await opened('recommended'), { store, server } = world, before = pages(world).length;
  for (const upset of ['never', 'lost', { status: 200, body: { nothing: 1 } }, ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.error(404, 'not_found')] as const) {
    server.upset(PAGE, upset);
    await store.ask('recommended'); assert.deepEqual([state(world, 'recommended'), names(world, 'recommended')], [['ready', 'unread', false], range(1, 20)], JSON.stringify(upset));
    await quiet(); store.hide('recommended'); store.show('recommended'); await quiet();
    assert.deepEqual(state(world, 'recommended'), ['ready', null, false]);
  }
  // Each failure was one request, and each opening after it one more.
  assert.equal(server.count(PAGE) - before, 10);
  // With nothing held it is the same value, and no people.
  const none = await peopleWorld(); none.server.upset(PAGE, 'never'); none.store.show('recommended'); await quiet();
  assert.deepEqual([state(none, 'recommended'), names(none, 'recommended'), none.server.count(PAGE)], [[null, 'unread', false], [], 1]);
  // Explore is not read where Recommended could not be.
  none.server.upset(PAGE, 'never'); await none.store.ask('explore');
  assert.deepEqual([state(none, 'explore'), none.server.count(PAGE)], [[null, 'unread', false], 2]);
});

test('a list runs out after its 30 minutes: open and in front it is read again at that moment, with as many people as stood there; away for longer than that, it waits for the return', async () => {
  const world = await peopleWorld(), { store, people, clock } = world; people.pool = range(1, 80).map(n => card(n)); people.size = 70;
  store.show('recommended'); await quiet(); await store.more('recommended');
  const before = pages(world).length;
  clock.move(LIST_LIFE_MS - RUN_OUT_EARLY_MS - 1); await quiet(); assert.equal(pages(world).length, before);
  clock.move(1); await quiet();
  assert.deepEqual([pages(world).slice(before), names(world, 'recommended'), state(world, 'recommended')], [['recommendations top 40'], range(1, 40), ['ready', null, true]]);
  // At most 50 in one request.
  await store.more('recommended'); assert.equal(names(world, 'recommended').length, 60);
  clock.move(LIST_LIFE_MS); await quiet(); assert.deepEqual([pages(world).at(-1), names(world, 'recommended').length], ['recommendations top 50', 50]);
  // The account tells the store, as it tells the member's: away, nothing is asked for; back in front, the open list is read once.
  const asked = pages(world).length; world.client.account.away(); clock.move(LIST_LIFE_MS * 3); await quiet(); assert.equal(pages(world).length, asked);
  await world.client.account.front(); await quiet(); assert.equal(pages(world).length, asked + 1);
  // A list whose page is closed is not read by itself: only as it is next opened.
  store.hide('recommended'); clock.move(LIST_LIFE_MS); await quiet(); await store.front(); assert.equal(pages(world).length, asked + 1);
  store.show('recommended'); await quiet(); assert.equal(pages(world).length, asked + 2);
});

test('a list that has run out and cannot be read again loses its people, and says that, and not that there is nobody', async () => {
  const world = await opened('recommended'), { store, clock, server } = world;
  server.upset(PAGE, 'never'); clock.move(LIST_LIFE_MS); await quiet();
  assert.deepEqual([state(world, 'recommended'), names(world, 'recommended')], [[null, 'run_out', false], []]);
  // It is not asked for again by itself, however long it takes.
  const asked = server.count(PAGE); clock.move(LIST_LIFE_MS * 2); await quiet(); assert.equal(server.count(PAGE), asked);
  await store.ask('recommended'); assert.deepEqual([state(world, 'recommended'), names(world, 'recommended')], [['ready', null, false], range(1, 20)]);
});

test('how old a list is goes by the app\'s own clock alone: a phone whose clock is hours off reads no more often and keeps a list no longer, and a clock that went back makes each list run out once', async () => {
  for (const off of [-5 * 3_600_000, 7 * 3_600_000]) {
    const world = await peopleWorld(), { store, clock, server } = world;
    // The server's time is the right one, and the phone's is off by hours: each answer's `expires_at` lies far behind or ahead of the phone's clock.
    const right = clock.now.bind(clock); world.people.now = () => right() - off;
    store.show('recommended'); await quiet(); assert.equal(server.count(PAGE), 1);
    for (let turn = 0; turn < 5; turn++) { store.hide('recommended'); store.show('recommended'); await store.front(); await quiet(); }
    assert.equal(server.count(PAGE), 1, 'it is not read again and again');
    clock.move(LIST_LIFE_MS - RUN_OUT_EARLY_MS); await quiet(); assert.equal(server.count(PAGE), 2, 'nor kept for longer than its 30 minutes');
  }
  const world = await opened('recommended', 'explore'), { store, clock, server } = world, before = server.count(PAGE);
  clock.move(10 * 60_000); store.hide('explore'); store.show('explore'); await quiet(); assert.equal(server.count(PAGE), before);
  // The clock goes back by five minutes: the lists would look five minutes old, and are fifteen.
  clock.move(-5 * 60_000); store.hide('explore'); store.show('explore'); await quiet();
  assert.deepEqual([pages(world, before), state(world, 'recommended'), state(world, 'explore')], [['recommendations top 20', 'discovery top 20'], ['ready', null, false], ['ready', null, false]]);
  for (let turn = 0; turn < 3; turn++) { store.hide('explore'); store.show('explore'); await store.front(); await quiet(); }
  assert.equal(server.count(PAGE), before + 2, 'once, and not again');
});

test('after a save of the member\'s own both lists are old: the open one is read at once, the other as it is next opened, and nobody stands in both', async () => {
  const world = await opened('recommended', 'explore'), { store, client: { member } } = world; store.hide('explore');
  for (const [change, read] of [[{ do: 'profile', display_name: 'Another Name' }, true], [{ do: 'profile', summary: 'A few words.' }, true], [{ do: 'filters', minimum_age: 30, maximum_age: 50 }, true], [{ do: 'area', area_id: '10100' }, true],
    [{ do: 'profile_field', field: 'gender', value_ids: ['man'], shown: true }, true], [{ do: 'preferences', sets: { gender: ['woman'] } }, true], [{ do: 'visibility', action: 'pause' }, false]] as const) {
    const before = pages(world).length;
    assert.deepEqual(await member.save(change), { kind: 'saved' }, change.do); await quiet();
    // A pause takes them out of sight: Glow gives no list then, and the page goes by completion.
    assert.deepEqual([pages(world).slice(before), store.getSnapshot().closed], read ? [['recommendations top 20'], false] : [['recommendations top 20'], true], change.do);
    if (!read) break;
    store.show('explore'); await quiet(); store.hide('explore');
    assert.deepEqual([pages(world).slice(before), new Set(both(world)).size, both(world).length], [['recommendations top 20', 'discovery top 20'], 30, 30], change.do);
  }
});

test('a photo\'s grant and the photos\' order make no list old; a save whose answer did not tell does, and a set of priorities saved unchanged costs one reading and nothing else', async () => {
  const world = await opened('recommended'), { store, client: { member }, server, glow } = world, before = pages(world).length, asset = member.getSnapshot().held.photos!.items[0]!.asset_id;
  assert.deepEqual(await member.save({ do: 'reorder', ordered_asset_ids: [asset] }), { kind: 'saved' }); await quiet(); assert.equal(pages(world).length, before);
  assert.deepEqual(await member.addPhoto(syntheticSelection()), { kind: 'saved' }); await quiet();
  assert.deepEqual([pages(world).length, member.getSnapshot().held.photos!.items.length], [before, 2], 'a second photo was granted and has gone up');
  server.upset('/api/v1/profile/filters', 'lost');
  assert.deepEqual(await member.save({ do: 'filters', minimum_age: 33, maximum_age: 44 }), { kind: 'unknown' }); await quiet(); assert.equal(pages(world).length, before + 1);
  // What steps no version on the server: the list that is read after it is the same one.
  const was = names(world, 'recommended'), version = glow.of().preferences.version;
  assert.deepEqual(await member.save({ do: 'priorities', rows: {} }), { kind: 'saved' }); await quiet();
  assert.deepEqual([pages(world).length, names(world, 'recommended'), glow.of().preferences.version], [before + 2, was, version]);
  // Told of a save of somebody who is not there, it does nothing.
  store.saved({}, 'profile'); await quiet(); assert.equal(pages(world).length, before + 2);
});

test('somebody who comes into Recommended later leaves the Explore that is held, and an Explore that is read again holds whoever stands in neither', async () => {
  const world = await opened('recommended', 'explore'), { store, people } = world;
  // Another fit: somebody of Explore now stands among the first 20.
  people.pool = [card(25), ...people.pool.filter(each => each.profile_id !== idOf(25))];
  await store.ask('recommended');
  assert.deepEqual([names(world, 'recommended'), names(world, 'explore')], [[25, ...range(1, 19)], [21, 22, 23, 24, 26, 27, 28, 29, 30]]);
  await store.ask('explore'); assert.deepEqual([names(world, 'explore'), new Set(both(world)).size], [[20, 21, 22, 23, 24, 26, 27, 28, 29, 30], 30]);
});

test('nobody stands in both lists, also where the server holds another Recommended than the app does: whoever stands in the one that is held is left out of Explore', async () => {
  const world = await opened('recommended'), { store, people } = world;
  // Another phone of theirs has liked somebody from Recommended: the server's list is used up, and it leaves nobody out of Explore.
  people.of().rows.set(idOf(5), { state: 'liked', version: 1 }); people.of().batches.get('recommendations')!.state = 'stale';
  store.show('explore'); await quiet();
  assert.deepEqual([pages(world).at(-1), names(world, 'recommended'), names(world, 'explore'), new Set(both(world)).size === both(world).length], ['discovery top 20', range(1, 20), [21], true]);
  // Away, a save makes the lists old, and nothing is asked for until the return.
  const asked = pages(world).length; store.away(); store.saved(world.whose(), 'profile'); await quiet(); assert.equal(pages(world).length, asked);
});

test('Glow gives no list to somebody who cannot meet people now: completion is read again, once, and the page goes by it; where completion says that all is well, the list could not load (D13)', async () => {
  const world = await opened('recommended'), { store, server, glow, client: { member } } = world, completion = () => server.count('/api/v1/profile/completion');
  // Another phone has paused the profile.
  glow.of().profile!.visibility = 'paused'; glow.of().profile!.version += 1;
  const read = completion(); await store.ask('recommended');
  assert.deepEqual([completion() - read, store.getSnapshot().closed, state(world, 'recommended'), names(world, 'recommended'), member.getSnapshot().where!.visibility], [1, true, [null, null, false], [], 'paused']);
  // Nothing is asked for by itself while that stands.
  const asked = server.count(PAGE); store.hide('recommended'); store.show('recommended'); await store.front(); await quiet(); assert.equal(server.count(PAGE), asked);
  // Once they have resumed it, the open list is read.
  await member.read('profile'); assert.deepEqual(await member.save({ do: 'visibility', action: 'resume' }), { kind: 'saved' }); await quiet();
  assert.deepEqual([store.getSnapshot().closed, names(world, 'recommended')], [false, range(1, 20)]);
  // The two differ: Glow refuses the list, and completion says that all is well. It is read once, and the page says that it could not load.
  server.upset(PAGE, ANSWERS.error(403, 'forbidden'));
  const again = completion(); await store.ask('recommended');
  assert.deepEqual([completion() - again, store.getSnapshot().closed, state(world, 'recommended')], [1, false, ['ready', 'unread', false]]);
  // Completion cannot be read: nothing is said of why.
  server.upset(PAGE, ANSWERS.error(403, 'forbidden')); server.upset('/api/v1/profile/completion', 'never');
  await store.ask('recommended'); assert.deepEqual([store.getSnapshot().closed, state(world, 'recommended')], [false, ['ready', 'unread', false]]);
});

test('one reading of a list at a time: whoever asks while one is on its way waits for it, and those who wait are one reading', async () => {
  const world = await peopleWorld(), { store, server } = world;
  let go = () => undefined as void;
  server.upset(PAGE, answer => new Promise(resolve => { go = () => resolve(answer); }));
  store.show('recommended'); await quiet();
  const asks = [store.ask('recommended'), store.ask('recommended'), store.ask('recommended')]; store.hide('recommended'); store.show('recommended'); await quiet();
  assert.deepEqual([server.count(PAGE), state(world, 'recommended')], [1, [null, 'reading', false]]);
  go(); await Promise.all(asks); await quiet();
  assert.deepEqual([server.count(PAGE), state(world, 'recommended'), names(world, 'recommended')], [2, ['ready', null, false], range(1, 20)]);
});

test('what the app asks by itself goes out as the app\'s: after two refreshes of the token without an answer nothing more does, until the person asks', async () => {
  const world = await opened('recommended'), { store, server, clock } = world;
  clock.move(LIST_LIFE_MS - RUN_OUT_EARLY_MS - 1);
  const pagesBefore = server.count(PAGE), refreshed = server.count('tokens/refresh');
  server.upset('tokens/refresh', 'never', 'never'); clock.move(1); await quiet();
  assert.deepEqual([server.count('tokens/refresh') - refreshed, server.count(PAGE) - pagesBefore, state(world, 'recommended')], [2, 0, [null, 'run_out', false]]);
  for (let turn = 0; turn < 4; turn++) { store.hide('recommended'); store.show('recommended'); await store.front(); await quiet(); }
  assert.deepEqual([server.count('tokens/refresh') - refreshed, server.count(PAGE) - pagesBefore], [2, 0]);
  await store.ask('recommended');
  assert.deepEqual([server.count('tokens/refresh') - refreshed, server.count(PAGE) - pagesBefore, names(world, 'recommended')], [3, 1, range(1, 20)]);
});

// -- A trip to the background, and a resume on another phone (DM-160, CW8) --------------------------

test('after a short trip to the background an open list that is still good runs out at its moment all the same: one reading, then', async () => {
  const world = await opened('recommended'), { clock, client: { account } } = world, before = pages(world).length;
  clock.move(5 * 60_000); account.away(); clock.move(60_000); await account.front(); await quiet();
  assert.equal(pages(world).length, before, 'the list is good, and the return asks for nothing');
  clock.move(LIST_LIFE_MS - RUN_OUT_EARLY_MS - 6 * 60_000 - 1); await quiet(); assert.equal(pages(world).length, before);
  clock.move(1); await quiet(); assert.deepEqual(pages(world, before), ['recommendations top 20']);
  // Away again with the new one, and nothing while it is away.
  account.away(); clock.move(LIST_LIFE_MS * 2); await quiet(); assert.equal(pages(world).length, before + 1);
});

test('two open lists after a short trip: each runs out at its own moment, and is read once', async () => {
  const world = await opened('recommended'), { store, clock, client: { account } } = world;
  clock.move(10 * 60_000); store.show('explore'); await quiet();
  const before = pages(world).length; account.away(); clock.move(30_000); await account.front(); await quiet(); assert.equal(pages(world).length, before);
  clock.move(LIST_LIFE_MS - RUN_OUT_EARLY_MS - 10 * 60_000 - 30_000); await quiet(); assert.deepEqual(pages(world, before), ['recommendations top 20']);
  clock.move(10 * 60_000 - 1); await quiet(); assert.equal(pages(world).length, before + 1);
  clock.move(1); await quiet(); assert.deepEqual(pages(world, before), ['recommendations top 20', 'discovery top 20']);
});

test('a trip that begins right before the end of a list: back before it, the list is read at its moment; back after it, at the return; each time once', async () => {
  for (const away of [0, 5_000]) {
    const world = await opened('recommended'), { clock, client: { account } } = world, before = pages(world).length;
    clock.move(LIST_LIFE_MS - RUN_OUT_EARLY_MS - 1); account.away(); clock.move(away); await quiet(); assert.equal(pages(world).length, before);
    await account.front(); await quiet(); assert.equal(pages(world).length, before + (away ? 1 : 0), String(away));
    clock.move(1); await quiet(); clock.move(60_000); await quiet(); assert.deepEqual(pages(world, before), ['recommendations top 20'], String(away));
  }
});

/** Another phone of theirs pauses the profile, or resumes it. */
const elsewhere = ({ glow }: World, visibility: 'paused' | 'visible') => { const profile = glow.of().profile!; profile.visibility = visibility; profile.version += 1; };
const back = async ({ client: { account } }: World) => { account.away(); await account.front(); await quiet(); };
async function paused(...lists: ListName[]) { const world = await opened(...lists); elsewhere(world, 'paused'); await world.store.ask('recommended'); assert.deepEqual([world.store.getSnapshot().closed, both(world)], [true, []]); return world; }

test('paused and resumed on another phone: no return asks for a list while the pause stands; the first one after the resume has the open list read, and no page has to ask', async () => {
  const world = await paused('recommended'), { store } = world, before = pages(world).length;
  for (let turn = 0; turn < 3; turn++) await back(world);
  assert.deepEqual([pages(world).length - before, store.getSnapshot().closed], [0, true]);
  elsewhere(world, 'visible'); await back(world);
  assert.deepEqual([pages(world, before), store.getSnapshot().closed, state(world, 'recommended'), names(world, 'recommended')], [['recommendations top 20'], false, ['ready', null, false], range(1, 20)]);
  // And no more than once: the list is good.
  await back(world); assert.equal(pages(world).length, before + 1);
  // Any reading of completion can be the first that says it, and with both lists open both are read, Recommended first.
  const two = await paused('recommended', 'explore'), from = pages(two).length; elsewhere(two, 'visible'); await two.client.member.refresh(); await quiet();
  assert.deepEqual([pages(two, from), new Set(both(two)).size], [['recommendations top 20', 'discovery top 20'], 30]);
});

test('resumed on another phone while no page is open: nothing is read until one opens', async () => {
  const world = await paused('recommended'), { store } = world, before = pages(world).length; store.hide('recommended');
  elsewhere(world, 'visible'); await back(world); assert.deepEqual([pages(world).length - before, store.getSnapshot().closed], [0, false]);
  store.show('recommended'); await quiet(); assert.deepEqual([pages(world, before), names(world, 'recommended')], [['recommendations top 20'], range(1, 20)]);
});

test('completion says that all is well, and Glow still refuses the list: each return makes one reading, and the page says that it could not load', async () => {
  const world = await paused('recommended'), { store, server } = world; elsewhere(world, 'visible');
  for (let turn = 0; turn < 4; turn++) {
    const before = server.count(PAGE); server.upset(PAGE, ANSWERS.error(403, 'forbidden')); await back(world);
    assert.deepEqual([server.count(PAGE) - before, store.getSnapshot().closed, state(world, 'recommended')], [1, false, [null, 'unread', false]], String(turn));
  }
  await back(world); assert.deepEqual(names(world, 'recommended'), range(1, 20));
});

test('that others see the profile is said again and again, and where Glow had refused no list it makes none old', async () => {
  const world = await opened('recommended', 'explore'), { client: { member } } = world, before = pages(world).length;
  await member.refresh(); await member.read('profile', 'photos'); await back(world); assert.equal(pages(world).length, before);
});

// -- What an answer still holds (the manager's verification of AC3-B) --------------------------------

test('whoever was liked or passed stands in no list again, also where an answer still holds them', async () => {
  const world = await peopleWorld(), { store, people, server } = world; people.pool = range(1, 60).map(n => card(n)); people.size = 45;
  store.show('recommended'); await quiet(); await store.like('recommended', idOf(5)); await store.pass('recommended', idOf(6));
  const still = (answer: { status: number; body: unknown }) => { const body = structuredClone(answer.body) as { data: { items: unknown[] } }; body.data.items.unshift(card(5), card(6)); return { ...answer, body }; };
  server.upset(PAGE, still, still, still);
  await store.ask('recommended'); await store.more('recommended'); await store.ask('explore');
  assert.deepEqual([both(world).filter(n => n === 5 || n === 6), names(world, 'recommended')[0], new Set(both(world)).size === both(world).length], [[], 1, true]);
});

test('the next people of another list are not taken: the list is read from its top, and the page says that it has changed', async () => {
  const world = await peopleWorld(), { store, people, server } = world; people.size = 30; store.show('recommended'); await quiet();
  const before = pages(world).length;
  server.upset(PAGE, answer => { const body = structuredClone(answer.body) as { data: { batch_id: string; items: unknown[] } }; body.data.batch_id = idOf(77); body.data.items = [card(50)]; return { ...answer, body }; });
  await store.more('recommended');
  assert.deepEqual([pages(world, before), names(world, 'recommended'), state(world, 'recommended')], [['recommendations on 20', 'recommendations top 20'], range(1, 20), ['ready', 'changed', true]]);
});
