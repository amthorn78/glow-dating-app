import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Reply } from '../account/testing.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { syntheticSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { OWN, WORDS } from './copy.ts';
import { ROMANCE } from './held.ts';
import { Member as Store, type PageMember, type Saves } from './member.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import { memberWorld, quiet, type Account } from './testing.ts';
import { backTo, meddledWorld, on, page, text, type World as Pages } from './walking.ts';
import { newWay, type View } from './way.ts';

/**
 * A request belongs to the person at the press, and to nobody else (DM-136, P1). Two answers are held back: the one
 * that the first person's press waits for, and the second one's sign-in. One is let go, `n` promises later the other
 * is, for each `n` from 0 to 45 and in both orders. At one of these 91 a store that compares the person after each
 * wait, and nowhere else, sends the first one's change for the second one.
 */
type World = ReturnType<typeof memberWorld>;
type Client = Awaited<ReturnType<World['visible']>>;
type Press = Readonly<{
  /** Whether the first person's profile shows already. */
  shows: boolean;
  /** The path whose answer is held back, and how many answers of that path pass before it. */
  hold: string; after?: number;
  before?: (world: World) => void;
  press: (client: Client) => Promise<{ kind: string }>;
}>;
const SECOND = 'another@example.invalid', NAME: Change & { do: 'profile' } = { do: 'profile', display_name: 'The First' }, AREA: Change & { do: 'area' } = { do: 'area', area_id: '35620' };
/** Holds one answer back until it is let go. */
const gate = () => { let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; }); return { hold: async (answer: Reply) => { await until; return answer; }, go: () => { go(); } }; };
const PRESSES: Record<string, Press> = {
  'a first save of the profile, which reads before it sends': { shows: false, hold: 'api/v1/profile', press: ({ member }) => member.save(NAME) },
  'the new command after `stale_version`': { shows: true, hold: 'profile/completion', before: ({ glow }) => { glow.of().profile!.version += 1; }, press: ({ member }) => member.save(NAME) },
  'a change that waits in the queue': { shows: true, hold: 'profile/visibility', press: ({ member }) => { void member.save({ do: 'visibility', action: 'pause' }); return member.save(AREA); } },
  'step 3': { shows: false, hold: 'profile/completion', press: ({ member }) => member.saveAboutYou({ display_name: 'The First', looking_for: [ROMANCE], gender: ['woman'] }) },
  'the private questions': { shows: true, hold: 'profile/starting-point', press: ({ member }) => member.savePrivateAnswers({ policy_version: 'consent.sensitive_profile.v1', orientation: ['queer'] }) },
  'step 4': { shows: true, hold: 'profile/starting-point', after: 1, press: ({ member }) => member.saveWhomToMeet({ minimum_age: 30, maximum_age: 40, genders: ['woman'] }) },
  'a photo, between its grant and its upload': { shows: true, hold: 'api/v1/media', after: 1, press: ({ member }) => member.addPhoto({ ...syntheticSelection(), selectionId: 'second' }) },
};
const SCHEDULES = Array.from({ length: 46 }, (_, n) => n === 0 ? [[n, true] as const] : [[n, true] as const, [n, false] as const]).flat();

