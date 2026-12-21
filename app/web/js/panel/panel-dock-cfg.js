// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — OBS Live Dock Customizer (OBS & LAN Tab)
 * Configures the lightweight OBS Custom Browser Dock (/dock.html) in real time via SSE
 * AND generates pinned URLs (?preset=...&...) for multi-dock OBS setups.
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);

  const DOCK_PRESETS = {
    simple: {
      preset: 'simple',
      showScores: true,
      showSwap: true,
      showEditNames: true,
      showHandles: false,
      showFlags: false,
      showRound: false,
      showObsActions: false,
      showQueue: false,
      showScenes: false,
      showCarousel: false,
      safeReset: true
    },
    operator: {
      preset: 'operator',
      showScores: true,
      showSwap: true,
      showEditNames: true,
      showHandles: true,
      showFlags: true,
      showRound: true,
      showObsActions: true,
      showQueue: true,
      showScenes: false,
      showCarousel: false,
      safeReset: true
    },
    'full-dock': {
      preset: 'full-dock',
      showScores: true,
      showSwap: true,
      showEditNames: true,
      showHandles: true,
      showFlags: true,
      showRound: true,
      showObsActions: true,
      showQueue: true,
      showScenes: true,
      showCarousel: true,
      safeReset: true
    }
  };

  const FLAG_MAP = [
    ['chk-dock-scores', 'showScores', 'scores'],
    ['chk-dock-swap', 'showSwap', 'swap'],
    ['chk-dock-names', 'showEditNames', 'names'],
    ['chk-dock-handles', 'showHandles', 'handles'],
    ['chk-dock-flags', 'showFlags', 'flags'],
    ['chk-dock-round', 'showRound', 'round'],
    ['chk-dock-obs', 'showObsActions', 'obs'],
    ['chk-dock-queue', 'showQueue', 'queue'],
    ['chk-dock-scenes', 'showScenes', 'scenes'],
    ['chk-dock-carousel', 'showCarousel', 'carousel'],
    ['chk-dock-safereset', 'safeReset', 'safeReset']
  ];

  function getDockCfg() {
    const raw = P.getState()?.dockConfig || {};
    return { ...DOCK_PRESETS.simple, ...raw };
  }

  function detectPresetName(cfg) {
    for (const [key, def] of Object.entries(DOCK_PRESETS)) {
      const match = FLAG_MAP.every(([, prop]) => Boolean(cfg[prop]) === Boolean(def[prop]));
      if (match) return key;
    }
    return 'custom';
  }

  function getOriginBase() {
    return location.protocol.startsWith('http') ? location.origin : 'http://localhost:8787';
  }

  function buildPinnedUrl(cfg) {
    const base = `${getOriginBase()}/dock.html`;
    const pName = detectPresetName(cfg);
    if (pName !== 'custom') return `${base}?preset=${encodeURIComponent(pName)}`;
    const qs = new URLSearchParams();
    for (const [, prop, qk] of FLAG_MAP) {
      qs.set(qk, cfg[prop] ? '1' : '0');
    }
    return `${base}?${qs.toString()}`;
  }

  function copyStr(txt, label) {
    navigator.clipboard?.writeText(txt).then(
      () => P.toast(`📋 Copied ${label}`),
      () => P.toast(`📋 ${txt}`)
    );
  }

  function syncUI() {
    const cfg = getDockCfg();
    const activePreset = detectPresetName(cfg);

    $('seg-dock-preset')?.querySelectorAll('button[data-dpreset]').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.dpreset === activePreset);
    });

    for (const [id, prop] of FLAG_MAP) {
      const el = $(id);
      if (el) el.checked = Boolean(cfg[prop]);
    }

    const liveUrl = `${getOriginBase()}/dock.html`;
    const pinnedUrl = buildPinnedUrl(cfg);
    if ($('dock-live-url')) $('dock-live-url').textContent = liveUrl;
    if ($('dock-pinned-url')) $('dock-pinned-url').textContent = pinnedUrl;
  }

  function applyPatch(patch) {
    const next = { ...getDockCfg(), ...patch };
    next.preset = detectPresetName(next);
    P.commitState({ dockConfig: next }, true);
    syncUI();
  }

  // Bind preset buttons
  $('seg-dock-preset')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-dpreset]');
    if (!btn) return;
    const preset = DOCK_PRESETS[btn.dataset.dpreset];
    if (!preset) return;
    P.commitState({ dockConfig: { ...preset } }, true);
    syncUI();
    P.toast(`🎛 OBS Dock preset → ${btn.textContent.trim()}`);
  });

  // Bind modular toggles
  for (const [id, prop] of FLAG_MAP) {
    $(id)?.addEventListener('change', (e) => {
      applyPatch({ [prop]: Boolean(e.target.checked) });
    });
  }

  // Copy & Preview buttons
  $('btn-copy-dock-live')?.addEventListener('click', () => {
    copyStr(`${getOriginBase()}/dock.html`, 'OBS Live Dock URL');
  });
  $('btn-open-dock-live')?.addEventListener('click', () => {
    window.open(`${getOriginBase()}/dock.html`, 'fgc_obs_dock', 'width=390,height=720');
  });
  $('btn-copy-dock-pinned')?.addEventListener('click', () => {
    copyStr(buildPinnedUrl(getDockCfg()), 'Pinned OBS Dock URL');
  });

  window.FGC_DOCK_CFG = { syncUI };
  syncUI();
})();
