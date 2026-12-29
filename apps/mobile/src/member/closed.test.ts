import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN } from './copy.ts';
import * as at from './press.ts';
import { backTo, holdsNow, names, on, page, PHOTO, text, type Member } from './walking.ts';

/**
 * Where the form of step 5 is closed by the end of a press that was to save something, no line there asks to check, to save or to try
 * again: the page says that the correction is used, and what Glow holds. The next press leads on (D10).
 */
type On = Awaited<ReturnType<typeof on>>;
type State = OwnBirthInput['resolution'];
type Six = readonly [time: string, place: string];
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const OTHERS: Six = ['01:02:03', 'Elsewhere'], MINE: Six = ['06:40:00', 'Portland'];
const type = (member: Member) => at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' });
const becomes = ({ account, glow }: On, resolution: State) => { account.birth!.resolution = resolution; account.recompute(glow.catalog); };
/** Another phone's save, as the server takes it: over details that are being worked on, or that gave a chart, it costs a correction. */
const gives = ({ account, glow }: On, [local_time, place_label]: Six = OTHERS, resolution: State = 'pending') => {
  if (['pending', 'resolved'].includes(account.birth?.resolution ?? '')) { assert.ok(account.corrections > 0, 'the server would not take it'); account.corrections -= 1; }
  account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: (account.birth?.version ?? 0) + 1, resolution, input: { birth_date: account.age.birth_date!, local_time, time_precision: 'known', place_label, timezone_name: null, timezone_provenance: null } }; account.recompute(glow.catalog);
};
/** ... and has changed the date first, which takes a correction, and then given details for it, which takes none. */
const moves = (world: On, six: Six = OTHERS, resolution: State = 'pending') => {
  const { account } = world; assert.ok(account.corrections > 0, 'the server would not take it'); account.corrections -= 1;
  account.age = { version: account.age.version + 1, birth_date: '1994-03-05' }; if (account.birth) account.birth.resolution = 'missing'; gives(world, six, resolution);
};
/** Somebody who has gone back to step 5, with these corrections left. */
const goneBack = async (corrections = 1) => { const world = await on('photo'), { member, account } = world; account.corrections = corrections; await member.read('limits'); backTo(member, 'birth'); await member.read(...at.SHOWS.birth!); return world; };
/** Somebody who has signed up, whose details gave no chart. */
const noChart = async (corrections = 0) => { const world = await on('photo'), { member, account } = world; account.corrections = corrections; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); becomes(world, 'unavailable'); await member.refresh(); await member.read(...at.SHOWS.birth!); assert.equal(page(member), 'birth'); return world; };
const fresh = () => on('birth');

const said = (six: Six, date = 'March 2, 1994') => `${date}, at ${six[0] === OTHERS[0] ? '1:02:03 AM' : '6:40 AM'}, in ${six[1]}`;
const USED = (holds: string) => `${OWN.limit} ${holdsNow(holds)}`;
/** The page says so at step 5, with this many commands of this press's own; then nothing goes out again, and the next press leads on. */
const closed = async (world: On, holds: string, start: number, sent: number) => {
  const { member } = world;
  assert.deepEqual([page(member), text(member), member.getSeen().way.said?.kind, member.getSeen().way.check, names(world).length - start, at.birthClosed(member.getSeen().held)], ['birth', USED(holds), 'error', null, sent, true]);
  await at.pressBirth(member); assert.deepEqual([page(member) === 'birth', text(member), member.getSeen().way.check, names(world).length - start], [false, null, null, sent]);
};
const PEOPLE = { 'somebody who has gone back, with one correction left': () => goneBack(), 'somebody whose details gave no chart, with none left': () => noChart() };

