import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Upset } from '../account/testing.ts';
import type { OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ROMANCE } from './held.ts';
import * as at from './press.ts';
import { AREA, backTo, holdsNow, names, on, page, PHOTO, PRESS, text, type Member } from './walking.ts';
import { before, emptied } from './way.ts';

/** On a page that has read what it shows. */
const stands = async (view: 'consent' | 'private_questions') => { const world = await on(view); await world.member.read(...at.SHOWS[view]!); return world; };
/** What the brand corrected in sign-up (AC2's brief, D17; the interface standard 0.5): news that keeps its page, a tick that stands for one consent, and a page that another one opened. */
type On = Awaited<ReturnType<typeof on>>;
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
let version = 1;
const newText = ({ glow }: On) => { glow.catalog.consents.onboarding = { policy_version: `consent.onboarding.v${++version}`, text: 'New.' }; };
const agree = async ({ member }: On) => { assert.equal(page(member), 'consent'); at.tick(member); await at.pressConsent(member); };
const goneBack = async (corrections = 1) => { const world = await on('photo'), { member, account } = world; account.corrections = corrections; await member.read('limits'); backTo(member, 'birth'); await member.read(...at.SHOWS.birth!); return world; };
/** Somebody whose photo is there, and for whom step 5 is the server's own page: the details gave no chart. */
const noChart = async (resolution: OwnBirthInput['resolution'] = 'unavailable', corrections = 1) => { const world = await on('photo'), { member, account, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); account.birth!.resolution = resolution; account.corrections = corrections; account.recompute(glow.catalog); await member.refresh(); await member.read(...at.SHOWS.birth!); assert.equal(page(member), 'birth'); return world; };
const type = (member: Member) => at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' });
const theirs = ({ account, glow }: On, resolution: OwnBirthInput['resolution'] = 'pending') => { account.corrections = 0; account.birth = { ...account.birth!, input_id: '00000000-0000-4000-8000-000000000900', version: (account.birth?.version ?? 0) + 1, resolution, input: { birth_date: account.age.birth_date!, local_time: '01:02:03', time_precision: 'known', place_label: 'Elsewhere', timezone_name: null, timezone_provenance: null } }; account.recompute(glow.catalog); };
const ELSEWHERE = `${WORDS.birth_elsewhere} ${holdsNow('March 2, 1994, at 1:02:03 AM, in Elsewhere')}`;

// -- News that keeps its page ----------------------------------------------------------------------

test('the details were saved elsewhere, and the form is closed: that is news and no error, and it keeps step 5 while the app reads, until the person goes on', async () => {
  const world = await on('birth'), { member, account, glow } = world; type(member); await at.pressBirth(member); theirs(world); await at.saveBirth(member);
  assert.deepEqual([page(member), member.getSeen().way.said?.kind, text(member)], ['birth', 'information', ELSEWHERE]);
  // By what Glow holds, somebody without this line would stand at step 6, and then at step 7.
  await front(world); account.area = AREA; account.profile!.version += 1; account.recompute(glow.catalog); await front(world);
  assert.deepEqual([page(member), text(member)], ['birth', ELSEWHERE]);
  await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['photo', null]);
});
test('the private page went while its answer was being saved: the next page says whether that was saved or that this is not known yet, what they are looking for now, and what is saved already; it asks for nothing, and keeps its page', async () => {
  const looks = ({ account }: On) => { account.fields.looking_for = { ...account.fields.looking_for!, version: account.fields.looking_for!.version + 1, value_ids: ['friendship'] }; };
  const now = WORDS.looking_now('Label of friendship'), consent = OWN.saved_already(OWN.parts.sensitive_consent);
  for (const [what, upset, blind, first] of [['no answer', 'never', [], WORDS.last_unknown], ['no answer, and nothing tells', 'never', ['completion'], WORDS.last_unknown], ['cannot now', 503, [], WORDS.last_unknown], ['a fault', 200, [], WORDS.last_unknown], ['refused', 409, [], WORDS.last_not_saved]] as const) {
    const world = await on('private_questions'), { member, meddle, account, glow } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
    meddle.on = (method, path) => {
      if (method === 'GET') return (blind as readonly string[]).includes(path.replace('profile/', '')) ? 'never' : undefined; if (path !== 'profile/fields') return undefined; looks(world);
      return upset === 'never' ? 'never' : upset === 200 ? { status: 200, body: {} } : upset === 503 ? ANSWERS.error(503, 'provider_unavailable', true) : ANSWERS.error(409, 'state_conflict');
    };
    await at.pressPrivate(member); world.answers();
    assert.deepEqual([page(member), member.getSeen().way.said?.kind, text(member)], ['whom_to_meet', 'information', `${first} ${now} ${consent}`], what); assert.doesNotMatch(text(member)!, /try again|kept/i);
    // Another phone finishes step 4: the page that has the news stays, and one press leads on from it.
    Object.assign(account.preferences, { saved: true, version: account.preferences.version + 1 }); account.recompute(glow.catalog); await front(world);
    assert.deepEqual([page(member), text(member)], ['whom_to_meet', `${first} ${now} ${consent}`], what);
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null], what);
  }
});

