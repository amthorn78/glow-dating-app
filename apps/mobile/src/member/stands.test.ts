import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import { ownPage } from './missing.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { atHome, field, newText, opens, page, text, type On } from './walking.ts';

/** What still holds is said by a reading of that press, and each press goes by its own answer (AC2-C C3; the brief's D13; R2, R3, R4 and W1). */
const visibility = (account: Account, to: 'visible' | 'paused' | 'incomplete') => { account.profile!.visibility = to; account.profile!.version += 1; };

// -- R2 ----------------------------------------------------------------------------------------------

for (const [what, begins, theirs, press, still, holds] of [
  ['a pause', 'visible', 'paused', at.pressPause, WORDS.pause_failed, WORDS.paused], ['a resume', 'paused', 'visible', at.pressResume, WORDS.resume_failed, WORDS.shown],
] as const) test(`R2, ${what} that was never sent, since the profile could not be read: "still" is said only of what was read after that; where another phone has done the same, the page says what holds, and no error`, async () => {
  for (const elsewhere of [false, true]) for (const later of [true, false]) {
    // A new sign-in: their own page reads who sees them, and the profile's own reading fails.
    const world = await atHome(), { account, meddle } = world; visibility(account, begins); world.meddle.on = (method, path) => method === 'GET' && path === 'profile' ? 'never' : undefined;
    const { member } = await world.open(); await member.refresh(); assert.deepEqual([page(member), member.getSeen().held.profile, member.getSeen().where?.visibility], ['own', undefined, begins]); const sent = world.sent().length;
    if (elsewhere) visibility(account, theirs); const { on } = meddle; let failed = 0; meddle.on = (method, path) => method === 'GET' && path === 'profile' && (!later || failed++ === 0) ? 'never' : later ? undefined : on!(method, path);
    await press(member); const { line } = ownPage(member.getSeen()); assert.deepEqual([text(member), line?.text, world.sent().length], elsewhere ? [null, holds, sent] : [still, begins === 'visible' ? WORDS.shown : WORDS.paused, sent], `${elsewhere}, ${later}`);
  }
});

// -- R3 ----------------------------------------------------------------------------------------------

