import assert from 'node:assert/strict';
import test from 'node:test';
import { COMMANDS, OWN_ROUTES } from '../api/glow-api.ts';
import { newKey } from './change.ts';
import { ALL, ROMANCE, type Held } from './held.ts';
import { inTheWay, type Sets } from './show-me.ts';
import { catalog } from './testing.ts';

test('a key is the time and random characters together, in the contract\'s own form: neither two starts at one moment nor one start twice makes the same', () => {
  const now = Date.UTC(2026, 11, 27), many = new Set(Array.from({ length: 5_000 }, () => newKey(now)));
  assert.equal(many.size, 5_000);
  for (const key of many) assert.match(key, /^[A-Za-z0-9][A-Za-z0-9._:-]{0,99}$/);
  const half = () => 0.5;
  assert.notEqual(newKey(now, half), newKey(now + 1, half), 'the time is in it');
  assert.notEqual(newKey(now, half), newKey(now, () => 0.25), 'and so is chance');
  assert.match(newKey(-5.5, () => 0.999_999), /^k-5-9{24}$/);
});

test('each command goes to the path of the read that it changes, but for a pause', () => {
  const reads = Object.values(OWN_ROUTES).map(({ path }) => path as string);
  assert.equal(new Set(reads).size, reads.length);
  assert.deepEqual(Object.entries(COMMANDS).filter(([, { path }]) => !reads.includes(path)).map(([name]) => name), ['visibility']);
});

const EVERYONE: Sets = { gender: [ALL], orientation: [ALL], looking_for: [ALL], relationship_status: [ALL] };
const held = (change: (offered: ReturnType<typeof catalog>) => void = () => undefined, consent: string | null = null): Held => {
  const offered = catalog(); change(offered);
  const value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: true, choose_again: false });
  return { catalog: offered, sensitive: { kind: 'sensitive_consent', version: 2, state: consent ? 'accepted' : 'not_given', policy_version: consent }, fields: { kind: 'own_profile_fields', policy_version: 'c', gender: value('man'), orientation: value(), looking_for: value(ROMANCE, 'new-friends'), relationship_status: value() } };
};
test('the sets that the server would refuse, each with its reason, and none that it takes', () => {
  const NOW = 'consent.sensitive_profile.v1';
  const rows: [Partial<Sets>, Held, unknown[]][] = [
    [{}, held(), []], [{ gender: ['man', 'woman'] }, held(), []],
    [{ looking_for: ['new-friends', ROMANCE] }, held(({ looking_for }) => { looking_for.narrowable = false; }), []], // their own answers, in any order, are always taken
    [{ looking_for: ['new-friends'] }, held(), [['looking_for', 'retired_value', ['new-friends']]]],
    [{ looking_for: ['friendship'] }, held(({ looking_for }) => { looking_for.narrowable = false; }), [['looking_for', 'not_narrowable', ['friendship']]]],
    [{ orientation: ['queer'] }, held(undefined, NOW), []], [{ orientation: ['queer'] }, held(), [['orientation', 'consent', ['queer']]]],
    [{ relationship_status: ['single', 'gone'], gender: ['man'] }, held(({ gender }) => { gender.narrowable = false; }, 'consent.sensitive_profile.v0'), [['gender', 'not_narrowable', ['man']], ['relationship_status', 'retired_value', ['gone']], ['relationship_status', 'consent', ['single', 'gone']]]],
  ];
  for (const [sets, state, expected] of rows) assert.deepEqual(inTheWay({ ...EVERYONE, ...sets }, state).map(({ field, why, values }) => [field, why, values]), expected, JSON.stringify(sets));
});
