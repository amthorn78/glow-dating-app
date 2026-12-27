import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, settle, type Reply } from '../account/testing.ts';
import { parseAppIntent } from '../contracts/production.ts';
import { syntheticSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { ALL, NOT_STATED, ROMANCE } from './held.ts';
import { BIRTH, memberWorld, quiet, walk } from './testing.ts';

type Save = Exclude<Change, { do: 'request_upload' }>;
const refusal = (status: number, code: string): Reply => ANSWERS.error(status, code);
/** Holds the answers that it is given to, until each is let go. */
const gate = () => { const waiting: (() => void)[] = []; return { hold: async (answer: Reply) => { await new Promise<void>(resolve => { waiting.push(resolve); }); return answer; }, go: () => { for (const each of waiting.splice(0)) each(); } }; };
const keys = (intents: { meta: { idempotency_key: string } }[]) => intents.map(({ meta }) => meta.idempotency_key);
const versions = (intents: { meta: { expected_version: number } }[]) => intents.map(({ meta }) => meta.expected_version);
const NAME: Save = { do: 'profile', display_name: 'Another Name' }, PAUSE: Save = { do: 'visibility', action: 'pause' };

// -- The way in, and what is asked when --------------------------------------------------------

test('from sign-up to a profile that shows, every command is the contract\'s own, and each step leaves the next one open, here and on another start', async () => {
  const { glow, open, signedIn, intents } = memberWorld(), { member } = await signedIn(), at: unknown[] = [];
  const look = async () => { const again = (await open()).member.getSnapshot().where; assert.deepEqual(member.getSnapshot().where, again); at.push([again!.opens, again!.open?.number ?? null]); };
  await look();
  assert.equal((await member.save({ do: 'adult_check', birth_date: BIRTH.date })).kind, 'saved'); await look();
  assert.equal((await member.save({ do: 'consent', decision: 'accepted', policy_version: 'consent.onboarding.v1' })).kind, 'saved'); await look();
  assert.equal((await member.saveAboutYou({ display_name: 'Made Up', looking_for: [ROMANCE], gender: ['woman'] })).kind, 'saved'); await look();
  assert.equal((await member.savePrivateAnswers({ policy_version: 'consent.sensitive_profile.v1', orientation: ['queer'] })).kind, 'saved'); await look();
  assert.equal((await member.saveWhomToMeet({ minimum_age: 25, maximum_age: 45, genders: ['man'] })).kind, 'saved'); await look();
  assert.equal((await member.save({ do: 'birth_input', local_time: BIRTH.local_time, time_precision: 'known', place_label: `  ${BIRTH.place_label} ` })).kind, 'saved'); await look();
  assert.equal((await member.save({ do: 'area', area_id: '35620' })).kind, 'saved'); await look();
  assert.equal((await member.addPhoto(syntheticSelection())).kind, 'saved'); await look();
  glow.work(); await member.refresh(); await look();
  assert.deepEqual(at, [['age_and_consent', 1], ['age_and_consent', 1], ['looking_for', 2], ['private_questions', 3], ['whom_to_meet', 4], ['birth', 5], ['area', 6], ['photo', 7], ['waiting', null], ['own', null]]);
  assert.equal(member.getSnapshot().where!.shown, 'shown');
  for (const intent of intents()) assert.doesNotThrow(() => parseAppIntent(intent));
  assert.deepEqual(intents().map(intent => intent.operation === 'profile_field' ? intent.field : intent.operation), ['adult_check', 'consent', 'profile', 'looking_for', 'gender', 'sensitive_consent', 'orientation', 'filters', 'preferences', 'birth_input', 'area', 'media']);
  assert.equal(new Set(keys(intents())).size, 12);
  // Step 4 sends the other sets back as they were: "looking for" still goes with the answer.
  assert.deepEqual([glow.of().preferences.follows, glow.of().sets], [true, { gender: ['man'], orientation: [ALL], looking_for: [ROMANCE], relationship_status: [ALL] }]);
  assert.deepEqual(glow.of().birth!.input, { birth_date: BIRTH.date, local_time: BIRTH.local_time, time_precision: 'known', place_label: BIRTH.place_label, timezone_name: null, timezone_provenance: null });
});

test('nothing is asked while no screen listens; then once after a sign-in, at a start and at each return to the front', async () => {
  const { server, account, member, glow } = await (async () => { const world = memberWorld(); await world.signedIn(); const { server, store, clock, glow } = world; const { createClient } = await import('../account/client.ts'); const client = createClient({ origin: 'https://glow.example.test', fetch: server.fetch, store, clock }); await client.account.start(); return { server, glow, ...client }; })();
  const reads = () => server.asked.filter(({ path }) => path.endsWith('profile/completion')).length, before = reads();
  await account.front(); await quiet();
  assert.equal(reads(), before);
  const leave = member.subscribe(() => undefined); await quiet();
  assert.equal(reads(), before + 1);
  member.subscribe(() => undefined); leave(); await quiet();
  assert.equal(reads(), before + 1);
  glow.of().age = { version: 2, birth_date: BIRTH.date };
  await account.front();
  assert.deepEqual([reads(), member.getSnapshot().held.age?.birth_date], [before + 2, BIRTH.date]);
  // A session that was ended elsewhere shows on the return.
  server.end(server.sessions[0]!);
  await account.front();
  assert.deepEqual([account.getSnapshot().step, account.getSnapshot().notice?.key, member.getSnapshot().held], ['signed_out', 'sign_in_again', {}]);
});

test('a reading that fails says why and keeps what was there; `not_found` is nothing yet where the server means that, and a fault elsewhere', async () => {
  const { server, visible } = memberWorld(), { member } = await visible(), { held, where } = member.getSnapshot();
  for (const [upset, trouble] of [['never', 'no_answer'], [refusal(503, 'provider_unavailable'), 'unavailable'], [refusal(404, 'not_found'), 'fault'], [{ status: 200, body: {} }, 'fault']] as const) {
    server.upset('profile/completion', upset);
    assert.equal(await member.refresh(), trouble);
    assert.deepEqual([member.getSnapshot().trouble, member.getSnapshot().reading, member.getSnapshot().where], [trouble, false, where]);
  }
  assert.equal(await member.refresh(), 'read');
  assert.deepEqual([member.getSnapshot().trouble, member.getSnapshot().held], [null, held]);
  server.upset('api/v1/birth-input', refusal(404, 'not_found'));
  assert.equal(await member.read('birth'), 'read');
  assert.equal(member.getSnapshot().held.birth, null);
});

test('the waiting page asks after 2, 4, 8 and 16 seconds and then every 30, while it is open and in front, at once when the person asks, and says after two minutes that it takes long', async () => {
  const { server, clock, signedIn, glow } = memberWorld(), { member, account } = await signedIn();
  await walk(member);
  assert.equal(member.getSnapshot().where!.opens, 'waiting');
  const count = () => server.asked.filter(({ path }) => path.endsWith('profile/completion')).length;
  let before = count();
  const asked = async (seconds: number) => { clock.move(seconds * 1000); await quiet(); const now = count() - before; before = count(); return now; };
  await asked(60);
  const close = member.wait(), seen: number[] = [];
  for (const seconds of [1.9, 0.1, 3.9, 0.1, 8, 15.9, 0.1, 29.9, 0.1, 30]) seen.push(await asked(seconds));
  assert.deepEqual(seen, [0, 1, 0, 1, 1, 0, 1, 0, 1, 1]);
  assert.equal(member.getSnapshot().long, false);
  account.away();
  assert.equal(await asked(600), 0);
  await account.front(); assert.deepEqual([await asked(0), member.getSnapshot().long], [1, true]);
  assert.equal(await member.askNow(), 'read'); assert.deepEqual([await asked(0), await asked(29), await asked(1)], [1, 0, 1]);
  // Once Glow is done, the question becomes a whole reading.
  glow.work(); await asked(30);
  assert.deepEqual([member.getSnapshot().where!.opens, member.getSnapshot().held.preferences!.kind], ['own', 'own_preferences']);
  close(); assert.equal(member.getSnapshot().long, false);
  await asked(0); assert.equal(await asked(600), 0);
});

test('a waiting page that opens before the one before it has closed starts its own two minutes', async () => {
  const { clock, signedIn } = memberWorld(), { member } = await signedIn(); await walk(member);
  const first = member.wait(); for (let turn = 0; turn < 6; turn++) { clock.move(30_000); await quiet(); }
  assert.equal(member.getSnapshot().long, true);
  const second = member.wait(); first();
  assert.equal(member.getSnapshot().long, false); second();
});
test('a question that was on its way as the app left the front is the last one until it is back', async () => {
  const { server, clock, signedIn } = memberWorld(), { member, account } = await signedIn(), held = gate();
  await walk(member); member.wait();
  const count = () => server.asked.filter(({ path }) => path.endsWith('profile/completion')).length;
  server.upset('profile/completion', held.hold);
  clock.move(2_000); await quiet();
  const before = count();
  account.away(); held.go(); await quiet();
  clock.move(60_000); await quiet();
  assert.equal(count(), before);
  await account.front(); clock.move(4_000); await quiet();
  assert.equal(count(), before + 2);
});

test('the app that leaves the front while the account still asks something is away, and stays so', async () => {
  const { server, clock, signedIn } = memberWorld(), { member, account, sessions } = await signedIn(), held = gate();
  await walk(member); member.wait();
  // A sign-out from before has the return wait for the server.
  const finish = sessions.finish.bind(sessions);
  sessions.finish = async () => { await held.hold({ status: 200, body: null }); await finish(); };
  const front = account.front(); await quiet();
  account.away(); held.go(); await front;
  const count = () => server.asked.filter(({ path }) => path.endsWith('profile/completion')).length, before = count();
  for (let turn = 0; turn < 5; turn++) { clock.move(30_000); await quiet(); }
  assert.equal(count(), before);
  // While such a return waits, the page asks all the same.
  void account.front(); await quiet(); clock.move(30_000); await quiet();
  assert.equal(count(), before + 1);
  held.go();
});

// -- D5's table ----------------------------------------------------------------------------------

test('no answer: it is not known, and the same thing asked for again is the same command, byte for byte, and takes effect once', async () => {
  for (const upset of ['lost', 'never'] as const) {
    const { server, glow, visible, sent } = memberWorld(), { member } = await visible(), before = sent().length;
    glow.of().applied = [];
    server.upset('api/v1/profile', upset);
    assert.deepEqual(await member.save(NAME), { kind: 'unknown' });
    assert.equal(sent().length, before + 1, 'the app sends nothing again by itself');
    assert.deepEqual(await member.save(NAME), { kind: 'saved' });
    const [first, second, ...more] = sent().slice(before);
    assert.deepEqual([first, more], [second, []]);
    assert.deepEqual([glow.of().applied, member.getSnapshot().held.profile!.display_name], [['profile'], 'Another Name']);
    // Something else of the same kind is another command, and so is the first once it is asked for after that.
    server.upset('api/v1/profile', upset);
    await member.save({ do: 'profile', display_name: 'A Third' }); await member.save(NAME); await member.save({ do: 'profile', display_name: 'A Third' });
    assert.equal(new Set(sent().slice(before + 1)).size, 4);
  }
});

test('after a restart nothing is sent again: the app reads what the server has, which shows whether the command arrived', async () => {
  for (const upset of ['lost', 'never'] as const) {
    const { server, store, visible, open, sent } = memberWorld(), { member } = await visible();
    server.upset('api/v1/profile', upset);
    assert.deepEqual(await member.save(NAME), { kind: 'unknown' });
    const before = sent(), again = await open();
    assert.deepEqual([sent(), again.member.getSnapshot().held.profile!.display_name], [before, upset === 'lost' ? 'Another Name' : 'Made Up']);
    await again.member.save(NAME);
    assert.notEqual(sent().at(-1), before.at(-1));
    assert.ok(![...store.entries.values(), ...store.log.map(({ value }) => value ?? '')].some(value => /Made Up|Another|Synthetic|queer|1994/.test(value)), 'nothing of a member is stored');
  }
});

test('a command goes once more after a refresh, with the same key and the same bytes', async () => {
  const { server, glow, visible, sent } = memberWorld(), { member, account } = await visible(), before = sent().length;
  glow.of().applied = [];
  server.sessions[0]!.access.clear();
  assert.deepEqual(await member.save(PAUSE), { kind: 'saved' });
  const [first, second, ...more] = sent().slice(before);
  assert.deepEqual([first, more, glow.of().applied, account.getSnapshot().step], [second, [], ['visibility'], 'signed_in']);
  assert.equal(server.count('tokens/refresh'), 1);
});

test('`stale_version` with nothing changed that the person saw: the app sends one new command by itself, with the version just read and a new key', async () => {
  const cases: [Save, string][] = [[PAUSE, 'visibility'], [NAME, 'profile'], [{ do: 'area', area_id: '10100' }, 'area'], [{ do: 'profile_field', field: 'gender', value_ids: ['man'] }, 'gender'], [{ do: 'filters', minimum_age: 30, maximum_age: null }, 'filters'], [{ do: 'preferences', sets: { gender: [ALL] } }, 'preferences']];
  for (const [change, name] of cases) {
    const { glow, visible, intents } = memberWorld(), { member } = await visible(), before = intents().length, account = glow.of();
    // The server moves the version by itself, as it does when a profile becomes ready.
    account.profile!.version += 3; account.preferences.version += 3; glow.catalog.policy_version = 'catalog-2'; for (const field of Object.values(account.fields)) field.version += 3;
    account.applied = [];
    assert.deepEqual(await member.save(change), { kind: 'saved' }, name);
    const two = intents().slice(before);
    assert.deepEqual([two.length, account.applied, new Set(keys(two)).size, versions(two)[1]! - versions(two)[0]!], [2, [name], 2, 3], name);
  }
});
test('... and only once: a second one is said', async () => {
  const { server, visible, intents } = memberWorld(), { member } = await visible(), before = intents().length;
  server.upset('profile/visibility', refusal(409, 'stale_version'), refusal(409, 'stale_version'), refusal(409, 'stale_version'));
  assert.deepEqual(await member.save(PAUSE), { kind: 'changed', gone: [] });
  assert.equal(intents().length, before + 2);
});
test('... with something changed that the person saw, nothing is sent again: what is held is new, and a choice that is gone is named', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of();
  const said = async (change: Save) => { const before = intents().length, outcome = await member.save(change); assert.equal(intents().length, before + 1); return outcome; };
  account.profile!.version += 1; account.profile!.display_name = 'From Elsewhere';
  assert.deepEqual([await said(NAME), member.getSnapshot().held.profile!.display_name], [{ kind: 'changed', gone: [] }, 'From Elsewhere']);
  account.profile!.version += 1; account.profile!.visibility = 'paused';
  assert.deepEqual([await said(PAUSE), member.getSnapshot().where!.visibility], [{ kind: 'changed', gone: [] }, 'paused']);
  const gone = glow.catalog.gender.values.pop()!; glow.catalog.gender.retired_values.push(gone); glow.catalog.policy_version = 'catalog-2';
  assert.deepEqual(await said({ do: 'profile_field', field: 'gender', value_ids: [gone.id] }), { kind: 'changed', gone: [gone.id] });
  // The last change of a field went elsewhere: the person was told of two.
  account.fields.gender!.version += 1; account.limits.gender = { changes_left: 1, next_change_at: null };
  assert.deepEqual(await said({ do: 'profile_field', field: 'gender', value_ids: ['man'] }), { kind: 'changed', gone: [] });
});
test('... never for a birth detail or a consent; one whose text is new is shown anew', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of(), before = intents().length;
  account.age.version += 1; account.consent!.version += 1; account.sensitive = { version: 1, state: 'withdrawn', policy_version: 'consent.sensitive_profile.v1' };
  const seen: unknown[] = [];
  for (const change of [{ do: 'adult_check', birth_date: '1994-03-03' }, { do: 'birth_input', place_label: 'Another Place' }, { do: 'consent', decision: 'withdrawn', policy_version: 'consent.onboarding.v1' }, { do: 'sensitive_consent', decision: 'accepted', policy_version: 'consent.sensitive_profile.v1' }] as const) {
    // The details are read again after a date that was refused (N5), so theirs moves only now.
    if (change.do === 'birth_input') account.birth!.version += 1;
    seen.push(await member.save(change));
  }
  assert.deepEqual([seen, intents().length], [Array(4).fill({ kind: 'changed', gone: [] }), before + 4]);
  glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'A new text.' };
  assert.deepEqual(await member.save({ do: 'consent', decision: 'accepted', policy_version: 'consent.onboarding.v1' }), { kind: 'new_text' });
  assert.equal(member.getSnapshot().held.catalog!.consents.onboarding.text, 'A new text.');
  assert.deepEqual([intents().length, account.applied.includes('sensitive_consent')], [before + 5, false]);
});

