import assert from 'node:assert/strict';
import test from 'node:test';
import type { OwnIntent } from '../api/glow-api.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, NOT_STATED, ROMANCE } from './held.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import { atHome, button, field, holdsNow, names, newText, opens, page, retire, showMe, text, type On } from './walking.ts';

/** Answers that Glow stops offering, own words alone, the number of changes, and long texts (AC2-C C1; the brief's D5 and D12; F6, F8, F11, F12 and CE8). */
const last = (world: On) => world.intents().at(-1) as OwnIntent & Record<string, unknown>;
const agreed = async () => { const world = await atHome({ answered: false }), { member, account, glow } = world; account.sensitive = { version: 1, state: 'accepted', policy_version: glow.catalog.consents.sensitive_profile.policy_version }; await member.read('sensitive'); return world; };

// -- F6 ----------------------------------------------------------------------------------------------

const VIEW = { gender: 'field_gender', orientation: 'field_orientation', relationship_status: 'field_relationship_status' } as const, CHOSEN = { gender: 'man', orientation: 'bisexual', relationship_status: 'separated-or-divorcing' } as const, OTHER = { gender: 'non-binary', orientation: 'straight', relationship_status: 'single' } as const, HELD = { gender: 'woman', orientation: 'queer', relationship_status: 'single' } as const;
for (const name of ['gender', 'orientation', 'relationship_status'] as const) {
  test(`F6, ${name}: a chosen answer has left the list, with none left: nothing goes out until the person chooses, however often they press, and "Not answered" does not stand there as chosen`, async () => {
    for (const words of [false, true]) for (const first of name === 'gender' ? [false] : [false, true]) {
      const world = first ? await agreed() : await atHome(), { member, account } = world; await opens(world, VIEW[name]); at.edit(member, { [name]: [CHOSEN[name]], ...(words && name !== 'relationship_status' && { words: 'mine' }), ...(words && { shows: true }) }); retire(world, name, CHOSEN[name]); await member.refresh(); const start = names(world).length, was = structuredClone(account.fields[name]), { changes_left } = account.limits[name];
      for (let press = 0; press < 3; press += 1) { await button(member, own.pressField); const { again, values } = own.chosenField(member.getSeen(), name); assert.deepEqual([page(member), text(member), names(world).length, again, values], [VIEW[name], OWN.gone, start, true, []], `${words}, ${first}, press ${press}`); }
      assert.deepEqual([account.fields[name], account.limits[name].changes_left], [was, changes_left]);
      at.edit(member, { [name]: [OTHER[name]] }); await button(member, own.pressField); assert.deepEqual([page(member), account.fields[name]!.value_ids], ['own', [OTHER[name]]]);
    }
  });
  test(`F6, ${name}: with others that were chosen left on the page, it is named once, and the next press saves those`, async () => {
    const world = await atHome(), { member, account, glow } = world; glow.catalog[name].pick_limit = 2; await member.read('catalog'); await opens(world, VIEW[name]); at.edit(member, { [name]: [CHOSEN[name], OTHER[name]] }); retire(world, name, CHOSEN[name]); await member.refresh(); const start = names(world).length;
    await button(member, own.pressField); assert.deepEqual([page(member), text(member), names(world).length, own.chosenField(member.getSeen(), name).values], [VIEW[name], OWN.gone, start, [OTHER[name]]]); await button(member, own.pressField); assert.deepEqual([page(member), account.fields[name]!.value_ids], ['own', [OTHER[name]]]);
  });
}
test('F6: "Not answered", chosen by the person, still takes an answer back after that', async () => {
  const world = await atHome(), { member, account } = world; await opens(world, 'field_orientation'); at.edit(member, { orientation: ['bisexual'] }); retire(world, 'orientation', 'bisexual'); await member.refresh(); await button(member, own.pressField); assert.equal(text(member), OWN.gone); at.edit(member, { orientation: null }); assert.equal(own.chosenField(member.getSeen(), 'orientation').again, false); await button(member, own.pressField); assert.deepEqual([page(member), account.fields.orientation!.value_ids], ['own', [NOT_STATED]]);
});
test('F6: what they are looking for, with nothing touched, sends nothing where an answer that is held has left the list, and asks for one anew; so it does with others left, and the next press after a choice saves', async () => {
  for (const [held, gone, rest] of [[[ROMANCE, 'casual'], 'casual', [ROMANCE]], [[ROMANCE, 'friendship'], 'friendship', [ROMANCE]]] as const) {
    const world = await atHome(), { member, account, glow } = world; field(account, 'looking_for', { value_ids: [...held] }); retire(world, 'looking_for', gone); glow.catalog.looking_for_answers = glow.catalog.looking_for_answers.filter(({ id }) => id !== gone); await member.refresh(); await opens(world, 'field_looking_for'); const start = names(world).length; assert.deepEqual(own.chosenKinds(member.getSeen()), rest);
    for (let press = 0; press < 2; press += 1) { await button(member, own.pressKinds); assert.deepEqual([page(member), text(member), names(world).length, account.fields.looking_for!.value_ids], ['field_looking_for', OWN.choose_again, start, held], gone); }
    own.chooseKind(member, 'long-term'); await button(member, own.pressKinds); assert.deepEqual([page(member), account.fields.looking_for!.value_ids], ['own', [...rest, 'long-term']], gone);
  }
});
test('F6: what they are looking for, chosen here and no longer offered: named once, and the rest is saved by the next press, a main answer without its finer ones too; with no main one left nothing goes out until the person chooses', async () => {
  const gone = (world: On, id: string) => { retire(world, 'looking_for', id); world.glow.catalog.looking_for_answers = world.glow.catalog.looking_for_answers.filter(main => main.id !== id); };
  const one = await atHome(); await opens(one, 'field_looking_for'); own.chooseKind(one.member, 'friendship'); own.chooseKind(one.member, 'casual'); gone(one, 'casual'); await one.member.refresh(); await button(one.member, own.pressKinds); assert.equal(text(one.member), OWN.gone); await button(one.member, own.pressKinds); assert.deepEqual([page(one.member), one.account.fields.looking_for!.value_ids], ['own', [ROMANCE, 'friendship']]);
  // The first main answer goes, and what stood under it with it.
  const two = await atHome(); await opens(two, 'field_looking_for'); own.chooseKind(two.member, 'friendship'); own.chooseKind(two.member, 'casual'); gone(two, ROMANCE); await two.member.refresh(); await button(two.member, own.pressKinds); assert.deepEqual([text(two.member), own.chosenKinds(two.member.getSeen())], [OWN.gone, ['friendship']]); await button(two.member, own.pressKinds); assert.deepEqual([page(two.member), two.account.fields.looking_for!.value_ids], ['own', ['friendship']]);
  const three = await atHome(); await opens(three, 'field_looking_for'); own.chooseKind(three.member, 'casual'); gone(three, ROMANCE); await three.member.refresh(); const start = names(three).length; for (let press = 0; press < 2; press += 1) { await button(three.member, own.pressKinds); assert.deepEqual([page(three.member), text(three.member), names(three).length], ['field_looking_for', OWN.gone, start]); } own.chooseKind(three.member, 'friendship'); await button(three.member, own.pressKinds); assert.deepEqual([page(three.member), three.account.fields.looking_for!.value_ids], ['own', ['friendship']]);
  const four = await atHome(); await opens(four, 'field_looking_for'); own.chooseKind(four.member, ROMANCE); await button(four.member, own.pressKinds); assert.equal(text(four.member), WORDS.keep_one, 'one that the person took off themselves is no answer that has left the list');
});