for (const [name, { shows, hold, after = 0, before, press }] of Object.entries(PRESSES)) for (const next of ['with a profile', 'without one', 'nobody'] as const) test(`${name}: nothing of it reaches whoever comes next (${next})`, async () => {
  assert.equal(SCHEDULES.length, 91);
  for (const [n, answerFirst] of SCHEDULES) {
    const world = memberWorld(), { server, glow, intents } = world, client = shows ? await world.visible() : await world.signedIn(), { member, account } = client, at = `${n}, ${answerFirst ? 'the answer first' : 'the person first'}`;
    const second = next === 'with a profile' ? glow.settled(SECOND) : glow.of(SECOND);
    before?.(world); glow.of().applied = [];
    const waits = gate(), arrives = gate(), puts = server.count('photo-upload', 'PUT');
    server.upset(hold, ...Array<(answer: Reply) => Reply>(after).fill(answer => answer), waits.hold);
    const pressed = press(client); await quiet();
    let left: Promise<unknown> = Promise.resolve();
    if (next !== 'nobody') { server.upset('auth/login', arrives.hold); left = account.signIn(SECOND, 'another password'); await quiet(2); }
    const comes = () => { if (next === 'nobody') left = account.signOut(); else arrives.go(); }, steps = answerFirst ? [waits.go, comes] : [comes, waits.go];
    steps[0]!(); for (let turn = 0; turn < n; turn++) await Promise.resolve(); steps[1]!();
    const { kind } = await pressed; await left; await quiet();
    // Whoever left late enough was still there when the last of it was saved.
    if (kind !== 'signed_out') assert.ok(kind === 'saved' && answerFirst, `${at}: ${kind}`);
    assert.deepEqual(second.applied, [], at);
    if (next === 'nobody') { assert.deepEqual([member.getSnapshot().held, member.getSnapshot().where], [{}, null], at); continue; }
    if (hold === 'api/v1/media') assert.ok(server.count('photo-upload', 'PUT') === puts || answerFirst, at);
    // Nothing of the first one's is left to be joined or sent again: the same words from the second are one command of their own.
    const sent = intents(), keys = sent.map(({ meta }) => meta.idempotency_key);
    assert.deepEqual(await member.save(NAME), { kind: 'saved' }, at);
    const [own, ...more] = intents().slice(sent.length);
    assert.deepEqual([more, keys.includes(own!.meta.idempotency_key), second.applied], [[], false, ['profile']], at);
  }
});

// -- The pages' own presses, which can wait for a reading before they save (D4; the review's finding 1) ---------

