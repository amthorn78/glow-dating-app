import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { OwnIntent } from '../api/glow-api.ts';
import { OWN, WORDS } from './copy.ts';
import { PRIVATE_FIELDS, ROMANCE } from './held.ts';
import * as at from './press.ts';
import { backTo, button, field, holdsNow, names, newText, on, page, PRESS, text, type Member, type On } from './walking.ts';

/**
 * Who sees an answer, at the two pages of sign-up that save one and have no switch (AC2-C C3; the brief's D12; R1): step 3 and the two private questions. The
 * page says of each whether it shows, by the switch as Glow holds it, and nothing goes out that it had said otherwise of as its button was pressed.
 */
type Name = 'gender' | typeof PRIVATE_FIELDS[number];
const turns = async (n: number) => { for (let turn = 0; turn < n; turn += 1) await Promise.resolve(); };
/** How far the other phone's change, with the app's reading of it, is from the press: read before it, on its way as the button is pressed, during the press (negative), or before it with no reading beside the press's own. */
const DISTANCES: readonly (number | 'none' | 'read')[] = ['read', 0, 2, 5, 9, 14, 20, 30, 'none', -2, -5, -9, -14, -20, -28, -37, -50, -70];
async function meets(member: Member, distance: typeof DISTANCES[number], act: () => void, press: () => Promise<void>): Promise<void> {
  if (typeof distance === 'number' && distance < 0) { const pressing = press(); await turns(-distance); act(); await member.refresh(); return pressing; }
  act(); if (distance === 'none') return press(); if (distance === 'read') { await member.refresh(); return press(); }
  const reading = member.refresh(); await turns(distance); await press(); await reading;
}
const says = (name: Name, shown: boolean) => `${{ gender: 'Gender', orientation: 'Sexual orientation', relationship_status: 'Relationship status' }[name]} ${shown ? 'now shows' : 'no longer shows'} on your profile.`;
const read = async ({ member }: On, view: 'about_you' | 'private_questions') => { await member.read(...at.SHOWS[view]!); assert.equal(page(member), view); };
/** The answers that took effect, of every field but what they are looking for. */
const went = (world: On): string[] => world.account.applied.filter(name => ['gender', ...PRIVATE_FIELDS].includes(name));
const shownOut = (world: On): string[] => world.intents().filter((intent): intent is OwnIntent & { operation: 'profile_field' } => intent.operation === 'profile_field' && intent.field !== 'looking_for' && intent.shown).map(({ field: name }) => name);

/** Step 3 once more, and the two questions as somebody answers them for the first time, with the switch of `name` as another phone had left it. */
const PAGES = {
  about_you: { path: 'profile', fields: ['gender'], next: 'private_questions', begin: async (name: Name, shown: boolean) => { const world = await on('private_questions'), { member, account } = world; field(account, name, { shown }); await member.refresh(); backTo(member, 'about_you'); await read(world, 'about_you'); at.edit(member, { name: 'Renamed', gender: ['man'] }); return world; }, press: PRESS.about_you, held: ['From Before', 'Label of woman'], saved: ` ${OWN.saved_already(OWN.parts.profile)}` },
  private_questions: { path: 'consent/sensitive', fields: PRIVATE_FIELDS, next: 'whom_to_meet', begin: async (name: Name, shown: boolean) => { const world = await on('private_questions'), { member, account } = world; field(account, name, { shown }); await member.refresh(); await read(world, 'private_questions'); at.tickPrivate(member); at.edit(member, { orientation: ['queer'], relationship_status: ['single'] }); return world; }, press: PRESS.private_questions, held: ['Sexual orientation: Not answered', 'Relationship status: Not answered'], saved: ` ${OWN.saved_already(OWN.parts.sensitive_consent)}` },
} as const;
const done = (world: On, view: keyof typeof PAGES, name: Name, shown: boolean, what: string) => { const { member, account } = world, asked = { gender: ['man'], orientation: ['queer'], relationship_status: ['single'] }; assert.deepEqual([page(member), text(member), ...PAGES[view].fields.map(each => account.fields[each]!.value_ids), account.fields[name]!.shown], [PAGES[view].next, null, ...PAGES[view].fields.map(each => asked[each]), shown], what); };

