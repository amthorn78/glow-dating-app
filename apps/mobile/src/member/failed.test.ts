import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS } from '../account/testing.ts';
import type { OwnBirthInput } from '../contracts/generated/gapp-api-v1.ts';
import { OWN, WORDS } from './copy.ts';
import * as at from './press.ts';
import { BIRTH } from './testing.ts';
import { names, on, page, PHOTO, text } from './walking.ts';

/** A save that failed is not called saved: what Glow held as asked when the press began says nothing of what came of it (D5's table; D10). */
type On = Awaited<ReturnType<typeof on>>;
type State = OwnBirthInput['resolution'];
const front = async ({ client: { account } }: On) => { account.away(); await account.front(); };
/** The worker's own write: what came of the chart. */
const becomes = ({ account, glow }: On, resolution: State) => { account.birth!.resolution = resolution; account.recompute(glow.catalog); };
/** Another phone sends the very same six again, which the server takes where no chart came out: the details get a new version. */
const sends = ({ account, glow }: On, resolution: State = 'pending') => { account.birth = { ...account.birth!, version: account.birth!.version + 1, resolution }; account.recompute(glow.catalog); };
/** Somebody who has signed up, whose details gave no chart, with nothing typed at step 5: "Continue" has opened the sheet. */
const asks = async (state: State, corrections = 1) => {
  const world = await on('photo'), { member, account } = world; account.corrections = corrections; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); becomes(world, state); await member.refresh(); await member.read(...at.SHOWS.birth!);
  assert.equal(page(member), 'birth'); await at.pressBirth(member); assert.equal(member.getSeen().way.check?.local_time, BIRTH.local_time); assert.deepEqual(member.getSeen().way.typed, {}); return world;
};
/** The page says so and nothing of it is saved; the next press opens the sheet, and the save after it leads to the page that waits. */
const failed = async (world: On, words: string) => {
  const { member, account } = world, { birth } = account, held = structuredClone(birth), applied = account.applied.length;
  await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), member.getSeen().way.said?.kind, member.getSeen().way.check, account.birth, account.applied.length], ['birth', words, 'error', null, held, applied]);
  world.answers(); await at.pressBirth(member); assert.deepEqual([text(member), member.getSeen().way.check?.local_time], [null, BIRTH.local_time]);
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), account.birth!.resolution, account.applied.length], ['waiting', null, 'pending', applied + 1]);
};
const FAILS: Readonly<Record<string, readonly [fails: (world: On) => void, words: string]>> = {
  '1. the command never arrives, and Glow can be read': [world => world.server.upset('api/v1/birth-input', 'never'), OWN.unknown],
  '2. Glow refuses it: `provider_unavailable`': [world => world.server.upset('api/v1/birth-input', ANSWERS.error(503, 'provider_unavailable', true)), OWN.unavailable],
  '2. Glow refuses it: `policy_unresolved`': [world => world.server.upset('api/v1/birth-input', ANSWERS.error(409, 'policy_unresolved')), OWN.unavailable],
  '2. Glow refuses it: `state_conflict`': [world => world.server.upset('api/v1/birth-input', ANSWERS.error(409, 'state_conflict')), OWN.conflict],
  '3. the age state cannot be read, so nothing is sent; and nothing can be read': [world => world.blind(), WORDS.birth_unchecked],
};

for (const state of ['unavailable', 'missing'] as const) {
  for (const [name, [fails, words]] of Object.entries(FAILS)) test(`${name}; the details are \`${state}\`, and the very same are asked again`, async () => {
    const world = await asks(state); fails(world); await failed(world, words);
  });
  test(`4. it took effect, and its answer alone is lost; the details are \`${state}\`: the page that waits`, async () => {
    const world = await asks(state), { member, account } = world; world.lose('birth-input', false); await at.saveBirth(member);
    assert.deepEqual([page(member), text(member), account.birth!.resolution], ['waiting', null, 'pending']);
  });
  for (const [how, reads] of Object.entries({ 'the app has not read': async () => undefined, 'the app reads under the open sheet': front, 'the app reads in the save\'s own turn': async ({ member }: On) => { void member.read('birth', 'completion'); } })) test(`5. another phone has sent the very same again, which ${how}; the details are \`${state}\`: the page that waits, and nothing is written twice`, async () => {
    const world = await asks(state), { member, account } = world; sends(world); const { version } = account.birth!;
    await reads(world); await at.saveBirth(member); assert.deepEqual([page(member), text(member), account.birth!.version], ['waiting', null, version]);
  });
}
test('1. with no correction left, where the form is open since no chart came out: the same words, and then the save', async () => {
  const world = await asks('unavailable', 0); world.server.upset('api/v1/birth-input', 'never'); await failed(world, OWN.unknown);
});
test('1. "Keep editing" instead of the next save leaves nothing held and nothing said', async () => {
  const world = await asks('unavailable'), { member } = world; world.server.upset('api/v1/birth-input', 'never'); await at.saveBirth(member);
  await at.pressBirth(member); at.keepEditing(member); assert.deepEqual([page(member), text(member), member.getSeen().way.check], ['birth', null, null]);
});
test('Glow takes it and can work out no chart again before the app has read it: it was saved, and nothing says otherwise', async () => {
  const world = await asks('unavailable'), { member, account, meddle } = world; world.lose('birth-input', false); const lost = meddle.on!; let sent = false;
  meddle.on = (method, path) => { if (method !== 'GET') sent = true; else if (sent && path === 'birth-input') account.birth!.resolution = 'unavailable'; return lost(method, path); };
  await at.saveBirth(member); assert.deepEqual([page(member), text(member), account.birth!.resolution, account.applied.filter(name => name === 'birth_input').length], ['birth', null, 'unavailable', 2]);
});
test('another phone has sent the very same again, which gave no chart either, and the app has not read that: it counts as done, as the very same details do', async () => {
  const world = await asks('unavailable'), { member } = world; sends(world, 'unavailable'); const start = names(world).length; await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), member.getSeen().way.check, names(world).length], ['birth', null, null, start + 1]);
});
