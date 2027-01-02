import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Reply } from '../account/testing.ts';
import type { CategoryPriorities, DiscoveryCategory, PrioritiesIntent } from '../contracts/generated/gapp-api-v1.ts';
import { theTen, type Change } from './change.ts';
import { CATEGORIES, ROMANCE } from './held.ts';
import { memberWorld, quiet, type Account } from './testing.ts';
import { meddledWorld } from './walking.ts';

/**
 * Your resonance (AC3's brief, D9; AC3-B's check 3): one change for all ten and the number one, by the store's rules on versions, repeats and doubts.
 * A row that nobody touched goes out as the server holds it. The outcome tells a day's limit, with the time of the next change, from every other refusal.
 */
type Save = Change & { do: 'priorities' };
const SAVED = { kind: 'saved' }, CHANGED = { kind: 'changed', gone: [] }, UNKNOWN = { kind: 'unknown' }, TOMORROW = '2026-12-28T00:00:00Z';
/** All ten, each at 50 with no level, but for those named: how much it matters, and how much of it they would like. */
const ten = (rows: Partial<Record<DiscoveryCategory, readonly [number, number | null]>> = {}): CategoryPriorities => Object.fromEntries(CATEGORIES.map(name => [name, { importance: rows[name]?.[0] ?? 50, level: rows[name]?.[1] ?? null }])) as unknown as CategoryPriorities;
/** What they hold as their own: harmony first, and two rows whose values lie between two of the page's steps. */
const OWN = { harmony: [90, null], heat: [37, 12], comfort: [63, 88] } as const;
const theirs = (account: Account, rows: Parameters<typeof ten>[0] = OWN, number_one: DiscoveryCategory = 'harmony') => { account.priorities = { ten: ten(rows), number_one }; account.preferences.version += 1; };
const once = (method: string, path: string, upset: 'never' | 'lost' | Reply | (() => void)) => { let done = false; return (asked: string, to: string) => { if (done || asked !== method || to !== path) return undefined; done = true; if (typeof upset === 'function') { upset(); return undefined; } return upset; }; };
/** A member whose profile shows, with what another phone arranged before the page opened, and the page's own reading. */
async function open(arrange: (account: Account) => void = theirs) {
  const world = meddledWorld(), { member } = await world.visible(), account = world.glow.of();
  arrange(account); await member.read('priorities'); await quiet();
  const from = world.sent().length, commands = () => world.sent().slice(from), intents = () => commands().map(text => JSON.parse(text) as PrioritiesIntent);
  const held = () => member.getSnapshot().held.priorities!;
  return { ...world, member, account, commands, intents, held };
}
const DRIVE: Save = { do: 'priorities', rows: { drive: { importance: 75, level: 50 }, comfort: { level: null } } };
const AFTER = { ...OWN, comfort: [63, null], drive: [75, 50] } as const;

test('one change for all ten and the number one: what was touched goes as it was set, and every other row as the server holds it, also where its value lies between two steps', async () => {
  const { member, account, intents, commands, held } = await open(), { version } = held();
  assert.deepEqual([held().priorities, held().number_one, held().changes], [ten(OWN), 'harmony', { changes_left: 10, next_change_at: null }]);
  assert.deepEqual(await member.save(DRIVE), SAVED);
  const [sent] = intents();
  assert.deepEqual([intents().length, sent!.operation, sent!.number_one, sent!.priorities, sent!.meta.expected_version], [1, 'priorities', 'harmony', ten(AFTER), version]);
  assert.deepEqual([account.priorities, held().priorities, held().version, held().changes.changes_left], [{ ten: ten(AFTER), number_one: 'harmony' }, ten(AFTER), version + 1, 9]);
  // The number one alone, and one value of a row alone: the other one of that row stays as it is held.
  assert.deepEqual(await member.save({ do: 'priorities', number_one: 'drive', rows: { drive: { importance: 95 } } }), SAVED);
  assert.deepEqual([intents()[1]!.number_one, intents()[1]!.priorities, account.priorities!.number_one], ['drive', ten({ ...AFTER, drive: [95, 50] }), 'drive']);
  // What shares the preferences' version is read again after it, so the next save of the ages needs no second try.
  const before = commands().length;
  assert.deepEqual([await member.save({ do: 'filters', minimum_age: 30, maximum_age: null }), commands().length - before, member.getSnapshot().held.start!.priorities_from], [SAVED, 1, null]);
});

