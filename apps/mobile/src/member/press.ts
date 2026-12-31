import { shownName } from '../areas/names.ts';
import type { SelectionResult } from '../media/picker-core.ts';
import { FIXTURE_MEDIA_POLICY, type MediaSelection } from '../media/policy.ts';
import type { Change, Slot } from './change.ts';
import { OWN, WORDS, wordsFor } from './copy.ts';
import { ALL, ASKS_AGAIN, birthClosed, changesLeft, correctionsLeft, FIELDS, isPrivate, live, NOT_STATED, onlyShown, PRIVATE_FIELDS, privateConsentHolds, type Field, type Held, type Thing } from './held.ts';
import type { Member as Store, PageMember as Member, Saves, SeenState, Trouble } from './member.ts';
import { whatIsMissing, whoSees } from './missing.ts';
import type { Outcome } from './outcome.ts';
import { heldSets, inTheWay, type InTheWay } from './show-me.ts';
import { ageOf, readAge, readDate, readTime, sayDate, sayMoment, sayTime } from './typed.ts';
import { after, answersFor, asAsked, askedPrivately, before, beside, emptied, fieldOf, formOf, FORMS, goesBy, hold, holding, inside, isBefore, isStep, leave, onlyOpen, opener, pageOf, returns, setOf, STAYS_WITH, SWITCHES, unasked, unsaid, unshown, wentBackTo, without, type Point, type Points, type Said, type Sheet, type StepView, type Tick, type Typed, type View, type Way, factOf, type Fact } from './way.ts';
export { birthClosed, changesLeft, correctionsLeft, whoSees };

/**
 * What each page shows of what is held and typed, and what each of its buttons does. No page decides more than this:
 * so Node's tests hold what goes out, and in which order (AC2's brief, AC2-B's checks). No page takes a second press
 * while one runs, and what a press came to is said on the page that it leaves the person on.
 */
type Private = typeof PRIVATE_FIELDS[number];
export const wrong = (text: string, at?: Said['at']): Said => ({ kind: 'error', text, ...(at && { at }) });
/** News that keeps its page until the person acts, though nothing on it is wrong (D17, 1). */
export const news = (text: string, at?: Said['at']): Said => ({ kind: 'information', text, holds: true, ...(at && { at }) });
export const none: Said | null = null;
/** `names` is what the words say of what Glow holds: it counts as shown once they are said, and only then (D5; DM-140, CA2). `beside`: they stand beside words of something else, so that only what the person was not shown so before is news. */
export type Named = Said & Readonly<{ names?: Points; beside?: boolean }>;
/** The kind of command that saves each of these. */
const savedBy = (point: string): Slot => point === 'name' || point === 'summary' ? 'profile' : point.startsWith('age ') || point === 'distance' ? 'filters' : /^(words|shown) /.test(point) ? point.slice(6) as Field : point === 'sensitive' ? 'sensitive_consent' : point.startsWith('set ') ? 'preferences' : point as Slot;
/** What each page saves, by the kinds of its commands. A lost one is over once the page has led on with all of it held as asked (D5); so is that of a consent ticked alone on the private page, held or not, where that page has lost its reason. */
const SAVES: Readonly<Record<StepView, readonly Slot[]>> = {
  date: ['adult_check'], consent: ['consent'], looking_for: ['looking_for'], about_you: ['profile', 'looking_for', 'gender'], private_questions: ['sensitive_consent', ...PRIVATE_FIELDS], whom_to_meet: ['filters', 'preferences'], birth: ['birth_input', 'adult_check'], area: ['area'], photo: [],
};
export const named = (member: Member, view: View, said: Said): Named => ({ ...said, names: beside(view, member.getSeen()), was: goesBy(view, member.getSeen()) });

/** One press. It takes its person once, at its start: `work` gets their saves, and no page has a save from anywhere else (D4). After a wait it goes on with the `of` of that start too. `work` gives what is to be said, or null for nothing. It is said on the page of the press. An error holds that page, and so does news that says so, also where the server's own page is a later one by then. Where one before it has opened meanwhile, that says by itself why it is there, and whatever stands unsaved here holds this one: nobody goes past something that was not saved without being told (`Way.held`), but on the private page whose reason has gone. */
export async function press(member: Member, work: (seen: SeenState, saves: Saves) => Promise<Named | null> | Named | null): Promise<void> {
  const { seen, saves } = (member as Store).begin(), { of } = seen.way, from = pageOf(seen), stays = STAYS_WITH[from] ?? from;
  // Whether the person went back to it is told by the page, and not by the mark, which can be left over from an earlier way back: another page would stand without it. An answer of step 2 that waits has step 3 stand for the app's own reason, and says nothing of that.
  const went = seen.way.at !== null && pageOf({ ...seen, way: { ...seen.way, at: null, held: [], check: null, looking_for: null } }) !== from;
  if (seen.way.pressing) return;
  const own = inside(seen.way);
  member.note(of, { pressing: true, asks: false, said: null, unclear: false });
  let said: Named | null = wrong(OWN.fault);
  try { said = await work(seen, saves); }
  finally {
    const { way } = member.getSeen(), unsaved = !own && isStep(stays) && (holding(said) || (isBefore(pageOf(member.getSeen()), stays) && FORMS[stays].some(name => way.typed[name] !== undefined) && left(stays, member.getSeen())));
    if (unsaved) member.note(of, { held: hold(way, stays), ...(!went && { at: null, from: undefined }), ...(from === 'change_date' && { dated: true }) });
    const now = member.getSeen(), page = pageOf(now);
    // The private page went with its reason while the press ran: the page that took its place says what came of it (D11).
    const { names, beside: other, ...words } = said ?? {}, fresh = Object.entries(names ?? {}).filter(([point, held]) => !other || now.way.shown?.[point as Point] !== held).map(([point]) => point), stands = page === from || page === stays || page === said?.on || (from === 'private_questions' && askedPrivately(now).length === 0);
    member.note(of, { pressing: false, doing: undefined, removing: undefined, said: said && stands ? { was: goesBy(page, now), ...words as Said, page, id: ++said_, ...(names && { news: fresh }) } : null, ...(names && { shown: stands ? { ...now.way.shown, ...names } : unsaid(now.way.shown, fresh) }), ...(stands && page !== from && page !== stays && !own && isStep(page) && holding(said) && { held: hold(now.way, page) }) });
    // A lost command for any of them is over too. A lost consent is over by being named only under its own sheet, by a newer one that is named there. Anywhere else it stays the command that it was, and is never given anew by itself.
    if (names && stands) member.over(of, ...Object.keys(names).map(savedBy));
  }
}
let said_ = 0;
/** The app asks where the person is, or reads something: from here on the press only asks (D5). */
export const ask = <Read>(member: Member, of: object, read: () => Promise<Read>): Promise<Read> => { member.note(of, { asks: true }); return read(); };
/** Whether these are sure, read again where one is in doubt. A press that goes on from there can save. */
export const sure = async (member: Member, of: object, ...things: readonly Thing[]): Promise<boolean> => { if (!member.doubts(...things)) return true; const read = await ask(member, of, () => member.sure(...things)); if (read) member.note(of, { asks: false }); return read; };
/** After these the store has read nothing of the thing itself, or could not, also where nothing was sent: so a line that says what still holds, or that another phone has done the same, needs a reading of this press first (D13). */
export const nothingRead = ({ kind }: Outcome): boolean => kind === 'unread' || kind === 'unavailable' || kind === 'invalid' || kind === 'limit' || kind === 'fault';
/** What the page's own button says while a press runs. */
export const busy = ({ way }: Pick<SeenState, 'way'>): string => way.asks ? WORDS.checking : WORDS.saving;

export const type = (member: Member, { way }: SeenState, typed: Typed, more: Partial<Omit<Way, 'of'>> = {}) => { const now = member.getSeen().way; member.note(way.of, { typed: { ...now.typed, ...typed }, ...more }); };
/** A field changes, and what was said of the last press is over. While one runs nothing changes. */
export function edit(member: Member, typed: Typed): void { const seen = member.getSeen(); if (!seen.way.pressing) type(member, seen, typed, { said: null, done: undefined }); }
/**
 * The one way on from a page, for every press: `saved` by it just now, `held` as the page shows it already, `kept` where nothing on it can be saved, or `passed` over. The
 * server's own page leads to its next one, and a page that the person went back to leads one page on. Where the page would stay, the app
 * asks the server where the person is, also where it holds an answer: an older one can still ask for what is held by now. Right after a
 * save that has been asked, and has just failed if the app does not know. If it fails the page says so, and keeps what was typed (D5;
 * the interface standard, SU-5). `more` is what else is remembered once the page leads on.
 */
