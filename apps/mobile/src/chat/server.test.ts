import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { MessageIntent, UnmatchIntent } from '../contracts/generated/gapp-api-v1.ts';
import { quiet } from '../member/testing.ts';
import { peopleWorld, type Match } from '../people/testing.ts';
import { MATCHES_ELSEWHERE_MS } from './server.ts';
import { CONVERSATION_LIST_POLL_MS, CONVERSATION_POLL_MS, type ChatState } from './store.ts';

/**
 * The matches and the conversations on Glow's own routes (AC3's brief, D4, D10 and D11; AC3-B, parts 5 and 7): one list, the dot, a
 * conversation, each command in each row of D4, two people on one phone, and what the app asks by itself. The server is the stand-in of
 * `src/people/testing.ts`; the run against the real one is `journey/member.test.ts`.
 */
type World = Awaited<ReturnType<typeof peopleWorld>>;
const MATCHES = '/api/v1/chat/matches', HISTORY = '/api/v1/chat/history', MESSAGES = '/api/v1/chat/messages', CURSOR = '/api/v1/chat/read-cursor', UNMATCH = '/api/v1/matches/unmatch';
const chat = ({ client }: World) => client.chat, state = (world: World) => chat(world).getSnapshot();
const texts = (world: World) => state(world).conversation.messages.map(({ text }) => text);
const listed = (world: World) => state(world).matches.map(({ display_name, state: each, unread_count, latest }) => `${display_name.replace('Person ', '')} ${each} ${unread_count} ${latest ? 'written' : 'new'}`);
const bodies = ({ server }: World, path: string) => server.asked.filter(each => each.path === path).map(({ init }) => init.body as string);
async function open(world: World, match: Match) { chat(world).select(match.match_id); chat(world).openConversation(); await quiet(); }
const viewAll = (world: World) => chat(world).viewed(state(world).conversation.messages.map(({ submission_id }) => submission_id));
const IDLE = { status: 'idle', error: null, canRetry: false }, NOT_SENT = { status: 'error', error: 'unavailable', canRetry: false };
/** Holds the next request to a path back on the server, which has done it by then, until the test lets its answer go. */
const held = ({ server }: World, path: string) => { let go = () => undefined as void; server.upset(path, answer => new Promise(resolve => { go = () => resolve(answer); })); return () => go(); };
const EMPTY: ChatState = { list: { status: 'idle', conversations: [], error: null }, matches: [], dot: false, selectedMatchId: null, conversation: { status: 'idle', messages: [], hasOlder: false, older: 'idle', error: null, readOnly: false }, draft: '', kept: null, unsure: [], send: IDLE as ChatState['send'], unmatch: { status: 'idle', error: null } };

test('one list of matches, in the server\'s order, each with its name and its conversation; a read-only one is there, and an ended one is not', async () => {
  const world = await peopleWorld(), { people } = world;
  const old = people.match(1, { at: '2026-12-30T10:00:00Z' }), silent = people.match(2, { at: '2027-01-01T12:00:00Z' }), closed = people.match(3, { state: 'read_only' }), ended = people.match(4); ended.ended = true;
  people.theyWrite(old, 'The newest message.', '2027-01-02T09:00:00Z'); people.theyWrite(closed, 'Before it closed.', '2026-12-31T09:00:00Z');
  people.match(5, { address: 'another@example.invalid' });
  chat(world).showList(); await quiet();
  assert.deepEqual(listed(world), ['1 open 1 written', '2 open 0 new', '3 read_only 1 written']);
  assert.deepEqual([state(world).list.status, state(world).list.conversations.map(({ match_id, state: each }) => [match_id, each]), silent.version], ['ready', [[old.match_id, 'open'], [silent.match_id, 'open'], [closed.match_id, 'read_only']], 1]);
  // No text of a message stands in it, and no ID of the other person.
  assert.ok(!JSON.stringify(state(world)).includes('The newest message.') && !JSON.stringify(state(world)).includes(old.profile_id));
});

