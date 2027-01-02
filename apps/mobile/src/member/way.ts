import type { MediaSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { OWN, staysOf } from './copy.ts';
import { ALL, ASKS_AGAIN, changesLeft, FIELDS, hasWords, live, NOT_STATED, onlyShown, PRIVATE_FIELDS, ROMANCE, type Field, type Held, type Thing } from './held.ts';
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
/** The pages that hang from the member's own page, beside those of a step that open from there too (D17). */
export type OwnView = 'help' | 'your_consent' | 'photos' | 'profile' | 'name' | 'words' | `field_${Field}` | 'private_consent' | 'preferences' | `see_${Field}` | 'see_ages' | 'see_distance';
/** The field that such a page is about, or null: its own answer, and whom the member sees by it. */
export const fieldOf = (view: View): Field | null => view.startsWith('field_') ? view.slice(6) as Field : null;
export const setOf = (view: View): Field | null => FIELDS.find(field => view === `see_${field}`) ?? null;
export type View = StepView | Beside | OwnView | 'waiting' | 'ready' | 'own' | 'closed' | 'opening' | 'not_read';

/** What a person typed or chose and did not save yet, each by its field. One that is not here was left as the server holds it. */
export type Typed = Readonly<Partial<{
  date: string; new_date: string;
  /** The version of the text that stood there when the box was ticked. It stands for one consent, as that stood then (`Way.ticks`; D12). */
  agreed: string; agreed_private: string;
  looking_for: string; name: string; gender: readonly string[];
  /** Null for a question that the person has left open. */
  orientation: readonly string[] | null; relationship_status: readonly string[] | null;
  genders: readonly string[]; from: string; to: string;
  /** The other "show me" sets that stood in the way, and that the person has put back at everyone. */
  everyone: readonly Field[];
  time: string; precision: 'known' | 'approximate'; place: string;
  /** On the pages of the profile: the words about oneself; and of the field whose page is open, own words and the switch. */
  summary: string; words: string; shows: boolean;
  /** What they are looking for, on its own page: every answer in its order, the finer ones among them. */
  kinds: readonly string[];
  /** Whom they want to see by the field whose page is open, and how far away. */
  accepts: readonly string[]; distance: string;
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
export type Spot = 'date' | 'agree' | 'name' | 'gender' | 'genders' | 'ages' | 'time' | 'precision' | 'place' | 'area' | 'photo' | 'missing' | 'words' | 'summary';
export type Said = Readonly<{
  kind: 'error' | 'success' | 'information'; text: string; at?: Spot;
  /** News that keeps its page as an error does, though nothing on it is wrong (D17, 1). */
  holds?: true;
  /** It is over once all of these are held: that a page could not load, where it has loaded since. */
  until?: readonly Thing[];
  /** The page on which it is said, where the press has led to another one. */
  on?: View;
  /** What it says still stands: it is over once Glow has said something else of that. */
  still?: Readonly<{ of: Fact; was: string }>;
  /** What Glow held then of what its page goes by: once the app has read something else of that, it is over (D5). */ was?: Readonly<Record<string, string>>;
}>;
export type Fact = 'who' | 'consent' | 'sensitive' | 'photos';
/** What is known of it now, so that a line that says that it still stands can be told from an old one. */
export const factOf = ({ where, held }: Pick<Seen, 'where' | 'held'>, of: Fact): string => JSON.stringify(of === 'who' ? [where?.visibility, where?.shown, where?.missing] : of === 'photos' ? held.photos?.items.map(({ asset_id, state }) => [asset_id, state === 'removed' || state === 'removal_pending']) : [held[of]?.state, held[of]?.version]) ?? '';
/** Whether a page that says this stays until the person acts. */
export const holding = (said: Said | null | undefined): boolean => said?.kind === 'error' || said?.holds === true;
/** The birth details as they were shown together, and the change that saves exactly those. */
export type Check = Readonly<{ birth_date: string; local_time: string; time_precision: 'known' | 'approximate'; place_label: string; change: Change & { do: 'birth_input' } }>;

/** Each thing of Glow's that something typed here can stand in the place of. */
export type Point = 'consent' | 'sensitive' | 'summary' | 'distance' | `words ${Field}` | `shown ${Field}` | 'name' | 'gender' | 'looking_for' | typeof PRIVATE_FIELDS[number] | 'age from' | 'age to' | 'birth_input' | 'area' | `set ${Field}`;
/** What Glow holds of some of them, each as one text. */
export type Points = Readonly<Partial<Record<Point, string>>>;

export type Sheet = 'pause' | 'withdraw' | 'withdraw_private' | Readonly<{ /** The only photo that shows, before it goes. */ remove: string }>;
export type Doing = 'pause' | 'resume' | 'withdraw' | 'give';
export type Way = Readonly<{
  /** Whose it is: another object for each person and each sign-in, so that nothing of one is ever written for the next. */
  of: object;
  /** A page that the person went back to, or one that a page opened. It holds only while the server's own page is a later one. */
  at: StepView | Beside | null;
  /** Where the person stood as another page opened this one, as `at` had it: the time help, "Change the date" and "Read the new text" end there. It is left out for a page that they went back to by themselves. */
  from?: StepView | null | undefined;
  /**
   * The pages that a press left with an error, or before which another one opened, during a press or while something stood typed there that no press had saved, in their order.
   * The way leads to the first of them that stands before the server's own page: nobody goes past what did not save, also where the consent's page opened before it meanwhile.
   * The second is so for whoever had gone back to the page, and under the sheet of step 5 and the pages that it opens. One goes by its own way on, by "Back" from it, or where a
   * way on, or "Try again", finds nothing on it that Glow does not hold. None is a way back: from here the way leads to the next of them or to the server's page, and not one page on (D5).
   */
  held?: readonly StepView[] | undefined;
  /** They have come to their own page in this run, and stay there: whatever is missing is put right from it, and no step takes its place (D17). */
  home?: boolean;
  /** The pages that opened one another from there, the open one last. No answer of the server's takes one away, but that the account is closed. */
  opened?: readonly View[];
  /** The page that they came for, once the consent for the two private fields is given (D17). */
  then?: View | undefined;
  /** What the page that offers the rest has added, by the names of its rows, and whether the two private questions were open as it came. */
  added?: readonly string[]; asks_private?: boolean;
  /** The sheet that is open over the page. */
  sheet?: Sheet | null;
  /** What the running press does, where the member's own page speaks of it. */
  doing?: Doing | undefined;
  /** The photo that the running press takes away. */
  removing?: string | undefined;
  /** Glow's name for the chosen photo that did not finish. Once Glow has refused it or has let it go, it stands there by that name or not at all, and the app's own copy goes. */
  unfinished?: string | undefined;
  /** What a press did whose answer did not tell what came of it, for as long as the store cannot tell (PA-3; OC-6). */
  doubt?: 'pause' | 'consent' | null;
  /** The answer to the running press itself did not tell, by the store's own mark (`Member.#ask`): each press begins without it, and an earlier one that was lost is none (D13). */
  unclear?: boolean;
  /** The answer of step 2. It waits here until step 3 is saved, since the server takes no field before the profile. */
  looking_for: string | null;
  /** The private questions were passed over. */
  passed: boolean;
  /** For the page that says once that the profile is ready: sign-up was open in this run, that page stands, or neither. */
  first: 'no' | 'waits' | 'shows';
  /** The last page that the server's answers gave, for while they cannot be read. */
  last: StepView | 'waiting' | null;
  typed: Typed;
  /** The version of each consent as its box was last ticked. It stays once the tick is over, so that the page can say why the box is empty. */
  ticks?: Readonly<Partial<Record<Tick, number>>>;
  /**
   * What of Glow's counts as shown to the person: what the app last came to hold of it while nothing stood typed in its place or while the
   * same did, on whichever page they were, and what a page has named since. An answer from the sheet of a question puts back what counted as
   * the sheet opened, since the sheet hid what came under it; under the sheet of step 5 what it asks for stands typed. It goes by what is held: what came and went between two readings is not in it.
   * One that cannot be read for a while stays (D5; DM-140; DM-141).
   */
  shown?: Points;
  /** One press at a time. */
  pressing: boolean;
  /** That press only asks, by now: it has begun to read, and nothing is being saved. */
  asks?: boolean;
  /** What the last press came to, on the page where it is said. `id` tells it from the same words said again; what stands in the place of a line that is over has none, since nobody has pressed. `news` are the things of Glow's that it names as new. */
  said: (Said & { page: View; id?: number; news?: readonly string[] }) | null;
  check: Check | null;
  /** A press of "Change the date" has failed, so that what is typed there did not save, until the person goes on or back from step 5 by themselves. */
  dated?: boolean;
  /** The page of which all is saved, while nothing on it has changed since: its button only leads on. */
  done?: StepView | undefined;
}>;
/** Whether they stand on their own page, or on one that hangs from it, or from the page that offers the rest: there an arrow leads back to the page that opened it. */
export const inside = ({ home, opened }: Pick<Way, 'home' | 'opened'>): boolean => home === true || (opened?.length ?? 0) > 0;
export const newWay = (): Way => ({ of: {}, at: null, looking_for: null, passed: false, first: 'no', last: null, typed: {}, pressing: false, said: null, check: null });

/** What of the store the page goes by. */
export type Seen = Readonly<{ held: Held; where: Where | null; trouble: unknown; untold?: boolean; way: Way }>;

const place = (view: View): number => { const at = (ORDER as readonly View[]).indexOf(view); return at < 0 ? ORDER.length : at; };
/** What a person types on each page that hangs from the member's own: a page opens as Glow holds it, and forgets on the way back what was not saved (D17). */
const OWN_FORMS: Partial<Record<View, readonly (keyof Typed)[]>> = { your_consent: ['agreed'], change_date: ['new_date'], under_18: ['date'], photos: ['photo'], name: ['name'], words: ['summary'], private_consent: ['agreed_private'],
  field_gender: ['gender', 'words', 'shows'], field_orientation: ['orientation', 'words', 'shows'], field_relationship_status: ['relationship_status', 'shows'], field_looking_for: ['kinds'], see_gender: ['accepts', 'everyone'], see_orientation: ['accepts', 'everyone'], see_looking_for: ['accepts', 'everyone'], see_relationship_status: ['accepts', 'everyone'], see_ages: ['from', 'to'], see_distance: ['distance'] };
export const formOf = (view: View): readonly (keyof Typed)[] => isStep(view) ? FORMS[view] : OWN_FORMS[view] ?? [];
/** Only these pages stay open. Whatever closes a page forgets its form, however many close at once (D17). */
export const onlyOpen = ({ opened = [], typed }: Way, stay: readonly View[]): Pick<Way, 'opened' | 'typed'> => ({ opened: stay, typed: without(typed, ...opened.filter(view => !stay.includes(view)).flatMap(formOf)) });
export const isStep = (view: View): view is StepView => (ORDER as readonly View[]).includes(view);
/** A page of a step's own that closes, and the page of that step that then says why. */
export const STAYS_WITH: Partial<Record<View, StepView>> = { change_date: 'birth', under_18: 'date' };

/** The answer of step 2 that waits, if Glow still offers it. */
export const waitingAnswer = ({ held: { catalog }, way: { looking_for } }: Pick<Seen, 'held' | 'way'>): string | null => looking_for !== null && catalog?.looking_for_answers.some(({ id }) => id === looking_for) ? looking_for : null;
/** The answers of step 2 as step 3 saves them: the one that waits, or those that are held. */
export const answersFor = (seen: Pick<Seen, 'held' | 'way'>): readonly string[] => { const waits = waitingAnswer(seen); return waits === null ? seen.held.fields?.looking_for.value_ids ?? [] : [waits]; };
/** The private questions that are asked: of whoever looks for romance, and only those that have answers to give (D12). */
export const askedPrivately = (seen: Pick<Seen, 'held' | 'way'>): readonly (typeof PRIVATE_FIELDS[number])[] => answersFor(seen).includes(ROMANCE) ? PRIVATE_FIELDS.filter(field => (seen.held.catalog?.[field].values.length ?? 0) > 0) : [];

/** By what is held, whoever stands on this page looks for something else by now, and nobody asks for its answers any more (D11). */
export const unasked = (view: View, seen: Pick<Seen, 'held' | 'way'>): boolean => view === 'private_questions' && !!seen.held.fields && !answersFor(seen).includes(ROMANCE);

/** The same where the page that comes once has opened it, from there: that one stands again, and no step of sign-up (D17). It is told by the same as `pageOf` has it. */
const noReason = ({ held, way }: Seen): boolean => way.opened?.at(-1) === 'private_questions' && !!held.catalog && (!!held.fields || way.looking_for !== null) && askedPrivately({ held, way }).length === 0;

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
  const page: StepPage | undefined = where.open?.page;
  // Once sign-up is over a start or a sign-in opens the member's own page, and a paused member is always there. In the run in which they finished the steps, or came by the page that waits, that one still leads to the step (D3, D17): the last page of the server's was a step or that one, or they still stand on a page of a step.
  if (page && where.signUpOver && (where.visibility === 'paused' || (way.last === null && way.at === null && !way.held?.length))) return 'own';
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
  // From one that only an error held it is the next such page, or the server's own.
  const next = (way.at === null ? null : after(page, seen)) ?? pageAt({ ...seen, way: { ...way, at: null, held: leave(way, page) } });
  return next === page ? 'whom_to_meet' : next;
}
/** The pages that an error holds, with this one among them, or without it. */
export const hold = ({ held = [] }: Way, view: StepView): readonly StepView[] => ORDER.filter(each => each === view || held.includes(each));
export const leave = ({ held = [] }: Way, view: View): readonly StepView[] => held.filter(each => each !== view);
/** A page that the person went back to stands only before the server's own, and what the server closes is closed. The open sheet of step 5 holds its page as an error does: what comes under it is named as it is confirmed (D10). Where it has nothing left to ask it closes (`followed`). */
function pageAt(seen: Seen): View {
  const { where, way, held, trouble } = seen, { at, last, opened } = way;
  if (where?.opens !== 'closed' && opened && opened.length > 0) return opened.at(-1)!;
  if (where?.opens !== 'closed' && way.home) return 'own';
  const stopped = (own: View | null) => (way.check ? hold(way, 'birth') : way.held)?.find(view => own === null || place(view) < place(own));
  // What says where the person is could not be read: the page stays, so that what was typed does too, and says so.
  if (!where) return at === 'under_18' || (at !== null && last !== null) ? at : stopped(last) ?? last ?? (trouble ? 'not_read' : 'opening');
  const own = serversPage({ ...seen, where });
  if (at === null || own === 'closed') return (own === 'closed' ? undefined : stopped(own)) ?? own;
  if (at === 'under_18') return own === 'date' ? at : own;
  if (at === 'change_date' || at === 'time_help') return place(own) < place('birth') ? own : at === 'time_help' || (held.age?.birth_date && held.limits?.birth_date.corrections_left !== 0) ? at : own === 'birth' ? own : 'birth';
  return place(at) < place(own) ? at : own;
}

/** Whether a page of a step stands before another page. */
export const isBefore = (view: View, other: View): view is StepView => isStep(view) && place(view) < place(other);

/** The page that opened this one, or null where none did. */
export const opener = (view: View, { way: { at, from } }: Pick<Seen, 'way'>): StepView | null => view === 'change_date' || view === 'time_help' ? 'birth' : view === 'private_questions' && at === view && from !== undefined ? 'whom_to_meet' : null;
/** The page of a step that the person went back to, or null. A page that another one opened is none, nor is the one that it leads back to: there they stand as they did when it opened. */
export const wentBackTo = ({ at, from }: Way): Way['at'] => at === null || from === undefined ? at === 'change_date' || at === 'time_help' ? null : at : from;
/** The way back to that page, as the person stood on it. Where another page would stand there by now, it stands all the same, since what they typed is there, and leads on to where Glow has them. */
export const returns = (seen: Seen, to: StepView): Pick<Way, 'at' | 'from'> => { const { from = null } = seen.way; return pageOf({ ...seen, way: { ...seen.way, at: from, from: undefined } }) === to ? { at: from, from: undefined } : { at: to, from }; };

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
/** The birth details without their date, as they are compared. */
const details = (time: string | null | undefined, precision: string | undefined, label: string | undefined) => [time ?? null, precision ?? null, (label ?? '').normalize('NFC').trim()];
/** Whether Glow holds the very same as the sheet of step 5 asks for, on the date that it shows (D10). */
export const asAsked = ({ birth, age }: Held, check: Check): boolean => !!birth && birth.input.birth_date === age?.birth_date && birth.input.birth_date === check.birth_date && text(details(birth.input.local_time, birth.input.time_precision, birth.input.place_label)) === text(details(check.local_time, check.time_precision, check.place_label));
/** Whether the open sheet still asks for something. The very same details, given on another phone, leave it nothing while Glow works on them or has its chart. While a press runs it is the press that closes it. */
const asking = ({ held, way: { check, pressing } }: Pick<Seen, 'held' | 'way'>): boolean => !!check && (pressing || !asAsked(held, check) || ASKS_AGAIN.includes(held.birth!.resolution));
/** Each of these as Glow holds it, and as it stands here, or null where nothing is typed or what is typed does not count. One that is not held is left out. */
function pointsOf({ held, way }: Pick<Seen, 'held' | 'way'>): readonly (readonly [point: Point, held: string, stands: string | null])[] {
  const { typed, looking_for, check } = way;
  const { profile, fields, filters, birth, area, catalog, consent, sensitive } = held, open = way.opened ?? [], page = [...open].reverse().find(view => fieldOf(view) ?? setOf(view)), about = page ? fieldOf(page) : null, seen = page ? setOf(page) : null, sets = heldSets(held), stated = (values: readonly string[] | undefined) => values && values.length > 0 ? values : [NOT_STATED];
  const point = (name: Point, now: unknown, stands: unknown) => [name, text(now), stands === undefined ? null : text(stands)] as const;
  // The same as `chosenGender`, `privateAnswer` and `chosenGenders`: what is no longer offered stands on no page, with no change left what is held does, and with gender's switch off everyone.
  const offered = (field: Field, values: readonly string[]) => catalog ? live(held, field, values) : values;
  const own = (field: 'gender' | typeof PRIVATE_FIELDS[number]) => typed[field] === undefined || changesLeft(held, field).until !== null ? undefined : offered(field, typed[field] ?? []);
  const answer = [typed.looking_for, looking_for].find(id => id && (!catalog || catalog.looking_for_answers.some(each => each.id === id))), accepts = seen && typed.accepts && (catalog?.[seen].narrowable === false || typed.accepts.includes(ALL) ? [ALL] : offered(seen, typed.accepts)), genders = typed.genders && (catalog?.gender.narrowable === false || typed.genders.includes(ALL) ? [ALL] : offered('gender', typed.genders));
  const age = (one: string | undefined) => one === undefined || readAge(one) === undefined ? one : readAge(one);
  // The date is no choice of these. Under the open sheet what it asks for stands. What is typed stands in the closed form too, which says nothing of what the person was shown: it can open again (DM-143, C).
  const input = birth?.input, read = readTime(typed.time ?? '');
  const theirs = check ? details(check.local_time, check.time_precision, check.place_label) : typed.time === undefined && typed.precision === undefined && typed.place === undefined ? undefined
    : details(typed.time === undefined ? input?.local_time : read.kind === 'read' ? read.value : typed.time, typed.precision ?? input?.time_precision, typed.place ?? input?.place_label);
  return [
    // Under the sheet that takes it back, the consent is about to go: one that was given anew meanwhile was not shown (D5).
    ...(consent ? [point('consent', [consent.state, consent.policy_version], way.sheet === 'withdraw' ? ['withdrawn', consent.policy_version] : undefined)] : []),
    ...(sensitive ? [point('sensitive', [sensitive.state, sensitive.policy_version], way.sheet === 'withdraw_private' ? ['withdrawn', sensitive.policy_version] : undefined)] : []),
    ...(profile !== undefined ? [point('name', profile?.display_name, typed.name?.trim()), point('summary', profile?.summary ?? '', typed.summary?.trim())] : []),
    ...(fields !== undefined ? [point('gender', fields?.gender.value_ids ?? [], own('gender')), point('looking_for', fields?.looking_for.value_ids ?? [], typed.kinds ? offered('looking_for', typed.kinds) : answer && [answer]),
      ...FIELDS.flatMap(field => [point(`words ${field}`, fields?.[field].own_words ?? '', field === about && hasWords(field) ? typed.words?.trim() : undefined), point(`shown ${field}`, fields?.[field].shown ?? false, field === about ? typed.shows : undefined)]),
      ...PRIVATE_FIELDS.map(field => point(field, stated(fields?.[field].value_ids), own(field) && stated(own(field))))] : []),
    ...(filters ? [point('age from', filters.minimum_age, age(typed.from)), point('age to', filters.maximum_age, age(typed.to))] : []),
    ...(filters ? [point('distance', filters.distance_choice, typed.distance)] : []),
    ...(sets ? FIELDS.map(field => point(`set ${field}`, anyOrder(sets[field]), field === seen && accepts ? anyOrder(accepts) : field === 'gender' && genders ? anyOrder(genders) : field !== seen && typed.everyone?.includes(field) ? [ALL] : undefined)) : []),
    ...(birth !== undefined ? [point('birth_input', input && details(input.local_time, input.time_precision, input.place_label), theirs)] : []),
    ...(area !== undefined ? [point('area', area?.area_id, typed.area)] : []),
  ];
}
/** What the person is shown by now, each time that something new is held or typed. */
function shownBy(seen: Pick<Seen, 'held' | 'way'>): Points | undefined {
  const { shown } = seen.way, now = pointsOf(seen).filter(([point, held, stands]) => (stands === null || stands === held) && shown?.[point] !== held);
  return now.length > 0 ? { ...shown, ...Object.fromEntries(now) } : shown;
}
/** What counts as shown without these, which nothing has told the person after all. */
export const unsaid = (shown: Points | undefined, news: readonly string[]): Points => Object.fromEntries(Object.entries(shown ?? {}).filter(([point]) => !news.includes(point)));
/** What each page saves of them. What is typed on another page stays there, and counts for that one alone. */
const POINTS: Partial<Record<View, readonly Point[]>> = { looking_for: ['looking_for'], about_you: ['name', 'gender', 'looking_for'], private_questions: PRIVATE_FIELDS, whom_to_meet: ['age from', 'age to', ...FIELDS.map(field => `set ${field}` as const)], birth: ['birth_input'], area: ['area'],
  your_consent: ['consent'], private_consent: ['sensitive'], name: ['name'], words: ['summary'], ...Object.fromEntries(FIELDS.flatMap(field => [[`field_${field}`, [field, `words ${field}`, `shown ${field}`]], [`see_${field}`, FIELDS.map(each => `set ${each}`)]])), see_ages: ['age from', 'age to'], see_distance: ['distance'] };
/** What Glow holds of a page where something else stands on it. At step 3 what they are looking for is the answer that waits, and not one that is only typed at step 2. */
export function beside(view: View, { held, way }: Pick<Seen, 'held' | 'way'>): Points {
  const seen = view === 'about_you' ? { held, way: { ...way, typed: without(way.typed, 'looking_for') } } : { held, way };
  return Object.fromEntries(pointsOf(seen).filter(([point, now, stands]) => POINTS[view]?.includes(point) && stands !== null && stands !== now).map(([point, now]) => [point, now]));
}
/** Whether a newer choice is among that, which the person was not shown. */
export const unshown = (view: View, seen: Pick<Seen, 'held' | 'way'>): boolean => Object.entries(beside(view, seen)).some(([point, now]) => seen.way.shown?.[point as Point] !== now);

/** The answers that a page of sign-up saves and that show only by their switch. The page says of each whether it does (D12). */
export const SWITCHES: Partial<Record<StepView, readonly Exclude<Field, 'looking_for'>[]>> = { about_you: ['gender'], private_questions: PRIVATE_FIELDS };

/** What a page goes by beside that, and beside what it saves: the consent that it asks for or that stands in its way, the birth date, and the photos; and by what they look for, since a set that is just that stands in no save's way (`inTheWay`). */
const GOES_BY: Partial<Record<View, readonly string[]>> = { date: ['date'], consent: ['consent'], private_questions: ['sensitive'], whom_to_meet: ['sensitive', 'looking_for'], birth: ['date', 'date of the details'], change_date: ['date'], photo: ['photos'], photos: ['photos'], profile: ['sensitive'], field_orientation: ['sensitive'], field_relationship_status: ['sensitive'], see_gender: ['sensitive', 'looking_for'], see_orientation: ['sensitive', 'looking_for'], see_looking_for: ['sensitive'], see_relationship_status: ['sensitive', 'looking_for'] };
/** What Glow offers of a thing that a page goes by: the version of a consent's present text, and of each of the four answers its list and whether people can be chosen by it (DM-152, CN3). */
const offers = (thing: string): string => `what Glow offers of ${thing}`;
/** All that Glow holds of what a page can go by, each as one text, and what it offers of that. What is not read is not here. A photo that has arrived and is then approved is no news. What became of the chart at step 5 is not in it. */
const glowHolds = (seen: Pick<Seen, 'held' | 'way'>): Readonly<Record<string, string>> => { const { age, birth, photos, catalog } = seen.held; return { ...Object.fromEntries(pointsOf(seen)), ...(age && { date: text(age.birth_date) }), ...(birth !== undefined && { 'date of the details': text(birth?.input.birth_date) }), ...(photos && { photos: text(photos.items.filter(({ state }) => state !== 'removed' && state !== 'removal_pending').map(({ asset_id, state }) => `${asset_id} ${state === 'upload_pending' || state === 'rejected' ? state : 'arrived'}`).sort()) }), ...(catalog && { [offers('consent')]: text(catalog.consents.onboarding.policy_version), [offers('sensitive')]: text(catalog.consents.sensitive_profile.policy_version), ...Object.fromEntries(FIELDS.map(field => [offers(field), text([catalog[field].values.map(({ id }) => id), catalog[field].narrowable])])) }) }; };
/** The same of one page: what it goes by, and what Glow offers of each of those things, whether the page goes by the answer itself, its own words, its switch or whom the member sees by it. */
export const goesBy = (view: View, seen: Pick<Seen, 'held' | 'way'>): Readonly<Record<string, string>> => { const of: readonly string[] = [...POINTS[view] ?? [], ...(SWITCHES[view as StepView] ?? []).map(field => `shown ${field}`), ...GOES_BY[view] ?? []], names = [...of, ...of.flatMap(name => ['consent', 'sensitive', ...FIELDS].filter(thing => name === thing || name.endsWith(` ${thing}`)).map(offers))]; return Object.fromEntries(Object.entries(glowHolds(seen)).filter(([name]) => names.includes(name))); };

export type Tick = 'agreed' | 'agreed_private';
const consentOf = ({ consent, sensitive }: Held, tick: Tick) => tick === 'agreed' ? consent : sensitive;
/** The ticks that are over: their own consent is held, or it was given or taken back since, also where its text is the same (D12; OC-7). */
const spent = ({ held, way: { typed, ticks } }: Seen): Tick[] => (['agreed', 'agreed_private'] as const).filter(tick => { const now = consentOf(held, tick); return typed[tick] !== undefined && !!now && ((now.state === 'accepted' && now.policy_version === typed[tick]) || (ticks?.[tick] !== undefined && now.version !== ticks[tick])); });
/** Whether the box is empty since that consent was taken back after it was ticked: then the page says so. */
export const emptied = ({ held, way: { typed, ticks } }: Pick<Seen, 'held' | 'way'>, tick: Tick): boolean => { const now = consentOf(held, tick); return typed[tick] === undefined && ticks?.[tick] !== undefined && now?.state === 'withdrawn' && now.version !== ticks[tick]; };

/** No photo of theirs has ever arrived, so the profile was never ready: the collection's version is 1 and that of every asset there ever was, and those that are here never got beyond their grant. */
const neverReady = (where: Where, { photos }: Held) => !where.signUpOver || (!!photos && photos.items.every(({ state }) => state === 'upload_pending') && photos.version === photos.items.reduce((sum, { version }) => sum + version, 1));
/**
 * What the server's answers change of it, each time that something new is held. "Once" (D11): the page that says that
 * the profile is ready stands when that comes in the run in which the person finished the steps, and not again once it has gone.
 * What was said of a press goes with its page (D5). Whatever the person does ends it first, so one that goes here has gone by itself: what it had named counts as shown no more, and is named again. Where "Change the date" closes, step 5 says it.
 * A line that says what Glow holds, or what the page lacks, is over once the app has read something else of that than as it was said: so is what it had named. What its press itself came to stays of it (`staysOf`); else a short line stands above the button, and nothing in the place of one that called something done (D5).
 */
export function follow(seen: Seen): Way {
  const way = followed(seen), { said } = way, page = pageOf({ ...seen, way });
  if (said?.until?.every(thing => seen.held[thing] !== undefined) || (said?.still && factOf(seen, said.still.of) !== said.still.was)) return { ...way, said: null };
  if (!said) return way;
  const now = glowHolds({ held: seen.held, way }), over = !said.still && !said.until && Object.entries(said.was ?? {}).some(([name, was]) => now[name] !== undefined && now[name] !== was), left = over ? staysOf(said.text) : said.text, goes = said.page !== page && STAYS_WITH[said.page] !== page;
  if (!goes && left === said.text) return said.page === page ? way : { ...way, said: { ...said, page } };
  return { ...way, said: goes || (left === null && said.kind === 'success') ? null : left === null ? { kind: said.kind, ...(said.holds && { holds: said.holds }), text: OWN.was_changed, page } : { ...said, page, text: left }, ...(said.news && { shown: unsaid(way.shown, said.news) }) };
}
/** The open sheet has lost its reason, by what Glow holds now: the profile does not show, the consent is taken back, or the photo is not the only one that shows. Then it closes by itself, and the page under it shows what holds; but not while its press runs (D13). */
function pointless({ where, held, way: { sheet, pressing } }: Seen): boolean {
  if (!sheet || pressing) return false;
  if (sheet === 'pause') return !!where && where.visibility !== 'visible';
  if (sheet === 'withdraw' || sheet === 'withdraw_private') { const now = held[sheet === 'withdraw' ? 'consent' : 'sensitive']; return !!now && now.state !== 'accepted'; }
  return !!held.photos && !onlyShown(held, sheet.remove);
}
function followed(told: Seen): Way {
  // While a press runs whose answer did not tell, the page says that Glow is checking. Taking the consent back closes its sheet then, since "Keep my consent" on it could be a false label by now (the interface standard, OC-6). Once the store can tell, nothing is in doubt.
  const { doing, pressing, doubt } = told.way, unclear = told.untold === true && told.way.unclear === true && pressing && doing !== undefined;
  const seen = unclear ? { ...told, way: { ...told.way, doubt: doing === 'pause' || doing === 'resume' ? 'pause' : 'consent', ...(doing === 'withdraw' && { sheet: null, ...onlyOpen(told.way, []) }) } as Way } : doubt && !told.untold && told.where && !pressing ? { ...told, way: { ...told.way, doubt: null } } : told;
  if (noReason(seen)) return followed({ ...seen, way: { ...seen.way, ...onlyOpen(seen.way, seen.way.opened!.slice(0, -1)) } });
  // What was said on the sheet goes with it.
  if (pointless(seen)) return followed({ ...seen, way: { ...seen.way, sheet: null, said: null } });
  const { where, held } = seen, shown = shownBy(seen), ticks = spent(seen), way = shown !== seen.way.shown || ticks.length > 0 ? { ...seen.way, ...(shown && { shown }), typed: without(seen.way.typed, ...ticks) } : seen.way;
  if (!where) return way;
  // A photo that did not finish and has been refused since, or is gone, does not stand there twice.
  if (way.unfinished && held.photos && !held.photos.items.some(({ asset_id, state }) => asset_id === way.unfinished && state === 'upload_pending')) return followed({ ...seen, way: { ...way, unfinished: undefined, typed: without(way.typed, 'photo') } });
  const ready = isReady(where), first = neverReady(where, held) ? 'waits' : way.first === 'waits' && ready ? 'shows' : way.first === 'shows' && !ready ? 'no' : way.first;
  const own = serversPage({ ...seen, where, way: { ...way, first } }), last = isStep(own) || own === 'waiting' ? own : null;
  // The sheet of step 5 goes with its page, and where it has nothing left to ask.
  const now = first === way.first && last === way.last ? way : { ...way, first, last }, page = pageOf({ ...seen, way: now });
  // The page that offers the rest asks the two private questions of whoever passed them over (OF-3).
  if (first === 'shows' && way.first !== 'shows') Object.assign(now, { asks_private: !PRIVATE_FIELDS.some(field => (held.fields?.[field].value_ids ?? []).some(value => value !== NOT_STATED)) });
  // "Change the date" closes with the last correction, and step 5 stands in its place: it does not open again by itself where that number cannot be read any more.
  if (now.at === 'change_date' && page === 'birth' && !now.opened?.length) return followed({ ...seen, way: { ...now, at: now.from ?? null, from: undefined } });
  // Whoever stands at their own page is at home there, for as long as the app runs.
  if (page === 'own' && !now.home && where.signUpOver) return { ...now, home: true, at: null, held: undefined };
  // So does the form of a page of which all is saved.
  const left = now.done && page !== now.done ? { ...now, done: undefined, typed: without(now.typed, ...FORMS[now.done]) } : now;
  // An earlier page has opened before the one where they stood: with something typed there, the way leads back to it, whether they had gone back to it or not (D5; DM-143). While it is not known where they are, that is the last page of the server's.
  const { at, check, typed } = left, stood = check || at === 'time_help' || at === 'change_date' ? 'birth' : at ?? (way.last === 'waiting' ? null : way.last), back = stood !== null && isStep(stood) && isBefore(page, stood) && !left.held?.includes(stood) && FORMS[stood].some(name => typed[name] !== undefined);
  return { ...left, ...(back && { held: hold(left, stood) }), ...(check && (page !== 'birth' || !asking({ held, way: left })) && { check: null }) };
}
