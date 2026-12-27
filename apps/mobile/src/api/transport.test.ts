import assert from 'node:assert/strict';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import test, { after } from 'node:test';
import { settle, TestClock } from '../account/testing.ts';
import { ANSWER_LIMIT_MS, Transport, UPLOAD_LIMIT_MS, type Fetch } from './transport.ts';
import { developmentUpload } from './upload.ts';

const clock = new TestClock();
const json = (body: string, type = 'application/json') => new Response(body, { headers: { 'Content-Type': type } });
const servers: Server[] = [];
after(() => { for (const server of servers) server.close(); });
async function listening(handler: (request: IncomingMessage) => { status: number; headers?: Record<string, string>; body?: string }) {
  const seen: IncomingMessage[] = [];
  const server = createServer((request, response) => { seen.push(request); const { status, headers, body } = handler(request); response.writeHead(status, headers).end(body); });
  servers.push(server);
  await new Promise<void>(resolve => { server.listen(0, '127.0.0.1', resolve); });
  return { origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, seen };
}

test('a redirect is never followed, so a token goes to the one origin and to no other', async () => {
  const other = await listening(() => ({ status: 200, headers: { 'Content-Type': 'application/json' }, body: '{}' }));
  const own = await listening(() => ({ status: 307, headers: { Location: `${other.origin}/taken` } }));
  const answer = await new Transport(own.origin, fetch, clock).send({ method: 'POST', path: '/x', headers: { Authorization: 'Bearer t' }, body: { refresh_token: 't' } });
  assert.equal(answer, null);
  assert.equal(own.seen.length, 1);
  assert.equal(other.seen.length, 0);
});

test('every request leaves cookies out, asks for JSON and goes to its path on the origin', async () => {
  const sent: [string, RequestInit][] = [];
  const transport = new Transport('https://glow.example.test', async (input, init) => { sent.push([input, init]); return json('{}'); }, clock);
  await transport.send({ method: 'GET', path: '/a', headers: { Authorization: 'Bearer t' } });
  await transport.send({ method: 'POST', path: '/b', body: { key: 'value' } });
  assert.deepEqual(sent.map(([input, { method, credentials, redirect }]) => [input, method, credentials, redirect]),
    [['https://glow.example.test/a', 'GET', 'omit', 'error'], ['https://glow.example.test/b', 'POST', 'omit', 'error']]);
  assert.deepEqual(sent.map(([, { headers, body }]) => [headers, body]), [[{ Accept: 'application/json', Authorization: 'Bearer t' }, undefined],
    [{ Accept: 'application/json', 'Content-Type': 'application/json' }, '{"key":"value"}']]);
});

test('the platform\'s own fetch is called by itself, as a browser\'s has to be', async () => {
  const receivers: unknown[] = [];
  const fetcher = function (this: unknown) { receivers.push(this); return Promise.resolve(json('{}')); } as Fetch;
  await new Transport('https://glow.example.test', fetcher, clock).send({ method: 'GET', path: '/a' });
  assert.deepEqual(receivers, [undefined]);
});

test('only JSON is a body, and a request that nothing answers is null, with no error of the platform\'s', async () => {
  const read = async (response: () => Response) => new Transport('https://glow.example.test', async () => response(), clock).send({ method: 'GET', path: '/a' });
  assert.deepEqual(await read(() => json('{"a":1}', 'application/json; charset=utf-8')), { status: 200, body: { a: 1 } });
  for (const response of [() => json('{"a":1}', 'text/html'), () => json('{"a":1}', 'application/jsonp'), () => json('{"a":'), () => json('')]) assert.deepEqual(await read(response), { status: 200, body: undefined });
  assert.equal(await read(() => { throw new Error('https://glow.example.test/?token=secret'); }), null);
});

test('the app waits longer than the server ever works on a request, and then gives up by itself', async () => {
  // The server's limit is 10 seconds unless set, and 30 at most (docs/operations/configuration.md).
  assert.ok(ANSWER_LIMIT_MS > 30_000);
  let answer: (response: Response) => void = () => undefined, signal: AbortSignal | null | undefined;
  const transport = new Transport('https://glow.example.test', (_, init) => { signal = init.signal; return new Promise(resolve => { answer = resolve; }); }, clock);
  const slow = transport.send({ method: 'GET', path: '/a' });
  clock.move(30_000); answer(json('{}'));
  assert.deepEqual(await slow, { status: 200, body: {} });
  const never = transport.send({ method: 'GET', path: '/a' });
  clock.move(ANSWER_LIMIT_MS);
  assert.equal(await never, null);
  assert.equal(signal?.aborted, true);
});

test('each request that was answered is told of, whatever it said, and none that was not', async () => {
  let told = 0;
  const answers = [() => json('{}'), () => new Response('', { status: 503 }), () => { throw new Error('no connection'); }];
  const transport = new Transport('https://glow.example.test', async () => answers.shift()!(), clock);
  transport.onAnswered = () => { told += 1; };
  for (const expected of [1, 2, 2]) { await transport.send({ method: 'GET', path: '/a' }); await settle(); assert.equal(told, expected); }
});

const GRANT = { kind: 'media_upload_grant', asset_id: '00000000-0000-4000-8000-000000000001', grant_ref: 'a-reference-of-the-test', expires_at: '2026-12-27T00:01:00Z' } as const, BYTES = Uint8Array.from([137, 80, 78, 71]);
test('a photo goes up by one PUT to the one origin, with its grant in a header of its own, and with no token, no cookie and no redirect', async () => {
  const sent: [string, RequestInit][] = [];
  let told = 0;
  const transport = new Transport('https://glow.example.test', async (input, init) => { sent.push([input, init]); return new Response(null, { status: 200 }); }, clock);
  transport.onAnswered = () => { told += 1; };
  assert.equal(await developmentUpload(transport)(GRANT, BYTES), 'sent');
  const [[address, { signal, ...init }]] = sent as [[string, RequestInit]];
  assert.deepEqual([address, init], ['https://glow.example.test/photo-upload', { method: 'PUT', credentials: 'omit', redirect: 'error', headers: { 'Content-Type': 'image/png', 'X-Glow-Upload-Grant': GRANT.grant_ref }, body: BYTES }]);
  assert.ok(signal && !address.includes(GRANT.grant_ref));
  assert.equal(told, 0, 'the store is not Glow\'s server, and says nothing about a sign-out');
});
test('an upload is sent, refused or not answered, with no error of the platform\'s and no reason', async () => {
  const other = await listening(() => ({ status: 200 })), own = await listening(() => ({ status: 307, headers: { Location: `${other.origin}/taken` } }));
  assert.equal(await developmentUpload(new Transport(own.origin, fetch, clock))(GRANT, BYTES), 'no_answer');
  assert.deepEqual([own.seen.length, other.seen.length], [1, 0]);
  for (const [status, said] of [[200, 'sent'], [204, 'sent'], [400, 'refused'], [403, 'refused'], [404, 'refused'], [500, 'no_answer'], [503, 'no_answer']] as const) assert.equal(await developmentUpload(new Transport('https://glow.example.test', async () => new Response(null, { status }), clock))(GRANT, BYTES), said);
  let signal: AbortSignal | null | undefined;
  const never = developmentUpload(new Transport('https://glow.example.test', (_, init) => { signal = init.signal; return new Promise(() => undefined); }, clock))(GRANT, BYTES);
  clock.move(UPLOAD_LIMIT_MS - 1); await settle(); assert.equal(signal?.aborted, false);
  clock.move(1); assert.deepEqual([await never, signal?.aborted], ['no_answer', true]);
});
