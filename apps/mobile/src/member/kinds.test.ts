import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Reply } from '../account/testing.ts';
import type { OwnIntent } from '../api/glow-api.ts';
import type { Change } from './change.ts';
import { ALL, ROMANCE } from './held.ts';
import { kindsPlan, kindsRow, kindsSheet, kindsShown, ticksOf, type KindsShown } from './show-me.ts';
import { memberWorld, quiet, type Account, type PlayGlow } from './testing.ts';
import { meddledWorld } from './walking.ts';

/**
 * Another kind of connection, added where people are shown (AC3's brief, D8; AC3-B's check 4): the sheet's boxes, each case by a value, and its save, which goes by
 * how each box stands against how it stood when the sheet opened. Where the set is the member's own, two commands go out: the set first and the answer last.
 */
const FRIENDS = 'friendship', WORK = 'professional-connection', ART = 'creative-collaboration', LONG = 'long-term', CASUAL = 'casual';
const KINDS = [{ id: ROMANCE, finer: [LONG, CASUAL] }, { id: FRIENDS, finer: [] }, { id: WORK, finer: [] }, { id: ART, finer: [] }];
const SAVED = { kind: 'saved' }, CHANGED = { kind: 'changed', gone: [] }, BOTH = { set: true, answers: true }, NEITHER = { set: false, answers: false }, SET_ONLY = { set: true, answers: false };
/** What a sheet goes by, made here: the set, the answers, whose the set is, and whether anybody may narrow. */
const shows = (set: string[], answers: string[], { follows = false, narrowable = true } = {}): KindsShown => ({ set, answers, follows, narrowable, kinds: KINDS });
/** Each box as the page needs it: its name, whether it is ticked, where it stands, and what a save would do with it. */
const boxes = (shown: KindsShown, ticks?: readonly string[]) => kindsSheet(shown, ticks).boxes.map(({ id, ticked, stands, does }) => [id, ticked, stands, does]);
const plan = (shown: KindsShown, ticks: readonly string[]) => { const { set, answers, sends } = kindsPlan(shown, ticks); return { set, answers, sends }; };

// -- The boxes, each case by a value ------------------------------------------------------------------------

test('the boxes are the set: a kind in it is ticked, one that stands only in whom they see is marked, and one that is only an answer of theirs is not ticked', () => {
  const shown = shows([ROMANCE, WORK], [ROMANCE, FRIENDS]);
  assert.deepEqual(ticksOf(shown), [ROMANCE, WORK]);
  assert.deepEqual(boxes(shown), [[ROMANCE, true, 'both', 'nothing'], [FRIENDS, false, 'answer', 'nothing'], [WORK, true, 'seen', 'nothing'], [ART, false, 'neither', 'nothing']]);
  const sheet = kindsSheet(shown);
  assert.deepEqual([sheet.everyone, sheet.answersOnly, sheet.plan.sends, sheet.plan.none, sheet.boxes.map(({ of, was, last }) => [of, was, last])], [false, false, [], false, [[null, true, false], [null, false, false], [null, true, false], [null, false, false]]]);
});

test('what is ticked joins the set and their answers, after those they have; one that is an answer already joins the set alone; what nobody touched stays in each of the two', () => {
  const shown = shows([ROMANCE, WORK], [ROMANCE, FRIENDS]);
  assert.deepEqual([boxes(shown, [ROMANCE, WORK, ART])[3], plan(shown, [ROMANCE, WORK, ART])], [[ART, true, 'neither', 'joins_both'], { set: [ROMANCE, WORK, ART], answers: [ROMANCE, FRIENDS, ART], sends: ['set', 'answers'] }]);
  assert.deepEqual([boxes(shown, [ROMANCE, WORK, FRIENDS])[1], plan(shown, [ROMANCE, WORK, FRIENDS])], [[FRIENDS, true, 'answer', 'joins_set'], { set: [ROMANCE, WORK, FRIENDS], answers: [ROMANCE, FRIENDS], sends: ['set'] }]);
  // Two at once, in the boxes' order, whatever the order of the ticks.
  assert.deepEqual(plan(shows([WORK], [WORK]), [ART, WORK, ROMANCE]), { set: [WORK, ROMANCE, ART], answers: [WORK, ROMANCE, ART], sends: ['set', 'answers'] });
});

