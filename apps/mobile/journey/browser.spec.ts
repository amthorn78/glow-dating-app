import { readFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { expect, test as base, type Page, type Request, type Route } from '@playwright/test';
import { LEAVING, NOTICES } from '../src/account/copy';
import { findAreas } from '../src/areas/names';
import { OWN, WORDS } from '../src/member/copy';
import { sayDate, sayMoment, sayTime } from '../src/member/typed';
import { SAFE_ROUTES } from '../src/onboarding/routes';
import { fontFamilies, theme } from '../src/theme/tokens';
import { counted, LEDGER, mailedCode, newAddress, newAnswers, newPassword, otherCode, record, recordAnswer, recordRequest, room } from './harness';
import { scan } from './scan';

// The account journey and the way in to a profile that shows, on the screens of `server` mode, against Glow's real
// server (AC1's brief, D6, D10 and D12; AC2's, D16 and AC2-B's checks). Every person is made up. A shown text is compared as it is; a value of the run never is, since a
// failure would print it.
const API = /\/(?:_allauth|api|health)\//;
const active = (page: Page, id: string | RegExp) => page.getByTestId(id).filter({ visible: true });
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
    const again = test.info().annotations.some(({ type: name }) => name === 'loads again'), texts = [...work];
    // The text of an answer that a reload cut off can stay away for good, and no event tells of it. So the fixture waits a few
    // seconds and counts what came. Only a case that loads its page again may miss some: such a text is in no ledger, and no scan
    // looks for it, as with one that the browser refuses to give.
    let came = 0;
    await Promise.race([Promise.all(texts.map(text => text.then(() => { came += 1; }))), new Promise(resolve => { setTimeout(resolve, 5_000); })]);
    if (!again) expect(texts.length - came, 'answers whose text never came').toBe(0);
    expect(foreign).toEqual([]);
    expect(unanswered).toEqual([]);
    expect(documents, 'the page is loaded once, and moves without a reload').toBeLessThanOrEqual(again ? 9 : 1);
    if (page.url().startsWith('http')) {
      const found = await page.evaluate(async () => ({ local: localStorage.length, session: sessionStorage.length, databases: (await indexedDB.databases()).length, caches: 'caches' in window ? (await caches.keys()).length : 0, state: JSON.stringify(history.state) }));
      shown.push(found.state);
      expect({ ...found, state: '' }).toEqual({ local: 0, session: 0, databases: 0, caches: 0, state: '' });
    }
    expect(await context.cookies()).toHaveLength(0);
    expect(scan(readFileSync(LEDGER, 'utf8'), [shown.join('\n')]).found).toEqual([0]);
  }, { auto: true }],
});

/** What this returns waits until no request of the page's own to the server has been on its way for half a second: after a sign-in the pages read, one reading after another. */
function readings(page: Page): () => Promise<void> {
  const flying = new Set<Request>(); let last = Date.now();
  page.on('request', request => { if (API.test(request.url())) { flying.add(request); last = Date.now(); } });
  const over = (request: Request) => { if (flying.delete(request)) last = Date.now(); };
  page.on('requestfinished', over); page.on('requestfailed', over);
  return () => expect.poll(() => flying.size === 0 && Date.now() - last >= 500, 'nothing is on its way any more').toBe(true);
}
type Person = { address: string; password: string };
async function details(page: Page, { address, password }: Person, act: 'create' | 'sign-in') {
  await expect(screen(page, 'account')).toBeVisible();
  await press(page, `mode-${act}`);
  await type(page, 'email', address); await type(page, 'password', password);
  await press(page, 'submit');
}
/** The app starts, and the two pages before an account are passed (AC2's brief, D14). */
async function start(page: Page, to: 'create' | 'sign-in' = 'create') {
  await page.goto('/');
  await expect(screen(page, 'welcome')).toBeVisible();
  if (to === 'sign-in') await press(page, 'go-sign-in'); else { await press(page, 'get-started'); await expect(screen(page, 'how-it-works')).toBeVisible(); await press(page, 'continue'); }
  await expect(screen(page, 'account')).toBeVisible();
}
/** Whoever has done no step of sign-up yet lands on the first one. */
const FIRST = 'date';
async function signUp(page: Page): Promise<Person> {
  await room('auth/signup', 1);
  const person = { address: newAddress(), password: newPassword() };
  await start(page);
  await details(page, person, 'create');
  await expect(screen(page, 'verify')).toBeVisible();
  return person;
}
async function confirm(page: Page, { address }: Person) {
  await type(page, 'code', await mailedCode(address)); await press(page, 'submit');
  await expect(screen(page, FIRST)).toBeVisible();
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
  await expect(page.getByRole('heading', { name: WORDS.adults, exact: true })).toBeFocused();
  await press(page, 'sign-out');
  await expect(page).toHaveURL(/\/account$/);
  await says(page, 'signed_out');
  await expect(active(page, 'account-leaving')).toHaveCount(0);
  // Whoever has the phone next does not read who left. A failure says how long the address is, and not which.
  await expect.poll(async () => (await active(page, 'email').inputValue()).length).toBe(0); await opensOn(page, 'sign-in');
  await details(page, person, 'sign-in');
  await expect(screen(page, FIRST)).toBeVisible();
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
  await expect(screen(page, FIRST)).toBeVisible();
  member = person;
});

test('a reload signs out here, since what stands in for a phone\'s secure storage is in the page\'s memory alone', async ({ page }) => {
  test.info().annotations.push({ type: 'loads again' });
  await start(page, 'sign-in');
  await details(page, member, 'sign-in');
  await expect(screen(page, FIRST)).toBeVisible();
  await page.goto('/');
  // After a restart the pages before an account are there again: nothing says that somebody was here.
  await expect(screen(page, 'welcome')).toBeVisible();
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
  await closed('/account', 'welcome'); await press(page, 'get-started'); await closed('/account', 'how-it-works'); await press(page, 'continue');
  await closed('/account', 'account'); await opensOn(page, 'create');
  await press(page, 'recover'); await closed('/recovery', 'recovery');
  await press(page, 'leave'); await opensOn(page, 'sign-in');
  await details(page, member, 'sign-in'); await closed('/', FIRST);
  await press(page, 'sign-out');
  await room('auth/signup', 1);
  await details(page, { address: newAddress(), password: newPassword() }, 'create'); await closed('/verify', 'verify');
});

test('after a wrong code, one that is spent, a refused password, a limit and ten seconds too few, the screen says what to do, and the person goes on', async ({ page }) => {
  await room('auth/signup', 2);
  await start(page);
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
  await expect(screen(page, FIRST)).toBeVisible();
});

