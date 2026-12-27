import { useEffect, useSyncExternalStore } from 'react';
import { AppState, BackHandler } from 'react-native';
import { getDevelopmentConfig } from '../config/development';
import type { Account } from './account';
import { createClient } from './client';
import { secureStore } from './secure-store';

let only: Account | null = null;
/**
 * The app's one client. It outlives the screens, which a phone can take down and build again while the
 * app runs: a second client would send the same refresh token once more, and that ends the session.
 */
function theAccount(): Account {
  if (only) return only;
  const { mode, apiOrigin } = getDevelopmentConfig({ isDevelopment: __DEV__, mode: process.env.EXPO_PUBLIC_GLOW_MODE, apiOrigin: process.env.EXPO_PUBLIC_GLOW_API_BASE_URL });
  if (mode !== 'server' || !apiOrigin) throw new Error('The account journey needs the server mode.');
  only = createClient({
    origin: apiOrigin, fetch: (input, init) => fetch(input, init), store: secureStore,
    clock: { now: () => Date.now(), after: (milliseconds, then) => { const timer = setTimeout(then, milliseconds); return () => clearTimeout(timer); } },
  }).account;
  return only;
}

export function useAccount() {
  const account = theAccount();
  return { account, state: useSyncExternalStore(account.subscribe, account.getSnapshot, account.getSnapshot) };
}

/** Starts the account with the root, tells it when the app is in front again, and gives Android's own back button its meaning here. */
export function useAccountLife() {
  const account = theAccount();
  useEffect(() => {
    void account.start();
    const front = AppState.addEventListener('change', state => { if (state === 'active') void account.front(); else account.away(); });
    const back = BackHandler.addEventListener('hardwareBackPress', () => account.back());
    return () => { front.remove(); back.remove(); };
  }, [account]);
}
