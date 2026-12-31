import assert from 'node:assert/strict';
import test from 'node:test';
import type { OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import { backTo, holdsNow, names, on, page, PHOTO, text, type Member } from './walking.ts';

/** Details that are not `missing` are of the date that Glow holds: where the ones read are of another date, that is read before the page says what Glow holds (D10). */
type On = Awaited<ReturnType<typeof on>>;
type State = OwnBirthInput['resolution'];
const type = (member: Member) => at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' });
const becomes = ({ account, glow }: On, resolution: State) => { account.birth!.resolution = resolution; account.recompute(glow.catalog); };
/** Another phone changes the date, which takes a correction, and then gives details for it, which takes none. */
const moves = ({ account, glow }: On, resolution: State = 'pending') => {
  account.corrections -= 1; account.age = { version: account.age.version + 1, birth_date: '1994-03-05' };
  account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: account.birth!.version + 1, resolution, input: { birth_date: '1994-03-05', local_time: '11:11:00', time_precision: 'known', place_label: 'Elsewhere', timezone_name: null, timezone_provenance: null } }; account.recompute(glow.catalog);
};
const HELD = 'March 5, 1994, at 11:11 AM, in Elsewhere';
const PEOPLE = {
  'somebody who has gone back, with two corrections': { resolution: 'pending', begin: async () => { const world = await on('photo'), { member, account } = world; account.corrections = 2; await member.read('limits'); backTo(member, 'birth'); await member.read(...at.SHOWS.birth!); return world; } },
  'somebody without a chart, whose new details gave none either': { resolution: 'unavailable', begin: async () => { const world = await on('photo'), { member, account } = world; account.corrections = 2; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); becomes(world, 'unavailable'); await member.refresh(); await member.read(...at.SHOWS.birth!); return world; } },
} as const;

for (const [who, { resolution, begin }] of Object.entries(PEOPLE)) {
  for (const [how, reads] of Object.entries({ 'under the open sheet': ({ member }: On) => member.read('birth', 'completion'), 'in the save\'s own turn': async ({ member }: On) => { void member.read('birth', 'completion'); } })) test(`15. ${who}: the app reads the details and not the date ${how}: the date is read, the line names Glow's own, and so do the page and the next sheet, whose save goes through`, async () => {
    const world = await begin(), { member, account } = world; type(member); await at.pressBirth(member); moves(world, resolution); const start = names(world).length; await reads(world); await at.saveBirth(member);
    assert.deepEqual([page(member), text(member), member.getSeen().held.age?.birth_date, names(world).length, at.birthClosed(member.getSeen().held)], ['birth', `${OWN.changed} ${holdsNow(HELD)}`, '1994-03-05', start, false]);
    await at.pressBirth(member); assert.equal(member.getSeen().way.check?.birth_date, '1994-03-05');
    await at.saveBirth(member); assert.deepEqual([text(member), account.birth!.input.birth_date, account.birth!.input.local_time, names(world).length], [null, '1994-03-05', '06:40:00', start + 1]);
  });
  test(`16. ${who}: the same, and the date cannot be read then: the page says that something changed and names nothing; the next presses read it, name it, and then open the sheet`, async () => {
    const world = await begin(), { member, meddle } = world; type(member); await at.pressBirth(member); moves(world, resolution); const start = names(world).length; await member.read('birth', 'completion');
    meddle.on = (method, path) => method === 'GET' && path === 'eligibility/adult' ? 'never' : undefined; await at.saveBirth(member);
    assert.deepEqual([page(member), text(member), member.getSeen().held.age, names(world).length], ['birth', OWN.changed, undefined, start]);
    world.answers(); await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([text(member), member.getSeen().way.check, member.getSeen().held.age?.birth_date], [null, null, '1994-03-05']);
    await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([text(member), member.getSeen().way.check], [`${OWN.changed} ${holdsNow(HELD)}`, null]);
    await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([text(member), member.getSeen().way.check?.birth_date, names(world).length], [null, '1994-03-05', start]);
  });
}
test('the details are read before the sheet opens, and the date was not: the same', async () => {
  const world = await PEOPLE['somebody who has gone back, with two corrections'].begin(), { member } = world; type(member); moves(world); await member.read('birth', 'completion'); const start = names(world).length;
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check, names(world).length], [`${OWN.changed} ${holdsNow(HELD)}`, null, start]);
});
test('the number cannot be read either: the date is read all the same, and named', async () => {
  const world = await PEOPLE['somebody who has gone back, with two corrections'].begin(), { member, meddle } = world; type(member); await at.pressBirth(member); moves(world); await member.read('birth', 'completion');
  meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined; await at.saveBirth(member); assert.equal(text(member), `${OWN.changed} ${holdsNow(HELD)}`);
});
test('the date and then the details, where the old values are typed back after a save that was lost: what is said names no date that Glow has not', async () => {
  const world = await PEOPLE['somebody who has gone back, with two corrections'].begin(), { member, meddle } = world; type(member); await at.pressBirth(member); world.lose('birth-input', false); const lost = meddle.on!;
  // The details cannot be read after the answer that is lost, and the date can, before the other phone changes it.
  meddle.on = (method, path) => method === 'GET' && path === 'birth-input' ? 'never' : lost(method, path);
  await at.saveBirth(member); assert.equal(text(member), OWN.unknown); world.answers(); at.edit(member, { time: '4:13:27 am', place: 'Synthetic Place' }); moves(world);
  await at.pressBirth(member); assert.ok(text(member)!.endsWith(holdsNow(HELD)), text(member)!);
});
test('the date moved on and Glow asks for the details once more: the old ones are named with the new date, as before', async () => {
  const world = await PEOPLE['somebody who has gone back, with two corrections'].begin(), { member, account, glow } = world; type(member); await at.pressBirth(member);
  account.birth = { ...account.birth!, version: account.birth!.version + 1, resolution: 'missing', input: { ...account.birth!.input, local_time: '01:02:03' } }; account.age = { version: account.age.version + 1, birth_date: '1994-03-05' }; account.recompute(glow.catalog);
  await member.read('birth', 'age'); await at.saveBirth(member); assert.equal(text(member), OWN.date_changed('March 5, 1994'));
  await at.pressBirth(member); assert.equal(text(member), `${OWN.changed} ${holdsNow('March 5, 1994, at 1:02:03 AM, in Synthetic Place')}`); assert.ok(!text(member)!.includes(WORDS.used_check));
});
test('only the date is in doubt, and it has moved on with other details since: both are read, so that what is said pairs no details with a date that nobody gave them', async () => {
  const world = await PEOPLE['somebody who has gone back, with two corrections'].begin(), { member, account, meddle } = world; account.corrections = 3; type(member); await at.pressBirth(member); let sent = false;
  // The save takes effect and its answer is lost. The details can be read after it, and the date cannot.
  meddle.on = (method, path) => { if (method !== 'GET') { if (sent || path !== 'birth-input') return undefined; sent = true; return 'lost'; } return sent && path === 'eligibility/adult' ? 'never' : undefined; };
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), member.doubts('birth'), member.doubts('age')], ['area', null, false, true]); world.answers(); moves(world); at.back(member);
  // What is read before the page can name anything only asks, each time that it is read (D5).
  const said: string[] = []; meddle.on = (_, path) => { said.push(`${path}: ${at.busy(member.getSeen())}`); return undefined; };
  await at.pressBirth(member); assert.equal(text(member), `${OWN.changed} ${holdsNow(HELD)}`); assert.deepEqual([said.filter(one => !one.endsWith(WORDS.checking)), said.slice(-2)], [[], [`birth-input: ${WORDS.checking}`, `eligibility/adult: ${WORDS.checking}`]]);
});

