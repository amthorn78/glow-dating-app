import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Upset } from '../account/testing.ts';
import { syntheticSelection } from '../media/policy.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, ROMANCE } from './held.ts';
import * as at from './press.ts';
import { BIRTH, memberWorld, quiet } from './testing.ts';
import { ageOf, sayDate } from './typed.ts';
import { before, pageOf } from './way.ts';

/** The pages' own presses, on the stand-in: what each sends, what it says, and where it leaves the person (AC2-B's checks 2 to 6 and 9). */
type World = ReturnType<typeof memberWorld>;
type Member = Awaited<ReturnType<World['signedIn']>>['member'];
const page = (member: Member) => pageOf(member.getSeen()), said = (member: Member) => member.getSeen().way.said, text = (member: Member) => said(member)?.text ?? null;
const PHOTO = syntheticSelection();
const names = (world: World) => world.intents().map(intent => intent.operation === 'profile_field' ? intent.field : intent.operation === 'media' ? intent.action : intent.operation);
/** Each step as a person walks it, by its page's own button. */
const STEPS = {
  date: async (member: Member) => { at.edit(member, { date: sayDate(BIRTH.date) }); await at.pressDate(member); },
  consent: async (member: Member) => { at.tick(member); await at.pressConsent(member); },
  looking_for: async (member: Member, answer: string = ROMANCE) => { at.edit(member, { looking_for: answer }); await at.pressLookingFor(member); },
  about_you: async (member: Member) => { at.edit(member, { name: ' Made Up ', gender: ['woman'] }); await at.pressAboutYou(member); },
  private_questions: async (member: Member) => { await at.skipPrivate(member); },
  whom_to_meet: async (member: Member) => { await at.pressWhomToMeet(member); },
  birth: async (member: Member) => { at.edit(member, { time: '4:13:27 am', precision: 'approximate', place: `  ${BIRTH.place_label} ` }); await at.pressBirth(member); await at.saveBirth(member); },
  area: async (member: Member) => { at.edit(member, { area: '35620' }); await at.pressArea(member, [{ id: '35620' }]); },
  photo: async (member: Member) => { await at.addPhoto(member, PHOTO); await at.pressPhoto(member); },
} as const;
const ORDER = Object.keys(STEPS) as (keyof typeof STEPS)[];
/** Somebody who stands on a page of sign-up, by the way that leads there. */
async function on(view: keyof typeof STEPS, answer: string = ROMANCE, world = memberWorld()) {
  const client = await world.signedIn(), { member } = client;
  for (const each of ORDER) { if (each === view) break; if (each === 'private_questions' && answer !== ROMANCE) continue; assert.equal(page(member), each, `${view}: ${text(member)}`); if (each === 'looking_for') await STEPS.looking_for(member, answer); else await STEPS[each](member); assert.equal(text(member), null, each); }
  assert.equal(page(member), view);
  return { ...world, client, member, account: world.glow.of() };
}

test('the whole way by the pages\' own buttons, with romance and without: each leads to the next, and what goes out is in D11\'s order', async () => {
  for (const answer of [ROMANCE, 'friendship']) {
    const world = await on('photo', answer), { member, glow } = world;
    await at.addPhoto(member, PHOTO);
    assert.deepEqual([page(member), text(member)], ['photo', null], 'the page stays, and shows that the photo is being checked');
    await at.pressPhoto(member); assert.equal(page(member), 'waiting');
    glow.work(); await at.askAgain(member);
    assert.equal(page(member), 'ready'); at.leaveReady(member); assert.equal(page(member), 'own');
    assert.deepEqual(names(world), ['adult_check', 'consent', 'profile', 'looking_for', 'gender', 'filters', 'preferences', 'birth_input', 'area', 'request_upload']);
    assert.deepEqual([glow.of().profile!.display_name, glow.of().fields.looking_for!.value_ids, glow.of().sets, glow.of().preferences.follows], ['Made Up', [answer], { gender: [ALL], orientation: [ALL], looking_for: [answer], relationship_status: [ALL] }, true]);
    assert.deepEqual(glow.of().birth!.input, { birth_date: BIRTH.date, local_time: BIRTH.local_time, time_precision: 'approximate', place_label: BIRTH.place_label, timezone_name: null, timezone_provenance: null });
  }
});

test('"Back" goes to the page before with what was saved, sends nothing, and each "Continue" leads one page on again; the first page has none', async () => {
  for (const [answer, path] of [[ROMANCE, ORDER], ['friendship', ORDER.filter(view => view !== 'private_questions')]] as const) {
    const world = await on('photo', answer), { member, sent } = world, commands = sent().length, seen: string[] = [page(member)];
    while (at.back(member)) seen.push(page(member));
    assert.deepEqual(seen, [...path].reverse());
    assert.equal(before('date', member.getSeen()), null);
    assert.deepEqual([at.chosenName(member.getSeen()), at.chosenGender(member.getSeen()), at.chosenAnswer(member.getSeen()), at.chosenGenders(member.getSeen()), at.chosenBirth(member.getSeen())], ['Made Up', ['woman'], answer, [ALL], { time: '4:13:27 AM', precision: 'approximate', place: BIRTH.place_label }]);
    const forth = { date: at.pressDate, consent: at.pressConsent, looking_for: at.pressLookingFor, about_you: at.pressAboutYou, private_questions: at.pressPrivate, birth: at.pressBirth, area: (one: Member) => at.pressArea(one, [{ id: '35620' }]) };
    for (const view of path) { assert.equal(page(member), view); if (view === 'photo') break; if (view === 'whom_to_meet') await at.pressWhomToMeet(member); else await forth[view](member); assert.equal(text(member), null, view); }
    // Only step 4 saves again what it shows: the ages and then the genders.
    assert.equal(sent().length - commands, 2);
  }
});
test('what was typed and not saved is still there after "Back", and is gone once it is saved', async () => {
  const { member } = await on('about_you');
  at.edit(member, { name: 'Half a Na', gender: ['man'] });
  assert.ok(at.back(member)); assert.equal(page(member), 'looking_for');
  await at.pressLookingFor(member);
  assert.deepEqual([page(member), at.chosenName(member.getSeen()), at.chosenGender(member.getSeen())], ['about_you', 'Half a Na', ['man']]);
  await at.pressAboutYou(member); assert.deepEqual(member.getSeen().way.typed, {});
});
test('a date that was saved is not opened again by "Back": step 1 goes on from it and sends nothing', async () => {
  const { member, sent } = await on('consent'), before = sent().length;
  assert.ok(at.back(member)); assert.equal(page(member), 'date');
  at.edit(member, { date: 'March 3, 1994' }); await at.pressDate(member);
  assert.deepEqual([page(member), sent().length], ['consent', before]);
});

