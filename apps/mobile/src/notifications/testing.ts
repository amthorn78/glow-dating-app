/** A stand-in for F12 on Glow's own server, and the world of the server composition's tests. No screen and no root imports this module. */
import { ANSWERS, ORIGIN, settle, world, type Held as Session, type Reply, type Request } from '../account/testing.ts';
import { GlowApi, INSTALLATION_HEADER, isIdentifier, NOTIFICATION_ROUTES } from '../api/glow-api.ts';
import { Transport } from '../api/transport.ts';
import type { DeviceIntent, NotificationIntent } from '../contracts/generated/gapp-api-v1.ts';
import { INSTALLATION_NAME } from './installation.ts';
import { serverNotifications } from './server.ts';
import { standInDevice } from './stand-in.ts';
import type { By, Device } from './store.ts';

type Registration = { state: 'active' | 'revoked'; version: number; by: Session; token: string | null };
type Refusal = Readonly<{ status: number; code: string; retryable?: boolean }>;
const refuse = (status: number, code: string, retryable = false): Refusal => ({ status, code, retryable });

/**
 * As much of F12 as the client turns on, by the rules of `services/api/glow_domain/notifications.py`: a registration for each
 * account and installation, with its view revision; the account's two settings; a key that is known answers with what is held
 * now; and a session that has ended has its registrations revoked (SV4's D23). The run against the real server is the journey's.
 */
export class PlayNotifications {
  /** By account and then by installation. */
  readonly registrations = new Map<string, Map<string, Registration>>();
  readonly settings = new Map<string, { match: boolean; message: boolean }>();
  readonly #done = new Map<string, string>();
  /** The commands that took effect, by what they did. No token and no installation is in it. */
  readonly applied: string[] = [];

  of(address: string, installation: string): Registration | undefined {
    const found = this.registrations.get(address)?.get(installation);
    // F12's `logout`, which the server runs for a session that has ended: its registrations are revoked.
    if (found?.state === 'active' && !found.by.alive) Object.assign(found, { state: 'revoked', version: found.version + 1, token: null });
    return found;
  }
  /** Another phone of the same account saves the settings: every registration of the account moves on. */
  elsewhere(address: string, match: boolean, message: boolean) {
    this.settings.set(address, { match, message });
    for (const each of this.registrations.get(address)?.values() ?? []) each.version += 1;
  }
  /** How many tokens the stand-in's store holds. */
  get tokens(): number { return [...this.registrations.values()].flatMap(all => [...all.values()]).filter(({ token }) => token !== null).length; }

