import assert from 'node:assert/strict';
import test from 'node:test';
import { createClient } from '../account/client.ts';
import { ANSWERS, LastingStore, ORIGIN, type Upset } from '../account/testing.ts';
import type { Change } from './change.ts';
import { BIRTH, memberWorld, ON_THE_DATE_HELD, quiet } from './testing.ts';

/** The date before each save of the birth details, and the number of corrections left (DM-137, BX3 and BX4; D10). */
type Save = Exclude<Change, { do: 'request_upload' }>;
const NEW = '1994-03-03', TIME: Save = { do: 'birth_input', local_time: '05:06:07' }, NEW_DATE: Save = { do: 'adult_check', birth_date: NEW };
const AGE = 'eligibility/adult', DETAILS = 'api/v1/birth-input', CHANGED = { kind: 'changed', gone: [] }, SAVED = { kind: 'saved' };
/** Each way in which something cannot be read. */
const UNREAD: Record<string, Upset> = { 'no answer': 'never', '`provider_unavailable`': ANSWERS.error(503, 'provider_unavailable', true), 'an answer that is none': { status: 200, body: {} } };
/** Each way in which an answer does not tell what came of a save that took effect. */
const LOST: Record<string, Upset> = { 'the answer lost': 'lost', 'unreadable': () => ({ status: 200, body: { no: 'answer' } }), '`provider_unavailable`': () => ANSWERS.error(503, 'provider_unavailable', true) };

/** Somebody whose profile shows, with so many corrections left. */
async function somebody(corrections = 1) {
  const world = memberWorld(), { server, glow, clock } = world;
  glow.of().corrections = corrections;
  const client = await world.visible(), { member } = client, account = glow.of();
  /** The same person on another phone, with a sign-in of its own. */
  const elsewhere = async (change: Save) => {
    const phone = createClient({ origin: ORIGIN, fetch: server.fetch, store: new LastingStore(), clock });
    await phone.account.start(); await phone.account.signIn('someone@example.invalid', 'a long password'); await phone.member.read('age');
    assert.deepEqual(await phone.member.save(change), SAVED);
  };
  /** Saves it here, with what then went out for the birth details, and the date in each. */
  const press = async (change: Save) => { const before = world.intents().length, { kind } = await member.save(change); return [kind, ...world.intents().slice(before).map(intent => intent.operation === 'birth_input' ? intent.input.birth_date : intent.operation)]; };
  /** What the page shows, and what the server holds: the date, the details' state, the corrections left and who sees the profile. */
  const page = () => { const { held, where } = member.getSnapshot(); return [held.age?.birth_date, held.birth?.resolution, held.limits?.birth_date.corrections_left, where?.shown]; };
  const truth = () => [account.age.birth_date, account.birth!.resolution, account.corrections, account.profile!.visibility === 'visible' ? 'shown' : 'not_shown'];
  return { ...world, client, member, account, elsewhere, press, page, truth };
}