/** Back to the page that opened this one, from the member's own page on. What was typed here is forgotten: each page opens as Glow holds it (D17). */
export const closes = (member: Member, of: object, more: Partial<Omit<Way, 'of' | 'typed' | 'opened'>> = {}) => { const { way } = member.getSeen(), { opened = [] } = way, { opened: stay, typed } = onlyOpen(way, opened.slice(0, -1)); member.note(of, { sheet: null, done: undefined, check: null, ...more, opened: stay, typed }); };
/** A page that a row or a button of the member's own page opens, or one of a page that opened from there. */
export function openPage(member: Member, view: View): void {
  const { way } = member.getSeen(), { opened = [] } = way;
  if (way.pressing || !(way.home || opened.length > 0 || pageOf(member.getSeen()) === 'ready')) return;
  // The two private fields, and whom they see by them, open only with their consent: where that is not held for the present text its page comes first, and leads on to the one that they came for (D12, D17).
  const about = fieldOf(view) ?? setOf(view), first = about !== null && isPrivate(about) && !privateConsentHolds(member.getSeen().held), opens: View = first ? 'private_consent' : view;
  const tick = opens === 'your_consent' ? { ticks: { ...way.ticks, agreed: undefined } } : opens === 'private_consent' ? { ticks: { ...way.ticks, agreed_private: undefined } } : {};
  member.note(way.of, { opened: [...opened, opens], then: first ? view : undefined, typed: without(way.typed, ...formOf(view), ...formOf(opens)), said: null, done: undefined, sheet: null, ...tick } as Partial<Way>);
}
/** A page that has to come first opens over this one, from the member's own page on: what stands typed here is there when it leads back. In sign-up that page opens by the server's answer. */
export const comesFirst = (member: Member, of: object, view: 'your_consent' | 'date' | 'private_consent'): null => { const { way } = member.getSeen(), { opened = [] } = way; member.note(of, { opened: [...opened, view], check: null, ...(view !== 'date' && { ticks: { ...way.ticks, [view === 'your_consent' ? 'agreed' : 'agreed_private']: undefined } as Way['ticks'] & object }) }); return null; };
/** To their own page from the page that waits. They stay there, and the page that comes once does not come over it: its rows are there. */
export const goHome = (member: Member): void => { const { way } = member.getSeen(); if (!way.pressing) member.note(way.of, { home: true, first: 'no', at: null, held: [], opened: [], said: null }); };
async function leadOn(member: Member, of: object, view: StepView, how: 'saved' | 'held' | 'passed' | 'kept', more: Partial<Omit<Way, 'of' | 'typed'>> = {}): Promise<Said | null> {
  if (inside(member.getSeen().way)) { if (how === 'saved' || how === 'held') member.over(of, ...SAVES[view]); closes(member, of); return none; }
  const next = () => { const seen = member.getSeen(), way = { ...seen.way, ...more, held: leave(seen.way, view).filter(each => keeps(member, each)) }, opened = opener(view, seen), to = opened ? returns({ ...seen, way }, opened) : { at: wentBackTo(way) !== null && pageOf(seen) === view ? after(view, { ...seen, way }) : null, from: undefined }; return { to, held: way.held, page: pageOf({ ...seen, way: { ...way, ...to } }) }; };
  if (how === 'saved' || how === 'held') { member.over(of, ...SAVES[view]); member.note(of, { ...more, done: view }); }
  if (next().page === view && ((how === 'saved' && !member.getSeen().where) || await ask(member, of, () => member.askNow()) !== 'read') && next().page === view) {
    if (how === 'passed' || how === 'kept') return wrong(OWN.not_next);
    // An earlier error has held the page. With all of it saved nothing does any more, and it moves on by itself once the app can read where to.
    const { to, held } = next(); member.note(of, { ...to, held });
    return { kind: 'success', text: OWN.saved_on };
  }
  const { to, held } = next(); member.note(of, { ...more, typed: without(member.getSeen().way.typed, ...FORMS[view]), done: undefined, ...to, held, ...(view === 'birth' && { dated: false }) });
  // Glow has asked for the consent once more, since it was taken back: the page says so.
  return view === 'consent' && pageOf(member.getSeen()) === view ? takenBack(member, 'agreed') : none;
}
/** A press of a page's own button. Once all of the page is saved it only leads on. */
const onward = (member: Member, view: StepView, work: (seen: SeenState, saves: Saves) => Promise<Named | null> | Named | null): Promise<void> => press(member, (seen, saves) => seen.way.done === view ? leadOn(member, seen.way.of, view, 'held') : work(seen, saves));
/** That button as the page has it. Where something that the page shows is not there, since it could not be read, the button reads it, and the person sees it before anything is sent. */
export const pressOn = (member: Member, view: View, own: (member: Member) => Promise<void>): Promise<void> => {
  const { held, way } = member.getSeen();
  return lacks(view, held) && way.done !== view ? press(member, async before => { await ask(member, way.of, () => member.read(...(SHOWS[view] ?? []).filter(thing => held[thing] === undefined))); return (view === 'private_questions' ? await replaced(member, before) : none) ?? none; }) : own(member);
};
/** "Back", and Android's own button on such a page. False where there is no page before, and then that button leaves the app. */
export function back(member: Member): boolean {
  const seen = member.getSeen(), from = pageOf(seen), opened = opener(from, seen), to = opened ?? before(from, seen);
  // Nothing on a page moves while it saves (SU-5).
  if (seen.way.pressing) return true;
  // A sheet is over the page.
  if (seen.way.sheet) { closeSheet(member); return true; }
  if (seen.way.check) { keepEditing(member); return true; }
  if (seen.way.opened?.length) { closes(member, seen.way.of, { said: null, then: undefined }); return true; }
  if (seen.way.home) return false;
  if (!to) return false;
  member.note(seen.way.of, { ...(opened ? returns(seen, opened) : { at: to, from: undefined }), held: leave(seen.way, from), said: null, done: undefined, ...(from === 'birth' && { dated: false }) });
  return true;
}
/** To a page that a page of step 5 opens. */
export function open(member: Member, at: 'change_date' | 'time_help'): void { const { way } = member.getSeen(); if (inside(way)) openPage(member, at); else if (!way.pressing) member.note(way.of, { at, from: way.at === at ? way.from : way.at as StepView | null, said: null, done: undefined }); }

/**
 * After an answer that did not tell, what the page takes for held can be older than what Glow holds (D5). So before a press goes on, or
 * says something, because of what is held, that is read again. What is to be said if it could not be read, or if Glow holds something
 * else than it did and than is asked for; null where the press can go by what is held now. With nothing in doubt nothing is asked.
 */
export async function unsettled(member: Member, view: StepView, things: readonly Thing[], stands: (held: Held) => readonly (readonly [held: unknown, asked: unknown])[], holds: () => readonly string[] | Promise<readonly string[]>, more = () => ''): Promise<Named | null> {
  if (!member.doubts(...things)) return none;
  const { held, way: { of } } = member.getSeen(), was = stands(held);
  if (!await sure(member, of, ...things)) return wrong(OWN.unread);
  const same = (one: unknown, two: unknown) => JSON.stringify(one ?? null) === JSON.stringify(two ?? null);
  return stands(member.getSeen().held).every(([now, asked], at) => same(now, was[at]![0]) || same(now, asked)) ? none : named(member, view, wrong(`${OWN.changed}${nowHolds(await holds())}${more()}`));
}
export const nowHolds = (held: readonly string[]): string => held.length > 0 ? ` ${OWN.now_holds(held.join(', '))}` : '';
/** The labels of these choices, also of one that is no longer offered. */
export const labelsOf = (catalog: Held['catalog'], field: Field, ids: readonly string[]): string => { const list = catalog?.[field], all = [...list?.values ?? [], ...list?.retired_values ?? []]; return ids.map(id => all.find(value => value.id === id)?.label ?? '').filter(Boolean).join(', '); };

// -- What a page needs ---------------------------------------------------------------------------

const SETS_NEED: readonly Thing[] = ['preferences', 'filters', 'fields', 'sensitive', 'catalog'];
/** What each page shows, and so reads before it shows it. */
export const SHOWS: Readonly<Partial<Record<View, readonly Thing[]>>> = {
  date: ['age', 'limits'], under_18: ['age', 'limits'], consent: ['consent', 'catalog'], looking_for: ['catalog', 'fields'], about_you: ['profile', 'fields', 'catalog', 'limits'], private_questions: ['sensitive', 'catalog', 'fields', 'limits'],
  whom_to_meet: ['preferences', 'filters', 'sensitive', 'catalog', 'fields'], birth: ['age', 'birth', 'limits'], change_date: ['age', 'limits'], area: ['area'], photo: ['photos'], photos: ['photos'], your_consent: ['consent', 'catalog'],
  profile: ['profile', 'fields', 'catalog', 'area'], name: ['profile'], words: ['profile'], private_consent: ['sensitive', 'catalog', 'limits'], field_gender: ['fields', 'catalog', 'limits'], field_orientation: ['fields', 'catalog', 'limits', 'sensitive'], field_relationship_status: ['fields', 'catalog', 'limits', 'sensitive'], field_looking_for: ['fields', 'catalog'],
  preferences: SETS_NEED, see_gender: SETS_NEED, see_orientation: SETS_NEED, see_looking_for: SETS_NEED, see_relationship_status: SETS_NEED, see_ages: ['filters', 'catalog'], see_distance: ['filters', 'catalog'],
};
/** The number of corrections and of changes left holds no page back (D10; DM-138): it is said that it is not known. Nor does the text of a consent that is held: it can be taken back without (D17, 4). */
export const lacks = (view: View, held: Held): boolean => (SHOWS[view] ?? []).some(thing => thing !== 'limits' && held[thing] === undefined && !(view === 'your_consent' && thing === 'catalog' && held.consent?.state === 'accepted'));

// -- Step 1 --------------------------------------------------------------------------------------

/** How a date stands under its field: said back in words, with the age that it makes. */
export function dateLine(typed: string | undefined, now: number): { text: string; wrong: boolean } | null {
  const read = readDate(typed ?? '');
  if (read.kind !== 'read') return read.kind === 'no_such' ? { text: OWN.no_such_date, wrong: true } : null;
  const age = ageOf(read.value, now), date = OWN.says_date(sayDate(read.value));
  return age === null ? { text: `${date} ${WORDS.not_come}`, wrong: true } : { text: `${date} ${WORDS.makes(age)}`, wrong: false };
}
const DATE_WRONG = { nothing: OWN.date_missing, unclear: OWN.date_unclear, no_such: OWN.no_such_date } as const;

