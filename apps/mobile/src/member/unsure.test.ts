import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Reply, type Upset } from '../account/testing.ts';
import { syntheticSelection } from '../media/policy.ts';
import { ruleFor, stands, type Change } from './change.ts';
import { ALL, ROMANCE } from './held.ts';
import { BIRTH, memberWorld, type Account } from './testing.ts';

/** What came of a change when its answer does not tell, by kind of change (DM-136, BW1 to BW4). */
type Save = Exclude<Change, { do: 'request_upload' }>;
type World = ReturnType<typeof memberWorld>;
const ONBOARDING = 'consent.onboarding.v1', PRIVATE = 'consent.sensitive_profile.v1';
/** The ways that an answer does not tell what came of it. In two of them the command took effect. */
const WAYS: Record<string, { upset: Upset; arrived: boolean; kind: string }> = {
  'the answer lost': { upset: 'lost', arrived: true, kind: 'unknown' }, 'never arrived': { upset: 'never', arrived: false, kind: 'unknown' },
  'unreadable': { upset: () => ({ status: 200, body: { no: 'answer' } }), arrived: true, kind: 'fault' },
  '`provider_unavailable`, saved': { upset: () => ANSWERS.error(503, 'provider_unavailable', true), arrived: true, kind: 'unavailable' }, '`provider_unavailable`, not saved': { upset: ANSWERS.error(503, 'provider_unavailable', true), arrived: false, kind: 'unavailable' },
};
type Row = Readonly<{
  change: (account: Account) => Save; path: string;
  before?: (world: World, account: Account) => void;
  /** What the page may say after the server was asked, where the command took effect. Left out, the change moves nobody's sight. */
  then?: 'shown' | 'not_shown';
  /** What somebody else does to the same thing before the repeat. */
  meanwhile: (account: Account, world: World) => void;
}>;
const recompute = (account: Account, { glow }: World) => { account.recompute(glow.catalog); };
const consented = (account: Account, state: 'accepted' | 'withdrawn') => { account.consent = { version: account.consent!.version + 1, state, policy_version: ONBOARDING }; };
const ROWS: Record<string, Row> = {
  'a pause': { change: () => ({ do: 'visibility', action: 'pause' }), path: 'profile/visibility', then: 'not_shown', meanwhile: ({ profile }) => { profile!.visibility = 'visible'; profile!.version += 1; } },
  'a resume': { change: () => ({ do: 'visibility', action: 'resume' }), path: 'profile/visibility', before: (_, { profile }) => { profile!.visibility = 'paused'; }, then: 'shown', meanwhile: ({ profile }) => { profile!.visibility = 'paused'; profile!.version += 1; } },
  'the consent taken back': { change: () => ({ do: 'consent', decision: 'withdrawn', policy_version: ONBOARDING }), path: 'api/v1/consent', then: 'not_shown', meanwhile: (account, world) => { consented(account, 'accepted'); recompute(account, world); } },
  'the consent given again': { change: () => ({ do: 'consent', decision: 'accepted', policy_version: ONBOARDING }), path: 'api/v1/consent', before: (world, account) => { consented(account, 'withdrawn'); recompute(account, world); }, then: 'shown', meanwhile: (account, world) => { consented(account, 'withdrawn'); recompute(account, world); } },
  'the only photo removed': { change: ({ photos }) => ({ do: 'remove', asset_id: photos[0]!.asset_id }), path: 'api/v1/media', then: 'not_shown', meanwhile: account => { account.photos[0]!.state = 'removed'; account.moves += 1; } },
  'a corrected birth time': { change: () => ({ do: 'birth_input', local_time: '05:06:07' }), path: 'api/v1/birth-input', then: 'not_shown', meanwhile: ({ birth }) => { birth!.resolution = 'missing'; } },
  'a birth date': { change: () => ({ do: 'adult_check', birth_date: '1994-03-03' }), path: 'eligibility/adult', then: 'not_shown', meanwhile: ({ age }) => { age.birth_date = '1994-03-04'; age.version += 1; } },
  'a date under 18': { change: () => ({ do: 'adult_check', birth_date: '2015-01-01' }), path: 'eligibility/adult', then: 'not_shown', meanwhile: () => undefined },
  'the profile': { change: () => ({ do: 'profile', display_name: 'Another Name' }), path: 'api/v1/profile', then: 'shown', meanwhile: ({ profile }) => { profile!.display_name = 'From Elsewhere'; profile!.version += 1; } },
  'a field': { change: () => ({ do: 'profile_field', field: 'looking_for', value_ids: ['friendship', ROMANCE] }), path: 'profile/fields', then: 'shown', meanwhile: ({ fields }) => { fields.looking_for = { ...fields.looking_for!, version: 9, value_ids: [ROMANCE, 'friendship'] }; } },
  'the area': { change: () => ({ do: 'area', area_id: '10100' }), path: 'profile/area', then: 'shown', meanwhile: account => { account.area = '10180'; account.profile!.version += 1; } },
  'the private consent': { change: () => ({ do: 'sensitive_consent', decision: 'accepted', policy_version: PRIVATE }), path: 'consent/sensitive', meanwhile: account => { account.sensitive = { version: 9, state: 'withdrawn', policy_version: PRIVATE }; } },
  'the "show me" sets': { change: () => ({ do: 'preferences', sets: { gender: ['woman'] } }), path: 'profile/preferences', meanwhile: ({ sets, preferences }) => { sets.gender = [ALL]; preferences.version += 1; } },
  'the ages': { change: () => ({ do: 'filters', minimum_age: 30, maximum_age: 40 }), path: 'profile/filters', meanwhile: ({ preferences }) => { preferences.minimum_age = 20; preferences.version += 1; } },
  'the photos\' order': { change: ({ photos }) => ({ do: 'reorder', ordered_asset_ids: photos.map(({ asset_id }) => asset_id).reverse() }), path: 'api/v1/media', before: (_, account) => { account.photos.push({ ...account.photos[0]!, asset_id: '00000000-0000-4000-8000-000000000555' }); account.moves += 4; }, meanwhile: account => { Object.assign(account.photos[0]!, { state: 'removal_pending', approved_delivery_ref: null }); account.moves += 1; } },
};
/** The things that each kind reads for itself have been read, so that the next request to its path is the command. */
const ready = async (row: Row) => {
  const world = memberWorld(), { member } = await world.visible(), account = world.glow.of();
  row.before?.(world, account); await member.refresh();
  const change = row.change(account);
  await member.read(...ruleFor(change).needs);
  return { ...world, member, account, change, shown: () => member.getSnapshot().where?.shown };
};
/** Who sees them, by what the server holds. */
const truly = (account: Account) => account.profile!.visibility === 'visible' ? 'shown' : 'not_shown';

