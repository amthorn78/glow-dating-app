import type { CommandData, CommandName, OwnIntent } from '../api/glow-api.ts';
import type { Clock } from '../api/transport.ts';
import type { Upload } from '../api/upload.ts';
import type { Sessions } from '../account/sessions.ts';
import type { MediaLifecycle, MediaUploadGrant, OwnProfile } from '../contracts/generated/gapp-api-v1.ts';
import { inspectSelection, type MediaSelection } from '../media/policy.ts';
import { newKey, ruleFor, slotOf, stands, textOf, type Change, type Rule, type Slot } from './change.ts';
import { ALL, FINDINGS, mayBeNothing, privateConsentHolds, type Field, type Held, type Thing } from './held.ts';
import { choicesGone, whatIsWrong, whyNotAllowed, type KindsOutcome, type Outcome } from './outcome.ts';
import { anyOrder, changedElsewhere, heldAs, heldSets, inTheWay, kindsPlan, kindsShown, sameSet, type KindsShown, type Sets } from './show-me.ts';
import { follow, newWay, SWITCHES, unasked, unshown, type StepView, type Way } from './way.ts';
import { whereIs, type Page, type Where } from './where.ts';

/** Why something could not be read: nobody answered, Glow cannot say now, or an answer was not one. */
export type Trouble = 'no_answer' | 'unavailable' | 'fault';
type Reading = 'read' | Trouble | 'signed_out';
export type MemberState = Readonly<{
  held: Held;
  /** Where the person is, or null until enough has been read. */
  where: Where | null;
  reading: boolean;
  /** Something could not be read, and has not been since. A reading of something else leaves it. */
  trouble: Trouble | null;
  /** What is being saved now, each by its kind: a screen waits for its own. */
  saving: readonly Change['do'][];
  /** The photos that are going up, each until its own upload has ended. Until then, the server calls it unfinished. */
  uploading: readonly string[];
  /** The chosen photos of this run, by the server's own name for each. The server gives none back yet (D8). */
  pictures: ReadonlyMap<string, Uint8Array<ArrayBuffer>>;
  /** The waiting page has been open for two minutes: this takes longer than usual (D3). */
  long: boolean;
}>;
/** What a page goes by: that, and what the pages remember of this person in this run. */
export type SeenState = MemberState & Readonly<{ way: Way; /** A change that can move who sees the profile had an answer that did not tell, and Glow has not said it since (D3). */ untold: boolean }>;
const EMPTY: MemberState = { held: {}, where: null, reading: false, trouble: null, saving: [], uploading: [], pictures: new Map(), long: false };
const SAVED: Outcome = { kind: 'saved' }, SIGNED_OUT: Outcome = { kind: 'signed_out' };

/** What says where a person is. Then, what the page that opens there shows. */
const WHERE = ['completion', 'photos', 'consent', 'birth', 'fields', 'start', 'catalog'] as const satisfies readonly Thing[];
const SHOWS: Record<Page, readonly Thing[]> = {
  age_and_consent: ['age', 'limits'], looking_for: [], about_you: ['profile', 'limits'], private_questions: ['sensitive', 'limits'], whom_to_meet: ['preferences', 'filters', 'sensitive'],
  birth: ['age', 'limits'], area: ['area'], photo: [], waiting: [], closed: [], own: ['age', 'limits', 'profile', 'preferences', 'filters', 'area', 'sensitive'],
};
/** The waiting page asks after 2, 4, 8 and 16 seconds, and then every 30. */
const WAITS_MS = [2_000, 4_000, 8_000, 16_000], EVERY_MS = 30_000, LONG_MS = 120_000;

/** `alone`: it left the birth date as the page showed it. `unsure`: no answer has told what came of it. That is so too where it did not go out, since the token could not be renewed. */
type Command = Readonly<{ change: string; intent: OwnIntent; alone: boolean; unsure?: boolean }>;
/** Hears of each change of a press that was sent and saved. */
type Told = (change: Change) => void;
/** One of several changes that a press makes: what it changes, each as it is held and as it is asked for, and the change, or none where it is held as asked. */
type Part = Readonly<{ saw: (held: Held) => readonly (readonly [held: unknown, asked: unknown])[]; make: (held: Held) => Exclude<Change, { do: 'request_upload' }> | Outcome | null }>;
type Done = Readonly<{ outcome: Outcome; data?: CommandData[CommandName] }>;
/** Each way to a save. As the pages have them they are bound to the person at the start of a press (`begin`), whom no page can give or leave out. */
type SaveName = 'save' | 'saveAboutYou' | 'savePrivateAnswers' | 'saveWhomToMeet' | 'saveKinds' | 'addPhoto';
export type Saves = Readonly<{
  save: (change: Exclude<Change, { do: 'request_upload' }>, first?: () => Outcome | null) => Promise<Outcome>;
  saveAboutYou: (answers: Parameters<Member['saveAboutYou']>[0], told?: Told) => Promise<Outcome>;
  savePrivateAnswers: (answers: Parameters<Member['savePrivateAnswers']>[0], told?: Told) => Promise<Outcome>;
  saveWhomToMeet: (answers: Parameters<Member['saveWhomToMeet']>[0], told?: Told) => Promise<Outcome>;
  saveKinds: (asked: Parameters<Member['saveKinds']>[0], told?: Told) => Promise<KindsOutcome>;
  addPhoto: (selection: MediaSelection, instead?: string) => Promise<Outcome>;
}>;
/** The store as the pages have it: it saves nothing. Only `press` hands out the saves, so that none can forget whose they are (D4). */
export type PageMember = Omit<Member, SaveName | 'begin'>;

