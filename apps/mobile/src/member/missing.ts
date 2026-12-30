import { OWN, WORDS } from './copy.ts';
import { ASKS_AGAIN, correctionsLeft, type Held } from './held.ts';
import type { SeenState } from './member.ts';
import type { View } from './way.ts';
import type { Where } from './where.ts';

/**
 * What the member's own page says, by what the server holds and by nothing else (AC2's brief, D3, D13 and D17; the interface standard, 12, 12.1 and 12.5).
 * No screen is in here, so that Node's tests hold each line. Who sees the profile is said by `where.shown` alone: while it is `unsaid`, nothing here says that the profile shows, is not shown or is paused.
 */
type Kind = 'error' | 'information';
/** One thing as a row of the list: its reason, and the page that puts it right, or none for what has to wait, what only support can change, and what Glow is checking. */
export type Item = Readonly<{ thing: 'consent' | 'date' | 'birth' | 'answer' | 'photo' | 'checking'; label: string; reason: string; opens: View | null; checking?: true }>;
export type Missing = Readonly<{ kind: Kind; text: string; /** The one button that puts one thing right. */ button: Readonly<{ label: string; opens: View }> | null; /** Several things, in their fixed order. */ rows: readonly Item[] }>;
type One = Readonly<{ item: Item; kind?: Kind; /** The whole notice, where it is no sentence after the one on who sees the profile. */ whole?: string; text: string; button: string | null; /** The rows that wait for this one. */ after?: Item }>;

function theConsent({ consent }: Held, paused: boolean, told: boolean): One {
  const item = (reason: string): Item => ({ thing: 'consent', label: WORDS.your_consent, reason, opens: 'your_consent' });
  if (consent?.state === 'withdrawn') return { item: item(WORDS.you_took_it), kind: 'information', whole: !told ? OWN.consent_needed : paused ? WORDS.took_back_paused : WORDS.took_back, text: '', button: WORDS.give_again };
  if (consent?.state === 'accepted') return { item: item(WORDS.text_is_new), kind: 'information', whole: WORDS.text_changed, text: '', button: OWN.read_text };
  return { item: item(OWN.not_given), text: OWN.consent_needed, button: WORDS.your_consent };
}
/** The age check that a date under 18 has ended, and with it the time and the place: they are given back in one order, and count as one (D17, 2; MS-3). */
function theDate(held: Held): One {
  const over = correctionsLeft(held) === 0, after: Item = { thing: 'birth', label: WORDS.your_time, reason: WORDS.after_date, opens: null };
  return { item: { thing: 'date', label: WORDS.your_date, reason: over ? WORDS.date_over : WORDS.date_ended, opens: over ? null : 'date' }, text: over ? WORDS.age_over : WORDS.age_ended, button: over ? null : WORDS.enter_again, after };
}
function theBirth({ birth }: Held): One {
  const one = (label: string, reason: string, text: string): One => ({ item: { thing: 'birth', label, reason, opens: 'birth' }, text, button: WORDS.check_birth });
  return !birth ? one(WORDS.your_time, WORDS.one_missing, OWN.birth_none) : birth.resolution === 'missing' ? one(WORDS.your_time, WORDS.date_changed, WORDS.birth_moved)
    : birth.resolution === 'unavailable' ? one(WORDS.your_birth, WORDS.not_done, WORDS.birth_unfinished) : one(WORDS.your_birth, WORDS.not_used, WORDS.birth_unusable);
}
function thePhoto(held: Held): One {
  const last = (held.photos?.items ?? []).filter(({ state }) => state === 'upload_pending' || state === 'rejected').pop()?.state;
  return { item: { thing: 'photo', label: WORDS.your_photo, reason: last === 'rejected' ? WORDS.last_refused : last ? WORDS.not_finished : WORDS.none_added, opens: 'photos' }, text: last === 'rejected' ? WORDS.photo_refused : last ? OWN.photo_unfinished : WORDS.needs_photo, button: WORDS.add_a_photo };
}

