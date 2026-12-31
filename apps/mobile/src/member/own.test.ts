import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Upset } from '../account/testing.ts';
import { FIXTURE_MEDIA_POLICY } from '../media/policy.ts';
import { OWN, WORDS } from './copy.ts';
import { ownPage } from './missing.ts';
import * as at from './press.ts';
import { memberWorld } from './testing.ts';
import { backTo, meddledWorld, names, on, page, PHOTO, PRESS, text, type Member } from './walking.ts';
import type { View } from './way.ts';

/** The member's own page and what hangs from it (AC2's brief, D3, D8, D9, D13 and D17; the interface standard, 12): when it opens, what leads there and back, the pause, the onboarding consent and the photos. */
type On = Awaited<ReturnType<typeof on>>;
const front = async ({ client: { account } }: Pick<On, 'client'>) => { account.away(); await account.front(); };
/** Somebody whose profile shows, on their own page. */
const home = async () => { const world = await on('photo', { skip: false }), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); at.leaveReady(member); assert.equal(page(member), 'own'); return world; };
const says = (member: Member) => ownPage(member.getSeen());
const lines = (member: Member) => { const { line, missing, unsure } = says(member); return [line?.text, missing?.text, unsure?.text, text(member)].filter(Boolean) as string[]; };
/** What the page draws at the place of its first line: what was said of the last press, or who sees the profile, and never both (`OwnPage`). */
const drawn = (member: Member) => { const { said } = member.getSeen().way; return said && said.at !== 'missing' ? [said.text] : [says(member).line?.text]; };
const WHERE = ['profile/completion', 'consent', 'profile', 'media'];
const newText = ({ glow }: On, n = 2) => { glow.catalog.consents.onboarding = { policy_version: `consent.onboarding.v${n}`, text: 'New.' }; };

// -- When it opens --------------------------------------------------------------------------------

