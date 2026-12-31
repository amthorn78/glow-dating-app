import assert from 'node:assert/strict';
import test from 'node:test';
import type { MediaLifecycle } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ownPage } from './missing.ts';
import { goHome } from './press.ts';
import { page } from './walking.ts';
import { memberWorld, type Account } from './testing.ts';

/** What the member's own page says is missing (the interface standard, 12.5: MS-1 to MS-9), each by what the server gives for a member of that state. */
const own = async (...does: ((account: Account) => void)[]) => {
  const world = memberWorld(), { member } = await world.visible(), account = world.glow.of(); goHome(member); for (const one of does) one(account); account.recompute(world.glow.catalog); await member.refresh();
  assert.equal(page(member), 'own'); return { ...world, member, account, says: ownPage(member.getSeen()) };
};
const paused = (account: Account) => { account.profile!.visibility = 'paused'; };
const photo = (...states: MediaLifecycle['state'][]) => (account: Account) => { account.photos = states.map((state, n) => ({ kind: 'media', asset_id: `00000000-0000-4000-8000-0000000000${10 + n}`, version: 3, state, approved_delivery_ref: state === 'approved' ? 'delivery' : null })); };
const withdrawn = (account: Account) => { account.consent = { ...account.consent!, version: 2, state: 'withdrawn' }; };
/** A date under 18 ended the age check: the server takes the pass and sets the details back. */
const ended = (corrections: number) => (account: Account) => { account.age = { version: 3, birth_date: null }; account.birth!.resolution = 'missing'; account.corrections = corrections; };
const chart = (resolution: NonNullable<Account['birth']>['resolution']) => (account: Account) => { account.birth!.resolution = resolution; };
const noAnswer = (account: Account) => { delete account.fields.gender; }, noArea = (account: Account) => { account.area = null; };

