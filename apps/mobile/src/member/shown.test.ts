import assert from 'node:assert/strict';
import test from 'node:test';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, type Field } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { backTo, holdsNow, names, on, page, PRESS, text, type Member, type Step } from './walking.ts';

/** A newer choice that the app has read while the person's own one stood in its place was not shown (D5's first rule; DM-140, CA1 and CA2). */
type On = Awaited<ReturnType<typeof on>>;
const field = (account: Account, name: Field, ...value_ids: string[]) => { const held = account.fields[name] as OwnFieldValue | undefined; account.fields[name] = { own_words: null, shown: false, choose_again: false, ...held, version: (held?.version ?? 0) + 1, value_ids }; };
const sets = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };
const named = (account: Account, name: string) => { account.profile!.display_name = name; account.profile!.version += 1; };
const lives = (account: Account, area: string) => { account.area = area; account.profile!.version += 1; };
const aged = (account: Account, from: number) => { account.preferences.minimum_age = from; account.preferences.version += 1; };
/** The app comes back to the front and asks Glow anew. The person is on this page, or goes back to it, and it reads what it shows. */
const returns = async ({ member, client: { account } }: On, view: Step) => { account.away(); await account.front(); backTo(member, view); await member.read(...at.SHOWS[view]!); };
/** Somebody who has come back to a page that they had passed. */
const at_ = async (view: Step, from: Step = 'area', options: Parameters<typeof on>[1] = { skip: false }) => { const world = await on(from, options); backTo(world.member, view); await world.member.read(...at.SHOWS[view]!); return world; };
const changed = (...held: string[]) => `${OWN.changed} ${holdsNow(...held)}`;

