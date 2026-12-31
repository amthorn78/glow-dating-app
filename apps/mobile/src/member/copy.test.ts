import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BEFORE } from '../account/copy.ts';
import { OWN, WORDS, wordsFor } from './copy.ts';
import type { Outcome } from './outcome.ts';

/** Every line of the pages, with a value where one goes in. */
const lines = (words: object): string[] => Object.values(words).flatMap((entry: unknown): string[] => typeof entry === 'string' ? [entry] : typeof entry === 'function' ? [String((entry as (...values: unknown[]) => unknown)('gender', 'retired_value', true, 'x'))] : lines(entry as object));
const ALL = [...lines(WORDS), ...lines(OWN)];

test('no line of the pages names a provider, or one of the ten categories', () => {
  const source = readFileSync(new URL('../../../../services/api/glow_domain/priorities.py', import.meta.url), 'utf8');
  const categories = [.../CATEGORIES[^=]*=\s*\(([^)]*)\)/.exec(source)![1]!.matchAll(/"([a-z]+)"/g)].map(([, name]) => name!);
  assert.equal(categories.length, 10); assert.ok(categories.includes('harmony') && ALL.length > 150);
  for (const line of ALL) assert.deepEqual(line.toLowerCase().split(/[^a-z]+/).filter(word => categories.includes(word)), [], line);
  for (const line of [...ALL, ...lines(BEFORE)]) assert.doesNotMatch(line, /\b(providers?|stream|cloudflare|r2|allauth|railway|channels?|server|dating)\b/i, line);
});
test('each line is a plain one: none is empty, none shouts, and each that is more than a label ends as a sentence does', () => {
  for (const line of ALL) { assert.doesNotMatch(line, /[!…]|undefined|\s{2}/, line); assert.equal(line, line.trim()); if (/[.?] /.test(line)) assert.match(line, /[.?]$/, line); }
});

type Unsaved = Exclude<Outcome, { kind: 'saved' | 'signed_out' }>;
const OUTCOMES: Readonly<Record<Unsaved['kind'], readonly Unsaved[]>> = {
  unknown: [{ kind: 'unknown' }], changed: [{ kind: 'changed', gone: [] }, { kind: 'changed', gone: ['x'] }], new_text: [{ kind: 'new_text' }],
  invalid: ([null, 'no_such_date', 'future_date', 'place_blank', 'time_missing', 'area_gone', 'name_blank', 'too_long', 'ages_crossed', 'photo'] as const).map(why => ({ kind: 'invalid', why })),
  unavailable: [{ kind: 'unavailable' }], limit: [{ kind: 'limit', next: null }], not_allowed: ([null, 'under_age', 'no_pass', 'no_consent', 'no_private_consent', 'something_missing'] as const).map(why => ({ kind: 'not_allowed', why })),
  conflict: [{ kind: 'conflict' }], fault: [{ kind: 'fault' }], in_the_way: [{ kind: 'in_the_way', sets: [] }], unread: [{ kind: 'unread' }],
  unfinished: [{ kind: 'unfinished', asset_id: 'a' }], not_approved: [{ kind: 'not_approved', asset_id: 'a' }], removed: [{ kind: 'removed', asset_id: 'a' }], not_known: [{ kind: 'not_known', asset_id: 'a' }], kept: [{ kind: 'kept', asset_id: 'a' }],
};
test('each outcome has its words, and those that do not know whether something was saved never say that it was not', () => {
  for (const outcome of Object.values(OUTCOMES).flat()) assert.ok(wordsFor(outcome).length > 20, JSON.stringify(outcome));
  // An earlier press can have saved what was typed, also after `unread`, and `provider_unavailable` can follow a save that took effect (D3, D5).
  for (const kind of ['unknown', 'unavailable', 'fault', 'unread', 'changed'] as const) for (const outcome of OUTCOMES[kind]) assert.doesNotMatch(wordsFor(outcome), /did not save\.|not saved|nothing (?:was|is) saved|are not saved/i, kind);
  // `unread` says two things: what Glow holds could not be seen, and nothing more was saved (DM-138, BY4).
  assert.match(OWN.unread, /^Glow could not check what it holds, so it saved nothing more\./);
  assert.match(OWN.unknown, /cannot tell yet whether that was saved/);
});
test('no line says that a profile shows by itself, but for the page that waits, what the member\'s own page says while Glow is checking, and the sheet that takes the consent back', () => {
  assert.deepEqual(ALL.filter(line => /by itself/.test(line)).sort(), [WORDS.checks_text, WORDS.long_text, WORDS.again_shows, WORDS.still_checking('gender')].sort());
});