for (const corrections of [1, 3]) test(`a new date's answer is lost, and the reading of the age state after it: a new time is not sent beside the old date, and goes with the new one once the page has shown it (${corrections} left)`, async () => {
  for (const [way, upset] of Object.entries(LOST)) {
    const { server, member, account, press, page, truth } = await somebody(corrections);
    server.upset(AGE, upset, 'never');
    assert.notEqual((await member.save(NEW_DATE)).kind, 'saved', way);
    assert.equal(page()[0], BIRTH.date, `${way}: the page still shows the old one`);
    assert.deepEqual([await press(TIME), page()], [['changed'], [NEW, 'missing', corrections - 1, 'not_shown']], way);
    assert.deepEqual(page(), truth(), way);
    assert.deepEqual([await press(TIME), account.age.birth_date, account.corrections, page()], [['saved', NEW], NEW, corrections - 1, truth()], way);
  }
});
for (const corrections of [1, 3]) test(`a date that was changed on another phone does not go back with a new time: the page shows the new date, the details' state, the corrections left and who sees the profile (${corrections} left)`, async () => {
  const { elsewhere, press, page, truth } = await somebody(corrections);
  await elsewhere(NEW_DATE);
  assert.deepEqual(page(), [BIRTH.date, 'resolved', corrections, 'shown']);
  assert.deepEqual([await press(TIME), page()], [['changed'], [NEW, 'missing', corrections - 1, 'not_shown']]);
  assert.deepEqual(page(), truth());
  assert.deepEqual([await press(TIME), page()], [['saved', NEW], truth()]);
});
for (const [where, date] of [['at the age check', NEW_DATE], ['among the details', { do: 'birth_input', birth_date: NEW }]] as const) test(`a new date ${where} that is still being saved as the time is pressed: the time is not sent beside a date that the page did not show`, async () => {
  const { member, intents, page, truth } = await somebody(3), before = intents().length, first = member.save(date), second = member.save(TIME);
  assert.deepEqual([await first, await second, intents().length - before], [SAVED, CHANGED, 1]);
  assert.deepEqual([page()[0], page()], [NEW, truth()]);
  assert.deepEqual([await member.save(TIME), page()], [SAVED, truth()]);
});
test('the same time again after an answer that did not tell, and the age state cannot be read: nothing is sent, and it is still not known; then it goes as the same command', async () => {
  for (const [way, upset] of [...Object.entries(LOST), ['never arrived', 'never'] as const]) for (const [reading, unread] of Object.entries(UNREAD)) for (const change of [TIME, { ...TIME, birth_date: BIRTH.date }]) {
    const { server, member, sent, press, page, truth } = await somebody(), at = `${way}, ${reading}`;
    server.upset(DETAILS, upset); assert.notEqual((await member.save(change)).kind, 'saved', at);
    server.upset(AGE, unread, unread);
    assert.deepEqual([await press(change), await press(change)], [['unknown'], ['unknown']], at);
    assert.deepEqual([await press(change), sent().at(-1) === sent().at(-2), page()], [['saved', BIRTH.date], true, truth()], at);
  }
});
test('the same time again after an answer that told that nothing was done: if the age state cannot be read then, it is not saved; once an answer was lost, it is not known, whatever a later one told', async () => {
  const { server, press, sent } = await somebody(), told = ANSWERS.error(409, 'policy_unresolved');
  server.upset(DETAILS, told);
  assert.deepEqual(await press(TIME), ['unavailable', BIRTH.date]);
  server.upset(AGE, 'never'); assert.deepEqual(await press(TIME), ['unread']);
  for (const [kind, upset] of [['unknown', 'never'], ['unavailable', told]] as const) {
    server.upset(DETAILS, upset);
    assert.deepEqual(await press(TIME), [kind, BIRTH.date]);
    server.upset(AGE, 'never'); assert.deepEqual(await press(TIME), ['unknown']);
  }
  assert.deepEqual([await press(TIME), new Set(sent().slice(-4)).size], [['saved', BIRTH.date], 1]);
});
test('a first save, and the age state cannot be read: nothing is sent, and it is not saved', async () => {
  for (const [reading, unread] of Object.entries(UNREAD)) for (const change of [TIME, { ...TIME, birth_date: BIRTH.date }]) {
    const { server, press, page, truth } = await somebody(), before = page();
    server.upset(AGE, unread);
    assert.deepEqual([await press(change), page()], [['unread'], before], reading);
    assert.deepEqual([await press(change), page()], [['saved', BIRTH.date], truth()], reading);
  }
});
for (const corrections of [1, 3]) test(`the date that the page showed, given with the time, counts as left alone: changed elsewhere, it does not go back (${corrections} left)`, async () => {
  const { elsewhere, press, page, truth } = await somebody(corrections);
  await elsewhere(NEW_DATE);
  assert.deepEqual([await press({ ...TIME, birth_date: BIRTH.date }), page()], [['changed'], [NEW, 'missing', corrections - 1, 'not_shown']]);
  assert.deepEqual(page(), truth());
  assert.deepEqual([await press({ ...TIME, birth_date: NEW }), page()], [['saved', NEW], truth()]);
});