test('eight of the thirteen kinds can move who sees the profile, and each kind stands in the table', () => {
  const kinds = new Map(Object.values(ROWS).map(({ change }) => { const made = change({ photos: [{ asset_id: 'a' }] } as unknown as Account); return [made.do as string, ruleFor(made).moves.includes('completion')]; }));
  assert.deepEqual([...kinds].filter(([, moves]) => moves).map(([kind]) => kind).sort(), ['adult_check', 'area', 'birth_input', 'consent', 'profile', 'profile_field', 'remove', 'visibility']);
  assert.deepEqual([...kinds].filter(([, moves]) => !moves).map(([kind]) => kind).sort(), ['filters', 'preferences', 'reorder', 'sensitive_consent']); // and a photo's grant, below
  assert.equal(ruleFor({ do: 'request_upload', selection: 'one' }).moves.includes('completion'), false);
});

for (const [name, row] of Object.entries(ROWS)) test(`${name}, with an answer that does not tell: the page says neither until the server was asked, and then what is so; the same command can still go`, async () => {
  for (const [way, { upset, arrived, kind }] of Object.entries(WAYS)) {
    const { server, member, account, change, sent, shown } = await ready(row), was = shown(), said: unknown[] = [], before = sent().length;
    server.upset(row.path, upset); member.subscribe(() => { said.push(shown()); });
    assert.equal((await member.save(change)).kind, kind, way);
    assert.equal(sent().length, before + 1, `${way}: the app sends nothing again by itself`);
    const now = shown(), effect = arrived && row.then ? row.then : was;
    assert.deepEqual([now, truly(account)], [effect, effect], way);
    // It said neither before that, unless the change moves nobody's sight. Then it asks nothing.
    const after = server.asked.slice(server.asked.findLastIndex(({ method }) => method === 'POST') + 1).map(({ path }) => path.replace('/api/v1/', ''));
    if (!row.then) { assert.ok(!said.includes('unsaid'), way); assert.deepEqual(after, [], way); continue; }
    assert.ok(said.includes('unsaid'), way);
    const { answers, needs } = ruleFor(change), thing = { consent: 'consent', age: 'eligibility/adult', birth: 'birth-input', profile: 'profile', fields: 'profile/fields', area: 'profile/area', photos: 'media' }[(answers ?? needs[0]) as 'consent'];
    assert.ok(after.includes('profile/completion') && after.includes(thing), `${way}: ${after.join()}`);
    // The same command, byte for byte. Where it is refused, the pass has gone with a date under 18.
    const again = await member.save(change);
    assert.equal(sent().at(-1), sent().at(-2), way); assert.equal(sent().length, before + 2, way);
    if (name === 'a date under 18') { assert.deepEqual(again, { kind: 'not_allowed', why: 'under_age' }, way); continue; }
    assert.deepEqual(again, { kind: 'saved' }, way);
    assert.deepEqual([shown(), truly(account)], [row.then, row.then], way);
  }
});

