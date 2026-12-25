import { parseApiError, parseAppResponse } from '../contracts/production.ts';
import type { AccountAccess, Error as ApiError } from '../contracts/generated/gapp-api-v1.ts';
import { readSignInAnswer, type CodeStep, type SignInAnswer } from './sign-in-answers.ts';
import type { Answer, Asked, Path, Transport } from './transport.ts';

const SIGN_IN = '/_allauth/app/v1/';
/** Glow's own routes that the app calls, each with the one kind of data it answers with. */
export const OWN_ROUTES = { access: { path: '/api/v1/account/access', kind: 'account_access' } } as const satisfies Record<string, { path: Path; kind: string }>;
export type OwnRoute = keyof typeof OWN_ROUTES;
type OwnData = { access: AccountAccess };
export type OwnAnswer<Route extends OwnRoute> =
  | { kind: 'data'; data: OwnData[Route] }
  | { kind: 'unauthenticated' }
  | { kind: 'refused'; code: ApiError['code']; retryable: boolean }
  | { kind: 'fault' }
  | { kind: 'no_answer' };
type Of<Kind extends SignInAnswer['kind']> = Extract<SignInAnswer, { kind: Kind }>;
type Failed = Of<'fault' | 'no_answer'>;

/** An answer that this route does not give, however well formed, is a fault. */
function only<Kind extends SignInAnswer['kind']>(answer: SignInAnswer, ...kinds: Kind[]): Of<Kind> | Failed {
  return answer.kind === 'no_answer' || (kinds as string[]).includes(answer.kind) ? answer as Of<Kind> | Failed : { kind: 'fault' };
}
/** A step waits for its own kind of code and for no other. */
const step = <Known extends SignInAnswer>(answer: Known, expected: CodeStep): Known | Of<'fault'> => answer.kind === 'code_sent' && answer.step !== expected ? { kind: 'fault' } : answer;

/** Every request that the app makes, each with its answers. Nothing here is sent twice, stored or logged. */
export class GlowApi {
  readonly #transport: Transport;
  constructor(transport: Transport) { this.#transport = transport; }

  async #signIn(asked: Omit<Asked, 'path'> & { path: string }) {
    return readSignInAnswer(await this.#transport.send({ ...asked, path: `${SIGN_IN}${asked.path}` }));
  }

  async signUp(email: string, password: string) {
    return step(only(await this.#signIn({ method: 'POST', path: 'auth/signup', body: { email, password } }), 'code_sent', 'refused', 'limited'), 'verify_email');
  }
  async signIn(email: string, password: string) {
    return step(only(await this.#signIn({ method: 'POST', path: 'auth/login', body: { email, password } }), 'signed_in', 'code_sent', 'signed_out', 'refused', 'limited'), 'verify_email');
  }
  async confirmAddress(code: string, token: string) {
    return only(await this.#signIn({ method: 'POST', path: 'auth/email/verify', headers: { 'X-Session-Token': token }, body: { key: code } }), 'signed_in', 'signed_out', 'refused', 'over', 'limited');
  }
  async askRecovery(email: string) {
    return step(only(await this.#signIn({ method: 'POST', path: 'auth/password/request', body: { email } }), 'code_sent', 'refused', 'limited'), 'password_reset_by_code');
  }
  async checkRecovery(code: string, token: string) {
    return only(await this.#signIn({ method: 'GET', path: 'auth/password/reset', headers: { 'X-Session-Token': token, 'X-Password-Reset-Key': code } }), 'code_right', 'refused', 'over', 'limited');
  }
  async savePassword(code: string, password: string, token: string) {
    return only(await this.#signIn({ method: 'POST', path: 'auth/password/reset', headers: { 'X-Session-Token': token }, body: { key: code, password } }), 'signed_out', 'refused', 'over', 'limited');
  }
  /** `refused_bare`, a 400 that holds its status and nothing else, is the one answer that refuses a refresh token. */
  async refresh(token: string) {
    return only(await this.#signIn({ method: 'POST', path: 'tokens/refresh', body: { refresh_token: token } }), 'renewed', 'refused_bare');
  }
  /** Its answer says nothing sure: a 401 comes back whether it ended the session or the access token had run out. */
  async signOut(access: string) {
    return only(await this.#signIn({ method: 'DELETE', path: 'auth/session', headers: bearer(access) }), 'signed_out');
  }

  /** One of Glow's own routes, whose every answer the generated validators read. */
  async own<Route extends OwnRoute>(route: Route, access: string): Promise<OwnAnswer<Route>> {
    const { path, kind } = OWN_ROUTES[route];
    return readOwn<Route>(await this.#transport.send({ method: 'GET', path, headers: bearer(access) }), kind);
  }
}

const bearer = (access: string) => ({ Authorization: `Bearer ${access}` });

function readOwn<Route extends OwnRoute>(answer: Answer | null, kind: string): OwnAnswer<Route> {
  if (!answer) return { kind: 'no_answer' };
  try {
    if (answer.status === 200) {
      const { data } = parseAppResponse(answer.body);
      return data.kind === kind ? { kind: 'data', data: data as OwnData[Route] } : { kind: 'fault' };
    }
    const { code, retryable } = parseApiError(answer.body);
    // The one refusal that the app acts on by itself: status and code have to agree on it.
    if ((answer.status === 401) !== (code === 'unauthenticated')) return { kind: 'fault' };
    return code === 'unauthenticated' ? { kind: 'unauthenticated' } : answer.status >= 400 ? { kind: 'refused', code, retryable } : { kind: 'fault' };
  } catch {
    return { kind: 'fault' };
  }
}
