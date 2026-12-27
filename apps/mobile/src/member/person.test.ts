import assert from 'node:assert/strict';
import test from 'node:test';
import { ANSWERS, type Reply } from '../account/testing.ts';
import { syntheticSelection } from '../media/policy.ts';
import type { Change } from './change.ts';
import { ROMANCE } from './held.ts';
import { memberWorld, quiet } from './testing.ts';

/**
 * A request belongs to the person at the press, and to nobody else (DM-136, P1). Two answers are held back: the one
 * that the first person's press waits for, and the second one's sign-in. One is let go, `n` promises later the other
 * is, for each `n` from 0 to 45 and in both orders. At one of these 91 a store that compares the person after each
 * wait, and nowhere else, sends the first one's change for the second one.
 */
type World = ReturnType<typeof memberWorld>;
type Client = Awaited<ReturnType<World['visible']>>;
type Press = Readonly<{
  /** Whether the first person's profile shows already. */
  shows: boolean;
  /** The path whose answer is held back, and how many answers of that path pass before it. */
  hold: string; after?: number;
  before?: (world: World) => void;
  press: (client: Client) => Promise<{ kind: string }>;
}>;
const SECOND = 'another@example.invalid', NAME: Change & { do: 'profile' } = { do: 'profile', display_name: 'The First' }, AREA: Change & { do: 'area' } = { do: 'area', area_id: '35620' };
/** Holds one answer back until it is let go. */
const gate = () => { let go = () => undefined as void; const until = new Promise<void>(resolve => { go = resolve; }); return { hold: async (answer: Reply) => { await until; return answer; }, go: () => { go(); } }; };
const PRESSES: Record<string, Press> = {
  'a first save of the profile, which reads before it sends': { shows: false, hold: 'api/v1/profile', press: ({ member }) => member.save(NAME) },
  'the new command after `stale_version`': { shows: true, hold: 'profile/completion', before: ({ glow }) => { glow.of().profile!.version += 1; }, press: ({ member }) => member.save(NAME) },
  'a change that waits in the queue': { shows: true, hold: 'profile/visibility', press: ({ member }) => { void member.save({ do: 'visibility', action: 'pause' }); return member.save(AREA); } },
  'step 3': { shows: false, hold: 'profile/completion', press: ({ member }) => member.saveAboutYou({ display_name: 'The First', looking_for: [ROMANCE], gender: ['woman'] }) },
  'the private questions': { shows: true, hold: 'profile/starting-point', press: ({ member }) => member.savePrivateAnswers({ policy_version: 'consent.sensitive_profile.v1', orientation: ['queer'] }) },
  'step 4': { shows: true, hold: 'profile/starting-point', after: 1, press: ({ member }) => member.saveWhomToMeet({ minimum_age: 30, maximum_age: 40, genders: ['woman'] }) },
  'a photo, between its grant and its upload': { shows: true, hold: 'api/v1/media', after: 1, press: ({ member }) => member.addPhoto({ ...syntheticSelection(), selectionId: 'second' }) },
};
const SCHEDULES = Array.from({ length: 46 }, (_, n) => n === 0 ? [[n, true] as const] : [[n, true] as const, [n, false] as const]).flat();

for (const [name, { shows, hold, after = 0, before, press }] of Object.entries(PRESSES)) for (const next of ['with a profile', 'without one', 'nobody'] as const) test(`${name}: nothing of it reaches whoever comes next (${next})`, async () => {
  assert.equal(SCHEDULES.length, 91);
  for (const [n, answerFirst] of SCHEDULES) {
    const world = memberWorld(), { server, glow, intents } = world, client = shows ? await world.visible() : await world.signedIn(), { member, account } = client, at = `${n}, ${answerFirst ? 'the answer first' : 'the person first'}`;
    const second = next === 'with a profile' ? glow.settled(SECOND) : glow.of(SECOND);
    before?.(world); glow.of().applied = [];
    const waits = gate(), arrives = gate(), puts = server.count('photo-upload', 'PUT');
    server.upset(hold, ...Array<(answer: Reply) => Reply>(after).fill(answer => answer), waits.hold);
    const pressed = press(client); await quiet();
    let left: Promise<unknown> = Promise.resolve();
    if (next !== 'nobody') { server.upset('auth/login', arrives.hold); left = account.signIn(SECOND, 'another password'); await quiet(2); }
    const comes = () => { if (next === 'nobody') left = account.signOut(); else arrives.go(); }, steps = answerFirst ? [waits.go, comes] : [comes, waits.go];
    steps[0]!(); for (let turn = 0; turn < n; turn++) await Promise.resolve(); steps[1]!();
    const { kind } = await pressed; await left; await quiet();
    // Whoever left late enough was still there when the last of it was saved.
    if (kind !== 'signed_out') assert.ok(kind === 'saved' && answerFirst, `${at}: ${kind}`);
    assert.deepEqual(second.applied, [], at);
    if (next === 'nobody') { assert.deepEqual([member.getSnapshot().held, member.getSnapshot().where], [{}, null], at); continue; }
    if (hold === 'api/v1/media') assert.ok(server.count('photo-upload', 'PUT') === puts || answerFirst, at);
    // Nothing of the first one's is left to be joined or sent again: the same words from the second are one command of their own.
    const sent = intents(), keys = sent.map(({ meta }) => meta.idempotency_key);
    assert.deepEqual(await member.save(NAME), { kind: 'saved' }, at);
    const [own, ...more] = intents().slice(sent.length);
    assert.deepEqual([more, keys.includes(own!.meta.idempotency_key), second.applied], [[], false, ['profile']], at);
  }
});

