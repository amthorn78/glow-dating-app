import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { quiet } from '../member/testing.ts';
import { LIST_LIFE_MS, RUN_OUT_EARLY_MS } from './people.ts';
import { idOf, peopleWorld, whoAsks } from './testing.ts';

/**
 * Who asks, the app by itself or the person by a press (AC3's brief, D4): for each thing that is done with other people, the requests that it
 * brings, in their order. One of the app's own lifts no stop of the sessions', and one of a person's does: so a like that went out as the app's
 * would do nothing after two refreshes without an answer. The conversations' own table is `src/chat/asks.test.ts`.
 */
type World = Awaited<ReturnType<typeof peopleWorld>>;
const PAGE = '/api/v1/discovery/page', LIKE = '/api/v1/discovery/interaction';
const REFUSED = ANSWERS.error(403, 'forbidden');
const top = (by: 'app' | 'person', list: 'recommendations' | 'discovery' = 'recommendations') => `${by} discovery/page ${list} top`, on = (by: 'app' | 'person') => `${by} discovery/page recommendations on`;
/** `ready` comes before the table looks, and `also` names what else of a row is asked for that is none of the store's. */
const ROWS: readonly { done: string; ready?: (world: World) => unknown; act: (world: World) => unknown; goes: string[]; completion?: boolean }[] = [
  { done: 'a list opens', act: ({ store }) => store.show('recommended'), goes: [top('app')] },
  { done: 'Explore opens, and no Recommended is held', act: ({ store }) => store.show('explore'), goes: [top('app'), top('app', 'discovery')] },
  { done: 'an open list runs out', ready: ({ store }) => store.show('recommended'), act: ({ clock }) => clock.move(LIST_LIFE_MS - RUN_OUT_EARLY_MS), goes: [top('app')] },
  { done: 'a save of the member\'s own', ready: ({ store }) => store.show('recommended'), act: ({ client: { member } }) => member.save({ do: 'profile', summary: 'Other words.' }), goes: [top('app')] },
  { done: 'the return to the front, with a list that has run out', ready: async ({ store, clock, client: { account } }) => { store.show('recommended'); await quiet(); account.away(); clock.move(LIST_LIFE_MS); }, act: ({ store }) => { store.here(); return store.front(); }, goes: [top('app')] },
  { done: 'others see the profile again, after a resume on another phone', ready: async ({ store, glow }) => { store.show('recommended'); await quiet(); glow.of().profile!.visibility = 'paused'; await store.ask('recommended'); glow.of().profile!.visibility = 'visible'; }, act: ({ client: { member } }) => member.refresh(), goes: [top('app')] },
  { done: 'the person asks for a list', act: ({ store }) => store.ask('recommended'), goes: [top('person')] },
  { done: 'the person asks for Explore, and no Recommended is held', act: ({ store }) => store.ask('explore'), goes: [top('person'), top('person', 'discovery')] },
  { done: 'the person asks while the app\'s own reading waits for its turn: one reading, and theirs', act: ({ store }) => { store.show('recommended'); return store.ask('recommended'); }, goes: [top('person')] },
  { done: 'Glow refuses a list that the app asked for, and completion is read', act: ({ store, server }) => { server.upset(PAGE, REFUSED); store.show('recommended'); }, goes: [top('app'), 'app completion'], completion: true },
  { done: 'Glow refuses a list that the person asked for, and completion is read', act: ({ store, server }) => { server.upset(PAGE, REFUSED); return store.ask('recommended'); }, goes: [top('person'), 'person completion'], completion: true },
  { done: '"Show more people"', ready: ({ store, people }) => { people.size = 30; store.show('recommended'); }, act: ({ store }) => store.more('recommended'), goes: [on('person')] },
  { done: '"Show more people" of a list that is old', ready: async world => { world.people.size = 30; world.store.show('recommended'); await quiet(); world.store.hide('recommended'); world.store.saved(world.whose(), 'profile'); }, act: ({ store }) => store.more('recommended'), goes: [top('person')] },
  { done: '"Show more people" of a list that has changed on the server', ready: async ({ store, people, glow }) => { people.size = 30; store.show('recommended'); await quiet(); glow.of().preferences.version += 1; }, act: ({ store }) => store.more('recommended'), goes: [on('person'), top('person')] },
  ...(['like', 'pass'] as const).flatMap((press): (typeof ROWS)[number][] => [
    { done: `a ${press}`, ready: ({ store }) => store.show('recommended'), act: ({ store }) => store[press]('recommended', idOf(2)), goes: ['person discovery/interaction', top('app')] },
    { done: `a ${press} from a list that is old`, ready: async world => { world.store.show('recommended'); await quiet(); world.store.hide('recommended'); world.store.saved(world.whose(), 'profile'); }, act: ({ store }) => store[press]('recommended', idOf(2)), goes: [top('person'), 'person discovery/interaction', top('app')] },
    { done: `a ${press} that is \`stale_version\`, with both lists open`, ready: async ({ store, glow }) => { store.show('recommended'); store.show('explore'); await quiet(); glow.of().preferences.version += 1; }, act: ({ store }) => store[press]('recommended', idOf(2)), goes: ['person discovery/interaction', top('app'), top('app', 'discovery')] },
    { done: `a ${press} that is \`forbidden\``, ready: ({ store }) => store.show('recommended'), act: ({ store, server }) => { server.upset(LIKE, REFUSED); return store[press]('recommended', idOf(2)); }, goes: ['person discovery/interaction', 'person completion'], completion: true },
  ]),
  { done: 'a matched person\'s page opens', act: ({ store, people }) => store.openMatched(people.match(3).match_id), goes: ['app matches/person'] },
  { done: 'a matched person\'s page opens as something changes, and is asked for once more', act: ({ store, people }) => { people.conflicts = 1; return store.openMatched(people.match(3).match_id); }, goes: ['app matches/person', 'app matches/person'] },
  { done: 'the person asks for a matched person\'s page again', ready: ({ store, people, server }) => { const { match_id } = people.match(3); server.upset(`/${match_id}/person`, 'never'); return store.openMatched(match_id); }, act: ({ store }) => store.askMatched(), goes: ['person matches/person'] },
];

test('who asks for what is about other people: each thing that is done, and each request that it brings, in its order', async () => {
  for (const { done, ready, act, goes, completion } of ROWS) {
    const world = await peopleWorld(), since = whoAsks(world);
    await ready?.(world); await quiet(); since();
    await act(world); await quiet();
    // The member's own store reads completion too, after a save and at a refresh: it stands in the rows alone where this store has it read.
    assert.deepEqual(since().filter(each => completion || !each.endsWith(' completion')), goes, done);
  }
});
