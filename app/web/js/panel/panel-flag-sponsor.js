// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Flag <-> Team / Sponsor Logo Alternation Controller (Panel)
 * Modular controller keeping panel-app.js lean:
 *  - Manages the collapsible Flag <-> Team/Sponsor Logo submenu inside Style Studio -> Flag Fade
 *  - Controls alternation timing, transition, and live logo framing (fit, margin, zoom, X/Y, level angle)
 *  - Enforces client-side + server-side file weight (<= 1 MB) and pixel bounds (48..1024 px) with clear tips
 *  - Provides preview-only "Hold Logo" lock via iframe postMessage (never touches OBS or PNG exports)
 *  - Reuses existing data/branding/ storage via /api/media/team-logos, /api/upload (kind='team-logo'),
 *    /api/media/logos/delete, and the existing Logo Picker Modal (#logo-picker-modal)
 *  - 100% CEF-safe (zero window.prompt / window.confirm / window.alert)
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const DEFAULT_LIMITS = {
    maxBytes: 1024 * 1024,
    minWidth: 48,
    minHeight: 48,
    maxWidth: 1024,
    maxHeight: 1024,
    recMinPx: 256,
    recMaxPx: 512,
    maxAspectRatio: 4
  };

  let teamLogos = [];
  let teamLimits = { ...DEFAULT_LIMITS };
  let initialized = false;
  let manualHoldPreview = false;
  let editingFile = null;

  const clampInt = (val, min, max, def) => {
    const n = Number(val);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : def;
  };

  function readCfg() {
    const st = P.getState?.()?.style || {};
    return {
      enabled: Boolean(st.flagSponsorAlternate),
      intervalSec: clampInt(st.flagSponsorIntervalSec, 2, 30, 5),
      transition: String(st.flagSponsorTransition || 'fade').toLowerCase() === 'instant' ? 'instant' : 'fade',
      fit: String(st.flagSponsorFit || 'contain').toLowerCase() === 'cover' ? 'cover' : 'contain',
      zoom: clampInt(st.flagSponsorZoom, 50, 240, 100),
      shiftX: clampInt(st.flagSponsorShiftX, -60, 60, 0),
      shiftY: clampInt(st.flagSponsorShiftY, -60, 60, 0),
      angle: clampInt(st.flagSponsorAngle, -25, 25, 0),
      pad: clampInt(st.flagSponsorPad, 0, 24, 4)
    };
  }

  function postPreviewHold(hold, durationMs = 0) {
    const frameIds = ['preview-frame', 'vs-preview-frame', 'brackets-preview-frame', 'results-preview-frame'];
    for (const id of frameIds) {
      const fr = $(id);
      if (fr && fr.contentWindow) {
        try {
          fr.contentWindow.postMessage({ type: 'fgc-flag-sponsor-preview-hold', hold: Boolean(hold), durationMs }, '*');
        } catch {}
      }
    }
  }

  function pulsePreviewHold(ms = 4500) {
    if (manualHoldPreview) {
      postPreviewHold(true, 0);
    } else {
      postPreviewHold(true, ms);
    }
  }

  function formatSigned(val, suffix) {
    return `${val > 0 ? '+' : ''}${val}${suffix}`;
  }

  function formatKb(bytes) {
    const n = Number(bytes || 0);
    if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    return `${Math.max(1, Math.round(n / 1024))} KB`;
  }

  function renderStatusAndControls() {
    const cfg = readCfg();
    const chk = $('chk-fs-alternate');
    if (chk && chk.checked !== cfg.enabled) chk.checked = cfg.enabled;

    const rng = $('rng-fs-interval');
    if (rng && Number(rng.value) !== cfg.intervalSec) rng.value = String(cfg.intervalSec);
    if ($('val-fs-interval')) $('val-fs-interval').textContent = `${cfg.intervalSec}s`;

    $('seg-fs-transition')?.querySelectorAll('button[data-val]').forEach(btn => {
      btn.classList.toggle('active-chip', btn.dataset.val === cfg.transition);
    });

    $('seg-fs-fit')?.querySelectorAll('button[data-val]').forEach(btn => {
      btn.classList.toggle('active-chip', btn.dataset.val === cfg.fit);
    });

    const syncSlider = (id, valId, val, fmt) => {
      const el = $(id);
      if (el && Number(el.value) !== val) el.value = String(val);
      const lbl = $(valId);
      if (lbl) lbl.textContent = fmt;
    };
    syncSlider('rng-fs-pad', 'val-fs-pad', cfg.pad, `${cfg.pad}%`);
    syncSlider('rng-fs-zoom', 'val-fs-zoom', cfg.zoom, `${cfg.zoom}%`);
    syncSlider('rng-fs-shiftX', 'val-fs-shiftX', cfg.shiftX, formatSigned(cfg.shiftX, '%'));
    syncSlider('rng-fs-shiftY', 'val-fs-shiftY', cfg.shiftY, formatSigned(cfg.shiftY, '%'));
    syncSlider('rng-fs-angle', 'val-fs-angle', cfg.angle, formatSigned(cfg.angle, '°'));

    const pill = $('fs-status-pill');
    if (pill) {
      pill.classList.toggle('is-on', cfg.enabled);
      pill.textContent = cfg.enabled ? `● ${tr('ON')} · ${cfg.intervalSec}s` : tr('OFF');
    }

    $('fs-controls-grid')?.classList.toggle('is-muted', !cfg.enabled);
    $('fs-framing-box')?.classList.toggle('is-muted', !cfg.enabled);

    const holdBtn = $('btn-fs-hold-preview');
    if (holdBtn) {
      holdBtn.classList.toggle('active-chip', manualHoldPreview);
      holdBtn.textContent = manualHoldPreview ? `🔒 ${tr('Logo Held (Preview)')}` : `👁 ${tr('Hold Logo (Preview)')}`;
    }

    const rcShortcut = $('btn-rc-flag-sponsor');
    if (rcShortcut) {
      rcShortcut.classList.toggle('active-chip', cfg.enabled);
    }

    window.FGC_FLAG_SPONSOR?.syncFromState?.(P.getState?.());
  }

  function healthBadgeHtml(item) {
    if (!item || !item.health || item.health === 'ok') return '';
    const map = {
      'warn-heavy': { lbl: '>1 MB', tip: tr('File exceeds recommended 1 MB weight limit') },
      'warn-large': { lbl: '>1024px', tip: tr('Image exceeds 1024×1024 px limit') },
      'warn-small': { lbl: '<48px', tip: tr('Image is smaller than 48×48 px minimum') },
      'warn-ratio': { lbl: 'Ratio', tip: tr('Very wide or tall aspect ratio — fine-tune Zoom & X/Y framing') }
    };
    const info = map[item.health];
    if (!info) return '';
    return `<span class="fs-health-pill" title="${esc(info.tip)}" data-no-i18n>⚠ ${esc(info.lbl)}</span>`;
  }

  function renderLogosGrid(forceRender = false) {
    const countEl = $('fs-logo-count');
    if (countEl) {
      const n = teamLogos.length;
      countEl.textContent = n === 1 ? `1 ${tr('team logo')}` : `${n} ${tr('team logos')}`;
    }

    const host = $('fs-logos-grid');
    if (!host) return;
    if (editingFile && !forceRender) return;
    if (!P.isHttp) {
      host.innerHTML = `<div class="fs-empty-note">${esc(tr('Start the local server to manage team/sponsor logos in data/branding/.'))}</div>`;
      return;
    }
    if (!teamLogos.length) {
      host.innerHTML = `<div class="fs-empty-note">${esc(tr('No team/sponsor logos detected yet. Upload one above with a tag (e.g. UYU) or drop uyu.png into data/branding/.'))}</div>`;
      return;
    }

    const curSt = P.getState?.() || {};
    const p1Cands = new Set(window.FGC_FLAG_SPONSOR?.extractSponsorCandidates?.(curSt.p1?.sponsor || '') || []);
    const p2Cands = new Set(window.FGC_FLAG_SPONSOR?.extractSponsorCandidates?.(curSt.p2?.sponsor || '') || []);

    host.innerHTML = teamLogos.map(item => {
      const matchedP1 = p1Cands.has(item.tag);
      const matchedP2 = p2Cands.has(item.tag);
      const isEditing = editingFile === item.filename;
      const matchBadge = (matchedP1 || matchedP2)
        ? `<span class="fs-match-pill">${matchedP1 && matchedP2 ? 'P1 · P2' : (matchedP1 ? 'P1' : 'P2')}</span>`
        : '';
      const dimText = item.vector
        ? `SVG · ${formatKb(item.size)}`
        : (item.width && item.height ? `${item.width}×${item.height} px · ${formatKb(item.size)}` : formatKb(item.size));
      if (isEditing) {
        return `
        <div class="fs-logo-chip is-editing" data-fs-file="${esc(item.filename)}">
          <div class="fs-logo-thumb"><img src="${esc(item.url)}" alt="${esc(item.displayTag)}" loading="lazy" /></div>
          <div class="fs-logo-meta">
            <div class="fs-logo-edit-row">
              <input type="text" class="fs-logo-edit-inp" data-fs-edit-inp="${esc(item.filename)}" value="${esc(item.displayTag)}" placeholder="${esc(tr('Tag (e.g. GG, DM)'))}" maxlength="24" />
              <button type="button" class="fs-logo-save" data-fs-save="${esc(item.filename)}" title="${esc(tr('Save tag'))}">✓</button>
              <button type="button" class="fs-logo-cancel" data-fs-cancel="${esc(item.filename)}" title="${esc(tr('Cancel'))}">✕</button>
            </div>
            <span class="fs-logo-fname" title="${esc(item.filename)}" data-no-i18n>${esc(item.filename)}</span>
          </div>
        </div>`;
      }
      return `
        <div class="fs-logo-chip ${(matchedP1 || matchedP2) ? 'is-matched' : ''}" data-fs-file="${esc(item.filename)}">
          <div class="fs-logo-thumb"><img src="${esc(item.url)}" alt="${esc(item.displayTag)}" loading="lazy" /></div>
          <div class="fs-logo-meta">
            <div class="fs-logo-tag-row">
              <strong class="fs-logo-tag" data-no-i18n>${esc(item.displayTag)}</strong>
              ${matchBadge}
              ${healthBadgeHtml(item)}
            </div>
            <span class="fs-logo-dims" data-no-i18n>${esc(dimText)}</span>
            <span class="fs-logo-fname" title="${esc(item.filename)}" data-no-i18n>${esc(item.filename)}</span>
          </div>
          <div class="fs-logo-actions">
            <button type="button" class="fs-logo-edit" data-fs-edit="${esc(item.filename)}" title="${esc(tr('Edit / rename team tag'))}">✏️</button>
            <button type="button" class="fs-logo-del" data-fs-del="${esc(item.filename)}" title="${esc(tr('Delete logo from data/branding/'))}">🗑</button>
          </div>
        </div>`;
    }).join('');

    if (editingFile) {
      const inp = host.querySelector('.fs-logo-edit-inp');
      if (inp) {
        inp.focus();
        inp.select();
      }
    }
  }

  async function saveRenamedLogo(filename, rawTag) {
    const cleanTag = String(rawTag || '').trim();
    const cands = window.FGC_FLAG_SPONSOR?.extractSponsorCandidates?.(cleanTag) || [];
    if (!cands.length) {
      P.toast(`⚠️ ${tr('Enter a team/sponsor tag with at least 2 alphanumeric characters (e.g. UYU).')}`);
      return false;
    }
    try {
      const res = await fetch('/api/media/team-logos/rename', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename, tag: cleanTag })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Rename failed');
      editingFile = null;
      await refreshTeamLogos(true);
      P.pushPreviewConfig?.();
      P.toast(`✏️ ${tr('Team logo tag renamed to')} ${data.displayTag || cleanTag.toUpperCase()}`);
      return true;
    } catch (err) {
      P.toast(`⚠️ ${err.message}`);
      return false;
    }
  }

  async function refreshTeamLogos(force = true) {
    if (!P.isHttp) {
      renderLogosGrid();
      return;
    }
    try {
      const data = await window.FGC_FLAG_SPONSOR?.loadTeamLogos?.(force);
      teamLogos = Array.isArray(data?.logos) ? data.logos : [];
      if (data?.limits && typeof data.limits === 'object') {
        teamLimits = { ...DEFAULT_LIMITS, ...data.limits };
      }
    } catch {
      teamLogos = [];
    }
    renderLogosGrid();
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ''));
      fr.onerror = () => reject(new Error('Failed to read image file'));
      fr.readAsDataURL(file);
    });
  }

  function probeRasterDimensions(file) {
    return new Promise((resolve) => {
      const isSvg = file.type === 'image/svg+xml' || /\.svg$/i.test(file.name || '');
      if (isSvg) return resolve({ width: 0, height: 0, vector: true });
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const res = { width: img.naturalWidth || 0, height: img.naturalHeight || 0, vector: false };
        URL.revokeObjectURL(url);
        resolve(res);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  }

  async function uploadTeamLogoFile(file) {
    if (!file) return;
    if (!P.isHttp) return P.toast(tr('Start the local server first'));
    const tagInp = $('inp-fs-tag');
    let rawTag = String(tagInp?.value || '').trim();
    if (!rawTag) {
      rawTag = String(file.name || '').replace(/\.[^.]+$/, '').replace(/^(team|sponsor|custom)[_-]+/i, '').trim();
      if (tagInp && rawTag) tagInp.value = rawTag.toUpperCase();
    }
    const cands = window.FGC_FLAG_SPONSOR?.extractSponsorCandidates?.(rawTag) || [];
    if (!cands.length) {
      P.toast(`⚠️ ${tr('Enter a team/sponsor tag with at least 2 alphanumeric characters (e.g. UYU).')}`);
      tagInp?.focus();
      return;
    }

    // Client-side instant pre-validation (same limits as server)
    if (file.size > teamLimits.maxBytes) {
      const mb = (file.size / (1024 * 1024)).toFixed(2);
      P.toast(`⚠️ ${tr('Team logo exceeds 1 MB limit')} (${mb} MB). ${tr('Recommended: PNG, WebP or SVG under 1 MB.')}`);
      return;
    }

    const dims = await probeRasterDimensions(file);
    if (!dims) {
      P.toast(`⚠️ ${tr('Could not read image dimensions. Please use PNG, WebP, JPG, or SVG.')}`);
      return;
    }
    if (!dims.vector) {
      if (dims.width < teamLimits.minWidth || dims.height < teamLimits.minHeight) {
        P.toast(`⚠️ ${tr('Logo image is too small')} (${dims.width}×${dims.height} px). ${tr('Minimum: 48×48 px (recommended: 256×256 – 512×512 px).')}`);
        return;
      }
      if (dims.width > teamLimits.maxWidth || dims.height > teamLimits.maxHeight) {
        P.toast(`⚠️ ${tr('Logo image is too large')} (${dims.width}×${dims.height} px). ${tr('Maximum: 1024×1024 px (recommended: 256×256 – 512×512 px).')}`);
        return;
      }
    }

    const upBtn = $('btn-fs-upload');
    if (upBtn) upBtn.disabled = true;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'team-logo', name: rawTag, dataUrl })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      if (tagInp) tagInp.value = '';
      await refreshTeamLogos(true);
      P.pushPreviewConfig?.();
      const extraTip = data.health === 'warn-ratio'
        ? ` · ${tr('Tip: very wide/tall logo — fine-tune Zoom & X/Y below')}`
        : '';
      P.toast(`✅ ${tr('Team logo saved for tag')} ${data.label || rawTag.toUpperCase()}${extraTip}`);
    } catch (err) {
      P.toast(`⚠️ ${err.message}`);
    } finally {
      if (upBtn) upBtn.disabled = false;
    }
  }

  function openSubmenuFromAnywhere() {
    P.setActiveWorkspace?.('scorebars');
    $('bottom-tabs')?.querySelector('[data-tab="tweaks"]')?.click();
    $('studio-subtabs')?.querySelector('[data-spane="flagfade"]')?.click();
    const details = $('fs-sponsor-submenu');
    if (details) {
      details.open = true;
      setTimeout(() => details.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    }
  }

  function bindFramingSlider(id, valId, styleKey, min, max, fallback, formatFn) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', (e) => {
      const v = clampInt(e.target.value, min, max, fallback);
      if ($(valId)) $(valId).textContent = formatFn(v);
      const patch = {};
      patch[styleKey] = v;
      P.commitState({ style: patch }, false);
      renderStatusAndControls();
      pulsePreviewHold(4500);
    });
    el.addEventListener('change', (e) => {
      const v = clampInt(e.target.value, min, max, fallback);
      const patch = {};
      patch[styleKey] = v;
      P.commitState({ style: patch }, true);
      renderStatusAndControls();
      pulsePreviewHold(4500);
    });
  }

  function bindEvents() {
    $('chk-fs-alternate')?.addEventListener('change', (e) => {
      const on = Boolean(e.target.checked);
      if (!on && manualHoldPreview) {
        manualHoldPreview = false;
        postPreviewHold(false);
      }
      P.commitState({ style: { flagSponsorAlternate: on } }, true);
      renderStatusAndControls();
      P.toast(on
        ? `🏷️ ${tr('Flag ↔ Team Logo alternation enabled')}`
        : `🏳️ ${tr('Flag ↔ Team Logo alternation disabled')}`);
    });

    $('rng-fs-interval')?.addEventListener('input', (e) => {
      const sec = clampInt(e.target.value, 2, 30, 5);
      if ($('val-fs-interval')) $('val-fs-interval').textContent = `${sec}s`;
      P.commitState({ style: { flagSponsorIntervalSec: sec } }, false);
      renderStatusAndControls();
    });
    $('rng-fs-interval')?.addEventListener('change', (e) => {
      const sec = clampInt(e.target.value, 2, 30, 5);
      P.commitState({ style: { flagSponsorIntervalSec: sec } }, true);
      renderStatusAndControls();
    });

    $('seg-fs-transition')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      const mode = btn.dataset.val === 'instant' ? 'instant' : 'fade';
      P.commitState({ style: { flagSponsorTransition: mode } }, true);
      renderStatusAndControls();
    });

    // Framing controls
    $('seg-fs-fit')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-val]');
      if (!btn) return;
      const fit = btn.dataset.val === 'cover' ? 'cover' : 'contain';
      const cur = readCfg();
      const patch = { flagSponsorFit: fit };
      // When switching to Fill / Flush from default 4% margin, snap margin to 0% for instant flush fit
      if (fit === 'cover' && cur.pad === 4) patch.flagSponsorPad = 0;
      else if (fit === 'contain' && cur.pad === 0) patch.flagSponsorPad = 4;
      P.commitState({ style: patch }, true);
      renderStatusAndControls();
      pulsePreviewHold(4500);
    });

    bindFramingSlider('rng-fs-pad', 'val-fs-pad', 'flagSponsorPad', 0, 24, 4, (v) => `${v}%`);
    bindFramingSlider('rng-fs-zoom', 'val-fs-zoom', 'flagSponsorZoom', 50, 240, 100, (v) => `${v}%`);
    bindFramingSlider('rng-fs-shiftX', 'val-fs-shiftX', 'flagSponsorShiftX', -60, 60, 0, (v) => formatSigned(v, '%'));
    bindFramingSlider('rng-fs-shiftY', 'val-fs-shiftY', 'flagSponsorShiftY', -60, 60, 0, (v) => formatSigned(v, '%'));
    bindFramingSlider('rng-fs-angle', 'val-fs-angle', 'flagSponsorAngle', -25, 25, 0, (v) => formatSigned(v, '°'));

    $('btn-fs-hold-preview')?.addEventListener('click', () => {
      manualHoldPreview = !manualHoldPreview;
      postPreviewHold(manualHoldPreview, 0);
      renderStatusAndControls();
      P.toast(manualHoldPreview
        ? `🔒 ${tr('Preview locked on team logo (OBS unaffected)')}`
        : `🔓 ${tr('Preview returned to live alternation')}`);
    });

    $('btn-fs-reset-framing')?.addEventListener('click', () => {
      P.commitState({
        style: {
          flagSponsorFit: 'contain',
          flagSponsorZoom: 100,
          flagSponsorShiftX: 0,
          flagSponsorShiftY: 0,
          flagSponsorAngle: 0,
          flagSponsorPad: 4
        }
      }, true);
      renderStatusAndControls();
      pulsePreviewHold(3500);
      P.toast(`↺ ${tr('Team logo framing reset')}`);
    });

    $('btn-fs-upload')?.addEventListener('click', () => {
      $('file-fs-logo')?.click();
    });
    $('file-fs-logo')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (f) await uploadTeamLogoFile(f);
    });

    $('btn-fs-open-gallery')?.addEventListener('click', () => {
      P.openLogoPickerModal?.('eventBar');
    });

    $('btn-fs-refresh')?.addEventListener('click', async () => {
      await refreshTeamLogos(true);
      P.toast(`↻ ${tr('Team logos catalog refreshed')}`);
    });

    $('btn-rc-flag-sponsor')?.addEventListener('click', openSubmenuFromAnywhere);

    // Inline rename + 2-click safe delete (100% CEF-safe, zero window.prompt/confirm!)
    $('fs-logos-grid')?.addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-fs-edit]');
      if (editBtn) {
        editingFile = editBtn.dataset.fsEdit || null;
        renderLogosGrid(true);
        return;
      }
      const cancelBtn = e.target.closest('[data-fs-cancel]');
      if (cancelBtn) {
        editingFile = null;
        renderLogosGrid(true);
        return;
      }
      const saveBtn = e.target.closest('[data-fs-save]');
      if (saveBtn) {
        const fname = saveBtn.dataset.fsSave;
        const inp = saveBtn.closest('.fs-logo-edit-row')?.querySelector('.fs-logo-edit-inp');
        await saveRenamedLogo(fname, inp?.value || '');
        return;
      }

      const delBtn = e.target.closest('[data-fs-del]');
      if (!delBtn) return;
      if (delBtn.dataset.armed !== '1') {
        delBtn.dataset.armed = '1';
        delBtn.textContent = tr('Confirm?');
        delBtn.classList.add('is-arming');
        clearTimeout(delBtn._armTimer);
        delBtn._armTimer = setTimeout(() => {
          delBtn.dataset.armed = '0';
          delBtn.textContent = '🗑';
          delBtn.classList.remove('is-arming');
        }, 3200);
        return;
      }
      clearTimeout(delBtn._armTimer);
      const fname = delBtn.dataset.fsDel;
      try {
        const res = await fetch('/api/media/logos/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: fname })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Delete failed');
        if (editingFile === fname) editingFile = null;
        await refreshTeamLogos(true);
        P.pushPreviewConfig?.();
        P.toast(`🗑 ${tr('Logo deleted')}: ${fname}`);
      } catch (err) {
        P.toast(`⚠️ ${err.message}`);
      }
    });

    $('fs-logos-grid')?.addEventListener('keydown', async (e) => {
      const inp = e.target.closest?.('.fs-logo-edit-inp');
      if (!inp) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        await saveRenamedLogo(inp.dataset.fsEditInp, inp.value);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        editingFile = null;
        renderLogosGrid(true);
      }
    });

    for (const id of ['p1-sponsor', 'p2-sponsor']) {
      $(id)?.addEventListener('input', () => renderLogosGrid());
    }

    // Re-apply manual preview hold if preview iframe reloads
    $('preview-frame')?.addEventListener('load', () => {
      if (manualHoldPreview) setTimeout(() => postPreviewHold(true, 0), 250);
    });

    // Re-render live badges when Logo Picker Modal closes
    const lpModal = $('logo-picker-modal');
    if (lpModal && typeof MutationObserver === 'function') {
      new MutationObserver(() => {
        if (!lpModal.classList.contains('open')) refreshTeamLogos(true);
      }).observe(lpModal, { attributes: true, attributeFilter: ['class'] });
    }

    window.addEventListener('fgc-lang-change', () => {
      renderStatusAndControls();
      renderLogosGrid();
    });

    window.FGC_FLAG_SPONSOR?.onCatalogChange?.((data) => {
      if (Array.isArray(data?.logos)) {
        teamLogos = data.logos;
        renderLogosGrid();
      }
    });
  }

  function syncUI() {
    renderStatusAndControls();
    renderLogosGrid();
  }

  function init() {
    if (initialized) return;
    if (!$('fs-sponsor-submenu')) return;
    initialized = true;
    bindEvents();
    syncUI();
    refreshTeamLogos(false);

    // Lightweight periodic sync in case server state updates arrive via SSE (e.g. preset load or Dock edit)
    let lastSig = '';
    setInterval(() => {
      const st = P.getState?.() || {};
      const c = readCfg();
      const sig = `${c.enabled}|${c.intervalSec}|${c.transition}|${c.fit}|${c.zoom}|${c.shiftX}|${c.shiftY}|${c.angle}|${c.pad}|${st.p1?.sponsor || ''}|${st.p2?.sponsor || ''}`;
      if (sig !== lastSig) {
        lastSig = sig;
        syncUI();
      }
    }, 500);
  }

  window.FGC_PANEL_FLAG_SPONSOR = {
    syncUI,
    refreshTeamLogos,
    openSubmenu: openSubmenuFromAnywhere,
    setPreviewHold: (on) => {
      manualHoldPreview = Boolean(on);
      postPreviewHold(manualHoldPreview, 0);
      renderStatusAndControls();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
