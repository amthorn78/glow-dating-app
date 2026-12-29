import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Upset } from '../account/testing.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { backTo, holdsNow, names, on, page, text } from './walking.ts';

/** What the app reads under an open sheet was not shown either, and a tick stands for one consent (D5, D12; the review's findings 3 and 4; DM-141, CB4). */
type On = Awaited<ReturnType<typeof on>>;
const answers = (account: Account, name: 'orientation' | 'relationship_status', id: string) => { const held = account.fields[name] as OwnFieldValue | undefined; account.fields[name] = { own_words: null, shown: false, choose_again: false, ...held, version: (held?.version ?? 0) + 1, value_ids: [id] }; };
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
const again = async () => { const world = await on('area', { skip: false }), { member } = world; backTo(member, 'private_questions'); await member.read(...at.SHOWS.private_questions!); return world; };

// -- The sheet ------------------------------------------------------------------------------------

for (const [what, answer, keeps] of [['"Keep this answer"', ['queer'], 'queer'], ['"Leave it open"', null, 'not-stated']] as const) test(`the sheet of a private question stands open, another phone chooses anew, and the app reads that: after ${what} the press names the newer answer and nothing goes over it; the next press saves`, async () => {
  const world = await again(), { member, account } = world, opened = at.openQuestion(member.getSeen(), 'orientation');
  answers(account, 'orientation', 'straight'); await front(world); assert.equal(page(member), 'private_questions'); const start = names(world).length;
  at.keepAnswer(member, 'orientation', answer, opened); await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member), names(world).length, account.fields.orientation!.value_ids], ['private_questions', `${OWN.changed} ${holdsNow(`${WORDS.orientation}: Label of straight`)}`, start, ['straight']]);
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields.orientation!.value_ids], ['whom_to_meet', null, [keeps]]);
});
test('a sheet stops nothing where nothing is news: nothing was read under it, the same was, or what was read is what is kept; and closed without an answer it leaves what Glow holds on the page', async () => {
  for (const [act, keep, holds] of [[null, 'bisexual', 'bisexual'], ['queer', 'bisexual', 'bisexual'], ['straight', 'straight', 'straight']] as const) {
    const world = await again(), { member, account } = world, opened = at.openQuestion(member.getSeen(), 'orientation'); if (act) answers(account, 'orientation', act); await front(world);
    at.keepAnswer(member, 'orientation', [keep], opened); await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields.orientation!.value_ids], ['whom_to_meet', null, [holds]], String(act));
  }
  const world = await again(), { member, account } = world; answers(account, 'orientation', 'straight'); await front(world);
  // The other question is answered after that, and this one's newer answer stood on the page by then.
  at.keepAnswer(member, 'relationship_status', ['separated-or-divorcing'], at.openQuestion(member.getSeen(), 'relationship_status')); assert.deepEqual(at.privateAnswer(member.getSeen(), 'orientation'), ['straight']);
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields.orientation!.value_ids, account.fields.relationship_status!.value_ids], ['whom_to_meet', null, ['straight'], ['separated-or-divorcing']]);
});
test('a sheet that is opened a second time hands over what stood there then, and nothing is kept while a press runs', async () => {
  const world = await again(), { member, account } = world; at.keepAnswer(member, 'orientation', ['bisexual'], at.openQuestion(member.getSeen(), 'orientation'));
  // The person's own choice stands on the page by now, so the newer one is not shown there, sheet or no sheet.
  answers(account, 'orientation', 'straight'); await front(world); at.keepAnswer(member, 'orientation', ['queer'], at.openQuestion(member.getSeen(), 'orientation'));
  const pressed = at.pressPrivate(member); at.keepAnswer(member, 'orientation', ['straight'], undefined); await pressed;
  assert.deepEqual([page(member), text(member), member.getSeen().way.typed.orientation], ['private_questions', `${OWN.changed} ${holdsNow(`${WORDS.orientation}: Label of straight`)}`, ['queer']]);
});

// -- The tick -------------------------------------------------------------------------------------

const withdrawn = (account: Account) => { account.sensitive = { ...account.sensitive!, version: account.sensitive!.version + 1, state: 'withdrawn' }; };
for (const [how, upset] of [['is refused', ANSWERS.error(409, 'policy_unresolved')], ['gets no answer', 'never']] as [string, Upset][]) test(`the private consent is saved, its answer ${how}, and another phone takes the consent back: once the app has read that the box is open, the press says that the consent is not given yet, and only a new tick gives it`, async () => {
  const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
  meddle.on = (method, path) => method === 'POST' && path === 'profile/fields' ? upset : undefined; await at.pressPrivate(member); world.answers(); assert.deepEqual([page(member), account.sensitive!.state, at.agreedPrivately(member.getSeen())], ['private_questions', 'accepted', true]);
  withdrawn(account); await front(world); assert.deepEqual([page(member), at.agreedPrivately(member.getSeen())], ['private_questions', false]); const start = names(world).length;
  for (let press = 0; press < 2; press += 1) { await at.pressPrivate(member); assert.deepEqual([page(member), text(member), member.getSeen().way.said?.at, names(world).length, account.sensitive!.state], ['private_questions', WORDS.consent_missing, 'agree', start, 'withdrawn']); }
  assert.deepEqual(member.getSeen().way.typed.orientation, ['queer'], 'the choice is kept');
  at.tickPrivate(member); await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.sensitive!.state, account.fields.orientation!.value_ids], ['whom_to_meet', null, 'accepted', ['queer']]);
});
test('a tick for a text that is not held yet stands: the consent to the older text is no consent to the new one', async () => {
  const world = await on('private_questions'), { member, account, glow } = world; account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; glow.catalog.consents.sensitive_profile = { policy_version: 'consent.sensitive_profile.v2', text: 'New.' };
  await member.read(...at.SHOWS.private_questions!); at.tickPrivate(member); await front(world); assert.equal(at.agreedPrivately(member.getSeen()), true);
  at.edit(member, { orientation: ['queer'] }); await at.pressPrivate(member); assert.deepEqual([page(member), account.sensitive!.policy_version, account.fields.orientation!.value_ids], ['whom_to_meet', 'consent.sensitive_profile.v2', ['queer']]);
});
test('step 1: the consent took effect, its answer was lost, and the app reads it on the return to the front; then another phone takes it back: the box is open, and no press gives it again by the old tick', async () => {
  const world = await on('consent'), { member, account } = world; at.tick(member); world.lose('consent'); await at.pressConsent(member); assert.deepEqual([page(member), text(member), account.consent!.state], ['consent', OWN.unknown, 'accepted']); world.answers();
  await front(world); assert.equal(member.getSeen().way.typed.agreed, undefined);
  account.consent = { ...account.consent!, version: 2, state: 'withdrawn' }; await front(world); assert.deepEqual([page(member), at.agreed(member.getSeen())], ['consent', false]); const start = names(world).length;
  for (let press = 0; press < 2; press += 1) { await at.pressConsent(member); assert.deepEqual([page(member), text(member), names(world).length, account.consent.state], ['consent', WORDS.consent_missing, start, 'withdrawn']); }
});
