// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  isPathInside,
  writeFileAtomic,
  writeJsonAtomic,
  isPrivateOrLoopbackHost
} from '../app/server/safe-io.mjs';
import { createAssetManager } from '../app/server/assets.mjs';
import {
  buildZipBuffer,
  parseZipBuffer,
  sanitizeLayer,
  sanitizeManifest
} from '../app/server/custom-overlays.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function makeTempDir(prefix = 'fgc_test_') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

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

function buildSpoofedZipBomb(entryName, realPayload, declaredUncompSize) {
  const nameBuf = Buffer.from(entryName, 'utf8');
  const compData = zlib.deflateRawSync(realPayload);
  const crc = 0;

  const localHdr = Buffer.alloc(30);
  localHdr.writeUInt32LE(0x04034b50, 0);
  localHdr.writeUInt16LE(20, 4);
  localHdr.writeUInt16LE(0, 6);
  localHdr.writeUInt16LE(8, 8); // deflate
  localHdr.writeUInt32LE(crc, 14);
  localHdr.writeUInt32LE(compData.length, 18);
  localHdr.writeUInt32LE(declaredUncompSize, 22);
  localHdr.writeUInt16LE(nameBuf.length, 26);
  localHdr.writeUInt16LE(0, 28);

  const localEntry = Buffer.concat([localHdr, nameBuf, compData]);

  const cdHdr = Buffer.alloc(46);
  cdHdr.writeUInt32LE(0x02014b50, 0);
  cdHdr.writeUInt16LE(20, 4);
  cdHdr.writeUInt16LE(20, 6);
  cdHdr.writeUInt16LE(0, 8);
  cdHdr.writeUInt16LE(8, 10);
  cdHdr.writeUInt32LE(crc, 16);
  cdHdr.writeUInt32LE(compData.length, 20);
  cdHdr.writeUInt32LE(declaredUncompSize, 24);
  cdHdr.writeUInt16LE(nameBuf.length, 28);
  cdHdr.writeUInt16LE(0, 30);
  cdHdr.writeUInt16LE(0, 32);
  cdHdr.writeUInt32LE(0, 42);
  const cdEntry = Buffer.concat([cdHdr, nameBuf]);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(cdEntry.length, 12);
  eocd.writeUInt32LE(localEntry.length, 16);

  return Buffer.concat([localEntry, cdEntry, eocd]);
}

test('SEC-01: safe-io path containment & assets.mjs clearPackCache blocks traversal', (t) => {
  const tmp = makeTempDir('fgc_sec01_');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const sentinelFile = path.join(tmp, 'sentinel-do-not-delete.json');
  fs.writeFileSync(sentinelFile, '{"ok":true}', 'utf8');

  assert.equal(isPathInside(path.join(tmp, 'assets'), path.join(tmp, 'assets', 't8', 'full')), true);
  assert.equal(isPathInside(path.join(tmp, 'assets'), path.join(tmp, 'assets', '..', 'sentinel-do-not-delete.json')), false);
  assert.equal(isPathInside(path.join(tmp, 'assets'), tmp), false);

  const mgr = createAssetManager(tmp);
  for (const [g, p] of [['..', '.'], ['..', '..'], ['../', 'data'], ['.', '.'], ['t8/../../', 'x']]) {
    let blocked = false;
    try {
      const res = mgr.clearPackCache(g, p);
      blocked = res?.cleared === false;
    } catch {
      blocked = true;
    }
    assert.equal(blocked, true, `Expected traversal (${g}, ${p}) to be blocked`);
  }
  assert.equal(fs.existsSync(sentinelFile), true, 'Sentinel file outside assets/ must survive');
});

test('SEC-04/DATA-03: safe-io atomic write (.bak + no .tmp leak) & private host blocking', (t) => {
  const tmp = makeTempDir('fgc_safeio_');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const fp = path.join(tmp, 'sample.json');
  writeJsonAtomic(fp, { v: 1 }, { keepBackup: true });
  writeJsonAtomic(fp, { v: 2 }, { keepBackup: true });
  assert.deepEqual(JSON.parse(fs.readFileSync(fp, 'utf8')), { v: 2 });
  assert.deepEqual(JSON.parse(fs.readFileSync(`${fp}.bak`, 'utf8')), { v: 1 });
  const leftoverTmp = fs.readdirSync(tmp).filter(f => f.includes('.tmp'));
  assert.equal(leftoverTmp.length, 0, 'No orphan .tmp files should remain');

  // Private / loopback / metadata hosts must be rejected
  for (const h of ['localhost', '127.0.0.1', '::1', '10.0.0.1', '172.16.4.2', '192.168.1.50', '169.254.169.254', '0.0.0.0', 'fc00::1', 'fe80::1']) {
    assert.equal(isPrivateOrLoopbackHost(h), true, `Expected ${h} to be blocked as private/loopback`);
  }
  for (const h of ['images.start.gg', 'parrygg.b-cdn.net', 'cdn.example.org']) {
    assert.equal(isPrivateOrLoopbackHost(h), false, `Expected public host ${h} to be allowed`);
  }
});

