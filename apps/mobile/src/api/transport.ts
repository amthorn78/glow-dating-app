/** What the client is given, so that a phone, a browser and the tests differ in nothing else. */
export type Fetch = (input: string, init: RequestInit) => Promise<Response>;
export interface Clock {
  now(): number;
  /** Runs `then` after so many milliseconds, unless what it returns is called first. */
  after(milliseconds: number, then: () => void): () => void;
}

export type Path = `/${string}`;
export type Asked = { method: 'GET' | 'POST' | 'DELETE'; path: Path; headers?: Readonly<Record<string, string>>; body?: Readonly<Record<string, string>> };
/** What the server answered. `body` is undefined where it was not JSON. */
export type Answer = { status: number; body: unknown };

/**
 * How long the app waits for one answer. It is longer than the server's own limit for a request,
 * which is 10 seconds unless it is set and never above 30 (`GLOW_PROVIDER_TIMEOUT_SECONDS`): an app
 * that gives a refresh up while the server still works on it, and sends it again, ends its own session.
 */
export const ANSWER_LIMIT_MS = 35_000;

/**
 * The app's one way to its server: one origin, JSON only, a time limit on every request, no redirect
 * followed and no cookie sent or kept. Expo's own `fetch`, which a phone uses, follows redirects and
 * keeps cookies when it is told nothing. No error of the platform's leaves this class, since its
 * text can hold an address or an answer: a request that nothing answered is `null`.
 */
export class Transport {
  readonly #origin: string;
  readonly #fetch: Fetch;
  readonly #clock: Clock;
  /** Told of each request that the server answered, whatever it said. */
  onAnswered: () => void = () => undefined;

  /** The origin is one that `getDevelopmentConfig` has checked: it has no path, so a path beside it never leaves it. */
  constructor(origin: string, fetcher: Fetch, clock: Clock) {
    this.#origin = origin; this.#fetch = fetcher; this.#clock = clock;
  }

  async send(asked: Asked): Promise<Answer | null> {
    const controller = new AbortController();
    let settled = (): void => undefined;
    const late = new Promise<null>(resolve => {
      settled = this.#clock.after(ANSWER_LIMIT_MS, () => { controller.abort(); resolve(null); });
    });
    try {
      const answer = await Promise.race([late, this.#ask(asked, controller.signal)]);
      if (answer) this.onAnswered();
      return answer;
    } catch {
      return null;
    } finally {
      settled();
    }
  }

  async #ask({ method, path, headers, body }: Asked, signal: AbortSignal): Promise<Answer> {
    // Called by itself: a browser's own `fetch` refuses to be another object's method.
    const fetcher = this.#fetch;
    const response = await fetcher(`${this.#origin}${path}`, {
      method, redirect: 'error', credentials: 'omit', signal,
      headers: { Accept: 'application/json', ...(body && { 'Content-Type': 'application/json' }), ...headers },
      ...(body && { body: JSON.stringify(body) }),
    });
    const text = await response.text();
    return { status: response.status, body: /^application\/json\s*(?:;|$)/i.test(response.headers.get('content-type') ?? '') ? parsed(text) : undefined };
  }
}

function parsed(text: string): unknown {
  try { return JSON.parse(text) as unknown; } catch { return undefined; }
}
