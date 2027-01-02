import { randomUUID } from 'node:crypto';
import { LastingStore } from '../src/account/testing.ts';
import { createClient } from '../src/account/client.ts';
import type { Clock, Fetch } from '../src/api/transport.ts';
import { standInDevice } from '../src/notifications/stand-in.ts';
import { counted, recordAnswer, recordRequest, SERVER } from './harness.ts';

/** What becomes of a request to the real server, or of its answer. A `Promise` holds the request back until it is kept. */
export type Upset = 'never' | 'lost' | 'token refused' | Promise<unknown> | ((response: Response) => Promise<Response>);

/** Every phone of the run, of both files: they share one process. */
export const PHONES: Phone[] = [];
/** A phone: its secure storage, its clock and its connection, which outlive the app that is opened on it. */
export class Phone {
  readonly store = new LastingStore();
  readonly asked: { route: string; method: string; body: unknown }[] = [];
  /** Each request with whether it named an installation, and which: for the case that looks where that header goes. */
  readonly named: { route: string; installation: string | undefined }[] = [];
  readonly #upsets: { route: string; upset: Upset }[] = [];
  #ahead = 0;
  away = false;
  readonly clock: Clock = { now: () => Date.now() + this.#ahead, after: (milliseconds, then) => { const timer = setTimeout(then, milliseconds); timer.unref(); return () => { clearTimeout(timer); }; } };
  constructor() { PHONES.push(this); }
  move(milliseconds: number) { this.#ahead += milliseconds; }
  /** Of the next requests to a route; one that names its method, as in `POST /api/v1/profile`, waits for that one. */
  upset(route: string, ...upsets: Upset[]) { for (const upset of upsets) this.#upsets.push({ route, upset }); }
  count(route: string) { return this.asked.filter(request => request.route.endsWith(route)).length; }
  entries() { return Object.fromEntries([...this.store.entries].map(([name, value]) => [name, JSON.parse(value) as Record<string, string>])); }
  /** The commands to Glow's own routes, each as it went. */
  commands() { return this.asked.filter(({ route, method }) => method === 'POST' && route.startsWith(`${SERVER}/api/`)).map(({ body }) => body as string); }

  readonly fetch: Fetch = async (input, init) => {
    this.asked.push({ route: input, method: init.method!, body: init.body });
    this.named.push({ route: input, installation: (init.headers as Record<string, string> | undefined)?.['Glow-Installation-Id'] });
    const at = this.#upsets.findIndex(({ route }) => `${init.method} ${input.replace(SERVER, '')}`.endsWith(route)), upset = at < 0 ? undefined : this.#upsets.splice(at, 1)[0]!.upset;
    if (this.away || upset === 'never') throw new TypeError('no connection');
    counted(input);
    // One changed letter in the signature: the server refuses it as it refuses one that it has let go.
    const headers = { ...init.headers as Record<string, string> };
    if (upset === 'token refused') headers.Authorization = headers.Authorization!.replace(/.{5}$/, tail => tail.startsWith('A') ? `B${tail.slice(1)}` : `A${tail.slice(1)}`);
    recordRequest(headers, typeof init.body === 'string' ? init.body : undefined);
    if (upset instanceof Promise) await upset;
    const response = await fetch(input, { ...init, headers }), text = await response.text();
    recordAnswer(text);
    if (upset === 'lost') throw new TypeError('the connection closed');
    const answer = new Response(text, { status: response.status, headers: response.headers });
    return typeof upset === 'function' ? upset(answer) : answer;
  };
  /**
   * The app opened on this phone. `whose` is whoever is signed in there, as the sessions name them: a request of the test's own goes out
   * through the sessions in their name and in nobody else's. The permission and the push token are the named stand-in's (AC3's brief, D12).
   */
  async open() {
    const client = createClient({ origin: SERVER, fetch: this.fetch, store: this.store, clock: this.clock, installation: randomUUID, device: standInDevice() }), tell = client.sessions.onPerson;
    let person: object | null = null;
    client.sessions.onPerson = each => { person = each; tell(each); };
    await client.account.start();
    return { ...client, whose: () => person };
  }
}