test('`not_found` on a read is nothing yet: the first command carries version 0', async () => {
  const { signedIn, intents } = memberWorld(), { member } = await signedIn();
  await member.read('profile', 'birth');
  assert.deepEqual([member.getSnapshot().held.profile, member.getSnapshot().held.birth], [null, null]);
  await member.save({ do: 'adult_check', birth_date: BIRTH.date }); await member.save({ do: 'consent', decision: 'accepted', policy_version: 'consent.onboarding.v1' });
  await member.save({ do: 'profile', display_name: 'Made Up' }); await member.save({ do: 'profile_field', field: 'gender', value_ids: ['man'] }); await member.save({ do: 'birth_input', local_time: '01:02:03', place_label: 'Somewhere' });
  // An age state is there from the sign-up on, and a consent expects the version that its read gives.
  assert.deepEqual(intents().map(({ operation, meta }) => [operation, meta.expected_version]), [['adult_check', 1], ['consent', 1], ['profile', 0], ['profile_field', 0], ['birth_input', 0]]);
});

test('`invalid_request` says what is wrong where the app can tell, and nothing is sent again', async () => {
  const { server, visible, intents } = memberWorld(), { member } = await visible();
  const wrong: [Save, string | null][] = [[{ do: 'adult_check', birth_date: '2126-12-28' }, 'future_date'], [{ do: 'adult_check', birth_date: '1994-02-30' }, 'no_such_date'], [{ do: 'birth_input', place_label: ' ' }, 'place_blank'], [{ do: 'area', area_id: '99999' }, 'area_gone'],
    [{ do: 'profile', display_name: ' ' }, 'name_blank'], [{ do: 'profile', display_name: 'x'.repeat(81) }, 'too_long'], [{ do: 'filters', minimum_age: 40, maximum_age: 30 }, 'ages_crossed'], [{ do: 'profile_field', field: 'gender', value_ids: ['no-such'] }, null], [PAUSE, null]];
  for (const [change, why] of wrong) {
    const before = intents().length, path = { adult_check: 'eligibility/adult', birth_input: 'birth-input', area: 'profile/area', profile: 'api/v1/profile', filters: 'profile/filters', profile_field: 'profile/fields', visibility: 'profile/visibility' }[change.do as 'area'];
    server.upset(path, refusal(400, 'invalid_request'));
    assert.deepEqual([await member.save(change), intents().length], [{ kind: 'invalid', why }, before + 1], JSON.stringify(change));
  }
});

