// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Unified Scorebar Wing & Bar Geometry Controller
 * Extends existing Wing Spread (Width) with Center Gap, Vertical Thickness (real height,
 * zero scaleY distortion), Wing Offset Y, Proportional Content Scaling & Linked Center Height.
 * Zero npm dependencies · 100% CEF-safe.
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);

  const SPECS = [
    { key: 'wingSpread',     rng: 'rng-wingSpread',     num: 'num-wingSpread',     rst: 'rst-wingSpread',     min: -300, max: 220, def: 0 },
    { key: 'centerGap',      rng: 'rng-centerGap',      num: 'num-centerGap',      rst: 'rst-centerGap',      min: -160, max: 160, def: 0 },
    { key: 'barHeightDelta', rng: 'rng-barHeightDelta', num: 'num-barHeightDelta', rst: 'rst-barHeightDelta', min: -20,  max: 48,  def: 0 },
    { key: 'wingOffsetY',    rng: 'rng-wingOffsetY',    num: 'num-wingOffsetY',    rst: 'rst-wingOffsetY',    min: -40,  max: 60,  def: 0 }
  ];

  function clampInt(val, min, max, def) {
    const n = Number(val);
    if (!Number.isFinite(n)) return def;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function applyTweakField(key, val, immediate = false) {
    const patch = { tweaks: { [key]: val } };
    // When adjusting Vertical Thickness via the new delta control, clear legacy absolute style.barHeight so there's zero conflict
    if (key === 'barHeightDelta' && Number(P.getState?.()?.style?.barHeight || 0) >= 30) {
      patch.style = { barHeight: 0 };
    }
    P.commitState(patch, immediate);
  }

  function syncUI() {
    const st = P.getState?.() || {};
    const tw = st.tweaks || {};
    for (const sp of SPECS) {
      const v = clampInt(tw[sp.key] ?? sp.def, sp.min, sp.max, sp.def);
      const rEl = $(sp.rng);
      const nEl = $(sp.num);
      const bEl = $(sp.rst);
      if (rEl && Number(rEl.value) !== v) rEl.value = String(v);
      if (nEl && document.activeElement !== nEl && Number(nEl.value) !== v) nEl.value = String(v);
      if (bEl) bEl.classList.toggle('is-dirty', v !== sp.def);
    }
    const chkScale = $('chk-barScaleContent');
    if (chkScale) chkScale.checked = Boolean(tw.barScaleContent);
    const chkLink = $('chk-linkCenterHeight');
    if (chkLink) chkLink.checked = Boolean(tw.linkCenterHeight);
  }

  function bindEvents() {
    for (const sp of SPECS) {
      const rEl = $(sp.rng);
      const nEl = $(sp.num);
      const bEl = $(sp.rst);

      // Note: rng-wingSpread already has panel-app.js bindRange; only mirror its numeric input here if wingSpread
      if (sp.key !== 'wingSpread' && rEl) {
        rEl.addEventListener('input', () => {
          const v = clampInt(rEl.value, sp.min, sp.max, sp.def);
          if (nEl) nEl.value = String(v);
          if (bEl) bEl.classList.toggle('is-dirty', v !== sp.def);
          applyTweakField(sp.key, v, false);
        });
        rEl.addEventListener('change', () => {
          const v = clampInt(rEl.value, sp.min, sp.max, sp.def);
          applyTweakField(sp.key, v, true);
        });
      } else if (sp.key === 'wingSpread' && rEl) {
        rEl.addEventListener('input', () => {
          const v = clampInt(rEl.value, sp.min, sp.max, sp.def);
          if (nEl) nEl.value = String(v);
          if (bEl) bEl.classList.toggle('is-dirty', v !== sp.def);
        });
      }

      if (nEl) {
        const commitNum = (immediate) => {
          const v = clampInt(nEl.value, sp.min, sp.max, sp.def);
          if (rEl) rEl.value = String(v);
          if (immediate) nEl.value = String(v);
          if (bEl) bEl.classList.toggle('is-dirty', v !== sp.def);
          applyTweakField(sp.key, v, immediate);
        };
        nEl.addEventListener('input', () => {
          if (nEl.value === '' || nEl.value === '-') return;
          commitNum(false);
        });
        nEl.addEventListener('change', () => commitNum(true));
      }

      if (bEl) {
        bEl.addEventListener('click', () => {
          if (rEl) rEl.value = String(sp.def);
          if (nEl) nEl.value = String(sp.def);
          bEl.classList.remove('is-dirty');
          applyTweakField(sp.key, sp.def, true);
        });
      }
    }

    $('chk-barScaleContent')?.addEventListener('change', (e) => {
      P.commitState({ tweaks: { barScaleContent: Boolean(e.target.checked) } }, true);
    });

    $('chk-linkCenterHeight')?.addEventListener('change', (e) => {
      P.commitState({ tweaks: { linkCenterHeight: Boolean(e.target.checked) } }, true);
    });

    $('btn-sb-geom-reset')?.addEventListener('click', () => {
      P.commitState({
        tweaks: {
          wingSpread: 0,
          centerGap: 0,
          barHeightDelta: 0,
          wingOffsetY: 0,
          barScaleContent: false,
          linkCenterHeight: false
        },
        style: { barHeight: 0 }
      }, true);
      syncUI();
      P.toast?.(`↺ ${tr('Wing geometry reset to factory defaults')}`);
    });
  }

  function init() {
    bindEvents();
    syncUI();
  }

  window.FGC_SB_GEOMETRY = { syncUI };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
