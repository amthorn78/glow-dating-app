import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, ROMANCE } from './held.ts';
import * as at from './press.ts';
import { AREA, backTo, holdsNow, names, on, page, PHOTO, PRESS, text, type Member, type Step } from './walking.ts';

/** Nobody goes past what did not save, and a page that an error holds is no way back (D5; DM-142, CC3 and CC4). */
type On = Awaited<ReturnType<typeof on>>;
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
let version = 1;
/** Glow has a new consent text from here on. The app has not read it yet. */
const newText = ({ glow }: On) => { glow.catalog.consents.onboarding = { policy_version: `consent.onboarding.v${++version}`, text: 'New.' }; };
/** The consent takes effect, and neither its answer nor a reading of it comes: what says where the person is does come. */
const loseConsent = ({ meddle }: On) => { let lost = false; meddle.on = (method, path) => { if (path !== 'consent') return undefined; if (method === 'GET') return lost ? 'never' : undefined; if (lost) return undefined; lost = true; return 'lost'; }; };
/** The page on which somebody agrees: the step's own, or, once sign-up is over, the one that opens from the member's own page (D17). Each case says which of the two it expects. */
type Agrees = 'consent' | 'your_consent';
const consents = ({ member }: On, on: Agrees) => { if (on === 'your_consent' && page(member) !== on) { assert.equal(page(member), 'own'); at.openPage(member, on); } assert.equal(page(member), on); return on === 'consent' ? at.pressConsent : at.pressGive; };
const agree = async (world: On, on: Agrees = 'consent') => { const { member } = world, press = consents(world, on); at.tick(member); await press(member); };
/** What somebody does on the consent's page until they stand on another one. */
const AGREES: Record<string, (world: On, on?: Agrees) => Promise<void>> = {
  'at once': agree,
  'after a press without the tick': async (world, on = 'consent') => { await consents(world, on)(world.member); assert.equal(text(world.member), WORDS.consent_missing); await agree(world, on); },
  'after "Back" and forth again': async world => { const { member } = world; assert.equal(at.back(member), true); assert.equal(page(member), 'date'); await at.pressDate(member); await agree(world); },
  'and the consent\'s own answer is lost': async (world, on = 'consent') => { const { member } = world, press = consents(world, on); loseConsent(world); await agree(world, on); assert.deepEqual([page(member), text(member)], [on, on === 'consent' ? OWN.unknown : WORDS.saved_unknown]); world.answers(); await press(member); },
};
const own = async () => { const world = await on('photo', { skip: false }), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); at.leaveReady(member); assert.equal(page(member), 'own'); return world; };
/** Somebody whose photo is there, and for whom step 5 opens again: the details gave no chart. */
const noChart = async () => { const world = await on('photo', { skip: false }), { member, account } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); account.birth!.resolution = 'ambiguous'; await member.refresh(); assert.equal(page(member), 'birth'); return world; };
const backAt = async (view: Step) => { const world = await on('photo', { skip: false }); backTo(world.member, view); await world.member.read(...at.SHOWS[view]!); return world; };

// -- Who is led where ------------------------------------------------------------------------------