for (const [who, begin] of Object.entries(PEOPLE)) {
  test(`6. ${who}: the other phone gives other details, which the app has not read; "Save birth details"`, async () => {
    const world = await begin(), { member } = world; type(member); await at.pressBirth(member); gives(world); const start = names(world).length;
    await at.saveBirth(member); await closed(world, said(OTHERS), start, 1);
  });
  for (const [how, reads] of Object.entries({ 'reads them under the open sheet': ({ member }: On) => member.read('birth'), 'comes back to the front under the open sheet': front, 'reads them in the save\'s own turn': async ({ member }: On) => { void member.read('birth'); } })) test(`7. ${who}: the same, and the app ${how}`, async () => {
    const world = await begin(), { member } = world; type(member); await at.pressBirth(member); gives(world); const start = names(world).length;
    await reads(world); await at.saveBirth(member); await closed(world, said(OTHERS), start, 0);
  });
  test(`9. ${who}: the save never arrives, and the other phone's details come right then`, async () => {
    const world = await begin(), { member, meddle } = world; type(member); await at.pressBirth(member); const start = names(world).length;
    meddle.on = method => { if (method === 'GET') return undefined; meddle.on = null; gives(world); return 'never'; };
    await at.saveBirth(member); await closed(world, said(OTHERS), start, 1);
  });
}
test('8. somebody who has gone back: another time is typed and not pressed; the app reads the other phone\'s details; "Continue"', async () => {
  const world = await goneBack(), { member } = world; type(member); gives(world); await front(world); const start = names(world).length;
  await at.pressOn(member, 'birth', at.pressBirth); await closed(world, said(OTHERS), start, 0);
});
for (const [who, begin] of Object.entries({ 'somebody new': fresh, 'somebody who has gone back': () => goneBack(), 'somebody without a chart who has one left': () => noChart(1) })) for (const [six, name] of [[OTHERS, 'other details'], [MINE, 'the very same time and place']] as const) for (const read of [false, true]) test(`10. ${who}: the other phone has changed the date as well, with ${name}, which the app has ${read ? 'read' : 'not read'}; "Save birth details"`, async () => {
  const world = await begin(), { member } = world; type(member); await at.pressBirth(member); moves(world, six); const start = names(world).length;
  if (read) await member.read('birth', 'completion'); await at.saveBirth(member); await closed(world, said(six, 'March 5, 1994'), start, 0);
});
test('10. the very same, and the app comes back to the front under the open sheet', async () => {
  for (const begin of [fresh, () => goneBack(), () => noChart(1)]) { const world = await begin(), { member } = world; type(member); await at.pressBirth(member); moves(world, MINE); const start = names(world).length; await front(world); await at.saveBirth(member); await closed(world, said(MINE, 'March 5, 1994'), start, 0); }
});
for (const [name, then] of Object.entries({
  'the other phone has changed the date first, and given details for it': (world: On) => { moves(world); },
  'this save never arrives, and the other phone\'s details come right then': (world: On) => { world.meddle.on = method => { if (method === 'GET') return undefined; world.meddle.on = null; moves(world); return 'never'; }; },
})) test(`11. "Change the date": ${name}. The page says it at step 5`, async () => {
  const world = await goneBack(), { member } = world; at.open(member, 'change_date'); at.edit(member, { new_date: 'March 4, 1994' }); then(world); const start = names(world).length;
  await at.pressNewDate(member); await closed(world, said(OTHERS, 'March 5, 1994'), start, 1);
});
test('11. "Change the date", and the other phone has used the correction on the details alone: the date is refused, and what Glow holds is said with that', async () => {
  const world = await goneBack(), { member } = world; at.open(member, 'change_date'); at.edit(member, { new_date: 'March 4, 1994' }); gives(world); const start = names(world).length;
  await at.pressNewDate(member); await closed(world, said(OTHERS), start, 1);
});
test('what the line names counts as shown: once the form opens again, the next press opens the sheet for the person\'s own and names nothing', async () => {
  const world = await goneBack(), { member, account } = world; type(member); await at.pressBirth(member); gives(world); await at.saveBirth(member); assert.equal(text(member), USED(said(OTHERS)));
  becomes(world, 'unavailable'); await front(world); assert.deepEqual([page(member), at.birthClosed(member.getSeen().held)], ['birth', false]);
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check?.local_time], [null, '06:40:00']); await at.saveBirth(member); assert.equal(account.birth!.input.local_time, '06:40:00');
});
test('a lost command is over once the line has named what Glow holds', async () => {
  const world = await noChart(), { member, account } = world; type(member); await at.pressBirth(member); world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.saveBirth(member); world.answers();
  await at.pressBirth(member); gives(world); await at.saveBirth(member); assert.equal(text(member), USED(said(OTHERS)));
  // The same asked for once more is a new command, so that it meets what Glow holds by then.
  becomes(world, 'unavailable'); await front(world); await at.pressBirth(member); await at.saveBirth(member); assert.deepEqual([text(member), account.birth!.input.local_time], [null, '06:40:00']);
});

// -- Where the page must not say it ---------------------------------------------------------------

