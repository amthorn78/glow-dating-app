import { uuid } from 'expo';
import { useEffect, useSyncExternalStore } from 'react';
import { AppState, BackHandler } from 'react-native';
import { getDevelopmentConfig } from '../config/development';
import type { PageMember, SeenState } from '../member/member';
import { back as backOnPage } from '../member/press';
import { createClient } from './client';
import { secureStore } from './secure-store';

type Client = ReturnType<typeof createClient>;
let only: Client | null = null;
/**
 * The app's one client. It outlives the screens, which a phone can take down and build again while the
 * app runs: a second client would send the same refresh token once more, and that ends the session.
 */
function theClient(): Client {
  if (only) return only;
  const { mode, apiOrigin } = getDevelopmentConfig({ isDevelopment: __DEV__, mode: process.env.EXPO_PUBLIC_GLOW_MODE, apiOrigin: process.env.EXPO_PUBLIC_GLOW_API_BASE_URL });
  if (mode !== 'server' || !apiOrigin) throw new Error('The account journey needs the server mode.');
  only = createClient({
    origin: apiOrigin, fetch: (input, init) => fetch(input, init), store: secureStore,
    clock: { now: () => Date.now(), after: (milliseconds, then) => { const timer = setTimeout(then, milliseconds); return () => clearTimeout(timer); } },
    // The phone's own source of a random ID, for this installation's (AC3's brief, D12). An iPhone writes one in capitals, and the server takes small letters alone.
    installation: () => uuid.v4().toLowerCase(),
  });
  return only;
}

export function useAccount() {
  const { account } = theClient();
  return { account, state: useSyncExternalStore(account.subscribe, account.getSnapshot, account.getSnapshot) };
}
/** What the app holds of the person who is signed in, and what their pages remember. It saves nothing by itself: only a press does (D4). To listen is what has the store ask the server, so only their pages do. */
export function useMember(): Readonly<{ member: PageMember; seen: SeenState }> {
  const { member } = theClient();
  return { member, seen: useSyncExternalStore(member.subscribe, member.getSeen, member.getSeen) };
}

/** Starts the account with the root, tells it when the app is in front again, and gives Android's own back button its meaning here. */
export function useAccountLife() {
  const { account, member } = theClient();
  useEffect(() => {
    // The client takes itself to be in front, and an app can be started without that.
    if (AppState.currentState === 'background') account.away();
    void account.start();
    const front = AppState.addEventListener('change', state => { if (state === 'active') void account.front(); else account.away(); });
    const back = BackHandler.addEventListener('hardwareBackPress', () => account.getSnapshot().step === 'signed_in' ? backOnPage(member) : account.back());
    return () => { front.remove(); back.remove(); };
  }, [account, member]);
}
