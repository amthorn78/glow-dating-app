import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Reply } from '../account/testing.ts';
import { ALL, NOT_STATED, ROMANCE, type Held, type Thing } from './held.ts';
import { memberWorld, quiet, walk } from './testing.ts';

/** What is held when answers come from two moments, or show that something held is old (DM-136, BW5; M1, F5, F6). */
const PRIVATE = 'consent.sensitive_profile.v1', V2 = { policy_version: 'consent.onboarding.v2', text: 'A new text.' };
const count = ({ server }: Pick<ReturnType<typeof memberWorld>, 'server'>, path: string) => server.asked.filter(request => request.method === 'GET' && request.path.endsWith(path)).length;
/** Requests to these paths arrive only after all others, and after this has happened. */
const later = ({ server }: ReturnType<typeof memberWorld>) => {
  const real = server.fetch, late = { paths: [] as string[], then: () => undefined as void };
  Object.assign(server, { fetch: async (url: string, init: RequestInit) => { if (init.method === 'GET' && late.paths.some(path => url.endsWith(path))) { await quiet(2); late.then(); late.then = () => undefined; } return real(url, init); } });
  return late;
};

/** Each of the two that the worker brings, alone and both, by the paths of what shows them. */
const BRINGS = { 'the photo': ['api/v1/media'], 'the chart': ['api/v1/birth-input'], 'both': ['api/v1/media', 'api/v1/birth-input'] } as const;
for (const [what, paths] of Object.entries(BRINGS)) for (const order of ['completion first', 'completion last'] as const) test(`the worker brings ${what} between two answers of one reading, ${order}: at a start and on the waiting page no step opens, and it ends at what is so`, async () => {
  for (const when of ['a start', 'the waiting page'] as const) {
    const world = memberWorld(), late = later(world), { glow, clock, signedIn, open } = world, first = await signedIn();
    await walk(first.member);
    const account = glow.of();
    // What the worker does not bring in this case was there before.
    if (what === 'the photo') { account.birth!.resolution = 'resolved'; }
    if (what === 'the chart') { Object.assign(account.photos[0]!, { state: 'approved', version: 4, approved_delivery_ref: 'delivery' }); account.moves += 2; }
    await first.member.refresh();
    assert.equal(first.member.getSnapshot().where!.opens, 'waiting');
    let client = first;
    const steps: unknown[] = [], listen = () => { client.member.subscribe(() => { const { where } = client.member.getSnapshot(); if (where) steps.push(where.open); }); };
    late.paths = order === 'completion last' ? ['profile/completion'] : [...paths]; late.then = () => { glow.work(); };
    if (when === 'a start') client = await open(); else { listen(); client.member.wait(); clock.move(2_000); }
    await quiet(30);
    const { where, held } = client.member.getSnapshot();
    assert.deepEqual([where!.opens, where!.open, where!.shown, where!.missing, held.photos!.items[0]!.state, held.birth!.resolution], ['own', null, 'shown', [], 'approved', 'resolved'], when);
    assert.ok(steps.every(open => open === null), when);
  }
});

test('answers that still differ once they were read again count as Glow\'s own work: no step opens, and the waiting page asks again by itself', async () => {
  for (const [thing, missing] of [['photo', ['photo']], ['chart', ['chart']], ['photo and chart', ['photo', 'chart']]] as const) {
    const world = memberWorld(), { server, clock, visible } = world, { member } = await visible();
    const behind = (answer: Reply): Reply => ({ status: 200, body: { ...answer.body as object, data: { kind: 'own_completion', visibility: 'incomplete', missing } } }), before = count(world, 'profile/completion');
    server.upset('profile/completion', behind, behind);
    await member.refresh();
    const { where } = member.getSnapshot();
    assert.deepEqual([where!.opens, where!.open, where!.glows, count(world, 'profile/completion') - before], ['waiting', null, [...missing], 2], thing);
    member.wait(); clock.move(2_000); await quiet();
    assert.deepEqual([member.getSnapshot().where!.opens, member.getSnapshot().where!.shown], ['own', 'shown'], thing);
  }
});
test('answers that agree are read once', async () => {
  const world = memberWorld(), { member } = await world.visible(), before = world.server.asked.length;
  await member.refresh();
  const asked = world.server.asked.slice(before).map(({ path }) => path);
  assert.equal(new Set(asked).size, asked.length);
});

