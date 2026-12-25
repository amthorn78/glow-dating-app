/**
 * The journey job's scan (AC1's brief, check 9): `node journey/scan.ts <ledger> <minimum> <file> [<file> …]`.
 * It looks in each file for every token, password, code and address that the run wrote into its
 * ledger, in each form that an output could hold it in. It passes, with status 0, only when nothing
 * is found, every file is there and has text, and the ledger holds at least `minimum` values of each
 * kind: a scan for nothing shows nothing. It prints counts and file names, never a value or a line.
 */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export const KINDS = ['token', 'password', 'code', 'address'] as const;
export type Kind = typeof KINDS[number];

/** The forms of a value: as it is, as an address bar and JSON write it, and in its parts. */
function forms(kind: Kind, value: string): Set<string> {
  const all = [value, encodeURIComponent(value), JSON.stringify(value).slice(1, -1), Buffer.from(value).toString('base64').replace(/=+$/, '')];
  // A token's three parts are secrets too. A code can be written without its dash, and in small letters.
  if (kind === 'token' && value.split('.').length === 3) all.push(...value.split('.').filter(part => part.length >= 16));
  if (kind === 'code') all.push(...all.map(form => form.replaceAll('-', '')));
  if (kind === 'code' || kind === 'address') all.push(...all.map(form => form.toLowerCase()));
  return new Set(all);
}

/** How many of the ledger's values each text holds. */
export function scan(ledger: string, texts: string[]) {
  const held: Record<Kind, number> = { token: 0, password: 0, code: 0, address: 0 }, found = texts.map(() => 0);
  for (const line of ledger.split('\n').filter(Boolean)) {
    const [kind, value] = JSON.parse(line) as [Kind, unknown];
    if (!KINDS.includes(kind) || typeof value !== 'string' || value.length < 6) throw new Error('not a ledger');
    held[kind] += 1;
    const looked = [...forms(kind, value)];
    texts.forEach((text, at) => { if (looked.some(form => text.includes(form))) found[at]! += 1; });
  }
  return { held, found };
}

function main([ledger, minimum, ...files]: string[]): number {
  if (!ledger || !/^[1-9]\d*$/.test(minimum ?? '') || files.length === 0) { console.log('usage: node journey/scan.ts <ledger> <minimum> <file> [<file> ...]'); return 2; }
  let result: ReturnType<typeof scan>, texts: string[];
  try {
    texts = files.map(file => readFileSync(file, 'utf8'));
    result = scan(readFileSync(ledger, 'utf8'), texts);
  } catch { console.log('the scan could not run: the ledger or a file could not be read'); return 3; }
  console.log(`values of the run looked for: ${KINDS.map(kind => `${result.held[kind]} ${kind}`).join(', ')}`);
  files.forEach((file, at) => console.log(`found in ${basename(file)}: ${result.found[at]}${texts[at]!.trim() ? '' : ' (it is empty)'}`));
  const passed = result.found.every(count => count === 0) && texts.every(text => text.trim()) && KINDS.every(kind => result.held[kind] >= Number(minimum));
  console.log(passed ? 'the scan is clean' : 'the scan did NOT pass');
  return passed ? 0 : 3;
}
// The browser's suite uses `scan` itself; only the command runs this.
if (/[\\/]scan\.ts$/.test(process.argv[1] ?? '')) process.exit(main(process.argv.slice(2)));
