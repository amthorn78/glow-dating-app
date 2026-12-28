import assert from 'node:assert/strict';
import test from 'node:test';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, ROMANCE, type Field } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { AREA, backTo, holdsNow, names, on, page, PRESS, text, type Member, type Step } from './walking.ts';

/** A command whose answer was lost, and when it is over (D5; DM-141, CB2). "Lost" is a change that took effect and whose answer never came. */
type On = Awaited<ReturnType<typeof on>>;
const field = (account: Account, name: Field, ...value_ids: string[]) => { const held = account.fields[name] as OwnFieldValue | undefined; account.fields[name] = { own_words: null, shown: false, choose_again: false, ...held, version: (held?.version ?? 0) + 1, value_ids }; };
const sets = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };
const changed = (...held: string[]) => `${OWN.changed} ${holdsNow(...held)}`;
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const back = async ({ member }: On, view: Step) => { backTo(member, view); await member.read(...at.SHOWS[view]!); };
const from = async (view: Step, start: Step) => { const world = await on(start, { skip: false }); await back(world, view); return world; };

type Row = Readonly<{ view: Step; begin: () => Promise<On>; path: string; /** The person's own choice, typed here. */ type: (member: Member) => void; own: unknown;
  /** Another phone gives it this value, or the one that stood there before. */ give: (account: Account, value: string) => void; was: string; other: string; holds: (account: Account) => unknown; /** How the page names a value. */ says: (value: string) => string }>;
const one = (value: unknown) => Array.isArray(value) && value.length === 1 ? value[0] as unknown : value;
const ROWS: Record<string, Row> = {
  'the name': { view: 'about_you', begin: () => from('about_you', 'area'), path: 'profile', type: member => at.edit(member, { name: 'Another' }), own: 'Another', give: (account, name) => { account.profile!.display_name = name; account.profile!.version += 1; }, was: 'Made Up', other: 'Elsewhere', holds: ({ profile }) => profile!.display_name, says: value => value },
  'the gender': { view: 'about_you', begin: () => from('about_you', 'area'), path: 'profile/fields', type: member => at.edit(member, { gender: ['man'] }), own: 'man', give: (account, id) => field(account, 'gender', id), was: 'woman', other: 'non-binary', holds: ({ fields }) => fields.gender!.value_ids, says: id => `Label of ${id}` },
  'sexual orientation': { view: 'private_questions', begin: () => from('private_questions', 'area'), path: 'profile/fields', type: member => at.edit(member, { orientation: ['bisexual'] }), own: 'bisexual', give: (account, id) => field(account, 'orientation', id), was: 'queer', other: 'straight', holds: ({ fields }) => fields.orientation!.value_ids, says: id => `${WORDS.orientation}: Label of ${id}` },
  'relationship status, left open here': { view: 'private_questions', begin: () => from('private_questions', 'area'), path: 'profile/fields', type: member => at.edit(member, { relationship_status: null }), own: 'not-stated', give: (account, id) => field(account, 'relationship_status', id), was: 'single', other: 'separated-or-divorcing', holds: ({ fields }) => fields.relationship_status!.value_ids, says: id => `${WORDS.relationship_status}: Label of ${id}` },
  'the ages': { view: 'whom_to_meet', begin: () => from('whom_to_meet', 'area'), path: 'profile/filters', type: member => at.edit(member, { from: '30' }), own: 30, give: (account, age) => { account.preferences.minimum_age = Number(age); account.preferences.version += 1; }, was: '18', other: '25', holds: ({ preferences }) => preferences.minimum_age, says: age => OWN.held_ages(Number(age), null) },
  'the genders': { view: 'whom_to_meet', begin: () => from('whom_to_meet', 'area'), path: 'profile/preferences', type: member => at.edit(member, { genders: ['man'] }), own: 'man', give: (account, id) => sets(account, 'gender', id), was: ALL, other: 'woman', holds: account => account.sets.gender, says: id => id === ALL ? WORDS.everyone : `Label of ${id}` },
  'a set that is put back at everyone': { view: 'whom_to_meet', begin: async () => { const world = await on('area', { skip: false }); sets(world.account, 'orientation', 'queer'); await back(world, 'whom_to_meet'); return world; }, path: 'profile/preferences', type: member => at.putBack(member, 'orientation'), own: ALL, give: (account, id) => sets(account, 'orientation', id), was: 'queer', other: 'bisexual', holds: account => account.sets.orientation, says: id => OWN.held_set('orientation', `Label of ${id}`) },
  'the area': { view: 'area', begin: () => from('area', 'photo'), path: 'profile/area', type: member => at.edit(member, { area: '10180' }), own: '10180', give: (account, id) => { account.area = id; account.profile!.version += 1; }, was: AREA, other: '10100', holds: ({ area }) => area, says: id => `Area ${id}` },
};
/** The change took effect, its answer was lost, and nothing could be read after it. */
const lost = async (name: string) => {
  const row = ROWS[name]!, world = await row.begin(), { member, account } = world; row.type(member); world.lose(row.path); await PRESS[row.view](member);
  assert.deepEqual([page(member), text(member)!.startsWith(OWN.unknown), one(row.holds(account))], [row.view, true, row.own]); world.answers(); return { ...world, row };
};

