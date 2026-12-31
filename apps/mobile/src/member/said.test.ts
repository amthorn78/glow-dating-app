import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { FIXTURE_MEDIA_POLICY } from '../media/policy.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, ROMANCE, type Field } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { backTo, holdsNow, meddledWorld, names, on, page, PHOTO, text, type World } from './walking.ts';

/** What a page says of what Glow holds now, and of a choice that is gone (D5's first and fourth rules; the exact-head review's F4 and F9; DM-139, BZ3's 3 and 4). */
const sets = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };
const field = (account: Account, name: Field, ...value_ids: string[]) => { account.fields[name] = { ...account.fields[name]!, version: account.fields[name]!.version + 1, value_ids }; };
/** Glow stops offering a choice, with a new version of its list. */
const retire = ({ glow: { catalog } }: Pick<World, 'glow'>, name: Field, id: string) => { const list = catalog[name], at_ = list.values.findIndex(value => value.id === id); list.retired_values.push(...list.values.splice(at_, 1)); catalog.policy_version = `catalog-${Number(catalog.policy_version.slice(8)) + 1}`; };

test('step 4, where the person\'s own choice stands in the place of the newer one: the page names the ages, the genders and a set that was put back', async () => {
  const world = await on('birth'), { member, account } = world; backTo(member, 'whom_to_meet'); sets(account, 'orientation', 'queer'); await member.read(...at.SHOWS.whom_to_meet!);
  at.edit(member, { from: '25', to: '45', genders: ['woman'] }); at.putBack(member, 'orientation');
  Object.assign(account.preferences, { minimum_age: 30, maximum_age: 40 }); sets(account, 'gender', 'man', 'non-binary'); sets(account, 'orientation', 'bisexual'); const start = names(world).length;
  await at.pressWhomToMeet(member);
  assert.deepEqual([page(member), names(world).length, text(member)], ['whom_to_meet', start, `${OWN.changed} ${holdsNow(OWN.held_ages(30, 40), 'Label of man, Label of non-binary', OWN.held_set('orientation', 'Label of bisexual'))}`]);
  // What the page itself shows by then is not named beside it, and everyone is said as such.
  at.edit(member, { from: '20' }); account.preferences.minimum_age = 35; account.preferences.maximum_age = null; sets(account, 'gender', ALL);
  await at.pressWhomToMeet(member); assert.equal(text(member), `${OWN.changed} ${holdsNow(OWN.held_ages(35, null), WORDS.everyone, OWN.held_set('orientation', 'Label of bisexual'))}`);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.orientation, account.preferences.minimum_age], ['birth', [ALL], 20]);
});
test('the private page names each answer that Glow holds now beside the person\'s own, by its question', async () => {
  const world = await on('area', { skip: false }), { member, account } = world; backTo(member, 'private_questions'); await member.read(...at.SHOWS.private_questions!);
  at.edit(member, { orientation: ['bisexual'], relationship_status: ['separated-or-divorcing'] }); field(account, 'orientation', 'straight'); await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member)], ['private_questions', `${OWN.changed} ${holdsNow(`${WORDS.orientation}: Label of straight`, `${WORDS.relationship_status}: Label of single`)}`]);
  field(account, 'relationship_status', 'not-stated'); await at.pressPrivate(member);
  assert.equal(text(member), `${OWN.changed} ${holdsNow(`${WORDS.orientation}: Label of straight`, `${WORDS.relationship_status}: ${WORDS.not_answered}`)}`);
});
test('step 3 names what Glow holds of what they are looking for, which it does not show, as it does the name and the gender', async () => {
  const world = await on('area', { answer: 'friendship' }), { member, account } = world; backTo(member, 'looking_for'); at.edit(member, { looking_for: ROMANCE }); await at.pressLookingFor(member);
  await member.read(...at.SHOWS.about_you!); field(account, 'looking_for', 'casual'); await at.pressAboutYou(member);
  assert.deepEqual([page(member), text(member)], ['about_you', `${OWN.changed} ${holdsNow('Label of casual')}`]);
  await at.pressAboutYou(member); assert.deepEqual([page(member), account.fields.looking_for!.value_ids], ['private_questions', [ROMANCE]]);
});

// -- A choice that Glow stops offering while its page is open --------------------------------------

