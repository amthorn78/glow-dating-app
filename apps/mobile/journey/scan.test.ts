import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';

const directory = mkdtempSync(join(tmpdir(), 'glow-scan-'));
after(() => { rmSync(directory, { recursive: true }); });
// Made up here, and good for nothing.
const VALUES = { token: `${'h'.repeat(20)}.${'p'.repeat(40)}.${'s'.repeat(43)}`, password: 'Synthetic-made/up+one', code: 'BCDF-GHJK', address: 'Someone.New@example.invalid' };
/** What a member says of themselves, one of each kind (AC2's brief, D4). */
const OF_A_MEMBER = { date: '1987-06-05', time: '23:47:11', place: 'Made-Up Place, São Tomé', words: 'my "own" words', name: 'Someone Synthetic', text: 'A made-up text about nobody.', area: 'Cañon City, CO', reference: 'a-made-up-reference.0123', choice: 'made-up-answer',
  // What the requests about other people hold of a person (AC3's brief, D4 and D17): a message's text, and the IDs of a profile, a match and the installation.
  message: 'A made-up message, to nobody.', profile: '0a1b2c3d-1111-4aaa-8bbb-0123456789ab', match: '0a1b2c3d-2222-4aaa-8bbb-0123456789ab', installation: '0a1b2c3d-3333-4aaa-8bbb-0123456789ab' };
const LEDGER = Object.entries(VALUES).map(entry => JSON.stringify(entry)).join('\n');
const run = (ledger: string, minimum: number | string, ...texts: (string | null)[]) => {
  writeFileSync(join(directory, 'ledger'), ledger);
  const files = texts.map((text, at) => { const file = join(directory, `output-${at}`); if (text !== null) writeFileSync(file, text); else rmSync(file, { force: true }); return file; });
  const { status, stdout, stderr } = spawnSync(process.execPath, [fileURLToPath(new URL('./scan.ts', import.meta.url)), join(directory, 'ledger'), String(minimum), ...files], { encoding: 'utf8' });
  for (const value of [...Object.values(VALUES), ...Object.values(OF_A_MEMBER)]) assert.ok(!(stdout + stderr).includes(value), 'the scan says no value itself');
  return { status, stdout };
};

test('an output that holds none of the run\'s values passes, and the counts are said', () => {
  const { status, stdout } = run(LEDGER, 1, 'ok 1 - sign up\n', 'another\n');
  assert.equal(status, 0);
  assert.match(stdout, /looked for: 1 token, 1 password, 1 code, 1 address\nfound in output-0: 0\nfound in output-1: 0\nthe scan is clean/);
});

test('a token, a password, a code and an address are each found, in every form and in any file', () => {
  const planted = [...Object.values(VALUES), ...VALUES.token.split('.').slice(1), encodeURIComponent(VALUES.password), Buffer.from(VALUES.password).toString('base64'),
    'bcdf-ghjk', 'BCDFGHJK', 'bcdfghjk', 'someone.new@example.invalid', 'Someone.New%40example.invalid', 'someone.new%40example.invalid'];
  for (const value of planted) {
    assert.equal(run(LEDGER, 1, `error: got <${value}>`).status, 3, value);
    assert.equal(run(LEDGER, 1, 'ok\n', `{"at":"${value}"}`).status, 3, value);
  }
});

const WHOLE = `${LEDGER}\n${Object.entries(OF_A_MEMBER).map(entry => JSON.stringify(entry)).join('\n')}`;
test('each thing that a member said is found, in every form, with a minimum for those kinds or without one', () => {
  const planted = [...Object.values(OF_A_MEMBER), '19870605', '05/06/1987', '05.06.1987', 'made-up place, são tomé', encodeURIComponent(OF_A_MEMBER.place), JSON.stringify(OF_A_MEMBER.words).slice(1, -1), Buffer.from(OF_A_MEMBER.text).toString('base64'), 'someone synthetic', 'cañon city, co', 'Made-up-answer', 'Made up answer', 'made up answer',
    // A message in small letters and in an address; an ID in capitals, without its dashes, and in an address's path.
    'a made-up message, to nobody.', encodeURIComponent(OF_A_MEMBER.message), Buffer.from(OF_A_MEMBER.message).toString('base64'),
    ...[OF_A_MEMBER.profile, OF_A_MEMBER.match, OF_A_MEMBER.installation].flatMap(id => [id.toUpperCase(), id.replaceAll('-', ''), id.replaceAll('-', '').toUpperCase(), `/api/v1/matches/${id}/person`, Buffer.from(id).toString('base64').replace(/=+$/, '')])];
  for (const value of planted) for (const minimum of [1, '1,1']) assert.equal(run(WHOLE, minimum, `error: got <${value}>`).status, 3, value);
});

test('a ledger that has to hold a member\'s kinds fails for each that is not there; one that has not to passes without them', () => {
  const { status, stdout } = run(WHOLE, '1,1', 'ok\n');
  assert.equal(status, 0);
  assert.match(stdout, /looked for: 1 token, 1 password, 1 code, 1 address, 1 date, 1 time, 1 place, 1 words, 1 name, 1 text, 1 area, 1 reference, 1 choice, 1 message, 1 profile, 1 match, 1 installation\n/);
  for (const line of WHOLE.split('\n')) assert.equal(run(WHOLE.replace(line, ''), '1,1', 'ok\n').status, 3, line);
  assert.equal(run(WHOLE, '1,2', 'ok\n').status, 3);
  assert.equal(run(LEDGER, 1, 'ok\n').status, 0);
  assert.equal(run(LEDGER, '1,1', 'ok\n').status, 3);
  for (const minimum of ['0', '1,0', '1,', ',1', '1,1,1', 'x', '']) assert.equal(run(WHOLE, minimum, 'ok\n').status, 2, minimum);
});

test('a scan of nothing, for nothing, or for too little does not pass', () => {
  assert.equal(run('', 1, 'ok\n').status, 3);
  assert.equal(run(LEDGER, 2, 'ok\n').status, 3);
  assert.equal(run(LEDGER.split('\n').slice(1).join('\n'), 1, 'ok\n').status, 3);
  assert.equal(run('["other","something long"]', 1, 'ok\n').status, 3);
  assert.equal(run('["token","abc"]', 1, 'ok\n').status, 3);
  assert.equal(run(LEDGER, 1, '').status, 3);
  assert.equal(run(LEDGER, 1, 'ok\n', null).status, 3);
  assert.equal(run(LEDGER, 1).status, 2);
});

test('the kinds of what the requests about other people hold are looked for: a ledger that has to hold a member\'s kinds fails without a message, a profile, a match or the installation', () => {
  // Named here, and not taken from `scan.ts`, so that one that is taken out there is seen.
  for (const kind of ['message', 'profile', 'match', 'installation'] as const) {
    const value = OF_A_MEMBER[kind], without = WHOLE.split('\n').filter(line => !line.startsWith(`["${kind}",`)).join('\n');
    assert.equal(run(WHOLE, '1,1', `it holds ${value} in a line`).status, 3, kind);
    assert.equal(run(without, '1,1', 'ok\n').status, 3, `a ledger without a ${kind}`);
    assert.equal(run(`${LEDGER}\n${JSON.stringify([kind, value])}`, 1, `it holds ${value} in a line`).status, 3, `${kind}, with no minimum for a member's kinds`);
  }
});
