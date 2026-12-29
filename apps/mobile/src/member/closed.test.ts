import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import { backTo, holdsNow, names, on, page, PHOTO, text, type Member } from './walking.ts';

/**
 * Where the form of step 5 is closed by the end of a press there or at "Change the date", no line asks to check, to save or to try again: the
 * page says what Glow holds, with nothing before it and nothing of what came of a save (D5's table; D10). The line stands until the person acts, and the form can open again before that:
 * the text under the date says what can still be changed. That the details stay as they are is said only where nothing can be named, and "That did not save" only where
 * Glow has refused that very press for the limit. What is in doubt, and what Glow could not be asked, is said as it is. The next press leads on.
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
const CLOSED = (holds: string) => `${WORDS.birth_elsewhere} ${holdsNow(holds)}`, USED = (holds: string) => `${OWN.limit} ${holdsNow(holds)}`;
/** The page says so at step 5, with this many commands of this press's own; then nothing goes out again, and the next press leads on. */
const closed = async (world: On, holds: string, start: number, sent: number, line = CLOSED) => {
  const { member } = world;
  assert.deepEqual([page(member), text(member), member.getSeen().way.said?.kind, member.getSeen().way.check, names(world).length - start, at.birthClosed(member.getSeen().held)], ['birth', line(holds), line === USED ? 'error' : 'information', null, sent, true]);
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
  await at.pressNewDate(member); await closed(world, said(OTHERS), start, 1, USED);
});
test('what the line names counts as shown: once the form opens again, the next press opens the sheet for the person\'s own and names nothing', async () => {
  const world = await goneBack(), { member, account } = world; type(member); await at.pressBirth(member); gives(world); await at.saveBirth(member); assert.equal(text(member), CLOSED(said(OTHERS)));
  becomes(world, 'unavailable'); await front(world); assert.deepEqual([page(member), at.birthClosed(member.getSeen().held)], ['birth', false]);
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check?.local_time], [null, '06:40:00']); await at.saveBirth(member); assert.equal(account.birth!.input.local_time, '06:40:00');
});
test('a lost command is over once the line has named what Glow holds', async () => {
  const world = await noChart(), { member, account } = world; type(member); await at.pressBirth(member); world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.saveBirth(member); world.answers();
  await at.pressBirth(member); gives(world); await at.saveBirth(member); assert.equal(text(member), CLOSED(said(OTHERS)));
  // The same asked for once more is a new command, so that it meets what Glow holds by then.
  becomes(world, 'unavailable'); await front(world); await at.pressBirth(member); await at.saveBirth(member); assert.deepEqual([text(member), account.birth!.input.local_time], [null, '06:40:00']);
});

// -- Where the page must not say it ---------------------------------------------------------------

test('the very same, sent by the other phone, and the date cannot be read after the refusal: Glow could not check, and nothing says that it did not save', async () => {
  const world = await on('birth'), { member, account, meddle } = world; account.corrections = 0; type(member); await at.pressBirth(member); gives(world, MINE); let sent = false;
  meddle.on = (method, path) => { if (method !== 'GET') sent = true; return method === 'GET' && sent && path === 'eligibility/adult' ? ANSWERS.error(503, 'provider_unavailable', true) : undefined; };
  await at.saveBirth(member); assert.deepEqual([text(member), at.birthClosed(member.getSeen().held)], [WORDS.birth_unchecked, true]);
  world.answers(); await at.pressOn(member, 'birth', at.pressBirth); await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([page(member), text(member)], ['area', null]);
});
test('12. their own save took effect, its answer is lost, and the details cannot be read while the number can: the form looks closed, and nobody knows yet', async () => {
  const world = await goneBack(), { member, account, meddle } = world; type(member); await at.pressBirth(member); world.lose('birth-input', false); const lost = meddle.on!;
  meddle.on = (method, path) => method === 'GET' && path === 'birth-input' ? 'never' : lost(method, path);
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), at.birthClosed(member.getSeen().held), account.birth!.input.local_time], ['birth', OWN.unknown, true, '06:40:00']);
  await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['birth', WORDS.birth_unchecked]);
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
  await at.pressBirth(member); assert.equal(text(member), CLOSED(said(MINE)));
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
  await at.saveBirth(member); assert.deepEqual([text(member), member.doubts('limits'), at.birthClosed(member.getSeen().held)], [CLOSED(said(OTHERS)), true, true]);
});
test('14. the number cannot be read: the line stays as it is', async () => {
  const world = await goneBack(), { member, meddle } = world; type(member); await at.pressBirth(member); let sent = false;
  meddle.on = (method, path) => { if (method === 'GET') return path === 'profile/change-limits' ? ANSWERS.error(503, 'provider_unavailable', true) : undefined; if (sent) return undefined; sent = true; gives(world); return 'never'; };
  await at.saveBirth(member); assert.deepEqual([text(member), member.doubts('limits')], [OWN.unknown, true]);
});

// -- C8: what came of the save, and what the form says ---------------------------------------------

