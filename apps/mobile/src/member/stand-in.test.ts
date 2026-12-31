import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { OwnIntent } from '../api/glow-api.ts';
import { NOT_STATED, ROMANCE, type Field } from './held.ts';
import { PlayGlow } from './testing.ts';

/** The stand-in refuses a save of a field where the server does (AC2-C C1, M7; `contract.py`, `_profile_field_intent`; `profile_fields.py`, `own_value_refusal`, `own_words_refusal`, `shown_refusal` and `answer_refusal`), so that a command that no server takes is met by the tests and the walks. */
test('a field that the server refuses by its form, its words, its number of choices or its main answer is `invalid_request`, and nothing is stored; the same without that is taken', () => {
  const glow = new PlayGlow(), account = glow.settled('someone@example.invalid'), policy_version = glow.catalog.policy_version; account.sensitive = { version: 1, state: 'accepted', policy_version: glow.catalog.consents.sensitive_profile.policy_version }; let key = 0;
  const save = (field: Field, value_ids: string[], own_words: string | null = null, shown = field === 'looking_for') => { const body = { operation: 'profile_field', meta: { idempotency_key: `k${++key}`, expected_version: account.fields[field]?.version ?? 0 }, policy_version, field, value_ids, own_words, shown } as unknown as OwnIntent; return glow.own({ path: '/api/v1/profile/fields', method: 'POST', headers: {}, body: body as never, init: {} } as never, { address: 'someone@example.invalid' } as never); };
  const refused = ANSWERS.error(400, 'invalid_request');
  for (const [what, ...args] of [
    ['own words with relationship status', 'relationship_status', ['single'], 'mine'], ['own words with "looking for"', 'looking_for', [ROMANCE], 'mine'], ['"looking for" that is not shown', 'looking_for', [ROMANCE], null, false], ['own words over 40 characters', 'gender', ['man'], 'x'.repeat(41)], ['blank own words', 'gender', ['man'], ' '],
    ['no answer at all', 'gender', []], ['one answer twice', 'looking_for', [ROMANCE, ROMANCE]], ['more answers than the list allows', 'gender', ['man', 'woman']], ['"not stated" as a gender', 'gender', [NOT_STATED]], ['"looking for" without a main answer', 'looking_for', ['casual']], ['a finer answer without its main one', 'looking_for', ['friendship', 'casual']],
  ] as [string, Field, string[], (string | null)?, boolean?][]) { const before = structuredClone(account.fields); assert.deepEqual(save(...args), refused, what); assert.deepEqual(account.fields, before, what); }
  for (const args of [['relationship_status', ['single']], ['looking_for', ['friendship', ROMANCE, 'casual']], ['gender', ['woman'], 'x'.repeat(40)], ['orientation', [NOT_STATED], 'mine']] as [Field, string[], (string | null)?][]) assert.equal(save(...args)?.status, 200, args.join());
});
