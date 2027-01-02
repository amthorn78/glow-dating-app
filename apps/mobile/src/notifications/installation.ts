import type { SecureStore } from '../account/vault.ts';
import { isIdentifier } from '../api/glow-api.ts';

/** The fixed name under which the phone's secure storage holds it. The sessions' and the code's names are `vault.ts`'s. */
export const INSTALLATION_NAME = 'glow.installation';
/** Its entry, in the form of the other entries of the app: a version, and the ID. */
export const writeInstallation = (id: string): string => JSON.stringify({ v: 1, id });
/** An entry in a form that this version does not write holds no ID. */
export function readInstallation(value: string): string | null {
  try { const found = JSON.parse(value) as unknown; return typeof found === 'object' && found !== null && (found as { v?: unknown }).v === 1 && isIdentifier((found as { id?: unknown }).id) ? (found as { id: string }).id : null; } catch { return null; }
}

/**
 * This installation's ID (AC3's brief, D12; DM-101, AM7): what Glow's server knows this phone by, for its
 * notification settings. It is drawn at random, once, at its first use, by the function that the phone gives
 * (`uuid.v4()` of `expo`; `Math.random` is no source for it), and stands in the phone's secure storage from
 * then on. It is the phone's and not a person's, so a sign-out leaves it where it is.
 *
 * **Whoever knows it can end this phone's registration,** so it is never held where something could show it:
 * the private fields of this class, a request's own arguments, and the header that names the installation
 * are all that ever hold it. No state, log, error or address does.
 *
 * Where secure storage cannot be read, none is drawn; where it does not take the one that was drawn, that one
 * is let go and used for nothing. Either way `get` gives null, and nothing is asked of Glow. So does an entry
 * that is not of the form that this version writes, with a UUID in small letters, and a drawing function that
 * gives none: a made-up one would name nobody's phone.
 */
export class Installation {
  readonly #store: SecureStore;
  readonly #draw: (() => string) | null;
  #held: string | null = null;
  #finding: Promise<string | null> | null = null;

  /** A client that is given no way to draw one draws none: it has the one that the phone holds already, or none. */
  constructor(store: SecureStore, draw: (() => string) | null) { this.#store = store; this.#draw = draw; }

  /** The ID, or null where the phone's secure storage gave or took none. Two uses at once are one reading, and draw one. */
  get(): Promise<string | null> {
    if (this.#held !== null) return Promise.resolve(this.#held);
    return this.#finding ??= this.#find().finally(() => { this.#finding = null; });
  }

  async #find(): Promise<string | null> {
    let stored: string | null;
    try { stored = await this.#store.read(INSTALLATION_NAME); } catch { return null; }
    if (stored !== null) { const kept = readInstallation(stored); return kept === null ? null : this.#held = kept; }
    const draw = this.#draw;
    if (!draw) return null;
    let drawn: unknown;
    try { drawn = draw(); } catch { return null; }
    if (!isIdentifier(drawn)) return null;
    // It is used only once the phone holds it: one that was sent and then lost would leave a registration that nothing here can name again.
    try { await this.#store.write(INSTALLATION_NAME, writeInstallation(drawn)); } catch { return null; }
    return this.#held = drawn;
  }
}