test('`policy_unresolved` and `provider_unavailable`: Glow cannot do it now, and asked for again it is the same command', async () => {
  for (const [status, code] of [[409, 'policy_unresolved'], [503, 'provider_unavailable']] as const) {
    const { server, visible, sent } = memberWorld(), { member } = await visible(), before = sent().length;
    server.upset('profile/area', refusal(status, code));
    assert.deepEqual(await member.save({ do: 'area', area_id: '10100' }), { kind: 'unavailable' });
    assert.deepEqual(await member.save({ do: 'area', area_id: '10100' }), { kind: 'saved' });
    assert.deepEqual([sent().length, sent()[before]], [before + 2, sent()[before + 1]]);
  }
});

test('`rate_limited`: the limits are read again, and say when the next change is possible', async () => {
  const { glow, visible } = memberWorld(), { member } = await visible(), account = glow.of();
  await member.read('limits');
  account.limits.gender = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' };
  assert.deepEqual(await member.save({ do: 'profile_field', field: 'gender', value_ids: ['man'] }), { kind: 'limit', next: '2027-01-26T10:00:00Z' });
  assert.equal(member.getSnapshot().held.limits!.gender.changes_left, 0);
  account.corrections = 0;
  assert.deepEqual(await member.save({ do: 'adult_check', birth_date: '1994-03-03' }), { kind: 'limit', next: null });
  assert.equal(member.getSnapshot().held.limits!.birth_date.corrections_left, 0);
});