// -- What each person leaves to the next ---------------------------------------------------------

test('a sign-out, a session\'s end and another sign-in leave nothing of what was typed, chosen or passed over, and a press of the first writes nothing for the second', async () => {
  for (const way of ['a sign-out', 'an end', 'another sign-in'] as const) {
    const world = await on('about_you'), { member, client: { account, sessions }, server } = world, first = member.getSeen().way;
    at.edit(member, { name: 'The First', gender: ['man'], orientation: ['queer'], time: '1:02 AM', place: 'Their Place' }); member.note(first.of, { passed: true });
    let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; });
    server.upset('api/v1/profile', async answer => { await until; return answer; });
    const pressed = at.pressAboutYou(member); await quiet();
    if (way === 'a sign-out') await account.signOut(); else if (way === 'an end') { server.end(server.sessions[0]!); await sessions.ask('access'); } else await account.signIn('another@example.invalid', 'another password');
    const empty = member.getSeen().way;
    assert.notEqual(empty.of, first.of);
    assert.deepEqual({ ...empty, of: null }, { of: null, at: null, looking_for: null, passed: false, first: 'no', last: null, typed: {}, pressing: false, said: null, check: null }, way);
    go(); await pressed; await quiet();
    assert.deepEqual([member.getSeen().way.typed, member.getSeen().way.said, member.getSeen().way.looking_for], [{}, null, null], way);
    member.note(first.of, { looking_for: 'friendship' }); assert.equal(member.getSeen().way.looking_for, null);
    if (way !== 'another sign-in') await account.signIn('another@example.invalid', 'another password');
    await quiet();
    assert.equal(page(member), 'date');
  }
});
test('signing out from each step and signing in again opens that step; from step 3 before its save it opens step 2, whose answer waited in memory', async () => {
  for (const [view, answer] of [...ORDER.map(each => [each, ROMANCE] as const), ['whom_to_meet', 'friendship'] as const]) {
    const { member, client: { account } } = await on(view, answer);
    await account.signOut(); await account.signIn('someone@example.invalid', 'a long password'); await quiet();
    // Passed over is remembered for this sign-in alone, so the two questions are asked once more, until step 4 is saved (D11).
    assert.equal(page(member), view === 'about_you' ? 'looking_for' : view === 'whom_to_meet' && answer === ROMANCE ? 'private_questions' : view, `${view}, ${answer}`);
  }
});

// -- A birth detail goes out only as it was shown ------------------------------------------------

