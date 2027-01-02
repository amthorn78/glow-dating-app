import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { MessageIntent } from '../contracts/generated/gapp-api-v1.ts';
import { quiet } from '../member/testing.ts';
import { peopleWorld, type Match } from '../people/testing.ts';
import type { ChatState } from './store.ts';

/**
 * A message of which the app cannot tell whether Glow has it (AC3's brief, D4 and D11; DM-160, CW1, CW2 and CW5), on Glow's own routes. The stand-in
 * refuses as the server does: it looks at the conversation and the match's version before it looks whether it knows the message. In each case
 * every text is looked for in every snapshot: it stands at most once beside the history, and it is never called not sent.
 */
type World = Awaited<ReturnType<typeof peopleWorld>>;
const MATCHES = '/api/v1/chat/matches', MESSAGES = '/api/v1/chat/messages';
const chat = ({ client }: World) => client.chat, state = (world: World) => chat(world).getSnapshot();
const IDLE = { status: 'idle', error: null, canRetry: false }, NOT_SENT = { status: 'error', error: 'unavailable', canRetry: false }, NO_ANSWER = { status: 'error', error: 'offline', canRetry: true };
/** Made up, and no part of one another. */
const FIRST = 'The first words.', SECOND = 'And then others.', THIRD = 'Something else again.', TYPED = 'Still being typed.';
const WORDS = [FIRST, SECOND, THIRD, TYPED];
const sent = ({ server }: World) => server.asked.filter(({ path }) => path === MESSAGES).map(({ init }) => init.body as string);
const went = (world: World) => sent(world).map(body => (JSON.parse(body) as MessageIntent).text);
/** What the page has to show of the member's own words, and what it says. */
const shows = (world: World) => { const { draft, kept, unsure, send, conversation } = state(world); return { draft, kept, unsure, send, at: conversation.status === 'ready' && conversation.readOnly ? 'read_only' : conversation.status }; };
/** How often Glow holds a text. */
const arrived = (match: Match, text: string) => match.messages.filter(each => each.text === text).length;
const history = (world: World) => state(world).conversation.messages.map(({ text }) => text);
async function open(world: World, match: Match) { chat(world).select(match.match_id); chat(world).openConversation(); await quiet(); }
async function list(world: World) { chat(world).refreshList(); await quiet(); }
async function send(world: World, text: string, upset?: Parameters<World['server']['upset']>[1]) { if (upset) world.server.upset(MESSAGES, upset); chat(world).setDraft(text); await chat(world).send(); await quiet(); }
/** An open conversation with one message in it, and every snapshot from here on. `check` looks at all of them. */
async function talking() {
  const world = await peopleWorld(), match = world.people.match(1), seen: ChatState[] = [];
  world.people.theyWrite(match, 'History.'); chat(world).showList(); await open(world, match);
  chat(world).subscribe(() => { seen.push(state(world)); });
  const check = () => {
    assert.ok(seen.length > 0);
    for (const [at, { conversation: { messages, ...conversation }, ...rest }] of seen.entries()) for (const text of WORDS) {
      assert.ok(JSON.stringify({ ...rest, conversation }).split(text).length <= 2, `"${text}" stands twice in snapshot ${at}`);
      assert.ok(messages.filter(each => each.text === text).length <= 1, `"${text}" stands twice in the history of snapshot ${at}`);
    }
  };
  return { world, match, seen, check };
}
/** Holds the next message back on the server, which has answered by then, until the test lets that answer go, another one in its place, or none. */
function heldMessage({ server }: World, become: 'taken' | 'refused' | 'none') {
  let go = () => undefined as void;
  server.upset(MESSAGES, async answer => { await new Promise<void>(resolve => { go = resolve; }); if (become === 'none') throw new TypeError('the connection closed'); return become === 'taken' ? answer : ANSWERS.error(404, 'not_found'); });
  return () => go();
}

