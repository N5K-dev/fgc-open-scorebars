// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Results / Top 8 Pro Studio Extensions
 *  1. National / Custom Flag as Card Background (Global + Per-Card Override, Opacity & Toggle)
 *  2. Multi-Character Team Support per Placement (KOF 3v3, 2v2 Duos, Tag Teams, 1..6 Fighters,
 *     Pack Renders + Custom PNG Uploads, Ordering, Per-Fighter Framing & Composition Modes)
 * Zero dependencies, 100% backwards-compatible with single-character default mode.
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const FLAGS_MAP = window.FGC_FLAGS || {};

  // Inject compact scoped CSS for per-row Flag BG & Multi-Char Team Studio inside .res-frame-drawer
  if (!document.getElementById('fgc-res-pro-css')) {
    const st = document.createElement('style');
    st.id = 'fgc-res-pro-css';
    st.textContent = `
      .res-pro-section {
        grid-column: 1 / -1;
        margin-top: 6px;
        padding-top: 8px;
        border-top: 1px solid rgba(255,255,255,0.09);
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .res-pro-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px;
      }
      .res-pro-head strong {
        font-size: 10.5px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: #93c5fd;
      }
      .res-pro-fbg-row {
        display: grid;
        grid-template-columns: auto auto 1fr;
        gap: 8px;
        align-items: center;
      }
      .res-pro-flag-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        font-size: 10.5px;
        height: 26px;
      }
      .res-pro-flag-btn .rpf-svg {
        width: 20px;
        height: 13px;
        display: inline-block;
        border-radius: 2px;
        overflow: hidden;
        flex-shrink: 0;
      }
      .res-pro-flag-btn .rpf-svg svg,
      .res-pro-flag-btn .rpf-svg img { width: 100%; height: 100%; display: block; object-fit: cover; }
      .res-team-list {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .res-team-item {
        background: rgba(8, 13, 24, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.22);
        border-radius: 7px;
        padding: 6px 8px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .res-team-item.is-active {
        border-color: rgba(34, 211, 238, 0.75);
        background: rgba(12, 24, 42, 0.85);
      }
      .res-team-item-top {
        display: grid;
        grid-template-columns: 22px 1fr auto;
        gap: 6px;
        align-items: center;
      }
      .res-team-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        border-radius: 5px;
        background: rgba(56, 189, 248, 0.18);
        color: #7dd3fc;
        font-size: 10px;
        font-weight: 800;
      }
      .res-team-item-actions {
        display: inline-flex;
        gap: 3px;
        align-items: center;
      }
      .res-team-item-actions button {
        padding: 2px 6px !important;
        font-size: 10.5px !important;
        height: 24px !important;
      }
      .res-team-sliders {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr auto;
        gap: 8px;
        align-items: center;
        padding-top: 4px;
        border-top: 1px solid rgba(255,255,255,0.07);
      }
      .res-team-sliders .slider-row { margin-top: 0 !important; }
      .res-team-sliders .slider-head { font-size: 9.5px !important; }
      .res-team-cfg-row {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 10px;
        align-items: center;
      }
      .res-team-custom-tag {
        font-size: 9.5px;
        color: #86efac;
        padding: 1px 6px;
        border-radius: 4px;
        background: rgba(34, 197, 94, 0.14);
        border: 1px solid rgba(34, 197, 94, 0.32);
        white-space: nowrap;
      }
      .res-row-team-btn {
        padding: 2px 6px !important;
        font-size: 10.5px !important;
        min-width: 28px;
      }
      .res-row-team-btn.has-team {
        background: rgba(14, 165, 233, 0.22) !important;
        border-color: rgba(56, 189, 248, 0.65) !important;
        color: #bae6fd !important;
        font-weight: 800;
      }
    `;
    document.head.appendChild(st);
  }

  // Hidden shared PNG file input for per-character custom uploads
  let teamUploadInput = $('file-res-team-char');
  if (!teamUploadInput) {
    teamUploadInput = document.createElement('input');
    teamUploadInput.type = 'file';
    teamUploadInput.id = 'file-res-team-char';
    teamUploadInput.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
    teamUploadInput.style.display = 'none';
    document.body.appendChild(teamUploadInput);
  }

  let uploadTarget = null; // { idx, teamIdx } (teamIdx === -1 means append new slot)
  const expandedTeamSlotByRow = {}; // rowIdx -> active teamIdx

  function getPlacements() {
    if (typeof P.getResPlacementsClone === 'function') return P.getResPlacementsClone();
    const res = P.getState()?.results || {};
    return structuredClone(Array.isArray(res.placements) ? res.placements : []);
  }

  function commitPlacements(list, immediate = true) {
    P.commitState({ results: { placements: list } }, immediate);
  }

  function makeTeamCharEntry(character = '', imageUrl = '') {
    return {
      id: `tc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      character: String(character || '').trim(),
      imageUrl: String(imageUrl || '').trim(),
      zoom: 100,
      x: 0,
      y: 0,
      flip: false
    };
  }

  function ensurePerRowContainers() {
    for (let i = 0; i < 12; i++) {
      const row = $(`res-row-${i}`);
      const actions = row?.querySelector('.res-row-actions');
      if (actions && !$(`res-p-teambtn-${i}`)) {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.id = `res-p-teambtn-${i}`;
        tb.className = 'res-row-team-btn';
        tb.dataset.rtOpenRow = String(i);
        tb.title = 'Add / Edit Multiple Characters (2v2, 3v3 KOF, Mini-Box)';
        tb.textContent = '👥';
        const frameBtn = $(`res-p-framebtn-${i}`);
        actions.insertBefore(tb, frameBtn || actions.firstChild);
      }
      const drawer = $(`res-frame-drawer-${i}`);
      if (!drawer) continue;
      if (!$(`res-pro-fbg-${i}`)) {
        const fbgDiv = document.createElement('div');
        fbgDiv.className = 'res-pro-section';
        fbgDiv.id = `res-pro-fbg-${i}`;
        drawer.appendChild(fbgDiv);
      }
      if (!$(`res-pro-team-${i}`)) {
        const teamDiv = document.createElement('div');
        teamDiv.className = 'res-pro-section';
        teamDiv.id = `res-pro-team-${i}`;
        drawer.appendChild(teamDiv);
      }
    }
  }

  function renderGlobalControls() {
    const res = P.getState()?.results || {};
    const chk = $('chk-res-flagbg');
    if (chk) chk.checked = Boolean(res.cardFlagBg);
    const op = Number(res.cardFlagBgOpacity ?? 32);
    const opRng = $('rng-res-flagbg-op');
    if (opRng && document.activeElement !== opRng) opRng.value = String(op);
    if ($('val-res-flagbg-op')) $('val-res-flagbg-op').textContent = `${op}%`;
    const styleVal = res.cardFlagBgStyle || 'cover';
    $('seg-res-flagbg-style')?.querySelectorAll('button[data-val]').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.val === styleVal);
    });

    const tLay = res.teamLayout || 'auto';
    $('seg-res-team-layout')?.querySelectorAll('button[data-val]').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.val === tLay);
    });
    const bPos = res.teamBoxPos || 'top-right';
    $('seg-res-team-boxpos')?.querySelectorAll('button[data-val]').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.val === bPos);
    });
    const bScale = Number(res.teamBoxScale ?? 100);
    const bScaleRng = $('rng-res-team-boxscale');
    if (bScaleRng && document.activeElement !== bScaleRng) bScaleRng.value = String(bScale);
    if ($('val-res-team-boxscale')) $('val-res-team-boxscale').textContent = `${bScale}%`;

    const tGap = Number(res.teamGap ?? 0);
    const gapRng = $('rng-res-team-gap');
    if (gapRng && document.activeElement !== gapRng) gapRng.value = String(tGap);
    if ($('val-res-team-gap')) $('val-res-team-gap').textContent = `${tGap} px`;

    const showT12 = Boolean(res.showTop12);
    $('res-frame-jumps')?.querySelectorAll('.is-top12-jump').forEach(b => {
      b.style.display = showT12 ? '' : 'none';
    });
  }

  function renderRowFlagBgSection(i, pl, res) {
    const host = $(`res-pro-fbg-${i}`);
    if (!host) return;
    const mode = pl.flagBgMode || 'auto';
    const customCode = String(pl.flagBgCode || '').trim().toUpperCase();
    const effCode = customCode || String(pl.flag || '').trim().toUpperCase();
    const flagEntry = effCode ? FLAGS_MAP[effCode] : null;
    const hasCustomOp = typeof pl.flagBgOpacity === 'number' && pl.flagBgOpacity >= 0;
    const opVal = hasCustomOp ? pl.flagBgOpacity : -1;
    const opLbl = hasCustomOp ? `${pl.flagBgOpacity}%` : `Auto (${Number(res.cardFlagBgOpacity ?? 32)}%)`;

    host.innerHTML = `
      <div class="res-pro-head">
        <strong>🏳️ Card Flag Background (This Position)</strong>
        <div class="seg-bar" data-rpf-mode-group="${i}">
          <button type="button" data-rpf-mode="${i}" data-val="auto" class="${mode === 'auto' ? 'active-chip' : ''}" style="padding:2px 7px;font-size:10px;">Auto</button>
          <button type="button" data-rpf-mode="${i}" data-val="on" class="${mode === 'on' ? 'active-chip' : ''}" style="padding:2px 7px;font-size:10px;">ON</button>
          <button type="button" data-rpf-mode="${i}" data-val="off" class="${mode === 'off' ? 'active-chip' : ''}" style="padding:2px 7px;font-size:10px;">OFF</button>
        </div>
      </div>
      <div class="res-pro-fbg-row">
        <button type="button" class="res-pro-flag-btn" data-rpf-pick="${i}" title="Pick an independent background flag for this card">
          ${flagEntry ? `<span class="rpf-svg">${flagEntry.svg}</span>` : '🏳️'}
          <span>${customCode ? `${esc(customCode)} (Custom)` : (effCode ? `${esc(effCode)} (Player)` : 'Pick Flag...')}</span>
        </button>
        ${customCode ? `<button type="button" data-rpf-clear="${i}" style="height:26px;padding:2px 7px;font-size:10.5px;" title="Revert to player's country flag">✕</button>` : '<span></span>'}
        <div class="slider-row" style="margin-top:0;">
          <div class="slider-head" style="font-size:9.5px;"><span>Opacity Override (-1 = Global)</span><b id="val-rpf-op-${i}">${opLbl}</b></div>
          <input type="range" data-rpf-op="${i}" min="-1" max="100" step="1" value="${opVal}" />
        </div>
      </div>
    `;
  }

  function renderRowTeamSection(i, pl, res) {
    const host = $(`res-pro-team-${i}`);
    if (!host) return;
    const teamChars = Array.isArray(pl.teamChars) ? pl.teamChars : [];
    const activeK = expandedTeamSlotByRow[i] ?? (teamChars.length ? 0 : -1);
    const charOptionsFn = (val) => (typeof P.getResCharOptionsHtml === 'function')
      ? P.getResCharOptionsHtml(val)
      : `<option value="${esc(val)}">${esc(val || '— None —')}</option>`;

    if (!teamChars.length) {
      host.innerHTML = `
        <div class="res-pro-head">
          <strong>👥 Multi-Character Team (Single-Character Default Active)</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="primary" data-rt-start="${i}" data-count="2" style="padding:3px 8px;font-size:10.5px;">+ 2 Characters (2v2)</button>
            <button type="button" class="primary" data-rt-start="${i}" data-count="3" style="padding:3px 8px;font-size:10.5px;">+ 3 Characters (3v3 KOF)</button>
            <button type="button" data-rt-upload-new="${i}" style="padding:3px 8px;font-size:10.5px;">⬆ Upload PNG</button>
          </div>
        </div>
      `;
      return;
    }

    const rowLay = pl.teamLayout || 'auto';
    const hasCustomGap = pl.teamGap !== null && pl.teamGap !== undefined && pl.teamGap !== '';
    const gapVal = hasCustomGap ? Number(pl.teamGap) : Number(res.teamGap ?? 0);

    const itemsHtml = teamChars.map((tc, k) => {
      const isOpen = activeK === k;
      const zoom = Number(tc.zoom ?? 100);
      const x = Number(tc.x ?? 0);
      const y = Number(tc.y ?? 0);
      const effMode = rowLay === 'auto' ? (res.teamLayout || 'auto') : rowLay;
      const isBox = effMode === 'auto' || effMode === 'mini-box' || effMode === 'mini-box-all';
      const slotRole = isBox ? (k === 0 ? 'MAIN' : `BOX`) : `#${k + 1}`;
      return `
        <div class="res-team-item ${isOpen ? 'is-active' : ''}" data-rt-slot="${k}">
          <div class="res-team-item-top">
            <span class="res-team-badge" style="${k === 0 && isBox ? 'width:auto;padding:0 5px;background:rgba(250,204,21,0.2);color:#fde047;' : (isBox ? 'width:auto;padding:0 5px;' : '')}">${slotRole}</span>
            <div style="display:flex;gap:5px;align-items:center;min-width:0;">
              <select data-rt-char="${i}" data-k="${k}" style="height:24px;font-size:11px;padding:1px 6px;flex:1;min-width:0;">${charOptionsFn(tc.character || '')}</select>
              ${tc.imageUrl ? `<span class="res-team-custom-tag" title="Custom PNG image active">🖼 PNG</span>` : ''}
            </div>
            <div class="res-team-item-actions">
              <button type="button" data-rt-up="${i}" data-k="${k}" ${k === 0 ? 'disabled' : ''} title="Move Earlier">↑</button>
              <button type="button" data-rt-down="${i}" data-k="${k}" ${k === teamChars.length - 1 ? 'disabled' : ''} title="Move Later">↓</button>
              <button type="button" data-rt-upload="${i}" data-k="${k}" title="Upload Custom Transparent PNG for this character">⬆ PNG</button>
              ${tc.imageUrl ? `<button type="button" data-rt-clrimg="${i}" data-k="${k}" title="Clear Custom PNG (use Pack Render)">🧹</button>` : ''}
              <button type="button" class="${isOpen ? 'active-chip' : ''}" data-rt-toggle="${i}" data-k="${k}" title="Adjust Size, Position & Flip">🎯</button>
              <button type="button" data-rt-del="${i}" data-k="${k}" title="Remove Character">✕</button>
            </div>
          </div>
          ${isOpen ? `
          <div class="res-team-sliders">
            <div class="slider-row">
              <div class="slider-head"><span>🔍 Size</span><b>${zoom}%</b></div>
              <input type="range" data-rt-frame="zoom" data-idx="${i}" data-k="${k}" min="30" max="360" step="2" value="${zoom}" />
            </div>
            <div class="slider-row">
              <div class="slider-head"><span>↔ Pos X</span><b>${x} px</b></div>
              <input type="range" data-rt-frame="x" data-idx="${i}" data-k="${k}" min="-400" max="400" step="2" value="${x}" />
            </div>
            <div class="slider-row">
              <div class="slider-head"><span>↕ Pos Y</span><b>${y} px</b></div>
              <input type="range" data-rt-frame="y" data-idx="${i}" data-k="${k}" min="-400" max="400" step="2" value="${y}" />
            </div>
            <div style="display:flex;gap:3px;">
              <button type="button" class="${tc.flip ? 'active-chip' : ''}" data-rt-flip="${i}" data-k="${k}" style="padding:3px 6px;font-size:10px;" title="Mirror horizontally">⇄</button>
              <button type="button" data-rt-reset="${i}" data-k="${k}" style="padding:3px 6px;font-size:10px;" title="Reset size & position">↺</button>
            </div>
          </div>` : ''}
        </div>`;
    }).join('');

    host.innerHTML = `
      <div class="res-pro-head">
        <strong>👥 Team Characters (${teamChars.length}) — Drag any fighter directly in preview!</strong>
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          ${teamChars.length < 6 ? `<button type="button" class="primary" data-rt-add="${i}" style="padding:2px 8px;font-size:10.5px;">+ Add Fighter</button>` : ''}
          ${teamChars.length < 6 ? `<button type="button" data-rt-upload-new="${i}" style="padding:2px 8px;font-size:10.5px;">⬆ Add PNG</button>` : ''}
          <button type="button" data-rt-single="${i}" style="padding:2px 7px;font-size:10px;" title="Return to single-character mode">↺ Single Char</button>
        </div>
      </div>
      <div class="res-team-cfg-row">
        <div class="seg-bar" style="flex-wrap:wrap;">
          <button type="button" data-rt-layout="${i}" data-val="auto" class="${rowLay === 'auto' ? 'active-chip' : ''}" style="padding:2px 6px;font-size:10px;">📦 Mini-Box</button>
          <button type="button" data-rt-layout="${i}" data-val="mini-box-all" class="${rowLay === 'mini-box-all' ? 'active-chip' : ''}" style="padding:2px 6px;font-size:10px;">📦 All</button>
          <button type="button" data-rt-layout="${i}" data-val="trio-hero" class="${rowLay === 'trio-hero' ? 'active-chip' : ''}" style="padding:2px 6px;font-size:10px;">3v3 Trio</button>
          <button type="button" data-rt-layout="${i}" data-val="row" class="${rowLay === 'row' ? 'active-chip' : ''}" style="padding:2px 6px;font-size:10px;">Row</button>
          <button type="button" data-rt-layout="${i}" data-val="grid" class="${rowLay === 'grid' ? 'active-chip' : ''}" style="padding:2px 6px;font-size:10px;">Grid</button>
          <button type="button" data-rt-layout="${i}" data-val="stack" class="${rowLay === 'stack' ? 'active-chip' : ''}" style="padding:2px 6px;font-size:10px;">Stack</button>
        </div>
        <div class="slider-row" style="margin-top:0;">
          <div class="slider-head" style="font-size:9.5px;"><span>↔ Spacing / Overlap</span><b>${gapVal} px</b></div>
          <input type="range" data-rt-gap="${i}" min="-40" max="40" step="2" value="${gapVal}" />
        </div>
      </div>
      <div class="res-team-list">${itemsHtml}</div>
    `;

    // Sync <select> values cleanly
    host.querySelectorAll('select[data-rt-char]').forEach(sel => {
      const k = Number(sel.dataset.k);
      if (teamChars[k]) sel.value = teamChars[k].character || '';
    });
  }

  let lastRenderSig = '';
  function refreshAll(force = false) {
    ensurePerRowContainers();
    renderGlobalControls();
    const res = P.getState()?.results || {};
    const list = Array.isArray(res.placements) ? res.placements : [];
    const sig = JSON.stringify({
      fbg: res.cardFlagBg, fop: res.cardFlagBgOpacity, fst: res.cardFlagBgStyle,
      tl: res.teamLayout, tg: res.teamGap, tbp: res.teamBoxPos, tbs: res.teamBoxScale,
      g: res.game, p: res.pack, rc: P.getResRosterCount?.() || 0,
      exp: expandedTeamSlotByRow,
      pl: list.slice(0, 12).map(x => [x?.character, x?.flag, x?.flagBgMode, x?.flagBgCode, x?.flagBgOpacity, x?.teamLayout, x?.teamGap, x?.teamChars])
    });
    if (!force && sig === lastRenderSig) return;
    lastRenderSig = sig;
    for (let i = 0; i < 12; i++) {
      const pl = list[i] || {};
      renderRowFlagBgSection(i, pl, res);
      renderRowTeamSection(i, pl, res);
      const cnt = Array.isArray(pl.teamChars) ? pl.teamChars.filter(c => c?.character || c?.imageUrl).length : 0;
      const tBtn = $(`res-p-teambtn-${i}`);
      if (tBtn) {
        tBtn.textContent = cnt >= 2 ? `👥${cnt}` : '👥';
        tBtn.classList.toggle('has-team', cnt >= 2);
      }
    }
  }

  /* =========================================================================
     GLOBAL CONTROLS LISTENERS
     ========================================================================= */
  $('chk-res-flagbg')?.addEventListener('change', (e) => {
    P.commitState({ results: { cardFlagBg: Boolean(e.target.checked) } }, true);
    refreshAll(true);
  });
  $('rng-res-flagbg-op')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    if ($('val-res-flagbg-op')) $('val-res-flagbg-op').textContent = `${v}%`;
    P.commitState({ results: { cardFlagBgOpacity: v } }, false);
  });
  $('rng-res-flagbg-op')?.addEventListener('change', (e) => {
    P.commitState({ results: { cardFlagBgOpacity: Number(e.target.value) } }, true);
  });
  $('seg-res-flagbg-style')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    P.commitState({ results: { cardFlagBgStyle: btn.dataset.val } }, true);
    refreshAll(true);
  });
  $('seg-res-team-layout')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    P.commitState({ results: { teamLayout: btn.dataset.val } }, true);
    refreshAll(true);
  });
  $('seg-res-team-boxpos')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-val]');
    if (!btn) return;
    P.commitState({ results: { teamBoxPos: btn.dataset.val } }, true);
    refreshAll(true);
  });
  $('rng-res-team-boxscale')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    if ($('val-res-team-boxscale')) $('val-res-team-boxscale').textContent = `${v}%`;
    P.commitState({ results: { teamBoxScale: v } }, false);
  });
  $('rng-res-team-boxscale')?.addEventListener('change', (e) => {
    P.commitState({ results: { teamBoxScale: Number(e.target.value) } }, true);
  });
  $('rng-res-team-gap')?.addEventListener('input', (e) => {
    const v = Number(e.target.value);
    if ($('val-res-team-gap')) $('val-res-team-gap').textContent = `${v} px`;
    P.commitState({ results: { teamGap: v } }, false);
  });
  $('rng-res-team-gap')?.addEventListener('change', (e) => {
    P.commitState({ results: { teamGap: Number(e.target.value) } }, true);
  });
  $('btn-res-team-reset-global')?.addEventListener('click', () => {
    const cleanList = getPlacements().map(pl => ({ ...pl, teamLayout: 'auto', teamGap: null }));
    P.commitState({ results: { teamLayout: 'auto', teamGap: 0, teamBoxPos: 'top-right', teamBoxScale: 100, placements: cleanList } }, true);
    refreshAll(true);
    P.toast('↺ Reset multi-character layout defaults');
  });

  /* =========================================================================
     DELEGATED PER-ROW LISTENERS INSIDE #res-players-editor
     ========================================================================= */
  const editor = $('res-players-editor');
  if (editor) {
    editor.addEventListener('click', (e) => {
      // Quick 👥 Team button directly on each player row!
      const openRowBtn = e.target.closest('[data-rt-open-row]');
      if (openRowBtn) {
        const i = Number(openRowBtn.dataset.rtOpenRow);
        const drawer = $(`res-frame-drawer-${i}`);
        const alreadyOpen = drawer?.classList.contains('open');
        if (!alreadyOpen && typeof P.selectResultsPlayerForFraming === 'function') {
          P.selectResultsPlayerForFraming(i, false);
        }
        setTimeout(() => {
          $(`res-pro-team-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 40);
        return;
      }
      // Flag BG Mode (Auto / ON / OFF)
      const fModeBtn = e.target.closest('[data-rpf-mode]');
      if (fModeBtn) {
        const i = Number(fModeBtn.dataset.rpfMode);
        const list = getPlacements();
        if (!list[i]) return;
        list[i].flagBgMode = fModeBtn.dataset.val;
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }
      // Flag BG Independent Picker
      const fPickBtn = e.target.closest('[data-rpf-pick]');
      if (fPickBtn) {
        const i = Number(fPickBtn.dataset.rpfPick);
        const list = getPlacements();
        const pl = list[i] || {};
        P.openCustomFlagPicker?.({
          badge: `TOP 8 #${pl.place || (i + 1)} · CARD BG`,
          name: `${pl.name || `Player ${i + 1}`} (Card Background)`,
          code: pl.flagBgCode || pl.flag || '',
          onSelect: (code) => {
            const next = getPlacements();
            if (!next[i]) return;
            next[i].flagBgCode = code || '';
            if (code && next[i].flagBgMode === 'off') next[i].flagBgMode = 'on';
            if (code && !P.getState()?.results?.cardFlagBg && next[i].flagBgMode === 'auto') next[i].flagBgMode = 'on';
            commitPlacements(next, true);
            refreshAll(true);
          }
        });
        return;
      }
      const fClrBtn = e.target.closest('[data-rpf-clear]');
      if (fClrBtn) {
        const i = Number(fClrBtn.dataset.rpfClear);
        const list = getPlacements();
        if (!list[i]) return;
        list[i].flagBgCode = '';
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }

      // Multi-Char: Start 2v2 / 3v3 Team Mode from current single character
      const startBtn = e.target.closest('[data-rt-start]');
      if (startBtn) {
        const i = Number(startBtn.dataset.rtStart);
        const count = Math.max(2, Math.min(6, Number(startBtn.dataset.count) || 3));
        const list = getPlacements();
        if (!list[i]) return;
        const seedChar = String(list[i].character || '').trim();
        const secs = Array.isArray(list[i].secondaryChars) ? list[i].secondaryChars.filter(Boolean) : [];
        const arr = [makeTeamCharEntry(seedChar)];
        for (let k = 1; k < count; k++) {
          arr.push(makeTeamCharEntry(secs[k - 1] || ''));
        }
        list[i].teamChars = arr;
        if (!list[i].teamLayout) list[i].teamLayout = 'auto';
        expandedTeamSlotByRow[i] = 1;
        commitPlacements(list, true);
        refreshAll(true);
        setTimeout(() => {
          $(`res-pro-team-${i}`)?.querySelector('select[data-rt-char][data-k="1"]')?.focus();
        }, 30);
        P.toast(`👥 Multi-character mode enabled (${count} slots) for #${list[i].place || (i + 1)}`);
        return;
      }

      // Add Fighter Slot
      const addBtn = e.target.closest('[data-rt-add]');
      if (addBtn) {
        const i = Number(addBtn.dataset.rtAdd);
        const list = getPlacements();
        if (!list[i]) return;
        const arr = Array.isArray(list[i].teamChars) ? [...list[i].teamChars] : [];
        if (arr.length >= 6) return P.toast('Maximum 6 characters per card');
        arr.push(makeTeamCharEntry(''));
        list[i].teamChars = arr;
        expandedTeamSlotByRow[i] = arr.length - 1;
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }

      // Return to Single Character Mode
      const singleBtn = e.target.closest('[data-rt-single]');
      if (singleBtn) {
        const i = Number(singleBtn.dataset.rtSingle);
        const list = getPlacements();
        if (!list[i]) return;
        const firstChar = list[i].teamChars?.[0]?.character || list[i].character || '';
        list[i].teamChars = [];
        if (firstChar) list[i].character = firstChar;
        delete expandedTeamSlotByRow[i];
        commitPlacements(list, true);
        refreshAll(true);
        P.toast('↺ Reverted to single-character mode');
        return;
      }

      // Upload custom PNG (new slot OR existing slot)
      const upNew = e.target.closest('[data-rt-upload-new]');
      if (upNew) {
        uploadTarget = { idx: Number(upNew.dataset.rtUploadNew), teamIdx: -1 };
        teamUploadInput.click();
        return;
      }
      const upSlot = e.target.closest('[data-rt-upload]');
      if (upSlot) {
        uploadTarget = { idx: Number(upSlot.dataset.rtUpload), teamIdx: Number(upSlot.dataset.k) };
        teamUploadInput.click();
        return;
      }
      const clrImg = e.target.closest('[data-rt-clrimg]');
      if (clrImg) {
        const i = Number(clrImg.dataset.rtClrimg);
        const k = Number(clrImg.dataset.k);
        const list = getPlacements();
        if (!list[i]?.teamChars?.[k]) return;
        list[i].teamChars[k].imageUrl = '';
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }

      // Reorder Up / Down
      const upBtn = e.target.closest('[data-rt-up]');
      const downBtn = e.target.closest('[data-rt-down]');
      if (upBtn || downBtn) {
        const btn = upBtn || downBtn;
        const i = Number(btn.dataset.rtUp ?? btn.dataset.rtDown);
        const k = Number(btn.dataset.k);
        const nk = upBtn ? k - 1 : k + 1;
        const list = getPlacements();
        const arr = list[i]?.teamChars;
        if (!Array.isArray(arr) || nk < 0 || nk >= arr.length) return;
        [arr[k], arr[nk]] = [arr[nk], arr[k]];
        if (arr[0]?.character) list[i].character = arr[0].character;
        expandedTeamSlotByRow[i] = nk;
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }

      // Toggle per-fighter framing sliders
      const togBtn = e.target.closest('[data-rt-toggle]');
      if (togBtn) {
        const i = Number(togBtn.dataset.rtToggle);
        const k = Number(togBtn.dataset.k);
        expandedTeamSlotByRow[i] = expandedTeamSlotByRow[i] === k ? -1 : k;
        refreshAll(true);
        return;
      }

      // Delete fighter slot
      const delBtn = e.target.closest('[data-rt-del]');
      if (delBtn) {
        const i = Number(delBtn.dataset.rtDel);
        const k = Number(delBtn.dataset.k);
        const list = getPlacements();
        const arr = list[i]?.teamChars;
        if (!Array.isArray(arr)) return;
        arr.splice(k, 1);
        if (arr.length === 1 && !arr[0].imageUrl) {
          list[i].character = arr[0].character || list[i].character || '';
          list[i].teamChars = [];
          delete expandedTeamSlotByRow[i];
        } else {
          if (arr[0]?.character) list[i].character = arr[0].character;
          expandedTeamSlotByRow[i] = Math.min(k, arr.length - 1);
        }
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }

      // Flip / Reset individual fighter
      const flipBtn = e.target.closest('[data-rt-flip]');
      if (flipBtn) {
        const i = Number(flipBtn.dataset.rtFlip);
        const k = Number(flipBtn.dataset.k);
        const list = getPlacements();
        if (!list[i]?.teamChars?.[k]) return;
        list[i].teamChars[k].flip = !list[i].teamChars[k].flip;
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }
      const rstBtn = e.target.closest('[data-rt-reset]');
      if (rstBtn) {
        const i = Number(rstBtn.dataset.rtReset);
        const k = Number(rstBtn.dataset.k);
        const list = getPlacements();
        if (!list[i]?.teamChars?.[k]) return;
        Object.assign(list[i].teamChars[k], { zoom: 100, x: 0, y: 0, flip: false });
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }

      // Per-row Team Composition Mode
      const layBtn = e.target.closest('[data-rt-layout]');
      if (layBtn) {
        const i = Number(layBtn.dataset.rtLayout);
        const list = getPlacements();
        if (!list[i]) return;
        list[i].teamLayout = layBtn.dataset.val;
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }
    });

    editor.addEventListener('change', (e) => {
      // Character pack dropdown inside team slot
      const charSel = e.target.closest('select[data-rt-char]');
      if (charSel) {
        const i = Number(charSel.dataset.rtChar);
        const k = Number(charSel.dataset.k);
        const list = getPlacements();
        if (!list[i]?.teamChars?.[k]) return;
        list[i].teamChars[k].character = charSel.value || '';
        const opt = charSel.selectedOptions?.[0];
        const inSupGroup = Boolean(opt?.parentElement?.tagName === 'OPTGROUP' && /support/i.test(opt.parentElement.label || ''));
        if (inSupGroup) list[i].teamChars[k].pack = 'support';
        else delete list[i].teamChars[k].pack;
        if (k === 0 && charSel.value) list[i].character = charSel.value;
        commitPlacements(list, true);
        refreshAll(true);
        return;
      }
      // Sliders commit on change
      const fOp = e.target.closest('input[data-rpf-op]');
      if (fOp) {
        const i = Number(fOp.dataset.rpfOp);
        const list = getPlacements();
        if (!list[i]) return;
        list[i].flagBgOpacity = Number(fOp.value);
        commitPlacements(list, true);
        return;
      }
      const tGap = e.target.closest('input[data-rt-gap]');
      if (tGap) {
        const i = Number(tGap.dataset.rtGap);
        const list = getPlacements();
        if (!list[i]) return;
        list[i].teamGap = Number(tGap.value);
        commitPlacements(list, true);
        return;
      }
      const tFrame = e.target.closest('input[data-rt-frame]');
      if (tFrame) {
        const i = Number(tFrame.dataset.idx);
        const k = Number(tFrame.dataset.k);
        const field = tFrame.dataset.rtFrame;
        const list = getPlacements();
        if (!list[i]?.teamChars?.[k]) return;
        list[i].teamChars[k][field] = Number(tFrame.value);
        commitPlacements(list, true);
      }
    });

    editor.addEventListener('input', (e) => {
      const fOp = e.target.closest('input[data-rpf-op]');
      if (fOp) {
        const i = Number(fOp.dataset.rpfOp);
        const v = Number(fOp.value);
        const b = $(`val-rpf-op-${i}`);
        if (b) b.textContent = v >= 0 ? `${v}%` : `Auto (${Number(P.getState()?.results?.cardFlagBgOpacity ?? 32)}%)`;
        const list = getPlacements();
        if (list[i]) { list[i].flagBgOpacity = v; commitPlacements(list, false); }
        return;
      }
      const tGap = e.target.closest('input[data-rt-gap]');
      if (tGap) {
        const i = Number(tGap.dataset.rtGap);
        const v = Number(tGap.value);
        const lbl = tGap.closest('.slider-row')?.querySelector('b');
        if (lbl) lbl.textContent = `${v} px`;
        const list = getPlacements();
        if (list[i]) { list[i].teamGap = v; commitPlacements(list, false); }
        return;
      }
      const tFrame = e.target.closest('input[data-rt-frame]');
      if (tFrame) {
        const i = Number(tFrame.dataset.idx);
        const k = Number(tFrame.dataset.k);
        const field = tFrame.dataset.rtFrame;
        const v = Number(tFrame.value);
        const lbl = tFrame.closest('.slider-row')?.querySelector('b');
        if (lbl) lbl.textContent = field === 'zoom' ? `${v}%` : `${v} px`;
        const list = getPlacements();
        if (list[i]?.teamChars?.[k]) {
          list[i].teamChars[k][field] = v;
          commitPlacements(list, false);
        }
      }
    });
  }

  // Custom PNG upload handler for multi-character slots
  teamUploadInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !uploadTarget) return;
    const { idx, teamIdx } = uploadTarget;
    uploadTarget = null;
    try {
      const url = await P.uploadLocalImage(file, 'vs-art', `team_${idx + 1}_${file.name.replace(/\.[^.]+$/, '')}`);
      const list = getPlacements();
      if (!list[idx]) return;
      const arr = Array.isArray(list[idx].teamChars) ? [...list[idx].teamChars] : [];
      if (teamIdx >= 0 && arr[teamIdx]) {
        arr[teamIdx].imageUrl = url;
        if (!arr[teamIdx].character) arr[teamIdx].character = file.name.replace(/\.[^.]+$/, '').slice(0, 22);
        expandedTeamSlotByRow[idx] = teamIdx;
      } else {
        if (!arr.length && list[idx].character) {
          arr.push(makeTeamCharEntry(list[idx].character));
        }
        arr.push(makeTeamCharEntry(file.name.replace(/\.[^.]+$/, '').slice(0, 22), url));
        expandedTeamSlotByRow[idx] = arr.length - 1;
      }
      list[idx].teamChars = arr.slice(0, 6);
      commitPlacements(list, true);
      refreshAll(true);
      P.toast(`🖼 Uploaded fighter PNG into #${list[idx].place || (idx + 1)}`);
    } catch (err) {
      P.toast(`⚠️ ${err.message}`);
    }
  });

  // Listen for direct per-fighter drag/wheel updates from results.html preview iframe!
  window.addEventListener('message', (ev) => {
    const msg = ev.data;
    if (!msg) return;
    if (msg.type === 'res-select-player' && Number.isInteger(Number(msg.teamIdx)) && Number(msg.teamIdx) >= 0) {
      expandedTeamSlotByRow[Number(msg.idx)] = Number(msg.teamIdx);
      refreshAll(true);
    } else if (msg.type === 'res-team-frame-patch' && msg.patch) {
      const idx = Number(msg.idx);
      const k = Number(msg.teamIdx);
      const list = getPlacements();
      if (!list[idx]?.teamChars?.[k]) return;
      list[idx].teamChars[k] = { ...list[idx].teamChars[k], ...msg.patch };
      expandedTeamSlotByRow[idx] = k;
      commitPlacements(list, Boolean(msg.commit));
      if (msg.commit) refreshAll(true);
    }
  });

  window.FGC_RESULTS_PRO = { refreshAll };
  refreshAll(true);
})();
