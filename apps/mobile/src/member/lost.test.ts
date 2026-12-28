import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, NOT_STATED, ROMANCE, type Field } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { AREA, backTo, holdsNow, names, on, page, PRESS, text, type Member, type Step } from './walking.ts';

/** A lost command: it took effect, and its answer never came. What another phone can have done since, and when the command is over (D5; DM-141, CB2). */
type On = Awaited<ReturnType<typeof on>>;
const field = (account: Account, name: Field, ...value_ids: string[]) => { const held = account.fields[name] as OwnFieldValue | undefined; account.fields[name] = { own_words: null, shown: false, choose_again: false, ...held, version: (held?.version ?? 0) + 1, value_ids }; };
const sets = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };
const named = (account: Account, name: string) => { account.profile!.display_name = name; account.profile!.version += 1; };
const lives = (account: Account, area: string) => { account.area = area; account.profile!.version += 1; };
const aged = (account: Account, from: number) => { account.preferences.minimum_age = from; account.preferences.version += 1; };
/** The app comes back to the front and asks Glow anew. The person is on this page, or goes back to it, and it reads what it shows. */
const returns = async ({ member, client: { account } }: On, view: Step) => { account.away(); await account.front(); backTo(member, view); await member.read(...at.SHOWS[view]!); };
const at_ = async (view: Step, from: Step = 'area') => { const world = await on(from, { skip: false }); backTo(world.member, view); await world.member.read(...at.SHOWS[view]!); return world; };
const changed = (...held: string[]) => `${OWN.changed} ${holdsNow(...held)}`;

type Row = Readonly<{ view: Step; path: string; begin: () => Promise<On>; type: (member: Member) => void; holds: (account: Account) => unknown; own: unknown; /** Another phone puts back what stood there before the save, and how the page names it. */ back: (account: Account) => void; was: unknown; wasSaid: string; /** It chooses anew, and how the page names that. */ anew: (account: Account) => void; newer: unknown; newerSaid: string; /** What the press after a naming says is saved already. */ saved?: string }>;
const ROWS: Record<string, Row> = {
  'step 3, the name': { view: 'about_you', path: 'profile', begin: () => at_('about_you'), type: member => at.edit(member, { name: 'Typed' }), holds: ({ profile }) => profile!.display_name, own: 'Typed', back: account => named(account, 'Made Up'), was: 'Made Up', wasSaid: 'Made Up', anew: account => named(account, 'Elsewhere'), newer: 'Elsewhere', newerSaid: 'Elsewhere' },
  'step 3, the gender': { view: 'about_you', path: 'profile/fields', begin: () => at_('about_you'), type: member => at.edit(member, { gender: ['man'] }), holds: ({ fields }) => fields.gender!.value_ids, own: ['man'], back: account => field(account, 'gender', 'woman'), was: ['woman'], wasSaid: 'Label of woman', anew: account => field(account, 'gender', 'non-binary'), newer: ['non-binary'], newerSaid: 'Label of non-binary' },
  'the private page, sexual orientation': { view: 'private_questions', path: 'profile/fields', begin: () => at_('private_questions'), type: member => at.edit(member, { orientation: ['bisexual'] }), holds: ({ fields }) => fields.orientation!.value_ids, own: ['bisexual'], back: account => field(account, 'orientation', 'queer'), was: ['queer'], wasSaid: `${WORDS.orientation}: Label of queer`, anew: account => field(account, 'orientation', 'straight'), newer: ['straight'], newerSaid: `${WORDS.orientation}: Label of straight` },
  'the private page, relationship status, left open here': { view: 'private_questions', path: 'profile/fields', begin: () => at_('private_questions'), type: member => at.edit(member, { relationship_status: null }), holds: ({ fields }) => fields.relationship_status!.value_ids, own: [NOT_STATED], back: account => field(account, 'relationship_status', 'single'), was: ['single'], wasSaid: `${WORDS.relationship_status}: Label of single`, anew: account => field(account, 'relationship_status', 'separated-or-divorcing'), newer: ['separated-or-divorcing'], newerSaid: `${WORDS.relationship_status}: Label of separated-or-divorcing` },
  'step 4, the ages': { view: 'whom_to_meet', path: 'profile/filters', begin: () => at_('whom_to_meet', 'birth'), type: member => at.edit(member, { from: '25' }), holds: ({ preferences }) => preferences.minimum_age, own: 25, back: account => aged(account, 18), was: 18, wasSaid: OWN.held_ages(18, null), anew: account => aged(account, 30), newer: 30, newerSaid: OWN.held_ages(30, null) },
  'step 4, the genders': { view: 'whom_to_meet', path: 'profile/preferences', begin: () => at_('whom_to_meet', 'birth'), type: member => at.edit(member, { genders: ['man'] }), holds: account => account.sets.gender, own: ['man'], back: account => sets(account, 'gender', ALL), was: [ALL], wasSaid: WORDS.everyone, anew: account => sets(account, 'gender', 'non-binary'), newer: ['non-binary'], newerSaid: 'Label of non-binary', saved: ` ${OWN.saved_already(OWN.parts.filters)}` },
  'step 4, a set that is put back at everyone': { view: 'whom_to_meet', path: 'profile/preferences', begin: async () => { const world = await on('birth'); sets(world.account, 'orientation', 'queer'); backTo(world.member, 'whom_to_meet'); await world.member.read(...at.SHOWS.whom_to_meet!); return world; }, type: member => at.putBack(member, 'orientation'), holds: account => account.sets.orientation, own: [ALL], back: account => sets(account, 'orientation', 'queer'), was: ['queer'], wasSaid: OWN.held_set('orientation', 'Label of queer'), anew: account => sets(account, 'orientation', 'bisexual'), newer: ['bisexual'], newerSaid: OWN.held_set('orientation', 'Label of bisexual'), saved: ` ${OWN.saved_already(OWN.parts.filters)}` },
  'step 6, the area': { view: 'area', path: 'profile/area', begin: () => at_('area', 'photo'), type: member => at.edit(member, { area: '10180' }), holds: ({ area }) => area, own: '10180', back: account => lives(account, AREA), was: AREA, wasSaid: `Area ${AREA}`, anew: account => lives(account, '10100'), newer: '10100', newerSaid: 'Area 10100' },
};
/** The save took effect, and neither its answer nor anything after it came. */
const lost = async ({ view, path, begin, type, holds, own }: Row) => { const world = await begin(), { member, account } = world; type(member); world.lose(path); await PRESS[view](member); assert.deepEqual([page(member), text(member)?.startsWith(OWN.unknown), holds(account)], [view, true, own]); world.answers(); return world; };

