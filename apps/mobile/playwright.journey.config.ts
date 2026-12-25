import { defineConfig } from '@playwright/test';

// The account journey of `server` mode, in a browser against Glow's own server (AC1's brief, D12).
// The proof's `composed-serve` gives the pages and the server on one address and is started before
// this suite (README.md, "The account journey"). A test harness, not a consumer web target. No trace,
// picture or page snapshot is kept: each could hold a token or a typed address.
export default defineConfig({
  testDir: './journey',
  testMatch: '*.spec.ts',
  outputDir: './.work/journey-results',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    baseURL: process.env.GLOW_JOURNEY_ORIGIN,
    viewport: { width: 390, height: 844 },
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
});