for (const lost of ['lost', 'never'] as const) {
  const name = lost === 'lost' ? 'its answer is lost' : 'it never arrives';
  test(`${name}, the other one pauses, and the same button goes again: the app cannot tell. The words stand as text and in no field, also after the resume, and the next message goes out once`, async () => {
    const { world, match, check } = await talking();
    await send(world, FIRST, lost); assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [], send: NO_ANSWER, at: 'ready' });
    match.state = 'read_only'; await chat(world).retrySend(); await quiet();
    assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [FIRST], send: IDLE, at: 'read_only' });
    // The history can still be read, and shows whether it arrived.
    chat(world).retryRead(); await quiet(); assert.deepEqual(history(world), lost === 'lost' ? ['History.', FIRST] : ['History.']);
    await chat(world).retrySend(); await chat(world).send(); assert.deepEqual(went(world), [FIRST, FIRST]);
    match.state = 'open'; await list(world);
    assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [FIRST], send: IDLE, at: 'ready' });
    await send(world, SECOND);
    assert.deepEqual([shows(world), went(world), arrived(match, FIRST), arrived(match, SECOND)], [{ draft: '', kept: null, unsure: [FIRST], send: { status: 'sent', error: null, canRetry: false }, at: 'ready' }, [FIRST, FIRST, SECOND], lost === 'lost' ? 1 : 0, 1]);
    check();
  });
  test(`${name}, and the repeat is refused, but the pause is over by the time that the list is read: the app cannot tell, and the field of the open conversation stays empty`, async () => {
    const { world, match, check } = await talking();
    await send(world, FIRST, lost); match.state = 'read_only';
    // The server has refused it, and the resume comes before the list is read.
    world.server.upset(MESSAGES, answer => { match.state = 'open'; return answer; });
    await chat(world).retrySend(); await quiet();
    assert.deepEqual([shows(world), arrived(match, FIRST)], [{ draft: '', kept: null, unsure: [FIRST], send: IDLE, at: 'ready' }, lost === 'lost' ? 1 : 0]);
    await chat(world).retrySend(); assert.equal(sent(world).length, 2, 'nothing is left to send again');
    check();
  });
  test(`${name}, the other one ends the match, and the same button goes again: the app cannot tell, and there is no history`, async () => {
    const { world, match, check } = await talking();
    await send(world, FIRST, lost); match.ended = true; await chat(world).retrySend(); await quiet();
    assert.deepEqual([shows(world), history(world), sent(world).length], [{ draft: '', kept: null, unsure: [FIRST], send: IDLE, at: 'revoked' }, [], 2]);
    check();
  });
}

test('any refusal of a repeat leaves it open whether Glow has the message; one that is to be tried again leaves the same command to send', async () => {
  const { world, match, check } = await talking(), lists = () => world.server.count(MATCHES);
  await send(world, FIRST, 'lost'); world.server.upset(MESSAGES, ANSWERS.error(503, 'provider_unavailable', true));
  await chat(world).retrySend(); assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [], send: { status: 'error', error: 'temporary', canRetry: true }, at: 'ready' });
  // Something else is typed by then, and stays in the field.
  chat(world).setDraft(TYPED); const before = lists();
  world.server.upset(MESSAGES, ANSWERS.error(409, 'idempotency_conflict')); await chat(world).retrySend(); await quiet();
  assert.deepEqual([shows(world), new Set(sent(world)).size, arrived(match, FIRST), lists() - before], [{ draft: TYPED, kept: null, unsure: [FIRST], send: IDLE, at: 'ready' }, 1, 1, 0]);
  check();
});

for (const become of ['taken', 'refused', 'none'] as const) for (const says of ['read_only', 'gone'] as const) {
  test(`a message is on its way, something else is typed, and a list says that the conversation ${says === 'gone' ? 'has ended' : 'can only be read'}; then its answer is ${become}: both texts stand, each in its place, before that answer and after it`, async () => {
    const { world, match, check } = await talking(), go = heldMessage(world, become);
    chat(world).setDraft(FIRST); const sending = chat(world).send(); await quiet(); chat(world).setDraft(TYPED);
    assert.deepEqual(shows(world), { draft: TYPED, kept: null, unsure: [], send: { status: 'pending', error: null, canRetry: false }, at: 'ready' });
    if (says === 'gone') match.ended = true; else match.state = 'read_only';
    await list(world);
    const both = { draft: '', kept: TYPED, unsure: [FIRST], send: IDLE, at: says === 'gone' ? 'revoked' : 'read_only' };
    assert.deepEqual(shows(world), both);
    go(); await sending; await quiet(); assert.deepEqual(shows(world), both);
    if (says === 'read_only') { match.state = 'open'; await list(world); assert.deepEqual(shows(world), { ...both, draft: TYPED, kept: null, at: 'ready' }); }
    assert.equal(sent(world).length, 1);
    check();
  });
}

