import assert from 'node:assert/strict';
import test from 'node:test';
import { FAULTS, walk, type Kind } from './walks.ts';

/** A small part of the random walks (DM-139, BZ7), with fixed seeds, so that nothing here is left to chance. The record of AC2-B, sections C1 and C2, has the many. */
for (const [kind, first] of [['one phone', 1000], ['a second phone and the lists', 5000]] as [Kind, number][]) test(`120 walks over the pages, ${kind}: none of ${Object.keys(FAULTS).length} faults is met`, async () => {
  let presses = 0;
  for (let seed = first; seed < first + 120; seed += 1) { const { met, pressed, trail } = await walk(seed, kind); assert.deepEqual(met.map(fault => FAULTS[fault]), [], `seed ${seed}\n${trail.join('\n')}`); presses += pressed; }
  assert.ok(presses > 1_500, `${presses} presses`);
});