test('the store never sends the set that clears them: with nothing held of their own, the ten are those that Glow holds for them', async () => {
  const { member, intents, held, account } = await open(() => undefined);
  // Their ten are the starting points of their first answer, and Glow says so.
  assert.deepEqual([held().number_one, member.getSnapshot().held.start!.priorities_from, account.priorities], ['harmony', ROMANCE, null]);
  assert.deepEqual(await member.save({ do: 'priorities', rows: { heat: { importance: 40 } } }), SAVED);
  assert.deepEqual([intents()[0]!.priorities, intents()[0]!.number_one, account.priorities], [ten({ heat: [40, null] }), 'harmony', { ten: ten({ heat: [40, null] }), number_one: 'harmony' }]);
  // From here on they are the member's own, and the starting point is read again with them.
  assert.equal(member.getSnapshot().held.start!.priorities_from, null);
  assert.deepEqual(theTen({ do: 'priorities', rows: { heat: { level: 7 } } }, undefined).heat, { importance: 0, level: 7 });
});

test('its answer is lost: the same press is the same command, with its key and its bytes, and it takes effect once, whether the first one had arrived or not', async () => {
  for (const arrived of [false, true]) {
    const { member, account, commands, meddle, lose, answers } = await open();
    if (arrived) lose('profile/priorities', false); else meddle.on = once('POST', 'profile/priorities', 'never');
    assert.deepEqual([await member.save(DRIVE), account.priorityChanges], [UNKNOWN, arrived ? 1 : 0], String(arrived));
    answers();
    assert.deepEqual([await member.save(DRIVE), commands().length, commands()[0] === commands()[1], account.priorityChanges, account.priorities!.ten], [SAVED, 2, true, 1, ten(AFTER)], String(arrived));
    // Asked for once more after that, with all of it held as asked, it is the same set again: Glow takes it, and it uses no change of the day.
    const { version } = account.preferences;
    assert.deepEqual([await member.save(DRIVE), commands().length, new Set(commands()).size, account.priorityChanges, account.preferences.version], [SAVED, 3, 2, 1, version], String(arrived));
  }
});

test('the day\'s limit is told from every other refusal, with the time of the next change; and nothing is written', async () => {
  const limited = await open(account => { theirs(account); account.priorityChanges = 10; });
  assert.deepEqual([await limited.member.save(DRIVE), limited.held().changes, limited.account.priorities!.ten], [{ kind: 'limit', next: TOMORROW }, { changes_left: 0, next_change_at: TOMORROW }, ten(OWN)]);
  // The last one of the day is taken, and the read says when the next is possible.
  const last = await open(account => { theirs(account); account.priorityChanges = 9; });
  assert.deepEqual([await last.member.save(DRIVE), last.held().changes], [SAVED, { changes_left: 0, next_change_at: TOMORROW }]);
  for (const [reply, outcome] of [
    [ANSWERS.error(409, 'state_conflict'), { kind: 'conflict' }], [ANSWERS.error(404, 'not_found'), { kind: 'conflict' }], [ANSWERS.error(403, 'forbidden'), { kind: 'not_allowed', why: null }],
    [ANSWERS.error(409, 'idempotency_conflict'), { kind: 'fault' }], [ANSWERS.error(409, 'policy_unresolved'), { kind: 'unavailable' }], [ANSWERS.error(503, 'provider_unavailable', true), { kind: 'unavailable' }],
  ] as const) {
    const { member, meddle, account, commands } = await open(); meddle.on = once('POST', 'profile/priorities', reply);
    assert.deepEqual([await member.save(DRIVE), account.priorities!.ten, commands().length], [outcome, ten(OWN), 1], reply.status.toString());
  }
});

