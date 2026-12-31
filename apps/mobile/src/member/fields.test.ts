import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { shownName } from '../areas/names.ts';
import type { OwnIntent } from '../api/glow-api.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, NOT_STATED, ROMANCE, type Field } from './held.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { sayMoment } from './typed.ts';
import { holdsNow, names, on, page, PHOTO, text, type Member } from './walking.ts';
import { emptied, type View } from './way.ts';

/** The profile field by field, the consent for the two private ones, the page that offers the rest, and whom the member wants to see (AC2's brief, D11, D12 and D17; the interface standard, 4.7, 12.2 and 12.3). */
type On = Awaited<ReturnType<typeof on>>;
const PRIVATE = 'consent.sensitive_profile.v1', UNTIL = '2027-01-26T10:00:00Z';
/** Somebody whose profile shows, on their own page. With `answered` both private questions have an answer. */
const home = async ({ answered = true, answer = ROMANCE }: { answered?: boolean; answer?: string } = {}) => { const world = await on('photo', { skip: !answered, answer }), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); at.leaveReady(member); return world; };
const opens = async ({ member }: Pick<On, 'member'>, view: View) => { at.openPage(member, view); await member.read(...at.SHOWS[page(member)] ?? []); };
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const last = ({ intents }: On) => intents().at(-1) as OwnIntent & Record<string, unknown>;
const field = (account: Account, name: Field, change: Partial<NonNullable<Account['fields'][Field]>>) => { const was = account.fields[name] ?? { version: 0, value_ids: [], own_words: null, shown: false, choose_again: false }; account.fields[name] = { ...was, version: was.version + 1, ...change }; };
const set = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };

// -- Your profile ---------------------------------------------------------------------------------

test('each field has a row with its value and whether others see it; the area without its ending; a field whose list is empty has none', async () => {
  const { member, account, glow } = await home(); field(account, 'relationship_status', { shown: true }); await member.read('fields'); const rows = () => Object.fromEntries(own.profileRows(member.getSeen(), shownName).map(({ label, line }) => [label, line]));
  assert.deepEqual(rows(), { Name: 'Made Up', 'A few words about you': 'Not added', 'Looking for': `Label of ${ROMANCE}. Always shown.`, Gender: 'Label of woman. Not shown.', 'Sexual orientation': 'Label of queer. Not shown.', 'Relationship status': 'Label of single. Shown.', 'Home area': 'Area 35620', 'Birth details': 'Private. Never shown.' });
  assert.equal(shownName('Portland-South Portland, ME Metro Area'), 'Portland-South Portland, ME');
  field(account, 'orientation', { value_ids: [NOT_STATED], shown: false }); glow.catalog.relationship_status.values = []; await member.read('fields', 'catalog'); assert.deepEqual([rows()['Sexual orientation'], 'Relationship status' in rows()], ['Not answered', false]);
});
test('the name and the words about oneself go in one command, and each page sends the other as it is held; the words can be emptied, and are at most 500 characters', async () => {
  const world = await home(), { member, account } = world; await opens(world, 'words'); at.edit(member, { summary: '  A few words.  ' }); await own.pressWords(member); assert.deepEqual([page(member), account.profile!.summary, account.profile!.display_name], ['own', 'A few words.', 'Made Up']);
  await opens(world, 'name'); at.edit(member, { name: 'Another' }); await own.pressName(member); assert.deepEqual([account.profile!.display_name, account.profile!.summary], ['Another', 'A few words.']);
  await opens(world, 'words'); const start = names(world).length; at.edit(member, { summary: 'x'.repeat(501) }); await own.pressWords(member); assert.deepEqual([text(member), names(world).length], [OWN.words_long, start]); at.edit(member, { summary: 'x'.repeat(500) }); await own.pressWords(member); assert.equal(account.profile!.summary.length, 500);
  await opens(world, 'words'); at.edit(member, { summary: ' ' }); await own.pressWords(member); assert.deepEqual([page(member), account.profile!.summary], ['own', '']);
  await opens(world, 'name'); at.edit(member, { name: ' ' }); await own.pressName(member); assert.equal(text(member), OWN.name_missing); at.edit(member, { name: 'Another' }); const sent = names(world).length; await own.pressName(member); assert.deepEqual([page(member), names(world).length], ['own', sent], 'the very same is no save');
  // Another phone has changed the name while the words were typed: each counts by itself, so the first press saves the words, beside that name.
  await opens(world, 'words'); at.edit(member, { summary: 'New words.' }); account.profile!.display_name = 'From Elsewhere'; account.profile!.version += 1; await own.pressWords(member);
  assert.deepEqual([page(member), account.profile!.display_name, account.profile!.summary], ['own', 'From Elsewhere', 'New words.']);
});

