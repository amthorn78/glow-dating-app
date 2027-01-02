import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { quiet } from '../member/testing.ts';
import type { PeopleState } from './people.ts';
import { idOf, peopleWorld } from './testing.ts';

/**
 * Two people on one phone (AC3's brief, D4; AC3-B, check 2): for each request about other people, somebody else signs in before it goes
 * out, while it is on its way, and while its answer is being read. Nothing of the first one's is held, shown or sent afterwards. And the page
 * of a matched person, which is held while it is open and no longer.
 */
type World = Awaited<ReturnType<typeof peopleWorld>>;
const PAGE = '/api/v1/discovery/page', LIKE = '/api/v1/discovery/interaction', MATCHES = '/api/v1/matches';
const EMPTY: PeopleState = { recommended: { said: null, knows: null, people: [], more: false, after: null }, explore: { said: null, knows: null, people: [], more: false, after: null }, presses: new Map(), open: null, matched: null, closed: false };
/** Somebody else signs in on the same phone. Their account has no profile, and sees nobody. */
const other = async ({ client: { account } }: World) => { await account.signOut(); await account.signIn('another@example.invalid', 'a long password'); };
const people = ({ server }: World) => server.asked.filter(({ path }) => path === PAGE || path === LIKE || path.startsWith(MATCHES)).length;
/** Holds the next request to a path back on the server, which has done it by then, until the test lets its answer go. */
const held = ({ server }: World, path: string) => { let go = () => undefined as void; server.upset(path, answer => new Promise(resolve => { go = () => resolve(answer); })); return () => go(); };

/** Each request, begun by the first person: what begins it, and the path that it goes to. */
const REQUESTS: readonly { name: string; path: string; ready?: (world: World) => Promise<void>; begin: (world: World) => Promise<unknown> }[] = [
  { name: 'a page of a list', path: PAGE, begin: ({ store }) => store.ask('recommended') },
  { name: 'the next people of a list', path: PAGE, ready: async world => { world.people.size = 30; world.store.show('recommended'); await quiet(); }, begin: ({ store }) => store.more('recommended') },
  { name: 'a like', path: LIKE, ready: async ({ store }) => { store.show('recommended'); await quiet(); }, begin: ({ store }) => store.like('recommended', idOf(2)) },
  { name: 'a pass', path: LIKE, ready: async ({ store }) => { store.show('explore'); await quiet(); }, begin: ({ store }) => store.pass('explore', idOf(22)) },
  { name: 'a matched person', path: '/person', ready: async ({ people: server }) => { server.match(3); }, begin: ({ store }) => store.openMatched(idOf(3).replace('1003', '2003')) },
];

for (const { name, path, ready, begin } of REQUESTS) {
  test(`${name}: somebody else signs in before it goes out, and nothing is sent for the first one`, async () => {
    const world = await peopleWorld(), { store, client: { member } } = world; await ready?.(world);
    // A reading of the member's own is on its way, and everything else waits behind it or for its token.
    const go = held(world, '/api/v1/profile/completion'), reading = member.refresh(); await quiet();
    const began = begin(world), before = people(world);
    await other(world); go(); await reading; await began; await quiet();
    assert.deepEqual([people(world) - before, store.getSnapshot()], [0, EMPTY]);
  });
  test(`${name}: somebody else signs in while it is on its way, and its answer reaches nobody`, async () => {
    const world = await peopleWorld(), { store } = world; await ready?.(world);
    const go = held(world, path), before = people(world), began = begin(world); await quiet();
    assert.equal(people(world) - before, 1);
    await other(world); const theirs = store.getSnapshot(); go(); await began; await quiet();
    assert.deepEqual([store.getSnapshot(), theirs, people(world) - before], [EMPTY, EMPTY, 1]);
  });
  test(`${name}: somebody else signs in while its answer is being read, and nothing of the first one is held or sent afterwards`, async () => {
    const world = await peopleWorld(), { store, client: { account } } = world; await ready?.(world);
    const before = people(world);
    let left = false, answered = false;
    world.server.upset(path, answer => { answered = true; return answer; });
    // The first thing that the store shows once the answer is there has a listener sign the person out: as a page can.
    const stop = store.subscribe(() => { if (answered && !left) { left = true; void account.signOut(); } });
    await begin(world); await quiet(); stop();
    assert.deepEqual([left, store.getSnapshot(), people(world) - before], [true, EMPTY, 1]);
    await account.signIn('another@example.invalid', 'a long password'); await quiet();
    assert.deepEqual([store.getSnapshot(), people(world) - before], [EMPTY, 1]);
  });
}