test('once sign-up is over a new start opens the member\'s own page, whatever is missing by then, and no step; what is still Glow\'s own work alone opens the page that waits, but for a paused member', async () => {
  const cases: Record<string, [(world: On) => void, View]> = {
    'nothing is missing': [() => undefined, 'own'], 'a new consent text': [world => newText(world), 'own'], 'no chart came out': [({ account }) => { account.birth!.resolution = 'ambiguous'; }, 'own'], 'the only photo was removed': [({ account }) => { account.photos = []; }, 'own'],
    'the consent is taken back': [({ account }) => { account.consent = { ...account.consent!, version: 2, state: 'withdrawn' }; }, 'own'], 'the details are being worked on': [({ account }) => { account.birth!.resolution = 'pending'; }, 'waiting'], 'the same, paused': [({ account }) => { account.birth!.resolution = 'pending'; account.profile!.visibility = 'paused'; }, 'own'],
  };
  for (const [what, [does, opens]] of Object.entries(cases)) { const world = await home(); does(world); world.account.recompute(world.glow.catalog); const { member } = await world.open(); assert.equal(page(member), opens, what); }
});
test('in the run in which they finished the steps, or came by the page that waits, that page still leads to step 5 or 7, and until they go to their own page', async () => {
  for (const started of [false, true]) for (const [does, step] of [[(world: On) => { world.account.birth!.resolution = 'ambiguous'; }, 'birth'], [(world: On) => { world.account.photos[0]!.state = 'rejected'; }, 'photo']] as const) {
    const world = await on('photo'); await at.addPhoto(world.member, PHOTO); await at.pressPhoto(world.member); const member = started ? (await world.open()).member : world.member; assert.equal(page(member), 'waiting');
    does(world); await member.refresh(); assert.equal(page(member), step, `${started}`);
    // The same once more, for whoever has gone to their own page meanwhile: they stay there, and it is put right from there.
    const other = await on('photo'); await at.addPhoto(other.member, PHOTO); await at.pressPhoto(other.member); const theirs = started ? (await other.open()).member : other.member; at.goHome(theirs); assert.equal(page(theirs), 'own');
    does(other); await theirs.refresh(); assert.deepEqual([page(theirs), says(theirs).missing!.rows.map(({ opens }) => opens)], ['own', step === 'birth' ? ['birth', null] : ['photos', null]]);
  }
});
test('somebody who stands back at a step while the profile becomes ready is not at home yet: a new consent text opens its page there, and the way leads on to their own page', async () => {
  const world = await on('photo'), { member, glow } = world; await at.addPhoto(member, PHOTO); backTo(member, 'birth'); await member.read(...at.SHOWS.birth!); at.edit(member, { place: 'Another Place' }); glow.work(); await front(world); assert.deepEqual([page(member), member.getSeen().where!.opens], ['birth', 'own']);
  newText(world); await front(world); assert.equal(page(member), 'consent'); at.tick(member); await at.pressConsent(member); assert.deepEqual([page(member), at.chosenBirth(member.getSeen()).place], ['birth', 'Another Place']);
});
test('whoever goes to their own page from the page that waits stays there: the page that comes once does not come over it, and the pages that open from it lead back to it', async () => {
  const world = await on('photo'), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); at.goHome(member); assert.equal(says(member).missing!.text, 'Your profile is not shown yet. Glow is checking your birth details and your photo. Your profile shows by itself when that is done.');
  glow.work(); await front(world); assert.deepEqual([page(member), says(member).line?.text], ['own', WORDS.shown]);
  for (const view of ['help', 'your_consent', 'photos'] as const) { at.openPage(member, view); assert.equal(page(member), view); await front(world); assert.equal(page(member), view); assert.equal(at.back(member), true); assert.equal(page(member), 'own'); }
  assert.equal(at.back(member), false, 'from their own page Android\'s own button leaves the app');
});
test('no answer of the server\'s takes away a page that opened from the member\'s own: only an account that is closed, or a sign-out, does; and what is typed there belongs to nobody who comes next', async () => {
  const world = await home(), { member, account, glow, client } = world; account.birth!.resolution = 'ambiguous'; account.recompute(glow.catalog); await member.refresh(); at.openPage(member, 'birth'); await member.read(...at.SHOWS.birth!); at.edit(member, { place: 'Another Place' });
  for (const does of [() => newText(world), () => { account.photos = []; }, () => { account.birth!.resolution = 'resolved'; }, () => { account.age = { version: 3, birth_date: null }; }]) { does(); account.recompute(glow.catalog); await front(world); assert.deepEqual([page(member), at.chosenBirth(member.getSeen()).place], ['birth', 'Another Place']); }
  world.meddle.on = method => method === 'GET' ? 'never' : undefined; await member.refresh(); assert.equal(page(member), 'birth'); world.answers();
  account.profile!.visibility = 'restricted'; await member.refresh(); assert.equal(page(member), 'closed'); account.profile!.visibility = 'incomplete'; await member.refresh();
  const second = glow.settled('another@example.invalid'); void second; await client.account.signIn('another@example.invalid', 'another password'); await member.refresh();
  const { way } = member.getSeen(); assert.deepEqual([page(member), way.opened ?? [], way.typed, way.sheet ?? null, way.doubt ?? null], ['own', [], {}, null, null]);
});
test('a page opens as Glow holds it: the way back forgets what was typed there and not saved, on each page and through the arrow of the ones that it opens', async () => {
  const world = await home(), { member } = world;
  at.openPage(member, 'area'); at.edit(member, { search: 'Al', area: '10180' }); at.back(member); at.openPage(member, 'area'); assert.equal(at.chosenArea(member.getSeen()), '35620'); at.back(member);
  at.openPage(member, 'birth'); at.edit(member, { place: 'Another Place' }); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 3, 1994' }); at.back(member); assert.deepEqual([page(member), at.chosenBirth(member.getSeen()).place, member.getSeen().way.typed.new_date], ['birth', 'Another Place', undefined]);
  at.open(member, 'time_help'); at.back(member); assert.equal(at.chosenBirth(member.getSeen()).place, 'Another Place'); at.back(member); assert.deepEqual([page(member), member.getSeen().way.typed], ['own', {}]);
});
test('a page of a step that opens from there saves as ever, and leads back to where it opened: the area, the details, the date and then the details', async () => {
  const world = await home(), { member, account, glow } = world; account.corrections = 2; await member.read('limits');
  at.openPage(member, 'area'); await member.read(...at.SHOWS.area!); at.edit(member, { area: '10180' }); await PRESS.area(member); assert.deepEqual([page(member), account.area, text(member)], ['own', '10180', null]);
  at.openPage(member, 'birth'); await member.read(...at.SHOWS.birth!); at.edit(member, { time: '6:40 am' }); await PRESS.birth(member); assert.deepEqual([page(member), account.birth!.input.local_time, says(member).missing?.text.includes('Glow is checking your birth details')], ['own', '06:40:00', true]); glow.work(); await member.refresh();
  at.openPage(member, 'birth'); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 2, 2015' }); await at.pressNewDate(member); assert.equal(page(member), 'under_18'); at.enterAgain(member); assert.equal(page(member), 'date'); at.back(member); assert.equal(page(member), 'birth'); at.back(member);
  assert.deepEqual([page(member), says(member).missing!.button], ['own', { label: WORDS.enter_again, opens: 'date' }]);
  at.openPage(member, 'date'); at.edit(member, { date: 'March 4, 1994' }); await at.pressDate(member); assert.deepEqual([page(member), account.age.birth_date, says(member).missing!.button!.opens], ['own', '1994-03-04', 'birth']);
  at.openPage(member, 'birth'); assert.equal(at.aboutBirth(member.getSeen().held).title, WORDS.once_more); await PRESS.birth(member); assert.equal(page(member), 'own'); glow.work(); await member.refresh(); assert.equal(says(member).line?.text, WORDS.shown);
});
test('news and an error stay on a page that opened from the member\'s own, and hold nothing once it has gone: a later step never opens for them', async () => {
  const world = await home(), { member, account, glow } = world; at.openPage(member, 'birth'); await member.read(...at.SHOWS.birth!); at.edit(member, { time: '6:40 am' }); await at.pressBirth(member); account.corrections = 0; account.birth = { ...account.birth!, version: 2, resolution: 'pending', input: { ...account.birth!.input, local_time: '01:02:03' } }; account.recompute(glow.catalog);
  await at.saveBirth(member); assert.ok(text(member)!.startsWith(WORDS.birth_elsewhere)); await front(world); assert.ok(text(member)!.startsWith(WORDS.birth_elsewhere)); await at.pressBirth(member); assert.deepEqual([page(member), text(member), member.getSeen().way.held ?? []], ['own', null, []]);
});

