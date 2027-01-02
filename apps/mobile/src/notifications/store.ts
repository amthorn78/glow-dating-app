import type { DeviceIntent, NotificationIntent, NotificationSettings } from '../contracts/generated/gapp-api-v1.ts';
import type { OnboardingSnapshot } from '../onboarding/store.ts';
import { NotificationFailure, type NotificationClient, type NotificationFailureCode, type SettingsRead } from './client.ts';
import type { NotificationKind } from './copy.ts';
import type { PermissionSeam } from './permission.ts';
import type { SessionHandle, SessionRelay } from './transport.ts';

/** The onboarding account the samples' store follows: its snapshot and changes (P06.3, D7). */
export type OwnerSource = Readonly<{ getSnapshot: () => OnboardingSnapshot; subscribe: (listener: () => void) => () => void }>;
/** Where this installation's push token comes from. Its implementations are synthetic: the samples' source, and the named stand-in of a run (D6; AC3's brief, D12). */
export type TokenSource = Readonly<{ next: () => string }>;
/** The platform's permission and this installation's push token. Both are P09.2's: until then a run has a named stand-in for them, and a phone has none. */
export type Device = Readonly<{ permission: PermissionSeam; tokens: TokenSource }>;
/** Who asks: the app by itself, as a page opens, or the person, by a press (`by` in `src/account/sessions.ts`). The samples' transport does not tell them apart. */
export type By = 'app' | 'person';
/** The three requests, for the one the store acts for now, each for this installation. */
export type Asks = Readonly<{
  read: (installation: string, by: By) => Promise<SettingsRead>;
  device: (installation: string, intent: DeviceIntent, by: By) => Promise<NotificationSettings>;
  save: (installation: string, intent: NotificationIntent, by: By) => Promise<NotificationSettings>;
}>;
/** The client's requests for one session, as the transport names it. */
export const asksOf = <Session>(client: NotificationClient<Session>, session: (by: By) => Session): Asks => Object.freeze({
  read: (installation, by) => client.read(session(by), installation),
  device: (installation, intent, by) => client.device(session(by), installation, intent),
  save: (installation, intent, by) => client.save(session(by), installation, intent),
});

export type NotificationState = Readonly<{
  status: 'idle' | 'loading' | 'ready' | 'error';
  /** What the screen shows for this device: both off unless this installation's registration is active. */
  match: boolean;
  message: boolean;
  deviceActive: boolean;
  /** The member's last attempt to turn a kind on was met by a denied permission. */
  denied: boolean;
  busy: boolean;
  error: NotificationFailureCode | null;
  /**
   * Why nothing was asked of Glow, where that is so, and there only while it is so. `this_version`: a kind was to be
   * turned on, and this version has neither the platform's permission nor a push token to give (P09.2).
   * `no_installation`: the phone's secure storage gave or took no ID for this installation. The samples have neither.
   */
  cannot?: 'this_version' | 'no_installation';
}>;
/** The samples' own composition (P06.3, D7): the onboarding account as the owner, Glow's API's stand-in for a session's start and end, a synthetic token and a fixed installation. It goes with them (AC3-E). */
type Samples = Readonly<{ owner: OwnerSource; client: NotificationClient; permission: PermissionSeam; tokens: TokenSource;
  sessions: SessionRelay; installation: string }>;
/**
 * The composition on Glow's own server (AC3's brief, D12; `server.ts`). Nobody is there until `meet` says so. `device` is
 * null on a phone until P09.2. `installation` gives this installation's ID once the phone's secure storage holds it, or null.
 */
export type OnGlow = Readonly<{ client: Intents; device: Device | null; installation: () => Promise<string | null>; key: () => string }>;
type Intents = Pick<NotificationClient<never>, 'deviceIntent' | 'settingsIntent'>;

const idle: NotificationState = Object.freeze({ status: 'idle', match: false, message: false, deviceActive: false, denied: false, busy: false, error: null });
const codeOf = (error: unknown): NotificationFailureCode => error instanceof NotificationFailure ? error.code : 'invalid_response';
let keySerial = 0;
const sampleKey = () => { keySerial += 1; return `notifications-${Date.now().toString(36)}-${keySerial}`; };

/** The current session of an active account, as the onboarding fixture holds it; `null` for any other state. */
export function currentSession(snapshot: OnboardingSnapshot): SessionHandle | null {
  const account = snapshot.account;
  if (!account || account.state !== 'active' || account.session_state !== 'valid') return null;
  return Object.freeze({ accountId: account.account_id, sessionId: `fixture-session-${snapshot.generation}` });
}
const same = (a: SessionHandle | null, b: SessionHandle | null) => a?.accountId === b?.accountId && a?.sessionId === b?.sessionId;

