import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Upset } from '../account/testing.ts';
import type { MediaLifecycle, OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, FIELDS, isPrivate, NOT_STATED, ROMANCE, type Field } from './held.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import { AREA, atHome, backTo, button, field, FILL, holdsNow, newText, on, opens, page, PHOTO, PRESS, retire, showMe, text, type Member, type On, type Step } from './walking.ts';
import type { View } from './way.ts';

/**
 * How long a line stands (AC2-C C7; the brief's D5; F1, F2, M2 and N2): one that says what Glow holds, or what the page lacks, is over once the app has read something else of the page than
 * as it was said, and another line stands in its place; one that says only what its press came to, or what is wrong with something typed there, stands until the person acts.
 */
const SHORT = 'Something here was changed while this page was open.';
type World = On;
type Button = Parameters<typeof button>[1];
/** Back at the front the app reads where they are and what the server's own page there shows. A page that they have gone back to, or that hangs from their own, is read as it opens: so that is read too. */
const front = async ({ client: { account }, member }: World) => { account.away(); await account.front(); await member.read(...at.SHOWS[page(member)] ?? []); };
/** The app reads what the page shows once more: by coming back to the front, or by the reading that the page began as it opened, and that ends right after the press. */
const READS = { 'at the front': front, 'as the page\'s own reading ends': async (world: World) => { await world.member.read(...at.SHOWS[page(world.member)] ?? at.SHOWS.profile!); } } as const;
const said = (member: Member) => member.getSeen().way.said;
const at_ = (member: Member) => at.SHOWS[page(member)] ?? [];

// -- The other phone ----------------------------------------------------------------------------------

const theirName = ({ account }: World, name: string) => { account.profile!.display_name = name; account.profile!.version += 1; };
const theirWords = ({ account }: World, summary: string) => { account.profile!.summary = summary; account.profile!.version += 1; };
const theirAges = ({ account }: World, from: number, to: number | null) => { Object.assign(account.preferences, { minimum_age: from, maximum_age: to, version: account.preferences.version + 1 }); };
const theirDistance = ({ account }: World, distance_choice: string) => { Object.assign(account.preferences, { distance_choice, version: account.preferences.version + 1 }); };
const theirArea = ({ account, glow }: World, area: string) => { account.area = area; account.profile!.version += 1; account.recompute(glow.catalog); };
const theirDate = ({ account, glow }: World, birth_date: string) => { account.age = { version: account.age.version + 1, birth_date }; if (account.birth) account.birth.resolution = 'missing'; account.recompute(glow.catalog); };
const theirDetails = ({ account, glow }: World, place_label: string, resolution: OwnBirthInput['resolution'] = 'pending') => { account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: (account.birth?.version ?? 0) + 1, resolution, input: { birth_date: account.age.birth_date!, local_time: '01:02:03', time_precision: 'known', place_label, timezone_name: null, timezone_provenance: null } }; account.recompute(glow.catalog); };
const decides = ({ account, glow }: World, thing: 'consent' | 'sensitive', state: 'accepted' | 'withdrawn') => { account[thing] = { version: (account[thing]?.version ?? 0) + 1, state, policy_version: glow.catalog.consents[thing === 'consent' ? 'onboarding' : 'sensitive_profile'].policy_version }; account.recompute(glow.catalog); };
const photo = (n: number, state: MediaLifecycle['state']): MediaLifecycle => ({ kind: 'media', asset_id: `00000000-0000-4000-8000-0000000004${10 + n}`, version: 2, state, approved_delivery_ref: state === 'approved' ? `delivery-${n}` : null });
const theirPhotos = ({ account, glow }: World, ...states: MediaLifecycle['state'][]) => { account.photos = states.map((state, n) => photo(n, state)); account.moves += 20; account.recompute(glow.catalog); };
/** Another phone does steps 2 and 3. */
const signsUp = ({ account, glow }: World, name = 'Elsewhere') => { const value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: false, choose_again: false }); account.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000800', version: 1, display_name: name, summary: '', visibility: 'incomplete' }; account.fields = { gender: value('man'), looking_for: value(ROMANCE) }; account.recompute(glow.catalog); };

// -- Each line, on each page that it stands on ----------------------------------------------------------

type Row = Readonly<{
  line: string; view: View;
  /** The page stands, with what is typed there. */ begins: () => Promise<World>;
  press: (member: Member) => Promise<void>;
  /** What the press leaves there. */ says: string;
  /** What the other phone does once it stands. */ then: (world: World) => void;
  /** What stands in its place: the short line, or the line's own beginning, or nothing. */ left?: string | null;
  /** The next press: what it says, on which page. */ next?: readonly [View, string | null];
  /** The page's own button, where the line was left by its sheet. */ button?: (member: Member) => Promise<void>;
}>;
const step = async (view: Step) => { const world = await on(view); await world.member.read(...at_(world.member)); return world; };
/** Somebody who has gone back to a page of sign-up. */
const again = async (view: Step, answered = false) => { const world = await on('photo', { skip: !answered }); backTo(world.member, view); await world.member.read(...at_(world.member)); return world; };
const home = async (view: View, before?: (world: World) => void | Promise<void>, answered = true) => { const world = await atHome({ answered }); world.glow.catalog.location.distance_choices.push({ id: 'fifty', label: '50 miles' }, { id: 'ten', label: '10 miles' }); await before?.(world); await world.member.refresh(); await opens(world, view); assert.equal(page(world.member), view); return world; };
const changed = (...held: string[]) => `${OWN.changed} ${holdsNow(...held)}`;
/** What somebody has typed on a page, over what another phone then changes: the press names that. */
const typed = async (world: World, typing: Parameters<typeof at.edit>[1], theirs: (world: World) => void, read = false) => { at.edit(world.member, typing); theirs(world); if (read) await front(world); return world; };
const label = (id: string) => `Label of ${id}`;

