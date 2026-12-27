import { readFileSync } from 'node:fs';
import { expect, test as base, type Page, type Route } from '@playwright/test';
import { LEAVING, NOTICES } from '../src/account/copy';
import { SAFE_ROUTES } from '../src/onboarding/routes';
import { fontFamilies, theme } from '../src/theme/tokens';
import { counted, LEDGER, mailedCode, newAddress, newPassword, otherCode, recordAnswer, recordRequest, room } from './harness';
import { scan } from './scan';

// The account journey on the six screens of `server` mode, against Glow's real server (AC1's brief, D6, D10
// and D12). Every person is made up. A shown text is compared as it is; a value of the run never is, since a
// failure would print it.
const API = /\/(?:_allauth|api|health)\//;
const active = (page: Page, id: string) => page.getByTestId(id).filter({ visible: true });
const screen = (page: Page, name: string) => active(page, `screen-${name}`);
const press = (page: Page, id: string) => active(page, id).click();
const type = (page: Page, id: string, value: string) => active(page, id).fill(value);
const says = (page: Page, notice: keyof typeof NOTICES) => expect(active(page, 'account-notice')).toHaveText(NOTICES[notice][1]);

/** In every case: one address, each request answered by the server, nothing in the browser's own storage, and no value of the run in an address bar or the console. */
const test = base.extend<{ kept: void }>({
  kept: [async ({ page, baseURL, context }, use) => {
    const own = new URL(baseURL!).host, foreign: string[] = [], unanswered: string[] = [], shown: string[] = [], work: Promise<unknown>[] = [];
    let documents = 0;
    page.on('websocket', socket => { if (new URL(socket.url()).host !== own) foreign.push('a socket'); });
    page.on('request', request => {
      const url = new URL(request.url());
      if (['data:', 'blob:'].includes(url.protocol)) return;
      if (url.host !== own || url.search && API.test(url.pathname)) foreign.push(url.host);
      if (!API.test(url.pathname)) { if (request.isNavigationRequest()) documents += 1; return; }
      counted(url.pathname); recordRequest(request.headers(), request.postData());
    });
    page.on('response', response => {
      if (!API.test(response.url())) return;
      // The server's own mark: each of its answers has one, and nothing else here gives it.
      if (!response.headers()['x-correlation-id']) unanswered.push(new URL(response.url()).pathname);
      work.push(response.text().then(recordAnswer, () => undefined));
    });
    page.on('console', message => { shown.push(message.text()); });
    page.on('pageerror', error => { shown.push(error.message); unanswered.push('an error in the page'); });
    page.on('framenavigated', frame => { shown.push(frame.url()); });
    // It matches nothing. Without it, a one-time route that is used up leaves none: Playwright then switches
    // its interception off in the background, and wipes a route that is added in that moment. With any route in
    // place the browser's own HTTP cache is off, and Playwright itself answers the question that a browser asks
    // before a request to another origin (DM-129): neither is shown here. Playwright 1.65.0 ended the race itself.
    await page.route('**/no-such-address-of-the-run', route => route.continue());
    await use();
    await Promise.all(work);
    expect(foreign).toEqual([]);
    expect(unanswered).toEqual([]);
    expect(documents, 'the page is loaded once, and moves without a reload').toBeLessThanOrEqual(test.info().annotations.some(({ type: name }) => name === 'loads again') ? 9 : 1);
    if (page.url().startsWith('http')) {
      const found = await page.evaluate(async () => ({ local: localStorage.length, session: sessionStorage.length, databases: (await indexedDB.databases()).length, caches: 'caches' in window ? (await caches.keys()).length : 0, state: JSON.stringify(history.state) }));
      shown.push(found.state);
      expect({ ...found, state: '' }).toEqual({ local: 0, session: 0, databases: 0, caches: 0, state: '' });
    }
    expect(await context.cookies()).toHaveLength(0);
    expect(scan(readFileSync(LEDGER, 'utf8'), [shown.join('\n')]).found).toEqual([0]);
  }, { auto: true }],
});

