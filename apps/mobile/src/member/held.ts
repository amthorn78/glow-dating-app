import type { OwnData, OwnRoute } from '../api/glow-api.ts';

/** What the app remembers of the server's answers, each by the name of its read. */
export type Thing = Exclude<OwnRoute, 'access'>;
/** To these the server answers `not_found` while nothing is held yet: then they are null, and a first command carries version 0. */
export const NOTHING_YET = ['birth', 'profile', 'fields', 'preferences', 'filters', 'start', 'area'] as const satisfies readonly Thing[];
type NothingYet = typeof NOTHING_YET[number];
/** One that is not here was not read, or could not be read again after something moved it. */
export type Held = Readonly<{ [Each in Thing]?: Each extends NothingYet ? OwnData[Each] | null : OwnData[Each] }>;
export const mayBeNothing = (thing: Thing): boolean => (NOTHING_YET as readonly Thing[]).includes(thing);

export const FIELDS = ['gender', 'orientation', 'looking_for', 'relationship_status'] as const;
export type Field = typeof FIELDS[number];
/** The two that need the sensitive-fields consent. */
export const PRIVATE_FIELDS = ['orientation', 'relationship_status'] as const satisfies readonly Field[];
export const isPrivate = (field: Field): boolean => (PRIVATE_FIELDS as readonly Field[]).includes(field);
/** The server's own marks: a "show me" set that leaves nobody out, and a private question that was not answered. */
export const ALL = 'all', NOT_STATED = 'not-stated';
/** The answer to "looking for" that the two private questions belong to. An answer keeps its place for good (DM-133). */
export const ROMANCE = 'romantic-relationship';

/** Whether the sensitive-fields consent holds for the text that stands now. An older text is no consent (DM-55). */
export const privateConsentHolds = ({ sensitive, catalog }: Held): boolean => sensitive?.state === 'accepted' && sensitive.policy_version === catalog?.consents.sensitive_profile.policy_version;