// -- Pause and resume (D13; PA-1 to PA-4) ----------------------------------------------------------

const DOES = { pause: { press: at.pressPause, begins: 'visible', ends: 'paused', still: WORDS.pause_failed, was: WORDS.shown, then: WORDS.paused, doing: WORDS.pausing }, resume: { press: at.pressResume, begins: 'paused', ends: 'visible', still: WORDS.resume_failed, was: WORDS.paused, then: WORDS.shown, doing: WORDS.resuming } } as const;
const begin = async (action: keyof typeof DOES) => { const world = await home(); if (action === 'resume') { await at.pressPause(world.member); assert.equal(world.account.profile!.visibility, 'paused'); } assert.equal(world.member.getSeen().where!.visibility, DOES[action].begins); return { ...world, start: names(world).length }; };
/** What the page says at each request of a press, each line once in a row. */
const during = async (world: On, work: () => Promise<void>) => { const said: string[] = [], { on: upsets } = world.meddle; world.meddle.on = (method, path) => { const now = lines(world.member).join(' '); if (said.at(-1) !== now) said.push(now); return upsets?.(method, path); }; await work(); world.meddle.on = upsets; return said; };
for (const action of ['pause', 'resume'] as const) {
  const { press, begins, ends, still, was, then, doing } = DOES[action];
  test(`${action}: while it is saved the page says so, then what holds; a new start finds it so`, async () => {
    const world = await begin(action), { member, account, start } = world; if (action === 'pause') { at.openSheet(member, 'pause'); assert.equal(member.getSeen().way.sheet, 'pause'); assert.equal(at.back(member), true); assert.equal(member.getSeen().way.sheet, null); at.openSheet(member, 'pause'); }
    assert.deepEqual(await during(world, () => press(member)), [doing]); assert.deepEqual([names(world).slice(start), account.profile!.visibility, lines(member), member.getSeen().way.sheet ?? null], [['visibility'], ends, [then], null]);
    assert.deepEqual(lines((await world.open()).member), [then]);
  });
  test(`${action}: refused, and completion read again says that nothing has changed: the page says "still", offers it again, and never the other`, async () => {
    const world = await begin(action), { member, server } = world; server.upset('profile/visibility', ANSWERS.error(409, 'state_conflict')); await press(member);
    assert.deepEqual([text(member), member.getSeen().way.said!.kind, says(member).pause!.does, says(member).line?.text], [still, 'error', action, was]);
    await press(member); assert.deepEqual([text(member), member.getSeen().where!.visibility], [null, ends]);
  });
  test(`${action}: refused, and completion cannot be read again: neither the one nor the other, until Glow says it`, async () => {
    const world = await begin(action), { member } = world; world.meddle.on = (method, path) => method === 'GET' ? path === 'profile/completion' ? 'never' : undefined : ANSWERS.error(409, 'state_conflict'); await press(member);
    assert.deepEqual([lines(member), says(member).pause], [[WORDS.pause_unknown], null]); world.answers(); await at.askAgain(member); assert.deepEqual([lines(member), says(member).pause!.does], [[was], action]);
  });
  test(`${action}: another phone has done the same already: the page says what holds, and no error`, async () => {
    const world = await begin(action), { member, account } = world; account.profile!.visibility = ends; account.profile!.version += 1; await press(member); assert.deepEqual([lines(member), says(member).pause!.does], [[then], action === 'pause' ? 'resume' : 'pause']);
  });
  test(`${action}: an answer that does not tell: the page says that Glow is checking, and then what Glow says; where it does not, that it cannot tell yet, with "Check again"; never that it failed`, async () => {
    const UNTOLD: Record<string, [Upset, boolean]> = { 'the answer is lost': ['lost', true], 'it never arrives': ['never', false], 'an answer that is none': [() => ({ status: 200, body: {} }), true], '`provider_unavailable`': [ANSWERS.error(503, 'provider_unavailable', true), false] };
    for (const [what, [upset, arrives]] of Object.entries(UNTOLD)) for (const reads of [true, false]) {
      const world = await begin(action), { member, start } = world; let sent = false; world.meddle.on = (method, path) => { if (method !== 'GET' && !sent) { sent = true; return upset; } return sent && !reads && WHERE.includes(path) ? 'never' : undefined; };
      const said = await during(world, () => press(member)); assert.deepEqual(said, [doing, WORDS.pause_asked], what);
      if (!reads) { assert.deepEqual([lines(member), says(member).pause, text(member)], [[WORDS.pause_unknown], null, null], what); world.answers(); await at.askAgain(member); }
      assert.deepEqual([lines(member), says(member).pause!.does], arrives ? [[then], action === 'pause' ? 'resume' : 'pause'] : [[was], action], what);
      if (!arrives) { await press(member); const sends = world.sent().slice(-2); assert.equal(sends[0] === sends[1], true, 'asked for again, it is the same command'); assert.equal(world.account.profile!.visibility, ends); } else assert.deepEqual(names(world).slice(start), ['visibility']);
    }
  });
  test(`${action}: Glow cannot do it now: the page says so, in the place of the line on what holds, and the same can be asked for again`, async () => {
    const world = await begin(action), { member, server } = world; server.upset('profile/visibility', ANSWERS.error(409, 'policy_unresolved')); await press(member); assert.deepEqual([drawn(member), says(member).pause!.does], [[OWN.not_now], action]); assert.equal(world.account.profile!.visibility, begins); await press(member); assert.deepEqual(drawn(member), [then]);
  });
}
test('a resume that is refused says what is missing: for a photo alone the approved line, and for anything else the notice of what is missing takes the focus', async () => {
  const cases: [(world: On) => void, string, string | null][] = [[({ account }) => { account.photos = []; }, WORDS.resume_photo, 'photos'], [({ account }) => { account.birth!.resolution = 'ambiguous'; }, `${WORDS.is_paused} ${WORDS.birth_unusable} ${WORDS.resume_when}`, 'birth'], [({ account }) => { account.birth!.resolution = 'pending'; }, WORDS.still_checking_paused(WORDS.of_birth), null], [world => newText(world), WORDS.text_changed, 'your_consent']];
  for (const [does, words, opens] of cases) {
    const world = await begin('resume'), { member, account, glow } = world; does(world); account.recompute(glow.catalog); await at.pressResume(member);
    assert.deepEqual([member.getSeen().way.said?.at, says(member).missing?.text, says(member).missing?.button?.opens ?? null, says(member).pause], ['missing', words, opens, { does: 'resume', first: false }]);
    // The line for the photo stands only while a photo is what is missing.
    if (opens === 'photos') { account.photos = [{ kind: 'media', asset_id: '00000000-0000-4000-8000-000000000077', version: 2, state: 'quarantined', approved_delivery_ref: null }]; await member.refresh(); assert.equal(says(member).missing?.text, WORDS.still_checking_paused(WORDS.of_photo)); }
  }
});
test('a pause stands while the server says `visible`, a resume while it says `paused`, and neither beside a change whose answer did not tell, such as a photo\'s removal: then the general line stands, with the same "Check again"', async () => {
  const world = await home(), { member } = world; world.lose('media'); const asset = member.getSeen().held.photos!.items[0]!.asset_id; at.openPage(member, 'photos'); await at.askToRemove(member, asset); await at.removeOnly(member, asset); at.back(member);
  assert.deepEqual([lines(member), says(member).pause], [[OWN.unsaid], null]); world.answers(); await at.askAgain(member); assert.deepEqual([says(member).missing!.text, says(member).pause], [`${WORDS.not_shown} ${WORDS.needs_photo}`, null]);
});

