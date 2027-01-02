import { theTen, type Change } from './change.ts';
import { ALL, FIELDS, type Held } from './held.ts';
import type { InTheWay } from './show-me.ts';

/** What the app can tell of an `invalid_request`: the server names nothing. */
export type Wrong = 'no_such_date' | 'future_date' | 'place_blank' | 'time_missing' | 'area_gone' | 'name_blank' | 'too_long' | 'ages_crossed' | 'photo'
  /** Of the priorities: no category is their number one; their number one is at 0; or another category stands above it (`priorities.py`, `set_refusal`). */
  | 'no_number_one' | 'number_one_at_zero' | 'number_one_below'
  /** Of the sheet for another kind: nothing would stay chosen. It is not sent (AC3's brief, D8). */
  | 'none_chosen';
/** What a `forbidden` means, by what the server says after it. */
export type NotAllowed = 'under_age' | 'no_pass' | 'no_consent' | 'no_private_consent' | 'something_missing';

/** What became of something the person asked for: one kind for each row of D5's table, and none of them a text. */
export type Outcome =
  | Readonly<{ kind: 'saved' }>
  /** No answer: it is not known whether it was saved. The same change asked for again is the same command, with the same key, but for birth details that left the date alone, once that date has changed (D10). */
  | Readonly<{ kind: 'unknown' }>
  /** `stale_version`: not saved, and what the server holds has been read again. Or a repeat that the server knew, and whose thing has been changed since. Or birth details that were not sent, since the date is another one than the page showed, or the page had none to show (D10). `gone` are choices of theirs that are no longer offered. */
  | Readonly<{ kind: 'changed'; gone: readonly string[] }>
  /** `stale_version` at a consent whose text is new: it is shown, and accepted anew. */
  | Readonly<{ kind: 'new_text' }>
  | Readonly<{ kind: 'invalid'; why: Wrong | null }>
  /** `policy_unresolved` and `provider_unavailable`: Glow cannot do it now. Asked for again, it is the same command. */
  | Readonly<{ kind: 'unavailable' }>
  /** `rate_limited`: `next` is when the next change is possible. For the birth details there is none. */
  | Readonly<{ kind: 'limit'; next: string | null }>
  | Readonly<{ kind: 'not_allowed'; why: NotAllowed | null }>
  /** `state_conflict`, or a thing that is not there: it and completion have been read again. */
  | Readonly<{ kind: 'conflict' }>
  /** A fault: nothing is adopted. */
  | Readonly<{ kind: 'fault' }>
  /** This change was not sent: these "show me" sets stand in the way (D12). */
  | Readonly<{ kind: 'in_the_way'; sets: readonly InTheWay[] }>
  /** This press did not save the change, and the app could not see what Glow holds. An earlier press can have saved what was typed, so this never says that it is not saved (D5; DM-138). */
  | Readonly<{ kind: 'unread' }>
  /**
   * What became of a photo is told by the photos, read after its upload (D8). `saved` is one that arrived, and the photos
   * that are held say whether it is being checked or approved. These are the others: it did not go up, and counts against
   * the four until it is removed; it arrived and was not approved; it was removed meanwhile; and it is not known, since
   * the photos could not be read, or since the store said that it has it and the server does not say so yet.
   */
  | Readonly<{ kind: 'unfinished' | 'not_approved' | 'removed' | 'not_known'; asset_id: string }>
  /** Nothing was removed and nothing went up: the photo that another was to take the place of has arrived after all, or is still on its way (D8). */
  | Readonly<{ kind: 'kept'; asset_id: string }>
  /** Whoever asked is no longer signed in. Nothing of the answer is kept. */
  | Readonly<{ kind: 'signed_out' }>;

/**
 * What a press of the sheet for another kind came to (AC3's brief, D8). `outcome` is `saved` once all that the sheet asks for is held, and else what became of the
 * save that ended the press: the set's, which goes first, or the answer's. `holds` says which of the two Glow holds as the sheet asks for, by what the app read
 * last. The set alone is the case in which their profile does not show the new kind yet: the next press sends the answer, and that alone (PP-14).
 */