// -- F8 ----------------------------------------------------------------------------------------------

const NONE = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }, ONE = { changes_left: 1, next_change_at: null };
test('F8: where the last reading of the number of changes failed, the pages of the three fields and the sheet of the private consent say that Glow cannot tell, and not that one is the last; a line that none is left still stands', async () => {
  for (const name of ['gender', 'orientation', 'relationship_status'] as const) {
    const world = await atHome(), { member, account } = world, line = () => own.changesLine(member, name), fails = () => { world.meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined; }; await opens(world, VIEW[name]); assert.equal(line(), null);
    fails(); await member.read('limits'); assert.equal(line(), OWN.changes_unknown); world.answers(); account.limits[name] = { ...ONE }; await member.read('limits'); assert.equal(line(), WORDS.last_change);
    fails(); await member.read('limits'); assert.equal(line(), OWN.changes_unknown); world.answers(); account.limits[name] = { ...NONE }; await member.read('limits'); assert.deepEqual([line(), own.chosenField(member.getSeen(), name).until], [null, NONE.next_change_at]); fails(); await member.read('limits'); assert.deepEqual([line(), own.chosenField(member.getSeen(), name).until], [null, NONE.next_change_at]);
  }
  const world = await atHome(), { member, account } = world, limits = () => own.whatWithdrawingRemoves(member.getSeen(), member.failed('limits')).limits; await opens(world, 'private_consent'); assert.deepEqual(limits(), []); world.meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined; await member.read('limits'); assert.deepEqual(limits(), [OWN.changes_unknown]);
  world.answers(); account.limits.orientation = { ...NONE }; await member.read('limits'); assert.equal(limits().length, 1); world.meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined; await member.read('limits'); const [none, unknown, ...more] = limits(); assert.deepEqual([none?.startsWith('You have no change left for sexual orientation until'), unknown, more], [true, OWN.changes_unknown, []]);
  world.answers(); account.limits.relationship_status = { ...NONE }; await member.read('limits'); world.meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined; await member.read('limits'); assert.deepEqual([limits().length, limits().includes(OWN.changes_unknown)], [2, false]);
});

