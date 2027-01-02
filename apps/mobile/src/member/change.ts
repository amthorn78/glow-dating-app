import type { CommandData, CommandName, OwnIntent } from '../api/glow-api.ts';
import type { CategoryPriorities, DiscoveryCategory, MediaLifecycle } from '../contracts/generated/gapp-api-v1.ts';
import { CATEGORIES, FIELDS, hasWords, isPrivate, type Field, type Held, type Thing } from './held.ts';
import { anyOrder, heldSets, type Sets } from './show-me.ts';

type Consents = Readonly<{ decision: 'accepted' | 'withdrawn'; /** The version of the text that was shown, so that no other is ever accepted. */ policy_version: string }>;
/** What a person asks for. What they left alone is left out, and goes back as the server holds it. */
export type Change =
  | ({ do: 'consent' } & Consents)
  | ({ do: 'sensitive_consent' } & Consents)
  | Readonly<{ do: 'adult_check'; birth_date: string }>
  | Readonly<{ do: 'birth_input'; birth_date?: string; local_time?: string; time_precision?: 'known' | 'approximate'; place_label?: string }>
  /** What is left out goes as it is held when the command is made, and not as it was when the button was pressed: one command saves the name and the words, one an answer with own words and the switch, and one the ages and the distance. */
  | Readonly<{ do: 'profile'; display_name?: string; summary?: string }>
  | Readonly<{ do: 'profile_field'; field: Field; value_ids?: readonly string[]; own_words?: string | null; shown?: boolean }>
  | Readonly<{ do: 'preferences'; sets: Partial<Sets> }>
  | Readonly<{ do: 'filters'; minimum_age?: number; maximum_age?: number | null; distance_choice?: string }>
  /** All ten and the number one go as one set (AC3's brief, D9). A row that nobody touched is left out, and so is each of its two values: it goes as the server holds it when the command is made, also where that lies between two of the page's steps. So does the number one. */
  | Readonly<{ do: 'priorities'; number_one?: DiscoveryCategory; rows: Rows }>
  | Readonly<{ do: 'area'; area_id: string }>
  | Readonly<{ do: 'visibility'; action: 'pause' | 'resume' }>
  /** `selection` tells one chosen photo from another, and is not sent. */
  | Readonly<{ do: 'request_upload'; selection: string }>
  | Readonly<{ do: 'remove'; asset_id: string }>
  | Readonly<{ do: 'reorder'; ordered_asset_ids: readonly string[] }>;

/** What a person set of their priorities, each category by its name: how much it matters to them, and how much of it they would like, or null for no level. */
export type Rows = Readonly<Partial<Record<DiscoveryCategory, Readonly<{ importance?: number; level?: number | null }>>>>;
/** All ten as such a change sends them: what was touched as it was set, and everything else as the server holds it. Before anything is held a row has nothing to go by, and the server refuses the command whatever it says. */
export const theTen = ({ rows }: Change & { do: 'priorities' }, held: Held['priorities']): CategoryPriorities => Object.fromEntries(CATEGORIES.map(category => {
  const set = rows[category], now = held?.priorities[category];
  return [category, { importance: set?.importance ?? now?.importance ?? 0, level: set?.level !== undefined ? set.level : now?.level ?? null }];
})) as Record<DiscoveryCategory, CategoryPriorities[DiscoveryCategory]>;

const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';
/**
 * A command's key: the time and 24 random characters, so that no two starts of the app make the same one (C-14).
 * The server compares keys within one member and one kind of command, so it has to be unique and is no secret.
 */
export const newKey = (now: number, random: () => number = Math.random): string => `k${Math.trunc(now).toString(36)}-${Array.from({ length: 24 }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join('')}`;

export type Rule = Readonly<{
  /** What it is made from, or is looked at before it goes out: it has to be held before it can be sent, but for what `without` names. All of it is read again after `stale_version`. */
  needs: readonly Thing[];
  /** What of `needs` it can go out without. That is not asked for first and holds back nothing, a date under 18 and a consent that is taken back above all (DM-138). It is read again all the same. */
  without?: readonly Thing[];
  /** What the answer is. A grant is nothing that is kept. */
  answers: Thing | null;
  /** What else a success moves, and is read again. Where completion is among it, the change can move who sees the profile, and D3's rule holds after an answer that does not tell. */
  moves: readonly Thing[];
  /** Whether an answer of the right kind is about the right thing. */
  fits?: (data: CommandData[CommandName]) => boolean;
  intent: (held: Held, idempotency_key: string) => OwnIntent;
  /** Whether what a command holds of something that the person had left alone has changed since. Then the same change is another command. */
  old?: (intent: OwnIntent, held: Held) => boolean;
  /** What the person saw of it: of what one command saves together, only what they changed, but for a field, whose answer, own words and switch stand together (D5; D12). Null for a birth detail and a consent: those the app never sends again by itself. */
  saw: ((held: Held) => unknown) | null;
}>;
const PROFILE = ['profile', 'area'] as const, PREFERENCES = ['preferences', 'filters', 'start'] as const;
/** All that a photo is while Glow works on it is one thing to the person. */
const seenState = ({ asset_id, state }: MediaLifecycle) => [asset_id, state === 'quarantined' ? 'review_pending' : state];

