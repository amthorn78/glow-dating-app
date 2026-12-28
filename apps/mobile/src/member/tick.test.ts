import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import { names, on, page, text } from './walking.ts';

/** A tick stands for one consent: once that is held, it is spent (D12; DM-141, CB4). */
const front = async ({ member, client: { account } }: Awaited<ReturnType<typeof on>>) => { account.away(); await account.front(); await member.read(...at.SHOWS[page(member)] ?? []); };

test('the private consent is saved and the answer beside it is not, and another phone takes the consent back: the box is open again, the press says that the consent is not given yet, and only a new tick gives it', async () => {
  for (const how of ['refused', 'never sent', 'lost'] as const) {
    const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
    if (how === 'lost') world.lose('profile/fields', false); else meddle.on = (method, path) => method === 'POST' && path === 'profile/fields' ? how === 'refused' ? ANSWERS.error(409, 'policy_unresolved') : 'never' : undefined;
    await at.pressPrivate(member); world.answers();
    // Where the answer came after all by a reading, the page has led on.
    if (how === 'lost') { assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]); continue; }
    assert.deepEqual([page(member), account.sensitive!.state, at.agreedPrivately(member.getSeen()), member.getSeen().way.typed], ['private_questions', 'accepted', true, { orientation: ['queer'] }], how);
    account.sensitive = { ...account.sensitive!, version: account.sensitive!.version + 1, state: 'withdrawn' }; await front(world); const start = names(world).length;
    assert.deepEqual([page(member), at.agreedPrivately(member.getSeen())], ['private_questions', false], how);
    for (const press of ['the first', 'the second']) { await at.pressPrivate(member); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.at, names(world).length, account.sensitive.state], ['private_questions', WORDS.consent_missing, 'agree', start, 'withdrawn'], `${how}, ${press}`); }
    at.tickPrivate(member); await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.sensitive.state, account.fields.orientation!.value_ids], ['whom_to_meet', null, 'accepted', ['queer']], how);
  }
});
test('the onboarding consent is saved, what comes next could not be loaded, and another phone takes the consent back: its tick is spent, and no press gives it again without a new one', async () => {
  const world = await on('consent'), { member, account, meddle } = world; at.tick(member); meddle.on = (method, path) => method === 'GET' && ['profile/completion', 'profile/starting-point'].includes(path) ? 'never' : undefined; await at.pressConsent(member); world.answers();
  assert.deepEqual([page(member), text(member), account.consent!.state, at.consentHeld(member.getSeen().held), at.agreed(member.getSeen()), member.getSeen().way.typed], ['consent', OWN.saved_on, 'accepted', true, false, {}]);
  account.consent = { ...account.consent!, version: account.consent!.version + 1, state: 'withdrawn' }; const start = names(world).length;
  // A known limit for AC2-C: on a page that stands as saved, the first press only asks, and says nothing.
  await at.pressConsent(member); assert.deepEqual([page(member), text(member), at.agreed(member.getSeen())], ['consent', null, false]);
  await at.pressConsent(member); assert.deepEqual([page(member), text(member), names(world).length, account.consent.state], ['consent', WORDS.consent_missing, start, 'withdrawn']);
  at.tick(member); await at.pressConsent(member); assert.deepEqual([page(member), account.consent.state], ['looking_for', 'accepted']);
});
test('a tick whose consent is not held yet stays: a save that never arrived, and a text that is a new one by now', async () => {
  const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressPrivate(member); world.answers();
  await front(world); assert.deepEqual([at.agreedPrivately(member.getSeen()), account.sensitive], [true, null]); await at.pressPrivate(member); assert.deepEqual([page(member), account.fields.orientation!.value_ids], ['whom_to_meet', ['queer']]);
  const one = await on('consent'); at.tick(one.member); one.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressConsent(one.member); one.answers(); await front(one); assert.equal(at.agreed(one.member.getSeen()), true);
  one.glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v2', text: 'New.' }; await front(one); assert.deepEqual([at.agreed(one.member.getSeen()), at.newText(one.member.getSeen())], [false, true]);
});
