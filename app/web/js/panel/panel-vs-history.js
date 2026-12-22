// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Pro VS History / Player Dossier Studio Controller (Panel)
 * In-place modular Pro Studio inside #vspane-history keeping panel-app.js lean:
 *  - Syncs 1:1 with ALL 48 VS Designs (via FGC_VS_HISTORY_DESIGNS + collapsible #vs-design-grid)
 *  - Non-destructive overrides layer + Restore Design Factory Defaults
 *  - 7 clean collapsible accordion sections with editable numeric inputs & exact units (px/%/deg/em/ms)
 *  - 6 independent typography roles connected to FGC_CUSTOM_FONTS (PC fonts)
 *  - Mirror Lock J1 <-> J2, Undo / Redo (Ctrl+Z / Ctrl+Y), Copy / Paste Style, Preview-Only Guides
 *  - Zero native alert()/confirm()/prompt() (100% CEF-safe) & zero scrollIntoView jumps
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);

  const GUIDES_STORAGE_KEY = 'fgc_vsh_preview_guides_v1';
  const BUILTIN_FONTS = [
    ['theme', 'Theme Default'],
    ['Barlow Condensed', 'Barlow Condensed'],
    ['Russo One', 'Russo One'],
    ['Orbitron', 'Orbitron'],
    ['Chakra Petch', 'Chakra Petch'],
    ['Montserrat', 'Montserrat'],
    ['Exo 2', 'Exo 2'],
    ['Oswald', 'Oswald'],
    ['Bebas Neue', 'Bebas Neue'],
    ['Anton', 'Anton'],
    ['Teko', 'Teko'],
    ['Black Ops One', 'Black Ops One']
  ];

  const TYPO_ROLES = [
    { id: 'names',   label: 'Names & Tags' },
    { id: 'section', label: 'Section Titles' },
    { id: 'rank',    label: 'Ranks & Medals' },
    { id: 'title',   label: 'Tournament / Rival' },
    { id: 'meta',    label: 'Metadata & W/L' },
    { id: 'h2h',     label: 'Summary / H2H' }
  ];

  const DEFAULTS = {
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

  let mounted = false;
  let syncing = false;
  let activeTypoRole = 'title';
  let activeArchFilter = 'all';
  let galleryOpen = false;
  let styleClipboard = null;

  // Lightweight in-memory Undo/Redo stack (max 30 snapshots)
  const undoStack = [];
  const redoStack = [];
  const MAX_UNDO = 30;

  let previewGuides = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(GUIDES_STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        return {
          action: Boolean(saved.action),
          title: Boolean(saved.title),
          grid: Boolean(saved.grid),
          center: Boolean(saved.center),
          indents: Boolean(saved.indents),
          snap: saved.snap !== false
        };
      }
    } catch {}
    return { action: false, title: false, grid: false, center: false, indents: false, snap: true };
  })();

  function readHv() {
    const raw = P.getState?.()?.vs?.historyView;
    const merged = { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
    merged.overrides = (merged.overrides && typeof merged.overrides === 'object' && !Array.isArray(merged.overrides))
      ? merged.overrides
      : {};
    return merged;
  }

  function getEffectiveDesignId() {
    const st = P.getState?.() || {};
    const hv = readHv();
    return hv.design || st.vs?.design || 't8-clash';
  }

  function getActiveRecipe() {
    const id = getEffectiveDesignId();
    const HD = window.FGC_VS_HISTORY_DESIGNS;
    return HD ? HD.getDesignRecipe(id) : { id, name: id, archetype: 'broadcast-split', rowShape: 'rect', logoFrame: 'rounded', divider: 'hairline', medalStyle: 'solid-pill', bgPattern: 'none', entryAnim: 'mirror-slide' };
  }

  function pushUndoSnapshot() {
    undoStack.push(structuredClone(readHv()));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    redoStack.length = 0;
    updateUndoButtons();
  }

  function updateUndoButtons() {
    const u = $('btn-vsh-undo');
    const r = $('btn-vsh-redo');
    if (u) u.disabled = undoStack.length === 0;
    if (r) r.disabled = redoStack.length === 0;
  }

  function commitHv(patch, immediate = true, recordUndo = true) {
    if (recordUndo && immediate) pushUndoSnapshot();
    const cur = readHv();
    P.commitState({ vs: { historyView: { ...cur, ...patch } } }, immediate);
  }

  function commitOverrides(ovPatch, immediate = true, recordUndo = true) {
    if (recordUndo && immediate) pushUndoSnapshot();
    const cur = readHv();
    const nextOv = { ...(cur.overrides || {}) };
    for (const [k, v] of Object.entries(ovPatch)) {
      if (v === null) delete nextOv[k];
      else if (typeof v === 'object' && !Array.isArray(v) && nextOv[k] && typeof nextOv[k] === 'object') {
        nextOv[k] = { ...nextOv[k], ...v };
      } else {
        nextOv[k] = v;
      }
    }
    P.commitState({ vs: { historyView: { ...cur, overrides: { ...nextOv, __replace: true } } } }, immediate);
  }

  function pushGuidesToPreview() {
    try { localStorage.setItem(GUIDES_STORAGE_KEY, JSON.stringify(previewGuides)); } catch {}
    const fr = $('vs-preview-frame');
    try {
      fr?.contentWindow?.postMessage({ type: 'vs-history-guides', guides: previewGuides }, '*');
      fr?.contentWindow?.postMessage({ type: 'vs-history-snap', snap: previewGuides.snap }, '*');
    } catch {}
  }

  function sliderHtml(id, label, min, max, step, val, unit) {
    return `
      <div class="vsh-ctrl">
        <div class="vsh-ctrl-head">
          <span>${esc(label)}</span>
          <span class="vsh-num-wrap">
            <input type="number" class="vsh-num-inp" data-vsh-num="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
            <span class="vsh-unit" data-no-i18n>${esc(unit)}</span>
          </span>
        </div>
        <input type="range" data-vsh-rng="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
      </div>`;
  }

  function selectHtml(id, label, options) {
    return `
      <div class="vsh-ctrl">
        <label style="font-size:11px;margin:0;">${esc(label)}</label>
        <select data-vsh-sel="${id}">
          ${options.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}
        </select>
      </div>`;
  }

  function colorHtml(id, label, defHex = '#ffffff') {
    return `
      <div class="vsh-ctrl">
        <label style="font-size:11px;margin:0;">${esc(label)}</label>
        <div class="vsh-color-row">
          <input type="color" data-vsh-col="${id}" value="${defHex}" />
          <button type="button" class="vsh-sec-reset" data-vsh-col-clr="${id}" title="Reset color to design default">↺</button>
        </div>
      </div>`;
  }

  function buildMountHtml() {
    const HD = window.FGC_VS_HISTORY_DESIGNS;
    const archOpts = [['', 'Design Default'], ...(HD?.ARCHETYPES || []).map(a => [a.id, `${a.icon} ${a.label}`])];
    const rowShapeOpts = [['', 'Design Default'], ['rect', 'Rectangle'], ['rounded', 'Rounded'], ['chamfer', 'Chamfer 45°'], ['slanted', 'Slanted / Skew'], ['notched', 'Notched Corner'], ['ribbon', 'Ribbon Banner'], ['underline-open', 'Editorial Underline'], ['double-frame', 'Double Frame'], ['pill', 'Pill'], ['bracketed', 'HUD Brackets']];
    const logoShapeOpts = [['', 'Design Default'], ['square', 'Square'], ['rounded', 'Rounded'], ['circle', 'Circle'], ['hex', 'Hexagon'], ['diamond', 'Diamond'], ['shield', 'Shield'], ['slanted', 'Slanted'], ['frameless', 'Frameless']];
    const divOpts = [['', 'Design Default'], ['hairline', 'Hairline'], ['double-line', 'Double Line'], ['glow-beam', 'Glow Beam'], ['timeline-spine', 'Timeline Spine'], ['vs-crest', 'VS Crest'], ['diagonal-slash', 'Diagonal Slash'], ['none', 'Hidden']];
    const medalOpts = [['', 'Design Default'], ['foil', 'Metallic Foil'], ['ring', 'Ring Outline'], ['side-ribbon', 'Side Ribbon'], ['coin-seal', 'Coin Seal'], ['solid-pill', 'Solid Pill'], ['outline', 'Clean Outline'], ['minimal-num', 'Minimal Number']];
    const patOpts = [['', 'Design Default'], ['none', 'None'], ['grid', 'Tech Grid'], ['halftone', 'Halftone Dots'], ['scanlines', 'CRT Scanlines'], ['grain', 'Film Grain'], ['diagonal', 'Diagonal Lines']];
    const entryOpts = [['', 'Design Default'], ['mirror-slide', 'Mirror Slide'], ['diag-curtain', 'Diagonal Curtain'], ['stagger-rise', 'Stagger Rise'], ['snap-pop', 'Snap Pop'], ['clean-fade', 'Clean Fade']];
    const fontOptsHtml = window.FGC_CUSTOM_FONTS?.buildSelectOptionsHtml
      ? window.FGC_CUSTOM_FONTS.buildSelectOptionsHtml(BUILTIN_FONTS)
      : BUILTIN_FONTS.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');

    return `
      <div class="vsh-pro-root">
        <!-- TOP STUDIO ACTION BAR -->
        <div class="vsh-pro-toolbar">
          <div class="vsh-pro-tb-group">
            <strong style="font-size:12.5px;">📜 Dedicated History &amp; Career View (?mode=history)</strong>
            <button type="button" id="btn-vsh-sync" class="primary" title="Fetch or refresh Career Results and current tournament Match History">🔄 Load / Refresh Data</button>
            <button type="button" id="btn-vsh-copy-url" title="Copy standalone OBS Browser Source URL for History mode">📋 Copy OBS URL</button>
            <button type="button" id="btn-vsh-play-entry" title="Replay entry animation in live preview">▶ Play Entry</button>
            <button type="button" id="btn-vsh-demo" title="Load sample Career Results &amp; Match History to preview layout">🎬 Sample Preview</button>
            <button type="button" id="btn-vsh-edit-stats" title="Open Career &amp; History tab to link Start.gg profiles or add manual results">🏅 Manage Career &amp; Manual Entries</button>
          </div>
          <div class="vsh-pro-tb-group">
            <label class="toggle-item" style="padding:3px 8px;font-size:11px;" title="Mirror J1 and J2 position, indents and layout edits symmetrically">
              <input type="checkbox" id="chk-vsh-mirror" checked /> 🔒 Mirror Lock J1↔J2
            </label>
            <button type="button" id="btn-vsh-undo" disabled title="Undo last History layout edit (Ctrl+Z)">↶ Undo</button>
            <button type="button" id="btn-vsh-redo" disabled title="Redo History layout edit (Ctrl+Y)">↷ Redo</button>
            <button type="button" id="btn-vsh-copy-style" title="Copy current History Pro Studio style &amp; overrides">📋 Copy Style</button>
            <button type="button" id="btn-vsh-paste-style" disabled title="Paste copied History Pro Studio style">📥 Paste Style</button>
            <button type="button" id="btn-vsh-reset-design" title="Restore factory defaults of the active VS History design (clears overrides)">↺ Restore Design</button>
          </div>
        </div>

        <div id="vsh-panel-status" data-no-i18n="1" style="font-size:11px;color:var(--muted);padding:6px 10px;border-radius:6px;background:rgba(15,23,42,0.58);border:1px solid rgba(148,163,184,0.16);">
          Ready — opens autonomously in OBS at /vs.html?mode=history
        </div>

        <!-- PREVIEW-ONLY SAFE ZONE & ALIGNMENT GUIDES (NEVER SHOWN IN OBS) -->
        <div class="vsh-pro-guides-bar">
          <span class="vsh-pro-guides-lbl">📐 Preview Guides (OBS-Hidden)</span>
          <label class="vsh-guide-chk"><input type="checkbox" id="chk-vsh-g-title" /> Title Safe 90%</label>
          <label class="vsh-guide-chk"><input type="checkbox" id="chk-vsh-g-action" /> Action Safe 95%</label>
          <label class="vsh-guide-chk"><input type="checkbox" id="chk-vsh-g-grid" /> Grid</label>
          <label class="vsh-guide-chk"><input type="checkbox" id="chk-vsh-g-center" /> Center Axis</label>
          <label class="vsh-guide-chk"><input type="checkbox" id="chk-vsh-g-indents" /> Indent Guides</label>
          <label class="vsh-guide-chk"><input type="checkbox" id="chk-vsh-g-snap" checked /> Soft Snap</label>
        </div>

        <!-- ACTIVE 48-DESIGN RECIPE BAR + INLINE ARCHETYPE GALLERY -->
        <div class="vsh-active-recipe-bar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span>🎨 Active Design:</span>
            <b id="vsh-active-design-name" data-no-i18n="1">Tekken 8 Heat Clash</b>
            <span class="vsh-arch-badge" id="vsh-active-arch-badge" data-no-i18n="1">⚡ Diagonal Velocity</span>
            <span class="vsh-ov-badge" id="vsh-ov-count-badge" data-no-i18n="1">Factory Defaults</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" id="btn-vsh-toggle-gallery" style="font-size:11px;padding:3px 9px;">🎨 Browse 48 Adapted Designs ▾</button>
          </div>
        </div>
        <div id="vsh-gallery-panel" style="display:none;flex-direction:column;gap:6px;">
          <div class="seg-bar" id="vsh-arch-filters" style="flex-wrap:wrap;"></div>
          <div class="vsh-mini-gallery" id="vsh-mini-gallery"></div>
        </div>

        <!-- SECTION 1: CONTENT, LAYOUT & BROADCAST EXTRAS -->
        <details class="vsh-acc" id="vsh-acc-content" open>
          <summary>
            <span>🎛️ 1. Content, Layout &amp; Broadcast Extras</span>
            <button type="button" class="vsh-sec-reset" data-vsh-reset-sec="content">↺ Reset</button>
          </summary>
          <div class="vsh-acc-body">
            <div class="vsh-grid-3">
              <div>
                <label style="font-size:11px;">Top Header Mode</label>
                <div class="seg-bar" id="seg-vsh-header">
                  <button type="button" data-val="scorebar" class="active-chip">🎬 Active Scorebar on Top</button>
                  <button type="button" data-val="minimal">✨ Minimal VS Header</button>
                </div>
              </div>
              <div>
                <label style="font-size:11px;" for="vsh-layout-mode">Section Layout</label>
                <select id="vsh-layout-mode">
                  <option value="stacked">Stacked (Career + History)</option>
                  <option value="palmares-only">Career Results Only</option>
                  <option value="history-only">Match History Only</option>
                  <option value="side-by-side">Side by Side</option>
                  <option value="top3-list">Top 3 Highlight + List</option>
                </select>
              </div>
              <div>
                <label style="font-size:11px;" for="vsh-max-rows">Max Rows per Block</label>
                <select id="vsh-max-rows">
                  <option value="0">Auto (All Loaded)</option>
                  <option value="3">3 Rows</option>
                  <option value="4">4 Rows</option>
                  <option value="5">5 Rows</option>
                  <option value="6" selected>6 Rows</option>
                  <option value="8">8 Rows</option>
                  <option value="10">10 Rows</option>
                  <option value="12">12 Rows</option>
                </select>
              </div>
            </div>

            <div class="vsh-grid-2">
              <div>
                <label style="font-size:11px;">Career Ordering</label>
                <div class="seg-bar" id="seg-vsh-order">
                  <button type="button" data-val="best" class="active-chip">🏆 Best Placements</button>
                  <button type="button" data-val="recent">🕒 Most Recent</button>
                </div>
              </div>
              <div class="vsh-grid-2">
                ${sliderHtml('scrollSpeed', 'Auto-Scroll Speed', 14, 96, 2, 32, 'px/s')}
                ${sliderHtml('scrollMaskPct', 'Scroll Fade Mask', 0, 14, 1, 4, '%')}
              </div>
            </div>

            <div class="vsh-grid-4">
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-palmares" checked /> Career Results</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-matchhistory" checked /> Match History</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-heropeak" /> ★ Hero Peak Result</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-summary" /> 📊 Summary &amp; H2H</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-titles" checked /> Section Titles</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-logos" checked /> Event Logos</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-dates" checked /> Dates</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-entrants" checked /> Entrant Count</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-game" /> Game Name</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-autoscroll" checked /> Smooth Auto-Scroll</label>
            </div>
          </div>
        </details>

        <!-- SECTION 2: POSITION, GEOMETRY & MILLIMETRIC INDENTS -->
        <details class="vsh-acc" id="vsh-acc-layout">
          <summary>
            <span>📐 2. Position, Geometry &amp; Indents</span>
            <button type="button" class="vsh-sec-reset" data-vsh-reset-sec="layout">↺ Reset</button>
          </summary>
          <div class="vsh-acc-body">
            <div class="vsh-subhead">Canvas Margins &amp; Column Geometry</div>
            <div class="vsh-grid-4">
              ${sliderHtml('marginTop', 'Margin Top', 0, 180, 2, 26, 'px')}
              ${sliderHtml('marginBottom', 'Margin Bottom', 0, 180, 2, 32, 'px')}
              ${sliderHtml('marginLeft', 'Margin Left', 0, 240, 2, 56, 'px')}
              ${sliderHtml('marginRight', 'Margin Right', 0, 240, 2, 56, 'px')}
            </div>
            <div class="vsh-grid-4">
              ${sliderHtml('colWidth', 'Column Width (0=Auto)', 0, 920, 10, 0, 'px')}
              ${sliderHtml('colGap', 'Center Gutter', 12, 220, 2, 56, 'px')}
              ${selectHtml('colVAlign', 'Vertical Align', [['top', 'Top'], ['center', 'Center'], ['bottom', 'Bottom']])}
              ${selectHtml('indentMode', 'Indent Style', [['', 'Design Default'], ['plumb', 'Straight Plumb'], ['cascade', 'Cascade Step'], ['timeline', 'Center Spine']])}
            </div>
            <div class="vsh-grid-4">
              ${sliderHtml('p1OffsetX', 'P1 Column X', -240, 240, 2, 0, 'px')}
              ${sliderHtml('p1OffsetY', 'P1 Column Y', -240, 240, 2, 0, 'px')}
              ${sliderHtml('p2OffsetX', 'P2 Column X', -240, 240, 2, 0, 'px')}
              ${sliderHtml('p2OffsetY', 'P2 Column Y', -240, 240, 2, 0, 'px')}
            </div>

            <div class="vsh-subhead">Millimetric Indents &amp; Row Spacing</div>
            <div class="vsh-grid-3">
              ${sliderHtml('indentOuter', 'Outer Logo Indent', 0, 80, 1, 0, 'px')}
              ${sliderHtml('gapLogoBadge', 'Gap Logo ↔ Rank', 0, 48, 1, 14, 'px')}
              ${sliderHtml('gapBadgeTitle', 'Gap Rank ↔ Title', 0, 48, 1, 14, 'px')}
              ${sliderHtml('gapTitleMeta', 'Gap Title ↔ Meta', 0, 48, 1, 12, 'px')}
              ${sliderHtml('subIndent', 'Sub-Line Indent', 0, 40, 1, 0, 'px')}
              ${sliderHtml('stepIndent', 'Cascade Step / Row', 0, 24, 1, 0, 'px')}
            </div>
            <div class="vsh-grid-4">
              ${sliderHtml('rowHeight', 'Row Min Height', 42, 120, 2, 66, 'px')}
              ${sliderHtml('rowGap', 'Row Spacing', 2, 28, 1, 8, 'px')}
              ${sliderHtml('padTop', 'Row Pad Top', 2, 32, 1, 10, 'px')}
              ${sliderHtml('padBottom', 'Row Pad Bottom', 2, 32, 1, 10, 'px')}
              ${sliderHtml('padLeft', 'Row Pad Outer', 2, 48, 1, 14, 'px')}
              ${sliderHtml('padRight', 'Row Pad Inner', 2, 48, 1, 14, 'px')}
            </div>
          </div>
        </details>

        <!-- SECTION 3: ROW EVENT LOGOS & GLOBAL TOURNAMENT LOGO -->
        <details class="vsh-acc" id="vsh-acc-logos">
          <summary>
            <span>🏷️ 3. Event Logos &amp; Global Tournament Logo</span>
            <button type="button" class="vsh-sec-reset" data-vsh-reset-sec="logos">↺ Reset</button>
          </summary>
          <div class="vsh-acc-body">
            <div class="vsh-subhead">Per-Row Event Logo</div>
            <div class="vsh-grid-4">
              ${sliderHtml('logoSize', 'Event Logo Size', 24, 96, 2, 44, 'px')}
              ${sliderHtml('logoInnerZoom', 'Inner Zoom', 50, 220, 2, 100, '%')}
              ${sliderHtml('logoInnerX', 'Inner Offset X', -24, 24, 1, 0, 'px')}
              ${sliderHtml('logoInnerY', 'Inner Offset Y', -24, 24, 1, 0, 'px')}
            </div>
            <div class="vsh-grid-4">
              ${selectHtml('logoFrame', 'Logo Frame Shape', logoShapeOpts)}
              ${selectHtml('logoFit', 'Image Fit', [['contain', 'Contain'], ['cover', 'Cover']])}
              ${selectHtml('logoFx', 'Logo Visual Filter', [['normal', 'Normal'], ['mono', 'Monochrome'], ['high-contrast', 'High Contrast']])}
              ${sliderHtml('logoPad', 'Frame Padding', 0, 16, 1, 4, 'px')}
            </div>
            <div class="vsh-grid-4">
              ${sliderHtml('logoBorderW', 'Frame Border', 0, 5, 1, 1, 'px')}
              ${sliderHtml('logoRadius', 'Frame Radius', 0, 48, 1, 7, 'px')}
              ${sliderHtml('logoGlow', 'Logo Glow', 0, 24, 1, 0, 'px')}
              <div class="vsh-grid-2">
                ${colorHtml('logoBorderColor', 'Border', '#94a3b8')}
                ${colorHtml('logoBgColor', 'Frame Bg', '#020617')}
              </div>
            </div>

            <div class="vsh-subhead">Global Tournament Logo</div>
            <div class="vsh-pro-tb-group" style="margin-bottom:4px;">
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-glogo" /> Show Global Event Logo</label>
              <select data-vsh-sel="globalLogoLayer" style="width:auto;">
                <option value="behind">Layer: Behind Rows</option>
                <option value="front">Layer: Front</option>
              </select>
              <button type="button" class="vsh-sec-reset" data-vsh-glogo-pos="top">Top Center</button>
              <button type="button" class="vsh-sec-reset" data-vsh-glogo-pos="center">Center Spine</button>
              <button type="button" class="vsh-sec-reset" data-vsh-glogo-pos="bottom">Bottom Center</button>
              <button type="button" class="vsh-sec-reset" data-vsh-glogo-pos="watermark">Watermark</button>
            </div>
            <div class="vsh-grid-4">
              ${sliderHtml('globalLogoX', 'Global X', -900, 900, 5, 0, 'px')}
              ${sliderHtml('globalLogoY', 'Global Y', -480, 480, 5, 0, 'px')}
              ${sliderHtml('globalLogoSize', 'Global Size', 48, 680, 8, 220, 'px')}
              ${sliderHtml('globalLogoOpacity', 'Global Opacity', 0, 100, 2, 16, '%')}
              ${sliderHtml('globalLogoRotate', 'Rotation', -180, 180, 2, 0, 'deg')}
              ${sliderHtml('globalLogoGlow', 'Glow', 0, 32, 1, 0, 'px')}
              ${selectHtml('globalLogoBlend', 'Blend Mode', [['normal', 'Normal'], ['screen', 'Screen'], ['overlay', 'Overlay'], ['soft-light', 'Soft Light'], ['luminosity', 'Luminosity']])}
            </div>
          </div>
        </details>

        <!-- SECTION 4: PRO TYPOGRAPHY BY ROLE (CONNECTED TO PC FONTS) -->
        <details class="vsh-acc" id="vsh-acc-typo">
          <summary>
            <span>🔤 4. Pro Typography (6 Roles + PC Fonts)</span>
            <button type="button" class="vsh-sec-reset" data-vsh-reset-sec="typo">↺ Reset</button>
          </summary>
          <div class="vsh-acc-body">
            <div class="vsh-grid-2" style="align-items:end;">
              <div>
                <label style="font-size:11px;">Typography Role</label>
                <div class="seg-bar" id="seg-vsh-typo-role" style="flex-wrap:wrap;">
                  ${TYPO_ROLES.map((r, i) => `<button type="button" data-role="${r.id}" class="${r.id === activeTypoRole ? 'active-chip' : ''}">${esc(r.label)}</button>`).join('')}
                </div>
              </div>
              ${sliderHtml('textScale', 'Global Text Scale', 75, 145, 2, 100, '%')}
            </div>

            <div class="vsh-grid-4">
              <div class="vsh-ctrl">
                <label style="font-size:11px;margin:0;" for="vsh-t-font">Font Family (PC Fonts)</label>
                <select id="vsh-t-font">${fontOptsHtml}</select>
              </div>
              <div class="vsh-ctrl">
                <label style="font-size:11px;margin:0;" for="vsh-t-weight">Weight</label>
                <select id="vsh-t-weight">
                  <option value="">Default</option>
                  <option value="500">500 Medium</option>
                  <option value="600">600 SemiBold</option>
                  <option value="700">700 Bold</option>
                  <option value="800">800 ExtraBold</option>
                  <option value="900">900 Black</option>
                </select>
              </div>
              <div class="vsh-ctrl">
                <label style="font-size:11px;margin:0;" for="vsh-t-transform">Case Transform</label>
                <select id="vsh-t-transform">
                  <option value="">Default</option>
                  <option value="none">Normal</option>
                  <option value="uppercase">UPPERCASE</option>
                  <option value="capitalize">Title Case</option>
                </select>
              </div>
              <div class="vsh-ctrl">
                <label style="font-size:11px;margin:0;" for="vsh-t-maxlines">Auto-Fit Max Lines</label>
                <select id="vsh-t-maxlines">
                  <option value="2">2 Lines (Ellipsis)</option>
                  <option value="1">1 Line (Compact)</option>
                </select>
              </div>
            </div>

            <div class="vsh-grid-4">
              ${sliderHtml('typo_size', 'Font Size', 10, 72, 1, 21, 'px')}
              ${sliderHtml('typo_tracking', 'Letter Spacing', -0.05, 0.35, 0.01, 0.03, 'em')}
              ${sliderHtml('typo_lineHeight', 'Line Height', 0.9, 1.8, 0.05, 1.15, 'em')}
              ${sliderHtml('typo_strokeW', 'Text Stroke', 0, 4, 0.5, 0, 'px')}
              ${sliderHtml('typo_shadowBlur', 'Shadow Blur', 0, 24, 1, 6, 'px')}
              ${sliderHtml('typo_shadowOp', 'Shadow Opacity', 0, 100, 5, 0, '%')}
              <div class="vsh-grid-2">
                ${colorHtml('typo_color', 'Text Color', '#ffffff')}
                ${colorHtml('typo_strokeColor', 'Stroke', '#000000')}
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;justify-content:center;">
                <label class="toggle-item"><input type="checkbox" id="chk-vsh-t-italic" /> Italic</label>
                <label class="toggle-item"><input type="checkbox" id="chk-vsh-t-tabular" checked /> Tabular Nums</label>
              </div>
            </div>
          </div>
        </details>

        <!-- SECTION 5: HEADER & CENTRAL DIVIDER -->
        <details class="vsh-acc" id="vsh-acc-header">
          <summary>
            <span>🎬 5. Header &amp; Central Divider</span>
            <button type="button" class="vsh-sec-reset" data-vsh-reset-sec="header">↺ Reset</button>
          </summary>
          <div class="vsh-acc-body">
            <div class="vsh-subhead">Scorebar Header Embed Framing</div>
            <div class="vsh-grid-3">
              ${sliderHtml('sbHeight', 'Header Band Height', 96, 320, 2, 174, 'px')}
              ${sliderHtml('sbScale', 'Scorebar Scale', 65, 135, 1, 100, '%')}
              ${sliderHtml('sbCropTop', 'Top Crop', 0, 120, 2, 0, 'px')}
              ${sliderHtml('sbOffsetX', 'Scorebar Offset X', -320, 320, 2, 0, 'px')}
              ${sliderHtml('sbOffsetY', 'Scorebar Offset Y', -140, 140, 2, 0, 'px')}
              ${selectHtml('sbAlign', 'Scorebar Anchor', [['top center', 'Center'], ['top left', 'Left'], ['top right', 'Right']])}
            </div>

            <div class="vsh-subhead">Native VS Header Controls</div>
            <div class="vsh-grid-4">
              ${sliderHtml('minHeight', 'Native Height', 76, 220, 2, 122, 'px')}
              ${sliderHtml('minAvatarSize', 'Avatar Size', 36, 110, 2, 60, 'px')}
              ${sliderHtml('minAvatarZoom', 'Avatar Zoom', 70, 200, 2, 100, '%')}
              ${sliderHtml('minVsSize', 'VS Badge Size', 20, 64, 1, 34, 'px')}
            </div>
            <div class="vsh-grid-4">
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-min-score" /> Show Score</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-min-flags" checked /> Show Flags</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-min-handles" checked /> Show @Handles</label>
              <label class="toggle-item"><input type="checkbox" id="chk-vsh-min-avatars" checked /> Show Avatars</label>
            </div>

            <div class="vsh-subhead">Central Divider</div>
            <div class="vsh-grid-4">
              ${selectHtml('divider', 'Divider Style', divOpts)}
              ${sliderHtml('divWidth', 'Thickness', 1, 14, 1, 2, 'px')}
              ${sliderHtml('divHeightPct', 'Height', 20, 100, 2, 100, '%')}
              ${sliderHtml('divOpacity', 'Opacity', 0, 100, 2, 100, '%')}
              ${sliderHtml('divGlow', 'Glow', 0, 48, 2, 16, 'px')}
              ${sliderHtml('divOffsetX', 'Offset X', -240, 240, 2, 0, 'px')}
              ${colorHtml('divColor', 'Divider Color', '#facc15')}
              <label class="toggle-item" style="align-self:end;"><input type="checkbox" id="chk-vsh-div-badge" /> Center VS Badge</label>
            </div>
          </div>
        </details>

        <!-- SECTION 6: SHAPES, BORDERS & MEDALS -->
        <details class="vsh-acc" id="vsh-acc-shapes">
          <summary>
            <span>🧩 6. Shapes, Borders &amp; Medals</span>
            <button type="button" class="vsh-sec-reset" data-vsh-reset-sec="shapes">↺ Reset</button>
          </summary>
          <div class="vsh-acc-body">
            <div class="vsh-grid-4">
              ${selectHtml('archetype', 'Structural Archetype', archOpts)}
              ${selectHtml('rowShape', 'Row Shape', rowShapeOpts)}
              ${selectHtml('borderSides', 'Active Border Sides', [['', 'Design Default'], ['all', 'All Sides'], ['outer-accent', 'Outer Accent Bar'], ['bottom', 'Bottom Only'], ['top-bottom', 'Top & Bottom']])}
              ${selectHtml('medalStyle', 'Medal & W/L Style', medalOpts)}
            </div>
            <div class="vsh-grid-4">
              ${sliderHtml('chamferPx', 'Chamfer Cut', 0, 32, 1, 12, 'px')}
              ${sliderHtml('skewDeg', 'Skew Angle', -15, 15, 1, 0, 'deg')}
              ${sliderHtml('cardRadius', 'Corner Radius', 0, 48, 1, 8, 'px')}
              ${sliderHtml('borderWidth', 'Border Width', 0, 6, 1, 1, 'px')}
              ${sliderHtml('cardOpacity', 'Card Opacity', 0, 100, 2, 86, '%')}
              ${sliderHtml('blurPx', 'Glass Blur', 0, 28, 1, 0, 'px')}
              ${sliderHtml('medalScale', 'Medal / W-L Scale', 70, 145, 2, 100, '%')}
            </div>
            <div class="vsh-grid-4">
              ${colorHtml('cardBg', 'Card Bg', '#0f1626')}
              ${colorHtml('cardBorder', 'Border Color', '#94a3b8')}
              ${colorHtml('p1Color', 'P1 Accent', '#ff512f')}
              ${colorHtml('p2Color', 'P2 Accent', '#3b82f6')}
              ${colorHtml('accentColor', 'Main Accent', '#facc15')}
            </div>
          </div>
        </details>

        <!-- SECTION 7: BACKDROP, PATTERNS & MOTION FX -->
        <details class="vsh-acc" id="vsh-acc-fx">
          <summary>
            <span>✨ 7. Backdrop, Patterns &amp; Motion FX</span>
            <button type="button" class="vsh-sec-reset" data-vsh-reset-sec="fx">↺ Reset</button>
          </summary>
          <div class="vsh-acc-body">
            <div class="vsh-grid-4">
              ${selectHtml('bgMode', 'Backdrop Mode', [['design', 'Design Atmosphere'], ['transparent', 'Transparent (OBS)'], ['solid', 'Solid Color'], ['gradient', 'Custom Gradient']])}
              ${sliderHtml('bgOpacity', 'Background Opacity', 0, 100, 2, 88, '%')}
              ${sliderHtml('bgAngle', 'Gradient Angle', 0, 360, 5, 135, 'deg')}
              <div class="vsh-grid-2">
                ${colorHtml('bgColor1', 'Bg Color 1', '#090d18')}
                ${colorHtml('bgColor2', 'Bg Color 2', '#1e293b')}
              </div>
            </div>
            <div class="vsh-grid-4">
              ${selectHtml('bgPattern', 'Background Pattern', patOpts)}
              ${sliderHtml('patternOpacity', 'Pattern Opacity', 0, 80, 2, 14, '%')}
              ${sliderHtml('vignette', 'Vignette', 0, 90, 2, 28, '%')}
              ${sliderHtml('accentGlow', 'Accent Glow', 0, 64, 2, 20, 'px')}
            </div>
            <div class="vsh-grid-4">
              ${selectHtml('entryAnim', 'Entry Animation', entryOpts)}
              ${sliderHtml('entryMs', 'Entry Duration', 120, 1200, 20, 420, 'ms')}
              ${sliderHtml('staggerMs', 'Row Stagger', 0, 160, 5, 45, 'ms')}
              <label class="toggle-item" style="align-self:end;"><input type="checkbox" id="chk-vsh-sheen" /> ✨ Top-Row Sheen</label>
            </div>
          </div>
        </details>
      </div>`;
  }

  function renderMiniGallery() {
    const HD = window.FGC_VS_HISTORY_DESIGNS;
    const filterHost = $('vsh-arch-filters');
    const gridHost = $('vsh-mini-gallery');
    if (!HD || !filterHost || !gridHost) return;

    const all = HD.listAllRecipes();
    const curId = getEffectiveDesignId();

    if (!filterHost.dataset.built) {
      filterHost.dataset.built = '1';
      filterHost.innerHTML = [
        `<button type="button" data-arch="all" class="active-chip"><span>All</span> (${all.length})</button>`,
        ...HD.ARCHETYPES.map(a => `<button type="button" data-arch="${a.id}">${a.icon} ${esc(a.label)}</button>`)
      ].join('');
    }
    filterHost.querySelectorAll('button[data-arch]').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.arch === activeArchFilter);
    });

    const filtered = activeArchFilter === 'all' ? all : all.filter(r => r.archetype === activeArchFilter);
    const archMap = Object.fromEntries(HD.ARCHETYPES.map(a => [a.id, a]));
    gridHost.innerHTML = filtered.map(r => {
      const a = archMap[r.archetype] || {};
      const sw = r.swatch || r.surfaceBg || `linear-gradient(90deg, ${r.p1}, ${r.p2})`;
      return `
        <button type="button" class="vsh-mini-card ${r.id === curId ? 'active' : ''}" data-vsh-pick-design="${esc(r.id)}" data-shape="${esc(r.rowShape)}" data-no-i18n="1">
          <div class="vsh-mini-swatch" style="background:${sw};">
            <span class="vsh-mini-bar" style="border-left:3px solid ${r.p1};"></span>
            <span class="vsh-mini-bar" style="border-right:3px solid ${r.p2};"></span>
          </div>
          <div class="vsh-mini-name">${esc(r.name)}</div>
          <div class="vsh-mini-meta">${a.icon || ''} ${esc(a.label || r.archetype)} · ${esc(r.rowShape)}</div>
        </button>`;
    }).join('');
  }

  function applyVsDesign(designId, label = '') {
    if (!designId) return;
    pushUndoSnapshot();
    const cur = readHv();
    P.commitState({
      vs: {
        historyView: {
          ...cur,
          design: designId,
          styleMode: 'adaptive',
          overrides: { __replace: true }
        }
      }
    }, true);
    P.toast(`🎨 ${tr('History Design loaded')}: ${label || designId}`);
    setTimeout(() => {
      $('vs-preview-frame')?.contentWindow?.postMessage({ type: 'vs-history-replay-entry' }, '*');
      syncUI();
    }, 60);
  }

  function setValPair(id, val) {
    const rng = document.querySelector(`[data-vsh-rng="${id}"]`);
    const num = document.querySelector(`[data-vsh-num="${id}"]`);
    if (rng && document.activeElement !== rng) rng.value = String(val);
    if (num && document.activeElement !== num) num.value = String(val);
  }

  function syncUI() {
    if (!mounted) return;
    const st = P.getState?.() || {};
    const vs = st.vs || {};
    const hv = readHv();
    const ov = hv.overrides || {};
    const rec = getActiveRecipe();
    const HD = window.FGC_VS_HISTORY_DESIGNS;
    const archObj = HD?.ARCHETYPES?.find(a => a.id === (ov.archetype || rec.archetype));

    // Active Recipe banner
    if ($('vsh-active-design-name')) $('vsh-active-design-name').textContent = rec.name || rec.id;
    if ($('vsh-active-arch-badge')) $('vsh-active-arch-badge').textContent = archObj ? `${archObj.icon} ${archObj.label}` : (ov.archetype || rec.archetype);
    const ovCount = Object.keys(ov).filter(k => k !== '__replace' && ov[k] !== undefined && ov[k] !== null && ov[k] !== '').length;
    if ($('vsh-ov-count-badge')) $('vsh-ov-count-badge').textContent = ovCount > 0 ? `${ovCount} ${tr('override(s)')}` : tr('Factory Defaults');

    // Segmented controls & selects
    $('seg-vsh-header')?.querySelectorAll('button[data-val]').forEach(b => b.classList.toggle('active-chip', b.dataset.val === hv.headerMode));
    $('seg-vsh-order')?.querySelectorAll('button[data-val]').forEach(b => b.classList.toggle('active-chip', b.dataset.val === hv.palmaresMode));
    if ($('vsh-layout-mode')) $('vsh-layout-mode').value = hv.layoutMode || 'stacked';
    if ($('vsh-max-rows')) $('vsh-max-rows').value = String(hv.maxRows);

    const setChk = (id, v) => { if ($(id)) $(id).checked = Boolean(v); };
    setChk('chk-vsh-mirror', hv.mirrorLock !== false);
    setChk('chk-vsh-palmares', hv.showPalmares);
    setChk('chk-vsh-matchhistory', hv.showMatchHistory);
    setChk('chk-vsh-heropeak', hv.heroPeak);
    setChk('chk-vsh-summary', hv.showSummaryBar);
    setChk('chk-vsh-titles', hv.showSectionTitles);
    setChk('chk-vsh-logos', hv.showEventLogos);
    setChk('chk-vsh-dates', hv.showDates);
    setChk('chk-vsh-entrants', hv.showEntrantCount);
    setChk('chk-vsh-game', hv.showGame);
    setChk('chk-vsh-autoscroll', hv.autoScroll);
    setChk('chk-vsh-glogo', ov.showGlobalLogo);
    setChk('chk-vsh-min-score', ov.minShowScore !== undefined ? ov.minShowScore : vs.showScore);
    setChk('chk-vsh-min-flags', ov.minShowFlags !== false);
    setChk('chk-vsh-min-handles', ov.minShowHandles !== false);
    setChk('chk-vsh-min-avatars', ov.minShowAvatars !== false);
    setChk('chk-vsh-div-badge', ov.divShowBadge);
    setChk('chk-vsh-sheen', ov.sheen !== undefined ? ov.sheen : rec.sheen);

    // Guides checkboxes
    setChk('chk-vsh-g-title', previewGuides.title);
    setChk('chk-vsh-g-action', previewGuides.action);
    setChk('chk-vsh-g-grid', previewGuides.grid);
    setChk('chk-vsh-g-center', previewGuides.center);
    setChk('chk-vsh-g-indents', previewGuides.indents);
    setChk('chk-vsh-g-snap', previewGuides.snap);

    // Slider + numeric input pairs
    setValPair('bgOpacity', hv.bgOpacity);
    setValPair('textScale', hv.textScale);
    setValPair('logoSize', ov.logoSize ?? (hv.logoSize !== DEFAULTS.logoSize ? hv.logoSize : (rec.logoSize || 44)));
    setValPair('rowGap', ov.rowGap ?? (hv.rowGap !== DEFAULTS.rowGap ? hv.rowGap : (rec.rowGap || 8)));
    setValPair('scrollSpeed', ov.scrollSpeed ?? 32);
    setValPair('scrollMaskPct', ov.scrollMaskPct ?? 4);
    setValPair('marginTop', ov.marginTop ?? 26);
    setValPair('marginBottom', ov.marginBottom ?? 32);
    setValPair('marginLeft', ov.marginLeft ?? 56);
    setValPair('marginRight', ov.marginRight ?? 56);
    setValPair('colWidth', ov.colWidth ?? 0);
    setValPair('colGap', ov.colGap ?? rec.colGap ?? 56);
    setValPair('p1OffsetX', ov.p1OffsetX ?? 0);
    setValPair('p1OffsetY', ov.p1OffsetY ?? 0);
    setValPair('p2OffsetX', hv.mirrorLock ? -(ov.p1OffsetX ?? 0) : (ov.p2OffsetX ?? 0));
    setValPair('p2OffsetY', hv.mirrorLock ? (ov.p1OffsetY ?? 0) : (ov.p2OffsetY ?? 0));
    setValPair('indentOuter', ov.indentOuter ?? rec.indentOuter ?? 0);
    setValPair('gapLogoBadge', ov.gapLogoBadge ?? rec.gapLogoBadge ?? 14);
    setValPair('gapBadgeTitle', ov.gapBadgeTitle ?? rec.gapBadgeTitle ?? 14);
    setValPair('gapTitleMeta', ov.gapTitleMeta ?? rec.gapTitleMeta ?? 12);
    setValPair('subIndent', ov.subIndent ?? 0);
    setValPair('stepIndent', ov.stepIndent ?? rec.stepIndent ?? 0);
    setValPair('rowHeight', ov.rowHeight ?? rec.rowHeight ?? 66);
    setValPair('padTop', ov.padTop ?? rec.padY ?? 10);
    setValPair('padBottom', ov.padBottom ?? rec.padY ?? 10);
    setValPair('padLeft', ov.padLeft ?? rec.padX ?? 14);
    setValPair('padRight', ov.padRight ?? rec.padX ?? 14);
    setValPair('logoInnerZoom', ov.logoInnerZoom ?? 100);
    setValPair('logoInnerX', ov.logoInnerX ?? 0);
    setValPair('logoInnerY', ov.logoInnerY ?? 0);
    setValPair('logoPad', ov.logoPad ?? rec.logoPad ?? 4);
    setValPair('logoBorderW', ov.logoBorderW ?? 1);
    setValPair('logoRadius', ov.logoRadius ?? 7);
    setValPair('logoGlow', ov.logoGlow ?? 0);
    setValPair('globalLogoX', ov.globalLogoX ?? 0);
    setValPair('globalLogoY', ov.globalLogoY ?? 0);
    setValPair('globalLogoSize', ov.globalLogoSize ?? 220);
    setValPair('globalLogoOpacity', ov.globalLogoOpacity ?? 16);
    setValPair('globalLogoRotate', ov.globalLogoRotate ?? 0);
    setValPair('globalLogoGlow', ov.globalLogoGlow ?? 0);
    setValPair('sbHeight', ov.sbHeight ?? 174);
    setValPair('sbScale', ov.sbScale ?? 100);
    setValPair('sbCropTop', ov.sbCropTop ?? 0);
    setValPair('sbOffsetX', ov.sbOffsetX ?? 0);
    setValPair('sbOffsetY', ov.sbOffsetY ?? 0);
    setValPair('minHeight', ov.minHeight ?? 122);
    setValPair('minAvatarSize', ov.minAvatarSize ?? 60);
    setValPair('minAvatarZoom', ov.minAvatarZoom ?? 100);
    setValPair('minVsSize', ov.minVsSize ?? 34);
    setValPair('divWidth', ov.divWidth ?? 2);
    setValPair('divHeightPct', ov.divHeightPct ?? 100);
    setValPair('divOpacity', ov.divOpacity ?? 100);
    setValPair('divGlow', ov.divGlow ?? rec.accentGlow ?? 16);
    setValPair('divOffsetX', ov.divOffsetX ?? 0);
    setValPair('chamferPx', ov.chamferPx ?? rec.chamferPx ?? 12);
    setValPair('skewDeg', ov.skewDeg ?? rec.skewDeg ?? 0);
    setValPair('cardRadius', ov.cardRadius ?? rec.cardRadius ?? 8);
    setValPair('borderWidth', ov.borderWidth ?? rec.borderWidth ?? 1);
    setValPair('cardOpacity', ov.cardOpacity ?? rec.cardOpacity ?? 86);
    setValPair('blurPx', ov.blurPx ?? rec.blurPx ?? 0);
    setValPair('medalScale', ov.medalScale ?? 100);
    setValPair('bgAngle', ov.bgAngle ?? 135);
    setValPair('patternOpacity', ov.patternOpacity ?? 14);
    setValPair('vignette', ov.vignette ?? rec.vignette ?? 28);
    setValPair('accentGlow', ov.accentGlow ?? rec.accentGlow ?? 20);
    setValPair('entryMs', ov.entryMs ?? rec.entryMs ?? 420);
    setValPair('staggerMs', ov.staggerMs ?? rec.staggerMs ?? 45);

    // Selects
    document.querySelectorAll('#vs-history-mount select[data-vsh-sel]').forEach(sel => {
      const k = sel.dataset.vshSel;
      if (document.activeElement !== sel) sel.value = String(ov[k] ?? '');
    });

    // Typography role controls
    const roleObj = (ov.typography && ov.typography[activeTypoRole]) || {};
    $('seg-vsh-typo-role')?.querySelectorAll('button[data-role]').forEach(b => b.classList.toggle('active-chip', b.dataset.role === activeTypoRole));
    if ($('vsh-t-font') && document.activeElement !== $('vsh-t-font')) $('vsh-t-font').value = roleObj.font || 'theme';
    if ($('vsh-t-weight') && document.activeElement !== $('vsh-t-weight')) $('vsh-t-weight').value = roleObj.weight || '';
    if ($('vsh-t-transform') && document.activeElement !== $('vsh-t-transform')) $('vsh-t-transform').value = roleObj.transform || '';
    if ($('vsh-t-maxlines') && document.activeElement !== $('vsh-t-maxlines')) $('vsh-t-maxlines').value = String(roleObj.maxLines ?? 2);
    setChk('chk-vsh-t-italic', roleObj.italic);
    setChk('chk-vsh-t-tabular', roleObj.tabular !== false);
    const defRoleSize = { names: 38, section: 17, rank: rec.badgeSize || 16, title: rec.titleSize || 21, meta: rec.metaSize || 13, h2h: 15 }[activeTypoRole] || 20;
    setValPair('typo_size', roleObj.size ?? defRoleSize);
    setValPair('typo_tracking', roleObj.tracking ?? (activeTypoRole === 'title' ? (rec.tracking ?? 0.03) : 0.04));
    setValPair('typo_lineHeight', roleObj.lineHeight ?? 1.15);
    setValPair('typo_strokeW', roleObj.strokeW ?? 0);
    setValPair('typo_shadowBlur', roleObj.shadowBlur ?? 6);
    setValPair('typo_shadowOp', roleObj.shadowOp ?? 0);

    // Status line
    const statusEl = $('vsh-panel-status');
    if (statusEl && !syncing) {
      const p1Plm = Array.isArray(vs.p1Stats?.palmares) ? vs.p1Stats.palmares.length : 0;
      const p1Mh = Array.isArray(vs.p1Stats?.matchHistory) ? vs.p1Stats.matchHistory.length : 0;
      const p2Plm = Array.isArray(vs.p2Stats?.palmares) ? vs.p2Stats.palmares.length : 0;
      const p2Mh = Array.isArray(vs.p2Stats?.matchHistory) ? vs.p2Stats.matchHistory.length : 0;
      statusEl.textContent = `P1: ${p1Plm} ${tr('results')} · ${p1Mh} sets  |  P2: ${p2Plm} ${tr('results')} · ${p2Mh} sets  ·  OBS: /vs.html?mode=history`;
    }

    if (galleryOpen) renderMiniGallery();
    updateUndoButtons();
  }

  function updateTypoField(field, val, immediate = true) {
    const cur = readHv();
    const curTypo = (cur.overrides?.typography && typeof cur.overrides.typography === 'object') ? structuredClone(cur.overrides.typography) : {};
    curTypo[activeTypoRole] = { ...(curTypo[activeTypoRole] || {}), [field]: val };
    commitOverrides({ typography: curTypo }, immediate, immediate);
  }

  function applySliderKey(key, rawVal, immediate = true) {
    const val = Number(rawVal);
    if (!Number.isFinite(val)) return;
    if (key.startsWith('typo_')) {
      updateTypoField(key.slice(5), val, immediate);
      return;
    }
    if (key === 'bgOpacity' || key === 'textScale') {
      commitHv({ [key]: val }, immediate, immediate);
      return;
    }
    const hv = readHv();
    if (key === 'p1OffsetX' && hv.mirrorLock) {
      commitOverrides({ p1OffsetX: val, p2OffsetX: -val }, immediate, immediate);
      setValPair('p2OffsetX', -val);
      return;
    }
    if (key === 'p1OffsetY' && hv.mirrorLock) {
      commitOverrides({ p1OffsetY: val, p2OffsetY: val }, immediate, immediate);
      setValPair('p2OffsetY', val);
      return;
    }
    if (key === 'p2OffsetX' && hv.mirrorLock) {
      commitOverrides({ p1OffsetX: -val, p2OffsetX: val }, immediate, immediate);
      setValPair('p1OffsetX', -val);
      return;
    }
    if (key === 'p2OffsetY' && hv.mirrorLock) {
      commitOverrides({ p1OffsetY: val, p2OffsetY: val }, immediate, immediate);
      setValPair('p1OffsetY', val);
      return;
    }
    commitOverrides({ [key]: val }, immediate, immediate);
  }

  function resetSection(sec) {
    const groups = {
      content: () => commitHv({ headerMode: 'scorebar', layoutMode: 'stacked', heroPeak: false, showSummaryBar: false, showPalmares: true, showMatchHistory: true, showSectionTitles: true, showEventLogos: true, showDates: true, showEntrantCount: true, showGame: false, palmaresMode: 'best', maxRows: 6, autoScroll: true, overrides: { ...readHv().overrides, scrollSpeed: null, scrollMaskPct: null, __replace: true } }, true),
      layout:  () => commitOverrides({ marginTop: null, marginBottom: null, marginLeft: null, marginRight: null, colWidth: null, colGap: null, colVAlign: null, indentMode: null, p1OffsetX: null, p1OffsetY: null, p2OffsetX: null, p2OffsetY: null, indentOuter: null, gapLogoBadge: null, gapBadgeTitle: null, gapTitleMeta: null, subIndent: null, stepIndent: null, rowHeight: null, rowGap: null, padTop: null, padBottom: null, padLeft: null, padRight: null, plmOffsetX: null, plmOffsetY: null, mhOffsetX: null, mhOffsetY: null, secOffsetX: null, secOffsetY: null, sumOffsetX: null, sumOffsetY: null }, true),
      logos:   () => commitOverrides({ logoSize: null, logoInnerZoom: null, logoInnerX: null, logoInnerY: null, logoFrame: null, logoFit: null, logoFx: null, logoPad: null, logoBorderW: null, logoRadius: null, logoGlow: null, logoBorderColor: null, logoBgColor: null, showGlobalLogo: null, globalLogoLayer: null, globalLogoX: null, globalLogoY: null, globalLogoSize: null, globalLogoOpacity: null, globalLogoRotate: null, globalLogoGlow: null, globalLogoBlend: null }, true),
      typo:    () => { commitHv({ textScale: 100 }, true, false); commitOverrides({ typography: null }, true); },
      header:  () => commitOverrides({ hdrOffsetX: null, hdrOffsetY: null, sbHeight: null, sbScale: null, sbCropTop: null, sbOffsetX: null, sbOffsetY: null, sbAlign: null, minHeight: null, minAvatarSize: null, minAvatarZoom: null, minAvatarX: null, minAvatarY: null, minVsSize: null, minShowScore: null, minShowFlags: null, minShowHandles: null, minShowAvatars: null, minBgColor: null, divider: null, divWidth: null, divHeightPct: null, divOpacity: null, divGlow: null, divOffsetX: null, divColor: null, divShowBadge: null }, true),
      shapes:  () => commitOverrides({ archetype: null, rowShape: null, borderSides: null, medalStyle: null, chamferPx: null, skewDeg: null, cardRadius: null, borderWidth: null, cardOpacity: null, blurPx: null, medalScale: null, cardBg: null, cardBorder: null, p1Color: null, p2Color: null, accentColor: null }, true),
      fx:      () => { commitHv({ bgOpacity: 88 }, true, false); commitOverrides({ bgMode: null, bgAngle: null, bgColor1: null, bgColor2: null, bgPattern: null, patternOpacity: null, vignette: null, accentGlow: null, entryAnim: null, entryMs: null, staggerMs: null, sheen: null }, true); }
    };
    if (groups[sec]) {
      groups[sec]();
      syncUI();
      P.toast(`↺ ${tr('Section reset to design defaults')}`);
    }
  }

  function undo() {
    if (!undoStack.length) return;
    redoStack.push(structuredClone(readHv()));
    const prev = undoStack.pop();
    P.commitState({ vs: { historyView: { ...prev, overrides: { ...(prev.overrides || {}), __replace: true } } } }, true);
    updateUndoButtons();
    syncUI();
    P.toast(`↶ ${tr('Undid History layout change')}`);
  }

  function redo() {
    if (!redoStack.length) return;
    undoStack.push(structuredClone(readHv()));
    const next = redoStack.pop();
    P.commitState({ vs: { historyView: { ...next, overrides: { ...(next.overrides || {}), __replace: true } } } }, true);
    updateUndoButtons();
    syncUI();
    P.toast(`↷ ${tr('Redid History layout change')}`);
  }

  function onPreviewDragPatch(ovPatch, commit = true) {
    if (!ovPatch || typeof ovPatch !== 'object') return;
    commitOverrides(ovPatch, Boolean(commit), Boolean(commit));
    if (commit) syncUI();
  }

  function onPreviewElementSelect(elKey, moved = false) {
    if (!elKey || moved) return;
    // Open corresponding accordion section WITHOUT calling scrollIntoView (zero page jump!)
    const secMap = {
      'header': 'vsh-acc-header',
      'divider': 'vsh-acc-header',
      'global-logo': 'vsh-acc-logos',
      'row-logo': 'vsh-acc-logos',
      'p1-col': 'vsh-acc-layout',
      'p2-col': 'vsh-acc-layout',
      'palmares-box': 'vsh-acc-layout',
      'history-box': 'vsh-acc-layout',
      'sec-title': 'vsh-acc-typo',
      'summary-bar': 'vsh-acc-content'
    };
    const accId = secMap[elKey];
    if (accId && $(accId)) $(accId).open = true;
    if (elKey === 'sec-title') {
      activeTypoRole = 'section';
      syncUI();
    }
  }

  function bindEvents() {
    const mount = $('vs-history-mount');
    if (!mount) return;

    // Header mode & ordering segmented buttons
    $('seg-vsh-header')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-val]');
      if (!b) return;
      commitHv({ headerMode: b.dataset.val }, true);
      syncUI();
    });
    $('seg-vsh-order')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-val]');
      if (!b) return;
      commitHv({ palmaresMode: b.dataset.val }, true);
      syncUI();
    });
    $('vsh-layout-mode')?.addEventListener('change', (e) => commitHv({ layoutMode: e.target.value }, true));
    $('vsh-max-rows')?.addEventListener('change', (e) => commitHv({ maxRows: Number(e.target.value) }, true));

    // Top-level boolean checkboxes
    const bindTopChk = (id, key) => $(id)?.addEventListener('change', (e) => commitHv({ [key]: Boolean(e.target.checked) }, true));
    bindTopChk('chk-vsh-mirror', 'mirrorLock');
    bindTopChk('chk-vsh-palmares', 'showPalmares');
    bindTopChk('chk-vsh-matchhistory', 'showMatchHistory');
    bindTopChk('chk-vsh-heropeak', 'heroPeak');
    bindTopChk('chk-vsh-summary', 'showSummaryBar');
    bindTopChk('chk-vsh-titles', 'showSectionTitles');
    bindTopChk('chk-vsh-logos', 'showEventLogos');
    bindTopChk('chk-vsh-dates', 'showDates');
    bindTopChk('chk-vsh-entrants', 'showEntrantCount');
    bindTopChk('chk-vsh-game', 'showGame');
    bindTopChk('chk-vsh-autoscroll', 'autoScroll');

    // Override boolean checkboxes
    const bindOvChk = (id, key) => $(id)?.addEventListener('change', (e) => commitOverrides({ [key]: Boolean(e.target.checked) }, true));
    bindOvChk('chk-vsh-glogo', 'showGlobalLogo');
    bindOvChk('chk-vsh-min-score', 'minShowScore');
    bindOvChk('chk-vsh-min-flags', 'minShowFlags');
    bindOvChk('chk-vsh-min-handles', 'minShowHandles');
    bindOvChk('chk-vsh-min-avatars', 'minShowAvatars');
    bindOvChk('chk-vsh-div-badge', 'divShowBadge');
    bindOvChk('chk-vsh-sheen', 'sheen');

    // Preview-only guides checkboxes
    const bindGuide = (id, key) => $(id)?.addEventListener('change', (e) => {
      previewGuides[key] = Boolean(e.target.checked);
      pushGuidesToPreview();
    });
    bindGuide('chk-vsh-g-title', 'title');
    bindGuide('chk-vsh-g-action', 'action');
    bindGuide('chk-vsh-g-grid', 'grid');
    bindGuide('chk-vsh-g-center', 'center');
    bindGuide('chk-vsh-g-indents', 'indents');
    bindGuide('chk-vsh-g-snap', 'snap');

    // Delegated slider + editable numeric input sync
    mount.addEventListener('input', (e) => {
      const rng = e.target.closest('input[data-vsh-rng]');
      if (rng) {
        const k = rng.dataset.vshRng;
        const num = mount.querySelector(`input[data-vsh-num="${k}"]`);
        if (num) num.value = rng.value;
        applySliderKey(k, rng.value, false);
        return;
      }
      const col = e.target.closest('input[data-vsh-col]');
      if (col) {
        const k = col.dataset.vshCol;
        if (k.startsWith('typo_')) updateTypoField(k.slice(5), col.value, false);
        else commitOverrides({ [k]: col.value }, false, false);
      }
    });

    mount.addEventListener('change', (e) => {
      const rng = e.target.closest('input[data-vsh-rng]');
      if (rng) { applySliderKey(rng.dataset.vshRng, rng.value, true); return; }
      const num = e.target.closest('input[data-vsh-num]');
      if (num) {
        const k = num.dataset.vshNum;
        const clamped = Math.max(Number(num.min), Math.min(Number(num.max), Number(num.value)));
        if (Number.isFinite(clamped)) {
          num.value = String(clamped);
          const r = mount.querySelector(`input[data-vsh-rng="${k}"]`);
          if (r) r.value = String(clamped);
          applySliderKey(k, clamped, true);
        }
        return;
      }
      const sel = e.target.closest('select[data-vsh-sel]');
      if (sel) {
        commitOverrides({ [sel.dataset.vshSel]: sel.value || null }, true);
        return;
      }
      const col = e.target.closest('input[data-vsh-col]');
      if (col) {
        const k = col.dataset.vshCol;
        if (k.startsWith('typo_')) updateTypoField(k.slice(5), col.value, true);
        else commitOverrides({ [k]: col.value }, true);
      }
    });

    // Delegated clicks: section reset, color reset, global logo quick positions, gallery design pick
    mount.addEventListener('click', (e) => {
      const secReset = e.target.closest('[data-vsh-reset-sec]');
      if (secReset) {
        e.preventDefault();
        e.stopPropagation();
        resetSection(secReset.dataset.vshResetSec);
        return;
      }
      const colClr = e.target.closest('[data-vsh-col-clr]');
      if (colClr) {
        const k = colClr.dataset.vshColClr;
        if (k.startsWith('typo_')) updateTypoField(k.slice(5), '', true);
        else commitOverrides({ [k]: null }, true);
        syncUI();
        return;
      }
      const gPos = e.target.closest('[data-vsh-glogo-pos]');
      if (gPos) {
        const map = {
          top:       { showGlobalLogo: true, globalLogoX: 0, globalLogoY: -360, globalLogoSize: 150, globalLogoOpacity: 90, globalLogoLayer: 'front' },
          center:    { showGlobalLogo: true, globalLogoX: 0, globalLogoY: 20,   globalLogoSize: 170, globalLogoOpacity: 88, globalLogoLayer: 'front' },
          bottom:    { showGlobalLogo: true, globalLogoX: 0, globalLogoY: 430,  globalLogoSize: 140, globalLogoOpacity: 92, globalLogoLayer: 'front' },
          watermark: { showGlobalLogo: true, globalLogoX: 0, globalLogoY: 40,   globalLogoSize: 520, globalLogoOpacity: 12, globalLogoLayer: 'behind' }
        };
        if (map[gPos.dataset.vshGlogoPos]) { commitOverrides(map[gPos.dataset.vshGlogoPos], true); syncUI(); }
        return;
      }
      const pickCard = e.target.closest('[data-vsh-pick-design]');
      if (pickCard) {
        const id = pickCard.dataset.vshPickDesign;
        const name = pickCard.querySelector('.vsh-mini-name')?.textContent || id;
        applyVsDesign(id, name);
      }
    });

    // Typography role selector & controls
    $('seg-vsh-typo-role')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-role]');
      if (!b) return;
      activeTypoRole = b.dataset.role;
      syncUI();
    });
    $('vsh-t-font')?.addEventListener('change', (e) => updateTypoField('font', e.target.value, true));
    $('vsh-t-weight')?.addEventListener('change', (e) => updateTypoField('weight', e.target.value, true));
    $('vsh-t-transform')?.addEventListener('change', (e) => updateTypoField('transform', e.target.value, true));
    $('vsh-t-maxlines')?.addEventListener('change', (e) => updateTypoField('maxLines', Number(e.target.value), true));
    $('chk-vsh-t-italic')?.addEventListener('change', (e) => updateTypoField('italic', Boolean(e.target.checked), true));
    $('chk-vsh-t-tabular')?.addEventListener('change', (e) => updateTypoField('tabular', Boolean(e.target.checked), true));

    // Inline 48-Design Gallery toggle & archetype filter
    $('btn-vsh-toggle-gallery')?.addEventListener('click', () => {
      galleryOpen = !galleryOpen;
      const gp = $('vsh-gallery-panel');
      if (gp) gp.style.display = galleryOpen ? 'flex' : 'none';
      if (galleryOpen) renderMiniGallery();
    });
    $('vsh-arch-filters')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-arch]');
      if (!b) return;
      activeArchFilter = b.dataset.arch;
      renderMiniGallery();
    });

    // Top Studio Action Bar buttons
    $('btn-vsh-sync')?.addEventListener('click', async () => {
      if (syncing) return;
      const btn = $('btn-vsh-sync');
      const statusEl = $('vsh-panel-status');
      syncing = true;
      if (btn) btn.disabled = true;
      if (statusEl) statusEl.textContent = `⏳ ${tr('Loading career results & match history...')}`;
      try { await window.FGC_VS_STATS?.syncBothPlayers?.(true, false); }
      finally { syncing = false; if (btn) btn.disabled = false; syncUI(); }
    });

    $('btn-vsh-copy-url')?.addEventListener('click', () => {
      const base = ($('vs-url-text')?.textContent || 'http://localhost:8787/vs.html').replace(/\/vs\.html$/, '/vs.html');
      const url = `${base}?mode=history`;
      navigator.clipboard?.writeText(url).then(() => P.toast(`📋 ${tr('Copied')} ${url}`)).catch(() => P.toast(url));
    });

    $('btn-vsh-play-entry')?.addEventListener('click', () => {
      $('vs-preview-frame')?.contentWindow?.postMessage({ type: 'vs-history-replay-entry' }, '*');
      P.toast(`▶ ${tr('Replaying History entry animation')}`);
    });

    $('btn-vsh-edit-stats')?.addEventListener('click', () => {
      $('vs-insp-tabs')?.querySelector('button[data-vspane="stats"]')?.click();
    });

    $('btn-vsh-demo')?.addEventListener('click', () => {
      $('btn-vs-stats-demo')?.click();
      setTimeout(syncUI, 120);
    });

    $('btn-vsh-undo')?.addEventListener('click', undo);
    $('btn-vsh-redo')?.addEventListener('click', redo);

    $('btn-vsh-copy-style')?.addEventListener('click', () => {
      styleClipboard = structuredClone(readHv());
      if ($('btn-vsh-paste-style')) $('btn-vsh-paste-style').disabled = false;
      P.toast(`📋 ${tr('Copied History Pro Studio style')}`);
    });

    $('btn-vsh-paste-style')?.addEventListener('click', () => {
      if (!styleClipboard) return;
      pushUndoSnapshot();
      P.commitState({
        vs: {
          historyView: {
            ...structuredClone(styleClipboard),
            overrides: { ...(styleClipboard.overrides || {}), __replace: true }
          }
        }
      }, true);
      syncUI();
      P.toast(`📥 ${tr('Pasted History Pro Studio style')}`);
    });

    $('btn-vsh-reset-design')?.addEventListener('click', () => {
      pushUndoSnapshot();
      const cur = readHv();
      P.commitState({
        vs: {
          historyView: {
            ...DEFAULTS,
            design: cur.design || '',
            headerMode: cur.headerMode || 'scorebar',
            overrides: { __replace: true }
          }
        }
      }, true);
      syncUI();
      P.toast(`↺ ${tr('History View settings reset to defaults')}`);
    });

    // Keyboard Undo / Redo (Ctrl+Z / Ctrl+Y) when VS History pane is active
    window.addEventListener('keydown', (e) => {
      if (!$('vspane-history')?.classList.contains('active')) return;
      if (!$('ws-vs')?.classList.contains('active')) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
        else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
      }
    });

    // Refresh PC fonts dropdown automatically when custom fonts load/change
    window.FGC_CUSTOM_FONTS?.onChange?.((list) => {
      const sel = $('vsh-t-font');
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = window.FGC_CUSTOM_FONTS.buildSelectOptionsHtml(BUILTIN_FONTS, list);
      sel.value = prev || 'theme';
    });

    $('vs-preview-frame')?.addEventListener('load', () => {
      setTimeout(pushGuidesToPreview, 180);
    });
  }

  function init() {
    const mount = $('vs-history-mount');
    if (!mount || mounted) return;
    mounted = true;
    mount.innerHTML = buildMountHtml();
    bindEvents();
    syncUI();
    pushGuidesToPreview();

    if (window.FGC_DOCK_CFG && typeof window.FGC_DOCK_CFG.syncUI === 'function') {
      const orig = window.FGC_DOCK_CFG.syncUI;
      window.FGC_DOCK_CFG.syncUI = (...args) => { orig(...args); syncUI(); };
    }
    window.addEventListener('fgc-lang-change', () => setTimeout(syncUI, 20));
    window.FGC_I18N?.applyNow?.();
  }

  window.FGC_VS_HISTORY_PANEL = {
    syncUI,
    applyVsDesign,
    onPreviewDragPatch,
    onPreviewElementSelect,
    undo,
    redo
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