/** What is missing: one thing with its reason and one button, or several as a list, or what Glow is still checking; null where nothing is (MS-1 to MS-9). */
export function whatIsMissing(where: Where, held: Held): Missing | null {
  const { missing, glows, visibility } = where, lacks = (thing: Where['missing'][number]) => missing.includes(thing) && !glows.includes(thing), paused = visibility === 'paused', told = where.shown !== 'unsaid';
  const who = !told || where.shown === 'shown' ? '' : `${paused ? WORDS.is_paused : WORDS.not_shown} `, date = lacks('adult_check'), moved = ASKS_AGAIN.includes(held.birth?.resolution ?? 'missing');
  const things: One[] = [
    ...(lacks('consent') ? [theConsent(held, paused, told)] : []), ...(date ? [theDate(held)] : lacks('chart') && moved ? [theBirth(held)] : []),
    ...(lacks('profile_fields') || lacks('area') ? [{ item: { thing: 'answer', label: WORDS.your_profile, reason: WORDS.one_missing, opens: PROFILE }, text: WORDS.answer_missing, button: WORDS.open_profile } as const] : []),
    ...(lacks('photo') ? [thePhoto(held)] : []),
  ];
  const works = glows.filter(thing => !(thing === 'chart' && date)), checks: Item[] = works.map(thing => ({ thing: 'checking', label: thing === 'chart' ? WORDS.your_birth : thing === 'photo' ? WORDS.your_photo : OWN.another_check, reason: WORDS.being_checked, opens: null, checking: true }));
  const [one] = things;
  if (!one) {
    if (works.length === 0) return null;
    const birth = works.includes('chart'), photo = works.includes('photo'), what = birth && photo ? WORDS.of_both : birth ? WORDS.of_birth : photo ? WORDS.of_photo : OWN.one_more;
    // Where the page cannot say who sees the profile, it says only what is being checked.
    return who ? { kind: 'information', text: (paused ? WORDS.still_checking_paused : WORDS.still_checking)(what), button: null, rows: [] } : { kind: 'information', text: WORDS.these_missing, button: null, rows: checks };
  }
  if (things.length === 1 && checks.length === 0) {
    const { item, kind = 'error', whole, text, button } = one;
    return { kind, text: whole ?? `${who}${text}${paused && who && item.opens ? ` ${WORDS.resume_when}` : ''}`, button: button && item.opens ? { label: button, opens: item.opens } : null, rows: [] };
  }
  return { kind: 'error', text: who && paused ? `${who}${WORDS.resume_when}` : `${who}${WORDS.these_missing}`, button: null, rows: [...things.flatMap(({ item, after }) => after ? [item, after] : [item]), ...checks] };
}
/** Whether others see the profile, by `where.shown` alone: `visibility` keeps the old word while that is `unsaid` (D3). */
export const whoSees = (where: Where | null): string => !where || where.shown === 'unsaid' ? OWN.unsaid : where.shown === 'shown' ? WORDS.shown : where.visibility === 'paused' ? WORDS.paused : WORDS.not_shown;
/** The page of the profile by its fields. */
const PROFILE: View = 'profile';

export type OwnPage = Readonly<{
  /** A short line with a mark: who sees the profile, or what is being done. */
  line: Readonly<{ icon: 'done' | 'lock' | 'clock'; text: string }> | null;
  missing: Missing | null;
  /** What Glow cannot tell yet, with "Check again". */
  unsure: Readonly<{ kind: Kind; text: string }> | null;
  /** The control of the pause, and where it stands: above the rows as the one thing to do, or under them. */
  pause: Readonly<{ does: 'pause' | 'resume'; first: boolean }> | null;
  loaded: boolean;
}>;
const NONE: OwnPage = { line: null, missing: null, unsure: null, pause: null, loaded: true };
export function ownPage({ where, held, way, untold }: Pick<SeenState, 'where' | 'held' | 'way' | 'untold'>): OwnPage {
  const doing = way.pressing ? way.doing : undefined, unsure = way.doubt === 'pause' ? { kind: 'error', text: WORDS.pause_unknown } as const : way.doubt === 'consent' ? { kind: 'error', text: WORDS.consent_unknown } as const : { kind: 'information', text: OWN.unsaid } as const;
  // Nobody has answered what came of a change: neither the one nor the other until somebody does (PA-3; OC-6; D3).
  if (untold && doing) return { ...NONE, line: { icon: 'clock', text: doing === 'pause' || doing === 'resume' ? WORDS.pause_asked : WORDS.consent_asked } };
  // So it is where a change was saved and who sees the profile could not be read after it: the page was there before, and "Nothing changed" would be false.
  if (untold || (!where && (way.doubt || way.home))) return { ...NONE, unsure };
  if (!where) return { ...NONE, loaded: false };
  const found = whatIsMissing(where, held), paused = where.visibility === 'paused', shows = where.shown === 'shown',
    // A resume was refused for a photo alone: the line of that press stands in the notice's place, for as long as nothing else is so (PA-4).
    missing = found && way.said?.text === WORDS.resume_photo && found.rows.length === 0 && found.button?.opens === 'photos' ? { ...found, text: way.said.text } : found, first = paused && !missing && where.shown === 'not_shown';
  const line = doing === 'pause' ? { icon: 'clock', text: WORDS.pausing } as const : doing === 'resume' ? { icon: 'clock', text: WORDS.resuming } as const : shows ? { icon: 'done', text: whoSees(where) } as const : first ? { icon: 'lock', text: whoSees(where) } as const : null;
  return { line, missing, unsure: !line && !missing ? unsure : null, pause: where.visibility === 'visible' ? { does: 'pause', first: false } : paused ? { does: 'resume', first } : null, loaded: true };
}
