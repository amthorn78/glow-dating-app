import assert from 'node:assert/strict';
import test from 'node:test';
import { FAULTS, NO_FAULTS, walk, WHO, type Kind } from './walks.ts';

/**
 * A small part of the random walks (DM-139, BZ7), with fixed seeds, so that nothing here is left to chance. The record of AC2-B, sections C1, C2 and C4 to C9, has the many.
 * What a walk may still meet and is no fault is left out by its name (`NO_FAULTS`; DM-141, CB6).
 */
for (const [kind, first] of [['one phone', 1000], ['a second phone and the lists', 5000], ['somebody else signs in', 9000]] as [Kind, number][]) test(`120 walks over the pages, ${kind}, by four kinds of people: none of ${Object.keys(FAULTS).length} faults is met`, async () => {
  let presses = 0, came = 0; const who = new Map<string, number>(), names = Object.keys(NO_FAULTS);
  for (let seed = first; seed < first + 120; seed += 1) { const one = await walk(seed, kind); assert.deepEqual(one.met.map(fault => FAULTS[fault]), [], `seed ${seed}\n${one.trail.join('\n')}`); assert.ok(one.known.every(name => names.includes(name))); presses += one.pressed; who.set(one.who, (who.get(one.who) ?? 0) + 1); if (one.came) came += 1; }
  assert.ok(presses > 1_500, `${presses} presses`); assert.equal(came > 10, kind === 'somebody else signs in', `${came} times`); assert.deepEqual(WHO.map(each => who.get(each)! >= 28), [true, true, true, true]);
});
test('what the measure once rang for, and is no fault: a repeat that Glow knows and that changes nothing, a consent or a set that Glow refused where the app could not know, and a set whose labels stand in another order behind words of their own', async () => {
  for (const seed of [1_710_000_942, 1_700_002_909, 1_800_001_898, 1_020_000_876]) { const { met, trail } = await walk(seed, 'a second phone and the lists'); assert.deepEqual(met, [], `seed ${seed}\n${trail.join('\n')}`); }
});