test('what is unticked leaves both, or the set alone where it is no answer of theirs; a box that is emptied and ticked again changes nothing', () => {
  const shown = shows([ROMANCE, WORK, FRIENDS], [ROMANCE, FRIENDS]);
  assert.deepEqual([boxes(shown, [ROMANCE, WORK])[1], plan(shown, [ROMANCE, WORK])], [[FRIENDS, false, 'both', 'leaves_both'], { set: [ROMANCE, WORK], answers: [ROMANCE], sends: ['set', 'answers'] }]);
  assert.deepEqual([boxes(shown, [ROMANCE, FRIENDS])[2], plan(shown, [ROMANCE, FRIENDS])], [[WORK, false, 'seen', 'leaves_set'], { set: [ROMANCE, FRIENDS], answers: [ROMANCE, FRIENDS], sends: ['set'] }]);
  // Emptied and ticked again, and in another order: it is as it stood, and nothing is asked for.
  for (const ticks of [[ROMANCE, WORK, FRIENDS], [FRIENDS, WORK, ROMANCE]]) assert.deepEqual([boxes(shown, ticks).map(([, , , does]) => does), plan(shown, ticks)], [Array(4).fill('nothing'), { set: [ROMANCE, WORK, FRIENDS], answers: [ROMANCE, FRIENDS], sends: [] }]);
});

test('where the set is everyone, all four are ticked; a kind that is taken away leaves the set, which then holds the other three, and leaves their answers if it stands there', () => {
  const shown = shows([ALL], [ROMANCE, LONG, FRIENDS]), sheet = kindsSheet(shown);
  assert.deepEqual([sheet.everyone, ticksOf(shown), sheet.boxes.map(({ stands }) => stands), sheet.plan.sends], [true, [ROMANCE, FRIENDS, WORK, ART], ['both', 'both', 'seen', 'seen'], []]);
  assert.deepEqual([boxes(shown, [ROMANCE, FRIENDS, ART])[2], plan(shown, [ROMANCE, FRIENDS, ART])], [[WORK, false, 'seen', 'leaves_set'], { set: [ROMANCE, FRIENDS, ART], answers: [ROMANCE, LONG, FRIENDS], sends: ['set'] }]);
  // One of their answers goes out of both, and no finer answer comes into the set by it.
  assert.deepEqual([boxes(shown, [ROMANCE, WORK, ART])[1], plan(shown, [ROMANCE, WORK, ART])], [[FRIENDS, false, 'both', 'leaves_both'], { set: [ROMANCE, WORK, ART], answers: [ROMANCE, LONG], sends: ['set', 'answers'] }]);
  assert.deepEqual(plan(shown, [FRIENDS, WORK, ART]), { set: [FRIENDS, WORK, ART], answers: [FRIENDS], sends: ['set', 'answers'] });
});

test('a finer answer with its kind has no box: the kind\'s box names it, and the kind takes it out of both; one that stands in the set without its kind has a box of its own', () => {
  const withKind = shows([ROMANCE, CASUAL, FRIENDS], [ROMANCE, LONG, FRIENDS]), its = kindsSheet(withKind).boxes[0]!;
  assert.deepEqual([kindsSheet(withKind).boxes.map(({ id }) => id), its.finer], [[ROMANCE, FRIENDS, WORK, ART], [LONG, CASUAL]]);
  assert.deepEqual(plan(withKind, [FRIENDS]), { set: [FRIENDS], answers: [FRIENDS], sends: ['set', 'answers'] });
  // Without its kind: a box of its own, ticked, beside its kind's, which is not.
  const alone = shows([LONG, FRIENDS], [ROMANCE, LONG, FRIENDS]), sheet = kindsSheet(alone);
  assert.deepEqual(sheet.boxes.map(({ id, of, ticked, stands }) => [id, of, ticked, stands]), [[ROMANCE, null, false, 'answer'], [FRIENDS, null, true, 'both'], [WORK, null, false, 'neither'], [ART, null, false, 'neither'], [LONG, ROMANCE, true, 'both']]);
  assert.deepEqual([boxes(alone, [FRIENDS])[4], plan(alone, [FRIENDS])], [[LONG, false, 'both', 'leaves_both'], { set: [FRIENDS], answers: [ROMANCE, FRIENDS], sends: ['set', 'answers'] }]);
  // Its kind is ticked beside it: the kind joins the set, and the finer answer stays, since nobody touched it.
  assert.deepEqual(plan(alone, [LONG, FRIENDS, ROMANCE]), { set: [LONG, FRIENDS, ROMANCE], answers: [ROMANCE, LONG, FRIENDS], sends: ['set'] });
  // One that is no answer of theirs leaves the set alone.
  assert.deepEqual([boxes(shows([CASUAL, FRIENDS], [FRIENDS]), [FRIENDS])[4], plan(shows([CASUAL, FRIENDS], [FRIENDS]), [FRIENDS])], [[CASUAL, false, 'seen', 'leaves_set'], { set: [FRIENDS], answers: [FRIENDS], sends: ['set'] }]);
});

test('at least one stays chosen, a finer answer without its kind among them: the only one that is ticked is marked, and with none nothing can be saved', () => {
  const shown = shows([LONG], [ROMANCE, LONG]);
  assert.deepEqual([kindsSheet(shown).boxes.map(({ id, last }) => [id, last]), kindsPlan(shown, ticksOf(shown)).none], [[[ROMANCE, false], [FRIENDS, false], [WORK, false], [ART, false], [LONG, true]], false]);
  assert.deepEqual([kindsPlan(shown, []).none, kindsPlan(shows([ALL], [ROMANCE]), []).none, kindsPlan(shown, [FRIENDS]).none], [true, true, false]);
  assert.deepEqual(kindsSheet(shows([ROMANCE, WORK], [ROMANCE]), [WORK]).boxes.map(({ last }) => last), [false, false, true, false]);
});