test('the age state is the last thing read before each save that leaves the date alone, a repeat too, and is not read for one that gives another date', async () => {
  const { server, member } = await somebody(3);
  const read = async (change: Save) => { const from = server.asked.length; await member.save(change); const asked = server.asked.slice(from); return asked.slice(0, asked.findIndex(({ method }) => method === 'POST')).map(({ path }) => path.replace('/api/v1/', '')); };
  server.upset(DETAILS, 'lost');
  assert.deepEqual([await read(TIME), await read(TIME), await read({ ...TIME, birth_date: BIRTH.date }), await read({ do: 'birth_input', birth_date: NEW })], [[AGE], [AGE], [AGE], []]);
});
test('with nothing held at the press nothing is sent: the date is read, and the page shows it first', async () => {
  const { server, clock, glow, intents, elsewhere } = await somebody(3); await elsewhere(NEW_DATE);
  // No screen listens, so nothing was read by itself.
  const { account, member } = createClient({ origin: ORIGIN, fetch: server.fetch, store: new LastingStore(), clock }); await account.start(); await account.signIn('someone@example.invalid', 'a long password'); await quiet();
  assert.deepEqual(member.getSnapshot().held, {});
  const before = intents().length;
  assert.deepEqual([await member.save(TIME), intents().length - before, member.getSnapshot().held.age!.birth_date, member.getSnapshot().held.birth!.resolution], [CHANGED, 0, NEW, 'missing']);
  assert.deepEqual([await member.save(TIME), (intents().at(-1) as { input: { birth_date: string } }).input.birth_date, glow.of().age.birth_date], [SAVED, NEW, NEW]);
});
test('a pass that has gone elsewhere is another date too: nothing is sent, and the first step is open; also while a chart was being worked out', async () => {
  for (const pending of [false, true]) {
    const { glow, account, member, press, page, truth } = await somebody();
    if (pending) { account.birth!.resolution = 'pending'; account.recompute(glow.catalog); await member.refresh(); }
    account.age = { version: account.age.version + 1, birth_date: null }; account.birth!.resolution = 'missing'; account.recompute(glow.catalog);
    assert.deepEqual([await press(TIME), page(), member.getSnapshot().where!.open!.page], [['changed'], truth(), 'age_and_consent'], `${pending}`);
  }
});
test('a date that was changed elsewhere while a chart was being worked out: the page shows the details as they are now, though completion says the same as before', async () => {
  const { glow, account, member, elsewhere, press, page, truth } = await somebody();
  account.birth!.resolution = 'pending'; account.recompute(glow.catalog); await member.refresh();
  assert.deepEqual([page()[1], member.getSnapshot().where!.missing], ['pending', ['chart']]);
  await elsewhere(NEW_DATE);
  assert.deepEqual([await press(TIME), page()[1], page(), member.getSnapshot().where!.open], [['changed'], 'missing', truth(), { page: 'birth', number: 5, why: 'missing' }]);
});
test('details that gave another date stay the same command until an answer tells, and details that left the date alone are made anew once it has changed, also with the date in them', async () => {
  const both: Save = { ...TIME, birth_date: NEW }, old: Save = { ...TIME, birth_date: BIRTH.date };
  for (const [way, upset] of [...Object.entries(LOST), ['never arrived', 'never'] as const]) for (const seen of [true, false]) {
    const { server, member, sent, press, account } = await somebody(3); server.upset(DETAILS, upset); if (!seen) server.upset(AGE, 'never');
    assert.notEqual((await member.save(both)).kind, 'saved', way);
    assert.deepEqual([await press(both), sent().at(-1) === sent().at(-2), account.age.birth_date, account.corrections], [['saved', NEW], true, NEW, 2], `${way}, ${seen}`);
  }
  for (const change of [TIME, old]) {
    const { server, member, sent, press, account } = await somebody(3); server.upset(DETAILS, 'never');
    assert.equal((await member.save(change)).kind, 'unknown'); const first = sent().at(-1);
    assert.deepEqual(await member.save(NEW_DATE), SAVED);
    // The page shows the new date now. Who gives the old one beside it asks for that.
    assert.deepEqual([await press(change), account.age.birth_date], change === old ? [['saved', BIRTH.date], BIRTH.date] : [['saved', NEW], NEW]);
    assert.notEqual((JSON.parse(sent().at(-1)!) as { meta: { idempotency_key: string } }).meta.idempotency_key, (JSON.parse(first!) as { meta: { idempotency_key: string } }).meta.idempotency_key);
  }
});
test('a date that is another one, and what goes with it cannot be read: the new date is shown, and nothing old beside it', async () => {
  const { server, member, elsewhere, press, page, truth } = await somebody(); await elsewhere(NEW_DATE);
  server.upset(DETAILS, 'never'); server.upset('profile/change-limits', 'never'); server.upset('profile/completion', 'never');
  assert.deepEqual([await press(TIME), page(), member.getSnapshot().trouble], [['changed'], [NEW, undefined, undefined, undefined], 'no_answer']);
  await member.refresh(); assert.deepEqual(page(), truth());
});