test('SEC-06 & SEC-03: custom-overlays.mjs blocks Zip-Slip, forged-header ZIP bombs, and CSS tintColor XSS', () => {
  // Zip-Slip check
  const slipZip = buildZipBuffer([{ name: '../escape.txt', data: Buffer.from('pwn') }]);
  assert.throws(() => parseZipBuffer(slipZip), /Blocked unsafe ZIP|Invalid ZIP path|Zip-Slip/i);

  // Forged uncompSize=1 header concealing >18MB real inflated payload (must be caught by actual inflated length guard)
  const bigZero = Buffer.alloc(19 * 1024 * 1024, 0x41);
  const bombZip = buildSpoofedZipBomb('assets/huge.png', bigZero, 1);
  assert.throws(() => parseZipBuffer(bombZip), /exceeds|limit|too large|Output length|Cannot create a Buffer larger/i);

  // CSS injection in tintColor
  const badLayer = sanitizeLayer({
    id: 'l1',
    type: 'image',
    name: 'Wing',
    tintColor: '#ff0000" onmouseover="alert(1)'
  });
  assert.equal(badLayer.tintColor, '', 'Unsafe tintColor with quotes must be stripped');

  const badUrlLayer = sanitizeLayer({
    id: 'l2',
    type: 'image',
    name: 'Wing2',
    tintColor: 'url(javascript:alert(1))'
  });
  assert.equal(badUrlLayer.tintColor, '', 'tintColor with url() must be stripped');

  const goodLayer = sanitizeLayer({
    id: 'l3',
    type: 'image',
    name: 'Wing3',
    tintColor: '#ff3b5c'
  });
  assert.equal(goodLayer.tintColor, '#ff3b5c');

  // Manifest null resilience
  const safeMan = sanitizeManifest(null, 'test-id');
  assert.equal(typeof safeMan, 'object');
  assert.equal(Array.isArray(safeMan.layers), true);
});