for (const says of ['read_only', 'gone'] as const) test(`a message had no answer, and then a list says that the conversation ${says === 'gone' ? 'has ended' : 'can only be read'}: its words stand as text, and the same button sends nothing`, async () => {
  const { world, match, check } = await talking(); await send(world, FIRST, 'never');
  if (says === 'gone') match.ended = true; else match.state = 'read_only';
  await list(world);
  assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [FIRST], send: IDLE, at: says === 'gone' ? 'revoked' : 'read_only' });
  await chat(world).retrySend(); assert.equal(sent(world).length, 1);
  if (says === 'read_only') { match.state = 'open'; await list(world); await chat(world).retrySend(); assert.deepEqual([shows(world).unsure, shows(world).draft, sent(world).length], [[FIRST], '', 1]); }
  check();
});

test('a message had no answer, and the member ends the match themselves: its words stand as text', async () => {
  const { world, check } = await talking(); await send(world, FIRST, 'lost'); await chat(world).unmatch();
  assert.deepEqual([shows(world), state(world).unmatch.status], [{ draft: '', kept: null, unsure: [FIRST], send: IDLE, at: 'revoked' }, 'done']);
  check();
});

test('a message had no answer, and another one is sent in its place, and then the same once more: "sent" is the last one\'s, and the words of each before it stand as text, in their order', async () => {
  const { world, match, seen, check } = await talking();
  await send(world, FIRST, 'never'); chat(world).setDraft(SECOND);
  // While the next one is typed, the first can still go again, and nothing says yet that nobody can tell.
  assert.deepEqual(shows(world), { draft: SECOND, kept: null, unsure: [], send: NO_ANSWER, at: 'ready' });
  const from = seen.length; await send(world, SECOND, 'lost');
  // From the moment that the second one leaves the field, the first one's words stand as text: no snapshot in between has them nowhere.
  const pressed = seen.slice(from).filter(({ draft }) => draft === ''); assert.ok(pressed.length > 0);
  for (const each of pressed) assert.deepEqual(each.unsure, [FIRST]);
  assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [FIRST], send: NO_ANSWER, at: 'ready' });
  await send(world, THIRD);
  assert.deepEqual([shows(world), went(world), WORDS.map(text => arrived(match, text))], [{ draft: '', kept: null, unsure: [FIRST, SECOND], send: { status: 'sent', error: null, canRetry: false }, at: 'ready' }, [FIRST, SECOND, THIRD], [0, 1, 1, 0]]);
  check();
});

test('the message that had no answer goes again while the next one is typed: it is one message, and what is typed stays in the field', async () => {
  const { world, match, check } = await talking(); await send(world, FIRST, 'lost'); chat(world).setDraft(SECOND); await chat(world).retrySend(); await quiet();
  assert.deepEqual([shows(world), sent(world)[0] === sent(world)[1], arrived(match, FIRST)], [{ draft: SECOND, kept: null, unsure: [], send: { status: 'sent', error: null, canRetry: false }, at: 'ready' }, true, 1]);
  check();
});

test('one that nobody can tell of, and then one that is refused at its first attempt: each says its own, where the conversation is open, where it can only be read, and where it has ended', async () => {
  for (const now of ['open', 'read_only', 'gone'] as const) {
    const { world, match, check } = await talking(); await send(world, FIRST, 'lost');
    if (now === 'open') match.version += 1; else if (now === 'gone') match.ended = true; else match.state = 'read_only';
    await send(world, SECOND);
    assert.deepEqual(shows(world), { draft: now === 'open' ? SECOND : '', kept: now === 'open' ? null : SECOND, unsure: [FIRST], send: NOT_SENT, at: now === 'open' ? 'ready' : now === 'gone' ? 'revoked' : 'read_only' }, now);
    check();
  }
});

test('a first attempt that is refused was not sent, and is no such message: its words go by the list', async () => {
  for (const now of ['open', 'read_only', 'gone'] as const) {
    const { world, match, check } = await talking();
    if (now === 'open') match.version += 1; else if (now === 'gone') match.ended = true; else match.state = 'read_only';
    await send(world, FIRST);
    assert.deepEqual([shows(world), arrived(match, FIRST)], [{ draft: now === 'open' ? FIRST : '', kept: now === 'open' ? null : FIRST, unsure: [], send: NOT_SENT, at: now === 'open' ? 'ready' : now === 'gone' ? 'revoked' : 'read_only' }, 0], now);
    check();
  }
});

