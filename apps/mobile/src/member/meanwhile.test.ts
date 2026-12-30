import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { MediaLifecycle } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, NOT_STATED, type Field } from './held.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { atHome, button, field, holdsNow, names, newText, opens, page, retire, showMe, text, type Member, type On } from './walking.ts';
import type { View } from './way.ts';

/**
 * What another phone has changed by the time that a save goes out, and the page had shown something else (AC2-C C1; the brief's D5, D8, D12 and D17; F1 to F4, CE4 and M8).
 * Each case is tried with the app's reading at several distances: it has ended before the button is pressed, it is on its way then, it begins during the press, or there is none, so that the server's refusal brings the news.
 */
const turns = async (n: number) => { for (let turn = 0; turn < n; turn += 1) await Promise.resolve(); };
const DISTANCES: readonly (number | 'none' | 'read')[] = ['read', 0, 2, 5, 9, 14, 20, 30, 'none', -2, -5];
/** The save goes out before the app has read it: the server refuses it, and a reading tells why. */
const unread = (distance: typeof DISTANCES[number]): boolean => distance === 'none' || (typeof distance === 'number' && distance < 0);
/** The other phone acts, the app reads that by its distance from the press, and the page's own button is pressed. A negative one: the reading begins so long after the press. */
async function meets(world: On, distance: typeof DISTANCES[number], act: () => void, press: (member: Member) => Promise<unknown>): Promise<void> {
  const { member } = world; act(); if (distance === 'none') { await press(member); return; } if (distance === 'read') { await member.refresh(); await press(member); return; }
  if (distance >= 0) { const reading = member.refresh(); await turns(distance); await press(member); await reading; return; }
  const pressing = press(member); await turns(-distance); await member.refresh(); await pressing;
}
const own_ = (press: Parameters<typeof button>[1]) => (member: Member) => button(member, press);
const setsOf = ({ sets }: Account) => structuredClone(sets);

// -- F1 ----------------------------------------------------------------------------------------------

