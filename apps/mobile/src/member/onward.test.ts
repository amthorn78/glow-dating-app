import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN } from './copy.ts';
import { ALL, ROMANCE, type Field } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { AREA, backTo, FILL, names, on, ORDER, page, PHOTO, PRESS, text, type Step } from './walking.ts';
import { without } from './way.ts';

/** One way on from every page (D5's third rule; M1; the exact-head review's F2; DM-139, BZ3's 5 and BZ4). */
const NEXT: Record<Exclude<Step, 'looking_for'>, string> = { date: 'consent', consent: 'looking_for', about_you: 'private_questions', private_questions: 'whom_to_meet', whom_to_meet: 'birth', birth: 'area', area: 'photo', photo: 'waiting' };
/** Which readings fail after the last change of the press: the ones that say where the person is, or every one. */
const WHERE = ['profile/completion', 'profile/starting-point'], LAST: Partial<Record<Step, string>> = { date: 'eligibility/adult', consent: 'consent', about_you: 'profile/fields', private_questions: 'profile/fields', whom_to_meet: 'profile/preferences', birth: 'birth-input', area: 'profile/area', photo: 'photo-upload' };
for (const view of Object.keys(NEXT) as (keyof typeof NEXT)[]) for (const all of view === 'photo' ? [false] : [false, true]) test(`${view}, with ${all ? 'every reading' : 'the reading of where the person is'} failing after the save: the page says that all is saved, the same button says so again, and once Glow answers it leads on; nothing goes out twice`, async () => {
  const world = await on(view, { skip: false }), { member, meddle } = world, start = names(world).length;
  FILL[view](member); const typed = { ...member.getSeen().way.typed };
  let last = view === 'about_you' ? 2 : 1, saved = false;
  meddle.on = (method, path) => { if (method !== 'GET') { if (path === LAST[view]) { last -= 1; if (last === 0) saved = true; } return undefined; } return (all ? saved : WHERE.includes(path)) ? 'never' : undefined; };
  if (view === 'photo') await at.addPhoto(member, PHOTO);
  await PRESS[view](member);
  const sent = names(world).length; assert.ok(sent > start);
  for (const press of ['the first', 'the second', 'the third']) {
    assert.deepEqual([page(member), text(member), member.getSeen().way.said?.kind, names(world).length], [view, OWN.saved_on, 'success', sent], press);
    // The tick is spent once its consent is held (D12; DM-141, CB4). All else that was typed stays.
    assert.deepEqual(member.getSeen().way.typed, view === 'photo' ? {} : without({ ...typed }, 'agreed', 'agreed_private'), `${press}: nothing that was typed is forgotten before that is known`);
    if (press !== 'the third') await PRESS[view](member);
  }
  world.answers(); await PRESS[view](member);
  assert.deepEqual([page(member), text(member), names(world).length, member.getSeen().way.typed], [NEXT[view], null, sent, {}]);
});
test('where the app holds an older answer about where the person is, a page whose thing is held by now asks the server, and goes on', async () => {
  for (const view of ['date', 'consent', 'area'] as const) {
    const world = await on(view), { member, meddle } = world; let sent = false; FILL[view](member);
    // The answer is lost and the thing itself is read, and completion is not: it still says that the thing is missing.
    meddle.on = (method, path) => { if (method !== 'GET' && !sent) { sent = true; return 'lost'; } return sent && method === 'GET' && path === 'profile/completion' ? 'never' : undefined; };
    await PRESS[view](member);
    assert.notEqual(member.getSeen().where, null, view); assert.deepEqual([page(member), text(member)], [view, OWN.saved_on], view);
    world.answers(); const before = names(world).length; await PRESS[view](member);
    assert.deepEqual([page(member), text(member), names(world).length], [NEXT[view], null, before], view);
  }
});
test('"Skip this page" goes the same way, and says only that what comes next could not be loaded: it has saved nothing', async () => {
  const world = await on('private_questions'), { member, meddle } = world;
  at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
  // A press that failed, with a reading after it that failed too, has the app not know where the person is.
  let refused = false; meddle.on = (method, path) => { if (method === 'GET') return path === 'profile/completion' ? 'never' : undefined; if (refused) return undefined; refused = true; return ANSWERS.error(403, 'forbidden'); };
  await at.pressPrivate(member); const sent = names(world).length;
  assert.equal(member.getSeen().where, null); assert.equal(page(member), 'private_questions');
  for (const press of ['the first', 'the second']) {
    await at.skipPrivate(member);
    assert.deepEqual([page(member), text(member), member.getSeen().way.said?.kind, member.getSeen().way.passed, member.getSeen().way.typed.orientation, names(world).length], ['private_questions', OWN.not_next, 'error', false, ['queer'], sent], press);
  }
  world.answers(); await at.skipPrivate(member);
  assert.deepEqual([page(member), text(member), member.getSeen().way.typed], ['whom_to_meet', null, {}]);
});
test('"Try again" beside "Saved." leads on as the same button does, and so does a reading that comes by itself: what was typed is forgotten then, and what was saved waits for nothing', async () => {
  for (const way of ['try again', 'the return to the front'] as const) {
    const world = await on('about_you'), { member, client: { account } } = world; at.edit(member, { name: 'Made Up', gender: ['woman'] });
    world.meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined; await at.pressAboutYou(member);
    assert.deepEqual([page(member), text(member)], ['about_you', OWN.saved_on]);
    if (way === 'try again') { await at.askAgain(member); assert.deepEqual([page(member), text(member)], ['about_you', OWN.saved_on], 'it says so again while it still fails'); }
    world.answers();
    if (way === 'try again') await at.askAgain(member); else { account.away(); await account.front(); }
    assert.deepEqual([page(member), member.getSeen().way.typed, member.getSeen().way.looking_for], ['private_questions', {}, null], way);
  }
});
test('after "Saved." another choice is a change again, and goes out', async () => {
  const world = await on('whom_to_meet'), { member, account } = world; world.meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined;
  await at.pressWhomToMeet(member); assert.equal(text(member), OWN.saved_on); world.answers();
  at.edit(member, { from: '30' }); await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.preferences.minimum_age], ['birth', 30]);
});
test('somebody who came by "Back" goes one page on, also after a save, and nobody is asked for it', async () => {
  const world = await on('photo', { skip: false }), { member, server } = world;
  backTo(member, 'area'); at.edit(member, { area: '10180' }); await PRESS.area(member); assert.equal(page(member), 'photo');
  backTo(member, 'date'); const asked = server.asked.length;
  for (const view of ORDER.slice(0, 3)) { assert.equal(page(member), view); await PRESS[view](member); }
  assert.deepEqual([page(member), server.asked.length], ['about_you', asked]);
});
test('a page that cannot show what it stands on reads that by its own button too, sends nothing beside it, and then goes on', async () => {
  const world = await on('birth'), { member, account } = world; backTo(member, 'whom_to_meet');
  account.sets.gender = ['man']; account.preferences.version += 1; await member.read(...at.SHOWS.whom_to_meet!); at.edit(member, { from: '30' });
  // The ages are saved, and then the genders cannot be read.
  world.between('profile/filters', () => undefined, true); const { on: once } = world.meddle; let blind = false;
  world.meddle.on = (method, path) => { if (blind || (once!(method, path) === 'never' && path === 'profile/preferences')) { blind = true; return method === 'GET' ? 'never' : undefined; } return undefined; };
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), at.lacks('whom_to_meet', member.getSeen().held)], ['whom_to_meet', true]);
  const sent = names(world).length, go = () => at.pressOn(member, page(member), at.pressWhomToMeet); await go(); assert.equal(names(world).length, sent);
  world.answers(); await go();
  assert.deepEqual([page(member), names(world).length, account.sets.gender, at.chosenGenders(member.getSeen())], ['whom_to_meet', sent, ['man'], ['man']], 'it shows the genders that it could not show, before it saves any');
  await go(); assert.deepEqual([page(member), account.sets.gender], ['birth', ['man']]);
});
test('a page of which all is saved leads on by its own button, also where something that it shows could not be read since: there is nothing on it to look at first', async () => {
  const world = await on('about_you'), { member, meddle } = world; FILL.about_you(member); let fields = 0;
  // The gender is the last of the three.
  meddle.on = (method, path) => { if (method !== 'GET') { if (path === 'profile/fields') fields += 1; return undefined; } return fields === 2 ? 'never' : undefined; };
  await at.pressAboutYou(member); assert.deepEqual([page(member), text(member), at.lacks('about_you', member.getSeen().held)], ['about_you', OWN.saved_on, true]); world.answers(); const sent = names(world).length;
  await at.pressOn(member, 'about_you', at.pressAboutYou); assert.deepEqual([page(member), text(member), names(world).length], ['private_questions', null, sent]);
});
test('birth details that are refused for a new consent text lead to that text, also where the app did not know where the person is', async () => {
  const world = await on('birth'), { member, glow, meddle } = world; FILL.birth(member); await at.pressBirth(member);
  // What an earlier press moved could not be read again, and so what says where the person is is not all there.
  meddle.on = (method, path) => method === 'GET' && path === 'profile/starting-point' ? 'never' : undefined; await member.save({ do: 'filters', minimum_age: 30, maximum_age: null }); world.answers();
  assert.deepEqual([member.getSeen().where, page(member)], [null, 'birth']);
  glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await at.saveBirth(member);
  assert.equal(page(member), 'consent');
});

