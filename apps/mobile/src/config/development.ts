/** `fixture` runs on samples inside the app; `server` is the account journey against Glow's own server. Both are development only. */
export type DevelopmentConfig = Readonly<{ mode: 'fixture'; apiOrigin?: string } | { mode: 'server'; apiOrigin: string }>;

/** Which of the two roots the app mounts and which screens its files show. It allows nothing: the guards do. */
export const isServerMode = () => process.env.EXPO_PUBLIC_GLOW_MODE === 'server';

/** Runtime defense remains in place even if build configuration is bypassed. */
export function getDevelopmentConfig(input: {
  isDevelopment: boolean;
  mode: string | undefined;
  apiOrigin: string | undefined;
}): DevelopmentConfig {
  const { mode } = input;
  if (!input.isDevelopment || (mode !== 'fixture' && mode !== 'server')) {
    throw new Error('This preview is available only in a development build.');
  }
  if (!input.apiOrigin) {
    if (mode === 'server') throw new Error('The server mode needs the origin of a development API.');
    return { mode };
  }
  let url: URL;
  try {
    url = new URL(input.apiOrigin);
  } catch {
    throw new Error('The development API origin is invalid.');
  }
  const host = url.hostname;
  const privateHost = host === 'localhost' || host === '127.0.0.1' || host === '[::1]' ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(host);
  if ((url.protocol !== 'https:' && !(url.protocol === 'http:' && privateHost)) ||
      url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('Use an HTTPS origin, or a private HTTP development origin, without credentials or a path.');
  }
  return { mode, apiOrigin: url.origin };
}
