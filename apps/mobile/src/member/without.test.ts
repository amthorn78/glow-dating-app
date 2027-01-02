import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Upset } from '../account/testing.ts';
import { ruleFor, type Change } from './change.ts';
import { FIELDS, type Held, type Thing } from './held.ts';
import { BIRTH, memberWorld, quiet } from './testing.ts';

/** What a change can go out without (DM-138, BY1 to BY3): nothing that it is not made from holds it back. */
type Save = Exclude<Change, { do: 'request_upload' }>;
const PRIVATE = 'consent.sensitive_profile.v1', UNDER_18 = '2015-01-01', PASSES = '1994-03-03', LIMITS = 'profile/change-limits', CATALOG = 'profile/catalog', SENSITIVE = 'consent/sensitive';
const WAYS: Record<string, Upset> = { 'the reading is refused': ANSWERS.error(409, 'policy_unresolved'), 'the reading gets no answer': 'never' };

/** Somebody who opens the app anew, and from then on these things cannot be read. */
async function without(way: Upset, ...paths: string[]) {
  const world = memberWorld(), { server, glow } = world, real = server.fetch;
  let blind = false;
  Object.assign(server, { fetch: async (url: string, init: RequestInit) => { const path = blind && init.method === 'GET' ? paths.find(each => url.endsWith(each)) : undefined; if (path) server.upset(path, way); return real(url, init); } });
  const { member } = await world.visible(), account = glow.of();
  assert.deepEqual(await member.savePrivateAnswers({ policy_version: PRIVATE, orientation: ['queer'], relationship_status: ['single'] }), { kind: 'saved' });
  assert.deepEqual(await member.save({ do: 'profile_field', field: 'orientation', value_ids: ['queer'], shown: true }), { kind: 'saved' });
  /** The same one, on a new start, which holds none of them. */
  const start = async () => {
    blind = true;
    const again = (await world.open()).member;
    /** Saves it, with what was asked for by the press before the command went out. */
    const press = async (change: Save) => { const from = server.asked.length, { kind } = await again.save(change), asked = server.asked.slice(from), at = asked.findIndex(({ method }) => method === 'POST'); return [kind, asked.slice(0, at < 0 ? asked.length : at).map(({ path }) => path.replace('/api/v1/', ''))] as const; };
    return { again, press };
  };
  return { ...world, account, start };
}

for (const [name, way] of Object.entries(WAYS)) {
  for (const [where, change, before] of [['at the age check', { do: 'adult_check', birth_date: UNDER_18 }, []], ['among the birth details', { do: 'birth_input', birth_date: UNDER_18 }, []]] as const) test(`a date under 18 ${where} ends the pass also where the change limits cannot be read: ${name}`, async () => {
    const { account, start } = await without(way, LIMITS), { again, press } = await start();
    assert.equal(again.getSnapshot().held.limits, undefined);
    assert.deepEqual(await press(change), ['not_allowed', before], 'nothing is asked for before it goes out');
    assert.deepEqual([account.age.birth_date, account.birth!.resolution, account.profile!.visibility], [null, 'missing', 'incomplete']);
    assert.deepEqual([again.getSnapshot().held.age!.state, again.getSnapshot().where!.shown], ['unknown', 'not_shown']);
  });
  test(`a passing date and a new time go out where the change limits cannot be read: ${name}`, async () => {
    for (const [change, holds] of [[{ do: 'adult_check', birth_date: PASSES }, PASSES], [{ do: 'birth_input', local_time: '05:06:07' }, BIRTH.date]] as const) {
      const { account, start } = await without(way, LIMITS), { press } = await start();
      const [kind, asked] = await press(change);
      assert.deepEqual([kind, asked.includes(LIMITS), account.age.birth_date, account.corrections], ['saved', false, holds, 0], change.do);
    }
  });
  test(`a new member's first date goes out where the change limits cannot be read: ${name}`, async () => {
    const { server, signedIn, glow } = memberWorld(), real = server.fetch;
    Object.assign(server, { fetch: async (url: string, init: RequestInit) => { if (url.endsWith(LIMITS)) server.upset(LIMITS, way); return real(url, init); } });
    const { member } = await signedIn();
    assert.deepEqual([await member.save({ do: 'adult_check', birth_date: BIRTH.date }), glow.of().age.birth_date, member.getSnapshot().held.limits], [{ kind: 'saved' }, BIRTH.date, undefined]);
  });
  test(`each consent that is taken back goes out where the catalog cannot be read: ${name}`, async () => {
    for (const [change, thing] of [[{ do: 'consent', decision: 'withdrawn', policy_version: 'consent.onboarding.v1' }, 'consent'], [{ do: 'sensitive_consent', decision: 'withdrawn', policy_version: PRIVATE }, 'sensitive']] as const) {
      const { account, start } = await without(way, CATALOG), { again, press } = await start();
      assert.equal(again.getSnapshot().held.catalog, undefined);
      const [kind, asked] = await press(change);
      assert.deepEqual([kind, asked.includes(CATALOG), account[thing]!.state], ['saved', false, 'withdrawn'], change.do);
      assert.deepEqual([account.profile!.visibility, account.fields.orientation!.value_ids], change.do === 'consent' ? ['incomplete', ['queer']] : ['visible', ['not-stated']]);
    }
  });
  test(`orientation is hidden where the limits or the private consent cannot be read: ${name}`, async () => {
    for (const path of [LIMITS, SENSITIVE]) {
      const { account, start } = await without(way, path), { press } = await start();
      const [kind, asked] = await press({ do: 'profile_field', field: 'orientation', value_ids: ['queer'], shown: false });
      assert.deepEqual([kind, asked.includes(path), account.fields.orientation!.shown], ['saved', false, false], path);
    }
  });
  test(`step 4 goes out where the starting point cannot be read, since neither of its changes is made from it: ${name}`, async () => {
    const { account, start } = await without(way, 'profile/starting-point'), { again } = await start();
    assert.deepEqual(await again.saveWhomToMeet({ minimum_age: 30, maximum_age: null, genders: ['woman'] }), { kind: 'saved' });
    assert.deepEqual([account.preferences.minimum_age, account.sets.gender], [30, ['woman']]);
  });
}

