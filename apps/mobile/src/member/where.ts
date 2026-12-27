import type { OwnBirthInput, OwnCompletion, OwnProfileFields } from '../contracts/generated/gapp-api-v1.ts';
import { NOT_STATED, PRIVATE_FIELDS, ROMANCE, type Held } from './held.ts';

/** The seven steps of sign-up. The third has a second page, for whoever looks for romance. */
export const STEPS = { age_and_consent: 1, looking_for: 2, about_you: 3, private_questions: 3, whom_to_meet: 4, birth: 5, area: 6, photo: 7 } as const;
export type StepPage = keyof typeof STEPS;
/** Why the birth step or the photo step is open: nothing was given yet, or what became of it. */
export type Why = 'none' | Exclude<OwnBirthInput['resolution'], 'pending' | 'resolved'> | 'unfinished' | 'rejected';
export type OpenStep = Readonly<{ page: StepPage; number: 1 | 2 | 3 | 4 | 5 | 6 | 7; why?: Why }>;
export type Page = StepPage | 'waiting' | 'own' | 'closed';
type Missing = OwnCompletion['missing'][number];

export type Where = Readonly<{
  /** Where a start or a sign-in opens the app. */
  opens: Page;
  /** The first step that is open by what the server holds, or none. In the same run the waiting page leads back to it. */
  open: OpenStep | null;
  /** The upload of a first photo was asked for, now or ever (DM-135, BV7). */
  signUpOver: boolean;
  missing: readonly Missing[];
  /** What of it is Glow's own work, and asks nothing of the person. */
  glows: readonly Missing[];
  visibility: OwnCompletion['visibility'];
  /** Whether the page may say that others see the profile, that they do not, or neither (D3). */
  shown: 'shown' | 'not_shown' | 'unsaid';
}>;

/**
 * Where a person is, by what the server holds and by nothing else (D3, D11). Null means that something
 * it needs was not read. The app keeps no mark of its own, so any phone finds the same place.
 */
export function whereIs(held: Held): Where | null {
  const { completion, photos } = held;
  if (!completion) return null;
  const { visibility, missing } = completion, lacks = (thing: Missing) => missing.includes(thing);
  if (visibility === 'restricted' || visibility === 'removed') return { opens: 'closed', open: null, signUpOver: true, missing, glows: [], visibility, shown: 'not_shown' };
  const about = aboutThem(held, lacks('profile_fields')), chart = lacks('chart') ? theChart(held.birth) : null, photo = lacks('photo') ? thePhoto(photos) : null;
  if (!photos || about === undefined || chart === undefined || photo === undefined) return null;
  const glows = missing.filter(thing => thing === 'identity_verification' || (thing === 'chart' && chart === 'glows') || (thing === 'photo' && photo === 'glows'));
  const page: StepPage | null = lacks('adult_check') || lacks('consent') ? 'age_and_consent' : about ?? (chart && chart !== 'glows' ? 'birth' : lacks('area') ? 'area' : photo && photo !== 'glows' ? 'photo' : null);
  const open = page && { page, number: STEPS[page], ...(page === 'birth' && { why: chart as Why }), ...(page === 'photo' && { why: photo as Why }) };
  // The version of the photos' collection is 1 until the first upload is asked for, and never again.
  const signUpOver = photos.version > 1, waits = missing.length > 0 && glows.length === missing.length;
  // The waiting page says that the profile then shows by itself, and a paused one does not (D3).
  return { opens: !signUpOver && page ? page : waits && visibility !== 'paused' ? 'waiting' : 'own', open, signUpOver, missing, glows, visibility, shown: seenByOthers(held, visibility, lacks('consent')) };
}

/** The steps from 2 to 4: the page that is open, null for none, and undefined where something was not read. */
function aboutThem({ fields, start, catalog }: Held, incomplete: boolean): StepPage | null | undefined {
  if (fields === undefined) return undefined;
  if (!fields || fields.looking_for.value_ids.length === 0) return 'looking_for';
  if (incomplete) return 'about_you';
  if (!start || !catalog) return undefined;
  if (start.show_me_saved) return null;
  const asked = PRIVATE_FIELDS.filter(field => catalog[field].values.length > 0);
  return fields.looking_for.value_ids.includes(ROMANCE) && asked.length > 0 && !PRIVATE_FIELDS.some(field => answered(fields, field)) ? 'private_questions' : 'whom_to_meet';
}
const answered = (fields: OwnProfileFields, field: typeof PRIVATE_FIELDS[number]) => fields[field].value_ids.some(value => value !== NOT_STATED);

function theChart(birth: Held['birth']): 'glows' | Why | undefined {
  if (birth === undefined) return undefined;
  if (!birth) return 'none';
  return birth.resolution === 'pending' || birth.resolution === 'resolved' ? 'glows' : birth.resolution;
}
function thePhoto(photos: Held['photos']): 'glows' | Why | undefined {
  if (!photos) return undefined;
  // One that is approved, beside a completion that says there is none, is an answer from another moment, as a resolved chart is above (D3).
  if (photos.items.some(({ state }) => state === 'quarantined' || state === 'review_pending' || state === 'approved')) return 'glows';
  const last = photos.items.filter(({ state }) => state === 'upload_pending' || state === 'rejected').pop();
  return last ? last.state === 'rejected' ? 'rejected' : 'unfinished' : 'none';
}
/**
 * The server's `visibility` says it, but for one thing. After a new consent text it can still say `visible`,
 * while discovery shows the member to nobody (`predicates.consent`): then neither can be read from it.
 */
function seenByOthers({ consent }: Held, visibility: OwnCompletion['visibility'], noConsent: boolean): Where['shown'] {
  if (noConsent && (visibility === 'visible' || !consent || consent.state === 'accepted')) return 'unsaid';
  return visibility === 'visible' ? 'shown' : 'not_shown';
}
