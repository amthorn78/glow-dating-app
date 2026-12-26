import type { ExpoConfig } from 'expo/config';
// Expo's config loader needs the files' endings in these imports.
import { getDevelopmentConfig } from './src/config/development.ts';
import { theme } from './src/theme/tokens.ts';

// Expo embeds EXPO_PUBLIC_* values into client bundles. Only these reviewed
// public configuration names are permitted; do not echo rejected names/values.
const publicNames = new Set(['EXPO_PUBLIC_GLOW_MODE', 'EXPO_PUBLIC_GLOW_API_BASE_URL']);
const renderedTests = process.env.GLOW_RENDERED_TESTS === '1';
// SDK 58's CLI (@expo/cli 58.1.18) still injects this exact project directory
// before web manifest evaluation, for the web LogBox (withMetroMultiPlatform.js).
// Accept it only for the explicit local test harness, never an arbitrary path.
const isRenderedSdkRoot = (name: string) => renderedTests && name === 'EXPO_PUBLIC_PROJECT_ROOT' && process.env[name] === __dirname;
if (Object.keys(process.env).some((name) => name.startsWith('EXPO_PUBLIC_') && !publicNames.has(name) && !isRenderedSdkRoot(name))) {
  throw new Error('Unreviewed public environment configuration is forbidden.');
}

const mode = process.env.EXPO_PUBLIC_GLOW_MODE;
if (
  process.env.GLOW_APP_ENV !== 'development' ||
  (mode !== 'fixture' && mode !== 'server') ||
  (process.env.EAS_BUILD_PROFILE && process.env.EAS_BUILD_PROFILE !== 'development')
) {
  throw new Error('Glow foundation is development-only. Production and preview release builds are blocked.');
}
// The server mode has no samples to fall back on, so a missing or unsafe origin ends the build. The app checks it again.
if (mode === 'server') getDevelopmentConfig({ isDevelopment: true, mode, apiOrigin: process.env.EXPO_PUBLIC_GLOW_API_BASE_URL });
// The journey's harness exports the pages in one file: a page's own file would reload it, and meet the proof server's 404.
const router: [string, { asyncRoutes: boolean }] | string = renderedTests && mode === 'server' ? ['expo-router', { asyncRoutes: false }] : 'expo-router';

const config: ExpoConfig = {
  name: 'Glow Development',
  slug: 'glow-dating-development',
  version: '0.1.0',
  // The explicit test harness renders these native screens with React Native Web.
  // Normal app configuration and native exports remain iOS/Android only.
  platforms: renderedTests ? ['ios', 'android', 'web'] : ['ios', 'android'],
  orientation: 'default',
  scheme: 'glow-development',
  userInterfaceStyle: 'dark',
  backgroundColor: theme.color.bg.base,
  plugins: [router, ['expo-image-picker', {
    photosPermission: 'Choose a synthetic test photo for the private media preview.',
    cameraPermission: false, microphonePermission: false,
  }],
  // It keeps Android's backup away from what a sign-in leaves on the phone. Nothing here asks for a face.
  ['expo-secure-store', { faceIDPermission: false }]],
  experiments: { typedRoutes: true },
  ios: { supportsTablet: true },
  android: { blockedPermissions: ['android.permission.RECORD_AUDIO'] },
};
export default config;