for (const [name, leave] of [['another conversation is open', async (world: World, other: Match) => { await open(world, other); }], ['the page is closed', async (world: World) => { chat(world).closeConversation(); await quiet(); }]] as const)
  test(`${name} as the repeat is refused: it stays a message without an answer, and the same button sends the same one`, async () => {
    const { world, match, check } = await talking(), other = world.people.match(2); await list(world);
    await send(world, FIRST, 'lost'); match.state = 'read_only';
    const go = heldMessage(world, 'refused'), again = chat(world).retrySend(); await quiet();
    await leave(world, other); const elsewhere = shows(world);
    go(); await again; await quiet();
    assert.deepEqual([shows(world).unsure, shows(world).draft, shows(world).kept], [[], '', null]);
    if (name === 'another conversation is open') assert.deepEqual(shows(world), elsewhere, 'the other conversation says nothing of it');
    match.state = 'open'; await list(world); await open(world, match);
    assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [], send: NO_ANSWER, at: 'ready' });
    await chat(world).retrySend(); await quiet();
    assert.deepEqual([shows(world).send.status, sent(world).length, new Set(sent(world)).size, arrived(match, FIRST)], ['sent', 3, 1, 1]);
    check();
  });

const LEAVES: readonly (readonly [name: string, leave: (world: World, other: Match) => unknown])[] = [
  ['the page is left', world => { chat(world).closeConversation(); }], ['another conversation is opened', (world, other) => { chat(world).select(other.match_id); }],
  ['the person signs out', ({ client }) => client.account.signOut()], ['somebody else signs in', ({ client }) => client.account.signIn('another@example.invalid', 'a long password')],
];
for (const [name, leave] of LEAVES) test(`${name}: nothing stands any more of a message that nobody can tell of, at once and afterwards`, async () => {
  const { world, match, seen, check } = await talking(), other = world.people.match(2); await list(world);
  await send(world, FIRST, 'never'); await send(world, SECOND, 'never'); match.state = 'read_only'; await list(world);
  assert.deepEqual(shows(world).unsure, [FIRST, SECOND]);
  const from = seen.length, leaving = leave(world, other);
  if (name !== 'somebody else signs in') assert.ok(seen.length > from && JSON.stringify(state(world)).includes(FIRST) === false);
  await leaving; await quiet();
  // No snapshot after it has the words without the page that they belong to.
  for (const each of seen.slice(from)) assert.ok(each.unsure.length === 0 || (name === 'somebody else signs in' && each.selectedMatchId === match.match_id));
  match.state = 'open'; chat(world).closeConversation(); await open(world, match);
  assert.deepEqual([shows(world).unsure, shows(world).draft, shows(world).kept, JSON.stringify(state(world)).includes(SECOND)], [[], '', null, false]);
  check();
});

test('a page that is not open gains no text, and nothing there is called not sent: what it holds goes as it does today, until AC3-D (DM-160, CW3)', async () => {
  for (const says of ['read_only', 'gone'] as const) {
    const { world, match, seen, check } = await talking(); await send(world, FIRST, 'lost'); chat(world).closeConversation();
    if (says === 'gone') match.ended = true; else match.state = 'read_only';
    await list(world);
    assert.deepEqual(shows(world), { draft: '', kept: null, unsure: [], send: IDLE, at: says === 'gone' ? 'revoked' : 'read_only' });
    assert.ok(seen.every(({ unsure }) => unsure.length === 0));
    check();
  }
});

test('a session that ends while a message is on its way or had no answer puts its words nowhere, in no snapshot', async () => {
  for (const how of ['on its way', 'no answer'] as const) {
    const { world, seen } = await talking();
    let go = () => undefined as void, sending: Promise<unknown> = Promise.resolve();
    if (how === 'on its way') { go = heldMessage(world, 'taken'); chat(world).setDraft(FIRST); sending = chat(world).send(); await quiet(); } else await send(world, FIRST, 'lost');
    const from = seen.length, leaving = world.client.account.signOut(); go(); await leaving; await sending; await quiet();
    assert.ok(seen.length > from);
    for (const each of seen.slice(from)) assert.equal(JSON.stringify(each).includes(FIRST), false, how);
  }
});