// -- Step 5, and "Change the date" -----------------------------------------------------------------

test('the date or the details could not be read in the press: an open form and a closed one say so, and that what stands there can be from before; what else could not be read has the usual line', async () => {
  for (const corrections of [1, 2]) for (const what of ['eligibility/adult', 'birth-input']) {
    // A lost save leaves both in doubt, and one of them cannot be read in the next press. With one correction it was the last, and the form is closed.
    const world = await goneBack(corrections), { member, meddle } = world; type(member); await at.pressBirth(member); let sent = false;
    meddle.on = (method, path) => { if (method !== 'GET') { sent = true; return 'lost'; } return sent && path === what ? 'never' : undefined; }; await at.saveBirth(member); if (page(member) !== 'birth') at.back(member); else assert.equal(text(member), OWN.unknown);
    at.edit(member, { time: '4:13:27 am', place: 'Synthetic Place' }); await at.pressBirth(member); if (member.getSeen().way.check) await at.saveBirth(member); assert.deepEqual([page(member), text(member), at.birthClosed(member.getSeen().held)], ['birth', WORDS.birth_unchecked, corrections === 1], what); world.answers();
  }
  // The server's word that something is old, and then the lists cannot be read: the date and the details can.
  const world = await goneBack(2), { member, account, meddle } = world; type(member); await at.pressBirth(member); account.birth!.version += 1; let sent = false; meddle.on = (method, path) => { if (method !== 'GET') sent = true; return sent && method === 'GET' && path === 'profile/catalog' ? 'never' : undefined; };
  await at.saveBirth(member); assert.deepEqual([page(member), text(member)], ['birth', OWN.unread]);
});
test('each state of the details has its own title: Glow could not use them, could not finish checking them, or the date has changed; a closed form and the first time have the usual one', async () => {
  const { member } = await noChart('unavailable', 0), { held } = member.getSeen(), said = (resolution: OwnBirthInput['resolution']) => at.aboutBirth({ ...held, birth: { ...held.birth!, resolution } }).title;
  assert.deepEqual([said('unavailable'), said('ambiguous'), said('unsupported'), said('missing'), said('pending'), said('resolved'), at.aboutBirth({ ...held, birth: null }).title], [WORDS.again, WORDS.unusable, WORDS.unusable, WORDS.once_more, WORDS.birth, WORDS.birth, WORDS.birth]);
  // The sheet promises no other check: the same ones can have come back unusable.
  assert.equal(at.whatItTakes(held), 'You have used your correction. Saving these does not use a correction.');
});
test('"Change the date" where the way on cannot be read: with no correction left it has no field, and says why the date stays; with one or more it says what the change takes', async () => {
  const world = await goneBack(), { member, account, meddle } = world; at.open(member, 'change_date'); assert.deepEqual(at.aboutNewDate(member.getSeen().held), { field: true, lines: [WORDS.new_date_takes, WORDS.new_date_after] });
  account.corrections = 0; at.edit(member, { new_date: 'March 4, 1994' }); meddle.on = (method, path) => method === 'GET' && path === 'profile/completion' ? 'never' : undefined; await at.pressNewDate(member);
  assert.deepEqual([page(member), member.getSeen().where, at.aboutNewDate(member.getSeen().held)], ['change_date', null, { field: false, lines: ['You have used your correction, so the date stays as it is. Glow support can help with this.'] }]);
  world.answers(); at.back(member); assert.equal(page(member), 'birth');
  const { held } = member.getSeen(); assert.equal(at.aboutNewDate({ ...held, limits: undefined as never }).lines[0], `${OWN.corrections_unknown} ${OWN.under_18_ends}`);
});
test('after the line that the details were saved elsewhere, a press that saves nothing calls nothing saved: what comes next could not be loaded', async () => {
  const world = await noChart(), { member, meddle } = world; type(member); await at.pressBirth(member); theirs(world); meddle.on = (method, path) => method === 'GET' && path === 'profile/completion' ? 'never' : undefined; await at.saveBirth(member);
  assert.deepEqual([text(member), member.getSeen().where], [ELSEWHERE, null]);
  for (const turn of [1, 2]) { await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['birth', OWN.not_next], String(turn)); }
  world.answers(); await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['waiting', null]);
});
test('"This page could not load" goes once the page has loaded', async () => {
  const world = await on('birth'), { member, account, glow, meddle } = world; type(member); await at.pressBirth(member); theirs(world, 'missing'); account.age = { version: account.age.version + 1, birth_date: '1994-03-05' }; account.recompute(glow.catalog);
  meddle.on = (method, path) => method === 'GET' && ['birth-input', 'eligibility/adult'].includes(path) ? 'never' : undefined; await member.moved('age', 'birth'); await at.saveBirth(member);
  assert.deepEqual([page(member), text(member)], ['birth', OWN.not_loaded]); world.answers(); await front(world); assert.deepEqual([page(member), text(member)], ['birth', null]);
});

