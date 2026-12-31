/**
 * Every order of a few events at step 5 (DM-143, CD7), on the stand-in: no chance, and nothing left out but the orders in which an event
 * could not happen or would change nothing. C7 added "Keep editing", a date that the other phone changes, and the three faults of the second line in `FAULTS`; C8 the event after those and `denied`; C9 the last fault, which is looked for after each event, and not only after a press; AC2-C the last two events, in which one reading fails each time that a press asks for it. Run it by hand, from `apps/mobile`: `node src/member/orders.ts`, or with the number of events
 * (5) and of workers (4) after it. It is no part of `npm test`. No screen and no root imports this module.
 */
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { OWN } from './copy.ts';
import { ROMANCE } from './held.ts';
import * as at from './press.ts';
import { BIRTH } from './testing.ts';
import { sayDate, sayTime } from './typed.ts';
import { AREA, backTo, meddledWorld, ORDER, page, PRESS, text, type Step } from './walking.ts';
import { asAsked } from './way.ts';

export const EVENTS = ['something is typed', 'the page\'s own button', '"Back"', 'another phone gives other details', 'another phone gives the very same', 'the app reads', 'a new consent text', 'no chart', 'the next answer is lost', 'the next save does not arrive', '"Keep editing"', 'another phone changes the date', 'the next birth save is answered as another phone gives other details, and that answer is lost', 'the date cannot be read in the next press', 'the details cannot be read in the next press'] as const;
type Event = typeof EVENTS[number];
export const PEOPLE = ['somebody new', 'somebody who has gone back', 'somebody whose details gave no chart'] as const;
type Person = typeof PEOPLE[number];
export const FAULTS = {
  same: 'a stop for the very same details', cost: 'the open sheet names a cost that there is not', over: 'newer details written over unsaid', past: 'somebody led past what they typed',
  unsaved: 'a save that Glow had not taken was called saved, or counted as saved without a word', shut: 'a line asked to save or to try again on a closed form', dated: 'a date stood beside Glow\'s details that was never theirs',
  denied: 'a line said that something did not save, where Glow had taken it or there was nothing to save',
  stays: 'a line said that the details stay as they are, on an open form',
} as const;
type Fault = keyof typeof FAULTS;
type Six = readonly [time: string, place: string];

