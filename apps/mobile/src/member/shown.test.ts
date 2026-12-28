import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, type Field } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { AREA, backTo, holdsNow, names, on, page, PRESS, text, type Member, type Step } from './walking.ts';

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

// -- The six details of the form (DM-140, CA2) ----------------------------------------------------

test('1. what a press has named counts as shown only where it is said: the press ends on an earlier page, the consent whose text is new, and the next press on this one names the newer choice', async () => {
  const world = await at_('whom_to_meet', 'whom_to_meet'), { member, account, glow } = world; at.edit(member, { genders: ['man'] });
  // Nothing of it was read before the press: its own reading brings both.
  sets(account, 'gender', 'non-binary'); glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' };
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['consent', null, ['non-binary']]);
  at.tick(member); await at.pressConsent(member); assert.equal(page(member), 'whom_to_meet');
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['whom_to_meet', changed('Label of non-binary'), ['non-binary']]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.gender], ['birth', ['man']]);
});
test('1. nor does it where the line went by itself: the page has named the newer choice, and a reading brings a new consent text before the person does anything; once that is agreed to, the next press names the choice again, and nothing goes over it before', async () => {
  for (const acts of [false, true]) {
    const world = await at_('whom_to_meet', 'whom_to_meet'), { member, account, glow, client } = world; at.edit(member, { genders: ['man'] }); sets(account, 'gender', 'non-binary'); await at.pressWhomToMeet(member); assert.equal(text(member), changed('Label of non-binary'));
    // Whoever has done something since has had the line before them.
    if (acts) at.edit(member, { from: '30' });
    glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; client.account.away(); await client.account.front(); assert.deepEqual([page(member), text(member)], ['consent', null]);
    at.tick(member); await at.pressConsent(member); await member.read(...at.SHOWS.whom_to_meet!); assert.equal(page(member), 'whom_to_meet'); const start = names(world).length;
    if (!acts) { await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), names(world).length, account.sets.gender], ['whom_to_meet', changed('Label of non-binary'), start, ['non-binary']]); }
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['birth', null, ['man']]);
  }
});
test('2. whatever the page names counts as shown, also after a lost answer, after a failed save of the area and after a newer choice that came with the press: nothing is named twice', async () => {
  const unavailable = ANSWERS.error(503, 'provider_unavailable', true);
  const area = { view: 'area', from: 'photo', type: (member: Member) => at.edit(member, { area: '10180' }), act: (account: Account) => lives(account, '10100'), path: 'profile/area', holds: (account: Account) => account.area, own: '10180', says: 'Area 10100' } as const;
  for (const [what, { view, from, type, act, path, holds, own, says }, wrong] of [
    ['the area, refused', area, unavailable], ['the area, behind', area, null],
    ['the genders, behind', { view: 'whom_to_meet', from: 'birth', type: (member: Member) => at.edit(member, { genders: ['man'] }), act: (account: Account) => sets(account, 'gender', 'non-binary'), path: '', holds: (account: Account) => account.sets.gender, own: ['man'], says: 'Label of non-binary' } as const, null],
  ] as const) {
    const world = await at_(view, from), { member, account, server } = world; type(member); act(account); if (wrong) server.upset(`/api/v1/${path}`, wrong);
    await PRESS[view](member); assert.equal(page(member), view, what); assert.ok(text(member)!.endsWith(` ${holdsNow(says)}`), `${what}: ${text(member)}`);
    await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own], what);
  }
  // A lost answer, and then the old area once more: what the page names is what the press before it had saved.
  const world = await at_('area', 'photo'), { member, account } = world; at.edit(member, { area: '10180' }); world.lose('profile/area'); await PRESS.area(member); lives(account, '10100'); world.answers();
  at.edit(member, { area: AREA }); await PRESS.area(member); assert.deepEqual([page(member), text(member)], ['area', changed('Area 10100')]);
  await PRESS.area(member); assert.deepEqual([page(member), text(member), account.area], ['photo', null, AREA]);
});
test('2. after a lost answer too: the save had taken effect, another phone chose anew, and the page has named that; the next press is no repeat of the lost command, and saves', async () => {
  for (const [name, path] of [['step 3, the name', 'profile'], ['step 3, the gender', 'profile/fields'], ['step 4, the ages', 'profile/filters'], ['step 4, the genders', 'profile/preferences'], ['step 6, the area', 'profile/area']] as const) {
    const { view, begin, type, act, holds, own, newer, names: held } = ROWS[name]!, world = await begin(), { member, account } = world; await type(member); world.lose(path); await PRESS[view](member); assert.deepEqual([page(member), text(member)!.startsWith(OWN.unknown), holds(account)], [view, true, own], name);
    world.answers(); act(account); await returns(world, view); await PRESS[view](member); assert.deepEqual([page(member), text(member), holds(account)], [view, changed(...held), newer], name);
    await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own], name); assert.notEqual(page(member), view, name);
  }
});
test('3. the form goes by what the page stands on: with gender\'s switch off step 4 stands on everyone, and with no change left the gender stands as it is held; it stops once for each piece of news, and no more', async () => {
  // Everyone is held by now, and the page stands on everyone: that is no news, whatever was typed before.
  const off = async (...newer: string[]) => { const world = await at_('whom_to_meet', 'birth'); sets(world.account, 'gender', 'woman'); await world.member.read('preferences'); at.edit(world.member, { genders: ['man'], from: '30' }); sets(world.account, 'gender', ...newer); Object.assign(world.glow.catalog, { policy_version: 'catalog-2' }).gender.narrowable = false; await returns(world, 'whom_to_meet'); return world; };
  const everyone = await off(ALL); await at.pressWhomToMeet(everyone.member); assert.deepEqual([page(everyone.member), text(everyone.member), everyone.account.preferences.minimum_age], ['birth', null, 30]);
  const news = await off('non-binary'); await at.pressWhomToMeet(news.member); assert.deepEqual([page(news.member), text(news.member), news.account.sets.gender], ['whom_to_meet', changed(OWN.held_ages(18, null), 'Label of non-binary'), ['non-binary']]);
  await at.pressWhomToMeet(news.member); assert.deepEqual([page(news.member), text(news.member), news.account.sets.gender], ['birth', null, [ALL]]);
  // The other phone has used the last change: its choice stands on the page as text, and what else the page saves goes on.
  const none = await at_('about_you'); at.edit(none.member, { name: 'Typed', gender: ['man'] }); field(none.account, 'gender', 'non-binary'); none.account.limits.gender = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }; await returns(none, 'about_you');
  await at.pressAboutYou(none.member); assert.deepEqual([page(none.member), text(none.member), none.account.profile!.display_name, none.account.fields.gender!.value_ids], ['private_questions', null, 'Typed', ['non-binary']]);
});
test('3. what was typed at step 2 and never pressed does not wait, and what is no longer offered stands on no page: neither is taken for what the page stands on', async () => {
  // Another phone has gone on meanwhile, with an answer of its own. Step 3 asks for that one, and has nothing to name.
  const two = await on('looking_for'), { member, account } = two; at.edit(member, { looking_for: 'friendship' }); const value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false });
  account.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000800', version: 1, display_name: 'Elsewhere', summary: '', visibility: 'incomplete' }; account.fields = { gender: value('man'), looking_for: value('romantic-relationship') };
  await returns(two, 'about_you'); at.edit(member, { name: 'Typed' }); await at.pressAboutYou(member); assert.deepEqual([page(member), text(member), account.profile!.display_name, account.fields.looking_for!.value_ids], ['private_questions', null, 'Typed', ['romantic-relationship']]);
  // The same answer as is typed here comes from another phone once it is no longer offered: the page has taken it off, and stands on another one by the press.
  const own = await at_('private_questions'); at.edit(own.member, { orientation: ['bisexual'] }); const { orientation } = own.glow.catalog; orientation.retired_values.push(...orientation.values.splice(1, 1)); own.glow.catalog.policy_version = 'catalog-2'; field(own.account, 'orientation', 'bisexual'); await returns(own, 'private_questions');
  own.glow.catalog.policy_version = 'catalog-3'; at.edit(own.member, { orientation: ['straight'] }); await at.pressPrivate(own.member); assert.deepEqual([page(own.member), text(own.member)], ['private_questions', changed(`${WORDS.orientation}: Label of bisexual`)]);
  await at.pressPrivate(own.member); assert.deepEqual([text(own.member), own.account.fields.orientation!.value_ids], [null, ['straight']]);
});
test('4. what cannot be read for a while stays remembered: the newer choice is compared with what was held before that', async () => {
  const world = await at_('about_you'), { member, account, meddle } = world; at.edit(member, { name: 'Typed' }); let refused = false;
  // The save is refused, and then nothing can be read: the app holds no name any more.
  meddle.on = method => { if (method === 'GET') return refused ? 'never' : undefined; refused = true; return ANSWERS.error(409, 'state_conflict'); };
  await at.pressAboutYou(member); assert.deepEqual([page(member), text(member), member.getSeen().held.profile], ['about_you', OWN.conflict, undefined]);
  named(account, 'Elsewhere'); world.answers(); const go = () => at.pressOn(member, 'about_you', at.pressAboutYou);
  await go(); assert.deepEqual([page(member), text(member), account.profile!.display_name], ['about_you', null, 'Elsewhere'], 'it only reads');
  await go(); assert.deepEqual([page(member), text(member), account.profile!.display_name], ['about_you', changed('Elsewhere'), 'Elsewhere']);
  await go(); assert.deepEqual([page(member), account.profile!.display_name], ['private_questions', 'Typed']);
});
test('5. what is typed on one page stays while the person is on another, and the words there count for that page\'s things alone', async () => {
  const world = await at_('about_you'), { member, account } = world; at.edit(member, { name: 'Typed' }); at.back(member); at.edit(member, { looking_for: 'friendship' });
  named(account, 'Elsewhere'); field(account, 'looking_for', 'casual'); await returns(world, 'looking_for'); await member.read('profile');
  await at.pressLookingFor(member); assert.deepEqual([page(member), text(member)], ['looking_for', changed('Label of casual')]);
  await at.pressLookingFor(member); await at.pressAboutYou(member); assert.deepEqual([page(member), text(member), account.profile!.display_name], ['about_you', changed('Elsewhere', 'Label of casual'), 'Elsewhere']);
  await at.pressAboutYou(member); assert.deepEqual([text(member), account.profile!.display_name, account.fields.looking_for!.value_ids], [null, 'Typed', ['friendship']]);
});
test('6. what the press itself has saved counts from then on: another phone puts back what stood there before, and that is news', async () => {
  const world = await at_('whom_to_meet', 'whom_to_meet'), { member, account, meddle } = world; at.edit(member, { from: '25', genders: ['man'] });
  // The ages are saved, and the genders are not.
  meddle.on = (method, path) => method === 'POST' && path === 'profile/preferences' ? ANSWERS.error(409, 'policy_unresolved') : undefined; await at.pressWhomToMeet(member); world.answers();
  assert.deepEqual([page(member), account.preferences.minimum_age, account.sets.gender], ['whom_to_meet', 25, [ALL]]);
  aged(account, 18); await returns(world, 'whom_to_meet'); await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.preferences.minimum_age], ['whom_to_meet', changed(OWN.held_ages(18, null), WORDS.everyone), 18]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.preferences.minimum_age, account.sets.gender], ['birth', 25, ['man']]);
});

