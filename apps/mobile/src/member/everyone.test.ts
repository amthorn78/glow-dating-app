import assert from 'node:assert/strict';
import test from 'node:test';
import { OWN, WORDS } from './copy.ts';
import { ALL } from './held.ts';
import * as at from './press.ts';
import { on, page, showMe, text, type On } from './walking.ts';

/** Step 4 says that it now saves everyone, before it does (AC2-C C7; DM-151; the brief's D12). */
const LINE = 'Glow does not offer a choice of genders any more, so this page now saves Everyone. Check it, then press Continue.';
const reads = async ({ member }: On) => { await member.read(...at.SHOWS.whom_to_meet!); };
/** Glow holds "Woman", and the page has read it. */
const begins = async () => { const world = await on('whom_to_meet'); showMe(world.account, 'gender', 'woman'); await reads(world); assert.deepEqual(at.chosenGenders(world.member.getSeen()), ['woman']); return world; };
const off = ({ glow }: On, narrowable = false) => { glow.catalog.gender.narrowable = narrowable; };
/** The page's own line, beside what the last press left there: how often it stands, in all. */
const stands = ({ member }: On): number => { const seen = member.getSeen(); return (at.saysGendersOff(seen) ? 1 : 0) + (text(member)?.includes(LINE) ? 1 : 0); };

test('step 4: the genders are cleared, and "No gender is chosen yet." stands there; then Glow withdraws the choice, and the app reads it: the page says that it now saves everyone, and the next press does', async () => {
  const world = await begins(), { member, account } = world; at.chooseGender(member, 'woman'); await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.at, stands(world)], ['whom_to_meet', WORDS.no_gender, 'genders', 0]);
  off(world); await reads(world); assert.deepEqual([page(member), text(member), stands(world), account.sets.gender, at.chosenGenders(member.getSeen())], ['whom_to_meet', WORDS.no_gender, 1, ['woman'], [ALL]]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['birth', null, [ALL]]);
});
test('step 4: the line that a press itself says of that stands there once, with what is saved already or without', async () => {
  const world = await begins(), { member, account, meddle } = world; at.edit(member, { genders: ['man'], from: '30' }); meddle.on = () => off(world);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.at, account.sets.gender, stands(world)], ['whom_to_meet', `${LINE} ${OWN.saved_already('the ages')}`, 'genders', ['woman'], 1]);
  // The ages are always saved first, so that no press says it alone today.
  const seen = member.getSeen(); assert.equal(at.saysGendersOff({ ...seen, way: { ...seen.way, said: { ...seen.way.said!, text: LINE } } }), false);
  meddle.on = null; await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.gender], ['birth', [ALL]]);
});
test('step 4, as before: with nothing said at the genders the page says it, with a line at the ages too; and where the choice is offered, or everyone is held, it says nothing of it', async () => {
  const world = await begins(), { member, account } = world; assert.equal(stands(world), 0); off(world); await reads(world); assert.deepEqual([text(member), stands(world)], [null, 1]);
  at.edit(member, { from: 'x' }); await at.pressWhomToMeet(member); assert.deepEqual([text(member), stands(world)], [OWN.ages_wrong, 1]); off(world, true); await reads(world); assert.equal(stands(world), 0);
  off(world); showMe(account, 'gender', ALL); await reads(world); assert.equal(stands(world), 0);
});