test('1. somebody who has finished, with a new consent text: one press without the tick, then the tick and a press, and they stand on their own page; the consent alone goes out', async () => {
  const world = await own(), { member } = world; newText(world); await front(world); const start = names(world).length;
  await AGREES['after a press without the tick']!(world, 'your_consent'); assert.deepEqual([page(member), text(member), names(world).slice(start)], ['own', null, ['consent']]);
});
test('2. step 5 opens again for somebody whose photo is there: a press that says an error, then other details, and they stand on the page that waits', async () => {
  const { member } = await noChart(); await at.pressBirth(member); assert.equal(text(member), WORDS.nothing_changed);
  at.edit(member, { place: 'Another Place' }); await PRESS.birth(member); assert.deepEqual([page(member), text(member)], ['waiting', null]);
});
const LOST: Record<string, [() => Promise<On>, string]> = {
  '3. somebody who has finished': [own, 'own'], '4. somebody at step 7 who has gone back to step 6': [() => backAt('area'), 'photo'],
  '5. somebody whose photo is there, at step 5 after the time help and "Back"': [async () => { const world = await noChart(); at.open(world.member, 'time_help'); at.back(world.member); return world; }, 'birth'],
};
for (const [who, [begin, leads]] of Object.entries(LOST)) test(`${who}: a new consent text; they agree, and only that answer is lost; the next press leads to where Glow has them, and what goes out again is the same command`, async () => {
  const world = await begin(), { member } = world; newText(world); await front(world); const start = names(world).length;
  await AGREES['and the consent\'s own answer is lost']!(world, leads === 'own' ? 'your_consent' : 'consent'); assert.deepEqual([page(member), text(member), names(world).slice(start)], [leads, null, ['consent', 'consent']]); assert.equal(world.sent().at(-1), world.sent().at(-2));
  if (leads !== 'birth') return;
  at.edit(member, { place: 'Another Place' }); await PRESS.birth(member); assert.equal(page(member), 'waiting');
});

// -- Each page that saves --------------------------------------------------------------------------

type Row = Readonly<{ begin?: () => Promise<On>; view: Step; type: (member: Member) => void; press?: (member: Member) => Promise<void>; /** Their own, on the page and as Glow holds it. */ stands: (member: Member) => unknown; holds: (world: On) => unknown; own: unknown; /** The press that puts it right, where it is another one. */ again?: (member: Member) => Promise<void>; next?: string }>;
const second = { ...PHOTO, selectionId: 'second' };
const PAGES: Record<string, Row> = {
  'step 3': { view: 'about_you', type: member => at.edit(member, { name: 'Typed' }), stands: member => at.chosenName(member.getSeen()), holds: ({ account }) => account.profile!.display_name, own: 'Typed' },
  'the private page': { view: 'private_questions', type: member => at.edit(member, { orientation: ['bisexual'] }), stands: member => at.privateAnswer(member.getSeen(), 'orientation'), holds: ({ account }) => account.fields.orientation!.value_ids, own: ['bisexual'] },
  'step 4': { view: 'whom_to_meet', type: member => at.edit(member, { genders: ['man'] }), stands: member => at.chosenGenders(member.getSeen()), holds: ({ account }) => account.sets.gender, own: ['man'] },
  'step 5': { view: 'birth', type: member => at.edit(member, { time: '6:40 am' }), stands: member => at.chosenBirth(member.getSeen()).time, holds: ({ account }) => account.birth!.input.local_time === '06:40:00' ? '6:40 am' : account.birth!.input.local_time, own: '6:40 am' },
  '"Change the date"': { view: 'birth', type: member => { at.open(member, 'change_date'); at.edit(member, { new_date: 'March 3, 1994' }); }, press: at.pressNewDate, stands: member => member.getSeen().way.typed.new_date, holds: ({ account }) => account.age.birth_date === '1994-03-03' ? 'March 3, 1994' : account.age.birth_date, own: 'March 3, 1994', again: async member => { at.open(member, 'change_date'); await at.pressNewDate(member); }, next: 'birth' },
  'step 6': { view: 'area', type: member => at.edit(member, { area: '10180' }), stands: member => at.chosenArea(member.getSeen()), holds: ({ account }) => account.area, own: '10180' },
  'step 7, a second photo': { begin: async () => { const world = await on('photo', { skip: false }); await at.addPhoto(world.member, PHOTO); return world; }, view: 'photo', type: () => undefined, press: member => at.addPhoto(member, second), stands: member => member.getSeen().way.typed.photo === second, holds: ({ account }) => account.photos.length === 2, own: true, again: async member => { await at.addPhoto(member, second); assert.equal(page(member), 'photo'); await at.pressPhoto(member); }, next: 'waiting' },
};
for (const [name, { begin, view, type, press = PRESS[view], stands, holds, own: mine, again = PRESS[view], next = 'photo' }] of Object.entries(PAGES)) for (const [when, during] of [['6. in the same press', true], ['7. after it', false]] as const) test(`${name}: what somebody typed who had gone back to it does not arrive, and a new consent text opens ${when}; however they agree, the way leads back to their page with what they typed, no line is said again, and put right it leads to where Glow has them`, async () => {
  for (const [how, agrees] of Object.entries(AGREES)) {
    const world = await (begin ?? (() => backAt(view)))(), { member, meddle } = world, was = holds(world); type(member); let read: Promise<void> | null = null;
    meddle.on = method => { if (method === 'GET') return undefined; if (during && !read) { newText(world); read = front(world); } return 'never'; };
    await press(member); await read; if (!during) { assert.notEqual(text(member), null, how); newText(world); await front(world); } world.answers();
    assert.deepEqual([page(member), member.getSeen().way.said], ['consent', null], how); await agrees(world);
    assert.deepEqual([page(member), text(member), stands(member), holds(world)], [view, null, mine, was], how);
    await again(member); assert.deepEqual([page(member), text(member), holds(world)], [next, null, mine], how);
  }
});

