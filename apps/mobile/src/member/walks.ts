/**
 * Random walks over the pages, on the stand-in (DM-139, BZ7): each step presses one of the page's own buttons, or types what a page can
 * take. Answers are lost, refused and unreadable, and in the second kind another phone and Glow's lists act too, also between the
 * requests of one press, and the app reads anew while a press runs. "Try again" beside a page is left alone. For the pages' tests alone. No screen and no root imports this module.
 */
import { ANSWERS, type Upset } from '../account/testing.ts';
import type { OwnIntent } from '../api/glow-api.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import { ALL, NOT_STATED, PRIVATE_FIELDS, ROMANCE, type Field, type Held } from './held.ts';
import type { SeenState } from './member.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { readAge, sayDate, sayTime } from './typed.ts';
import { answersFor, askedPrivately, before, noDateLeft, type View } from './way.ts';
import { AREAS, meddledWorld, on, ORDER, page, PHOTO, PRESS, text, type Member, type Step } from './walking.ts';

/** What a walk met, by what it looks for. */
export const FAULTS = {
  stuck: 'a page\'s own button does not lead on once Glow answers again', over: 'a newer choice that was never shown was written over', told: 'with one phone and nothing lost, a page said that something changed', other: 'a page went on while something else was held than was asked for',
  behind: 'an answer of step 2 was left behind', empty: 'a private page has no question', sheet: 'birth details went out that the sheet had not shown', early: 'a private answer, or its consent, went out without the person\'s own consent',
} as const;
export type Fault = keyof typeof FAULTS;
export type Kind = 'one phone' | 'a second phone and the lists';

