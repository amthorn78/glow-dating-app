/** A stand-in for what Glow's server does with other people, for the stores' tests alone. No screen and no root imports this module. */
import { ANSWERS, type Held as Session, type Reply, type Request } from '../account/testing.ts';
import type { ConversationMessage, InteractionIntent, MessageIntent, MessagePageRequest, PageRequest, PersonCard, ReadCursorIntent, UnmatchIntent } from '../contracts/generated/gapp-api-v1.ts';
import { memberWorld, quiet, walk, type Account, type PlayGlow } from '../member/testing.ts';

export const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
/** Somebody made up, as another member may see them. The name holds the number, so that a test can say who stands where. */
export const card = (n: number, name = `Person ${n}`): PersonCard => ({ profile_id: id(1000 + n), display_name: name, age: 30 + (n % 20), summary: `The words of ${n}.`, media_delivery_refs: [], details: { looking_for: ['friendship'], gender: null, orientation: null, relationship_status: null, area_name: 'Area 10100' }, compatibility: { status: 'pending' } });
export const idOf = (n: number) => card(n).profile_id;

type Collection = PageRequest['collection'];
type Batch = { id: string; version: number; state: 'ready' | 'empty' | 'pending' | 'unavailable' | 'stale'; entries: string[]; expires: number; stamp: string };
export type Match = {
  match_id: string; version: number; matched_at: string; profile_id: string; display_name: string; state: 'open' | 'read_only'; ended: boolean;
  /** Each with who wrote it, by the member's address, or `them` for the other one. */
  messages: { submission_id: string; from: string; at: string; text: string; delivery: 'accepted' | 'pending' | 'failed' }[];
  /** How far each member has read, by the number of messages. */
  read: Map<string, number>;
};
type Viewer = { batches: Map<Collection, Batch>; rows: Map<string, { state: 'liked' | 'passed'; version: number }>; done: Map<string, { text: string; of: string }>; matches: Match[] };
const LIFE_MS = 30 * 60_000, MOST = 200;
const refuse = (status: number, code: string, retryable = false): Reply => ANSWERS.error(status, code, retryable);
const STALE = refuse(409, 'stale_version'), NOT_FOUND = refuse(404, 'not_found'), INVALID = refuse(400, 'invalid_request');
/** A time as the contract writes it: to the second. */
const instant = (at: number) => new Date(at).toISOString().replace(/\.\d{3}Z$/, 'Z');
const data = (held: object): Reply => ({ status: 200, body: { contract_version: 'gapp-api-v1', request_id: id(99), data: held } });

/**
 * As much of the server's rules on lists, likes, matches and conversations as the client turns on (`glow_discovery/pages.py`, `interactions.py`,
 * `person.py`; `glow_chat/route_reads.py`, `views.py`). The run against the real one is `journey/member.test.ts`.
 */
export class PlayPeople {
  readonly #glow: PlayGlow;
  /** The server's own time, which a phone's need not be. */
  now: () => number;
  readonly #viewers = new Map<string, Viewer>();
  #made = 0;
  /** Everybody whom a member could be shown, the best fit first: the order of both lists. */
  pool: PersonCard[] = Array.from({ length: 30 }, (_, n) => card(n + 1));
  /** How many of them Recommended holds (`discovery.recommended`). */
  size = 20;
  /** What Glow can say of Recommended as a whole: one pair that is pending or unavailable makes the whole list so. */
  recommended: 'ready' | 'pending' | 'unavailable' = 'ready';
  /** Whoever likes the member already: a like of theirs makes the match. */
  readonly likesBack = new Set<string>();
  /** How often a matched person's page answers that something changed at that very moment, before it is given. */
  conflicts = 0;
  /** The pages that were asked for, each as it came. */
  readonly pages: PageRequest[] = [];

