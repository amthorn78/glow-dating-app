import assert from 'node:assert/strict';
import { crc32, deflateSync } from 'node:zlib';
import test from 'node:test';
import { CODE_NAME, SESSION_NAMES } from '../src/account/vault.ts';
import type { OwnIntent } from '../src/api/glow-api.ts';
import { GRANT_HEADER, UPLOAD_PATH, developmentUpload } from '../src/api/upload.ts';
import { Transport } from '../src/api/transport.ts';
import { AREAS } from '../src/areas/list.ts';
import { findAreas } from '../src/areas/names.ts';
import type { MediaUploadGrant } from '../src/contracts/generated/gapp-api-v1.ts';
import type { MediaSelection } from '../src/media/policy.ts';
import { newKey, type Change } from '../src/member/change.ts';
import { ALL, NOT_STATED, ROMANCE, type Field, type Thing } from '../src/member/held.ts';
import { kindsShown } from '../src/member/show-me.ts';
import { mailedCode, newAddress, newAnswers, newPassword, room, SERVER } from './harness.ts';
import { asks, eventually } from './people.ts';
import { Phone, PHONES } from './phone.ts';

/**
 * A member's whole way on Glow's real server, by the app's own client (AC2's brief, D16): from sign-up to
 * a profile that shows, with the worker running and nothing seeded, and then each change, limit and
 * consent. Each case goes on with the member that the one before it left. What is typed or generated for
 * them is never compared where a failure would print it: `holds` says true or false. A choice from a list,
 * such as a gender or an orientation, is compared as it is: it stands in this file itself.
 */
type Client = Awaited<ReturnType<Phone['open']>>;
type Person = { phone: Phone; address: string; password: string; answers: ReturnType<typeof newAnswers>; client: Client };
type Save = Exclude<Change, { do: 'request_upload' }>;
const SAVED = { kind: 'saved' } as const, NEW_YORK = '35620';
const state = ({ client }: Person) => client.member.getSnapshot(), held = (person: Person) => state(person).held;
const at = (person: Person) => { const { where } = state(person); return where && [where.opens, where.open?.number ?? null]; };
const holds = (is: boolean, what: string) => assert.ok(is, what);
const save = async (person: Person, change: Save) => (await person.client.member.save(change));

/** The app opened on a phone, with a screen that listens. */
async function open(phone: Phone): Promise<Client> { const client = await phone.open(); client.member.subscribe(() => undefined); await client.member.refresh(); return client; }
async function signUp(): Promise<Person> {
  await room('auth/signup', 1);
  const phone = new Phone(), address = newAddress(), password = newPassword(), client = await open(phone);
  await client.account.signUp(address, password); await client.account.confirm(await mailedCode(address));
  assert.equal(client.account.getSnapshot().step, 'signed_in');
  await client.member.refresh();
  return { phone, address, password, answers: newAnswers(), client };
}
/** The app is closed and opened again: a new client on the same phone, which holds nothing but the sign-in. */
async function again(person: Person) { person.client = await open(person.phone); return at(person); }
/** The same member on another phone. */
async function elsewhere(person: Person): Promise<Person> {
  await room('auth/login', 1);
  const phone = new Phone(), client = await open(phone);
  await client.account.signIn(person.address, person.password); await client.member.refresh();
  assert.equal(client.account.getSnapshot().step, 'signed_in');
  return { ...person, phone, client };
}
/** The worker does the rest by itself. The app asks as a person who presses would. */
async function until(person: Person, is: () => boolean, what: string) {
  for (const from = Date.now(); !is();) { if (Date.now() - from > 30_000) throw new Error(`${what} did not come within 30 seconds`); await new Promise(resolve => { setTimeout(resolve, 250); }); await person.client.member.askNow(); }
}

let made = 0;
/** A small photo of one grey, made here: no two are alike. */
function photo(): MediaSelection {
  const chunk = (type: string, body: Buffer) => { const data = Buffer.concat([Buffer.from(type), body]), whole = Buffer.alloc(data.length + 8); whole.writeUInt32BE(body.length); data.copy(whole, 4); whole.writeUInt32BE(crc32(data), data.length + 4); return whole; };
  const size = Buffer.alloc(13); size.writeUInt32BE(1, 0); size.writeUInt32BE(1, 4); size.writeUInt8(8, 8);
  const bytes = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', size), chunk('IDAT', deflateSync(Buffer.from([0, ++made]))), chunk('IEND', Buffer.alloc(0))]);
  return { selectionId: `photo-${made}`, name: 'A photo', declaredMime: 'image/png', bytes: [...bytes] };
}
const photos = (person: Person) => held(person).photos!.items.map(({ state: each }) => each);
/**
 * A command of the test's own, past the store. The worker can move a version between the reading and the command, twice for
 * one photo, and then the server rightly says `stale_version`: it is read and asked again, five times at most. Any other
 * answer but data is named by its code.
 */
async function bySelf(person: Person, thing: Thing, intent: () => OwnIntent) {
  let said = '';
  for (let times = 0; times < 5; times++) {
    await person.client.member.read(thing);
    const answer = await person.client.sessions.command(intent());
    if (answer.kind === 'data') return answer.data;
    said = answer.kind === 'refused' ? answer.code : answer.kind;
    if (said !== 'stale_version') break;
  }
  throw new Error(`the server said ${said}`);
}
/** A grant by itself, without the upload that the app sends with it. */
const grantFor = async (person: Person) => await bySelf(person, 'photos', () => ({ operation: 'media', meta: { idempotency_key: newKey(Date.now()), expected_version: held(person).photos!.version }, asset_id: null, action: 'request_upload', ordered_asset_ids: [] })) as MediaUploadGrant;
/** The worker has nothing left to check, so no photo's version moves by itself. One that is being removed stays so: no store of the run's confirms a deletion. */
const settled = (person: Person) => until(person, () => !photos(person).some(each => ['quarantined', 'review_pending'].includes(each)), 'an end to the photos\' checks');
const upload = (person: Person, grant: MediaUploadGrant, bytes = Uint8Array.from(photo().bytes)) => developmentUpload(new Transport(SERVER, person.phone.fetch, person.phone.clock))(grant, bytes);

let romance: Person, friendship: Person, third: Person;
/** The one real wait: this grant is a minute old by the time that the last case uses it. */
let late: { grant: MediaUploadGrant; from: number };