const REFUSALS = { policy_unresolved: 409, rate_limited: 429, invalid_request: 400, idempotency_conflict: 409, stale_version: 409, forbidden: 403 } as const;
/** An earlier press whose answer is lost, and the reading after it with it, so that nothing tells yet who sees the profile. The consent's never arrived, so that it is there to be taken back. */
const EARLIER: Record<string, (world: On) => Promise<void>> = {
  'a change of the profile': async world => { const { member } = world; await opens(world, 'name'); at.edit(member, { name: 'Renamed' }); world.lose('profile'); await own.pressName(member); },
  'a pause': async world => { at.openSheet(world.member, 'pause'); world.lose('profile/visibility'); await at.pressPause(world.member); },
  'a consent': async world => { const { member } = world; await opens(world, 'your_consent'); at.openSheet(member, 'withdraw'); let sent = false; world.meddle.on = method => { if (method === 'GET') return sent ? 'never' : undefined; sent = true; return 'never'; }; await at.pressWithdraw(member); },
};
for (const [what, earlier] of Object.entries(EARLIER)) {
  const begins = async () => { const world = await atHome(), { member } = world; await earlier(world); world.answers(); while (page(member) !== 'own') at.back(member); assert.equal(member.getSeen().untold, true); await opens(world, 'your_consent'); at.openSheet(member, 'withdraw'); assert.deepEqual([member.getSeen().untold, member.getSeen().held.consent?.state], [true, 'accepted']); return world; };
  test(`R3, after the lost answer to ${what}: a withdrawal that Glow refuses goes by its own answer: its sheet stays open and says that the consent still stands`, async () => {
    for (const [code, status] of Object.entries(REFUSALS)) {
      const world = await begins(), { member, account, meddle } = world; meddle.on = method => method === 'GET' ? undefined : ANSWERS.error(status, code); await at.pressWithdraw(member); world.answers();
      assert.deepEqual([page(member), member.getSeen().way.sheet, text(member), account.consent!.state], ['your_consent', 'withdraw', 'That did not save. Your consent still stands. Try again.', 'accepted'], code); assert.notEqual(member.getSeen().way.doubt, 'consent', code);
      // The next press takes it back.
      await at.pressWithdraw(member); assert.deepEqual([page(member), account.consent!.state], ['own', 'withdrawn'], code);
    }
  });
  test(`R3, after the lost answer to ${what}: a withdrawal whose own answer is lost closes its sheet all the same, and asks`, async () => {
    for (const unread of [true, false]) {
      const world = await begins(), { member } = world; world.lose('consent', unread); await at.pressWithdraw(member); world.answers(); assert.deepEqual([page(member), member.getSeen().way.sheet ?? null, text(member)], ['own', null, null]);
      const { unsure, missing } = ownPage(member.getSeen()); const gone = what === 'a pause' ? WORDS.took_back_paused : WORDS.took_back; assert.equal(unread ? unsure?.text : missing?.text, unread ? WORDS.consent_unknown : gone); await at.askAgain(member); assert.equal(ownPage(member.getSeen()).missing?.text, gone);
    }
  });
}
test('R3: the consent that another phone agrees to under a new text, as the withdrawal is on its way, is named also after an earlier lost answer', async () => {
  const world = await atHome(), { member, account, glow, meddle } = world; await EARLIER['a change of the profile']!(world); world.answers(); while (page(member) !== 'own') at.back(member); await opens(world, 'your_consent'); at.openSheet(member, 'withdraw'); let acted = false;
  meddle.on = method => { if (method !== 'GET' && !acted) { acted = true; glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; account.consent = { version: account.consent!.version + 1, state: 'accepted', policy_version: 'consent.onboarding.v2' }; } return undefined; };
  await at.pressWithdraw(member); assert.deepEqual([page(member), member.getSeen().way.sheet, text(member), account.consent!.state], ['your_consent', 'withdraw', OWN.newer_consent, 'accepted']);
});

// -- R4 ----------------------------------------------------------------------------------------------

test('R4: "Check again" on a page that hangs from their own reads what that page shows and is not sure of, also while only Glow\'s own work is left: the first press shows what Glow holds', async () => {
  for (const upset of ['lost', 'never'] as const) {
    const world = await atHome(), { member, account, glow } = world; account.birth!.resolution = 'pending'; account.recompute(glow.catalog); await member.refresh(); assert.equal(member.getSeen().where?.opens, 'waiting'); await opens(world, 'private_consent'); at.openSheet(member, 'withdraw_private');
    let sent = false; world.meddle.on = method => { if (method === 'GET' || sent) return undefined; sent = true; return upset; }; await own.pressWithdrawPrivate(member); at.closeSheet(member); world.answers(); assert.deepEqual([page(member), at.cannotTell(member, 'sensitive')], ['private_consent', true]);
    await at.askAgain(member); assert.deepEqual([page(member), at.cannotTell(member, 'sensitive'), member.getSeen().held.sensitive!.state, text(member)], ['private_consent', false, upset === 'lost' ? 'withdrawn' : 'accepted', null], upset);
  }
});
test('R4: with nothing in doubt "Check again" reads no more than it did', async () => {
  const world = await atHome(), { member, account, glow, server } = world; account.birth!.resolution = 'pending'; account.recompute(glow.catalog); await member.refresh(); await opens(world, 'private_consent'); const before = server.count('consent/sensitive'); await at.askAgain(member); assert.equal(server.count('consent/sensitive'), before);
});

// -- W1 ----------------------------------------------------------------------------------------------