test('`forbidden` goes by what the server says after it, and is never taken as saved', async () => {
  const { glow, visible } = memberWorld(), { member } = await visible(), account = glow.of();
  assert.deepEqual(await member.save({ do: 'profile_field', field: 'orientation', value_ids: ['queer'] }), { kind: 'not_allowed', why: 'no_private_consent' });
  account.consent = { ...account.consent!, state: 'withdrawn', version: 2 };
  assert.deepEqual(await member.save({ do: 'birth_input', place_label: 'Elsewhere' }), { kind: 'not_allowed', why: 'no_consent' });
  assert.deepEqual(member.getSnapshot().where!.missing, ['consent']);
  account.consent = { ...account.consent!, state: 'accepted', version: 3 }; account.recompute(glow.catalog); await member.refresh();
  account.profile!.visibility = 'paused'; account.photos = []; await member.refresh();
  assert.deepEqual(await member.save({ do: 'visibility', action: 'resume' }), { kind: 'not_allowed', why: 'something_missing' });
  // A date under 18 ends the pass, and the birth details fall behind.
  assert.deepEqual(await member.save({ do: 'birth_input', birth_date: '2015-01-01' }), { kind: 'not_allowed', why: 'under_age' });
  const { held, where } = member.getSnapshot();
  assert.deepEqual([held.age!.state, held.birth!.resolution, where!.open!.page], ['unknown', 'missing', 'age_and_consent']);
  assert.deepEqual(await member.save({ do: 'birth_input', birth_date: BIRTH.date }), { kind: 'not_allowed', why: 'no_pass' });
  assert.deepEqual(await member.save({ do: 'adult_check', birth_date: '2015-01-01' }), { kind: 'not_allowed', why: 'under_age' });
});

test('`state_conflict`, and a thing that is gone: it and completion are read again', async () => {
  const { glow, visible } = memberWorld(), { member } = await visible(), account = glow.of();
  account.profile!.visibility = 'restricted';
  assert.deepEqual([await member.save(PAUSE), member.getSnapshot().where!.opens, member.getSnapshot().held.profile!.visibility], [{ kind: 'conflict' }, 'closed', 'restricted']);
  assert.deepEqual(await member.save({ do: 'remove', asset_id: '00000000-0000-4000-8000-000000000777' }), { kind: 'conflict' });
});

