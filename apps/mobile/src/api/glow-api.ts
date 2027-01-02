import { parseApiError, parseAppResponse } from '../contracts/production.ts';
import type {
  AccountAccess, AdultCheckIntent, AreaIntent, BirthInputIntent, ConsentIntent, ConversationSummary, DeviceIntent, Error as ApiError, FiltersIntent, InteractionIntent, InteractionOutcome, MatchedPerson, MatchProjection,
  MediaCollection, MediaIntent, MediaLifecycle, MediaUploadGrant, MessageIntent, MessagePage, MessagePageRequest, MessageSubmission, NotificationIntent, NotificationSettings, OnboardingEligibility,
  OwnAgeState, OwnArea, OwnBirthInput, OwnChangeLimits, OwnCompletion, OwnFilters, OwnMatches, OwnPreferences, OwnPriorities, OwnProfile, OwnProfileFields, OwnSensitiveConsent, OwnStartingPoint, PageRequest, PersonCardPage,
  PreferencesIntent, PrioritiesIntent, ProfileCatalog, ProfileFieldIntent, ProfileIntent, ReadCursorIntent, SensitiveConsentIntent, UnmatchIntent, VisibilityIntent,
} from '../contracts/generated/gapp-api-v1.ts';
import { readSignInAnswer, type CodeStep, type SignInAnswer } from './sign-in-answers.ts';
import type { Answer, Asked, Path, Transport } from './transport.ts';

const SIGN_IN = '/_allauth/app/v1/';
/** What each of Glow's own reads answers with. Every one is the member's own. */
export type OwnData = {
  access: AccountAccess; completion: OwnCompletion; catalog: ProfileCatalog; consent: OnboardingEligibility; sensitive: OwnSensitiveConsent; age: OwnAgeState; birth: OwnBirthInput;
  profile: OwnProfile; fields: OwnProfileFields; limits: OwnChangeLimits; preferences: OwnPreferences; filters: OwnFilters; priorities: OwnPriorities; start: OwnStartingPoint; area: OwnArea; photos: MediaCollection;
};
export type OwnRoute = keyof OwnData;
/** Glow's own reads that the app sends, each with the one kind of data it answers with. */
export const OWN_ROUTES = {
  access: { path: '/api/v1/account/access', kind: 'account_access' },
  completion: { path: '/api/v1/profile/completion', kind: 'own_completion' },
  catalog: { path: '/api/v1/profile/catalog', kind: 'profile_catalog' },
  consent: { path: '/api/v1/consent', kind: 'onboarding' },
  sensitive: { path: '/api/v1/consent/sensitive', kind: 'sensitive_consent' },
  age: { path: '/api/v1/eligibility/adult', kind: 'own_age_state' },
  birth: { path: '/api/v1/birth-input', kind: 'birth_input' },
  profile: { path: '/api/v1/profile', kind: 'own_profile' },
  fields: { path: '/api/v1/profile/fields', kind: 'own_profile_fields' },
  limits: { path: '/api/v1/profile/change-limits', kind: 'own_change_limits' },
  preferences: { path: '/api/v1/profile/preferences', kind: 'own_preferences' },
  filters: { path: '/api/v1/profile/filters', kind: 'own_filters' },
  // They share the preferences' version with the "show me" sets and the filters (SV3-P, D7).
  priorities: { path: '/api/v1/profile/priorities', kind: 'own_priorities' },
  start: { path: '/api/v1/profile/starting-point', kind: 'own_starting_point' },
  area: { path: '/api/v1/profile/area', kind: 'own_area' },
  photos: { path: '/api/v1/media', kind: 'media_collection' },
} as const satisfies { [Route in OwnRoute]: { path: Path; kind: OwnData[Route]['kind'] } };