// -- Rules that the code kept and no test held ----------------------------------------------------

for (const [name, path, saved] of [['step 4, the ages', 'profile/filters', ''], ['step 4, the genders', 'profile/preferences', ` ${OWN.saved_already(OWN.parts.filters)}`], ['step 6, the area', 'profile/area', '']] as const) test(`${name}: a save took effect and its answer was lost; the same is pressed again, and another phone chooses anew right before it arrives: the page names that and nothing goes over it, and the next press saves`, async () => {
  const { view, begin, type, act, holds, own, newer, names: held } = ROWS[name]!, world = await begin(), { member, account, meddle } = world; await type(member); world.lose(path); await PRESS[view](member); assert.deepEqual([page(member), text(member)?.startsWith(OWN.unknown), holds(account)], [view, true, own]);
  let sent = 0; meddle.on = (method, to) => { if (method !== 'GET' && to === path && (sent += 1) === 1) act(account); };
  await PRESS[view](member); assert.deepEqual([page(member), text(member), sent, holds(account)], [view, `${changed(...held)}${saved}`, 1, newer]);
  await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own]); assert.notEqual(page(member), view);
});
test('a consent is never made anew: a private one took effect and its answer was lost, and another phone has taken it back by the next press; the page says that something changed, and the consent stays withdrawn until the press after it', async () => {
  const world = await on('private_questions'), { member, account } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); world.lose('consent/sensitive'); await at.pressPrivate(member); assert.deepEqual([text(member), account.sensitive!.state], [OWN.unknown, 'accepted']);
  world.answers(); account.sensitive = { ...account.sensitive!, version: account.sensitive!.version + 1, state: 'withdrawn' };
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.sensitive.state, account.fields.orientation], ['private_questions', changed(`${WORDS.orientation}: ${WORDS.not_answered}`), 'withdrawn', undefined]);
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.sensitive.state, account.fields.orientation!.value_ids], ['whom_to_meet', null, 'accepted', ['queer']]);
});
test('genders are compared in any order: "Woman" and then "man" are chosen here, Glow has come to hold the same two in another order, and nothing stops the press', async () => {
  for (const [first, second] of [['woman', 'man'], ['man', 'woman']] as const) {
    const world = await at_('whom_to_meet', 'whom_to_meet'), { member, account } = world; at.chooseGender(member, first); at.chooseGender(member, second); assert.deepEqual(at.chosenGenders(member.getSeen()), [first, second]);
    sets(account, 'gender', second, first); await returns(world, 'whom_to_meet'); await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null], first);
  }
});
test('an upper age that was emptied is a choice too: another phone chooses another one, the page names it, and nothing goes over it until the next press', async () => {
  const world = await at_('whom_to_meet', 'whom_to_meet'), { member, account } = world, upTo = (most: number) => { account.preferences.maximum_age = most; account.preferences.version += 1; };
  upTo(45); await returns(world, 'whom_to_meet'); assert.equal(at.chosenAges(member.getSeen()).to, '45'); at.edit(member, { to: '' }); upTo(50); await returns(world, 'whom_to_meet'); const start = names(world).length;
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), names(world).length, account.preferences.maximum_age], ['whom_to_meet', changed(OWN.held_ages(18, 50)), start, 50]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.preferences.maximum_age], ['birth', null, null]);
});
test('a choice that came and went between two looks of the store: another phone chose what is typed here, which the page then had shown, and by the store\'s next look has chosen what stood there before; that is news', async () => {
  const world = await at_('whom_to_meet', 'whom_to_meet'), { member, account, meddle } = world, start = names(world).length; at.edit(member, { from: '25' }); let reads = 0;
  // A reading is on its way as the button is pressed. It brings 25, and the press's own reading 18 again, as at the press.
  meddle.on = (method, path) => { if (method === 'GET' && path === 'profile/filters' && (reads += 1) <= 2) aged(account, reads === 1 ? 25 : 18); };
  void member.read('filters'); await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), names(world).length, account.preferences.minimum_age, reads], ['whom_to_meet', changed(OWN.held_ages(18, null)), start, 18, 2]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.preferences.minimum_age], ['birth', null, 25]);
});

