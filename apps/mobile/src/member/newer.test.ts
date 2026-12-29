import assert from 'node:assert/strict';
import test from 'node:test';
import type { OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import { BIRTH, type Account } from './testing.ts';
import { backTo, holdsNow, names, on, page, PHOTO, text, type Member } from './walking.ts';

/** Newer birth details count as a newer choice, with one correction too (D10; DM-142, CC2). */
type On = Awaited<ReturnType<typeof on>>;
type State = OwnBirthInput['resolution'];
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
/** Another phone gives details, and what it uses of the corrections is gone. */
const gives = (account: Account, resolution: State = 'pending', { uses = 0, time = '01:02:03' } = {}) => { account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: (account.birth?.version ?? 0) + 1, resolution, input: { birth_date: account.age.birth_date!, local_time: time, time_precision: 'known', place_label: 'Elsewhere', timezone_name: null, timezone_provenance: null } }; account.corrections -= uses; };
const NEWER = 'March 2, 1994, at 1:02:03 AM, in Elsewhere', NAMED = `${OWN.changed} ${holdsNow(NEWER)}`, STALE = `${OWN.details_changed} ${holdsNow(NEWER)}`, CLOSED = `${WORDS.birth_elsewhere} ${holdsNow(NEWER)}`;
const type = (member: Member) => at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' });
const holds = ({ account }: On) => [account.birth!.input.local_time, account.birth!.input.place_label];
/** Somebody back at step 5, whose details are in this state. */
const again = async (state: State, corrections = 1) => { const world = await on('photo'), { member, account } = world; Object.assign(account, { corrections }); account.birth!.resolution = state; await member.refresh(); await member.read('limits'); backTo(member, 'birth'); await member.read(...at.SHOWS.birth!); return world; };
/** The page has named them, nothing went out, and what was typed stands. The next press opens the sheet for the person's own, and that is saved. */
const named = async (world: On, sent: number, takes: string, mine: readonly string[] = ['6:40 am', 'Portland'], saved = ['06:40:00', 'Portland'], says = NAMED) => {
  const { member } = world, { time, place } = at.chosenBirth(member.getSeen()); assert.deepEqual([page(member), text(member), member.getSeen().way.check, names(world).length, time, place, holds(world)], ['birth', says, null, sent, ...mine, ['01:02:03', 'Elsewhere']]);
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check?.local_time, at.whatItTakes(member.getSeen().held)], [null, saved[0], takes]); await at.saveBirth(member); assert.deepEqual([text(member), holds(world)], [null, saved]); assert.notEqual(page(member), 'birth');
};

