import assert from 'node:assert/strict';
import test from 'node:test';
import type { MediaLifecycle } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import * as own from './own.ts';
import * as at from './press.ts';
import { sayMoment } from './typed.ts';
import { atHome, button, field, names, newText, on, opens, page, PHOTO, text, type Member } from './walking.ts';

/** What a page forgets as it closes, and the smallest points of AC2-C's reviews (the brief's D3, D11 and D17; DM-144; M1, M5, M7, F9 and F10). */
const last = (world: Pick<Awaited<ReturnType<typeof on>>, 'intents'>) => world.intents().at(-1) as unknown as Record<string, unknown>;

test('M7: own words that were typed at orientation do not go out with relationship status, also where a new text opened the private consent\'s page over them and it was taken back there', async () => {
  const world = await atHome(), { member, account } = world; await opens(world, 'profile'); await opens(world, 'field_orientation'); at.edit(member, { orientation: ['bisexual'], words: 'mine', shows: true });
  newText(world, 'sensitive_profile'); await member.refresh(); await button(member, own.pressField); assert.equal(page(member), 'private_consent'); await member.read(...at.SHOWS.private_consent!);
  at.openSheet(member, 'withdraw_private'); await own.pressWithdrawPrivate(member); assert.deepEqual([page(member), text(member), member.getSeen().way.typed], ['profile', WORDS.private_gone, {}]);
  await opens(world, 'field_relationship_status'); at.tickPrivate(member); await button(member, own.pressGivePrivate); assert.equal(page(member), 'field_relationship_status'); await member.read(...at.SHOWS.field_relationship_status!);
  at.edit(member, { relationship_status: ['single'] }); await button(member, own.pressField); const { value_ids, own_words, shown } = last(world); assert.deepEqual([page(member), text(member), value_ids, own_words, shown, account.fields.relationship_status!.value_ids], ['profile', null, ['single'], null, false, ['single']]);
  // And the other private field opens as Glow holds it.
  await opens(world, 'field_orientation'); assert.deepEqual([own.chosenField(member.getSeen(), 'orientation').words, own.chosenField(member.getSeen(), 'orientation').shows], ['', false]);
});
test('whatever closes several pages at once forgets the form of each: a consent that is taken back over another page, with an answer that does not tell', async () => {
  const world = await atHome(), { member } = world; await opens(world, 'birth'); at.edit(member, { place: 'Another Place' }); at.comesFirst(member, member.getSeen().way.of, 'your_consent'); await member.read(...at.SHOWS.your_consent!); at.openSheet(member, 'withdraw'); world.lose('consent'); await at.pressWithdraw(member);
  assert.deepEqual([page(member), member.getSeen().way.typed], ['own', {}]);
});
test('a command holds nothing that its field does not have: no own words with relationship status or with "looking for", whatever is typed or held', async () => {
  const world = await atHome(), { member, account } = world; await opens(world, 'field_relationship_status'); at.edit(member, { relationship_status: ['separated-or-divorcing'], words: 'not of this page' }); assert.equal(own.chosenField(member.getSeen(), 'relationship_status').words, ''); await button(member, own.pressField);
  assert.deepEqual([page(member), last(world).own_words, account.fields.relationship_status!.value_ids], ['own', null, ['separated-or-divorcing']]);
  for (const [name, value_ids] of [['relationship_status', ['single']], ['looking_for', ['friendship']]] as const) { await member.begin().saves.save({ do: 'profile_field', field: name, value_ids, own_words: 'mine' }); assert.deepEqual([last(world).field, last(world).own_words, account.fields[name]!.value_ids], [name, null, value_ids]); }
});

// -- F9 --------------------------------------------------------------------------------------------

const ready = async () => { const world = await on('photo'), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); assert.equal(page(member), 'ready'); return world; };
test('F9: the private questions, opened from the page that comes once, lose their reason: that page stands again and no step of sign-up; what was typed there is forgotten, and it says what a press came to', async () => {
  const FRIENDS = `${WORDS.last_not_saved} ${WORDS.looking_now('Label of friendship')}`;
  for (const [how, during, words] of [['before a press', false, null], ['during it', true, FRIENDS], ['as its save waits for its turn', 'turn', FRIENDS]] as const) {
    const world = await ready(), { member, account, meddle } = world, start = names(world).length; await opens(world, 'private_questions'); at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); const theirs = () => field(account, 'looking_for', { value_ids: ['friendship'] });
    if (during === false) { theirs(); await member.refresh(); } else if (during === 'turn') { theirs(); void member.refresh(); await button(member, at.pressPrivate); } else { let acted = false; meddle.on = () => { if (!acted) { acted = true; theirs(); } }; await button(member, at.pressPrivate); }
    assert.deepEqual([page(member), text(member), member.getSeen().way.typed, member.getSeen().way.opened, names(world).length], ['ready', words, {}, [], start], how);
    assert.equal(at.back(member), false, 'no step stands under it'); at.leaveReady(member); assert.equal(page(member), 'own');
  }
});
test('F9: what was saved before the reason went is said there too', async () => {
  const world = await ready(), { member, account } = world; await opens(world, 'private_questions'); at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); world.between('consent/sensitive', () => field(account, 'looking_for', { value_ids: ['friendship'] })); await button(member, at.pressPrivate);
  assert.deepEqual([page(member), text(member)], ['ready', `${WORDS.last_not_saved} ${WORDS.looking_now('Label of friendship')} ${OWN.saved_already(OWN.parts.sensitive_consent)}`]);
});

