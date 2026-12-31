import type { Change } from './change.ts';
import { OWN, WORDS, wordsFor } from './copy.ts';
import { ALL, changesLeft, hasWords, isPrivate, live, NOT_STATED, PRIVATE_FIELDS, privateConsentHolds, ROMANCE, type Field, type Held } from './held.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import type { PageMember as Member, SeenState } from './member.ts';
import type { Outcome } from './outcome.ts';
import { ask, closes, comesFirst, labelsOf, named, NEXT, none, nothingRead, nowHolds, press, stillSo, sure, takenBack, wrong, type Named } from './press.ts';
import { heldSets, inTheWay, type InTheWay } from './show-me.ts';
import { readAge, sayMoment } from './typed.ts';
import { askedPrivately, fieldOf, onlyOpen, setOf, unshown, without, type Said, type View, type Way } from './way.ts';

/**
 * The profile field by field, and whom the member wants to see (AC2's brief, D11, D12 and D17; the interface standard, 12.2, 12.3 and 4.7): what each
 * page shows of what is held and typed, and what its button does. A save gives only what the person changed: of a field that is the answer always, and
 * own words and the switch go along as Glow holds them unless the person touched them, so that nobody's switch is turned on again by another save.
 */
type Seen = Pick<SeenState, 'held' | 'way'>;
type Limited = Exclude<Field, 'looking_for'>;
/** The page of these that is open, or lies under the consent's own. */
const openOne = <Found>(way: Way, find: (view: View) => Found | null): Found => { for (const view of [...way.opened ?? []].reverse()) { const found = find(view); if (found !== null) return found; } throw new Error('No such page is open.'); };
const openField = ({ way }: Pick<Seen, 'way'>): Field => openOne(way, fieldOf);
const openSet = ({ way }: Pick<Seen, 'way'>): Field => openOne(way, setOf);
const same = (one: unknown, two: unknown): boolean => JSON.stringify(one) === JSON.stringify(two);
const anyOrder = (values: readonly string[]) => [...values].sort();

/**
 * One save of such a page. What was read of it and not shown is named first, also in the save's own turn (D5), and so is what has to be looked at beside that (`another`). A press with nothing to send makes sure
 * of that first, where an earlier answer did not tell. Once Glow holds it as asked the page closes, whatever the answer was.
 */
async function saves(member: Member, seen: SeenState, view: View, { save }: Parameters<Parameters<typeof press>[1]>[1], { change, thing, met, holds, said, privately = false, another = () => false }: Readonly<{
  /** Null where all of it is held as it stands. */ change: Exclude<Change, { do: 'request_upload' }> | null; thing: 'profile' | 'fields' | 'preferences' | 'filters'; /** All that is asked for is held. */ met: (held: Held) => boolean; /** What is not asked for keeps the save back all the same, by what is held then. */ another?: (held: Held) => boolean; /** What Glow holds of the page, in words. */ holds: () => readonly string[]; /** It gives something of a private field: nothing goes out without that consent, by what is held in the save's own turn. */ privately?: boolean; said?: (outcome: Exclude<Outcome, { kind: 'saved' | 'signed_out' }>) => Said | null;
}>): Promise<Named | null> {
  const { of } = seen.way, held = () => member.getSeen().held, newer = () => unshown(view, member.getSeen()) || another(held()), tell = () => named(member, view, wrong(`${OWN.changed}${nowHolds(holds())}`));
  // Once the page closes with all of it held as asked, a lost command for it is over, however that came to light (D5).
  const slot = thing === 'fields' ? fieldOf(view)! : thing, ends = (more: Parameters<typeof closes>[2] = {}) => { member.over(of, slot); closes(member, of, more); return none; };
  if (newer()) return tell();
  if (!change) {
    if (!await sure(member, of, thing)) return wrong(OWN.unread);
    if (newer() || !met(held())) return tell();
    return ends();
  }
  const outcome = await save(change, () => privately && !privateConsentHolds(held()) ? { kind: 'not_allowed', why: 'no_private_consent' } : newer() ? { kind: 'changed', gone: [] } : null);
  if (outcome.kind === 'signed_out') return none;
  const as = outcome.kind !== 'unread' && met(held());
  if (outcome.kind === 'saved' || (as && !another(held()))) return ends({ added: [...member.getSeen().way.added ?? [], view] });
  // Its consent has gone or has a new text: that comes first, and leads back to what stands here.
  if (outcome.kind === 'not_allowed' && outcome.why === 'no_private_consent') return comesFirst(member, of, 'private_consent');
  if (outcome.kind === 'changed' && outcome.gone.length > 0) return wrong(OWN.gone);
  if (outcome.kind === 'changed' || as) return tell();
  return said?.(outcome) ?? wrong(`${wordsFor(outcome)}${NEXT(outcome)}`);
}

