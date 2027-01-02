import type { Sessions } from '../account/sessions.ts';
import type { SecureStore } from '../account/vault.ts';
import type { Answered, GlowApi } from '../api/glow-api.ts';
import type { Clock } from '../api/transport.ts';
import type { NotificationSettings } from '../contracts/generated/gapp-api-v1.ts';
import { newKey } from '../member/change.ts';
import { NotificationClient } from './client.ts';
import { Installation } from './installation.ts';
import { asksOf, NotificationStore, type By, type Device } from './store.ts';
import { NotificationTransportError, type NotificationTransport } from './transport.ts';

/** Who a request is for, as the sessions gave them, and who asks: the app by itself or the person (AC2's brief, D4; AC3's, D4). */
export type Asker = Readonly<{ person: object; by: By }>;

const CONTRACT = 'gapp-api-v1';
/** The app's client has read each answer already, and hands on its data alone, without Glow's ID for the request. This one names none. */
const NO_REQUEST = '00000000-0000-4000-8000-000000000000';
/**
 * An answer as the client's boundary reads one: the data in its envelope, a refusal as the contract's error, and nothing for an answer
 * that was none. Whoever is no longer signed in is told so, and by then the store holds nothing of theirs. A request that nothing
 * answered throws, as the transport's interface has it.
 */
function body(answer: Answered<NotificationSettings> | { kind: 'signed_out' }): unknown {
  switch (answer.kind) {
    case 'data': return { contract_version: CONTRACT, request_id: NO_REQUEST, data: answer.data };
    case 'refused': return { contract_version: CONTRACT, request_id: NO_REQUEST, code: answer.code, retryable: answer.retryable };
    case 'unauthenticated': case 'signed_out': return { contract_version: CONTRACT, request_id: NO_REQUEST, code: 'unauthenticated', retryable: false };
    case 'fault': return null;
    case 'no_answer': throw new NotificationTransportError();
  }
}

/**
 * The transport of Glow's own routes (AC3's brief, D12; F12 on the server, `services/api/glow_notifications`). Each request goes
 * through the sessions, which alone renew the token, send for nobody but the person named, and stop after two refreshes without an
 * answer; the three routes of `GlowApi` carry the header that names the installation, and no other request does.
 */
export const serverTransport = (api: GlowApi, sessions: Pick<Sessions, 'other'>): NotificationTransport<Asker> => Object.freeze<NotificationTransport<Asker>>({
  settings: async ({ person, by }, installation) => body(await sessions.other(token => api.notifications(installation, token), by, person)),
  device: async ({ person, by }, installation, intent) => body(await sessions.other(token => api.device(installation, intent, token), by, person)),
  notifications: async ({ person, by }, installation, intent) => body(await sessions.other(token => api.saveNotifications(installation, intent, token), by, person)),
});

/**
 * The notification settings on Glow's own server: P06.3's client and store, on the transport above. `store` is the phone's secure
 * storage and `draw` the phone's own way to a random ID, for this installation's (`installation.ts`). `device` is the named stand-in
 * for the platform's permission and the push token, which a run against the server gives; a phone has none until P09.2, and then
 * turning a kind on says that this version cannot. With no `draw` no ID is drawn. `meet` is for the sessions: whoever is there now, or null.
 */
export function serverNotifications({ api, sessions, store, draw, clock, device }: { api: GlowApi; sessions: Pick<Sessions, 'other'>; store: SecureStore; draw?: (() => string) | undefined; clock: Clock; device?: Device | null | undefined }) {
  const installation = new Installation(store, draw ?? null), client = new NotificationClient(serverTransport(api, sessions));
  // A command's key is the time and random characters, as the member's own commands have it: no two starts of the app make the same one (C-14).
  const settings = new NotificationStore({ client, device: device ?? null, installation: () => installation.get(), key: () => newKey(clock.now()) });
  return { store: settings, meet: (person: object | null): void => settings.meet(person && asksOf(client, by => ({ person, by }))) };
}