test('`idempotency_conflict`, `unsupported_contract` and an answer that is not one are faults: nothing is adopted', async () => {
  const other = { kind: 'own_area', version: 9, area_id: '10100', area_name: 'Elsewhere' }, whole = (data: unknown) => ({ contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', data });
  const forms: Reply[] = [refusal(409, 'idempotency_conflict'), refusal(400, 'unsupported_contract'), { status: 200, body: whole(other) }, { status: 200, body: whole({ ...other, kind: 'own_profile' }) }, { status: 200, body: null }, { status: 500, body: null }, refusal(401, 'forbidden')];
  for (const form of forms) {
    const { server, visible } = memberWorld(), { member } = await visible(), before = member.getSnapshot();
    server.upset('profile/visibility', form);
    assert.deepEqual(await member.save(PAUSE), { kind: 'fault' });
    assert.deepEqual([member.getSnapshot().held, member.getSnapshot().where], [before.held, before.where]);
  }
  // One field more than the contract has.
  const { server, visible } = memberWorld(), { member } = await visible(), { held } = member.getSnapshot();
  server.upset('profile/visibility', answer => ({ status: 200, body: { ...answer.body as object, data: { ...(answer.body as { data: object }).data, extra: 1 } } }));
  // Nothing of that answer is adopted. The app asks what came of the pause, and it had been done (D3).
  const paused = { ...held, profile: { ...held.profile!, version: held.profile!.version + 1, visibility: 'paused' }, completion: { ...held.completion!, visibility: 'paused' } };
  assert.deepEqual([await member.save(PAUSE), member.getSnapshot().held], [{ kind: 'fault' }, paused]);
  // An answer about another photo.
  const photo = held.photos!.items[0]!;
  server.upset('api/v1/media', answer => ({ status: 200, body: { ...answer.body as object, data: { ...photo, asset_id: '00000000-0000-4000-8000-000000000777' } } }));
  const gone = { ...paused, photos: { ...held.photos!, version: held.photos!.version + 1, items: [{ ...photo, version: photo.version + 1, state: 'removal_pending', approved_delivery_ref: null }] }, completion: { ...paused.completion, missing: ['photo'] } };
  assert.deepEqual([await member.save({ do: 'remove', asset_id: photo.asset_id }), member.getSnapshot().held], [{ kind: 'fault' }, gone]);
});

test('a second 401 signs the person out, and nothing of them is left', async () => {
  const { server, visible } = memberWorld(), { member, account } = await visible();
  server.upset('profile/visibility', refusal(401, 'unauthenticated'), refusal(401, 'unauthenticated'));
  assert.deepEqual([await member.save(PAUSE), account.getSnapshot().step, member.getSnapshot().held], [{ kind: 'signed_out' }, 'signed_out', {}]);
});

test('not saved, or saved, and what it moved cannot be read: the old is not shown for the new', async () => {
  const { server, glow, visible } = memberWorld(), { member } = await visible();
  glow.of().profile!.version += 1;
  server.upset('profile/completion', 'never');
  assert.deepEqual([await member.save(NAME), member.getSnapshot().held.completion, member.getSnapshot().where, member.getSnapshot().trouble], [{ kind: 'unread' }, undefined, null, 'no_answer']);
  assert.equal(await member.refresh(), 'read');
  server.upset('profile/completion', 'never');
  assert.deepEqual([await member.save(NAME), member.getSnapshot().where, member.getSnapshot().trouble], [{ kind: 'saved' }, null, 'no_answer']);
});

// -- One command at a time -----------------------------------------------------------------------

test('commands go one after another, each with the version that the one before it left; a second press of the same is one command', async () => {
  const { server, glow, visible, intents } = memberWorld(), { member } = await visible(), before = intents().length, version = glow.of().profile!.version, held = gate();
  server.upset('api/v1/profile', held.hold);
  const all = [member.save(NAME), member.save(NAME), member.save({ do: 'area', area_id: '10100' }), member.save(PAUSE)];
  await quiet();
  assert.deepEqual([intents().length, member.getSnapshot().saving], [before + 1, ['profile', 'area', 'visibility']]);
  held.go();
  assert.deepEqual(await Promise.all(all), Array(4).fill({ kind: 'saved' }));
  assert.deepEqual([versions(intents().slice(before)), member.getSnapshot().saving], [[version, version + 1, version + 2], []]);
});

test('the last word holds: a change asked for again after another of its kind is a command of its own', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), shown = (is: boolean): Save => ({ do: 'profile_field', field: 'gender', value_ids: ['woman'], shown: is });
  await member.save(shown(true));
  const before = intents().length, all = [member.save(shown(false)), member.save(shown(true)), member.save(shown(false)), member.save(shown(false))];
  assert.deepEqual(await Promise.all(all), Array(4).fill({ kind: 'saved' }));
  assert.deepEqual([intents().length - before, glow.of().fields.gender!.shown], [3, false]);
  await Promise.all([PAUSE, { do: 'visibility', action: 'resume' } as const, PAUSE].map(change => member.save(change)));
  assert.equal(glow.of().profile!.visibility, 'paused');
});
test('a repeat that the server answers with something newer is not called saved: what is held now is shown, and the next press is a new command', async () => {
  const { server, glow, visible, sent } = memberWorld(), { member } = await visible(), account = glow.of();
  // Taken back on another phone since.
  account.sensitive = null; await member.read('sensitive');
  const accept: Save = { do: 'sensitive_consent', decision: 'accepted', policy_version: 'consent.sensitive_profile.v1' };
  server.upset('consent/sensitive', 'lost');
  assert.deepEqual(await member.save(accept), { kind: 'unknown' });
  account.sensitive = { ...account.sensitive!, version: 2, state: 'withdrawn' };
  assert.deepEqual([await member.save(accept), member.getSnapshot().held.sensitive!.state], [{ kind: 'changed', gone: [] }, 'withdrawn']);
  assert.deepEqual([await member.save(accept), account.sensitive.state, new Set(sent().slice(-3)).size], [{ kind: 'saved' }, 'accepted', 2]);
  // On this phone: a set that a new answer has moved since.
  const romance: Save = { do: 'preferences', sets: { looking_for: [ROMANCE] } };
  server.upset('profile/preferences', 'lost');
  await member.save(romance); await member.save({ do: 'profile_field', field: 'looking_for', value_ids: ['friendship'] });
  assert.deepEqual(account.sets.looking_for, ['friendship']);
  assert.equal((await member.save(romance)).kind, 'changed');
  assert.deepEqual([await member.save(romance), account.sets.looking_for], [{ kind: 'saved' }, [ROMANCE]]);
});
test('a distance that is no longer offered does not have the ages refused', async () => {
  const { glow, visible } = memberWorld(), { member } = await visible(), { preferences } = glow.of();
  preferences.distance_choice = 'gone'; await member.refresh();
  assert.deepEqual([await member.save({ do: 'filters', minimum_age: 20, maximum_age: 30 }), preferences.distance_choice], [{ kind: 'saved' }, 'anywhere']);
});

