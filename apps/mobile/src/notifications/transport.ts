import type { DeviceIntent, NotificationIntent } from '../contracts/generated/gapp-api-v1.ts';

/**
 * The request's context: the member's current session and this installation. On Glow's API they
 * travel as the request's authentication and installation headers, never as intent fields (F12:
 * the actor is the session's account). In the samples the session is the onboarding fixture's.
 */
export type SessionHandle = Readonly<{ accountId: string; sessionId: string }>;

/**
 * The interface the notification settings screen reads and writes through (P06.3, Outcome 3).
 * Each method sends one request to Glow's API and resolves with the untrusted response body: an
 * `AppResponse` envelope or an `Error`. The client boundary (`client.ts`) validates every body.
 * `Session` is whatever names the one who asks: the samples' `SessionHandle`, and on Glow's own
 * server the person and who asks for them (`server.ts`).
 *
 * It has two implementations: the samples' in-process fixture (`fixture-adapter.ts`), and the
 * transport of Glow's own routes (`server.ts`; AC3's brief, D12), which sends each request through
 * the app's one client and the sessions. There is no API URL, provider or native module here.
 */
export interface NotificationTransport<Session = SessionHandle> {
  settings(session: Session, deviceId: string): Promise<unknown>;
  device(session: Session, deviceId: string, intent: DeviceIntent): Promise<unknown>;
  notifications(session: Session, deviceId: string, intent: NotificationIntent): Promise<unknown>;
}

/** Glow's API learning that a session ended: the stand-in for the sign-out request reaching it. */
export interface SessionRelay {
  started(session: SessionHandle): void;
  ended(session: SessionHandle, reason: 'logout' | 'expired'): void;
}

/** A request that produced no response: not sent, or its response was lost. */
export class NotificationTransportError extends Error {
  constructor() {
    super('The request did not complete.');
    this.name = 'NotificationTransportError';
  }
}
