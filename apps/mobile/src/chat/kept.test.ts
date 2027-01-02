import assert from 'node:assert/strict';
import test from 'node:test';
import type { MessageIntent } from '../contracts/generated/gapp-api-v1.ts';
import { CONVERSATION_POLL_MS, LIST_BOUND, type ChatState } from './store.ts';
import type { ChatTransport } from './transport.ts';
import { chatSetup, secondMatch, settle } from './testing.ts';

/**
 * The store's rules that AC3 changes and adds (AC3's brief, D4 and D11; the P11 plan, "The mobile chat client"; the P06.2 brief,
 * "Carried to later changes"), on the samples' transport: what is typed is kept for each conversation; a refused message goes by the
 * list; a whole list that leaves the open conversation out ends it; after an end the notice stands until Glow says that the
 * conversation can be read; and what was typed stands once in every snapshot.
 */
type Setup = Awaited<ReturnType<typeof chatSetup>>;
const texts = (fixture: Setup) => fixture.store.getSnapshot().conversation.messages.map(message => message.text);
const count = (fixture: Setup, operation: string) => fixture.fixture.requests().filter(request => request.operation === operation).length;
async function open(fixture: Setup, matchId = fixture.matchId) { fixture.store.select(matchId); fixture.store.openConversation(); await settle(); }
const IDLE = { status: 'idle', error: null, canRetry: false }, NOT_SENT = { status: 'error', error: 'unavailable', canRetry: false };
const envelope = (data: object) => ({ contract_version: 'gapp-api-v1', request_id: '00000090-0000-4000-8000-0000000000fb', data });
const error = (code: string, retryable = false) => ({ contract_version: 'gapp-api-v1', request_id: '00000090-0000-4000-8000-0000000000fa', code, retryable });
type Listed = { data: { kind: string; conversations: { match_id: string; state: string }[] } };
/** The samples' transport with what a test says of the next answers: a send that Glow refuses, and a list that is another one. */
function bent() {
  const say = { refuse: 0, code: 'not_found', list: null as ((listed: Listed['data']['conversations']) => object[]) | 'none' | null, sent: [] as MessageIntent[], hold: null as Promise<void> | null };
  const wrap = (transport: ChatTransport): ChatTransport => ({
    messages: request => transport.messages(request), readCursor: intent => transport.readCursor(intent),
    send: async intent => { say.sent.push(intent); if (say.refuse > 0) { say.refuse -= 1; return error(say.code); } return transport.send(intent); },
    conversations: async () => {
      const body = structuredClone(await transport.conversations()) as Listed, { list } = say;
      if (say.hold) await say.hold;
      if (list === 'none') throw new Error('The request did not complete.');
      return list && body.data?.kind === 'conversation_list' ? envelope({ kind: 'conversation_list', conversations: list(body.data.conversations) }) : body;
    },
  });
  return { say, wrap };
}
const readOnly = (entries: Listed['data']['conversations']) => entries.map(entry => ({ ...entry, state: 'read_only' }));
const leftOut = () => [];

test('what is typed, and a message that had no answer, are kept for each conversation, whichever one is open; a sign-out empties them all', async () => {
  const twist = bent(), fixture = await chatSetup(twist.wrap), { store } = fixture, iris = await secondMatch(fixture);
  await open(fixture); store.setDraft('To Jules.');
  await open(fixture, iris); assert.deepEqual([store.getSnapshot().draft, store.getSnapshot().send], ['', IDLE]);
  store.setDraft('To Iris.');
  await open(fixture); assert.equal(store.getSnapshot().draft, 'To Jules.');
  // A message to Jules has no answer. In Iris's conversation nothing is said of it, and her own words stand.
  fixture.fixture.setScenario('lost_response'); await store.send(); fixture.fixture.setScenario('normal');
  assert.deepEqual([store.getSnapshot().draft, store.getSnapshot().send], ['', { status: 'error', error: 'offline', canRetry: true }]);
  await open(fixture, iris); assert.deepEqual([store.getSnapshot().draft, store.getSnapshot().send], ['To Iris.', IDLE]);
  await store.retrySend(); assert.equal(twist.say.sent.length, 1, 'nothing of another conversation is sent from here');
  // Back with Jules the same message is offered again, and is the same command: one message.
  await open(fixture); assert.deepEqual(store.getSnapshot().send, { status: 'error', error: 'offline', canRetry: true });
  await store.retrySend(); await settle();
  assert.deepEqual([store.getSnapshot().send.status, twist.say.sent.length, twist.say.sent[0] === twist.say.sent[1] || JSON.stringify(twist.say.sent[0]) === JSON.stringify(twist.say.sent[1]), fixture.fixture.inspect().submissions.length], ['sent', 2, true, 1]);
  assert.equal(texts(fixture).filter(text => text === 'To Jules.').length, 1);
  // A message that is on its way when another conversation opens is answered for its own one.
  store.setDraft('Once more.'); fixture.fixture.setScenario('delayed'); const sending = store.send(); await settle();
  await open(fixture, iris); assert.deepEqual([store.getSnapshot().draft, store.getSnapshot().send], ['To Iris.', IDLE]);
  fixture.fixture.setScenario('normal'); fixture.fixture.releaseDelayed(); await sending; await settle();
  assert.deepEqual([store.getSnapshot().draft, store.getSnapshot().send, texts(fixture)], ['To Iris.', IDLE, []]);
  await open(fixture); assert.deepEqual([texts(fixture).includes('Once more.'), store.getSnapshot().send, store.getSnapshot().draft], [true, IDLE, '']);
  // Everything goes with the session.
  await open(fixture, iris); fixture.owner.logout(); await settle();
  assert.deepEqual([store.getSnapshot().draft, store.getSnapshot().selectedMatchId], ['', null]);
  assert.equal(JSON.stringify(store.getSnapshot()).includes('To Iris.'), false);
});

