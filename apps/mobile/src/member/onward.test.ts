import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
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
  FILL[view](member);
  // The tick stood for its consent alone, and is spent once that is held (D12). All else that was typed stays.
  const typed = without(member.getSeen().way.typed, 'agreed', 'agreed_private');
  let last = view === 'about_you' ? 2 : 1, saved = false;
  meddle.on = (method, path) => { if (method !== 'GET') { if (path === LAST[view]) { last -= 1; if (last === 0) saved = true; } return undefined; } return (all ? saved : WHERE.includes(path)) ? 'never' : undefined; };
  if (view === 'photo') await at.addPhoto(member, PHOTO);
  await PRESS[view](member);
  const sent = names(world).length; assert.ok(sent > start);
  for (const press of ['the first', 'the second', 'the third']) {
    assert.deepEqual([page(member), text(member), member.getSeen().way.said?.kind, names(world).length], [view, OWN.saved_on, 'success', sent], press);
    assert.deepEqual(member.getSeen().way.typed, view === 'photo' ? {} : { ...typed }, `${press}: nothing that was typed is forgotten before that is known`);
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
  const { member, account } = await on('area'), { savesOf } = member; at.edit(member, { area: AREA, search: 'New York' });
  const planted = new Error('planted'); Object.assign(member, { savesOf: () => ({ save: () => Promise.reject(planted) }) });
  await assert.rejects(at.pressArea(member, [{ id: AREA }]), planted);
  assert.deepEqual([page(member), text(member), member.getSeen().way.pressing, member.getSeen().way.typed.area, member.getSeen().way.typed.search], ['area', OWN.fault, false, AREA, 'New York']);
  Object.assign(member, { savesOf }); await at.pressArea(member, [{ id: AREA }]); assert.deepEqual([page(member), account.area], ['photo', AREA]);
});

// -- What was said of a press, and its page --------------------------------------------------------

