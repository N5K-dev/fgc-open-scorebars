// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — 48 Unique VS History / Player Dossier Design Adaptations
 * 1:1 structural & art-direction mapping for EVERY design in vs-designs.js across
 * 12 distinct architectural archetypes, 10 row shapes, 8 logo frame shapes,
 * 7 central dividers, 7 medal/W-L treatments, unique proportions, indents & FX.
 * Zero external dependencies, 100% offline.
 */
(function initFgcVsHistoryDesigns(global) {
  'use strict';

  const ARCHETYPES = [
    { id: 'broadcast-split',   label: 'Broadcast Split',   icon: '📺', desc: 'Mirrored broadcast plaques with bold outer accent bars and TV hierarchy.' },
    { id: 'editorial-hairline',label: 'Editorial Hairline',icon: '📰', desc: 'Pure gallery minimalism: 1px hairlines, generous breathing room, crisp display type.' },
    { id: 'chamfer-hud',       label: 'Chamfer Cyber HUD', icon: '🔷', desc: '45° chamfered clip-path rows, technical corner brackets & precision telemetry.' },
    { id: 'diagonal-velocity', label: 'Diagonal Velocity', icon: '⚡', desc: 'Skewed dynamic speed rows, angled outer stripes & diagonal rift divider.' },
    { id: 'spine-timeline',    label: 'Spine Timeline',    icon: '📍', desc: 'Central chronological spine with milestone nodes radiating outward to P1/P2.' },
    { id: 'monolith-pillars',  label: 'Monolith Pillars',  icon: '🏛️', desc: 'Two architectural vertical column monoliths with elevated section headers.' },
    { id: 'neo-brutalist',     label: 'Neo-Brutalist',     icon: '🧱', desc: 'Heavy ink borders, solid hard offset drop-shadows & bold poster contrast.' },
    { id: 'retro-arcade',      label: 'Retro Arcade CRT',  icon: '🕹️', desc: 'Cabinet bevel double-borders, phosphor CRT scanlines & coin-seal medals.' },
    { id: 'frosted-glass',     label: 'Frosted Glass',     icon: '🧊', desc: 'Suspended translucent glass cards with backdrop blur and luminous edges.' },
    { id: 'comic-ribbon',      label: 'Comic Ink Ribbon',  icon: '💥', desc: 'Angular ink-stroke ribbons, halftone atmosphere & punchy impact badges.' },
    { id: 'prestige-finals',   label: 'Prestige Finals',   icon: '👑', desc: 'Grand Finals double-frames, subtle metallic foil sheen & championship poise.' },
    { id: 'compact-ledger',    label: 'Compact Ledger',    icon: '📋', desc: 'High-density straight-plumb data ledger built for deep tournament histories.' }
  ];

  const ROW_SHAPES = [
    'rect', 'rounded', 'chamfer', 'slanted', 'notched',
    'ribbon', 'underline-open', 'double-frame', 'pill', 'bracketed'
  ];

  const LOGO_FRAMES = [
    'circle', 'square', 'rounded', 'hex', 'diamond', 'shield', 'slanted', 'frameless'
  ];

  const DIVIDER_STYLES = [
    'hairline', 'double-line', 'glow-beam', 'timeline-spine', 'vs-crest', 'diagonal-slash', 'none'
  ];

  const MEDAL_STYLES = [
    'foil', 'ring', 'side-ribbon', 'coin-seal', 'solid-pill', 'outline', 'minimal-num'
  ];

  const ENTRY_ANIMS = [
    'mirror-slide', 'diag-curtain', 'stagger-rise', 'snap-pop', 'clean-fade'
  ];

  const BG_PATTERNS = [
    'none', 'grid', 'halftone', 'scanlines', 'grain', 'diagonal'
  ];

  // Archetype architectural defaults (overridden uniquely by each of the 48 presets below)
  const ARCH_DEFAULTS = {
    'broadcast-split':    { rowHeight: 68, rowGap: 10, colGap: 56, padX: 16, padY: 10, cardRadius: 8,  cardOpacity: 88, blurPx: 0,  borderWidth: 1, borderSides: 'outer-accent', skewDeg: 0,  chamferPx: 0,  logoSize: 44, logoPad: 4,  titleSize: 21, metaSize: 13, badgeSize: 16, tracking: 0.03, upper: true,  indentOuter: 0,  gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12, stepIndent: 0,  vignette: 32, sheen: false, accentGlow: 28, entryMs: 420, staggerMs: 48 },
    'editorial-hairline': { rowHeight: 64, rowGap: 6,  colGap: 74, padX: 10, padY: 11, cardRadius: 0,  cardOpacity: 0,  blurPx: 0,  borderWidth: 1, borderSides: 'bottom',       skewDeg: 0,  chamferPx: 0,  logoSize: 40, logoPad: 2,  titleSize: 22, metaSize: 13, badgeSize: 15, tracking: 0.06, upper: true,  indentOuter: 4,  gapLogoBadge: 16, gapBadgeTitle: 18, gapTitleMeta: 16, stepIndent: 0,  vignette: 14, sheen: false, accentGlow: 0,  entryMs: 520, staggerMs: 55 },
    'chamfer-hud':        { rowHeight: 66, rowGap: 9,  colGap: 58, padX: 18, padY: 9,  cardRadius: 0,  cardOpacity: 86, blurPx: 4,  borderWidth: 2, borderSides: 'all',          skewDeg: 0,  chamferPx: 14, logoSize: 44, logoPad: 5,  titleSize: 20, metaSize: 12, badgeSize: 15, tracking: 0.08, upper: true,  indentOuter: 2,  gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12, stepIndent: 0,  vignette: 38, sheen: true,  accentGlow: 42, entryMs: 360, staggerMs: 40 },
    'diagonal-velocity':  { rowHeight: 66, rowGap: 10, colGap: 64, padX: 22, padY: 9,  cardRadius: 4,  cardOpacity: 90, blurPx: 0,  borderWidth: 2, borderSides: 'outer-accent', skewDeg: -8, chamferPx: 0,  logoSize: 44, logoPad: 3,  titleSize: 21, metaSize: 13, badgeSize: 16, tracking: 0.04, upper: true,  indentOuter: 6,  gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12, stepIndent: 6,  vignette: 40, sheen: true,  accentGlow: 38, entryMs: 340, staggerMs: 38 },
    'spine-timeline':     { rowHeight: 70, rowGap: 12, colGap: 88, padX: 16, padY: 10, cardRadius: 10, cardOpacity: 82, blurPx: 6,  borderWidth: 1, borderSides: 'inner-accent', skewDeg: 0,  chamferPx: 0,  logoSize: 42, logoPad: 4,  titleSize: 20, metaSize: 13, badgeSize: 16, tracking: 0.03, upper: true,  indentOuter: 0,  gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12, stepIndent: 0,  vignette: 30, sheen: false, accentGlow: 32, entryMs: 460, staggerMs: 60 },
    'monolith-pillars':   { rowHeight: 68, rowGap: 8,  colGap: 48, padX: 18, padY: 11, cardRadius: 6,  cardOpacity: 74, blurPx: 8,  borderWidth: 1, borderSides: 'top-bottom',   skewDeg: 0,  chamferPx: 0,  logoSize: 46, logoPad: 5,  titleSize: 22, metaSize: 13, badgeSize: 16, tracking: 0.05, upper: true,  indentOuter: 4,  gapLogoBadge: 16, gapBadgeTitle: 16, gapTitleMeta: 14, stepIndent: 0,  vignette: 42, sheen: false, accentGlow: 20, entryMs: 480, staggerMs: 50 },
    'neo-brutalist':      { rowHeight: 72, rowGap: 13, colGap: 60, padX: 16, padY: 10, cardRadius: 2,  cardOpacity: 96, blurPx: 0,  borderWidth: 3, borderSides: 'all',          skewDeg: 0,  chamferPx: 0,  logoSize: 48, logoPad: 4,  titleSize: 22, metaSize: 13, badgeSize: 17, tracking: 0.02, upper: true,  indentOuter: 0,  gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12, stepIndent: 0,  vignette: 16, sheen: false, accentGlow: 0,  entryMs: 280, staggerMs: 36 },
    'retro-arcade':       { rowHeight: 68, rowGap: 10, colGap: 56, padX: 16, padY: 9,  cardRadius: 4,  cardOpacity: 92, blurPx: 0,  borderWidth: 2, borderSides: 'all',          skewDeg: 0,  chamferPx: 6,  logoSize: 46, logoPad: 4,  titleSize: 20, metaSize: 12, badgeSize: 16, tracking: 0.07, upper: true,  indentOuter: 2,  gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12, stepIndent: 0,  vignette: 46, sheen: false, accentGlow: 44, entryMs: 320, staggerMs: 42 },
    'frosted-glass':      { rowHeight: 70, rowGap: 12, colGap: 64, padX: 18, padY: 11, cardRadius: 16, cardOpacity: 62, blurPx: 14, borderWidth: 1, borderSides: 'all',          skewDeg: 0,  chamferPx: 0,  logoSize: 46, logoPad: 5,  titleSize: 21, metaSize: 13, badgeSize: 15, tracking: 0.03, upper: false, indentOuter: 2,  gapLogoBadge: 16, gapBadgeTitle: 15, gapTitleMeta: 14, stepIndent: 0,  vignette: 22, sheen: false, accentGlow: 26, entryMs: 500, staggerMs: 52 },
    'comic-ribbon':       { rowHeight: 70, rowGap: 11, colGap: 62, padX: 20, padY: 10, cardRadius: 4,  cardOpacity: 94, blurPx: 0,  borderWidth: 3, borderSides: 'all',          skewDeg: -5, chamferPx: 10, logoSize: 48, logoPad: 4,  titleSize: 22, metaSize: 13, badgeSize: 17, tracking: 0.04, upper: true,  indentOuter: 4,  gapLogoBadge: 14, gapBadgeTitle: 14, gapTitleMeta: 12, stepIndent: 5,  vignette: 26, sheen: true,  accentGlow: 30, entryMs: 300, staggerMs: 35 },
    'prestige-finals':    { rowHeight: 72, rowGap: 11, colGap: 66, padX: 18, padY: 11, cardRadius: 6,  cardOpacity: 90, blurPx: 6,  borderWidth: 2, borderSides: 'all',          skewDeg: 0,  chamferPx: 8,  logoSize: 46, logoPad: 5,  titleSize: 22, metaSize: 13, badgeSize: 16, tracking: 0.06, upper: true,  indentOuter: 2,  gapLogoBadge: 16, gapBadgeTitle: 16, gapTitleMeta: 14, stepIndent: 0,  vignette: 44, sheen: true,  accentGlow: 36, entryMs: 460, staggerMs: 50 },
    'compact-ledger':     { rowHeight: 54, rowGap: 5,  colGap: 48, padX: 12, padY: 6,  cardRadius: 4,  cardOpacity: 78, blurPx: 0,  borderWidth: 1, borderSides: 'outer-accent', skewDeg: 0,  chamferPx: 0,  logoSize: 36, logoPad: 3,  titleSize: 18, metaSize: 12, badgeSize: 14, tracking: 0.04, upper: true,  indentOuter: 0,  gapLogoBadge: 10, gapBadgeTitle: 12, gapTitleMeta: 10, stepIndent: 0,  vignette: 24, sheen: false, accentGlow: 14, entryMs: 300, staggerMs: 28 }
  };

  /**
   * Explicit 1:1 unique art-direction recipe for ALL 48 VS Designs in vs-designs.js.
   * Every single design has a provably unique structural & visual signature:
   * (archetype + rowShape + logoFrame + divider + medalStyle + bgPattern + entryAnim + indentMode + font + proportions).
   */
  const RAW_HISTORY_RECIPES = {
    // ── 1. ARCADE & POP (8) ──────────────────────────────────────────────────
    'arcade-pop': {
      archetype: 'neo-brutalist', rowShape: 'notched', logoFrame: 'square', divider: 'vs-crest',
      medalStyle: 'solid-pill', bgPattern: 'halftone', entryAnim: 'snap-pop', indentMode: 'plumb',
      rowHeight: 72, logoSize: 48, borderWidth: 3, chamferPx: 10, accentGlow: 10, sheen: false,
      surfaceBg: 'radial-gradient(circle at 50% 35%, rgba(255,224,58,0.92), rgba(245,184,0,0.95) 70%, rgba(212,146,0,0.98))',
      cardBg: 'rgba(12,12,14,0.96)', cardBorder: '#0a0b10', textColor: '#ffffff', mutedColor: 'rgba(255,236,153,0.82)', lightSurface: false
    },
    'retro-1997': {
      archetype: 'retro-arcade', rowShape: 'double-frame', logoFrame: 'diamond', divider: 'double-line',
      medalStyle: 'coin-seal', bgPattern: 'scanlines', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 68, logoSize: 44, borderWidth: 2, accentGlow: 40, sheen: true,
      surfaceBg: 'linear-gradient(90deg, rgba(23,37,84,0.96) 0%, rgba(7,13,36,0.98) 50%, rgba(127,29,29,0.96) 100%)',
      cardBg: 'rgba(12,24,64,0.92)', cardBorder: '#facc15', textColor: '#ffffff', mutedColor: '#fde68a'
    },
    'comic-bam': {
      archetype: 'comic-ribbon', rowShape: 'slanted', logoFrame: 'slanted', divider: 'diagonal-slash',
      medalStyle: 'side-ribbon', bgPattern: 'halftone', entryAnim: 'diag-curtain', indentMode: 'cascade',
      rowHeight: 72, logoSize: 48, skewDeg: -7, stepIndent: 8, borderWidth: 3, sheen: true,
      surfaceBg: 'linear-gradient(125deg, rgba(255,42,85,0.92) 0%, rgba(255,107,0,0.86) 49%, rgba(0,212,255,0.86) 51%, rgba(37,99,235,0.94) 100%)',
      cardBg: 'rgba(11,11,18,0.96)', cardBorder: '#ffe600', textColor: '#ffffff', mutedColor: '#fef08a'
    },
    'street-graffiti': {
      archetype: 'diagonal-velocity', rowShape: 'ribbon', logoFrame: 'hex', divider: 'diagonal-slash',
      medalStyle: 'solid-pill', bgPattern: 'diagonal', entryAnim: 'diag-curtain', indentMode: 'cascade',
      rowHeight: 70, logoSize: 46, skewDeg: 7, stepIndent: 10, borderWidth: 2, accentGlow: 42, sheen: true,
      surfaceBg: 'radial-gradient(circle at 24% 40%, rgba(255,0,127,0.34), rgba(16,6,20,0.96) 55%), radial-gradient(circle at 76% 40%, rgba(132,204,22,0.3), rgba(7,16,9,0.96) 55%)',
      cardBg: 'rgba(14,10,22,0.94)', cardBorder: '#a3e635', textColor: '#ffffff', mutedColor: '#d9f99d'
    },
    'gold-coin': {
      archetype: 'retro-arcade', rowShape: 'bracketed', logoFrame: 'circle', divider: 'vs-crest',
      medalStyle: 'foil', bgPattern: 'grid', entryAnim: 'snap-pop', indentMode: 'plumb',
      rowHeight: 68, logoSize: 46, borderWidth: 2, accentGlow: 36, sheen: true,
      surfaceBg: 'radial-gradient(circle at 50% 42%, rgba(74,55,16,0.92), rgba(16,12,6,0.97) 68%, rgba(7,6,4,0.99))',
      cardBg: 'rgba(24,19,10,0.95)', cardBorder: '#fbbf24', textColor: '#fffbeb', mutedColor: '#fcd34d'
    },
    'neogeo-clash': {
      archetype: 'compact-ledger', rowShape: 'rect', logoFrame: 'square', divider: 'hairline',
      medalStyle: 'outline', bgPattern: 'none', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 58, logoSize: 38, borderWidth: 1, accentGlow: 0, sheen: false,
      surfaceBg: 'linear-gradient(90deg, rgba(153,27,27,0.92) 0%, rgba(30,10,16,0.96) 50%, rgba(29,78,216,0.92) 100%)',
      cardBg: 'rgba(8,10,16,0.9)', cardBorder: 'rgba(255,255,255,0.28)', textColor: '#ffffff', mutedColor: 'rgba(226,232,240,0.78)'
    },
    'pixel-grid': {
      archetype: 'retro-arcade', rowShape: 'pill', logoFrame: 'circle', divider: 'glow-beam',
      medalStyle: 'ring', bgPattern: 'scanlines', entryAnim: 'mirror-slide', indentMode: 'plumb',
      rowHeight: 68, logoSize: 46, cardRadius: 999, borderWidth: 2, blurPx: 8, accentGlow: 56, sheen: true,
      surfaceBg: 'linear-gradient(135deg, rgba(45,6,71,0.95) 0%, rgba(157,23,77,0.85) 45%, rgba(2,132,199,0.85) 75%, rgba(6,28,61,0.96) 100%)',
      cardBg: 'rgba(13,8,28,0.84)', cardBorder: '#22d3ee', textColor: '#ffffff', mutedColor: '#f0abfc'
    },
    'candy-pop': {
      archetype: 'neo-brutalist', rowShape: 'rounded', logoFrame: 'circle', divider: 'vs-crest',
      medalStyle: 'coin-seal', bgPattern: 'halftone', entryAnim: 'snap-pop', indentMode: 'cascade',
      rowHeight: 70, logoSize: 48, cardRadius: 16, stepIndent: 6, borderWidth: 3, accentGlow: 12,
      surfaceBg: 'linear-gradient(90deg, rgba(249,115,22,0.94) 0%, rgba(255,154,31,0.9) 49%, rgba(45,212,191,0.9) 51%, rgba(13,148,136,0.95) 100%)',
      cardBg: 'rgba(12,14,20,0.96)', cardBorder: '#ffffff', textColor: '#ffffff', mutedColor: '#fed7aa'
    },

    // ── 2. TEKKEN & FGC MAJORS (10) ──────────────────────────────────────────
    't8-clash': {
      archetype: 'diagonal-velocity', rowShape: 'chamfer', logoFrame: 'slanted', divider: 'glow-beam',
      medalStyle: 'foil', bgPattern: 'diagonal', entryAnim: 'diag-curtain', indentMode: 'plumb',
      rowHeight: 68, logoSize: 46, skewDeg: -6, chamferPx: 14, borderWidth: 2, accentGlow: 48, sheen: true,
      surfaceBg: 'radial-gradient(circle at 26% 45%, rgba(255,115,20,0.34), rgba(10,8,14,0.96) 56%), radial-gradient(circle at 74% 45%, rgba(124,58,237,0.36), rgba(8,9,18,0.97) 56%)',
      cardBg: 'rgba(20,16,28,0.93)', cardBorder: '#ffbe26', textColor: '#ffffff', mutedColor: '#fed7aa'
    },
    'twt-clean': {
      archetype: 'broadcast-split', rowShape: 'rect', logoFrame: 'square', divider: 'double-line',
      medalStyle: 'side-ribbon', bgPattern: 'diagonal', entryAnim: 'mirror-slide', indentMode: 'plumb',
      rowHeight: 66, logoSize: 44, borderWidth: 2, borderSides: 'outer-accent', accentGlow: 24, sheen: true,
      surfaceBg: 'linear-gradient(135deg, rgba(42,13,23,0.96) 0%, rgba(14,17,26,0.97) 50%, rgba(13,28,54,0.96) 100%)',
      cardBg: 'rgba(13,16,25,0.94)', cardBorder: 'rgba(255,255,255,0.16)', textColor: '#ffffff', mutedColor: '#cbd5e1'
    },
    'mishima-ewgf': {
      archetype: 'chamfer-hud', rowShape: 'chamfer', logoFrame: 'hex', divider: 'glow-beam',
      medalStyle: 'outline', bgPattern: 'grid', entryAnim: 'snap-pop', indentMode: 'plumb',
      rowHeight: 68, logoSize: 46, chamferPx: 16, borderWidth: 2, accentGlow: 60, sheen: true,
      surfaceBg: 'radial-gradient(circle at 30% 45%, rgba(2,132,199,0.42), rgba(4,8,20,0.98) 60%), radial-gradient(circle at 70% 45%, rgba(37,99,235,0.42), rgba(4,8,20,0.98) 60%)',
      cardBg: 'rgba(7,16,36,0.92)', cardBorder: '#00e5ff', textColor: '#ecfeff', mutedColor: '#67e8f9'
    },
    'devil-gene': {
      archetype: 'diagonal-velocity', rowShape: 'notched', logoFrame: 'diamond', divider: 'diagonal-slash',
      medalStyle: 'foil', bgPattern: 'diagonal', entryAnim: 'diag-curtain', indentMode: 'cascade',
      rowHeight: 70, logoSize: 46, skewDeg: 6, chamferPx: 12, stepIndent: 7, borderWidth: 2, accentGlow: 54, sheen: true,
      surfaceBg: 'radial-gradient(circle at 26% 44%, rgba(190,18,60,0.46), rgba(7,2,4,0.98) 58%), radial-gradient(circle at 74% 44%, rgba(147,51,234,0.44), rgba(7,2,10,0.98) 58%)',
      cardBg: 'rgba(20,5,12,0.94)', cardBorder: '#ff1744', textColor: '#ffffff', mutedColor: '#fda4af'
    },
    'iron-fist-gold': {
      archetype: 'prestige-finals', rowShape: 'double-frame', logoFrame: 'shield', divider: 'double-line',
      medalStyle: 'foil', bgPattern: 'grain', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 72, logoSize: 48, borderWidth: 2, accentGlow: 36, sheen: true,
      surfaceBg: 'radial-gradient(circle at 50% 35%, rgba(89,65,18,0.68), rgba(14,11,6,0.97) 64%, rgba(6,5,4,0.99))',
      cardBg: 'rgba(22,18,12,0.94)', cardBorder: '#f3c652', textColor: '#fffbeb', mutedColor: '#fde68a'
    },
    'evo-championship': {
      archetype: 'spine-timeline', rowShape: 'ribbon', logoFrame: 'shield', divider: 'timeline-spine',
      medalStyle: 'coin-seal', bgPattern: 'diagonal', entryAnim: 'stagger-rise', indentMode: 'timeline',
      rowHeight: 70, logoSize: 46, colGap: 92, borderWidth: 2, accentGlow: 40, sheen: true,
      surfaceBg: 'radial-gradient(circle at 24% 35%, rgba(2,132,199,0.44), rgba(7,10,20,0.97) 58%), radial-gradient(circle at 76% 35%, rgba(225,29,72,0.44), rgba(7,10,20,0.97) 58%)',
      cardBg: 'rgba(13,17,29,0.92)', cardBorder: '#ffd75e', textColor: '#ffffff', mutedColor: '#fde68a'
    },
    'ewc-riyadh': {
      archetype: 'prestige-finals', rowShape: 'underline-open', logoFrame: 'diamond', divider: 'hairline',
      medalStyle: 'minimal-num', bgPattern: 'grain', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 68, logoSize: 44, borderWidth: 1, borderSides: 'bottom', accentGlow: 20, sheen: true,
      surfaceBg: 'radial-gradient(circle at 26% 42%, rgba(229,193,88,0.22), rgba(10,10,8,0.97) 58%), radial-gradient(circle at 74% 42%, rgba(16,185,129,0.22), rgba(6,10,9,0.98) 58%)',
      cardBg: 'rgba(14,14,12,0.72)', cardBorder: '#e5c158', textColor: '#ffffff', mutedColor: '#f3d273'
    },
    'kazama-sanctuary': {
      archetype: 'frosted-glass', rowShape: 'pill', logoFrame: 'circle', divider: 'glow-beam',
      medalStyle: 'ring', bgPattern: 'none', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, cardRadius: 999, blurPx: 14, borderWidth: 1, accentGlow: 18, lightSurface: true,
      surfaceBg: 'linear-gradient(120deg, rgba(219,234,254,0.95) 0%, rgba(255,255,255,0.96) 50%, rgba(224,231,255,0.95) 100%)',
      cardBg: 'rgba(255,255,255,0.82)', cardBorder: 'rgba(2,132,199,0.34)', textColor: '#0f172a', mutedColor: '#334155'
    },
    'yakushima-jade': {
      archetype: 'monolith-pillars', rowShape: 'chamfer', logoFrame: 'hex', divider: 'double-line',
      medalStyle: 'foil', bgPattern: 'grain', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, chamferPx: 12, borderWidth: 2, accentGlow: 30, sheen: true,
      surfaceBg: 'radial-gradient(circle at 30% 44%, rgba(5,150,105,0.44), rgba(3,17,13,0.98) 62%), radial-gradient(circle at 70% 44%, rgba(13,148,136,0.44), rgba(3,17,15,0.98) 62%)',
      cardBg: 'rgba(6,24,20,0.92)', cardBorder: '#d4af37', textColor: '#ecfdf5', mutedColor: '#a7f3d0'
    },
    'reina-voltage': {
      archetype: 'chamfer-hud', rowShape: 'slanted', logoFrame: 'slanted', divider: 'diagonal-slash',
      medalStyle: 'solid-pill', bgPattern: 'diagonal', entryAnim: 'snap-pop', indentMode: 'cascade',
      rowHeight: 68, logoSize: 46, skewDeg: 6, chamferPx: 10, stepIndent: 6, borderWidth: 2, accentGlow: 58, sheen: true,
      surfaceBg: 'radial-gradient(circle at 26% 42%, rgba(192,38,211,0.46), rgba(11,3,20,0.98) 58%), radial-gradient(circle at 74% 42%, rgba(124,58,237,0.46), rgba(9,3,20,0.98) 58%)',
      cardBg: 'rgba(22,7,36,0.93)', cardBorder: '#e879f9', textColor: '#ffffff', mutedColor: '#f5d0fe'
    },

    // ── 3. ESPORTS BROADCAST PRO (8) ─────────────────────────────────────────
    'portrait-cards': {
      archetype: 'frosted-glass', rowShape: 'rounded', logoFrame: 'rounded', divider: 'hairline',
      medalStyle: 'solid-pill', bgPattern: 'grid', entryAnim: 'mirror-slide', indentMode: 'plumb',
      rowHeight: 70, logoSize: 48, cardRadius: 14, blurPx: 12, borderWidth: 1, accentGlow: 20,
      surfaceBg: 'radial-gradient(circle at 26% 36%, rgba(255,92,40,0.28), rgba(12,15,24,0.97) 60%), radial-gradient(circle at 74% 36%, rgba(59,130,246,0.3), rgba(12,15,24,0.97) 60%)',
      cardBg: 'rgba(15,20,34,0.84)', cardBorder: 'rgba(255,255,255,0.18)', textColor: '#ffffff', mutedColor: '#cbd5e1'
    },
    'tv-prime-white': {
      archetype: 'broadcast-split', rowShape: 'rect', logoFrame: 'square', divider: 'hairline',
      medalStyle: 'side-ribbon', bgPattern: 'none', entryAnim: 'mirror-slide', indentMode: 'plumb',
      rowHeight: 66, logoSize: 44, borderWidth: 2, borderSides: 'outer-accent', accentGlow: 0, lightSurface: true,
      surfaceBg: 'linear-gradient(180deg, rgba(248,250,252,0.97) 0%, rgba(226,232,240,0.98) 100%)',
      cardBg: 'rgba(255,255,255,0.96)', cardBorder: '#dc2626', textColor: '#0f172a', mutedColor: '#475569'
    },
    'esports-navy': {
      archetype: 'compact-ledger', rowShape: 'bracketed', logoFrame: 'rounded', divider: 'double-line',
      medalStyle: 'side-ribbon', bgPattern: 'grid', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 58, logoSize: 40, borderWidth: 1, accentGlow: 22, sheen: true,
      surfaceBg: 'radial-gradient(circle at 50% 35%, rgba(30,58,95,0.82), rgba(15,23,42,0.97) 64%, rgba(7,11,20,0.99))',
      cardBg: 'rgba(15,23,42,0.92)', cardBorder: '#38bdf8', textColor: '#ffffff', mutedColor: '#bae6fd'
    },
    'carbon-stealth': {
      archetype: 'compact-ledger', rowShape: 'underline-open', logoFrame: 'frameless', divider: 'hairline',
      medalStyle: 'minimal-num', bgPattern: 'diagonal', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 56, logoSize: 38, borderWidth: 1, borderSides: 'bottom', accentGlow: 8,
      surfaceBg: 'linear-gradient(180deg, rgba(22,24,31,0.97) 0%, rgba(9,10,14,0.99) 100%)',
      cardBg: 'rgba(14,15,20,0.58)', cardBorder: 'rgba(239,68,68,0.42)', textColor: '#f8fafc', mutedColor: '#94a3b8'
    },
    'champion-ring': {
      archetype: 'chamfer-hud', rowShape: 'notched', logoFrame: 'hex', divider: 'vs-crest',
      medalStyle: 'coin-seal', bgPattern: 'grain', entryAnim: 'snap-pop', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, chamferPx: 14, borderWidth: 2, accentGlow: 34, sheen: true,
      surfaceBg: 'radial-gradient(circle at 36% 42%, rgba(68,64,60,0.78), rgba(12,10,9,0.98) 65%)',
      cardBg: 'rgba(24,24,27,0.95)', cardBorder: '#f59e0b', textColor: '#ffffff', mutedColor: '#fde68a'
    },
    'motorsport-f1': {
      archetype: 'diagonal-velocity', rowShape: 'ribbon', logoFrame: 'slanted', divider: 'double-line',
      medalStyle: 'outline', bgPattern: 'diagonal', entryAnim: 'diag-curtain', indentMode: 'plumb',
      rowHeight: 62, logoSize: 42, skewDeg: -9, borderWidth: 2, accentGlow: 28, sheen: true,
      surfaceBg: 'linear-gradient(125deg, rgba(153,27,27,0.55) 0%, rgba(17,24,39,0.97) 48%, rgba(3,105,161,0.55) 100%)',
      cardBg: 'rgba(10,14,22,0.95)', cardBorder: '#ef4444', textColor: '#ffffff', mutedColor: '#cbd5e1'
    },
    'arena-spotlight': {
      archetype: 'monolith-pillars', rowShape: 'rounded', logoFrame: 'shield', divider: 'none',
      medalStyle: 'foil', bgPattern: 'none', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 72, logoSize: 48, cardRadius: 10, borderWidth: 1, accentGlow: 42, sheen: true,
      surfaceBg: 'radial-gradient(ellipse at 28% 12%, rgba(56,189,248,0.34), rgba(6,8,14,0.97) 60%), radial-gradient(ellipse at 72% 12%, rgba(244,63,94,0.34), rgba(6,8,14,0.97) 60%)',
      cardBg: 'rgba(9,12,22,0.88)', cardBorder: 'rgba(255,255,255,0.18)', textColor: '#ffffff', mutedColor: '#cbd5e1'
    },
    'duel-monolith': {
      archetype: 'editorial-hairline', rowShape: 'underline-open', logoFrame: 'frameless', divider: 'none',
      medalStyle: 'minimal-num', bgPattern: 'grain', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 68, logoSize: 42, colGap: 84, borderWidth: 1, borderSides: 'bottom', accentGlow: 0,
      surfaceBg: 'linear-gradient(180deg, rgba(24,26,36,0.97) 0%, rgba(11,12,18,0.99) 100%)',
      cardBg: 'transparent', cardBorder: 'rgba(226,232,240,0.2)', textColor: '#f8fafc', mutedColor: '#94a3b8'
    },

    // ── 4. ANIME, CYBER & SCI-FI (8) ─────────────────────────────────────────
    'cyber-neon': {
      archetype: 'comic-ribbon', rowShape: 'chamfer', logoFrame: 'slanted', divider: 'glow-beam',
      medalStyle: 'solid-pill', bgPattern: 'halftone', entryAnim: 'diag-curtain', indentMode: 'cascade',
      rowHeight: 70, logoSize: 46, skewDeg: -6, chamferPx: 12, stepIndent: 7, borderWidth: 2, accentGlow: 58, sheen: true,
      surfaceBg: 'linear-gradient(130deg, rgba(255,0,110,0.48) 0%, rgba(15,6,28,0.96) 50%, rgba(0,212,255,0.45) 100%)',
      cardBg: 'rgba(8,6,18,0.94)', cardBorder: '#ffe600', textColor: '#ffffff', mutedColor: '#fef08a'
    },
    'mecha-hud': {
      archetype: 'chamfer-hud', rowShape: 'bracketed', logoFrame: 'hex', divider: 'timeline-spine',
      medalStyle: 'outline', bgPattern: 'scanlines', entryAnim: 'snap-pop', indentMode: 'timeline',
      rowHeight: 64, logoSize: 44, colGap: 86, chamferPx: 14, borderWidth: 2, accentGlow: 46, sheen: false,
      surfaceBg: 'radial-gradient(circle at 26% 42%, rgba(15,76,92,0.58), rgba(3,11,16,0.98) 60%), radial-gradient(circle at 74% 42%, rgba(92,43,15,0.52), rgba(16,7,3,0.98) 60%)',
      cardBg: 'rgba(6,18,26,0.92)', cardBorder: '#22d3ee', textColor: '#ecfeff', mutedColor: '#a5f3fc'
    },
    'sakura-dojo': {
      archetype: 'spine-timeline', rowShape: 'pill', logoFrame: 'circle', divider: 'timeline-spine',
      medalStyle: 'ring', bgPattern: 'grain', entryAnim: 'clean-fade', indentMode: 'timeline',
      rowHeight: 68, logoSize: 44, colGap: 88, cardRadius: 999, blurPx: 10, borderWidth: 1, accentGlow: 28,
      surfaceBg: 'radial-gradient(circle at 26% 40%, rgba(157,23,77,0.46), rgba(15,7,16,0.97) 60%), radial-gradient(circle at 74% 40%, rgba(55,48,163,0.46), rgba(9,8,20,0.97) 60%)',
      cardBg: 'rgba(24,13,30,0.84)', cardBorder: '#f472b6', textColor: '#fff1f2', mutedColor: '#fbcfe8'
    },
    'matrix-terminal': {
      archetype: 'compact-ledger', rowShape: 'bracketed', logoFrame: 'square', divider: 'glow-beam',
      medalStyle: 'outline', bgPattern: 'scanlines', entryAnim: 'snap-pop', indentMode: 'plumb',
      rowHeight: 56, logoSize: 38, borderWidth: 1, accentGlow: 50, sheen: false,
      surfaceBg: 'radial-gradient(circle at 50% 42%, rgba(16,185,129,0.22), rgba(2,10,7,0.98) 65%)',
      cardBg: 'rgba(3,16,10,0.93)', cardBorder: '#22c55e', textColor: '#dcfce7', mutedColor: '#4ade80'
    },
    'blood-moon': {
      archetype: 'comic-ribbon', rowShape: 'ribbon', logoFrame: 'diamond', divider: 'diagonal-slash',
      medalStyle: 'side-ribbon', bgPattern: 'grain', entryAnim: 'diag-curtain', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, skewDeg: -8, borderWidth: 2, accentGlow: 44, sheen: true,
      surfaceBg: 'radial-gradient(circle at 50% 40%, rgba(220,38,38,0.48), rgba(28,5,7,0.97) 58%, rgba(5,2,2,0.99))',
      cardBg: 'rgba(12,4,6,0.95)', cardBorder: '#ffffff', textColor: '#ffffff', mutedColor: '#fca5a5'
    },
    'prism-holo': {
      archetype: 'frosted-glass', rowShape: 'chamfer', logoFrame: 'diamond', divider: 'glow-beam',
      medalStyle: 'foil', bgPattern: 'grain', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, chamferPx: 14, blurPx: 16, borderWidth: 1, accentGlow: 52, sheen: true,
      surfaceBg: 'linear-gradient(130deg, rgba(59,7,100,0.88) 0%, rgba(190,24,93,0.72) 48%, rgba(14,116,144,0.82) 100%)',
      cardBg: 'rgba(11,13,28,0.72)', cardBorder: '#67e8f9', textColor: '#ffffff', mutedColor: '#f5d0fe'
    },
    'strive-heavy': {
      archetype: 'neo-brutalist', rowShape: 'rect', logoFrame: 'shield', divider: 'double-line',
      medalStyle: 'side-ribbon', bgPattern: 'diagonal', entryAnim: 'snap-pop', indentMode: 'plumb',
      rowHeight: 72, logoSize: 48, borderWidth: 3, accentGlow: 26, sheen: false,
      surfaceBg: 'radial-gradient(circle at 50% 40%, rgba(127,29,29,0.78), rgba(20,4,4,0.97) 64%, rgba(9,2,2,0.99))',
      cardBg: 'rgba(18,4,4,0.96)', cardBorder: '#f5b31a', textColor: '#ffffff', mutedColor: '#fde047'
    },
    'arcane-hex': {
      archetype: 'prestige-finals', rowShape: 'chamfer', logoFrame: 'hex', divider: 'vs-crest',
      medalStyle: 'ring', bgPattern: 'grid', entryAnim: 'mirror-slide', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, chamferPx: 14, borderWidth: 2, accentGlow: 38, sheen: true,
      surfaceBg: 'radial-gradient(circle at 50% 40%, rgba(29,78,216,0.44), rgba(14,18,32,0.97) 64%, rgba(8,11,20,0.99))',
      cardBg: 'rgba(20,25,38,0.93)', cardBorder: '#d6b164', textColor: '#ffffff', mutedColor: '#e7c97f'
    },

    // ── 5. CLEAN, GLASS & MINIMALIST (8) ─────────────────────────────────────
    'glass-pro': {
      archetype: 'frosted-glass', rowShape: 'rounded', logoFrame: 'circle', divider: 'hairline',
      medalStyle: 'ring', bgPattern: 'none', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, cardRadius: 18, blurPx: 16, borderWidth: 1, accentGlow: 22,
      surfaceBg: 'radial-gradient(circle at 24% 34%, rgba(56,189,248,0.3), rgba(10,14,24,0.92) 60%), radial-gradient(circle at 76% 34%, rgba(251,113,133,0.3), rgba(10,14,24,0.92) 60%)',
      cardBg: 'rgba(15,22,38,0.58)', cardBorder: 'rgba(255,255,255,0.2)', textColor: '#ffffff', mutedColor: '#cbd5e1'
    },
    'minimal-obsidian': {
      archetype: 'editorial-hairline', rowShape: 'underline-open', logoFrame: 'square', divider: 'hairline',
      medalStyle: 'minimal-num', bgPattern: 'none', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 62, logoSize: 40, colGap: 76, borderWidth: 1, borderSides: 'bottom', accentGlow: 0,
      surfaceBg: 'linear-gradient(180deg, rgba(17,19,26,0.97) 0%, rgba(7,8,12,0.99) 100%)',
      cardBg: 'transparent', cardBorder: 'rgba(255,255,255,0.14)', textColor: '#ffffff', mutedColor: '#94a3b8'
    },
    'minimal-ivory': {
      archetype: 'editorial-hairline', rowShape: 'double-frame', logoFrame: 'frameless', divider: 'hairline',
      medalStyle: 'outline', bgPattern: 'grain', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 66, logoSize: 42, colGap: 78, borderWidth: 1, accentGlow: 0, lightSurface: true,
      surfaceBg: 'linear-gradient(180deg, rgba(250,248,245,0.98) 0%, rgba(235,230,222,0.99) 100%)',
      cardBg: 'rgba(255,255,255,0.78)', cardBorder: 'rgba(24,24,27,0.24)', textColor: '#18181b', mutedColor: '#52525b'
    },
    'camera-clean': {
      archetype: 'broadcast-split', rowShape: 'pill', logoFrame: 'circle', divider: 'none',
      medalStyle: 'solid-pill', bgPattern: 'none', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 62, logoSize: 42, cardRadius: 999, borderWidth: 1, cardOpacity: 88, accentGlow: 14,
      surfaceBg: 'linear-gradient(180deg, rgba(10,12,18,0.45) 0%, rgba(10,12,18,0.22) 55%, rgba(10,12,18,0.78) 100%)',
      cardBg: 'rgba(9,12,20,0.9)', cardBorder: 'rgba(250,204,21,0.34)', textColor: '#ffffff', mutedColor: '#cbd5e1'
    },
    'nordic-frost': {
      archetype: 'monolith-pillars', rowShape: 'rounded', logoFrame: 'diamond', divider: 'glow-beam',
      medalStyle: 'ring', bgPattern: 'grain', entryAnim: 'clean-fade', indentMode: 'plumb',
      rowHeight: 68, logoSize: 44, cardRadius: 12, blurPx: 12, borderWidth: 1, accentGlow: 30,
      surfaceBg: 'radial-gradient(circle at 30% 35%, rgba(2,132,199,0.5), rgba(6,19,34,0.97) 64%)',
      cardBg: 'rgba(8,28,48,0.68)', cardBorder: '#7dd3fc', textColor: '#f0f9ff', mutedColor: '#bae6fd'
    },
    'sunset-lofi': {
      archetype: 'spine-timeline', rowShape: 'rounded', logoFrame: 'circle', divider: 'timeline-spine',
      medalStyle: 'solid-pill', bgPattern: 'grain', entryAnim: 'stagger-rise', indentMode: 'timeline',
      rowHeight: 68, logoSize: 44, colGap: 84, cardRadius: 14, blurPx: 10, borderWidth: 1, accentGlow: 24,
      surfaceBg: 'linear-gradient(155deg, rgba(251,146,60,0.62) 0%, rgba(190,24,93,0.72) 50%, rgba(30,27,75,0.96) 100%)',
      cardBg: 'rgba(24,14,40,0.74)', cardBorder: 'rgba(253,186,116,0.42)', textColor: '#ffffff', mutedColor: '#fde68a'
    },
    'emerald-studio': {
      archetype: 'editorial-hairline', rowShape: 'rect', logoFrame: 'rounded', divider: 'double-line',
      medalStyle: 'side-ribbon', bgPattern: 'none', entryAnim: 'mirror-slide', indentMode: 'plumb',
      rowHeight: 64, logoSize: 42, borderWidth: 1, borderSides: 'outer-accent', accentGlow: 16,
      surfaceBg: 'radial-gradient(circle at 50% 40%, rgba(6,95,70,0.52), rgba(2,17,14,0.98) 65%)',
      cardBg: 'rgba(4,24,19,0.88)', cardBorder: '#34d399', textColor: '#ecfdf5', mutedColor: '#a7f3d0'
    },
    'monochrome-noir': {
      archetype: 'monolith-pillars', rowShape: 'slanted', logoFrame: 'square', divider: 'diagonal-slash',
      medalStyle: 'side-ribbon', bgPattern: 'halftone', entryAnim: 'diag-curtain', indentMode: 'plumb',
      rowHeight: 68, logoSize: 44, skewDeg: -5, borderWidth: 2, accentGlow: 20, sheen: false,
      surfaceBg: 'radial-gradient(circle at 38% 42%, rgba(63,63,70,0.58), rgba(5,5,7,0.98) 65%)',
      cardBg: 'rgba(9,9,12,0.95)', cardBorder: '#dc2626', textColor: '#ffffff', mutedColor: '#a1a1aa'
    },

    // ── 6. SIGNATURE FIGHTER & STAGE EDITIONS (6) ────────────────────────────
    'gg-molten-gear': {
      archetype: 'comic-ribbon', rowShape: 'notched', logoFrame: 'shield', divider: 'vs-crest',
      medalStyle: 'foil', bgPattern: 'diagonal', entryAnim: 'snap-pop', indentMode: 'plumb',
      rowHeight: 72, logoSize: 48, chamferPx: 12, borderWidth: 2, accentGlow: 50, sheen: true,
      surfaceBg: 'radial-gradient(circle at 26% 48%, rgba(120,38,18,0.68), rgba(9,8,10,0.98) 58%), radial-gradient(circle at 74% 48%, rgba(16,42,74,0.68), rgba(8,9,13,0.98) 58%)',
      cardBg: 'rgba(18,14,14,0.94)', cardBorder: '#ff7b00', textColor: '#fff7ed', mutedColor: '#fdba74'
    },
    'uni-crimson-wedge': {
      archetype: 'diagonal-velocity', rowShape: 'underline-open', logoFrame: 'frameless', divider: 'none',
      medalStyle: 'minimal-num', bgPattern: 'none', entryAnim: 'diag-curtain', indentMode: 'cascade',
      rowHeight: 64, logoSize: 42, skewDeg: -4, stepIndent: 10, borderWidth: 2, borderSides: 'bottom', accentGlow: 24,
      surfaceBg: 'linear-gradient(155deg, rgba(36,40,52,0.96) 0%, rgba(12,14,20,0.98) 46%, rgba(185,28,28,0.42) 50%, rgba(12,14,20,0.98) 54%, rgba(36,40,52,0.96) 100%)',
      cardBg: 'rgba(10,11,16,0.72)', cardBorder: '#ffffff', textColor: '#ffffff', mutedColor: '#fca5a5'
    },
    'uni-midnight-hollow': {
      archetype: 'spine-timeline', rowShape: 'underline-open', logoFrame: 'diamond', divider: 'glow-beam',
      medalStyle: 'outline', bgPattern: 'grain', entryAnim: 'clean-fade', indentMode: 'timeline',
      rowHeight: 66, logoSize: 44, colGap: 88, borderWidth: 1, borderSides: 'bottom', accentGlow: 36,
      surfaceBg: 'linear-gradient(155deg, rgba(29,38,59,0.95) 0%, rgba(6,9,18,0.98) 48%, rgba(37,99,235,0.36) 50%, rgba(18,12,34,0.97) 100%)',
      cardBg: 'rgba(8,12,24,0.74)', cardBorder: '#38bdf8', textColor: '#f0f9ff', mutedColor: '#7dd3fc'
    },
    'gg-strive-metal': {
      archetype: 'neo-brutalist', rowShape: 'slanted', logoFrame: 'shield', divider: 'diagonal-slash',
      medalStyle: 'foil', bgPattern: 'diagonal', entryAnim: 'diag-curtain', indentMode: 'cascade',
      rowHeight: 72, logoSize: 48, skewDeg: -6, stepIndent: 8, borderWidth: 3, accentGlow: 42, sheen: true,
      surfaceBg: 'radial-gradient(circle at 24% 45%, rgba(92,12,24,0.78), rgba(9,4,6,0.98) 58%), radial-gradient(circle at 76% 45%, rgba(74,48,8,0.78), rgba(9,7,4,0.98) 58%)',
      cardBg: 'rgba(18,10,10,0.96)', cardBorder: '#fbbf24', textColor: '#ffffff', mutedColor: '#fde047'
    },
    'battle-coliseum-pro': {
      archetype: 'broadcast-split', rowShape: 'rounded', logoFrame: 'shield', divider: 'vs-crest',
      medalStyle: 'coin-seal', bgPattern: 'diagonal', entryAnim: 'stagger-rise', indentMode: 'plumb',
      rowHeight: 68, logoSize: 46, cardRadius: 10, borderWidth: 2, accentGlow: 10, lightSurface: true,
      surfaceBg: 'radial-gradient(circle at 50% 42%, rgba(220,232,233,0.98), rgba(193,213,215,0.98) 68%, rgba(172,197,200,0.99))',
      cardBg: 'rgba(255,255,255,0.96)', cardBorder: '#0284c7', textColor: '#0f1c24', mutedColor: '#334155'
    },
    'evo-mainstage-clash': {
      archetype: 'prestige-finals', rowShape: 'ribbon', logoFrame: 'square', divider: 'vs-crest',
      medalStyle: 'solid-pill', bgPattern: 'halftone', entryAnim: 'mirror-slide', indentMode: 'plumb',
      rowHeight: 70, logoSize: 46, borderWidth: 2, accentGlow: 46, sheen: true,
      surfaceBg: 'radial-gradient(circle at 26% 42%, rgba(0,85,255,0.58), rgba(0,18,89,0.97) 58%), radial-gradient(circle at 74% 42%, rgba(220,38,38,0.58), rgba(36,6,6,0.97) 58%)',
      cardBg: 'rgba(6,9,18,0.95)', cardBorder: '#ffe600', textColor: '#ffffff', mutedColor: '#fef08a'
    }
  };

  // Legacy 3 standalone styles for 100% retrocompatibility with v3.4.1 state.json
  const LEGACY_STYLE_OVERRIDES = {
    'minimal-editorial': { archetype: 'editorial-hairline', rowShape: 'underline-open', divider: 'hairline', bgPattern: 'none', cardBg: 'transparent', cardOpacity: 0 },
    'broadcast-split':   { archetype: 'broadcast-split', rowShape: 'rect', divider: 'double-line', borderSides: 'outer-accent' },
    'compact-ledger':    { archetype: 'compact-ledger', rowShape: 'rect', divider: 'hairline', rowHeight: 54, rowGap: 5, logoSize: 36 }
  };

  function buildFullRecipe(designId, vsDesignObj) {
    const baseVs = vsDesignObj || (global.FGC_VS_DESIGN_MAP && global.FGC_VS_DESIGN_MAP[designId]) || {};
    const raw = RAW_HISTORY_RECIPES[designId] || RAW_HISTORY_RECIPES['t8-clash'];
    const archDef = ARCH_DEFAULTS[raw.archetype] || ARCH_DEFAULTS['broadcast-split'];
    return {
      id: designId || 't8-clash',
      name: baseVs.name || designId || 'Tekken 8 Heat Clash',
      cat: baseVs.cat || 'tekken',
      tier: baseVs.tier || 'PRO',
      swatch: baseVs.swatch || baseVs.bgLeft || '',
      font: raw.font || baseVs.font || 'Barlow Condensed',
      p1: raw.p1 || baseVs.p1 || '#ff7b1c',
      p2: raw.p2 || baseVs.p2 || '#3b82f6',
      accent: raw.accent || baseVs.accent || '#facc15',
      lightSurface: raw.lightSurface !== undefined ? Boolean(raw.lightSurface) : Boolean(baseVs.lightBg),
      ...archDef,
      ...raw
    };
  }

  function getDesignRecipe(designId, vsDesignObj) {
    return buildFullRecipe(designId, vsDesignObj);
  }

  function listAllRecipes() {
    const vsList = Array.isArray(global.FGC_VS_DESIGNS) ? global.FGC_VS_DESIGNS : Object.keys(RAW_HISTORY_RECIPES).map(id => ({ id }));
    return vsList.map(d => buildFullRecipe(d.id, d));
  }

  function computeSignature(rec) {
    return [
      rec.archetype,
      rec.rowShape,
      rec.logoFrame,
      rec.divider,
      rec.medalStyle,
      rec.bgPattern,
      rec.entryAnim,
      rec.indentMode,
      rec.font,
      rec.lightSurface ? 'L' : 'D',
      rec.skewDeg || 0,
      rec.stepIndent || 0
    ].join('|');
  }

  global.FGC_VS_HISTORY_DESIGNS = {
    ARCHETYPES,
    ROW_SHAPES,
    LOGO_FRAMES,
    DIVIDER_STYLES,
    MEDAL_STYLES,
    ENTRY_ANIMS,
    BG_PATTERNS,
    ARCH_DEFAULTS,
    RAW_HISTORY_RECIPES,
    LEGACY_STYLE_OVERRIDES,
    getDesignRecipe,
    listAllRecipes,
    computeSignature
  };
})(typeof window !== 'undefined' ? window : globalThis);
