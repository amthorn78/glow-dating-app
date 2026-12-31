import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { AREA, backTo, holdsNow, names, on, page, PRESS, text, type Member, type World } from './walking.ts';

/** What a press says that only asks, or that ends on another page (DM-140, CA4). */
const looksFor = (account: Account, ...value_ids: string[]) => { account.fields.looking_for = { ...account.fields.looking_for!, version: account.fields.looking_for!.version + 1, value_ids }; };
const WHERE = ['profile/completion', 'profile/starting-point'];
const lostWhere = (world: World) => { world.meddle.on = (method, path) => method === 'GET' && WHERE.includes(path) ? 'never' : undefined; };

// -- The private page's reason goes while the press reads -----------------------------------------

test('a private consent\'s answer was lost, and by the next press another phone has changed what they are looking for: the next page says that something else changed first, and then what they are looking for now', async () => {
  for (const arrived of [true, false]) {
    const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] });
    if (arrived) world.lose('consent/sensitive'); else meddle.on = method => method === 'GET' ? undefined : 'never';
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member)], ['private_questions', OWN.unknown]);
    world.answers(); looksFor(account, 'friendship'); const start = names(world).length;
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.page, names(world).length, account.fields.orientation], ['whom_to_meet', `${WORDS.last_not_saved} ${WORDS.looking_now('Label of friendship')}`, 'whom_to_meet', start, undefined], String(arrived));
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null]);
  }
});
test('with nothing chosen any more there was nothing to save, and the page that takes its place says nothing', async () => {
  const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressPrivate(member);
  world.answers(); at.tickPrivate(member); at.edit(member, { orientation: null }); looksFor(account, 'friendship'); await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]);
});
test('the box alone is nothing to save: it is ticked and no answer is chosen, the page loses its reason while the press reads, and the page that takes its place says nothing', async () => {
  for (const arrived of [true, false]) {
    // After a lost answer the press reads. The answer is then taken off again, and the box stays ticked.
    const world = await on('private_questions'), { member, account, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); if (arrived) world.lose('consent/sensitive'); else meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressPrivate(member);
    world.answers(); at.edit(member, { orientation: null }); assert.equal(at.agreedPrivately(member.getSeen()), true); looksFor(account, 'friendship'); const start = names(world).length; await at.pressPrivate(member);
    assert.deepEqual([page(member), text(member), names(world).length], ['whom_to_meet', null, start], String(arrived));
  }
});
/** Another phone changes a private answer right before its save arrives, and with `gone` what they are looking for too: the first of two answers, or the second, once the first was saved. */
const stopped = async (which: 'orientation' | 'relationship_status', gone: boolean, given: boolean) => {
  const world = await on('private_questions'), { member, account, meddle } = world, value = which === 'orientation' ? 'straight' : 'separated-or-divorcing', start = names(world).length; let fields = 0;
  if (given) { account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read('sensitive'); } else at.tickPrivate(member);
  at.edit(member, { orientation: ['queer'], relationship_status: ['single'] });
  meddle.on = (method, path) => { if (method === 'GET' || path !== 'profile/fields' || (fields += 1) !== (which === 'orientation' ? 1 : 2)) return; account.fields[which] = { version: 1, value_ids: [value], own_words: null, shown: false, choose_again: false }; if (gone) looksFor(account, 'friendship'); };
  await at.pressPrivate(member); world.answers();
  return { ...world, sent: names(world).slice(start), holds: account.fields[which]!.value_ids[0] === value, newer: `${WORDS[which]}: Label of ${value}` };
};
const SAVED = { orientation: { given: '', ticked: ` ${OWN.saved_already(OWN.parts.sensitive_consent)}` }, relationship_status: { given: ` ${OWN.saved_already(OWN.parts.orientation)}`, ticked: ` ${OWN.saved_already(`${OWN.parts.sensitive_consent} and ${OWN.parts.orientation}`)}` } } as const;
for (const which of ['orientation', 'relationship_status'] as const) test(`right before ${which === 'orientation' ? 'the save' : 'the second of two saves'} arrives another phone changes the same answer and what they are looking for: the next page says that something else changed first, then what they are looking for now, then what is saved already`, async () => {
  for (const given of [true, false]) {
    const { member, sent, holds } = await stopped(which, true, given), all = ['sensitive_consent', 'orientation', 'relationship_status'];
    assert.deepEqual([page(member), text(member), member.getSeen().way.said!.page], ['whom_to_meet', `${WORDS.last_not_saved} ${WORDS.looking_now('Label of friendship')}${SAVED[which][given ? 'given' : 'ticked']}`, 'whom_to_meet']);
    assert.deepEqual([sent, holds], [all.slice(given ? 1 : 0, all.indexOf(which) + 1), true]);
    await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null]);
  }
});
test('with the reason still there the private page stays, and names the answer that Glow holds, as before', async () => {
  for (const which of ['orientation', 'relationship_status'] as const) for (const given of [true, false]) {
    const { member, holds, newer } = await stopped(which, false, given), left = which === 'orientation' ? `, ${WORDS.relationship_status}: ${WORDS.not_answered}` : '';
    assert.deepEqual([page(member), text(member), holds], ['private_questions', `${OWN.changed} ${holdsNow(`${newer}${left}`)}${SAVED[which][given ? 'given' : 'ticked']}`, true]);
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member)], ['whom_to_meet', null]);
  }
});