// -- What the app reads under an open sheet -------------------------------------------------------

/** The sheet of a private question opens. Another phone then chooses something else, or the same as is kept, and the app reads that under it. */
const under = async (which: 'orientation' | 'relationship_status', theirs: readonly string[]) => {
  const world = await at_('private_questions'), { member, account } = world, sheet = at.openQuestion(member.getSeen(), which);
  field(account, which, ...theirs); await member.read(...at.SHOWS.private_questions!); assert.deepEqual(member.getSeen().held.fields![which].value_ids, theirs); return { ...world, sheet, start: names(world).length };
};
test('the sheet of a private question is open, and the app reads a newer answer under it: whatever is kept there, the page names the newer one and nothing goes over it, and the next press saves', async () => {
  for (const [which, opened, theirs, kept] of [['orientation', ['queer'], ['straight'], ['queer']], ['orientation', ['queer'], ['straight'], ['bisexual']], ['orientation', ['queer'], ['straight'], null], ['relationship_status', ['single'], ['separated-or-divorcing'], ['single']]] as const) {
    const what = `${which}: ${String(kept)}`, world = await under(which, theirs), { member, account, sheet, start } = world; assert.deepEqual(sheet.chosen, opened, what); at.keepAnswer(member, sheet, kept);
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member), names(world).length, account.fields[which]!.value_ids], ['private_questions', changed(`${WORDS[which]}: Label of ${theirs[0]}`), start, theirs], what);
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields[which]!.value_ids], ['whom_to_meet', null, kept ?? ['not-stated']], what);
  }
});
test('under an open sheet nothing changes, or another phone chooses the very answer that is kept, or the sheet is closed without keeping one: nothing stops the press', async () => {
  for (const [theirs, kept] of [[['queer'], ['bisexual']], [['bisexual'], ['bisexual']], [['straight'], undefined]] as const) {
    const world = await under('orientation', theirs), { member, account, sheet } = world; if (kept) at.keepAnswer(member, sheet, kept);
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields.orientation!.value_ids], ['whom_to_meet', null, kept ?? theirs], String(theirs));
  }
});
test('while a press runs the sheet keeps nothing, as no field changes then', async () => {
  const { member, sheet } = await under('orientation', ['straight']), { of } = member.getSeen().way; member.note(of, { pressing: true }); at.keepAnswer(member, sheet, ['bisexual']); assert.equal(member.getSeen().way.typed.orientation, undefined);
});

