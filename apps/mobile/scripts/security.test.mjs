import assert from 'node:assert/strict';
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