for (const distance of DISTANCES) {
  test(`F1, 1: on the page of another set somebody ends a choice of genders that is no longer offered; a valid one that was chosen elsewhere meanwhile is named, and nothing goes out; the next press ends it (${distance})`, async () => {
    const world = await atHome(), { member, account } = world; showMe(account, 'gender', 'man'); retire(world, 'gender', 'man'); await member.refresh(); await opens(world, 'see_relationship_status'); own.chooseSet(member, 'single'); at.putBack(member, 'gender'); const start = account.applied.length;
    await meets(world, distance, () => showMe(account, 'gender', 'non-binary'), own_(own.pressSet)); assert.deepEqual([page(member), text(member), account.sets.gender, account.sets.relationship_status, account.applied.length], ['see_relationship_status', `${OWN.changed} ${holdsNow(WORDS.everyone, OWN.held_set('gender', 'Label of non-binary'))}`, ['non-binary'], [ALL], start]);
    await button(member, own.pressSet); assert.deepEqual([page(member), text(member), account.sets.gender, account.sets.relationship_status], ['own', null, [ALL], ['single']]);
  });
  test(`F1, 2: on the page of the genders somebody ends another set and leaves the genders alone: they stay as another phone has them (${distance})`, async () => {
    const world = await atHome(), { member, account } = world; showMe(account, 'looking_for', 'casual'); retire(world, 'looking_for', 'casual'); await member.refresh(); await opens(world, 'see_gender'); at.putBack(member, 'looking_for');
    await meets(world, distance, () => showMe(account, 'gender', 'woman'), own_(own.pressSet)); assert.deepEqual([page(member), text(member), setsOf(account)], ['own', null, { gender: ['woman'], orientation: [ALL], looking_for: [ALL], relationship_status: [ALL] }]);
  });
  test(`F1, 3: one of the two ages is changed, and another phone gives the very same and a newer other one: that one stays (${distance})`, async () => {
    for (const [typed, theirs] of [[{ from: '33' }, { minimum_age: 33, maximum_age: 77 }], [{ to: '55' }, { minimum_age: 25, maximum_age: 55 }]] as const) {
      const world = await atHome(), { member, account } = world; await opens(world, 'see_ages'); at.edit(member, typed); await meets(world, distance, () => { Object.assign(account.preferences, theirs); account.preferences.version += 1; }, own_(own.pressAges));
      assert.deepEqual([page(member), text(member), account.preferences.minimum_age, account.preferences.maximum_age], ['own', null, theirs.minimum_age, theirs.maximum_age]);
    }
  });
  test(`F1, 3: the other age alone is a newer one: it goes as it is held when the command is made (${distance})`, async () => {
    const world = await atHome(), { member, account } = world; await opens(world, 'see_ages'); at.edit(member, { from: '33' }); await meets(world, distance, () => { account.preferences.maximum_age = 77; account.preferences.version += 1; }, own_(own.pressAges));
    assert.deepEqual([page(member), text(member), account.preferences.minimum_age, account.preferences.maximum_age], ['own', null, 33, 77]);
  });
  test(`F1, 4: the newer age does not fit the one that is asked for any more: nothing goes out, and the page names what Glow holds (${distance})`, async () => {
    for (const [typed, theirs, held] of [[{ from: '33' }, { minimum_age: 18, maximum_age: 30 }, [18, 30]], [{ to: '40' }, { minimum_age: 45, maximum_age: null }, [45, null]]] as const) {
      const world = await atHome(), { member, account } = world; await opens(world, 'see_ages'); at.edit(member, typed); const start = account.applied.length, sent = names(world).length;
      await meets(world, distance, () => { Object.assign(account.preferences, theirs); account.preferences.version += 1; }, own_(own.pressAges)); assert.deepEqual([page(member), account.applied.length, names(world).length - sent, text(member)?.endsWith(holdsNow(OWN.held_ages(held[0], held[1])))], ['see_ages', start, unread(distance) ? 1 : 0, true], `${text(member)}`);
      // It does not fit at the next press either, and once it does it is saved.
      await button(member, own.pressAges); assert.deepEqual([page(member), account.applied.length], ['see_ages', start]); at.edit(member, { from: '20', to: '60' }); await button(member, own.pressAges); assert.deepEqual([page(member), account.preferences.minimum_age, account.preferences.maximum_age], ['own', 20, 60]);
    }
  });
}
test('F1: only what the person touched is in the command: a set that is left alone, one of the two ages, a page with nothing touched', async () => {
  const world = await atHome(), { member, account } = world; await opens(world, 'see_gender'); await button(member, own.pressSet); await opens(world, 'see_ages'); await button(member, own.pressAges); assert.deepEqual([page(member), account.applied.includes('preferences'), names(world).filter(name => name === 'filters').length], ['own', true, 1]);
  await opens(world, 'see_ages'); at.edit(member, { from: 'x' }); await button(member, own.pressAges); assert.deepEqual([text(member), member.getSeen().way.said!.at], [OWN.ages_wrong, 'ages']);
});

// -- CE4 ---------------------------------------------------------------------------------------------

