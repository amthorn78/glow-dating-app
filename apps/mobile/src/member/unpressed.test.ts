import assert from 'node:assert/strict';
import test from 'node:test';
import { OWN, WORDS } from './copy.ts';
import { ALL } from './held.ts';
import * as at from './press.ts';
import { backTo, on, page, PRESS, text, type Member, type Step } from './walking.ts';

/** Whoever had gone back to a page, and has typed something there that no press has saved, comes back to it after an earlier page (D5; DM-143, CD3). */
type On = Awaited<ReturnType<typeof on>>;
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const opens = async (world: On) => { world.glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await front(world); assert.deepEqual([page(world.member), text(world.member)], ['consent', null]); };
const agree = async ({ member }: On) => { assert.equal(page(member), 'consent'); at.tick(member); await at.pressConsent(member); };
/** The consent takes effect, and neither its answer nor a reading of it comes. */
const loseConsent = ({ meddle }: On) => { let lost = false; meddle.on = (method, path) => { if (path !== 'consent') return undefined; if (method === 'GET') return lost ? 'never' : undefined; if (lost) return undefined; lost = true; return 'lost'; }; };
const AGREES: Record<string, (world: On) => Promise<void>> = {
  'at once': agree,
  'with a press without the tick before': async world => { await at.pressConsent(world.member); assert.equal(text(world.member), WORDS.consent_missing); await agree(world); },
  'with "Back" and forth again before': async world => { const { member } = world; assert.equal(at.back(member), true); assert.equal(page(member), 'date'); await at.pressDate(member); await agree(world); },
  'with the consent\'s own answer lost': async world => { const { member } = world; loseConsent(world); await agree(world); assert.deepEqual([page(member), text(member)], ['consent', OWN.unknown]); world.answers(); await at.pressConsent(member); },
};
const backAt = async (view: Step) => { const world = await on('photo', { skip: false }); backTo(world.member, view); await world.member.read(...at.SHOWS[view]!); return world; };
type Row = Readonly<{ view: Step; type: (member: Member) => unknown; stands: (member: Member) => unknown; own: unknown; holds: (world: On) => unknown; saves?: (member: Member) => Promise<void>; /** Where they stood as the text came. */ over?: string }>;
const time = { view: 'birth', type: (member: Member) => at.edit(member, { time: '6:40 am' }), stands: (member: Member) => at.chosenBirth(member.getSeen()).time, own: '6:40 am', holds: ({ account }: On) => account.birth!.input.local_time === '06:40:00' ? '6:40 am' : account.birth!.input.local_time } as const satisfies Row;
const ROWS: Record<string, Row> = {
  '11. step 2': { view: 'looking_for', type: member => at.edit(member, { looking_for: 'friendship' }), stands: member => at.chosenAnswer(member.getSeen()), own: 'friendship', holds: ({ account }) => account.fields.looking_for!.value_ids[0], saves: async member => { await PRESS.looking_for(member); assert.deepEqual([page(member), text(member)], ['about_you', null]); await PRESS.about_you(member); } },
  '12. step 3': { view: 'about_you', type: member => at.edit(member, { name: 'Typed' }), stands: member => at.chosenName(member.getSeen()), own: 'Typed', holds: ({ account }) => account.profile!.display_name },
  '13. the private page': { view: 'private_questions', type: member => at.edit(member, { orientation: ['bisexual'] }), stands: member => at.privateAnswer(member.getSeen(), 'orientation')?.[0], own: 'bisexual', holds: ({ account }) => account.fields.orientation!.value_ids[0] },
  '14. step 4': { view: 'whom_to_meet', type: member => at.edit(member, { genders: ['man'] }), stands: member => at.chosenGenders(member.getSeen())[0], own: 'man', holds: ({ account }) => account.sets.gender[0] },
  '15. step 5': time,
  '16. step 6': { view: 'area', type: member => at.edit(member, { area: '10180' }), stands: member => at.chosenArea(member.getSeen()), own: '10180', holds: ({ account }) => account.area },
  '17. step 5, the sheet open': { ...time, type: async member => { time.type(member); await at.pressBirth(member); assert.notEqual(member.getSeen().way.check, null); } },
  '18. step 5, the time help open': { ...time, type: member => { time.type(member); at.open(member, 'time_help'); }, over: 'time_help' },
};
for (const [name, { view, type, stands, own, holds, saves = PRESS[view], over = view }] of Object.entries(ROWS)) for (const [how, agrees] of Object.entries(AGREES)) test(`${name}: somebody has gone back there from step 7, has typed something and pressed nothing, and a new consent text comes; they agree ${how}, and are back there with what they typed; put right, it leads to where Glow has them`, async () => {
  const world = await backAt(view), { member } = world, was = holds(world); assert.notEqual(was, own); await type(member); assert.equal(page(member), over); await opens(world); await agrees(world);
  assert.deepEqual([page(member), text(member), member.getSeen().way.check, stands(member), holds(world)], [view, null, null, own, was]);
  await saves(member); assert.deepEqual([page(member), text(member), holds(world)], ['photo', null, own]);
});
for (const [how, agrees] of Object.entries(AGREES)) {
  test(`19. the same with nothing typed: they agree ${how}, and are led to where Glow has them`, async () => {
    for (const view of ['looking_for', 'about_you', 'private_questions', 'whom_to_meet', 'birth', 'area'] as const) { const world = await backAt(view), { member } = world; await opens(world); await agrees(world); assert.deepEqual([page(member), text(member)], ['photo', null], view); }
  });
  test(`20. a date was typed at "Change the date" and never pressed: they agree ${how}, and are led to where Glow has them, from there and from step 5`, async () => {
    for (const back of [true, false]) { const world = await backAt('birth'), { member } = world; at.open(member, 'change_date'); at.edit(member, { new_date: 'March 3, 1994' }); if (back) at.back(member); await opens(world); await agrees(world); assert.deepEqual([page(member), text(member)], ['photo', null]); }
  });
}

