import assert from 'node:assert/strict';
import test from 'node:test';
import { phoneStore } from './phone-store.ts';
import { LastingStore, settle } from './testing.ts';
import { CODE_NAME, readCode, readSession, SESSION_NAMES, Vault, writeCode, writeSession } from './vault.ts';
import { secureStore as webStore } from './secure-store.web.ts';
import type { secureStore as deviceStore } from './secure-store.ts';

test('the phone\'s store asks an iPhone, with each write, to open the entry only while it is unlocked and on this device', async () => {
  const calls: unknown[][] = [];
  const secure = { WHEN_UNLOCKED_THIS_DEVICE_ONLY: 6, getItemAsync: async (...all: unknown[]) => { calls.push(['get', ...all]); return null; },
    setItemAsync: async (...all: unknown[]) => { calls.push(['set', ...all]); }, deleteItemAsync: async (...all: unknown[]) => { calls.push(['delete', ...all]); } };
  const store: typeof deviceStore = phoneStore(secure);
  await store.write('glow.code', 'one'); await store.write('glow.code', 'two'); await store.read('glow.code'); await store.remove('glow.code');
  assert.deepEqual(calls, [['set', 'glow.code', 'one', { keychainAccessible: 6 }], ['set', 'glow.code', 'two', { keychainAccessible: 6 }], ['get', 'glow.code'], ['delete', 'glow.code']]);
});

test('the web\'s stand-in keeps an entry in this page alone', async () => {
  await webStore.write('glow.code', 'one');
  assert.equal(await webStore.read('glow.code'), 'one');
  await webStore.remove('glow.code');
  assert.equal(await webStore.read('glow.code'), null);
});

test('each entry has a fixed name that the package takes, and a form of its own', () => {
  assert.deepEqual([...SESSION_NAMES, CODE_NAME], ['glow.session.1', 'glow.session.2', 'glow.session.3', 'glow.session.4', 'glow.code']);
  for (const name of [...SESSION_NAMES, CODE_NAME]) assert.match(name, /^[\w.-]+$/);
  for (const state of ['open', 'ending'] as const) assert.deepEqual(readSession(writeSession({ state, refresh: 'r' })), { state, refresh: 'r' });
  for (const step of ['verify', 'recover'] as const) assert.deepEqual(readCode(writeCode({ step, token: 't' })), { step, token: 't' });
  for (const value of ['', 'null', '[]', '"open"', '{"v":2,"state":"open","refresh":"r"}', '{"v":1,"state":"shut","refresh":"r"}', '{"v":1,"state":"open","refresh":""}', '{"v":1,"state":"open"}', writeCode({ step: 'verify', token: 't' })]) assert.equal(readSession(value), null, value);
  for (const value of ['', '{"v":1,"step":"other","token":"t"}', '{"v":1,"step":"verify","token":""}', writeSession({ state: 'open', refresh: 'r' })]) assert.equal(readCode(value), null, value);
});

test('a write that fails is wanted still, and the last word wins whatever order they end in', async () => {
  const store = new LastingStore(), vault = new Vault(store);
  assert.deepEqual([vault.known('glow.code'), vault.empty('glow.code')], [false, false]);
  store.refuses = act => act === 'read';
  assert.equal(await vault.read('glow.code'), 'failed');
  assert.equal(vault.known('glow.code'), false);
  store.refuses = act => act === 'write';
  assert.equal(await vault.keep('glow.code', 'one'), false);
  assert.deepEqual([vault.settled('glow.code'), vault.empty('glow.code'), store.entries.size], [false, false, 0]);
  store.refuses = () => false;
  const words = [vault.keep('glow.code', 'two'), vault.keep('glow.code', null), vault.keep('glow.code', 'three')];
  assert.deepEqual(await Promise.all(words), [true, true, true]);
  assert.equal(store.entries.get('glow.code'), 'three');
  store.refuses = act => act === 'remove';
  assert.equal(await vault.keep('glow.code', null), false);
  assert.equal(vault.empty('glow.code'), true);
  store.refuses = () => false;
  await vault.retry();
  assert.deepEqual([store.entries.size, vault.settled('glow.code')], [0, true]);
});

test('a write that failed after it took effect is not taken for one that did nothing: the deletion that follows still reaches the store', async () => {
  const store = new LastingStore(), vault = new Vault(store), write = store.write.bind(store);
  // The store has answered that nothing is there, so a deletion would be needless if the write had done nothing.
  assert.deepEqual(await vault.read(CODE_NAME), { value: null });
  store.write = async (name, value) => { await write(name, value); throw new Error('too late'); };
  assert.equal(await vault.keep(CODE_NAME, writeCode({ step: 'verify', token: 't' })), false);
  assert.equal(store.entries.size, 1);
  assert.equal(await vault.keep(CODE_NAME, null), true);
  assert.deepEqual([store.entries.size, store.log.at(-1)?.act], [0, 'remove']);
});

test('what waits for the store to rest waits for what is asked of it meanwhile too', async () => {
  const store = new LastingStore(), vault = new Vault(store), write = store.write.bind(store), done: string[] = [], go: (() => void)[] = [];
  store.write = async (name, value) => { await new Promise<void>(resolve => { go.push(resolve); }); await write(name, value); done.push(value); };
  const first = vault.keep(CODE_NAME, 'one'), rest = vault.rest(() => { done.push('rest'); return true; });
  await settle();
  const second = vault.keep('glow.session.1', 'two');
  go[0]!(); await settle();
  assert.deepEqual(done, ['one']);
  go[1]!();
  assert.deepEqual([await first, await second, await rest, done], [true, true, true, ['one', 'two', 'rest']]);
});