const ROWS: Row[] = [];
// F1. The switch of an answer turns, and turns back.
for (const shown of [true, false]) for (const [view, name] of [['about_you', 'gender'], ['private_questions', 'orientation'], ['private_questions', 'relationship_status']] as const) {
  const held = view === 'about_you' ? ['Made Up', label('woman')] : [`Sexual orientation: Not answered`, 'Relationship status: Not answered'];
  ROWS.push({ line: `${name} ${shown ? 'now shows' : 'no longer shows'}`, view, press: PRESS[view], says: `${changed(...held)} ${OWN.switched(WORDS[name], shown)}`, then: ({ account }) => field(account, name, { shown: !shown }), next: [view, changed(...held)],
    begins: async () => { const world = await on('private_questions'), { member, account } = world; field(account, name, { shown: !shown }); await member.refresh(); if (view === 'about_you') backTo(member, view); await member.read(...at.SHOWS[view]!); if (view === 'about_you') at.edit(member, { name: 'Renamed', gender: ['man'] }); else { at.tickPrivate(member); at.edit(member, { orientation: ['queer'], relationship_status: ['single'] }); } field(account, name, { shown }); return world; } });
}
// F2.
for (const from of ['private_consent', 'field_orientation'] as const) ROWS.push({ line: 'the private consent is taken back', view: 'profile', begins: () => home(from, ({ member }) => opens({ member }, 'profile')), press: async member => { at.openSheet(member, 'withdraw_private'); await own.pressWithdrawPrivate(member); }, says: WORDS.private_gone, then: world => decides(world, 'sensitive', 'accepted'), left: null });
// M2. "Glow holds this now: …"
const M2: readonly (readonly [View, () => Promise<World>, (member: Member) => Promise<void>, (world: World) => void, string, string])[] = [
  ['looking_for', async () => typed(await again('looking_for'), { looking_for: 'friendship' }, ({ account }) => field(account, 'looking_for', { value_ids: [ROMANCE, 'casual'] }), true), at.pressLookingFor, ({ account }) => field(account, 'looking_for', { value_ids: [ROMANCE, 'long-term'] }), `${label(ROMANCE)}, ${label('casual')}`, `${label(ROMANCE)}, ${label('long-term')}`],
  ['about_you', async () => typed(await again('about_you'), { name: 'Typed' }, world => theirName(world, 'Elsewhere')), at.pressAboutYou, world => theirName(world, 'Once More'), 'Elsewhere', 'Once More'],
  ['private_questions', async () => typed(await again('private_questions', true), { orientation: ['straight'] }, ({ account }) => field(account, 'orientation', { value_ids: ['bisexual'] })), at.pressPrivate, ({ account }) => field(account, 'orientation', { value_ids: ['queer'] }), `Sexual orientation: ${label('bisexual')}`, `Sexual orientation: ${label('queer')}`],
  ['whom_to_meet', async () => typed(await again('whom_to_meet'), { genders: ['man'] }, ({ account }) => showMe(account, 'gender', 'woman')), at.pressWhomToMeet, ({ account }) => showMe(account, 'gender', 'non-binary'), label('woman'), label('non-binary')],
  ['whom_to_meet', async () => typed(await again('whom_to_meet'), { from: '30' }, world => theirAges(world, 40, null)), at.pressWhomToMeet, world => theirAges(world, 40, 80), 'ages from 40', 'ages from 40 to 80'],
  ['birth', async () => { const world = await again('birth'); world.account.corrections = 3; await world.member.refresh(); return typed(world, { place: 'Portland' }, each => theirDetails(each, 'Elsewhere'), true); }, async member => { await at.pressBirth(member); if (member.getSeen().way.check) await at.saveBirth(member); }, world => theirDetails(world, 'Once More'), 'March 2, 1994, at 1:02:03 AM, in Elsewhere', 'March 2, 1994, at 1:02:03 AM, in Once More'],
  ['area', async () => typed(await again('area'), { area: '10180' }, world => theirArea(world, '10100')), PRESS.area, world => theirArea(world, '10740'), 'Area 10100', 'Area 10740'],
  ['name', async () => typed(await home('name'), { name: 'Typed' }, world => theirName(world, 'Elsewhere')), own.pressName, world => theirName(world, 'Once More'), 'Elsewhere', 'Once More'],
  ['words', async () => typed(await home('words'), { summary: 'Typed.' }, world => theirWords(world, 'Elsewhere')), own.pressWords, world => theirWords(world, 'Once more'), 'Elsewhere', 'Once more'],
  ['field_gender', async () => typed(await home('field_gender'), { gender: ['man'] }, ({ account }) => field(account, 'gender', { value_ids: ['non-binary'] })), own.pressField, ({ account }) => field(account, 'gender', { value_ids: ['woman'] }), label('non-binary'), label('woman')],
  ['field_gender', async () => typed(await home('field_gender'), { words: 'typed' }, ({ account }) => field(account, 'gender', { own_words: 'theirs' })), own.pressField, ({ account }) => field(account, 'gender', { own_words: 'once more' }), `${label('woman')}, your own words, theirs`, `${label('woman')}, your own words, once more`],
  ['field_orientation', async () => typed(await home('field_orientation'), { orientation: ['straight'] }, ({ account }) => field(account, 'orientation', { shown: true })), own.pressField, ({ account }) => field(account, 'orientation', { shown: false }), `${label('queer')}, shown on your profile`, label('queer')],
  ['field_relationship_status', async () => typed(await home('field_relationship_status'), { relationship_status: ['separated-or-divorcing'] }, ({ account }) => field(account, 'relationship_status', { value_ids: [NOT_STATED] })), own.pressField, ({ account }) => field(account, 'relationship_status', { value_ids: ['single'] }), 'Not answered', label('single')],
  ['field_looking_for', async () => typed(await home('field_looking_for'), { kinds: ['friendship'] }, ({ account }) => field(account, 'looking_for', { value_ids: [ROMANCE, 'casual'] })), own.pressKinds, ({ account }) => field(account, 'looking_for', { value_ids: [ROMANCE, 'long-term'] }), `${label(ROMANCE)}, ${label('casual')}`, `${label(ROMANCE)}, ${label('long-term')}`],
  ...FIELDS.map(name => { const [mine, one, two] = { gender: ['non-binary', 'woman', 'man'], orientation: ['queer', 'straight', 'bisexual'], looking_for: ['friendship', 'casual', 'long-term'], relationship_status: ['single', 'separated-or-divorcing', ALL] }[name] as [string, string, string];
    return [`see_${name}`, async () => typed(await home(`see_${name}`), { accepts: [mine] }, ({ account }: World) => showMe(account, name, one)), own.pressSet, ({ account }: World) => showMe(account, name, two), label(one), two === ALL ? 'Everyone' : label(two)] as const; }),
  ['see_ages', async () => typed(await home('see_ages'), { from: '30' }, world => theirAges(world, 40, null)), own.pressAges, world => theirAges(world, 41, null), 'ages from 40', 'ages from 41'],
  ['see_distance', async () => typed(await home('see_distance'), { distance: 'fifty' }, world => theirDistance(world, 'ten')), own.pressDistance, world => theirDistance(world, 'anywhere'), '10 miles', 'Anywhere'],
];
for (const [view, begins, press, then, one, two] of M2) ROWS.push({ line: `"Glow holds this now: ${one}."`, view, begins, press, then, says: changed(one), next: [view, changed(two)] });
// N2. What the page says that takes the private one's place, in sign-up and from the page that comes once. It goes by what they are looking for, and by nothing else.
const NETWORKING = { id: 'networking', finer_ids: [] as string[], number_one: 'comfort' as const };
for (const ready of [false, true]) for (const [first, answer] of [[WORDS.last_not_saved, ANSWERS.error(409, 'state_conflict')], [WORDS.last_unknown, 'never']] as const) for (const saved of [false, true]) ROWS.push({
  line: `"${first} You are looking for this now: …"${saved ? ', with "Saved already: …"' : ''}`, view: ready ? answer === 'never' ? 'own' : 'ready' : 'whom_to_meet', press: member => button(member, at.pressPrivate), says: `${first} ${WORDS.looking_now(label('friendship'))}${saved ? ` ${OWN.saved_already('your consent')}` : ''}`,
  begins: async () => {
    const world = await on(ready ? 'photo' : 'private_questions'), { member, account, glow, meddle } = world, { looking_for, looking_for_answers } = glow.catalog; looking_for.values.push({ id: 'networking', label: label('networking') }); looking_for_answers.push({ ...looking_for_answers[1]!, ...NETWORKING });
    if (ready) { await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); await opens(world, 'private_questions'); } if (!saved) decides(world, 'sensitive', 'accepted'); await front(world); if (saved) at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
    let sent = 0; meddle.on = method => { if (method === 'GET' || (sent += 1) < (saved ? 2 : 1)) return undefined; if (sent === (saved ? 2 : 1)) field(account, 'looking_for', { value_ids: ['friendship'] }); return answer; }; return world;
  }, then: world => { world.answers(); field(world.account, 'looking_for', { value_ids: ['networking'] }); }, left: `${first}${saved ? ` ${OWN.saved_already('your consent')}` : ''}` });
