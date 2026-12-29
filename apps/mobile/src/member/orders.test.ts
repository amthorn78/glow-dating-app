import assert from 'node:assert/strict';
import test from 'node:test';
import { EVENTS, order, PEOPLE } from './orders.ts';

/** The script of every order (DM-143, CD7) is run by hand. Here it only shows that it still walks: one order for each of the three people, each of which met its fault on C5, and one for each of C7's three faults, met on C6. */
const [types, button, , others, same, reads, newText, , , never, , date] = EVENTS, [first, back, noChart] = PEOPLE;
for (const [who, events, ends] of [
  [first, [types, same, button, button], 'area'], [noChart, [types, button, same, reads], 'waiting'], [back, [types, newText, reads, button], 'birth'],
  [noChart, [button, never, button], 'birth(: .*)?'], [back, [types, button, others, button], 'birth(: .*)?'], [noChart, [date, button, others, reads, button], 'birth(: .*)?'],
] as const) test(`${who}: ${events.join('; ')}. They stand where they belong, and none of the script's faults is met`, async () => {
  const { met, can, trail } = await order(who, events); assert.deepEqual([met, can.length, trail.length], [[], events.length, events.length], trail.join('\n')); assert.match(trail.at(-1)!, new RegExp(`: ${ends}$`));
});
