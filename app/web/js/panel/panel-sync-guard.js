// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Cross-Workspace VS <-> Scorebar Sync Guard Banner
 * ----------------------------------------------------------------------------
 * Shows a subtle, 1-click resync banner inside the Scorebars cockpit ONLY when
 * VS Splash is decoupled from the Live Scorebar match (i.e. vs.source === 'next'
 * or 'custom' while in 1v1 mode), preventing silent operator confusion live.
 * Zero external dependencies, 100% CEF-safe, 7-language reactive.
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);

  let bannerEl = null;

  function ensureBanner() {
    if (bannerEl && bannerEl.isConnected) return bannerEl;
    const host = document.querySelector('#ws-scorebars .controls-grid')
      || document.querySelector('#ws-scorebars .main-grid')
      || $('sb-sync-match-bar')
      || $('ws-scorebars');
    if (!host) return null;

    const el = document.createElement('div');
    el.id = 'sb-vs-desync-banner';
    el.className = 'sb-vs-desync-banner';
    el.setAttribute('data-no-i18n', '');
    el.style.display = 'none';
    el.innerHTML = `
      <span class="sb-vs-desync-text" id="sb-vs-desync-text"></span>
      <button type="button" class="sb-vs-desync-btn" id="btn-sb-resync-vs"></button>
    `;

    if (host.id === 'ws-scorebars') {
      host.prepend(el);
    } else if (host.parentElement) {
      host.parentElement.insertBefore(el, host);
    } else {
      host.prepend(el);
    }

    el.querySelector('#btn-sb-resync-vs')?.addEventListener('click', () => {
      P.commitState({ vs: { source: 'current', viewMode: '1v1', introNonce: Date.now() } }, true);
      P.toast(`🔗 ${tr('VS Splash is now synced with the Live Scorebar match')}`);
      syncBanner();
    });

    bannerEl = el;
    return bannerEl;
  }

  function syncBanner() {
    const st = P.getState?.();
    if (!st) return;
    const vs = st.vs || {};
    const viewMode = vs.viewMode || '1v1';
    const src = vs.source || 'current';
    const isDecoupled = (viewMode === '1v1' || viewMode === 'history') && (src === 'next' || src === 'custom');

    const el = ensureBanner();
    if (!el) return;
    if (!isDecoupled) {
      el.style.display = 'none';
      return;
    }

    const txtEl = el.querySelector('#sb-vs-desync-text');
    const btnEl = el.querySelector('#btn-sb-resync-vs');
    if (txtEl) {
      txtEl.textContent = src === 'custom'
        ? tr('⚠️ VS Splash is showing a Custom Match (not synced with Scorebar)')
        : tr('⚠️ VS Splash is showing "Up Next / Queue" (not synced with Live Scorebar)');
    }
    if (btnEl) {
      btnEl.textContent = tr('🔗 Sync VS to Live Match');
    }
    el.style.display = 'flex';
  }

  // Hook into global renderUI via FGC_UX_ASSIST cleanly (zero bloat in panel-app.js)
  if (window.FGC_UX_ASSIST && typeof window.FGC_UX_ASSIST.onRenderUI === 'function') {
    const orig = window.FGC_UX_ASSIST.onRenderUI;
    window.FGC_UX_ASSIST.onRenderUI = (st) => {
      orig(st);
      syncBanner();
    };
  }
  window.addEventListener('fgc-lang-change', syncBanner);
  syncBanner();

  window.FGC_SYNC_GUARD = { syncUI: syncBanner };
})();