/** Back to step 5 from "Change the date", whose field is empty again. */
const toStep5 = (member: Member, of: object, forget: 'date' | 'new_date') => { if (inside(member.getSeen().way)) closes(member, of); else member.note(of, { typed: without(member.getSeen().way.typed, forget), ...returns(member.getSeen(), 'birth') }); };
/** Another page in the place of the open one, over the one that opened it. */
const instead = (member: Member, of: object, view: View) => { closes(member, of); const { opened = [] } = member.getSeen().way; member.note(of, { opened: [...opened, view], said: null }); };
async function giveDate(member: Member, seen: SeenState, { save }: Saves, typed: string | undefined, forget: 'date' | 'new_date', view: 'date' | 'birth'): Promise<Said | null> {
  const read = readDate(typed ?? ''), { of } = seen.way;
  if (read.kind !== 'read') return wrong(DATE_WRONG[read.kind], 'date');
  if (seen.held.age?.birth_date === read.value) {
    if (!await sure(member, of, 'age')) return wrong(OWN.unread);
    const held = member.getSeen().held.age?.birth_date;
    if (held === read.value) return wrong(OWN.same_date, 'date');
    // An earlier press has changed it after all, or somebody else has: step 5 has the date that is held now, as text.
    if (held) { toStep5(member, of, forget); return wrong(OWN.date_changed(sayDate(held))); }
  }
  const outcome = await save({ do: 'adult_check', birth_date: read.value });
  const now = member.getSeen().held.age?.birth_date;
  // What is held by now tells more than an answer that was lost.
  switch (now === read.value ? 'saved' : outcome.kind) {
    case 'signed_out': return none;
    // After another date the details are asked for once more, on step 5's own page.
    case 'saved': if (view === 'date') return leadOn(member, of, view, 'saved'); toStep5(member, of, forget); return none;
    // Glow did not keep the date, and neither does the app: the way back leads to an empty form (D9).
    case 'not_allowed': if (inside(member.getSeen().way)) instead(member, of, 'under_18'); else member.note(of, { typed: without(member.getSeen().way.typed, forget), at: 'under_18', from: undefined }); return none;
    case 'invalid': return wrong(wordsFor(outcome as Unsaved), 'date');
    case 'limit': return wrong(OWN.limit);
    // Step 5 has the date that is held now, as text. A second press would take another correction.
    case 'changed': if (view === 'birth' && now) { toStep5(member, of, forget); return wrong(OWN.date_changed(sayDate(now))); }
    // falls through
    default: return wrong(wordsFor(outcome as Unsaved));
  }
}
type Unsaved = Parameters<typeof wordsFor>[0];
export const pressDate = (member: Member) => onward(member, 'date', async (seen, saves) => {
  if (!seen.held.age?.birth_date) return giveDate(member, seen, saves, seen.way.typed.date, 'date', 'date');
  const date = (held: Held) => held.age?.birth_date;
  return await unsettled(member, 'date', ['age'], held => [[date(held), date(seen.held)]], () => { const now = date(member.getSeen().held); return now ? [sayDate(now)] : []; }) ?? leadOn(member, seen.way.of, 'date', 'held');
});
/** From the page after a date under 18, back to an empty form. */
export const enterAgain = (member: Member) => { const { way } = member.getSeen(); if (inside(way)) instead(member, way.of, 'date'); else member.note(way.of, { at: null, from: undefined, held: leave(way, 'date'), said: null, typed: without(way.typed, 'date', 'new_date') }); };
// To be told that Glow has that date already is no save.
export const pressNewDate = (member: Member) => press(member, async (seen, saves) => { const said = await giveDate(member, seen, saves, seen.way.typed.new_date, 'new_date', 'birth'); return said?.text === OWN.same_date ? said : closedSaid(member, seen.way.of, said); });

