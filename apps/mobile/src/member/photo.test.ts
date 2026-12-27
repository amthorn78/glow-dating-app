import assert from 'node:assert/strict';
import test from 'node:test';
import type { Reply, Upset } from '../account/testing.ts';
import type { MediaLifecycle } from '../contracts/generated/gapp-api-v1.ts';
import { syntheticSelection } from '../media/policy.ts';
import { memberWorld, quiet } from './testing.ts';

/** What became of a photo is told by the photos, read after its upload, and not by the store's answer (DM-136, BW3; D8). */
type State = MediaLifecycle['state'];
const chosen = (selectionId = 'second') => ({ ...syntheticSelection(), selectionId });
const gate = () => { let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; }); return { hold: async (answer: Reply) => { await until; return answer; }, go: () => { go(); } }; };
/** What the store says, whatever becomes of the photo on the server. */
const SAYS: Record<string, Upset> = { sent: () => ({ status: 200, body: null }), refused: () => ({ status: 403, body: null }), 'no answer': 'lost' };
/** A member who has one photo and adds another, which the server then has in this state. */
async function added(says: string, state: State | 'gone', unread = false) {
  const world = memberWorld(), { server, glow, visible } = world, client = await visible(), { member } = client, account = glow.of(), held = gate();
  server.upset('photo-upload', async (answer, request) => { await held.hold(answer); const upset = SAYS[says]!; if (typeof upset === 'function') return upset(answer, request); throw new TypeError('the connection closed'); });
  const adding = member.addPhoto(chosen()); await quiet();
  const photo = account.photos.at(-1)!, { asset_id } = photo;
  Object.assign(photo, { state: state === 'gone' ? 'removed' : state, version: photo.version + 1, approved_delivery_ref: state === 'approved' ? 'delivery' : null }); account.moves += 1; account.recompute(glow.catalog);
  if (unread) server.upset('api/v1/media', 'never');
  held.go();
  return { ...world, ...client, account, asset_id, outcome: await adding, state: () => member.getSnapshot() };
}

test('each of the five cases, whatever the store said: it arrived, it did not finish, it is not known yet, it was removed meanwhile, or the photos could not be read', async () => {
  const rows: [State | 'gone', string, string][] = [
    ...(['sent', 'refused', 'no answer'] as const).flatMap((says): [State | 'gone', string, string][] => [['quarantined', says, 'saved'], ['review_pending', says, 'saved'], ['approved', says, 'saved'], ['rejected', says, 'not_approved'], ['removal_pending', says, 'removed'], ['gone', says, 'removed']]),
    ['upload_pending', 'refused', 'unfinished'], ['upload_pending', 'no answer', 'unfinished'], ['upload_pending', 'sent', 'not_known'],
  ];
  for (const [state, says, kind] of rows) {
    const { outcome, asset_id, state: now } = await added(says, state), at = `${state}, ${says}`, { held, pictures, uploading } = now();
    assert.deepEqual(outcome, kind === 'saved' ? { kind } : { kind, asset_id }, at);
    // Which of these it is stands in the photos that are held.
    assert.equal(held.photos!.items.find(item => item.asset_id === asset_id)?.state, state === 'gone' ? undefined : state, at);
    assert.deepEqual([pictures.has(asset_id), uploading], [kind !== 'removed', []], `${at}: its picture goes with it, and only then`);
  }
  for (const says of ['sent', 'refused', 'no answer'] as const) for (const state of ['quarantined', 'upload_pending', 'gone'] as const) {
    const { outcome, asset_id, state: now } = await added(says, state, true);
    assert.deepEqual([outcome, now().held.photos, now().trouble], [{ kind: 'not_known', asset_id }, undefined, 'no_answer'], `${state}, ${says}, and not read`);
  }
});

test('a picture goes as soon as the photos show that its photo is gone, also while its upload is on its way', async () => {
  const { server, glow, visible } = memberWorld(), { member } = await visible(), held = gate(); server.upset('photo-upload', held.hold);
  const adding = member.addPhoto(chosen()); await quiet();
  const [asset] = member.getSnapshot().uploading;
  assert.equal(member.getSnapshot().pictures.has(asset!), true);
  await member.read('photos'); assert.equal(member.getSnapshot().pictures.has(asset!), true);
  glow.of().photos.at(-1)!.state = 'removal_pending'; glow.of().moves += 1;
  await member.read('photos'); assert.deepEqual([member.getSnapshot().pictures.has(asset!), member.getSnapshot().uploading], [false, [asset]]);
  held.go(); assert.deepEqual(await adding, { kind: 'removed', asset_id: asset });
});