// -- Nobody asks for the private answers any more (D11; the review's nit 6) ------------------------

/** Both questions are answered here, with the consent given before, or ticked for this press. */
const answered = async (given: boolean) => {
  const world = await on('private_questions'), { member, account } = world;
  if (given) { account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read('sensitive'); } else at.tickPrivate(member);
  at.edit(member, { orientation: ['queer'], relationship_status: ['single'] }); return { ...world, start: names(world).length };
};
const nobodyAsks = `${WORDS.last_not_saved} ${WORDS.looking_now('Label of friendship')}`;
for (const given of [true, false]) test(`another phone has changed what they are looking for, and the app has not read that, ${given ? 'with the consent given before' : 'with the consent in the same press'}: the press's own first reading shows it, and nothing goes out, neither an answer nor a consent; the next page says so`, async () => {
  const world = await answered(given), { member, account, start } = world; looksFor(account, 'friendship');
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), names(world).slice(start), account.sensitive?.state, account.fields.orientation], ['whom_to_meet', nobodyAsks, [], given ? 'accepted' : undefined, undefined]);
  await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null]);
});
for (const given of [true, false]) test(`the same comes with a reading between the press's look and its save, ${given ? 'with the consent given before' : 'with the consent in the same press'}: it is looked at in the save's own turn too`, async () => {
  const world = await answered(given), { member, account, meddle, start, client } = world; let reads = 0;
  // The app leaves the front and comes back while the press reads: its own reading stands in the queue before the save.
  meddle.on = (method, path) => { if (method !== 'GET' || path !== 'profile/fields') return; reads += 1; if (reads === 1) { client.account.away(); void client.account.front(); } else if (reads === 2) looksFor(account, 'friendship'); };
  await at.pressPrivate(member); assert.ok(reads >= 2); assert.deepEqual([page(member), text(member), names(world).slice(start), account.sensitive?.state, account.fields.orientation], ['whom_to_meet', nobodyAsks, [], given ? 'accepted' : undefined, undefined]);
});
test('the same reading shows that the consent was taken back too: nobody asks for the answers, so the next page does not ask for that consent', async () => {
  const world = await answered(true), { member, account, start } = world; looksFor(account, 'friendship'); account.sensitive = { ...account.sensitive!, version: 2, state: 'withdrawn' };
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), names(world).slice(start), account.sensitive.state], ['whom_to_meet', nobodyAsks, [], 'withdrawn']);
});
test('the same comes with the reading after `stale_version`, since the lists have moved too: the answer is not sent again by itself', async () => {
  for (const given of [true, false]) for (const which of ['orientation', 'relationship_status'] as const) {
    const world = await answered(given), { member, account, meddle, glow } = world; let fields = 0;
    meddle.on = (method, path) => { if (method === 'GET' || path !== 'profile/fields' || (fields += 1) !== (which === 'orientation' ? 1 : 2)) return; looksFor(account, 'friendship'); glow.catalog.policy_version = 'catalog-2'; };
    await at.pressPrivate(member); assert.deepEqual([page(member), text(member), account.fields[which], fields], ['whom_to_meet', `${nobodyAsks}${SAVED[which][given ? 'given' : 'ticked']}`, undefined, which === 'orientation' ? 1 : 2]);
  }
});