test('if the server cannot be asked either, what was held stays, the step stays, and the page says neither until a reading of completion', async () => {
  for (const [name, row] of Object.entries(ROWS)) if (row.then) for (const [way, { upset }] of Object.entries(WAYS)) {
    const { server, member, account, change, shown } = await ready(row), { held, where } = member.getSnapshot(), at = `${name}, ${way}`;
    server.upset(row.path, upset, 'never');
    // Twice, since another answer can show the held one to be old. The thing alone does not say who sees the profile.
    server.upset('profile/completion', 'never', 'never');
    await member.save(change);
    const now = member.getSnapshot();
    assert.deepEqual([now.held.completion, { ...now.where, shown: null }, now.where!.shown], [held.completion, { ...where, shown: null }, 'unsaid'], at);
    await member.read('limits'); assert.equal(shown(), 'unsaid', `${at}: a reading of something else says nothing of it`);
    while (await member.read('completion') !== 'read') assert.equal(shown(), 'unsaid', at);
    await member.refresh(); assert.equal(shown(), truly(account), at);
  }
});

test('the question after a lost answer is the app\'s own: after two refreshes of the token with no answer it sends no third, for each kind that asks', async () => {
  for (const [name, row] of Object.entries(ROWS)) if (row.then) {
    const { server, clock, member, change, sent, shown } = await ready(row), before = sent().length, refreshes = server.count('tokens/refresh');
    // The token has run out, so the command itself brings the two.
    clock.move(300_000); server.upset('tokens/refresh', 'never', 'never', 'never', 'never');
    // The birth details are not sent before the date was read, so nothing is asked after them.
    const { kind } = await member.save(change), birth = change.do === 'birth_input';
    assert.deepEqual([kind, server.count('tokens/refresh') - refreshes, sent().length - before], [birth ? 'unread' : 'unknown', 2, 0], name);
    if (!birth) assert.equal(shown(), 'unsaid', name);
  }
});

for (const [name, row] of Object.entries(ROWS)) if (name !== 'a date under 18') test(`${name}, changed by somebody else before the repeat: it is not called saved, and what is held now is shown`, async () => {
  const world = await ready(row), { server, member, account, change, sent } = world;
  server.upset(row.path, 'lost');
  assert.equal((await member.save(change)).kind, 'unknown');
  row.meanwhile(account, world);
  const outcome = await member.save(change);
  assert.equal(sent().at(-1), sent().at(-2));
  // A photo that is gone is as removed as one that is going.
  assert.deepEqual(outcome, name === 'the only photo removed' ? { kind: 'saved' } : { kind: 'changed', gone: [] });
});

