// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Shared Universal Text Auto-Fit Utility
 * Fits long player names, sponsors, and tournament titles cleanly inside
 * VS Splash, Top 8/12 Results, and Brackets & Pools without "..." truncation.
 * Short names remain untouched at 100% of the active preset's typography.
 */
(function initFgcTextAutofit(global) {
  'use strict';

  const rafMap = new Map();

  function resolveOrigin(el, alignHint) {
    if (alignHint === 'right') return 'right center';
    if (alignHint === 'center') return 'center center';
    if (alignHint === 'left') return 'left center';
    const ta = getComputedStyle(el).textAlign;
    if (ta === 'right' || ta === 'end') return 'right center';
    if (ta === 'center') return 'center center';
    return 'left center';
  }

  function measureIntrinsicWidth(el) {
    return Math.max(el.scrollWidth, Math.ceil(el.getBoundingClientRect().width));
  }

  function fitElement(el, opts = {}) {
    if (!el || !el.isConnected) return;
    const minRatio = Number(opts.minRatio ?? 0.56);
    const minPxFloor = Number(opts.minPxFloor ?? 10);
    const minScaleX = Number(opts.minScaleX ?? 0.74);

    // 1. Reset any previous auto-fit inline overrides so we measure active preset CSS
    el.style.removeProperty('font-size');
    el.style.removeProperty('letter-spacing');
    el.style.removeProperty('max-width');
    el.style.removeProperty('text-overflow');
    el.style.removeProperty('flex-shrink');
    el.style.removeProperty('transform');
    el.style.removeProperty('transform-origin');
    el.style.removeProperty('overflow');
    el.style.removeProperty('display');

    const txt = (el.textContent || '').trim();
    if (!txt) return;

    const availW = el.clientWidth;
    if (availW <= 14) return;

    // Fast path: if text already fits cleanly inside clientWidth, keep preset exact size!
    if (el.scrollWidth <= availW + 1) return;

    const cs = getComputedStyle(el);
    const basePx = parseFloat(cs.fontSize) || 24;
    const minPx = Math.max(minPxFloor, Math.round(basePx * minRatio));
    const safeW = Math.max(12, availW - 4);
    const wasInline = cs.display === 'inline';

    // Allow full intrinsic measurement without flex-shrink or ellipsis clamp
    if (wasInline) el.style.setProperty('display', 'inline-block', 'important');
    el.style.setProperty('flex-shrink', '0', 'important');
    el.style.setProperty('max-width', 'none', 'important');
    el.style.setProperty('text-overflow', 'clip', 'important');

    let naturalW = measureIntrinsicWidth(el);
    if (naturalW <= availW + 1) {
      el.style.removeProperty('display');
      el.style.removeProperty('flex-shrink');
      el.style.removeProperty('max-width');
      el.style.removeProperty('text-overflow');
      return;
    }

    const ratio = Math.max(minRatio, safeW / Math.max(1, naturalW));
    let curPx = Math.max(minPx, Math.floor(basePx * ratio * 0.97));
    el.style.setProperty('font-size', `${curPx}px`, 'important');

    naturalW = measureIntrinsicWidth(el);
    while (curPx > minPx && naturalW > safeW) {
      curPx -= 1;
      el.style.setProperty('font-size', `${curPx}px`, 'important');
      naturalW = measureIntrinsicWidth(el);
    }

    if (naturalW > safeW) {
      el.style.setProperty('letter-spacing', '0.01em', 'important');
      naturalW = measureIntrinsicWidth(el);
    }

    // Subtle scaleX last-resort for extreme 24+ char names so "..." never clips them
    if (naturalW > safeW && naturalW > 0) {
      const sx = Math.max(minScaleX, (safeW / naturalW) * 0.99);
      el.style.setProperty('overflow', 'visible', 'important');
      el.style.setProperty('transform-origin', resolveOrigin(el, opts.align), 'important');
      el.style.setProperty('transform', `scaleX(${sx.toFixed(3)})`, 'important');
      return;
    }

    el.style.removeProperty('display');
    el.style.removeProperty('flex-shrink');
    el.style.removeProperty('max-width');
    // Keep clip when shrunk so 0.5px italic glyph overhang never triggers "..."
    if (curPx >= basePx) {
      el.style.removeProperty('text-overflow');
    }
  }

  function fitAll(specs = []) {
    for (const sp of specs) {
      if (!sp || !sp.selector) continue;
      const nodes = document.querySelectorAll(sp.selector);
      for (let i = 0; i < nodes.length; i++) {
        fitElement(nodes[i], sp);
      }
    }
  }

  function scheduleFit(key, specsFn) {
    const prev = rafMap.get(key);
    if (prev) cancelAnimationFrame(prev);
    const id = requestAnimationFrame(() => {
      rafMap.delete(key);
      const specs = typeof specsFn === 'function' ? specsFn() : specsFn;
      if (Array.isArray(specs)) fitAll(specs);
    });
    rafMap.set(key, id);
  }

  global.FGC_TEXT_AUTOFIT = { fitElement, fitAll, scheduleFit };
})(window);