// -- The answer is held, and only its reply was lost (AC2-C C5; D5 and D11) -------------------------

/** One command of the page's press, by its number, takes effect and its answer is lost, or never arrives, and from then on nothing can be read. Then another phone changes what they are looking for, and the next press is made (AC2-C C5; D5, D11). */
const lostAt = async (chosen: Readonly<Partial<Record<'orientation' | 'relationship_status', readonly string[]>>>, which: number, upset: 'lost' | 'never', given: boolean) => {
  const world = await on('private_questions'), { member, account, meddle } = world; let sent = 0;
  if (given) { account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read('sensitive'); } else at.tickPrivate(member);
  at.edit(member, chosen); meddle.on = method => method === 'GET' ? sent >= which ? 'never' : undefined : (sent += 1) === which ? upset : undefined;
  await at.pressPrivate(member); assert.ok(text(member)!.startsWith(OWN.unknown)); assert.deepEqual([page(member), sent], ['private_questions', which]);
  world.answers(); looksFor(account, 'friendship'); const start = names(world).length; await at.pressPrivate(member);
  assert.deepEqual([page(member), names(world).length], ['whom_to_meet', start]); const said = text(member); await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null]);
  return { said, holds: [account.fields.orientation?.value_ids[0], account.fields.relationship_status?.value_ids[0]] };
};
for (const given of [true, false]) {
  const how = given ? 'with the consent given before' : 'with the consent in the same press', first = given ? 1 : 2;
  for (const [what, chosen, holds] of [['sexual orientation', { orientation: ['queer'] }, ['queer', undefined]], ['relationship status', { relationship_status: ['single'] }, [undefined, 'single']]] as const) {
    test(`C5, ${what}, ${how}: the answer is saved and its reply is lost, and another phone changes what they are looking for: the next press leads on, and says nothing of an answer that Glow holds`, async () => { assert.deepEqual(await lostAt(chosen, first, 'lost', given), { said: null, holds }); });
    test(`C5, ${what}, ${how}, as before: the answer had not arrived: the next page says that it was not saved`, async () => { assert.deepEqual(await lostAt(chosen, first, 'never', given), { said: nobodyAsks, holds: [undefined, undefined] }); });
  }
  const both = { orientation: ['queer'], relationship_status: ['single'] };
  test(`C5, two answers, ${how}: both are saved and the second one's reply is lost: the next press leads on with no line`, async () => { assert.deepEqual(await lostAt(both, first + 1, 'lost', given), { said: null, holds: ['queer', 'single'] }); });
  test(`C5, two answers, ${how}, as before: one of the two is not saved, and the next page says that the last answer was not`, async () => {
    // The second never arrived; or the first one's reply was lost, and so the second never went out.
    for (const [which, upset] of [[first + 1, 'never'], [first, 'lost']] as const) assert.deepEqual(await lostAt(both, which, upset, given), { said: nobodyAsks, holds: ['queer', undefined] }, upset);
  });
}

// -- The same once more, after "Saved." -----------------------------------------------------------

test('step 3 says that all is saved and what comes next could not be loaded; the same name is typed again: the press has sent nothing, so it asks before it says so once more, and with Glow answering it leads on', async () => {
  const world = await on('about_you'), { member, server } = world; at.edit(member, { name: 'Made Up', gender: ['woman'] }); lostWhere(world); await at.pressAboutYou(member); assert.equal(text(member), OWN.saved_on);
  const sent = names(world).length; at.edit(member, { name: 'Made Up' }); const asked = server.count('profile/completion', 'GET'); await at.pressAboutYou(member);
  assert.deepEqual([page(member), text(member), server.count('profile/completion', 'GET') > asked], ['about_you', OWN.saved_on, true]);
  world.answers(); at.edit(member, { name: 'Made Up' }); await at.pressAboutYou(member); assert.deepEqual([page(member), text(member), names(world).length], ['private_questions', null, sent]);
});
test('the private page needs the same: what was chosen here is held by now, from another phone, and the app does not know where the person is', async () => {
  const world = await on('private_questions'), { member, account, meddle } = world; account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read(...at.SHOWS.private_questions!); at.edit(member, { orientation: ['queer'] });
  meddle.on = (method, path) => method === 'GET' ? path === 'profile/completion' ? 'never' : undefined : ANSWERS.error(409, 'state_conflict'); await at.pressPrivate(member); assert.deepEqual([page(member), member.getSeen().where], ['private_questions', null]);
  account.fields.orientation = { version: 1, value_ids: ['queer'], own_words: null, shown: false, choose_again: false }; world.answers(); const sent = names(world).length;
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), names(world).length], ['whom_to_meet', null, sent]);
});

