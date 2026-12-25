import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { generate } from './theme-tokens.mjs';

const colours = value => ({ bg: { base: value } });
const source = value => JSON.stringify({
  color: { night: colours(value), day: colours('#FFFFFF') },
  font: { family: { interface: 'Test Sans' }, fallback: ['sans-serif'], files: { 'Test Sans': { weights: [700], licence: 'none' } } },
  type: { eyebrow: { family: 'interface', weight: 700, size: 12, line: 16, tracking: 1.4, case: 'upper' } },
  space: { 1: 4 }, radius: { control: 12 }, border: { width: 1 }, opacity: { pressed: 0.8 },
  size: { touchMin: 48, button: 52, input: 54, contentMax: 640, unused: 1 },
  checks: { note: 'never copied', text: [], nonText: [], rampLightnessRises: { theme: 'night', tokens: [] } },
});

test('the token script reads the named commit, not the working files, and a second run changes nothing', () => {
  const clone = mkdtempSync(join(tmpdir(), 'glow-tokens-'));
  const git = (...args) => {
    const result = spawnSync('git', ['-C', clone, '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  try {
    const path = join(clone, 'docs/brand/tokens');
    mkdirSync(path, { recursive: true });
    git('init', '--quiet');
    writeFileSync(join(path, 'glow-tokens.json'), source('#000001'));
    git('add', '.'); git('commit', '--quiet', '-m', 'one');
    const first = git('rev-parse', 'HEAD'), written = generate(clone);
    assert.equal(generate(clone), written);
    assert.match(written, new RegExp(`commit ${first}, docs/brand/tokens/glow-tokens\\.json`));
    assert.match(written, /"base": "#000001"/);
    assert.match(written, /"fontFamily": "TestSans-700",\s+"fontSize": 12,\s+"lineHeight": 16,\s+"letterSpacing": 1\.4,\s+"textTransform": "uppercase"/);
    assert.doesNotMatch(written, /#FFFFFF|never copied|unused|licence/);
    writeFileSync(join(path, 'glow-tokens.json'), source('#000002'));
    assert.equal(generate(clone), written, 'an uncommitted value never goes in');
    git('commit', '--quiet', '-am', 'two');
    assert.match(generate(clone), /"base": "#000002"/);
    assert.equal(generate(clone, first), written);
    assert.throws(() => generate(clone, 'no-such-commit'), /git rev-parse failed/);
  } finally { rmSync(clone, { recursive: true, force: true }); }
});
