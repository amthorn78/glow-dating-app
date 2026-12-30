/**
 * Random walks over the pages, on the stand-in (DM-139, BZ7): each step presses one of the page's own buttons, or types what a page can
 * take. Answers are lost, refused and unreadable, and in the second kind another phone and Glow's lists act too, also between the
 * requests of one press, and the app reads anew while a press runs. That phone also puts back what stood there before a save whose answer was
 * lost, and acts while the sheet of a private question stands open. In the third kind somebody else signs in, or nobody, while a press runs, and the
 * walk ends there. Four kinds of people walk (`WHO`), and they go on after sign-up: Glow has a new consent text, also during a press, the details give
 * no chart, so that step 5 is open again, and another phone gives other ones (DM-142, CC6). Now and then that phone gives the very same that stands typed here (DM-143, CD5).
 * From the member's own page they open what hangs from it, pause and resume, take a consent back and give it again, and put right what is missing (AC2-C); they
 * change the profile field by field and whom they want to see, one set at a time, and there a save may change nothing that they did not touch.
 * Each "show me" set counts by itself, and each of the two ages, there and in what a page names; so do an answer that went out where the page called it hidden, on each page that saves one, the only photo that shows, and a newer consent under the sheet that takes one back (AC2-C C1).
 * At step 5 they measure what a press says of a save that Glow did not take, and of one that it took, what it asks on a closed form, and the date beside Glow's details (C7, C8); and after each event, whether a line says that the details stay as they are on an open form (C9). For the pages' tests alone. No screen and no root imports this module.
 */
import { ANSWERS, type Upset } from '../account/testing.ts';
import type { OwnIntent } from '../api/glow-api.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, FIELDS, NOT_STATED, PRIVATE_FIELDS, privateConsentHolds, ROMANCE, type Field, type Held } from './held.ts';
import type { SeenState } from './member.ts';
import * as mine from './own.ts';
import * as at from './press.ts';
import { quiet, type Account } from './testing.ts';
import { readAge, readDate, readTime, sayDate, sayTime } from './typed.ts';
import { ownPage } from './missing.ts';
import { answersFor, askedPrivately, before, fieldOf, FORMS, holding, inside, noDateLeft, pageOf, setOf, type View } from './way.ts';
import { AREAS, meddledWorld, on, ORDER, page, PHOTO, PRESS, text, type Member, type Step } from './walking.ts';

/** What a walk met, by what it looks for. */
export const FAULTS = {
  stuck: 'a page\'s own button does not lead on once Glow answers again', over: 'a newer choice that was never shown was written over', told: 'with one phone and nothing lost, a page said that something changed', other: 'a page went on while something else was held than was asked for',
  behind: 'an answer of step 2 was left behind', empty: 'a private page has no question', sheet: 'birth details went out that the sheet had not shown', early: 'a private answer, or its consent, went out without the person\'s own consent',
  back: 'a save took effect, another phone put back what stood there before, and the same was written over that unsaid', tick: 'a consent was given by a tick for an earlier one: it had been held, or taken back, since the box was ticked', line: 'what was said of a press stood on another page',
  details: 'newer birth details that were never shown were written over', again: 'somebody was led through a page once more, who had not gone back', left: 'somebody was led past what did not save, without a word',
  unsaved: 'a birth save that Glow had not taken was called saved, or counted as saved without a word', shut: 'a line asked to save or to try again on a closed form', denied: 'a line said that something did not save, where Glow had taken it or there was nothing to save', dated: 'a date stood beside Glow\'s birth details that was never theirs', stays: 'a line said that the birth details stay as they are, on an open form',
  untouched: 'a save changed an answer, own words, a switch or a set that the person had not touched there', follows: 'whom they see by what people look for stopped going with their own answers, and they had not touched it',
  who: 'the member\'s own page said who sees the profile, where Glow had not said that, or had said something else', settled: 'something that is missing could not be put right from the member\'s own page',
  hidden: 'an answer or own words went out with the switch on, where the page had said that others do not see them', only: 'the only photo that shows went without its sheet', newer: 'a newer consent was taken back, which the sheet had not named',
  alike: 'a page stopped for the very same that stood typed there', past: 'a page that said an error went on by itself', unasked: 'a private answer, or its consent, went out that nobody asks for by what the app held', next: 'something of one person reached whoever came next',
} as const;
export type Fault = keyof typeof FAULTS;
/** Who walks (PF02-R54). Each of them can be in each kind. */
export const WHO = ['somebody new', 'somebody who has gone back', 'somebody who has used the time help', 'somebody who has finished'] as const;
export type Who = typeof WHO[number];
/** What a walk may still meet, and is no fault (DM-141, CB4 and CB6). Each is counted by its name, and stops nothing. */
export const NO_FAULTS = {
  came_and_went: 'a choice that came and went between two readings', typed_else: 'a choice that was put back while something else was typed here', corrections: 'a birth date, where the setting gives more than one correction',
  reason: 'a way back to the private page, whose reason went meanwhile, led on page by page, or past what stood typed on the page that took its place',
  gap: 'the only photo that showed went, since another phone took the other one away as its removal was on its way (D8)',
  very_same: 'the very same details from another phone, which gave no chart either and were not read, counted as done',
  replaced: 'a refused save of birth details that Glow had taken once from this phone, after the app had read that another phone replaced them, was said not to have saved: it is so',
  late: 'a reading that was on its way before a press, which asked for nothing itself, closed the form as that press ended',
} as const;
export type NoFault = keyof typeof NO_FAULTS;
export type Kind = 'one phone' | 'a second phone and the lists' | 'somebody else signs in';

const generator = (seed: number) => { let now = seed >>> 0; return () => { now = (now + 0x6d2b79f5) >>> 0; let mixed = Math.imul(now ^ (now >>> 15), 1 | now); mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed; return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296; }; };
/** Everything that a press can change, as the server or the app holds it. */
type Values = Record<string, string>;
const word = (value: unknown): string => JSON.stringify(value ?? null), LIMITED = ['gender', ...PRIVATE_FIELDS] as const, set = (values: readonly string[]) => word([...values].sort());
const none = word([NOT_STATED]), open = (values: readonly string[] | undefined) => !values || values.length === 0 ? none : word(values);
const ofGlow = (account: Account): Values => ({
  date: word(account.age.birth_date), name: word(account.profile?.display_name), area: word(account.area), 'age from': word(account.preferences.minimum_age), 'age to': word(account.preferences.maximum_age), details: account.birth ? detailsOf(account.birth.input) : word(null),
  summary: word(account.profile?.summary ?? ''), distance: word(account.preferences.distance_choice), ...Object.fromEntries(LIMITED.flatMap(field => [[`words ${field}`, word(account.fields[field]?.own_words)], [`shown ${field}`, word(account.fields[field]?.shown ?? false)]])),
  ...Object.fromEntries((['gender', 'looking_for', ...PRIVATE_FIELDS] as const).map(field => [field, open(account.fields[field]?.value_ids)])), ...Object.fromEntries(Object.entries(account.sets).map(([field, values]) => [`set ${field}`, set(values)])),
});
const detailsOf = ({ local_time, time_precision, place_label }: { local_time: string | null; time_precision: string; place_label: string }) => word([local_time, time_precision, place_label]);
/** What the app holds of it. One that it does not hold is not here. */
const ofApp = ({ age, profile, area, filters, birth, fields, preferences }: Held): Values => ({
  ...(profile !== undefined && { summary: word(profile?.summary ?? '') }), ...(filters !== undefined && { distance: word(filters?.distance_choice ?? 'anywhere') }), ...(fields !== undefined && Object.fromEntries(LIMITED.flatMap(field => [[`words ${field}`, word(fields?.[field].own_words)], [`shown ${field}`, word(fields?.[field].shown ?? false)]]))),
  ...(age && { date: word(age.birth_date) }), ...(profile !== undefined && { name: word(profile?.display_name) }), ...(area !== undefined && { area: word(area?.area_id) }), ...(filters !== undefined && { 'age from': word(filters?.minimum_age ?? 18), 'age to': word(filters?.maximum_age) }),
  ...(birth !== undefined && { details: birth ? detailsOf(birth.input) : word(null) }), ...(fields !== undefined && Object.fromEntries((['gender', 'looking_for', ...PRIVATE_FIELDS] as const).map(field => [field, open(fields?.[field].value_ids)]))),
  ...(preferences !== undefined && Object.fromEntries((preferences?.selections ?? []).map(({ dimension, accepted_option_ids }) => [`set ${dimension}`, set(accepted_option_ids)]))),
});
/** On a page of the profile or of the preferences: what the person has changed there, and so what its save may change, and no more. The page can lie under the private consent's own. */
function touchedOn({ held, way }: SeenState, offered = true): Values {
  const { typed } = way, seen = { held, way }, view = [...way.opened ?? []].reverse().find(each => each !== 'private_consent'), field = view && fieldOf(view), by = view && setOf(view), listed = (chosen: readonly string[], raw: readonly string[] | null | undefined) => held.catalog ? chosen : raw ?? [];
  if (view === 'name') return typed.name === undefined ? {} : { name: word(typed.name.trim()) };
  if (view === 'words') return typed.summary === undefined ? {} : { summary: word(typed.summary.trim()) };
  if (view === 'see_ages') { const { from, to } = at.chosenAges(seen), age = (value: string) => value ? readAge(value) ?? value : null; return { ...(typed.from !== undefined && { 'age from': word(age(from)) }), ...(typed.to !== undefined && { 'age to': word(age(to)) }) }; }
  if (view === 'see_distance') return typed.distance === undefined ? {} : { distance: word(typed.distance) };
  if (field === 'looking_for') return typed.kinds === undefined ? {} : { looking_for: open(listed(mine.chosenKinds(seen), typed.kinds)) };
  if (field) { const { values, until, words, shows } = mine.chosenField(seen, field); return { ...(typed[field] !== undefined && until === null && { [field]: open(listed(values, typed[field])) }), ...(typed.words !== undefined && { [`words ${field}`]: word(words.trim() || null) }), ...(typed.shows !== undefined && { [`shown ${field}`]: word(shows) }) }; }
  // Where the field may no longer be narrowed the page offers everyone alone, and says so.
  if (by) return { ...((typed.accepts !== undefined || (offered && mine.onlyEveryone(seen, by))) && { [`set ${by}`]: set(listed(mine.chosenSet(seen, by), typed.accepts)) }), ...Object.fromEntries((typed.everyone ?? []).map(each => [`set ${each}`, set([ALL])])) };
  return {};
}
/** What a page asks for as its button is pressed: what stands on it. */
function askedBy(view: Step, seen: SeenState): Values {
  switch (view) {
    case 'about_you': return { name: word(at.chosenName(seen).trim()), gender: open(at.chosenGender(seen)), looking_for: open(answersFor(seen)) };
    case 'private_questions': return Object.fromEntries(askedPrivately(seen).map(field => [field, open(at.privateAnswer(seen, field) ?? undefined)]));
    case 'whom_to_meet': { const { from, to } = at.chosenAges(seen); return { 'age from': word(Number(from)), 'age to': word(to ? Number(to) : null), 'set gender': set(at.chosenGenders(seen)), ...Object.fromEntries((seen.way.typed.everyone ?? []).map(field => [`set ${field}`, set([ALL])])) }; }
    case 'birth': { const { birth } = seen.held, check = seen.way.check; return check ? { details: word([check.local_time, check.time_precision, check.place_label]) } : birth ? { details: detailsOf(birth.input) } : {}; }
    case 'area': return { area: word(at.chosenArea(seen)) };
    default: return {};
  }
}

