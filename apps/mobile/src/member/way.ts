import type { MediaSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { ALL, changesLeft, consentHolds, FIELDS, live, NOT_STATED, PRIVATE_FIELDS, privateConsentHolds, ROMANCE, type Field, type Held } from './held.ts';
import { anyOrder, heldSets } from './show-me.ts';
import { readAge, readTime } from './typed.ts';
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

/** Each thing of Glow's that something typed here can stand in the place of. */
export type Point = 'name' | 'gender' | 'looking_for' | typeof PRIVATE_FIELDS[number] | 'ages' | 'details' | 'area' | `set ${Field}`;
/** What Glow holds of some of them, each as one text. */
export type Points = Readonly<Partial<Record<Point, string>>>;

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
  /** What of Glow's the person was last shown: it came while nothing stood typed in its place or while the same did, or a page has named it. What was read under the open sheet of a private question is not: that sheet hands back what had been shown as it opened. One that cannot be read for a while stays (D5; DM-140; DM-141). */
  shown?: Points;
  /** One press at a time. */
  pressing: boolean;
  /** That press only asks, by now: it has begun to read, and nothing is being saved. */
  asks?: boolean;
  /** What the last press came to, on the page where it is said. `id` tells it from the same words said again. */
  said: (Said & { page: View; id: number; /** The page stays for this error alone: without it the way would lead on. */ alone?: boolean; /** What it has named of what Glow holds. */ names?: Points }) | null;
  check: Check | null;
  /** The page of which all is saved, while nothing on it has changed since: its button only leads on. */
  done?: StepView | undefined;
}>;
export const newWay = (): Way => ({ of: {}, at: null, looking_for: null, passed: false, first: 'no', last: null, typed: {}, pressing: false, said: null, check: null });

/** What of the store the page goes by. */
export type Seen = Readonly<{ held: Held; where: Where | null; trouble: unknown; way: Way }>;

const place = (view: View): number => { const at = (ORDER as readonly View[]).indexOf(view); return at < 0 ? ORDER.length : at; };
export const isStep = (view: View): view is StepView => (ORDER as readonly View[]).includes(view);

/** The answer of step 2 that waits, if Glow still offers it. */
export const waitingAnswer = ({ held: { catalog }, way: { looking_for } }: Pick<Seen, 'held' | 'way'>): string | null => looking_for !== null && catalog?.looking_for_answers.some(({ id }) => id === looking_for) ? looking_for : null;
/** The answers of step 2 as step 3 saves them: the one that waits, or those that are held. */
export const answersFor = (seen: Pick<Seen, 'held' | 'way'>): readonly string[] => { const waits = waitingAnswer(seen); return waits === null ? seen.held.fields?.looking_for.value_ids ?? [] : [waits]; };
/** The private questions that are asked: of whoever looks for romance, and only those that have answers to give (D12). */
export const askedPrivately = (seen: Pick<Seen, 'held' | 'way'>): readonly (typeof PRIVATE_FIELDS[number])[] => answersFor(seen).includes(ROMANCE) ? PRIVATE_FIELDS.filter(field => (seen.held.catalog?.[field].values.length ?? 0) > 0) : [];
/** Whether the app knows that they look for something else than romance, so that nobody asks for a private answer or its consent (D11). */
export const nobodyAsks = (seen: Pick<Seen, 'held' | 'way'>): boolean => !!seen.held.fields && !!seen.held.catalog && !answersFor(seen).includes(ROMANCE);

/** No more birth date can be given: none is held, and no correction is left. Where the number was not read, nobody is shut out (D9, D10). */
export const noDateLeft = ({ age, limits }: Held): boolean => age?.birth_date === null && limits?.birth_date.corrections_left === 0;
/** The profile shows, and nothing is left for anybody to do. */
const isReady = (where: Where) => where.opens === 'own' && !where.open && where.shown === 'shown';