/** Glow takes this phone's next save; then the other phone acts, right then, and no answer comes that tells. */
const TAKEN: Readonly<Record<string, (world: On, then: () => void) => void>> = {
  'the answer is lost': ({ server }, then) => server.upset('api/v1/birth-input', () => { then(); throw new TypeError('the connection closed'); }),
  'the answer cannot be read': ({ server }, then) => server.upset('api/v1/birth-input', () => { then(); return { status: 200, body: {} }; }),
};
const REPLACED: Readonly<Record<string, readonly [begin: () => Promise<On>, then: (world: On) => void]>> = {
  'C8, 1. somebody new': [fresh, world => gives(world)],
  'C8, 2. somebody whose details gave no chart, with one correction left': [() => noChart(1), world => gives(world)],
  'C8, 2. somebody who has gone back, with one left, whose own save uses it and gives no chart': [() => goneBack(), world => { assert.equal(world.account.corrections, 0); becomes(world, 'unavailable'); gives(world); }],
};
for (const [who, [begin, then]] of Object.entries(REPLACED)) for (const [how, loses] of Object.entries(TAKEN)) test(`${who}: Glow takes the save, the other phone gives other details right then, and ${how}: nothing says that it did not save`, async () => {
  const world = await begin(), { member, account } = world; type(member); await at.pressBirth(member); const start = names(world).length, applied = account.applied.length;
  loses(world, () => then(world)); await at.saveBirth(member); assert.deepEqual(account.applied.slice(applied), ['birth_input']); await closed(world, said(OTHERS), start, 1);
});
test('C8, 3. somebody new: the save is taken, its answer is lost and nothing can be read; later the other phone gives other details; "Continue", and "Save birth details", which goes out once more', async () => {
  const world = await fresh(), { member, account } = world; type(member); await at.pressBirth(member); world.lose('birth-input'); await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), account.birth!.input.local_time], ['birth', OWN.unknown, '06:40:00']); world.answers(); gives(world); const start = names(world).length;
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check?.local_time], [null, '06:40:00']); await at.saveBirth(member); await closed(world, said(OTHERS), start, 1);
});
test('C8, 4. somebody who has gone back: "Change the date" is taken, its answer is lost and nothing can be read; the other phone gives details for the new date; "Back", and "Continue" with nothing typed', async () => {
  const world = await goneBack(), { member, account } = world; at.open(member, 'change_date'); at.edit(member, { new_date: 'March 5, 1994' }); world.lose('eligibility/adult'); await at.pressNewDate(member);
  assert.deepEqual([page(member), text(member), account.age.birth_date, account.corrections], ['change_date', OWN.unknown, '1994-03-05', 0]); world.answers(); gives(world); at.back(member); const start = names(world).length;
  await at.pressBirth(member); await closed(world, said(OTHERS, 'March 5, 1994'), start, 0);
});
test('C8, 5. somebody who has gone back: the other phone gives the very same, this save never arrives and nothing can be read; the app then reads the number alone; "Continue"', async () => {
  const world = await goneBack(), { member, meddle } = world; type(member); await at.pressBirth(member); let sent = false;
  meddle.on = method => { if (method === 'GET') return sent ? 'never' : undefined; sent = true; gives(world, MINE); return 'never'; };
  await at.saveBirth(member); assert.equal(text(member), OWN.unknown); world.answers(); await member.read('limits'); assert.equal(at.birthClosed(member.getSeen().held), true); const start = names(world).length;
  await at.pressBirth(member); await closed(world, said(MINE), start, 0);
});
test('C8, 6. somebody who has gone back: their own save took effect, its answer is lost, and only the details cannot be read; "Continue" once they can, and the next press leads on', async () => {
  const world = await goneBack(); await unread(world, 'lost'); const start = names(world).length; await at.pressBirth(world.member); await closed(world, said(MINE), start, 0);
});
test('C8, 8. Glow itself refuses the save at step 5 for the limit: that did not save, and the page says so', async () => {
  const world = await goneBack(), { member, account } = world; type(member); await at.pressBirth(member); account.corrections = 0; const start = names(world).length;
  await at.saveBirth(member); await closed(world, 'March 2, 1994, at 4:13:27 AM, in Synthetic Place', start, 1, USED);
});
test('C8, 9. the date alone is in doubt, on a form that is closed: UNKNOWN stays', async () => {
  const world = await goneBack(), { member, meddle } = world; type(member); await at.pressBirth(member); let sent = false;
  meddle.on = (method, path) => { if (method !== 'GET') { sent = true; gives(world); return 'never'; } return sent && path === 'eligibility/adult' ? 'never' : undefined; };
  await at.saveBirth(member); assert.deepEqual([text(member), at.birthClosed(member.getSeen().held), member.doubts('birth'), member.doubts('age')], [OWN.unknown, true, false, true]);
});
test('C8, 9. Glow could not be asked, also on a closed form: UNREAD stays', async () => {
  const world = await goneBack(), { member } = world; await unread(world, 'never'); world.blind(); await at.pressBirth(member); assert.deepEqual([at.birthClosed(member.getSeen().held), text(member)], [true, WORDS.birth_unchecked]);
});

// -- C9: the line stands until the person acts, and the form can open again before that -------------