test('after `forbidden` because of a new private text, the new text is held at once, and the next save says what stands in the way', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of();
  account.sensitive = { version: 1, state: 'accepted', policy_version: PRIVATE }; account.sets.orientation = ['queer'];
  await member.refresh(); await member.read('preferences', 'catalog', 'fields', 'sensitive');
  glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' };
  const change = { do: 'preferences', sets: { gender: ['woman'] } } as const, before = intents().length;
  assert.deepEqual([await member.save(change), member.getSnapshot().held.catalog!.consents.sensitive_profile.text], [{ kind: 'not_allowed', why: 'no_private_consent' }, 'New.']);
  assert.deepEqual([await member.save(change), intents().length], [{ kind: 'in_the_way', sets: [{ field: 'orientation', why: 'consent', values: ['queer'] }] }, before + 1]);
});
test('and after a `forbidden` because of a new onboarding text', async () => {
  const { glow, visible } = memberWorld(), { member } = await visible();
  glow.catalog.consents.onboarding = V2; glow.of().consent!.state = 'withdrawn';
  assert.deepEqual([await member.save({ do: 'birth_input', place_label: 'Elsewhere' }), member.getSnapshot().held.catalog!.consents.onboarding], [{ kind: 'not_allowed', why: 'no_consent' }, V2]);
});

test('a saved change that finds the onboarding consent missing has the consent and its present text read; so has one whose answer was lost', async () => {
  for (const lost of [false, true]) for (const why of ['a new text', 'taken back elsewhere'] as const) {
    const world = memberWorld(), { server, glow, visible } = world, { member } = await visible(), account = glow.of();
    if (why === 'a new text') glow.catalog.consents.onboarding = V2; else { account.consent = { ...account.consent!, version: 2, state: 'withdrawn' }; }
    if (lost) { await member.read('area'); server.upset('profile/area', 'lost'); }
    assert.equal((await member.save({ do: 'area', area_id: '10100' })).kind, lost ? 'unknown' : 'saved');
    const { held, where } = member.getSnapshot();
    assert.deepEqual([where!.missing, held.catalog!.consents.onboarding.text === V2.text, held.consent!.state], [['consent'], why === 'a new text', why === 'a new text' ? 'accepted' : 'withdrawn'], `${why}, ${lost}`);
    assert.equal(where!.shown, why === 'a new text' ? 'unsaid' : 'not_shown');
    // Once it is known, no later change asks for them again.
    const before = count(world, 'profile/catalog');
    await member.save({ do: 'area', area_id: '10180' });
    assert.equal(count(world, 'profile/catalog'), before);
  }
});

test('a reading that finds another private consent has the fields, the limits and the "show me" sets read again', async () => {
  for (const by of ['refresh', 'read'] as const) {
    const { glow, visible } = memberWorld(), { member } = await visible(), account = glow.of();
    assert.equal((await member.savePrivateAnswers({ policy_version: PRIVATE, orientation: ['queer'] })).kind, 'saved');
    assert.equal((await member.save({ do: 'preferences', sets: { orientation: ['queer'] } })).kind, 'saved');
    await member.refresh();
    const was = member.getSnapshot().held;
    // Taken back on another phone.
    account.sensitive = { ...account.sensitive!, version: 2, state: 'withdrawn' }; account.sets.orientation = [ALL]; account.preferences.version += 1; account.fields.orientation = { version: 2, value_ids: [NOT_STATED], own_words: null, shown: false, choose_again: false }; account.limits.orientation = { changes_left: 1, next_change_at: null };
    if (by === 'refresh') await member.refresh(); else await member.read('sensitive');
    const { held } = member.getSnapshot(), set = ({ preferences }: Held) => preferences!.selections.find(({ dimension }) => dimension === 'orientation')!.accepted_option_ids;
    assert.deepEqual([set(was), was.fields!.orientation.value_ids, was.limits!.orientation.changes_left], [['queer'], ['queer'], 2]);
    assert.deepEqual([held.sensitive!.state, set(held), held.fields!.orientation.value_ids, held.limits!.orientation.changes_left, held.filters!.version, held.start!.version], ['withdrawn', [ALL], [NOT_STATED], 1, account.preferences.version, account.preferences.version], by);
  }
});

