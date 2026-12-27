// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — One-Time Welcome / Update & Optional Ko-fi Support Modal
 * ----------------------------------------------------------------------------
 * - Shows EXCLUSIVELY inside top-level app/web/panel.html (never in OBS overlays,
 *   never in dock.html, never inside preview iframes).
 * - Shows strictly ONCE on clean first install OR ONCE after updating to a new version.
 * - Backend persistence in data/ui-prefs.json (GET /api/welcome-support, POST /api/welcome-support/ack)
 *   is the single source of truth; localStorage is only a fast anti-flicker mirror.
 * - Cross-tab synchronized via BroadcastChannel + SSE.
 * - 100% offline SVG iconography, 0 external embeds, 0 native alert/confirm/prompt.
 * - Full 7-language live reactivity (EN master + ES / JA / DE / FR / IT / PT).
 */
(() => {
  'use strict';

  // Strict top-level Control Panel guard: NEVER mount in iframes, overlays, or dock.html
  if (window.self !== window.top) return;
  if (!document.getElementById('btn-open-share') && !/\/panel(?:\.html)?$/i.test(location.pathname || '')) return;

  const DEFAULT_KOFI_URL = 'https://ko-fi.com/nordi5ke';
  const LS_MIRROR_KEY = 'fgc_welcome_support_seen_ver';
  const BC_CHANNEL_NAME = 'fgc_open_scorebar';
  const MODAL_ID = 'welcome-support-modal';

  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const safeExternalHttps = (u) => {
    const s = String(u || '').trim();
    return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : '';
  };

  // Offline inline SVG cup with heart (zero external images/CDNs)
  const KOFI_CUP_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 7.5h11.5a1 1 0 0 1 1 1v5.2a5.3 5.3 0 0 1-5.3 5.3H9.3A5.3 5.3 0 0 1 4 13.7V8.5a1 1 0 0 1 1-1Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M16.5 9.2h1.9a2.6 2.6 0 1 1 0 5.2h-1.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M10.25 14.9s-2.55-1.56-2.55-3.22a1.48 1.48 0 0 1 2.55-1.02 1.48 1.48 0 0 1 2.55 1.02c0 1.66-2.55 3.22-2.55 3.22Z" fill="#ff5e5b"/>
  </svg>`;

  const HERO_HEART_CUP_SVG = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.8 7.5h11.9a1 1 0 0 1 1 1v5.1a5.5 5.5 0 0 1-5.5 5.5H9.3a5.5 5.5 0 0 1-5.5-5.5V8.5a1 1 0 0 1 1-1Z" fill="#ff5e5b" fill-opacity="0.22" stroke="#fda4af" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M16.7 9.2h1.8a2.7 2.7 0 1 1 0 5.4h-1.8" stroke="#fda4af" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M10.25 15.1s-2.75-1.7-2.75-3.45a1.58 1.58 0 0 1 2.75-1.08 1.58 1.58 0 0 1 2.75 1.08c0 1.75-2.75 3.45-2.75 3.45Z" fill="#ff5e5b"/>
  </svg>`;

  let state = {
    checkDone: false,
    shouldShow: false,
    isOpen: false,
    ackedInSession: false,
    variant: 'install', // 'install' | 'update'
    currentVersion: '',
    kofiUrl: DEFAULT_KOFI_URL
  };

  let modalEl = null;
  let bc = null;
  try {
    bc = new BroadcastChannel(BC_CHANNEL_NAME);
    bc.onmessage = (ev) => {
      if (ev.data?.type === 'welcome-support-ack' && ev.data.version) {
        if (!state.currentVersion || ev.data.version === state.currentVersion) {
          state.ackedInSession = true;
          state.shouldShow = false;
          setMirrorSeen(ev.data.version);
          if (state.isOpen) closeModal(false);
        }
      }
    };
  } catch {}

  function getMirrorSeen() {
    try { return localStorage.getItem(LS_MIRROR_KEY) || ''; } catch { return ''; }
  }

  function setMirrorSeen(ver) {
    if (!ver) return;
    try { localStorage.setItem(LS_MIRROR_KEY, String(ver)); } catch {}
  }

  function formatVerTag(v) {
    const clean = String(v || '').trim().replace(/^v/i, '');
    return clean ? `v${clean}` : '';
  }

  function ensureModalElement() {
    if (modalEl && modalEl.isConnected) return modalEl;
    const existing = document.getElementById(MODAL_ID);
    if (existing) {
      modalEl = existing;
      return modalEl;
    }
    const el = document.createElement('div');
    el.id = MODAL_ID;
    el.className = 'flag-modal-backdrop ws-modal-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'ws-modal-title');
    el.setAttribute('data-no-i18n', '');
    el.innerHTML = `
      <div class="ws-modal-card" role="document">
        <button type="button" class="ws-close-x" id="ws-btn-close-x" aria-label="Close" title="Close">✕</button>
        <div class="ws-hero-row">
          <div class="ws-hero-icon" aria-hidden="true">${HERO_HEART_CUP_SVG}</div>
          <div class="ws-hero-head">
            <span class="ws-pill-badge" id="ws-pill-badge"></span>
            <h2 class="ws-title" id="ws-modal-title"></h2>
          </div>
        </div>
        <div class="ws-body">
          <p class="ws-lead" id="ws-lead-text"></p>
          <p class="ws-note" id="ws-note-text"></p>
        </div>
        <div class="ws-kofi-wrap" id="ws-kofi-wrap">
          <a class="ws-kofi-btn" id="ws-kofi-link" href="${esc(DEFAULT_KOFI_URL)}" target="_blank" rel="noopener noreferrer">
            ${KOFI_CUP_SVG}
            <span id="ws-kofi-btn-lbl"></span>
          </a>
          <span class="ws-kofi-hint" id="ws-kofi-hint"></span>
        </div>
        <div class="ws-footer">
          <button type="button" class="ws-secondary-link" id="ws-btn-secondary"></button>
          <button type="button" class="ws-continue-btn" id="ws-btn-continue"></button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    modalEl = el;

    // Close handlers — every dismissal path persists immediately on backend
    el.addEventListener('click', (e) => {
      if (e.target === el) closeModal(true);
    });
    el.querySelector('#ws-btn-close-x')?.addEventListener('click', () => closeModal(true));
    el.querySelector('#ws-btn-continue')?.addEventListener('click', () => closeModal(true));
    el.querySelector('#ws-kofi-link')?.addEventListener('click', () => {
      // Allow browser to open Ko-fi in new tab, and mark modal acknowledged right away
      acknowledgeServer();
      closeModal(false);
    });
    el.querySelector('#ws-btn-secondary')?.addEventListener('click', () => {
      const activeVariant = state.variant;
      closeModal(true);
      if (activeVariant === 'install') {
        setTimeout(() => window.FGC_UX_ASSIST?.openQuickStart?.(1), 40);
      } else {
        setTimeout(() => {
          document.getElementById('btn-update-pill')?.click();
          window.FGC_WHATS_NEW?.refresh?.();
        }, 40);
      }
    });

    return modalEl;
  }

  function renderContent() {
    if (!modalEl) return;
    const verTag = formatVerTag(state.currentVersion);
    const isUpdate = state.variant === 'update';
    const safeKofi = safeExternalHttps(state.kofiUrl);

    const badgeEl = modalEl.querySelector('#ws-pill-badge');
    const titleEl = modalEl.querySelector('#ws-modal-title');
    const leadEl = modalEl.querySelector('#ws-lead-text');
    const noteEl = modalEl.querySelector('#ws-note-text');
    const kofiWrap = modalEl.querySelector('#ws-kofi-wrap');
    const kofiLink = modalEl.querySelector('#ws-kofi-link');
    const kofiLbl = modalEl.querySelector('#ws-kofi-btn-lbl');
    const kofiHint = modalEl.querySelector('#ws-kofi-hint');
    const secBtn = modalEl.querySelector('#ws-btn-secondary');
    const contBtn = modalEl.querySelector('#ws-btn-continue');
    const closeX = modalEl.querySelector('#ws-btn-close-x');

    const closeTxt = tr('Close');
    if (closeX) {
      closeX.setAttribute('aria-label', closeTxt);
      closeX.title = `${closeTxt} (Esc)`;
    }
    if (badgeEl) {
      badgeEl.textContent = tr('100% Free & Open-Source · Optional Support');
    }
    if (titleEl) {
      const rawTitle = isUpdate
        ? tr('Thanks for updating to {version}!').replace('{version}', verTag || 'the latest version')
        : tr('Thanks for using FGC Open Scorebars!');
      titleEl.textContent = rawTitle;
    }
    if (leadEl) {
      const rawLead = isUpdate
        ? tr('Thank you for sticking with FGC Open Scorebars and updating to {version}. I hope the latest improvements and fixes give your tournaments and streams a great boost.').replace('{version}', verTag || 'the latest version')
        : tr('Thank you so much for downloading and giving FGC Open Scorebars a try. I hope it makes your local tournaments, weeklies, and streams smoother and more fun to run.');
      leadEl.textContent = rawLead;
    }
    if (noteEl) {
      noteEl.textContent = tr("This tool is 100% free and open-source — built by and for the Fighting Game Community, with zero paywalls. If it's helping your events and you'd ever like to buy me a coffee on Ko-fi, it genuinely helps keep updates coming.");
    }

    if (kofiWrap && kofiLink) {
      if (safeKofi) {
        kofiWrap.style.display = 'flex';
        kofiLink.href = safeKofi;
        if (kofiLbl) kofiLbl.textContent = tr('Support on Ko-fi');
        if (kofiHint) kofiHint.textContent = tr('100% optional · opens in a new tab');
      } else {
        kofiWrap.style.display = 'none';
      }
    }

    if (secBtn) {
      if (isUpdate) {
        secBtn.textContent = tr("✨ See What's New in {version}").replace('{version}', verTag || '');
      } else {
        secBtn.textContent = tr('🚀 Start 60s Quick Start');
      }
    }
    if (contBtn) {
      contBtn.textContent = isUpdate ? tr('Maybe later') : tr('Continue');
    }
  }

  let ackPromise = null;
  function acknowledgeServer() {
    if (state.ackedInSession && ackPromise) return ackPromise;
    state.ackedInSession = true;
    state.shouldShow = false;
    const ver = state.currentVersion;
    if (ver) {
      setMirrorSeen(ver);
      try { bc?.postMessage({ type: 'welcome-support-ack', version: ver }); } catch {}
    }
    const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
    if (!isHttp) return Promise.resolve();
    ackPromise = fetch('/api/welcome-support/ack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: ver }),
      keepalive: true
    }).catch(() => {});
    return ackPromise;
  }

  function closeModal(persistAck = true) {
    state.isOpen = false;
    if (modalEl) modalEl.classList.remove('open');
    if (persistAck) acknowledgeServer();
  }

  function openModal(opts = {}) {
    if (state.isOpen) return;
    if (opts.variant === 'install' || opts.variant === 'update') state.variant = opts.variant;
    if (opts.currentVersion) state.currentVersion = String(opts.currentVersion);
    if (opts.kofiUrl !== undefined) state.kofiUrl = String(opts.kofiUrl || '');

    // Never stack on top of Quick Start or another blocking modal
    const qsEl = document.getElementById('quickstart-modal');
    if (qsEl?.classList.contains('open')) {
      window.FGC_UX_ASSIST?.closeQuickStart?.(false);
    }
    // If the user already manually opened Tutorial, Share, Update, or Packs modal, defer cleanly
    const blockingOpen = ['tutorial-modal', 'share-modal', 'update-modal', 'packs-modal', 'audio-modal']
      .some(id => document.getElementById(id)?.classList.contains('open'));
    if (blockingOpen && !opts.force) return;

    ensureModalElement();
    renderContent();
    state.isOpen = true;
    modalEl.classList.add('open');
    // Focus Continue button cleanly for keyboard accessibility without scrolling
    setTimeout(() => {
      try { modalEl?.querySelector('#ws-btn-continue')?.focus({ preventScroll: true }); } catch {}
    }, 30);
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.isOpen) {
      e.preventDefault();
      e.stopPropagation();
      closeModal(true);
    }
  }, true);

  window.addEventListener('fgc-lang-change', () => {
    if (modalEl) renderContent();
  });

  async function checkAndShowOnce() {
    const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
    if (!isHttp) {
      state.checkDone = true;
      return;
    }
    try {
      const res = await fetch('/api/welcome-support', { cache: 'no-store' });
      if (!res.ok) {
        state.checkDone = true;
        return;
      }
      const data = await res.json();
      state.currentVersion = String(data?.currentVersion || '').trim();
      state.kofiUrl = data?.kofiUrl !== undefined ? String(data.kofiUrl || '') : DEFAULT_KOFI_URL;
      state.variant = data?.variant === 'update' ? 'update' : 'install';

      // Backend is strictly the source of truth:
      // - If server says already seen -> sync mirror and never show (even if localStorage was wiped).
      // - If server says unseen AND not already acked in this session -> show once.
      if (!data?.shouldShow || state.ackedInSession) {
        if (state.currentVersion && data?.seenVersion === state.currentVersion) {
          setMirrorSeen(state.currentVersion);
        }
        state.shouldShow = false;
        state.checkDone = true;
        return;
      }

      // Fast cross-tab guard if another tab just acked milliseconds ago
      if (getMirrorSeen() === state.currentVersion && state.ackedInSession) {
        state.shouldShow = false;
        state.checkDone = true;
        return;
      }

      state.shouldShow = true;
      state.checkDone = true;
      // Short grace period so i18n finishes initial hydration before painting the modal
      setTimeout(() => {
        if (state.shouldShow && !state.ackedInSession) {
          openModal();
        }
      }, 280);
    } catch {
      state.checkDone = true;
    }
  }

  // Trigger initial one-time check after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndShowOnce, { once: true });
  } else {
    checkAndShowOnce();
  }

  window.FGC_WELCOME_SUPPORT = {
    isPendingOrOpen: () => (!state.checkDone) || state.shouldShow || state.isOpen,
    isOpen: () => state.isOpen,
    open: (opts) => openModal({ ...(opts || {}), force: true }),
    close: (persistAck = true) => closeModal(persistAck),
    refresh: () => checkAndShowOnce()
  };
})();
