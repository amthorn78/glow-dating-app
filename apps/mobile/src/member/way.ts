import type { MediaSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { PRIVATE_FIELDS, ROMANCE, type Field, type Held } from './held.ts';
import type { StepPage, Where } from './where.ts';

/**
 * Which page is open (AC2's brief, D3 and D11). What the server holds says which step is open, by `where`. Beside it the app remembers,
 * for this person and this run alone, a way back, a page that another one opened, a page passed over, an answer that waits for its save,
 * the last page for while the server cannot be read, and whether the page that comes once has come. No address and nothing that is stored
 * chooses a page: all of it is in the store's memory, and goes with everything else of theirs the moment that the session does.
 */
const ORDER = ['date', 'consent', 'looking_for', 'about_you', 'private_questions', 'whom_to_meet', 'birth', 'area', 'photo'] as const;
export type StepView = typeof ORDER[number];
/** The pages that a page of a step opens: two of step 5, and the one after a date under 18. */
type Beside = 'change_date' | 'time_help' | 'under_18';
export type View = StepView | Beside | 'waiting' | 'ready' | 'own' | 'closed' | 'opening' | 'not_read';

/** What a person typed or chose and did not save yet, each by its field. One that is not here was left as the server holds it. */
export type Typed = Readonly<Partial<{
  date: string; new_date: string;
  /** The version of the text that stood there when the box was ticked. */
  agreed: string; agreed_private: string;
  looking_for: string; name: string; gender: readonly string[];
  /** Null for a question that the person has left open. */
  orientation: readonly string[] | null; relationship_status: readonly string[] | null;
  genders: readonly string[]; from: string; to: string;
  /** The other "show me" sets that stood in the way, and that the person has put back at everyone. */
  everyone: readonly Field[];
  time: string; precision: 'known' | 'approximate'; place: string;
  search: string; area: string;
  photo: MediaSelection;
}>>;
/** What a person types on each page of a step. It is forgotten once the page is saved, or passed over, and leads on. */
export const FORMS: Readonly<Record<StepView, readonly (keyof Typed)[]>> = {
  date: ['date'], consent: ['agreed'], looking_for: ['looking_for'], about_you: ['name', 'gender'], private_questions: ['agreed_private', 'orientation', 'relationship_status'],
  whom_to_meet: ['genders', 'from', 'to', 'everyone'], birth: ['time', 'precision', 'place'], area: ['search', 'area'], photo: ['photo'],
};
export const without = (typed: Typed, ...names: readonly (keyof Typed)[]): Typed => Object.fromEntries(Object.entries(typed).filter(([name]) => !names.includes(name as keyof Typed)));
/** Which part of a page something is said about. */
export type Spot = 'date' | 'agree' | 'name' | 'gender' | 'genders' | 'ages' | 'time' | 'precision' | 'place' | 'area' | 'photo';
export type Said = Readonly<{ kind: 'error' | 'success' | 'information'; text: string; at?: Spot }>;
/** The birth details as they were shown together, and the change that saves exactly those. */
export type Check = Readonly<{ birth_date: string; local_time: string; time_precision: 'known' | 'approximate'; place_label: string; change: Change & { do: 'birth_input' } }>;

export type Way = Readonly<{
  /** Whose it is: another object for each person and each sign-in, so that nothing of one is ever written for the next. */
  of: object;
  /** A page that the person went back to, or one that a page opened. It holds only while the server's own page is a later one. */
  at: StepView | Beside | null;
  /** The answer of step 2. It waits here until step 3 is saved, since the server takes no field before the profile. */
  looking_for: string | null;
  /** The private questions were passed over. */
  passed: boolean;
  /** For the page that says once that the profile is ready: sign-up was open in this run, that page stands, or neither. */
  first: 'no' | 'waits' | 'shows';
  /** The last page that the server's answers gave, for while they cannot be read. */
  last: StepView | 'waiting' | null;
  typed: Typed;
  /** One press at a time. */
  pressing: boolean;
  /** What the last press came to, on the page where it is said. `id` tells it from the same words said again. */
  said: (Said & { page: View; id: number }) | null;
  check: Check | null;
  /** The page of which all is saved, while nothing on it has changed since: its button only leads on. */
  done?: StepView | undefined;
}>;
export const newWay = (): Way => ({ of: {}, at: null, looking_for: null, passed: false, first: 'no', last: null, typed: {}, pressing: false, said: null, check: null });

/** What of the store the page goes by. */
export type Seen = Readonly<{ held: Held; where: Where | null; trouble: unknown; way: Way }>;

const place = (view: View): number => { const at = (ORDER as readonly View[]).indexOf(view); return at < 0 ? ORDER.length : at; };
const isStep = (view: View): view is StepView => (ORDER as readonly View[]).includes(view);

/** The answer of step 2 that waits, if Glow still offers it. */
export const waitingAnswer = ({ held: { catalog }, way: { looking_for } }: Pick<Seen, 'held' | 'way'>): string | null => looking_for !== null && catalog?.looking_for_answers.some(({ id }) => id === looking_for) ? looking_for : null;
/** The answers of step 2 as step 3 saves them: the one that waits, or those that are held. */
export const answersFor = (seen: Pick<Seen, 'held' | 'way'>): readonly string[] => { const waits = waitingAnswer(seen); return waits === null ? seen.held.fields?.looking_for.value_ids ?? [] : [waits]; };
/** The private questions that are asked: of whoever looks for romance, and only those that have answers to give (D12). */
export const askedPrivately = (seen: Pick<Seen, 'held' | 'way'>): readonly (typeof PRIVATE_FIELDS[number])[] => answersFor(seen).includes(ROMANCE) ? PRIVATE_FIELDS.filter(field => (seen.held.catalog?.[field].values.length ?? 0) > 0) : [];

/** No more birth date can be given: none is held, and no correction is left. Where the number was not read, nobody is shut out (D9, D10). */
export const noDateLeft = ({ age, limits }: Held): boolean => age?.birth_date === null && limits?.birth_date.corrections_left === 0;
/** The profile shows, and nothing is left for anybody to do. */
const isReady = (where: Where) => where.opens === 'own' && !where.open && where.shown === 'shown';

/** While an answer of step 2 waits, step 3 saves it before every later page, also where another phone has brought the person further, and where it is not known how far they are. Step 2 asks anew for one that is no longer offered (D11). */
const unlessItWaits = <Page extends View>(page: Page, seen: Pick<Seen, 'held' | 'way'>): Page | StepView =>
  seen.way.looking_for === null || page === 'closed' || page === 'not_read' || page === 'opening' || place(page) <= place('about_you') ? page : seen.held.catalog && waitingAnswer(seen) === null ? 'looking_for' : 'about_you';
/** The page of the server's own answer. */
const serversPage = (seen: Seen & { where: Where }): StepView | 'waiting' | 'ready' | 'own' | 'closed' => unlessItWaits(pageBy(seen), seen);
function pageBy(seen: Seen & { where: Where }): StepView | 'waiting' | 'ready' | 'own' | 'closed' {
  const { where, way } = seen;
  if (where.opens === 'closed' || where.opens === 'waiting') return where.opens;
  // Until AC2-C has built the member's page, a step that is open opens in its place (D3).
  const page: StepPage | undefined = where.open?.page;
  if (!page) return way.first === 'shows' ? 'ready' : 'own';
  switch (page) {
    case 'age_and_consent': return where.missing.includes('adult_check') ? 'date' : 'consent';
    case 'looking_for': return waitingAnswer(seen) === null ? page : 'about_you';
    case 'private_questions': return way.passed ? 'whom_to_meet' : page;
    default: return page;
  }
}
/** The page that is open. The private page is open only with its reason, also for somebody who went back to it: else the next page on the path takes its place (D11). */
export function pageOf(seen: Seen): View {
  const page = pageAt(seen), { held, way } = seen;
  if (page !== 'private_questions' || !held.catalog || (!held.fields && way.looking_for === null) || askedPrivately(seen).length > 0) return page;
  const next = after(page, seen) ?? pageAt({ ...seen, way: { ...way, at: null } });
  return next === page ? 'whom_to_meet' : next;
}
/** A page that the person went back to stands only before the server's own, and what the server closes is closed. */
function pageAt(seen: Seen): View {
  const { where, way, held, trouble } = seen, { at } = way;
  // What says where the person is could not be read: the page stays, so that what was typed does too, and says so.
  if (!where) return unlessItWaits(at === 'under_18' || (at !== null && way.last !== null) ? at : way.last ?? (trouble ? 'not_read' : 'opening'), seen);
  const own = serversPage({ ...seen, where });
  if (at === null || own === 'closed') return own;
  if (at === 'under_18') return own === 'date' ? at : own;
  if (at === 'change_date' || at === 'time_help') return place(own) < place('birth') ? own : at === 'time_help' || (held.age?.birth_date && held.limits?.birth_date.corrections_left !== 0) ? at : own === 'birth' ? own : 'birth';
  return place(at) < place(own) ? at : own;
}

/** Whether a page of a step stands before another page. */
export const isBefore = (view: View, other: View): view is StepView => isStep(view) && place(view) < place(other);

/** The steps of this person, in their order. */
const pathOf = (seen: Pick<Seen, 'held' | 'way'>): readonly StepView[] => ORDER.filter(view => view !== 'private_questions' || askedPrivately(seen).length > 0);
/** The page before, or null where there is none. */
export function before(view: View, seen: Pick<Seen, 'held' | 'way'>): StepView | null {
  if (view === 'change_date' || view === 'time_help') return 'birth';
  return isStep(view) ? pathOf(seen).filter(each => place(each) < place(view)).pop() ?? null : null;
}
/** Where a page leads on: to the next one, or, once that is not before the server's own, to that. While it is not known where the person is, the last page that was known stands for it. */
export function after(view: StepView, seen: Seen): Way['at'] {
  const next = pathOf(seen).find(each => place(each) > place(view)), own = seen.where ? pageBy({ ...seen, where: seen.where }) : seen.way.last;
  return next && own && place(next) < place(own) ? next : null;
}

/** No photo of theirs has ever arrived, so the profile was never ready: the collection's version is 1 and that of every asset there ever was, and those that are here never got beyond their grant. */
const neverReady = (where: Where, { photos }: Held) => !where.signUpOver || (!!photos && photos.items.every(({ state }) => state === 'upload_pending') && photos.version === photos.items.reduce((sum, { version }) => sum + version, 1));
/**
 * What the server's answers change of it, each time that something new is held. "Once" (D11): the page that says that
 * the profile is ready stands when that comes in the run in which the person finished the steps, and not again once it has gone.
 */
export function follow(seen: Seen): Way {
  const { where, way, held } = seen;
  if (!where) return way;
  const ready = isReady(where), first = neverReady(where, held) ? 'waits' : way.first === 'waits' && ready ? 'shows' : way.first === 'shows' && !ready ? 'no' : way.first;
  const own = serversPage({ ...seen, where, way: { ...way, first } }), last = isStep(own) || own === 'waiting' ? own : null;
  // The sheet of step 5 goes with its page.
  const now = first === way.first && last === way.last ? way : { ...way, first, last }, page = pageOf({ ...seen, way: now });
  // So does the form of a page of which all is saved.
  const left = now.done && page !== now.done ? { ...now, done: undefined, typed: without(now.typed, ...FORMS[now.done]) } : now;
  return left.check && page !== 'birth' ? { ...left, check: null } : left;
}
