// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/state`);
      if (res.ok) return;
    } catch {}
    await new Promise(r => setTimeout(r, 120));
  }
  throw new Error(`Test server did not become ready within ${timeoutMs}ms`);
}

test('SYNC-01..09: static cross-workspace sync invariants in Panel, Dock & Server', () => {
  const panelApp = fs.readFileSync(path.join(ROOT_DIR, 'app/web/js/panel/panel-app.js'), 'utf8');
  assert.equal(panelApp.includes('truncated for diff preview'), false, 'panel-app.js must never be truncated');
  assert.ok(panelApp.split(/\r?\n/).length > 16000, 'panel-app.js must remain complete (>16,000 lines)');

  // loadSetToScorebar must always return VS Splash to source: 'current'
  const loadSetIdx = panelApp.indexOf('function loadSetToScorebar(');
  assert.ok(loadSetIdx > 0);
  const loadSetBody = panelApp.slice(loadSetIdx, loadSetIdx + 6200);
  assert.match(loadSetBody, /source:\s*'current'/, 'loadSetToScorebar must sync VS source back to current');

  // Dock loadTournamentSet must also set vs.source = 'current' and copy bracket
  const dockHtml = fs.readFileSync(path.join(ROOT_DIR, 'app/web/dock.html'), 'utf8');
  const dockSetIdx = dockHtml.indexOf('function loadTournamentSet(');
  assert.ok(dockSetIdx > 0);
  const dockSetBody = dockHtml.slice(dockSetIdx, dockSetIdx + 3000);
  assert.match(dockSetBody, /source:\s*'current'/, 'dock.html loadTournamentSet must set vs.source to current');
  assert.match(dockSetBody, /bracket:\s*s\.p1\?\.bracket/, 'dock.html loadTournamentSet must preserve [W]/[L] bracket');

  // Panel loads modular panel-sync-guard.js
  const panelHtml = fs.readFileSync(path.join(ROOT_DIR, 'app/web/panel.html'), 'utf8');
  assert.equal(panelHtml.includes('js/panel/panel-sync-guard.js'), true, 'panel.html must load panel-sync-guard.js');
});

test('SYNC-03 & SYNC-04: server auto-clears stale VS custom art on player change, preserves on swap, and resets _cid on server pushes', async (t) => {
  const tmpData = fs.mkdtempSync(path.join(os.tmpdir(), 'fgc_sync_e2e_'));
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  const child = spawn(process.execPath, [path.join(ROOT_DIR, 'app', 'server', 'server.mjs')], {
    cwd: ROOT_DIR,
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', FGC_DATA_DIR: tmpData },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  t.after(async () => {
    try { child.kill('SIGKILL'); } catch {}
    await new Promise(r => setTimeout(r, 200));
    fs.rmSync(tmpData, { recursive: true, force: true });
  });

  await waitForServer(baseUrl);

  const postState = async (patch) => {
    const r = await fetch(`${baseUrl}/api/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    });
    assert.equal(r.status, 200);
    return r.json();
  };

  // 1. Set initial match + custom VS images + client seq
  const s1 = await postState({
    _cid: 'panel_test',
    _seq: 10,
    p1: { name: 'RETSU', score: 1 },
    p2: { name: 'ORACLE', score: 2 },
    vs: {
      source: 'current',
      p1CustomImage: '/media/assets/_vs_custom/retsu.png',
      p2CustomImage: '/media/assets/_vs_custom/oracle.png'
    }
  });
  assert.equal(s1.vs.p1CustomImage, '/media/assets/_vs_custom/retsu.png');
  assert.equal(s1.vs.p2CustomImage, '/media/assets/_vs_custom/oracle.png');

  // 2. Swap P1 <-> P2 carrying swapped custom images -> must preserve swapped art
  const sSwap = await postState({
    p1: { name: 'ORACLE', score: 2 },
    p2: { name: 'RETSU', score: 1 },
    vs: {
      p1CustomImage: '/media/assets/_vs_custom/oracle.png',
      p2CustomImage: '/media/assets/_vs_custom/retsu.png'
    }
  });
  assert.equal(sSwap.vs.p1CustomImage, '/media/assets/_vs_custom/oracle.png');
  assert.equal(sSwap.vs.p2CustomImage, '/media/assets/_vs_custom/retsu.png');

  // 3. Load a NEW P1 player without sending p1CustomImage -> server must auto-clear stale P1 art, keep P2 art!
  const sNew = await postState({
    p1: { name: 'KAZUYA_NEW', score: 0 }
  });
  assert.equal(sNew.vs.p1CustomImage, '', 'Stale P1 custom VS image must clear when switching to a different player');
  assert.equal(sNew.vs.p2CustomImage, '/media/assets/_vs_custom/retsu.png', 'Unchanged P2 custom VS image must stay intact');

  // 4. Stamp _cid/_seq then trigger server-side /api/tournament/clear -> server must reset _cid/_seq so Panel never drops SSE
  await postState({ _cid: 'panel_test', _seq: 99, tournament: 'TEST CUP' });
  const clrRes = await fetch(`${baseUrl}/api/tournament/clear`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'all', resetLiveData: true })
  });
  assert.equal(clrRes.status, 200);
  const clrData = await clrRes.json();
  assert.equal(clrData.state._cid, '', 'Server-initiated tournament/clear must reset _cid so Panel accepts SSE');
  assert.equal(clrData.state._seq, 0, 'Server-initiated tournament/clear must reset _seq so Panel accepts SSE');
});
