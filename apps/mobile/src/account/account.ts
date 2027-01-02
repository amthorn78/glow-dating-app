import type { GlowApi } from '../api/glow-api.ts';
import type { Clock } from '../api/transport.ts';
import { noticeForCodes, type NoticeKey } from './copy.ts';
import type { Sessions } from './sessions.ts';
import { CODE_NAME, readCode, writeCode, type CodeEntry, type Vault } from './vault.ts';

/** Where the person is. Each step has one screen, and nothing but the step opens one (`routes.ts`). */
export type Step =
  | 'opening' // secure storage or the server has not answered yet
  | 'unread' // secure storage did not answer: neither signed in nor signed out
  | 'unreachable' // a session is kept, and the server has not said that it is good
  | 'signed_in' // the server's own answer, and never without it
  | 'signed_out'
  | 'verify' | 'verify_again'
  | 'recover' | 'recover_code' | 'recover_password';
export type Doing = 'reaching' | 'signing_up' | 'signing_in' | 'confirming' | 'asking' | 'checking' | 'saving';
/** What the screens read. It never holds a token, a password or a code. */
export type AccountState = Readonly<{
  step: Step;
  doing: Doing | null;
  /** `id` tells one notice from the same words said again. */
  notice: Readonly<{ key: NoticeKey; id: number }> | null;
  /** The address typed last, in memory alone, for the steps that ask for it again. A sign-out that the person asks for empties it. */
  address: string;
  leaving: 'waiting' | 'unsaved' | null;
  /** Whether the sign-in will outlive the app. */
  kept: boolean;
  /** Which of the two pages before an account is open. Only a start of the app with no session and no code waiting opens them, and once they are passed nothing in this run does (AC2's brief, D14). */
  welcome: 'welcome' | 'how_it_works' | null;
}>;

/**
 * What the account tells the stores of whoever is signed in: that the server has said that the session is good, that the app is in front, that it has
 * just come back there, and that it is away. `createClient` hands each on to every store (AC3's brief, D4).
 */
export type Told = Readonly<{ opened(): Promise<void>; here(): void; front(): Promise<void>; away(): void }>;

/** The server sends an address one message to confirm it in ten seconds. */
const MAIL_GAP_MS = 10_000;

/** The account journey: what the person does, what the server answers and what the screens then say. */
export class Account {
  readonly #api: GlowApi;
  readonly #sessions: Sessions;
  readonly #vault: Vault;
  readonly #clock: Clock;
  readonly #member: Told;
  readonly #listeners = new Set<() => void>();
  #state: AccountState = { step: 'opening', doing: null, notice: null, address: '', leaving: null, kept: false, welcome: null };
  /** The step that waits for a mailed code. Its entry goes when the step is done, given up or over. */
  #code: CodeEntry | null = null;
  /** The code that was found right, held until the new password goes with it: the server asks for it again. */
  #checked: string | null = null;
  #mailed: { address: string; at: number } | null = null;
  #notices = 0;
  #running: object | null = null;
  #started = false;
  /** Whether account entry opens on "Sign in": after an unread entry that was passed, or recovery that was left, somebody has most likely an account. Leaving a sign-up sets it back. */
  known = false;

  constructor({ api, sessions, vault, clock, member }: { api: GlowApi; sessions: Sessions; vault: Vault; clock: Clock; member: Told }) {
    this.#api = api; this.#sessions = sessions; this.#vault = vault; this.#clock = clock; this.#member = member;
    sessions.onChanged = () => this.#show({});
    sessions.onEnded = () => this.#show({ step: 'signed_out', notice: 'sign_in_again' });
  }