// -- The profile ----------------------------------------------------------------------------------

export type Line = Readonly<{ opens: View; label: string; line: string }>;
/** Each field with its value, and whether others see it. One whose list is empty has no row (D12). */
export function profileRows({ held }: Pick<Seen, 'held'>, areaName: (name: string) => string): readonly Line[] {
  const { profile, fields, catalog, area } = held;
  const field = (name: Limited, label: string): Line[] => {
    if ((catalog?.[name].values.length ?? 0) === 0) return [];
    const own = fields?.[name], stated = (own?.value_ids ?? []).filter(value => value !== NOT_STATED), value = stated.length > 0 ? labelsOf(catalog, name, stated) : WORDS.not_answered, shows = stated.length > 0 || !!own?.own_words;
    return [{ opens: `field_${name}`, label, line: shows ? `${value}. ${own?.shown ? OWN.is_shown : OWN.is_not_shown}` : value }];
  };
  return [
    { opens: 'name', label: WORDS.name, line: profile?.display_name ?? WORDS.not_added }, { opens: 'words', label: WORDS.few_words, line: profile?.summary || WORDS.not_added },
    { opens: 'field_looking_for', label: WORDS.looking, line: `${labelsOf(catalog, 'looking_for', fields?.looking_for.value_ids ?? []) || WORDS.not_answered}. ${OWN.always_shown}` },
    ...field('gender', WORDS.gender), ...field('orientation', WORDS.orientation), ...field('relationship_status', WORDS.relationship_status),
    { opens: 'area', label: WORDS.home_area, line: area?.area_name ? areaName(area.area_name) : WORDS.not_added }, { opens: 'birth', label: WORDS.birth_details, line: WORDS.never_shown },
  ];
}
export const chosenWords = ({ held, way }: Seen): string => way.typed.summary ?? held.profile?.summary ?? '';
/** One command saves the name and the words, so each page sends the other as it is held. */
export const pressName = (member: Member) => press(member, (seen, by) => {
  const { profile } = seen.held, name = (seen.way.typed.name ?? profile?.display_name ?? '').trim();
  if (!name) return wrong(OWN.name_missing, 'name');
  if ([...name].length > 80) return wrong(OWN.name_long, 'name');
  return saves(member, seen, 'name', by, { change: name === profile?.display_name ? null : { do: 'profile', display_name: name }, thing: 'profile', met: held => held.profile?.display_name === name, holds: () => [member.getSeen().held.profile?.display_name ?? ''].filter(Boolean) });
});
/** What Glow holds of the words is named on one line, and only how it begins: that stands above the button, whose bar has little room at large text. */
export const pressWords = (member: Member) => press(member, (seen, by) => {
  const { profile } = seen.held, summary = chosenWords(seen).trim(), holds = () => { const now = member.getSeen().held.profile?.summary.replace(/\s+/g, ' ').trim() ?? '', short = [...now].slice(0, 80).join(''); return [now !== short ? `${short.trimEnd()}…` : short.replace(/[.\s]+$/, '') || OWN.holds_no_words]; };
  if ([...summary].length > 500) return wrong(OWN.words_long, 'summary');
  return saves(member, seen, 'words', by, { change: summary === profile?.summary ? null : { do: 'profile', summary }, thing: 'profile', met: held => held.profile?.summary === summary, holds });
});

