// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function walkFiles(dir, exts, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(full, exts, out);
    else if (exts.some(ext => e.name.endsWith(ext))) out.push(full);
  }
  return out;
}

function loadLocaleDict(relPath) {
  let registered = null;
  const ctx = {
    window: {
      FGC_I18N: { registerLocale(code, obj) { registered = { code, obj }; } },
      FGC_I18N_PENDING: [],
      addEventListener() {},
      dispatchEvent() {},
      location: { search: '' },
      localStorage: { getItem: () => null, setItem: () => {} }
    },
    document: { documentElement: { lang: 'en', setAttribute() {} }, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null },
    MutationObserver: class { observe() {} disconnect() {} },
    CustomEvent: class {},
    console
  };
  ctx.self = ctx.window;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8'), ctx);
  if (registered) return registered.obj.dict;
  const p = ctx.window.FGC_I18N_PENDING[0];
  return p?.dict || p?.[1]?.dict || null;
}

function loadEsDict() {
  const src = fs.readFileSync(path.join(ROOT_DIR, 'app/web/js/panel/i18n.js'), 'utf8');
  const m = src.match(/const\s+DICT_ES\s*=\s*(\{[\s\S]*?\n\s*\});/);
  assert.ok(m, 'DICT_ES must exist in i18n.js');
  return vm.runInNewContext(`(${m[1]})`);
}

function loadTutorialLocale(relPath) {
  const ctx = { window: {} };
  ctx.self = ctx.window;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8'), ctx);
  const key = Object.keys(ctx.window).find(k => k.startsWith('FGC_TUTORIAL_I18N_'));
  return key ? ctx.window[key] : null;
}

test('Syntax: all JS/MJS files in app/ pass node --check', () => {
  const files = walkFiles(path.join(ROOT_DIR, 'app'), ['.js', '.mjs']);
  assert.ok(files.length >= 60, `Expected >=60 JS/MJS files, found ${files.length}`);
  for (const fp of files) {
    execFileSync(process.execPath, ['--check', fp], { stdio: 'pipe' });
  }
});

test('CEF-01 & Security: zero native alert/confirm/prompt/eval/new Function in app/web/', () => {
  const files = walkFiles(path.join(ROOT_DIR, 'app/web'), ['.js', '.html']);
  const violations = [];
  for (const fp of files) {
    const rel = path.relative(ROOT_DIR, fp).replace(/\\/g, '/');
    const lines = fs.readFileSync(fp, 'utf8').split(/\r?\n/);
    lines.forEach((ln, idx) => {
      const trimmed = ln.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
      if (/\b(?:window\.)?(?:confirm|prompt|alert)\s*\(/.test(ln)) {
        violations.push(`${rel}:${idx + 1} native dialog: ${trimmed.slice(0, 90)}`);
      }
      if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(ln)) {
        violations.push(`${rel}:${idx + 1} dynamic eval: ${trimmed.slice(0, 90)}`);
      }
    });
  }
  assert.deepEqual(violations, [], `Found forbidden CEF/eval calls:\n${violations.join('\n')}`);
});