// -- A tick stands for one consent, as it stood then -----------------------------------------------

const BOXES = {
  'the consent of step 1': { view: 'consent', box: 'agreed', thing: 'consent', path: 'consent', tick: at.tick, press: at.pressConsent, policy: 'consent.onboarding.v1', agreed: at.agreed, name: 'consent' },
  'the consent for the private fields': { view: 'private_questions', box: 'agreed_private', thing: 'sensitive', path: 'consent/sensitive', tick: (member: Member) => { at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); }, press: at.pressPrivate, policy: 'consent.sensitive_profile.v1', agreed: at.agreedPrivately, name: 'sensitive_consent' },
} as const;
for (const [name, { view, box, thing, path, tick, press, policy, agreed, name: command }] of Object.entries(BOXES)) {
  /** Another phone gives it, and takes it back: the text is the same all along. */
  const given = (world: On, ...states: ('accepted' | 'withdrawn')[]) => { for (const state of states) world.account[thing] = { version: (world.account[thing]?.version ?? 0) + 1, state, policy_version: policy }; };
  test(`${name}: given and taken back elsewhere after the box was ticked, the box is empty again and the page says why; a press without a new tick gives nothing`, async () => {
    const world = await stands(view), { member } = world; tick(member); given(world, 'accepted', 'withdrawn'); await member.read(thing); const start = names(world).length;
    assert.deepEqual([page(member), agreed(member.getSeen()), emptied(member.getSeen(), box)], [view, false, true]);
    await press(member); assert.deepEqual([page(member), names(world).slice(start), emptied(member.getSeen(), box)], [view, [], true]); assert.ok([WORDS.consent_missing, WORDS.consent_emptied].includes(text(member) as never), String(text(member)));
    tick(member); assert.deepEqual([agreed(member.getSeen()), emptied(member.getSeen(), box)], [true, false]); await press(member); assert.deepEqual([page(member) === view, names(world)[start]], [false, command]);
  });
  test(`${name}: the same, and the app reads it only by the press, before the save, in the save's own turn, or after the refusal: nothing is given by that tick, and the page says why the box is empty`, async () => {
    for (const how of ['by the refusal', 'in its own turn'] as const) {
      const world = await stands(view), { member, client } = world; tick(member); given(world, 'accepted', 'withdrawn'); const was = world.account[thing]!.version;
      if (how === 'in its own turn') { client.account.away(); void client.account.front(); }
      await press(member); assert.deepEqual([page(member), world.account[thing]!.version, world.account[thing]!.state, text(member)], [view, was, 'withdrawn', WORDS.consent_emptied], how); assert.equal(member.getSeen().way.said?.kind, 'information');
      tick(member); await press(member); assert.deepEqual([page(member) === view, world.account[thing]!.state], [false, 'accepted'], how);
    }
  });
  test(`${name}: given elsewhere and still held, there is no box, and nothing is said of an empty one`, async () => {
    const world = await stands(view), { member } = world; tick(member); given(world, 'accepted'); await member.read(thing); assert.deepEqual([member.getSeen().way.typed[box], emptied(member.getSeen(), box)], [undefined, false]);
    const start = names(world).length; await press(member); assert.equal(names(world).slice(start).includes(command), false); assert.notEqual(page(member), view);
  });
  test(`${name}: their own press gave it and its answer was lost, and then it was taken back elsewhere: the first press after that gives nothing`, async () => {
    const world = await stands(view), { member } = world; tick(member); world.lose(path); await press(member); assert.equal(text(member), OWN.unknown); world.answers(); given(world, 'withdrawn'); const was = world.account[thing]!.version;
    await press(member); assert.deepEqual([page(member), world.account[thing]!.version, agreed(member.getSeen()), emptied(member.getSeen(), box)], [view, was, false, true]);
  });
}
test('step 1 stands as saved, and the consent is taken back elsewhere: the first press is not silent, and says why the box is empty', async () => {
  const world = await on('consent'), { member, account, meddle } = world; at.tick(member); meddle.on = (method, path) => method === 'GET' && path === 'profile/completion' ? 'never' : undefined; await at.pressConsent(member); assert.equal(text(member), OWN.saved_on);
  account.consent = { ...account.consent!, version: 2, state: 'withdrawn' }; world.answers(); await at.pressConsent(member); assert.deepEqual([page(member), text(member), at.agreed(member.getSeen())], ['consent', WORDS.consent_emptied, false]);
  at.tick(member); await at.pressConsent(member); assert.deepEqual([page(member), text(member)], ['looking_for', null]);
});

