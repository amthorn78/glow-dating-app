import assert from 'node:assert/strict';
import test from 'node:test';
import type { OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import { BIRTH, quiet } from './testing.ts';
import { backTo, holdsNow, names, on, page, PHOTO, PRESS, text, type Member, type Step } from './walking.ts';

/** Another phone gives birth details too: the very same ones are no news, and other ones are named at any number of corrections (D10; DM-143, CD1 and CD2). */
type On = Awaited<ReturnType<typeof on>>;
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const MINE = { time: '6:40 am', precision: 'known', place: 'Portland' } as const, type = (member: Member) => at.edit(member, MINE);
type Six = Partial<Pick<OwnBirthInput['input'], 'birth_date' | 'local_time' | 'place_label'>>;
const SAME: Six = { local_time: '06:40:00', place_label: 'Portland' }, OTHERS: Six = { local_time: '01:02:03', place_label: 'Elsewhere' }, HELD: Six = { local_time: BIRTH.local_time, place_label: BIRTH.place_label };
/** Another phone's save, as the server takes it: others than these cost a correction while a chart is asked for or held. */
const gives = ({ account, glow }: On, six: Six, resolution: OwnBirthInput['resolution'] = 'pending') => {
  if (['pending', 'resolved'].includes(account.birth?.resolution ?? '')) { assert.ok(account.corrections > 0, 'the server would not take it'); account.corrections -= 1; }
  account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: (account.birth?.version ?? 0) + 1, resolution, input: { birth_date: account.age.birth_date!, local_time: null, time_precision: 'known', place_label: '', timezone_name: null, timezone_provenance: null, ...six } }; account.recompute(glow.catalog);
};
const becomes = ({ account, glow }: On, resolution: OwnBirthInput['resolution']) => { account.birth!.resolution = resolution; account.recompute(glow.catalog); };
const holds = ({ account }: On) => [account.birth!.input.local_time, account.birth!.input.place_label];
const NAMED = `${OWN.changed} ${holdsNow('March 2, 1994, at 1:02:03 AM, in Elsewhere')}`;

const back = async () => { const world = await on('photo'); backTo(world.member, 'birth'); await world.member.read(...at.SHOWS.birth!); return world; };
const noChart = async (corrections = 1) => { const world = await on('photo'), { member, account } = world; account.corrections = corrections; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); becomes(world, 'unavailable'); await member.refresh(); await member.read(...at.SHOWS.birth!); assert.equal(page(member), 'birth'); return world; };
/** Who comes, where a save of step 5 leads them, and where they stand once the sheet has closed by itself. */
const PEOPLE: Record<string, Readonly<{ begin: () => Promise<On>; on: Step | 'waiting'; closed: Step | 'waiting' }>> = {
  'somebody new': { begin: () => on('birth'), on: 'area', closed: 'area' }, 'somebody who has gone back': { begin: back, on: 'area', closed: 'birth' }, 'somebody whose details gave no chart': { begin: noChart, on: 'waiting', closed: 'waiting' },
};

