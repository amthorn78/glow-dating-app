import assert from 'node:assert/strict';
import test from 'node:test';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { ALL, type Field } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { backTo, names, on, page, text, type Member, type Step } from './walking.ts';

/** What another phone chooses while one press saves several things (D5's first rule; the exact-head review's F1; DM-139, BZ3's 2 and BZ4). */
const field = (account: Account, name: Field, ...value_ids: string[]) => { const held = account.fields[name] as OwnFieldValue | undefined; account.fields[name] = { own_words: null, shown: false, choose_again: false, ...held, version: (held?.version ?? 0) + 1, value_ids }; };
const sets = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };
const consent = (account: Account) => { account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; };

type Row = Readonly<{ view: Step; from: Step; /** The change after which the other phone acts. */ after: string; ready?: (account: Account) => void; type: (member: Member) => Promise<void> | void; act: (account: Account) => void; /** What goes out, and no more. */ goes: string[]; holds: (account: Account) => unknown; newer: unknown }>;
const BETWEEN: Record<string, Row> = {
  'step 4, the genders': { view: 'whom_to_meet', from: 'whom_to_meet', after: 'profile/filters', type: member => at.edit(member, { genders: ['man'], from: '30' }), act: account => sets(account, 'gender', 'non-binary'), goes: ['filters'], holds: ({ sets: { gender } }) => gender, newer: ['non-binary'] },
  'step 4, a set that is put back at everyone': { view: 'whom_to_meet', from: 'whom_to_meet', after: 'profile/filters', ready: account => sets(account, 'orientation', 'queer'), type: member => at.putBack(member, 'orientation'), act: account => sets(account, 'orientation', 'bisexual'), goes: ['filters'], holds: ({ sets: { orientation } }) => orientation, newer: ['bisexual'] },
  'step 3, the gender after the name': { view: 'about_you', from: 'area', after: 'profile', type: member => at.edit(member, { name: 'Typed', gender: ['man'] }), act: account => field(account, 'gender', 'non-binary'), goes: ['profile'], holds: ({ fields }) => fields.gender!.value_ids, newer: ['non-binary'] },
  'step 3, the gender of a new person': { view: 'about_you', from: 'about_you', after: 'profile/fields', type: member => at.edit(member, { name: 'Typed', gender: ['man'] }), act: account => field(account, 'gender', 'non-binary'), goes: ['profile', 'looking_for'], holds: ({ fields }) => fields.gender!.value_ids, newer: ['non-binary'] },
  'step 3, what they are looking for': { view: 'about_you', from: 'area', after: 'profile', type: async member => { at.back(member); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); at.edit(member, { name: 'Typed' }); }, act: account => field(account, 'looking_for', 'casual'), goes: ['profile'], holds: ({ fields }) => fields.looking_for!.value_ids, newer: ['casual'] },
  'the private page, between the consent and the answer': { view: 'private_questions', from: 'private_questions', after: 'consent/sensitive', type: member => { at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); }, act: account => { field(account, 'orientation', 'bisexual'); }, goes: ['sensitive_consent'], holds: ({ fields }) => fields.orientation!.value_ids, newer: ['bisexual'] },
  'the private page, between the two answers': { view: 'private_questions', from: 'private_questions', after: 'profile/fields', ready: consent, type: member => at.edit(member, { orientation: ['queer'], relationship_status: ['single'] }), act: account => field(account, 'relationship_status', 'separated-or-divorcing'), goes: ['orientation'], holds: ({ fields }) => fields.relationship_status!.value_ids, newer: ['separated-or-divorcing'] },
};
for (const [name, { view, from, after, ready, type, act, goes, holds, newer }] of Object.entries(BETWEEN)) for (const unread of [false, true]) test(`${name}: a newer choice that comes between two saves of one press stays, the page stays, and nothing more goes out${unread ? '; also where what was read after the first save failed' : ''}`, async () => {
  const world = await on(from), { member, account } = world;
  ready?.(account); await member.read(...at.SHOWS[view]!); backTo(member, view); await type(member);
  assert.equal(page(member), view);
  const start = names(world).length; world.between(after, () => act(account), unread);
  await PRESSED[view]!(member);
  assert.deepEqual([names(world).slice(start), holds(account), page(member)], [goes, newer, view], text(member) ?? '');
  assert.notEqual(text(member), null);
});
const PRESSED: Partial<Record<Step, (member: Member) => Promise<void>>> = { whom_to_meet: at.pressWhomToMeet, about_you: at.pressAboutYou, private_questions: at.pressPrivate };

test('a set that is put back at everyone, and for which another phone chooses anew before the press: the newer choice stays, and nothing goes out', async () => {
  const world = await on('whom_to_meet'), { member, account } = world, start = names(world).length;
  sets(account, 'orientation', 'queer'); await member.read(...at.SHOWS.whom_to_meet!); at.putBack(member, 'orientation');
  sets(account, 'orientation', 'bisexual'); await at.pressWhomToMeet(member);
  assert.deepEqual([names(world).length, account.sets.orientation, page(member)], [start, ['bisexual'], 'whom_to_meet']);
});
test('one that another phone has put back at everyone meanwhile is as it is asked for, and so is what this press has just saved: the press goes on', async () => {
  const four = await on('whom_to_meet'); sets(four.account, 'orientation', 'queer'); sets(four.account, 'relationship_status', 'single'); await four.member.read('preferences');
  at.putBack(four.member, 'orientation'); at.putBack(four.member, 'relationship_status'); at.edit(four.member, { from: '30', genders: ['man'] });
  four.between('profile/filters', () => sets(four.account, 'orientation', ALL)); await at.pressWhomToMeet(four.member);
  assert.deepEqual([page(four.member), text(four.member), four.account.sets.gender, four.account.sets.relationship_status], ['birth', null, ['man'], [ALL]]);
});
test('what this press has saved and another phone then puts back as it was is a change made elsewhere: nothing more goes out', async () => {
  const world = await on('area'), { member, account } = world; backTo(member, 'looking_for'); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); at.edit(member, { name: 'Typed', gender: ['man'] });
  const start = names(world).length; world.between('profile/fields', () => { account.profile!.display_name = 'Made Up'; account.profile!.version += 1; }); await at.pressAboutYou(member);
  assert.deepEqual([names(world).slice(start), account.fields.gender!.value_ids, page(member)], [['profile', 'looking_for'], ['woman'], 'about_you']);
});
test('a new person\'s step 3 is no change made elsewhere: where nothing was held the server gives an empty list, and all three go out with one press', async () => {
  const world = await on('about_you'), { member } = world, start = names(world).length;
  at.edit(member, { name: 'Made Up', gender: ['woman'] }); await at.pressAboutYou(member);
  assert.deepEqual([names(world).slice(start), page(member), text(member)], [['profile', 'looking_for', 'gender'], 'private_questions', null]);
});
test('a reading that fails once after the first save is made again before the next one: with nothing changed elsewhere the press goes on', async () => {
  for (const [view, from, after, type] of [['whom_to_meet', 'whom_to_meet', 'profile/filters', (member: Member) => at.edit(member, { genders: ['man'] })], ['about_you', 'area', 'profile', (member: Member) => at.edit(member, { name: 'Typed', gender: ['man'] })]] as const) {
    const world = await on(from), { member } = world; await member.read(...at.SHOWS[view]!); backTo(member, view); type(member); world.between(after, () => undefined, true); await PRESSED[view]!(member);
    assert.equal(text(member), null, view); assert.notEqual(page(member), view);
  }
});