/** Somebody whom Glow knows up to step 5 already, or up to step 7 and back, or who has done all of it, with details that gave no chart. */
async function begins(who: Person) {
  const world = meddledWorld(), { glow } = world, account = glow.of(), value = (...value_ids: string[]) => ({ version: 1, value_ids, own_words: null, shown: false, choose_again: false });
  account.consent = { version: 1, state: 'accepted', policy_version: glow.catalog.consents.onboarding.policy_version }; account.age = { version: 2, birth_date: BIRTH.date }; account.fields = { gender: value('woman'), looking_for: value(ROMANCE) }; Object.assign(account.preferences, { version: 3, saved: true });
  account.profile = { kind: 'own_profile', profile_id: '00000000-0000-4000-8000-000000000800', version: 1, display_name: 'Made Up', summary: '', visibility: 'incomplete' };
  if (who !== 'somebody new') { account.area = AREA; account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: 1, resolution: who === 'somebody who has gone back' ? 'pending' : 'unavailable', input: { birth_date: BIRTH.date, local_time: BIRTH.local_time, time_precision: 'known', place_label: BIRTH.place_label, timezone_name: null, timezone_provenance: null } }; }
  if (who === 'somebody whose details gave no chart') { account.photos = [{ kind: 'media', asset_id: '00000000-0000-4000-8000-000000000001', version: 2, state: 'quarantined', approved_delivery_ref: null }]; account.moves = 2; }
  // Whoever is done stands at the page that waits, and the details give no chart then: in that run it leads to step 5 (D3).
  if (who === 'somebody whose details gave no chart') account.birth!.resolution = 'pending';
  const client = await world.signedIn(), { member } = client; if (who === 'somebody who has gone back') backTo(member, 'birth');
  if (who === 'somebody whose details gave no chart') { account.birth!.resolution = 'unavailable'; await member.refresh(); }
  if (page(member) !== 'birth') throw new Error(`${who}: ${page(member)}`); return { ...world, client, member, account };
}
/** One order: what it met, and for each of its events which others could have come in its place. One that cannot happen there, or would change nothing, is none. */
export async function order(who: Person, events: readonly Event[]): Promise<{ met: Fault[]; can: Event[][]; trail: string[] }> {
  const world = await begins(who), { member, account, glow, meddle, client, intents } = world, met = new Set<Fault>(), can: Event[][] = [], trail: string[] = [];
  const own = (): Six | null => account.birth && [account.birth.input.local_time!, account.birth.input.place_label], app = (): Six | null => { const { birth } = member.getSeen().held; return birth ? [birth.input.local_time!, birth.input.place_label] : null; };
  const same = (one: Six | null, two: Six | null) => one?.join() === two?.join(), going = () => ['pending', 'resolved'].includes(account.birth?.resolution ?? '');
  /** What stands typed at step 5, or in its sheet: the times that are typed here are all readable. */
  const mine = (): Six | null => { const { typed, check } = member.getSeen().way; return check ? [check.local_time, check.place_label] : typed.time === undefined ? null : [TIMES[typed.time]!, typed.place!]; };
  const find = (fault: Fault, what: string) => { met.add(fault); trail.push(`!! ${fault}: ${what}`); };
  /** What the person was last shown of the details, told from what is held, typed and said alone. */
  let shown: Six | null = null; const looks = () => { const { held } = member.getSeen(), stands = mine(); if (held.birth !== undefined && (stands === null || same(stands, app()))) shown = app(); }; looks(); member.subscribe(looks); member.subscribe(() => { const { birth } = member.getSeen().held; if (birth) read.add(birth.version); });
  /** Each state of the details that Glow has held, as a line names it, and with its version. */
  const states: { version: number; missing: boolean; date: string; six: string; names: (date: string) => string }[] = [];
  /** Each date that Glow has held during this press. */
  let dates: string[] = [];
  /** The first of `states` that it has held during it. */
  let from = 0;
  /** The versions of them that the app has held during it. */
  const read = new Set<number>();
  const six = ({ local_time, time_precision, place_label }: { local_time: string | null; time_precision: string; place_label: string }) => `${local_time} ${time_precision} ${place_label}`;
  const had = () => { const { birth, age } = account; if (age.birth_date) dates.push(age.birth_date); if (!birth?.input.local_time) return; const { input, version, resolution } = birth; states.push({ version, missing: resolution === 'missing', date: input.birth_date, six: six(input), names: date => OWN.together(sayDate(date), sayTime(input.local_time!), input.time_precision === 'approximate', input.place_label).slice(0, -1) }); };
  /** Whether Glow has answered a birth save of this press that it took it, or refused it for the limit; what it held right after its answer; and each of the details, with its date, that it has taken from this phone. */
  let took = false, limited = false, gave: Six | null = null; const taken = new Set<string>(), own_ = world.server.own!;
  world.server.own = (request, session) => {
    const answer = own_(request, session); had(); if (request.method !== 'POST' || !request.path.endsWith('birth-input')) return answer;
    gave = own(); if (answer?.status === 429) limited = true; if (answer?.status === 200) { const { input } = request.body as unknown as { input: Parameters<typeof six>[0] & { birth_date: string } }; took = true; taken.add(`${input.birth_date} ${six(input)}`); } return answer;
  }; had();
  let typings = 0, unread = false, armed: 'lost' | 'never' | 'replaced' | null = null, version = 1, theirs = false, lostOwn = false;
  /** They stood at step 5, or on a page that it opens, before the server's own page or under the sheet, with something typed there, when an earlier page opened; until an event ends with them back there, or they leave it by "Back". A press can pass over it on its way. */
  let owed = false, stood = page(member), before = beyond(); let backing = false;
  function beyond(): boolean { const { where, way } = member.getSeen(); return way.check !== null || (!!where && (!where.open || ORDER.indexOf(where.open.page as Step) > ORDER.indexOf('birth') || where.opens === 'waiting')); }
  const moves = () => { const now = page(member), index = ORDER.indexOf(now as Step); if (now !== stood) { if (!backing && ['birth', 'time_help'].includes(stood) && index >= 0 && index < ORDER.indexOf('birth') && before && member.getSeen().way.typed.time !== undefined) owed = true; stood = now; } if (now === 'birth') before = beyond(); };
  member.subscribe(moves);
  /** What cannot be read for as long as the next press runs. */
  let deaf: string | null = null, pressing = false;
  meddle.on = (method, path) => { if (pressing && method === 'GET' && path === deaf) return 'never'; if (armed === null) return undefined; if (method !== 'GET') {
    if (path !== 'consent' && path !== 'birth-input') return undefined; if (armed === 'never') { armed = null; return 'never'; }
    if (armed === 'replaced') { if (path !== 'birth-input') return undefined; armed = null; lostOwn = true; return () => { if (takes(OTHERS)) { gives(OTHERS); had(); } throw new TypeError('the connection closed'); }; }
    blind = true; if (path === 'birth-input') lostOwn = true; return 'lost'; } return blind ? 'never' : undefined; };
  let blind = false;
  /** A page reads what it shows as it opens, and not again while it stands. */
  let open: string | null = null; const opened = async () => { while (open !== page(member)) { open = page(member); await member.read(...at.SHOWS[page(member)] ?? []); } };
  await opened();
  const button = async () => {
    const view = page(member), sent = intents().length, held = own(), asked = mine(), { check, typed: _ } = member.getSeen().way, start = member.getSeen().held; void _;
    const first = start.birth?.version ?? 0, dateAsked = check?.birth_date ?? start.age?.birth_date, theirsFirst = theirs; took = limited = false; gave = held; dates = [account.age.birth_date!]; from = Math.max(0, states.length - 1); read.clear(); pressing = true;
    // Whether Glow had taken what the press asks for from this phone before, and whether it had nothing to save. All that is typed here is exact.
    const before5 = asked !== null && taken.has(`${dateAsked} ${asked[0]} known ${asked[1]}`), nothing = !check && (asked === null || (same(asked, held) && account.birth?.input.birth_date === account.age.birth_date));
    const was5 = !!check && !!account.birth && account.birth.input.birth_date === check.birth_date && six(account.birth.input) === six(check) && going();
    if (view === 'consent' && !at.agreed(member.getSeen())) at.tick(member); if (view === 'area' && !at.chosenArea(member.getSeen())) at.edit(member, { area: AREA });
    if (view === 'birth' && member.getSeen().way.check) await at.saveBirth(member); else if (view === 'birth') await at.pressBirth(member); else await PRESS[view as Step](member);
    if (blind) { blind = false; armed = null; } pressing = false; deaf = null;
    const words = text(member), went = intents().slice(sent).some(({ operation }) => operation === 'birth_input'), now = page(member), { held: app_, way: { said } } = member.getSeen();
    // Counted as saved: it says so, or the sheet has closed, no earlier page stands, and nothing is said. The very same from another phone, not read, counts as done.
    if (check && !took && !was5 && (words?.includes('Saved.') || (words === null && (now === 'waiting' || ORDER.indexOf(now as Step) >= ORDER.indexOf('birth')))) && !states.some(each => each.version > first && !each.missing && each.date === check.birth_date && each.six === six(check) && (account.birth?.version === each.version || read.has(each.version)))) find('unsaved', `${now}: ${words}`);
    // Where Glow could not be asked, the line says so: that is in doubt too. A press can help where what comes next could not be loaded.
    if (words && words !== OWN.unread && words !== OWN.not_next && said?.kind === 'error' && said.page === 'birth' && /(try|save) again/i.test(words) && at.birthClosed(app_) && !member.doubts('birth', 'age')) find('shut', words);
    if (view === 'birth' && words && said?.page === 'birth' && /did not save/i.test(words) && !limited && (took || (words !== OWN.unread && (before5 || nothing)))) find('denied', words);
    // Details that are `missing` are of an older date by nature: they and the date beside them are what Glow held during the press.
    const named = said?.page === 'birth' ? words?.split(OWN.now_holds('').slice(0, -1))[1]?.slice(0, -1) : undefined, missing = app_.birth?.resolution === 'missing';
    if (named && !states.slice(missing ? from : 0).some(({ names, date }) => (missing ? dates : [date]).some(each => names(each) === named))) find('dated', named);
    // What this phone's own save wrote over: the other phone can have acted since.
    if (went && theirsFirst && !same(held, gave) && !same(held, shownAt)) find('over', `${held?.join()} by ${gave?.join()}`);
    if (went && !same(held, gave) && same(gave, own())) theirs = false;
    if (view === 'birth' && asked && words && (words.startsWith(OWN.changed) || words.startsWith(OWN.details_changed)) && !lostOwn && same(app(), asked) && dateAsked === account.age.birth_date) find('same', words);
    if (view === 'birth' && words?.includes(OWN.now_holds('').slice(0, -1)) && app() && words.includes(sayTime(app()![0]))) shown = app();
  };
  let shownAt: Six | null = shown;
  /** As the server takes it: with the consent that stands, for a correction where a chart is asked for or held, and never the same once more. */
  const agreed = () => account.consent!.policy_version === glow.catalog.consents.onboarding.policy_version, takes = (six: Six | null) => six !== null && agreed() && (!going() || (account.corrections > 0 && !same(own(), six)));
  const gives = ([local_time, place_label]: Six) => {
    if (going()) account.corrections -= 1; theirs = unread = true;
    account.birth = { input_id: '00000000-0000-4000-8000-000000000900', version: (account.birth?.version ?? 0) + 1, resolution: 'pending', input: { birth_date: account.age.birth_date!, local_time, time_precision: 'known', place_label, timezone_name: null, timezone_provenance: null } }; account.recompute(glow.catalog);
  };
  const OTHERS: Six = ['01:02:03', 'Elsewhere'], DOES: Record<Event, readonly [can: () => boolean, does: () => unknown]> = {
    'something is typed': [() => page(member) === 'birth' && !member.getSeen().way.check && !at.birthClosed(member.getSeen().held), () => at.edit(member, { time: Object.keys(TIMES)[typings++ % 2]!, precision: 'known', place: 'Portland' })],
    'the page\'s own button': [() => page(member) !== 'waiting', button],
    '"Back"': [() => !['waiting', 'date'].includes(page(member)), () => { backing = true; at.back(member); backing = false; owed = false; stood = page(member); }],
    'another phone gives other details': [() => takes(OTHERS), () => gives(OTHERS)], 'another phone gives the very same': [() => takes(mine()), () => gives(mine()!)],
    'the app reads': [() => unread || member.doubts('birth', 'consent') || !member.getSeen().where, async () => { client.account.away(); await client.account.front(); unread = false; }],
    'a new consent text': [agreed, () => { glow.catalog.consents.onboarding = { policy_version: `consent.onboarding.v${++version}`, text: 'New.' }; account.recompute(glow.catalog); unread = true; }],
    'no chart': [going, () => { account.birth!.resolution = 'unavailable'; account.recompute(glow.catalog); unread = true; }],
    'the next answer is lost': [() => armed === null, () => { armed = 'lost'; }], 'the next save does not arrive': [() => armed === null, () => { armed = 'never'; }],
    'the next birth save is answered as another phone gives other details, and that answer is lost': [() => armed === null, () => { armed = 'replaced'; }],
    'the date cannot be read in the next press': [() => deaf === null, () => { deaf = 'eligibility/adult'; }], 'the details cannot be read in the next press': [() => deaf === null, () => { deaf = 'birth-input'; }],
    '"Keep editing"': [() => member.getSeen().way.check !== null, () => at.keepEditing(member)],
    // It takes a correction, and leaves the details `missing`.
    'another phone changes the date': [() => account.corrections > 0, () => { account.corrections -= 1; account.age = { version: account.age.version + 1, birth_date: account.age.birth_date === BIRTH.date ? '1994-03-05' : BIRTH.date }; if (account.birth) account.birth.resolution = 'missing'; unread = true; account.recompute(glow.catalog); }],
  };
  for (const [index, event] of events.entries()) {
    // The last event of an order is no answer to come: nothing would ask for it.
    can.push(EVENTS.filter(each => DOES[each][0]() && !(index === events.length - 1 && /^the (next|.*in the next press$)/.test(each)))); if (!can[index]!.includes(event)) break;
    shownAt = shown; await DOES[event][1](); had();
    await opened();
    const { held, way: { check } } = member.getSeen(), now = page(member);
    trail.push(`${event}: ${now}${check ? ', the sheet' : ''}${text(member) ? `: ${text(member)}` : ''}`);
    if (check && held.birth && ['pending', 'resolved'].includes(held.birth.resolution) && asAsked(held, check)) find('cost', at.whatItTakes(held));
    // A line stands until the person acts, and the form can open again before that.
    if (now === 'birth' && text(member)?.includes(OWN.details_closed) && held.birth && held.age?.birth_date && !at.birthClosed(held)) find('stays', at.aboutTheDate(held));
    if (now === 'birth') owed = false; else if (owed && (now === 'waiting' || ORDER.indexOf(now as Step) > ORDER.indexOf('birth'))) { owed = false; if (mine() && !same(mine(), own()) && !at.birthClosed(held)) find('past', `${mine()!.join()} on ${now}, and Glow holds ${own()?.join()}`); }
  }
  return { met: [...met], can, trail };
}
const TIMES: Readonly<Record<string, string>> = { '6:40 am': '06:40:00', '7:15 am': '07:15:00' };