/** Steps 1 and 2 and the first page of 3, with a new start after each. */
async function firstSteps(person: Person, answer: string, next: unknown) {
  const { client: { member }, answers } = person;
  assert.deepEqual(at(person), ['age_and_consent', 1]);
  const { version } = held(person).consent!;
  assert.deepEqual(await member.save({ do: 'adult_check', birth_date: answers.birth_date }), SAVED);
  assert.deepEqual(state(person).where!.missing.includes('adult_check'), false);
  assert.deepEqual(await again(person), ['age_and_consent', 1]);
  const { policy_version, text } = held(person).catalog!.consents.onboarding;
  assert.ok(text.length > 100);
  assert.deepEqual(await save(person, { do: 'consent', decision: 'accepted', policy_version }), SAVED);
  // A consent's version is one ahead already in its read.
  assert.deepEqual([version, held(person).consent!.version], [1, 2]);
  assert.deepEqual(await again(person), ['looking_for', 2]);
  assert.deepEqual([held(person).profile, held(person).fields], [undefined, null]);
  const offered = held(person).catalog!, main = offered.looking_for_answers.find(({ id }) => id === answer)!;
  assert.deepEqual(offered.looking_for_answers.map(({ id }) => id), [ROMANCE, 'friendship', 'professional-connection', 'creative-collaboration']);
  assert.deepEqual(await person.client.member.saveAboutYou({ display_name: answers.display_name, looking_for: [answer], gender: ['woman'] }), SAVED);
  assert.deepEqual(await again(person), next);
  // The server gave the preset, and whom the person starts with.
  assert.equal(held(person).start!.priorities_from, main.id);
  await person.client.member.read('preferences', 'start');
  assert.deepEqual([shows(person, 'looking_for'), held(person).start!.looking_for_follows, held(person).start!.show_me_saved], [[answer], true, false]);
}
const shows = (person: Person, field: Field) => held(person).preferences!.selections.find(({ dimension }) => dimension === field)!.accepted_option_ids;
/** Steps 4 to 7, with a new start after each. */
async function lastSteps(person: Person, answer: string, genders: string[], typed: string) {
  const { answers } = person;
  assert.deepEqual(await person.client.member.saveWhomToMeet({ minimum_age: 25, maximum_age: 60, genders }), SAVED);
  assert.deepEqual(await again(person), ['birth', 5]);
  await person.client.member.read('preferences', 'filters');
  // Whoever went on from step 4 has not made the "looking for" set a choice of their own.
  assert.deepEqual([held(person).start!.looking_for_follows, held(person).start!.show_me_saved, shows(person, 'looking_for'), shows(person, 'gender'), held(person).filters!.minimum_age], [true, true, [answer], genders, 25]);
  assert.deepEqual(await save(person, { do: 'birth_input', local_time: answers.local_time, time_precision: 'known', place_label: ` ${answers.place_label}  ` }), SAVED);
  holds(held(person).birth!.input.place_label === answers.place_label && held(person).birth!.input.birth_date === answers.birth_date, 'the details as they were typed, without the spaces, on the date of the first step');
  assert.deepEqual(await again(person), ['area', 6]);
  const [area] = findAreas(typed);
  assert.deepEqual(await save(person, { do: 'area', area_id: area!.id }), SAVED);
  holds(held(person).area!.area_name === AREAS.find(([id]) => id === area!.id)![1], 'the server\'s name for it is the one in the app\'s file');
  assert.deepEqual(await again(person), ['photo', 7]);
  assert.deepEqual([state(person).where!.signUpOver, held(person).photos!.version], [false, 1]);
}

test('one who looks for romance: seven steps with the two private questions, each the right next one for a new start, and then a profile that shows by itself', async () => {
  romance = await signUp();
  await firstSteps(romance, ROMANCE, ['private_questions', 3]);
  const { policy_version } = held(romance).catalog!.consents.sensitive_profile, sent = romance.phone.commands().length;
  // The page passed over sends nothing; and with an answer, the consent goes first.
  assert.deepEqual(await romance.client.member.savePrivateAnswers({ policy_version }), SAVED);
  assert.equal(romance.phone.commands().length, sent);
  assert.deepEqual(await romance.client.member.savePrivateAnswers({ policy_version, orientation: ['bisexual'], relationship_status: ['single'] }), SAVED);
  assert.deepEqual([held(romance).sensitive!.state, held(romance).sensitive!.version, held(romance).fields!.orientation.shown, held(romance).fields!.orientation.version], ['accepted', 2, false, 1]);
  assert.deepEqual(await again(romance), ['whom_to_meet', 4]);
  await lastSteps(romance, ROMANCE, ['man', 'non-binary'], 'new york-newark');
  assert.deepEqual(await romance.client.member.addPhoto(photo()), SAVED);
  assert.equal(state(romance).pictures.size, 1);
  // The waiting page asks by itself, after 2, 4 and 8 seconds of the phone's own clock.
  const close = romance.client.member.wait(), asked = romance.phone.count('profile/completion');
  for (const from = Date.now(); at(romance)![0] !== 'own' && Date.now() - from < 32_000;) await new Promise(resolve => { setTimeout(resolve, 200); });
  close();
  assert.deepEqual([at(romance), state(romance).where!.shown, state(romance).where!.missing], [['own', null], 'shown', []]);
  assert.ok(romance.phone.count('profile/completion') > asked || photos(romance)[0] === 'approved');
  assert.deepEqual(await again(romance), ['own', null]);
  assert.deepEqual([held(romance).profile!.visibility, held(romance).start!.looking_for_follows, photos(romance)], ['visible', true, ['approved']]);
});

test('one who looks for friendship is not asked the private questions, and is shown too; until then a new start opens the waiting page', async () => {
  friendship = await signUp();
  await firstSteps(friendship, 'friendship', ['whom_to_meet', 4]);
  await lastSteps(friendship, 'friendship', [ALL], 'canon city');
  // Until the photo is there, step 7 is open, and once its upload was asked for sign-up is over.
  const grant = await grantFor(friendship);
  assert.deepEqual([await again(friendship), state(friendship).where!.open?.why], [[state(friendship).where!.opens, 7], 'unfinished']);
  assert.equal(state(friendship).where!.signUpOver, true);
  assert.equal(await upload(friendship, grant), 'sent');
  await again(friendship);
  assert.ok(['waiting', 'own'].includes(at(friendship)![0] as string) && at(friendship)![1] === null);
  await until(friendship, () => at(friendship)![0] === 'own', 'the profile that shows');
  assert.deepEqual([held(friendship).profile!.visibility, held(friendship).fields!.orientation.value_ids, held(friendship).sensitive!.state], ['visible', [NOT_STATED], 'not_given']);
  third = await signUp();
  late = { grant: await grantFor(third), from: Date.now() };
});

test('each thing is changed, and read back by a new start: the text, own words, whom to meet, the ages, the area, a second answer', async () => {
  const { answers } = romance, changes: Save[] = [
    { do: 'profile', display_name: answers.display_name, summary: answers.summary }, { do: 'profile_field', field: 'gender', value_ids: ['woman'], own_words: answers.own_words, shown: true },
    { do: 'filters', minimum_age: 30, maximum_age: null }, { do: 'preferences', sets: { orientation: ['bisexual', 'queer'] } }, { do: 'area', area_id: '10180' }, { do: 'profile_field', field: 'looking_for', value_ids: [ROMANCE, 'long-term'] }];
  for (const change of changes) assert.deepEqual(await save(romance, change), SAVED, change.do);
  assert.deepEqual(await again(romance), ['own', null]);
  const { profile, fields, filters, area, start, limits } = held(romance);
  holds(profile!.summary === answers.summary && fields!.gender.own_words === answers.own_words, 'the words are the ones that were typed');
  assert.deepEqual([fields!.gender.shown, fields!.looking_for.value_ids, filters!.minimum_age, filters!.maximum_age, area!.area_id, limits!.gender.changes_left], [true, [ROMANCE, 'long-term'], 30, null, '10180', 2]);
  // One "show me" set was changed. The others stayed as they were, and "looking for" went with the new answer.
  assert.deepEqual([shows(romance, 'gender'), shows(romance, 'orientation'), shows(romance, 'looking_for'), start!.looking_for_follows, profile!.visibility], [['man', 'non-binary'], ['bisexual', 'queer'], [ROMANCE, 'long-term'], true, 'visible']);
});

test('a command whose answer was lost, asked for again in the same run, takes effect once; after a restart nothing is sent again, and the app reads whether it arrived', async () => {
  const { version } = held(romance).profile!, before = romance.phone.commands().length, name = newAnswers().display_name, other = newAnswers().display_name;
  romance.phone.upset('POST /api/v1/profile', 'lost');
  assert.deepEqual(await save(romance, { do: 'profile', display_name: name }), { kind: 'unknown' });
  assert.deepEqual(await save(romance, { do: 'profile', display_name: name }), SAVED);
  const [one, two] = romance.phone.commands().slice(before);
  holds(one === two && romance.phone.commands().length === before + 2, 'the same command, byte for byte, and no third');
  holds(held(romance).profile!.version === version + 1 && held(romance).profile!.display_name === name, 'it took effect once');
  for (const upset of ['lost', 'never'] as const) {
    romance.phone.upset('POST /api/v1/profile', upset);
    assert.deepEqual(await save(romance, { do: 'profile', display_name: upset === 'lost' ? other : name }), { kind: 'unknown' });
    const sent = romance.phone.commands().length;
    await again(romance);
    assert.equal(romance.phone.commands().length, sent);
    holds(held(romance).profile!.display_name === other, 'the first arrived, and the second did not');
  }
  const keys = romance.phone.commands().map(body => (JSON.parse(body) as { meta: { idempotency_key: string } }).meta.idempotency_key);
  assert.equal(new Set(keys).size, keys.length - 1, 'but for the one that was sent again, no two starts sent the same key');
});

