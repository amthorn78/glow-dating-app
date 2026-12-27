import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { AREAS } from '../src/areas/list.ts';
import { areasOf, render, SOURCE, TARGET } from './area-list.mjs';

test('the app\'s areas are the server\'s, by ID and by name, so neither moves alone', () => {
  // Read here by itself, and not by the script that wrote the app's.
  const own = readFileSync(SOURCE, 'utf8').trimEnd().split('\n').slice(1).map(line => line.split('\t').slice(0, 2));
  assert.equal(own.length, 925);
  assert.deepEqual(AREAS, own);
  assert.equal(readFileSync(TARGET, 'utf8'), render(areasOf(readFileSync(SOURCE, 'utf8'))), 'the file is what the script writes');
});
test('a file in another form is refused', () => {
  const header = 'area_id\tname\tlatitude\tlongitude\n';
  assert.deepEqual(areasOf(`${header}10100\tA, SD\t1\t2\n`), [['10100', 'A, SD']]);
  for (const text of ['', '10100\tA\t1\t2\n', `${header}101\tA\t1\t2\n`, `${header}10100\t\t1\t2\n`, `${header}10100\tA\n`, `${header}10100\tA\t1\t2\n10100\tB\t1\t2\n`]) assert.throws(() => areasOf(text));
});