test('no birth detail goes out before the three were shown together, and what goes out is what was shown', async () => {
  const world = await on('birth'), { member, sent } = world, start = sent().length;
  at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland, Oregon' });
  await at.saveBirth(member); assert.equal(sent().length, start, 'without the sheet there is nothing to save');
  await at.pressBirth(member); await quiet();
  assert.deepEqual([sent().length, member.getSeen().way.check], [start, { birth_date: BIRTH.date, local_time: '06:40:00', time_precision: 'known', place_label: 'Portland, Oregon', change: { do: 'birth_input', local_time: '06:40:00', time_precision: 'known', place_label: 'Portland, Oregon' } }]);
  at.keepEditing(member); await at.saveBirth(member); assert.equal(sent().length, start, 'nor once it was closed');
  await at.pressBirth(member); await at.saveBirth(member);
  assert.deepEqual([page(member), world.intents().at(-1)], ['area', { ...world.intents().at(-1), input: { birth_date: BIRTH.date, local_time: '06:40:00', time_precision: 'known', place_label: 'Portland, Oregon', timezone_name: null, timezone_provenance: null } }]);
});
test('what is missing or cannot be read at step 5 is said, each at its own field, and nothing goes out', async () => {
  const { member, sent } = await on('birth'), start = sent().length;
  for (const [typed, spot, words] of [[{}, 'time', WORDS.time_missing], [{ time: 'dawn' }, 'time', OWN.time_unclear], [{ time: '6:40' }, 'precision', WORDS.nothing_chosen], [{ precision: 'known' }, 'place', OWN.place_missing], [{ place: ' ' }, 'place', OWN.place_missing], [{ place: 'x'.repeat(201) }, 'place', OWN.place_long]] as const) {
    at.edit(member, typed); await at.pressBirth(member);
    assert.deepEqual([said(member)!.at, text(member), member.getSeen().way.check, sent().length], [spot, words, null, start]);
  }
});
test('the date was changed elsewhere: nothing goes out before the page has shown the new one, with the number of corrections left', async () => {
  for (const when of ['before the sheet closes', 'while the sheet stands, and the page has seen it'] as const) {
    const { member, account, sent } = await on('birth'), start = sent().length;
    at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' }); await at.pressBirth(member);
    account.age = { version: account.age.version + 1, birth_date: '1994-03-03' }; account.corrections = 0;
    if (when !== 'before the sheet closes') await member.refresh();
    await at.saveBirth(member);
    assert.deepEqual([sent().length, text(member), member.getSeen().way.check, member.getSeen().held.age!.birth_date, at.correctionsLeft(member.getSeen().held)], [start, OWN.date_changed('March 3, 1994'), null, '1994-03-03', 0], when);
    assert.deepEqual(at.chosenBirth(member.getSeen()), { time: '6:40 am', precision: 'known', place: 'Portland' }, 'what was typed stays');
    await at.pressBirth(member); assert.equal(member.getSeen().way.check!.birth_date, '1994-03-03'); await at.saveBirth(member);
    assert.equal(account.birth!.input.birth_date, '1994-03-03');
  }
});
test('while no age state is held no save goes out, and no request of step 5 gives a date that the person did not change', async () => {
  const { member, server, sent, intents, account } = await on('birth'), start = sent().length;
  at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' }); await at.pressBirth(member);
  // A save whose answer is lost, and the readings after it: what is held of the age goes.
  server.upset('eligibility/adult', 'never'); account.birth = null; await at.saveBirth(member);
  assert.deepEqual([sent().length, text(member)], [start, WORDS.birth_unchecked]);
  const seen = member.getSeen(); assert.equal(at.lacks('birth', { ...seen.held, age: undefined }), true);
  await at.pressBirth(member); const change = member.getSeen().way.check!.change; assert.ok(!('birth_date' in change)); await at.saveBirth(member);
  assert.equal((intents().at(-1) as { input: { birth_date: string } }).input.birth_date, BIRTH.date);
});
test('the number of corrections cannot be read: the form stays open and says so, and so does the page of the date', async () => {
  const { member, account } = await on('birth'), { held } = member.getSeen(), blind = { ...held, limits: undefined };
  assert.deepEqual([at.lacks('birth', blind), at.birthClosed(blind), at.whatItTakes(blind)], [false, false, OWN.corrections_unknown]);
  account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: 1, resolution: 'pending', input: { birth_date: BIRTH.date, local_time: '01:02:03', time_precision: 'known', place_label: 'P', timezone_name: null, timezone_provenance: null } };
  await member.read('birth'); const pending = member.getSeen().held; assert.equal(pending.birth!.resolution, 'pending');
  assert.deepEqual([at.birthClosed({ ...pending, limits: undefined }), at.birthClosed({ ...pending, limits: { ...pending.limits!, birth_date: { corrections_left: 0 } } }), at.aboutTheDate({ ...pending, limits: undefined })], [false, true, OWN.corrections_unknown]);
});
test('with none left the form is closed while the details are `pending` or `resolved`, and open in the four other states; what a save takes is said for each', async () => {
  const { member } = await on('area'), { held } = member.getSeen(), of = (resolution: 'pending' | 'resolved' | 'missing' | 'ambiguous' | 'unsupported' | 'unavailable', left: number) => ({ ...held, birth: { ...held.birth!, resolution }, limits: { ...held.limits!, birth_date: { corrections_left: left } } });
  for (const resolution of ['pending', 'resolved'] as const) assert.deepEqual([at.birthClosed(of(resolution, 0)), at.birthClosed(of(resolution, 1)), at.whatItTakes(of(resolution, 1)), at.whatItTakes(of(resolution, 2))], [true, false, OWN.uses_one, OWN.uses_one_of(2)]);
  for (const resolution of ['missing', 'ambiguous', 'unsupported', 'unavailable'] as const) assert.deepEqual([at.birthClosed(of(resolution, 0)), at.whatItTakes(of(resolution, 0)), at.whatItTakes(of(resolution, 1)), at.whatItTakes(of(resolution, 3))], [false, WORDS.used_check, `${WORDS.one_left} ${WORDS.free}`, `${OWN.many_left(3)} ${WORDS.free}`]);
  assert.deepEqual([0, 1].map(left => at.heldDateLine(of('pending', left))), [OWN.date_held, OWN.date_held_change], 'step 1 names no way that is not there');
  const first = (left: number) => ({ ...of('pending', left), birth: null });
  assert.deepEqual([0, 1, 2].map(left => at.whatItTakes(first(left))), [OWN.correct_never, WORDS.correct_once, OWN.correct_many(2)]);
});
test('pressing on with nothing changed says so where no chart came out, asks again where only that can help, and goes on while one is worked out', async () => {
  for (const [resolution, expected] of [['ambiguous', 'said'], ['unsupported', 'said'], ['unavailable', 'sheet'], ['missing', 'sheet']] as const) {
    const { member, account, sent } = await on('area'), start = sent().length;
    account.birth!.resolution = resolution; await member.refresh(); assert.equal(page(member), 'birth', resolution);
    await at.pressBirth(member);
    assert.deepEqual([text(member), member.getSeen().way.check !== null, sent().length], [expected === 'said' ? WORDS.nothing_changed : null, expected === 'sheet', start], resolution);
  }
});
test('a date under 18 at "Change the date", then the right date, then the details: the form is open with none left, and the save is taken', async () => {
  const { member, account } = await on('area');
  at.back(member); assert.equal(page(member), 'birth'); at.open(member, 'change_date'); assert.equal(page(member), 'change_date');
  at.edit(member, { new_date: 'January 1, 2015' }); await at.pressNewDate(member);
  assert.deepEqual([page(member), account.age.birth_date, member.getSeen().way.typed.new_date], ['under_18', null, undefined]);
  at.enterAgain(member); assert.deepEqual([page(member), member.getSeen().way.typed.date], ['date', undefined]);
  await STEPS.date(member);
  assert.deepEqual([page(member), account.corrections, account.birth!.resolution, at.birthClosed(member.getSeen().held)], ['birth', 0, 'missing', false]);
  at.open(member, 'change_date'); assert.equal(page(member), 'birth', 'no correction is left for the date');
  await at.pressBirth(member); assert.equal(at.whatItTakes(member.getSeen().held), WORDS.used_check); await at.saveBirth(member);
  assert.deepEqual([page(member), account.birth!.resolution, text(member)], ['area', 'pending', null]);
  // Now they are worked on, and none is left: no form.
  at.back(member); assert.deepEqual([page(member), at.birthClosed(member.getSeen().held)], ['birth', true]);
});
test('a date under 18, a future one, an impossible one and one that is none are each refused in words, and none is called saved', async () => {
  const { member, account, sent } = await on('date'), NOW = Date.now();
  for (const [typed, words, goes] of [['', OWN.date_missing, false], ['soon', OWN.date_unclear, false], ['February 30, 1994', OWN.no_such_date, false], ['January 1, 2126', WORDS.not_come, true]] as const) {
    const start = sent().length; at.edit(member, { date: typed }); await at.pressDate(member);
    assert.deepEqual([page(member), text(member), said(member)!.at, said(member)!.kind, sent().length - start, member.getSeen().way.typed.date, account.age.birth_date], ['date', words, 'date', 'error', goes ? 1 : 0, typed, null], typed);
  }
  at.edit(member, { date: '1/1/2015' });
  assert.deepEqual(at.dateLine('1/1/2015', NOW), { text: `January 1, 2015. ${WORDS.makes(ageOf('2015-01-01', NOW)!)}`, wrong: false }, 'the app makes no check of its own for 18');
  await at.pressDate(member); assert.deepEqual([page(member), account.age.birth_date, member.getSeen().way.typed], ['under_18', null, {}]);
});
test('whoever can give no date any more meets step 1 with no field; where the number is not known nobody is shut out', async () => {
  const { member, account } = await on('date'), { held } = member.getSeen(); account.corrections = 0; await member.read('limits');
  const { noDateLeft } = await import('./way.ts');
  assert.deepEqual([noDateLeft(member.getSeen().held), noDateLeft(held), noDateLeft({ ...held, limits: undefined })], [true, false, false]);
});

