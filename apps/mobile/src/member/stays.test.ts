import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL } from './held.ts';
import * as at from './press.ts';
import { quiet } from './testing.ts';
import { AREA, FILL, holdsNow, names, on, page, PHOTO, PRESS, text, type Member, type Step } from './walking.ts';

/** What was said of a press goes with its page, and a page that says an error stays until the person acts (D5; the review's finding 5; DM-141, CB3). */
type On = Awaited<ReturnType<typeof on>>;
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const WHERE = ['profile/completion', 'profile/starting-point'], member_ = ({ member }: On) => member.getSeen().way;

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
test('a page that an error held is no page that the person went back to: once it is put right it leads to where the server has the person, and not through every step after it', async () => {
  const done = async (own: 'own' | 'area') => { const world = await on(own === 'area' ? 'area' : 'photo'), { member, glow } = world; if (own === 'own') { await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); at.leaveReady(member); } assert.equal(page(member), own); return world; };
  for (const own of ['own', 'area'] as const) {
    const world = await done(own), { member, glow } = world; glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await front(world); assert.equal(page(member), own === 'own' ? 'own' : 'consent');
    // Once sign-up is over the consent opens from the member's own page (D17).
    const view = own === 'own' ? 'your_consent' : 'consent', press = own === 'own' ? at.pressGive : at.pressConsent; if (own === 'own') at.openPage(member, 'your_consent');
    await press(member); assert.deepEqual([page(member), text(member)], [view, WORDS.consent_missing]); const start = names(world).length; at.tick(member); await press(member);
    assert.deepEqual([page(member), text(member), names(world).slice(start)], [own, null, ['consent']], own);
  }
  // Step 5 opens again for somebody whose photo is there: the details gave no chart.
  const world = await on('photo'), { member, account } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); account.birth!.resolution = 'ambiguous'; await member.refresh(); assert.equal(page(member), 'birth');
  await at.pressBirth(member); assert.equal(text(member), WORDS.nothing_changed); at.edit(member, { place: 'Another Place' }); await at.pressBirth(member); await at.saveBirth(member); assert.deepEqual([page(member), text(member)], ['waiting', null]);
});
test('an error on a later page holds nothing while an earlier one stands, also where the app does not know for a moment where the person is', async () => {
  const world = await on('area'), { member, meddle, glow } = world; at.edit(member, { area: AREA }); meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS.area(member); world.answers();
  glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await front(world); assert.equal(page(member), 'consent'); at.tick(member); const pages: string[] = []; member.subscribe(() => { if (pages.at(-1) !== page(member)) pages.push(page(member)); });
  meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined; await at.pressConsent(member); assert.deepEqual([pages, text(member)], [['consent'], OWN.saved_on]);
});
for (const view of ['date', 'consent', 'whom_to_meet', 'birth', 'area'] as const) test(`${view}: "Try again" after a save that took effect and got no answer: that is an act too, and with nothing left here that Glow does not hold the page moves on`, async () => {
  const world = await on(view), { member } = world, last = { date: 'eligibility/adult', consent: 'consent', whom_to_meet: 'profile/preferences', birth: 'birth-input', area: 'profile/area' }[view]; FILL[view](member); let lost = false;
  world.meddle.on = (method, path) => { if (method === 'GET') return lost ? 'never' : undefined; if (path !== last || lost) return undefined; lost = true; return 'lost'; };
  await PRESS[view](member); assert.deepEqual([page(member), text(member)!.startsWith(OWN.unknown)], [view, true]); world.answers(); await at.askAgain(member);
  assert.deepEqual([page(member), text(member)], [{ date: 'consent', consent: 'looking_for', whom_to_meet: 'birth', birth: 'area', area: 'photo' }[view], null]);
});
test('"Try again" does not lead past what did not save: the page stays while something else stands on it than Glow holds, and while nothing could be read', async () => {
  const world = await undone('area'), { member } = world; await at.askAgain(member); assert.deepEqual([page(member), at.chosenArea(member.getSeen())], ['area', AREA]); await PRESS.area(member); if (page(member) === 'area') await PRESS.area(member); assert.deepEqual([page(member), world.account.area], ['photo', AREA]);
});
test('"Try again" does not lead past a birth date that did not arrive while Glow holds another one, nor past a choice that is only thought to be held', async () => {
  const one = await on('date'); FILL.date(one.member); one.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressDate(one.member); one.answers(); one.account.age = { version: 2, birth_date: '1994-03-05' };
  await at.askAgain(one.member); assert.equal(page(one.member), 'date'); await at.pressDate(one.member); assert.equal(page(one.member), 'consent');
  // "Man" took effect and got no answer. Everyone, which stood there before, is chosen again: that is no longer what Glow holds.
  const four = await on('whom_to_meet'), { member, account } = four; at.chooseGender(member, 'man'); four.lose('profile/preferences'); await at.pressWhomToMeet(member); at.edit(member, { genders: [ALL] }); four.answers(); await at.askAgain(member);
  assert.deepEqual([page(member), member.doubts('preferences'), account.sets.gender], ['whom_to_meet', false, ['man']]); await at.pressWhomToMeet(member); if (page(member) === 'whom_to_meet') await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.gender], ['birth', [ALL]]);
});
test('a page that an error holds before the pages after sign-up is still there with its line where the app no longer knows where the person is', async () => {
  const world = await on('photo'), { member, account, glow, meddle } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); account.birth!.resolution = 'ambiguous'; await member.refresh(); await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['birth', WORDS.nothing_changed]);
  account.birth!.resolution = 'resolved'; glow.work(); await front(world); assert.deepEqual([page(member), member.getSeen().where!.opens], ['birth', 'own']);
  // The save is refused for something else, and what says where the person is cannot be read after it.
  account.corrections = 1; at.edit(member, { place: 'Another Place' }); await at.pressBirth(member); meddle.on = (method, path) => method !== 'GET' ? ANSWERS.error(409, 'state_conflict') : WHERE.includes(path) ? 'never' : undefined; await at.saveBirth(member);
  assert.deepEqual([member.getSeen().where, page(member), text(member), member.getSeen().way.typed.place], [null, 'birth', OWN.conflict, 'Another Place']);
});
test('a hold goes with what it stood for: "Enter your date again", the private page without its reason, and "Saved." after a way back', async () => {
  const one = await on('date'); at.edit(one.member, { date: 'soon' }); await at.pressDate(one.member); at.edit(one.member, { date: 'March 2, 2015' }); await at.pressDate(one.member); assert.equal(page(one.member), 'under_18'); at.enterAgain(one.member);
  one.account.age = { version: 2, birth_date: '1994-03-05' }; await front(one); assert.equal(page(one.member), 'consent');
  const two = await on('private_questions'); at.edit(two.member, { orientation: ['queer'] }); await at.pressPrivate(two.member); assert.equal(text(two.member), WORDS.consent_missing); const { account } = two;
  account.fields.looking_for = { ...account.fields.looking_for!, version: 9, value_ids: ['friendship'] }; Object.assign(account.preferences, { saved: true, version: 9 }); await front(two); assert.deepEqual([page(two.member), member_(two).said], ['birth', null]);
  const three = await on('birth'); at.open(three.member, 'time_help'); at.back(three.member); FILL.birth(three.member); three.meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined; await PRESS.birth(three.member); assert.equal(text(three.member), OWN.saved_on);
  three.answers(); await front(three); assert.deepEqual([page(three.member), member_(three).said], ['area', null]);
});
test('the waiting page holds nobody: it says that Glow could not check, and once the profile is ready the page that says so comes, without that line', async () => {
  const world = await on('photo'), { member, meddle, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); assert.equal(page(member), 'waiting');
  meddle.on = () => 'never'; await at.askAgain(member); assert.deepEqual([page(member), text(member)], ['waiting', OWN.cannot_reach]); world.answers(); glow.work();
  await front(world); await quiet(); assert.deepEqual([page(member), member.getSeen().way.said], ['ready', null]);
});
test('"Change the date" closes under an error, since the app reads that the last correction is used: step 5 has the line, and it goes with the next press; "Back" to step 5 takes no line along', async () => {
  for (const act of ['a press', '"Back"'] as const) {
    const world = await on('area'), { member, account } = world; at.back(member); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 3, 1994' }); world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressNewDate(member); world.answers();
    const said = text(member); assert.equal(page(member), 'change_date'); assert.ok(said!.startsWith(OWN.unknown)); if (act === '"Back"') { at.back(member); assert.deepEqual([page(member), text(member)], ['birth', null]); continue; }
    account.corrections = 0; await member.read('limits'); assert.deepEqual([page(member), text(member)], ['birth', said]);
    await member.refresh(); assert.equal(text(member), said, 'until the person acts'); await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['area', null]);
  }
});
