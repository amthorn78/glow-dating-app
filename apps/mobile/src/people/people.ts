import type { Sessions } from '../account/sessions.ts';
import type { GlowApi } from '../api/glow-api.ts';
import type { Clock } from '../api/transport.ts';
import type { InteractionIntent, PersonCard } from '../contracts/generated/gapp-api-v1.ts';
import { newKey, type Change } from '../member/change.ts';

/** The two lists of people, by the names that the pages have for them. The server's are `recommendations` and `discovery`. */
export const LISTS = ['recommended', 'explore'] as const;
export type ListName = typeof LISTS[number];
const COLLECTION = { recommended: 'recommendations', explore: 'discovery' } as const;

/** People at a time, and the most that one request brings (`policy.py`, `PAGE_MAX`). */
export const PEOPLE_AT_A_TIME = 20, MOST_AT_ONCE = 50;
/** How long the server keeps a list (`policy.py`, `BATCH_LIFETIME`), and how long before its end the app takes it for run out: a like from a list that ends in that moment would come to nothing. */
export const LIST_LIFE_MS = 30 * 60_000, RUN_OUT_EARLY_MS = 10_000;
/** The saves of the member's own that step none of the versions that a list goes by (`pages.py`, `_fresh`; DM-159, CU11): a photo's grant and the photos' order. A removal can take the profile out of sight, and so can make both lists old. */
const MOVES_NO_LIST: readonly Change['do'][] = ['request_upload', 'reorder'];

type By = 'app' | 'person';
/** What the server said of a list, as it was last read. */
export type Said = 'ready' | 'empty' | 'pending' | 'unavailable';
/** What the app knows of it beside that: it is being read; it could not load; it has changed under a press, and nothing was saved; it has run out, and could not be read again. */
export type Knows = 'reading' | 'unread' | 'changed' | 'run_out';
/** What a card's buttons do now: a press is on its way, or had no answer, and then the same button asks again and the other one waits. */
export type Press = Readonly<{ action: 'like' | 'pass'; state: 'running' | 'unanswered' }>;
export type ListState = Readonly<{
  /** Null while nothing of it is held. */
  said: Said | null;
  knows: Knows | null;
  /** In the server's order. */
  people: readonly PersonCard[];
  /** More people can be asked for. At its end it is false. */
  more: boolean;
  /** What took a card's place at the last press here, until the next one: under which card it stands, by the nearest one before it that is still there, or null for the top. */
  after: Readonly<{ what: 'liked' | 'passed'; under: string | null }> | null;
}>;
/** The person whose page is open: somebody of a list, as their card's read gave them, or the other one of a match, read anew as the page opens. */
export type OpenPerson =
  | Readonly<{ from: ListName; person: PersonCard }>
  /** `not_given`: Glow does not show them, and never says why. `unread`: it could not load, and can be asked for again. */
  | Readonly<{ from: 'match'; match_id: string; status: 'reading' | 'shown' | 'not_given' | 'unread'; person: PersonCard | null }>;
export type PeopleState = Readonly<{
  recommended: ListState; explore: ListState;
  /** By the person's ID: at most one press for each at a time. */
  presses: ReadonlyMap<string, Press>;
  open: OpenPerson | null;
  /** A like has found the other one's like. It stands until its page is left. */
  matched: Readonly<{ match_id: string; person: PersonCard }> | null;
  /** Glow gives them no list now, and completion says the same: the page goes by completion (D13), and nothing is asked for until something of theirs changes or they ask. */
  closed: boolean;
}>;
/** What became of a like or a pass. None of them is a text. */
export type PressOutcome =
  /** Glow took it, now or at an earlier press whose answer was lost. */
  | Readonly<{ kind: 'liked' | 'passed'; match_id: string | null }>
  /** No answer: it is not known whether it was taken. The same button is the same command. */
  | Readonly<{ kind: 'unknown' }>
  /** `stale_version`, or the person no longer stands in the list: nothing was saved, and the list has been read again. The app never sends it again by itself. */
  | Readonly<{ kind: 'changed' }>
  /** Another press for this person is on its way, or waits for its answer: nothing was sent. */
  | Readonly<{ kind: 'waits' }>
  /** The list is old, and the app could not read it again: nothing was sent. */
  | Readonly<{ kind: 'unread' }>
  /** Glow cannot do it now. Asked for again, it is the same command. */
  | Readonly<{ kind: 'unavailable' }>
  /** Any other refusal: nothing was saved. */
  | Readonly<{ kind: 'refused' }>
  | Readonly<{ kind: 'fault' }>
  | Readonly<{ kind: 'signed_out' }>;

