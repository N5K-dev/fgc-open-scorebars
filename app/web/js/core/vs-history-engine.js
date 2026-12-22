// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Pro VS Splash History / Player Dossier Engine (?mode=history)
 * Shared pure renderer used by standalone OBS (vs.html?mode=history), Control Panel preview & 1:1 PNG Export.
 *  - Full 1:1 adaptation of ALL 48 VS Designs (via FGC_VS_HISTORY_DESIGNS across 12 archetypes)
 *  - Non-destructive overrides layer (geometry, indents, logos, global tournament logo, 6 typography roles,
 *    header crop/scale, 7 dividers, 10 row shapes, 8 logo frames, 7 medal styles, patterns & motion FX)
 *  - Hero Peak Result card + Real-Data Summary & H2H ribbon (auto-hides missing metrics, zero fake data)
 *  - Smooth GPU vertical auto-scroll per column with VS Carousel waitForScroll handoff
 *  - Preview-only Safe-Zone / Grid / Indent guides (NEVER rendered in OBS or PNG export)
 * Zero external dependencies.
 */
(function initFgcVsHistoryEngine(global) {
  'use strict';

  const DEFAULT_HISTORY_VIEW = {
    design: '',
    headerMode: 'scorebar',
    styleMode: 'adaptive',
    layoutMode: 'stacked',
    heroPeak: false,
    showSummaryBar: false,
    mirrorLock: true,
    showPalmares: true,
    showMatchHistory: true,
    showSectionTitles: true,
    showEventLogos: true,
    showEntrantCount: true,
    showDates: true,
    showGame: false,
    palmaresMode: 'best',
    maxRows: 6,
    autoScroll: true,
    bgOpacity: 88,
    logoSize: 44,
    textScale: 100,
    rowGap: 8,
    overrides: {}
  };

  const VALID_HEADER_MODES = new Set(['scorebar', 'minimal']);
  const VALID_STYLE_MODES = new Set(['adaptive', 'minimal-editorial', 'broadcast-split', 'compact-ledger']);
  const VALID_LAYOUT_MODES = new Set(['stacked', 'palmares-only', 'history-only', 'side-by-side', 'top3-list']);

  const FONT_FALLBACKS = {
    'Russo One': "'Russo One', 'Impact', sans-serif",
    'Orbitron': "'Orbitron', 'Segoe UI', sans-serif",
    'Anton': "'Anton', 'Impact', sans-serif",
    'Teko': "'Teko', 'Barlow Condensed', sans-serif",
    'Oswald': "'Oswald', 'Barlow Condensed', sans-serif",
    'Bebas Neue': "'Bebas Neue', 'Impact', sans-serif",
    'Barlow Condensed': "'Barlow Condensed', 'Segoe UI', sans-serif",
    'Chakra Petch': "'Chakra Petch', 'Segoe UI', sans-serif",
    'Montserrat': "'Montserrat', 'Segoe UI', sans-serif",
    'Exo 2': "'Exo 2', 'Segoe UI', sans-serif",
    'Black Ops One': "'Black Ops One', 'Impact', sans-serif"
  };

  const TROPHY_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>`;
  const MATCH_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4M7 17l-3 3M3 19l2 2"/></svg>`;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const clampNum = (v, min, max, def) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : def;
  };
  const clampFloat = (v, min, max, def) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def;
  };

  function normalizeHistoryView(raw) {
    const s = (raw && typeof raw === 'object') ? raw : {};
    const hm = String(s.headerMode || DEFAULT_HISTORY_VIEW.headerMode).toLowerCase();
    const sm = String(s.styleMode || DEFAULT_HISTORY_VIEW.styleMode).toLowerCase();
    const lm = String(s.layoutMode || DEFAULT_HISTORY_VIEW.layoutMode).toLowerCase();
    const pm = String(s.palmaresMode || DEFAULT_HISTORY_VIEW.palmaresMode).toLowerCase();
    const rawMax = Number(s.maxRows);
    const maxRows = rawMax === 0 ? 0 : clampNum(Number.isFinite(rawMax) ? rawMax : DEFAULT_HISTORY_VIEW.maxRows, 3, 12, DEFAULT_HISTORY_VIEW.maxRows);
    return {
      design: String(s.design || '').trim(),
      headerMode: VALID_HEADER_MODES.has(hm) ? hm : 'scorebar',
      styleMode: VALID_STYLE_MODES.has(sm) ? sm : 'adaptive',
      layoutMode: VALID_LAYOUT_MODES.has(lm) ? lm : 'stacked',
      heroPeak: Boolean(s.heroPeak),
      showSummaryBar: Boolean(s.showSummaryBar),
      mirrorLock: s.mirrorLock !== false,
      showPalmares: s.showPalmares !== false,
      showMatchHistory: s.showMatchHistory !== false,
      showSectionTitles: s.showSectionTitles !== false,
      showEventLogos: s.showEventLogos !== false,
      showEntrantCount: s.showEntrantCount !== false,
      showDates: s.showDates !== false,
      showGame: Boolean(s.showGame),
      palmaresMode: pm === 'recent' ? 'recent' : 'best',
      maxRows,
      autoScroll: s.autoScroll !== false,
      bgOpacity: clampNum(s.bgOpacity ?? DEFAULT_HISTORY_VIEW.bgOpacity, 0, 100, DEFAULT_HISTORY_VIEW.bgOpacity),
      logoSize: clampNum(s.logoSize ?? DEFAULT_HISTORY_VIEW.logoSize, 24, 96, DEFAULT_HISTORY_VIEW.logoSize),
      textScale: clampNum(s.textScale ?? DEFAULT_HISTORY_VIEW.textScale, 75, 145, DEFAULT_HISTORY_VIEW.textScale),
      rowGap: clampNum(s.rowGap ?? DEFAULT_HISTORY_VIEW.rowGap, 2, 28, DEFAULT_HISTORY_VIEW.rowGap),
      overrides: (s.overrides && typeof s.overrides === 'object' && !Array.isArray(s.overrides)) ? s.overrides : {}
    };
  }

  function resolveFontCss(fontKey, fallbackStack) {
    const k = String(fontKey || '').trim();
    if (!k || k === 'theme') return fallbackStack;
    if (global.FGC_CUSTOM_FONTS?.resolveFontStack) {
      const resolved = global.FGC_CUSTOM_FONTS.resolveFontStack(k, FONT_FALLBACKS);
      if (resolved) return resolved;
    }
    return FONT_FALLBACKS[k] || `"${k.replace(/["\\]/g, '')}", 'Barlow Condensed', sans-serif`;
  }

  function resolveEffectiveRecipe(hv, st, opts) {
    const vs = st?.vs || {};
    const designId = hv.design || vs.design || 't8-clash';
    const HD = global.FGC_VS_HISTORY_DESIGNS;
    let base = HD ? HD.getDesignRecipe(designId, opts?.design) : {
      id: designId, archetype: 'broadcast-split', rowShape: 'rect', logoFrame: 'rounded',
      divider: 'hairline', medalStyle: 'solid-pill', bgPattern: 'none', entryAnim: 'mirror-slide',
      indentMode: 'plumb', font: 'Barlow Condensed', p1: '#ff512f', p2: '#3b82f6', accent: '#facc15',
      lightSurface: false, rowHeight: 66, rowGap: 8, colGap: 56, padX: 14, padY: 10, cardRadius: 8,
      cardOpacity: 86, blurPx: 0, borderWidth: 1, borderSides: 'all', skewDeg: 0, chamferPx: 0,
      logoSize: 44, logoPad: 4, titleSize: 21, metaSize: 13, badgeSize: 16, tracking: 0.03,
      upper: true, indentOuter: 0, gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12,
      stepIndent: 0, vignette: 28, sheen: false, accentGlow: 20, entryMs: 420, staggerMs: 45
    };
    // Retrocompatibility for legacy styleMode ('minimal-editorial' | 'broadcast-split' | 'compact-ledger')
    if (hv.styleMode && hv.styleMode !== 'adaptive' && HD?.LEGACY_STYLE_OVERRIDES?.[hv.styleMode]) {
      base = { ...base, ...HD.LEGACY_STYLE_OVERRIDES[hv.styleMode] };
    }
    const ov = hv.overrides || {};
    return { ...base, ...ov, _base: base };
  }

  function formatOrdinal(n) {
    const num = Math.max(1, Math.round(Number(n || 0)));
    const m100 = num % 100;
    if (m100 >= 11 && m100 <= 13) return `${num}TH`;
    const m10 = num % 10;
    if (m10 === 1) return `${num}ST`;
    if (m10 === 2) return `${num}ND`;
    if (m10 === 3) return `${num}RD`;
    return `${num}TH`;
  }

  function formatShortDate(ts) {
    const n = Number(ts || 0);
    if (!n || n <= 0) return '';
    try {
      const d = new Date(n < 1e12 ? n * 1000 : n);
      if (Number.isNaN(d.getTime())) return '';
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      return `${months[d.getMonth()]} ${d.getFullYear()}`;
    } catch { return ''; }
  }

  function resolveActivePlayers(st) {
    const vs = st?.vs || {};
    if (vs.source === 'custom' && vs.customMatch) {
      return {
        p1: vs.customMatch.p1 || {},
        p2: vs.customMatch.p2 || {},
        round: vs.customMatch.round || st?.round || '',
        format: vs.customMatch.format || st?.format || ''
      };
    }
    if (vs.source === 'next' && vs.nextMatch?.p1 && vs.nextMatch?.p2) {
      return {
        p1: vs.nextMatch.p1 || {},
        p2: vs.nextMatch.p2 || {},
        round: vs.nextMatch.round || st?.round || '',
        format: vs.nextMatch.format || st?.format || ''
      };
    }
    return {
      p1: st?.p1 || {},
      p2: st?.p2 || {},
      round: st?.round || '',
      format: st?.format || ''
    };
  }

  function resolveSideStats(side, player, vs) {
    const primary = side === 'p1' ? vs?.p1Stats : vs?.p2Stats;
    const other = side === 'p1' ? vs?.p2Stats : vs?.p1Stats;
    const pName = String(player?.name || '').trim().toLowerCase();
    const matchObj = (obj) => {
      if (!obj || typeof obj !== 'object') return false;
      const linked = String(obj.linkedName || '').trim().toLowerCase();
      if (!linked) return obj.source === 'manual' || obj.source === 'demo';
      if (!pName) return false;
      return linked === pName;
    };
    if (matchObj(primary)) return primary;
    if (pName && matchObj(other)) return other;
    if (primary && Array.isArray(primary.palmares) && primary.palmares.some(x => x?.manual) && !primary.linkedName) {
      return primary;
    }
    return { palmares: [], matchHistory: [] };
  }

  function selectPalmaresRows(list, hv) {
    const clean = (Array.isArray(list) ? list : []).filter(item =>
      item && Number(item.placement) >= 1 && String(item.tournamentName || '').trim()
    );
    const sorted = [...clean].sort((a, b) => {
      if (hv.palmaresMode === 'recent') {
        const dt = Number(b.dateTs || 0) - Number(a.dateTs || 0);
        if (dt !== 0) return dt;
        return Number(a.placement) - Number(b.placement);
      }
      const pl = Number(a.placement) - Number(b.placement);
      if (pl !== 0) return pl;
      const dt = Number(b.dateTs || 0) - Number(a.dateTs || 0);
      if (dt !== 0) return dt;
      return Number(b.numEntrants || 0) - Number(a.numEntrants || 0);
    });
    const cap = hv.layoutMode === 'top3-list' ? Math.max(3, hv.maxRows || 12) : (hv.maxRows === 0 ? 24 : hv.maxRows);
    return sorted.slice(0, cap);
  }

  function selectMatchRows(list, hv) {
    const clean = (Array.isArray(list) ? list : []).filter(m =>
      m && (m.result === 'W' || m.result === 'L') && String(m.opponentName || '').trim() && String(m.opponentName).toUpperCase() !== 'TBD'
    );
    const cap = hv.maxRows === 0 ? 20 : hv.maxRows;
    return clean.slice(0, cap);
  }

  function hexToRgba(hex, alpha = 1) {
    const m = String(hex || '').trim().match(/^#([0-9a-fA-F]{6})$/);
    if (!m) return '';
    const n = parseInt(m[1], 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  // Persistent per-host runtime state
  let cachedScorebarPalette = null;
  let embedFailed = false;
  const scrollRunners = { p1: null, p2: null };
  const lastColSig = { p1: '', p2: '' };
  let lastEmbedStateJson = '';
  let scrollPaused = false;
  let activeCarouselScrollOpts = null;
  let activeGuides = { action: false, title: false, grid: false, center: false, indents: false };

  function setScrollPaused(paused) {
    scrollPaused = Boolean(paused);
  }

  function stopColumnScroll(side) {
    const cur = scrollRunners[side];
    if (!cur) return;
    cancelAnimationFrame(cur.raf);
    clearTimeout(cur.fadeTimer);
    scrollRunners[side] = null;
  }

  function stopAllScrolls() {
    stopColumnScroll('p1');
    stopColumnScroll('p2');
    lastColSig.p1 = '';
    lastColSig.p2 = '';
    activeCarouselScrollOpts = null;
  }

  function notifyCarouselScrollMeasure(carouselOpts, speedPx = 32) {
    if (!carouselOpts || typeof carouselOpts.onScrollMeasured !== 'function') return;
    const p1Max = scrollRunners.p1 ? Number(scrollRunners.p1.maxY || 0) : 0;
    const p2Max = scrollRunners.p2 ? Number(scrollRunners.p2.maxY || 0) : 0;
    const maxY = Math.max(p1Max, p2Max);
    carouselOpts.onScrollMeasured({
      active: maxY > 6,
      maxY,
      speedPx,
      startPauseMs: 2600,
      endPauseMs: 2600
    });
  }

  function checkAllColumnsCycleComplete() {
    const opts = activeCarouselScrollOpts;
    if (!opts || !opts.waitForScroll || opts._notifiedComplete) return;
    const runners = [scrollRunners.p1, scrollRunners.p2].filter(Boolean);
    if (!runners.length) return;
    if (runners.every(r => r.cycleDone)) {
      opts._notifiedComplete = true;
      if (typeof opts.onScrollCycleComplete === 'function') {
        opts.onScrollCycleComplete();
      }
    }
  }

  function setupColumnScroll(side, hostEl, hv, speedPx, isExport, carouselOpts = null) {
    stopColumnScroll(side);
    const vp = hostEl.querySelector(`.vsh-col[data-side="${side}"] .vsh-col-viewport`);
    const track = hostEl.querySelector(`.vsh-col[data-side="${side}"] .vsh-col-track`);
    if (!vp || !track) return;

    track.classList.remove('is-fading');
    track.style.transform = 'translate3d(0, 0, 0)';

    const vpH = vp.clientHeight;
    const trackH = track.scrollHeight;
    const maxY = Math.max(0, Math.ceil(trackH - vpH));
    const wantsScroll = !isExport && hv.autoScroll && maxY > 6;

    vp.classList.toggle('is-scrolling', wantsScroll);
    if (!wantsScroll) return;

    const waitForCarousel = Boolean(carouselOpts?.waitForScroll);
    const effSpeed = clampNum(speedPx, 14, 96, 32);
    const startPauseMs = 2600;
    const endPauseMs = 2600;
    let phase = 'start-pause';
    let elapsedMs = 0;
    let curY = 0;
    let lastTs = performance.now();

    const runner = { raf: 0, fadeTimer: null, maxY, active: true, cycleDone: false };
    scrollRunners[side] = runner;

    const tick = (now) => {
      if (scrollRunners[side] !== runner || !document.body.contains(track)) return;
      const dt = Math.max(0, Math.min(100, now - lastTs));
      lastTs = now;

      if (scrollPaused) {
        runner.raf = requestAnimationFrame(tick);
        return;
      }

      if (phase === 'start-pause') {
        elapsedMs += dt;
        if (elapsedMs >= startPauseMs) { phase = 'scrolling'; elapsedMs = 0; }
      } else if (phase === 'scrolling') {
        curY += (dt / 1000) * effSpeed;
        if (curY >= maxY) {
          curY = maxY;
          track.style.transform = `translate3d(0, ${(-curY).toFixed(2)}px, 0)`;
          phase = 'end-pause';
          elapsedMs = 0;
        } else {
          track.style.transform = `translate3d(0, ${(-curY).toFixed(2)}px, 0)`;
        }
      } else if (phase === 'end-pause') {
        elapsedMs += dt;
        if (elapsedMs >= endPauseMs) {
          if (waitForCarousel) {
            runner.cycleDone = true;
            checkAllColumnsCycleComplete();
            return;
          }
          phase = 'resetting';
          track.classList.add('is-fading');
          runner.fadeTimer = setTimeout(() => {
            if (scrollRunners[side] !== runner || !document.body.contains(track)) return;
            curY = 0;
            elapsedMs = 0;
            track.style.transform = 'translate3d(0, 0, 0)';
            requestAnimationFrame(() => {
              track.classList.remove('is-fading');
              phase = 'start-pause';
              lastTs = performance.now();
            });
          }, 260);
        }
      }

      runner.raf = requestAnimationFrame(tick);
    };

    runner.raf = requestAnimationFrame(tick);
  }

  function buildFlagHtml(player, side, st, FLAGS_MAP) {
    const code = String(player?.flag || '').toUpperCase().trim();
    const reg = String(player?.region || '').toUpperCase().trim();
    const primaryCode = code || reg;
    const fObj = primaryCode ? FLAGS_MAP[primaryCode] : null;
    const baseSvg = fObj?.svg || '';
    if (!baseSvg) return '';
    if (global.FGC_FLAG_SPONSOR?.buildFlagSlotHtml) {
      return `<span class="vsh-min-flag">${global.FGC_FLAG_SPONSOR.buildFlagSlotHtml(baseSvg, player?.sponsor || '', side)}</span>`;
    }
    return `<span class="vsh-min-flag">${baseSvg}</span>`;
  }

  function buildMinimalHeaderHtml(p1, p2, round, format, st, ov, opts) {
    const FLAGS_MAP = opts.FLAGS_MAP || global.FGC_FLAGS || {};
    const resolveAvatar = opts.resolveAvatarSrc || ((u) => u || '');
    const vs = st?.vs || {};
    const showScore = ov.minShowScore !== undefined ? Boolean(ov.minShowScore) : Boolean(vs.showScore);
    const showFlags = ov.minShowFlags !== false;
    const showHandles = ov.minShowHandles !== false;
    const showAvatars = ov.minShowAvatars !== false;
    const renderSide = (side, pl) => {
      const name = String(pl?.name || (side === 'p1' ? 'PLAYER 1' : 'PLAYER 2')).trim();
      const sponsor = String(pl?.sponsor || '').trim();
      const handle = showHandles ? String(pl?.handle || '').trim() : '';
      const avUrl = showAvatars ? resolveAvatar(pl?.avatar) : '';
      const flagHtml = showFlags ? buildFlagHtml(pl, side, st, FLAGS_MAP) : '';
      const avHtml = avUrl
        ? `<span class="vsh-min-av"><img src="${esc(avUrl)}" alt="" crossorigin="anonymous" onerror="this.parentElement.style.display='none'" /></span>`
        : '';
      const scoreHtml = showScore
        ? `<span class="vsh-min-score">${Number(pl?.score ?? 0)}</span>`
        : '';
      const infoHtml = `
        <div class="vsh-min-ident">
          <div class="vsh-min-name-row">
            ${sponsor ? `<span class="vsh-min-tag">${esc(sponsor)}</span>` : ''}
            <span class="vsh-min-name">${esc(name)}</span>
          </div>
          ${handle ? `<div class="vsh-min-handle">${esc(handle)}</div>` : ''}
        </div>`;
      return side === 'p1'
        ? `<div class="vsh-min-side is-left">${avHtml}${flagHtml}${infoHtml}${scoreHtml}</div>`
        : `<div class="vsh-min-side is-right">${scoreHtml}${infoHtml}${flagHtml}${avHtml}</div>`;
    };

    const metaBits = [String(round || '').trim(), String(format || '').trim()].filter(Boolean);
    return `
      <div class="vsh-min-header">
        ${renderSide('p1', p1)}
        <div class="vsh-min-center">
          <span class="vsh-min-vs">${esc(ov.minVsText || 'VS')}</span>
          ${metaBits.length ? `<span class="vsh-min-round">${esc(metaBits.join(' · '))}</span>` : ''}
        </div>
        ${renderSide('p2', p2)}
      </div>`;
  }

  function buildSummaryBarHtml(p1Stats, p2Stats, h2h) {
    const summarize = (stats) => {
      const plm = Array.isArray(stats?.palmares) ? stats.palmares.filter(x => x && Number(x.placement) >= 1) : [];
      const mh = Array.isArray(stats?.matchHistory) ? stats.matchHistory.filter(m => m && (m.result === 'W' || m.result === 'L')) : [];
      const chips = [];
      const g = plm.filter(x => Number(x.placement) === 1).length;
      const s = plm.filter(x => Number(x.placement) === 2).length;
      const b = plm.filter(x => Number(x.placement) === 3).length;
      if (g || s || b) {
        const parts = [];
        if (g) parts.push(`🥇 ${g}`);
        if (s) parts.push(`🥈 ${s}`);
        if (b) parts.push(`🥉 ${b}`);
        chips.push(`<span class="vsh-sum-chip">${parts.join(' · ')}</span>`);
      }
      if (plm.length) {
        const best = Math.min(...plm.map(x => Number(x.placement)));
        chips.push(`<span class="vsh-sum-chip">BEST <b>${esc(formatOrdinal(best))}</b></span>`);
      }
      if (mh.length) {
        const w = mh.filter(m => m.result === 'W').length;
        const l = mh.length - w;
        chips.push(`<span class="vsh-sum-chip">EVENT <b>${w}W-${l}L</b></span>`);
      }
      return chips;
    };

    const p1Chips = summarize(p1Stats);
    const p2Chips = summarize(p2Stats);
    const hasH2H = Boolean(h2h && Number(h2h.total) > 0);
    if (!p1Chips.length && !p2Chips.length && !hasH2H) return '';

    const centerHtml = hasH2H
      ? `<span class="vsh-sum-h2h">H2H ${Number(h2h.winsA)} - ${Number(h2h.winsB)}</span>`
      : `<span class="vsh-sum-h2h" style="opacity:0.5;">DOSSIER</span>`;
    return `
      <div class="vsh-sum-side is-left">${p1Chips.join('')}</div>
      ${centerHtml}
      <div class="vsh-sum-side is-right">${p2Chips.join('')}</div>`;
  }

  function buildLogoBoxHtml(logoSrc, fallbackSvg, showLogo) {
    if (!showLogo) return '';
    if (logoSrc) {
      return `
        <span class="vsh-logo-box" data-vsh-el="row-logo">
          <img src="${esc(logoSrc)}" alt="" crossorigin="anonymous" onerror="this.parentElement?.classList.add('is-fallback');this.remove();" />
          <span class="vsh-logo-fallback" aria-hidden="true">${fallbackSvg}</span>
        </span>`;
    }
    return `
      <span class="vsh-logo-box is-fallback" data-vsh-el="row-logo">
        <span class="vsh-logo-fallback" aria-hidden="true">${fallbackSvg}</span>
      </span>`;
  }

  function buildPalmaresRowHtml(side, item, hv, resolveEventLogo, idx, isHero = false) {
    const pl = Math.max(1, Math.round(Number(item.placement || 0)));
    const tierCls = pl === 1 ? 'is-gold' : (pl === 2 ? 'is-silver' : (pl === 3 ? 'is-bronze' : 'is-other'));
    const medalIcon = pl === 1 ? '🥇' : (pl === 2 ? '🥈' : (pl === 3 ? '🥉' : ''));
    const logoSrc = hv.showEventLogos ? resolveEventLogo(item.logoUrl) : '';
    const logoHtml = buildLogoBoxHtml(logoSrc, TROPHY_SVG, hv.showEventLogos);

    const badgeHtml = `
      <span class="vsh-badge ${tierCls}">
        ${medalIcon ? `<span class="vsh-medal" aria-hidden="true">${medalIcon}</span>` : ''}
        <span>${esc(formatOrdinal(pl))}</span>
      </span>`;

    const subBits = [];
    if (hv.showGame && (item.gameName || item.eventName)) subBits.push(String(item.gameName || item.eventName).trim());
    const bodyHtml = `
      <div class="vsh-row-body">
        ${isHero ? `<div class="vsh-hero-kicker">★ PEAK CAREER RESULT</div>` : ''}
        <div class="vsh-row-title">${esc(item.tournamentName)}</div>
        ${subBits.length ? `<div class="vsh-row-sub">${esc(subBits.join(' · '))}</div>` : ''}
      </div>`;

    const metaBits = [];
    if (hv.showEntrantCount && Number(item.numEntrants || 0) > 0) metaBits.push(`${Number(item.numEntrants)}P`);
    if (hv.showDates && item.dateTs) {
      const dt = formatShortDate(item.dateTs);
      if (dt) metaBits.push(dt);
    }
    const metaHtml = `<div class="vsh-row-meta">${metaBits.length ? metaBits.map(b => `<span>${esc(b)}</span>`).join('') : ''}</div>`;

    const rowCls = isHero ? `vsh-hero-peak is-palmares ${tierCls}` : `vsh-row is-palmares ${tierCls}`;
    if (side === 'p1') {
      return `<div class="${rowCls}" style="--vsh-row-idx:${idx}">${logoHtml}${badgeHtml}${bodyHtml}${metaHtml}</div>`;
    }
    return `<div class="${rowCls}" style="--vsh-row-idx:${idx}">${metaHtml}${bodyHtml}${badgeHtml}${logoHtml}</div>`;
  }

  function buildMatchRowHtml(side, m, hv, eventLogoSrc, idx) {
    const isWin = m.result === 'W';
    const wl = isWin ? 'W' : 'L';
    const score = String(m.scoreText || `${m.playerScore ?? 0}-${m.oppScore ?? 0}`).trim();
    const opp = m.opponentSponsor ? `${m.opponentSponsor} ${m.opponentName}` : String(m.opponentName || '').trim();
    const rd = String(m.roundText || '').trim();

    const logoHtml = buildLogoBoxHtml(eventLogoSrc, MATCH_SVG, hv.showEventLogos);
    const badgeHtml = `
      <span class="vsh-badge ${isWin ? 'is-win' : 'is-loss'}">
        <span class="vsh-wl-dot">${wl}</span>
        <span>${esc(score)}</span>
      </span>`;
    const bodyHtml = `
      <div class="vsh-row-body">
        <div class="vsh-row-title">${esc(opp)}</div>
        ${rd ? `<div class="vsh-row-sub">${esc(rd)}</div>` : ''}
      </div>`;
    const metaHtml = `<div class="vsh-row-meta"><span>${isWin ? 'WIN' : 'LOSS'}</span></div>`;

    if (side === 'p1') {
      return `<div class="vsh-row is-match ${isWin ? 'is-win' : 'is-loss'}" style="--vsh-row-idx:${idx}">${logoHtml}${badgeHtml}${bodyHtml}${metaHtml}</div>`;
    }
    return `<div class="vsh-row is-match ${isWin ? 'is-win' : 'is-loss'}" style="--vsh-row-idx:${idx}">${metaHtml}${bodyHtml}${badgeHtml}${logoHtml}</div>`;
  }

  function buildColumnHtml(side, player, stats, hv, st, opts) {
    const resolveEventLogo = opts.resolveEventLogoSrc || ((u) => u || '');
    const resolveAvatar = opts.resolveAvatarSrc || ((u) => u || '');

    const allowPlm = hv.showPalmares && hv.layoutMode !== 'history-only';
    const allowMh = hv.showMatchHistory && hv.layoutMode !== 'palmares-only';
    const plmRows = allowPlm ? selectPalmaresRows(stats?.palmares, hv) : [];
    const mhRows = allowMh ? selectMatchRows(stats?.matchHistory, hv) : [];

    const curEventLogo = hv.showEventLogos
      ? resolveAvatar((st?.vs?.logoSource !== 'none' ? st?.vs?.logoUrl : '') || (st?.eventBar?.logoSource !== 'none' ? st?.eventBar?.logoUrl : '') || '')
      : '';

    const blocks = [];
    let animIdx = 0;

    if (allowPlm && plmRows.length > 0) {
      const head = hv.showSectionTitles
        ? `<div class="vsh-sec-head" data-vsh-el="sec-title"><span class="vsh-sec-title">CAREER RESULTS</span><span class="vsh-sec-count">${plmRows.length}</span></div>`
        : '';
      let heroHtml = '';
      let restRows = plmRows;
      if (hv.heroPeak && plmRows.length > 0) {
        const bestItem = [...plmRows].sort((a, b) => Number(a.placement) - Number(b.placement))[0];
        heroHtml = buildPalmaresRowHtml(side, bestItem, hv, resolveEventLogo, animIdx++, true);
        restRows = plmRows.filter(x => x !== bestItem);
      }
      if (hv.layoutMode === 'top3-list' && restRows.length > 3) {
        const top3 = restRows.slice(0, 3);
        const more = restRows.slice(3);
        blocks.push(`
          <div class="vsh-block is-palmares" data-vsh-el="palmares-box">
            ${head}
            ${heroHtml}
            <div class="vsh-rows">
              ${top3.map(item => buildPalmaresRowHtml(side, item, hv, resolveEventLogo, animIdx++, false)).join('')}
            </div>
            <div class="vsh-rows" style="--vsh-row-h:48px;--vsh-row-gap:4px;opacity:0.9;">
              ${more.map(item => buildPalmaresRowHtml(side, item, hv, resolveEventLogo, animIdx++, false)).join('')}
            </div>
          </div>`);
      } else {
        blocks.push(`
          <div class="vsh-block is-palmares" data-vsh-el="palmares-box">
            ${head}
            ${heroHtml}
            ${restRows.length ? `<div class="vsh-rows">${restRows.map(item => buildPalmaresRowHtml(side, item, hv, resolveEventLogo, animIdx++, false)).join('')}</div>` : ''}
          </div>`);
      }
    }

    if (allowMh && mhRows.length > 0) {
      const head = hv.showSectionTitles
        ? `<div class="vsh-sec-head" data-vsh-el="sec-title"><span class="vsh-sec-title">TOURNAMENT PATH</span><span class="vsh-sec-count">${mhRows.length}</span></div>`
        : '';
      blocks.push(`
        <div class="vsh-block is-matchhistory" data-vsh-el="history-box">
          ${head}
          <div class="vsh-rows">
            ${mhRows.map(m => buildMatchRowHtml(side, m, hv, curEventLogo, animIdx++)).join('')}
          </div>
        </div>`);
    }

    if (!blocks.length) {
      const pName = String(player?.name || (side === 'p1' ? 'PLAYER 1' : 'PLAYER 2')).trim();
      const emptyLabel = (!allowPlm && !allowMh)
        ? 'NO SECTIONS ENABLED'
        : 'NO CAREER OR MATCH HISTORY LOADED';
      const emptyHint = (!allowPlm && !allowMh)
        ? 'Enable Career Results or Match History in the panel.'
        : `Sync ${pName} from Start.gg or add manual entries in VS Splash.`;
      blocks.push(`
        <div class="vsh-empty-card">
          <span class="vsh-empty-icon" aria-hidden="true">${TROPHY_SVG}</span>
          <div class="vsh-empty-title">${esc(emptyLabel)}</div>
          <div class="vsh-empty-sub">${esc(emptyHint)}</div>
        </div>`);
    }

    return blocks.join('');
  }

  function applyRoleTypography(hostEl, roleKey, cssSuffix, roleObj, defaultFontStack, defaults = {}) {
    const r = (roleObj && typeof roleObj === 'object') ? roleObj : {};
    const set = (p, v) => {
      if (v !== undefined && v !== null && v !== '') hostEl.style.setProperty(p, String(v));
      else hostEl.style.removeProperty(p);
    };
    const fam = r.font && r.font !== 'theme' ? resolveFontCss(r.font, defaultFontStack) : defaultFontStack;
    set(`--vsh-f-${cssSuffix}`, fam);
    set(`--vsh-w-${cssSuffix}`, r.weight || defaults.weight || '');
    set(`--vsh-it-${cssSuffix}`, r.italic ? 'italic' : (defaults.italic || 'normal'));
    if (r.transform === 'small-caps') {
      set(`--vsh-tt-${cssSuffix}`, 'none');
    } else if (r.transform) {
      set(`--vsh-tt-${cssSuffix}`, r.transform);
    } else if (defaults.transform) {
      set(`--vsh-tt-${cssSuffix}`, defaults.transform);
    } else {
      hostEl.style.removeProperty(`--vsh-tt-${cssSuffix}`);
    }
    set(`--vsh-sz-${cssSuffix}`, r.size ? `${clampNum(r.size, 10, 72, defaults.size || 20)}px` : (defaults.size ? `${defaults.size}px` : ''));
    set(`--vsh-ls-${cssSuffix}`, r.tracking !== undefined ? `${clampFloat(r.tracking, -0.05, 0.35, 0.03)}em` : (defaults.tracking !== undefined ? `${defaults.tracking}em` : ''));
    set(`--vsh-lh-${cssSuffix}`, r.lineHeight ? `${clampFloat(r.lineHeight, 0.9, 1.8, 1.15)}` : '');
    set(`--vsh-tab-${cssSuffix}`, r.tabular === false ? 'normal' : 'tabular-nums');
    set(`--vsh-col-${cssSuffix}`, r.color || '');
    set(`--vsh-stk-${cssSuffix}`, Number(r.strokeW || 0) > 0 ? `${clampFloat(r.strokeW, 0, 4, 0)}px ${r.strokeColor || '#000000'}` : '0px transparent');
    set(`--vsh-sh-${cssSuffix}`, Number(r.shadowOp || 0) > 0
      ? `0 ${clampNum(r.shadowY ?? 2, -12, 16, 2)}px ${clampNum(r.shadowBlur ?? 6, 0, 24, 6)}px rgba(0,0,0,${(clampNum(r.shadowOp, 0, 100, 50) / 100).toFixed(2)})`
      : 'none');
    if (roleKey === 'title') {
      set('--vsh-title-lines', clampNum(r.maxLines ?? 2, 1, 2, 2));
    }
  }

  function applyVisualTokens(hostEl, hv, rec, st, opts) {
    const ov = hv.overrides || {};
    const op = Math.max(0, Math.min(100, hv.bgOpacity)) / 100;
    const isTransparent = op <= 0.001 || ov.bgMode === 'transparent';
    const useScorebar = hv.headerMode === 'scorebar' && !embedFailed;

    // Attributes driving structural CSS archetypes, shapes, frames, dividers, medals & FX
    hostEl.dataset.vshDesign = rec.id || 't8-clash';
    hostEl.dataset.vshStyle = hv.styleMode;
    hostEl.dataset.vshArch = ov.archetype || rec.archetype || 'broadcast-split';
    hostEl.dataset.vshRowShape = ov.rowShape || rec.rowShape || 'rect';
    hostEl.dataset.vshLogoShape = ov.logoFrame || rec.logoFrame || 'rounded';
    hostEl.dataset.vshLogoFx = ov.logoFx || 'normal';
    hostEl.dataset.vshDivider = ov.divider || rec.divider || 'hairline';
    hostEl.dataset.vshDivBadge = ov.divShowBadge ? '1' : '0';
    hostEl.dataset.vshMedal = ov.medalStyle || rec.medalStyle || 'solid-pill';
    hostEl.dataset.vshPattern = ov.bgPattern || rec.bgPattern || 'none';
    hostEl.dataset.vshIndent = ov.indentMode || rec.indentMode || 'plumb';
    hostEl.dataset.vshLayout = hv.layoutMode || 'stacked';
    hostEl.dataset.vshBsides = ov.borderSides || rec.borderSides || 'all';
    hostEl.dataset.vshSheen = (ov.sheen !== undefined ? ov.sheen : rec.sheen) ? '1' : '0';
    hostEl.dataset.vshEntry = ov.entryAnim || rec.entryAnim || 'mirror-slide';
    hostEl.dataset.vshHeader = useScorebar ? 'scorebar' : 'minimal';
    hostEl.dataset.vshLogos = hv.showEventLogos ? '1' : '0';
    hostEl.dataset.vshTransparent = isTransparent ? '1' : '0';

    // Palette resolution (design recipe + live scorebar harmony when scorebar header active + overrides)
    let p1Col = ov.p1Color || rec.p1 || '#ff512f';
    let p2Col = ov.p2Color || rec.p2 || '#3b82f6';
    let accent = ov.accentColor || rec.accent || '#facc15';
    let isLight = Boolean(rec.lightSurface);
    let baseFontKey = rec.font || 'Barlow Condensed';

    if (hv.styleMode === 'adaptive' && useScorebar && cachedScorebarPalette && !ov.p1Color && !hv.design) {
      p1Col = cachedScorebarPalette.p1 || p1Col;
      p2Col = cachedScorebarPalette.p2 || p2Col;
      accent = cachedScorebarPalette.accent || accent;
    }

    const baseFontStack = resolveFontCss(baseFontKey, FONT_FALLBACKS[baseFontKey] || FONT_FALLBACKS['Barlow Condensed']);
    hostEl.dataset.vshLight = isLight ? '1' : '0';
    hostEl.style.setProperty('--vsh-p1', p1Col);
    hostEl.style.setProperty('--vsh-p2', p2Col);
    hostEl.style.setProperty('--vsh-accent', accent);
    hostEl.style.setProperty('--vsh-font-display', baseFontStack);

    // Surface background (transparent / solid / gradient / design atmosphere)
    if (isTransparent) {
      hostEl.style.setProperty('--vsh-surface', 'transparent');
    } else if (ov.bgMode === 'solid' && ov.bgColor1) {
      hostEl.style.setProperty('--vsh-surface', hexToRgba(ov.bgColor1, op) || ov.bgColor1);
    } else if (ov.bgMode === 'gradient' && ov.bgColor1 && ov.bgColor2) {
      hostEl.style.setProperty('--vsh-surface', `linear-gradient(${clampNum(ov.bgAngle ?? 135, 0, 360, 135)}deg, ${hexToRgba(ov.bgColor1, op) || ov.bgColor1}, ${hexToRgba(ov.bgColor2, op) || ov.bgColor2})`);
    } else if (rec.surfaceBg && op >= 0.99) {
      hostEl.style.setProperty('--vsh-surface', rec.surfaceBg);
    } else if (rec.surfaceBg) {
      // Scale surface opacity smoothly when < 100%
      const baseAlpha = isLight ? `rgba(246,248,252,${(op * 0.95).toFixed(2)})` : `rgba(8,11,20,${(op * 0.95).toFixed(2)})`;
      const p1Tint = hexToRgba(p1Col, Number((0.18 * op).toFixed(3))) || 'rgba(255,81,47,0.14)';
      const p2Tint = hexToRgba(p2Col, Number((0.18 * op).toFixed(3))) || 'rgba(59,130,246,0.14)';
      hostEl.style.setProperty('--vsh-surface', op > 0.72 ? rec.surfaceBg : `radial-gradient(ellipse 60% 88% at 20% 52%, ${p1Tint}, transparent 70%), radial-gradient(ellipse 60% 88% at 80% 52%, ${p2Tint}, transparent 70%), ${baseAlpha}`);
    } else {
      hostEl.style.setProperty('--vsh-surface', `rgba(8, 11, 20, ${(op * 0.95).toFixed(2)})`);
    }

    const cardOpVal = clampNum(ov.cardOpacity ?? rec.cardOpacity ?? 86, 0, 100, 86) / 100;
    const baseCardBg = ov.cardBg || rec.cardBg || (isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,22,38,0.86)');
    if (cardOpVal <= 0.01) {
      hostEl.style.setProperty('--vsh-card-bg', 'transparent');
    } else if (ov.cardBg && /^#[0-9a-fA-F]{6}$/.test(ov.cardBg)) {
      hostEl.style.setProperty('--vsh-card-bg', hexToRgba(ov.cardBg, cardOpVal));
    } else {
      hostEl.style.setProperty('--vsh-card-bg', baseCardBg);
    }

    hostEl.style.setProperty('--vsh-card-border', ov.cardBorder || rec.cardBorder || (isLight ? 'rgba(15,23,42,0.18)' : 'rgba(226,232,240,0.18)'));
    hostEl.style.setProperty('--vsh-text', ov.textColor || rec.textColor || (isLight ? '#0f172a' : '#f8fafc'));
    hostEl.style.setProperty('--vsh-muted', ov.mutedColor || rec.mutedColor || (isLight ? 'rgba(15,23,42,0.65)' : 'rgba(203,213,225,0.74)'));
    hostEl.style.setProperty('--vsh-divider', ov.divColor || rec.cardBorder || (isLight ? 'rgba(15,23,42,0.2)' : 'rgba(226,232,240,0.2)'));

    // Geometry, Margins, Columns & Millimetric Indents
    const logoSz = ov.logoSize !== undefined ? clampNum(ov.logoSize, 24, 96, 44) : (hv.logoSize !== DEFAULT_HISTORY_VIEW.logoSize ? hv.logoSize : (rec.logoSize || 44));
    const rowGapVal = ov.rowGap !== undefined ? clampNum(ov.rowGap, 2, 28, 8) : (hv.rowGap !== DEFAULT_HISTORY_VIEW.rowGap ? hv.rowGap : (rec.rowGap || 8));

    hostEl.style.setProperty('--vsh-logo-sz', `${logoSz}px`);
    hostEl.style.setProperty('--vsh-text-scale', (hv.textScale / 100).toFixed(3));
    hostEl.style.setProperty('--vsh-row-gap', `${rowGapVal}px`);
    hostEl.style.setProperty('--vsh-row-h', `${clampNum(ov.rowHeight ?? rec.rowHeight ?? 66, 42, 120, 66)}px`);
    hostEl.style.setProperty('--vsh-m-top', `${clampNum(ov.marginTop ?? 26, 0, 180, 26)}px`);
    hostEl.style.setProperty('--vsh-m-bot', `${clampNum(ov.marginBottom ?? 32, 0, 180, 32)}px`);
    hostEl.style.setProperty('--vsh-m-left', `${clampNum(ov.marginLeft ?? 56, 0, 240, 56)}px`);
    hostEl.style.setProperty('--vsh-m-right', `${clampNum(ov.marginRight ?? 56, 0, 240, 56)}px`);
    hostEl.style.setProperty('--vsh-col-gap', `${clampNum(ov.colGap ?? rec.colGap ?? 56, 12, 220, 56)}px`);
    hostEl.style.setProperty('--vsh-col-w', Number(ov.colWidth || 0) > 0 ? `${clampNum(ov.colWidth, 420, 920, 820)}px` : '1fr');
    hostEl.style.setProperty('--vsh-col-valign', ov.colVAlign === 'center' ? 'center' : (ov.colVAlign === 'bottom' ? 'end' : 'stretch'));

    const p1X = clampNum(ov.p1OffsetX ?? 0, -240, 240, 0);
    const p1Y = clampNum(ov.p1OffsetY ?? 0, -240, 240, 0);
    const p2X = hv.mirrorLock ? -p1X : clampNum(ov.p2OffsetX ?? 0, -240, 240, 0);
    const p2Y = hv.mirrorLock ? p1Y : clampNum(ov.p2OffsetY ?? 0, -240, 240, 0);
    hostEl.style.setProperty('--vsh-p1-x', `${p1X}px`);
    hostEl.style.setProperty('--vsh-p1-y', `${p1Y}px`);
    hostEl.style.setProperty('--vsh-p2-x', `${p2X}px`);
    hostEl.style.setProperty('--vsh-p2-y', `${p2Y}px`);

    hostEl.style.setProperty('--vsh-indent-outer', `${clampNum(ov.indentOuter ?? rec.indentOuter ?? 0, 0, 80, 0)}px`);
    hostEl.style.setProperty('--vsh-gap-lb', `${clampNum(ov.gapLogoBadge ?? rec.gapLogoBadge ?? 14, 0, 48, 14)}px`);
    hostEl.style.setProperty('--vsh-gap-bt', `${clampNum(ov.gapBadgeTitle ?? rec.gapBadgeTitle ?? 14, 0, 48, 14)}px`);
    hostEl.style.setProperty('--vsh-gap-tm', `${clampNum(ov.gapTitleMeta ?? rec.gapTitleMeta ?? 12, 0, 48, 12)}px`);
    hostEl.style.setProperty('--vsh-sub-indent', `${clampNum(ov.subIndent ?? 0, 0, 40, 0)}px`);
    hostEl.style.setProperty('--vsh-step-indent', `${clampNum(ov.stepIndent ?? rec.stepIndent ?? 0, 0, 24, 0)}px`);
    hostEl.style.setProperty('--vsh-pad-t', `${clampNum(ov.padTop ?? rec.padY ?? 10, 2, 32, 10)}px`);
    hostEl.style.setProperty('--vsh-pad-b', `${clampNum(ov.padBottom ?? rec.padY ?? 10, 2, 32, 10)}px`);
    hostEl.style.setProperty('--vsh-pad-l', `${clampNum(ov.padLeft ?? rec.padX ?? 14, 2, 48, 14)}px`);
    hostEl.style.setProperty('--vsh-pad-r', `${clampNum(ov.padRight ?? rec.padX ?? 14, 2, 48, 14)}px`);

    // Block offsets from WYSIWYG drag
    hostEl.style.setProperty('--vsh-hdr-x', `${clampNum(ov.hdrOffsetX ?? 0, -300, 300, 0)}px`);
    hostEl.style.setProperty('--vsh-hdr-y', `${clampNum(ov.hdrOffsetY ?? 0, -140, 180, 0)}px`);
    hostEl.style.setProperty('--vsh-sec-x', `${clampNum(ov.secOffsetX ?? 0, -180, 180, 0)}px`);
    hostEl.style.setProperty('--vsh-sec-y', `${clampNum(ov.secOffsetY ?? 0, -120, 120, 0)}px`);
    hostEl.style.setProperty('--vsh-plm-x', `${clampNum(ov.plmOffsetX ?? 0, -240, 240, 0)}px`);
    hostEl.style.setProperty('--vsh-plm-y', `${clampNum(ov.plmOffsetY ?? 0, -240, 240, 0)}px`);
    hostEl.style.setProperty('--vsh-mh-x', `${clampNum(ov.mhOffsetX ?? 0, -240, 240, 0)}px`);
    hostEl.style.setProperty('--vsh-mh-y', `${clampNum(ov.mhOffsetY ?? 0, -240, 240, 0)}px`);
    hostEl.style.setProperty('--vsh-sum-x', `${clampNum(ov.sumOffsetX ?? 0, -240, 240, 0)}px`);
    hostEl.style.setProperty('--vsh-sum-y', `${clampNum(ov.sumOffsetY ?? 0, -120, 180, 0)}px`);

    // Shapes, Borders, Medals
    hostEl.style.setProperty('--vsh-card-rad', `${clampNum(ov.cardRadius ?? rec.cardRadius ?? 8, 0, 48, 8)}px`);
    hostEl.style.setProperty('--vsh-bw', `${clampNum(ov.borderWidth ?? rec.borderWidth ?? 1, 0, 6, 1)}px`);
    hostEl.style.setProperty('--vsh-blur', `${clampNum(ov.blurPx ?? rec.blurPx ?? 0, 0, 28, 0)}px`);
    hostEl.style.setProperty('--vsh-skew', `${clampNum(ov.skewDeg ?? rec.skewDeg ?? 0, -15, 15, 0)}deg`);
    hostEl.style.setProperty('--vsh-chamfer', `${clampNum(ov.chamferPx ?? rec.chamferPx ?? 12, 0, 32, 12)}px`);
    hostEl.style.setProperty('--vsh-medal-scale', (clampNum(ov.medalScale ?? 100, 70, 145, 100) / 100).toFixed(2));
    hostEl.style.setProperty('--vsh-badge-w', `${Math.round(86 * (clampNum(ov.medalScale ?? 100, 70, 145, 100) / 100))}px`);

    // Row Event Logo Fine Controls
    hostEl.style.setProperty('--vsh-logo-izoom', (clampNum(ov.logoInnerZoom ?? 100, 50, 220, 100) / 100).toFixed(2));
    hostEl.style.setProperty('--vsh-logo-ix', `${clampNum(ov.logoInnerX ?? 0, -24, 24, 0)}px`);
    hostEl.style.setProperty('--vsh-logo-iy', `${clampNum(ov.logoInnerY ?? 0, -24, 24, 0)}px`);
    hostEl.style.setProperty('--vsh-logo-fit', ov.logoFit === 'cover' ? 'cover' : 'contain');
    hostEl.style.setProperty('--vsh-logo-pad', `${clampNum(ov.logoPad ?? rec.logoPad ?? 4, 0, 16, 4)}px`);
    hostEl.style.setProperty('--vsh-logo-bw', `${clampNum(ov.logoBorderW ?? 1, 0, 5, 1)}px`);
    hostEl.style.setProperty('--vsh-logo-rad', `${clampNum(ov.logoRadius ?? 7, 0, 48, 7)}px`);
    if (ov.logoBorderColor) hostEl.style.setProperty('--vsh-logo-bc', ov.logoBorderColor);
    else hostEl.style.removeProperty('--vsh-logo-bc');
    if (ov.logoBgColor) hostEl.style.setProperty('--vsh-logo-bg', ov.logoBgColor);
    else hostEl.style.removeProperty('--vsh-logo-bg');
    hostEl.style.setProperty('--vsh-logo-glow', `${clampNum(ov.logoGlow ?? 0, 0, 24, 0)}px`);

    // Global Tournament Logo
    hostEl.style.setProperty('--vsh-glogo-x', `${clampNum(ov.globalLogoX ?? 0, -900, 900, 0)}px`);
    hostEl.style.setProperty('--vsh-glogo-y', `${clampNum(ov.globalLogoY ?? 0, -480, 480, 0)}px`);
    hostEl.style.setProperty('--vsh-glogo-sz', `${clampNum(ov.globalLogoSize ?? 220, 48, 680, 220)}px`);
    hostEl.style.setProperty('--vsh-glogo-op', (clampNum(ov.globalLogoOpacity ?? 16, 0, 100, 16) / 100).toFixed(2));
    hostEl.style.setProperty('--vsh-glogo-rot', `${clampNum(ov.globalLogoRotate ?? 0, -180, 180, 0)}deg`);
    hostEl.style.setProperty('--vsh-glogo-blend', ov.globalLogoBlend || 'normal');
    hostEl.style.setProperty('--vsh-glogo-glow', `${clampNum(ov.globalLogoGlow ?? 0, 0, 32, 0)}px`);

    // Header (Scorebar embed crop/scale/offset & Native Header)
    hostEl.style.setProperty('--vsh-sb-h', `${clampNum(ov.sbHeight ?? 174, 96, 320, 174)}px`);
    hostEl.style.setProperty('--vsh-sb-scale', (clampNum(ov.sbScale ?? 100, 65, 135, 100) / 100).toFixed(3));
    hostEl.style.setProperty('--vsh-sb-x', `${clampNum(ov.sbOffsetX ?? 0, -320, 320, 0)}px`);
    hostEl.style.setProperty('--vsh-sb-y', `${clampNum(ov.sbOffsetY ?? 0, -140, 140, 0)}px`);
    hostEl.style.setProperty('--vsh-sb-crop-top', `${-clampNum(ov.sbCropTop ?? 0, 0, 120, 0)}px`);
    hostEl.style.setProperty('--vsh-sb-align', ov.sbAlign || 'top center');

    hostEl.style.setProperty('--vsh-min-h', `${clampNum(ov.minHeight ?? 122, 76, 220, 122)}px`);
    hostEl.style.setProperty('--vsh-min-av-sz', `${clampNum(ov.minAvatarSize ?? 60, 36, 110, 60)}px`);
    hostEl.style.setProperty('--vsh-min-av-zoom', (clampNum(ov.minAvatarZoom ?? 100, 70, 200, 100) / 100).toFixed(2));
    hostEl.style.setProperty('--vsh-min-av-x', `${clampNum(ov.minAvatarX ?? 0, -30, 30, 0)}px`);
    hostEl.style.setProperty('--vsh-min-av-y', `${clampNum(ov.minAvatarY ?? 0, -30, 30, 0)}px`);
    hostEl.style.setProperty('--vsh-min-vs-sz', `${clampNum(ov.minVsSize ?? 34, 20, 64, 34)}px`);
    if (ov.minBgColor) hostEl.style.setProperty('--vsh-min-bg', ov.minBgColor);
    else hostEl.style.removeProperty('--vsh-min-bg');

    // Central Divider
    hostEl.style.setProperty('--vsh-div-w', `${clampNum(ov.divWidth ?? 2, 1, 14, 2)}px`);
    hostEl.style.setProperty('--vsh-div-h', `${clampNum(ov.divHeightPct ?? 100, 20, 100, 100)}%`);
    hostEl.style.setProperty('--vsh-div-op', (clampNum(ov.divOpacity ?? 100, 0, 100, 100) / 100).toFixed(2));
    hostEl.style.setProperty('--vsh-div-x', `${clampNum(ov.divOffsetX ?? 0, -240, 240, 0)}px`);
    hostEl.style.setProperty('--vsh-div-glow', `${clampNum(ov.divGlow ?? rec.accentGlow ?? 16, 0, 48, 16)}px`);
    if (ov.divColor) hostEl.style.setProperty('--vsh-div-col', ov.divColor);
    else hostEl.style.removeProperty('--vsh-div-col');

    // FX, Patterns, Vignette, Entry Motion & Scroll Mask
    hostEl.style.setProperty('--vsh-pat-op', (clampNum(ov.patternOpacity ?? 14, 0, 80, 14) / 100).toFixed(2));
    hostEl.style.setProperty('--vsh-vignette', (clampNum(ov.vignette ?? rec.vignette ?? 28, 0, 90, 28) / 100).toFixed(2));
    hostEl.style.setProperty('--vsh-accent-glow', `${clampNum(ov.accentGlow ?? rec.accentGlow ?? 20, 0, 64, 20)}px`);
    hostEl.style.setProperty('--vsh-entry-ms', `${clampNum(ov.entryMs ?? rec.entryMs ?? 420, 120, 1200, 420)}ms`);
    hostEl.style.setProperty('--vsh-stagger-ms', `${clampNum(ov.staggerMs ?? rec.staggerMs ?? 45, 0, 160, 45)}ms`);
    hostEl.style.setProperty('--vsh-scroll-mask', `${clampNum(ov.scrollMaskPct ?? 4, 0, 14, 4)}%`);

    // 6 Independent Typography Roles
    const typo = (ov.typography && typeof ov.typography === 'object') ? ov.typography : {};
    applyRoleTypography(hostEl, 'names', 'names', typo.names, baseFontStack, { size: 38, weight: 900, tracking: 0.02, transform: 'uppercase' });
    applyRoleTypography(hostEl, 'section', 'sec', typo.section, baseFontStack, { size: 17, weight: 900, tracking: 0.16, transform: 'uppercase' });
    applyRoleTypography(hostEl, 'rank', 'rank', typo.rank, baseFontStack, { size: rec.badgeSize || 16, weight: 900, tracking: 0.03 });
    applyRoleTypography(hostEl, 'title', 'title', typo.title, baseFontStack, { size: rec.titleSize || 21, weight: 800, tracking: rec.tracking ?? 0.03, transform: rec.upper === false ? 'none' : 'uppercase' });
    applyRoleTypography(hostEl, 'meta', 'meta', typo.meta, baseFontStack, { size: rec.metaSize || 13, weight: 700, tracking: 0.06, transform: 'uppercase' });
    applyRoleTypography(hostEl, 'h2h', 'h2h', typo.h2h, baseFontStack, { size: 15, weight: 800, tracking: 0.06, transform: 'uppercase' });
  }

  function ensureShell(hostEl, isExport) {
    if (hostEl.querySelector('.vsh-shell')) return;
    const embedSrc = isExport ? 'index.html?embed=history-header&export=1' : 'index.html?embed=history-header';
    hostEl.innerHTML = `
      <div class="vsh-shell">
        <div class="vsh-bg-pattern" aria-hidden="true"></div>
        <div class="vsh-vignette" aria-hidden="true"></div>
        <div class="vsh-global-logo" id="vsh-global-logo" data-vsh-el="global-logo"><img id="vsh-global-logo-img" alt="" crossorigin="anonymous" /></div>
        <header class="vsh-header-slot" data-vsh-el="header">
          <div class="vsh-header-scorebar" id="vsh-header-scorebar">
            <iframe id="vsh-sb-embed" class="vsh-sb-embed" src="about:blank" data-embed-src="${embedSrc}" title="Active Scorebar Header" tabindex="-1"></iframe>
          </div>
          <div class="vsh-header-minimal" id="vsh-header-minimal"></div>
        </header>
        <div class="vsh-summary-bar" id="vsh-summary-bar" data-vsh-el="summary-bar"></div>
        <main class="vsh-columns">
          <section class="vsh-col is-left" data-side="p1" data-vsh-el="p1-col" aria-label="Player 1 History">
            <div class="vsh-col-viewport"><div class="vsh-col-track" id="vsh-track-p1"></div></div>
          </section>
          <div class="vsh-center-rail" data-vsh-el="divider" aria-hidden="true">
            <div class="vsh-spine-dots"><span class="vsh-spine-dot"></span><span class="vsh-spine-dot"></span><span class="vsh-spine-dot"></span><span class="vsh-spine-dot"></span><span class="vsh-spine-dot"></span></div>
            <span class="vsh-div-crest">VS</span>
          </div>
          <section class="vsh-col is-right" data-side="p2" data-vsh-el="p2-col" aria-label="Player 2 History">
            <div class="vsh-col-viewport"><div class="vsh-col-track" id="vsh-track-p2"></div></div>
          </section>
        </main>
        <div class="vsh-guides-layer" id="vsh-guides-layer" aria-hidden="true">
          <div class="vsh-guide-grid"></div>
          <div class="vsh-guide-action"></div>
          <div class="vsh-guide-title"></div>
          <div class="vsh-guide-center"></div>
          <div class="vsh-guide-indents"></div>
        </div>
        <div class="vsh-drag-pill" id="vsh-drag-pill"></div>
      </div>`;

    const fr = hostEl.querySelector('#vsh-sb-embed');
    if (fr) {
      fr.addEventListener('error', () => {
        embedFailed = true;
        hostEl.dataset.vshHeader = 'minimal';
      });
      fr.addEventListener('load', () => {
        if (lastEmbedStateJson && fr.contentWindow) {
          try { fr.contentWindow.postMessage({ type: 'state-update', state: JSON.parse(lastEmbedStateJson) }, '*'); } catch {}
        }
      });
    }
  }

  function applyGuides(hostEl, guides, isPreview, isExport) {
    if (guides && typeof guides === 'object') {
      activeGuides = {
        action: Boolean(guides.action),
        title: Boolean(guides.title),
        grid: Boolean(guides.grid),
        center: Boolean(guides.center),
        indents: Boolean(guides.indents)
      };
    }
    const el = hostEl?.querySelector('#vsh-guides-layer');
    if (!el) return;
    // STRICT RULE: Guides NEVER appear in OBS or PNG export!
    if (!isPreview || isExport) {
      el.classList.remove('has-any');
      return;
    }
    el.dataset.action = activeGuides.action ? '1' : '0';
    el.dataset.title = activeGuides.title ? '1' : '0';
    el.dataset.grid = activeGuides.grid ? '1' : '0';
    el.dataset.center = activeGuides.center ? '1' : '0';
    el.dataset.indents = activeGuides.indents ? '1' : '0';
    const anyOn = activeGuides.action || activeGuides.title || activeGuides.grid || activeGuides.center || activeGuides.indents;
    el.classList.toggle('has-any', anyOn);
  }

  function replayEntryAnim(hostEl) {
    if (!hostEl) return;
    hostEl.classList.remove('is-animating');
    void hostEl.offsetWidth;
    hostEl.classList.add('is-animating');
  }

  function pushToScorebarEmbed(hostEl, st, isExport) {
    const fr = hostEl.querySelector('#vsh-sb-embed');
    if (!fr) return;
    const targetSrc = fr.dataset.embedSrc || (isExport ? 'index.html?embed=history-header&export=1' : 'index.html?embed=history-header');
    if (fr.getAttribute('src') === 'about:blank') {
      fr.setAttribute('src', targetSrc);
    }
    const { p1, p2, round, format } = resolveActivePlayers(st);
    const embedState = {
      ...st,
      p1: { ...(st.p1 || {}), ...p1 },
      p2: { ...(st.p2 || {}), ...p2 },
      round: round || st.round || '',
      format: format || st.format || '',
      visible: true,
      scorebarMode: 'normal',
      showBottomBar: false,
      showCommentators: false
    };
    const json = JSON.stringify(embedState);
    if (json !== lastEmbedStateJson) {
      lastEmbedStateJson = json;
      try { fr.contentWindow?.postMessage({ type: 'state-update', state: embedState }, '*'); } catch {}
    }
  }

  function forwardEmbedAux(hostEl, msg) {
    const fr = hostEl?.querySelector('#vsh-sb-embed');
    if (!fr || !fr.contentWindow || fr.getAttribute('src') === 'about:blank') return;
    try { fr.contentWindow.postMessage(msg, '*'); } catch {}
  }

  function onScorebarPalette(palette, hostEl, st, opts) {
    if (!palette || typeof palette !== 'object') return;
    cachedScorebarPalette = palette;
    if (hostEl && st) {
      const hv = normalizeHistoryView(st?.vs?.historyView);
      const rec = resolveEffectiveRecipe(hv, st, opts);
      applyVisualTokens(hostEl, hv, rec, st, opts || {});
    }
  }

  function render(hostEl, st, opts = {}) {
    if (!hostEl || !st) return;
    const vs = st.vs || {};
    const hv = normalizeHistoryView(vs.historyView);
    const ov = hv.overrides || {};
    const rec = resolveEffectiveRecipe(hv, st, opts);
    const isExport = Boolean(opts.isExport);
    const isPreview = Boolean(opts.isPreview);

    ensureShell(hostEl, isExport);
    applyVisualTokens(hostEl, hv, rec, st, opts);
    applyGuides(hostEl, null, isPreview, isExport);

    const { p1, p2, round, format } = resolveActivePlayers(st);
    const useScorebar = hv.headerMode === 'scorebar' && !embedFailed;

    const sbWrap = hostEl.querySelector('#vsh-header-scorebar');
    const minWrap = hostEl.querySelector('#vsh-header-minimal');
    if (sbWrap) sbWrap.style.display = useScorebar ? 'block' : 'none';
    if (minWrap) {
      minWrap.style.display = useScorebar ? 'none' : 'flex';
      if (!useScorebar) {
        minWrap.innerHTML = buildMinimalHeaderHtml(p1, p2, round, format, st, ov, opts);
      }
    }
    if (useScorebar) pushToScorebarEmbed(hostEl, st, isExport);

    // Global Tournament Logo
    const gLogoWrap = hostEl.querySelector('#vsh-global-logo');
    const gLogoImg = hostEl.querySelector('#vsh-global-logo-img');
    if (gLogoWrap && gLogoImg) {
      const resolveAvatar = opts.resolveAvatarSrc || ((u) => u || '');
      const rawUrl = (vs.logoSource !== 'none' ? vs.logoUrl : '') || (st?.eventBar?.logoSource !== 'none' ? st?.eventBar?.logoUrl : '') || '';
      const resolvedUrl = resolveAvatar(rawUrl);
      const showGLogo = Boolean(ov.showGlobalLogo && resolvedUrl);
      gLogoWrap.classList.toggle('is-visible', showGLogo);
      gLogoWrap.classList.toggle('is-front', ov.globalLogoLayer === 'front');
      if (showGLogo && gLogoImg.getAttribute('src') !== resolvedUrl) {
        gLogoImg.setAttribute('src', resolvedUrl);
      }
    }

    const p1Stats = resolveSideStats('p1', p1, vs);
    const p2Stats = resolveSideStats('p2', p2, vs);

    // Real-Data Summary & H2H Ribbon
    const sumEl = hostEl.querySelector('#vsh-summary-bar');
    if (sumEl) {
      const sumHtml = hv.showSummaryBar ? buildSummaryBarHtml(p1Stats, p2Stats, opts.h2h) : '';
      sumEl.classList.toggle('is-visible', Boolean(sumHtml));
      if (sumEl.innerHTML !== sumHtml) sumEl.innerHTML = sumHtml;
    }

    const carouselOpts = opts.carouselOpts || null;
    if (carouselOpts) {
      scrollPaused = Boolean(carouselOpts.paused);
      activeCarouselScrollOpts = carouselOpts;
    } else {
      scrollPaused = false;
      activeCarouselScrollOpts = null;
    }

    const scrollSpeed = clampNum(ov.scrollSpeed ?? 32, 14, 96, 32);
    let rebuiltAny = false;
    const waitKey = carouselOpts?.waitForScroll ? '1' : '0';
    for (const [side, pl, sideStats] of [['p1', p1, p1Stats], ['p2', p2, p2Stats]]) {
      const track = hostEl.querySelector(`#vsh-track-${side}`);
      if (!track) continue;
      const html = buildColumnHtml(side, pl, sideStats, hv, st, opts);
      const sig = `${hv.autoScroll}|${hv.layoutMode}|${hv.heroPeak}|${hv.logoSize}|${hv.textScale}|${hv.rowGap}|${hv.styleMode}|${rec.id}|${useScorebar}|${waitKey}|${scrollSpeed}|${html}`;
      if (lastColSig[side] !== sig) {
        lastColSig[side] = sig;
        track.innerHTML = html;
        rebuiltAny = true;
      }
    }

    if (rebuiltAny) {
      requestAnimationFrame(() => {
        setupColumnScroll('p1', hostEl, hv, scrollSpeed, isExport, carouselOpts);
        setupColumnScroll('p2', hostEl, hv, scrollSpeed, isExport, carouselOpts);
        notifyCarouselScrollMeasure(carouselOpts, scrollSpeed);
      });
    } else if (carouselOpts) {
      requestAnimationFrame(() => notifyCarouselScrollMeasure(carouselOpts, scrollSpeed));
    }
  }

  global.FGC_VS_HISTORY_ENGINE = {
    DEFAULT_HISTORY_VIEW,
    normalizeHistoryView,
    resolveEffectiveRecipe,
    render,
    stopAllScrolls,
    setScrollPaused,
    applyGuides,
    replayEntryAnim,
    onScorebarPalette,
    forwardEmbedAux,
    getScrollState: () => ({
      p1: scrollRunners.p1 ? { active: true, maxY: scrollRunners.p1.maxY } : { active: false, maxY: 0 },
      p2: scrollRunners.p2 ? { active: true, maxY: scrollRunners.p2.maxY } : { active: false, maxY: 0 }
    })
  };
})(typeof window !== 'undefined' ? window : globalThis);