test('the dot: for an unread message, and for an open match in which nobody has written and which the list has not shown in this run; it keeps nothing, so a new start gives it again', async () => {
  const world = await peopleWorld(), { people } = world, fresh = people.match(1);
  const stop = chat(world).subscribe(() => undefined); await quiet();
  assert.deepEqual([state(world).dot, listed(world)], [true, ['1 open 0 new']]);
  // The list has shown it: no dot, also once the list is closed again.
  chat(world).showList(); await quiet(); assert.equal(state(world).dot, false);
  chat(world).hideList(); await quiet(); assert.equal(state(world).dot, false);
  // A match that is made while the list is open is shown by it: it gives no dot once the list is closed.
  chat(world).showList(); people.match(7); world.clock.move(CONVERSATION_LIST_POLL_MS); await quiet(); assert.deepEqual([state(world).matches.length, state(world).dot], [2, false]);
  chat(world).hideList(); await quiet(); assert.equal(state(world).dot, false);
  // A message comes: the dot stands until it is read, whether the list is open or not.
  people.theyWrite(fresh, 'Hello.'); world.clock.move(MATCHES_ELSEWHERE_MS); await quiet(); assert.equal(state(world).dot, true);
  chat(world).showList(); await quiet(); assert.equal(state(world).dot, true);
  await open(world, fresh); viewAll(world); await quiet(); assert.deepEqual([state(world).dot, listed(world)], [false, ['1 open 0 written', '7 open 0 new']]);
  // A read-only conversation with nothing unread, and one in which somebody has written, give none; a read-only one with something unread does.
  const closed = people.match(2, { state: 'read_only' }); chat(world).hideList(); world.clock.move(MATCHES_ELSEWHERE_MS); await quiet(); assert.equal(state(world).dot, false);
  people.theyWrite(closed, 'Unread.'); world.clock.move(MATCHES_ELSEWHERE_MS); await quiet(); assert.equal(state(world).dot, true);
  stop();
  // The app is started again: the match in which nobody has written gives its dot again, until the list has been open.
  const again = await peopleWorld(); again.people.match(1); const listens = again.client.chat.subscribe(() => undefined); await quiet();
  assert.equal(again.client.chat.getSnapshot().dot, true); listens();
  // A match in which somebody has written, with nothing unread, is no new one, whether the list has shown it in this run or not.
  const written = await peopleWorld(), theirs = written.people.match(1); theirs.messages.push({ submission_id: '00000000-0000-4000-8000-000000003999', from: 'someone@example.invalid', at: '2027-01-02T08:00:00Z', text: 'Written on another phone.', delivery: 'accepted' });
  const hears = written.client.chat.subscribe(() => undefined); await quiet();
  assert.deepEqual([written.client.chat.getSnapshot().matches.map(({ unread_count, latest }) => [unread_count, latest !== null]), written.client.chat.getSnapshot().dot], [[[0, true]], false]); hears();
});

test('a conversation on Glow\'s own routes: its history, a message that carries the match\'s own version, and the read position, which the app sends by itself', async () => {
  const world = await peopleWorld(), { people, server } = world, match = people.match(1); match.version = 3;
  for (let n = 1; n <= 25; n++) people.theyWrite(match, `Message ${n}.`, `2027-01-02T10:${String(n).padStart(2, '0')}:00Z`);
  chat(world).showList(); await open(world, match);
  assert.deepEqual([state(world).conversation.status, texts(world).length, texts(world)[0], state(world).conversation.hasOlder, listed(world)], ['ready', 20, 'Message 6.', true, ['1 open 25 written']]);
  await chat(world).loadOlder(); assert.deepEqual([texts(world).length, texts(world)[0], state(world).conversation.hasOlder], [25, 'Message 1.', false]);
  viewAll(world); await quiet(); assert.deepEqual([listed(world), server.count(CURSOR)], [['1 open 0 written'], 1]);
  chat(world).setDraft('Mine.'); await chat(world).send(); await quiet();
  const [sent] = bodies(world, MESSAGES).map(text => JSON.parse(text) as MessageIntent);
  assert.deepEqual([state(world).send.status, state(world).draft, sent!.meta.expected_version, sent!.match_id, sent!.text, texts(world).at(-1), match.messages.at(-1)!.text], ['sent', '', 3, match.match_id, 'Mine.', 'Mine.', 'Mine.']);
});