// -- The same genders in another order ------------------------------------------------------------

/** Another phone acts once, right before the store reads the genders for the press, or right before the save of the genders arrives. */
const right = ({ meddle }: On, when: 'the look' | 'the save', act: () => void) => { let acted = false; meddle.on = (method, path) => { if (acted || path !== 'profile/preferences' || (method === 'GET') !== (when === 'the look')) return; acted = true; act(); }; };
for (const when of ['the look', 'the save'] as const) {
  test(`"Woman" and "man" are chosen here, and right before ${when} of the store another phone saves the same two in another order: nothing stops the press`, async () => {
    const world = await at_('whom_to_meet', 'birth'), { member, account } = world; at.chooseGender(member, 'woman'); at.chooseGender(member, 'man'); at.edit(member, { from: '30' }); right(world, when, () => sets(account, 'gender', 'man', 'woman'));
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.preferences.minimum_age, [...account.sets.gender].sort()], ['birth', null, 30, ['man', 'woman']]);
  });
  test(`"Woman" and "man" are only held, something else is chosen or nothing, and right before ${when} of the store another phone saves the same two in another order: nothing has changed, and nothing stops the press`, async () => {
    for (const chosen of [['non-binary'], undefined]) {
      const world = await at_('whom_to_meet', 'birth'), { member, account } = world; sets(account, 'gender', 'woman', 'man'); await returns(world, 'whom_to_meet'); at.edit(member, { from: '30', ...(chosen && { genders: chosen }) }); right(world, when, () => sets(account, 'gender', 'man', 'woman'));
      await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.preferences.minimum_age, [...account.sets.gender].sort()], ['birth', null, 30, chosen ?? ['man', 'woman']], String(chosen));
    }
  });
}
test('another gender beside the same two is news all the same, in whatever order it stands', async () => {
  for (const when of ['the look', 'the save'] as const) {
    const world = await at_('whom_to_meet', 'birth'), { member, account } = world; at.chooseGender(member, 'woman'); at.chooseGender(member, 'man'); right(world, when, () => sets(account, 'gender', 'non-binary', 'man', 'woman'));
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['whom_to_meet', `${changed('Label of non-binary, Label of man, Label of woman')}${when === 'the save' ? ` ${OWN.saved_already(OWN.parts.filters)}` : ''}`, ['non-binary', 'man', 'woman']], when);
  }
});
test('nit 7, which is not taken (DM-141, CB5): "Woman" was chosen, gender\'s switch goes off, and the person signs in anew; the page says by itself that it now saves everyone, and the first press leads on and says nothing', async () => {
  const world = await at_('whom_to_meet', 'whom_to_meet'), { member, account, glow, client } = world; at.edit(member, { genders: ['woman'] }); world.between('profile/preferences', () => undefined); await at.pressWhomToMeet(member); world.answers(); assert.deepEqual(account.sets.gender, ['woman']);
  account.preferences.saved = false; Object.assign(glow.catalog, { policy_version: 'catalog-2' }).gender.narrowable = false; await client.account.signOut(); await client.account.signIn('someone@example.invalid', 'a long password'); await member.refresh(); await member.read(...at.SHOWS.whom_to_meet!);
  assert.deepEqual([page(member), at.gendersOff(member.getSeen()), at.chosenGenders(member.getSeen())], ['whom_to_meet', true, [ALL]]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['birth', null, [ALL]]);
});