test('an answer that was not chosen here goes as it is held when the command is made: one of the other phone that comes in while own words or the switch wait for their turn is named first, and the next press saves beside it', async () => {
  for (const typed of [{ words: 'mine' }, { shows: true }]) { const world = await home(), { member, account } = world; await opens(world, 'field_gender'); at.edit(member, typed); field(account, 'gender', { value_ids: ['non-binary'] }); void member.read('fields'); await own.pressField(member); assert.deepEqual([page(member), text(member)?.startsWith(`${OWN.changed} Glow holds this now: Label of non-binary`), account.fields.gender!.value_ids, account.fields.gender!.own_words, account.fields.gender!.shown], ['field_gender', true, ['non-binary'], null, false]); await own.pressField(member); const { value_ids, own_words, shown } = account.fields.gender!; assert.deepEqual([page(member), value_ids, own_words, shown], ['own', ['non-binary'], typed.words ?? null, typed.shows ?? false]); }
});
test('what a page does not show goes as it is held when the command is made: a name, or ages, of the other phone that come in while the save waits for its turn are not written over', async () => {
  const world = await home(), { member, account, glow } = world; glow.catalog.location.distance_choices.push({ id: 'fifty', label: '50 miles' }); await member.read('catalog');
  await opens(world, 'words'); at.edit(member, { summary: 'Mine' }); account.profile!.display_name = 'From Elsewhere'; account.profile!.version += 1; void member.read('profile'); await own.pressWords(member); assert.deepEqual([page(member), account.profile!.display_name, account.profile!.summary], ['own', 'From Elsewhere', 'Mine']);
  await opens(world, 'see_distance'); at.edit(member, { distance: 'fifty' }); account.preferences.minimum_age = 33; account.preferences.maximum_age = 44; account.preferences.version += 1; void member.read('filters'); await own.pressDistance(member); assert.deepEqual([page(member), account.preferences.minimum_age, account.preferences.maximum_age, account.preferences.distance_choice], ['own', 33, 44, 'fifty']);
});

// -- One field --------------------------------------------------------------------------------------

