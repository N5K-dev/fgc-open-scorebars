// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — VS Splash Competitive Intelligence Studio
 *  - Module A: Career Results / Track Record (Start.gg recentStandings + Official Event Logos)
 *  - Module B: Current Tournament Match History ("Road to Match", Completed Sets Only)
 *  - Adaptive Design Inheritance (Theme / Preset) + Full Custom Colors, Fonts, Surface & Free 2D X/Y Positioning
 * Zero dependencies, modular extension wired cleanly through window.__FGC_PANEL__.
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const tr = (s) => window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s;

  const BUILTIN_FONTS = [
    ['theme', '— Follow VS Design Font —'],
    ['Russo One', 'Russo One (Arcade Bold)'],
    ['Barlow Condensed', 'Barlow Condensed (Esports)'],
    ['Chakra Petch', 'Chakra Petch (Cyber)'],
    ['Orbitron', 'Orbitron (Sci-Fi)'],
    ['Teko', 'Teko (Tall Broadcast)'],
    ['Oswald', 'Oswald (Clean Condensed)'],
    ['Bebas Neue', 'Bebas Neue (Poster Caps)'],
    ['Anton', 'Anton (Impact Heavy)'],
    ['Rajdhani', 'Rajdhani (Tech Square)'],
    ['Montserrat', 'Montserrat (Modern Clean)']
  ];

  let compContext = null;
  let lastAutoSyncKey = '';
  let autoSyncTimer = null;

  function fmtOrd(n) {
    const num = Math.max(1, Math.round(Number(n || 0)));
    const m100 = num % 100;
    if (m100 >= 11 && m100 <= 13) return `${num}TH`;
    const m10 = num % 10;
    if (m10 === 1) return `${num}ST`;
    if (m10 === 2) return `${num}ND`;
    if (m10 === 3) return `${num}RD`;
    return `${num}TH`;
  }

  function fmtDate(ts) {
    const n = Number(ts || 0);
    if (!n || n <= 0) return '';
    try {
      const d = new Date(n < 1e12 ? n * 1000 : n);
      if (Number.isNaN(d.getTime())) return '';
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${months[d.getMonth()]} ${d.getFullYear()}`;
    } catch { return ''; }
  }

  function resolveEventLogoPreview(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    if (/^https:\/\//i.test(s) && P.isHttp) return `/api/vs/event-logo?url=${encodeURIComponent(s)}`;
    return s;
  }

  function populateFontSelects() {
    const customFonts = window.FGC_CUSTOM_FONTS?.getFonts?.() || [];
    const html = BUILTIN_FONTS.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('') +
      (customFonts.length
        ? `<optgroup label="Custom PC Fonts">${customFonts.map(f => `<option value="${esc(f.name)}">${esc(f.name)}</option>`).join('')}</optgroup>`
        : '');
    for (const id of ['vs-plm-font', 'vs-mh-font']) {
      const sel = $(id);
      if (sel && sel.dataset.sig !== html) {
        const cur = sel.value;
        sel.innerHTML = html;
        sel.dataset.sig = html;
        if (cur) sel.value = cur;
      }
    }
  }

  function getActivePlayers(st) {
    const vs = st?.vs || {};
    if (vs.source === 'custom' && vs.customMatch) {
      return { p1: vs.customMatch.p1 || {}, p2: vs.customMatch.p2 || {} };
    }
    if (vs.source === 'next' && vs.nextMatch?.p1 && vs.nextMatch?.p2) {
      return { p1: vs.nextMatch.p1 || {}, p2: vs.nextMatch.p2 || {} };
    }
    return { p1: st?.p1 || {}, p2: st?.p2 || {} };
  }

  function commitVs(patch, immediate = true) {
    P.commitState({ vs: patch }, immediate);
  }

  function setSeg(id, val) {
    const seg = $(id);
    if (!seg) return;
    seg.querySelectorAll('button[data-val]').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.val === String(val));
    });
  }

  function bindSeg(id, key) {
    $(id)?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-val]');
      if (!b) return;
      commitVs({ [key]: b.dataset.val }, true);
      setSeg(id, b.dataset.val);
    });
  }

  function renderSideBox(side, playerObj, statsObj) {
    const pName = String(playerObj?.name || (side === 'p1' ? 'PLAYER 1' : 'PLAYER 2')).trim();
    const titleEl = $(`vs-stats-${side}-title`);
    if (titleEl) titleEl.textContent = `${side.toUpperCase()} · ${pName}`;

    const st = (statsObj && typeof statsObj === 'object') ? statsObj : {};
    const badgeEl = $(`vs-stats-${side}-badge`);
    if (badgeEl) {
      const safeHref = (u) => {
        const s = String(u || '').trim();
        return /^https?:\/\//i.test(s) ? esc(s) : '';
      };
      if (st.playerId) {
        const href = safeHref(st.profileUrl);
        const link = href
          ? `<a href="${href}" target="_blank" rel="noopener" style="color:#7dd3fc;text-decoration:underline;">Start.gg #${esc(st.playerId)} ↗</a>`
          : `<span style="color:#7dd3fc;">Start.gg #${esc(st.playerId)}</span>`;
        badgeEl.innerHTML = link;
      } else if (st.entrantId) {
        badgeEl.innerHTML = `<span style="color:#86efac;">Entrant #${esc(st.entrantId)}</span>`;
      } else if (st.source === 'demo') {
        badgeEl.innerHTML = `<span style="color:#fde047;">🎬 ${esc(tr('Sample Preview'))}</span>`;
      } else if (st.source === 'manual') {
        badgeEl.innerHTML = `<span style="color:#cbd5e1;">✏️ Manual</span>`;
      } else {
        badgeEl.textContent = tr('Unlinked');
      }
    }

    // Highlight matching entrant in dropdown
    const sel = $(`vs-stats-${side}-entrant`);
    if (sel && st.entrantId) {
      const opt = Array.from(sel.options).find(o => o.value === String(st.entrantId));
      if (opt) sel.value = String(st.entrantId);
    }

    // Career Results list (with event logo thumbnails!)
    const plmList = Array.isArray(st.palmares) ? st.palmares : [];
    const plmCnt = $(`vs-stats-${side}-plm-cnt`);
    if (plmCnt) plmCnt.textContent = String(plmList.length);
    const plmHost = $(`vs-stats-${side}-plm-list`);
    if (plmHost) {
      if (!plmList.length) {
        plmHost.innerHTML = `<div style="font-size:10.5px;color:var(--muted);padding:4px 6px;border-radius:6px;background:rgba(15,23,42,0.5);">${esc(tr('No career results loaded yet.'))}</div>`;
      } else {
        plmHost.innerHTML = plmList.map((item, idx) => {
          const pl = Math.max(1, Math.round(Number(item.placement || 0)));
          const bg = pl === 1 ? '#eab308;color:#111' : (pl === 2 ? '#cbd5e1;color:#111' : (pl === 3 ? '#ea580c;color:#fff' : '#334155;color:#fff'));
          const sub = [item.gameName || item.eventName, fmtDate(item.dateTs)].filter(Boolean).join(' · ');
          const logoSrc = resolveEventLogoPreview(item.logoUrl);
          const logoThumb = logoSrc
            ? `<img src="${esc(logoSrc)}" alt="" style="width:22px;height:22px;object-fit:contain;border-radius:4px;background:rgba(0,0,0,0.4);padding:1px;flex-shrink:0;" onerror="this.style.display='none'" />`
            : '';
          const itemHref = /^https?:\/\//i.test(String(item.url || '').trim()) ? esc(String(item.url).trim()) : '';
          const ext = itemHref ? `<a href="${itemHref}" target="_blank" rel="noopener" title="Open on Start.gg" style="color:#7dd3fc;text-decoration:none;font-size:11px;">↗</a>` : '';
          return `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 6px;border-radius:6px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.16);">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                <span style="padding:1px 6px;border-radius:4px;font-size:10px;font-weight:900;background:${bg};flex-shrink:0;">${esc(fmtOrd(pl))}</span>
                ${logoThumb}
                <div style="min-width:0;line-height:1.2;">
                  <div style="font-size:11px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.tournamentName)}</div>
                  ${sub ? `<div style="font-size:9.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sub)}</div>` : ''}
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
                ${ext}
                <button type="button" data-del-plm="${idx}" data-side="${side}" style="padding:1px 6px;font-size:10px;" title="Remove">✕</button>
              </div>
            </div>`;
        }).join('');
      }
    }

    // Completed Tournament Match History list
    const mhList = Array.isArray(st.matchHistory) ? st.matchHistory : [];
    const mhCnt = $(`vs-stats-${side}-mh-cnt`);
    if (mhCnt) mhCnt.textContent = String(mhList.length);
    const mhHost = $(`vs-stats-${side}-mh-list`);
    if (mhHost) {
      if (!mhList.length) {
        mhHost.innerHTML = `<div style="font-size:10.5px;color:var(--muted);padding:4px 6px;border-radius:6px;background:rgba(15,23,42,0.5);">${esc(tr('No completed sets found in the current tournament yet.'))}</div>`;
      } else {
        mhHost.innerHTML = mhList.map((m) => {
          const isW = m.result === 'W';
          const pillBg = isW ? '#16a34a;color:#fff' : '#334155;color:#fca5a5';
          const opp = m.opponentSponsor ? `${m.opponentSponsor} ${m.opponentName}` : m.opponentName;
          return `
            <div style="display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:5px;background:rgba(15,23,42,0.68);">
              <span style="width:18px;height:18px;border-radius:3px;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;background:${pillBg};flex-shrink:0;">${isW ? 'W' : 'L'}</span>
              <b style="font-size:11px;min-width:26px;text-align:center;">${esc(m.scoreText || '')}</b>
              <span style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(opp)}</span>
              <span style="font-size:9.5px;color:var(--muted);margin-left:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px;">${esc(m.roundText || '')}</span>
            </div>`;
        }).join('');
      }
    }
  }

  function syncUI() {
    populateFontSelects();
    const st = P.getState();
    const vs = st?.vs || {};

    if ($('chk-vs-palmares')) $('chk-vs-palmares').checked = Boolean(vs.showPalmares);
    if ($('chk-vs-matchhistory')) $('chk-vs-matchhistory').checked = Boolean(vs.showMatchHistory);
    if ($('chk-vs-plm-logo')) $('chk-vs-plm-logo').checked = vs.palmaresShowLogo !== false;
    if ($('chk-vs-plm-game')) $('chk-vs-plm-game').checked = Boolean(vs.palmaresShowGame);
    if ($('chk-vs-plm-date')) $('chk-vs-plm-date').checked = vs.palmaresShowDate !== false;
    if ($('chk-vs-plm-filtergame')) $('chk-vs-plm-filtergame').checked = Boolean(vs.palmaresFilterGame);
    if ($('chk-vs-stats-autosync')) $('chk-vs-stats-autosync').checked = vs.statsAutoSync !== false;

    setSeg('seg-vs-plm-mode', vs.palmaresMode || 'best');
    setSeg('seg-vs-plm-layout', vs.palmaresLayout || 'side-panel');
    setSeg('seg-vs-plm-style', vs.palmaresStyleMode || 'theme');
    setSeg('seg-vs-mh-layout', vs.matchHistoryLayout || 'above-plate');
    setSeg('seg-vs-mh-style', vs.matchHistoryStyle || 'theme');

    if ($('vs-plm-max')) $('vs-plm-max').value = String(vs.palmaresMax ?? 5);
    if ($('vs-mh-max')) $('vs-mh-max').value = String(vs.matchHistoryMax ?? 3);
    if ($('vs-plm-font')) $('vs-plm-font').value = vs.palmaresFont || 'theme';
    if ($('vs-mh-font')) $('vs-mh-font').value = vs.matchHistoryFont || 'theme';

    const syncSlider = (rngId, valId, val, unit, autoNeg = false) => {
      const n = Number(val);
      if ($(rngId)) $(rngId).value = String(n);
      if ($(valId)) $(valId).textContent = (autoNeg && n < 0) ? tr('Auto') : `${n}${unit}`;
    };
    syncSlider('rng-vs-plm-x', 'val-vs-plm-x', vs.palmaresOffsetX ?? 0, ' px');
    syncSlider('rng-vs-plm-y', 'val-vs-plm-y', vs.palmaresOffsetY ?? 0, ' px');
    syncSlider('rng-vs-plm-scale', 'val-vs-plm-scale', vs.palmaresScale ?? 100, '%');
    syncSlider('rng-vs-plm-op', 'val-vs-plm-op', vs.palmaresOpacity ?? 92, '%');
    syncSlider('rng-vs-plm-rad', 'val-vs-plm-rad', vs.palmaresRadius ?? -1, ' px', true);

    syncSlider('rng-vs-mh-x', 'val-vs-mh-x', vs.matchHistoryOffsetX ?? 0, ' px');
    syncSlider('rng-vs-mh-y', 'val-vs-mh-y', vs.matchHistoryOffsetY ?? 0, ' px');
    syncSlider('rng-vs-mh-scale', 'val-vs-mh-scale', vs.matchHistoryScale ?? 100, '%');
    syncSlider('rng-vs-mh-op', 'val-vs-mh-op', vs.matchHistoryOpacity ?? 92, '%');
    syncSlider('rng-vs-mh-rad', 'val-vs-mh-rad', vs.matchHistoryRadius ?? -1, ' px', true);

    if ($('vs-plm-bg') && vs.palmaresBgColor) $('vs-plm-bg').value = vs.palmaresBgColor;
    if ($('vs-plm-text') && vs.palmaresTextColor) $('vs-plm-text').value = vs.palmaresTextColor;
    if ($('vs-plm-border') && vs.palmaresBorderColor) $('vs-plm-border').value = vs.palmaresBorderColor;
    if ($('vs-mh-bg') && vs.matchHistoryBgColor) $('vs-mh-bg').value = vs.matchHistoryBgColor;
    if ($('vs-mh-text') && vs.matchHistoryTextColor) $('vs-mh-text').value = vs.matchHistoryTextColor;
    if ($('vs-mh-win') && vs.matchHistoryWinColor) $('vs-mh-win').value = vs.matchHistoryWinColor;
    if ($('vs-mh-loss') && vs.matchHistoryLossColor) $('vs-mh-loss').value = vs.matchHistoryLossColor;

    const { p1, p2 } = getActivePlayers(st);
    renderSideBox('p1', p1, vs.p1Stats);
    renderSideBox('p2', p2, vs.p2Stats);

    // Subtle auto-sync when players change while Career Results, Match History, or dedicated History view is active
    const statsFeatureActive = Boolean(vs.showPalmares || vs.showMatchHistory || vs.viewMode === 'history');
    if (statsFeatureActive && vs.statsAutoSync !== false) {
      const k = `${String(p1?.name || '').toLowerCase()}|${String(p2?.name || '').toLowerCase()}|${vs.source || 'current'}|${vs.viewMode || '1v1'}`;
      const p1Matches = vs.p1Stats?.linkedName && String(vs.p1Stats.linkedName).toLowerCase() === String(p1?.name || '').toLowerCase();
      const p2Matches = vs.p2Stats?.linkedName && String(vs.p2Stats.linkedName).toLowerCase() === String(p2?.name || '').toLowerCase();
      const isDemoStats = vs.p1Stats?.source === 'demo' || vs.p2Stats?.source === 'demo';
      if (k !== lastAutoSyncKey && !isDemoStats && (!p1Matches || !p2Matches) && (p1?.name || p2?.name)) {
        lastAutoSyncKey = k;
        clearTimeout(autoSyncTimer);
        autoSyncTimer = setTimeout(async () => {
          if (!compContext?.provider) await refreshCompetitiveContext();
          if (compContext?.provider || compContext?.hasStartggToken) syncBothPlayers(false, true);
        }, 450);
      }
    }
  }

  async function refreshCompetitiveContext() {
    if (!P.isHttp) return;
    try {
      const res = await fetch('/api/vs/competitive-context', { cache: 'no-store' });
      if (!res.ok) return;
      compContext = await res.json();
      const statusEl = $('vs-stats-ctx-status');
      if (statusEl) {
        if (compContext.tournamentName) {
          const prov = String(compContext.provider || '').toUpperCase();
          const tok = compContext.hasStartggToken
            ? tr('🔑 Start.gg API ready')
            : tr('ℹ️ Add Start.gg token in Tournaments for career results');
          statusEl.textContent = `${prov}: ${compContext.tournamentName} (${compContext.entrantsCount} entrants) · ${tok}`;
        } else {
          statusEl.textContent = compContext.hasStartggToken
            ? tr('🔑 Start.gg API token ready — paste any Start.gg profile URL or connect a tournament.')
            : tr('Connect Start.gg / Challonge / Parry.gg in Tournaments, or add manual entries below.');
        }
      }

      const opts = `<option value="">— ${esc(tr('Select from synced tournament entrants'))} (${compContext.entrantsCount || 0}) —</option>` +
        (compContext.entrants || []).map(e => {
          const lbl = `${e.seed ? '#' + e.seed + ' ' : ''}${e.sponsor ? e.sponsor + ' ' : ''}${e.name}${e.playerId ? ' (ID:' + e.playerId + ')' : ''}`;
          return `<option value="${esc(e.entrantId)}" data-pid="${esc(e.playerId || '')}" data-name="${esc(e.name)}">${esc(lbl)}</option>`;
        }).join('');
      for (const side of ['p1', 'p2']) {
        const sel = $(`vs-stats-${side}-entrant`);
        if (sel && sel.dataset.sig !== opts) {
          sel.innerHTML = opts;
          sel.dataset.sig = opts;
        }
      }
      syncUI();
    } catch {}
  }

  async function syncSingleSide(side, opts = {}) {
    const st = P.getState();
    const { p1, p2 } = getActivePlayers(st);
    const pl = side === 'p1' ? p1 : p2;
    const prevStats = st?.vs?.[side === 'p1' ? 'p1Stats' : 'p2Stats'] || {};
    const pName = String(opts.name || pl?.name || '').trim();
    try {
      const res = await fetch('/api/vs/player-stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          side,
          playerId: opts.playerId !== undefined ? opts.playerId : (prevStats.linkedName?.toLowerCase() === pName.toLowerCase() ? prevStats.playerId : ''),
          entrantId: opts.entrantId !== undefined ? opts.entrantId : (prevStats.linkedName?.toLowerCase() === pName.toLowerCase() ? prevStats.entrantId : ''),
          userInput: opts.userInput || '',
          name: pName,
          filterByGame: Boolean(st?.vs?.palmaresFilterGame),
          forceRefresh: Boolean(opts.forceRefresh),
          applyToState: true
        })
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'Sync failed');
      if (out.state) P.applyServerStateSnapshot(out.state);
      syncUI();
      if (!opts.silent) {
        const warn = out.warnings?.length ? ` (${out.warnings[0]})` : '';
        P.toast(`🏅 ${side.toUpperCase()}: ${out.palmares?.length || 0} ${tr('results')} · ${out.matchHistory?.length || 0} sets${out.cached ? ' (cached)' : ''}${warn}`);
      }
    } catch (err) {
      if (!opts.silent) P.toast(`⚠️ ${err.message}`);
    }
  }

  async function syncBothPlayers(forceRefresh = false, silent = false) {
    try {
      const res = await fetch('/api/vs/sync-stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filterByGame: Boolean(P.getState()?.vs?.palmaresFilterGame),
          forceRefresh: Boolean(forceRefresh)
        })
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'Sync failed');
      if (out.state) P.applyServerStateSnapshot(out.state);
      syncUI();
      if (!silent) {
        const r1 = out.results?.p1 || {};
        const r2 = out.results?.p2 || {};
        P.toast(`🔄 P1 (${r1.palmares?.length || 0}🏅/${r1.matchHistory?.length || 0}📋) · P2 (${r2.palmares?.length || 0}🏅/${r2.matchHistory?.length || 0}📋)`);
      }
    } catch (err) {
      if (!silent) P.toast(`⚠️ ${err.message}`);
    }
  }

  function addManualPalmares(side) {
    const place = Math.max(1, Math.min(512, Math.round(Number($(`inp-vs-${side}-add-place`)?.value || 1))));
    const tName = String($(`inp-vs-${side}-add-tname`)?.value || '').trim();
    const gRaw = String($(`inp-vs-${side}-add-game`)?.value || '').trim();
    if (!tName) return P.toast(tr('Enter a tournament name first'));

    const st = P.getState();
    const { p1, p2 } = getActivePlayers(st);
    const pName = String((side === 'p1' ? p1 : p2)?.name || '').trim();
    const key = side === 'p1' ? 'p1Stats' : 'p2Stats';
    const cur = st?.vs?.[key] || {};
    const list = Array.isArray(cur.palmares) ? [...cur.palmares] : [];

    const yrMatch = gRaw.match(/\b(20\d{2})\b/);
    const dateTs = yrMatch ? Date.UTC(Number(yrMatch[1]), 6, 1) : 0;
    const gameClean = gRaw.replace(/\b20\d{2}\b/, '').replace(/[·|-]+$/, '').trim();

    list.unshift({
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      placement: place,
      isFinal: true,
      tournamentName: tName,
      eventName: '',
      gameName: gameClean,
      dateTs,
      numEntrants: 0,
      logoUrl: '',
      url: '',
      manual: true
    });

    commitVs({
      showPalmares: true,
      [key]: {
        ...cur,
        linkedName: pName || cur.linkedName || '',
        source: cur.source || 'manual',
        updatedAt: Date.now(),
        palmares: list
      }
    }, true);

    if ($(`inp-vs-${side}-add-tname`)) $(`inp-vs-${side}-add-tname`).value = '';
    if ($(`inp-vs-${side}-add-game`)) $(`inp-vs-${side}-add-game`).value = '';
    syncUI();
    P.toast(`🏅 ${tr('Added')} ${fmtOrd(place)} ${tName} (${side.toUpperCase()})`);
  }

  function removePalmaresItem(side, idx) {
    const st = P.getState();
    const key = side === 'p1' ? 'p1Stats' : 'p2Stats';
    const cur = st?.vs?.[key] || {};
    const list = Array.isArray(cur.palmares) ? [...cur.palmares] : [];
    if (idx < 0 || idx >= list.length) return;
    list.splice(idx, 1);
    commitVs({ [key]: { ...cur, palmares: list, updatedAt: Date.now() } }, true);
    syncUI();
  }

  function loadVisualSamplePreview() {
    const st = P.getState();
    const { p1, p2 } = getActivePlayers(st);
    const n1 = String(p1?.name || 'PLAYER 1').trim();
    const n2 = String(p2?.name || 'PLAYER 2').trim();
    const demoLogo = 'assets/brand/fgc-open-scorebars-icon.svg';
    commitVs({
      showPalmares: true,
      showMatchHistory: true,
      p1Stats: {
        playerId: '',
        userSlug: '',
        entrantId: '',
        linkedName: n1,
        profileUrl: '',
        source: 'demo',
        updatedAt: Date.now(),
        palmares: [
          { id: 'demo-1', placement: 1, tournamentName: 'EVO JAPAN 2025', gameName: 'Tekken 8', dateTs: Date.UTC(2025, 4, 10), logoUrl: demoLogo, url: '' },
          { id: 'demo-2', placement: 2, tournamentName: 'COMBO BREAKER', gameName: 'Tekken 8', dateTs: Date.UTC(2025, 4, 25), logoUrl: demoLogo, url: '' },
          { id: 'demo-3', placement: 3, tournamentName: 'CEO 2025', gameName: 'Tekken 8', dateTs: Date.UTC(2025, 5, 14), logoUrl: demoLogo, url: '' },
          { id: 'demo-4', placement: 5, tournamentName: 'TWT FINALS', gameName: 'Tekken 8', dateTs: Date.UTC(2024, 11, 8), logoUrl: demoLogo, url: '' }
        ],
        matchHistory: [
          { setId: 'dm-1', result: 'W', scoreText: '3-2', opponentName: 'WHIFF BUNNYSH', opponentSponsor: '', roundText: 'LOSERS QUARTER-FINAL', completedAt: 3 },
          { setId: 'dm-2', result: 'L', scoreText: '1-2', opponentName: 'THEBM', opponentSponsor: '', roundText: 'WINNERS SEMI-FINAL', completedAt: 2 },
          { setId: 'dm-3', result: 'W', scoreText: '2-0', opponentName: 'KAZUYA_PRO', opponentSponsor: '', roundText: 'WINNERS QUARTER-FINAL', completedAt: 1 }
        ]
      },
      p2Stats: {
        playerId: '',
        userSlug: '',
        entrantId: '',
        linkedName: n2,
        profileUrl: '',
        source: 'demo',
        updatedAt: Date.now(),
        palmares: [
          { id: 'demo-5', placement: 1, tournamentName: 'EMBERS SANNOMIYA', gameName: 'Tekken 8', dateTs: Date.UTC(2025, 7, 2), logoUrl: demoLogo, url: '' },
          { id: 'demo-6', placement: 2, tournamentName: 'STARFEST 2026', gameName: 'Tekken 8', dateTs: Date.UTC(2026, 10, 1), logoUrl: demoLogo, url: '' },
          { id: 'demo-7', placement: 3, tournamentName: 'HOPE KICK #14', gameName: 'Tekken 8', dateTs: Date.UTC(2026, 9, 15), logoUrl: demoLogo, url: '' },
          { id: 'demo-8', placement: 7, tournamentName: 'EVO 2025', gameName: 'Tekken 8', dateTs: Date.UTC(2025, 7, 18), logoUrl: demoLogo, url: '' }
        ],
        matchHistory: [
          { setId: 'dm-4', result: 'W', scoreText: 'DQ', opponentName: 'SHOU', opponentSponsor: '', roundText: 'LOSERS QUARTER-FINAL', completedAt: 3 },
          { setId: 'dm-5', result: 'L', scoreText: '0-2', opponentName: 'MR. CROFT', opponentSponsor: '', roundText: 'WINNERS SEMI-FINAL', completedAt: 2 },
          { setId: 'dm-6', result: 'W', scoreText: '2-0', opponentName: 'ARGHAGGG', opponentSponsor: '', roundText: 'WINNERS QUARTER-FINAL', completedAt: 1 }
        ]
      }
    }, true);
    syncUI();
    P.toast(`🎬 ${tr('Sample Career Results & Match History preview enabled')}`);
  }

  function clearBothStats() {
    const empty = {
      playerId: '', userSlug: '', entrantId: '', linkedName: '', profileUrl: '',
      source: '', updatedAt: 0, palmares: [], matchHistory: []
    };
    commitVs({ p1Stats: { ...empty }, p2Stats: { ...empty } }, true);
    syncUI();
    P.toast(`🧹 ${tr('Cleared VS competitive stats')}`);
  }

  // Bind controls
  $('chk-vs-palmares')?.addEventListener('change', (e) => {
    commitVs({ showPalmares: e.target.checked }, true);
    if (e.target.checked) refreshCompetitiveContext();
  });
  $('chk-vs-matchhistory')?.addEventListener('change', (e) => {
    commitVs({ showMatchHistory: e.target.checked }, true);
    if (e.target.checked) {
      refreshCompetitiveContext();
      syncBothPlayers(false, true);
    }
  });
  $('chk-vs-plm-logo')?.addEventListener('change', (e) => commitVs({ palmaresShowLogo: e.target.checked }, true));
  $('chk-vs-plm-game')?.addEventListener('change', (e) => commitVs({ palmaresShowGame: e.target.checked }, true));
  $('chk-vs-plm-date')?.addEventListener('change', (e) => commitVs({ palmaresShowDate: e.target.checked }, true));
  $('chk-vs-plm-filtergame')?.addEventListener('change', (e) => {
    commitVs({ palmaresFilterGame: e.target.checked }, true);
    syncBothPlayers(false, true);
  });
  $('chk-vs-stats-autosync')?.addEventListener('change', (e) => commitVs({ statsAutoSync: e.target.checked }, true));

  bindSeg('seg-vs-plm-mode', 'palmaresMode');
  bindSeg('seg-vs-plm-layout', 'palmaresLayout');
  bindSeg('seg-vs-plm-style', 'palmaresStyleMode');
  bindSeg('seg-vs-mh-layout', 'matchHistoryLayout');
  bindSeg('seg-vs-mh-style', 'matchHistoryStyle');

  $('vs-plm-max')?.addEventListener('change', (e) => commitVs({ palmaresMax: Number(e.target.value) || 5 }, true));
  $('vs-mh-max')?.addEventListener('change', (e) => commitVs({ matchHistoryMax: Number(e.target.value) || 3 }, true));
  $('vs-plm-font')?.addEventListener('change', (e) => commitVs({ palmaresFont: e.target.value || 'theme' }, true));
  $('vs-mh-font')?.addEventListener('change', (e) => commitVs({ matchHistoryFont: e.target.value || 'theme' }, true));

  const bindRange = (rngId, valId, key, unit, autoNeg = false) => {
    $(rngId)?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      if ($(valId)) $(valId).textContent = (autoNeg && v < 0) ? tr('Auto') : `${v}${unit}`;
      commitVs({ [key]: v }, false);
    });
  };
  bindRange('rng-vs-plm-x', 'val-vs-plm-x', 'palmaresOffsetX', ' px');
  bindRange('rng-vs-plm-y', 'val-vs-plm-y', 'palmaresOffsetY', ' px');
  bindRange('rng-vs-plm-scale', 'val-vs-plm-scale', 'palmaresScale', '%');
  bindRange('rng-vs-plm-op', 'val-vs-plm-op', 'palmaresOpacity', '%');
  bindRange('rng-vs-plm-rad', 'val-vs-plm-rad', 'palmaresRadius', ' px', true);

  bindRange('rng-vs-mh-x', 'val-vs-mh-x', 'matchHistoryOffsetX', ' px');
  bindRange('rng-vs-mh-y', 'val-vs-mh-y', 'matchHistoryOffsetY', ' px');
  bindRange('rng-vs-mh-scale', 'val-vs-mh-scale', 'matchHistoryScale', '%');
  bindRange('rng-vs-mh-op', 'val-vs-mh-op', 'matchHistoryOpacity', '%');
  bindRange('rng-vs-mh-rad', 'val-vs-mh-rad', 'matchHistoryRadius', ' px', true);

  // Custom color pickers
  const bindColor = (id, key) => {
    $(id)?.addEventListener('input', (e) => commitVs({ [key]: e.target.value }, false));
  };
  bindColor('vs-plm-bg', 'palmaresBgColor');
  bindColor('vs-plm-text', 'palmaresTextColor');
  bindColor('vs-plm-border', 'palmaresBorderColor');
  bindColor('vs-mh-bg', 'matchHistoryBgColor');
  bindColor('vs-mh-text', 'matchHistoryTextColor');
  bindColor('vs-mh-win', 'matchHistoryWinColor');
  bindColor('vs-mh-loss', 'matchHistoryLossColor');

  $('btn-vs-plm-auto-style')?.addEventListener('click', () => {
    commitVs({
      palmaresStyleMode: 'theme',
      palmaresFont: 'theme',
      palmaresBgColor: '',
      palmaresTextColor: '',
      palmaresBorderColor: '',
      palmaresOpacity: 92,
      palmaresRadius: -1
    }, true);
    syncUI();
    P.toast(`🎨 ${tr('Career Results set to follow active VS design')}`);
  });
  $('btn-vs-plm-reset-pos')?.addEventListener('click', () => {
    commitVs({
      palmaresLayout: 'side-panel',
      palmaresOffsetX: 0,
      palmaresOffsetY: 0,
      palmaresScale: 100
    }, true);
    syncUI();
  });
  $('btn-vs-mh-auto-style')?.addEventListener('click', () => {
    commitVs({
      matchHistoryStyle: 'theme',
      matchHistoryFont: 'theme',
      matchHistoryBgColor: '',
      matchHistoryTextColor: '',
      matchHistoryBorderColor: '',
      matchHistoryWinColor: '',
      matchHistoryLossColor: '',
      matchHistoryOpacity: 92,
      matchHistoryRadius: -1
    }, true);
    syncUI();
    P.toast(`🎨 ${tr('Match History set to follow active VS design')}`);
  });
  $('btn-vs-mh-reset-pos')?.addEventListener('click', () => {
    commitVs({
      matchHistoryLayout: 'above-plate',
      matchHistoryOffsetX: 0,
      matchHistoryOffsetY: 0,
      matchHistoryScale: 100
    }, true);
    syncUI();
  });

  $('btn-vs-stats-sync-both')?.addEventListener('click', () => syncBothPlayers(false, false));
  $('btn-vs-stats-refresh-cache')?.addEventListener('click', () => syncBothPlayers(true, false));
  $('btn-vs-stats-demo')?.addEventListener('click', loadVisualSamplePreview);
  $('btn-vs-stats-clear')?.addEventListener('click', clearBothStats);

  for (const side of ['p1', 'p2']) {
    $(`btn-vs-stats-${side}-sync`)?.addEventListener('click', () => syncSingleSide(side, { forceRefresh: false }));
    $(`vs-stats-${side}-entrant`)?.addEventListener('change', (e) => {
      const opt = e.target.selectedOptions?.[0];
      if (!opt || !opt.value) return;
      syncSingleSide(side, {
        entrantId: opt.value,
        playerId: opt.dataset.pid || '',
        name: opt.dataset.name || ''
      });
    });
    $(`btn-vs-stats-${side}-link`)?.addEventListener('click', () => {
      const raw = String($(`inp-vs-stats-${side}-link`)?.value || '').trim();
      if (!raw) return P.toast(tr('Paste a Start.gg user URL or Player ID first'));
      syncSingleSide(side, { userInput: raw, forceRefresh: false });
    });
    $(`btn-vs-${side}-add-plm`)?.addEventListener('click', () => addManualPalmares(side));
    $(`vs-stats-${side}-plm-list`)?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-del-plm]');
      if (!btn) return;
      removePalmaresItem(btn.dataset.side, Number(btn.dataset.delPlm));
    });
  }

  // Click-to-Select & Free 2D Drag sync from VS Splash Preview
  const STATS_EL_SET = new Set(['palmares', 'p1-palmares', 'p2-palmares', 'match-history', 'p1-match-history', 'p2-match-history']);
  window.addEventListener('message', (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'vs-select-element' && STATS_EL_SET.has(msg.element)) {
      $('vs-insp-tabs')?.querySelectorAll('button').forEach(b => b.classList.toggle('active-chip', b.dataset.vspane === 'stats'));
      document.querySelectorAll('.vs-insp-pane').forEach(p => p.classList.toggle('active', p.id === 'vspane-stats'));
      if ($('vs-sel-label') && msg.label) $('vs-sel-label').textContent = `🎯 ${msg.label}`;
      if (msg.scroll === true) {
        const isMh = String(msg.element).includes('match-history');
        $(isMh ? 'vs-card-matchhistory' : 'vs-card-palmares')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      refreshCompetitiveContext();
    }
    if (msg.type === 'vs-drag-patch' && msg.patch && (
      msg.patch.palmaresOffsetX !== undefined || msg.patch.palmaresOffsetY !== undefined ||
      msg.patch.matchHistoryOffsetX !== undefined || msg.patch.matchHistoryOffsetY !== undefined
    )) {
      syncUI();
    }
  });

  // Refresh entrant list when user opens the "Career & History" sub-tab
  $('vs-insp-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-vspane="stats"]');
    if (btn) refreshCompetitiveContext();
  });

  // Hook into panel's global renderUI cycle cleanly without touching panel-app.js
  if (window.FGC_DOCK_CFG && typeof window.FGC_DOCK_CFG.syncUI === 'function') {
    const origDockSync = window.FGC_DOCK_CFG.syncUI;
    window.FGC_DOCK_CFG.syncUI = () => {
      origDockSync();
      syncUI();
    };
  }
  const origApply = P.applyServerStateSnapshot;
  if (typeof origApply === 'function') {
    P.applyServerStateSnapshot = (nextSt) => {
      origApply(nextSt);
      syncUI();
    };
  }

  window.FGC_VS_STATS = {
    syncUI,
    refreshCompetitiveContext,
    syncBothPlayers,
    onTournamentUpdated: () => { lastAutoSyncKey = ''; refreshCompetitiveContext(); }
  };
  syncUI();
  setTimeout(refreshCompetitiveContext, 800);
})();