for (const name of Object.keys(ROWS)) test(`a. ${name}: the save was lost, another phone puts back what stood there before, and the same button is pressed again: the page names it and nothing goes over it; the press after that saves`, async () => {
  for (const read of ['by the press', 'on the return to the front']) {
    const world = await lost(name), { member, account, row: { view, give, was, own, holds, says } } = world; give(account, was); if (read !== 'by the press') { await front(world); assert.equal(page(member), view); }
    // At step 4 the ages go out first, and are saved.
    const ages = name === 'the genders' || name === 'a set that is put back at everyone' ? ` ${OWN.saved_already(OWN.parts.filters)}` : '';
    await PRESS[view](member); assert.deepEqual([page(member), text(member), one(holds(account))], [view, `${changed(says(was))}${ages}`, one(name === 'the ages' ? Number(was) : was)], read);
    await PRESS[view](member); assert.deepEqual([text(member), one(holds(account))], [null, own], read); assert.notEqual(page(member), view, read);
  }
});
for (const name of ['sexual orientation', 'relationship status, left open here']) test(`b. ${name}: the save was lost, another phone chooses anew, and the page names that by its own first reading, with nothing sent; the next press is no repeat of the lost one, and saves`, async () => {
  const world = await lost(name), { member, account, row: { view, give, other, own, holds, says } } = world; give(account, other); const start = names(world).length;
  await PRESS[view](member); assert.deepEqual([page(member), text(member), names(world).length, one(holds(account))], [view, changed(says(other)), start, other]);
  await PRESS[view](member); assert.deepEqual([text(member), one(holds(account))], [null, own]); assert.notEqual(page(member), view);
});
for (const name of Object.keys(ROWS)) test(`c. ${name}: the save was lost, and the page has led on with it held as asked; later another phone chooses anew, the page shows that, and the first choice is made once more: nothing has changed while the page was open, and it is saved`, async () => {
  // At step 4 nothing is read by itself after a lost answer, so there it takes another press.
  for (const how of ROWS[name]!.view === 'whom_to_meet' ? ['the next press'] : ['the same press', 'the next press']) {
    const row = ROWS[name]!, { view, path, type, give, other, own, holds } = row, world = how === 'the next press' ? await lost(name) : await row.begin(), { member, account } = world;
    if (how === 'the same press') { type(member); world.lose(path, false); }
    await PRESS[view](member); world.answers(); assert.deepEqual([text(member), one(holds(account))], [null, own], how); assert.notEqual(page(member), view, how);
    give(account, other); await back(world, view); type(member); await PRESS[view](member);
    assert.deepEqual([text(member), one(holds(account))], [null, own], how); assert.notEqual(page(member), view, how);
  }
});
test('c. what they are looking for: the save was lost at step 3, step 2 finds the answer held and leads on; another phone chooses anew, step 2 shows that, and the first answer is chosen once more', async () => {
  const world = await from('looking_for', 'area'), { member, account } = world; at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); world.lose('profile/fields'); await at.pressAboutYou(member); assert.equal(text(member), OWN.unknown);
  world.answers(); at.back(member); at.edit(member, { looking_for: 'friendship' }); await front(world); await at.pressLookingFor(member); assert.deepEqual([page(member), member.getSeen().way.looking_for], ['about_you', null]);
  at.back(member); field(account, 'looking_for', ROMANCE); await member.read('fields'); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); await at.pressAboutYou(member);
  assert.deepEqual([page(member), text(member), account.fields.looking_for!.value_ids], ['whom_to_meet', null, ['friendship']]);
});
test('c. a private answer that was lost, put back elsewhere at "Not answered", and left open here too: the page leads on, and the same answer chosen again later is a new command', async () => {
  const world = await on('private_questions'), { member, account } = world; account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read('sensitive');
  at.edit(member, { orientation: ['queer'] }); world.lose('profile/fields'); await at.pressPrivate(member); assert.equal(text(member), OWN.unknown); world.answers();
  field(account, 'orientation', 'not-stated'); at.edit(member, { orientation: null }); await at.pressPrivate(member); assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]);
  await back(world, 'private_questions'); at.edit(member, { orientation: ['queer'] }); await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields.orientation!.value_ids], ['whom_to_meet', null, ['queer']]);
});
test('c. each consent: its save was lost, and the page has led on with it held; later another phone takes it back, the page shows the open box, and a new tick gives it anew, with nothing said to have changed', async () => {
  const one = await on('consent'); at.tick(one.member); one.lose('consent', false); await at.pressConsent(one.member); assert.deepEqual([page(one.member), text(one.member)], ['looking_for', null]); one.answers();
  one.account.consent = { ...one.account.consent!, version: 2, state: 'withdrawn' }; await front(one); assert.deepEqual([page(one.member), at.agreed(one.member.getSeen())], ['consent', false]);
  at.tick(one.member); await at.pressConsent(one.member); assert.deepEqual([page(one.member), text(one.member), one.account.consent.state], ['looking_for', null, 'accepted']);
  const two = await on('private_questions'), { member, account } = two; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); two.lose('consent/sensitive'); await at.pressPrivate(member); two.answers(); await at.pressPrivate(member); assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]);
  account.sensitive = { ...account.sensitive!, version: 2, state: 'withdrawn' }; field(account, 'orientation', 'not-stated'); await front(two); await back(two, 'private_questions'); assert.equal(at.agreedPrivately(member.getSeen()), false);
  at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.sensitive.state, account.fields.orientation!.value_ids], ['whom_to_meet', null, 'accepted', ['queer']]);
});
test('a consent is over only once its page has led on: where the page names an answer, a lost consent stays the command that it was, and is not given anew by itself', async () => {
  const world = await on('private_questions'), { member, account } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); world.lose('consent/sensitive'); await at.pressPrivate(member); assert.deepEqual([text(member), account.sensitive!.state], [OWN.unknown, 'accepted']);
  // Another phone has answered, and then taken the consent back, which leaves the answer open. By the press only an answer of the other question is news.
  world.answers(); account.sensitive = { ...account.sensitive!, version: 2, state: 'withdrawn' }; field(account, 'orientation', 'straight');
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.sensitive.state], ['private_questions', changed(`${WORDS.orientation}: Label of straight`), 'withdrawn']);
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member)!.startsWith(OWN.changed), account.sensitive.state], ['private_questions', true, 'withdrawn']);
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.sensitive.state, account.fields.orientation!.value_ids], ['whom_to_meet', null, 'accepted', ['queer']]);
});
