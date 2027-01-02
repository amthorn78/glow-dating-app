/** A stand-in for Glow's own routes, for the store's tests alone. No screen and no root imports this module. */
import { ANSWERS, settle, world, type Held as Session, type Reply, type Request } from '../account/testing.ts';
import type { OwnIntent } from '../api/glow-api.ts';
import { GRANT_HEADER, UPLOAD_PATH } from '../api/upload.ts';
import type { CategoryPriorities, DiscoveryCategory, MediaLifecycle, OwnBirthInput, OwnChangeLimit, OwnCompletion, OwnFieldValue, OwnProfile, ProfileCatalog } from '../contracts/generated/gapp-api-v1.ts';
import { syntheticSelection } from '../media/policy.ts';
import { ALL, FIELDS, NOT_STATED, PRIVATE_FIELDS, ROMANCE, type Field } from './held.ts';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const values = (...ids: string[]) => ids.map(id => ({ id, label: `Label of ${id}` }));
export const CATEGORIES = ['harmony', 'heat', 'communication', 'alignment', 'comfort', 'consistency', 'expansion', 'creativity', 'drive', 'balance'] as const satisfies readonly DiscoveryCategory[];
const ten = Object.fromEntries(CATEGORIES.map(name => [name, { importance: 50, level: null }])) as unknown as ProfileCatalog['looking_for_answers'][number]['priorities'];
/** The launch lists, shortened. */
export const catalog = (): ProfileCatalog => ({
  kind: 'profile_catalog', policy_version: 'catalog-1',
  gender: { values: values('woman', 'man', 'non-binary'), retired_values: [], pick_limit: 1, narrowable: true },
  orientation: { values: values('straight', 'bisexual', 'queer'), retired_values: [], pick_limit: 1, narrowable: true },
  looking_for: { values: values(ROMANCE, 'friendship', 'long-term', 'casual'), retired_values: values('new-friends'), pick_limit: null, narrowable: true },
  relationship_status: { values: values('single', 'separated-or-divorcing'), retired_values: [], pick_limit: 1, narrowable: true },
  age_range: { default_minimum: 18, default_maximum: null, direction: 'both_ways' },
  location: { chosen_area: true, approximate_location: true, distance_choices: [{ id: 'anywhere', label: 'Anywhere' }], default_distance: 'anywhere' },
  consents: { onboarding: { policy_version: 'consent.onboarding.v1', text: 'The text.' }, sensitive_profile: { policy_version: 'consent.sensitive_profile.v1', text: 'Its text.' } },
  looking_for_answers: [{ id: ROMANCE, finer_ids: ['long-term', 'casual'], number_one: 'harmony', priorities: ten }, { id: 'friendship', finer_ids: [], number_one: 'comfort', priorities: ten }],
});
/** What a save of the birth details on the date held is, by the state of the details held: with the same six again, and with others (`change_limits.py`, `ON_THE_DATE_HELD`). */
export const ON_THE_DATE_HELD: Record<OwnBirthInput['resolution'], readonly ['unchanged' | 'free', 'correction' | 'free']> = {
  pending: ['unchanged', 'correction'], resolved: ['unchanged', 'correction'], missing: ['free', 'free'], unavailable: ['free', 'free'], ambiguous: ['unchanged', 'free'], unsupported: ['unchanged', 'free'],
};
type Consent = { version: number; state: 'accepted' | 'withdrawn'; policy_version: string } | null;
type Refusal = { status: number; code: string };
const refuse = (status: number, code: string): Refusal => ({ status, code });

