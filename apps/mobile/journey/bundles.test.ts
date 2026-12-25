import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

/**
 * AC1's brief, check 13: the two phones' bundles in `server` mode hold the phone's secure store and
 * not the web's stand-in. It reads what `export:development` and `export:journey` have just written;
 * the web's pages show that the stand-in's name would be found in a bundle that holds it.
 */
const ORIGIN = process.env.EXPO_PUBLIC_GLOW_API_BASE_URL ?? '';
const bundle = (directory: string, platform: string) => {
  const files = readdirSync(join(directory, '_expo/static/js', platform)).filter(name => /\.(?:js|hbc)$/.test(name));
  assert.equal(files.length, 1, `${platform} is one bundle`);
  return readFileSync(join(directory, '_expo/static/js', platform, files[0]!), 'latin1');
};
const holds = (text: string) => ({ origin: text.includes(ORIGIN), entries: text.includes('glow.session.1'), phoneStore: text.includes('getValueWithKeyAsync') && text.includes('keychainAccessible'), standIn: text.includes('stand-in:') });

for (const platform of ['ios', 'android']) test(`the ${platform} bundle has the phone's secure store, and not the stand-in`, () => {
  assert.match(ORIGIN, /^https?:\/\//, 'the origin that the bundles were made with');
  assert.deepEqual(holds(bundle('.work/native-export', platform)), { origin: true, entries: true, phoneStore: true, standIn: false });
});
test('the pages of the harness have the stand-in, and not the phone\'s', () => {
  assert.deepEqual(holds(bundle('.work/journey-pages', 'web')), { origin: true, entries: true, phoneStore: false, standIn: true });
});