type Count = { who: Person; orders: number; met: Record<Fault, number>; first: string[] };
/** This worker's share of the orders of each person. Each tells which events could have come in the place of its own, so none is tried that could not happen. */
async function counts(length: number, worker: number, workers: number): Promise<Count[]> {
  const all: Count[] = [];
  for (const who of PEOPLE) {
    const count: Count = { who, orders: 0, met: { same: 0, cost: 0, over: 0, past: 0, unsaved: 0, shut: 0, dated: 0, denied: 0, stays: 0 }, first: [] }, first = EVENTS[0]; all.push(count);
    /** All that begin with these. The shares part at the second event. */
    const all_ = async (begin: readonly Event[]): Promise<void> => {
      const { can } = await order(who, [...begin, ...Array<Event>(length - begin.length).fill(first)]); let share = 0;
      for (const event of can[begin.length] ?? []) {
        if (begin.length === 1 && (share++ + EVENTS.indexOf(begin[0]!)) % workers !== worker) continue; if (begin.length < length - 1) { await all_([...begin, event]); continue; }
        const { met, trail } = await order(who, [...begin, event]); count.orders += 1; for (const fault of met) { if (count.met[fault] === 0) count.first.push([`${who}: ${FAULTS[fault]}`, ...trail].join('\n   ')); count.met[fault] += 1; }
      }
    }; await all_([]);
  }
  return all;
}
const tell = (line: string) => { process.stdout.write(`${line}\n`); };
if (!isMainThread && workerData?.orders) parentPort!.postMessage(await counts(workerData.length, workerData.worker, workerData.workers));
else if (isMainThread && process.argv[1]?.endsWith('orders.ts')) {
  const [length = 5, workers = 4] = process.argv.slice(2).map(Number), parts = await Promise.all(Array.from({ length: workers }, (_, worker) => new Promise<Count[]>((done, failed) => { const one = new Worker(new URL(import.meta.url), { workerData: { orders: true, length, worker, workers } }); one.on('message', done); one.on('error', failed); })));
  for (const [index, who] of PEOPLE.entries()) {
    const those = parts.map(part => part[index]!), sum = (of: (count: Count) => number) => those.reduce((all, each) => all + of(each), 0);
    tell(`${who}: ${sum(({ orders }) => orders)} orders of ${length} events`); for (const fault of Object.keys(FAULTS) as Fault[]) tell(`   ${FAULTS[fault]}: ${sum(({ met }) => met[fault])}`);
  }
  const seen = new Set<string>(); for (const { first } of parts.flat()) for (const one of first) { const [name] = one.split('\n'); if (!seen.has(name!)) { seen.add(name!); tell(`\nThe first: ${one}`); } }
}