const front = async (account: { away: () => void; front: () => Promise<void> }) => { account.away(); await account.front(); };
// Step 7 stays by itself, until the person goes on: it shows what became of the photo.
for (const view of (Object.keys(NEXT) as (keyof typeof NEXT)[]).filter(each => each !== 'photo')) test(`${view}: "Saved." stands, and the app comes back to the front and can read what comes next: the page leads on, and the line goes with it`, async () => {
  const world = await on(view, { skip: false }), { member, client: { account } } = world; FILL[view](member); world.meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined;
  await PRESS[view](member); assert.deepEqual([page(member), text(member)], [view, OWN.saved_on]); world.answers(); await front(account);
  assert.deepEqual([page(member), text(member)], [NEXT[view], null]);
});
test('any other line goes with its page too: with a new consent text the page of that takes its place, and once nobody asks the private questions the next page does', async () => {
  const four = await on('whom_to_meet'); at.edit(four.member, { from: '1' }); await at.pressWhomToMeet(four.member); assert.equal(text(four.member), OWN.ages_wrong);
  four.glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await front(four.client.account); assert.deepEqual([page(four.member), text(four.member)], ['consent', null]);
  at.tick(four.member); await at.pressConsent(four.member); assert.deepEqual([page(four.member), text(four.member)], ['whom_to_meet', null]);
  const own = await on('private_questions'), { looking_for } = own.account.fields; at.edit(own.member, { orientation: ['queer'] }); await at.pressPrivate(own.member); assert.equal(text(own.member), WORDS.consent_missing);
  own.account.fields.looking_for = { ...looking_for!, version: 9, value_ids: ['friendship'] }; await front(own.client.account); assert.deepEqual([page(own.member), text(own.member)], ['whom_to_meet', null]);
});
test('a page that says an error stays until the person acts: a save of "Woman" was lost, "Man" is pressed, and the page names "Woman"; the app then reads that the step is done, and the page still stands with its line, and the next press saves "Man"', async () => {
  for (const then of ['the same button', 'another choice first', '"Back", and forth again'] as const) {
    const world = await on('whom_to_meet'), { member, account, client } = world; at.edit(member, { genders: ['woman'] }); world.lose('profile/preferences'); await at.pressWhomToMeet(member); world.answers(); assert.deepEqual([text(member), account.sets.gender], [`${OWN.unknown} ${OWN.saved_already(OWN.parts.filters)}`, ['woman']]);
    at.edit(member, { genders: ['man'] }); await at.pressWhomToMeet(member); const said = `${OWN.changed} ${OWN.now_holds('Label of woman')}`; assert.deepEqual([page(member), text(member), account.sets.gender], ['whom_to_meet', said, ['woman']]);
    for (const back of ['the first', 'the second']) { await front(client.account); assert.deepEqual([member.getSeen().where!.open!.page, page(member), text(member), at.chosenGenders(member.getSeen())], ['birth', 'whom_to_meet', said, ['man']], `${then}, ${back}`); }
    // What the person does next takes the line away, and not the page from under their hands.
    if (then === 'another choice first') { at.edit(member, { from: '30' }); await front(client.account); assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]); }
    if (then === '"Back", and forth again') { at.back(member); assert.deepEqual([page(member), text(member)], ['private_questions', null]); await at.skipPrivate(member); assert.equal(page(member), 'whom_to_meet'); }
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['birth', null, ['man']], then);
  }
});
test('a page with an error whose step is done on another phone stays too, on each step that another phone can do, and its next press leads on', async () => {
  for (const [view, wrong, act] of [
    ['about_you', member => at.edit(member, { name: ' ' }), account => { const value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false }); account.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000800', version: 1, display_name: 'Elsewhere', summary: '', visibility: 'incomplete' }; account.fields = { gender: value('man'), looking_for: value(ROMANCE) }; }],
    ['whom_to_meet', member => at.edit(member, { from: '1' }), account => { account.preferences.saved = true; account.preferences.version += 1; }],
    ['area', () => undefined, account => { account.area = '10100'; account.profile!.version += 1; }],
  ] as [Step, (member: Awaited<ReturnType<typeof on>>['member']) => void, (account: Account) => void][]) {
    const world = await on(view), { member, account, client } = world; wrong(member); await PRESS[view](member); const said = text(member); assert.equal(member.getSeen().way.said?.kind, 'error', view);
    act(account); await front(client.account); assert.deepEqual([page(member), text(member)], [view, said], view); assert.notEqual(member.getSeen().where!.open!.page, view, view);
    FILL[view](member); if (view === 'whom_to_meet') at.edit(member, { from: '30' }); for (let press = 0; press < 2 && page(member) === view; press += 1) await PRESS[view](member); assert.notEqual(page(member), view, view); assert.equal(text(member), null, view);
  }
});
// At step 3 the answer of step 2 waits, so that page stays in any case.
test('"Try again" beside a line about a lost save: with all of the page held as it stands there the way leads on, as the page\'s own button does; with another choice typed there the page stays, and that is saved by the next press', async () => {
  for (const [view, path] of [['private_questions', 'profile/fields'], ['whom_to_meet', 'profile/preferences'], ['birth', 'birth-input'], ['area', 'profile/area']] as const) {
    const world = await on(view, { skip: false }), { member } = world; FILL[view](member); if (view === 'private_questions') at.edit(member, { relationship_status: null }); world.lose(path);
    await PRESS[view](member); assert.deepEqual([page(member), member.getSeen().way.said?.kind], [view, 'error']); world.answers(); await at.askAgain(member); assert.deepEqual([page(member), text(member)], [NEXT[view], null], view);
  }
  const { member, account, ...world } = await on('whom_to_meet'); at.edit(member, { genders: ['woman'] }); world.lose('profile/preferences'); await at.pressWhomToMeet(member); world.answers(); at.edit(member, { genders: ['man'] }); await at.pressWhomToMeet(member); assert.equal(member.getSeen().way.said?.kind, 'error');
  await at.askAgain(member); assert.deepEqual([page(member), text(member), at.chosenGenders(member.getSeen())], ['whom_to_meet', null, ['man']]); await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.gender], ['birth', ['man']]);
  // The save never arrived, and another phone gives another area: the error alone keeps the page, and what was typed is not saved.
  const six = await on('area'); at.edit(six.member, { area: '10180' }); six.meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS.area(six.member); six.answers(); six.account.area = '10100'; six.account.profile!.version += 1;
  await at.askAgain(six.member); assert.deepEqual([page(six.member), text(six.member), six.member.getSeen().where!.open!.page, at.chosenArea(six.member.getSeen())], ['area', null, 'photo', '10180']);
  // Whoever has gone back to a page stays there by it, as before: the gender that is held is offered to nobody any more, and the page's own button asks for another one.
  const back_ = await on('area', { skip: false }); backTo(back_.member, 'about_you'); const { gender } = back_.glow.catalog; gender.retired_values.push(...gender.values.splice(0, 1)); back_.glow.catalog.policy_version = 'catalog-2'; await back_.member.read(...at.SHOWS.about_you!);
  await at.pressAboutYou(back_.member); assert.equal(back_.member.getSeen().way.said?.kind, 'error'); await at.askAgain(back_.member); assert.deepEqual([page(back_.member), text(back_.member)], ['about_you', null]);
});
test('"Change the date" closes under an error, since a reading shows that the last correction is used: step 5 has the line then, and it goes with the next press', async () => {
  const world = await on('area'), { member, account, client } = world; backTo(member, 'birth'); await member.read('limits', 'age'); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 9, 1994' });
  world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressNewDate(member); assert.deepEqual([page(member), text(member)], ['change_date', OWN.unknown]); world.answers();
  await front(client.account); assert.deepEqual([page(member), text(member)], ['change_date', OWN.unknown], 'it stays while it can be used');
  account.corrections = 0; await front(client.account); await member.read('limits'); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.page, account.age.birth_date], ['birth', OWN.unknown, 'birth', '1994-03-02']);
  await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['area', null]);
});

// -- A page of which all is saved, and that lacks something ----------------------------------------

test('all of step 4 is saved, what comes next could not be loaded, and what the page itself shows cannot be read any more: its button still leads on, and does not only read', async () => {
  const world = await on('whom_to_meet'), { member } = world; let saved = false;
  // The genders are saved last. What that moves is read again, and the ages among it are not there after that.
  world.meddle.on = (method, path) => { if (method !== 'GET') { if (path === 'profile/preferences') saved = true; return undefined; } return saved ? 'never' : undefined; };
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), at.lacks('whom_to_meet', member.getSeen().held)], ['whom_to_meet', OWN.saved_on, true]);
  const sent = names(world).length; world.answers(); await at.pressOn(member, 'whom_to_meet', at.pressWhomToMeet); assert.deepEqual([page(member), text(member), names(world).length], ['birth', null, sent]);
});