/** One member as the server holds them: enough of its rules for what the client turns on. The run against the real one is `journey/member.test.ts`. */
export class Account {
  profile: Omit<OwnProfile, 'media_ids'> | null = null;
  consent: Consent = null; sensitive: Consent = null;
  age = { version: 1, birth_date: null as string | null };
  birth: Omit<OwnBirthInput, 'kind' | 'mapping_version'> | null = null;
  fields: Partial<Record<Field, OwnFieldValue>> = {};
  sets: Record<Field, string[]> = { gender: [ALL], orientation: [ALL], looking_for: [ALL], relationship_status: [ALL] };
  preferences = { version: 1, saved: false, follows: false, minimum_age: 18, maximum_age: null as number | null, distance_choice: 'anywhere' };
  limits: Record<'gender' | 'orientation' | 'relationship_status', OwnChangeLimit> = { gender: { changes_left: 2, next_change_at: null }, orientation: { changes_left: 2, next_change_at: null }, relationship_status: { changes_left: 2, next_change_at: null } };
  corrections = 1;
  /** The member's own ten and their number one, or null while they hold none; and how many changes of them count today (`operations.py`, `set_priorities`). */
  priorities: { ten: CategoryPriorities; number_one: DiscoveryCategory } | null = null;
  priorityChanges = 0;
  area: string | null = null;
  photos: MediaLifecycle[] = [];
  /** Of every photo that ever was. */
  moves = 0;
  grants = new Map<string, string>();
  done = new Map<string, { text: string; asset?: string }>();
  /** Commands that took effect, by their names. */
  applied: string[] = [];

  missing(offered: ProfileCatalog): OwnCompletion['missing'] {
    const lacks: [OwnCompletion['missing'][number], boolean][] = [
      ['consent', this.consent?.state !== 'accepted' || this.consent.policy_version !== offered.consents.onboarding.policy_version], ['adult_check', !this.age.birth_date],
      ['profile_fields', !this.profile || !this.fields.gender || !this.fields.looking_for], ['area', !this.area], ['photo', !this.photos.some(({ state }) => state === 'approved')], ['chart', this.birth?.resolution !== 'resolved']];
    return lacks.filter(([, is]) => is).map(([name]) => name);
  }
  /** The server's own step after each write, and after its worker's. */
  recompute(offered: ProfileCatalog) {
    const missing = this.missing(offered).length > 0, { profile } = this;
    if (profile && ((profile.visibility === 'incomplete' && !missing) || (profile.visibility === 'visible' && missing))) { profile.visibility = missing ? 'incomplete' : 'visible'; profile.version += 1; }
  }
}

