import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { OWN, WORDS } from './copy.ts';
import { NOT_STATED, ROMANCE } from './held.ts';
import { ownPage } from './missing.ts';
import * as at from './press.ts';
import { atHome, backTo, button, field, names, newText, on, opens, page, PHOTO, retire, text, type Member, type On } from './walking.ts';

/**
 * What the page says that takes the place of the two private questions, once another phone looks for something else than romance (the brief's D5 and D11; DM-150; AC2-C C6).
 * It goes by the answers that stood typed as the button was pressed, held against what Glow holds after that press's last reading, by each of the three ways into the page.
 */
const LINE = `${WORDS.last_not_saved} ${WORDS.looking_now('Label of friendship')}`, UNKNOWN = `${WORDS.last_unknown} ${WORDS.looking_now('Label of friendship')}`;
type Asked = Readonly<{ orientation?: readonly string[] | null; relationship_status?: readonly string[] | null }>;
type Way = Readonly<{ begin: () => Promise<On>; /** An answer that Glow does not hold there, and what it does hold of the two. */ asks: string; holds: readonly (string | undefined)[]; /** What stands there once the reason has gone, and after an answer that was lost: then nothing tells whether the profile shows, and the page that comes once has gone. */ next: string; lost: string }>;
const WAYS: Readonly<Record<string, Way>> = {
  'in sign-up': { begin: async () => { const world = await on('private_questions'); await world.member.read(...at.SHOWS.private_questions!); return world; }, asks: 'queer', holds: [undefined, undefined], next: 'whom_to_meet', lost: 'whom_to_meet' },
  'from the page that comes once': { begin: async () => { const world = await on('photo'), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); assert.equal(page(member), 'ready'); await opens(world, 'private_questions'); return world; }, asks: 'queer', holds: [undefined, undefined], next: 'ready', lost: 'own' },
  // Both answers have long been held, and only the text of their consent is a new one.
  'by "Read the new text" at step 4': { begin: async () => { const world = await on('photo', { skip: false }), { member, account } = world; account.sets.orientation = ['queer']; account.preferences.version += 1; newText(world, 'sensitive_profile'); backTo(member, 'whom_to_meet'); await member.read(...at.SHOWS.whom_to_meet!); at.readPrivateText(member); await member.read(...at.SHOWS.private_questions!); return world; }, asks: 'bisexual', holds: ['queer', 'single'], next: 'whom_to_meet', lost: 'whom_to_meet' },
};
const friends = ({ account }: On) => field(account, 'looking_for', { value_ids: ['friendship'] });
const holds = ({ account }: On) => [account.fields.orientation?.value_ids[0], account.fields.relationship_status?.value_ids[0]];
/** What the page shows of what was said: "That did not load.", "Opening Glow." and their own page while it could not load show nothing of it. */
const seen = (member: Member) => { const open = page(member); return ['not_read', 'opening'].includes(open) || (open === 'own' && !ownPage(member.getSeen()).loaded) ? null : text(member); };
const BUTTONS = { '"Continue"': (member: Member) => button(member, at.pressPrivate), '"Try again"': at.askAgain } as const;
/** What becomes of the last command of a press that sends `which` of them. Nothing can be read after it. */
const press = async (world: On, asked: Asked, last: 'lost' | 'never' | 'stale_version' | 'state_conflict', which = 2) => {
  const { member, meddle } = world; let sent = 0; at.tickPrivate(member); at.edit(member, asked);
  meddle.on = method => method === 'GET' ? sent >= which ? 'never' : undefined : (sent += 1) !== which ? undefined : last === 'lost' || last === 'never' ? last : ANSWERS.error(409, last);
  await BUTTONS['"Continue"'](member); assert.deepEqual([page(member), sent], ['private_questions', which]); world.answers();
};
/** The next press, with what stands there after it, and what it has sent. */
const then = async (world: On, how: keyof typeof BUTTONS = '"Continue"') => { const start = names(world).length; await BUTTONS[how](world.member); return [page(world.member), seen(world.member), names(world).slice(start)]; };

