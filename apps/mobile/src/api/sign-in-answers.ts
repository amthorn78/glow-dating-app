import type { Answer } from './transport.ts';

/**
 * The closed decoder of the sign-in service's answers (allauth 65.21.1 as Glow configures it; the
 * contract guide, "allauth's routes"). Its routes are not in Glow's contract, so no generated
 * validator knows them. An answer has exactly the fields written here, each of its kind, and its
 * body's own status is the one it came with. Anything else is a `fault`: an answer with a missing,
 * extra or wrong field is an error, never a guess. None of its words leave this module, only its
 * codes (PF01 section 7, "Product presentation").
 */
export type Pair = Readonly<{ access: string; refresh: string }>;
export type CodeStep = 'verify_email' | 'password_reset_by_code';
export type SignInAnswer =
  | { kind: 'signed_in'; pair: Pair }
  | { kind: 'renewed'; pair: Pair }
  | { kind: 'code_right' }
  | { kind: 'code_sent'; step: CodeStep; token: string }
  | { kind: 'signed_out' }
  | { kind: 'refused'; codes: readonly string[] }
  | { kind: 'refused_bare' }
  | { kind: 'over' }
  | { kind: 'limited' }
  | { kind: 'fault' }
  | { kind: 'no_answer' };

type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, Check>>;
type Body = { data: { flows: { id: string; is_pending?: boolean }[] } & Record<string, string>; meta: Record<string, string>; errors: { code: string }[] };

const text: Check = value => typeof value === 'string';
const bool: Check = value => typeof value === 'boolean';
const number: Check = value => typeof value === 'number' && Number.isFinite(value);
const is = (...values: unknown[]): Check => value => values.includes(value);
const list = (check: Check): Check => value => Array.isArray(value) && value.every(check);
const fields = (required: Fields, optional: Fields = {}): Check => value => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const found = value as Record<string, unknown>;
  return Object.keys(required).every(name => Object.hasOwn(found, name)) &&
    Object.entries(found).every(([name, held]) => (Object.hasOwn(required, name) ? required[name] : Object.hasOwn(optional, name) ? optional[name] : undefined)?.(held) === true);
};
/** A token goes into a header, so nothing that could end one is a token. */
const token: Check = value => typeof value === 'string' && /^[\x21-\x7e]{16,4096}$/.test(value);

const user = fields({ id: number, display: text, email: text, has_usable_password: bool, username: text });
const method = fields({ method: is('password'), at: number, email: text });
const flow = fields({ id: is('login', 'signup', 'verify_email', 'password_reset_by_code') }, { is_pending: bool });
const bare = (status: number) => fields({ status: is(status) });
const signedIn = fields({ status: is(200), data: fields({ user, methods: list(method) }), meta: fields({ is_authenticated: is(true), session_token: token, access_token: token, refresh_token: token }) });
const renewed = fields({ status: is(200), data: fields({ access_token: token, refresh_token: token }) });
const codeRight = fields({ status: is(200), data: fields({ user }) });
const unauthenticated = (status: number) => fields({ status: is(status), data: fields({ flows: list(flow) }), meta: fields({ is_authenticated: is(false, null) }, { session_token: token }) });
const refused = fields({ status: is(400), errors: list(fields({ message: text, code: text }, { param: text })) });

export function readSignInAnswer(answer: Answer | null): SignInAnswer {
  if (!answer) return { kind: 'no_answer' };
  const { status, body } = answer, known = body as Body;
  if (status === 200) {
    if (signedIn(body)) return { kind: 'signed_in', pair: { access: known.meta.access_token!, refresh: known.meta.refresh_token! } };
    if (renewed(body)) return { kind: 'renewed', pair: { access: known.data.access_token!, refresh: known.data.refresh_token! } };
    if (codeRight(body)) return { kind: 'code_right' };
  }
  if (status === 400) {
    if (bare(400)(body)) return { kind: 'refused_bare' };
    if (refused(body) && known.errors.length > 0) return { kind: 'refused', codes: known.errors.map(error => error.code) };
  }
  if (status === 401 && unauthenticated(401)(body)) {
    const waiting = known.data.flows.filter(entry => entry.is_pending === true).map(entry => entry.id);
    if (waiting.length === 0) return { kind: 'signed_out' };
    // A pending step without the token that finishes it is of no use, and two at once are not an answer Glow's server gives.
    if (waiting.length === 1 && known.meta.session_token) return { kind: 'code_sent', step: waiting[0] as CodeStep, token: known.meta.session_token };
  }
  if ((status === 409 && bare(409)(body)) || (status === 410 && unauthenticated(410)(body))) return { kind: 'over' };
  if (status === 429 && bare(429)(body)) return { kind: 'limited' };
  return { kind: 'fault' };
}
