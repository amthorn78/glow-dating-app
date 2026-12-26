import { expect, test as base, type Page } from '@playwright/test';
import { SAFE_ROUTES, type SafeRoute } from '../src/onboarding/routes';
import { fontFamilies, theme } from '../src/theme/tokens';

// AC1-A: the look, the bar and what stays as it was. Every person and entry is fictional.
const active = (page: Page, id: string) => page.getByTestId(id).filter({ visible: true });
const screen = (page: Page, name: string) => active(page, `screen-${name}`);

/** Check 7: in each journey here, which between them open every screen, nothing leaves the app's own address. */
const test = base.extend<{ ownAddressOnly: void }>({
  ownAddressOnly: [async ({ page, baseURL }, use) => {
    const own = new URL(baseURL!).host, foreign: string[] = [];
    page.on('request', request => { const url = new URL(request.url()); if (!['data:', 'blob:'].includes(url.protocol) && url.host !== own) foreign.push(url.host); });
    await use();
    expect(foreign).toEqual([]);
  }, { auto: true }],
});
const isFont = (url: URL) => url.href.includes('.ttf');

/** An in-app navigation, as a deep link would make: no reload, so the member stays signed in. */
const type = (page: Page, path: string) => page.evaluate(target => {
  window.history.pushState(null, '', target);
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
}, path);
async function scenario(page: Page, name: string, landing: string) {
  await type(page, '/development');
  await active(page, `scenario-${name}`).click();
  await expect(screen(page, landing)).toBeVisible();
}
async function eligible(page: Page) {
  await page.goto('/development');
  await active(page, 'scenario-eligible').click();
  await expect(active(page, 'like-profile-jules')).toBeEnabled();
}
async function tabs(page: Page, labels: readonly string[]) {
  await expect(page.getByRole('tab')).toHaveCount(labels.length);
  if (labels.length) await expect(page.getByRole('tab')).toHaveText([...labels]);
}