// A choice in the way: it has ended elsewhere, or the new text was agreed to there.
const blocks = (world: World, name: Field, why: 'not_narrowable' | 'retired_value' | 'consent') => { const { account, glow } = world, value = { gender: 'woman', orientation: 'bisexual', looking_for: 'casual', relationship_status: 'separated-or-divorcing' }[name]; showMe(account, name, value); if (why === 'not_narrowable') glow.catalog[name].narrowable = false; else if (why === 'retired_value') retire(world, name, value); else newText(world, 'sensitive_profile'); };
for (const view of ['whom_to_meet', ...FIELDS.map(name => `see_${name}` as const)] as const) for (const name of FIELDS) for (const why of ['not_narrowable', 'retired_value', 'consent'] as const) {
  const about = view === 'whom_to_meet' ? 'gender' : view.slice(4) as Field; if (name === about || (why === 'consent' && !isPrivate(name)) || (why === 'consent' && isPrivate(about))) continue;
  const mine = { gender: 'man', orientation: 'straight', looking_for: 'friendship', relationship_status: 'single' }[about];
  ROWS.push({ line: `${name} is in the way, ${why}`, view, press: view === 'whom_to_meet' ? at.pressWhomToMeet : own.pressSet, says: OWN.in_the_way(name, why, about), then: why === 'consent' ? world => decides(world, 'sensitive', 'accepted') : ({ account }) => showMe(account, name, ALL), next: [view === 'whom_to_meet' ? 'birth' : 'own', null],
    begins: async () => { const world = view === 'whom_to_meet' ? await again(view, true) : await home(view); blocks(world, name, why); await front(world); at.edit(world.member, view === 'whom_to_meet' ? { genders: [mine] } : { accepts: [mine] }); return world; } });
}
// A set by what people look for that is just their own answers stands in no save's way (SV2-S, D4): so it is over too once they look for just that.
for (const view of ['whom_to_meet', 'see_gender', 'see_orientation', 'see_relationship_status'] as const) { const row = ROWS.find(each => each.view === view && each.line === 'looking_for is in the way, not_narrowable')!; ROWS.push({ ...row, line: `${row.line}, and their own answer comes to be the same`, then: ({ account }) => field(account, 'looking_for', { value_ids: ['casual'] }) }); }
// An answer that Glow no longer offers.
for (const [view, value, other] of [['about_you', 'woman', 'man'], ['field_gender', 'woman', 'man'], ['field_orientation', 'queer', 'straight'], ['field_relationship_status', 'single', 'separated-or-divorcing'], ['field_looking_for', 'casual', 'long-term']] as const) {
  const name = view === 'about_you' ? 'gender' : view.slice(6) as Field, looks = view === 'field_looking_for', values = (one: string) => looks ? [ROMANCE, one] : [one];
  ROWS.push({ line: '"Glow no longer offers the answer you gave."', view, press: view === 'about_you' ? at.pressAboutYou : looks ? own.pressKinds : own.pressField, says: OWN.choose_again, then: ({ account }) => field(account, name, { value_ids: values(other) }), next: [view === 'about_you' ? 'private_questions' : 'own', null],
    begins: async () => { const before = (world: World) => { field(world.account, name, { value_ids: values(value) }); retire(world, name, value); }; if (view !== 'about_you') return home(view, before); const world = await again('about_you'); before(world); await front(world); return world; } });
}
// The consents: not given yet, a new text, and an emptied box.
const CONSENTS = [['consent', 'consent', 'onboarding', at.tick, at.pressConsent, 'looking_for'], ['your_consent', 'consent', 'onboarding', at.tick, at.pressGive, 'own'], ['private_questions', 'sensitive', 'sensitive_profile', at.tickPrivate, at.pressPrivate, 'whom_to_meet'], ['private_consent', 'sensitive', 'sensitive_profile', at.tickPrivate, own.pressGivePrivate, 'own']] as const;
for (const [view, thing, name, tick, press, next] of CONSENTS) {
  const begins = async () => { if (view === 'consent' || view === 'private_questions') { const world = await step(view); if (view === 'private_questions') at.edit(world.member, { orientation: ['queer'] }); return world; } return home(view, world => { decides(world, thing, 'withdrawn'); }); }, then = (world: World) => decides(world, thing, 'accepted'), after = [next, null] as const, common = { view, press, then, next: after };
  ROWS.push({ line: '"Your consent is not given yet."', ...common, begins, says: WORDS.consent_missing });
  ROWS.push({ line: '"Your consent was taken back after you ticked the box"', ...common, says: WORDS.consent_emptied, begins: async () => { const world = await begins(); tick(world.member); decides(world, thing, 'accepted'); decides(world, thing, 'withdrawn'); return world; } });
  ROWS.push({ line: '"The consent text has changed."', ...common, says: name === 'onboarding' ? `${WORDS.consent_changed} ${WORDS.consent_changed_text}` : OWN.new_private_text, begins: async () => { const world = await begins(); tick(world.member); let sent = false; world.meddle.on = method => { if (method !== 'GET' && !sent) { sent = true; newText(world, name); } return undefined; }; return world; } });
}
// The ages: one of the two is Glow's.
ROWS.push({ line: '"Those ages do not fit. … Glow holds this now: …"', view: 'see_ages', begins: async () => { const world = await home('see_ages', each => theirAges(each, 25, 45)); at.edit(world.member, { from: '50' }); return world; }, press: own.pressAges, says: `${OWN.ages_wrong} ${holdsNow('ages from 25 to 45')}`, then: world => theirAges(world, 18, 70), next: ['see_ages', changed('ages from 18 to 70')] });
ROWS.push({ line: '"Those ages do not fit."', view: 'whom_to_meet', begins: async () => { const world = await again('whom_to_meet'); theirAges(world, 25, 45); await front(world); at.edit(world.member, { from: '50' }); return world; }, press: at.pressWhomToMeet, says: OWN.ages_wrong, then: world => theirAges(world, 25, 70), next: ['birth', null] });
// What the page lacks.
const bare = async (view: Step) => { const world = await step(view); assert.equal(text(world.member), null); return world; };
ROWS.push({ line: '"Your birth date is missing."', view: 'date', begins: () => bare('date'), press: at.pressDate, says: OWN.date_missing, then: world => theirDate(world, '1994-03-04'), next: ['consent', null] });
ROWS.push({ line: '"Nothing is chosen yet."', view: 'looking_for', begins: () => bare('looking_for'), press: at.pressLookingFor, says: WORDS.nothing_chosen, then: world => signsUp(world), next: ['private_questions', null] });
ROWS.push({ line: '"Your name is missing."', view: 'about_you', begins: async () => { const world = await bare('about_you'); at.edit(world.member, { gender: ['man'] }); return world; }, press: at.pressAboutYou, says: OWN.name_missing, then: world => signsUp(world), next: ['private_questions', null] });
ROWS.push({ line: '"Your name is missing."', view: 'name', begins: async () => { const world = await home('name'); at.edit(world.member, { name: ' ' }); return world; }, press: own.pressName, says: OWN.name_missing, then: world => theirName(world, 'Elsewhere'), next: ['name', OWN.name_missing] });
ROWS.push({ line: '"No gender is chosen yet."', view: 'about_you', begins: async () => { const world = await bare('about_you'); at.edit(world.member, { name: 'Elsewhere' }); return world; }, press: at.pressAboutYou, says: OWN.no_gender_of_yours, then: world => signsUp(world), next: ['private_questions', null] });
ROWS.push({ line: '"No gender is chosen yet."', view: 'whom_to_meet', begins: async () => { const world = await bare('whom_to_meet'); at.edit(world.member, { genders: [] }); return world; }, press: at.pressWhomToMeet, says: WORDS.no_gender, then: ({ account }) => showMe(account, 'gender', 'woman'), next: ['whom_to_meet', WORDS.no_gender] });
const CLOSED = `${WORDS.birth_elsewhere} ${holdsNow('March 2, 1994, at 1:02:03 AM, in Elsewhere')}`;
for (const [says, typing] of [[WORDS.time_missing, { precision: 'known', place: 'Portland' }], [OWN.place_missing, { time: '6:40 am', precision: 'known' }], [WORDS.nothing_chosen, { time: '6:40 am', place: 'Portland' }]] as const) for (const corrections of [0, 2]) ROWS.push({ line: `"${says.split('.')[0]}.", ${corrections} corrections left`, view: 'birth', begins: async () => { const world = await bare('birth'); at.edit(world.member, typing); return world; }, press: at.pressBirth, says, then: world => { world.account.corrections = corrections; theirDetails(world, 'Elsewhere'); }, next: corrections === 0 ? ['area', null] : ['birth', changed('March 2, 1994, at 1:02:03 AM, in Elsewhere')] });
const noChart = async (resolution: OwnBirthInput['resolution']) => { const world = await on('photo'), { member, account, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); account.birth!.resolution = resolution; account.recompute(glow.catalog); await member.refresh(); await member.read(...at.SHOWS.birth!); assert.equal(page(member), 'birth'); return world; };
ROWS.push({ line: '"Nothing has changed yet."', view: 'birth', begins: () => noChart('ambiguous'), press: at.pressBirth, says: WORDS.nothing_changed, then: world => theirDetails(world, 'Elsewhere'), next: ['waiting', null] });
ROWS.push({ line: '"No area is chosen yet."', view: 'area', begins: () => bare('area'), press: PRESS.area, says: WORDS.no_area, then: world => theirArea(world, AREA), next: ['photo', null] });
ROWS.push({ line: '"There is nothing to show yet.", with own words', view: 'field_orientation', begins: async () => { const world = await home('field_orientation', each => decides(each, 'sensitive', 'accepted'), false); at.edit(world.member, { shows: true }); return world; }, press: own.pressField, says: OWN.nothing_to_show, then: ({ account }) => field(account, 'orientation', { value_ids: ['queer'] }), next: ['own', null] });
ROWS.push({ line: '"There is nothing to show yet."', view: 'field_relationship_status', begins: async () => { const world = await home('field_relationship_status', each => decides(each, 'sensitive', 'accepted'), false); at.edit(world.member, { shows: true }); return world; }, press: own.pressField, says: OWN.nothing_to_show_status, then: ({ account }) => field(account, 'relationship_status', { value_ids: ['single'] }), next: ['own', null] });
ROWS.push({ line: '"Nothing is chosen. Keep at least one."', view: 'field_looking_for', begins: async () => { const world = await home('field_looking_for'); at.edit(world.member, { kinds: [] }); return world; }, press: own.pressKinds, says: WORDS.keep_one, then: ({ account }) => field(account, 'looking_for', { value_ids: ['friendship'] }), next: ['field_looking_for', WORDS.keep_one] });
for (const name of FIELDS) ROWS.push({ line: '"Nothing is chosen yet. Choose one, or Everyone."', view: `see_${name}`, begins: async () => { const world = await home(`see_${name}`); at.edit(world.member, { accepts: [] }); return world; }, press: own.pressSet, says: OWN.nobody_chosen, then: ({ account }) => showMe(account, name, { gender: 'man', orientation: 'queer', looking_for: 'friendship', relationship_status: 'single' }[name]), next: [`see_${name}`, OWN.nobody_chosen] });
// The birth date.
const sheet = async () => { const world = await again('birth'), { member, account } = world; account.corrections = 3; await member.refresh(); at.edit(member, { place: 'Portland' }); await at.pressBirth(member); assert.ok(member.getSeen().way.check); return world; };
ROWS.push({ line: '"Your birth date was changed since you saw it."', view: 'birth', begins: async () => { const world = await sheet(); theirDate(world, '1994-03-04'); return world; }, press: at.saveBirth, button: at.pressBirth, says: OWN.date_changed('March 4, 1994'), then: world => theirDate(world, '1994-03-05'), next: ['birth', null] });
ROWS.push({ line: '"Your birth details were changed since you saw them."', view: 'birth', begins: async () => { const world = await sheet(); let sent = false; world.meddle.on = method => { if (method !== 'GET' && !sent) { sent = true; theirDetails(world, 'Elsewhere'); } return undefined; }; return world; }, press: at.saveBirth, button: at.pressBirth, says: `${OWN.details_changed} ${holdsNow('March 2, 1994, at 1:02:03 AM, in Elsewhere')}`, then: world => theirDetails(world, 'Once More'), next: ['birth', changed('March 2, 1994, at 1:02:03 AM, in Once More')] });
for (const inside of [false, true]) ROWS.push({ line: `"That is the date Glow has already."${inside ? ', from their own page' : ''}`, view: 'change_date', begins: async () => { const world = inside ? await home('birth') : await again('birth'), { member, account } = world; account.corrections = 3; await member.refresh(); at.open(member, 'change_date'); await member.read(...at.SHOWS.change_date!); at.edit(member, { new_date: 'March 2, 1994' }); return world; }, press: at.pressNewDate, says: OWN.same_date, then: world => theirDate(world, '1994-03-04'), next: ['birth', null] });
// The photos.
const photos = async (view: 'photo' | 'photos', ...states: MediaLifecycle['state'][]) => { if (view === 'photos') { const world = await home('photos', each => theirPhotos(each, ...states)); return world; } const world = await step('photo'); /* One that is there would lead on, but for whoever has just chosen one here. */ if (states.includes('quarantined')) await at.addPhoto(world.member, PHOTO); theirPhotos(world, ...states); await world.member.refresh(); assert.equal(page(world.member), 'photo'); return world; };
ROWS.push({ line: '"No photo is added yet."', view: 'photo', begins: () => bare('photo'), press: at.pressPhoto, says: OWN.no_photo, then: world => theirPhotos(world, 'quarantined'), next: ['waiting', null] });
ROWS.push({ line: '"That photo did not finish."', view: 'photo', begins: () => photos('photo', 'upload_pending'), press: at.pressPhoto, says: WORDS.did_not_finish, then: world => theirPhotos(world, 'quarantined'), next: ['waiting', null] });
ROWS.push({ line: '"That photo was not approved."', view: 'photo', begins: () => photos('photo', 'rejected'), press: at.pressPhoto, says: WORDS.was_not_approved, then: world => theirPhotos(world, 'removed'), next: ['photo', OWN.no_photo] });
for (const view of ['photo', 'photos'] as const) {
  const add = (member: Member) => at.addPhoto(member, { ...PHOTO, selectionId: 'mine' });
  ROWS.push({ line: '"That photo did not finish.", of one just chosen', view, begins: async () => { const world = await photos(view); world.server.upset('photo-upload', 'never'); return world; }, press: add, says: WORDS.did_not_finish, then: ({ account, glow }) => { const one = account.photos.at(-1)!; one.state = 'quarantined'; one.version += 1; account.moves += 1; account.recompute(glow.catalog); } });
  ROWS.push({ line: '"There is room for 4 photos"', view, begins: () => photos(view, 'quarantined', 'upload_pending', 'upload_pending', 'upload_pending'), press: add, says: OWN.photo_full, then: world => theirPhotos(world, 'quarantined', 'upload_pending') });
}