// -- The two private questions -------------------------------------------------------------------

test('"Skip this page", and "Continue" with nothing chosen and the box ticked, send nothing; the page is not asked again in this run', async () => {
  for (const button of [at.skipPrivate, at.pressPrivate]) {
    const { member, sent, account } = await on('private_questions'), start = sent().length;
    at.tickPrivate(member); assert.ok(at.agreedPrivately(member.getSeen()));
    if (button === at.skipPrivate) at.edit(member, { orientation: ['queer'] });
    await button(member);
    assert.deepEqual([page(member), sent().length, account.sensitive, member.getSeen().way.typed], ['whom_to_meet', start, null, {}]);
    await member.refresh(); assert.equal(page(member), 'whom_to_meet');
  }
});
test('a private answer goes out only after its consent, which goes out only with an answer; without the box nothing goes', async () => {
  const world = await on('private_questions'), { member, sent } = world, start = sent().length;
  at.edit(member, { orientation: ['queer'], relationship_status: null }); await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member), said(member)!.at, sent().length], ['private_questions', WORDS.consent_missing, 'agree', start]);
  at.tickPrivate(member); await at.pressPrivate(member);
  assert.deepEqual([page(member), names(world).slice(start)], ['whom_to_meet', ['sensitive_consent', 'orientation']], 'the question left open is not sent');
  // Back again: the answer stands, and "Continue" sends nothing.
  at.back(member); assert.deepEqual(at.privateAnswer(member.getSeen(), 'orientation'), ['queer']);
  await at.pressPrivate(member); assert.deepEqual([page(member), sent().length], ['whom_to_meet', start + 2]);
  // Left open now, it is taken back.
  at.back(member); at.edit(member, { orientation: null }); await at.pressPrivate(member);
  assert.deepEqual([page(member), world.account.fields.orientation!.value_ids], ['whom_to_meet', ['not-stated']]);
});
test('a private text that has changed is shown anew: the tick of the old one counts for nothing', async () => {
  const { member, glow, sent } = await on('private_questions'), start = sent().length;
  at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
  glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' };
  await at.pressPrivate(member);
  assert.deepEqual([page(member), said(member)!.at, at.agreedPrivately(member.getSeen()), at.newPrivateText(member.getSeen()), glow.of().sensitive], ['private_questions', 'agree', false, true, null]);
  await at.pressPrivate(member); assert.equal(sent().length - start, 1, 'only the consent of the first press went out, and was refused');
  at.tickPrivate(member); await at.pressPrivate(member); assert.equal(page(member), 'whom_to_meet');
});
test('whoever looks for something else meets no private page, on or back, also after a romance that was changed', async () => {
  const { member } = await on('private_questions');
  at.back(member); at.back(member); assert.equal(page(member), 'looking_for');
  await STEPS.looking_for(member, 'friendship'); await at.pressAboutYou(member);
  assert.equal(page(member), 'whom_to_meet'); at.back(member); assert.equal(page(member), 'about_you');
});

// -- Consent, and what the console switches ------------------------------------------------------