/** The page of the server's own answer. While an answer of step 2 waits, step 3 saves it before every later page, also where another phone has brought the person further. Step 2 asks anew for one that is no longer offered (D11). */
function serversPage(seen: Seen & { where: Where }): StepView | 'waiting' | 'ready' | 'own' | 'closed' {
  const page = pageBy(seen);
  return page === 'closed' || seen.way.looking_for === null || place(page) <= place('about_you') ? page : seen.held.catalog && waitingAnswer(seen) === null ? 'looking_for' : 'about_you';
}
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
  if (!where) return at === 'under_18' || (at !== null && way.last !== null) ? at : way.last ?? (trouble ? 'not_read' : 'opening');
  const own = serversPage({ ...seen, where });
  if (at === null || own === 'closed') return own;
  if (at === 'under_18') return own === 'date' ? at : own;
  if (at === 'change_date' || at === 'time_help') return place(own) < place('birth') ? own : at === 'time_help' || (held.age?.birth_date && held.limits?.birth_date.corrections_left !== 0) ? at : own === 'birth' ? own : 'birth';
  return place(at) < place(own) ? at : own;
}

/** A page of a step's own that closes, and the page of that step that then says why. */
export const STAYS_WITH: Readonly<Partial<Record<View, View>>> = { change_date: 'birth', under_18: 'date' };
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

// -- What stands in the place of what Glow holds ---------------------------------------------------

const text = (value: unknown): string => JSON.stringify(value ?? null);
/** Each of these as Glow holds it, and as it stands here, or null where nothing is typed or what is typed does not count. One that is not held is left out. */
function pointsOf({ held, way: { typed, looking_for, check } }: Pick<Seen, 'held' | 'way'>): readonly (readonly [point: Point, held: string, stands: string | null])[] {
  const { profile, fields, filters, area, birth, catalog } = held, sets = heldSets(held), stated = (values: readonly string[] | undefined) => values && values.length > 0 ? values : [NOT_STATED];
  const point = (name: Point, now: unknown, stands: unknown) => [name, text(now), stands === undefined ? null : text(stands)] as const;
  // The same as `chosenGender`, `privateAnswer` and `chosenGenders`: what is no longer offered stands on no page, with no change left what is held does, and with gender's switch off everyone.
  const offered = (field: Field, values: readonly string[]) => catalog ? live(held, field, values) : values;
  const own = (field: 'gender' | typeof PRIVATE_FIELDS[number]) => typed[field] === undefined || changesLeft(held, field).until !== null ? undefined : offered(field, typed[field] ?? []);
  const answer = [typed.looking_for, looking_for].find(id => id && (!catalog || catalog.looking_for_answers.some(each => each.id === id))), genders = typed.genders && (catalog?.gender.narrowable === false || typed.genders.includes(ALL) ? [ALL] : offered('gender', typed.genders));
  const age = (one: string | undefined, now: number | null) => one === undefined ? now : readAge(one) === undefined ? one : readAge(one);
  // The three of step 5, and those of its sheet while that is open: what is read under it is not shown either.
  const time = (one: string) => { const read = readTime(one); return read.kind === 'read' ? read.value : one; }, one = (place: string | undefined) => place?.normalize('NFC').trim(), input = birth?.input;
  const details = check ? [check.local_time, check.time_precision, one(check.place_label)] : typed.time === undefined && typed.precision === undefined && typed.place === undefined ? undefined : [typed.time === undefined ? input?.local_time : time(typed.time), typed.precision ?? input?.time_precision, one(typed.place ?? input?.place_label)];
  return [
    ...(profile !== undefined ? [point('name', profile?.display_name, typed.name?.trim())] : []),
    ...(fields !== undefined ? [point('gender', fields?.gender.value_ids ?? [], own('gender')), point('looking_for', fields?.looking_for.value_ids ?? [], answer && [answer]),
      ...PRIVATE_FIELDS.map(field => point(field, stated(fields?.[field].value_ids), own(field) && stated(own(field))))] : []),
    ...(filters ? [point('ages', [filters.minimum_age, filters.maximum_age], typed.from === undefined && typed.to === undefined ? undefined : [age(typed.from, filters.minimum_age), age(typed.to, filters.maximum_age)])] : []),
    ...(sets ? FIELDS.map(field => point(`set ${field}`, anyOrder(sets[field]), field === 'gender' ? genders && anyOrder(genders) : typed.everyone?.includes(field) ? [ALL] : undefined)) : []),
    ...(birth !== undefined ? [point('details', input && [input.local_time, input.time_precision, one(input.place_label)], details)] : []),
    ...(area !== undefined ? [point('area', area?.area_id, typed.area)] : []),
  ];
}
/** What the person is shown by now, each time that something new is held or typed. */
function shownBy(seen: Pick<Seen, 'held' | 'way'>): Points | undefined {
  const { shown } = seen.way, now = pointsOf(seen).filter(([point, held, stands]) => (stands === null || stands === held) && shown?.[point] !== held);
  return now.length > 0 ? { ...shown, ...Object.fromEntries(now) } : shown;
}
/** What each page saves of them. What is typed on another page stays there, and counts for that one alone. */
const POINTS: Partial<Record<View, readonly Point[]>> = { looking_for: ['looking_for'], about_you: ['name', 'gender', 'looking_for'], private_questions: PRIVATE_FIELDS, whom_to_meet: ['ages', ...FIELDS.map(field => `set ${field}` as const)], birth: ['details'], area: ['area'] };
/** What Glow holds of a page where something else stands on it. At step 3 what they are looking for is the answer that waits, and not one that is only typed at step 2. */
export function beside(view: View, { held, way }: Pick<Seen, 'held' | 'way'>): Points {
  const seen = view === 'about_you' ? { held, way: { ...way, typed: without(way.typed, 'looking_for') } } : { held, way };
  return Object.fromEntries(pointsOf(seen).filter(([point, now, stands]) => POINTS[view]?.includes(point) && stands !== null && stands !== now).map(([point, now]) => [point, now]));
}
/** Whether a newer choice is among that, which the person was not shown. */
export const unshown = (view: View, seen: Pick<Seen, 'held' | 'way'>): boolean => Object.entries(beside(view, seen)).some(([point, now]) => seen.way.shown?.[point as Point] !== now);