test('a command that the server refuses for its access token goes once more after one refresh, the same one', async () => {
  const before = romance.phone.commands().length, refreshed = romance.phone.count('tokens/refresh');
  romance.phone.upset('POST /api/v1/profile/filters', 'token refused');
  assert.deepEqual(await save(romance, { do: 'filters', minimum_age: 31, maximum_age: 50 }), SAVED);
  const [one, two, ...more] = romance.phone.commands().slice(before);
  holds(one === two && more.length === 0, 'the same command');
  assert.equal(romance.phone.count('tokens/refresh'), refreshed + 1);
});

test('a version that moved elsewhere: a pause goes again by itself, and a name that was changed there does not; a "show me" save is built from the sets just read', async () => {
  const other = await elsewhere(romance), name = newAnswers().display_name, commands = () => romance.phone.commands().length;
  assert.deepEqual(await save(other, { do: 'area', area_id: NEW_YORK }), SAVED);
  let before = commands();
  assert.deepEqual([await save(romance, { do: 'visibility', action: 'pause' }), commands() - before], [SAVED, 2]);
  assert.deepEqual([held(romance).profile!.visibility, state(romance).where!.shown], ['paused', 'not_shown']);
  await other.client.member.refresh();
  assert.deepEqual(await save(other, { do: 'profile', display_name: name }), SAVED);
  before = commands();
  assert.deepEqual([await save(romance, { do: 'profile', display_name: newAnswers().display_name }), commands() - before], [{ kind: 'changed', gone: [] }, 1]);
  holds(held(romance).profile!.display_name === name, 'what the other phone saved');
  assert.deepEqual([await save(romance, { do: 'visibility', action: 'resume' }), held(romance).profile!.visibility], [SAVED, 'visible']);
  // A new answer to "looking for" there moves its set, and the version that every set shares.
  assert.deepEqual(await save(other, { do: 'profile_field', field: 'looking_for', value_ids: [ROMANCE, 'casual'] }), SAVED);
  before = commands();
  assert.deepEqual([await save(romance, { do: 'preferences', sets: { gender: ['man'] } }), commands() - before], [SAVED, 2]);
  assert.deepEqual([shows(romance, 'gender'), shows(romance, 'orientation'), shows(romance, 'looking_for'), held(romance).start!.looking_for_follows], [['man'], ['bisexual', 'queer'], [ROMANCE, 'casual'], true]);
  await other.client.account.signOut();
});

test('what the server refuses is said, and not taken for saved: a date, an area, a state, a key used twice, a limit and a private answer without its consent', async () => {
  const { member, sessions } = romance.client;
  await member.refresh();
  assert.deepEqual(await save(romance, { do: 'adult_check', birth_date: `${new Date().getUTCFullYear() + 100}-01-02` }), { kind: 'invalid', why: 'future_date' });
  assert.deepEqual(await save(romance, { do: 'area', area_id: '00001' }), { kind: 'invalid', why: 'area_gone' });
  assert.deepEqual(await save(romance, { do: 'visibility', action: 'resume' }), { kind: 'conflict' });
  assert.deepEqual(await save(romance, { do: 'remove', asset_id: '00000000-0000-4000-8000-000000000000' }), { kind: 'conflict' });
  // A refusal leaves no record of its key, so the same one goes again after `stale_version`.
  const key = newKey(Date.now()), area = (area_id: string): OwnIntent => ({ operation: 'area', meta: { idempotency_key: key, expected_version: held(romance).area!.version }, area_id });
  assert.equal((await bySelf(romance, 'area', () => area(NEW_YORK))).kind, 'own_area');
  assert.deepEqual(await sessions.command(area('10180')), { kind: 'refused', code: 'idempotency_conflict', retryable: false });
  await member.refresh();
  for (const gender of ['man', 'woman']) assert.deepEqual(await save(romance, { do: 'profile_field', field: 'gender', value_ids: [gender] }), SAVED);
  const refused = await save(romance, { do: 'profile_field', field: 'gender', value_ids: ['non-binary'] });
  assert.equal(refused.kind, 'limit');
  assert.ok(Date.parse((refused as { next: string }).next) - Date.now() > 29 * 86_400_000);
  assert.deepEqual([held(romance).limits!.gender.changes_left, held(romance).fields!.gender.value_ids], [0, ['woman']]);
  assert.deepEqual(await save(friendship, { do: 'profile_field', field: 'orientation', value_ids: ['queer'] }), { kind: 'not_allowed', why: 'no_private_consent' });
  assert.deepEqual(await save(friendship, { do: 'preferences', sets: { orientation: ['queer'] } }), { kind: 'in_the_way', sets: [{ field: 'orientation', why: 'consent', values: ['queer'] }] });
});

test('taking the consent for the private fields back removes both, their words and their sets, and moves the version that those share', async () => {
  const { version } = held(romance).preferences!;
  assert.deepEqual(await save(romance, { do: 'sensitive_consent', decision: 'withdrawn', policy_version: held(romance).sensitive!.policy_version! }), SAVED);
  const { fields, preferences, profile } = held(romance);
  assert.deepEqual([fields!.orientation.value_ids, fields!.relationship_status.value_ids, shows(romance, 'orientation'), shows(romance, 'gender'), preferences!.version, profile!.visibility], [[NOT_STATED], [NOT_STATED], [ALL], ['man'], version + 1, 'visible']);
  // The next save goes by the version that this left, and needs no second try.
  const before = romance.phone.commands().length;
  assert.deepEqual([await save(romance, { do: 'filters', minimum_age: 32, maximum_age: 50 }), romance.phone.commands().length - before], [SAVED, 1]);
});

test('a member who takes the consent back, edits the profile and consents again is shown with nothing left to press; meanwhile a new start opens their own page, and no step', async () => {
  const { policy_version } = held(romance).catalog!.consents.onboarding, name = newAnswers().display_name;
  assert.deepEqual(await save(romance, { do: 'consent', decision: 'withdrawn', policy_version }), SAVED);
  assert.deepEqual([state(romance).where!.missing, state(romance).where!.shown, held(romance).profile!.visibility], [['consent'], 'not_shown', 'incomplete']);
  assert.deepEqual([await again(romance), state(romance).where!.open!.page], [['own', 1], 'age_and_consent']);
  assert.deepEqual(await save(romance, { do: 'profile', display_name: name }), SAVED);
  assert.equal(state(romance).where!.visibility, 'incomplete');
  assert.deepEqual(await save(romance, { do: 'consent', decision: 'accepted', policy_version }), SAVED);
  assert.deepEqual([state(romance).where!.visibility, state(romance).where!.missing, state(romance).where!.shown, held(romance).consent!.version], ['visible', [], 'shown', 4]);
  // Paused, the profile stays paused through the same.
  for (const change of [{ do: 'visibility', action: 'pause' }, { do: 'consent', decision: 'withdrawn', policy_version }] as const) assert.deepEqual(await save(romance, change), SAVED);
  assert.deepEqual(await save(romance, { do: 'visibility', action: 'resume' }), { kind: 'not_allowed', why: 'something_missing' });
  assert.deepEqual([await save(romance, { do: 'consent', decision: 'accepted', policy_version }), state(romance).where!.visibility], [SAVED, 'paused']);
  assert.deepEqual([await save(romance, { do: 'visibility', action: 'resume' }), state(romance).where!.visibility], [SAVED, 'visible']);
});