/** What stands on the page of a field: the answer that was chosen, or the one that is held, without what Glow no longer offers. With no change left it is the one that is held (FD-2). */
export function chosenField(seen: Seen, field: Limited): Readonly<{ values: readonly string[]; words: string; shows: boolean; /** Held as text, until then. */ until: string | null; last: boolean; /** The answer was chosen here. */ chosen: boolean; /** What is held is no longer offered, and nothing was chosen in its place, or nothing is left of what was chosen: the page asks for it anew, and nothing says that it was never answered. */ again: boolean }> {
  const { held, way: { typed } } = seen, own = held.fields?.[field], { until, last } = changesLeft(held, field), typing = until === null ? typed[field] : undefined, raw = typing === undefined ? own?.value_ids ?? [] : typing ?? [];
  const values = raw.filter(value => value !== NOT_STATED);
  const offered = until === null ? live(held, field, values) : values;
  return { again: offered.length < values.length && (typing === undefined || offered.length === 0), values: offered, words: hasWords(field) ? typed.words ?? own?.own_words ?? '' : '', shows: typed.shows ?? own?.shown ?? false, until, last, chosen: typing !== undefined };
}
/** Whether own words show although the answer beside them is open: the server shows them for as long as the switch is on. */
export const wordsStillShow = (seen: Seen, field: Limited): boolean => { const { values, words, shows } = chosenField(seen, field); return field === 'orientation' && values.length === 0 && words.trim() !== '' && shows; };
/** What the page of a field says of the number of its changes: that one is the last for now, or that Glow cannot tell, where the last reading of that failed. With none left the page has the day of the next in the answer's place, also by an older number (D12). */
export function changesLine(member: Pick<Member, 'getSeen' | 'failed'>, field: Limited): string | null { const { held } = member.getSeen(), { until, last } = changesLeft(held, field); return until !== null ? null : !held.limits || member.failed('limits') ? OWN.changes_unknown : last ? WORDS.last_change : null; }
/** Whether own words stand there with no answer, for whoever never gave one: the page says before the save what an answer chosen later counts as (D12). */
export const wordsAlone = (seen: Seen, field: Limited): boolean => { const { values, words, again } = chosenField(seen, field); return field === 'orientation' && !again && values.length === 0 && words.trim() !== '' && !seen.held.fields?.[field].version; };
/** What Glow holds of a field, in words: the answer, and own words and the switch where something else stands here, or where they are others than as the button was pressed (`was`). */
function fieldNow({ held, way: { typed } }: Seen, field: Limited, was: OwnFieldValue | undefined): string[] {
  const own = held.fields?.[field]; if (!own) return [];
  return [labelsOf(held.catalog, field, own.value_ids) || WORDS.not_answered, ...((typed.words !== undefined && typed.words.trim() !== (own.own_words ?? '')) || own.own_words !== was?.own_words ? [own.own_words ? OWN.holds_words(own.own_words) : OWN.holds_no_words] : []), ...((typed.shows !== undefined && typed.shows !== own.shown) || own.shown !== was?.shown ? [own.shown ? OWN.holds_shown : OWN.holds_not_shown] : [])];
}
export const pressField = (member: Member) => press(member, (seen, by) => {
  const field = openField(seen) as Limited, { held, way: { of, typed } } = seen, own = held.fields?.[field], view = `field_${field}` as const, { values, words, shows, until, chosen, again } = chosenField(seen, field);
  // Nothing of a private field goes out before its consent.
  if (isPrivate(field) && !privateConsentHolds(held)) return comesFirst(member, of, 'private_consent');
  // What was chosen here and is no longer offered is named. With others left it is named once; with none left it stands as chosen by nobody, and nothing goes out until the person chooses (D5).
  if (chosen && again) return wrong(OWN.gone, 'gender');
  if (chosen && typed[field] && values.length < typed[field].filter(value => value !== NOT_STATED).length) { member.note(of, { typed: { ...typed, [field]: values } }); return wrong(OWN.gone, 'gender'); }
  const text = words.trim(), typing = typed.words !== undefined;
  if ([...text].length > 40) return wrong(OWN.own_words_long, 'words');
  // One that Glow no longer offers stays as it is until the person answers anew: a save that they did not mean would take it back.
  if (again) return wrong(OWN.choose_again, 'gender');
  // An answer that was never given is left alone: "not stated" would use the free first choice (D12).
  const answered = (own?.version ?? 0) > 0, value_ids = until !== null ? own!.value_ids : values.length > 0 ? values : answered && isPrivate(field) ? [NOT_STATED] : null;
  if (!value_ids && !isPrivate(field)) return wrong(own?.choose_again ? OWN.choose_again : OWN.no_gender_of_yours, 'gender');
  // The switch alone, turned on with nothing to show, saves nothing: at a first save it would use the free first choice too. Turned off there it is saved, so that no later answer shows by it (D12).
  if (values.length === 0 && !text && typed.shows && !own?.shown && !(typing && own?.own_words) && !(chosen && value_ids && !same(value_ids, own?.value_ids))) return wrong(field === 'orientation' ? OWN.nothing_to_show : OWN.nothing_to_show_status, 'gender');
  // An answer that was not chosen here, or never given, is no part of what is asked for: own words alone leave it out, so that it goes as Glow holds it by then.
  const asked = { ...(chosen && value_ids && { value_ids }), ...(typing && { own_words: text || null }), ...(typed.shows !== undefined && { shown: shows }) };
  const met = ({ fields }: Held) => { const now = fields?.[field]; return !!now && (asked.value_ids === undefined || same(now.value_ids, asked.value_ids)) && (asked.own_words === undefined || now.own_words === asked.own_words) && (asked.shown === undefined || now.shown === asked.shown); };
  // The three stand together there, and show together: one that is another than as the button was pressed, and is not what is asked for, is named first, so that nothing shows that the page called hidden (D12).
  const another = ({ fields }: Held) => { const now = fields?.[field]; return !!now && !!own && ([[now.value_ids, own.value_ids, asked.value_ids], [now.own_words, own.own_words, asked.own_words], [now.shown, own.shown, asked.shown]] as const).some(([is, was, wanted]) => !same(is, was) && !(wanted !== undefined && same(is, wanted))); };
  return saves(member, seen, view, by, { change: met(held) ? null : { do: 'profile_field', field, ...asked }, thing: 'fields', met, another, holds: () => fieldNow(member.getSeen(), field, own), privately: isPrivate(field),
    // The server's new number stands on the page by now, with the day and time of the next change (AC2-C's check 2).
    said: outcome => outcome.kind === 'limit' ? wrong(`${OWN.no_change_now}${NEXT(outcome)}`) : null });
});

