import type { FixtureInteractionAdapter } from '../interactions/fixture-adapter.ts';
import type { ProfileStore } from '../profiles/store.ts';
import { interactionsAuthority } from './authority.ts';
import type { ChatClient } from './client.ts';
import { ChatStore, type AppActivity, type ChatOwner, type ChatTimers } from './store.ts';

/**
 * What ties the chat's store to the samples, and to nothing else (AC3's brief, D11): who is there, by the samples' own made-up
 * account; the version that a message carries, by their match projections; and the older list, which the client reads where an
 * authority is given. The store itself knows none of it. All of this goes with the samples (AC3-E).
 */
export const samplesOwner = (profiles: ProfileStore): ChatOwner => Object.freeze({
  key: () => profiles.getSnapshot().ownerKey,
  // A signed-out or restricted account holds nothing.
  present: () => profiles.captureInteractionOwner() !== null,
  subscribe: (listener: () => void) => profiles.subscribe(listener),
});

/** The chat's store on the samples' in-process transport. */
export function samplesChat({ profiles, interactions, client, activity, timers }: { profiles: ProfileStore; interactions: FixtureInteractionAdapter; client: ChatClient; activity: AppActivity; timers?: ChatTimers }): ChatStore {
  return new ChatStore({ owner: samplesOwner(profiles), authority: interactionsAuthority(interactions), client, activity, ...(timers && { timers }) });
}