// -- "Show me" (D12) -----------------------------------------------------------------------------

test('a "show me" save that goes again by itself is built from the sets just read, and never undoes what an answer moved', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of(), before = intents().length;
  // On another phone, a new answer to "looking for" has moved that set.
  account.fields.looking_for = { ...account.fields.looking_for!, version: 2, value_ids: ['friendship'] }; account.sets.looking_for = ['friendship']; account.preferences.version += 1;
  assert.deepEqual(await member.save({ do: 'preferences', sets: { gender: ['woman'] } }), { kind: 'saved' });
  assert.deepEqual([intents().length - before, account.sets, account.preferences.follows], [2, { gender: ['woman'], orientation: [ALL], looking_for: ['friendship'], relationship_status: [ALL] }, true]);
});
test('a held set that stands in the way is named before anything is sent, also when it is found only after `stale_version`', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of(), save: Save = { do: 'preferences', sets: { looking_for: [ALL] } }, before = intents().length;
  account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; account.sets.orientation = ['queer'];
  glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' };
  await member.refresh();
  assert.deepEqual(await member.save(save), { kind: 'in_the_way', sets: [{ field: 'orientation', why: 'consent', values: ['queer'] }] });
  assert.equal(intents().length, before);
  // D12's way on: that set back at everyone, in the same save.
  assert.deepEqual(await member.save({ do: 'preferences', sets: { looking_for: [ALL], orientation: [ALL] } }), { kind: 'saved' });
  glow.catalog.gender.narrowable = false; glow.catalog.policy_version = 'catalog-2';
  assert.deepEqual(await member.save({ do: 'preferences', sets: { orientation: [ALL] } }), { kind: 'in_the_way', sets: [{ field: 'gender', why: 'not_narrowable', values: ['man'] }] });
  assert.equal(intents().length, before + 2);
  // Step 4 then shows the ages alone, and asks for everyone.
  assert.deepEqual([await member.saveWhomToMeet({ minimum_age: 20, maximum_age: null, genders: [ALL] }), account.sets.gender], [{ kind: 'saved' }, [ALL]]);
});

// -- What one press saves ------------------------------------------------------------------------

test('step 3 saves what is not saved yet: after an interruption no part goes twice, and the words of a profile are kept', async () => {
  const { server, glow, signedIn, intents } = memberWorld(), { member } = await signedIn(), said = { display_name: 'Made Up', looking_for: [ROMANCE], gender: ['woman'] };
  await member.save({ do: 'adult_check', birth_date: BIRTH.date }); await member.save({ do: 'consent', decision: 'accepted', policy_version: 'consent.onboarding.v1' });
  server.upset('profile/fields', answer => answer, answer => answer, 'never');
  const before = intents().length, names = () => intents().slice(before).map(intent => intent.operation === 'profile_field' ? intent.field : intent.operation);
  // The first two requests to that path are reads, before the profile and after it. The third is the command.
  assert.deepEqual([await member.saveAboutYou(said), names()], [{ kind: 'unknown' }, ['profile', 'looking_for']]);
  assert.equal(member.getSnapshot().where!.open!.page, 'looking_for');
  assert.deepEqual([await member.saveAboutYou(said), names()], [{ kind: 'saved' }, ['profile', 'looking_for', 'looking_for', 'gender']]);
  assert.equal(intents()[before + 1]!.meta.idempotency_key, intents()[before + 2]!.meta.idempotency_key);
  glow.of().profile!.summary = 'Some words.';
  await member.saveAboutYou({ ...said, display_name: 'Renamed' });
  assert.deepEqual([names().length, glow.of().profile!.display_name, glow.of().profile!.summary], [5, 'Renamed', 'Some words.']);
});
test('the private questions send nothing without an answer, and no answer before the consent is accepted', async () => {
  const { server, visible, intents } = memberWorld(), { member } = await visible(), before = intents().length, names = () => intents().slice(before).map(intent => intent.operation === 'profile_field' ? intent.field : intent.operation);
  assert.deepEqual([await member.savePrivateAnswers({ policy_version: 'consent.sensitive_profile.v1', orientation: [] }), names()], [{ kind: 'saved' }, []]);
  server.upset('consent/sensitive', answer => answer, 'never');
  assert.deepEqual([await member.savePrivateAnswers({ policy_version: 'consent.sensitive_profile.v1', orientation: ['queer'] }), names()], [{ kind: 'unknown' }, ['sensitive_consent']]);
  assert.equal((await member.savePrivateAnswers({ policy_version: 'consent.sensitive_profile.v1', orientation: ['queer'], relationship_status: ['single'] })).kind, 'saved');
  assert.deepEqual(names(), ['sensitive_consent', 'sensitive_consent', 'orientation', 'relationship_status']);
  assert.deepEqual([(intents().at(-1) as { shown: boolean }).shown, member.getSnapshot().held.fields!.orientation.value_ids], [false, ['queer']]);
  // Taking the consent back removes them.
  assert.equal((await member.save({ do: 'sensitive_consent', decision: 'withdrawn', policy_version: 'consent.sensitive_profile.v1' })).kind, 'saved');
  assert.deepEqual(member.getSnapshot().held.fields!.orientation.value_ids, [NOT_STATED]);
});
test('step 4 saves the ages before the genders, so that an interruption leaves it open', async () => {
  const { server, signedIn, intents } = memberWorld(), { member } = await signedIn();
  await member.save({ do: 'profile', display_name: 'Made Up' }); await member.saveAboutYou({ display_name: 'Made Up', looking_for: ['friendship'], gender: ['man'] });
  server.upset('profile/preferences', answer => answer, answer => answer, 'never');
  assert.deepEqual(await member.saveWhomToMeet({ minimum_age: 30, maximum_age: 40, genders: ['woman'] }), { kind: 'unknown' });
  assert.deepEqual(intents().slice(-2).map(({ operation }) => operation), ['filters', 'preferences']);
  await member.refresh();
  assert.deepEqual([member.getSnapshot().held.filters!.minimum_age, member.getSnapshot().held.start!.show_me_saved], [30, false]);
});
test('birth details that the person did not change go back as the server holds them, the time zone too, and the date is the age state\'s', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of();
  Object.assign(account.birth!.input, { place_label: 'Orléans ', timezone_name: 'Europe/Paris', timezone_provenance: 'support', birth_date: '1990-01-01' }); account.birth!.resolution = 'missing';
  await member.refresh();
  await member.save({ do: 'birth_input', local_time: '05:06:07', place_label: ' Orle\u0301ans' });
  assert.deepEqual((intents().at(-1) as { input: object }).input, { birth_date: BIRTH.date, local_time: '05:06:07', time_precision: 'known', place_label: 'Orléans ', timezone_name: 'Europe/Paris', timezone_provenance: 'support' });
  await member.save({ do: 'birth_input', place_label: ' Beauvai\u0302s ' });
  assert.equal((intents().at(-1) as { input: { place_label: string } }).input.place_label, 'Beauvaîs');
});

