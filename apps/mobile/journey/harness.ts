/**
 * What both runs of the account journey share (AC1's brief, D12): where the composed server is, how a
 * mailed code is read, and the ledger of every value of the run that no output may hold. The server is
 * the proof's `composed-serve`, on a throwaway database, with made-up people. See `README.md`.
 */
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import type { Kind } from './scan.ts';

const named = (name: string): string => { const value = process.env[name]; if (!value) throw new Error(`${name} is not set.`); return value; };
export const SERVER = named('GLOW_JOURNEY_ORIGIN');
export const LEDGER = named('GLOW_JOURNEY_LEDGER');
const CODE_PORT = named('GLOW_JOURNEY_CODE_PORT'), PYTHON = named('GLOW_JOURNEY_PYTHON');
/** Both runs start in `apps/mobile`, by its npm scripts. */
const PROOF = resolve('../../proofs/postgres-ordering');

const recorded = new Set<string>();
/** Writes a value into the run's ledger, which `scan.ts` then looks for in all that the job would show. */
export function record(kind: Kind, value: unknown): void {
  if (typeof value !== 'string' || !value || recorded.has(value)) return;
  // A shorter one would be found in any text.
  if (value.length < 6) throw new Error(`A ${kind} of the run is too short to look for.`);
  recorded.add(value);
  appendFileSync(LEDGER, `${JSON.stringify([kind, value])}\n`, { mode: 0o600 });
}

/** What a request and its answer hold, by the names that the server's routes give them. */
export function recordRequest(headers: Readonly<Record<string, string>>, body: string | null | undefined): void {
  const lower = Object.fromEntries(Object.entries(headers).map(([name, value]) => [name.toLowerCase(), value]));
  record('token', lower.authorization?.replace(/^Bearer /, '')); record('token', lower['x-session-token']); record('code', lower['x-password-reset-key']);
  const sent = parsed(body);
  record('address', sent.email); record('password', sent.password); record('code', sent.key); record('token', sent.refresh_token);
}
export function recordAnswer(body: string): void {
  const { meta, data } = parsed(body);
  for (const part of [meta, data]) for (const name of ['session_token', 'access_token', 'refresh_token']) record('token', (part as Record<string, unknown> | undefined)?.[name]);
}
function parsed(text: string | null | undefined): Record<string, unknown> {
  try { const value = JSON.parse(text ?? '') as unknown; return typeof value === 'object' && value ? value as Record<string, unknown> : {}; } catch { return {}; }
}

export const newAddress = () => { const address = `journey.${randomBytes(6).toString('hex')}@example.invalid`; record('address', address); return address; };
export const newPassword = () => { const password = `Synthetic-${randomBytes(12).toString('base64url')}`; record('password', password); return password; };

/** The command reads the settings module's name and nothing else of its environment. */
const environment: Record<string, string | undefined> = { PATH: process.env.PATH, HOME: process.env.HOME, LANG: 'C.UTF-8', DJANGO_SETTINGS_MODULE: 'glow_ordering_proof.composed_settings' };
/** The last code mailed to an address, by the proof's own command. */
export async function mailedCode(address: string): Promise<string> {
  const { stdout } = await promisify(execFile)(PYTHON, ['-m', 'glow_ordering_proof', 'composed-code', '--port', CODE_PORT, '--address', address],
    { cwd: PROOF, env: environment as NodeJS.ProcessEnv })
    // The command's own error holds the address.
    .catch(() => { throw new Error('composed-code gave no code.'); });
  const code = stdout.trim();
  record('code', code);
  return code;
}
/** A code of the right form that is not the one that was mailed. */
export const otherCode = (code: string | null) => { const other = code === 'BCDF-GHJK' ? 'CDFG-HJKL' : 'BCDF-GHJK'; record('code', other); return other; };

/** The server allows one network address 30 sign-ins and 20 sign-ups a minute. Each one sent is counted, and `room` waits for the next. */
const LIMITS = { 'auth/login': 28, 'auth/signup': 18 } as const, sent = new Map<string, number[]>();
type Limited = keyof typeof LIMITS;
const recent = (route: string) => (sent.get(route) ?? []).filter(at => Date.now() - at < 61_000);
export function counted(url: string): void { for (const route of Object.keys(LIMITS)) if (url.endsWith(route)) sent.set(route, [...recent(route), Date.now()]); }
/** Waits outside the app, whose own time limit would run out on it. */
export async function room(route: Limited, needed: number): Promise<void> {
  while (recent(route).length + needed > LIMITS[route]) await new Promise(resolve => { setTimeout(resolve, 500); });
}
