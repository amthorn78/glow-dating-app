import assert from 'node:assert/strict';
import test from 'node:test';
import { inspect } from 'node:util';
import { LastingStore } from '../account/testing.ts';
import { CODE_NAME, SESSION_NAMES } from '../account/vault.ts';
import { Installation, INSTALLATION_NAME, readInstallation, writeInstallation } from './installation.ts';

/**
 * This installation's ID (AC3's brief, D12; DM-101, AM7): drawn once, at its first use, kept in the phone's secure storage under
 * a fixed name, and held nowhere that something could show it. Where the storage gives or takes none, there is none.
 */
const ID = (n: number) => `6f12d000-0000-4000-8000-${String(n).padStart(12, '0')}`;
function phone() {
  const store = new LastingStore(), drawn: string[] = [];
  const draw = () => { const id = ID(drawn.length + 1); drawn.push(id); return id; };
  return { store, drawn, draw, start: () => new Installation(store, draw) };
}
/** Everything of a value that a log or a failed assertion would print. */
const shown = (value: unknown) => `${inspect(value, { depth: 12, showHidden: true, getters: true })} ${JSON.stringify(value) ?? ''} ${String(value)}`;

test('it is drawn once, at its first use, and stands in secure storage under its own fixed name: a later use and a later start of the app draw none', async () => {
  const { store, drawn, start } = phone(), installation = start();
  assert.deepEqual([drawn.length, store.log.length], [0, 0], 'nothing is drawn or written before its first use');
  const first = await installation.get();
  assert.deepEqual([first === ID(1), drawn.length, store.entries.get(INSTALLATION_NAME) === JSON.stringify({ v: 1, id: ID(1) }), store.log.map(({ act, name }) => [act, name])], [true, 1, true, [['write', INSTALLATION_NAME]]]);
  assert.ok(!([...SESSION_NAMES, CODE_NAME] as string[]).includes(INSTALLATION_NAME), 'a name that is none of the sessions\' or the code\'s');
  assert.deepEqual([await installation.get() === first, await start().get() === first, await start().get() === first, drawn.length, store.log.length], [true, true, true, 1, 1]);
});

test('two uses at once are one reading and draw one, also where the storage answers late', async () => {
  const { store, drawn, draw } = phone();
  let go = () => undefined as void, reads = 0;
  const held = new Promise<void>(resolve => { go = resolve; });
  const installation = new Installation({ read: async name => { reads += 1; await held; return store.read(name); }, write: (name, value) => store.write(name, value), remove: name => store.remove(name) }, draw);
  const uses = [installation.get(), installation.get(), installation.get()];
  go();
  const found = await Promise.all(uses);
  assert.deepEqual([new Set(found).size, found[0] === ID(1), drawn.length, reads, store.log.length], [1, true, 1, 1, 1]);
});

test('where secure storage cannot be read, none is drawn and none is given; once it can be, the one that it holds is', async () => {
  const { store, drawn, start } = phone(), installation = start();
  store.refuses = act => act === 'read';
  assert.deepEqual([await installation.get(), await installation.get(), drawn.length, store.log.length], [null, null, 0, 0]);
  // A locked phone that holds one from before: it is not drawn anew over it.
  store.entries.set(INSTALLATION_NAME, writeInstallation(ID(7)));
  assert.deepEqual([await installation.get(), drawn.length], [null, 0]);
  store.refuses = () => false;
  assert.deepEqual([await installation.get() === ID(7), drawn.length, store.log.length], [true, 0, 0]);
});

test('where secure storage does not take it, the one that was drawn is let go: none is given, and the next use that is kept is another one', async () => {
  const { store, drawn, start } = phone(), installation = start();
  store.refuses = act => act === 'write';
  const outcome = await installation.get().then(id => ({ id }), (error: unknown) => ({ error: shown(error) }));
  assert.deepEqual([outcome, drawn.length, store.entries.size], [{ id: null }, 1, 0]);
  assert.deepEqual([await installation.get(), store.entries.size], [null, 0]);
  store.refuses = () => false;
  const kept = await installation.get();
  assert.deepEqual([kept === readInstallation(store.entries.get(INSTALLATION_NAME)!), kept !== null && !drawn.slice(0, -1).includes(kept), await start().get() === kept], [true, true, true]);
});

test('an entry that is no ID of this form, and a drawing that gives none, are as a storage that failed: nothing is drawn over it, written or given', async () => {
  const entry = (id: unknown, v: unknown = 1) => JSON.stringify({ v, id });
  for (const stored of ['', 'x', ID(1), entry(ID(1).toUpperCase().replace(/0/g, 'A')), entry(` ${ID(1)}`), entry(`${ID(1)}\n`), entry(`${ID(1)}/../x`), entry(ID(1), 2), entry(ID(1), '1'), entry(null), entry([ID(1)]), JSON.stringify({ id: ID(1) }), JSON.stringify([1, ID(1)]), 'null']) {
    const { store, drawn, start } = phone();
    store.entries.set(INSTALLATION_NAME, stored);
    assert.deepEqual([await start().get(), drawn.length, store.log.length, store.entries.get(INSTALLATION_NAME) === stored], [null, 0, 0, true], JSON.stringify(stored));
  }
  const gives: (() => string)[] = [() => '', () => 'not-an-id', () => ID(1).toUpperCase().replace(/0/g, 'A'), () => { throw new Error('no source'); }, () => undefined as unknown as string, () => `${ID(1)} `];
  for (const draw of gives) {
    const store = new LastingStore();
    assert.deepEqual([await new Installation(store, draw).get(), store.log.length], [null, 0]);
  }
});

test('nothing that can be printed holds it: not the object that keeps it, before its first use or after, and no error of a storage that failed', async () => {
  const { store, start } = phone(), installation = start();
  const id = (await installation.get())!;
  assert.ok(id.length === 36 && !shown(installation).includes(id) && !shown(start()).includes(id));
  // The storage's own error can hold what it was asked to write: it is let go with it.
  store.entries.clear();
  const failing = new Installation({ read: name => store.read(name), write: async (_, value) => { throw new Error(`could not write ${value}`); }, remove: name => store.remove(name) }, () => id);
  const outcome = await failing.get().then(found => ({ found }), (error: unknown) => ({ error: shown(error).includes(id) }));
  assert.deepEqual(outcome, { found: null });
  assert.ok(!shown(failing).includes(id));
});