for (const [name, row] of Object.entries(ROWS)) test(`${name}, while the worker finishes the chart between its answer and the reading after it: what is held is of one moment, as a new start would have it`, async () => {
  for (const lost of [false, true]) {
    const world = await ready(row), { server, glow, member, account, change, open } = world;
    account.birth!.resolution = 'pending'; recompute(account, world); await member.refresh(); await member.read(...ruleFor(change).needs);
    server.upset(row.path, answer => { glow.work(); if (lost) throw new TypeError('the connection closed'); return answer; });
    const { kind } = await member.save(change), { where, held } = member.getSnapshot();
    assert.equal(kind === 'unknown', lost);
    // These five move nobody's sight, so nothing of it is read. The next reading has it.
    if (!row.then) { assert.deepEqual([where!.glows, held.birth!.resolution], [['chart'], 'pending']); await member.refresh(); }
    const now = member.getSnapshot(), start = (await open()).member.getSnapshot();
    assert.deepEqual([now.where, now.held.birth, now.held.photos, now.held.completion], [start.where, start.held.birth, start.held.photos, start.held.completion], lost ? 'its answer lost' : 'answered');
    assert.ok(!now.where!.glows.includes('chart'));
  }
});

test('what a repeat asked for stands only as the server means it: the answers in their order, details that are not `missing`, and exactly the approved photos', () => {
  const meta = { idempotency_key: 'k', expected_version: 1 }, value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false });
  const fields = (field: 'gender' | 'looking_for', ...held: string[]) => stands({ operation: 'profile_field', meta, policy_version: 'c', field, value_ids: ['one', 'two'], own_words: null, shown: true }, { kind: 'own_profile_fields', policy_version: 'c', gender: value(), orientation: value(), looking_for: value(), relationship_status: value(), [field]: value(...held) });
  assert.deepEqual([fields('looking_for', 'one', 'two'), fields('looking_for', 'two', 'one'), fields('looking_for', 'one'), fields('gender', 'two', 'one')], [true, false, false, true]);
  const input = { birth_date: BIRTH.date, local_time: BIRTH.local_time, time_precision: 'known', place_label: BIRTH.place_label, timezone_name: null, timezone_provenance: null } as const;
  for (const resolution of ['missing', 'pending', 'resolved', 'ambiguous', 'unsupported', 'unavailable'] as const) assert.equal(stands({ operation: 'birth_input', meta, input }, { kind: 'birth_input', input_id: 'x', version: 2, mapping_version: null, resolution, input }), resolution !== 'missing', resolution);
  const order = (...states: [string, string][]) => stands({ operation: 'media', meta, action: 'reorder', asset_id: null, ordered_asset_ids: ['b', 'a'] }, { kind: 'media_collection', version: 3, items: states.map(([asset_id, state]) => ({ kind: 'media', asset_id, version: 1, state: state as 'approved', approved_delivery_ref: null })) });
  assert.deepEqual([order(['b', 'approved'], ['a', 'approved']), order(['c', 'rejected'], ['b', 'approved'], ['a', 'approved']), order(['a', 'approved'], ['b', 'approved']), order(['b', 'approved'], ['a', 'removal_pending']), order(['b', 'approved']), order(['b', 'approved'], ['a', 'approved'], ['c', 'approved'])], [true, true, false, false, false, false]);
});

test('the same fields are the same change in whatever order they come, and the order inside a list counts', async () => {
  const { server, member, sent } = await ready(ROWS['the profile']!), before = sent().length;
  server.upset('api/v1/profile', 'never', 'never');
  await member.save({ do: 'profile', display_name: 'A Name', summary: 'Words.' });
  await member.save({ summary: 'Words.', display_name: 'A Name', do: 'profile' });
  server.upset('profile/preferences', 'never', 'never');
  await member.save({ do: 'preferences', sets: { gender: ['man'], looking_for: [ALL] } });
  await member.save({ sets: { looking_for: [ALL], gender: ['man'] }, do: 'preferences' });
  server.upset('profile/fields', 'never', 'never');
  await member.save({ do: 'profile_field', field: 'looking_for', value_ids: [ROMANCE, 'friendship'] });
  const [one, two, three, four, five] = sent().slice(before);
  assert.deepEqual([one === two, three === four], [true, true]);
  await member.save({ do: 'profile_field', field: 'looking_for', value_ids: ['friendship', ROMANCE] });
  assert.notEqual(sent().at(-1), five);
  // Pressed twice at once, it is one.
  const now = sent().length;
  await Promise.all([member.save({ do: 'profile', display_name: 'B', summary: '' }), member.save({ summary: '', do: 'profile', display_name: 'B' })]);
  assert.equal(sent().length, now + 1);
});