test('a message whose answer is lost: the same press is the same command, byte for byte, and it stands once; one that the server refuses for an older version goes by the list, and the next press carries the version that the list then gives', async () => {
  const world = await peopleWorld(), { people, server } = world, match = people.match(1);
  chat(world).showList(); await open(world, match);
  for (const lost of ['lost', 'never'] as const) {
    const before = bodies(world, MESSAGES).length, stood = match.messages.length;
    server.upset(MESSAGES, lost); chat(world).setDraft(`Once, ${lost}.`); await chat(world).send();
    assert.deepEqual([state(world).send, state(world).draft], [{ status: 'error', error: 'offline', canRetry: true }, '']);
    await chat(world).retrySend(); await quiet();
    const sent = bodies(world, MESSAGES).slice(before);
    assert.deepEqual([state(world).send.status, sent.length, sent[0] === sent[1], match.messages.length - stood, texts(world).filter(text => text === `Once, ${lost}.`).length], ['sent', 2, true, 1, 1], lost);
  }
  // Another phone of theirs, or the other one, has moved the match's version: Glow refuses the message as it refuses one for a conversation that has ended.
  match.version = 5; const lists = server.count(MATCHES);
  chat(world).setDraft('With an older version.'); await chat(world).send();
  assert.deepEqual([state(world).send, state(world).draft, state(world).conversation.status, server.count(MATCHES) - lists, state(world).matches[0]!.version], [NOT_SENT, 'With an older version.', 'ready', 1, 5]);
  await chat(world).send(); await quiet();
  const intents = bodies(world, MESSAGES).map(text => JSON.parse(text) as MessageIntent);
  assert.deepEqual([state(world).send.status, intents.at(-1)!.meta.expected_version, intents.at(-1)!.meta.idempotency_key !== intents.at(-2)!.meta.idempotency_key, match.messages.filter(({ text }) => text === 'With an older version.').length], ['sent', 5, true, 1]);
  // Refused alike where it can only be read by now, and where it has ended: the list says which.
  match.state = 'read_only'; chat(world).setDraft('Too late.'); await chat(world).send();
  assert.deepEqual([state(world).conversation.readOnly, state(world).conversation.status, state(world).draft, state(world).kept, state(world).send, texts(world).length > 0], [true, 'ready', '', 'Too late.', NOT_SENT, true]);
  match.state = 'open'; chat(world).refreshList(); await quiet(); assert.deepEqual([state(world).conversation.readOnly, state(world).draft, state(world).kept], [false, 'Too late.', null]);
  match.ended = true; await chat(world).send();
  assert.deepEqual([state(world).conversation.status, state(world).conversation.messages, state(world).draft, state(world).kept, state(world).send, state(world).matches], ['revoked', [], '', 'Too late.', NOT_SENT, []]);
  chat(world).closeConversation(); assert.equal(JSON.stringify(state(world)).includes('Too late.'), false);
});

// -- An unmatch --------------------------------------------------------------------------------

const unmatchable = async () => { const world = await peopleWorld(), match = world.people.match(1); match.version = 4; world.people.theyWrite(match, 'History.'); chat(world).showList(); await open(world, match); return { world, match }; };
const unmatches = (world: World) => bodies(world, UNMATCH).map(text => JSON.parse(text) as UnmatchIntent);

test('an unmatch that Glow takes carries the match\'s version, and ends the conversation here once the server has said so: its history and its row go', async () => {
  const { world, match } = await unmatchable();
  const go = held(world, UNMATCH), ending = chat(world).unmatch(); await quiet();
  // Nothing has ended before the answer.
  assert.deepEqual([state(world).unmatch, state(world).conversation.status, texts(world), match.ended], [{ status: 'pending', error: null }, 'ready', ['History.'], true]);
  go(); await ending;
  const [intent] = unmatches(world);
  assert.deepEqual([intent!.operation, intent!.match_id, intent!.meta.expected_version, state(world).unmatch, state(world).conversation.status, state(world).conversation.messages, state(world).matches, state(world).list.conversations], ['unmatch', match.match_id, 4, { status: 'done', error: null }, 'revoked', [], [], []]);
  assert.equal(JSON.stringify(state(world)).includes('History.'), false);
  // A second press finds nothing to end.
  await chat(world).unmatch(); assert.equal(unmatches(world).length, 1);
});

