/** Somebody on the pages, on the stand-in, and what can go wrong with each request: for the pages' own tests alone. No screen and no root imports this module. */
import type { Upset } from '../account/testing.ts';
import type { OwnFieldValue } from '../contracts/generated/gapp-api-v1.ts';
import { syntheticSelection } from '../media/policy.ts';
import { OWN } from './copy.ts';
import { NOT_STATED, ROMANCE, type Field } from './held.ts';
import * as at from './press.ts';
import { BIRTH, memberWorld, type Account } from './testing.ts';
import { sayDate } from './typed.ts';
import { pageOf, type View } from './way.ts';

/** The world of the store's tests. `on` hears of each request to Glow's own routes before it goes, by its method and its path, and can say what becomes of it, or have another phone act first. */
export function meddledWorld() {
  const world = memberWorld(), real = world.server.fetch, meddle = { on: null as ((method: string, path: string, body?: string) => Upset | void) | null };
  Object.assign(world.server, { fetch: async (url: string, init: RequestInit) => {
    const { pathname } = new URL(url), upset = pathname.startsWith('/api/') ? meddle.on?.(init.method!, pathname.replace('/api/v1/', ''), init.body as string | undefined) : undefined;
    if (upset) world.server.upset(pathname, upset);
    return real(url, init);
  } });
  /** Each reading fails, and each change goes through, until `answers` is called. */
  const blind = () => { meddle.on = method => method === 'GET' ? 'never' : undefined; };
  /** The next change to this address takes effect, and its answer is lost. With `unread` nothing can be read after it either. */
  const lose = (path: string, unread = true) => { let lost = false; meddle.on = (method, to) => { if (method === 'GET') return lost && unread ? 'never' : undefined; if (lost || to !== path) return undefined; lost = true; return 'lost'; }; };
  /**
   * Another phone acts once, right after the change to this address was answered. A field's own answer has all the fields, so for
   * those it acts right before it: after it, the field's own version has the server refuse the next save. With `unread`, what is read after that change fails once.
   */
  const between = (path: string, act: () => void, unread = false) => {
    let sent = 0, acted = false; const failed = new Set<string>();
    meddle.on = (method, to) => {
      if (method !== 'GET') { if (to === path) { sent += 1; if (path === 'profile/fields' && !acted) { acted = true; act(); } } return undefined; }
      if (sent === 0) return undefined;
      if (!acted) { acted = true; act(); }
      if (!unread || failed.has(to)) return undefined;
      failed.add(to); return 'never';
    };
  };
  const answers = () => { meddle.on = null; };
  return { ...world, meddle, blind, lose, between, answers };
}
export type World = ReturnType<typeof meddledWorld>;
export type Member = Awaited<ReturnType<World['signedIn']>>['member'];

export const page = (member: Member): View => pageOf(member.getSeen());
export const text = (member: Member): string | null => member.getSeen().way.said?.text ?? null;
export const names = (world: Pick<World, 'intents'>): string[] => world.intents().map(intent => intent.operation === 'profile_field' ? intent.field : intent.operation === 'media' ? intent.action : intent.operation);
export const PHOTO = syntheticSelection(), AREA = '35620', AREAS = [{ id: AREA }, { id: '10180' }, { id: '10100' }];

/** Each page as a person fills it in, and then its own button. */
export const FILL = {
  date: (member: Member) => { at.edit(member, { date: sayDate(BIRTH.date) }); }, consent: at.tick, looking_for: (member: Member, answer: string = ROMANCE) => { at.edit(member, { looking_for: answer }); },
  about_you: (member: Member) => { at.edit(member, { name: 'Made Up', gender: ['woman'] }); }, private_questions: (member: Member) => { at.tickPrivate(member); at.edit(member, { orientation: ['queer'], relationship_status: ['single'] }); },
  whom_to_meet: () => undefined, birth: (member: Member) => { at.edit(member, { time: '4:13:27 am', precision: 'known', place: BIRTH.place_label }); }, area: (member: Member) => { at.edit(member, { search: 'New', area: AREA }); }, photo: () => undefined,
} as const;
export const PRESS = {
  date: at.pressDate, consent: at.pressConsent, looking_for: at.pressLookingFor, about_you: at.pressAboutYou, private_questions: at.pressPrivate, whom_to_meet: at.pressWhomToMeet,
  birth: async (member: Member) => { await at.pressBirth(member); if (member.getSeen().way.check) await at.saveBirth(member); }, area: (member: Member) => at.pressArea(member, AREAS), photo: at.pressPhoto,
} as const;
export type Step = keyof typeof PRESS;
export const ORDER = Object.keys(PRESS) as Step[];

