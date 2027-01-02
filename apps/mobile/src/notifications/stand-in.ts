import type { PermissionStatus } from './permission.ts';
import type { Device } from './store.ts';

/** How every token of the stand-in begins: it is plainly no device's. */
export const STAND_IN_TOKEN_PREFIX = 'STAND-IN-PUSH-TOKEN-';

/**
 * The named stand-in for the platform's notification permission and for this installation's push token, for a run against
 * Glow's own server (AC3's brief, D12): the journey without a browser, and a browser's. Both are P09.2's, and until then no
 * phone has either: a client that is given no stand-in says that this version cannot turn a kind on. Its permission is the
 * answer that it is made with, and never asks anybody; its tokens are made up here, and no push service knows them.
 */
export function standInDevice(answer: Exclude<PermissionStatus, 'undetermined'> = 'granted'): Device {
  let made = 0;
  return Object.freeze({
    permission: Object.freeze({ status: () => answer, request: () => Promise.resolve(answer) }),
    tokens: Object.freeze({ next: () => `${STAND_IN_TOKEN_PREFIX}${++made}-NOT-A-REAL-DEVICE-TOKEN` }),
  });
}