test('the one correction of the birth details: a new time asks for a new chart and takes it, and with none left the server says so', async () => {
  const { local_time } = newAnswers(), { version } = held(romance).profile!;
  assert.equal(held(romance).limits!.birth_date.corrections_left, 1);
  // The same details again are no change, and take nothing.
  assert.deepEqual([await save(romance, { do: 'birth_input' }), held(romance).limits!.birth_date.corrections_left, held(romance).birth!.version], [SAVED, 1, 1]);
  assert.deepEqual([await save(romance, { do: 'birth_input', local_time, time_precision: 'approximate' }), held(romance).limits!.birth_date.corrections_left, held(romance).birth!.version], [SAVED, 0, 2]);
  await until(romance, () => at(romance)![0] === 'own', 'the new chart');
  // The server moved the profile's version by itself, twice.
  assert.ok(held(romance).profile!.visibility === 'visible' && held(romance).profile!.version >= version + 2);
  assert.deepEqual(await save(romance, { do: 'birth_input', place_label: newAnswers().place_label }), { kind: 'limit', next: null });
  assert.deepEqual([held(romance).birth!.version, held(romance).birth!.resolution], [2, 'resolved']);
});

test('a date under 18 at "Change the date" ends the pass; the right date takes the one correction, and the details can be given again with none left', async () => {
  const { answers } = friendship, young = `${new Date().getUTCFullYear() - 10}-06-15`;
  await friendship.client.member.refresh();
  assert.deepEqual(await save(friendship, { do: 'adult_check', birth_date: young }), { kind: 'not_allowed', why: 'under_age' });
  assert.deepEqual([held(friendship).age!.state, held(friendship).age!.birth_date, held(friendship).birth!.resolution, at(friendship)], ['unknown', null, 'missing', ['own', 1]]);
  assert.deepEqual(await save(friendship, { do: 'birth_input', birth_date: answers.birth_date }), { kind: 'not_allowed', why: 'no_pass' });
  assert.deepEqual([await save(friendship, { do: 'adult_check', birth_date: answers.birth_date }), held(friendship).limits!.birth_date.corrections_left], [SAVED, 0]);
  assert.deepEqual([at(friendship), state(friendship).where!.open!.why], [['own', 5], 'missing']);
  assert.deepEqual(await save(friendship, { do: 'birth_input' }), SAVED);
  await until(friendship, () => at(friendship)![1] === null && at(friendship)![0] === 'own', 'the chart again');
  assert.equal(held(friendship).profile!.visibility, 'visible');
});

test('photos: a second one, their order, a removal, and the only one removed: a new start is then at the member\'s own page, and at no step', async () => {
  const { member } = romance.client, version = held(romance).photos!.version;
  assert.deepEqual(await member.addPhoto(photo()), SAVED);
  // The collection's version moves at each step of a photo's check, and an order goes by it.
  await until(romance, () => photos(romance).join() === 'approved,approved', 'the second photo');
  assert.ok(held(romance).photos!.version >= version + 4);
  const [one, two] = held(romance).photos!.items.map(({ asset_id }) => asset_id) as [string, string];
  assert.deepEqual([await save(romance, { do: 'reorder', ordered_asset_ids: [two, one] }), held(romance).profile!.media_ids], [SAVED, [two, one]]);
  assert.deepEqual([await save(romance, { do: 'remove', asset_id: one }), held(romance).profile!.visibility], [SAVED, 'visible']);
  assert.deepEqual([await save(romance, { do: 'remove', asset_id: two }), state(romance).where!.missing, state(romance).where!.visibility], [SAVED, ['photo'], 'incomplete']);
  assert.deepEqual([await again(romance), state(romance).where!.open], [['own', 7], { page: 'photo', number: 7, why: 'none' }]);
  assert.deepEqual(await romance.client.member.addPhoto(photo()), SAVED);
  await until(romance, () => at(romance)![0] === 'own' && at(romance)![1] === null, 'the profile that shows again');
});

test('the photo\'s way in takes one upload for one grant, in time and within the limit, and nothing else', async () => {
  const mine = await grantFor(romance), pending = async (person: Person) => { await person.client.member.read('photos'); return photos(person).filter(each => each === 'upload_pending').length; };
  const raw = async (init: RequestInit, address = UPLOAD_PATH as string) => { const response = await fetch(`${SERVER}${address}`, { redirect: 'error', ...init }); return [response.status, response.headers.get('content-length'), await response.text()]; };
  const REFUSED = [403, '0', ''], bytes = Uint8Array.from(photo().bytes), named = { [GRANT_HEADER]: mine.grant_ref };
  // Another method; a grant in the address, unknown or left out; the member's token beside it; no bytes.
  for (const init of [{ method: 'GET', headers: named }, { method: 'POST', headers: named, body: bytes }, { method: 'DELETE', headers: named }, { method: 'PUT', body: bytes }, { method: 'PUT', headers: { [GRANT_HEADER]: 'a-reference-that-is-none' }, body: bytes },
    { method: 'PUT', headers: { ...named, Authorization: 'Bearer made-up' }, body: bytes }, { method: 'PUT', headers: named }]) assert.deepEqual(await raw(init), REFUSED);
  // The server closes without reading a body that it refuses for its length, and then its answer can be cut off. That is so of this one alone.
  const large = await raw({ method: 'PUT', headers: named, body: new Uint8Array(1_048_577) }).catch((error: unknown) => { if (!(error instanceof TypeError)) throw error; return REFUSED; });
  assert.deepEqual([large, await pending(romance)], [REFUSED, 1]);
  assert.deepEqual(await raw({ method: 'PUT', body: bytes }, `${UPLOAD_PATH}?grant=${mine.grant_ref}`), REFUSED);
  // One that somebody else has used already, and one's own after it was used.
  const theirs = await grantFor(friendship);
  assert.equal(await upload(friendship, theirs), 'sent');
  assert.deepEqual([await upload(romance, theirs), await pending(romance)], ['refused', 1]);
  assert.equal(await upload(romance, mine), 'sent');
  assert.deepEqual([await upload(romance, mine), await pending(romance)], ['refused', 0]);
  // Two at once for one grant: the first is taken.
  const twice = await grantFor(friendship);
  assert.deepEqual((await Promise.all([upload(friendship, twice), upload(friendship, twice)])).sort(), ['refused', 'sent']);
  // The store is not told who sends. So a live grant fills its owner's place, whoever holds its reference, and the sender has nothing of it.
  const live = await grantFor(friendship), { version } = held(romance).photos!, before = photos(romance).length;
  assert.deepEqual([await upload(romance, live), await pending(friendship), await pending(romance)], ['sent', 0, 0]);
  assert.deepEqual([photos(romance).length, held(romance).photos!.version >= version], [before, true]);
  await until(friendship, () => photos(friendship).every(each => each === 'approved'), 'the photos');
  assert.equal(photos(friendship).length, 4);
  assert.deepEqual(await friendship.client.member.addPhoto(photo()), { kind: 'conflict' }, 'the server takes four');
});