  subscribe = (listener: () => void) => { this.#listeners.add(listener); return () => { this.#listeners.delete(listener); }; };
  getSnapshot = () => this.#state;

  #show({ notice, ...changed }: Partial<Omit<AccountState, 'notice'>> & { notice?: NoticeKey | null }): void {
    this.#state = { ...this.#state, ...(changed.step && { welcome: null }), ...changed, ...(notice !== undefined && { notice: notice && { key: notice, id: ++this.#notices } }), leaving: this.#sessions.leaving, kept: this.#sessions.kept };
    // As in the member's store: one that throws stops neither a sign-out nor the listeners after it. Its error is raised by itself.
    for (const listener of this.#listeners) try { listener(); } catch (error) { queueMicrotask(() => { throw error; }); }
  }
  /** One thing at a time: a second press while one runs does nothing. */
  async #run(doing: Doing, work: () => Promise<void>): Promise<void> {
    if (this.#state.doing) return;
    const run = this.#running = {};
    this.#show({ doing, notice: null });
    // A sign-out lets go of the work it interrupts, which may wait for the server for a long time.
    try { await work(); } finally { if (this.#running === run) this.#show({ doing: null }); }
  }

  // -- The app opens, and comes to the front ------------------------------------------------

  async start(): Promise<void> {
    if (this.#started) return;
    this.#started = true;
    await this.#open();
  }

  /** The app is in front again: what secure storage or the server did not answer is tried again. */
  async front(): Promise<void> {
    this.#member.here();
    if (!this.#started) return;
    await this.#sessions.wake();
    if (['signed_out', 'signed_in'].includes(this.#state.step) && !this.#state.doing) {
      // An entry that could not be read when the person chose to sign in anew. Beside a new sign-in it is ended.
      await this.#sessions.load();
      if (this.#state.step === 'signed_out' && this.#sessions.open) await this.#open();
    } else if (this.#state.step === 'unread') await this.#open();
    else if (this.#state.step === 'unreachable') await this.#run('reaching', () => this.#check('app'));
    await this.#sessions.finish();
    await this.#member.front();
  }
  /** The app is no longer in front, so nothing is asked for by itself. */
  away(): void { this.#member.away(); }

  /** The person asks for what the app could not do before. */
  async tryAgain(): Promise<void> {
    if (this.#state.step === 'unread') await this.#open();
    else if (this.#state.step === 'unreachable') await this.#run('reaching', () => this.#check('person'));
  }

  #open(): Promise<void> {
    return this.#run('reaching', async () => {
      const all = await this.#sessions.load(), code = await this.#readCode();
      // A read that failed is not an empty store.
      if (!all || code === 'failed') this.#show({ step: 'unread', notice: 'unread' });
      else if (this.#sessions.open) { await this.#dropCode(); await this.#check('app'); }
      else if (code) this.#show({ step: code.step === 'verify' ? 'verify' : 'recover_code' });
      else this.#show({ step: 'signed_out', welcome: 'welcome' });
      void this.#sessions.finish();
    });
  }
  async #readCode(): Promise<CodeEntry | null | 'failed'> {
    if (this.#vault.known(CODE_NAME)) return this.#code;
    const read = await this.#vault.read(CODE_NAME);
    if (read === 'failed') return 'failed';
    this.#code = read.value === null ? null : readCode(read.value);
    if (!this.#code && read.value !== null) await this.#vault.keep(CODE_NAME, null);
    return this.#code;
  }

  /** Only the server's own answer about the account opens the signed-in screen. */
  async #check(by: 'app' | 'person'): Promise<void> {
    const run = this.#running, answer = await this.#sessions.ask('access', by);
    // A sign-out or the server's refusal has already said so. A sign-out can also come after the answer, so it is asked once more whether that session is still there.
    if (answer.kind === 'signed_out' || this.#running !== run || !this.#sessions.open) return;
    if (answer.kind === 'data' && answer.data.state === 'active' && answer.data.session_state === 'valid') { this.#show({ step: 'signed_in', notice: null }); void this.#member.opened(); }
    else this.#show({ step: 'unreachable', notice: answer.kind === 'no_answer' ? 'cannot_reach' : 'cannot_open' });
  }

  // -- Before an account -----------------------------------------------------------------------

  /** From the welcome to how it works. */
  getStarted(): void { if (this.#state.welcome === 'welcome') this.#show({ welcome: 'how_it_works' }); }
  /** Past both, to account entry. */
  enter(to: 'create' | 'sign_in'): void { if (this.#state.welcome) { this.known = to === 'sign_in'; this.#show({ welcome: null }); } }

  // -- Sign-up, sign-in and the code that confirms the address ------------------------------

  signUp(email: string, password: string): Promise<void> {
    return this.#withDetails('signing_up', email, password, async address => {
      const answer = await this.#api.signUp(address, password);
      if (answer.kind === 'code_sent') await this.#codeSent('verify', answer.token, address);
      else this.#say(answer);
    });
  }

  /** Also how a new code comes: the server sends no other while one is pending. */
  signIn(email: string, password: string): Promise<void> {
    return this.#withDetails('signing_in', email, password, async address => {
      const again = this.#state.step === 'verify_again', since = this.#clock.now();
      const answer = await this.#api.signIn(address, password);
      if (answer.kind === 'signed_in') await this.#signedIn(answer.pair, since);
      else if (answer.kind === 'code_sent') { await this.#codeSent('verify', answer.token, address); if (again) this.#show({ notice: 'new_code' }); }
      // A right password can meet this answer too, so it is the words of any refused sign-in.
      else if (answer.kind === 'signed_out') this.#show({ notice: 'not_signed_in' });
      else this.#say(answer);
    });
  }

  async #withDetails(doing: Doing, email: string, password: string, work: (address: string) => Promise<void>): Promise<void> {
    const address = email.trim();
    await this.#run(doing, async () => {
      this.#show({ address });
      if (!address) this.#show({ notice: 'address_missing' });
      else if (!password) this.#show({ notice: 'password_missing' });
      else await work(address);
    });
  }

  confirm(typed: string): Promise<void> {
    return this.#withCode('confirming', typed, 'verify', async (code, token) => {
      const since = this.#clock.now(), answer = await this.#api.confirmAddress(code, token);
      if (answer.kind === 'signed_in') await this.#signedIn(answer.pair, since);
      else if (answer.kind === 'over' || answer.kind === 'signed_out') { await this.#dropCode(); this.#show({ step: 'verify_again', notice: 'code_over' }); }
      // The server can have spent the code before it failed.
      else if (answer.kind === 'fault') this.#show({ notice: 'code_unsure' });
      else this.#say(answer);
    });
  }
  /** To the form that asks for a new code, and back to the code while it is still waited for. */
  askAgain(): void { if (this.#state.step === 'verify' && !this.#state.doing) this.#show({ step: 'verify_again', notice: null }); }
  haveCode(): void { if (this.#state.step === 'verify_again' && this.#code && !this.#state.doing) this.#show({ step: 'verify', notice: null }); }
  /** Whether the code asked for before can still be entered. */
  get waitsForCode(): boolean { return this.#code !== null; }

  // -- Recovery ------------------------------------------------------------------------------

  recover(typed = ''): void { if (this.#state.step === 'signed_out' && !this.#state.doing) this.#show({ step: 'recover', notice: null, address: typed.trim() || this.#state.address }); }

  askRecovery(email: string): Promise<void> {
    const address = email.trim();
    return this.#run('asking', async () => {
      this.#show({ address });
      if (!address) { this.#show({ notice: 'address_missing' }); return; }
      const answer = await this.#api.askRecovery(address);
      if (answer.kind === 'code_sent') await this.#codeSent('recover', answer.token, address);
      else this.#say(answer);
    });
  }
  checkCode(typed: string): Promise<void> {
    return this.#withCode('checking', typed, 'recover', async (code, token) => {
      const answer = await this.#api.checkRecovery(code, token);
      if (answer.kind === 'code_right') { this.#checked = code; this.#show({ step: 'recover_password' }); }
      else if (answer.kind === 'over') await this.#recoveryOver('code_over_recovery');
      else this.#say(answer);
    });
  }
  savePassword(password: string): Promise<void> {
    return this.#run('saving', async () => {
      const code = this.#checked, entry = this.#code;
      if (!password) { this.#show({ notice: 'password_missing' }); return; }
      if (!code || !entry) { this.#show({ step: 'recover' }); return; }
      const answer = await this.#api.savePassword(code, password, entry.token);
      if (answer.kind === 'signed_out') { await this.#dropCode(); this.#show({ step: 'signed_out', notice: 'password_saved' }); }
      // With no answer the password can have been saved, and then the next try finds the step over.
      else if (answer.kind === 'over') await this.#recoveryOver('password_late');
      else if (answer.kind === 'no_answer' || answer.kind === 'fault') this.#show({ notice: 'password_unsure' });
      else {
        this.#say(answer);
        if (this.#state.notice?.key === 'code_wrong') this.#show({ step: 'recover_code' });
      }
    });
  }
  async #recoveryOver(notice: NoticeKey): Promise<void> { await this.#dropCode(); this.#show({ step: 'recover', notice }); }

  /** From the code back to the address: in recovery a new code comes by asking again. */
  async recoverAgain(): Promise<void> {
    if (this.#state.step !== 'recover_code' || this.#state.doing) return;
    this.#show({ step: 'recover', notice: null });
    await this.#dropCode();
  }

  // -- Leaving -------------------------------------------------------------------------------

  /** Back to account entry from any step before a sign-in. A code that was asked for is given up. */
  async leave(): Promise<void> {
    if (this.#state.doing || !['verify', 'verify_again', 'recover', 'recover_code', 'recover_password'].includes(this.#state.step)) return;
    this.known = this.#state.step.startsWith('recover');
    this.#show({ step: 'signed_out', notice: null });
    await this.#dropCode();
  }
  /** Android's own back button. False where it has no step to go back to, and then it leaves the app as ever. */
  back(): boolean {
    if (this.#state.welcome === 'how_it_works') { this.#show({ welcome: 'welcome' }); return true; }
    if (['opening', 'unread', 'unreachable', 'signed_in', 'signed_out'].includes(this.#state.step)) return false;
    if (this.#state.step === 'verify_again' && this.#code) this.haveCode(); else void this.leave();
    return true;
  }
  /** From an entry that could not be read: the person signs in anew, and what is there is ended once it can be read. */
  signInInstead(): void { if (this.#state.step === 'unread' && !this.#state.doing) { this.known = true; this.#show({ step: 'signed_out', notice: null }); } }

  /** Every private screen closes before anything is stored or sent. */
  async signOut(): Promise<void> {
    if (!this.#sessions.open) return;
    this.#running = null;
    this.#show({ step: 'signed_out', doing: null, notice: 'signed_out', address: '' });
    await this.#sessions.signOut();
  }

  // -- What the answers do -------------------------------------------------------------------

  async #signedIn(pair: Parameters<Sessions['begin']>[0], since: number): Promise<void> {
    // The address is confirmed, so no message about it is sent again, and no limit is one of messages.
    this.#mailed = null;
    await this.#sessions.begin(pair, since);
    // In this order, so that a stop between the two leaves a sign-in and never neither.
    await this.#dropCode();
    this.#show({ step: 'opening' });
    await this.#check('person');
  }
  async #codeSent(step: CodeEntry['step'], token: string, address: string): Promise<void> {
    this.#code = { step, token }; this.#checked = null;
    if (step === 'verify') this.#mailed = { address, at: this.#clock.now() };
    await this.#vault.keep(CODE_NAME, writeCode(this.#code));
    this.#show({ step: step === 'verify' ? 'verify' : 'recover_code', notice: null });
  }
  async #dropCode(): Promise<void> {
    this.#code = null; this.#checked = null;
    await this.#vault.keep(CODE_NAME, null);
  }
  async #withCode(doing: Doing, typed: string, step: CodeEntry['step'], work: (code: string, token: string) => Promise<void>): Promise<void> {
    const code = typed.replace(/\s+/g, '');
    await this.#run(doing, async () => {
      const entry = this.#code;
      if (!code) this.#show({ notice: 'code_missing' });
      // It goes into a header, and no code of Glow's has another form.
      else if (!/^[A-Za-z0-9-]{1,32}$/.test(code)) this.#show({ notice: 'code_wrong' });
      else if (entry?.step === step) await work(code, entry.token);
    });
  }
  /** What every step says alike. */
  #say(answer: { kind: 'refused'; codes: readonly string[] } | { kind: 'limited' } | { kind: 'fault' } | { kind: 'no_answer' }): void {
    const notice = answer.kind === 'limited' ? 'wait' : answer.kind === 'refused' ? noticeForCodes(answer.codes) : answer.kind;
    const since = this.#mailed && this.#mailed.address.toLowerCase() === this.#state.address.toLowerCase() ? this.#clock.now() - this.#mailed.at : Infinity;
    this.#show({ notice: notice === 'wait' && since >= 0 && since < MAIL_GAP_MS ? 'wait_a_moment' : notice });
  }
}