test('a save gives the answer, and own words and the switch only where the person touched them: the switch of another phone is never turned on again by a save of own words', async () => {
  const world = await home(), { member, account } = world; field(account, 'gender', { shown: true, own_words: 'she and her' }); await member.read('fields'); await opens(world, 'field_gender');
  at.edit(member, { gender: ['man'] }); await own.pressField(member); assert.deepEqual([page(member), account.fields.gender!.value_ids, account.fields.gender!.own_words, account.fields.gender!.shown], ['own', ['man'], 'she and her', true]);
  await opens(world, 'field_gender'); at.edit(member, { words: 'other words' }); field(account, 'gender', { shown: false }); await own.pressField(member); assert.deepEqual([page(member), account.fields.gender!.own_words, account.fields.gender!.shown], ['field_gender', 'she and her', false]); await own.pressField(member);
  assert.deepEqual([page(member), account.fields.gender!.own_words, account.fields.gender!.shown, last(world).shown], ['own', 'other words', false, false]);
  // The same where the app has read it before the press.
  field(account, 'gender', { shown: true }); await member.read('fields'); await opens(world, 'field_gender'); at.edit(member, { words: 'third words' }); field(account, 'gender', { shown: false }); await front(world); await own.pressField(member); assert.equal(account.fields.gender!.shown, false);
  await opens(world, 'field_gender'); at.edit(member, { words: '' }); await own.pressField(member); assert.equal(account.fields.gender!.own_words, null); await opens(world, 'field_gender'); at.edit(member, { words: 'y'.repeat(41) }); const start = names(world).length; await own.pressField(member); assert.deepEqual([text(member), names(world).length], [OWN.own_words_long, start]);
});
test('a switch that was turned off and never saved stands as Glow holds it once the page opens again', async () => {
  const world = await home(), { member, account } = world; field(account, 'gender', { shown: true }); await member.read('fields'); await opens(world, 'field_gender'); at.edit(member, { shows: false, words: 'typed', gender: ['man'] }); assert.equal(own.chosenField(member.getSeen(), 'gender').shows, false);
  at.back(member); await opens(world, 'field_gender'); const { shows, words, values } = own.chosenField(member.getSeen(), 'gender'); assert.deepEqual([shows, words, values, account.fields.gender!.shown], [true, '', ['woman'], true]);
});
test('nothing is said of the limit until one change is left; with none the answer is text with the day and time, and own words and the switch can still be saved', async () => {
  const world = await home(), { member, account } = world, now = () => { const { until, last: one } = own.chosenField(member.getSeen(), 'gender'); return [until, one]; }; await opens(world, 'field_gender'); assert.deepEqual(now(), [null, false]);
  account.limits.gender = { changes_left: 1, next_change_at: null }; await member.read('limits'); assert.deepEqual(now(), [null, true]); at.edit(member, { gender: ['man'] }); await own.pressField(member); await opens(world, 'field_gender'); assert.deepEqual(now(), [UNTIL, false]);
  at.edit(member, { gender: ['woman'], words: 'mine', shows: true }); assert.deepEqual(own.chosenField(member.getSeen(), 'gender').values, ['man']); await own.pressField(member); const { value_ids, own_words, shown } = account.fields.gender!; assert.deepEqual([page(member), value_ids, own_words, shown], ['own', ['man'], 'mine', true]);
});
test('a refusal for the limit shows the server\'s new number: the answer stands as text by then, and the line says when the next change is possible', async () => {
  const world = await home(), { member, account } = world; await opens(world, 'field_gender'); at.edit(member, { gender: ['man'] }); account.limits.gender = { changes_left: 0, next_change_at: UNTIL }; await own.pressField(member);
  assert.deepEqual([page(member), text(member), own.chosenField(member.getSeen(), 'gender').until, own.chosenField(member.getSeen(), 'gender').values], ['field_gender', `${OWN.no_change_now} ${WORDS.again_from(sayMoment(UNTIL))}`, UNTIL, ['woman']]);
});
test('a private question that is left alone sends nothing, and "not stated" goes out only where an answer is taken back; the switch alone, with nothing to show, asks for something to show first, and own words alone are saved at orientation', async () => {
  const world = await home({ answered: false }), { member, account } = world; account.sensitive = { version: 1, state: 'accepted', policy_version: PRIVATE }; await member.read('sensitive'); const start = names(world).length;
  for (const view of ['field_orientation', 'field_relationship_status'] as const) { await opens(world, view); assert.equal(page(member), view); await own.pressField(member); assert.deepEqual([page(member), text(member), names(world).length], ['own', null, start]); await opens(world, view); at.edit(member, { shows: true }); await own.pressField(member); assert.deepEqual([page(member), text(member), names(world).length], [view, view === 'field_orientation' ? OWN.nothing_to_show : OWN.nothing_to_show_status, start]); at.back(member); }
  await opens(world, 'field_orientation'); at.edit(member, { orientation: null }); await own.pressField(member); assert.deepEqual([page(member), names(world).length], ['own', start]);
  await opens(world, 'field_orientation'); at.edit(member, { words: 'alone' }); await own.pressField(member); assert.deepEqual([page(member), account.fields.orientation!.value_ids, account.fields.orientation!.own_words, account.fields.orientation!.shown], ['own', [NOT_STATED], 'alone', false]);
  await opens(world, 'field_orientation'); at.edit(member, { orientation: ['queer'], words: 'mine', shows: true }); await own.pressField(member); assert.deepEqual([account.fields.orientation!.value_ids, account.fields.orientation!.shown], [['queer'], true]);
  await opens(world, 'field_orientation'); at.edit(member, { orientation: null }); assert.equal(own.wordsStillShow(member.getSeen(), 'orientation'), true); at.edit(member, { shows: false }); assert.equal(own.wordsStillShow(member.getSeen(), 'orientation'), false); await own.pressField(member); assert.deepEqual([account.fields.orientation!.value_ids, account.fields.orientation!.shown], [[NOT_STATED], false]);
});
test('an answer that Glow stops offering while its page is open is named, and nothing is sent for it; one that is held and retired is asked for anew', async () => {
  const world = await home(), { member, glow } = world; await opens(world, 'field_gender'); at.edit(member, { gender: ['man'] }); const start = names(world).length; glow.catalog.gender.retired_values.push(...glow.catalog.gender.values.splice(1, 1)); glow.catalog.policy_version = 'catalog-2'; await member.read('catalog'); await own.pressField(member); assert.deepEqual([text(member), names(world).length], [OWN.gone, start]);
  at.back(member); glow.catalog.gender.retired_values.push(...glow.catalog.gender.values.splice(0, 1)); glow.catalog.policy_version = 'catalog-3'; await member.read('catalog', 'fields'); await opens(world, 'field_gender'); await own.pressField(member); assert.deepEqual([text(member), names(world).length], [OWN.choose_again, start]);
  at.edit(member, { gender: ['non-binary'] }); await own.pressField(member); assert.equal(page(member), 'own');
});

test('a private answer that Glow no longer offers is not taken back by a save that never touched it: the page asks for one anew, and only "Not answered", chosen there, takes it back', async () => {
  for (const touch of [undefined, { words: 'mine' }, { shows: true }]) {
    const world = await home(), { member, account, glow } = world; glow.catalog.orientation.retired_values.push(...glow.catalog.orientation.values.splice(2, 1)); glow.catalog.policy_version = 'catalog-2'; await member.read('catalog', 'fields'); await opens(world, 'field_orientation'); const start = names(world).length; if (touch) at.edit(member, touch);
    assert.equal(own.chosenField(member.getSeen(), 'orientation').again, true); await own.pressField(member); assert.deepEqual([page(member), text(member), names(world).length, account.fields.orientation!.value_ids], ['field_orientation', OWN.choose_again, start, ['queer']]);
    at.edit(member, { orientation: null }); await own.pressField(member); assert.deepEqual([page(member), account.fields.orientation!.value_ids], ['own', [NOT_STATED]]);
  }
});