test('an upload that is refused or not answered is one that did not finish: the app says so, and trying again removes it first', async () => {
  const { member } = romance.client;
  await settled(romance);
  romance.phone.upset(UPLOAD_PATH, 'never');
  const outcome = await member.addPhoto(photo());
  assert.equal(outcome.kind, 'unfinished');
  assert.deepEqual(await member.addPhoto(photo(), (outcome as { asset_id: string }).asset_id), SAVED);
  await settled(romance);
  // One that has arrived is given up for no other: nothing is removed, and nothing goes up.
  const before = photos(romance).join(), last = held(romance).photos!.items.filter(({ state: each }) => each === 'approved').at(-1)!, commands = romance.phone.commands().length;
  assert.deepEqual([await member.addPhoto(photo(), last.asset_id), photos(romance).join() === before, romance.phone.commands().length - commands], [{ kind: 'kept', asset_id: last.asset_id }, true, 0]);
  // One whose answer was lost had arrived, and the server says so.
  romance.phone.upset(UPLOAD_PATH, 'lost');
  assert.deepEqual(await member.addPhoto(photo()), SAVED);
  assert.ok(!photos(romance).includes('upload_pending'));
});

test('a pause, a resume, and the consent taken back and given again, each with its answer lost: the app asks at once, and says what is so; asked for again, each is the same command', async () => {
  await settled(romance); await romance.client.member.refresh();
  assert.deepEqual([at(romance), state(romance).where!.shown], [['own', null], 'shown']);
  const { policy_version } = held(romance).catalog!.consents.onboarding, before = romance.phone.commands().length;
  const changes: [Save, string, string, string][] = [[{ do: 'visibility', action: 'pause' }, '/api/v1/profile/visibility', 'not_shown', 'paused'], [{ do: 'visibility', action: 'resume' }, '/api/v1/profile/visibility', 'shown', 'visible'],
    [{ do: 'consent', decision: 'withdrawn', policy_version }, '/api/v1/consent', 'not_shown', 'incomplete'], [{ do: 'consent', decision: 'accepted', policy_version }, '/api/v1/consent', 'shown', 'visible']];
  for (const [change, route, shown, visibility] of changes) {
    romance.phone.upset(`POST ${route}`, 'lost');
    assert.deepEqual([await save(romance, change), state(romance).where!.shown, state(romance).where!.visibility], [{ kind: 'unknown' }, shown, visibility], change.do);
    assert.deepEqual([await save(romance, change), state(romance).where!.shown], [SAVED, shown], change.do);
  }
  const sent = romance.phone.commands().slice(before);
  holds(sent.length === 8 && [0, 2, 4, 6].every(each => sent[each] === sent[each + 1]), 'four commands, each sent twice, byte for byte');
});

test('somebody else signs in on the phone while a request of the first is on its way: nothing of the first is left, then or later', async () => {
  const { member, account } = romance.client;
  await member.refresh();
  let go = () => undefined as void;
  romance.phone.upset('POST /api/v1/profile/filters', new Promise<void>(resolve => { go = resolve; }));
  const saving = save(romance, { do: 'filters', minimum_age: 40, maximum_age: 50 }), queued = save(romance, { do: 'area', area_id: '10180' });
  await new Promise(resolve => { setTimeout(resolve, 100); });
  const leaving = account.signOut();
  assert.deepEqual([state(romance).held, state(romance).where, state(romance).pictures.size], [{}, null, 0]);
  await leaving; await room('auth/login', 1);
  await account.signIn(third.address, third.password); await member.refresh();
  const theirs = JSON.stringify(state(romance).held);
  go();
  assert.deepEqual(await Promise.all([saving, queued]), Array(2).fill({ kind: 'signed_out' }));
  await member.refresh();
  holds(JSON.stringify(state(romance).held) === theirs && !Object.values(romance.answers).some(value => theirs.includes(value)), 'the second person\'s own answers, and nothing of the first');
  assert.equal(at(romance)![0], 'own', 'whose first upload was asked for');
  await account.signOut();
});

test('an upload that comes after the grant\'s minute is refused, and the photo did not finish', async () => {
  await new Promise(resolve => { setTimeout(resolve, Math.max(0, 61_500 - (Date.now() - late.from))); });
  assert.equal(await upload(third, late.grant), 'refused');
  assert.deepEqual([await again(third), photos(third)], [['own', 1], ['upload_pending']]);
  assert.deepEqual([await save(third, { do: 'remove', asset_id: late.grant.asset_id }), photos(third).includes('upload_pending')], [SAVED, false]);
});

// -- Two people meet and talk (AC3's brief, D17; AC3-B, part 8) ------------------------------------------
//
// Two made-up members sign up, find each other, like, match, write, read and end it, on the real server and by the app's own
// client: at each step once with the answer lost, with a start of the app in between, with a pause in the middle, and with a third
// person who reaches nothing of theirs. What they say and who they are is never compared where a failure would print it.

let one: Person, two: Person, matchId = '';
const people = ({ client }: Person) => client.people, chat = ({ client }: Person) => client.chat, talk = (person: Person) => chat(person).getSnapshot();
const listed = (person: Person, list: 'recommended' | 'explore') => people(person).getSnapshot()[list];
const sight = (person: Person) => [...listed(person, 'recommended').people, ...listed(person, 'explore').people];
const profileOf = (person: Person) => held(person).profile!.profile_id;
const listWith = (person: Person, other: Person) => (['recommended', 'explore'] as const).find(list => listed(person, list).people.some(({ profile_id }) => profile_id === profileOf(other)));
const went = (person: Person, route: string) => person.phone.asked.filter(({ route: to, method }) => method === 'POST' && to.endsWith(route)).map(({ body }) => body as string);
const texts = (person: Person) => talk(person).conversation.messages.map(({ text }) => text);
const opened = async (person: Person) => { chat(person).showList(); chat(person).select(matchId); chat(person).openConversation(); await eventually(() => talk(person).conversation.status === 'ready' && talk(person).list.status === 'ready', 'the conversation'); };
/** Whether a request that goes out to this route from here on has had its answer. */
function answered(person: Person, route: string): () => boolean { let here = false; person.phone.upset(route, async response => { here = response.status === 200; return response; }); return () => here; }
const theirPage = (person: Person) => people(person).getSnapshot().open as { status: string; person: { profile_id: string; display_name: string } | null } | null;
/** A member who looks for friendship, from sign-up to a profile that shows. */
async function shown(): Promise<Person> {
  const person = await signUp();
  await firstSteps(person, 'friendship', ['whom_to_meet', 4]); await lastSteps(person, 'friendship', [ALL], 'canon city');
  assert.deepEqual(await person.client.member.addPhoto(photo()), SAVED);
  await until(person, () => at(person)![0] === 'own' && at(person)![1] === null && state(person).where!.shown === 'shown', 'the profile that shows');
  return person;
}

test('two made-up members sign up and find each other: each stands in one of the other one\'s lists and in no more than one, with few enough people in sight that a like cannot miss its person; a list whose answer was lost says so, and is read when it is asked for again', async () => {
  one = await shown(); two = await shown();
  for (const [person, other] of [[one, two], [two, one]] as const) {
    person.phone.upset('POST /api/v1/discovery/page', 'lost');
    people(person).show('recommended');
    await eventually(() => listed(person, 'recommended').knows === 'unread', 'a list that could not load');
    await people(person).ask('explore');
    assert.deepEqual([listed(person, 'recommended').said, listed(person, 'recommended').knows, ['ready', 'empty'].includes(listed(person, 'explore').said!), listed(person, 'explore').knows], ['ready', null, true, null]);
    // Recommended holds 20. With more than that in sight, whoever is liked could stand on a later page of Explore, and the run would fail by chance.
    const ids = sight(person).map(({ profile_id }) => profile_id);
    assert.ok(ids.length >= 1 && ids.length <= 20, `${ids.length} people are in sight`);
    holds(new Set(ids).size === ids.length && listWith(person, other) !== undefined && !ids.includes(profileOf(person)), 'the other one stands in one list, once, and nobody sees themselves');
    holds(sight(person).find(({ profile_id }) => profile_id === profileOf(other))!.display_name === other.answers.display_name, 'by the name that they gave');
  }
});

