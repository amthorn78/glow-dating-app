import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import { NOT_STATED, ROMANCE, type Field } from './held.ts';
import { ownPage } from './missing.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { atHome, button, field, holdsNow, names, newText, opens, page, showMe, text, type Member, type On } from './walking.ts';
import { emptied, type Sheet, type View } from './way.ts';

/** What is said after a refusal, and what a lost command leaves (AC2-C C1; the brief's D5, D12 and D13; F5, F7 with M2, M3 and M4). */
const front = async ({ client: { account } }: Pick<On, 'client'>) => { account.away(); await account.front(); };
const profile = (account: Account, change: object) => { Object.assign(account.profile!, change); account.profile!.version += 1; };
const decides = ({ account, glow }: On, thing: 'consent' | 'sensitive', state: 'accepted' | 'withdrawn') => { account[thing] = { version: account[thing]!.version + 1, state, policy_version: glow.catalog.consents[thing === 'consent' ? 'onboarding' : 'sensitive_profile'].policy_version }; account.recompute(glow.catalog); };
const another = (world: On, state: 'approved' | 'quarantined' = 'approved') => { const [one] = world.account.photos; world.account.photos.push({ ...one!, asset_id: '00000000-0000-4000-8000-000000000777', state, approved_delivery_ref: state === 'approved' ? 'delivery-more' : null }); world.account.moves += 2; };
const goes = (world: On, index = 0) => { const photo = world.account.photos[index]!; photo.state = 'removed'; photo.version += 1; world.account.moves += 1; world.account.recompute(world.glow.catalog); };

// -- F5 ----------------------------------------------------------------------------------------------

