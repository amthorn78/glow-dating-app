import assert from 'node:assert/strict';
import test from 'node:test';
import { AREAS } from './list.ts';
import { findAreas, shownName, statesOf } from './names.ts';

const names = (typed: string) => findAreas(typed).map(({ name }) => name);

test('a name is shown without its ending, all 925 differ without it, and each has its state\'s name', () => {
  const shown = AREAS.map(([, name]) => shownName(name));
  assert.equal(AREAS.length, 925);
  assert.equal(new Set(shown).size, 925);
  assert.ok(shown.every(name => /, [A-Z]{2}(?:-[A-Z]{2})*$/.test(name)));
  assert.ok(shown.every(name => statesOf(name).length > 0 && statesOf(name).every(Boolean)));
  assert.deepEqual([shownName('Abilene, TX Metro Area'), statesOf('Allentown-Bethlehem-Easton, PA-NJ')], ['Abilene, TX', ['Pennsylvania', 'New Jersey']]);
});

test('"mic" finds Michigan\'s areas, and not the 539 whose ending has it', () => {
  assert.equal(AREAS.filter(([, name]) => name.toLowerCase().includes('mic')).length, 539);
  const found = names('mic');
  assert.deepEqual(found.filter(name => !/\bMI\b|^Michigan City/.test(name)), []);
  assert.equal(found.filter(name => /, .*\bMI\b/.test(name)).length, AREAS.filter(([, name]) => /, [A-Z-]*\bMI\b/.test(name)).length);
  assert.deepEqual([names('metro'), names('micro'), names('metro area')], [[], [], []]);
});

test('a city, a state and its two letters, a part of a name and several words are found, whatever stands between them', () => {
  assert.deepEqual(names('abil'), ['Abilene, TX']);
  assert.equal(names('new york')[0], 'New York-Newark-Jersey City, NY-NJ');
  assert.deepEqual(names('winston-salem'), names('Winston  SALEM'));
  assert.ok(names('texas').includes('Abilene, TX') && names('tx').includes('Abilene, TX'));
  assert.ok(names('kansas').every(name => !/, AR$/.test(name)), 'Arkansas is another word');
  assert.deepEqual(names('coeur d\'alene'), ['Coeur d\'Alene, ID']);
  assert.ok(names('rlando').some(name => name.startsWith('Orlando')), 'a part within a word, where nothing begins so');
  assert.deepEqual([names(''), names(' - '), names('no such place')], [[], [], []]);
  assert.deepEqual(findAreas('abilene'), [{ id: '10180', name: 'Abilene, TX' }]);
});

test('a letter with an accent is the same letter without it, in both directions and in both of its forms', () => {
  for (const [name, ...typed] of [['Cañon City, CO', 'canon', 'cañon', 'can\u0303on', 'CAÑON CITY'], ['Española, NM', 'espanola', 'Española', 'espan\u0303ola']] as const) for (const each of typed) assert.deepEqual(names(each), [name], each);
  assert.ok(names('ábilene').includes('Abilene, TX'));
});