/** Somebody else who has come as far as the private page, with what stands there still to be answered. */
function atThatPage(glow: Pages['glow']): Account {
  const second = glow.of(SECOND), value = (...value_ids: string[]): OwnFieldValue => ({ version: 1, value_ids, own_words: null, shown: false, choose_again: false });
  second.consent = { version: 1, state: 'accepted', policy_version: glow.catalog.consents.onboarding.policy_version }; second.age = { version: 2, birth_date: '1988-08-08' };
  second.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000802', version: 1, display_name: 'The Second', summary: '', visibility: 'incomplete' }; second.fields = { gender: value('man'), looking_for: value(ROMANCE) };
  return second;
}
type Waiting = Readonly<{ /** The first person, on their page after an answer that was lost. */ begin: () => Promise<Awaited<ReturnType<typeof on>>>; hold: string; press: (member: Store) => Promise<void> }>;
const WAITING: Record<string, Waiting> = {
  '"Change the date", after a lost date': { hold: 'eligibility/adult', press: at.pressNewDate, begin: async () => {
    const world = await on('area', { world: meddledWorld() }), { member, account } = world; account.corrections = 3; backTo(member, 'birth'); await member.read('limits'); at.open(member, 'change_date');
    world.lose('eligibility/adult'); at.edit(member, { new_date: 'March 3, 1994' }); await at.pressNewDate(member); assert.deepEqual([page(member), text(member)], ['change_date', OWN.unknown]); world.answers();
    // What was held before is typed again: the press makes sure of it first.
    at.edit(member, { new_date: 'March 2, 1994' }); return world;
  } },
  'the private page, after a lost consent': { hold: 'consent/sensitive', press: at.pressPrivate, begin: async () => {
    const world = await on('private_questions', { world: meddledWorld() }), { member } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
    world.lose('consent/sensitive'); await at.pressPrivate(member); assert.deepEqual([page(member), text(member)], ['private_questions', OWN.unknown]); world.answers(); return world;
  } },
  // It opens the sheet, and saves nothing itself.
  'step 5, after lost details': { hold: 'birth-input', press: at.pressBirth, begin: async () => {
    const world = await on('area', { world: meddledWorld() }), { member } = world; backTo(member, 'birth'); await member.read(...at.SHOWS.birth!); at.edit(member, { time: '6:40 am' }); await at.pressBirth(member); world.lose('birth-input'); await at.saveBirth(member);
    assert.deepEqual([page(member), text(member)], ['birth', OWN.unknown]); world.answers(); at.edit(member, { time: '4:13:27 am' }); return world;
  } },
};
/** The first person at home, on a page that hangs from their own. */
const athome = async (view: View | null, second = false) => {
  const world = await on('photo', { world: meddledWorld() }), { member, glow } = world; await at.addPhoto(member, syntheticSelection()); await at.pressPhoto(member); if (second) await at.addPhoto(member, { ...syntheticSelection(), selectionId: 'two' }); glow.work(); await member.refresh(); at.goHome(member);
  if (view) { at.openPage(member, view); await member.read(...at.SHOWS[view]!); } return world;
};
const OWN_PRESSES: Record<string, Waiting> = {
  'the consent taken back, which could not be read before': { hold: 'v1/consent', press: at.pressWithdraw, begin: async () => { const world = await athome('your_consent'); at.openSheet(world.member, 'withdraw'); world.meddle.on = method => method === 'GET' ? 'never' : undefined; await world.member.moved('consent'); world.answers(); assert.equal(world.member.getSeen().held.consent, undefined); return world; } },
  'the consent given again, after a lost answer': { hold: 'v1/consent', press: at.pressGive, begin: async () => { const world = await athome('your_consent'), { member } = world; await at.pressWithdraw(member); at.openPage(member, 'your_consent'); at.tick(member); world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressGive(member); assert.equal(text(member), WORDS.saved_unknown); world.answers(); return world; } },
  'a photo that shows, removed beside another one': { hold: 'api/v1/media', press: member => at.askToRemove(member, member.getSeen().held.photos!.items[0]!.asset_id), begin: () => athome('photos', true) },
  'a pause': { hold: 'profile/visibility', press: at.pressPause, begin: () => athome(null) },
  'an answer with own words, after a lost answer': { hold: 'profile/fields', press: own.pressField, begin: async () => { const world = await athome('field_gender'), { member } = world; at.edit(member, { gender: ['man'], words: 'my words', shows: true }); world.lose('profile/fields'); await own.pressField(member); assert.equal(text(member), OWN.unknown); world.answers(); return world; } },
  'whom they see by gender': { hold: 'profile/preferences', press: own.pressSet, begin: async () => { const world = await athome('see_gender'); own.chooseSet(world.member, 'man'); return world; } },
  'the consent for the two private fields, taken back': { hold: 'consent/sensitive', press: own.pressWithdrawPrivate, begin: async () => { const world = await athome('field_orientation'); at.openSheet(world.member, 'withdraw_private'); return world; } },
};
/** The same, as far as step 5. */
function atStep5(glow: Pages['glow']): Account { const second = atThatPage(glow); second.fields.looking_for!.value_ids = ['friendship']; Object.assign(second.preferences, { saved: true, version: 2 }); return second; }
/** Who comes, and what the second of the two steps is: their sign-in, or, where they stand at the page already, what they do there. */
const NEXT: Record<string, Readonly<{ who: (glow: Pages['glow']) => Account | null; stands?: (member: Store) => void; only?: string }>> = {
  'somebody new': { who: glow => glow.of(SECOND) }, 'somebody with a profile': { who: glow => glow.settled(SECOND) }, nobody: { who: () => null },
  'somebody who stands at that page, with a tick and a choice of their own': { who: atThatPage, stands: member => { at.tickPrivate(member); at.edit(member, { orientation: ['straight'] }); }, only: 'consent/sensitive' },
  'somebody who stands at that page, with nothing': { who: atThatPage, stands: member => { void member.refresh(); }, only: 'consent/sensitive' },
  'somebody who stands at that page, with details of their own': { who: atStep5, stands: member => { at.edit(member, { time: '1:02:03 am', precision: 'known', place: 'Their Place' }); }, only: 'birth-input' },
};
// Of the member's own page the two who differ most come next: somebody with a page of their own, and nobody.
for (const [name, { begin, hold, press }] of Object.entries({ ...WAITING, ...OWN_PRESSES })) for (const [next, { who, stands, only }] of Object.entries(NEXT)) if ((!only || only === hold) && !(name in OWN_PRESSES && next === 'somebody new')) test(`${name}: nothing of the press reaches whoever comes next (${next})`, async () => {
  const reached: Record<string, string[]> = {}, meet = (order: string, ...what: string[]) => { reached[order] = [...(reached[order] ?? []), ...what]; };
  for (const [n, answerFirst] of SCHEDULES) {
    const world = await begin(), { member, server, glow, client: { account } } = world, second = who(glow), was = JSON.stringify(second), waits = gate(), arrives = gate(), order = `${n}, ${answerFirst ? 'the answer first' : 'the person first'}`;
    server.upset(hold, waits.hold); const pressed = press(member); await quiet();
    let left: Promise<unknown> = Promise.resolve(); const sent = world.sent().length;
    if (second) { server.upset('auth/login', arrives.hold); left = account.signIn(SECOND, 'another password'); await quiet(2); }
    if (stands) { arrives.go(); await left; await quiet(); assert.deepEqual([page(member), member.getSeen().way.pressing], [hold === 'birth-input' ? 'birth' : 'private_questions', false], order); }
    const comes = () => { if (stands) stands(member); else if (second) arrives.go(); else left = account.signOut(); }, steps = answerFirst ? [waits.go, comes] : [comes, waits.go];
    steps[0]!(); for (let turn = 0; turn < n; turn++) await Promise.resolve(); steps[1]!();
    await pressed; await left; await quiet();
    if (second && JSON.stringify(second) !== was) meet(order, `Glow holds another thing of theirs: ${second.applied.join()}`);
    if (stands && world.sent().length > sent) meet(order, 'a command went out');
    // Their pages remember nothing but what they did there themselves, and what Glow holds of them.
    const { of: _, last, first, shown, typed, ...way } = member.getSeen().way, { of: __, last: ___, first: ____, typed: _____, ...fresh } = newWay(); void [_, __, ___, ____, _____, last, first];
    const own = next.endsWith('a choice of their own') ? { agreed_private: 'consent.sensitive_profile.v1', orientation: ['straight'] } : next.endsWith('details of their own') ? { time: '1:02:03 am', precision: 'known', place: 'Their Place' } : {};
    try { assert.deepEqual([{ said: way.said, at: way.at, check: way.check, passed: way.passed, looking_for: way.looking_for, pressing: way.pressing, done: way.done, opened: way.opened ?? [], sheet: way.sheet ?? null, doubt: way.doubt ?? null, doing: way.doing, removing: way.removing }, typed], [{ ...fresh, done: undefined, opened: [], sheet: null, doubt: null, doing: undefined, removing: undefined }, own]); } catch { meet(order, `remembered: ${JSON.stringify({ ...way, typed })}`); }
    if (JSON.stringify(shown ?? {}).match(/1994|queer|Made Up/)) meet(order, 'shown');
    if (!second && Object.keys(member.getSnapshot().held).length > 0) meet(order, 'held');
  }
  assert.deepEqual(reached, {}, `${Object.keys(reached).length} of ${SCHEDULES.length} orders`);
});

