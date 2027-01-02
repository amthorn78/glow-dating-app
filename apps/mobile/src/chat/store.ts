import type { ConversationMessage, ConversationSummary, MessageIntent, MessagePage, OwnMatch, UnmatchIntent } from '../contracts/generated/gapp-api-v1.ts';
import { ChatFailure, type By, type ChatClient, type ChatFailureCode } from './client.ts';

/** Point d: an open conversation asks for newer messages every 3 seconds while the app is in the foreground. */
export const CONVERSATION_POLL_MS = 3_000;
/** Point d: the conversation list is read when shown, and every 30 seconds while it stays shown. */
export const CONVERSATION_LIST_POLL_MS = 30_000;
/** Messages per page request; the contract allows 1 to 50. */
export const CONVERSATION_PAGE_LIMIT = 20;
/** The most that a list holds (`glow_chat/route_reads.py`): one that is full can leave a conversation out that still stands. */
export const LIST_BOUND = 200;

export type ChatTimers = Readonly<{ setInterval: (callback: () => void, milliseconds: number) => unknown; clearInterval: (handle: unknown) => void }>;
/** The app's own foreground state (React Native's `AppState`): only `active` is the foreground. */
export type AppActivity = Readonly<{ current: () => string | null; subscribe: (listener: (state: string) => void) => () => void }>;
/** Glow's own match projections: a signal when they may have changed, and the version a send is authorized at. */
export type ChatAuthority = Readonly<{ subscribe: (listener: () => void) => () => void; contactVersion: (matchId: string) => number | null }>;
/**
 * Who is there: a key that is another one for each person and each sign-in, whether anybody may hold anything by it, and word of each change.
 * The samples' composition has it from their own made-up account, and the server's from the sessions (AC3's brief, D4 and D11).
 */
export type ChatOwner = Readonly<{ key: () => unknown; present: () => boolean; subscribe: (listener: () => void) => () => void }>;
export const systemTimers: ChatTimers = Object.freeze({
  setInterval: (callback: () => void, milliseconds: number) => setInterval(callback, milliseconds),
  clearInterval: (handle: unknown) => clearInterval(handle as ReturnType<typeof setInterval>),
});

export type ChatState = Readonly<{
  list: Readonly<{ status: 'idle' | 'loading' | 'ready' | 'error'; conversations: readonly ConversationSummary[]; error: ChatFailureCode | null }>;
  /** The member's matches, each with its conversation, in the server's order (D10): on Glow's own routes alone. */
  matches: readonly OwnMatch[];
  /** An unread message, or an open match in which nobody has written and which the list has not shown in this run of the app (D10). */
  dot: boolean;
  selectedMatchId: string | null;
  conversation: Readonly<{ status: 'idle' | 'loading' | 'ready' | 'error' | 'revoked'; messages: readonly ConversationMessage[];
    hasOlder: boolean; older: 'idle' | 'loading' | 'error'; error: ChatFailureCode | null;
    /** It can only be read: its history stays, and nothing can be written in (D11). */ readOnly: boolean }>;
  draft: string;
  /** What was typed, as text beside the field, where the conversation can only be read by now or is gone: until its page is left (D11). */
  kept: string | null;
  /** The words of each message of which the app cannot tell whether Glow has it, in their order, as text until the page is left (D11; DM-160). Nothing sends them again. */
  unsure: readonly string[];
  send: Readonly<{ status: 'idle' | 'pending' | 'sent' | 'error'; error: ChatFailureCode | null; canRetry: boolean }>;
  /** What became of an unmatch of the open conversation. `unknown`: no answer came, and the same button sends the same command. `done`: Glow has ended it. */
  unmatch: Readonly<{ status: 'idle' | 'pending' | 'unknown' | 'error' | 'done'; error: ChatFailureCode | null }>;
}>;
type Submission = Readonly<{ intent: MessageIntent }>;
/** What is typed in one conversation, and its message that had no answer: each conversation keeps its own (D4). */
type Composer = { draft: string; send: ChatState['send']; sending: Submission | null; retryable: Submission | null };
type Options = Readonly<{
  owner: ChatOwner; client: ChatClient; activity: AppActivity; timers?: ChatTimers;
  /** The samples' own: the older list, and the version that a message carries. Null on Glow's own routes, where the list is the member's matches and the version is the match's own. */
  authority: ChatAuthority | null;
  /** How often the matches are read while their list is not shown, for the dot: only on Glow's own routes (D4). */
  elsewhereMs?: number;
}>;

const emptyList: ChatState['list'] = Object.freeze({ status: 'idle', conversations: [], error: null });
const emptyConversation: ChatState['conversation'] = Object.freeze({ status: 'idle', messages: [], hasOlder: false, older: 'idle', error: null, readOnly: false });
const idleSend: ChatState['send'] = Object.freeze({ status: 'idle', error: null, canRetry: false });
const idleUnmatch: ChatState['unmatch'] = Object.freeze({ status: 'idle', error: null });
const noMatches: readonly OwnMatch[] = Object.freeze([]);
const codeOf = (error: unknown): ChatFailureCode => error instanceof ChatFailure ? error.code : 'invalid_response';
const ends = (code: ChatFailureCode) => code === 'unavailable' || code === 'signed_out';
const isAccepted = (message: ConversationMessage) => message.author === 'other' || message.delivery === 'accepted';
const sameSummary = (a: ConversationSummary | undefined, b: ConversationSummary | undefined) => a === b || (a !== undefined && b !== undefined
  && a.state === b.state && a.unread_count === b.unread_count && a.latest?.submission_id === b.latest?.submission_id && a.latest?.at === b.latest?.at);