for (const [name, { begin, asks, holds: held, next, lost }] of Object.entries(WAYS)) {
  // -- What Glow does not hold -----------------------------------------------------------------------
  test(`C6, row 1, ${name}: the answer never arrived, nor any reading after it, and the reason has gone by the next press: the line`, async () => {
    const world = await begin(); await press(world, { orientation: [asks] }, 'never'); friends(world);
    assert.deepEqual([await then(world), holds(world)], [[lost, LINE, []], held]);
  });
  for (const refused of ['stale_version', 'state_conflict'] as const) for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) test(`C6, row 4, ${name}: the save was refused by \`${refused}\`, and nothing could be read after it; then ${how}, which only reads: the line, where it is seen`, async () => {
    const world = await begin(); await press(world, { orientation: [asks] }, refused); assert.equal(at.lacks('private_questions', world.member.getSeen().held), true); friends(world);
    assert.deepEqual([await then(world, how), holds(world)], [[next, LINE, []], held]);
  });
  test(`C6, row 4, ${name}: "Try again" beside "Glow could not bring this page up to date.", with an answer that no button has sent yet: the line`, async () => {
    const world = await begin(), { member, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: [asks] }); meddle.on = method => method === 'GET' ? 'never' : undefined; await member.read('limits'); assert.ok(member.getSeen().trouble); world.answers(); friends(world);
    assert.deepEqual(await then(world, '"Try again"'), [next, LINE, []]);
  });
  for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) test(`C6, two answers, ${name}, ${how}: one is held, and the other one never arrived: the line`, async () => {
    const world = await begin(), status = held[1] ? 'separated-or-divorcing' : 'single'; await press(world, { orientation: [asks], relationship_status: [status] }, 'never', 3); friends(world);
    assert.deepEqual([await then(world, how), holds(world)], [[lost, LINE, []], [asks, held[1]]]);
  });
  for (const known of [false, true]) test(`C6, ${name}: Glow stops offering the answer as the press runs, ${known ? 'and the app reads that too' : 'which the app has not read'}, and the reason goes: the line, with what was saved already`, async () => {
    const world = await begin(), { member, meddle } = world, theirs = () => { retire(world, 'orientation', asks); friends(world); }; at.tickPrivate(member); at.edit(member, { orientation: [asks] });
    if (known) meddle.on = (method, path) => { if (method !== 'GET' && path === 'profile/fields') theirs(); }; else world.between('consent/sensitive', theirs);
    assert.deepEqual([await then(world), holds(world), member.getSeen().held.catalog!.orientation.values.some(({ id }) => id === asks)], [[next, `${LINE} ${OWN.saved_already(OWN.parts.sensitive_consent)}`, known ? ['sensitive_consent', 'orientation'] : ['sensitive_consent']], held, !known]);
  });
  test(`C6, row 5, ${name}: the answer was saved and its reply was lost, and another phone has undone it since: the line stays, since Glow does not hold that answer`, async () => {
    for (const undone of ['another answer', 'the consent taken back'] as const) for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) {
      const world = await begin(), { account } = world; await press(world, { orientation: [asks] }, 'lost'); assert.equal(holds(world)[0], asks);
      if (undone === 'another answer') field(account, 'orientation', { value_ids: ['straight'] }); else { account.sensitive = { ...account.sensitive!, version: account.sensitive!.version + 1, state: 'withdrawn' }; for (const each of ['orientation', 'relationship_status'] as const) field(account, each, { value_ids: [NOT_STATED] }); }
      friends(world); assert.deepEqual(await then(world, how), [lost, LINE, []], `${undone}, ${how}`);
    }
  });
  test(`C6, ${name}: while the app cannot tell, the line says so, as before`, async () => {
    const world = await begin(), { member, meddle } = world; at.tickPrivate(member); at.edit(member, { orientation: [asks] }); meddle.on = (method, path) => { if (method === 'GET' || path !== 'profile/fields') return undefined; friends(world); return 'never'; };
    assert.deepEqual(await then(world), [lost, `${UNKNOWN} ${OWN.saved_already(OWN.parts.sensitive_consent)}`, ['sensitive_consent', 'orientation']]);
  });
  test(`C7, ${name}: the answer to the private consent was lost, and nothing could be read after it; at the next press what they are looking for is read, and that consent is not: the line says that Glow cannot tell yet`, async () => {
    const world = await begin(), { member, meddle } = world; await press(world, { orientation: [asks] }, 'lost', 1); assert.equal(member.doubts('sensitive'), true); friends(world); meddle.on = (method, path) => method === 'GET' && path === 'consent/sensitive' ? 'never' : undefined;
    assert.deepEqual([await then(world), member.doubts('fields'), member.doubts('sensitive')], [[next, UNKNOWN, []], false, true]);
  });

  // -- What is held as it was asked for, and what was not asked for ------------------------------------
  for (const [what, change] of [['the other private answer', ({ account }: On) => field(account, 'relationship_status', { value_ids: ['separated-or-divorcing'] })], ['a switch', ({ account }: On) => field(account, 'orientation', { shown: true })], ['the consent\'s text', (world: On) => newText(world, 'sensitive_profile', 3)]] as const) for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) test(`C6, row 2, ${name}, ${how}: the answer was saved, its reply and the readings after it were lost, and another phone has changed ${what} too: no line`, async () => {
    const world = await begin(); await press(world, { orientation: [asks] }, 'lost'); change(world); friends(world);
    assert.deepEqual([await then(world, how), holds(world)[0]], [[lost, null, []], asks]);
  });
  test(`C6, ${name}: with the box ticked alone, and with an answer that is left open where Glow holds none, there is nothing to say`, async () => {
    for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) for (const asked of [{}, ...(held[0] ? [{ orientation: ['queer'] }] : [{ orientation: null }, { orientation: null, relationship_status: null }])]) {
      const world = await begin(), { member } = world; at.tickPrivate(member); at.edit(member, asked); friends(world); await member.moved('limits'); assert.deepEqual(await then(world, how), [next, null, []], `${how}, ${JSON.stringify(asked)}`);
    }
  });
  test(`C6, ${name}, as before: "Skip this page" says nothing, and nor does the app back at the front, which no press asked for`, async () => {
    const skips = await begin(); at.tickPrivate(skips.member); at.edit(skips.member, { orientation: [asks] }); friends(skips); await at.skipPrivate(skips.member); assert.equal(text(skips.member), null); await skips.member.refresh(); assert.deepEqual([page(skips.member), text(skips.member), holds(skips)], [next, null, held]);
    const front = await begin(), { account } = front.client; at.tickPrivate(front.member); at.edit(front.member, { orientation: [asks] }); friends(front); account.away(); await account.front(); assert.deepEqual([page(front.member), text(front.member), holds(front)], [next, null, held]);
  });
  test(`C6, ${name}, as before: with its reason still there the page stays after a press that only reads, and says nothing`, async () => {
    for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) { const world = await begin(); await press(world, { orientation: [asks] }, 'stale_version'); assert.deepEqual([await then(world, how), at.privateAnswer(world.member.getSeen(), 'orientation')], [['private_questions', null, []], [asks]], how); }
  });
}

