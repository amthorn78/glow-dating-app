import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { ESLint } from 'eslint';

// Synthetic inputs for lintText only. No sample is evaluated.
const lint = new ESLint();
const samples = [
  ['no-eval', 'eval(text); // eslint-disable-line no-eval'],
  ['no-implied-eval', 'setTimeout("invoke()", 1);'],
  ['no-new-func', 'new Function(text);'],
  ['no-script-url', 'const address = "javascript:invoke()";'],
  ['no-restricted-imports', 'import { WebView } from "react-native-webview";'],
  ['no-restricted-imports', 'import store from "@react-native-async-storage/async-storage";'],
  ['no-restricted-imports', 'import { Linking } from "react-native";'],
  ['no-restricted-syntax', 'const page = <div dangerouslySetInnerHTML={{ __html: text }} />;'],
  ['no-restricted-syntax', 'element.innerHTML = text;'],
  ['no-restricted-syntax', 'fetch("http://example.invalid");'],
  ['no-restricted-syntax', 'fetch(`http://${host}`);'],
  ['no-restricted-syntax', 'Linking.openURL(address);'],
  ['no-restricted-syntax', 'location.href = address;'],
];

test('the app lint rejects every security sample, even with inline configuration', async () => {
  for (const [rule, source] of samples) {
    const [result] = await lint.lintText(source, { filePath: 'src/security-sample.tsx' });
    assert.ok(result.messages.some(m => m.ruleId === rule && m.severity === 2), rule);
  }
  const [safe] = await lint.lintText('fetch("https://example.invalid");', { filePath: 'src/safe.ts' });
  assert.equal(safe.errorCount, 0);
});

const rings = async (filePath, source, rule) => {
  const [result] = await lint.lintText(source, { filePath });
  return result.messages.some(m => m.ruleId === rule && m.severity === 2);
};

test('the rules reach every kind of file, tests and settings too', async () => {
  for (const file of ['lib/sample.ts', 'App.tsx', 'scripts/sample.mjs', 'sample.config.js', 'src/sample.spec.ts',
    'src/sample.test.helper.ts', 'rendered/sample.spec.ts', 'journey/sample.ts', 'src/app/sample.test.tsx']) {
    assert.ok(await rings(file, 'eval(text);', 'no-eval'), file);
  }
});

test('an address without encryption passes in tests and the Playwright settings alone, and in no page', async () => {
  const source = 'export const address = "http://127.0.0.1:1";';
  for (const [file, expected] of [
    ['src/sample.test.ts', false], ['rendered/sample.spec.ts', false],
    ['playwright.config.ts', false], ['playwright.journey.config.ts', false],
    ['src/app/sample.test.tsx', true], ['src/app/deep/sample.spec.ts', true],
    ['src/sample.ts', true], ['journey/sample.ts', true], ['app.config.ts', true],
  ]) {
    assert.equal(await rings(file, source, 'no-restricted-syntax'), expected, file);
  }
  assert.ok(await rings('src/sample.test.ts', 'element.innerHTML = text;', 'no-restricted-syntax'));
});

test('the rules hold for each code file of the app that Git knows', async () => {
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0')
    .filter(file => /\.[cm]?[jt]sx?$/i.test(file));
  assert.ok(files.length > 200);
  const sample = await lint.calculateConfigForFile('src/sample.ts');
  const forms = sample.rules['no-restricted-syntax'];
  const [, , unencrypted] = forms;
  assert.match(unencrypted.message, /encrypted/);
  for (const file of files) {
    const config = await lint.calculateConfigForFile(file);
    assert.ok(config, `${file} is not linted`);
    assert.equal(config.linterOptions.noInlineConfig, true, file);
    for (const rule of ['no-eval', 'no-implied-eval', 'no-new-func', 'no-script-url', 'no-restricted-imports']) {
      assert.deepEqual(config.rules[rule], sample.rules[rule], `${file}: ${rule}`);
    }
    const local = !file.startsWith('src/app/')
      && (/\.(test|spec)\./.test(file) || /^playwright(\.journey)?\.config\.ts$/.test(file));
    assert.deepEqual(config.rules['no-restricted-syntax'], forms.filter(form => !local || form !== unencrypted), file);
  }
});