for (const lost of ['lost', 'never'] as const) test(`an unmatch whose answer is ${lost === 'lost' ? 'lost' : 'never sent'}: Glow cannot tell yet, nothing ends here, and the same button sends the same command`, async () => {
  const { world, match } = await unmatchable();
  world.server.upset(UNMATCH, lost); await chat(world).unmatch();
  assert.deepEqual([state(world).unmatch, state(world).conversation.status, texts(world), match.ended], [{ status: 'unknown', error: 'offline' }, 'ready', ['History.'], lost === 'lost']);
  // Another conversation opens meanwhile, and this one is opened again: the press is still the same command.
  if (lost === 'never') { const other = world.people.match(2); chat(world).refreshList(); await quiet(); await open(world, other); assert.deepEqual(state(world).unmatch, { status: 'idle', error: null }); await open(world, match); assert.deepEqual(state(world).unmatch, { status: 'unknown', error: null }); }
  await chat(world).unmatch();
  const sent = bodies(world, UNMATCH);
  assert.deepEqual([sent.length, sent[0] === sent[1], state(world).unmatch, state(world).conversation.status, match.ended, match.version], [2, true, { status: 'done', error: null }, 'revoked', true, 5]);
});

test('an unmatch whose answer was lost, and the list is read before the button is pressed again: the list leaves the match out, the conversation ends here, and nothing is sent once more', async () => {
  const { world } = await unmatchable();
  world.server.upset(UNMATCH, 'lost'); await chat(world).unmatch();
  chat(world).refreshList(); await quiet();
  assert.deepEqual([state(world).unmatch, state(world).conversation.status, state(world).matches, bodies(world, UNMATCH).length], [{ status: 'done', error: null }, 'revoked', [], 1]);
  await chat(world).unmatch(); assert.equal(bodies(world, UNMATCH).length, 1);
});

test('an unmatch that Glow refuses ends nothing: a version that has moved is read again, and the next press is a new command with it; a service that is not there leaves the same command to send', async () => {
  const { world, match } = await unmatchable();
  match.version = 6; const lists = world.server.count(MATCHES);
  await chat(world).unmatch();
  assert.deepEqual([state(world).unmatch, state(world).conversation.status, match.ended, world.server.count(MATCHES) - lists, state(world).matches[0]!.version], [{ status: 'error', error: 'stale' }, 'ready', false, 1, 6]);
  world.server.upset(UNMATCH, ANSWERS.error(503, 'provider_unavailable', true), { status: 200, body: { nothing: 1 } });
  await chat(world).unmatch(); assert.deepEqual(state(world).unmatch, { status: 'unknown', error: 'temporary' });
  await chat(world).unmatch(); assert.deepEqual(state(world).unmatch, { status: 'unknown', error: 'invalid_response' });
  await chat(world).unmatch();
  const intents = unmatches(world);
  assert.deepEqual([intents.map(({ meta }) => meta.expected_version), new Set(intents.map(({ meta }) => meta.idempotency_key)).size, state(world).unmatch, match.ended], [[4, 6, 6, 6], 2, { status: 'done', error: null }, true]);
});

test('an unmatch that was lost, and then changed by somebody else before the repeat: the other one has ended the match meanwhile, the same command is refused, and the list ends the conversation here', async () => {
  const { world, match } = await unmatchable();
  world.server.upset(UNMATCH, 'never'); await chat(world).unmatch();
  // The other member has ended it: its version has moved, and no list names it any more.
  match.ended = true; match.version += 1;
  await chat(world).unmatch();
  const sent = bodies(world, UNMATCH);
  assert.deepEqual([sent.length, sent[0] === sent[1], state(world).conversation.status, state(world).conversation.messages, state(world).matches], [2, true, 'revoked', [], []]);
  // An answer that is about another match, or that says that the match still stands, is no answer to an unmatch.
  const { world: odd, match: stands } = await unmatchable();
  odd.server.upset(UNMATCH, { status: 200, body: { contract_version: 'gapp-api-v1', request_id: '00000000-0000-4000-8000-000000000099', data: { kind: 'match', match_id: stands.match_id, version: 5, other_profile_id: stands.profile_id, state: 'active' } } });
  await chat(odd).unmatch(); assert.deepEqual([state(odd).unmatch, state(odd).conversation.status], [{ status: 'unknown', error: 'invalid_response' }, 'ready']);
});