/** After these the store has read nothing of the thing itself (`Member.#refused`). */
const NOTHING_READ = { invalid_request: 400, rate_limited: 429, idempotency_conflict: 409, policy_unresolved: 409 } as const;
type Place = Readonly<{ begin: () => Promise<On>; press: (member: Member) => Promise<void>; theirs: (world: On) => void; still: string; done: (member: Member) => boolean; /** With nothing to be read: the general line. */ general: string; unavailable?: string; reads: readonly string[] }>;
const PLACES: Record<string, Place> = {
  'the pause': { begin: atHome, press: at.pressPause, theirs: ({ account }) => profile(account, { visibility: 'paused' }), still: WORDS.pause_failed, done: member => ownPage(member.getSeen()).line?.text === WORDS.paused, general: OWN.not_saved, unavailable: OWN.not_now, reads: ['profile/completion'] },
  'the resume': { begin: async () => { const world = await atHome(); await at.pressPause(world.member); return world; }, press: at.pressResume, theirs: ({ account }) => profile(account, { visibility: 'visible' }), still: WORDS.resume_failed, done: member => ownPage(member.getSeen()).line?.text === WORDS.shown, general: OWN.not_saved, unavailable: OWN.not_now, reads: ['profile/completion'] },
  'the onboarding consent': { begin: async () => { const world = await atHome(); await opens(world, 'your_consent'); at.openSheet(world.member, 'withdraw'); return world; }, press: at.pressWithdraw, theirs: world => decides(world, 'consent', 'withdrawn'), still: WORDS.consent_stands, done: member => page(member) === 'own' && ownPage(member.getSeen()).missing?.text === WORDS.took_back, general: OWN.unread, reads: ['consent'] },
  'the private consent': { begin: async () => { const world = await atHome(); await opens(world, 'field_orientation'); at.openSheet(world.member, 'withdraw_private'); return world; }, press: own.pressWithdrawPrivate, theirs: world => decides(world, 'sensitive', 'withdrawn'), still: WORDS.consent_stands, done: member => page(member) === 'profile', general: WORDS.saved_unknown, reads: ['consent/sensitive'] },
  'a photo': { begin: async () => { const world = await atHome(); another(world); await opens(world, 'photos'); return world; }, press: member => at.askToRemove(member, member.getSeen().held.photos!.items[0]!.asset_id), theirs: world => goes(world), still: WORDS.photo_still, done: member => at.livePhotos(member.getSeen().held).length === 1, general: OWN.unread, unavailable: OWN.not_now, reads: ['media'] },
};
for (const [what, { begin, press, theirs, still, done, general, unavailable, reads }] of Object.entries(PLACES)) for (const [code, status] of Object.entries(NOTHING_READ)) {
  const refuse = (world: On, then: () => void, deaf = false) => { let sent = false; world.meddle.on = (method, path) => { if (method === 'GET') return sent && deaf && reads.includes(path) ? 'never' : undefined; sent = true; then(); return ANSWERS.error(status, code); }; }, says = code === 'policy_unresolved' ? unavailable ?? still : still;
  test(`F5, ${what}, after \`${code}\`: "still" is said only of what was read after that press, also of a photo; what another phone has done by then is done, with no error`, async () => {
    const held = await begin(); refuse(held, () => undefined); await press(held.member); assert.equal(text(held.member), says);
    const gone = await begin(); refuse(gone, () => theirs(gone)); await press(gone.member); assert.deepEqual([done(gone.member), gone.member.getSeen().way.said?.kind === 'error'], [true, false], `${text(gone.member)}`);
    const deaf = await begin(); refuse(deaf, () => theirs(deaf), true); await press(deaf.member); const words = text(deaf.member); assert.equal(words, code === 'policy_unresolved' ? unavailable ?? general : what === 'a photo' && code === 'idempotency_conflict' ? OWN.photo_not_removed : general); assert.doesNotMatch(words!, /still|Nothing was removed/);
  });
}
test('F5: a sheet whose reason has gone closes by itself, and the page under it shows what holds; one whose reason stands does not', async () => {
  const CASES: Record<string, [view: View | null, sheet: (world: On) => Sheet, theirs: (world: On) => void, holds: (member: Member) => unknown, then: unknown]> = {
    'another phone has paused': [null, () => 'pause', ({ account }) => profile(account, { visibility: 'paused' }), member => ownPage(member.getSeen()).line?.text, WORDS.paused],
    'the profile does not show any more': [null, () => 'pause', world => goes(world), member => ownPage(member.getSeen()).missing?.text, `${WORDS.not_shown} ${WORDS.needs_photo}`],
    'the onboarding consent is taken back': ['your_consent', () => 'withdraw', world => decides(world, 'consent', 'withdrawn'), member => at.consentHeld(member.getSeen().held), false], 'the private consent is taken back': ['private_consent', () => 'withdraw_private', world => decides(world, 'sensitive', 'withdrawn'), member => at.agreedPrivately(member.getSeen()), false],
    'another photo shows': ['photos', world => ({ remove: world.account.photos[0]!.asset_id }), world => another(world), member => at.livePhotos(member.getSeen().held).length, 2], 'the photo has gone': ['photos', world => ({ remove: world.account.photos[0]!.asset_id }), world => goes(world), member => at.livePhotos(member.getSeen().held).length, 0],
  };
  for (const [what, [view, sheet, theirs, holds, then]] of Object.entries(CASES)) {
    const world = await atHome(), { member } = world; if (view) await opens(world, view); const one = sheet(world); at.openSheet(member, one); await member.refresh(); if (view) await member.read(...at.SHOWS[view]!); assert.deepEqual(member.getSeen().way.sheet, one, `${what}: its reason stands`);
    theirs(world); await member.refresh(); if (view) await member.read(...at.SHOWS[view]!); assert.deepEqual([member.getSeen().way.sheet, page(member), text(member), holds(member)], [null, view ?? 'own', null, then], what);
  }
});
test('F5: while its press runs a sheet stays; what was said on it goes with it', async () => {
  const world = await atHome(), { member, meddle } = world; await opens(world, 'your_consent'); at.openSheet(member, 'withdraw'); const seen: unknown[] = []; let acted = false; meddle.on = method => { if (method !== 'GET' && !acted) { acted = true; decides(world, 'consent', 'withdrawn'); return ANSWERS.error(409, 'state_conflict'); } return undefined; };
  member.subscribe(() => { const { way, held } = member.getSeen(); if (way.pressing && held.consent?.state === 'withdrawn') seen.push(way.sheet); }); await at.pressWithdraw(member); assert.deepEqual([seen[0], page(member)], ['withdraw', 'own']);
  const other = await atHome(); await opens(other, 'your_consent'); at.openSheet(other.member, 'withdraw'); newText(other, 'onboarding'); decides(other, 'consent', 'accepted'); await other.member.refresh(); await at.pressWithdraw(other.member); assert.equal(text(other.member), OWN.newer_consent);
  decides(other, 'consent', 'withdrawn'); await other.member.refresh(); assert.deepEqual([other.member.getSeen().way.sheet, text(other.member)], [null, null]);
});

// -- F7 with M2 --------------------------------------------------------------------------------------