/** The box holds for the text that stood there when it was ticked. */
export const agreed = ({ held: { catalog }, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => !!catalog && typed.agreed === catalog.consents.onboarding.policy_version;
export const consentHeld = ({ consent, catalog }: Held): boolean => consent?.state === 'accepted' && consent.policy_version === catalog?.consents.onboarding.policy_version;
/** Whether the app holds that consent as given, and cannot tell whether Glow still does: it, or its text, could not be read, or a change of it had no answer that told. Then its page says so in the place of "You have agreed to this.", and it can be taken back all the same (D17, 4). */
export const cannotTell = (member: Pick<Member, 'getSeen' | 'failed' | 'doubts'>, thing: 'consent' | 'sensitive'): boolean => { const { held } = member.getSeen(); return (thing === 'consent' ? consentHeld(held) : privateConsentHolds(held)) && (member.failed(thing, 'catalog') || member.doubts(thing)); };
/** Another text stands there than the one that was accepted, or than the one that the box was ticked for. */
export const newText = ({ held: { consent, catalog }, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => { const now = catalog?.consents.onboarding.policy_version; return (consent?.state === 'accepted' && consent.policy_version !== now) || (typed.agreed !== undefined && typed.agreed !== now); };
/** The box is ticked for this text, and for the consent as it stands now; or it is emptied, and then nothing is said of it. */
function ticks(member: Member, name: Tick, on: boolean): void {
  const seen = member.getSeen(), { held: { consent, sensitive, catalog }, way } = seen, now = name === 'agreed' ? consent : sensitive;
  if (!way.pressing) type(member, seen, { [name]: on ? catalog?.consents[name === 'agreed' ? 'onboarding' : 'sensitive_profile'].policy_version : undefined }, { said: null, done: undefined, ticks: { ...way.ticks, [name]: on ? now?.version : undefined } });
}
/** Why a box is empty that the person had ticked, or null (OC-7). */
export const takenBack = (member: Member, name: Tick): Said | null => emptied(member.getSeen(), name) ? news(WORDS.consent_emptied, 'agree') : none;
export const tick = (member: Member) => ticks(member, 'agreed', !agreed(member.getSeen()));
export const pressConsent = (member: Member) => onward(member, 'consent', (seen, saves) => giveConsent(member, seen, saves));
async function giveConsent(member: Member, seen: SeenState, { save }: Saves): Promise<Said | null> {
  const { way: { of, typed }, held } = seen;
  // One that could not be read is read first: Glow can hold it by now, and then nothing is given again.
  const unread = (['consent', 'catalog'] as const).filter(thing => held[thing] === undefined);
  if (unread.length > 0) { if (await ask(member, of, () => member.read(...unread)) !== 'read') return wrong(OWN.unread); member.note(of, { asks: false }); }
  if (consentHeld(held) || !agreed(seen)) { const said = await unsettled(member, 'consent', ['consent'], now => [[consentHeld(now), consentHeld(held)]], () => []); if (said) return said; }
  if (consentHeld(member.getSeen().held)) return leadOn(member, of, 'consent', 'held');
  if (!agreed(seen)) return wrong(WORDS.consent_missing, 'agree');
  if (!agreed(member.getSeen())) return takenBack(member, 'agreed') ?? wrong(WORDS.consent_missing, 'agree');
  // The tick can go while the save waits for its turn, so it is looked at then (D12).
  const outcome = await save({ do: 'consent', decision: 'accepted', policy_version: typed.agreed! }, () => agreed(member.getSeen()) ? null : { kind: 'changed', gone: [] });
  if (outcome.kind === 'signed_out') return none;
  // The page itself says that the text is a new one.
  return outcome.kind === 'saved' || consentHeld(member.getSeen().held) ? leadOn(member, of, 'consent', 'saved') : takenBack(member, 'agreed') ?? wrong(outcome.kind === 'unknown' && inside(seen.way) ? WORDS.saved_unknown : wordsFor(outcome), outcome.kind === 'new_text' ? 'agree' : undefined);
}

// -- Step 2 --------------------------------------------------------------------------------------

/** The main answer that is held: one that the catalog still gives at sign-up. */
const mainAnswer = ({ fields, catalog }: Held): string | null => fields?.looking_for.value_ids.find(id => catalog?.looking_for_answers.some(answer => answer.id === id)) ?? null;
export function chosenAnswer(seen: Pick<SeenState, 'held' | 'way'>): string | null {
  const { held, way } = seen, offered = (id: string | null | undefined) => id && held.catalog?.looking_for_answers.some(answer => answer.id === id) ? id : null;
  return offered(way.typed.looking_for) ?? offered(way.looking_for) ?? mainAnswer(held);
}
/** Whether an answer that the person gave is no longer among those that Glow offers. */
export const answerGone = ({ held: { catalog }, way }: Pick<SeenState, 'held' | 'way'>): boolean => { const last = way.typed.looking_for ?? way.looking_for; return !!catalog && typeof last === 'string' && !catalog.looking_for_answers.some(({ id }) => id === last); };
/** Nothing is sent: the answer waits for step 3 (D11). */
export const pressLookingFor = (member: Member) => onward(member, 'looking_for', async seen => {
  const answer = chosenAnswer(seen);
  if (answer === null) return wrong(answerGone(seen) ? OWN.gone : WORDS.nothing_chosen);
  const holds = () => holdsFor(member.getSeen().held, ['looking_for']), said = answer === mainAnswer(seen.held) ? await unsettled(member, 'looking_for', ['fields'], held => [[mainAnswer(held), answer]], holds) : unshown('looking_for', seen) ? named(member, 'looking_for', wrong(`${OWN.changed}${nowHolds(holds())}`)) : none;
  if (said) return said;
  const held = answer === mainAnswer(member.getSeen().held);
  if (held) member.over(seen.way.of, ...SAVES.looking_for);
  return leadOn(member, seen.way.of, 'looking_for', 'passed', { looking_for: held ? null : answer });
});
/** What Glow holds of these fields, in words. */
const holdsFor = ({ fields, catalog }: Held, names: readonly Field[]): string[] => names.map(name => labelsOf(catalog, name, fields?.[name].value_ids ?? [])).filter(Boolean);

// -- Step 3 --------------------------------------------------------------------------------------

export const chosenName = ({ held, way }: Pick<SeenState, 'held' | 'way'>): string => way.typed.name ?? held.profile?.display_name ?? '';
/** What was typed, or what is held. With no change left it is what is held, so that what else the page saves can go on. */
export const chosenGender = ({ held, way }: Pick<SeenState, 'held' | 'way'>): readonly string[] => live(held, 'gender', (changesLeft(held, 'gender').until === null ? way.typed.gender : undefined) ?? held.fields?.gender.value_ids ?? []);
/**
 * A choice of the person's that Glow stopped offering while its page was open. It is taken off the page, which then names it (D5): what is
 * still offered of it stays, and with nothing left what Glow holds stands there again, never as an answer that the person took back.
 */
function dropGone(member: Member, of: object, name: 'gender' | 'genders' | Private): boolean {
  const { held, way: { typed } } = member.getSeen(), chosen = typed[name], left = chosen?.filter(id => id === ALL || live(held, name === 'genders' ? 'gender' : name, [id]).length > 0);
  if (!held.catalog || !chosen || !left || left.length === chosen.length) return false;
  member.note(of, { typed: left.length > 0 ? { ...typed, [name]: left } : without(typed, name) });
  return true;
}
/** What the same press saved before the change that failed (DM-138, BY4). */
const savedAlready = (done: readonly Change[]): string => {
  const parts = done.map(change => OWN.parts[(change.do === 'profile_field' ? change.field : change.do) as keyof typeof OWN.parts]);
  return parts.length === 0 ? '' : ` ${OWN.saved_already(parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]!)}`;
};
/** Which answers the page says to show, by what is held: a press hands that over with them, as it does the text of the consent that was ticked (D12). */
const shownOn = (view: 'about_you' | 'private_questions', { fields }: Held) => SWITCHES[view]!.filter(field => fields?.[field].shown);
/** A sentence for each switch that is another by now than the page had it as its button was pressed. */
const switched = (view: 'about_you' | 'private_questions', was: Held, now: Held): string => !now.fields ? '' : SWITCHES[view]!.filter(field => shownOn(view, was).includes(field) !== shownOn(view, now).includes(field)).map(field => ` ${OWN.switched(WORDS[field], shownOn(view, now).includes(field))}`).join('');
export const NEXT = (outcome: Outcome) => outcome.kind === 'limit' && outcome.next ? ` ${WORDS.again_from(sayMoment(outcome.next))}` : '';

/** How a page of which all is saved leads on: a press that found each thing held as it is asked for has sent nothing, and so has asked nothing by itself either. */
const sentBy = ({ kind }: Outcome, done: readonly Change[]): 'saved' | 'held' => kind === 'saved' && done.length === 0 ? 'held' : 'saved';
/** Whether what is held says what came of a press: after `unread` it is older than the press (DM-139, BZ4). */
const tells = ({ kind }: Outcome): boolean => kind !== 'unread';
/** Whether nothing has told what came of it: Glow can have taken it, or take it still. */
const untold = (outcome?: Outcome): boolean => ['unknown', 'unavailable', 'fault'].includes(outcome?.kind ?? '');
/** Whether these fields are held as they were asked for, so that a lost answer needs no words. */
const same = ({ profile, fields }: Held, asked: Partial<Record<Field, readonly string[]>> & { profile?: string }): boolean => (asked.profile === undefined || asked.profile === profile?.display_name) && FIELDS.every(field => asked[field] === undefined || JSON.stringify(asked[field]) === JSON.stringify(fields?.[field].value_ids));
export const pressAboutYou = (member: Member) => onward(member, 'about_you', async (seen, { saveAboutYou }) => {
  const { of } = seen.way, name = chosenName(seen).trim(), gender = chosenGender(seen), looking_for = answersFor(seen), done: Change[] = [];
  if (!name) return wrong(OWN.name_missing, 'name');
  if ([...name].length > 80) return wrong(OWN.name_long, 'name');
  if (dropGone(member, of, 'gender')) return wrong(OWN.gone, 'gender');
  if (gender.length === 0) return wrong(seen.held.fields?.gender.choose_again ? OWN.choose_again : OWN.no_gender_of_yours, 'gender');
  /** What Glow holds of the three where it is something else than is asked for. */
  const holds = (): string[] => { const { held } = member.getSeen(), now = held.profile?.display_name, theirs = ([['looking_for', looking_for], ['gender', gender]] as const).filter(([field, asked]) => held.fields?.[field].value_ids.join() !== asked.join()); return [...(now && now !== name ? [now] : []), ...holdsFor(held, theirs.map(([field]) => field))]; };
  const outcome = await saveAboutYou({ display_name: name, looking_for, gender, shows: shownOn('about_you', seen.held) }, change => { done.push(change); });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || (tells(outcome) && same(member.getSeen().held, { profile: name, looking_for, gender }))) return leadOn(member, of, 'about_you', sentBy(outcome, done), { looking_for: null });
  dropGone(member, of, 'gender');
  return outcome.kind === 'changed' ? named(member, 'about_you', wrong(`${wordsFor(outcome)}${nowHolds(holds())}${switched('about_you', seen.held, member.getSeen().held)}${savedAlready(done)}`)) : wrong(`${wordsFor(outcome)}${NEXT(outcome)}${savedAlready(done)}`);
});

/** The answer that stands beside a private question: what was chosen now, or else what is held, also where Glow offers that to nobody anew. Null for one that is open. */
export function privateAnswer({ held, way }: Pick<SeenState, 'held' | 'way'>, field: Private): readonly string[] | null {
  const chosen = changesLeft(held, field).until === null ? way.typed[field] : undefined, values = chosen === undefined ? (held.fields?.[field].value_ids ?? []).filter(value => value !== NOT_STATED) : live(held, field, chosen ?? []);
  return values.length > 0 ? values : null;
}
/** What the page of the two says first: which of the answers show on the profile, by their switches as Glow holds them, and neither while those are not read (D12). Before the profile there are none, and nothing shows. */
export const privateText = (held: Held): string => { const [one, two] = shownOn('private_questions', held); return held.fields === undefined ? OWN.shows_unread : !one ? WORDS.private_text : two ? OWN.both_show : OWN.one_shows(WORDS[one], WORDS[PRIVATE_FIELDS.find(field => field !== one)!]); };
/** The row of a question: its answer, beside it that it shows, while it does, and with no change left the day of the next. */
export function privateRow(seen: Pick<SeenState, 'held' | 'way'>, field: Private): string {
  const { held } = seen, answer = privateAnswer(seen, field), { until } = changesLeft(held, field), more = [...(answer && held.fields?.[field].shown ? [WORDS.name_shows] : []), ...(until ? [WORDS.again_from(sayMoment(until))] : [])];
  return `${answer ? labelsOf(held.catalog, field, answer) : WORDS.not_answered}${more.length > 0 ? `. ${more.join(' ')}` : ''}`;
}
/** What Glow holds of a private answer, in words, where the page shows another one in its place. */
const privateNow = (seen: Pick<SeenState, 'held' | 'way'>, field: Private): string[] => {
  const held = seen.held.fields?.[field].value_ids ?? [NOT_STATED];
  return JSON.stringify(privateAnswer(seen, field) ?? [NOT_STATED]) === JSON.stringify(held) ? [] : [`${WORDS[field]}: ${labelsOf(seen.held.catalog, field, held) || WORDS.not_answered}`];
};
/** The box of the second consent: ticked for this very text, or given for it before. */
export const agreedPrivately = ({ held, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => privateConsentHolds(held) || (!!held.catalog && typed.agreed_private === held.catalog.consents.sensitive_profile.policy_version);
/** A tick that has a consent go out: it stands for a text that is not held yet, beside an answer. */
const givesAnew = (seen: Pick<SeenState, 'held' | 'way'>): boolean => !privateConsentHolds(seen.held) && agreedPrivately(seen) && PRIVATE_FIELDS.some(field => privateAnswer(seen, field) !== null);
export const tickPrivate = (member: Member) => ticks(member, 'agreed_private', !agreedPrivately(member.getSeen()));
export const newPrivateText = ({ held: { sensitive, catalog }, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => { const now = catalog?.consents.sensitive_profile.policy_version; return (sensitive?.state === 'accepted' && sensitive.policy_version !== now) || (typed.agreed_private !== undefined && typed.agreed_private !== now); };
/** The sheet of a question opens: what of Glow's answer the person was shown by then. The sheet keeps this until it closes, since what the app reads under it is not shown (D5). */
export const openQuestion = ({ way }: Pick<SeenState, 'way'>, field: Private): string | undefined => way.shown?.[field];
/** An answer from the sheet, or null for one that is left open. A newer one of Glow's that was read under it is named by the press. */
export function keepAnswer(member: Member, field: Private, answer: readonly string[] | null, opened: string | undefined): void { const seen = member.getSeen(); if (!seen.way.pressing) type(member, seen, { [field]: answer }, { said: null, done: undefined, shown: { ...seen.way.shown, [field]: opened } }); }
/** Nothing goes out, whatever was ticked or chosen, and it is forgotten (the standard, 4.2). */
export const skipPrivate = (member: Member) => press(member, ({ way }) => leadOn(member, way.of, 'private_questions', 'passed', { passed: true }));
/**
 * While a press ran on the page of the two, also one that only read, it can have lost its reason. Then the next page on the path stands there and asks for nothing: it says that the last answer was not saved, or that this is not known yet, what they are looking for now, and what is saved already (D11; the interface standard, 4.2).
 * It goes by the answers that stood typed as the button was pressed, and by what Glow holds after the last reading: with each of them held as it was asked for, however that came to light, it says nothing, and this is null (D5). Undefined where the page keeps its reason.
 */
async function replaced(member: Member, { held: was, way: { of, typed } }: SeenState, saved: readonly Change[] = [], outcome?: Outcome): Promise<Named | null | undefined> {
  const gone = () => { const seen = member.getSeen(); return seen.way.of === of && !!seen.held.catalog && unasked('private_questions', seen); };
  // While it is not known where they are, a page can stand there that shows no line.
  if (gone() && !member.getSeen().where) await ask(member, of, () => member.askNow());
  if (!gone()) return undefined;
  const { held } = member.getSeen(), stated = (values: readonly string[] | null | undefined) => JSON.stringify(values?.length ? values : [NOT_STATED]);
  if (PRIVATE_FIELDS.every(field => typed[field] === undefined || changesLeft(was, field).until !== null || stated(typed[field]) === stated(held.fields?.[field].value_ids))) return none;
  return named(member, 'looking_for', news(`${untold(outcome) || member.doubts('fields', 'sensitive') ? WORDS.last_unknown : WORDS.last_not_saved} ${WORDS.looking_now(holdsFor(held, ['looking_for']).join(', '))}${savedAlready(saved)}`));
}
export const pressPrivate = (member: Member) => onward(member, 'private_questions', async (before, { savePrivateAnswers }) => {
  const { of } = before.way;
  const asked = (field: Private) => before.way.typed[field] === undefined ? before.held.fields?.[field].value_ids : before.way.typed[field] ?? [NOT_STATED];
  const holds = () => PRIVATE_FIELDS.flatMap(field => privateNow(member.getSeen(), field)), turned = () => switched('private_questions', before.held, member.getSeen().held), said = await unsettled(member, 'private_questions', ['sensitive', 'fields'], now => [[privateConsentHolds(now), agreedPrivately(before)], ...PRIVATE_FIELDS.map(field => [now.fields?.[field].value_ids, asked(field)] as const)], holds, turned);
  // To lead on the app can read too, and find the reason gone by that.
  const leadsOn = async (how: 'saved' | 'held' | 'passed') => { member.over(of, ...SAVES.private_questions); return await leadOn(member, of, 'private_questions', how, { passed: true }) ?? await replaced(member, before) ?? none; };
  const first = await replaced(member, before);
  if (first !== undefined) return first ?? leadsOn('passed');
  if (said) return said;
  if (PRIVATE_FIELDS.map(field => dropGone(member, of, field)).includes(true)) return wrong(OWN.gone);
  const seen = member.getSeen(), { held, way } = seen, answers: Partial<Record<Private, readonly string[]>> = {}, done: Change[] = [];
  for (const field of askedPrivately(seen)) {
    if (way.typed[field] === undefined || changesLeft(held, field).until !== null) continue;
    const answer = privateAnswer(seen, field), was = held.fields?.[field].value_ids ?? [NOT_STATED];
    // One that was answered and is left open now is taken back. One that never was is not sent: that would use the free first choice (D12).
    const now = answer ?? (was.some(value => value !== NOT_STATED) ? [NOT_STATED] : null);
    if (now && JSON.stringify(now) !== JSON.stringify(was)) answers[field] = now;
  }
  // An answer that is held stands beside a new text too, and whoever ticks that has accepted it for the answer (D12). With none there is nothing to consent to.
  if (Object.keys(answers).length === 0 && !privateConsentHolds(held) && agreedPrivately(seen)) for (const field of askedPrivately(seen)) { const answer = privateAnswer(seen, field); if (answer) answers[field] = answer; }
  // Also with both left open, as Glow holds them.
  if (Object.keys(answers).length === 0) return leadsOn(PRIVATE_FIELDS.some(field => privateAnswer(seen, field) !== null) ? 'held' : 'passed');
  if (!agreedPrivately(seen)) return takenBack(member, 'agreed_private') ?? wrong(WORDS.consent_missing, 'agree');
  const outcome = await savePrivateAnswers({ policy_version: privateConsentHolds(held) ? null : held.catalog!.consents.sensitive_profile.policy_version, ...answers, shows: shownOn('private_questions', before.held) }, change => { done.push(change); });
  if (outcome.kind === 'signed_out') return none;
  // Glow has taken all that was sent, also where only the reading after a lost answer tells. One that was refused was not taken, though another phone can have given the same.
  const met = tells(outcome) && privateConsentHolds(member.getSeen().held) && same(member.getSeen().held, answers);
  if (outcome.kind === 'saved' || (met && untold(outcome))) return leadOn(member, of, 'private_questions', sentBy(outcome, done), { passed: true });
  const instead = await replaced(member, before, done, outcome);
  if (instead !== undefined || met) return instead ?? leadsOn('saved');
  for (const field of PRIVATE_FIELDS) dropGone(member, of, field);
  const spent = done.length === 0 ? takenBack(member, 'agreed_private') : none;
  if (spent) return spent;
  return outcome.kind === 'changed' ? named(member, 'private_questions', wrong(`${wordsFor(outcome)}${nowHolds(holds())}${turned()}${savedAlready(done)}`)) : wrong(`${outcome.kind === 'new_text' ? OWN.new_private_text : wordsFor(outcome)}${NEXT(outcome)}${savedAlready(done)}`, outcome.kind === 'new_text' || outcome.kind === 'not_allowed' ? 'agree' : undefined);
});

// -- Step 4 --------------------------------------------------------------------------------------

/** Whom the page stands on: everyone or some of the genders that Glow offers, and everyone alone where none may be chosen (D12). */
export function chosenGenders({ held, way }: Pick<SeenState, 'held' | 'way'>): readonly string[] {
  if (held.catalog && !held.catalog.gender.narrowable) return [ALL];
  const chosen = way.typed.genders ?? heldSets(held)?.gender ?? [ALL];
  return chosen.includes(ALL) ? [ALL] : [...new Set(live(held, 'gender', chosen))];
}
/** Everyone stands alone, and any other choice takes its place. */
export const chooseGender = (member: Member, id: string) => { const chosen = chosenGenders(member.getSeen()); edit(member, { genders: id === ALL ? chosen.includes(ALL) ? [] : [ALL] : chosen.includes(id) ? chosen.filter(each => each !== id) : [...chosen.filter(each => each !== ALL), id] }); };
/** A narrower choice, made here or held, that Glow no longer allows: the page says so, and saves everyone only by the next press. */
export const gendersOff = ({ held, way }: Pick<SeenState, 'held' | 'way'>): boolean => held.catalog?.gender.narrowable === false && !(way.typed.genders ?? heldSets(held)?.gender ?? [ALL]).includes(ALL);
/** Whether the page has to say so by itself: also beside another line at the genders, and not where a press has said just that. */
export const saysGendersOff = (seen: Pick<SeenState, 'held' | 'way'>): boolean => gendersOff(seen) && !seen.way.said?.text.startsWith(OWN.genders_off);
export const chosenAges = ({ held: { filters, catalog }, way: { typed } }: Pick<SeenState, 'held' | 'way'>) => {
  const most = filters ? filters.maximum_age : catalog?.age_range.default_maximum ?? null;
  return { from: typed.from ?? String(filters?.minimum_age ?? catalog?.age_range.default_minimum ?? 18), to: typed.to ?? (most === null ? '' : String(most)) };
};
/** The other sets that would have the save refused, and that the person has not put back at everyone (D12). */
export function standInTheWay(seen: Pick<SeenState, 'held' | 'way'>): readonly InTheWay[] {
  const sets = heldSets(seen.held), back = seen.way.typed.everyone ?? [];
  return sets ? inTheWay({ ...sets, gender: chosenGenders(seen) }, seen.held).filter(({ field }) => field !== 'gender' && !back.includes(field)) : [];
}
/** Whether accepting the new text there would clear the way: it goes out only with an answer, so one has to be held. */
export const canReadAnew = (seen: Pick<SeenState, 'held' | 'way'>): boolean => askedPrivately(seen).some(field => privateAnswer(seen, field) !== null);
/** To the private questions, whose text is a new one: the way on beside everyone (D12). */
export const readPrivateText = (member: Member) => { const { way } = member.getSeen(); if (!way.pressing) member.note(way.of, { at: 'private_questions', from: way.at as StepView | null, said: null }); };
export const putBack = (member: Member, field: Field) => { const { typed } = member.getSeen().way; edit(member, { everyone: [...new Set([...typed.everyone ?? [], field])] }); };
/** A held choice of genders with one that Glow no longer offers (D12). */
const gone = ({ held }: Pick<SeenState, 'held'>): boolean => held.catalog?.gender.narrowable === true && (heldSets(held)?.gender ?? []).some(id => id !== ALL && live(held, 'gender', [id]).length === 0);
/** What Glow holds of step 4, in words, wherever the page shows the person's own choice in its place. */
function whomNow(seen: Pick<SeenState, 'held' | 'way'>): string[] {
  const { held: { filters, catalog }, way: { typed } } = seen, sets = heldSets(seen.held), ages = chosenAges(seen), said = (field: Field) => sets![field].includes(ALL) ? WORDS.everyone : labelsOf(catalog, field, sets![field]);
  return [
    ...(filters && (readAge(ages.from) !== filters.minimum_age || readAge(ages.to) !== filters.maximum_age) ? [OWN.held_ages(filters.minimum_age, filters.maximum_age)] : []),
    ...(sets && [...chosenGenders(seen)].sort().join() !== [...sets.gender].sort().join() ? [said('gender')] : []),
    ...(sets ? typed.everyone ?? [] : []).filter(field => !sets![field].includes(ALL)).map(field => OWN.held_set(field, said(field))),
  ];
}
/** Whether every set is held as it is asked for, those that were put back at everyone among them. */
const metAs = ({ held }: SeenState, minimum_age: number, maximum_age: number | null, genders: readonly string[], everyone: readonly Field[]): boolean => everyone.every(field => heldSets(held)?.[field].join() === ALL) && held.start?.show_me_saved === true && held.filters?.minimum_age === minimum_age && held.filters.maximum_age === maximum_age && [...heldSets(held)?.gender ?? []].sort().join() === [...genders].sort().join();
export const pressWhomToMeet = (member: Member) => onward(member, 'whom_to_meet', async (seen, { saveWhomToMeet }) => {
  const { of, typed } = seen.way, genders = chosenGenders(seen), ages = chosenAges(seen), minimum_age = readAge(ages.from), maximum_age = readAge(ages.to), done: Change[] = [];
  // One that is no longer offered is named, and left out only by the next press.
  if (seen.held.catalog?.gender.narrowable && dropGone(member, of, 'genders')) return wrong(OWN.gone, 'genders');
  if (typed.genders === undefined && gone(seen)) { type(member, seen, { genders }); return wrong(OWN.gone, 'genders'); }
  if (genders.length === 0) return wrong((typed.genders ?? heldSets(seen.held)?.gender ?? []).length > 0 ? OWN.gone : WORDS.no_gender, 'genders');
  if (typeof minimum_age !== 'number' || maximum_age === undefined || (maximum_age !== null && maximum_age < minimum_age)) return wrong(OWN.ages_wrong, 'ages');
  const [way] = standInTheWay(seen);
  if (way) return wrong(OWN.in_the_way(way.field, way.why));
  const outcome = await saveWhomToMeet({ minimum_age, maximum_age, genders, everyone: typed.everyone ?? [] }, change => { done.push(change); });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || (tells(outcome) && metAs(member.getSeen(), minimum_age, maximum_age, genders, typed.everyone ?? []))) return leadOn(member, of, 'whom_to_meet', 'saved');
  const [stands] = outcome.kind === 'in_the_way' ? outcome.sets : [];
  if (member.getSeen().held.catalog?.gender.narrowable) dropGone(member, of, 'genders');
  if (outcome.kind === 'changed') return named(member, 'whom_to_meet', wrong(`${wordsFor(outcome)}${nowHolds(whomNow(member.getSeen()))}${savedAlready(done)}`));
  return wrong(`${!stands ? wordsFor(outcome) : stands.field === 'gender' ? stands.why === 'retired_value' ? OWN.gone : OWN.genders_off : OWN.in_the_way(stands.field, stands.why)}${savedAlready(done)}`, stands?.field === 'gender' ? 'genders' : undefined);
});

// -- Step 5 --------------------------------------------------------------------------------------

export type Birth = Readonly<{ time: string; precision: 'known' | 'approximate' | null; place: string }>;
export function chosenBirth({ held: { birth }, way: { typed } }: Pick<SeenState, 'held' | 'way'>): Birth {
  const input = birth?.input, precision = typed.precision ?? input?.time_precision;
  return { time: typed.time ?? (input?.local_time ? sayTime(input.local_time) : ''), precision: precision === 'known' || precision === 'approximate' ? precision : null, place: typed.place ?? input?.place_label ?? '' };
}
export const timeLine = (typed: string | undefined): string | null => { const read = readTime(typed ?? ''); return read.kind === 'read' ? OWN.says_time(sayTime(read.value)) : null; };
/** What a save of these would take, in words: under the three, before it goes out (D10). */
export function whatItTakes(held: Held): string {
  const left = correctionsLeft(held), { birth } = held;
  if (left === null) return OWN.corrections_unknown;
  if (birthClosed(held)) return OWN.details_closed;
  if (!birth) return left === 0 ? OWN.correct_never : left === 1 ? WORDS.correct_once : OWN.correct_many(left);
  if (ASKS_AGAIN.includes(birth.resolution)) return left === 0 ? WORDS.used_check : `${leftInWords(left)} ${WORDS.free}`;
  return left === 1 ? OWN.uses_one : OWN.uses_one_of(left);
}
/** What step 5 is called, and says first: why it is open once more, where it is (BA-1, BA-4). */
export function aboutBirth(held: Held): Readonly<{ title: string; lines: readonly string[] }> {
  const state = held.birth?.resolution;
  if (birthClosed(held) || !state || !ASKS_AGAIN.includes(state)) return { title: WORDS.birth, lines: [WORDS.birth_text] };
  return state === 'missing' ? { title: WORDS.once_more, lines: [WORDS.once_more_text] } : state === 'unavailable' ? { title: WORDS.again, lines: [WORDS.again_text] } : { title: WORDS.unusable, lines: [WORDS.unusable_text] };
}
/** What "Change the date" says before its field. With no correction left there is no field: the date stands as text, and the page leads back (BA-6, BA-7). */
export function aboutNewDate(held: Held): Readonly<{ field: boolean; lines: readonly string[] }> {
  const left = correctionsLeft(held);
  return left === 0 ? { field: false, lines: [WORDS.date_stays_support] } : { field: true, lines: left === 1 ? [WORDS.new_date_takes, WORDS.new_date_after] : [`${left === null ? OWN.corrections_unknown : OWN.uses_one_of(left)} ${OWN.under_18_ends}`] };
}
/** What stands under the date at step 5: what a correction is needed for, and how many are left (BA-2). */
export function aboutTheDate(held: Held): string {
  const left = correctionsLeft(held), state = held.birth?.resolution;
  if (left === null) return OWN.corrections_unknown;
  if (birthClosed(held)) return OWN.details_closed;
  if (state === 'missing') return `${left === 0 ? WORDS.date_stays : leftInWords(left)} ${WORDS.free}`;
  if (state && ASKS_AGAIN.includes(state)) return left === 0 ? WORDS.date_stays_unusable : `${leftInWords(left)} ${WORDS.date_takes}`;
  return left === 0 ? WORDS.date_stays : leftInWords(left);
}
/** Under the date that stands as text at step 1: it names the way to change it only while there is one. */
export const heldDateLine = (held: Held): string => correctionsLeft(held) === 0 ? OWN.date_held : OWN.date_held_change;
export const leftInWords = (left: number): string => left === 1 ? WORDS.one_left : OWN.many_left(left);

/** Step 5 could not load. It is over once it has (N5 of AC2-B's last review). */
const notLoaded: Said = { ...wrong(OWN.not_loaded), until: ['age', 'birth'] };
/** Whether what stands on the page is what is held, on the date that is held. */
function sameBirth(seen: Pick<SeenState, 'held' | 'way'>): boolean {
  const { birth, age } = seen.held, { time, precision, place } = chosenBirth(seen), read = readTime(time);
  return !!birth && read.kind === 'read' && birth.input.local_time === read.value && birth.input.time_precision === precision && birth.input.place_label.normalize('NFC').trim() === place.normalize('NFC').trim() && birth.input.birth_date === age?.birth_date;
}
/** The three as Glow holds them, in words. */
const birthNow = ({ birth, age }: Held): string[] => birth?.input.local_time && age?.birth_date ? [OWN.together(sayDate(age.birth_date), sayTime(birth.input.local_time), birth.input.time_precision === 'approximate', birth.input.place_label).slice(0, -1)] : [];
/** `birthNow`, of one date. Details that are not `missing` are of the date that Glow holds: where the app has them of another, one of the two is old, and both are read first. Those that are `missing` are of an older date by nature, so that nothing here tells whether the date beside them is Glow's: both are always read. What cannot be read names nothing (D10). */
async function holdsBirth(member: Member, of: object): Promise<string[]> {
  const { birth, age } = member.getSeen().held;
  if (birth && (birth.resolution === 'missing' || birth.input.birth_date !== age?.birth_date)) await ask(member, of, () => member.moved('birth', 'age'));
  return birthNow(member.getSeen().held);
}
/**
 * Newer details count as a newer choice (D10): the page says what Glow holds now, and reads the number of corrections again, since the other
 * phone can have used one. A number that cannot be read is not known any more, and holds back nothing. What the sheet asked for stands typed
 * from here on, so that the next press has the person's own. `words` say how it came to light: before anything went out, or by the server's answer.
 */
async function newerBirth(member: Member, of: object, words: string = OWN.changed): Promise<Named> {
  await ask(member, of, () => member.moved('limits'));
  const now = await holdsBirth(member, of), { way: { check, typed } } = member.getSeen(), changed = wrong(`${words}${nowHolds(now)}`), said = now.length > 0 ? named(member, 'birth', changed) : changed;
  if (check) closeCheck(member, of, { typed: { time: sayTime(check.local_time), precision: check.time_precision, place: check.place_label, ...typed } });
  return said;
}
/**
 * Where the form is closed by the end of any press here, what Glow holds takes the place of each error but five, also of one that asks for nothing (D10): that what comes next could not be loaded, where nothing was to be saved; a refusal of this very press for the limit, whose line comes first; what is in doubt; what Glow could not be asked; and where nothing can be named. A line that is no error stays, such as that all is saved.
 * The line stands until the person acts, or the app has read otherwise (`follow`), and the form can open again before that; the text under the date says each time what can still be changed. So it is whatever came of a save, which
 * Glow can have taken before the other phone replaced it. Only where Glow has refused this very press for the limit does it say that that did not save. It is news and no error, and keeps its page all the same (D17, 1).
 * What is still in doubt is not told. Where the date or the details could not be read, on an open form too, or nothing can be named, the line says that Glow could not check them, which is true in both states (BA-8).
 */
async function closedSaid(member: Member, of: object, said: Named | null): Promise<Named | null> {
  const closed = birthClosed(member.getSeen().held);
  if (said?.text === OWN.unread && (closed || member.failed('birth', 'age'))) return wrong(WORDS.birth_unchecked);
  if (said?.kind !== 'error' || said.text === OWN.unread || said.text === OWN.not_next || !closed || member.doubts('birth', 'age')) return said;
  const now = await holdsBirth(member, of), limit = said.text === OWN.limit ? `${OWN.limit}${nowHolds(now)}` : null;
  return now.length > 0 ? named(member, 'birth', limit ? wrong(limit) : news(`${WORDS.birth_elsewhere}${nowHolds(now)}`)) : wrong(limit ?? WORDS.birth_unchecked);
}
/** The three as they are to be saved. All of them are given but the date, so that what goes out is what was shown, whatever is read meanwhile. */
export const pressBirth = (member: Member) => onward(member, 'birth', async before => closedSaid(member, before.way.of, await confirm(member, before)));
async function confirm(member: Member, before: SeenState): Promise<Named | null> {
  const { of } = before.way;
  // The closed form, and details that stand as they are held, lead on without a save.
  if (birthClosed(before.held) || sameBirth(before)) {
    const said = await unsettled(member, 'birth', ['birth', 'age'], ({ birth, age }) => [[birth?.input, before.held.birth?.input], [age?.birth_date, before.held.age?.birth_date]], () => holdsBirth(member, of));
    if (said) return said;
  }
  const seen = member.getSeen(), { held } = seen, { age, birth } = held, { time, precision, place } = chosenBirth(seen), read = readTime(time), label = place.normalize('NFC').trim();
  // Nothing that stands there can be saved, so nothing is called saved.
  if (birthClosed(held)) return leadOn(member, of, 'birth', 'kept');
  // No save while no age state is held (check 3). The page offers none, and this holds to it.
  if (inside(seen.way) && age && !age.birth_date) return comesFirst(member, of, 'date');
  if (!age?.birth_date || birth === undefined) { await ask(member, of, () => member.askNow()); return pageOf(member.getSeen()) === 'birth' && lacks('birth', member.getSeen().held) ? notLoaded : none; }
  if (read.kind !== 'read') return wrong(read.kind === 'nothing' ? WORDS.time_missing : OWN.time_unclear, 'time');
  if (!precision) return wrong(WORDS.nothing_chosen, 'precision');
  if (!label) return wrong(OWN.place_missing, 'place');
  if ([...label].length > 200) return wrong(OWN.place_long, 'place');
  // Once the number is read, the very same can be held: then nothing is news, and the page goes by that.
  if (unshown('birth', seen)) { const said = await newerBirth(member, of), now = member.getSeen(); return now.way.of !== of || unshown('birth', now) ? said : confirm(member, now); }
  const same = sameBirth(seen);
  // The same six again ask for no other chart, but where Glow could not work one out at all or the date has moved on (`change_limits.py`, `ON_THE_DATE_HELD`).
  if (same && birth && (birth.resolution === 'pending' || birth.resolution === 'resolved')) return leadOn(member, of, 'birth', 'held');
  if (same && birth && (birth.resolution === 'ambiguous' || birth.resolution === 'unsupported')) return wrong(WORDS.nothing_changed);
  member.note(of, { check: { birth_date: age.birth_date, local_time: read.value, time_precision: precision, place_label: label, change: { do: 'birth_input', local_time: read.value, time_precision: precision, place_label: label } } });
  return none;
}
/** The sheet closes. Where step 5 was done elsewhere meanwhile, nothing but the sheet held the page: it stays all the same, with what is typed there, so that what a press then says stands on it. */
function closeCheck(member: Member, of: object, more: Partial<Omit<Way, 'of' | 'held' | 'check'>> = {}): void { const seen = member.getSeen(), { way } = seen; member.note(of, { ...more, check: null, ...(pageOf({ ...seen, way: { ...way, check: null } }) !== 'birth' && { held: hold(way, 'birth') }) }); }
export const keepEditing = (member: Member) => { const { way } = member.getSeen(); if (!way.pressing) closeCheck(member, way.of); };
/** Saves exactly what the sheet showed. If the date is another one by now, or was not shown, or newer details were read since the page showed them, nothing goes out and the page shows it. */
export const saveBirth = (member: Member) => press(member, async (seen, saves) => closedSaid(member, seen.way.of, await saveSheet(member, seen, saves)));
async function saveSheet(member: Member, seen: SeenState, { save }: Saves): Promise<Named | null> {
  const { held, way: { of, check } } = seen;
  if (!check) return none;
  const another = ({ age }: Held): Said | null => age?.birth_date && age.birth_date !== check.birth_date ? wrong(OWN.date_changed(sayDate(age.birth_date))) : none, newer = () => unshown('birth', member.getSeen());
  if (held.age?.birth_date !== check.birth_date) { closeCheck(member, of); return held.age === undefined ? notLoaded : another(held) ?? wrong(OWN.details_changed); }
  // A reading can be on its way, so it is looked at in the save's own turn.
  let sent = false; const outcome = await save(check.change, () => { sent = !newer(); return sent ? null : { kind: 'changed', gone: [] }; }), moved = another(member.getSeen().held);
  // What is held by now tells more than an answer that was lost, and the very same details from another phone are no news. Details of the version held at the press say nothing of what came of it.
  const stands = () => { const { held: now } = member.getSeen(); return asAsked(now, check) && now.birth?.version !== held.birth?.version && now.birth?.resolution !== 'missing' && !member.doubts('birth'); };
  // After `stale_version` the number of corrections can be all that could not be read.
  if (!moved && !stands() && (outcome.kind === 'changed' || (outcome.kind === 'unread' && newer()))) { const said = await newerBirth(member, of, sent ? OWN.details_changed : OWN.changed); if (!stands()) return said; }
  closeCheck(member, of);
  if (outcome.kind !== 'signed_out' && stands()) return leadOn(member, of, 'birth', 'saved');
  switch (outcome.kind) {
    case 'signed_out': return none;
    case 'saved': return leadOn(member, of, 'birth', 'saved');
    case 'changed': return moved;
    case 'limit': return wrong(OWN.limit);
    // No step of theirs opens for whoever is paused, so there the consent's page opens over this one too.
    case 'not_allowed': if ((inside(seen.way) || member.getSeen().where?.visibility === 'paused') && outcome.why === 'no_consent') return comesFirst(member, of, 'your_consent'); return wrong(wordsFor(outcome));
    case 'invalid': return wrong(wordsFor(outcome), outcome.why === 'place_blank' ? 'place' : outcome.why === 'time_missing' ? 'time' : undefined);
    // A save of the same before this one had an answer that did not tell, and nothing could be read since: that this one was refused is no word on what Glow holds.
    default: return wrong(outcome.kind === 'conflict' && member.doubts('birth') ? OWN.unknown : wordsFor(outcome));
  }
}

// -- Step 6 --------------------------------------------------------------------------------------

export const chosenArea = ({ held, way }: Pick<SeenState, 'held' | 'way'>): string | null => way.typed.area ?? held.area?.area_id ?? null;
export const pressArea = (member: Member, shown: readonly { id: string }[]) => onward(member, 'area', async (seen, { save }) => {
  const { of } = seen.way, area_id = chosenArea(seen);
  // Only one that stands on the page is saved: nobody saves what they do not see.
  if (area_id === null || !shown.some(({ id }) => id === area_id)) return wrong(WORDS.no_area, 'area');
  // After an answer that did not tell, what is held is no word on what Glow holds.
  const holds = () => { const name = member.doubts('area') ? null : member.getSeen().held.area?.area_name; return name ? [shownName(name)] : []; };
  if (area_id === seen.held.area?.area_id) return await unsettled(member, 'area', ['area'], ({ area }) => [[area?.area_id, area_id]], holds) ?? leadOn(member, of, 'area', 'held');
  // A reading can be on its way, so it is looked at in the save's own turn.
  const outcome = await save({ do: 'area', area_id }, () => unshown('area', member.getSeen()) ? { kind: 'changed', gone: [] } : null);
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || member.getSeen().held.area?.area_id === area_id) return leadOn(member, of, 'area', 'saved');
  const now = holds(), said = wrong(`${wordsFor(outcome)}${nowHolds(now)}`, outcome.kind === 'invalid' ? 'area' : undefined);
  return now.length > 0 ? { ...named(member, 'area', said), beside: outcome.kind !== 'changed' } : said;
});

// -- Step 7 --------------------------------------------------------------------------------------

/** The photos that stand on the page: those that are being removed do not. */
export const livePhotos = ({ photos }: Held) => (photos?.items ?? []).filter(({ state }) => state !== 'removed' && state !== 'removal_pending');
/** One chosen photo goes up. The page stays, and shows what became of it, until the person goes on. */
export const addPhoto = (member: Member, photo: MediaSelection, instead?: string) => press(member, async (seen, saves) => {
  type(member, seen, { photo }, { unfinished: undefined, ...(!inside(seen.way) && { at: 'photo', from: undefined, done: undefined }) });
  const outcome = await saves.addPhoto(photo, instead);
  switch (outcome.kind) {
    case 'signed_out': return none;
    case 'saved': member.note(seen.way.of, { typed: without(member.getSeen().way.typed, 'photo') }); return none;
    // Not to be tried again: the next one is another file.
    case 'invalid': member.note(seen.way.of, { typed: without(member.getSeen().way.typed, 'photo') }); return wrong(OWN.photo_unsupported, 'photo');
    case 'changed': return wrong(OWN.photo_busy, 'photo');
    // Only photos that count can fill the room there is: the server refuses one, and a removal, for other reasons too (`media.py`).
    case 'conflict': return wrong(livePhotos(member.getSeen().held).filter(({ state }) => state !== 'rejected').length >= FIXTURE_MEDIA_POLICY.maxPhotos ? OWN.photo_full : wordsFor(outcome), 'photo');
    case 'unknown': return wrong(OWN.photo_unknown, 'photo');
    // Glow has a name for it by now, by which it stands there or not, and goes up once more. One that it has refused or let go does not.
    case 'not_known': case 'not_approved': case 'removed': member.note(seen.way.of, { typed: without(member.getSeen().way.typed, 'photo') }); return wrong(wordsFor(outcome), 'photo');
    case 'unfinished': member.note(seen.way.of, { unfinished: outcome.asset_id }); return wrong(wordsFor(outcome), 'photo');
    default: return wrong(wordsFor(outcome), 'photo');
  }
});
let selections = 0;
/** Each choice of a photo has a name of its own, also for the same picture. */
export const newSelection = (): string => `photo-${Date.now().toString(36)}-${++selections}`;
/** What came of the picker, for whoever opened it: a photo that comes after they have gone goes up for nobody. */
export function picked(member: Member, of: object, result: SelectionResult, instead?: string): Promise<void> {
  if (member.getSeen().way.of !== of || result.kind === 'cancelled') return Promise.resolve();
  return result.kind === 'selected' ? addPhoto(member, result.selection, instead) : press(member, () => wrong(OWN.photo_unsupported, 'photo'));
}
/** The picture of one that did not finish, to go up once more, or null where the app does not have it. With no answer to the first request it is the same choice, so that the same grant comes: that one has no name yet, and so stands for any. One that is known by its name goes up for itself alone (D8). */
export function sameAgain({ pictures, way: { typed, unfinished } }: Pick<SeenState, 'pictures' | 'way'>, asset?: string): MediaSelection | null {
  const bytes = asset === undefined ? undefined : pictures.get(asset);
  return bytes ? { selectionId: newSelection(), name: 'Selected photo', declaredMime: 'image/png', bytes: Array.from(bytes) } : asset !== undefined && unfinished !== undefined && unfinished !== asset ? null : typed.photo ?? null;
}
export const removePhoto = (member: Member, asset_id: string) => press(member, async (seen, { save }) => {
  // Without one the server's own page is step 7 again.
  const outcome = await save({ do: 'remove', asset_id });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind !== 'saved') return wrong(outcome.kind === 'unknown' ? OWN.photo_not_removed : wordsFor(outcome), 'photo');
  member.note(seen.way.of, { typed: without(member.getSeen().way.typed, 'photo') });
  return none;
});
/** How many more fit on the page of the photos: by the app's own number, and every one that stands there has its place (D8). */
export const freePlaces = (held: Held): number => Math.max(0, FIXTURE_MEDIA_POLICY.maxPhotos - livePhotos(held).length);
/** "Remove photo", on the page of the photos: the only one that shows goes only by its sheet (MP-5). Whether it is that one is read once more, since another phone can have removed the others, and is looked at again in the removal's own turn (D8). */
export const askToRemove = (member: Member, asset_id: string) => {
  const only = () => onlyShown(member.getSeen().held, asset_id);
  if (only()) { openSheet(member, { remove: asset_id }); return Promise.resolve(); }
  return press(member, async (seen, saves) => {
    const { of } = seen.way; member.note(of, { removing: asset_id });
    if (seen.held.photos?.items.some(photo => photo.asset_id === asset_id && photo.state === 'approved')) { if (await ask(member, of, () => member.read('photos')) !== 'read') return wrong(OWN.unread, 'photo'); if (only()) { member.note(of, { sheet: { remove: asset_id } }); return none; } member.note(of, { asks: false }); }
    return removes(member, saves, of, asset_id, false);
  });
};
export const removeOnly = (member: Member, asset_id: string) => press(member, ({ way: { of } }, saves) => { member.note(of, { sheet: null, removing: asset_id }); return removes(member, saves, of, asset_id, true); });
/** What became of it is told by the photos that are read after it: gone is gone, also where the answer was lost or another phone has done it. That it is still here is said only by a reading. `asked`: the person has read on its sheet what follows. Without that the only one that shows does not go, also where it has come to be that since the press, or where only Glow's refusal tells: the sheet opens then. */
async function removes(member: Member, { save }: Saves, of: object, asset_id: string, asked: boolean): Promise<Said | null> {
  const only = () => !asked && onlyShown(member.getSeen().held, asset_id), outcome = await save({ do: 'remove', asset_id }, () => only() ? { kind: 'changed', gone: [] } : null);
  if (outcome.kind === 'signed_out' || outcome.kind === 'saved') return none;
  if (nothingRead(outcome) && !member.doubts('photos')) await ask(member, of, () => member.read('photos'));
  const { held } = member.getSeen(), read = held.photos !== undefined && !member.failed('photos') && !member.doubts('photos');
  if (read && !livePhotos(held).some(photo => photo.asset_id === asset_id)) return none;
  if (outcome.kind === 'unavailable') return wrong(OWN.not_now, 'photo');
  if (read && only() && outcome.kind !== 'unknown') { member.note(of, { sheet: { remove: asset_id } }); return none; }
  return outcome.kind !== 'unknown' && read ? stillSo(member, 'photos', wrong(WORDS.photo_still, 'photo')) : wrong(outcome.kind === 'unknown' || outcome.kind === 'fault' ? OWN.photo_not_removed : OWN.unread, 'photo');
}
/** What the sheet says before the only photo that shows goes, by what Glow says of the profile: it is paused, also where a new consent text leaves open who sees the profile; it shows or may show; or it does not show anyway. */
export const whatRemovingDoes = ({ where, untold }: Pick<SeenState, 'where' | 'untold'>): string => !where || untold ? WORDS.remove_only_text : where.visibility === 'paused' ? OWN.remove_only_paused : where.shown !== 'not_shown' ? WORDS.remove_only_text : OWN.remove_only_hidden;
export const pressPhoto = (member: Member) => onward(member, 'photo', async before => {
  if (!await sure(member, before.way.of, 'photos')) return wrong(OWN.unread, 'photo');
  const seen = { ...before, held: member.getSeen().held };
  if (livePhotos(seen.held).some(({ state }) => state === 'quarantined' || state === 'review_pending' || state === 'approved')) return leadOn(member, seen.way.of, 'photo', 'held');
  return wrong(aboutThePhotos(seen.held) ?? OWN.no_photo, 'photo');
});
/** Why the step is still open, for whoever comes to it with a photo that is there already (SU-7; D8). Null where one is being checked or shows, and where there is none. */
export function aboutThePhotos(held: Held): string | null {
  const states = livePhotos(held).map(({ state }) => state);
  if (states.some(state => state === 'quarantined' || state === 'review_pending' || state === 'approved')) return null;
  return states.includes('rejected') ? WORDS.was_not_approved : states.includes('upload_pending') ? WORDS.did_not_finish : null;
}

// -- While Glow checks, and after ----------------------------------------------------------------

/** Whether something stands on this page that Glow does not hold. */
function left(view: StepView, seen: SeenState): boolean {
  const { held, way: { typed, dated } } = seen, another = (date: string | undefined) => { const read = readDate(date ?? ''); return date !== undefined && (read.kind !== 'read' || read.value !== held.age?.birth_date); };
  switch (view) {
    case 'date': return another(typed.date);
    // Step 5 speaks for "Change the date" too, for as long as that can open, once a press there has failed.
    // Nothing that is typed in the closed form can be saved, so it holds the page no longer once the person goes on.
    case 'birth': return (!birthClosed(held) && Object.keys(beside(view, seen)).length > 0) || (dated === true && another(typed.new_date) && correctionsLeft(held) !== 0);
    case 'private_questions': return Object.keys(beside(view, seen)).length > 0 || givesAnew(seen);
    // The app's own rule once more: with gender's switch off step 4 stands on everyone.
    case 'whom_to_meet': return Object.keys(beside(view, seen)).length > 0 || gendersOff(seen);
    case 'photo': return typed.photo !== undefined || livePhotos(held).some(({ state }) => state === 'upload_pending');
    default: return Object.keys(beside(view, seen)).length > 0;
  }
}
/** Whether an error still holds this page: also where the app cannot tell, since something of it is in doubt, or was not read. */
const keeps = (member: Member, view: StepView): boolean => { const seen = member.getSeen(); return lacks(view, seen.held) || member.doubts(...(SHOWS[view] ?? []).filter(thing => thing !== 'limits')) || left(view, seen); };
/** The person asks, on any page. What could not be read then shows by the store's own sign. Once all of the page is saved it is the same as the page's own button. */
export const askAgain = (member: Member) => press(member, async before => {
  const { of, done } = before.way;
  if (done) return leadOn(member, of, done, 'held');
  const read = await ask(member, of, () => member.askNow()), { held = [] } = member.getSeen().way;
  // Where only Glow's own work is left, that reads nothing of what a page that hangs from their own shows. So what this one is not sure of is read too (D13).
  if (inside(member.getSeen().way)) await member.sure(...SHOWS[pageOf(member.getSeen())] ?? []);
  // This is an act too: an error holds its page after it only while something stands there that Glow does not hold, or that the app cannot tell.
  if (read === 'read' && held.length > 0) { await member.sure(...held.flatMap(view => SHOWS[view] ?? []).filter(thing => thing !== 'limits')); member.note(of, { held: held.filter(view => keeps(member, view)) }); }
  const instead = pageOf(before) === 'private_questions' ? await replaced(member, before) : none, seen = member.getSeen();
  if (instead) return instead;
  return seen.trouble && pageOf(seen) === 'waiting' ? wrong(troubleSaid(seen.trouble)) : none;
});
// -- The member's own page -----------------------------------------------------------------------

/** A sheet opens over the page, and says what follows before anything happens. */
export const openSheet = (member: Member, sheet: Sheet) => { const { way } = member.getSeen(); if (!way.pressing) member.note(way.of, { sheet, said: null }); };
export const closeSheet = (member: Member) => { const { way } = member.getSeen(); if (!way.pressing) member.note(way.of, { sheet: null, said: null }); };
/**
 * Pause and resume (D13; PA-1 to PA-4). After a refusal the page says that the profile is still shown, or still paused, only where completion, read
 * again, says so; where another phone has done the same already, it says what holds, and no error. After an answer that does not tell it says what
 * Glow says by then, or that it cannot tell yet, and never that such a press failed.
 */
/** A line that says what still stands goes once Glow has said something else of it. */
export const stillSo = (member: Member, of: Fact, said: Said): Said => ({ ...said, still: { of, was: factOf(member.getSeen(), of) } });
const setVisibility = (member: Member, action: 'pause' | 'resume') => press(member, async ({ way: { of } }, { save }) => {
  member.note(of, { doing: action, doubt: null, sheet: null });
  const outcome = await save({ do: 'visibility', action });
  const holds = action === 'pause' ? 'paused' : 'visible';
  if (outcome.kind === 'signed_out' || outcome.kind === 'saved') return none;
  // After an answer that did not tell, the page says what Glow says by then. Where that is what was asked for, the lost command is over (D5).
  if (member.getSeen().way.unclear) { if (member.getSeen().where?.visibility === holds) member.over(of, 'visibility'); return none; }
  // Told, or not even sent: what holds is read once more, where the store has not done so. Where that fails, nothing is said of it.
  if (nothingRead(outcome)) { await ask(member, of, () => member.askNow()); if (member.failed('completion')) return wrong(outcome.kind === 'unavailable' ? OWN.not_now : OWN.not_saved); }
  const { where } = member.getSeen();
  if (!where) { member.note(of, { doubt: 'pause' }); return none; }
  const { visibility, shown, missing } = where;
  if (visibility === holds) { member.over(of, 'visibility'); return none; }
  if (outcome.kind === 'unavailable') return wrong(OWN.not_now);
  if (missing.length > 0 && shown !== 'shown') return visibility === 'visible' ? wrong(OWN.not_saved) : stillSo(member, 'who', { ...wrong(action === 'resume' && visibility === 'paused' && missing.length === 1 && missing[0] === 'photo' && where.glows.length === 0 ? WORDS.resume_photo : whatIsMissing(where, member.getSeen().held)?.text ?? OWN.not_saved), at: 'missing' });
  return stillSo(member, 'who', wrong(shown === 'shown' ? action === 'pause' ? WORDS.pause_failed : OWN.not_saved : visibility === 'paused' && action === 'resume' ? WORDS.resume_failed : OWN.not_saved));
});
/** The consent is given again, or for a new text, from its own page (D9). After that a profile with nothing else missing shows with nothing left to press, and a paused one stays paused. */
export const pressGive = (member: Member) => press(member, (seen, saves) => { member.note(seen.way.of, { doing: 'give' }); return giveConsent(member, seen, saves); });
/**
 * The onboarding consent is taken back (D9, D17). It goes by the consent that is held, and its version is that one's and never the catalog's, so
 * that a text that could not be read holds nothing back. A refusal leaves the sheet open, and it says that the consent still stands only where that
 * was read again. An answer that does not tell closes it, and the member's own page says so (OC-6).
 */
export const pressWithdraw = (member: Member) => press(member, async ({ way: { of, ticks: was } }, { save }) => {
  // Their own doing: it opens the consent's own box, and no box says of it that the consent was taken back after a tick (D12).
  member.note(of, { doing: 'withdraw', doubt: null, sheet: 'withdraw', typed: without(member.getSeen().way.typed, 'agreed'), ticks: { ...was, agreed: undefined } as Way['ticks'] & object });
  // After a refusal it can be that it could not be read again: then it is read first.
  if (!member.getSeen().held.consent && await ask(member, of, () => member.read('consent')) !== 'read') return wrong(OWN.unread);
  const { consent } = member.getSeen().held; member.note(of, { asks: false });
  if (consent?.state !== 'accepted') { closes(member, of); return none; }
  // One that was given anew elsewhere under the open sheet was not shown: it is named first, and the next press takes that one back (D5).
  const newer = () => unshown('your_consent', member.getSeen()), tell = () => named(member, 'your_consent', wrong(OWN.newer_consent)); if (newer()) return tell();
  const outcome = await save({ do: 'consent', decision: 'withdrawn', policy_version: consent.policy_version! }, () => newer() ? { kind: 'changed', gone: [] } : null);
  const taken = () => member.getSeen().held.consent?.state === 'withdrawn';
  if (outcome.kind === 'signed_out') return none;
  if (member.getSeen().way.unclear) { if (taken() && !member.doubts('consent')) member.over(of, 'consent'); return none; }
  if (nothingRead(outcome)) await ask(member, of, () => member.read('consent'));
  if (outcome.kind === 'saved' || taken()) { member.over(of, 'consent'); closes(member, of); return none; }
  const now = member.getSeen().held.consent;
  if (now && newer()) return tell();
  return now === undefined || member.failed('consent') ? wrong(OWN.unread) : stillSo(member, 'consent', wrong(WORDS.consent_stands));
});
/** What the sheet says that follows from it, by what Glow says of the profile now: that it shows, that it is paused, or neither (OC-4). */
export function whatWithdrawingDoes({ where, untold }: Pick<SeenState, 'where' | 'untold'>): readonly string[] {
  const shown = where && !untold ? where.shown : 'unsaid', paused = where?.visibility === 'paused';
  return [shown === 'shown' ? WORDS.stops_showing : shown === 'not_shown' && paused ? WORDS.stays_paused : WORDS.shows_not, WORDS.deletes_nothing, !where || untold ? OWN.again_unless : paused ? WORDS.again_paused : WORDS.again_shows];
}
export const pressPause = (member: Member) => setVisibility(member, 'pause');
export const pressResume = (member: Member) => setVisibility(member, 'resume');
export const troubleSaid = (trouble: Trouble): string => trouble === 'no_answer' ? OWN.cannot_reach : WORDS.not_checked;
/** On from the page that says once that the profile is ready. It does not come back (D11). */
export const leaveReady = (member: Member) => { const { way } = member.getSeen(); member.note(way.of, { first: 'no' }); };
