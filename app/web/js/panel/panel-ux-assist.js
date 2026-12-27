// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Phase 0 UX Assistant & Silent-Failure Guard
 *  - Clean Simple Mode vs. Full Pro Mode toggle (100% non-destructive)
 *  - Floating Overlay-OFF preview banners across Scorebar, VS, Brackets & Results
 *  - Inline clickable "Hidden" badges on gated fields (eliminates silent edits)
 *  - Optional 60-Second Quick Start Wizard (EN / ES / JA)
 * Zero external dependencies.
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const tr = (s) => (window.FGC_I18N?.t ? window.FGC_I18N.t(s) : s);
  const UX_MODE_KEY = 'fgc_ux_mode_v1';
  const QS_DONE_KEY = 'fgc_quickstart_done_v1';

  /* =========================================================================
     1. SIMPLE MODE vs. FULL PRO MODE
     ========================================================================= */
  let uxMode = 'pro';
  try {
    const saved = localStorage.getItem(UX_MODE_KEY);
    if (saved === 'simple' || saved === 'pro') {
      uxMode = saved;
    } else {
      // Fresh browser default: Clean Simple Mode for non-overwhelming first launch!
      uxMode = 'simple';
    }
  } catch {
    uxMode = 'simple';
  }

  function applyUxMode(mode, announce = false) {
    uxMode = mode === 'simple' ? 'simple' : 'pro';
    document.body.classList.toggle('ux-simple-mode', uxMode === 'simple');
    try { localStorage.setItem(UX_MODE_KEY, uxMode); } catch {}

    const btn = $('btn-ux-mode');
    if (btn) {
      btn.textContent = uxMode === 'simple' ? tr('✨ Simple') : tr('⚙️ Full');
      btn.setAttribute('aria-pressed', String(uxMode === 'simple'));
    }

    document.querySelectorAll('.qs-mode-card[data-qs-ux]').forEach(c => {
      c.classList.toggle('is-selected', c.dataset.qsUx === uxMode);
    });

    if (announce) {
      P.toast(uxMode === 'simple'
        ? tr('✨ Simple Mode: clean focused cockpit (all advanced tools remain 1 click away)')
        : tr('⚙️ Full Pro Mode: all panels & advanced controls expanded'));
    }
  }

  $('btn-ux-mode')?.addEventListener('click', () => {
    applyUxMode(uxMode === 'simple' ? 'pro' : 'simple', true);
  });

  // Per-card expandable "More Details" toggles inside Scorebars cockpit (Simple Mode only)
  document.querySelectorAll('[data-ux-card-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.uxCardToggle;
      const card = target === 'p1' ? document.querySelector('.p1-card')
        : target === 'p2' ? document.querySelector('.p2-card')
        : document.querySelector('.mid-card');
      if (!card) return;
      const expanded = card.classList.toggle('ux-expanded');
      if (target === 'mid') {
        btn.textContent = expanded
          ? tr('▾ Hide Display Toggles & Flags')
          : tr('▸ Display Toggles & Flags');
      } else {
        btn.textContent = expanded
          ? tr('▾ Hide Extra Details')
          : tr('▸ More Details (Seed, @Handle, Photo)');
      }
    });
  });

  // Per-workspace Simple Mode advanced expansion toggles (VS Splash, Brackets, Results)
  const syncWorkspaceAdvLabels = () => {
    const vsBtn = $('btn-ux-vs-adv');
    const vsOpen = $('vs-style-studio-card')?.classList.contains('ux-adv-open');
    if (vsBtn) vsBtn.textContent = vsOpen ? tr('▾ Hide Advanced Tabs') : tr('▸ Advanced Visual Tabs');

    const bkBtn = $('btn-ux-bk-adv');
    const bkOpen = $('bk-inspector-card')?.classList.contains('ux-adv-open');
    if (bkBtn) bkBtn.textContent = bkOpen ? tr('▾ Hide Manual Bracket Editor & Style Studio') : tr('▸ Manual Bracket Editor, Pools & Style Studio');

    const resBtn = $('btn-ux-res-adv');
    const resOpen = $('res-inspector-card')?.classList.contains('ux-adv-open');
    if (resBtn) resBtn.textContent = resOpen ? tr('▾ Hide Framing & Style Studio') : tr('▸ Framing & Style Studio');
  };
  document.querySelectorAll('[data-ux-ws-adv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ws = btn.dataset.uxWsAdv;
      const target = ws === 'vs' ? $('vs-style-studio-card')
        : ws === 'brackets' ? $('bk-inspector-card')
        : $('res-inspector-card');
      if (!target) return;
      target.classList.toggle('ux-adv-open');
      syncWorkspaceAdvLabels();
    });
  });
  syncWorkspaceAdvLabels();

  /* =========================================================================
     2. OVERLAY-OFF FLOATING PREVIEW BANNERS (ALL 4 OVERLAY SURFACES)
     ========================================================================= */
  function syncOverlayOffBanners(st) {
    if (!st) return;
    const sbOff = st.visible === false;
    const vsOff = st.vs?.visible === false;
    const bkOff = st.brackets?.visible === false;
    const resOff = st.results?.visible === false;

    const setBanner = (id, show) => {
      const el = $(id);
      if (el) el.style.display = show ? 'flex' : 'none';
    };
    setBanner('sb-hidden-banner', sbOff);
    setBanner('vs-hidden-banner', vsOff);
    setBanner('bk-hidden-banner', bkOff);
    setBanner('res-hidden-banner', resOff);
  }

  document.querySelectorAll('[data-ux-show-overlay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.uxShowOverlay;
      if (target === 'scorebar') {
        P.commitState({ visible: true }, true);
        P.toast(tr('👁 Scorebar overlay is now VISIBLE in OBS'));
      } else if (target === 'vs') {
        P.commitState({ vs: { visible: true } }, true);
        P.toast(tr('👁 VS Splash is now VISIBLE in OBS'));
      } else if (target === 'brackets') {
        P.commitState({ brackets: { visible: true } }, true);
        P.toast(tr('👁 Brackets overlay is now VISIBLE in OBS'));
      } else if (target === 'results') {
        P.commitState({ results: { visible: true } }, true);
        P.toast(tr('👁 Results overlay is now VISIBLE in OBS'));
      }
    });
  });

  /* =========================================================================
     3. INLINE CLICKABLE "HIDDEN" BADGES ON GATED OVERLAY FIELDS
     ========================================================================= */
  const FIELD_GATES = [
    { inputId: 'p1-char',     flag: 'showCharacters', toastMsg: '👁 Characters enabled on overlay' },
    { inputId: 'p2-char',     flag: 'showCharacters', toastMsg: '👁 Characters enabled on overlay' },
    { inputId: 'p1-seed',     flag: 'showSeed',       toastMsg: '👁 Seed enabled on overlay' },
    { inputId: 'p2-seed',     flag: 'showSeed',       toastMsg: '👁 Seed enabled on overlay' },
    { inputId: 'p1-pronouns', flag: 'showPronouns',   toastMsg: '👁 Pronouns enabled on overlay' },
    { inputId: 'p2-pronouns', flag: 'showPronouns',   toastMsg: '👁 Pronouns enabled on overlay' },
    { inputId: 'p1-handle',   flag: 'showHandle',     toastMsg: '👁 @Handle enabled on overlay' },
    { inputId: 'p2-handle',   flag: 'showHandle',     toastMsg: '👁 @Handle enabled on overlay' },
    { inputId: 'eb-title',    flag: 'showBottomBar',  toastMsg: '👁 Event Bar enabled on overlay', uncropHud: true },
    { inputId: 'c1-name',     flag: 'showCommentators', toastMsg: '👁 Commentators enabled on overlay', uncropHud: true }
  ];

  const gateBadgeMap = [];
  function initHiddenFieldBadges() {
    for (const g of FIELD_GATES) {
      const lbl = document.querySelector(`label[for="${g.inputId}"]`);
      if (!lbl || lbl.querySelector('.ux-hidden-field-badge')) continue;
      const badge = document.createElement('button');
      badge.type = 'button';
      badge.className = 'ux-hidden-field-badge';
      badge.dataset.noI18n = '';
      badge.textContent = tr('Hidden');
      badge.title = tr('Currently hidden on overlay — click to show');
      badge.style.display = 'none';
      badge.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        P.commitState({ [g.flag]: true }, true);
        if (g.uncropHud) {
          const wrap = $('preview-wrap');
          if (wrap?.classList.contains('cropped')) {
            wrap.classList.remove('cropped');
            $('btn-crop-hud')?.classList.remove('active-chip');
          }
        }
        P.toast(tr(g.toastMsg));
      });
      lbl.appendChild(badge);
      gateBadgeMap.push({ gate: g, badge });
    }
  }

  function syncHiddenFieldBadges(st) {
    if (!st) return;
    const hiddenTxt = tr('Hidden');
    const titleTxt = tr('Currently hidden on overlay — click to show');
    for (const { gate, badge } of gateBadgeMap) {
      const isVisibleOnOverlay = Boolean(st[gate.flag]);
      badge.style.display = isVisibleOnOverlay ? 'none' : 'inline-flex';
      if (badge.textContent !== hiddenTxt) badge.textContent = hiddenTxt;
      if (badge.title !== titleTxt) badge.title = titleTxt;
    }
  }

  /* =========================================================================
     4. 60-SECOND QUICK START WELCOME WIZARD (#quickstart-modal)
     ========================================================================= */
  const qsModal = $('quickstart-modal');
  let qsStep = 1;
  let qsGame = 'tekken8';
  let qsSessionTimer = null;

  function renderQsLangButtons() {
    const host = $('qs-lang-row');
    const sel = $('sel-lang');
    if (!host || !sel) return;
    const curLang = sel.value || window.FGC_I18N?.getLang?.() || 'en';
    host.innerHTML = Array.from(sel.options).map(opt => {
      const active = opt.value === curLang ? 'is-selected' : '';
      return `<button type="button" class="qs-lang-btn ${active}" data-qs-lang="${opt.value}">${opt.textContent}</button>`;
    }).join('');
  }

  function renderQsDesignGrid() {
    const grid = $('qs-design-grid');
    if (!grid) return;
    const st = P.getState?.() || {};
    const list = (P.THEMES || []).filter(t => {
      const gm = P.getThemeGameMeta?.(t);
      if (qsGame === 'fgc') return gm?.gameKey === 'fgc' || gm?.gameKey === 'tekken8';
      return gm?.gameKey === qsGame;
    }).slice(0, 6);

    grid.innerHTML = list.map(t => {
      const gm = P.getThemeGameMeta?.(t) || { gameTag: 'FGC' };
      const isActive = st.theme === t.id ? 'active' : '';
      return `
        <button type="button" class="theme-card ${isActive}" data-qs-theme="${t.id}">
          ${P.buildThemeMiniPreview(t)}
          <div class="theme-name">
            <span>${t.name}</span>
            <span class="game-cal-tag tag-${String(gm.gameTag || 'fgc').toLowerCase()}" data-no-i18n>${gm.gameTag}</span>
          </div>
        </button>`;
    }).join('');
  }

  async function pollQsObsStatus() {
    const box = $('qs-obs-status');
    const txt = $('qs-obs-status-text');
    if (!box || !txt || !qsModal?.classList.contains('open') || qsStep !== 3) return;
    try {
      const res = await fetch('/api/sessions', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const overlays = Array.isArray(data?.clients)
        ? data.clients.filter(c => c.kind && c.kind !== 'panel')
        : [];
      if (overlays.length > 0) {
        box.classList.add('is-connected');
        txt.textContent = `${tr('OBS Connected!')} (${overlays.length} ${tr('live overlay(s) detected')})`;
      } else {
        box.classList.remove('is-connected');
        txt.textContent = tr('Waiting for OBS Browser Source — add the URL below in OBS Studio (1920 × 1080)');
      }
    } catch {}
  }

  function updateQsStepUI() {
    document.querySelectorAll('.qs-pane[data-qs-pane]').forEach(p => {
      p.classList.toggle('is-active', Number(p.dataset.qsPane) === qsStep);
    });
    document.querySelectorAll('.qs-step-pill[data-qs-step]').forEach(b => {
      const n = Number(b.dataset.qsStep);
      b.classList.toggle('is-active', n === qsStep);
      b.classList.toggle('is-done', n < qsStep);
    });
    if ($('btn-qs-prev')) $('btn-qs-prev').style.display = qsStep > 1 ? 'inline-flex' : 'none';
    if ($('btn-qs-next')) $('btn-qs-next').style.display = qsStep < 3 ? 'inline-flex' : 'none';

    clearInterval(qsSessionTimer);
    if (qsStep === 1) renderQsLangButtons();
    if (qsStep === 2) renderQsDesignGrid();
    if (qsStep === 3) {
      const origin = location.origin.startsWith('http') ? location.origin : 'http://localhost:8787';
      if ($('qs-obs-url')) $('qs-obs-url').textContent = `${origin}/`;
      if ($('qs-dock-url')) $('qs-dock-url').textContent = `${origin}/dock.html`;
      pollQsObsStatus();
      qsSessionTimer = setInterval(pollQsObsStatus, 2500);
    }
  }

  function openQuickStart(startStep = 1) {
    if (!qsModal) return;
    // Detect current theme's game so Step 1 starts pre-selected cleanly
    const curTheme = (P.THEMES || []).find(t => t.id === P.getState?.()?.theme);
    const gm = curTheme ? P.getThemeGameMeta?.(curTheme) : null;
    if (gm?.gameKey) qsGame = gm.gameKey;
    document.querySelectorAll('.qs-game-chip[data-qs-game]').forEach(b => {
      b.classList.toggle('is-selected', b.dataset.qsGame === qsGame);
    });
    document.querySelectorAll('.qs-mode-card[data-qs-ux]').forEach(c => {
      c.classList.toggle('is-selected', c.dataset.qsUx === uxMode);
    });
    qsStep = startStep;
    qsModal.classList.add('open');
    updateQsStepUI();
  }

  function closeQuickStart(markDone = true) {
    if (!qsModal) return;
    qsModal.classList.remove('open');
    clearInterval(qsSessionTimer);
    if (markDone) {
      try { localStorage.setItem(QS_DONE_KEY, '1'); } catch {}
    }
  }

  $('btn-open-quickstart')?.addEventListener('click', () => openQuickStart(1));
  $('btn-qs-close')?.addEventListener('click', () => closeQuickStart(true));
  $('btn-qs-skip')?.addEventListener('click', () => closeQuickStart(true));
  qsModal?.addEventListener('click', (e) => {
    if (e.target === qsModal) closeQuickStart(true);
  });
  $('qs-stepper')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qs-step]');
    if (!btn) return;
    qsStep = Number(btn.dataset.qsStep) || 1;
    updateQsStepUI();
  });
  $('btn-qs-prev')?.addEventListener('click', () => {
    if (qsStep > 1) { qsStep--; updateQsStepUI(); }
  });
  $('btn-qs-next')?.addEventListener('click', () => {
    if (qsStep < 3) { qsStep++; updateQsStepUI(); }
  });

  $('qs-lang-row')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qs-lang]');
    if (!btn) return;
    const lang = btn.dataset.qsLang;
    const sel = $('sel-lang');
    if (sel) {
      sel.value = lang;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      window.FGC_I18N?.setLang?.(lang);
    }
    setTimeout(renderQsLangButtons, 40);
  });

  $('qs-game-grid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qs-game]');
    if (!btn) return;
    qsGame = btn.dataset.qsGame;
    document.querySelectorAll('.qs-game-chip[data-qs-game]').forEach(b => {
      b.classList.toggle('is-selected', b === btn);
    });
    // Auto-load the #1 preset of that game so the background preview immediately matches!
    const first = (P.THEMES || []).find(t => P.getThemeGameMeta?.(t)?.gameKey === qsGame);
    if (first) P.applyBuiltInTheme?.(first.id);
  });

  document.querySelectorAll('.qs-mode-card[data-qs-ux]').forEach(btn => {
    btn.addEventListener('click', () => applyUxMode(btn.dataset.qsUx, false));
  });

  $('qs-design-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-qs-theme]');
    if (!card) return;
    const id = card.dataset.qsTheme;
    if (P.applyBuiltInTheme?.(id)) {
      $('qs-design-grid').querySelectorAll('.theme-card').forEach(c => c.classList.toggle('active', c === card));
      const t = (P.THEMES || []).find(x => x.id === id);
      P.toast(`🎨 ${tr('Design ready')}: ${t?.name || id}`);
    }
  });

  const copyQuickUrl = (elId, label) => {
    const txt = $(elId)?.textContent?.trim();
    if (!txt) return;
    navigator.clipboard?.writeText(txt)
      .then(() => P.toast(`📋 ${label}: ${txt}`))
      .catch(() => P.toast(txt));
  };
  $('btn-qs-copy-obs')?.addEventListener('click', () => copyQuickUrl('qs-obs-url', tr('OBS URL copied')));
  $('btn-qs-copy-dock')?.addEventListener('click', () => copyQuickUrl('qs-dock-url', tr('OBS Live Dock URL copied')));

  $('btn-qs-finish-manual')?.addEventListener('click', () => {
    closeQuickStart(true);
    P.setActiveWorkspace?.('scorebars');
    P.toast(tr('🚀 Ready! Edit player names & scores right here.'));
  });
  $('btn-qs-finish-trn')?.addEventListener('click', () => {
    closeQuickStart(true);
    P.setActiveWorkspace?.('tournaments');
    P.toast(tr('🏆 Paste your Start.gg, Challonge or Parry.gg tournament URL to import matches.'));
  });

  /* =========================================================================
     5. INIT & REACTIVE HOOKS
     ========================================================================= */
  initHiddenFieldBadges();
  applyUxMode(uxMode, false);
  const initSt = P.getState?.();
  if (initSt) {
    syncOverlayOffBanners(initSt);
    syncHiddenFieldBadges(initSt);
  }

  window.addEventListener('fgc-lang-change', () => {
    setTimeout(() => {
      applyUxMode(uxMode, false);
      syncWorkspaceAdvLabels();
      syncHiddenFieldBadges(P.getState?.());
      if (qsModal?.classList.contains('open')) renderQsLangButtons();
    }, 30);
  });

  // Auto-open Quick Start ONLY on a genuinely brand-new clean installation (never interrupts existing users or stacks over Welcome Support modal!)
  setTimeout(() => {
    try {
      if (window.FGC_WELCOME_SUPPORT?.isPendingOrOpen?.()) return;
      if (localStorage.getItem(QS_DONE_KEY)) return;
      const isFresh = !P.isTournamentSynced?.()
        && (P.getPlayersDb?.() || []).length === 0
        && (P.getPresetsDb?.() || []).length === 0;
      if (isFresh) openQuickStart(1);
    } catch {}
  }, 1100);

  window.FGC_UX_ASSIST = {
    onRenderUI: (st) => {
      syncOverlayOffBanners(st);
      syncHiddenFieldBadges(st);
    },
    setUxMode: applyUxMode,
    getUxMode: () => uxMode,
    openQuickStart,
    closeQuickStart
  };
})();