// -- Photos --------------------------------------------------------------------------------------

test('a photo\'s bytes are read and checked before a grant is asked for; it goes up with the grant alone, and is remembered in memory', async () => {
  const { server, visible, intents } = memberWorld(), { member } = await visible(), before = intents().length;
  for (const kind of ['invalid', 'oversize', 'pixels', 'unsupported', 'truncated'] as const) assert.deepEqual(await member.addPhoto(syntheticSelection(kind)), { kind: 'invalid', why: 'photo' });
  assert.equal(intents().length, before);
  const held = gate(); server.upset('photo-upload', held.hold);
  const chosen = { ...syntheticSelection(), selectionId: 'second' }, adding = member.addPhoto(chosen); await quiet();
  const { uploading: [uploading], held: { photos }, pictures } = member.getSnapshot();
  assert.deepEqual([uploading, photos!.items.at(-1)!.state, [...pictures.get(uploading!)!]], [photos!.items.at(-1)!.asset_id, 'upload_pending', chosen.bytes]);
  held.go(); assert.deepEqual([await adding, member.getSnapshot().uploading, member.getSnapshot().held.photos!.items.at(-1)!.state], [{ kind: 'saved' }, [], 'quarantined']);
  const { path, headers, init } = server.asked.filter(({ method }) => method === 'PUT').at(-1)!;
  assert.deepEqual([path, headers, init.redirect, init.credentials], ['/photo-upload', { 'Content-Type': 'image/png', 'X-Glow-Upload-Grant': `grant-reference-${uploading}` }, 'error', 'omit']);
});
test('an upload that did not finish is said, whether it was refused or not answered, and trying again removes it first; one that arrived all the same is saved', async () => {
  for (const [upset, arrived] of [['never', false], [{ status: 403, body: null }, false], [{ status: 500, body: null }, false], ['lost', true], [() => ({ status: 403, body: null }), true]] as const) {
    const { server, visible, intents } = memberWorld(), { member } = await visible();
    server.upset('photo-upload', upset);
    const outcome = await member.addPhoto({ ...syntheticSelection(), selectionId: 'second' }), photos = () => member.getSnapshot().held.photos!.items.map(({ state }) => state);
    if (arrived) { assert.deepEqual([outcome, photos()], [{ kind: 'saved' }, ['approved', 'quarantined']]); continue; }
    assert.equal(outcome.kind, 'unfinished'); assert.deepEqual(photos(), ['approved', 'upload_pending']);
    assert.deepEqual(await member.addPhoto({ ...syntheticSelection(), selectionId: 'third' }, (outcome as { asset_id: string }).asset_id), { kind: 'saved' });
    assert.deepEqual([photos(), intents().slice(-2).map(intent => (intent as { action: string }).action)], [['approved', 'removal_pending', 'quarantined'], ['remove', 'request_upload']]);
  }
});
test('a second press while a photo is on its way is the same photo, also after its grant came', async () => {
  const { server, glow, visible } = memberWorld(), { member } = await visible(), held = gate(), chosen = { ...syntheticSelection(), selectionId: 'second' };
  server.upset('photo-upload', held.hold);
  const first = member.addPhoto(chosen); await quiet();
  const second = member.addPhoto(chosen); await quiet(); held.go();
  assert.deepEqual([await first, await second, glow.of().photos.length], [{ kind: 'saved' }, { kind: 'saved' }, 2]);
});
test('a removed photo that the store has taken away meanwhile does not keep the next one from being added', async () => {
  const { glow, visible } = memberWorld(), { member } = await visible(), account = glow.of();
  await member.save({ do: 'remove', asset_id: account.photos[0]!.asset_id });
  account.photos[0]!.state = 'removed'; account.moves += 1;
  assert.deepEqual(await member.addPhoto({ ...syntheticSelection(), selectionId: 'second' }), { kind: 'saved' });
});
test('a grant whose answer was lost is asked for again by the same command, so it uses up one photo and not two', async () => {
  const { server, glow, visible } = memberWorld(), { member } = await visible(), chosen = { ...syntheticSelection(), selectionId: 'second' };
  server.upset('api/v1/media', 'lost');
  assert.deepEqual(await member.addPhoto(chosen), { kind: 'unknown' });
  assert.deepEqual([await member.addPhoto(chosen), glow.of().photos.length], [{ kind: 'saved' }, 2]);
});
test('photos are put in an order by the collection\'s version, and removed by their own', async () => {
  const { glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of();
  await member.addPhoto({ ...syntheticSelection(), selectionId: 'second' }); glow.work(); await member.refresh();
  const [one, two] = account.photos.map(({ asset_id }) => asset_id) as [string, string];
  assert.equal((await member.save({ do: 'reorder', ordered_asset_ids: [two, one] })).kind, 'saved');
  assert.deepEqual(member.getSnapshot().held.photos!.items.map(({ asset_id }) => asset_id), [two, one]);
  assert.deepEqual([...member.getSnapshot().pictures.keys()].sort(), [one, two].sort());
  assert.equal((await member.save({ do: 'remove', asset_id: one })).kind, 'saved');
  assert.deepEqual([...member.getSnapshot().pictures.keys()], [two], 'its picture goes with it');
  assert.deepEqual(versions(intents().slice(-2)), [account.moves - 1, 4]);
});

// -- Whoever is there next -----------------------------------------------------------------------

test('a sign-out, a session\'s end and another sign-in each empty the store at once, while a request is on its way: its answer reaches nobody', async () => {
  for (const way of ['a sign-out', 'an end', 'another sign-in'] as const) for (const on of ['a reading', 'a command', 'a grant', 'an upload'] as const) {
    const { server, store, visible, intents } = memberWorld(), { member, account, sessions } = await visible(), held = gate(), seen: string[] = [];
    server.upset(on === 'a reading' ? 'profile/completion' : on === 'a command' ? 'profile/visibility' : on === 'a grant' ? 'api/v1/media' : 'photo-upload', held.hold);
    const waiting: Promise<string | { kind: string }> = on === 'a reading' ? member.refresh() : on === 'a command' ? member.save(PAUSE) : member.addPhoto({ ...syntheticSelection(), selectionId: 'second' });
    const queued = member.save({ do: 'area', area_id: '10100' }); await quiet();
    const commands = intents().length, writes = store.log.length;
    // The store is empty before anything is written or sent.
    const write = store.write.bind(store); store.write = async (name, value) => { seen.push(JSON.stringify(member.getSnapshot().held)); await write(name, value); };
    let leaving: Promise<unknown>;
    if (way === 'a sign-out') { leaving = account.signOut(); assert.deepEqual(member.getSnapshot(), { held: {}, where: null, reading: false, trouble: null, saving: [], uploading: [], pictures: new Map(), long: false }); }
    else if (way === 'an end') { server.end(server.sessions[0]!); leaving = sessions.ask('access'); await quiet(); }
    else { leaving = account.signIn('another@example.invalid', 'another password'); await quiet(); }
    await leaving; held.go(); const outcomes = await Promise.all([waiting, queued]); await quiet(30);
    assert.deepEqual(outcomes.map(outcome => typeof outcome === 'string' ? outcome : outcome.kind), ['signed_out', on === 'an upload' ? 'saved' : 'signed_out'], `${way}, ${on}`); // an upload holds up nothing else
    assert.ok(seen.every(each => each === '{}'), `${way}, ${on}: ${seen.length} writes`); if (way !== 'an end') assert.ok(store.log.length > writes);
    assert.equal(intents().length, commands, 'nothing of theirs is sent by whoever comes next');
    const { held: now, pictures, uploading, saving } = member.getSnapshot();
    assert.deepEqual([now.profile ?? null, now.birth ?? null, now.age?.birth_date ?? null, pictures.size, uploading, saving], [null, null, null, 0, [], []], `${way}, ${on}`);
    // The grant came too late for the bytes to go anywhere.
    assert.equal(server.count('photo-upload', 'PUT'), on === 'an upload' ? 2 : 1);
    if (way === 'another sign-in') assert.equal(member.getSnapshot().where!.opens, 'age_and_consent');
  }
});
test('a page\'s several changes stop with the person: the rest is not sent for whoever comes next', async () => {
  const { server, glow, visible, intents } = memberWorld(), { member, account } = await visible(), held = gate();
  server.upset('profile/filters', answer => answer, held.hold);
  const saving = member.saveWhomToMeet({ minimum_age: 30, maximum_age: 40, genders: ['woman'] }); await quiet(20);
  const before = intents().length;
  await account.signIn('another@example.invalid', 'another password'); held.go();
  assert.deepEqual([await saving, intents().length, glow.of('another@example.invalid').applied], [{ kind: 'signed_out' }, before, []]);
});
test('a command that waits for the same person\'s "again" is forgotten when they go, and a listener that throws keeps nothing', async () => {
  const { server, visible, sent } = memberWorld(), { member, account } = await visible();
  server.upset('profile/visibility', 'never');
  await member.save(PAUSE);
  const raised: unknown[] = [], catching = (error: unknown) => { raised.push(error); }, others = process.listeners('uncaughtException');
  process.removeAllListeners('uncaughtException'); process.on('uncaughtException', catching);
  try {
    const leave = member.subscribe(() => { throw new Error('a screen'); });
    await account.signOut(); leave(); await settle();
  } finally { process.removeListener('uncaughtException', catching); for (const each of others) process.on('uncaughtException', each); }
  assert.ok(raised.length > 0);
  assert.deepEqual([member.getSnapshot().held, account.getSnapshot().leaving, server.sessions[0]!.alive], [{}, null, false]);
  await account.signIn('someone@example.invalid', 'a long password'); await quiet();
  const last = sent().at(-1);
  assert.deepEqual(await member.save(PAUSE), { kind: 'saved' });
  assert.notEqual(sent().at(-1), last);
});