// -- Two people on one phone ---------------------------------------------------------------------

/** Another member, whose profile shows. */
const other = async ({ client: { account }, glow }: World) => { glow.settled('another@example.invalid'); await account.signOut(); await account.signIn('another@example.invalid', 'a long password'); };
/** The requests of the conversations that went out in the first person's name: by their session's own tokens, which the stand-in gave. */
const chats = ({ server }: World) => { const [first] = server.sessions.filter(({ address }) => address === 'someone@example.invalid'); return server.asked.filter(({ path, headers }) => [MATCHES, HISTORY, MESSAGES, CURSOR, UNMATCH].includes(path) && first!.access.has((headers.Authorization ?? '').replace('Bearer ', ''))).length; };
/** And those in anybody's name. */
const everyChat = ({ server }: World) => server.asked.filter(({ path }) => [MATCHES, HISTORY, MESSAGES, CURSOR, UNMATCH].includes(path)).length;
/** Each request of the conversations, begun by the first person, whose conversation with one message from the other one is open. */
const REQUESTS: readonly { name: string; path: string; begin: (world: World) => unknown }[] = [
  { name: 'the matches', path: MATCHES, begin: world => { chat(world).refreshList(); } },
  { name: 'a page of a conversation', path: HISTORY, begin: world => { chat(world).retryRead(); } },
  { name: 'a message', path: MESSAGES, begin: world => { chat(world).setDraft('Theirs alone.'); return chat(world).send(); } },
  { name: 'the read position', path: CURSOR, begin: world => { viewAll(world); } },
  { name: 'an unmatch', path: UNMATCH, begin: world => chat(world).unmatch() },
];
const talking = async () => { const world = await peopleWorld(), match = world.people.match(1); world.people.theyWrite(match, 'For the first one alone.'); chat(world).showList(); await open(world, match); return { world, match }; };

for (const { name, path, begin } of REQUESTS) {
  test(`${name}: somebody else signs in before it goes out, and nothing is sent for the first one`, async () => {
    const { world } = await talking();
    // The first person's token has run out, and its renewal is on its way: the request waits for it. Nothing of theirs is asked for by itself meanwhile.
    world.client.account.away(); world.clock.move(300_000); const go = held(world, 'tokens/refresh'), before = everyChat(world);
    void begin(world); await quiet();
    assert.equal(everyChat(world), before);
    const leaving = other(world); await quiet(); go(); await leaving; await quiet();
    assert.deepEqual([everyChat(world) - before, state(world).matches, state(world).selectedMatchId, state(world).conversation.messages, state(world).draft, state(world).kept, state(world).send, state(world).unmatch], [0, [], null, [], '', null, IDLE, { status: 'idle', error: null }]);
  });
  test(`${name}: somebody else signs in while it is on its way, and its answer reaches nobody`, async () => {
    const { world } = await talking();
    const go = held(world, path), before = chats(world); const began = begin(world); await quiet();
    assert.equal(chats(world) - before, 1);
    await other(world); const theirs = state(world); go(); await began; await quiet();
    assert.deepEqual([state(world), JSON.stringify(theirs).includes('alone'), chats(world) - before], [{ ...EMPTY, list: state(world).list }, false, 1]);
    // The list's page is still open, so the second person's own list is read: it is theirs, and empty.
    assert.equal(state(world).list.conversations.length, 0);
  });
  test(`${name}: somebody else signs in while its answer is being read, and nothing of the first one is held or sent afterwards`, async () => {
    const { world } = await talking(), { client: { account } } = world;
    let left = false, answered = false;
    world.server.upset(path, answer => { answered = true; return answer; });
    const before = chats(world), stop = chat(world).subscribe(() => { if (answered && !left) { left = true; void account.signOut(); } });
    await begin(world); await quiet(); stop();
    assert.deepEqual([left, state(world), chats(world) - before], [true, EMPTY, 1]);
    world.glow.settled('another@example.invalid'); await account.signIn('another@example.invalid', 'a long password'); await quiet();
    assert.deepEqual([JSON.stringify(state(world)).includes('alone'), chats(world) - before, state(world).matches, state(world).selectedMatchId], [false, 1, [], null]);
  });
}