test('a like whose answer is lost is the same command as the same button is pressed again, and is taken once, with version 0; after a start of the app the other one\'s like, which never arrived the first time, makes the match', async () => {
  const before = went(one, '/discovery/interaction').length, from = listWith(one, two)!;
  one.phone.upset('POST /api/v1/discovery/interaction', 'lost');
  assert.deepEqual(await people(one).like(from, profileOf(two)), { kind: 'unknown' });
  holds(listWith(one, two) === from, 'the card stays while nothing is known');
  const taken = await people(one).like(from, profileOf(two)); assert.equal(taken.kind, 'liked'); holds((taken as { match_id: string | null }).match_id === null, 'no match yet');
  const [first, second, ...more] = went(one, '/discovery/interaction').slice(before);
  holds(first === second && more.length === 0 && (JSON.parse(first!) as { meta: { expected_version: number } }).meta.expected_version === 0, 'the same command, byte for byte, and no third');
  holds(listWith(one, two) === undefined && listed(one, from).after?.what === 'liked', 'whoever was liked has left both lists, and one line stands in the card\'s place');
  // The second phone starts the app again: it holds nothing of the lists, and reads them anew.
  await again(two);
  const { people: shown, ...rest } = people(two).getSnapshot().recommended; assert.deepEqual([shown.length, rest], [0, { said: null, knows: null, more: false, after: null }]);
  await people(two).ask('explore');
  const list = listWith(two, one)!;
  two.phone.upset('POST /api/v1/discovery/interaction', 'never');
  assert.deepEqual(await people(two).like(list, profileOf(one)), { kind: 'unknown' });
  const outcome = await people(two).like(list, profileOf(one));
  assert.equal(outcome.kind, 'liked');
  matchId = (outcome as { match_id: string | null }).match_id ?? '';
  const { matched } = people(two).getSnapshot();
  holds(matchId.length === 36 && matched?.match_id === matchId && matched.person.profile_id === profileOf(one) && listWith(two, one) === undefined, 'the match, and who it is');
  people(two).leaveMatched();
});

test('the match stands in each member\'s one list, by the other one\'s name, as a new one with its dot, also after a start of the app; a list and a person\'s page whose answers were lost say so, and the page is the other one\'s card', async () => {
  // The first phone starts again: the match was made while its app was closed.
  await again(one);
  for (const [person, other] of [[one, two], [two, one]] as const) {
    chat(person).subscribe(() => undefined);
    await eventually(() => talk(person).list.status === 'ready', 'the matches');
    const { matches, dot } = talk(person), [match] = matches;
    holds(matches.length === 1 && match!.match_id === matchId && match!.display_name === other.answers.display_name, 'one match, by the other one\'s name');
    assert.deepEqual([match!.state, match!.unread_count, match!.latest === null, match!.version >= 1, dot], ['open', 0, true, true, true]);
    person.phone.upset('GET /api/v1/chat/matches', 'lost'); chat(person).refreshList();
    await eventually(() => talk(person).list.status === 'error', 'a list that could not be brought up to date');
    holds(talk(person).matches.length === 1, 'its rows stay');
    chat(person).showList();
    await eventually(() => talk(person).list.status === 'ready' && !talk(person).dot, 'the list that has shown the match');
    chat(person).hideList();
    person.phone.upset(`GET /api/v1/matches/${matchId}/person`, 'lost');
    await people(person).openMatched(matchId);
    assert.equal(theirPage(person)!.status, 'unread');
    await people(person).askMatched();
    holds(theirPage(person)!.status === 'shown' && theirPage(person)!.person!.profile_id === profileOf(other) && theirPage(person)!.person!.display_name === other.answers.display_name, 'the other one\'s card');
    people(person).close();
    holds(people(person).getSnapshot().open === null, 'the page is closed, and holds nobody');
  }
});

test('they write and read: a message whose answer is lost goes again as the same command and stands once; the other one reads it, and the read position, whose answer is lost, is sent again by the app itself', async () => {
  const words = newAnswers().summary, reply = newAnswers().summary;
  await opened(one);
  assert.equal(texts(one).length, 0);
  one.phone.upset('POST /api/v1/chat/messages', 'lost');
  chat(one).setDraft(words); await chat(one).send();
  assert.deepEqual([talk(one).send, talk(one).draft === ''], [{ status: 'error', error: 'offline', canRetry: true }, true]);
  await chat(one).retrySend();
  const sent = went(one, '/chat/messages');
  holds(talk(one).send.status === 'sent' && sent.length === 2 && sent[0] === sent[1] && (JSON.parse(sent[0]!) as { meta: { expected_version: number } }).meta.expected_version === talk(one).matches[0]!.version, 'the same command, byte for byte, with the match\'s own version');
  await eventually(() => texts(one).length === 1 && talk(one).conversation.messages[0]!.delivery === 'accepted', 'the message in its conversation, once Glow has taken it in', () => chat(one).retryRead());
  holds(texts(one)[0] === words && talk(one).conversation.messages[0]!.author === 'own', 'once, as it was typed');
  // The other one has it as unread, with the dot, and reads it.
  await eventually(() => talk(two).matches[0]?.unread_count === 1 && talk(two).dot, 'the unread message', () => chat(two).refreshList());
  await opened(two);
  holds(texts(two).length === 1 && texts(two)[0] === words && talk(two).conversation.messages[0]!.author === 'other', 'what was written, and whose it is');
  // Glow has taken the read position, and its answer is lost. The next one is held back here, so that what stands until then can be looked at.
  let lost = false, go = () => undefined as void; const gate = new Promise<void>(resolve => { go = resolve; });
  two.phone.upset('POST /api/v1/chat/read-cursor', async response => { lost = response.status === 200; throw new TypeError('the connection closed'); }, gate);
  chat(two).viewed(talk(two).conversation.messages.map(({ submission_id }) => submission_id));
  await eventually(() => lost, 'the read position, and the loss of its answer');
  assert.deepEqual([talk(two).matches[0]!.unread_count, talk(two).dot], [1, true], 'its answer was lost, so the list still says one');
  go(); chat(two).retryRead();
  await eventually(() => two.phone.count('/chat/read-cursor') === 2 && talk(two).matches[0]!.unread_count === 0 && !talk(two).dot, 'the read position, sent again after the next reading');
  // An answer, which the first one reads in turn.
  chat(two).setDraft(reply); await chat(two).send();
  assert.equal(talk(two).send.status, 'sent');
  await eventually(() => texts(one).length === 2 && talk(one).matches[0]!.unread_count === 1, 'the answer', () => { chat(one).retryRead(); chat(one).refreshList(); });
  holds(texts(one)[1] === reply && talk(one).conversation.messages[1]!.author === 'other', 'in its order');
});

test('a message whose answer was lost before a pause, and the same button during it: Glow refuses the repeat, the app cannot tell, and its words stand as text and in no field; after the resume the history holds them once', async () => {
  const words = newAnswers().summary, before = went(one, '/chat/messages').length, stood = texts(one).length;
  one.phone.upset('POST /api/v1/chat/messages', 'lost');
  chat(one).setDraft(words); await chat(one).send();
  // It has arrived, and the history shows it once Glow has taken it in. What was pressed still had no answer.
  await eventually(() => texts(one).length === stood + 1 && talk(one).conversation.messages.at(-1)!.delivery === 'accepted', 'the message whose answer was lost', () => chat(one).retryRead());
  assert.deepEqual([talk(one).send, talk(one).unsure.length], [{ status: 'error', error: 'offline', canRetry: true }, 0]);
  assert.deepEqual(await save(two, { do: 'visibility', action: 'pause' }), SAVED);
  await chat(one).retrySend();
  const sent = went(one, '/chat/messages').slice(before), cannotTell = () => talk(one).unsure.length === 1 && talk(one).unsure[0] === words && talk(one).draft === '' && talk(one).kept === null;
  holds(sent.length === 2 && sent[0] === sent[1], 'the same command, byte for byte');
  assert.deepEqual([talk(one).send, talk(one).conversation.readOnly, talk(one).conversation.status], [{ status: 'idle', error: null, canRetry: false }, true, 'ready']);
  holds(cannotTell(), 'its words stand as text, and nowhere else');
  assert.deepEqual(await save(two, { do: 'visibility', action: 'resume' }), SAVED);
  await eventually(() => talk(one).matches[0]?.state === 'open' && !talk(one).conversation.readOnly, 'a conversation that is open again', () => chat(one).refreshList());
  const read = answered(one, 'POST /api/v1/chat/history'); await eventually(read, 'the history after the resume', () => chat(one).retryRead());
  holds(cannotTell() && texts(one).filter(text => text === words).length === 1 && texts(one).length === stood + 1, 'the history has it once, and the field is open and empty');
  assert.equal(went(one, '/chat/messages').length, before + 2, 'nothing goes again by itself');
  // The text goes as the page is left.
  chat(one).closeConversation(); holds(talk(one).unsure.length === 0, 'nothing of it stands beside the history'); await opened(one);
});

