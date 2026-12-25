import { useEffect, useRef } from 'react';
import { DarkTheme, Stack, ThemeProvider, router, useGlobalSearchParams, usePathname, useRootNavigationState } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text } from '../components/primitives';
import { TabBar } from '../components/tab-bar';
import { Page, styles } from '../components/ui';
import { OnboardingProvider, useOnboarding } from '../onboarding/context';
import { canAccessRoute, sanitizeDestination } from '../onboarding/routes';
import { ServerRoot } from '../account/root';
import { isServerMode } from '../config/development';
import { developmentPreviewAvailable } from '../config/release-guard';
import { FontProvider } from '../theme/fonts';
import { theme } from '../theme/tokens';

const { bg, text, line, status } = theme.color;
/** The navigator paints behind and between the screens; its own default there is a light grey. */
const navigationTheme = { ...DarkTheme, colors: { primary: text.primary, background: bg.base, card: bg.surface, text: text.primary, border: line.subtle, notification: status.danger } };

function Navigation() {
  const { state } = useOnboarding();
  const path = usePathname();
  const params = useGlobalSearchParams();
  const navigation = useRootNavigationState();
  const redirecting = useRef(false);
  const hasParams = Object.keys(params).length > 0;
  const invalidWebLocation = Platform.OS === 'web' && typeof window !== 'undefined' &&
    (window.location.search !== '' || window.location.hash !== '');
  // Unmatched paths belong to +not-found. Its dynamic path capture also appears
  // in global params, so it must not compete with this query/hash rejection.
  const knownPath = path === '/' || sanitizeDestination(path) !== '/';
  const invalidKnownLocation = knownPath && (Platform.OS === 'web' ? invalidWebLocation : hasParams);
  useEffect(() => {
    if (!navigation?.key) return;
    if (!invalidKnownLocation) {
      redirecting.current = false;
      return;
    }
    // Keep one replacement in flight until Router reports a clean location.
    if (redirecting.current) return;
    redirecting.current = true;
    router.replace('/');
  }, [invalidKnownLocation, navigation?.key]);
  // The stack keeps every address and guard; the bar is drawn under it. The inner provider measures
  // the stack's own area, so a screen above the bar leaves no second margin for the phone's edge.
  return <View style={styles.safe}><SafeAreaProvider style={styles.flex}><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.color.bg.base } }}>
    <Stack.Screen name="index" />
    <Stack.Protected guard={canAccessRoute('/account', state)}><Stack.Screen name="account" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/verify', state)}><Stack.Screen name="verify" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/recovery', state)}><Stack.Screen name="recovery" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/reset-password', state)}><Stack.Screen name="reset-password" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/eligibility', state)}><Stack.Screen name="eligibility" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/birth', state)}><Stack.Screen name="birth" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/profile', state)}>
      <Stack.Screen name="profile" /><Stack.Screen name="profile-edit" /><Stack.Screen name="preferences" /><Stack.Screen name="profile-preview" /><Stack.Screen name="media" />
    </Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/remaining', state)}><Stack.Screen name="remaining" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/restricted', state)}><Stack.Screen name="restricted" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/recommended', state)}><Stack.Screen name="recommended" /><Stack.Screen name="explore" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/matches', state)}><Stack.Screen name="matches" /><Stack.Screen name="match" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/conversations', state)}><Stack.Screen name="conversations" /><Stack.Screen name="conversation" /></Stack.Protected>
    <Stack.Protected guard={canAccessRoute('/notifications', state)}><Stack.Screen name="notifications" /></Stack.Protected>
    <Stack.Screen name="development" />
    <Stack.Screen name="+not-found" />
    <Stack.Screen name="_sitemap" />
  </Stack></SafeAreaProvider><TabBar /></View>;
}

export default function RootLayout() {
  // Synthetic routes and controls never render in a production bundle.
  if (!developmentPreviewAvailable(__DEV__, process.env.EXPO_PUBLIC_GLOW_MODE)) {
    return <SafeAreaProvider><Page><Text style={styles.title}>Development preview unavailable</Text>
      <Text style={styles.body}>This foundation has no production mode.</Text></Page></SafeAreaProvider>;
  }
  return <SafeAreaProvider><StatusBar style="light" /><ThemeProvider value={navigationTheme}><FontProvider>
    {isServerMode() ? <ServerRoot /> : <OnboardingProvider><Navigation /></OnboardingProvider>}
  </FontProvider></ThemeProvider></SafeAreaProvider>;
}