type Person = { address: string; password: string };
async function details(page: Page, { address, password }: Person, act: 'create' | 'sign-in') {
  await expect(screen(page, 'account')).toBeVisible();
  await press(page, `mode-${act}`);
  await type(page, 'email', address); await type(page, 'password', password);
  await press(page, 'submit');
}
async function signUp(page: Page): Promise<Person> {
  await room('auth/signup', 1);
  const person = { address: newAddress(), password: newPassword() };
  await page.goto('/');
  await details(page, person, 'create');
  await expect(screen(page, 'verify')).toBeVisible();
  return person;
}
async function confirm(page: Page, { address }: Person) {
  await type(page, 'code', await mailedCode(address)); await press(page, 'submit');
  await expect(screen(page, 'signed-in')).toBeVisible();
}
/** Which of the two the form of account entry is on. */
const opensOn = (page: Page, mode: 'create' | 'sign-in') => expect(active(page, `mode-${mode}`)).toBeChecked();
/** An address opened inside the app, as a link would open it: no reload, so a sign-in stays. */
const open = (page: Page, path: string) => page.evaluate(target => { window.history.pushState(null, '', target); window.dispatchEvent(new PopStateEvent('popstate', { state: null })); }, path);

// Each case after the first uses the member that it leaves.
test.describe.configure({ mode: 'serial' });
let member: Person;

test('sign up, enter the mailed code, sign out, sign in, recover with a mailed code and sign in with the new password; the old one is refused', async ({ page }) => {
  const person = await signUp(page);
  await confirm(page, person);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'You are signed in.', exact: true })).toBeFocused();
  await press(page, 'sign-out');
  await expect(page).toHaveURL(/\/account$/);
  await says(page, 'signed_out');
  await expect(active(page, 'account-leaving')).toHaveCount(0);
  // Whoever has the phone next does not read who left. A failure says how long the address is, and not which.
  await expect.poll(async () => (await active(page, 'email').inputValue()).length).toBe(0); await opensOn(page, 'sign-in');
  await details(page, person, 'sign-in');
  await expect(screen(page, 'signed-in')).toBeVisible();
  await press(page, 'sign-out');
  await press(page, 'recover');
  await expect(page).toHaveURL(/\/recovery$/);
  await type(page, 'email', person.address); await press(page, 'submit');
  await expect(screen(page, 'recovery-code')).toBeVisible();
  await type(page, 'code', await mailedCode(person.address)); await press(page, 'submit');
  await expect(page).toHaveURL(/\/reset-password$/);
  const old = person.password;
  person.password = newPassword();
  await type(page, 'password', person.password); await press(page, 'submit');
  await expect(page).toHaveURL(/\/account$/);
  await says(page, 'password_saved');
  await details(page, { ...person, password: old }, 'sign-in');
  await says(page, 'not_signed_in');
  await details(page, person, 'sign-in');
  await expect(screen(page, 'signed-in')).toBeVisible();
  member = person;
});

test('a reload signs out here, since what stands in for a phone\'s secure storage is in the page\'s memory alone', async ({ page }) => {
  test.info().annotations.push({ type: 'loads again' });
  await page.goto('/');
  await details(page, member, 'sign-in');
  await expect(screen(page, 'signed-in')).toBeVisible();
  await page.goto('/');
  await expect(screen(page, 'account')).toBeVisible();
});

test('every other address of the app is closed at four of the steps, by a link and when it is typed', async ({ page }) => {
  test.info().annotations.push({ type: 'loads again' });
  const others = [...SAFE_ROUTES, '/_sitemap', '/no-such-screen', '/account?x=1', '/verify#x', '/?x=1'];
  const closed = async (at: string, name: string) => {
    for (const path of others) {
      await open(page, path);
      await expect(page).toHaveURL(new RegExp(`${at}$`));
      await expect(screen(page, name)).toBeVisible();
      expect(await page.evaluate(() => [...document.querySelectorAll('[data-testid^="screen-"]')].map(node => (node as HTMLElement).dataset.testid)), path).toEqual([`screen-${name}`]);
    }
  };
  // Typed into the browser, the proof's file server answers it itself: no file, and so the server's own 404.
  for (const path of ['/account', '/profile', '/development', '/no-such-screen']) expect((await page.request.get(path)).status(), path).toBe(404);
  await page.goto('/');
  await closed('/account', 'account'); await opensOn(page, 'create');
  await press(page, 'recover'); await closed('/recovery', 'recovery');
  await press(page, 'leave'); await opensOn(page, 'sign-in');
  await details(page, member, 'sign-in'); await closed('/', 'signed-in');
  await press(page, 'sign-out');
  await room('auth/signup', 1);
  await details(page, { address: newAddress(), password: newPassword() }, 'create'); await closed('/verify', 'verify');
});