test('a set that Glow refuses for its number one says which rule it broke: none, at 0, or below another; and it is no limit', async () => {
  const { member, account, intents } = await open();
  assert.deepEqual(await member.save({ do: 'priorities', rows: { harmony: { importance: 0 } } }), { kind: 'invalid', why: 'number_one_at_zero' });
  assert.deepEqual(await member.save({ do: 'priorities', rows: { heat: { importance: 91 } } }), { kind: 'invalid', why: 'number_one_below' });
  assert.deepEqual(await member.save({ do: 'priorities', number_one: 'comfort', rows: {} }), { kind: 'invalid', why: 'number_one_below' });
  assert.deepEqual([account.priorities!.ten, account.priorityChanges, intents().length], [ten(OWN), 0, 3]);
  // Somebody who holds no number one, and gives none: the ten still go, and never the set that clears them.
  const none = await open(account => { account.fields = { gender: account.fields.gender! }; });
  assert.deepEqual([none.held().number_one, await none.member.save({ do: 'priorities', rows: { heat: { importance: 60 } } })], [null, { kind: 'invalid', why: 'no_number_one' }]);
  assert.deepEqual([none.intents()[0]!.number_one, none.intents()[0]!.priorities], [null, ten({ heat: [60, null] })]);
});

test('a version that moved elsewhere: the change goes once more by itself where nothing that was touched has changed, with every other row as the server holds it by then; a touched one that was changed elsewhere is not written over', async () => {
  // The ages were saved on another phone: they share the version, and nothing of the priorities is another.
  const ages = await open(); ages.meddle.on = once('POST', 'profile/priorities', () => { ages.account.preferences.minimum_age = 33; ages.account.preferences.version += 1; });
  assert.deepEqual([await ages.member.save(DRIVE), ages.commands().length, new Set(ages.commands()).size, ages.account.priorities!.ten, ages.account.priorityChanges], [SAVED, 2, 2, ten(AFTER), 1]);
  // A row that nobody touched here was set elsewhere: it goes as the server holds it now, and is not written over.
  const other = await open(); other.meddle.on = once('POST', 'profile/priorities', () => theirs(other.account, { ...OWN, heat: [41, 3] }));
  assert.deepEqual([await other.member.save(DRIVE), other.intents().map(({ priorities }) => priorities!.heat), other.account.priorities!.ten], [SAVED, [{ importance: 37, level: 12 }, { importance: 41, level: 3 }], ten({ ...AFTER, heat: [41, 3] })]);
  // A row that was touched here, and the number one where it was: nothing more goes out.
  for (const [change, elsewhere, stays] of [
    [DRIVE, { ...OWN, drive: [20, null] }, 'harmony'], [DRIVE, { ...OWN, comfort: [63, 10] }, 'harmony'],
    [{ do: 'priorities', number_one: 'comfort', rows: { comfort: { importance: 95 } } }, { ...OWN, heat: [90, 12] }, 'heat'],
  ] as const) {
    const { member, meddle, account, commands } = await open(); meddle.on = once('POST', 'profile/priorities', () => theirs(account, elsewhere, stays));
    assert.deepEqual([await member.save(change), commands().length, account.priorities, member.getSnapshot().held.priorities!.priorities], [CHANGED, 1, { ten: ten(elsewhere), number_one: stays }, ten(elsewhere)], JSON.stringify(elsewhere));
  }
});

