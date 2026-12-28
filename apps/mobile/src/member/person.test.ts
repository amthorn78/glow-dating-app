import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { ANSWERS, type Reply } from '../account/testing.ts';
import { syntheticSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { ROMANCE } from './held.ts';
import type { PageMember, Saves } from './member.ts';
import * as at from './press.ts';
import { memberWorld, quiet, type Account } from './testing.ts';
import { backTo, meddledWorld, on, page, PRESS, text } from './walking.ts';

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

// -- The pages' own presses -----------------------------------------------------------------------

/**
 * A press belongs to whoever made it, also after it has waited for a reading (D4). An answer was lost, so the next press reads first; the
 * first person leaves while that runs. Beside the 91 orders one more: the next one has stood on a page of theirs for a while by then.
 */
const ORDERS = [...SCHEDULES, [Infinity, false] as const];
/** Somebody who stands at the private questions, with none answered. */
const atTheQuestions = (account: Account): Account => {
  const value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false });
  account.consent = { version: 1, state: 'accepted', policy_version: 'consent.onboarding.v1' }; account.age = { version: 2, birth_date: '1988-08-08' }; account.fields = { gender: value('man'), looking_for: value(ROMANCE) };
  account.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000802', version: 2, display_name: 'The Second', summary: '', visibility: 'incomplete' };
  return account;
};
/** ... or at step 5, on the very details of the first person, for which no chart came out: a second account of the same one. */
const atStepFive = (account: Account) => { account.preferences.saved = true; account.age.birth_date = '1994-03-02'; account.birth = { input_id: '00000000-0000-4000-8000-000000000902', version: 1, resolution: 'unavailable', input: { birth_date: '1994-03-02', local_time: '04:13:27', time_precision: 'known', place_label: 'Synthetic Place', timezone_name: null, timezone_provenance: null } }; };
const WAITS = {
  '"Change the date", after a lost date': { path: 'eligibility/adult', begin: async () => {
    const world = await on('area', { world: meddledWorld() }), { member } = world; backTo(member, 'birth'); await member.read('limits', 'age'); at.open(member, 'change_date');
    world.lose('eligibility/adult'); at.edit(member, { new_date: 'March 3, 1994' }); await at.pressNewDate(member); assert.equal(page(member), 'change_date');
    // The first date is typed once more: the page takes it for held, so the press asks.
    world.answers(); at.edit(member, { new_date: 'March 2, 1994' }); return { ...world, press: () => at.pressNewDate(member) };
  } },
  'the private page, after a lost consent': { path: 'consent/sensitive', begin: async () => {
    const world = await on('private_questions', { world: meddledWorld() }), { member } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
    world.lose('consent/sensitive'); await at.pressPrivate(member); assert.equal(page(member), 'private_questions'); world.answers(); return { ...world, press: () => at.pressPrivate(member) };
  } },
  // It saves nothing by itself: what it could do to the next one is to open the sheet of their own details, or to lead them on.
  'step 5, after lost details': { path: 'birth-input', begin: async () => {
    const world = await on('area', { world: meddledWorld() }), { member } = world; backTo(member, 'birth'); await member.read('birth', 'age', 'limits'); at.edit(member, { time: '6:40 am' });
    world.lose('birth-input'); await PRESS.birth(member); assert.equal(page(member), 'birth');
    // The first time is typed once more: the page takes it for held, so the press asks.
    world.answers(); at.edit(member, { time: '4:13:27 am' }); return { ...world, press: () => at.pressBirth(member) };
  } },
} as const;
type Next = 'somebody new' | 'somebody with a profile' | 'nobody' | 'somebody who stands at that page, with a tick and a choice of their own' | 'somebody who stands at that page, with nothing' | 'somebody who stands at that page, with details of their own typed';
const NEXT: readonly Next[] = ['somebody new', 'somebody with a profile', 'nobody'], THERE: readonly Next[] = ['somebody who stands at that page, with a tick and a choice of their own', 'somebody who stands at that page, with nothing'], FIVE: Next = 'somebody who stands at that page, with details of their own typed';
for (const [name, { path, begin }] of Object.entries(WAITS)) for (const next of [...NEXT, ...(name.startsWith('the private') ? THERE : name.startsWith('step 5') ? [FIVE] : [])]) test(`${name}: the person leaves while the press reads, and nothing of it reaches ${next}`, async () => {
  assert.equal(ORDERS.length, 92); const reached: string[] = [];
  for (const [n, answerFirst] of ORDERS) {
    const { server, glow, member, client: { account }, intents, press } = await begin(), order = `${n}, ${answerFirst ? 'the answer first' : 'the person first'}`, first = member.getSeen().way.of;
    const second: Account = next === 'somebody with a profile' ? glow.settled(SECOND) : THERE.includes(next) || next === FIVE ? atTheQuestions(glow.of(SECOND)) : glow.of(SECOND); if (next === FIVE) atStepFive(second); const was = JSON.stringify(second);
    // They tick the box and choose as soon as the page is theirs, and press nothing.
    const chooses = next === THERE[0], theirs = () => { const { way } = member.getSeen(); return way.of !== first && page(member) === 'private_questions' && !!member.getSeen().held.catalog; };
    if (chooses) member.subscribe(() => { if (theirs() && member.getSeen().way.typed.orientation === undefined) { at.edit(member, { orientation: ['straight'] }); at.tickPrivate(member); } });
    const own = chooses ? { orientation: ['straight'], agreed_private: 'consent.sensitive_profile.v1' } : next === FIVE ? { time: '9:00 am', precision: 'known', place: 'Theirs' } as const : {};
    if (next === FIVE) member.subscribe(() => { const { way, held } = member.getSeen(); if (way.of !== first && page(member) === 'birth' && held.age && way.typed.time === undefined) at.edit(member, own); });
    const waits = gate(), arrives = gate(), sent = intents().length; server.upset(path, waits.hold);
    const pressed = press(); await quiet(2); let left: Promise<unknown> = Promise.resolve();
    if (next !== 'nobody') { server.upset('auth/login', arrives.hold); left = account.signIn(SECOND, 'another password'); await quiet(2); }
    const comes = () => { if (next === 'nobody') left = account.signOut(); else arrives.go(); }, steps = answerFirst ? [waits.go, comes] : [comes, waits.go];
    steps[0]!(); if (n === Infinity) await quiet(); else for (let turn = 0; turn < n; turn++) await Promise.resolve(); steps[1]!();
    await pressed; await left; await quiet();
    const { of, at: to, passed, typed, looking_for, pressing, asks = false, check } = member.getSeen().way; assert.notEqual(of, first, order);
    // Whoever left late enough was still there when the last of it was saved.
    if (JSON.stringify(second) !== was || (!answerFirst && intents().length !== sent) || JSON.stringify([to, passed, typed, text(member), looking_for, pressing, asks, check]) !== JSON.stringify([null, false, own, null, null, false, false, null])) { reached.push(`${order}: [${second.applied.join()}] ${JSON.stringify([to, passed, typed, text(member), asks, check])}`); continue; }
    if (next === FIVE) assert.equal(page(member), 'birth', order);
    if (!THERE.includes(next)) continue;
    assert.equal(page(member), 'private_questions', order);
    if (chooses) { await at.pressPrivate(member); assert.deepEqual([page(member), second.applied], ['whom_to_meet', ['sensitive_consent', 'orientation']], order); }
  }
  assert.deepEqual(reached, [], `${reached.length} of ${ORDERS.length} orders`);
});
test('"sure" is said to whoever asked, and to nobody who comes after them: a sign-out empties what was in doubt too', async () => {
  for (const next of ['stays', 'somebody new', 'nobody'] as const) {
    const world = await on('photo', { world: meddledWorld() }), { member, server, client: { account } } = world, waits = gate(); backTo(member, 'area'); at.edit(member, { area: '10180' });
    world.lose('profile/area'); await PRESS.area(member); assert.equal(member.doubts('area'), true); world.answers();
    server.upset('profile/area', waits.hold); const asked = member.sure('area'); await quiet(2);
    if (next !== 'stays') await (next === 'nobody' ? account.signOut() : account.signIn(SECOND, 'another password'));
    waits.go(); assert.deepEqual([await asked, member.doubts('area')], [next === 'stays', false], next);
  }
});
test('saves are for whoever made the press: asked for of anybody else\'s way, or used after a sign-out, they send nothing', async () => {
  const { member, client: { account }, intents, glow } = await on('area', { world: meddledWorld() }), saves = member.savesOf(member.getSeen().way.of), start = intents().length;
  await account.signIn(SECOND, 'another password'); await quiet();
  for (const each of [saves, member.savesOf({})]) assert.deepEqual(await Promise.all([each.save(AREA), each.saveAboutYou({ display_name: 'The First', looking_for: [ROMANCE], gender: ['woman'] }), each.savePrivateAnswers({ policy_version: null, orientation: ['queer'] }), each.saveWhomToMeet({ minimum_age: 18, maximum_age: null, genders: ['all'] }), each.addPhoto(syntheticSelection())]), Array(5).fill({ kind: 'signed_out' }));
  assert.deepEqual([intents().length, glow.of(SECOND).applied], [start, []]);
});
test('no page can send anything but by its press: its store has no save by its type, and the pages take the whole store at one place each', async () => {
  // The types are held by `npm run typecheck`: each line fails there once a page's store gains what it names.
  const each = (store: PageMember): unknown[] => [
    // @ts-expect-error -- a page's store has no `save`
    store.save,
    // @ts-expect-error -- nor `saveAboutYou`
    store.saveAboutYou,
    // @ts-expect-error -- nor `savePrivateAnswers`
    store.savePrivateAnswers,
    // @ts-expect-error -- nor `saveWhomToMeet`
    store.saveWhomToMeet,
    // @ts-expect-error -- nor `addPhoto`
    store.addPhoto,
    // @ts-expect-error -- nor what hands them out
    store.savesOf,
  ];
  const whole: keyof Saves = 'save'; assert.deepEqual([each({} as PageMember).length, whole], [6, 'save']);
  const [press, screens, parts] = await Promise.all(['press.ts', 'screens.tsx', 'parts.tsx'].map(name => readFile(new URL(name, import.meta.url), 'utf8'))) as [string, string, string], count = (text: string, found: RegExp) => text.match(found)?.length ?? 0;
  assert.deepEqual([count(press, /savesOf\(/g), count(press, /\bStore\b/g), count(screens, /useMember\(\)/g), count(screens, /savesOf|Saves/g), count(parts, /useMember|savesOf|Saves/g)], [1, 2, 1, 0, 0]);
  assert.match(screens, /member, seen \}: Omit<Props, 'frame'> = useMember\(\)/);
});
