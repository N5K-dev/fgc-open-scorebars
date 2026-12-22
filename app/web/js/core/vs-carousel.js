// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Autonomous VS Splash Presentation / Carousel Engine
 * Runs 100% autonomously inside vs.html (OBS Browser Source) even when panel.html is closed.
 *
 * Capabilities:
 *  - Ordered looping playlist across VS Splash views:
 *      '1v1' | 'history' | 'matchup-2x2' | 'team-battle-overview' | 'team-battle-match'
 *  - GPU auto-scroll end detection ('waitForScroll') on History slides + mandatory safety max timeout
 *  - Optional 'skipIfEmpty' on History slides to silently skip when neither player has career/match history
 *  - Smooth crossfade transitions ('fade' | 'none', 150..800 ms)
 *  - Zero-flicker / zero-timer-reset live data refresh when scores/names/stats update in real time
 *  - On-demand cached Team Battle snapshot lookup when playlist includes Team Battle slides
 *  - Live API/SSE transport commands (play / pause / toggle / next / prev / jump) + RAM-only status heartbeat
 *  - Panel preview live mirror (syncFromExternalStatus) matching exact ON AIR slide in OBS
 *  - Respects explicit URL ?mode=... pins (unless ?carousel=1 is set), ?carousel=0, and ?export=1
 * Zero external dependencies.
 */
