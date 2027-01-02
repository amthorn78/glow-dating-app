import type { TokenSource } from './store.ts';

/**
 * This installation's identity and push token source in the samples (P06.3, D6). Both are
 * synthetic: no native module, platform or push service is involved, and the tokens are obviously
 * not a device's. On Glow's own server the installation's ID is the phone's own, drawn at random
 * (`installation.ts`; AC3's brief, D12); P09.2 brings the platform's token.
 */
export const FIXTURE_INSTALLATION_ID = '6f12d000-0000-4000-8000-000000000001';
export const SYNTHETIC_TOKEN_PREFIX = 'SYNTHETIC-FIXTURE-PUSH-TOKEN-';

export function syntheticTokenSource(): TokenSource {
  let serial = 0;
  return Object.freeze({ next: () => `${SYNTHETIC_TOKEN_PREFIX}${++serial}-NOT-A-REAL-DEVICE-TOKEN` });
}