const THREE: readonly (readonly [view: View, name: Field, typed: Parameters<typeof at.edit>[1], theirs: Parameters<typeof field>[2], held: readonly string[], then: { value_ids: string[]; own_words: string | null }])[] = [
  ['field_gender', 'gender', { gender: ['man'] }, { shown: true }, ['Label of woman', OWN.holds_shown], { value_ids: ['man'], own_words: null }], ['field_gender', 'gender', { words: 'mine' }, { shown: true }, ['Label of woman', OWN.holds_no_words, OWN.holds_shown], { value_ids: ['woman'], own_words: 'mine' }],
  ['field_orientation', 'orientation', { orientation: ['bisexual'] }, { shown: true }, ['Label of queer', OWN.holds_shown], { value_ids: ['bisexual'], own_words: null }], ['field_orientation', 'orientation', { words: 'mine' }, { shown: true }, ['Label of queer', OWN.holds_no_words, OWN.holds_shown], { value_ids: ['queer'], own_words: 'mine' }],
  ['field_orientation', 'orientation', { orientation: null }, { shown: true }, ['Label of queer', OWN.holds_shown], { value_ids: [NOT_STATED], own_words: null }], ['field_orientation', 'orientation', { orientation: null }, { own_words: 'theirs' }, ['Label of queer', OWN.holds_words('theirs')], { value_ids: [NOT_STATED], own_words: 'theirs' }],
  ['field_relationship_status', 'relationship_status', { relationship_status: ['separated-or-divorcing'] }, { shown: true }, ['Label of single', OWN.holds_shown], { value_ids: ['separated-or-divorcing'], own_words: null }], ['field_relationship_status', 'relationship_status', { relationship_status: null }, { shown: true }, ['Label of single', OWN.holds_shown], { value_ids: [NOT_STATED], own_words: null }],
  // The very same as is asked for, and one of the other two beside it.
  ['field_gender', 'gender', { gender: ['man'] }, { value_ids: ['man'], own_words: 'theirs', shown: true }, ['Label of man', OWN.holds_words('theirs'), OWN.holds_shown], { value_ids: ['man'], own_words: 'theirs' }], ['field_orientation', 'orientation', { words: 'mine' }, { own_words: 'mine', shown: true }, ['Label of queer', OWN.holds_words('mine'), OWN.holds_shown], { value_ids: ['queer'], own_words: 'mine' }],
  // And a newer answer beside own words or the switch.
  ['field_gender', 'gender', { words: 'mine' }, { value_ids: ['non-binary'] }, ['Label of non-binary', OWN.holds_no_words], { value_ids: ['non-binary'], own_words: 'mine' }],
];
for (const [view, name, typed, theirs, held, then] of THREE) test(`CE4, ${name}, ${JSON.stringify(typed)}, and ${JSON.stringify(theirs)} on another phone: what is another by the time that the save goes out is named, and nothing goes out; the next press saves`, async () => {
  for (const distance of DISTANCES) {
    const world = await atHome(), { member, account } = world; await opens(world, view); assert.equal(own.chosenField(member.getSeen(), name as 'gender').shows, false); at.edit(member, typed); const start = account.applied.length;
    // What the button's own page shows by then: one that has been read before it is pressed stands there, and is no news.
    let stood = false; await meets(world, distance, () => field(account, name, theirs), one => { const now = member.getSeen().held.fields![name]; stood = now.version === account.fields[name]!.version; return button(one, own.pressField); });
    if (!stood) { assert.deepEqual([page(member), text(member), account.applied.length], [view, `${OWN.changed} ${holdsNow(...held)}`, start], `${distance}`); await button(member, own.pressField); }
    const { value_ids, own_words, shown } = account.fields[name]!; assert.deepEqual([page(member), text(member), value_ids, own_words, shown], ['own', null, then.value_ids, then.own_words, theirs.shown ?? false], `${distance}`);
  }
});
test('CE4: an answer that is lost, and the switch turned on elsewhere before the app can read: the page names it, and closes over nothing that it did not show', async () => {
  const world = await atHome(), { member, account } = world; await opens(world, 'field_orientation'); at.edit(member, { orientation: ['bisexual'] }); let sent = false; world.meddle.on = method => { if (method === 'GET') { if (sent && !account.fields.orientation!.shown) field(account, 'orientation', { shown: true }); return undefined; } sent = true; return 'lost'; };
  await button(member, own.pressField); world.answers(); assert.deepEqual([page(member), text(member)], ['field_orientation', `${OWN.changed} ${holdsNow('Label of bisexual', OWN.holds_shown)}`]);
});

// -- F2 ----------------------------------------------------------------------------------------------

