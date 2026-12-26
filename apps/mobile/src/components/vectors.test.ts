import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { logoShapes } from './logo-shapes.ts';

const APP = fileURLToPath(new URL('../../', import.meta.url));
const files = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? files(join(directory, entry.name)) : [join(directory, entry.name)]);

test('the logo keeps the shapes of the brand\'s file', () => {
  // The hash is of the numbers that were compared with the brand's file when it was copied.
  assert.equal(createHash('sha256').update(JSON.stringify(logoShapes)).digest('hex'), '4eb638ff7551eb5ae67ee385478426043567d0e59ed421da7b90449fd396eaf8');
});

test('one module draws, with shapes alone: nothing of the drawing package that reads a file or an address is used', () => {
  const users = files(join(APP, 'src')).filter(file => !file.endsWith('.test.ts') && /['"]react-native-svg/.test(readFileSync(file, 'utf8')));
  assert.deepEqual(users.map(file => relative(APP, file)), ['src/components/vectors.tsx']);
  const source = readFileSync(users[0]!, 'utf8');
  // The one import that is read below is the only one, whatever form a second would take.
  assert.equal(source.match(/['"`]react-native-svg/g)?.length, 1);
  const imported = /import Svg, \{([^}]+)\} from 'react-native-svg';/.exec(source)![1]!;
  assert.deepEqual(imported.split(',').map(name => name.trim()), ['Circle', 'Defs', 'G', 'Line', 'Path', 'RadialGradient', 'Rect', 'Stop']);
});

test('the icon set\'s own package is no dependency, and its licence text comes with the copied vectors', () => {
  assert.doesNotMatch(readFileSync(join(APP, 'package-lock.json'), 'utf8'), /lucide/i);
  const licence = readFileSync(join(APP, 'assets/icons/LICENSE.txt'), 'utf8');
  assert.match(licence, /ISC License/);
  assert.match(licence, /The MIT License \(MIT\) \(for the icons listed above\)/);
});
