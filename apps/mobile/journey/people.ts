/**
 * Helpers for the run of two people without a browser (AC3's brief, D17; AC3-B, part 8): how a test waits for what a store reads by
 * itself, and how somebody sends a request of their own, past the stores, through their own sessions and in their own name.
 */
import { GlowApi, type Answered } from '../src/api/glow-api.ts';
import { Transport } from '../src/api/transport.ts';
import { SERVER } from './harness.ts';
import type { Phone } from './phone.ts';

type Client = Awaited<ReturnType<Phone['open']>>;

/**
 * Waits until something is so, for as long as a request and its answer can take. Where the server's own worker has to do something first, as
 * it does before a message counts as arrived, `again` asks as a person who presses would, every half second. It says what did not come, and never a value.
 */
export async function eventually(is: () => boolean, what: string, again: (() => void) | null = null, within = 20_000): Promise<void> {
  for (let from = Date.now(), asked = 0; !is();) {
    if (Date.now() - from > within) throw new Error(`${what} did not come within ${within / 1000} seconds`);
    if (again && Date.now() - asked >= 500) { asked = Date.now(); again(); }
    await new Promise(resolve => { setTimeout(resolve, 25); });
  }
}

/**
 * A request of the test's own, in the name of whoever is signed in on a phone and of nobody else: it goes through their sessions, with
 * their token. What comes back is the kind of the answer and, for a refusal, its code: nothing that a failure would print holds more.
 */
export async function asks<Data>({ phone, client }: { phone: Phone; client: Client }, send: (api: GlowApi, token: string) => Promise<Answered<Data>>): Promise<string> {
  const api = new GlowApi(new Transport(SERVER, phone.fetch, phone.clock));
  const answer = await client.sessions.other(token => send(api, token), 'person', client.whose());
  return answer.kind === 'refused' ? answer.code : answer.kind;
}
