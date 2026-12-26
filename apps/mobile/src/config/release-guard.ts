/**
 * The root layout's runtime release guard (`src/app/_layout.tsx`): synthetic routes and controls
 * render only in a development bundle (React Native's `__DEV__`), in one of the two development modes. The layout passes
 * `__DEV__` and `process.env.EXPO_PUBLIC_GLOW_MODE` itself, so the mode is the bundle's own: a development bundle reads it from its first lines.
 */
export const developmentPreviewAvailable = (isDevelopment: boolean, mode: string | undefined) => isDevelopment && (mode === 'fixture' || mode === 'server');