test('a refused message goes by the list: open, and the words are back in the field for a new command; read-only, with its history, no field, and the words as text until the page is left; gone, with nothing but the words', async () => {
  // Open: an older version of the match is refused alike, and the conversation stands.
  const stays = bent(), open_ = await chatSetup(stays.wrap); open_.fixture.developmentOtherSend('profile-jules', open_.matchId, 'History.'); await open(open_);
  stays.say.refuse = 1; open_.store.setDraft('Again?'); await open_.store.send();
  assert.deepEqual([open_.store.getSnapshot().conversation.status, open_.store.getSnapshot().conversation.readOnly, open_.store.getSnapshot().draft, open_.store.getSnapshot().kept, open_.store.getSnapshot().send], ['ready', false, 'Again?', null, NOT_SENT]);
  await open_.store.send(); await settle();
  assert.deepEqual([open_.store.getSnapshot().send.status, stays.say.sent.length, stays.say.sent[0]!.meta.idempotency_key !== stays.say.sent[1]!.meta.idempotency_key, texts(open_)], ['sent', 2, true, ['History.', 'Again?']]);

  // Read-only: the list says so, whatever the cause.
  const only = bent(), read = await chatSetup(only.wrap); read.fixture.developmentOtherSend('profile-jules', read.matchId, 'History.'); await open(read);
  only.say.refuse = 1; only.say.list = readOnly; read.store.setDraft('Too late.'); await read.store.send();
  let snapshot = read.store.getSnapshot();
  assert.deepEqual([snapshot.conversation.status, snapshot.conversation.readOnly, texts(read), snapshot.draft, snapshot.kept, snapshot.send], ['ready', true, ['History.'], '', 'Too late.', NOT_SENT]);
  // Nothing can be written or sent, and nothing is.
  read.store.setDraft('More.'); await read.store.send(); await read.store.retrySend();
  assert.deepEqual([read.store.getSnapshot().draft, only.say.sent.length], ['', 1]);
  // The history goes on being read, and the words go as the page is left.
  read.fixture.developmentOtherSend('profile-jules', read.matchId, 'Still read.'); await read.timers.advance(CONVERSATION_POLL_MS);
  assert.deepEqual(texts(read), ['History.', 'Still read.']);
  read.store.closeConversation(); assert.deepEqual([read.store.getSnapshot().kept, JSON.stringify(read.store.getSnapshot()).includes('Too late.')], [null, false]);
  // Open again on the server, it can be written in again.
  only.say.list = null; read.store.openConversation(); read.store.refreshList(); await settle();
  assert.deepEqual([read.store.getSnapshot().conversation.readOnly, read.store.getSnapshot().draft], [false, '']);
  read.store.setDraft('Now.'); await read.store.send(); await settle(); assert.equal(read.store.getSnapshot().send.status, 'sent');

  // Gone: the list leaves it out.
  const ended = bent(), gone = await chatSetup(ended.wrap); gone.fixture.developmentOtherSend('profile-jules', gone.matchId, 'History.'); await open(gone);
  ended.say.refuse = 1; ended.say.list = leftOut; gone.store.setDraft('Gone.'); await gone.store.send();
  snapshot = gone.store.getSnapshot();
  assert.deepEqual([snapshot.conversation.status, snapshot.conversation.messages, snapshot.draft, snapshot.kept, snapshot.send, snapshot.list.conversations], ['revoked', [], '', 'Gone.', NOT_SENT, []]);
  assert.equal(JSON.stringify(snapshot).includes('History.'), false);
  gone.store.closeConversation(); assert.equal(JSON.stringify(gone.store.getSnapshot()).includes('Gone.'), false);
});