test('11. the first details came from another phone while others stood typed here, and the app has read them: step 5 names them before the sheet opens, and the next press opens it', async () => {
  const world = await on('birth'), { member, account } = world; type(member); gives(account); await front(world); assert.equal(page(member), 'area'); at.back(member); const start = names(world).length;
  await at.pressBirth(member); await named(world, start, OWN.uses_one);
});
for (const state of ['unavailable', 'ambiguous', 'unsupported', 'missing'] as const) test(`12. the same with details that gave no chart, \`${state}\`: another phone has given others, and they gave none either`, async () => {
  const world = await again(state), { member, account } = world; type(member); gives(account, state); await front(world); const start = names(world).length;
  await at.pressBirth(member); await named(world, start, `${WORDS.one_left} ${WORDS.free}`);
});
test('12. any number of corrections: with two, over details that are being worked on, or that gave a chart', async () => {
  for (const state of ['pending', 'resolved'] as const) { const world = await again(state, 3), { member, account } = world; type(member); gives(account, state, { uses: 1 }); await front(world); const start = names(world).length; await at.pressBirth(member); await named(world, start, OWN.uses_one_of(2)); }
});
test('13. the sheet stands open, and the app reads newer details under it: "Save birth details" names them and nothing goes out; also where the sheet asked for the same as Glow held, and nothing was typed', async () => {
  for (const typed of [true, false]) {
    const world = await again('unavailable'), { member, account } = world; if (typed) type(member); await at.pressBirth(member); assert.notEqual(member.getSeen().way.check, null); gives(account, 'unavailable'); await front(world); assert.notEqual(member.getSeen().way.check, null); const start = names(world).length;
    await at.saveBirth(member); if (typed) await named(world, start, `${WORDS.one_left} ${WORDS.free}`); else await named(world, start, `${WORDS.one_left} ${WORDS.free}`, ['4:13:27 AM', BIRTH.place_label], [BIRTH.local_time, BIRTH.place_label]);
  }
  // Closed again, the page shows what Glow holds where nothing is typed, and that is no news.
  const world = await again('unavailable'), { member, account } = world; await at.pressBirth(member); gives(account, 'unavailable'); await front(world); at.keepEditing(member); assert.equal(at.chosenBirth(member.getSeen()).place, 'Elsewhere');
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check?.local_time], [null, '01:02:03']);
});
test('13. for whoever is there for the first time, or once more since the details gave no chart: the newer ones are being worked on, so that step 5 is done; the open sheet keeps its page, and "Save birth details" names them; so does the next press after "Keep editing", and after "Back"', async () => {
  for (const begin of [() => on('birth'), async () => { const world = await on('photo'), { member, account } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); account.birth!.resolution = 'unavailable'; await member.refresh(); return world; }]) for (const then of [at.saveBirth, at.keepEditing, at.back]) {
    const world = await begin(), { member, account } = world; assert.equal(page(member), 'birth'); type(member); await at.pressBirth(member); gives(account); await front(world); const start = names(world).length;
    assert.deepEqual([page(member), member.getSeen().way.check?.local_time], ['birth', '06:40:00']); await then(member); if (then !== at.saveBirth) { assert.deepEqual([page(member), text(member), member.getSeen().way.check, at.chosenBirth(member.getSeen()).place], ['birth', null, null, 'Portland']); await at.pressBirth(member); }
    await named(world, start, OWN.uses_one);
  }
});
test('13. the number was read with them, and none is left, so that the form is closed under the open sheet: nothing goes out, and they are named', async () => {
  const world = await again('pending'), { member, account } = world; type(member); await at.pressBirth(member); gives(account, 'pending', { uses: 1 }); await member.read('birth', 'limits'); const start = names(world).length;
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), names(world).length, at.birthClosed(member.getSeen().held)], ['birth', CLOSED, start, true]);
});
test('14. they are read between that press and the save\'s own turn: the same', async () => {
  const world = await again('unavailable'), { member, account } = world; type(member); await at.pressBirth(member); gives(account, 'unavailable'); const start = names(world).length;
  void member.read('birth'); await at.saveBirth(member); await named(world, start, `${WORDS.one_left} ${WORDS.free}`);
});
test('15. the save is answered `stale_version`: the page says that they were changed, and then what Glow holds now; so it does where an own save, whose answer was lost, is what came between', async () => {
  const world = await again('unavailable'), { member, account } = world; type(member); await at.pressBirth(member); gives(account, 'unavailable'); const start = names(world).length;
  await at.saveBirth(member); assert.equal(names(world).length, start + 1); await named(world, start + 1, `${WORDS.one_left} ${WORDS.free}`, undefined, undefined, STALE);
  const lost = await on('birth'); type(lost.member); await at.pressBirth(lost.member); lost.lose('birth-input'); await at.saveBirth(lost.member); assert.equal(text(lost.member), OWN.unknown); lost.answers();
  at.edit(lost.member, { time: '7:00 am' }); await at.pressBirth(lost.member); await at.saveBirth(lost.member); assert.deepEqual([page(lost.member), text(lost.member)], ['birth', `${OWN.details_changed} ${holdsNow('March 2, 1994, at 6:40 AM, in Portland')}`]);
  // It is over then: the first time once more is a new command, and what Glow holds is that.
  at.edit(lost.member, { time: '6:40 am' }); await at.pressBirth(lost.member); assert.deepEqual([page(lost.member), text(lost.member)], ['area', null]);
});
for (const when of ['before the sheet opens', 'under the sheet', 'in the save\'s own turn', 'after `stale_version`'] as const) {
  const says = when === 'after `stale_version`' ? STALE : NAMED;
  /** Newer details that have used the one correction; the app has not read the number again. */
  const used = async (state: State, limits = true) => {
    const world = await again(state), { member, account, meddle } = world; type(member); if (when !== 'before the sheet opens') await at.pressBirth(member); gives(account, state, { uses: 1 }); const press = when === 'before the sheet opens' ? at.pressBirth : at.saveBirth;
    if (when === 'before the sheet opens' || when === 'under the sheet') await member.read('birth'); assert.equal(at.correctionsLeft(member.getSeen().held), 1); if (!limits) meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined;
    if (when === 'in the save\'s own turn') void member.read('birth'); await press(member); world.answers(); return { ...world, start: names(world).length };
  };
  test(`16. the other phone has used the one correction, and the newer details are read ${when}: the number is read again as they are named; the sheet then says the right one, or the form is closed`, async () => {
    const open = await used('unavailable'); assert.equal(at.correctionsLeft(open.member.getSeen().held), 0); await named(open, open.start, WORDS.used_check, undefined, undefined, says);
    const { member, start, ...closed } = await used('pending'); assert.deepEqual([page(member), text(member), at.birthClosed(member.getSeen().held)], ['birth', CLOSED, true]);
    await at.pressBirth(member); assert.deepEqual([member.getSeen().way.check, names(closed).length, holds({ member, ...closed })], [null, start, ['01:02:03', 'Elsewhere']]); assert.notEqual(page(member), 'birth');
  });
  test(`17. the number cannot be read, and the newer details are read ${when}: it holds back nothing; they are named, the sheet says that Glow cannot tell, and the person's own are saved`, async () => {
    const world = await used('unavailable', false); assert.equal(at.correctionsLeft(world.member.getSeen().held), null); await named(world, world.start, OWN.corrections_unknown, undefined, undefined, says);
  });
}
test('after `stale_version` the date could not be read, so what Glow holds cannot be said: the page says that the details were changed, and once the date is there, the next press names them before the sheet opens', async () => {
  const world = await again('unavailable'), { member, account, meddle } = world; type(member); await at.pressBirth(member); gives(account, 'unavailable'); let sent = false; meddle.on = (method, path) => { if (method !== 'GET') sent = true; return sent && path === 'eligibility/adult' ? 'never' : undefined; };
  await at.saveBirth(member); world.answers(); assert.deepEqual([page(member), text(member), member.getSeen().held.age], ['birth', OWN.details_changed, undefined]); const start = names(world).length;
  await at.pressOn(member, 'birth', at.pressBirth); assert.equal(text(member), null); await at.pressOn(member, 'birth', at.pressBirth); await named(world, start, `${WORDS.one_left} ${WORDS.free}`);
});
test('nothing is news where nothing is: the same details from another phone, the same as are typed here, another state alone, or none at all; and nothing is asked again', async () => {
  for (const act of [(account: Account) => { account.birth!.version += 1; }, (account: Account) => { gives(account, 'unavailable', { time: '06:40:00' }); account.birth!.input.place_label = ' Portland '; }, (account: Account) => { account.birth!.resolution = 'ambiguous'; }, () => undefined]) {
    const world = await again('unavailable'), { member, account } = world; type(member); act(account); await front(world); await at.pressBirth(member); assert.equal(text(member), null); if (member.getSeen().way.check) await at.saveBirth(member); assert.deepEqual([text(member), account.birth!.input.local_time], [null, '06:40:00']);
  }
});
test('another date and newer details at once: the date is said first, and by the next press the details, before the sheet opens', async () => {
  const world = await again('unavailable', 2), { member, account } = world; type(member); await at.pressBirth(member); account.age = { version: account.age.version + 1, birth_date: '1994-03-03' }; gives(account, 'pending', { uses: 1 }); const start = names(world).length;
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), names(world).length], ['birth', OWN.date_changed('March 3, 1994'), start]);
  await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check, names(world).length], [`${OWN.changed} ${holdsNow('March 3, 1994, at 1:02:03 AM, in Elsewhere')}`, null, start]); await at.pressBirth(member); assert.notEqual(member.getSeen().way.check, null);
});
