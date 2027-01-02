import type { OwnData, OwnRoute } from '../api/glow-api.ts';
import type { DiscoveryCategory } from '../contracts/generated/gapp-api-v1.ts';

/** What the app remembers of the server's answers, each by the name of its read. */
export type Thing = Exclude<OwnRoute, 'access'>;
/** To these the server answers `not_found` while nothing is held yet: then they are null, and a first command carries version 0. */
export const NOTHING_YET = ['birth', 'profile', 'fields', 'preferences', 'filters', 'priorities', 'start', 'area'] as const satisfies readonly Thing[];
type NothingYet = typeof NOTHING_YET[number];
/** One that is not here was not read, or could not be read again after something moved it. */
export type Held = Readonly<{ [Each in Thing]?: Each extends NothingYet ? OwnData[Each] | null : OwnData[Each] }>;
export const mayBeNothing = (thing: Thing): boolean => (NOTHING_YET as readonly Thing[]).includes(thing);

export const FIELDS = ['gender', 'orientation', 'looking_for', 'relationship_status'] as const;
export type Field = typeof FIELDS[number];
/** The two that need the sensitive-fields consent. */
export const PRIVATE_FIELDS = ['orientation', 'relationship_status'] as const satisfies readonly Field[];
export const isPrivate = (field: Field): boolean => (PRIVATE_FIELDS as readonly Field[]).includes(field);
/** The two that have own words beside the answer (`profile_fields.py`, `OWN_WORDS_FIELDS`): the server refuses them with any other. */
export const hasWords = (field: Field): boolean => field === 'gender' || field === 'orientation';
/** The server's own marks: a "show me" set that leaves nobody out, and a private question that was not answered. */
export const ALL = 'all', NOT_STATED = 'not-stated';
/** The answer to "looking for" that the two private questions belong to. An answer keeps its place for good (DM-133). */
export const ROMANCE = 'romantic-relationship';

/** The ten categories of a member's priorities, each once: the compiler refuses one that the contract does not have, and the lack of one that it has. */
const TEN: Readonly<Record<DiscoveryCategory, true>> = { harmony: true, heat: true, communication: true, alignment: true, comfort: true, consistency: true, expansion: true, creativity: true, drive: true, balance: true };
export const CATEGORIES = Object.keys(TEN) as readonly DiscoveryCategory[];

/** Whether the sensitive-fields consent holds for the text that stands now. An older text is no consent (DM-55). */
export const privateConsentHolds = ({ sensitive, catalog }: Held): boolean => sensitive?.state === 'accepted' && sensitive.policy_version === catalog?.consents.sensitive_profile.policy_version;
/** Whether the onboarding consent holds by what the app holds. The server's own word is completion's. */
const consentHolds = ({ consent, catalog }: Held): boolean => consent?.state === 'accepted' && consent.policy_version === catalog?.consents.onboarding.policy_version;

/** Those of them that Glow still offers. */
export const live = ({ catalog }: Held, field: Field, values: readonly string[]): string[] => values.filter(value => catalog?.[field].values.some(({ id }) => id === value));
export type Limited = Readonly<{ /** The last change for now. */ last: boolean; /** No change is left, until then. */ until: string | null }>;
/** What is left of a field's changes, for whoever has given an answer. The first one is none, nor one that Glow asks for anew. */
export function changesLeft({ fields, limits }: Held, field: 'gender' | typeof PRIVATE_FIELDS[number]): Limited {
  const own = fields?.[field], limit = limits?.[field];
  if (!own || own.version === 0 || own.choose_again || !limit) return { last: false, until: null };
  return { last: limit.changes_left === 1, until: limit.changes_left === 0 ? limit.next_change_at : null };
}

/** Whether this is the only photo that shows: it goes only by its sheet (D8; the interface standard, MP-5). */
export const onlyShown = ({ photos }: Held, asset: string): boolean => { const shown = (photos?.items ?? []).filter(({ state }) => state === 'approved'); return shown.length === 1 && shown[0]!.asset_id === asset; };

/** How many corrections of the birth details are left, or null where the number could not be read. */
export const correctionsLeft = ({ limits }: Held): number | null => limits?.birth_date.corrections_left ?? null;
export const ASKS_AGAIN: readonly string[] = ['missing', 'ambiguous', 'unsupported', 'unavailable'];
/** With none left the form is closed, but only while a chart is asked for or held (D10). Where the number is not known it stays open. */
export const birthClosed = (held: Held): boolean => !!held.birth && !ASKS_AGAIN.includes(held.birth.resolution) && correctionsLeft(held) === 0;

/** What an answer can show to be old, and what is then read once more. `held` is with the answers, `was` without them. */
export type Finding = Readonly<{ found: (held: Held, was: Held, read: (thing: Thing) => boolean) => boolean; again: (held: Held) => readonly Thing[] }>;
/**
 * The answers of one reading can come from two moments, and one of them can show that something held before is old
 * (DM-136, BW5). In the first two, one answer says that the photo or the chart is missing and the other shows it there,
 * or the other way round: on the server each is missing exactly while no photo is approved, or no chart resolved
 * (`requirements.py`). With no birth details there is nothing that the worker could have finished. If the two differ
 * after that as well, `whereIs` takes it for Glow's own work.
 */
export const FINDINGS: readonly Finding[] = [
  { found: ({ completion, photos }, _, read) => (read('completion') || read('photos')) && !!completion && !!photos && completion.missing.includes('photo') === photos.items.some(({ state }) => state === 'approved'), again: () => ['completion', 'photos'] },
  { found: ({ completion, birth }, _, read) => (read('completion') || read('birth')) && !!completion && !!birth && completion.missing.includes('chart') === (birth.resolution === 'resolved'), again: () => ['completion', 'birth'] },
  // The onboarding consent, in both directions too: its text is a new one, or it was taken back or given again elsewhere. While it is missing, what says why is read as well.
  { found: (held, _, read) => (['completion', 'consent', 'catalog'] as const).some(read) && !!held.completion && held.completion.missing.includes('consent') === (!held.consent || !held.catalog || consentHolds(held)), again: () => ['completion', 'consent', 'catalog'] },
  // Taking the private consent back removes answers and "show me" sets, and moves their versions.
  { found: ({ sensitive }, was, read) => read('sensitive') && !!was.sensitive && (sensitive?.version !== was.sensitive.version || sensitive.state !== was.sensitive.state), again: held => (['fields', 'limits', 'preferences', 'filters', 'start'] as const).filter(thing => held[thing] !== undefined) },
];
