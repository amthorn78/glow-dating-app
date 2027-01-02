import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { redirectSystemPath } from '../app/+native-intent.ts';
import { SAFE_ROUTES } from '../onboarding/routes.ts';
import { createFixtureOnboardingStore } from '../onboarding/store.ts';
import { ACCOUNT_FILES, canOpen, CLOSED_FILES, SCREENS } from './routes.ts';
import type { Step } from './account.ts';

const SRC = fileURLToPath(new URL('../', import.meta.url));
const STEPS = Object.keys(SCREENS) as Step[];

test('every file of the router is one of the open screens or is closed, so a new one cannot be open by being forgotten', () => {
  const files = readdirSync(join(SRC, 'app')).filter(name => !['_layout.tsx', '+native-intent.ts'].includes(name)).map(name => name.replace(/\.tsx$/, ''));
  assert.deepEqual(files.sort(), ['index', ...ACCOUNT_FILES, ...CLOSED_FILES].sort());
  // And every address of the other mode is one of the two.
  for (const route of SAFE_ROUTES) assert.ok([...ACCOUNT_FILES, ...CLOSED_FILES].includes(route.slice(1) as never), route);
});

test('at each step one screen is open, and no other address of the app', () => {
  assert.deepEqual(SCREENS, { opening: '/', unread: '/', unreachable: '/', signed_in: '/', signed_out: '/account', verify: '/verify', verify_again: '/verify', recover: '/recovery', recover_code: '/recovery', recover_password: '/reset-password' });
  for (const step of STEPS) for (const route of [...SAFE_ROUTES, '/_sitemap', '/+not-found', '/no-such-screen', '']) assert.equal(canOpen(route, step), SCREENS[step] === route, `${step} ${route}`);
});

test('a link opens no screen in server mode, whatever it says, and in fixture mode what it did before', () => {
  const before = process.env.EXPO_PUBLIC_GLOW_MODE, links = [...SAFE_ROUTES].flatMap(route => [route, `glow-development:/${route}`, `glow-development://${route.slice(1)}`, `${route}?token=x`]);
  try {
    process.env.EXPO_PUBLIC_GLOW_MODE = 'server';
    for (const path of [...links, '/', '', 'https://example.test/account', '/account/../profile', '%2Fprofile']) for (const initial of [true, false]) assert.equal(redirectSystemPath({ path, initial }), '/', path);
    process.env.EXPO_PUBLIC_GLOW_MODE = 'fixture';
    for (const route of SAFE_ROUTES) { assert.equal(redirectSystemPath({ path: route, initial: true }), route); assert.equal(redirectSystemPath({ path: `${route}?x=1`, initial: true }), '/'); }
  } finally { if (before === undefined) delete process.env.EXPO_PUBLIC_GLOW_MODE; else process.env.EXPO_PUBLIC_GLOW_MODE = before; }
});

/** Every module that a file reaches by its own imports, types aside: those are gone when the app runs. */
function reached(from: string, seen = new Set<string>()): Set<string> {
  if (seen.has(from)) return seen;
  seen.add(from);
  const source = readFileSync(join(SRC, from), 'utf8').replace(/^import type [^;]*;/gm, '');
  for (const [, specifier] of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|\bimport\s*)['"`](\.{1,2}\/[^'"`]+)['"`]/g)) {
    const base = normalize(join(dirname(from), specifier!)).replace(/\.(?:tsx?|js)$/, '');
    const found = ['.ts', '.tsx', '.js', '.web.ts', '.web.tsx', '.native.ts', '.ios.ts', '.android.ts'].map(ending => `${base}${ending}`).filter(file => existsSync(join(SRC, file)));
    assert.ok(found.length > 0 || /\.(?:ttf|png)$/.test(specifier!), `${from} imports ${specifier}, which this test cannot follow`);
    for (const file of found) reached(file, seen);
  }
  return seen;
}
/** The reader of a chosen photo and its limits, which `server` mode uses too (AC2's brief, "Read, not changed"). Nothing else of that folder. */
const PHOTO_READER = ['media/picker.ts', 'media/picker.web.ts', 'media/picker-core.ts', 'media/policy.ts'];
/**
 * The chat's client and store, which stay, on the transport of Glow's own routes, which `server` mode uses too since AC3-B (AC3's brief, D11).
 * Nothing else of that folder: its fixture, its samples' own composition and context and its screens stay out, and so does anything that these five would come to import from a sample.
 */
const CONVERSATIONS = ['chat/server.ts', 'chat/server-transport.ts', 'chat/client.ts', 'chat/store.ts', 'chat/transport.ts'];
/** The notification settings' client and store, the transport of Glow's own routes and the installation's ID, which `server` mode uses too since AC3-B (AC3's brief, D12). Nothing else of that folder: its fixture, its samples' context and its screen stay out, and so does anything that these five would come to import from a sample. */
const SETTINGS = ['notifications/server.ts', 'notifications/client.ts', 'notifications/installation.ts', 'notifications/store.ts', 'notifications/transport.ts'];
const GLOWS_OWN = [...PHOTO_READER, ...CONVERSATIONS, ...SETTINGS];
const SAMPLE = /^(?:onboarding|profiles|media|discovery|interactions|chat|notifications|eligibility|data|app)\/|fixture|testing|\.test\./;

test('no sample back-end can be reached from the second root or its screens, and the test\'s own way finds one from the first', () => {
  const second = [...new Set([...reached('account/root.tsx'), ...reached('account/screens.tsx')])];
  assert.ok(second.includes('account/client.ts') && second.includes('account/secure-store.ts') && second.includes('account/secure-store.web.ts') && second.includes('api/transport.ts') && second.length > 15, second.join(' '));
  assert.deepEqual(second.filter(file => SAMPLE.test(file) && !GLOWS_OWN.includes(file)), []);
  assert.deepEqual([...CONVERSATIONS, ...SETTINGS].filter(file => !second.includes(file)), [], 'each of them is named because the second root reaches it');
  const first = [...reached('onboarding/context.tsx')];
  for (const file of ['onboarding/fixture-adapter.ts', 'profiles/fixture-adapter.ts', 'media/fixture-adapter.ts']) assert.ok(first.includes(file), file);
});

test('each open screen\'s file shows the second root\'s screen in server mode, and chooses by the mode alone', () => {
  const chosen = Object.fromEntries(['index', ...ACCOUNT_FILES].map(name => [name, /\nexport default isServerMode\(\) \? (\w+) : Fixture\w+;\n$/.exec(readFileSync(join(SRC, 'app', `${name}.tsx`), 'utf8'))?.[1]]));
  assert.deepEqual(chosen, { index: 'EntryScreen', account: 'DetailsScreen', verify: 'VerifyScreen', recovery: 'RecoveryScreen', 'reset-password': 'NewPasswordScreen' });
});

test('the samples go on refusing any mode but fixture', () => {
  for (const mode of ['server', undefined, 'live']) assert.throws(() => createFixtureOnboardingStore({ isDevelopment: true, mode }), String(mode));
  // Each sample back-end holds that refusal itself, so it stands whatever is imported.
  const adapters = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter(name => /(?:^|\/)(?:onboarding|profiles|media|discovery)\/.*\.ts$/.test(name) && !name.endsWith('.test.ts')).filter(name => /mode !== 'fixture'/.test(readFileSync(join(SRC, name), 'utf8')));
  assert.ok(adapters.length >= 4, adapters.join(' '));
  for (const file of adapters) assert.doesNotMatch(readFileSync(join(SRC, file), 'utf8'), /'server'/, relative(SRC, file));
});
