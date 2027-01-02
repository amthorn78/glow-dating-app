/** Test doubles for the client's own tests. No screen and no root imports this module. */
import { randomUUID } from 'node:crypto';
import type { Clock, Fetch } from '../api/transport.ts';
import { createClient } from './client.ts';
import type { SecureStore } from './vault.ts';

/** Secure storage that outlives a client, as a phone's outlives the app. It can refuse, as a locked phone's does. */
export class LastingStore implements SecureStore {
  readonly entries = new Map<string, string>();
  readonly log: { act: 'write' | 'remove'; name: string; value: string | null }[] = [];
  /** Which operations fail now. */
  refuses: (act: 'read' | 'write' | 'remove', name: string) => boolean = () => false;
  async read(name: string) { this.#asked('read', name); return this.entries.get(name) ?? null; }
  async write(name: string, value: string) { this.#asked('write', name); this.log.push({ act: 'write', name, value }); this.entries.set(name, value); }
  async remove(name: string) { this.#asked('remove', name); this.log.push({ act: 'remove', name, value: null }); this.entries.delete(name); }
  #asked(act: 'read' | 'write' | 'remove', name: string) { if (this.refuses(act, name)) throw new Error('refused'); }
}

/** A clock that only the test moves. */
export class TestClock implements Clock {
  #now = 1_000_000;
  #waiting: { at: number; then: () => void }[] = [];
  now() { return this.#now; }
  after(milliseconds: number, then: () => void) {
    const entry = { at: this.#now + milliseconds, then };
    this.#waiting.push(entry);
    return () => { this.#waiting = this.#waiting.filter(other => other !== entry); };
  }
  move(milliseconds: number) {
    this.#now += milliseconds;
    const due = this.#waiting.filter(entry => entry.at <= this.#now);
    this.#waiting = this.#waiting.filter(entry => entry.at > this.#now);
    for (const { then } of due) then();
  }
}

export const ORIGIN = 'https://glow.example.test';
export type Request = { path: string; method: string; headers: Record<string, string>; body: Record<string, string>; init: RequestInit };
export type Reply = { status: number; body: unknown };
export type Held = { address: string; refresh: string; access: Set<string>; alive: boolean };

/** What becomes of the next request to a path: it never arrives, its answer is lost or is another one, or it is refused with this answer and nothing of it is done. */
export type Upset = 'never' | 'lost' | ((answer: Reply, request: Request) => Reply | Promise<Reply>) | Reply;

const flows = (pending?: 'verify_email' | 'password_reset_by_code') => [{ id: 'login' }, { id: 'signup' }, ...(pending === 'verify_email' ? [{ id: pending, is_pending: true }] : []),
  { id: 'password_reset_by_code', is_pending: pending === 'password_reset_by_code' }];
export const ANSWERS = {
  user: { id: 1, display: 'g0123456789abcdef', email: 'someone@example.invalid', has_usable_password: true, username: 'g0123456789abcdef' },
  bare: (status: number): Reply => ({ status, body: { status } }),
  refused: (code: string, param?: string): Reply => ({ status: 400, body: { status: 400, errors: [{ message: 'The service\'s own words.', code, ...(param && { param }) }] } }),
  unauthenticated: (): Reply => ({ status: 401, body: { status: 401, data: { flows: flows() }, meta: { is_authenticated: false } } }),
  codeSent: (step: 'verify_email' | 'password_reset_by_code', token: string): Reply => ({ status: 401, body: { status: 401, data: { flows: flows(step) }, meta: { is_authenticated: false, session_token: token } } }),
  gone: (): Reply => ({ status: 410, body: { status: 410, data: { flows: flows() }, meta: { is_authenticated: null } } }),
  signedIn: (access: string, refresh: string): Reply => ({ status: 200, body: { status: 200, data: { user: ANSWERS.user, methods: [{ method: 'password', at: 1798221821.61, email: 'someone@example.invalid' }] },
    meta: { is_authenticated: true, session_token: 'new-session-token-0123456789', access_token: access, refresh_token: refresh } } }),
  renewed: (access: string, refresh: string): Reply => ({ status: 200, body: { status: 200, data: { access_token: access, refresh_token: refresh } } }),
  codeRight: (): Reply => ({ status: 200, body: { status: 200, data: { user: ANSWERS.user } } }),
  access: (state = 'active', session_state = 'valid'): Reply => ({ status: 200, body: { contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7',
    data: { kind: 'account_access', account_id: 'b5197f0c-027d-47b3-9e7f-5cf00dc9d18c', version: 2, state, session_state } } }),
  error: (status: number, code: string, retryable = false): Reply => ({ status, body: { contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', code, retryable } }),
};
export const reply = ({ status, body }: Reply) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/**
 * As much of the server as custody turns on, in the forms that the composed server was seen to
 * answer in: a refresh token works once, a used one ends its session, and a sign-out answers 401
 * whether it ended anything or not. The run against the real server is `journey/client.test.ts`.
 */
export class PlayServer {
  readonly asked: Request[] = [];
  readonly sessions: Held[] = [];
  #made = 0;
  readonly #upsets: { path: string; upset: Upset }[] = [];
  /** Glow's other own routes, and the photo store's door, for whoever tests what stands on a session (`member/testing.ts`). */
  own: ((request: Request, session: Held | undefined) => Reply | undefined) | null = null;
  /** No request arrives while this is set. */
  away = false;

  upset(path: string, ...upsets: (Upset)[]) { for (const upset of upsets) this.#upsets.push({ path, upset }); }
  count(path: string, method?: string) { return this.asked.filter(request => request.path.endsWith(path) && (!method || request.method === method)).length; }
  end(session: Held) { session.alive = false; }

  readonly fetch: Fetch = async (input, init) => {
    const url = new URL(input);
    const request: Request = { path: url.pathname, method: init.method!, headers: init.headers as Record<string, string>, body: typeof init.body === 'string' ? JSON.parse(init.body) as Record<string, string> : {}, init };
    if (url.origin !== ORIGIN) throw new Error('another origin');
    this.asked.push(request);
    await Promise.resolve();
    const at = this.#upsets.findIndex(({ path }) => request.path.endsWith(path));
    const upset = at < 0 ? undefined : this.#upsets.splice(at, 1)[0]!.upset;
    if (this.away || upset === 'never') throw new TypeError('no connection');
    if (typeof upset === 'object') return reply(upset);
    const answer = this.#answer(request);
    if (upset === 'lost') throw new TypeError('the connection closed');
    return reply(upset ? await upset(answer, request) : answer);
  };

  #token(kind: string) { return `${kind}-token-${String(++this.#made).padStart(12, '0')}`; }
  #pair(session: Held): [string, string] {
    const access = this.#token('access'); session.access.add(access); session.refresh = this.#token('refresh');
    return [access, session.refresh];
  }
  #answer({ path, method, headers, body, init }: Request): Reply {
    const bearer = headers.Authorization?.replace(/^Bearer /, ''), session = this.sessions.find(held => held.alive && bearer && held.access.has(bearer));
    if (path === '/api/v1/account/access') return session ? ANSWERS.access() : ANSWERS.error(401, 'unauthenticated');
    if (this.own && !path.startsWith('/_allauth/')) return this.own({ path, method, headers, body, init }, session) ?? ANSWERS.error(404, 'not_found');
    switch (`${method} ${path.replace('/_allauth/app/v1/', '')}`) {
      case 'POST auth/signup': return ANSWERS.codeSent('verify_email', this.#token('session'));
      case 'POST auth/login': case 'POST auth/email/verify': {
        const opened: Held = { address: body.email ?? '', refresh: '', access: new Set(), alive: true };
        this.sessions.push(opened);
        return ANSWERS.signedIn(...this.#pair(opened));
      }
      case 'POST auth/password/request': return ANSWERS.codeSent('password_reset_by_code', this.#token('session'));
      case 'GET auth/password/reset': return ANSWERS.codeRight();
      case 'POST auth/password/reset': return ANSWERS.unauthenticated();
      case 'DELETE auth/session': { if (session) session.alive = false; return ANSWERS.unauthenticated(); }
      case 'POST tokens/refresh': {
        const known = this.sessions.find(held => held.alive && held.refresh === body.refresh_token);
        if (known) return ANSWERS.renewed(...this.#pair(known));
        const used = Number(body.refresh_token?.slice(-12));
        // A token that was good once and is not the last one: its session ends.
        for (const held of this.sessions) if (held.alive && [...held.access].some(access => Number(access.slice(-12)) === used - 1)) held.alive = false;
        return ANSWERS.bare(400);
      }
      default: return ANSWERS.error(404, 'not_found');
    }
  }
}

export function world() {
  const server = new PlayServer(), store = new LastingStore(), clock = new TestClock();
  /** Opens the app: a new client over the same secure storage. */
  const open = async () => { const client = createClient({ origin: ORIGIN, fetch: server.fetch, store, clock, installation: randomUUID }); await client.account.start(); return client; };
  const signedIn = async () => { const client = await open(); await client.account.signIn('someone@example.invalid', 'a long password'); return client; };
  const entries = () => Object.fromEntries([...store.entries].map(([name, value]) => [name, JSON.parse(value) as Record<string, unknown>]));
  return { server, store, clock, open, signedIn, entries };
}
/** Lets every promise that is ready run. */
export const settle = () => new Promise<void>(resolve => { setImmediate(resolve); });

/**
 * A client that can be stopped, as a phone stops an app: from the given operation on, nothing it
 * asks of secure storage or of the server comes back. `done` says whether the last one still took effect.
 */
export function stoppable(server: Pick<PlayServer, 'fetch'>, store: SecureStore) {
  let left = Infinity, done = false, count = 0, halt = () => undefined as void;
  const stopped = new Promise<void>(resolve => { halt = resolve; });
  const never = () => new Promise<never>(() => undefined);
  const through = async <Result>(act: () => Promise<Result>): Promise<Result> => {
    count += 1;
    if (left <= 0) return never();
    left -= 1;
    if (left > 0) return act();
    if (done) await act().catch(() => undefined);
    halt();
    return never();
  };
  return {
    fetch: ((input, init) => through(() => server.fetch(input, init))) as Fetch,
    store: { read: name => through(() => store.read(name)), write: (name, value) => through(() => store.write(name, value)), remove: name => through(() => store.remove(name)) } as SecureStore,
    /** Stops at the operation with this number from now on, the first one being 1. */
    stopAt(operation: number, tookEffect: boolean) { left = operation; done = tookEffect; count = 0; },
    get operations() { return count; },
    /** Resolves once it has stopped. */
    stopped,
  };
}