test('the last answer: the server needs one, so it stays on the profile, and no longer decides whom they see; with another kind added it can go', () => {
  const shown = shows([ROMANCE, WORK], [ROMANCE, LONG]);
  assert.deepEqual([boxes(shown, [WORK])[0], plan(shown, [WORK])], [[ROMANCE, false, 'both', 'stays_on_profile'], { set: [WORK], answers: [ROMANCE, LONG], sends: ['set'] }]);
  assert.deepEqual([boxes(shown, [WORK, ART])[0], plan(shown, [WORK, ART])], [[ROMANCE, false, 'both', 'leaves_both'], { set: [WORK, ART], answers: [ART], sends: ['set', 'answers'] }]);
  // With two answers that both go, the first one stays, with its own finer answers: it is the one that leads.
  const two = shows([ROMANCE, FRIENDS, WORK], [FRIENDS, ROMANCE, CASUAL]);
  assert.deepEqual([boxes(two, [WORK]).slice(0, 2), plan(two, [WORK])], [[[ROMANCE, false, 'both', 'leaves_both'], [FRIENDS, false, 'both', 'stays_on_profile']], { set: [WORK], answers: [FRIENDS], sends: ['set', 'answers'] }]);
});

test('where the set goes with the answers, one save does both; where nobody may narrow, the boxes are the answers, and the sheet changes the answer alone', () => {
  const follows = shows([ROMANCE], [ROMANCE], { follows: true });
  assert.deepEqual([boxes(follows, [ROMANCE, FRIENDS])[1], plan(follows, [ROMANCE, FRIENDS])], [[FRIENDS, true, 'neither', 'joins_both'], { set: [ROMANCE, FRIENDS], answers: [ROMANCE, FRIENDS], sends: ['answers'] }]);
  assert.deepEqual(plan(shows([FRIENDS, ROMANCE], [ROMANCE, FRIENDS], { follows: true }), [ROMANCE]), { set: [ROMANCE], answers: [ROMANCE], sends: ['answers'] });
  const off = shows([WORK], [ROMANCE, LONG], { narrowable: false }), sheet = kindsSheet(off);
  assert.deepEqual([sheet.answersOnly, sheet.everyone, ticksOf(off), sheet.boxes.map(({ stands }) => stands)], [true, false, [ROMANCE], ['answer', 'neither', 'neither', 'neither']]);
  assert.deepEqual([boxes(off, [ROMANCE, WORK])[2], plan(off, [ROMANCE, WORK])], [[WORK, true, 'neither', 'joins_answers'], { set: [WORK], answers: [ROMANCE, LONG, WORK], sends: ['answers'] }]);
  assert.deepEqual([boxes(off, [WORK])[0], plan(off, [WORK]), kindsPlan(off, []).none], [[ROMANCE, false, 'answer', 'leaves_answers'], { set: [WORK], answers: [WORK], sends: ['answers'] }, true]);
  // The same where the set is everyone: it is passed over, so the sheet is not one of everyone.
  assert.deepEqual([kindsSheet(shows([ALL], [ROMANCE], { narrowable: false })).everyone, ticksOf(shows([ALL], [ROMANCE], { narrowable: false }))], [false, [ROMANCE]]);
});

// -- On the stand-in: the row, and the save ---------------------------------------------------------------

const four = ({ catalog }: PlayGlow) => { const start = catalog.looking_for_answers[0]!; for (const id of [WORK, ART]) { catalog.looking_for.values.push({ id, label: `Label of ${id}` }); catalog.looking_for_answers.push({ ...start, id, finer_ids: [] }); } };
/** What another phone saved: the set, the answers, and whose the set is. */
const theirs = (account: Account, set: string[] | null, answers: string[] | null, follows = false) => {
  if (set) { account.sets.looking_for = [...set]; Object.assign(account.preferences, { follows, saved: true, version: account.preferences.version + 1 }); }
  if (answers) account.fields.looking_for = { ...account.fields.looking_for!, value_ids: [...answers], version: account.fields.looking_for!.version + 1 };
};
/** A member whose profile shows, with four kinds on Glow's list, and the sheet as it opens on what Glow holds by then. */
async function open(arrange: (account: Account, glow: PlayGlow) => void = () => undefined) {
  const world = meddledWorld(), { glow } = world; four(glow);
  const { member } = await world.visible(), account = glow.of();
  arrange(account, glow); await member.read('catalog', 'fields', 'preferences', 'start'); await quiet();
  const from = world.sent().length, commands = () => world.sent().slice(from), told: Change[] = [];
  /** The commands since the sheet opened, each by its kind. */
  const names = () => commands().map(text => { const intent = JSON.parse(text) as OwnIntent; return intent.operation === 'profile_field' ? intent.field : intent.operation; });
  const shown = () => kindsShown(member.getSnapshot().held)!, first = shown();
  const press = (ticks: readonly string[], by = first) => member.saveKinds({ shown: by, ticks }, change => told.push(change));
  const holds = () => [account.sets.looking_for, account.fields.looking_for!.value_ids, account.preferences.follows];
  return { ...world, member, account, shown, first, commands, names, press, holds, told };
}
const own = (account: Account) => theirs(account, [ROMANCE], null);
const once = (method: string, path: string, upset: 'never' | 'lost' | Reply | (() => void)) => { let done = false; return (asked: string, to: string) => { if (done || asked !== method || to !== path) return undefined; done = true; if (typeof upset === 'function') { upset(); return undefined; } return upset; }; };