test('after a wrong code, one that is spent, a refused password, a limit and ten seconds too few, the screen says what to do, and the person goes on', async ({ page }) => {
  await room('auth/signup', 2);
  await page.goto('/');
  const person = { address: newAddress(), password: newPassword() };
  await details(page, { ...person, password: newPassword().slice(0, 9) }, 'create'); await says(page, 'password_short');
  await expect(page.getByRole('alert')).toBeFocused();
  await expect(active(page, 'password')).toHaveValue('');
  await details(page, { ...person, address: 'not-an-address' }, 'create'); await says(page, 'address_wrong');
  const sent = Date.now();
  await details(page, person, 'create');
  await expect(screen(page, 'verify')).toBeVisible();
  const first = await mailedCode(person.address);
  await press(page, 'submit'); await says(page, 'code_missing');
  await type(page, 'code', otherCode(first)); await press(page, 'submit'); await says(page, 'code_wrong');
  await expect(page.getByRole('alert')).toBeFocused();
  // Within ten seconds of the message a new one is refused, and the code that came still works.
  await press(page, 'ask-again');
  await expect(active(page, 'email')).toHaveValue(/@example\.invalid$/);
  await type(page, 'password', person.password); await press(page, 'submit'); await says(page, 'wait_a_moment');
  expect(Date.now() - sent, 'the case was quick enough to meet the limit').toBeLessThan(10_000);
  await press(page, 'have-code');
  for (const notice of ['code_wrong', 'code_wrong'] as const) { await type(page, 'code', otherCode(first)); await press(page, 'submit'); await says(page, notice); }
  await type(page, 'code', first); await press(page, 'submit');
  await expect(screen(page, 'verify-again')).toBeVisible(); await says(page, 'code_over');
  await expect(active(page, 'have-code')).toHaveCount(0);
  await page.waitForTimeout(Math.max(0, 10_500 - (Date.now() - sent)));
  await type(page, 'password', newPassword()); await press(page, 'submit'); await says(page, 'not_signed_in');
  await type(page, 'password', person.password); await press(page, 'submit');
  await expect(screen(page, 'verify')).toBeVisible(); await says(page, 'new_code');
  await confirm(page, person);
  await press(page, 'sign-out');
  // The sixth failed sign-in of one address meets its limit, and so does the right password.
  for (let tries = 0; tries < 4; tries++) { await details(page, { ...person, password: newPassword() }, 'sign-in'); await says(page, 'not_signed_in'); }
  await details(page, { ...person, password: newPassword() }, 'sign-in');
  await details(page, person, 'sign-in'); await says(page, 'wait');
  // Recovery is the way on, and clears that count.
  await press(page, 'recover'); await press(page, 'submit');
  await type(page, 'code', otherCode(null)); await press(page, 'submit'); await says(page, 'code_wrong');
  await type(page, 'code', await mailedCode(person.address)); await press(page, 'submit');
  await expect(screen(page, 'reset-password')).toBeVisible();
  await type(page, 'password', newPassword().slice(0, 9)); await press(page, 'submit'); await says(page, 'password_short');
  person.password = newPassword();
  await type(page, 'password', person.password); await press(page, 'submit'); await says(page, 'password_saved');
  await details(page, person, 'sign-in');
  await expect(screen(page, 'signed-in')).toBeVisible();
});