const NO_LIST: ListState = { said: null, knows: null, people: [], more: false, after: null };
const EMPTY: PeopleState = { recommended: NO_LIST, explore: NO_LIST, presses: new Map(), open: null, matched: null, closed: false };
const SIGNED_OUT = { kind: 'signed_out' } as const;

/** A list as it is held: the server's batch, its people so far, and when the request for it went out, by the app's own clock. */
type Held = { batch: string; version: number; said: Said; people: PersonCard[]; cursor: string | null; since: number; /** The clock went back since: nothing is known of its age. */ unsure: boolean };
type Command = Readonly<{ action: 'like' | 'pass'; list: ListName; intent: InteractionIntent }>;
type Read = 'read' | 'unread' | 'closed' | 'signed_out';

/**
 * What the app remembers of other people (AC3's brief, D4, D6, D7 and D13): both lists, and the one whose page is open. It is in memory alone,
 * beside the member's store, and goes the moment that the session does. Each request belongs to the person who asked: the sessions send it
 * for nobody else, and its answer reaches nobody who comes after them. Nothing of another person is written to the phone, logged or put in an address.
 *
 * - **Nobody stands in both lists.** The server leaves out of Explore whoever stands in a Recommended that is good. So Recommended is read first
 *   wherever none is held that is good, and whoever comes into it later leaves the Explore that is held.
 * - **A list is read** when it is opened and none is held that is good; when it has run out; after a like or a pass from it; after each save of the
 *   member's own but a photo's grant or order (at once where it is open, and else as it is next opened); and when the person asks. It then
 *   brings as many people as stood there, at most 50. By itself the app reads only while it is in front, and always as the app.
 * - **How old a list is** is counted on the app's own clock, from the moment that the request for its first page went out, and never held against
 *   the server's time: so a phone whose clock is wrong reads no more often, and keeps a list no longer. A clock that has gone back says nothing
 *   of an age, so every list that is held then counts as run out, once.
 * - **A like and a pass** name the list as it stands when they go out. The same press after no answer is the same command, with its key and its
 *   bytes. After `stale_version` nothing was saved: the list is read again, and the app never sends the like again by itself.
 */
export class People {
  readonly #api: GlowApi;
  readonly #sessions: Sessions;
  readonly #clock: Clock;
  /** Completion, read once more for whoever asked: whether it says that others see the profile, or null where it could not be read (D13). */
  readonly #shows: (person: object, by: By) => Promise<boolean | null>;
  readonly #listeners = new Set<() => void>();
  #state = EMPTY;
  /** Whoever is signed in, as the sessions gave them, or null. */
  #person: object | null = null;
  #inFront = true;
  #turn: Promise<unknown> = Promise.resolve();
  readonly #lists: Record<ListName, Held | null> = { recommended: null, explore: null };
  /** A save of the member's own, or a like or a pass, has made it old: the server takes nothing from it. */
  readonly #old = new Set<ListName>();
  /** Its page is open. */
  readonly #shown = new Set<ListName>();
  readonly #reading = new Set<ListName>();
  readonly #trouble = new Map<ListName, 'unread' | 'run_out'>();
  readonly #changed = new Set<ListName>();
  /** The line after a press, with the cards that stood before it then, the nearest one last. */
  readonly #after = new Map<ListName, Readonly<{ what: 'liked' | 'passed'; before: readonly string[] }>>();
  /** A reading that waits for its turn: whoever asks for the same joins it. */
  readonly #wanted = new Map<ListName, { by: By; run: Promise<void> }>();
  /** Likes and passes with no answer that decides, by their person. Each goes again only when the same button is pressed. */
  readonly #unanswered = new Map<string, Command>();
  readonly #running = new Map<string, Readonly<{ action: 'like' | 'pass'; run: Promise<PressOutcome> }>>();
  /** Whoever was liked or passed in this run stands in no list again. */
  readonly #decided = new Set<string>();
  #closed = false;
  #lastNow = -Infinity;
  #timer: (() => void) | null = null;