/** What stands typed in the place of what Glow holds, as the page has it, by its own rules: none of it is here where nothing is typed, or where what is typed does not count. */
function typedBy({ held, way }: SeenState): Values {
  const { typed } = way, seen = { held, way }, ages = at.chosenAges(seen), age = (text: string) => { const read = readAge(text); return read === undefined ? text : read; };
  // While the lists cannot be read, what was typed stands as it is.
  const listed = (chosen: readonly string[], raw: readonly string[] | null) => held.catalog ? chosen : raw ?? [];
  const answer = [typed.looking_for, way.looking_for].find(id => id && (!held.catalog || held.catalog.looking_for_answers.some(each => each.id === id))), { time, precision, place } = at.chosenBirth(seen), read = readTime(time), { check } = way;
  // Under the sheet of step 5 what it asks for stands. What is typed stands in the closed form too: that it is closed shows nobody what Glow holds.
  const details = (check || typed.time !== undefined || typed.precision !== undefined || typed.place !== undefined) && { details: check ? word([check.local_time, check.time_precision, check.place_label]) : word([read.kind === 'read' ? read.value : time, precision, place.normalize('NFC').trim()]) };
  // It stands there too while a page is open that hangs from the one that comes once, and hides what Glow holds as before (DM-145, CF7).
  if ((way.opened ?? []).some(view => ['name', 'words', 'private_consent'].includes(view) || /^(field|see)_/.test(view))) return { ...details, ...touchedOn({ held, way } as SeenState, false) };
  return {
    ...details,
    ...(typed.name !== undefined && { name: word(at.chosenName(seen).trim()) }), ...(typed.gender && { gender: open(listed(at.chosenGender(seen), typed.gender)) }), ...(answer && { looking_for: open([answer]) }), ...(typed.area && { area: word(typed.area) }),
    ...Object.fromEntries(PRIVATE_FIELDS.filter(field => typed[field] !== undefined).map(field => [field, open(listed(at.privateAnswer(seen, field) ?? [], typed[field]!))])),
    ...(typed.from !== undefined && { 'age from': word(age(ages.from)) }), ...(typed.to !== undefined && { 'age to': word(age(ages.to)) }), ...(typed.genders && { 'set gender': set(listed(at.chosenGenders(seen), typed.genders)) }), ...Object.fromEntries((typed.everyone ?? []).map(field => [`set ${field}`, set([ALL])])),
  };
}
/** The names of a page's things that its words can say, and how each is said: `Label of` and `Area` are the stand-in's own. */
const SAID: Readonly<Partial<Record<Step, readonly string[]>>> = { looking_for: ['looking_for'], about_you: ['name', 'gender', 'looking_for'], private_questions: PRIVATE_FIELDS, whom_to_meet: ['age from', 'age to', 'set gender', ...PRIVATE_FIELDS.map(field => `set ${field}`), 'set looking_for'], birth: ['details'], area: ['area'] };
const wordsOf = (name: string, held: string): string => {
  const value = JSON.parse(held) as unknown, labels = (ids: readonly string[]) => ids.includes(ALL) ? WORDS.everyone : ids.map(id => `Label of ${id}`).join(', ');
  if (name === 'name') return String(value); if (name === 'area') return `Area ${String(value)}`;
  if (name === 'details') { const [time, precision, place] = value as [string, string, string]; return value ? `${precision === 'approximate' ? 'about' : 'at'} ${sayTime(time)}, in ${place}` : OWN.details_changed; }
  if ((PRIVATE_FIELDS as readonly string[]).includes(name)) return `${WORDS[name as 'orientation']}: ${held === none ? WORDS.not_answered : labels(value as string[])}`;
  if (name === 'summary') return value ? String(value).replace(/\.$/, '') : OWN.holds_no_words; if (name === 'distance') return value === 'fifty' ? '50 miles' : 'Anywhere';
  if (name.startsWith('words ')) return value ? OWN.holds_words(String(value)) : OWN.holds_no_words; if (name.startsWith('shown ')) return value ? OWN.holds_shown : OWN.holds_not_shown;
  return name.startsWith('set ') && name !== 'set gender' ? OWN.held_set(name.slice(4) as Field, labels(value as string[])) : labels(value as string[]);
};

/** Whether these words say that. The labels of a set can stand in any order, also behind words of their own: "who you see by what people look for, Label of a, Label of b". */
const LABELS = /Label of [^\s,.:]+(?:, Label of [^\s,.:]+)*/g;
const sayIt = (words: string, says: string): boolean => {
  const at = says.indexOf('Label of '), first = says.slice(0, at), wanted = says.slice(at).split(', ');
  return at < 0 ? words.includes(says) : [...words.matchAll(LABELS)].some(({ 0: run, index }) => words.slice(0, index).endsWith(first) && wanted.every(label => run.split(', ').includes(label)));
};
/** Whether a page's words name just this. The two ages stand in one: "ages from 25 to 45", or "ages from 25". */
const nameIt = (words: string, name: string, held: string): boolean => name === 'age from' ? new RegExp(`ages from ${held}(?!\\d)`).test(words) : name === 'age to' ? (held === 'null' ? /ages from \d+(?!\d| to)/ : new RegExp(`ages from \\d+ to ${held}(?!\\d)`)).test(words) : sayIt(words, wordsOf(name, held));

/** The names of each thing's values, and the thing that each address answers with. */
const OF: Readonly<Record<string, readonly string[]>> = { profile: ['name', 'summary'], area: ['area'], filters: ['age from', 'age to', 'distance'], fields: ['gender', 'looking_for', ...PRIVATE_FIELDS, ...LIMITED.flatMap(field => [`words ${field}`, `shown ${field}`])], preferences: FIELDS.map(field => `set ${field}`), age: ['date'], birth: ['details'] };
const ANSWERS_OF: Readonly<Record<string, string>> = { profile: 'profile', 'profile/area': 'area', 'profile/filters': 'filters', 'profile/fields': 'fields', 'profile/preferences': 'preferences', 'eligibility/adult': 'age', 'birth-input': 'birth' }, SECOND = 'another@example.invalid';

/** The fields of which the open page says that others do not see them: at step 3 by the line under the genders, at the two private questions by the page's first line, and on the page of a field by its switch. */
function calledHidden(view: View, seen: SeenState): readonly Field[] {
  const { held } = seen, field = fieldOf(view), { privateText = () => WORDS.private_text } = at as unknown as { privateText?: (held: Held) => string }, words = privateText(held);
  if (view === 'about_you') return held.fields?.gender.shown ? [] : ['gender'];
  if (view === 'private_questions') return words === WORDS.private_text ? PRIVATE_FIELDS : words.includes('Your answers show') ? [] : PRIVATE_FIELDS.filter(each => !words.includes(`${WORDS[each]} shows on your profile`));
  return field && field !== 'looking_for' && !mine.chosenField(seen, field).shows ? [field] : [];
}
/** Whether the switch of an answer that this page saves is another by now than as its button was pressed: at step 3 and at the private questions that is news, whatever else stands there (D12). */
const switched = (view: Step | null, was: SeenState, now: SeenState): boolean => (view === 'about_you' ? ['gender'] as const : view === 'private_questions' ? PRIVATE_FIELDS : []).some(field => (was.held.fields?.[field].shown ?? false) !== (now.held.fields?.[field].shown ?? false));

/** The step whose page the server has the person on, by its answers and by what this run has passed over or, unless it is left out, has waiting: a page after the last step for whoever has none open, and null where the app does not know. */
function serversStep({ where, way }: SeenState, waiting = true): number | null {
  if (!where) return null;
  const { open } = where, step = where.opens === 'closed' ? -1 : !open || where.opens === 'waiting' ? ORDER.length : ORDER.indexOf(open.page === 'age_and_consent' ? where.missing.includes('adult_check') ? 'date' : 'consent' : open.page === 'private_questions' && way.passed ? 'whom_to_meet' : open.page);
  return way.looking_for === null || !waiting ? step : Math.min(step, ORDER.indexOf('about_you'));
}
/** Whether something stands typed on this page that Glow does not hold, by Glow itself. `told`: whether the app can take it for that, by what it holds, or cannot tell. `dated`: whether a press of "Change the date" has failed, for which step 5 stands. `met`: whether the app has held it as it is typed, and another phone has changed it since: nobody had to be told of that. */
function unsavedOn(view: Step, seen: SeenState, member: Member, account: Account, dated: boolean, met: (name: string) => boolean = () => false): Readonly<{ is: boolean; told: boolean }> {
  const { held, way: { typed } } = seen, glow = ofGlow(account), app = ofApp(held), typing = typedBy(seen), another = (text: string | undefined) => { const read = readDate(text ?? ''); return text !== undefined && read.kind === 'read' && read.value !== account.age.birth_date && read.value !== held.age?.birth_date; };
  const thingOf = (name: string) => Object.keys(OF).find(thing => OF[thing]!.includes(name)) as keyof Held;
  const both = (is: boolean) => ({ is, told: is });
  if (view === 'photo') return both(typed.photo !== undefined || at.livePhotos(held).some(({ state }) => state === 'upload_pending'));
  if (view === 'date') return both(another(typed.date));
  const date = view === 'birth' && dated && another(typed.new_date) && at.correctionsLeft(held) !== 0, names = (SAID[view] ?? []).filter(name => (name !== 'looking_for' || view === 'looking_for') && typing[name] !== undefined && !(view === 'birth' && at.birthClosed(held))), known = (name: string) => typing[name] === app[name] && !member.doubts(thingOf(name));
  // A tick for a text that is not agreed to yet, beside an answer: what it asks for did not go out.
  const tick = view === 'private_questions' && askedPrivately(seen).length > 0 && typed.agreed_private !== undefined && typed.agreed_private === held.catalog?.consents.sensitive_profile.policy_version && !privateConsentHolds(held) && askedPrivately(seen).some(field => at.privateAnswer(seen, field) !== null);
  // With gender's switch off step 4 stands on everyone by itself.
  if (view === 'whom_to_meet' && at.gendersOff(seen)) return { is: glow['set gender'] !== set([ALL]), told: true };
  // An answer of step 2 is left behind by no page: step 3 has it wait (`behind`). A private page without its reason has nobody who asks.
  return { is: date || tick || (names.some(name => typing[name] !== glow[name] && !known(name) && !met(name)) && view !== 'looking_for' && !(view === 'private_questions' && askedPrivately(seen).length === 0)), told: date || tick || names.some(name => !known(name)) || at.lacks(view, held) || (at.SHOWS[view] ?? []).some(thing => thing !== 'limits' && member.doubts(thing)) };
}

const TIMES = ['4:13:27 am', '6:40 am'], PLACES = ['Synthetic Place', 'Another Place'], DATES = ['1994-03-02', '1994-03-03', '1994-03-04'], GENDERS = ['woman', 'man', 'non-binary'], LISTS: Readonly<Partial<Record<Field, readonly string[]>>> = { orientation: ['straight', 'bisexual', 'queer'], relationship_status: ['single', 'separated-or-divorcing'], gender: GENDERS };

/** Whoever starts, by who they are: on their way for the first time, back at an earlier page, at step 5 after the time help or "Change the date" and "Back", or finished, where Glow then asks for something once more. */
async function begins(who: Who, start: Step, answer: string, skip: boolean, chance: (share: number) => boolean, world: ReturnType<typeof meddledWorld>) {
  if (who === 'somebody new') return on(start, { answer: start === 'private_questions' ? ROMANCE : answer, skip, world });
  const client = await on('photo', { answer, skip, world }), { member, account, glow } = client, finished = who === 'somebody who has finished' || chance(0.5);
  if (finished) { await at.addPhoto(member, PHOTO); await at.pressPhoto(member); if (who === 'somebody who has finished') { glow.work(); await member.refresh(); at.leaveReady(member); } }
  if (who === 'somebody who has gone back') { if (finished) await noChart(client); for (let pages = ORDER.length; pages > 0 && page(member) !== start && at.back(member); pages -= 1); }
  if (who === 'somebody who has used the time help') { if (finished) await noChart(client); while (page(member) !== 'birth') at.back(member); at.open(member, chance(0.5) ? 'time_help' : 'change_date'); at.back(member); }
  if (who === 'somebody who has finished') { if (chance(0.5)) glow.catalog.location.distance_choices.push({ id: 'fifty', label: '50 miles' }); if (chance(0.5)) { /* Nothing is asked for once more. */ } else if (chance(0.7)) glow.catalog.consents.onboarding = { policy_version: 'consent.onboarding.v0', text: 'Another text.' }; else await noChart(client); account.recompute(glow.catalog); await member.refresh(); }
  return client;
}
/** The details gave no chart: step 5 is open again. */
const noChart = async ({ member, account, glow }: Pick<Awaited<ReturnType<typeof on>>, 'member' | 'account' | 'glow'>) => { account.birth!.resolution = 'unavailable'; account.recompute(glow.catalog); await member.refresh(); };