test('the sign that something could not be read goes only once that thing has been read, and asking again reads that thing too', async () => {
  const { server, visible } = memberWorld(), { member } = await visible(), trouble = () => member.getSnapshot().trouble;
  server.upset('profile/completion', 'never');
  assert.deepEqual([await member.refresh(), trouble()], ['no_answer', 'no_answer']);
  assert.deepEqual([await member.read('limits'), trouble()], ['read', 'no_answer']);
  assert.deepEqual([(await member.save({ do: 'filters', minimum_age: 20, maximum_age: 30 })).kind, trouble()], ['saved', 'no_answer']);
  assert.deepEqual([await member.read('completion'), trouble()], ['read', null]);
  // Two at once, each by its own reason. One that no page of theirs shows is read again too.
  server.upset('profile/change-limits', 'never'); server.upset('profile/filters', ANSWERS.error(503, 'provider_unavailable'));
  await member.read('limits', 'filters'); assert.notEqual(trouble(), null);
  await member.read('filters'); assert.equal(trouble(), 'no_answer');
  assert.deepEqual([await member.refresh(), trouble()], ['read', null]);
  // What a saved change moved, and what the app asks after a lost answer, leave it as well.
  server.upset('profile/completion', 'never');
  assert.deepEqual([(await member.save({ do: 'area', area_id: '10100' })).kind, trouble()], ['saved', 'no_answer']);
  await member.read('limits'); assert.equal(trouble(), 'no_answer');
  await member.refresh(); assert.equal(trouble(), null);
  await member.read('area'); server.upset('profile/area', 'lost'); server.upset('profile/completion', 'never');
  assert.deepEqual([(await member.save({ do: 'area', area_id: '10180' })).kind, trouble()], ['unknown', 'no_answer']);
  await member.refresh(); assert.equal(trouble(), null);
});
test('the sign of a thing that no page reads by itself goes with the waiting page\'s own question too', async () => {
  const { server, clock, signedIn } = memberWorld(), { member } = await signedIn();
  await walk(member); server.upset('profile/filters', 'never'); await member.read('filters');
  assert.equal(member.getSnapshot().trouble, 'no_answer');
  member.wait(); clock.move(2_000); await quiet();
  assert.deepEqual([member.getSnapshot().where!.opens, member.getSnapshot().trouble], ['waiting', null]);
});

test('a paused member whose corrected birth time is being worked on opens at their own page, and at no step', async () => {
  const { glow, visible, open } = memberWorld(), { member } = await visible();
  await member.save({ do: 'visibility', action: 'pause' }); await member.save({ do: 'birth_input', local_time: '05:06:07' });
  const again = (await open()).member.getSnapshot().where!;
  assert.deepEqual([again, again.opens, again.open, again.glows, again.visibility], [member.getSnapshot().where, 'own', null, ['chart'], 'paused']);
  glow.work(); await member.refresh();
  assert.deepEqual([member.getSnapshot().where!.opens, member.getSnapshot().where!.missing, member.getSnapshot().where!.shown], ['own', [], 'not_shown']);
});

test('nothing is saved as everyone by itself: with gender\'s switch off a narrower choice comes back, and everyone is saved for whoever asks for everyone', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of(), ages = { minimum_age: 20, maximum_age: null };
  glow.catalog.gender.narrowable = false; glow.catalog.policy_version = 'catalog-2';
  assert.deepEqual([await member.saveWhomToMeet({ ...ages, genders: ['woman'] }), account.sets.gender], [{ kind: 'in_the_way', sets: [{ field: 'gender', why: 'not_narrowable', values: ['woman'] }] }, ['man']]);
  assert.equal(intents().filter(({ operation }) => operation === 'preferences').length, 1, 'the one of sign-up');
  assert.deepEqual([await member.saveWhomToMeet({ ...ages, genders: [ALL] }), account.sets.gender], [{ kind: 'saved' }, [ALL]]);
});

test('what each finding reads again is no more than what was read before, or what the finding is about', async () => {
  const world = memberWorld(), { glow, signedIn } = world, { member } = await signedIn(), things = (): Thing[] => Object.keys(member.getSnapshot().held) as Thing[];
  await walk(member, [ROMANCE]); await member.read('sensitive');
  const before = things();
  glow.of().sensitive = { version: 1, state: 'accepted', policy_version: PRIVATE };
  await member.read('sensitive');
  assert.deepEqual(things().sort(), before.sort());
});