/** The rule of each kind of change: its versions are the thing's own, as the server last gave it, or 0 where nothing is held yet. */
export function ruleFor(change: Change): Rule {
  switch (change.do) {
    case 'consent': case 'sensitive_consent': {
      const { do: operation, decision, policy_version } = change, thing = operation === 'consent' ? 'consent' : 'sensitive';
      // The read's version is already one ahead, so it is the one to send.
      return { needs: [thing, 'catalog'], without: ['catalog'], answers: thing, moves: operation === 'consent' ? ['completion', ...PROFILE] : ['fields', 'limits', ...PREFERENCES], saw: null,
        intent: (held, idempotency_key) => ({ operation, meta: { idempotency_key, expected_version: held[thing]?.version ?? 0 }, policy_version, decision }) };
    }
    case 'adult_check':
      return { needs: ['age', 'limits'], without: ['limits'], answers: 'age', moves: ['completion', 'birth', 'limits', ...PROFILE], saw: null,
        intent: ({ age }, idempotency_key) => ({ operation: 'adult_check', meta: { idempotency_key, expected_version: age?.version ?? 0 }, birth_date: change.birth_date }) };
    case 'birth_input':
      return { needs: ['age', 'birth', 'limits'], without: ['limits'], answers: 'birth', moves: ['completion', 'age', 'limits', ...PROFILE], saw: null,
        // The details' version does not move with the age state's date, so the server would take the older date, as a correction (D10).
        old: (intent, { age }) => intent.operation === 'birth_input' && !!age?.birth_date && intent.input.birth_date !== age.birth_date,
        intent: ({ age, birth }, idempotency_key) => {
          const place = oneForm(change.place_label ?? ''), local_time = change.local_time ?? birth?.input.local_time ?? null;
          return { operation: 'birth_input', meta: { idempotency_key, expected_version: birth?.version ?? 0 }, input: {
            // The date is the age state's: the details keep an old one while they are `missing`.
            birth_date: change.birth_date ?? age?.birth_date ?? '',
            local_time, time_precision: local_time === null ? 'unknown' : change.time_precision ?? birth?.input.time_precision ?? 'known',
            place_label: birth && (change.place_label === undefined || place === oneForm(birth.input.place_label)) ? birth.input.place_label : place,
            timezone_name: birth?.input.timezone_name ?? null, timezone_provenance: birth?.input.timezone_provenance ?? null,
          } };
        } };
    case 'profile':
      return { needs: ['profile'], answers: 'profile', moves: ['completion', 'fields', 'area', ...PREFERENCES], saw: ({ profile }) => profile && [change.display_name !== undefined && profile.display_name, change.summary !== undefined && profile.summary],
        intent: ({ profile }, idempotency_key) => ({ operation: 'profile', meta: { idempotency_key, expected_version: profile?.version ?? 0 }, display_name: change.display_name ?? profile?.display_name ?? '', summary: change.summary ?? profile?.summary ?? '' }) };
    case 'profile_field': {
      const { field } = change, limited = field !== 'looking_for';
      return { needs: ['fields', 'catalog', 'limits', ...(isPrivate(field) ? ['sensitive'] as const : [])], without: isPrivate(field) ? ['limits', 'sensitive'] : ['limits'], answers: 'fields', moves: ['completion', 'limits', ...PROFILE, ...(limited ? [] : PREFERENCES)],
        saw: ({ fields, catalog, limits, sensitive }) => [fields && { ...fields[field], version: 0 }, catalog?.[field], limited ? limits?.[field] : catalog?.looking_for_answers, isPrivate(field) && [sensitive?.state, sensitive?.policy_version]],
        intent: ({ fields, catalog }, idempotency_key) => ({ operation: 'profile_field', meta: { idempotency_key, expected_version: fields?.[field].version ?? 0 }, policy_version: catalog?.policy_version ?? '', field,
          value_ids: [...change.value_ids ?? fields?.[field].value_ids ?? []] as [string, ...string[]], own_words: !hasWords(field) ? null : change.own_words !== undefined ? change.own_words : fields?.[field].own_words ?? null, shown: !limited || (change.shown ?? fields?.[field].shown ?? false) }) };
    }
    case 'preferences': {
      const chosen = FIELDS.filter(field => change.sets[field]);
      return { needs: ['preferences', 'catalog', 'fields', 'sensitive'], answers: 'preferences', moves: ['filters', 'start'],
        saw: held => chosen.map(field => [anyOrder(heldSets(held)?.[field] ?? []), held.catalog?.[field], isPrivate(field) && [held.sensitive?.state, held.sensitive?.policy_version]]),
        // All four go, and each that the person did not touch goes back exactly as the server gave it.
        intent: ({ preferences, catalog }, idempotency_key) => ({ operation: 'preferences', meta: { idempotency_key, expected_version: preferences?.version ?? 0 }, policy_version: catalog?.policy_version ?? '',
          selections: (preferences?.selections ?? []).map(({ dimension, accepted_option_ids }) => ({ dimension, accepted_option_ids: [...(change.sets[dimension as Field] ?? accepted_option_ids)] })) }) };
    }
    case 'filters':
      // A distance that is no longer offered would have every save refused, also one of the ages. The catalog's own takes its place.
      return { needs: ['filters', 'catalog'], answers: 'filters', moves: ['preferences', 'start'],
        saw: ({ filters, catalog }) => [filters && [change.minimum_age !== undefined && filters.minimum_age, change.maximum_age !== undefined && filters.maximum_age, change.distance_choice !== undefined && filters.distance_choice], catalog?.age_range, catalog?.location.distance_choices],
        intent: ({ filters, catalog }, idempotency_key) => ({ operation: 'filters', meta: { idempotency_key, expected_version: filters?.version ?? 0 }, policy_version: catalog?.policy_version ?? '',
          minimum_age: change.minimum_age ?? filters?.minimum_age ?? 18, maximum_age: change.maximum_age !== undefined ? change.maximum_age : filters?.maximum_age ?? null, distance_choice: change.distance_choice ?? (catalog?.location.distance_choices.some(({ id }) => id === filters?.distance_choice) ? filters!.distance_choice : catalog?.location.default_distance ?? '') }) };
    case 'priorities': {
      const touched = (Object.keys(change.rows) as DiscoveryCategory[]).sort();
      // The version is the preferences' own, which the "show me" sets and the filters share (SV3-P, D7): so those are read again after it. The app never sends the set that clears them.
      return { needs: ['priorities'], answers: 'priorities', moves: PREFERENCES,
        saw: ({ priorities }) => priorities && [touched.map(category => [category, change.rows[category]!.importance !== undefined && priorities.priorities[category].importance, change.rows[category]!.level !== undefined && priorities.priorities[category].level]), change.number_one !== undefined && priorities.number_one],
        intent: ({ priorities }, idempotency_key) => ({ operation: 'priorities', meta: { idempotency_key, expected_version: priorities?.version ?? 0 }, number_one: change.number_one ?? priorities?.number_one ?? null, priorities: theTen(change, priorities) }) };
    }
    case 'area':
      return { needs: ['area'], answers: 'area', moves: ['completion', 'profile'], saw: ({ area }) => area && area.area_id,
        intent: ({ area }, idempotency_key) => ({ operation: 'area', meta: { idempotency_key, expected_version: area?.version ?? 0 }, area_id: change.area_id }) };
    case 'visibility':
      return { needs: ['profile'], answers: 'profile', moves: ['completion', 'area'], saw: ({ profile }) => profile && profile.visibility,
        intent: ({ profile }, idempotency_key) => ({ operation: 'visibility', meta: { idempotency_key, expected_version: profile?.version ?? 0 }, action: change.action }) };
    case 'request_upload':
      return { needs: ['photos'], answers: null, moves: ['photos'], saw: ({ photos }) => photos?.items.filter(({ state }) => state !== 'removal_pending').map(({ asset_id }) => asset_id),
        intent: ({ photos }, idempotency_key) => ({ operation: 'media', meta: { idempotency_key, expected_version: photos?.version ?? 0 }, asset_id: null, action: 'request_upload', ordered_asset_ids: [] }) };
    case 'remove': {
      const { asset_id } = change, photo = ({ photos }: Held) => photos?.items.find(item => item.asset_id === asset_id);
      // A removal goes by the photo's own version, and every other thing of the photos by the collection's.
      return { needs: ['photos'], answers: null, moves: ['photos', 'completion', ...PROFILE], fits: data => data.kind === 'media' && data.asset_id === asset_id, saw: held => { const found = photo(held); return found && seenState(found); },
        intent: (held, idempotency_key) => ({ operation: 'media', meta: { idempotency_key, expected_version: photo(held)?.version ?? 0 }, asset_id, action: 'remove', ordered_asset_ids: [] }) };
    }
    case 'reorder':
      return { needs: ['photos'], answers: 'photos', moves: PROFILE, saw: ({ photos }) => photos?.items.filter(({ state }) => state === 'approved').map(({ asset_id }) => asset_id),
        intent: ({ photos }, idempotency_key) => ({ operation: 'media', meta: { idempotency_key, expected_version: photos?.version ?? 0 }, asset_id: null, action: 'reorder', ordered_asset_ids: [...change.ordered_asset_ids] }) };
  }
}
const alike = (one: readonly string[], two: readonly string[]) => [...one].sort().join('\n') === [...two].sort().join('\n');
/** Whether an answer still holds what its command asked for, as the server means it. */
export function stands(intent: OwnIntent, data: CommandData[CommandName]): boolean {
  switch (intent.operation) {
    case 'consent': case 'sensitive_consent': return 'state' in data && data.state === intent.decision && (intent.decision === 'withdrawn' || ('policy_version' in data && data.policy_version === intent.policy_version));
    case 'adult_check': return data.kind === 'own_age_state' && data.birth_date === intent.birth_date;
    case 'birth_input': return data.kind === 'birth_input' && data.resolution !== 'missing' && (Object.keys(intent.input) as (keyof typeof intent.input)[]).every(name => data.input[name] === intent.input[name]);
    case 'profile': return data.kind === 'own_profile' && data.display_name === intent.display_name && data.summary === intent.summary;
    // The first answer to "looking for" starts the member's priorities (`operations.py`, `_start_preferences`), so their order is part of it.
    case 'profile_field': return data.kind === 'own_profile_fields' && (intent.field === 'looking_for' ? data.looking_for.value_ids.join('\n') === intent.value_ids.join('\n') : alike(data[intent.field].value_ids, intent.value_ids)) && data[intent.field].own_words === intent.own_words && data[intent.field].shown === intent.shown;
    case 'preferences': return data.kind === 'own_preferences' && intent.selections.every(({ dimension, accepted_option_ids }) => alike(accepted_option_ids, data.selections.find(held => held.dimension === dimension)?.accepted_option_ids ?? []));
    case 'filters': return data.kind === 'own_filters' && data.minimum_age === intent.minimum_age && data.maximum_age === intent.maximum_age && data.distance_choice === intent.distance_choice;
    // All ten and the number one, as they were asked for. The app sends no set that clears them (AC3's brief, D9).
    case 'priorities': { const { priorities, number_one } = intent; return data.kind === 'own_priorities' && priorities !== null && data.number_one === number_one && (Object.keys(priorities) as (keyof typeof priorities)[]).every(category => data.priorities[category].importance === priorities[category].importance && data.priorities[category].level === priorities[category].level); }
    case 'area': return data.kind === 'own_area' && data.area_id === intent.area_id;
    case 'visibility': return data.kind === 'own_profile' && data.visibility === (intent.action === 'pause' ? 'paused' : 'visible');
    case 'media':
      if (data.kind === 'media') return data.state === 'removal_pending' || data.state === 'removed';
      // The server takes an order of exactly the approved photos, and of no other.
      return data.kind !== 'media_collection' || data.items.filter(({ state }) => state === 'approved').map(({ asset_id }) => asset_id).join() === intent.ordered_asset_ids.join();
  }
}
/** One place has one form always: another one is another text to the server, and would take the one correction (D10). */
const oneForm = (place: string) => place.normalize('NFC').trim();
/** The kinds of command that a page of sign-up can have settled, each by its place among them (`slotOf`). */
export type Slot = Field | Exclude<Change['do'], 'profile_field' | 'request_upload'>;
/** Which of a member's commands a new one takes the place of. Each chosen photo has a place of its own: another one is no other word on the first. */
export const slotOf = (change: Change): string => change.do === 'profile_field' ? change.field : change.do === 'request_upload' ? `${change.do} ${change.selection}` : change.do;
/** What makes two changes the same one: the same fields, in whatever order they come. The order inside a list counts. */
export const textOf = (change: Change): string => JSON.stringify(change, (_, value: unknown) => typeof value === 'object' && value !== null && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([one], [two]) => one < two ? -1 : 1)) : value);