test('with whoever asked gone, nothing is sure: a sign-out has emptied what was in doubt, and that is no answer', async () => {
  for (const next of [SECOND, null]) {
    const world = await WAITING['"Change the date", after a lost date']!.begin(), { member, server, client: { account } } = world, waits = gate(); assert.equal(member.doubts('age'), true);
    server.upset('eligibility/adult', waits.hold); const sure = member.sure('age'); await quiet(); if (next) await account.signIn(next, 'another password'); else await account.signOut();
    waits.go(); assert.deepEqual([await sure, member.doubts('age')], [false, false], String(next));
  }
});
test('the types let no page reach a save but by its press, and a press has each of the store\'s: whoever they are bound to is asked for by none of them', async () => {
  const none: [keyof PageMember & (keyof Saves | 'begin')] extends [never] ? true : false = true, all: [keyof Store & (`save${string}` | `add${string}`)] extends [keyof Saves] ? true : false = true; assert.ok(none && all);
  const { member } = await memberWorld().visible(), { saves } = member.begin(), change = { do: 'area', area_id: '10100' } as const;
  assert.deepEqual(Object.keys(saves).sort(), Object.getOwnPropertyNames(Store.prototype).filter(name => /^(save|add)/.test(name)).sort());
  // @ts-expect-error a page's member saves nothing
  const save: unknown = (member as PageMember).save; assert.equal(typeof save, 'function');
  // @ts-expect-error nor can a press name somebody else
  const given: Parameters<Saves['save']> = [change, undefined, {}]; assert.equal(given.length, 3);
  // Once their person has gone, all of them are over, with nothing asked.
  member.meet({}); const outcomes = [saves.save(change), saves.saveAboutYou({ display_name: 'A', looking_for: [ROMANCE], gender: ['man'] }), saves.savePrivateAnswers({ policy_version: null, orientation: ['queer'] }), saves.saveWhomToMeet({ minimum_age: 18, maximum_age: null, genders: ['man'] }), saves.addPhoto(syntheticSelection())];
  assert.deepEqual(await Promise.all(outcomes), Array(5).fill({ kind: 'signed_out' }));
});

