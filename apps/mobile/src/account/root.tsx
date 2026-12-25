import { useEffect } from 'react';
import { router, Stack, useGlobalSearchParams, usePathname, useRootNavigationState } from 'expo-router';
import { theme } from '../theme/tokens';
import { useAccount, useAccountLife } from './context';
import { ACCOUNT_FILES, canOpen, CLOSED_FILES } from './routes';

/** No screen here reads a parameter, so an address that comes with one, or with an unknown path in one, becomes a plain one. */
function usePlainAddress() {
  const ready = useRootNavigationState()?.key, path = usePathname();
  const named = Object.keys(useGlobalSearchParams()).join('&');
  const extra = named !== '' || (typeof window !== 'undefined' && Boolean(window.location?.search || window.location?.hash));
  useEffect(() => {
    if (!ready || !extra) return;
    // On `/` itself a replacement alone would keep them.
    if (named) router.setParams(Object.fromEntries(named.split('&').map(name => [name, undefined])));
    router.replace('/');
  }, [ready, extra, named, path]);
}

/** The root of `server` mode: the real client, six screens, and no sample back-end. */
export function ServerRoot() {
  useAccountLife();
  usePlainAddress();
  const { state } = useAccount();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.color.bg.base } }}>
    <Stack.Screen name="index" />
    {ACCOUNT_FILES.map(name => <Stack.Protected key={name} guard={canOpen(`/${name}`, state.step)}><Stack.Screen name={name} /></Stack.Protected>)}
    <Stack.Protected guard={false}>{CLOSED_FILES.map(name => <Stack.Screen key={name} name={name} />)}</Stack.Protected>
  </Stack>;
}
