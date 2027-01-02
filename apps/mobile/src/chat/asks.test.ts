import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { quiet } from '../member/testing.ts';
import { peopleWorld, whoAsks, type Match } from '../people/testing.ts';
import { MATCHES_ELSEWHERE_MS } from './server.ts';
import { CONVERSATION_LIST_POLL_MS, CONVERSATION_POLL_MS } from './store.ts';

/**
 * Who asks, the app by itself or the person by a press (AC3's brief, D4): for each thing that is done with the matches and a conversation, the
 * requests that it brings, in their order. A message or an unmatch that went out as the app's would do nothing after two refreshes without an
 * answer, and a reading at an interval that went out as the person's would lift that stop. The lists' own table is `src/people/asks.test.ts`.
 */
type World = Awaited<ReturnType<typeof peopleWorld>> & { match: Match };
const MATCHES = '/api/v1/chat/matches', HISTORY = '/api/v1/chat/history', MESSAGES = '/api/v1/chat/messages', CURSOR = '/api/v1/chat/read-cursor';
const chat = ({ client }: World) => client.chat;
const open = async (world: World) => { chat(world).select(world.match.match_id); chat(world).openConversation(); await quiet(); };
const listen = (world: World) => { chat(world).subscribe(() => undefined); };
/** A conversation that is open, with the matches read, and their list closed again. */
const talking = async (world: World) => { chat(world).showList(); await quiet(); chat(world).hideList(); await open(world); };
const send = (world: World) => { chat(world).setDraft('Made-up words.'); return chat(world).send(); };
const viewAll = (world: World) => chat(world).viewed(chat(world).getSnapshot().conversation.messages.map(({ submission_id }) => submission_id));
/** Holds the next answer of a path back until the test lets it go. */
const held = ({ server }: World, path: string) => { let go = () => undefined as void; server.upset(path, answer => new Promise(resolve => { go = () => resolve(answer); })); return () => go(); };
const BACK = { ready: ({ client: { account } }: World) => account.away(), act: ({ client: { account } }: World) => account.front() };

