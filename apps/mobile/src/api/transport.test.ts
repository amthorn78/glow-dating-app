import assert from 'node:assert/strict';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import test, { after } from 'node:test';
import { settle, TestClock } from '../account/testing.ts';
import { ANSWER_LIMIT_MS, Transport, type Fetch } from './transport.ts';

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
