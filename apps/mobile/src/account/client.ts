import { GlowApi } from '../api/glow-api.ts';
import { Transport, type Clock, type Fetch } from '../api/transport.ts';
import { developmentUpload } from '../api/upload.ts';
import { serverChat } from '../chat/server.ts';
import { Member } from '../member/member.ts';
import { People } from '../people/people.ts';
import { Account, type Told } from './account.ts';
import { Sessions } from './sessions.ts';
import { Vault, type SecureStore } from './vault.ts';

/**
 * The whole client, from what a phone, a browser or a test gives it. One copy runs in an app: two
 * would each refresh the same token, and the server ends a session whose token comes twice.
 */
export function createClient({ origin, fetch, store, clock }: { origin: string; fetch: Fetch; store: SecureStore; clock: Clock }) {
  const transport = new Transport(origin, fetch, clock), api = new GlowApi(transport), vault = new Vault(store);
  const sessions = new Sessions(api, vault, clock), member = new Member({ sessions, clock, upload: developmentUpload(transport) });
  // What the app remembers of other people, beside the member's own: told by the sessions whose it is, as the member's is (AC3's brief, D4).
  const people = new People({ api, sessions, clock, shows: (person, by) => member.shows(person, by) });
  // The member's matches and conversations, on Glow's own routes (D10, D11).
  const chat = serverChat({ api, sessions, clock });
  transport.onAnswered = () => sessions.answered();
  sessions.onPerson = person => { member.meet(person); people.meet(person); chat.meet(person); };
  member.onSave = (person, kind) => people.saved(person, kind);
  // What the account tells of the session and of the app being in front goes to each store, the member's own first, as it went to that one alone.
  const stores: readonly Told[] = [member, people, chat];
  const told: Told = { opened: async () => { await Promise.all(stores.map(each => each.opened())); }, here: () => { for (const each of stores) each.here(); }, front: async () => { await Promise.all(stores.map(each => each.front())); }, away: () => { for (const each of stores) each.away(); } };
  return { account: new Account({ api, sessions, vault, clock, member: told }), sessions, member, people, chat: chat.store };
}