for (const [name, row] of Object.entries(ROWS)) {
  const { view, holds, own, back, was, wasSaid, anew, newer, newerSaid, saved = '', type } = row;
  // Row a of DM-141's CB2.
  test(`${name}: a save was lost, and another phone puts back what stood there before; the same is pressed again: the page names what Glow holds, nothing goes over it, and the next press saves`, async () => {
    for (const read of [false, true]) {
      const world = await lost(row), { member, account } = world; back(account); if (read) await returns(world, view);
      await PRESS[view](member); assert.deepEqual([page(member), text(member), holds(account)], [view, `${changed(wasSaid)}${saved}`, was], `read before the press: ${read}`);
      await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own], `read before the press: ${read}`); assert.notEqual(page(member), view);
    }
  });
  // Row b.
  test(`${name}: a save was lost, another phone chooses anew, and the page names that by its own first reading: it is named once, and the next press saves`, async () => {
    for (const read of [false, true]) {
      const world = await lost(row), { member, account } = world; anew(account); if (read) await returns(world, view); const start = names(world).length;
      await PRESS[view](member); assert.deepEqual([page(member), text(member), holds(account)], [view, `${changed(newerSaid)}${names(world).length > start ? saved : ''}`, newer], `read before the press: ${read}`);
      await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own], `read before the press: ${read}`); assert.notEqual(page(member), view);
    }
  });
  // Row c.
  test(`${name}: a save was lost, and the page has led on with it held as asked; later another phone chooses anew, the page shows that, and the first choice is made once more: it is saved, since nothing changed while the page was open`, async () => {
    for (const way of ['the next press reads', 'the press itself reads', '"Saved.", and a reading that comes by itself'] as const) {
      const world = await row.begin(), { member, account, client, meddle } = world; type(member); let gone = false;
      if (way === 'the press itself reads') world.lose(row.path, false);
      else meddle.on = (method, path) => { if (method !== 'GET') { if (gone || path !== row.path) return undefined; gone = true; return 'lost'; } return gone && (way === 'the next press reads' || path === 'profile/completion') ? 'never' : undefined; };
      await PRESS[view](member); if (way !== 'the press itself reads') { if (way !== 'the next press reads' && page(member) === view && text(member) !== OWN.saved_on) await PRESS[view](member); world.answers(); if (text(member) === OWN.saved_on) { client.account.away(); await client.account.front(); } }
      if (page(member) === view) { world.answers(); await PRESS[view](member); } world.answers();
      assert.notEqual(page(member), view, `${way}: ${text(member)}`); assert.deepEqual([text(member), holds(account)], [null, own], way);
      anew(account); await returns(world, view); assert.deepEqual([page(member), text(member)], [view, null], way); type(member);
      await PRESS[view](member); assert.deepEqual([text(member), holds(account)], [null, own], way); assert.notEqual(page(member), view, way);
    }
  });
}
test('the only private answer is taken back here and that save was lost, and the page has led on with both questions open: later another phone answers it, the page shows that, and it is left open once more without a stop', async () => {
  const world = await on('private_questions'), { member, account } = world; at.tickPrivate(member); at.edit(member, { relationship_status: ['single'] }); await at.pressPrivate(member); backTo(member, 'private_questions'); await member.read(...at.SHOWS.private_questions!);
  at.edit(member, { relationship_status: null }); world.lose('profile/fields'); await at.pressPrivate(member); assert.equal(text(member), OWN.unknown); world.answers(); await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields.relationship_status!.value_ids], ['whom_to_meet', null, [NOT_STATED]]);
  field(account, 'relationship_status', 'separated-or-divorcing'); await returns(world, 'private_questions'); at.edit(member, { relationship_status: null }); await at.pressPrivate(member); assert.deepEqual([text(member), account.fields.relationship_status!.value_ids], [null, [NOT_STATED]]); assert.notEqual(page(member), 'private_questions');
});
test('what they are looking for was lost at step 3, and step 2 leads on with it held as asked: later the first answer is chosen once more, and step 3 saves it without a stop', async () => {
  const world = await at_('looking_for'), { member, account } = world; at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); world.lose('profile/fields'); await at.pressAboutYou(member);
  assert.deepEqual([page(member), text(member), account.fields.looking_for!.value_ids], ['about_you', OWN.unknown, ['friendship']]); world.answers();
  await returns(world, 'looking_for'); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); assert.deepEqual([page(member), text(member), member.getSeen().way.looking_for], ['about_you', null, null]);
  field(account, 'looking_for', ROMANCE); await returns(world, 'looking_for'); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); await at.pressAboutYou(member);
  assert.deepEqual([text(member), account.fields.looking_for!.value_ids], [null, ['friendship']]); assert.notEqual(page(member), 'about_you');
});
test('what they are looking for was lost at step 3, another phone chooses anew, and step 2 names that: the answer is then chosen once more, and step 3 saves it without a stop', async () => {
  const world = await at_('looking_for'), { member, account } = world; at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); world.lose('profile/fields'); await at.pressAboutYou(member); world.answers();
  field(account, 'looking_for', 'casual'); await returns(world, 'looking_for'); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member); assert.deepEqual([page(member), text(member)], ['looking_for', changed('Label of casual')]);
  await at.pressLookingFor(member); await at.pressAboutYou(member); assert.deepEqual([text(member), account.fields.looking_for!.value_ids], [null, ['friendship']]); assert.notEqual(page(member), 'about_you');
});