// -- C8: details that Glow asks for once more are of an older date by nature ------------------------

/** Somebody new, whose sheet is open: the other phone gives the first details and then changes the date, and the app comes back to the front, where the age state alone cannot be read. */
const older = async () => {
  const world = await on('birth'), { member, account, glow, meddle, client } = world; type(member); await at.pressBirth(member);
  account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: 1, resolution: 'missing', input: { birth_date: '1994-03-02', local_time: '11:11:00', time_precision: 'known', place_label: 'Elsewhere', timezone_name: null, timezone_provenance: null } };
  account.corrections -= 1; account.age = { version: account.age.version + 1, birth_date: '1994-03-05' }; account.recompute(glow.catalog);
  meddle.on = (method, path) => method === 'GET' && path === 'eligibility/adult' ? 'never' : undefined; client.account.away(); await client.account.front();
  const { held, way } = member.getSeen(); assert.deepEqual([page(member), held.birth?.resolution, held.age?.birth_date, way.check?.birth_date], ['birth', 'missing', '1994-03-02', '1994-03-02']); return { ...world, start: names(world).length };
};
test('C8, 10. somebody new: the app has the `missing` details and the older date; "Save birth details" reads both, and names the date that Glow holds; the next sheet asks on it, and its save goes through', async () => {
  const world = await older(), { member, account, start } = world; world.answers(); await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), member.getSeen().way.check, names(world).length], ['birth', `${OWN.changed} ${holdsNow(HELD)}`, null, start]);
  await at.pressBirth(member); assert.equal(member.getSeen().way.check?.birth_date, '1994-03-05');
  await at.saveBirth(member); assert.deepEqual([text(member), account.birth!.input.birth_date, account.birth!.input.local_time, names(world).length], [null, '1994-03-05', '06:40:00', start + 1]);
});
test('C8, 11. the same, and the age state cannot be read in the press either: something changed, and nothing is named; the next presses read it, name it, and then open the sheet', async () => {
  const world = await older(), { member, start } = world; await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), member.getSeen().held.age, member.getSeen().way.check, names(world).length], ['birth', OWN.changed, undefined, null, start]); world.answers();
  await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([text(member), member.getSeen().way.check, member.getSeen().held.age?.birth_date], [null, null, '1994-03-05']);
  await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([text(member), member.getSeen().way.check], [`${OWN.changed} ${holdsNow(HELD)}`, null]);
  await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([text(member), member.getSeen().way.check?.birth_date, names(world).length], [null, '1994-03-05', start]);
});
test('AC2-C. somebody new: the other phone has replaced the `missing` details that the app holds, and changed the date once more: the details are read again with their date, and not the date alone', async () => {
  const world = await older(), { member, account, glow, start } = world; world.answers();
  account.birth = { ...account.birth!, version: 3, input: { ...account.birth!.input, birth_date: '1994-03-05', local_time: '09:08:07', place_label: 'A Later Place' } }; account.age = { version: account.age.version + 1, birth_date: '1994-03-06' }; account.recompute(glow.catalog);
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), names(world).length], ['birth', `${OWN.changed} ${holdsNow('March 6, 1994, at 9:08:07 AM, in A Later Place')}`, start]);
});