  constructor(glow: PlayGlow, now: () => number) { this.#glow = glow; this.now = now; }

  of(address = 'someone@example.invalid'): Viewer { const found = this.#viewers.get(address) ?? { batches: new Map(), rows: new Map(), done: new Map(), matches: [] }; this.#viewers.set(address, found); return found; }
  /** A match that stands, made elsewhere. */
  match(n: number, { address = 'someone@example.invalid', state = 'open' as Match['state'], at = '2027-01-01T10:00:00Z' } = {}): Match {
    const found: Match = { match_id: id(2000 + n), version: 1, matched_at: at, profile_id: idOf(n), display_name: card(n).display_name, state, ended: false, messages: [], read: new Map() };
    this.of(address).matches.push(found);
    return found;
  }
  /** The other one writes. */
  theyWrite(match: Match, text: string, at = `2027-01-02T10:00:${String(match.messages.length).padStart(2, '0')}Z`) { match.messages.push({ submission_id: id(3000 + ++this.#made), from: 'them', at, text, delivery: 'accepted' }); }

  /** Each version that a list goes by, as one text: any save of the member's own but a photo's moves one (`pages.py`, `_fresh`). */
  #stamp({ profile, preferences, fields, sensitive, consent, age, birth, area }: Account): string { return JSON.stringify([profile?.version, preferences.version, Object.values(fields).map(each => each?.version), sensitive?.version, consent?.version, age.version, birth?.version, area]); }
  #fresh(batch: Batch | undefined, account: Account): batch is Batch { return !!batch && batch.state === 'ready' && batch.expires > this.now() && batch.stamp === this.#stamp(account); }
  #shows(account: Account): boolean { return account.profile?.visibility === 'visible' && account.missing(this.#glow.catalog).length === 0; }

  readonly own = ({ path, method, body }: Request, session: Session | undefined): Reply | undefined => {
    const route = `${method} ${path.replace('/api/v1/', '')}`, person = /^GET matches\/([^/]+)\/person$/.exec(route);
    if (!person && !['POST discovery/page', 'POST discovery/interaction', 'GET chat/matches', 'POST matches/unmatch', 'POST chat/history', 'POST chat/messages', 'POST chat/read-cursor'].includes(route)) return undefined;
    if (!session) return refuse(401, 'unauthenticated');
    const account = this.#glow.of(session.address), viewer = this.of(session.address), sent = body as unknown;
    if (person) return this.#person(viewer, person[1]!);
    switch (route) {
      case 'POST discovery/page': return this.#page(viewer, account, sent as PageRequest);
      case 'POST discovery/interaction': return this.#interact(viewer, account, sent as InteractionIntent);
      case 'GET chat/matches': return data({ kind: 'own_matches', matches: this.#listed(viewer, session.address) });
      case 'POST matches/unmatch': return this.#unmatch(viewer, sent as UnmatchIntent);
      case 'POST chat/history': return this.#history(viewer, session.address, sent as MessagePageRequest);
      case 'POST chat/messages': return this.#message(viewer, session.address, sent as MessageIntent);
      default: return this.#readCursor(viewer, session.address, sent as ReadCursorIntent);
    }
  };

  // -- The two lists ---------------------------------------------------------------------------------

  #page(viewer: Viewer, account: Account, request: PageRequest): Reply {
    this.pages.push(request);
    const { collection, cursor, limit } = request, people = new Map(this.pool.map(each => [each.profile_id, each])), taken = (profile: string) => viewer.rows.has(profile) || viewer.matches.some(match => match.profile_id === profile);
    if (limit < 1 || limit > 50) return INVALID;
    if (!this.#shows(account)) return refuse(403, 'forbidden');
    const answer = (batch: Batch, shown: string[], next: number | null) => data({ kind: 'person_card_page', collection, batch_id: batch.id, version: batch.version, state: shown.length > 0 || batch.state !== 'ready' ? batch.state : 'empty', items: shown.map(profile => people.get(profile)!),
      next_cursor: next === null || shown.length === 0 ? null : `${batch.id}:${next}`, expires_at: instant(batch.expires) });
    if (cursor === null) {
      const drawn = this.pool.map(each => each.profile_id).filter(profile => !taken(profile)), current = viewer.batches.get('recommendations');
      let entries: string[], state: Batch['state'];
      if (collection === 'recommendations') { entries = this.recommended === 'ready' ? drawn.slice(0, this.size) : []; state = this.recommended !== 'ready' ? this.recommended : entries.length > 0 ? 'ready' : 'empty'; }
      // Whoever stands in a Recommended that is good is left out, and nobody else.
      else { const left = this.#fresh(current, account) ? new Set(current.entries) : new Set<string>(); entries = drawn.filter(profile => !left.has(profile)); state = entries.length > 0 ? 'ready' : 'empty'; }
      const batch: Batch = { id: id(4000 + ++this.#made), version: 1, state, entries, expires: this.now() + LIFE_MS, stamp: this.#stamp(account) };
      viewer.batches.set(collection, batch);
      return answer(batch, state === 'ready' ? entries.slice(0, limit) : [], entries.length > limit ? limit : null);
    }
    const [named, from] = cursor.split(':'), batch = viewer.batches.get(collection);
    if (!this.#fresh(batch, account) || batch.id !== named) return STALE;
    // Each entry is looked at again: whoever was liked, passed or matched since, or is shown to nobody any more, is dropped.
    const rows = batch.entries.map((profile, at) => ({ profile, at })).filter(({ profile, at }) => at >= Number(from) && people.has(profile) && !taken(profile));
    return answer(batch, rows.slice(0, limit).map(({ profile }) => profile), rows.length > limit ? rows[limit]!.at : null);
  }

  #interact(viewer: Viewer, account: Account, intent: InteractionIntent): Reply {
    const { meta: { idempotency_key, expected_version }, target_profile_id: target, action } = intent, text = JSON.stringify(intent);
    const outcome = () => data({ kind: 'interaction', target_profile_id: target, version: viewer.rows.get(target)!.version, state: viewer.rows.get(target)!.state, match_id: viewer.matches.find(match => match.profile_id === target)?.match_id ?? null });
    const before = viewer.done.get(`interaction ${idempotency_key}`);
    // A repeat is decided before any staleness: the same command is answered with what is held now, also after its list was used up.
    if (before) return before.text === text ? outcome() : refuse(409, 'idempotency_conflict');
    const row = viewer.rows.get(target), batch = [...viewer.batches.values()].find(each => each.id === intent.batch_id);
    if (expected_version !== (row?.version ?? 0)) return STALE;
    if (!this.#fresh(batch, account) || batch.version !== intent.batch_version || !batch.entries.includes(target) || !this.pool.some(each => each.profile_id === target) || row || !this.#shows(account)) return STALE;
    viewer.rows.set(target, { state: action === 'like' ? 'liked' : 'passed', version: 1 });
    // It uses its list up.
    batch.state = 'stale'; batch.version += 1;
    if (action === 'like' && this.likesBack.has(target)) viewer.matches.push({ match_id: id(2000 + ++this.#made), version: 1, matched_at: instant(this.now()), profile_id: target, display_name: this.pool.find(each => each.profile_id === target)!.display_name, state: 'open', ended: false, messages: [], read: new Map() });
    viewer.done.set(`interaction ${idempotency_key}`, { text, of: target });
    return outcome();
  }

  // -- Matches, and one person ------------------------------------------------------------------------

  /** Newest first, by the latest message or by the match where there is none; at most 200. An ended one is never there. */
  #listed(viewer: Viewer, address: string) {
    const latest = (match: Match) => match.messages.filter(({ delivery }) => delivery === 'accepted').at(-1), at = (match: Match) => latest(match)?.at ?? match.matched_at;
    return viewer.matches.filter(({ ended }) => !ended).sort((one, two) => at(one) < at(two) ? 1 : at(one) > at(two) ? -1 : one.match_id < two.match_id ? -1 : 1).slice(0, MOST)
      .map(match => ({ match_id: match.match_id, version: match.version, matched_at: match.matched_at, display_name: match.display_name, state: match.state, unread_count: this.#unread(match, address), latest: latest(match) ? { submission_id: latest(match)!.submission_id, at: latest(match)!.at } : null }));
  }
  #unread(match: Match, address: string): number { return match.messages.slice(match.read.get(address) ?? 0).filter(({ from, delivery }) => from !== address && delivery === 'accepted').length; }
  /** Only while the conversation is open. Every other case is one refusal. */
  #person(viewer: Viewer, matchId: string): Reply {
    const match = viewer.matches.find(each => each.match_id === matchId && !each.ended && each.state === 'open'), person = match && this.pool.find(each => each.profile_id === match.profile_id);
    if (!match || !person) return NOT_FOUND;
    if (this.conflicts > 0) { this.conflicts -= 1; return refuse(409, 'state_conflict', true); }
    return data({ kind: 'matched_person', match_id: matchId, person });
  }
  #unmatch(viewer: Viewer, intent: UnmatchIntent): Reply {
    const { meta: { idempotency_key, expected_version }, match_id } = intent, text = JSON.stringify(intent), match = viewer.matches.find(each => each.match_id === match_id);
    if (!match) return NOT_FOUND;
    const projection = () => data({ kind: 'match', match_id, version: match.version, other_profile_id: match.profile_id, state: match.ended ? 'unmatched' : 'active' });
    const before = viewer.done.get(`unmatch ${idempotency_key}`);
    if (before) return before.text === text ? projection() : refuse(409, 'idempotency_conflict');
    if (match.ended) return refuse(409, 'state_conflict');
    if (expected_version !== match.version) return STALE;
    match.ended = true; match.version += 1;
    viewer.done.set(`unmatch ${idempotency_key}`, { text, of: match_id });
    return projection();
  }

  // -- One conversation ---------------------------------------------------------------------------------

  /** The match, where the member may read it: an ended one, and somebody else's, are the same refusal. */
  #readable(viewer: Viewer, matchId: string): Match | undefined { return viewer.matches.find(each => each.match_id === matchId && !each.ended); }
  /** Accepted messages in the order in which they came, and on the newest page the member's own that are not accepted. A cursor is a place among the accepted ones, and only for its own match. */
  #history(viewer: Viewer, address: string, { match_id, cursor, limit }: MessagePageRequest): Reply {
    const match = this.#readable(viewer, match_id);
    if (!match) return NOT_FOUND;
    if (limit < 1 || limit > 50) return INVALID;
    const accepted = match.messages.filter(({ delivery }) => delivery === 'accepted'), unsent = match.messages.filter(({ delivery, from }) => delivery !== 'accepted' && from === address);
    const shown = (each: Match['messages'][number]): ConversationMessage => ({ submission_id: each.submission_id, author: each.from === address ? 'own' : 'other', at: each.at, content: 'text', text: each.text, delivery: each.from === address ? each.delivery : null });
    const place = (at: number) => `${match_id}:${at}`, page = (from: number, to: number, newest: boolean) => data({ kind: 'message_page', match_id, messages: [...accepted.slice(from, to), ...(newest ? unsent : [])].map(shown), older_cursor: from > 0 ? place(-from) : null, newer_cursor: place(to) });
    if (cursor === null) return page(Math.max(0, accepted.length - limit), accepted.length, true);
    const [of, at] = cursor.split(':'), where = Number(at);
    if (of !== match_id || !Number.isInteger(where)) return STALE;
    // A negative place is the end of an older page, and any other one the start of a newer one.
    return where < 0 ? page(Math.max(0, -where - limit), -where, false) : page(where, Math.min(accepted.length, where + limit), where + limit >= accepted.length);
  }
  /** A refusal from either member's state, from the end of contact or from an older version is one code. */
  #message(viewer: Viewer, address: string, intent: MessageIntent): Reply {
    const { meta: { idempotency_key, expected_version }, match_id, text } = intent, sent = JSON.stringify(intent), match = this.#readable(viewer, match_id);
    const before = viewer.done.get(`message ${idempotency_key}`);
    if (!match || match.state !== 'open' || expected_version !== match.version) return NOT_FOUND;
    const found = before && match.messages.find(each => each.submission_id === before.of);
    if (before) return before.text === sent && found ? data({ kind: 'message', submission_id: found.submission_id, version: 1, state: found.delivery }) : refuse(409, 'idempotency_conflict');
    if (!text.trim()) return INVALID;
    const submission_id = id(3000 + ++this.#made);
    match.messages.push({ submission_id, from: address, at: instant(this.now()), text, delivery: 'accepted' });
    viewer.done.set(`message ${idempotency_key}`, { text: sent, of: submission_id });
    return data({ kind: 'message', submission_id, version: 1, state: 'accepted' });
  }
  /** Forward only: a place behind the one that is held changes nothing. */
  #readCursor(viewer: Viewer, address: string, { match_id, submission_id }: ReadCursorIntent): Reply {
    const match = this.#readable(viewer, match_id), at = match?.messages.findIndex(each => each.submission_id === submission_id && each.delivery === 'accepted') ?? -1;
    if (!match || at < 0) return NOT_FOUND;
    match.read.set(address, Math.max(match.read.get(address) ?? 0, at + 1));
    const [own] = this.#listed({ ...viewer, matches: [match] }, address);
    return data({ kind: 'conversation', match_id, state: own!.state, unread_count: own!.unread_count, latest: own!.latest });
  }
}

/** The member's world with other people in it: a member whose profile shows, signed in, and the server's stand-in for the lists, the matches and the conversations. */
export async function peopleWorld() {
  const base = memberWorld(), people = new PlayPeople(base.glow, () => base.clock.now());
  base.server.own = (request, session) => people.own(request, session) ?? base.glow.own(request, session);
  // A member whose profile shows, signed in. Whoever is signed in is known here as the sessions name them.
  const client = await base.open(), tell = client.sessions.onPerson;
  let who: object = {};
  client.sessions.onPerson = person => { if (person) who = person; tell(person); };
  await client.account.signIn('someone@example.invalid', 'a long password'); await quiet();
  await walk(client.member); base.glow.work(); await client.member.refresh();
  await quiet();
  /** The requests about other people, as they went: the method and the path, without the origin. */
  const asked = (from = 0) => base.server.asked.slice(from).filter(({ path }) => /\/api\/v1\/(discovery|matches|chat|notifications)/.test(path)).map(({ method, path }) => `${method} ${path.replace('/api/v1/', '')}`);
  return { ...base, people, client, store: client.people, asked, whose: () => who };
}

/**
 * Who asks (AC3's brief, D4; `by` in `src/account/sessions.ts`): each request about other people as it goes through the client's sessions, with
 * `app` or `person`, in its order, and completion where a store asks for it. What the sessions are told decides whether a request lifts their stop.
 */
export function whoAsks({ client: { sessions }, server }: Pick<Awaited<ReturnType<typeof peopleWorld>>, 'client' | 'server'>) {
  const log: string[] = [], other = sessions.other.bind(sessions), ask = sessions.ask.bind(sessions);
  sessions.other = (send, by, person) => other(token => {
    const at = server.asked.length, answer = send(token), request = server.asked[at], body = request?.body as unknown as Partial<PageRequest> | undefined;
    // Each request has gone to the connection by the time that its sending gives a promise: this one is the one that was just sent.
    const path = (request?.path ?? 'nothing').replace('/api/v1/', '').replace(/matches\/[^/]+\/person/, 'matches/person');
    log.push(`${by} ${path}${path === 'discovery/page' ? ` ${body!.collection} ${body!.cursor === null ? 'top' : 'on'}` : ''}`);
    return answer;
  }, by, person);
  sessions.ask = (route, by, person) => { if (route === 'completion') log.push(`${by} completion`); return ask(route, by, person); };
  /** What has gone out since the last look. */
  return () => log.splice(0);
}