test('another birth date was lost, where the setting gives more than one correction: once step 5 has named the date that Glow holds, or has come with the new one held, the lost command is over, and the same date typed once more later is saved without a stop', async () => {
  for (const settled of ['held', 'named'] as const) {
    const world = await on('area'), { member, account } = world, born = (birth_date: string) => { account.age = { version: account.age.version + 1, birth_date }; account.birth!.resolution = 'missing'; }, change = async (date: string) => { await member.read('age', 'limits'); at.open(member, 'change_date'); at.edit(member, { new_date: date }); await at.pressNewDate(member); };
    account.corrections = 3; backTo(member, 'birth'); await member.read('limits', 'age'); world.lose('eligibility/adult', settled === 'named'); await change('March 3, 1994'); world.answers();
    if (settled === 'held') { assert.deepEqual([page(member), text(member), account.age.birth_date], ['birth', null, '1994-03-03']); born('1994-03-04'); }
    else { born('1994-03-04'); at.edit(member, { new_date: 'March 2, 1994' }); await at.pressNewDate(member); assert.deepEqual([page(member), text(member)], ['birth', OWN.date_changed('March 4, 1994')]); }
    await change('March 3, 1994'); assert.deepEqual([page(member), text(member), account.age.birth_date], ['birth', null, '1994-03-03'], settled);
  }
});