test('a pause in the middle: while one of the two is paused the conversation can only be read; a message is refused, the list says so, the history stays and what was typed stands beside the field; the other one\'s page is not given; after the resume they write again', async () => {
  const late = newAnswers().summary, before = went(one, '/chat/messages').length, stood = texts(one).length;
  assert.deepEqual(await save(two, { do: 'visibility', action: 'pause' }), SAVED);
  // The first one's app has not read the list since: it takes the conversation for open, and sends.
  chat(one).setDraft(late); await chat(one).send();
  assert.deepEqual([talk(one).send, talk(one).conversation.readOnly, talk(one).conversation.status, talk(one).matches[0]?.state, went(one, '/chat/messages').length - before],
    [{ status: 'error', error: 'unavailable', canRetry: false }, true, 'ready', 'read_only', 1]);
  holds(talk(one).draft === '' && talk(one).kept === late && talk(one).unsure.length === 0 && stood === 3 && texts(one).length === stood, 'the history stays, and the words stand as text');
  // Nothing more can be written or sent from here.
  chat(one).setDraft('more'); await chat(one).send();
  assert.deepEqual([talk(one).draft === '', went(one, '/chat/messages').length - before], [true, 1]);
  await people(one).openMatched(matchId);
  assert.deepEqual([theirPage(one)!.status, theirPage(one)!.person === null], ['not_given', true]);
  people(one).close();
  // Whoever is paused sees nobody, and Glow says so of the lists: completion agrees, and the page goes by it.
  await people(two).ask('recommended');
  assert.deepEqual([people(two).getSnapshot().closed, sight(two).length], [true, 0]);
  assert.deepEqual(await save(two, { do: 'visibility', action: 'resume' }), SAVED);
  await eventually(() => talk(one).matches[0]?.state === 'open' && !talk(one).conversation.readOnly, 'a conversation that is open again', () => chat(one).refreshList());
  // The page was not left meanwhile: the words are back in the field, and go out as a new command.
  holds(talk(one).draft === late && talk(one).kept === null, 'the words are back in the field');
  await chat(one).send();
  assert.equal(talk(one).send.status, 'sent');
  await eventually(() => texts(one).length === stood + 1, 'the message after the resume', () => chat(one).retryRead());
  holds(texts(one)[stood] === late, 'as it was typed');
});

test('a third person reaches nothing of theirs, by any of the requests: not the conversation, not a message into it, not the read position, not the person, not the end of the match, and no like from a list that is not theirs', async () => {
  // Another member, whose profile shows: so nothing is in the way of a like of theirs but the list, which is not theirs.
  const stranger = await shown();
  const [match] = talk(one).matches, message = talk(one).conversation.messages[0]!.submission_id, stood = texts(one).length, meta = () => ({ idempotency_key: newKey(Date.now()), expected_version: match!.version });
  const theirLike = JSON.parse(went(one, '/discovery/interaction')[0]!) as { batch_id: string; batch_version: number };
  const probes: [string, Parameters<typeof asks>[1], string[]][] = [
    ['the conversation', (api, token) => api.history({ match_id: matchId, cursor: null, limit: 20 }, token), ['not_found']],
    ['a message', (api, token) => api.message({ operation: 'message', meta: meta(), match_id: matchId, text: newAnswers().summary }, token), ['not_found']],
    ['the read position', (api, token) => api.readCursor({ operation: 'read_cursor', match_id: matchId, submission_id: message }, token), ['not_found']],
    ['the person', (api, token) => api.person(matchId, token), ['not_found']],
    ['the end of the match', (api, token) => api.unmatch({ operation: 'unmatch', meta: meta(), match_id: matchId }, token), ['not_found']],
    ['a like from their list', (api, token) => api.interact({ operation: 'interaction', meta: { idempotency_key: newKey(Date.now()), expected_version: 0 }, target_profile_id: profileOf(two), batch_id: theirLike.batch_id, batch_version: theirLike.batch_version, action: 'like' }, token), ['stale_version']],
    ['a pass from their list', (api, token) => api.interact({ operation: 'interaction', meta: { idempotency_key: newKey(Date.now()), expected_version: 0 }, target_profile_id: profileOf(one), batch_id: theirLike.batch_id, batch_version: theirLike.batch_version + 1, action: 'pass' }, token), ['stale_version']],
  ];
  for (const [name, send, codes] of probes) { const said = await asks(stranger, send); assert.ok(codes.includes(said), `${name}: ${said}`); }
  // Their own list of matches is theirs, and empty; by the stores, the conversation and the person are refused alike.
  chat(stranger).showList(); await eventually(() => talk(stranger).list.status === 'ready', 'the third one\'s matches');
  chat(stranger).select(matchId); chat(stranger).openConversation();
  await eventually(() => talk(stranger).conversation.status === 'revoked', 'the refusal');
  await people(stranger).openMatched(matchId);
  assert.deepEqual([talk(stranger).matches.length, talk(stranger).conversation.messages.length, talk(stranger).dot, theirPage(stranger)!.status, theirPage(stranger)!.person === null], [0, 0, false, 'not_given', true]);
  chat(stranger).closeConversation(); chat(stranger).hideList(); people(stranger).close();
  // Nothing of the two has moved by it, by what is asked for and answered from here on.
  const list = answered(one, 'GET /api/v1/chat/matches'), history = answered(one, 'POST /api/v1/chat/history');
  await eventually(() => list() && history(), 'their list and their conversation, read after that', () => { if (!list()) chat(one).refreshList(); if (!history()) chat(one).retryRead(); });
  assert.deepEqual([stood, texts(one).length, talk(one).list.status, talk(one).conversation.status, talk(one).matches.length, talk(one).matches[0]!.version, talk(one).matches[0]!.state], [4, 4, 'ready', 'ready', 1, match!.version, 'open']);
});