// -- What they are looking for ---------------------------------------------------------------------

const mains = ({ catalog }: Held) => catalog?.looking_for_answers ?? [];
/** What was chosen, or else what is held. */
const allKinds = ({ held, way }: Seen): readonly string[] => way.typed.kinds ?? held.fields?.looking_for.value_ids ?? [];
/** Every answer that stands there, in its order, without what Glow no longer offers: a finer one goes with its main one. */
export const chosenKinds = (seen: Seen): readonly string[] => { const offered = live(seen.held, 'looking_for', allKinds(seen)), main = mains(seen.held).filter(({ id }) => offered.includes(id)); return offered.filter(id => main.some(each => each.id === id || each.finer_ids.includes(id))); };
/** The one that comes first sets the member's priorities (SV2-S, D2). */
export const firstKind = (seen: Seen): string | null => chosenKinds(seen).find(id => mains(seen.held).some(main => main.id === id)) ?? null;
/** A new answer goes after those that are there. One that is taken off goes with its finer ones. */
export function chooseKind(member: Member, id: string): void {
  const seen = member.getSeen(), now = chosenKinds(seen), finer = mains(seen.held).find(main => main.id === id)?.finer_ids ?? [];
  if (!seen.way.pressing) member.note(seen.way.of, { typed: { ...seen.way.typed, kinds: now.includes(id) ? now.filter(each => each !== id && !finer.includes(each)) : [...now, id] }, said: null });
}
export const pressKinds = (member: Member) => press(member, (seen, by) => {
  const value_ids = chosenKinds(seen), { held, way: { of, typed } } = seen;
  // With nothing touched here, an answer that has left the list is asked for anew, and stays as Glow holds it. One that was chosen here is named, once where a main one is left beside it (D5).
  if (value_ids.length < allKinds(seen).length) { if (typed.kinds === undefined) return wrong(OWN.choose_again); if (firstKind(seen) !== null) member.note(of, { typed: { ...typed, kinds: value_ids } }); return wrong(OWN.gone); }
  if (firstKind(seen) === null) return wrong(WORDS.keep_one);
  const met = ({ fields }: Held) => same(fields?.looking_for.value_ids, value_ids);
  return saves(member, seen, 'field_looking_for', by, { change: met(held) ? null : { do: 'profile_field', field: 'looking_for', value_ids }, thing: 'fields', met, holds: () => [labelsOf(member.getSeen().held.catalog, 'looking_for', member.getSeen().held.fields?.looking_for.value_ids ?? [])].filter(Boolean) });
});

