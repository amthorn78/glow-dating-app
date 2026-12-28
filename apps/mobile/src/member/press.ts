import { shownName } from '../areas/names.ts';
import type { SelectionResult } from '../media/picker-core.ts';
import { FIXTURE_MEDIA_POLICY, type MediaSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { OWN, WORDS, wordsFor } from './copy.ts';
import { ALL, changesLeft, FIELDS, live, NOT_STATED, PRIVATE_FIELDS, privateConsentHolds, type Field, type Held, type Thing } from './held.ts';
import type { Member as Store, PageMember as Member, Saves, SeenState, Trouble } from './member.ts';
import type { Outcome } from './outcome.ts';
import { heldSets, inTheWay, type InTheWay } from './show-me.ts';
import { ageOf, readAge, readDate, readTime, sayDate, sayMoment, sayTime } from './typed.ts';
import { after, answersFor, askedPrivately, before, beside, FORMS, isBefore, isStep, nobodyAsks, pageOf, STAYS_WITH, unshown, without, type Points, type Said, type StepView, type Typed, type View, type Way } from './way.ts';
import type { Where } from './where.ts';
export { changesLeft };

/**
 * What each page shows of what is held and typed, and what each of its buttons does. No page decides more than this:
 * so Node's tests hold what goes out, and in which order (AC2's brief, AC2-B's checks). No page takes a second press
 * while one runs, and what a press came to is said on the page that it leaves the person on.
 */
type Private = typeof PRIVATE_FIELDS[number];
const wrong = (text: string, at?: Said['at']): Said => ({ kind: 'error', text, ...(at && { at }) });
const none: Said | null = null;
/** `names` is what the words say of what Glow holds, and `view` the page whose things those are: it counts as shown, and a lost command of theirs is over, once they are said, and only then (D5; DM-140, CA2; DM-141, CB2). */
type Named = Said & Readonly<{ names?: Points; view?: StepView }>;
const named = (member: Member, view: StepView, said: Said): Named => ({ ...said, names: beside(view, member.getSeen()), view });
/** What each page saves, by the slots of its commands (`slotOf`). */
const SAVES: Readonly<Record<StepView, readonly string[]>> = {
  date: ['adult_check'], consent: ['consent'], looking_for: ['looking_for'], about_you: ['profile', 'looking_for', 'gender'], private_questions: ['sensitive_consent', ...PRIVATE_FIELDS], whom_to_meet: ['filters', 'preferences'], birth: ['birth_input'], area: ['area'], photo: [],
};
/** A page's words name no consent, so a lost one stays the command that it was, and none is ever given anew by itself. */
const namedBy = (view: StepView) => SAVES[view].filter(slot => slot !== 'consent' && slot !== 'sensitive_consent');

/** What a press does. It takes who made it once, at its start: `of` is whose way that was, for all that it remembers, and `saves` sends for nobody else (D4). */
type Work = (seen: SeenState, saves: Saves) => Promise<Named | null> | Named | null;
/** One press. `work` gives what is to be said, or null for nothing. It is said on the page of the press, which stays for it also where the server's own page is a later one by then: nobody goes on past something that was not saved without being told. It goes with that page (`follow`). A page that comes before it says by itself why it is there. */
export async function press(member: Member, work: Work): Promise<void> {
  // The one place where a page's press gets its saves: the type of a page's store has none, so that no press can send for whoever is there by then.
  const seen = member.getSeen(), { of } = seen.way, from = pageOf(seen), saves = (member as Store).savesOf(of);
  if (seen.way.pressing) return;
  member.note(of, { pressing: true, asks: false, said: null });
  let said: Named | null = wrong(OWN.fault);
  try { said = await work(seen, saves); }
  finally {
    const stays = STAYS_WITH[from] ?? from, open = pageOf(member.getSeen());
    // A page that says an error stays until the person acts, also where a reading after the press has the server's own page a later one (D5). "Saved." goes on with it.
    // `alone` where nothing but that keeps it: the person did not come to it by "Back".
    const keeps = said?.kind === 'error' && open === from && isStep(from), alone = keeps && (seen.way.at === null || seen.way.said?.alone === true);
    if (keeps) member.note(of, { at: from });
    if (said && open !== from && isBefore(stays, open)) member.note(of, { at: stays });
    const now = member.getSeen(), page = pageOf(now);
    // The private page went with its reason while the press ran: the page that took its place says what came of it (D11).
    const { names, view, ...words } = said ?? {}, stands = page === from || page === stays || (from === 'private_questions' && askedPrivately(now).length === 0);
    if (view && stands) member.settled(of, ...namedBy(view));
    member.note(of, { pressing: false, said: said && stands ? { ...words as Said, page, id: ++said_, ...(alone && { alone }), ...(names && { names }) } : null, ...(names && stands && { shown: { ...now.way.shown, ...names } }) });
  }
}
let said_ = 0;
/** The app asks where the person is, or reads something: from here on the press only asks (D5). */
const ask = <Read>(member: Member, of: object, read: () => Promise<Read>): Promise<Read> => { member.note(of, { asks: true }); return read(); };
/** Whether these are sure, read again where one is in doubt. A press that goes on from there can save. */
const sure = async (member: Member, of: object, ...things: readonly Thing[]): Promise<boolean> => { if (!member.doubts(...things)) return true; const read = await ask(member, of, () => member.sure(...things)); if (read) member.note(of, { asks: false }); return read; };
/** What the page's own button says while a press runs. */
export const busy = ({ way }: Pick<SeenState, 'way'>): string => way.asks ? WORDS.checking : WORDS.saving;

const type = (member: Member, { way }: SeenState, typed: Typed, more: Partial<Omit<Way, 'of'>> = {}) => { const now = member.getSeen().way; member.note(way.of, { typed: { ...now.typed, ...typed }, ...more }); };
/** A field changes, and what was said of the last press is over. While one runs nothing changes. */
export function edit(member: Member, typed: Typed): void { const seen = member.getSeen(); if (!seen.way.pressing) type(member, seen, typed, { said: null, done: undefined }); }
/**
 * The one way on from a page, for every press: `saved` by it just now, `held` as the page shows it already, or `passed` over. The
 * server's own page leads to its next one, and a page that the person went back to leads one page on. Where the page would stay, the app
 * asks the server where the person is, also where it holds an answer: an older one can still ask for what is held by now. Right after a
 * save that has been asked, and has just failed if the app does not know. If it fails the page says so, and keeps what was typed (D5;
 * the interface standard, SU-5). A page that is not passed over has all that it saves held as asked: a lost command of its is over.
 * `more` is what else is remembered once the page leads on.
 */
async function leadOn(member: Member, of: object, view: StepView, how: 'saved' | 'held' | 'passed', more: Partial<Omit<Way, 'of' | 'typed'>> = {}): Promise<Said | null> {
  const next = () => { const seen = member.getSeen(), way = { ...seen.way, ...more }, at = way.at !== null && pageOf(seen) === view ? after(view, { ...seen, way }) : null; return { at, page: pageOf({ ...seen, way: { ...way, at } }) }; };
  if (how !== 'passed') { member.note(of, { ...more, done: view }); member.settled(of, ...SAVES[view]); }
  if (next().page === view && ((how === 'saved' && !member.getSeen().where) || await ask(member, of, () => member.askNow()) !== 'read') && next().page === view) return how === 'passed' ? wrong(OWN.not_next) : { kind: 'success', text: OWN.saved_on };
  member.note(of, { ...more, typed: without(member.getSeen().way.typed, ...FORMS[view]), done: undefined, at: next().at });
  return none;
}
/** A press of a page's own button. Once all of the page is saved it only leads on. */
const onward = (member: Member, view: StepView, work: Work): Promise<void> => press(member, (seen, saves) => seen.way.done === view ? leadOn(member, seen.way.of, view, 'held') : work(seen, saves));
/** What the page shows by now, after a press has waited, or null where whoever made it has left: the press takes nobody else's page for theirs. */
const still = (member: Member, of: object): SeenState | null => { const seen = member.getSeen(); return seen.way.of === of ? seen : null; };
/** That button as the page has it. Where something that the page shows is not there, since it could not be read, the button reads it, and the person sees it before anything is sent. */
export const pressOn = (member: Member, view: View, own: (member: Member) => Promise<void>): Promise<void> => {
  const { held, way } = member.getSeen();
  return lacks(view, held) && way.done !== view ? press(member, async () => { await ask(member, way.of, () => member.read(...(SHOWS[view] ?? []).filter(thing => held[thing] === undefined))); return none; }) : own(member);
};
/** "Back", and Android's own button on such a page. False where there is no page before, and then that button leaves the app. */
export function back(member: Member): boolean {
  const seen = member.getSeen(), to = before(pageOf(seen), seen);
  // Nothing on a page moves while it saves (SU-5).
  if (seen.way.pressing) return true;
  // The sheet of step 5 is over the page.
  if (seen.way.check) { member.note(seen.way.of, { check: null }); return true; }
  if (!to) return false;
  member.note(seen.way.of, { at: to, said: null, done: undefined });
  return true;
}
/** To a page that a page of step 5 opens. */
export function open(member: Member, at: 'change_date' | 'time_help'): void { const { way } = member.getSeen(); if (!way.pressing) member.note(way.of, { at, said: null, done: undefined }); }

/**
 * After an answer that did not tell, what the page takes for held can be older than what Glow holds (D5). So before a press goes on, or
 * says something, because of what is held, that is read again. What is to be said if it could not be read, or if Glow holds something
 * else than it did and than is asked for; null where the press can go by what is held now. With nothing in doubt nothing is asked.
 */
async function unsettled(member: Member, view: StepView, things: readonly Thing[], stands: (held: Held) => readonly (readonly [held: unknown, asked: unknown])[], holds: () => readonly string[]): Promise<Named | null> {
  if (!member.doubts(...things)) return none;
  const { held, way: { of } } = member.getSeen(), was = stands(held);
  if (!await sure(member, of, ...things)) return wrong(OWN.unread);
  const same = (one: unknown, two: unknown) => JSON.stringify(one ?? null) === JSON.stringify(two ?? null);
  return stands(member.getSeen().held).every(([now, asked], at) => same(now, was[at]![0]) || same(now, asked)) ? none : named(member, view, wrong(`${OWN.changed}${nowHolds(holds())}`));
}
const nowHolds = (held: readonly string[]): string => held.length > 0 ? ` ${OWN.now_holds(held.join(', '))}` : '';
/** The labels of these choices, also of one that is no longer offered. */
export const labelsOf = (catalog: Held['catalog'], field: Field, ids: readonly string[]): string => { const list = catalog?.[field], all = [...list?.values ?? [], ...list?.retired_values ?? []]; return ids.map(id => all.find(value => value.id === id)?.label ?? '').filter(Boolean).join(', '); };

// -- What a page needs ---------------------------------------------------------------------------

/** What each page shows, and so reads before it shows it. */
export const SHOWS: Readonly<Partial<Record<View, readonly Thing[]>>> = {
  date: ['age', 'limits'], under_18: ['age', 'limits'], consent: ['consent', 'catalog'], looking_for: ['catalog', 'fields'], about_you: ['profile', 'fields', 'catalog', 'limits'], private_questions: ['sensitive', 'catalog', 'fields', 'limits'],
  whom_to_meet: ['preferences', 'filters', 'sensitive', 'catalog', 'fields'], birth: ['age', 'birth', 'limits'], change_date: ['age', 'limits'], area: ['area'], photo: ['photos'],
};
/** The number of corrections and of changes left holds no page back (D10; DM-138): it is said that it is not known. */
export const lacks = (view: View, held: Held): boolean => (SHOWS[view] ?? []).some(thing => thing !== 'limits' && held[thing] === undefined);

// -- Step 1 --------------------------------------------------------------------------------------

/** How a date stands under its field: said back in words, with the age that it makes. */
export function dateLine(typed: string | undefined, now: number): { text: string; wrong: boolean } | null {
  const read = readDate(typed ?? '');
  if (read.kind !== 'read') return read.kind === 'no_such' ? { text: OWN.no_such_date, wrong: true } : null;
  const age = ageOf(read.value, now), date = OWN.says_date(sayDate(read.value));
  return age === null ? { text: `${date} ${WORDS.not_come}`, wrong: true } : { text: `${date} ${WORDS.makes(age)}`, wrong: false };
}
const DATE_WRONG = { nothing: OWN.date_missing, unclear: OWN.date_unclear, no_such: OWN.no_such_date } as const;
/** How many corrections are left, or null where the number could not be read. */
export const correctionsLeft = ({ limits }: Held): number | null => limits?.birth_date.corrections_left ?? null;

/** Step 5 names the date that Glow holds. */
const datedAnew = (now: string): Named => ({ ...wrong(OWN.date_changed(sayDate(now))), view: 'date' });
async function giveDate(member: Member, saves: Saves, seen: SeenState, typed: string | undefined, forget: 'date' | 'new_date', view: 'date' | 'birth'): Promise<Named | null> {
  const read = readDate(typed ?? ''), { of } = seen.way;
  if (read.kind !== 'read') return wrong(DATE_WRONG[read.kind], 'date');
  if (seen.held.age?.birth_date === read.value) {
    if (!await sure(member, of, 'age')) return wrong(OWN.unread);
    const held = member.getSeen().held.age?.birth_date;
    if (held === read.value) return wrong(OWN.same_date, 'date');
    // An earlier press has changed it after all, or somebody else has: step 5 has the date that is held now, as text.
    if (held) { member.note(of, { typed: without(member.getSeen().way.typed, forget), at: 'birth' }); return datedAnew(held); }
  }
  const outcome = await saves.save({ do: 'adult_check', birth_date: read.value });
  const now = member.getSeen().held.age?.birth_date;
  // What is held by now tells more than an answer that was lost.
  switch (now === read.value ? 'saved' : outcome.kind) {
    case 'signed_out': return none;
    // After another date the details are asked for once more, on step 5's own page.
    case 'saved': if (view === 'date') return leadOn(member, of, view, 'saved'); member.settled(of, ...SAVES.date); member.note(of, { typed: without(member.getSeen().way.typed, forget), at: 'birth' }); return none;
    // Glow did not keep the date, and neither does the app: the way back leads to an empty form (D9).
    case 'not_allowed': member.note(of, { typed: without(member.getSeen().way.typed, forget), at: 'under_18' }); return none;
    case 'invalid': return wrong(wordsFor(outcome as Unsaved), 'date');
    case 'limit': return wrong(OWN.limit);
    // Step 5 has the date that is held now, as text. A second press would take another correction.
    case 'changed': if (view === 'birth' && now) { member.note(of, { typed: without(member.getSeen().way.typed, forget), at: 'birth' }); return datedAnew(now); }
    // falls through
    default: return wrong(wordsFor(outcome as Unsaved));
  }
}
type Unsaved = Parameters<typeof wordsFor>[0];
export const pressDate = (member: Member) => onward(member, 'date', async (seen, saves) => {
  if (!seen.held.age?.birth_date) return giveDate(member, saves, seen, seen.way.typed.date, 'date', 'date');
  const date = (held: Held) => held.age?.birth_date;
  return await unsettled(member, 'date', ['age'], held => [[date(held), date(seen.held)]], () => { const now = date(member.getSeen().held); return now ? [sayDate(now)] : []; }) ?? leadOn(member, seen.way.of, 'date', 'held');
});
/** From the page after a date under 18, back to an empty form. */
export const enterAgain = (member: Member) => { const { way } = member.getSeen(); member.note(way.of, { at: null, said: null, typed: without(way.typed, 'date', 'new_date') }); };
export const pressNewDate = (member: Member) => press(member, (seen, saves) => giveDate(member, saves, seen, seen.way.typed.new_date, 'new_date', 'birth'));

/** The box holds for the text that stood there when it was ticked. */
export const agreed = ({ held: { catalog }, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => !!catalog && typed.agreed === catalog.consents.onboarding.policy_version;
export const consentHeld = ({ consent, catalog }: Held): boolean => consent?.state === 'accepted' && consent.policy_version === catalog?.consents.onboarding.policy_version;
/** Another text stands there than the one that was accepted, or than the one that the box was ticked for. */
export const newText = ({ held: { consent, catalog }, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => { const now = catalog?.consents.onboarding.policy_version; return (consent?.state === 'accepted' && consent.policy_version !== now) || (typed.agreed !== undefined && typed.agreed !== now); };
export const tick = (member: Member) => { const seen = member.getSeen(); edit(member, { agreed: agreed(seen) ? undefined : seen.held.catalog?.consents.onboarding.policy_version }); };
export const pressConsent = (member: Member) => onward(member, 'consent', async (seen, saves) => {
  const { way: { of, typed }, held } = seen;
  if (consentHeld(held) || !agreed(seen)) { const said = await unsettled(member, 'consent', ['consent'], now => [[consentHeld(now), consentHeld(held)]], () => []); if (said) return said; }
  if (consentHeld(member.getSeen().held)) return leadOn(member, of, 'consent', 'held');
  if (!agreed(seen)) return wrong(WORDS.consent_missing, 'agree');
  const outcome = await saves.save({ do: 'consent', decision: 'accepted', policy_version: typed.agreed! });
  if (outcome.kind === 'signed_out') return none;
  // The page itself says that the text is a new one.
  return outcome.kind === 'saved' || consentHeld(member.getSeen().held) ? leadOn(member, of, 'consent', 'saved') : wrong(wordsFor(outcome), outcome.kind === 'new_text' ? 'agree' : undefined);
});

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
  // It waits for step 3, or it is held already: then nothing of it is left to send.
  const waits = answer !== mainAnswer(member.getSeen().held);
  if (!waits) member.settled(seen.way.of, ...SAVES.looking_for);
  return leadOn(member, seen.way.of, 'looking_for', 'passed', { looking_for: waits ? answer : null });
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
const NEXT = (outcome: Outcome) => outcome.kind === 'limit' && outcome.next ? ` ${WORDS.again_from(sayMoment(outcome.next))}` : '';

/** How a page of which all is saved leads on: a press that found each thing held as it is asked for has sent nothing, and so has asked nothing by itself either. */
const sentBy = ({ kind }: Outcome, done: readonly Change[]): 'saved' | 'held' => kind === 'saved' && done.length === 0 ? 'held' : 'saved';
/** Whether what is held says what came of a press: after `unread` it is older than the press (DM-139, BZ4). */
const tells = ({ kind }: Outcome): boolean => kind !== 'unread';
/** Whether these fields are held as they were asked for, so that a lost answer needs no words. */
const same = ({ profile, fields }: Held, asked: Partial<Record<Field, readonly string[]>> & { profile?: string }): boolean => (asked.profile === undefined || asked.profile === profile?.display_name) && FIELDS.every(field => asked[field] === undefined || JSON.stringify(asked[field]) === JSON.stringify(fields?.[field].value_ids));
export const pressAboutYou = (member: Member) => onward(member, 'about_you', async (seen, saves) => {
  const { of } = seen.way, name = chosenName(seen).trim(), gender = chosenGender(seen), looking_for = answersFor(seen), done: Change[] = [];
  if (!name) return wrong(OWN.name_missing, 'name');
  if ([...name].length > 80) return wrong(OWN.name_long, 'name');
  if (dropGone(member, of, 'gender')) return wrong(OWN.gone, 'gender');
  if (gender.length === 0) return wrong(seen.held.fields?.gender.choose_again ? OWN.choose_again : OWN.no_gender_of_yours, 'gender');
  /** What Glow holds of the three where it is something else than is asked for. */
  const holds = (): string[] => { const { held } = member.getSeen(), now = held.profile?.display_name, theirs = ([['looking_for', looking_for], ['gender', gender]] as const).filter(([field, asked]) => held.fields?.[field].value_ids.join() !== asked.join()); return [...(now && now !== name ? [now] : []), ...holdsFor(held, theirs.map(([field]) => field))]; };
  const outcome = await saves.saveAboutYou({ display_name: name, looking_for, gender }, change => { done.push(change); });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || (tells(outcome) && same(member.getSeen().held, { profile: name, looking_for, gender }))) return leadOn(member, of, 'about_you', sentBy(outcome, done), { looking_for: null });
  dropGone(member, of, 'gender');
  return outcome.kind === 'changed' ? named(member, 'about_you', wrong(`${wordsFor(outcome)}${nowHolds(holds())}${savedAlready(done)}`)) : wrong(`${wordsFor(outcome)}${NEXT(outcome)}${savedAlready(done)}`);
});

/** The answer that stands beside a private question: what was chosen now, or else what is held, also where Glow offers that to nobody anew. Null for one that is open. */
export function privateAnswer({ held, way }: Pick<SeenState, 'held' | 'way'>, field: Private): readonly string[] | null {
  const chosen = changesLeft(held, field).until === null ? way.typed[field] : undefined, values = chosen === undefined ? (held.fields?.[field].value_ids ?? []).filter(value => value !== NOT_STATED) : live(held, field, chosen ?? []);
  return values.length > 0 ? values : null;
}
/** The sheet of a private question as it opened: what is chosen in it, and what of Glow's answer the person had been shown by then. */
export type Question = Readonly<{ field: Private; chosen: readonly string[]; shown: string | undefined }>;
export const openQuestion = (seen: Pick<SeenState, 'held' | 'way'>, field: Private): Question => ({ field, chosen: privateAnswer(seen, field) ?? [], shown: seen.way.shown?.[field] });
/** "Keep this answer", or null for "Leave this open". What the app has read under the sheet was not shown: the page still has what was, so the next press names a newer answer (D5). */
export function keepAnswer(member: Member, { field, shown }: Question, answer: readonly string[] | null): void {
  const seen = member.getSeen(); if (seen.way.pressing) return;
  type(member, seen, { [field]: answer }, { said: null, done: undefined, shown: { ...seen.way.shown, [field]: shown } });
}
/** What Glow holds of a private answer, in words, where the page shows another one in its place. */
const privateNow = (seen: Pick<SeenState, 'held' | 'way'>, field: Private): string[] => {
  const held = seen.held.fields?.[field].value_ids ?? [NOT_STATED];
  return JSON.stringify(privateAnswer(seen, field) ?? [NOT_STATED]) === JSON.stringify(held) ? [] : [`${WORDS[field]}: ${labelsOf(seen.held.catalog, field, held) || WORDS.not_answered}`];
};
/** The box of the second consent: ticked for this very text, or given for it before. */
export const agreedPrivately = ({ held, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => privateConsentHolds(held) || (!!held.catalog && typed.agreed_private === held.catalog.consents.sensitive_profile.policy_version);
export const tickPrivate = (member: Member) => { const seen = member.getSeen(); edit(member, { agreed_private: agreedPrivately(seen) ? undefined : seen.held.catalog?.consents.sensitive_profile.policy_version }); };
export const newPrivateText = ({ held: { sensitive, catalog }, way: { typed } }: Pick<SeenState, 'held' | 'way'>): boolean => { const now = catalog?.consents.sensitive_profile.policy_version; return (sensitive?.state === 'accepted' && sensitive.policy_version !== now) || (typed.agreed_private !== undefined && typed.agreed_private !== now); };
/** Nothing goes out, whatever was ticked or chosen, and it is forgotten (the standard, 4.2). */
export const skipPrivate = (member: Member) => press(member, ({ way }) => leadOn(member, way.of, 'private_questions', 'passed', { passed: true }));
export const pressPrivate = (member: Member) => onward(member, 'private_questions', async (before, saves) => {
  const { of } = before.way;
  const asked = (field: Private) => before.way.typed[field] === undefined ? before.held.fields?.[field].value_ids : before.way.typed[field] ?? [NOT_STATED];
  const holds = () => PRIVATE_FIELDS.flatMap(field => privateNow(member.getSeen(), field)), said = await unsettled(member, 'private_questions', ['sensitive', 'fields'], now => [[privateConsentHolds(now), agreedPrivately(before)], ...PRIVATE_FIELDS.map(field => [now.fields?.[field].value_ids, asked(field)] as const)], holds);
  // While the press ran, the page can have lost its reason. Then the next one on the path stands there, and `changed` asks to check a page that has gone (D11): so it says what they are looking for now.
  const gone = (saved: readonly Change[]): Named | null => { const seen = member.getSeen(), { held: now } = seen; return nobodyAsks(seen) ? named(member, 'looking_for', wrong(`${OWN.conflict}${nowHolds(holdsFor(now, ['looking_for']))}${savedAlready(saved)}`)) : none; };
  // With nothing that would have gone out there is nothing to say.
  const wanted = Object.keys(beside('private_questions', before)).length > 0 || (!privateConsentHolds(before.held) && agreedPrivately(before) && PRIVATE_FIELDS.some(field => privateAnswer(before, field) !== null));
  const instead = said || wanted ? gone([]) ?? said : none;
  if (instead) return instead;
  if (PRIVATE_FIELDS.map(field => dropGone(member, of, field)).includes(true)) return wrong(OWN.gone);
  const seen = still(member, of);
  if (!seen) return none;
  const { held, way } = seen, answers: Partial<Record<Private, readonly string[]>> = {}, done: Change[] = [];
  for (const field of askedPrivately(seen)) {
    if (way.typed[field] === undefined || changesLeft(held, field).until !== null) continue;
    const answer = privateAnswer(seen, field), was = held.fields?.[field].value_ids ?? [NOT_STATED];
    // One that was answered and is left open now is taken back. One that never was is not sent: that would use the free first choice (D12).
    const now = answer ?? (was.some(value => value !== NOT_STATED) ? [NOT_STATED] : null);
    if (now && JSON.stringify(now) !== JSON.stringify(was)) answers[field] = now;
  }
  // An answer that is held stands beside a new text too, and whoever ticks that has accepted it for the answer (D12). With none there is nothing to consent to.
  if (Object.keys(answers).length === 0 && !privateConsentHolds(held) && agreedPrivately(seen)) for (const field of askedPrivately(seen)) { const answer = privateAnswer(seen, field); if (answer) answers[field] = answer; }
  // Each question stands as it is held, also where both are open.
  if (Object.keys(answers).length === 0) { member.settled(of, ...SAVES.private_questions); return leadOn(member, of, 'private_questions', PRIVATE_FIELDS.some(field => privateAnswer(seen, field) !== null) ? 'held' : 'passed', { passed: true }); }
  if (!agreedPrivately(seen)) return wrong(WORDS.consent_missing, 'agree');
  const outcome = await saves.savePrivateAnswers({ policy_version: privateConsentHolds(held) ? null : held.catalog!.consents.sensitive_profile.policy_version, ...answers }, change => { done.push(change); });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || (tells(outcome) && privateConsentHolds(member.getSeen().held) && same(member.getSeen().held, answers))) return leadOn(member, of, 'private_questions', sentBy(outcome, done), { passed: true });
  for (const field of PRIVATE_FIELDS) dropGone(member, of, field);
  return outcome.kind === 'changed' ? gone(done) ?? named(member, 'private_questions', wrong(`${wordsFor(outcome)}${nowHolds(holds())}${savedAlready(done)}`)) : wrong(`${wordsFor(outcome)}${NEXT(outcome)}${savedAlready(done)}`, outcome.kind === 'new_text' || outcome.kind === 'not_allowed' ? 'agree' : undefined);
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
export const readPrivateText = (member: Member) => { const { way } = member.getSeen(); if (!way.pressing) member.note(way.of, { at: 'private_questions', said: null }); };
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
export const pressWhomToMeet = (member: Member) => onward(member, 'whom_to_meet', async (seen, saves) => {
  const { of, typed } = seen.way, genders = chosenGenders(seen), ages = chosenAges(seen), minimum_age = readAge(ages.from), maximum_age = readAge(ages.to), done: Change[] = [];
  // One that is no longer offered is named, and left out only by the next press.
  if (seen.held.catalog?.gender.narrowable && dropGone(member, of, 'genders')) return wrong(OWN.gone, 'genders');
  if (typed.genders === undefined && gone(seen)) { type(member, seen, { genders }); return wrong(OWN.gone, 'genders'); }
  if (genders.length === 0) return wrong((typed.genders ?? heldSets(seen.held)?.gender ?? []).length > 0 ? OWN.gone : WORDS.no_gender, 'genders');
  if (typeof minimum_age !== 'number' || maximum_age === undefined || (maximum_age !== null && maximum_age < minimum_age)) return wrong(OWN.ages_wrong, 'ages');
  const [way] = standInTheWay(seen);
  if (way) return wrong(OWN.in_the_way(way.field, way.why));
  const outcome = await saves.saveWhomToMeet({ minimum_age, maximum_age, genders, everyone: typed.everyone ?? [] }, change => { done.push(change); });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || (tells(outcome) && metAs(member.getSeen(), minimum_age, maximum_age, genders, typed.everyone ?? []))) return leadOn(member, of, 'whom_to_meet', 'saved');
  const [stands] = outcome.kind === 'in_the_way' ? outcome.sets : [];
  if (member.getSeen().held.catalog?.gender.narrowable) dropGone(member, of, 'genders');
  if (outcome.kind === 'changed') return named(member, 'whom_to_meet', wrong(`${wordsFor(outcome)}${nowHolds(whomNow(member.getSeen()))}${savedAlready(done)}`));
  return wrong(`${!stands ? wordsFor(outcome) : stands.field === 'gender' ? stands.why === 'retired_value' ? OWN.gone : OWN.genders_off : OWN.in_the_way(stands.field, stands.why)}${savedAlready(done)}`, stands?.field === 'gender' ? 'genders' : undefined);
});

// -- Step 5 --------------------------------------------------------------------------------------

const ASKS_AGAIN = ['missing', 'ambiguous', 'unsupported', 'unavailable'];
/** With none left the form is closed, but only while a chart is asked for or held (D10). Where the number is not known it stays open. */
export const birthClosed = (held: Held): boolean => !!held.birth && !ASKS_AGAIN.includes(held.birth.resolution) && correctionsLeft(held) === 0;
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

/** Whether what stands on the page is what is held, on the date that is held. */
function sameBirth(seen: Pick<SeenState, 'held' | 'way'>): boolean {
  const { birth, age } = seen.held, { time, precision, place } = chosenBirth(seen), read = readTime(time);
  return !!birth && read.kind === 'read' && birth.input.local_time === read.value && birth.input.time_precision === precision && birth.input.place_label.normalize('NFC').trim() === place.normalize('NFC').trim() && birth.input.birth_date === age?.birth_date;
}
/** The three as Glow holds them, in words. */
const birthNow = ({ birth, age }: Held): string[] => birth?.input.local_time && age?.birth_date ? [OWN.together(sayDate(age.birth_date), sayTime(birth.input.local_time), birth.input.time_precision === 'approximate', birth.input.place_label).slice(0, -1)] : [];
/** Step 5 names newer details, and the next press opens the sheet for the person's own. */
const newerBirth = (member: Member): Named => named(member, 'birth', wrong(`${OWN.changed}${nowHolds(birthNow(member.getSeen().held))}`));
/** The three as they are to be saved. All of them are given but the date, so that what goes out is what was shown, whatever is read meanwhile. */
export const pressBirth = (member: Member) => onward(member, 'birth', async before => {
  const { of } = before.way;
  // The closed form, and details that stand as they are held, lead on without a save.
  if (birthClosed(before.held) || sameBirth(before)) {
    const said = await unsettled(member, 'birth', ['birth', 'age'], ({ birth, age }) => [[birth?.input, before.held.birth?.input], [age?.birth_date, before.held.age?.birth_date]], () => birthNow(member.getSeen().held));
    if (said) return said;
  }
  const seen = still(member, of);
  if (!seen) return none;
  const { held } = seen, { age, birth } = held, { time, precision, place } = chosenBirth(seen), read = readTime(time), label = place.normalize('NFC').trim();
  if (birthClosed(held)) return leadOn(member, of, 'birth', 'held');
  // No save while no age state is held (check 3). The page offers none, and this holds to it.
  if (!age?.birth_date || birth === undefined) { await ask(member, of, () => member.askNow()); return pageOf(member.getSeen()) === 'birth' ? wrong(OWN.not_loaded) : none; }
  if (read.kind !== 'read') return wrong(read.kind === 'nothing' ? WORDS.time_missing : OWN.time_unclear, 'time');
  if (!precision) return wrong(WORDS.nothing_chosen, 'precision');
  if (!label) return wrong(OWN.place_missing, 'place');
  if ([...label].length > 200) return wrong(OWN.place_long, 'place');
  const same = sameBirth(seen);
  // The same six again ask for no other chart, but where Glow could not work one out at all or the date has moved on (`change_limits.py`, `ON_THE_DATE_HELD`).
  if (same && birth && (birth.resolution === 'pending' || birth.resolution === 'resolved')) return leadOn(member, of, 'birth', 'held');
  if (same && birth && (birth.resolution === 'ambiguous' || birth.resolution === 'unsupported')) return wrong(WORDS.nothing_changed);
  // Newer details can have come while these stood in their place, since a page with an error stays: they are named before anything is confirmed over them (D5).
  if (unshown('birth', seen)) return newerBirth(member);
  member.note(of, { check: { birth_date: age.birth_date, local_time: read.value, time_precision: precision, place_label: label, change: { do: 'birth_input', local_time: read.value, time_precision: precision, place_label: label } } });
  return none;
});
export const keepEditing = (member: Member) => { const { way } = member.getSeen(); if (!way.pressing) member.note(way.of, { check: null }); };
/** Saves exactly what the sheet showed. If the date is another one by now, or was not shown, nothing goes out and the page shows it. */
export const saveBirth = (member: Member) => press(member, async (seen, saves) => {
  const { held, way: { of, check } } = seen;
  if (!check) return none;
  // Whoever is told that the details were changed is not stopped for the same ones again.
  const said = (now: Held): Named => now.age?.birth_date && now.age.birth_date !== check.birth_date ? wrong(OWN.date_changed(sayDate(now.age.birth_date))) : named(member, 'birth', wrong(OWN.details_changed));
  if (held.age?.birth_date !== check.birth_date) { member.note(of, { check: null }); return held.age === undefined ? wrong(OWN.not_loaded) : said(held); }
  // What the app has read under the sheet was not shown, and a reading can still be on its way: so it is looked at in the save's own turn.
  let newer = false; const outcome = await saves.save(check.change, () => { newer = unshown('birth', member.getSeen()); return newer ? { kind: 'changed', gone: [] } : null; });
  const told = newer ? newerBirth(member) : none;
  member.note(of, { check: null });
  if (told) return told;
  const { birth, age } = member.getSeen().held, asked = check.change, stands = !!birth && birth.resolution !== 'missing' && birth.input.birth_date === age?.birth_date && birth.input.birth_date === check.birth_date && birth.input.local_time === asked.local_time && birth.input.time_precision === asked.time_precision && birth.input.place_label === asked.place_label;
  // What is held by now tells more than an answer that was lost.
  if (outcome.kind !== 'signed_out' && stands && !member.doubts('birth')) return leadOn(member, of, 'birth', 'saved');
  switch (outcome.kind) {
    case 'signed_out': return none;
    case 'saved': return leadOn(member, of, 'birth', 'saved');
    case 'changed': return said(member.getSeen().held);
    case 'limit': return wrong(OWN.limit);
    case 'invalid': return wrong(wordsFor(outcome), outcome.why === 'place_blank' ? 'place' : outcome.why === 'time_missing' ? 'time' : undefined);
    default: return wrong(wordsFor(outcome));
  }
});

// -- Step 6 --------------------------------------------------------------------------------------

export const chosenArea = ({ held, way }: Pick<SeenState, 'held' | 'way'>): string | null => way.typed.area ?? held.area?.area_id ?? null;
export const pressArea = (member: Member, shown: readonly { id: string }[]) => onward(member, 'area', async (seen, saves) => {
  const { of } = seen.way, area_id = chosenArea(seen);
  // Only one that stands on the page is saved: nobody saves what they do not see.
  if (area_id === null || !shown.some(({ id }) => id === area_id)) return wrong(WORDS.no_area, 'area');
  // After an answer that did not tell, what is held is no word on what Glow holds.
  const holds = () => { const name = member.doubts('area') ? null : member.getSeen().held.area?.area_name; return name ? [shownName(name)] : []; };
  if (area_id === seen.held.area?.area_id) return await unsettled(member, 'area', ['area'], ({ area }) => [[area?.area_id, area_id]], holds) ?? leadOn(member, of, 'area', 'held');
  // A reading can be on its way, so it is looked at in the save's own turn.
  const outcome = await saves.save({ do: 'area', area_id }, () => unshown('area', member.getSeen()) ? { kind: 'changed', gone: [] } : null);
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || member.getSeen().held.area?.area_id === area_id) return leadOn(member, of, 'area', 'saved');
  const now = holds(), said = wrong(`${wordsFor(outcome)}${nowHolds(now)}`, outcome.kind === 'invalid' ? 'area' : undefined);
  return now.length > 0 ? named(member, 'area', said) : said;
});

// -- Step 7 --------------------------------------------------------------------------------------

/** The photos that stand on the page: those that are being removed do not. */
export const livePhotos = ({ photos }: Held) => (photos?.items ?? []).filter(({ state }) => state !== 'removed' && state !== 'removal_pending');
/** One chosen photo goes up. The page stays, and shows what became of it, until the person goes on. */
export const addPhoto = (member: Member, photo: MediaSelection, instead?: string) => press(member, async (seen, saves) => {
  type(member, seen, { photo }, { at: 'photo', done: undefined });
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
/** The picture of one that did not finish, to go up once more, or null where the app no longer has it. With no answer to the first request it is the same choice, so that the same grant comes. */
export function sameAgain({ pictures, way: { typed } }: Pick<SeenState, 'pictures' | 'way'>, asset?: string): MediaSelection | null {
  const bytes = asset === undefined ? undefined : pictures.get(asset);
  return bytes ? { selectionId: newSelection(), name: 'Selected photo', declaredMime: 'image/png', bytes: Array.from(bytes) } : typed.photo ?? null;
}
export const removePhoto = (member: Member, asset_id: string) => press(member, async (seen, saves) => {
  // Without one the server's own page is step 7 again.
  const outcome = await saves.save({ do: 'remove', asset_id });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind !== 'saved') return wrong(outcome.kind === 'unknown' ? OWN.photo_not_removed : wordsFor(outcome), 'photo');
  member.note(seen.way.of, { typed: without(member.getSeen().way.typed, 'photo') });
  return none;
});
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

/** The person asks, on any page. What could not be read then shows by the store's own sign. Once all of the page is saved it is the same as the page's own button. */
export const askAgain = (member: Member) => press(member, async before => {
  const { way: { of, done, said } } = before, view = pageOf(before);
  if (done) return leadOn(member, of, done, 'held');
  // What the page shows can still be in doubt after that, and is read too.
  const known = await ask(member, of, async () => { await member.askNow(); return said?.alone === true && member.sure(...SHOWS[view] ?? []); }), seen = still(member, of);
  if (!seen) return none;
  const { held, way, trouble } = seen, page = pageOf(seen);
  // Where an error alone has kept the page open, and all of it is held as it stands there by now, such as after a save whose answer was lost, the way leads on. With anything else typed there it stays (D5).
  if (known && page === view && isBefore(view, pageOf({ ...seen, way: { ...way, at: null } })) && !lacks(view, held) && Object.keys(beside(view, seen)).length === 0) return leadOn(member, of, view, 'held');
  return trouble && page === 'waiting' ? wrong(troubleSaid(trouble)) : none;
});
/** Whether others see the profile, by `where.shown` alone: `visibility` keeps the old word while that is `unsaid` (D3). */
export const whoSees = (where: Where | null): string => !where || where.shown === 'unsaid' ? OWN.unsaid : where.shown === 'shown' ? WORDS.shown : where.visibility === 'paused' ? WORDS.paused : OWN.hidden;
export const troubleSaid = (trouble: Trouble): string => trouble === 'no_answer' ? OWN.cannot_reach : WORDS.not_checked;
/** On from the page that says once that the profile is ready. It does not come back (D11). */
export const leaveReady = (member: Member) => { const { way } = member.getSeen(); member.note(way.of, { first: 'no' }); };