// -- The onboarding consent (D9, D17; the interface standard, 12.4) ---------------------------------

const consents = async (world: On) => { const { member } = world; at.openPage(member, 'your_consent'); await member.read(...at.SHOWS.your_consent!); at.openSheet(member, 'withdraw'); };
test('what the sheet says goes by what Glow says of the profile: it shows, it is paused, or neither, also where that is not known; a paused member is never told that the profile shows by itself', async () => {
  const world = await home(), { member } = world, says_ = () => at.whatWithdrawingDoes(member.getSeen()); assert.deepEqual(says_(), [WORDS.stops_showing, WORDS.deletes_nothing, WORDS.again_shows]);
  await at.pressPause(member); assert.deepEqual(says_(), [WORDS.stays_paused, WORDS.deletes_nothing, WORDS.again_paused]);
  newText(world); await member.refresh(); assert.deepEqual(says_(), [WORDS.shows_not, WORDS.deletes_nothing, WORDS.again_paused]);
  const { where } = member.getSeen(); for (const seen of [{ where, untold: true }, { where: null, untold: false }]) { const all = at.whatWithdrawingDoes(seen); assert.deepEqual(all, [WORDS.shows_not, WORDS.deletes_nothing, OWN.again_unless]); assert.doesNotMatch(all.join(' '), /by itself/); }
  assert.deepEqual(at.whatWithdrawingDoes({ where: { ...where!, visibility: 'incomplete', shown: 'not_shown' }, untold: false }), [WORDS.shows_not, WORDS.deletes_nothing, WORDS.again_shows]);
});
test('taken back, the member\'s page has it at its top as their own choice; given again, the profile shows with nothing left to press, and a paused one stays paused', async () => {
  for (const paused of [false, true]) {
    const world = await home(), { member, account } = world; if (paused) await at.pressPause(member); const start = names(world).length; await consents(world); await at.pressWithdraw(member);
    assert.deepEqual([page(member), text(member), says(member).missing!.text, says(member).missing!.button, account.profile!.visibility, names(world).slice(start)], ['own', null, paused ? WORDS.took_back_paused : WORDS.took_back, { label: WORDS.give_again, opens: 'your_consent' }, paused ? 'paused' : 'incomplete', ['consent']]);
    at.openPage(member, 'your_consent'); assert.deepEqual([at.agreed(member.getSeen()), at.consentHeld(member.getSeen().held)], [false, false]); await at.pressGive(member); assert.deepEqual([page(member), text(member)], ['your_consent', WORDS.consent_missing]);
    at.tick(member); await at.pressGive(member); assert.deepEqual([page(member), lines(member), account.profile!.visibility], ['own', [paused ? WORDS.paused : WORDS.shown], paused ? 'paused' : 'visible']);
  }
});
test('it is taken back also where its text cannot be read, and with a new text: the version that goes with it is the one of the consent that is held, and never the catalog\'s', async () => {
  const world = await home(), { member, intents } = world; world.meddle.on = (method, path) => method === 'GET' && path === 'profile/catalog' ? 'never' : undefined; await member.moved('catalog'); assert.equal(member.getSeen().held.catalog, undefined); await consents(world);
  assert.equal(at.lacks('your_consent', member.getSeen().held), false); await at.pressWithdraw(member); assert.equal(page(member), 'own'); assert.deepEqual({ ...intents().at(-1), meta: null }, { operation: 'consent', meta: null, policy_version: 'consent.onboarding.v1', decision: 'withdrawn' });
  // With it taken back, the text is what the page is about: it says that it could not load.
  at.openPage(member, 'your_consent'); assert.equal(at.lacks('your_consent', member.getSeen().held), true);
  const other = await home(); newText(other); await other.member.refresh(); await consents(other); assert.equal(at.consentHeld(other.member.getSeen().held), false); await at.pressWithdraw(other.member);
  assert.deepEqual([other.account.consent, { ...other.intents().at(-1), meta: null }], [{ version: 2, state: 'withdrawn', policy_version: 'consent.onboarding.v1' }, { operation: 'consent', meta: null, policy_version: 'consent.onboarding.v1', decision: 'withdrawn' }]);
});
test('refused, the sheet stays, and says that the consent still stands only where that was read again', async () => {
  for (const [code, reads, words] of [['state_conflict', true, WORDS.consent_stands], ['state_conflict', false, OWN.unread], ['policy_unresolved', true, WORDS.consent_stands], ['policy_unresolved', false, OWN.unread], ['stale_version', true, WORDS.consent_stands]] as const) {
    const world = await home(), { member } = world; await consents(world); let sent = false; world.meddle.on = (method, path) => { if (method !== 'GET') { sent = true; return ANSWERS.error(409, code); } return sent && !reads && path === 'consent' ? 'never' : undefined; };
    await at.pressWithdraw(member); assert.deepEqual([page(member), member.getSeen().way.sheet, text(member)], ['your_consent', 'withdraw', words], `${code}, ${reads}`); world.answers();
    await at.pressWithdraw(member); if (page(member) !== 'own') await at.pressWithdraw(member); assert.deepEqual([page(member), world.account.consent!.state], ['own', 'withdrawn'], code);
  }
});
test('it was taken back on another phone meanwhile: the press says what holds, and no error', async () => {
  const world = await home(), { member, account, glow } = world; await consents(world); account.consent = { ...account.consent!, version: 2, state: 'withdrawn' }; account.recompute(glow.catalog); await at.pressWithdraw(member); assert.deepEqual([page(member), text(member), says(member).missing!.text], ['own', null, WORDS.took_back]);
});
test('an answer that does not tell closes the sheet: the member\'s page says that Glow is checking, and then what Glow says or that it cannot tell yet; asked for again it is the same command', async () => {
  for (const [upset, arrives] of [['lost', true], ['never', false], [ANSWERS.error(503, 'provider_unavailable', true), false]] as const) for (const reads of [true, false]) {
    const world = await home(), { member } = world; await consents(world); let sent = false; world.meddle.on = (method, path) => { if (method !== 'GET' && !sent) { sent = true; return upset; } return sent && !reads && WHERE.includes(path) ? 'never' : undefined; };
    const pages: string[] = [], { on: upsets } = world.meddle; world.meddle.on = (method, path) => { const now = `${page(member)} ${member.getSeen().way.sheet ?? 'no sheet'}${page(member) === 'own' ? ` ${lines(member).join(' ')}` : ''}`; if (pages.at(-1) !== now) pages.push(now); return upsets(method, path); };
    await at.pressWithdraw(member); assert.deepEqual(pages, ['your_consent withdraw', `own no sheet ${WORDS.consent_asked}`]);
    if (!reads) { assert.deepEqual([page(member), lines(member), says(member).pause], ['own', [WORDS.consent_unknown], null]); world.answers(); await at.askAgain(member); }
    assert.deepEqual([page(member), text(member), arrives ? says(member).missing?.text : says(member).line?.text], ['own', null, arrives ? WORDS.took_back : WORDS.shown]);
    if (!arrives) { world.answers(); await consents(world); await at.pressWithdraw(member); const [one, two] = world.sent().slice(-2); assert.ok(one === two); assert.equal(world.account.consent!.state, 'withdrawn'); }
  }
});
test('given again, and the answer is lost: the page keeps the tick and does not say that it did not save; back on their own page it cannot tell yet whether Glow has the consent', async () => {
  const world = await home(), { member } = world; await consents(world); await at.pressWithdraw(member); at.openPage(member, 'your_consent'); at.tick(member); world.lose('consent'); await at.pressGive(member);
  assert.deepEqual([page(member), text(member), at.agreed(member.getSeen())], ['your_consent', WORDS.saved_unknown, true]); at.back(member); assert.deepEqual([lines(member), says(member).pause], [[WORDS.consent_unknown], null]);
  world.answers(); await at.askAgain(member); assert.deepEqual(lines(member), [WORDS.shown]);
});
test('a tick on the consent\'s own page stands for that consent as it stood then; what the member has taken back themselves is never said to be taken back after a tick', async () => {
  const world = await home(), { member, account } = world; await consents(world); await at.pressWithdraw(member); at.openPage(member, 'your_consent'); at.tick(member);
  account.consent = { version: 3, state: 'accepted', policy_version: 'consent.onboarding.v1' }; account.consent = { version: 4, state: 'withdrawn', policy_version: 'consent.onboarding.v1' }; await member.read('consent'); assert.equal(at.agreed(member.getSeen()), false); const start = names(world).length;
  await at.pressGive(member); assert.deepEqual([names(world).length, account.consent.version], [start, 4]); at.tick(member); await at.pressGive(member); assert.equal(page(member), 'own'); await consents(world); await at.pressWithdraw(member); at.openPage(member, 'your_consent');
  const { emptied } = await import('./way.ts'); assert.equal(emptied(member.getSeen(), 'agreed'), false);
});