/**
 * What the app remembers of a member, and what they ask for (AC2's brief, D3 to D5). It is in memory
 * alone, beside the session's store, and is the server's own words: the app keeps no progress. It is
 * emptied the moment the open session goes or another comes. Each request belongs to the person at the
 * press, and the sessions send it for nobody else; its answer reaches nobody who comes after them. What
 * nobody asked for starts only while the app is in front and a screen listens, and for the waiting page
 * only while that is open; what has started is read to its end. After one of the eight kinds of change that can move who sees the profile, with an answer that did not tell what came of it, the store asks at once, also while the app is away.
 */
export class Member {
  readonly #sessions: Sessions;
  readonly #clock: Clock;
  readonly #upload: Upload;
  readonly #listeners = new Set<() => void>();
  #state = EMPTY;
  #seen: SeenState = { ...EMPTY, way: newWay(), untold: false };
  /**
   * Whoever is signed in, as the sessions gave them: another object after each sign-in, and null for nobody. A press takes
   * it once, at its start (`begin`), and each of its saves carries it, also after the press has waited for a reading: from
   * there on a save only compares. A reading that a press asks for on its way is for whoever is there then.
   * No answer of the server's names its account, so whose answer one is rests on this and on the server.
   */
  #person: object | null = null;
  /** What could not be read, each with why, until it has been read. */
  readonly #unread = new Map<Thing, Trouble>();
  /** What a change with an answer that did not tell can have moved, and what was not read since: what is held of it can be older than what Glow holds (D5). */
  readonly #unsure = new Set<Thing>();
  /** The answer to a change that can move who sees the profile did not tell what came of it, and completion was not read since (D3). */
  #untold = false;
  /** The server has said that the session is good. */
  #opened = false;
  #asked = false;
  #inFront = true;
  /** One thing at a time: a command carries the version that the one before it left, and no reading crosses one. */
  #turn: Promise<unknown> = Promise.resolve();
  /** Commands with no answer that decides. Each goes again only when the person asks for the same thing, until its page has settled it (`over`). */
  readonly #unanswered = new Map<string, Command>();
  /** The last one asked for of each kind, while it is not done: only that one can be joined. */
  readonly #last = new Map<string, Readonly<{ change: string; run: Promise<Done> }>>();
  readonly #adding = new Map<string, Promise<Outcome>>();
  #waiting: { since: number; turn: number; stop: () => void } | null = null;
  /**
   * Told of each save that Glow took, a repeat that it knew among them, and of each whose answer did not tell: for whom, which kind, and which of the two.
   * What a list of people goes by can have moved with it (AC3's brief, D6; DM-159, CU11). It is told before anything is read again, and must not throw.
   */
  onSave: (person: object, kind: Change['do'], how: 'taken' | 'untold') => void = () => undefined;
  /** Told each time that the store has shown that others see the profile, and for whom: a resume on another phone is first seen here (D13; DM-160). It must not throw. */
  onShown: (person: object) => void = () => undefined;