// -- M6 (CE8) ------------------------------------------------------------------------------------------

test('CE8: own words alone are saved at orientation, with the answer left out; the page says first what an answer chosen later costs, for whoever never gave one', async () => {
  for (const shows of [false, true]) {
    const world = await agreed(), { member, account } = world, line = () => own.wordsAlone(member.getSeen(), 'orientation'); await opens(world, 'field_orientation'); assert.equal(line(), false); at.edit(member, { words: '  ' }); assert.equal(line(), false); at.edit(member, { words: ' mine ', ...(shows && { shows }) }); assert.equal(line(), true); at.edit(member, { orientation: ['queer'] }); assert.equal(line(), false); at.edit(member, { orientation: null }); assert.equal(line(), true);
    await button(member, own.pressField); assert.deepEqual([page(member), text(member), last(world).value_ids, account.fields.orientation], ['own', null, [NOT_STATED], { version: 1, value_ids: [NOT_STATED], own_words: 'mine', shown: shows, choose_again: false }]);
    // By then the first choice is used, and the line has nothing to say any more.
    await opens(world, 'field_orientation'); assert.equal(line(), false); at.edit(member, { orientation: ['queer'] }); await button(member, own.pressField); assert.equal(account.limits.orientation.changes_left, 1);
  }
  assert.equal(OWN.words_alone, 'You can save your own words without an answer. If you choose one later, that counts as a change.');
});
test('CE8: an answer that another phone gives meanwhile stays: it is named, and own words go beside it', async () => {
  for (const reads of ['none', 0, 3, 8, 15] as const) { const world = await agreed(), { member, account } = world; await opens(world, 'field_orientation'); at.edit(member, { words: 'mine' }); field(account, 'orientation', { value_ids: ['bisexual'] }); const start = account.applied.length; const reading = reads === 'none' ? null : member.refresh(); for (let turn = 0; turn < Number(reads === 'none' ? 0 : reads); turn += 1) await Promise.resolve(); await button(member, own.pressField); await reading;
    assert.deepEqual([page(member), text(member), account.applied.length, account.fields.orientation!.value_ids], ['field_orientation', `${OWN.changed} ${holdsNow('Label of bisexual', OWN.holds_no_words)}`, start, ['bisexual']], `${reads}`); await button(member, own.pressField); assert.deepEqual([page(member), account.fields.orientation!.value_ids, account.fields.orientation!.own_words], ['own', ['bisexual'], 'mine'], `${reads}`); }
});
test('CE8: the switch alone, with nothing to show, saves nothing, and each page says so in its own words', async () => {
  for (const [name, words] of [['orientation', 'There is nothing to show yet. Choose an answer, or write your own words.'], ['relationship_status', 'There is nothing to show yet. Choose an answer first.']] as const) for (const taken of [false, true]) {
    const world = taken ? await atHome() : await agreed(), { member, account } = world; if (taken) { field(account, name, { value_ids: [NOT_STATED], shown: false }); await member.read('fields'); } await opens(world, VIEW[name]); at.edit(member, { shows: true }); const start = names(world).length; await button(member, own.pressField); assert.deepEqual([page(member), text(member), member.getSeen().way.said!.at, names(world).length], [VIEW[name], words, 'gender', start], `${taken}`);
    at.edit(member, { [name]: [HELD[name]] }); await button(member, own.pressField); assert.deepEqual([page(member), account.fields[name]!.value_ids, account.fields[name]!.shown], ['own', [HELD[name]], true]);
  }
  // With own words to show, or an answer, the switch is a save as ever, and so is what takes the last of them away.
  const world = await atHome(), { member, account } = world; await opens(world, 'field_orientation'); at.edit(member, { orientation: null, shows: true }); await button(member, own.pressField); assert.deepEqual([page(member), account.fields.orientation!.value_ids, account.fields.orientation!.shown], ['own', [NOT_STATED], true]);
  await opens(world, 'field_orientation'); at.edit(member, { words: 'mine' }); await button(member, own.pressField); await opens(world, 'field_orientation'); at.edit(member, { shows: false }); await button(member, own.pressField); assert.deepEqual([page(member), account.fields.orientation!.own_words, account.fields.orientation!.shown], ['own', 'mine', false]);
});
/** Somebody who showed an answer, took it back, and left the switch on, each by the page's own button; and then so many changes are left. */
const leftOn = async (name: 'orientation' | 'relationship_status', limit = ONE as { changes_left: number; next_change_at: string | null }) => {
  const world = await atHome(), { member, account } = world; await opens(world, VIEW[name]); at.edit(member, { shows: true }); await button(member, own.pressField); await opens(world, VIEW[name]); at.edit(member, { [name]: null }); await button(member, own.pressField);
  assert.deepEqual([page(member), account.fields[name]!.value_ids, account.fields[name]!.shown], ['own', [NOT_STATED], true]); account.limits[name] = { ...limit }; await member.read('limits'); return world;
};
test('the switch alone, turned off with nothing to show, is saved by the first press at both private fields, with a change left and with none: it goes out by itself, and costs no change', async () => {
  for (const name of ['orientation', 'relationship_status'] as const) for (const limit of [{ changes_left: 2, next_change_at: null }, ONE, NONE]) {
    const world = await leftOn(name, limit), { member, account } = world, how = `${name}, ${limit.changes_left}`; await opens(world, VIEW[name]); assert.equal(own.chosenField(member.getSeen(), name).shows, true, how); at.edit(member, { shows: false }); const start = names(world).length, was = structuredClone(account.fields[name]!); await button(member, own.pressField);
    assert.deepEqual([page(member), text(member), names(world).slice(start), account.fields[name], account.limits[name]], ['own', null, [name], { ...was, version: was.version + 1, shown: false }, limit], how);
    // Turned on there it stays refused, as it was.
    await opens(world, VIEW[name]); at.edit(member, { shows: true }); await button(member, own.pressField); assert.deepEqual([page(member), text(member), names(world).length], [VIEW[name], name === 'orientation' ? OWN.nothing_to_show : OWN.nothing_to_show_status, start + 1], how);
  }
});
test('the switch, turned off beside an answer that has left the list: the page asks for an answer first, and nothing goes out', async () => {
  for (const name of ['orientation', 'relationship_status'] as const) { const world = await atHome(), { member, account } = world; field(account, name, { shown: true }); retire(world, name, HELD[name]); await member.refresh(); await opens(world, VIEW[name]); at.edit(member, { shows: false }); const start = names(world).length; for (const press of [1, 2]) { await button(member, own.pressField); assert.deepEqual([page(member), text(member), names(world).length, account.fields[name]!.shown], [VIEW[name], OWN.choose_again, start, true], `${name}, press ${press}`); } }
});
test('the switch, turned off with nothing to show once the private consent has a new text: its page comes first, nothing goes out before it, and the way leads back to what stands there', async () => {
  for (const name of ['orientation', 'relationship_status'] as const) { const world = await leftOn(name), { member, account } = world; await opens(world, VIEW[name]); at.edit(member, { shows: false }); newText(world, 'sensitive_profile'); await member.refresh(); const start = names(world).length; await button(member, own.pressField); assert.deepEqual([page(member), names(world).length, account.fields[name]!.shown], ['private_consent', start, true], name);
    at.tickPrivate(member); await button(member, own.pressGivePrivate); assert.deepEqual([page(member), own.chosenField(member.getSeen(), name).shows], [VIEW[name], false], name); await button(member, own.pressField); assert.deepEqual([page(member), names(world).slice(start), account.fields[name]!.shown], ['own', ['sensitive_consent', name], false], name); }
});
test('the private consent\'s own page reads the number of changes that its sheet names: with the last one used on another phone the sheet says so; where that number cannot be read, the page opens all the same, and the sheet says that Glow cannot tell', async () => {
  const unread = (world: On) => { world.meddle.on = (method, path) => method === 'GET' && path === 'profile/change-limits' ? 'never' : undefined; };
  for (const fails of [false, true]) { const world = await atHome(), { member, account } = world; newText(world, 'sensitive_profile'); await member.refresh(); account.limits.orientation = { ...NONE }; if (fails) unread(world); await opens(world, 'field_orientation'); assert.deepEqual([page(member), at.lacks('private_consent', member.getSeen().held)], ['private_consent', false]);
    at.openSheet(member, 'withdraw_private'); const { limits } = own.whatWithdrawingRemoves(member.getSeen(), member.failed('limits')); assert.deepEqual([limits.length, fails ? limits[0] : limits[0]?.startsWith('You have no change left for sexual orientation until')], [1, fails ? OWN.changes_unknown : true], `${fails}`); }
  assert.deepEqual(at.SHOWS.private_consent!.filter(thing => thing === 'fields'), [], 'the fields would hold the page back');
});