test('a refused message ends nothing where the list cannot be read: what stands, stands, and the words stay in the field', async () => {
  const twist = bent(), fixture = await chatSetup(twist.wrap); fixture.fixture.developmentOtherSend('profile-jules', fixture.matchId, 'History.'); await open(fixture);
  twist.say.refuse = 1; twist.say.list = 'none'; fixture.store.setDraft('Unknown.'); await fixture.store.send();
  const snapshot = fixture.store.getSnapshot();
  assert.deepEqual([snapshot.conversation.status, snapshot.conversation.readOnly, texts(fixture), snapshot.draft, snapshot.kept, snapshot.send], ['ready', false, ['History.'], 'Unknown.', null, NOT_SENT]);
});

test('a whole list that leaves the open conversation out ends it at once, before any read of its own; one that is full says nothing by that (the P11 plan, finding 3)', async () => {
  const twist = bent(), fixture = await chatSetup(twist.wrap); fixture.fixture.developmentOtherSend('profile-jules', fixture.matchId, 'Private history.'); await open(fixture);
  fixture.store.setDraft('Typed.');
  // A full list can leave out a conversation that stands.
  twist.say.list = () => Array.from({ length: LIST_BOUND }, (_, at) => ({ kind: 'conversation', match_id: `00000000-0000-4000-8000-${String(at).padStart(12, '0')}`, state: 'open', unread_count: 0, latest: null }));
  fixture.store.showList(); await settle();
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, texts(fixture), fixture.store.getSnapshot().list.conversations.length], ['ready', ['Private history.'], LIST_BOUND]);
  twist.say.list = leftOut; const reads = count(fixture, 'messages');
  fixture.store.refreshList(); await settle();
  const snapshot = fixture.store.getSnapshot();
  assert.deepEqual([snapshot.conversation.status, snapshot.conversation.error, snapshot.conversation.messages, snapshot.draft, snapshot.kept, snapshot.send], ['revoked', 'unavailable', [], '', 'Typed.', IDLE]);
  assert.deepEqual([count(fixture, 'messages'), JSON.stringify(snapshot).includes('Private history.')], [reads, false]);
  // A conversation whose page is not open loses what was typed in it with its end.
  const other = bent(), two = await chatSetup(other.wrap), iris = await secondMatch(two);
  await open(two); two.store.setDraft('To Jules.'); await open(two, iris);
  other.say.list = entries => entries.filter(entry => entry.match_id === iris); two.store.refreshList(); await settle();
  other.say.list = null; two.store.refreshList(); await settle(); await open(two);
  assert.deepEqual([two.store.getSnapshot().draft, JSON.stringify(two.store.getSnapshot()).includes('To Jules.')], ['', false]);
});

test('after an end the notice stands, with nothing to write in, while a read is on its way: only Glow\'s answer that the conversation can be read takes it away (C2C2-X1)', async () => {
  const states: string[] = [];
  let held: (() => void) | null = null, holding = false, readable: unknown = null, give = false;
  const fixture = await chatSetup(transport => ({ conversations: () => transport.conversations(), send: intent => transport.send(intent), readCursor: intent => transport.readCursor(intent),
    messages: async request => { const body = give ? readable : await transport.messages(request); readable ??= body; if (holding) await new Promise<void>(resolve => { held = resolve; }); return body; } }));
  fixture.fixture.developmentOtherSend('profile-jules', fixture.matchId, 'History.'); await open(fixture);
  fixture.adapter.block('profile-jules', true, 'block:1'); await settle();
  assert.equal(fixture.store.getSnapshot().conversation.status, 'revoked');
  fixture.adapter.block('profile-jules', false, 'block:2'); await settle();
  // The page opens again, and its read is on its way: the notice stands, and nothing can be written.
  fixture.store.subscribe(() => { states.push(fixture.store.getSnapshot().conversation.status); });
  holding = true; fixture.store.closeConversation(); fixture.store.openConversation(); await settle();
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, typeof held], ['revoked', 'function']);
  const sent = fixture.fixture.inspect().submissions.length;
  fixture.store.setDraft('Too early.'); await fixture.store.send();
  assert.deepEqual([fixture.store.getSnapshot().draft, fixture.store.getSnapshot().send, fixture.fixture.inspect().submissions.length - sent], ['', IDLE, 0]);
  holding = false; held!(); await settle();
  assert.equal(states.includes('loading'), false, 'no snapshot in between offers a field');
  // What Glow then says decides: it still refuses, and the notice stands.
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, texts(fixture)], ['revoked', []]);
  // And once it gives the conversation again, the notice stands until that answer has come, and no longer.
  give = holding = true; held = null; fixture.store.retryRead(); await settle();
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, typeof held], ['revoked', 'function']);
  holding = false; held!(); await settle();
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, fixture.store.getSnapshot().conversation.error, texts(fixture), states.includes('loading')], ['ready', null, ['History.'], false]);
});