for (const [name, begin, shown] of [
  ['a message', (world: World) => { chat(world).setDraft('Theirs alone.'); return chat(world).send(); }, (now: ChatState) => now.send.status === 'pending' || now.draft === ''],
  ['an unmatch', (world: World) => chat(world).unmatch(), (now: ChatState) => now.unmatch.status === 'pending'],
] as const) test(`${name}: what the store shows as the press begins has a listener sign the person out, and nothing goes out for them`, async () => {
  const { world } = await talking(), { client: { account } } = world;
  const before = everyChat(world); let left = false;
  chat(world).setDraft('x'); chat(world).setDraft('');
  const stop = chat(world).subscribe(() => { if (!left && shown(state(world))) { left = true; void account.signOut(); } });
  await begin(world); await quiet(); stop();
  assert.deepEqual([left, everyChat(world) - before, state(world)], [true, 0, EMPTY]);
});

test('a sign-out empties everything at once, before anything is sent: the matches, the open conversation, what is typed in each one, a message without an answer, and what the list has shown', async () => {
  const world = await peopleWorld(), { people, server, client: { account } } = world, one = people.match(1), two = people.match(2);
  people.theyWrite(one, 'Private.'); chat(world).showList(); await open(world, two); chat(world).setDraft('Typed to two.');
  await open(world, one); server.upset(MESSAGES, 'never'); chat(world).setDraft('Unanswered.'); await chat(world).send(); chat(world).setDraft('Typed to one.');
  server.upset(UNMATCH, 'never'); await chat(world).unmatch();
  let seen: ChatState | null = null;
  const asked = server.asked.length, stop = chat(world).subscribe(() => { seen ??= state(world); });
  const leaving = account.signOut();
  assert.deepEqual([state(world), server.asked.length], [EMPTY, asked]);
  for (const words of ['Private.', 'Typed to', 'Unanswered.', one.match_id]) assert.equal(JSON.stringify([seen, state(world)]).includes(words), false, words);
  await leaving; stop();
  // The same person signs in again: nothing of the run before stands, no typed word, no message to send again, no unmatch to repeat, and the new match has its dot again.
  await account.signIn('someone@example.invalid', 'a long password'); await quiet();
  const listens = chat(world).subscribe(() => undefined); await quiet();
  const sent = [bodies(world, MESSAGES).length, bodies(world, UNMATCH).length];
  chat(world).showList(); await open(world, one); await chat(world).retrySend();
  assert.deepEqual([state(world).draft, state(world).send, state(world).unmatch, [bodies(world, MESSAGES).length, bodies(world, UNMATCH).length]], ['', IDLE, { status: 'idle', error: null }, sent]);
  await open(world, two); assert.equal(state(world).draft, '');
  listens();
});

test('a match between two who use one phone, which the first one\'s list has shown, has its dot for the other one', async () => {
  const world = await peopleWorld(), { people } = world, match = people.match(1); people.of('another@example.invalid').matches.push(match);
  const stop = chat(world).subscribe(() => undefined); chat(world).showList(); await quiet(); assert.deepEqual([state(world).matches.length, state(world).dot], [1, false]);
  chat(world).hideList(); await other(world); await quiet();
  assert.deepEqual([state(world).matches.map(({ match_id }) => match_id), state(world).dot], [[match.match_id], true]);
  stop();
});

