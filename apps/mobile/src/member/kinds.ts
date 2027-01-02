import { ALL, type Held } from './held.ts';
import { anyOrder } from './show-me.ts';

/**
 * Another kind of connection, added where people are shown (AC3's brief, D8): what the row on each list goes by, the sheet's boxes, and what a
 * save of them asks for. All of it is values, and none of it a text: the page gives them words. The save itself is the store's (`Member.saveKinds`).
 */

/** What the sheet goes by of what Glow holds and offers: taken as it opens, and again once it has told of a change elsewhere (PP-16). */
export type KindsShown = Readonly<{
  /** The member's "looking for" set as Glow holds it: the server's mark for everyone alone, or its choices. */
  set: readonly string[];
  /** Their own answers to "looking for", in their order: the first kind among them leads. */
  answers: readonly string[];
  /** Whether the set goes with the answers, by Glow's own mark. No comparison of the two can tell: a set of their own can hold the same (DM-132). */
  follows: boolean;
  /** Whether anybody may narrow by "looking for". Where not, the server passes over the set, and the sheet changes the answer alone (DM-135). */
  narrowable: boolean;
  /** The kinds that Glow offers, in its order, each with its finer answers: the catalog's, and never the app's. */
  kinds: readonly Readonly<{ id: string; finer: readonly string[] }>[];
}>;
/** Null where something of it is not read, or nothing is held yet. */
export function kindsShown({ catalog, fields, preferences, start }: Held): KindsShown | null {
  const set = preferences?.selections.find(({ dimension }) => dimension === 'looking_for')?.accepted_option_ids;
  if (!catalog || !fields || !start || !set) return null;
  return { set: [...set], answers: [...fields.looking_for.value_ids], follows: start.looking_for_follows, narrowable: catalog.looking_for.narrowable, kinds: catalog.looking_for_answers.map(({ id, finer_ids }) => ({ id, finer: [...finer_ids] })) };
}

const everyone = (set: readonly string[]): boolean => set.length === 1 && set[0] === ALL;
/** A set is the same one in whatever order its choices come. The answers are not: their order is part of them. */
export const sameSet = (one: readonly string[], two: readonly string[]): boolean => anyOrder(one).join('\n') === anyOrder(two).join('\n');
const sameAnswers = (one: readonly string[], two: readonly string[]): boolean => one.join('\n') === two.join('\n');

/** What the row on each list says that the server goes by: everybody, or the kinds of the set, with each finer answer that stands there without its kind (PP-8). What the catalog does not know is left out. */
export type KindsRow = Readonly<{ everyone: true }> | Readonly<{ everyone: false; kinds: readonly string[]; finer: readonly string[] }>;
export function kindsRow(held: Held): KindsRow | null {
  const shown = kindsShown(held);
  if (!shown) return null;
  const { set, narrowable, kinds } = shown;
  if (!narrowable || everyone(set)) return { everyone: true };
  return { everyone: false, kinds: kinds.filter(({ id }) => set.includes(id)).map(({ id }) => id), finer: set.filter(id => kinds.some(kind => kind.finer.includes(id) && !set.includes(kind.id))) };
}

/**
 * What a save would do with a box, by how it stands against how it stood when the sheet opened: nothing, also where it was emptied and ticked again.
 * Ticked, a kind joins the set and their answers, or the one of the two that lacks it. Unticked, it leaves both, or the set alone where it is no
 * answer of theirs; and where it is their last answer it stays on the profile, and no longer decides whom they see (PP-13). Where nobody may narrow,
 * only the answers are meant.
 */
export type Does = 'nothing' | 'joins_both' | 'joins_set' | 'joins_answers' | 'leaves_both' | 'leaves_set' | 'leaves_answers' | 'stays_on_profile';
export type Box = Readonly<{
  id: string;
  /** Null for a kind. For a finer answer that stands in the set without its kind, and so has a box of its own, that kind (PP-12). */
  of: string | null;
  ticked: boolean;
  /** As the sheet opened: the boxes are the set, all of them where it is everyone, and the answers where nobody may narrow. */
  was: boolean;
  /** Where it stands in what Glow holds: in whom the member sees and among their answers, or in one of the two. `seen` is ticked already, and gets onto the profile from their own page alone (PP-10). */
  stands: 'both' | 'seen' | 'answer' | 'neither';
  /** The finer answers that a kind takes with it where it is taken away: its own that stand in the set, or among their answers (PP-12). */
  finer: readonly string[];
  does: Does;
  /** It is the only one that is ticked: at least one stays chosen (PP-5). */
  last: boolean;
}>;
export type KindsPlan = Readonly<{
  /** The set and the answers as they stand once all of it is saved. Where the set goes with the answers, it is those. */
  set: readonly string[]; answers: readonly string[];
  /** The commands that it takes, in the order in which they go out: the set first and the answer last, and only the one that changes something. One save does both where the set goes with the answers. */
  sends: readonly ('set' | 'answers')[];
  /** The kinds that it adds: each has to be one that Glow still offers. */
  added: readonly string[];
  /** Nothing would stay chosen, so nothing of it can be saved. */
  none: boolean;
}>;
export type KindsSheet = Readonly<{
  /** The set is everyone, so all of the kinds are ticked; one that is taken away leaves the others (PP-11). */
  everyone: boolean;
  /** Nobody may narrow by "looking for": the sheet has another title, and changes the answer alone (PP-9, PP-17). */
  answersOnly: boolean;
  boxes: readonly Box[];
  plan: KindsPlan;
}>;