const leaves = (node: object): string[] => Object.values(node).flatMap(value => typeof value === 'object' ? leaves(value) : [value as string]);
const COLOURS = [...new Set(leaves(theme.color))].map(hex => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`);
const STYLES = Object.values(theme.type).map(style => ({ size: `${style.fontSize}px`, line: `${style.lineHeight}px`, spacing: 'letterSpacing' in style ? `${style.letterSpacing}px` : 'normal',
  family: style.fontFamily, weight: fontFamilies[style.fontFamily].fontWeight }));

/** Checks 1, 2 and 9 on what the browser really drew: every visible colour is a token, every text a standard style. */
async function look(page: Page, fonts: 'bundled' | 'withheld') {
  const strange = await page.evaluate(({ colours, styles, bundled }) => {
    const found = new Set<string>();
    // The app's screens, its bar and all that lies behind them; Expo's own loading notice stands beside them.
    const app = '[data-testid^="screen-"], [data-testid="tab-bar"]';
    for (const node of document.querySelectorAll('#root *')) {
      if (!node.checkVisibility() || !(node.closest(app) || node.querySelector(app))) continue;
      const css = getComputedStyle(node), name = `${node.tagName.toLowerCase()} ${node.getAttribute('data-testid') ?? node.textContent?.slice(0, 24) ?? ''}`;
      const colour = (kind: string, value: string) => { if (value !== 'rgba(0, 0, 0, 0)' && value !== 'none' && !value.startsWith('url(') && !colours.includes(value)) found.add(`${name}: ${kind} ${value}`); };
      colour('background', css.backgroundColor);
      for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) if (parseFloat(css[`border${side}Width`]) > 0) colour('border', css[`border${side}Color`]);
      if (css.outlineStyle !== 'none') colour('outline', css.outlineColor);
      if (node instanceof SVGElement) { if (node instanceof SVGGeometryElement) { colour('fill', css.fill); colour('stroke', css.stroke); } if (node instanceof SVGStopElement) colour('stop', css.stopColor); continue; }
      const field = node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement;
      if (field) { colour('caret', css.caretColor); colour('placeholder', getComputedStyle(node, '::placeholder').color); }
      if (!field && ![...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim())) continue;
      colour('text', css.color);
      const family = css.fontFamily.split(',')[0]!.replace(/"/g, '');
      if (!styles.some(style => style.size === css.fontSize && style.line === css.lineHeight && style.spacing === css.letterSpacing &&
        (bundled ? family === style.family && css.fontWeight === '400' : family === 'system-ui' && css.fontWeight === style.weight))) {
        found.add(`${name}: ${css.fontSize}/${css.lineHeight} ${css.fontWeight} ${css.fontFamily} ${css.letterSpacing}`);
      }
    }
    return [...found];
  }, { colours: COLOURS, styles: STYLES, bundled: fonts === 'bundled' });
  expect(strange).toEqual([]);
  // Check 9, and the logo is never typed.
  const words = await page.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('[aria-label], [placeholder], [title]')]
    .flatMap(node => ['aria-label', 'placeholder', 'title'].map(name => node.getAttribute(name) ?? ''))].join('\n'));
  expect(words).not.toMatch(/\b(?:lucide|feather|nunito|dm sans|expo|google|firebase|getstream|cloudflare|allauth)\b/i);
  expect(words).not.toMatch(/\bStream\b/);
  await expect(page.getByText(/^glow$/i)).toHaveCount(0);
}

test('with the fonts refused, one journey opens every screen in the tokens\' colours and the standard\'s text styles', async ({ page }) => {
  let refused = 0;
  await page.route(isFont, route => { refused += 1; return route.abort(); });
  const seen = new Set<string>();
  const at = async (name: string) => { await expect(screen(page, name)).toBeVisible(); await look(page, 'withheld'); seen.add(name); };
  await page.goto('/account');
  await at('account');
  await active(page, 'recover-access').click(); await at('recovery');
  await active(page, 'recovery-email').fill('alex@example.invalid');
  await active(page, 'recovery-submit').click(); await active(page, 'open-reset').click(); await at('reset-password');
  await active(page, 'reset-cancel').click();
  await active(page, 'account-email').fill('alex@example.invalid');
  await active(page, 'account-password').fill('fixture-passphrase');
  await active(page, 'account-submit').click(); await at('verify');
  await active(page, 'verify-submit').click(); await at('eligibility');
  await active(page, 'adult-date').fill('1990-06-15');
  await active(page, 'consent-checkbox').click();
  await active(page, 'eligibility-submit').click(); await at('birth');
  await active(page, 'birth-submit').click();
  await expect(page.getByRole('alert').filter({ visible: true })).toBeVisible(); await at('birth');
  await active(page, 'birth-date').fill('1990-06-15');
  await active(page, 'birth-place').fill('Fictional Harbor');
  await active(page, 'birth-submit').click(); await at('remaining');
  await active(page, 'open-profile').click(); await at('profile');
  for (const path of ['profile-edit', 'preferences', 'profile-preview', 'media', 'notifications', 'development']) { await type(page, `/${path}`); await at(path); }
  await scenario(page, 'suspended', 'restricted'); await at('restricted');
  await scenario(page, 'eligible', 'recommended');
  await active(page, 'development-link').click(); await active(page, 'interaction-reciprocal').click(); await active(page, 'return-current').click();
  await active(page, 'like-profile-jules').click();
  await expect(active(page, 'interaction-feedback')).toContainText(/mutual match/i); await at('recommended');
  await type(page, '/explore'); await expect(active(page, 'like-profile-iris')).toBeEnabled(); await at('explore');
  await active(page, 'tab-matches').click(); await at('matches');
  await page.getByRole('button', { name: 'View match with Fictional Jules', exact: true }).click(); await at('match');
  await active(page, 'match-conversation').click(); await expect(screen(page, 'conversation')).toBeVisible();
  await active(page, 'composer-input').fill('A fictional hello.'); await active(page, 'composer-send').click();
  await expect(active(page, 'message-text')).toHaveText('A fictional hello.'); await at('conversation');
  await active(page, 'conversation-back').click(); await at('conversations');
  await type(page, '/no-such-screen'); await at('link-unavailable');
  expect([...seen].sort()).toEqual([...SAFE_ROUTES.map(route => route.slice(1)), 'link-unavailable'].sort());
  expect(refused).toBeGreaterThanOrEqual(4);
});

test('fonts that never answer hold no screen back', async ({ page }) => {
  let asked = 0;
  await page.route(isFont, () => { asked += 1; });
  await eligible(page);
  await look(page, 'withheld');
  await active(page, 'tab-you').click();
  await expect(screen(page, 'profile')).toBeVisible();
  expect(asked).toBeGreaterThanOrEqual(4);
});

// Check 3. What each member could open before AC1-A, read from the app at its starting commit: every address, and every
// button of the five screens with the bar and of the screen where a member without one lands.
const OWN = ['/eligibility', '/profile', '/profile-edit', '/preferences', '/profile-preview', '/media', '/matches', '/match', '/conversations', '/conversation', '/notifications'] as const;
const profileButtons = { 'Manage your photos': 'media', 'Edit private preferences': 'preferences', 'Preview saved profile': 'profile-preview', 'Your matches': 'matches',
  'Notification settings': 'notifications', 'Review eligibility and consent': 'eligibility', 'Development scenarios': 'development' };
const matchesButtons = { 'Your conversations': 'conversations', 'Your profile and preferences': 'profile', 'Development scenarios': 'development' };
const conversationsButtons = { 'Your matches': 'matches', 'Development scenarios': 'development' };
type Member = { name: string; opens: readonly SafeRoute[]; landing: string; tabs: readonly string[]; enter?: (page: Page) => Promise<void>; buttons: Readonly<Record<string, Readonly<Record<string, string>>>> };
const MEMBERS: readonly Member[] = [
  { name: 'with every requirement met', opens: ['/recommended', '/explore', '/birth', ...OWN], landing: 'recommended', tabs: ['Discover', 'Matches', 'You'], buttons: {
    '/recommended': { 'Explore more': 'explore', 'Your matches': 'matches', 'Your profile and preferences': 'profile', 'Development scenarios': 'development' },
    '/explore': { 'Back to recommended': 'recommended', 'Your matches': 'matches', 'Your profile and preferences': 'profile', 'Development scenarios': 'development' },
    '/matches': { ...matchesButtons, 'Back to recommended': 'recommended' }, '/conversations': conversationsButtons,
    '/profile': { ...profileButtons, 'Edit profile': 'profile-edit', 'Open recommendation preview': 'recommended', 'Edit private birth input': 'birth' } } },
  { name: 'who is paused', opens: ['/birth', ...OWN], landing: 'profile', tabs: ['Matches', 'You'],
    enter: async page => { await type(page, '/profile'); await active(page, 'profile-pause').click(); await expect(active(page, 'profile-resume')).toBeEnabled(); },
    buttons: { '/matches': matchesButtons, '/conversations': conversationsButtons, '/profile': { ...profileButtons, 'Edit profile': 'profile-edit', 'Edit private birth input': 'birth' } } },
  { name: 'in onboarding', opens: OWN, landing: 'eligibility', tabs: [], enter: page => scenario(page, 'unknown_policy', 'eligibility'),
    buttons: { '/eligibility': { 'Development scenarios': 'development' }, '/matches': matchesButtons, '/conversations': conversationsButtons, '/profile': { ...profileButtons, 'Create profile': 'profile-edit' } } },
  { name: 'who is restricted', opens: ['/restricted', '/matches', '/match'], landing: 'restricted', tabs: [], enter: page => scenario(page, 'suspended', 'restricted'),
    buttons: { '/restricted': conversationsButtons, '/matches': { 'Back to account status': 'restricted', 'Development scenarios': 'development' } } },
  { name: 'who is signed out', opens: ['/account', '/recovery'], landing: 'account', tabs: [], enter: page => scenario(page, 'new', 'account'),
    buttons: { '/account': { 'Recover access': 'recovery', 'Development scenarios': 'development' } } },
];
const WITH_BAR = ['/recommended', '/explore', '/matches', '/conversations', '/profile'];
/** Buttons that act on the screen they are on; every other one on these screens leads somewhere, and is in the table. */
const ACTS = /^(?:Save |Withdraw |Like |Pass |Next page|Refresh |Log out|Pause profile|Resume profile|Choose |Create fixture account)/;

for (const member of MEMBERS) {
  test(`a member ${member.name} opens the same screens as before, by address and by button, and sees ${member.tabs.length || 'no'} tabs`, async ({ page }) => {
    await eligible(page);
    await member.enter?.(page);
    let here = member.landing;
    for (const route of SAFE_ROUTES) {
      if (route === '/development') continue;
      const lands = member.opens.includes(route) ? route.slice(1) : member.landing;
      // A refusal shows only as a move, so it starts from another screen than the one it ends on.
      if (lands === here) {
        await type(page, '/development');
        await expect(screen(page, 'development')).toBeVisible();
        await tabs(page, []);
      }
      await type(page, route);
      here = lands;
      await expect(page).toHaveURL(new RegExp(`/${lands}$`));
      await expect(screen(page, lands)).toBeVisible();
      if (lands !== route.slice(1)) await expect(page.getByTestId(`screen-${route.slice(1)}`)).toHaveCount(0);
      await tabs(page, WITH_BAR.includes(`/${lands}`) ? member.tabs : []);
    }
    for (const [from, buttons] of Object.entries(member.buttons)) {
      await type(page, from);
      await expect(screen(page, from.slice(1))).toBeVisible();
      if (['/recommended', '/explore'].includes(from)) await expect(active(page, 'like-profile-jules')).toBeVisible();
      const leading = (await page.getByRole('button').filter({ visible: true }).evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')!))).filter(label => !ACTS.test(label));
      expect(leading.sort(), from).toEqual(Object.keys(buttons).sort());
      for (const [label, to] of Object.entries(buttons)) {
        await type(page, from);
        await expect(screen(page, from.slice(1))).toBeVisible();
        await page.getByRole('button', { name: label, exact: true }).filter({ visible: true }).click();
        await expect(screen(page, to)).toBeVisible();
      }
    }
  });
}

test('a paused member who also lacks something is in onboarding: no bar, and the same screens', async ({ page }) => {
  await eligible(page);
  await active(page, 'tab-you').click();
  await active(page, 'profile-pause').click();
  await tabs(page, ['Matches', 'You']);
  await active(page, 'development-link').click();
  await active(page, 'dev-media-change').click();
  for (const route of ['/profile', '/matches', '/conversations']) {
    await type(page, route);
    await expect(screen(page, route.slice(1))).toBeVisible();
    await tabs(page, []);
  }
});

test('a pause that fails keeps two tabs from the press on, and Discover stays closed; asked again it is saved, and a resume brings three', async ({ page }) => {
  await eligible(page);
  await active(page, 'tab-you').click();
  await expect(screen(page, 'profile')).toBeVisible();
  const outcome = async (value: string) => {
    if (!await active(page, `profile-outcome-${value}`).isVisible()) await active(page, 'profile-outcomes').click();
    await active(page, `profile-outcome-${value}`).click();
  };
  await outcome('error');
  // Every form that the bar takes, frame by frame, from before the press until after the answer.
  await page.evaluate(() => {
    const seen: string[] = []; Object.assign(window, { bars: seen });
    const watch = () => {
      const now = [...document.querySelectorAll('[role="tab"]')].filter(node => node.checkVisibility()).map(node => node.getAttribute('aria-label')).join(' ') || 'none';
      if (seen.at(-1) !== now) seen.push(now);
      requestAnimationFrame(watch);
    };
    watch();
  });
  const bars = () => page.evaluate(() => (window as unknown as { bars: string[] }).bars);
  await expect.poll(bars).toEqual(['Discover Matches You']);
  await active(page, 'profile-pause').click();
  await expect(screen(page, 'profile').getByRole('alert')).toBeVisible();
  await expect(active(page, 'profile-pause')).toBeVisible();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await bars()).toEqual(['Discover Matches You', 'Matches You']);
  for (const route of ['/matches', '/conversations']) {
    await type(page, route);
    await expect(screen(page, route.slice(1))).toBeVisible();
    await tabs(page, ['Matches', 'You']);
  }
  await type(page, '/recommended');
  await expect(page).toHaveURL(/\/profile$/);
  await expect(screen(page, 'profile')).toBeVisible();
  await expect(page.getByTestId('screen-recommended')).toHaveCount(0);
  await tabs(page, ['Matches', 'You']);
  await outcome('success');
  await active(page, 'profile-pause').click();
  await expect(active(page, 'profile-resume')).toBeEnabled();
  await tabs(page, ['Matches', 'You']);
  await active(page, 'profile-resume').click();
  await tabs(page, ['Discover', 'Matches', 'You']);
});

test('the tabs are named, say which one is selected, and never pile up screens; the logo has its name and the icons are silent', async ({ page }) => {
  await eligible(page);
  await page.evaluate(() => document.fonts.ready);
  await expect(async () => look(page, 'bundled')).toPass();
  await expect(page.getByRole('tablist')).toMatchAriaSnapshot(`
    - tablist:
      - tab "Discover" [selected]
      - tab "Matches"
      - tab "You"
  `);
  await expect(page.getByRole('img', { name: 'Glow', exact: true }).filter({ visible: true })).toHaveCount(1);
  expect(await iconsBeside(page)).toEqual(['above', 'above', 'above']);
  const logo = (await active(page, 'logo').boundingBox())!;
  expect(logo.height).toBeGreaterThanOrEqual(24);
  // The drawing's own names are never heard: each stands inside a hidden element, or inside the logo's one name.
  const heard = () => page.locator('svg').evaluateAll(nodes => nodes.filter(node => !node.closest('[aria-hidden="true"], [role="img"]')).length);
  expect(await heard()).toBe(0);
  const history = await page.evaluate(() => window.history.length);
  const first = { discover: 'recommended', matches: 'matches', you: 'profile' } as const;
  for (const tab of ['matches', 'you', 'matches', 'discover', 'you', 'discover', 'matches', 'you', 'discover', 'matches'] as const) {
    await active(page, `tab-${tab}`).click();
    await expect(screen(page, first[tab])).toBeVisible();
    for (const [other, name] of Object.entries(first)) {
      await expect(active(page, `tab-${other}`)).toHaveAttribute('aria-selected', String(other === tab));
      if (other === tab) await expect(page.getByTestId(`screen-${name}`)).toHaveCount(1);
    }
  }
  expect(await page.evaluate(() => window.history.length)).toBe(history);
  // The selected tab, pressed on its second screen, goes back to its first, with one copy of it.
  await active(page, 'open-conversations').click();
  await expect(screen(page, 'conversations')).toBeVisible();
  await active(page, 'tab-matches').click();
  await expect(screen(page, 'matches')).toBeVisible();
  await expect(page.getByTestId('screen-conversations')).toHaveCount(0);
  await expect(page.getByTestId('screen-matches')).toHaveCount(1);
  await active(page, 'tab-discover').click();
  await page.getByRole('button', { name: 'Explore more', exact: true }).click();
  await expect(screen(page, 'explore')).toBeVisible();
  await active(page, 'tab-discover').click();
  await expect(screen(page, 'recommended')).toBeVisible();
  await expect(page.getByTestId('screen-explore')).toHaveCount(0);
  await expect(page.getByTestId('screen-recommended')).toHaveCount(1);
  await active(page, 'tab-matches').click();
  await expect(screen(page, 'matches')).toBeVisible();
  // After screens opened over the tabs, too: one copy of each tab's screen, and the keyboard presses a tab.
  await active(page, 'open-conversations').click();
  await expect(screen(page, 'conversations')).toBeVisible();
  await expect(active(page, 'tab-matches')).toHaveAttribute('aria-selected', 'true');
  // An arriving screen takes the focus to its title. Until it has, a tab focused here would lose it again.
  await expect(page.getByRole('heading', { name: 'Your conversations', exact: true })).toBeFocused();
  await active(page, 'tab-you').focus();
  await page.keyboard.press('Enter');
  await expect(screen(page, 'profile')).toBeVisible();
  await active(page, 'preferences-edit').click();
  await expect(screen(page, 'preferences')).toBeVisible();
  await tabs(page, []);
  const mark = page.getByRole('checkbox').filter({ visible: true }).first();
  await expect(mark).toHaveText(/^Demo option A/);
  await expect(mark).toHaveAccessibleName(/^Demo option A/);
  // A mark that is on is drawn, and as silent as every icon.
  await expect(mark).toBeChecked();
  await expect(mark.locator('svg')).toHaveCount(1);
  expect(await heard()).toBe(0);
  await active(page, 'preferences-cancel').click();
  await active(page, 'tab-matches').click();
  await expect(screen(page, 'matches')).toBeVisible();
  await expect(page.getByTestId('screen-matches')).toHaveCount(1);
});

test('a sign-out from each screen with the bar, then back, is account entry', async ({ page }) => {
  // Conversations has no sign-out of its own, today as before: its way out is by "Your matches", with it left behind.
  for (const [route, tab, way] of [['/recommended', 'you', []], ['/explore', 'discover', []], ['/matches', 'you', []], ['/conversations', 'matches', ['open-matches']], ['/profile', 'matches', []]] as const) {
    await eligible(page);
    await active(page, `tab-${tab}`).click();
    await active(page, 'development-link').click();
    await type(page, route);
    await expect(screen(page, route.slice(1))).toBeVisible();
    await tabs(page, ['Discover', 'Matches', 'You']);
    for (const step of way) await active(page, step).click();
    await active(page, 'logout').click();
    await expect(screen(page, 'account')).toBeVisible();
    for (let back = 0; back < 3; back++) {
      await page.goBack();
      if (page.url() === 'about:blank') await page.goto(route);
      // The test controls are open to everyone, and lead a signed-out person to account entry like any other step.
      await expect(page).toHaveURL(/\/(?:account|development)$/);
      if (page.url().endsWith('/development')) await active(page, 'return-current').click();
      await expect(page).toHaveURL(/\/account$/);
      await expect(screen(page, 'account')).toBeVisible();
      await tabs(page, []);
      for (const closed of WITH_BAR) await expect(page.getByTestId(`screen-${closed.slice(1)}`)).toHaveCount(0);
    }
  }
});

/** Text at 200%, as the earlier cases double it, and its letter spacing with it, as on Android: React Native Web always reports the phone's setting as 1. A title is an `h1`. */
const scaleText = (page: Page, factor: number) => page.evaluate(by => {
  const sizes = Array.from(document.querySelectorAll<HTMLElement>('#root div, #root h1, #root input, #root button')).map(node => [node, parseFloat(getComputedStyle(node).fontSize), parseFloat(getComputedStyle(node).lineHeight), parseFloat(getComputedStyle(node).letterSpacing)] as const);
  for (const [node, size, line, spacing] of sizes) { node.style.fontSize = `${size * by}px`; if (line) node.style.lineHeight = `${line * by}px`; if (spacing) node.style.letterSpacing = `${spacing * by}px`; }
}, factor);
/** Check 4: nothing visible is cut, leaves the page or lies over other words, and every target has its 48 points. */
const layoutFaults = (page: Page) => page.evaluate(() => {
  const found: string[] = [], shown = (node: Element) => node.checkVisibility() && !node.closest('[aria-hidden="true"]');
  const name = (node: Element) => (node.getAttribute('aria-label') ?? node.textContent ?? '').slice(0, 40);
  for (const node of [...document.querySelectorAll('[role="button"], [role="tab"], [role="radio"], [role="checkbox"], button, input, textarea')].filter(shown)) {
    const box = node.getBoundingClientRect();
    if (box.width < 48 || box.height < 48) found.push(`target ${box.width} by ${box.height}: ${name(node)}`);
  }
  const words = [...document.querySelectorAll<HTMLElement>('#root div, #root h1, #root button')].filter(shown)
    .filter(node => [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim())).map(node => {
      const range = document.createRange(); range.selectNodeContents(node);
      return { node, box: range.getBoundingClientRect() };
    });
  for (const { node, box } of words) {
    if (box.left < -0.5 || box.right > window.innerWidth + 0.5 || node.scrollWidth > node.clientWidth + 1) found.push(`cut: ${name(node)}`);
    // Cut by something around it that hides what leaves its edge; a screen's own scrolling area is not that.
    for (let around: Element | null = node; around && !/auto|scroll/.test(getComputedStyle(around).overflowY); around = around.parentElement) {
      const edge = around.getBoundingClientRect();
      if (getComputedStyle(around).overflowY !== 'visible' && (box.top < edge.top - 2 || box.bottom > edge.bottom + 2)) { found.push(`cut: ${name(node)}`); break; }
    }
  }
  const bar = document.querySelector('[data-testid="tab-bar"]');
  words.forEach((one, at) => words.slice(at + 1).forEach(two => {
    if (Boolean(bar?.contains(one.node)) !== Boolean(bar?.contains(two.node))) return; // the screen scrolls behind the bar's edge
    if (Math.min(one.box.right, two.box.right) - Math.max(one.box.left, two.box.left) > 1 && Math.min(one.box.bottom, two.box.bottom) - Math.max(one.box.top, two.box.top) > 1) found.push(`over each other: ${name(one.node)} / ${name(two.node)}`);
  }));
  if (document.documentElement.scrollWidth > window.innerWidth) found.push('the page scrolls sideways');
  return found;
});
/** Where each tab's one drawn and silent icon stands to its label: above it, or to its left on the same line. */
const iconsBeside = (page: Page) => page.getByRole('tab').evaluateAll(nodes => nodes.map(node => {
  const icons = [...node.querySelectorAll('[aria-hidden="true"] svg')].map(svg => svg.getBoundingClientRect()).filter(box => box.width >= 24 && box.height >= 24);
  const range = document.createRange(); range.selectNodeContents(node.lastElementChild!);
  const label = range.getBoundingClientRect(), icon = icons[0];
  if (icons.length !== 1 || !icon) return `${icons.length} icons`;
  return icon.bottom <= label.top ? 'above' : icon.right <= label.left && icon.top < label.bottom && icon.bottom > label.top ? 'left' : 'astray';
}));
const rows = (page: Page) => page.getByRole('tab').evaluateAll(nodes => new Set(nodes.map(node => Math.round(node.getBoundingClientRect().top))).size);

test('at 320 points with text at 200%, no label is cut or overlaps and every target keeps 48 points; the bar takes three rows only while its labels need them', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/account');
  const large = async (name: string) => {
    await expect(screen(page, name)).toBeVisible();
    // At the usual size first: a target is at its smallest there.
    await expect.poll(() => layoutFaults(page), name).toEqual([]);
    const title = page.getByRole('heading', { level: 1 }).filter({ visible: true }).first(), size = () => title.evaluate(node => parseFloat(getComputedStyle(node).fontSize)), usual = await size();
    await scaleText(page, 2);
    expect(await size(), `${name}: the title is enlarged too`).toBe(2 * usual);
    await expect.poll(() => layoutFaults(page), name).toEqual([]);
    await scaleText(page, 0.5);
  };
  await large('account');
  // The measure finds a title that is cut, by the page's width or by its own box.
  for (const cut of [{ whiteSpace: 'nowrap', width: '60px' }, { height: '10px', overflow: 'hidden' }]) {
    const title = screen(page, 'account').locator('h1').first(), words = (await title.innerText()).slice(0, 40), before = await title.getAttribute('style');
    await title.evaluate((node, style) => { Object.assign((node as HTMLElement).style, style); }, cut);
    expect(await layoutFaults(page)).toContain(`cut: ${words}`);
    await title.evaluate((node, style) => { if (style === null) node.removeAttribute('style'); else node.setAttribute('style', style); }, before);
    expect(await layoutFaults(page)).toEqual([]);
  }
  await active(page, 'recover-access').click(); await large('recovery');
  await active(page, 'recovery-email').fill('alex@example.invalid');
  await active(page, 'recovery-submit').click(); await active(page, 'open-reset').click(); await large('reset-password');
  await active(page, 'reset-cancel').click();
  await active(page, 'account-email').fill('alex@example.invalid');
  await active(page, 'account-password').fill('fixture-passphrase');
  await active(page, 'account-submit').click(); await large('verify');
  await scenario(page, 'eligible', 'recommended');
  await expect(active(page, 'like-profile-jules')).toBeEnabled();
  for (const [tab, name] of [['discover', 'recommended'], ['matches', 'matches'], ['you', 'profile']] as const) {
    await active(page, `tab-${tab}`).click();
    await expect(screen(page, name)).toBeVisible();
    await expect.poll(() => rows(page)).toBe(1);
    await expect.poll(() => layoutFaults(page), name).toEqual([]);
    // Each change of form is counted: one there, one back, and none while it stands.
    await page.evaluate(() => {
      const seen: number[] = []; Object.assign(window, { forms: seen });
      const watch = () => { const now = new Set([...document.querySelectorAll('[role="tab"]')].map(node => Math.round(node.getBoundingClientRect().top))).size; if (seen.at(-1) !== now) seen.push(now); if (seen.length < 50) requestAnimationFrame(watch); };
      watch();
    });
    await scaleText(page, 2);
    await expect.poll(() => rows(page)).toBe(3);
    await expect.poll(() => layoutFaults(page), name).toEqual([]);
    expect(await iconsBeside(page)).toEqual(['left', 'left', 'left']);
    await page.waitForTimeout(300);
    await page.setViewportSize({ width: 640, height: 568 });
    await expect.poll(() => rows(page)).toBe(1);
    await page.setViewportSize({ width: 320, height: 568 });
    await expect.poll(() => rows(page)).toBe(3);
    await scaleText(page, 0.5);
    await expect.poll(() => rows(page)).toBe(1);
    await expect.poll(() => page.evaluate(() => (window as unknown as { forms: number[] }).forms)).toEqual([1, 3, 1, 3, 1]);
  }
});