/** Whether something that can be reached from here, by any property, entry or element, is this very object. */
function reaches(from: unknown, what: object, seen = new Set<unknown>()): boolean {
  if (from === what) return true;
  if ((typeof from !== 'object' && typeof from !== 'function') || from === null || seen.has(from)) return false;
  seen.add(from);
  const inside = [...(from instanceof Map ? [...from].flat() : from instanceof Set ? [...from] : []), ...Reflect.ownKeys(from).map(key => Reflect.getOwnPropertyDescriptor(from, key)?.value as unknown)];
  return inside.some(each => reaches(each, what, seen));
}

test('the chat\'s store knows a person by a number of its own, another one for each who comes and after each sign-out, and never holds the session', async () => {
  const { world, match } = await talking(), { client: { account }, glow } = world, store = chat(world), key = () => (store as unknown as { ownerKey: unknown }).ownerKey, keys: unknown[] = [key()];
  const first = world.whose(), held = (what: object) => assert.equal(reaches(store, what), false, `the session, after ${keys.length - 1} changes`);
  // The walk goes through all that the store holds: it finds what is there.
  assert.ok(reaches(store, state(world).conversation.messages[0]!) && reaches({ a: new Map([[1, [first]]]) }, first));
  store.setDraft('Typed.'); world.server.upset(MESSAGES, 'never'); await store.send(); store.setDraft('Typed.'); held(first);
  await account.signOut(); await quiet(); keys.push(key()); held(first);
  glow.settled('another@example.invalid'); world.people.match(1, { address: 'another@example.invalid' }); await account.signIn('another@example.invalid', 'a long password'); await quiet(); keys.push(key());
  const second = world.whose(); assert.notEqual(second, first); await open(world, match); held(first); held(second);
  // The same person comes again, and is another number.
  await account.signOut(); keys.push(key()); await account.signIn('someone@example.invalid', 'a long password'); await quiet(); keys.push(key()); held(world.whose());
  assert.deepEqual([keys.every(each => typeof each === 'number'), new Set(keys).size], [true, 5]);
});

// -- What the app asks by itself (D4; part 7) ------------------------------------------------------

test('what the app asks by itself: the open conversation every 3 seconds, the matches every 30 while they are open and every 60 elsewhere, and all that is open once on the return; nothing while it is away', async () => {
  const world = await peopleWorld(), { people, server, clock, client: { account } } = world, match = people.match(1);
  const count = () => [server.count(MATCHES), server.count(HISTORY)], since = (from: number[]) => count().map((now, at) => now - from[at]!);
  // Nobody listens and nothing is open: nothing is asked for.
  let from = count(); clock.move(MATCHES_ELSEWHERE_MS * 3); await quiet(); assert.deepEqual(since(from), [0, 0]);
  // Somebody listens, as the tab bar does for the dot: once at first, and then every 60 seconds.
  const stop = chat(world).subscribe(() => undefined); await quiet(); assert.deepEqual(since(from), [1, 0]);
  clock.move(MATCHES_ELSEWHERE_MS - 1); await quiet(); assert.deepEqual(since(from), [1, 0]);
  clock.move(1); await quiet(); assert.deepEqual(since(from), [2, 0]);
  // The list is open: once as it opens, and every 30 seconds.
  from = count(); chat(world).showList(); await quiet(); assert.deepEqual(since(from), [1, 0]);
  clock.move(CONVERSATION_LIST_POLL_MS); await quiet(); clock.move(CONVERSATION_LIST_POLL_MS); await quiet(); assert.deepEqual(since(from), [3, 0]);
  // A conversation is open over it: every 3 seconds, and the matches at their own pace.
  chat(world).hideList(); from = count(); await open(world, match); assert.deepEqual(since(from), [0, 1]);
  for (let turn = 0; turn < 10; turn++) { clock.move(CONVERSATION_POLL_MS); await quiet(); }
  assert.deepEqual(since(from), [0, 11]);
  for (let turn = 0; turn < 10; turn++) { clock.move(CONVERSATION_POLL_MS); await quiet(); }
  assert.deepEqual(since(from), [1, 21]);
  // Away: nothing, however long. Back in front: the open conversation and the matches once, and then as before.
  account.away(); from = count(); clock.move(MATCHES_ELSEWHERE_MS * 5); await quiet(); assert.deepEqual(since(from), [0, 0]);
  await account.front(); await quiet(); assert.deepEqual(since(from), [1, 1]);
  clock.move(CONVERSATION_POLL_MS); await quiet(); assert.deepEqual(since(from), [1, 2]);
  // The page is left and nobody listens: nothing more.
  chat(world).closeConversation(); stop(); from = count(); clock.move(MATCHES_ELSEWHERE_MS * 3); await quiet(); assert.deepEqual(since(from), [0, 0]);
});