test('W1: another phone has resumed the profile, and its only photo was refused or removed since: "Resume" says what is so, and not that the profile is still paused; a profile that is paused keeps its line', async () => {
  for (const [state, line] of [['rejected', 'Your profile is not shown. It needs an approved photo, and your last one was not approved.'], ['removed', 'Your profile is not shown. It needs an approved photo.']] as const) for (const theirs of [true, false]) {
    const world = await atHome(), { member, account, glow } = world; await at.pressPause(member); assert.equal(ownPage(member.getSeen()).pause?.does, 'resume');
    if (theirs) visibility(account, 'visible'); Object.assign(account.photos[0]!, { state, version: 9, approved_delivery_ref: null }); account.moves += 1; account.recompute(glow.catalog); assert.equal(account.profile!.visibility, theirs ? 'incomplete' : 'paused');
    await at.pressResume(member); const { missing, pause } = ownPage(member.getSeen()); assert.deepEqual([missing?.text, missing?.button?.opens, pause?.does], theirs ? [line, 'photos', undefined] : [WORDS.resume_photo, 'photos', 'resume'], `${state}, ${theirs}`); assert.equal(text(member), theirs ? line : WORDS.resume_photo);
    // Glow shows it by itself once a photo is approved, with nothing pressed.
    if (theirs) { account.photos.push({ ...account.photos[0]!, asset_id: '00000000-0000-4000-8000-000000000777', state: 'approved', approved_delivery_ref: 'delivery-more' }); account.moves += 2; account.recompute(glow.catalog); await member.refresh(); assert.equal(ownPage(member.getSeen()).line?.text, WORDS.shown); }
  }
});

// -- A withdrawal of the private consent, refused after its own lost answer (AC2-C C4; CJ3) -------------

const SECOND = { policy_unresolved: 409, provider_unavailable: 503, rate_limited: 429, invalid_request: 400, idempotency_conflict: 409 } as const;
for (const [code, status] of Object.entries(SECOND)) {
  /** The private consent is taken back, and its answer is lost with every reading after it; then Glow refuses the next press. With `deaf` the consent cannot be read after that one either. */
  const twice = async (first: 'lost' | 'never', deaf: boolean) => {
    const world = await atHome(), { member, account, server, meddle } = world; await opens(world, 'private_consent'); at.openSheet(member, 'withdraw_private'); let sent = false; meddle.on = method => { if (method === 'GET') return sent ? 'never' : undefined; sent = true; return first; };
    await own.pressWithdrawPrivate(member); await member.refresh(); assert.deepEqual([page(member), member.getSeen().way.sheet, text(member), member.doubts('sensitive'), account.sensitive!.state], ['private_consent', 'withdraw_private', WORDS.saved_unknown, true, first === 'lost' ? 'withdrawn' : 'accepted']);
    const before = server.count('consent/sensitive'); meddle.on = (method, path) => method !== 'GET' ? ANSWERS.error(status, code) : deaf && path === 'consent/sensitive' ? 'never' : undefined; await own.pressWithdrawPrivate(member); /** Beside the press's own request. */ const reads = server.count('consent/sensitive') - before - 1; return { ...world, reads };
  };
  test(`CJ3, \`${code}\`, after a withdrawal of the private consent that had not arrived: the consent is read, and the sheet says that it still stands; the next press takes it back`, async () => {
    const stood = await twice('never', false); assert.deepEqual([page(stood.member), stood.member.getSeen().way.sheet, text(stood.member), stood.reads], ['private_consent', 'withdraw_private', 'That did not save. Your consent still stands. Try again.', 1]);
    stood.answers(); await own.pressWithdrawPrivate(stood.member); assert.deepEqual([page(stood.member), text(stood.member), stood.account.sensitive!.state], ['profile', WORDS.private_gone, 'withdrawn']);
  });
  test(`CJ3, \`${code}\`, after a withdrawal of the private consent that had taken effect, and whose answer was lost: the consent is read, and the sheet closes with what was removed`, async () => {
    const gone = await twice('lost', false); assert.deepEqual([page(gone.member), gone.member.getSeen().way.sheet ?? null, text(gone.member), gone.member.getSeen().way.said?.kind, gone.reads], ['profile', null, 'Your consent is taken back. Glow removed your two private answers.', 'success', 1]);
  });
  test(`CJ3, \`${code}\`: where that reading fails too, the sheet says as before that Glow cannot tell yet`, async () => {
    for (const first of ['never', 'lost'] as const) { const { member } = await twice(first, true); assert.deepEqual([page(member), member.getSeen().way.sheet, text(member)], ['private_consent', 'withdraw_private', 'Glow cannot tell yet whether that was saved. Try again.'], first); }
  });
}
test('CJ3: so it is at the first press, where the answer itself leaves the consent in doubt: Glow cannot do it now, or what it says cannot be read', async () => {
  const unreadable = () => ({ status: 200, body: { no: 'answer' } }), later = () => ANSWERS.error(503, 'provider_unavailable');
  for (const [what, upset, state] of [['not now, and not saved', later(), 'accepted'], ['not now, and saved', later, 'withdrawn'], ['unreadable, and saved', unreadable, 'withdrawn']] as const) {
    const world = await atHome(), { member, account, server } = world; await opens(world, 'private_consent'); at.openSheet(member, 'withdraw_private'); server.upset('consent/sensitive', upset); await own.pressWithdrawPrivate(member);
    assert.deepEqual([account.sensitive!.state, page(member), text(member)], [state, ...(state === 'accepted' ? ['private_consent', 'That did not save. Your consent still stands. Try again.'] : ['profile', WORDS.private_gone])], what);
  }
});