export class PlayGlow {
  readonly accounts = new Map<string, Account>();
  catalog = catalog();
  /** The setting that the priorities go by (`discovery.priorities`): how many changes a day, the importance that each category starts with, and whether the order and the zero rule are on. */
  priorities = { changes_a_day: 10, starting_importance: 50, ranking: true, zero_rule: true };
  readonly today = '2026-12-27';
  #made = 0;
  of(address = 'someone@example.invalid'): Account { const found = this.accounts.get(address) ?? new Account(); this.accounts.set(address, found); return found; }
  /** Another member, who signed up elsewhere, and whose profile shows. */
  settled(address: string, display_name = 'Somebody Else'): Account {
    const account = this.of(address), value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false });
    account.consent = { version: 1, state: 'accepted', policy_version: this.catalog.consents.onboarding.policy_version };
    account.age = { version: 2, birth_date: '1988-08-08' };
    account.birth = { input_id: uuid(901), version: 1, resolution: 'resolved', input: { birth_date: '1988-08-08', local_time: '01:02:03', time_precision: 'known', place_label: 'Their Place', timezone_name: null, timezone_provenance: null } };
    account.fields = { gender: value('man'), looking_for: value('friendship') }; account.area = '10100';
    account.photos = [{ kind: 'media', asset_id: uuid(++this.#made), version: 4, state: 'approved', approved_delivery_ref: 'delivery-theirs' }]; account.moves = 4;
    account.preferences.version = 3; account.preferences.saved = true;
    account.profile = { kind: 'own_profile', profile_id: uuid(801), version: 7, display_name, summary: 'Their words.', visibility: 'incomplete' };
    account.recompute(this.catalog);
    return account;
  }
  /** What the worker does by itself: the chart, and each photo that is there. */
  work(address?: string, photo: 'approved' | 'rejected' = 'approved') {
    const account = this.of(address);
    if (account.birth?.resolution === 'pending') account.birth.resolution = 'resolved';
    for (const each of account.photos) if (each.state === 'quarantined') { Object.assign(each, { state: photo, version: each.version + 2, approved_delivery_ref: photo === 'approved' ? `delivery-${each.asset_id}` : null }); account.moves += 2; }
    account.recompute(this.catalog);
  }

  readonly own = ({ path, method, headers, body, init }: Request, session: Session | undefined): Reply | undefined => {
    if (path === UPLOAD_PATH) return this.#door(method, headers, init);
    if (!session) return ANSWERS.error(401, 'unauthenticated');
    const account = this.of(session.address), data = method === 'GET' ? this.#read(account, path) : this.#command(account, body as unknown as OwnIntent);
    return 'status' in data ? ANSWERS.error(data.status, data.code, data.code === 'provider_unavailable') : { status: 200, body: { contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', data } };
  };
  #door(method: string, headers: Record<string, string>, init: RequestInit): Reply {
    const asset = this.#granted(headers[GRANT_HEADER]);
    if (method !== 'PUT' || headers.Authorization || !(init.body instanceof Uint8Array) || !asset) return { status: 403, body: null };
    asset.photo.state = 'quarantined'; asset.photo.version += 1; asset.account.moves += 1;
    return { status: 200, body: null };
  }
  #granted(reference: string | undefined) {
    for (const account of this.accounts.values()) for (const [asset, grant] of account.grants) if (grant === reference) { const photo = account.photos.find(each => each.asset_id === asset && each.state === 'upload_pending'); if (photo) return { account, photo }; }
    return null;
  }

  /** Whether a value that is held is offered to nobody anew: it is asked for again, and to replace it is free (`contract.py`, `own_field`; `change_limits.py`, `left`). */
  #retired(account: Account, field: Field): boolean { return !!account.fields[field]?.value_ids.some(value => this.catalog[field].retired_values.some(({ id }) => id === value)); }

  /** The first main answer among these: the one whose starting points a member has while they have set none of their own (`profile_fields.py`, `main_answers`). */
  #first(answers: readonly string[] = []): string | null { return answers.find(value => this.catalog.looking_for_answers.some(({ id }) => id === value)) ?? null; }
  /** The ten that a member holds: their own, or those that their first main answer starts with, or, before any answer, the starting importance for each and no number one. */
  #ten(account: Account): { ten: CategoryPriorities; number_one: DiscoveryCategory | null } {
    const start = this.catalog.looking_for_answers.find(({ id }) => id === this.#first(account.fields.looking_for?.value_ids));
    return account.priorities ?? (start ? { ten: start.priorities, number_one: start.number_one } : { ten: Object.fromEntries(CATEGORIES.map(name => [name, { importance: this.priorities.starting_importance, level: null }])) as unknown as CategoryPriorities, number_one: null });
  }

  #read(account: Account, path: string): { kind: string } | Refusal {
    const { catalog: offered } = this, { profile, preferences } = account, missing = account.missing(offered);
    const read = (latest: Consent) => ({ version: (latest?.version ?? 0) + 1, policy_version: latest?.policy_version ?? null });
    const held: Record<string, () => { kind: string } | null> = {
      'profile/completion': () => ({ kind: 'own_completion', visibility: profile?.visibility ?? 'incomplete', missing }),
      'profile/catalog': () => offered,
      consent: () => ({ kind: 'onboarding', ...read(account.consent), state: account.consent?.state ?? 'required', requirements: [] }),
      'consent/sensitive': () => ({ kind: 'sensitive_consent', ...read(account.sensitive), state: account.sensitive?.state ?? 'not_given' }),
      'eligibility/adult': () => ({ kind: 'own_age_state', version: account.age.version, state: account.age.birth_date ? 'self_declared_adult' : 'unknown', birth_date: account.age.birth_date }),
      'birth-input': () => account.birth && { kind: 'birth_input', ...account.birth, mapping_version: account.birth.resolution === 'resolved' ? 1 : null },
      profile: () => profile && { ...profile, media_ids: account.photos.filter(({ state }) => state === 'approved').map(({ asset_id }) => asset_id) },
      'profile/fields': () => profile && { kind: 'own_profile_fields', policy_version: offered.policy_version, ...Object.fromEntries(FIELDS.map(field => [field, { ...(this.#retired(account, field) ? { ...account.fields[field]!, choose_again: true } : account.fields[field] ?? { version: 0, value_ids: field === 'orientation' || field === 'relationship_status' ? [NOT_STATED] : [], own_words: null, shown: field === 'looking_for', choose_again: false }) }])) },
      'profile/change-limits': () => ({ kind: 'own_change_limits', ...Object.fromEntries((['gender', 'orientation', 'relationship_status'] as const).map(field => [field, this.#retired(account, field) && account.limits[field].changes_left === 0 ? { changes_left: 1, next_change_at: null } : { ...account.limits[field] }])), birth_date: { corrections_left: account.corrections } }),
      'profile/preferences': () => profile && { kind: 'own_preferences', version: preferences.version, policy_version: offered.policy_version, selections: FIELDS.map(dimension => ({ dimension, accepted_option_ids: [...account.sets[dimension]] })) },
      'profile/filters': () => profile && { kind: 'own_filters', version: preferences.version, policy_version: offered.policy_version, minimum_age: preferences.minimum_age, maximum_age: preferences.maximum_age, distance_choice: preferences.distance_choice },
      // Whoever holds none has the starting importance and no level for each, and no number one (`contract.py`, `own_priorities`).
      'profile/priorities': () => profile && { kind: 'own_priorities', version: preferences.version, number_one: this.#ten(account).number_one, priorities: structuredClone(this.#ten(account).ten),
        changes: account.priorityChanges < this.priorities.changes_a_day ? { changes_left: this.priorities.changes_a_day - account.priorityChanges, next_change_at: null } : { changes_left: 0, next_change_at: '2026-12-28T00:00:00Z' }, ranking: this.priorities.ranking, zero_rule: this.priorities.zero_rule },
      'profile/starting-point': () => profile && { kind: 'own_starting_point', version: preferences.version, show_me_saved: preferences.saved, looking_for_follows: preferences.follows, priorities_from: account.priorities ? null : this.#first(account.fields.looking_for?.value_ids) },
      'profile/area': () => profile && { kind: 'own_area', version: profile.version, area_id: account.area, area_name: account.area && `Area ${account.area}` },
      media: () => ({ kind: 'media_collection', version: 1 + account.moves, items: structuredClone(account.photos.filter(({ state }) => state !== 'removed')) }),
    };
    return held[path.replace('/api/v1/', '')]?.() ?? refuse(404, 'not_found');
  }

  #command(account: Account, intent: OwnIntent): { kind: string } | Refusal {
    const { idempotency_key, expected_version } = intent.meta, name = intent.operation === 'media' ? intent.action : intent.operation, slot = `${intent.operation === 'profile_field' ? intent.field : intent.operation} ${idempotency_key}`;
    const text = JSON.stringify({ ...intent, meta: { expected_version } }), before = account.done.get(slot), answer = () => this.#read(account, ({ consent: 'consent', sensitive_consent: 'consent/sensitive', adult_check: 'eligibility/adult', birth_input: 'birth-input', profile: 'profile', profile_field: 'profile/fields', preferences: 'profile/preferences', filters: 'profile/filters', priorities: 'profile/priorities', area: 'profile/area', visibility: 'profile', media: 'media' } as const)[intent.operation].replace(/^/, '/api/v1/'));
    const of = (asset: string) => account.photos.find(({ asset_id }) => asset_id === asset)!, grant = (asset: string) => ({ kind: 'media_upload_grant', asset_id: asset, grant_ref: account.grants.get(asset)!, expires_at: '2026-12-27T00:01:00Z' });
    if (before) return before.text !== text ? refuse(409, 'idempotency_conflict') : name === 'request_upload' ? grant(before.asset!) : name === 'remove' ? { ...of(before.asset!) } : answer();
    const { profile, preferences } = account, stale = refuse(409, 'stale_version'), offered = this.catalog;
    const born = intent.operation === 'adult_check' ? intent.birth_date : intent.operation === 'birth_input' ? intent.input.birth_date : null;
    let asset: string | undefined, done: { kind: string } | Refusal | undefined;
    if (born !== null) {
      if (intent.operation === 'birth_input' && !account.age.birth_date) return refuse(403, 'forbidden');
      if (!/^\d{4}-\d\d-\d\d$/.test(born) || born > this.today) return refuse(400, 'invalid_request');
      if (born > `${Number(this.today.slice(0, 4)) - 18}${this.today.slice(4)}`) {
        if (account.age.birth_date) { account.age = { version: account.age.version + 1, birth_date: null }; if (account.birth) account.birth.resolution = 'missing'; account.recompute(offered); }
        return refuse(403, 'forbidden');
      }
    }
    if (['preferences', 'filters', 'priorities', 'area', 'visibility', 'profile_field'].includes(intent.operation) && !profile) return refuse(404, 'not_found');
    if ('policy_version' in intent && !['consent', 'sensitive_consent'].includes(intent.operation) && intent.policy_version !== offered.policy_version) return stale;
    const sensitiveHolds = account.sensitive?.state === 'accepted' && account.sensitive.policy_version === offered.consents.sensitive_profile.policy_version;
    switch (intent.operation) {
      case 'consent': case 'sensitive_consent': {
        const thing = intent.operation === 'consent' ? 'consent' : 'sensitive', now = account[thing], current = offered.consents[thing === 'consent' ? 'onboarding' : 'sensitive_profile'].policy_version;
        if (expected_version !== (now?.version ?? 0) + 1 || (intent.decision === 'accepted' && intent.policy_version !== current)) return stale;
        account[thing] = { version: expected_version, state: intent.decision, policy_version: intent.policy_version };
        if (thing === 'sensitive' && intent.decision === 'withdrawn') { for (const field of PRIVATE_FIELDS) { account.sets[field] = [ALL]; const held = account.fields[field]; if (held) account.fields[field] = { ...held, version: held.version + 1, value_ids: [NOT_STATED], own_words: null, shown: false }; } preferences.version += 1; }
        break;
      }
      case 'adult_check':
        if (expected_version !== account.age.version) return stale;
        if (account.age.version > 1 && account.age.birth_date !== intent.birth_date) { if (account.corrections === 0) return refuse(429, 'rate_limited'); account.corrections -= 1; if (account.birth) account.birth.resolution = 'missing'; }
        account.age = { version: account.age.version + 1, birth_date: intent.birth_date };
        break;
      case 'birth_input': {
        // An older text is no consent (`requirements.py`, `onboarding_current`).
        if (account.consent?.state !== 'accepted' || account.consent.policy_version !== offered.consents.onboarding.policy_version) return refuse(403, 'forbidden');
        if (expected_version !== (account.birth?.version ?? 0)) return stale;
        const { input } = intent, { birth } = account, moved = input.birth_date !== account.age.birth_date;
        if (input.local_time === null || !input.place_label.trim()) return refuse(400, 'invalid_request');
        // Another date than the age state's takes a correction and becomes it, whatever the details held (`change_limits.py`, `birth_save`).
        const same = !!birth && (Object.keys(input) as (keyof typeof input)[]).every(name => input[name] === birth.input[name]), save = moved ? 'correction' : birth ? ON_THE_DATE_HELD[birth.resolution][same ? 0 : 1] : 'free';
        // The same command again is known, and nothing of it took effect.
        if (save === 'unchanged') { account.recompute(offered); account.done.set(slot, { text }); return answer(); }
        if (save === 'correction') { if (account.corrections === 0) return refuse(429, 'rate_limited'); account.corrections -= 1; }
        if (moved) account.age = { version: account.age.version + 1, birth_date: input.birth_date };
        account.birth = { input_id: uuid(900), version: expected_version + 1, input: { ...input }, resolution: 'pending' };
        break;
      }
      case 'profile':
        if (expected_version !== (profile?.version ?? 0)) return stale;
        if (!intent.display_name.trim()) return refuse(400, 'invalid_request');
        account.profile = { kind: 'own_profile', profile_id: uuid(800), visibility: 'incomplete', ...profile, version: expected_version + 1, display_name: intent.display_name, summary: intent.summary };
        break;
      case 'profile_field': {
        const { field, value_ids, own_words, shown } = intent, held = account.fields[field], { values: live, pick_limit } = offered[field], optional = field === 'orientation' || field === 'relationship_status';
        // By its own form: what the server refuses before it looks at anything (`contract.py`, `_profile_field_intent`; `profile_fields.py`, `text_ok`).
        if (value_ids.length === 0 || new Set(value_ids).size !== value_ids.length || (own_words !== null && (field === 'looking_for' || field === 'relationship_status' || !own_words.trim() || [...own_words].length > 40)) || (field === 'looking_for' && !shown)) return refuse(400, 'invalid_request');
        if (expected_version !== (held?.version ?? 0)) return stale;
        // "Not stated" stands alone, and only where a question can be left open; then the number of choices and the list, and for "looking for" a main answer, and beside each finer one its own (`profile_fields.py`, `own_value_refusal`, `answer_refusal`).
        if (!(optional && value_ids.join() === NOT_STATED) && ((pick_limit !== null && value_ids.length > pick_limit) || value_ids.some(value => !live.some(({ id }) => id === value)))) return refuse(400, 'invalid_request');
        if (field === 'looking_for') { const mains = offered.looking_for_answers.filter(({ id }) => (value_ids as readonly string[]).includes(id)); if (mains.length === 0 || value_ids.some(value => !mains.some(({ id, finer_ids }) => id === value || finer_ids.includes(value)))) return refuse(400, 'invalid_request'); }
        if (optional && !sensitiveHolds) return refuse(403, 'forbidden');
        if (field !== 'looking_for' && held && held.value_ids.join() !== value_ids.join() && !this.#retired(account, field)) {
          const { changes_left } = account.limits[field];
          if (changes_left === 0) return refuse(429, 'rate_limited');
          account.limits[field] = { changes_left: changes_left - 1, next_change_at: changes_left === 1 ? '2027-01-26T10:00:00Z' : null };
        }
        account.fields[field] = { version: (held?.version ?? 0) + 1, value_ids: [...value_ids], own_words, shown, choose_again: false };
        if (field === 'looking_for') {
          // Each of the two by its own rule, and one step for both, or none where neither moved (`operations.py`, `_start_preferences`): the set while it goes with the answers, and not for the same answers in another order; the priorities while they are not the member's own, where another main answer comes first.
          const setMoves = (held ? preferences.follows : !preferences.saved) && [...account.sets.looking_for].sort().join() !== [...value_ids].sort().join(), tenMove = !account.priorities && (!held || this.#first(held.value_ids) !== this.#first(value_ids));
          if (setMoves) { account.sets.looking_for = [...value_ids]; preferences.follows = true; }
          if (setMoves || tenMove) preferences.version += 1;
        }
        break;
      }
      case 'preferences': {
        if (expected_version !== preferences.version) return stale;
        const sets = Object.fromEntries(intent.selections.map(({ dimension, accepted_option_ids }) => [dimension, accepted_option_ids])) as Record<Field, string[]>, own = [...account.fields.looking_for?.value_ids ?? []].sort().join();
        const narrowed = FIELDS.filter(field => sets[field].join() !== ALL);
        // A set that is exactly their answers is always taken, but never with no answer; an empty one, and one that names a choice twice, never (`profile_fields.py`, `follows`, `show_me_refusal`).
        if (narrowed.some(field => !(field === 'looking_for' && own !== '' && [...sets[field]].sort().join() === own) && (sets[field].length === 0 || new Set(sets[field]).size !== sets[field].length || !offered[field].narrowable || sets[field].some(value => !offered[field].values.some(({ id }) => id === value))))) return refuse(400, 'invalid_request');
        if (narrowed.some(field => field === 'orientation' || field === 'relationship_status') && !sensitiveHolds) return refuse(403, 'forbidden');
        // Whose the set is: one that differs from the set held goes with the answers if it is exactly them. The set held, sent back in any order, stays whose it was.
        if ([...sets.looking_for].sort().join() !== [...account.sets.looking_for].sort().join()) preferences.follows = own !== '' && [...sets.looking_for].sort().join() === own;
        account.sets = structuredClone(sets); preferences.saved = true; preferences.version += 1;
        break;
      }
      case 'filters':
        if (expected_version !== preferences.version) return stale;
        if (!offered.location.distance_choices.some(({ id }) => id === intent.distance_choice)) return refuse(400, 'invalid_request');
        if (intent.maximum_age !== null && intent.maximum_age < intent.minimum_age) return refuse(400, 'invalid_request');
        Object.assign(preferences, { minimum_age: intent.minimum_age, maximum_age: intent.maximum_age, distance_choice: intent.distance_choice, version: preferences.version + 1 });
        break;
      case 'priorities': {
        // In the server's order: the version, the set's own rules, the same set again, and the day's limit last (`operations.py`, `set_priorities`).
        if (expected_version !== preferences.version) return stale;
        const { priorities: chosen, number_one } = intent, clears = chosen === null && number_one === null;
        if (!clears) {
          if (chosen === null || number_one === null || Object.keys(chosen).sort().join() !== [...CATEGORIES].sort().join()) return refuse(400, 'invalid_request');
          const all = CATEGORIES.map(name => chosen[name]), first = chosen[number_one].importance;
          if (all.some(({ importance, level }) => !Number.isInteger(importance) || importance < 0 || importance > 100 || (level !== null && (!Number.isInteger(level) || level < 1 || level > 100))) || first === 0 || first < Math.max(...all.map(({ importance }) => importance))) return refuse(400, 'invalid_request');
        }
        // The same set again leaves it as it was, Glow's where it was Glow's: it is compared with the ten that they hold, whoever gave them.
        const held = this.#ten(account), unchanged = clears ? account.priorities === null && held.number_one === null : held.number_one === number_one && CATEGORIES.every(name => held.ten[name].importance === chosen![name].importance && held.ten[name].level === chosen![name].level);
        // The same set again is known, writes nothing and steps no version.
        if (unchanged) { account.done.set(slot, { text }); return answer(); }
        if (!clears) { if (account.priorityChanges >= this.priorities.changes_a_day) return refuse(429, 'rate_limited'); account.priorityChanges += 1; }
        account.priorities = clears ? null : { ten: structuredClone(chosen!), number_one: number_one! }; preferences.version += 1;
        break;
      }
      case 'area':
        if (expected_version !== profile!.version) return stale;
        if (intent.area_id === '99999') return refuse(400, 'invalid_request');
        account.area = intent.area_id; profile!.version += 1;
        break;
      case 'visibility':
        if (expected_version !== profile!.version) return stale;
        if (profile!.visibility !== (intent.action === 'pause' ? 'visible' : 'paused')) return refuse(409, 'state_conflict');
        if (intent.action === 'resume' && account.missing(offered).length > 0) return refuse(403, 'forbidden');
        profile!.visibility = intent.action === 'pause' ? 'paused' : 'visible'; profile!.version += 1;
        break;
      case 'media': {
        if (intent.action === 'request_upload') {
          if (expected_version !== 1 + account.moves) return stale;
          if (account.photos.filter(({ state }) => !['removed', 'removal_pending', 'rejected'].includes(state)).length >= 4) return refuse(409, 'state_conflict');
          asset = uuid(++this.#made); account.moves += 1;
          account.photos.push({ kind: 'media', asset_id: asset, version: 1, state: 'upload_pending', approved_delivery_ref: null });
          account.grants.set(asset, `grant-reference-${asset}`); done = grant(asset);
        } else if (intent.action === 'remove') {
          asset = intent.asset_id!; const photo = of(asset);
          if (!photo) return refuse(404, 'not_found');
          if (expected_version !== photo.version) return stale;
          photo.state = 'removal_pending'; photo.version += 1; photo.approved_delivery_ref = null; account.moves += 1; done = { ...photo };
        } else {
          if (expected_version !== 1 + account.moves) return stale;
          account.photos.sort((one, two) => intent.ordered_asset_ids.indexOf(one.asset_id) - intent.ordered_asset_ids.indexOf(two.asset_id)); account.moves += 1;
        }
      }
    }
    account.recompute(offered);
    account.done.set(slot, { text, ...(asset && { asset }) }); account.applied.push(intent.operation === 'profile_field' ? intent.field : name);
    return done ?? answer();
  }
}

/** The world of the account's tests, with Glow's own routes, and a screen that listens. */
export function memberWorld() {
  const base = world(), glow = new PlayGlow();
  base.server.own = glow.own;
  const listening = async (client: Awaited<ReturnType<typeof base.open>>) => { client.member.subscribe(() => undefined); await quiet(); return client; };
  const signedIn = async () => listening(await base.signedIn()), open = async () => listening(await base.open());
  /** The commands that were sent, as they went. */
  const sent = () => base.server.asked.filter(({ method, path }) => method === 'POST' && path.startsWith('/api/')).map(({ init }) => init.body as string);
  const intents = () => sent().map(text => JSON.parse(text) as OwnIntent);
  /** A member whose profile shows. */
  const visible = async (answers: string[] = [ROMANCE]) => {
    const client = await signedIn(), { member } = client;
    await walk(client.member, answers); glow.work(); await member.refresh();
    return client;
  };
  return { ...base, glow, signedIn, open, sent, intents, visible };
}
type Client = Awaited<ReturnType<ReturnType<typeof world>['open']>>;
export const BIRTH = { date: '1994-03-02', local_time: '04:13:27', place_label: 'Synthetic Place' };
/** Every step of sign-up, each by the store's own method. */
export async function walk(member: Client['member'], answers: string[] = [ROMANCE]) {
  const steps = [() => member.save({ do: 'adult_check', birth_date: BIRTH.date }), () => member.save({ do: 'consent', decision: 'accepted', policy_version: 'consent.onboarding.v1' }),
    () => member.saveAboutYou({ display_name: 'Made Up', looking_for: answers, gender: ['woman'] }), () => member.saveWhomToMeet({ minimum_age: 25, maximum_age: 45, genders: ['man'] }),
    () => member.save({ do: 'birth_input', local_time: BIRTH.local_time, time_precision: 'known', place_label: BIRTH.place_label }), () => member.save({ do: 'area', area_id: '35620' }), () => member.addPhoto(syntheticSelection())];
  for (const [at, step] of steps.entries()) { const outcome = await step(); if (outcome.kind !== 'saved') throw new Error(`step ${at}: ${JSON.stringify(outcome)}`); }
}
export const quiet = async (turns = 12) => { for (let turn = 0; turn < turns; turn++) await settle(); };