test('the sessions tell the store whose it is: a sign-out empties everything at once, before anything is sent, and the next person begins with nothing, also no press without an answer', async () => {
  const world = await peopleWorld(), { store, server, people: glow, client: { account } } = world; glow.likesBack.add(idOf(1));
  store.show('recommended'); store.show('explore'); await quiet();
  server.upset(LIKE, 'never'); await store.like('recommended', idOf(4)); await store.like('recommended', idOf(1)); store.open('explore', idOf(25));
  const full = store.getSnapshot();
  assert.ok(full.recommended.people.length > 0 && full.explore.people.length > 0 && full.presses.size === 1 && full.matched && full.open && full.recommended.after);
  let seen: PeopleState | null = null;
  const asked = server.asked.length, stop = store.subscribe(() => { seen ??= store.getSnapshot(); });
  const leaving = account.signOut();
  assert.deepEqual([store.getSnapshot(), seen, server.asked.length], [EMPTY, EMPTY, asked]);
  await leaving; stop(); await account.signIn('another@example.invalid', 'a long password'); await quiet();
  // The lists' pages are still said to be open by nobody: the next person's pages say so themselves.
  const sent = server.asked.filter(({ path }) => path === LIKE).length;
  assert.deepEqual([await store.like('recommended', idOf(4)), server.asked.filter(({ path }) => path === LIKE).length, store.getSnapshot().presses.size], [{ kind: 'refused' }, sent, 0]);
});

test('a matched person\'s page is read anew each time that it opens, and is held while it is open and no longer', async () => {
  const world = await peopleWorld(), { store, server, people } = world, match = people.match(3), page = () => store.getSnapshot().open as Extract<PeopleState['open'], { from: 'match' }> | null;
  const opening = store.openMatched(match.match_id);
  assert.deepEqual(page(), { from: 'match', match_id: match.match_id, status: 'reading', person: null });
  await opening;
  assert.deepEqual([page()!.status, page()!.person!.display_name, server.count(`/${match.match_id}/person`)], ['shown', 'Person 3', 1]);
  store.close(); assert.equal(store.getSnapshot().open, null);
  await store.openMatched(match.match_id); assert.equal(server.count(`/${match.match_id}/person`), 2);
  // An answer that comes once the page is left, or for a page that another one has taken the place of, is held by nobody.
  let go = () => undefined as void; server.upset(`/${match.match_id}/person`, answer => new Promise(resolve => { go = () => resolve(answer); }));
  const late = store.openMatched(match.match_id); await quiet(); store.close(); go(); await late;
  assert.equal(store.getSnapshot().open, null);
  const second = people.match(4); server.upset(`/${match.match_id}/person`, answer => new Promise(resolve => { go = () => resolve(answer); }));
  const earlier = store.openMatched(match.match_id); await quiet(); await store.openMatched(second.match_id); go(); await earlier;
  assert.deepEqual([page()!.match_id, page()!.status, page()!.person!.display_name], [second.match_id, 'shown', 'Person 4']);
});

test('a matched person who is not given: one value whatever the cause, and not a word of why; an answer that is to be tried again is no such refusal', async () => {
  const world = await peopleWorld(), { store, server, people } = world, page = () => store.getSnapshot().open as Extract<PeopleState['open'], { from: 'match' }>;
  const open = people.match(1), readOnly = people.match(2, { state: 'read_only' }), ended = people.match(3); ended.ended = true;
  for (const id of [readOnly.match_id, ended.match_id, idOf(77), people.match(4, { address: 'another@example.invalid' }).match_id]) { await store.openMatched(id); assert.deepEqual([page().status, page().person], ['not_given', null], id); }
  for (const reply of [ANSWERS.error(403, 'forbidden'), ANSWERS.error(404, 'not_found')]) { server.upset(`/${open.match_id}/person`, reply); await store.openMatched(open.match_id); assert.equal(page().status, 'not_given'); }
  // Something had changed at that very moment: the app asks once more by itself, and only once.
  people.conflicts = 1; let asked = server.count('/person');
  await store.openMatched(open.match_id); assert.deepEqual([page().status, server.count('/person') - asked], ['shown', 2]);
  people.conflicts = 2; asked = server.count('/person');
  await store.openMatched(open.match_id); assert.deepEqual([page().status, page().person, server.count('/person') - asked], ['unread', null, 2]);
  // The person asks again, and it is there. Asking where nothing failed sends nothing.
  await store.askMatched(); assert.deepEqual([page().status, server.count('/person') - asked], ['shown', 3]);
  await store.askMatched(); assert.equal(server.count('/person') - asked, 3);
  for (const upset of ['never', { status: 200, body: { nothing: 1 } }, ANSWERS.error(503, 'provider_unavailable', true)] as const) { server.upset(`/${open.match_id}/person`, upset); await store.openMatched(open.match_id); assert.deepEqual([page().status, page().person], ['unread', null]); }
});