// -- What was named, and the page goes before the person has done anything -------------------------

for (const [how, agrees] of Object.entries(AGREES)) {
  test(`8. step 4 has named another phone's choice, whose save has ended step 4, and a new consent text opens; they agree ${how}: step 4, the next press names it again, and the one after it saves their own`, async () => {
    const world = await on('whom_to_meet'), { member, account, glow } = world; await member.read(...at.SHOWS.whom_to_meet!); at.edit(member, { genders: ['man'] });
    account.sets.gender = ['non-binary']; Object.assign(account.preferences, { saved: true, version: account.preferences.version + 1 }); account.recompute(glow.catalog);
    const said = `${OWN.changed} ${holdsNow('Label of non-binary')}`; await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['whom_to_meet', said]);
    newText(world); await front(world); await agrees(world); assert.deepEqual([page(member), text(member), at.chosenGenders(member.getSeen())], ['whom_to_meet', null, ['man']]);
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['whom_to_meet', said, ['non-binary']]);
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member), account.sets.gender], ['birth', null, ['man']]);
  });
  test(`9. step 6 has named another phone's area, and a new consent text opens; they agree ${how}: step 6 with their own typed there; it is named again, and then saved`, async () => {
    const world = await on('area'), { member, account, glow } = world; await member.read('area'); at.edit(member, { area: AREA }); account.area = '10100'; account.profile!.version += 1; account.recompute(glow.catalog);
    const said = `${OWN.changed} ${holdsNow('Area 10100')}`; await PRESS.area(member); assert.deepEqual([page(member), text(member)], ['area', said]);
    newText(world); await front(world); await agrees(world); assert.deepEqual([page(member), text(member), at.chosenArea(member.getSeen()), account.area], ['area', null, AREA, '10100']);
    await PRESS.area(member); assert.deepEqual([page(member), text(member), account.area], ['area', said, '10100']); await PRESS.area(member); assert.deepEqual([page(member), account.area], ['photo', AREA]);
  });
  test(`10. the save at step 5 is refused because of a new consent text that the app had not read; they agree ${how}: step 5, with the new time typed there, and the next press saves it`, async () => {
    const world = await backAt('birth'), { member, account } = world; at.edit(member, { time: '6:40 am' }); newText(world); await PRESS.birth(member); assert.deepEqual([page(member), account.birth!.input.local_time], ['consent', '04:13:27']);
    await agrees(world); assert.deepEqual([page(member), text(member), at.chosenBirth(member.getSeen()).time, account.birth!.input.local_time], ['birth', null, '6:40 am', '04:13:27']);
    await PRESS.birth(member); assert.deepEqual([page(member), text(member), account.birth!.input.local_time], ['photo', null, '06:40:00']);
  });
}

// -- How a page leaves the list, and what keeps it there -------------------------------------------

