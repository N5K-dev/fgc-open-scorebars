// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Shared Broadcast Game Labels & Badge Formatter
 * Maps internal asset catalog IDs (e.g. "riotpl", "mtfs", "ffcotw", "tekken8")
 * to clean, broadcast-ready ticker pills & display titles across Brackets,
 * Results, VS Splash, Scorebars, and Panel.
 */
((global) => {
  'use strict';

  const SHORT_BADGES = Object.freeze({
    tekken8: 'TEKKEN 8',
    sf6: 'SF6',
    ggst: 'GGST',
    riotpl: '2XKO',
    ffcotw: 'COTW',
    kofxv: 'KOF XV',
    gbvsr: 'GBVSR',
    uni2: 'UNI2',
    mk1: 'MK1',
    ssbu: 'SSBU',
    roa2: 'ROA2',
    mtfs: 'MARVEL TŌKON',
    hxhnxi: 'HXH',
    invs: 'INVINCIBLE VS',
    vf6: 'VF6',
    altfg: 'AVATAR',
    sg: 'SKULLGIRLS',
    mbtl: 'MBTL',
    bbcf: 'BBCF',
    bbtag: 'BBTAG',
    dbfz: 'DBFZ',
    umvc3: 'UMVC3',
    dnfduel: 'DNF DUEL',
    sc6: 'SC6',
    samsho2019: 'SAMSHO',
    killerinstinct: 'KI',
    p4au: 'P4AU',
    doa6: 'DOA6',
    pbrave: 'POCKET BRAVERY',
    idols: 'IDOL SHOWDOWN',
    prbftg: 'BFTG',
    bh: 'BRAWLHALLA',
    sf3ts: '3RD STRIKE',
    mvc2: 'MVC2',
    ssf2x: 'ST',
    usfiv: 'USF4',
    ssbm: 'SSBM',
    kof02um: 'KOF 02UM',
    kof98umfe: 'KOF 98UM',
    kofxiii: 'KOF XIII',
    garoumotw: 'GAROU',
    ggxrd2: 'GG XRD',
    ggxxacpr: '+R',
    vsav: 'VSAV',
    mbaacc: 'MBAACC',
    tekken7: 'TEKKEN 7',
    sf5: 'SFV',
    sfv: 'SFV',
    mk11: 'MK11',
    t8: 'TEKKEN 8'
  });

  const DISPLAY_NAMES = Object.freeze({
    tekken8: 'Tekken 8',
    sf6: 'Street Fighter 6',
    ggst: 'Guilty Gear -STRIVE-',
    riotpl: '2XKO',
    ffcotw: 'Fatal Fury: City of the Wolves',
    kofxv: 'The King of Fighters XV',
    gbvsr: 'Granblue Fantasy Versus: Rising',
    uni2: 'Under Night In-Birth II [Sys:Celes]',
    mk1: 'Mortal Kombat 1',
    ssbu: 'Super Smash Bros. Ultimate',
    roa2: 'Rivals of Aether II',
    mtfs: 'Marvel Tōkon: Fighting Souls',
    hxhnxi: 'Hunter × Hunter: Nen × Impact',
    invs: 'Invincible VS',
    vf6: 'Virtua Fighter Crossroads',
    altfg: 'Avatar Legends: The Fighting Game',
    sg: 'Skullgirls: 2nd Encore+',
    mbtl: 'Melty Blood: Type Lumina',
    bbcf: 'BlazBlue: Central Fiction',
    bbtag: 'BlazBlue Cross Tag Battle',
    dbfz: 'Dragon Ball FighterZ',
    umvc3: 'Ultimate Marvel vs. Capcom 3',
    dnfduel: 'DNF Duel',
    sc6: 'SoulCalibur VI',
    samsho2019: 'Samurai Shodown (2019)',
    killerinstinct: 'Killer Instinct (2013)',
    p4au: 'Persona 4 Arena Ultimax',
    doa6: 'Dead or Alive 6',
    pbrave: 'Pocket Bravery',
    idols: 'Idol Showdown: Next Fes',
    prbftg: 'Power Rangers: Battle for the Grid',
    bh: 'Brawlhalla',
    sf3ts: 'Street Fighter III: 3rd Strike',
    mvc2: 'Marvel vs. Capcom 2',
    ssf2x: 'Super Street Fighter II Turbo',
    usfiv: 'Ultra Street Fighter IV',
    ssbm: 'Super Smash Bros. Melee',
    kof02um: 'The King of Fighters 2002: Unlimited Match',
    kof98umfe: "The King of Fighters '98 UM Final Edition",
    kofxiii: 'The King of Fighters XIII',
    garoumotw: 'Garou: Mark of the Wolves',
    ggxrd2: 'Guilty Gear Xrd REV 2',
    ggxxacpr: 'Guilty Gear XX Accent Core Plus R',
    vsav: 'Vampire Savior',
    mbaacc: 'Melty Blood Actress Again Current Code',
    tekken7: 'Tekken 7'
  });

  function isCustomPackId(id) {
    return /^custom_[a-z0-9_-]{1,64}$/i.test(String(id || '').trim());
  }

  function trimBadgeText(text, maxLen = 24) {
    let s = String(text || '').trim().replace(/\s+/g, ' ');
    if (!s) return '';
    if (s.length > maxLen && s.includes(':')) {
      const head = s.split(':')[0].trim();
      if (head.length >= 2 && head.length <= maxLen) s = head;
    }
    if (s.length > maxLen) {
      const cut = s.slice(0, maxLen);
      const lastSpace = cut.lastIndexOf(' ');
      s = (lastSpace >= 6 ? cut.slice(0, lastSpace) : cut).trim();
    }
    return s.toUpperCase();
  }

  function formatBadge(gameId, explicitLabel = '', fallback = 'FGC') {
    const label = String(explicitLabel || '').trim();
    if (label) {
      const lowLabel = label.toLowerCase();
      if (SHORT_BADGES[lowLabel]) return SHORT_BADGES[lowLabel];
      if (!isCustomPackId(lowLabel)) return trimBadgeText(label);
    }

    const id = String(gameId || '').trim();
    if (id) {
      const low = id.toLowerCase();
      if (SHORT_BADGES[low]) return SHORT_BADGES[low];
      if (isCustomPackId(low)) return 'CUSTOM';
      return trimBadgeText(id.replace(/[_-]+/g, ' '));
    }

    return trimBadgeText(fallback || 'FGC') || 'FGC';
  }

  function getDisplayName(gameId, fallback = '') {
    const id = String(gameId || '').trim().toLowerCase();
    if (id && DISPLAY_NAMES[id]) return DISPLAY_NAMES[id];
    if (fallback) return String(fallback).trim();
    if (id && !isCustomPackId(id)) return id.toUpperCase();
    return '';
  }

  function resolveOverlayBadge(state, fallback = 'FGC') {
    const st = state || {};
    const bk = st.brackets || {};
    const customBadge = String(bk.gameLabel || '').trim();
    if (customBadge) {
      return formatBadge(bk.game || '', customBadge, fallback);
    }
    const activeId = String(bk.game || st.vs?.game || st.results?.game || '').trim();
    return formatBadge(activeId, '', fallback);
  }

  global.FGC_GAME_LABELS = {
    SHORT_BADGES,
    DISPLAY_NAMES,
    isCustomPackId,
    formatBadge,
    getDisplayName,
    resolveOverlayBadge
  };
})(typeof window !== 'undefined' ? window : globalThis);
