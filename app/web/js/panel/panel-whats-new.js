// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Version Highlights ("What's New") & GitHub Release Linker
 * Displays concise bilingual release highlights for both:
 *  - Incoming GitHub updates (parsed from the latest GitHub Release notes)
 *  - The currently installed version (offline-ready EN/ES highlights + direct GitHub tag link)
 * Also shows a subtle non-intrusive sparkle on the version pill once after updating.
 */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const SEEN_VER_KEY = 'fgc_seen_whats_new_ver';
  const isEs = () => (window.FGC_I18N?.getLang?.() || 'en') === 'es';

  let latestInfo = null;
  let rendering = false;

  function getSeenVersion() {
    try { return localStorage.getItem(SEEN_VER_KEY) || ''; } catch { return ''; }
  }

  function markVersionSeen(ver) {
    if (!ver) return;
    try { localStorage.setItem(SEEN_VER_KEY, String(ver)); } catch {}
  }

  function updatePillSparkle(info) {
    const pill = $('btn-update-pill');
    if (!pill || !info) return;
    // Never override an active "Update Available" golden button
    if (info.status === 'update-available') {
      pill.classList.remove('has-whats-new');
      return;
    }
    const curVer = String(info.currentVersion || '').trim();
    const curTag = curVer ? `v${curVer}` : 'v3.1.0';
    const unseen = Boolean(curVer && getSeenVersion() !== curVer);
    pill.classList.toggle('has-whats-new', unseen);
    if (unseen) {
      pill.textContent = isEs() ? `✨ Novedades ${curTag}` : `✨ What's New ${curTag}`;
      pill.title = isEs()
        ? `Ver resumen de novedades de ${curTag}`
        : `See what's new in ${curTag}`;
    } else if (pill.classList.contains('is-latest') || info.status === 'up-to-date' || info.status === 'ahead') {
      pill.textContent = `✓ ${curTag}`;
      pill.title = isEs()
        ? `Versión ${curTag} — clic para ver novedades o buscar actualizaciones`
        : `Version ${curTag} — click to see what's new or check for updates`;
    }
  }

  function renderWhatsNew(info) {
    if (!info || rendering) return;
    rendering = true;
    try {
      const wrap = $('upd-notes-wrap');
      const box = $('upd-notes-box');
      const titleLbl = $('wn-title-lbl');
      const verTag = $('wn-ver-tag');
      const ghLnk = $('lnk-upd-github');
      if (!wrap || !box) return;

      const es = isEs();
      const lang = es ? 'es' : 'en';
      const isNewAvailable = info.status === 'update-available' && Boolean(info.latestVersion);
      const displayVer = isNewAvailable ? `v${info.latestVersion}` : `v${info.currentVersion || '3.1.0'}`;
      const targetUrl = isNewAvailable
        ? (info.releaseUrl || `https://github.com/N5K-dev/fgc-open-scorebars/releases/tag/${displayVer}`)
        : (info.currentReleaseUrl || `https://github.com/N5K-dev/fgc-open-scorebars/releases/tag/${displayVer}`);

      if (ghLnk && targetUrl) {
        ghLnk.href = targetUrl;
        ghLnk.textContent = es ? `GitHub ${displayVer} ↗` : `GitHub ${displayVer} ↗`;
      }

      // Resolve concise highlights (new GitHub release vs installed version bilingual summary)
      let subtitle = '';
      let bullets = [];

      if (isNewAvailable) {
        subtitle = info.releaseTitle && info.releaseTitle !== displayVer ? info.releaseTitle : '';
        bullets = Array.isArray(info.latestHighlights) && info.latestHighlights.length
          ? info.latestHighlights
          : (info.notes ? [info.notes.slice(0, 320)] : []);
      } else {
        const curH = info.currentHighlights;
        if (curH && Array.isArray(curH.items?.[lang]) && curH.items[lang].length) {
          subtitle = curH.title?.[lang] || '';
          bullets = curH.items[lang];
        } else if (Array.isArray(info.latestHighlights) && info.latestHighlights.length) {
          subtitle = info.releaseTitle || '';
          bullets = info.latestHighlights;
        }
      }

      if (titleLbl) {
        titleLbl.textContent = isNewAvailable
          ? (es ? `🚀 Novedades en ${displayVer}` : `🚀 What's New in ${displayVer}`)
          : (es ? `✨ Novedades de tu versión` : `✨ What's New in This Version`);
      }
      if (verTag) {
        verTag.textContent = displayVer;
        verTag.style.color = isNewAvailable ? '#fef08a' : '#86efac';
      }

      const moreLbl = es
        ? `Ver todos los detalles de ${displayVer} en GitHub ↗`
        : `Read full ${displayVer} release notes on GitHub ↗`;

      const listHtml = bullets.length
        ? `<ul class="wn-list">${bullets.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`
        : `<div style="color:var(--muted);font-size:11.5px;">${esc(es
            ? 'Consulta la lista completa de cambios y capturas en GitHub.'
            : 'Check the full changelog and screenshots on GitHub.')}</div>`;

      box.innerHTML = `
        ${subtitle ? `<div class="wn-sub">${esc(subtitle)}</div>` : ''}
        ${listHtml}`;
      const wnLnk = $('lnk-wn-github');
      if (wnLnk) {
        wnLnk.href = targetUrl;
        wnLnk.textContent = moreLbl;
      }
      wrap.style.display = 'block';
      updatePillSparkle(info);
    } finally {
      rendering = false;
    }
  }

  async function loadUpdateHighlights(force = false) {
    try {
      const res = await fetch(`/api/update/check${force ? '?force=1' : ''}`, { cache: 'no-store' });
      if (!res.ok) return;
      latestInfo = await res.json();
      renderWhatsNew(latestInfo);
    } catch {}
  }

  // Re-apply our rich What's New card right after panel-app.js renders the modal or re-checks updates
  $('btn-update-pill')?.addEventListener('click', () => {
    if (latestInfo?.currentVersion) markVersionSeen(latestInfo.currentVersion);
    setTimeout(() => {
      if (latestInfo) renderWhatsNew(latestInfo);
      else loadUpdateHighlights(false);
    }, 30);
  });

  $('btn-upd-recheck')?.addEventListener('click', () => {
    setTimeout(() => loadUpdateHighlights(false), 600);
  });

  $('seg-lang')?.addEventListener('click', () => {
    setTimeout(() => {
      if (latestInfo) renderWhatsNew(latestInfo);
    }, 30);
  });

  // Keep What's New visible whenever #update-modal opens OR if panel-app.js resets #upd-notes-wrap after an async re-check!
  const modalEl = $('update-modal');
  const notesWrapEl = $('upd-notes-wrap');
  if (typeof MutationObserver === 'function') {
    if (modalEl) {
      new MutationObserver(() => {
        if (modalEl.classList.contains('open')) {
          if (latestInfo?.currentVersion) markVersionSeen(latestInfo.currentVersion);
          if (latestInfo) renderWhatsNew(latestInfo);
          else loadUpdateHighlights(false);
        }
      }).observe(modalEl, { attributes: true, attributeFilter: ['class'] });
    }
    if (notesWrapEl) {
      new MutationObserver(() => {
        if (!rendering && latestInfo && notesWrapEl.style.display === 'none') {
          renderWhatsNew(latestInfo);
        }
      }).observe(notesWrapEl, { attributes: true, attributeFilter: ['style'] });
    }
  }

  // Also ensure our sparkle stays consistent after panel-app.js finishes its initial 900ms update check
  setTimeout(() => loadUpdateHighlights(false), 1400);

  window.FGC_WHATS_NEW = {
    refresh: () => loadUpdateHighlights(false),
    render: (info) => { latestInfo = info || latestInfo; if (latestInfo) renderWhatsNew(latestInfo); }
  };
})();