// -- F2 ------------------------------------------------------------------------------------------

const narrow = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };
test('a set that is put back at everyone counts as saved only once Glow holds it so: refused, lost, or not sent at all, the page stays; one that works leads on', async () => {
  for (const way of ['refused', 'lost', 'not sent', 'works'] as const) {
    const world = await on('birth'), { member, account, server, meddle } = world; backTo(member, 'whom_to_meet');
    narrow(account, 'orientation', 'queer'); await member.read(...at.SHOWS.whom_to_meet!); at.putBack(member, 'orientation');
    if (way === 'refused') server.upset('/api/v1/profile/preferences', answer => answer, answer => answer, ANSWERS.error(409, 'policy_unresolved'));
    if (way === 'lost') meddle.on = (method, path) => method === 'POST' && path === 'profile/preferences' ? 'never' : undefined;
    if (way === 'not sent') meddle.on = (method, path) => method === 'GET' && path === 'profile/preferences' ? 'never' : undefined;
    await at.pressWhomToMeet(member);
    if (way === 'works') { assert.deepEqual([page(member), account.sets.orientation, account.sets.looking_for], ['birth', [ALL], [ROMANCE]]); continue; }
    assert.deepEqual([page(member), account.sets.orientation], ['whom_to_meet', ['queer']], way); assert.notEqual(text(member), null, way);
    world.answers(); await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.orientation], ['birth', [ALL]], way);
  }
});
test('an area that has left the list by another search is not saved unseen, and one that is held already leads on only while it stands there', async () => {
  const { member, sent, account } = await on('area'), start = sent().length; at.edit(member, { area: AREA, search: 'Portland' }); await at.pressArea(member, [{ id: '38900' }]);
  assert.deepEqual([page(member), sent().length, account.area, member.getSeen().way.said?.at], ['area', start, null, 'area']);
  await at.pressArea(member, [{ id: '38900' }, { id: AREA }]); assert.deepEqual([page(member), account.area], ['photo', AREA]);
});
test('the closed form of step 5: a last correction was taken elsewhere, with another time typed here before; no sheet opens, nothing goes out, and the page leads on', async () => {
  const { member, account, sent } = await on('area'); backTo(member, 'birth'); at.edit(member, { time: '6:40 am' });
  account.corrections = 0; await member.read('limits'); const start = sent().length; assert.equal(at.birthClosed(member.getSeen().held), true);
  await at.pressBirth(member); assert.deepEqual([member.getSeen().way.check, sent().length, page(member), account.birth!.input.local_time], [null, start, 'area', '04:13:27']);
});
test('an error that nobody expected leaves the page with its words, the form kept and the next press free, and it is still raised', async () => {
  const { member, account } = await on('area'), save = member.save; at.edit(member, { area: AREA, search: 'New York' });
  const planted = new Error('planted'); Object.assign(member, { save: () => Promise.reject(planted) });
  await assert.rejects(at.pressArea(member, [{ id: AREA }]), planted);
  assert.deepEqual([page(member), text(member), member.getSeen().way.pressing, member.getSeen().way.typed.area, member.getSeen().way.typed.search], ['area', OWN.fault, false, AREA, 'New York']);
  Object.assign(member, { save }); await at.pressArea(member, [{ id: AREA }]); assert.deepEqual([page(member), account.area], ['photo', AREA]);
});