/**
 * The notification settings screen's presentation state (P06.3, Outcome 3). Every result comes
 * through the client boundary; nothing here authorizes anything. It runs in two compositions: the
 * samples', on their in-process fixture, and Glow's own server's (AC3's brief, D12; `server.ts`).
 *
 * - **Turning a kind on** is the only thing that consults the permission seam. While the answer is
 *   undetermined the seam asks once. Granted: the app registers this installation with a synthetic
 *   token unless its registration is already active (F12's register), then saves the settings with
 *   only that kind changed (F12's settings). Denied: nothing is saved and nothing is registered; the
 *   kind stays off and the screen says so in Glow's wording. Turning a kind off saves only that kind.
 *   Where this version has no permission and no token to give, nothing is asked of either, and the
 *   state says that it cannot (`cannot`).
 * - **Reads.** The screen shows both kinds off unless this installation's registration is active;
 *   an explicit absence means no registration. A reading as the page opens is the app's; one that a
 *   press asks for, and every command, is the person's (`by`).
 * - **The same press after no answer is the same command,** with its key and its bytes, for a
 *   registration and for a save of the settings: it took effect once at most. Another press is
 *   another command, and takes its place. To a command that it knows, Glow answers with what is held
 *   now: where that is not what was asked for, the store shows what is held and says `stale`.
 * - **The samples' account** (D7). There the store follows the onboarding account, as chat's store does. When the
 *   session it acts for ends by a logout or an account change, it sends this installation's revoke
 *   while Glow's API still holds that session as current, then clears the screen's state; Glow's API
 *   learns of the session's end once the revoke has settled, and its `logout` event revokes whatever
 *   the revoke did not reach. An expired session cannot revoke: its end alone ends its registrations.
 *   A response to a request made for an earlier session changes nothing.
 * - **On Glow's own server** the sessions tell the store who is there (`meet`), the moment the open
 *   session goes or another takes its place: everything of the earlier one goes at once, and **nothing is
 *   sent for them.** The server ends the registration of a session that ends (SV4's D23). Each request is
 *   for the one at its start, the sessions send it for nobody else, and its answer reaches nobody after them.
 * - **Custody.** A token exists only inside the register intent it was minted for, kept only to retry
 *   that same intent; it is never in the state, shown or logged. Nor is the installation's ID, which
 *   ends a registration for whoever knows it (DM-101, AM7): on Glow's own server it is asked for with
 *   each request, and held in no field that anything can print.
 */
export class NotificationStore {
  private state: NotificationState = idle;
  private readonly listeners = new Set<() => void>();
  private readonly intents: Intents;
  private readonly device: Device | null;
  private readonly installed: string | (() => Promise<string | null>);
  private readonly key: () => string;
  /** The samples' own: the account that the store follows, and what is told of a session's start and end. Null on Glow's own server. */
  private readonly samples: Samples | null;
  private session: SessionHandle | null = null;
  /** The requests of whoever the store acts for now, or null for nobody. */
  private asks: Asks | null = null;
  /** Advanced by each change of session: a response to an earlier request is never used. */
  private epoch = 0;
  /** This installation's registration as Glow last answered: its state and view revision. */
  private registration: 'none' | 'active' | 'revoked' = 'none';
  private version = 0;
  private settings: Readonly<{ match: boolean; message: boolean }> = Object.freeze({ match: false, message: false });
  /** A register intent whose response was not received: retried as is, same key and token. It holds the token and the installation's ID, so nothing can print it. */
  #register: DeviceIntent | null = null;
  /** A save of the settings whose response was not received, with the press that it was for: the same press sends it again as it is. */
  #save: Readonly<{ kind: NotificationKind; on: boolean; intent: NotificationIntent }> | null = null;
  private ownerScheduled = false;
  constructor(options: Samples | OnGlow) {
    if ('owner' in options) {
      this.samples = options; this.intents = options.client; this.device = Object.freeze({ permission: options.permission, tokens: options.tokens });
      this.installed = options.installation; this.key = sampleKey;
      this.follow(currentSession(options.owner.getSnapshot()));
      if (this.session) options.sessions.started(this.session);
      options.owner.subscribe(() => this.ownerChanged());
    } else {
      this.samples = null; this.intents = options.client; this.device = options.device; this.installed = options.installation; this.key = options.key;
    }
  }
  readonly subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  readonly getSnapshot = () => this.state;
  /** `cannot` is kept unless it is named: null takes it away. A listener that throws stops neither a sign-out nor the listeners after it: its error is raised by itself. */
  private publish(patch: Partial<Omit<NotificationState, 'cannot'>>, cannot: NotificationState['cannot'] | null = this.state.cannot ?? null) {
    const held: Omit<NotificationState, 'cannot'> = { status: this.state.status, match: this.state.match, message: this.state.message, deviceActive: this.state.deviceActive, denied: this.state.denied, busy: this.state.busy, error: this.state.error };
    this.state = Object.freeze({ ...held, ...patch, ...(cannot && { cannot }) });
    for (const listener of this.listeners) try { listener(); } catch (error) { queueMicrotask(() => { throw error; }); }
  }
  /** This installation's ID for one request: the samples' fixed one at once; the phone's own once its secure storage has answered, or null. */
  private installation(): string | Promise<string | null> { return typeof this.installed === 'string' ? this.installed : this.installed(); }

