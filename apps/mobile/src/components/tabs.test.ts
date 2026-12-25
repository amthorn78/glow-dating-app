import assert from 'node:assert/strict';
import test from 'node:test';
import { canAccessRoute, SAFE_ROUTES } from '../onboarding/routes.ts';
import { createFixtureOnboardingStore } from '../onboarding/store.ts';
import { sideBySide, tabOf, TABS, tabsFor } from './tabs.ts';

const eligible = () => {
  const store = createFixtureOnboardingStore({ isDevelopment: true, mode: 'fixture', pause: () => Promise.resolve() });
  store.scenario('eligible');
  return store;
};
type Store = ReturnType<typeof eligible>;
const shown = (store: Store) => tabsFor(store.getSnapshot(), store.profiles.getSnapshot()).map(tab => tab.label);
const paused = async () => { const store = eligible(); await store.profiles.setVisibility('pause'); return store; };

test('three tabs with every requirement met, two while the profile is paused, three again once it is resumed', async () => {
  const store = eligible();
  assert.deepEqual(shown(store), ['Discover', 'Matches', 'You']);
  await store.profiles.setVisibility('pause');
  assert.equal(store.profiles.getSnapshot().profile?.visibility, 'paused');
  assert.deepEqual(shown(store), ['Matches', 'You']);
  await store.profiles.setVisibility('resume');
  assert.deepEqual(shown(store), ['Discover', 'Matches', 'You']);
});

test('a pause counts from the press: two tabs while it is saved, after each way it can fail, and until a resume is saved', async () => {
  for (const outcome of ['error', 'malformed', 'stale'] as const) {
    const store = eligible(), visibility = () => store.profiles.getSnapshot().profile?.visibility;
    const asked = store.profiles.setVisibility('pause', outcome);
    assert.deepEqual([visibility(), store.profiles.getSnapshot().busy], ['visible', true], outcome);
    assert.deepEqual(shown(store), ['Matches', 'You'], outcome);
    await asked;
    assert.ok(store.profiles.getSnapshot().error, outcome);
    assert.equal(visibility(), 'visible', outcome);
    assert.deepEqual(shown(store), ['Matches', 'You'], outcome);
    // The tabs left out are the ones whose screens are closed, and the others open.
    for (const tab of TABS) for (const screen of tab.screens) assert.equal(canAccessRoute(screen, store.getSnapshot()), tab.name !== 'discover', screen);
    await store.profiles.reload();
    assert.deepEqual(shown(store), ['Matches', 'You'], outcome);
    const again = store.profiles.setVisibility('pause');
    assert.deepEqual(shown(store), ['Matches', 'You'], outcome);
    await again;
    assert.equal(visibility(), 'paused', outcome);
    assert.deepEqual(shown(store), ['Matches', 'You'], outcome);
    await store.profiles.setVisibility('resume', outcome);
    assert.equal(visibility(), 'paused', outcome);
    assert.deepEqual(shown(store), ['Matches', 'You'], outcome);
    const resumed = store.profiles.setVisibility('resume');
    assert.deepEqual(shown(store), ['Matches', 'You'], outcome);
    await resumed;
    assert.deepEqual(shown(store), ['Discover', 'Matches', 'You'], outcome);
  }
});

test('a member who asked for a pause and then lacks something sees no tab', async () => {
  for (const change of ['media', 'policy'] as const) {
    const store = eligible();
    await store.profiles.setVisibility('pause', 'error');
    assert.deepEqual(shown(store), ['Matches', 'You']);
    store.profiles.developmentChange(change);
    assert.ok(store.profiles.getSnapshot().requirements.length > 0, change);
    assert.deepEqual(shown(store), [], change);
  }
  // The store also takes such a profile's visibility back, so the requirement is asked for by itself here.
  const store = eligible();
  await store.profiles.setVisibility('pause', 'error');
  assert.deepEqual(tabsFor(store.getSnapshot(), { ...store.profiles.getSnapshot(), requirements: ['Approved photos'] }), []);
});

test('no tab for a signed-out, unverified, onboarding or restricted member', () => {
  for (const scenario of ['new', 'underage', 'unknown_policy', 'stale_consent', 'withdrawn_consent', 'suspended', 'deletion_pending'] as const) {
    const store = eligible();
    store.scenario(scenario);
    assert.deepEqual(shown(store), [], scenario);
  }
  const store = eligible();
  store.logout();
  assert.deepEqual(shown(store), []);
});

test('a paused member who also lacks something is in onboarding and sees no tab, though the screens stay open', async () => {
  for (const change of ['media', 'policy'] as const) {
    const store = await paused();
    assert.deepEqual(shown(store), ['Matches', 'You']);
    store.profiles.developmentChange(change);
    assert.equal(store.profiles.getSnapshot().profile?.visibility, 'paused', change);
    assert.ok(store.profiles.getSnapshot().requirements.length > 0, change);
    assert.deepEqual(shown(store), [], change);
    for (const route of ['/matches', '/conversations', '/profile'] as const) assert.equal(canAccessRoute(route, store.getSnapshot()), true, route);
  }
  const store = await paused(), state = store.getSnapshot(), profiles = store.profiles.getSnapshot();
  // Each part of the rule by itself, whatever the profile's own list of requirements says.
  for (const lacking of [{ ...state, adult: 'unknown' as const }, { ...state, consent: { ...state.consent, state: 'withdrawn' as const } },
    { ...state, consent: { ...state.consent, policy_version: 'development-consent-0' } },
    { ...state, account: { ...state.account!, state: 'suspended' as const } }, { ...state, account: { ...state.account!, session_state: 'expired' as const } }, { ...state, account: null }]) {
    assert.deepEqual(tabsFor(lacking, profiles), []);
  }
});

test('every shown tab opens a screen that its member may open, and five addresses alone show the bar', async () => {
  for (const store of [eligible(), await paused()]) {
    for (const tab of tabsFor(store.getSnapshot(), store.profiles.getSnapshot())) {
      for (const screen of tab.screens) assert.equal(canAccessRoute(screen, store.getSnapshot()), true, screen);
    }
  }
  assert.deepEqual(SAFE_ROUTES.filter(route => tabOf(route)).sort(), ['/conversations', '/explore', '/matches', '/profile', '/recommended']);
  assert.equal(tabOf('/'), undefined);
});

test('the labels stand side by side only while each fits its own share of the bar', () => {
  const labels = { discover: 57, matches: 56, you: 25 };
  assert.equal(sideBySide(TABS, 374, labels, 4), true);
  assert.equal(sideBySide(TABS, 304, { discover: 114, matches: 112, you: 50 }, 4), false);
  assert.equal(sideBySide(TABS.slice(1), 304, { discover: 114, matches: 112, you: 50 }, 4), true);
  assert.equal(sideBySide(TABS, 195, labels, 4), true);
  assert.equal(sideBySide(TABS, 194, labels, 4), false);
  assert.equal(sideBySide(TABS, 0, labels, 4), true);
});
