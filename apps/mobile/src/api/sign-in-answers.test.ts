import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import { readSignInAnswer } from './sign-in-answers.ts';

const A = 'a'.repeat(40), R = 'r'.repeat(40), S = 's'.repeat(32);
// Each form as the composed server gave it on 25 December 2026, with made-up values.
const FORMS = {
  'a sign-in': [ANSWERS.signedIn(A, R), { kind: 'signed_in', pair: { access: A, refresh: R } }],
  'a refresh': [ANSWERS.renewed(A, R), { kind: 'renewed', pair: { access: A, refresh: R } }],
  'a recovery code that is right': [ANSWERS.codeRight(), { kind: 'code_right' }],
  'a code for the address': [ANSWERS.codeSent('verify_email', S), { kind: 'code_sent', step: 'verify_email', token: S }],
  'a code for a recovery': [ANSWERS.codeSent('password_reset_by_code', S), { kind: 'code_sent', step: 'password_reset_by_code', token: S }],
  'a sign-out': [ANSWERS.unauthenticated(), { kind: 'signed_out' }],
  'a refusal with a field': [ANSWERS.refused('incorrect_code', 'key'), { kind: 'refused', codes: ['incorrect_code'] }],
  'a refusal without one': [ANSWERS.refused('too_many_login_attempts'), { kind: 'refused', codes: ['too_many_login_attempts'] }],
  'a refused refresh': [ANSWERS.bare(400), { kind: 'refused_bare' }],
  'a step that is over': [ANSWERS.bare(409), { kind: 'over' }],
  'a step whose session is gone': [ANSWERS.gone(), { kind: 'over' }],
  'a limit': [ANSWERS.bare(429), { kind: 'limited' }],
} as const;
type Json = Record<string, unknown>;
/** Every object inside a body, each with the way to it. */
function* objects(value: unknown, path: (string | number)[] = []): Generator<(string | number)[]> {
  if (Array.isArray(value)) { for (const [index, item] of value.entries()) yield* objects(item, [...path, index]); return; }
  if (typeof value !== 'object' || value === null) return;
  yield path;
  for (const [name, item] of Object.entries(value)) yield* objects(item, [...path, name]);
}
const changed = (body: unknown, path: readonly (string | number)[], change: (object: Json) => void) => {
  const copy = structuredClone(body);
  change(path.reduce<unknown>((at, step) => (at as Json)[step], copy) as Json);
  return copy;
};

for (const [name, [answer, expected]] of Object.entries(FORMS)) test(`${name} is read, and nothing that differs from it by one field`, () => {
  assert.deepEqual(readSignInAnswer(answer), expected);
  let tried = 0;
  for (const path of objects(answer.body)) {
    const at = path.reduce<unknown>((object, step) => (object as Json)[step], answer.body) as Json;
    const bodies = [changed(answer.body, path, object => { object.extra = 'x'; })];
    for (const field of Object.keys(at)) {
      // These two may be left out: a flow that is not waited for, and the field that a refusal is about.
      if (field !== 'is_pending' && field !== 'param' && !(field === 'errors')) bodies.push(changed(answer.body, path, object => { delete object[field]; }));
      for (const wrong of [null, 7.5, 'x', [], {}]) if (!(field === 'is_authenticated' && wrong === null) && typeof wrong !== typeof at[field]) bodies.push(changed(answer.body, path, object => { object[field] = wrong; }));
    }
    for (const body of bodies) { tried += 1; assert.equal(readSignInAnswer({ status: answer.status, body }).kind, 'fault', `${path.join('.')}: ${JSON.stringify(body)}`); }
  }
  assert.ok(tried >= 4);
  // The body's own status, and the one it came with.
  assert.equal(readSignInAnswer({ status: answer.status + 1, body: answer.body }).kind, 'fault');
  assert.equal(readSignInAnswer({ status: answer.status, body: { ...answer.body as Json, status: 200 + answer.status } }).kind, 'fault');
});

test('nothing else is an answer: another body, a server\'s fault, a pending step with no token, two at once, an unusable token', () => {
  assert.deepEqual(readSignInAnswer(null), { kind: 'no_answer' });
  const pending = ANSWERS.codeSent('verify_email', S);
  for (const answer of [
    { status: 200, body: undefined }, { status: 400, body: undefined }, { status: 400, body: { status: 400, errors: [] } }, { status: 200, body: [] }, { status: 302, body: { status: 302 } },
    ANSWERS.bare(500), ANSWERS.error(503, 'provider_unavailable', true), ANSWERS.error(401, 'unauthenticated'), ANSWERS.access(),
    { status: 401, body: changed(pending.body, ['meta'], meta => { delete meta.session_token; }) },
    { status: 401, body: changed(pending.body, ['data', 'flows', 3], flow => { flow.is_pending = true; }) },
    { status: 401, body: changed(pending.body, ['data', 'flows', 0], flow => { flow.id = 'mfa_login'; }) },
    ANSWERS.signedIn(A, `${R}\r\nX-Other: 1`), ANSWERS.signedIn('short', R), ANSWERS.renewed(`${A} `, R),
  ]) assert.deepEqual(readSignInAnswer(answer), { kind: 'fault' }, JSON.stringify(answer));
});