test('the row on each list says what the server goes by: everybody, or the kinds of the set with each finer answer that stands there without its kind; and everybody where nobody may narrow', async () => {
  const { member, account, glow } = await open(), row = async () => { await member.read('catalog', 'preferences'); return kindsRow(member.getSnapshot().held); };
  assert.deepEqual(await row(), { everyone: false, kinds: [ROMANCE], finer: [] });
  theirs(account, [ALL], null); assert.deepEqual(await row(), { everyone: true });
  theirs(account, [WORK, CASUAL, FRIENDS, 'new-friends'], null); assert.deepEqual(await row(), { everyone: false, kinds: [FRIENDS, WORK], finer: [CASUAL] });
  theirs(account, [ROMANCE, CASUAL], null); assert.deepEqual(await row(), { everyone: false, kinds: [ROMANCE], finer: [] });
  glow.catalog.looking_for.narrowable = false; assert.deepEqual(await row(), { everyone: true });
  // Until all of it is read, there is no row, and no sheet.
  const { member: unread } = await memberWorld().signedIn(); assert.deepEqual([kindsRow(unread.getSnapshot().held), kindsShown(unread.getSnapshot().held)], [null, null]);
});

test('where the set goes with the answers, one command does both: the answer alone goes out, after those they have, and Glow moves the set with it', async () => {
  const { first, press, names, commands, holds, told } = await open();
  assert.deepEqual([first.set, first.answers, first.follows, first.narrowable, first.kinds], [[ROMANCE], [ROMANCE], true, true, KINDS]);
  assert.deepEqual([await press([ROMANCE, FRIENDS]), names(), holds()], [{ outcome: SAVED, holds: BOTH }, ['looking_for'], [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], true]]);
  assert.deepEqual([(JSON.parse(commands()[0]!) as { value_ids: string[] }).value_ids, told], [[ROMANCE, FRIENDS], [{ do: 'profile_field', field: 'looking_for', value_ids: [ROMANCE, FRIENDS] }]]);
});