/** Somebody who has come to a page of sign-up, each page before it filled in and pressed. `skip` passes the private questions over. */
export async function on(view: Step, { answer = ROMANCE, skip = true, world = meddledWorld() }: { answer?: string; skip?: boolean; world?: World } = {}) {
  const client = await world.signedIn(), { member } = client;
  for (const each of ORDER) {
    if (each === view) break;
    if (each === 'private_questions' && answer !== ROMANCE) continue;
    if (page(member) !== each) throw new Error(`${each}, on the way to ${view}: ${page(member)}, ${text(member)}`);
    if (each === 'private_questions' && skip) await at.skipPrivate(member); else { FILL[each](member, answer); await PRESS[each](member); }
  }
  if (page(member) !== view) throw new Error(`${view}: ${page(member)}, ${text(member)}`);
  return { ...world, client, member, account: world.glow.of() };
}
/** Back to a page that the person has passed. */
export function backTo(member: Member, view: Step) { while (page(member) !== view) if (!at.back(member)) throw new Error(`no way back to ${view}`); }
/** "Glow holds this now", at the end of what is said. */
export const holdsNow = (...held: string[]): string => OWN.now_holds(held.join(', '));

/** Somebody whose profile shows, on their own page. With `answered` both private questions have an answer. */
export const atHome = async ({ answered = true, answer = ROMANCE }: { answered?: boolean; answer?: string } = {}) => { const world = await on('photo', { skip: !answered, answer }), { member, glow } = world; await at.addPhoto(member, PHOTO); await at.pressPhoto(member); glow.work(); await member.refresh(); at.leaveReady(member); return world; };
export type On = Awaited<ReturnType<typeof on>>;
/** A page that hangs from the member's own opens, and has read what it shows, as it has before its button can be pressed (DM-144, CE2). */
export const opens = async ({ member }: Pick<On, 'member'>, view: View) => { at.openPage(member, view); await member.read(...at.SHOWS[page(member)] ?? []); };
/** The page's own button. */
export const button = (member: Member, press: Parameters<typeof at.pressOn>[2]): Promise<void> => at.pressOn(member, page(member), press);
/** What another phone does to one field, to the "show me" set of one, and to the text of a consent. */
export const field = (account: Account, name: Field, change: Partial<OwnFieldValue>) => { const was = account.fields[name] ?? { version: 0, value_ids: [NOT_STATED], own_words: null, shown: false, choose_again: false }; account.fields[name] = { ...was, ...change, version: was.version + 1 }; };
export const showMe = (account: Account, name: Field, ...values: string[]) => { account.sets[name] = values; account.preferences.version += 1; };
export const newText = ({ glow }: Pick<World, 'glow'>, name: 'onboarding' | 'sensitive_profile', n = 2) => { glow.catalog.consents[name] = { policy_version: `consent.${name}.v${n}`, text: 'New.' }; };
/** Glow stops offering one choice of a list. */
export const retire = ({ glow: { catalog } }: Pick<World, 'glow'>, name: Field, id: string) => { const list = catalog[name]; list.retired_values.push(...list.values.splice(list.values.findIndex(value => value.id === id), 1)); for (const main of catalog.looking_for_answers) main.finer_ids = main.finer_ids.filter(finer => finer !== id); catalog.policy_version = `${catalog.policy_version}+`; };