  /** Adopts a validated answer about this installation. */
  private adopt(settings: NotificationSettings | null) {
    if (!settings) {
      this.registration = 'none'; this.version = 0; this.settings = Object.freeze({ match: false, message: false });
    } else {
      this.registration = settings.device_state; this.version = settings.version;
      this.settings = Object.freeze({ match: settings.match_notifications, message: settings.message_notifications });
    }
    const active = this.registration === 'active';
    this.publish({ status: 'ready', deviceActive: active, match: active && this.settings.match, message: active && this.settings.message });
  }
  /** What a press came to, where it is no success. A stale answer has the settings read again, for the one whose press it was and for nobody after them. */
  private failed(error: unknown, epoch: number) {
    const code = codeOf(error);
    this.publish({ busy: false, error: code, status: this.state.status === 'loading' ? 'error' : this.state.status });
    if (epoch === this.epoch && (code === 'stale' || code === 'not_active')) void this.load(false, 'person');
  }

  /** Reads this installation's settings: when the screen is shown, which is the app's own reading, and after a stale answer. */
  async load(clearError = true, by: By = 'app'): Promise<void> {
    const asks = this.asks, epoch = this.epoch;
    if (!asks) { this.publish(idle, null); return; }
    this.publish({ status: this.state.status === 'ready' ? 'ready' : 'loading', ...(clearError ? { error: null } : {}) }, clearError ? null : undefined);
    try {
      const found = this.installation(), installation = typeof found === 'string' ? found : await found.catch(() => null);
      // Each time that something is shown, a listener may have let somebody else in; so may the phone's storage have taken its time.
      if (epoch !== this.epoch) return;
      if (installation === null) { this.publish({ status: 'error' }, 'no_installation'); return; }
      const read = await asks.read(installation, by);
      if (epoch !== this.epoch) return;
      this.adopt(read.status === 'present' ? read.settings : null);
    } catch (error) {
      if (epoch !== this.epoch) return;
      this.publish({ status: 'error', error: codeOf(error) });
    }
  }
  /** The person asks for the settings again, after a reading that failed. */
  ask(): Promise<void> { return this.load(true, 'person'); }

  /** The member turns one kind on or off. */
  async setKind(kind: NotificationKind, on: boolean): Promise<void> {
    const asks = this.asks, epoch = this.epoch;
    if (!asks || this.state.busy || this.state.status !== 'ready') return;
    if (!on) {
      // Off: nothing to save while this installation's registration is not active; both already show off.
      if (this.registration !== 'active') return;
      this.publish({ busy: true, error: null, denied: false }, null);
      await this.save(asks, epoch, kind, false);
      return;
    }
    this.publish({ busy: true, error: null, denied: false }, null);
    // Each time that something is shown, a listener may have let somebody else in: nothing is said to them of a press that was not theirs.
    if (epoch !== this.epoch) return;
    // The permission and the token are the platform's: a version that has no way to either asks for neither, and says so (AC3's brief, D12).
    if (!this.device) { this.publish({ busy: false }, 'this_version'); return; }
    // The only place the permission is consulted: the member's own action of turning a kind on.
    let permission = this.device.permission.status();
    if (permission === 'undetermined') permission = await this.device.permission.request();
    if (epoch !== this.epoch) return;
    if (permission !== 'granted') {
      // Denied: nothing is saved and nothing is registered.
      this.publish({ busy: false, denied: true });
      return;
    }
    if (this.registration !== 'active' && !await this.register(asks, epoch, this.device)) return;
    await this.save(asks, epoch, kind, true);
  }

  /**
   * This installation's ID for a command, or null once the press is over: for somebody who has gone by then, or where the phone holds none.
   * The samples' fixed one is there at once, with no turn in between, as it was before the phone's own came to be asked for.
   */
  private named(found: string | null, epoch: number): string | null {
    if (epoch !== this.epoch) return null;
    if (found === null) this.publish({ busy: false }, 'no_installation');
    return found;
  }

