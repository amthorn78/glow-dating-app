import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { AREA, backTo, holdsNow, names, on, page, PRESS, text, type Member, type World } from './walking.ts';

/** What a press says that only asks, or that ends on another page (DM-140, CA4). */
const looksFor = (account: Account, ...value_ids: string[]) => { account.fields.looking_for = { ...account.fields.looking_for!, version: account.fields.looking_for!.version + 1, value_ids }; };
const WHERE = ['profile/completion', 'profile/starting-point'];
const lostWhere = (world: World) => { world.meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined; };

// -- The private page's reason goes while the press reads -----------------------------------------

test('a private consent\'s answer was lost, and by the next press another phone has changed what they are looking for: the next page says that something else changed first, and then what they are looking for now', async () => {
  for (const arrived of [true, false]) {
    const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
    if (arrived) world.lose('consent/sensitive'); else meddle.on = method => method === 'GET' ? undefined : 'never';
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member)], ['private_questions', OWN.unknown]);
    world.answers(); looksFor(account, 'friendship'); const start = names(world).length;
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.page, names(world).length, account.fields.orientation], ['whom_to_meet', `${OWN.conflict} ${holdsNow('Label of friendship')}`, 'whom_to_meet', start, undefined], String(arrived));
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null]);
  }
});
test('with nothing chosen any more there was nothing to save, and the page that takes its place says nothing', async () => {
  const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressPrivate(member);
  world.answers(); at.tickPrivate(member); at.edit(member, { orientation: null }); looksFor(account, 'friendship'); await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]);
});

// -- The same once more, after "Saved." -----------------------------------------------------------

test('step 3 says that all is saved and what comes next could not be loaded; the same name is typed again: the press has sent nothing, so it asks before it says so once more, and with Glow answering it leads on', async () => {
  const world = await on('about_you'), { member, server } = world; at.edit(member, { name: 'Made Up', gender: ['woman'] }); lostWhere(world); await at.pressAboutYou(member); assert.equal(text(member), OWN.saved_on);
  const sent = names(world).length; at.edit(member, { name: 'Made Up' }); const asked = server.count('profile/completion', 'GET'); await at.pressAboutYou(member);
  assert.deepEqual([page(member), text(member), server.count('profile/completion', 'GET') > asked], ['about_you', OWN.saved_on, true]);
  world.answers(); at.edit(member, { name: 'Made Up' }); await at.pressAboutYou(member); assert.deepEqual([page(member), text(member), names(world).length], ['private_questions', null, sent]);
});
test('the private page needs the same: what was chosen here is held by now, from another phone, and the app does not know where the person is', async () => {
  const world = await on('private_questions'), { member, account, meddle } = world; account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read(...at.SHOWS.private_questions!); at.edit(member, { orientation: ['queer'] });
  meddle.on = (method, path) => method === 'GET' ? path === 'profile/completion' ? 'never' : undefined : ANSWERS.error(409, 'state_conflict'); await at.pressPrivate(member); assert.deepEqual([page(member), member.getSeen().where], ['private_questions', null]);
  account.fields.orientation = { version: 1, value_ids: ['queer'], own_words: null, shown: false, choose_again: false }; world.answers(); const sent = names(world).length;
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), names(world).length], ['whom_to_meet', null, sent]);
});

// -- "Checking.", and "Saving." -------------------------------------------------------------------

/** What the button says as each request of one press goes out, each word once in a row. */
const says = async ({ meddle, member }: World & { member: Member }, work: (member: Member) => Promise<void>): Promise<string[]> => {
  const said: string[] = [], { on: upsets } = meddle; meddle.on = (method, path) => { const seen = member.getSeen(); assert.equal(seen.way.pressing, true); if (said.at(-1) !== at.busy(seen)) said.push(at.busy(seen)); return upsets?.(method, path); };
  await work(member); meddle.on = upsets; assert.equal(member.getSeen().way.pressing, false); return said;
};
test('while a press only asks, the button says "Checking.": on a page of which all is saved, beside "Try again", at step 2, after "Skip this page", and where a page could not be read', async () => {
  const saved = await on('about_you'); at.edit(saved.member, { name: 'Made Up', gender: ['woman'] }); lostWhere(saved);
  assert.deepEqual(await says(saved, at.pressAboutYou), [WORDS.saving]); assert.equal(text(saved.member), OWN.saved_on);
  assert.deepEqual(await says(saved, at.pressAboutYou), [WORDS.checking]); assert.deepEqual(await says(saved, at.askAgain), [WORDS.checking]);
  // Step 2, whose choices could not be read, and then with an answer in doubt.
  const two = await on('area', { skip: false }); backTo(two.member, 'looking_for'); two.meddle.on = method => method === 'GET' ? 'never' : ANSWERS.error(409, 'state_conflict'); await two.member.save({ do: 'profile_field', field: 'looking_for', value_ids: ['friendship'] }); two.answers();
  assert.equal(at.lacks('looking_for', two.member.getSeen().held), true); assert.deepEqual(await says(two, member => at.pressOn(member, 'looking_for', at.pressLookingFor)), [WORDS.checking]); assert.deepEqual([page(two.member), at.lacks('looking_for', two.member.getSeen().held)], ['looking_for', false]);
  at.edit(two.member, { looking_for: 'friendship' }); await at.pressLookingFor(two.member); two.lose('profile/fields'); await at.pressAboutYou(two.member); at.back(two.member); at.edit(two.member, { looking_for: 'romantic-relationship' });
  assert.deepEqual(await says(two, at.pressLookingFor), [WORDS.checking]); assert.equal(text(two.member), OWN.unread);
  const skip = await on('private_questions'); at.tickPrivate(skip.member); at.edit(skip.member, { orientation: ['queer'] }); skip.meddle.on = (method, path) => method === 'GET' ? path === 'profile/completion' ? 'never' : undefined : ANSWERS.error(403, 'forbidden'); await at.pressPrivate(skip.member);
  assert.deepEqual(await says(skip, at.skipPrivate), [WORDS.checking]); assert.equal(text(skip.member), OWN.not_next); assert.deepEqual(await says(skip, at.askAgain), [WORDS.checking]);
});
test('a press that goes on to save then says "Saving.", and one that has saved and then asks where the person is says "Checking."', async () => {
  const one = await on('private_questions'), { member } = one; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); one.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressPrivate(member); assert.equal(text(member), OWN.unknown); one.answers();
  assert.deepEqual(await says(one, at.pressPrivate), [WORDS.checking, WORDS.saving]); assert.equal(page(member), 'whom_to_meet');
  const six = await on('area'); at.edit(six.member, { area: AREA }); let sent = false; six.meddle.on = (method, path) => { if (method !== 'GET' && !sent) { sent = true; return 'lost'; } return sent && method === 'GET' && path === 'profile/completion' ? 'never' : undefined; };
  assert.deepEqual(await says(six, PRESS.area), [WORDS.saving, WORDS.checking]); assert.equal(text(six.member), OWN.saved_on);
  // The next press does not begin with what the one before it ended with.
  six.answers(); backTo(six.member, 'whom_to_meet'); assert.deepEqual(await says(six, at.pressWhomToMeet), [WORDS.saving]); assert.equal(text(six.member), null);
});