test('a read after an end that fails without an answer leaves the notice, and one that Glow answers opens the conversation again', async () => {
  let fail = false, refuse = false;
  const fixture = await chatSetup(transport => ({ conversations: () => transport.conversations(), send: intent => transport.send(intent), readCursor: intent => transport.readCursor(intent),
    messages: async request => { if (refuse) return error('not_found'); if (fail) throw new Error('The request did not complete.'); return transport.messages(request); } }));
  fixture.fixture.developmentOtherSend('profile-jules', fixture.matchId, 'History.'); await open(fixture);
  refuse = true; await fixture.timers.advance(CONVERSATION_POLL_MS); refuse = false;
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, texts(fixture)], ['revoked', []]);
  fail = true; fixture.store.retryRead(); await settle();
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, fixture.store.getSnapshot().conversation.error], ['revoked', 'unavailable']);
  fail = false; fixture.store.retryRead(); await settle();
  assert.deepEqual([fixture.store.getSnapshot().conversation.status, fixture.store.getSnapshot().conversation.error, texts(fixture)], ['ready', null, ['History.']]);
});

for (const [name, list, after] of [['open', null, 'field'], ['read-only', readOnly, 'beside'], ['gone', leftOut, 'beside']] as const) {
  test(`after a final refusal, what was typed stands once in every snapshot, in the field or beside it, where the list says ${name}; and in none once the page is left (the P06.2 brief, "Carried to later changes", in D11's form)`, async () => {
    const twist = bent(), fixture = await chatSetup(twist.wrap), WORDS = 'The refused words.'; await open(fixture);
    const places = (state: ChatState) => [state.draft === WORDS, state.kept === WORDS].filter(Boolean).length, found = (state: ChatState) => JSON.stringify(state).split(WORDS).length - 1;
    twist.say.refuse = 1; twist.say.list = list; fixture.store.setDraft(WORDS);
    // The list that is read after the refusal comes later: each snapshot until then, and each after it, is looked at.
    let release = () => undefined as void; twist.say.hold = new Promise(resolve => { release = resolve; });
    const sending = fixture.store.send(); await settle();
    const seen: ChatState[] = [fixture.store.getSnapshot()], stop = fixture.store.subscribe(() => { seen.push(fixture.store.getSnapshot()); });
    assert.deepEqual([fixture.store.getSnapshot().send, places(fixture.store.getSnapshot())], [NOT_SENT, 1], 'refused, and not yet known what stands');
    twist.say.hold = null; release(); await sending; await settle(); await fixture.timers.advance(CONVERSATION_POLL_MS);
    assert.ok(seen.length >= (after === 'field' ? 1 : 2));
    for (const [at, state] of seen.entries()) assert.deepEqual([places(state), found(state)], [1, 1], `snapshot ${at} of ${seen.length}`);
    const last = fixture.store.getSnapshot();
    assert.deepEqual([last.draft === WORDS, last.kept === WORDS], after === 'field' ? [true, false] : [false, true]);
    // A state that ends nothing never shows the words beside a field that has them too, nor a field under the notice.
    for (const state of seen) assert.ok(!(state.conversation.status === 'revoked' && state.draft !== '') && !(state.conversation.readOnly && state.draft !== ''));
    fixture.store.closeConversation(); stop();
    assert.equal(found(fixture.store.getSnapshot()), after === 'field' ? 1 : 0, 'in the field it is kept for its conversation; beside it, it goes with the page');
  });
}

test('a session that is over puts a message that had no answer nowhere: not as text, not in the field, and in no snapshot, whether the repeat says so or a read', async () => {
  for (const how of ['the repeat', 'a read'] as const) {
    let over = false;
    const twist = bent(), fixture = await chatSetup(transport => { const wrapped = twist.wrap(transport); return { ...wrapped, messages: request => over ? Promise.resolve(error('unauthenticated')) : wrapped.messages(request) }; }), { store } = fixture;
    await open(fixture); fixture.fixture.setScenario('lost_response'); store.setDraft('Unanswered.'); await store.send(); fixture.fixture.setScenario('normal');
    const seen: ChatState[] = [], stop = store.subscribe(() => { seen.push(store.getSnapshot()); });
    if (how === 'the repeat') { twist.say.refuse = 1; twist.say.code = 'unauthenticated'; await store.retrySend(); } else { over = true; store.retryRead(); }
    await settle(); stop();
    assert.deepEqual([store.getSnapshot().conversation.status, store.getSnapshot().conversation.error, seen.length > 0], ['revoked', 'signed_out', true], how);
    for (const state of seen) assert.deepEqual([state.unsure, state.draft, state.kept], [[], '', null], how);
  }
});