const generator = (seed: number) => { let now = seed >>> 0; return () => { now = (now + 0x6d2b79f5) >>> 0; let mixed = Math.imul(now ^ (now >>> 15), 1 | now); mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed; return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296; }; };
/** Everything that a press can change, as the server or the app holds it. */
type Values = Record<string, string>;
const word = (value: unknown): string => JSON.stringify(value ?? null), set = (values: readonly string[]) => word([...values].sort());
const none = word([NOT_STATED]), open = (values: readonly string[] | undefined) => !values || values.length === 0 ? none : word(values);
const ofGlow = (account: Account): Values => ({
  date: word(account.age.birth_date), name: word(account.profile?.display_name), area: word(account.area), ages: word([account.preferences.minimum_age, account.preferences.maximum_age]), details: account.birth ? detailsOf(account.birth.input) : word(null),
  ...Object.fromEntries((['gender', 'looking_for', ...PRIVATE_FIELDS] as const).map(field => [field, open(account.fields[field]?.value_ids)])), ...Object.fromEntries(Object.entries(account.sets).map(([field, values]) => [`set ${field}`, set(values)])),
});
const detailsOf = ({ local_time, time_precision, place_label }: { local_time: string | null; time_precision: string; place_label: string }) => word([local_time, time_precision, place_label]);
/** What the app holds of it. One that it does not hold is not here. */
const ofApp = ({ age, profile, area, filters, birth, fields, preferences }: Held): Values => ({
  ...(age && { date: word(age.birth_date) }), ...(profile !== undefined && { name: word(profile?.display_name) }), ...(area !== undefined && { area: word(area?.area_id) }), ...(filters !== undefined && { ages: word(filters ? [filters.minimum_age, filters.maximum_age] : [18, null]) }),
  ...(birth !== undefined && { details: birth ? detailsOf(birth.input) : word(null) }), ...(fields !== undefined && Object.fromEntries((['gender', 'looking_for', ...PRIVATE_FIELDS] as const).map(field => [field, open(fields?.[field].value_ids)]))),
  ...(preferences !== undefined && Object.fromEntries((preferences?.selections ?? []).map(({ dimension, accepted_option_ids }) => [`set ${dimension}`, set(accepted_option_ids)]))),
});
/** What a page asks for as its button is pressed: what stands on it. */
function askedBy(view: Step, seen: SeenState): Values {
  switch (view) {
    case 'about_you': return { name: word(at.chosenName(seen).trim()), gender: open(at.chosenGender(seen)), looking_for: open(answersFor(seen)) };
    case 'private_questions': return Object.fromEntries(askedPrivately(seen).map(field => [field, open(at.privateAnswer(seen, field) ?? undefined)]));
    case 'whom_to_meet': { const { from, to } = at.chosenAges(seen); return { ages: word([Number(from), to ? Number(to) : null]), 'set gender': set(at.chosenGenders(seen)), ...Object.fromEntries((seen.way.typed.everyone ?? []).map(field => [`set ${field}`, set([ALL])])) }; }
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
  const answer = [typed.looking_for, way.looking_for].find(id => id && (!held.catalog || held.catalog.looking_for_answers.some(each => each.id === id)));
  return {
    ...(typed.name !== undefined && { name: word(at.chosenName(seen).trim()) }), ...(typed.gender && { gender: open(listed(at.chosenGender(seen), typed.gender)) }), ...(answer && { looking_for: open([answer]) }), ...(typed.area && { area: word(typed.area) }),
    ...Object.fromEntries(PRIVATE_FIELDS.filter(field => typed[field] !== undefined).map(field => [field, open(listed(at.privateAnswer(seen, field) ?? [], typed[field]!))])),
    ...((typed.from !== undefined || typed.to !== undefined) && { ages: word([age(ages.from), age(ages.to)]) }), ...(typed.genders && { 'set gender': set(listed(at.chosenGenders(seen), typed.genders)) }), ...Object.fromEntries((typed.everyone ?? []).map(field => [`set ${field}`, set([ALL])])),
  };
}
/** The names of a page's things that its words can say, and how each is said: `Label of` and `Area` are the stand-in's own. */
const SAID: Readonly<Partial<Record<Step, readonly string[]>>> = { looking_for: ['looking_for'], about_you: ['name', 'gender', 'looking_for'], private_questions: PRIVATE_FIELDS, whom_to_meet: ['ages', 'set gender', ...PRIVATE_FIELDS.map(field => `set ${field}`), 'set looking_for'], area: ['area'] };
const wordsOf = (name: string, held: string): string => {
  const value = JSON.parse(held) as unknown, labels = (ids: readonly string[]) => ids.includes(ALL) ? WORDS.everyone : ids.map(id => `Label of ${id}`).join(', ');
  if (name === 'name') return String(value); if (name === 'area') return `Area ${String(value)}`;
  if (name === 'ages') { const [from, to] = value as [number, number | null]; return OWN.held_ages(from, to); }
  if ((PRIVATE_FIELDS as readonly string[]).includes(name)) return `${WORDS[name as 'orientation']}: ${held === none ? WORDS.not_answered : labels(value as string[])}`;
  return name.startsWith('set ') && name !== 'set gender' ? OWN.held_set(name.slice(4) as Field, labels(value as string[])) : labels(value as string[]);
};

const TIMES = ['4:13:27 am', '6:40 am'], PLACES = ['Synthetic Place', 'Another Place'], DATES = ['1994-03-02', '1994-03-03', '1994-03-04'], GENDERS = ['woman', 'man', 'non-binary'], LISTS: Readonly<Partial<Record<Field, readonly string[]>>> = { orientation: ['straight', 'bisexual', 'queer'], relationship_status: ['single', 'separated-or-divorcing'], gender: GENDERS };

export async function walk(seed: number, kind: Kind, steps = 26): Promise<{ met: Fault[]; pressed: number; trail: string[] }> {
  const random = generator(seed), chance = (share: number) => random() < share, one = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;
  const met = new Set<Fault>(), trail: string[] = [], find = (fault: Fault, what: string) => { met.add(fault); trail.push(`!! ${fault}: ${what}`); };
  const world = meddledWorld(), start = one(ORDER), { member, account, glow, meddle, server } = await on(start, { answer: start === 'private_questions' ? ROMANCE : one([ROMANCE, ROMANCE, 'friendship']), skip: chance(0.4), world });
  /** Some walks with one phone in which no request goes wrong. */
  const calm = kind === 'one phone' && seed % 4 === 0;
  account.corrections = one([1, 1, 2]); await member.refresh(); trail.push(`from ${start}`);

  // -- What goes to the server, and what it was like before
  let theirs: Values = {}, ticked = false, held = false, sheet: string | null = null, pressed = 0;
  /** Who gave each value that Glow holds: this phone, or another one. */
  const by: Record<string, 'this' | 'other'> = {}, own = server.own!;
  /** What the person was last shown of each: the app came to hold it while nothing stood typed in its place or while the same did, or a page's words have named it. It is told from what is held and typed alone, and never from what the app remembers of it. */
  const shown: Values = {}, note = () => { const seen = member.getSeen(), typed = typedBy(seen); for (const [name, held] of Object.entries(ofApp(seen.held))) if (typed[name] === undefined || typed[name] === held) shown[name] = held; };
  note(); member.subscribe(note);
  server.own = (request, session) => {
    if (request.method !== 'POST') return own(request, session);
    const intent = request.body as unknown as OwnIntent, was = ofGlow(account), consented = account.sensitive?.state === 'accepted';
    if (intent.operation === 'profile_field' && (PRIVATE_FIELDS as readonly string[]).includes(intent.field) && !consented && !('sensitive' in theirs)) find('early', intent.field);
    if (intent.operation === 'sensitive_consent' && !ticked) find('early', 'the consent');
    const answer = own(request, session), now = ofGlow(account);
    for (const name of Object.keys(now)) if (now[name] !== was[name]) {
      const gave = by[name]; by[name] = 'this';
      // What another change brings with it by the server's own rules is no choice of anybody's that this press writes over.
      const asked = { adult_check: 'date', birth_input: 'details', profile: 'name', profile_field: intent.operation === 'profile_field' ? intent.field : '', filters: 'ages', area: 'area' }[intent.operation as string] ?? (intent.operation === 'preferences' ? name : '');
      if (name === asked && gave === 'other' && was[name] !== shown[name]) find('over', `${name}: ${was[name]} by ${now[name]}, and the page had shown ${shown[name]}`);
    }
    if (intent.operation === 'birth_input' && now.details !== was.details && now.details !== sheet) find('sheet', now.details!);
    return answer;
  };

  // -- The other phone, and the lists
  const field = (name: Field, ...value_ids: string[]) => { const was = account.fields[name] as OwnFieldValue | undefined; if (account.profile) account.fields[name] = { own_words: null, shown: false, choose_again: false, ...was, version: (was?.version ?? 0) + 1, value_ids }; };
  const elsewhere: Record<string, () => void> = {
    name: () => { if (account.profile) { account.profile.display_name = one(['From Elsewhere', 'Made Up']); account.profile.version += 1; } }, gender: () => field('gender', one(GENDERS)), looking: () => field('looking_for', one([ROMANCE, 'friendship'])),
    orientation: () => { if (account.sensitive?.state === 'accepted') field('orientation', one([...LISTS.orientation!, NOT_STATED])); }, status: () => { if (account.sensitive?.state === 'accepted') field('relationship_status', one([...LISTS.relationship_status!, NOT_STATED])); },
    ages: () => { if (account.profile) { account.preferences.minimum_age = one([18, 25, 35]); account.preferences.version += 1; } }, genders: () => { if (account.profile) { account.sets.gender = [one([ALL, ...GENDERS])]; account.preferences.version += 1; } },
    set: () => { if (account.profile) { const name = one(PRIVATE_FIELDS); account.sets[name] = [one([ALL, ...LISTS[name]!])]; account.preferences.version += 1; } },
    area: () => { if (account.profile) { account.area = one(AREAS).id; account.profile.version += 1; } },
    details: () => { if (account.birth && account.corrections > 0) { account.corrections -= 1; account.birth = { ...account.birth, version: account.birth.version + 1, resolution: 'pending', input: { ...account.birth.input, local_time: one(['04:13:27', '06:40:00', '01:02:03']) } }; } },
    date: () => { if (account.age.birth_date && account.corrections > 0) { account.corrections -= 1; account.age = { version: account.age.version + 1, birth_date: one(DATES) }; if (account.birth) account.birth.resolution = 'missing'; } },
    consent: () => { account.sensitive = { version: (account.sensitive?.version ?? 0) + 1, state: account.sensitive?.state === 'accepted' ? 'withdrawn' : 'accepted', policy_version: glow.catalog.consents.sensitive_profile.policy_version }; if (account.sensitive.state === 'withdrawn') for (const name of PRIVATE_FIELDS) { if (account.fields[name]) field(name, NOT_STATED); account.sets[name] = [ALL]; } theirs = { ...theirs, sensitive: 'moved' }; },
    list: () => { const name = one(['gender', 'orientation', 'relationship_status'] as const), list = glow.catalog[name], gone = list.retired_values[0]; if (gone && chance(0.6)) list.values.push(...list.retired_values.splice(0, 1)); else if (list.values.length > 1) list.retired_values.push(...list.values.splice(Math.floor(random() * list.values.length), 1)); next(); },
    switch: () => { glow.catalog.gender.narrowable = !glow.catalog.gender.narrowable; next(); }, text: () => { const texts = glow.catalog.consents, name = one(['onboarding', 'sensitive_profile'] as const); texts[name] = { policy_version: `consent.${name}.v${++version}`, text: `Text ${version}.` }; },
    worker: () => glow.work(),
  };
  let version = 1; const next = () => { glow.catalog.policy_version = `catalog-${++version}`; };
  /** What the open page is about is changed more often than the rest. */
  const near: Readonly<Partial<Record<View, readonly string[]>>> = { about_you: ['name', 'gender', 'looking', 'list'], private_questions: ['orientation', 'status', 'consent', 'list', 'looking'], whom_to_meet: ['ages', 'genders', 'set', 'switch', 'list'], birth: ['details', 'date', 'worker'], change_date: ['date'], area: ['area'] };
  const act = () => { const close = near[page(member)], name = one(close && chance(0.6) ? close : Object.keys(elsewhere)), was = ofGlow(account); elsewhere[name]!(); account.recompute(glow.catalog); const now = ofGlow(account); for (const each of Object.keys(now)) if (now[each] !== was[each]) { by[each] = 'other'; theirs[each] = now[each]!; } trail.push(`   elsewhere: ${name}`); };
  const wrongs: readonly Upset[] = ['never', 'lost', () => ({ status: 200, body: {} }), () => ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.error(409, 'policy_unresolved'), ANSWERS.error(409, 'state_conflict'), ANSWERS.error(409, 'stale_version')];
  const two = kind !== 'one phone', upsets = () => {
    const share = two ? 0.2 : 0.25, bad = !calm && chance(0.4), blind = bad && chance(0.6); let broken = false;
    meddle.on = (method, path) => {
      if (two && chance(0.2)) act();
      if (!bad || !(chance(share) || (blind && broken))) return undefined;
      broken = true; const upset = method === 'GET' ? one<Upset>(['never', ANSWERS.error(503, 'provider_unavailable', true)]) : one(wrongs); trail.push(`   ${method} ${path}: ${typeof upset === 'string' ? upset : typeof upset === 'function' ? 'no answer that tells' : (upset.body as { code: string }).code}`); return upset;
    };
  };

  // -- The page, as a person has it
  let stands: View | null = null;
  /** What a page of which all is saved has saved: its button only leads on, whatever stands on it by then. */
  let saved: Values = {};
  /** A page reads what it shows as it opens. */
  const opened = async () => { while (page(member) !== stands) { stands = page(member); await member.read(...at.SHOWS[stands] ?? []); look(); } };
  const look = () => {
    const seen = member.getSeen(), now = page(member), { way, held: holds } = seen;
    if (way.looking_for !== null && !['date', 'under_18', 'consent', 'looking_for', 'about_you', 'closed', 'opening', 'not_read'].includes(now)) find('behind', now);
    if (now === 'private_questions' && holds.fields && holds.catalog && askedPrivately(seen).length === 0) find('empty', now);
  };
  /** One of the page's buttons, with all that a press is measured by. */
  const press = async (name: string, work: () => Promise<void>, view: Step | null = null) => {
    const seen = member.getSeen(), asks = view && (seen.way.done === view ? saved : askedBy(view, seen)); if (asks) saved = asks; pressed += 1;
    theirs = {}; ticked = seen.way.typed.agreed_private !== undefined; sheet = seen.way.check && word([seen.way.check.local_time, seen.way.check.time_precision, seen.way.check.place_label]);
    held = seen.held.sensitive?.state === 'accepted'; trail.push(`${page(member)}: ${name}${asks ? ` ${word(asks)}` : ''}${held ? ', agreed' : ''}`);
    // The app has just come back to the front as the button is pressed, or does while the press runs.
    const back = two && chance(0.15), working = back && chance(0.5) ? (void member.refresh(), work()) : work(); if (back) { for (let turn = Math.floor(random() * 30); turn > 0; turn -= 1) await Promise.resolve(); void member.refresh(); trail.push('   the app reads anew beside the press'); }
    await working; trail.push(`   -> ${page(member)}: ${text(member) ?? ''}`);
    // What the page's words name of what the app holds is shown by them.
    const words = text(member), standing = member.getSeen().way.said?.page, holds = ofApp(member.getSeen().held);
    if (words?.includes(OWN.now_holds('').split(':')[0]!)) for (const name of [...(SAID[standing as Step] ?? []), ...(view === 'private_questions' ? ['looking_for'] : [])]) if (holds[name] !== undefined && words.includes(wordsOf(name, holds[name]))) shown[name] = holds[name];
    if (calm && words !== null && [OWN.changed, OWN.details_changed, OWN.date_changed('').slice(0, 20)].some(each => words.includes(each))) find('told', `${standing}: ${words}`);
    const now = page(member), after = ofGlow(account), from = view ? ORDER.indexOf(view) : -1, to = ORDER.indexOf(now as Step);
    if (asks && (to > from || ['waiting', 'own', 'ready'].includes(now)) && text(member) === null) for (const [key, asked] of Object.entries(asks)) if (after[key] !== asked && by[key] !== 'other') find('other', `${key}: ${after[key]} for ${asked}`);
    look();
  };
  /** The page's own button, if it can be pressed. */
  const ownButton = async (view: View) => {
    if (view === 'not_read' || view === 'opening' || view === 'waiting' || view === 'own') return press('ask again', () => at.askAgain(member));
    if (view === 'ready') { at.leaveReady(member); return; }
    if (view === 'under_18') { at.enterAgain(member); return; }
    if (view === 'time_help') { at.back(member); return; }
    const step = view === 'change_date' ? null : view as Step, button = step === null ? at.pressNewDate : step === 'birth' ? at.pressBirth : step === 'area' ? PRESS.area : PRESS[step], sheeted = step === 'birth' && member.getSeen().way.check;
    if (sheeted) return press('save', () => at.saveBirth(member), 'birth');
    // The reviewed code kept the button closed while the page could not show what it stands on.
    const { pressOn } = at as unknown as { pressOn?: (member: Member, view: View, own: (member: Member) => Promise<void>) => Promise<void> };
    if (!pressOn && at.lacks(view, member.getSeen().held)) { trail.push(`${view}: the button is closed`); return; }
    return press('own button', () => pressOn ? pressOn(member, view, button) : button(member), (step === 'birth' && !at.birthClosed(member.getSeen().held)) || at.lacks(view, member.getSeen().held) ? null : step);
  };
  /** Something is typed or chosen on the page, one of a few, so that what stood there before comes back often. */
  const type = (view: View) => {
    const seen = member.getSeen(), { catalog } = seen.held, offered = (name: Field) => catalog?.[name].values.map(({ id }) => id) ?? [];
    switch (view) {
      case 'date': at.edit(member, { date: sayDate(one(DATES)) }); break; case 'change_date': at.edit(member, { new_date: sayDate(one(DATES)) }); break;
      case 'consent': at.tick(member); break; case 'looking_for': at.edit(member, { looking_for: one([ROMANCE, 'friendship']) }); break;
      case 'about_you': if (chance(0.5) || !at.chosenName(seen)) at.edit(member, { name: one(['Made Up', 'Another']) }); if (offered('gender').length > 0 && (chance(0.5) || at.chosenGender(seen).length === 0)) at.edit(member, { gender: [one(offered('gender'))] }); break;
      case 'private_questions': if (!at.agreedPrivately(seen) || chance(0.15)) at.tickPrivate(member); if (at.agreedPrivately(member.getSeen())) for (const name of askedPrivately(seen)) if (chance(0.6)) at.edit(member, { [name]: chance(0.3) ? null : [one(offered(name))] }); break;
      case 'whom_to_meet': if (chance(0.5)) at.edit(member, { from: one(['18', '30']) }); if (chance(0.5) && catalog?.gender.narrowable) at.chooseGender(member, one([ALL, ...offered('gender')])); for (const { field: name } of at.standInTheWay(member.getSeen())) if (chance(0.8)) at.putBack(member, name); break;
      case 'birth': at.edit(member, { time: one(TIMES), place: one(PLACES), precision: 'known' }); break;
      case 'area': at.edit(member, { area: one(AREAS).id }); break; default: break;
    }
    trail.push(`${view}: typed ${word({ ...member.getSeen().way.typed, photo: undefined })}`);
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
    upsets();
    const roll = random(), { check } = member.getSeen().way;
    // Under the sheet of step 5 nothing else on the page can be pressed.
    if (check) { if (chance(0.7)) await ownButton(view); else at.keepEditing(member); }
    // What stood there before comes back, above all after a press that failed.
    else if (text(member) !== null && chance(0.5)) { putBack(view); await ownButton(view); }
    else if (roll < 0.32) type(view);
    else if (roll < 0.44 && before(view, member.getSeen())) { at.back(member); trail.push(`back to ${page(member)}`); }
    else if (roll < 0.5 && view === 'birth') { if (at.correctionsLeft(member.getSeen().held) !== 0) { at.open(member, 'change_date'); trail.push('to the date'); } }
    else if (roll < 0.54 && view === 'private_questions') await press('skip', () => at.skipPrivate(member));
    else if (roll < 0.6 && view === 'photo') { if (at.livePhotos(member.getSeen().held).length === 0) await press('a photo', () => at.addPhoto(member, { ...PHOTO, selectionId: `photo-${step}` })); }
    else if (roll < 0.57) { meddle.on = null; await member.refresh(); trail.push('   the app comes back to the front'); }
    else await ownButton(view);
    await opened();
  }

  // -- Glow answers again, and nobody else acts: each page's own button leads on, with what the page asks for put right
  meddle.on = null; trail.push('Glow answers again');
  for (let pages = 0; pages < 16; pages += 1) {
    const view = page(member); if (['own', 'ready', 'waiting', 'closed'].includes(view) || (view === 'date' && noDateLeft(member.getSeen().held))) break;
    let tries = 0;
    for (; tries < 7 && page(member) === view; tries += 1) {
      await ownButton(view); await opened();
      const { said, check } = member.getSeen().way; if (page(member) !== view || check || !said) continue;
      // What the page says is wrong with what stands on it is put right, as a person does.
      if (view === 'photo') { const [photo] = at.livePhotos(member.getSeen().held); await at.addPhoto(member, { ...PHOTO, selectionId: `last-${pages}-${tries}` }, photo?.asset_id); }
      else if (view === 'change_date') at.back(member);
      else if (said.at !== undefined || at.standInTheWay(member.getSeen()).length > 0 || tries > 3) { if (view === 'consent' && at.agreed(member.getSeen())) continue; if (view === 'private_questions') { if (!at.agreedPrivately(member.getSeen())) at.tickPrivate(member); } else if (view === 'whom_to_meet') { at.edit(member, { genders: [ALL], from: '18', to: '' }); for (const { field: name } of at.standInTheWay(member.getSeen())) at.putBack(member, name); } else type(view); }
      await opened();
    }
    if (page(member) === view) { find('stuck', `${view}: ${text(member)}`); break; }
  }
  return { met: [...met], pressed, trail };
}
