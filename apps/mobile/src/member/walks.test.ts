import assert from 'node:assert/strict';
import test from 'node:test';
import { FAULTS, NO_FAULTS, walk, type Kind } from './walks.ts';

/** A small part of the random walks (DM-139, BZ7), with fixed seeds, so that nothing here is left to chance. What a walk can meet and is no fault is left out by its name (`NO_FAULTS`). The record of AC2-B, sections C1, C2 and C4, has the many. */
for (const [kind, first, least] of [['one phone', 1000, 1_500], ['a second phone and the lists', 5000, 1_500], ['somebody else signs in', 9000, 1_000]] as [Kind, number, number][]) test(`120 walks over the pages, ${kind}: none of ${Object.keys(FAULTS).length} faults is met`, async () => {
  let presses = 0;
  for (let seed = first; seed < first + 120; seed += 1) {
    const { met, noFault, pressed, trail } = await walk(seed, kind); assert.deepEqual(met.map(fault => FAULTS[fault]), [], `seed ${seed}\n${trail.join('\n')}`); presses += pressed;
    // Each needs another phone.
    if (kind !== 'a second phone and the lists') assert.deepEqual(noFault.map(each => NO_FAULTS[each]), [], `seed ${seed}`);
  }
  assert.ok(presses > least, `${presses} presses`);
});