type Row = Readonly<{ view: View; path: string; type: (member: Member) => void; press: Parameters<typeof button>[1]; theirs: (account: Account) => void; held: (account: Account) => unknown; mine: unknown; named: string }>;
const fields = (view: View, name: Field, typed: Parameters<typeof at.edit>[1], change: Parameters<typeof field>[2], mine: Parameters<typeof field>[2], ...named: string[]): Row => ({ view, path: 'profile/fields', type: member => at.edit(member, typed), press: own.pressField, theirs: account => field(account, name, change), held: account => Object.fromEntries(Object.keys(mine).map(key => [key, account.fields[name]![key as 'shown']])), mine, named: holdsNow(...named) });
const far = ({ glow }: On) => { glow.catalog.location.distance_choices = [{ id: 'anywhere', label: 'Anywhere' }, { id: 'near', label: 'Near' }, { id: 'far', label: 'Far' }]; };
const ROWS: Record<string, Row> = {
  'the name': { view: 'name', path: 'profile', type: member => at.edit(member, { name: 'Mine' }), press: own.pressName, theirs: account => profile(account, { display_name: 'Theirs' }), held: account => account.profile!.display_name, mine: 'Mine', named: holdsNow('Theirs') },
  'the words about oneself': { view: 'words', path: 'profile', type: member => at.edit(member, { summary: 'Mine.' }), press: own.pressWords, theirs: account => profile(account, { summary: 'Theirs.' }), held: account => account.profile!.summary, mine: 'Mine.', named: holdsNow('Theirs') },
  'own words': fields('field_gender', 'gender', { words: 'mine' }, { own_words: 'theirs' }, { own_words: 'mine' }, 'Label of woman', OWN.holds_words('theirs')), 'an answer': fields('field_orientation', 'orientation', { orientation: ['bisexual'] }, { value_ids: ['straight'] }, { value_ids: ['bisexual'] }, 'Label of straight'),
  'the switch': { ...fields('field_relationship_status', 'relationship_status', { shows: true }, { shown: false }, { shown: true }, 'Label of single', OWN.holds_not_shown) },
  'what they are looking for': { view: 'field_looking_for', path: 'profile/fields', type: member => own.chooseKind(member, 'friendship'), press: own.pressKinds, theirs: account => field(account, 'looking_for', { value_ids: ['friendship'] }), held: account => account.fields.looking_for!.value_ids, mine: [ROMANCE, 'friendship'], named: holdsNow('Label of friendship') },
  'a set': { view: 'see_relationship_status', path: 'profile/preferences', type: member => own.chooseSet(member, 'single'), press: own.pressSet, theirs: account => showMe(account, 'relationship_status', 'separated-or-divorcing'), held: account => account.sets.relationship_status, mine: ['single'], named: holdsNow('Label of separated-or-divorcing') },
  'the youngest age': { view: 'see_ages', path: 'profile/filters', type: member => at.edit(member, { from: '30' }), press: own.pressAges, theirs: account => { account.preferences.minimum_age = 40; account.preferences.version += 1; }, held: account => account.preferences.minimum_age, mine: 30, named: holdsNow(OWN.held_ages(40, null)) },
  'the distance': { view: 'see_distance', path: 'profile/filters', type: member => at.edit(member, { distance: 'near' }), press: own.pressDistance, theirs: account => { account.preferences.distance_choice = 'far'; account.preferences.version += 1; }, held: account => account.preferences.distance_choice, mine: 'near', named: holdsNow('Far') },
};
const begins = async (row: Row) => { const world = await atHome(); far(world); await world.member.refresh(); await opens(world, row.view); row.type(world.member); return world; };
for (const [what, row] of Object.entries(ROWS)) {
  test(`F7, ${what}: a lost command is over once its page has named what Glow holds: the next press saves`, async () => {
    const world = await begins(row), { member, account } = world; world.lose(row.path); await button(member, row.press); assert.equal(text(member), OWN.unknown); world.answers(); row.theirs(account); await front(world); await member.read(...at.SHOWS[row.view]!);
    await button(member, row.press); assert.deepEqual([page(member), text(member)], [row.view, `${OWN.changed} ${row.named}`]); await button(member, row.press); assert.deepEqual([page(member), text(member), row.held(account)], ['own', null, row.mine]);
  });
  test(`F7, ${what}: it is over too once its page has closed with all of it held as asked, by a press that finds it so and by the reading after the lost answer: the same asked for later, after another phone's change, is a new one, and is saved at once`, async () => {
    // Only what can move who sees the profile is read again by itself after such an answer.
    for (const how of ['a press', ...(['profile/preferences', 'profile/filters'].includes(row.path) ? [] : ['the reading'])]) {
      const world = await begins(row), { member, account } = world; world.lose(row.path, how === 'a press'); await button(member, row.press); if (how === 'a press') { assert.equal(text(member), OWN.unknown); world.answers(); await member.refresh(); await member.read(...at.SHOWS[row.view]!); await button(member, row.press); } assert.deepEqual([page(member), row.held(account)], ['own', row.mine], how); world.answers();
      row.theirs(account); await member.refresh(); await opens(world, row.view); row.type(member); if (what === 'what they are looking for') at.edit(member, { kinds: [ROMANCE, 'friendship'] }); if (what === 'a set') at.edit(member, { accepts: ['single'] }); await button(member, row.press); assert.deepEqual([page(member), text(member), row.held(account)], ['own', null, row.mine], how);
    }
  });
}
test('F7: a consent that is taken back, or given by itself, and a pause: the same, once the page has closed or says what holds', async () => {
  const again = async (what: string, world: On, open: () => Promise<void>, press: (member: Member) => Promise<void>, path: string, theirs: () => void, is: () => boolean) => { const { member } = world; await open(); world.lose(path, false); await press(member); assert.equal(is(), true, `${what}: it took effect`); world.answers(); if (member.doubts('sensitive')) { await member.read('sensitive'); await press(member); } const sent = names(world).length; theirs(); await member.refresh(); await member.read('sensitive'); while (page(member) !== 'own') at.back(member); assert.equal(is(), false); await open(); await press(member); assert.deepEqual([is(), member.getSeen().way.said?.kind === 'error', names(world).length - sent], [true, false, 1], `${what}: ${text(member)}`); };
  const one = await atHome(); await again('the onboarding consent', one, async () => { await opens(one, 'your_consent'); at.openSheet(one.member, 'withdraw'); }, at.pressWithdraw, 'consent', () => decides(one, 'consent', 'accepted'), () => one.account.consent!.state === 'withdrawn');
  const two = await atHome(); await again('the private consent', two, async () => { await opens(two, 'private_consent'); at.openSheet(two.member, 'withdraw_private'); }, own.pressWithdrawPrivate, 'consent/sensitive', () => decides(two, 'sensitive', 'accepted'), () => two.account.sensitive!.state === 'withdrawn');
  const three = await atHome(); await again('the pause', three, async () => at.openSheet(three.member, 'pause'), at.pressPause, 'profile/visibility', () => profile(three.account, { visibility: 'visible' }), () => three.account.profile!.visibility === 'paused');
  const four = await atHome({ answered: false }); await again('the private consent, given', four, async () => { await opens(four, 'field_orientation'); at.tickPrivate(four.member); }, member => button(member, own.pressGivePrivate), 'consent/sensitive', () => decides(four, 'sensitive', 'withdrawn'), () => four.account.sensitive?.state === 'accepted');
});

