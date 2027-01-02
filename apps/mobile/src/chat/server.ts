import type { Sessions } from '../account/sessions.ts';
import type { GlowApi } from '../api/glow-api.ts';
import type { Clock } from '../api/transport.ts';
import { ChatClient } from './client.ts';
import { glowChatTransport } from './server-transport.ts';
import { ChatStore, type ChatTimers } from './store.ts';

/** D4: elsewhere in the app the matches are read every 60 seconds, for the dot. */
export const MATCHES_ELSEWHERE_MS = 60_000;

/** The store's intervals on the app's own clock, so that a test moves them. */
const clockTimers = (clock: Clock): ChatTimers => ({
  setInterval: (callback, milliseconds) => { const timer = { stop: () => undefined as void }, arm = () => { timer.stop = clock.after(milliseconds, () => { arm(); callback(); }); }; arm(); return timer; },
  clearInterval: timer => { (timer as { stop: () => void }).stop(); },
});

/**
 * The matches and the conversations on Glow's own server (AC3's brief, D4, D10 and D11): the chat's client and store, on a transport of
 * Glow's own routes. `createClient` makes one, beside the member's store, and tells it what it tells that one: whose it is (`meet`), by
 * the sessions, and from the account that the session is good, that the app is in front, and that it is not. The store takes the app for
 * being in front only once the server has said that the session is good: nothing of a person is asked for before that.
 */
export function serverChat({ api, sessions, clock }: { api: GlowApi; sessions: Sessions; clock: Clock }) {
  let person: object | null = null, inFront = true, good = false;
  /** What the store knows a person by, another one for each who comes and after each sign-out: it is never given the session, which is for the transport alone. */
  let number = 0;
  const owners = new Set<() => void>(), activities = new Set<(state: string) => void>();
  const activity = () => inFront && good ? 'active' : 'background', tell = () => { const state = activity(); for (const listener of [...activities]) listener(state); };
  const store = new ChatStore({
    owner: { key: () => number, present: () => person !== null, subscribe: listener => { owners.add(listener); return () => { owners.delete(listener); }; } },
    authority: null, client: new ChatClient(glowChatTransport({ api, sessions, whose: () => person })), timers: clockTimers(clock), elsewhereMs: MATCHES_ELSEWHERE_MS,
    activity: { current: activity, subscribe: listener => { activities.add(listener); return () => { activities.delete(listener); }; } },
  });
  return {
    store,
    /** Told by the sessions, before anything is stored or sent, that the open one has gone or that another has come: everything of the earlier one goes. */
    meet(next: object | null): void { person = next; number += 1; good = false; for (const listener of [...owners]) listener(); tell(); },
    /** The server has said that the session is good. */
    opened(): Promise<void> { good = true; tell(); return Promise.resolve(); },
    here(): void { inFront = true; tell(); },
    front(): Promise<void> { return Promise.resolve(); },
    away(): void { inFront = false; tell(); },
  };
}