// -- What else opens before a page, and what leads nowhere -----------------------------------------

test('nothing is typed at step 6, and the area cannot be read: nothing of theirs stands there, and they are led to where Glow has them', async () => {
  const world = await backAt('area'), { member } = world; world.meddle.on = (method, path) => method === 'GET' && path === 'profile/area' ? 'never' : undefined; await member.moved('area'); await opens(world); assert.equal(member.getSeen().held.area, undefined); await agree(world); assert.equal(page(member), 'photo');
});
test('it is step 4 that opens before the page: the way leads back to what was typed at step 6 all the same', async () => {
  const world = await backAt('area'), { member, account, glow } = world; at.edit(member, { area: '10180' }); Object.assign(account.preferences, { saved: false, version: account.preferences.version + 1 }); account.recompute(glow.catalog); await front(world); assert.equal(page(member), 'whom_to_meet');
  await member.read(...at.SHOWS.whom_to_meet!); await PRESS.whom_to_meet(member); assert.deepEqual([page(member), at.chosenArea(member.getSeen())], ['area', '10180']); await PRESS.area(member); assert.deepEqual([page(member), account.area], ['photo', '10180']);
});
test('a time was typed at step 5, and "Change the date" stood open with a date that was never pressed: the way leads back to step 5', async () => {
  const world = await backAt('birth'), { member } = world; time.type(member); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 3, 1994' }); assert.deepEqual(member.getSeen().way.held ?? [], [], 'no earlier page has opened yet'); await opens(world); await agree(world); assert.deepEqual([page(member), time.stands(member)], ['birth', '6:40 am']); await PRESS.birth(member); assert.equal(page(member), 'photo');
});
test('somebody on their way, whose press said no error: an earlier page opens during it, and what they typed is not held: they come back to it', async () => {
  const world = await on('area'), { member, account } = world;
  // Something could not be read, so the page has "Try again". Before that press reads, there is a new consent text, and another phone does step 6.
  world.server.upset('profile/area', 'never'); await member.read('area'); at.edit(member, { area: '10180' });
  account.area = '35620'; account.profile!.version += 1; world.glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' };
  await at.askAgain(member); assert.deepEqual([page(member), text(member), member.getSeen().way.at], ['consent', null, null]);
  await agree(world); assert.deepEqual([page(member), at.chosenArea(member.getSeen())], ['area', '10180']);
});
test('what is typed is what Glow holds by then: nothing leads back', async () => {
  const world = await backAt('area'), { member, account } = world; at.edit(member, { area: '10180' }); account.area = '10180'; account.profile!.version += 1; await opens(world); await member.read('area'); await agree(world); assert.equal(page(member), 'photo');
  const same = await backAt('whom_to_meet'); at.edit(same.member, { genders: [ALL] }); await opens(same); await agree(same); assert.equal(page(same.member), 'photo');
});
test('what is typed on a page that they have left by "Back" leads nowhere: the page where they stood is the one to come back to', async () => {
  const world = await backAt('area'), { member } = world; at.edit(member, { area: '10180' }); at.back(member); assert.equal(page(member), 'birth'); await opens(world); await agree(world); assert.deepEqual([page(member), at.chosenArea(member.getSeen())], ['photo', '10180']);
});
test('no correction is left, and the form of step 5 is closed as they agree: what was typed holds no page', async () => {
  const world = await backAt('birth'), { member, account } = world; time.type(member); account.corrections = 0; await opens(world); await member.read('limits'); assert.equal(at.birthClosed(member.getSeen().held), true); await agree(world); assert.equal(page(member), 'photo');
});