  constructor({ sessions, clock, upload }: { sessions: Sessions; clock: Clock; upload: Upload }) { this.#sessions = sessions; this.#clock = clock; this.#upload = upload; }

  getSnapshot = () => this.#state;
  getSeen = () => this.#seen;
  subscribe = (listener: () => void) => { this.#listeners.add(listener); void this.#first(); return () => { this.#listeners.delete(listener); }; };
  #show({ way = this.#seen.way, ...changed }: Partial<Omit<SeenState, 'untold'>>): void {
    const where = changed.held && whereIs(changed.held);
    this.#state = { ...this.#state, ...changed, ...(where !== undefined && { where: where && this.#untold ? { ...where, shown: 'unsaid' } : where }) };
    const state = { ...this.#state, untold: this.#untold }; this.#seen = { ...state, way: follow({ ...state, way }) };
    // A listener that throws must not keep a sign-out from emptying the rest: its error is raised by itself.
    for (const listener of this.#listeners) try { listener(); } catch (error) { queueMicrotask(() => { throw error; }); }
    if (this.#person && this.#state.where?.shown === 'shown') this.onShown(this.#person);
  }

  // -- Whoever is there, and whoever comes next --------------------------------------------------

  /** Told by the sessions, before anything is stored or sent, that the open one has gone or that another has come: everything of the earlier one goes. */
  meet(person: object | null): void {
    this.#person = person;
    this.#opened = this.#asked = this.#untold = false;
    this.#turn = Promise.resolve();
    this.#unread.clear(); this.#unsure.clear(); this.#unanswered.clear(); this.#last.clear(); this.#adding.clear();
    this.#waiting?.stop(); this.#waiting = null;
    this.#show({ ...EMPTY, way: newWay() });
  }
  /** The server has said that the session is good: after a sign-in, and when the app starts. */
  opened(): Promise<void> { this.#opened = true; return this.#first(); }
  /** The app is in front. It is told at once, since the account may ask the server something first. */
  here(): void { this.#inFront = true; this.#next(); }
  /** ... and has just come back: it asks the server anew, so a session that was ended elsewhere shows at once. With no screen that listens, the next one that does has it asked. */
  async front(): Promise<void> {
    if (!this.#inFront || !this.#opened) return;
    this.#asked = false;
    this.#waiting?.stop();
    await this.#first();
    this.#next();
  }
  away(): void { this.#inFront = false; this.#waiting?.stop(); }
  /** The first reading since the sign-in, the start or the return, whichever comes last: the sign-in, a screen that listens, or the app in front. */
  async #first(): Promise<void> { if (this.#opened && !this.#asked) await this.#unasked(person => this.#all(person, 'app'), () => !this.#asked); }
  /** A question that nobody asked for. It goes out only if, at the moment when it starts, the app is in front, a screen listens, and it is wanted `still`. What is left out here is asked on the return, or for the next listener. */
  async #unasked(work: (person: object) => Promise<Reading>, still = () => true): Promise<void> {
    await this.#inTurn<Reading | null>(this.#person, person => this.#inFront && this.#listeners.size > 0 && still() ? work(person) : Promise.resolve(null), null);
  }

  /** The start of a press: what the page goes by, and the saves of whoever is there now. Once they have gone, each of these is `signed_out`, and nothing goes out. */
  begin(): Readonly<{ seen: SeenState; saves: Saves }> {
    const person = this.#person;
    return { seen: this.#seen, saves: {
      save: (change, first) => this.save(change, first, person), addPhoto: (selection, instead) => this.addPhoto(selection, instead, person),
      saveAboutYou: (answers, told) => this.saveAboutYou(answers, told, person), savePrivateAnswers: (answers, told) => this.savePrivateAnswers(answers, told, person), saveWhomToMeet: (answers, told) => this.saveWhomToMeet(answers, told, person),
      saveKinds: (asked, told) => this.saveKinds(asked, told, person),
    } };
  }
  /** What a page remembers, for the person whose way it was at the press. For anybody else it is nothing. */
  note(of: object, changed: Partial<Omit<Way, 'of'>>): void { if (this.#seen.way.of === of) this.#show({ way: { ...this.#seen.way, ...changed } }); }

  /**
   * A command whose answer was lost is over once a page of its person's has named what Glow holds, or has led on with all of it held as
   * asked: whatever is asked for after that is asked for beside what they have seen, so the next press makes a new one (D5). A consent that was ticked alone on the private page is over without being held, once that page has lost its reason. Each is named by its kind.
   */
  over(of: object, ...kinds: readonly Slot[]): void { if (this.#seen.way.of === of) for (const kind of kinds) this.#unanswered.delete(kind); }

  // -- Reading -----------------------------------------------------------------------------------

  /** The person has where they are read, and what the page there shows. */
  refresh(): Promise<Reading> { return this.#inTurn(this.#person, person => this.#all(person, 'person'), 'signed_out'); }
  #all(person: object, by: 'app' | 'person'): Promise<Reading> { this.#asked = true; return this.#whole(person, WHERE, by); }
  /** Reads what a page shows beside that. */
  read(...things: Thing[]): Promise<Reading> { return this.#reading(this.#person, things); }
  #reading(from: object | null, things: readonly Thing[]): Promise<Reading> { return this.#inTurn(from, person => this.#told(person, () => this.#read(person, things, 'person')), 'signed_out'); }

  /** Reads again what another phone has moved by what was just read: one that cannot be read goes, since what is held of it is old. */
  moved(...things: Thing[]): Promise<Reading> { return this.#inTurn(this.#person, person => this.#told(person, () => this.#read(person, things, 'person', { moved: true })), 'signed_out'); }

  /**
   * Completion, read once more for whoever asked, as the app's own question or as theirs: whether it says that others see the profile, or null where it
   * could not be read. It is for a list of people that Glow has refused them, where what is held says that all is well (AC3's brief, D13).
   */
  async shows(person: object, by: 'app' | 'person'): Promise<boolean | null> {
    const read = await this.#inTurn<Reading>(person, each => this.#read(each, ['completion'], by), 'signed_out');
    return this.#person !== person || read !== 'read' ? null : this.#state.where ? this.#state.where.shown === 'shown' : this.#state.held.completion?.visibility === 'visible' && this.#state.held.completion.missing.length === 0;
  }

  /** Whether any of these can be older than what Glow holds, since a change whose answer did not tell. */
  doubts(...things: Thing[]): boolean { return things.some(thing => this.#unsure.has(thing)); }
  /** Whether any of these could not be read when it was last asked for. */
  failed(...things: Thing[]): boolean { return things.some(thing => this.#unread.has(thing)); }
  /** Reads again all that can be, and says whether these are sure by then, for whoever asked: with them gone nothing is in doubt any more, and nothing is sure. With none in doubt it asks nothing. */
  async sure(...things: Thing[]): Promise<boolean> { const person = this.#person; if (this.doubts(...things)) await this.read(...this.#unsure); return this.#person === person && !this.doubts(...things); }

  async #whole(person: object, first: readonly Thing[], by: 'app' | 'person'): Promise<Reading> {
    return this.#told(person, async () => {
      const read = await this.#read(person, first, by), { where } = this.#state;
      if (read !== 'read' || !where) return read;
      // The waiting page's question is a short one. Once it is over, all of it is read.
      if (first !== WHERE && where.opens !== 'waiting') return this.#whole(person, WHERE, by);
      // The step that is open is read with the page that opens: in the same run the one leads to the other. So is what could not be read before.
      return this.#read(person, [...SHOWS[where.opens], ...(first === WHERE && where.open ? SHOWS[where.open.page] : []), ...this.#unread.keys()], by);
    });
  }
  async #told(person: object, work: () => Promise<Reading>): Promise<Reading> {
    this.#show({ reading: true });
    const read = await work();
    if (this.#person === person) this.#show({ reading: false });
    return read;
  }
  /**
   * Reads each once and keeps them together, and once more what their answers show to be old (`FINDINGS`). One that could
   * not be read stays as it was, unless something `moved` it: then it goes. `also` is an answer that comes with them.
   */
  async #read(person: object, things: readonly Thing[], by: 'app' | 'person', { moved = false, also = {} }: { moved?: boolean; also?: Held } = {}): Promise<Reading> {
    const was = this.#state.held, read: Record<string, unknown> = { ...also }, failed = new Map<Thing, Trouble>(), now = (): Held => ({ ...was, ...read });
    const ask = (these: readonly Thing[]) => Promise.all([...new Set(these)].map(async thing => {
      const answer = await this.#sessions.ask(thing, by, person);
      failed.delete(thing);
      if (answer.kind === 'data' && !this.#another(thing, answer.data)) read[thing] = answer.data;
      else if (answer.kind === 'refused' && answer.code === 'not_found' && mayBeNothing(thing)) read[thing] = null;
      else if (answer.kind !== 'signed_out') failed.set(thing, answer.kind === 'refused' ? answer.code === 'provider_unavailable' || answer.code === 'policy_unresolved' ? 'unavailable' : 'fault' : answer.kind === 'no_answer' ? 'no_answer' : 'fault');
    }));
    await ask(things);
    // Each finding has it read once more, and not again and again.
    for (let left = FINDINGS; this.#person === person;) {
      const found = left.filter(each => each.found(now(), was, thing => thing in read && !(thing in also)));
      if (found.length === 0) break;
      left = left.filter(each => !found.includes(each));
      await ask(found.flatMap(each => each.again(now())));
    }
    if (this.#person !== person) return 'signed_out';
    if (read.completion) this.#untold = false;
    for (const thing of Object.keys(read) as Thing[]) { this.#unread.delete(thing); this.#unsure.delete(thing); }
    for (const [thing, why] of failed) { this.#unread.delete(thing); this.#unread.set(thing, why); }
    const held = Object.fromEntries(Object.entries(now()).filter(([thing]) => !(moved && things.includes(thing as Thing) && failed.has(thing as Thing) && !(thing in read)))) as Held;
    const { photos } = held, { pictures } = this.#state;
    this.#show({ held, trouble: [...this.#unread.values()].at(-1) ?? null, pictures: photos ? new Map([...pictures].filter(([asset]) => photos.items.some(({ asset_id, state }) => asset_id === asset && state !== 'removal_pending'))) : pictures });
    // Each time that something is shown, a listener may have let somebody else in.
    return this.#person === person ? [...failed.values()].at(-1) ?? 'read' : 'signed_out';
  }
  /** A profile has one ID for good, so one with another ID is an answer that fits in its form and not in fact. A lower version is none: at worst the next change meets `stale_version`. */
  #another(thing: Thing | null, data: unknown): boolean { const { profile } = this.#state.held; return thing === 'profile' && !!profile && (data as OwnProfile).profile_id !== profile.profile_id; }
  #inTurn<Result>(person: object | null, work: (person: object) => Promise<Result>, left: Result): Promise<Result> {
    if (!person || this.#person !== person) return Promise.resolve(left);
    const run = this.#turn.then(() => this.#person === person ? work(person) : left);
    this.#turn = run.catch(() => undefined);
    return run;
  }

  // -- The waiting page --------------------------------------------------------------------------

  /** The waiting page is open, until what this returns is called. While it is in front, it asks the server again and again. */
  wait(): () => void {
    this.#waiting?.stop();
    // A page that opens before the one before it has closed starts its own two minutes.
    if (this.#state.long) this.#show({ long: false });
    const mine = this.#waiting = { since: this.#clock.now(), turn: 0, stop: () => undefined };
    this.#next();
    return () => { mine.stop(); if (this.#waiting === mine) { this.#waiting = null; this.#show({ long: false }); } };
  }
  /** The person asks, and is answered at once. */
  async askNow(): Promise<Reading> {
    this.#waiting?.stop();
    const read = await this.refresh();
    this.#next();
    return read;
  }
  #next(): void {
    const mine = this.#waiting;
    if (!mine) return;
    mine.stop();
    if (this.#clock.now() - mine.since >= LONG_MS && !this.#state.long) this.#show({ long: true });
    // Whoever was told of that may have closed the page, or let somebody else in.
    if (!this.#inFront || this.#waiting !== mine) return;
    mine.stop = this.#clock.after(WAITS_MS[mine.turn] ?? EVERY_MS, () => {
      mine.turn += 1;
      void this.#unasked(person => this.#whole(person, ['completion', 'photos', 'birth'], 'app'), () => this.#waiting === mine).then(() => { if (this.#waiting === mine) this.#next(); });
    });
  }

  // -- Saving ------------------------------------------------------------------------------------

  /** One change. While the same one is being saved, a second press gets the first one's outcome, unless something else of its kind was asked for since: the last word is the one that holds. `first` is `#send`'s. `person` is whoever asks for it, here and in each save below. */
  async save(change: Exclude<Change, { do: 'request_upload' }>, first?: () => Outcome | null, person = this.#person): Promise<Outcome> { return (await this.#send(person, change, first && (() => Promise.resolve(first())))).outcome; }

  /** `first` runs in the same turn, right before the change and before it goes out once more by itself, and can end it with an outcome of its own. Nothing else is joined to such a one. */
  #send(person: object | null, change: Change, first?: (person: object) => Promise<Outcome | null>): Promise<Done> {
    if (this.#person !== person) return Promise.resolve({ outcome: SIGNED_OUT });
    const text = textOf(change), slot = slotOf(change), last = this.#last.get(slot), shown = this.#state.held.age?.birth_date;
    if (last?.change === text && !first) return last.run;
    this.#show({ saving: [...this.#state.saving, change.do] });
    const run = this.#inTurn<Done>(person, async each => { const ended = await first?.(each); return ended ? { outcome: ended } : this.#saving(each, change, text, shown, first); }, { outcome: SIGNED_OUT }).finally(() => {
      if (this.#person !== person) return;
      if (this.#last.get(slot)?.run === run) this.#last.delete(slot);
      const { saving } = this.#state, at = saving.indexOf(change.do);
      this.#show({ saving: saving.filter((_, index) => index !== at) });
    });
    if (this.#person === person && !first) this.#last.set(slot, { change: text, run });
    return run;
  }

  /** `shown` is the birth date that was held at the press: null for none, and undefined where the age state was not held. */
  async #saving(person: object, change: Change, text: string, shown: string | null | undefined, first?: (person: object) => Promise<Outcome | null>): Promise<Done> {
    const rule = ruleFor(change), slot = slotOf(change), left = () => this.#person !== person, alone = change.do === 'birth_input' && (change.birth_date === undefined || change.birth_date === shown);
    // Made and sent in one step with this comparison, so that what is held is still that person's.
    const made = (): Command | Outcome => {
      if (left()) return SIGNED_OUT;
      const { held } = this.#state, sets = change.do === 'preferences' ? heldSets(held) : null;
      const way = change.do === 'preferences' && sets ? inTheWay({ ...sets, ...change.sets }, held) : [];
      return way.length > 0 ? { kind: 'in_the_way', sets: way } : { change: text, alone, intent: frozen(rule.intent(held, newKey(this.#clock.now()))) };
    };
    let command: Command | Outcome | undefined = this.#unanswered.get(slot);
    // No version protects the date, so it is read right before each save of the birth details that leaves it alone (D10).
    if (alone) {
      const read = await this.#read(person, ['age'], 'person');
      if (left()) return { outcome: SIGNED_OUT };
      if (read !== 'read') return { outcome: { kind: command?.change === text && command.unsure ? 'unknown' : 'unread' } };
      // Another one than the page showed, or the page had none to show: nothing is sent, and what goes with the date is read too, so that the person confirms all of it again.
      if (this.#state.held.age?.birth_date !== shown) {
        await this.#read(person, ['birth', 'limits', 'completion'], 'person', { moved: true });
        return { outcome: left() ? SIGNED_OUT : { kind: 'changed', gone: [] } };
      }
    }
    if (command?.change !== text || (command.alone && rule.old?.(command.intent, this.#state.held))) {
      this.#unanswered.delete(slot);
      const lacking = rule.needs.filter(thing => this.#state.held[thing] === undefined && !rule.without?.includes(thing));
      if (lacking.length > 0 && await this.#read(person, lacking, 'person') !== 'read') return { outcome: left() ? SIGNED_OUT : { kind: 'unread' } };
      command = made();
    }
    for (let again = false; ; again = true) {
      if ('kind' in command) return { outcome: command };
      this.#unanswered.set(slot, command);
      const answer = await this.#sessions.command(command.intent, 'person', person);
      if (left() || answer.kind === 'signed_out') return { outcome: SIGNED_OUT };
      // What came of it is not known, so the same command stays the one to send.
      if ((answer.kind === 'data' && (rule.fits?.(answer.data) === false || this.#another(rule.answers, answer.data))) || (answer.kind !== 'data' && (answer.kind !== 'refused' || answer.code === 'provider_unavailable'))) {
        this.#unanswered.set(slot, { ...command, unsure: true });
        for (const thing of [...(rule.answers ? [rule.answers] : rule.needs), ...rule.moves]) this.#unsure.add(thing);
        this.onSave(person, change.do, 'untold');
        if (left()) return { outcome: SIGNED_OUT };
        await this.#ask(person, rule);
        return { outcome: left() ? SIGNED_OUT : { kind: answer.kind === 'no_answer' ? 'unknown' : answer.kind === 'refused' ? 'unavailable' : 'fault' } };
      }
      // This one tells: nothing of it was done. Asked for again, it is the same command too.
      if (answer.kind === 'refused' && answer.code === 'policy_unresolved') return { outcome: { kind: 'unavailable' } };
      this.#unanswered.delete(slot);
      if (answer.kind === 'data') {
        this.onSave(person, change.do, 'taken');
        if (left()) return { outcome: SIGNED_OUT };
        await this.#read(person, rule.moves, 'person', { moved: true, also: rule.answers ? { [rule.answers]: answer.data } : {} });
        if (left()) return { outcome: SIGNED_OUT };
        // To a command that it knows the server answers with what is held now, and something may have moved that since, also back to what stood there before. The app cannot tell which, so that is news, always, and the page names it (D5).
        return stands(command.intent, answer.data) ? { outcome: SAVED, data: answer.data } : { outcome: { kind: 'changed', gone: [] } };
      }
      if (answer.code !== 'stale_version') return { outcome: await this.#refused(person, change, answer.code) };
      const before = rule.saw && JSON.stringify(rule.saw(this.#state.held));
      // At the age check the details are no part of what it is made from, and another date has moved them.
      const read = await this.#read(person, [...rule.needs, ...(change.do === 'adult_check' ? ['birth'] as const : []), 'catalog', 'completion'], 'person', { moved: true });
      if (left()) return { outcome: SIGNED_OUT };
      if (read !== 'read') return { outcome: { kind: 'unread' } };
      const { held } = this.#state;
      // Once by itself, with the version just read and a new key, and only where nothing that the person saw has changed.
      if (again || !rule.saw || JSON.stringify(rule.saw(held)) !== before) return { outcome: this.#newText(change, held) ? { kind: 'new_text' } : { kind: 'changed', gone: choicesGone(change, held) } };
      // What looked before the save looks at that reading too.
      const ended = await first?.(person);
      command = ended && !left() ? ended : made();
    }
  }
  /**
   * After an answer that does not tell what came of a change: where the change can move who sees the profile, which is
   * where it moves completion, the page says neither that others see it nor that they do not. The thing and completion
   * are read at once, and only that reading, or a later one of completion, says one of the two again (D3). So is what
   * else it moves of what says where the person is, or of what the next such change is made from: another date at the age
   * check has the birth details fall behind, and one among the details becomes the age state's. The running press is marked by it, so that it goes by its own answer and by no earlier one.
   */
  async #ask(person: object, { answers, needs, moves }: Rule): Promise<void> {
    if (!moves.includes('completion')) return;
    this.#untold = true;
    this.#show({ held: this.#state.held, way: { ...this.#seen.way, unclear: true } });
    await this.#read(person, [...(answers ? [answers] : needs), ...moves.filter(thing => (WHERE as readonly Thing[]).includes(thing) || needs.includes(thing))], 'app');
  }
  #newText(change: Change, { catalog }: Held): boolean {
    return (change.do === 'consent' || change.do === 'sensitive_consent') && change.decision === 'accepted' && catalog?.consents[change.do === 'consent' ? 'onboarding' : 'sensitive_profile'].policy_version !== change.policy_version;
  }

  /** What each other refusal of D5's table asks the app to read again, and what it then says. */
  async #refused(person: object, change: Change, code: string): Promise<Outcome> {
    // What says where the person is goes with it where it is not held, since the page goes by that.
    const was = this.#state.held.age, again = (...things: Thing[]) => this.#read(person, [...things, ...WHERE.filter(thing => this.#state.held[thing] === undefined)], 'person', { moved: true });
    const outcome = async (): Promise<Outcome> => {
      switch (code) {
        case 'invalid_request': return { kind: 'invalid', why: whatIsWrong(change, this.#state.held, this.#clock.now()) };
        case 'rate_limited':
          // The priorities have a limit of their own, by the day: their own read says when the next change is possible (AC3's brief, D9).
          if (change.do === 'priorities') { await again('priorities'); return { kind: 'limit', next: this.#state.held.priorities?.changes.next_change_at ?? null }; }
          // Where none is left for a birth detail, one was used elsewhere, and can have moved the date and what goes with it.
          await again('limits', ...(change.do === 'adult_check' || change.do === 'birth_input' ? ['age', 'birth', 'completion'] as const : []));
          return { kind: 'limit', next: change.do === 'profile_field' && change.field !== 'looking_for' ? this.#state.held.limits?.[change.field].next_change_at ?? null : null };
        case 'forbidden':
          // A date under 18 has also taken the pass, and made the birth details and the profile fall behind. A consent's present text stands in the catalog, whose version does not move with it.
          await again('age', 'consent', 'sensitive', 'catalog', 'completion', 'birth', 'limits', 'profile', 'area');
          return { kind: 'not_allowed', why: whyNotAllowed(change, was, this.#state.held, this.#clock.now()) };
        case 'state_conflict': case 'not_found':
          await again(...ruleFor(change).needs, 'completion');
          return { kind: 'conflict' };
        default: return { kind: 'fault' };
      }
    };
    const said = await outcome();
    return this.#person === person ? said : SIGNED_OUT;
  }

  // -- What a page saves with one press ----------------------------------------------------------

  /**
   * Several changes, one after another. The first that is not saved ends it, and what was saved before it stands: `told` hears of each.
   * Before each of them the app looks whether anything that the press changes was changed elsewhere since the press, or since the page
   * showed it, to something that is not asked for (D5): then nothing more goes out, since it would be written over unseen. Nor does anything of a page
   * that nobody asks for any more. What was not read again after the save
   * before is read first. What the press has saved, or found as it is asked for, is held as asked from then on.
   * `shows` are the answers that the page said to show as its button was pressed. A switch that is another by the time that a save goes out ends it too, so that nothing shows that the page called hidden (D12).
   */
  async #each(person: object | null, view: StepView, before: readonly Thing[], parts: readonly Part[], told?: Told, shows: readonly Field[] = []): Promise<Outcome> {
    const switched = () => (SWITCHES[view] ?? []).some(field => (this.#state.held.fields?.[field].shown ?? false) !== shows.includes(field));
    const { held } = this.#state, look = () => parts.map(({ saw }) => saw(this.#state.held).map(([now]) => JSON.stringify(now ?? null)));
    let was = before.every(thing => held[thing] !== undefined) ? look() : null;
    for (const [at, { saw, make }] of parts.entries()) {
      const read = await this.#reading(person, at === 0 ? before : before.filter(thing => this.#state.held[thing] === undefined));
      // What is held now is somebody else's, or nobody's.
      if (this.#person !== person) return SIGNED_OUT;
      if (read !== 'read') return { kind: 'unread' };
      const seen = was ??= look(), moved = (): Outcome | null => unasked(view, this.#seen) || unshown(view, this.#seen) || parts.some((part, each) => part.saw(this.#state.held).some(([now, asked], one) => ![seen[each]![one], JSON.stringify(asked)].includes(JSON.stringify(now ?? null)))) ? { kind: 'changed', gone: [] } : null, stops = moved();
      if (stops) return stops;
      const change = make(this.#state.held);
      if (change && 'kind' in change) return change;
      // Read just now, the list can lack a choice that the page still offered: nothing is sent for it (D5).
      const gone = change?.do === 'profile_field' ? choicesGone(change, this.#state.held) : [];
      if (gone.length > 0) return { kind: 'changed', gone };
      if (change) {
        // A reading that nobody asked for can come between, and the save would go by it: so it is looked at once more in the save's own turn.
        // So is whether it is still to be saved: what is held as asked by then, a consent above all, is not given once more.
        let sent = true; const { outcome } = await this.#send(person, change, () => Promise.resolve(moved() ?? (make(this.#state.held) === null ? (sent = false, SAVED) : switched() ? { kind: 'changed', gone: [] } : null)));
        if (outcome.kind !== 'saved') return outcome;
        if (sent) told?.(change);
      }
      seen[at] = saw(this.#state.held).map(([, asked]) => JSON.stringify(asked));
    }
    return this.#person === person ? SAVED : SIGNED_OUT;
  }
  /** Step 3: the profile, without words, then what they are looking for, which waited in the form since step 2, then gender (D11). What is saved already is not sent again. */
  saveAboutYou({ display_name, looking_for, gender, shows }: { display_name: string; looking_for: readonly string[]; gender: readonly string[]; shows?: readonly Field[] }, told?: Told, person = this.#person): Promise<Outcome> {
    return this.#each(person, 'about_you', ['profile', 'fields'], [{ saw: ({ profile }) => [[profile?.display_name, display_name]], make: ({ profile }) => profile?.display_name === display_name ? null : { do: 'profile', display_name } }, answer('looking_for', looking_for), answer('gender', gender)], told, shows);
  }
  /** Step 3's second page: the consent goes out only together with an answer, and before it. With none, nothing is sent (D11). `policy_version` is null for a page on which the person ticked nothing, since a consent was held: if that is gone by now, no other is given for them. A tick stands for the consent as it stood: one that was taken back since the press ends it (D12). */
  savePrivateAnswers({ policy_version, orientation, relationship_status, shows }: { policy_version: string | null; orientation?: readonly string[]; relationship_status?: readonly string[]; shows?: readonly Field[] }, told?: Told, person = this.#person): Promise<Outcome> {
    const answers = ([['orientation', orientation], ['relationship_status', relationship_status]] as const).flatMap(([field, value_ids]) => value_ids?.length ? [answer(field, value_ids)] : []);
    if (answers.length === 0) return Promise.resolve(SAVED);
    // What is held already is left out. The consent is not: whoever chose an answer beside a new text has accepted that text, also when no answer is left to send.
    return this.#each(person, 'private_questions', ['sensitive', 'catalog', 'fields'], [{ saw: ({ sensitive }) => policy_version === null ? [] : [[sensitive?.state === 'accepted' && sensitive.policy_version === policy_version ? 'given' : sensitive?.version, 'given']], make: held => privateConsentHolds(held) ? null : policy_version === null ? { kind: 'not_allowed', why: 'no_private_consent' } : { do: 'sensitive_consent', decision: 'accepted', policy_version } }, ...answers], told, shows);
  }
  /**
   * Step 4: the ages first, then the genders, so that an interruption leaves the step open. The other three sets are read
   * just before, and go back as they are (D11). It saves everyone only for a page that asks for everyone, as the one that
   * shows the ages alone does, while gender may not be narrowed. A narrower choice then stands in the way, as in any other save (D12).
   * `everyone` are other sets that stood in the way, and that the person has put back at everyone.
   */
  saveWhomToMeet({ minimum_age, maximum_age, genders, everyone = [] }: { minimum_age: number; maximum_age: number | null; genders: readonly string[]; everyone?: readonly Field[] }, told?: Told, person = this.#person): Promise<Outcome> {
    const sets = { ...Object.fromEntries(everyone.map(field => [field, [ALL]])), gender: genders } as Partial<Sets>;
    return this.#each(person, 'whom_to_meet', ['catalog', 'fields', 'sensitive', 'preferences', 'filters'], [
      { saw: ({ filters }) => [[filters && [filters.minimum_age, filters.maximum_age], [minimum_age, maximum_age]]], make: () => ({ do: 'filters', minimum_age, maximum_age }) },
      { saw: held => (Object.keys(sets) as Field[]).map(field => [anyOrder(heldSets(held)?.[field] ?? []), anyOrder(sets[field]!)]), make: () => ({ do: 'preferences', sets }) }], told);
  }

  /**
   * The sheet for another kind of connection (AC3's brief, D8). `shown` is what the sheet went by as it opened, or as it last told of a change elsewhere, and `ticks` the boxes
   * that are ticked now: the save goes by how each box stands against how it stood (`kindsPlan`). Where the "looking for" set goes with the answers one command does both,
   * and so it does where nobody may narrow. Where the set is their own, two go out: the set first and the answer last, and only the one that changes something.
   * **Right before each command, the answers and the set are read again.** If either is another by then than as the sheet showed it, and is not what the sheet asks for either,
   * it was changed elsewhere: nothing more goes out, and the outcome is `changed`. The sheet's own first save is no such change, so the next press sends what is left, and that alone.
   * What Glow holds as asked by then is not sent again. Another of the four sets that stands in the way ends it before anything goes out (D12), and so does a sheet on which nothing would stay chosen.
   */
  async saveKinds({ shown, ticks }: { shown: KindsShown; ticks: readonly string[] }, told?: Told, person = this.#person): Promise<KindsOutcome> {
    const plan = kindsPlan(shown, ticks), gone = () => this.#person !== person;
    const NEITHER = { set: false, answers: false }, ends = (outcome: Outcome): KindsOutcome => gone() ? { outcome: SIGNED_OUT, holds: NEITHER } : { outcome, holds: heldAs(kindsShown(this.#state.held), plan) };
    if (gone()) return ends(SIGNED_OUT);
    // At least one stays chosen (PP-5): such a sheet asks for nothing that Glow could hold.
    if (plan.none) return { outcome: { kind: 'invalid', why: 'none_chosen' }, holds: NEITHER };
    const moved = (): Outcome | null => { const now = kindsShown(this.#state.held), changed = now && changedElsewhere(now, shown, plan); return !now ? { kind: 'unread' } : changed ? { kind: 'changed', gone: changed } : null; };
    /** The change that is still to be saved of one of the two, or null where Glow holds it as asked. */
    const make = (part: 'set' | 'answers'): Exclude<Change, { do: 'request_upload' }> | null => {
      const now = kindsShown(this.#state.held)!;
      return part === 'set' ? sameSet(now.set, plan.set) ? null : { do: 'preferences', sets: { looking_for: plan.set } } : heldAs(now, plan).answers ? null : { do: 'profile_field', field: 'looking_for', value_ids: plan.answers };
    };
    // Where the set is their own, it goes first and the answer last. Where it goes with the answers, or nobody may narrow, the answer alone goes out.
    let read = false;
    for (const part of shown.narrowable && !shown.follows ? ['set', 'answers'] as const : ['answers'] as const) {
      // Both are read right before each command: at the start of the press, and again once this press has sent something. A press that finds nothing to send has made sure of it by then (AC2's D5).
      if (!read) {
        const reading = await this.#reading(person, ['fields', 'preferences', 'start', ...(['catalog', 'sensitive'] as const).filter(thing => this.#state.held[thing] === undefined)]);
        if (gone()) return ends(SIGNED_OUT);
        if (reading !== 'read') return ends({ kind: 'unread' });
        read = true;
      }
      const stops = moved();
      if (stops) return ends(stops);
      // An answer that Glow no longer offers, among those that the answers would then be, has every save of them refused: it is named before anything goes out, the set too (D5).
      const answers = make('answers'), lost = answers ? choicesGone(answers, this.#state.held) : [];
      if (lost.length > 0) return ends({ kind: 'changed', gone: lost });
      const change = make(part);
      if (!change) continue;
      // A reading that nobody asked for can come between: so it is looked at once more in the save's own turn, and whether it is still to be saved.
      let sent = true; const { outcome } = await this.#send(person, change, () => Promise.resolve(moved() ?? (make(part) === null ? (sent = false, SAVED) : null)));
      if (outcome.kind !== 'saved') return ends(outcome);
      if (sent) told?.(change);
      read = false;
    }
    return ends(SAVED);
  }

  // -- Photos ------------------------------------------------------------------------------------

  /**
   * One chosen photo. Its bytes are read and checked before a grant is asked for, since that lasts a minute.
   * `instead` is one that did not finish or was not approved, and is removed first (D8). While it is on its way, a second press is the same photo.
   */
  addPhoto(selection: MediaSelection, instead?: string, person = this.#person): Promise<Outcome> {
    if (this.#person !== person) return Promise.resolve(SIGNED_OUT);
    const { selectionId } = selection, same = this.#adding.get(selectionId);
    if (same) return same;
    const run = this.#photo(person, selection, instead).finally(() => { if (this.#adding.get(selectionId) === run) this.#adding.delete(selectionId); });
    if (this.#person === person) this.#adding.set(selectionId, run);
    return run;
  }
  async #photo(person: object | null, selection: MediaSelection, instead: string | undefined): Promise<Outcome> {
    let bytes: Uint8Array<ArrayBuffer>;
    try { inspectSelection(selection); bytes = Uint8Array.from(selection.bytes); } catch { return { kind: 'invalid', why: 'photo' }; }
    const left = () => this.#person !== person;
    if (instead !== undefined) {
      // In one turn, so that nothing comes between: the removal goes by the version of the photo that was just seen not to have arrived.
      const { outcome: removed } = await this.#send(person, { do: 'remove', asset_id: instead }, async each => {
        const read = await this.#read(each, ['photos'], 'person');
        if (left()) return SIGNED_OUT;
        if (read !== 'read') return { kind: 'unread' };
        const state = this.#photoState(instead);
        if (state === null) return SAVED;
        // While its own upload is on its way, it has not failed to finish.
        return (state === 'upload_pending' || state === 'rejected') && !this.#state.uploading.includes(instead) ? null : { kind: 'kept', asset_id: instead };
      });
      if (left()) return SIGNED_OUT;
      if (removed.kind !== 'saved') return removed;
    }
    const ask = () => this.#send(person, { do: 'request_upload', selection: selection.selectionId });
    let { outcome, data } = await ask();
    // A grant asked for again after its answer was lost is the first one, whose photo can have been removed since. Then a new one is asked for, once.
    if (!left() && outcome.kind === 'saved' && this.#photoState((data as MediaUploadGrant).asset_id) === null) ({ outcome, data } = await ask());
    // A grant that came for somebody who has gone is used by nobody.
    if (left()) return SIGNED_OUT;
    if (outcome.kind !== 'saved') return outcome;
    const grant = data as MediaUploadGrant, { asset_id } = grant;
    this.#show({ uploading: [...this.#state.uploading, asset_id], pictures: new Map([...this.#state.pictures, [asset_id, bytes]]) });
    if (left()) return SIGNED_OUT;
    const sent = await this.#upload(grant, bytes);
    if (left()) return SIGNED_OUT;
    // Whatever the store said, the server's own word decides: a photo may have arrived all the same, or be gone.
    const state = await this.#inTurn(person, async each => { await this.#read(each, ['photos', 'completion'], 'person', { moved: true }); return this.#photoState(asset_id); }, undefined);
    if (left()) return SIGNED_OUT;
    this.#show({ uploading: this.#state.uploading.filter(asset => asset !== asset_id) });
    switch (state) {
      case undefined: return { kind: 'not_known', asset_id };
      case null: return { kind: 'removed', asset_id };
      // The store has it, and the server was not told yet: only the real store can bring this (P11).
      case 'upload_pending': return { kind: sent === 'sent' ? 'not_known' : 'unfinished', asset_id };
      case 'rejected': return { kind: 'not_approved', asset_id };
      default: return SAVED;
    }
  }
  /** What the photos that are held say of one: null for one that is gone or being removed, and undefined where they were not read. */
  #photoState(asset: string): Exclude<MediaLifecycle['state'], 'removal_pending' | 'removed'> | null | undefined {
    const { photos } = this.#state.held, state = photos?.items.find(({ asset_id }) => asset_id === asset)?.state;
    return photos && (state === undefined || state === 'removal_pending' || state === 'removed' ? null : state);
  }
}

/** One field of a press. Before the profile there are no fields, and then the server gives an empty list for each that has no answer: the two are one. */
const answer = (field: Field, value_ids: readonly string[]): Part => ({ saw: ({ fields }) => [[fields?.[field].value_ids ?? [], value_ids]], make: ({ fields }) => JSON.stringify(fields?.[field].value_ids) === JSON.stringify(value_ids) ? null : { do: 'profile_field', field, value_ids } });
/** A command never changes once it is made, so that a repeat is the same bytes. */
function frozen<Value>(value: Value): Value {
  if (typeof value === 'object' && value !== null) { Object.freeze(value); Object.values(value).forEach(frozen); }
  return value;
}
