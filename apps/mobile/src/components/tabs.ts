import type { OnboardingSnapshot } from '../onboarding/store.ts';
import { FIXTURE_POLICY } from '../onboarding/policy.ts';
import type { ProfileSnapshot } from '../profiles/store.ts';

/** The three tabs, each with the screens that show the bar. Every other screen opens over them, without it. */
export const TABS = [
  { name: 'discover', label: 'Discover', first: '/recommended', screens: ['/recommended', '/explore'] },
  { name: 'matches', label: 'Matches', first: '/matches', screens: ['/matches', '/conversations'] },
  { name: 'you', label: 'You', first: '/profile', screens: ['/profile'] },
] as const;
export type Tab = typeof TABS[number];

export const tabOf = (path: string): Tab | undefined => TABS.find(tab => (tab.screens as readonly string[]).includes(path));

/**
 * The tabs that a member is shown: three with every requirement met, the second and the third while
 * the profile is paused and nothing else is missing, and none for anyone else. A profile counts as
 * paused from the press, as the store has it: with nothing missing, only a pause that was asked makes
 * a visible profile undiscoverable, whether it is being saved or has failed. It says what the bar
 * shows and never what may be opened: `canAccessRoute` stays the one guard, and members who see no
 * bar go on opening the screens under it by the same buttons and addresses.
 */
export function tabsFor(state: OnboardingSnapshot, profiles: Pick<ProfileSnapshot, 'profile' | 'requirements' | 'canDiscover'>): readonly Tab[] {
  if (state.stage === 'eligible') return TABS;
  const current = state.account?.state === 'active' && state.account.session_state === 'valid' && state.adult === 'pass' &&
    state.consent.state === 'accepted' && state.consent.policy_version === FIXTURE_POLICY.version;
  const visibility = profiles.profile?.visibility;
  const paused = visibility === 'paused' || (visibility === 'visible' && !profiles.canDiscover);
  return current && paused && profiles.requirements.length === 0 ? TABS.slice(1) : [];
}

/** Whether the labels stand side by side, each inside its own share of the bar. Until all are measured, they do. */
export function sideBySide(tabs: readonly Tab[], bar: number, labels: Readonly<Partial<Record<Tab['name'], number>>>, margin: number): boolean {
  return bar === 0 || tabs.every(tab => (labels[tab.name] ?? 0) + 2 * margin <= bar / tabs.length);
}