test('DATA-01, SEC-02, SEC-04, DATA-02 & Legacy v1: isolated server.mjs end-to-end invariants', async (t) => {
  const tmpData = makeTempDir('fgc_srv_e2e_');
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  // DATA-01: Pre-seed 0-byte primary state.json + valid legacy v1 state.json.bak AND wrong-type {} in fonts.json
  fs.writeFileSync(path.join(tmpData, 'state.json'), '', 'utf8');
  fs.writeFileSync(
    path.join(tmpData, 'state.json.bak'),
    JSON.stringify({ p1: { name: 'BAK_RECOVERED', score: 2 }, p2: { name: 'RIVAL', score: 1 } }),
    'utf8'
  );
  fs.writeFileSync(path.join(tmpData, 'fonts.json'), '{}', 'utf8');

  const child = spawn(process.execPath, [path.join(ROOT_DIR, 'app', 'server', 'server.mjs')], {
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      FGC_DATA_DIR: tmpData
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  t.after(async () => {
    try { child.kill('SIGKILL'); } catch {}
    await new Promise(r => setTimeout(r, 200));
    fs.rmSync(tmpData, { recursive: true, force: true });
  });

  await waitForServer(baseUrl);

  // 1. DATA-01 & Legacy v1 migration check
  const stRes = await fetch(`${baseUrl}/api/state`);
  assert.equal(stRes.status, 200);
  assert.equal(stRes.headers.get('access-control-allow-origin'), null, 'SEC-02: /api/* must not emit ACAO: *');
  const st = await stRes.json();
  assert.equal(st.p1.name, 'BAK_RECOVERED', '0-byte state.json must recover from state.json.bak');
  assert.equal(st.p1.score, 2);
  assert.equal(typeof st.vs, 'object');
  assert.equal(typeof st.brackets, 'object');
  assert.equal(typeof st.results, 'object');

  const fontsRes = await fetch(`${baseUrl}/api/fonts`);
  assert.equal(fontsRes.status, 200);
  assert.deepEqual(await fontsRes.json(), [], 'Wrong-type {} in fonts.json must safely fall back to []');

  // 2. SEC-02: Cross-origin POST blocked (403) & wrong Content-Type blocked (415)
  const csrfRes = await fetch(`${baseUrl}/api/state`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Origin': 'https://evil-attacker.example'
    },
    body: JSON.stringify({ p1: { name: 'PWNED' } })
  });
  assert.equal(csrfRes.status, 403, 'Cross-origin POST /api/state must be rejected with 403');

  const csrfAdminRes = await fetch(`${baseUrl}/api/assets/clear-pack`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Origin': 'https://evil-attacker.example'
    },
    body: JSON.stringify({ game: '..', pack: '.' })
  });
  assert.equal(csrfAdminRes.status, 403, 'Cross-origin POST /api/assets/clear-pack must be rejected with 403');

  const badCtRes = await fetch(`${baseUrl}/api/state`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: '{"p1":{"name":"TEXT_PLAIN"}}'
  });
  assert.equal(badCtRes.status, 415, 'Non-JSON Content-Type on POST /api/state must be rejected with 415');

  // 3. SEC-02: Integrations endpoint never leaks raw tokens and no ACAO: *
  const intRes = await fetch(`${baseUrl}/api/integrations`, {
    headers: { 'Origin': 'https://evil-attacker.example' }
  });
  assert.equal(intRes.status, 200);
  assert.equal(intRes.headers.get('access-control-allow-origin'), null);
  const intData = await intRes.json();
  assert.equal('startggToken' in intData, false);
  assert.equal('challongeKey' in intData, false);

  // 4. SEC-04: SSRF to loopback blocked on /api/avatar-proxy and /api/vs/event-logo
  const avSsrf = await fetch(`${baseUrl}/api/avatar-proxy?url=${encodeURIComponent(`${baseUrl}/api/state`)}`);
  assert.equal(avSsrf.status >= 400 && avSsrf.status < 500, true, 'Loopback SSRF on /api/avatar-proxy must be blocked');

  const logoSsrf = await fetch(`${baseUrl}/api/vs/event-logo?url=${encodeURIComponent(`${baseUrl}/api/state`)}`);
  assert.equal(logoSsrf.status >= 400 && logoSsrf.status < 500, true, 'Loopback SSRF on /api/vs/event-logo must be blocked');

  // 5. DATA-02: /api/state supports >512 KB payloads (up to 4 MB)
  const bigEntrants = Array.from({ length: 5500 }, (_, i) => ({
    entrantId: String(i + 1),
    name: `Player_${i + 1}_Competitor_Extended`,
    sponsor: 'FGC',
    flag: 'ES',
    seed: i + 1
  }));
  const bigBody = JSON.stringify({ brackets: { entrants: bigEntrants } });
  assert.equal(bigBody.length > 520 * 1024, true, 'Payload should exceed legacy 512KB cap');
  const bigRes = await fetch(`${baseUrl}/api/state`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: bigBody
  });
  assert.equal(bigRes.status, 200, 'Large >512KB tournament state patch must succeed');
  const updated = await bigRes.json();
  assert.equal(updated.brackets.entrants.length, 5500);

  // 6. Welcome / Update & Optional Ko-fi Support persistence (existing data at boot -> variant 'update', ack -> 'none')
  const wsBefore = await fetch(`${baseUrl}/api/welcome-support`).then(r => r.json());
  assert.equal(wsBefore.shouldShow, true);
  assert.equal(wsBefore.variant, 'update');
  assert.ok(wsBefore.currentVersion, 'currentVersion must be reported dynamically');
  assert.equal(wsBefore.kofiUrl, 'https://ko-fi.com/nordi5ke');

  const wsAckRes = await fetch(`${baseUrl}/api/welcome-support/ack`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: wsBefore.currentVersion })
  });
  assert.equal(wsAckRes.status, 200);
  const wsAfter = await fetch(`${baseUrl}/api/welcome-support`).then(r => r.json());
  assert.equal(wsAfter.shouldShow, false);
  assert.equal(wsAfter.variant, 'none');
  assert.equal(wsAfter.seenVersion, wsBefore.currentVersion);
});