test('after a server\'s fault and with no connection, the screen says what to do; a sign-out then closes at once and is finished later', async ({ page }) => {
  // The request reaches the server; its answer is lost, or comes back as a fault.
  const lose = (route: Route) => route.abort('connectionfailed');
  const fault = async (route: Route) => { const response = await route.fetch(); await route.fulfill({ response, status: 503, body: JSON.stringify({ contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', code: 'provider_unavailable', retryable: true }) }); };
  const LOGIN = '**/auth/login', ACCESS = '**/account/access', REFRESH = '**/tokens/refresh', SESSION = '**/auth/session';
  // Any answered request sets an unfinished sign-out off, one that the page still had on its way too. So nothing is on its way at either sign-out.
  const read = readings(page);
  await start(page, 'sign-in');
  await page.route(LOGIN, lose, { times: 1 }); await details(page, member, 'sign-in'); await says(page, 'no_answer');
  await page.route(LOGIN, fault, { times: 1 }); await details(page, member, 'sign-in'); await says(page, 'fault');
  // The sign-in worked, and the server's word about the account did not come: no signed-in screen without it.
  await page.route(ACCESS, lose, { times: 1 }); await details(page, member, 'sign-in');
  await expect(screen(page, 'entry')).toBeVisible(); await says(page, 'cannot_reach');
  await page.route(ACCESS, fault, { times: 1 }); await press(page, 'try-again'); await says(page, 'cannot_open');
  await press(page, 'try-again');
  await expect(screen(page, FIRST)).toBeVisible(); await read();
  await page.route(SESSION, lose); await page.route(REFRESH, lose);
  await press(page, 'sign-out');
  await expect(screen(page, 'account')).toBeVisible();
  await expect(page.getByTestId(`screen-${FIRST}`)).toHaveCount(0);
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
  await expect(screen(page, FIRST)).toBeVisible(); await read();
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
    // The answer's body is read, or the end of the case would wait for it and name a second place.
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
    await start(page);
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
  await start(page);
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

// -- The way in (AC2's brief, AC2-B's checks) ------------------------------------------------

/** What this member types, made up, each in the ledger as the request has it and as it is typed. */
function answersOf() {
  const { birth_date, local_time, place_label, display_name } = newAnswers(), said = { date: sayDate(birth_date), time: sayTime(local_time) };
  record('date', said.date); record('time', said.time);
  return { ...said, place: place_label, name: display_name };
}
type Answers = ReturnType<typeof answersOf>;
/** The ten categories, as the server names them: no page of sign-up says one (SU-1). */
const CATEGORIES = /CATEGORIES[^=]*=\s*\(([^)]*)\)/.exec(readFileSync('../../services/api/glow_domain/priorities.py', 'utf8'))![1]!.match(/[a-z]+(?=")/g)!;
expect(CATEGORIES).toHaveLength(10);
const NUMBERS: Record<string, number> = { date: 1, consent: 1, 'looking-for': 2, 'about-you': 3, 'private-questions': 3, 'whom-to-meet': 4, birth: 5, 'change-date': 5, 'time-help': 5, area: 6, photo: 7 };
/** A page of sign-up is there and has read what it shows: its step, its focus, its way out, and no category. */
async function stands(page: Page, name: string, focus = true) {
  await expect(screen(page, name)).toBeVisible();
  await expect(active(page, 'page-loading')).toHaveCount(0);
  if (name in NUMBERS) await expect(active(page, 'step')).toHaveText(`Step ${NUMBERS[name]} of 7`);
  if (focus) await expect(page.getByRole('heading').filter({ visible: true })).toBeFocused();
  await expect(active(page, 'sign-out')).toBeVisible();
  const words = (await screen(page, name).innerText()).toLowerCase().split(/[^a-z]+/);
  expect(CATEGORIES.filter(category => words.includes(category)), name).toEqual([]);
}
/** Whether a part of the page has these words. */
const includes = (page: Page, id: string, words: string) => expect.poll(async () => (await active(page, id).allInnerTexts()).some(text => text.includes(words)), id).toBe(true);
const told = (page: Page, words: string) => expect(active(page, 'said')).toContainText(words);
/** Each step by its own page, as a person fills it in. */
const FILL: Record<string, (page: Page, answers: Answers, answer: string) => Promise<void>> = {
  date: async (page, { date }) => { await type(page, 'date', date); await press(page, 'continue'); },
  consent: async page => { await press(page, 'agree'); await press(page, 'continue'); },
  'looking-for': async (page, _, answer) => { await press(page, `looking-for-${answer}`); await press(page, 'continue'); },
  'about-you': async (page, { name }) => { await type(page, 'name', name); await press(page, 'gender-woman'); await press(page, 'continue'); },
  'private-questions': async page => { await press(page, 'agree'); await press(page, 'question-orientation'); await press(page, 'orientation-queer'); await press(page, 'keep-answer'); await press(page, 'question-relationship_status'); await press(page, 'relationship_status-single'); await press(page, 'keep-answer'); await press(page, 'continue'); },
  'whom-to-meet': async page => { await press(page, 'continue'); },
  birth: async (page, { time, place }) => { await type(page, 'time', time); await press(page, 'precision-approximate'); await type(page, 'place', place); await press(page, 'continue'); await expect(active(page, 'check')).toBeVisible(); await press(page, 'save-birth'); },
  area: async page => { await type(page, 'search', 'Abilene'); await press(page, `area-${findAreas('Abilene')[0]!.id}`); await press(page, 'continue'); },
};
const ROMANCE = 'romantic-relationship', PATH = ['date', 'consent', 'looking-for', 'about-you', 'private-questions', 'whom-to-meet', 'birth', 'area', 'photo'];
/** From where the page is to the named one, a step after another. */
async function walk(page: Page, from: string, to: string, answers: Answers, answer: string) {
  for (const name of PATH.slice(PATH.indexOf(from), PATH.indexOf(to))) { if (name === 'private-questions' && answer !== ROMANCE) continue; await stands(page, name); await FILL[name]!(page, answers, answer); }
  await stands(page, to);
}
/** The commands that go out, each by what it asks for. A photo's bytes are one too. */
function commands(page: Page) {
  const sent: string[] = [];
  page.on('request', request => {
    if (request.method() === 'PUT') sent.push('upload');
    if (request.method() !== 'POST' || !/\/api\/v1\//.test(request.url())) return;
    const { operation, field, action } = request.postDataJSON() as { operation: string; field?: string; action?: string };
    sent.push(field ?? (operation === 'media' ? action! : operation));
  });
  return sent;
}
/** A small photo of one grey, made here. */
let greys = 0;
function photo() {
  const chunk = (kind: string, body: Buffer) => { const data = Buffer.concat([Buffer.from(kind), body]), all = Buffer.alloc(data.length + 8); all.writeUInt32BE(body.length); data.copy(all, 4); all.writeUInt32BE(crc32(data), data.length + 4); return all; };
  const size = Buffer.alloc(13); size.writeUInt32BE(1, 0); size.writeUInt32BE(1, 4); size.writeUInt8(8, 8);
  return { name: 'a.png', mimeType: 'image/png', buffer: Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', size), chunk('IDAT', deflateSync(Buffer.from([0, ++greys]))), chunk('IEND', Buffer.alloc(0))]) };
}
async function choose(page: Page, by: string, file = photo(), places = active(page, by)) { const chooser = page.waitForEvent('filechooser'); await places.click(); await (await chooser).setFiles(file); }
/** The photos page has a place to press for each photo there is room for: the first of them. */
const chooseThere = (page: Page) => choose(page, 'add-photo', photo(), active(page, 'add-photo').first());
const state = (page: Page, words: string) => expect(active(page, 'photo-state')).toHaveText(words);
const again = async (page: Page, person: Person) => { await room('auth/login', 1); await press(page, 'sign-out'); await details(page, person, 'sign-in'); };
/** The next answers of a route, changed as they pass. */
const change = (page: Page, route: string, by: (data: Record<string, unknown>) => void, times?: number) => page.route(route, async (each: Route) => {
  if (each.request().method() !== 'GET') return each.fallback();
  const response = await each.fetch(), body = await response.json() as { data: Record<string, unknown> };
  by(body.data); await each.fulfill({ response, body: JSON.stringify(body) });
}, times ? { times } : {});

test('from the welcome through the seven steps and the page that waits to a profile that is ready; a sign-out and a sign-in open each step again, and "Back" keeps what was saved', async ({ page }) => {
  test.setTimeout(240_000);
  const sent = commands(page), person = await signUp(page), answers = answersOf();
  await confirm(page, person);
  await expect(active(page, 'back')).toHaveCount(0);
  for (const name of PATH.slice(0, -1)) {
    await stands(page, name);
    // From step 3 before its save it is step 2 again, whose answer waited in memory (D11).
    await again(page, person);
    if (name === 'about-you') { await stands(page, 'looking-for'); await FILL['looking-for']!(page, answers, ROMANCE); }
    await stands(page, name);
    await FILL[name]!(page, answers, ROMANCE);
  }
  await stands(page, 'photo'); await again(page, person); await stands(page, 'photo');
  expect(sent).toEqual(['adult_check', 'consent', 'profile', 'looking_for', 'gender', 'sensitive_consent', 'orientation', 'relationship_status', 'filters', 'preferences', 'birth_input', 'area']);
  // Back to the first page and forward again. What was saved is there, and only step 4 saves once more.
  for (const name of [...PATH].reverse().slice(1)) { await press(page, 'back'); await stands(page, name); }
  expect(await active(page, 'birth-date').innerText() === answers.date, 'the date stands as text').toBe(true);
  await expect(active(page, 'date')).toHaveCount(0);
  await expect(active(page, 'back')).toHaveCount(0);
  for (const name of PATH.slice(0, -1)) {
    await stands(page, name);
    if (name === 'consent') await expect(active(page, 'consent-given')).toHaveText(OWN.consent_given);
    if (name === 'looking-for') await expect(active(page, `looking-for-${ROMANCE}`)).toBeChecked();
    if (name === 'about-you') { expect(await active(page, 'name').inputValue() === answers.name, 'the name').toBe(true); await expect(active(page, 'gender-woman')).toBeChecked(); }
    if (name === 'private-questions') { await expect(active(page, 'consent-given')).toHaveText(OWN.consent_given); for (const [question, answer] of [['orientation', 'Queer'], ['relationship_status', 'Single']]) await includes(page, `question-${question}`, answer!); }
    if (name === 'birth') { expect(await active(page, 'time').inputValue() === answers.time && await active(page, 'place').inputValue() === answers.place, 'the time and the place').toBe(true); await expect(active(page, 'precision-approximate')).toBeChecked(); }
    await press(page, 'continue');
  }
  await stands(page, 'photo');
  expect(sent.splice(0).slice(12)).toEqual(['filters', 'preferences']);
  await press(page, 'continue'); await told(page, OWN.no_photo);
  await choose(page, 'add-photo'); await expect(active(page, 'photo')).toBeVisible(); await press(page, 'continue');
  await expect(screen(page, 'ready')).toBeVisible({ timeout: 40_000 });
  await expect(page.getByRole('heading', { name: WORDS.ready, exact: true })).toBeFocused();
  await press(page, 'to-your-page');
  await expect(active(page, 'who-sees')).toHaveText(WORDS.shown);
  expect(sent).toEqual(['request_upload', 'upload']);
  // Another sign-in, and the page that comes once does not come again.
  await again(page, person); await expect(screen(page, 'own')).toBeVisible();
});

test('romance with the page of the private questions skipped after the box was ticked, and with "Continue" and nothing chosen, sends nothing; each other answer meets no such page', async ({ page }) => {
  test.setTimeout(150_000); test.info().annotations.push({ type: 'loads again' });
  await room('auth/signup', 4);
  const sent = commands(page);
  for (const answer of [ROMANCE, 'friendship', 'professional-connection', 'creative-collaboration']) {
    const person = await signUp(page), answers = answersOf(); await confirm(page, person); sent.length = 0;
    await walk(page, 'date', answer === ROMANCE ? 'private-questions' : 'whom-to-meet', answers, answer);
    expect(sent).toEqual(['adult_check', 'consent', 'profile', 'looking_for', 'gender']);
    if (answer === ROMANCE) {
      // Closed until the box is ticked, and nothing on it looks required.
      await expect(active(page, 'question-orientation')).toBeDisabled(); await expect(active(page, 'question-orientation')).toContainText(WORDS.not_answered);
      await press(page, 'agree'); await press(page, 'question-orientation'); await press(page, 'orientation-gay'); await press(page, 'keep-answer');
      await press(page, 'skip'); await stands(page, 'whom-to-meet');
      await press(page, 'back'); await stands(page, 'private-questions'); await expect(active(page, 'question-orientation')).toContainText(WORDS.not_answered);
      await press(page, 'agree'); await press(page, 'continue'); await stands(page, 'whom-to-meet');
      expect(sent).toHaveLength(5);
    }
    await press(page, 'genders-man'); await expect(active(page, 'genders-all')).not.toBeChecked(); await press(page, 'genders-man');
    await press(page, 'continue'); await told(page, WORDS.no_gender);
    await press(page, 'genders-man'); await type(page, 'age-from', '30'); await type(page, 'age-to', '20'); await press(page, 'continue'); await told(page, OWN.ages_wrong);
    await type(page, 'age-to', ''); await press(page, 'continue'); await stands(page, 'birth');
    expect(sent.slice(5)).toEqual(['filters', 'preferences']);
  }
});

test('"Skip this page" is in view as the page opens, with the server\'s own consent text, also at 320 points with text at 200%; a page of which all is saved says so while Glow cannot be asked what comes next, and its own button then leads on', async ({ page }) => {
  await room('auth/signup', 1);
  const sent = commands(page), person = await signUp(page), answers = answersOf(); await confirm(page, person);
  await walk(page, 'date', 'private-questions', answers, ROMANCE);
  /** Whole, inside the window, and what a finger there would meet; nothing was scrolled for it. */
  const inView = async (what: string) => {
    await expect(active(page, 'skip'), what).toBeInViewport({ ratio: 1 });
    expect(await active(page, 'skip').evaluate(node => { const { left, top, width, height } = node.getBoundingClientRect(); return node.contains(document.elementFromPoint(left + width / 2, top + height / 2)); }), what).toBe(true);
    expect(await screen(page, 'private-questions').evaluate(node => [...node.querySelectorAll('*')].filter(each => each.scrollTop > 0).length), what).toBe(0);
  };
  const consent = await active(page, 'consent-text').innerText(); expect(consent.length, 'the server\'s own text').toBeGreaterThan(300);
  await inView('at 390 by 844');
  await page.setViewportSize({ width: 320, height: 568 }); await scaleText(page, 2); await inView('at 320 by 568, with text at 200%'); await scaleText(page, 0.5); await page.setViewportSize({ width: 390, height: 844 });
  await press(page, 'skip'); await stands(page, 'whom-to-meet');
  // Both saves of step 4 take effect, and nothing can be read after them.
  let saved = false; const blind = (route: Route) => { if (route.request().method() !== 'GET') { if (route.request().url().endsWith('profile/preferences')) saved = true; return route.fallback(); } return saved ? route.abort('connectionfailed') : route.fallback(); };
  await page.route('**/api/v1/**', blind); sent.length = 0;
  for (const turn of ['first', 'second']) { await press(page, 'continue'); await told(page, OWN.saved_on); await expect(active(page, 'continue'), turn).toBeEnabled(); await expect(screen(page, 'whom-to-meet')).toBeVisible(); }
  await page.unroute('**/api/v1/**', blind); await press(page, 'continue'); await stands(page, 'birth');
  expect(sent).toEqual(['filters', 'preferences']);
});

test('a date that is none, impossible, future or under 18 is refused in words; a date under 18 at "Change the date" ends the check, and the way on is the right date and then the details, with no correction left', async ({ page }) => {
  test.setTimeout(180_000);
  const sent = commands(page), person = await signUp(page), answers = answersOf(), other = answersOf();
  await confirm(page, person); await stands(page, 'date');
  for (const [typed, words] of [['', OWN.date_missing], ['soon', OWN.date_unclear], ['February 30, 1994', OWN.no_such_date], ['January 1, 2126', WORDS.not_come]] as const) {
    await type(page, 'date', typed); await press(page, 'continue'); await told(page, words);
    await expect(page.getByRole('alert')).toBeFocused(); await expect(screen(page, 'date')).toBeVisible();
  }
  expect(sent).toEqual(['adult_check']);
  await type(page, 'date', 'January 1, 2015'); await expect(active(page, 'date-reads')).toContainText('January 1, 2015. That makes you'); await press(page, 'continue');
  await expect(screen(page, 'under-18')).toBeVisible(); await expect(active(page, 'typed-wrong')).toHaveText(WORDS.typed_wrong);
  await press(page, 'enter-again'); await stands(page, 'date'); expect((await active(page, 'date').inputValue()).length).toBe(0);
  await walk(page, 'date', 'birth', answers, 'friendship');
  // The help page, and back to what was typed.
  await type(page, 'place', answers.place); await press(page, 'time-help'); await stands(page, 'time-help'); await press(page, 'back'); await stands(page, 'birth');
  expect(await active(page, 'place').inputValue() === answers.place, 'the place is still there').toBe(true);
  sent.length = 0;
  await type(page, 'time', answers.time); await press(page, 'precision-known'); await press(page, 'continue');
  await expect(active(page, 'check-takes')).toHaveText(WORDS.correct_once);
  const shown = await active(page, 'check-details').innerText(); expect([answers.date, answers.time, answers.place].every(each => shown.includes(each)), 'all three are shown').toBe(true);
  await press(page, 'keep-editing'); await expect(active(page, 'check')).toHaveCount(0); expect(sent).toEqual([]);
  await press(page, 'continue'); await press(page, 'save-birth'); await stands(page, 'area'); expect(sent).toEqual(['birth_input']);
  // Back at step 5 the date can be changed once.
  await press(page, 'back'); await stands(page, 'birth'); await press(page, 'change-date'); await stands(page, 'change-date');
  await type(page, 'date', 'January 1, 2015'); await press(page, 'continue');
  await expect(screen(page, 'under-18')).toBeVisible(); await expect(active(page, 'typed-wrong')).toHaveText(WORDS.typed_wrong_counts);
  await press(page, 'enter-again'); await stands(page, 'date'); await type(page, 'date', other.date); await press(page, 'continue');
  await stands(page, 'birth'); await expect(page.getByRole('heading', { name: WORDS.once_more, exact: true })).toBeVisible();
  await expect(active(page, 'change-date')).toHaveCount(0); await expect(active(page, 'corrections')).toHaveText(`${WORDS.date_stays} ${WORDS.free}`);
  await press(page, 'continue'); await expect(active(page, 'check-takes')).toHaveText(WORDS.used_check); await press(page, 'save-birth'); await stands(page, 'area');
  await press(page, 'back'); await stands(page, 'birth');
  await expect(active(page, 'corrections')).toHaveText(OWN.details_closed); await expect(active(page, 'time')).toHaveCount(0); await expect(active(page, 'change-date')).toHaveCount(0);
});

test('each step waits, says what went wrong and goes on: with a list that did not load, an answer that was lost, a server that cannot, a photo that did not finish or was not approved, and an account that is closed', async ({ page }) => {
  test.setTimeout(240_000);
  const lose = (route: Route) => route.abort('connectionfailed'), cannot = (route: Route) => route.request().method() === 'GET' ? route.fallback() : route.fulfill({ status: 503, headers: { 'x-correlation-id': 'made-up' }, contentType: 'application/json', body: JSON.stringify({ contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', code: 'provider_unavailable', retryable: true }) });
  /** The next save at this address meets that, and the reading after it is let through. */
  const meets = async (path: string, by: (route: Route) => unknown) => { let used = false; await page.route(`**/api/v1/${path}`, route => { if (used || route.request().method() === 'GET') return route.fallback(); used = true; return by(route); }); };
  const person = await signUp(page), answers = answersOf(); await confirm(page, person);
  for (const [name, path, words] of [['date', 'eligibility/adult', OWN.unavailable], ['consent', 'consent', OWN.unavailable], ['about-you', 'profile', OWN.unavailable], ['whom-to-meet', 'profile/preferences', `${OWN.unavailable} ${OWN.saved_already(OWN.parts.filters)}`], ['birth', 'birth-input', OWN.unavailable], ['area', 'profile/area', OWN.unknown]] as const) {
    if (name === 'about-you') {
      // The answers of step 2 are the server's. While they are on their way the page says so, and "Continue" is not open yet.
      await stands(page, 'looking-for'); await press(page, 'back'); await stands(page, 'consent');
      let answer = () => undefined as void; const until = new Promise<void>(resolve => { answer = resolve; });
      await page.route('**/api/v1/profile/catalog', async route => { await until; await route.fallback(); }, { times: 1 });
      await press(page, 'continue'); await expect(active(page, 'page-loading')).toHaveText(WORDS.loading_choices); await expect(active(page, 'continue')).toBeDisabled(); answer();
      await stands(page, 'looking-for', false);
      // Where they cannot be read at all it says so and offers to ask again, and so does the app where it cannot tell which page is next.
      for (const [route, name, words] of [['**/api/v1/profile/catalog', 'looking-for', WORDS.choices_not_loaded], ['**/api/v1/profile/completion', 'not-read', OWN.not_loaded]] as const) {
        await page.route(route, lose); await again(page, person);
        await expect(screen(page, name)).toBeVisible(); await expect(active(page, 'page-not-loaded')).toContainText(words); await expect(active(page, 'sign-out')).toBeVisible();
        await page.unroute(route, lose); await press(page, 'ask-again'); await stands(page, 'looking-for', false); await expect(active(page, 'looking-for-friendship')).toBeVisible();
      }
      await FILL['looking-for']!(page, answers, 'friendship');
    }
    await stands(page, name);
    await meets(path, name === 'area' ? lose : cannot);
    await FILL[name]!(page, answers, 'friendship');
    await told(page, words); await expect(page.getByRole('alert')).toBeFocused(); await expect(screen(page, name)).toBeVisible();
    // What was typed is still there, and the same button goes on.
    if (name === 'area') await expect(page.getByRole('radio', { checked: true })).toBeVisible();
    await press(page, 'continue'); if (name === 'birth') await press(page, 'save-birth');
  }
  await stands(page, 'photo');
  // A file that is no photo; one whose bytes never arrive; and the same picture once more, in its place.
  await choose(page, 'add-photo', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.alloc(80, 7) }); await told(page, OWN.photo_unsupported);
  await page.route('**/photo-upload', lose, { times: 1 });
  await choose(page, 'add-photo'); await told(page, WORDS.did_not_finish); await state(page, WORDS.not_finished);
  await press(page, 'continue'); await told(page, WORDS.did_not_finish);
  // Glow's check says no: that answer cannot be had from the run's own worker, so it is put into two readings.
  const media = '**/api/v1/media', completion = '**/api/v1/profile/completion', refused = async () => {
    await change(page, media, data => { for (const item of data.items as Record<string, unknown>[]) if (item.state !== 'removal_pending') Object.assign(item, { state: 'rejected', approved_delivery_ref: null }); });
    await change(page, completion, data => { Object.assign(data, { visibility: 'incomplete', missing: ['photo'] }); });
  };
  await refused();
  await press(page, 'photo-again'); await state(page, WORDS.not_approved); await told(page, WORDS.was_not_approved);
  await expect(active(page, 'remove-photo')).toBeVisible(); await expect(active(page, 'another-photo')).toBeVisible();
  // While it is checked the page waits, says when nobody answers, and asks again when the person does.
  await page.unroute(media); await page.unroute(completion);
  await change(page, completion, data => { Object.assign(data, { visibility: 'incomplete', missing: ['photo'] }); });
  await change(page, media, data => { for (const item of data.items as Record<string, unknown>[]) if (item.state === 'approved') Object.assign(item, { state: 'review_pending', approved_delivery_ref: null }); });
  await choose(page, 'another-photo'); await state(page, WORDS.being_checked); await press(page, 'continue'); await expect(screen(page, 'waiting')).toBeVisible(); await expect(active(page, 'check-photo')).toContainText(WORDS.being_checked); await expect(active(page, 'check-chart')).toContainText(WORDS.done);
  await page.route(completion, lose); await press(page, 'check-now'); await told(page, OWN.cannot_reach); await page.unroute(completion);
  await change(page, completion, data => { data.visibility = 'restricted'; }); await press(page, 'check-now');
  await expect(screen(page, 'closed')).toBeVisible(); await expect(screen(page, 'closed')).toContainText(OWN.closed_text);
  // The page that waited has gone, and so have its questions: it would have asked after 2 seconds, and again 4 later.
  let asked = 0; page.on('request', request => { if (request.url().endsWith('profile/completion')) asked += 1; });
  await page.waitForTimeout(6_500); expect(asked, 'nothing is asked by itself').toBe(0);
  // After a sign-in a photo that was not approved stands at the member's own page, which says who sees the profile because of it, and leads to the photos.
  await page.unroute(completion); await page.unroute(media); await refused(); await again(page, person); await expect(screen(page, 'own')).toBeVisible();
  await expect(active(page, 'missing')).toHaveText(`${WORDS.not_shown} ${WORDS.photo_refused}`); await expect(active(page, 'who-sees')).toHaveCount(0);
  await press(page, 'put-right'); await expect(screen(page, 'photos')).toBeVisible(); await state(page, WORDS.not_approved); await expect(active(page, 'remove-photo')).toBeVisible();
  await page.unroute(completion); await page.unroute(media); await press(page, 'back'); await again(page, person); await expect(screen(page, 'own')).toBeVisible(); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown);
});

// -- Looking after it (AC2's brief, AC2-C's checks) ------------------------------------------

/** The member whose page the next cases look after, and what each case leaves of them for the one after it. */
let owner: Person;
/** A page that hangs from the member's own: it has read what it shows, its title has the focus, an arrow leads back, and it names no category. */
async function hangs(page: Page, name: string) {
  await expect(screen(page, name)).toBeVisible(); await expect(active(page, 'page-loading')).toHaveCount(0);
  await expect(page.getByRole('heading').filter({ visible: true }).first()).toBeFocused(); await expect(active(page, 'back')).toBeVisible(); await expect(active(page, 'step')).toHaveCount(0);
  const words = (await screen(page, name).innerText()).toLowerCase().split(/[^a-z]+/); expect(CATEGORIES.filter(category => words.includes(category)), name).toEqual([]);
}
/** The row opens its page; what is done there goes out with the page's own button, and the page before it stands again. */
async function look(page: Page, row: string, name: string, does: () => Promise<void> = async () => {}) { await press(page, `row-${row}`); await hangs(page, name); await does(); }
const saves = async (page: Page, before: string) => { await press(page, 'save'); await expect(screen(page, before)).toBeVisible(); await expect(active(page, 'said')).toHaveCount(0); };
const row = (page: Page, name: string, words: string) => includes(page, `row-${name}`, words);
/** The last answer of the server's own to each of these readings, in memory alone. */
function readBack(page: Page) {
  const held: Record<string, Record<string, unknown>> = {};
  page.on('response', response => { const path = /\/api\/v1\/profile\/(preferences|filters|starting-point|change-limits)$/.exec(response.url())?.[1]; if (path && response.ok()) void response.json().then((body: { data: Record<string, unknown> }) => { held[path] = body.data; }, () => undefined); });
  return { held, forget: () => { for (const path of Object.keys(held)) delete held[path]; } };
}
/** Whether a field holds just that, with none of it in what a failure prints. */
const holds = async (page: Page, id: string, value: string) => expect(await active(page, id).inputValue() === value, id).toBe(true);
const shows = async (page: Page, id: string, value: string) => expect((await active(page, id).innerText()).includes(value), id).toBe(true);
/** A save at this address is refused before the server hears of it. */
const refuses = (page: Page, address: string) => page.route(address, route => route.fulfill({ status: 409, headers: { 'x-correlation-id': 'made-up' }, contentType: 'application/json', body: JSON.stringify({ contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', code: 'state_conflict', retryable: false }) }));
const home = (page: Page) => expect(screen(page, 'own')).toBeVisible();

test('the page that comes once offers the rest; then each thing of the member\'s page is changed there, by one command of its own, and is read back after a new sign-in', async ({ page }) => {
  test.setTimeout(240_000);
  const sent = commands(page), answers = answersOf(), other = newAnswers(), time = sayTime(other.local_time); record('time', time);
  owner = await signUp(page); await confirm(page, owner);
  for (const name of PATH.slice(0, -1)) { await stands(page, name); if (name === 'private-questions') await press(page, 'skip'); else await FILL[name]!(page, answers, ROMANCE); }
  await stands(page, 'photo'); await choose(page, 'add-photo'); await expect(active(page, 'photo')).toBeVisible(); await press(page, 'continue'); await expect(screen(page, 'ready')).toBeVisible({ timeout: 40_000 });
  await expect(screen(page, 'ready')).toContainText(WORDS.ready_text); await expect(active(page, /^offer-/)).toHaveCount(4); sent.length = 0;
  await page.setViewportSize({ width: 320, height: 568 }); await expect.poll(() => faults(page, true), 'at 320 points').toEqual([]); await scaleText(page, 2); await expect.poll(() => faults(page, false), 'at 320 points with text at 200%').toEqual([]); await scaleText(page, 0.5); await page.setViewportSize({ width: 390, height: 844 });
  await press(page, 'offer-0'); await hangs(page, 'words'); await type(page, 'summary', other.summary); await saves(page, 'ready'); await expect(active(page, 'offer-0')).toContainText(WORDS.added);
  // From here the private page has the way back and nothing to skip.
  await press(page, 'offer-3'); await expect(screen(page, 'private-questions')).toBeVisible(); await expect(active(page, 'agree')).toBeVisible(); await expect(active(page, 'skip')).toHaveCount(0); await expect(active(page, 'step')).toHaveCount(0); await press(page, 'back');
  await expect(screen(page, 'ready')).toBeVisible(); await press(page, 'to-your-page'); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown); expect(sent.splice(0)).toEqual(['profile']);

  await look(page, 'profile', 'profile'); await row(page, 'field-gender', `Woman. ${OWN.is_not_shown}`); await row(page, 'field-orientation', WORDS.not_answered); await row(page, 'birth', WORDS.never_shown);
  await look(page, 'name', 'name', async () => { await type(page, 'name', other.display_name); await saves(page, 'profile'); });
  await look(page, 'field-gender', 'field-gender', async () => { await expect(active(page, 'last-change')).toHaveCount(0); await press(page, 'gender-man'); await type(page, 'own-words', other.own_words); await press(page, 'shows'); await expect(active(page, 'shows')).toContainText(WORDS.show_on); await saves(page, 'profile'); });
  await look(page, 'field-looking-for', 'field-looking-for', async () => { await press(page, 'kind-friendship'); await press(page, 'finer-long-term'); await expect(active(page, `kind-${ROMANCE}`)).toContainText(WORDS.comes_first); await saves(page, 'profile'); });
  expect(sent.splice(0)).toEqual(['profile', 'gender', 'looking_for']);
  // The two private fields open with their consent first. It goes out by itself, and only once the box is ticked.
  await look(page, 'field-orientation', 'private-consent', async () => { await press(page, 'save'); await told(page, WORDS.consent_missing); expect(sent).toEqual([]); await press(page, 'agree'); await press(page, 'save'); });
  await hangs(page, 'field-orientation'); expect(sent).toEqual(['sensitive_consent']); await press(page, 'orientation-queer'); await saves(page, 'profile');
  await look(page, 'field-relationship-status', 'field-relationship-status', async () => { await press(page, 'relationship_status-single'); await press(page, 'shows'); await saves(page, 'profile'); });
  await press(page, 'row-area'); await expect(screen(page, 'area')).toBeVisible(); await type(page, 'search', 'Portland'); await active(page, `area-${findAreas('Portland')[0]!.id}`).click(); await press(page, 'continue'); await expect(screen(page, 'profile')).toBeVisible();
  await press(page, 'row-birth'); await expect(screen(page, 'birth')).toBeVisible(); await expect(active(page, 'step')).toHaveCount(0); await type(page, 'time', time); await press(page, 'continue'); await expect(active(page, 'check')).toBeVisible(); await press(page, 'save-birth'); await expect(screen(page, 'profile')).toBeVisible();
  expect(sent.splice(0)).toEqual(['sensitive_consent', 'orientation', 'relationship_status', 'area', 'birth_input']);
  // Each page of whom they want to see says that it works both ways, and saves its own set alone: the command that goes out has the other three as they were. What the server holds then is read after the new sign-in, below.
  let held = {} as Record<string, readonly string[]>; const sets = (want: Record<string, readonly string[]>, what: string) => expect(JSON.stringify(Object.entries(held).sort()) === JSON.stringify(Object.entries(want).sort()), what).toBe(true); page.on('request', request => { if (request.method() === 'POST' && request.url().endsWith('profile/preferences')) held = Object.fromEntries((request.postDataJSON() as { selections: { dimension: string; accepted_option_ids: string[] }[] }).selections.map(({ dimension, accepted_option_ids }) => [dimension, accepted_option_ids])); });
  const own = [ROMANCE, 'friendship', 'long-term']; await press(page, 'back'); await home(page); await look(page, 'preferences', 'preferences'); await expect(active(page, 'row-see-distance')).toHaveCount(0);
  await look(page, 'see-gender', 'see-gender', async () => { await expect(active(page, 'both-ways')).toHaveText(WORDS.both_ways); await press(page, 'accepts-man'); await saves(page, 'preferences'); }); sets({ gender: ['man'], orientation: ['all'], looking_for: own, relationship_status: ['all'] }, 'the genders alone');
  await look(page, 'see-orientation', 'see-orientation', async () => { await expect(active(page, 'both-ways')).toHaveText(WORDS.both_ways); await press(page, 'accepts-queer'); await press(page, 'accepts-gay'); await saves(page, 'preferences'); });
  await look(page, 'see-relationship-status', 'see-relationship-status', async () => { await expect(active(page, 'both-ways')).toHaveText(WORDS.both_ways); await press(page, 'accepts-single'); await saves(page, 'preferences'); }); sets({ gender: ['man'], orientation: ['queer', 'gay'], looking_for: own, relationship_status: ['single'] }, 'the two private sets too');
  await look(page, 'see-looking-for', 'see-looking-for', async () => { await expect(active(page, 'both-ways')).toHaveText(WORDS.both_ways); await expect(active(page, 'goes-together')).toHaveCount(0); await press(page, 'accepts-long-term'); await saves(page, 'preferences'); }); sets({ gender: ['man'], orientation: ['queer', 'gay'], looking_for: own.slice(0, 2), relationship_status: ['single'] }, 'what people look for');
  // The set was just their own answers, and by now it is another one.
  await look(page, 'see-looking-for', 'see-looking-for', async () => { await expect(active(page, 'goes-together')).toHaveText(OWN.goes_together); }); await press(page, 'back');
  await look(page, 'see-ages', 'see-ages', async () => { await expect(active(page, 'both-ways')).toBeVisible(); await type(page, 'age-from', '30'); await type(page, 'age-to', '45'); await saves(page, 'preferences'); });
  expect(sent.splice(0)).toEqual(['preferences', 'preferences', 'preferences', 'preferences', 'filters']);
  await press(page, 'back'); await home(page); await look(page, 'photos', 'photos', async () => { await expect(active(page, 'photo')).toHaveCount(1); await chooseThere(page); await expect(active(page, 'photo')).toHaveCount(2); await expect(active(page, 'add-photo').first()).toBeEnabled(); }); expect(sent.splice(0)).toEqual(['request_upload', 'upload']); await press(page, 'back');

  // All of it is there after a new sign-in, and to look at it saves nothing.
  const back = readBack(page); await again(page, owner); await home(page); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown, { timeout: 40_000 });
  // What the server answers by then: each set, both ages, and that the set of what people look for no longer goes with the member's own answers.
  await expect.poll(() => ['preferences', 'filters', 'starting-point'].every(path => path in back.held), 'the readings of the member\'s own page').toBe(true); const { preferences, filters, 'starting-point': start_ } = back.held;
  held = Object.fromEntries((preferences!.selections as { dimension: string; accepted_option_ids: string[] }[]).map(({ dimension, accepted_option_ids }) => [dimension, accepted_option_ids])); sets({ gender: ['man'], orientation: ['queer', 'gay'], looking_for: own.slice(0, 2), relationship_status: ['single'] }, 'each set, as the server has it');
  expect([filters!.minimum_age === 30, filters!.maximum_age === 45, start_!.show_me_saved, start_!.looking_for_follows], 'both ages, and whose the sets are').toEqual([true, true, true, false]);
  await look(page, 'profile', 'profile'); await shows(page, 'row-name', other.display_name); await shows(page, 'row-words', other.summary); await row(page, 'field-gender', `Man. ${OWN.is_shown}`); await row(page, 'field-orientation', `Queer. ${OWN.is_not_shown}`); await row(page, 'field-relationship-status', `Single. ${OWN.is_shown}`); await row(page, 'field-looking-for', OWN.always_shown); await row(page, 'area', findAreas('Portland')[0]!.name.replace(' Metro Area', ''));
  await look(page, 'name', 'name', () => holds(page, 'name', other.display_name)); await press(page, 'back'); await look(page, 'words', 'words', () => holds(page, 'summary', other.summary)); await press(page, 'back');
  await look(page, 'field-gender', 'field-gender', async () => { await expect(active(page, 'gender-man')).toBeChecked(); await holds(page, 'own-words', other.own_words); await expect(active(page, 'shows')).toBeChecked(); }); await press(page, 'back');
  await look(page, 'field-looking-for', 'field-looking-for', async () => { for (const id of [`kind-${ROMANCE}`, 'kind-friendship', 'finer-long-term']) await expect(active(page, id)).toBeChecked(); await expect(active(page, `kind-${ROMANCE}`)).toContainText(WORDS.comes_first); }); await press(page, 'back');
  await press(page, 'row-birth'); await expect(active(page, 'corrections')).toHaveText(OWN.details_closed); for (const value of [time, answers.place]) await shows(page, 'screen-birth', value); await press(page, 'back'); await press(page, 'back');
  await look(page, 'preferences', 'preferences'); for (const [name, words] of [['see-gender', 'Man'], ['see-ages', 'Ages from 30 to 45'], ['see-orientation', 'Gay'], ['see-relationship-status', 'Single'], ['see-looking-for', 'Friendship']] as const) await row(page, name, words);
  await press(page, 'back'); await look(page, 'photos', 'photos', () => expect(active(page, 'photo')).toHaveCount(2)); await press(page, 'back'); await home(page); expect(sent).toEqual([]);
});

test('before the last change of an answer the page says so, and after it when the next one is possible, by the server\'s date; a refusal shows the server\'s new number, and own words and the switch can still be saved', async ({ page }) => {
  const sent = commands(page), limits = '**/api/v1/profile/change-limits', until = /^You can change this again from ([A-Z][a-z]+ \d{1,2}, \d{4}, \d{1,2}:\d\d [AP]M)\.$/, back = readBack(page), words = newAnswers().own_words;
  await start(page, 'sign-in'); await room('auth/login', 1); await details(page, owner, 'sign-in'); await home(page); await look(page, 'profile', 'profile');
  await look(page, 'field-gender', 'field-gender', async () => { await expect(active(page, 'last-change')).toHaveText(WORDS.last_change); await press(page, 'gender-non-binary'); await saves(page, 'profile'); });
  // The app is told of one change that is left, where the server has none: its refusal brings the server's own number.
  await page.route(limits, async route => { const response = await route.fetch(), body = await response.json() as { data: Record<string, unknown> }; body.data.gender = { changes_left: 1, next_change_at: null }; await route.fulfill({ response, body: JSON.stringify(body) }); }); await press(page, 'back'); await again(page, owner); await home(page); await look(page, 'profile', 'profile');
  await look(page, 'field-gender', 'field-gender', async () => { await expect(active(page, 'last-change')).toBeVisible(); await press(page, 'gender-woman'); await page.unroute(limits); await press(page, 'save'); await told(page, OWN.no_change_now); await expect(active(page, 'again-from')).toHaveText(until);
    // The very moment that the server names, on this machine's own clock, and never before it.
    const next = (back.held['change-limits']!.gender as { next_change_at: string }).next_change_at, said = until.exec(await active(page, 'again-from').innerText())![1]!; expect([said === sayMoment(next), Date.parse(said) >= Date.parse(next), Date.parse(said) - Date.parse(next) < 60_000], 'the moment of the next change').toEqual([true, true, true]);
    await includes(page, 'answer', 'Non-binary'); await expect(active(page, 'gender-woman')).toHaveCount(0); });
  await type(page, 'own-words', words); await press(page, 'shows'); await saves(page, 'profile'); await row(page, 'field-gender', `Non-binary. ${OWN.is_not_shown}`); expect(sent).toEqual(['gender', 'gender', 'gender']);
  await look(page, 'field-gender', 'field-gender', () => holds(page, 'own-words', words)); await press(page, 'back');
});

test('both consents are taken back and given again: what each removes is said first, nobody is told that others see the profile without the first, and once it is given again the profile shows with nothing left to press', async ({ page }) => {
  test.setTimeout(120_000);
  const sent = commands(page); await start(page, 'sign-in'); await room('auth/login', 1); await details(page, owner, 'sign-in'); await home(page); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown);
  // The one for the two private fields, from one of them.
  await look(page, 'profile', 'profile'); await look(page, 'field-orientation', 'field-orientation'); await press(page, 'take-back'); await expect(active(page, 'take-back-sheet')).toContainText(WORDS.withdraw_private); await press(page, 'keep-consent'); await expect(active(page, 'take-back-sheet')).toHaveCount(0); expect(sent).toEqual([]);
  await press(page, 'take-back'); await press(page, 'take-back-now'); await expect(screen(page, 'profile')).toBeVisible(); await told(page, WORDS.private_gone); for (const name of ['field-orientation', 'field-relationship-status']) await row(page, name, WORDS.not_answered);
  await press(page, 'back'); await look(page, 'preferences', 'preferences'); for (const name of ['see-orientation', 'see-relationship-status']) await row(page, name, WORDS.everyone); await row(page, 'see-gender', 'Man'); await press(page, 'back');
  // The onboarding consent, which the profile needs.
  await look(page, 'your-consent', 'your-consent'); await expect(active(page, 'consent-given')).toHaveText(OWN.consent_given); await press(page, 'take-back'); for (const words of [WORDS.stops_showing, WORDS.deletes_nothing, WORDS.again_shows]) await expect(active(page, 'take-back-sheet')).toContainText(words);
  // It takes effect, and its answer is lost, with every later reading of the consent and of who sees the profile: neither the one nor the other is said until the server was asked.
  const consent = '**/api/v1/consent', completion = '**/api/v1/profile/completion', lost = async (route: Route) => { if (route.request().method() !== 'GET') await route.fetch(); await route.abort('connectionfailed'); };
  for (const route of [consent, completion]) await page.route(route, lost); await press(page, 'take-back-now'); await home(page); await expect(active(page, 'unsure')).toHaveText(WORDS.consent_unknown); await expect(active(page, 'who-sees')).toHaveCount(0);
  // Nor can the consent's own page tell: it says so in the place of "You have agreed to this.", with one line and one button, and asks.
  await press(page, 'row-your-consent'); await hangs(page, 'your-consent'); await expect(active(page, 'unsure')).toHaveText(WORDS.consent_unknown); await expect(active(page, 'consent-given')).toHaveCount(0); await expect(active(page, 'page-old')).toHaveCount(0); await expect(active(page, 'take-back')).toBeVisible();
  for (const route of [consent, completion]) await page.unroute(route, lost); await press(page, 'check-again'); await expect(active(page, 'agree')).toBeVisible(); await expect(active(page, 'take-back')).toHaveCount(0); await expect(active(page, 'save-consent')).toHaveText(WORDS.save_consent); await press(page, 'back'); await home(page);
  await expect(active(page, 'missing')).toHaveText(WORDS.took_back); expect(sent.splice(0)).toEqual(['sensitive_consent', 'consent']);
  // A new sign-in opens the same page, and no step.
  await again(page, owner); await home(page); await expect(active(page, 'missing')).toHaveText(WORDS.took_back);
  await press(page, 'put-right'); await hangs(page, 'your-consent'); await press(page, 'save-consent'); await told(page, WORDS.consent_missing); await press(page, 'agree'); await press(page, 'save-consent'); await home(page); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown); await expect(active(page, 'missing')).toHaveCount(0);
  // The other one goes out by itself, for whom they see, with no answer of their own.
  await look(page, 'preferences', 'preferences'); await press(page, 'row-see-orientation'); await hangs(page, 'private-consent'); await press(page, 'agree'); await press(page, 'save'); await hangs(page, 'see-orientation'); await press(page, 'accepts-queer'); await saves(page, 'preferences'); await row(page, 'see-orientation', 'Queer');
  expect(sent.splice(0)).toEqual(['consent', 'sensitive_consent', 'preferences']); await press(page, 'back'); await again(page, owner); await home(page); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown);
  await look(page, 'profile', 'profile'); await row(page, 'field-orientation', WORDS.not_answered); await look(page, 'field-orientation', 'field-orientation'); await expect(active(page, 'orientation-none')).toBeChecked(); await press(page, 'back'); await press(page, 'back'); await home(page); expect(sent).toEqual([]);
});

test('a pause that was refused never says that the profile is hidden, and one whose answer was lost says neither; a pause that was saved is there after a new sign-in, and is resumed; the only photo that shows goes only after its sheet', async ({ page }) => {
  test.setTimeout(120_000);
  const sent = commands(page), visibility = '**/api/v1/profile/visibility'; await start(page, 'sign-in'); await room('auth/login', 1); await details(page, owner, 'sign-in'); await home(page); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown);
  const pause = async () => { await press(page, 'pause'); await expect(active(page, 'pause-sheet')).toContainText(WORDS.pause_text); await press(page, 'pause-now'); };
  await refuses(page, visibility); await pause(); await told(page, WORDS.pause_failed); await expect(screen(page, 'own')).not.toContainText(WORDS.paused); await expect(active(page, 'pause')).toBeEnabled(); await page.unroute(visibility);
  // It took effect, and neither its answer nor who sees the profile after it came.
  await page.route('**/api/v1/profile/completion', route => route.abort('connectionfailed')); await page.route(visibility, async route => { await route.fetch(); await route.abort('connectionfailed'); }); await pause();
  await expect(active(page, 'unsure')).toHaveText(WORDS.pause_unknown); await expect(active(page, 'who-sees')).toHaveCount(0); await expect(screen(page, 'own')).not.toContainText(WORDS.shown);
  await page.unroute(visibility); await page.unroute('**/api/v1/profile/completion'); await press(page, 'check-again'); await expect(active(page, 'who-sees')).toHaveText(WORDS.paused);
  await again(page, owner); await home(page); await expect(active(page, 'who-sees')).toHaveText(WORDS.paused); await expect(active(page, 'pause')).toHaveCount(0); await press(page, 'resume'); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown);
  expect(sent.splice(0)).toEqual(['visibility', 'visibility', 'visibility']);
  await look(page, 'photos', 'photos'); await expect(active(page, 'photo')).toHaveCount(2); await expect(active(page, 'photo-state')).toHaveText([WORDS.on_profile, WORDS.on_profile], { timeout: 40_000 }); await active(page, 'remove-photo').first().click(); await expect(active(page, 'photo')).toHaveCount(1);
  await press(page, 'remove-photo'); await expect(active(page, 'remove-sheet')).toContainText(WORDS.remove_only_text); await press(page, 'keep-photo'); await expect(active(page, 'photo')).toHaveCount(1); await press(page, 'remove-photo'); await press(page, 'remove-now'); await expect(active(page, 'photo')).toHaveCount(0);
  await press(page, 'back'); await expect(active(page, 'missing')).toHaveText(`${WORDS.not_shown} ${WORDS.needs_photo}`); await again(page, owner); await home(page); await press(page, 'put-right'); await hangs(page, 'photos'); await chooseThere(page);
  // While it goes up nothing on the page moves.
  await expect(active(page, 'photo')).toHaveCount(1); await expect(active(page, 'add-photo').first()).toBeEnabled(); await press(page, 'back');
  await expect(active(page, 'who-sees')).toHaveText(WORDS.shown, { timeout: 40_000 }); expect(sent).toEqual(['remove', 'remove', 'request_upload', 'upload']);
});

// -- Check 14 ------------------------------------------------------------------------------

const leaves = (node: object): string[] => Object.values(node).flatMap(value => typeof value === 'object' ? leaves(value) : [value as string]);
const COLOURS = [...new Set(leaves(theme.color))].map(hex => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`);
const STYLES = Object.values(theme.type).map(style => `${style.fontSize}px/${style.lineHeight}px ${'letterSpacing' in style ? `${style.letterSpacing}px` : 'normal'} ${style.fontFamily}`);
expect(Object.keys(fontFamilies).length).toBeGreaterThan(0);

/** Text at 200%, with its letter spacing doubled too, as Android does it. React Native Web always reports the phone's setting as 1. */
const scaleText = (page: Page, factor: number) => page.evaluate(by => {
  // A title is an `h1`, so the elements are taken by what they hold and not by their name.
  const nodes = [...document.querySelectorAll<HTMLElement>('#root *, [aria-modal="true"] *')].filter(node => node instanceof HTMLInputElement || [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE)).map(node => { const css = getComputedStyle(node); return [node, parseFloat(css.fontSize), parseFloat(css.lineHeight), parseFloat(css.letterSpacing)] as const; });
  for (const [node, size, line, spacing] of nodes) { node.style.fontSize = `${size * by}px`; if (line) node.style.lineHeight = `${line * by}px`; if (spacing) node.style.letterSpacing = `${spacing * by}px`; }
}, factor);
/** Nothing is cut, leaves the page or lies over other words; no word that fits across the page is split; each target has its 48 points; and each button of the bar under a page lies wholly in the window (DM-145). */
const faults = (page: Page, usual: boolean) => page.evaluate(({ colours, styles, checkStyles }) => {
  const found: string[] = [], shown = (node: Element) => node.checkVisibility() && !node.closest('[aria-hidden="true"]');
  // A sheet stands in a layer of its own, over the page.
  const whole = document.querySelector('[aria-modal="true"]') ?? document.querySelector('#root')!;
  for (const node of [...whole.querySelectorAll('[role="button"], [role="radio"], [role="checkbox"], button, input')].filter(shown)) {
    const { width, height } = node.getBoundingClientRect();
    if (width < 48 || height < 48) found.push(`target ${width} by ${height}: ${node.getAttribute('data-testid')}`);
  }
  for (const node of [...whole.querySelectorAll('[data-testid="bar"] [role="button"]')].filter(shown)) {
    const { left, top, right, bottom } = node.getBoundingClientRect();
    if (left < -0.5 || top < -0.5 || right > window.innerWidth + 0.5 || bottom > window.innerHeight + 0.5) found.push(`out of the window, from ${Math.round(top)} to ${Math.round(bottom)} of ${window.innerHeight}: ${node.getAttribute('data-testid')}`);
  }
  // What stands under a part that scrolls hides what is scrolled away there: of words in two such parts, only what can be seen is compared.
  const boxes: { name: string; box: DOMRect; within: Element | null }[] = [], range = document.createRange();
  const scroller = (node: Element | null): Element | null => !node || node === document.body ? null : /auto|scroll/.test(getComputedStyle(node).overflowY) ? node : scroller(node.parentElement);
  const seen = ({ box, within }: { box: DOMRect; within: Element | null }) => { const frame = within?.getBoundingClientRect(); return frame ? { left: Math.max(box.left, frame.left), right: Math.min(box.right, frame.right), top: Math.max(box.top, frame.top), bottom: Math.min(box.bottom, frame.bottom) } : box; };
  for (const node of [...whole.querySelectorAll<HTMLElement>('*')].filter(shown)) for (const child of node.childNodes) {
    const text = child.nodeType === Node.TEXT_NODE ? child.textContent ?? '' : '';
    if (!text.trim()) continue;
    const css = getComputedStyle(node), name = text.slice(0, 40);
    range.selectNodeContents(child);
    const box = range.getBoundingClientRect();
    boxes.push({ name, box, within: scroller(node) });
    if (box.left < -0.5 || box.right > window.innerWidth + 0.5 || node.scrollWidth > node.clientWidth + 1) found.push(`cut: ${name}`);
    if (checkStyles && !colours.includes(css.color)) found.push(`colour ${css.color}: ${name}`);
    if (checkStyles && !styles.includes(`${css.fontSize}/${css.lineHeight} ${css.letterSpacing} ${css.fontFamily.split(',')[0]!.replace(/"/g, '')}`)) found.push(`style ${css.fontSize} ${css.fontFamily}: ${name}`);
    // A line may end after a dash, as it may at a space.
    for (const { 0: word, index } of text.matchAll(/[^\s-]+-?/g)) {
      range.setStart(child, index); range.setEnd(child, index + word.length);
      if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size < 2) continue;
      const alone = node.cloneNode(false) as HTMLElement;
      alone.removeAttribute('id'); alone.textContent = word; alone.style.cssText += ';position:absolute;white-space:nowrap;width:auto;max-width:none;visibility:hidden';
      node.parentElement!.append(alone);
      const width = alone.getBoundingClientRect().width; alone.remove();
      // A word as wide as the page itself, to one point, does not fit across it. "password." is 320 or 321 at 200%, by the browser's revision.
      if (width < window.innerWidth - 1) found.push(`split: ${word} (${Math.round(width)} wide)`);
    }
  }
  boxes.forEach((one, at) => boxes.slice(at + 1).forEach(two => {
    const [first, second] = one.within === two.within ? [one.box, two.box] : [seen(one), seen(two)];
    if (Math.min(first.right, second.right) - Math.max(first.left, second.left) > 1 && Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top) > 1) found.push(`over each other: ${one.name} / ${two.name}`);
  }));
  if (document.documentElement.scrollWidth > window.innerWidth) found.push('the page scrolls sideways');
  return found;
}, { colours: COLOURS, styles: STYLES, checkStyles: usual });

/** Whether what Glow holds, as the line names it, can be seen where it stands: a finger there would meet it. All of it, or its last lines alone. */
const heldInView = (page: Page, lines = Infinity) => active(page, 'said').evaluate((said, last) => {
  const words = document.createTreeWalker(said, NodeFilter.SHOW_TEXT).nextNode() as Text, range = document.createRange(); range.setStart(words, words.data.indexOf('Glow holds this now')); range.setEnd(words, words.data.length);
  return [...range.getClientRects()].slice(-last).every(({ left, top, height }) => top >= 0 && top + height <= window.innerHeight && said.contains(document.elementFromPoint(left + 2, top + height / 2)));
}, lines);

/** Whether some words of the page that say that an answer shows on the profile can be seen where they stand, all of them, with nothing scrolled for it. */
const showsInView = (page: Page, name: string) => screen(page, name).evaluate(node => {
  const texts = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let words = texts.nextNode() as Text | null; words; words = texts.nextNode() as Text | null) {
    const at = words.data.lastIndexOf('shows on your profile'); if (at < 0 || !words.parentElement!.checkVisibility()) continue;
    range.setStart(words, at); range.setEnd(words, at + 'shows on your profile'.length);
    if ([...range.getClientRects()].every(({ left, top, height }) => top >= 0 && top + height <= window.innerHeight && words.parentElement!.closest('[data-testid]')!.contains(document.elementFromPoint(left + 2, top + height / 2)))) return true;
  }
  return false;
});

test('at 320 points, with text and its letter spacing at 200%, the screens hold in each of their main states, from the welcome to a profile that is ready', async ({ page }) => {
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
  answer(); await holds(FIRST, 'title');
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

test('at 320 points, with text and its letter spacing at 200%, each page of the way in holds, with the focus on its title or on what went wrong', async ({ page }) => {
  test.setTimeout(150_000); test.info().annotations.push({ type: 'loads again' });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/'); await page.evaluate(() => document.fonts.ready);
  const seen: string[] = [];
  /** The page as it stands, or the sheet over it. */
  const fits = async (what: string) => {
    await expect.poll(() => faults(page, true), what).toEqual([]);
    await scaleText(page, 2); await expect.poll(() => faults(page, false), `${what} at 200%`).toEqual([]); await scaleText(page, 0.5);
    seen.push(what);
  };
  const holds = async (name: string) => { await expect(screen(page, name)).toBeVisible(); await expect(active(page, 'page-loading')).toHaveCount(0); await expect(page.getByRole('heading').filter({ visible: true })).toBeFocused(); await fits(name); };
  /** The page once more, with what a press of "Continue" says. */
  const says = async (name: string, words: string) => { await press(page, 'continue'); await told(page, words); await expect(page.getByRole('alert')).toBeFocused(); await fits(`${name}: ${words}`); };
  const sheet = async (id: string) => { await expect(active(page, id)).toBeVisible(); await expect(active(page, id).getByRole('heading')).toBeFocused(); await fits(id); };
  await holds('welcome'); await press(page, 'get-started'); await holds('how-it-works');
  await page.setViewportSize({ width: 320, height: 568 });
  const person = await signUp(page), answers = answersOf(); await confirm(page, person);
  await holds('date'); await says('date', OWN.date_missing);
  await type(page, 'date', 'January 1, 2126'); await fits('date, a future one'); await type(page, 'date', 'January 1, 2015'); await fits('date, read back'); await press(page, 'continue'); await holds('under-18');
  await press(page, 'enter-again'); await FILL.date!(page, answers, ''); await holds('consent'); await says('consent', WORDS.consent_missing);
  await FILL.consent!(page, answers, ''); await holds('looking-for'); await says('looking-for', WORDS.nothing_chosen);
  await FILL['looking-for']!(page, answers, ROMANCE); await holds('about-you'); await says('about-you', OWN.name_missing);
  await FILL['about-you']!(page, answers, ''); await holds('private-questions');
  await press(page, 'agree'); await press(page, 'question-orientation'); await sheet('question'); await press(page, 'orientation-gay'); await press(page, 'keep-answer'); await press(page, 'agree'); await says('private-questions', WORDS.consent_missing);
  // Another phone has the switch of that question on, and the app has read it. On a usual phone the page's first line is above the window by the time that "Continue" is in reach, with the server's own text between them: so what is in view there has to say that the answer shows (AC2-C C3).
  const own = '**/api/v1/profile/fields', comes = () => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await change(page, own, data => { const { orientation } = data as Record<string, Record<string, unknown>>; Object.assign(orientation!, { shown: true, version: Number(orientation!.version) + 1 }); }); await comes();
  await expect(screen(page, 'private-questions')).toContainText(OWN.one_shows(WORDS.orientation, WORDS.relationship_status)); await page.setViewportSize({ width: 390, height: 844 }); await press(page, 'agree'); await expect(active(page, 'question-orientation')).toContainText('Gay'); await active(page, 'continue').scrollIntoViewIfNeeded();
  await expect(active(page, 'continue')).toBeInViewport({ ratio: 1 }); expect(await showsInView(page, 'private-questions'), 'that the answer shows is in view beside "Continue"').toBe(true); await fits('private-questions, with an answer that shows, at 390 points');
  await page.unroute(own); await comes(); await expect(screen(page, 'private-questions')).toContainText(WORDS.private_text); await page.setViewportSize({ width: 320, height: 568 });
  await press(page, 'skip'); await holds('whom-to-meet'); await press(page, 'genders-all'); await says('whom-to-meet', WORDS.no_gender); await press(page, 'genders-all'); await press(page, 'continue');
  await holds('birth'); await says('birth', WORDS.time_missing);
  await press(page, 'time-help'); await holds('time-help'); await press(page, 'back'); await press(page, 'change-date'); await holds('change-date'); await says('change-date', OWN.date_missing); await press(page, 'back');
  await type(page, 'time', answers.time); await press(page, 'precision-approximate'); await type(page, 'place', answers.place); await press(page, 'continue'); await sheet('check'); await press(page, 'save-birth');
  await holds('area'); await says('area', WORDS.no_area); await type(page, 'search', 'Portland'); await fits('area, with a match'); await type(page, 'search', 'Portlend'); await fits('area, with none');
  // Some of the 925 names have a word that is wider than a choice at 200%, such as "Charlottesville", and breaks inside it: at 100% every one holds.
  for (const state of ['Pennsylvania', 'Virginia', 'Indiana', 'Louisiana']) { await type(page, 'search', state); await expect.poll(() => faults(page, true), state).toEqual([]); }
  await FILL.area!(page, answers, ''); await holds('photo'); await says('photo', OWN.no_photo);
  await page.route('**/photo-upload', route => route.abort('connectionfailed'), { times: 1 }); await choose(page, 'add-photo'); await told(page, WORDS.did_not_finish); await fits('photo, one that did not finish');
  // What the run's own worker does not give, or gives too soon to be seen, is put into the answers.
  const completion = '**/api/v1/profile/completion', birth = '**/api/v1/birth-input';
  await change(page, '**/api/v1/media', data => { for (const item of data.items as Record<string, unknown>[]) if (item.state === 'approved') Object.assign(item, { state: 'review_pending', approved_delivery_ref: null }); });
  await press(page, 'photo-again'); await state(page, WORDS.being_checked); await fits('photo, one that is being checked');
  await change(page, completion, data => { Object.assign(data, { visibility: 'incomplete', missing: ['photo', 'chart'] }); }); await change(page, birth, data => { data.resolution = 'pending'; });
  await press(page, 'continue'); await holds('waiting');
  const lose = (route: Route) => route.abort('connectionfailed'); await page.route(completion, lose); await press(page, 'check-now'); await told(page, OWN.cannot_reach); await fits('waiting, with nobody that answers'); await page.unroute(completion, lose);
  await page.unroute(birth); await change(page, birth, data => { data.resolution = 'ambiguous'; }); await press(page, 'check-now'); await holds('birth'); await says('birth', WORDS.nothing_changed);
  await page.unroute(birth); await page.unroute('**/api/v1/media'); await page.unroute(completion);
  await change(page, completion, data => { Object.assign(data, { visibility: 'restricted' }); }); await again(page, person); await holds('closed'); await page.unroute(completion);
  // Whoever can give no date any more, and has never had a photo, meets step 1 with no field. With sign-up over the member's own page says it.
  const none = '**/api/v1/media'; await change(page, none, data => { Object.assign(data, { items: [], version: 1 }); });
  await change(page, completion, data => { Object.assign(data, { visibility: 'incomplete', missing: ['adult_check'] }); }); await change(page, '**/api/v1/eligibility/adult', data => { Object.assign(data, { state: 'unknown', birth_date: null }); }); await change(page, '**/api/v1/profile/change-limits', data => { data.birth_date = { corrections_left: 0 }; });
  await again(page, person); await holds('no-date');
  await page.unroute(none); await again(page, person); await expect(active(page, 'missing')).toContainText(WORDS.age_over); await holds('own');
  for (const route of [completion, '**/api/v1/eligibility/adult', '**/api/v1/profile/change-limits']) await page.unroute(route);
  await page.route(completion, lose); await again(page, person); await holds('not-read'); await page.unroute(completion, lose);
  await again(page, person); await holds('own');
  expect(seen).toHaveLength(42);
});

test('at 320 points, with text and its letter spacing at 200%, the member\'s own page and each page and sheet that hangs from it at launch holds, in its main state and with what a press of its button says', async ({ page }) => {
  test.setTimeout(150_000);
  await start(page, 'sign-in'); await room('auth/login', 1); await details(page, owner, 'sign-in'); await home(page); await expect(active(page, 'who-sees')).toHaveText(WORDS.shown); await page.evaluate(() => document.fonts.ready); await page.setViewportSize({ width: 320, height: 568 });
  const seen: string[] = [];
  const fits = async (what: string) => { await expect.poll(() => faults(page, true), what).toEqual([]); await scaleText(page, 2); await expect.poll(() => faults(page, false), `${what} at 200%`).toEqual([]); await scaleText(page, 0.5); seen.push(what); };
  const sheet = async (id: string, close: string) => { await expect(active(page, id)).toBeVisible(); await expect(active(page, id).getByRole('heading')).toBeFocused(); await fits(id); await press(page, close); await expect(active(page, id)).toHaveCount(0); };
  const wrong = async (name: string, words: string) => { await press(page, 'save'); await expect(page.getByRole('alert')).toContainText(words); await expect(page.getByRole('alert')).toBeFocused(); await fits(`${name}: ${words}`); }, holdsUp = (name: string) => look(page, name, name, () => fits(name)), back = () => press(page, 'back');
  await fits('own'); await press(page, 'pause'); await sheet('pause-sheet', 'keep-showing');
  await holdsUp('profile'); await holdsUp('name'); await type(page, 'name', ''); await wrong('name', OWN.name_missing); await back(); await holdsUp('words'); await type(page, 'summary', 'Made up. '.repeat(60)); await wrong('words', OWN.words_long); await back();
  await holdsUp('field-gender'); await back(); await holdsUp('field-looking-for'); await press(page, 'kind-friendship'); await press(page, `kind-${ROMANCE}`); await wrong('field-looking-for', WORDS.keep_one); await back();
  await holdsUp('field-orientation'); await type(page, 'own-words', 'made up '.repeat(6)); await wrong('field-orientation', OWN.own_words_long); await press(page, 'take-back'); await sheet('take-back-sheet', 'keep-consent'); await back(); await holdsUp('field-relationship-status'); await back(); await back();
  await holdsUp('preferences'); for (const name of ['see-gender', 'see-orientation', 'see-relationship-status', 'see-looking-for']) { await holdsUp(name); await back(); }
  await holdsUp('see-gender'); await press(page, 'accepts-man'); await wrong('see-gender', OWN.nobody_chosen); await back(); await holdsUp('see-ages'); await type(page, 'age-from', '60'); await wrong('see-ages', OWN.ages_wrong); await back(); await back();
  await holdsUp('your-consent'); await press(page, 'take-back'); await sheet('take-back-sheet', 'keep-consent'); await back(); await look(page, 'help', 'help', () => fits('help')); await back(); await look(page, 'photos', 'photos', () => fits('photos')); await press(page, 'remove-photo'); await sheet('remove-sheet', 'keep-photo'); await back(); await home(page);
  // What Glow holds now is put into its answers: several things are missing, the consent has gone, and an answer can be changed no more for now.
  const completion = '**/api/v1/profile/completion', consents = '**/api/v1/consent', limits = '**/api/v1/profile/change-limits', turn = async () => { await again(page, owner); await home(page); };
  await change(page, completion, data => { Object.assign(data, { visibility: 'incomplete', missing: ['photo', 'consent'] }); }); await turn(); await expect(active(page, 'missing')).toBeVisible(); await fits('own, several things are missing'); await page.unroute(completion);
  await change(page, consents, data => { data.state = 'withdrawn'; });
  await change(page, limits, data => { for (const name of ['gender', 'orientation', 'relationship_status']) data[name] = { changes_left: 0, next_change_at: '2027-01-26T10:00:00Z' }; }); await turn(); await look(page, 'your-consent', 'your-consent', () => fits('your-consent, to be given')); await press(page, 'save-consent'); await expect(page.getByRole('alert')).toBeFocused(); await fits('your-consent, with no tick');
  // The box is ticked, another phone gives the consent and takes it back, and the app comes to the front again: the line comes with no press.
  await press(page, 'agree'); await change(page, consents, data => { data.state = 'withdrawn'; data.version = Number(data.version) + 2; }); await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await expect(active(page, 'box-emptied')).toHaveText(WORDS.consent_emptied); await expect(active(page, 'agree')).not.toBeChecked(); await fits('your-consent, with its emptied box'); await back();
  await look(page, 'profile', 'profile'); await look(page, 'field-gender', 'field-gender', () => fits('field-gender, with no change left')); await back(); await page.unroute(consents); await back(); await turn(); await look(page, 'profile', 'profile'); await look(page, 'field-orientation', 'field-orientation', () => fits('field-orientation, with no change left')); await press(page, 'take-back'); await sheet('take-back-sheet', 'keep-consent');
  await page.unroute(limits); await back(); await back(); await home(page);
  // The page of the private consent by itself, and the page of a consent that cannot tell. The page of the distance is not measured here: the launch setting has no choice of it, so nobody sees that page.
  const privately = '**/api/v1/consent/sensitive'; await change(page, privately, data => { data.state = 'withdrawn'; }); await turn();
  await look(page, 'profile', 'profile'); await look(page, 'field-orientation', 'private-consent', () => fits('private-consent')); await wrong('private-consent', WORDS.consent_missing); await back(); await back(); await page.unroute(privately);
  const away = (route: Route) => route.abort('connectionfailed'); await page.route(consents, away); await look(page, 'your-consent', 'your-consent', async () => { await expect(active(page, 'unsure')).toHaveText(WORDS.consent_unknown); await fits('your-consent, which cannot tell'); }); await page.unroute(consents, away); await back(); await home(page);
  // Another phone has changed what a page saves, as its save meets it: the page names what Glow holds now. The longest such line is a set of what people look for with every choice in it.
  const elsewhere = async (path: string, by: (data: Record<string, unknown>) => void) => { const route = `**/api/v1/profile${path}`; await change(page, route, data => { by(data); data.version = Number(data.version) + 1; }); await page.route(route, each => each.request().method() === 'GET' ? each.fallback() : each.fulfill({ status: 409, headers: { 'x-correlation-id': 'made-up' }, contentType: 'application/json', body: JSON.stringify({ contract_version: 'gapp-api-v1', request_id: '38aef6e6-7ff3-44b0-b690-5b0d9cb660c7', code: 'stale_version', retryable: false }) })); return () => page.unroute(route); };
  const every: string[] = []; page.on('response', response => { if (response.url().endsWith('/profile/catalog') && response.ok()) void response.json().then((body: { data: { looking_for: { values: { id: string }[] } } }) => { every.splice(0, every.length, ...body.data.looking_for.values.map(({ id }) => id)); }, () => undefined); });
  await look(page, 'preferences', 'preferences'); await look(page, 'see-looking-for', 'see-looking-for'); await expect.poll(() => every.length, 'every choice').toBeGreaterThan(4); await press(page, 'accepts-friendship');
  let still = await elsewhere('/preferences', data => { for (const each of data.selections as Record<string, unknown>[]) if (each.dimension === 'looking_for') each.accepted_option_ids = every; }); await press(page, 'save'); await told(page, OWN.changed); await fits('see-looking-for, with the longest line');
  // At 200% its end can be scrolled to, over the button, as a finger does it.
  await scaleText(page, 2); await active(page, 'said').hover({ position: { x: 20, y: 20 } }); await page.mouse.wheel(0, 5_000); await expect.poll(() => heldInView(page, 2), 'the end of the longest line').toBe(true); await scaleText(page, 0.5); await still(); await back(); await back(); await home(page);
  // On a usual phone, with a short text, what Glow holds is in view as the line comes, with nothing scrolled.
  await page.setViewportSize({ width: 390, height: 844 }); const summary = newAnswers().summary.slice(-10); await look(page, 'profile', 'profile'); await look(page, 'words', 'words'); await type(page, 'summary', 'Made up.');
  still = await elsewhere('', data => { data.summary = summary; }); await press(page, 'save'); await told(page, OWN.changed); await scaleText(page, 2); expect(await screen(page, 'words').evaluate(node => [...node.querySelectorAll('*')].filter(each => each.scrollTop > 0).length), 'nothing is scrolled').toBe(0);
  expect(await heldInView(page), 'what Glow holds').toBe(true); await scaleText(page, 0.5); await fits('words, with what Glow holds, at 390 points'); await still(); await back(); await back(); await home(page); expect(seen).toHaveLength(40);
});

test('the run\'s own ledger holds a value of each kind that was typed or given here, so that the scans have looked for each', () => {
  const { held } = scan(readFileSync(LEDGER, 'utf8'), []);
  expect((['token', 'password', 'code', 'address', 'date', 'time', 'place', 'name', 'area', 'reference', 'text', 'words', 'choice'] as const).filter(kind => held[kind] === 0)).toEqual([]);
});
