import type { Sessions } from '../account/sessions.ts';
import type { Answered, GlowApi } from '../api/glow-api.ts';
import { ChatTransportError, type By, type ChatTransport } from './transport.ts';

/** What the client's boundary reads as Glow's envelope. The request's own ID stays with the app's one client, which has read the answer already. */
const ENVELOPE = { contract_version: 'gapp-api-v1', request_id: '00000000-0000-4000-8000-000000000000' } as const;

/**
 * The chat's transport on Glow's own routes (AC3's brief, D11; the P11 plan, "The mobile chat client"). Each request goes out through the
 * sessions, for the person who is there as it is made and for nobody else, as the app's own or as theirs (`by`). The app's one client has
 * read each answer by the generated validators before it comes here (`src/api/glow-api.ts`); it is handed on in the contract's own form, so
 * that the chat's boundary (`client.ts`) reads it once more, as it reads the samples' answers. A request that nothing answered throws, as
 * the interface asks. An answer that was none is `undefined`, which the boundary refuses. For somebody who is no longer signed in the
 * answer is Glow's own `unauthenticated`.
 */
export function glowChatTransport({ api, sessions, whose }: { api: GlowApi; sessions: Sessions; whose: () => object | null }): Required<ChatTransport> {
  const ask = async <Data>(send: (token: string) => Promise<Answered<Data>>, by: By = 'app'): Promise<unknown> => {
    const answer = await sessions.other(send, by, whose());
    switch (answer.kind) {
      case 'data': return { ...ENVELOPE, data: answer.data };
      case 'refused': return { ...ENVELOPE, code: answer.code, retryable: answer.retryable };
      case 'signed_out': case 'unauthenticated': return { ...ENVELOPE, code: 'unauthenticated', retryable: false };
      case 'no_answer': throw new ChatTransportError();
      default: return undefined;
    }
  };
  return {
    conversations: () => Promise.resolve(undefined),
    matches: by => ask(token => api.matches(token), by),
    messages: (request, by) => ask(token => api.history(request, token), by),
    send: (intent, by) => ask(token => api.message(intent, token), by),
    readCursor: (intent, by) => ask(token => api.readCursor(intent, token), by),
    unmatch: (intent, by) => ask(token => api.unmatch(intent, token), by),
  };
}