// -- What they are looking for ----------------------------------------------------------------------

test('what they are looking for: the first answer keeps its place, a new one goes after it, the finer ones go with their own, and at least one stays; the set that follows the answers goes with them', async () => {
  const world = await home(), { member, account } = world; await opens(world, 'field_looking_for'); own.chooseKind(member, 'friendship'); own.chooseKind(member, 'long-term'); assert.deepEqual([own.chosenKinds(member.getSeen()), own.firstKind(member.getSeen())], [[ROMANCE, 'friendship', 'long-term'], ROMANCE]);
  await own.pressKinds(member); assert.deepEqual([page(member), account.fields.looking_for!.value_ids, account.preferences.follows, account.sets.looking_for], ['own', [ROMANCE, 'friendship', 'long-term'], true, [ROMANCE, 'friendship', 'long-term']]);
  await opens(world, 'field_looking_for'); own.chooseKind(member, ROMANCE); assert.deepEqual([own.chosenKinds(member.getSeen()), own.firstKind(member.getSeen())], [['friendship'], 'friendship']); own.chooseKind(member, 'friendship'); const start = names(world).length; await own.pressKinds(member); assert.deepEqual([text(member), names(world).length], [WORDS.keep_one, start]);
  at.back(member); await opens(world, 'field_looking_for'); await own.pressKinds(member); assert.deepEqual([page(member), names(world).length], ['own', start], 'the very same is no save');
});

// -- The consent for the two private fields ----------------------------------------------------------

