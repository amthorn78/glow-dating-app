import type { MessageIntent, MessagePageRequest, ReadCursorIntent, UnmatchIntent } from '../contracts/generated/gapp-api-v1.ts';

/** Who asks: the app by itself, as a reading at an interval is, or the person, by a press. The sessions go by it (`src/account/sessions.ts`). */
export type By = 'app' | 'person';

/**
 * The interface the chat stores read through (P06.2 Stage C2, OD-45). Each method sends
 * one request to Glow's API and resolves with the untrusted response body: an
 * `AppResponse` envelope or an `Error`. The client boundary (`client.ts`) validates every
 * body before the screens see it. The actor is the authenticated session, never a field.
 *
 * It has two implementations: Glow's own routes (`server-transport.ts`; AC3's brief, D11), by the
 * app's one client and its sessions, and until AC3-E the samples' in-process one
 * (`fixture-adapter.ts`). Neither has a socket or an event stream. The list of matches and the
 * unmatch are on Glow's own routes alone.
 */
export interface ChatTransport {
  conversations(by?: By): Promise<unknown>;
  messages(request: MessagePageRequest, by?: By): Promise<unknown>;
  send(intent: MessageIntent, by?: By): Promise<unknown>;
  readCursor(intent: ReadCursorIntent, by?: By): Promise<unknown>;
  matches?(by?: By): Promise<unknown>;
  unmatch?(intent: UnmatchIntent, by?: By): Promise<unknown>;
}

/** A request that produced no response: not sent, or its response was lost. */
export class ChatTransportError extends Error {
  constructor() {
    super('The request did not complete.');
    this.name = 'ChatTransportError';
  }
}