for (const [number, [who, { begin, on: leads, closed }]] of Object.entries(PEOPLE).entries()) {
  test(`${number + 1}. ${who}: another phone has given the very same details, and the app has not read that; "Save birth details" leads on as after a save, nothing is written twice, and no correction is used`, async () => {
    const world = await begin(), { member, account } = world; type(member); await at.pressBirth(member); assert.notEqual(member.getSeen().way.check, null); gives(world, SAME); const { corrections, birth } = account, { version } = birth!, asked = world.server.asked.length;
    await at.saveBirth(member); assert.deepEqual([page(member), text(member), member.getSeen().way.check, member.getSeen().way.typed, account.birth!.version, account.corrections], [leads, null, null, {}, version, corrections]);
    // It is known by then that nothing is news, so the number, which `stale_version` has read again, is not read once more for it.
    assert.equal(world.server.asked.slice(asked).filter(({ path }) => path.endsWith('/change-limits')).length, 1);
    // Whoever had gone back goes on one page at a time.
    if (closed === 'birth') { await PRESS.area(member); assert.deepEqual([page(member), text(member)], ['photo', null]); }
  });
  for (const [how, reads] of Object.entries({ 'comes back to the front': front, 'reads them with the number of corrections': ({ member }: On) => member.read('birth', 'limits', 'completion') })) test(`${number + 4}. ${who}: the same, and the app ${how} under the open sheet: the sheet closes, and nothing goes out`, async () => {
    const world = await begin(), { member, account } = world; type(member); await at.pressBirth(member); gives(world, SAME); const { corrections } = account, start = names(world).length; await reads(world);
    assert.deepEqual([page(member), text(member), member.getSeen().way.check, names(world).length], [closed, null, null, start]);
    await at.saveBirth(member); assert.equal(names(world).length, start, 'there is no sheet to press');
    if (closed === 'birth') { await PRESS.birth(member); assert.deepEqual([page(member), text(member)], ['area', null]); await PRESS.area(member); assert.equal(page(member), 'photo'); }
    assert.deepEqual([names(world).length > start, account.corrections, holds(world)], [closed === 'birth' && names(world).length > start, corrections, ['06:40:00', 'Portland']]);
  });
}
test('7. the details gave no chart since Glow could not work one out, nothing is typed, and another phone has sent the same ones again: "Save birth details" leads to the page that waits', async () => {
  const world = await noChart(), { member, account } = world; await at.pressBirth(member); assert.equal(member.getSeen().way.check?.local_time, BIRTH.local_time); gives(world, HELD); const { version } = account.birth!;
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), account.birth!.version, account.corrections], ['waiting', null, version, 1]);
  // The same, read under the sheet.
  const read = await noChart(); await at.pressBirth(read.member); gives(read, HELD); const start = names(read).length; await front(read); assert.deepEqual([page(read.member), read.member.getSeen().way.check, names(read).length], ['waiting', null, start]);
});
for (const [name, corrections, takes] of [['8. no correction is left', 0, WORDS.used_check], ['9. one correction is left', 1, `${WORDS.one_left} ${WORDS.free}`]] as const) for (const [who, begin] of [['they stand where Glow has them', () => noChart(corrections)], ['they have gone back', async () => { const world = await on('photo'); world.account.corrections = corrections; becomes(world, 'unavailable'); await world.member.refresh(); await world.member.read(...at.SHOWS.birth!); world.member.note(world.member.getSeen().way.of, { at: 'birth' }); return world; }]] as const) test(`${name}, and the details gave no chart; ${who}. Another time is typed and not pressed; another phone gives other details, which the app reads while Glow works on them, and once more when they gave no chart either: the page names them, the sheet does not open, and the next press opens it`, async () => {
  const world = await begin(), { member } = world; assert.equal(page(member), 'birth'); type(member); gives(world, OTHERS); await front(world); await member.read('limits'); assert.equal(at.birthClosed(member.getSeen().held), corrections === 0);
  becomes(world, 'unavailable'); await front(world); assert.deepEqual([page(member), at.chosenBirth(member.getSeen()).time], ['birth', '6:40 am']); const start = names(world).length;
  await at.pressBirth(member); assert.deepEqual([page(member), text(member), member.getSeen().way.check, names(world).length, holds(world)], ['birth', NAMED, null, start, ['01:02:03', 'Elsewhere']]);
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check?.local_time, at.whatItTakes(member.getSeen().held)], [null, '06:40:00', takes]);
  await at.saveBirth(member); assert.deepEqual([text(member), holds(world)], [null, ['06:40:00', 'Portland']]);
});
for (const together of [false, true]) test(`10. somebody new, the sheet open: step 5 is done on another phone with other details, and then there is a new consent text${together ? ', which the app reads with them' : ''}; they agree, and are back at step 5; the next press names the other phone's details, and then their own are saved`, async () => {
  const world = await on('birth'), { member, account, glow } = world; type(member); await at.pressBirth(member); gives(world, OTHERS); if (!together) { await front(world); assert.deepEqual([page(member), member.getSeen().way.check?.local_time], ['birth', '06:40:00']); }
  glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await front(world); assert.equal(page(member), 'consent'); at.tick(member); await at.pressConsent(member);
  assert.deepEqual([page(member), text(member), at.chosenBirth(member.getSeen()).time, holds(world)], ['birth', null, '6:40 am', ['01:02:03', 'Elsewhere']]);
  await at.pressBirth(member); assert.deepEqual([page(member), text(member), member.getSeen().way.check], ['birth', NAMED, null]); await PRESS.birth(member); assert.deepEqual([page(member), text(member), holds(world), account.corrections], ['area', null, ['06:40:00', 'Portland'], 0]);
});

