import assert from 'node:assert/strict';
import test from 'node:test';
import type { Held } from './held.ts';
import { choicesGone, whatIsWrong, whyNotAllowed } from './outcome.ts';
import { catalog } from './testing.ts';

const NOW = Date.UTC(2026, 11, 27, 23, 59);
const age = (birth_date: string | null): Held['age'] => ({ kind: 'own_age_state', version: 2, state: birth_date ? 'self_declared_adult' : 'unknown', birth_date });

test('a date is called future, or no date at all, by the server\'s own day', () => {
  for (const [birth_date, why] of [['2026-12-27', null], ['2026-12-28', 'future_date'], ['2025-02-29', 'no_such_date'], ['2024-02-29', null], ['1994-3-2', 'no_such_date'], ['', 'no_such_date'], ['0000-01-01', null]] as const) assert.equal(whatIsWrong({ do: 'adult_check', birth_date }, {}, NOW), why, birth_date);
});

test('at the birth details, `forbidden` is a date under 18 only where the pass has just gone and the date is one: nobody is called under age for a pass that went elsewhere', () => {
  const why = (birth_date: string | undefined, was: Held['age'], held: Held) => whyNotAllowed({ do: 'birth_input', ...(birth_date && { birth_date }) }, was, held, NOW);
  const completion: Held['completion'] = { kind: 'own_completion', visibility: 'incomplete', missing: ['consent'] };
  assert.deepEqual([why('2008-12-28', age('1994-03-02'), { age: age(null) }), why('2008-12-27', age('1994-03-02'), { age: age(null) }), why('2008-12-28', age(null), { age: age(null) }), why(undefined, age('1994-03-02'), { age: age(null) })], ['under_age', 'no_pass', 'no_pass', 'no_pass']);
  assert.deepEqual([why('1994-03-02', age('1994-03-02'), { age: age('1994-03-02'), completion }), why('1994-03-02', age('1994-03-02'), { age: age('1994-03-02') }), why('1994-03-02', age('1994-03-02'), {})], ['no_consent', null, null]);
});

test('a choice that is gone is named, and the server\'s own marks never are', () => {
  const held: Held = { catalog: catalog() };
  assert.deepEqual(choicesGone({ do: 'profile_field', field: 'looking_for', value_ids: ['friendship', 'new-friends'] }, held), ['new-friends']);
  assert.deepEqual(choicesGone({ do: 'profile_field', field: 'orientation', value_ids: ['not-stated'] }, held), []);
  assert.deepEqual(choicesGone({ do: 'preferences', sets: { gender: ['all'], orientation: ['gone'] } }, held), ['gone']);
  assert.deepEqual(choicesGone({ do: 'filters', minimum_age: 18, maximum_age: null, distance_choice: 'near' }, held), ['near']);
  assert.deepEqual(choicesGone({ do: 'area', area_id: '10100' }, held), []);
});