const photos = async (...states: MediaLifecycle['state'][]) => { const world = await atHome(), { member, account, glow } = world; account.photos = states.map((state, n) => ({ kind: 'media', asset_id: `00000000-0000-4000-8000-0000000001${10 + n}`, version: 2, state, approved_delivery_ref: state === 'approved' ? `delivery-${n}` : null })); account.moves = 20; account.recompute(glow.catalog); await member.refresh(); await opens(world, 'photos'); return { ...world, ids: account.photos.map(({ asset_id }) => asset_id) }; };
for (const distance of DISTANCES) test(`F2: the only photo that shows goes only by its sheet, also where it has come to show, or the other one has gone, since the button was pressed (${distance})`, async () => {
  const CASES: Record<string, [states: MediaLifecycle['state'][], theirs: (world: On) => void]> = { 'one that was still being checked': [['quarantined', 'rejected'], ({ glow }) => glow.work()], 'one of two': [['approved', 'approved'], ({ account }) => { account.photos[1]!.state = 'removed'; account.photos[1]!.version += 1; account.moves += 1; }] };
  for (const [what, [states, theirs]] of Object.entries(CASES)) {
    const world = await photos(...states), { member, account, ids } = world; await meets(world, distance, () => theirs(world), () => at.askToRemove(member, ids[0]!)); assert.deepEqual([member.getSeen().way.sheet, text(member), account.applied.includes('remove'), account.photos[0]!.state], [{ remove: ids[0] }, null, false, 'approved'], what);
    await at.removeOnly(member, ids[0]!); assert.deepEqual([account.photos[0]!.state, text(member), page(member)], ['removal_pending', null, 'photos'], what);
  }
});
test('F2: one that shows beside another goes without a sheet, and one whose photo is still here for another reason says so', async () => {
  const world = await photos('approved', 'approved'), { member, ids, meddle } = world; meddle.on = method => method === 'GET' ? undefined : ANSWERS.error(409, 'state_conflict'); await at.askToRemove(member, ids[0]!); assert.deepEqual([member.getSeen().way.sheet ?? null, text(member)], [null, WORDS.photo_still]); world.answers(); await at.askToRemove(member, ids[0]!); assert.deepEqual([member.getSeen().way.sheet ?? null, text(member), at.livePhotos(member.getSeen().held).length], [null, null, 1]);
});

// -- F3 and M8 ---------------------------------------------------------------------------------------

const given = (world: On, thing: 'consent' | 'sensitive', state: 'accepted' | 'withdrawn' = 'accepted') => { const { account, glow } = world, name = thing === 'consent' ? 'onboarding' : 'sensitive_profile'; account[thing] = { version: account[thing]!.version + 1, state, policy_version: glow.catalog.consents[name].policy_version }; account.recompute(glow.catalog); };
const SHEETS = { 'the onboarding consent': { thing: 'consent', text: 'onboarding', view: 'your_consent', sheet: 'withdraw', press: at.pressWithdraw, ends: 'own' }, 'the private consent, from its page': { thing: 'sensitive', text: 'sensitive_profile', view: 'private_consent', sheet: 'withdraw_private', press: own.pressWithdrawPrivate, ends: 'profile' }, 'the private consent, over what is typed at a field': { thing: 'sensitive', text: 'sensitive_profile', view: 'field_orientation', sheet: 'withdraw_private', press: own.pressWithdrawPrivate, ends: 'profile' } } as const;
for (const [what, { thing, text: name, view, sheet, press, ends }] of Object.entries(SHEETS)) {
  const begins = async () => { const world = await atHome(), { member } = world; await opens(world, view); if (view === 'field_orientation') at.edit(member, { orientation: ['bisexual'], words: 'mine' }); at.openSheet(member, sheet); return world; };
  test(`F3, ${what}: one that was agreed to under a newer text is named under the open sheet, and the next press takes that one back`, async () => {
    for (const distance of DISTANCES) {
      const world = await begins(), { member, account } = world, start = account.applied.length; await meets(world, distance, () => { newText(world, name); given(world, thing); }, press);
      assert.deepEqual([page(member), member.getSeen().way.sheet, text(member), account.applied.length, account[thing]!.state], [view, sheet, 'You agreed to a newer text after this opened. To take that back, press Take back consent again.', start, 'accepted'], `${distance}`);
      await press(member); assert.deepEqual([page(member), account[thing]!.state, account[thing]!.policy_version], [ends, 'withdrawn', `consent.${name}.v2`], `${distance}`);
    }
  });
  test(`F3, ${what}: one that was given again to the same text is no newer choice, and what else was changed on the page under it is no reason to stop`, async () => {
    for (const distance of DISTANCES.filter(each => !unread(each))) {
      const world = await begins(), { member, account } = world; await meets(world, distance, () => { given(world, thing); field(account, 'orientation', { value_ids: ['straight'], own_words: 'theirs' }); }, press); if (page(member) === view) assert.fail(`${distance}: ${text(member)}`); assert.deepEqual([page(member), account[thing]!.state], [ends, 'withdrawn'], `${distance}`);
    }
  });
  test(`M8, ${what}: another phone has taken it back meanwhile, and this press is refused: the page says that it is taken back, and no error`, async () => {
    for (const code of ['policy_unresolved', 'state_conflict', 'stale_version'] as const) {
      const world = await begins(), { member, meddle } = world; let acted = false; meddle.on = method => { if (method === 'GET') return undefined; if (!acted) { acted = true; given(world, thing, 'withdrawn'); } return ANSWERS.error(409, code); };
      await press(member); assert.deepEqual([page(member), text(member), member.getSeen().way.sheet ?? null], [ends, ends === 'profile' ? WORDS.private_gone : null, null], code);
    }
  });
}

