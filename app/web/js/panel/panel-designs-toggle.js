// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Collapsible Designs Sidebar Controller (VS, Brackets, Results)
 * Replicates Scorebars' #btn-toggle-sidebar pattern cleanly without inflating panel-app.js:
 *  - Independent localStorage persistence per workspace (default: open)
 *  - Desktop (>1220px): toggles .vs-workspace-shell.sidebar-collapsed (1fr full-width main column)
 *  - Narrow (<=1220px): clean slide-over drawer (.is-drawer-open) reusing #designs-drawer-backdrop
 *  - Discreet active-design chip inside the header toggle when collapsed
 *  - Safe Spotlight Tour hook: window.FGC_DESIGNS_TOGGLE.ensureOpenForTour(ws)
 */
(() => {
  'use strict';

  const NARROW_BP = 1220;
  const $ = (id) => document.getElementById(id);

  const WORKSPACES = {
    vs: {
      wsId: 'ws-vs',
      frameId: 'vs-preview-frame',
      storageKey: 'fgc_sidebar_collapsed_vs',
      toggleBtnId: 'btn-toggle-vs-designs',
      closeBtnId: 'btn-close-vs-designs',
      gridId: 'vs-design-grid',
      chipId: 'vs-active-design-chip'
    },
    brackets: {
      wsId: 'ws-brackets',
      frameId: 'brackets-preview-frame',
      storageKey: 'fgc_sidebar_collapsed_brackets',
      toggleBtnId: 'btn-toggle-bk-designs',
      closeBtnId: 'btn-close-bk-designs',
      gridId: 'bk-design-grid',
      chipId: 'bk-active-design-chip'
    },
    results: {
      wsId: 'ws-results',
      frameId: 'results-preview-frame',
      storageKey: 'fgc_sidebar_collapsed_results',
      toggleBtnId: 'btn-toggle-res-designs',
      closeBtnId: 'btn-close-res-designs',
      gridId: 'res-design-grid',
      chipId: 'res-active-design-chip'
    }
  };

  const collapsedState = {
    vs: false,
    brackets: false,
    results: false
  };
  const drawerOpenState = {
    vs: false,
    brackets: false,
    results: false
  };
  let tourPinnedWs = null;

  for (const [ws, cfg] of Object.entries(WORKSPACES)) {
    try {
      collapsedState[ws] = localStorage.getItem(cfg.storageKey) === '1';
    } catch {
      collapsedState[ws] = false;
    }
  }

  function getShell(ws) {
    return document.querySelector(`#${WORKSPACES[ws]?.wsId} > .vs-workspace-shell`);
  }

  function getSidebar(ws) {
    return document.querySelector(`#${WORKSPACES[ws]?.wsId} .vs-designs-sidebar`);
  }

  function getActiveDesignName(ws) {
    const cfg = WORKSPACES[ws];
    const grid = cfg ? $(cfg.gridId) : null;
    if (!grid) return '';
    const active = grid.querySelector('.vs-design-card.active, .active');
    if (!active) return '';
    const titleEl = active.querySelector('.vs-design-name, strong, h3, .theme-name');
    const raw = (titleEl ? titleEl.textContent : active.textContent || '').replace(/\s+/g, ' ').trim();
    return raw.length > 26 ? `${raw.slice(0, 25)}…` : raw;
  }

  function updateActiveChip(ws) {
    const cfg = WORKSPACES[ws];
    const chip = cfg ? $(cfg.chipId) : null;
    if (!chip) return;
    const isNarrow = window.innerWidth <= NARROW_BP;
    const isTourPinned = tourPinnedWs === ws;
    const showChip = isNarrow ? !(drawerOpenState[ws] || isTourPinned) : (collapsedState[ws] && !isTourPinned);
    const name = getActiveDesignName(ws);
    if (showChip && name) {
      chip.textContent = name;
      chip.style.display = 'inline-flex';
    } else {
      chip.style.display = 'none';
    }
  }

  function syncBackdrop() {
    const anyDrawer = Object.values(drawerOpenState).some(Boolean);
    const sbDrawer = document.getElementById('designs-sidebar')?.classList.contains('is-drawer-open');
    const backdrop = $('designs-drawer-backdrop');
    if (backdrop) backdrop.classList.toggle('open', Boolean(anyDrawer || sbDrawer));
    document.body.classList.toggle('designs-drawer-open', Boolean(anyDrawer || sbDrawer));
  }

  function syncWorkspace(ws) {
    const cfg = WORKSPACES[ws];
    if (!cfg) return;
    const shell = getShell(ws);
    const sidebar = getSidebar(ws);
    const toggleBtn = $(cfg.toggleBtnId);
    if (!shell || !sidebar) return;

    const isNarrow = window.innerWidth <= NARROW_BP;
    if (!isNarrow) drawerOpenState[ws] = false;

    const isTourPinned = tourPinnedWs === ws;
    const isDesktopOpen = !isNarrow && (!collapsedState[ws] || isTourPinned);
    const isDrawerOpen = isNarrow && (drawerOpenState[ws] || isTourPinned);

    shell.classList.toggle('sidebar-collapsed', !isDesktopOpen);
    sidebar.classList.toggle('is-drawer-open', isDrawerOpen);
    if (toggleBtn) {
      toggleBtn.classList.toggle('active-chip', isDesktopOpen || isDrawerOpen);
      toggleBtn.setAttribute('aria-pressed', String(isDesktopOpen || isDrawerOpen));
    }
    updateActiveChip(ws);
    if (cfg.frameId) {
      const ping = () => {
        try { $(cfg.frameId)?.contentWindow?.dispatchEvent(new Event('resize')); } catch {}
      };
      ping();
      setTimeout(ping, 80);
      setTimeout(ping, 260);
    }
  }

  function syncAll() {
    for (const ws of Object.keys(WORKSPACES)) syncWorkspace(ws);
    syncBackdrop();
  }

  function closeAllDrawers() {
    let changed = false;
    for (const ws of Object.keys(WORKSPACES)) {
      if (drawerOpenState[ws]) {
        drawerOpenState[ws] = false;
        changed = true;
      }
    }
    if (changed) syncAll();
  }

  function toggleWorkspace(ws) {
    const cfg = WORKSPACES[ws];
    if (!cfg) return;
    if (tourPinnedWs === ws) tourPinnedWs = null;
    if (window.innerWidth <= NARROW_BP) {
      const next = !drawerOpenState[ws];
      closeAllDrawers();
      drawerOpenState[ws] = next;
      syncAll();
      return;
    }
    collapsedState[ws] = !collapsedState[ws];
    try { localStorage.setItem(cfg.storageKey, collapsedState[ws] ? '1' : '0'); } catch {}
    syncAll();
  }

  function setCollapsed(ws, collapsed) {
    const cfg = WORKSPACES[ws];
    if (!cfg) return;
    if (tourPinnedWs === ws) tourPinnedWs = null;
    if (window.innerWidth <= NARROW_BP) {
      drawerOpenState[ws] = !collapsed;
      syncAll();
      return;
    }
    collapsedState[ws] = Boolean(collapsed);
    try { localStorage.setItem(cfg.storageKey, collapsedState[ws] ? '1' : '0'); } catch {}
    syncAll();
  }

  function ensureOpenForTour(ws) {
    const cfg = WORKSPACES[ws];
    if (!cfg) return;
    tourPinnedWs = ws;
    if (window.innerWidth <= NARROW_BP) {
      closeAllDrawers();
      drawerOpenState[ws] = true;
    }
    syncAll();
  }

  function init() {
    for (const [ws, cfg] of Object.entries(WORKSPACES)) {
      $(cfg.toggleBtnId)?.addEventListener('click', () => toggleWorkspace(ws));
      $(cfg.closeBtnId)?.addEventListener('click', () => {
        if (tourPinnedWs === ws) tourPinnedWs = null;
        if (window.innerWidth <= NARROW_BP) {
          drawerOpenState[ws] = false;
          syncAll();
        } else {
          setCollapsed(ws, true);
        }
      });
      $(cfg.chipId)?.addEventListener('click', () => setCollapsed(ws, false));

      // Keep active-design chip refreshed when user clicks a card or gallery re-renders
      const grid = $(cfg.gridId);
      if (grid) {
        grid.addEventListener('click', () => setTimeout(() => updateActiveChip(ws), 40));
        if (typeof MutationObserver === 'function') {
          new MutationObserver(() => updateActiveChip(ws)).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        }
      }
    }

    $('designs-drawer-backdrop')?.addEventListener('click', closeAllDrawers);

    // Close narrow drawers when switching workspace tabs
    $('top-workspace-nav')?.addEventListener('click', (e) => {
      if (e.target.closest('button[data-ws]')) {
        if (!tourPinnedWs) closeAllDrawers();
        setTimeout(syncAll, 20);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllDrawers();
    });

    window.addEventListener('resize', syncAll);

    // Restore user's saved collapsed states cleanly after Spotlight Tour ends
    window.addEventListener('fgc-tour-closed', () => {
      const wasPinned = tourPinnedWs;
      tourPinnedWs = null;
      if (wasPinned && window.innerWidth <= NARROW_BP) drawerOpenState[wasPinned] = false;
      syncAll();
    });

    syncAll();
  }

  window.FGC_DESIGNS_TOGGLE = {
    isCollapsed: (ws) => (window.innerWidth <= NARROW_BP ? !drawerOpenState[ws] : Boolean(collapsedState[ws])),
    setCollapsed,
    toggle: toggleWorkspace,
    ensureOpenForTour,
    syncAll
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