const PRIVATELY = ['field_orientation', 'field_relationship_status', 'see_orientation', 'see_relationship_status'] as const;
test('without the consent, or with one for an older text, each of the two fields and of their sets opens its page first; it goes out by itself, and the page that they came for opens then', async () => {
  for (const older of [false, true]) for (const view of PRIVATELY) {
    const world = await home({ answered: older }), { member, account, glow } = world; if (older) { glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' }; await member.read('catalog', 'sensitive'); } const start = names(world).length;
    await opens(world, view); assert.equal(page(member), 'private_consent'); await own.pressGivePrivate(member); assert.deepEqual([page(member), text(member), names(world).length], ['private_consent', WORDS.consent_missing, start]);
    at.back(member); assert.equal(page(member), 'own'); await opens(world, view); assert.equal(at.agreedPrivately(member.getSeen()), false, 'a tick that was not saved is forgotten'); at.tickPrivate(member); await own.pressGivePrivate(member);
    assert.deepEqual([page(member), text(member), names(world).slice(start), account.sensitive!.state, account.sensitive!.policy_version], [view, null, ['sensitive_consent'], 'accepted', older ? 'consent.sensitive_profile.v2' : PRIVATE]); at.back(member); assert.equal(page(member), 'own');
  }
});
test('while its page is open the consent goes or has a new text: nothing of the field goes out, its page comes first, and what was typed is there when it leads back', async () => {
  for (const [view, press, type] of [['field_orientation', own.pressField, (member: Member) => at.edit(member, { orientation: ['bisexual'] })], ['see_orientation', own.pressSet, (member: Member) => own.chooseSet(member, 'bisexual')]] as const) for (const read of [true, false]) {
    const world = await home(), { member, account } = world; await opens(world, view); type(member); account.sensitive = { version: 2, state: 'withdrawn', policy_version: PRIVATE }; if (read) await member.read('sensitive'); const start = names(world).length; await press(member); if (page(member) === view) await press(member);
    assert.deepEqual([page(member), account.fields.orientation!.value_ids, account.sets.orientation], ['private_consent', ['queer'], [ALL]]); assert.ok(names(world).length - start <= (read ? 0 : 1)); at.tickPrivate(member); await own.pressGivePrivate(member); assert.equal(page(member), view); await press(member);
    assert.deepEqual([page(member), view === 'field_orientation' ? account.fields.orientation!.value_ids : account.sets.orientation], ['own', ['bisexual']]);
  }
});
test('a consent that is read as taken back only in the save\'s own turn holds the answer and the set back all the same', async () => {
  for (const [view, press, type] of [['field_orientation', own.pressField, (member: Member) => at.edit(member, { orientation: ['bisexual'] })], ['see_orientation', own.pressSet, (member: Member) => own.chooseSet(member, 'bisexual')]] as const) {
    const world = await home(), { member, account } = world; await opens(world, view); type(member); account.sensitive = { version: 2, state: 'withdrawn', policy_version: PRIVATE }; const start = names(world).length; void member.read('sensitive'); await press(member);
    assert.deepEqual([page(member), names(world).length], ['private_consent', start], view);
  }
});
test('its tick stands for the consent as it stood then, also in the save\'s own turn', async () => {
  const world = await home({ answered: false }), { member, account, client } = world; await opens(world, 'field_orientation'); at.tickPrivate(member); account.sensitive = { version: 1, state: 'accepted', policy_version: PRIVATE }; account.sensitive = { version: 2, state: 'withdrawn', policy_version: PRIVATE };
  client.account.away(); void client.account.front(); await own.pressGivePrivate(member); assert.deepEqual([page(member), text(member), account.sensitive.version, emptied(member.getSeen(), 'agreed_private')], ['private_consent', WORDS.consent_emptied, 2, true]);
});
test('taking it back says all that it removes, and names each of the two that could not be answered again before its day; then "Your profile." says what was removed', async () => {
  const world = await home(), { member, account } = world; await opens(world, 'field_orientation'); assert.deepEqual(own.whatWithdrawingRemoves(member.getSeen()), { text: WORDS.withdraw_private, limits: [] });
  account.limits.orientation = account.limits.relationship_status = { changes_left: 0, next_change_at: UNTIL }; await member.read('limits'); assert.deepEqual(own.whatWithdrawingRemoves(member.getSeen()).limits, [WORDS.no_change_until('sexual orientation', sayMoment(UNTIL)), WORDS.no_change_until('relationship status', sayMoment(UNTIL))]);
  assert.deepEqual(own.whatWithdrawingRemoves({ held: { ...member.getSeen().held, limits: undefined as never } }).limits, [OWN.changes_unknown]);
  set(account, 'orientation', 'queer'); at.openSheet(member, 'withdraw_private'); await own.pressWithdrawPrivate(member); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.kind, last(world).policy_version, last(world).decision], ['profile', WORDS.private_gone, 'success', PRIVATE, 'withdrawn']);
  assert.deepEqual([account.fields.orientation!.value_ids, account.fields.relationship_status!.value_ids, account.sets.orientation, own.profileRows(member.getSeen(), shownName).filter(({ line }) => line === WORDS.not_answered).length], [[NOT_STATED], [NOT_STATED], [ALL], 2]); at.back(member); assert.equal(page(member), 'own');
  await opens(world, 'field_orientation'); assert.deepEqual([page(member), emptied(member.getSeen(), 'agreed_private')], ['private_consent', false]);
});
test('under a new text it is the one that was given that is taken back, by its own version, and not the one that the lists have by now', async () => {
  const world = await home(), { member, account, glow } = world; await opens(world, 'field_orientation'); glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' }; await member.read('catalog'); at.openSheet(member, 'withdraw_private'); await own.pressWithdrawPrivate(member);
  assert.deepEqual([member.getSeen().held.catalog!.consents.sensitive_profile.policy_version, last(world).policy_version, account.sensitive!.state, page(member)], ['consent.sensitive_profile.v2', PRIVATE, 'withdrawn', 'profile']);
});
test('its version is the held one\'s, also under a new text and where the lists cannot be read; refused, the consent still stands, where that was read; after an answer that does not tell the sheet stays, and the same command goes again', async () => {
  const world = await home(), { member, glow } = world; await opens(world, 'field_orientation'); glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' }; await member.read('catalog'); at.openSheet(member, 'withdraw_private');
  world.server.upset('consent/sensitive', ANSWERS.error(409, 'state_conflict')); await own.pressWithdrawPrivate(member); assert.deepEqual([page(member), member.getSeen().way.sheet, text(member)], ['field_orientation', 'withdraw_private', WORDS.consent_stands]);
  world.meddle.on = method => method === 'GET' ? 'never' : ANSWERS.error(409, 'state_conflict'); await own.pressWithdrawPrivate(member); assert.equal(text(member), WORDS.saved_unknown); world.answers();
  world.lose('consent/sensitive'); await own.pressWithdrawPrivate(member); assert.deepEqual([member.getSeen().way.sheet, text(member)], ['withdraw_private', WORDS.saved_unknown]); world.answers(); await own.pressWithdrawPrivate(member);
  assert.deepEqual([page(member), text(member), world.sent().at(-1) === world.sent().at(-2), last(world).policy_version], ['profile', WORDS.private_gone, true, PRIVATE]);
});

// -- The page that offers the rest ------------------------------------------------------------------