test('UI-01 & SSE-02: core wiring & per-role Web Lock regressions stay fixed', () => {
  const histEngine = fs.readFileSync(path.join(ROOT_DIR, 'app/web/js/core/vs-history-engine.js'), 'utf8');
  assert.equal(histEngine.includes('buildFlagSlotHtml'), false, 'vs-history-engine.js must not call non-existent buildFlagSlotHtml');
  assert.equal(histEngine.includes('wrapFlagHtml'), true, 'vs-history-engine.js must call wrapFlagHtml');

  const audEngine = fs.readFileSync(path.join(ROOT_DIR, 'app/web/js/core/audio-engine.js'), 'utf8');
  assert.match(audEngine, /role\s*===\s*'audio-hub'\s*\|\|\s*role\s*===\s*'hub'/, 'audio-engine.js must recognize audio-hub role');

  const panelAud = fs.readFileSync(path.join(ROOT_DIR, 'app/web/js/panel/panel-audio.js'), 'utf8');
  assert.match(panelAud, /if\s*\(\s*draggingAudVol\s*\)\s*return;/, 'renderEventsMatrix must guard against mid-drag rebuild');

  const locks = [
    ['app/web/index.html', 'fgc_sse_leader_scorebar'],
    ['app/web/vs.html', 'fgc_sse_leader_vs'],
    ['app/web/brackets.html', 'fgc_sse_leader_brackets'],
    ['app/web/results.html', 'fgc_sse_leader_results']
  ];
  for (const [rel, expectedLock] of locks) {
    const html = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    assert.equal(html.includes(expectedLock), true, `${rel} must use dedicated Web Lock ${expectedLock}`);
    assert.equal(html.includes("ev.data?.type === 'branding'") || html.includes("ev.data.type === 'branding'"), true, `${rel} must relay branding over BroadcastChannel`);
  }
});

test('I18N-01: 7-language parity across ES, JA, DE, FR, IT, PT and 8 tutorial modules', () => {
  const es = loadEsDict();
  const locales = {
    es,
    ja: loadLocaleDict('app/web/js/panel/locales/ja.js'),
    de: loadLocaleDict('app/web/js/panel/locales/de.js'),
    fr: loadLocaleDict('app/web/js/panel/locales/fr.js'),
    it: loadLocaleDict('app/web/js/panel/locales/it.js'),
    pt: loadLocaleDict('app/web/js/panel/locales/pt.js')
  };

  const refKeys = new Set(Object.keys(locales.ja));
  assert.ok(refKeys.size >= 4660, `Expected >=4660 master keys, got ${refKeys.size}`);

  for (const [code, dict] of Object.entries(locales)) {
    assert.ok(dict, `Locale ${code} failed to load`);
    const keys = new Set(Object.keys(dict));
    const missing = [...refKeys].filter(k => !keys.has(k));
    assert.equal(missing.length, 0, `Locale ${code} is missing ${missing.length} keys (sample: ${missing.slice(0, 5).join(' | ')})`);
    assert.ok(dict['★ T8 The Mixup 2025'], `Locale ${code} must include ★ T8 The Mixup 2025`);
    for (const verKey of [
      'Thanks for updating to {version}!',
      'Thank you for sticking with FGC Open Scorebars and updating to {version}. I hope the latest improvements and fixes give your tournaments and streams a great boost.',
      "✨ See What's New in {version}"
    ]) {
      assert.ok(dict[verKey]?.includes('{version}'), `Locale ${code} key "${verKey}" must preserve {version} placeholder`);
    }
  }

  // Tutorial modules parity (8 modules across JA/DE/FR/IT/PT — each injects .<lang> onto FGC_TUTORIAL_CONTENT.MODULES)
  const tutSrc = fs.readFileSync(path.join(ROOT_DIR, 'app/web/js/panel/tutorial-content.js'), 'utf8');
  const tutCtx = { window: { FGC_TUTORIAL_LOCALES: {} }, document: {} };
  tutCtx.self = tutCtx.window;
  vm.runInNewContext(tutSrc, tutCtx);
  const enMods = tutCtx.window.FGC_TUTORIAL_CONTENT?.MODULES || [];
  assert.equal(enMods.length, 8, 'Expected 8 master tutorial modules');

  for (const code of ['ja', 'de', 'fr', 'it', 'pt']) {
    const locSrc = fs.readFileSync(path.join(ROOT_DIR, `app/web/js/panel/locales/tutorial-${code}.js`), 'utf8');
    vm.runInNewContext(locSrc, tutCtx);
    for (const mod of enMods) {
      assert.ok(mod.title?.[code], `tutorial-${code}.js missing module title for "${mod.id}"`);
      for (const topic of (mod.topics || [])) {
        assert.ok(topic.title?.[code], `tutorial-${code}.js missing topic "${topic.id}" in "${mod.id}"`);
      }
    }
  }
});