/** The form is open, with what they typed, and no line on the page says that the details stay as they are; the next press opens the sheet for the person's own. */
const opens = async ({ member }: On, holds: string, date = '1994-03-02') => {
  const { held } = member.getSeen(), { time, place } = at.chosenBirth(member.getSeen());
  assert.deepEqual([page(member), text(member), at.birthClosed(held), at.lacks('birth', held), time, place], ['birth', CLOSED(holds), false, false, '6:40 am', 'Portland']);
  for (const line of [text(member)!, at.aboutTheDate(held), at.whatItTakes(held)]) assert.ok(!line.includes(OWN.details_closed), line);
  await at.pressBirth(member); assert.deepEqual([page(member), text(member), member.getSeen().way.check?.local_time, member.getSeen().way.check?.birth_date], ['birth', null, '06:40:00', date]);
};
/** Each of them after a press that has closed the form. */
const PRESSED: Readonly<Record<string, () => Promise<On>>> = {
  'somebody new': async () => { const world = await fresh(), { member } = world; type(member); await at.pressBirth(member); TAKEN['the answer is lost']!(world, () => gives(world)); await at.saveBirth(member); return world; },
  ...Object.fromEntries(Object.entries({ 'somebody who has gone back': () => goneBack(), 'somebody whose details had given no chart': () => noChart() }).map(([who, begin]) => [who, async () => { const world = await begin(), { member } = world; type(member); await at.pressBirth(member); gives(world); await at.saveBirth(member); return world; }])),
};
for (const [who, pressed] of Object.entries(PRESSED)) for (const state of ['unavailable', 'ambiguous', 'unsupported'] as const) test(`C9, 2. ${who}: after the press the other phone's details turn out \`${state}\`, and the app comes back to the front: what Glow holds stands, and nothing says that the details stay as they are`, async () => {
  const world = await pressed(), { member } = world; assert.deepEqual([text(member), at.birthClosed(member.getSeen().held)], [CLOSED(said(OTHERS)), true]);
  becomes(world, state); await front(world); await opens(world, said(OTHERS));
});
/** The app has read the other phone's details and not their date. In the press the date cannot be read the first `times`, and the chart fails, if it does, right before the details are read for the second time. */
const partly = async (world: On, times: number, fails: boolean) => {
  const { member, meddle } = world; moves(world); await member.read('birth'); assert.deepEqual([member.getSeen().held.birth?.input.birth_date, member.getSeen().held.age?.birth_date], ['1994-03-05', '1994-03-02']); let dates = 0, details = 0;
  meddle.on = (method, path) => { if (method !== 'GET') return undefined; if (path === 'birth-input' && ++details === 2 && fails) becomes(world, 'unavailable'); return path === 'eligibility/adult' && ++dates <= times ? 'never' : undefined; };
  return () => assert.deepEqual([dates, details], [2, 2]);
};
const THEIRS = said(OTHERS, 'March 5, 1994');
for (const [name, sheet] of [['3. the sheet is open; "Save birth details"', true], ['4. somebody who has gone back, typed and not pressed; "Continue"', false]] as const) test(`C9, ${name}: the app has the other phone's details and not its date, the date cannot be read the first time, and the chart fails before the details are read again`, async () => {
  const world = await goneBack(), { member } = world; type(member); if (sheet) await at.pressBirth(member); const read = await partly(world, 1, true), start = names(world).length;
  await (sheet ? at.saveBirth : at.pressBirth)(member); read(); world.answers(); assert.equal(names(world).length, start); await opens(world, THEIRS, '1994-03-05');
});
test('while the page reads again what it is to name, the button says "Checking.": the number of corrections, and each time that the details and their date are read', async () => {
  const world = await goneBack(), { member, meddle } = world; type(member); await at.pressBirth(member); await partly(world, 1, false); const { on: upsets } = meddle, said: string[] = [];
  meddle.on = (method, path) => { if (method === 'GET') said.push(`${path}: ${at.busy(member.getSeen())}`); return upsets!(method, path); };
  await at.saveBirth(member); assert.deepEqual(said, ['profile/change-limits', 'birth-input', 'eligibility/adult', 'birth-input', 'eligibility/adult'].map(path => `${path}: ${WORDS.checking}`));
});
test('C9, 6. the date cannot be read in the press at all: nothing can be named, and the page could not load; it says that the details stay as they are, and the next press reads the date', async () => {
  for (const sheet of [true, false]) {
    const world = await goneBack(), { member } = world; type(member); if (sheet) await at.pressBirth(member); const read = await partly(world, 2, false), start = names(world).length;
    await (sheet ? at.saveBirth : at.pressBirth)(member); read(); assert.deepEqual([page(member), text(member), at.lacks('birth', member.getSeen().held), at.birthClosed(member.getSeen().held)], ['birth', WORDS.birth_unchecked, true, true]); world.answers();
    await at.pressOn(member, 'birth', at.pressBirth); assert.deepEqual([page(member), text(member), member.getSeen().held.age?.birth_date, names(world).length], ['birth', null, '1994-03-05', start]);
  }
});
