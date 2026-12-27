// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Unified Flag Studio Controller
 * Controls Flag Integration Mode, Size/Scale (50–240%), Width (24–320px),
 * Height (Auto / 16–100px), Position Offsets X/Y, Corner Radius, Independent Flag Slant,
 * Dual Flag Gap, Fit/Framing & Vertical Shift Y across ALL 100+ native/game/Smash presets
 * AND Custom Overlays — without forcing Fade Blend when editing geometry or framing.
 * Zero npm dependencies · 100% CEF-safe.
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);

  const SIZE_PRESETS = {
    xs:   { flagScale: 76,  flagWidth: 48,  flagHeight: 0 },
    m:    { flagScale: 100, flagWidth: 62,  flagHeight: 0 },
    l:    { flagScale: 136, flagWidth: 92,  flagHeight: 0 },
    xl:   { flagScale: 175, flagWidth: 136, flagHeight: 0 },
    wide: { flagStyle: 'fade-blend', flagScale: 110, flagWidth: 210, flagHeight: 0, flagFadeMode: 'fade-out', flagFadeStart: 30, flagFadeEnd: 98 }
  };

  function clamp(val, min, max, def) {
    const n = Number(val);
    if (!Number.isFinite(n)) return def;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function formatAutoPx(v, minValid) {
    return v >= minValid ? `${v} px` : tr('Auto');
  }

  function formatSigned(v, unit) {
    return `${v > 0 ? '+' : ''}${v}${unit}`;
  }

  function syncSeg(id, val) {
    $(id)?.querySelectorAll('button[data-val]').forEach((b) => {
      b.classList.toggle('active-chip', b.dataset.val === val);
    });
  }

  function syncUI() {
    const st = P.getState?.()?.style || {};
    const fStyle = st.flagStyle === 'twt-slant' ? 'blade-twt' : (st.flagStyle || 'theme');
    syncSeg('seg-ff-flagStyle', fStyle);
    syncSeg('seg-ff-flagFit', st.flagFit || 'fit');

    const scale = clamp(st.flagScale ?? 100, 50, 240, 100);
    const height = clamp(st.flagHeight ?? 0, 0, 100, 0);
    const offX = clamp(st.flagOffsetX ?? 0, -80, 80, 0);
    const offY = clamp(st.flagOffsetY ?? 0, -40, 40, 0);
    const rad = clamp(st.flagRadius ?? -1, -1, 24, -1);
    const slant = clamp(st.flagSlant ?? -1, -1, 36, -1);
    const gap = clamp(st.flagGap ?? -1, -1, 20, -1);
    const shiftY = clamp(st.flagShiftY ?? 0, -50, 50, 0);

    const setRng = (rngId, valId, rawVal, label) => {
      const r = $(rngId);
      const v = $(valId);
      if (r && Number(r.value) !== rawVal) r.value = String(rawVal);
      if (v) v.textContent = label;
    };

    setRng('rng-flagScale', 'val-flagScale', scale, `${scale}%`);
    setRng('rng-sh-flagScale', 'val-sh-flagScale', scale, `${scale}%`);
    setRng('rng-flagHeight', 'val-flagHeight', height, formatAutoPx(height, 16));
    setRng('rng-flagOffsetX', 'val-flagOffsetX', offX, formatSigned(offX, ' px'));
    setRng('rng-flagOffsetY', 'val-flagOffsetY', offY, formatSigned(offY, ' px'));
    setRng('rng-flagRadius', 'val-flagRadius', rad, formatAutoPx(rad, 0));
    setRng('rng-flagSlant', 'val-flagSlant', slant, formatAutoPx(slant, 0));
    setRng('rng-flagGap', 'val-flagGap', gap, formatAutoPx(gap, 0));
    setRng('rng-flagShiftY', 'val-flagShiftY', shiftY, formatSigned(shiftY, '%'));

    // Highlight active quick-size chip
    const w = clamp(st.flagWidth ?? 62, 24, 320, 62);
    $('ff-size-chips')?.querySelectorAll('button[data-fsize]').forEach((b) => {
      const k = b.dataset.fsize;
      const p = SIZE_PRESETS[k];
      const match = p && scale === p.flagScale && w === p.flagWidth && height === p.flagHeight
        && (!p.flagStyle || fStyle === p.flagStyle);
      b.classList.toggle('active-chip', Boolean(match));
    });
  }

  function bindRange(id, key, min, max, def, postTransform = null) {
    const el = $(id);
    if (!el) return;
    const apply = (immediate) => {
      let v = clamp(el.value, min, max, def);
      if (postTransform) v = postTransform(v);
      P.commitState({ style: { [key]: v } }, immediate);
    };
    el.addEventListener('input', () => apply(false));
    el.addEventListener('change', () => apply(true));
  }

  function bindEvents() {
    $('seg-ff-flagStyle')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      P.commitState({ style: { flagStyle: btn.dataset.val } }, true);
    });

    $('seg-ff-flagFit')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      P.commitState({ style: { flagFit: btn.dataset.val } }, true);
    });

    $('ff-size-chips')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-fsize]');
      if (!btn) return;
      const p = SIZE_PRESETS[btn.dataset.fsize];
      if (!p) return;
      P.commitState({ style: { ...p } }, true);
      P.toast?.(`🏳️ ${btn.textContent.trim()}`);
    });

    bindRange('rng-flagScale', 'flagScale', 50, 240, 100);
    bindRange('rng-sh-flagScale', 'flagScale', 50, 240, 100);
    bindRange('rng-flagHeight', 'flagHeight', 0, 100, 0, (v) => (v > 0 && v < 16 ? 0 : v));
    bindRange('rng-flagOffsetX', 'flagOffsetX', -80, 80, 0);
    bindRange('rng-flagOffsetY', 'flagOffsetY', -40, 40, 0);
    bindRange('rng-flagRadius', 'flagRadius', -1, 24, -1);
    bindRange('rng-flagSlant', 'flagSlant', -1, 36, -1);
    bindRange('rng-flagGap', 'flagGap', -1, 20, -1);
    bindRange('rng-flagShiftY', 'flagShiftY', -50, 50, 0);

    $('btn-ff-reset-all')?.addEventListener('click', () => {
      P.commitState({
        style: {
          flagStyle: 'theme',
          flagFit: 'fit',
          flagScale: 100,
          flagWidth: 62,
          flagHeight: 0,
          flagOffsetX: 0,
          flagOffsetY: 0,
          flagRadius: -1,
          flagSlant: -1,
          flagGap: -1,
          flagOpacity: 100,
          flagZoom: 100,
          flagShiftX: 0,
          flagShiftY: 0,
          flagSaturation: 100,
          flagBrightness: 96,
          flagFadeMode: 'fade-out',
          flagFadeCurve: 'smooth',
          flagFadeIn: 0,
          flagFadeStart: 34,
          flagFadeEnd: 98,
          flagFadeAngle: 0
        }
      }, true);
      syncUI();
      P.toast?.(`↺ ${tr('All flag settings reset to theme defaults')}`);
    });
  }

  function init() {
    bindEvents();
    syncUI();
  }

  window.FGC_FLAG_STUDIO = { syncUI };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