/** What each of the app's commands answers with, by its intent's own name; for a photo, by its action too. */
export type CommandData = {
  consent: OnboardingEligibility; sensitive_consent: OwnSensitiveConsent; adult_check: OwnAgeState; birth_input: OwnBirthInput; profile: OwnProfile; profile_field: OwnProfileFields;
  preferences: OwnPreferences; filters: OwnFilters; priorities: OwnPriorities; area: OwnArea; visibility: OwnProfile; request_upload: MediaUploadGrant; remove: MediaLifecycle; reorder: MediaCollection;
};
export type CommandName = keyof CommandData;
export const COMMANDS = {
  consent: { path: '/api/v1/consent', kind: 'onboarding' },
  sensitive_consent: { path: '/api/v1/consent/sensitive', kind: 'sensitive_consent' },
  adult_check: { path: '/api/v1/eligibility/adult', kind: 'own_age_state' },
  birth_input: { path: '/api/v1/birth-input', kind: 'birth_input' },
  profile: { path: '/api/v1/profile', kind: 'own_profile' },
  profile_field: { path: '/api/v1/profile/fields', kind: 'own_profile_fields' },
  preferences: { path: '/api/v1/profile/preferences', kind: 'own_preferences' },
  filters: { path: '/api/v1/profile/filters', kind: 'own_filters' },
  priorities: { path: '/api/v1/profile/priorities', kind: 'own_priorities' },
  area: { path: '/api/v1/profile/area', kind: 'own_area' },
  visibility: { path: '/api/v1/profile/visibility', kind: 'own_profile' },
  request_upload: { path: '/api/v1/media', kind: 'media_upload_grant' },
  remove: { path: '/api/v1/media', kind: 'media' },
  reorder: { path: '/api/v1/media', kind: 'media_collection' },
} as const satisfies { [Name in CommandName]: { path: Path; kind: CommandData[Name]['kind'] } };
/** Every intent that the app sends. Glow has others, whose screens are not built yet. */
export type OwnIntent = ConsentIntent | SensitiveConsentIntent | AdultCheckIntent | BirthInputIntent | ProfileIntent | ProfileFieldIntent | PreferencesIntent | FiltersIntent | PrioritiesIntent | AreaIntent | VisibilityIntent | MediaIntent;
export const commandName = (intent: OwnIntent): CommandName => intent.operation === 'media' ? intent.action : intent.operation;

/**
 * What the app asks about other people, and of them (AC3's brief, D2 and D4): each request with its method, its path and the one kind
 * of data that it is answered with. They are no part of the member's own store, so they have tables of their own.
 * A matched person's path ends in the match's ID and `/person` (`personPath`).
 */
export const PEOPLE_ROUTES = {
  page: { method: 'POST', path: '/api/v1/discovery/page', kind: 'person_card_page' },
  interaction: { method: 'POST', path: '/api/v1/discovery/interaction', kind: 'interaction' },
  person: { method: 'GET', path: '/api/v1/matches', kind: 'matched_person' },
} as const satisfies Routes<{ page: PersonCardPage; interaction: InteractionOutcome; person: MatchedPerson }>;
/** The member's matches and their conversations. */
export const CHAT_ROUTES = {
  matches: { method: 'GET', path: '/api/v1/chat/matches', kind: 'own_matches' },
  unmatch: { method: 'POST', path: '/api/v1/matches/unmatch', kind: 'match' },
  history: { method: 'POST', path: '/api/v1/chat/history', kind: 'message_page' },
  message: { method: 'POST', path: '/api/v1/chat/messages', kind: 'message' },
  read_cursor: { method: 'POST', path: '/api/v1/chat/read-cursor', kind: 'conversation' },
} as const satisfies Routes<{ matches: OwnMatches; unmatch: MatchProjection; history: MessagePage; message: MessageSubmission; read_cursor: ConversationSummary }>;
/** This installation's notification settings. Each goes out with the header that names the installation, and no other request does (D12). */
export const NOTIFICATION_ROUTES = {
  settings: { method: 'GET', path: '/api/v1/notifications', kind: 'notifications' },
  device: { method: 'POST', path: '/api/v1/notifications/device', kind: 'notifications' },
  save: { method: 'POST', path: '/api/v1/notifications/settings', kind: 'notifications' },
} as const satisfies Routes<{ settings: NotificationSettings; device: NotificationSettings; save: NotificationSettings }>;
type Routes<Data extends Record<string, { kind: string }>> = { [Name in keyof Data]: { method: 'GET' | 'POST'; path: Path; kind: Data[Name]['kind'] } };
export const INSTALLATION_HEADER = 'Glow-Installation-Id';
/** The form of every ID that goes into a path or a header: a UUID in small letters, and nothing that could end either. */
const IDENTIFIER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const isIdentifier = (value: unknown): value is string => typeof value === 'string' && IDENTIFIER.test(value);
/** The one path that holds an ID. It is the server's own (AC3-A), and the app puts none into an address of its own. */
export const personPath = (matchId: string): Path => `${PEOPLE_ROUTES.person.path}/${matchId}/person`;

export type Answered<Data> =
  | { kind: 'data'; data: Data }
  | { kind: 'unauthenticated' }
  | { kind: 'refused'; code: ApiError['code']; retryable: boolean }
  | { kind: 'fault' }
  | { kind: 'no_answer' };
export type OwnAnswer<Route extends OwnRoute> = Answered<OwnData[Route]>;
export type CommandAnswer = Answered<CommandData[CommandName]>;
type Of<Kind extends SignInAnswer['kind']> = Extract<SignInAnswer, { kind: Kind }>;
type Failed = Of<'fault' | 'no_answer'>;