// -- The consent for the two private fields (D12, D17; the interface standard, 12.3) ----------------

/** It goes out by itself here, and the page that the person came for opens then. */
export const pressGivePrivate = (member: Member) => press(member, async (seen, { save }) => {
  const { of, typed, then } = seen.way, on = () => { member.over(of, 'sensitive_consent'); closes(member, of, { then: undefined }); if (then) { const { opened = [] } = member.getSeen().way; member.note(of, { opened: [...opened, then] }); } return none; };
  if (!await sure(member, of, 'sensitive')) return wrong(OWN.unread);
  const { held } = member.getSeen(); if (privateConsentHolds(held)) return on();
  const ticked = () => { const now = member.getSeen(); return typed.agreed_private !== undefined && now.way.typed.agreed_private === typed.agreed_private && typed.agreed_private === now.held.catalog?.consents.sensitive_profile.policy_version; };
  if (!ticked()) return takenBack(member, 'agreed_private') ?? wrong(WORDS.consent_missing, 'agree');
  const outcome = await save({ do: 'sensitive_consent', decision: 'accepted', policy_version: typed.agreed_private! }, () => ticked() ? null : { kind: 'changed', gone: [] });
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved' || (outcome.kind !== 'unread' && !member.doubts('sensitive') && privateConsentHolds(member.getSeen().held))) return on();
  return takenBack(member, 'agreed_private') ?? wrong(outcome.kind === 'unknown' ? WORDS.saved_unknown : outcome.kind === 'new_text' ? OWN.new_private_text : wordsFor(outcome), outcome.kind === 'new_text' ? 'agree' : undefined);
});
/** All that follows from taking it back, before anything happens (TB-1), and a line for each of the two that could not be answered again before its day (TB-2). */
export function whatWithdrawingRemoves({ held }: Pick<Seen, 'held'>, /** The last reading of the number of changes failed. */ unread = false): Readonly<{ text: string; limits: readonly string[] }> {
  const NAMES = { orientation: 'sexual orientation', relationship_status: 'relationship status' } as const;
  const none = PRIVATE_FIELDS.flatMap(field => { const { until } = changesLeft(held, field); return until ? [WORDS.no_change_until(NAMES[field], sayMoment(until))] : []; });
  return { text: WORDS.withdraw_private, limits: [...none, ...((!held.limits || unread) && none.length < PRIVATE_FIELDS.length ? [OWN.changes_unknown] : [])] };
}
export const pressWithdrawPrivate = (member: Member) => press(member, async ({ way: { of, ticks } }, { save }) => {
  member.note(of, { sheet: 'withdraw_private', typed: without(member.getSeen().way.typed, 'agreed_private'), ticks: { ...ticks, agreed_private: undefined } as Way['ticks'] & object });
  if (!member.getSeen().held.sensitive && await ask(member, of, () => member.read('sensitive')) !== 'read') return wrong(WORDS.saved_unknown);
  const { sensitive } = member.getSeen().held, done = (): Named => { member.over(of, 'sensitive_consent'); closes(member, of); member.note(of, { ...onlyOpen(member.getSeen().way, ['profile']), then: undefined }); return { kind: 'success', text: WORDS.private_gone, on: 'profile' }; };
  if (sensitive?.state !== 'accepted') return done();
  // Only the consent's own point counts under its sheet: one that was given to a newer text elsewhere was not shown, and is named first, also in the save's own turn (D5; D17, 4).
  const newer = () => unshown('private_consent', member.getSeen()), tell = () => named(member, 'private_consent', wrong(OWN.newer_consent)); if (newer()) return tell();
  member.note(of, { asks: false }); const outcome = await save({ do: 'sensitive_consent', decision: 'withdrawn', policy_version: sensitive.policy_version! }, () => newer() ? { kind: 'changed', gone: [] } : null);
  if (outcome.kind === 'signed_out') return none;
  if (outcome.kind === 'saved') return done();
  if (nothingRead(outcome)) await ask(member, of, () => member.read('sensitive'));
  // While that is in doubt the sheet stays as it is, and the same command goes again. No line here says what became of the two answers: an earlier press can have removed them (D13).
  if (member.doubts('sensitive')) return wrong(WORDS.saved_unknown);
  const now = member.getSeen().held.sensitive; if (member.failed('sensitive') || now === undefined) return wrong(WORDS.saved_unknown);
  return now.state === 'withdrawn' ? done() : newer() ? tell() : stillSo(member, 'sensitive', wrong(WORDS.consent_stands));
});

