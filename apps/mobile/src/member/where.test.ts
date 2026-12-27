import assert from 'node:assert/strict';
import test from 'node:test';
import type { MediaLifecycle, OwnBirthInput, OwnCompletion, OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { NOT_STATED, ROMANCE, type Held } from './held.ts';
import { catalog } from './testing.ts';
import { STEPS, whereIs } from './where.ts';

type Missing = OwnCompletion['missing'];
const ALL_OF_IT: Missing = ['consent', 'adult_check', 'profile_fields', 'area', 'photo', 'chart'];
const value = (...value_ids: string[]): OwnFieldValue => ({ version: value_ids.length ? 1 : 0, value_ids, own_words: null, shown: false, choose_again: false });
const fields = (looking_for: string[], gender: string[] = ['woman'], orientation = [NOT_STATED], relationship = [NOT_STATED]): Held['fields'] => ({ kind: 'own_profile_fields', policy_version: 'c', looking_for: value(...looking_for), gender: value(...gender), orientation: value(...orientation), relationship_status: value(...relationship) });
const start = (show_me_saved: boolean): Held['start'] => ({ kind: 'own_starting_point', version: 2, show_me_saved, looking_for_follows: true, priorities_from: null });
const birth = (resolution: OwnBirthInput['resolution']): Held['birth'] => ({ kind: 'birth_input', input_id: 'x', version: 1, mapping_version: null, resolution, input: { birth_date: '1994-03-02', local_time: '04:13:27', time_precision: 'known', place_label: 'Somewhere', timezone_name: null, timezone_provenance: null } });
const photos = (version: number, ...states: MediaLifecycle['state'][]): Held['photos'] => ({ kind: 'media_collection', version, items: states.map((state, at) => ({ kind: 'media', asset_id: `asset-${at}`, version: 1, state, approved_delivery_ref: null })) });
const consent = (state: 'required' | 'accepted' | 'withdrawn'): Held['consent'] => ({ kind: 'onboarding', version: 2, state, requirements: [], policy_version: 'v1' });
const completion = (missing: Missing, visibility: OwnCompletion['visibility'] = 'incomplete'): Held['completion'] => ({ kind: 'own_completion', visibility, missing });
/** Somebody whose sign-up is done, with everything there. */
const DONE: Held = { completion: completion([], 'visible'), photos: photos(5, 'approved'), consent: consent('accepted'), birth: birth('resolved'), fields: fields([ROMANCE]), start: start(true), catalog: catalog() };
const seen = (held: Held) => { const where = whereIs(held); return where && [where.opens, where.open?.page ?? null, where.open?.why ?? null, where.glows.join(' '), where.shown]; };
const without = (...missing: Missing) => ({ completion: completion(missing) });

test('a new person: the first step that is open, by what the server holds', () => {
  const NEW: Held = { ...DONE, completion: completion(ALL_OF_IT), photos: photos(1), consent: consent('required'), birth: null, fields: null, start: null };
  const rows: [Held, string, string | null][] = [
    [{}, 'age_and_consent', null], [without(...ALL_OF_IT.slice(1)), 'age_and_consent', null], [without('consent', ...ALL_OF_IT.slice(2)), 'age_and_consent', null],
    [without('profile_fields', 'area', 'photo', 'chart'), 'looking_for', null],
    [{ ...without('profile_fields', 'area', 'photo', 'chart'), fields: fields([], []), start: start(false) }, 'looking_for', null], // the profile was saved, and nothing after it
    [{ ...without('profile_fields', 'area', 'photo', 'chart'), fields: fields([ROMANCE], []), start: start(false) }, 'about_you', null],
    [{ ...without('area', 'photo', 'chart'), fields: fields([ROMANCE]), start: start(false) }, 'private_questions', null],
    [{ ...without('area', 'photo', 'chart'), fields: fields([ROMANCE], ['man'], ['queer']), start: start(false) }, 'whom_to_meet', null], // one of the two is enough
    [{ ...without('area', 'photo', 'chart'), fields: fields([ROMANCE], ['man'], [NOT_STATED], ['single']), start: start(false) }, 'whom_to_meet', null],
    [{ ...without('area', 'photo', 'chart'), fields: fields(['friendship']), start: start(false) }, 'whom_to_meet', null],
    [{ ...without('area', 'photo', 'chart'), fields: fields([ROMANCE]), start: start(true) }, 'birth', 'none'], // passed over, and asked no more
    ...(['missing', 'ambiguous', 'unsupported', 'unavailable'] as const).map((resolution): [Held, string, string] => [{ ...without('area', 'photo', 'chart'), fields: fields([ROMANCE]), start: start(true), birth: birth(resolution) }, 'birth', resolution]),
    [{ ...without('area', 'photo', 'chart'), fields: fields([ROMANCE]), start: start(true), birth: birth('pending') }, 'area', null],
    [{ ...without('photo', 'chart'), fields: fields([ROMANCE]), start: start(true), birth: birth('pending') }, 'photo', 'none'],
    [{ ...without('photo'), fields: fields([ROMANCE]), start: start(true), birth: birth('resolved') }, 'photo', 'none'],
  ];
  for (const [held, page, why] of rows) { const found = whereIs({ ...NEW, ...held })!; assert.deepEqual([found.opens, found.open, found.signUpOver, found.shown], [page, { page, number: STEPS[page as 'photo'], ...(why && { why }) }, false, 'not_shown'], JSON.stringify(held)); }
  assert.deepEqual(STEPS, { age_and_consent: 1, looking_for: 2, about_you: 3, private_questions: 3, whom_to_meet: 4, birth: 5, area: 6, photo: 7 });
});

test('once a first upload was asked for, each thing that is missing opens the member\'s own page, and the waiting page while only Glow\'s own work is left', () => {
  const rows: [string, Held, unknown[]][] = [
    ['nothing', {}, ['own', null, null, '', 'shown']],
    ['the photo is being checked', { ...without('photo'), photos: photos(3, 'quarantined') }, ['waiting', null, null, 'photo', 'not_shown']],
    ['and the chart', { ...without('photo', 'chart'), photos: photos(3, 'review_pending'), birth: birth('pending') }, ['waiting', null, null, 'photo chart', 'not_shown']],
    ['the only photo was removed', { ...without('photo'), photos: photos(6, 'removal_pending') }, ['own', 'photo', 'none', '', 'not_shown']],
    ['and is gone', { ...without('photo'), photos: photos(6) }, ['own', 'photo', 'none', '', 'not_shown']],
    ['it was not approved', { ...without('photo'), photos: photos(5, 'rejected') }, ['own', 'photo', 'rejected', '', 'not_shown']],
    ['it did not finish', { ...without('photo'), photos: photos(2, 'upload_pending') }, ['own', 'photo', 'unfinished', '', 'not_shown']],
    ['the last of two decides', { ...without('photo'), photos: photos(7, 'rejected', 'upload_pending') }, ['own', 'photo', 'unfinished', '', 'not_shown']],
    ['one was not approved, and another is being checked', { ...without('photo'), photos: photos(7, 'rejected', 'quarantined') }, ['waiting', null, null, 'photo', 'not_shown']],
    ['a birth time was corrected', { ...without('chart'), birth: birth('pending') }, ['waiting', null, null, 'chart', 'not_shown']],
    ['no chart came out', { ...without('chart'), birth: birth('ambiguous') }, ['own', 'birth', 'ambiguous', '', 'not_shown']],
    ['a chart that came out, a moment before the profile shows', { ...without('chart'), birth: birth('resolved') }, ['waiting', null, null, 'chart', 'not_shown']],
    ['the consent was taken back', { ...without('consent'), consent: consent('withdrawn') }, ['own', 'age_and_consent', null, '', 'not_shown']],
    ['the pass has gone', { ...without('adult_check', 'chart'), birth: birth('missing') }, ['own', 'age_and_consent', null, '', 'not_shown']],
    ['the area', without('area'), ['own', 'area', null, '', 'not_shown']],
    ['something of theirs beside Glow\'s work', { ...without('area', 'chart'), birth: birth('pending') }, ['own', 'area', null, 'chart', 'not_shown']],
    ['the "show me" sets were never saved', { start: start(false) }, ['own', 'private_questions', null, '', 'shown']],
    ['paused', { completion: completion([], 'paused') }, ['own', null, null, '', 'not_shown']],
  ];
  for (const [name, held, expected] of rows) { assert.deepEqual(seen({ ...DONE, ...held }), expected, name); assert.equal(whereIs({ ...DONE, ...held })!.signUpOver, true); }
});

test('`visible` with something missing: the page says that others see it, but with a consent missing neither that nor its opposite', () => {
  assert.deepEqual(seen({ ...DONE, completion: completion(['area'], 'visible') }), ['own', 'area', null, '', 'shown']);
  for (const visibility of ['visible', 'incomplete', 'paused'] as const) assert.equal(whereIs({ ...DONE, completion: completion(['consent'], visibility) })!.shown, 'unsaid', `a new text, and ${visibility}`);
  assert.equal(whereIs({ ...DONE, completion: completion(['consent'], 'visible'), consent: consent('withdrawn') })!.shown, 'unsaid');
  assert.equal(whereIs({ ...DONE, completion: completion(['consent']), consent: undefined })!.shown, 'unsaid', 'not read, so not said');
});

test('`restricted` and `removed` open one page, whatever is missing', () => {
  for (const visibility of ['restricted', 'removed'] as const) for (const missing of [[], ALL_OF_IT]) assert.deepEqual(seen({ completion: completion(missing, visibility) }), ['closed', null, null, '', 'not_shown']);
});

test('an identity check is no step: the waiting page, and nothing that a person is asked to do', () => {
  assert.deepEqual(seen({ ...DONE, ...without('identity_verification') }), ['waiting', null, null, 'identity_verification', 'not_shown']);
  assert.deepEqual(seen({ ...DONE, ...without('photo', 'identity_verification'), photos: photos(5, 'rejected') }), ['own', 'photo', 'rejected', 'identity_verification', 'not_shown']);
});

test('a page with nothing to ask is no step: both private lists empty', () => {
  const empty = catalog(); empty.orientation.values = []; empty.relationship_status.values = [];
  assert.equal(whereIs({ ...DONE, ...without('area', 'photo', 'chart'), photos: photos(1), start: start(false), catalog: empty })!.opens, 'whom_to_meet');
});

test('what was not read is not guessed', () => {
  assert.equal(whereIs({}), null);
  for (const thing of ['completion', 'photos', 'fields', 'start', 'catalog'] as const) assert.equal(whereIs({ ...DONE, start: start(false), [thing]: undefined }), null, thing);
  assert.equal(whereIs({ ...DONE, ...without('chart'), birth: undefined }), null);
});

test('a photo that is approved beside a completion that says there is none is Glow\'s own work, as a chart that came out is, whatever else is among the photos', () => {
  for (const states of [['approved'], ['approved', 'rejected'], ['approved', 'upload_pending']] as const) assert.deepEqual(seen({ ...DONE, ...without('photo'), photos: photos(7, ...states) }), ['waiting', null, null, 'photo', 'not_shown'], states.join());
});
test('a paused member opens at their own page, also while only Glow\'s own work is left', () => {
  const paused = (...missing: Missing) => ({ ...DONE, completion: completion(missing, 'paused') });
  assert.deepEqual(seen({ ...paused('chart'), birth: birth('pending') }), ['own', null, null, 'chart', 'not_shown']);
  assert.deepEqual(seen({ ...paused('photo', 'chart'), birth: birth('pending'), photos: photos(3, 'quarantined') }), ['own', null, null, 'photo chart', 'not_shown']);
  assert.deepEqual(seen({ ...paused('photo'), photos: photos(5, 'rejected') }), ['own', 'photo', 'rejected', '', 'not_shown']);
});