const ROWS: readonly { done: string; ready?: (world: World) => unknown; act: (world: World) => unknown; goes: string[] }[] = [
  { done: 'something begins to listen, for the dot', act: listen, goes: ['app chat/matches'] },
  { done: 'a minute goes by while something listens', ready: listen, act: ({ clock }) => clock.move(MATCHES_ELSEWHERE_MS), goes: ['app chat/matches'] },
  { done: 'the list opens', act: world => chat(world).showList(), goes: ['app chat/matches'] },
  { done: 'half a minute goes by with the list open', ready: world => chat(world).showList(), act: ({ clock }) => clock.move(CONVERSATION_LIST_POLL_MS), goes: ['app chat/matches'] },
  { done: 'a conversation opens', act: open, goes: ['app chat/history'] },
  { done: 'three seconds go by with a conversation open', ready: open, act: ({ clock }) => clock.move(CONVERSATION_POLL_MS), goes: ['app chat/history'] },
  { done: 'the return to the front, with the list open', ready: async world => { chat(world).showList(); await quiet(); BACK.ready(world); }, act: BACK.act, goes: ['app chat/matches'] },
  { done: 'the return to the front, with a conversation open', ready: async world => { await open(world); BACK.ready(world); }, act: BACK.act, goes: ['app chat/history'] },
  { done: 'the return to the front, with something that listens', ready: async world => { listen(world); await quiet(); BACK.ready(world); }, act: BACK.act, goes: ['app chat/matches'] },
  { done: 'the person asks for the list', act: world => chat(world).refreshList(), goes: ['person chat/matches'] },
  { done: 'the person asks for the conversation', ready: open, act: world => chat(world).retryRead(), goes: ['person chat/history'] },
  { done: 'a reading of the conversation that waited behind another one', ready: open, act: async world => { const go = held(world, HISTORY); world.clock.move(CONVERSATION_POLL_MS); await quiet(); chat(world).retryRead(); go(); }, goes: ['app chat/history', 'app chat/history'] },
  { done: 'the person asks for older messages', ready: async world => { for (let n = 1; n <= 25; n++) world.people.theyWrite(world.match, `Message ${n}.`); await open(world); }, act: world => chat(world).loadOlder(), goes: ['person chat/history'] },
  { done: 'a message', ready: talking, act: send, goes: ['person chat/messages', 'app chat/history'] },
  { done: 'a message that had no answer, and the same button again', ready: async world => { await talking(world); world.server.upset(MESSAGES, 'lost'); await send(world); }, act: world => chat(world).retrySend(), goes: ['person chat/messages', 'app chat/history'] },
  { done: 'a message that Glow refuses, and the list after it', ready: async world => { await talking(world); world.match.version += 1; }, act: send, goes: ['person chat/messages', 'person chat/matches'] },
  { done: 'a repeat that Glow refuses, and the list after it', ready: async world => { await talking(world); world.server.upset(MESSAGES, 'lost'); await send(world); world.match.state = 'read_only'; }, act: world => chat(world).retrySend(), goes: ['person chat/messages', 'person chat/matches'] },
  { done: 'a message that Glow refuses while a list is on its way: another one is read after it', ready: async world => { await talking(world); world.match.version += 1; }, act: async world => { const go = held(world, MATCHES); chat(world).showList(); await quiet(); const sending = send(world); await quiet(); go(); await sending; }, goes: ['app chat/matches', 'person chat/messages', 'person chat/matches'] },
  { done: 'an unmatch', ready: talking, act: world => chat(world).unmatch(), goes: ['person matches/unmatch'] },
  { done: 'an unmatch that Glow refuses, and the list after it', ready: async world => { await talking(world); world.match.version += 1; }, act: world => chat(world).unmatch(), goes: ['person matches/unmatch', 'person chat/matches'] },
  { done: 'the read position', ready: talking, act: viewAll, goes: ['app chat/read-cursor'] },
  { done: 'the read position had no answer, and goes again after the next reading', ready: async world => { await talking(world); world.server.upset(CURSOR, 'never'); viewAll(world); }, act: ({ clock }) => clock.move(CONVERSATION_POLL_MS), goes: ['app chat/history', 'app chat/read-cursor'] },
];

test('who asks for the matches and the conversations: each thing that is done, and each request that it brings, in its order', async () => {
  for (const { done, ready, act, goes } of ROWS) {
    const base = await peopleWorld(), world: World = { ...base, match: base.people.match(1) }, since = whoAsks(world);
    world.people.theyWrite(world.match, 'History.');
    await ready?.(world); await quiet(); since();
    await act(world); await quiet();
    // The member's own store reads completion at a return.
    assert.deepEqual(since().filter(each => !each.endsWith(' completion')), goes, done);
  }
});

test('an answer that is none of Glow\'s own leaves the same unmatch to send, and a second press of it while one is on its way sends nothing', async () => {
  const base = await peopleWorld(), world: World = { ...base, match: base.people.match(1) }; await talking(world);
  const go = held(world, '/api/v1/matches/unmatch'), count = () => world.server.count('/api/v1/matches/unmatch');
  const first = chat(world).unmatch(); await quiet(); const second = chat(world).unmatch(); await quiet();
  assert.deepEqual([count(), chat(world).getSnapshot().unmatch.status], [1, 'pending']);
  go(); await Promise.all([first, second]); assert.deepEqual([count(), chat(world).getSnapshot().unmatch.status], [1, 'done']);
  // So it is where the press before it is a repeat of one that had no answer.
  const other = await peopleWorld(), again: World = { ...other, match: other.people.match(1) }; await talking(again);
  again.server.upset('/api/v1/matches/unmatch', ANSWERS.error(503, 'provider_unavailable', true)); await chat(again).unmatch(); assert.equal(chat(again).getSnapshot().unmatch.status, 'unknown');
  const release = held(again, '/api/v1/matches/unmatch'), repeat = chat(again).unmatch(); await quiet(); void chat(again).unmatch(); await quiet();
  assert.equal(again.server.count('/api/v1/matches/unmatch'), 2); release(); await repeat;
});