export async function walk(seed: number, kind: Kind, steps = 26): Promise<{ met: Fault[]; known: NoFault[]; pressed: number; trail: string[]; who: Who; /** In the third kind: whether somebody else came. */ came: boolean }> {
  const random = generator(seed), chance = (share: number) => random() < share, one = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;
  const met = new Set<Fault>(), known = new Set<NoFault>(), trail: string[] = [], find = (fault: Fault, what: string) => { met.add(fault); trail.push(`!! ${fault}: ${what}`); }, allow = (what: NoFault, how: string) => { known.add(what); trail.push(`?? ${what}: ${how}`); };
  const who = WHO[Math.floor(seed / 4) % WHO.length]!;
  const world = meddledWorld(), other = kind === 'somebody else signs in', start = one<Step>(other ? [...ORDER, 'birth', 'area', 'area', 'private_questions'] : ORDER), { member, account, glow, meddle, server, client } = await begins(who, start, one([ROMANCE, ROMANCE, 'friendship']), chance(0.4), chance, world);
  /** Some walks with one phone in which no request goes wrong. */
  const calm = kind === 'one phone' && seed % 4 === 0;
  account.corrections = one([1, 1, 2]); const more = account.corrections > 1; await member.refresh(); trail.push(`${who}, from ${page(member)}`);
  /** Each state of the birth details that Glow has held: its version, the date and the three, whether it asks for them again for a moved date, and how a line names it beside a date. */
  const held5: { version: number; date: string; six: string; moved: boolean; names: (date: string) => string }[] = [];
  /** Each date that Glow has held during this press. */
  let dates5: string[] = [];
  /** The first of `held5` that Glow has held during this press. */
  let from5 = 0;
  /** The versions of the details that the app has held during this press. */
  const read5 = new Set<number>();
  const had = () => {
    const { birth, age } = account; if (age.birth_date) dates5.push(age.birth_date); if (!birth?.input.local_time) return;
    const { input } = birth, moved = birth.resolution === 'missing', names = (date: string) => OWN.together(sayDate(date), sayTime(input.local_time!), input.time_precision === 'approximate', input.place_label).slice(0, -1);
    held5.push({ version: birth.version, date: input.birth_date, six: detailsOf(input), moved, names });
  };
  had();
  /** Whether Glow answered a birth save of this press that it took it, or a save of the date; whether it refused one for the limit, or since it has no consent for it; and whether this press has asked Glow for anything. */
  let took = false, tookDate = false, limited = false, refused5 = false, requested = false;
  /** Each of the details, with its date, that Glow has taken from this phone. */
  const taken5 = new Set<string>();

  // -- What goes to the server, and what it was like before
  /** On a page of their own: what this press may change. On each page that saves an answer: the fields of which the page said, as the button was pressed, that others do not see them. */
  let touching: Values | null = null, hidden: readonly Field[] = [];
  /** The photo whose sheet this press comes from. For each of the two consents, the text that the open sheet stands on: the one that was agreed to as it opened, or as its words named a newer one. */
  let photoSheet: string | null = null; const sheetOf: { consent?: string | null | undefined; sensitive?: string | null | undefined } = {}, stands_ = (thing: 'consent' | 'sensitive') => { sheetOf[thing] = member.getSeen().held[thing]?.policy_version; }, sheets = (which: 'withdraw' | 'withdraw_private') => { at.openSheet(member, which); stands_(which === 'withdraw' ? 'consent' : 'sensitive'); };
  /** The commands that have gone once: a lost one goes again as it was made. */
  const keys = new Set<string>();
  let theirs: Values = {}, ticked = false, held = false, sheet: string | null = null, pressed = 0;
  /** Who gave each value that Glow holds: this phone, or another one. */
  const by: Record<string, 'this' | 'other'> = {}, own = server.own!;
  /** What the person was last shown of each: the app came to hold it while nothing stood typed in its place or while the same did, or a page's words have named it. It is told from what is held and typed alone, and never from what the app remembers of it. */
  const shown: Values = {};
  /** When, by one count of all that happens at Glow: each value was changed there by the other phone, and by this one, and to what; the answer was given that the app holds of it, and the one that was shown. */
  let count = 0; const theirsAt: Record<string, number> = {}, oursAt: Record<string, number> = {}, ours: Values = {}, answeredAt: Record<string, number> = {}, heldAt: Record<string, number> = {}, shownAt: Record<string, number> = {}, lastHeld: Record<string, unknown> = {};
  /** Whether the person has gone back, by themselves, to the page where they stand: the app's own mark says it, where another page would stand without that. From there they go on one page at a time. */
  const back_ = (seen = member.getSeen()) => { const { way } = seen; return way.at !== null && pageOf({ ...seen, way: { ...way, at: null, held: [], check: null, looking_for: null } }) !== pageOf(seen); };
  /** Whether they have pressed "Back" on a page of a step, and the app has a way back for them since: the time help and "Change the date" are none (AC2-C). */
  let went = (who === 'somebody who has gone back' || who === 'somebody who has used the time help') && member.getSeen().way.at !== null;
  /** The pages that a press of theirs left with an error, or before which another one opened during it, until they go on or back from there by themselves. So are those before which another one opened while something typed there had never been pressed, for whoever had gone back, and under the sheet of step 5. */
  const failed = new Set<Step>(); let dated = false;
  /** Where they stood as the store was last heard, and whether the sheet was open there; and that they are going back by themselves just now. */
  let before_: Readonly<{ view: View; sheet: boolean; went: boolean }> = { view: page(member), sheet: false, went: back_() }, backing = false;
  /** What stands typed, and whether the app has held it just so since it does. */
  const typedAs: Record<string, { value: string; met: boolean }> = {}, metBefore = (name: string) => typedAs[name]?.met === true && by[name] === 'other';
  /** The private page lost its reason while something unsaved held it: it can come back, and then it stands before a page that somebody had gone on to. */
  let lostReason = false;
  /** The page that has taken the place of a private one without its reason, while it stands; and those of `failed` that were such a page, and that no press has left. */
  let instead: View | null = null; const replaced = new Set<Step>();
  const opensBefore = () => { if (member.getSeen().way.home) { before_ = { view: page(member), sheet: false, went: false }; instead = null; return; } const now = page(member), { view, sheet, went } = before_, from: View = ['time_help', 'change_date'].includes(view) ? 'birth' : view; before_ = { view: now, sheet: member.getSeen().way.check !== null, went: back_() }; if (!backing && (went || from !== view || sheet) && ORDER.includes(from as Step) && ORDER.includes(now as Step) && ORDER.indexOf(now as Step) < ORDER.indexOf(from as Step) && FORMS[from as Step].some(name => member.getSeen().way.typed[name] !== undefined) && !failed.has(from as Step)) { failed.add(from as Step); if (instead === view) replaced.add(from as Step); } if (now !== view) instead = view === 'private_questions' && !backing && askedPrivately(member.getSeen()).length === 0 ? now : null; };
  /** A page that took the place of a private one without its reason, for whoever had gone back to that one, until they come to the server's own page. */
  let stood: View = page(member), was_ = back_(), reason = false; const arrives = () => { const now = page(member); if (now !== stood) { reason = stood === 'private_questions' && (was_ || reason) && askedPrivately(member.getSeen()).length === 0 || (reason && !(ORDER.indexOf(now as Step) === serversStep(member.getSeen()))); stood = now; } was_ = back_(); if (member.getSeen().way.at === null) went = false; };
  /** Nobody stands past a page that did not save, while something stands there that Glow does not hold. Where nothing does as the person goes on, it is over. */
  const passes = (how: string, over: readonly Step[] = []) => { if (member.getSeen().way.home) { failed.clear(); return; } const now = page(member), to = ORDER.includes(now as Step) ? ORDER.indexOf(now as Step) : ['waiting', 'ready', 'own'].includes(now) ? ORDER.length : -1; for (const view of [...failed]) { const { is } = unsavedOn(view, member.getSeen(), member, account, dated, metBefore), past = to > ORDER.indexOf(view); if (past && is) (replaced.has(view) || (view === 'private_questions' && lostReason) ? (what: string) => allow('reason', what) : (what: string) => find('left', what))(`${view}, on ${now}, ${how}`); if ((past && is) || over.includes(view)) { failed.delete(view); replaced.delete(view); } } };
  const back = () => { const from = page(member); backing = true; at.back(member); backing = false; failed.delete(from as Step); if (from !== 'change_date' && from !== 'time_help') went = true; stood = page(member); was_ = back_(); };
  /** The question whose sheet stands open: what the app reads of it is not shown. */
  let under: string | null = null;
  /** For each consent: whether the box was ticked, and whether the app has held that consent since, or has read that it was taken back. */
  const ticks = { agreed: { held: false, taken: false, version: 0 }, agreed_private: { held: false, taken: false, version: 0 } };
  /** What Glow has said of the profile last, or null since a change that can move it had an answer that did not tell; and what it said before that, while the last word may still be on its way. */
  /** Somebody else signs in, or this person signs out, once the press has sent this many requests: the answer to that one waits for it, and then for as many promises as chance has it. */
  let another: { address: string | null; was: string; now: () => string; come: Promise<unknown> } | null = null, comes = Infinity;
  type Told = Readonly<{ visibility: string; consent: boolean }>;
  const saysNow = (): Told => { const { profile, consent } = account; return { visibility: profile?.visibility ?? 'incomplete', consent: consent?.state === 'accepted' && consent.policy_version === glow.catalog.consents.onboarding.policy_version }; };
  let told: Told | null = saysNow(), earlier: Told | null = told, pageSaid = '';
  /** The member's own page says one of the three only where Glow has said it: so after each event, and at each moment of a press. */
  const says = () => {
    const seen = member.getSeen(); if (page(member) !== 'own' || another) return; const { line, missing, unsure } = ownPage(seen), words = [line?.text, missing?.text, unsure?.text, seen.way.said?.text].filter(Boolean).join(' ').replace(/[^.]*\b(?:cannot tell yet|Checking) whether[^.]*\./g, ''); if (words === pageSaid) return; pageSaid = words;
    const claims = [[/others can see|still shown/i, 'visible'], [/is paused|still paused|stays paused/i, 'paused'], [/is not shown|not showing your profile/i, 'incomplete']] as const;
    for (const [claim, state] of claims) if (claim.test(words) && !(told && [told, earlier].some(each => each && each.visibility === state && (state !== 'visible' || each.consent)))) find('who', `${words} — and Glow: ${word(told)}`);
  };
  const note = () => {
    opensBefore(); const seen = member.getSeen(), typed = typedBy(seen), now_ = ofApp(seen.held); lostReason = failed.has('private_questions') && (lostReason || askedPrivately(seen).length === 0);
    for (const name of Object.keys(typedAs)) if (typed[name] === undefined) delete typedAs[name];
    for (const [name, value] of Object.entries(typed)) { const thing = Object.keys(OF).find(each => OF[each]!.includes(name)) as keyof Held, was = typedAs[name]?.value === value && typedAs[name].met; typedAs[name] = { value, met: was || (now_[name] === value && !member.doubts(thing)) }; }
    if (seen.held.birth) read5.add(seen.held.birth.version);
    for (const [thing, names] of Object.entries(OF)) if (seen.held[thing as keyof Held] !== lastHeld[thing]) { lastHeld[thing] = seen.held[thing as keyof Held]; for (const name of names) heldAt[name] = answeredAt[thing] ?? 0; }
    for (const [name, held] of Object.entries(now_)) if (name !== under && (typed[name] === undefined || typed[name] === held)) { shown[name] = held; shownAt[name] = heldAt[name] ?? 0; }
    for (const [tick, thing] of [['agreed', 'consent'], ['agreed_private', 'sensitive']] as const) { const now = seen.held[thing]; if (now?.state === 'accepted' && now.policy_version === boxes[tick]) ticks[tick].held = true; if (now?.state === 'withdrawn' && now.version !== ticks[tick].version) ticks[tick].taken = true; }
    says(); if (seen.way.said && seen.way.said.page !== page(member)) find('line', `${seen.way.said.page}, on ${page(member)}: ${seen.way.said.text.slice(0, 40)}`);
  };
  /** The text that stood there when each box was ticked last. */
  const boxes: { agreed?: string; agreed_private?: string } = { ...(member.getSeen().way.typed.agreed && { agreed: member.getSeen().way.typed.agreed }) };
  // While the consent could not be read the page shows no box.
  const tick = (which: 'agreed' | 'agreed_private') => { if (member.getSeen().held[which === 'agreed' ? 'consent' : 'sensitive'] === undefined) return; (which === 'agreed' ? at.tick : at.tickPrivate)(member); const now = member.getSeen().way.typed[which]; if (now !== undefined) { boxes[which] = now; ticks[which] = { held: false, taken: false, version: member.getSeen().held[which === 'agreed' ? 'consent' : 'sensitive']?.version ?? 0 }; } };
  /** Whether the consent of each box had been held since its tick, as the last button was pressed. */
  let spent = { consent: false, sensitive_consent: false };
  /** What the last save of this phone changed, as the other phone puts it back. */
  let undo: (() => void) | null = null;
  note(); member.subscribe(note);
  server.own = (request, session) => {
    requested = true; const thing = ANSWERS_OF[request.path.replace('/api/v1/', '')];
    if (request.method !== 'POST') { if (thing) answeredAt[thing] = count; if (request.path.endsWith('profile/completion')) { earlier = told; told = saysNow(); } return own(request, session); }
    if (session && session.address === SECOND) { find('next', `a command went out: ${request.path}`); return own(request, session); }
    const intent = request.body as unknown as OwnIntent, was_ = intent.operation === 'profile_field' ? account.fields[intent.field]?.version : undefined, was = ofGlow(account), consented = account.sensitive?.state === 'accepted', followed = account.preferences.follows, seen = member.getSeen();
    // On a page of their own the app goes by the consent that it holds. One that another phone took back, and that nothing has read since, it cannot know of: the server refuses that save, and `gone` says so if it does not.
    const unread = touching !== null && privateConsentHolds(seen.held), gone = unread && !consented && (intent.operation === 'profile_field' ? (PRIVATE_FIELDS as readonly string[]).includes(intent.field) : intent.operation === 'preferences' && intent.selections.some(({ dimension, accepted_option_ids }) => (PRIVATE_FIELDS as readonly string[]).includes(dimension) && !accepted_option_ids.includes(ALL)));
    // To a repeat that it knows Glow answers with 200, and changes nothing (AC2-C C3).
    const repeats = [...account.done.keys()].some(slot => slot.endsWith(` ${intent.meta.idempotency_key}`));
    if ((intent.operation === 'sensitive_consent' && intent.decision === 'accepted') || (intent.operation === 'profile_field' && (PRIVATE_FIELDS as readonly string[]).includes(intent.field))) if (!(seen.way.opened ?? []).some(view => view === 'private_consent' || fieldOf(view) || setOf(view)) && seen.held.fields && !answersFor(seen).includes(ROMANCE)) find('unasked', intent.operation);
    const gave = (intent.operation === 'consent' ? account.consent : account.sensitive)?.version;
    const old = { summary: account.profile?.summary, distance: account.preferences.distance_choice, name: account.profile?.display_name, area: account.area, fields: structuredClone(account.fields), sets: structuredClone(account.sets), ages: [account.preferences.minimum_age, account.preferences.maximum_age] as const };
    const stood_ = intent.operation === 'consent' ? account.consent : account.sensitive, one_ = intent.operation === 'media' && intent.action === 'remove' ? account.photos.find(({ asset_id }) => asset_id === intent.asset_id) : undefined, showed = one_?.state === 'approved', shows_ = ({ state }: { state: string }) => state === 'approved';
    count += 1; const answer = own(request, session), took_ = answer?.status === 200 && !repeats;
    // What changed nothing gave nothing. But one that Glow refused counts too as it goes for the first time, where the app itself held that the consent is not given: it had no reason to make that.
    const counts = took_ || (!keys.has(intent.meta.idempotency_key) && !privateConsentHolds(seen.held)), private_ = (name: string) => (PRIVATE_FIELDS as readonly string[]).includes(name);
    if (counts && !consented && !('sensitive' in theirs) && intent.operation === 'profile_field' && private_(intent.field)) find('early', intent.field);
    if (counts && !consented && !('sensitive' in theirs) && intent.operation === 'preferences' && intent.selections.some(({ dimension, accepted_option_ids }) => private_(dimension) && !accepted_option_ids.includes(ALL))) find('early', 'a set');
    if (counts && intent.operation === 'sensitive_consent' && intent.decision === 'accepted' && !ticked) find('early', 'the consent'); keys.add(intent.meta.idempotency_key);
    if (showed && answer?.status === 200 && one_!.state !== 'approved' && !account.photos.some(shows_) && photoSheet !== one_!.asset_id) { if ((seen.held.photos?.items ?? []).some(each => shows_(each) && each.asset_id !== one_!.asset_id)) allow('gap', one_!.asset_id); else find('only', one_!.asset_id); }
    if ((intent.operation === 'consent' || intent.operation === 'sensitive_consent') && intent.decision === 'withdrawn' && took_ && stood_?.state === 'accepted') { const on = sheetOf[intent.operation === 'consent' ? 'consent' : 'sensitive']; if (on !== undefined && on !== stood_.policy_version) find('newer', `${stood_.policy_version}, under a sheet for ${on}`); }
    if (intent.operation === 'profile_field' && hidden.includes(intent.field) && intent.shown && answer?.status === 200 && account.fields[intent.field]!.version !== was_) find('hidden', `${intent.field}: ${word(intent.value_ids)}, ${word(intent.own_words)}`);
     if (gone && took_) find('early', `${intent.operation}, which Glow took`); had(); if (intent.operation === 'birth_input' && answer?.status === 200) { took = true; taken5.add(`${intent.input.birth_date} ${detailsOf(intent.input)}`); }
    if (intent.operation === 'adult_check' && answer?.status === 200) tookDate = true; if (['birth_input', 'adult_check'].includes(intent.operation) && answer?.status === 429) limited = true; if (intent.operation === 'birth_input' && answer?.status === 403) refused5 = true;
    const now = ofGlow(account), changed = Object.keys(now).filter(name => now[name] !== was[name]); if (thing) answeredAt[thing] = count;
    if (touching) for (const name of changed) if (!(name in touching) && intent.operation !== 'sensitive_consent' && !(name === 'set looking_for' && followed && 'looking_for' in touching)) find('untouched', `${name}: ${was[name]} by ${now[name]}`);
    if (intent.operation === 'preferences' && followed && !account.preferences.follows && !(touching ? 'set looking_for' in touching : (seen.way.typed.everyone ?? []).includes('looking_for'))) find('follows', word(intent.selections));
    // One that the server knows already gives nothing anew.
    const given = intent.operation === 'consent' ? account.consent : intent.operation === 'sensitive_consent' ? account.sensitive : null, { taken, held: once } = ticks[intent.operation === 'consent' ? 'agreed' : 'agreed_private'];
    if (given && given.version !== gave && given.state === 'accepted') { if (spent[intent.operation as 'consent']) find('tick', intent.operation); else if (taken || once) find('tick', `${intent.operation}, which the app had read as given or taken back since`); }
    if (changed.length > 0) undo = () => {
      for (const name of changed) {
        // No server puts the area or the name back at none.
        if (name === 'name' && old.name) { account.profile!.display_name = old.name; account.profile!.version += 1; } else if (name === 'area' && old.area) { account.area = old.area; account.profile!.version += 1; }
        else if (name === 'summary' && account.profile) { account.profile.summary = old.summary ?? ''; account.profile.version += 1; } else if (name === 'distance') { account.preferences.distance_choice = old.distance; account.preferences.version += 1; }
        else if (/^(words|shown) /.test(name)) { const each = name.slice(6) as Field, before = old.fields[each]; if (before && account.fields[each] && (each === 'gender' || account.sensitive?.state === 'accepted')) account.fields[each] = { ...account.fields[each]!, version: account.fields[each]!.version + 1, own_words: before.own_words, shown: before.shown }; }
        else if (name === 'age from') { account.preferences.minimum_age = old.ages[0]; account.preferences.version += 1; } else if (name === 'age to') { account.preferences.maximum_age = old.ages[1]; account.preferences.version += 1; } else if (name.startsWith('set ')) { const each = name.slice(4) as Field; account.sets[each] = old.sets[each]; account.preferences.version += 1; }
        else if (name in old.fields) { if (!(PRIVATE_FIELDS as readonly string[]).includes(name) || account.sensitive?.state === 'accepted') field(name as Field, ...old.fields[name as Field]!.value_ids); }
      }
    };
    for (const name of Object.keys(now)) if (now[name] !== was[name]) {
      const gave = by[name]; by[name] = 'this';
      // What another change brings with it by the server's own rules is no choice of anybody's that this press writes over.
      const asked = { adult_check: 'date', birth_input: 'details', profile: name, profile_field: intent.operation === 'profile_field' && !name.includes(' ') ? intent.field : undefined, area: 'area' }[intent.operation as string] ?? (['preferences', 'filters'].includes(intent.operation) || (intent.operation === 'profile_field' && [`words ${intent.field}`, `shown ${intent.field}`].includes(name)) ? name : '');
      const before = oursAt[name] ?? 0, same = ours[name] === now[name]; oursAt[name] = count; ours[name] = now[name]!;
      if (name === asked && gave === 'other' && was[name] === shown[name] && (theirsAt[name] ?? 0) > (shownAt[name] ?? 0)) {
        const how = `${was[name]} by ${now[name]}`;
        if (name === 'date' && more) allow('corrections', `${name}: ${how}`); else if (before <= (shownAt[name] ?? 0)) allow('came_and_went', `${name}: ${how}`); else if (same) find('back', `${name}: ${how}`); else allow('typed_else', `${name}: ${how}`);
      }
      if (name === asked && gave === 'other' && was[name] !== shown[name]) find(name === 'details' ? 'details' : 'over', `${name}: ${was[name]} by ${now[name]}, and the page had shown ${shown[name]}`);
    }
    if (intent.operation === 'birth_input' && now.details !== was.details && now.details !== sheet) find('sheet', now.details!);
    return answer;
  };

  // -- The other phone, and the lists
  const field = (name: Field, ...value_ids: string[]) => { const was = account.fields[name] as OwnFieldValue | undefined; if (account.profile) account.fields[name] = { own_words: null, shown: false, choose_again: false, ...was, version: (was?.version ?? 0) + 1, value_ids }; };
  const elsewhere: Record<string, () => void> = {
    name: () => { if (account.profile) { account.profile.display_name = one(['From Elsewhere', 'Made Up']); account.profile.version += 1; } }, gender: () => field('gender', one(GENDERS)), looking: () => field('looking_for', one([ROMANCE, 'friendship'])),
    orientation: () => { if (account.sensitive?.state === 'accepted') field('orientation', one([...LISTS.orientation!, NOT_STATED])); }, status: () => { if (account.sensitive?.state === 'accepted') field('relationship_status', one([...LISTS.relationship_status!, NOT_STATED])); },
    summary: () => { if (account.profile) { account.profile.summary = one(['', 'Some words.', 'Their words.']); account.profile.version += 1; } }, words: () => { const name = one(['gender', 'orientation'] as const), was = account.fields[name]; if (was && (name === 'gender' || account.sensitive?.state === 'accepted')) account.fields[name] = { ...was, version: was.version + 1, own_words: one([null, 'mine', 'theirs']) }; },
    shown: () => { const name = one(LIMITED), was = account.fields[name]; if (was && (name === 'gender' || account.sensitive?.state === 'accepted')) account.fields[name] = { ...was, version: was.version + 1, shown: !was.shown }; }, distance: () => { if (glow.catalog.location.distance_choices.length > 1) { account.preferences.distance_choice = one(['anywhere', 'fifty']); account.preferences.version += 1; } },
    kinds: () => { if (account.fields.looking_for) { const was = account.preferences.follows; field('looking_for', ...one([[ROMANCE], ['friendship'], [ROMANCE, 'friendship'], [ROMANCE, 'long-term']])); if (was) { account.sets.looking_for = [...account.fields.looking_for.value_ids]; account.preferences.version += 1; } } }, limit: () => { account.limits[one(LIMITED)] = one([{ changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }, { changes_left: 1, next_change_at: null }]); },
    see: () => { if (account.profile) { account.sets.looking_for = one([[ALL], ['friendship'], [...account.fields.looking_for?.value_ids ?? [ALL]]]); account.preferences.follows = account.sets.looking_for.join() === account.fields.looking_for?.value_ids.join(); account.preferences.version += 1; } },
    ages: () => { if (account.profile) { [account.preferences.minimum_age, account.preferences.maximum_age] = one([[18, null], [25, null], [30, null], [30, 55], [35, 45], [18, 25], [25, 55], [60, null]] as const); account.preferences.version += 1; } },
    // A set that stands in the way: it is held, and its choice is offered no more. Once it is to end here, that phone can choose another one.
    stuck: () => { const name = one(['gender', 'gender', 'looking_for', ...PRIVATE_FIELDS] as const), { values, retired_values } = glow.catalog[name], mains = glow.catalog.looking_for_answers, gone = values.find(({ id }) => name !== 'looking_for' || !mains.some(main => main.id === id)); if (!account.profile || values.length < 2 || !gone || (name !== 'gender' && name !== 'looking_for' && account.sensitive?.state !== 'accepted')) return; account.sets[name] = [gone.id]; if (name === 'looking_for') account.preferences.follows = false; account.preferences.version += 1; retired_values.push(...values.splice(values.indexOf(gone), 1)); for (const main of mains) main.finer_ids = main.finer_ids.filter(id => id !== gone.id); next(); },
    // One of the two consents has a new text, and it was agreed to there.
    renewed: () => { const name = one(['onboarding', 'sensitive_profile', 'sensitive_profile'] as const), thing = name === 'onboarding' ? 'consent' : 'sensitive', now = account[thing]; if (now?.state !== 'accepted') return; const policy_version = `consent.${name}.v${++version}`; glow.catalog.consents[name] = { policy_version, text: `Text ${version}.` }; account[thing] = { version: now.version + 1, state: 'accepted', policy_version }; },
    // Two photos, one of which shows or is still being checked.
    photos: () => { const live = account.photos.filter(({ state }) => state !== 'removed' && state !== 'removal_pending'); if (!account.profile || live.length === 0 || live.length > 2) return; const state = one(['approved', 'quarantined'] as const); account.photos.push({ kind: 'media', asset_id: `00000000-0000-4000-8000-0000000007${String(++shots).padStart(2, '0')}`, version: 2, state, approved_delivery_ref: state === 'approved' ? `delivery-more-${shots}` : null }); account.moves += 2; }, genders: () => { if (account.profile) { account.sets.gender = [one([ALL, ...GENDERS])]; account.preferences.version += 1; } },
    set: () => { if (account.profile) { const name = one(PRIVATE_FIELDS); account.sets[name] = [one([ALL, ...LISTS[name]!])]; account.preferences.version += 1; } },
    area: () => { if (account.profile) { account.area = one(AREAS).id; account.profile.version += 1; } },
    details: () => {
      const { birth, age } = account, free = !birth || !['pending', 'resolved'].includes(birth.resolution), local_time = one(['04:13:27', '06:40:00', '01:02:03']); if (!age.birth_date || account.consent?.state !== 'accepted' || (!free && account.corrections === 0)) return;
      // The first ones, and others after some that gave no chart, use no correction.
      if (!free) account.corrections -= 1; account.birth = birth ? { ...birth, version: birth.version + 1, resolution: free && chance(0.5) ? birth.resolution : 'pending', input: { ...birth.input, birth_date: age.birth_date, local_time } } : { input_id: '00000000-0000-4000-8000-000000000900', version: 1, resolution: one(['pending', 'unavailable']), input: { birth_date: age.birth_date, local_time, time_precision: 'known', place_label: 'Elsewhere', timezone_name: null, timezone_provenance: null } };
    },
    same: () => alike(), chart: () => { if (account.birth && ['pending', 'resolved'].includes(account.birth.resolution)) account.birth.resolution = one(['unavailable', 'ambiguous', 'unsupported']); }, consented: () => { glow.catalog.consents.onboarding = { policy_version: `consent.onboarding.v${++version}`, text: `Text ${version}.` }; },
    date: () => { if (account.age.birth_date && account.corrections > 0) { account.corrections -= 1; account.age = { version: account.age.version + 1, birth_date: one(DATES) }; if (account.birth) account.birth.resolution = 'missing'; } },
    consent: () => { account.sensitive = { version: (account.sensitive?.version ?? 0) + 1, state: account.sensitive?.state === 'accepted' ? 'withdrawn' : 'accepted', policy_version: glow.catalog.consents.sensitive_profile.policy_version }; if (account.sensitive.state === 'withdrawn') for (const name of PRIVATE_FIELDS) { if (account.fields[name]) field(name, NOT_STATED); account.sets[name] = [ALL]; } theirs = { ...theirs, sensitive: 'moved' }; },
    list: () => { const name = one(['gender', 'orientation', 'relationship_status'] as const), list = glow.catalog[name], gone = list.retired_values[0]; if (gone && chance(0.6)) list.values.push(...list.retired_values.splice(0, 1)); else if (list.values.length > 1) list.retired_values.push(...list.values.splice(Math.floor(random() * list.values.length), 1)); next(); },
    switch: () => { glow.catalog.gender.narrowable = !glow.catalog.gender.narrowable; next(); }, text: () => { const texts = glow.catalog.consents, name = one(['onboarding', 'sensitive_profile'] as const); texts[name] = { policy_version: `consent.${name}.v${++version}`, text: `Text ${version}.` }; },
    pause: () => { const { profile } = account; if (profile && (profile.visibility === 'visible' || (profile.visibility === 'paused' && account.missing(glow.catalog).length === 0))) { profile.visibility = profile.visibility === 'visible' ? 'paused' : 'visible'; profile.version += 1; } },
    photo: () => { const live = account.photos.filter(({ state }) => state !== 'removed' && state !== 'removal_pending'), photo = one(live.length > 0 ? live : [null]); if (photo) { photo.state = one(['removed', 'rejected']); photo.version += 1; photo.approved_delivery_ref = null; account.moves += 1; } },
    worker: () => glow.work(), onboarding: () => { if (account.consent?.state === 'accepted') { account.consent = { ...account.consent, version: account.consent.version + 1, state: 'withdrawn' }; } },
  };
  /** The very same that stands typed on the open page, each of it that Glow does not hold, as the server would take it. */
  const alike = () => {
    const seen = member.getSeen(), typed = typedBy(seen), glow = ofGlow(account), view = page(member);
    for (const name of SAID[view as Step] ?? (inside(seen.way) ? Object.keys(typed) : [])) {
      // No server holds "looking for" with no answer.
      const mine = typed[name]; if (mine === undefined || mine === glow[name] || !account.profile || (name === 'looking_for' && mine === none)) continue; const value = JSON.parse(mine) as unknown, ids = value as string[];
      if (name === 'details') { const { birth, age } = account, [local_time, time_precision, place_label] = value as [string, 'known' | 'approximate', string], free = !birth || !['pending', 'resolved'].includes(birth.resolution); if (!/^\d\d:/.test(local_time) || !place_label || !age.birth_date || account.consent?.state !== 'accepted' || (!free && account.corrections === 0)) continue; if (!free) account.corrections -= 1; account.birth = { input_id: '00000000-0000-4000-8000-000000000900', ...birth, version: (birth?.version ?? 0) + 1, resolution: 'pending', input: { ...birth?.input, birth_date: age.birth_date, local_time, time_precision, place_label, timezone_name: null, timezone_provenance: null } }; }
      else if (name === 'name') { if (value) { account.profile.display_name = String(value); account.profile.version += 1; } } else if (name === 'area') { account.area = String(value); account.profile.version += 1; }
      else if (name === 'summary') { account.profile.summary = String(value); account.profile.version += 1; } else if (name === 'distance') { account.preferences.distance_choice = String(value); account.preferences.version += 1; }
      else if (/^(words|shown) /.test(name)) { const each = name.slice(6) as Field, was = account.fields[each]; if (was && (each === 'gender' || account.sensitive?.state === 'accepted')) account.fields[each] = { ...was, version: was.version + 1, ...(name.startsWith('words') ? { own_words: value as string | null } : { shown: value as boolean }) }; }
      else if (name === 'age from' || name === 'age to') { const { minimum_age, maximum_age } = account.preferences, from = name === 'age from' ? value : minimum_age, to = name === 'age to' ? value : maximum_age; if (typeof from === 'number' && (to === null || (typeof to === 'number' && to >= from))) { account.preferences.minimum_age = from; account.preferences.maximum_age = to; account.preferences.version += 1; } }
      else if (name.startsWith('set ')) { if (ids.length > 0) { account.sets[name.slice(4) as Field] = ids; account.preferences.version += 1; } }
      // No page offers "not stated" as a gender, and none asks for it.
      else if (ids.length > 0 && !(name === 'gender' && ids.includes(NOT_STATED)) && (account.sensitive?.state === 'accepted' || !(PRIVATE_FIELDS as readonly string[]).includes(name))) field(name as Field, ...ids);
    }
  };
  let version = 1, shots = 0; const next = () => { glow.catalog.policy_version = `catalog-${++version}`; };
  /** What the open page is about is changed more often than the rest. */
  const near: Readonly<Partial<Record<View, readonly string[]>>> = { about_you: ['name', 'gender', 'looking', 'list'], private_questions: ['orientation', 'status', 'consent', 'list', 'looking'], whom_to_meet: ['ages', 'genders', 'set', 'switch', 'list'], birth: ['details', 'details', 'details', 'date', 'worker', 'chart'], change_date: ['date', 'date', 'details'], area: ['area'], name: ['name', 'summary'], words: ['summary', 'name'], field_gender: ['gender', 'words', 'shown', 'shown', 'limit', 'list'], field_orientation: ['orientation', 'words', 'shown', 'shown', 'limit', 'consent', 'text', 'renewed'], field_relationship_status: ['status', 'shown', 'shown', 'limit', 'consent', 'renewed'], field_looking_for: ['kinds', 'see'], private_consent: ['consent', 'text', 'renewed', 'renewed'],
    see_gender: ['genders', 'genders', 'set', 'switch', 'stuck'], see_orientation: ['set', 'consent', 'text', 'list', 'stuck', 'genders'], see_relationship_status: ['set', 'consent', 'switch', 'stuck', 'genders'], see_looking_for: ['see', 'kinds', 'text', 'stuck', 'genders'], see_ages: ['ages', 'distance'], see_distance: ['distance', 'ages'], own: ['pause', 'pause', 'onboarding', 'chart', 'photo'], your_consent: ['onboarding', 'text', 'renewed'], photos: ['photo', 'photo', 'photos', 'photos', 'worker', 'worker'] };
  const acts = (name: string, does: () => void) => { const was = ofGlow(account); does(); account.recompute(glow.catalog); had(); count += 1; const now = ofGlow(account); for (const each of Object.keys(now)) if (now[each] !== was[each]) { by[each] = 'other'; theirs[each] = now[each]!; theirsAt[each] = count; } trail.push(`   elsewhere: ${name}`); };
  const act = () => { const close = near[page(member)], name = close && chance(0.25) ? 'same' : one(close && chance(0.6) ? close : Object.keys(elsewhere)); acts(name, elsewhere[name]!); };
  const wrongs: readonly Upset[] = ['never', 'lost', () => ({ status: 200, body: {} }), () => ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.error(409, 'policy_unresolved'), ANSWERS.error(409, 'state_conflict'), ANSWERS.error(409, 'stale_version')];
  const two = kind === 'a second phone and the lists', upsets = () => {
    const share = two ? 0.2 : 0.25, bad = !calm && chance(0.4), blind = bad && chance(other ? 0.9 : 0.6), deaf = !calm && !other && chance(0.12) ? one(['eligibility/adult', 'birth-input', 'profile/fields', 'consent', 'profile/completion']) : null; let broken = false;
    meddle.on = (method, path, body) => {
      if (!another && (comes -= 1) < 0) {
        const address = one([SECOND, SECOND, null]), second = address && (chance(0.5) ? glow.settled(address) : glow.of(address)), now = () => JSON.stringify(second), promises = Math.floor(random() * 46);
        another = { address, was: now(), now, come: address ? client.account.signIn(address, 'another password') : client.account.signOut() }; const { come } = another; trail.push(`   ${address ? 'somebody else signs in' : 'the person signs out'}, during ${method} ${path}`);
        return async answer => { await come; for (let turn = 0; turn < promises; turn += 1) await Promise.resolve(); return answer; };
      }
      if (another) return undefined;
      if (two && chance(0.2)) act(); else if (!calm && chance(0.02)) { acts('a new consent text', elsewhere.consented!); if (chance(0.5)) void member.refresh(); }
      // One thing that cannot be read once more in the same press, nor a third time.
      if (deaf !== null && method === 'GET' && path === deaf) { trail.push(`   ${method} ${path}: never, in all of this press`); return 'never'; }
      if (!bad || !(chance(share) || (blind && broken))) return undefined;
      broken = true; const upset = method === 'GET' ? one<Upset>(['never', ANSWERS.error(503, 'provider_unavailable', true)]) : other && chance(0.6) ? 'lost' : one(wrongs); trail.push(`   ${method} ${path}: ${typeof upset === 'string' ? upset : typeof upset === 'function' ? 'no answer that tells' : (upset.body as { code: string }).code}`);
      if (method !== 'GET' && !['profile/preferences', 'profile/filters', 'consent/sensitive'].includes(path) && !body?.includes('"request_upload"') && (typeof upset !== 'object' || upset.status === 503)) told = earlier = null;
      if (body && (upset === 'never' || typeof upset === 'object')) keys.add((JSON.parse(body) as OwnIntent).meta.idempotency_key); return upset;
    };
  };

  // -- The page, as a person has it
  let stands: View | null = null;
  /** What a page of which all is saved has saved: its button only leads on, whatever stands on it by then. */
  let saved: Values = {};
  /** A page reads what it shows as it opens. */
  const opened = async () => { while (page(member) !== stands) { stands = page(member); await member.read(...at.SHOWS[stands] ?? []); look(); } stays(); };
  /** After each event, and not only after a press: a line of step 5 stands until the person acts, and the form can open again before that. */
  const stays = () => { const { held: holds } = member.getSeen(); if (page(member) === 'birth' && text(member)?.includes(OWN.details_closed) && holds.birth && holds.age?.birth_date && !at.birthClosed(holds)) find('stays', at.aboutTheDate(holds)); };
  const look = () => {
    note(); arrives(); const seen = member.getSeen(), now = page(member), { way, held: holds } = seen;
    if (way.looking_for !== null && !['date', 'under_18', 'consent', 'looking_for', 'about_you', 'closed', 'opening', 'not_read'].includes(now)) find('behind', now);
    if (now === 'private_questions' && holds.fields && holds.catalog && askedPrivately(seen).length === 0) find('empty', now);
  };
  /** The app reads by itself, and the person does nothing: a page that says an error is still there after it, but where the server puts an earlier one before it, or nobody asks for its answers any more. */
  const reads = async () => {
    const was = page(member), { said } = member.getSeen().way, wrong = holding(said) && said?.page === was; await member.refresh(); const now = page(member);
    if (wrong && ORDER.includes(was as Step) && now !== was && now !== 'closed' && !(ORDER.includes(now as Step) && ORDER.indexOf(now as Step) < ORDER.indexOf(was as Step)) && !(was === 'private_questions' && askedPrivately(member.getSeen()).length === 0)) find('past', `${was} to ${now}`);
    passes('by a reading');
  };
  /** Readings beside a press that have not ended. */
  let onWay = 0; const beside = () => { onWay += 1; void member.refresh().finally(() => { onWay -= 1; }); };
  /** One of the page's buttons, with all that a press is measured by. */
  const press = async (name: string, work: () => Promise<void>, view: Step | null = null) => {
    const seen = member.getSeen(), asks = view && (seen.way.done === view ? saved : askedBy(view, seen)); if (asks) saved = asks; pressed += 1;
    arrives(); hidden = calledHidden(page(member), seen); const wants = typedBy(seen), from_ = page(member), of: Step | null = view ?? (from_ === 'change_date' ? 'birth' : ORDER.includes(from_ as Step) ? from_ as Step : null), free = went, reasoned = reason;
    spent = { consent: ticks.agreed.held, sensitive_consent: ticks.agreed_private.held }; theirs = {}; ticked = seen.way.typed.agreed_private !== undefined; sheet = seen.way.check && word([seen.way.check.local_time, seen.way.check.time_precision, seen.way.check.place_label]);
    // At step 5: what the sheet asked, what Glow held as it was pressed, and whether the form was closed then.
    const { check } = seen.way, first = seen.held.birth?.version ?? 0, asked5 = check && word([check.local_time, check.time_precision, check.place_label]), closedFirst = at.birthClosed(seen.held), dateAsked = check?.birth_date ?? seen.held.age?.birth_date;
    const was5 = !!account.birth && !!check && account.birth.input.birth_date === check.birth_date && detailsOf(account.birth.input) === asked5 && ['pending', 'resolved'].includes(account.birth.resolution); took = tookDate = limited = refused5 = requested = false; dates5 = account.age.birth_date ? [account.age.birth_date] : []; from5 = Math.max(0, held5.length - 1); read5.clear();
    // What the press asks for, and whether Glow had taken just that from this phone before; and whether it had nothing to save: nothing stands typed there that Glow does not hold. Those that Glow holds and has no chart for are asked for anew, and that is a save of its own, also where only the app still has them so.
    const newDate = from_ === 'change_date' ? readDate(seen.way.typed.new_date ?? '') : null, mine5 = asked5 ?? wants.details, anew5 = [account.birth, seen.held.birth].some(each => !!each && !['pending', 'resolved'].includes(each.resolution) && detailsOf(each.input) === mine5), replaced5 = !!seen.held.birth && !member.doubts('birth') && detailsOf(seen.held.birth.input) !== mine5, before5 = from_ !== 'change_date' && mine5 !== undefined && !anew5 && taken5.has(`${dateAsked} ${mine5}`), nothing5 = from_ === 'birth' && !check && (wants.details === undefined || (wants.details === ofGlow(account).details && account.birth?.input.birth_date === account.age.birth_date));
    held = seen.held.sensitive?.state === 'accepted'; trail.push(`${page(member)}: ${name}${asks ? ` ${word(asks)}` : ''}${held ? ', agreed' : ''}`);
    // Above all where the press has to make sure of something first.
    const doubts = (['age', 'birth', 'area', 'fields', 'profile', 'sensitive', 'consent'] as const).some(thing => member.doubts(thing)); comes = other && chance(doubts ? 0.6 : 0.05) ? Math.floor(random() * (doubts ? 2 : 6)) : Infinity;
    // Where the press itself ended, before anything that the app reads after it, and whether something was still typed on its page: a page that has led on has forgotten it.
    let ended = from_, rests = false, over: Step[] = [], shut = false;
    // The app has just come back to the front as the button is pressed, or does while the press runs.
   const back = two && chance(inside(seen.way) ? 0.3 : 0.15), ends = () => work().finally(() => { arrives(); ended = page(member); shut = at.birthClosed(member.getSeen().held) && !member.doubts('birth', 'age'); const { typed } = member.getSeen().way; over = [...failed].filter(view => !unsavedOn(view, member.getSeen(), member, account, dated).told); rests = from_ === 'change_date' ? typed.new_date !== undefined : of !== null && FORMS[of].some(name => typed[name] !== undefined); }), before_press = onWay, working = back && chance(0.5) ? (beside(), ends()) : ends(); if (back) { for (let turn = Math.floor(random() * 30); turn > 0; turn -= 1) await Promise.resolve(); beside(); trail.push('   the app reads anew beside the press'); }
    await working; comes = Infinity; hidden = [];
    if (another) {
      await another.come; await quiet(); const { of: _, last: __, first: ___, shown: ____, home, ...way } = member.getSeen().way, fresh = { at: null, looking_for: null, passed: false, typed: {}, pressing: false, said: null, check: null }; void [_, __, ___, ____];
      if (home && !member.getSeen().where?.signUpOver) find('next', 'they are at their own page, and have not signed up'); if (another.now() !== another.was) find('next', 'Glow holds another thing of theirs'); if (word({ ...fresh, ...way }) !== word(fresh)) find('next', `their pages remember ${word(way)}`); return;
    }
    trail.push(`   -> ${page(member)}: ${text(member) ?? ''}`);
    // What the page's words name of what the app holds is shown by them.
    const words = text(member), standing = member.getSeen().way.said?.page, holds = ofApp(member.getSeen().held);
    if (words?.includes(OWN.now_holds('').split(':')[0]!)) for (const name of [...(SAID[standing as Step] ?? []), ...(view === 'private_questions' ? ['looking_for'] : [])]) if (holds[name] !== undefined && nameIt(words, name, holds[name])) { shown[name] = holds[name]; shownAt[name] = heldAt[name] ?? 0; }
    // Nothing is news that the page's words name, where the two ages stand together at step 4, and where it is what the page still asks for, and the app holds it from the other phone by then. Details after which the date was changed are not the same: Glow asks for them once more. A save of this phone whose answer was lost can cost one stop too many (DM-142, CC5). Glow's own refusal for the limit is a stop of its own, whatever it names.
    const news = words !== null && of && standing === of && words.includes(OWN.now_holds('').slice(0, -1)) && !words.startsWith(OWN.limit) && !switched(of, seen, member.getSeen()) ? words : null, now_ = member.getSeen(), asked: Partial<Values> = of === 'birth' ? account.birth?.resolution === 'missing' ? {} : { details: wants.details } : (of && asks) ?? {}, still: Partial<Values> = of === 'birth' ? typedBy(now_) : of ? askedBy(of, now_) : {};
    for (const [name, each] of Object.entries(asked)) if (news && each !== undefined && !(name.startsWith('age ') && ['age from', 'age to'].some(age => ofApp(now_.held)[age] !== asked[age])) && !(name === 'details' && (dateAsked !== account.age.birth_date || (newDate?.kind === 'read' && newDate.value !== account.age.birth_date))) && still[name] === each && ofApp(now_.held)[name] === each && ofGlow(account)[name] === each && by[name] === 'other' && nameIt(news, name, each)) find('alike', `${name}, on ${of}: ${words}`);
    if (calm && words !== null && [OWN.changed, OWN.details_changed, OWN.date_changed('').slice(0, 20)].some(each => words.includes(each))) find('told', `${standing}: ${words}`);
    const said = member.getSeen().way.said, stands = page(member), step = serversStep(member.getSeen()), index = ORDER.indexOf(stands as Step);
    if (of === 'birth' && name !== 'ask again') {
      // Glow has taken the save where it answered that, where it held the very same already and was working on it, or where another phone has given the very same since the app last read, and it holds just those, as the app has read them in this press, or now.
      const theirs5 = !!check && held5.some(each => each.version > first && !each.moved && each.date === check.birth_date && each.six === asked5 && (account.birth?.version === each.version || read5.has(each.version)));
      // Counted as saved: it says so, or the sheet has closed, no earlier page stands, and nothing is said.
      if (name === 'save' && !took && !was5 && (words?.includes('Saved.') || (words === null && stands !== 'your_consent' && (index < 0 || index >= ORDER.indexOf('birth'))))) {
        if (!theirs5) find('unsaved', `${stands}: ${words}`); else if (!['pending', 'resolved'].includes(account.birth!.resolution)) allow('very_same', `${words}`);
      }
      // Where Glow could not be asked, the line says so: that is in doubt too. A press can help where what comes next could not be loaded.
      if (words && words !== OWN.unread && words !== OWN.not_next && standing === 'birth' && said?.kind === 'error' && /(try|save) again/i.test(words) && shut) {
        if (!closedFirst && (!requested || (before_press > 0 && words === WORDS.nothing_changed))) allow('late', words); else find('shut', words);
      }
      // Glow's own refusal says so rightly, for the limit and for a new consent text. That Glow could not be asked is untrue only of a save that it took by this very press.
      if (words && ['birth', 'change_date'].includes(standing ?? '') && /did not save/i.test(words) && !limited && (took || tookDate || (words !== OWN.unread && ((before5 && !refused5) || nothing5)))) { if (replaced5 && !took && !tookDate && !nothing5) allow('replaced', words); else find('denied', words); }
      // Details that are `missing` are of an older date by nature: they and the date beside them are what Glow held during the press. The others stand beside their own date.
      const named5 = standing === 'birth' ? words?.split(OWN.now_holds('').slice(0, -1))[1]?.slice(0, -1) : undefined, missing5 = now_.held.birth?.resolution === 'missing';
      if (named5 && !held5.slice(missing5 ? from5 : 0).some(({ names, date }) => (missing5 ? dates5 : [date]).some(each => names(each) === named5))) find('dated', named5);
    }
    if (from_ === 'change_date' && (holding(said) || (ended !== from_ && rests))) dated = true;
    if (of !== null && name !== 'ask again') { if ((holding(said) && said!.page === stands && (stands === from_ || stands === of)) || (ended !== from_ && rests && ORDER.includes(ended as Step) && ORDER.indexOf(ended as Step) < ORDER.indexOf(of))) { failed.add(of); replaced.delete(of); } else if (stands !== from_ && (index < 0 || index > ORDER.indexOf(of) || (ended !== from_ && !rests))) failed.delete(of); if (said?.kind === 'success' || (of === 'private_questions' && said && stands !== of)) failed.delete(of); }
    if (!failed.has('birth') || (from_ === 'birth' && stands !== from_ && member.getSeen().way.typed.time === undefined)) dated = false;
    if (!member.getSeen().way.home && index >= 0 && step !== null && index < step && stands === ended && stands !== from_ && !free && said === null && !unsavedOn(stands as Step, member.getSeen(), member, account, dated).told && from_ !== 'change_date') (reasoned ? (how: string) => allow('reason', how) : (how: string) => find('again', how))(`${from_} to ${stands}, and Glow has them at ${ORDER[step] ?? 'the end'}`);
    passes('by a press', name === 'ask again' || said?.kind === 'success' || (said === null && stands === from_ && view !== null && !member.getSeen().way.check) || (of !== null && stands !== from_ && (index < 0 || index > ORDER.indexOf(of))) ? over : []); arrives();
    const now = page(member), after = ofGlow(account), from = view ? ORDER.indexOf(view) : -1, to = ORDER.indexOf(now as Step);
    if (asks && (to > from || ['waiting', 'own', 'ready'].includes(now)) && text(member) === null) for (const [key, asked] of Object.entries(asks)) if (after[key] !== asked && by[key] !== 'other') find('other', `${key}: ${after[key]} for ${asked}`);
    look();
  };
  /** The button of a page of the profile or of the preferences, and what its press has come to: whatever it closes on is held, or was changed elsewhere since, and nothing stops for the very same. */
  const pressMine = async (view: View, work: (member: Member) => Promise<void>, name = 'save') => {
    // While something that the page shows is not there, it has no button but "Try again".
    if (at.lacks(view, member.getSeen().held)) return press('ask again', () => at.askAgain(member));
    const asks = touching = touchedOn(member.getSeen()), consents = view === 'private_consent' || name === 'take back', field_ = fieldOf(view), before_ = { ...shown }; await press(`${name}${consents ? '' : ` ${word(asks)}`}`, () => work(member)); touching = null; if (another) return;
    const words = text(member), app = ofApp(member.getSeen().held), after = ofGlow(account), still = touchedOn(member.getSeen());
    const named = words?.split(OWN.now_holds('').slice(0, -1))[1]?.slice(0, -1);
    /** Whether the page's words name just this: its labels, in any order where it is a set. */
    const tells = (each: string, value: string) => { const list = (all: string) => all.split(', ').filter(one => one.startsWith('Label of ')), says = each.startsWith('age ') ? '' : each === fieldOf(view) && value === none ? WORDS.not_answered : wordsOf(each === `set ${setOf(view)}` ? 'set gender' : each === fieldOf(view) ? 'gender' : each, value), told = list(named ?? ''); return named !== undefined && (each.startsWith('age ') ? nameIt(`${named}.`, each, value) : says.startsWith('Label of ') ? list(says).every(one => told.includes(one)) && (Object.keys(asks).length > 1 || told.length === list(says).length) : sayIt(named, says)); };
    for (const each of Object.keys(asks)) if (app[each] !== undefined && tells(each, app[each]!)) { shown[each] = app[each]!; shownAt[each] = heldAt[each] ?? 0; }
    if (consents) { if (name === 'take back' && member.getSeen().way.sheet === 'withdraw_private' && words !== null) stands_('sensitive'); return; }
    // On the page of a field the answer, own words and the switch stand together: one of the three that is another by now, and was not touched, is news too (D12).
    const beside_ = field_ && field_ !== 'looking_for' ? [field_, `words ${field_}`, `shown ${field_}`].some(each => !(each in asks) && app[each] !== before_[each]) : false;
    if (page(member) !== view && page(member) !== 'private_consent') { for (const [each, value] of Object.entries(asks)) if (after[each] !== value && by[each] !== 'other') find('other', `${each}: ${after[each]} for ${value}`); }
    else if (page(member) === view && !beside_ && words?.startsWith(OWN.changed) && Object.keys(asks).length > 0 && Object.entries(asks).every(([each, value]) => still[each] === value && app[each] === value && after[each] === value && by[each] === 'other' && tells(each, value))) find('alike', `${view}: ${words}`);
  };
  /** On a page of their own: another phone changes something of it, and the app's reading of that is on its way as the button is pressed, or as the save waits for its turn (AC2-C C1). */
  const races = async () => { if (!two || !inside(member.getSeen().way) || !chance(0.35)) return; act(); beside(); trail.push('   the app\'s reading of it is on its way'); for (let turn = Math.floor(random() * 12); turn > 0; turn -= 1) await Promise.resolve(); note(); };
  /** The page's own button, if it can be pressed. */
  const ownButton = async (view: View) => {
    await races(); if (page(member) !== view) return;
    if (view === 'help' || view === 'profile' || view === 'preferences') { back(); return; }
    if (view === 'private_consent') return pressMine(view, member.getSeen().way.sheet ? mine.pressWithdrawPrivate : mine.pressGivePrivate, member.getSeen().way.sheet ? 'take back' : 'save');
    if (member.getSeen().way.sheet === 'withdraw_private') return pressMine(view, mine.pressWithdrawPrivate, 'take back');
    if (view === 'name' || view === 'words' || view === 'see_ages' || view === 'see_distance') return pressMine(view, { name: mine.pressName, words: mine.pressWords, see_ages: mine.pressAges, see_distance: mine.pressDistance }[view]);
    if (fieldOf(view)) return pressMine(view, view === 'field_looking_for' ? mine.pressKinds : mine.pressField); if (setOf(view)) return pressMine(view, mine.pressSet);
    if (view === 'photos') { if (at.livePhotos(member.getSeen().held).length < 4) await press('a photo', () => at.addPhoto(member, { ...PHOTO, selectionId: `own-${pressed}` })); return; }
    if (view === 'your_consent') { if (!member.getSeen().way.sheet) return press('save consent', () => at.pressGive(member)); await press('take back', () => at.pressWithdraw(member)); if (!another && member.getSeen().way.sheet === 'withdraw' && text(member) !== null) stands_('consent'); return; }
    if (view === 'not_read' || view === 'opening' || view === 'waiting' || view === 'own') return press('ask again', () => at.askAgain(member));
    if (view === 'ready') { at.leaveReady(member); return; }
    if (view === 'under_18') { at.enterAgain(member); return; }
    if (view === 'time_help') { back(); return; }
    const step = view === 'change_date' ? null : view as Step, button = step === null ? at.pressNewDate : step === 'birth' ? at.pressBirth : step === 'area' ? PRESS.area : PRESS[step], sheeted = step === 'birth' && member.getSeen().way.check;
    if (sheeted) return press('save', () => at.saveBirth(member), 'birth');
    // The reviewed code kept the button closed while the page could not show what it stands on.
    const { pressOn } = at as unknown as { pressOn?: (member: Member, view: View, own: (member: Member) => Promise<void>) => Promise<void> };
    if (!pressOn && at.lacks(view, member.getSeen().held)) { trail.push(`${view}: the button is closed`); return; }
    return press('own button', () => pressOn ? pressOn(member, view, button) : button(member), (step === 'birth' && !at.birthClosed(member.getSeen().held)) || at.lacks(view, member.getSeen().held) ? null : step);
  };
  /** The sheet of a private question opens, and an answer is kept from it. The other phone can act meanwhile, and the app can read that. */
  const asks = async (name: typeof PRIVATE_FIELDS[number], answer: readonly string[] | null) => {
    const opened = at.openQuestion(member.getSeen(), name); under = name;
    if (two && chance(0.4)) { act(); if (chance(0.7)) { meddle.on = null; await reads(); trail.push('   the app reads under the sheet'); } }
    if (page(member) === 'private_questions') at.keepAnswer(member, name, answer, opened);
    under = null; note();
  };
  /** Something is typed or chosen on a page of the profile or of the preferences. */
  const typeMine = (view: View) => {
    const seen = member.getSeen(), { catalog } = seen.held, offered = (name: Field) => catalog?.[name].values.map(({ id }) => id) ?? [], field = fieldOf(view), by = setOf(view);
    if (view === 'private_consent') tick('agreed_private'); else if (view === 'name') at.edit(member, { name: one(['Made Up', 'Another']) }); else if (view === 'words') at.edit(member, { summary: one(['', 'Some words.', 'Other words.']) });
    else if (view === 'see_ages') { const which = random(); if (which < 0.7) at.edit(member, { from: one(['18', '30']) }); if (which > 0.5) at.edit(member, { to: one(['', '55']) }); } else if (view === 'see_distance') at.edit(member, { distance: one(['anywhere', 'fifty']) }); else if (field === 'looking_for') { const all = offered('looking_for'); if (all.length > 0) mine.chooseKind(member, one([ROMANCE, 'friendship', one(all)])); }
    else if (field) { if (chance(0.5) && offered(field).length > 0) at.edit(member, { [field]: field !== 'gender' && chance(0.2) ? null : [one(offered(field))] }); if (chance(0.4) && field !== 'relationship_status') at.edit(member, { words: one(['', 'mine', 'other']) }); if (chance(0.4)) at.edit(member, { shows: chance(0.5) }); }
    else if (by) { if (offered(by).length > 0 && !(mine.othersInTheWay(seen, by).length > 0 && chance(0.4))) mine.chooseSet(member, one([ALL, one(offered(by)), one(offered(by))])); for (const { field: other } of mine.othersInTheWay(member.getSeen(), by)) if (chance(0.7)) at.putBack(member, other); }
    trail.push(`${view}: typed ${word({ ...member.getSeen().way.typed, photo: undefined })}`);
  };
  /** Something is typed or chosen on the page, one of a few, so that what stood there before comes back often. */
  const type = async (view: View) => {
    const seen = member.getSeen(), { catalog } = seen.held, offered = (name: Field) => catalog?.[name].values.map(({ id }) => id) ?? [];
    switch (view) {
      case 'date': at.edit(member, { date: sayDate(one(DATES)) }); break; case 'change_date': at.edit(member, { new_date: sayDate(one(DATES)) }); break;
      case 'consent': case 'your_consent': tick('agreed'); break; case 'looking_for': at.edit(member, { looking_for: one([ROMANCE, 'friendship']) }); break;
      case 'about_you': if (chance(0.5) || !at.chosenName(seen)) at.edit(member, { name: one(['Made Up', 'Another']) }); if (offered('gender').length > 0 && (chance(0.5) || at.chosenGender(seen).length === 0)) at.edit(member, { gender: [one(offered('gender'))] }); break;
      case 'private_questions': if (!at.agreedPrivately(seen) || chance(0.15)) tick('agreed_private'); if (at.agreedPrivately(member.getSeen())) for (const name of askedPrivately(seen)) if (chance(0.6)) await asks(name, chance(0.3) ? null : [one(offered(name))]); break;
      case 'whom_to_meet': if (chance(0.5)) at.edit(member, { from: one(['18', '30']) }); if (chance(0.5) && catalog?.gender.narrowable) at.chooseGender(member, one([ALL, ...offered('gender')])); for (const { field: name } of at.standInTheWay(member.getSeen())) if (chance(0.8)) at.putBack(member, name); break;
      case 'birth': at.edit(member, { time: one(TIMES), place: one(PLACES), precision: 'known' }); break;
      case 'area': at.edit(member, { area: one(AREAS).id }); break; default: break;
    }
    trail.push(`${view}: typed ${word({ ...member.getSeen().way.typed, photo: undefined })}`);
  };

  /** On their own page: one of what it offers. What is missing is put right from there, or something else is opened or pressed. */
  const atHome = async () => {
    const { missing, pause } = ownPage(member.getSeen()), opens = [missing?.button?.opens, ...missing?.rows.map(each => each.opens) ?? []].filter(each => !!each) as View[], roll = random();
    if (pause && roll < 0.35) return press(pause.does, () => (pause.does === 'pause' ? at.pressPause : at.pressResume)(member));
    if (roll < 0.45) return press('check again', () => at.askAgain(member));
    const view = opens.length > 0 && chance(0.6) ? one(opens) : one<View>(['profile', 'profile', 'profile', 'preferences', 'preferences', 'your_consent', 'your_consent', 'photos', 'birth', 'area', 'help']); at.openPage(member, view); stood = page(member); trail.push(`own: opens ${page(member)}`);
  };
  /** On a page of their own that hangs from it. */
  const there = async (view: View) => {
    if (view === 'profile' || view === 'preferences') { const rows = view === 'profile' ? mine.profileRows(member.getSeen(), name => name) : mine.preferenceRows(member.getSeen()); if (rows.length === 0 || chance(0.15)) { back(); return; } at.openPage(member, one(rows).opens); trail.push(`${view}: opens ${page(member)}`); return; }
    if (view === 'name' || view === 'words' || view === 'private_consent' || fieldOf(view) || setOf(view) || view === 'see_ages' || view === 'see_distance') {
      const { way: { sheet } } = member.getSeen(), privately = /orientation|relationship_status|private_consent/.test(view) && !view.startsWith('see_'); if (sheet) { if (chance(0.7)) return ownButton(view); at.closeSheet(member); return; }
      if (chance(0.1)) { back(); trail.push(`back to ${page(member)}`); return; } if (privately && member.getSeen().held.sensitive?.state === 'accepted' && chance(0.12)) { sheets('withdraw_private'); trail.push(`${view}: the sheet`); return; }
      const roll = random(), set_ = setOf(view); if (set_ && mine.othersInTheWay(member.getSeen(), set_).some(({ why }) => why === 'consent') && chance(0.3)) { mine.readTextFirst(member); trail.push('reads the new text first'); return; }
      if (roll < 0.1) { meddle.on = null; await reads(); trail.push('   the app comes back to the front'); return; } if (roll < 0.5) { typeMine(view); return; } return ownButton(view);
    }
    const { held: holds, way } = member.getSeen(), live = at.livePhotos(holds), photo = live.length > 1 ? one(live) : live[0]; if (chance(0.15)) { back(); trail.push(`back to ${page(member)}`); return; }
    if (view === 'photos' && way.sheet) { if (chance(0.7) && typeof way.sheet === 'object') { const { remove } = way.sheet; await races(); photoSheet = remove; await press('remove the only one', () => at.removeOnly(member, remove)); photoSheet = null; } else at.closeSheet(member); return; }
    if (view === 'photos' && photo && chance(0.5)) { await races(); return press('remove', () => at.askToRemove(member, photo.asset_id)); }
    if (view === 'your_consent' && !way.sheet && holds.consent?.state === 'accepted' && chance(0.6)) { sheets('withdraw'); trail.push('your_consent: the sheet'); return; }
    if (view === 'your_consent' && !way.sheet && holds.consent?.state !== 'accepted' && !at.agreed(member.getSeen()) && chance(0.8)) return type(view);
    return ownButton(view);
  };
  /** What the app holds stands on the page again, as if the person had chosen it anew. */
  const putBack = (view: View) => {
    const { held: holds } = member.getSeen(), { fields, birth } = holds;
    if (view === 'about_you' && holds.profile) at.edit(member, { name: holds.profile.display_name, ...(fields?.gender.value_ids.length && { gender: fields.gender.value_ids }) });
    if (view === 'private_questions') for (const name of PRIVATE_FIELDS) at.edit(member, { [name]: fields && open(fields[name].value_ids) !== none ? fields[name].value_ids : null });
    if (view === 'whom_to_meet' && holds.filters) at.edit(member, { from: String(holds.filters.minimum_age), to: holds.filters.maximum_age === null ? '' : String(holds.filters.maximum_age), genders: holds.preferences?.selections.find(({ dimension }) => dimension === 'gender')?.accepted_option_ids ?? [ALL] });
    if (view === 'birth' && birth?.input.local_time) at.edit(member, { time: sayTime(birth.input.local_time), place: birth.input.place_label, precision: 'known' });
    if (view === 'area' && holds.area?.area_id) at.edit(member, { area: holds.area.area_id });
    if (view === 'change_date' && holds.age?.birth_date) at.edit(member, { new_date: sayDate(holds.age.birth_date) });
    trail.push(`${view}: put back ${word({ ...member.getSeen().way.typed, photo: undefined })}`);
  };

  await opened();
  for (let step = 0; step < steps; step += 1) {
    const view = page(member); if (view === 'closed' || (view === 'date' && noDateLeft(member.getSeen().held))) break;
    if (two && chance(0.2)) act();
    if (two && undo && text(member)?.startsWith(OWN.unknown) && chance(0.5)) { acts('the last save is put back', undo); undo = null; }
    upsets();
    const roll = random(), { check } = member.getSeen().way;
    // Under the sheet of step 5 nothing else on the page can be pressed.
    if (view === 'own') await atHome();
    else if (view === 'ready' && chance(0.6)) { const all = mine.offers(member.getSeen()); at.openPage(member, one(all).opens); trail.push(`ready: opens ${page(member)}`); }
    else if (inside(member.getSeen().way) && !['birth', 'area', 'time_help', 'change_date', 'private_questions', 'date', 'under_18'].includes(view)) await there(view);
    else if (check) { if (chance(0.7)) await ownButton(view); else at.keepEditing(member); }
    // What stood there before comes back, above all after a press that failed.
    else if (text(member) !== null && chance(0.5)) { putBack(view); await ownButton(view); }
    else if (roll < 0.32) await type(view);
    else if (roll < 0.44 && before(view, member.getSeen())) { back(); trail.push(`back to ${page(member)}`); }
    else if (roll < (other ? 0.8 : 0.5) && view === 'birth') { if (at.correctionsLeft(member.getSeen().held) !== 0) { at.open(member, chance(0.7) ? 'change_date' : 'time_help'); stood = page(member); trail.push(`to ${page(member)}`); } }
    else if (roll < 0.54 && view === 'private_questions') await press('skip', () => at.skipPrivate(member));
    else if (roll < 0.6 && view === 'photo') { if (at.livePhotos(member.getSeen().held).length < 2) await press('a photo', () => at.addPhoto(member, { ...PHOTO, selectionId: `photo-${step}` })); }
    else if (roll < 0.57) { meddle.on = null; await reads(); trail.push('   the app comes back to the front'); }
    else await ownButton(view);
    if (another) return { met: [...met], known: [...known], pressed, trail, who, came: true };
    await opened();
    // After sign-up Glow asks for something once more.
    if (!calm && ['own', 'waiting', 'ready'].includes(page(member)) ? chance(0.5) : !calm && chance(0.03)) { meddle.on = null; acts('Glow asks once more', chance(0.6) ? elsewhere.consented! : elsewhere.chart!); await reads(); await opened(); }
  }

  // -- Glow answers again, and nobody else acts: each page's own button leads on, with what the page asks for put right
  meddle.on = null; trail.push('Glow answers again');
  for (let pages = 0; pages < 24; pages += 1) {
    const view = page(member); if (['own', 'ready', 'waiting', 'closed'].includes(view) || (inside(member.getSeen().way) && !['birth', 'area', 'time_help', 'change_date', 'private_questions', 'date', 'under_18'].includes(view)) || (view === 'date' && noDateLeft(member.getSeen().held))) break;
    let tries = 0;
    for (; tries < 7 && page(member) === view; tries += 1) {
      await ownButton(view); await opened();
      const { said, check } = member.getSeen().way; if (page(member) !== view || check || !said) continue;
      // What the page says is wrong with what stands on it is put right, as a person does.
      if (view === 'photo') { const [photo] = at.livePhotos(member.getSeen().held); await at.addPhoto(member, { ...PHOTO, selectionId: `last-${pages}-${tries}` }, photo?.asset_id); }
      else if (view === 'change_date') back();
      else if (view === 'birth' && text(member) === WORDS.nothing_changed) at.edit(member, { time: TIMES.find(time => time !== TIMES[0] || member.getSeen().held.birth?.input.local_time !== '04:13:27')! });
      else if (said.at !== undefined || at.standInTheWay(member.getSeen()).length > 0 || tries > 3) { if (view === 'consent' && at.agreed(member.getSeen())) continue; if (view === 'private_questions') { if (!at.agreedPrivately(member.getSeen())) tick('agreed_private'); } else if (view === 'whom_to_meet') { at.edit(member, { genders: [ALL], from: '18', to: '' }); for (const { field: name } of at.standInTheWay(member.getSeen())) at.putBack(member, name); } else await type(view); }
      await opened();
    }
    if (page(member) === view) { find('stuck', `${view}: ${text(member)}`); break; }
  }
  // On their own page whatever is missing can be put right from there, one thing after another, but for what waits for support alone.
  if (member.getSeen().way.home && !met.has('stuck')) {
    for (let turn = 0; turn < 4 && page(member) !== 'own'; turn += 1) back();
    let last = ''; for (let turn = 0; turn < 10; turn += 1) {
      glow.work(); await member.refresh(); const { missing, line } = ownPage(member.getSeen()), opens = missing?.button?.opens ?? missing?.rows.find(each => each.opens)?.opens; if (!opens) { if (missing ? missing.text !== `${WORDS.not_shown} ${WORDS.age_over}` && missing.text !== `${WORDS.is_paused} ${WORDS.age_over}` : !line) find('settled', `${missing?.text ?? 'nothing is said'}`); break; }
      if (turn === 9) { find('settled', last); break; } at.openPage(member, opens); await opened(); trail.push(`own: ${opens} is put right`);
      for (let tries = 0; tries < 6 && page(member) === opens; tries += 1) {
        if (opens === 'your_consent') { tick('agreed'); await press('save consent', () => at.pressGive(member)); } else if (opens === 'photos') { const wrong = at.livePhotos(member.getSeen().held).find(({ state }) => state === 'rejected' || state === 'upload_pending'); await press('a photo', () => at.addPhoto(member, { ...PHOTO, selectionId: `end-${turn}-${tries}` }, wrong?.asset_id)); if (text(member) === null) back(); } else { if (tries !== 1) await type(opens); await ownButton(opens); if (member.getSeen().way.check) await ownButton(opens); }
        last = `${opens}: ${text(member)}`; await opened();
      }
    }
  }
  /** With no change left there is no answer to choose until the day that the page names. Whoever has turned the switch on there with nothing to show turns it back (DM-145, CF7). */
  const turnsBack = (field: typeof LIMITED[number]) => { const seen = member.getSeen(), { values, words, until } = mine.chosenField(seen, field); if (until !== null && values.length === 0 && !words.trim() && seen.way.typed.shows && !seen.held.fields?.[field].shown) { at.edit(member, { shows: false }); trail.push(`${field}: the switch is turned back`); } };
  // And each page of the profile and of the preferences saves what is chosen there, with the private consent given where it asks for that.
  if (page(member) === 'own' && met.size === 0) for (const view of [...mine.profileRows(member.getSeen(), name => name), ...mine.preferenceRows(member.getSeen())].map(({ opens }) => opens).filter(opens => opens !== 'birth' && opens !== 'area' && chance(0.4))) {
    at.openPage(member, view); await opened(); let tries = 0; for (; tries < 12 && page(member) !== 'own'; tries += 1) { const now = page(member); if (now !== 'private_consent' || !at.agreedPrivately(member.getSeen())) typeMine(now); const by = setOf(now), asked = fieldOf(now), first = asked && member.getSeen().held.catalog?.[asked].values[0]?.id; if (asked && asked !== 'looking_for' && first && tries % 2 === 1 && mine.chosenField(member.getSeen(), asked).values.length === 0) at.edit(member, { [asked]: [first] }); if (asked && asked !== 'looking_for') turnsBack(asked); if (by) for (const { field: other } of mine.othersInTheWay(member.getSeen(), by)) at.putBack(member, other); await ownButton(now); await opened(); }
    if (page(member) !== 'own') { find('stuck', `${view}: ${page(member)}, ${text(member)}`); break; }
  }
  return { met: [...met], known: [...known], pressed, trail, who, came: false };
}
