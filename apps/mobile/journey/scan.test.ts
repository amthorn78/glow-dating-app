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
const LEDGER = Object.entries(VALUES).map(entry => JSON.stringify(entry)).join('\n');
const run = (ledger: string, minimum: number, ...texts: (string | null)[]) => {
  writeFileSync(join(directory, 'ledger'), ledger);
  const files = texts.map((text, at) => { const file = join(directory, `output-${at}`); if (text !== null) writeFileSync(file, text); else rmSync(file, { force: true }); return file; });
  const { status, stdout, stderr } = spawnSync(process.execPath, [fileURLToPath(new URL('./scan.ts', import.meta.url)), join(directory, 'ledger'), String(minimum), ...files], { encoding: 'utf8' });
  for (const value of Object.values(VALUES)) assert.ok(!(stdout + stderr).includes(value), 'the scan says no value itself');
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