test('where the set is their own, two go out: the set first and the answer last; afterwards the set stays their own, also where the two then hold the same', async () => {
  const { press, names, commands, holds, told, member } = await open(own);
  assert.deepEqual([await press([ROMANCE, FRIENDS]), names(), holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for'], [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], false]]);
  const [set, answer] = commands().map(text => JSON.parse(text) as OwnIntent);
  // The command carries all four sets: the other three go as Glow holds them.
  assert.deepEqual(set!.operation === 'preferences' && set.selections, [{ dimension: 'gender', accepted_option_ids: ['man'] }, { dimension: 'orientation', accepted_option_ids: [ALL] }, { dimension: 'looking_for', accepted_option_ids: [ROMANCE, FRIENDS] }, { dimension: 'relationship_status', accepted_option_ids: [ALL] }]);
  assert.deepEqual([answer!.operation === 'profile_field' && answer.value_ids, told.map(change => change.do), member.getSnapshot().held.start!.looking_for_follows], [[ROMANCE, FRIENDS], ['preferences', 'profile_field'], false]);
});

test('only the one of the two that changes something goes out: the set alone for a kind that stands only in whom they see, or that is an answer already; and with nothing changed, nothing', async () => {
  const seen = await open(account => theirs(account, [ROMANCE, WORK], null));
  assert.deepEqual([await seen.press([ROMANCE]), seen.names(), seen.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences'], [[ROMANCE], [ROMANCE], true]]);
  const answer = await open(account => theirs(account, [ROMANCE], [ROMANCE, FRIENDS]));
  assert.deepEqual([await answer.press([ROMANCE, FRIENDS]), answer.names(), answer.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences'], [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], true]]);
  const last = await open(account => theirs(account, [ROMANCE, WORK], null));
  assert.deepEqual([await last.press([WORK]), last.names(), last.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences'], [[WORK], [ROMANCE], false]]);
  // Emptied and ticked again: the press makes sure of what Glow holds, and sends nothing.
  for (const arrange of [own, () => undefined]) { const same = await open(arrange), read = same.server.asked.length; assert.deepEqual([await same.press([ROMANCE]), same.names(), same.told, same.server.asked.length > read], [{ outcome: SAVED, holds: BOTH }, [], [], true]); }
});

test('everyone, with one kind taken away: the set then holds the other three, and the kind leaves their answers if it stands there', async () => {
  const { press, names, holds } = await open(account => theirs(account, [ALL], [ROMANCE, FRIENDS]));
  assert.deepEqual([await press([ROMANCE, WORK, ART]), names(), holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for'], [[ROMANCE, WORK, ART], [ROMANCE], false]]);
});

test('a finer answer: with its kind it goes with it out of both; without its kind it has a box of its own, and leaves by that', async () => {
  const withKind = await open(account => theirs(account, [ROMANCE, LONG, FRIENDS], [ROMANCE, LONG, CASUAL, FRIENDS]));
  assert.deepEqual([await withKind.press([FRIENDS]), withKind.names(), withKind.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for'], [[FRIENDS], [FRIENDS], false]]);
  const alone = await open(account => theirs(account, [LONG, FRIENDS], [ROMANCE, LONG, FRIENDS]));
  assert.deepEqual(ticksOf(alone.first), [FRIENDS, LONG]);
  assert.deepEqual([await alone.press([FRIENDS]), alone.names(), alone.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for'], [[FRIENDS], [ROMANCE, FRIENDS], false]]);
});

test('nothing would stay chosen: nothing is read, and nothing goes out', async () => {
  for (const arrange of [own, () => undefined]) { const { press, names, server } = await open(arrange), asked = server.asked.length; assert.deepEqual([await press([]), names(), server.asked.length - asked], [{ outcome: { kind: 'invalid', why: 'none_chosen' }, holds: NEITHER }, [], 0]); }
});

test('where nobody may narrow, the sheet changes the answer alone, whose ever the set is', async () => {
  for (const follows of [true, false]) {
    const { press, names, holds, first } = await open((account, glow) => { theirs(account, [ROMANCE], null, follows); glow.catalog.looking_for.narrowable = false; });
    assert.deepEqual([first.narrowable, await press([ROMANCE, ART]), names(), holds()], [false, { outcome: SAVED, holds: BOTH }, ['looking_for'], [follows ? [ROMANCE, ART] : [ROMANCE], [ROMANCE, ART], follows]]);
  }
});

// -- Lost after each, and the next press ------------------------------------------------------------------

test('the set\'s answer is lost: nothing is called saved, and the next press sends the same command, with its key and its bytes, and then the answer; where it had arrived, the answer alone', async () => {
  const never = await open(own); never.meddle.on = once('POST', 'profile/preferences', 'never');
  assert.deepEqual([await never.press([ROMANCE, FRIENDS]), never.names(), never.holds()], [{ outcome: { kind: 'unknown' }, holds: NEITHER }, ['preferences'], [[ROMANCE], [ROMANCE], false]]);
  assert.deepEqual([await never.press([ROMANCE, FRIENDS]), never.names(), never.commands()[0] === never.commands()[1], never.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'preferences', 'looking_for'], true, [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], false]]);
  const lost = await open(own); lost.lose('profile/preferences', false);
  assert.deepEqual([await lost.press([ROMANCE, FRIENDS]), lost.names(), lost.holds()], [{ outcome: { kind: 'unknown' }, holds: NEITHER }, ['preferences'], [[ROMANCE, FRIENDS], [ROMANCE], false]]);
  lost.answers();
  assert.deepEqual([await lost.press([ROMANCE, FRIENDS]), lost.names(), lost.account.applied.filter(name => name === 'preferences').length, lost.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for'], 2, [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], false]]);
});

test('the answer is lost after the set arrived: their profile does not show it yet, and the next press sends the answer and that alone, the same command; where it had arrived, nothing', async () => {
  const never = await open(own); never.meddle.on = once('POST', 'profile/fields', 'never');
  assert.deepEqual([await never.press([ROMANCE, FRIENDS]), never.names(), never.holds(), never.told.map(change => change.do)], [{ outcome: { kind: 'unknown' }, holds: SET_ONLY }, ['preferences', 'looking_for'], [[ROMANCE, FRIENDS], [ROMANCE], false], ['preferences']]);
  assert.deepEqual([await never.press([ROMANCE, FRIENDS]), never.names(), never.commands()[1] === never.commands()[2], never.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for', 'looking_for'], true, [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], false]]);
  // It had arrived, and nothing could be read after it: the press says that it cannot tell, and the next one finds it held, and sends nothing.
  const lost = await open(own); lost.lose('profile/fields');
  assert.deepEqual([await lost.press([ROMANCE, FRIENDS]), lost.names(), lost.holds()], [{ outcome: { kind: 'unknown' }, holds: SET_ONLY }, ['preferences', 'looking_for'], [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], false]]);
  lost.answers();
  assert.deepEqual([await lost.press([ROMANCE, FRIENDS]), lost.names(), lost.told.map(change => change.do)], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for'], ['preferences']]);
});

test('where the set goes with the answers, a lost answer is the same command again; and after it arrived nothing goes out twice', async () => {
  const never = await open(); never.meddle.on = once('POST', 'profile/fields', 'never');
  assert.deepEqual([await never.press([ROMANCE, WORK]), await never.press([ROMANCE, WORK]), never.names(), never.commands()[0] === never.commands()[1], never.holds()], [{ outcome: { kind: 'unknown' }, holds: NEITHER }, { outcome: SAVED, holds: BOTH }, ['looking_for', 'looking_for'], true, [[ROMANCE, WORK], [ROMANCE, WORK], true]]);
  const lost = await open(); lost.lose('profile/fields'); await lost.press([ROMANCE, WORK]); lost.answers();
  assert.deepEqual([await lost.press([ROMANCE, WORK]), lost.names()], [{ outcome: SAVED, holds: BOTH }, ['looking_for']]);
});

// -- A second phone ------------------------------------------------------------------------------------------

test('either was changed on another phone since the sheet showed it: nothing goes out, and the outcome names it; the sheet then tells what stands by then, the ticks stay, and the save goes by that', async () => {
  for (const [name, elsewhere, then] of [
    ['the set', (account: Account) => theirs(account, [ROMANCE, ART], null), { names: ['preferences', 'looking_for'], holds: [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], false] }],
    ['the answers', (account: Account) => theirs(account, null, [ROMANCE, LONG]), { names: ['preferences', 'looking_for'], holds: [[ROMANCE, FRIENDS], [ROMANCE, LONG, FRIENDS], false] }],
    ['both, to what was ticked here', (account: Account) => theirs(account, [FRIENDS, ROMANCE], [ROMANCE, FRIENDS]), { names: [], holds: [[FRIENDS, ROMANCE], [ROMANCE, FRIENDS], false] }],
  ] as const) {
    const { press, names, account, shown, holds, first } = await open(own); elsewhere(account);
    const outcome = await press([ROMANCE, FRIENDS]);
    if (name.startsWith('both')) { assert.deepEqual([outcome, names()], [{ outcome: SAVED, holds: BOTH }, []], name); continue; }
    assert.deepEqual([outcome.outcome, names()], [CHANGED, []], name);
    // What stands on the server by then is another sheet's base: the ticks are the same ones, and the save goes by how they stand against that.
    const now = shown(); assert.notDeepEqual(now, first, name);
    assert.deepEqual([await press([ROMANCE, FRIENDS], now), names(), holds()], [{ outcome: SAVED, holds: BOTH }, then.names, then.holds], name);
  }
});

test('the answers are changed elsewhere between the two commands: the set is saved, and the answer does not go out over it; its own first save is no such change', async () => {
  const { press, names, holds, account, between } = await open(own);
  between('profile/preferences', () => theirs(account, null, [ROMANCE, CASUAL]));
  assert.deepEqual([await press([ROMANCE, FRIENDS]), names(), holds()], [{ outcome: CHANGED, holds: SET_ONLY }, ['preferences'], [[ROMANCE, FRIENDS], [ROMANCE, CASUAL], false]]);
  // The set alone was changed elsewhere after this sheet saved it: the answer does not go out either.
  const other = await open(own); other.between('profile/preferences', () => theirs(other.account, [ROMANCE, ART], null));
  assert.deepEqual([await other.press([ROMANCE, FRIENDS]), other.names(), other.holds()], [{ outcome: CHANGED, holds: NEITHER }, ['preferences'], [[ROMANCE, ART], [ROMANCE], false]]);
});

test('Glow stops offering a kind, or lets nobody narrow any more, while the sheet is open: nothing goes out, and a kind that was ticked here and is gone is named', async () => {
  const gone = await open(own); gone.glow.catalog.looking_for_answers.pop(); gone.glow.catalog.looking_for.values.pop(); await gone.member.read('catalog');
  assert.deepEqual([await gone.press([ROMANCE, ART]), gone.names()], [{ outcome: { kind: 'changed', gone: [ART] }, holds: NEITHER }, []]);
  const off = await open(own); off.glow.catalog.looking_for.narrowable = false; await off.member.read('catalog');
  assert.deepEqual([(await off.press([ROMANCE, FRIENDS])).outcome, off.names()], [CHANGED, []]);
  // An answer of theirs that Glow no longer offers has every save of the answers refused: it is named before the set goes out.
  const held = await open(account => theirs(account, [ROMANCE], [ROMANCE, CASUAL]));
  const { catalog } = held.glow, list = catalog.looking_for; list.retired_values.push(...list.values.splice(list.values.findIndex(({ id }) => id === CASUAL), 1)); await held.member.read('catalog');
  assert.deepEqual([(await held.press([ROMANCE, FRIENDS], { ...held.first, kinds: kindsShown(held.member.getSnapshot().held)!.kinds })).outcome, held.names()], [{ kind: 'changed', gone: [CASUAL] }, []]);
});

test('another of the four sets stands in the way: it is named, and nothing goes out; where the set goes with the answers no set is sent, so none can', async () => {
  const blocked = (account: Account, glow: PlayGlow) => { account.sets.gender = ['woman']; account.preferences.version += 1; glow.catalog.gender.narrowable = false; };
  const { press, names, holds } = await open((account, glow) => { own(account); blocked(account, glow); });
  assert.deepEqual([await press([ROMANCE, FRIENDS]), names(), holds()], [{ outcome: { kind: 'in_the_way', sets: [{ field: 'gender', why: 'not_narrowable', values: ['woman'] }] }, holds: NEITHER }, [], [[ROMANCE], [ROMANCE], false]]);
  const follows = await open((account, glow) => blocked(account, glow));
  assert.deepEqual([await follows.press([ROMANCE, FRIENDS]), follows.names()], [{ outcome: SAVED, holds: BOTH }, ['looking_for']]);
  // The "looking for" set itself, with a choice that Glow has withdrawn, is in the way of its own save.
  const retired = await open(account => theirs(account, [ROMANCE, 'new-friends'], null));
  assert.deepEqual([(await retired.press([ROMANCE, 'new-friends', FRIENDS])).outcome, retired.names()], [{ kind: 'in_the_way', sets: [{ field: 'looking_for', why: 'retired_value', values: ['new-friends'] }] }, []]);
});

// -- Each command: refused, stale, and lost and then changed by somebody else ---------------------------------

test('the set is refused: nothing of the sheet is saved, and the answer does not go out; what Glow cannot do now is the same command when it is asked for again', async () => {
  for (const [reply, outcome] of [[ANSWERS.error(400, 'invalid_request'), { kind: 'invalid', why: null }], [ANSWERS.error(403, 'forbidden'), { kind: 'not_allowed', why: 'no_private_consent' }], [ANSWERS.error(409, 'idempotency_conflict'), { kind: 'fault' }]] as const) {
    const { press, names, meddle, holds } = await open(own); meddle.on = once('POST', 'profile/preferences', reply);
    assert.deepEqual([await press([ROMANCE, FRIENDS]), names(), holds()], [{ outcome, holds: NEITHER }, ['preferences'], [[ROMANCE], [ROMANCE], false]], reply.status.toString());
  }
  const { press, names, meddle, commands } = await open(own); meddle.on = once('POST', 'profile/preferences', ANSWERS.error(409, 'policy_unresolved'));
  assert.deepEqual([await press([ROMANCE, FRIENDS]), await press([ROMANCE, FRIENDS]), names(), commands()[0] === commands()[1]], [{ outcome: { kind: 'unavailable' }, holds: NEITHER }, { outcome: SAVED, holds: BOTH }, ['preferences', 'preferences', 'looking_for'], true]);
});

test('the answer is refused after the set arrived: the outcome says which of the two Glow holds, and the next press sends the answer alone', async () => {
  const { press, names, meddle, holds } = await open(own); meddle.on = once('POST', 'profile/fields', ANSWERS.error(503, 'provider_unavailable', true));
  assert.deepEqual([await press([ROMANCE, FRIENDS]), names(), holds()], [{ outcome: { kind: 'unavailable' }, holds: SET_ONLY }, ['preferences', 'looking_for'], [[ROMANCE, FRIENDS], [ROMANCE], false]]);
  assert.deepEqual([await press([ROMANCE, FRIENDS]), names()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'looking_for', 'looking_for']]);
});

test('a version that moved elsewhere as the set went out: it goes once more by itself where nothing of the set has changed, and not at all where the set has', async () => {
  const moved = await open(own); moved.meddle.on = once('POST', 'profile/preferences', () => { moved.account.preferences.minimum_age = 33; moved.account.preferences.version += 1; });
  assert.deepEqual([await moved.press([ROMANCE, FRIENDS]), moved.names(), new Set(moved.commands().slice(0, 2)).size, moved.holds()], [{ outcome: SAVED, holds: BOTH }, ['preferences', 'preferences', 'looking_for'], 2, [[ROMANCE, FRIENDS], [ROMANCE, FRIENDS], false]]);
  const changed = await open(own); changed.meddle.on = once('POST', 'profile/preferences', () => theirs(changed.account, [ROMANCE, ART], null));
  assert.deepEqual([await changed.press([ROMANCE, FRIENDS]), changed.names(), changed.holds()], [{ outcome: CHANGED, holds: NEITHER }, ['preferences'], [[ROMANCE, ART], [ROMANCE], false]]);
  // The answer's own version, moved as it went out by a second phone that gave another answer: nothing is written over, and the page hears that it was changed.
  const answer = await open(own); answer.meddle.on = once('POST', 'profile/fields', () => theirs(answer.account, null, [ROMANCE, ART]));
  assert.deepEqual([await answer.press([ROMANCE, FRIENDS]), answer.names(), answer.holds()], [{ outcome: CHANGED, holds: SET_ONLY }, ['preferences', 'looking_for'], [[ROMANCE, FRIENDS], [ROMANCE, ART], false]]);
});

test('lost, and then changed by somebody else before the repeat: the set is not sent again over it, whether the first one had arrived or not', async () => {
  for (const arrived of [true, false]) {
    const { press, names, holds, account, meddle, lose, answers } = await open(own);
    if (arrived) lose('profile/preferences', false); else meddle.on = once('POST', 'profile/preferences', 'never');
    assert.deepEqual([(await press([ROMANCE, FRIENDS])).outcome, names()], [{ kind: 'unknown' }, ['preferences']], String(arrived));
    answers(); theirs(account, [ROMANCE, ART], null);
    assert.deepEqual([await press([ROMANCE, FRIENDS]), names(), holds()], [{ outcome: CHANGED, holds: NEITHER }, ['preferences'], [[ROMANCE, ART], [ROMANCE], false]], String(arrived));
  }
});

// -- Two people on one phone -------------------------------------------------------------------------------

const SECOND = 'another@example.invalid';
const gate = () => { let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; }); return { hold: async (answer: Reply) => { await until; return answer; }, go: () => { go(); } }; };
const SCHEDULES = Array.from({ length: 46 }, (_, n) => n === 0 ? [[n, true] as const] : [[n, true] as const, [n, false] as const]).flat();
/** Which answer of the press is held back: by its path, and how many answers of that path pass before it. */
const HELD = { 'the reading before the set': ['profile/starting-point', 0], 'the set, on its way': ['profile/preferences', 1], 'the set, as its answer is read': ['profile/starting-point', 1], 'the reading before the answer': ['profile/starting-point', 2], 'the answer, on its way': ['profile/fields', 2], 'the answer, as its answer is read': ['profile/starting-point', 3] } as const;
for (const [name, [hold, after]] of Object.entries(HELD)) for (const next of ['with a profile', 'nobody'] as const) test(`the sheet, ${name}: nothing of it reaches whoever comes next (${next})`, async () => {
  for (const [n, answerFirst] of SCHEDULES) {
    const world = memberWorld(), { server, glow, intents } = world; four(glow);
    const client = await world.visible(), { member, account } = client, at = `${n}, ${answerFirst ? 'the answer first' : 'the person first'}`, second = next === 'nobody' ? null : glow.settled(SECOND);
    own(glow.of()); await member.read('catalog', 'fields', 'preferences', 'start'); await quiet(); glow.of().applied = [];
    const waits = gate(), arrives = gate();
    server.upset(hold, ...Array<(answer: Reply) => Reply>(after).fill(answer => answer), waits.hold);
    const pressed = member.saveKinds({ shown: kindsShown(member.getSnapshot().held)!, ticks: [ROMANCE, FRIENDS] }); await quiet();
    let left: Promise<unknown> = Promise.resolve();
    if (second) { server.upset('auth/login', arrives.hold); left = account.signIn(SECOND, 'another password'); await quiet(2); }
    const comes = () => { if (second) arrives.go(); else left = account.signOut(); }, steps = answerFirst ? [waits.go, comes] : [comes, waits.go];
    steps[0]!(); for (let turn = 0; turn < n; turn++) await Promise.resolve(); steps[1]!();
    const { outcome, holds } = await pressed; await left; await quiet();
    // Whoever left late enough was still there when the last of it was saved.
    if (outcome.kind !== 'signed_out') assert.ok(outcome.kind === 'saved' && answerFirst, `${at}: ${outcome.kind}`);
    else assert.deepEqual(holds, NEITHER, at);
    if (!second) { assert.deepEqual([member.getSnapshot().held, member.getSnapshot().where], [{}, null], at); continue; }
    // Nothing of the first one's went out for the second, and nothing of theirs is left to be joined or sent again.
    const sent = intents(), keys = sent.map(({ meta }) => meta.idempotency_key), was = [second.sets.looking_for, second.fields.looking_for!.value_ids];
    assert.deepEqual([second.applied, was], [[], [[ALL], [FRIENDS]]], at);
    await member.read('catalog', 'fields', 'preferences', 'start');
    assert.deepEqual(await member.saveKinds({ shown: kindsShown(member.getSnapshot().held)!, ticks: [FRIENDS, WORK, ART] }), { outcome: SAVED, holds: BOTH }, at);
    const more = intents().slice(sent.length);
    assert.deepEqual([more.length, more.some(({ meta }) => keys.includes(meta.idempotency_key)), second.applied, second.sets.looking_for], [1, false, ['preferences'], [FRIENDS, WORK, ART]], at);
  }
});
