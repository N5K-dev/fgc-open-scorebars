// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Autonomous Brackets Presentation / Carousel Engine
 * Runs 100% autonomously inside brackets.html (OBS Browser Source) even when panel.html is closed.
 *
 * Capabilities:
 *  - Ordered looping playlist across Entrants, Pools, Standings, and Bracket views
 *  - Pool-by-pool rotation for Pools slides ('current' | 'all' | 'selected') with cache-first detail lookup
 *  - GPU auto-scroll end detection ('waitForScroll') for Entrants & Standings + mandatory safety max timeout
 *  - Smart silent skipping of empty/unavailable views + clean fallback when no slides have valid data
 *  - Zero-flicker / zero-timer-reset live data refresh during 15s background tournament auto-sync
 *  - Live API/SSE transport commands (play / pause / toggle / next / prev / jump) + RAM-only status heartbeat
 *  - Respects explicit URL ?mode=... pins (unless ?carousel=1 is explicitly set)
 * Zero external dependencies.
 */
(function initFgcBracketsCarousel(global) {
  'use strict';

  const VALID_VIEWS = new Set(['entrants', 'pools', 'standings', 'bracket']);
  const VALID_POOLS_MODES = new Set(['current', 'all', 'selected']);

  const VIEW_TO_ENGINE_MODE = {
    entrants: 'entrants',
    pools: 'pools-groups',
    standings: 'top16-table',
    bracket: 'top8-de'
  };

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function normalizeSlide(raw, idx = 0) {
    const s = (raw && typeof raw === 'object') ? raw : {};
    const view = VALID_VIEWS.has(String(s.view || '').toLowerCase())
      ? String(s.view).toLowerCase()
      : 'bracket';
    const base = {
      id: String(s.id || '').trim() || `slide-${idx + 1}`,
      enabled: s.enabled !== false,
      view,
      durationSec: clampNum(s.durationSec, 4, 120, 15)
    };
    if (view === 'entrants' || view === 'standings') {
      base.waitForScroll = s.waitForScroll !== false;
    } else if (view === 'pools') {
      const pm = String(s.poolsMode || 'current').toLowerCase();
      base.poolsMode = VALID_POOLS_MODES.has(pm) ? pm : 'current';
      base.poolDurationSec = clampNum(s.poolDurationSec ?? s.durationSec, 4, 120, 12);
      base.selectedPools = Array.isArray(s.selectedPools)
        ? [...new Set(s.selectedPools.map(x => String(x || '').trim()).filter(Boolean))]
        : [];
    }
    return base;
  }

  function normalizeCarousel(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { enabled: false, paused: false, transition: 'fade', transitionMs: 380, slides: [] };
    }
    return {
      enabled: Boolean(raw.enabled),
      paused: Boolean(raw.paused),
      transition: String(raw.transition || 'fade').toLowerCase() === 'none' ? 'none' : 'fade',
      transitionMs: clampNum(raw.transitionMs, 150, 800, 380),
      slides: Array.isArray(raw.slides) ? raw.slides.slice(0, 24).map((s, i) => normalizeSlide(s, i)) : []
    };
  }

  function hasValidTreeSets(tree) {
    if (!tree || typeof tree !== 'object') return false;
    const w = Array.isArray(tree.winnersRounds) ? tree.winnersRounds.reduce((acc, r) => acc + (r?.sets?.length || 0), 0) : 0;
    const l = Array.isArray(tree.losersRounds) ? tree.losersRounds.reduce((acc, r) => acc + (r?.sets?.length || 0), 0) : 0;
    const rr = Array.isArray(tree.rrRounds) ? tree.rrRounds.reduce((acc, r) => acc + (r?.sets?.length || 0), 0) : 0;
    return (w + l + rr) > 0;
  }

  function hasResolvedTop8Data(st) {
    const top8 = st?.top8 || {};
    const T8E = global.FGC_TOP8_ENGINE;
    const slots = T8E ? T8E.resolveAllBracketSlots(top8) : (top8.sourceSlots || {});
    for (const m of Object.values(slots || {})) {
      if (!m) continue;
      if (m.state === 'active' || m.state === 'complete') return true;
      const n1 = String(m.p1?.name || '').trim();
      const n2 = String(m.p2?.name || '').trim();
      if ((n1 && n1.toUpperCase() !== 'TBD') || (n2 && n2.toUpperCase() !== 'TBD')) return true;
    }
    return false;
  }

  function getSlidePools(slide, st) {
    const bk = st?.brackets || {};
    const allPools = Array.isArray(bk.pools) ? bk.pools.filter(Boolean) : [];
    if (!allPools.length) return [];
    const mode = slide?.poolsMode || 'current';
    if (mode === 'all') return allPools;
    if (mode === 'selected') {
      const sel = new Set((slide.selectedPools || []).map(String));
      if (!sel.size) return [];
      return allPools.filter(p => sel.has(String(p.id)));
    }
    return allPools;
  }

  function slideHasValidData(slide, st) {
    if (!slide || slide.enabled === false || !st) return false;
    const bk = st.brackets || {};
    if (slide.view === 'entrants') {
      const raw = Array.isArray(bk.entrants) ? bk.entrants : [];
      if (!raw.length) return false;
      if (global.FGC_BRACKETS_ENGINE?.filterAndSortEntrants) {
        const res = global.FGC_BRACKETS_ENGINE.filterAndSortEntrants(raw, bk);
        return (res?.list?.length || 0) > 0;
      }
      return true;
    }
    if (slide.view === 'pools') {
      const pools = Array.isArray(bk.pools) ? bk.pools : [];
      if (!pools.length) return false;
      if (slide.poolsMode === 'selected') {
        return getSlidePools(slide, st).length > 0;
      }
      return true;
    }
    if (slide.view === 'standings') {
      return Array.isArray(bk.top16Rows) && bk.top16Rows.length > 0;
    }
    if (slide.view === 'bracket') {
      return hasValidTreeSets(bk.bracketTree) || hasResolvedTop8Data(st);
    }
    return false;
  }

  function deriveSlideTitle(bk, view, poolObj) {
    const rawTitle = String(bk?.title || '').trim();
    if (!rawTitle) return '';
    const suffixRe = /\s*[—–-]\s*(TOP\s*\d{1,3}(?:\s*\(DEMO\))?|POOLS?|POOL\s+[A-Z0-9 _-]+|STANDINGS|ROSTER|TOURNAMENT\s+ROSTER)\s*$/i;
    if (!suffixRe.test(rawTitle)) return rawTitle;
    const base = rawTitle.replace(suffixRe, '').trim();
    if (!base) return rawTitle;
    if (view === 'entrants') return `${base} — ROSTER`;
    if (view === 'standings') return `${base} — STANDINGS`;
    if (view === 'pools') {
      return poolObj?.name ? `${base} — ${String(poolObj.name).toUpperCase()}` : `${base} — POOLS`;
    }
    const dispCut = global.FGC_BRACKETS_ENGINE?.resolveDisplayCutNum
      ? global.FGC_BRACKETS_ENGINE.resolveDisplayCutNum(bk)
      : (Number(bk.bracketCut || 8) || 8);
    return `${base} — TOP ${dispCut}`;
  }

  function buildCarouselConfigSignature(car) {
    return JSON.stringify({
      enabled: car.enabled,
      transition: car.transition,
      transitionMs: car.transitionMs,
      slides: car.slides
    });
  }

  function computePoolsSignature(st) {
    const bk = st?.brackets || {};
    const pools = Array.isArray(bk.pools) ? bk.pools : [];
    return JSON.stringify({
      origin: bk.dataOrigin || '',
      slug: bk.linkedTournamentSlug || '',
      ev: bk.linkedEventId || '',
      pools: pools.map(p => ({
        id: p.id,
        name: p.name,
        st: p.status,
        n: Array.isArray(p.players) ? p.players.length : 0,
        wl: Array.isArray(p.players) ? p.players.map(x => `${x.name}:${x.wins}-${x.losses}:${x.status}`).join(',') : ''
      })),
      ptId: bk.poolTreePoolId || '',
      ptSets: bk.poolTreeData?.totalSets || 0
    });
  }

  function computeVisualsSignature(st) {
    const bk = st?.brackets || {};
    return JSON.stringify({
      visible: bk.visible !== false,
      design: bk.design || '',
      title: bk.title || '',
      subtitle: bk.subtitle || '',
      badgeText: bk.badgeText || '',
      logoUrl: bk.logoUrl || '',
      logoSource: bk.logoSource || '',
      logoScale: bk.logoScale ?? 100,
      showLogo: bk.showLogo !== false,
      showFlags: bk.showFlags !== false,
      showIso: bk.showIso !== false,
      showSeeds: bk.showSeeds !== false,
      showSponsor: bk.showSponsor !== false,
      showOrigin: bk.showOrigin !== false,
      showTicker: bk.showTicker !== false,
      tickerText: bk.tickerText || '',
      bgMode: bk.bgMode || 'theme',
      bgColor1: bk.bgColor1 || '',
      bgColor2: bk.bgColor2 || '',
      customColors: bk.customColors || false,
      frameColor: bk.frameColor || '',
      accentColor: bk.accentColor || '',
      accentColor2: bk.accentColor2 || '',
      textColor: bk.textColor || '',
      headBg: bk.headBg || '',
      headText: bk.headText || '',
      cellBg: bk.cellBg || '',
      cellText: bk.cellText || '',
      isoBg: bk.isoBg || '',
      isoText: bk.isoText || '',
      scoreBg: bk.scoreBg || '',
      scoreText: bk.scoreText || '',
      winAccent: bk.winAccent || '',
      wireColor: bk.wireColor || '',
      headerStyle: bk.headerStyle || 'theme',
      cellStyle: bk.cellStyle || 'theme',
      connectorStyle: bk.connectorStyle || 'theme',
      wireWidth: bk.connectorThickness ?? bk.wireWidth ?? 2.5,
      cellRadius: bk.cellRadius ?? 6,
      fontDisplay: bk.fontDisplay || 'theme',
      fontBody: bk.fontBody || 'theme',
      fontScale: bk.fontScale ?? 100,
      pattern: bk.pattern || 'theme',
      patternDir: bk.patternDir || 'diag-dr',
      patternSpeed: bk.patternSpeed ?? 35,
      patternOpacity: bk.patternOpacity ?? -1,
      patternScale: bk.patternScale ?? 100,
      introNonce: bk.introNonce || 0,
      bkGame: bk.game || '',
      bkGameLabel: bk.gameLabel || '',
      vsGame: st?.vs?.game || '',
      resGame: st?.results?.game || '',
      resTitle: st?.results?.title || '',
      resLogo: st?.results?.logoUrl || '',
      vsLogo: st?.vs?.logoUrl || '',
      tournament: st?.tournament || '',
      flagSponsorAlt: Boolean(st?.style?.flagSponsorAlternate),
      flagSponsorInt: Number(st?.style?.flagSponsorIntervalSec || 5),
      flagSponsorTr: String(st?.style?.flagSponsorTransition || 'fade')
    });
  }

  function computeActiveViewDataSignature(st, slide, poolObj, poolDetail) {
    const bk = st?.brackets || {};
    const vis = computeVisualsSignature(st);
    if (!slide) return vis;
    if (slide.view === 'entrants') {
      return vis + '|ent|' + JSON.stringify({
        entrants: bk.entrants || [],
        entrantsCount: bk.entrantsCount || 0,
        cols: bk.rosterColumns,
        sort: bk.rosterSort,
        fp: bk.rosterFilterPool,
        fs: bk.rosterFilterStatus,
        q: bk.rosterSearch,
        sm: bk.rosterScrollMode,
        sp: bk.rosterScrollSpeed,
        ps: bk.rosterScrollPauseStart,
        pe: bk.rosterScrollPauseEnd,
        paused: bk.rosterScrollPaused,
        sPool: bk.rosterShowPool,
        sSt: bk.rosterShowStatus,
        sSeed: bk.rosterShowSeed,
        sPl: bk.rosterShowPlacement,
        cmp: bk.rosterCompact,
        lc: bk.lifecycleState
      });
    }
    if (slide.view === 'standings') {
      return vis + '|st|' + JSON.stringify({
        rows: bk.top16Rows || [],
        cut: bk.standingsCut,
        page: bk.standingsPage,
        layout: bk.standingsLayout,
        status: bk.standingsStatus,
        lc: bk.lifecycleState
      });
    }
    if (slide.view === 'pools') {
      return vis + '|pl|' + JSON.stringify({
        poolsMode: slide.poolsMode,
        poolId: poolObj?.id || bk.poolTreePoolId || '',
        poolView: bk.poolView,
        poolsPage: bk.poolsPage,
        poolsPerPage: bk.poolsPerPage,
        bracketSide: bk.bracketSide,
        pools: bk.pools || [],
        poolTreeData: poolDetail?.poolTreeData || (slide.poolsMode === 'current' ? bk.poolTreeData : null),
        poolTreeSlots: bk.poolTreeSlots || null
      });
    }
    // bracket
    return vis + '|bk|' + JSON.stringify({
      cut: bk.bracketCut,
      full: bk.bracketFullCount,
      side: bk.bracketSide,
      zoom: bk.bracketZoom,
      sx: bk.bracketScrollX,
      sy: bk.bracketScrollY,
      gfReset: bk.showGfReset,
      phase: bk.bracketPhaseName,
      notice: bk.bracketNotice,
      lc: bk.lifecycleState,
      tree: bk.bracketTree || null,
      top8Slots: st?.top8?.sourceSlots || null,
      top8Overrides: st?.top8?.manualOverrides || null,
      top8Reset: st?.top8?.showGfReset || ''
    });
  }

  function createController(opts = {}) {
    const isPreview = Boolean(opts.isPreview);
    const isExport = Boolean(opts.isExport);
    const hasForcedMode = Boolean(opts.hasForcedMode);
    const isHttp = Boolean(opts.isHttp);
    const renderView = typeof opts.renderView === 'function' ? opts.renderView : () => {};
    const setScrollPaused = typeof opts.setScrollPaused === 'function' ? opts.setScrollPaused : () => {};
    const onPreviewStatus = typeof opts.onPreviewStatus === 'function' ? opts.onPreviewStatus : null;

    let latestState = null;
    let carouselCfg = normalizeCarousel(null);
    let lastConfigSig = '';
    let lastPoolsSig = '';
    let lastRenderedSig = '';
    let lastCmdId = 0;

    let isRunning = false;
    let isPaused = false;
    let fallbackEmpty = false;
    let activeSlideId = '';
    let activeSlideIdx = 0;
    let activePoolIdx = 0;
    let activePoolId = '';
    let activePoolName = '';
    let activeTotalPools = 0;
    let activePlayableCount = 0;
    let activeView = '';

    let slideTimer = null;
    let safetyTimer = null;
    let timerEndAt = 0;
    let safetyEndAt = 0;
    let pausedRemainingMs = 0;
    let pausedSafetyRemainingMs = 0;
    let waitingForScroll = false;
    let scrollCompletedWhilePaused = false;
    let transitionCount = 0;
    let silentRefreshCount = 0;
    let stepEpoch = 0;   // Increments ONLY on real slide/pool/config transitions (NEVER on silent data refreshes!)
    let fetchSeq = 0;    // Cancels stale async pool-detail fetches without invalidating active scroll callbacks!
    let mirroringExternal = false;
    let pendingExternalStatus = null;

    // Cache pool detail payloads by poolId (invalidated whenever pools data signature changes)
    const poolDetailCache = new Map();
    const poolDetailInFlight = new Map();

    function clearTimers() {
      clearTimeout(slideTimer);
      slideTimer = null;
      clearTimeout(safetyTimer);
      safetyTimer = null;
      timerEndAt = 0;
      safetyEndAt = 0;
    }

    function getPlayableSlides(car, st) {
      return (car?.slides || []).filter(s => slideHasValidData(s, st));
    }

    function getSnapshot() {
      const now = performance.now();
      return {
        active: isRunning,
        enabled: Boolean(carouselCfg.enabled),
        paused: Boolean(isPaused),
        fallbackEmpty: Boolean(fallbackEmpty),
        slideId: activeSlideId,
        slideIndex: isRunning ? activeSlideIdx : -1,
        totalSlides: isRunning ? activePlayableCount : 0,
        view: isRunning ? activeView : (latestState?.brackets?.mode || ''),
        poolId: isRunning ? activePoolId : '',
        poolName: isRunning ? activePoolName : '',
        poolIndex: isRunning && activeTotalPools > 0 ? activePoolIdx : -1,
        totalPools: isRunning ? activeTotalPools : 0,
        waitingForScroll: Boolean(waitingForScroll),
        remainingMs: isRunning
          ? (isPaused ? Math.round(pausedRemainingMs) : (timerEndAt > now ? Math.round(timerEndAt - now) : 0))
          : 0,
        transitionCount,
        silentRefreshCount
      };
    }

    let lastStatusSentSig = '';
    function reportStatus(force = false) {
      if (isExport || hasForcedMode) return;
      const snap = getSnapshot();
      const sig = JSON.stringify({
        active: snap.active,
        enabled: snap.enabled,
        paused: snap.paused,
        fallbackEmpty: snap.fallbackEmpty,
        slideId: snap.slideId,
        slideIndex: snap.slideIndex,
        totalSlides: snap.totalSlides,
        view: snap.view,
        poolId: snap.poolId,
        poolName: snap.poolName,
        poolIndex: snap.poolIndex,
        totalPools: snap.totalPools,
        waitingForScroll: snap.waitingForScroll
      });
      if (!force && sig === lastStatusSentSig) return;
      lastStatusSentSig = sig;
      if (isPreview) {
        if (onPreviewStatus && !mirroringExternal) {
          try { onPreviewStatus(snap); } catch {}
        }
        return;
      }
      if (!isHttp) return;
      fetch('/api/brackets/carousel/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: sig
      }).catch(() => {});
    }

    function fetchPoolDetail(poolId) {
      const pid = String(poolId || '').trim();
      if (!pid) return Promise.resolve(null);
      if (poolDetailCache.has(pid)) return Promise.resolve(poolDetailCache.get(pid));

      // Fast path: already present on live state.brackets
      const bk = latestState?.brackets || {};
      if (String(bk.poolTreePoolId || '') === pid && bk.poolTreeData && hasValidTreeSets(bk.poolTreeData)) {
        const entry = {
          poolId: pid,
          poolTreeTitle: bk.poolTreeTitle || '',
          poolTreeData: bk.poolTreeData
        };
        poolDetailCache.set(pid, entry);
        return Promise.resolve(entry);
      }

      if (!isHttp) return Promise.resolve(null);
      if (poolDetailInFlight.has(pid)) return poolDetailInFlight.get(pid);

      const prom = fetch(`/api/brackets/pool-detail?poolId=${encodeURIComponent(pid)}`, { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          poolDetailInFlight.delete(pid);
          if (data && data.ok) {
            const entry = {
              poolId: pid,
              poolTreeTitle: data.poolTreeTitle || '',
              poolTreeData: data.poolTreeData || null
            };
            poolDetailCache.set(pid, entry);
            return entry;
          }
          return null;
        })
        .catch(() => {
          poolDetailInFlight.delete(pid);
          return null;
        });
      poolDetailInFlight.set(pid, prom);
      return prom;
    }

    function buildEffectiveSlideState(st, slide, poolObj, poolDetail, poolIdx, totalPools) {
      const bk = st.brackets || {};
      const engineMode = VIEW_TO_ENGINE_MODE[slide.view] || 'top8-de';
      const nextBk = {
        ...bk,
        mode: engineMode,
        title: deriveSlideTitle(bk, slide.view, poolObj)
      };

      if (slide.view === 'pools' && (slide.poolsMode === 'all' || slide.poolsMode === 'selected') && poolObj) {
        const hasTree = Boolean(poolDetail?.poolTreeData && hasValidTreeSets(poolDetail.poolTreeData));
        const pName = String(poolObj.name || `POOL ${poolIdx + 1}`).trim();
        const pSub = String(poolObj.subtitle || '').trim();
        if (hasTree) {
          nextBk.poolView = 'detail';
          nextBk.poolTreePoolId = String(poolObj.id);
          nextBk.poolTreeTitle = poolDetail.poolTreeTitle || (pSub ? `${pName} — ${pSub}` : pName);
          nextBk.poolTreeData = poolDetail.poolTreeData;
        } else {
          // Graceful spotlight fallback for manual/lazy pools without match trees
          nextBk.poolView = 'overview';
          nextBk.pools = [poolObj];
          nextBk.poolsPage = 0;
          nextBk.poolsPerPage = 1;
        }
        if (!String(bk.badgeText || '').trim()) {
          nextBk._carouselAutoBadge = totalPools > 1
            ? `${pName.toUpperCase()} · ${poolIdx + 1}/${totalPools}`
            : pName.toUpperCase();
        }
      } else {
        delete nextBk._carouselAutoBadge;
      }

      return {
        ...st,
        brackets: nextBk
      };
    }

    function canRotateBeyondCurrent(playable, slide, totalPools) {
      if (playable.length > 1) return true;
      if (slide?.view === 'pools' && (slide.poolsMode === 'all' || slide.poolsMode === 'selected') && totalPools > 1) {
        return true;
      }
      return false;
    }

    function getStepDurationMs(slide) {
      if (slide.view === 'pools' && (slide.poolsMode === 'all' || slide.poolsMode === 'selected')) {
        return clampNum(slide.poolDurationSec ?? slide.durationSec, 4, 120, 12) * 1000;
      }
      return clampNum(slide.durationSec, 4, 120, 15) * 1000;
    }

    function armFixedTimer(ms) {
      clearTimeout(slideTimer);
      slideTimer = null;
      const dur = Math.max(400, Number(ms) || 15000);
      if (isPaused) {
        pausedRemainingMs = dur;
        timerEndAt = 0;
        return;
      }
      timerEndAt = performance.now() + dur;
      slideTimer = setTimeout(() => {
        slideTimer = null;
        timerEndAt = 0;
        if (!isRunning || isPaused) return;
        advanceStep(1, true);
      }, dur);
    }

    function armSafetyTimer(ms) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
      const dur = Math.max(4000, Math.min(180000, Number(ms) || 45000));
      if (isPaused) {
        pausedSafetyRemainingMs = dur;
        safetyEndAt = 0;
        return;
      }
      safetyEndAt = performance.now() + dur;
      safetyTimer = setTimeout(() => {
        safetyTimer = null;
        safetyEndAt = 0;
        if (!isRunning || isPaused) return;
        waitingForScroll = false;
        advanceStep(1, true);
      }, dur);
    }

    function handleScrollMeasured(slide, info, fromSilentRefresh = false) {
      if (!isRunning || !slide || slide.id !== activeSlideId) return;
      if (isPreview && mirroringExternal) return;
      const wantsWait = Boolean((slide.view === 'entrants' || slide.view === 'standings') && slide.waitForScroll !== false);
      if (!wantsWait) return;

      const playable = getPlayableSlides(carouselCfg, latestState);
      if (!canRotateBeyondCurrent(playable, slide, activeTotalPools)) {
        waitingForScroll = false;
        clearTimers();
        reportStatus();
        return;
      }

      const hasOverflowScroll = Boolean(info && info.active && Number(info.maxY || 0) > 4);

      if (fromSilentRefresh) {
        if (waitingForScroll && !hasOverflowScroll) {
          // Content shrank or no longer overflows after live refresh -> never stall! Fall back to fixed timer.
          waitingForScroll = false;
          clearTimeout(safetyTimer);
          safetyTimer = null;
          safetyEndAt = 0;
          if (!slideTimer && !isPaused) armFixedTimer(getStepDurationMs(slide));
          reportStatus();
        } else if (!waitingForScroll && hasOverflowScroll) {
          // Newly registered entrants caused overflow -> wait cleanly for scroll end + safety cap!
          clearTimeout(slideTimer);
          slideTimer = null;
          timerEndAt = 0;
          waitingForScroll = true;
          scrollCompletedWhilePaused = false;
          const speedPx = Math.max(12, Number(info.speedPx || 42));
          const startPauseMs = Math.max(0, Number(info.startPauseMs ?? 2500));
          const endPauseMs = Math.max(2000, Number(info.endPauseMs ?? 2500));
          const expectedMs = startPauseMs + (Number(info.maxY) / speedPx) * 1000 + endPauseMs;
          const baseDurMs = getStepDurationMs(slide);
          const safetyMs = Math.max(baseDurMs, Math.min(90000, Math.ceil(expectedMs + 10000)));
          armSafetyTimer(safetyMs);
          reportStatus();
        } else if (waitingForScroll && hasOverflowScroll && !safetyTimer && !isPaused) {
          const speedPx = Math.max(12, Number(info.speedPx || 42));
          const expectedMs = (Number(info.maxY) / speedPx) * 1000 + 6000;
          armSafetyTimer(Math.max(getStepDurationMs(slide), Math.min(90000, Math.ceil(expectedMs + 10000))));
        }
        return;
      }

      if (hasOverflowScroll) {
        // Active overflow scroll: cancel short duration timer and wait for scroll end + safety timeout!
        clearTimeout(slideTimer);
        slideTimer = null;
        timerEndAt = 0;
        waitingForScroll = true;
        scrollCompletedWhilePaused = false;
        const speedPx = Math.max(12, Number(info.speedPx || 42));
        const startPauseMs = Math.max(0, Number(info.startPauseMs ?? 2500));
        const endPauseMs = Math.max(2000, Number(info.endPauseMs ?? 2500));
        const expectedMs = startPauseMs + (Number(info.maxY) / speedPx) * 1000 + endPauseMs;
        const baseDurMs = getStepDurationMs(slide);
        const safetyMs = Math.max(baseDurMs, Math.min(90000, Math.ceil(expectedMs + 10000)));
        armSafetyTimer(safetyMs);
        reportStatus();
      } else {
        // Fits on screen without overflow (or scroll is static/paused): fall back cleanly to fixed durationSec!
        waitingForScroll = false;
        clearTimeout(safetyTimer);
        safetyTimer = null;
        safetyEndAt = 0;
        if (!slideTimer && !isPaused) {
          armFixedTimer(getStepDurationMs(slide));
        } else if (isPaused && pausedRemainingMs <= 0) {
          pausedRemainingMs = getStepDurationMs(slide);
        }
        reportStatus();
      }
    }

    function handleScrollCycleComplete(slide) {
      if (!isRunning || !slide || slide.id !== activeSlideId) return;
      if (isPreview && mirroringExternal) return;
      if (!waitingForScroll) return;
      if (isPaused) {
        scrollCompletedWhilePaused = true;
        return;
      }
      waitingForScroll = false;
      clearTimers();
      advanceStep(1, true);
    }

    async function showCurrentStep({ useFade = false, isSilentRefresh = false, keepTimer = false } = {}) {
      if (!latestState) return;
      const playable = getPlayableSlides(carouselCfg, latestState);
      if (!playable.length) {
        stopToFallbackEmpty();
        return;
      }

      if (activeSlideIdx < 0 || activeSlideIdx >= playable.length) activeSlideIdx = 0;
      const slide = playable[activeSlideIdx];
      activeSlideId = slide.id;
      activePlayableCount = playable.length;
      activeView = slide.view;

      const myFetchSeq = ++fetchSeq;
      let poolObj = null;
      let poolDetail = null;
      let targetPools = [];

      if (slide.view === 'pools' && (slide.poolsMode === 'all' || slide.poolsMode === 'selected')) {
        targetPools = getSlidePools(slide, latestState);
        activeTotalPools = targetPools.length;
        if (activePoolIdx < 0 || activePoolIdx >= targetPools.length) activePoolIdx = 0;
        poolObj = targetPools[activePoolIdx] || null;
        activePoolId = poolObj ? String(poolObj.id) : '';
        activePoolName = poolObj ? String(poolObj.name || `Pool ${activePoolIdx + 1}`) : '';

        if (poolObj) {
          poolDetail = await fetchPoolDetail(poolObj.id);
          if (myFetchSeq !== fetchSeq || !isRunning) return;
          // Prefetch next pool silently so pool-to-pool transition is instant
          if (targetPools.length > 1) {
            const nextPool = targetPools[(activePoolIdx + 1) % targetPools.length];
            if (nextPool && nextPool.id !== poolObj.id) {
              fetchPoolDetail(nextPool.id);
            }
          }
        }
      } else {
        activeTotalPools = 0;
        activePoolIdx = 0;
        activePoolId = '';
        activePoolName = '';
      }

      const dataSig = computeActiveViewDataSignature(latestState, slide, poolObj, poolDetail);
      if (isSilentRefresh && dataSig === lastRenderedSig) {
        // Nothing visible in the active slide changed (e.g. Scorebar click or identical 15s auto-sync)
        // Return cleanly WITHOUT bumping stepEpoch so active scroll/timer callbacks stay 100% alive!
        return;
      }
      lastRenderedSig = dataSig;

      // Only advance stepEpoch on real step changes (never on silent background data refreshes!)
      if (!keepTimer) stepEpoch++;
      const myStepEpoch = stepEpoch;

      const effState = buildEffectiveSlideState(latestState, slide, poolObj, poolDetail, activePoolIdx, activeTotalPools);
      const rotatable = canRotateBeyondCurrent(playable, slide, activeTotalPools);
      const wantsWaitScroll = rotatable && !(isPreview && mirroringExternal)
        && Boolean((slide.view === 'entrants' || slide.view === 'standings') && slide.waitForScroll !== false);

      if (!keepTimer) {
        clearTimers();
        waitingForScroll = false;
        scrollCompletedWhilePaused = false;
        pausedRemainingMs = 0;
        pausedSafetyRemainingMs = 0;
        if (rotatable && !(isPreview && mirroringExternal)) {
          armFixedTimer(getStepDurationMs(slide));
        }
      }

      if (isSilentRefresh) silentRefreshCount++;
      else transitionCount++;

      const shouldFade = Boolean(useFade && !isSilentRefresh && carouselCfg.transition === 'fade');
      renderView(effState, {
        isCarousel: true,
        isPreviewCarousel: isPreview,
        isSilentRefresh: Boolean(isSilentRefresh),
        useFade: shouldFade,
        transitionMs: carouselCfg.transitionMs,
        waitForScroll: wantsWaitScroll,
        paused: isPaused,
        onScrollMeasured: (info) => {
          if (myStepEpoch === stepEpoch) handleScrollMeasured(slide, info, Boolean(keepTimer));
        },
        onScrollCycleComplete: () => {
          if (myStepEpoch === stepEpoch) handleScrollCycleComplete(slide);
        },
        slideMeta: {
          slide,
          slideIndex: activeSlideIdx,
          totalSlides: playable.length,
          pool: poolObj,
          poolIndex: activePoolIdx,
          totalPools: activeTotalPools
        }
      });

      reportStatus();
    }

    function advanceStep(delta = 1, useFade = true) {
      if (!isRunning || !latestState) return;
      const playable = getPlayableSlides(carouselCfg, latestState);
      if (!playable.length) {
        stopToFallbackEmpty();
        return;
      }

      const curSlide = playable[activeSlideIdx] || playable[0];
      const isMultiPool = curSlide.view === 'pools' && (curSlide.poolsMode === 'all' || curSlide.poolsMode === 'selected');
      const curPools = isMultiPool ? getSlidePools(curSlide, latestState) : [];

      if (delta > 0) {
        if (isMultiPool && curPools.length > 1 && activePoolIdx + 1 < curPools.length) {
          activePoolIdx++;
          showCurrentStep({ useFade, isSilentRefresh: false, keepTimer: false });
          return;
        }
        if (playable.length === 1) {
          if (isMultiPool && curPools.length > 1) {
            activePoolIdx = 0;
            showCurrentStep({ useFade, isSilentRefresh: false, keepTimer: false });
          }
          return;
        }
        activeSlideIdx = (activeSlideIdx + 1) % playable.length;
        activePoolIdx = 0;
        showCurrentStep({ useFade, isSilentRefresh: false, keepTimer: false });
      } else {
        if (isMultiPool && curPools.length > 1 && activePoolIdx > 0) {
          activePoolIdx--;
          showCurrentStep({ useFade, isSilentRefresh: false, keepTimer: false });
          return;
        }
        if (playable.length === 1) {
          if (isMultiPool && curPools.length > 1) {
            activePoolIdx = curPools.length - 1;
            showCurrentStep({ useFade, isSilentRefresh: false, keepTimer: false });
          }
          return;
        }
        activeSlideIdx = (activeSlideIdx - 1 + playable.length) % playable.length;
        const prevSlide = playable[activeSlideIdx];
        if (prevSlide.view === 'pools' && (prevSlide.poolsMode === 'all' || prevSlide.poolsMode === 'selected')) {
          const prevPools = getSlidePools(prevSlide, latestState);
          activePoolIdx = Math.max(0, prevPools.length - 1);
        } else {
          activePoolIdx = 0;
        }
        showCurrentStep({ useFade, isSilentRefresh: false, keepTimer: false });
      }
    }

    function jumpToSlide(targetIdOrIndex, poolIdOpt = '') {
      if (!latestState) return false;
      const playable = getPlayableSlides(carouselCfg, latestState);
      if (!playable.length) return false;
      let foundIdx = -1;
      if (typeof targetIdOrIndex === 'string' && targetIdOrIndex.trim()) {
        foundIdx = playable.findIndex(s => s.id === targetIdOrIndex.trim());
      }
      if (foundIdx < 0 && Number.isInteger(Number(targetIdOrIndex))) {
        const idx = Number(targetIdOrIndex);
        if (idx >= 0 && idx < playable.length) foundIdx = idx;
      }
      if (foundIdx < 0) return false;

      if (!isRunning && carouselCfg.enabled) {
        isRunning = true;
        fallbackEmpty = false;
      }
      if (!isRunning) return false;

      activeSlideIdx = foundIdx;
      const targetSlide = playable[foundIdx];
      activePoolIdx = 0;
      if (poolIdOpt && targetSlide.view === 'pools') {
        const pools = getSlidePools(targetSlide, latestState);
        const pIdx = pools.findIndex(p => String(p.id) === String(poolIdOpt));
        if (pIdx >= 0) activePoolIdx = pIdx;
      }
      showCurrentStep({ useFade: true, isSilentRefresh: false, keepTimer: false });
      return true;
    }

    function applyPausedState(nextPaused) {
      const wantPaused = Boolean(nextPaused);
      if (isPaused === wantPaused) return;
      isPaused = wantPaused;
      if (!isRunning) {
        reportStatus();
        return;
      }

      if (isPaused) {
        const now = performance.now();
        if (timerEndAt > now) pausedRemainingMs = Math.max(400, timerEndAt - now);
        if (safetyEndAt > now) pausedSafetyRemainingMs = Math.max(2000, safetyEndAt - now);
        clearTimers();
        setScrollPaused(true);
      } else {
        setScrollPaused(false);
        if (waitingForScroll) {
          if (scrollCompletedWhilePaused) {
            scrollCompletedWhilePaused = false;
            waitingForScroll = false;
            advanceStep(1, true);
            return;
          }
          armSafetyTimer(pausedSafetyRemainingMs > 0 ? pausedSafetyRemainingMs : 30000);
          pausedSafetyRemainingMs = 0;
        } else {
          const playable = getPlayableSlides(carouselCfg, latestState);
          const curSlide = playable[activeSlideIdx];
          if (curSlide && canRotateBeyondCurrent(playable, curSlide, activeTotalPools)) {
            armFixedTimer(pausedRemainingMs > 0 ? pausedRemainingMs : getStepDurationMs(curSlide));
            pausedRemainingMs = 0;
          }
        }
      }
      reportStatus(true);
    }

    function stopToFallbackEmpty() {
      stepEpoch++;
      fetchSeq++;
      clearTimers();
      isRunning = false;
      fallbackEmpty = Boolean(carouselCfg.enabled);
      waitingForScroll = false;
      scrollCompletedWhilePaused = false;
      activeSlideId = '';
      activeSlideIdx = 0;
      activePoolIdx = 0;
      activePoolId = '';
      activePoolName = '';
      activeTotalPools = 0;
      activePlayableCount = 0;
      activeView = '';
      lastRenderedSig = '';
      reportStatus(true);
      if (latestState) {
        renderView(latestState, {
          isCarousel: false,
          isSilentRefresh: false,
          useFade: false,
          transitionMs: 0,
          waitForScroll: false,
          paused: false
        });
      }
    }

    function onState(rawState) {
      if (!rawState) return;
      const hadPrevState = Boolean(latestState);
      latestState = rawState;

      // Respect Export, explicit ?mode=... URL pins, and Panel manual Preview Drafts cleanly
      if (isExport || hasForcedMode || (isPreview && rawState._isPreviewDraft)) {
        if (isRunning) {
          stepEpoch++;
          fetchSeq++;
          clearTimers();
          isRunning = false;
          mirroringExternal = false;
          lastRenderedSig = '';
        }
        renderView(rawState, {
          isCarousel: false,
          isSilentRefresh: false,
          useFade: false,
          transitionMs: 0,
          waitForScroll: false,
          paused: false
        });
        return;
      }

      const nextCar = normalizeCarousel(rawState.bracketsCarousel);
      const nextConfigSig = buildCarouselConfigSignature(nextCar);
      const nextPoolsSig = computePoolsSignature(rawState);
      const poolsChanged = nextPoolsSig !== lastPoolsSig;
      if (poolsChanged) {
        lastPoolsSig = nextPoolsSig;
        poolDetailCache.clear();
      }

      const prevCarEnabled = carouselCfg.enabled;
      const configChanged = nextConfigSig !== lastConfigSig;
      carouselCfg = nextCar;
      lastConfigSig = nextConfigSig;

      // Case 1: Carousel disabled
      if (!nextCar.enabled) {
        isPaused = Boolean(nextCar.paused);
        if (isRunning || fallbackEmpty || prevCarEnabled) {
          stopToFallbackEmpty();
          fallbackEmpty = false;
          reportStatus(true);
          return;
        }
        renderView(rawState, {
          isCarousel: false,
          isSilentRefresh: false,
          useFade: false,
          transitionMs: 0,
          waitForScroll: false,
          paused: false
        });
        return;
      }

      // Case 2: Carousel enabled
      const playable = getPlayableSlides(nextCar, rawState);
      if (!playable.length) {
        isPaused = Boolean(nextCar.paused);
        stopToFallbackEmpty();
        return;
      }

      // Subcase 2a: Starting fresh (first boot, enabled false -> true, or recovered from fallbackEmpty)
      if (!isRunning) {
        isRunning = true;
        fallbackEmpty = false;
        isPaused = Boolean(nextCar.paused);
        activeSlideIdx = 0;
        activePoolIdx = 0;
        lastRenderedSig = '';
        if (isPreview && pendingExternalStatus && pendingExternalStatus.active && pendingExternalStatus.hasLiveOverlay !== false && pendingExternalStatus.slideId) {
          syncFromExternalStatus(pendingExternalStatus);
          return;
        }
        showCurrentStep({ useFade: hadPrevState, isSilentRefresh: false, keepTimer: false });
        return;
      }

      // Subcase 2b: Pause/Play toggle via state update
      if (isPaused !== Boolean(nextCar.paused)) {
        applyPausedState(nextCar.paused);
      }

      // Subcase 2c: Playlist config edited while running
      if (configChanged) {
        const keepIdx = playable.findIndex(s => s.id === activeSlideId);
        if (keepIdx >= 0) {
          activeSlideIdx = keepIdx;
          const slide = playable[keepIdx];
          if (slide.view === 'pools' && (slide.poolsMode === 'all' || slide.poolsMode === 'selected')) {
            const nextPools = getSlidePools(slide, rawState);
            const keepPoolIdx = nextPools.findIndex(p => String(p.id) === activePoolId);
            activePoolIdx = keepPoolIdx >= 0 ? keepPoolIdx : 0;
          } else {
            activePoolIdx = 0;
          }
          showCurrentStep({ useFade: false, isSilentRefresh: false, keepTimer: false });
        } else {
          activeSlideIdx = 0;
          activePoolIdx = 0;
          showCurrentStep({ useFade: true, isSilentRefresh: false, keepTimer: false });
        }
        return;
      }

      // Subcase 2d: Pure background data update (e.g. 15s Auto-Sync, Scorebar click, etc.)
      // Keep active slide, active pool, and timer untouched — refresh DOM silently ONLY if active view changed!
      const curIdx = playable.findIndex(s => s.id === activeSlideId);
      if (curIdx < 0) {
        // Active slide lost its data (e.g. tournament cleared/changed) -> skip cleanly to next valid slide
        activeSlideIdx = 0;
        activePoolIdx = 0;
        showCurrentStep({ useFade: true, isSilentRefresh: false, keepTimer: false });
        return;
      }
      activeSlideIdx = curIdx;
      const curSlide = playable[curIdx];
      if (curSlide.view === 'pools' && (curSlide.poolsMode === 'all' || curSlide.poolsMode === 'selected')) {
        const nextPools = getSlidePools(curSlide, rawState);
        const keepPoolIdx = nextPools.findIndex(p => String(p.id) === activePoolId);
        if (keepPoolIdx >= 0) activePoolIdx = keepPoolIdx;
        else activePoolIdx = 0;
      }
      showCurrentStep({ useFade: false, isSilentRefresh: true, keepTimer: true });
    }

    function onCommand(cmd) {
      if (!cmd || isExport || hasForcedMode) return;
      if (isPreview && latestState?._isPreviewDraft) return;
      const cid = Number(cmd.cmdId || 0);
      if (cid > 0 && cid <= lastCmdId) return;
      if (cid > 0) lastCmdId = cid;

      const action = String(cmd.action || '').toLowerCase();
      if (action === 'play') {
        applyPausedState(false);
      } else if (action === 'pause') {
        applyPausedState(true);
      } else if (action === 'toggle') {
        if (isRunning) applyPausedState(!isPaused);
      } else if (action === 'next') {
        if (isRunning) advanceStep(1, true);
      } else if (action === 'prev') {
        if (isRunning) advanceStep(-1, true);
      } else if (action === 'jump') {
        if (cmd.slideId) jumpToSlide(cmd.slideId, cmd.poolId || '');
        else if (cmd.slideIndex != null) jumpToSlide(Number(cmd.slideIndex), cmd.poolId || '');
      }
    }

    /**
     * In Panel Preview mode: mirrors the exact slide & pool currently ON AIR in OBS brackets.html
     * so the Panel preview never disagrees with the ON AIR indicator below it!
     * If no OBS overlay is connected, releases mirroring so the preview rotates autonomously.
     */
    function syncFromExternalStatus(rt) {
      if (!isPreview) return;
      pendingExternalStatus = rt || null;
      if (!latestState || latestState._isPreviewDraft) return;
      if (!carouselCfg.enabled) {
        mirroringExternal = false;
        return;
      }
      const hasLive = Boolean(rt && rt.active && rt.hasLiveOverlay !== false && rt.slideId);
      if (!hasLive) {
        if (mirroringExternal) {
          mirroringExternal = false;
          if (isRunning && !isPaused && !slideTimer && !waitingForScroll) {
            const playable = getPlayableSlides(carouselCfg, latestState);
            const cur = playable[activeSlideIdx];
            if (cur && canRotateBeyondCurrent(playable, cur, activeTotalPools)) {
              armFixedTimer(getStepDurationMs(cur));
            }
          }
        }
        return;
      }
      mirroringExternal = true;
      clearTimers();
      waitingForScroll = false;
      const wantPaused = Boolean(rt.paused);
      if (isPaused !== wantPaused) {
        isPaused = wantPaused;
        setScrollPaused(isPaused);
      }
      const targetSlideId = String(rt.slideId || '');
      const targetPoolId = String(rt.poolId || '');
      if (!isRunning || activeSlideId !== targetSlideId || (rt.view === 'pools' && targetPoolId && activePoolId !== targetPoolId)) {
        jumpToSlide(targetSlideId, targetPoolId);
      }
    }

    function onFontsUpdated() {
      if (!latestState) return;
      lastRenderedSig = '';
      if (isRunning) {
        showCurrentStep({ useFade: false, isSilentRefresh: true, keepTimer: true });
      } else {
        renderView(latestState, {
          isCarousel: false,
          isSilentRefresh: true,
          useFade: false,
          transitionMs: 0,
          waitForScroll: false,
          paused: false
        });
      }
    }

    function destroy() {
      clearTimers();
      isRunning = false;
      poolDetailCache.clear();
      poolDetailInFlight.clear();
    }

    return {
      onState,
      onCommand,
      syncFromExternalStatus,
      onFontsUpdated,
      getSnapshot,
      next: () => advanceStep(1, true),
      prev: () => advanceStep(-1, true),
      jumpToSlide,
      destroy
    };
  }

  global.FGC_BRACKETS_CAROUSEL = {
    VALID_VIEWS,
    VALID_POOLS_MODES,
    normalizeSlide,
    normalizeCarousel,
    slideHasValidData,
    getSlidePools,
    createController
  };
})(typeof window !== 'undefined' ? window : globalThis);
