/**
 * The one place where the app keeps anything of a sign-in: the phone's secure storage. It cannot
 * list what it holds, so every entry has a fixed name. Four hold a session each, open or waiting to
 * end; one holds the token of a step that waits for a mailed code.
 */
export interface SecureStore {
  /** The entry, or null: the store's own answer that there is none. A read that fails throws, but on Android a lost key and an entry that cannot be decrypted are answered null. */
  read(name: string): Promise<string | null>;
  write(name: string, value: string): Promise<void>;
  remove(name: string): Promise<void>;
}

export const SESSION_NAMES = ['glow.session.1', 'glow.session.2', 'glow.session.3', 'glow.session.4'] as const;
export const CODE_NAME = 'glow.code';
export type SessionName = typeof SESSION_NAMES[number];
export type EntryName = SessionName | typeof CODE_NAME;

/** `open` signs the person in. `ending` is good for ending that session and for nothing else. */
export type SessionEntry = { state: 'open' | 'ending'; refresh: string };
export type CodeEntry = { step: 'verify' | 'recover'; token: string };

export const writeSession = ({ state, refresh }: SessionEntry) => JSON.stringify({ v: 1, state, refresh });
export const writeCode = ({ step, token }: CodeEntry) => JSON.stringify({ v: 1, step, token });

/** An entry in a form that this version does not write is `null`, and signs nobody in. */
export function readSession(value: string): SessionEntry | null {
  const { v, state, refresh } = fields(value);
  return v === 1 && (state === 'open' || state === 'ending') && typeof refresh === 'string' && refresh ? { state, refresh } : null;
}
export function readCode(value: string): CodeEntry | null {
  const { v, step, token } = fields(value);
  return v === 1 && (step === 'verify' || step === 'recover') && typeof token === 'string' && token ? { step, token } : null;
}
function fields(value: string): Record<string, unknown> {
  try { const found = JSON.parse(value) as unknown; return typeof found === 'object' && found !== null ? found as Record<string, unknown> : {}; } catch { return {}; }
}

/**
 * What the app wants each entry to be, and what the store is known to hold. One operation runs at a
 * time, and each takes what is wanted when its turn comes, so the last word always wins. One that
 * fails, as a write does while an iPhone is locked, is wanted still, until `retry` or a later word.
 */
export class Vault {
  readonly #store: SecureStore;
  readonly #wanted = new Map<EntryName, string | null>();
  readonly #held = new Map<EntryName, string | null>();
  #turn: Promise<unknown> = Promise.resolve();
  constructor(store: SecureStore) { this.#store = store; }

  /** Whether the store has answered for this entry, or the app has decided it since. */
  known(name: EntryName): boolean { return this.#held.has(name) || this.#wanted.has(name); }
  /** Whether nothing is there and nothing is on its way there. */
  empty(name: EntryName): boolean { return this.known(name) && (this.#wanted.has(name) ? this.#wanted.get(name) : this.#held.get(name)) === null; }
  /** Whether the store holds what the app wants there. */
  settled(name: EntryName): boolean { return !this.#wanted.has(name) || (this.#held.has(name) && this.#held.get(name) === this.#wanted.get(name)); }

  /** What the store holds under a name that it has not answered for yet; `failed` where it did not answer. */
  read(name: EntryName): Promise<{ value: string | null } | 'failed'> {
    return this.#next(async () => {
      try {
        const value = await this.#store.read(name);
        this.#held.set(name, value);
        return { value };
      } catch { return 'failed'; }
    });
  }

  /** Puts a value there, or with null deletes the entry. False means that the store has not taken it. */
  keep(name: EntryName, value: string | null): Promise<boolean> {
    this.#wanted.set(name, value);
    return this.#settle(name);
  }
  async retry(): Promise<void> {
    for (const name of [...this.#wanted.keys()]) if (!this.settled(name)) await this.#settle(name);
  }
  /** Does something at a moment when nothing is left of what the store was asked for. */
  async rest(then: () => boolean | Promise<boolean>): Promise<boolean> { for (let last; last !== this.#turn;) await (last = this.#turn); return then(); }

  #settle(name: EntryName): Promise<boolean> {
    return this.#next(async () => {
      if (this.settled(name)) return true;
      const value = this.#wanted.get(name)!;
      // Until the store has answered, it can hold the old value or the new one.
      this.#held.delete(name);
      try { await (value === null ? this.#store.remove(name) : this.#store.write(name, value)); } catch { return false; }
      this.#held.set(name, value);
      return true;
    });
  }
  #next<Result>(work: () => Promise<Result>): Promise<Result> {
    const run = this.#turn.then(work);
    this.#turn = run;
    return run;
  }
}