/** Somebody back at a page whose save did not arrive, and a new consent text after it. */
const past = async (view: 'about_you' | 'whom_to_meet' | 'birth' | 'area', world?: On) => { const one = world ?? await backAt(view); PAGES[{ about_you: 'step 3', whom_to_meet: 'step 4', birth: 'step 5', area: 'step 6' }[view]]!.type(one.member); one.meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS[view](one.member); one.answers(); assert.ok(text(one.member)!.startsWith(OWN.unknown)); return one; };
const opens = async (world: On) => { newText(world); await front(world); assert.equal(page(world.member), 'consent'); };
test('two pages that did not save: the way leads to the first of them, and from there to the other, and then to where Glow has the person', async () => {
  const world = await past('area'), { member, account } = world; await opens(world); await agree(world); assert.equal(page(member), 'area');
  // Back from it to step 4: the page that they left by themselves holds nobody any more. What is typed there does not arrive either.
  backTo(member, 'whom_to_meet'); await member.read(...at.SHOWS.whom_to_meet!); await past('whom_to_meet', world); await opens(world); await agree(world); assert.equal(page(member), 'whom_to_meet');
  await PRESS.whom_to_meet(member); assert.deepEqual([page(member), account.sets.gender], ['photo', ['man']]);
  // Both at once: step 4 opens again while step 6 is held.
  const two = await past('area'); Object.assign(two.account.preferences, { saved: false, version: two.account.preferences.version + 1 }); two.account.recompute(two.glow.catalog); await front(two); assert.equal(page(two.member), 'whom_to_meet');
  await two.member.read(...at.SHOWS.whom_to_meet!); await past('whom_to_meet', two); await opens(two); await agree(two); assert.equal(page(two.member), 'whom_to_meet');
  await PRESS.whom_to_meet(two.member); assert.deepEqual([page(two.member), at.chosenArea(two.member.getSeen())], ['area', '10180']); await PRESS.area(two.member); assert.deepEqual([page(two.member), two.account.area, two.account.sets.gender], ['photo', '10180', ['man']]);
});
test('"Back" from a page that did not save lets it go: a new consent text then leads to where Glow has the person, and not to the page that they left', async () => {
  const world = await past('area'), { member } = world; assert.equal(at.back(member), true); assert.equal(page(member), 'birth'); await opens(world); await agree(world); assert.equal(page(member), 'photo');
});
test('where nothing is left on the page that Glow does not hold, the way on past the consent passes it by; what is in doubt, or was not read, keeps it', async () => {
  // Another phone has chosen the same area, and the app has read that.
  const same = await past('area'); same.account.area = '10180'; same.account.profile!.version += 1; await opens(same); await same.member.read('area'); await agree(same); assert.equal(page(same.member), 'photo');
  // "Man" took effect, and nothing has told the app. What stood there before is chosen again, and only seems to be held.
  const doubt = await backAt('whom_to_meet'); at.edit(doubt.member, { genders: ['man'] }); doubt.lose('profile/preferences'); await PRESS.whom_to_meet(doubt.member); doubt.answers(); at.edit(doubt.member, { genders: [ALL] });
  await opens(doubt); await agree(doubt); assert.deepEqual([page(doubt.member), doubt.member.doubts('preferences'), at.chosenGenders(doubt.member.getSeen()), doubt.account.sets.gender], ['whom_to_meet', true, [ALL], ['man']], 'in doubt');
  // The save is refused, and then the area cannot be read: the app holds none.
  const unread = await backAt('area'); at.edit(unread.member, { area: '10180' }); unread.meddle.on = (method, path) => method !== 'GET' ? ANSWERS.error(409, 'state_conflict') : path === 'profile/area' ? 'never' : undefined; await PRESS.area(unread.member); assert.equal(unread.member.getSeen().held.area, undefined);
  newText(unread); await front(unread); unread.meddle.on = (method, path) => method === 'GET' && path === 'profile/area' ? 'never' : undefined; await agree(unread); assert.equal(page(unread.member), 'area', 'not read');
});
test('where the form of step 5 is closed, or "Change the date" can no more be opened, what was typed there stands nowhere: the way on past the consent does not lead back to it', async () => {
  for (const name of ['step 5', '"Change the date"'] as const) {
    const world = await backAt('birth'), { member, account, meddle } = world, { type, press = PRESS.birth } = PAGES[name]!; type(member); meddle.on = method => method === 'GET' ? undefined : 'never'; await press(member); world.answers(); assert.equal(text(member), OWN.unknown);
    account.corrections = 0; newText(world); await front(world); await member.read('limits'); assert.equal(at.birthClosed(member.getSeen().held), true); await agree(world); assert.deepEqual([page(member), text(member)], ['photo', null], name);
  }
});
test('two pages are held, and the first of them, the private page, has lost its reason: the way leads to the other one', async () => {
  const world = await past('area'), { member, account, meddle } = world; await opens(world); assert.equal(at.back(member), true); account.consent = { version: 2, state: 'accepted', policy_version: world.glow.catalog.consents.onboarding.policy_version }; await front(world);
  for (const view of ['date', 'consent', 'looking_for', 'about_you'] as const) { assert.equal(page(member), view); await PRESS[view](member); } at.edit(member, { orientation: ['bisexual'] }); meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS.private_questions(member); world.answers(); assert.equal(text(member), OWN.unknown);
  await opens(world); account.fields.looking_for = { ...account.fields.looking_for!, version: 9, value_ids: ['friendship'] }; await member.read('fields'); await agree(world); assert.deepEqual([page(member), at.chosenArea(member.getSeen())], ['area', '10180']);
});
test('gender\'s switch goes off, and step 4 stands on everyone while Glow holds another choice: a press that did not save that is not passed by, after the consent and after "Try again"', async () => {
  const off = async () => { const world = await backAt('whom_to_meet'), { member, account, glow, meddle } = world; account.sets.gender = ['man']; account.preferences.version += 1; Object.assign(glow.catalog, { policy_version: 'catalog-2' }).gender.narrowable = false; await member.read('catalog', 'preferences'); meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS.whom_to_meet(member); world.answers(); assert.ok(text(member)!.startsWith(OWN.unknown)); return world; };
  const one = await off(); await opens(one); await one.member.read('filters', 'preferences'); await agree(one); assert.deepEqual([page(one.member), at.chosenGenders(one.member.getSeen())], ['whom_to_meet', [ALL]]); await PRESS.whom_to_meet(one.member); assert.deepEqual([page(one.member), one.account.sets.gender], ['photo', [ALL]]);
  const two = await off(); await at.askAgain(two.member); await opens(two); await agree(two); assert.equal(page(two.member), 'whom_to_meet');
});
test('a photo whose upload could not be told, and that has arrived by then, holds nobody; one that did not finish does', async () => {
  for (const arrives of [true, false]) {
    const world = await on('photo'), { member, meddle } = world; await at.addPhoto(member, PHOTO); let sent = false; if (!arrives) world.server.upset('photo-upload', 'never');
    meddle.on = (method, path) => { if (method !== 'GET') sent = true; return sent && method === 'GET' && path === 'media' ? 'never' : undefined; }; await at.addPhoto(member, second); assert.equal(text(member), OWN.photo_unknown); world.answers();
    await opens(world); await agree(world); assert.deepEqual([page(member), at.livePhotos(member.getSeen().held).at(-1)!.state], arrives ? ['waiting', 'quarantined'] : ['photo', 'upload_pending']);
  }
});
test('a new date that was typed at "Change the date" and never pressed holds nothing: step 5 is held for its own save alone', async () => {
  const world = await backAt('birth'), { member, account } = world; account.corrections = 3; await member.read('limits'); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 3, 1994' }); at.back(member);
  at.edit(member, { time: '6:40 am' }); world.lose('birth-input'); await PRESS.birth(member); assert.equal(text(member), OWN.unknown); world.answers(); await opens(world); await member.read('birth', 'age'); await agree(world); assert.deepEqual([page(member), account.birth!.input.local_time], ['photo', '06:40:00']);
});
test('"Try again" looks at each page that is held: it lets the one go on which nothing is left, and keeps one whose thing could not be read', async () => {
  const world = await past('area'), { member, account, meddle } = world; account.area = '10180'; account.profile!.version += 1; meddle.on = (method, path) => method === 'GET' && path === 'profile/area' ? 'never' : undefined;
  await at.askAgain(member); assert.equal(page(member), 'area'); world.answers(); assert.equal(at.back(member), true); assert.equal(page(member), 'birth');
  // On the consent's page: the area is held as it was typed by then, and nothing leads back to it.
  const two = await past('area'); await opens(two); two.account.area = '10180'; two.account.profile!.version += 1; await two.member.read('area'); await at.askAgain(two.member); assert.equal(page(two.member), 'consent'); await agree(two); assert.equal(page(two.member), 'photo');
});
test('a tick for a new private text beside an answer that is held is something that did not save too; a tick with no answer is not', async () => {
  for (const [answered, leads] of [[true, 'private_questions'], [false, 'photo']] as const) {
    const world = await on('photo', { skip: !answered }), { member, glow, account } = world; backTo(member, 'private_questions'); glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' }; await member.read(...at.SHOWS.private_questions!);
    at.tickPrivate(member); if (!answered) at.edit(member, { orientation: ['queer'] }); world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressPrivate(member); world.answers(); assert.equal(text(member), OWN.unknown); if (!answered) at.edit(member, { orientation: null });
    await opens(world); await member.read('sensitive', 'fields'); await agree(world); assert.deepEqual([page(member), account.sensitive?.policy_version], [leads, answered ? 'consent.sensitive_profile.v1' : undefined]);
  }
});
test('the private page loses its reason as its press fails, and has it again later: what they had answered there did not save, and the way leads back to it', async () => {
  const world = await backAt('private_questions'), { member, account, meddle } = world, looks = (id: string) => { account.fields.looking_for = { ...account.fields.looking_for!, version: account.fields.looking_for!.version + 1, value_ids: [id] }; }; at.edit(member, { orientation: ['bisexual'] });
  meddle.on = (method, path) => { if (method === 'GET' || path !== 'profile/fields') return undefined; looks('friendship'); return ANSWERS.error(409, 'state_conflict'); }; await at.pressPrivate(member); world.answers(); assert.deepEqual([page(member), text(member)!.startsWith(WORDS.last_not_saved)], ['whom_to_meet', true]);
  await PRESS.whom_to_meet(member); assert.equal(page(member), 'birth'); looks(ROMANCE); newText(world); await front(world); await agree(world); assert.deepEqual([page(member), at.privateAnswer(member.getSeen(), 'orientation'), account.fields.orientation!.value_ids], ['private_questions', ['bisexual'], ['queer']]);
  await PRESS.private_questions(member); assert.deepEqual([page(member), account.fields.orientation!.value_ids], ['photo', ['bisexual']]);
});
test('a press that only asks says no error, and a new consent text opens during it: what stands typed on the page did not save all the same, and the way leads back to it; with nothing typed it does not', async () => {
  for (const typed of [true, false]) {
    const world = await backAt('area'), { member, account } = world; if (typed) at.edit(member, { area: '10180' }); newText(world); await at.askAgain(member); assert.equal(page(member), 'consent'); await agree(world);
    assert.deepEqual([page(member), text(member), at.chosenArea(member.getSeen()), account.area], [typed ? 'area' : 'photo', null, typed ? '10180' : AREA, AREA]);
  }
});
test('whoever went back to a page goes on one page at a time, also after an error there, and after two', async () => {
  for (const errors of [1, 2]) {
    const world = await backAt('about_you'), { member } = world; at.edit(member, { name: 'Typed' }); world.meddle.on = method => method === 'GET' ? undefined : 'never';
    for (let press = 0; press < errors; press += 1) { await PRESS.about_you(member); assert.equal(text(member), OWN.unknown); } world.answers();
    for (const next of ['private_questions', 'whom_to_meet', 'birth', 'area', 'photo'] as const) { await PRESS[page(member) as Step](member); assert.deepEqual([page(member), text(member)], [next, null], `${errors}`); }
  }
});
test('the same at step 5, where the save goes out from the open sheet', async () => {
  const world = await backAt('birth'), { member } = world; at.edit(member, { time: '6:40 am' }); world.meddle.on = method => method === 'GET' ? undefined : 'never'; await PRESS.birth(member); assert.equal(text(member), OWN.unknown); world.answers();
  for (const next of ['area', 'photo'] as const) { await PRESS[page(member) as Step](member); assert.deepEqual([page(member), text(member)], [next, null]); }
});
for (const [when, during] of [['in the same press, before the page could say so', true], ['after the page has said so', false]] as const) test(`a save took effect and its answer was lost, another phone puts back what stood there before, the same button is pressed again, and a new consent text opens ${when}: the way leads back, the next press names what Glow holds, and only the one after it saves`, async () => {
  const world = await backAt('area'), { member, account, meddle } = world; at.edit(member, { area: '10180' }); world.lose('profile/area'); await PRESS.area(member); assert.ok(text(member)!.startsWith(OWN.unknown)); world.answers(); account.area = AREA; account.profile!.version += 1;
  let read: Promise<void> | null = null; if (during) meddle.on = method => { if (method !== 'GET' && !read) { newText(world); read = front(world); } return undefined; };
  const said = `${OWN.changed} ${holdsNow(`Area ${AREA}`)}`; await PRESS.area(member); await read; world.answers(); if (!during) { assert.equal(text(member), said); newText(world); await front(world); }
  assert.deepEqual([page(member), member.getSeen().way.said], ['consent', null]); await agree(world); assert.deepEqual([page(member), account.area], ['area', AREA]);
  await PRESS.area(member); assert.deepEqual([page(member), text(member), account.area], ['area', said, AREA]); await PRESS.area(member); assert.deepEqual([page(member), account.area], ['photo', '10180']);
});
test('a line has gone with its page, and by then Glow holds again what stood there before that: the line was the last word that the person had, so that is named too', async () => {
  const world = await backAt('area'), { member, account } = world, lives = (area: string) => { account.area = area; account.profile!.version += 1; }; at.edit(member, { area: '10180' }); lives('10100'); await PRESS.area(member); assert.equal(text(member), `${OWN.changed} ${holdsNow('Area 10100')}`);
  lives(AREA); newText(world); await front(world); await member.read('area'); await agree(world); assert.equal(page(member), 'area'); await PRESS.area(member); assert.deepEqual([page(member), text(member), account.area], ['area', `${OWN.changed} ${holdsNow(`Area ${AREA}`)}`, AREA]);
  await PRESS.area(member); assert.deepEqual([page(member), account.area], ['photo', '10180']);
});
test('a line that has gone with its page counts as not said only where it named something and the person did nothing: after they have typed, or gone back, nothing is named twice', async () => {
  for (const act of [(member: Member) => at.edit(member, { genders: ['man', 'woman'] }), (member: Member) => { at.back(member); }]) {
    const world = await backAt('whom_to_meet'), { member, account } = world; at.edit(member, { genders: ['man', 'woman'] }); account.sets.gender = ['non-binary']; account.preferences.version += 1; await PRESS.whom_to_meet(member); assert.ok(text(member)!.startsWith(OWN.changed));
    act(member); newText(world); await front(world); await agree(world); if (page(member) === 'photo') { backTo(member, 'whom_to_meet'); await member.read(...at.SHOWS.whom_to_meet!); }
    assert.equal(page(member), 'whom_to_meet'); await PRESS.whom_to_meet(member); assert.deepEqual([text(member), [...account.sets.gender].sort()], [null, ['man', 'woman']]);
  }
});
