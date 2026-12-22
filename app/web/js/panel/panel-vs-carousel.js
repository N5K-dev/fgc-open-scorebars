// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — VS Splash Presentation Mode / Carousel Controller (Panel UI)
 * Dedicated modular controller matching Brackets Carousel UX & visual language:
 *  - Compact collapsible card inside #ws-vs (works in both Simple & Full Mode)
 *  - 3 one-click presets (Pre-Match, Full Showcase, Team Battle)
 *  - Reorderable slide cards across 1v1 VS, History, Matchups 2×2, Team Battle Overview & Active Match
 *  - Contextual History slide options: Wait for auto-scroll end + Skip if no player history loaded
 *  - Live OBS telemetry mirroring & transport controls (Play / Pause / Prev / Next / Jump)
 *  - Zero native prompt()/confirm()/alert() (100% CEF-safe for OBS Docks)
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const OPEN_KEY = 'fgc_vs_carousel_open_v1';

  const VALID_VIEWS = [
    '1v1',
    'history',
    'matchup-2x2',
    'team-battle-overview',
    'team-battle-match'
  ];

  const DEFAULT_CAROUSEL = {
    enabled: false,
    paused: false,
    transition: 'fade',
    transitionMs: 380,
    slides: [
      { id: 'vs-slide-1v1', enabled: true, view: '1v1', durationSec: 15 },
      { id: 'vs-slide-history', enabled: true, view: 'history', durationSec: 18, waitForScroll: true, skipIfEmpty: false }
    ]
  };

  const PRESETS = {
    prematch: {
      label: 'Pre-Match',
      slides: [
        { id: 'vspre-1v1', enabled: true, view: '1v1', durationSec: 15 },
        { id: 'vspre-history', enabled: true, view: 'history', durationSec: 18, waitForScroll: true, skipIfEmpty: false }
      ]
    },
    broadcast: {
      label: 'Full Showcase',
      slides: [
        { id: 'vsbc-1v1', enabled: true, view: '1v1', durationSec: 14 },
        { id: 'vsbc-history', enabled: true, view: 'history', durationSec: 18, waitForScroll: true, skipIfEmpty: false },
        { id: 'vsbc-2x2', enabled: true, view: 'matchup-2x2', durationSec: 16 }
      ]
    },
    teambattle: {
      label: 'Team Battle',
      slides: [
        { id: 'vstb-overview', enabled: true, view: 'team-battle-overview', durationSec: 15 },
        { id: 'vstb-match', enabled: true, view: 'team-battle-match', durationSec: 15 },
        { id: 'vstb-history', enabled: true, view: 'history', durationSec: 16, waitForScroll: true, skipIfEmpty: false }
      ]
    }
  };

  const VIEW_LABELS = {
    '1v1': '1v1 VS',
    'history': 'History',
    'matchup-2x2': 'Matchups 2×2',
    'team-battle-overview': 'TB Overview',
    'team-battle-match': 'TB Active Match'
  };

  let runtimeStatus = null;
  let isExpanded = (() => {
    try { return localStorage.getItem(OPEN_KEY) === '1'; } catch { return false; }
  })();

  function escHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function clampInt(v, min, max, fb) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fb;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function normalizeSlide(raw, idx = 0) {
    const s = (raw && typeof raw === 'object') ? raw : {};
    const v = String(s.view || '').toLowerCase();
    const view = VALID_VIEWS.includes(v) ? v : '1v1';
    const out = {
      id: String(s.id || '').trim() || `vs-slide-${Date.now()}-${idx + 1}`,
      enabled: s.enabled !== false,
      view,
      durationSec: clampInt(s.durationSec, 4, 120, 15)
    };
    if (view === 'history') {
      out.waitForScroll = s.waitForScroll !== false;
      out.skipIfEmpty = Boolean(s.skipIfEmpty);
    }
    return out;
  }

  function normalizeCarousel(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return structuredClone(DEFAULT_CAROUSEL);
    }
    return {
      enabled: Boolean(raw.enabled),
      paused: Boolean(raw.paused),
      transition: String(raw.transition || 'fade').toLowerCase() === 'none' ? 'none' : 'fade',
      transitionMs: clampInt(raw.transitionMs, 150, 800, 380),
      slides: Array.isArray(raw.slides)
        ? raw.slides.slice(0, 24).map((s, i) => normalizeSlide(s, i))
        : structuredClone(DEFAULT_CAROUSEL.slides)
    };
  }

  function getLiveCarousel() {
    return normalizeCarousel(P.getState?.()?.vsCarousel);
  }

  function setExpanded(open) {
    isExpanded = Boolean(open);
    try { localStorage.setItem(OPEN_KEY, isExpanded ? '1' : '0'); } catch {}
    const card = $('vs-carousel-card');
    const body = $('vs-carousel-body');
    const btn = $('btn-vs-car-expand');
    if (card) card.classList.toggle('is-open', isExpanded);
    if (body) body.style.display = isExpanded ? 'flex' : 'none';
    if (btn) btn.setAttribute('aria-expanded', String(isExpanded));
    const caret = $('vs-car-caret');
    if (caret) caret.textContent = isExpanded ? '▾' : '▸';
  }

  function updateCarouselConfig(mutatorFn, toastMsg = '') {
    const base = structuredClone(getLiveCarousel());
    const next = normalizeCarousel(mutatorFn(base) || base);
    P.commitState({ vsCarousel: next }, true);
    if (toastMsg) P.toast(toastMsg);
    syncUI();
  }

  async function sendLiveCommand(action, extra = {}) {
    const live = getLiveCarousel();
    if (P.isHttp) {
      try {
        const res = await fetch('/api/vs/carousel/control', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, ...extra })
        });
        if (res.ok) {
          const data = await res.json();
          if (action === 'toggle') {
            const nowPaused = Boolean(data?.vsCarousel?.paused);
            P.toast(nowPaused ? '⏸ Carousel paused on current slide' : '▶ Carousel playback resumed');
          } else if (action === 'next') {
            P.toast('⏭ Next slide');
          } else if (action === 'prev') {
            P.toast('⏮ Previous slide');
          } else if (action === 'jump') {
            P.toast('▶ Jumped to slide');
          }
          try {
            $('vs-preview-frame')?.contentWindow?.postMessage({
              type: 'vs-carousel-cmd',
              cmd: data?.cmd || { action, ...extra }
            }, '*');
          } catch {}
          setTimeout(fetchRuntimeStatus, 260);
          return;
        }
      } catch {}
    }
    const fullNext = structuredClone(live);
    if (action === 'toggle') {
      if (fullNext.enabled) fullNext.paused = !fullNext.paused;
      else { fullNext.enabled = true; fullNext.paused = false; }
    } else if (action === 'play') {
      fullNext.paused = false;
    } else if (action === 'pause') {
      fullNext.paused = true;
    }
    P.commitState({ vsCarousel: fullNext }, true);
  }

  function renderSlidesList(cfg) {
    const host = $('vs-car-slides-list');
    if (!host) return;
    const slides = cfg.slides || [];

    if (!slides.length) {
      host.innerHTML = `<div class="bk-car-empty">No slides in playlist yet. Pick a 1-click preset above or click + Add Slide.</div>`;
      return;
    }

    const activeRuntimeId = (runtimeStatus && runtimeStatus.active && cfg.enabled) ? String(runtimeStatus.slideId || '') : '';

    host.innerHTML = slides.map((slide, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === slides.length - 1;
      const isOnAir = Boolean(activeRuntimeId && activeRuntimeId === slide.id);

      let ctxHtml = '';
      if (slide.view === 'history') {
        ctxHtml = `
          <div class="bk-car-slide-ctx">
            <label class="bk-car-ctx-chk">
              <input type="checkbox" data-vscar-wait="${idx}" ${slide.waitForScroll !== false ? 'checked' : ''} />
              <span>Wait for auto-scroll end</span>
            </label>
            <label class="bk-car-ctx-chk">
              <input type="checkbox" data-vscar-skip="${idx}" ${slide.skipIfEmpty ? 'checked' : ''} />
              <span>Skip if no player history loaded</span>
            </label>
          </div>`;
      }

      return `
        <div class="bk-car-slide-card ${slide.enabled ? '' : 'is-disabled'} ${isOnAir ? 'is-on-air' : ''}" data-slide-idx="${idx}" data-slide-id="${escHtml(slide.id)}">
          <div class="bk-car-slide-main">
            <span class="bk-car-order" data-no-i18n>#${idx + 1}</span>
            <div class="bk-car-move-grp">
              <button type="button" class="bk-car-icon-btn" data-vscar-up="${idx}" ${isFirst ? 'disabled' : ''} title="Move slide up" aria-label="Move slide up">↑</button>
              <button type="button" class="bk-car-icon-btn" data-vscar-down="${idx}" ${isLast ? 'disabled' : ''} title="Move slide down" aria-label="Move slide down">↓</button>
            </div>
            <label class="bk-car-en-chk" title="Enable or disable this slide">
              <input type="checkbox" data-vscar-enabled="${idx}" ${slide.enabled ? 'checked' : ''} />
            </label>
            <select class="bk-car-view-sel" data-vscar-view="${idx}" aria-label="Slide View">
              <option value="1v1" ${slide.view === '1v1' ? 'selected' : ''}>⚔️ 1v1 VS</option>
              <option value="history" ${slide.view === 'history' ? 'selected' : ''}>📜 History</option>
              <option value="matchup-2x2" ${slide.view === 'matchup-2x2' ? 'selected' : ''}>🧩 Matchups 2×2</option>
              <option value="team-battle-overview" ${slide.view === 'team-battle-overview' ? 'selected' : ''}>🛡️ Team Battle (Overview)</option>
              <option value="team-battle-match" ${slide.view === 'team-battle-match' ? 'selected' : ''}>🛡️ Team Battle (Active Match)</option>
            </select>
            <label class="bk-car-dur-wrap" title="Slide display duration in seconds (4–120)">
              <input type="number" class="bk-car-dur-inp" data-vscar-dur="${idx}" min="4" max="120" value="${clampInt(slide.durationSec, 4, 120, 15)}" />
              <span class="bk-car-dur-unit" data-no-i18n>s</span>
            </label>
            ${isOnAir ? `<span class="bk-car-onair-pill">● ON AIR</span>` : ''}
            <div class="bk-car-slide-actions">
              <button type="button" class="bk-car-icon-btn" data-vscar-jump="${escHtml(slide.id)}" ${!cfg.enabled || !slide.enabled ? 'disabled' : ''} title="Jump live OBS to this slide" aria-label="Jump live OBS to this slide">▶</button>
              <button type="button" class="bk-car-icon-btn is-del" data-vscar-del="${idx}" title="Remove slide" aria-label="Remove slide">✕</button>
            </div>
          </div>
          ${ctxHtml}
        </div>`;
    }).join('');
  }

  function syncHeaderStatus(cfg) {
    const statePill = $('vs-car-status-pill');
    const viewPill = $('vs-car-now-view');
    const countPill = $('vs-car-now-count');
    const toggleBtn = $('btn-vs-car-toggle');
    const prevBtn = $('btn-vs-car-prev');
    const nextBtn = $('btn-vs-car-next');

    if (statePill) {
      statePill.classList.remove('is-live', 'is-paused', 'is-off');
      if (!cfg.enabled) {
        statePill.classList.add('is-off');
        statePill.textContent = 'OFF';
      } else if (cfg.paused) {
        statePill.classList.add('is-paused');
        statePill.textContent = '⏸ PAUSED';
      } else {
        statePill.classList.add('is-live');
        statePill.textContent = '● LIVE';
      }
    }

    const rtActive = Boolean(cfg.enabled && runtimeStatus && runtimeStatus.active);
    if (viewPill) {
      if (rtActive && VIEW_LABELS[runtimeStatus.view]) {
        viewPill.style.display = 'inline-flex';
        viewPill.textContent = VIEW_LABELS[runtimeStatus.view];
      } else if (cfg.enabled && runtimeStatus?.fallbackEmpty) {
        viewPill.style.display = 'inline-flex';
        viewPill.textContent = 'No Data';
      } else {
        viewPill.style.display = 'none';
      }
    }
    if (countPill) {
      if (rtActive && runtimeStatus.totalSlides > 0) {
        countPill.style.display = 'inline-flex';
        countPill.textContent = `${runtimeStatus.slideIndex + 1}/${runtimeStatus.totalSlides}`;
      } else {
        countPill.style.display = 'none';
      }
    }

    if (toggleBtn) {
      const isPlaying = Boolean(cfg.enabled && !cfg.paused);
      toggleBtn.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
      toggleBtn.classList.toggle('active-chip', isPlaying);
    }
    if (prevBtn) prevBtn.disabled = !cfg.enabled;
    if (nextBtn) nextBtn.disabled = !cfg.enabled;
  }

  function syncUI() {
    if (!$('vs-carousel-card')) return;
    const cfg = getLiveCarousel();
    setExpanded(isExpanded);

    const enChk = $('chk-vs-car-enabled');
    if (enChk) enChk.checked = Boolean(cfg.enabled);

    const trSel = $('vs-car-transition');
    if (trSel && document.activeElement !== trSel) trSel.value = cfg.transition || 'fade';

    const durSel = $('vs-car-transition-ms');
    if (durSel) {
      durSel.disabled = cfg.transition === 'none';
      const valStr = String(cfg.transitionMs || 380);
      if (document.activeElement !== durSel) {
        const hasOpt = Array.from(durSel.options).some(o => o.value === valStr);
        durSel.value = hasOpt ? valStr : '380';
      }
    }

    syncHeaderStatus(cfg);
    renderSlidesList(cfg);
  }

  function bindEvents() {
    $('btn-vs-car-expand')?.addEventListener('click', () => setExpanded(!isExpanded));

    $('chk-vs-car-enabled')?.addEventListener('change', (e) => {
      const on = Boolean(e.target.checked);
      updateCarouselConfig(
        (cfg) => ({ ...cfg, enabled: on, ...(on ? { paused: false } : {}) }),
        on ? '🎞️ VS Presentation Mode enabled on OBS' : '🎞️ VS Presentation Mode disabled'
      );
      if (on && !isExpanded) setExpanded(true);
    });

    $('btn-vs-car-toggle')?.addEventListener('click', () => sendLiveCommand('toggle'));
    $('btn-vs-car-prev')?.addEventListener('click', () => sendLiveCommand('prev'));
    $('btn-vs-car-next')?.addEventListener('click', () => sendLiveCommand('next'));

    $('vs-car-presets')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-vs-car-preset]');
      if (!btn) return;
      const preset = PRESETS[btn.dataset.vsCarPreset];
      if (!preset) return;
      updateCarouselConfig(
        (cfg) => ({ ...cfg, slides: structuredClone(preset.slides) }),
        `🎞️ Preset loaded: ${preset.label}`
      );
    });

    $('vs-car-transition')?.addEventListener('change', (e) => {
      const val = e.target.value === 'none' ? 'none' : 'fade';
      updateCarouselConfig((cfg) => ({ ...cfg, transition: val }));
    });

    $('vs-car-transition-ms')?.addEventListener('change', (e) => {
      const ms = clampInt(e.target.value, 150, 800, 380);
      updateCarouselConfig((cfg) => ({ ...cfg, transitionMs: ms }));
    });

    $('btn-vs-car-add')?.addEventListener('click', () => {
      updateCarouselConfig((cfg) => {
        const existingViews = new Set((cfg.slides || []).map(s => s.view));
        const nextView = VALID_VIEWS.find(v => !existingViews.has(v)) || '1v1';
        const newSlide = normalizeSlide({
          id: `vs-slide-${nextView}-${Date.now().toString(36).slice(-4)}`,
          enabled: true,
          view: nextView,
          durationSec: nextView === 'history' ? 18 : 15,
          waitForScroll: true,
          skipIfEmpty: false
        }, (cfg.slides || []).length);
        return { ...cfg, slides: [...(cfg.slides || []), newSlide] };
      }, '➕ Slide added to playlist');
    });

    const slidesList = $('vs-car-slides-list');
    slidesList?.addEventListener('click', (e) => {
      const upBtn = e.target.closest('[data-vscar-up]');
      if (upBtn) {
        const idx = Number(upBtn.dataset.vscarUp);
        if (idx > 0) {
          updateCarouselConfig((cfg) => {
            const arr = [...cfg.slides];
            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
            return { ...cfg, slides: arr };
          });
        }
        return;
      }

      const dnBtn = e.target.closest('[data-vscar-down]');
      if (dnBtn) {
        const idx = Number(dnBtn.dataset.vscarDown);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (idx >= 0 && idx < arr.length - 1) {
            [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
          }
          return { ...cfg, slides: arr };
        });
        return;
      }

      const delBtn = e.target.closest('[data-vscar-del]');
      if (delBtn) {
        const idx = Number(delBtn.dataset.vscarDel);
        updateCarouselConfig((cfg) => ({
          ...cfg,
          slides: cfg.slides.filter((_, i) => i !== idx)
        }), 'Slide removed');
        return;
      }

      const jumpBtn = e.target.closest('[data-vscar-jump]');
      if (jumpBtn && !jumpBtn.disabled) {
        sendLiveCommand('jump', { slideId: jumpBtn.dataset.vscarJump });
      }
    });

    slidesList?.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-vscar-enabled]')) {
        const idx = Number(t.dataset.vscarEnabled);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], enabled: Boolean(t.checked) };
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-vscar-view]')) {
        const idx = Number(t.dataset.vscarView);
        const nextView = t.value;
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) {
            arr[idx] = normalizeSlide({
              ...arr[idx],
              view: nextView,
              waitForScroll: arr[idx].waitForScroll !== false,
              skipIfEmpty: Boolean(arr[idx].skipIfEmpty)
            }, idx);
          }
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-vscar-dur]')) {
        const idx = Number(t.dataset.vscarDur);
        const sec = clampInt(t.value, 4, 120, 15);
        t.value = String(sec);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], durationSec: sec };
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-vscar-wait]')) {
        const idx = Number(t.dataset.vscarWait);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], waitForScroll: Boolean(t.checked) };
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-vscar-skip]')) {
        const idx = Number(t.dataset.vscarSkip);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], skipIfEmpty: Boolean(t.checked) };
          return { ...cfg, slides: arr };
        });
      }
    });
  }

  function pushSyncToPreviewFrame(st) {
    try {
      const fr = $('vs-preview-frame');
      if (fr?.contentWindow && st) {
        fr.contentWindow.postMessage({ type: 'vs-carousel-sync', status: st }, '*');
      }
    } catch {}
  }

  function onRuntimeStatus(st) {
    if (!st || typeof st !== 'object') return;
    runtimeStatus = st;
    pushSyncToPreviewFrame(st);
    syncUI();
  }

  function onPreviewCarouselStatus(st) {
    if (!st || typeof st !== 'object') return;
    if (runtimeStatus && runtimeStatus.hasLiveOverlay && runtimeStatus.active) return;
    runtimeStatus = { ...st, hasLiveOverlay: false, fromPreview: true };
    syncUI();
  }

  let statusPollTimer = null;
  function fetchRuntimeStatus() {
    if (!P.isHttp) return;
    fetch('/api/vs/carousel/status', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d?.status) onRuntimeStatus(d.status);
      })
      .catch(() => {});
  }

  function startStatusPoll() {
    clearInterval(statusPollTimer);
    if (!P.isHttp) return;
    statusPollTimer = setInterval(() => {
      if (document.hidden) return;
      const inVs = $('ws-vs')?.classList.contains('active');
      if (!inVs) return;
      if (!getLiveCarousel().enabled && !runtimeStatus?.active) return;
      fetchRuntimeStatus();
    }, 1500);
  }

  if (window.FGC_DOCK_CFG && typeof window.FGC_DOCK_CFG.syncUI === 'function') {
    const origDockSync = window.FGC_DOCK_CFG.syncUI;
    window.FGC_DOCK_CFG.syncUI = (...args) => {
      origDockSync(...args);
      syncUI();
    };
  }

  window.addEventListener('message', (ev) => {
    const d = ev.data;
    if (d && d.type === 'vs-carousel-preview-status' && d.status) {
      onPreviewCarouselStatus(d.status);
    }
  });

  $('vs-preview-frame')?.addEventListener('load', () => {
    if (runtimeStatus && runtimeStatus.hasLiveOverlay) {
      setTimeout(() => pushSyncToPreviewFrame(runtimeStatus), 180);
    }
  });

  fetchRuntimeStatus();
  startStatusPoll();

  window.addEventListener('fgc-lang-change', () => {
    setTimeout(syncUI, 20);
  });

  bindEvents();
  syncUI();

  window.FGC_VS_CAROUSEL_PANEL = {
    syncUI,
    onRuntimeStatus,
    onPreviewCarouselStatus
  };
})();
