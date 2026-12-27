// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Shared Atomic File I/O, Path Containment & Safe Fetch Helpers (0 deps)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import net from 'node:net';

/**
 * Checks that targetPath strictly resides inside baseDir (after full path.resolve).
 */
export function isPathInside(baseDir, targetPath) {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  if (process.platform === 'win32') {
    return resolvedTarget.toLowerCase().startsWith((resolvedBase + path.sep).toLowerCase());
  }
  return resolvedTarget.startsWith(resolvedBase + path.sep);
}

/**
 * Atomic file write with unique .tmp filename, Windows EPERM/EBUSY bounded retries,
 * optional .bak snapshot of the prior valid file, and guaranteed .tmp cleanup.
 */
export function writeFileAtomic(filePath, data, opts = {}) {
  const { encoding, keepBackup = false, mode } = opts;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const nonce = crypto.randomBytes(4).toString('hex');
  const tmp = `${filePath}.${process.pid}.${Date.now()}.${nonce}.tmp`;
  try {
    const writeOpts = {};
    if (encoding) writeOpts.encoding = encoding;
    if (mode !== undefined) writeOpts.mode = mode;
    fs.writeFileSync(tmp, data, writeOpts);

    if (keepBackup && fs.existsSync(filePath)) {
      try {
        const prev = fs.readFileSync(filePath);
        if (prev.length > 2) {
          fs.copyFileSync(filePath, `${filePath}.bak`);
        }
      } catch {}
    }

    let renamed = false;
    let lastErr = null;
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        fs.renameSync(tmp, filePath);
        renamed = true;
        break;
      } catch (err) {
        lastErr = err;
        const code = err?.code || '';
        if (code !== 'EPERM' && code !== 'EBUSY' && code !== 'EACCES') break;
        // Brief busy-wait (5ms..20ms) for transient Windows antivirus/indexer locks
        const waitEnd = Date.now() + 5 * (attempt + 1);
        while (Date.now() < waitEnd) { /* spin */ }
      }
    }
    if (!renamed) {
      // Last-resort direct write fallback on stubborn Windows locks
      if (lastErr && (lastErr.code === 'EPERM' || lastErr.code === 'EBUSY' || lastErr.code === 'EACCES')) {
        fs.writeFileSync(filePath, data, writeOpts);
      } else if (lastErr) {
        throw lastErr;
      }
    }
  } finally {
    try {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    } catch {}
  }
}

export function writeJsonAtomic(filePath, obj, opts = {}) {
  const payload = JSON.stringify(obj, null, 2);
  writeFileAtomic(filePath, payload, { encoding: 'utf8', ...opts });
}

/**
 * Returns true if hostname or IP literal refers to loopback, link-local, or RFC1918 private networks.
 */
export function isPrivateOrLoopbackHost(hostname) {
  const h = String(hostname || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!h) return true;
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local')) return true;
  const ipVer = net.isIP(h);
  if (ipVer === 4) {
    const parts = h.split('.').map(Number);
    if (parts[0] === 127 || parts[0] === 10 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  if (ipVer === 6) {
    if (h === '::1' || h === '::' || h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd')) return true;
    if (h.startsWith('::ffff:')) return isPrivateOrLoopbackHost(h.slice(7));
    return false;
  }
  return false;
}

/**
 * Fetches a remote URL safely:
 *  - Validates initial URL and every HTTP redirect hop manually (prevents redirect SSRF)
 *  - Blocks private/loopback hostnames and IP literals
 *  - Streams the response body with a hard maxBytes limit (prevents OOM crashes)
 */
export async function safeFetchBuffer(rawUrl, opts = {}) {
  const {
    isAllowedUrl,
    maxBytes = 10 * 1024 * 1024,
    timeoutMs = 10000,
    headers = { 'User-Agent': 'FGC-Open-Scorebars/3.4' },
    maxRedirects = 3
  } = opts;

  let currentUrl = String(rawUrl || '').trim();
  for (let hop = 0; hop <= maxRedirects; hop++) {
    let parsed;
    try {
      parsed = new URL(currentUrl);
    } catch {
      return { ok: false, status: 400, error: 'Invalid URL' };
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, status: 400, error: 'Unsupported protocol' };
    }
    if (isPrivateOrLoopbackHost(parsed.hostname)) {
      return { ok: false, status: 403, error: 'Blocked private or loopback host' };
    }
    if (typeof isAllowedUrl === 'function' && !isAllowedUrl(currentUrl)) {
      return { ok: false, status: 403, error: 'URL host not allowed' };
    }

    const res = await fetch(currentUrl, {
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs)
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      try { await res.body?.cancel(); } catch {}
      if (!loc || hop === maxRedirects) {
        return { ok: false, status: 502, error: 'Redirect limit exceeded or missing Location' };
      }
      currentUrl = new URL(loc, currentUrl).toString();
      continue;
    }

    if (!res.ok) {
      try { await res.body?.cancel(); } catch {}
      return { ok: false, status: res.status, error: `Upstream HTTP ${res.status}`, headers: res.headers, finalUrl: currentUrl };
    }

    const contentLength = Number(res.headers.get('content-length') || 0);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      try { await res.body?.cancel(); } catch {}
      return { ok: false, status: 413, error: 'Remote file exceeds size limit', headers: res.headers, finalUrl: currentUrl };
    }

    const chunks = [];
    let total = 0;
    if (res.body && typeof res.body.getReader === 'function') {
      const reader = res.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value) continue;
          total += value.byteLength;
          if (total > maxBytes) {
            await reader.cancel().catch(() => {});
            return { ok: false, status: 413, error: 'Remote file exceeds size limit', headers: res.headers, finalUrl: currentUrl };
          }
          chunks.push(Buffer.from(value.buffer, value.byteOffset, value.byteLength));
        }
      } finally {
        try { reader.releaseLock(); } catch {}
      }
    } else {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > maxBytes) {
        return { ok: false, status: 413, error: 'Remote file exceeds size limit', headers: res.headers, finalUrl: currentUrl };
      }
      chunks.push(buf);
    }

    return {
      ok: true,
      status: res.status,
      buffer: Buffer.concat(chunks),
      headers: res.headers,
      finalUrl: currentUrl
    };
  }
  return { ok: false, status: 502, error: 'Too many redirects' };
}