// -- Photos, the first start, and a day ---------------------------------------------------------------

const photos = async (...states: MediaLifecycle['state'][]) => { const world = await atHome(), { member, account, glow } = world; account.photos = states.map((state, n) => ({ kind: 'media', asset_id: `00000000-0000-4000-8000-0000000001${10 + n}`, version: 2, state, approved_delivery_ref: state === 'approved' ? `delivery-${n}` : null })); account.moves = 20; account.recompute(glow.catalog); await member.refresh(); await opens(world, 'photos'); return world; };
test('M1: a paused member with a new consent text is told that the profile is paused, and not that it stops showing, before the only photo goes', async () => {
  const world = await atHome(), { member } = world; await at.pressPause(member); newText(world, 'onboarding'); await member.refresh(); const { where, untold } = member.getSeen();
  assert.deepEqual([where!.shown, where!.visibility, at.whatRemovingDoes({ where, untold })], ['unsaid', 'paused', OWN.remove_only_paused]);
  // One that shows for all that is known, under the same new text, may still show.
  assert.equal(at.whatRemovingDoes({ where: { ...where!, visibility: 'visible' }, untold }), WORDS.remove_only_text);
});
test('M5: a first photo was asked for and never arrived, and the app starts anew: the member\'s own page opens, their photo is tried again from there, and the page that comes once does not come over it', async () => {
  const world = await on('photo'), { glow } = world; world.server.upset('photo-upload', 'never'); await at.addPhoto(world.member, PHOTO); assert.equal(page(world.member), 'photo', 'in the same run they stay at the step');
  const { member } = await world.open(); assert.deepEqual([page(member), member.getSeen().where!.open!.page], ['own', 'photo']);
  await opens({ member }, 'photos'); await at.addPhoto(member, { ...PHOTO, selectionId: 'again' }, at.livePhotos(member.getSeen().held)[0]!.asset_id); at.back(member); glow.work(); await at.askAgain(member); assert.equal(page(member), 'own');
});
test('F10: a photo that did not finish, and that Glow then refuses or has removed, stands there once, by Glow\'s name for it; one that can go up again keeps its picture', async () => {
  const refused = async (then: MediaLifecycle['state'], later: boolean) => {
    const world = await photos('approved'), { member, account } = world, reads = (member_: Member) => at.livePhotos(member_.getSeen().held).map(({ state }) => state); let readings = 0;
    world.server.upset('photo-upload', 'never'); const theirs = () => { const photo = account.photos.at(-1)!; photo.state = then; photo.version += 1; account.moves += 1; };
    if (!later) world.meddle.on = (method, path) => { if (method === 'GET' && path === 'media' && account.photos.length === 2 && (readings += 1) === 2) theirs(); }; await at.addPhoto(member, { ...PHOTO, selectionId: 'second' });
    if (later) { assert.deepEqual([text(member), reads(member), member.getSeen().way.typed.photo?.selectionId], [WORDS.did_not_finish, ['approved', 'upload_pending'], 'second'], 'it can go up again'); theirs(); await member.refresh(); }
    assert.deepEqual([reads(member), member.getSeen().way.typed.photo], [then === 'rejected' ? ['approved', 'rejected'] : ['approved'], undefined], `${then}, ${later}`);
  };
  for (const then of ['rejected', 'removed'] as const) for (const later of [false, true]) await refused(then, later);
  // With no name of Glow's for it, it keeps its picture, and its way to go up again.
  const world = await photos('approved'), { member } = world; world.meddle.on = method => method === 'GET' ? undefined : 'never'; await at.addPhoto(member, { ...PHOTO, selectionId: 'second' }); await member.refresh(); assert.equal(at.sameAgain(member.getSeen())?.selectionId, 'second');
  // While another one goes up in its place, that one stands there.
  const other = await photos('approved'); other.server.upset('photo-upload', 'never'); await at.addPhoto(other.member, { ...PHOTO, selectionId: 'second' }); const seen: (string | undefined)[] = []; other.member.subscribe(() => { const { way } = other.member.getSeen(); if (way.pressing && way.typed.photo?.selectionId !== 'second') seen.push(way.typed.photo?.selectionId); });
  await at.addPhoto(other.member, { ...PHOTO, selectionId: 'third' }, at.livePhotos(other.member.getSeen().held)[1]!.asset_id); assert.ok(seen.lastIndexOf('third') > 2 && !seen.slice(0, seen.lastIndexOf('third')).includes(undefined), seen.join());
});
test('the day and the time of the next change are never too early: the minute is rounded up', () => {
  const local = (hour: number, minute: number, second = 0, day = 26) => new Date(2027, 0, day, hour, minute, second).toISOString();
  for (const [moment, said] of [[local(10, 0), 'January 26, 2027, 10:00 AM'], [local(10, 0, 1), 'January 26, 2027, 10:01 AM'], [local(10, 59, 59), 'January 26, 2027, 11:00 AM'], [local(23, 59, 30), 'January 27, 2027, 12:00 AM']] as const) assert.equal(sayMoment(moment), said, moment);
});