test('after a server\'s fault and with no connection, the screen says what to do; a sign-out then closes at once and is finished later', async ({ page }) => {
  // The request reaches the server; its answer is lost, or comes back as a fault.
  const lose = (route: Route) => route.abort('connectionfailed');
  const fault = async (route: Route) => { const response = await route.fetch(); await route.fulfill({ response, status: 503, body: JSON.stringify({ contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', code: 'provider_unavailable', retryable: true }) }); };
  const LOGIN = '**/auth/login', ACCESS = '**/account/access', REFRESH = '**/tokens/refresh', SESSION = '**/auth/session';
  await page.goto('/');
  await page.route(LOGIN, lose, { times: 1 }); await details(page, member, 'sign-in'); await says(page, 'no_answer');
  await page.route(LOGIN, fault, { times: 1 }); await details(page, member, 'sign-in'); await says(page, 'fault');
  // The sign-in worked, and the server's word about the account did not come: no signed-in screen without it.
  await page.route(ACCESS, lose, { times: 1 }); await details(page, member, 'sign-in');
  await expect(screen(page, 'entry')).toBeVisible(); await says(page, 'cannot_reach');
  await page.route(ACCESS, fault, { times: 1 }); await press(page, 'try-again'); await says(page, 'cannot_open');
  await press(page, 'try-again');
  await expect(screen(page, 'signed-in')).toBeVisible();
  await page.route(SESSION, lose); await page.route(REFRESH, lose);
  await press(page, 'sign-out');
  await expect(screen(page, 'account')).toBeVisible();
  await expect(page.getByTestId('screen-signed-in')).toHaveCount(0);
  await expect(active(page, 'account-leaving')).toBeVisible();
  await expect(active(page, 'account-notice')).toHaveCount(0);
  await page.unroute(SESSION); await page.unroute(REFRESH);
  const ended = page.waitForResponse(response => response.url().endsWith('tokens/refresh') && response.status() === 400);
  // Any answered request sets it off: here a sign-in that is refused.
  await details(page, { ...member, password: newPassword() }, 'sign-in');
  await ended;
  await expect(active(page, 'account-leaving')).toHaveCount(0);
  // With nothing asked of the server, it is the return to the front that sets it off.
  await details(page, member, 'sign-in');
  await expect(screen(page, 'signed-in')).toBeVisible();
  await page.route(SESSION, lose); await page.route(REFRESH, lose);
  await press(page, 'sign-out');
  await expect(active(page, 'account-leaving')).toHaveText(LEAVING.waiting);
  await page.unroute(SESSION); await page.unroute(REFRESH);
  let asked = 0;
  page.on('request', request => { if (API.test(request.url())) asked += 1; });
  await page.waitForTimeout(1_000);
  expect(asked, 'nothing happens by itself').toBe(0);
  await expect(active(page, 'account-leaving')).toBeVisible();
  await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await expect(active(page, 'account-leaving')).toHaveCount(0);
  await says(page, 'signed_out');
});

test('a request that a case upsets on purpose is upset every time, 200 times one after another', async ({ page }) => {
  const address = '/health/upset-on-purpose';
  await page.goto('/');
  let answered = 0;
  for (let turn = 0; turn < 200; turn++) {
    await page.route(`**${address}`, route => route.abort('connectionfailed'), { times: 1 });
    // The answer's body is read, or the end of the case would wait a minute for it and name a second place.
    if (await page.evaluate(path => fetch(path).then(response => response.text()).then(() => true, () => false), address)) { answered += 1; await page.unroute(`**${address}`); }
  }
  expect(answered, 'requests that the server answered').toBe(0);
});

test('a taken address at sign-up, and one with no account at recovery, show what any other shows, through the code\'s screen and its limit', async ({ page }) => {
  test.info().annotations.push({ type: 'loads again' });
  await room('auth/signup', 2);
  const wrong = otherCode(null);
  const through = async (act: 'create' | 'recover', address: string) => {
    const seen: string[] = [];
    // The address itself is the one thing that may differ, and is in a field, not in the text.
    const look = async (name: string) => { await expect(screen(page, name)).toBeVisible(); await expect(active(page, 'submit')).toBeEnabled(); seen.push(page.url(), await screen(page, name).innerText()); };
    await page.goto('/');
    if (act === 'recover') { await press(page, 'recover'); await type(page, 'email', address); await press(page, 'submit'); } else await details(page, { address, password: newPassword() }, 'create');
    await look(act === 'create' ? 'verify' : 'recovery-code');
    for (let tries = 0; tries < 3; tries++) { await type(page, 'code', wrong); await press(page, 'submit'); await says(page, 'code_wrong'); await look(act === 'create' ? 'verify' : 'recovery-code'); }
    await type(page, 'code', wrong); await press(page, 'submit');
    await look(act === 'create' ? 'verify-again' : 'recovery');
    return seen;
  };
  const taken = await through('create', member.address), free = await through('create', newAddress());
  expect(taken).toEqual(free);
  const known = await through('recover', member.address), unknown = await through('recover', newAddress());
  expect(known).toEqual(unknown);
  expect(new Set([taken.length, known.length])).toEqual(new Set([10]));
});

test('each field says what it is for, so that a phone or a browser can fill it', async ({ page }) => {
  await page.goto('/');
  const filled = async () => page.locator('input').filter({ visible: true }).evaluateAll(nodes => nodes.map(node => `${(node as HTMLInputElement).type} ${node.getAttribute('autocomplete')}`));
  await expect(screen(page, 'account')).toBeVisible();
  expect(await filled()).toEqual(['email email', 'password new-password']);
  await press(page, 'mode-sign-in');
  expect(await filled()).toEqual(['email username', 'password current-password']);
  await press(page, 'recover'); await expect(screen(page, 'recovery')).toBeVisible();
  expect(await filled()).toEqual(['email username']);
  await type(page, 'email', newAddress()); await press(page, 'submit'); await expect(screen(page, 'recovery-code')).toBeVisible();
  expect(await filled()).toEqual(['text one-time-code']);
});

// -- Check 14 ------------------------------------------------------------------------------

const leaves = (node: object): string[] => Object.values(node).flatMap(value => typeof value === 'object' ? leaves(value) : [value as string]);
const COLOURS = [...new Set(leaves(theme.color))].map(hex => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`);
const STYLES = Object.values(theme.type).map(style => `${style.fontSize}px/${style.lineHeight}px ${'letterSpacing' in style ? `${style.letterSpacing}px` : 'normal'} ${style.fontFamily}`);
expect(Object.keys(fontFamilies).length).toBeGreaterThan(0);

/** Text at 200%, with its letter spacing doubled too, as Android does it. React Native Web always reports the phone's setting as 1. */
const scaleText = (page: Page, factor: number) => page.evaluate(by => {
  // A title is an `h1`, so the elements are taken by what they hold and not by their name.
  const nodes = [...document.querySelectorAll<HTMLElement>('#root *')].filter(node => node instanceof HTMLInputElement || [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE)).map(node => { const css = getComputedStyle(node); return [node, parseFloat(css.fontSize), parseFloat(css.lineHeight), parseFloat(css.letterSpacing)] as const; });
  for (const [node, size, line, spacing] of nodes) { node.style.fontSize = `${size * by}px`; if (line) node.style.lineHeight = `${line * by}px`; if (spacing) node.style.letterSpacing = `${spacing * by}px`; }
}, factor);
/** Nothing is cut, leaves the page or lies over other words; no word that fits across the page is split; each target has its 48 points. */
const faults = (page: Page, usual: boolean) => page.evaluate(({ colours, styles, checkStyles }) => {
  const found: string[] = [], shown = (node: Element) => node.checkVisibility() && !node.closest('[aria-hidden="true"]');
  for (const node of [...document.querySelectorAll('[role="button"], [role="radio"], button, input')].filter(shown)) {
    const { width, height } = node.getBoundingClientRect();
    if (width < 48 || height < 48) found.push(`target ${width} by ${height}: ${node.getAttribute('data-testid')}`);
  }
  const boxes: { name: string; box: DOMRect }[] = [], range = document.createRange();
  for (const node of [...document.querySelectorAll<HTMLElement>('#root *')].filter(shown)) for (const child of node.childNodes) {
    const text = child.nodeType === Node.TEXT_NODE ? child.textContent ?? '' : '';
    if (!text.trim()) continue;
    const css = getComputedStyle(node), name = text.slice(0, 40);
    range.selectNodeContents(child);
    const box = range.getBoundingClientRect();
    boxes.push({ name, box });
    if (box.left < -0.5 || box.right > window.innerWidth + 0.5 || node.scrollWidth > node.clientWidth + 1) found.push(`cut: ${name}`);
    if (checkStyles && !colours.includes(css.color)) found.push(`colour ${css.color}: ${name}`);
    if (checkStyles && !styles.includes(`${css.fontSize}/${css.lineHeight} ${css.letterSpacing} ${css.fontFamily.split(',')[0]!.replace(/"/g, '')}`)) found.push(`style ${css.fontSize} ${css.fontFamily}: ${name}`);
    // A line may end after a dash, as it may at a space.
    for (const { 0: word, index } of text.matchAll(/[^\s-]+-?/g)) {
      range.setStart(child, index); range.setEnd(child, index + word.length);
      if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size < 2) continue;
      const whole = node.cloneNode(false) as HTMLElement;
      whole.removeAttribute('id'); whole.textContent = word; whole.style.cssText += ';position:absolute;white-space:nowrap;width:auto;max-width:none;visibility:hidden';
      node.parentElement!.append(whole);
      const width = whole.getBoundingClientRect().width; whole.remove();
      // A word as wide as the page itself, to one point, does not fit across it. "password." is 320 or 321 at 200%, by the browser's revision.
      if (width < window.innerWidth - 1) found.push(`split: ${word} (${Math.round(width)} wide)`);
    }
  }
  boxes.forEach((one, at) => boxes.slice(at + 1).forEach(two => {
    if (Math.min(one.box.right, two.box.right) - Math.max(one.box.left, two.box.left) > 1 && Math.min(one.box.bottom, two.box.bottom) - Math.max(one.box.top, two.box.top) > 1) found.push(`over each other: ${one.name} / ${two.name}`);
  }));
  if (document.documentElement.scrollWidth > window.innerWidth) found.push('the page scrolls sideways');
  return found;
}, { colours: COLOURS, styles: STYLES, checkStyles: usual });

test('at 320 points, with text and its letter spacing at 200%, the six screens hold in each of their main states', async ({ page }) => {
  await room('auth/signup', 1);
  // What a locked phone does to its secure storage, done to the stand-in: its entries are in a Map of the page's.
  await page.addInitScript(() => {
    const { get, set } = Map.prototype, locked = { read: true, write: false }; Object.assign(window, { locked });
    const entry = (name: unknown) => typeof name === 'string' && name.startsWith('stand-in:glow.session');
    Map.prototype.get = function (name: unknown) { if (locked.read && entry(name)) throw new Error('locked'); return get.call(this, name) as unknown; };
    Map.prototype.set = function (name: unknown, value: unknown) { if (locked.write && entry(name)) throw new Error('locked'); return set.call(this, name, value) as Map<unknown, unknown>; };
  });
  const lock = (state: { read?: boolean; write?: boolean }) => page.evaluate(next => { Object.assign((window as unknown as { locked: object }).locked, next); }, state);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  let seen = 0;
  const holds = async (name: string, focused: 'title' | 'error') => {
    await expect(screen(page, name)).toBeVisible();
    await expect(focused === 'title' ? page.getByRole('heading').filter({ visible: true }) : page.getByRole('alert')).toBeFocused();
    await expect.poll(() => faults(page, true), name).toEqual([]);
    await scaleText(page, 2);
    await expect.poll(() => faults(page, false), `${name} at 200%`).toEqual([]);
    await scaleText(page, 0.5);
    seen += 1;
  };
  await holds('entry', 'error');
  await lock({ read: false });
  await press(page, 'sign-in-instead'); await opensOn(page, 'sign-in'); await holds('account', 'title');
  const person = { address: newAddress(), password: newPassword() };
  await details(page, { ...person, password: '' }, 'create'); await holds('account', 'error');
  await details(page, { ...person, password: newPassword().slice(0, 9) }, 'create'); await says(page, 'password_short'); await holds('account', 'error');
  await details(page, person, 'create'); await holds('verify', 'title');
  await type(page, 'code', otherCode(null)); await press(page, 'submit'); await says(page, 'code_wrong'); await holds('verify', 'error');
  await press(page, 'ask-again'); await holds('verify-again', 'title');
  await type(page, 'password', person.password); await press(page, 'submit'); await holds('verify-again', 'error');
  await press(page, 'have-code');
  // The server is asked about the account, and takes its time: the app is still opening.
  let answer = () => undefined as void;
  await page.route('**/account/access', async route => { await new Promise<void>(resolve => { answer = resolve; }); await route.continue(); }, { times: 1 });
  await lock({ write: true });
  await type(page, 'code', await mailedCode(person.address)); await press(page, 'submit'); await holds('opening', 'title');
  answer(); await holds('signed-in', 'title');
  await expect(active(page, 'account-not-kept')).toBeVisible();
  await page.route('**/auth/session', route => route.abort());
  await press(page, 'sign-out'); await expect(active(page, 'account-leaving')).toBeVisible(); await holds('account', 'title');
  await lock({ write: false }); await page.unroute('**/auth/session');
  await press(page, 'recover'); await holds('recovery', 'title');
  await type(page, 'email', ''); await press(page, 'submit'); await holds('recovery', 'error');
  await type(page, 'email', person.address); await press(page, 'submit'); await holds('recovery-code', 'title');
  await type(page, 'code', otherCode(null)); await press(page, 'submit'); await holds('recovery-code', 'error');
  await type(page, 'code', await mailedCode(person.address)); await press(page, 'submit'); await holds('reset-password', 'title');
  await press(page, 'submit'); await holds('reset-password', 'error');
  expect(seen).toBe(17);
  // The measure finds what it is there for: a word split that has room, words over each other, and a small target.
  await page.evaluate(() => {
    for (const title of document.querySelectorAll<HTMLElement>('[role="heading"]')) title.style.maxWidth = '60px';
    for (const button of document.querySelectorAll<HTMLElement>('[role="button"]')) Object.assign(button.style, { minHeight: '20px', padding: '0', marginTop: '-40px' });
  });
  const planted = await faults(page, true);
  for (const kind of ['split: password.', 'over each other: ', 'target ']) expect(planted.some(fault => fault.startsWith(kind)), kind).toBe(true);
});