/** An answer that this route does not give, however well formed, is a fault. */
function only<Kind extends SignInAnswer['kind']>(answer: SignInAnswer, ...kinds: Kind[]): Of<Kind> | Failed {
  return answer.kind === 'no_answer' || (kinds as string[]).includes(answer.kind) ? answer as Of<Kind> | Failed : { kind: 'fault' };
}
/** A step waits for its own kind of code and for no other. */
const step = <Known extends SignInAnswer>(answer: Known, expected: CodeStep): Known | Of<'fault'> => answer.kind === 'code_sent' && answer.step !== expected ? { kind: 'fault' } : answer;

/** Every request that the app makes, each with its answers. Nothing here is sent twice, stored or logged. */
export class GlowApi {
  readonly #transport: Transport;
  constructor(transport: Transport) { this.#transport = transport; }

  async #signIn(asked: Omit<Asked, 'path'> & { path: string }) {
    return readSignInAnswer(await this.#transport.send({ ...asked, path: `${SIGN_IN}${asked.path}` }));
  }

  async signUp(email: string, password: string) {
    return step(only(await this.#signIn({ method: 'POST', path: 'auth/signup', body: { email, password } }), 'code_sent', 'refused', 'limited'), 'verify_email');
  }
  async signIn(email: string, password: string) {
    return step(only(await this.#signIn({ method: 'POST', path: 'auth/login', body: { email, password } }), 'signed_in', 'code_sent', 'signed_out', 'refused', 'limited'), 'verify_email');
  }
  async confirmAddress(code: string, token: string) {
    return only(await this.#signIn({ method: 'POST', path: 'auth/email/verify', headers: { 'X-Session-Token': token }, body: { key: code } }), 'signed_in', 'signed_out', 'refused', 'over', 'limited');
  }
  async askRecovery(email: string) {
    return step(only(await this.#signIn({ method: 'POST', path: 'auth/password/request', body: { email } }), 'code_sent', 'refused', 'limited'), 'password_reset_by_code');
  }
  async checkRecovery(code: string, token: string) {
    return only(await this.#signIn({ method: 'GET', path: 'auth/password/reset', headers: { 'X-Session-Token': token, 'X-Password-Reset-Key': code } }), 'code_right', 'refused', 'over', 'limited');
  }
  async savePassword(code: string, password: string, token: string) {
    return only(await this.#signIn({ method: 'POST', path: 'auth/password/reset', headers: { 'X-Session-Token': token }, body: { key: code, password } }), 'signed_out', 'refused', 'over', 'limited');
  }
  /** `refused_bare`, a 400 that holds its status and nothing else, is the one answer that refuses a refresh token. */
  async refresh(token: string) {
    return only(await this.#signIn({ method: 'POST', path: 'tokens/refresh', body: { refresh_token: token } }), 'renewed', 'refused_bare');
  }
  /** Its answer says nothing sure: a 401 comes back whether it ended the session or the access token had run out. */
  async signOut(access: string) {
    return only(await this.#signIn({ method: 'DELETE', path: 'auth/session', headers: bearer(access) }), 'signed_out');
  }

  /** One of Glow's own reads, whose every answer the generated validators read. */
  async own<Route extends OwnRoute>(route: Route, access: string): Promise<OwnAnswer<Route>> {
    const { path, kind } = OWN_ROUTES[route];
    return readOwn<OwnData[Route]>(await this.#transport.send({ method: 'GET', path, headers: bearer(access) }), kind);
  }
  /** One command, with its intent as it is: whoever sends it again gives the same one, and so the same bytes. */
  async command(intent: OwnIntent, access: string): Promise<CommandAnswer> {
    const { path, kind } = COMMANDS[commandName(intent)];
    return readOwn<CommandData[CommandName]>(await this.#transport.send({ method: 'POST', path, headers: bearer(access), body: intent }), kind);
  }

  // -- Other people (AC3's brief, D2). An answer about something else than what was asked is a fault, however well formed. --

  /** A page of Recommended or of Explore: of the collection that was asked for, with no person twice. */
  page(request: PageRequest, access: string): Promise<Answered<PersonCardPage>> {
    return this.#other(PEOPLE_ROUTES.page, access, request, page => page.collection === request.collection && distinct(page.items.map(({ profile_id }) => profile_id)));
  }
  /** A like or a pass: its answer is about the person that it named. */
  interact(intent: InteractionIntent, access: string): Promise<Answered<InteractionOutcome>> {
    return this.#other(PEOPLE_ROUTES.interaction, access, intent, outcome => outcome.target_profile_id === intent.target_profile_id);
  }
  /** The other member of one of the member's own matches, while its conversation is open. */
  async person(matchId: string, access: string): Promise<Answered<MatchedPerson>> {
    if (!isIdentifier(matchId)) return { kind: 'fault' };
    return this.#other({ ...PEOPLE_ROUTES.person, path: personPath(matchId) }, access, undefined, person => person.match_id === matchId);
  }
  /** The member's one list of matches, each once. */
  matches(access: string): Promise<Answered<OwnMatches>> {
    return this.#other(CHAT_ROUTES.matches, access, undefined, list => distinct(list.matches.map(({ match_id }) => match_id)));
  }
  unmatch(intent: UnmatchIntent, access: string): Promise<Answered<MatchProjection>> {
    return this.#other(CHAT_ROUTES.unmatch, access, intent, match => match.match_id === intent.match_id);
  }
  /** A page of one conversation: of that match, with no message twice, since the app keys them by their IDs. */
  history(request: MessagePageRequest, access: string): Promise<Answered<MessagePage>> {
    return this.#other(CHAT_ROUTES.history, access, request, page => page.match_id === request.match_id && distinct(page.messages.map(({ submission_id }) => submission_id)));
  }
  /** Its answer names no match: the submission's ID is Glow's own, and new. */
  message(intent: MessageIntent, access: string): Promise<Answered<MessageSubmission>> {
    return this.#other(CHAT_ROUTES.message, access, intent, () => true);
  }
  readCursor(intent: ReadCursorIntent, access: string): Promise<Answered<ConversationSummary>> {
    return this.#other(CHAT_ROUTES.read_cursor, access, intent, summary => summary.match_id === intent.match_id);
  }
  /** The three of the notification settings, for the installation that the header names. One that is no ID goes into no header. */
  notifications(installation: string, access: string): Promise<Answered<NotificationSettings>> {
    return this.#installed(NOTIFICATION_ROUTES.settings, installation, access, undefined);
  }
  /** A registration is for the installation that sends it: the server refuses another one's, and so nothing goes out for one. */
  async device(installation: string, intent: DeviceIntent, access: string): Promise<Answered<NotificationSettings>> {
    return intent.device_id === installation ? this.#installed(NOTIFICATION_ROUTES.device, installation, access, intent) : { kind: 'fault' };
  }
  saveNotifications(installation: string, intent: NotificationIntent, access: string): Promise<Answered<NotificationSettings>> {
    return this.#installed(NOTIFICATION_ROUTES.save, installation, access, intent);
  }
  async #installed(route: Route<NotificationSettings>, installation: string, access: string, body: object | undefined): Promise<Answered<NotificationSettings>> {
    if (!isIdentifier(installation)) return { kind: 'fault' };
    return this.#other(route, access, body, () => true, { [INSTALLATION_HEADER]: installation });
  }
  async #other<Data extends { kind: string }>({ method, path, kind }: Route<Data>, access: string, body: object | undefined, about: (data: Data) => boolean, headers: Readonly<Record<string, string>> = {}): Promise<Answered<Data>> {
    const answer = readOwn<Data>(await this.#transport.send({ method, path, headers: { ...bearer(access), ...headers }, ...(body && { body }) }), kind);
    return answer.kind === 'data' && !about(answer.data) ? { kind: 'fault' } : answer;
  }
}
type Route<Data extends { kind: string }> = Readonly<{ method: 'GET' | 'POST'; path: Path; kind: Data['kind'] }>;
const distinct = (ids: readonly string[]): boolean => new Set(ids).size === ids.length;

const bearer = (access: string) => ({ Authorization: `Bearer ${access}` });

function readOwn<Data extends { kind: string }>(answer: Answer | null, kind: string): Answered<Data> {
  if (!answer) return { kind: 'no_answer' };
  try {
    if (answer.status === 200) {
      const { data } = parseAppResponse(answer.body);
      return data.kind === kind ? { kind: 'data', data: data as { kind: string } as Data } : { kind: 'fault' };
    }
    const { code, retryable } = parseApiError(answer.body);
    // The app acts on a refusal by itself, so its status and its code have to agree: 401 is `unauthenticated` alone, a 5xx
    // is `provider_unavailable` alone, and every other code comes with another 4xx (`tx.py`, `STATUS`; `glow_server/answers.py`).
    if ((answer.status === 401) !== (code === 'unauthenticated') || Math.trunc(answer.status / 100) !== (code === 'provider_unavailable' ? 5 : 4)) return { kind: 'fault' };
    return code === 'unauthenticated' ? { kind: 'unauthenticated' } : { kind: 'refused', code, retryable };
  } catch {
    return { kind: 'fault' };
  }
}