export type KindsOutcome = Readonly<{ outcome: Outcome; holds: Readonly<{ set: boolean; answers: boolean }> }>;

const today = (now: number) => new Date(now).toISOString().slice(0, 10);
const isDate = (text: string) => { const at = new Date(`${text}T00:00:00Z`); return /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === text; };
const blank = (text: string) => !text.trim();
const longer = (text: string | null | undefined, most: number) => [...text ?? ''].length > most;

/** Why the server refused what was typed, after it did. The app judges nothing beforehand. */
export function whatIsWrong(change: Change, held: Held, now: number): Wrong | null {
  if ('birth_date' in change && change.birth_date !== undefined) {
    if (!isDate(change.birth_date)) return 'no_such_date';
    if (change.birth_date > today(now)) return 'future_date';
  }
  switch (change.do) {
    case 'birth_input': return change.local_time === undefined && !held.birth?.input.local_time ? 'time_missing' : change.place_label === undefined ? held.birth ? null : 'place_blank' : blank(change.place_label) ? 'place_blank' : longer(change.place_label.trim(), 200) ? 'too_long' : null;
    case 'area': return 'area_gone';
    case 'profile': return change.display_name !== undefined && blank(change.display_name) ? 'name_blank' : longer(change.display_name, 80) || longer(change.summary, 500) ? 'too_long' : null;
    case 'profile_field': return longer(change.own_words, 40) ? 'too_long' : null;
    case 'filters': return typeof change.maximum_age === 'number' && change.minimum_age !== undefined && change.maximum_age < change.minimum_age ? 'ages_crossed' : null;
    case 'priorities': {
      const first = change.number_one ?? held.priorities?.number_one ?? null, ten = theTen(change, held.priorities);
      return first === null ? 'no_number_one' : ten[first].importance === 0 ? 'number_one_at_zero' : ten[first].importance < Math.max(...Object.values(ten).map(({ importance }) => importance)) ? 'number_one_below' : null;
    }
    default: return null;
  }
}

/** The choices of a change that the catalog no longer offers. */
export function choicesGone(change: Change, { catalog }: Held): readonly string[] {
  if (!catalog) return [];
  const not = (values: readonly string[], offered: readonly { id: string }[]) => values.filter(value => !offered.some(({ id }) => id === value));
  switch (change.do) {
    case 'profile_field': return not(change.value_ids ?? [], [...catalog[change.field].values, { id: 'not-stated' }]);
    case 'preferences': return FIELDS.flatMap(field => not(change.sets[field] ?? [], [...catalog[field].values, { id: ALL }]));
    case 'filters': return change.distance_choice === undefined ? [] : not([change.distance_choice], catalog.location.distance_choices);
    default: return [];
  }
}

/** By the date alone, on the server's day, which is UTC's: whether whoever was born then is under 18. */
const underAge = (born: string, now: number) => { const day = today(now); return born > `${Number(day.slice(0, 4)) - 18}${day.slice(4)}`; };
/** What a `forbidden` was for, once the age state, the consents and completion have been read again. `was` is the age state from before. */
export function whyNotAllowed(change: Change, was: Held['age'], { age, completion }: Held, now: number): NotAllowed | null {
  switch (change.do) {
    case 'adult_check': return 'under_age';
    case 'birth_input': {
      if (age?.state !== 'self_declared_adult') return was?.state === 'self_declared_adult' && underAge(change.birth_date ?? was.birth_date ?? '', now) ? 'under_age' : age ? 'no_pass' : null;
      return completion?.missing.includes('consent') ? 'no_consent' : null;
    }
    case 'profile_field': case 'preferences': return 'no_private_consent';
    case 'visibility': return 'something_missing';
    default: return null;
  }
}