test('lost, and then changed by somebody else before the repeat: it had arrived, and Glow answers with what it holds now; or it had not, and is refused for its version: neither is called saved, and nothing is written over', async () => {
  for (const arrived of [true, false]) for (const touched of [true, false]) {
    const { member, account, commands, meddle, lose, answers } = await open(), elsewhere = touched ? { ...OWN, drive: [20, null] } as const : { ...OWN, balance: [11, 1] } as const, at = `${arrived ? 'arrived' : 'never arrived'}, ${touched ? 'a touched row' : 'another row'}`;
    if (arrived) lose('profile/priorities', false); else meddle.on = once('POST', 'profile/priorities', 'never');
    assert.deepEqual(await member.save(DRIVE), UNKNOWN, at);
    answers(); theirs(account, elsewhere);
    const again = await member.save(DRIVE), [first, second, ...more] = commands();
    // Where it never arrived and only another row is another, it goes once more by itself, with that row as the server holds it: that is no news of what they asked for.
    if (!arrived && !touched) { assert.deepEqual([again, more.length, first === second, account.priorities!.ten], [SAVED, 1, true, ten({ ...AFTER, balance: [11, 1] })], at); continue; }
    assert.deepEqual([again, more, first === second, account.priorities!.ten], [CHANGED, [], true, ten(elsewhere)], at);
  }
});

// -- Two people on one phone -------------------------------------------------------------------------------

const SECOND = 'another@example.invalid';
const gate = () => { let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; }); return { hold: async (answer: Reply) => { await until; return answer; }, go: () => { go(); } }; };
const SCHEDULES = Array.from({ length: 46 }, (_, n) => n === 0 ? [[n, true] as const] : [[n, true] as const, [n, false] as const]).flat();
for (const [name, after] of [['the reading before it', 0], ['the command, on its way', 1], ['what is read again after it', 2]] as const) for (const next of ['with a profile', 'nobody'] as const) test(`the priorities, ${name}: nothing of it reaches whoever comes next (${next})`, async () => {
  for (const [n, answerFirst] of SCHEDULES) {
    const world = memberWorld(), { server, glow, intents } = world, client = await world.visible(), { member, account } = client, at = `${n}, ${answerFirst ? 'the answer first' : 'the person first'}`, second = next === 'nobody' ? null : glow.settled(SECOND);
    theirs(glow.of()); glow.of().applied = [];
    const waits = gate(), arrives = gate();
    // The store reads the priorities before it makes the command from them, sends it, and reads what shares its version again.
    server.upset(after === 2 ? 'profile/starting-point' : 'profile/priorities', ...Array<(answer: Reply) => Reply>(after === 2 ? 0 : after).fill(answer => answer), waits.hold);
    const pressed = member.save(DRIVE); await quiet();
    let left: Promise<unknown> = Promise.resolve();
    if (second) { server.upset('auth/login', arrives.hold); left = account.signIn(SECOND, 'another password'); await quiet(2); }
    const comes = () => { if (second) arrives.go(); else left = account.signOut(); }, steps = answerFirst ? [waits.go, comes] : [comes, waits.go];
    steps[0]!(); for (let turn = 0; turn < n; turn++) await Promise.resolve(); steps[1]!();
    const { kind } = await pressed; await left; await quiet();
    if (kind !== 'signed_out') assert.ok(kind === 'saved' && answerFirst, `${at}: ${kind}`);
    if (!second) { assert.deepEqual([member.getSnapshot().held, member.getSnapshot().where], [{}, null], at); continue; }
    // Nothing of the first one's went out for the second, and the same change from them is one command of their own, made from what Glow holds of them.
    const sent = intents(), keys = sent.map(({ meta }) => meta.idempotency_key);
    assert.deepEqual([second.applied, second.priorities], [[], null], at);
    assert.deepEqual(await member.save({ ...DRIVE, number_one: 'drive' }), SAVED, at);
    const more = intents().slice(sent.length) as PrioritiesIntent[];
    assert.deepEqual([more.length, keys.includes(more[0]!.meta.idempotency_key), more[0]!.number_one, more[0]!.priorities, second.applied], [1, false, 'drive', ten({ drive: [75, 50] }), ['priorities']], at);
  }
});