// -- A page that another one opened leads back to it -----------------------------------------------

test('after the time help or "Change the date", somebody whom Glow has at step 5 is led to where Glow has them next, and not through steps 6 and 7 once more', async () => {
  for (const how of ['time_help', 'change_date'] as const) { const { member } = await noChart(); at.open(member, how); assert.equal(at.back(member), true); assert.deepEqual([page(member), member.getSeen().way.at], ['birth', null]); type(member); await PRESS.birth(member); assert.deepEqual([page(member), text(member)], ['waiting', null], how); }
  const { member } = await noChart(); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 3, 1994' }); await at.pressNewDate(member); assert.deepEqual([page(member), text(member)], ['birth', null]); type(member); await PRESS.birth(member); assert.equal(page(member), 'waiting');
  // Whoever had gone back to step 5 by themselves still goes on one page at a time.
  const { member: back } = await goneBack(); at.open(back, 'time_help'); at.back(back); type(back); await PRESS.birth(back); assert.equal(page(back), 'area');
});
test('what stood typed at step 5 stands there after the time help, also where another phone has done step 5 meanwhile; from there the way leads to where Glow has them', async () => {
  const world = await on('birth'), { member } = world; type(member); at.open(member, 'time_help'); theirs(world); await front(world); assert.equal(page(member), 'time_help'); at.back(member);
  assert.deepEqual([page(member), at.chosenBirth(member.getSeen()).place], ['birth', 'Portland']); await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['birth', ELSEWHERE]); await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['area', null]);
});
test('"Read the new text" at step 4 leads back to step 4, by "Back" too, and from there on to where Glow has the person where only an error had held them there', async () => {
  const begin = async () => { const world = await on('photo', { skip: false }), { member, glow, account } = world; account.sets.orientation = ['queer']; account.preferences.version += 1; glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' }; backTo(member, 'whom_to_meet'); await member.read(...at.SHOWS.whom_to_meet!); await at.pressWhomToMeet(member); assert.equal(text(member), OWN.in_the_way('orientation', 'consent')); return world; };
  for (const [how, leaves] of Object.entries({ '"Back"': async (member: Member) => { at.back(member); }, 'its own button': async (member: Member) => { at.tickPrivate(member); await at.pressPrivate(member); }, '"Skip this page"': at.skipPrivate })) {
    const { member } = await begin(); at.readPrivateText(member); assert.equal(page(member), 'private_questions'); await member.read(...at.SHOWS.private_questions!); await leaves(member); assert.deepEqual([page(member), text(member)], ['whom_to_meet', null], how);
  }
  // Only the error holds them there: by what Glow holds they are at step 7.
  const { member } = await begin(); member.note(member.getSeen().way.of, { at: null }); assert.equal(page(member), 'whom_to_meet'); at.readPrivateText(member); await member.read(...at.SHOWS.private_questions!); at.tickPrivate(member); await at.pressPrivate(member);
  assert.equal(page(member), 'whom_to_meet'); await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['photo', null]);
});
test('somebody who stands at a page that Glow has them at, and has typed something there, comes back to it after a new consent text, also where another phone has done that page meanwhile', async () => {
  const world = await on('area'), { member, account, glow } = world; at.edit(member, { area: '10180' }); newText(world); await front(world); assert.equal(page(member), 'consent');
  account.area = AREA; account.profile!.version += 1; account.recompute(glow.catalog); await agree(world); assert.deepEqual([page(member), text(member), at.chosenArea(member.getSeen())], ['area', null, '10180']);
  // With nothing typed there they are led to where Glow has them.
  const other = await on('area'); newText(other); await front(other); other.account.area = AREA; other.account.profile!.version += 1; other.account.recompute(other.glow.catalog); await agree(other); assert.equal(page(other.member), 'photo');
});
test('the page before the private one is step 3, for whoever comes to it by the way', async () => { const { member } = await on('private_questions', { answer: ROMANCE }); assert.equal(before('private_questions', member.getSeen()), 'about_you'); at.back(member); assert.equal(page(member), 'about_you'); });
test('the sheet of step 5 alone held its page, since Glow had all of it by then and asks once more by now: what its save says stands there, and nobody is led to their own page past it', async () => {
  const world = await on('photo'), { member, account, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); account.birth!.resolution = 'unavailable'; account.recompute(glow.catalog); await member.refresh(); assert.equal(page(member), 'birth');
  at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' }); await at.pressBirth(member); assert.ok(member.getSeen().way.check);
  // The other phone has done it, and the profile shows; then it changes the date.
  account.birth = { ...account.birth!, version: account.birth!.version + 1, resolution: 'resolved' }; glow.work(); await front(world); assert.deepEqual([page(member), member.getSeen().where!.shown], ['birth', 'shown']);
  account.age = { version: account.age.version + 1, birth_date: '1994-03-04' }; account.birth.resolution = 'missing'; account.recompute(glow.catalog); await front(world); await at.saveBirth(member);
  assert.deepEqual([page(member), text(member)?.startsWith(OWN.date_changed('March 4, 1994')), at.chosenBirth(member.getSeen()).place], ['birth', true, 'Portland']);
});
test('a save of the birth details that is refused after one whose answer was lost, with nothing read since: the page says that Glow cannot tell, and not that nothing was saved', async () => {
  const world = await on('birth'), { member, account, meddle } = world, press = async () => { if (!member.getSeen().way.check) await at.pressBirth(member); await at.saveBirth(member); }; type(member); const every = (answer: Upset) => { meddle.on = (method, path) => method !== 'GET' ? answer : path === 'eligibility/adult' ? undefined : 'never'; };
  every('lost'); await press(); assert.ok(account.birth); every(ANSWERS.error(409, 'state_conflict')); await press(); assert.deepEqual([page(member), text(member)], ['birth', OWN.unknown]); world.answers(); const start = names(world).length; await front(world); await PRESS.birth(member); assert.deepEqual([page(member), text(member), names(world).length], ['area', null, start]);
});
test('somebody who stands back at step 5 and is paused by now, with their consent taken back elsewhere: the consent opens over the page, and leads back to what stands there', async () => {
  const world = await noChart(), { member, account, glow } = world; type(member); account.profile!.visibility = 'paused'; await at.pressBirth(member); account.consent = { ...account.consent!, version: 9, state: 'withdrawn' }; account.recompute(glow.catalog); await front(world); if (page(member) !== 'birth') return assert.fail(page(member));
  await at.saveBirth(member); assert.equal(page(member), 'your_consent'); await member.read(...at.SHOWS.your_consent!); at.tick(member); await at.pressGive(member); assert.deepEqual([page(member), at.chosenBirth(member.getSeen()).place], ['birth', 'Portland']); await PRESS.birth(member); assert.equal(page(member), 'own');
});
test('"Change the date" that closed with the last correction does not open again by itself where their number cannot be read any more', async () => {
  const world = await noChart(), { member, account } = world; at.open(member, 'change_date'); assert.equal(page(member), 'change_date'); account.corrections = 0; await member.read('limits'); assert.deepEqual([page(member), member.getSeen().way.at], ['birth', null]);
  type(member); world.meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined; await member.moved('limits'); assert.deepEqual([page(member), member.getSeen().held.limits], ['birth', undefined]);
});
