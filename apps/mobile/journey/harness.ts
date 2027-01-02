/**
 * What both runs of the account journey share (AC1's brief, D12): where the composed server is, how a
 * mailed code is read, and the ledger of every value of the run that no output may hold. The server is
 * the proof's `composed-serve`, on a throwaway database, with made-up people. See `README.md`.
 */
import { execFile } from 'node:child_process';
import { randomBytes, randomInt } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { shownName } from '../src/areas/names.ts';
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
  record('reference', lower['x-glow-upload-grant']);
  // Whoever knows it can end the phone's registration (AC3's brief, D12).
  record('installation', lower['glow-installation-id']);
  const sent = parsed(body);
  record('address', sent.email); record('password', sent.password); record('code', sent.key); record('token', sent.refresh_token);
  recordMember(sent);
}
export function recordAnswer(body: string): void {
  const { meta, data } = parsed(body);
  recordMember(data);
  for (const part of [meta, data]) for (const name of ['session_token', 'access_token', 'refresh_token']) record('token', (part as Record<string, unknown> | undefined)?.[name]);
}
/**
 * What Glow's own routes hold of a member (AC2's brief, D4), by the names that the contract gives it, wherever it stands. Since AC3-B also of another person
 * (AC3's brief, D4 and D17): a card brings the same names, and beside them stand the IDs of profiles, of matches and of the installation.
 */
const OF_A_MEMBER: Readonly<Record<string, Kind>> = { birth_date: 'date', local_time: 'time', place_label: 'place', own_words: 'words', display_name: 'name', summary: 'text', area_name: 'area', grant_ref: 'reference', approved_delivery_ref: 'reference',
  profile_id: 'profile', target_profile_id: 'profile', other_profile_id: 'profile', match_id: 'match', device_id: 'installation' };
/** A message's text: the `text` of a message that is sent, and of one of a page. A consent's text has the same name, is Glow's own, and is none. */
const isMessage = (value: object): boolean => (value as { operation?: unknown }).operation === 'message' || typeof (value as { submission_id?: unknown }).submission_id === 'string';
/** What was picked of a list, by the names that the contract gives it: a member's own answer, and whom they want to see. What they are looking for always shows, and is no private one. */
const PICKED = ['value_ids', 'accepted_option_ids'], LEAST = 8;
/** What stands in a list of its own. */
const LISTED: Readonly<Record<string, Kind>> = { media_delivery_refs: 'reference' };
function recordMember(value: unknown, of = ''): void {
  if (typeof value !== 'object' || value === null) return;
  const { field, dimension } = value as { field?: unknown; dimension?: unknown }, list = typeof field === 'string' ? field : typeof dimension === 'string' ? dimension : of;
  if (isMessage(value)) record('message', (value as { text?: unknown }).text);
  for (const [name, held] of Object.entries(value)) if (PICKED.includes(name) && Array.isArray(held)) { if (list !== 'looking_for') for (const id of held) if (typeof id === 'string' && id.length >= LEAST && id !== 'not-stated') record('choice', id); } else if (Object.hasOwn(LISTED, name) && Array.isArray(held)) for (const each of held) record(LISTED[name]!, each); else if (Object.hasOwn(OF_A_MEMBER, name)) { record(OF_A_MEMBER[name]!, held); if (name === 'area_name' && typeof held === 'string') record('area', shownName(held)); } else recordMember(held, name);
}
function parsed(text: string | null | undefined): Record<string, unknown> {
  try { const value = JSON.parse(text ?? '') as unknown; return typeof value === 'object' && value ? value as Record<string, unknown> : {}; } catch { return {}; }
}

export const newAddress = () => { const address = `journey.${randomBytes(6).toString('hex')}@example.invalid`; record('address', address); return address; };
export const newPassword = () => { const password = `Synthetic-${randomBytes(12).toString('base64url')}`; record('password', password); return password; };

/** The birth times that this run has given out: none comes twice, so that another one is always a change. */
const times = new Set<string>();
/** A made-up member's own answers. Each is long enough to look for, and is like nothing else that the job prints. */
export function newAnswers() {
  const made = (what: string, bytes = 5) => `${what} ${randomBytes(bytes).toString('hex')}`, day = new Date(Date.UTC(1970 + randomInt(30), randomInt(12), 1 + randomInt(28)));
  // Half a day from now, so that no line of a log has it.
  const newTime = (): string => { const local = new Date(Date.now() + 12 * 3_600_000 + randomInt(1_800_000)).toISOString().slice(11, 19); if (times.has(local)) return newTime(); times.add(local); return local; };
  return { birth_date: day.toISOString().slice(0, 10), local_time: newTime(), place_label: made('Synthetic Place'), display_name: made('Synthetic Name'), summary: made('A synthetic text,'), own_words: made('Synthetic words') };
}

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