test('C6, row 3: at step 4 the newer consent alone is ticked, beside answers that Glow has long held, and the reason goes as that press runs: no answer stood typed, so there is no line', async () => {
  for (const when of ['before', 'during'] as const) {
    const world = await WAYS['by "Read the new text" at step 4']!.begin(), { member, meddle } = world; at.tickPrivate(member); if (when === 'before') friends(world); else { let gone = false; meddle.on = method => { if (method !== 'GET' && !gone) { gone = true; friends(world); } }; }
    const start = names(world).length; await BUTTONS['"Continue"'](member); assert.deepEqual([page(member), text(member), holds(world)], ['whom_to_meet', null, ['queer', 'single']], when); if (when === 'before') assert.equal(names(world).length, start);
  }
});
for (const [what, answer] of [['nothing goes out', undefined], ['its save is refused', 'state_conflict'], ['its reply is lost', 'lost']] as const) test(`C6: one answer is chosen once more as Glow holds it, and so is not sent; another phone changes that one, and gives the other one as it stands typed here, and ${what}: ${answer === 'lost' ? 'Glow has taken all that was sent, so there is no line, as before' : 'the line, since Glow does not hold the first one, and has taken nothing'}`, async () => {
  const world = await on('photo', { skip: false }), { member, account, meddle } = world; backTo(member, 'private_questions'); await member.read(...at.SHOWS.private_questions!); at.edit(member, { orientation: ['queer'], relationship_status: ['separated-or-divorcing'] }); let asked = 0;
  const theirs = () => { field(account, 'orientation', { value_ids: ['straight'] }); friends(world); if (answer !== 'lost') field(account, 'relationship_status', { value_ids: ['separated-or-divorcing'] }); };
  meddle.on = method => { asked += 1; if (answer ? method !== 'GET' : asked === 1) { theirs(); return answer === undefined || answer === 'lost' ? answer : ANSWERS.error(409, answer); } return undefined; };
  const [, said, sent] = await then(world); assert.deepEqual([said, sent, holds(world)], [answer === 'lost' ? null : LINE, answer ? ['relationship_status'] : [], ['straight', 'separated-or-divorcing']]);
});
test('C6, as before: with no change left Glow\'s answer stands on the page, and what was typed in its place does not count: there is no line', async () => {
  for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) {
    const world = await on('photo', { skip: false }), { member, account } = world; backTo(member, 'private_questions'); await member.read(...at.SHOWS.private_questions!); at.edit(member, { orientation: ['bisexual'] }); account.limits.orientation = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }; await member.read('limits');
    assert.deepEqual(at.privateAnswer(member.getSeen(), 'orientation'), ['queer']); friends(world); if (how === '"Try again"') { world.blind(); await member.read('limits'); world.answers(); } await BUTTONS[how](member); assert.equal(text(member), null, how);
  }
});
test('C6: the app holds the answer as it stands typed, so that nothing goes out, and does not know where the person is; what it reads to lead on shows that another phone has changed the answer since, and what they are looking for: the line', async () => {
  const world = await WAYS['in sign-up']!.begin(), { member, account, meddle } = world; account.sensitive = { version: 1, state: 'accepted', policy_version: 'consent.sensitive_profile.v1' }; await member.read('sensitive'); at.edit(member, { orientation: ['queer'] });
  meddle.on = (method, path) => method !== 'GET' ? ANSWERS.error(409, 'state_conflict') : path === 'profile/completion' ? 'never' : undefined; await BUTTONS['"Continue"'](member); assert.equal(member.getSeen().where, null);
  field(account, 'orientation', { value_ids: ['queer'] }); await member.read('fields'); world.answers(); field(account, 'orientation', { value_ids: ['straight'] }); friends(world);
  assert.deepEqual([page(member), await then(world)], ['private_questions', ['whom_to_meet', LINE, []]]); await at.pressWhomToMeet(member); assert.deepEqual([page(member), text(member)], ['birth', null]);
});
test('C6: from the page that comes once, nothing said where the person is any more: the press reads that too, once, and the line stands there until they act, and not on "That did not load."', async () => {
  const { begin } = WAYS['from the page that comes once']!;
  for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) {
    const world = await begin(), { member } = world; await press(world, { orientation: ['queer'] }, 'stale_version'); assert.equal(member.getSeen().where, null); friends(world);
    assert.deepEqual(await then(world, how), ['ready', LINE, []]); await member.refresh(); assert.deepEqual([page(member), text(member)], ['ready', LINE], how); at.leaveReady(member); assert.equal(page(member), 'own');
  }
  // With nothing to say it is that page too.
  const world = await begin(); await press(world, { orientation: null, relationship_status: ['single'] }, 'stale_version'); field(world.account, 'relationship_status', { value_ids: ['single'] }); friends(world); assert.deepEqual(await then(world), ['ready', null, []]);
});
test('C6, as before: in sign-up the page has said that all is saved, and another phone has given another answer since, and looks for something else: either button only leads on', async () => {
  for (const how of Object.keys(BUTTONS) as (keyof typeof BUTTONS)[]) {
    const world = await WAYS['in sign-up']!.begin(), { member, meddle, account } = world; at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); meddle.on = (method, path) => method === 'GET' && ['profile/completion', 'profile/starting-point'].includes(path) ? 'never' : undefined;
    await BUTTONS['"Continue"'](member); assert.deepEqual([page(member), text(member)], ['private_questions', OWN.saved_on]); world.answers(); field(account, 'orientation', { value_ids: ['straight'] }); friends(world);
    assert.deepEqual(await then(world, how), ['whom_to_meet', null, []], how);
  }
});
test('C6, as before: Glow takes all that the press sends, and another phone changes the answer and what they are looking for before the press is over: the next page opens with no line', async () => {
  for (const [name, { begin, asks, next }] of Object.entries(WAYS)) {
    const world = await begin(), { member, meddle } = world; let sent = 0; at.tickPrivate(member); at.edit(member, { orientation: [asks] });
    meddle.on = method => { if (method !== 'GET') sent += 1; else if (sent === 2) { sent += 1; field(world.account, 'orientation', { value_ids: ['straight'] }); friends(world); } }; await BUTTONS['"Continue"'](member); world.answers(); await member.refresh();
    assert.deepEqual([page(member), text(member)], [next, null], name);
  }
});
test('C6, as before: "Try again" on another page, and at their own, goes by nothing of this', async () => {
  const world = await atHome({ answer: ROMANCE }), { member } = world; at.edit(member, { orientation: ['bisexual'] }); friends(world); await at.askAgain(member); assert.deepEqual([page(member), text(member)], ['own', null]);
});