test('somebody else signs in as the age state is read before a save, a first one or a repeat: nothing of it reaches them, and their own save is another command with their own date', async () => {
  for (const repeat of [false, true]) for (let n = 0; n <= 45; n++) for (const answerFirst of [true, false]) {
    const { server, glow, member, account: { accounts }, intents } = await (async () => { const world = memberWorld(), client = await world.visible(); return { ...world, member: client.member, account: { accounts: client.account } }; })(), at = `${repeat}, ${n}, ${answerFirst}`;
    const second = glow.settled('another@example.invalid'), wait = () => { let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; }); return { hold: async <Answer>(answer: Answer) => { await until; return answer; }, go: () => { go(); } }; };
    if (repeat) { server.upset(DETAILS, 'lost'); assert.equal((await member.save(TIME)).kind, 'unknown'); }
    const reads = wait(), arrives = wait(); server.upset(AGE, reads.hold);
    const pressed = member.save(TIME); await quiet(2);
    server.upset('auth/login', arrives.hold); const left = accounts.signIn('another@example.invalid', 'another password'); await quiet(2);
    const [one, two] = answerFirst ? [reads, arrives] : [arrives, reads];
    one.go(); for (let turn = 0; turn < n; turn++) await Promise.resolve(); two.go();
    const { kind } = await pressed; await left; await quiet();
    assert.ok(kind === 'signed_out' || (kind === 'saved' && answerFirst), `${at}: ${kind}`);
    assert.deepEqual(second.applied, [], at);
    const keys = intents().map(({ meta }) => meta.idempotency_key);
    assert.deepEqual([(await member.save(TIME)).kind, second.applied, second.birth!.input.birth_date, keys.includes(intents().at(-1)!.meta.idempotency_key)], ['saved', ['birth_input'], '1988-08-08', false], at);
  }
});

// -- What the reviews of AC2-A left (N4, N5, N8, and the manager's first) --------------------------