test('one at a time of each kind: while a reading of the matches or of the conversation is on its way, the next one waits for it', async () => {
  const world = await peopleWorld(), { people, server, clock } = world, match = people.match(1);
  chat(world).showList(); await open(world, match);
  const lists = server.count(MATCHES), pages = server.count(HISTORY), goList = held(world, MATCHES), goPage = held(world, HISTORY);
  chat(world).refreshList(); clock.move(CONVERSATION_POLL_MS); await quiet();
  assert.deepEqual([server.count(MATCHES) - lists, server.count(HISTORY) - pages], [1, 1]);
  // Less than the app's own limit for one answer goes by: each interval comes round, and the person asks as well.
  for (let turn = 0; turn < 9; turn++) { clock.move(CONVERSATION_POLL_MS); chat(world).refreshList(); chat(world).showList(); await quiet(); }
  chat(world).retryRead(); await quiet();
  assert.deepEqual([server.count(MATCHES) - lists, server.count(HISTORY) - pages], [1, 1], 'neither is asked for twice at once');
  goList(); goPage(); await quiet();
  // The reading of the conversation that the person asked for meanwhile follows the one that was on its way.
  assert.deepEqual([server.count(MATCHES) - lists, server.count(HISTORY) - pages], [1, 2]);
});

test('each reading that the app makes by itself goes out as the app\'s: after two refreshes of the token without an answer nothing more does, and no third refresh, until the person asks', async () => {
  const world = await peopleWorld(), { people, server, clock, client: { account } } = world, match = people.match(1); people.theyWrite(match, 'History.');
  const stop = chat(world).subscribe(() => undefined); chat(world).showList(); await open(world, match);
  // The token runs out while the app is away. At the return its renewal has no answer, twice.
  account.away(); clock.move(300_000);
  const refreshed = server.count('tokens/refresh'), asked = everyChat(world);
  server.upset('tokens/refresh', 'never', 'never');
  await account.front(); await quiet();
  assert.deepEqual([server.count('tokens/refresh') - refreshed, everyChat(world) - asked], [2, 0]);
  for (let turn = 0; turn < 40; turn++) { clock.move(CONVERSATION_POLL_MS); await quiet(); }
  assert.deepEqual([server.count('tokens/refresh') - refreshed, everyChat(world) - asked], [2, 0]);
  // The conversation that is shown stays, and says that it could not be brought up to date.
  assert.deepEqual([state(world).conversation.status, texts(world), state(world).list.status], ['error', ['History.'], 'error']);
  chat(world).retryRead(); await quiet();
  assert.deepEqual([server.count('tokens/refresh') - refreshed, state(world).conversation.status], [3, 'ready']);
  stop();
});

test('nothing of the conversations is asked for before the server has said that the session is good, whatever is open', async () => {
  const world = await peopleWorld(), { server, client: { account } } = world; world.people.match(1);
  await account.signOut();
  const stop = chat(world).subscribe(() => undefined); chat(world).showList(); await quiet();
  // The sign-in's own check of the account is held: the person is there, and the session is not yet known to be good.
  const go = held(world, '/api/v1/account/access'), before = server.count(MATCHES), signing = account.signIn('someone@example.invalid', 'a long password'); await quiet();
  world.clock.move(CONVERSATION_LIST_POLL_MS); await quiet(); assert.equal(server.count(MATCHES) - before, 0);
  go(); await signing; await quiet(); assert.deepEqual([server.count(MATCHES) - before, state(world).matches.length], [1, 1]);
  stop();
});