test('a listener that lets the second person in as a reading, a save or an upload is shown: nothing more of the first goes out', async () => {
  const refresh = { access: 'access-token-of-the-second', refresh: 'refresh-token-of-the-second' };
  const shown = { reading: 'a reading', saving: 'a save', uploading: 'an upload' } as const;
  for (const what of ['reading', 'saving', 'uploading'] as const) for (const profile of [true, false]) {
    const { server, glow, visible, sent } = memberWorld(), { member, sessions } = await visible();
    const second = profile ? glow.settled(SECOND) : glow.of(SECOND), was = JSON.stringify(second);
    server.sessions.push({ address: SECOND, refresh: refresh.refresh, access: new Set([refresh.access]), alive: true });
    let begun: Promise<void> | null = null;
    member.subscribe(() => { const state = member.getSnapshot(); if (!begun && (what === 'reading' ? state.reading : what === 'saving' ? state.saving.length > 0 : state.uploading.length > 0)) begun = sessions.begin(refresh, 0); });
    const before = sent().length, asked = server.asked.length, puts = server.count('photo-upload', 'PUT');
    const outcome: string | { kind: string } = await (what === 'reading' ? member.refresh() : what === 'saving' ? member.save(NAME) : member.addPhoto({ ...syntheticSelection(), selectionId: 'second' }));
    assert.ok(begun, shown[what]); await begun; await quiet();
    assert.equal(typeof outcome === 'string' ? outcome : outcome.kind, 'signed_out', shown[what]);
    assert.deepEqual([sent().length - before, server.count('photo-upload', 'PUT') - puts, JSON.stringify(second) === was], [what === 'uploading' ? 1 : 0, 0, true], shown[what]);
    // Not even a reading of the first one's is asked in the second one's name: `begin` asks nothing by itself.
    const theirs = server.asked.slice(asked).filter(({ path, headers }) => path.startsWith('/api/') && !server.sessions[0]!.access.has(headers.Authorization?.slice(7) ?? ''));
    assert.deepEqual(theirs.map(({ path }) => path), [], shown[what]);
    // And the second one's own press joins nothing of the first one's.
    assert.deepEqual(await member.save(NAME), { kind: 'saved' }, shown[what]);
    assert.deepEqual(second.applied, ['profile'], shown[what]);
  }
});

test('the sessions send nothing for anybody but the one who is there, neither a reading nor a command', async () => {
  const { server, sessions } = await (async () => { const world = memberWorld(), client = await world.visible(); return { ...world, ...client }; })();
  let person: object | null = null; const told = sessions.onPerson; sessions.onPerson = next => { told(next); person = next; };
  await sessions.begin({ access: 'access-token-of-the-second', refresh: 'refresh-token-of-the-second' }, 0);
  const first = person!, before = server.asked.length, intent = { operation: 'area', meta: { idempotency_key: 'k1', expected_version: 1 }, area_id: '10100' } as const;
  server.sessions.push({ address: SECOND, refresh: 'refresh-token-of-the-third', access: new Set(['access-token-of-the-third-one']), alive: true });
  await sessions.begin({ access: 'access-token-of-the-third-one', refresh: 'refresh-token-of-the-third' }, 0);
  for (const nobody of [first, null, {}]) assert.deepEqual([await sessions.ask('completion', 'person', nobody), await sessions.command(intent, 'person', nobody)], Array(2).fill({ kind: 'signed_out' }));
  assert.equal(server.asked.slice(before).filter(({ path }) => path.startsWith('/api/')).length, 0);
  server.upset('profile/area', ANSWERS.error(409, 'stale_version'));
  assert.equal((await sessions.command(intent, 'person', person)).kind, 'refused');
});