// -- What the sheet still has to ask --------------------------------------------------------------

test('the same details that gave no chart either: the open sheet still asks, since a save of them can ask for one again', async () => {
  for (const resolution of ['unavailable', 'missing', 'ambiguous', 'unsupported'] as const) { const world = await noChart(), { member } = world; type(member); await at.pressBirth(member); gives(world, SAME, resolution); await front(world); assert.deepEqual([page(member), member.getSeen().way.check?.local_time], ['birth', '06:40:00'], resolution); }
});
test('the same time and place on another date are not the same details: the sheet stays, nothing goes out, and the page says the new date', async () => {
  for (const begin of [() => on('birth'), () => noChart(2)]) {
    const world = await begin(), { member, account } = world; type(member); await at.pressBirth(member); account.age = { version: account.age.version + 1, birth_date: '1994-03-03' }; account.corrections -= 1; if (account.birth) account.birth.resolution = 'missing'; gives(world, SAME); await front(world); await member.read('age'); const start = names(world).length;
    assert.deepEqual([page(member), member.getSeen().way.check?.birth_date], ['birth', BIRTH.date]); await at.saveBirth(member); assert.deepEqual([page(member), text(member), names(world).length], ['birth', OWN.date_changed('March 3, 1994'), start]);
  }
});
test('the very same, and then the date was changed and changed back, so that Glow asks for them once more: they are not done, and the page says so', async () => {
  const world = await noChart(), { member, account } = world; type(member); await at.pressBirth(member); gives(world, SAME, 'missing'); await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), at.chosenBirth(member.getSeen()).time], ['birth', `${OWN.details_changed} ${holdsNow('March 2, 1994, at 6:40 AM, in Portland')}`, '6:40 am']); await PRESS.birth(member); assert.deepEqual([page(member), account.birth!.resolution], ['waiting', 'pending']);
});
test('the same details are sent again since Glow could not work a chart out, the save takes effect, and neither its answer nor a reading comes: the page says that it cannot tell, and once Glow answers the next press leads to the page that waits', async () => {
  const world = await noChart(), { member } = world; await at.pressBirth(member); world.lose('birth-input'); await at.saveBirth(member); assert.deepEqual([page(member), text(member)], ['birth', OWN.unknown]); world.answers(); await PRESS.birth(member); assert.equal(page(member), 'waiting');
});
test('"about right" where the other phone has said "exact" is another answer: the sheet stays, and the other one is named', async () => {
  const world = await on('birth'), { member } = world; at.edit(member, { ...MINE, precision: 'approximate' }); await at.pressBirth(member); gives(world, SAME); await front(world); assert.notEqual(member.getSeen().way.check, null);
  await at.saveBirth(member); assert.equal(text(member), `${OWN.changed} ${holdsNow('March 2, 1994, at 6:40 AM, in Portland')}`);
});
test('the same details are read as the save waits for its turn: it leads on, and no correction is used', async () => {
  for (const { begin, on: leads } of Object.values(PEOPLE)) { const world = await begin(), { member, account } = world; type(member); await at.pressBirth(member); gives(world, SAME); const { corrections, birth } = account; void front(world); await at.saveBirth(member); assert.deepEqual([page(member), text(member), account.birth!.version, account.corrections], [leads, null, birth!.version, corrections]); }
});
test('the save waits for its turn, and two readings come before it: the same details, and then other ones. Those are named, and nothing goes out', async () => {
  const world = await noChart(), { member, account, meddle } = world; await at.pressBirth(member); gives(world, HELD); const start = names(world).length; let births = 0;
  meddle.on = (method, path) => { if (method === 'GET' && path === 'birth-input' && ++births === 2) { gives(world, OTHERS); account.corrections = 1; } return undefined; };
  void member.read('birth'); void member.read('birth'); await at.saveBirth(member); world.answers();
  assert.deepEqual([page(member), text(member), names(world).length, holds(world), at.chosenBirth(member.getSeen()).place], ['birth', NAMED, start, ['01:02:03', 'Elsewhere'], BIRTH.place_label]);
});
test('other details come first, and the very same ones while the page reads the number of corrections: nothing is named that is typed here, and the save leads on', async () => {
  const world = await noChart(), { member, account, meddle } = world; type(member); await at.pressBirth(member); gives(world, OTHERS, 'unavailable'); let births = 0;
  meddle.on = (method, path) => { if (method !== 'GET' || path !== 'birth-input') return undefined; births += 1; if (births === 1) void member.read('birth', 'completion'); if (births === 2) gives(world, SAME); return undefined; };
  await at.saveBirth(member); world.answers(); assert.deepEqual([page(member), text(member), holds(world), account.corrections], ['waiting', null, ['06:40:00', 'Portland'], 1]); assert.equal(births, 2);
});
test('the same before the sheet opens: other details were read, and the very same ones come while the page reads the number: step 5\'s button leads on, and no sheet opens', async () => {
  for (const { begin, on: leads } of [{ begin: noChart, on: 'waiting' }, { begin: async () => { const world = await back(); becomes(world, 'unavailable'); world.member.note(world.member.getSeen().way.of, { at: 'birth' }); await front(world); return world; }, on: 'area' }]) {
    const world = await begin(), { member, account, meddle } = world; type(member); gives(world, OTHERS, 'unavailable'); await front(world); assert.equal(page(member), 'birth'); const start = names(world).length;
    meddle.on = (method, path) => { if (method === 'GET' && path === 'birth-input') gives(world, SAME); return undefined; };
    void member.read('birth', 'completion'); await at.pressBirth(member); world.answers(); assert.deepEqual([page(member), text(member), member.getSeen().way.check, names(world).length, account.corrections], [leads, null, null, start, 1]);
  }
});
test('somebody else signs in while the page reads the number: nothing of the press goes on with what is theirs', async () => {
  const world = await noChart(), { member, meddle, client } = world; type(member); gives(world, OTHERS, 'unavailable'); await front(world); world.glow.settled('another@example.invalid'); let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; });
  meddle.on = (method, path) => { if (method !== 'GET' || path !== 'profile/change-limits') return undefined; meddle.on = null; return async answer => { await until; return answer; }; };
  const pressed = at.pressBirth(member); await quiet(); await client.account.signIn('another@example.invalid', 'another password'); await quiet(); at.edit(member, { time: '9:00 am' }); const theirs = structuredClone({ ...member.getSeen().way, of: null }); go(); await pressed; await quiet();
  assert.equal(page(member), 'own'); assert.deepEqual({ ...member.getSeen().way, of: null }, theirs);
});
test('after an own save whose answer was lost, and that another phone has overtaken with the very same details, the next save leads on', async () => {
  const world = await on('birth'), { member, account } = world; type(member); await at.pressBirth(member); world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.saveBirth(member); assert.equal(text(member), OWN.unknown); world.answers();
  await at.pressBirth(member); gives(world, SAME); await at.saveBirth(member); assert.deepEqual([page(member), text(member), account.birth!.version], ['area', null, 1]);
});