type Row = Readonly<{ view: Step; begin: () => Promise<On>; type: (member: Member) => Promise<void> | void; /** Another phone chooses something else, or the same as is typed here. */ act: (account: Account) => void; same: (account: Account) => void; holds: (account: Account) => unknown; newer: unknown; own: unknown; names: string[] }>;
const ROWS: Record<string, Row> = {
  'step 3, the name': { view: 'about_you', begin: () => at_('about_you'), type: member => at.edit(member, { name: ' Typed ' }), act: account => named(account, 'Elsewhere'), same: account => named(account, 'Typed'), holds: ({ profile }) => profile!.display_name, newer: 'Elsewhere', own: 'Typed', names: ['Elsewhere'] },
  'step 3, the gender': { view: 'about_you', begin: () => at_('about_you'), type: member => at.edit(member, { gender: ['man'] }), act: account => field(account, 'gender', 'non-binary'), same: account => field(account, 'gender', 'man'), holds: ({ fields }) => fields.gender!.value_ids, newer: ['non-binary'], own: ['man'], names: ['Label of non-binary'] },
  'step 3, what they are looking for, which waits': { view: 'about_you', begin: () => at_('looking_for'), type: async member => { at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); }, act: account => field(account, 'looking_for', 'casual'), same: account => field(account, 'looking_for', 'friendship'), holds: ({ fields }) => fields.looking_for!.value_ids, newer: ['casual'], own: ['friendship'], names: ['Label of casual'] },
  'the private page, sexual orientation': { view: 'private_questions', begin: () => at_('private_questions'), type: member => at.edit(member, { orientation: ['bisexual'] }), act: account => field(account, 'orientation', 'straight'), same: account => field(account, 'orientation', 'bisexual'), holds: ({ fields }) => fields.orientation!.value_ids, newer: ['straight'], own: ['bisexual'], names: [`${WORDS.orientation}: Label of straight`] },
  'the private page, relationship status, left open here': { view: 'private_questions', begin: () => at_('private_questions'), type: member => at.edit(member, { relationship_status: null }), act: account => field(account, 'relationship_status', 'separated-or-divorcing'), same: account => field(account, 'relationship_status', 'not-stated'), holds: ({ fields }) => fields.relationship_status!.value_ids, newer: ['separated-or-divorcing'], own: ['not-stated'], names: [`${WORDS.relationship_status}: Label of separated-or-divorcing`] },
  'step 4, the ages': { view: 'whom_to_meet', begin: () => at_('whom_to_meet', 'whom_to_meet'), type: member => at.edit(member, { from: '25' }), act: account => aged(account, 30), same: account => aged(account, 25), holds: ({ preferences }) => preferences.minimum_age, newer: 30, own: 25, names: [OWN.held_ages(30, null)] },
  'step 4, the genders': { view: 'whom_to_meet', begin: () => at_('whom_to_meet', 'whom_to_meet'), type: member => at.edit(member, { genders: ['man', 'woman'] }), act: account => sets(account, 'gender', 'non-binary'), same: account => sets(account, 'gender', 'woman', 'man'), holds: account => [...account.sets.gender].sort(), newer: ['non-binary'], own: ['man', 'woman'], names: ['Label of non-binary'] },
  'step 4, a set that is put back at everyone': { view: 'whom_to_meet', begin: async () => { const world = await on('whom_to_meet'); sets(world.account, 'orientation', 'queer'); await world.member.read(...at.SHOWS.whom_to_meet!); return world; }, type: member => at.putBack(member, 'orientation'), act: account => sets(account, 'orientation', 'bisexual'), same: account => sets(account, 'orientation', ALL), holds: account => account.sets.orientation, newer: ['bisexual'], own: [ALL], names: [OWN.held_set('orientation', 'Label of bisexual')] },
  'step 6, the area': { view: 'area', begin: () => at_('area', 'photo'), type: member => at.edit(member, { area: '10180' }), act: account => lives(account, '10100'), same: account => lives(account, '10180'), holds: ({ area }) => area, newer: '10100', own: '10180', names: ['Area 10100'] },
};
for (const [name, { view, begin, type, act, same, holds, newer, own, names: held }] of Object.entries(ROWS)) {
  test(`${name}: typed over here, chosen anew on another phone, and read as the app comes back to the front: the page names it and sends nothing, and the next press saves the person's own`, async () => {
    const world = await begin(), { member, account } = world; await type(member); act(account); await returns(world, view); const start = names(world).length;
    await PRESS[view](member); assert.deepEqual([page(member), text(member), names(world).length, holds(account)], [view, changed(...held), start, newer]);
    await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own]); assert.notEqual(page(member), view);
  });
  test(`${name}: another phone chooses what is typed here, or nothing at all, and nothing stops the press`, async () => {
    for (const elsewhere of [same, () => undefined]) {
      const world = await begin(), { member, account } = world; await type(member); elsewhere(account); await returns(world, view);
      await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own]); assert.notEqual(page(member), view);
    }
  });
}
test('step 2 asks too, since the answer stands there; step 3 then saves it, and does not name the same again', async () => {
  const world = await at_('looking_for'), { member, account } = world; at.edit(member, { looking_for: 'friendship' }); field(account, 'looking_for', 'casual'); await returns(world, 'looking_for'); const start = names(world).length;
  await at.pressLookingFor(member); assert.deepEqual([page(member), text(member), member.getSeen().way.looking_for], ['looking_for', changed('Label of casual'), null]);
  await at.pressLookingFor(member); assert.deepEqual([page(member), text(member), names(world).length], ['about_you', null, start]);
  await at.pressAboutYou(member); assert.deepEqual([text(member), account.fields.looking_for!.value_ids], [null, ['friendship']]);
});
test('a reading that is still on its way as the button is pressed counts too: right before the area goes out, and right before each of several saves', async () => {
  const six = await at_('area', 'photo'), start = names(six).length; at.edit(six.member, { area: '10180' }); lives(six.account, '10100');
  void six.member.read('area'); await PRESS.area(six.member); assert.deepEqual([page(six.member), text(six.member), names(six).length, six.account.area], ['area', changed('Area 10100'), start, '10100']);
  await PRESS.area(six.member); assert.deepEqual([page(six.member), six.account.area], ['photo', '10180']);
  // The app leaves the front and comes back while the press runs: its reading comes between the look and the save.
  const four = await at_('whom_to_meet', 'whom_to_meet'), before = names(four).length, { account } = four.client; at.edit(four.member, { genders: ['man'], from: '30' }); let reads = 0;
  four.meddle.on = (method, path) => { if (method !== 'GET' || path !== 'profile/preferences') return; reads += 1; if (reads === 1) { account.away(); void account.front(); } else if (reads === 2) sets(four.account, 'gender', 'non-binary'); };
  await at.pressWhomToMeet(four.member); assert.deepEqual([page(four.member), text(four.member), names(four).slice(before), four.account.sets.gender], ['whom_to_meet', changed(OWN.held_ages(18, null), 'Label of non-binary'), [], ['non-binary']]);
});
