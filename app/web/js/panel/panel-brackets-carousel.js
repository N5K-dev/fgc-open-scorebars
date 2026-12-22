// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Brackets Presentation Mode / Carousel Controller (Panel UI)
 * Dedicated modular controller for the Brackets workspace playlist editor & live controls.
 *  - Respects Simple Mode & Full Pro Mode (collapsible compact bar)
 *  - Respects Brackets Draft vs Instant Live sync workflow coherently
 *  - 3 one-click presets (Pre-Show, Group Stage, Finals Stage)
 *  - Reorderable slide cards with contextual options (Entrants/Standings scroll-wait, Pools mode/selection)
 *  - Zero native prompt()/confirm()/alert() (100% CEF-safe for OBS Docks)
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const OPEN_KEY = 'fgc_bk_carousel_open_v1';

  const DEFAULT_CAROUSEL = {
    enabled: false,
    paused: false,
    transition: 'fade',
    transitionMs: 380,
    slides: [
      { id: 'slide-entrants', enabled: true, view: 'entrants', durationSec: 15, waitForScroll: true },
      { id: 'slide-pools', enabled: true, view: 'pools', durationSec: 15, poolsMode: 'all', poolDurationSec: 12, selectedPools: [] },
      { id: 'slide-standings', enabled: true, view: 'standings', durationSec: 15, waitForScroll: true },
      { id: 'slide-bracket', enabled: true, view: 'bracket', durationSec: 18 }
    ]
  };

  const PRESETS = {
    preshow: {
      label: 'Pre-Show',
      slides: [
        { id: 'pre-entrants', enabled: true, view: 'entrants', durationSec: 15, waitForScroll: true },
        { id: 'pre-pools', enabled: true, view: 'pools', durationSec: 15, poolsMode: 'current', poolDurationSec: 12, selectedPools: [] }
      ]
    },
    groups: {
      label: 'Group Stage',
      slides: [
        { id: 'grp-pools', enabled: true, view: 'pools', durationSec: 15, poolsMode: 'all', poolDurationSec: 12, selectedPools: [] },
        { id: 'grp-standings', enabled: true, view: 'standings', durationSec: 15, waitForScroll: true }
      ]
    },
    finals: {
      label: 'Finals Stage',
      slides: [
        { id: 'fin-standings', enabled: true, view: 'standings', durationSec: 15, waitForScroll: true },
        { id: 'fin-bracket', enabled: true, view: 'bracket', durationSec: 20 }
      ]
    }
  };

  const VIEW_LABELS = {
    entrants: 'Entrants',
    pools: 'Pools',
    standings: 'Standings',
    bracket: 'Bracket'
  };

  let carouselDraft = null;
  let runtimeStatus = null;
  let isExpanded = (() => {
    try {
      const v = localStorage.getItem(OPEN_KEY);
      return v === '1';
    } catch {
      return false;
    }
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
    const view = ['entrants', 'pools', 'standings', 'bracket'].includes(String(s.view || '').toLowerCase())
      ? String(s.view).toLowerCase()
      : 'bracket';
    const out = {
      id: String(s.id || '').trim() || `slide-${Date.now()}-${idx + 1}`,
      enabled: s.enabled !== false,
      view,
      durationSec: clampInt(s.durationSec, 4, 120, 15)
    };
    if (view === 'entrants' || view === 'standings') {
      out.waitForScroll = s.waitForScroll !== false;
    } else if (view === 'pools') {
      const pm = String(s.poolsMode || 'current').toLowerCase();
      out.poolsMode = ['current', 'all', 'selected'].includes(pm) ? pm : 'current';
      out.poolDurationSec = clampInt(s.poolDurationSec ?? s.durationSec, 4, 120, 12);
      out.selectedPools = Array.isArray(s.selectedPools)
        ? [...new Set(s.selectedPools.map(x => String(x || '').trim()).filter(Boolean))]
        : [];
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
    return normalizeCarousel(P.getState?.()?.bracketsCarousel);
  }

  function getEffectiveCarousel() {
    return carouselDraft ? normalizeCarousel(carouselDraft) : getLiveCarousel();
  }

  function getSyncMode() {
    const liveBtn = document.querySelector('#seg-bk-sync-mode button[data-val="live"]');
    if (liveBtn) return liveBtn.classList.contains('active-chip') ? 'live' : 'safe';
    try { return localStorage.getItem('fgc_bk_live_mode') === 'live' ? 'live' : 'safe'; } catch { return 'safe'; }
  }

  function getAvailablePools() {
    const bk = P.getState?.()?.brackets || {};
    return Array.isArray(bk.pools) ? bk.pools.filter(Boolean) : [];
  }

  function setExpanded(open) {
    isExpanded = Boolean(open);
    try { localStorage.setItem(OPEN_KEY, isExpanded ? '1' : '0'); } catch {}
    const card = $('bk-carousel-card');
    const body = $('bk-carousel-body');
    const btn = $('btn-bk-car-expand');
    if (card) card.classList.toggle('is-open', isExpanded);
    if (body) body.style.display = isExpanded ? 'flex' : 'none';
    if (btn) btn.setAttribute('aria-expanded', String(isExpanded));
    const caret = $('bk-car-caret');
    if (caret) caret.textContent = isExpanded ? '▾' : '▸';
  }

  function updateCarouselConfig(mutatorFn, toastMsg = '') {
    const base = structuredClone(getEffectiveCarousel());
    const next = normalizeCarousel(mutatorFn(base) || base);
    if (getSyncMode() === 'live') {
      carouselDraft = null;
      P.commitState({ bracketsCarousel: next }, true);
      if (toastMsg) P.toast(toastMsg);
    } else {
      carouselDraft = next;
      syncUI();
      if (toastMsg) P.toast(toastMsg);
    }
  }

  function applyDraftToObs(silent = false) {
    if (!carouselDraft) return false;
    const next = normalizeCarousel(carouselDraft);
    carouselDraft = null;
    P.commitState({ bracketsCarousel: next }, true);
    if (!silent) P.toast('🚀 Presentation playlist applied to live OBS');
    return true;
  }

  function discardDraft(silent = false) {
    if (!carouselDraft) return;
    carouselDraft = null;
    syncUI();
    if (!silent) P.toast('↺ Carousel draft discarded');
  }

  async function sendLiveCommand(action, extra = {}) {
    const live = getLiveCarousel();
    if (P.isHttp) {
      try {
        const res = await fetch('/api/brackets/carousel/control', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, ...extra })
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.bracketsCarousel && carouselDraft) {
            carouselDraft.paused = Boolean(data.bracketsCarousel.paused);
            carouselDraft.enabled = Boolean(data.bracketsCarousel.enabled);
          }
          if (action === 'toggle') {
            const nowPaused = Boolean(data?.bracketsCarousel?.paused);
            P.toast(nowPaused ? '⏸ Carousel paused on current slide' : '▶ Carousel playback resumed');
          } else if (action === 'next') {
            P.toast('⏭ Next slide');
          } else if (action === 'prev') {
            P.toast('⏮ Previous slide');
          } else if (action === 'jump') {
            P.toast('▶ Jumped to slide');
          }
          // Forward immediately to Panel's brackets-preview-frame so preview responds in 0ms
          try {
            $('brackets-preview-frame')?.contentWindow?.postMessage({
              type: 'brackets-carousel-cmd',
              cmd: data?.cmd || { action, ...extra }
            }, '*');
          } catch {}
          setTimeout(fetchRuntimeStatus, 260);
          return;
        }
      } catch {}
    }
    // Offline fallback via commitState
    const fullNext = structuredClone(live);
    if (action === 'toggle') {
      if (fullNext.enabled) fullNext.paused = !fullNext.paused;
      else { fullNext.enabled = true; fullNext.paused = false; }
    } else if (action === 'play') {
      fullNext.paused = false;
    } else if (action === 'pause') {
      fullNext.paused = true;
    }
    P.commitState({ bracketsCarousel: fullNext }, true);
  }

  function renderSlidesList(cfg, live) {
    const host = $('bk-car-slides-list');
    if (!host) return;
    const slides = cfg.slides || [];
    const pools = getAvailablePools();

    if (!slides.length) {
      host.innerHTML = `<div class="bk-car-empty">No slides in playlist yet. Pick a 1-click preset above or click + Add Slide.</div>`;
      return;
    }

    const activeRuntimeId = (runtimeStatus && runtimeStatus.active && live.enabled) ? String(runtimeStatus.slideId || '') : '';

    host.innerHTML = slides.map((slide, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === slides.length - 1;
      const isOnAir = Boolean(activeRuntimeId && activeRuntimeId === slide.id);
      const isPoolMulti = slide.view === 'pools' && (slide.poolsMode === 'all' || slide.poolsMode === 'selected');
      const durVal = isPoolMulti ? (slide.poolDurationSec ?? slide.durationSec) : slide.durationSec;

      let ctxHtml = '';
      if (slide.view === 'entrants' || slide.view === 'standings') {
        ctxHtml = `
          <div class="bk-car-slide-ctx">
            <label class="bk-car-ctx-chk">
              <input type="checkbox" data-car-wait="${idx}" ${slide.waitForScroll !== false ? 'checked' : ''} />
              <span>Wait for auto-scroll end</span>
            </label>
            <span class="bk-car-ctx-note">If list fits without scroll, uses fixed duration</span>
          </div>`;
      } else if (slide.view === 'pools') {
        const selSet = new Set((slide.selectedPools || []).map(String));
        const chipsHtml = slide.poolsMode === 'selected'
          ? (pools.length
              ? `<div class="bk-car-pool-chips">
                  ${pools.map(p => {
                    const pid = String(p.id);
                    const on = selSet.has(pid);
                    return `<button type="button" class="bk-car-pool-chip ${on ? 'is-selected' : ''}" data-car-pool-chip="${idx}" data-pool-id="${escHtml(pid)}" data-no-i18n>${on ? '✓ ' : ''}${escHtml(p.name || pid)}</button>`;
                  }).join('')}
                </div>`
              : `<span class="bk-car-ctx-note">No pools loaded yet</span>`)
          : '';

        ctxHtml = `
          <div class="bk-car-slide-ctx is-pools">
            <div class="bk-car-pools-row">
              <span class="bk-car-ctx-lbl">Pools Mode</span>
              <select class="bk-car-sel-sm" data-car-pools-mode="${idx}" aria-label="Pools Mode">
                <option value="current" ${slide.poolsMode === 'current' ? 'selected' : ''}>Current Pool</option>
                <option value="all" ${slide.poolsMode === 'all' ? 'selected' : ''}>All Pools</option>
                <option value="selected" ${slide.poolsMode === 'selected' ? 'selected' : ''}>Selected Pools</option>
              </select>
              ${isPoolMulti ? `
                <label class="bk-car-dur-inline">
                  <span>Sec / Pool</span>
                  <input type="number" class="bk-car-dur-inp" data-car-pool-dur="${idx}" min="4" max="120" value="${clampInt(slide.poolDurationSec ?? slide.durationSec, 4, 120, 12)}" />
                </label>` : ''}
            </div>
            ${chipsHtml}
          </div>`;
      }

      return `
        <div class="bk-car-slide-card ${slide.enabled ? '' : 'is-disabled'} ${isOnAir ? 'is-on-air' : ''}" data-slide-idx="${idx}" data-slide-id="${escHtml(slide.id)}">
          <div class="bk-car-slide-main">
            <span class="bk-car-order" data-no-i18n>#${idx + 1}</span>
            <div class="bk-car-move-grp">
              <button type="button" class="bk-car-icon-btn" data-car-up="${idx}" ${isFirst ? 'disabled' : ''} title="Move slide up" aria-label="Move slide up">↑</button>
              <button type="button" class="bk-car-icon-btn" data-car-down="${idx}" ${isLast ? 'disabled' : ''} title="Move slide down" aria-label="Move slide down">↓</button>
            </div>
            <label class="bk-car-en-chk" title="Enable or disable this slide">
              <input type="checkbox" data-car-enabled="${idx}" ${slide.enabled ? 'checked' : ''} />
            </label>
            <select class="bk-car-view-sel" data-car-view="${idx}" aria-label="Slide View">
              <option value="entrants" ${slide.view === 'entrants' ? 'selected' : ''}>👥 Entrants</option>
              <option value="pools" ${slide.view === 'pools' ? 'selected' : ''}>📊 Pools</option>
              <option value="standings" ${slide.view === 'standings' ? 'selected' : ''}>📋 Standings</option>
              <option value="bracket" ${slide.view === 'bracket' ? 'selected' : ''}>🏆 Bracket</option>
            </select>
            ${!isPoolMulti ? `
              <label class="bk-car-dur-wrap" title="Slide display duration in seconds (4–120)">
                <input type="number" class="bk-car-dur-inp" data-car-dur="${idx}" min="4" max="120" value="${clampInt(durVal, 4, 120, 15)}" />
                <span class="bk-car-dur-unit" data-no-i18n>s</span>
              </label>` : `
              <span class="bk-car-dur-badge" data-no-i18n>${clampInt(durVal, 4, 120, 12)}s / pool</span>`}
            ${isOnAir ? `<span class="bk-car-onair-pill">● ON AIR</span>` : ''}
            <div class="bk-car-slide-actions">
              <button type="button" class="bk-car-icon-btn" data-car-jump="${escHtml(slide.id)}" ${!live.enabled || !slide.enabled ? 'disabled' : ''} title="Jump live OBS to this slide" aria-label="Jump live OBS to this slide">▶</button>
              <button type="button" class="bk-car-icon-btn is-del" data-car-del="${idx}" title="Remove slide" aria-label="Remove slide">✕</button>
            </div>
          </div>
          ${ctxHtml}
        </div>`;
    }).join('');
  }

  function syncHeaderStatus(cfg, live) {
    const statePill = $('bk-car-status-pill');
    const viewPill = $('bk-car-now-view');
    const poolPill = $('bk-car-now-pool');
    const toggleBtn = $('btn-bk-car-toggle');
    const prevBtn = $('btn-bk-car-prev');
    const nextBtn = $('btn-bk-car-next');
    const hasDraft = Boolean(carouselDraft);

    if (statePill) {
      statePill.classList.remove('is-live', 'is-paused', 'is-off');
      if (!live.enabled) {
        statePill.classList.add('is-off');
        statePill.textContent = 'OFF';
      } else if (live.paused) {
        statePill.classList.add('is-paused');
        statePill.textContent = '⏸ PAUSED';
      } else {
        statePill.classList.add('is-live');
        statePill.textContent = '● LIVE';
      }
    }

    const rtActive = Boolean(live.enabled && runtimeStatus && runtimeStatus.active);
    if (viewPill) {
      if (rtActive && VIEW_LABELS[runtimeStatus.view]) {
        viewPill.style.display = 'inline-flex';
        viewPill.textContent = VIEW_LABELS[runtimeStatus.view];
      } else if (live.enabled && runtimeStatus?.fallbackEmpty) {
        viewPill.style.display = 'inline-flex';
        viewPill.textContent = 'No Data';
      } else {
        viewPill.style.display = 'none';
      }
    }
    if (poolPill) {
      if (rtActive && runtimeStatus.view === 'pools' && runtimeStatus.poolName) {
        const counter = runtimeStatus.totalPools > 1
          ? ` (${runtimeStatus.poolIndex + 1}/${runtimeStatus.totalPools})`
          : '';
        poolPill.style.display = 'inline-flex';
        poolPill.textContent = `${runtimeStatus.poolName}${counter}`;
      } else if (rtActive && runtimeStatus.totalSlides > 0) {
        poolPill.style.display = 'inline-flex';
        poolPill.textContent = `${runtimeStatus.slideIndex + 1}/${runtimeStatus.totalSlides}`;
      } else {
        poolPill.style.display = 'none';
      }
    }

    if (toggleBtn) {
      const isPlaying = Boolean(live.enabled && !live.paused);
      toggleBtn.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
      toggleBtn.classList.toggle('active-chip', isPlaying);
    }
    if (prevBtn) prevBtn.disabled = !live.enabled;
    if (nextBtn) nextBtn.disabled = !live.enabled;

    const draftBadge = $('bk-car-draft-badge');
    const applyBtn = $('btn-bk-car-apply');
    const discardBtn = $('btn-bk-car-discard');
    if (draftBadge) draftBadge.style.display = hasDraft ? 'inline-flex' : 'none';
    if (applyBtn) applyBtn.style.display = hasDraft ? 'inline-flex' : 'none';
    if (discardBtn) discardBtn.style.display = hasDraft ? 'inline-flex' : 'none';

    const syncHint = $('bk-car-sync-hint');
    if (syncHint) {
      syncHint.classList.toggle('is-draft', hasDraft);
      if (hasDraft) {
        syncHint.textContent = '🟡 Draft changes pending — click Apply to OBS to send this playlist to live OBS';
      } else if (getSyncMode() === 'live') {
        syncHint.textContent = '⚡ Live Mode: playlist changes update OBS immediately';
      } else {
        syncHint.textContent = '🛡️ Draft Mode: edit playlist safely — click Apply to OBS when ready';
      }
    }
  }

  function syncUI() {
    if (!$('bk-carousel-card')) return;
    const live = getLiveCarousel();
    const cfg = getEffectiveCarousel();

    setExpanded(isExpanded);

    const enChk = $('chk-bk-car-enabled');
    if (enChk) enChk.checked = Boolean(cfg.enabled);

    const trSel = $('bk-car-transition');
    if (trSel && document.activeElement !== trSel) trSel.value = cfg.transition || 'fade';

    const durSel = $('bk-car-transition-ms');
    if (durSel) {
      durSel.disabled = cfg.transition === 'none';
      const valStr = String(cfg.transitionMs || 380);
      if (document.activeElement !== durSel) {
        const hasOpt = Array.from(durSel.options).some(o => o.value === valStr);
        durSel.value = hasOpt ? valStr : '380';
      }
    }

    syncHeaderStatus(cfg, live);
    renderSlidesList(cfg, live);
  }

  function bindEvents() {
    $('btn-bk-car-expand')?.addEventListener('click', () => setExpanded(!isExpanded));

    $('chk-bk-car-enabled')?.addEventListener('change', (e) => {
      const on = Boolean(e.target.checked);
      updateCarouselConfig(
        (cfg) => ({ ...cfg, enabled: on, ...(on ? { paused: false } : {}) }),
        getSyncMode() === 'live'
          ? (on ? '🎞️ Presentation Mode enabled on OBS' : '🎞️ Presentation Mode disabled')
          : (on ? '🟡 Presentation Mode staged in Draft — click Apply to OBS' : '🟡 Disable staged in Draft — click Apply to OBS')
      );
      if (on && !isExpanded) setExpanded(true);
    });

    $('btn-bk-car-toggle')?.addEventListener('click', () => sendLiveCommand('toggle'));
    $('btn-bk-car-prev')?.addEventListener('click', () => sendLiveCommand('prev'));
    $('btn-bk-car-next')?.addEventListener('click', () => sendLiveCommand('next'));
    $('btn-bk-car-apply')?.addEventListener('click', () => applyDraftToObs(false));
    $('btn-bk-car-discard')?.addEventListener('click', () => discardDraft(false));

    $('bk-car-presets')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-car-preset]');
      if (!btn) return;
      const preset = PRESETS[btn.dataset.carPreset];
      if (!preset) return;
      updateCarouselConfig(
        (cfg) => ({ ...cfg, slides: structuredClone(preset.slides) }),
        getSyncMode() === 'live'
          ? `🎞️ Preset loaded: ${preset.label}`
          : `🟡 Preset staged in Draft: ${preset.label}`
      );
    });

    $('bk-car-transition')?.addEventListener('change', (e) => {
      const val = e.target.value === 'none' ? 'none' : 'fade';
      updateCarouselConfig((cfg) => ({ ...cfg, transition: val }));
    });

    $('bk-car-transition-ms')?.addEventListener('change', (e) => {
      const ms = clampInt(e.target.value, 150, 800, 380);
      updateCarouselConfig((cfg) => ({ ...cfg, transitionMs: ms }));
    });

    $('btn-bk-car-add')?.addEventListener('click', () => {
      updateCarouselConfig((cfg) => {
        const order = ['entrants', 'pools', 'standings', 'bracket'];
        const existingViews = new Set((cfg.slides || []).map(s => s.view));
        const nextView = order.find(v => !existingViews.has(v)) || 'bracket';
        const newSlide = normalizeSlide({
          id: `slide-${nextView}-${Date.now().toString(36).slice(-4)}`,
          enabled: true,
          view: nextView,
          durationSec: 15,
          waitForScroll: true,
          poolsMode: 'all',
          poolDurationSec: 12,
          selectedPools: []
        }, (cfg.slides || []).length);
        return { ...cfg, slides: [...(cfg.slides || []), newSlide] };
      }, '➕ Slide added to playlist');
    });

    const slidesList = $('bk-car-slides-list');
    slidesList?.addEventListener('click', (e) => {
      const upBtn = e.target.closest('[data-car-up]');
      if (upBtn) {
        const idx = Number(upBtn.dataset.carUp);
        if (idx > 0) {
          updateCarouselConfig((cfg) => {
            const arr = [...cfg.slides];
            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
            return { ...cfg, slides: arr };
          });
        }
        return;
      }

      const dnBtn = e.target.closest('[data-car-down]');
      if (dnBtn) {
        const idx = Number(dnBtn.dataset.carDown);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (idx >= 0 && idx < arr.length - 1) {
            [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
          }
          return { ...cfg, slides: arr };
        });
        return;
      }

      const delBtn = e.target.closest('[data-car-del]');
      if (delBtn) {
        const idx = Number(delBtn.dataset.carDel);
        updateCarouselConfig((cfg) => ({
          ...cfg,
          slides: cfg.slides.filter((_, i) => i !== idx)
        }), 'Slide removed');
        return;
      }

      const jumpBtn = e.target.closest('[data-car-jump]');
      if (jumpBtn && !jumpBtn.disabled) {
        sendLiveCommand('jump', { slideId: jumpBtn.dataset.carJump });
        return;
      }

      const poolChip = e.target.closest('[data-car-pool-chip]');
      if (poolChip) {
        const idx = Number(poolChip.dataset.carPoolChip);
        const pid = String(poolChip.dataset.poolId || '');
        if (!pid) return;
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          const sl = arr[idx];
          if (!sl) return cfg;
          const set = new Set((sl.selectedPools || []).map(String));
          if (set.has(pid)) set.delete(pid);
          else set.add(pid);
          arr[idx] = { ...sl, selectedPools: [...set] };
          return { ...cfg, slides: arr };
        });
      }
    });

    slidesList?.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('[data-car-enabled]')) {
        const idx = Number(t.dataset.carEnabled);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], enabled: Boolean(t.checked) };
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-car-view]')) {
        const idx = Number(t.dataset.carView);
        const nextView = t.value;
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) {
            arr[idx] = normalizeSlide({
              ...arr[idx],
              view: nextView,
              waitForScroll: arr[idx].waitForScroll !== false,
              poolsMode: arr[idx].poolsMode || 'current',
              poolDurationSec: arr[idx].poolDurationSec || arr[idx].durationSec || 12,
              selectedPools: arr[idx].selectedPools || []
            }, idx);
          }
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-car-dur]')) {
        const idx = Number(t.dataset.carDur);
        const sec = clampInt(t.value, 4, 120, 15);
        t.value = String(sec);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], durationSec: sec };
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-car-pool-dur]')) {
        const idx = Number(t.dataset.carPoolDur);
        const sec = clampInt(t.value, 4, 120, 12);
        t.value = String(sec);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], poolDurationSec: sec };
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-car-wait]')) {
        const idx = Number(t.dataset.carWait);
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) arr[idx] = { ...arr[idx], waitForScroll: Boolean(t.checked) };
          return { ...cfg, slides: arr };
        });
      } else if (t.matches('[data-car-pools-mode]')) {
        const idx = Number(t.dataset.carPoolsMode);
        const pm = t.value;
        updateCarouselConfig((cfg) => {
          const arr = [...cfg.slides];
          if (arr[idx]) {
            const avail = getAvailablePools();
            let sel = Array.isArray(arr[idx].selectedPools) ? arr[idx].selectedPools : [];
            if (pm === 'selected' && !sel.length && avail.length) {
              sel = avail.slice(0, Math.min(2, avail.length)).map(p => String(p.id));
            }
            arr[idx] = { ...arr[idx], poolsMode: pm, selectedPools: sel };
          }
          return { ...cfg, slides: arr };
        });
      }
    });
  }

  function pushSyncToPreviewFrame(st) {
    try {
      const fr = $('brackets-preview-frame');
      if (fr?.contentWindow && st) {
        fr.contentWindow.postMessage({ type: 'brackets-carousel-sync', status: st }, '*');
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
    // Use Panel preview carousel telemetry ONLY when no live OBS brackets.html is driving status
    if (runtimeStatus && runtimeStatus.hasLiveOverlay && runtimeStatus.active) return;
    runtimeStatus = { ...st, hasLiveOverlay: false, fromPreview: true };
    syncUI();
  }

  function onBracketsSyncModeChange(nextMode) {
    if (nextMode === 'live' && carouselDraft) {
      applyDraftToObs(true);
    } else {
      syncUI();
    }
  }

  function onPublishBracketsDraft() {
    if (carouselDraft) {
      applyDraftToObs(true);
    }
  }

  let statusPollTimer = null;
  function fetchRuntimeStatus() {
    if (!P.isHttp) return;
    fetch('/api/brackets/carousel/status', { cache: 'no-store' })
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
      const inBrackets = $('ws-brackets')?.classList.contains('active');
      if (!inBrackets) return;
      if (!getLiveCarousel().enabled && !runtimeStatus?.active) return;
      fetchRuntimeStatus();
    }, 1500);
  }

  // Zero-touch integration with panel-app.js (never modifies the 16k-line panel-app.js!)
  if (window.FGC_DOCK_CFG && typeof window.FGC_DOCK_CFG.syncUI === 'function') {
    const origDockSync = window.FGC_DOCK_CFG.syncUI;
    window.FGC_DOCK_CFG.syncUI = (...args) => {
      origDockSync(...args);
      syncUI();
    };
  }
  $('seg-bk-sync-mode')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    const nextMode = btn.dataset.val === 'live' ? 'live' : 'safe';
    setTimeout(() => onBracketsSyncModeChange(nextMode), 0);
  });
  $('btn-bk-apply-active')?.addEventListener('click', () => {
    onPublishBracketsDraft();
  });

  window.addEventListener('message', (ev) => {
    const d = ev.data;
    if (d && d.type === 'brackets-carousel-preview-status' && d.status) {
      onPreviewCarouselStatus(d.status);
    }
  });

  $('brackets-preview-frame')?.addEventListener('load', () => {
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

  window.FGC_BK_CAROUSEL_PANEL = {
    syncUI,
    onRuntimeStatus,
    onPreviewCarouselStatus,
    onBracketsSyncModeChange,
    onPublishBracketsDraft,
    hasDraft: () => Boolean(carouselDraft)
  };
})();
