import type { Answered, CommandAnswer, GlowApi, OwnAnswer, OwnIntent, OwnRoute } from '../api/glow-api.ts';
import type { Pair } from '../api/sign-in-answers.ts';
import type { Clock } from '../api/transport.ts';
import { readSession, SESSION_NAMES, writeSession, type SessionEntry, type SessionName, type Vault } from './vault.ts';

/** The server's own life of an access token, and how long before its end the app renews it. */
const ACCESS_LIFE_MS = 300_000, RENEWED_EARLY_MS = 10_000;
/** Rounds of one attempt to end a session. A server that never refuses it is asked again another time. */
const END_ROUNDS = 3;

type Failure = 'fault' | 'no_answer';
type Renewal = 'renewed' | 'refused' | Failure;
type Session = {
  /** Its entry in secure storage. Null until a load has ended that could read every entry before it, and while every name is taken: a later load can still give it one, and until then it lives as long as the app does. */
  name: SessionName | null;
  state: 'open' | 'ending';
  refresh: string;
  /** In memory only, with the moment its request was sent, by the app's own clock. */
  access: { token: string; since: number } | null;
  renewing: Promise<Renewal> | null;
  /** Why the refresh token is not sent again by the app itself: two sends had no answer that decides. */
  quiet: Failure | null;
  /** An attempt to end it has gone by, and did not finish. */
  tried: boolean;
  /** Secure storage did not take the mark of its sign-out. */
  unmarked: boolean;
  /** The server has refused its refresh token. Its name may be another session's by now. */
  over: boolean;
};
const held = (entry: SessionEntry, name: SessionName | null): Session =>
  ({ name, ...entry, access: null, renewing: null, quiet: null, tried: name !== null && entry.state === 'ending', unmarked: false, over: false });

/**
 * Custody of the sessions that this device holds a refresh token for: at most one that is open, and
 * those that are signed out and wait to be ended on the server (AC1's brief, D7 to D9).
 */
export class Sessions {
  readonly #api: GlowApi;
  readonly #vault: Vault;
  readonly #clock: Clock;
  #current: Session | null = null;
  #ending: Session[] = [];
  /** Entries read as open while another could not be read yet. None is opened before all are known. */
  #found: Session[] = [];
  /** Somebody has signed in since the app started. An entry that can only be read after that is not opened over them. */
  #begun = false;
  #loading: Promise<boolean> | null = null;
  #again = false;
  #finishing: Promise<void> | null = null;
  #asked = false;
  /**
   * Told the moment the open session goes or another takes its place, before anything is stored or sent (AC2's brief,
   * D4). It must not throw. It is given the session itself, or null: whoever holds that object can ask for that one
   * person and for nobody else, and has no other use for it.
   */
  onPerson: (person: object | null) => void = () => undefined;
  /** Told when the server has ended the open session, and when anything that `leaving` says may have changed. */
  onEnded: () => void = () => undefined;
  onChanged: () => void = () => undefined;