test('one of two genders at step 4 is no longer offered: the page names that before it saves the other alone', async () => {
  const world = await on('birth'), { member, account, glow } = world; backTo(member, 'whom_to_meet'); sets(account, 'gender', 'woman'); await member.read(...at.SHOWS.whom_to_meet!);
  at.edit(member, { genders: ['man', 'non-binary'] }); retire({ glow }, 'gender', 'non-binary'); await member.read('catalog'); const start = names(world).length;
  await at.pressWhomToMeet(member);
  assert.deepEqual([page(member), text(member), member.getSeen().way.said!.at, names(world).length, account.sets.gender, at.chosenGenders(member.getSeen())], ['whom_to_meet', OWN.gone, 'genders', start, ['woman'], ['man']]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.gender], ['birth', ['man']]);
});
test('the only gender chosen at step 4 is no longer offered: it is named, nothing goes out, and what Glow holds stands on the page', async () => {
  const world = await on('birth'), { member, account, glow } = world; backTo(member, 'whom_to_meet'); sets(account, 'gender', 'woman'); await member.read(...at.SHOWS.whom_to_meet!);
  at.edit(member, { genders: ['non-binary'] }); retire({ glow }, 'gender', 'non-binary'); await member.read('catalog'); const start = names(world).length;
  await at.pressWhomToMeet(member);
  assert.deepEqual([text(member), names(world).length, at.chosenGenders(member.getSeen())], [OWN.gone, start, ['woman']]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.gender], ['birth', ['woman']]);
});
test('the gender chosen at step 3 is no longer offered: it is named, not called missing, and what Glow holds stands', async () => {
  for (const [from, holds] of [['area', ['woman']], ['about_you', undefined]] as const) {
    const world = await on(from), { member, account, glow } = world; backTo(member, 'about_you'); await member.read(...at.SHOWS.about_you!);
    at.edit(member, { name: 'Made Up', gender: ['non-binary'] }); retire({ glow }, 'gender', 'non-binary'); await member.read('catalog'); const start = names(world).length;
    await at.pressAboutYou(member);
    assert.deepEqual([page(member), text(member), member.getSeen().way.said!.at, names(world).length, account.fields.gender?.value_ids, at.chosenGender(member.getSeen())], ['about_you', OWN.gone, 'gender', start, holds, holds ?? []], from);
    if (!holds) { await at.pressAboutYou(member); assert.equal(text(member), OWN.no_gender_of_yours); at.edit(member, { gender: ['man'] }); }
    await at.pressAboutYou(member); assert.deepEqual([page(member), account.fields.gender!.value_ids], ['private_questions', holds ?? ['man']], from);
  }
});
test('a private answer that is no longer offered is named: a held one is not taken back for it, no change is used, and with none held the choice is not dropped without a word', async () => {
  for (const held of [true, false]) {
    const world = await on(held ? 'area' : 'private_questions', { skip: false }), { member, account, glow } = world; backTo(member, 'private_questions'); await member.read(...at.SHOWS.private_questions!);
    if (!held) at.tickPrivate(member);
    at.edit(member, { orientation: ['bisexual'] }); retire({ glow }, 'orientation', 'bisexual'); await member.read('catalog'); const start = names(world).length, left = account.limits.orientation.changes_left;
    await at.pressPrivate(member);
    assert.deepEqual([page(member), text(member), names(world).length, account.fields.orientation?.value_ids, account.limits.orientation.changes_left, at.privateAnswer(member.getSeen(), 'orientation')], ['private_questions', OWN.gone, start, held ? ['queer'] : undefined, left, held ? ['queer'] : null]);
    await at.pressPrivate(member); assert.deepEqual([page(member), names(world).length, account.fields.orientation?.value_ids], ['whom_to_meet', start, held ? ['queer'] : undefined]);
  }
});
test('a private answer that is held and offered to nobody anew stands on the page by its name, and "Continue" sends nothing for it', async () => {
  const world = await on('area', { skip: false }), { member, account, glow } = world; backTo(member, 'private_questions'); retire({ glow }, 'orientation', 'queer'); await member.read(...at.SHOWS.private_questions!);
  assert.deepEqual(at.labelsOf(member.getSeen().held.catalog, 'orientation', at.privateAnswer(member.getSeen(), 'orientation') ?? []), 'Label of queer');
  const start = names(world).length; await at.pressPrivate(member); assert.deepEqual([page(member), names(world).length, account.fields.orientation!.value_ids], ['whom_to_meet', start, ['queer']]);
});
test('a list that has no answer left takes its question away, and the choice that was made there is named all the same', async () => {
  const world = await on('private_questions'), { member, glow } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
  for (const id of ['straight', 'bisexual', 'queer']) retire({ glow }, 'orientation', id); await member.read('catalog'); const start = names(world).length;
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), names(world).length], ['private_questions', OWN.gone, start]);
  await at.pressPrivate(member); assert.equal(page(member), 'whom_to_meet');
});
test('a choice that goes while the press runs is named too, nothing is sent for it again, and what Glow holds stands', async () => {
  const three = await on('area'); backTo(three.member, 'about_you'); at.edit(three.member, { name: 'Typed', gender: ['non-binary'] }); three.between('profile', () => retire(three, 'gender', 'non-binary')); await at.pressAboutYou(three.member);
  assert.deepEqual([page(three.member), text(three.member), three.account.fields.gender!.value_ids], ['about_you', `${OWN.gone} ${holdsNow('Label of woman')} ${OWN.saved_already('your name')}`, ['woman']]);
  await at.pressAboutYou(three.member); assert.deepEqual([page(three.member), three.account.fields.gender!.value_ids], ['private_questions', ['woman']]);
  const own = await on('area', { skip: false }); backTo(own.member, 'private_questions'); at.edit(own.member, { orientation: ['bisexual'] }); retire(own, 'orientation', 'bisexual'); const start = names(own).length; await at.pressPrivate(own.member);
  assert.deepEqual([page(own.member), text(own.member), names(own).length, own.account.fields.orientation!.value_ids], ['private_questions', OWN.gone, start, ['queer']]);
  await at.pressPrivate(own.member); assert.deepEqual([page(own.member), own.account.fields.orientation!.value_ids], ['whom_to_meet', ['queer']]);
});