test('the consent goes out with the version that was shown, and a text that has changed is shown anew', async () => {
  const { member, glow, intents } = await on('consent');
  await at.pressConsent(member); assert.deepEqual([text(member), said(member)!.at], [WORDS.consent_missing, 'agree']);
  at.tick(member); glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'A new text.' };
  await at.pressConsent(member);
  assert.deepEqual([(intents().at(-1) as { policy_version: string }).policy_version, text(member), at.agreed(member.getSeen()), at.newText(member.getSeen()), glow.of().consent], ['consent.onboarding.v1', `${WORDS.consent_changed} ${WORDS.consent_changed_text}`, false, true, null]);
  const start = intents().length; await at.pressConsent(member); assert.equal(intents().length, start);
  at.tick(member); await at.pressConsent(member); assert.deepEqual([page(member), glow.of().consent!.policy_version], ['looking_for', 'consent.onboarding.v2']);
});
test('step 4 gives no set that the server refuses: everyone alone or not at all, none empty, no value twice', async () => {
  const { member, sent } = await on('whom_to_meet'), chosen = () => at.chosenGenders(member.getSeen()), start = sent().length;
  assert.deepEqual([chosen(), at.chosenAges(member.getSeen())], [[ALL], { from: '18', to: '' }]);
  at.chooseGender(member, 'man'); assert.deepEqual(chosen(), ['man']);
  at.chooseGender(member, 'woman'); at.chooseGender(member, 'man'); at.chooseGender(member, 'man'); assert.deepEqual(chosen(), ['woman', 'man']);
  at.edit(member, { genders: ['man', 'man', 'woman'] }); assert.deepEqual(chosen(), ['man', 'woman']);
  at.edit(member, { genders: ['man', ALL] }); assert.deepEqual(chosen(), [ALL]);
  at.chooseGender(member, ALL); assert.deepEqual(chosen(), []);
  await at.pressWhomToMeet(member); assert.deepEqual([text(member), said(member)!.at], [WORDS.no_gender, 'genders']);
  at.chooseGender(member, ALL);
  for (const ages of [{ from: '17', to: '' }, { from: '40', to: '30' }, { from: '', to: '30' }, { from: '20', to: 'x' }]) { at.edit(member, ages); await at.pressWhomToMeet(member); assert.deepEqual([text(member), said(member)!.at], [OWN.ages_wrong, 'ages']); }
  assert.equal(sent().length, start);
});
test('gender\'s switch goes off while the page stands on a narrower choice: nothing is saved as everyone by itself, the page says what changed, and the next press saves everyone', async () => {
  const { member, glow, account } = await on('whom_to_meet');
  at.chooseGender(member, 'man'); at.edit(member, { from: '30' }); glow.catalog.gender.narrowable = false;
  await at.pressWhomToMeet(member);
  assert.deepEqual([page(member), account.preferences.saved, account.preferences.minimum_age, text(member), at.gendersOff(member.getSeen()), at.chosenGenders(member.getSeen())], ['whom_to_meet', false, 30, `${OWN.genders_off} ${OWN.saved_already('the ages')}`, true, [ALL]]);
  await at.pressWhomToMeet(member);
  assert.deepEqual([page(member), account.preferences.saved, account.sets.gender], ['birth', true, [ALL]]);
  // Off from the start, the page stands on everyone and says nothing of a change.
  const world = memberWorld(); world.glow.catalog.gender.narrowable = false; const other = await on('whom_to_meet', ROMANCE, world);
  assert.deepEqual([at.gendersOff(other.member.getSeen()), at.chosenGenders(other.member.getSeen())], [false, [ALL]]);
});
test('another set that stands in the way is named before anything goes out, and goes back to everyone only by the person\'s own choice', async () => {
  const { member, account, sent } = await on('whom_to_meet'), start = sent().length;
  account.sets.orientation = ['queer']; account.preferences.version += 1; await member.read('preferences');
  await at.pressWhomToMeet(member);
  assert.deepEqual([text(member), sent().length], [OWN.in_the_way('orientation', 'consent'), start]);
  at.putBack(member, 'orientation'); await at.pressWhomToMeet(member);
  assert.deepEqual([page(member), account.sets], ['birth', { gender: [ALL], orientation: [ALL], looking_for: [ROMANCE], relationship_status: [ALL] }]);
});
test('an answer of step 2 that Glow no longer offers is asked for again, and is never sent', async () => {
  const { member, glow, sent } = await on('about_you', 'friendship'), start = sent().length;
  glow.catalog.looking_for_answers = glow.catalog.looking_for_answers.filter(({ id }) => id !== 'friendship'); await member.refresh();
  assert.deepEqual([page(member), at.answerGone(member.getSeen()), at.chosenAnswer(member.getSeen())], ['looking_for', true, null]);
  await at.pressLookingFor(member); assert.deepEqual([text(member), sent().length], [OWN.gone, start]);
});

// -- What a press comes to -----------------------------------------------------------------------

const UPSETS: Record<string, [Upset, string]> = { 'no answer': ['lost', OWN.unknown], 'an answer that is none': [() => ({ status: 200, body: {} }), OWN.fault], 'a limit': [ANSWERS.error(429, 'rate_limited'), WORDS.not_saved], '`provider_unavailable`': [ANSWERS.error(503, 'provider_unavailable', true), OWN.unavailable], '`state_conflict`': [ANSWERS.error(409, 'state_conflict'), OWN.conflict] };
test('after each answer that is no success the page says so, keeps what was typed, and the same button goes on', async () => {
  for (const [way, [upset, words]] of Object.entries(UPSETS)) {
    const { member, server } = await on('area');
    at.edit(member, { search: 'New York', area: '35620' });
    server.upset('profile/area', upset); if (way === 'no answer') server.upset('profile/area', 'never');
    await at.pressArea(member, [{ id: '35620' }]);
    if (page(member) !== 'area') { assert.ok(way === 'no answer' || way === 'an answer that is none'); continue; }
    assert.deepEqual([text(member), said(member)!.kind, member.getSeen().way.typed.area, member.getSeen().way.typed.search], [words, 'error', '35620', 'New York'], way);
    await at.pressArea(member, [{ id: '35620' }]);
    assert.deepEqual([page(member), text(member)], ['photo', null], way);
  }
});
test('what the same press saved before the change that failed is said: at step 3 the name, at step 4 the ages', async () => {
  const three = await on('about_you'); three.server.upset('profile/fields', answer => answer, 'never'); at.edit(three.member, { name: 'Made Up', gender: ['woman'] });
  three.server.upset('profile/fields', 'never'); await at.pressAboutYou(three.member);
  assert.match(text(three.member)!, /Saved already: your name/);
  const four = await on('whom_to_meet'); four.server.upset('api/v1/profile/preferences', answer => answer, answer => answer, 'never'); await at.pressWhomToMeet(four.member);
  assert.equal(text(four.member), `${OWN.unknown} ${OWN.saved_already('the ages')}`);
});
test('a second press while one runs sends nothing, and nothing on the page moves meanwhile', async () => {
  const { member, server, sent } = await on('whom_to_meet'), start = sent().length;
  let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; });
  server.upset('profile/filters', answer => answer, async answer => { await until; return answer; });
  const first = at.pressWhomToMeet(member); await quiet(); await at.pressWhomToMeet(member); at.edit(member, { from: '99' });
  assert.deepEqual([member.getSeen().way.pressing, at.back(member), page(member), member.getSeen().way.typed.from], [true, true, 'whom_to_meet', undefined]);
  go(); await first;
  assert.deepEqual([page(member), sent().length - start, member.getSeen().way.pressing], ['birth', 2, false]);
});
test('a change that was saved and whose completion cannot be read: the page stays with its form, and asking again leads on', async () => {
  const { member, server } = await on('area');
  at.edit(member, { area: '35620', search: 'New' }); server.upset('profile/completion', 'never'); await at.pressArea(member, [{ id: '35620' }]);
  assert.deepEqual([member.getSeen().where, member.getSeen().trouble, page(member), said(member)!.kind, text(member)], [null, 'no_answer', 'area', 'success', OWN.saved_on]);
  await at.askAgain(member); assert.deepEqual([page(member), text(member)], ['photo', null]);
});

