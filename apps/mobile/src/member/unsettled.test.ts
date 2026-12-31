import assert from 'node:assert/strict';
import test from 'node:test';
import { OWN, WORDS } from './copy.ts';
import { NOT_STATED } from './held.ts';
import * as at from './press.ts';
import type { Account } from './testing.ts';
import { AREA, backTo, names, on, page, PHOTO, PRESS, text, type Member, type Step } from './walking.ts';

/** A press that finds nothing to send, after an answer that was lost (D5's second rule; DM-139, BZ3's 1 and BZ4): what the page takes for held can be older than what Glow holds. */
const back = async (member: Member, view: Step) => { backTo(member, view); await member.read(...at.SHOWS[view]!); };
type Row = Readonly<{ view: Step; from: Step; path: string; /** The other value, and what stood there before. */ other: (member: Member) => void; old: (member: Member) => void; holds: (account: Account) => unknown; lost: unknown; was: unknown; /** What the page then says that Glow holds. */ shows: RegExp; /** What goes out once the person presses again beside that, and what Glow then holds. */ again?: { goes: string[]; holds: unknown } }>;
const ROWS: Record<string, Row> = {
  'a private answer': { view: 'private_questions', from: 'area', path: 'profile/fields', other: member => at.edit(member, { orientation: ['bisexual'] }), old: member => at.edit(member, { orientation: ['queer'] }), holds: ({ fields }) => fields.orientation!.value_ids, lost: ['bisexual'], was: ['queer'], shows: /Label of bisexual/ },
  'a private answer that was open before': { view: 'private_questions', from: 'area', path: 'profile/fields', other: member => at.edit(member, { relationship_status: ['separated-or-divorcing'] }), old: member => at.edit(member, { relationship_status: null }), holds: ({ fields }) => fields.relationship_status?.value_ids ?? null, lost: ['separated-or-divorcing'], was: null, shows: /Label of separated-or-divorcing/, again: { goes: ['relationship_status'], holds: [NOT_STATED] } },
  'the area': { view: 'area', from: 'photo', path: 'profile/area', other: member => at.edit(member, { area: '10180' }), old: member => at.edit(member, { area: AREA }), holds: ({ area }) => area, lost: '10180', was: AREA, shows: /Area 10180/ },
  'the birth time, with the one correction': { view: 'birth', from: 'area', path: 'birth-input', other: member => at.edit(member, { time: '6:40 am' }), old: member => at.edit(member, { time: '4:13:27 am' }), holds: ({ birth }) => birth!.input.local_time, lost: '06:40:00', was: '04:13:27', shows: /6:40 AM/, again: { goes: [], holds: '06:40:00' } },
  'the name at step 3': { view: 'about_you', from: 'area', path: 'profile', other: member => at.edit(member, { name: 'Another' }), old: member => at.edit(member, { name: 'Made Up' }), holds: ({ profile }) => profile!.display_name, lost: 'Another', was: 'Made Up', shows: /Another/ },
  'the ages at step 4': { view: 'whom_to_meet', from: 'birth', path: 'profile/filters', other: member => at.edit(member, { from: '30' }), old: member => at.edit(member, { from: '18' }), holds: ({ preferences }) => preferences.minimum_age, lost: 30, was: 18, shows: /30/, again: { goes: ['filters', 'preferences'], holds: 18 } },
};
const begin = async ({ view, from, path, other, old, was, holds, lost }: Row) => {
  const world = await on(from, { skip: false }), { member, account } = world;
  if (was === null) { delete account.fields.relationship_status; await member.refresh(); }
  assert.deepEqual(holds(account), was);
  await back(member, view); other(member); world.lose(path); await PRESS[view](member);
  assert.deepEqual([page(member), text(member), holds(account)], [view, OWN.unknown, lost]);
  old(member); return { ...world, start: names(world).length };
};
for (const [name, row] of Object.entries(ROWS)) test(`${name}: a change is lost and unread, and the old value is put back: the page calls nothing held or saved, then shows what Glow holds, and only then goes on`, async () => {
  for (const [blind, words] of [[true, 'while nothing can be read, and then once Glow answers'], [false, 'once Glow answers again']] as const) {
    const world = await begin(row), { member, account, start } = world;
    if (blind) {
      await PRESS[row.view](member);
      assert.deepEqual([page(member), text(member), names(world).length, row.holds(account)], [row.view, row.view === 'birth' ? WORDS.birth_unchecked : OWN.unread, start, row.lost], words);
    }
    world.answers(); await PRESS[row.view](member);
    assert.deepEqual([page(member), names(world).length, row.holds(account)], [row.view, start, row.lost], words);
    assert.match(text(member)!, row.shows, words); assert.ok(text(member)!.includes(OWN.now_holds('').split(':')[0]!), text(member)!);
    // Beside that the person decides anew: what stands on the page goes out, or the closed form leads on.
    await PRESS[row.view](member);
    assert.notEqual(page(member), row.view, `${words}: ${text(member)}`);
    assert.deepEqual(row.holds(account), row.again ? row.again.holds : row.was, words);
    if (row.again) assert.deepEqual(names(world).slice(start), row.again.goes, words);
  }
});
test('another birth date is lost and unread, and the old one is typed again at "Change the date": it is not called the date that Glow has', async () => {
  for (const blind of [true, false]) {
    const world = await on('area'), { member, account } = world; account.corrections = 3; await back(member, 'birth'); await member.read('limits'); at.open(member, 'change_date');
    world.lose('eligibility/adult'); at.edit(member, { new_date: 'March 3, 1994' }); await at.pressNewDate(member);
    assert.deepEqual([page(member), text(member), account.age.birth_date], ['change_date', OWN.unknown, '1994-03-03']);
    at.edit(member, { new_date: 'March 2, 1994' }); const start = names(world).length;
    if (blind) { await at.pressNewDate(member); assert.deepEqual([page(member), text(member), names(world).length], ['change_date', WORDS.birth_unchecked, start]); }
    world.answers(); await at.pressNewDate(member);
    assert.deepEqual([page(member), text(member), member.getSeen().held.age!.birth_date, names(world).length], ['birth', OWN.date_changed('March 3, 1994'), '1994-03-03', start]);
  }
  // With nothing lost it is, and nothing is asked for it.
  const { member, server } = await on('area'); at.back(member); at.open(member, 'change_date'); at.edit(member, { new_date: 'March 2, 1994' });
  const asked = server.asked.length; await at.pressNewDate(member); assert.deepEqual([text(member), server.asked.length], [OWN.same_date, asked]);
});
test('the closed form of step 5 takes the details for held too: after a correction whose answer was lost it is no way on before they were read', async () => {
  const world = await on('area'), { member } = world; await back(member, 'birth');
  at.edit(member, { time: '6:40 am' }); world.lose('birth-input', false); const on_ = world.meddle.on!;
  // The number of corrections can be read again, and the details cannot.
  world.meddle.on = (method, path) => method === 'GET' && path === 'birth-input' ? 'never' : on_(method, path);
  await PRESS.birth(member);
  assert.deepEqual([page(member), at.birthClosed(member.getSeen().held), member.getSeen().held.birth!.input.local_time], ['birth', true, '04:13:27'], 'the page shows the old time as what stays');
  await at.pressBirth(member); assert.deepEqual([page(member), text(member)], ['birth', WORDS.birth_unchecked]);
  world.answers(); await at.pressBirth(member); assert.equal(page(member), 'birth'); assert.match(text(member)!, /6:40 AM/);
  await at.pressBirth(member); assert.equal(page(member), 'area');
});
test('a private consent whose answer was lost, and the questions are left open after all: after such an answer the app reads nothing by itself, and shows no trouble; the page shows the consent, and stays', async () => {
  const world = await on('private_questions'), { member, account } = world;
  at.tickPrivate(member); at.edit(member, { orientation: ['queer'] }); world.lose('consent/sensitive'); await at.pressPrivate(member);
  assert.deepEqual([text(member), member.getSeen().trouble, account.sensitive!.state], [OWN.unknown, null, 'accepted']);
  at.tickPrivate(member); at.edit(member, { orientation: null }); await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member)], ['private_questions', OWN.unread]);
  world.answers(); await at.pressPrivate(member);
  assert.deepEqual([page(member), text(member), at.agreedPrivately(member.getSeen())], ['private_questions', OWN.changed, true]);
  await at.pressPrivate(member); assert.equal(page(member), 'whom_to_meet');
});
test('an onboarding consent whose answer was lost is not called missing before it was read', async () => {
  const world = await on('consent'), { member } = world; at.tick(member); world.lose('consent'); await at.pressConsent(member); assert.equal(text(member), OWN.unknown);
  at.tick(member); await at.pressConsent(member); assert.deepEqual([page(member), text(member)], ['consent', OWN.unread]);
  world.answers(); await at.pressConsent(member); assert.notEqual(text(member), WORDS.consent_missing); await at.pressConsent(member); assert.equal(page(member), 'looking_for');
});
test('what they are looking for is lost and unread at step 3, and the old answer is chosen again at step 2: Glow is asked before the answer counts as held', async () => {
  const world = await on('area', { skip: false }), { member, account } = world; backTo(member, 'looking_for'); at.edit(member, { looking_for: 'friendship' }); await at.pressLookingFor(member);
  world.lose('profile/fields'); await at.pressAboutYou(member); assert.deepEqual([page(member), text(member), account.fields.looking_for!.value_ids], ['about_you', OWN.unknown, ['friendship']]);
  at.back(member); at.edit(member, { looking_for: 'romantic-relationship' }); await at.pressLookingFor(member);
  assert.deepEqual([page(member), text(member)], ['looking_for', OWN.unread]);
  world.answers(); await at.pressLookingFor(member); assert.equal(page(member), 'looking_for'); assert.match(text(member)!, /Label of friendship/);
  await at.pressLookingFor(member); await at.pressAboutYou(member);
  assert.deepEqual([page(member), account.fields.looking_for!.value_ids], ['private_questions', ['romantic-relationship']]);
});
test('a birth date whose answer was lost and which is held by then needs no words', async () => {
  const { member, server, account } = await on('date'); at.edit(member, { date: 'March 2, 1994' }); server.upset('eligibility/adult', 'lost'); await at.pressDate(member);
  assert.deepEqual([page(member), text(member), account.age.birth_date], ['consent', null, '1994-03-02']);
});
test('where every answer came, a page that finds nothing to send asks the server for nothing', async () => {
  const { member, server } = await on('photo', { skip: false });
  for (const view of ['date', 'consent', 'looking_for', 'birth', 'area'] as const) { backTo(member, view); const asked = server.asked.length; await PRESS[view](member); assert.deepEqual([text(member), server.asked.length], [null, asked], view); assert.notEqual(page(member), view); while (page(member) !== 'photo') member.note(member.getSeen().way.of, { at: null }); }
  // Nor does one whose lost answer has been read since.
  backTo(member, 'area'); at.edit(member, { area: '10180' }); server.upset('profile/area', 'lost'); await PRESS.area(member); backTo(member, 'area');
  const asked = server.asked.length; await PRESS.area(member); assert.deepEqual([page(member), server.asked.length], ['photo', asked]);
});
test('another birth date is lost and unread, and the person goes back to step 1: the date that stands there is read before the page goes on', async () => {
  const world = await on('area'), { member, account } = world; account.corrections = 3; await back(member, 'birth'); await member.read('limits'); at.open(member, 'change_date');
  world.lose('eligibility/adult'); at.edit(member, { new_date: 'March 3, 1994' }); await at.pressNewDate(member); at.back(member); backTo(member, 'date');
  await at.pressDate(member); assert.deepEqual([page(member), text(member)], ['date', OWN.unread]);
  world.answers(); await at.pressDate(member); assert.deepEqual([page(member), text(member), account.age.birth_date], ['date', `${OWN.changed} ${OWN.now_holds('March 3, 1994')}`, '1994-03-03']);
  await at.pressDate(member); assert.equal(page(member), 'consent');
});
test('the same details once more, where Glow could not work a chart out, with the answer lost and unread: they are held as they are asked for, and that says nothing of the new question', async () => {
  const world = await on('area'), { member, account } = world; account.birth!.resolution = 'unavailable'; await member.refresh(); assert.equal(page(member), 'birth');
  await at.pressBirth(member); world.lose('birth-input'); await at.saveBirth(member);
  assert.deepEqual([page(member), text(member), account.birth!.resolution], ['birth', OWN.unknown, 'pending']);
  world.answers(); await at.pressBirth(member); if (member.getSeen().way.check) await at.saveBirth(member); assert.equal(page(member), 'area');
});
test('a photo\'s place whose answer was lost is asked for before the page says that no photo is added', async () => {
  const world = await on('photo'), { member, account } = world; world.lose('media'); await at.addPhoto(member, PHOTO); assert.deepEqual([text(member), account.photos.length], [OWN.photo_unknown, 1]);
  await at.pressPhoto(member); assert.equal(text(member), OWN.unread);
  world.answers(); await at.pressPhoto(member); assert.deepEqual([page(member), text(member)], ['photo', WORDS.did_not_finish]);
});