test('a listener that lets the second person in as a reading, a save or an upload is shown: nothing more of the first goes out', async () => {
  const refresh = { access: 'access-token-of-the-second', refresh: 'refresh-token-of-the-second' };
  const shown = { reading: 'a reading', saving: 'a save', uploading: 'an upload' } as const;
  for (const what of ['reading', 'saving', 'uploading'] as const) for (const profile of [true, false]) {
    const { server, glow, visible, sent } = memberWorld(), { member, sessions } = await visible();
    const second = profile ? glow.settled(SECOND) : glow.of(SECOND), was = JSON.stringify(second);
    server.sessions.push({ address: SECOND, refresh: refresh.refresh, access: new Set([refresh.access]), alive: true });
    let begun: Promise<void> | null = null;
    member.subscribe(() => { const state = member.getSnapshot(); if (!begun && (what === 'reading' ? state.reading : what === 'saving' ? state.saving.length > 0 : state.uploading.length > 0)) begun = sessions.begin(refresh, 0); });
    const before = sent().length, asked = server.asked.length, puts = server.count('photo-upload', 'PUT');
    const outcome: string | { kind: string } = await (what === 'reading' ? member.refresh() : what === 'saving' ? member.save(NAME) : member.addPhoto({ ...syntheticSelection(), selectionId: 'second' }));
    assert.ok(begun, shown[what]); await begun; await quiet();
    assert.equal(typeof outcome === 'string' ? outcome : outcome.kind, 'signed_out', shown[what]);
    assert.deepEqual([sent().length - before, server.count('photo-upload', 'PUT') - puts, JSON.stringify(second) === was], [what === 'uploading' ? 1 : 0, 0, true], shown[what]);
    // Not even a reading of the first one's is asked in the second one's name: `begin` asks nothing by itself.
    const theirs = server.asked.slice(asked).filter(({ path, headers }) => path.startsWith('/api/') && !server.sessions[0]!.access.has(headers.Authorization?.slice(7) ?? ''));
    assert.deepEqual(theirs.map(({ path }) => path), [], shown[what]);
    // And the second one's own press joins nothing of the first one's.
    assert.deepEqual(await member.save(NAME), { kind: 'saved' }, shown[what]);
    assert.deepEqual(second.applied, ['profile'], shown[what]);
  }
});

test('the sessions send nothing for anybody but the one who is there, neither a reading nor a command', async () => {
  const { server, sessions } = await (async () => { const world = memberWorld(), client = await world.visible(); return { ...world, ...client }; })();
  let person: object | null = null; const told = sessions.onPerson; sessions.onPerson = next => { told(next); person = next; };
  await sessions.begin({ access: 'access-token-of-the-second', refresh: 'refresh-token-of-the-second' }, 0);
  const first = person!, before = server.asked.length, intent = { operation: 'area', meta: { idempotency_key: 'k1', expected_version: 1 }, area_id: '10100' } as const;
  server.sessions.push({ address: SECOND, refresh: 'refresh-token-of-the-third', access: new Set(['access-token-of-the-third-one']), alive: true });
  await sessions.begin({ access: 'access-token-of-the-third-one', refresh: 'refresh-token-of-the-third' }, 0);
  for (const nobody of [first, null, {}]) assert.deepEqual([await sessions.ask('completion', 'person', nobody), await sessions.command(intent, 'person', nobody)], Array(2).fill({ kind: 'signed_out' }));
  assert.equal(server.asked.slice(before).filter(({ path }) => path.startsWith('/api/')).length, 0);
  server.upset('profile/area', ANSWERS.error(409, 'stale_version'));
  assert.equal((await sessions.command(intent, 'person', person)).kind, 'refused');
});
