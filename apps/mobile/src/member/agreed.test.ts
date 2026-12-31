import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import { atHome, button, newText, on, opens, page, text, type On } from './walking.ts';
import { emptied } from './way.ts';

/** What the pages of the two consents say of a new text, and how long a tick lasts (AC2-C C7; DM-151; the brief's D12; AC2-C's check 8). */
const front = async ({ client: { account } }: Pick<On, 'client'>) => { account.away(); await account.front(); };
const decides = ({ account, glow }: On, thing: 'consent' | 'sensitive', state: 'accepted' | 'withdrawn') => { account[thing] = { version: (account[thing]?.version ?? 0) + 1, state, policy_version: glow.catalog.consents[thing === 'consent' ? 'onboarding' : 'sensitive_profile'].policy_version }; account.recompute(glow.catalog); };

// -- A new text of the private consent ------------------------------------------------------------------

const PRIVATELY = 'The consent text has changed. Read it, and tick the box if you agree.', TO_SHOW = `${PRIVATELY} Glow can only show your profile with your consent.`;
for (const [view, says] of [['private_questions', PRIVATELY], ['private_consent', PRIVATELY], ['consent', TO_SHOW], ['your_consent', TO_SHOW]] as const) test(`${view}: its text is a new one as the button is pressed: the page asks for it anew${says === PRIVATELY ? ', and does not say that the profile needs it, since this one is free' : ', and says that the profile needs it, as before'}`, async () => {
  const signUp = view === 'private_questions' || view === 'consent', privately = says === PRIVATELY, world = signUp ? await on(view) : await atHome({ answered: false }), { member, meddle } = world; if (!signUp) { if (!privately) decides(world, 'consent', 'withdrawn'); await member.refresh(); await opens(world, view); } else await member.read(...at.SHOWS[view]!);
  (privately ? at.tickPrivate : at.tick)(member); if (view === 'private_questions') at.edit(member, { orientation: ['queer'] }); let sent = false; meddle.on = method => { if (method !== 'GET' && !sent) { sent = true; newText(world, privately ? 'sensitive_profile' : 'onboarding'); } return undefined; };
  await button(member, { private_questions: at.pressPrivate, private_consent: own.pressGivePrivate, consent: at.pressConsent, your_consent: at.pressGive }[view]); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.at, world.account[privately ? 'sensitive' : 'consent']?.state === 'accepted'], [view, says, 'agree', false]);
});

// -- A tick does not outlive taking that consent back --------------------------------------------------

const BOTH = {
  'the onboarding consent': { view: 'your_consent', thing: 'consent', name: 'onboarding', path: 'consent', sheet: 'withdraw', box: 'agreed', tick: at.tick, take: at.pressWithdraw, give: at.pressGive, agreed: at.agreed, unread: OWN.unread, stands: 'own' },
  'the consent for the private fields': { view: 'private_consent', thing: 'sensitive', name: 'sensitive_profile', path: 'consent/sensitive', sheet: 'withdraw_private', box: 'agreed_private', tick: at.tickPrivate, take: own.pressWithdrawPrivate, give: own.pressGivePrivate, agreed: at.agreedPrivately, unread: WORDS.saved_unknown, stands: 'profile' },
} as const;
for (const [what, { view, thing, name, path, sheet, box, tick, take, give, agreed, unread, stands }] of Object.entries(BOTH)) {
  /** Glow has a new text; the box is ticked for it, beside "Take back consent", and then its sheet opens. */
  const begins = async (opened = true) => { const world = await atHome(), { member } = world; newText(world, name); await member.refresh(); await opens(world, view); tick(member); assert.equal(agreed(member.getSeen()), true); if (opened) at.openSheet(member, sheet); return world; };
  const open = ({ member }: On) => assert.deepEqual([member.getSeen().way.typed[box], agreed(member.getSeen()), emptied(member.getSeen(), box)], [undefined, false, false], 'the box is open, and nothing is said of an earlier tick');
  /** The consent is taken back at Glow, and the app reads that: its button gives nothing by the tick from before. */
  const gives = async (world: On) => {
    const { member, account } = world; world.answers(); assert.equal(account[thing]!.state, 'withdrawn'); await front(world); await member.read(...at.SHOWS[view]!); assert.deepEqual([page(member), member.getSeen().way.sheet ?? null], [view, null]); open(world); const { version } = account[thing]!, sent = world.sent().length;
    await button(member, give); assert.deepEqual([page(member), text(member), account[thing]!.state, account[thing]!.version, world.sent().length], [view, WORDS.consent_missing, 'withdrawn', version, sent]); tick(member); await button(member, give); assert.equal(account[thing]!.state, 'accepted');
  };
  test(`${what}: a new text is ticked, and then the consent is taken back instead, with the answer lost and nothing read after it: once the app reads that it is taken back the box is open, and "Save consent" gives nothing`, async () => {
    const world = await begins(), { member } = world; world.lose(path); await take(member);
    // The page of the onboarding consent closes then, and forgets its form (OC-6).
    if (thing === 'consent') { assert.equal(page(member), 'own'); world.answers(); await front(world); await opens(world, view); } else assert.deepEqual([page(member), member.getSeen().way.sheet, text(member)], [view, sheet, unread]);
    open(world); await gives(world);
  });
  test(`${what}: the same, and another phone takes it back at that moment, with nothing read after the refusal`, async () => {
    const world = await begins(), { member, meddle } = world; let sent = false; meddle.on = method => { if (method === 'GET') return sent ? 'never' : undefined; if (!sent) { sent = true; decides(world, thing, 'withdrawn'); } return undefined; };
    await take(member); assert.deepEqual([page(member), member.getSeen().way.sheet, text(member)], [view, sheet, unread]); open(world); await gives(world);
  });
  test(`${what}, as before: a withdrawal that is answered closes the page; one that Glow refuses leaves its sheet open, and says that the consent still stands; a box that is ticked with nothing taken back stays so, also as its sheet opens and closes`, async () => {
    const one = await begins(); await take(one.member); assert.deepEqual([page(one.member), one.account[thing]!.state], [stands, 'withdrawn']);
    const two = await begins(); two.meddle.on = method => method === 'GET' ? undefined : ANSWERS.error(409, 'policy_unresolved'); await take(two.member); assert.deepEqual([page(two.member), two.member.getSeen().way.sheet, text(two.member), two.account[thing]!.state], [view, sheet, WORDS.consent_stands, 'accepted']); at.closeSheet(two.member); open(two);
    const three = await begins(), { member } = three; at.closeSheet(member); await front(three); assert.deepEqual([page(member), agreed(member.getSeen())], [view, true]); await button(member, give); assert.deepEqual([three.account[thing]!.state, three.account[thing]!.policy_version], ['accepted', `consent.${name}.v2`]);
  });
}
test('a tick for one consent stays as the other one is taken back', async () => {
  const world = await atHome(), { member } = world; newText(world, 'onboarding'); await member.refresh(); await opens(world, 'your_consent'); at.tick(member); await opens(world, 'private_consent'); at.openSheet(member, 'withdraw_private'); world.lose('consent/sensitive'); await own.pressWithdrawPrivate(member); assert.equal(at.agreed(member.getSeen()), true);
});