  readonly own = ({ path, method, headers, body }: Request, session: Session | undefined): Reply | undefined => {
    const route = Object.values(NOTIFICATION_ROUTES).find(each => each.path === path && each.method === method);
    if (!route) return undefined;
    if (!session) return ANSWERS.error(401, 'unauthenticated');
    const installation = headers[INSTALLATION_HEADER];
    const answer = !isIdentifier(installation) ? refuse(400, 'invalid_request')
      : route === NOTIFICATION_ROUTES.settings ? this.#view(session.address, installation)
        : route === NOTIFICATION_ROUTES.device ? this.#device(session, installation, body as unknown as DeviceIntent) : this.#save(session, installation, body as unknown as NotificationIntent);
    return 'status' in answer ? ANSWERS.error(answer.status, answer.code, answer.retryable) : { status: 200, body: { contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', data: answer } };
  };

  #view(address: string, installation: string): { kind: 'notifications' } | Refusal {
    const found = this.of(address, installation), { match, message } = this.settings.get(address) ?? { match: false, message: false };
    return found ? { kind: 'notifications', version: found.version, match_notifications: match, message_notifications: message, device_state: found.state } as { kind: 'notifications' } : refuse(404, 'not_found');
  }
  /** A key that is known answers with what is held now, and one that comes with another intent is a conflict. */
  #known(address: string, operation: string, intent: DeviceIntent | NotificationIntent, installation: string): { kind: 'notifications' } | Refusal | null {
    const slot = `${address} ${operation} ${intent.meta.idempotency_key}`, text = JSON.stringify([installation, intent]), before = this.#done.get(slot);
    if (before === undefined) { this.#done.set(slot, text); return null; }
    return before === text ? this.#view(address, installation) : refuse(409, 'idempotency_conflict');
  }
  #forget(address: string, operation: string, intent: DeviceIntent | NotificationIntent) { this.#done.delete(`${address} ${operation} ${intent.meta.idempotency_key}`); }

  #device(session: Session, installation: string, intent: DeviceIntent): { kind: 'notifications' } | Refusal {
    const { address } = session;
    if (intent.device_id !== installation) return refuse(403, 'forbidden');
    const known = this.#known(address, 'device', intent, installation);
    if (known) return known;
    // A refusal leaves no record of its key.
    const refused = (refusal: Refusal) => { this.#forget(address, 'device', intent); return refusal; };
    const current = this.of(address, installation);
    if (intent.meta.expected_version !== (current?.version ?? 0)) return refused(refuse(409, 'stale_version'));
    if (intent.action === 'revoke') {
      if (current?.state !== 'active') return refused(refuse(409, 'state_conflict'));
      Object.assign(current, { state: 'revoked', version: current.version + 1, token: null }); this.applied.push('revoke');
      return this.#view(address, installation);
    }
    // An installation that is active for another account is theirs no longer: a transfer.
    for (const [other, all] of this.registrations) { const theirs = other === address ? undefined : all.get(installation); if (theirs?.state === 'active') { Object.assign(theirs, { state: 'revoked', version: theirs.version + 1, token: null }); this.applied.push('transfer'); } }
    const mine = this.registrations.get(address) ?? new Map<string, Registration>();
    this.registrations.set(address, mine);
    mine.set(installation, { state: 'active', version: (current?.version ?? 0) + 1, by: session, token: intent.provider_token });
    this.applied.push(current?.state === 'active' ? 'rotate' : 'register');
    return this.#view(address, installation);
  }

  #save({ address }: Session, installation: string, intent: NotificationIntent): { kind: 'notifications' } | Refusal {
    const known = this.#known(address, 'notifications', intent, installation);
    if (known) return known;
    const refused = (refusal: Refusal) => { this.#forget(address, 'notifications', intent); return refusal; };
    const current = this.of(address, installation);
    if (current?.state !== 'active') return refused(refuse(409, 'state_conflict'));
    if (intent.meta.expected_version !== current.version) return refused(refuse(409, 'stale_version'));
    this.settings.set(address, { match: intent.match_notifications, message: intent.message_notifications });
    for (const each of this.registrations.get(address)!.values()) each.version += 1;
    this.applied.push('settings');
    return this.#view(address, installation);
  }
}

/** The requests to the three routes, as they went: the installation that each named is told apart from the others, and never given. */
export type Sent = Readonly<{ route: keyof typeof NOTIFICATION_ROUTES; body: string | undefined; named: boolean; bearer: string | undefined }>;

/**
 * The world of the account's tests, with F12's three routes, and the notification settings composed on it as `createClient`
 * composes them. `device` is the stand-in for the permission and the token, or null for a phone that has none; `draw` draws
 * the installation's ID, and counts how often.
 */
export function notificationWorld({ device = standInDevice() as Device | null, draw = () => crypto.randomUUID() as string }: { device?: Device | null; draw?: () => string } = {}) {
  const base = world(), glow = new PlayNotifications(), drawn: string[] = [], handed: By[] = [];
  base.server.own = glow.own;
  const open = async () => {
    const client = await base.open(), api = new GlowApi(new Transport(ORIGIN, base.server.fetch, base.clock));
    // Each request that is handed to the sessions, with who asks: also one that they then send for nobody.
    const other = client.sessions.other.bind(client.sessions);
    client.sessions.other = (send, by, person) => { handed.push(by); return other(send, by, person); };
    const composed = serverNotifications({ api, sessions: client.sessions, store: base.store, clock: base.clock, device, draw: () => { const id = draw(); drawn.push(id); return id; } });
    // As `createClient` wires it: the sessions tell each store, before anything is stored or sent.
    client.sessions.onPerson = person => { client.member.meet(person); composed.meet(person); };
    return { ...client, notifications: composed.store };
  };
  const signedIn = async (address = 'someone@example.invalid') => { const client = await open(); await client.account.signIn(address, 'a long password'); return client; };
  /** What went to the three routes. */
  const sent = (): Sent[] => base.server.asked.flatMap(({ path, method, headers, init }) => {
    const route = (Object.keys(NOTIFICATION_ROUTES) as (keyof typeof NOTIFICATION_ROUTES)[]).find(name => NOTIFICATION_ROUTES[name].path === path && NOTIFICATION_ROUTES[name].method === method);
    return route ? [{ route, body: init.body as string | undefined, named: isIdentifier(headers[INSTALLATION_HEADER]), bearer: headers.Authorization }] : [];
  });
  /** The installation's ID as the phone's secure storage holds it, for a test to look for where it must not be. */
  const installation = () => base.store.entries.get(INSTALLATION_NAME) ?? null;
  return { ...base, glow, open, signedIn, sent, drawn, handed, installation };
}
export const quiet = async (turns = 8) => { for (let turn = 0; turn < turns; turn++) await settle(); };