test('with no change of gender left the answer that is held stands, and the rest of the page is saved all the same; before the last one the page says so', async () => {
  const { member, account } = await on('whom_to_meet'); at.back(member); at.back(member); assert.equal(page(member), 'about_you');
  const left = () => at.changesLeft(member.getSeen().held, 'gender');
  assert.deepEqual(left(), { last: false, until: null });
  account.limits.gender = { changes_left: 1, next_change_at: null }; await member.read('limits'); assert.deepEqual(left(), { last: true, until: null });
  // The last one was used elsewhere meanwhile.
  account.limits.gender = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' };
  at.edit(member, { name: 'New Name', gender: ['man'] }); await at.pressAboutYou(member);
  assert.deepEqual([page(member), left().until, at.chosenGender(member.getSeen())], ['about_you', '2027-01-26T10:00:00Z', ['woman']]);
  assert.match(text(member)!, /You can change this again from January 2\d, 2027/); assert.match(text(member)!, /Saved already: your name\.$/);
  await at.pressAboutYou(member);
  assert.deepEqual([page(member), account.fields.gender!.value_ids, account.profile!.display_name], ['private_questions', ['woman'], 'New Name']);
});

// -- What the independent read found ------------------------------------------------------------

test('a save that failed keeps the person on its page with its words, also where the server\'s own page is a later one by then; and one that is held by then needs none', async () => {
  // Step 5: 6:40 is saved, its answer is lost and so are the readings after it. Then 7:00 meets the version that moved.
  const five = await on('birth'), { member, server, account } = five, save = async (time: string) => { at.edit(member, { time, precision: 'known', place: 'Portland' }); await at.pressBirth(member); await at.saveBirth(member); };
  server.upset('api/v1/birth-input', 'lost', 'never'); server.upset('profile/completion', 'never'); await save('6:40 am');
  assert.deepEqual([page(member), text(member)], ['birth', OWN.unknown]);
  await save('7:00 am');
  assert.deepEqual([page(member), text(member), account.birth!.input.local_time, at.chosenBirth(member.getSeen()).time], ['birth', `${OWN.details_changed} ${OWN.now_holds('March 2, 1994, at 6:40 AM, in Portland')}`, '06:40:00', '7:00 am']);
  // One correction would now be used, and the sheet says so before anything goes out.
  await at.pressBirth(member); assert.equal(at.whatItTakes(member.getSeen().held), OWN.uses_one); await at.saveBirth(member);
  assert.deepEqual([page(member), account.birth!.input.local_time], ['area', '07:00:00']);
  // Step 6: the first area was saved unseen, and another one was chosen.
  server.upset('profile/area', 'lost', 'never'); server.upset('profile/completion', 'never');
  at.edit(member, { area: '35620' }); await at.pressArea(member, [{ id: '35620' }]); assert.equal(text(member), OWN.unknown);
  at.edit(member, { area: '10180' }); await at.pressArea(member, [{ id: '10180' }]);
  assert.deepEqual([page(member), account.area, text(member)], ['area', '35620', `${OWN.changed} ${OWN.now_holds('Area 35620')}`]);
  await at.pressArea(member, [{ id: '10180' }]); assert.deepEqual([page(member), account.area], ['photo', '10180']);
  // A lost answer whose change is held by the reading after it: the person goes on.
  const six = await on('area'); six.server.upset('profile/area', 'lost'); at.edit(six.member, { area: '35620' }); await at.pressArea(six.member, [{ id: '35620' }]);
  assert.deepEqual([page(six.member), text(six.member)], ['photo', null]);
});
test('details that were saved on another phone while the sheet stood: the person is told, and nothing of theirs goes over them unseen', async () => {
  const { member, account, sent } = await on('birth'), start = sent().length;
  at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' }); await at.pressBirth(member);
  account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: 1, resolution: 'pending', input: { birth_date: BIRTH.date, local_time: '01:02:03', time_precision: 'approximate', place_label: 'Elsewhere', timezone_name: null, timezone_provenance: null } };
  await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), account.birth.input.local_time, sent().length - start], ['birth', `${OWN.details_changed} ${OWN.now_holds('March 2, 1994, about 1:02:03 AM, in Elsewhere')}`, '01:02:03', 1]);
});
test('the second of two private answers fails: the person stays, and reads what is saved already', async () => {
  const { member, server, account } = await on('private_questions');
  at.tickPrivate(member); at.edit(member, { orientation: ['queer'], relationship_status: ['single'] });
  server.upset('api/v1/profile/fields', answer => answer, answer => answer, answer => answer, ANSWERS.error(409, 'policy_unresolved')); await at.pressPrivate(member);
  if (account.fields.relationship_status) assert.fail('the case has to fail at the second answer');
  assert.deepEqual([page(member), text(member)], ['private_questions', `${OWN.unavailable} ${OWN.saved_already(`${OWN.parts.sensitive_consent} and ${OWN.parts.orientation}`)}`]);
  await at.pressPrivate(member); assert.deepEqual([page(member), account.fields.relationship_status!.value_ids], ['whom_to_meet', ['single']]);
});
test('a private consent that was held as the page stood and is taken back elsewhere is not given again without the person\'s own tick', async () => {
  const { member, account, sent } = await on('private_questions');
  account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read('sensitive'); assert.ok(at.agreedPrivately(member.getSeen()));
  at.edit(member, { orientation: ['queer'] }); account.sensitive = { ...account.sensitive, version: 2, state: 'withdrawn' }; const start = sent().length;
  await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member), said(member)!.at, sent().length, account.sensitive.state, at.agreedPrivately(member.getSeen())], ['private_questions', OWN.consent_first, 'agree', start, 'withdrawn', false]);
  at.tickPrivate(member); await at.pressPrivate(member); assert.deepEqual([page(member), account.fields.orientation!.value_ids], ['whom_to_meet', ['queer']]);
});
test('"Read the new text" clears the way: ticked beside an answer that is held it goes out alone, and step 4 is saved', async () => {
  const { member, account, glow } = await on('private_questions');
  at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); await at.pressPrivate(member);
  account.sets.orientation = ['queer']; account.preferences.version += 1; glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' };
  await member.read('catalog', 'preferences', 'sensitive'); await at.pressWhomToMeet(member);
  assert.deepEqual([text(member), at.canReadAnew(member.getSeen())], [OWN.in_the_way('orientation', 'consent'), true]);
  at.readPrivateText(member); assert.equal(page(member), 'private_questions');
  at.tickPrivate(member); await at.pressPrivate(member);
  assert.deepEqual([page(member), account.sensitive!.policy_version], ['whom_to_meet', 'consent.sensitive_profile.v2']);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.orientation], ['birth', ['queer']]);
});
test('a mistake at "Change the date" is said there, and the page stays', async () => {
  const { member, sent } = await on('area'), start = sent().length; at.back(member); at.open(member, 'change_date');
  for (const [typed, words] of [['', OWN.date_missing], ['February 30, 1994', OWN.no_such_date], [sayDate(BIRTH.date), OWN.same_date]] as const) {
    at.edit(member, { new_date: typed }); await at.pressNewDate(member);
    assert.deepEqual([page(member), text(member), said(member)!.at, sent().length], ['change_date', words, 'date', start]);
  }
  at.back(member); assert.equal(page(member), 'birth');
});
test('a page that the person is on gives way as soon as the server opens an earlier one', async () => {
  const { member, account } = await on('photo'); await at.addPhoto(member, PHOTO); assert.deepEqual([page(member), member.getSeen().way.at], ['photo', 'photo']);
  account.birth!.resolution = 'ambiguous'; await member.refresh(); assert.equal(page(member), 'birth');
});
test('the sheet of step 5 goes with its page', async () => {
  const { member, glow } = await on('birth'); at.edit(member, { time: '6:40 am', precision: 'known', place: 'Portland' }); await at.pressBirth(member);
  assert.notEqual(member.getSeen().way.check, null);
  glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await member.refresh();
  assert.deepEqual([page(member), member.getSeen().way.check], ['consent', null]);
  at.tick(member); await at.pressConsent(member); assert.deepEqual([page(member), member.getSeen().way.check], ['birth', null]);
});
test('what was changed on another phone while the page stood is shown before anything is saved over it: the name, the ages and the genders', async () => {
  const four = await on('whom_to_meet'), start = four.sent().length;
  // Each page has read what it shows by the time that it is pressed.
  await four.member.read(...at.SHOWS.whom_to_meet!);
  Object.assign(four.account.preferences, { minimum_age: 30, saved: true, version: four.account.preferences.version + 1 }); four.account.sets.gender = ['man'];
  await at.pressWhomToMeet(four.member);
  assert.deepEqual([page(four.member), text(four.member), four.sent().length, at.chosenGenders(four.member.getSeen()), at.chosenAges(four.member.getSeen())], ['whom_to_meet', OWN.changed, start, ['man'], { from: '30', to: '' }]);
  await at.pressWhomToMeet(four.member); assert.deepEqual([page(four.member), four.account.sets.gender, four.account.preferences.minimum_age], ['birth', ['man'], 30]);
  const three = await on('area'); at.back(three.member); at.back(three.member); at.back(three.member); at.back(three.member); assert.equal(page(three.member), 'about_you');
  three.account.profile!.display_name = 'From Elsewhere'; three.account.profile!.version += 1; at.edit(three.member, { name: 'Typed Here' }); await at.pressAboutYou(three.member);
  assert.deepEqual([page(three.member), text(three.member), three.account.profile!.display_name], ['about_you', `${OWN.changed} ${OWN.now_holds('From Elsewhere')}`, 'From Elsewhere']);
  await at.pressAboutYou(three.member); assert.equal(three.account.profile!.display_name, 'Typed Here');
});
test('a held choice of genders with one that Glow no longer offers is named before it is left out', async () => {
  const { member, account, glow, sent } = await on('whom_to_meet'), start = sent().length;
  account.sets.gender = ['man', 'non-binary']; const [last] = glow.catalog.gender.values.splice(2, 1); glow.catalog.gender.retired_values.push(last!); await member.read('catalog', 'preferences');
  await at.pressWhomToMeet(member); assert.deepEqual([text(member), said(member)!.at, sent().length], [OWN.gone, 'genders', start]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), account.sets.gender], ['birth', ['man']]);
});
test('at "Change the date" with more than one correction left, a date that was changed elsewhere is shown first, and no second press spends another', async () => {
  const { member, account, sent } = await on('area'); account.corrections = 3; await member.refresh(); at.back(member); at.open(member, 'change_date');
  account.age = { version: account.age.version + 1, birth_date: '1994-03-03' }; account.birth!.resolution = 'missing'; account.corrections = 2;
  at.edit(member, { new_date: 'March 4, 1994' }); await at.pressNewDate(member); const start = sent().length;
  assert.deepEqual([page(member), text(member), account.age.birth_date], ['birth', OWN.date_changed('March 3, 1994'), '1994-03-03']);
  await at.pressBirth(member); assert.equal(sent().length, start); assert.equal(account.corrections, 2);
});
test('a first photo that did not finish before the app was closed, and is finished in the next run: a new start opens the member\'s own page, and the page that comes once does not come', async () => {
  const world = await on('photo'), { server, glow } = world; server.upset('photo-upload', 'never'); await at.addPhoto(world.member, PHOTO);
  const { member } = await world.open(); assert.deepEqual([page(member), member.getSeen().where!.signUpOver], ['own', true]);
  at.openPage(member, 'photos'); await at.addPhoto(member, { ...PHOTO, selectionId: 'again' }, at.livePhotos(member.getSeen().held)[0]!.asset_id); at.back(member); glow.work(); await at.askAgain(member);
  assert.equal(page(member), 'own');
});