// -- F4 ----------------------------------------------------------------------------------------------

test('F4: "You have agreed to this." stands on a reading that worked, and after which nothing is in doubt; else the page cannot tell, and taking it back stays there and works', async () => {
  for (const [thing, view, sheet, press, path] of [['consent', 'your_consent', 'withdraw', at.pressWithdraw, 'consent'], ['sensitive', 'private_consent', 'withdraw_private', own.pressWithdrawPrivate, 'consent/sensitive']] as const) {
    const world = await atHome(), { member, account } = world, unsure = () => at.cannotTell(member, thing); await opens(world, view); assert.equal(unsure(), false);
    // It could not be read, and then it was.
    world.meddle.on = (method, to) => method === 'GET' && to === path ? 'never' : undefined; await member.read(thing); assert.equal(unsure(), true); world.answers(); await at.askAgain(member); assert.equal(unsure(), false);
    // Its text could not be read again: whether it is still the one that was agreed to is not known.
    world.meddle.on = (method, to) => method === 'GET' && to === 'profile/catalog' ? 'never' : undefined; await member.read('catalog'); assert.equal(unsure(), true); world.answers(); await member.read('catalog'); assert.equal(unsure(), false);
    // It was taken back, and neither the answer nor a reading of it came. The page, opened again, still holds the older one.
    for (const upset of ['lost', 'never'] as const) {
      if (account[thing]!.state === 'withdrawn') { given(world, thing); await member.refresh(); await member.read(thing); await opens(world, view); }
      at.openSheet(member, sheet); let sent = false; world.meddle.on = method => { if (method === 'GET') return sent ? 'never' : undefined; if (sent) return undefined; sent = true; return upset; }; await press(member); at.closeSheet(member); while (page(member) !== 'own') at.back(member);
      await opens(world, view); assert.deepEqual([page(member), member.getSeen().held[thing]!.state, unsure()], [view, 'accepted', true], upset);
      at.openSheet(member, sheet); world.answers(); await press(member); if (page(member) === view) await press(member); assert.deepEqual([account[thing]!.state, unsure(), member.getSeen().way.sheet ?? null], ['withdrawn', false, null], upset);
      while (page(member) !== 'own') at.back(member);
    }
  }
});
test('F4, by doubt alone: the answer that takes the private consent back did not say what came of it, and every reading works: its page cannot tell until it was asked, and then says what is so', async () => {
  for (const upset of ['lost', 'never'] as const) {
    const world = await atHome(), { member } = world; await opens(world, 'private_consent'); at.openSheet(member, 'withdraw_private'); let sent = false; world.meddle.on = method => { if (method === 'GET' || sent) return undefined; sent = true; return upset; };
    await own.pressWithdrawPrivate(member); assert.equal(text(member), WORDS.saved_unknown); at.closeSheet(member); assert.deepEqual([page(member), member.failed('sensitive', 'catalog'), at.cannotTell(member, 'sensitive')], ['private_consent', false, true], upset);
    await at.askAgain(member); assert.deepEqual([at.cannotTell(member, 'sensitive'), member.getSeen().held.sensitive!.state], [false, upset === 'lost' ? 'withdrawn' : 'accepted'], upset);
  }
});