const NOT = 'Your profile is not shown.', PAUSED = 'Your profile is paused.', RESUME = 'You can resume when nothing is missing.';
const AGE = 'A date under 18 ended the age check. Glow needs your birth date again, and then your birth time and place. The date uses a correction.', OVER = 'A date under 18 ended the age check. Glow cannot take another date here, because you have used your correction. Glow support can help with this.';
/** One thing: its words, and its one button. Each is two or three whole sentences (the copy drafts, section 10). */
const ONE: Record<string, [does: (account: Account) => void, kind: string, words: string, button: [string, string] | null, whenPaused: string]> = {
  'MS-3, the age check that ended': [ended(1), 'error', `${NOT} ${AGE}`, ['Enter your date again', 'date'], `${PAUSED} ${AGE} ${RESUME}`],
  'MS-3, the same with no correction left': [ended(0), 'error', `${NOT} ${OVER}`, null, `${PAUSED} ${OVER}`],
  'MS-4, details that Glow could not use': [chart('ambiguous'), 'error', `${NOT} Glow could not use your birth details. Check the time and the place.`, ['Check birth details', 'birth'], `${PAUSED} Glow could not use your birth details. Check the time and the place. ${RESUME}`],
  'MS-4, the same, unsupported': [chart('unsupported'), 'error', `${NOT} Glow could not use your birth details. Check the time and the place.`, ['Check birth details', 'birth'], `${PAUSED} Glow could not use your birth details. Check the time and the place. ${RESUME}`],
  'MS-4, details that Glow could not finish checking': [chart('unavailable'), 'error', `${NOT} Glow could not finish checking your birth details. You can save the same ones again.`, ['Check birth details', 'birth'], `${PAUSED} Glow could not finish checking your birth details. You can save the same ones again. ${RESUME}`],
  'MS-4, the date has changed': [chart('missing'), 'error', `${NOT} Your birth date changed, so Glow needs your birth time and place again.`, ['Check birth details', 'birth'], `${PAUSED} Your birth date changed, so Glow needs your birth time and place again. ${RESUME}`],
  'MS-5, Glow is checking the details': [chart('pending'), 'information', 'Your profile is not shown yet. Glow is checking your birth details. Your profile shows by itself when that is done.', null, 'Your profile is paused, and stays paused until you resume it. Glow is checking your birth details. You can resume when that is done.'],
  'MS-5, Glow is checking the photo': [photo('review_pending'), 'information', 'Your profile is not shown yet. Glow is checking your photo. Your profile shows by itself when that is done.', null, 'Your profile is paused, and stays paused until you resume it. Glow is checking your photo. You can resume when that is done.'],
  'MS-5, Glow is checking both': [account => { chart('pending')(account); photo('quarantined')(account); }, 'information', 'Your profile is not shown yet. Glow is checking your birth details and your photo. Your profile shows by itself when that is done.', null, 'Your profile is paused, and stays paused until you resume it. Glow is checking your birth details and your photo. You can resume when that is done.'],
  'MS-1, no photo': [photo(), 'error', `${NOT} It needs an approved photo.`, ['Add a photo', 'photos'], `${PAUSED} It needs an approved photo. ${RESUME}`],
  'MS-1, a photo that was not approved': [photo('rejected'), 'error', `${NOT} It needs an approved photo, and your last one was not approved.`, ['Add a photo', 'photos'], `${PAUSED} It needs an approved photo, and your last one was not approved. ${RESUME}`],
  'MS-1, a photo that did not finish': [photo('upload_pending'), 'error', `${NOT} It needs an approved photo, and your last one did not finish.`, ['Add a photo', 'photos'], `${PAUSED} It needs an approved photo, and your last one did not finish. ${RESUME}`],
  'MS-1, one that did not finish, and a later one that was not approved': [photo('upload_pending', 'rejected'), 'error', `${NOT} It needs an approved photo, and your last one was not approved.`, ['Add a photo', 'photos'], `${PAUSED} It needs an approved photo, and your last one was not approved. ${RESUME}`],
  'OC-5, their own consent, taken back': [withdrawn, 'information', 'You took back your consent, so Glow is not showing your profile. You can agree again at any time.', ['Give consent again', 'your_consent'], 'Your profile is paused. You took back your consent, and Glow needs it before you can resume.'],
};
for (const [name, [does, kind, words, button, whenPaused]] of Object.entries(ONE)) test(`${name}: one notice, with its reason and one button; and for a paused member`, async () => {
  const { says } = await own(does); assert.deepEqual(says.missing, { kind, text: words, button: button && { label: button[0], opens: button[1] }, rows: [] }); assert.deepEqual([says.line, says.unsure, says.pause], [null, null, null]);
  const later = (await own(paused, does)).says; assert.deepEqual([later.missing?.text, later.missing?.button?.opens ?? null, later.line, later.pause], [whenPaused, button?.[1] ?? null, null, { does: 'resume', first: false }]);
});
test('MS-6, an answer that is missing has one plain line, whichever it is, and two of them are one thing', async () => {
  for (const does of [[noAnswer], [noArea], [noAnswer, noArea]]) { const { says } = await own(...does); assert.deepEqual([says.missing!.text, says.missing!.rows], [`${NOT} An answer on your profile is missing.`, []]); }
});
test('MS-7 and MS-8, several things: one short notice, and the list in its fixed order, each with its reason; what has to wait, what only support can change and what Glow is checking open nothing', async () => {
  const rows = (says: Awaited<ReturnType<typeof own>>['says']) => says.missing!.rows.map(({ label, reason, opens, checking }) => [label, reason, opens, checking ?? false]);
  const four = (await own(withdrawn, ended(1), photo(), noArea)).says; assert.deepEqual([four.missing!.kind, four.missing!.text, four.missing!.button], ['error', `${NOT} These things are missing.`, null]);
  assert.deepEqual(rows(four).map(([label, reason, opens]) => [label, reason, opens]), [['Your consent', 'You took it back.', 'your_consent'], ['Your birth date', 'The age check ended. The date uses a correction.', 'date'], ['Your birth time and place', 'After your birth date.', null], ['Your profile', 'An answer is missing.', 'profile'], ['Your photo', 'None is added.', 'photos']]);
  assert.deepEqual(rows((await own(ended(0), photo('rejected'))).says), [['Your birth date', 'You have used your correction. Glow support can help with this.', null, false], ['Your birth time and place', 'After your birth date.', null, false], ['Your photo', 'The last one was not approved.', 'photos', false]]);
  assert.deepEqual(rows((await own(photo('rejected'), chart('pending'))).says), [['Your photo', 'The last one was not approved.', 'photos', false], ['Your birth details', 'Being checked', null, true]]);
  const later = (await own(paused, withdrawn, chart('missing'), photo('quarantined'))).says; assert.equal(later.missing!.text, `${PAUSED} ${RESUME}`);
  assert.deepEqual(rows(later), [['Your consent', 'You took it back.', 'your_consent', false], ['Your birth time and place', 'Your birth date changed.', 'birth', false], ['Your photo', 'Being checked', null, true]]); assert.deepEqual(later.pause, { does: 'resume', first: false });
  for (const [state, label, reason] of [['ambiguous', 'Your birth details', 'Glow could not use them.'], ['unavailable', 'Your birth details', 'Glow could not finish checking them.']] as const) assert.deepEqual(rows((await own(withdrawn, chart(state))).says)[1], [label, reason, 'birth', false]);
  assert.deepEqual(rows((await own(withdrawn, photo('upload_pending'))).says)[1], ['Your photo', 'Not finished', 'photos', false]);
});
test('MS-9, a new consent text: not a word on whether the profile shows, alone and beside something else, shown before or paused', async () => {
  for (const before of [[], [paused]]) for (const does of [[], [chart('ambiguous')], [photo('quarantined')]]) {
    const { glow, member, says: first } = await own(...before); assert.equal(first.line?.text, before.length ? WORDS.paused : WORDS.shown);
    glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; for (const one of does) one(glow.of()); await member.refresh(); const says = ownPage(member.getSeen());
    assert.deepEqual([says.line, says.unsure], [null, null]);
    assert.deepEqual([says.missing!.text, says.missing!.kind, says.missing!.button?.label ?? null], does.length ? ['These things are missing.', 'error', null] : ['The consent text has changed. Your profile needs your agreement to the new text.', 'information', 'Read the new text']);
    if (does.length) assert.deepEqual([says.missing!.rows[0]!.reason, says.missing!.rows.length], ['The text has changed.', 2]);
    for (const line of [says.missing!.text, ...says.missing!.rows.flatMap(({ label, reason }) => [label, reason])]) assert.doesNotMatch(line, /shown|not showing|paused|can see|resume/i, line);
    assert.equal(says.pause?.does, before.length ? 'resume' : 'pause', 'the control goes by the server\'s own word');
  }
});
test('nothing is missing: others can see the profile, or it is paused with the one thing to do above the rows, or Glow cannot tell yet', async () => {
  assert.deepEqual((await own()).says, { line: { icon: 'done', text: WORDS.shown }, missing: null, unsure: null, pause: { does: 'pause', first: false }, loaded: true });
  assert.deepEqual((await own(paused)).says, { line: { icon: 'lock', text: WORDS.paused }, missing: null, unsure: null, pause: { does: 'resume', first: true }, loaded: true });
  const { member, account } = await own(); account.profile!.visibility = 'incomplete'; await member.refresh();
  assert.deepEqual(ownPage(member.getSeen()), { line: null, missing: null, unsure: { kind: 'information', text: OWN.unsaid }, pause: null, loaded: true });
});
test('while the store cannot tell what came of a change, no line says that the profile shows, is not shown or is paused, whatever is missing beside it', async () => {
  for (const does of [[], [paused], [withdrawn], [paused, photo()]]) {
    const { member } = await own(...does); for (const doubt of ['pause', 'consent', null] as const) for (const doing of [undefined, 'pause', 'withdraw'] as const) {
      const seen = member.getSeen(), says = ownPage({ ...seen, untold: true, way: { ...seen.way, doubt, pressing: doing !== undefined, doing } }), lines = [says.line?.text, says.unsure?.text].filter(Boolean) as string[];
      assert.deepEqual([says.missing, says.pause, lines.length], [null, null, 1]); assert.match(lines[0]!, /cannot tell yet|has not answered yet/);
    }
  }
});
