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
  const getLang = () => (window.FGC_I18N?.getLang?.() || 'en');
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);

  const WN_STRINGS = {
    en: {
      pillNew: (v) => `✨ What's New ${v}`,
      pillNewTitle: (v) => `See what's new in ${v}`,
      pillCurTitle: (v) => `Version ${v} — click to see what's new or check for updates`,
      hdrNew: (v) => `🚀 What's New in ${v}`,
      hdrCur: () => `✨ What's New in This Version`,
      more: (v) => `Read full ${v} release notes on GitHub ↗`,
      empty: 'Check the full changelog and screenshots on GitHub.'
    },
    es: {
      pillNew: (v) => `✨ Novedades ${v}`,
      pillNewTitle: (v) => `Ver resumen de novedades de ${v}`,
      pillCurTitle: (v) => `Versión ${v} — clic para ver novedades o buscar actualizaciones`,
      hdrNew: (v) => `🚀 Novedades en ${v}`,
      hdrCur: () => `✨ Novedades de tu versión`,
      more: (v) => `Ver todos los detalles de ${v} en GitHub ↗`,
      empty: 'Consulta la lista completa de cambios y capturas en GitHub.'
    },
    ja: {
      pillNew: (v) => `✨ 新機能 ${v}`,
      pillNewTitle: (v) => `${v} の更新内容を見る`,
      pillCurTitle: (v) => `バージョン ${v} — クリックして更新内容やアップデートを確認`,
      hdrNew: (v) => `🚀 ${v} の新機能`,
      hdrCur: () => `✨ このバージョンの新機能`,
      more: (v) => `GitHub で ${v} のリリースノート全文を見る ↗`,
      empty: '変更履歴とスクリーンショットの詳細は GitHub で確認できます。'
    },
    de: {
      pillNew: (v) => `✨ Neuigkeiten ${v}`,
      pillNewTitle: (v) => `Neuigkeiten in ${v} ansehen`,
      pillCurTitle: (v) => `Version ${v} — klicken für Neuigkeiten oder Update-Prüfung`,
      hdrNew: (v) => `🚀 Neuigkeiten in ${v}`,
      hdrCur: () => `✨ Neuigkeiten in dieser Version`,
      more: (v) => `Alle Release Notes zu ${v} auf GitHub lesen ↗`,
      empty: 'Vollständiges Changelog und Screenshots findest du auf GitHub.'
    },
    fr: {
      pillNew: (v) => `✨ Nouveautés ${v}`,
      pillNewTitle: (v) => `Voir les nouveautés de ${v}`,
      pillCurTitle: (v) => `Version ${v} — cliquez pour voir les nouveautés ou vérifier les mises à jour`,
      hdrNew: (v) => `🚀 Nouveautés dans ${v}`,
      hdrCur: () => `✨ Nouveautés de cette version`,
      more: (v) => `Lire les notes de version complètes ${v} sur GitHub ↗`,
      empty: 'Consultez l’historique complet des modifications et captures sur GitHub.'
    },
    it: {
      pillNew: (v) => `✨ Novità ${v}`,
      pillNewTitle: (v) => `Scopri le novità di ${v}`,
      pillCurTitle: (v) => `Versione ${v} — clicca per vedere le novità o cercare aggiornamenti`,
      hdrNew: (v) => `🚀 Novità in ${v}`,
      hdrCur: () => `✨ Novità di questa versione`,
      more: (v) => `Leggi tutte le note di rilascio di ${v} su GitHub ↗`,
      empty: 'Consulta il changelog completo e gli screenshot su GitHub.'
    },
    pt: {
      pillNew: (v) => `✨ Novidades ${v}`,
      pillNewTitle: (v) => `Ver as novidades de ${v}`,
      pillCurTitle: (v) => `Versão ${v} — clica para ver novidades ou verificar atualizações`,
      hdrNew: (v) => `🚀 Novidades em ${v}`,
      hdrCur: () => `✨ Novidades desta versão`,
      more: (v) => `Ler as notas completas da versão ${v} no GitHub ↗`,
      empty: 'Consulta a lista completa de alterações e capturas no GitHub.'
    }
  };

  function getWnCopy() {
    const l = getLang();
    return WN_STRINGS[l] || WN_STRINGS.en;
  }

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
    const copy = getWnCopy();
    const curVer = String(info.currentVersion || '').trim();
    const curTag = curVer ? `v${curVer}` : 'v3.4.1';
    const unseen = Boolean(curVer && getSeenVersion() !== curVer);
    pill.classList.toggle('has-whats-new', unseen);
    if (unseen) {
      pill.textContent = copy.pillNew(curTag);
      pill.title = copy.pillNewTitle(curTag);
    } else if (pill.classList.contains('is-latest') || info.status === 'up-to-date' || info.status === 'ahead') {
      pill.textContent = `✓ ${curTag}`;
      pill.title = copy.pillCurTitle(curTag);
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

      const lang = getLang();
      const copy = getWnCopy();
      const isNewAvailable = info.status === 'update-available' && Boolean(info.latestVersion);
      const displayVer = isNewAvailable ? `v${info.latestVersion}` : `v${info.currentVersion || '3.4.1'}`;
      const targetUrl = isNewAvailable
        ? (info.releaseUrl || `https://github.com/N5K-dev/fgc-open-scorebars/releases/tag/${displayVer}`)
        : (info.currentReleaseUrl || `https://github.com/N5K-dev/fgc-open-scorebars/releases/tag/${displayVer}`);

      if (ghLnk && targetUrl) {
        ghLnk.href = targetUrl;
        ghLnk.textContent = `GitHub ${displayVer} ↗`;
      }

      // Resolve concise highlights (new GitHub release vs installed version multi-locale summary)
      let subtitle = '';
      let bullets = [];

      if (isNewAvailable) {
        subtitle = info.releaseTitle && info.releaseTitle !== displayVer ? info.releaseTitle : '';
        bullets = Array.isArray(info.latestHighlights) && info.latestHighlights.length
          ? info.latestHighlights
          : (info.notes ? [info.notes.slice(0, 320)] : []);
      } else {
        const curH = info.currentHighlights;
        const langItems = curH?.items?.[lang] || curH?.items?.en;
        if (curH && Array.isArray(langItems) && langItems.length) {
          subtitle = curH.title?.[lang] || curH.title?.en || '';
          bullets = langItems;
        } else if (Array.isArray(info.latestHighlights) && info.latestHighlights.length) {
          subtitle = info.releaseTitle || '';
          bullets = info.latestHighlights;
        }
      }

      if (titleLbl) {
        titleLbl.textContent = isNewAvailable ? copy.hdrNew(displayVer) : copy.hdrCur();
      }
      if (verTag) {
        verTag.textContent = displayVer;
        verTag.style.color = isNewAvailable ? '#fef08a' : '#86efac';
      }

      const moreLbl = copy.more(displayVer);

      const listHtml = bullets.length
        ? `<ul class="wn-list">${bullets.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`
        : `<div style="color:var(--muted);font-size:11.5px;">${esc(copy.empty)}</div>`;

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
  window.addEventListener('fgc-lang-change', () => {
    setTimeout(() => {
      if (latestInfo) renderWhatsNew(latestInfo);
    }, 20);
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
