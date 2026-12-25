import assert from 'node:assert/strict';
import test from 'node:test';
import { getDevelopmentConfig } from './development.ts';

test('fixture runtime rejects release, missing mode and active-provider mode', () => {
  for (const input of [
    { isDevelopment: false, mode: 'fixture', apiOrigin: undefined },
    { isDevelopment: true, mode: undefined, apiOrigin: undefined },
    { isDevelopment: true, mode: 'live', apiOrigin: undefined },
    { isDevelopment: true, mode: 'Server', apiOrigin: 'https://development.example.test' },
    { isDevelopment: true, mode: 'live', apiOrigin: 'https://development.example.test' },
  ]) assert.throws(() => getDevelopmentConfig(input));
});

test('server mode is development only and needs an origin, by the same rules as the other', () => {
  const config = (apiOrigin: string | undefined, isDevelopment = true) => getDevelopmentConfig({ isDevelopment, mode: 'server', apiOrigin });
  assert.deepEqual(config('https://development.example.test'), { mode: 'server', apiOrigin: 'https://development.example.test' });
  assert.deepEqual(config('http://127.0.0.1:8081/'), { mode: 'server', apiOrigin: 'http://127.0.0.1:8081' });
  assert.throws(() => config('https://development.example.test', false), /only in a development build/);
  assert.throws(() => config(undefined), /needs the origin/);
  assert.throws(() => config(''), /needs the origin/);
  for (const origin of ['http://public.example.test', 'http://172.32.0.1:8000', 'https://user:secret@example.test', 'https://user@example.test', 'https://example.test/path', 'https://example.test?token=secret', 'https://example.test/#part', 'file:///tmp/test', 'ftp://127.0.0.1', 'bad-url']) {
    assert.throws(() => config(origin), error => error instanceof Error && !error.message.includes('secret') && !error.message.includes('example'), origin);
  }
});

test('development origin allows secure or private origins only and never credentials', () => {
  const config = (apiOrigin: string | undefined) => getDevelopmentConfig({ isDevelopment: true, mode: 'fixture', apiOrigin });
  assert.deepEqual(config(undefined), { mode: 'fixture' });
  for (const origin of ['http://127.0.0.1:8000', 'http://10.0.2.2:8000', 'http://192.168.1.12:8000', 'https://development.example.test']) {
    assert.equal(config(origin).apiOrigin, origin);
  }
  for (const origin of ['http://public.example.test', 'https://user:secret@example.test', 'https://example.test/path', 'https://example.test?token=secret', 'https://example.test/#part', 'file:///tmp/test', 'bad-url']) {
    assert.throws(() => config(origin));
  }
});