// -- Step 5, whose page stays under an error by now ------------------------------------------------

/** Another phone gives the birth details, the first ones, which take no correction. */
const theirs = (account: Account, local_time = '11:11:00') => { account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: (account.birth?.version ?? 0) + 1, input: { birth_date: account.age.birth_date!, local_time, time_precision: 'known', place_label: 'Elsewhere', timezone_name: null, timezone_provenance: null }, resolution: 'pending' }; };
const NEWER = 'March 2, 1994, at 11:11 AM, in Elsewhere', front = async ({ member, client: { account } }: On) => { account.away(); await account.front(); await member.read(...at.SHOWS[page(member)] ?? []); };
/** Somebody at step 5 whose press has said that something is missing: the page stays from here on, also where the step is done elsewhere. */
const five = async () => { const world = await on('birth'), { member } = world; at.edit(member, { time: '4:13:27 am', precision: 'known' }); await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['birth', OWN.place_missing]); return world; };
const saves = async ({ member, account }: On, start: number, world: On) => {
  assert.deepEqual([names(world).length, account.birth!.input.local_time, account.corrections], [start, '11:11:00', 1]);
  // Beside that the person decides anew: the sheet says what a save takes, and then it is theirs.
  await at.pressBirth(member); assert.deepEqual([member.getSeen().way.check?.local_time, at.whatItTakes(member.getSeen().held)], ['04:13:27', OWN.uses_one]);
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), account.birth!.input.local_time, account.corrections], ['area', null, '04:13:27', 0]);
};
test('step 5 stays with an error, and another phone gives the first birth details meanwhile: they are named before the sheet opens, nothing goes over them, and the one correction is not used without a word', async () => {
  const world = await five(), { member, account } = world, start = names(world).length; theirs(account); await front(world); assert.deepEqual([page(member), text(member), member.getSeen().where!.open!.page], ['birth', OWN.place_missing, 'area']);
  at.edit(member, { place: 'Synthetic Place' }); await at.pressBirth(member); assert.deepEqual([page(member), text(member), member.getSeen().way.check], ['birth', changed(NEWER), null]); await saves(world, start, world);
});
test('the details are typed and not saved, another phone gives the first ones, and the page leads on by itself: whoever goes back finds their own typed there, and the press names the newer ones before the sheet opens', async () => {
  const world = await on('birth'), { member, account } = world, start = names(world).length; at.edit(member, { time: '4:13:27 am', precision: 'known', place: 'Synthetic Place' }); theirs(account); await front(world); assert.equal(page(member), 'area');
  at.back(member); await member.read(...at.SHOWS.birth!); await at.pressBirth(member); assert.deepEqual([page(member), text(member), member.getSeen().way.check], ['birth', changed(NEWER), null]); await saves(world, start, world);
});
test('the app reads them under the open sheet of step 5, as the sheet stands or in the turn of its save: nothing goes over them, and the page names them', async () => {
  for (const late of [false, true]) {
    const world = await five(), { member, account, meddle } = world, start = names(world).length; at.edit(member, { place: 'Synthetic Place' }); await at.pressBirth(member); assert.notEqual(member.getSeen().way.check, null);
    if (late) { let reads = 0; meddle.on = (method, path) => { if (method === 'GET' && path === 'birth-input' && (reads += 1) === 1) theirs(account); }; void member.refresh(); } else { theirs(account); await front(world); assert.deepEqual([page(member), member.getSeen().way.check?.local_time], ['birth', '04:13:27']); }
    await at.saveBirth(member); world.answers(); assert.deepEqual([page(member), text(member), member.getSeen().way.check], ['birth', changed(NEWER), null], `late: ${late}`); await saves(world, start, world);
  }
});
test('at step 5 another phone gives the very details that stand here, or none: nothing stops the press', async () => {
  for (const same of [true, false]) {
    const world = await five(), { member, account } = world; at.edit(member, { place: 'Elsewhere' }); if (same) theirs(account, '04:13:27'); await front(world); await at.pressBirth(member); if (!same) await at.saveBirth(member);
    assert.deepEqual([page(member), text(member), account.birth!.input.local_time, account.corrections], ['area', null, '04:13:27', 1], String(same));
  }
});