test('signed out while what goes with another date is being read: the press ends so, and nothing of them is held', async () => {
  const { server, client, member, elsewhere } = await somebody(); await elsewhere(NEW_DATE);
  let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; });
  server.upset('profile/completion', async answer => { await until; return answer; });
  const pressed = member.save(TIME); await quiet();
  assert.equal(member.getSnapshot().held.age!.birth_date, NEW, 'the date is there, and the rest is on its way');
  const left = client.account.signOut(); await quiet(); go();
  assert.deepEqual([await pressed, member.getSnapshot().held], [{ kind: 'signed_out' }, {}]); await left;
});
test('the age state before a save is the person\'s own question: it goes out also where the app itself no longer asks', async () => {
  const { server, member, press } = await somebody();
  server.sessions[0]!.access.clear(); server.upset('tokens/refresh', 'never', 'never');
  await member.refresh();
  assert.equal(member.getSnapshot().trouble, 'no_answer');
  assert.deepEqual(await press(TIME), ['saved', BIRTH.date]);
});
test('another detail whose reading fails while an unsure one waits is not saved, and the unsure one is still the same command', async () => {
  const { server, sent, press } = await somebody(3), first = async () => { await press(TIME); return sent().at(-1); };
  server.upset(DETAILS, 'lost'); const waits = await first();
  server.upset(AGE, 'never'); assert.deepEqual(await press({ do: 'birth_input', place_label: 'Elsewhere' }), ['unread']);
  server.upset(AGE, 'never'); assert.deepEqual(await press(TIME), ['unknown']);
  assert.equal(await first(), waits);
});
test('a command that was sent stays after `changed`: with the date back as it was, it goes again as the same one', async () => {
  const { server, sent, press, elsewhere } = await somebody(3);
  server.upset(DETAILS, 'never'); assert.deepEqual(await press(TIME), ['unknown', BIRTH.date]); const first = sent().at(-1);
  await elsewhere(NEW_DATE); assert.deepEqual(await press(TIME), ['changed']);
  await elsewhere({ do: 'adult_check', birth_date: BIRTH.date }); assert.deepEqual(await press(TIME), ['changed']);
  assert.deepEqual([await press(TIME), sent().at(-1)], [['saved', BIRTH.date], first]);
});
test('after `limit` at a date the page has the date, the details, the corrections and who sees the profile as they are now', async () => {
  for (const change of [{ do: 'adult_check', birth_date: '1994-03-04' }, { do: 'birth_input', birth_date: '1994-03-04' }] as const) {
    const { elsewhere, press, page, truth } = await somebody(); await elsewhere(NEW_DATE);
    if (change.do === 'birth_input') assert.equal((await press(change))[0], 'limit'); else { assert.equal((await press(change))[0], 'changed'); await elsewhere(TIME); assert.equal((await press(change))[0], 'limit'); }
    assert.deepEqual(page(), truth(), change.do);
  }
});
test('after `stale_version` at a date the details are read again too: a chart that was being worked out is not said to be so any more', async () => {
  const { glow, account, member, elsewhere, press, page, truth } = await somebody();
  account.birth!.resolution = 'pending'; account.recompute(glow.catalog); await member.refresh(); await elsewhere(NEW_DATE);
  assert.deepEqual([page()[1], (await press({ do: 'adult_check', birth_date: '1994-03-04' }))[0], page()[1], page()], ['pending', 'changed', 'missing', truth()]);
});

// -- The number of corrections left --------------------------------------------------------------

for (const [name, change, path] of [['the date', NEW_DATE, AGE], ['the time', TIME, DETAILS], ['the date among the details', { do: 'birth_input', birth_date: NEW }, DETAILS]] as const) test(`after a save of ${name} whose answer does not tell, the number of corrections left is the server's`, async () => {
  for (const [way, upset] of Object.entries(LOST)) {
    const { server, member, page, truth } = await somebody(); assert.equal(page()[2], 1);
    server.upset(path, upset);
    assert.notEqual((await member.save(change)).kind, 'saved', way);
    assert.deepEqual([page()[2], page()], [0, truth()], way);
  }
});
for (const [name, change, meanwhile] of [['the date', NEW_DATE, NEW_DATE], ['the time', TIME, { do: 'birth_input', place_label: 'Elsewhere' }]] as const) test(`and after \`stale_version\` at ${name}`, async () => {
  const { elsewhere, press, page, truth } = await somebody(); await elsewhere(meanwhile);
  assert.deepEqual([(await press(change))[0], page()[2], page()], ['changed', 0, truth()]);
});

test('the stand-in counts a save on the date held as the server does, by the state of the details held', async () => {
  const saves: readonly (readonly [Save, 0 | 1])[] = [[{ do: 'birth_input' }, 0], [TIME, 1], [{ do: 'birth_input', place_label: 'Elsewhere' }, 1]];
  for (const [resolution, table] of Object.entries(ON_THE_DATE_HELD)) for (const [change, others] of saves) {
    const { account, member } = await somebody(), was = account.birth!; was.resolution = resolution as typeof was.resolution; await member.refresh();
    const outcome = await member.save(change), is = table[others], at = `${resolution}, ${Object.keys(change).join()}`;
    assert.deepEqual([outcome, account.corrections, account.birth!.version - was.version, account.birth!.resolution], [SAVED, is === 'correction' ? 0 : 1, is === 'unchanged' ? 0 : 1, is === 'unchanged' ? resolution : 'pending'], at);
    // With none left, one that takes a correction is refused, and any other is taken.
    const none = await somebody(0); none.account.birth!.resolution = was.resolution; await none.member.refresh();
    assert.equal((await none.member.save(change)).kind, is === 'correction' ? 'limit' : 'saved', `${at}, with none left`);
  }
});