// -- "Checking.", and "Saving." -------------------------------------------------------------------

/** What the button says as each request of one press goes out, each word once in a row. */
const says = async ({ meddle, member }: World & { member: Member }, work: (member: Member) => Promise<void>): Promise<string[]> => {
  const said: string[] = [], { on: upsets } = meddle; meddle.on = (method, path) => { const seen = member.getSeen(); assert.equal(seen.way.pressing, true); if (said.at(-1) !== at.busy(seen)) said.push(at.busy(seen)); return upsets?.(method, path); };
  await work(member); meddle.on = upsets; assert.equal(member.getSeen().way.pressing, false); return said;
};
test('while a press only asks, the button says "Checking.": on a page of which all is saved, beside "Try again", at step 2, after "Skip this page", and where a page could not be read', async () => {
  const saved = await on('about_you'); at.edit(saved.member, { name: 'Made Up', gender: ['woman'] }); lostWhere(saved);
  assert.deepEqual(await says(saved, at.pressAboutYou), [WORDS.saving]); assert.equal(text(saved.member), OWN.saved_on);
  assert.deepEqual(await says(saved, at.pressAboutYou), [WORDS.checking]); assert.deepEqual(await says(saved, at.askAgain), [WORDS.checking]);
  // Step 2, whose choices could not be read, and then with an answer in doubt.
  const two = await on('area', { skip: false }); backTo(two.member, 'looking_for'); two.meddle.on = method => method === 'GET' ? 'never' : ANSWERS.error(409, 'state_conflict'); await two.member.save({ do: 'profile_field', field: 'looking_for', value_ids: ['friendship'] }); two.answers();
  assert.equal(at.lacks('looking_for', two.member.getSeen().held), true); assert.deepEqual(await says(two, member => at.pressOn(member, 'looking_for', at.pressLookingFor)), [WORDS.checking]); assert.deepEqual([page(two.member), at.lacks('looking_for', two.member.getSeen().held)], ['looking_for', false]);
  at.edit(two.member, { looking_for: 'friendship' }); await at.pressLookingFor(two.member); two.lose('profile/fields'); await at.pressAboutYou(two.member); at.back(two.member); at.edit(two.member, { looking_for: 'romantic-relationship' });
  assert.deepEqual(await says(two, at.pressLookingFor), [WORDS.checking]); assert.equal(text(two.member), OWN.unread);
  const skip = await on('private_questions'); at.tickPrivate(skip.member); at.edit(skip.member, { orientation: ['queer'] }); skip.meddle.on = (method, path) => method === 'GET' ? path === 'profile/completion' ? 'never' : undefined : ANSWERS.error(403, 'forbidden'); await at.pressPrivate(skip.member);
  assert.deepEqual(await says(skip, at.skipPrivate), [WORDS.checking]); assert.equal(text(skip.member), OWN.not_next); assert.deepEqual(await says(skip, at.askAgain), [WORDS.checking]);
});
test('a press that goes on to save then says "Saving.", and one that has saved and then asks where the person is says "Checking."', async () => {
  const one = await on('private_questions'), { member } = one; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); one.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.pressPrivate(member); assert.equal(text(member), OWN.unknown); one.answers();
  assert.deepEqual(await says(one, at.pressPrivate), [WORDS.checking, WORDS.saving]); assert.equal(page(member), 'whom_to_meet');
  const six = await on('area'); at.edit(six.member, { area: AREA }); let sent = false; six.meddle.on = (method, path) => { if (method !== 'GET' && !sent) { sent = true; return 'lost'; } return sent && method === 'GET' && path === 'profile/completion' ? 'never' : undefined; };
  assert.deepEqual(await says(six, PRESS.area), [WORDS.saving, WORDS.checking]); assert.equal(text(six.member), OWN.saved_on);
  // The next press does not begin with what the one before it ended with.
  six.answers(); backTo(six.member, 'whom_to_meet'); assert.deepEqual(await says(six, at.pressWhomToMeet), [WORDS.saving]); assert.equal(text(six.member), null);
});