for (const [view, one] of Object.entries(PAGES) as ['about_you' | 'private_questions', typeof PAGES['about_you' | 'private_questions']][]) for (const name of one.fields as readonly Name[]) for (const shown of [true, false]) {
  const turned = (world: On) => { field(world.account, name, { shown }); }, line = (held: readonly string[], saved = '') => `${OWN.changed} ${holdsNow(...held)} ${says(name, shown)}${saved}`, held = view === 'about_you' ? ['Made Up', 'Label of woman'] : one.held;
  test(`R1, ${view}, ${name}: another phone turns its switch ${shown ? 'on' : 'off'} at any moment around the press: what the page had said otherwise of as its button was pressed does not go out, the page names it, and the next press saves`, async () => {
    const met = new Set<string>();
    for (const distance of DISTANCES) {
      const world = await one.begin(name, !shown), { member, account } = world, start = account.applied.length; let stood = false, at_ = Infinity;
      await meets(member, distance, () => { turned(world); at_ = account.applied.length; }, () => { stood = member.getSeen().held.fields![name].shown === shown; return one.press(member); }); const what = `${distance}: ${text(member)}`, sent = account.applied.slice(start), gone = sent.includes(name);
      // The page had it so already, or the answer had gone before the switch was turned; else it is named.
      if (stood || (page(member) === one.next && account.applied.indexOf(name, start) < at_)) { met.add(stood ? 'stood' : 'gone before'); done(world, view, name, shown, what); continue; }
      met.add('named'); assert.deepEqual([page(member), text(member)?.startsWith(OWN.changed), text(member)?.includes(says(name, shown)), !gone || account.applied.indexOf(name, start) < at_], [view, true, true, true], what); if (distance === 'none' || Number(distance) >= 0) assert.deepEqual(sent, [], what);
      await one.press(member); done(world, view, name, shown, what);
    }
    assert.ok(met.has('named') && met.has('stood'), [...met].join());
  });
  test(`R1, ${view}, ${name}: its switch is turned ${shown ? 'on' : 'off'} between two saves of one press: what is saved already is said, nothing more goes out, and the next press saves`, async () => {
    const world = await one.begin(name, !shown), { member, account } = world, start = account.applied.length; world.between(one.path, () => turned(world)); await one.press(member); world.answers();
    assert.deepEqual([page(member), text(member), account.applied.slice(start)], [view, line(view === 'about_you' ? ['Label of woman'] : held, one.saved), [view === 'about_you' ? 'profile' : 'sensitive_consent']]); await one.press(member); done(world, view, name, shown, 'then');
  });
  test(`R1, ${view}, ${name}: the answer of an earlier save was lost, and its switch comes ${shown ? 'on' : 'off'} before the next press: that one names it, also where nothing else is another, and the one after it saves`, async () => {
    const world = await one.begin(name, !shown), { member, account } = world, start = account.applied.length; world.lose(one.path); await one.press(member); assert.equal(text(member), OWN.unknown); world.answers(); turned(world);
    await one.press(member); assert.deepEqual([page(member), text(member), account.applied.slice(start)], [view, line(view === 'about_you' ? ['Label of woman'] : held), [view === 'about_you' ? 'profile' : 'sensitive_consent']]); await one.press(member); done(world, view, name, shown, 'then');
  });
}
test('R1, CG2: the consent\'s answer is lost, the switch comes on, and the next press names it: it compares with what the page said as the button was pressed, and not with what the press finds once it has made sure of the consent', async () => {
  const world = await PAGES.private_questions.begin('orientation', false), { member, account } = world; world.lose('consent/sensitive'); await at.pressPrivate(member); world.answers(); assert.deepEqual([text(member), member.doubts('sensitive', 'fields'), at.privateText(member.getSeen().held)], [OWN.unknown, true, WORDS.private_text]);
  field(account, 'orientation', { shown: true }); await at.pressPrivate(member); assert.deepEqual([page(member), account.fields.orientation!.value_ids, text(member)?.endsWith('Sexual orientation now shows on your profile.'), shownOut(world)], ['private_questions', ['not-stated'], true, []]);
  // From here the page says that it shows, and so it goes.
  assert.equal(at.privateText(member.getSeen().held), 'Answer both, one or neither. Sexual orientation shows on your profile. Relationship status does not.'); await at.pressPrivate(member); assert.deepEqual([page(member), shownOut(world)], ['whom_to_meet', ['orientation']]);
});
test('R1: between the two answers the switch of either comes on: the second does not go out, also where the first has gone and it is that one\'s switch', async () => {
  for (const name of PRIVATE_FIELDS) {
    const world = await PAGES.private_questions.begin('orientation', false), { member, account } = world, start = went(world).length; let acted = false;
    // The first answer is Glow's by then; the reading after it brings the switch.
    world.meddle.on = method => { if (method === 'GET' && account.applied.includes('orientation') && !acted) { acted = true; field(account, name, { shown: true }); void member.read('fields'); } return undefined; }; await at.pressPrivate(member); world.answers();
    assert.deepEqual([page(member), went(world).slice(start), text(member)?.includes(says(name, true)), text(member)?.endsWith(OWN.saved_already('your consent and your sexual orientation'))], ['private_questions', ['orientation'], true, true], `${name}: ${text(member)}`); await at.pressPrivate(member); done(world, 'private_questions', name, true, name);
  }
});
test('R1: an answer that another phone has changed is named with its switch, also where the press only makes sure of a lost one', async () => {
  const world = await PAGES.private_questions.begin('orientation', false), { member, account } = world, start = went(world).length; world.lose('consent/sensitive'); await at.pressPrivate(member); world.answers(); field(account, 'orientation', { value_ids: ['bisexual'], shown: true });
  await at.pressPrivate(member); assert.deepEqual([page(member), text(member), went(world).length], ['private_questions', `${OWN.changed} ${holdsNow('Sexual orientation: Label of bisexual', 'Relationship status: Not answered')} Sexual orientation now shows on your profile.`, start]);
});
test('R1, D5: the very same answer, saved on another phone with its switch on, leads on: nothing goes out from here', async () => {
  for (const distance of DISTANCES) for (const [view, one] of Object.entries(PAGES) as ['about_you' | 'private_questions', typeof PAGES['about_you' | 'private_questions']][]) {
    const world = await one.begin('gender', false), { member, account, glow } = world; if (view === 'about_you') at.edit(member, { name: 'Made Up' }); const start = account.applied.length;
    await meets(member, distance, () => { if (view === 'about_you') field(account, 'gender', { value_ids: ['man'], shown: true }); else { account.sensitive = { version: (account.sensitive?.version ?? 0) + 1, state: 'accepted', policy_version: glow.catalog.consents.sensitive_profile.policy_version }; field(account, 'orientation', { value_ids: ['queer'], shown: true }); field(account, 'relationship_status', { value_ids: ['single'], shown: true }); } }, () => one.press(member));
    // What had gone before that phone acted, had gone with the switch off.
    assert.deepEqual([page(member), text(member), shownOut(world), Number(distance) < 0 || account.applied.length === start], [one.next, null, [], true], `${view}, ${distance}`);
  }
});
test('R1: the store takes from the page which answers it said to show; where that is left out the save counts as one whose page said that nothing shows, and nothing goes out while a switch is on (DM-147, CH5)', async () => {
  const world = await PAGES.about_you.begin('gender', true), { member, account } = world, start = account.applied.length, said = { display_name: 'Renamed', looking_for: [ROMANCE], gender: ['man'] };
  assert.deepEqual([await member.saveAboutYou(said), account.applied.length], [{ kind: 'changed', gone: [] }, start]); assert.deepEqual([await member.saveAboutYou({ ...said, shows: ['gender'] }), account.fields.gender], [{ kind: 'saved' }, { ...account.fields.gender, value_ids: ['man'], shown: true }]);
  const other = await PAGES.private_questions.begin('orientation', true), first = other.account.applied.length, answers = { policy_version: 'consent.sensitive_profile.v1', orientation: ['queer'] };
  assert.deepEqual([await other.member.savePrivateAnswers(answers), other.account.applied.length], [{ kind: 'changed', gone: [] }, first]); assert.deepEqual([await other.member.savePrivateAnswers({ ...answers, shows: ['orientation'] }), other.account.fields.orientation!.shown], [{ kind: 'saved' }, true]);
});