// -- The page that offers the rest (the interface standard, 4.7) ------------------------------------

export type Offer = Readonly<{ opens: View; label: string; line: string; added: boolean }>;
/** Each thing only where it applies, and "Added" where it was given (OF-2, OF-3). */
export function offers({ held, way }: Seen): readonly Offer[] {
  const { profile, fields, catalog, filters } = held, kinds = fields?.looking_for.value_ids ?? [], romance = mains(held).find(({ id }) => id === ROMANCE), looks = kinds.includes(ROMANCE), stated = (field: Field) => (fields?.[field].value_ids ?? []).some(value => value !== NOT_STATED);
  const offer = (opens: View, label: string, line: string, added: boolean): Offer => ({ opens, label, line: added ? WORDS.added : line, added });
  return [
    offer('words', WORDS.few_words, WORDS.words_show, !!profile?.summary), offer('field_looking_for', WORDS.another_kind, WORDS.another_kind_text, kinds.filter(id => mains(held).some(main => main.id === id)).length > 1),
    ...(looks && (romance?.finer_ids.length ?? 0) > 0 ? [offer('field_looking_for', WORDS.the_relationship, WORDS.the_relationship_text, kinds.some(id => romance!.finer_ids.includes(id)))] : []),
    ...(looks && way.asks_private && askedPrivately({ held, way }).length > 0 ? [offer('private_questions', WORDS.two_questions, WORDS.two_questions_text, PRIVATE_FIELDS.some(stated))] : []),
    ...((catalog?.location.distance_choices.length ?? 0) > 1 ? [offer('see_distance', WORDS.distance, WORDS.distance_text, (way.added ?? []).includes('see_distance') && !!filters)] : []),
  ];
}

// -- Whom they want to see (D12; the interface standard, 4.1) ---------------------------------------