// -- Photos, the waiting page, and "once" --------------------------------------------------------

test('a photo that did not finish is tried again in its own place, also as the same picture, and one that was not approved gives way to another', async () => {
  const { member, server, account, glow } = await on('photo');
  server.upset('photo-upload', 'never'); await at.addPhoto(member, PHOTO);
  const [first] = at.livePhotos(member.getSeen().held);
  assert.deepEqual([page(member), text(member), first!.state, member.getSeen().way.typed.photo === PHOTO], ['photo', WORDS.did_not_finish, 'upload_pending', true]);
  await at.pressPhoto(member); assert.equal(text(member), WORDS.did_not_finish);
  await at.addPhoto(member, PHOTO, first!.asset_id);
  assert.deepEqual([text(member), at.livePhotos(member.getSeen().held).map(({ state }) => state), account.photos.length], [null, ['quarantined'], 2]);
  assert.equal(at.aboutThePhotos(member.getSeen().held), null);
  glow.work(undefined, 'rejected'); await at.askAgain(member);
  assert.equal(at.aboutThePhotos(member.getSeen().held), WORDS.was_not_approved, 'said to whoever comes to the step');
  await at.pressPhoto(member); assert.deepEqual([page(member), text(member)], ['photo', WORDS.was_not_approved]);
  await at.removePhoto(member, at.livePhotos(member.getSeen().held)[0]!.asset_id);
  assert.deepEqual([page(member), at.livePhotos(member.getSeen().held), text(member)], ['photo', [], null]);
  await at.pressPhoto(member); assert.equal(text(member), OWN.no_photo);
});
test('a file that is no photo is refused in words, sends nothing and is not kept; a photo that is chosen as the person leaves goes up for nobody', async () => {
  const { member, sent, client: { account }, glow } = await on('photo'), start = sent().length, { of } = member.getSeen().way;
  await at.picked(member, of, { kind: 'selected', selection: syntheticSelection('unsupported') });
  assert.deepEqual([text(member), sent().length, member.getSeen().way.typed.photo, page(member)], [OWN.photo_unsupported, start, undefined, 'photo']);
  await at.picked(member, of, { kind: 'unsupported' }); assert.equal(text(member), OWN.photo_unsupported);
  await at.picked(member, of, { kind: 'cancelled' }); assert.equal(sent().length, start);
  await account.signOut(); await account.signIn('another@example.invalid', 'another password'); await quiet();
  await at.picked(member, of, { kind: 'selected', selection: PHOTO });
  assert.deepEqual([sent().length, glow.of('another@example.invalid').photos], [start, []]);
  assert.notEqual(at.newSelection(), at.newSelection());
});
test('the page that says that the profile is ready stands once: not again after it has gone, not for a later photo, and not after a new start', async () => {
  const world = await on('photo'), { member, glow, account, open } = world, ready = async () => { glow.work(); await at.askAgain(member); return page(member); };
  await STEPS.photo(member); assert.equal(page(member), 'waiting');
  // Not approved, and another one in the same run: it is the first time that the profile is ready.
  glow.work(undefined, 'rejected'); await at.askAgain(member); assert.equal(page(member), 'photo');
  await at.addPhoto(member, { ...PHOTO, selectionId: 'second' }, at.livePhotos(member.getSeen().held)[0]!.asset_id); await at.pressPhoto(member);
  assert.equal(await ready(), 'ready'); await member.refresh(); assert.equal(page(member), 'ready', 'it stands until the person goes on');
  // It goes because something is missing again, and does not come back.
  account.photos = []; account.recompute(glow.catalog); await member.refresh(); assert.equal(page(member), 'own'); at.openPage(member, 'photos');
  await at.addPhoto(member, { ...PHOTO, selectionId: 'third' }); at.back(member); assert.equal(await ready(), 'own');
  assert.equal(pageOf((await open()).member.getSeen()), 'own');
  // Closed while waiting, the app opens at the member's page once it is ready.
  const other = await on('photo'); await STEPS.photo(other.member); const later = (await other.open()).member; other.glow.work(); await later.refresh(); assert.equal(pageOf(later.getSeen()), 'own');
});
test('birth details that gave no chart lead back from the waiting page to step 5, and a paused member never meets the waiting page', async () => {
  const { member, account, glow } = await on('photo'); await STEPS.photo(member);
  account.birth!.resolution = 'ambiguous'; await at.askAgain(member); assert.equal(page(member), 'birth');
  account.birth!.resolution = 'resolved'; glow.work(); await at.askAgain(member); assert.equal(page(member), 'ready'); at.leaveReady(member);
  assert.equal((await member.save({ do: 'visibility', action: 'pause' })).kind, 'saved');
  account.birth!.resolution = 'pending'; await member.refresh(); assert.equal(page(member), 'own');
});
test('who sees the profile is said only once the server has said it: neither after a pause whose answer was lost and could not be asked for', async () => {
  const { member, server } = await on('photo'); await STEPS.photo(member);
  const world = memberWorld(), shown = (await world.visible()).member, says = (one: Member) => at.whoSees(one.getSeen().where);
  assert.deepEqual([says(shown), at.whoSees(null), page(member)], [WORDS.shown, OWN.unsaid, 'waiting']); server.away = false;
  world.server.upset('profile/visibility', 'lost'); world.server.upset('profile/completion', 'never'); await shown.save({ do: 'visibility', action: 'pause' });
  assert.deepEqual([says(shown), shown.getSeen().where!.visibility, page(shown)], [OWN.unsaid, 'visible', 'own'], 'the old word stands in `visibility`');
  await at.askAgain(shown); assert.equal(says(shown), WORDS.paused);
  assert.equal(at.whoSees({ ...shown.getSeen().where!, visibility: 'incomplete' }), WORDS.not_shown);
});
test('a restricted or removed account has one page, from wherever it was', async () => {
  for (const visibility of ['restricted', 'removed'] as const) {
    const { member, account } = await on('birth'); at.open(member, 'time_help'); assert.equal(page(member), 'time_help');
    account.profile!.visibility = visibility; await member.refresh(); assert.equal(page(member), 'closed');
  }
});