const TICKS = ['agreed', 'agreed_private', 'photo'] as const;
for (const { line, view, begins, press, says, then, left = SHORT, next, button: own_ = press } of ROWS) for (const [how, reads] of Object.entries(READS)) test(`${view}: ${line}, and another phone changes what it says: once the app has read that, ${how}, ${left === null ? 'the line goes' : left === SHORT ? 'the short line stands in its place' : 'its beginning stands alone'}; the page and what is typed stay${next ? ', and the next press goes by what Glow holds by then' : ''}`, async () => {
  const world = await begins(), { member } = world; await press(member); assert.deepEqual([page(member), text(member)], [view, says], 'as the press ends'); const before = said(member)!, { typed: was } = member.getSeen().way, sent = world.sent().length;
  if (how === 'at the front' && left !== null) { await front(world); assert.deepEqual([page(member), text(member)], [view, says], 'nothing was changed'); }
  then(world); await reads(world);
  // The profile's page shows the consent by its fields alone, and does not read it by itself.
  if (left === null && how !== 'at the front') await member.read('sensitive');
  const now = said(member); assert.deepEqual([page(member), now?.text ?? null, world.sent().length], [view, left, sent]);
  if (left !== null) { assert.deepEqual([now!.kind, now!.holds, now!.at], [before.kind, before.holds, left === SHORT ? undefined : before.at]); assert.equal(now!.id, left === SHORT ? undefined : before.id, 'nobody has pressed: it takes no focus'); }
  // A tick goes once its own consent is held (D12), and the picture of a photo once that has arrived (F10).
  const kept = Object.fromEntries(Object.entries(was).filter(([name]) => !(TICKS as readonly string[]).includes(name) || name in member.getSeen().way.typed)); assert.deepEqual(member.getSeen().way.typed, kept);
  if (left !== null) { await front(world); assert.deepEqual([page(member), text(member)], [view, left], 'until the person acts'); }
  if (!next) return; world.answers(); await button(member, own_ as Button); assert.deepEqual([page(member), text(member)], [next[0], next[1]]);
  if (next[1]?.startsWith(OWN.changed)) assert.equal(world.sent().length, sent, 'named before anything goes out');
});
test('step 5: the line about the closed form gives way too, and the next press leads on', async () => {
  const world = await again('birth'), { member, account } = world; account.corrections = 1; await member.refresh(); at.edit(member, { place: 'Portland' }); account.corrections = 0; theirDetails(world, 'Elsewhere'); await member.refresh(); await at.pressBirth(member); assert.deepEqual([page(member), text(member), said(member)!.kind], ['birth', CLOSED, 'information']);
  theirDetails(world, 'Once More'); await front(world); assert.deepEqual([page(member), text(member), said(member)!.kind], ['birth', SHORT, 'information']); await at.pressBirth(member); assert.equal(page(member), 'area');
});
test('step 5 goes by the date of the details too: the app reads those alone, and only their date is another one', async () => {
  const world = await noChart('unavailable'), { member, account } = world; at.edit(member, { place: 'Portland' }); await at.pressBirth(member); account.corrections = 0; theirDetails(world, 'Elsewhere'); await at.saveBirth(member); assert.deepEqual([page(member), text(member)], ['birth', CLOSED]);
  theirDate(world, '1994-03-04'); theirDetails(world, 'Elsewhere'); await member.read('birth'); assert.deepEqual([page(member), text(member), member.getSeen().held.age!.birth_date], ['birth', SHORT, '1994-03-02']);
});