test('each chosen photo has a place of its own: the lost grant of one is asked for again after another was chosen, and uses up no second place', async () => {
  const { server, glow, visible, sent } = memberWorld(), { member } = await visible(), photo = (selectionId: string) => ({ ...syntheticSelection(), selectionId });
  await member.read('photos'); server.upset('api/v1/media', 'lost');
  assert.deepEqual(await member.addPhoto(photo('one')), { kind: 'unknown' });
  const lost = sent().at(-1);
  // The photos have moved since, which the person has not seen yet (D5).
  assert.deepEqual([await member.addPhoto(photo('two')), await member.addPhoto(photo('two'))], [{ kind: 'changed', gone: [] }, { kind: 'saved' }]);
  assert.deepEqual([await member.addPhoto(photo('one')), glow.of().photos.length], [{ kind: 'saved' }, 3]);
  assert.equal(sent().at(-1), lost);
});

test('a grant\'s answer that does not tell moves nobody\'s sight: the app asks nothing, and the next press is the same command', async () => {
  for (const [way, { upset, kind }] of Object.entries(WAYS)) {
    const { server, visible, sent } = memberWorld(), { member } = await visible(), chosen = { ...syntheticSelection(), selectionId: 'second' };
    await member.read('photos'); server.upset('api/v1/media', upset);
    assert.deepEqual([(await member.addPhoto(chosen)).kind, member.getSnapshot().where!.shown], [kind, 'shown'], way);
    assert.deepEqual([await member.addPhoto(chosen), sent().at(-1) === sent().at(-2)], [{ kind: 'saved' }, true], way);
  }
});

test('the page of the private questions leaves out what is held already, and the consent goes first whenever an answer was chosen and the accepted text is not the present one, also with no answer left to send', async () => {
  const { server, glow, visible, intents } = memberWorld(), { member } = await visible(), said = { policy_version: PRIVATE, orientation: ['queer'], relationship_status: ['single'] };
  let at = intents().length;
  const names = () => { const now = intents().slice(at).map(intent => intent.operation === 'profile_field' ? intent.field : intent.operation); at = intents().length; return now; };
  await member.read('sensitive', 'catalog', 'fields', 'limits'); server.upset('profile/fields', answer => answer, answer => answer, answer => answer, 'never');
  assert.deepEqual([(await member.savePrivateAnswers(said)).kind, names()], ['unknown', ['sensitive_consent', 'orientation', 'relationship_status']]);
  assert.deepEqual([await member.savePrivateAnswers(said), names()], [{ kind: 'saved' }, ['relationship_status']]);
  assert.deepEqual([await member.savePrivateAnswers(said), names()], [{ kind: 'saved' }, []]);
  glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' };
  assert.deepEqual([await member.savePrivateAnswers({ ...said, policy_version: 'consent.sensitive_profile.v2' }), names()], [{ kind: 'saved' }, ['sensitive_consent']]);
  // Ticked, and nothing chosen: nothing goes out (D11).
  glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v3', text: 'Newer.' };
  assert.deepEqual([await member.savePrivateAnswers({ policy_version: 'consent.sensitive_profile.v3' }), names()], [{ kind: 'saved' }, []]);
});