// -- F11 and F12 ---------------------------------------------------------------------------------------

test('F11: that the two go together from then on is said only where the set held is not just the member\'s own answers already', async () => {
  const world = await atHome(), { member, account, glow } = world, line = () => own.goTogether(member.getSeen()); await opens(world, 'see_looking_for'); assert.deepEqual([account.sets.looking_for, line()], [[ROMANCE], false]);
  showMe(account, 'looking_for', ALL); await member.read('preferences'); assert.equal(line(), true); field(account, 'looking_for', { value_ids: [ROMANCE, 'friendship'] }); showMe(account, 'looking_for', 'friendship', ROMANCE); await member.read('preferences', 'fields'); assert.equal(line(), false, 'in any order'); showMe(account, 'looking_for', ROMANCE); await member.read('preferences'); assert.equal(line(), true);
  glow.catalog.looking_for.narrowable = false; glow.catalog.policy_version = 'catalog-2'; await member.read('catalog'); assert.equal(line(), false);
});
test('F11: a set that stands in the way for two reasons has one row, by its first reason, and to end it frees the save', async () => {
  const world = await atHome(), { member, account } = world; showMe(account, 'orientation', 'queer'); retire(world, 'orientation', 'queer'); newText(world, 'sensitive_profile'); await member.refresh(); await opens(world, 'see_gender'); own.chooseSet(member, 'man'); const rows = own.othersInTheWay(member.getSeen(), 'gender'); assert.deepEqual(rows.map(each => [each.field, each.why]), [['orientation', 'retired_value']]);
  await button(member, own.pressSet); assert.equal(text(member), OWN.in_the_way('orientation', 'retired_value', 'gender')); at.putBack(member, 'orientation'); assert.deepEqual(own.othersInTheWay(member.getSeen(), 'gender'), []); await button(member, own.pressSet); assert.deepEqual([page(member), account.sets.gender, account.sets.orientation], ['own', ['man'], [ALL]]);
});
test('F12: what Glow holds of the words about oneself is named with at most 80 characters, on one line', async () => {
  for (const [theirs, named] of [['Theirs.', 'Theirs'], [`${'ab '.repeat(166)}ab`, `${'ab '.repeat(26)}ab…`], ['One line.\n\nAnd  another.', 'One line. And another'], ['x'.repeat(80), 'x'.repeat(80)], ['x'.repeat(81), `${'x'.repeat(80)}…`], ['🙂'.repeat(100), `${'🙂'.repeat(80)}…`]] as const) {
    const world = await atHome(), { member, account } = world; await opens(world, 'words'); at.edit(member, { summary: 'Mine.' }); account.profile!.summary = theirs; account.profile!.version += 1; await button(member, own.pressWords); const said = `${OWN.changed} Glow holds this now: ${named}${named.endsWith('…') ? '' : '.'}`; assert.equal(text(member), said); await button(member, own.pressWords); assert.deepEqual([page(member), account.profile!.summary], ['own', 'Mine.']);
  }
});