test('the very same, sent by the other phone, and the date cannot be read after the refusal: Glow could not check, and nothing says that it did not save', async () => {
  const world = await on('birth'), { member, account, meddle } = world; account.corrections = 0; type(member); await at.pressBirth(member); gives(world, MINE); let sent = false;
  meddle.on = (method, path) => { if (method !== 'GET') sent = true; return method === 'GET' && sent && path === 'eligibility/adult' ? ANSWERS.error(503, 'provider_unavailable', true) : undefined; };
  await at.saveBirth(member); assert.deepEqual([text(member), at.birthClosed(member.getSeen().held)], [OWN.unread, true]);
  world.answers(); await at.pressOn(member, 'birth', at.pressBirth); await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([page(member), text(member)], ['area', null]);
});
test('12. their own save took effect, its answer is lost, and the details cannot be read while the number can: the form looks closed, and nobody knows yet', async () => {
  const world = await goneBack(), { member, account, meddle } = world; type(member); await at.pressBirth(member); world.lose('birth-input', false); const lost = meddle.on!;
  meddle.on = (method, path) => method === 'GET' && path === 'birth-input' ? 'never' : lost(method, path);
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), at.birthClosed(member.getSeen().held), account.birth!.input.local_time], ['birth', OWN.unknown, true, '06:40:00']);
  await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['birth', OWN.unread]);
});
test('13. the form is closed and nothing was to be saved: "Continue" says what it said, where Glow cannot be reached', async () => {
  const world = await goneBack(0), { member } = world; assert.equal(at.birthClosed(member.getSeen().held), true); world.blind(); await at.pressBirth(member); assert.deepEqual([page(member) === 'birth', text(member)], [false, null]);
});
/** A save whose answer is lost, or that does not arrive, and the details cannot be read after it, while the number can. */
const unread = async (world: On, upset: 'lost' | 'never') => {
  const { member, meddle } = world; type(member); await at.pressBirth(member); let sent = false;
  meddle.on = (method, path) => { if (method !== 'GET') { if (sent || path !== 'birth-input') return undefined; sent = true; if (upset === 'never') gives(world); return upset; } return sent && path === 'birth-input' ? 'never' : undefined; };
  await at.saveBirth(member); assert.deepEqual([text(member), at.birthClosed(member.getSeen().held)], [OWN.unknown, true]); world.answers();
};
test('the form was closed as the press began, and what they typed is not what Glow holds once it is read: the same line', async () => {
  const world = await goneBack(), { member } = world; await unread(world, 'never'); const start = names(world).length;
  await at.pressBirth(member); await closed(world, said(OTHERS), start, 0);
});
test('the form was closed as the press began, and Glow holds what they typed, since their own save got through: nothing says that it did not save', async () => {
  const world = await goneBack(), { member } = world; await unread(world, 'lost');
  await at.pressBirth(member); assert.equal(text(member), `${OWN.changed} ${holdsNow(said(MINE))}`);
});
test('the form has closed, and the date typed at "Change the date" is the one that Glow has: that is said, and not that it did not save', async () => {
  const world = await goneBack(), { member, meddle } = world; at.open(member, 'change_date'); at.edit(member, { new_date: 'March 4, 1994' }); let sent = false;
  meddle.on = method => { if (method === 'GET') return sent ? 'never' : undefined; sent = true; return 'never'; };
  await at.pressNewDate(member); assert.deepEqual([page(member), text(member)], ['change_date', OWN.unknown]);
  gives(world); world.answers(); at.edit(member, { new_date: 'March 2, 1994' }); await at.pressNewDate(member); assert.deepEqual([at.birthClosed(member.getSeen().held), text(member)], [true, OWN.same_date]);
});
test('14. a correction is left: each line stays as it is', async () => {
  const sheet = await goneBack(2), { member } = sheet; type(member); await at.pressBirth(member); gives(sheet); await at.saveBirth(member); assert.equal(text(member), `${OWN.details_changed} ${holdsNow(said(OTHERS))}`);
  const never = await goneBack(2); type(never.member); await at.pressBirth(never.member); never.meddle.on = method => { if (method === 'GET') return undefined; never.meddle.on = null; gives(never); return 'never'; }; await at.saveBirth(never.member); assert.equal(text(never.member), OWN.unknown);
  const date = await goneBack(2); type(date.member); await at.pressBirth(date.member); moves(date); await at.saveBirth(date.member); assert.equal(text(date.member), OWN.date_changed('March 5, 1994'));
});
test('14. no chart came out, so that the form is open with none left: the line stays as it is', async () => {
  const world = await goneBack(), { member } = world; type(member); await at.pressBirth(member); gives(world, OTHERS, 'unavailable'); await at.saveBirth(member); assert.deepEqual([at.birthClosed(member.getSeen().held), text(member)], [false, `${OWN.details_changed} ${holdsNow(said(OTHERS))}`]);
});
test('none was left as the press began, and the number cannot be read again: the form is closed all the same, and no line asks to try again', async () => {
  const world = await noChart(), { member, meddle } = world; type(member); await at.pressBirth(member); let sent = false;
  meddle.on = (method, path) => { if (method === 'GET') return path === 'profile/change-limits' ? ANSWERS.error(503, 'provider_unavailable', true) : undefined; if (sent) return undefined; sent = true; gives(world); return 'never'; };
  await at.saveBirth(member); assert.deepEqual([text(member), member.doubts('limits'), at.birthClosed(member.getSeen().held)], [USED(said(OTHERS)), true, true]);
});
test('14. the number cannot be read: the line stays as it is', async () => {
  const world = await goneBack(), { member, meddle } = world; type(member); await at.pressBirth(member); let sent = false;
  meddle.on = (method, path) => { if (method === 'GET') return path === 'profile/change-limits' ? ANSWERS.error(503, 'provider_unavailable', true) : undefined; if (sent) return undefined; sent = true; gives(world); return 'never'; };
  await at.saveBirth(member); assert.deepEqual([text(member), member.doubts('limits')], [OWN.unknown, true]);
});