  private async register(asks: Asks, epoch: number, device: Device): Promise<boolean> {
    const found = this.installation(), installation = this.named(typeof found === 'string' ? found : await found.catch(() => null), epoch);
    if (installation === null) return false;
    let intent: DeviceIntent;
    try {
      intent = this.#register ?? this.intents.deviceIntent(installation, 'register', device.tokens.next(), this.version, this.key());
    } catch (error) { this.failed(error, epoch); return false; }
    this.#register = intent;
    try {
      const settings = await asks.device(installation, intent, 'person');
      if (epoch !== this.epoch) return false;
      this.#register = null;
      this.adopt(settings);
      if (settings.device_state === 'active') return true;
      this.publish({ busy: false });
      return false;
    } catch (error) {
      if (epoch !== this.epoch) return false;
      if (!(error instanceof NotificationFailure && error.retryable)) this.#register = null;
      this.failed(error, epoch);
      return false;
    }
  }

  private async save(asks: Asks, epoch: number, kind: NotificationKind, on: boolean): Promise<void> {
    const found = this.installation(), installation = this.named(typeof found === 'string' ? found : await found.catch(() => null), epoch);
    if (installation === null) return;
    const next = { ...this.settings, [kind]: on };
    try {
      // The same press after no answer is the same command, with its key and its bytes: one that is made anew would go by the version that
      // the first may have moved, and say that the settings had changed where they are as asked.
      const intent = this.#save?.kind === kind && this.#save.on === on ? this.#save.intent : this.intents.settingsIntent(next.match, next.message, this.version, this.key());
      this.#save = Object.freeze({ kind, on, intent });
      const settings = await asks.save(installation, intent, 'person');
      if (epoch !== this.epoch) return;
      this.#save = null;
      this.adopt(settings);
      if (epoch !== this.epoch) return;
      // To a command that it knows, Glow answers with what is held now, and somebody may have changed that since. Then what is held stands, and is named as changed.
      const held = settings.device_state === 'active' && (kind === 'match' ? settings.match_notifications : settings.message_notifications) === on;
      this.publish({ busy: false, ...(held ? {} : { error: 'stale' as const }) });
    } catch (error) {
      if (epoch !== this.epoch) return;
      if (!(error instanceof NotificationFailure && error.retryable)) this.#save = null;
      this.failed(error, epoch);
    }
  }

  // -- whoever is there ------------------------------------------------------------------------

  /**
   * On Glow's own server: told by the sessions, before anything is stored or sent, that the open session has gone or that another has
   * come. Everything of the earlier one goes, and nothing is sent for them: the server ends their registration itself (SV4's D23).
   * `asks` are the requests of whoever is there now, or null for nobody. It does not throw.
   */
  meet(asks: Asks | null): void {
    if (this.samples) return;
    this.asks = asks; this.epoch += 1;
    this.clear();
  }

  // -- the samples' account --------------------------------------------------------------------

  private follow(session: SessionHandle | null) {
    const client = this.samples?.client;
    this.session = session; this.asks = session && client ? asksOf(client, () => session) : null;
  }
  private ownerChanged() {
    if (this.ownerScheduled) return;
    this.ownerScheduled = true;
    // A sign-out or an expiry reaches the store as two synchronous publications (cleared, then
    // expired), so the store decides on the settled account one microtask later, before any render.
    void Promise.resolve().then(() => { this.ownerScheduled = false; this.followOwner(); });
  }
  private followOwner() {
    const { samples } = this;
    if (!samples) return;
    const snapshot = samples.owner.getSnapshot();
    const next = currentSession(snapshot);
    if (same(next, this.session)) return;
    const previous = this.session;
    const expired = previous !== null && snapshot.account?.account_id === previous.accountId && snapshot.account.session_state === 'expired';
    let revoke: DeviceIntent | null = null;
    if (previous !== null && !expired && this.registration === 'active') {
      try { revoke = samples.client.deviceIntent(samples.installation, 'revoke', null, this.version, this.key()); } catch { revoke = null; }
    }
    this.follow(next); this.epoch += 1;
    if (previous && revoke) {
      // Sent now, while Glow's API still holds the session as current; it learns of the end once this settles.
      void samples.client.device(previous, samples.installation, revoke).catch(() => undefined)
        .finally(() => samples.sessions.ended(previous, 'logout'));
    } else if (previous) {
      samples.sessions.ended(previous, expired ? 'expired' : 'logout');
    }
    // Then the screen's state is cleared: nothing of the earlier session is retained.
    this.clear();
    if (next) samples.sessions.started(next);
  }
  private clear() {
    this.registration = 'none'; this.version = 0; this.settings = Object.freeze({ match: false, message: false }); this.#register = null; this.#save = null;
    this.publish(idle, null);
  }
}