  constructor(api: GlowApi, vault: Vault, clock: Clock) { this.#api = api; this.#vault = vault; this.#clock = clock; }

  get open(): boolean { return this.#current !== null; }
  /** Whether secure storage holds the open session, so that it outlives the app. */
  get kept(): boolean { return this.#current !== null && this.#stored(this.#current); }
  /** What is left of earlier sign-outs: one that waits for the server, or one whose mark could not be written. */
  get leaving(): 'waiting' | 'unsaved' | null {
    if (this.#ending.some(session => (session.tried || session.unmarked) && !this.#stored(session))) return 'unsaved';
    return this.#ending.some(session => session.tried) ? 'waiting' : null;
  }
  /** The one place where the open session changes. */
  #open(session: Session | null): void { this.#current = session; this.onPerson(session); }
  #stored(session: Session): boolean { return session.name !== null && this.#vault.settled(session.name); }

  /** Reads each entry that the store has not answered for, once: two copies of one would each send its token. One asked for while another is under way starts after that one, and both end with it. False while one is still unread. */
  load(): Promise<boolean> {
    this.#again = true;
    // One that throws, as it does when a listener throws, ends itself and no other: the next one starts anew.
    return this.#loading ??= this.#load().then(
      all => { this.#loading = null; return this.#again ? this.load() : all; },
      (error: unknown) => { this.#loading = null; if (this.#again) return this.load(); throw error; },
    );
  }
  async #load(): Promise<boolean> {
    this.#again = false;
    let all = true;
    for (const name of SESSION_NAMES) {
      if (this.#vault.known(name)) continue;
      const read = await this.#vault.read(name);
      if (read === 'failed') { all = false; continue; }
      if (read.value === null) continue;
      const entry = readSession(read.value);
      if (!entry) { await this.#vault.keep(name, null); continue; }
      (entry.state === 'ending' ? this.#ending : this.#found).push(held(entry, name));
    }
    // Until somebody signs in, one of them can still be the one to open, and only all of them show which.
    if (!all && !this.#begun) return false;
    const found = this.#found;
    this.#found = [];
    // Two that say `open` mean that a sign-out could not be marked. Which one it was is not known, so neither is opened.
    if (found.length === 1 && !this.#current && !this.#begun) this.#open(found[0]!);
    else for (const session of found) await this.#leave(session);
    await this.#place();
    this.onChanged();
    return all;
  }

  /** A new sign-in. Its refresh token is stored before its access token is used. */
  async begin(pair: Pair, since: number): Promise<void> {
    const before = [...(this.#current ? [this.#current] : []), ...this.#found];
    const session = held({ state: 'open', refresh: pair.refresh }, null);
    this.#open(session);
    this.#found = [];
    this.#begun = true;
    await Promise.all(before.map(earlier => this.#leave(earlier)));
    await this.#save(session);
    session.access = { token: pair.access, since };
  }

  /**
   * A request to one of Glow's own routes. The server refuses one that is `unauthenticated` before it
   * does any of it, so that one is sent once more, after one refresh. A second such answer signs the
   * person out. `by` says who asks: a refresh that had no answer twice is sent again for a person
   * alone, when the app comes to the front and when it starts. `person` is whose request it is, as `onPerson` gave
   * them: if another one is open by now, or none, nothing is sent (DM-136, P1). Left out, it is whoever is there.
   */
  ask<Route extends OwnRoute>(route: Route, by: 'app' | 'person' = 'app', person: object | null = this.#current): Promise<OwnAnswer<Route> | { kind: 'signed_out' }> {
    return this.#send(token => this.#api.own(route, token), by, person);
  }
  /** A command goes the same way: sent once more after a refresh, it is the same intent, with the same key. */
  command(intent: OwnIntent, by: 'app' | 'person' = 'app', person: object | null = this.#current): Promise<CommandAnswer | { kind: 'signed_out' }> {
    return this.#send(token => this.#api.command(intent, token), by, person);
  }
  /** Any other request of Glow's own goes the same way, by the same rules. Whose it is has to be said: nobody is taken for it (AC3's brief, D4). */
  other<Data>(send: (token: string) => Promise<Answered<Data>>, by: 'app' | 'person', person: object | null): Promise<Answered<Data> | { kind: 'signed_out' }> {
    return this.#send(send, by, person);
  }
  async #send<Data>(send: (token: string) => Promise<Answered<Data>>, by: 'app' | 'person', person: object | null): Promise<Answered<Data> | { kind: 'signed_out' }> {
    const session = this.#current;
    if (!session || session !== person) return { kind: 'signed_out' };
    if (by === 'person') session.quiet = null;
    for (let refused: string | null = null; this.#current === session;) {
      const token = await this.#token(session, refused);
      if (this.#current !== session) break;
      if (typeof token !== 'string') return { kind: token.failed };
      const answer = await send(token);
      if (this.#current !== session) break;
      if (answer.kind !== 'unauthenticated') return answer;
      if (refused !== null) {
        this.onEnded();
        void this.signOut();
        break;
      }
      refused = token;
    }
    return { kind: 'signed_out' };
  }

  /** Closes the open session here at once, and then ends it on the server. */
  async signOut(): Promise<void> {
    const session = this.#current;
    if (!session) return;
    this.#open(null);
    const marked = this.#leave(session);
    this.onChanged();
    await marked;
    await this.finish();
  }

  /** Tries to end every session that waits for it. One attempt runs at a time. */
  finish(): Promise<void> {
    if (this.#ending.length === 0) return Promise.resolve();
    this.#asked = true;
    return this.#finishing ??= this.#finish();
  }
  /** After any request that the server answered, its own requests aside. */
  answered(): void { if (!this.#finishing) void this.finish(); }

  /**
   * The app is in front again, or starts: what secure storage refused is tried again, and so may a refresh be. An
   * entry that has not answered is asked for first, and marked if it says `open`. A sign-in's own write that was
   * refused comes after it, so the two do not both say `open`, but in the three cases that `#place` names.
   */
  async wake(): Promise<void> {
    if (this.#current) this.#current.quiet = null;
    // One without a name has no write to try again: the entries are read, at whatever step the person is.
    if (this.#begun) await this.load();
    await this.#vault.retry();
    this.onChanged();
  }

  async #finish(): Promise<void> {
    try {
      while (this.#asked) {
        this.#asked = false;
        for (const session of [...this.#ending]) { await this.#end(session); session.tried = true; this.onChanged(); }
      }
    } finally { this.#finishing = null; }
  }

  /**
   * A session is over when the server refuses its refresh token, and only then. A sign-out's own
   * answer cannot show it: it is the same 401 when the access token had run out and nothing ended.
   */
  async #end(session: Session): Promise<void> {
    for (let round = 0; round <= END_ROUNDS && !session.over; round++) {
      let access = this.#fresh(session);
      if (access === null) {
        if (await this.#renew(session) !== 'renewed') return;
        access = session.access!.token;
      }
      if (round === END_ROUNDS) return;
      const answer = await this.#api.signOut(access);
      session.access = null;
      if (answer.kind === 'no_answer') return;
    }
  }

  /** Marks a session as good for its own end and for nothing else, by one write over its entry. */
  async #leave(session: Session): Promise<void> {
    session.state = 'ending';
    this.#ending.push(session);
    if (await this.#save(session)) return;
    session.unmarked = true;
    this.onChanged();
  }

  /**
   * The one place where a session gets a name, whoever is open first: the end of a load, when every unread entry
   * has been asked for, what says `open` is marked and secure storage has nothing left to do. So no stop leaves two
   * entries that both say `open`, but in three cases. An older one was asked for just before and did not answer: in this
   * same load or, where this one's own write had been refused and goes again, in the same return to the front or
   * sign-in. Or secure storage refused the older one's mark or its deletion, and took this one's write after it. Or a
   * refresh of the token saves this one, whose write had been refused before, while an older one is still unread.
   */
  async #place(): Promise<void> {
    while (await this.#vault.rest(() => {
      const session = [this.#current, ...this.#ending].find(each => each?.name === null), name = SESSION_NAMES.find(each => this.#vault.empty(each));
      if (this.#again || !session || !name) return false;
      session.name = name;
      return this.#save(session).then(() => true);
    }));
  }

  /** False means that secure storage has not taken it, or that no name was free: a load gives it one. */
  async #save(session: Session): Promise<boolean> {
    if (!session.name) await this.load();
    const taken = session.name !== null && !session.over && await this.#vault.keep(session.name, writeSession(session));
    this.onChanged();
    return taken;
  }

  #fresh({ access }: Session): string | null {
    if (!access) return null;
    // A clock that was set back says nothing about the token's age, so it counts as run out.
    const age = this.#clock.now() - access.since;
    return age >= 0 && age < ACCESS_LIFE_MS - RENEWED_EARLY_MS ? access.token : null;
  }

  /** An access token that the server has not refused yet, by the one refresh if one is needed. */
  async #token(session: Session, refused: string | null): Promise<string | { failed: Failure }> {
    const token = this.#fresh(session);
    if (token !== null && token !== refused) return token;
    if (session.quiet) return { failed: session.quiet };
    const renewal = await this.#renew(session);
    // Refused, the session is over, and whoever asked sees that it is no longer the open one.
    return renewal === 'renewed' ? session.access!.token : { failed: renewal === 'refused' ? 'fault' : renewal };
  }

  /** One refresh at a time: a second one with the same token would end the session. */
  #renew(session: Session): Promise<Renewal> {
    return session.renewing ??= this.#refresh(session).finally(() => { session.renewing = null; });
  }

  async #refresh(session: Session): Promise<Renewal> {
    let failure: Failure = 'no_answer';
    // The second send is for a first whose answer was lost: it completes, or it ends a session whose new token was lost with it.
    for (let send = 0; send < 2; send++) {
      const since = this.#clock.now();
      const answer = await this.#api.refresh(session.refresh);
      if (answer.kind === 'renewed') {
        session.refresh = answer.pair.refresh;
        await this.#save(session);
        session.access = { token: answer.pair.access, since };
        return 'renewed';
      }
      if (answer.kind === 'refused_bare') { await this.#forget(session); return 'refused'; }
      failure = answer.kind;
    }
    session.quiet = failure;
    return failure;
  }

  /** The server has refused its refresh token, so nothing is left to keep or to end. */
  async #forget(session: Session): Promise<void> {
    session.over = true;
    const wasOpen = this.#current === session;
    if (wasOpen) this.#open(null);
    this.#ending = this.#ending.filter(other => other !== session);
    if (wasOpen) this.onEnded();
    if (session.name) await this.#vault.keep(session.name, null);
    // A sign-in that found every name taken can have this one now.
    if (this.#begun) await this.load();
    this.onChanged();
  }
}
