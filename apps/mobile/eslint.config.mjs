import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';

const markup = {
  selector: [
    'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
    'Property[key.name="dangerouslySetInnerHTML"]',
    'AssignmentExpression[left.property.name="innerHTML"]',
  ].join(', '),
  message: 'Render text without inserting raw markup.',
};
const unencrypted = {
  selector: String.raw`Literal[value=/^http:\/\//i], TemplateElement[value.raw=/^http:\/\//i]`,
  message: 'Use an encrypted address.',
};
const outside = {
  selector: [
    'CallExpression[callee.property.name=/^(openURL|openBrowserAsync|openAuthSessionAsync)$/]',
    'CallExpression[callee.object.name="window"][callee.property.name="open"]',
    'AssignmentExpression[left.object.property.name="location"][left.property.name="href"]',
    'AssignmentExpression[left.object.name="location"][left.property.name="href"]',
  ].join(', '),
  message: 'Review navigation outside the app.',
};

export default defineConfig([
  { linterOptions: { noInlineConfig: true } },
  { ignores: ['node_modules/**', '.work/**', '.expo/**'] },
  {
    files: ['**/*.{mjs,ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: { process: 'readonly' } },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': hooks },
    // no-console (ESLint core): app code never logs, so no message text, response or provider
    // text reaches a console (M05 finding 18; ADR 0003, decision 3).
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error', 'no-console': 'error' },
  },
  {
    // Every code file of the app, its tests and settings too. No entry of a list excepts anything.
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    languageOptions: {
      globals: { setTimeout: 'readonly', setInterval: 'readonly', window: 'readonly', global: 'readonly' },
    },
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-imports': ['error', {
        paths: [{
          name: 'react-native',
          importNames: ['AsyncStorage', 'WebView', 'Linking'],
          message: 'Review storage, embedded content and external navigation first.',
        }],
        patterns: [{
          group: ['react-native-webview', '@react-native-async-storage/async-storage',
            'react-native-mmkv', 'expo-linking', 'expo-web-browser'],
          message: 'Review storage, embedded content and external navigation first.',
        }],
      }],
      'no-restricted-syntax': ['error', markup, unencrypted, outside],
    },
  },
  {
    // Tests and the Playwright settings speak to this machine, so this one form is left out there.
    // Never under src/app: every file there is a page of the app, whatever its name.
    files: ['**/*.test.*', '**/*.spec.*', 'playwright.config.ts', 'playwright.journey.config.ts'],
    ignores: ['src/app/**'],
    rules: { 'no-restricted-syntax': ['error', markup, outside] },
  },
]);
