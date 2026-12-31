import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import { atHome, button, field, newText, on, opens, page, text, type On } from './walking.ts';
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
