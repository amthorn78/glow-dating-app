import { GlowApi } from '../api/glow-api.ts';
import { Transport, type Clock, type Fetch } from '../api/transport.ts';
import { developmentUpload } from '../api/upload.ts';
import { Member } from '../member/member.ts';
import { Account } from './account.ts';
import { Sessions } from './sessions.ts';
import { Vault, type SecureStore } from './vault.ts';

/**
 * The whole client, from what a phone, a browser or a test gives it. One copy runs in an app: two
 * would each refresh the same token, and the server ends a session whose token comes twice.
 */
export function createClient({ origin, fetch, store, clock }: { origin: string; fetch: Fetch; store: SecureStore; clock: Clock }) {
  const transport = new Transport(origin, fetch, clock), api = new GlowApi(transport), vault = new Vault(store);
  const sessions = new Sessions(api, vault, clock), member = new Member({ sessions, clock, upload: developmentUpload(transport) });
  transport.onAnswered = () => sessions.answered();
  sessions.onPerson = person => member.meet(person);
  return { account: new Account({ api, sessions, vault, clock, member }), sessions, member };
}
