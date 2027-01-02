import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { Change } from './change.ts';
import { memberWorld } from './testing.ts';

/**
 * The member's store tells of each save that Glow took, and of each whose answer did not tell (AC3's brief, D6; DM-159, CU11):
 * what a list of people goes by can have moved with it. A refusal that tells moved nothing, and is not told.
 */
type Told = [kind: Change['do'], how: 'taken' | 'untold'];
async function listening() {
  const world = memberWorld(), client = await world.visible(), told: Told[] = [], whose = new Set<object>();
  client.member.onSave = (person, kind, how) => { told.push([kind, how]); whose.add(person); };
  return { ...world, client, member: client.member, told, whose };
}

test('each save that Glow took is told, a repeat that it knew too, and one whose answer was lost; a refusal that tells is not', async () => {
  const { member, server, told, whose, glow } = await listening();
  assert.deepEqual([await member.save({ do: 'profile', display_name: 'Another Name' }), told.splice(0)], [{ kind: 'saved' }, [['profile', 'taken']]]);
  assert.deepEqual([await member.save({ do: 'filters', minimum_age: 30, maximum_age: 40 }), told.splice(0)], [{ kind: 'saved' }, [['filters', 'taken']]]);
  // Its answer is lost: it can have been taken. Asked for again, Glow knows it, and that is told as taken.
  server.upset('/api/v1/profile/area', 'lost');
  assert.deepEqual([await member.save({ do: 'area', area_id: '10100' }), told.splice(0)], [{ kind: 'unknown' }, [['area', 'untold']]]);
  assert.deepEqual([await member.save({ do: 'area', area_id: '10100' }), told.splice(0)], [{ kind: 'saved' }, [['area', 'taken']]]);
  // It never arrived, and an answer that is none: neither tells.
  server.upset('/api/v1/profile', 'never');
  assert.deepEqual([await member.save({ do: 'profile', summary: 'Words.' }), told.splice(0)], [{ kind: 'unknown' }, [['profile', 'untold']]]);
  server.upset('/api/v1/profile/filters', { status: 200, body: { nothing: true } }, ANSWERS.error(503, 'provider_unavailable', true));
  assert.deepEqual([(await member.save({ do: 'filters', minimum_age: 31, maximum_age: 41 })).kind, (await member.save({ do: 'filters', minimum_age: 31, maximum_age: 41 })).kind, told.splice(0)], ['fault', 'unavailable', [['filters', 'untold'], ['filters', 'untold']]]);
  // Refusals that tell: nothing was saved by them.
  server.upset('/api/v1/profile/area', ANSWERS.error(400, 'invalid_request'));
  glow.of().profile!.version += 1;
  assert.deepEqual([(await member.save({ do: 'area', area_id: '99999' })).kind, (await member.save({ do: 'visibility', action: 'resume' })).kind, told.splice(0)], ['invalid', 'conflict', []]);
  assert.equal(whose.size, 1);
});

test('a save that went by itself once more after `stale_version` is told once, and a photo\'s is told by its own kind', async () => {
  const { member, glow, told } = await listening();
  glow.of().profile!.version += 1;
  assert.deepEqual([await member.save({ do: 'visibility', action: 'pause' }), told.splice(0)], [{ kind: 'saved' }, [['visibility', 'taken']]]);
  const asset = member.getSnapshot().held.photos!.items[0]!.asset_id;
  assert.deepEqual([await member.save({ do: 'reorder', ordered_asset_ids: [asset] }), told.splice(0)], [{ kind: 'saved' }, [['reorder', 'taken']]]);
});

test('whoever is told is the person whose save it was: for somebody who has gone by then, nothing more is read or saved', async () => {
  const { member, client, told, server } = await listening();
  const before = member.getSnapshot().held.profile!.display_name;
  client.member.onSave = (_, kind, how) => { told.push([kind, how]); void client.account.signOut(); };
  const asked = server.asked.length;
  assert.deepEqual([await member.save({ do: 'profile', display_name: 'Gone By Then' }), told], [{ kind: 'signed_out' }, [['profile', 'taken']]]);
  assert.deepEqual([member.getSnapshot().held, before === 'Gone By Then'], [{}, false]);
  // The command itself, and nothing of theirs after it: what follows is the sign-out's own.
  assert.ok(server.asked.slice(asked + 1).every(({ path }) => !path.startsWith('/api/')));
});