const summaryOf = ({ match_id, state, unread_count, latest }: OwnMatch): ConversationSummary => Object.freeze({ kind: 'conversation', match_id, state, unread_count, latest });
let keySerial = 0;
const newKey = (kind: string) => `${kind}:${(++keySerial).toString(36)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

/**
 * The chat screens' presentation state (P06.2 Stage C2; AC3's brief, D4, D10 and D11). Every result comes through the
 * client boundary; nothing here authorizes anything. It runs on Glow's own routes, and until AC3-E on the samples too: what
 * differs between the two is given to it (`ChatOwner`, `ChatAuthority`, and which list the client reads).
 *
 * - **Whose it is.** Everything goes the moment that the owner does: the lists, the open conversation, what is typed in
 *   each conversation, a message that had no answer, and what the list has shown. A response to a request made before that
 *   changes nothing.
 * - **Keys and order.** Messages are keyed on `submission_id`, never on `at`, and shown in
 *   the order the pages give: accepted messages, then the member's own unsent ones from the
 *   newest page. Newer messages come with the page's opaque `newer_cursor` and older ones
 *   with `older_cursor`; no position is computed from `at` or from a cursor.
 * - **Polling** (point d; D4). Only while the app is in the foreground: the open conversation every
 *   `CONVERSATION_POLL_MS` while it is shown, the list when shown and every `CONVERSATION_LIST_POLL_MS`, and on
 *   Glow's own routes every `elsewhereMs` while somebody listens and the list is not shown, for the dot. One read of
 *   each kind at a time, and each as the app's own (`by`), so that it lifts no stop of the sessions'. Leaving a screen or
 *   the foreground stops it; returning resumes it with one read. Nothing is requested in the background (DM-22 7.2).
 * - **The read cursor** (point e; CX8, DM-23 2.1 to 2.3) moves forward only, to the newest
 *   accepted message the screen has reported inside the conversation's visible area while the
 *   conversation was shown and the app was in the foreground. A page arriving never moves it.
 *   The store knows the server's position only while `lastRead` is among the loaded accepted
 *   messages; otherwise the loaded window alone cannot hold a move back (CX10, F1; DM-25 3.1
 *   and 3.2, DM-27 1.1).
 * - **Replacing the window** (CX12, DM-28 1.1 and 1.2). A read of the newest page alone replaces
 *   the loaded window and advances `windowEpoch`; with an older cursor held, that is the reload
 *   after a `stale` answer. Every older page outstanding then, asked before the `stale` answer or
 *   after it, is invalidated: its response, success or failure, changes nothing and starts
 *   nothing, and the older-page state is `idle` once the replacement is merged. A refusal that
 *   ends access still revokes, unless the conversation's epoch has moved on.
 * - **The end of a conversation.** A refused reading of its history ends it at once, in Glow's revoked state, and so does a
 *   whole list that leaves it out (the P11 plan's finding 3): its history, cursors and any pending send go. Every request
 *   outstanding then is invalidated: its response, success or failure, changes nothing and starts nothing (CX9, DM-24 1.1
 *   to 1.3). After an end the notice stands, with nothing to write in, also while a later read is on its way: only Glow's
 *   answer that the conversation can be read takes it away (C2C2-X1).
 * - **A refused message does not end the conversation by itself** (D11; DM-99): the same refusal comes for one that has
 *   become read-only, for one that has ended, and for an older version of the match. The store reads the list, by a read
 *   made after the refusal, and goes by it: open, read-only or gone.
 * - **Read-only** (D11): the list says so. The history stays, and nothing can be written or sent.
 * - **What was typed** stays in its conversation's field while that is open, whichever conversation is shown. Where the
 *   conversation can only be read by then, or is gone, it stands as text beside the field (`kept`) until the page is left,
 *   and then goes. In every snapshot it stands once.
 * - **Whether Glow has it cannot be told** (`unsure`; D11, DM-160) of a message whose repeat is refused, and of one that is on its way or had
 *   no answer as the conversation can only be read from then on, as it ends, or as another message is sent in its place. Its words stand as
 *   text until the page is left. They never go back into the field, and nothing calls it not sent: only a first attempt's refusal is certain.
 * - **Sends** reuse the same intent, so the same idempotency key and payload, on retry. A final
 *   refusal of a first attempt restores the draft, if no new one has been started. **An unmatch** carries the match's version, and after no
 *   answer the same press is the same command; the conversation ends here once Glow has said so.
 */
export class ChatStore {
  private state: ChatState = Object.freeze({ list: emptyList, matches: noMatches, dot: false, selectedMatchId: null, conversation: emptyConversation, draft: '', kept: null, unsure: [], send: idleSend, unmatch: idleUnmatch });
  private readonly listeners = new Set<() => void>();
  private readonly owner: ChatOwner;
  private readonly authority: ChatAuthority | null;
  private readonly client: ChatClient;
  private readonly timers: ChatTimers;
  private readonly elsewhereMs: number | null;
  private ownerKey: unknown;
  /** Advanced by another owner and by each revocation: a list read made before either is never used (DM-24 1.1). */
  private listEpoch = 0;
  /** Advanced by another conversation, another owner and each revocation: a response to an earlier request is never used. */
  private conversationEpoch = 0;
  /** Advanced by each replacement of the loaded window: an older page asked from an earlier window is never merged (CX12, DM-28 1.1). */
  private windowEpoch = 0;
  private accepted: readonly ConversationMessage[] = [];
  private unsent: readonly ConversationMessage[] = [];
  private olderCursor: string | null = null;
  private newerCursor: string | null = null;
  private lastRead: string | null = null;
  /** The messages the shown screen last reported inside its visible area (`viewed`). */
  private visible: readonly string[] = [];
  /** The newest accepted message that has been in view while shown and in the foreground. */
  private seen: string | null = null;
  /** A cursor command failed without ending access: it is tried again after the next read. */
  private cursorRetry = false;
  private listShown = false;
  private conversationShown = false;
  private foreground: boolean;
  private revalidate = false;
  private listTimer: unknown = null;
  private listEvery: number | null = null;
  private conversationTimer: unknown = null;
  private listInFlight: number | null = null;
  private listRun: Promise<boolean> | null = null;
  private headInFlight: number | null = null;
  private headAgain = false;
  private olderInFlight: number | null = null;
  private cursorInFlight: number | null = null;
  /** By the match: what is typed there, and its message that is on its way or had no answer. */
  private readonly composers = new Map<string, Composer>();
  /** The matches that the list has shown in this run of the app, for the dot. The app keeps nothing of it. */
  private readonly shownMatches = new Set<string>();
  /** A message of this conversation was refused, and the list that says what stands is being read (D11). */
  private refused: Readonly<{ matchId: string; said: ChatState['send'] }> | null = null;
  /** An unmatch with no answer that decides, by its match: the same press is the same command. */
  private readonly unmatching = new Map<string, UnmatchIntent>();
  constructor(options: Options) {
    this.owner = options.owner; this.authority = options.authority; this.client = options.client;
    this.timers = options.timers ?? systemTimers; this.elsewhereMs = options.elsewhereMs ?? null;
    this.foreground = options.activity.current() === 'active';
    this.ownerKey = this.owner.key();
    this.owner.subscribe(() => this.ownerChanged());
    this.authority?.subscribe(() => this.authorityChanged());
    options.activity.subscribe(state => this.activityChanged(state));
  }
  readonly subscribe = (listener: () => void) => { this.listeners.add(listener); this.schedule(); return () => { this.listeners.delete(listener); this.schedule(); }; };
  readonly getSnapshot = () => this.state;
  private publish(patch: Partial<ChatState>) {
    const next = { ...this.state, ...patch };
    this.state = Object.freeze({ ...next, dot: next.matches.some(match => match.unread_count > 0 || (match.state === 'open' && match.latest === null && !this.shownMatches.has(match.match_id))) });
    this.listeners.forEach(listener => listener());
  }
  private conversation(patch: Partial<ChatState['conversation']>): ChatState['conversation'] {
    return Object.freeze({ ...this.state.conversation, ...patch, messages: Object.freeze([...this.accepted, ...this.unsent]), hasOlder: this.olderCursor !== null });
  }
  private publishConversation(patch: Partial<ChatState['conversation']>) { this.publish({ conversation: this.conversation(patch) }); }
  private composer(matchId: string): Composer {
    let found = this.composers.get(matchId);
    if (!found) { found = { draft: '', send: idleSend, sending: null, retryable: null }; this.composers.set(matchId, found); }
    return found;
  }
  /** What a conversation's page shows of its composer: a `sent` that nobody saw is over by the time that the page opens again. */
  private shownSend(matchId: string | null): ChatState['send'] { const send = matchId === null ? idleSend : this.composers.get(matchId)?.send ?? idleSend; return send.status === 'sent' ? idleSend : send; }

  // -- screens and the app's foreground ------------------------------------------------

  /** Selects the conversation the `/conversation` route shows; a different one starts empty, with what was typed in it. */
  select(matchId: string) {
    if (this.state.selectedMatchId === matchId) return;
    this.resetConversation(matchId);
  }
  showList() { this.listShown = true; this.noteShown(); if (this.foreground) void this.readList('app'); this.schedule(); }
  hideList() { this.listShown = false; this.schedule(); }
  openConversation() { this.conversationShown = true; if (this.foreground) void this.readHead(false, 'app'); this.schedule(); }
  /** The page is left: polling stops, and what stood beside the field as text goes (D11). */
  closeConversation() {
    this.conversationShown = false; this.visible = [];
    if (this.state.kept !== null || this.state.unsure.length > 0) this.publish({ kept: null, unsure: [] });
    this.schedule();
  }
  /** The person asks. */
  refreshList() { void this.readList('person'); }
  retryRead() { void this.readHead(true, 'person'); }
  /**
   * The shown conversation screen reports the messages now inside its visible area, measured
   * from the rendered layout (DM-23 2.1). Only accepted messages count; a report while the
   * screen is not shown is ignored, and one in the background counts once the app returns.
   */
  viewed(submissionIds: readonly string[]) {
    if (!this.conversationShown) return;
    this.visible = submissionIds;
    this.noteSeen();
  }
  private indexOf(submissionId: string | null) {
    return submissionId === null ? -1 : this.accepted.findIndex(message => message.submission_id === submissionId);
  }
  /** Moves `seen` forward to the newest accepted message in view; never backward. */
  private noteSeen() {
    if (!this.conversationShown || !this.foreground) return;
    const visible = new Set(this.visible);
    const index = this.accepted.findLastIndex(message => visible.has(message.submission_id));
    if (index <= this.indexOf(this.seen)) return;
    this.seen = this.accepted[index]!.submission_id;
    void this.moveReadCursor();
  }
  /** The list that is shown has shown its matches: a new one among them gives no dot any more (D10). */
  private noteShown() {
    if (!this.listShown) return;
    const before = this.shownMatches.size;
    for (const { match_id } of this.state.matches) this.shownMatches.add(match_id);
    if (this.shownMatches.size !== before) this.publish({});
  }
  /** Whether the matches are read for the dot alone: on Glow's own routes, while somebody listens and somebody is there. */
  private elsewhere() { return this.elsewhereMs !== null && !this.listShown && this.listeners.size > 0 && this.owner.present(); }
  private activityChanged(state: string) {
    const foreground = state === 'active';
    if (foreground === this.foreground) return;
    this.foreground = foreground;
    if (foreground) {
      if (this.listShown || this.elsewhere()) void this.readList('app');
      if (this.conversationShown || this.revalidate) void this.readHead(true, 'app');
      this.revalidate = false;
      // What stayed in view counts now; a move deferred by the background is sent now.
      this.noteSeen();
      void this.moveReadCursor();
    }
    this.schedule();
  }
  /** A match projection may have changed (an unmatch, a block, a pause): ask Glow again now, in the foreground only. */
  private authorityChanged() {
    if (!this.foreground) { this.revalidate = true; return; }
    if (this.state.selectedMatchId && this.state.conversation.status !== 'idle') void this.readHead(true, 'app');
    if (this.listShown) void this.readList('app');
  }
  private ownerChanged() {
    const key = this.owner.key();
    if (key === this.ownerKey && this.owner.present()) return;
    if (key === this.ownerKey && this.state.selectedMatchId === null && this.state.list === emptyList && this.composers.size === 0) return;
    // Another account, a signed-out or restricted one: nothing private is retained.
    this.ownerKey = key; this.listEpoch += 1;
    this.composers.clear(); this.shownMatches.clear(); this.unmatching.clear(); this.refused = null;
    // In one snapshot: none in between shows the conversation of whoever has gone.
    this.resetConversation(null, { list: emptyList, matches: noMatches });
  }
  private resetConversation(matchId: string | null, also: Partial<ChatState> = {}) {
    this.conversationEpoch += 1;
    this.accepted = []; this.unsent = []; this.olderCursor = null; this.newerCursor = null; this.lastRead = null;
    this.visible = []; this.seen = null; this.cursorRetry = false;
    this.headAgain = false;
    const readOnly = matchId !== null && this.summaryOf(matchId)?.state === 'read_only';
    this.publish({ ...also, selectedMatchId: matchId, conversation: Object.freeze({ ...emptyConversation, readOnly }), draft: matchId === null || readOnly ? '' : this.composers.get(matchId)?.draft ?? '', kept: null, unsure: [],
      send: this.shownSend(matchId), unmatch: matchId !== null && this.unmatching.has(matchId) ? Object.freeze({ status: 'unknown', error: null }) : idleUnmatch });
    this.schedule();
  }
  private schedule() {
    const conversation = this.conversationShown && this.foreground && this.state.selectedMatchId !== null && this.state.conversation.status !== 'revoked';
    if (conversation && this.conversationTimer === null) this.conversationTimer = this.timers.setInterval(() => this.poll(), CONVERSATION_POLL_MS);
    if (!conversation && this.conversationTimer !== null) { this.timers.clearInterval(this.conversationTimer); this.conversationTimer = null; }
    const every = !this.foreground ? null : this.listShown ? CONVERSATION_LIST_POLL_MS : this.elsewhere() ? this.elsewhereMs : null;
    if (every === this.listEvery) return;
    if (this.listTimer !== null) { this.timers.clearInterval(this.listTimer); this.listTimer = null; }
    const began = this.listEvery === null && every !== null && !this.listShown;
    this.listEvery = every;
    if (every !== null) this.listTimer = this.timers.setInterval(() => { if (this.foreground && (this.listShown || this.elsewhere())) void this.readList('app'); }, every);
    // The dot does not wait a minute for its first read.
    if (began) void this.readList('app');
  }
  private poll() { if (this.conversationShown && this.foreground) void this.readHead(false, 'app'); }

  // -- reads ---------------------------------------------------------------------------

  /** One list read at a time. It resolves to whether a list was read and taken. */
  private readList(by: By): Promise<boolean> {
    const epoch = this.listEpoch;
    if (this.listInFlight === epoch && this.listRun) return this.listRun;
    const run = this.listRead(epoch, by).finally(() => { if (this.listRun === run) this.listRun = null; });
    this.listRun = run;
    return run;
  }
  /** A list read that was made after this moment: one that is on its way was made before it, and says nothing of now. */
  private async listMadeNow(by: By): Promise<boolean> {
    if (this.listInFlight === this.listEpoch && this.listRun) await this.listRun;
    return this.readList(by);
  }
  private async listRead(epoch: number, by: By): Promise<boolean> {
    this.listInFlight = epoch;
    if (this.state.list.status === 'idle') this.publish({ list: Object.freeze({ ...this.state.list, status: 'loading' }) });
    try {
      if (epoch !== this.listEpoch) return false;
      const matches = this.authority ? null : (await this.client.matches(by)).matches;
      const conversations = matches ? Object.freeze(matches.map(summaryOf)) : (await this.client.conversations(by)).conversations;
      // Made before a revocation: it could put the revoked conversation's row back (DM-24 1.1).
      if (epoch !== this.listEpoch) return false;
      const before = this.summary();
      if (matches && this.listShown) for (const { match_id } of matches) this.shownMatches.add(match_id);
      this.publish({ list: Object.freeze({ status: 'ready', conversations, error: null }), matches: matches ?? noMatches });
      if (epoch !== this.listEpoch) return false;
      this.followList(conversations);
      if (epoch !== this.listEpoch) return true;
      // A changed summary is new evidence for a move held back while the position is unknown (DM-25 3.2).
      if (!sameSummary(before, this.summary())) void this.moveReadCursor();
      return true;
    } catch (error) {
      if (epoch !== this.listEpoch) return false;
      const code = codeOf(error);
      // A refused response is never partly used; earlier validated entries stay unless access ended.
      this.publish({ list: Object.freeze({ status: 'error', conversations: ends(code) ? [] : this.state.list.conversations, error: code }), ...(ends(code) && { matches: noMatches }) });
      return false;
    } finally { if (this.listInFlight === epoch) this.listInFlight = null; }
  }
  /**
   * What a list that was just read says of the conversations that the store holds something of. A whole list that leaves the open one out
   * ends it at once (the P11 plan's finding 3); one that is full can leave out a conversation that stands, and says nothing by that.
   * A conversation that can only be read by now keeps its history and loses its field (D11), and one that is open again gets it back.
   */
  private followList(conversations: readonly ConversationSummary[]) {
    const whole = conversations.length < LIST_BOUND, listed = new Map(conversations.map(entry => [entry.match_id, entry]));
    const selected = this.state.selectedMatchId;
    // What was typed in a conversation whose page is not open goes with its end, and where it can only be read.
    for (const matchId of [...this.composers.keys()]) if (matchId !== selected && (listed.get(matchId)?.state === 'read_only' || (whole && !listed.has(matchId)))) this.composers.delete(matchId);
    if (selected === null || this.state.conversation.status === 'revoked') return;
    const entry = listed.get(selected);
    if (!entry) { if (whole) this.revoke('unavailable'); return; }
    this.setReadOnly(entry.state === 'read_only');
  }
  private setReadOnly(readOnly: boolean) {
    const matchId = this.state.selectedMatchId;
    if (matchId === null || this.state.conversation.readOnly === readOnly) return;
    if (readOnly) {
      // Nothing more can be sent: what was typed stands as text until the page is left, and so does a message that is on its way or had no answer.
      this.cannotTell();
      const typed = this.composers.get(matchId)?.draft ?? '';
      this.composers.delete(matchId);
      this.publish({ conversation: this.conversation({ readOnly: true }), draft: '', kept: typed !== '' && this.conversationShown ? typed : null, send: this.state.send.status === 'error' && !this.state.send.canRetry ? this.state.send : idleSend });
    } else {
      const { kept } = this.state;
      if (kept !== null) this.composer(matchId).draft = kept;
      this.publish({ conversation: this.conversation({ readOnly: false }), draft: kept ?? '', kept: null });
    }
  }
  /** The newest page, or the page after `newer_cursor`. `again` queues one more read behind one in flight. */
  private async readHead(again: boolean, by: By) {
    const matchId = this.state.selectedMatchId, epoch = this.conversationEpoch;
    if (!matchId) return;
    if (this.headInFlight === epoch) { this.headAgain ||= again; return; }
    this.headInFlight = epoch;
    const cursor = this.newerCursor;
    // After an end the notice stands until Glow has said that the conversation can be read (C2C2-X1).
    if (this.state.conversation.status === 'idle') this.publishConversation({ status: 'loading', error: null });
    try {
      if (epoch !== this.conversationEpoch) return;
      const page = await this.client.messages(matchId, cursor, CONVERSATION_PAGE_LIMIT, by);
      if (epoch !== this.conversationEpoch) return;
      this.mergeHead(page, cursor === null);
      // A replacement leaves the older-page state `idle` whatever it was, `error` included: any state
      // from before it concerns the window it discarded (DM-28 1.2; DM-29 1.1). A newer page keeps it.
      const older = cursor === null ? 'idle' : this.state.conversation.older;
      this.publishConversation({ status: 'ready', error: null, older });
      this.schedule();
      // A page never moves the cursor itself (DM-23 2.1); it only retries a failed move to `seen`.
      if (this.cursorRetry) void this.moveReadCursor();
    } catch (error) {
      if (epoch !== this.conversationEpoch) return;
      const code = codeOf(error);
      if (ends(code)) this.revoke(code);
      else if (code === 'stale') { this.newerCursor = null; this.headAgain = true; }
      else if (this.state.conversation.status !== 'revoked') this.publishConversation({ status: 'error', error: code });
    } finally {
      if (this.headInFlight === epoch) {
        this.headInFlight = null;
        if (this.headAgain && epoch === this.conversationEpoch) { this.headAgain = false; if (this.foreground) void this.readHead(false, 'app'); }
      }
    }
  }
  private mergeHead(page: MessagePage, newest: boolean) {
    const accepted = page.messages.filter(isAccepted), unsent = page.messages.filter(message => !isAccepted(message));
    if (newest) {
      this.windowEpoch += 1;
      this.accepted = accepted; this.unsent = unsent; this.olderCursor = page.older_cursor; this.newerCursor = page.newer_cursor;
      return;
    }
    const positions = new Map(this.accepted.map((message, index) => [message.submission_id, index] as const));
    const next = [...this.accepted];
    for (const message of accepted) {
      const index = positions.get(message.submission_id);
      if (index === undefined) next.push(message); else next[index] = message;
    }
    this.accepted = next;
    const acceptedIds = new Set(next.map(message => message.submission_id));
    // Own unsent submissions come only on a page at the head; fewer than a full page, or any unsent row, shows it is.
    this.unsent = (unsent.length > 0 || accepted.length < CONVERSATION_PAGE_LIMIT ? unsent : this.unsent).filter(message => !acceptedIds.has(message.submission_id));
    this.newerCursor = page.newer_cursor ?? this.newerCursor;
  }
  async loadOlder() {
    const matchId = this.state.selectedMatchId, epoch = this.conversationEpoch, windowId = this.windowEpoch, cursor = this.olderCursor;
    // One at a time for the current window. An older cursor is only ever the current epoch's, set after a replacement in it.
    if (!matchId || !cursor || this.olderInFlight === windowId || this.state.conversation.status === 'revoked') return;
    this.olderInFlight = windowId;
    this.publishConversation({ older: 'loading' });
    try {
      if (epoch !== this.conversationEpoch) return;
      const page = await this.client.messages(matchId, cursor, CONVERSATION_PAGE_LIMIT, 'person');
      // Asked from a window since replaced (CX12, DM-28 1.1): its boundary belongs to the discarded window.
      if (epoch !== this.conversationEpoch || windowId !== this.windowEpoch) return;
      const known = new Set(this.accepted.map(message => message.submission_id));
      const earlier = page.messages.filter(message => isAccepted(message) && !known.has(message.submission_id));
      this.accepted = [...earlier, ...this.accepted];
      this.olderCursor = page.older_cursor;
      this.publishConversation({ older: 'idle' });
      // Messages before `seen` are new evidence for a move held back while the position is unknown (DM-25 3.2).
      if (earlier.length > 0 && this.seen !== null) void this.moveReadCursor();
    } catch (error) {
      if (epoch !== this.conversationEpoch) return;
      const code = codeOf(error);
      // A refusal that ends access revokes whichever window it was asked from (DM-28 1.1; DM-24 1.1).
      if (ends(code)) this.revoke(code); else if (windowId === this.windowEpoch) this.publishConversation({ older: 'error' });
    } finally { if (this.olderInFlight === windowId) this.olderInFlight = null; }
  }
  /** Asked by itself, so that a check before a request says nothing of the state after it. */
  private revoked(): boolean { return this.state.conversation.status === 'revoked'; }
  private summaryOf(matchId: string) { return this.state.list.conversations.find(entry => entry.match_id === matchId); }
  /** The conversation's entry in the store's list, as the last list read or cursor command returned it. */
  private summary() {
    const matchId = this.state.selectedMatchId;
    return matchId === null ? undefined : this.summaryOf(matchId);
  }
  /**
   * Point e (DM-23 2.1 to 2.3, DM-25 3.1, DM-27 1.1): forward only, to `seen`, and only when
   * that passes a message from the other member. `lastRead` is set only by a successful command
   * and cleared wherever the store forgets the position, so the position is known only while
   * `lastRead` is among the loaded accepted messages. Otherwise (none has succeeded, or a reload
   * of the newest page left it outside the window) a move is also sent when the summary held
   * shows an unread count above zero, or when no summary is held; the server moves the cursor
   * forward only. One command at a time; a move made while one is in flight follows it.
   */
  private async moveReadCursor() {
    const matchId = this.state.selectedMatchId, epoch = this.conversationEpoch;
    if (!matchId || !this.foreground || this.cursorInFlight === epoch || this.state.conversation.status === 'revoked') return;
    const from = this.indexOf(this.lastRead), to = this.indexOf(this.seen);
    if (to <= from) return;
    const passesOther = this.accepted.slice(from + 1, to + 1).some(message => message.author === 'other');
    const held = this.summary();
    if (!passesOther && (from >= 0 || (held !== undefined && held.unread_count === 0))) return;
    const target = this.accepted[to]!;
    this.cursorInFlight = epoch;
    let moved = false;
    try {
      const summary = await this.client.readCursor(this.client.readCursorIntent(matchId, target.submission_id), 'app');
      if (epoch !== this.conversationEpoch) return;
      this.lastRead = target.submission_id; this.cursorRetry = false; moved = true;
      this.publish({ list: Object.freeze({ ...this.state.list,
        conversations: this.state.list.conversations.map(entry => entry.match_id === summary.match_id ? summary : entry) }),
      // The match keeps its own version, name and time: the summary says only what the conversation's is.
      matches: this.state.matches.map(match => match.match_id === summary.match_id && summary.state !== 'closed' ? Object.freeze({ ...match, state: summary.state, unread_count: summary.unread_count, latest: summary.latest }) : match) });
      if (epoch === this.conversationEpoch) this.setReadOnly(summary.state === 'read_only');
    } catch (error) {
      if (epoch !== this.conversationEpoch) return;
      if (ends(codeOf(error))) this.revoke(codeOf(error)); else this.cursorRetry = true;
    } finally { if (this.cursorInFlight === epoch) this.cursorInFlight = null; }
    if (moved) void this.moveReadCursor();
  }
  /**
   * CX9 (DM-24 1.1 and 1.2): advancing both epochs invalidates every request outstanding now
   * (a head read and one queued behind it, an older page, a cursor command, a send and a list
   * read), so none of their responses can restore the history, the composer or the row. A
   * pending send is dropped with them. Requests made afterwards carry the new epochs (1.3).
   * What was typed stands as text until the page is left, and in one snapshot with the end (D11).
   * `said` is what the page still says of a message that was refused: where the list that is read after the refusal ends the conversation, it was not sent.
   */
  private revoke(code: ChatFailureCode, said: ChatState['send'] = this.refused && this.refused.matchId === this.state.selectedMatchId ? this.refused.said : idleSend) {
    const matchId = this.state.selectedMatchId;
    const typed = matchId === null ? '' : this.composers.get(matchId)?.draft ?? '';
    // An unmatch of it that had no answer has its answer by this: nothing is left to send.
    const ended = matchId !== null && this.unmatching.delete(matchId);
    if (code !== 'signed_out') this.cannotTell();
    if (matchId !== null) this.composers.delete(matchId);
    this.conversationEpoch += 1; this.listEpoch += 1;
    this.accepted = []; this.unsent = []; this.olderCursor = null; this.newerCursor = null; this.lastRead = null;
    this.visible = []; this.seen = null; this.cursorRetry = false;
    this.headAgain = false;
    this.publish({ conversation: this.conversation({ status: 'revoked', older: 'idle', error: code, readOnly: false }), draft: '', kept: typed !== '' && this.conversationShown ? typed : this.conversationShown ? this.state.kept : null, send: said, ...(ended && { unmatch: Object.freeze({ status: 'done', error: null }) }),
      list: Object.freeze({ ...this.state.list, conversations: this.state.list.conversations.filter(entry => entry.match_id !== matchId) }), matches: this.state.matches.filter(match => match.match_id !== matchId) });
    this.schedule();
  }

  // -- the composer --------------------------------------------------------------------

  setDraft(text: string) {
    const matchId = this.state.selectedMatchId;
    if (matchId === null || this.state.conversation.status === 'revoked' || this.state.conversation.readOnly) return;
    this.composer(matchId).draft = text;
    this.publish({ draft: text });
  }
  /** The version that a message and an unmatch carry: the match's own, as the list last gave it, or on the samples what their authority says. */
  private versionOf(matchId: string): number | null { return this.authority ? this.authority.contactVersion(matchId) : this.state.matches.find(match => match.match_id === matchId)?.version ?? null; }
  async send() {
    const matchId = this.state.selectedMatchId, key = this.ownerKey;
    if (!matchId || this.state.conversation.status === 'revoked' || this.state.conversation.readOnly) return;
    const composer = this.composer(matchId);
    if (composer.sending) return;
    const version = this.versionOf(matchId);
    if (version === null) { this.say(matchId, Object.freeze({ status: 'error', error: 'unavailable', canRetry: false })); return; }
    let intent: MessageIntent;
    try { intent = this.client.messageIntent(matchId, composer.draft, version, newKey('chat-message')); }
    catch (error) { this.say(matchId, Object.freeze({ status: 'error', error: codeOf(error), canRetry: false })); return; }
    this.cannotTell();
    composer.retryable = null; composer.draft = '';
    this.publish({ draft: '' });
    if (this.ownerKey !== key) return;
    await this.run(matchId, Object.freeze({ intent }));
  }
  /** The same intent again: the same idempotency key and payload, so at most one message. */
  async retrySend() {
    const matchId = this.state.selectedMatchId, composer = matchId === null ? undefined : this.composers.get(matchId);
    if (!matchId || !composer || composer.sending || !composer.retryable || this.state.conversation.status === 'revoked' || this.state.conversation.readOnly) return;
    await this.run(matchId, composer.retryable);
  }
  /** What the composer of a conversation says of its send, and on its page while that is the open one. */
  private say(matchId: string, send: ChatState['send'], draft?: string) {
    const composer = this.composers.get(matchId);
    if (composer) { composer.send = send; if (draft !== undefined) composer.draft = draft; }
    if (this.state.selectedMatchId === matchId) this.publish({ send, ...(draft !== undefined && { draft }) });
  }
  /** The open page's message that is on its way or had no answer: nobody can tell whether Glow has it, so its words stand as text. Whoever calls shows that, in one snapshot with their own change. */
  private cannotTell() {
    const composer = this.conversationShown ? this.composers.get(this.state.selectedMatchId ?? '') : undefined, message = composer?.sending ?? composer?.retryable;
    if (message) this.state = Object.freeze({ ...this.state, unsure: Object.freeze([...this.state.unsure, message.intent.text]) });
  }
  private async run(matchId: string, submission: Submission) {
    const composer = this.composer(matchId), stands = () => this.composers.get(matchId) === composer && composer.sending === submission;
    const again = composer.retryable === submission, before = composer.send;
    composer.sending = submission;
    this.say(matchId, Object.freeze({ status: 'pending', error: null, canRetry: false }));
    // Whoever was shown that may have let somebody else in: then nothing goes out.
    if (!stands()) return;
    try {
      await this.client.send(submission.intent, 'person');
      if (!stands()) return;
      composer.retryable = null;
      this.say(matchId, Object.freeze({ status: 'sent', error: null, canRetry: false }));
      if (this.foreground && this.state.selectedMatchId === matchId) void this.readHead(true, 'app');
    } catch (error) {
      if (!stands()) return;
      const failure = error instanceof ChatFailure ? error : new ChatFailure('invalid_response', true);
      // A repeat that is refused says nothing of the first attempt: the server looks at both members before it looks whether it knows the message. Where its page is not open, it stays one without an answer.
      const untold = again && !failure.retryable && failure.code !== 'signed_out';
      if (untold && (!this.conversationShown || this.state.selectedMatchId !== matchId)) { this.say(matchId, before); return; }
      if (untold) this.cannotTell();
      // The outcome is unknown or temporary: the same intent may be retried. A refusal is final.
      composer.retryable = failure.retryable && !ends(failure.code) ? submission : null;
      // A final refusal gives the member's words back, unless they have started another message (the C2 review's finding 4).
      const restore = composer.retryable === null && !again && composer.draft === '';
      const said: ChatState['send'] = untold ? idleSend : Object.freeze({ status: 'error', error: failure.code, canRetry: composer.retryable !== null });
      this.say(matchId, said, restore ? submission.intent.text : undefined);
      if (!stands()) return;
      // The session is over: nothing of it stays.
      if (failure.code === 'signed_out') { if (this.state.selectedMatchId === matchId) this.revoke(failure.code); else this.composers.delete(matchId); }
      // Glow refuses it alike where the conversation can only be read, where it has ended, and for an older version: the list says which (D11).
      else if (failure.code === 'unavailable') { composer.sending = null; await this.goByList(matchId, said); }
    } finally { if (composer.sending === submission) composer.sending = null; }
  }
  /** After a refused message: a list that was read after it says whether the conversation is open, can only be read, or is gone. One that cannot be read says nothing, and what stands, stands. */
  private async goByList(matchId: string, said: ChatState['send']) {
    const key = this.ownerKey, refused = this.refused = { matchId, said };
    try {
      if (!await this.listMadeNow('person') || this.ownerKey !== key || this.state.selectedMatchId !== matchId || this.revoked()) return;
      // A whole list that leaves it out has ended it already (`followList`). One that names it as closed, as an older list can, ends it here.
      if (this.summaryOf(matchId)?.state === 'closed') this.revoke('unavailable', said);
    } finally { if (this.refused === refused) this.refused = null; }
  }

  // -- the end of a match ----------------------------------------------------------------

  /**
   * Ends the match of the open conversation, for both (D11). The command carries the match's version. After no answer the same
   * press sends the same command, with its key and its bytes; the conversation ends here once Glow has said so.
   */
  async unmatch() {
    const matchId = this.state.selectedMatchId, key = this.ownerKey;
    if (!matchId || this.state.unmatch.status === 'pending' || this.state.conversation.status === 'revoked') return;
    const here = () => this.ownerKey === key && this.state.selectedMatchId === matchId;
    let intent = this.unmatching.get(matchId);
    if (!intent) {
      const version = this.versionOf(matchId);
      if (version === null) { this.publish({ unmatch: Object.freeze({ status: 'error', error: 'unavailable' }) }); return; }
      try { intent = this.client.unmatchIntent(matchId, version, newKey('unmatch')); }
      catch (error) { this.publish({ unmatch: Object.freeze({ status: 'error', error: codeOf(error) }) }); return; }
    }
    this.unmatching.set(matchId, intent);
    this.publish({ unmatch: Object.freeze({ status: 'pending', error: null }) });
    // Each time that something is shown, a listener may have let somebody else in: nothing goes out for whoever pressed then.
    if (this.ownerKey !== key) return;
    try {
      await this.client.unmatch(intent, 'person');
      if (this.ownerKey !== key) return;
      // The end says in its own snapshot that the unmatch is done: whoever listens to it may be the last thing that this person sees.
      if (here() && !this.revoked()) { this.revoke('unavailable'); return; }
      this.unmatching.delete(matchId);
      if (here()) this.publish({ unmatch: Object.freeze({ status: 'done', error: null }) });
      else this.publish({ list: Object.freeze({ ...this.state.list, conversations: this.state.list.conversations.filter(entry => entry.match_id !== matchId) }), matches: this.state.matches.filter(match => match.match_id !== matchId) });
    } catch (error) {
      if (this.ownerKey !== key) return;
      const failure = error instanceof ChatFailure ? error : new ChatFailure('invalid_response', true);
      // No answer, or one that does not tell: the same command stays the one to send.
      if (failure.retryable) { if (here()) this.publish({ unmatch: Object.freeze({ status: 'unknown', error: failure.code }) }); return; }
      this.unmatching.delete(matchId);
      if (here()) this.publish({ unmatch: Object.freeze({ status: 'error', error: failure.code }) });
      // The match's version has moved, or the match is not there, or has ended already: the list says what stands, and ends the conversation here where it leaves it out.
      await this.listMadeNow('person');
    }
  }
}
