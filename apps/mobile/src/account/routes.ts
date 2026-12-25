import type { Step } from './account.ts';

/**
 * In `server` mode one screen is open at a time, and the step alone says which. No address and no
 * link chooses one: every other address leads to `/`, which shows the step's own screen or leads to it.
 */
export const SCREENS = {
  opening: '/', unread: '/', unreachable: '/', signed_in: '/',
  signed_out: '/account',
  verify: '/verify', verify_again: '/verify',
  recover: '/recovery', recover_code: '/recovery', recover_password: '/reset-password',
} as const satisfies Record<Step, `/${string}`>;
export type AccountRoute = typeof SCREENS[Step];
/** The files of `src/app` behind them; `index` is always there, since a closed address leads to it. */
export const ACCOUNT_FILES = ['account', 'verify', 'recovery', 'reset-password'] as const;
/** Every other file of `src/app`. Their screens run on samples, which this mode does not have. */
export const CLOSED_FILES = ['eligibility', 'birth', 'remaining', 'restricted', 'recommended', 'explore', 'development', 'profile', 'profile-edit', 'preferences', 'profile-preview', 'media',
  'matches', 'match', 'conversations', 'conversation', 'notifications', '_sitemap', '+not-found'] as const;

export const canOpen = (route: string, step: Step): boolean => route === '/' || SCREENS[step] === route;
/** Where a link from outside leads in this mode, whatever it says. */
export const linkDestination = (): AccountRoute => '/';