// -- What stays ---------------------------------------------------------------------------------------

const refused = (code: string, status = 409) => ANSWERS.error(status, code), unreadable: Upset = { status: 200, body: {} };
/** Glow answers the next command so, and then as ever. */
const upset = (world: World, how: Upset, blind = false) => { let sent = false; world.meddle.on = method => { if (method === 'GET') return sent && blind ? 'never' : undefined; if (sent) return undefined; sent = true; return how; }; };
const STAYS: readonly (readonly [says: string, view: View, begins: () => Promise<World>, press: (member: Member) => Promise<void>, then: (world: World) => void])[] = [
  ...([[OWN.unknown, 'never', false], [OWN.unavailable, refused('provider_unavailable', 503), false], [OWN.unavailable, refused('policy_unresolved'), false], [OWN.fault, unreadable, false], [OWN.conflict, refused('state_conflict'), false], [OWN.unread, refused('stale_version'), true], [OWN.not_taken, refused('invalid_request', 400), false]] as const).map(([says, how, blind]) =>
    [says, 'see_gender', async () => { const world = await home('see_gender'); at.edit(world.member, { accepts: ['woman'] }); upset(world, how, blind); return world; }, own.pressSet, ({ account }: World) => showMe(account, 'gender', 'non-binary')] as const),
  [OWN.no_change_now, 'field_gender', async () => { const world = await home('field_gender'); at.edit(world.member, { gender: ['man'] }); upset(world, refused('rate_limited', 429)); return world; }, own.pressField, ({ account }) => field(account, 'gender', { value_ids: ['non-binary'] })],
  [`${OWN.no_change_now} ${WORDS.again_from('January 26, 2027, 10:00 AM')}`, 'field_gender', async () => { const world = await home('field_gender'); at.edit(world.member, { gender: ['man'] }); world.account.limits.gender = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }; return world; }, own.pressField, ({ account }) => field(account, 'gender', { value_ids: ['non-binary'] })],
  [`${WORDS.not_saved} ${WORDS.again_from('January 26, 2027, 10:00 AM')} ${OWN.saved_already('your name')}`, 'about_you', async () => { const world = await again('about_you'); at.edit(world.member, { name: 'Typed', gender: ['man'] }); world.account.limits.gender = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }; return world; }, at.pressAboutYou, ({ account }) => field(account, 'gender', { value_ids: ['non-binary'] })],
  [OWN.gone, 'field_gender', async () => { const world = await home('field_gender'); at.edit(world.member, { gender: ['man'] }); retire(world, 'gender', 'man'); await world.member.refresh(); return world; }, own.pressField, ({ account }) => field(account, 'gender', { value_ids: ['non-binary'] })],
  [OWN.area_gone, 'area', async () => { const world = await step('area'); at.edit(world.member, { area: '99999' }); return world; }, member => at.pressArea(member, [{ id: '99999' }]), world => theirArea(world, '10100')],
  [WORDS.saved_unknown, 'private_consent', async () => { const world = await home('private_consent', each => { decides(each, 'sensitive', 'withdrawn'); }); at.tickPrivate(world.member); upset(world, 'never'); return world; }, own.pressGivePrivate, world => decides(world, 'sensitive', 'accepted')],
  [WORDS.saved_unknown, 'your_consent', async () => { const world = await home('your_consent', each => { decides(each, 'consent', 'withdrawn'); }); at.tick(world.member); upset(world, 'never'); return world; }, at.pressGive, world => decides(world, 'consent', 'accepted')],
  [OWN.unread, 'photos', async () => { const world = await photos('photos', 'approved', 'approved'); world.blind(); return world; }, member => at.askToRemove(member, photo(0, 'approved').asset_id), world => theirPhotos(world, 'approved')],
  [OWN.not_now, 'photos', async () => { const world = await photos('photos', 'approved', 'approved'); upset(world, refused('policy_unresolved')); return world; }, member => at.askToRemove(member, photo(0, 'approved').asset_id), world => theirPhotos(world, 'approved')],
  [OWN.photo_not_removed, 'photos', async () => { const world = await photos('photos', 'approved', 'approved'); world.lose('media'); return world; }, member => at.askToRemove(member, photo(0, 'approved').asset_id), world => { theirPhotos(world, 'quarantined'); }],
  [OWN.photo_unsupported, 'photos', () => photos('photos', 'approved'), member => at.picked(member, member.getSeen().way.of, { kind: 'invalid' } as never), world => theirPhotos(world, 'approved', 'approved')],
  [OWN.photo_unknown, 'photos', async () => { const world = await photos('photos', 'approved'); upset(world, 'never'); return world; }, member => at.addPhoto(member, { ...PHOTO, selectionId: 'mine' }), world => theirPhotos(world, 'approved', 'approved')],
  [OWN.photo_busy, 'photos', async () => { const world = await photos('photos', 'approved'); world.meddle.on = method => method === 'GET' ? undefined : refused('stale_version'); return world; }, member => at.addPhoto(member, { ...PHOTO, selectionId: 'mine' }), world => theirPhotos(world, 'approved', 'approved')],
  [OWN.photo_gone, 'photos', async () => { const world = await photos('photos', 'approved'), { account } = world; world.meddle.on = (method, path) => { const one = account.photos.at(-1)!; if (method === 'GET' && path === 'media' && one.state === 'quarantined') { one.state = 'removed'; account.moves += 1; } return undefined; }; return world; }, member => at.addPhoto(member, { ...PHOTO, selectionId: 'mine' }), world => theirPhotos(world, 'approved', 'approved')],
  [OWN.photo_kept, 'photos', async () => { const world = await photos('photos', 'approved', 'upload_pending'), { account } = world; account.photos[1]!.state = 'quarantined'; account.moves += 1; return world; }, member => at.addPhoto(member, { ...PHOTO, selectionId: 'mine' }, photo(1, 'approved').asset_id), world => theirPhotos(world, 'approved')],
  [WORDS.birth_unchecked, 'birth', async () => { const world = await again('birth'), { member } = world; world.account.corrections = 3; await member.refresh(); at.edit(member, { place: 'Portland' }); await at.pressBirth(member); world.meddle.on = (method, path) => method === 'GET' && path === 'eligibility/adult' ? 'never' : undefined; return world; }, at.saveBirth, world => theirDetails(world, 'Elsewhere')],
  // What is wrong with something typed there.
  ...(['soon', 'February 30, 1994', 'March 2, 2199'] as const).map((date, n) => [[OWN.date_unclear, OWN.no_such_date, WORDS.not_come][n]!, 'change_date', async () => { const world = await again('birth'), { member, account } = world; account.corrections = 3; await member.refresh(); at.open(member, 'change_date'); await member.read(...at.SHOWS.change_date!); at.edit(member, { new_date: date }); return world; }, at.pressNewDate, (world: World) => theirDate(world, '1994-03-04')] as const),
  [OWN.date_unclear, 'date', async () => { const world = await step('date'); at.edit(world.member, { date: 'soon' }); return world; }, at.pressDate, world => theirDate(world, '1994-03-04')],
  ...([[OWN.time_unclear, { time: 'noonish' }], [OWN.place_long, { place: 'x'.repeat(201) }]] as const).map(([says, typing]) => [says, 'birth', async () => { const world = await again('birth'); world.account.corrections = 3; await world.member.refresh(); at.edit(world.member, typing); return world; }, at.pressBirth, (world: World) => theirDetails(world, 'Elsewhere')] as const),
  [OWN.name_long, 'about_you', async () => { const world = await again('about_you'); at.edit(world.member, { name: 'x'.repeat(81) }); return world; }, at.pressAboutYou, world => theirName(world, 'Elsewhere')],
  [OWN.name_long, 'name', async () => { const world = await home('name'); at.edit(world.member, { name: 'x'.repeat(81) }); return world; }, own.pressName, world => theirName(world, 'Elsewhere')],
  [OWN.words_long, 'words', async () => { const world = await home('words'); at.edit(world.member, { summary: 'x'.repeat(501) }); return world; }, own.pressWords, world => theirWords(world, 'Elsewhere')],
  [OWN.own_words_long, 'field_gender', async () => { const world = await home('field_gender'); at.edit(world.member, { words: 'x'.repeat(41) }); return world; }, own.pressField, ({ account }) => field(account, 'gender', { own_words: 'theirs' })],
];
for (const [says, view, begins, press, then] of STAYS) test(`${view}: "${says}" says only what its press came to, or what is wrong with something typed there: it stands whatever another phone changes on that page, until the person acts`, async () => {
  const world = await begins(), { member } = world; await press(member); assert.deepEqual([page(member), text(member)], [view, says], 'as the press ends'); const line = said(member); world.answers(); then(world); await front(world); await member.read(...at.SHOWS[view]!);
  assert.deepEqual([page(member), text(member), said(member)!.at, said(member)!.id], [view, says, line!.at, line!.id]); at.edit(member, {}); assert.equal(text(member), null);
});
test('"Saved. Glow could not load what comes next.", and the same without "Saved.", stand while the page does, whatever another phone changes on it', async () => {
  const WHERE = ['profile/completion', 'profile/starting-point'], deaf = ({ meddle }: World) => { meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined; };
  const one = await step('area'); FILL.area(one.member); deaf(one); await PRESS.area(one.member); assert.equal(text(one.member), OWN.saved_on); theirArea(one, '10100'); await one.member.read('area'); assert.deepEqual([page(one.member), text(one.member)], ['area', OWN.saved_on]);
  const two = await noChart('unavailable'), closes = ({ account }: World) => { account.corrections = 0; }; at.edit(two.member, { place: 'Portland' }); await at.pressBirth(two.member); closes(two); theirDetails(two, 'Elsewhere'); two.meddle.on = (method, path) => method === 'GET' && path === 'profile/completion' ? 'never' : undefined; await at.saveBirth(two.member);
  assert.equal(text(two.member), CLOSED); await at.pressBirth(two.member); assert.deepEqual([page(two.member), text(two.member)], ['birth', OWN.not_next]); theirDetails(two, 'Once More'); await two.member.read('birth'); assert.deepEqual([page(two.member), text(two.member)], ['birth', OWN.not_next]);
});
const BOTH: readonly (readonly [left: string, says: string, view: View, begins: () => Promise<World>, press: (member: Member) => Promise<void>, then: (world: World) => void, next: readonly [View, string | null]])[] = [
  [`${OWN.gone} ${OWN.saved_already('your name')}`, `${OWN.gone} ${holdsNow(label('non-binary'))} ${OWN.saved_already('your name')}`, 'about_you', async () => { const world = await again('about_you'), { member, account } = world; at.edit(member, { name: 'Typed', gender: ['man'] }); let sent = false; world.meddle.on = (method, path) => { if (method !== 'GET' && path === 'profile/fields' && !sent) { sent = true; retire(world, 'gender', 'man'); field(account, 'gender', { value_ids: ['non-binary'] }); } return undefined; }; return world; }, at.pressAboutYou, ({ account }) => field(account, 'gender', { value_ids: ['woman'] }), ['private_questions', null]],
  [OWN.unknown, `${OWN.unknown} ${holdsNow('Area 10100')}`, 'area', async () => { const world = await again('area'); theirArea(world, '10100'); await front(world); at.edit(world.member, { area: '10180' }); upset(world, 'never'); return world; }, PRESS.area, world => { world.answers(); theirArea(world, '10740'); }, ['area', changed('Area 10740')]],
  ...([[OWN.conflict, refused('state_conflict')], [OWN.unavailable, refused('policy_unresolved')], [OWN.area_gone, refused('invalid_request', 400)]] as const).map(([left, how]) => [left, `${left} ${holdsNow('Area 10100')}`, 'area', async () => { const world = await again('area'); theirArea(world, '10100'); await front(world); at.edit(world.member, { area: '10180' }); upset(world, how); return world; }, PRESS.area, (world: World) => { world.answers(); theirArea(world, '10740'); }, ['area', changed('Area 10740')]] as const),
  [OWN.limit, `${OWN.limit} ${holdsNow('March 2, 1994, at 1:02:03 AM, in Elsewhere')}`, 'birth', async () => { const world = await again('birth'), { member, account } = world; account.corrections = 1; await member.refresh(); at.edit(member, { place: 'Portland' }); await at.pressBirth(member); let sent = false; world.meddle.on = method => { if (method !== 'GET' && !sent) { sent = true; account.corrections = 0; theirDetails(world, 'Elsewhere'); return refused('rate_limited', 429); } return undefined; }; return world; }, at.saveBirth, world => theirDetails(world, 'Once More'), ['area', null]],
];
for (const [left, says, view, begins, press, then, next] of BOTH) test(`${view}: "${left}" goes on to say what Glow holds: once the app has read otherwise only that part goes, and the first stays in its words and its place`, async () => {
  const world = await begins(), { member } = world; await press(member); assert.deepEqual([page(member), text(member)], [view, says], 'as the press ends'); const line = said(member)!, { typed: was } = member.getSeen().way; world.answers(); then(world); await front(world);
  assert.deepEqual([page(member), text(member), said(member)!.at, said(member)!.id, said(member)!.kind, member.getSeen().way.typed], [view, left, line.at, line.id, line.kind, was]); await front(world); assert.equal(text(member), left);
  await button(member, view === 'birth' ? at.pressBirth : press as Button); assert.deepEqual([page(member), text(member)], [next[0], next[1]]);
});
test('a line at a field that is over: the short one stands above the button, and no field is marked, also where the field is still wrong', async () => {
  const world = await step('about_you'), { member } = world; at.edit(member, { gender: ['man'] }); await at.pressAboutYou(member); assert.deepEqual([text(member), said(member)!.at], [OWN.name_missing, 'name']);
  // The app has read their gender by then, and not yet the name.
  signsUp(world); world.meddle.on = (method, path) => method === 'GET' && path === 'profile' ? 'never' : undefined; await front(world); assert.deepEqual([page(member), text(member), said(member)!.at, at.chosenName(member.getSeen())], ['about_you', SHORT, undefined, '']);
});
test('a line stays where nothing was changed, where something of another page was, and where something of its own page is read for the first time', async () => {
  const world = await home('see_ages', each => theirAges(each, 25, 45)), { member } = world; at.edit(member, { from: '50' }); await button(member, own.pressAges); const line = `${OWN.ages_wrong} ${holdsNow('ages from 25 to 45')}`; assert.equal(text(member), line);
  await front(world); assert.equal(text(member), line); theirName(world, 'Elsewhere'); theirWords(world, 'Theirs.'); theirDistance(world, 'fifty'); showMe(world.account, 'gender', 'man'); field(world.account, 'gender', { shown: true }); theirDetails(world, 'Elsewhere', 'resolved'); await front(world); assert.deepEqual([page(member), text(member)], ['see_ages', line]);
  // "What they are looking for" is what the line in the private page's place goes by: another set, or other ages, are not.
  const first = await ROWS.find(({ line: name, view }) => name.startsWith(`"${WORDS.last_not_saved}`) && view === 'whom_to_meet')!.begins(); await at.pressPrivate(first.member); const says = text(first.member)!; assert.ok(says.startsWith(WORDS.last_not_saved)); first.answers(); theirAges(first, 30, 40); showMe(first.account, 'gender', 'man'); await front(first); assert.deepEqual([page(first.member), text(first.member)], ['whom_to_meet', says]);
  // At step 6 the area is not read as the line is said.
  const unread = await step('area'), was = unread.member.getSeen().held; unread.meddle.on = (method, path) => method === 'GET' && path === 'profile/area' ? 'never' : undefined; await unread.member.moved('area'); assert.deepEqual([was.area?.area_id ?? null, unread.member.getSeen().held.area], [null, undefined]);
  await at.pressArea(unread.member, []); assert.equal(text(unread.member), WORDS.no_area); unread.answers(); theirArea(unread, '10100'); await front(unread); await unread.member.read('area'); assert.deepEqual([page(unread.member), text(unread.member)], ['area', WORDS.no_area]);
});
test('N2: a thing that can no longer be read ends no line: the line stands as it was said, and gives way only once the app has read something else of it', async () => {
  const world = await home('see_ages', each => theirAges(each, 25, 45)), { member } = world; at.edit(member, { from: '50' }); await button(member, own.pressAges); const line = `${OWN.ages_wrong} ${holdsNow('ages from 25 to 45')}`; assert.equal(text(member), line);
  // Another phone changes the ages, and the app cannot read them: what it held of them is old, and goes.
  theirAges(world, 26, 46); world.meddle.on = (method, path) => method === 'GET' && path === 'profile/filters' ? 'never' : undefined; await member.moved('filters');
  assert.deepEqual([member.getSeen().held.filters, page(member), text(member)], [undefined, 'see_ages', line]);
  world.meddle.on = null; await member.read('filters'); assert.deepEqual([member.getSeen().held.filters!.minimum_age, page(member), text(member)], [26, 'see_ages', SHORT]);
});
test('CN3: a line goes once Glow offers something else: an answer that is new on Glow\'s list, and a consent whose present text the app could not read before the press (DM-152)', async () => {
  // Another phone has chosen an answer that is new on Glow's list, and the app has read the answer and not yet the list.
  const world = await home('field_gender'), { member, account, glow } = world; glow.catalog.gender.values.push({ id: 'agender', label: label('agender') }); field(account, 'gender', { value_ids: ['agender'] });
  world.meddle.on = (method, path) => method === 'GET' && path === 'profile/catalog' ? 'never' : undefined; await member.read('fields'); await button(member, own.pressField); assert.equal(text(member), OWN.choose_again);
  world.meddle.on = null; await member.read('catalog'); assert.deepEqual([page(member), text(member)], ['field_gender', SHORT]);
  // Glow has a new text of the private consent, and another phone has agreed to it. The app reads that consent, and its reading of the text fails.
  const other = await home('private_consent'), { member: theirs } = other; newText(other, 'sensitive_profile'); decides(other, 'sensitive', 'accepted');
  other.meddle.on = (method, path) => method === 'GET' && path === 'profile/catalog' ? 'never' : undefined; await theirs.read('sensitive'); await button(theirs, own.pressGivePrivate); assert.equal(text(theirs), WORDS.consent_missing);
  other.meddle.on = null; await theirs.read('catalog'); assert.deepEqual([page(theirs), text(theirs)], ['private_consent', SHORT]);
});
test('a photo of theirs that is approved while a line stands is no news, at step 7 and on their photos', async () => {
  for (const view of ['photo', 'photos'] as const) { const world = await photos(view, 'quarantined', 'upload_pending', 'upload_pending', 'upload_pending'), { member, glow } = world; await at.addPhoto(member, { ...PHOTO, selectionId: 'mine' }); assert.equal(text(member), OWN.photo_full); glow.work(); await front(world); assert.deepEqual([page(member), text(member), member.getSeen().held.photos!.items[0]!.state], [view, OWN.photo_full, 'approved']); }
});
test('the lines that say what still holds, of a photo and of a consent, go as they did, once Glow says something else of that: the rule does not touch them', async () => {
  const world = await photos('photos', 'approved', 'approved'), { member } = world; upset(world, refused('state_conflict')); await at.askToRemove(member, photo(0, 'approved').asset_id); assert.equal(text(member), WORDS.photo_still); theirPhotos(world, 'approved'); await front(world); assert.equal(text(member), null);
  const sheet_ = await home('private_consent'); at.openSheet(sheet_.member, 'withdraw_private'); upset(sheet_, refused('policy_unresolved')); await own.pressWithdrawPrivate(sheet_.member); assert.equal(text(sheet_.member), WORDS.consent_stands); decides(sheet_, 'sensitive', 'accepted'); await front(sheet_); await sheet_.member.read('sensitive'); assert.equal(text(sheet_.member), null);
});
