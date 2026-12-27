import assert from 'node:assert/strict';
import test from 'node:test';
import { createClient } from '../account/client.ts';
import { ORIGIN, type Reply } from '../account/testing.ts';
import { memberWorld, quiet, walk } from './testing.ts';

/** What nobody asked for goes out only while the app is in front, a screen listens and, for the waiting page's, that page is open: at the moment when it starts (DM-136, F7). */
const gate = () => { let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; }); return { hold: async (answer: Reply) => { await until; return answer; }, go: () => { go(); } }; };
/** Somebody whose steps are done, with only Glow's own work left, on a phone whose app has just started and has no screen that listens. */
async function started() {
  const world = memberWorld(), first = await world.signedIn(); await walk(first.member);
  const { server, store, clock } = world, client = createClient({ origin: ORIGIN, fetch: server.fetch, store, clock }); await client.account.start(); await quiet();
  const reads = () => server.asked.filter(({ path, method }) => method === 'GET' && path.endsWith('profile/completion')).length;
  const asked = async (seconds: number) => { const before = reads(); clock.move(seconds * 1000); await quiet(20); return reads() - before; };
  return { ...world, ...client, asked };
}

test('a first listener while the app is away has nothing asked; the return asks, once', async () => {
  const { account, member, asked } = await started();
  account.away();
  const leave = member.subscribe(() => undefined); assert.equal(await asked(0), 0);
  leave(); member.subscribe(() => undefined); assert.equal(await asked(0), 0);
  const front = account.front(); assert.equal(await asked(0), 1); await front;
  member.subscribe(() => undefined); assert.equal(await asked(0), 0);
});
test('a first listener that has gone again, or an app that has left the front, before the question starts: nothing is asked, and the next listener or return asks', async () => {
  for (const what of ['the listener', 'the app'] as const) {
    const { account, member, server, asked } = await started(), held = gate();
    // Something of the person's own is in the queue before it.
    server.upset('profile/change-limits', held.hold); void member.read('limits'); await quiet(2);
    const leave = member.subscribe(() => undefined);
    if (what === 'the listener') leave(); else account.away();
    held.go(); assert.equal(await asked(0), 0, what);
    if (what === 'the listener') member.subscribe(() => undefined); else void account.front();
    assert.equal(await asked(0), 1, what);
  }
});
test('the return to the front asks nothing that it finds nobody for by the time that it starts', async () => {
  const { account, member, server, asked } = await started(), held = gate();
  member.subscribe(() => undefined); await quiet();
  account.away();
  server.upset('profile/change-limits', held.hold); void member.read('limits'); await quiet(2);
  void account.front(); await quiet(2); account.away();
  held.go(); assert.equal(await asked(0), 0);
  void account.front(); assert.equal(await asked(0), 1);
});
test('the waiting page\'s question is not asked once the last listener has gone, and is again with the next one', async () => {
  const { member, asked } = await started(), leave = member.subscribe(() => undefined); await quiet();
  member.wait(); assert.equal(await asked(2), 1);
  leave(); assert.deepEqual([await asked(4), await asked(8), await asked(16)], [0, 0, 0]);
  member.subscribe(() => undefined); assert.equal(await asked(30), 1);
});
test('the waiting page\'s question that waited in the queue is not asked once the page has closed, the app has gone away, or nobody listens', async () => {
  for (const what of ['the page', 'the app', 'both', 'the listener', 'nothing'] as const) {
    const { account, member, server, clock, asked } = await started(), held = gate(), leave = member.subscribe(() => undefined); await quiet();
    const close = member.wait();
    server.upset('profile/change-limits', held.hold); void member.read('limits'); await quiet(2);
    clock.move(2_000); await quiet(2);
    if (what === 'the page' || what === 'both') close();
    if (what === 'the app' || what === 'both') account.away();
    if (what === 'the listener') leave();
    held.go(); assert.equal(await asked(0), what === 'nothing' ? 1 : 0, what);
    // On the return it is asked as ever.
    if (what === 'the app' || what === 'both') { void account.front(); assert.equal(await asked(0), 1, what); assert.equal(await asked(600), what === 'both' ? 0 : 1, what); }
  }
});
test('what the person asks for is asked all the same', async () => {
  const { account, member, asked } = await started();
  account.away();
  void member.refresh(); assert.equal(await asked(0), 1);
  void member.askNow(); assert.equal(await asked(0), 1);
});
test('a return to the front that finds no screen listening is made up for by the next one that does, once', async () => {
  const { account, member, asked } = await started(), leave = member.subscribe(() => undefined); assert.equal(await asked(0), 1);
  leave(); account.away();
  void account.front(); assert.equal(await asked(0), 0);
  member.subscribe(() => undefined); assert.equal(await asked(0), 1);
  member.subscribe(() => undefined); assert.equal(await asked(0), 0);
});