// -- F9 ------------------------------------------------------------------------------------------

test('the set in the way says that the genders are not saved, beside ages that are', () => {
  const LINES = {
    not_narrowable: 'Glow no longer offers a choice of who you see by sexual orientation. Your genders cannot be saved until you end that choice.', retired_value: 'Part of your choice of who you see by sexual orientation is no longer offered. Your genders cannot be saved until you end that choice.',
    consent: 'The consent text for sexual orientation has changed. Your genders cannot be saved until you agree to the new text, or end your choice of who you see by it.',
  } as const;
  for (const [why, line] of Object.entries(LINES)) assert.equal(OWN.in_the_way('orientation', why as keyof typeof LINES), line);
});
test('"There is room for" stands only where as many photos count as there is room for; any other refusal by the server\'s state gets its usual line', async () => {
  const photo = (n: number, state: string) => ({ kind: 'media' as const, asset_id: `00000000-0000-4000-8000-00000000010${n}`, version: 1, state: state as 'approved', approved_delivery_ref: state === 'approved' ? `delivery-${n}` : null });
  const full = Array.from({ length: FIXTURE_MEDIA_POLICY.maxPhotos }, (_, n) => n);
  for (const [states, words] of [[full.map(n => n ? 'quarantined' : 'upload_pending'), OWN.photo_full], [full.map(n => n ? 'quarantined' : 'rejected'), OWN.conflict], [full.map(n => n ? 'quarantined' : 'removal_pending'), OWN.conflict], [['quarantined'], OWN.conflict]] as const) {
    const world = await on('photo', { world: meddledWorld() }), { member, account, server } = world;
    account.photos = states.map((state, n) => photo(n, state)); account.moves = states.length; await member.read('photos'); member.note(member.getSeen().way.of, { at: 'photo' });
    server.upset('/api/v1/media', ANSWERS.error(409, 'state_conflict')); await at.addPhoto(member, { ...PHOTO, selectionId: 'another' });
    assert.equal(text(member), words, states.join());
  }
  // The removal before it is refused: that is no full collection.
  const { member, account, meddle } = await on('photo'); account.photos = [photo(0, 'rejected')]; account.moves = 4; await member.read('photos');
  meddle.on = method => method === 'POST' ? ANSWERS.error(409, 'state_conflict') : undefined; await at.addPhoto(member, PHOTO, account.photos[0]!.asset_id); assert.equal(text(member), OWN.conflict);
});