  constructor({ api, sessions, clock, shows }: { api: GlowApi; sessions: Sessions; clock: Clock; shows: (person: object, by: By) => Promise<boolean | null> }) {
    this.#api = api; this.#sessions = sessions; this.#clock = clock; this.#shows = shows;
  }

  getSnapshot = () => this.#state;
  subscribe = (listener: () => void) => { this.#listeners.add(listener); return () => { this.#listeners.delete(listener); }; };

  #show(changed: Partial<Pick<PeopleState, 'open' | 'matched'>> = {}): void {
    const list = (name: ListName): ListState => {
      const held = this.#lists[name], after = this.#after.get(name), ids = held?.people.map(({ profile_id }) => profile_id) ?? [];
      return {
        said: held?.said ?? null, people: held?.people ?? [], more: !!held && held.cursor !== null,
        knows: this.#reading.has(name) ? 'reading' : this.#trouble.get(name) ?? (this.#changed.has(name) ? 'changed' : null),
        after: after ? { what: after.what, under: [...after.before].reverse().find(id => ids.includes(id)) ?? null } : null,
      };
    };
    const presses = new Map<string, Press>([...[...this.#unanswered].map(([id, { action }]) => [id, { action, state: 'unanswered' }] as const), ...[...this.#running].map(([id, { action }]) => [id, { action, state: 'running' }] as const)]);
    this.#state = { ...this.#state, ...changed, recommended: list('recommended'), explore: list('explore'), presses, closed: this.#closed };
    // A listener that throws must not keep a sign-out from emptying the rest: its error is raised by itself.
    for (const listener of this.#listeners) try { listener(); } catch (error) { queueMicrotask(() => { throw error; }); }
    this.#watch();
  }

  // -- Whoever is there, and whoever comes next --------------------------------------------------

  /** Told by the sessions, before anything is stored or sent, that the open one has gone or that another has come: everything of the earlier one goes. */
  meet(person: object | null): void {
    this.#person = person;
    this.#turn = Promise.resolve();
    this.#lists.recommended = this.#lists.explore = null;
    for (const each of [this.#old, this.#shown, this.#reading, this.#trouble, this.#changed, this.#after, this.#wanted, this.#unanswered, this.#running, this.#decided]) each.clear();
    this.#closed = false;
    this.#state = EMPTY;
    this.#show();
  }
  /** The app is in front, and has just come back: each list that is open and no longer good is read, once, and one that is still good runs out at its moment. */
  here(): void { this.#inFront = true; }
  async front(): Promise<void> { if (this.#inFront) { this.#watch(); await Promise.all([...this.#shown].map(list => this.#byItself(list))); } }
  away(): void { this.#inFront = false; this.#timer?.(); this.#timer = null; }
  /** The server has said that the session is good. Nothing of other people is asked for until a page of theirs opens. */
  opened(): Promise<void> { return Promise.resolve(); }

  /**
   * A save of the member's own that Glow took, or whose answer did not tell (`Member.onSave`): every such one but a photo's grant or order makes
   * both lists old. A reading after one that moved nothing, such as a set of priorities saved unchanged, costs a reading and nothing else.
   */
  saved(person: object, kind: Change['do']): void {
    if (person !== this.#person || MOVES_NO_LIST.includes(kind)) return;
    for (const list of LISTS) this.#old.add(list);
    this.#closed = false;
    this.#show();
    for (const list of this.#shown) void this.#byItself(list);
  }

  /** Completion says that others see the profile (`Member.onShown`). Where Glow had refused them the lists, something has changed elsewhere, such as a resume on another phone: that counts as a save of it here (D13; DM-160). */
  seen(person: object): void { if (this.#closed) this.saved(person, 'visibility'); }

  // -- The lists ---------------------------------------------------------------------------------

  /** Its page is open, until `hide`: it is read where none is held that is good, and again as it runs out. */
  show(list: ListName): void { this.#shown.add(list); this.#watch(); void this.#byItself(list); }
  hide(list: ListName): void { this.#shown.delete(list); this.#watch(); }
  /** The person asks for it anew. */
  ask(list: ListName): Promise<void> { this.#closed = false; return this.#want(list, 'person'); }
  /** The next people of it. Where the list is old by then, or has changed, it is read from its top instead, with as many as stood there. */
  more(list: ListName): Promise<void> {
    return this.#inTurn(this.#person, async person => {
      const held = this.#lists[list];
      if (!held || !this.#good(list)) { await this.#read(person, list, 'person'); return; }
      if (held.cursor === null) return;
      this.#reading.add(list); this.#show();
      const answer = await this.#sessions.other(token => this.#api.page({ collection: COLLECTION[list], cursor: held.cursor, limit: PEOPLE_AT_A_TIME }, token), 'person', person);
      if (this.#person !== person) return;
      this.#reading.delete(list);
      if (answer.kind === 'data' && answer.data.batch_id === held.batch && this.#lists[list] === held && (answer.data.state === 'ready' || answer.data.state === 'empty')) {
        this.#trouble.delete(list);
        held.cursor = answer.data.next_cursor;
        this.#adopt(list, [...held.people, ...answer.data.items.filter(({ profile_id }) => !held.people.some(each => each.profile_id === profile_id))]);
        this.#show();
      } else if ((answer.kind === 'refused' && answer.code === 'stale_version') || answer.kind === 'data') {
        // The list has changed under the press: it is read again from its top, and the page says so.
        this.#old.add(list); this.#changed.add(list);
        await this.#read(person, list, 'person');
      } else { this.#trouble.set(list, 'unread'); this.#show(); }
    }, undefined);
  }

  /** Whether the server would still take a like from it, by what the app knows: it is held, no save and no press has made it old, and it has not run out. */
  #good(list: ListName): boolean {
    const held = this.#lists[list];
    return !!held && !this.#old.has(list) && !this.#ranOut(held);
  }
  #ranOut(held: Held): boolean {
    const now = this.#clock.now();
    // A clock that went back says nothing of any age that was counted on it.
    if (now < this.#lastNow) for (const each of LISTS) { const one = this.#lists[each]; if (one) one.unsure = true; }
    this.#lastNow = now;
    const age = now - held.since;
    return held.unsure || age < 0 || age >= LIST_LIFE_MS - RUN_OUT_EARLY_MS;
  }
  /** While the app is in front, a list that is open is read again at the moment that it runs out. */
  #watch(): void {
    this.#timer?.(); this.#timer = null;
    if (!this.#inFront || !this.#person) return;
    const ends = [...this.#shown].flatMap(list => { const held = this.#lists[list]; return held && this.#good(list) ? [held.since + LIST_LIFE_MS - RUN_OUT_EARLY_MS - this.#clock.now()] : []; });
    if (ends.length > 0) this.#timer = this.#clock.after(Math.max(0, Math.min(...ends)), () => { this.#timer = null; for (const list of this.#shown) void this.#byItself(list); this.#watch(); });
  }

  /** A reading that nobody asked for: only while the app is in front and the list's page is open, only where none is held that is good, and never where Glow has said that there is none for them. */
  #byItself(list: ListName): Promise<void> {
    return this.#inFront && this.#shown.has(list) && !this.#closed && !this.#good(list) ? this.#want(list, 'app') : Promise.resolve();
  }
  /** One reading of each list at a time: whoever asks while one waits for its turn joins that one, and asked for by a person it goes as theirs. */
  #want(list: ListName, by: By): Promise<void> {
    const person = this.#person, waits = this.#wanted.get(list);
    if (!person) return Promise.resolve();
    if (waits) { if (by === 'person') waits.by = 'person'; return waits.run; }
    const entry = { by, run: Promise.resolve() };
    entry.run = this.#inTurn(person, async each => {
      this.#wanted.delete(list);
      // What another reading has brought meanwhile is not asked for once more by the app itself.
      if (entry.by === 'person' || (this.#inFront && !this.#closed && !this.#good(list))) await this.#read(each, list, entry.by);
    }, undefined);
    if (this.#person === person) this.#wanted.set(list, entry);
    return entry.run;
  }

  /**
   * Reads a list from its top: a new one on the server, which lets go of the one before it. Explore is read only after a Recommended that is good:
   * else the server would leave nobody out of it, and somebody would stand in both.
   */
  async #read(person: object, list: ListName, by: By): Promise<Read> {
    if (list === 'explore' && !this.#good('recommended')) {
      const first = await this.#read(person, 'recommended', by);
      if (first !== 'read') { if (first === 'unread' && this.#person === person) this.#failed(list); return first; }
    }
    const was = this.#lists[list], limit = Math.max(PEOPLE_AT_A_TIME, Math.min(MOST_AT_ONCE, was?.people.length ?? 0)), since = this.#clock.now();
    this.#reading.add(list); this.#show();
    if (this.#person !== person) return 'signed_out';
    const answer = await this.#sessions.other(token => this.#api.page({ collection: COLLECTION[list], cursor: null, limit }, token), by, person);
    if (this.#person !== person) return 'signed_out';
    this.#reading.delete(list);
    if (answer.kind === 'data' && answer.data.state !== 'stale') {
      const { batch_id, version, state, next_cursor } = answer.data;
      this.#lists[list] = { batch: batch_id, version, said: state, people: [], cursor: next_cursor, since, unsure: false };
      this.#old.delete(list); this.#trouble.delete(list); this.#closed = false;
      this.#adopt(list, answer.data.items);
      this.#show();
      return this.#person === person ? 'read' : 'signed_out';
    }
    if (answer.kind === 'refused' && answer.code === 'forbidden') return this.#refused(person, list, by);
    this.#failed(list);
    return this.#person === person ? 'unread' : 'signed_out';
  }
  /** The people of a list as they now stand there: nobody who was liked or passed, and nobody twice or in both lists. Whoever comes into Recommended leaves the Explore that is held. */
  #adopt(list: ListName, people: readonly PersonCard[]): void {
    const held = this.#lists[list]!, ids = (of: ListName) => new Set((this.#lists[of]?.people ?? []).map(({ profile_id }) => profile_id));
    const inRecommended = list === 'explore' ? ids('recommended') : new Set<string>();
    held.people = people.filter(({ profile_id }, at) => !this.#decided.has(profile_id) && !inRecommended.has(profile_id) && people.findIndex(each => each.profile_id === profile_id) === at);
    const explore = this.#lists.explore;
    if (list === 'recommended' && explore) { const here = ids('recommended'); explore.people = explore.people.filter(({ profile_id }) => !here.has(profile_id)); }
  }
  /** It could not be read. What is held stays, but for a list that has run out: that one loses its cards, and the page says so, and not that there is nobody. It is asked for again as it is next opened, at the return to the front, or by the person. */
  #failed(list: ListName): void {
    const held = this.#lists[list];
    if (held && this.#ranOut(held)) { this.#lists[list] = null; this.#after.delete(list); this.#trouble.set(list, 'run_out'); } else this.#trouble.set(list, 'unread');
    // The request can have arrived, and the server then holds another list than this one: so it is read before anything is taken from it.
    this.#old.add(list);
    this.#reading.delete(list);
    this.#show();
  }
  /** `forbidden`: Glow gives them no list now. Completion is read again, once. Where it agrees, its page stands; where it says that all is well, the list could not load (D13). */
  async #refused(person: object, list: ListName, by: By): Promise<Read> {
    const shows = await this.#shows(person, by);
    if (this.#person !== person) return 'signed_out';
    if (shows !== false) { this.#failed(list); return this.#person === person ? 'unread' : 'signed_out'; }
    this.#lists.recommended = this.#lists.explore = null;
    for (const each of [this.#old, this.#trouble, this.#changed, this.#after, this.#unanswered]) each.clear();
    this.#reading.delete(list); this.#closed = true;
    this.#show({ open: this.#state.open?.from === 'match' ? this.#state.open : null });
    return this.#person === person ? 'closed' : 'signed_out';
  }

  // -- Like and Pass -----------------------------------------------------------------------------

  like(list: ListName, profileId: string): Promise<PressOutcome> { return this.#press(list, profileId, 'like'); }
  pass(list: ListName, profileId: string): Promise<PressOutcome> { return this.#press(list, profileId, 'pass'); }

  /** One press for a person at a time. While the same one runs, a second press gets its outcome; the other button waits until an answer has come. */
  #press(list: ListName, profileId: string, action: 'like' | 'pass'): Promise<PressOutcome> {
    const person = this.#person, running = this.#running.get(profileId);
    if (!person) return Promise.resolve(SIGNED_OUT);
    if (running) return running.action === action ? running.run : Promise.resolve({ kind: 'waits' });
    if (this.#unanswered.has(profileId) && this.#unanswered.get(profileId)!.action !== action) return Promise.resolve({ kind: 'waits' });
    const run = this.#inTurn<PressOutcome>(person, each => this.#pressing(each, list, profileId, action), SIGNED_OUT).finally(() => {
      if (this.#person !== person || this.#running.get(profileId)?.run !== run) return;
      this.#running.delete(profileId); this.#show();
    });
    this.#running.set(profileId, { action, run });
    // The line of the press before it goes as this one begins.
    this.#after.delete(list); this.#changed.delete(list);
    this.#show();
    return run;
  }
  async #pressing(person: object, list: ListName, profileId: string, action: 'like' | 'pass'): Promise<PressOutcome> {
    const left = () => this.#person !== person;
    let command = this.#unanswered.get(profileId);
    if (!command) {
      // From a list that is older than a save of theirs the server takes no like: it is read first, so that this press is taken.
      if (!this.#good(list)) {
        const read = await this.#read(person, list, 'person');
        if (left()) return SIGNED_OUT;
        if (read !== 'read') return { kind: read === 'closed' ? 'refused' : 'unread' };
      }
      const held = this.#lists[list];
      // They do not stand there any more: nothing is sent, and the page says that the list has changed.
      if (!held || !held.people.some(each => each.profile_id === profileId)) { this.#changed.add(list); this.#show(); return left() ? SIGNED_OUT : { kind: 'changed' }; }
      // The version is that of the member's own row towards this person, and there is none before the first decision.
      command = { action, list, intent: frozen({ operation: 'interaction', meta: { idempotency_key: newKey(this.#clock.now()), expected_version: 0 }, target_profile_id: profileId, batch_id: held.batch, batch_version: held.version, action }) };
    }
    const { intent } = command, from = command.list;
    this.#unanswered.set(profileId, command);
    const answer = await this.#sessions.other(token => this.#api.interact(intent, token), 'person', person);
    if (left() || answer.kind === 'signed_out') return SIGNED_OUT;
    // What came of it is not known, so the same command stays the one to send.
    if (answer.kind === 'no_answer') return { kind: 'unknown' };
    if (answer.kind === 'refused' && (answer.code === 'provider_unavailable' || answer.code === 'policy_unresolved')) return { kind: 'unavailable' };
    if (answer.kind === 'fault' || answer.kind === 'unauthenticated' || (answer.kind === 'data' && answer.data.state !== (action === 'like' ? 'liked' : 'passed'))) return { kind: 'fault' };
    this.#unanswered.delete(profileId);
    if (answer.kind === 'data') {
      // After a lost answer the card can have left the lists by now, and the page that it opened still holds it.
      const { open } = this.#state, { match_id } = answer.data, card = [...LISTS.flatMap(each => this.#lists[each]?.people ?? []), ...(open && open.from !== 'match' ? [open.person] : [])].find(each => each.profile_id === profileId);
      const held = this.#lists[from], at = held?.people.findIndex(each => each.profile_id === profileId) ?? -1;
      if (held && at >= 0) this.#after.set(from, { what: answer.data.state, before: held.people.slice(0, at).map(each => each.profile_id) });
      // Whoever was liked or passed leaves both lists at once, and their page closes.
      this.#decided.add(profileId);
      for (const each of LISTS) { const one = this.#lists[each]; if (one) one.people = one.people.filter(each_ => each_.profile_id !== profileId); }
      // The list that it came from is used up, and is read again under the line.
      this.#old.add(from);
      this.#show({ ...(open && open.from !== 'match' && open.person.profile_id === profileId && { open: null }), ...(match_id !== null && card && { matched: { match_id, person: card } }) });
      if (left()) return SIGNED_OUT;
      if (this.#inFront) await this.#read(person, from, 'app');
      return left() ? SIGNED_OUT : { kind: answer.data.state, match_id };
    }
    if (answer.code === 'stale_version') {
      // The list is used up, this person is not for them any more, or something of the member's own was saved since, on another phone too: so both are old.
      for (const each of LISTS) this.#old.add(each);
      this.#changed.add(from);
      if (this.#inFront) await this.#read(person, from, 'app');
      if (left()) return SIGNED_OUT;
      for (const each of this.#shown) if (each !== from) void this.#byItself(each);
      return { kind: 'changed' };
    }
    if (answer.code === 'idempotency_conflict' || answer.code === 'unsupported_contract') return { kind: 'fault' };
    if (answer.code === 'forbidden') { await this.#refused(person, from, 'person'); if (left()) return SIGNED_OUT; }
    return { kind: 'refused' };
  }

  // -- One person --------------------------------------------------------------------------------

  /** The page of somebody in a list: it shows what their card's read gave, and asks for nothing. */
  open(list: ListName, profileId: string): void {
    const person = this.#lists[list]?.people.find(each => each.profile_id === profileId);
    if (person) this.#show({ open: { from: list, person } });
  }
  /** The other one of a match: read anew each time that the page opens, and held only while it is open. */
  openMatched(matchId: string): Promise<void> {
    const page: OpenPerson = { from: 'match', match_id: matchId, status: 'reading', person: null };
    this.#show({ open: page });
    return this.#matched(page, 'app');
  }
  /** The person asks for it once more, after it could not load. */
  askMatched(): Promise<void> {
    const { open } = this.#state;
    if (open?.from !== 'match' || open.status !== 'unread') return Promise.resolve();
    const page: OpenPerson = { ...open, status: 'reading' };
    this.#show({ open: page });
    return this.#matched(page, 'person');
  }
  /** The page is left: what it showed is held no longer. */
  close(): void { if (this.#state.open) this.#show({ open: null }); }
  /** The page of a new match is left. */
  leaveMatched(): void { if (this.#state.matched) this.#show({ matched: null }); }

  async #matched(page: OpenPerson & { from: 'match' }, by: By): Promise<void> {
    const person = this.#person, stands = () => this.#person === person && this.#state.open === page;
    if (!person) return;
    // After `state_conflict` something had changed at that very moment, so the app asks once more by itself. Any other answer that is to be tried again is the person's to ask for.
    for (let again = false; ; again = true) {
      const answer = await this.#sessions.other(token => this.#api.person(page.match_id, token), by, person);
      if (!stands()) return;
      if (answer.kind === 'refused' && answer.code === 'state_conflict' && !again) continue;
      const shown = answer.kind === 'data' ? { status: 'shown', person: answer.data.person } as const
        : { status: answer.kind === 'refused' && (answer.code === 'not_found' || answer.code === 'forbidden') ? 'not_given' : 'unread', person: null } as const;
      this.#show({ open: { from: 'match', match_id: page.match_id, ...shown } });
      return;
    }
  }

  #inTurn<Result>(person: object | null, work: (person: object) => Promise<Result>, left: Result): Promise<Result> {
    if (!person || this.#person !== person) return Promise.resolve(left);
    const run = this.#turn.then(() => this.#person === person ? work(person) : left);
    this.#turn = run.catch(() => undefined);
    return run;
  }
}

/** A command never changes once it is made, so that a repeat is the same bytes. */
function frozen<Value>(value: Value): Value {
  if (typeof value === 'object' && value !== null) { Object.freeze(value); Object.values(value).forEach(frozen); }
  return value;
}