test('a profile with another ID is a fault, in a reading and after a command, and nothing of it is adopted; a lower version is none', async () => {
  const other = (answer: Reply): Reply => ({ status: 200, body: { ...answer.body as object, data: { ...(answer.body as { data: object }).data, profile_id: '00000000-0000-4000-8000-000000000999', display_name: 'Not Theirs' } } });
  const { server, glow, visible, sent } = memberWorld(), { member } = await visible();
  await member.read('profile');
  const { profile } = member.getSnapshot().held;
  server.upset('api/v1/profile', other);
  assert.deepEqual([await member.read('profile'), member.getSnapshot().held.profile, member.getSnapshot().trouble], ['fault', profile, 'fault']);
  for (const [change, path] of [[{ do: 'profile', display_name: 'Another Name' }, 'api/v1/profile'], [{ do: 'visibility', action: 'pause' }, 'profile/visibility']] as const) {
    server.upset(path, other);
    assert.deepEqual([await member.save(change), member.getSnapshot().held.profile!.profile_id], [{ kind: 'fault' }, profile!.profile_id]);
    assert.ok(member.getSnapshot().held.profile!.display_name !== 'Not Theirs');
    // It stays the one to send.
    assert.deepEqual([await member.save(change), sent().at(-1) === sent().at(-2)], [{ kind: 'saved' }, true]);
  }
  glow.of().profile!.version = 1;
  assert.deepEqual([await member.read('profile'), member.getSnapshot().held.profile!.version], ['read', 1]);
});

test('a refusal whose status and code do not agree is a fault, and the command stays the one to send', async () => {
  const codes = ['invalid_request', 'forbidden', 'not_found', 'state_conflict', 'stale_version', 'idempotency_conflict', 'policy_unresolved', 'rate_limited', 'unsupported_contract'];
  for (const [status, code] of [...codes.flatMap(code => [[500, code], [503, code], [302, code], [200, code]] as const), [400, 'provider_unavailable'], [409, 'provider_unavailable'], [200, 'provider_unavailable'], [500, 'unauthenticated'], [401, 'stale_version']] as const) {
    const { server, sent, member, change } = await ready(ROWS['the area']!), before = sent().length;
    server.upset('profile/area', ANSWERS.error(status, code));
    assert.deepEqual([await member.save(change), sent().length], [{ kind: 'fault' }, before + 1], `${status} ${code}`);
    assert.deepEqual([await member.save(change), sent().at(-1) === sent().at(-2)], [{ kind: 'saved' }, true], `${status} ${code}`);
  }
  // A server's own fault carries this code at any 5xx (`glow_server/answers.py`).
  for (const status of [500, 502, 503]) { const { server, member, change } = await ready(ROWS['the area']!); server.upset('profile/area', ANSWERS.error(status, 'provider_unavailable')); assert.deepEqual(await member.save(change), { kind: 'unavailable' }); }
});

test('a birth detail asked for again never puts back a date that was changed since: the date that the person left alone is the one held now', async () => {
  const details: Save = { do: 'birth_input', local_time: '05:06:07' };
  for (const way of ['never', 'lost'] as const) for (const dateLost of [false, true]) {
    const { server, glow, member, intents } = await (async () => { const world = memberWorld(); return { ...world, ...await world.visible() }; })(), account = glow.of(), at = `${way}, ${dateLost}`;
    account.corrections = 3; await member.read('age', 'birth');
    server.upset('api/v1/birth-input', way);
    assert.equal((await member.save(details)).kind, 'unknown', at);
    if (dateLost) server.upset('eligibility/adult', 'lost');
    assert.equal((await member.save({ do: 'adult_check', birth_date: '1994-03-03' })).kind, dateLost ? 'unknown' : 'saved', at);
    assert.deepEqual([await member.save(details), account.age.birth_date, account.corrections], [{ kind: 'saved' }, '1994-03-03', way === 'lost' ? 1 : 2], at);
    assert.equal((intents().at(-1) as { input: { birth_date: string } }).input.birth_date, '1994-03-03', at);
  }
});
test('after a new date among the birth details, whose answer was lost, the next detail goes with that date', async () => {
  const world = memberWorld(), { server, glow, visible } = world, { member } = await visible(), account = glow.of();
  account.corrections = 3; await member.read('age', 'birth');
  server.upset('api/v1/birth-input', 'lost');
  assert.equal((await member.save({ do: 'birth_input', birth_date: '1994-03-03' })).kind, 'unknown');
  assert.equal(member.getSnapshot().held.age!.birth_date, '1994-03-03');
  assert.deepEqual([await member.save({ do: 'birth_input', place_label: 'Elsewhere' }), account.age.birth_date, account.corrections], [{ kind: 'saved' }, '1994-03-03', 1]);
});