// -- M3 ----------------------------------------------------------------------------------------------

test('M3: after `stale_version` the name and the words about oneself count each by itself, and so do the ages and the distance: the first press saves, beside what another phone has changed', async () => {
  const filters = (account: Account, change: object) => { Object.assign(account.preferences, change); account.preferences.version += 1; };
  for (const [name, theirs, stays] of [['the name', account => profile(account, { summary: 'Theirs.' }), account => account.profile!.summary === 'Theirs.'], ['the words about oneself', account => profile(account, { display_name: 'Theirs' }), account => account.profile!.display_name === 'Theirs'], ['the youngest age', account => filters(account, { distance_choice: 'far' }), account => account.preferences.distance_choice === 'far'], ['the distance', account => filters(account, { minimum_age: 25, maximum_age: 60 }), account => account.preferences.minimum_age === 25 && account.preferences.maximum_age === 60]] as [string, (account: Account) => void, (account: Account) => boolean][]) {
    const row = ROWS[name]!, world = await begins(row), { member, account } = world, start = names(world).length; theirs(account); await button(member, row.press); assert.deepEqual([page(member), text(member), names(world).length - start, row.held(account), stays(account)], ['own', null, 2, row.mine, true], name);
  }
});

// -- M4 ----------------------------------------------------------------------------------------------

for (const [what, thing, press, view] of [['the onboarding consent', 'consent', at.pressGive, 'your_consent'], ['the private consent', 'sensitive', own.pressGivePrivate, 'private_consent']] as const) test(`M4, ${what}: its tick is over by the save's own turn, since it was given, or given and taken back, on another phone: nothing goes out`, async () => {
  for (const taken of [false, true]) {
    const world = await atHome(), { member, account } = world; decides(world, thing, 'withdrawn'); if (thing === 'sensitive') for (const name of ['orientation', 'relationship_status'] as const) field(account, name, { value_ids: [NOT_STATED] }); await member.refresh(); await member.read('sensitive'); await opens(world, thing === 'consent' ? view : 'field_orientation'); assert.equal(page(member), view); (thing === 'consent' ? at.tick : at.tickPrivate)(member);
    decides(world, thing, 'accepted'); if (taken) decides(world, thing, 'withdrawn'); const { version } = account[thing]!, start = names(world).length, reading = member.read(thing, 'catalog'); await button(member, press); await reading;
    assert.deepEqual([names(world).length, account[thing]!.version], [start, version], `${taken}`); if (taken) assert.deepEqual([page(member), text(member), emptied(member.getSeen(), thing === 'consent' ? 'agreed' : 'agreed_private')], [view, WORDS.consent_emptied, true]); else assert.equal(page(member), thing === 'consent' ? 'own' : 'field_orientation');
  }
});
