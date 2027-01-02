/**
 * The journey job's scan (AC1's brief, check 9; AC2's, D4): `node journey/scan.ts <ledger> <minimum> <file> [<file> …]`.
 * It looks in each file for every value that the run wrote into its ledger, in each form that an output
 * could hold it in: each token, password, code and address, what a member said of themselves, and what the requests about other people hold of a person. It
 * passes, with status 0, only when nothing is found, every file is there and has text, and the ledger
 * holds at least `minimum` values of each kind of a sign-in: a scan for nothing shows nothing. A run
 * that walks a member's own way holds the other kinds too, and names a minimum for those after a comma,
 * as in `5,1`. It prints counts and file names, never a value or a line.
 */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export const KINDS = ['token', 'password', 'code', 'address'] as const;
/**
 * A birth date, time and place, own words, the name, the profile's text, the area's name, a photo's reference, and what `harness.ts` records of the picks of a private list.
 * And, since AC3-B, what the requests about other people hold of a person (AC3's brief, D4 and D17): each message's text, and the IDs of profiles, of matches and of
 * the installation, each a kind of its own. Only some ledgers have to hold them, and every scan looks for those that one holds.
 */
export const MEMBER_KINDS = ['date', 'time', 'place', 'words', 'name', 'text', 'area', 'reference', 'choice', 'message', 'profile', 'match', 'installation'] as const;
/** The three that are IDs: a log or an address can write one without its dashes, and in capitals. */
const IDS: readonly Kind[] = ['profile', 'match', 'installation'];
const EVERY = [...KINDS, ...MEMBER_KINDS] as const;
export type Kind = typeof EVERY[number];

/** The forms of a value: as it is, as an address bar and JSON write it, and in its parts. */
function forms(kind: Kind, value: string): Set<string> {
  const all = [value, encodeURIComponent(value), JSON.stringify(value).slice(1, -1), Buffer.from(value).toString('base64').replace(/=+$/, '')];
  // A token's three parts are secrets too. A code can be written without its dash, and in small letters.
  if (kind === 'token' && value.split('.').length === 3) all.push(...value.split('.').filter(part => part.length >= 16));
  if (kind === 'code') all.push(...all.map(form => form.replaceAll('-', '')));
  if (kind === 'date') all.push(value.replaceAll('-', ''), value.split('-').reverse().join('/'), value.split('-').reverse().join('.'));
  // A page shows a choice by its label.
  if (kind === 'choice') all.push(value.replaceAll('-', ' '), `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`, `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`.replaceAll('-', ' '));
  if (IDS.includes(kind)) all.push(value.replaceAll('-', ''), ...all.map(form => form.toUpperCase()), value.replaceAll('-', '').toUpperCase());
  if (kind !== 'token' && kind !== 'password') all.push(...all.map(form => form.toLowerCase()));
  return new Set(all);
}

/** How many of the ledger's values each text holds. */
export function scan(ledger: string, texts: string[]) {
  const held = Object.fromEntries(EVERY.map(kind => [kind, 0])) as Record<Kind, number>, found = texts.map(() => 0);
  for (const line of ledger.split('\n').filter(Boolean)) {
    const [kind, value] = JSON.parse(line) as [Kind, unknown];
    if (!EVERY.includes(kind) || typeof value !== 'string' || value.length < 6) throw new Error('not a ledger');
    held[kind] += 1;
    const looked = [...forms(kind, value)];
    texts.forEach((text, at) => { if (looked.some(form => text.includes(form))) found[at]! += 1; });
  }
  return { held, found };
}

function main([ledger, minimum, ...files]: string[]): number {
  const [least, ofAMember] = /^([1-9]\d*)(?:,([1-9]\d*))?$/.exec(minimum ?? '')?.slice(1).map(Number) ?? [];
  if (!ledger || !least || files.length === 0) { console.log('usage: node journey/scan.ts <ledger> <minimum>[,<minimum>] <file> [<file> ...]'); return 2; }
  let result: ReturnType<typeof scan>, texts: string[];
  try {
    texts = files.map(file => readFileSync(file, 'utf8'));
    result = scan(readFileSync(ledger, 'utf8'), texts);
  } catch { console.log('the scan could not run: the ledger or a file could not be read'); return 3; }
  console.log(`values of the run looked for: ${EVERY.filter(kind => ofAMember || result.held[kind] > 0 || (KINDS as readonly Kind[]).includes(kind)).map(kind => `${result.held[kind]} ${kind}`).join(', ')}`);
  files.forEach((file, at) => console.log(`found in ${basename(file)}: ${result.found[at]}${texts[at]!.trim() ? '' : ' (it is empty)'}`));
  const passed = result.found.every(count => count === 0) && texts.every(text => text.trim()) && KINDS.every(kind => result.held[kind] >= least) && (!ofAMember || MEMBER_KINDS.every(kind => result.held[kind] >= ofAMember));
  console.log(passed ? 'the scan is clean' : 'the scan did NOT pass');
  return passed ? 0 : 3;
}
// The browser's suite uses `scan` itself; only the command runs this.
if (/[\\/]scan\.ts$/.test(process.argv[1] ?? '')) process.exit(main(process.argv.slice(2)));
