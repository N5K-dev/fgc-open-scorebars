// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Smart Design ↔ Character Pack Link Controller
 * Single source of truth across Scorebars Main, Support, VS Splash (Match Preview), Results & Brackets.
 *
 * Rules:
 *  - Default: autoSyncPackToDesign = true, packPinnedManually = false.
 *  - Selecting a game-specific Scorebar design automatically switches the active character pack
 *    to that game's preferredPackByGame (remembering last sub-pack or Custom Pack per game!)
 *    WITHOUT ever wiping player names, scores, or forcibly erasing non-matching character values.
 *  - Selecting a universal / FGC / Custom Overlay design (no explicit game) NEVER changes the active pack.
 *  - Manually selecting a DIFFERENT official game in the Game selector transitions to "Pinned manually",
 *    protecting the user's pack choice and showing a non-intrusive 1-click switch suggestion banner
 *    whenever a different game's Scorebar design is selected.
 *  - Selecting a Custom Pack or sub-pack for the active game saves it in preferredPackByGame without breaking link.
 *  - Zero npm dependencies · 100% offline & OBS CEF-safe (no prompt/confirm/alert).
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);

  const GAME_KEY_TO_ASSET_ID = Object.freeze({
    tekken8: 'tekken8',
    sf6: 'sf6',
    '2xko': 'riotpl',
    ffcotw: 'ffcotw',
    ssbu: 'ssbu',
    avatar: 'altfg',
    mk1: 'mk1',
    dbfz: 'dbfz',
    umvc3: 'umvc3',
    ggst: 'ggst'
  });

  const ASSET_ID_TO_DISPLAY = Object.freeze({
    tekken8: 'Tekken 8',
    sf6: 'Street Fighter 6',
    riotpl: '2XKO',
    ffcotw: 'Fatal Fury: City of the Wolves',
    ssbu: 'Super Smash Bros. Ultimate',
    altfg: 'Avatar Legends: The Fighting Game',
    mk1: 'Mortal Kombat 1',
    dbfz: 'Dragon Ball FighterZ',
    umvc3: 'Ultimate Marvel vs. Capcom 3',
    ggst: 'Guilty Gear -STRIVE-'
  });

  let dismissedSuggestKey = '';
  let internalSyncing = false;
  let initialReconcileDone = false;

  function isCustomPackId(id) {
    return /^custom_[a-z0-9_-]{1,64}$/i.test(String(id || '').trim());
  }

  function resolveDesignAssetGameId(themeOrId) {
    const id = typeof themeOrId === 'string' ? themeOrId : String(themeOrId?.id || '');
    if (!id || /^custom_ov_/i.test(id)) return null;
    const t = typeof themeOrId === 'object' && themeOrId
      ? themeOrId
      : (P.THEMES || []).find(x => x.id === id);
    if (!t) return null;
    const gm = P.getThemeGameMeta ? P.getThemeGameMeta(t) : null;
    if (!gm || !gm.gameKey || gm.gameKey === 'fgc') return null;
    return GAME_KEY_TO_ASSET_ID[gm.gameKey] || null;
  }

  function getGameDisplayName(gameId) {
    if (!gameId) return '';
    const sel = $('sb-quick-game') || $('vs-game-select');
    if (sel) {
      const opt = Array.from(sel.options || []).find(o => o.value === gameId && !o.disabled);
      if (opt && opt.textContent) {
        return opt.textContent.replace(/^★\s*/, '').replace(/\s*\(\d+\s*cached\)\s*$/i, '').trim();
      }
    }
    if (ASSET_ID_TO_DISPLAY[gameId]) return ASSET_ID_TO_DISPLAY[gameId];
    if (window.FGC_GAME_LABELS?.getDisplayName) {
      return window.FGC_GAME_LABELS.getDisplayName(gameId, gameId);
    }
    return gameId;
  }

  function isLinkedMode(st) {
    const vs = (st || P.getState?.() || {}).vs || {};
    return vs.autoSyncPackToDesign !== false && !vs.packPinnedManually;
  }

  function getPreferredForGame(st, assetGameId) {
    const vs = (st || P.getState?.() || {}).vs || {};
    const map = (vs.preferredPackByGame && typeof vs.preferredPackByGame === 'object') ? vs.preferredPackByGame : {};
    const entry = map[assetGameId];
    if (entry && typeof entry === 'object' && entry.game) {
      // Validate Custom Pack still exists in catalog (if catalog is loaded)
      if (isCustomPackId(entry.game)) {
        const cat = P.getGamesCatalog?.();
        const cps = Array.isArray(cat?.customPacks) ? cat.customPacks : null;
        if (cps && !cps.some(cp => cp.id === entry.game)) {
          return { game: assetGameId, pack: 'full' };
        }
        return { game: entry.game, pack: 'custom' };
      }
      return { game: entry.game, pack: entry.pack || 'full' };
    }
    return { game: assetGameId, pack: 'full' };
  }

  function hasOption(sel, value) {
    if (!sel || !value) return false;
    return Array.from(sel.options || []).some(o => o.value === value && !o.disabled);
  }

  async function applyLinkedGamePack(targetGame, targetPack, opts = {}) {
    if (!targetGame) return false;
    internalSyncing = true;
    try {
      const st = P.getState?.() || {};
      const vs = st.vs || {};
      const finalPack = isCustomPackId(targetGame)
        ? 'custom'
        : (P.syncPackSelectForGame ? P.syncPackSelectForGame(targetGame, targetPack || 'full') : (targetPack || 'full'));

      // Update all Scorebar / VS game selects silently
      for (const id of ['vs-game-select', 'vs-pc-game', 'vs-mu-game', 'sb-game-select', 'sb-quick-game']) {
        const el = $(id);
        if (el && hasOption(el, targetGame)) el.value = targetGame;
      }
      for (const id of ['vs-pack-select', 'vs-pc-pack', 'sb-pack-select', 'sb-quick-pack']) {
        const el = $(id);
        if (el && hasOption(el, finalPack)) el.value = finalPack;
      }

      const vsPatch = { game: targetGame, pack: finalPack };
      if (opts.relink) {
        vsPatch.autoSyncPackToDesign = true;
        vsPatch.packPinnedManually = false;
      }
      if (opts.rememberKey) {
        vsPatch.preferredPackByGame = {
          ...(vs.preferredPackByGame || {}),
          [opts.rememberKey]: { game: targetGame, pack: finalPack }
        };
      }

      // Also keep Results & Brackets game aligned cleanly (without wiping player names/scores!)
      const resPack = isCustomPackId(targetGame) ? 'custom' : (finalPack === 'full' ? 'full' : finalPack);
      const resSel = $('res-game-select');
      if (resSel && hasOption(resSel, targetGame)) resSel.value = targetGame;
      const bkSel = $('bk-game-select');
      if (bkSel && hasOption(bkSel, targetGame)) bkSel.value = targetGame;

      const fullPatch = {
        vs: vsPatch,
        results: { game: targetGame, pack: resPack },
        brackets: { game: isCustomPackId(targetGame) ? (opts.designGameId || st.brackets?.game || '') : targetGame }
      };
      P.commitState(fullPatch, true);

      // Load active roster (Scorebars Main + VS Splash Match Preview) + Results roster
      // Note: preserveCharacters = true — never overwrites player names/scores/selected characters!
      if (P.loadActiveRoster) {
        await P.loadActiveRoster(targetGame, finalPack, {
          preserveChars: true,
          fallbackGameId: opts.designGameId || targetGame
        });
      }
      if (P.loadResultsRoster) {
        P.loadResultsRoster(targetGame, resPack);
      }
      window.FGC_GAME_SYNC?.syncUI?.();

      if (!opts.silent) {
        const label = getGameDisplayName(targetGame);
        P.toast?.(`🔗 ${tr('Character pack linked')} → ${label}`);
      }
      syncUI();
      return true;
    } finally {
      internalSyncing = false;
    }
  }

  /**
   * Called whenever the user selects a Scorebar design (from #theme-grid or applyBuiltInTheme).
   */
  async function onDesignSelected(themeObj) {
    const designGameId = resolveDesignAssetGameId(themeObj);
    if (!designGameId) {
      // Universal / generic FGC / Custom Overlay design -> NEVER alter active pack!
      dismissedSuggestKey = '';
      syncUI();
      return;
    }

    const st = P.getState?.() || {};
    const curGame = String(st.vs?.game || 'tekken8');

    if (isLinkedMode(st)) {
      dismissedSuggestKey = '';
      const pref = getPreferredForGame(st, designGameId);
      if (curGame !== pref.game || String(st.vs?.pack || 'full') !== String(pref.pack || 'full')) {
        await applyLinkedGamePack(pref.game, pref.pack, {
          designGameId,
          silent: false
        });
      } else {
        // Same game already selected -> still make sure roster matches (never stuck on stale fallback!)
        if (P.getActiveRoster?.()?.game !== pref.game && P.loadActiveRoster) {
          await P.loadActiveRoster(pref.game, pref.pack, { preserveChars: true, fallbackGameId: designGameId });
        }
        syncUI();
      }
      return;
    }

    // Pinned manually -> NEVER overwrite user's pack; show non-intrusive 1-click suggestion if different game
    dismissedSuggestKey = '';
    syncUI();
  }

  /**
   * Called whenever the user manually changes a Game or Render Pack dropdown.
   */
  function onManualGameOrPackChanged(newGameId, newPackId) {
    if (internalSyncing || !newGameId) return;
    const st = P.getState?.() || {};
    const vs = st.vs || {};
    const designGameId = resolveDesignAssetGameId(st.theme);
    const chosenPack = isCustomPackId(newGameId) ? 'custom' : (newPackId || vs.pack || 'full');
    const prevMap = (vs.preferredPackByGame && typeof vs.preferredPackByGame === 'object') ? vs.preferredPackByGame : {};

    // Case 1: User picked a Custom Pack OR sub-pack for the CURRENT design's game -> remember it WITHOUT pinning!
    if (isCustomPackId(newGameId)) {
      const rememberKey = designGameId || (!isCustomPackId(vs.game) ? vs.game : '') || 'tekken8';
      const nextMap = { ...prevMap, [rememberKey]: { game: newGameId, pack: 'custom' } };
      P.commitState({ vs: { preferredPackByGame: nextMap } }, true);
      syncUI();
      return;
    }

    // Case 2: Same official game as current design (e.g. changing render art sub-pack like 'art' / 'vs_renders')
    if (designGameId && newGameId === designGameId) {
      const nextMap = { ...prevMap, [designGameId]: { game: newGameId, pack: chosenPack } };
      P.commitState({ vs: { preferredPackByGame: nextMap } }, true);
      syncUI();
      return;
    }

    // Case 3: Different official game than active design -> mark as Pinned manually!
    const nextMap = { ...prevMap, [newGameId]: { game: newGameId, pack: chosenPack } };
    const patchVs = { preferredPackByGame: nextMap };
    if (designGameId && newGameId !== designGameId) {
      patchVs.packPinnedManually = true;
      dismissedSuggestKey = `${st.theme}:${newGameId}`; // Don't immediately nag right after they intentionally pinned it
    }
    P.commitState({ vs: patchVs }, true);
    syncUI();
  }

  function toggleLinkState() {
    const st = P.getState?.() || {};
    const linked = isLinkedMode(st);
    const designGameId = resolveDesignAssetGameId(st.theme);
    if (linked) {
      // Switch to Pinned manually
      P.commitState({ vs: { autoSyncPackToDesign: false, packPinnedManually: true } }, true);
      dismissedSuggestKey = `${st.theme}:${st.vs?.game || ''}`;
      P.toast?.(`📌 ${tr('Character pack pinned manually')}`);
      syncUI();
    } else {
      // Re-link to active design!
      dismissedSuggestKey = '';
      if (designGameId) {
        const pref = getPreferredForGame(st, designGameId);
        applyLinkedGamePack(pref.game, pref.pack, { designGameId, relink: true, silent: false });
      } else {
        P.commitState({ vs: { autoSyncPackToDesign: true, packPinnedManually: false } }, true);
        P.toast?.(`🔗 ${tr('Linked to active design')}`);
        syncUI();
      }
    }
  }

  function syncUI() {
    const st = P.getState?.() || {};
    const vs = st.vs || {};
    const linked = isLinkedMode(st);
    const curGame = String(vs.game || 'tekken8');
    const designGameId = resolveDesignAssetGameId(st.theme);
    const roster = P.getActiveRoster?.() || {};

    // 1. Update status pill button (Linked vs Pinned)
    const btn = $('btn-sb-pack-link-state');
    if (btn) {
      btn.classList.toggle('is-linked', linked);
      btn.classList.toggle('is-pinned', !linked);
      btn.textContent = linked ? `🔗 ${tr('Linked to design')}` : `📌 ${tr('Pinned manually')}`;
      btn.title = linked
        ? tr('Auto-syncs character pack when you choose a game design. Click to pin manually.')
        : tr('Pack stays locked when switching designs. Click to link to active design again.');
    }

    // 2. Show/hide quick 1-click Download button when game has 0 cached renders offline
    const dlBtn = $('btn-sb-quick-dl');
    if (dlBtn) {
      const showDl = Boolean(P.isHttp)
        && !isCustomPackId(curGame)
        && roster.game === curGame
        && !roster.isCustomPack
        && Number(roster.cachedCount || 0) === 0;
      dlBtn.style.display = showDl ? '' : 'none';
    }

    // 3. Non-intrusive 1-click switch suggestion banner (ONLY when pinned & design belongs to a different game)
    const sugBar = $('sb-pack-suggest-bar');
    if (sugBar) {
      const pref = designGameId ? getPreferredForGame(st, designGameId) : null;
      const matchesDesign = !designGameId
        || curGame === designGameId
        || (pref && curGame === pref.game);
      const key = `${st.theme}:${curGame}`;
      const showSuggest = !linked && Boolean(designGameId) && !matchesDesign && dismissedSuggestKey !== key;
      sugBar.style.display = showSuggest ? 'flex' : 'none';
      if (showSuggest) {
        const nameEl = $('sb-pack-suggest-game');
        if (nameEl) nameEl.textContent = getGameDisplayName(designGameId);
      }
    }
  }

  /**
   * One-time startup check: if autoSyncPackToDesign is active (not pinned) and the loaded design
   * belongs to a specific game (e.g. Avatar Legends) while state.vs.game was still on legacy default tekken8,
   * automatically reconcile so Main, Support, Preview de Combate & Results immediately match!
   */
  async function reconcileOnCatalogReady() {
    if (initialReconcileDone) return;
    initialReconcileDone = true;
    const st = P.getState?.() || {};
    if (!isLinkedMode(st)) {
      syncUI();
      return;
    }
    const designGameId = resolveDesignAssetGameId(st.theme);
    if (!designGameId) {
      syncUI();
      return;
    }
    const pref = getPreferredForGame(st, designGameId);
    const curGame = String(st.vs?.game || 'tekken8');
    if (curGame !== pref.game) {
      await applyLinkedGamePack(pref.game, pref.pack, { designGameId, silent: true });
    } else {
      syncUI();
    }
  }

  function bindEvents() {
    $('btn-sb-pack-link-state')?.addEventListener('click', toggleLinkState);

    $('btn-sb-quick-dl')?.addEventListener('click', () => {
      P.triggerDownloadPack?.();
    });

    $('btn-sb-pack-suggest-switch')?.addEventListener('click', async () => {
      const st = P.getState?.() || {};
      const designGameId = resolveDesignAssetGameId(st.theme);
      if (!designGameId) return;
      const pref = getPreferredForGame(st, designGameId);
      dismissedSuggestKey = '';
      await applyLinkedGamePack(pref.game, pref.pack, { designGameId, relink: false, silent: false });
    });

    $('btn-sb-pack-suggest-relink')?.addEventListener('click', async () => {
      const st = P.getState?.() || {};
      const designGameId = resolveDesignAssetGameId(st.theme);
      if (!designGameId) return;
      const pref = getPreferredForGame(st, designGameId);
      dismissedSuggestKey = '';
      await applyLinkedGamePack(pref.game, pref.pack, { designGameId, relink: true, silent: false });
    });

    $('btn-sb-pack-suggest-dismiss')?.addEventListener('click', () => {
      const st = P.getState?.() || {};
      dismissedSuggestKey = `${st.theme}:${st.vs?.game || ''}`;
      syncUI();
    });

    // Observe language switches so badge text updates immediately
    window.addEventListener('fgc-lang-change', syncUI);
  }

  function init() {
    bindEvents();
    syncUI();
  }

  window.FGC_PACK_LINK = {
    resolveDesignAssetGameId,
    onDesignSelected,
    onManualGameOrPackChanged,
    reconcileOnCatalogReady,
    toggleLinkState,
    syncUI,
    isLinkedMode
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