test('for each kind of change, the command made without a thing that it needs is another one, but for what it names, and for the two that are looked at before a "show me" save', async () => {
  const { visible, glow } = memberWorld(), { member } = await visible();
  await member.savePrivateAnswers({ policy_version: PRIVATE, orientation: ['queer'], relationship_status: ['single'] });
  await member.read('age', 'consent', 'sensitive', 'birth', 'profile', 'fields', 'preferences', 'filters', 'priorities', 'start', 'area', 'photos', 'limits', 'catalog', 'completion'); await quiet();
  const { held } = member.getSnapshot(), asset_id = glow.of().photos[0]!.asset_id;
  const kinds: { readonly [Kind in Change['do']]: readonly (Change & { do: Kind })[] } = {
    consent: [{ do: 'consent', decision: 'accepted', policy_version: 'v' }, { do: 'consent', decision: 'withdrawn', policy_version: 'v' }], sensitive_consent: [{ do: 'sensitive_consent', decision: 'accepted', policy_version: 'v' }, { do: 'sensitive_consent', decision: 'withdrawn', policy_version: 'v' }],
    adult_check: [{ do: 'adult_check', birth_date: PASSES }], birth_input: [{ do: 'birth_input', local_time: '05:06:07' }], profile: [{ do: 'profile', display_name: 'Another Name' }],
    profile_field: FIELDS.map(field => ({ do: 'profile_field', field, value_ids: ['any'] })), preferences: [{ do: 'preferences', sets: { gender: ['man'] } }], filters: [{ do: 'filters', minimum_age: 30, maximum_age: null }], area: [{ do: 'area', area_id: '10100' }],
    priorities: [{ do: 'priorities', rows: { heat: { importance: 60 } } }, { do: 'priorities', number_one: 'heat', rows: {} }],
    visibility: [{ do: 'visibility', action: 'pause' }, { do: 'visibility', action: 'resume' }], request_upload: [{ do: 'request_upload', selection: 'one' }], remove: [{ do: 'remove', asset_id }], reorder: [{ do: 'reorder', ordered_asset_ids: [asset_id] }],
  };
  const made = (change: Change, from: Held) => JSON.stringify(ruleFor(change).intent(from, 'k')), idle: string[] = [];
  for (const change of Object.values(kinds).flat() as Change[]) {
    const { needs, without = [] } = ruleFor(change), whole = made(change, held);
    for (const thing of needs) {
      assert.notEqual(held[thing], undefined, `${change.do}: ${thing} is held`);
      const same = made(change, { ...held, [thing]: undefined }) === whole;
      if (without.includes(thing)) assert.ok(same, `${change.do} is made from ${thing}`);
      else if (same) idle.push(`${change.do}: ${thing}`);
    }
    assert.ok(without.every((thing: Thing) => needs.includes(thing)), `${change.do}: it is read again all the same`);
  }
  assert.deepEqual(idle, ['preferences: fields', 'preferences: sensitive']);
});