test('the page that comes once offers each thing only where it applies, opens its page, and comes back with "Added"; the profile that then stops being ready leads to their own page', async () => {
  const begin = async (skip: boolean, answer = ROMANCE) => { const world = await on('photo', { skip, answer }), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); assert.equal(page(member), 'ready'); return world; }, rows = (member: Member) => own.offers(member.getSeen()).map(({ label, line }) => [label, line]);
  const world = await begin(true), { member, account, glow } = world; assert.deepEqual(rows(member), [[WORDS.few_words, WORDS.words_show], [WORDS.another_kind, WORDS.another_kind_text], [WORDS.the_relationship, WORDS.the_relationship_text], [WORDS.two_questions, WORDS.two_questions_text]]);
  assert.deepEqual([rows((await begin(false)).member).length, rows((await begin(true, 'friendship')).member).length], [3, 2]);
  await opens(world, 'words'); at.edit(member, { summary: 'Some words.' }); await own.pressWords(member); assert.deepEqual([page(member), rows(member)[0]], ['ready', [WORDS.few_words, WORDS.added]]);
  await opens(world, 'field_looking_for'); own.chooseKind(member, 'casual'); own.chooseKind(member, 'friendship'); await own.pressKinds(member); assert.deepEqual([page(member), rows(member).map(([, line]) => line)], ['ready', [WORDS.added, WORDS.added, WORDS.added, WORDS.two_questions_text]]);
  await opens(world, 'private_questions'); at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); await at.pressPrivate(member); assert.deepEqual([page(member), rows(member).at(-1), account.fields.orientation!.value_ids], ['ready', [WORDS.two_questions, WORDS.added], ['queer']]);
  glow.catalog.location.distance_choices.push({ id: 'fifty', label: '50 miles' }); await member.read('catalog'); await opens(world, 'see_distance'); at.edit(member, { distance: 'fifty' }); await own.pressDistance(member); assert.deepEqual([page(member), rows(member).at(-1), account.preferences.distance_choice], ['ready', [WORDS.distance, WORDS.added], 'fifty']);
  await opens(world, 'words'); at.back(member); assert.equal(page(member), 'ready'); await opens(world, 'words'); account.photos = []; account.recompute(glow.catalog); await member.refresh(); assert.equal(page(member), 'words'); at.back(member); assert.equal(page(member), 'own');
});

// -- Whom they want to see --------------------------------------------------------------------------

