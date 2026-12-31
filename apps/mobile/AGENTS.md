This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

Also follow the repository-root `AGENTS.md`. This app is a development-only preview, on fixtures or, for the account, the way in to a profile that shows and the member's own page, against Glow's own development server; this directory's `README.md` has the walkthroughs and verified limits.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Run these from this directory on the pinned toolchain: Node 24.19.0 and npm 11.9.0. `.npmrc` sets `engine-strict`, so any other npm fails with `EBADENGINE`. Use npm only.

```bash
npm ci --ignore-scripts                    # install exactly from package-lock.json
npm start                                  # Expo dev server through the development-only wrapper
npm run android                            # the same wrapper; opens an installed Android emulator
npm run ios                                # the same wrapper; opens an installed iOS simulator
npm run check                              # typecheck, lint and unit tests
EXPO_OFFLINE=1 npm run check:expo          # SDK compatibility against the installed map
EXPO_OFFLINE=1 npm run export:development  # development JS bundles in .work/native-export
npm run test:rendered                      # fixture journeys rendered in Chromium (Playwright)
npm run test:journey                       # the client against Glow's own server, without a browser (README, "The account journey")
npm run test:journey:browser               # the pages on that server, from the welcome to the member's own page, in Chromium
```

- `start`, `android`, `ios`, `check:expo` and `export:development` run `scripts/development.mjs`. It supplies `GLOW_APP_ENV=development` and `EXPO_PUBLIC_GLOW_MODE=fixture`, takes `EXPO_PUBLIC_GLOW_MODE=server` instead when it is set, and refuses any other value. `app.config.ts` rejects Expo CLI runs without them, so use the npm scripts rather than calling Expo directly.
- Run `npm run check` before declaring a mobile change done. Add `check:expo`, `export:development` and `test:rendered` when the assignment needs rendering or export proof.
- `test:rendered` needs the Chromium revision pinned by `@playwright/test`. In Claude Code cloud sessions, the preinstalled Chromium is a different revision, and `playwright install` must not be run there. The pinned-browser evidence therefore comes from hosted CI (Foundation, Mobile checks). A local run against another browser is informational only. **A CLI environment can provide the pinned browser** (Nathan's CLI agent in an open environment; OD-43, OD-57): when a prompt names one and authorizes it, `npx playwright install --with-deps chromium` and `npm run test:rendered` run there at the pinned revision, and CI's run stays the run of record. See `docs/operations/local-development.md`.

## Dependency changes

Change dependencies only when an assignment requires it.

1. Choose the SDK-compatible version with Expo's installer, never `npm install <package>` or another package manager. Run it through the wrapper so `app.config.ts` accepts the environment: `npm_config_ignore_scripts=true node scripts/development.mjs install <package>` is `npx expo install <package>` with the fixture environment and without package install scripts. A bare `npx expo install` fails the config guard. `.npmrc` sets `save-exact`; the result must be an exact version in `package.json`.
2. Reinstall with `npm ci --ignore-scripts` and review the complete `package-lock.json` diff, including new transitive packages and install scripts.
3. Update `dependency-inventory.json` (lockfile package entries with license metadata) to match the lockfile.
4. Run the checks above. A dependency change is full scope for CI and review.
5. **`noxcturnal` stays unloaded** (DM-36). Expo SDK 58 installs `noxcturnal`, a native Metro transform whose published versions carry no provenance attestation, but the build does not load it: `@expo/cli` turns its worker on only when `app.config.ts` sets `experiments.noxcturnalTransformWorker`. A change that sets that flag, imports `noxcturnal`, or upgrades `expo`, `@expo/cli` or `@expo/metro-config` records whether `export:development` loads `noxcturnal`'s native addon, by a load trace like M06's exact-head review ran. If it does, the change goes to the Dev Manager before its exact-head review, and that review names it.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Release block

No EAS project, signing identity, store submission or over-the-air update is configured or authorized.

- `app.config.ts` rejects any environment other than `GLOW_APP_ENV=development` with `EXPO_PUBLIC_GLOW_MODE` at `fixture` or `server`, `server` without a safe development origin, and any EAS build profile other than `development`. Both modes are development only.
- The runtime refuses to render routes when `__DEV__` is false.
- Do not run `eas` or `eas-cli` (build, submit, update), create an EAS project, add signing credentials or weaken these guards unless Nathan explicitly authorizes release work.
- `export:development` produces development JavaScript bundles, not signed builds.

## The two modes

- **`fixture`** is the default: every screen, on samples inside the app. **`server`** runs against Glow's own server: the pages before an account, the account, the seven steps of sign-up, the ones after them, and the member's own page with what hangs from it: the profile field by field, photos, preferences, both consents and the pause. The pages of a signed-in person all stand on `/`. What the server holds says which step is open; once sign-up is over a start opens the member's own page, or, for a profile that is not paused, the page that waits while only Glow's own work is left. Beside it the app remembers, for this person and this run alone, a way back, that they are at their own page and which pages opened from there, the sheet that stands open, the consent that a box was ticked for, a page that another one opened, a page passed over, an answer that waits for its save, the last page for while the server cannot be read, whether the page that comes once has come, and the pages where something is not saved yet (`src/member/way.ts`). No address and nothing that is stored chooses a page. This mode has no sample: nothing that `src/account/root.tsx` or its screens import may reach one, and a new file in `src/app` goes into `src/account/routes.ts` as open or closed. Tests hold both.
- **A sign-in is kept in the phone's secure storage and nowhere else** (AC1's brief, D7). Never log a token, a password, a code or an email address, or put one in a URL, an error or a test's output.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.config.ts` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build (`node scripts/development.mjs run:ios` or `run:android` on an equipped workstation; the wrapper passes them to the Expo CLI with the fixture environment). Native builds and device runs have not been performed for this foundation.
- Prefer recommended Expo modules over third-party libraries, and follow "Dependency changes" above before adding one.