// -- What the page of the two questions says ----------------------------------------------------------

test('R1: the first line and the row of each answer go by the switches as Glow holds them, in each combination of the two; a question that is open, and one whose switch is off, has the row that it had; the day of the next change comes last', async () => {
  const LINES = { 'false false': 'Answer both, one or neither. Your answers do not show on your profile.', 'true false': 'Answer both, one or neither. Sexual orientation shows on your profile. Relationship status does not.', 'false true': 'Answer both, one or neither. Relationship status shows on your profile. Sexual orientation does not.', 'true true': 'Answer both, one or neither. Your answers show on your profile.' } as const;
  for (const one of [true, false]) for (const two of [true, false]) {
    const world = await PAGES.private_questions.begin('orientation', one), { member, account } = world, row = (name: Name) => at.privateRow(member.getSeen(), name as 'orientation'); field(account, 'relationship_status', { shown: two }); await member.refresh();
    assert.deepEqual([at.privateText(member.getSeen().held), row('orientation'), row('relationship_status')], [LINES[`${one} ${two}`], `Label of queer${one ? '. This shows on your profile.' : ''}`, `Label of single${two ? '. This shows on your profile.' : ''}`]);
    at.edit(member, { orientation: null, relationship_status: null }); assert.deepEqual([row('orientation'), row('relationship_status')], ['Not answered', 'Not answered']);
    // Answered, and with no change left.
    at.edit(member, { orientation: ['queer'], relationship_status: ['single'] }); await at.pressPrivate(member); assert.equal(page(member), 'whom_to_meet'); for (const name of PRIVATE_FIELDS) account.limits[name] = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }; await member.read('limits');
    assert.equal(row('orientation'), `Label of queer. ${one ? 'This shows on your profile. ' : ''}You can change this again from January 26, 2027, 10:00 AM.`);
  }
  const { member } = await PAGES.private_questions.begin('orientation', false); assert.equal(at.privateText({ ...member.getSeen().held, fields: null }), LINES['false false']);
});
test('R1: with a new text of the private consent beside held answers the page says the same, and a switch turned off elsewhere is named before that consent goes out', async () => {
  const world = await PAGES.private_questions.begin('orientation', true), { member, account } = world; await at.pressPrivate(member); newText(world, 'sensitive_profile'); await member.refresh(); backTo(member, 'private_questions'); await read(world, 'private_questions'); at.tickPrivate(member); const start = names(world).length;
  field(account, 'orientation', { shown: false }); await at.pressPrivate(member); assert.deepEqual([page(member), names(world).length, text(member)], ['private_questions', start, `${OWN.changed} Sexual orientation no longer shows on your profile.`]); await at.pressPrivate(member); assert.deepEqual([page(member), account.sensitive!.policy_version], ['whom_to_meet', 'consent.sensitive_profile.v2']);
});
test('R1: the switch counts for the page and not for the one save alone: where it has turned while only the name, or only the other answer, is left to go out, the page names it first, and the next press saves', async () => {
  const one = await PAGES.about_you.begin('gender', false); at.edit(one.member, { gender: ['woman'] }); field(one.account, 'gender', { shown: true }); await PRESS.about_you(one.member);
  assert.deepEqual([page(one.member), text(one.member), one.account.profile!.display_name], ['about_you', `${OWN.changed} ${holdsNow('Made Up')} Gender now shows on your profile.`, 'Made Up']); await PRESS.about_you(one.member); assert.deepEqual([page(one.member), one.account.profile!.display_name], ['private_questions', 'Renamed']);
  const two = await PAGES.private_questions.begin('orientation', false); at.edit(two.member, { relationship_status: null }); await PRESS.private_questions(two.member); backTo(two.member, 'private_questions'); await read(two, 'private_questions'); at.edit(two.member, { relationship_status: ['single'] }); field(two.account, 'orientation', { shown: true });
  await PRESS.private_questions(two.member); assert.deepEqual([page(two.member), text(two.member), two.account.fields.relationship_status], ['private_questions', `${OWN.changed} ${holdsNow('Relationship status: Not answered')} Sexual orientation now shows on your profile.`, undefined]); await PRESS.private_questions(two.member); assert.deepEqual([page(two.member), two.account.fields.relationship_status!.value_ids], ['whom_to_meet', ['single']]);
});