// -- A set that may no longer be narrowed --------------------------------------------------------------

// Here the server's refusal brings the newer choice. N1, below it, holds the same by the app's own look, at each moment of its reading.
test('on the page of a set that may no longer be narrowed, nothing is touched and the save still puts it at everyone; it counts as touched, so a newer choice is named first, and the next press puts that one at everyone', async () => {
  for (const newer of [null, 'non-binary']) {
    const world = await atHome(), { member, account, glow } = world; showMe(account, 'gender', 'man'); glow.catalog.gender.narrowable = false; glow.catalog.policy_version = 'catalog-2'; await member.read('catalog', 'preferences'); await opens(world, 'see_gender'); assert.deepEqual([member.getSeen().way.typed, own.onlyEveryone(member.getSeen(), 'gender')], [{}, true]);
    if (newer) { showMe(account, 'gender', newer); const start = names(world).length; await button(member, own.pressSet); assert.deepEqual([page(member), text(member), account.sets.gender, names(world).slice(start)], ['see_gender', `${OWN.changed} ${holdsNow(`Label of ${newer}`)}`, [newer], ['preferences']]); }
    const start = names(world).length; await button(member, own.pressSet); assert.deepEqual([page(member), text(member), account.sets.gender, names(world).slice(start)], ['own', null, [ALL], ['preferences']], `${newer}`);
  }
});
test('N1: "Everyone" stood there because the field may not be narrowed, and by the time that the save goes out it may be again: a choice that Glow holds is named first, by the app\'s own look too, and it stays', async () => {
  const LOOKED = new Set<boolean>();
  for (const distance of DISTANCES) for (const view of ['see_gender', 'see_relationship_status'] as const) for (const typed of [false, true]) {
    const name = view === 'see_gender' ? 'gender' : 'relationship_status', [first, newer] = name === 'gender' ? ['man', 'non-binary'] : ['single', 'separated-or-divorcing'], world = await atHome(), { member, account, glow } = world, may = (narrowable: boolean) => { glow.catalog[name].narrowable = narrowable; glow.catalog.policy_version += '1'; };
    showMe(account, name, first!); await member.refresh(); await opens(world, view); if (typed) at.edit(member, { accepts: [newer!] }); may(false); await member.read('catalog', 'preferences'); assert.deepEqual([own.onlyEveryone(member.getSeen(), name), own.chosenSet(member.getSeen(), name)], [true, [ALL]]); const start = names(world).length, applied = account.applied.length; let stood = false;
    await meets(world, distance, () => { may(true); showMe(account, name, newer!); }, one => { stood = member.getSeen().held.catalog![name].narrowable; return button(one, own.pressSet); });
    // Read before the button was pressed, it stands on the page as it is held: nothing is asked for, or just that.
    if (stood) { assert.deepEqual([page(member), text(member), account.sets[name]], ['own', null, [newer]], `${distance}, ${view}, ${typed}`); continue; }
    assert.deepEqual([page(member), text(member), account.sets[name], account.applied.length], [view, `${OWN.changed} ${holdsNow(`Label of ${newer}`)}`, [newer], applied], `${distance}, ${view}, ${typed}`); LOOKED.add(names(world).length === start);
    // From here the page stands on that choice.
    assert.deepEqual(own.chosenSet(member.getSeen(), name), [newer]); await button(member, own.pressSet); assert.deepEqual([page(member), text(member), account.sets[name]], ['own', null, [newer]], `${distance}, ${view}, ${typed}`);
  }
  assert.deepEqual([...LOOKED].sort(), [false, true], 'by the server\'s refusal, and by the app\'s own look');
});