const said = (catalog: Held['catalog'], field: Field, values: readonly string[]) => values.includes(ALL) ? WORDS.everyone : labelsOf(catalog, field, values);
/** A row for each. A field that may not be narrowed has none, unless a narrower choice is held (D12). */
export function preferenceRows({ held }: Pick<Seen, 'held'>): readonly Line[] {
  const { catalog, filters } = held, sets = heldSets(held), LABELS: Readonly<Record<Field, string>> = { gender: WORDS.genders, orientation: WORDS.orientation, looking_for: OWN.by_looking, relationship_status: WORDS.relationship_status };
  const row = (field: Field): Line[] => { const set = sets?.[field] ?? [ALL]; return !catalog || catalog[field].values.length === 0 || (!catalog[field].narrowable && set.includes(ALL)) ? [] : [{ opens: `see_${field}`, label: LABELS[field], line: said(catalog, field, set) }]; };
  return [...row('gender'), { opens: 'see_ages', label: WORDS.ages, line: !filters ? '' : filters.minimum_age <= 18 && filters.maximum_age === null ? WORDS.any_age : capital(OWN.held_ages(filters.minimum_age, filters.maximum_age)) }, ...row('looking_for'), ...row('orientation'), ...row('relationship_status'),
    ...((catalog?.location.distance_choices.length ?? 0) > 1 ? [{ opens: 'see_distance', label: WORDS.distance, line: catalog!.location.distance_choices.find(({ id }) => id === filters?.distance_choice)?.label ?? '' } as const] : [])];
}
const capital = (text: string) => text.slice(0, 1).toUpperCase() + text.slice(1);
/** Whom the page stands on: everyone, or those of the list that were chosen or are held, and everyone alone where the field may no longer be narrowed. */
export function chosenSet({ held, way }: Seen, field: Field): readonly string[] {
  if (held.catalog && !held.catalog[field].narrowable) return [ALL];
  const chosen = way.typed.accepts ?? heldSets(held)?.[field] ?? [ALL]; return chosen.includes(ALL) ? [ALL] : [...new Set(live(held, field, chosen))];
}
/** A narrower choice is held, and Glow no longer allows one: the page says so, and can only go back to everyone. */
export const onlyEveryone = ({ held }: Pick<Seen, 'held'>, field: Field): boolean => held.catalog?.[field].narrowable === false && !(heldSets(held)?.[field] ?? [ALL]).includes(ALL);
export function chooseSet(member: Member, id: string): void {
  const seen = member.getSeen(), chosen = chosenSet(seen, openSet(seen));
  if (!seen.way.pressing) member.note(seen.way.of, { typed: { ...seen.way.typed, accepts: id === ALL ? chosen.includes(ALL) ? [] : [ALL] : chosen.includes(id) ? chosen.filter(each => each !== id) : [...chosen.filter(each => each !== ALL), id] }, said: null });
}
/** Whether the page says that this set and the member's own answers go together from then on: not where the set held is just those already, since a save would change nothing (SV2-S, D3; D12). */
export const goTogether = ({ held }: Pick<Seen, 'held'>): boolean => { const set = heldSets(held)?.looking_for; return held.catalog?.looking_for.narrowable === true && !!set && !same(anyOrder(set), anyOrder(held.fields?.looking_for.value_ids ?? [])); };
/** The other sets that would have this save refused, and that the person has not ended (D12). One that does for two reasons stands there once, by its first: to end it is a way on from both. */
export function othersInTheWay(seen: Seen, field: Field): readonly InTheWay[] { const sets = heldSets(seen.held), back = seen.way.typed.everyone ?? []; return sets ? inTheWay({ ...sets, [field]: chosenSet(seen, field) }, seen.held).filter((each, at, all) => each.field !== field && !back.includes(each.field) && all.findIndex(one => one.field === each.field) === at) : []; }
/** To the new text of the private consent, and back to what stands here. */
export const readTextFirst = (member: Member): void => { const { way } = member.getSeen(); if (!way.pressing) { comesFirst(member, way.of, 'private_consent'); member.note(way.of, { said: null }); } };
export const pressSet = (member: Member) => press(member, (seen, by) => {
  const field = openSet(seen), { held, way: { of, typed } } = seen, values = chosenSet(seen, field), touched = typed.accepts !== undefined || onlyEveryone(seen, field), everyone = (typed.everyone ?? []).filter(each => each !== field), view = `see_${field}` as const, before = typed.accepts ?? heldSets(held)?.[field] ?? [ALL];
  if (isPrivate(field) && !values.includes(ALL) && !privateConsentHolds(held)) return comesFirst(member, of, 'private_consent');
  // What Glow no longer offers is named, and left out only by the next press.
  if (held.catalog?.[field].narrowable && !before.includes(ALL) && live(held, field, before).length < before.length) { member.note(of, { typed: { ...typed, accepts: values } }); return wrong(OWN.gone, 'genders'); }
  if (values.length === 0) return wrong(OWN.nobody_chosen, 'genders');
  const [way] = othersInTheWay(seen, field); if (way) return wrong(OWN.in_the_way(way.field, way.why, field));
  // Where everyone stood there only because the field might not be narrowed, and it may be again, the choice that Glow holds is named first (`another`).
  // Only what the person touched is asked for: the rest goes as Glow holds it when the command is made.
  const sets = { ...(touched && { [field]: values }), ...Object.fromEntries(everyone.map(each => [each, [ALL]])) }, met = (now: Held) => { const all = heldSets(now); return !!all && Object.entries(sets).every(([each, set]) => same(anyOrder(all[each as Field]), anyOrder(set))); };
  const holds = () => { const now = member.getSeen(), all = heldSets(now.held); return all ? [...(touched ? [said(now.held.catalog, field, all[field])] : []), ...everyone.filter(each => !all[each].includes(ALL)).map(each => OWN.held_set(each, said(now.held.catalog, each, all[each])))] : []; };
  return saves(member, seen, view, by, { change: met(held) ? null : { do: 'preferences', sets }, thing: 'preferences', met, holds, another: now => onlyEveryone(seen, field) && now.catalog?.[field].narrowable === true && !heldSets(now)?.[field].includes(ALL), privately: isPrivate(field) && !values.includes(ALL), said: outcome => outcome.kind === 'in_the_way' && outcome.sets[0] ? wrong(outcome.sets[0].field === field ? OWN.gone : OWN.in_the_way(outcome.sets[0].field, outcome.sets[0].why, field)) : null });
});
export const pressAges = (member: Member) => press(member, (seen, by) => {
  // Each of the two counts by itself, and the one that was left alone goes as Glow holds it by then (D5).
  const { from, to } = seen.way.typed, minimum_age = from === undefined ? undefined : readAge(from), maximum_age = to === undefined ? undefined : readAge(to), holds = () => { const now = member.getSeen().held.filters; return now ? [OWN.held_ages(now.minimum_age, now.maximum_age)] : []; };
  if ((from !== undefined && typeof minimum_age !== 'number') || (to !== undefined && maximum_age === undefined)) return wrong(OWN.ages_wrong, 'ages');
  // The server would refuse the two: where Glow's own age is one of them, the page names what Glow holds.
  const crossed = ({ filters }: Held) => { const first = minimum_age ?? filters?.minimum_age ?? 18, last = maximum_age !== undefined ? maximum_age : filters?.maximum_age ?? null; return last !== null && last < first; };
  if (crossed(seen.held)) return wrong(`${OWN.ages_wrong}${from === undefined || to === undefined ? nowHolds(holds()) : ''}`, 'ages');
  const asked = { ...(typeof minimum_age === 'number' && { minimum_age }), ...(maximum_age !== undefined && { maximum_age }) }, met = ({ filters }: Held) => !!filters && (asked.minimum_age === undefined || filters.minimum_age === asked.minimum_age) && (asked.maximum_age === undefined || filters.maximum_age === asked.maximum_age);
  return saves(member, seen, 'see_ages', by, { change: met(seen.held) ? null : { do: 'filters', ...asked }, thing: 'filters', met, another: crossed, holds });
});
export const chosenDistance = ({ held, way }: Seen): string | null => { const offered = held.catalog?.location.distance_choices ?? [], id = way.typed.distance ?? held.filters?.distance_choice; return offered.find(each => each.id === id)?.id ?? null; };
export const pressDistance = (member: Member) => press(member, (seen, by) => {
  const { filters, catalog } = seen.held, distance_choice = chosenDistance(seen); if (!distance_choice || !filters) return wrong(seen.way.typed.distance ? OWN.gone : WORDS.nothing_chosen);
  const label = (id: string | undefined) => catalog?.location.distance_choices.find(each => each.id === id)?.label ?? '';
  return saves(member, seen, 'see_distance', by, { change: distance_choice === filters.distance_choice ? null : { do: 'filters', distance_choice }, thing: 'filters', met: held => held.filters?.distance_choice === distance_choice, holds: () => [label(member.getSeen().held.filters?.distance_choice)].filter(Boolean) });
});
/** What works both ways, by what the server holds now: a set always, and the ages by their own setting (OD-64). */
export const agesNotice = (held: Held): string => held.catalog?.age_range.direction === 'viewer_only' ? OWN.ages_one_way : WORDS.both_ways;