/** What was typed, without a tick whose consent is held: it stood for that one alone, and is spent, also where the consent is taken back later (D12). */
const unspent = ({ held, way: { typed } }: Pick<Seen, 'held' | 'way'>): Typed => {
  const spent = ([['agreed', consentHolds(held)], ['agreed_private', privateConsentHolds(held)]] as const).flatMap(([tick, holds]) => holds && typed[tick] !== undefined ? [tick] : []);
  return spent.length > 0 ? without(typed, ...spent) : typed;
};
/** No photo of theirs has ever arrived, so the profile was never ready: the collection's version is 1 and that of every asset there ever was, and those that are here never got beyond their grant. */
const neverReady = (where: Where, { photos }: Held) => !where.signUpOver || (!!photos && photos.items.every(({ state }) => state === 'upload_pending') && photos.version === photos.items.reduce((sum, { version }) => sum + version, 1));
/**
 * What the server's answers change of it, each time that something new is held. "Once" (D11): the page that says that
 * the profile is ready stands when that comes in the run in which the person finished the steps, and not again once it has gone.
 */
export function follow(seen: Seen): Way {
  const { where, held } = seen, shown = shownBy(seen), typed = unspent(seen), way = shown !== seen.way.shown || typed !== seen.way.typed ? { ...seen.way, ...(shown && { shown }), typed } : seen.way;
  if (!where) return way;
  const ready = isReady(where), first = neverReady(where, held) ? 'waits' : way.first === 'waits' && ready ? 'shows' : way.first === 'shows' && !ready ? 'no' : way.first;
  const own = serversPage({ ...seen, where, way: { ...way, first } }), last = isStep(own) || own === 'waiting' ? own : null;
  // The sheet of step 5 goes with its page.
  const now = first === way.first && last === way.last ? way : { ...way, first, last }, page = pageOf({ ...seen, way: now });
  // So does the form of a page of which all is saved.
  const saved = now.done && page !== now.done ? { ...now, done: undefined, typed: without(now.typed, ...FORMS[now.done]) } : now;
  // And what was said of a press (D5). Where a page of a step's own has closed, that step's page still says what went wrong.
  const { said } = saved, left = !said || said.page === page ? saved : said.kind === 'error' && STAYS_WITH[said.page] === page ? { ...saved, said: { ...said, page } }
    // It went by itself, before the person did anything: what it had named was not shown for sure, and is named again.
    : { ...saved, said: null, ...(said.names && saved.shown && { shown: Object.fromEntries(Object.entries(saved.shown).filter(([point]) => !(point in said.names!))) }) };
  return left.check && page !== 'birth' ? { ...left, check: null } : left;
}
