import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

// Test the actual TypeScript modules using the installed TypeScript compiler.
// No real Gmail account or browser profile is used.
const ts = createRequire(import.meta.url)('typescript');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modules = new Map();
function load(file) {
  const path = resolve(root, file.endsWith('.ts') ? file : `${file}.ts`);
  if (modules.has(path)) return modules.get(path).exports;
  const { outputText, diagnostics } = ts.transpileModule(readFileSync(path, 'utf8'), {
    fileName: path,
    reportDiagnostics: true,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  assert.equal((diagnostics ?? []).filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
  const module = { exports: {} };
  modules.set(path, module);
  new Function('require', 'module', 'exports', outputText)(
    relative => load(resolve(dirname(path), relative)), module, module.exports,
  );
  return module.exports;
}
const settings = load('src/storage/settings.ts');
const extras = load('src/shared/extras.ts');
const { panic } = load('src/shared/panic.ts');
const memory = Object.create(null);
globalThis.chrome = { storage: { local: {
  async get(key) { return { [key]: structuredClone(memory[key]) }; },
  async set(values) { Object.assign(memory, structuredClone(values)); },
  async remove(key) { delete memory[key]; },
} } };

test('privacy defaults and invalid settings normalization', () => {
  assert.equal(settings.DEFAULT_SETTINGS.enabled, true);
  for (const field of settings.PRIVACY_FIELDS) assert.equal(settings.DEFAULT_SETTINGS[field], false);
  const value = settings.normalizeSettings({ blurIntensity: 100, blurSubjects: true, enabled: 'false', unknown: 1 });
  assert.equal(value.blurIntensity, 20);
  assert.equal(value.blurSubjects, true);
  assert.equal(value.enabled, true);
  assert.equal('unknown' in value, false);
  assert.equal(settings.normalizeSettings({ blurIntensity: -2 }).blurIntensity, 2);
  assert.equal(settings.normalizeSettings({ blurLabels: true }).blurLabels, true);
  assert.equal(settings.normalizeSettings({ blurLabels: 'true' }).blurLabels, false);
  assert.equal(settings.normalizeSettings({}).blurLabels, false);
});

test('Home, Office, Public privacy profiles', () => {
  assert.equal(settings.makeProfile('home').blurSubjects, false);
  assert.equal(settings.makeProfile('office').blurSubjects, true);
  const publicProfile = settings.makeProfile('public');
  for (const field of settings.PRIVACY_FIELDS) assert.equal(publicProfile[field], true);
  assert.equal(publicProfile.revealOnHover, false);
});

test('Matrix configuration normalizes local input and rejects unsafe wallpaper URLs', () => {
  const value = extras.normalizeExtras({ theme: 'bad', wallpaper: 'https://example.test/image.png', fontSize: 50, idle: 4, codedWords: [' hello ', 'HELLO', 'bad!', '0123'], highlightSenders: ['ALICE@example.test', 'alice@example.test', 'bad'] });
  assert.equal(value.theme, 'matrix');
  assert.equal(value.wallpaper, '');
  assert.equal(value.fontSize, 22);
  assert.equal(value.idle, 0);
  assert.deepEqual(value.codedWords, ['HELLO', '0123']);
  assert.deepEqual(value.highlightSenders, ['alice@example.test']);
});

test('four-digit PIN hash supports leading zeros and is salt-specific', async () => {
  const a = await extras.hashPin('0123', 'test-salt-A');
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.equal(await extras.hashPin('0123', 'test-salt-A'), a);
  assert.notEqual(await extras.hashPin('0124', 'test-salt-A'), a);
  assert.notEqual(await extras.hashPin('0123', 'test-salt-B'), a);
});

test('custom profile persists without storing transient screenshot mode', async () => {
  assert.equal(await settings.getCustomProfile(), null);
  await settings.saveCustomProfile({ ...settings.makeProfile('office'), screenshotMode: true });
  const profile = await settings.getCustomProfile();
  assert.equal(profile.blurSubjects, true);
  assert.equal(profile.screenshotMode, false);
});

test('panic masks without a PIN and locks when a PIN is configured', async () => {
  await globalThis.chrome.storage.local.remove(extras.LOCK_KEY);
  assert.equal(await panic(), 'screenshot');
  assert.equal((await settings.getSettings()).screenshotMode, true);
  const salt = 'panic-test';
  const hash = await extras.hashPin('1234', salt);
  await globalThis.chrome.storage.local.set({ [extras.LOCK_KEY]: { salt, hash, locked: false } });
  assert.equal(await panic(), 'lock');
  assert.deepEqual(await extras.getLock(), { salt, hash, locked: true });
});