type Stood = Readonly<{ id: string; of: string | null; was: boolean }>;
function boxesOf({ set, answers, narrowable, kinds }: KindsShown): readonly Stood[] {
  const all = everyone(set), main = kinds.map(({ id }): Stood => ({ id, of: null, was: narrowable ? all || set.includes(id) : answers.includes(id) }));
  if (!narrowable || all) return main;
  return [...main, ...set.flatMap((id): Stood[] => { const kind = kinds.find(({ finer }) => finer.includes(id)); return kind && !set.includes(kind.id) ? [{ id, of: kind.id, was: true }] : []; })];
}
/** The boxes that are ticked as the sheet opens. */
export const ticksOf = (shown: KindsShown): readonly string[] => boxesOf(shown).filter(({ was }) => was).map(({ id }) => id);

/** What a save of these ticks asks for, by how each box stands against how it stood: what nobody touched stays, in each of the two. */
export function kindsPlan(shown: KindsShown, ticks: readonly string[]): KindsPlan {
  const { set, answers, follows, narrowable, kinds } = shown, boxes = boxesOf(shown), finerOf = (id: string) => kinds.find(kind => kind.id === id)?.finer ?? [], isKind = (id: string) => kinds.some(kind => kind.id === id);
  const added = boxes.filter(({ id, was }) => !was && ticks.includes(id)).map(({ id }) => id), removed = boxes.filter(({ id, was }) => was && !ticks.includes(id));
  // A kind that is taken away takes its finer answers with it, out of both.
  const gone = removed.flatMap(({ id, of }) => of === null ? [id, ...finerOf(id)] : [id]), joins = added.filter(id => !answers.includes(id));
  // What is ticked joins their answers after those they have, so that the first one still leads, and their priorities stay (OD-115).
  // The server needs one kind among the answers. So where none would be left, the first one stays on the profile as it is, with its own finer answers.
  const first = answers.find(isKind), left = answers.filter(id => !gone.includes(id));
  const kept = first === undefined || [...left, ...joins].some(isKind) ? left : answers.filter(id => !gone.includes(id) || id === first || finerOf(first).includes(id));
  const nextAnswers = [...kept, ...joins], answersChange = !sameAnswers(nextAnswers, answers);
  // Everyone without one kind is the others, and no finer answer.
  const chosen = everyone(set) ? removed.length === 0 ? set : kinds.map(({ id }) => id).filter(id => !gone.includes(id)) : [...set.filter(id => !gone.includes(id)), ...added.filter(id => !set.includes(id))];
  const own = narrowable && !follows, nextSet = own ? chosen : narrowable && answersChange ? nextAnswers : set;
  return { set: nextSet, answers: nextAnswers, added, none: boxes.every(({ id }) => !ticks.includes(id)), sends: [...(own && !sameSet(nextSet, set) ? ['set'] as const : []), ...(answersChange ? ['answers'] as const : [])] };
}

/** The sheet as it stands with these ticks: each box with its state, and with what has to be said of it. */
export function kindsSheet(shown: KindsShown, ticks: readonly string[] = ticksOf(shown)): KindsSheet {
  const { set, answers, narrowable, kinds } = shown, all = everyone(set), plan = kindsPlan(shown, ticks), stood = boxesOf(shown), only = stood.filter(({ id }) => ticks.includes(id)).length === 1;
  const boxes = stood.map(({ id, of, was }): Box => {
    const ticked = ticks.includes(id), answer = answers.includes(id), seen = narrowable && (all || set.includes(id));
    const does: Does = ticked === was ? 'nothing' : ticked ? !narrowable ? 'joins_answers' : answer ? 'joins_set' : 'joins_both' : !narrowable ? 'leaves_answers' : !answer ? 'leaves_set' : plan.answers.includes(id) ? 'stays_on_profile' : 'leaves_both';
    const finer = of === null ? (kinds.find(kind => kind.id === id)?.finer ?? []).filter(each => answers.includes(each) || (narrowable && !all && set.includes(each))) : [];
    return { id, of, ticked, was, stands: seen && answer ? 'both' : seen ? 'seen' : answer ? 'answer' : 'neither', finer, does, last: ticked && only };
  });
  return { everyone: narrowable && all, answersOnly: !narrowable, boxes, plan };
}

/** Which of the two Glow holds as a plan asks for, by what is held. Where nobody may narrow, nothing is asked of the set. */
export function heldAs(now: KindsShown | null, plan: KindsPlan): Readonly<{ set: boolean; answers: boolean }> {
  return { set: !!now && (!now.narrowable || sameSet(now.set, plan.set)), answers: !!now && sameAnswers(now.answers, plan.answers) };
}
/**
 * Whether what the sheet goes by is another by now than as the sheet showed it, and is not what the sheet asks for either: then something was changed
 * elsewhere, on another phone or by Glow, and nothing goes out (D8; AC2's D5). The sheet's own first save is no such change. `gone` are kinds that it adds and that Glow no longer offers.
 */
export function changedElsewhere(now: KindsShown, shown: KindsShown, plan: KindsPlan): readonly string[] | null {
  if (now.narrowable !== shown.narrowable || JSON.stringify(now.kinds) !== JSON.stringify(shown.kinds)) return plan.added.filter(id => !now.kinds.some(kind => kind.id === id));
  if (![shown.answers, plan.answers].some(good => sameAnswers(now.answers, good))) return [];
  if (!now.narrowable) return null;
  // Whose the set is changes only with the set, but for this sheet's own save of it (`set_preferences`).
  return [shown.set, plan.set].some(good => sameSet(now.set, good)) && (now.follows === shown.follows || !sameSet(now.set, shown.set)) ? null : [];
}