test('the notification settings on the real routes, for this installation: the stand-in for a phone\'s permission and token registers it, a kind is turned on and off, a save whose answer was lost is the same command, and a new start reads the same settings by the ID that the phone holds', async () => {
  const settings = () => one.client.notifications, now = () => settings().getSnapshot(), saves = () => went(one, '/notifications/settings');
  await settings().load();
  assert.deepEqual([now().status, now().match, now().message, now().deviceActive, now().cannot], ['ready', false, false, false, undefined]);
  await settings().setKind('match', true);
  assert.deepEqual([now().match, now().message, now().deviceActive, now().error, went(one, '/notifications/device').length], [true, false, true, null, 1]);
  const before = saves().length;
  one.phone.upset('POST /api/v1/notifications/settings', 'lost');
  await settings().setKind('message', true);
  assert.equal(now().error, 'offline');
  await settings().setKind('message', true);
  holds(saves().length === before + 2 && saves()[before] === saves()[before + 1], 'the same command, byte for byte');
  assert.deepEqual([now().match, now().message, now().error], [true, true, null]);
  await settings().setKind('match', false);
  assert.deepEqual([now().match, now().message], [false, true]);
  // The header names this installation on these three routes, and on no other request of the run.
  const named = one.phone.named.filter(({ installation }) => installation), routes = new Set(named.map(({ route }) => route.replace(SERVER, '')));
  holds([...routes].every(route => route.startsWith('/api/v1/notifications')) && routes.size === 3 && new Set(named.map(({ installation }) => installation)).size === 1, 'one ID, on the three routes of the settings alone');
  // After a new start the phone's secure storage gives the same ID, and Glow the same settings. The third person's phone has its own, and no registration.
  await again(one);
  await settings().load();
  assert.deepEqual([now().status, now().match, now().message, now().deviceActive], ['ready', false, true, true]);
  await third.client.notifications.load();
  assert.deepEqual([third.client.notifications.getSnapshot().status, third.client.notifications.getSnapshot().deviceActive, third.client.notifications.getSnapshot().message], ['ready', false, false]);
  const ids = [one, third].map(({ phone }) => (JSON.parse(phone.store.entries.get('glow.installation')!) as { id: string }).id);
  holds(ids[0] !== ids[1] && ids.every(id => /^[0-9a-f-]{36}$/.test(id)), 'each phone has drawn its own');
});

test('the resonance and another kind of connection on the real server: all ten and the number one are one change, the same again costs none, and a kind that is added where people are shown joins the answers after those that they have; both lists are old after each, and are read again', async () => {
  const { member } = one.client;
  await member.read('priorities', 'preferences', 'fields', 'start', 'catalog');
  const priorities = held(one).priorities!, left = priorities.changes.changes_left, version = priorities.version, first = priorities.number_one!;
  const other = (Object.keys(priorities.priorities) as (keyof typeof priorities.priorities)[]).find(category => category !== first)!;
  people(one).show('recommended'); await people(one).ask('recommended');
  const pages = one.phone.count('/discovery/page');
  assert.deepEqual(await save(one, { do: 'priorities', rows: { [other]: { importance: 10 } } }), SAVED);
  await eventually(() => one.phone.count('/discovery/page') > pages && listed(one, 'recommended').knows === null, 'the list, read again after the save');
  assert.deepEqual([held(one).priorities!.priorities[other].importance, held(one).priorities!.changes.changes_left, held(one).priorities!.version, held(one).priorities!.number_one], [10, left - 1, version + 1, first]);
  // The same ten again: Glow takes it, and it costs no change and steps no version.
  assert.deepEqual([await save(one, { do: 'priorities', rows: { [other]: { importance: 10 } } }), held(one).priorities!.changes.changes_left, held(one).priorities!.version], [SAVED, left - 1, version + 1]);
  // Another kind, where people are shown: the set goes with the answers for whoever never made it their own, so one save does both.
  await member.read('preferences', 'fields', 'start', 'catalog');
  const sheet = kindsShown(held(one))!;
  assert.deepEqual([sheet.answers, sheet.follows, sheet.set], [['friendship'], true, ['friendship']]);
  const commands = one.phone.commands().length;
  const outcome = await member.saveKinds({ shown: sheet, ticks: ['friendship', 'creative-collaboration'] });
  // One command, and after it the reading of the open list, which is old by the save.
  assert.deepEqual([outcome, one.phone.commands().slice(commands).map(body => (JSON.parse(body) as { operation?: string }).operation).filter(Boolean)], [{ outcome: SAVED, holds: { set: true, answers: true } }, ['profile_field']]);
  await member.read('preferences', 'fields', 'start');
  assert.deepEqual([held(one).fields!.looking_for.value_ids, shows(one, 'looking_for'), held(one).start!.looking_for_follows, held(one).start!.priorities_from], [['friendship', 'creative-collaboration'], ['friendship', 'creative-collaboration'], true, null]);
  people(one).hide('recommended');
});

test('the end: an unmatch whose answer was lost is the same command as the same button is pressed again, and ends the conversation for both; its history and the person are given to neither any more, and a start of the app shows no match', async () => {
  // Both have the conversation open.
  await opened(one); await opened(two);
  two.phone.upset('POST /api/v1/matches/unmatch', 'lost');
  await chat(two).unmatch();
  assert.deepEqual([talk(two).unmatch, talk(two).conversation.status, texts(two).length], [{ status: 'unknown', error: 'offline' }, 'ready', 4]);
  await chat(two).unmatch();
  const sent = went(two, '/matches/unmatch');
  holds(sent.length === 2 && sent[0] === sent[1], 'the same command, byte for byte');
  assert.deepEqual([talk(two).unmatch, talk(two).conversation.status, talk(two).conversation.messages.length, talk(two).matches.length], [{ status: 'done', error: null }, 'revoked', 0, 0]);
  // The other one's app learns it from its next reading, and lets go of the conversation at once.
  await eventually(() => talk(one).conversation.status === 'revoked' && talk(one).matches.length === 0, 'the end, on the other phone', () => chat(one).refreshList());
  assert.deepEqual([talk(one).conversation.messages.length, talk(one).dot], [0, false]);
  for (const person of [one, two]) {
    assert.equal(await asks(person, (api, token) => api.history({ match_id: matchId, cursor: null, limit: 20 }, token)), 'not_found');
    await people(person).openMatched(matchId);
    assert.deepEqual([theirPage(person)!.status, theirPage(person)!.person === null], ['not_given', true]);
    people(person).close();
  }
  await again(one);
  chat(one).showList(); await eventually(() => talk(one).list.status === 'ready', 'the matches after a start');
  assert.deepEqual([talk(one).matches.length, talk(one).dot], [0, false]);
});

test('secure storage has never held anything but sign-ins and the installation\'s ID: on every phone of the run, each entry is whole in the form that the app writes, with nothing beside its fields', () => {
  // The fields are named here, and not taken from `vault.ts`, so that one more there is seen.
  const form = (value: string, fields: string[], states: string[]) => {
    const entry = JSON.parse(value) as Record<string, unknown>, [, state, token] = Object.values(entry);
    return Object.keys(entry).join() === fields.join() && entry.v === 1 && states.includes(state as string) && typeof token === 'string' && /^[\x21-\x7e]{16,4096}$/.test(token);
  };
  // The installation's ID, which a phone draws at its first use of the notification settings (AC3's brief, D12): a version and a UUID in small letters, and nothing else.
  const installation = (value: string) => { const entry = JSON.parse(value) as Record<string, unknown>; return Object.keys(entry).join() === 'v,id' && entry.v === 1 && typeof entry.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(entry.id); };
  const whole = (name: string, value: string) => (SESSION_NAMES as readonly string[]).includes(name) ? form(value, ['v', 'state', 'refresh'], ['open', 'ending']) : name === 'glow.installation' ? installation(value) : name === CODE_NAME && form(value, ['v', 'step', 'token'], ['verify', 'recover']);
  const written = PHONES.map(({ store }) => [...store.log.flatMap(({ name, value }): [string, string][] => value === null ? [] : [[name, value]]), ...store.entries]);
  assert.ok([romance, friendship, third, one, two].every(({ phone }) => PHONES.includes(phone)) && written.filter(entries => entries.length > 0).length >= 6);
  // Two phones of the run have opened the notification settings, and each holds one installation's ID, written once.
  assert.deepEqual(PHONES.map(({ store }) => store.log.filter(({ name }) => name === 'glow.installation').length).filter(Boolean), [1, 1]);
  for (const [at, entries] of written.entries()) holds(entries.every(([name, value]) => whole(name, value)), `phone ${at + 1} of the run`);
});