(function initFgcVsCarousel(global) {
  'use strict';

  const VALID_VIEWS = new Set([
    '1v1',
    'history',
    'matchup-2x2',
    'team-battle-overview',
    'team-battle-match'
  ]);

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function normalizeSlide(raw, idx = 0) {
    const s = (raw && typeof raw === 'object') ? raw : {};
    const view = VALID_VIEWS.has(String(s.view || '').toLowerCase())
      ? String(s.view).toLowerCase()
      : '1v1';
    const base = {
      id: String(s.id || '').trim() || `vs-slide-${idx + 1}`,
      enabled: s.enabled !== false,
      view,
      durationSec: clampNum(s.durationSec, 4, 120, 15)
    };
    if (view === 'history') {
      base.waitForScroll = s.waitForScroll !== false;
      base.skipIfEmpty = Boolean(s.skipIfEmpty);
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

  function resolvePlayerNames(st) {
    const vs = st?.vs || {};
    if (vs.source === 'custom' && vs.customMatch) {
      return [vs.customMatch.p1?.name, vs.customMatch.p2?.name];
    }
    if (vs.source === 'next' && vs.nextMatch?.p1 && vs.nextMatch?.p2) {
      return [vs.nextMatch.p1?.name, vs.nextMatch.p2?.name];
    }
    return [st?.p1?.name, st?.p2?.name];
  }

  function hasHistoryDataForPlayers(st) {
    const vs = st?.vs || {};
    const hv = vs.historyView || {};
    const showPlm = hv.showPalmares !== false;
    const showMh = hv.showMatchHistory !== false;
    if (!showPlm && !showMh) return false;
    const [n1, n2] = resolvePlayerNames(st).map(x => String(x || '').trim().toLowerCase());
    const checkObj = (obj, expectedName) => {
      if (!obj || typeof obj !== 'object') return false;
      const linked = String(obj.linkedName || '').trim().toLowerCase();
      if (linked && expectedName && linked !== expectedName && obj.source !== 'manual' && obj.source !== 'demo') {
        return false;
      }
      const plmLen = showPlm && Array.isArray(obj.palmares) ? obj.palmares.length : 0;
      const mhLen = showMh && Array.isArray(obj.matchHistory) ? obj.matchHistory.length : 0;
      return (plmLen + mhLen) > 0;
    };
    return checkObj(vs.p1Stats, n1) || checkObj(vs.p2Stats, n2)
      || (n1 && checkObj(vs.p2Stats, n1)) || (n2 && checkObj(vs.p1Stats, n2));
  }

  function slideHasValidData(slide, st) {
    if (!slide || slide.enabled === false || !st) return false;
    if (slide.view === 'history' && slide.skipIfEmpty) {
      return hasHistoryDataForPlayers(st);
    }
    return VALID_VIEWS.has(slide.view);
  }

  function buildConfigSignature(car) {
    return JSON.stringify({
      enabled: car.enabled,
      transition: car.transition,
      transitionMs: car.transitionMs,
      slides: car.slides
    });
  }

  function buildEffectiveSlideState(st, slide, cachedTbSnap) {
    const baseVs = st.vs || {};
    if (slide.view === 'team-battle-overview' || slide.view === 'team-battle-match') {
      const subMode = slide.view === 'team-battle-match' ? 'active-match' : 'overview';
      const existingSnap = st.teamBattleLive?.vs || cachedTbSnap || null;
      const patchedSnap = existingSnap
        ? {
            ...existingSnap,
            style: { ...(existingSnap.style || {}), vsSubMode: subMode }
          }
        : null;
      return {
        ...st,
        vs: { ...baseVs, viewMode: 'team-battle' },
        ...(patchedSnap ? { teamBattleLive: { ...(st.teamBattleLive || {}), vs: patchedSnap } } : {})
      };
    }
    const targetViewMode = slide.view === 'history'
      ? 'history'
      : (slide.view === 'matchup-2x2' ? 'matchup-2x2' : '1v1');
    return {
      ...st,
      vs: { ...baseVs, viewMode: targetViewMode }
    };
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
    let lastCmdId = 0;

    let isRunning = false;
    let isPaused = false;
    let fallbackEmpty = false;
    let activeSlideId = '';
    let activeSlideIdx = 0;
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
    let stepEpoch = 0;
    let fetchSeq = 0;
    let mirroringExternal = false;
    let pendingExternalStatus = null;
    let cachedTbSnap = null;
    let tbSnapPromise = null;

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

    function ensureTbSnapshot() {
      if (latestState?.teamBattleLive?.vs) return Promise.resolve(latestState.teamBattleLive.vs);
      if (cachedTbSnap) return Promise.resolve(cachedTbSnap);
      if (!isHttp) return Promise.resolve(null);
      if (tbSnapPromise) return tbSnapPromise;
      tbSnapPromise = fetch('/api/team-battle/snapshot', { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          tbSnapPromise = null;
          if (d?.snapshot) cachedTbSnap = d.snapshot;
          return cachedTbSnap;
        })
        .catch(() => {
          tbSnapPromise = null;
          return null;
        });
      return tbSnapPromise;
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
        view: isRunning ? activeView : (latestState?.vs?.viewMode || '1v1'),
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
      fetch('/api/vs/carousel/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: sig
      }).catch(() => {});
    }

    function getStepDurationMs(slide) {
      return clampNum(slide?.durationSec, 4, 120, 15) * 1000;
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
      const wantsWait = Boolean(slide.view === 'history' && slide.waitForScroll !== false);
      if (!wantsWait) return;

      const playable = getPlayableSlides(carouselCfg, latestState);
      if (playable.length <= 1) {
        waitingForScroll = false;
        clearTimers();
        reportStatus();
        return;
      }

      const hasOverflowScroll = Boolean(info && info.active && Number(info.maxY || 0) > 6);

      if (fromSilentRefresh) {
        if (waitingForScroll && !hasOverflowScroll) {
          waitingForScroll = false;
          clearTimeout(safetyTimer);
          safetyTimer = null;
          safetyEndAt = 0;
          if (!slideTimer && !isPaused) armFixedTimer(getStepDurationMs(slide));
          reportStatus();
        } else if (!waitingForScroll && hasOverflowScroll) {
          clearTimeout(slideTimer);
          slideTimer = null;
          timerEndAt = 0;
          waitingForScroll = true;
          scrollCompletedWhilePaused = false;
          const speedPx = Math.max(12, Number(info.speedPx || 32));
          const startPauseMs = Math.max(0, Number(info.startPauseMs ?? 2600));
          const endPauseMs = Math.max(2000, Number(info.endPauseMs ?? 2600));
          const expectedMs = startPauseMs + (Number(info.maxY) / speedPx) * 1000 + endPauseMs;
          const safetyMs = Math.max(getStepDurationMs(slide), Math.min(90000, Math.ceil(expectedMs + 10000)));
          armSafetyTimer(safetyMs);
          reportStatus();
        }
        return;
      }

      if (hasOverflowScroll) {
        clearTimeout(slideTimer);
        slideTimer = null;
        timerEndAt = 0;
        waitingForScroll = true;
        scrollCompletedWhilePaused = false;
        const speedPx = Math.max(12, Number(info.speedPx || 32));
        const startPauseMs = Math.max(0, Number(info.startPauseMs ?? 2600));
        const endPauseMs = Math.max(2000, Number(info.endPauseMs ?? 2600));
        const expectedMs = startPauseMs + (Number(info.maxY) / speedPx) * 1000 + endPauseMs;
        const safetyMs = Math.max(getStepDurationMs(slide), Math.min(90000, Math.ceil(expectedMs + 10000)));
        armSafetyTimer(safetyMs);
        reportStatus();
      } else {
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
      if ((slide.view === 'team-battle-overview' || slide.view === 'team-battle-match') && !latestState.teamBattleLive?.vs) {
        await ensureTbSnapshot();
        if (myFetchSeq !== fetchSeq || !isRunning) return;
      }

      if (!keepTimer) stepEpoch++;
      const myStepEpoch = stepEpoch;

      const effState = buildEffectiveSlideState(latestState, slide, cachedTbSnap);
      const rotatable = playable.length > 1;
      const wantsWaitScroll = rotatable && !(isPreview && mirroringExternal)
        && Boolean(slide.view === 'history' && slide.waitForScroll !== false);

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
          totalSlides: playable.length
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
      if (playable.length === 1) return;
      activeSlideIdx = (activeSlideIdx + (delta > 0 ? 1 : -1) + playable.length) % playable.length;
      showCurrentStep({ useFade, isSilentRefresh: false, keepTimer: false });
    }

    function jumpToSlide(targetIdOrIndex) {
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
          if (curSlide && playable.length > 1) {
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
      activePlayableCount = 0;
      activeView = '';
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
      if (rawState.teamBattleLive?.vs) cachedTbSnap = rawState.teamBattleLive.vs;

      if (isExport || hasForcedMode) {
        if (isRunning) {
          stepEpoch++;
          fetchSeq++;
          clearTimers();
          isRunning = false;
          mirroringExternal = false;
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

      const nextCar = normalizeCarousel(rawState.vsCarousel);
      const nextConfigSig = buildConfigSignature(nextCar);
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

      // Subcase 2a: Starting fresh
      if (!isRunning) {
        isRunning = true;
        fallbackEmpty = false;
        isPaused = Boolean(nextCar.paused);
        activeSlideIdx = 0;
        if (isPreview && pendingExternalStatus && pendingExternalStatus.active && pendingExternalStatus.hasLiveOverlay !== false && pendingExternalStatus.slideId) {
          syncFromExternalStatus(pendingExternalStatus);
          return;
        }
        showCurrentStep({ useFade: hadPrevState, isSilentRefresh: false, keepTimer: false });
        return;
      }

      // Subcase 2b: Pause/Play toggle via state
      if (isPaused !== Boolean(nextCar.paused)) {
        applyPausedState(nextCar.paused);
      }

      // Subcase 2c: Playlist config edited while running
      if (configChanged) {
        const keepIdx = playable.findIndex(s => s.id === activeSlideId);
        if (keepIdx >= 0) {
          activeSlideIdx = keepIdx;
          showCurrentStep({ useFade: false, isSilentRefresh: false, keepTimer: false });
        } else {
          activeSlideIdx = 0;
          showCurrentStep({ useFade: true, isSilentRefresh: false, keepTimer: false });
        }
        return;
      }

      // Subcase 2d: Pure live data update (scores, names, stats, styles) -> refresh DOM silently, NEVER reset timer!
      const curIdx = playable.findIndex(s => s.id === activeSlideId);
      if (curIdx < 0) {
        activeSlideIdx = 0;
        showCurrentStep({ useFade: true, isSilentRefresh: false, keepTimer: false });
        return;
      }
      activeSlideIdx = curIdx;
      showCurrentStep({ useFade: false, isSilentRefresh: true, keepTimer: true });
    }

    function onCommand(cmd) {
      if (!cmd || isExport || hasForcedMode) return;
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
        if (cmd.slideId) jumpToSlide(cmd.slideId);
        else if (cmd.slideIndex != null) jumpToSlide(Number(cmd.slideIndex));
      }
    }

    function syncFromExternalStatus(rt) {
      if (!isPreview) return;
      pendingExternalStatus = rt || null;
      if (!latestState) return;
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
            if (cur && playable.length > 1) {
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
      if (!isRunning || activeSlideId !== targetSlideId) {
        jumpToSlide(targetSlideId);
      }
    }

    function onFontsUpdated() {
      if (!latestState) return;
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

  global.FGC_VS_CAROUSEL = {
    VALID_VIEWS,
    normalizeSlide,
    normalizeCarousel,
    slideHasValidData,
    createController
  };
})(typeof window !== 'undefined' ? window : globalThis);
