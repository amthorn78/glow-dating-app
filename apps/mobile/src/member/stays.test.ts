import assert from 'node:assert/strict';
import test from 'node:test';
import { OWN } from './copy.ts';
import { ALL } from './held.ts';
import * as at from './press.ts';
import { quiet } from './testing.ts';
import { AREA, FILL, holdsNow, names, on, page, PHOTO, PRESS, text, type Member, type Step } from './walking.ts';

/** What was said of a press goes with its page, and a page that says an error stays until the person acts (D5; the review's finding 5; DM-141, CB3). */
type On = Awaited<ReturnType<typeof on>>;
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const WHERE = ['profile/completion', 'profile/starting-point'];

for (const [view, next] of [['date', 'consent'], ['consent', 'looking_for'], ['about_you', 'private_questions'], ['private_questions', 'whom_to_meet'], ['whom_to_meet', 'birth'], ['birth', 'area'], ['area', 'photo']] as [Exclude<Step, 'looking_for' | 'photo'>, Step][]) test(`${view}: "Saved. Glow could not load what comes next." goes as the page moves on by itself, and what comes next has loaded`, async () => {
  const world = await on(view, { skip: false }), { member, meddle } = world; FILL[view](member); meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined;
  await PRESS[view](member); assert.deepEqual([page(member), text(member)], [view, OWN.saved_on]); world.answers();
  await front(world); assert.deepEqual([page(member), member.getSeen().way.said], [next, null]);
});
test('step 4: a save of "Woman" is lost; "Man" is chosen and pressed, and the page names "Woman" and saves nothing; the app comes back to the front and reads that step 4 is done: the page stays with its line, and the next press saves "Man"', async () => {
  const world = await on('whom_to_meet'), { member, account } = world; at.chooseGender(member, 'woman'); world.lose('profile/preferences'); await at.pressWhomToMeet(member);
  assert.deepEqual([page(member), account.sets.gender], ['whom_to_meet', ['woman']]); world.answers(); at.edit(member, { genders: ['man'] });
  await at.pressWhomToMeet(member); const said = `${OWN.changed} ${holdsNow('Label of woman')}`; assert.deepEqual([page(member), text(member), account.sets.gender], ['whom_to_meet', said, ['woman']]);
  await front(world); assert.equal(member.getSeen().where!.open!.page, 'birth'); assert.deepEqual([page(member), text(member), account.sets.gender], ['whom_to_meet', said, ['woman']]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['birth', null, ['man']]);
});
/** A save that did not arrive, on a page that another phone then does: what is typed here is not saved. */
const undone = async (view: 'about_you' | 'whom_to_meet' | 'area') => {
  const world = await on(view), { member, account, meddle, glow } = world; if (view === 'whom_to_meet') at.chooseGender(member, 'woman'); else FILL[view](member); meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS[view](member); world.answers(); assert.equal(text(member), OWN.unknown);
  if (view === 'area') { account.area = '10100'; account.profile!.version += 1; } else if (view === 'whom_to_meet') { Object.assign(account.preferences, { saved: true, version: account.preferences.version + 1 }); account.sets.gender = [ALL]; }
  else { const value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false }); account.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000800', version: 1, display_name: 'Elsewhere', summary: '', visibility: 'incomplete' }; account.fields = { gender: value('man'), looking_for: value('romantic-relationship') }; }
  account.recompute(glow.catalog); await front(world); return world;
};
for (const view of ['about_you', 'whom_to_meet', 'area'] as const) test(`${view}: the press did not save, and another phone has done the step since: the page stays also while the person goes on typing, what is typed here is not passed by, and "Back" leaves it as ever`, async () => {
  const world = await undone(view), { member } = world; assert.deepEqual([page(member), text(member)], [view, OWN.unknown]);
  const typed: Record<typeof view, (one: Member) => void> = { about_you: one => at.edit(one, { name: 'Typed' }), whom_to_meet: one => at.edit(one, { genders: ['man'] }), area: one => at.edit(one, { area: '10180' }) };
  typed[view](member); assert.deepEqual([page(member), text(member)], [view, null]); await front(world); assert.equal(page(member), view);
  let presses = 0; for (; page(member) === view && presses < 4; presses += 1) await PRESS[view](member); const { profile, sets, area } = world.account;
  assert.deepEqual({ about_you: profile!.display_name, whom_to_meet: sets.gender[0], area }[view], { about_you: 'Typed', whom_to_meet: 'man', area: '10180' }[view]); assert.ok(presses <= 2, String(presses));
  const other = await undone(view); assert.equal(at.back(other.member), true); assert.notEqual(page(other.member), view); assert.equal(other.member.getSeen().way.said, null);
});
test('what is held as it was asked for by then leads on by the next press, and nothing goes out again', async () => {
  const world = await on('area'), { member } = world; at.edit(member, { area: AREA }); world.lose('profile/area'); await PRESS.area(member); assert.equal(text(member), OWN.unknown); world.answers(); const sent = names(world).length;
  await front(world); assert.deepEqual([page(member), text(member)], ['area', OWN.unknown]); await PRESS.area(member); assert.deepEqual([page(member), text(member), names(world).length], ['photo', null, sent]);
});
test('an error holds its page no longer than it stands: the next press saves and cannot load what comes next, and once the app has read that the page moves on by itself, as it does with no error before', async () => {
  for (const view of ['about_you', 'whom_to_meet', 'area'] as const) {
    const world = await on(view), { member, meddle } = world; FILL[view](member); meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS[view](member); assert.deepEqual([page(member), text(member)], [view, OWN.unknown]);
    meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined; await PRESS[view](member); assert.deepEqual([page(member), text(member)], [view, OWN.saved_on]); world.answers();
    await front(world); assert.deepEqual([page(member), member.getSeen().way.said, member.getSeen().way.typed], [{ about_you: 'private_questions', whom_to_meet: 'birth', area: 'photo' }[view], null, {}], view);
  }
});
test('a page that the server\'s answers put before it still comes, and the line does not come back with the page', async () => {
  const world = await on('area'), { member, meddle, glow } = world; at.edit(member, { area: AREA }); meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS.area(member); world.answers(); assert.equal(text(member), OWN.unknown);
  glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await front(world); assert.deepEqual([page(member), member.getSeen().way.said], ['consent', null]);
  at.tick(member); await at.pressConsent(member); assert.deepEqual([page(member), text(member), member.getSeen().way.typed.area], ['area', null, AREA]);
});
test('the waiting page holds nobody: it says that Glow could not check, and once the profile is ready the page that says so comes, without that line', async () => {
  const world = await on('photo'), { member, meddle, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); assert.equal(page(member), 'waiting');
  meddle.on = () => 'never'; await at.askAgain(member); assert.deepEqual([page(member), text(member)], ['waiting', OWN.cannot_reach]); world.answers(); glow.work();
  await front(world); await quiet(); assert.deepEqual([page(member), member.getSeen().way.said], ['ready', null]);
});