// -- The sheet of the private consent says nothing of the two answers after a press (AC2-C C5; DM-149, CK2) --

const STANDS = 'That did not save. Your consent still stands. Try again.', UNSURE = 'Glow cannot tell yet whether that was saved. Try again.';
const EIGHT = { ...REFUSALS, ...SECOND, state_conflict: 409 } as const;
const front = async ({ client: { account } }: Pick<On, 'client'>) => { account.away(); await account.front(); };
/** Another phone agrees again, or takes the consent back. The two answers do not come back with it. */
const decides = ({ account, glow }: On, state: 'accepted' | 'withdrawn') => { account.sensitive = { version: account.sensitive!.version + 1, state, policy_version: glow.catalog.consents.sensitive_profile.policy_version }; };
/** Glow refuses the press. With `deaf` nothing can be read after that. */
const refuses = ({ meddle }: On, code: keyof typeof EIGHT, deaf = false) => { let sent = false; meddle.on = method => { if (method === 'GET') return sent && deaf ? 'never' : undefined; sent = true; return ANSWERS.error(EIGHT[code], code); }; };
for (const view of ['field_orientation', 'private_consent'] as const) {
  const sheet = async () => { const world = await atHome(); await opens(world, view); at.openSheet(world.member, 'withdraw_private'); return world; };
  const says = ({ member }: On, line: string, what?: string) => assert.deepEqual([page(member), member.getSeen().way.sheet, text(member)], [view, 'withdraw_private', line], what);
  const removed = ({ account }: On) => assert.deepEqual([account.fields.orientation!.value_ids, account.fields.relationship_status!.value_ids], [['not-stated'], ['not-stated']]);
  /** The first press takes effect, and neither its answer nor a reading after it comes; then another phone agrees again to the same text. */
  const given = async () => { const world = await sheet(); world.lose('consent/sensitive'); await own.pressWithdrawPrivate(world.member); says(world, UNSURE); world.answers(); assert.equal(world.account.sensitive!.state, 'withdrawn'); removed(world); decides(world, 'accepted'); return world; };
  /** So many presses more, and the last of them takes the consent back; until then it still stands. */
  const takesBack = async (world: On, presses = 1, what?: string) => { world.answers(); for (let left = presses; left > 1; left -= 1) { await own.pressWithdrawPrivate(world.member); says(world, STANDS, what); } await own.pressWithdrawPrivate(world.member); assert.deepEqual([page(world.member), text(world.member), world.account.sensitive!.state], ['profile', WORDS.private_gone, 'withdrawn'], what); };

  test(`C5, ${view}: the first withdrawal took effect, its answer was lost, and the consent was given again: the second press is answered, and the sheet says that the consent still stands, and nothing of the two answers; the next press takes it back`, async () => {
    const world = await given(); await own.pressWithdrawPrivate(world.member); says(world, STANDS); assert.equal(world.sent().at(-1), world.sent().at(-2)); await takesBack(world);
  });
  test(`C5, ${view}: the same, and the app comes back to the front before the second press, which reads the consent`, async () => {
    const world = await given(); await front(world); assert.deepEqual([world.member.doubts('sensitive'), world.member.getSeen().held.sensitive!.state], [false, 'accepted']); await own.pressWithdrawPrivate(world.member); says(world, STANDS); await takesBack(world);
  });
  for (const code of ['policy_unresolved', 'provider_unavailable', 'stale_version', 'state_conflict'] as const) test(`C5, ${view}: the same, and Glow refuses the second press by \`${code}\`: ${code.startsWith('p') ? 'the third sends the first command once more, which Glow knows, and the consent still stands; the fourth' : 'the third'} takes it back`, async () => {
    const world = await given(); refuses(world, code); await own.pressWithdrawPrivate(world.member); says(world, STANDS); await takesBack(world, code.startsWith('p') ? 2 : 1);
  });
  test(`C5, ${view}: the same, the app comes back to the front, and Glow refuses the second press with every reading after it lost: Glow cannot tell yet, and the sheet does not say that the answers are kept`, async () => {
    for (const code of Object.keys(EIGHT) as (keyof typeof EIGHT)[]) { const world = await given(); await front(world); refuses(world, code, true); await own.pressWithdrawPrivate(world.member); says(world, UNSURE, code); }
  });
  test(`C5, ${view}: with no press before, another phone takes the consent back and gives it again as the press runs: it still stands, though the two answers are gone; the next press takes it back`, async () => {
    const world = await sheet(); let acted = false; world.meddle.on = method => { if (method === 'GET' || acted) return; acted = true; decides(world, 'withdrawn'); field(world.account, 'orientation', { value_ids: ['not-stated'] }); field(world.account, 'relationship_status', { value_ids: ['not-stated'] }); decides(world, 'accepted'); };
    await own.pressWithdrawPrivate(world.member); says(world, STANDS); removed(world); await takesBack(world);
  });
  test(`C5, ${view}: with no press before, a refusal with every reading after it lost: Glow cannot tell yet; so it says too where the next press sends nothing, since the consent cannot be read`, async () => {
    const unheld: string[] = [];
    for (const code of Object.keys(EIGHT) as (keyof typeof EIGHT)[]) {
      const world = await sheet(); refuses(world, code, true); await own.pressWithdrawPrivate(world.member); says(world, UNSURE, code); if (world.member.getSeen().held.sensitive) continue; unheld.push(code);
      const sent = world.sent().length; world.blind(); await own.pressWithdrawPrivate(world.member); says(world, UNSURE, code); assert.equal(world.sent().length, sent, code); await takesBack(world, 1, code);
    }
    assert.deepEqual(unheld.sort(), ['forbidden', 'stale_version', 'state_conflict']);
  });
  test(`C5, ${view}, as before: the consent was given again to a newer text, and the sheet names that; and taken back by then, the sheet closes`, async () => {
    const world = await sheet(); world.lose('consent/sensitive'); await own.pressWithdrawPrivate(world.member); world.answers(); newText(world, 'sensitive_profile'); decides(world, 'accepted'); await own.pressWithdrawPrivate(world.member); says(world, OWN.newer_consent);
    const other = await given(); decides(other, 'withdrawn'); await takesBack(other);
  });
}