// -- What stays the same command -------------------------------------------------------------------

/** The keys of the commands of one kind, as they went. */
const keys = (world: On, operation: string) => world.intents().filter(intent => intent.operation === operation).map(({ meta }) => meta.idempotency_key);
test('a private consent is lost, and the page names an answer that another phone chose anew: the consent stays the command that it was, and another phone\'s withdrawal of it is named, and not undone', async () => {
  const world = await at_('private_questions'), { member, account, glow } = world; glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' }; await member.read(...at.SHOWS.private_questions!);
  at.tickPrivate(member); at.edit(member, { orientation: ['bisexual'] }); world.lose('consent/sensitive'); await at.pressPrivate(member); assert.deepEqual([text(member), account.sensitive!.policy_version], [OWN.unknown, 'consent.sensitive_profile.v2']); world.answers();
  // The page has not read the consent as held: it was withdrawn before that, and an answer was chosen anew.
  const withdrawn = () => { account.sensitive = { ...account.sensitive!, version: account.sensitive!.version + 1, state: 'withdrawn' }; field(account, 'orientation', 'straight'); }; withdrawn();
  await at.pressPrivate(member); assert.equal(page(member), 'private_questions'); assert.ok(text(member)!.startsWith(OWN.changed), text(member)!); assert.equal(account.sensitive!.state, 'withdrawn');
  const before = keys(world, 'sensitive_consent').length; await at.pressPrivate(member); const [first, ...later] = keys(world, 'sensitive_consent').slice(before - 1);
  assert.deepEqual([later, account.sensitive!.state, page(member)], [[first], 'withdrawn', 'private_questions']);
});
test('a private consent is lost, and the page has led on with it held: once it was taken back elsewhere, a new tick gives it, and that is a new command, with no stop', async () => {
  const world = await on('private_questions'), { member, account } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); world.lose('consent/sensitive'); await at.pressPrivate(member); world.answers(); await at.pressPrivate(member); assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]);
  account.sensitive = { ...account.sensitive!, version: account.sensitive!.version + 1, state: 'withdrawn' }; field(account, 'orientation', NOT_STATED); await returns(world, 'private_questions');
  at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); await at.pressPrivate(member); assert.deepEqual([text(member), account.sensitive!.state, account.fields.orientation!.value_ids], [null, 'accepted', ['queer']]); assert.notEqual(page(member), 'private_questions'); assert.equal(new Set(keys(world, 'sensitive_consent')).size, 2);
});
test('a save that Glow could not take yet is not a lost one: nothing of it was done, and it stays the same command, also beside what the page names', async () => {
  const world = await at_('area', 'photo'), { member, account, server } = world, before = keys(world, 'area').length; at.edit(member, { area: '10180' }); server.upset('/api/v1/profile/area', ANSWERS.error(409, 'policy_unresolved')); await PRESS.area(member);
  assert.deepEqual([page(member), text(member)?.endsWith(holdsNow(`Area ${AREA}`))], ['area', true]); await PRESS.area(member); assert.deepEqual([page(member), account.area], ['photo', '10180']);
  const [first, second, ...more] = keys(world, 'area').slice(before); assert.deepEqual([first === second, more], [true, []]);
});
test('whoever skips the private questions has nothing named or held as asked: the lost answer stays the same command, and what another phone put back is named', async () => {
  const row = ROWS['the private page, sexual orientation']!, world = await lost(row), { member, account } = world; await at.skipPrivate(member); assert.equal(page(member), 'whom_to_meet'); row.back(account);
  await returns(world, 'private_questions'); at.edit(member, { orientation: ['bisexual'] }); await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields.orientation!.value_ids], ['private_questions', changed(row.wasSaid), ['queer']]);
});