// -- Photos (D8; MP-4, MP-5) ------------------------------------------------------------------------

const photos = async (...states: ('approved' | 'rejected' | 'upload_pending' | 'quarantined')[]) => {
  const world = await home(), { member, account, glow } = world; account.photos = states.map((state, n) => ({ kind: 'media', asset_id: `00000000-0000-4000-8000-0000000001${10 + n}`, version: 2, state, approved_delivery_ref: state === 'approved' ? `delivery-${n}` : null })); account.moves = 20; account.recompute(glow.catalog); await member.refresh(); at.openPage(member, 'photos'); await member.read('photos');
  return { ...world, ids: account.photos.map(({ asset_id }) => asset_id), start: names(world).length };
};
test('the only photo that shows goes only by its sheet; one of two, or one that is not approved, goes without', async () => {
  const one = await photos('approved', 'rejected', 'quarantined'), { member } = one; await at.askToRemove(member, one.ids[0]!); assert.deepEqual([member.getSeen().way.sheet, names(one).length], [{ remove: one.ids[0] }, one.start]); at.closeSheet(member);
  await at.askToRemove(member, one.ids[1]!); assert.deepEqual([member.getSeen().way.sheet, names(one).slice(one.start), at.livePhotos(member.getSeen().held).length], [null, ['remove'], 2]);
  await at.askToRemove(member, one.ids[0]!); await at.removeOnly(member, one.ids[0]!); assert.deepEqual([member.getSeen().way.sheet, page(member), text(member), one.account.profile!.visibility], [null, 'photos', null, 'incomplete']);
  const two = await photos('approved', 'approved'); await at.askToRemove(two.member, two.ids[0]!); assert.deepEqual([two.member.getSeen().way.sheet ?? null, names(two).slice(two.start), two.account.profile!.visibility], [null, ['remove'], 'visible']);
  // Another phone has removed the other one, and the app had not read that.
  const last = await photos('approved', 'approved'); last.account.photos[1]!.state = 'removed'; await at.askToRemove(last.member, last.ids[0]!); assert.deepEqual([last.member.getSeen().way.sheet, names(last).length], [{ remove: last.ids[0] }, last.start]);
});
test('what the sheet says goes by what Glow says of the profile: a paused member reads that they cannot resume until another one is approved', async () => {
  const { member } = await photos('approved'); assert.equal(at.whatRemovingDoes(member.getSeen()), WORDS.remove_only_text); at.back(member); await at.pressPause(member); assert.equal(at.whatRemovingDoes(member.getSeen()), OWN.remove_only_paused);
  const { where } = member.getSeen(); assert.equal(at.whatRemovingDoes({ where, untold: true }), WORDS.remove_only_text); assert.equal(at.whatRemovingDoes({ where: { ...where!, visibility: 'incomplete' }, untold: false }), OWN.remove_only_hidden);
});
test('a removal that did not save says that the photo is still here only where that was read; one whose answer was lost, that it is not known; and one that is gone by then is gone', async () => {
  for (const [upset, reads, words] of [[ANSWERS.error(409, 'state_conflict'), true, WORDS.photo_still], [ANSWERS.error(409, 'state_conflict'), false, OWN.unread], ['never', true, OWN.photo_not_removed], ['lost', false, OWN.photo_not_removed], ['lost', true, null]] as const) {
    const world = await photos('rejected', 'approved'), { member } = world; let sent = false; world.meddle.on = (method, path) => { if (method !== 'GET') { sent = true; return upset; } return sent && !reads && path === 'media' ? 'never' : undefined; };
    await at.askToRemove(member, world.ids[0]!); assert.deepEqual([page(member), text(member)], ['photos', words]);
  }
});
test('there are as many places as the app\'s own number, whatever stands there, and an added one stays on the page with its state', async () => {
  for (const states of [[], ['approved'], ['approved', 'rejected', 'quarantined'], ['approved', 'rejected', 'quarantined', 'upload_pending']] as const) { const { member } = await photos(...states); assert.equal(at.freePlaces(member.getSeen().held), FIXTURE_MEDIA_POLICY.maxPhotos - states.length); }
  assert.ok(OWN.room_for.includes(String(FIXTURE_MEDIA_POLICY.maxPhotos)));
  const { member, account } = await photos('approved'); await at.addPhoto(member, { ...PHOTO, selectionId: 'more' }); assert.deepEqual([page(member), text(member), account.photos.map(({ state }) => state)], ['photos', null, ['approved', 'quarantined']]);
});
test('a second press while one runs sends nothing, on each of these', async () => {
  const world = await home(), { member } = world; let start = names(world).length; await Promise.all([at.pressPause(member), at.pressPause(member), at.pressResume(member)]); assert.deepEqual(names(world).slice(start), ['visibility']); await at.pressResume(member);
  await consents(world); start = names(world).length; await Promise.all([at.pressWithdraw(member), at.pressWithdraw(member)]); assert.deepEqual(names(world).slice(start), ['consent']); at.openPage(member, 'your_consent'); at.tick(member); await Promise.all([at.pressGive(member), at.pressGive(member)]); assert.deepEqual(names(world).slice(start), ['consent', 'consent']);
  const other = await photos('approved', 'approved'); await Promise.all([at.askToRemove(other.member, other.ids[0]!), at.askToRemove(other.member, other.ids[1]!)]); assert.deepEqual(names(other).slice(other.start), ['remove']);
});
test('the way in is as it was for whoever is still on it: the pages of the member\'s own open for nobody before', async () => {
  const world = await on('area'), { member } = world; at.openPage(member, 'photos'); assert.equal(page(member), 'area'); backTo(member, 'birth'); assert.equal(page(member), 'birth'); void meddledWorld; void memberWorld;
});
test('a pause, a resume or a consent taken back that was saved, with who sees the profile not read after it: the page says what Glow cannot tell, and neither that nothing changed nor one of the two', async () => {
  const unread = (world: On) => { world.meddle.on = (method, path) => method === 'GET' && path === 'profile/completion' ? 'never' : undefined; }, ends = async (world: On) => { const { member } = world; assert.equal(member.getSeen().where, null); assert.deepEqual([page(member), says(member)], ['own', { line: null, missing: null, unsure: { kind: 'information', text: OWN.unsaid }, pause: null, loaded: true }]); world.answers(); await at.askAgain(member); };
  for (const action of ['pause', 'resume'] as const) { const world = await begin(action); unread(world); await DOES[action].press(world.member); await ends(world); assert.deepEqual(lines(world.member), [DOES[action].then], action); }
  const world = await home(); await consents(world); unread(world); await at.pressWithdraw(world.member); await ends(world); assert.deepEqual(lines(world.member), [WORDS.took_back]);
});
test('a consent that could not be read is read before it is given: where Glow holds it already, by an earlier press whose answer was lost, nothing is given again', async () => {
  const world = await home(), { member, account, meddle } = world; await consents(world); await at.pressWithdraw(member); at.openPage(member, 'your_consent'); at.tick(member); const lost = (method: string, answer: Upset) => method === 'GET' ? 'never' : answer;
  meddle.on = method => lost(method, () => ({ status: 200, body: {} })); await at.pressGive(member); assert.equal(account.consent!.state, 'accepted'); meddle.on = method => lost(method, ANSWERS.error(409, 'state_conflict')); await at.pressGive(member); assert.equal(member.getSeen().held.consent, undefined);
  world.answers(); const start = names(world).length; await at.pressGive(member); assert.deepEqual([page(member), names(world).length], ['own', start]);
});
test('a line that says what still stands goes once Glow says something else of it: who sees the profile, the consent, and a photo', async () => {
  const refuse = (world: On) => { world.meddle.on = method => method === 'GET' ? undefined : ANSWERS.error(409, 'state_conflict'); };
  const paused = await home(); refuse(paused); await at.pressPause(paused.member); assert.equal(text(paused.member), WORDS.pause_failed); await front(paused); assert.equal(text(paused.member), WORDS.pause_failed, 'the same once more'); paused.account.photos[0]!.state = 'removed'; paused.account.moves += 1; paused.account.recompute(paused.glow.catalog); await front(paused); assert.deepEqual([text(paused.member), lines(paused.member).join(' ').includes('still shown')], [null, false]);
  const world = await home(), { member, account, glow } = world; await consents(world); refuse(world); await at.pressWithdraw(member); assert.equal(text(member), WORDS.consent_stands); account.consent = { ...account.consent!, version: 8, state: 'withdrawn' }; account.recompute(glow.catalog); await front(world); assert.equal(text(member), null);
  const shot = await photos('approved', 'approved'), [one] = shot.account.photos; refuse(shot); await at.askToRemove(shot.member, one!.asset_id); assert.equal(text(shot.member), WORDS.photo_still); one!.state = 'removed'; shot.account.moves += 1; await front(shot); assert.equal(text(shot.member), null);
});
