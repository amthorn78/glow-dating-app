import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import { ROMANCE } from './held.ts';
import * as at from './press.ts';
import { backTo, holdsNow, names, on, page, text } from './walking.ts';

/** Which page is open (D11; the exact-head review's F3; DM-139, BZ3's 6). */
const answers = (account: Awaited<ReturnType<typeof on>>['account'], ...value_ids: string[]) => { account.fields.looking_for = { ...account.fields.looking_for!, version: account.fields.looking_for!.version + 1, value_ids }; };

test('the private page that somebody came to by "Back" goes with its reason: the next page on the path takes its place', async () => {
  const { member, account } = await on('photo', { skip: false }); backTo(member, 'private_questions');
  answers(account, 'friendship'); await member.refresh(); assert.equal(at.back(member), true);
  assert.equal(page(member), 'about_you', 'it is on no path any more');
  const other = await on('photo', { skip: false }); backTo(other.member, 'private_questions'); answers(other.account, 'friendship'); await other.member.refresh();
  assert.deepEqual([page(other.member), other.member.getSeen().where!.open!.page], ['whom_to_meet', 'photo']);
  await at.pressWhomToMeet(other.member); assert.equal(page(other.member), 'birth');
});
test('the private page goes while a press on it runs: the page that takes its place says what the press came to', async () => {
  for (const by of ['the way', '"Back"'] as const) {
    const world = await on(by === 'the way' ? 'private_questions' : 'photo', { skip: false }), { member, account, meddle } = world; backTo(member, 'private_questions');
    if (by === 'the way') at.tickPrivate(member);
    at.edit(member, { orientation: ['bisexual'] });
    // The answer is refused, and what is read after that has the other phone's answer to what they are looking for.
    meddle.on = (method, path) => { if (method === 'GET' || path !== 'profile/fields') return undefined; answers(account, 'friendship'); return ANSWERS.error(409, 'state_conflict'); };
    await at.pressPrivate(member);
    assert.equal(page(member), 'whom_to_meet', by); assert.ok(text(member)!.startsWith(WORDS.last_not_saved), by);
    assert.equal(member.getSeen().way.said!.page, 'whom_to_meet', by);
  }
});
test('while the answer of step 2 waits, step 3 stands before every later page, also where another phone has brought the person further; it is saved there, and then the way leads on', async () => {
  const world = await on('about_you'), { member, account, glow } = world; assert.equal(member.getSeen().way.looking_for, ROMANCE);
  // The other phone has done all of it, with another answer.
  account.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000800', version: 3, display_name: 'Elsewhere', summary: '', visibility: 'incomplete' };
  const value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false }); account.fields = { gender: value('man'), looking_for: value('friendship') };
  Object.assign(account.preferences, { saved: true, version: 5 }); account.area = '10100';
  account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: 1, resolution: 'pending', input: { birth_date: account.age.birth_date!, local_time: '01:02:03', time_precision: 'known', place_label: 'P', timezone_name: null, timezone_provenance: null } };
  await member.refresh(); assert.deepEqual([member.getSeen().where!.open!.page, page(member), member.getSeen().way.looking_for], ['photo', 'about_you', ROMANCE]);
  account.photos = [{ kind: 'media', asset_id: '00000000-0000-4000-8000-000000000101', version: 4, state: 'approved', approved_delivery_ref: 'delivery' }]; account.moves = 4; glow.work();
  await member.refresh(); assert.deepEqual([member.getSeen().where!.opens, page(member)], ['own', 'about_you'], 'also before the pages after sign-up');
  assert.deepEqual([at.back(member), page(member)], [true, 'looking_for']);
  await at.pressLookingFor(member); assert.deepEqual([page(member), text(member)], ['looking_for', `${OWN.changed} ${holdsNow('Label of friendship')}`]); await at.pressLookingFor(member); assert.equal(page(member), 'about_you');
  const start = names(world).length; await at.pressAboutYou(member);
  assert.deepEqual([account.fields.looking_for!.value_ids, names(world).slice(start), page(member), text(member)], [[ROMANCE], ['looking_for'], 'private_questions', null], 'one page on, for whoever has gone back');
});
test('an answer that waits and is no longer offered is named at step 2, and is not left behind for a later page', async () => {
  const { member, glow } = await on('photo'); backTo(member, 'looking_for'); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); assert.equal(page(member), 'about_you');
  glow.catalog.looking_for_answers = glow.catalog.looking_for_answers.filter(({ id }) => id !== 'friendship'); await member.refresh();
  assert.deepEqual([page(member), at.answerGone(member.getSeen()), at.chosenAnswer(member.getSeen())], ['looking_for', true, ROMANCE]);
  await at.pressLookingFor(member); assert.deepEqual([page(member), member.getSeen().way.looking_for], ['about_you', null]);
  await at.pressAboutYou(member); assert.equal(page(member), 'private_questions');
});
test('an answer that waits is not passed over either while the app does not know where the person is', async () => {
  const world = await on('whom_to_meet', { answer: 'friendship' }), { member, account, meddle } = world; backTo(member, 'about_you');
  // A save that is refused, with the readings after it failing, leaves the app without that.
  at.edit(member, { name: 'Typed' }); meddle.on = method => method === 'GET' ? undefined : ANSWERS.error(409, 'state_conflict'); const { on: refuse } = meddle; let sent = false;
  meddle.on = (method, path) => { if (method === 'POST') sent = true; return sent && method === 'GET' ? 'never' : refuse!(method, path); }; await at.pressAboutYou(member);
  assert.equal(member.getSeen().where, null); at.back(member); await member.read('fields', 'catalog'); meddle.on = method => method === 'GET' ? 'never' : undefined;
  at.edit(member, { looking_for: ROMANCE }); await at.pressLookingFor(member); assert.deepEqual([page(member), member.getSeen().way.looking_for], ['about_you', ROMANCE]);
  world.answers(); await at.pressAboutYou(member); assert.deepEqual([page(member), account.fields.looking_for!.value_ids], ['private_questions', [ROMANCE]]);
});
