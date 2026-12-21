// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Universal Cross-Module Game Sync Controller (Panel)
 * Modular controller attached externally without modifying panel-app.js.
 *
 * Responsibilities:
 *  1. 4-Way Game Synchronization across Scorebars, VS Splash, Results & Brackets:
 *     Changing the active game in ANY workspace immediately syncs character renders,
 *     packs, character dropdowns, invalid-character healing, and overlay game badges
 *     across ALL 4 overlays while preserving 100% of visual themes & designs.
 *  2. Automatic Tournament / Event Game Detection & Sync:
 *     When connecting/syncing a tournament or switching events in #trn-event-select
 *     (Start.gg, Challonge, Parry.gg, or Demo), automatically detects the event's game
 *     and synchronizes all renders and game badges across Scorebars, VS Splash,
 *     Brackets, and Results (controlled by #chk-trn-autogame, ON by default).
 *  3. Layer 1 vs Layer 2 Safety:
 *     - Respects isolated standby tabs (never overwrites live overlays from standby).
 *     - Ignores identical 15s background polling ticks so manual changes stay intact.
 *     - Gracefully ignores non-game events (e.g. "Free plays", "Casuals").
 *     - 100% CEF-safe (zero prompt()/confirm()/alert()).
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const AUTO_GAME_KEY = 'fgc_trn_autogame_v1';
  const VS_GAME_SELECT_IDS = ['vs-game-select', 'vs-pc-game', 'vs-mu-game', 'sb-game-select', 'sb-quick-game'];

  let syncDepth = 0;
  let lastSyncedEventKey = '';
  let latestTournamentContext = null; // { provider, slug, eventId, eventName, detectedGame, eventKey }
  let allGamesTriggered = false;
  let badgeDebounce = null;
  let initDone = false;

  function tr(s) {
    return window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s;
  }

  function isAutoGameEnabled() {
    const chk = $('chk-trn-autogame');
    return chk ? Boolean(chk.checked) : true;
  }

  function loadAutoGamePref() {
    try {
      const saved = localStorage.getItem(AUTO_GAME_KEY);
      if (saved === '0') return false;
      if (saved === '1') return true;
    } catch {}
    return true;
  }

  function saveAutoGamePref(enabled) {
    try {
      localStorage.setItem(AUTO_GAME_KEY, enabled ? '1' : '0');
    } catch {}
  }

  function hasValidOption(sel, value) {
    if (!sel || !value) return false;
    return Array.from(sel.options || []).some(o => o.value === value && !o.disabled);
  }

  function clearFilterIfNeeded(sel, filterId, value) {
    if (!sel || hasValidOption(sel, value)) return;
    const flt = $(filterId);
    if (flt && flt.value) {
      flt.value = '';
      flt.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function mirrorBracketsGameOptions() {
    const src = $('vs-game-select');
    const dst = $('bk-game-select');
    if (!src || !dst || !src.options?.length) return;
    if (dst.innerHTML !== src.innerHTML) {
      dst.innerHTML = src.innerHTML;
    }
    syncBracketsControlsFromState();
  }

  function syncBracketsControlsFromState() {
    const st = P.getState?.() || {};
    const bk = st.brackets || {};
    const effGame = String(bk.game || st.vs?.game || st.results?.game || 'tekken8').trim();
    const sel = $('bk-game-select');
    if (sel && hasValidOption(sel, effGame) && sel.value !== effGame) {
      sel.value = effGame;
    }
    const badgeInp = $('bk-game-badge');
    if (badgeInp && document.activeElement !== badgeInp) {
      const wantBadge = String(bk.gameLabel || '');
      if (badgeInp.value !== wantBadge) badgeInp.value = wantBadge;
      const autoHint = window.FGC_GAME_LABELS
        ? window.FGC_GAME_LABELS.formatBadge(effGame, '', 'FGC')
        : effGame.toUpperCase();
      badgeInp.placeholder = `${tr('Auto')} (${autoHint})`;
    }
  }

  function waitForGameOption(gameId, timeoutMs = 4500) {
    return new Promise((resolve) => {
      const vsSel = $('vs-game-select');
      if (hasValidOption(vsSel, gameId)) return resolve(true);
      const started = Date.now();
      const timer = setInterval(() => {
        clearFilterIfNeeded($('vs-game-select'), 'vs-game-filter', gameId);
        if (hasValidOption($('vs-game-select'), gameId)) {
          clearInterval(timer);
          resolve(true);
        } else if (Date.now() - started >= timeoutMs) {
          clearInterval(timer);
          resolve(false);
        }
      }, 120);
    });
  }

  async function ensureGameInCatalogDropdowns(gameId) {
    if (!gameId) return false;
    clearFilterIfNeeded($('vs-game-select'), 'vs-game-filter', gameId);
    clearFilterIfNeeded($('sb-game-select'), 'sb-game-filter', gameId);
    clearFilterIfNeeded($('res-game-select'), 'res-game-filter', gameId);

    const vsSel = $('vs-game-select');
    if (hasValidOption(vsSel, gameId)) return true;

    // Trigger loading the full 189+ game catalog once if the detected game isn't in the initial featured list
    const btnAll = $('btn-load-all-games') || $('btn-sb-load-all-games') || $('btn-res-load-all-games');
    if (btnAll && !allGamesTriggered) {
      allGamesTriggered = true;
      btnAll.click();
    }
    const ok = await waitForGameOption(gameId, 4500);
    if (ok) mirrorBracketsGameOptions();
    return ok;
  }

  function formatGameToastName(gameId, fallbackName = '') {
    const sel = $('vs-game-select');
    if (sel && gameId) {
      const opt = Array.from(sel.options || []).find(o => o.value === gameId && !o.disabled);
      if (opt && opt.textContent) return opt.textContent.replace(/\s*\(\d+\s*cached\)\s*$/i, '').trim();
    }
    if (fallbackName) return fallbackName;
    if (window.FGC_GAME_LABELS) return window.FGC_GAME_LABELS.getDisplayName(gameId, gameId);
    return gameId;
  }

  /**
   * Synchronize all 4 overlay modules (Scorebars, VS Splash, Results, Brackets).
   * @param {string} gameId - Asset catalog game ID (or '' for non-catalog game label only)
   * @param {object} opts - { source, gameLabel, gameName, silentToast, force }
   */
  async function syncAllModulesToGame(gameId, opts = {}) {
    const targetId = String(gameId || '').trim();
    const explicitLabel = String(opts.gameLabel || '').trim();
    const source = String(opts.source || 'auto');
    const st = P.getState?.() || {};

    // Case 1: Non-catalog real game name (e.g. a niche tournament title without StreamHelperAssets art):
    // Update Brackets badge cleanly without breaking Scorebars/VS/Results character packs.
    if (!targetId && explicitLabel) {
      const curBk = st.brackets || {};
      if (!opts.force && !curBk.game && String(curBk.gameLabel || '').toUpperCase() === explicitLabel.toUpperCase()) {
        return false;
      }
      syncDepth++;
      try {
        P.commitState({ brackets: { game: '', gameLabel: explicitLabel } }, true);
        syncBracketsControlsFromState();
        if (!opts.silentToast) {
          P.toast?.(`🎮 ${tr('Brackets game badge synced')} → ${explicitLabel}`);
        }
        return true;
      } finally {
        syncDepth--;
      }
    }

    if (!targetId) return false;

    const available = await ensureGameInCatalogDropdowns(targetId);
    if (!available) {
      // Fall back to updating Brackets badge if we at least know the readable game name
      if (explicitLabel || opts.gameName) {
        const badge = window.FGC_GAME_LABELS
          ? window.FGC_GAME_LABELS.formatBadge(targetId, explicitLabel || opts.gameName, 'FGC')
          : String(explicitLabel || opts.gameName).toUpperCase();
        P.commitState({ brackets: { game: targetId, gameLabel: badge } }, true);
        syncBracketsControlsFromState();
      }
      return false;
    }

    const curVsGame = String(st.vs?.game || '');
    const curResGame = String(st.results?.game || '');
    const curBkGame = String(st.brackets?.game || '');
    const curBkLabel = String(st.brackets?.gameLabel || '');

    const needVs = source !== 'vs' && (curVsGame !== targetId || ($('vs-game-select')?.value !== targetId));
    const needRes = source !== 'results' && (curResGame !== targetId || ($('res-game-select')?.value !== targetId));
    const needBk = opts.force || curBkGame !== targetId || curBkLabel !== '';

    if (!needVs && !needRes && !needBk) {
      syncBracketsControlsFromState();
      return false;
    }

    syncDepth++;
    try {
      // 1. Sync Scorebars + VS Splash (triggers panel-app.js native handleSharedGameChange: updates state.vs.game/pack, reloads roster, heals invalid P1/P2 chars)
      if (needVs) {
        const vsSel = $('vs-game-select');
        if (vsSel && hasValidOption(vsSel, targetId)) {
          vsSel.value = targetId;
          vsSel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      // 2. Sync Results (triggers panel-app.js native res-game-select handler: updates state.results.game/pack, reloads results roster, heals invalid Top 8 chars)
      if (needRes) {
        clearFilterIfNeeded($('res-game-select'), 'res-game-filter', targetId);
        const resSel = $('res-game-select');
        if (resSel && hasValidOption(resSel, targetId)) {
          resSel.value = targetId;
          resSel.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      // 3. Sync Brackets (updates brackets.game & clears stale gameLabel override so ticker badge derives cleanly from game)
      if (needBk) {
        const bkSel = $('bk-game-select');
        if (bkSel && hasValidOption(bkSel, targetId)) bkSel.value = targetId;
        const badgeInp = $('bk-game-badge');
        if (badgeInp) badgeInp.value = '';
        P.commitState({ brackets: { game: targetId, gameLabel: '' } }, true);
        syncBracketsControlsFromState();
      }

      if (!opts.silentToast && source === 'tournament') {
        const displayName = formatGameToastName(targetId, opts.gameName);
        P.toast?.(`🎮 ${tr('Game synced across all overlays')} → ${displayName}`);
      }
      return true;
    } finally {
      syncDepth--;
    }
  }

  function extractTournamentContext(payload, reqBody = {}) {
    if (!payload || typeof payload !== 'object') return null;
    const syncData = payload._tournamentSync?.data || payload.data || (payload.tournament ? payload : null);
    const syncMeta = payload._tournamentSync?.syncMeta || payload.syncMeta || null;
    const provider = String(syncData?.provider || syncMeta?.provider || payload.provider || reqBody.provider || '').toLowerCase();
    const slug = String(syncData?.tournament?.slug || syncMeta?.tournamentSlug || payload.tournament?.slug || '').toLowerCase();
    const eventId = String(syncData?.selectedEventId || syncMeta?.eventId || payload.selectedEventId || reqBody.eventId || '');
    const eventName = String(syncData?.selectedEventName || syncMeta?.eventName || payload.selectedEventName || '');
    const detectedGame = payload.detectedGame
      || syncData?.detectedGame
      || syncMeta?.detectedGame
      || null;

    if (!provider && !detectedGame) return null;

    // Respect isolated standby tabs: do not touch live overlays when connecting a secondary provider in standby!
    const isIsolated = Boolean(reqBody.isolated)
      || (payload._synced === false && payload._status?.activeLiveProvider && provider && payload._status.activeLiveProvider !== provider);

    const gameKeyPart = detectedGame ? `${detectedGame.id || ''}|${detectedGame.badge || detectedGame.name || ''}` : 'none';
    const eventKey = `${provider}:${slug}:${eventId}:${gameKeyPart}`;
    return {
      provider,
      slug,
      eventId,
      eventName,
      detectedGame,
      eventKey,
      isIsolated
    };
  }

  async function applyTournamentContext(ctx, opts = {}) {
    if (!ctx || ctx.isIsolated) return false;
    latestTournamentContext = ctx;

    const dg = ctx.detectedGame;
    if (!dg) {
      // Non-game event (e.g. "Free plays"): record key so we don't keep retrying, and leave overlays untouched
      lastSyncedEventKey = ctx.eventKey;
      return false;
    }
    if (!isAutoGameEnabled()) return false;

    const isBackground = Boolean(opts.background);
    const force = Boolean(opts.force);
    if (!force && ctx.eventKey === lastSyncedEventKey) {
      return false;
    }
    if (isBackground && !force && lastSyncedEventKey && ctx.eventKey === lastSyncedEventKey) {
      return false;
    }

    lastSyncedEventKey = ctx.eventKey;
    return syncAllModulesToGame(dg.id || '', {
      source: 'tournament',
      gameName: dg.name || '',
      gameLabel: dg.id ? '' : (dg.badge || dg.name || ''),
      silentToast: Boolean(opts.silentToast),
      force
    });
  }

  // Observe tournament API calls read-only (never alters payloads or breaks existing handlers)
  function installTournamentFetchObserver() {
    if (typeof window.fetch !== 'function' || window.__FGC_GAME_SYNC_FETCH__) return;
    const origFetch = window.fetch.bind(window);
    window.__FGC_GAME_SYNC_FETCH__ = true;

    window.fetch = async function wrappedFetch(input, init) {
      const response = await origFetch(input, init);
      try {
        const urlStr = typeof input === 'string' ? input : (input?.url || '');
        const method = String(init?.method || (typeof input === 'object' ? input?.method : '') || 'GET').toUpperCase();
        const isWatched = method === 'POST' && (
          urlStr.includes('/api/tournament/sync')
          || urlStr.includes('/api/tournament/connect')
          || urlStr.includes('/api/tournament/sets')
        );
        if (isWatched && response && response.ok) {
          let reqBody = {};
          if (typeof init?.body === 'string') {
            try { reqBody = JSON.parse(init.body); } catch {}
          }
          response.clone().json().then((data) => {
            if (!data || data.ok === false) return;
            const ctx = extractTournamentContext(data, reqBody);
            if (!ctx) return;
            const isBg = Boolean(reqBody.background);
            // Defer slightly so panel-app.js finishes updating its snapshot/demo state before syncing game
            const delayMs = urlStr.includes('/api/tournament/connect') && ctx.provider === 'demo' ? 80 : 30;
            setTimeout(() => {
              applyTournamentContext(ctx, {
                background: isBg,
                silentToast: isBg || (ctx.provider === 'demo' && urlStr.includes('/api/tournament/connect')),
                force: !isBg
              });
            }, delayMs);
          }).catch(() => {});
        }
      } catch {}
      return response;
    };
  }

  async function refreshAndSyncFromActiveTournament(force = true) {
    if (!isAutoGameEnabled()) return;
    if (latestTournamentContext && !latestTournamentContext.isIsolated && latestTournamentContext.detectedGame) {
      await applyTournamentContext(latestTournamentContext, { force, silentToast: false });
      return;
    }
    if (!P.isHttp) return;
    try {
      const res = await fetch('/api/tournament/sync', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const ctx = extractTournamentContext(data, {});
      if (ctx && ctx.detectedGame) {
        await applyTournamentContext(ctx, { force, silentToast: false });
      }
    } catch {}
  }

  function bindManualCrossSyncListeners() {
    // Scorebars & VS Splash game selectors -> sync Results + Brackets
    for (const id of VS_GAME_SELECT_IDS) {
      $(id)?.addEventListener('change', (e) => {
        if (syncDepth > 0) return;
        const g = e.target?.value;
        if (!g) return;
        setTimeout(() => {
          syncAllModulesToGame(g, { source: 'vs', silentToast: true });
        }, 0);
      });
    }

    // Results game selector -> sync Scorebars/VS + Brackets
    $('res-game-select')?.addEventListener('change', (e) => {
      if (syncDepth > 0) return;
      const g = e.target?.value;
      if (!g) return;
      setTimeout(() => {
        syncAllModulesToGame(g, { source: 'results', silentToast: true });
      }, 0);
    });

    // Results manual "Sync from VS" button -> also keep Brackets aligned
    $('btn-res-sync-game')?.addEventListener('click', () => {
      if (syncDepth > 0) return;
      setTimeout(() => {
        const g = P.getState?.()?.vs?.game || $('vs-game-select')?.value || '';
        if (g) syncAllModulesToGame(g, { source: 'vs', silentToast: true });
      }, 40);
    });

    // Brackets game selector -> sync Scorebars/VS + Results + Brackets
    $('bk-game-select')?.addEventListener('change', (e) => {
      if (syncDepth > 0) return;
      const g = e.target?.value;
      if (!g) return;
      syncAllModulesToGame(g, { source: 'brackets', silentToast: true, force: true }).then((changed) => {
        if (changed) {
          P.toast?.(`🎮 ${tr('Game synced across all overlays')} → ${formatGameToastName(g)}`);
        }
      });
    });

    // Brackets optional custom ticker game badge override
    $('bk-game-badge')?.addEventListener('input', (e) => {
      const val = String(e.target?.value || '').trim().slice(0, 24);
      clearTimeout(badgeDebounce);
      badgeDebounce = setTimeout(() => {
        P.commitState({ brackets: { gameLabel: val } }, false);
      }, 180);
    });
    $('bk-game-badge')?.addEventListener('change', (e) => {
      clearTimeout(badgeDebounce);
      const val = String(e.target?.value || '').trim().slice(0, 24);
      P.commitState({ brackets: { gameLabel: val } }, true);
    });

    // Auto-Sync Game toggle in Tournaments tab
    const chk = $('chk-trn-autogame');
    if (chk) {
      chk.checked = loadAutoGamePref();
      chk.addEventListener('change', () => {
        saveAutoGamePref(chk.checked);
        P.toast?.(chk.checked
          ? `🎮 ${tr('Auto-Sync Game enabled for tournament events')}`
          : `🎮 ${tr('Auto-Sync Game paused — manual game selection active')}`);
      });
    }

    // Explicit overlay apply buttons -> ensure synced tournament game is also aligned across all 4 overlays
    const applyBtns = ['btn-wf-apply-all', 'btn-global-apply-all', 'btn-bk-apply-all', 'btn-trn-to-results', 'btn-trn-make-live'];
    for (const btnId of applyBtns) {
      $(btnId)?.addEventListener('click', () => {
        if (!isAutoGameEnabled()) return;
        setTimeout(() => {
          refreshAndSyncFromActiveTournament(true);
        }, 160);
      });
    }
  }

  function installCatalogAndStateHooks() {
    const vsSel = $('vs-game-select');
    if (vsSel && typeof MutationObserver === 'function') {
      const mo = new MutationObserver(() => mirrorBracketsGameOptions());
      mo.observe(vsSel, { childList: true, subtree: true });
    }
    mirrorBracketsGameOptions();

    // Hook into renderUI() cleanly via existing FGC_DOCK_CFG.syncUI chain (zero edits to panel-app.js!)
    if (window.FGC_DOCK_CFG && typeof window.FGC_DOCK_CFG.syncUI === 'function' && !window.FGC_DOCK_CFG._gameSyncWrapped) {
      const prevSyncUI = window.FGC_DOCK_CFG.syncUI.bind(window.FGC_DOCK_CFG);
      window.FGC_DOCK_CFG.syncUI = () => {
        prevSyncUI();
        syncBracketsControlsFromState();
      };
      window.FGC_DOCK_CFG._gameSyncWrapped = true;
    }

    window.addEventListener('fgc-lang-change', syncBracketsControlsFromState);
  }

  async function primeExistingTournamentContext() {
    if (!P.isHttp) return;
    try {
      const res = await fetch('/api/tournament/sync', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const ctx = extractTournamentContext(data, {});
      if (ctx) {
        latestTournamentContext = ctx;
        // Record current eventKey without forcibly overriding user edits on cold page reload
        lastSyncedEventKey = ctx.eventKey;
      }
    } catch {}
  }

  function init() {
    if (initDone) return;
    initDone = true;
    installTournamentFetchObserver();
    installCatalogAndStateHooks();
    bindManualCrossSyncListeners();
    primeExistingTournamentContext();

    // Retry mirroring once catalog finishes initial async load
    setTimeout(mirrorBracketsGameOptions, 350);
    setTimeout(mirrorBracketsGameOptions, 1200);
  }

  window.FGC_GAME_SYNC = {
    syncAllModulesToGame,
    applyTournamentContext,
    getLatestTournamentContext: () => latestTournamentContext,
    syncUI: syncBracketsControlsFromState
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