test('another photo takes the place of one that did not finish or was not approved, by a reading right before, and of no other', async () => {
  for (const state of ['upload_pending', 'rejected', 'quarantined', 'review_pending', 'approved', 'removal_pending', 'removed'] as const) for (const unseen of [false, true]) {
    const { server, glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of(), at = `${state}, ${unseen ? 'unseen' : 'seen'}`;
    server.upset('photo-upload', 'never');
    const first = await member.addPhoto(chosen()); assert.equal(first.kind, 'unfinished');
    const { asset_id } = first as { asset_id: string }, photo = account.photos.at(-1)!;
    Object.assign(photo, { state, version: photo.version + 3, approved_delivery_ref: state === 'approved' ? 'delivery' : null }); account.moves += 3;
    // What the page still shows may be old.
    if (!unseen) await member.read('photos');
    const before = intents().length, puts = server.count('photo-upload', 'PUT'), outcome = await member.addPhoto(chosen('third'), asset_id);
    const sent = intents().slice(before).map(intent => (intent as { action: string }).action), arrived = ['quarantined', 'review_pending', 'approved'].includes(state), gone = ['removal_pending', 'removed'].includes(state);
    assert.deepEqual([outcome, sent, server.count('photo-upload', 'PUT') - puts], arrived ? [{ kind: 'kept', asset_id }, [], 0] : [{ kind: 'saved' }, gone ? ['request_upload'] : ['remove', 'request_upload'], 1], at);
    assert.equal(photo.state, arrived || gone ? state : 'removal_pending', at);
    assert.equal(member.getSnapshot().held.photos!.items.find(item => item.asset_id === asset_id)?.state, state === 'removed' ? undefined : arrived ? state : 'removal_pending', at);
  }
});
test('one that arrives between that reading and its removal stays too, also when something else reads the photos in between, and if they cannot be read nothing is removed', async () => {
  for (const between of [false, true]) {
    const { server, glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of();
    server.upset('photo-upload', 'never');
    const { asset_id } = await member.addPhoto(chosen()) as { asset_id: string }, photo = account.photos.at(-1)!, before = intents().length;
    server.upset('api/v1/media', 'never');
    assert.deepEqual([await member.addPhoto(chosen('third'), asset_id), intents().length], [{ kind: 'unread' }, before]);
    await member.read('photos');
    server.upset('api/v1/media', answer => { Object.assign(photo, { state: 'quarantined', version: photo.version + 1 }); account.moves += 1; return answer; });
    const adding = member.addPhoto(chosen('third'), asset_id);
    if (between) void member.read('photos');
    assert.deepEqual([await adding, photo.state, account.photos.length], [{ kind: 'changed', gone: [] }, 'quarantined', 2]);
    // A removal that the person asks for is another thing, and takes it.
    assert.deepEqual([await member.save({ do: 'remove', asset_id }), photo.state], [{ kind: 'saved' }, 'removal_pending']);
  }
});

test('each upload has its own sign: the end of one does not end the other\'s', async () => {
  const { server, visible } = memberWorld(), { member } = await visible(), one = gate(), two = gate(), uploading = () => member.getSnapshot().uploading;
  server.upset('photo-upload', one.hold, two.hold);
  const first = member.addPhoto(chosen('one')); await quiet();
  const second = member.addPhoto(chosen('two')); await quiet();
  const [a, b] = uploading(); assert.deepEqual([uploading().length, a !== b], [2, true]);
  one.go(); assert.deepEqual([await first, uploading()], [{ kind: 'saved' }, [b]]);
  assert.equal(member.getSnapshot().held.photos!.items.find(({ asset_id }) => asset_id === b)!.state, 'quarantined');
  two.go(); assert.deepEqual([await second, uploading()], [{ kind: 'saved' }, []]);
});

test('a grant whose answer was lost, and whose photo was removed since, by trying again or by hand, is no way up: the same photo gets a new one', async () => {
  for (const by of ['trying again', 'hand'] as const) {
    const { server, glow, visible, intents } = memberWorld(), { member } = await visible(), account = glow.of();
    await member.read('photos'); server.upset('api/v1/media', 'lost');
    assert.deepEqual(await member.addPhoto(chosen()), { kind: 'unknown' });
    // A reading shows it as one that did not finish.
    await member.refresh();
    const { asset_id, state } = member.getSnapshot().held.photos!.items.at(-1)!, puts = server.count('photo-upload', 'PUT'), before = intents().length;
    assert.equal(state, 'upload_pending');
    if (by === 'hand') await member.save({ do: 'remove', asset_id });
    assert.deepEqual([await member.addPhoto(chosen(), by === 'hand' ? undefined : asset_id), account.photos.map(photo => photo.state), server.count('photo-upload', 'PUT') - puts], [{ kind: 'saved' }, ['approved', 'removal_pending', 'quarantined'], 1], by);
    assert.deepEqual(intents().slice(before).map(intent => (intent as { action: string }).action), ['remove', 'request_upload', 'request_upload'], by);
    assert.equal(member.getSnapshot().pictures.has(asset_id), false);
  }
});
test('a photo whose upload is still on its way has not failed to finish: another one does not take its place', async () => {
  const { server, glow, visible, intents } = memberWorld(), { member } = await visible(), held = gate(); server.upset('photo-upload', held.hold);
  const adding = member.addPhoto(chosen()); await quiet();
  // Its bytes have not all come yet, so the server calls it what it calls one that did not finish.
  const [asset_id] = member.getSnapshot().uploading, before = intents().length, photo = glow.of().photos.at(-1)!;
  photo.state = 'upload_pending';
  assert.deepEqual([await member.addPhoto(chosen('third'), asset_id), intents().length], [{ kind: 'kept', asset_id }, before]);
  photo.state = 'quarantined'; held.go(); assert.deepEqual(await adding, { kind: 'saved' });
});