// -- While the switches are not read (AC2-C C4; the brief's D12) ----------------------------------------

/** Everything goes through until this change, the `n`th that goes out; from its answer on nothing can be read. With `code` Glow refuses that one. */
const deafAfter = ({ meddle }: On, n: number, code?: 'stale_version' | 'state_conflict') => { let sent = 0; meddle.on = method => { if (method === 'GET') return sent >= n ? 'never' : undefined; sent += 1; return sent === n && code ? ANSWERS.error(409, code) : undefined; }; };
const BY_SWITCHES = [[false, false, 'Answer both, one or neither. Your answers do not show on your profile.'], [true, false, 'Answer both, one or neither. Sexual orientation shows on your profile. Relationship status does not.'], [false, true, 'Answer both, one or neither. Relationship status shows on your profile. Sexual orientation does not.'], [true, true, 'Answer both, one or neither. Your answers show on your profile.']] as const;
for (const [what, saved, says_, n, code] of [
  ['the consent is saved', ['sensitive_consent'], 'your consent', 1, undefined],
  ['the first answer is saved, and Glow refuses the second by `stale_version`', ['sensitive_consent', 'orientation'], 'your consent and your sexual orientation', 3, 'stale_version'], ['the first answer is saved, and Glow refuses the second by `state_conflict`', ['sensitive_consent', 'orientation'], 'your consent and your sexual orientation', 3, 'state_conflict'],
] as const) test(`CJ2: ${what}, and the reading after that fails: the first line says neither that the answers show nor that they do not, until the switches are read; the next press only reads, and then it goes by them`, async () => {
  for (const shown of [true, false]) for (const [one, two, line] of BY_SWITCHES) {
    const world = await PAGES.private_questions.begin('orientation', shown), { member, account } = world, start = account.applied.length; assert.equal(at.privateText(member.getSeen().held), BY_SWITCHES[shown ? 1 : 0][2]);
    deafAfter(world, n, code); await at.pressPrivate(member); const { held } = member.getSeen(), at_ = `${shown}, ${one}, ${two}`;
    assert.deepEqual([page(member), account.applied.slice(start), text(member)?.endsWith(OWN.saved_already(says_)), held.fields, at.lacks('private_questions', held)], ['private_questions', saved, true, undefined, true], `${at_}: ${text(member)}`); assert.equal(at.privateText(held), 'Answer both, one or neither.', at_);
    // Another phone turns the switches meanwhile. A press that reads nothing leaves the line, and none sends anything.
    field(account, 'orientation', { shown: one }); field(account, 'relationship_status', { shown: two }); const sent = names(world).length; await button(member, at.pressPrivate); assert.equal(at.privateText(member.getSeen().held), 'Answer both, one or neither.', at_);
    world.answers(); await button(member, at.pressPrivate); assert.deepEqual([page(member), at.privateText(member.getSeen().held), names(world).length], ['private_questions', line, sent], at_);
  }
});
test('CJ2: at step 3 the line under the genders stands in the page, which lacks what it shows while the switches are not read', async () => {
  for (const shown of [true, false]) for (const code of ['stale_version', 'state_conflict'] as const) {
    const world = await PAGES.about_you.begin('gender', shown), { member } = world; assert.equal(at.lacks('about_you', member.getSeen().held), false); deafAfter(world, 2, code); await PRESS.about_you(member); assert.deepEqual([page(member), member.getSeen().held.fields, at.lacks('about_you', member.getSeen().held)], ['about_you', undefined, true], text(member)!);
    world.answers(); await button(member, PRESS.about_you); assert.deepEqual([page(member), at.lacks('about_you', member.getSeen().held)], ['about_you', false]);
  }
});