const SETS: Field[] = ['gender', 'orientation', 'looking_for', 'relationship_status'], VALUE: Record<Field, string> = { gender: 'man', orientation: 'queer', looking_for: 'friendship', relationship_status: 'single' };
test('a save of one set changes that one: the other three go back as they are held, and "looking for" still goes with the answers, also where it is sent again by itself', async () => {
  for (const stale of [false, true]) for (const name of SETS) {
    const world = await home(), { member, account } = world; await opens(world, `see_${name}`); const was = structuredClone(account.sets); own.chooseSet(member, VALUE[name]); if (stale) { account.preferences.minimum_age = 33; account.preferences.version += 1; } const start = names(world).length; await own.pressSet(member);
    assert.deepEqual([page(member), text(member), names(world).length - start, account.sets], ['own', null, stale ? 2 : 1, { ...was, [name]: name === 'looking_for' ? [ROMANCE, 'friendship'] : [VALUE[name]] }], `${name}, ${stale}`); assert.equal(account.preferences.follows, name !== 'looking_for');
  }
  // Exactly their own answers: the two go together from then on.
  const world = await home(), { member, account } = world; await opens(world, 'see_looking_for'); own.chooseSet(member, ALL); await own.pressSet(member); assert.deepEqual([account.sets.looking_for, account.preferences.follows], [[ALL], false]); await opens(world, 'see_looking_for'); own.chooseSet(member, ROMANCE); await own.pressSet(member); assert.deepEqual([account.sets.looking_for, account.preferences.follows], [[ROMANCE], true]);
});
test('no set is empty, holds a value twice or has everyone beside another', async () => {
  const world = await home(), { member } = world; await opens(world, 'see_gender'); assert.deepEqual(own.chosenSet(member.getSeen(), 'gender'), [ALL]); own.chooseSet(member, ALL); const start = names(world).length; await own.pressSet(member); assert.deepEqual([text(member), names(world).length], [OWN.nobody_chosen, start]);
  own.chooseSet(member, 'man'); own.chooseSet(member, 'woman'); assert.deepEqual(own.chosenSet(member.getSeen(), 'gender'), ['man', 'woman']); at.edit(member, { accepts: ['man', 'man', ALL] }); assert.deepEqual(own.chosenSet(member.getSeen(), 'gender'), [ALL]); at.edit(member, { accepts: ['man', 'man'] }); assert.deepEqual(own.chosenSet(member.getSeen(), 'gender'), ['man']);
});
test('a held set that stands in the way of another save is named before anything goes out, in words of its own set, and can be ended there; one whose consent text is new can also be read and agreed to', async () => {
  const WAYS: Record<string, [(world: On) => void, 'not_narrowable' | 'retired_value' | 'consent']> = { 'its field may no longer be narrowed': [({ glow }) => { glow.catalog.orientation.narrowable = false; }, 'not_narrowable'], 'a retired value': [({ glow }) => { glow.catalog.orientation.retired_values.push(...glow.catalog.orientation.values.splice(2, 1)); }, 'retired_value'], 'a new consent text': [({ glow }) => { glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' }; }, 'consent'] };
  for (const [what, [does, why]] of Object.entries(WAYS)) for (const name of ['gender', 'looking_for'] as const) {
    const world = await home(), { member, account, glow } = world; set(account, 'orientation', 'queer'); does(world); glow.catalog.policy_version = 'catalog-2'; await member.refresh(); await opens(world, `see_${name}`); own.chooseSet(member, VALUE[name]); const start = names(world).length;
    assert.deepEqual(own.othersInTheWay(member.getSeen(), name).map(each => [each.field, each.why]), [['orientation', why]], what); await own.pressSet(member); assert.deepEqual([text(member), names(world).length], [OWN.in_the_way('orientation', why, name), start]); assert.equal(text(member)!.includes('Your genders'), name === 'gender');
    if (why === 'consent') { own.readTextFirst(member); assert.equal(page(member), 'private_consent'); at.tickPrivate(member); await own.pressGivePrivate(member); assert.equal(page(member), `see_${name}`); await own.pressSet(member); assert.deepEqual([page(member), account.sets.orientation], ['own', ['queer']], what); continue; }
    at.putBack(member, 'orientation'); assert.deepEqual(own.othersInTheWay(member.getSeen(), name), []); await own.pressSet(member); assert.deepEqual([page(member), account.sets.orientation], ['own', [ALL]], what);
  }
});
test('a field that may not be narrowed has no row, unless a narrower choice is held: then its page says so, and saves everyone', async () => {
  const world = await home(), { member, account, glow } = world, rows = () => own.preferenceRows(member.getSeen()).map(({ opens: view }) => view); assert.deepEqual(rows(), ['see_gender', 'see_ages', 'see_looking_for', 'see_orientation', 'see_relationship_status']);
  glow.catalog.gender.narrowable = glow.catalog.relationship_status.narrowable = false; glow.catalog.policy_version = 'catalog-2'; set(account, 'gender', 'man'); await member.read('catalog', 'preferences'); assert.deepEqual(rows(), ['see_gender', 'see_ages', 'see_looking_for', 'see_orientation']);
  await opens(world, 'see_gender'); assert.equal(own.onlyEveryone(member.getSeen(), 'gender'), true); own.chooseSet(member, 'man'); assert.deepEqual(own.chosenSet(member.getSeen(), 'gender'), [ALL]); await own.pressSet(member); assert.deepEqual([page(member), account.sets.gender, rows().includes('see_gender')], ['own', [ALL], false]);
});
test('the ages and the distance go in one command, and each page sends the other as it is held; the distance has a row only where there is more than one choice', async () => {
  const world = await home(), { member, account, glow } = world; await opens(world, 'see_ages'); at.edit(member, { from: '30', to: '20' }); await own.pressAges(member); assert.equal(text(member), OWN.ages_wrong); at.edit(member, { to: '' }); await own.pressAges(member); assert.deepEqual([page(member), account.preferences.minimum_age, account.preferences.maximum_age], ['own', 30, null]);
  assert.equal(own.preferenceRows(member.getSeen()).some(({ opens: view }) => view === 'see_distance'), false); glow.catalog.location.distance_choices.push({ id: 'fifty', label: '50 miles' }); glow.catalog.policy_version = 'catalog-2'; await member.read('catalog'); assert.equal(own.preferenceRows(member.getSeen()).at(-1)!.line, 'Anywhere');
  await opens(world, 'see_distance'); at.edit(member, { distance: 'fifty' }); await own.pressDistance(member); assert.deepEqual([page(member), account.preferences.distance_choice, account.preferences.minimum_age], ['own', 'fifty', 30]);
});

// -- D5, for each new thing that is saved -----------------------------------------------------------

type Row = Readonly<{ view: View; path: string; type: (member: Member) => void; press: (member: Member) => Promise<void>; /** What the other phone chooses. */ theirs: (account: Account) => void; names: string; held: (account: Account) => unknown; mine: unknown }>;
const ROWS: Record<string, Row> = {
  'the words about oneself': { view: 'words', path: 'profile', type: member => at.edit(member, { summary: 'Mine.' }), press: own.pressWords, theirs: account => { account.profile!.summary = 'Theirs.'; account.profile!.version += 1; }, names: 'Theirs', held: account => account.profile!.summary, mine: 'Mine.' },
  'the name on its own page': { view: 'name', path: 'profile', type: member => at.edit(member, { name: 'Mine' }), press: own.pressName, theirs: account => { account.profile!.display_name = 'Theirs'; account.profile!.version += 1; }, names: 'Theirs', held: account => account.profile!.display_name, mine: 'Mine' },
  'own words': { view: 'field_gender', path: 'profile/fields', type: member => at.edit(member, { words: 'mine' }), press: own.pressField, theirs: account => field(account, 'gender', { own_words: 'theirs' }), names: `Label of woman, ${OWN.holds_words('theirs')}`, held: account => account.fields.gender!.own_words, mine: 'mine' },
  'the switch': { view: 'field_relationship_status', path: 'profile/fields', type: member => { at.edit(member, { relationship_status: ['separated-or-divorcing'], shows: false }); }, press: own.pressField, theirs: account => field(account, 'relationship_status', { value_ids: ['single'], shown: true }), names: `Label of single, ${OWN.holds_shown}`, held: account => account.fields.relationship_status!.shown, mine: false },
  'an answer on its own page': { view: 'field_orientation', path: 'profile/fields', type: member => at.edit(member, { orientation: ['bisexual'] }), press: own.pressField, theirs: account => field(account, 'orientation', { value_ids: ['straight'] }), names: 'Label of straight', held: account => account.fields.orientation!.value_ids, mine: ['bisexual'] },
  'what they are looking for, on its own page': { view: 'field_looking_for', path: 'profile/fields', type: member => own.chooseKind(member, 'friendship'), press: own.pressKinds, theirs: account => field(account, 'looking_for', { value_ids: ['friendship'] }), names: 'Label of friendship', held: account => account.fields.looking_for!.value_ids, mine: [ROMANCE, 'friendship'] },
  'a set': { view: 'see_relationship_status', path: 'profile/preferences', type: member => own.chooseSet(member, 'single'), press: own.pressSet, theirs: account => set(account, 'relationship_status', 'separated-or-divorcing'), names: 'Label of separated-or-divorcing', held: account => account.sets.relationship_status, mine: ['single'] },
  'the ages on their own page': { view: 'see_ages', path: 'profile/filters', type: member => at.edit(member, { from: '30' }), press: own.pressAges, theirs: account => { account.preferences.minimum_age = 40; account.preferences.version += 1; }, names: 'ages from 40', held: account => account.preferences.minimum_age, mine: 30 },
};
for (const [name, { view, path, type, press, theirs, names: words, held, mine }] of Object.entries(ROWS)) {
  test(`${name}: a newer choice of the other phone, not read, read under what stands typed here, or read in the save's own turn, is named before it is written over; the next press saves the person's own`, async () => {
    for (const how of ['not read', 'read', 'in its own turn'] as const) {
      const world = await home(), { member, account, client } = world; await opens(world, view); type(member); theirs(account); const was = structuredClone(held(account)); if (how === 'read') await front(world); if (how === 'in its own turn') { client.account.away(); void client.account.front(); }
      await press(member); assert.deepEqual([page(member), text(member), held(account)], [view, `${OWN.changed} ${holdsNow(words)}`, was], how); await press(member); assert.deepEqual([page(member), text(member), held(account)], ['own', null, mine], how);
    }
  });
  test(`${name}: an answer that is lost keeps what was typed and the same command; one that was changed again since is named; the very same from the other phone stops nothing`, async () => {
    const lost = await home(), { member, account } = lost; await opens(lost, view); type(member); lost.lose(path); await press(member); assert.deepEqual([page(member), text(member)], [view, OWN.unknown]); lost.answers(); await press(member); assert.deepEqual([page(member), text(member), held(account)], ['own', null, mine]); assert.equal(lost.sent().at(-1) === lost.sent().at(-2), true);
    const again = await home(); await opens(again, view); type(again.member); again.lose(path); await press(again.member); again.answers(); theirs(again.account); await press(again.member); assert.deepEqual([page(again.member), text(again.member)], [view, `${OWN.changed} ${holdsNow(words)}`]); await press(again.member); assert.deepEqual([page(again.member), held(again.account)], ['own', mine]);
  });
}
test('the consent under its open sheet: one that was given anew elsewhere meanwhile is named first, and taken back by the next press', async () => {
  const world = await home(), { member, account, glow } = world; await opens(world, 'your_consent'); at.openSheet(member, 'withdraw'); glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; account.consent = { version: 3, state: 'accepted', policy_version: 'consent.onboarding.v2' }; account.recompute(glow.catalog); await front(world); const start = names(world).length;
  await at.pressWithdraw(member); assert.deepEqual([page(member), member.getSeen().way.sheet, text(member), names(world).length], ['your_consent', 'withdraw', OWN.newer_consent, start]); await at.pressWithdraw(member); assert.deepEqual([page(member), account.consent.state, last(world).policy_version], ['own', 'withdrawn', 'consent.onboarding.v2']);
});
test('a second press while one runs sends nothing, on each of these pages', async () => {
  for (const { view, type, press } of Object.values(ROWS)) { const world = await home(), { member } = world; await opens(world, view); type(member); const start = names(world).length; await Promise.all([press(member), press(member)]); assert.equal(names(world).length, start + 1, view); }
});
